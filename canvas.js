const canvas = document.getElementById("museum-canvas");
const ctx = canvas.getContext("2d");

const TILE = 32;

// 0 = sol, 1 = mur, 2 = couloir/tapis, 3 = escalier monter (▲), 4 = escalier descendre (▼)
const FLOORS = [
  {
    id: 0,
    label: "ÉTAGE 0 · 2006–2016",
    badgeClass: "badge--past",
    spawn: { x: 3 * TILE, y: 3 * TILE },
    tiles: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,2,2,2,2,2,2,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,2,2,2,2,2,2,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,2,2,1,1,1,1,1,2,2,1,1,1,1,2,2,1,1,1,1,1],
      [1,0,0,0,2,2,0,0,0,0,0,2,2,0,0,0,0,2,2,0,0,0,3,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    booths: [
      {
        id: "open-2006",
        x: 3 * TILE, y: 9 * TILE,
        year: "2006", era: "2006–2016", color: "#10b981",
        title: "Savoirs Ouverts & Web Collaboratif (2006)",
        summary: "Montée en puissance des encyclopédies libres et des ressources éducatives ouvertes.",
        clarity: 1.0
      },
      {
        id: "mobile-2012",
        x: 14 * TILE, y: 3 * TILE,
        year: "2012", era: "2006–2016", color: "#10b981",
        title: "Connectivité Mobile & Science Citoyenne (2012)",
        summary: "Accès massif aux cartes, capteurs et données partagées depuis le terrain.",
        clarity: 1.0
      }
    ]
  },
  {
    id: 1,
    label: "ÉTAGE 1 · 2016–2026",
    badgeClass: "badge--past",
    spawn: { x: 21 * TILE, y: 7 * TILE },
    tiles: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,2,2,1,1,1,1,1,1,1,1,1,1,1],
      [1,4,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,3,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    booths: [
      {
        id: "solar-2020",
        x: 4 * TILE, y: 3 * TILE,
        year: "2020", era: "2016–2026", color: "#10b981",
        title: "Chute des Coûts Solaires & Stockage (2020)",
        summary: "Le solaire et les batteries deviennent compétitifs et transforment les réseaux.",
        clarity: 1.0
      },
      {
        id: "bio-2023",
        x: 15 * TILE, y: 10 * TILE,
        year: "2023", era: "2016–2026", color: "#10b981",
        title: "Recherche Ouverte & Modèles Scientifiques (2023)",
        summary: "Accélération de la simulation, de la biologie computationnelle et des outils libres.",
        clarity: 1.0
      }
    ]
  },
  {
    id: 2,
    label: "ÉTAGE 2 · 2026–2046",
    badgeClass: "badge--future",
    spawn: { x: 21 * TILE, y: 7 * TILE },
    tiles: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    booths: [
      {
        id: "mesh-2034",
        x: 5 * TILE, y: 3 * TILE,
        year: "2034", era: "2026–2046", color: "#6366f1",
        title: "Réseaux Coopératifs Sobres (2034)",
        summary: "Souvenir fragile de 2034 : mutualisation locale de l'énergie et des communs numériques.",
        clarity: 0.65
      },
      {
        id: "bio-2044",
        x: 16 * TILE, y: 9 * TILE,
        year: "2044", era: "2026–2046", color: "#6366f1",
        title: "Matériaux Vivants & Réparables (2044)",
        summary: "Souvenir instable de 2046 : surfaces et structures capables de s'auto-réparer.",
        clarity: 0.35
      }
    ]
  }
];

let currentFloorIdx = 0;
let stairCooldown = 0;
let activeBooth = null;

const transition = {
  active: false,
  tick: 0,
  fadeInEnd: 8,
  holdEnd: 84,
  duration: 100,
  dir: "up",
  fromFloorLabel: "",
  targetFloorIdx: 0,
  targetCoords: null,
  ejectVel: { x: 0, y: 0 },
  appliedSwap: false
};

const player = {
  x: FLOORS[0].spawn.x,
  y: FLOORS[0].spawn.y,
  vx: 0,
  vy: 0,
  size: 20,
  maxSpeed: 3.6,
  accel: 0.65,
  friction: 0.80,
  stepFrame: 0
};

const pressed = {};
let pulseTimer = 0;
let pulseDir = { x: 0, y: 0 };

function currentFloor() {
  return FLOORS[currentFloorIdx];
}

