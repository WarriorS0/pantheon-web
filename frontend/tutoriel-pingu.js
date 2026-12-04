/* Pingu tutorial page: control buttons, live state readout and the bump target.
 * Pingu itself comes from js/pingu.js (window.Pingu). */
(() => {
  "use strict";

  const READOUT_INTERVAL = 250;
  const $ = (id) => document.getElementById(id);

  // --- Control buttons -------------------------------------------------------

  let debug = false;

  $("pingu-drop").addEventListener("click", () => {
    const pingu = window.Pingu;
    if (!pingu) return;
    pingu.destroy();
    pingu.spawn({ y: window.scrollY + 40 });
    pingu.setControl(true);
    if (debug) pingu.debug(true);
  });

  $("pingu-control").addEventListener("click", () => {
    const pingu = window.Pingu;
    if (pingu) pingu.setControl(!pingu.controlled);
  });

  $("pingu-debug").addEventListener("click", (event) => {
    debug = !debug;
    if (window.Pingu) window.Pingu.debug(debug);
    event.currentTarget.textContent = debug ? "Masquer les plateformes" : "Afficher les plateformes";
    event.currentTarget.setAttribute("aria-pressed", String(debug));
  });

  // --- Live readout ----------------------------------------------------------

  const readout = $("pingu-readout");
  const fields = {};
  for (const dd of readout.querySelectorAll("[data-field]")) fields[dd.dataset.field] = dd;
  const controlButton = $("pingu-control");

  setInterval(() => {
    const pingu = window.Pingu;
    if (!pingu) return;
    const s = pingu.state();
    readout.hidden = false;
    fields.position.textContent = Math.round(s.x) + ", " + Math.round(s.y);
    fields.anim.textContent = s.anim + (s.sleeping ? " (endormi)" : "");
    fields.flaps.textContent = String(s.flapsLeft);
    fields.ground.textContent = s.ground || "bas de la page";
    fields.platforms.textContent = s.platforms + " (scan en " + s.scanMs.toFixed(1) + " ms)";
    controlButton.textContent = s.controlled ? "Rendre le contrôle" : "Prendre le contrôle";
  }, READOUT_INTERVAL);

  // --- Bump target -------------------------------------------------------------

  let hits = 0;
  const target = $("pingu-target");
  const status = $("pingu-status");

  target.addEventListener("click", () => {
    hits++;
    target.textContent = "Touché " + hits + " fois";
  });
  target.addEventListener("pingu:bump", () => {
    status.textContent = "Frappé par en dessous !";
  });
  target.addEventListener("pingu:press", () => {
    status.textContent = "Pressé par au-dessus !";
  });
  $("pingu-off").addEventListener("click", () => {
    status.textContent = "Cliqué à la souris : Pingu laisse celui-ci tranquille.";
  });
})();
