const canvas = document.getElementById("museum-canvas");
const ctx = canvas.getContext("2d");

const TILE = 32;
// 0 = sol, 1 = mur, 2 = tapis de couloir
const MAP = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,2,2,2,2,2,2,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,2,2,2,2,2,2,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,2,2,1,1,1,1,1,2,2,1,1,1,1,2,2,1,1,1,1,1],
  [1,1,1,1,2,2,1,1,1,1,1,2,2,1,1,1,1,2,2,1,1,1,1,1],
  [1,0,0,0,2,2,0,0,0,0,1,2,2,1,0,0,0,2,2,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

const BOOTHS = [
  {
    id: "wiki-2006",
    x: 2 * TILE, y: 10 * TILE,
    year: "2006", era: "2006–2026", color: "#10b981",
    title: "Savoirs Ouverts & Web Collaboratif (2006)",
    summary: "Encyclopédies libres et partage mondial des connaissances accessibles à tous.",
    clarity: 1.0
  },
  {
    id: "solar-2020",
    x: 7 * TILE, y: 10 * TILE,
    year: "2020", era: "2006–2026", color: "#10b981",
    title: "Transition Solaire & Stockage (2020)",
    summary: "L'énergie renouvelable devient la source d'électricité la moins chère de l'histoire.",
    clarity: 1.0
  },
  {
    id: "mesh-2035",
    x: 16 * TILE, y: 2 * TILE,
    year: "2035", era: "2026–2046", color: "#6366f1",
    title: "Micro-réseaux Coopératifs (2035)",
    summary: "Les quartiers partagent l'énergie et la puissance de calcul localement sans perte.",
    clarity: 0.65
  },
  {
    id: "bio-2044",
    x: 21 * TILE, y: 2 * TILE,
    year: "2044", era: "2026–2046", color: "#6366f1",
    title: "Matériaux Vivants Auto-réparants (2044)",
    summary: "Souvenir instable de 2046 : textiles et structures capables de se régénérer.",
    clarity: 0.40
  },
  {
    id: "casino-2046",
    x: 18 * TILE, y: 10 * TILE,
    year: "CASINO", era: "2026–2046", color: "#eab308",
    title: "Table de Mémoire — Croupier IA",
    summary: "Mise tes jetons à droite pour stabiliser les souvenirs de 2046 qui s'effacent !",
    clarity: 1.0
  }
];

const player = {
  x: 4 * TILE,
  y: 2 * TILE,
  vx: 0,
  vy: 0,
  size: 20,
  maxSpeed: 3.6,
  accel: 0.65,
  friction: 0.80,
  stepFrame: 0
};

let activeBooth = null;
const pressed = {};
let pulseTimer = 0;
let pulseDir = { x: 0, y: 0 };

// Érosion lente des souvenirs du futur (2026-2046)
setInterval(() => {
  BOOTHS.forEach((b) => {
    if (b.era === "2026–2046" && b.id !== "casino-2046") {
      b.clarity = Math.max(0.15, b.clarity - 0.02);
    }
  });
  if (activeBooth && typeof syncExhibitUI === "function") {
    syncExhibitUI(activeBooth);
  }
}, 2000);

function isSolid(px, py) {
  const col = Math.floor(px / TILE);
  const row = Math.floor(py / TILE);
  if (row < 0 || row >= MAP.length || col < 0 || col >= MAP[0].length) return true;
  return MAP[row][col] === 1;
}

function collides(nx, ny) {
  const pad = 2;
  return (
    isSolid(nx + pad, ny + pad) ||
    isSolid(nx + player.size - pad, ny + pad) ||
    isSolid(nx + pad, ny + player.size - pad) ||
    isSolid(nx + player.size - pad, ny + player.size - pad)
  );
}

function updateRoomBadge() {
  const badge = document.getElementById("room-badge");
  if (!badge) return;
  const right = player.x > 12 * TILE;
  const bottom = player.y > 7 * TILE;
  if (!right && !bottom) {
    badge.textContent = "HALL D'ENTRÉE";
    badge.className = "badge";
  } else if (!right && bottom) {
    badge.textContent = "AILE PASSÉ (2006–2026)";
    badge.className = "badge badge--past";
  } else if (right && !bottom) {
    badge.textContent = "AILE FUTUR (2026–2046)";
    badge.className = "badge badge--future";
  } else {
    badge.textContent = "SALON CASINO IA";
    badge.className = "badge badge--future";
  }
}

function drawPlayer() {
  const x = Math.round(player.x);
  const y = Math.round(player.y);
  const bob = Math.sin(player.stepFrame * 0.35) * 1.5;

  // Ombre au sol
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillRect(x + 2, y + player.size - 2, player.size - 4, 4);

  // Corps rétro (veste bleue + tête beige)
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(x + 4, y + 8 + bob, 12, 10);
  ctx.fillStyle = "#fde68a";
  ctx.fillRect(x + 5, y + 1 + bob, 10, 8);
  // Yeux
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(x + 7, y + 4 + bob, 2, 2);
  ctx.fillRect(x + 11, y + 4 + bob, 2, 2);
}

function renderCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Dessin de la tilemap (sols, tapis de couloirs, murs)
  for (let r = 0; r < MAP.length; r++) {
    for (let c = 0; c < MAP[r].length; c++) {
      const cell = MAP[r][c];
      const tx = c * TILE;
      const ty = r * TILE;

      if (cell === 1) {
        ctx.fillStyle = "#263042";
        ctx.fillRect(tx, ty, TILE, TILE);
        ctx.fillStyle = "#1a2230";
        ctx.fillRect(tx, ty + TILE - 6, TILE, 6);
      } else if (cell === 2) {
        ctx.fillStyle = "#2b1d2e";
        ctx.fillRect(tx, ty, TILE, TILE);
        ctx.strokeStyle = "#4c2c52";
        ctx.strokeRect(tx + 1, ty + 1, TILE - 2, TILE - 2);
      } else {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#131822" : "#151b26";
        ctx.fillRect(tx, ty, TILE, TILE);
      }
    }
  }

  // Dessin des bornes
  BOOTHS.forEach((b) => {
    const isNear = activeBooth && activeBooth.id === b.id;
    ctx.fillStyle = isNear ? "#ffffff" : b.color;
    ctx.fillRect(b.x + 2, b.y + 2, TILE - 4, TILE - 4);
    ctx.fillStyle = "#0f1218";
    ctx.fillRect(b.x + 6, b.y + 6, TILE - 12, 10);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 10px monospace";
    ctx.textAlign = "center";
    ctx.fillText(b.year, b.x + TILE / 2, b.y - 4);
  });

  drawPlayer();
}

