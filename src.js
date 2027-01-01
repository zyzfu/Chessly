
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

const words = {
  en:{
    top:"NO ACCOUNTS · JUST CHESS",
    eyebrow:"THE BOARD IS YOURS",
    headline:"One board",subheadline:"two minds",
    intro:"Make a room. Send the code. Play.",
    current:"CURRENT MATCH",ready:"Ready when you are",
    chat:"Lobby chat",hide:"Hide",show:"Show",send:"Send",
    multiplayer:"MULTIPLAYER",
    find:"Find your opponent",
    description:"Create a private room or enter a code from a friend.",
    create:"Create a lobby",join:"Join",room:"ROOM CODE",
    noaccount:"No account or profile needed.",
    yourcode:"YOUR ROOM CODE",copy:"Copy invite code",
    swap:"Vote to switch sides",leave:"Leave lobby",
    personalize:"PERSONALIZE",settings:"Settings",
    boardsettings:"Board settings",
    language:"Language",colors:"Board colors",
    pieces:"Piece style",
    note:"Your visual settings are saved on this device.",
    controls:"GAME CONTROLS",newgame:"New local game",
    footer:"Play fair. Think sharp.",
    white:"White",black:"Black",
    whiteTurn:"WHITE TO MOVE",blackTurn:"BLACK TO MOVE",
    local:"LOCAL BOARD",yourmove:"Your move",
    opponentmove:"Opponent's move",check:"Check",
    gameover:"GAME OVER",checkmate:"CHECKMATE",
    wins:"WINS",draw:"DRAW",stalemate:"DRAW · STALEMATE",
    waiting:"Waiting for your opponent to join…",
    connected:"Opponent connected.",
    joined:"Joined the lobby.",
    left:"You left the lobby.",fresh:"Fresh local board.",
    enterCode:"Enter a lobby code first.",
    copied:"Lobby code copied.",
    copyUnavailable:"Copy unavailable. Your code is ",
    live:"Live connection established.",
    reconnecting:"Reconnecting to live game…",
    switchApproved:"Both players approved. Your sides have switched.",
    switchProgress:"Side switch vote in progress.",
    switchRequest:"Switch request sent. Waiting for the other player's vote.",
    notLegal:"That move isn't legal.",
    joinChat:"Join a lobby to use chat.",
    promote:"Promote to q, r, b or n",
    voteYes:" wants to switch sides. Vote yes?",
    say:"Say something…",turn:" to move",
    voteTitle:"Who should play first?",
    voteMe:"I want to play first",
    voteOpponent:"My opponent should play first",
    voteWaiting:"Waiting for both players to vote…",
    voteDone:"Vote submitted. Waiting for your opponent.",
    countdown:"The match starts in",
    seconds:"seconds",
    waitingStart:"Waiting for the first-player vote.",
    firstYou:"You play White.",
    firstOpponent:"Your opponent plays White."
  },
  pl:{
    top:"BEZ KONTA · TYLKO SZACHY",
    eyebrow:"PLANSZA NALEŻY DO CIEBIE",
    headline:"Jedna plansza",subheadline:"dwa umysły",
    intro:"Utwórz pokój. Wyślij kod. Graj.",
    current:"AKTUALNA PARTIA",ready:"Gotowy do gry",
    chat:"Czat pokoju",hide:"Ukryj",show:"Pokaż",send:"Wyślij",
    multiplayer:"GRA WIELOOSOBOWA",
    find:"Znajdź przeciwnika",
    description:"Utwórz prywatny pokój lub wpisz kod od znajomego.",
    create:"Utwórz pokój",join:"Dołącz",room:"KOD POKOJU",
    noaccount:"Nie potrzebujesz konta ani profilu.",
    yourcode:"TWÓJ KOD POKOJU",copy:"Kopiuj kod zaproszenia",
    swap:"Głosuj za zamianą stron",leave:"Opuść pokój",
    personalize:"PERSONALIZACJA",settings:"Ustawienia",
    boardsettings:"Ustawienia planszy",
    language:"Język",colors:"Kolory planszy",
    pieces:"Styl figur",
    note:"Ustawienia wyglądu są zapisywane na tym urządzeniu.",
    controls:"STEROWANIE GRĄ",newgame:"Nowa gra lokalna",
    footer:"Graj uczciwie. Myśl strategicznie.",
    white:"Białe",black:"Czarne",
    whiteTurn:"RUCH BIAŁYCH",blackTurn:"RUCH CZARNYCH",
    local:"GRA LOKALNA",yourmove:"Twój ruch",
    opponentmove:"Ruch przeciwnika",check:"Szach",
    gameover:"KONIEC GRY",checkmate:"MAT",
    wins:"WYGRYWAJĄ",draw:"REMIS",stalemate:"REMIS · PAT",
    waiting:"Oczekiwanie na przeciwnika…",
    connected:"Przeciwnik połączony.",
    joined:"Dołączono do pokoju.",
    left:"Opuszczono pokój.",fresh:"Rozpoczęto nową grę lokalną.",
    enterCode:"Najpierw wpisz kod pokoju.",
    copied:"Skopiowano kod pokoju.",
    copyUnavailable:"Kopiowanie niedostępne. Twój kod to ",
    live:"Połączenie na żywo aktywne.",
    reconnecting:"Ponowne łączenie z grą…",
    switchApproved:"Obaj gracze zaakceptowali zamianę stron.",
    switchProgress:"Trwa głosowanie nad zamianą stron.",
    switchRequest:"Wysłano prośbę o zamianę stron.",
    notLegal:"Ten ruch jest niedozwolony.",
    joinChat:"Dołącz do pokoju, aby korzystać z czatu.",
    promote:"Wybierz promocję: q, r, b lub n",
    voteYes:" chce zamienić się stronami. Akceptujesz?",
    say:"Napisz wiadomość…",turn:" ma ruch",
    voteTitle:"Kto powinien rozpocząć?",
    voteMe:"Chcę grać białymi",
    voteOpponent:"Przeciwnik powinien rozpocząć",
    voteWaiting:"Oczekiwanie na głosy obu graczy…",
    voteDone:"Głos oddany. Oczekiwanie na przeciwnika.",
    countdown:"Partia rozpocznie się za",
    seconds:"sekund",
    waitingStart:"Oczekiwanie na głosowanie.",
    firstYou:"Grasz białymi.",
    firstOpponent:"Przeciwnik gra białymi."
  }
};

