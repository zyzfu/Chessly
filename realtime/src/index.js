/** A single Durable Object instance owns one lobby's live WebSocket fan-out. */
export class GameRoom {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/broadcast" && request.method === "POST") {
      const packet = await request.json();
      const data = JSON.stringify(packet);
      let delivered = 0;
      for (const ws of this.ctx.getWebSockets()) {
        try { ws.send(data); delivered++; } catch { try { ws.close(1011, "Broadcast failed"); } catch {} }
      }
      return Response.json({ ok: true, delivered });
    }

    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("WebSocket upgrade required", { status: 426 });
    }

    const code = (url.searchParams.get("code") || "").toUpperCase();
    if (!/^[A-Z0-9]{5}$/.test(code)) return new Response("Invalid room", { status: 400 });
    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    this.ctx.acceptWebSocket(server);
    try {
      const raw = await this.env.GAMES.get(code);
      if (raw) server.send(JSON.stringify({ type: "state", game: JSON.parse(raw) }));
    } catch {}
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(_ws, message) {
    // Client messages are intentionally not authoritative. Moves go through
    // the Pages API, where chess.js validates turn, legality and expected FEN.
    if (typeof message === "string" && message.length > 2048) return;
  }

  async webSocketClose(ws) {
    try { ws.close(); } catch {}
  }
  async webSocketError(ws) {
    try { ws.close(1011, "Socket error"); } catch {}
  }
}


/** Public Worker entry point: route browser WebSocket upgrades to the lobby Durable Object. */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Chessly realtime server is running. Connect with a WebSocket and ?code=ROOMCODE.", {
        status: 200,
        headers: { "content-type": "text/plain; charset=utf-8" }
      });
    }
    const code = (url.searchParams.get("code") || "").toUpperCase();
    if (!/^[A-Z0-9]{5}$/.test(code)) {
      return new Response("Invalid lobby code.", { status: 400 });
    }
    if (!env.GAME_ROOMS) {
      return new Response("Missing GAME_ROOMS Durable Object binding.", { status: 503 });
    }
    const id = env.GAME_ROOMS.idFromName(code);
    return env.GAME_ROOMS.get(id).fetch(request);
  }
};
