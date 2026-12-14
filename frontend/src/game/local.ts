import type { Clocks, Color, NetMove } from "./types";

export type PlayerIndex = 0 | 1;

export interface LocalResult {
  reason: "checkmate" | "stalemate" | "resign" | "timeout" | "agreement";
  winner: Color | null;
}

export interface LocalSetup {
  names: [string, string];
  rotate: boolean;
  minutes: number;
  level?: number;
}

export interface LocalGameState extends LocalSetup {
  whiteIs: PlayerIndex;
  scores: [number, number];
  streak: { player: PlayerIndex; count: number } | null;
  moves: NetMove[];
  result: LocalResult | null;
  clocks: Clocks;
  lastTick: number;
}

const KEY = "chess:oneToOne";

const fullClocks = (minutes: number): Clocks => ({ w: minutes * 60 * 1000, b: minutes * 60 * 1000 });

export function newLocalGame(setup: LocalSetup, whiteIs: PlayerIndex = 0): LocalGameState {
  return {
    ...setup,
    whiteIs,
    scores: [0, 0],
    streak: null,
    moves: [],
    result: null,
    clocks: fullClocks(setup.minutes),
    lastTick: Date.now(),
  };
}

export function saveLocalGame(state: LocalGameState) {
  sessionStorage.setItem(KEY, JSON.stringify(state));
}

export function loadLocalGame(): LocalGameState | null {
  return JSON.parse(sessionStorage.getItem(KEY) ?? "null");
}

export function clearLocalGame() {
  sessionStorage.removeItem(KEY);
}

export const turnOf = (state: Pick<LocalGameState, "moves">): Color => (state.moves.length % 2 === 0 ? "w" : "b");

export function timeLeft(state: LocalGameState, color: Color, now: number) {
  if (state.result || color !== turnOf(state)) return state.clocks[color];
  return Math.max(0, state.clocks[color] - Math.max(0, now - state.lastTick));
}

export function addMove(state: LocalGameState, move: NetMove): LocalGameState {
  const now = Date.now();
  const turn = turnOf(state);
  return {
    ...state,
    moves: [...state.moves, move],
    clocks: { ...state.clocks, [turn]: timeLeft(state, turn, now) },
    lastTick: now,
  };
}

export function playerFor(state: Pick<LocalGameState, "whiteIs">, color: Color): PlayerIndex {
  return color === "w" ? state.whiteIs : ((1 - state.whiteIs) as PlayerIndex);
}

export function scoreGame(state: LocalGameState, result: LocalResult): LocalGameState {
  if (state.result) return state;
  const turn = turnOf(state);
  state = { ...state, clocks: { ...state.clocks, [turn]: timeLeft(state, turn, Date.now()) } };
  if (!result.winner) {
    return { ...state, result, scores: [state.scores[0] + 0.5, state.scores[1] + 0.5], streak: null };
  }
  const winner = playerFor(state, result.winner);
  const scores: [number, number] = [...state.scores];
  scores[winner] += 1;
  const count = state.streak?.player === winner ? state.streak.count + 1 : 1;
  return { ...state, result, scores, streak: { player: winner, count } };
}

export function nextGame(state: LocalGameState): LocalGameState {
  const decisive = state.result?.winner != null;
  return {
    ...state,
    whiteIs: decisive ? ((1 - state.whiteIs) as PlayerIndex) : state.whiteIs,
    moves: [],
    result: null,
    clocks: fullClocks(state.minutes),
    lastTick: Date.now(),
  };
}