let language = localStorage.getItem("chessly-language") || "en";
const tr = k => words[language]?.[k] || words.en[k] || k;

const glyphs = {
  w:{k:"♔",q:"♕",r:"♖",b:"♗",n:"♘",p:"♙"},
  b:{k:"♚",q:"♛",r:"♜",b:"♝",n:"♞",p:"♟"}
};

let chess = new Chess();
let code = "";
let color = "w";
let online = false;
let selected = null;
let legal = [];
let socket = null;
let reconnectTimer = null;
let countdownTimer = null;
let busy = false;
let theme = localStorage.getItem("chessly-theme") || "midnight";
let pieceStyle = localStorage.getItem("chessly-piece-style") || "classic";
let boardFlip = false;
let lastUpdated = 0;
let lastRevision = -1;
let lastSwapVersion = 0;
let lastSwapRequest = 0;
let chatItems = [];
let chatOpen = true;
let currentGame = null;

const playerId = (() => {
  let id = sessionStorage.getItem("chessly-player");
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem("chessly-player", id);
  }
  return id;
})();

const el = (tag, cls = "", txt = "") => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (txt) n.textContent = txt;
  return n;
};

const opposite = c => c === "w" ? "b" : "w";
const sideName = c => c === "w" ? tr("white") : tr("black");

function applyTheme() {
  const t = themes[theme] || themes.midnight;
  for (const k of ["light", "dark", "page", "accent"]) {
    document.documentElement.style.setProperty("--" + k, t[k]);
  }
  localStorage.setItem("chessly-theme", theme);
}

