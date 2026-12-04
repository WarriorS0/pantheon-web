(() => {
  "use strict";

  const MOCK_FILTERS = {
    rarity: [
      { name: "Common", value: 1 },
      { name: "Uncommon", value: 2 },
      { name: "Rare", value: 3 },
      { name: "Epic", value: 4 },
      { name: "Legendary", value: 5 },
    ],
    exclusive: [
      { name: "Non-exclusive", value: false },
      { name: "Exclusive", value: true },
    ],
  };

  const MOCK_CARDS = [
    {
      id: 1,
      name: "Premier iPhone & écran capacitif multi-touch",
      attack: 55,
      hit_points: 65,
      rarity: 1,
      exclusive: false,
      image_url: "",
      description:
        "En 2007, l'interface tactile multi-touch démocratise l'informatique mobile et transforme nos usages quotidiens.",
      year: 2007,
      category: "Informatique & Mobilité",
      unlocked: true,
    },
    {
      id: 2,
      name: "Deep Learning (AlexNet, 2012) et apprentissage par renforcement (AlphaGo, 2016)",
      attack: 85,
      hit_points: 90,
      rarity: 4,
      exclusive: false,
      image_url: "",
      description:
        "En 2012, le réseau convolutif AlexNet révolutionne la vision par ordinateur grâce au calcul sur processeurs graphiques. Quatre ans plus tard, AlphaGo associe réseaux profonds et apprentissage par renforcement pour vaincre le champion du monde de go Lee Sedol.",
      year: 2016,
      category: "Intelligence Artificielle & Calcul quantique",
      unlocked: true,
    },
    {
      id: 3,
      name: "Blockchain & registres distribués",
      attack: 60,
      hit_points: 70,
      rarity: 2,
      exclusive: false,
      image_url: "",
      description:
        "Architecture décentralisée permettant d'horodater et sécuriser des transactions sans tiers de confiance central.",
      year: 2009,
      category: "Cybersécurité & Réseaux",
      unlocked: true,
    },
    {
      id: 5,
      name: "Ciseaux génétiques CRISPR-Cas9",
      attack: 70,
      hit_points: 80,
      rarity: 3,
      exclusive: false,
      image_url: "",
      description:
        "Découverte majeure en biotechnologie permettant d'éditer l'ADN avec une précision inédite depuis 2012.",
      year: 2012,
      category: "Biotechnologie & Santé",
      unlocked: true,
    },
    {
      id: 7,
      name: "Télescope spatial James-Webb (JWST)",
      attack: 78,
      hit_points: 88,
      rarity: 3,
      exclusive: true,
      image_url: "",
      description:
        "Observatoire infrarouge déployé au point de Lagrange L2 pour observer les premières galaxies de l'Univers.",
      year: 2021,
      category: "Aérospatial & Exploration",
      unlocked: true,
    },
    {
      id: 8,
      name: "Fusion nucléaire par confinement inertiel (gain net)",
      attack: 88,
      hit_points: 82,
      rarity: 4,
      exclusive: true,
      image_url: "",
      description:
        "Premier allumage en laboratoire produisant plus d'énergie de fusion que celle délivrée par les lasers.",
      year: 2022,
      category: "Énergie & Climat",
      unlocked: true,
    },
    {
      id: 9,
      name: "Ordinateur quantique topologique",
      attack: 95,
      hit_points: 85,
      rarity: 5,
      exclusive: true,
      image_url: "",
      description:
        "Processeur quantique à qubits topologiques résistants à la décohérence.",
      year: 2036,
      category: "Intelligence Artificielle & Calcul quantique",
      unlocked: true,
    },
    {
      id: 12,
      name: "Innovation non découverte",
      attack: null,
      hit_points: null,
      rarity: 1,
      exclusive: true,
      image_url: "",
      description: "",
      year: 2046,
      category: "Catégorie inconnue",
      unlocked: false,
    },
  ];

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  /**
   * Retourne les options de filtres mockées (équivalent GET /api/v1/tcg/filters).
   */
  function getFilters() {
    return clone(MOCK_FILTERS);
  }

  function matchesFilters(card, filters) {
    return Object.entries(filters).every(([key, rawVal]) => {
      if (rawVal === "" || rawVal === undefined || rawVal === null) {
        return true;
      }
      return String(card[key]) === String(rawVal);
    });
  }

  /**
   * Retourne les cartes filtrées mockées (équivalent GET /api/v1/tcg/card?...).
   */
  function getCards(filters = {}) {
    const filtered = MOCK_CARDS.filter((card) => matchesFilters(card, filters));
    return { card_list: clone(filtered) };
  }

  window.CollectionMock = {
    getFilters,
    getCards,
  };
})();
