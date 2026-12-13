import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, Copy, RotateCcw, Trophy, WifiOff } from "lucide-react";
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
import { clearActiveGame, rejoin, socket } from "../game/socket";
import { applyMove, kingInCheck, legalMovesFrom, material, replayMoves, resultAfterMove } from "../game/board";
import { other } from "../game/pieces";
import { playMoveSound } from "../game/sound";
import type { Board, Clocks, Color, GameOver, NetMove, RoomState, Session } from "../game/types";
import type { MovesReturnProps } from "../utilities/pieces_moves";

interface OnlineGameProps {
  session: Session;
  onExit: () => void;
}

interface MoveMadeEvent {
  move: NetMove;
  by: Color;
  clocks: Clocks;
  turn: Color;
}

function OnlineGame({ session, onExit }: OnlineGameProps) {
  const [myColor, setMyColor] = useState<Color>(session.color);
  const [room, setRoom] = useState<RoomState>(session.state);
  const [board, setBoard] = useState<Board>(() => replayMoves(session.moves));
  const [selected, setSelected] = useState<{ row: number; col: number } | null>(null);
  const [validMoves, setValidMoves] = useState<MovesReturnProps[]>([]);
  const [pendingPromotion, setPendingPromotion] = useState<NetMove | null>(null);
  const [lastMove, setLastMove] = useState<NetMove | null>(session.moves.at(-1) ?? null);
  const [gameOver, setGameOver] = useState<GameOver | null>(session.state.result);
  const [showResult, setShowResult] = useState(true);
  const [ended, setEnded] = useState<"opponent-left" | "disconnected" | null>(null);
  const [confirm, setConfirm] = useState<"exit" | "resign" | null>(null);
  const [connected, setConnected] = useState(socket.connected);
  const [opponentAwayUntil, setOpponentAwayUntil] = useState<number | null>(null);
  const [opponentGone, setOpponentGone] = useState(false);
  const [rematchDeclined, setRematchDeclined] = useState(false);
  const [drawDeclined, setDrawDeclined] = useState(false);
  const [clockBase, setClockBase] = useState({ clocks: session.state.clocks, at: Date.now() });
  const [now, setNow] = useState(Date.now());

  const boardRef = useRef(board);
  const statusRef = useRef(room.status);
  const myColorRef = useRef(myColor);
  boardRef.current = board;
  statusRef.current = room.status;
  myColorRef.current = myColor;


  useEffect(() => {
    const restore = (next: Pick<Session, "color" | "state" | "moves">) => {
      const rebuilt = replayMoves(next.moves);
      myColorRef.current = next.color;
      setMyColor(next.color);
      setShowResult(true);
      setRematchDeclined(false);
      boardRef.current = rebuilt;
      setBoard(rebuilt);
      setLastMove(next.moves.at(-1) ?? null);
      setRoom(next.state);
      setClockBase({ clocks: next.state.clocks, at: Date.now() });
      setGameOver(next.state.result);
      setSelected(null);
      setValidMoves([]);
      setPendingPromotion(null);
    };

    const onStart = (state: RoomState) => {
      setRoom(state);
      setClockBase({ clocks: state.clocks, at: Date.now() });
    };
    const onMove = ({ move, by, clocks, turn }: MoveMadeEvent) => {
      if (by !== myColorRef.current) {
        const { board: next, isCapture } = applyMove(boardRef.current, move);
        boardRef.current = next;
        setBoard(next);
        setLastMove(move);
        playMoveSound(isCapture);
      }
      setRoom((r) => ({ ...r, turn, clocks, drawOffer: null }));
      setDrawDeclined(false);
      setClockBase({ clocks, at: Date.now() });
    };
    const onGameOver = (result: GameOver) => {
      setGameOver(result);
      setShowResult(true);
      setRoom((r) => ({
        ...r,
        status: "over",
        clocks: result.clocks,
        white: { ...r.white, score: result.scores.w },
        black: r.black && { ...r.black, score: result.scores.b },
      }));
      setClockBase({ clocks: result.clocks, at: Date.now() });
    };
    const onOpponentLeft = () => {
      setOpponentAwayUntil(null);
      if (statusRef.current !== "over") setEnded("opponent-left");
      else setOpponentGone(true);
    };
    const onRematchRequested = ({ by }: { by: Color }) => {
      setRoom((r) => ({ ...r, rematch: [...new Set([...r.rematch, by])] }));
      setRematchDeclined(false);
      setShowResult(true);
    };
    const onRematchDeclined = ({ by }: { by: Color }) => {
      setRoom((r) => ({ ...r, rematch: [] }));
      if (by !== myColorRef.current) setRematchDeclined(true);
    };
    const onRematch = ({ color, state }: { color: Color; state: RoomState }) => {
      restore({ color, state, moves: [] });
    };
    const onDrawOffered = ({ by }: { by: Color }) => setRoom((r) => ({ ...r, drawOffer: by }));
    const onDrawDeclined = ({ by }: { by: Color }) => {
      setRoom((r) => ({ ...r, drawOffer: null }));
      if (by !== myColorRef.current) setDrawDeclined(true);
    };
    const onOpponentDisconnected = ({ graceMs }: { graceMs: number }) => setOpponentAwayUntil(Date.now() + graceMs);
    const onOpponentReconnected = () => setOpponentAwayUntil(null);
    const onDisconnect = () => setConnected(false);
    const onReconnect = async () => {
      try {
        const res = await rejoin({ code: session.state.code, token: session.token });
        if (!res.ok) throw new Error(res.error);
        restore(res);
        setConnected(true);
      } catch {
        clearActiveGame();
        if (statusRef.current !== "over") setEnded("disconnected");
      }
    };

    socket.on("game:start", onStart);
    socket.on("move:made", onMove);
    socket.on("game:over", onGameOver);
    socket.on("opponent:left", onOpponentLeft);
    socket.on("disconnect", onDisconnect);
    socket.on("connect", onReconnect);
    socket.on("opponent:disconnected", onOpponentDisconnected);
    socket.on("opponent:reconnected", onOpponentReconnected);
    socket.on("rematch:requested", onRematchRequested);
    socket.on("rematch:declined", onRematchDeclined);
    socket.on("game:rematch", onRematch);
    socket.on("draw:offered", onDrawOffered);
    socket.on("draw:declined", onDrawDeclined);
    return () => {
      socket.off("game:start", onStart);
      socket.off("move:made", onMove);
      socket.off("game:over", onGameOver);
      socket.off("opponent:left", onOpponentLeft);
      socket.off("disconnect", onDisconnect);
      socket.off("connect", onReconnect);
      socket.off("opponent:disconnected", onOpponentDisconnected);
      socket.off("opponent:reconnected", onOpponentReconnected);
      socket.off("rematch:requested", onRematchRequested);
      socket.off("rematch:declined", onRematchDeclined);
      socket.off("game:rematch", onRematch);
      socket.off("draw:offered", onDrawOffered);
      socket.off("draw:declined", onDrawDeclined);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.state.code, session.token]);

  useEffect(() => {
    if (!drawDeclined) return;
    const id = setTimeout(() => setDrawDeclined(false), 3000);
    return () => clearTimeout(id);
  }, [drawDeclined]);

  const ticking = room.status === "playing" && !ended;
  useEffect(() => {
    if (!ticking) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [ticking]);

  const clockFor = (color: Color) => {
    const base = clockBase.clocks[color];
    if (!ticking || color !== room.turn) return base;
    return Math.max(0, base - (now - clockBase.at));
  };

  const isMyTurn = room.status === "playing" && room.turn === myColor && !ended && connected;
  const check = useMemo(() => kingInCheck(board, room.turn), [board, room.turn]);
  const { captured, advantage } = useMemo(() => material(board), [board]);

  const clearSelection = () => {
    setSelected(null);
    setValidMoves([]);
  };

  const commitMove = (move: NetMove) => {
    const { board: next, isCapture } = applyMove(board, move);
    boardRef.current = next;
    setBoard(next);
    setLastMove(move);
    playMoveSound(isCapture);
    clearSelection();

    const at = Date.now();
    setClockBase((cb) => ({
      clocks: { ...cb.clocks, [myColor]: Math.max(0, cb.clocks[myColor] - (at - cb.at)) },
      at,
    }));
    setRoom((r) => ({ ...r, turn: other(myColor) }));

    socket.emit("move", { ...move, result: resultAfterMove(next, myColor) });
  };

  const onSquareClick = (row: number, col: number) => {
    if (!isMyTurn) return;
    const target = selected && validMoves.find((m) => m.row === row && m.col === col);
    if (selected && target) {
      const move = { fromRow: selected.row, fromCol: selected.col, toRow: row, toCol: col };
      if (target.pawnPromote) setPendingPromotion(move);
      else commitMove(move);
      return;
    }
    const piece = board[row][col];
    if (piece && piece[0] === myColor && !(selected?.row === row && selected?.col === col)) {
      setSelected({ row, col });
      setValidMoves(legalMovesFrom(board, row, col));
    } else {
      clearSelection();
    }
  };

  const leave = () => {
    socket.emit("room:leave");
    clearActiveGame();
    onExit();
  };
  const onExitClick = () => (room.status !== "over" && !ended ? setConfirm("exit") : leave());
  const resign = () => {
    socket.emit("resign");
    setConfirm(null);
  };
  const canResign = room.status === "playing" && !ended && connected;
  const offerDraw = () => {
    setDrawDeclined(false);
    setRoom((r) => ({ ...r, drawOffer: myColor }));
    socket.emit("draw:offer");
  };
  const answerDraw = (accept: boolean) => {
    setRoom((r) => ({ ...r, drawOffer: null }));
    socket.emit(accept ? "draw:accept" : "draw:decline");
  };

  const iAskedRematch = room.rematch.includes(myColor);
  const theyAskedRematch = room.rematch.includes(other(myColor));
  const requestRematch = () => {
    setRematchDeclined(false);
    setRoom((r) => ({ ...r, rematch: [...new Set([...r.rematch, myColor])] }));
    socket.emit("rematch:request");
  };
  const declineRematch = () => {
    setRoom((r) => ({ ...r, rematch: [] }));
    socket.emit("rematch:decline");
  };

  const opponentColor = other(myColor);
  const opponent = opponentColor === "w" ? room.white : room.black;
  const opponentName = opponent?.name ?? "Your opponent";
  const waiting = room.status === "waiting";

  return (
    <div className="flex h-dvh items-center justify-center overflow-hidden bg-page px-3 text-fg">
      <div className="flex flex-col gap-2 md:gap-3" style={boardSizeVars}>
        <div className="flex w-(--w) items-center justify-between">
          <button onClick={onExitClick} className={toolbarButton}>
            <ArrowLeft className="h-4 w-4" /> Exit
          </button>
          <div className="flex items-center gap-0.5">
            {gameOver && !showResult && !ended && (
              <button onClick={() => setShowResult(true)} className={toolbarButton}>
                <Trophy className="h-4 w-4" /> Result
              </button>
            )}
            <CodeChip code={room.code} />
          </div>
        </div>

        <PlayerBar
          name={opponent?.name ?? "Waiting for your friend"}
          color={opponentColor}
          ms={clockFor(opponentColor)}
          active={room.status === "playing" && room.turn === opponentColor}
          placeholder={!opponent}
          score={opponent ? opponent.score : undefined}
          awayUntil={room.status === "over" || ended ? null : opponentAwayUntil}
          now={now}
          captured={captured[opponentColor]}
          advantage={advantage[opponentColor]}
        />

        <ChessBoard
          board={board}
          flipped={myColor === "b"}
          selected={selected}
          validMoves={validMoves}
          lastMove={lastMove}
          check={check}
          movable={isMyTurn ? myColor : null}
          onSquareClick={onSquareClick}
        >
          {waiting && <WaitingOverlay code={room.code} />}
          {canResign && (room.drawOffer === myColor || drawDeclined) && (
            <div className="absolute inset-x-0 top-3 flex justify-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-fg px-4 py-2 text-sm font-medium text-page shadow-lg">
                {drawDeclined ? `${opponentName} declined the draw` : `Draw offered to ${opponentName}`}
              </span>
            </div>
          )}
          {!connected && !ended && (
            <div className="absolute inset-x-0 top-3 flex justify-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-fg px-4 py-2 text-sm font-medium text-page shadow-lg">
                <WifiOff className="h-4 w-4" /> Reconnecting…
              </span>
            </div>
          )}
        </ChessBoard>

        <PlayerBar
          name={`${session.name} (you)`}
          color={myColor}
          score={opponent ? (myColor === "w" ? room.white : room.black)?.score : undefined}
          ms={clockFor(myColor)}
          active={room.status === "playing" && room.turn === myColor}
          captured={captured[myColor]}
          advantage={advantage[myColor]}
          onResign={canResign ? () => setConfirm("resign") : undefined}
          onDraw={canResign && !room.drawOffer ? offerDraw : undefined}
        />
      </div>

      {pendingPromotion && (
        <PromotionModal
          color={myColor}
          onClose={() => setPendingPromotion(null)}
          onPick={(promotion) => {
            commitMove({ ...pendingPromotion, promotion });
            setPendingPromotion(null);
          }}
        />
      )}

      {gameOver && showResult && !ended && (
        <Modal onClose={() => setShowResult(false)}>
          <ResultText result={gameOver} myColor={myColor} opponentName={opponentName} />
          <Scoreline
            left="You"
            right={opponentName}
            leftScore={gameOver.scores[myColor]}
            rightScore={gameOver.scores[opponentColor]}
            label={`Score: you ${formatScore(gameOver.scores[myColor])}, ${opponentName} ${formatScore(gameOver.scores[opponentColor])}`}
          />

          {opponentGone ? (
            <p className={noteClass}>{opponentName} left the room, so a rematch isn't possible.</p>
          ) : theyAskedRematch && !iAskedRematch ? (
            <p className={`${noteClass} bg-brass/20 text-fg`}>
              {opponentName} wants a rematch. You'll swap colors.
            </p>
          ) : rematchDeclined ? (
            <p className={noteClass}>{opponentName} doesn't want a rematch right now.</p>
          ) : null}

          <div className="mt-6 flex flex-col gap-3">
            {!opponentGone &&
              (theyAskedRematch && !iAskedRematch ? (
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={requestRematch} disabled={!connected} className={primaryButton}>
                    Accept
                  </button>
                  <button onClick={declineRematch} className={secondaryButton}>
                    Decline
                  </button>
                </div>
              ) : (
                <button
                  onClick={requestRematch}
                  disabled={iAskedRematch || !connected}
                  className={`${primaryButton} inline-flex items-center justify-center gap-2`}
                >
                  <RotateCcw className="h-4 w-4" />
                  {iAskedRematch ? `Waiting for ${opponentName}…` : "Rematch"}
                </button>
              ))}
            <button onClick={leave} className={secondaryButton}>
              Back to home
            </button>
            <button onClick={() => setShowResult(false)} className={linkButton}>
              View board
            </button>
          </div>
        </Modal>
      )}

      {ended && (
        <Modal>
          <h2 className={modalTitle}>{ended === "opponent-left" ? `${opponentName} left` : "Connection lost"}</h2>
          <p className={modalText}>
            {ended === "opponent-left"
              ? "They left the room, so this game has been abandoned."
              : "You couldn't be reconnected to the game server in time, so this game has ended."}
          </p>
          <button onClick={leave} className={`${primaryButton} mt-6`}>
            Back to home
          </button>
        </Modal>
      )}

      {confirm === "exit" && (
        <Modal onClose={() => setConfirm(null)}>
          <h2 className={modalTitle}>{waiting ? "Close this room?" : "Exit the game?"}</h2>
          <p className={modalText}>
            {waiting
              ? "Your friend won't be able to join with this code any more."
              : "The game will be abandoned and your opponent will be told you left."}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <button onClick={leave} className={primaryButton}>
              {waiting ? "Close room" : "Exit game"}
            </button>
            <button onClick={() => setConfirm(null)} className={secondaryButton}>
              {waiting ? "Keep waiting" : "Keep playing"}
            </button>
          </div>
        </Modal>
      )}

      {room.drawOffer === opponentColor && canResign && (
        <Modal onClose={() => answerDraw(false)}>
          <h2 className={modalTitle}>{opponentName} offers a draw</h2>
          <p className={modalText}>Do you accept? You'll both get ½ point.</p>
          <div className="mt-6 flex flex-col gap-3">
            <button onClick={() => answerDraw(true)} className={primaryButton}>
              Accept draw
            </button>
            <button onClick={() => answerDraw(false)} className={secondaryButton}>
              Decline
            </button>
          </div>
        </Modal>
      )}

      {confirm === "resign" && canResign && (
        <Modal onClose={() => setConfirm(null)}>
          <h2 className={modalTitle}>Resign this game?</h2>
          <p className={modalText}>{opponentName} will win the game.</p>
          <div className="mt-6 flex flex-col gap-3">
            <button onClick={resign} className={primaryButton}>
              Resign
            </button>
            <button onClick={() => setConfirm(null)} className={secondaryButton}>
              Keep playing
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };
  return { copied, copy };
}

function CodeChip({ code }: { code: string }) {
  const { copied, copy } = useCopy(code);
  return (
    <button onClick={copy} aria-label="Copy room code" className={toolbarButton}>
      Room <span data-room-code className="font-bold tracking-[0.12em] text-fg tabular-nums">{code}</span>
      {copied ? <Check className="h-4 w-4 text-signal" /> : <Copy className="h-4 w-4" />}
    </button>
  );
}

function WaitingOverlay({ code }: { code: string }) {
  const { copied, copy } = useCopy(code);
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-page/95 p-4 text-center backdrop-blur-[2px]">
      <p className="inline-flex items-center gap-2 text-2xl leading-tight font-bold font-stretch-condensed tracking-tight md:text-3xl">
        <span className="h-2.5 w-2.5 rounded-full bg-signal motion-safe:animate-pulse" />
        Waiting for your friend
      </p>
      <p className="mt-2 text-sm text-fg/70 md:text-base">Send them this code to join your room.</p>
      <button
        onClick={copy}
        className="mt-5 flex cursor-pointer flex-col items-center rounded-2xl bg-surface px-6 py-4 ring-1 ring-fg/15 transition-colors hover:ring-signal"
      >
        <span data-waiting-code className="text-4xl font-extrabold tracking-[0.18em] tabular-nums md:text-5xl">{code}</span>
        <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-fg/60">
          {copied ? <Check className="h-4 w-4 text-signal" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy code"}
        </span>
      </button>
    </div>
  );
}

function ResultText({ result, myColor, opponentName }: { result: GameOver; myColor: Color; opponentName: string }) {
  const won = result.winner === myColor;
  let title: string;
  let text: string;
  if (result.reason === "resign") {
    title = won ? "You won!" : "You lost";
    text = won ? `${opponentName} resigned.` : "You resigned.";
  } else if (result.reason === "agreement") {
    title = "Draw";
    text = "You agreed to a draw. You both get ½ point.";
  } else if (result.reason === "stalemate") {
    title = "Draw";
    text = "Stalemate: there are no legal moves left.";
  } else if (result.reason === "timeout") {
    title = won ? "You won!" : "You lost";
    text = won ? `${opponentName} ran out of time.` : "You ran out of time.";
  } else {
    title = won ? "You won!" : "You lost";
    text = won ? "Checkmate. Well played." : `Checkmate. ${opponentName} got you this time.`;
  }
  return (
    <>
      <h2 className={modalTitle}>{title}</h2>
      <p className={modalText}>{text}</p>
    </>
  );
}

export default OnlineGame;
