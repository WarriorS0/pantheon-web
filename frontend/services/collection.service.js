(() => {
  "use strict";

  const TCG_ENDPOINT_PREFIX = "/api/v1/tcg";
  const DEFAULT_API_URL = "http://canalstream.ddns.net:8081";

  function getApiBase() {
    const baseUrl = (window.ENV?.API_URL || DEFAULT_API_URL).replace(
      /\/+$/,
      "",
    );
    return `${baseUrl}${TCG_ENDPOINT_PREFIX}`;
  }

  function isMockForced() {
    return Boolean(window.ENV?.USE_MOCK);
  }

  function getMockProvider() {
    return window.CollectionMock ?? null;
  }

  function buildCardPath(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== "" && value !== undefined && value !== null) {
        params.set(key, String(value));
      }
    });
    const query = params.toString();
    return query ? `/card?${query}` : "/card";
  }

  /**
   * Appelle un endpoint GET JSON et bascule sur le mock (si présent) si USE_MOCK est actif
   * ou si le backend est indisponible / renvoie une erreur.
   */
  async function fetchJsonWithFallback(path, fallbackFactory) {
    if (isMockForced()) {
      return fallbackFactory();
    }
    try {
      const response = await fetch(`${getApiBase()}${path}`, {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return await response.json();
    } catch (err) {
      console.warn(
        `[CollectionService] Fallback mock pour ${path} :`,
        err.message,
      );
      return fallbackFactory();
    }
  }

  /**
   * Récupère la liste des filtres de la collection (GET /api/v1/tcg/filters).
   */
  function fetchFilters() {
    return fetchJsonWithFallback("/filters", () => {
      const mock = getMockProvider();
      return mock ? mock.getFilters() : {};
    });
  }

  /**
   * Récupère les cartes de la collection selon les filtres actifs (GET /api/v1/tcg/card?... ).
   */
  function fetchCards(filters = {}) {
    const path = buildCardPath(filters);
    return fetchJsonWithFallback(path, () => {
      const mock = getMockProvider();
      return mock ? mock.getCards(filters) : { card_list: [] };
    });
  }

  window.CollectionService = {
    fetchFilters,
    fetchCards,
  };
})();
