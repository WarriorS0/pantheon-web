const canvas = document.getElementById("museum-canvas");
const ctx = canvas.getContext("2d");

const TILE = 32;
const CARDS_API_URL = "/api/v1/tcg/card";

// Légende ASCII :
// ' ' = vide / transparent (-1)
// '.' = sol (0)
// '#' = mur (1)
// '=' = couloir / tapis (2)
// '^' = escalier monter (3)
// 'v' = escalier descendre (4)
// '*' = borne / carte à aller voir (5 -> convertie en sol 0 après placement)
function parseAsciiFloor(rows) {
  const map = {
    " ": -1,
    ".": 0,
    "#": 1,
    "=": 2,
    "^": 3,
    "v": 4,
    "*": 5
  };

  return rows.map((line) =>
    line.split("").map((ch) => (map[ch] !== undefined ? map[ch] : -1))
  );
}

const FLOORS = [
  {
    id: 0,
    label: "ÉTAGE 0 · 2006–2016",
    badgeClass: "badge--past",
    spawn: { x: 17 * TILE, y: 20 * TILE },
    tiles: parseAsciiFloor([
      "#######     ########################",
      "#.#^#.#     #......................#",
      "#.....#######......*.........*.....#",
      "#.....=======......................#",
      "#.....=======...........*..........#",
      "#..*..#######......................#",
      "#.....#     #......*.........*.....#",
      "#######     #......................#",
      "            #=====##################",
      "            #=====#                 ",
      "#############=====##################",
      "#......................#...........#",
      "#...*.....*............#.....*.....#",
      "#......................#...........#",
      "#......................#...........#",
      "#...*.....*............#####===#####",
      "#..................................#",
      "#..................................#",
      "#...*.....*....#====#.......*......#",
      "#..............#====#..............#",
      "################====################"
    ]),
    booths: []
  },
  {
    id: 1,
    label: "ÉTAGE 1 · 2016–2026",
    badgeClass: "badge--past",
    spawn: { x: 32 * TILE, y: 9 * TILE },
    tiles: parseAsciiFloor([
      "####### ############################",
      "#.#v#.# #..........................#",
      "#.....# #.....*............*.......#",
      "#.....# #.............*............#",
      "#.....# #........*............*....#",
      "#.....# #..........................#",
      "#..*..# #...##############===#######",
      "#.....# #...#            #===#      ",
      "#.....# #...#            #===#      ",
      "#.....# #...#            #===#      ",
      "#.....# #...#            #===#      ",
      "#.....# #...######## #####===#######",
      "#..*..# #..........# #.............#",
      "#.....# #..........# #.............#",
      "#.....# #.....*....# #.............#",
      "#.....###..........# #..*.......*..#",
      "#.....===..........# #.............#",
      "#.....===....*.....# #.............#",
      "#..*..###..........# #.............#",
      "#.....# #..........# #.....#^#.....#",
      "####### ############ ###############"
    ]),
    booths: []
  },
  {
    id: 2,
    label: "ÉTAGE 2 · 2026–2046",
    badgeClass: "badge--future",
    spawn: { x: 32 * TILE, y: 9 * TILE },
    tiles: parseAsciiFloor([
      "########             ###############",
      "#......#             #.............#",
      "#..*...###############......*......#",
      "#......===============.............#",
      "#......###############..*.......*..#",
      "#==#####             #.............#",
      "#==#         ##############===######",
      "#==# #########............#===#     ",
      "#==# #========..*......*..#===#     ",
      "#==# #=#######............#===#     ",
      "#==# #=#     #######===####===####  ",
      "#==# #=#           #===#.........#  ",
      "#==# #=########### #===#......*..#  ",
      "#==# #...........# #===#.........#  ",
      "#==# #..*......*.# #===#..*......#  ",
      "#==# #...........# #===#.........#  ",
      "#==#################===###=====###  ",
      "#........................#=====#    ",
      "#.....*.........*........#=====#    ",
      "#........................#=#v#=#    ",
      "################################    "
    ]),
    booths: []
  }
];

function extractCardsPayload(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.card_list)) return payload.card_list;
  if (Array.isArray(payload?.cards)) return payload.cards;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function buildBoothsForFloor(floorObj, cards) {
  const spots = [];
  for (let r = 0; r < floorObj.tiles.length; r++) {
    for (let c = 0; c < floorObj.tiles[r].length; c++) {
      if (floorObj.tiles[r][c] === 5) {
        floorObj.tiles[r][c] = 0;
        spots.push({ x: c * TILE, y: r * TILE });
      }
    }
  }

  return spots.map((pos, idx) => {
    const card = cards.length > 0 ? cards[idx % cards.length] : null;
    const isFuture = floorObj.id === 2;
    return {
      id: card ? `card-${card.id}-${idx}` : `booth-${floorObj.id}-${idx}`,
      x: pos.x,
      y: pos.y,
      year: card ? card.name : `OBJ ${idx + 1}`,
      era: isFuture ? "2026–2046" : "2006–2026",
      color: card?.exclusive ? "#eab308" : (isFuture ? "#6366f1" : "#10b981"),
      title: card ? card.name : "Objet du musée",
      summary: card ? card.description : "",
      card,
      clarity: isFuture ? 0.65 : 1.0
    };
  });
}

function populateBoothsFromCards(cards) {
  FLOORS.forEach((fl) => {
    const targetPeriod = fl.id + 1;
    const inPeriod = cards.filter((c) => Number(c.period) === targetPeriod);
    const others = cards.filter((c) => Number(c.period) !== targetPeriod);
    const pool = [...inPeriod, ...others];
    fl.booths = buildBoothsForFloor(fl, pool);
  });
}