function removeUndoControls() {
  document.querySelectorAll("button, a, input[type='button']").forEach(node => {
    const text = (node.textContent || node.value || "").trim().toLowerCase();
    if ([
      "undo", "undo move", "undo last move",
      "cofnij ruch", "cofnij"
    ].includes(text)) node.remove();
  });
}

function applyLanguage() {
  const map = {
    ".topnote":"top",
    ".eyebrow":"eyebrow",
    ".hero p":"intro",
    ".board-head .tiny":"current",
    "#chatToggle":chatOpen ? "hide" : "show",
    ".panel-top .tiny":"multiplayer",
    "#paneltitle":"find",
    "#paneldesc":"description",
    "#create":"create",
    "#join":"join",
    "#lobbymsg":"noaccount",
    ".share .tiny":"yourcode",
    "#copy":"copy",
    "#swap":"swap",
    "#leave":"leave",
    ".settings-head .tiny":"personalize",
    ".settings-head strong":"boardsettings",
    "#settingsToggle":"settings",
    ".controls #newgame":"newgame",
    "footer span:last-child":"footer"
  };

  for (const [selector, key] of Object.entries(map)) {
    const n = document.querySelector(selector);
    if (n) n.textContent = tr(key);
  }

  const h = document.querySelector(".hero h1");
  if (h) h.innerHTML = `${tr("headline")}<br><em>${tr("subheadline")}</em>`;

  const labels = document.querySelectorAll("#settings label");
  if (labels[0]) labels[0].childNodes[0].textContent = tr("language");
  if (labels[1]) labels[1].childNodes[0].textContent = tr("colors");
  if (labels[2]) labels[2].childNodes[0].textContent = tr("pieces");

  const note = document.querySelector(".setting-note");
  if (note) note.textContent = tr("note");

  const input = document.querySelector("#joincode");
  if (input) input.placeholder = tr("room");

  const chat = document.querySelector("#chatinput");
  if (chat) chat.placeholder = tr("say");

  const lang = document.querySelector("#language");
  if (lang) lang.value = language;

  renderVotePanel();
  removeUndoControls();
}

