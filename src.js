import { Chess } from "chess.js";
import "./style.css";

const app=document.querySelector("#app");
const themes={
  midnight:{name:"Midnight",light:"#c7d2df",dark:"#526579",page:"#111827",accent:"#a3e635"},
  forest:{name:"Forest",light:"#e4e6c9",dark:"#64836b",page:"#14251d",accent:"#d3e6a1"},
  ember:{name:"Ember",light:"#f0d7b5",dark:"#9a5c46",page:"#281a1a",accent:"#f5b66c"},
  ice:{name:"Ice",light:"#d9eef4",dark:"#6e9eaf",page:"#142330",accent:"#8be0f2"}
};
const sets={
  classic:{name:"Classic",glyph:{w:["♔","♕","♖","♗","♘","♙"],b:["♚","♛","♜","♝","♞","♟"]}},
  mono:{name:"Monochrome",glyph:{w:["♔","♕","♖","♗","♘","♙"],b:["♚","♛","♜","♝","♞","♟"]}},
  soft:{name:"Soft",glyph:{w:["♔","♕","♖","♗","♘","♙"],b:["♚","♛","♜","♝","♞","♟"]}}
};
let chess=new Chess(), code="", color="w", online=false, myTurn=false, selected=null, legal=[], lastFen="", poller=null, busy=false;
let theme=localStorage.getItem("rr-theme")||"midnight", pieceSet=localStorage.getItem("rr-pieces")||"classic", boardFlip=false;
const glyphs={w:{k:"♔",q:"♕",r:"♖",b:"♗",n:"♘",p:"♙"},b:{k:"♚",q:"♛",r:"♜",b:"♝",n:"♞",p:"♟"}};
const el=(tag,cls="",txt="")=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
function applyTheme(){document.documentElement.style.setProperty("--light",themes[theme].light);document.documentElement.style.setProperty("--dark",themes[theme].dark);document.documentElement.style.setProperty("--page",themes[theme].page);document.documentElement.style.setProperty("--accent",themes[theme].accent);localStorage.setItem("rr-theme",theme)}
function shell(){
 app.innerHTML=`<main class="shell"><header><a class="brand" href="#"><span class="brand-mark">♜</span> CHESSLY</a><div class="topnote">NO ACCOUNTS · JUST CHESS</div></header>
 <section class="hero"><div class="eyebrow">THE BOARD IS YOURS</div><h1>One board<br><em>two minds</em></h1><p>Make a room. Send the code. Play.</p></section>
 <section class="layout"><div class="board-wrap"><div class="board-head"><div><div class="tiny">CURRENT MATCH</div><strong id="status">Ready when you are</strong></div><button id="flip" class="icon-btn" title="Flip board">↻</button></div><div id="board" class="board"></div><div class="board-foot"><span id="turn">WHITE TO MOVE</span><span id="roomtag">LOCAL BOARD</span></div></div>
 <aside class="panel"><div class="panel-top"><span class="tiny">MULTIPLAYER</span><span class="live-dot"></span></div><h2>Find your opponent</h2><p class="muted">Create a private room or enter a code from a friend.</p>
 <button id="create" class="primary">Create a lobby <span>↗</span></button><div class="or"><i></i> OR JOIN <i></i></div><div class="joinrow"><input id="joincode" maxlength="5" placeholder="ROOM CODE" autocomplete="off"><button id="join" class="secondary">Join</button></div><div id="lobbymsg" class="feedback">No account or profile needed.</div>
 <div class="divider"></div><div class="tiny">MAKE IT YOURS</div><label>Atmosphere<select id="theme"></select></label><label>Piece style<select id="pieces"></select></label>
 <div class="divider"></div><div class="tiny">GAME CONTROLS</div><div class="controls"><button id="newgame" class="secondary">New local game</button><button id="undo" class="secondary">Undo move</button></div><div class="share hidden" id="share"></div></aside></section>
 <footer><span>CHESSLY / 001</span><span>Play fair. Think sharp.</span></footer></main>`;
 document.querySelector("#theme").innerHTML=Object.entries(themes).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join("");
 document.querySelector("#pieces").innerHTML=Object.entries(sets).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join("");
 document.querySelector("#theme").value=theme;document.querySelector("#pieces").value=pieceSet;
 document.querySelector("#theme").onchange=e=>{theme=e.target.value;applyTheme();render()};
 document.querySelector("#pieces").onchange=e=>{pieceSet=e.target.value;localStorage.setItem("rr-pieces",pieceSet);render()};
 document.querySelector("#flip").onclick=()=>{boardFlip=!boardFlip;render()};
 document.querySelector("#create").onclick=createLobby;
 document.querySelector("#join").onclick=()=>joinLobby(document.querySelector("#joincode").value.trim().toUpperCase());
 document.querySelector("#joincode").onkeydown=e=>{if(e.key==="Enter")joinLobby(e.target.value.trim().toUpperCase())};
 document.querySelector("#newgame").onclick=()=>{stopPolling();online=false;code="";color="w";chess=new Chess();selected=null;message("Fresh local board. Create a lobby to play online.");render()};
 document.querySelector("#undo").onclick=()=>{if(!online&&chess.undo()){selected=null;render()}};
}
function message(t){const n=document.querySelector("#lobbymsg");if(n)n.textContent=t}
async function api(action,extra={}){const r=await fetch("/api/lobby",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action,code,...extra})});const data=await r.json();if(!r.ok)throw Error(data.error||"Request failed");return data}
async function createLobby(){try{const d=await api("create");code=d.code;color="w";online=true;chess=new Chess(d.game.fen);message("Lobby created. Share this code with your opponent.");showShare();startPolling();render()}catch(e){message(e.message)}}
async function joinLobby(c){if(!c){message("Enter a lobby code first.");return}try{const d=await api("join",{code:c});code=c;color=d.color;online=true;chess=new Chess(d.game.fen);message("Joined. You're playing Black.");showShare();startPolling();render()}catch(e){message(e.message)}}
function showShare(){const n=document.querySelector("#share");n.classList.remove("hidden");n.innerHTML=`<div class="tiny">YOUR ROOM CODE</div><div class="sharecode">${code}</div><button class="copy" id="copy">Copy invite code</button>`;document.querySelector("#copy").onclick=async()=>{await navigator.clipboard.writeText(code);message("Code copied. Send it to your opponent.")};document.querySelector("#roomtag").textContent=`ROOM ${code}`}
function stopPolling(){if(poller)clearInterval(poller);poller=null}
function startPolling(){stopPolling();poller=setInterval(sync,900);sync()}
async function sync(){if(!online||busy)return;try{const r=await fetch(`/api/lobby?code=${code}`,{cache:"no-store"});const d=await r.json();if(!r.ok)throw Error(d.error);if(d.game.fen!==chess.fen()){chess=new Chess(d.game.fen);selected=null;render()}if(d.game.players===1)message("Waiting for your opponent to join…");else message("Opponent connected. Your move.");}catch(e){message(e.message);stopPolling()}}
function render(){
 applyTheme();const board=document.querySelector("#board");if(!board)return;
 const previous={};board.querySelectorAll(".square").forEach(s=>{const piece=s.querySelector(".piece");if(piece)previous[s.dataset.square]=s.getBoundingClientRect()});
 const previousMove=chess.history({verbose:true}).at(-1);board.dataset.pieces=pieceSet;board.innerHTML="";
 const rows=boardFlip?[7,6,5,4,3,2,1,0]:[0,1,2,3,4,5,6,7];
 rows.forEach(r=>{const cols=boardFlip?[7,6,5,4,3,2,1,0]:[0,1,2,3,4,5,6,7];cols.forEach(c=>{const sq="abcdefgh"[c]+(8-r),piece=chess.get(sq),b=el("button","square");b.type="button";b.dataset.square=sq;b.classList.toggle("light",(r+c)%2===0);b.classList.toggle("selected",selected===sq);if(chess.history({verbose:true}).at(-1)?.to===sq||chess.history({verbose:true}).at(-1)?.from===sq)b.classList.add("last");if(legal.some(m=>m.to===sq))b.classList.add(piece?"capture":"target");if(piece){const p=el("span","piece "+piece.color,piece.type==="k"?glyphs[piece.color].k:glyphs[piece.color][piece.type]);b.append(p)}if(c=== (boardFlip?7:0))b.dataset.rank=String(8-r);if(r===(boardFlip?0:7))b.dataset.file="abcdefgh"[c];b.onclick=()=>tap(sq);board.append(b)})});
 const status=chess.isCheckmate()?"Checkmate":chess.isDraw()?"Draw":online?(chess.turn()===color?"Your move":"Opponent's move"):chess.isCheck()?"Check":`${chess.turn()==="w"?"White":"Black"} to move`;
 if(previousMove&&previous[previousMove.from]){const target=board.querySelector(`[data-square="${previousMove.to}"] .piece`);const destination=board.querySelector(`[data-square="${previousMove.to}"]`);if(target&&destination){const a=previous[previousMove.from],z=destination.getBoundingClientRect();target.style.transition="none";target.style.transform=`translate(${a.left-z.left}px,${a.top-z.top}px)`;requestAnimationFrame(()=>requestAnimationFrame(()=>{target.style.transition="transform .24s cubic-bezier(.2,.8,.2,1)";target.style.transform="translate(0,0)"}))}}
 document.querySelector("#status").textContent=status;document.querySelector("#turn").textContent=`${chess.turn()==="w"?"WHITE":"BLACK"} TO MOVE`;document.querySelector("#roomtag").textContent=online?`ROOM ${code}`:"LOCAL BOARD";
}
function tap(sq){if(chess.isGameOver()||busy)return;if(online&&chess.turn()!==color)return;const p=chess.get(sq);if(selected){const move=legal.find(m=>m.to===sq);if(move){makeMove(selected,sq);return}}if(p&&p.color===chess.turn()){selected=sq;legal=chess.moves({square:sq,verbose:true});render()}else{selected=null;legal=[];render()}}
async function makeMove(from,to){const moving=chess.get(from);let promotion="q";if(moving?.type==="p"&&(to[1]==="8"||to[1]==="1")){const choice=prompt("Promote to q, r, b or n","q");promotion=["q","r","b","n"].includes((choice||"q").toLowerCase())?(choice||"q").toLowerCase():"q"}if(online){busy=true;try{const d=await api("move",{code,from,to,promotion,color,expectedFen:chess.fen()});chess=new Chess(d.game.fen)}catch(e){message(e.message);await sync()}finally{busy=false}}else{try{chess.move({from,to,promotion})}catch{}}
 selected=null;legal=[];render()}
shell();applyTheme();render();
window.addEventListener("beforeunload",()=>stopPolling());