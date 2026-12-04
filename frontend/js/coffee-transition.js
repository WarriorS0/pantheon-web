const TRANSITION_COFFEES = [
  {
    name: "ESPRESSO",
    cap: 0.55,
    stops: [
      [0, "#2b1609"],
      [0.78, "#4a2a14"],
      [1, "#c48d52"]
    ]
  },
  {
    name: "CAPPUCCINO",
    cap: 0.95,
    stops: [
      [0, "#3d2010"],
      [0.55, "#5b3418"],
      [0.55, "#f2e4d0"],
      [1, "#fbf3e6"]
    ]
  },
  {
    name: "LATTE",
    cap: 1.0,
    stops: [
      [0, "#4a2a14"],
      [0.3, "#6b4226"],
      [0.65, "#d2ae86"],
      [1, "#f6ecdd"]
    ]
  },
  {
    name: "MOKA",
    cap: 0.9,
    stops: [
      [0, "#2b140c"],
      [0.4, "#4a2412"],
      [0.72, "#8a5530"],
      [1, "#f8eddc"]
    ]
  }
];

let lastTransitionCoffeeIdx = -1;
let activeTransitionCoffee = TRANSITION_COFFEES[0];

function pickTransitionCoffee() {
  let idx = Math.floor(Math.random() * TRANSITION_COFFEES.length);
  if (TRANSITION_COFFEES.length > 1 && idx === lastTransitionCoffeeIdx) {
    idx = (idx + 1) % TRANSITION_COFFEES.length;
  }
  lastTransitionCoffeeIdx = idx;
  activeTransitionCoffee = TRANSITION_COFFEES[idx];
  return activeTransitionCoffee;
}

function roundRectPath(c, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rad, y);
  c.arcTo(x + w, y, x + w, y + h, rad);
  c.arcTo(x + w, y + h, x, y + h, rad);
  c.arcTo(x, y + h, x, y, rad);
  c.arcTo(x, y, x + w, y, rad);
  c.closePath();
}

function drawSteamWisp(c, baseX, baseY, phase, alpha, heightScale) {
  c.save();
  c.strokeStyle = `rgba(248, 250, 252, ${alpha})`;
  c.lineWidth = 2.4;
  c.lineCap = "round";

  const h = 24 * heightScale;
  const wave = Math.sin(phase) * 4.5;
  const wave2 = Math.cos(phase * 1.15) * 4.5;

  c.beginPath();
  c.moveTo(baseX, baseY);
  c.bezierCurveTo(
    baseX + wave,
    baseY - h * 0.35,
    baseX - wave2,
    baseY - h * 0.7,
    baseX + wave * 0.6,
    baseY - h
  );
  c.stroke();
  c.restore();
}