function shell() {
  app.innerHTML = `<main class="shell">
    <header>
      <a class="brand" href="#"><span class="brand-mark">♜</span> CHESSLY</a>
      <div class="topnote">NO ACCOUNTS · JUST CHESS</div>
    </header>

    <section class="hero">
      <div class="eyebrow">THE BOARD IS YOURS</div>
      <h1>One board<br><em>two minds</em></h1>
      <p>Make a room. Send the code. Play.</p>
    </section>

    <section class="layout">
      <div class="board-wrap">
        <div class="board-head">
          <div>
            <div class="tiny">CURRENT MATCH</div>
            <strong id="status">Ready when you are</strong>
          </div>
          <button id="flip" class="icon-btn" title="Flip board">↻</button>
        </div>

        <div id="countdown" class="hidden" style="
          text-align:center;padding:14px;margin:10px 0;
          border-radius:12px;background:var(--dark);
          color:white;font-size:20px;font-weight:700">
        </div>

        <div id="board" class="board style-classic"></div>
        <div class="board-foot">
          <span id="turn">WHITE TO MOVE</span>
          <span id="roomtag">LOCAL BOARD</span>
        </div>

        <div id="result" class="result hidden"></div>

        <section class="chatbox" id="chatbox">
          <div class="chat-head">
            <strong>Lobby chat</strong>
            <button id="chatToggle" class="text-btn">Hide</button>
          </div>
          <div id="chatlog" class="chatlog"></div>
          <form id="chatform" class="chatform">
            <input id="chatinput" maxlength="240" placeholder="Say something…" autocomplete="off">
            <button class="secondary" type="submit">Send</button>
          </form>
        </section>
      </div>

      <aside class="panel">
        <div class="panel-top">
          <span class="tiny">MULTIPLAYER</span>
          <span class="live-dot"></span>
        </div>

        <h2 id="paneltitle">Find your opponent</h2>
        <p class="muted" id="paneldesc">Create a private room or enter a code from a friend.</p>

        <button id="create" class="primary">Create a lobby <span>↗</span></button>
        <div class="or" id="orline"><i></i> OR JOIN <i></i></div>

        <div class="joinrow" id="joinrow">
          <input id="joincode" maxlength="5" placeholder="ROOM CODE" autocomplete="off">
          <button id="join" class="secondary">Join</button>
        </div>

        <div id="lobbymsg" class="feedback">No account or profile needed.</div>

        <div id="roomactions" class="roomactions hidden">
          <div class="share">
            <div class="tiny">YOUR ROOM CODE</div>
            <div class="sharecode" id="sharecode"></div>
            <button class="copy" id="copy">Copy invite code</button>
          </div>

          <div id="firstVote" class="hidden" style="
            margin:14px 0;padding:14px;border:1px solid var(--dark);
            border-radius:12px">
            <strong id="voteTitle"></strong>
            <p id="voteStatus" class="muted"></p>
            <button id="voteMe" class="secondary full"></button>
            <button id="voteOpponent" class="secondary full" style="margin-top:8px"></button>
          </div>

          <button id="swap" class="secondary full">Vote to switch sides</button>
          <button id="leave" class="danger full">Leave lobby</button>
        </div>

        <div class="divider"></div>

        <div class="settings-head">
          <div>
            <div class="tiny">PERSONALIZE</div>
            <strong>Board settings</strong>
          </div>
          <button id="settingsToggle" class="secondary">Settings</button>
        </div>

        <div id="settings" class="settings hidden">
          <label>Language
            <select id="language">
              <option value="en">English</option>
              <option value="pl">Polski</option>
            </select>
          </label>
          <label>Board colors<select id="theme"></select></label>
          <label>Piece style<select id="pieces"></select></label>
          <p class="setting-note">Your visual settings are saved on this device.</p>
        </div>

        <div class="divider"></div>
        <div class="tiny">GAME CONTROLS</div>
        <div class="controls">
          <button id="newgame" class="secondary">New local game</button>
        </div>
      </aside>
    </section>

    <footer><span>CHESSLY / 001</span><span>Play fair. Think sharp.</span></footer>
  </main>`;

  document.querySelector("#theme").innerHTML =
    Object.entries(themes).map(([k,v]) => `<option value="${k}">${v.name}</option>`).join("");

  document.querySelector("#pieces").innerHTML =
    Object.entries(pieceStyles).map(([k,v]) => `<option value="${k}">${v.name}</option>`).join("");

  document.querySelector("#theme").value = theme;
  document.querySelector("#pieces").value = pieceStyle;
  document.querySelector("#language").value = language;

  document.querySelector("#language").onchange = e => {
    language = e.target.value;
    localStorage.setItem("chessly-language", language);
    applyLanguage();
    render();
  };

  document.querySelector("#theme").onchange = e => {
    theme = e.target.value;
    applyTheme();
    render();
  };

  document.querySelector("#pieces").onchange = e => {
    pieceStyle = e.target.value;
    localStorage.setItem("chessly-piece-style", pieceStyle);
    render();
  };

  document.querySelector("#flip").onclick = () => {
    if (online) return;
    boardFlip = !boardFlip;
    render();
  };

  document.querySelector("#create").onclick = createLobby;
  document.querySelector("#join").onclick = () =>
    joinLobby(document.querySelector("#joincode").value.trim().toUpperCase());

  document.querySelector("#joincode").onkeydown = e => {
    if (e.key === "Enter") joinLobby(e.target.value.trim().toUpperCase());
  };

  document.querySelector("#leave").onclick = leaveLobby;
  document.querySelector("#swap").onclick = voteSwap;
  document.querySelector("#voteMe").onclick = () => voteFirst("me");
  document.querySelector("#voteOpponent").onclick = () => voteFirst("opponent");

  document.querySelector("#copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(code);
      message(tr("copied"));
    } catch {
      message(tr("copyUnavailable") + code);
    }
  };

  document.querySelector("#newgame").onclick = () => {
    stopPolling();
    online = false;
    code = "";
    color = "w";
    currentGame = null;
    chess = new Chess();
    selected = null;
    legal = [];
    busy = false;
    boardFlip = false;
    showLobbyControls(false);
    message(tr("fresh"));
    render();
  };

  document.querySelector("#settingsToggle").onclick = () =>
    document.querySelector("#settings").classList.toggle("hidden");

  document.querySelector("#chatToggle").onclick = () => {
    chatOpen = !chatOpen;
    document.querySelector("#chatlog").classList.toggle("hidden", !chatOpen);
    document.querySelector("#chatform").classList.toggle("hidden", !chatOpen);
    document.querySelector("#chatToggle").textContent = chatOpen ? tr("hide") : tr("show");
  };

  document.querySelector("#chatform").onsubmit = sendChat;
  applyLanguage();
}