async function loadMuseumCards() {
  try {
    const res = await fetch(CARDS_API_URL, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const cards = extractCardsPayload(data);
    populateBoothsFromCards(cards);
  } catch (err) {
    console.warn("Erreur fetch cartes musée :", err);
    populateBoothsFromCards([]);
  }
}

let currentFloorIdx = 0;
let stairCooldown = 0;
let activeBooth = null;

// --- LE GACHA ---
const gacha = {
  id: "gacha-01",
  name: "Gacha",
  x: 20 * TILE,
  y: 12 * TILE,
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
  if (row < 0 || row >= grid.length || col < 0 || col >= grid[0].length) return -1;
  return grid[row][col];
}

function isSolid(px, py, floorObj = currentFloor()) {
  const t = getTileAt(px, py, floorObj);
  return t === 1 || t === -1;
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

const TCG_API_BASE = "http://canalstream.ddns.net:8081/api/v1/tcg";

async function interactWithGacha() {
  if (!isNearGacha || tokens===0) return;

  try {
    const sessionId = getSessionId();
    if (!sessionId) {
      gachaMessage = "Aucune session active.";
      console.log(gachaMessage);
      return;
    }
    const period = encodeURIComponent(currentFloorIdx+1);
    const res = await fetch(`${TCG_API_BASE}/draw?sessionId=${encodeURIComponent(sessionId)}&period=${period}`);

    if (res.status === 403) {
      let detail = "";
      try {
        const errBody = await res.json();
        detail = errBody.message ?? errBody.error ?? "";
      } catch (_) {
        // Réponse 403 non-JSON : on ignore et on garde le message par défaut
      }
      gachaMessage = detail
        ? `Tirage refusé : Pas assez de token.`
        : "Tirage refusé (403) : Pas assez de token.";
      console.warn(gachaMessage);
      return;
    }

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    gacha.lastResponse = data;
    tokens-=1;
    if (tokenCount) tokenCount.textContent = String(tokens);
    gachaMessage = `Carte tirée : ${data.name ?? JSON.stringify(data)}`;
    console.log(gachaMessage);
  } catch (err) {
    console.error("Erreur backend sur gacha :", err);
  }
}

function drawGacha() {

  const bx = gacha.x;
  const by = gacha.y;

  // Halo si le joueur est proche
  if (isNearGacha) {
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2;
    ctx.strokeRect(bx - 3, by - 3, TILE + 6, TILE + 6);
  }

  // Corps du gacha
  ctx.fillStyle = "#8b5cf6";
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

  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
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
  const modalOpen = Boolean(window.cardInspector?.isOpen());

  for (let r = 0; r < fl.tiles.length; r++) {
    for (let c = 0; c < fl.tiles[r].length; c++) {
      const cell = fl.tiles[r][c];
      if (cell === -1) continue;

      const tx = c * TILE;
      const ty = r * TILE;

      if (cell === 1) {
        const hasWallAbove = r > 0 && fl.tiles[r - 1][c] === 1;
        const hasFloorBelow =
          r + 1 < fl.tiles.length &&
          fl.tiles[r + 1][c] !== 1 &&
          fl.tiles[r + 1][c] !== -1;
        ctx.fillStyle = "#242e40";
        ctx.fillRect(tx, ty, TILE, TILE);
        if (!hasWallAbove) {
          ctx.fillStyle = "#334158";
          ctx.fillRect(tx, ty, TILE, 2);
        }
        if (hasFloorBelow) {
          ctx.fillStyle = "#141a24";
          ctx.fillRect(tx, ty + TILE - 5, TILE, 5);
        }
      } else if (cell === 2) {
        ctx.fillStyle = "#261b29";
        ctx.fillRect(tx, ty, TILE, TILE);
      } else if (cell === 3 || cell === 4) {
        ctx.fillStyle = cell === 3 ? "#1b2e46" : "#2d2418";
        ctx.fillRect(tx, ty, TILE, TILE);
        ctx.strokeStyle = cell === 3 ? "rgba(96, 165, 250, 0.55)" : "rgba(245, 158, 11, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(tx + 3, ty + 3, TILE - 6, TILE - 6);
        ctx.fillStyle = cell === 3 ? "#93c5fd" : "#fcd34d";
        ctx.font = "bold 11px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(cell === 3 ? "▲" : "▼", tx + TILE / 2, ty + TILE / 2 + 0.5);
        ctx.textBaseline = "alphabetic";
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

    if (isNear && !modalOpen) {
      ctx.fillStyle = "#fde047";
      ctx.font = "bold 9px monospace";
      ctx.fillText("[ESPACE]", b.x + TILE / 2, b.y - 16);
    }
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

  const modalOpen = Boolean(window.cardInspector?.isOpen());

  if (!transition.active && !modalOpen) {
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
      Math.hypot(player.x - gacha.x, player.y - gacha.y) < 42;

    const near = currentFloor().booths.find((b) => Math.hypot(player.x - b.x, player.y - b.y) < 42);
    if (near && near !== activeBooth) {
      activeBooth = near;
      if (typeof syncExhibitUI === "function") syncExhibitUI(near);
    } else if (!near && activeBooth) {
      activeBooth = null;
    }
  }

  renderCanvas();
}, 16);

syncFloorBadge();
loadMuseumCards();
renderCanvas();