function syncFloorBadge() {
  const badge = document.getElementById("room-badge");
  if (!badge) return;
  const fl = currentFloor();
  badge.textContent = fl.label;
  badge.className = `badge ${fl.badgeClass}`;
}

setInterval(() => {
  const futureFloor = FLOORS[2];
  futureFloor.booths.forEach((b) => {
    b.clarity = Math.max(0.15, b.clarity - 0.02);
  });
  if (activeBooth && activeBooth.era === "2026–2046" && typeof syncExhibitUI === "function") {
    syncExhibitUI(activeBooth);
  }
}, 2000);

function getTileAt(px, py, floorObj = currentFloor()) {
  const col = Math.floor(px / TILE);
  const row = Math.floor(py / TILE);
  const grid = floorObj.tiles;
  if (row < 0 || row >= grid.length || col < 0 || col >= grid[0].length) return 1;
  return grid[row][col];
}

function isSolid(px, py, floorObj = currentFloor()) {
  return getTileAt(px, py, floorObj) === 1;
}

function collides(nx, ny, floorObj = currentFloor()) {
  const pad = 2;
  return (
    isSolid(nx + pad, ny + pad, floorObj) ||
    isSolid(nx + player.size - pad, ny + pad, floorObj) ||
    isSolid(nx + pad, ny + player.size - pad, floorObj) ||
    isSolid(nx + player.size - pad, ny + player.size - pad, floorObj)
  );
}

// Trouve une position éjectée hors de la case escalier cible pour éviter la boucle infinie
function findEjectedSpawn(targetFloor, tileCode) {
  let stairCol = -1;
  let stairRow = -1;
  for (let r = 0; r < targetFloor.tiles.length; r++) {
    for (let c = 0; c < targetFloor.tiles[r].length; c++) {
      if (targetFloor.tiles[r][c] === tileCode) {
        stairRow = r;
        stairCol = c;
        break;
      }
    }
    if (stairRow !== -1) break;
  }

  if (stairRow === -1) {
    return { x: targetFloor.spawn.x, y: targetFloor.spawn.y, vx: 0, vy: 0 };
  }

  const baseX = stairCol * TILE + (TILE - player.size) / 2;
  const baseY = stairRow * TILE + (TILE - player.size) / 2;

  // Candidats d'éjection hors de la tuile escalier (droite, bas, gauche, haut)
  const candidates = [
    { dx: TILE * 1.25, dy: 0, vx: 2.2, vy: 0 },
    { dx: 0, dy: TILE * 1.25, vx: 0, vy: 2.2 },
    { dx: -TILE * 1.25, dy: 0, vx: -2.2, vy: 0 },
    { dx: 0, dy: -TILE * 1.25, vx: 0, vy: -2.2 }
  ];

  for (const cand of candidates) {
    const tx = baseX + cand.dx;
    const ty = baseY + cand.dy;
    const tileCenter = getTileAt(tx + player.size / 2, ty + player.size / 2, targetFloor);
    if (!collides(tx, ty, targetFloor) && tileCenter !== 3 && tileCenter !== 4) {
      return { x: tx, y: ty, vx: cand.vx, vy: cand.vy };
    }
  }

  return { x: baseX, y: baseY, vx: 0, vy: 0 };
}

function startFloorTransition(dir, nextIdx, arrivalTileCode) {
  if (transition.active) return;
  const targetFloor = FLOORS[nextIdx];
  const dest = findEjectedSpawn(targetFloor, arrivalTileCode);

  transition.active = true;
  transition.tick = 0;
  transition.dir = dir;
  transition.fromFloorLabel = currentFloor().label;
  transition.targetFloorIdx = nextIdx;
  transition.targetCoords = dest;
  transition.ejectVel = { x: dest.vx, y: dest.vy };
  transition.appliedSwap = false;

  player.vx = 0;
  player.vy = 0;
  activeBooth = null;
}

function checkStairs() {
  if (transition.active || stairCooldown > 0) {
    if (stairCooldown > 0) stairCooldown -= 1;
    return;
  }

  const cx = player.x + player.size / 2;
  const cy = player.y + player.size / 2;
  const tile = getTileAt(cx, cy);

  if (tile === 3 && currentFloorIdx < FLOORS.length - 1) {
    startFloorTransition("up", currentFloorIdx + 1, 4);
  } else if (tile === 4 && currentFloorIdx > 0) {
    startFloorTransition("down", currentFloorIdx - 1, 3);
  }
}