function message(t) {
  const n = document.querySelector("#lobbymsg");
  if (n) n.textContent = t;
}

function showLobbyControls(active) {
  document.querySelector("#create").classList.toggle("hidden", active);
  document.querySelector("#orline").classList.toggle("hidden", active);
  document.querySelector("#joinrow").classList.toggle("hidden", active);
  document.querySelector("#roomactions").classList.toggle("hidden", !active);
  document.querySelector("#paneltitle").textContent = active ? "Lobby " + code : tr("find");
  document.querySelector("#paneldesc").textContent = active
    ? (language === "pl" ? "Udostępnij kod i rozpocznij partię." : "Share your code and play your match.")
    : tr("description");
  document.querySelector("#sharecode").textContent = code;
}

async function api(action, extra = {}) {
  const r = await fetch("/api/lobby", {
    method:"POST",
    headers:{"content-type":"application/json"},
    body:JSON.stringify({action, code, playerId, color, ...extra})
  });

  const d = await r.json();

  if (!r.ok) {
    const error = new Error(d.error || "Request failed");
    error.data = d;
    throw error;
  }

  return d;
}

async function createLobby() {
  try {
    const d = await api("create", {playerId});
    code = d.code;
    color = "w";
    online = true;
    currentGame = d.game;
    chess = new Chess(d.game.fen);
    lastUpdated = d.game.updated || 0;
    lastRevision = d.game.revision ?? -1;
    lastSwapVersion = d.game.swapVersion || 0;
    chatItems = d.game.chat || [];
    boardFlip = false;
    showLobbyControls(true);
    startPolling();
    render();
    renderChat();
    receiveGame(d.game);
  } catch (e) {
    message(e.message);
  }
}

async function joinLobby(c) {
  if (!c) {
    message(tr("enterCode"));
    return;
  }

  try {
    const d = await api("join", {code:c, playerId});
    code = c;
    color = d.color || "b";
    online = true;
    currentGame = d.game;
    chess = new Chess(d.game.fen);
    lastUpdated = d.game.updated || 0;
    lastRevision = d.game.revision ?? -1;
    lastSwapVersion = d.game.swapVersion || 0;
    chatItems = d.game.chat || [];
    boardFlip = color === "b";
    showLobbyControls(true);
    startPolling();
    render();
    renderChat();
    receiveGame(d.game);
    message(tr("joined"));
  } catch (e) {
    message(e.message);
  }
}

function stopPolling() {
  if (reconnectTimer) clearTimeout(reconnectTimer);
  if (countdownTimer) clearInterval(countdownTimer);
  reconnectTimer = null;
  countdownTimer = null;

  if (socket) {
    socket.onclose = null;
    socket.close();
    socket = null;
  }
}

function startPolling() {
  stopPolling();
  sync();
  connectRealtime();
}

function connectRealtime() {
  if (!online) return;

  socket = new WebSocket(
    `wss://chessly-realtime.dudzicwojciech19.workers.dev/?code=${encodeURIComponent(code)}&color=${color}`
  );

  socket.onmessage = e => {
    try {
      const packet = JSON.parse(e.data);
      if (packet.game) receiveGame(packet.game);
    } catch (err) {
      console.warn("Bad realtime packet", err);
    }
  };

  socket.onopen = () => {
    message(tr("live"));
    sync();
  };

  socket.onerror = () => {};

  socket.onclose = () => {
    if (online) {
      message(tr("reconnecting"));
      reconnectTimer = setTimeout(connectRealtime, 1200);
    }
  };
}

