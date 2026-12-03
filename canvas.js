const canvas = document.getElementById("museum-canvas");
const ctx = canvas.getContext("2d");

const player = {
  x: 90,
  y: 210,
  vx: 0,
  vy: 0,
  size: 24,
  maxSpeed: 5.5,
  accel: 0.75,
  friction: 0.84
};

const pressed = {};
let pulseTimer = 0;
let pulseDir = { x: 0, y: 0 };

function renderCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

  const booths = [
    { x: 260, y: 205, label: "2015", color: "#10b981" },
    { x: 520, y: 205, label: "2042", color: "#6366f1" }
  ];
  booths.forEach((b) => {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, b.y, 34, 34);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "13px sans-serif";
    ctx.fillText(b.label, b.x + 2, b.y - 8);
  });

  ctx.fillStyle = "#eab308";
  ctx.fillRect(player.x, player.y, player.size, player.size);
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
  } else {
    player.vx *= player.friction;
    player.vy *= player.friction;
    if (Math.abs(player.vx) < 0.05) player.vx = 0;
    if (Math.abs(player.vy) < 0.05) player.vy = 0;
  }

  player.x += player.vx;
  player.y += player.vy;

  const minX = 20;
  const maxX = canvas.width - player.size - 20;
  const minY = 20;
  const maxY = canvas.height - player.size - 20;

  if (player.x < minX) { player.x = minX; player.vx = 0; }
  if (player.x > maxX) { player.x = maxX; player.vx = 0; }
  if (player.y < minY) { player.y = minY; player.vy = 0; }
  if (player.y > maxY) { player.y = maxY; player.vy = 0; }

  renderCanvas();
}, 16);

renderCanvas();