import { v6 as uuidv6 } from "uuid";

const RECONNECT_GRACE_MS = Number(process.env.RECONNECT_GRACE_MS) || 30 * 1000;
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 6;

const rooms = new Map();

const other = (color) => (color === "w" ? "b" : "w");

function newCode() {
  let code;
  do {
    code = Array.from(
      { length: CODE_LENGTH },
      () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)],
    ).join("");
  } while (rooms.has(code));
  return code;
}

function newPlayer(socketId, name) {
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

function publicState(room) {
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
  };
}

function playerColor(room, socketId) {
  if (room.players.w.id === socketId) return "w";
  if (room.players.b?.id === socketId) return "b";
  return null;
}

function seatOf(socket) {
  const room = rooms.get(socket.data.code);
  const color = room && playerColor(room, socket.id);
  return color ? { room, color } : null;
}

function endGame(io, room, result) {
  clearTimeout(room.timer);
  room.timer = null;
  room.status = "over";
  room.result = result;
  if (result.winner) room.players[result.winner].score += 1;
  else {
    room.players.w.score += 0.5;
    room.players.b.score += 0.5;
  }
  io.to(room.code).emit("game:over", { ...result, clocks: { ...room.clocks }, scores: scores(room) });
}

function scheduleFlag(io, room) {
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

function leaveCurrentRoom(io, socket) {
  const seat = seatOf(socket);
  if (socket.data.code) socket.leave(socket.data.code);
  socket.data.code = null;
  if (seat) abandonRoom(io, seat.room, socket);
}

function handleDisconnect(io, socket) {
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

function startRematch(io, room) {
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

function seat(socket, room, color) {
  socket.join(room.code);
  socket.data.code = room.code;
  return { ok: true, color, name: room.players[color].name, token: room.players[color].token };
}

export function registerRoomHandlers(io) {
  io.on("connection", (socket) => {
    socket.data.code = null;

    socket.on("room:create", ({ name, minutes }, ack) => {
      const timeControl = minutes * 60 * 1000;
      const room = {
        code: newCode(),
        status: "waiting",
        players: { w: newPlayer(socket.id, name), b: null },
        timeControl,
        clocks: { w: timeControl, b: timeControl },
        turn: "w",
        lastTick: 0,
        timer: null,
        moves: [],
        result: null,
        rematch: new Set(),
      };
      rooms.set(room.code, room);
      ack({ ...seat(socket, room, "w"), state: publicState(room), moves: [] });
    });

    socket.on("room:join", ({ name, code }, ack) => {
      const room = rooms.get(code);
      if (!room) return ack({ ok: false, error: "No room found with that code." });
      if (room.players.w.id === socket.id) {
        return ack({ ok: false, error: "You can't join your own room." });
      }
      if (room.status !== "waiting" || room.players.b) {
        return ack({ ok: false, error: "That room already has two players." });
      }

      room.players.b = newPlayer(socket.id, name);
      room.status = "playing";
      room.lastTick = Date.now();
      scheduleFlag(io, room);

      const seated = seat(socket, room, "b");
      const state = publicState(room);
      socket.to(code).emit("game:start", state);
      ack({ ...seated, state, moves: [] });
    });

    socket.on("room:rejoin", ({ code, token }, ack) => {
      const room = rooms.get(code);
      const color = room && ["w", "b"].find((c) => room.players[c]?.token === token);
      if (!color) return ack({ ok: false, error: "That game has ended." });

      const player = room.players[color];
      clearTimeout(player.graceTimer);
      player.graceTimer = null;
      player.id = socket.id;

      const seated = seat(socket, room, color);
      socket.to(room.code).emit("opponent:reconnected");
      ack({ ...seated, state: publicState(room), moves: room.moves });
    });

    socket.on("move", ({ result, ...move }) => {
      const seated = seatOf(socket);
      if (!seated) return;
      const { room, color } = seated;
      if (room.status !== "playing" || color !== room.turn) return;

      const now = Date.now();
      room.clocks[color] -= now - room.lastTick;
      if (room.clocks[color] <= 0) {
        room.clocks[color] = 0;
        return endGame(io, room, { reason: "timeout", winner: other(color) });
      }
      room.turn = other(color);
      room.lastTick = now;

      room.moves.push(move);
      io.to(room.code).emit("move:made", { move, by: color, clocks: { ...room.clocks }, turn: room.turn });

      if (result === "checkmate") endGame(io, room, { reason: "checkmate", winner: color });
      else if (result === "stalemate") endGame(io, room, { reason: "stalemate", winner: null });
      else scheduleFlag(io, room);
    });

    socket.on("resign", () => {
      const seated = seatOf(socket);
      if (!seated || seated.room.status !== "playing") return;
      const { room, color } = seated;
      room.clocks[room.turn] = Math.max(0, room.clocks[room.turn] - (Date.now() - room.lastTick));
      endGame(io, room, { reason: "resign", winner: other(color) });
    });

    socket.on("rematch:request", () => {
      const seated = seatOf(socket);
      if (!seated || seated.room.status !== "over") return;
      const { room, color } = seated;
      room.rematch.add(color);
      if (room.rematch.size === 2) startRematch(io, room);
      else io.to(room.code).emit("rematch:requested", { by: color });
    });

    socket.on("rematch:decline", () => {
      const seated = seatOf(socket);
      if (!seated || seated.room.status !== "over") return;
      seated.room.rematch.clear();
      io.to(seated.room.code).emit("rematch:declined", { by: seated.color });
    });

    socket.on("room:leave", () => leaveCurrentRoom(io, socket));
    socket.on("disconnect", () => handleDisconnect(io, socket));
  });
}