function receiveGame(g) {
  if (!online || !g) return;

  const incomingRevision = g.revision ?? -1;

  if (
    incomingRevision >= 0 &&
    lastRevision >= 0 &&
    incomingRevision < lastRevision
  ) return;

  if (
    incomingRevision < 0 &&
    (g.updated || 0) < lastUpdated
  ) return;

  currentGame = g;

  if (g.playerColors?.[playerId]) {
    color = g.playerColors[playerId];
    boardFlip = color === "b";
  }

  if (g.swapVersion !== undefined && g.swapVersion !== lastSwapVersion) {
    lastSwapVersion = g.swapVersion;
    lastSwapRequest = 0;
    message(tr("switchApproved"));
  }

  if (
    g.swapRequest &&
    g.swapRequest.version !== lastSwapRequest &&
    g.swapRequest.by !== color
  ) {
    lastSwapRequest = g.swapRequest.version;
    const accepted = confirm(`${sideName(g.swapRequest.by)}${tr("voteYes")}`);
    api(accepted ? "voteSwap" : "declineSwap").catch(e => message(e.message));
  }

  const shouldUpdateBoard =
    g.fen &&
    g.fen !== chess.fen() &&
    (
      incomingRevision < 0 ||
      lastRevision < 0 ||
      incomingRevision >= lastRevision
    );

  if (shouldUpdateBoard) {
    chess = new Chess(g.fen);
    selected = null;
    legal = [];
    playSound(chess.isCheckmate() ? "mate" : chess.isCheck() ? "check" : "move");
    render();
  }

  lastUpdated = Math.max(lastUpdated, g.updated || 0);
  if (incomingRevision >= 0) lastRevision = Math.max(lastRevision, incomingRevision);

  if (JSON.stringify(g.chat || []) !== JSON.stringify(chatItems)) {
    chatItems = g.chat || [];
    renderChat();
  }

  const votes = g.swapVotes || [];
  const swapBtn = document.querySelector("#swap");

  if (swapBtn) {
    swapBtn.textContent = votes.includes(color)
      ? (language === "pl" ? "Głos oddany · oczekiwanie" : "Vote submitted · waiting")
      : tr("swap");
  }

  renderVotePanel();
  updateCountdown();

  if (g.players < 2) message(tr("waiting"));
  else if (!g.startAt) message(tr("voteWaiting"));
  else if (Date.now() < g.startAt) message(tr("voteDone"));
  else if (votes.length) message(tr("switchProgress"));
  else message(chess.isGameOver() ? gameResult() : tr("connected"));
}

function renderVotePanel() {
  const panel = document.querySelector("#firstVote");
  if (!panel) return;

  const g = currentGame;

  if (!online || !g || g.players < 2 || g.startAt) {
    panel.classList.add("hidden");
    return;
  }

  panel.classList.remove("hidden");

  const votes = g.firstVotes || {};
  const myVote = votes[playerId];

  document.querySelector("#voteTitle").textContent = tr("voteTitle");
  document.querySelector("#voteStatus").textContent = myVote
    ? tr("voteDone")
    : `${Object.keys(votes).length}/2`;

  const me = document.querySelector("#voteMe");
  const opponent = document.querySelector("#voteOpponent");

  me.textContent = tr("voteMe");
  opponent.textContent = tr("voteOpponent");

  me.disabled = !!myVote;
  opponent.disabled = !!myVote;
}

async function voteFirst(vote) {
  if (!online || !currentGame || currentGame.startAt) return;

  try {
    const d = await api("voteFirst", {vote});
    receiveGame(d.game);
  } catch (e) {
    message(e.message);
    await sync();
  }
}

