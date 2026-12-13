import { v6 as uuidv6 } from "uuid";

const RECONNECT_GRACE_MS = Number(process.env.RECONNECT_GRACE_MS) || 30 * 1000;
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 6;

export const rooms = new Map();

export const other = (color) => (color === "w" ? "b" : "w");

export function newCode() {
  let code;
  do {
    code = Array.from(
      { length: CODE_LENGTH },
      () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)],
    ).join("");
  } while (rooms.has(code));
  return code;
}

export function newPlayer(socketId, name) {
  return { id: socketId, name, token: uuidv6(), graceTimer: null, score: 0 };
}

function liveClocks(room) {
  const clocks = { ...room.clocks };
  if (room.status === "playing") {
    clocks[room.turn] = Math.max(0, clocks[room.turn] - (Date.now() - room.lastTick));
  }
  return clocks;
}

const publicPlayer = (player) =>
  player && { name: player.name, connected: player.id !== null, score: player.score };

const scores = (room) => ({ w: room.players.w.score, b: room.players.b?.score ?? 0 });

export function publicState(room) {
  return {
    code: room.code,
    status: room.status,
    white: publicPlayer(room.players.w),
    black: publicPlayer(room.players.b),
    clocks: liveClocks(room),
    turn: room.turn,
    timeControl: room.timeControl,
    result: room.result && { ...room.result, clocks: { ...room.clocks }, scores: scores(room) },
    rematch: [...room.rematch],
    drawOffer: room.drawOffer,
  };
}

function playerColor(room, socketId) {
  if (room.players.w.id === socketId) return "w";
  if (room.players.b?.id === socketId) return "b";
  return null;
}

export function seatOf(socket) {
  const room = rooms.get(socket.data.code);
  const color = room && playerColor(room, socket.id);
  return color ? { room, color } : null;
}

export function endGame(io, room, result) {
  clearTimeout(room.timer);
  room.timer = null;
  room.status = "over";
  room.result = result;
  room.drawOffer = null;
  if (result.winner) room.players[result.winner].score += 1;
  else {
    room.players.w.score += 0.5;
    room.players.b.score += 0.5;
  }
  io.to(room.code).emit("game:over", { ...result, clocks: { ...room.clocks }, scores: scores(room) });
}

export function scheduleFlag(io, room) {
  clearTimeout(room.timer);
  room.timer = setTimeout(() => {
    room.clocks[room.turn] = 0;
    endGame(io, room, { reason: "timeout", winner: other(room.turn) });
  }, room.clocks[room.turn]);
}

function deleteRoom(io, room) {
  clearTimeout(room.timer);
  for (const player of [room.players.w, room.players.b]) clearTimeout(player?.graceTimer);
  rooms.delete(room.code);
  io.in(room.code).socketsLeave(room.code);
}

function abandonRoom(io, room, leaverSocket) {
  const event = ["opponent:left", { status: room.status }];
  if (leaverSocket) leaverSocket.to(room.code).emit(...event);
  else io.to(room.code).emit(...event);
  deleteRoom(io, room);
}

export function leaveCurrentRoom(io, socket) {
  const seat = seatOf(socket);
  if (socket.data.code) socket.leave(socket.data.code);
  socket.data.code = null;
  if (seat) abandonRoom(io, seat.room, socket);
}

export function handleDisconnect(io, socket) {
  const seat = seatOf(socket);
  if (!seat) return;
  const { room, color } = seat;
  const player = room.players[color];
  player.id = null;

  if (room.status === "over") {
    if (!room.players[other(color)]?.id) deleteRoom(io, room);
    return;
  }

  io.to(room.code).emit("opponent:disconnected", { graceMs: RECONNECT_GRACE_MS });
  player.graceTimer = setTimeout(() => {
    player.graceTimer = null;
    abandonRoom(io, room, null);
  }, RECONNECT_GRACE_MS);
}

export function startRematch(io, room) {
  room.players = { w: room.players.b, b: room.players.w };
  room.clocks = { w: room.timeControl, b: room.timeControl };
  room.turn = "w";
  room.moves = [];
  room.result = null;
  room.rematch.clear();
  room.status = "playing";
  room.lastTick = Date.now();
  scheduleFlag(io, room);

  const state = publicState(room);
  for (const color of ["w", "b"]) {
    const id = room.players[color].id;
    if (id) io.to(id).emit("game:rematch", { color, state });
  }
}

export function seat(socket, room, color) {
  socket.join(room.code);
  socket.data.code = room.code;
  return { ok: true, color, name: room.players[color].name, token: room.players[color].token };
}
