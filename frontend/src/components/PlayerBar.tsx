import { Flag, Flame, Handshake, WifiOff } from "lucide-react";
import { pieceImages } from "../game/pieces";
import type { Color } from "../game/types";

export function formatScore(score: number) {
  const whole = Math.floor(score);
  if (score % 1 === 0) return String(whole);
  return whole === 0 ? "½" : `${whole}½`;
}

function formatClock(ms: number) {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

interface PlayerBarProps {
  name: string;
  color: Color;
  active: boolean;
  ms: number;
  placeholder?: boolean;
  score?: number;
  streak?: number;
  awayUntil?: number | null;
  now?: number;
  captured?: string[];
  advantage?: number;
  onResign?: () => void;
  onDraw?: () => void;
}

function PlayerBar({
  name,
  color,
  active,
  ms,
  placeholder,
  score,
  streak = 0,
  awayUntil,
  now = Date.now(),
  captured = [],
  advantage = 0,
  onResign,
  onDraw,
}: PlayerBarProps) {
  return (
    <div className="flex w-(--w) items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        <span className="shrink-0 rounded-md bg-bone p-0.5">
          <img src={pieceImages[color + "k"]} alt={color === "w" ? "White" : "Black"} className="h-8 w-8 md:h-9 md:w-9" />
        </span>
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className={`truncate text-base leading-tight font-semibold md:text-lg ${placeholder ? "text-fg/45" : ""}`}>
              {name}
            </span>
            {score !== undefined && (
              <span
                title="Score: 1 for a win, ½ for a draw"
                aria-label={`Score ${formatScore(score)}`}
                className="shrink-0 rounded-md bg-brass/20 px-1.5 py-0.5 text-sm leading-none font-bold tabular-nums text-brass"
              >
                {formatScore(score)}
              </span>
            )}
            {streak >= 2 && (
              <span
                title={`${streak} wins in a row`}
                aria-label={`Streak ${streak}`}
                className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-signal/15 px-1.5 py-0.5 text-sm leading-none font-bold tabular-nums text-signal-soft"
              >
                <Flame className="h-3.5 w-3.5" />
                {streak}
              </span>
            )}
            {awayUntil != null && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-signal/12 px-2 py-0.5 text-xs font-medium text-signal-soft">
                <WifiOff className="h-3 w-3" />
                {Math.max(0, Math.ceil((awayUntil - now) / 1000))}s
              </span>
            )}
            {onResign && (
              <button
                onClick={onResign}
                aria-label={`Resign for ${name}`}
                title="Resign"
                className="shrink-0 cursor-pointer rounded-md p-1 text-fg/45 transition-colors hover:bg-signal/15 hover:text-signal-soft"
              >
                <Flag className="h-4 w-4" />
              </button>
            )}
            {onDraw && (
              <button
                onClick={onDraw}
                aria-label={`Offer draw for ${name}`}
                title="Offer a draw"
                className="-ml-1.5 shrink-0 cursor-pointer rounded-md p-1 text-fg/45 transition-colors hover:bg-brass/15 hover:text-brass"
              >
                <Handshake className="h-4 w-4" />
              </button>
            )}
          </div>
          <div aria-label={`Captured ${captured.length}, advantage ${advantage}`} className="flex h-4 items-center md:h-5">
            {captured.length > 0 && (
              <span className="flex items-center rounded-sm bg-bone/90 px-0.5">
                {captured.map((piece, i) => (
                  <img
                    key={i}
                    src={pieceImages[piece]}
                    alt=""
                    className={`h-4 w-4 md:h-5 md:w-5 ${i === 0 ? "" : captured[i - 1] === piece ? "-ml-2.5" : "ml-0.5"}`}
                  />
                ))}
              </span>
            )}
            {advantage > 0 && <span className="ml-1 text-xs font-semibold text-fg/60 md:text-sm">+{advantage}</span>}
          </div>
        </div>
      </div>
      <span
        role="timer"
        aria-label={`${name}: ${formatClock(ms)} left`}
        className={`shrink-0 rounded-lg px-3 py-1 text-xl leading-tight font-bold tabular-nums transition-colors md:px-3.5 md:text-2xl ${
          active && ms < 20_000
            ? "bg-signal-deep text-white motion-safe:animate-pulse"
            : active
              ? "bg-signal text-white"
              : "bg-surface text-fg/45 ring-1 ring-fg/15"
        }`}
      >
        {formatClock(ms)}
      </span>
    </div>
  );
}

interface ScorelineProps {
  left: string;
  right: string;
  leftScore: number;
  rightScore: number;
  label: string;
}

export function Scoreline({ left, right, leftScore, rightScore, label }: ScorelineProps) {
  return (
    <div
      aria-label={label}
      className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl bg-page px-4 py-3"
    >
      <span className="truncate text-sm font-medium text-fg/70">{left}</span>
      <span className="text-3xl leading-none font-extrabold font-stretch-condensed tabular-nums">
        {formatScore(leftScore)}
        <span className="px-2 text-fg/35">–</span>
        {formatScore(rightScore)}
      </span>
      <span className="truncate text-right text-sm font-medium text-fg/70">{right}</span>
    </div>
  );
}

export default PlayerBar;