function drawCoffeeMachineCanvas(c, x, y, w, h, progress, tick) {
  const bodyColor = "#1f5a3a";
  const accentColor = "#2f8f4e";
  const coffeeColor = "#4a2a14";
  const coffee = activeTransitionCoffee || TRANSITION_COFFEES[0];
  const cap = coffee.cap;
  const p = Math.max(0, Math.min(1, progress));

  // Base de référence : 176 x 290
  const scale = Math.min(w / 176, h / 290);
  const baseW = 176;
  const baseH = 290;
  const offsetX = x + (w - baseW * scale) / 2;
  const offsetY = y + (h - baseH * scale) / 2;

  c.save();
  c.translate(offsetX, offsetY);
  c.scale(scale, scale);

  c.fillStyle = "#111622";
  c.strokeStyle = "#334155";
  c.lineWidth = 2;
  roundRectPath(c, 0, 0, baseW, baseH, 10);
  c.fill();
  c.stroke();

  const cx = baseW / 2;

  c.fillStyle = bodyColor;
  roundRectPath(c, 22, 18, baseW - 44, 196, 14);
  c.fill();

  c.fillStyle = "rgba(0, 0, 0, 0.28)";
  roundRectPath(c, 34, 32, baseW - 68, 42, 7);
  c.fill();

  c.textAlign = "center";
  c.fillStyle = "#ffffff";
  c.font = "bold 16px sans-serif";
  c.fillText("LITHA", cx, 50);

  c.fillStyle = "#fde68a";
  c.font = "bold 8px monospace";
  c.fillText(coffee.name, cx, 65);

  c.fillStyle = accentColor;
  c.beginPath();
  c.arc(cx - 24, 90, 6.5, 0, Math.PI * 2);
  c.fill();

  c.fillStyle = "rgba(255, 255, 255, 0.35)";
  c.beginPath();
  c.arc(cx - 2, 90, 6.5, 0, Math.PI * 2);
  c.fill();

  c.fillStyle = "rgba(0, 0, 0, 0.3)";
  roundRectPath(c, cx - 34, 106, 68, 24, 5);
  c.fill();

  c.fillStyle = "#bbbbbb";
  roundRectPath(c, cx - 7, 130, 14, 13, 3);
  c.fill();

  if (p < 1) {
    const dashOffset = -((tick * 1.4) % 12);
    c.save();
    c.strokeStyle = coffeeColor;
    c.lineWidth = 3.5;
    c.setLineDash([6, 6]);
    c.lineDashOffset = dashOffset;
    c.beginPath();
    c.moveTo(cx, 143);
    c.lineTo(cx, 194);
    c.stroke();
    c.restore();
  }

  c.fillStyle = bodyColor;
  roundRectPath(c, 12, 214, baseW - 24, 10, 5);
  c.fill();

  const gw = 50;
  const gh = 52;
  const gx = cx - gw / 2;
  const gy = 162;

  c.fillStyle = "rgba(255, 255, 255, 0.25)";
  roundRectPath(c, gx, gy, gw, gh, 5);
  c.fill();

  const fillRatio = p * cap;
  const fillH = Math.max(0, (gh - 4) * fillRatio);
  if (fillH > 0) {
    c.save();
    roundRectPath(c, gx + 2, gy + 2, gw - 4, gh - 4, 4);
    c.clip();

    const grad = c.createLinearGradient(0, gy + gh, 0, gy);
    coffee.stops.forEach(([stopPos, col]) => {
      grad.addColorStop(Math.max(0, Math.min(1, stopPos)), col);
    });
    c.fillStyle = grad;
    c.fillRect(gx, gy + gh - fillH, gw, fillH);
    c.restore();
  }

  c.strokeStyle = "rgba(255, 255, 255, 0.8)";
  c.lineWidth = 2;
  roundRectPath(c, gx, gy, gw, gh, 5);
  c.stroke();

  c.fillStyle = "rgba(255, 255, 255, 0.22)";
  c.fillRect(gx + 5, gy + 4, 8, gh - 8);

  if (p > 0.35) {
    const steamFactor = Math.min(1, (p - 0.35) / 0.65);
    const t = tick * 0.14;
    const baseAlpha = 0.15 + steamFactor * 0.45;
    const scaleH = 0.65 + steamFactor * 0.45;

    drawSteamWisp(c, cx - 10, gy - 5, t, baseAlpha, scaleH);
    drawSteamWisp(c, cx + 9, gy - 5, t + 1.8, baseAlpha * 0.85, scaleH * 0.9);
  }

  c.fillStyle = "#e2e8f0";
  c.font = "bold 12px monospace";
  c.fillText(p >= 1 ? "PRÊT · 100%" : `COULAGE · ${Math.round(p * 100)}%`, cx, 252);

  c.restore();
}

// Dans le navigateur (balise <script> classique), les fonctions ci-dessus sont globales.
// Avec Node, un bundler ou npm, elles sont exportées au format CommonJS.
if (typeof module !== "undefined" && module.exports) {
  module.exports = { TRANSITION_COFFEES, pickTransitionCoffee, drawCoffeeMachineCanvas };
}
