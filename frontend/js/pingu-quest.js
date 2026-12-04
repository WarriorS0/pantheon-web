/*! pingu-quest.js - "Pingu is hungry": a fish hunt across the site, on top of pingu.js.
 *
 * Usage (after pingu.js), on every page of the hunt:
 *   <script src="js/pingu-quest.js" data-page="accueil" defer></script>
 * and on the page that shows the progress (and the secret link at the end):
 *   <p id="pingu-quest" aria-live="polite">Pingu is hungry...</p>
 *
 * - One fish per texture of the item atlas, spread over the pages listed in
 *   PAGES. Touching a fish collects it; a counter shows up above Pingu.
 * - Rusty cans hurt Pingu: he is pushed back and loses a fish, which goes back
 *   somewhere on the current page.
 * - Items only show (and only count) while the player controls Pingu.
 * - Once every fish is collected, a link to the secret page appears in the
 *   status element. Progress is kept in localStorage.
 * - Now and then a polar bear walks across the bottom of the screen while the
 *   player controls Pingu (decoration, no collision).
 * - Sounds, with a 3-state button: all on, jump and flap muted, all muted.
 *
 * Optional attributes on the script tag:
 *   data-page     page name in PAGES (decides which fish live here)
 *   data-cans     number of cans on the page (default 2)
 *   data-status   id of the status element (default "pingu-quest")
 *   data-secret   address of the secret page (default "famille-pingu.html")
 *   data-bear     bear picture (default "img/polar-bear.webp"), "none" to disable
 *   data-sounds   folder of the sounds (default "sounds/")
 */
