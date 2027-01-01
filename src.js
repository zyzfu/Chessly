import { Chess } from "chess.js";
import "./style.css";

const app = document.querySelector("#app");
const themes = {
  midnight:{name:"Midnight",light:"#c7d2df",dark:"#526579",page:"#111827",accent:"#a3e635"},
  forest:{name:"Forest",light:"#e4e6c9",dark:"#64836b",page:"#14251d",accent:"#d3e6a1"},
  ember:{name:"Ember",light:"#f0d7b5",dark:"#9a5c46",page:"#281a1a",accent:"#f5b66c"},
  ice:{name:"Ice",light:"#d9eef4",dark:"#6e9eaf",page:"#142330",accent:"#8be0f2"},
  rose:{name:"Rose",light:"#f4dce4",dark:"#ad7185",page:"#291923",accent:"#f4a8c3"},
  slate:{name:"Slate",light:"#d8dce2",dark:"#66717f",page:"#171b22",accent:"#b7c5d8"}
};
const pieceStyles = {
  classic:{name:"Classic",className:"style-classic"},
  wood:{name:"Warm wood",className:"style-wood"},
  glass:{name:"Glass",className:"style-glass"},
  neon:{name:"Neon",className:"style-neon"},
  minimal:{name:"Minimal",className:"style-minimal"}
};
const glyphs={w:{k:"♔",q:"♕",r:"♖",b:"♗",n:"♘",p:"♙"},b:{k:"♚",q:"♛",r:"♜",b:"♝",n:"♞",p:"♟"}};
let chess=new Chess(), code="", color="w", online=false, selected=null, legal=[], poller=null, countdownTimer=null, busy=false;
let theme=localStorage.getItem("chessly-theme")||"midnight";
let pieceStyle=localStorage.getItem("chessly-piece-style")||"classic";
let boardFlip=false, lastUpdated=0, lastSwapVersion=0, lastSwapRequest=0, chatItems=[], chatOpen=true;
const playerId=(()=>{let id=sessionStorage.getItem("chessly-player");if(!id){id=crypto.randomUUID();sessionStorage.setItem("chessly-player",id)}return id})();
const el=(tag,cls="",txt="")=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
const opposite=c=>c==="w"?"b":"w";
const sideName=c=>c==="w"?"White":"Black";
function applyTheme(){const t=themes[theme]||themes.midnight;for(const k of ["light","dark","page","accent"])document.documentElement.style.setProperty("--"+k,t[k]);localStorage.setItem("chessly-theme",theme)}
function shell(){
 app.innerHTML=`<main class="shell">
 <header><a class="brand" href="#"><span class="brand-mark">♜</span> CHESSLY</a><div class="topnote">NO ACCOUNTS · JUST CHESS</div></header>
 <section class="hero"><div class="eyebrow">THE BOARD IS YOURS</div><h1>One board<br><em>two minds</em></h1><p>Make a room. Send the code. Play.</p></section>
 <section class="layout"><div class="board-wrap"><div class="board-head"><div><div class="tiny">CURRENT MATCH</div><strong id="status">Ready when you are</strong></div><button id="flip" class="icon-btn" title="Flip board">↻</button></div><div id="board" class="board style-classic"></div><div id="countdownOverlay" class="countdown-overlay hidden"><div class="countdown-card"><span class="tiny">MATCH STARTING</span><strong id="countdownNumber">5</strong><span>Get ready</span></div></div><div class="board-foot"><span id="turn">WHITE TO MOVE</span><span id="roomtag">LOCAL BOARD</span></div>
 <div id="result" class="result hidden"></div>
 <section class="chatbox" id="chatbox"><div class="chat-head"><strong>Lobby chat</strong><button id="chatToggle" class="text-btn">Hide</button></div><div id="chatlog" class="chatlog"></div><form id="chatform" class="chatform"><input id="chatinput" maxlength="240" placeholder="Say something…" autocomplete="off"><button class="secondary" type="submit">Send</button></form></section>
 </div>
 <aside class="panel"><div class="panel-top"><span class="tiny">MULTIPLAYER</span><span class="live-dot"></span></div><h2 id="paneltitle">Find your opponent</h2><p class="muted" id="paneldesc">Create a private room or enter a code from a friend.</p>
 <button id="create" class="primary">Create a lobby <span>↗</span></button><button id="matchmake" class="secondary full matchmaking">Play online · Find a match</button><div class="or" id="orline"><i></i> OR JOIN <i></i></div><div class="joinrow" id="joinrow"><input id="joincode" maxlength="5" placeholder="ROOM CODE" autocomplete="off"><button id="join" class="secondary">Join</button></div>
 <div id="lobbymsg" class="feedback">No account or profile needed.</div><div id="roomactions" class="roomactions hidden"><div class="share"><div class="tiny">YOUR ROOM CODE</div><div class="sharecode" id="sharecode"></div><button class="copy" id="copy">Copy invite code</button></div><button id="swap" class="secondary full">Vote to switch sides</button><button id="leave" class="danger full">Leave lobby</button></div>
 <div class="divider"></div><div class="settings-head"><div><div class="tiny">PERSONALIZE</div><strong>Board settings</strong></div><button id="settingsToggle" class="secondary">Settings</button></div>
 <div id="settings" class="settings hidden"><label>Board colors<select id="theme"></select></label><label>Piece style<select id="pieces"></select></label><p class="setting-note">Your visual settings are saved on this device.</p></div>
 <div class="divider"></div><div class="tiny">GAME CONTROLS</div><div class="controls"><button id="newgame" class="secondary">New local game</button><button id="undo" class="secondary">Undo move</button></div>
 </aside></section><footer><span>CHESSLY / 001</span><span>Play fair. Think sharp.</span></footer></main>`;
 document.querySelector("#theme").innerHTML=Object.entries(themes).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join("");
 document.querySelector("#pieces").innerHTML=Object.entries(pieceStyles).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join("");
 document.querySelector("#theme").value=theme;document.querySelector("#pieces").value=pieceStyle;
 document.querySelector("#theme").onchange=e=>{theme=e.target.value;applyTheme();render()};
 document.querySelector("#pieces").onchange=e=>{pieceStyle=e.target.value;localStorage.setItem("chessly-piece-style",pieceStyle);render()};
 document.querySelector("#flip").onclick=()=>{boardFlip=!boardFlip;render()};
 document.querySelector("#create").onclick=createLobby;
 document.querySelector("#matchmake").onclick=findMatch;
 document.querySelector("#join").onclick=()=>joinLobby(document.querySelector("#joincode").value.trim().toUpperCase());
 document.querySelector("#joincode").onkeydown=e=>{if(e.key==="Enter")joinLobby(e.target.value.trim().toUpperCase())};
 document.querySelector("#leave").onclick=leaveLobby;
 document.querySelector("#swap").onclick=voteSwap;
 document.querySelector("#copy").onclick=async()=>{try{await navigator.clipboard.writeText(code);message("Lobby code copied.")}catch{message("Copy unavailable. Your code is "+code)}};
 document.querySelector("#newgame").onclick=()=>{stopPolling();online=false;code="";color="w";chess=new Chess();selected=null;legal=[];showLobbyControls(false);message("Fresh local board.");render()};
 document.querySelector("#undo").onclick=()=>{if(!online&&chess.undo()){selected=null;legal=[];render()}};
 document.querySelector("#settingsToggle").onclick=()=>document.querySelector("#settings").classList.toggle("hidden");
 document.querySelector("#chatToggle").onclick=()=>{chatOpen=!chatOpen;document.querySelector("#chatlog").classList.toggle("hidden",!chatOpen);document.querySelector("#chatform").classList.toggle("hidden",!chatOpen);document.querySelector("#chatToggle").textContent=chatOpen?"Hide":"Show"};
 document.querySelector("#chatform").onsubmit=sendChat;
}
function message(t){const n=document.querySelector("#lobbymsg");if(n)n.textContent=t}
function showLobbyControls(active){document.querySelector("#create").classList.toggle("hidden",active);document.querySelector("#matchmake").classList.toggle("hidden",active);document.querySelector("#orline").classList.toggle("hidden",active);document.querySelector("#joinrow").classList.toggle("hidden",active);document.querySelector("#roomactions").classList.toggle("hidden",!active);document.querySelector("#paneltitle").textContent=active?"Lobby "+code:"Find your opponent";document.querySelector("#paneldesc").textContent=active?"Share your code and play your match.":"Create a private room or enter a code from a friend.";document.querySelector("#sharecode").textContent=code;if(!active){const m=document.querySelector("#matchmake");m.disabled=false;m.textContent="Play online · Find a match"}}
async function api(action,extra={}){const r=await fetch("/api/lobby",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action,code,playerId,color,...extra})});const d=await r.json();if(!r.ok)throw Error(d.error||"Request failed");return d}
async function findMatch(){const button=document.querySelector("#matchmake");button.disabled=true;button.textContent="Finding opponent…";try{const d=await api("matchmake",{playerId});code=d.code;color=d.color;online=true;chess=new Chess(d.game.fen);lastUpdated=d.game.updated||0;lastSwapVersion=d.game.swapVersion||0;chatItems=d.game.chat||[];showLobbyControls(true);startPolling();render();renderChat();message(d.matched?"Opponent found. Match starting soon.":"Searching for an opponent. Keep this page open.");renderCountdown(d.game)}catch(e){message(e.message);button.disabled=false;button.textContent="Play online · Find a match"}}
async function createLobby(){try{const d=await api("create",{playerId});code=d.code;color="w";online=true;chess=new Chess(d.game.fen);lastUpdated=d.game.updated||0;lastSwapVersion=d.game.swapVersion||0;chatItems=d.game.chat||[];showLobbyControls(true);startPolling();render();renderChat()}catch(e){message(e.message)}}
async function joinLobby(c){if(!c){message("Enter a lobby code first.");return}try{const d=await api("join",{code:c,playerId});code=c;color=d.color;online=true;chess=new Chess(d.game.fen);lastUpdated=d.game.updated||0;lastSwapVersion=d.game.swapVersion||0;chatItems=d.game.chat||[];showLobbyControls(true);startPolling();render();renderChat();message("Joined as Black. Match starting soon.");renderCountdown(d.game)}catch(e){message(e.message)}}
function stopPolling(){if(poller)clearInterval(poller);poller=null;if(countdownTimer)clearInterval(countdownTimer);countdownTimer=null;document.querySelector("#countdownOverlay")?.classList.add("hidden")}
function renderCountdown(game){const overlay=document.querySelector("#countdownOverlay"),number=document.querySelector("#countdownNumber");if(!overlay||!game?.startAt||game.players<2||game.status==="playing"||game.status==="finished"){overlay?.classList.add("hidden");if(countdownTimer)clearInterval(countdownTimer);countdownTimer=null;return}overlay.classList.remove("hidden");if(countdownTimer)clearInterval(countdownTimer);const tick=()=>{const left=Math.max(0,Math.ceil((game.startAt-Date.now())/1000));number.textContent=String(left||"GO");if(left<=0){overlay.classList.add("hidden");if(countdownTimer)clearInterval(countdownTimer);countdownTimer=null}};tick();countdownTimer=setInterval(tick,100)}
function startPolling(){stopPolling();sync();poller=setInterval(sync,650)}
async function sync(){if(!online||busy)return;try{const r=await fetch(`/api/lobby?code=${encodeURIComponent(code)}`,{cache:"no-store"});const d=await r.json();if(!r.ok)throw Error(d.error||"Lobby sync failed");const g=d.game;if(g.swapVersion!==undefined&&g.swapVersion!==lastSwapVersion){color=opposite(color);lastSwapVersion=g.swapVersion;lastSwapRequest=0;message("Both players approved. Your sides have switched.")}
 if(g.swapRequest&&g.swapRequest.version!==lastSwapRequest&&g.swapRequest.by!==color){lastSwapRequest=g.swapRequest.version;const accepted=confirm(`${sideName(g.swapRequest.by)} wants to switch sides. Vote yes?`);if(accepted){try{await api("voteSwap")}catch(e){message(e.message)}}else{try{await api("declineSwap")}catch(e){message(e.message)}}}renderCountdown(g);if(g.updated!==lastUpdated||g.fen!==chess.fen()){if(g.fen!==chess.fen()){chess=new Chess(g.fen);selected=null;legal=[];playSound(chess.isCheckmate()?"mate":chess.isCheck()?"check":"move")}lastUpdated=g.updated||lastUpdated;render()}if(JSON.stringify(g.chat||[])!==JSON.stringify(chatItems)){chatItems=g.chat||[];renderChat()}const votes=g.swapVotes||[];const swapBtn=document.querySelector("#swap");if(swapBtn)swapBtn.textContent=votes.includes(color)?"Vote submitted · waiting":"Vote to switch sides";if(g.players<2)message("Waiting for your opponent to join…");else if(g.status==="countdown")message("Opponent connected. Match starting soon.");else if(votes.length)message("Side switch vote in progress.");else message(chess.isGameOver()?gameResult():"Opponent connected.");}catch(e){message(e.message);if(/not found|expired/i.test(e.message))stopPolling()}}
