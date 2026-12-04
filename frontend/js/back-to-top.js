/*! back-to-top.js - floating "back to top" button. No dependencies.
 *
 * Usage:
 *   <script src="js/back-to-top.js" data-label="Back to top" defer></script>
 *
 * The button appears once the page is scrolled down and brings it back to
 * the top. It is a plain <button>: Pingu (pingu.js) can bump or press it like
 * any other button and ride back up with the page.
 */
(() => {
  "use strict";

  const SHOW_AFTER = 480; // px scrolled before the button appears
  const script = document.currentScript;
  const label = (script && script.getAttribute("data-label")) || "Back to top";
  const reducedMotion =
    window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  const CSS = `
.back-to-top {
  position: fixed;
  right: max(1rem, env(safe-area-inset-right));
  bottom: max(1rem, env(safe-area-inset-bottom));
  z-index: 40;
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  padding: 0;
  color: #17231c;
  background: #ffffff;
  border: 2px solid #17231c;
  border-radius: 10px;
  box-shadow: 4px 4px 0 #17231c;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.back-to-top[hidden] { display: none; }
.back-to-top:hover { transform: translate(-2px, -2px); box-shadow: 6px 6px 0 #17231c; }
.back-to-top:active { transform: translate(3px, 3px); box-shadow: 1px 1px 0 #17231c; }
.back-to-top:focus-visible { outline: 3px solid #6366f1; outline-offset: 3px; }
.back-to-top svg { width: 1.2rem; height: 1.2rem; }
@media (prefers-reduced-motion: reduce) { .back-to-top { transition: none; } }
`;

  function init() {
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "back-to-top";
    button.hidden = true;
    button.title = label;
    button.setAttribute("aria-label", label);
    button.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" ' +
      'stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    button.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    });
    document.body.appendChild(button);

    const update = () => {
      button.hidden = window.scrollY <= SHOW_AFTER;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
