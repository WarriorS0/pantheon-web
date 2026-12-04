const GAME_STARTED_KEY = "pantheon.gameStarted";
if (document.getElementById("museum-canvas")) {
  try {
    sessionStorage.setItem(GAME_STARTED_KEY, "true");
  } catch (_err) {
    // Stockage de session indisponible (navigation privée / restreinte)
  }
}

let tokens = 5;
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


const SESSION_COOKIE_NAME = "tcg_session_id";

function setSessionCookie(id, days = 7) {
  const maxAge = days * 24 * 60 * 60;
  document.cookie = `${encodeURIComponent(SESSION_COOKIE_NAME)}=${encodeURIComponent(String(id))}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

function getSessionId() {
  const target = `${encodeURIComponent(SESSION_COOKIE_NAME)}=`;
  for (const part of document.cookie.split("; ")) {
    if (part.startsWith(target)) {
      const val = decodeURIComponent(part.slice(target.length));
      return val !== "" ? val : null;
    }
  }
  return null;
}

async function createAndStoreSessionId() {
  const res = await fetch("./api/v1/create-session", {
    method: "GET",
    headers: { Accept: "application/json" }
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const data = await res.json();
  if (data.id === undefined || data.id === null) {
    throw new Error("Réponse invalide : 'id' manquant");
  }

  const sessionId = String(data.id);
  setSessionCookie(sessionId);
  return sessionId;
}

window.getSessionId = getSessionId;
window.createAndStoreSessionId = createAndStoreSessionId;


if (btnStart && titleScreen) {
  btnStart.addEventListener("click", async () => {
    titleScreen.classList.add("is-hidden");
    try {
    const id = await createAndStoreSessionId();
    console.log("Session créée (id) :", id);

  } catch (error) {
    console.error('Erreur :', error);
  }
  });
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