function updateCountdown() {
  const box = document.querySelector("#countdown");
  if (!box) return;

  if (countdownTimer) {
    clearInterval(countdownTimer);
    countdownTimer = null;
  }

  const startAt = currentGame?.startAt;

  if (!online || !startAt) {
    box.classList.add("hidden");
    return;
  }

  box.classList.remove("hidden");

  const update = () => {
    const remaining = Math.max(0, Math.ceil((startAt - Date.now()) / 1000));

    if (remaining > 0) {
      box.textContent = `${tr("countdown")} ${remaining} ${tr("seconds")}`;
    } else {
      box.textContent = language === "pl" ? "START!" : "START!";
      if (countdownTimer) clearInterval(countdownTimer);
      countdownTimer = null;
      sync();
    }
  };

  update();

  if (Date.now() < startAt) {
    countdownTimer = setInterval(update, 200);
  }
}

async function sync() {
  if (!online) return;

  try {
    const r = await fetch(`/api/lobby?code=${encodeURIComponent(code)}`, {
      cache:"no-store"
    });

    const d = await r.json();
    if (!r.ok) throw Error(d.error || "Lobby sync failed");

    receiveGame(d.game);
  } catch (e) {
    message(e.message);
    if (/not found|expired/i.test(e.message)) stopPolling();
  }
}

function render() {
  applyTheme();

  const board = document.querySelector("#board");
  if (!board) return;

  board.className = "board " + pieceStyles[pieceStyle].className;
  board.innerHTML = "";

  const rows = boardFlip
    ? [7,6,5,4,3,2,1,0]
    : [0,1,2,3,4,5,6,7];

  rows.forEach(r => {
    const cols = boardFlip
      ? [7,6,5,4,3,2,1,0]
      : [0,1,2,3,4,5,6,7];

    cols.forEach(c => {
      const sq = "abcdefgh"[c] + (8-r);
      const piece = chess.get(sq);
      const b = el("button", "square");

      b.type = "button";
      b.dataset.square = sq;
      b.classList.toggle("light", (r+c)%2 === 0);
      b.classList.toggle("selected", selected === sq);

      const history = chess.history({verbose:true});
      const lm = history.at(-1);

      if (lm && (lm.to === sq || lm.from === sq)) b.classList.add("last");
      if (legal.some(m => m.to === sq)) b.classList.add(piece ? "capture" : "target");

      if (piece) {
        const p = el("span", "piece " + piece.color, glyphs[piece.color][piece.type]);
        b.append(p);
      }

      if (c === (boardFlip ? 7 : 0)) b.dataset.rank = String(8-r);
      if (r === (boardFlip ? 0 : 7)) b.dataset.file = "abcdefgh"[c];

      b.onclick = () => tap(sq);
      board.append(b);
    });
  });

  const waitingForStart = online && (!currentGame?.startAt || Date.now() < currentGame.startAt);

  const status = chess.isGameOver()
    ? gameResult()
    : waitingForStart
      ? tr("waitingStart")
      : online
        ? (chess.turn() === color ? tr("yourmove") : tr("opponentmove"))
        : (chess.isCheck() ? tr("check") : sideName(chess.turn()) + tr("turn"));

  document.querySelector("#status").textContent = status;

  document.querySelector("#turn").textContent = chess.isGameOver()
    ? tr("gameover")
    : (chess.turn() === "w" ? tr("whiteTurn") : tr("blackTurn"));

  document.querySelector("#roomtag").textContent = online ? `ROOM ${code}` : tr("local");

  const result = document.querySelector("#result");

  if (chess.isGameOver()) {
    result.textContent = gameResult();
    result.classList.remove("hidden");
  } else {
    result.classList.add("hidden");
  }

  removeUndoControls();
}

function gameResult() {
  if (chess.isCheckmate()) {
    const winner = opposite(chess.turn());
    return `${tr("checkmate")} · ${sideName(winner).toUpperCase()} ${tr("wins")}`;
  }

  if (chess.isStalemate()) return tr("stalemate");
  if (chess.isDraw()) return tr("draw");
  return chess.isCheck() ? tr("check") : "";
}

