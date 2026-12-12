import { useState, type FormEvent } from "react";
import { ArrowLeft } from "lucide-react";
import wk from "../../pieces/wk.svg";
import bk from "../../pieces/bk.svg";
import wn from "../../pieces/wn.svg";
import Modal, { inputClass, modalText, modalTitle, primaryButton } from "./Modal";
import { request } from "../game/socket";
import type { RoomResponse, Session } from "../game/types";
import type { LocalSetup } from "../game/local";

type Step = "choose" | "create" | "join" | "local";

interface PlayModalProps {
  onClose: () => void;
  onEntered: (session: Session) => void;
  onLocal: (setup: LocalSetup) => void;
  username?: string;
}

const NAME_KEY = "chess:lastName";
const LOCAL_NAMES_KEY = "chess:localNames";
const TIME_OPTIONS = [3, 5, 10];

function PlayModal({ onClose, onEntered, onLocal, username }: PlayModalProps) {
  const [step, setStep] = useState<Step>("choose");
  const [name, setName] = useState(() => username ?? localStorage.getItem(NAME_KEY) ?? "");
  const [code, setCode] = useState("");
  const [minutes, setMinutes] = useState(10);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const trimmedName = name.trim();
  const canSubmit = !busy && trimmedName !== "" && (step !== "join" || code !== "");

  const goTo = (next: Step) => {
    setStep(next);
    setError("");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res =
        step === "create"
          ? await request<RoomResponse>("room:create", { name: trimmedName, minutes })
          : await request<RoomResponse>("room:join", { name: trimmedName, code });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      if (!username) localStorage.setItem(NAME_KEY, trimmedName);
      const { ok: _ok, ...session } = res;
      onEntered(session);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (step === "choose") {
    return (
      <Modal onClose={onClose}>
        <h2 className={modalTitle}>How do you want to play?</h2>
        <div className="mt-5 -mx-2 flex flex-col">
          <Option
            piece={wk}
            title="Create room"
            body="You play white and get a code to send."
            onClick={() => goTo("create")}
          />
          <Option
            piece={bk}
            title="Join room"
            body="Enter the code your friend sent you."
            onClick={() => goTo("join")}
          />
          <Option
            piece={wn}
            title="Play one to one"
            body="Two players take turns on this device."
            onClick={() => goTo("local")}
          />
        </div>
      </Modal>
    );
  }

  const back = (
    <button
      type="button"
      onClick={() => goTo("choose")}
      disabled={busy}
      className="mb-4 -ml-1 inline-flex cursor-pointer items-center gap-1 rounded-lg px-1 py-0.5 text-sm text-fg/60 transition-colors hover:text-fg disabled:opacity-40"
    >
      <ArrowLeft className="h-4 w-4" /> Back
    </button>
  );

  if (step === "local") {
    return (
      <Modal onClose={onClose}>
        {back}
        <LocalForm onStart={onLocal} />
      </Modal>
    );
  }

  const isCreate = step === "create";
  return (
    <Modal onClose={busy ? undefined : onClose}>
      {back}
      <h2 className={modalTitle}>{isCreate ? "Create a room" : "Join a room"}</h2>
      <p className={modalText}>
        {isCreate
          ? "You'll play white. Share the room code with your friend once you're in."
          : "Enter the code your friend shared with you."}
      </p>

      <form onSubmit={submit} className="mt-6 flex flex-col gap-3">
        {!username && (
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
            placeholder="Your name"
            aria-label="Your name"
            className={inputClass}
          />
        )}
        {!isCreate && (
          <input
            autoFocus={!!username}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={6}
            placeholder="Room code"
            aria-label="Room code"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            className={`${inputClass} text-lg font-semibold tracking-[0.25em] tabular-nums uppercase placeholder:text-base placeholder:font-normal placeholder:tracking-normal placeholder:normal-case`}
          />
        )}
        {isCreate && <TimePicker value={minutes} onChange={setMinutes} />}
        {error && <p role="alert" className="text-sm font-medium text-signal-soft">{error}</p>}
        <button type="submit" disabled={!canSubmit} className={`${primaryButton} mt-2`}>
          {busy ? (isCreate ? "Creating…" : "Joining…") : isCreate ? "Create room" : "Join room"}
        </button>
      </form>
    </Modal>
  );
}

function loadLocalNames(): [string, string] {
  return JSON.parse(localStorage.getItem(LOCAL_NAMES_KEY) ?? "null") ?? [localStorage.getItem(NAME_KEY) ?? "", ""];
}

function LocalForm({ onStart }: { onStart: (setup: LocalSetup) => void }) {
  const [names, setNames] = useState(loadLocalNames);
  const [rotate, setRotate] = useState(true);
  const [minutes, setMinutes] = useState(10);
  const trimmed: [string, string] = [names[0].trim(), names[1].trim()];
  const canStart = trimmed[0] !== "" && trimmed[1] !== "";

  const setName = (i: 0 | 1, value: string) =>
    setNames((n) => (i === 0 ? [value, n[1]] : [n[0], value]));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    localStorage.setItem(LOCAL_NAMES_KEY, JSON.stringify(trimmed));
    onStart({ names: trimmed, rotate, minutes });
  };

  return (
    <>
      <h2 className={modalTitle}>Play one to one</h2>
      <p className={modalText}>Share this screen and take turns. Player 1 starts with white.</p>
      <form onSubmit={submit} className="mt-6 flex flex-col gap-3">
        {([0, 1] as const).map((i) => (
          <label key={i} className="flex items-center gap-3">
            <span className="shrink-0 rounded-lg bg-bone p-0.5">
              <img src={i === 0 ? wk : bk} alt="" className="h-9 w-9" />
            </span>
            <input
              autoFocus={i === 0}
              value={names[i]}
              onChange={(e) => setName(i, e.target.value)}
              maxLength={20}
              placeholder={`Player ${i + 1} name`}
              aria-label={`Player ${i + 1} name`}
              className={inputClass}
            />
          </label>
        ))}
        <TimePicker value={minutes} onChange={setMinutes} />
        <button
          type="button"
          role="switch"
          aria-checked={rotate}
          onClick={() => setRotate((r) => !r)}
          className="mt-1 flex cursor-pointer items-center justify-between gap-4 rounded-xl px-1 py-2 text-left"
        >
          <span>
            <span className="block font-semibold">Rotate board after every move</span>
            <span className="block text-sm text-fg/60">The side to move always sits at the bottom.</span>
          </span>
          <span
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${rotate ? "bg-signal" : "bg-fg/20"}`}
          >
            <span
              className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${rotate ? "translate-x-5" : ""}`}
            />
          </span>
        </button>
        <button type="submit" disabled={!canStart} className={`${primaryButton} mt-2`}>
          Start game
        </button>
      </form>
    </>
  );
}

function TimePicker({ value, onChange }: { value: number; onChange: (minutes: number) => void }) {
  return (
    <div role="radiogroup" aria-label="Time per player" className="mt-1">
      <span className="mb-2 block text-sm font-medium text-fg/60">Time per player</span>
      <div className="grid grid-cols-3 gap-2">
        {TIME_OPTIONS.map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={value === m}
            onClick={() => onChange(m)}
            className={`cursor-pointer rounded-xl py-2.5 font-semibold tabular-nums transition-colors ${
              value === m ? "bg-fg text-page" : "bg-page text-fg/70 ring-1 ring-fg/15 hover:text-fg"
            }`}
          >
            {m} min
          </button>
        ))}
      </div>
    </div>
  );
}

interface OptionProps {
  piece: string;
  title: string;
  body: string;
  onClick: () => void;
}

function Option({ piece, title, body, onClick }: OptionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-page"
    >
      <span className="shrink-0 rounded-lg bg-bone p-0.5">
        <img src={piece} alt="" className="h-10 w-10" />
      </span>
      <span>
        <span className="block text-lg leading-tight font-semibold">{title}</span>
        <span className="block text-sm text-fg/60">{body}</span>
      </span>
    </button>
  );
}

export default PlayModal;
