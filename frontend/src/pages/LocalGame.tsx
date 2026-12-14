import { useEffect, useMemo, useState } from "react";
import { ArrowDownUp, ArrowLeft, Flame, RotateCcw, Trophy } from "lucide-react";
import Modal, {
  linkButton,
  modalText,
  modalTitle,
  noteClass,
  primaryButton,
  secondaryButton,
  toolbarButton,
} from "../components/Modal";
import ChessBoard, { boardSizeVars } from "../components/ChessBoard";
import PlayerBar, { Scoreline, formatScore } from "../components/PlayerBar";
import PromotionModal from "../components/PromotionModal";
import {
  applyMove,
  kingInCheck,
  legalMovesFrom,
  material,
  replayMoves,
  resultAfterMove,
  startNewGame,
} from "../game/board";
import {
  addMove,
  clearLocalGame,
  nextGame,
  playerFor,
  saveLocalGame,
  scoreGame,
  timeLeft,
  turnOf,
  type LocalGameState,
  type LocalResult,
} from "../game/local";
import { bestMove } from "../game/bot";
import { other } from "../game/pieces";
import { playMoveSound } from "../game/sound";
import type { Board, Color, NetMove } from "../game/types";
import type { MovesReturnProps } from "../utilities/pieces_moves";

interface LocalGameProps {
  initial: LocalGameState;
  onExit: () => void;
}

