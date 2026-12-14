import { applyMove, kingInCheck, legalMovesFrom, replayMoves } from "./board";
import { other } from "./pieces";
import type { Board, Color, NetMove } from "./types";

const VALUES: Record<string, number> = { p: 100, n: 300, b: 300, r: 500, q: 900, k: 0 };
const MATE = 100000;

function allMoves(board: Board, color: Color): NetMove[] {
  const moves: { move: NetMove; gain: number }[] = [];
  board.forEach((row, r) =>
    row.forEach((piece, c) => {
      if (piece?.[0] !== color) return;
      for (const m of legalMovesFrom(board, r, c)) {
        const target = board[m.row][m.col];
        moves.push({
          move: { fromRow: r, fromCol: c, toRow: m.row, toCol: m.col, promotion: m.pawnPromote ? color + "q" : undefined },
          gain: (target ? VALUES[target[1]] : 0) + Math.random(),
        });
      }
    }),
  );
  return moves.sort((a, b) => b.gain - a.gain).map((m) => m.move);
}

function evaluate(board: Board, color: Color) {
  let score = 0;
  board.forEach((row, r) =>
    row.forEach((piece, c) => {
      if (!piece) return;
      const center = piece[1] === "k" ? 0 : 7 - Math.abs(3.5 - r) - Math.abs(3.5 - c);
      const value = VALUES[piece[1]] + center * 5;
      score += piece[0] === color ? value : -value;
    }),
  );
  return score;
}

function search(board: Board, color: Color, depth: number, alpha: number, beta: number): number {
  const moves = allMoves(board, color);
  if (moves.length === 0) return kingInCheck(board, color) ? -MATE - depth : 0;
  if (depth === 0) return evaluate(board, color);
  for (const move of moves) {
    const score = -search(applyMove(board, move).board, other(color), depth - 1, -beta, -alpha);
    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
  }
  return alpha;
}

export function bestMove(board: Board, color: Color, depth: number, history: NetMove[]): NetMove {
  const moves = allMoves(board, color);
  let best = moves[0];
  let alpha = -Infinity;
  for (const move of moves) {
    const score = -search(applyMove(board, move).board, other(color), depth - 1, -Infinity, -alpha);
    if (score > alpha) {
      alpha = score;
      best = move;
    }
  }
  replayMoves(history);
  return best;
}
