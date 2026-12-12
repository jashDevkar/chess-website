import { useEffect, useRef, useState, type KeyboardEvent } from "react";

const START_MS = 10 * 60 * 1000;

type Side = "left" | "right";

interface DialProps {
  cx: number;
  usedMs: number;
  running: boolean;
}

function Dial({ cx, usedMs, running }: DialProps) {
  const cy = 186;
  const minuteAngle = 300 + (usedMs / 60_000) * 6;
  const hourAngle = (5 + 50 / 60) * 30 + (usedMs / 3_600_000) * 30;
  const secondAngle = ((usedMs / 1000) % 60) * 6;

  return (
    <g>
      <circle cx={cx} cy={cy} r={104} className="fill-signal-deep" />
      <circle cx={cx} cy={cy} r={96} className="fill-face" />
      {Array.from({ length: 60 }, (_, i) => {
        const major = i % 5 === 0;
        return (
          <line
            key={i}
            x1={cx}
            y1={cy - 88}
            x2={cx}
            y2={cy - (major ? 74 : 82)}
            transform={`rotate(${i * 6} ${cx} ${cy})`}
            className="stroke-hand"
            strokeWidth={major ? 3.5 : 1.25}
            strokeLinecap="round"
          />
        );
      })}
      <path
        d={`M ${cx + 3} ${cy - 66} l 15 4 l -11 11 z`}
        className="fill-signal"
        transform={`rotate(${usedMs >= START_MS ? 70 : 0} ${cx + 3} ${cy - 66})`}
      />
      <line
        x1={cx}
        y1={cy + 10}
        x2={cx}
        y2={cy - 46}
        transform={`rotate(${hourAngle} ${cx} ${cy})`}
        className="stroke-hand"
        strokeWidth={7}
        strokeLinecap="round"
      />
      <line
        x1={cx}
        y1={cy + 14}
        x2={cx}
        y2={cy - 72}
        transform={`rotate(${minuteAngle} ${cx} ${cy})`}
        className="stroke-hand"
        strokeWidth={4.5}
        strokeLinecap="round"
      />
      {running && (
        <line
          x1={cx}
          y1={cy + 20}
          x2={cx}
          y2={cy - 82}
          transform={`rotate(${secondAngle} ${cx} ${cy})`}
          className="stroke-signal"
          strokeWidth={1.75}
          strokeLinecap="round"
        />
      )}
      <circle cx={cx} cy={cy} r={6} className="fill-hand" />
    </g>
  );
}

interface PlungerProps {
  cx: number;
  down: boolean;
  label: string;
  onPress: () => void;
}

function Plunger({ cx, down, label, onPress }: PlungerProps) {
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPress();
    }
  };
  return (
    <g
      role="button"
      tabIndex={down ? -1 : 0}
      aria-label={label}
      aria-disabled={down}
      onClick={down ? undefined : onPress}
      onKeyDown={down ? undefined : onKey}
      className={down ? "" : "cursor-pointer"}
    >
      <g
        className="transition-transform duration-150 ease-out motion-reduce:transition-none"
        style={{ transform: `translateY(${down ? 20 : 0}px)` }}
      >
        <rect x={cx - 9} y={44} width={18} height={30} className="fill-steel" />
        <rect x={cx - 46} y={26} width={92} height={24} rx={12} className="fill-brass" />
        <rect x={cx - 38} y={30} width={76} height={6} rx={3} className="fill-face opacity-35" />
      </g>
    </g>
  );
}

function ChessClock() {
  const [running, setRunning] = useState<Side>("left");
  const [used, setUsed] = useState({ left: 0, right: 0 });
  const lastTick = useRef<number | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let interval = 0;
    const tick = () => {
      const now = performance.now();
      const delta = lastTick.current === null ? 0 : now - lastTick.current;
      lastTick.current = now;
      setUsed((u) => ({ ...u, [running]: Math.min(START_MS, u[running] + delta) }));
    };
    lastTick.current = null;
    if (reduce) {
      interval = window.setInterval(tick, 1000);
    } else {
      const loop = () => {
        tick();
        frame = requestAnimationFrame(loop);
      };
      frame = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(interval);
    };
  }, [running]);

  const press = (side: Side) => setRunning(side === "left" ? "right" : "left");

  return (
    <svg
      viewBox="0 0 560 340"
      className="h-auto w-full overflow-visible"
      role="group"
      aria-label="A chess clock. Press the raised button to stop your side and start the other."
    >
      <Plunger cx={140} down={running !== "left"} label="Press the clock for you" onPress={() => press("left")} />
      <Plunger cx={420} down={running !== "right"} label="Press the clock for your friend" onPress={() => press("right")} />

      <rect x={20} y={70} width={520} height={250} rx={40} className="fill-signal-deep" />
      <rect x={20} y={70} width={520} height={232} rx={40} className="fill-signal" />
      <rect x={48} y={316} width={70} height={14} rx={4} className="fill-steel" />
      <rect x={442} y={316} width={70} height={14} rx={4} className="fill-steel" />

      <Dial cx={140} usedMs={used.left} running={running === "left"} />
      <Dial cx={420} usedMs={used.right} running={running === "right"} />
    </svg>
  );
}

export default ChessClock;
