
import { Chess } from "chess.js";

const headers = {
  "content-type": "application/json",
  "cache-control": "no-store",
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "content-type",
  "access-control-allow-methods": "GET,POST,OPTIONS"
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers });

const makeCode = () => Math.random().toString(36).slice(2, 7).toUpperCase();

const read = async (env, id) => {
  const raw = await env.GAMES.get(id);
  return raw ? JSON.parse(raw) : null;
};

const save = async (env, id, game) => {
  game.updated = Date.now();
  game.revision = (game.revision || 0) + 1;

  await env.GAMES.put(id, JSON.stringify(game), {
    expirationTtl: 60 * 60 * 8
  });

  if (env.GAME_ROOMS) {
    const room = env.GAME_ROOMS.get(env.GAME_ROOMS.idFromName(id));
    await room.fetch("https://chessly-room/broadcast", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type: "state", game })
    });
  }
};

export async function onRequestOptions() {
  return new Response(null, { headers });
}

export async function onRequestGet({ request, env }) {
  const id = (new URL(request.url).searchParams.get("code") || "").toUpperCase();

  if (!/^[A-Z0-9]{5}$/.test(id)) {
    return json({ error: "Enter a valid five-character lobby code." }, 400);
  }

  const game = await read(env, id);
  if (!game) return json({ error: "Lobby not found or expired." }, 404);

  return json({ game });
}

