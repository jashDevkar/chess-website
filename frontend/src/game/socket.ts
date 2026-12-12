import { io } from "socket.io-client";
import type { RoomResponse } from "./types";

const SERVER_URL = import.meta.env.VITE_SERVER_URL ?? "http://localhost:8000";

export const socket = io(SERVER_URL, { autoConnect: false });

const REQUEST_TIMEOUT_MS = 5000;

export function request<T>(event: string, payload: unknown): Promise<T> {
  if (!socket.connected) socket.connect();
  return new Promise((resolve, reject) => {
    socket.timeout(REQUEST_TIMEOUT_MS).emit(event, payload, (err: Error | null, response: T) => {
      if (err) reject(new Error("Couldn't reach the game server. Is it running?"));
      else resolve(response);
    });
  });
}

const ACTIVE_GAME_KEY = "chess:activeGame";

export interface SavedGame {
  code: string;
  token: string;
}

export function saveActiveGame(game: SavedGame) {
  sessionStorage.setItem(ACTIVE_GAME_KEY, JSON.stringify(game));
}

export function loadActiveGame(): SavedGame | null {
  return JSON.parse(sessionStorage.getItem(ACTIVE_GAME_KEY) ?? "null");
}

export function clearActiveGame() {
  sessionStorage.removeItem(ACTIVE_GAME_KEY);
}

export function rejoin(game: SavedGame) {
  return request<RoomResponse>("room:rejoin", game);
}
