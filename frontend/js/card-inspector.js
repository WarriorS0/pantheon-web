(function () {
  let inspectedBooth = null;
  let closeTimeout = null;
  let isClosing = false;
  const FADE_MS = 380;

  function ensureModal() {
    let modal = document.getElementById("card-inspect-modal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "card-inspect-modal";
    modal.className = "card-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.style.cssText = `
      position:fixed;
      inset:0;
      z-index:9999;
      display:none;
      align-items:center;
      justify-content:center;
      padding:20px;
      background:rgba(7,10,15,0.82);
      opacity:0;
      transition:opacity ${FADE_MS}ms ease;
    `;

    modal.innerHTML = `
      <div class="card-modal__panel" style="
        position:relative;
        width:100%;
        max-width:440px;
        background:#161d29;
        border:2px solid #38bdf8;
        border-radius:10px;
        padding:18px;
        box-shadow:0 18px 45px rgba(0,0,0,0.65);
        color:#f8fafc;
        opacity:0;
        transform:translateY(10px) scale(0.97);
        transition:opacity ${FADE_MS}ms ease, transform ${FADE_MS}ms ease;
      ">
        <button type="button" id="card-modal-close" class="card-modal__close" aria-label="Fermer" style="position:absolute;top:10px;right:10px;padding:4px 10px;cursor:pointer;">✕</button>
        <div class="card-modal__media" style="width:100%;aspect-ratio:16/10;background:#0f141e;border:1px solid #2b384e;border-radius:8px;overflow:hidden;display:flex;align-items:center;justify-content:center;margin-bottom:14px;">
          <img id="card-modal-img" alt="" style="display:none;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 320ms ease;" />
          <div id="card-modal-placeholder" class="card-modal__placeholder" style="font-family:monospace;font-size:0.85rem;color:#94a3b8;text-align:center;padding:12px;"></div>
        </div>
        <div id="card-modal-meta" class="card-modal__meta" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;font-size:0.8rem;"></div>
        <h2 id="card-modal-title" class="card-modal__title" style="margin:0 0 8px;font-size:1.2rem;"></h2>
        <p id="card-modal-desc" class="card-modal__desc" style="margin:0 0 14px;font-size:0.95rem;color:#e2e8f0;"></p>
        <div class="card-modal__stats" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div id="card-modal-atk" class="card-modal__stat" style="background:#0f141e;border:1px solid #2b384e;border-radius:8px;padding:8px 12px;font-family:monospace;font-size:0.9rem;"></div>
          <div id="card-modal-hp" class="card-modal__stat" style="background:#0f141e;border:1px solid #2b384e;border-radius:8px;padding:8px 12px;font-family:monospace;font-size:0.9rem;"></div>
        </div>
        <div class="card-modal__footer" style="margin-top:12px;font-size:0.78rem;color:#94a3b8;text-align:right;">[Espace] ou [Échap] pour fermer</div>
      </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener("click", async (e) => {
      const res = await fetch(`http://canalstream.ddns.net:8081/api/v1/tcg/add-token?sessionId={id}&amount=1`);
      const tok = await fetch(`http://canalstream.ddns.net:8081/api/v1/tcg/get-tokens?sessionId=${encodeURIComponent(sessionId)}`);
      if (tokenCount) tokenCount.textContent = String(tok);
      if (e.target === modal) closeModal();
    });
    document.getElementById("card-modal-close").addEventListener("click", closeModal);

    return modal;
  }

  function openModal(booth) {
    if (!booth) return;
    if (closeTimeout) {
      clearTimeout(closeTimeout);
      closeTimeout = null;
    }
    isClosing = false;

    const modal = ensureModal();
    const panel = modal.querySelector(".card-modal__panel");
    const card = booth.card || {};
    const cardId = card.id ?? booth.id;

    const imgEl = document.getElementById("card-modal-img");
    const placeholderEl = document.getElementById("card-modal-placeholder");
    const metaEl = document.getElementById("card-modal-meta");
    const titleEl = document.getElementById("card-modal-title");
    const descEl = document.getElementById("card-modal-desc");
    const atkEl = document.getElementById("card-modal-atk");
    const hpEl = document.getElementById("card-modal-hp");

    titleEl.textContent = card.name || booth.title || "Objet inconnu";
    descEl.textContent = card.description || booth.summary || "Aucune description disponible.";
    atkEl.textContent = `ATK : ${card.attack ?? "-"}`;
    hpEl.textContent = `HP : ${card.hit_points ?? "-"}`;

    const pills = [];
    if (card.period !== undefined && card.period !== null) pills.push(`Période ${card.period}`);
    if (card.rarity !== undefined && card.rarity !== null) pills.push(`Rareté ${card.rarity}`);
    if (card.exclusive) {
      pills.push(
        `<span class="card-modal__pill card-modal__pill--excl" style="background:#1e293b;border:1px solid rgba(234,179,8,0.7);color:#fde047;padding:2px 8px;border-radius:999px;">Exclusif</span>`
      );
    }

    metaEl.innerHTML = pills
      .map((p) =>
        p.startsWith("<span")
          ? p
          : `<span class="card-modal__pill" style="background:#1e293b;border:1px solid #334155;color:#cbd5e1;padding:2px 8px;border-radius:999px;">${p}</span>`
      )
      .join("");

    const imgPath = `img/${cardId}.jpeg`;
    imgEl.style.display = "none";
    imgEl.style.opacity = "0";
    placeholderEl.style.display = "block";
    placeholderEl.textContent = `Chargement ${imgPath}...`;

    imgEl.onload = () => {
      placeholderEl.style.display = "none";
      imgEl.style.display = "block";
      void imgEl.offsetWidth;
      requestAnimationFrame(() => {
        imgEl.style.opacity = "1";
      });
    };
    imgEl.onerror = () => {
      imgEl.style.display = "none";
      placeholderEl.style.display = "block";
      placeholderEl.textContent = `Image non trouvée (${imgPath})`;
    };
    imgEl.src = imgPath;

    inspectedBooth = booth;

    modal.style.transition = "none";
    if (panel) panel.style.transition = "none";

    modal.classList.add("is-open");
    modal.style.display = "flex";
    modal.style.opacity = "0";
    if (panel) {
      panel.style.opacity = "0";
      panel.style.transform = "translateY(10px) scale(0.97)";
    }

    void modal.offsetWidth;

    modal.style.transition = `opacity ${FADE_MS}ms ease`;
    if (panel) {
      panel.style.transition = `opacity ${FADE_MS}ms ease, transform ${FADE_MS}ms ease`;
    }

    requestAnimationFrame(() => {
      if (!inspectedBooth || isClosing) return;
      modal.style.opacity = "1";
      if (panel) {
        panel.style.opacity = "1";
        panel.style.transform = "translateY(0) scale(1)";
      }
    });
  }

  function closeModal() {
    const modal = document.getElementById("card-inspect-modal");
    if (!modal || isClosing || !inspectedBooth) return;

    isClosing = true;
    inspectedBooth = null;

    const panel = modal.querySelector(".card-modal__panel");
    modal.classList.remove("is-open");

    modal.style.transition = `opacity ${FADE_MS}ms ease`;
    if (panel) {
      panel.style.transition = `opacity ${FADE_MS}ms ease, transform ${FADE_MS}ms ease`;
    }

    void modal.offsetWidth;

    requestAnimationFrame(() => {
      modal.style.opacity = "0";
      if (panel) {
        panel.style.opacity = "0";
        panel.style.transform = "translateY(10px) scale(0.97)";
      }
    });

    if (closeTimeout) clearTimeout(closeTimeout);
    closeTimeout = setTimeout(() => {
      if (!inspectedBooth && isClosing) {
        modal.style.display = "none";
      }
      isClosing = false;
      closeTimeout = null;
    }, FADE_MS + 30);
  }

  function getNearbyBooth(maxDist = 54) {
    if (typeof currentFloor !== "function" || typeof player === "undefined") return null;
    const fl = currentFloor();
    if (!fl || !Array.isArray(fl.booths)) return null;

    const tileSize = typeof TILE !== "undefined" ? TILE : 32;
    const pSize = typeof player.size !== "undefined" ? player.size : 20;
    const px = player.x + pSize / 2;
    const py = player.y + pSize / 2;

    let best = null;
    let bestDist = maxDist;
    for (const b of fl.booths) {
      const bx = b.x + tileSize / 2;
      const by = b.y + tileSize / 2;
      const d = Math.hypot(px - bx, py - by);
      if (d < bestDist) {
        bestDist = d;
        best = b;
      }
    }
    return best;
  }

  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" || e.key === " ") {
      if (inspectedBooth) {
        e.preventDefault();
        closeModal();
        return;
      }
      const near = getNearbyBooth(54);
      if (near) {
        e.preventDefault();
        openModal(near);
      }
    } else if (e.key === "Escape" && inspectedBooth) {
      e.preventDefault();
      closeModal();
    }
  });

  window.cardInspector = {
    open: openModal,
    close: closeModal,
    isOpen: () => Boolean(inspectedBooth && !isClosing)
  };
})();