function tap(sq) {
  if (chess.isGameOver() || busy) return;

  if (online) {
    if (!currentGame?.startAt || Date.now() < currentGame.startAt) return;
    if (chess.turn() !== color) return;
  }

  const p = chess.get(sq);

  if (selected) {
    const move = legal.find(m => m.to === sq);

    if (move) {
      makeMove(selected, sq);
      return;
    }
  }

  if (p && p.color === chess.turn()) {
    selected = sq;
    legal = chess.moves({square:sq, verbose:true});
    render();
  } else {
    selected = null;
    legal = [];
    render();
  }
}

async function makeMove(from, to) {
  const moving = chess.get(from);
  let promotion = "q";

  if (moving?.type === "p" && (to[1] === "8" || to[1] === "1")) {
    const choice = prompt(tr("promote"), "q");
    promotion = ["q","r","b","n"].includes((choice || "q").toLowerCase())
      ? (choice || "q").toLowerCase()
      : "q";
  }

  if (online) {
    if (busy) return;

    const expectedFen = chess.fen();
    busy = true;
    selected = null;
    legal = [];
    render();

    try {
      const d = await api("move", {
        from,
        to,
        promotion,
        expectedFen
      });

      receiveGame(d.game);
      playSound(chess.isCheckmate() ? "mate" : chess.isCheck() ? "check" : "move");
    } catch (e) {
      message(e.message);
      if (e.data?.game) receiveGame(e.data.game);
      else await sync();
    } finally {
      busy = false;
      render();
    }
  } else {
    try {
      chess.move({from, to, promotion});
      selected = null;
      legal = [];
      render();
      playSound(chess.isCheckmate() ? "mate" : chess.isCheck() ? "check" : "move");
    } catch {
      message(tr("notLegal"));
    }
  }
}

async function voteSwap() {
  try {
    await api("requestSwap");
    message(tr("switchRequest"));
    await sync();
  } catch (e) {
    message(e.message);
  }
}

async function leaveLobby() {
  if (online) {
    try {
      await api("leave");
    } catch {}
  }

  stopPolling();
  online = false;
  code = "";
  color = "w";
  currentGame = null;
  chess = new Chess();
  selected = null;
  legal = [];
  chatItems = [];
  boardFlip = false;
  busy = false;

  showLobbyControls(false);
  message(tr("left"));
  render();
  renderChat();
}

async function sendChat(e) {
  e.preventDefault();

  if (!online) {
    message(tr("joinChat"));
    return;
  }

  const input = document.querySelector("#chatinput");
  const text = input.value.trim();

  if (!text) return;
  input.value = "";

  try {
    const d = await api("chat", {text});
    chatItems = d.game.chat || [];
    renderChat();
  } catch (err) {
    message(err.message);
  }
}

function renderChat() {
  const log = document.querySelector("#chatlog");
  if (!log) return;

  log.innerHTML = "";

  chatItems.forEach(m => {
    const row = el("div", "chat-message");
    const who = el("strong", "", sideName(m.color));
    const msg = el("span", "", m.text);
    row.append(who, msg);
    log.append(row);
  });

  log.scrollTop = log.scrollHeight;
}

let audioCtx;

function playSound(kind) {
  try {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();

    if (audioCtx.state === "suspended") audioCtx.resume();

    const now = audioCtx.currentTime;
    const notes = kind === "mate" ? [440,554,659,880]
      : kind === "check" ? [660,880]
      : [300,420];

    notes.forEach((f,i) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();

      o.type = kind === "move" ? "triangle" : "sine";
      o.frequency.value = f;
      o.connect(g);
      g.connect(audioCtx.destination);

      g.gain.setValueAtTime(.0001, now+i*.09);
      g.gain.exponentialRampToValueAtTime(kind === "move" ? .045 : .06, now+i*.09+.015);
      g.gain.exponentialRampToValueAtTime(.0001, now+i*.09+.16);

      o.start(now+i*.09);
      o.stop(now+i*.09+.18);
    });
  } catch {}
}

shell();
applyTheme();
showLobbyControls(false);
render();
renderChat();
removeUndoControls();

const undoObserver = new MutationObserver(removeUndoControls);
undoObserver.observe(app, {childList:true, subtree:true});

window.addEventListener("beforeunload", () => stopPolling());
