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
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,2,2,1,1,1,1,1,1,1,1,2,2,1,1,1,1,1,1,1,1,2,2,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,3,1],
      [1,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    booths: [
      {
        id: "open-2006",
        x: 4 * TILE, y: 13 * TILE,
        year: "2006", era: "2006–2016", color: "#10b981",
        title: "Savoirs Ouverts & Web Collaboratif (2006)",
        summary: "Montée en puissance des encyclopédies libres et des ressources éducatives ouvertes.",
        clarity: 1.0
      },
      {
        id: "mobile-2012",
        x: 22 * TILE, y: 4 * TILE,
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
    spawn: { x: 32 * TILE, y: 9 * TILE },
    tiles: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    booths: [
      {
        id: "solar-2020",
        x: 6 * TILE, y: 4 * TILE,
        year: "2020", era: "2016–2026", color: "#10b981",
        title: "Chute des Coûts Solaires & Stockage (2020)",
        summary: "Le solaire et les batteries deviennent compétitifs et transforment les réseaux.",
        clarity: 1.0
      },
      {
        id: "bio-2023",
        x: 24 * TILE, y: 14 * TILE,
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
    spawn: { x: 32 * TILE, y: 9 * TILE },
    tiles: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    booths: [
      {
        id: "mesh-2034",
        x: 7 * TILE, y: 4 * TILE,
        year: "2034", era: "2026–2046", color: "#6366f1",
        title: "Réseaux Coopératifs Sobres (2034)",
        summary: "Souvenir fragile de 2034 : mutualisation locale de l'énergie et des communs numériques.",
        clarity: 0.65
      },
      {
        id: "bio-2044",
        x: 25 * TILE, y: 13 * TILE,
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

// --- LE GACHA ---
const gacha = {
  id: "gacha-01",
  name: "Gacha",
  floorId: 0,
  x: 10 * TILE,
  y: 12 * TILE,
  active: false,
  lastResponse: null
};
let isNearGacha = false;
let gachaMessage = "";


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

function readSessionIdFromCookie() {
  const target = "tcg_session_id=";
  for (const part of document.cookie.split("; ")) {
    if (part.startsWith(target)) {
      const val = decodeURIComponent(part.slice(target.length));
      return val !== "" ? val : null;
    }
  }
  return null;
}

async function interactWithGacha() {
  if (currentFloor().id !== gacha.floorId || !isNearGacha) return;

  gacha.active = !gacha.active;
  gachaMessage = gacha.active ? "Gacha activé..." : "Gacha désactivé.";

  try {
    let sessionId =
      (typeof window.getSessionId === "function" ? window.getSessionId() : null) ??
      readSessionIdFromCookie();

    // Optionnel : crée automatiquement une session si le cookie n'existe pas encore
    if (!sessionId && typeof window.createAndStoreSessionId === "function") {
      sessionId = await window.createAndStoreSessionId();
    }

    if (!sessionId) {
      gachaMessage = "Aucune session trouvée.";
      return;
    }
    const period = encodeURIComponent(gacha.floorId);
    const res = await fetch(`./api/v1/tcg/draw?sessionId=${encodeURIComponent(sessionId)}&period=${period}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    gacha.lastResponse = data;
    gachaMessage = `Carte tirée : ${data.name ?? JSON.stringify(data)}`;
    console.log(gachaMessage);
  } catch (err) {
    console.error("Erreur backend sur gacha :", err);
    gachaMessage = `Gacha (${gacha.active ? "ON" : "OFF"}) · Hors ligne`;
  }
}

function drawGacha() {
  if (currentFloor().id !== gacha.floorId) return;

  const bx = gacha.x;
  const by = gacha.y;

  // Halo si le joueur est proche
  if (isNearGacha) {
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2;
    ctx.strokeRect(bx - 3, by - 3, TILE + 6, TILE + 6);
  }

  // Corps du gacha
  ctx.fillStyle = gacha.active ? "#f59e0b" : "#8b5cf6";
  ctx.fillRect(bx + 4, by + 4, TILE - 8, TILE - 8);
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(bx + 10, by + 10, TILE - 20, 8);

  // Label au-dessus
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 10px monospace";
  ctx.textAlign = "center";
  ctx.fillText(isNearGacha ? "[E] Gacha" : "Gacha", bx + TILE / 2, by - 5);

  // Message d'état si présent
  if (gachaMessage && isNearGacha) {
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 11px monospace";
    ctx.fillText(gachaMessage, bx + TILE / 2, by + TILE + 14);
  }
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
        const hasFloorBelow = r + 1 < fl.tiles.length && fl.tiles[r + 1][c] !== 1;
        ctx.fillStyle = "#242e40";
        ctx.fillRect(tx, ty, TILE, TILE);

        // Bordure supérieure subtile pour le relief
        ctx.fillStyle = "#334158";
        ctx.fillRect(tx, ty, TILE, 2);

        // Plinthe / ombre uniquement face au sol (pas de trait sur les murs empilés)
        if (hasFloorBelow) {
          ctx.fillStyle = "#141a24";
          ctx.fillRect(tx, ty + TILE - 5, TILE, 5);
        }
      } else if (cell === 2) {
        ctx.fillStyle = "#261b29";
        ctx.fillRect(tx, ty, TILE, TILE);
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
        ctx.fillStyle = (r + c) % 2 === 0 ? "#121720" : "#151b26";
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
  drawGacha();
  drawPlayer();
  drawTransitionOverlay(ctx, canvas);
}

window.addEventListener("keydown", async (e) => {
  const k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", "z", "q", "s", "d", "w", "a"].includes(k)) {
    e.preventDefault();
    pressed[k] = true;
  }
  else if (k === "e" && !e.repeat) {
    e.preventDefault();
    await interactWithGacha();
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

    isNearGacha =
      currentFloor().id === gacha.floorId &&
      Math.hypot(player.x - gacha.x, player.y - gacha.y) < 42;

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