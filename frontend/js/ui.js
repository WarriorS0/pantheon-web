const GAME_STARTED_KEY = "pantheon.gameStarted";
if (document.getElementById("museum-canvas")) {
  try {
    sessionStorage.setItem(GAME_STARTED_KEY, "true");
  } catch (_err) {
    // Stockage de session indisponible (navigation privée / restreinte)
  }
}
const sessionId = getSessionId();
let tokens = await fetch(`http://canalstream.ddns.net:8081/api/v1/tcg/get-tokens?sessionId=${encodeURIComponent(sessionId)}`);
let muted = false;

const titleScreen = document.getElementById("title-screen");
const btnStart = document.getElementById("btn-start");
const card = document.getElementById("exhibit-card");
const eraTag = document.getElementById("era-tag");
const exhibitTitle = document.getElementById("exhibit-title");
const exhibitSummary = document.getElementById("exhibit-summary");
const clarityLabel = document.getElementById("clarity-label");
const tokenCount = document.getElementById("token-count");
const casinoLog = document.getElementById("casino-log");


function renderTokensUI() {
  if (tokenCount) {
    tokenCount.textContent = String(tokens);
  }
}

function setTokens(value) {
  tokens = Math.max(0, Number(value) || 0);
  window.tokens = tokens;
  renderTokensUI();
  return tokens;
}

function getTokens() {
  return tokens;
}

const museumCanvas = document.getElementById("museum-canvas");

async function createAndStoreSessionId() {
  const res = await fetch("http://canalstream.ddns.net:8081/api/v1/create-session", 
    { method: "GET" }); // ajuste la méthode selon ton API (GET ou POST)
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const id = String(data.id);
  console.log("Session créée :", id);
  sessionStorage.setItem("tcg_session_id", id);
  return id;
}

function getSessionId() {
  return sessionStorage.getItem("tcg_session_id");
}

window.createAndStoreSessionId = createAndStoreSessionId;
window.getSessionId = getSessionId;

if (museumCanvas) {
  try {
    sessionStorage.setItem(GAME_STARTED_KEY, "true");
  } catch (_err) {
    // Stockage de session indisponible (navigation privée / restreinte)
  }

  (async () => {
    try {
      if (!getSessionId()) {
        await createAndStoreSessionId();
      }
    } catch (error) {
      console.log(error);
      console.error("Erreur création session au lancement du jeu :", error);
    }
  })();
}

function syncExhibitUI(booth) {
  if (!booth || !card) return;
  if (eraTag) {
    eraTag.textContent = booth.era;
    eraTag.className = booth.era === "2006–2026" ? "badge badge--past" : "badge badge--future";
  }
  if (exhibitTitle) exhibitTitle.textContent = booth.title;
  if (exhibitSummary) exhibitSummary.textContent = booth.summary;
  card.style.setProperty("--clarity", booth.clarity.toFixed(2));
  if (clarityLabel) {
    clarityLabel.textContent = `Clarté du souvenir : ${Math.round(booth.clarity * 100)}%`;
  }
}

document.getElementById("btn-anchor")?.addEventListener("click", () => {
  if (typeof activeBooth !== "undefined" && activeBooth) {
    activeBooth.clarity = Math.min(1, activeBooth.clarity + 0.25);
    syncExhibitUI(activeBooth);
  }
});

document.getElementById("btn-mute")?.addEventListener("click", (e) => {
  muted = !muted;
  e.currentTarget.textContent = muted ? "Son : OFF" : "Son : ON";
  e.currentTarget.setAttribute("aria-pressed", String(muted));
});

function drawTest(highRisk) {
  const cost = highRisk ? 2 : 1;
  if (tokens < cost) {
    if (casinoLog) casinoLog.textContent = "Plus assez de jetons.";
    return;
  }
  tokens -= cost;
  const win = Math.random() < (highRisk ? 0.45 : 0.75);
  if (win) {
    tokens += highRisk ? 4 : 2;
    if (typeof BOOTHS !== "undefined") {
      const target = BOOTHS.find((b) => b.era === "2026–2046" && b.id !== "casino-2046");
      if (target) {
        target.clarity = Math.min(1, target.clarity + (highRisk ? 0.35 : 0.2));
        if (typeof activeBooth !== "undefined" && activeBooth && activeBooth.id === target.id) {
          syncExhibitUI(target);
        }
      }
    }
    if (casinoLog) casinoLog.textContent = "Jackpot temporel : souvenir de 2046 stabilisé et jetons gagnés !";
  } else {
    if (casinoLog) casinoLog.textContent = "Échec : le conservateur IA signale une interférence mémorielle.";
  }
  if (tokenCount) tokenCount.textContent = String(tokens);
}

document.getElementById("btn-bet-safe")?.addEventListener("click", () => drawTest(false));
document.getElementById("btn-bet-risk")?.addEventListener("click", () => drawTest(true));