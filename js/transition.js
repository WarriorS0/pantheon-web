const transition = {
  active: false,
  tick: 0,
  fadeInEnd: 10,
  holdEnd: 118,
  duration: 140,
  dir: "up",
  fromFloorLabel: "",
  targetFloorIdx: 0,
  targetCoords: null,
  ejectVel: { x: 0, y: 0 },
  appliedSwap: false
};

let coffeeProgress = 0;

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

function splitFloorLabel(label) {
  if (!label) return ["ÉTAGE", ""];
  const parts = label.split("·").map((s) => s.trim());
  if (parts.length >= 2) {
    return [parts[0], parts.slice(1).join(" · ").replace(/–/g, " - ")];
  }
  return [label, ""];
}

function startFloorTransition(dir, nextIdx, arrivalTileCode) {
  if (transition.active) return;
  const targetFloor = FLOORS[nextIdx];
  const dest = findEjectedSpawn(targetFloor, arrivalTileCode);

  if (typeof pickTransitionCoffee === "function") {
    pickTransitionCoffee();
  }
  coffeeProgress = 0;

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

function updateTransition() {
  if (!transition.active) return;
  transition.tick += 1;

  const span = Math.max(1, transition.holdEnd - transition.fadeInEnd);
  if (transition.tick < transition.fadeInEnd) {
    coffeeProgress = 0;
  } else if (transition.tick <= transition.holdEnd) {
    coffeeProgress = Math.max(0, Math.min(1, (transition.tick - transition.fadeInEnd) / span));
  } else {
    coffeeProgress = 1;
  }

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
    transition.tick = 0;
    coffeeProgress = 0;
  }
}

function drawFloorBox(c, x, y, w, h, lines, borderColor, isActive) {
  c.save();
  c.fillStyle = isActive ? "#172033" : "#0e131d";
  c.fillRect(x, y, w, h);
  c.strokeStyle = borderColor;
  c.lineWidth = isActive ? 3 : 2;
  c.strokeRect(x, y, w, h);

  c.textAlign = "center";
  c.fillStyle = "#ffffff";
  c.font = "bold 16px monospace";
  c.fillText(lines[0] || "", x + w / 2, y + h * 0.42);

  if (lines[1]) {
    c.fillStyle = "#94a3b8";
    c.font = "14px monospace";
    c.fillText(lines[1], x + w / 2, y + h * 0.75);
  }
  c.restore();
}

function drawTransitionOverlay(c, targetCanvas) {
  if (!transition.active) return;

  let intensity;
  if (transition.tick < transition.fadeInEnd) {
    intensity = transition.tick / transition.fadeInEnd;
  } else if (transition.tick <= transition.holdEnd) {
    intensity = 1;
  } else {
    const outSpan = Math.max(1, transition.duration - transition.holdEnd);
    intensity = Math.max(0, 1 - (transition.tick - transition.holdEnd) / outSpan);
  }

  if (intensity <= 0.005) return;

  const isPaused = transition.tick >= transition.fadeInEnd && transition.tick <= transition.holdEnd;
  const targetFloor = FLOORS[transition.targetFloorIdx];
  const isUp = transition.dir === "up";
  const accent = isUp ? "#38bdf8" : "#f59e0b";

  const coffeeW = 280;
  const gap = 56;
  const boxW = 390;
  const boxH = 460;
  const totalW = coffeeW + gap + boxW;

  const startX = Math.round((targetCanvas.width - totalW) / 2);
  const boxY = Math.round((targetCanvas.height - boxH) / 2);
  const boxX = startX + coffeeW + gap;
  const boxCenterX = boxX + boxW / 2;

  c.save();
  c.fillStyle = `rgba(6, 9, 15, ${(intensity * 0.95).toFixed(3)})`;
  c.fillRect(0, 0, targetCanvas.width, targetCanvas.height);

  if (intensity > 0.15) {
    c.globalAlpha = intensity;

    if (typeof drawCoffeeMachineCanvas === "function") {
      drawCoffeeMachineCanvas(c, startX, boxY, coffeeW, boxH, coffeeProgress, transition.tick);
    }

    c.fillStyle = "#111622";
    c.fillRect(boxX, boxY, boxW, boxH);
    c.strokeStyle = isPaused ? "#eab308" : accent;
    c.lineWidth = 2.5;
    c.strokeRect(boxX, boxY, boxW, boxH);

    c.textAlign = "center";
    c.fillStyle = isUp ? "#7dd3fc" : "#fcd34d";
    c.font = "bold 18px monospace";
    c.fillText(isUp ? "MONTÉE D'ÉTAGE" : "DESCENTE D'ÉTAGE", boxCenterX, boxY + 34);

    const cardW = 260;
    const cardH = 72;
    const cardX = boxX + (boxW - cardW) / 2;
    const topCardY = boxY + 56;
    const bottomCardY = boxY + boxH - cardH - 28;

    const fromLines = splitFloorLabel(transition.fromFloorLabel || "ÉTAGE 0 · 2006–2016");
    const toLines = splitFloorLabel(targetFloor.label);

    const upperLines = isUp ? toLines : fromLines;
    const lowerLines = isUp ? fromLines : toLines;

    drawFloorBox(c, cardX, topCardY, cardW, cardH, upperLines, isUp ? accent : "#334155", isUp);
    drawFloorBox(c, cardX, bottomCardY, cardW, cardH, lowerLines, isUp ? "#334155" : accent, !isUp);

    const trackTopY = topCardY + cardH + 22;
    const trackBottomY = bottomCardY - 22;
    const trackH = Math.max(30, trackBottomY - trackTopY);
    const arrowX = boxCenterX;

    const arrowEndTick = Math.max(1, Math.floor(transition.holdEnd * 0.92));
    const arrowProgress = Math.max(0, Math.min(1, (transition.tick - transition.fadeInEnd) / (arrowEndTick - transition.fadeInEnd)));

    c.strokeStyle = "#1e293b";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(arrowX, trackTopY);
    c.lineTo(arrowX, trackBottomY);
    c.stroke();

    const baseY = isUp ? trackBottomY : trackTopY;
    const headY = isUp
      ? trackBottomY - arrowProgress * trackH
      : trackTopY + arrowProgress * trackH;

    const tipDir = isUp ? -1 : 1;
    const headLen = 22;
    const headHalfW = 14;

    const bodyEndY = Math.abs(headY - baseY) > headLen * 0.6
      ? headY - tipDir * (headLen * 0.65)
      : headY;

    c.strokeStyle = accent;
    c.fillStyle = accent;
    c.lineWidth = 6;
    c.lineCap = "round";
    c.lineJoin = "round";

    if (Math.abs(bodyEndY - baseY) > 2) {
      c.beginPath();
      c.moveTo(arrowX, baseY);
      c.lineTo(arrowX, bodyEndY);
      c.stroke();
    }

    c.beginPath();
    c.moveTo(arrowX, headY);
    c.lineTo(arrowX - headHalfW, headY - tipDir * headLen);
    c.lineTo(arrowX + headHalfW, headY - tipDir * headLen);
    c.closePath();
    c.fill();
  }

  c.restore();
}