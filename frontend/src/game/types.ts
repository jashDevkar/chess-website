export type Color = "w" | "b";
export type Board = Array<Array<string | null>>;

export interface PlayerInfo {
  name: string;
  connected: boolean;
  score: number;
}

export interface Clocks {
  w: number;
  b: number;
}

export interface RoomState {
  code: string;
  status: "waiting" | "playing" | "over";
  white: PlayerInfo;
  black: PlayerInfo | null;
  clocks: Clocks;
  turn: Color;
  timeControl: number;
  result: GameOver | null;
  rematch: Color[];
  drawOffer: Color | null;
}

export interface NetMove {
  fromRow: number;
  fromCol: number;
  toRow: number;
  toCol: number;
  promotion?: string;
}

export type GameResult = "checkmate" | "stalemate";

export interface GameOver {
  reason: "checkmate" | "stalemate" | "timeout" | "resign" | "agreement";
  winner: Color | null;
  clocks: Clocks;
  scores: Clocks;
}

export interface Session {
  color: Color;
  name: string;
  token: string;
  state: RoomState;
  moves: NetMove[];
}

export type RoomResponse = ({ ok: true } & Session) | { ok: false; error: string };
