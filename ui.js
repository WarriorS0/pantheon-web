let clarity = 0.55;
let tokens = 5;
let muted = false;

const card = document.getElementById("exhibit-card");
const clarityLabel = document.getElementById("clarity-label");
const tokenCount = document.getElementById("token-count");
const casinoLog = document.getElementById("casino-log");

function renderClarity() {
  card.style.setProperty("--clarity", clarity.toFixed(2));
  clarityLabel.textContent = `Clarté du souvenir : ${Math.round(clarity * 100)}%`;
}

document.getElementById("btn-sim-fade").addEventListener("click", () => {
  clarity = Math.max(0.15, clarity - 0.2);
  renderClarity();
});

document.getElementById("btn-anchor").addEventListener("click", () => {
  clarity = Math.min(1, clarity + 0.25);
  renderClarity();
});

document.getElementById("btn-mute").addEventListener("click", (e) => {
  muted = !muted;
  e.currentTarget.textContent = muted ? "Son : OFF" : "Son : ON";
  e.currentTarget.setAttribute("aria-pressed", String(muted));
});

function drawTest(highRisk) {
  const cost = highRisk ? 2 : 1;
  if (tokens < cost) {
    casinoLog.textContent = "Plus assez de jetons.";
    return;
  }
  tokens -= cost;
  const win = Math.random() < (highRisk ? 0.45 : 0.75);
  if (win) {
    tokens += highRisk ? 4 : 2;
    clarity = Math.min(1, clarity + (highRisk ? 0.35 : 0.2));
    renderClarity();
    casinoLog.textContent = "Tirage gagné : souvenir consolidé et jetons récupérés.";
  } else {
    casinoLog.textContent = "Tirage raté : le conservateur IA signale un trou de mémoire.";
  }
  tokenCount.textContent = String(tokens);
}

document.getElementById("btn-bet-safe").addEventListener("click", () => drawTest(false));
document.getElementById("btn-bet-risk").addEventListener("click", () => drawTest(true));