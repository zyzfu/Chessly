import { Chess } from "chess.js";

const json = (data, status=200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type":"application/json", "cache-control":"no-store",
    "access-control-allow-origin":"*", "access-control-allow-headers":"content-type",
    "access-control-allow-methods":"GET,POST,OPTIONS" }
});
const code = () => Math.random().toString(36).slice(2,7).toUpperCase();
const read = async (env, id) => {
  const raw = await env.GAMES.get(id);
  return raw ? JSON.parse(raw) : null;
};
const save = (env, id, game) => env.GAMES.put(id, JSON.stringify(game), {expirationTtl: 60*60*8});
export async function onRequestOptions() { return new Response(null,{headers:{"access-control-allow-origin":"*","access-control-allow-headers":"content-type","access-control-allow-methods":"GET,POST,OPTIONS"}}); }
export async function onRequestGet({request,env}) {
  const url = new URL(request.url), id = (url.searchParams.get("code")||"").toUpperCase();
  if (!/^[A-Z0-9]{5}$/.test(id)) return json({error:"Enter a valid five-character lobby code."},400);
  const game = await read(env,id);
  if (!game) return json({error:"Lobby not found or expired."},404);
  return json({game});
}
export async function onRequestPost({request,env}) {
  let body; try { body = await request.json(); } catch { return json({error:"Invalid request."},400); }
  if (body.action === "create") {
    let id; do { id=code(); } while (await read(env,id));
    const game={fen:new Chess().fen(),moves:[],players:1,created:Date.now(),status:"waiting"};
    await save(env,id,game); return json({code:id,color:"w",game});
  }
  const id=(body.code||"").toUpperCase();
  if (!/^[A-Z0-9]{5}$/.test(id)) return json({error:"Invalid lobby code."},400);
  const game=await read(env,id);
  if (!game) return json({error:"Lobby not found or expired."},404);
  if (body.action === "join") {
    if (game.players >= 2) return json({error:"This lobby is already full."},409);
    game.players=2; game.status="playing"; await save(env,id,game);
    return json({color:"b",game});
  }
  if (body.action === "move") {
    if (game.players < 2) return json({error:"Waiting for the second player."},409);
    const chess=new Chess(game.fen);
    if (body.expectedFen !== game.fen) return json({error:"Position changed. Syncing game.",game},409);
    if (body.color !== (chess.turn())) return json({error:"It is not your turn.",game},409);
    try { chess.move({from:body.from,to:body.to,promotion:body.promotion||"q"}); }
    catch { return json({error:"Illegal move.",game},400); }
    game.fen=chess.fen(); game.moves.push(chess.history().at(-1)); game.status=chess.isGameOver()?"finished":"playing";
    await save(env,id,game); return json({game});
  }
  if (body.action === "leave") {
    game.players=Math.max(0,game.players-1); if(!game.players) await env.GAMES.delete(id); else await save(env,id,game);
    return json({ok:true});
  }
  return json({error:"Unknown action."},400);
}