function render(){
 applyTheme();const board=document.querySelector("#board");if(!board)return;
 const previous={};board.querySelectorAll(".square").forEach(s=>{const piece=s.querySelector(".piece");if(piece)previous[s.dataset.square]=s.getBoundingClientRect()});
 board.className="board "+pieceStyles[pieceStyle].className;board.innerHTML="";
 const rows=boardFlip?[7,6,5,4,3,2,1,0]:[0,1,2,3,4,5,6,7];
 rows.forEach(r=>{const cols=boardFlip?[7,6,5,4,3,2,1,0]:[0,1,2,3,4,5,6,7];cols.forEach(c=>{const sq="abcdefgh"[c]+(8-r),piece=chess.get(sq),b=el("button","square");b.type="button";b.dataset.square=sq;b.classList.toggle("light",(r+c)%2===0);b.classList.toggle("selected",selected===sq);const lm=chess.history({verbose:true}).at(-1);if(lm&&(lm.to===sq||lm.from===sq))b.classList.add("last");if(legal.some(m=>m.to===sq))b.classList.add(piece?"capture":"target");if(piece){const p=el("span","piece "+piece.color,glyphs[piece.color][piece.type]);b.append(p)}if(c===(boardFlip?7:0))b.dataset.rank=String(8-r);if(r===(boardFlip?0:7))b.dataset.file="abcdefgh"[c];b.onclick=()=>tap(sq);board.append(b)})});
 const status=chess.isGameOver()?gameResult():online?(chess.turn()===color?"Your move":"Opponent's move"):(chess.isCheck()?"Check":`${sideName(chess.turn())} to move`);
 const last=chess.history({verbose:true}).at(-1);
 if(last&&previous[last.from]){const target=board.querySelector(`[data-square="${last.to}"] .piece`),destination=board.querySelector(`[data-square="${last.to}"]`);if(target&&destination){const a=previous[last.from],z=destination.getBoundingClientRect();target.style.transition="none";target.style.transform=`translate(${a.left-z.left}px,${a.top-z.top}px)`;requestAnimationFrame(()=>requestAnimationFrame(()=>{target.style.transition="transform .24s cubic-bezier(.2,.8,.2,1)";target.style.transform="translate(0,0)"}))}}
 document.querySelector("#status").textContent=status;document.querySelector("#turn").textContent=chess.isGameOver()?"GAME OVER":`${sideName(chess.turn()).toUpperCase()} TO MOVE`;document.querySelector("#roomtag").textContent=online?`ROOM ${code}`:"LOCAL BOARD";
 const result=document.querySelector("#result");if(chess.isGameOver()){result.textContent=gameResult();result.classList.remove("hidden")}else result.classList.add("hidden");
}
function gameResult(){if(chess.isCheckmate()){const winner=opposite(chess.turn());return `CHECKMATE · ${sideName(winner).toUpperCase()} WINS`}if(chess.isStalemate())return "DRAW · STALEMATE";if(chess.isDraw())return "DRAW";return chess.isCheck()?"CHECK":""}
function tap(sq){if(chess.isGameOver()||busy)return;if(online&&chess.turn()!==color)return;const p=chess.get(sq);if(selected){const move=legal.find(m=>m.to===sq);if(move){makeMove(selected,sq);return}}if(p&&p.color===chess.turn()){selected=sq;legal=chess.moves({square:sq,verbose:true});render()}else{selected=null;legal=[];render()}}
async function makeMove(from,to){const moving=chess.get(from);let promotion="q";if(moving?.type==="p"&&(to[1]==="8"||to[1]==="1")){const choice=prompt("Promote to q, r, b or n","q");promotion=["q","r","b","n"].includes((choice||"q").toLowerCase())?(choice||"q").toLowerCase():"q"}if(online){busy=true;try{const d=await api("move",{from,to,promotion,expectedFen:chess.fen()});chess=new Chess(d.game.fen);lastUpdated=d.game.updated||Date.now();selected=null;legal=[];render();playSound(chess.isCheckmate()?"mate":chess.isCheck()?"check":"move")}catch(e){message(e.message);await sync()}finally{busy=false}}else{try{chess.move({from,to,promotion});selected=null;legal=[];render();playSound(chess.isCheckmate()?"mate":chess.isCheck()?"check":"move")}catch(e){message("That move isn't legal.")}}}
async function voteSwap(){try{await api("requestSwap");message("Switch request sent. Waiting for the other player's vote.");await sync()}catch(e){message(e.message)}}
async function leaveLobby(){if(online){try{await api("leave")}catch{}}stopPolling();online=false;code="";color="w";chess=new Chess();selected=null;legal=[];chatItems=[];showLobbyControls(false);message("You left the lobby.");render();renderChat()}
async function sendChat(e){e.preventDefault();if(!online){message("Join a lobby to use chat.");return}const input=document.querySelector("#chatinput"),text=input.value.trim();if(!text)return;input.value="";try{const d=await api("chat",{text});chatItems=d.game.chat||[];renderChat()}catch(err){message(err.message)}}
function renderChat(){const log=document.querySelector("#chatlog");if(!log)return;log.innerHTML="";chatItems.forEach(m=>{const row=el("div","chat-message");const who=el("strong","",m.color==="w"?"White":"Black");const msg=el("span","",m.text);row.append(who,msg);log.append(row)});log.scrollTop=log.scrollHeight}
let audioCtx;
function playSound(kind){try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==="suspended")audioCtx.resume();const now=audioCtx.currentTime;const notes=kind==="mate"?[440,554,659,880]:kind==="check"?[660,880]:[300,420];notes.forEach((f,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=kind==="move"?"triangle":"sine";o.frequency.value=f;o.connect(g);g.connect(audioCtx.destination);g.gain.setValueAtTime(.0001,now+i*.09);g.gain.exponentialRampToValueAtTime(kind==="move"?.045:.06,now+i*.09+.015);g.gain.exponentialRampToValueAtTime(.0001,now+i*.09+.16);o.start(now+i*.09);o.stop(now+i*.09+.18)})}catch{}}
shell();applyTheme();showLobbyControls(false);render();renderChat();
window.addEventListener("beforeunload",()=>stopPolling());