window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", "z", "q", "s", "d", "w", "a"].includes(k)) {
    e.preventDefault();
    pressed[k] = true;
  }
});

window.addEventListener("keyup", (e) => {
  pressed[e.key.toLowerCase()] = false;
});

document.querySelectorAll("[data-dir]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const dir = btn.dataset.dir;
    pulseDir = { x: 0, y: 0 };
    if (dir === "up") pulseDir.y = -1;
    if (dir === "down") pulseDir.y = 1;
    if (dir === "left") pulseDir.x = -1;
    if (dir === "right") pulseDir.x = 1;
    pulseTimer = 10;
  });
});

// Bouton téléportation aléatoire (bonus Casino/Aléatoire)
document.getElementById("btn-random")?.addEventListener("click", () => {
  const target = BOOTHS[Math.floor(Math.random() * BOOTHS.length)];
  player.x = target.x;
  player.y = target.y + TILE;
  player.vx = 0;
  player.vy = 0;
});

setInterval(() => {
  let ix = 0;
  let iy = 0;
  if (pressed["arrowleft"] || pressed["q"] || pressed["a"]) ix -= 1;
  if (pressed["arrowright"] || pressed["d"]) ix += 1;
  if (pressed["arrowup"] || pressed["z"] || pressed["w"]) iy -= 1;
  if (pressed["arrowdown"] || pressed["s"]) iy += 1;

  if (pulseTimer > 0 && ix === 0 && iy === 0) {
    ix = pulseDir.x;
    iy = pulseDir.y;
    pulseTimer -= 1;
  }

  const len = Math.hypot(ix, iy);
  if (len > 0) {
    ix /= len;
    iy /= len;
    player.vx += ix * player.accel;
    player.vy += iy * player.accel;
    const speed = Math.hypot(player.vx, player.vy);
    if (speed > player.maxSpeed) {
      player.vx = (player.vx / speed) * player.maxSpeed;
      player.vy = (player.vy / speed) * player.maxSpeed;
    }
    player.stepFrame += 1;
  } else {
    player.vx *= player.friction;
    player.vy *= player.friction;
    if (Math.abs(player.vx) < 0.05) player.vx = 0;
    if (Math.abs(player.vy) < 0.05) player.vy = 0;
  }

  // Déplacement séparé X puis Y pour glisser proprement le long des murs
  if (!collides(player.x + player.vx, player.y)) {
    player.x += player.vx;
  } else {
    player.vx = 0;
  }

  if (!collides(player.x, player.y + player.vy)) {
    player.y += player.vy;
  } else {
    player.vy = 0;
  }

  updateRoomBadge();

  // Détection de proximité avec une borne
  const near = BOOTHS.find((b) => Math.hypot(player.x - b.x, player.y - b.y) < 42);
  if (near && near !== activeBooth) {
    activeBooth = near;
    if (typeof syncExhibitUI === "function") syncExhibitUI(near);
  }

  renderCanvas();
}, 16);

renderCanvas();