export async function onRequestPost({ request, env }) {
  let body;

  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  const playerId = String(body.playerId || "");

  if (body.action === "create") {
    if (!playerId) return json({ error: "Missing player ID." }, 400);

    let id;
    do {
      id = makeCode();
    } while (await read(env, id));

    const game = {
      fen: new Chess().fen(),
      moves: [],
      players: 1,
      hostId: playerId,
      guestId: null,
      playerColors: { [playerId]: "w" },
      firstVotes: {},
      firstPlayerId: null,
      startAt: null,
      revision: 0,
      created: Date.now(),
      updated: Date.now(),
      status: "waiting",
      chat: [],
      swapVotes: [],
      swapVersion: 0
    };

    await save(env, id, game);
    return json({ code: id, color: "w", game });
  }

  const id = String(body.code || "").toUpperCase();

  if (!/^[A-Z0-9]{5}$/.test(id)) {
    return json({ error: "Invalid lobby code." }, 400);
  }

  const game = await read(env, id);
  if (!game) return json({ error: "Lobby not found or expired." }, 404);

  game.chat ||= [];
  game.swapVotes ||= [];
  game.swapVersion ||= 0;
  game.firstVotes ||= {};
  game.playerColors ||= {};

  if (body.action === "join") {
    if (!playerId) return json({ error: "Missing player ID." }, 400);
    if (game.hostId === playerId || game.guestId === playerId) {
      return json({ color: game.playerColors[playerId], game });
    }
    if (game.players >= 2) {
      return json({ error: "This lobby is already full." }, 409);
    }

    game.guestId = playerId;
    game.players = 2;
    game.playerColors[playerId] = "b";
    game.status = "voting";

    await save(env, id, game);
    return json({ color: "b", game });
  }

  const isPlayer = playerId &&
    (playerId === game.hostId || playerId === game.guestId);

  if (!isPlayer) {
    return json({ error: "You are not a player in this lobby." }, 403);
  }

  if (body.action === "voteFirst") {
    if (game.players !== 2) {
      return json({ error: "Waiting for the second player." }, 409);
    }

    if (!["me", "opponent"].includes(body.vote)) {
      return json({ error: "Invalid vote." }, 400);
    }

    if (game.startAt) {
      return json({ error: "The match has already started." }, 409);
    }

    game.firstVotes[playerId] = body.vote;

    const hostVote = game.firstVotes[game.hostId];
    const guestVote = game.firstVotes[game.guestId];

    if (hostVote && guestVote) {
      let firstPlayer;

      if (hostVote === "me" && guestVote === "opponent") {
        firstPlayer = game.hostId;
      } else if (hostVote === "opponent" && guestVote === "me") {
        firstPlayer = game.guestId;
      } else {
        firstPlayer = Math.random() < 0.5 ? game.hostId : game.guestId;
      }

      game.firstPlayerId = firstPlayer;
      game.playerColors[firstPlayer] = "w";
      game.playerColors[firstPlayer === game.hostId ? game.guestId : game.hostId] = "b";
      game.startAt = Date.now() + 5000;
      game.status = "countdown";
    }

    await save(env, id, game);
    return json({ game });
  }

  if (body.action === "move") {
    if (game.players < 2) {
      return json({ error: "Waiting for the second player." }, 409);
    }

    if (!game.startAt || Date.now() < game.startAt) {
      return json({ error: "Wait for the countdown to finish." }, 409);
    }

    const playerColor = game.playerColors[playerId];

    if (!playerColor) return json({ error: "Player side not assigned." }, 403);

    const chess = new Chess(game.fen);

    if (body.expectedFen !== game.fen) {
      return json({ error: "Position changed. Syncing game.", game }, 409);
    }

    if (playerColor !== chess.turn()) {
      return json({ error: "It is not your turn.", game }, 409);
    }

    try {
      chess.move({
        from: body.from,
        to: body.to,
        promotion: body.promotion || "q"
      });
    } catch {
      return json({ error: "Illegal move.", game }, 400);
    }

    game.fen = chess.fen();
    game.moves.push(chess.history().at(-1));
    game.status = chess.isGameOver() ? "finished" : "playing";

    await save(env, id, game);
    return json({ game });
  }

  if (body.action === "requestSwap") {
    if (game.players < 2) {
      return json({ error: "Both players must be present." }, 409);
    }

    const playerColor = game.playerColors[playerId];

    game.swapRequest = {
      by: playerColor,
      version: (game.swapRequest?.version || 0) + 1
    };

    game.swapVotes = [playerColor];

    await save(env, id, game);
    return json({ game });
  }

  if (body.action === "voteSwap") {
    if (!game.swapRequest) {
      return json({ error: "There is no active side-switch vote." }, 409);
    }

    const playerColor = game.playerColors[playerId];

    if (!game.swapVotes.includes(playerColor)) {
      game.swapVotes.push(playerColor);
    }

    let swapped = false;

    if (game.swapVotes.includes("w") && game.swapVotes.includes("b")) {
      for (const id of Object.keys(game.playerColors)) {
        game.playerColors[id] = game.playerColors[id] === "w" ? "b" : "w";
      }

      game.swapVersion++;
      game.swapVotes = [];
      game.swapRequest = null;
      swapped = true;
    }

    await save(env, id, game);
    return json({ game, swapped });
  }

  if (body.action === "declineSwap") {
    if (game.swapRequest) {
      game.swapVotes = [];
      game.swapRequest = null;
      await save(env, id, game);
    }

    return json({ game });
  }

  if (body.action === "chat") {
    const text = String(body.text || "").trim().slice(0, 240);

    if (!text) return json({ error: "Write a message first." }, 400);

    game.chat.push({
      color: game.playerColors[playerId],
      text,
      at: Date.now()
    });

    game.chat = game.chat.slice(-60);

    await save(env, id, game);
    return json({ game });
  }

  if (body.action === "leave") {
    game.players = Math.max(0, game.players - 1);

    if (playerId === game.hostId) game.hostId = null;
    if (playerId === game.guestId) game.guestId = null;

    if (!game.players) {
      await env.GAMES.delete(id);
    } else {
      game.status = "waiting";
      game.startAt = null;
      game.firstVotes = {};
      game.firstPlayerId = null;
      await save(env, id, game);
    }

    return json({ ok: true });
  }

  return json({ error: "Unknown action." }, 400);
}
