import {
  endGame,
  handleDisconnect,
  leaveCurrentRoom,
  newCode,
  newPlayer,
  other,
  publicState,
  rooms,
  scheduleFlag,
  seat,
  seatOf,
  startRematch,
} from "./utils/rooms.utils.js";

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
        drawOffer: null,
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
      room.drawOffer = null;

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

    socket.on("draw:offer", () => {
      const seated = seatOf(socket);
      if (!seated || seated.room.status !== "playing") return;
      seated.room.drawOffer = seated.color;
      io.to(seated.room.code).emit("draw:offered", { by: seated.color });
    });

    socket.on("draw:accept", () => {
      const seated = seatOf(socket);
      if (!seated || seated.room.drawOffer !== other(seated.color)) return;
      const { room } = seated;
      room.clocks[room.turn] = Math.max(0, room.clocks[room.turn] - (Date.now() - room.lastTick));
      endGame(io, room, { reason: "agreement", winner: null });
    });

    socket.on("draw:decline", () => {
      const seated = seatOf(socket);
      if (!seated || seated.room.drawOffer !== other(seated.color)) return;
      seated.room.drawOffer = null;
      io.to(seated.room.code).emit("draw:declined", { by: seated.color });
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
