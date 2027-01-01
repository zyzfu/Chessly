import { Chess } from "chess.js";

const headers={"content-type":"application/json","cache-control":"no-store","access-control-allow-origin":"*","access-control-allow-headers":"content-type","access-control-allow-methods":"GET,POST,OPTIONS"};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
const makeCode=()=>Math.random().toString(36).slice(2,7).toUpperCase();
const read=async(env,id)=>{const raw=await env.GAMES.get(id);return raw?JSON.parse(raw):null};
const save=async(env,id,game)=>{
 await env.GAMES.put(id,JSON.stringify(game),{expirationTtl:60*60*8});
 // Push the new authoritative lobby snapshot to every connected WebSocket client.
 if(env.GAME_ROOMS){
  const room=env.GAME_ROOMS.get(env.GAME_ROOMS.idFromName(id));
  await room.fetch("https://chessly-room/broadcast",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({type:"state",game})});
 }
};
export async function onRequestOptions(){return new Response(null,{headers});}
export async function onRequestGet({request,env}){
 const id=(new URL(request.url).searchParams.get("code")||"").toUpperCase();
 if(!/^[A-Z0-9]{5}$/.test(id))return json({error:"Enter a valid five-character lobby code."},400);
 const game=await read(env,id);if(!game)return json({error:"Lobby not found or expired."},404);
 return json({game});
}
export async function onRequestPost({request,env}){
 let body;try{body=await request.json()}catch{return json({error:"Invalid request."},400)}
 if(body.action==="create"){
  let id;do{id=makeCode()}while(await read(env,id));
  const game={fen:new Chess().fen(),moves:[],players:1,created:Date.now(),updated:Date.now(),status:"waiting",chat:[],swapVotes:[],swapVersion:0};
  await save(env,id,game);return json({code:id,color:"w",game});
 }
 const id=(body.code||"").toUpperCase();if(!/^[A-Z0-9]{5}$/.test(id))return json({error:"Invalid lobby code."},400);
 const game=await read(env,id);if(!game)return json({error:"Lobby not found or expired."},404);
 game.chat ||= [];game.swapVotes ||= [];game.swapVersion ||= 0;
 if(body.action==="join"){
  if(game.players>=2)return json({error:"This lobby is already full."},409);
  game.players=2;game.status="playing";game.updated=Date.now();await save(env,id,game);
  return json({color:"b",game});
 }
 if(body.action==="move"){
  if(game.players<2)return json({error:"Waiting for the second player."},409);
  const chess=new Chess(game.fen);
  if(body.expectedFen!==game.fen)return json({error:"Position changed. Syncing game.",game},409);
  if(body.color!==chess.turn())return json({error:"It is not your turn.",game},409);
  try{chess.move({from:body.from,to:body.to,promotion:body.promotion||"q"})}catch{return json({error:"Illegal move.",game},400)}
  game.fen=chess.fen();game.moves.push(chess.history().at(-1));game.status=chess.isGameOver()?"finished":"playing";game.updated=Date.now();
  await save(env,id,game);return json({game});
 }
 if(body.action==="requestSwap"){
  if(game.players<2)return json({error:"Both players must be in the lobby to request a side switch."},409);
  if(!["w","b"].includes(body.color))return json({error:"Invalid player side."},400);
  game.swapRequest={by:body.color,version:(game.swapRequest?.version||0)+1};
  game.swapVotes=[body.color];game.updated=Date.now();await save(env,id,game);return json({game});
 }
 if(body.action==="voteSwap"){
  if(game.players<2||!game.swapRequest)return json({error:"There is no active side-switch vote."},409);
  if(!["w","b"].includes(body.color))return json({error:"Invalid player side."},400);
  if(!game.swapVotes.includes(body.color))game.swapVotes.push(body.color);
  let swapped=false;
  if(game.swapVotes.includes("w")&&game.swapVotes.includes("b")){game.swapVersion++;game.swapVotes=[];game.swapRequest=null;swapped=true}
  game.updated=Date.now();await save(env,id,game);return json({game,swapped});
 }
 if(body.action==="declineSwap"){
  if(game.swapRequest&&game.swapRequest.by!==body.color){game.swapVotes=[];game.swapRequest=null;game.updated=Date.now();await save(env,id,game)}
  return json({game});
 }
 if(body.action==="chat"){
  const text=String(body.text||"").trim().slice(0,240);
  if(!text)return json({error:"Write a message first."},400);
  if(!["w","b"].includes(body.color))return json({error:"Join the lobby to chat."},403);
  game.chat.push({color:body.color,text,at:Date.now()});game.chat=game.chat.slice(-60);game.updated=Date.now();
  await save(env,id,game);return json({game});
 }
 if(body.action==="leave"){
  game.players=Math.max(0,game.players-1);game.status=game.players?"waiting":"closed";game.updated=Date.now();
  if(!game.players)await env.GAMES.delete(id);else{game.swapVotes=[];await save(env,id,game)}
  return json({ok:true});
 }
 return json({error:"Unknown action."},400);
}
