(() => {
  "use strict";

  const MAX_RARITY = 5;
  const GAME_STARTED_KEY = "pantheon.gameStarted";
  const DATE_CYCLE = ["default", "asc", "desc"];
  const FILTER_LABELS = {
    rarity: "Rareté",
    exclusive: "Exclusivité",
    category: "Catégorie",
    year: "Année",
    unlocked: "Statut",
  };

  const state = {
    activeFilters: {},
    dateDir: "default",
    lastFetchedCards: [],
    requestSeq: 0,
    lastTriggerEl: null,
  };

  const dom = {
    backToGameBtn: document.getElementById("btn-back-game"),
    filterControls: document.getElementById("filter-controls"),
    sortDateBtn: document.getElementById("sort-date-btn"),
    cardsGrid: document.querySelector(".cards-grid"),
    counterStrong: document.querySelector(".collection-counter strong"),
    modal: document.getElementById("card-modal"),
    modalBox: document.querySelector("#card-modal .modal-box"),
    modalCloseBtn: document.querySelector("#card-modal .modal-close"),
    modalImage: document.getElementById("modal-image"),
    modalYear: document.getElementById("modal-year"),
    modalRarity: document.getElementById("modal-rarity"),
    modalCategory: document.getElementById("modal-category"),
    modalTitle: document.getElementById("modal-title"),
    modalDescription: document.getElementById("modal-description"),
    modalAtk: document.getElementById("modal-atk"),
    modalHp: document.getElementById("modal-hp"),
  };

  /* -------------------------------------------------------------------------- */
  /* Utilitaires DOM & Formatage                                                */
  /* -------------------------------------------------------------------------- */

  function createEl(tag, className, textContent) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (textContent !== undefined) el.textContent = String(textContent);
    return el;
  }

  function isCardLocked(card) {
    return card?.unlocked === false;
  }

  function parseYear(card) {
    if (card?.year === undefined || card?.year === null || card?.year === "") {
      return null;
    }
    const num = Number(card.year);
    return Number.isFinite(num) ? num : null;
  }

  function formatYear(card) {
    const year = parseYear(card);
    return year !== null ? String(year) : "----";
  }

  function formatStars(rarity) {
    const level = Math.max(0, Math.min(MAX_RARITY, Number(rarity) || 0));
    return "★".repeat(level) + "☆".repeat(MAX_RARITY - level);
  }

  function applyRarityClass(element, rarity) {
    const level = Number(rarity);
    if (level >= 1 && level <= MAX_RARITY) {
      element.classList.add(`rarity-${level}`);
    }
  }

  function formatImagePlaceholder(card, locked) {
    if (locked) return "VERROUILLÉE";
    const paddedId = String(card?.id ?? 0).padStart(2, "0");
    return `IMAGE #${paddedId}`;
  }

  function getCategoryLabel(card) {
    if (card?.category) {
      return card.exclusive ? `${card.category} • Exclusive` : card.category;
    }
    return card?.exclusive ? "Carte exclusive" : "Collection standard";
  }

  function resolveCardImageSrc(card) {
    if (typeof card?.image_url === "string" && card.image_url.trim() !== "") {
      return card.image_url.trim();
    }
    if (card?.id !== undefined && card?.id !== null && String(card.id).trim() !== "") {
      return `img/${String(card.id).trim()}.jpeg`;
    }
    return null;
  }

  /* -------------------------------------------------------------------------- */
  /* Logique métier de tri                                                      */
  /* -------------------------------------------------------------------------- */

  function compareCardYears(a, b, factor) {
    const aYear = parseYear(a);
    const bYear = parseYear(b);
    if (aYear === bYear) return 0;
    if (aYear === null) return 1;
    if (bYear === null) return -1;
    return (aYear - bYear) * factor;
  }

  function sortCardsByDate(cards, direction) {
    if (direction === "default") {
      return cards;
    }

    const factor = direction === "desc" ? -1 : 1;
    return [...cards].sort((a, b) => {
      const aLocked = isCardLocked(a);
      const bLocked = isCardLocked(b);
      if (aLocked !== bLocked) {
        return aLocked ? 1 : -1;
      }

      const yearCmp = compareCardYears(a, b, factor);
      if (yearCmp !== 0) {
        return yearCmp;
      }

      return String(a.name ?? "").localeCompare(String(b.name ?? ""), "fr", {
        sensitivity: "base",
      });
    });
  }

  /* -------------------------------------------------------------------------- */
  /* Rendu des filtres                                                          */
  /* -------------------------------------------------------------------------- */

  function handleFilterChange(key, value) {
    if (value === "") {
      delete state.activeFilters[key];
    } else {
      state.activeFilters[key] = value;
    }
    loadAndRenderCards();
  }

  function createFilterGroup(key, options) {
    const group = createEl("div", "filter-group");
    const selectId = `filter-${key}`;

    const label = createEl("label", "filter-label", FILTER_LABELS[key] ?? key);
    label.setAttribute("for", selectId);

    const select = createEl("select", "filter-select");
    select.id = selectId;
    select.dataset.filterKey = key;

    const defaultOption = createEl("option", null, "Tous");
    defaultOption.value = "";
    select.appendChild(defaultOption);

    options.forEach((opt) => {
      if (!opt || opt.value === undefined) return;
      const optionEl = createEl("option", null, opt.name ?? opt.value);
      optionEl.value = String(opt.value);
      select.appendChild(optionEl);
    });

    select.addEventListener("change", () => handleFilterChange(key, select.value));
    group.append(label, select);
    return group;
  }

  function renderFilterControls(filtersPayload) {
    if (!dom.filterControls || !filtersPayload || typeof filtersPayload !== "object") {
      return;
    }
    dom.filterControls.replaceChildren();

    Object.entries(filtersPayload).forEach(([key, options]) => {
      if (!Array.isArray(options) || options.length === 0) return;
      dom.filterControls.appendChild(createFilterGroup(key, options));
    });
  }

  /* -------------------------------------------------------------------------- */
  /* Rendu des cartes & grille                                                  */
  /* -------------------------------------------------------------------------- */

  function renderCardImage(container, card, placeholderText) {
    container.replaceChildren();
    const src = resolveCardImageSrc(card);
    if (src && placeholderText !== "VERROUILLÉE") {
      const img = createEl("img");
      img.src = src;
      img.alt = card.name ?? "";
      img.loading = "lazy";
      img.addEventListener(
        "error",
        () => {
          container.replaceChildren(createEl("span", "img-placeholder", placeholderText));
        },
        { once: true }
      );
      container.appendChild(img);
      return;
    }
    container.appendChild(createEl("span", "img-placeholder", placeholderText));
  }

  function createCardTop(card, locked) {
    const top = createEl("div", "card-top");
    const yearEl = createEl("span", "card-year", formatYear(card));
    const rarityEl = createEl(
      "span",
      "card-rarity",
      locked ? "?????" : formatStars(card.rarity)
    );
    if (!locked) {
      rarityEl.title = `Rareté ${card.rarity ?? 0}/${MAX_RARITY}`;
    }
    top.append(yearEl, rarityEl);
    return top;
  }

  function createStatElement(labelText, valueText, valueClass) {
    const stat = createEl("div", "stat");
    const valueClasses = valueClass ? `stat-value ${valueClass}` : "stat-value";
    stat.append(
      createEl("span", "stat-label", labelText),
      createEl("span", valueClasses, valueText)
    );
    return stat;
  }

  function createCardElement(card) {
    const locked = isCardLocked(card);
    const el = createEl(locked ? "div" : "a", locked ? "card locked" : "card");

    if (!locked) {
      el.href = `#modal-card-${card.id}`;
      applyRarityClass(el, card.rarity);
      el.addEventListener("click", (event) => {
        event.preventDefault();
        openModal(card, el);
      });
    }

    const imageBox = createEl("div", "card-image");
    renderCardImage(imageBox, card, formatImagePlaceholder(card, locked));

    const categoryEl = createEl(
      "span",
      "card-category",
      locked ? "Catégorie inconnue" : getCategoryLabel(card)
    );
    const nameEl = createEl(
      "h2",
      "card-name",
      locked ? "Innovation non découverte" : card.name ?? ""
    );

    const statsEl = createEl("div", "card-stats");
    statsEl.append(
      createStatElement("ATK", locked ? "--" : card.attack ?? "--", locked ? "" : "atk"),
      createStatElement("PV", locked ? "--" : card.hit_points ?? "--", locked ? "" : "hp")
    );

    el.append(createCardTop(card, locked), imageBox, categoryEl, nameEl, statsEl);
    return el;
  }

  function renderEmptyState(message = "Pas de carte") {
    if (!dom.cardsGrid) return;
    dom.cardsGrid.replaceChildren(createEl("p", "cards-empty", message));
  }

  function renderCardsGrid() {
    if (!dom.cardsGrid) return;

    const cards = sortCardsByDate(state.lastFetchedCards, state.dateDir);
    if (cards.length === 0) {
      renderEmptyState("Pas de carte");
      return;
    }

    const fragment = document.createDocumentFragment();
    cards.forEach((card) => fragment.appendChild(createCardElement(card)));
    dom.cardsGrid.replaceChildren(fragment);
  }

  function updateCollectionCounter(cards) {
    if (!dom.counterStrong || Object.keys(state.activeFilters).length > 0) {
      return;
    }
    const unlockedCount = cards.filter((card) => !isCardLocked(card)).length;
    dom.counterStrong.textContent = `${unlockedCount} / ${cards.length}`;
  }

  /* -------------------------------------------------------------------------- */
  /* Modale de détail                                                           */
  /* -------------------------------------------------------------------------- */

  function openModal(card, triggerEl = null) {
    if (!dom.modal || !dom.modalBox) return;

    state.lastTriggerEl = triggerEl;
    dom.modalBox.className = "modal-box";
    applyRarityClass(dom.modalBox, card.rarity);

    renderCardImage(dom.modalImage, card, formatImagePlaceholder(card, false));
    dom.modalYear.textContent = formatYear(card);
    dom.modalRarity.textContent = `${formatStars(card.rarity)} (Rareté ${card.rarity ?? 0})`;
    dom.modalCategory.textContent = getCategoryLabel(card);
    dom.modalTitle.textContent = String(card.name ?? "");
    dom.modalDescription.textContent = String(card.description ?? "");
    dom.modalAtk.textContent = String(card.attack ?? "--");
    dom.modalHp.textContent = String(card.hit_points ?? "--");

    dom.modal.classList.add("open");
    dom.modal.setAttribute("aria-hidden", "false");
    dom.modalCloseBtn?.focus();
  }

  function closeModal() {
    if (!dom.modal) return;
    dom.modal.classList.remove("open");
    dom.modal.setAttribute("aria-hidden", "true");
    state.lastTriggerEl?.focus();
    state.lastTriggerEl = null;
  }

  /* -------------------------------------------------------------------------- */
  /* Contrôleur & cycle de vie                                                  */
  /* -------------------------------------------------------------------------- */

  function hasLaunchedGame() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("from") === "game") {
      try {
        sessionStorage.setItem(GAME_STARTED_KEY, "true");
      } catch (_err) {
        // Ignoré si sessionStorage est bloqué
      }
      return true;
    }
    try {
      return sessionStorage.getItem(GAME_STARTED_KEY) === "true";
    } catch (_err) {
      return false;
    }
  }

  function syncBackToGameButton() {
    if (!dom.backToGameBtn) return;
    dom.backToGameBtn.hidden = !hasLaunchedGame();
  }

  function syncDateButton() {
    if (!dom.sortDateBtn) return;
    const isActive = state.dateDir !== "default";
    dom.sortDateBtn.dataset.dir = state.dateDir;
    dom.sortDateBtn.classList.toggle("active", isActive);
    dom.sortDateBtn.setAttribute("aria-pressed", String(isActive));
  }

  async function loadAndRenderCards() {
    const service = window.CollectionService;
    if (!service) {
      renderEmptyState("Service collection indisponible");
      return;
    }

    const seq = ++state.requestSeq;
    try {
      const data = await service.fetchCards(state.activeFilters);
      if (seq !== state.requestSeq) return;

      const cards = Array.isArray(data?.card_list)
        ? data.card_list
        : Array.isArray(data)
        ? data
        : [];

      state.lastFetchedCards = cards;
      updateCollectionCounter(cards);
      renderCardsGrid();
    } catch (err) {
      if (seq !== state.requestSeq) return;
      console.error("[Collection] Échec du chargement des cartes :", err);
      renderEmptyState("Pas de carte");
    }
  }

  function bindEvents() {
    dom.sortDateBtn?.addEventListener("click", () => {
      const nextIdx = (DATE_CYCLE.indexOf(state.dateDir) + 1) % DATE_CYCLE.length;
      state.dateDir = DATE_CYCLE[nextIdx];
      syncDateButton();
      renderCardsGrid();
    });

    if (dom.modal) {
      dom.modal.querySelectorAll("[data-modal-close]").forEach((el) => {
        el.addEventListener("click", closeModal);
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && dom.modal.classList.contains("open")) {
          closeModal();
        }
      });
    }
  }

  async function init() {
    bindEvents();
    syncBackToGameButton();
    syncDateButton();

    const service = window.CollectionService;
    if (!service) {
      renderEmptyState("Service collection indisponible");
      return;
    }

    try {
      const filtersPayload = await service.fetchFilters();
      renderFilterControls(filtersPayload);
    } catch (err) {
      console.warn("[Collection] Impossible de charger les filtres :", err);
    }

    await loadAndRenderCards();
  }

  document.addEventListener("DOMContentLoaded", init);
})();