function updateTransition() {
  if (!transition.active) return;
  transition.tick += 1;

  // On bascule d'étage et on éjecte dès le début de la phase de pause
  if (!transition.appliedSwap && transition.tick >= transition.fadeInEnd) {
    transition.appliedSwap = true;
    currentFloorIdx = transition.targetFloorIdx;
    player.x = transition.targetCoords.x;
    player.y = transition.targetCoords.y;
    player.vx = transition.ejectVel.x;
    player.vy = transition.ejectVel.y;
    stairCooldown = 50;
    syncFloorBadge();
  }

  if (transition.tick >= transition.duration) {
    transition.active = false;
  }
}

function splitFloorLabel(label) {
  if (!label) return ["ÉTAGE", ""];
  const parts = label.split("·").map((s) => s.trim());
  if (parts.length >= 2) {
    return [parts[0], parts.slice(1).join(" · ").replace(/–/g, " - ")];
  }
  return [label, ""];
}

function drawFloorBox(x, y, w, h, lines, borderColor, isActive) {
  ctx.save();
  ctx.fillStyle = isActive ? "#172033" : "#0e131d";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = isActive ? 2.5 : 1.5;
  ctx.strokeRect(x, y, w, h);

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 12px monospace";
  ctx.fillText(lines[0] || "", x + w / 2, y + 22);

  if (lines[1]) {
    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px monospace";
    ctx.fillText(lines[1], x + w / 2, y + 40);
  }
  ctx.restore();
}

