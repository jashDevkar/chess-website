import { placeBlackPieces, placeWhitePieces } from "../utilities/place_pieces";
import {
  checkKingIsSafe,
  checkStatus,
  getKingPosition,
  moveController,
  Status,
} from "../utilities/controller";
import {
  handleCastling,
  handleKingMove,
  handleRookMove,
  resetCastlingRights,
  type MovesReturnProps,
} from "../utilities/pieces_moves";
import type { Board, Color, GameResult, NetMove } from "./types";

export function startNewGame(): Board {
  resetCastlingRights();
  const board: Board = Array.from({ length: 8 }, () => Array<string | null>(8).fill(null));
  placeWhitePieces(board);
  placeBlackPieces(board);
  return board;
}

export function legalMovesFrom(board: Board, row: number, col: number): MovesReturnProps[] {
  const piece = board[row][col];
  if (!piece) return [];
  return moveController({ board, isBlackMove: piece[0] === "b", fromRow: row, fromCol: col, piece });
}

const homeRow = (color: Color) => (color === "w" ? 7 : 0);

export function applyMove(board: Board, move: NetMove): { board: Board; isCapture: boolean } {
  const { fromRow, fromCol, toRow, toCol } = move;
  const piece = board[fromRow][fromCol]!;
  const color = piece[0] as Color;
  const isBlackMove = color === "b";
  const legal = legalMovesFrom(board, fromRow, fromCol).find((m) => m.row === toRow && m.col === toCol);

  const next = structuredClone(board);

  if (legal?.isCasting) {
    handleCastling({ board: next, validMove: legal, isBlackMove, toRow, toCol, fromRow, fromCol });
    return { board: next, isCapture: false };
  }

  if (piece[1] === "k") handleKingMove({ isBlackMove });
  if (piece[1] === "r" && fromRow === homeRow(color)) handleRookMove({ isBlackMove, fromCol });

  const captured = next[toRow][toCol];
  if (captured?.[1] === "r" && (toCol === 0 || toCol === 7)) {
    const capturedColor = captured[0] as Color;
    if (toRow === homeRow(capturedColor)) {
      handleRookMove({ isBlackMove: capturedColor === "b", fromCol: toCol });
    }
  }

  next[toRow][toCol] = move.promotion ?? piece;
  next[fromRow][fromCol] = null;
  return { board: next, isCapture: captured !== null };
}

export function replayMoves(moves: NetMove[]): Board {
  let board = startNewGame();
  for (const move of moves) board = applyMove(board, move).board;
  return board;
}

export function resultAfterMove(board: Board, mover: Color): GameResult | null {
  const status = checkStatus({ isBlackMove: mover === "w", board });
  if (status === Status.CheckMate) return "checkmate";
  if (status === Status.StaleMate) return "stalemate";
  return null;
}

export function kingInCheck(board: Board, color: Color): { row: number; col: number } | null {
  const [row, col] = getKingPosition({ board, isBlackMove: color === "b" });
  if (row === undefined) return null;
  return checkKingIsSafe({ board, isBlackMove: color === "b", fromRow: row, fromCol: col }) ? null : { row, col };
}

const PIECE_VALUES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };
const START_COUNTS: Record<string, number> = { p: 8, n: 2, b: 2, r: 2, q: 1 };

export function material(board: Board) {
  const counts: Record<string, number> = {};
  for (const piece of board.flat()) if (piece) counts[piece] = (counts[piece] ?? 0) + 1;

  const captured: Record<Color, string[]> = { w: [], b: [] };
  const points: Record<Color, number> = { w: 0, b: 0 };
  for (const color of ["w", "b"] as const) {
    const opponent = color === "w" ? "b" : "w";
    for (const type of Object.keys(START_COUNTS)) {
      const missing = START_COUNTS[type] - (counts[opponent + type] ?? 0);
      for (let i = 0; i < missing; i++) captured[color].push(opponent + type);
      points[color] += (counts[color + type] ?? 0) * PIECE_VALUES[type];
    }
  }
  return {
    captured,
    advantage: { w: Math.max(0, points.w - points.b), b: Math.max(0, points.b - points.w) },
  };
}