(() => {
  "use strict";

  // 16x16 pixel art, one texture per cell: every fish, then the can (last).
  const ITEMS = {
    src: "data:image/png;base64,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",
    names: [
      "angelfish",
      "bass",
      "goldfish",
      "trout",
      "anchovy",
      "catfish",
      "clownfish",
      "crab",
      "pufferfish",
      "surgeonfish",
      "can",
    ],
  };
  const CELL = 16;
  const SCALE = 2;
  const SIZE = CELL * SCALE; // displayed size of an item, px
  const FISH = ITEMS.names.slice(0, -1);
  const CAN_INDEX = ITEMS.names.length - 1;
  const TOTAL = FISH.length;

  // Where the fish hide: [page, number of fish], in the order of FISH.
  const PAGES = [
    ["accueil", 3],
    ["jeu", 1],
    ["tutoriel", 3],
    ["collection", 3],
  ];

  const STORAGE_KEY = "pingu-quest";
  const SOUND_KEY = "pingu-sound";
  const INTERACTIVE =
    "a, button, summary, label, input, select, textarea, [role], [data-pingu-action]";
  const PICK_RADIUS = 30; // px between Pingu's body center and an item center
  const ITEM_GAP = 44; // px: min distance between two items
  const HURT_COOLDOWN = 1.5; // s of invulnerability after a can
  const KNOCKBACK_X = 380;
  const KNOCKBACK_Y = -480;
  const BEAR_KNOCKBACK_Y = -720; // high enough to fly over the bear
  const BUBBLE_TIME = 2.2; // s
  const MIN_LEDGE = 48; // px: narrower platforms get no item
  const MIN_TOP = 60; // px: nothing hides in the very top band of the page
  const SAFE_DISTANCE = 140; // px: no can spawns that close to Pingu
  const BEAR_DELAY = [35, 80]; // s of play between two bears (random in range)
  const BEAR_CROSSING = 11; // s to cross the screen
  const BEAR_HEIGHT = 130; // px
  const VOLUME = 0.5;

  const script = document.currentScript;
  const attr = (name, fallback) =>
    (script && script.getAttribute(name)) || fallback;
  const statusEl = document.getElementById(attr("data-status", "pingu-quest"));
  const secretUrl = attr("data-secret", "famille-pingu.html");
  const bearSrc = attr("data-bear", "img/polar-bear.webp");
  const soundBase = attr("data-sounds", "sounds/");
  const canCount = parseInt(attr("data-cans", "2"), 10) || 0;
  const reducedMotion = !!(
    window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  // The fish of this page (all of them when the page is not listed).
  const pageFish = (() => {
    const page = attr("data-page", "");
    let start = 0;
    for (const [name, count] of PAGES) {
      if (name === page) return FISH.slice(start, start + count);
      start += count;
    }
    return FISH.slice();
  })();

  const CSS = `
.pq-layer { position: absolute; left: 0; top: 0; width: 0; height: 0; z-index: 2147483646; pointer-events: none; }
.pq-layer[hidden] { display: none; }
.pq-item {
  position: absolute; left: 0; top: 0; width: ${SIZE}px; height: ${SIZE}px;
  background: url(${ITEMS.src}) 0 0 / ${SIZE * ITEMS.names.length}px ${SIZE}px no-repeat;
  image-rendering: pixelated;
  filter: drop-shadow(0 0 3px rgba(255, 255, 255, 0.6));
}
.pq-fish { animation: pq-bob 1.6s ease-in-out infinite; }
.pq-can { filter: drop-shadow(0 0 3px rgba(255, 70, 70, 0.75)); }
@keyframes pq-bob { 50% { translate: 0 -5px; } }
.pq-bubble {
  position: absolute; left: 0; top: 0; padding: 4px 10px; white-space: nowrap;
  font: 700 13px/1.3 system-ui, sans-serif; color: #0b0e14; background: #f8fafc;
  border: 2px solid #0b0e14; border-radius: 8px; box-shadow: 0 3px 0 rgba(0, 0, 0, 0.35);
}
.pq-bubble[hidden] { display: none; }
.pq-bubble.pq-bad { background: #fecaca; }
.pq-bear {
  position: fixed; left: 0; bottom: 0; height: ${BEAR_HEIGHT}px; width: auto;
  z-index: 2147483645; pointer-events: none; transform-origin: 50% 100%;
}
.pq-sound {
  position: fixed; left: max(1rem, env(safe-area-inset-left)); bottom: max(1rem, env(safe-area-inset-bottom));
  z-index: 40; display: grid; place-items: center; width: 3rem; height: 3rem; padding: 0;
  color: #17231c; background: #ffffff; border: 2px solid #17231c; border-radius: 10px;
  box-shadow: 4px 4px 0 #17231c; cursor: pointer;
}
.pq-sound:hover { transform: translate(-2px, -2px); box-shadow: 6px 6px 0 #17231c; }
.pq-sound:focus-visible { outline: 3px solid #6366f1; outline-offset: 3px; }
.pq-sound svg { width: 1.4rem; height: 1.4rem; }
@media (prefers-reduced-motion: reduce) { .pq-fish { animation: none; } }
`;

  // --- Sounds -------------------------------------------------------------------

  // 0: every sound, 1: jump and flap muted, 2: everything muted.
  const SOUND_STATES = [
    {
      label:
        "Sons de Pingu : tous activés. Cliquer pour couper le saut et le vol.",
      icon: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    },
    {
      label: "Sons de Pingu : saut et vol coupés. Cliquer pour tout couper.",
      icon: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>',
    },
    {
      label: "Sons de Pingu : tous coupés. Cliquer pour tout réactiver.",
      icon: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 6 6M22 9l-6 6"/>',
    },
  ];
  const MOVE_SOUNDS = { jump: 1, flap: 1 };
  const audio = {};
  let soundState = 0;
  try {
    soundState = Math.min(
      2,
      Math.max(0, parseInt(localStorage.getItem(SOUND_KEY), 10) || 0),
    );
  } catch {
    // Storage disabled: sounds on.
  }

  // Audio files are only downloaded the first time they play.
  function play(name) {
    if (soundState === 2 || (soundState === 1 && MOVE_SOUNDS[name])) return;
    let a = audio[name];
    if (!a) {
      a = audio[name] = new Audio(soundBase + name + ".mp3");
      a.volume = VOLUME;
    }
    a.currentTime = 0;
    const done = a.play();
    if (done) done.catch(() => {}); // autoplay blocked before any interaction
  }

  function makeSoundButton() {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pq-sound";
    // Pingu must not toggle the sound by bumping it, nor stand on it.
    button.setAttribute("data-pingu-action", "none");
    button.setAttribute("data-pingu", "ignore");
    const render = () => {
      const state = SOUND_STATES[soundState];
      button.title = state.label;
      button.setAttribute("aria-label", state.label);
      button.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" ' +
        'stroke-linecap="round" stroke-linejoin="round">' +
        state.icon +
        "</svg>";
    };
    button.addEventListener("click", () => {
      soundState = (soundState + 1) % SOUND_STATES.length;
      try {
        localStorage.setItem(SOUND_KEY, String(soundState));
      } catch {
        // Storage disabled: the choice lasts for this page.
      }
      render();
    });
    render();
    document.body.appendChild(button);
  }

  // --- Progress -------------------------------------------------------------------

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return new Set(
        Array.isArray(saved.collected)
          ? saved.collected.filter((n) => FISH.includes(n))
          : [],
      );
    } catch {
      return new Set();
    }
  }

  function save() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ collected: [...collected] }),
      );
    } catch {
      // Private browsing or storage disabled: progress lasts for this visit.
    }
  }

  const collected = load();
  const items = []; // { kind: "fish" | "can", name, el, anchor, frac, x, y }
  let layer = null,
    bubble = null,
    bubbleUntil = 0,
    lastHurt = -1e9,
    active = false;
  let candidates = [];

  function renderStatus() {
    if (!statusEl) return;
    if (collected.size >= TOTAL) {
      statusEl.textContent =
        "Pingu a retrouvé tous les poissons ! Mais pour qui étaient-ils ? ";
      const link = document.createElement("a");
      link.href = secretUrl;
      link.className = "btn-nav pingu-quest-secret";
      link.textContent = "Suivre Pingu →";
      statusEl.appendChild(link);
    } else {
      statusEl.textContent =
        "Pingu a faim. Trouvez les " +
        TOTAL +
        " poissons cachés dans le site ! (" +
        collected.size +
        "/" +
        TOTAL +
        ")";
    }
  }

  // --- Placement --------------------------------------------------------------------

  // Platforms that can hold an item: wide enough, not at the very top, not
  // fixed, not animated (an item would float while its platform moves) and
  // not inside a link or a button (jumping there would click it and leave
  // the page).
  function findCandidates() {
    return window.Pingu.platforms().filter((p) => {
      if (p.fixed || p.right - p.left < MIN_LEDGE || p.top < MIN_TOP)
        return false;
      if (p.el.closest(INTERACTIVE)) return false;
      for (let e = p.el; e && e !== document.body; e = e.parentElement) {
        if (getComputedStyle(e).animationName !== "none") return false;
      }
      return true;
    });
  }

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function anchorPosition(item) {
    const r = item.anchor.getBoundingClientRect();
    if (!item.anchor.isConnected || r.width === 0) return false;
    const width = r.width - SIZE;
    item.x = r.left + window.scrollX + SIZE / 2 + width * item.frac;
    item.y = r.top + window.scrollY - SIZE / 2 - 2;
    item.el.style.transform =
      "translate(" +
      Math.round(item.x - SIZE / 2) +
      "px," +
      Math.round(item.y - SIZE / 2) +
      "px)";
    return true;
  }

  function crowded(item) {
    for (const other of items) {
      if (
        other !== item &&
        other.anchor &&
        Math.hypot(other.x - item.x, other.y - item.y) < ITEM_GAP
      )
        return true;
    }
    return false;
  }

  // Put an item on a platform, away from the others and (for cans) from Pingu.
  function place(item, used) {
    const p = window.Pingu.position();
    const pool = shuffle(candidates.slice());
    pool.sort((a, b) => (used.has(a.el) ? 1 : 0) - (used.has(b.el) ? 1 : 0));
    for (const c of pool) {
      item.anchor = c.el;
      for (let attempt = 0; attempt < 6; attempt++) {
        item.frac = Math.random();
        if (!anchorPosition(item)) break;
        if (
          item.kind === "can" &&
          Math.hypot(item.x - p.x, item.y - p.y) < SAFE_DISTANCE
        )
          continue;
        if (crowded(item)) continue;
        used.add(c.el);
        return true;
      }
    }
    item.anchor = null;
    return false;
  }

  function makeItem(kind, name) {
    const el = document.createElement("div");
    const index = kind === "can" ? CAN_INDEX : ITEMS.names.indexOf(name);
    el.className = "pq-item " + (kind === "can" ? "pq-can" : "pq-fish");
    el.style.backgroundPosition = -index * SIZE + "px 0";
    el.style.animationDelay = -Math.random() * 1.6 + "s";
    layer.appendChild(el);
    const item = { kind, name, el, anchor: null, frac: 0, x: 0, y: 0 };
    items.push(item);
    return item;
  }

  function spawn(kind, name, used) {
    const item = makeItem(kind, name);
    if (!place(item, used)) {
      items.splice(items.indexOf(item), 1);
      item.el.remove();
    }
  }

  // --- Feedback -----------------------------------------------------------------------

  function say(text, bad) {
    bubble.textContent = text;
    bubble.className = "pq-bubble" + (bad ? " pq-bad" : "");
    bubble.hidden = false;
    bubbleUntil = performance.now() / 1000 + BUBBLE_TIME;
  }

  function moveBubble(p) {
    const w = bubble.offsetWidth;
    const bx = Math.max(
      4,
      Math.min(document.documentElement.clientWidth - w - 4, p.x - w / 2),
    );
    bubble.style.transform =
      "translate(" +
      Math.round(bx) +
      "px," +
      Math.round(p.y - p.height - 44) +
      "px)";
  }

  function pop(el) {
    if (reducedMotion || !el.animate) return el.remove();
    el.animate(
      [
        { transform: el.style.transform + " scale(1)", opacity: 1 },
        { transform: el.style.transform + " scale(1.8)", opacity: 0 },
      ],
      { duration: 250, easing: "ease-out" },
    ).onfinish = () => el.remove();
  }

  // --- Game rules -----------------------------------------------------------------------

  function collect(item) {
    items.splice(items.indexOf(item), 1);
    pop(item.el);
    collected.add(item.name);
    save();
    renderStatus();
    play("fish");
    if (collected.size >= TOTAL) {
      say(
        statusEl
          ? "Tous les poissons ! " + TOTAL + "/" + TOTAL
          : "Tous les poissons ! Retour à l'accueil !",
      );
    } else {
      say(collected.size + "/" + TOTAL + " poissons récupérés");
    }
  }

  // Pingu gets hurt: pushed away in direction dir (-1 or 1), loses a fish.
  function hurt(dir, p, now, jump) {
    lastHurt = now;
    play("can");
    window.Pingu.impulse(dir * KNOCKBACK_X, jump);
    if (collected.size === 0 || collected.size >= TOTAL) {
      say("Aïe !", true);
      return;
    }
    // The lost fish goes back somewhere on this page.
    const lost = [...collected][Math.floor(Math.random() * collected.size)];
    collected.delete(lost);
    save();
    renderStatus();
    spawn("fish", lost, new Set(items.map((i) => i.anchor)));
    say("Aïe ! Un poisson perdu (" + collected.size + "/" + TOTAL + ")", true);
  }

  // Items, collisions and bears only exist while the player controls Pingu.
  function setActive(on) {
    active = on;
    layer.hidden = !on;
    if (!on && bearEl && bearStart !== 0) endBear(performance.now() / 1000);
  }

  function tick() {
    requestAnimationFrame(tick);
    const now = performance.now() / 1000;
    const pingu = window.Pingu;
    if (pingu.controlled !== active) setActive(pingu.controlled);
    if (!active) return;

    const p = pingu.position();
    const cx = p.x,
      cy = p.y - p.height / 2;
    if (!p.dragging) {
      for (let i = items.length - 1; i >= 0; i--) {
        const item = items[i];
        if (
          Math.abs(item.x - cx) > PICK_RADIUS ||
          Math.abs(item.y - cy) > PICK_RADIUS
        )
          continue;
        if (item.kind === "fish") collect(item);
        else if (now - lastHurt > HURT_COOLDOWN) {
          hurt(p.x >= item.x ? 1 : -1, p, now, KNOCKBACK_Y);
          if (item.el.animate && !reducedMotion) {
            item.el.animate(
              [
                { translate: "0 0" },
                { translate: "0 -6px" },
                { translate: "0 0" },
              ],
              {
                duration: 200,
              },
            );
          }
        }
      }
    }

    if (!bubble.hidden) {
      if (now > bubbleUntil) bubble.hidden = true;
      else moveBubble(p);
    }
    bear(now);
  }

  // --- Polar bear (decoration) ---------------------------------------------------------

  let bearEl = null,
    bearNext = 0,
    bearStart = 0,
    bearDir = 1,
    bearWidth = 0;

  function scheduleBear(now) {
    bearNext =
      now + BEAR_DELAY[0] + Math.random() * (BEAR_DELAY[1] - BEAR_DELAY[0]);
  }

  function endBear(now) {
    bearEl.hidden = true;
    bearStart = 0;
    scheduleBear(now);
  }

  function bear(now) {
    if (!bearEl) return;
    if (bearStart === 0) {
      if (now < bearNext || !bearEl.complete) return;
      // Walk toward Pingu: start on the side of the screen he is not on.
      const p = window.Pingu.position();
      bearDir =
        p.x - window.scrollX < document.documentElement.clientWidth / 2
          ? -1
          : 1;
      bearEl.hidden = false;
      bearWidth = bearEl.offsetWidth || BEAR_HEIGHT;
      bearStart = now;
      play("bear-roar");
      if (bubble.hidden) say("Attention, un ours !", true);
    }
    const t = (now - bearStart) / BEAR_CROSSING;
    if (t >= 1) return endBear(now);
    const vw = document.documentElement.clientWidth;
    const from = bearDir === 1 ? -bearWidth : vw;
    const to = bearDir === 1 ? vw : -bearWidth;
    const bx = from + (to - from) * t;

    // The bear hurts Pingu when they touch (screen coordinates: the bear
    // walks along the bottom of the window). Pingu is thrown over its back.
    const p = window.Pingu.position();
    const px = p.x - window.scrollX,
      feet = p.y - window.scrollY,
      vh = window.innerHeight;
    if (
      !p.dragging &&
      now - lastHurt > HURT_COOLDOWN &&
      px > bx + bearWidth * 0.15 &&
      px < bx + bearWidth * 0.85 &&
      feet > vh - BEAR_HEIGHT * 0.8 &&
      feet - p.height < vh
    ) {
      hurt(-bearDir, p, now, BEAR_KNOCKBACK_Y);
    }
    // Walking: a slight left-right tilt, and a small bounce on each step.
    const step = reducedMotion ? 0 : Math.sin(now * 7);
    const flip = bearDir === 1 ? " scaleX(-1)" : "";
    bearEl.style.transform =
      "translate(" +
      Math.round(bx) +
      "px," +
      Math.round(-Math.abs(step) * 4) +
      "px) rotate(" +
      (step * 4).toFixed(2) +
      "deg)" +
      flip;
  }

  // --- Start ------------------------------------------------------------------------------

  function start() {
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);

    layer = document.createElement("div");
    layer.className = "pq-layer";
    layer.setAttribute("data-pingu", "ignore"); // items are not platforms
    layer.setAttribute("aria-hidden", "true");
    layer.hidden = true;
    bubble = document.createElement("div");
    bubble.className = "pq-bubble";
    bubble.hidden = true;
    layer.appendChild(bubble);
    document.documentElement.appendChild(layer);

    if (bearSrc !== "none") {
      bearEl = document.createElement("img");
      bearEl.src = bearSrc;
      bearEl.alt = "";
      bearEl.className = "pq-bear";
      bearEl.hidden = true;
      bearEl.setAttribute("data-pingu", "ignore");
      bearEl.setAttribute("aria-hidden", "true");
      document.body.appendChild(bearEl);
      scheduleBear(performance.now() / 1000);
    }

    // Items are placed while visible (their boxes are needed), then hidden
    // until the player takes control of Pingu.
    layer.hidden = false;
    candidates = findCandidates();
    const used = new Set();
    for (const name of pageFish)
      if (!collected.has(name)) spawn("fish", name, used);
    for (let i = 0; i < canCount; i++) spawn("can", "can", used);
    layer.hidden = true;
    renderStatus();

    let resizeTimer = 0;
    window.addEventListener(
      "resize",
      () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          candidates = findCandidates();
          const used = new Set();
          for (const item of items)
            if (!anchorPosition(item)) place(item, used);
        }, 150);
      },
      { passive: true },
    );
    window.addEventListener("pingu:jump", () => active && play("jump"));
    window.addEventListener("pingu:flap", () => active && play("flap"));

    requestAnimationFrame(tick);
  }

  // Wait for Pingu to be on the page and to have scanned it.
  renderStatus();
  makeSoundButtonWhenReady();
  const wait = setInterval(() => {
    const pingu = window.Pingu;
    if (
      pingu &&
      pingu.platforms &&
      pingu.platforms().length > 0 &&
      pingu.position().width > 0
    ) {
      clearInterval(wait);
      start();
    }
  }, 200);

  function makeSoundButtonWhenReady() {
    if (document.body) makeSoundButton();
    else
      document.addEventListener("DOMContentLoaded", makeSoundButton, {
        once: true,
      });
  }
})();