function LocalGame({ initial, onExit }: LocalGameProps) {
  const [game, setGame] = useState(initial);
  const [board, setBoard] = useState<Board>(() => replayMoves(initial.moves));
  const [lastMove, setLastMove] = useState<NetMove | null>(initial.moves.at(-1) ?? null);
  const [selected, setSelected] = useState<{ row: number; col: number } | null>(null);
  const [validMoves, setValidMoves] = useState<MovesReturnProps[]>([]);
  const [pendingPromotion, setPendingPromotion] = useState<NetMove | null>(null);
  const [showResult, setShowResult] = useState(true);
  const [confirm, setConfirm] = useState<"exit" | null>(null);
  const [resigning, setResigning] = useState<Color | null>(null);
  const [drawBy, setDrawBy] = useState<Color | null>(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => saveLocalGame(game), [game]);

  const { names, scores, streak, result, rotate } = game;
  const playing = !result;
  const turn = turnOf(game);
  const botColor: Color | null = game.level ? (game.whiteIs === 1 ? "w" : "b") : null;
  const humanTurn = playing && turn !== botColor;

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      setGame((g) =>
        timeLeft(g, turnOf(g), t) === 0 ? scoreGame(g, { reason: "timeout", winner: other(turnOf(g)) }) : g,
      );
    }, 200);
    return () => clearInterval(id);
  }, [playing]);

  const nameOf = (color: Color) => names[playerFor(game, color)];
  const check = useMemo(() => kingInCheck(board, turn), [board, turn]);
  const flipped = botColor ? botColor === "w" : rotate && turn === "b";

  const clearSelection = () => {
    setSelected(null);
    setValidMoves([]);
  };

  const finish = (outcome: LocalResult) => {
    setGame((g) => scoreGame(g, outcome));
    setShowResult(true);
    setConfirm(null);
    setResigning(null);
    setDrawBy(null);
  };

  const commitMove = (move: NetMove) => {
    const { board: next, isCapture } = applyMove(board, move);
    setBoard(next);
    setLastMove(move);
    playMoveSound(isCapture);
    clearSelection();
    setGame((g) => addMove(g, move));
    const outcome = resultAfterMove(next, turn);
    if (outcome) finish({ reason: outcome, winner: outcome === "checkmate" ? turn : null });
  };

  useEffect(() => {
    if (!playing || turn !== botColor) return;
    const id = setTimeout(() => commitMove(bestMove(board, turn, game.level!, game.moves)), 400);
    return () => clearTimeout(id);
  }, [playing, turn, botColor]);

  const onSquareClick = (row: number, col: number) => {
    if (!humanTurn) return;
    const target = selected && validMoves.find((m) => m.row === row && m.col === col);
    if (selected && target) {
      const move = { fromRow: selected.row, fromCol: selected.col, toRow: row, toCol: col };
      if (target.pawnPromote) setPendingPromotion(move);
      else commitMove(move);
      return;
    }
    const piece = board[row][col];
    if (piece && piece[0] === turn && !(selected?.row === row && selected?.col === col)) {
      setSelected({ row, col });
      setValidMoves(legalMovesFrom(board, row, col));
    } else {
      clearSelection();
    }
  };

  const playAgain = () => {
    setGame((g) => nextGame(g));
    setBoard(startNewGame());
    setLastMove(null);
    clearSelection();
    setPendingPromotion(null);
    setShowResult(true);
  };

  const leave = () => {
    clearLocalGame();
    onExit();
  };
  const hasProgress = game.moves.length > 0 || scores[0] + scores[1] > 0;
  const onExitClick = () => (hasProgress ? setConfirm("exit") : leave());

  const topColor: Color = flipped ? "w" : "b";
  const bottomColor = other(topColor);
  const { captured, advantage } = useMemo(() => material(board), [board]);
  const bar = (color: Color) => {
    const player = playerFor(game, color);
    return (
      <PlayerBar
        name={names[player]}
        color={color}
        active={playing && turn === color}
        ms={timeLeft(game, color, now)}
        score={scores[player]}
        streak={streak?.player === player ? streak.count : 0}
        captured={captured[color]}
        advantage={advantage[color]}
        onResign={playing && color !== botColor ? () => setResigning(color) : undefined}
        onDraw={playing && !botColor ? () => setDrawBy(color) : undefined}
      />
    );
  };

  const winnerName = result?.winner ? nameOf(result.winner) : null;
  const loserName = result?.winner ? nameOf(other(result.winner)) : null;

  return (
    <div className="flex h-dvh items-center justify-center overflow-hidden bg-page px-3 text-fg">
      <div className="flex flex-col gap-2 md:gap-3" style={boardSizeVars}>
        <div className="flex w-(--w) items-center justify-between">
          <button onClick={onExitClick} className={toolbarButton}>
            <ArrowLeft className="h-4 w-4" /> Exit
          </button>
          <div className="flex items-center gap-0.5">
            {result && !showResult && (
              <button onClick={() => setShowResult(true)} className={toolbarButton}>
                <Trophy className="h-4 w-4" /> Result
              </button>
            )}
            {!botColor && (
              <button
                onClick={() => setGame((g) => ({ ...g, rotate: !g.rotate }))}
                aria-pressed={rotate}
                title="Rotate the board after every move"
                className={`${toolbarButton} ${rotate ? "text-signal-soft" : ""}`}
              >
                <ArrowDownUp className="h-4 w-4" /> Rotate {rotate ? "on" : "off"}
              </button>
            )}
          </div>
        </div>

        {bar(topColor)}

        <ChessBoard
          board={board}
          flipped={flipped}
          selected={selected}
          validMoves={validMoves}
          lastMove={lastMove}
          check={check}
          movable={humanTurn ? turn : null}
          onSquareClick={onSquareClick}
        />

        {bar(bottomColor)}
      </div>

      {pendingPromotion && (
        <PromotionModal
          color={turn}
          onClose={() => setPendingPromotion(null)}
          onPick={(promotion) => {
            commitMove({ ...pendingPromotion, promotion });
            setPendingPromotion(null);
          }}
        />
      )}

      {result && showResult && (
        <Modal onClose={() => setShowResult(false)}>
          <h2 className={modalTitle}>{winnerName ? `${winnerName} wins!` : "Draw"}</h2>
          <p className={modalText}>
            {result.reason === "resign"
              ? `${loserName} resigned.`
              : result.reason === "timeout"
                ? `${loserName} ran out of time.`
                : result.reason === "stalemate"
                  ? "Stalemate: there are no legal moves left."
                  : result.reason === "agreement"
                    ? "Draw agreed. You both get ½ point."
                    : `Checkmate. Well played, ${winnerName}.`}
          </p>
          <Scoreline
            left={names[0]}
            right={names[1]}
            leftScore={scores[0]}
            rightScore={scores[1]}
            label={`Score: ${names[0]} ${formatScore(scores[0])}, ${names[1]} ${formatScore(scores[1])}`}
          />
          {streak && streak.count >= 2 && (
            <p className={`${noteClass} inline-flex w-full items-center gap-2 bg-signal/12 text-fg`}>
              <Flame className="h-4 w-4 shrink-0 text-signal-soft" />
              {names[streak.player]} has won {streak.count} in a row.
            </p>
          )}
          <p className={noteClass}>
            {loserName
              ? `Colors switch: ${nameOf("b")} plays white next.`
              : `It's a draw, so ${nameOf("w")} keeps white.`}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <button onClick={playAgain} className={`${primaryButton} inline-flex items-center justify-center gap-2`}>
              <RotateCcw className="h-4 w-4" /> Play again
            </button>
            <button onClick={leave} className={secondaryButton}>
              Back to home
            </button>
            <button onClick={() => setShowResult(false)} className={linkButton}>
              View board
            </button>
          </div>
        </Modal>
      )}

      {confirm === "exit" && (
        <Modal onClose={() => setConfirm(null)}>
          <h2 className={modalTitle}>Exit the game?</h2>
          <p className={modalText}>The current game and the score will be lost.</p>
          <div className="mt-6 flex flex-col gap-3">
            <button onClick={leave} className={primaryButton}>
              Exit game
            </button>
            <button onClick={() => setConfirm(null)} className={secondaryButton}>
              Keep playing
            </button>
          </div>
        </Modal>
      )}

      {resigning && playing && (
        <Modal onClose={() => setResigning(null)}>
          <h2 className={modalTitle}>{nameOf(resigning)}, resign this game?</h2>
          <p className={modalText}>{nameOf(other(resigning))} will win the game.</p>
          <div className="mt-6 flex flex-col gap-3">
            <button onClick={() => finish({ reason: "resign", winner: other(resigning) })} className={primaryButton}>
              Resign
            </button>
            <button onClick={() => setResigning(null)} className={secondaryButton}>
              Keep playing
            </button>
          </div>
        </Modal>
      )}

      {drawBy && playing && (
        <Modal onClose={() => setDrawBy(null)}>
          <h2 className={modalTitle}>{nameOf(drawBy)} offers a draw</h2>
          <p className={modalText}>{nameOf(other(drawBy))}, do you accept? You'll both get ½ point.</p>
          <div className="mt-6 flex flex-col gap-3">
            <button onClick={() => finish({ reason: "agreement", winner: null })} className={primaryButton}>
              Accept draw
            </button>
            <button onClick={() => setDrawBy(null)} className={secondaryButton}>
              Decline
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default LocalGame;
