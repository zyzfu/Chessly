export async function onRequest({ request, env }) {
  if (!env.GAME_ROOMS) return new Response("Missing GAME_ROOMS Durable Object binding", { status: 503 });
  const url = new URL(request.url);
  const code = (url.searchParams.get("code") || "").toUpperCase();
  if (!/^[A-Z0-9]{5}$/.test(code)) return new Response("Invalid lobby code", { status: 400 });
  const id = env.GAME_ROOMS.idFromName(code);
  // Forward the original request so the WebSocket Upgrade is preserved.
  return env.GAME_ROOMS.get(id).fetch(request);
}