function drawTransitionOverlay() {
  if (!transition.active) return;

  const isPaused = transition.tick >= transition.fadeInEnd && transition.tick <= transition.holdEnd;

  let intensity;
  if (transition.tick < transition.fadeInEnd) {
    intensity = transition.tick / transition.fadeInEnd;
  } else if (isPaused) {
    intensity = 1;
  } else {
    const outSpan = transition.duration - transition.holdEnd;
    intensity = Math.max(0, 1 - (transition.tick - transition.holdEnd) / outSpan);
  }

  const targetFloor = FLOORS[transition.targetFloorIdx];
  const boxW = 540;
  const boxH = 152;
  const boxX = (canvas.width - boxW) / 2;
  const boxY = (canvas.height - boxH) / 2;

  ctx.save();
  ctx.fillStyle = `rgba(6, 9, 15, ${intensity * 0.95})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (intensity > 0.2) {
    ctx.globalAlpha = intensity;

    ctx.fillStyle = "#111622";
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = isPaused ? "#eab308" : (transition.dir === "up" ? "#38bdf8" : "#f59e0b");
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    // Titre en haut
    ctx.textAlign = "center";
    const isUp = transition.dir === "up";
    const modeLabel = isUp ? "MONTÉE D'ÉTAGE" : "DESCENTE D'ÉTAGE";
    ctx.fillStyle = isUp ? "#7dd3fc" : "#fcd34d";
    ctx.font = "bold 13px monospace";
    ctx.fillText(modeLabel, canvas.width / 2, boxY + 22);

    // Cases Départ (gauche) et Arrivée (droite)
    const cardW = 165;
    const cardH = 52;
    const cardY = boxY + 34;
    const leftCardX = boxX + 22;
    const rightCardX = boxX + boxW - cardW - 22;

    const fromLines = splitFloorLabel(transition.fromFloorLabel || "ÉTAGE 0 · 2006–2016");
    const toLines = splitFloorLabel(targetFloor.label);

    const accent = isUp ? "#38bdf8" : "#f59e0b";
    drawFloorBox(leftCardX, cardY, cardW, cardH, fromLines, isUp ? "#334155" : accent, !isUp);
    drawFloorBox(rightCardX, cardY, cardW, cardH, toLines, isUp ? accent : "#334155", isUp);

    // Flèche entre les deux cases : la base reste fixe, le corps s'allonge et atteint le bout avant la fin
    const trackStartX = leftCardX + cardW + 14;
    const trackEndX = rightCardX - 14;
    const trackW = Math.max(20, trackEndX - trackStartX);
    const arrowY = cardY + cardH / 2;

    // On fait arriver la flèche au bout à 82% de la durée totale (donc bien visible avant le fade-out)
    const arrowEndTick = Math.max(1, Math.floor(transition.duration * 0.82));
    const arrowProgress = Math.max(0, Math.min(1, transition.tick / arrowEndTick));

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(trackStartX, arrowY);
    ctx.lineTo(trackEndX, arrowY);
    ctx.stroke();

    const baseX = isUp ? trackStartX : trackEndX;
    const headX = isUp
      ? trackStartX + arrowProgress * trackW
      : trackEndX - arrowProgress * trackW;

    const arrowColor = isUp ? "#38bdf8" : "#f59e0b";
    const tipDir = isUp ? 1 : -1;
    const headLen = 15;
    const headHalfH = 9;

    // On arrête le corps juste sous la pointe pour qu'il ne la traverse pas
    const bodyEndX = Math.abs(headX - baseX) > headLen * 0.6
      ? headX - tipDir * (headLen * 0.65)
      : headX;

    ctx.strokeStyle = arrowColor;
    ctx.fillStyle = arrowColor;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (Math.abs(bodyEndX - baseX) > 2) {
      ctx.beginPath();
      ctx.moveTo(baseX, arrowY);
      ctx.lineTo(bodyEndX, arrowY);
      ctx.stroke();
    }

    // Grosse tête de flèche bien nette
    ctx.beginPath();
    ctx.moveTo(headX, arrowY);
    ctx.lineTo(headX - tipDir * headLen, arrowY - headHalfH);
    ctx.lineTo(headX - tipDir * headLen, arrowY + headHalfH);
    ctx.closePath();
    ctx.fill();
    // Légende en bas
    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px monospace";
    ctx.fillText(
      isUp ? "DÉPART  ←  CORPS EN EXTENSION  →  ARRIVÉE" : "ARRIVÉE  ←  CORPS EN EXTENSION  →  DÉPART",
      canvas.width / 2,
      boxY + 124
    );
  }
  ctx.restore();
}

function drawPlayer() {
  const x = Math.round(player.x);
  const y = Math.round(player.y);
  const bob = Math.sin(player.stepFrame * 0.35) * 1.5;

  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillRect(x + 2, y + player.size - 2, player.size - 4, 4);

  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(x + 4, y + 8 + bob, 12, 10);
  ctx.fillStyle = "#fde68a";
  ctx.fillRect(x + 5, y + 1 + bob, 10, 8);
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(x + 7, y + 4 + bob, 2, 2);
  ctx.fillRect(x + 11, y + 4 + bob, 2, 2);
}

function renderCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const fl = currentFloor();

  for (let r = 0; r < fl.tiles.length; r++) {
    for (let c = 0; c < fl.tiles[r].length; c++) {
      const cell = fl.tiles[r][c];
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
      } else if (cell === 3 || cell === 4) {
        ctx.fillStyle = cell === 3 ? "#1e3a5f" : "#3b2f1b";
        ctx.fillRect(tx, ty, TILE, TILE);
        ctx.strokeStyle = cell === 3 ? "#60a5fa" : "#f59e0b";
        ctx.strokeRect(tx + 2, ty + 2, TILE - 4, TILE - 4);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11px monospace";
        ctx.textAlign = "center";
        ctx.fillText(cell === 3 ? "▲" : "▼", tx + TILE / 2, ty + 20);
      } else {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#131822" : "#151b26";
        ctx.fillRect(tx, ty, TILE, TILE);
      }
    }
  }

  fl.booths.forEach((b) => {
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
  drawTransitionOverlay();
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

document.getElementById("btn-random")?.addEventListener("click", () => {
  if (transition.active) return;
  const nextIdx = Math.floor(Math.random() * FLOORS.length);
  const fl = FLOORS[nextIdx];
  const booth = fl.booths[Math.floor(Math.random() * fl.booths.length)];
  currentFloorIdx = nextIdx;
  player.x = booth ? booth.x : fl.spawn.x;
  player.y = booth ? booth.y + TILE : fl.spawn.y;
  player.vx = 0;
  player.vy = 0;
  stairCooldown = 25;
  activeBooth = null;
  syncFloorBadge();
});

setInterval(() => {
  updateTransition();

  if (!transition.active) {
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

    checkStairs();

    const near = currentFloor().booths.find((b) => Math.hypot(player.x - b.x, player.y - b.y) < 42);
    if (near && near !== activeBooth) {
      activeBooth = near;
      if (typeof syncExhibitUI === "function") syncExhibitUI(near);
    }
  }

  renderCanvas();
}, 16);

syncFloorBadge();
renderCanvas();