/*
 * Mnémo — la mascotte du Musée 2006–2046.
 * Une petite disquette-luciole, gardienne des archives (personnage original de l'équipe).
 *
 * Fonctionnement :
 *  - Le jeu (ui.js / canvas.js) émet des événements "musee:*" sur `document`.
 *  - Mnémo les écoute et décide s'il parle, selon le niveau d'intrusion choisi.
 *  - Les réglages sont mémorisés dans localStorage (clé "mnemo.settings").
 *
 * Événements écoutés (detail entre accolades) :
 *  musee:start                       -> le joueur entre dans le musée
 *  musee:floor   {floor}             -> changement d'étage
 *  musee:booth   {booth}             -> arrivée devant une borne
 *  musee:success {kind}              -> action réussie (casino, ancrage)
 *  musee:fail    {kind}              -> action ratée (pari perdu)
 *  musee:error   {code, ...}         -> erreur / action bloquée
 */
(() => {
    "use strict";

    // ---------------------------------------------------------------------------
    // Réglages
    // ---------------------------------------------------------------------------
    const STORAGE_KEY = "mnemo.settings";

    // 0 = muette (ne parle que si on l'appelle), 4 = mode Clippy (volontairement pénible)
    //  idleFactor : multiplie IDLE_MS (plus le niveau est discret, plus Mnémo attend avant de parler)
    //  moods      : lots de messages spontanés autorisés à ce niveau (voir IDLE_LINES)
    const LEVELS = [
        { name: "Muette",   minPriority: Infinity, cooldownMs: Infinity, idleFactor: Infinity, moods: [] },
        { name: "Discrète", minPriority: 3, cooldownMs: 500, idleFactor: 4, moods: ["tips"] },
        { name: "Normale",  minPriority: 2, cooldownMs: 300, idleFactor: 2, moods: ["tips", "humour"] },
        { name: "Bavarde",  minPriority: 1, cooldownMs: 10,  idleFactor: 1, moods: ["tips", "humour", "bavard"] },
        { name: "Clippy",   minPriority: 0, cooldownMs: 30,  idleFactor: 1, moods: ["tips", "humour", "bavard"] },
    ];

    // Priorités des messages
    const P = { CHATTER: 0, CONTEXT: 1, HELP: 2, CRITICAL: 3 };

    const IDLE_MS = 3000;           // inactivité avant intervention (multiplié par idleFactor)
    const BUBBLE_MS = 4500;          // durée d'affichage d'une bulle (hors action)
    const CLIPPY_NAG_MS = 650;    // en mode Clippy, il revient insister

    const defaults = { level: 2, muted: false };

    function loadSettings() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return { ...defaults };
            const parsed = JSON.parse(raw);
            return {
                level: clamp(Number(parsed.level ?? defaults.level), 0, LEVELS.length - 1),
                muted: Boolean(parsed.muted),
            };
        } catch {
            return { ...defaults }; // navigation privée, stockage bloqué…
        }
    }

    function saveSettings() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        } catch {
            /* pas grave : le réglage vaut pour la session */
        }
    }

    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));
    const settings = loadSettings();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // ---------------------------------------------------------------------------
    // DOM
    // ---------------------------------------------------------------------------
    const root = document.createElement("aside");
    root.id = "mnemo";
    root.className = "mnemo";
    root.setAttribute("aria-label", "Mnémo, guide du musée");
    root.innerHTML = `
    <div class="mnemo__bubble" id="mnemo-bubble" hidden>
      <p class="mnemo__text" id="mnemo-text"></p>
      <div class="mnemo__actions" id="mnemo-actions"></div>
      <button type="button" class="mnemo__close" id="mnemo-close" aria-label="Fermer la bulle">×</button>
    </div>

    <div class="mnemo__panel" id="mnemo-panel" hidden>
      <label for="mnemo-level" class="mnemo__label">
        Intrusion : <strong id="mnemo-level-name"></strong>
      </label>
      <input type="range" id="mnemo-level" min="0" max="${LEVELS.length - 1}" step="1"
             aria-describedby="mnemo-level-help" />
      <p id="mnemo-level-help" class="mnemo__help">Muette ↔ Discrète ↔ Normale ↔ Bavarde ↔ Clippy</p>
      <div class="mnemo__row">
        <button type="button" id="mnemo-mute" aria-pressed="false"></button>
      </div>
      <p class="mnemo__help">Raccourcis : <kbd>Alt</kbd>+<kbd>M</kbd> ouvrir/fermer · <kbd>Échap</kbd> fermer la bulle</p>
    </div>

    <div class="mnemo__bar">
      <button type="button" class="mnemo__avatar" id="mnemo-avatar"
              aria-expanded="false" aria-controls="mnemo-panel"
              title="Mnémo (Alt+M)">
        ${avatarSVG()}
        <span class="visually-hidden">Réglages de Mnémo</span>
      </button>
    </div>

    <div class="visually-hidden" id="mnemo-live" aria-live="polite" aria-atomic="true"></div>
  `;
    document.body.appendChild(root);

    const $ = (id) => document.getElementById(id);
    const bubble = $("mnemo-bubble");
    const text = $("mnemo-text");
    const actions = $("mnemo-actions");
    const live = $("mnemo-live");
    const panel = $("mnemo-panel");
    const avatarBtn = $("mnemo-avatar");
    const levelInput = $("mnemo-level");
    const levelName = $("mnemo-level-name");
    const muteBtn = $("mnemo-mute");
    const notif = new Audio('sound/notif.mp3');



    function avatarSVG() {
        // Pixel-art 16x16 : une disquette avec des ailes de luciole. Couleurs via CSS (currentColor & vars).
        return `
      <svg class="mnemo__svg" viewBox="0 0 16 16" width="48" height="48" aria-hidden="true" shape-rendering="crispEdges">
        <rect class="mnemo__wing" x="0" y="3" width="3" height="4" />
        <rect class="mnemo__wing" x="13" y="3" width="3" height="4" />
        <rect class="mnemo__body" x="3" y="2" width="10" height="12" />
        <rect class="mnemo__shutter" x="5" y="2" width="6" height="3" />
        <rect class="mnemo__label-zone" x="4" y="9" width="8" height="4" />
        <g class="mnemo__eyes">
          <rect x="5" y="6" width="2" height="2" />
          <rect x="9" y="6" width="2" height="2" />
        </g>
        <rect class="mnemo__glow" x="7" y="14" width="2" height="2" />
      </svg>`;
    }

    // ---------------------------------------------------------------------------
    // Affichage
    // ---------------------------------------------------------------------------
    let lastSpokeAt = 0;
    let hideTimer = null;
    let nagTimer = null;
    const seen = new Set(); // messages "une seule fois"

    function setMood(mood) {
        root.dataset.mood = mood; // idle | happy | worried | sleepy | talk
    }

    /**
     * Fait parler Mnémo.
     * @param {object} msg
     * @param {string} msg.text
     * @param {number} msg.priority  P.*
     * @param {string} [msg.mood]
     * @param {string} [msg.once]    identifiant : ne le dire qu'une fois
     * @param {Array<{label:string, run:Function}>} [msg.actions]  boutons d'aide concrète
     * @param {boolean} [msg.force]  demandé explicitement par l'utilisateur
     * @param {boolean} [msg.spontaneous]  message d'inactivité, déjà choisi selon le niveau (LEVELS.moods)
     */
    function say(msg) {
        const level = LEVELS[settings.level];
        const now = Date.now();

        if (!msg.force) {
            if (settings.muted || settings.level === 0) return false;
            if (!msg.spontaneous && msg.priority < level.minPriority) return false;
            if (msg.once && seen.has(msg.once)) return false;
            const critical = msg.priority >= P.CRITICAL;
            if (!critical && now - lastSpokeAt < level.cooldownMs) return false;
        }
        if (msg.once) seen.add(msg.once);
        lastSpokeAt = now;

        text.textContent = msg.text;
        actions.replaceChildren(
            ...(msg.actions || []).map((a) => {
                const b = document.createElement("button");
                b.type = "button";
                b.textContent = a.label;
                b.addEventListener("click", () => {
                    a.run();
                    hideBubble();
                });
                return b;
            })
        );
        bubble.hidden = false;
        setMood(msg.mood || "talk");
        live.textContent = `Mnémo : ${msg.text}`; // lecteurs d'écran, sans son

        if (isClippy() && !reducedMotion.matches) {
            root.classList.remove("mnemo--shake");
            void root.offsetWidth;
            root.classList.add("mnemo--shake");
        }

        clearTimeout(hideTimer);
        // Une bulle avec des boutons reste jusqu'à ce qu'on la ferme (pas de piège temporel).
        if (!msg.actions?.length) hideTimer = setTimeout(hideBubble, BUBBLE_MS);
        return true;
    }

    function hideBubble() {
        bubble.hidden = true;
        setMood("idle");
        clearTimeout(hideTimer);
        if (isClippy()) scheduleNag();
    }

    const isClippy = () => settings.level === LEVELS.length - 1 && !settings.muted;

    // Tire au hasard sans répéter la dernière phrase du même lot.
    const lastPicked = new Map();
    function pick(arr) {
        notif.play();
        if (arr.length < 2) return arr[0];
        let item;
        do {
            item = arr[Math.floor(Math.random() * arr.length)];
        } while (item === lastPicked.get(arr));
        lastPicked.set(arr, item);
        return item;
    }

    // ---------------------------------------------------------------------------
    // Messages spontanés (inactivité), rangés par lot. Chaque niveau choisit ses lots.
    // ---------------------------------------------------------------------------
    const IDLE_LINES = {
        // Astuces utiles : seul lot autorisé en Discrète
        tips: [
            { text: "Toujours là ? Astuce : « Téléportation Aléatoire » vous dépose devant une borne au hasard." },
            { text: "Astuce : le bouton « Ancrer ce souvenir » ajoute +25 % de clarté à la borne la plus proche." },
            { text: "Les souvenirs de l'étage 2046 s'effacent tout seuls. Passez les voir de temps en temps." },
            { text: "Au Casino, le pari prudent gagne 3 fois sur 4. Le Quitte/Double est plus risqué." },
            { text: "Les cases ▲ et ▼ sont des escaliers : marchez dessus pour changer d'étage." },
            { text: "Astuce : Alt+M ouvre mes réglages si je deviens trop bavard." },
        ],
        // Humour léger : Normale et au-dessus
        humour: [
            { text: "Vous avez l'air pensif. Dois-je lancer une recherche sur « Pourquoi le temps passe-t-il aussi vite » ?" },
            { text: "Il semble que vous soyez debout depuis un moment. Avez-vous pensé à reposer vos jambes ? Non ? Très bien, je note." },
            { text: "Vous avancez à une vitesse moyenne de 1,4 km/h. À ce rythme, vous aurez fini la visite avant la fin du millénaire." },
            { text: "Saviez-vous qu'une disquette contient 1,44 Mo ? Moi, j'en contiens plus. Enfin, je crois." },
        ],
        // Bavardage : Bavarde et Clippy
        bavard: [
            { text: "Vous n'avez rien fait depuis 3 secondes. Tout va bien ?" },
            { text: "Je m'ennuie un peu. On va voir les bornes de 2046 ? Elles sont toutes neuves. Enfin, elles le seront." },
            { text: "Petit rappel : je suis là. Juste là. En bas à droite. Bonjour." },
            { text: "J'ai rangé les archives par ordre alphabétique, puis chronologique, puis par couleur. Il est quelle heure ?" },
        ],
    };

    // Messages insistants du mode Clippy
    const CLIPPY_LINES = [
        { text: "On dirait que vous visitez un musée ! Voulez-vous de l'aide pour visiter le musée ?" },
        { text: "Je suis toujours là ! Vous saviez que les souvenirs de 2046 s'effacent ? Moi oui. Je le sais. Tout le temps." },
        { text: "Besoin d'aide pour faire semblant d'avoir compris le message artistique de cette salle ?" },
        { text: "Il semble que vous prenez une photo. Voulez-vous que je la classe directement dans le dossier 'À ne jamais rouvrir' ?" },
        { text: "Rappel amical : toucher les vitrines laisse des traces de doigts, et je n'ai pas de bras pour nettoyer." },
        { text: "Ne faites pas attention à moi, je suis juste là pour donner l'impression que ce musée a un gros budget numérique." },
        { text: "Vous avancez à une vitesse moyenne de 1,4 km/h. À ce rythme, vous aurez fini la visite avant la fin du millénaire." },
        { text: "Si vous voyez un objet qui ressemble exactement à quelque chose que vous avez chez vous, félicitations : vous êtes officiellement une pièce de musée." },
        { text: "Pssst. Si quelqu'un vous demande ce que vous avez retenu de cette visite, dites simplement 'C'est très révélateur de notre rapport au temps'. Ça marche à tous les coups." },
        { text: "Je vous observe depuis tout à l'heure. Vous avez exactement la tête de quelqu'un qui cherche où sont les toilettes." },
        { text: "Alerte : le niveau de culture générale de cette pièce vient d'augmenter de 0,04% grâce à votre présence." },
    ];

    // Un message spontané adapté au niveau actuel (null si le niveau n'en veut pas).
    function spontaneousLine() {
        const moods = LEVELS[settings.level].moods;
        if (!moods.length) return null;
        // On tire d'abord le lot, puis la phrase : les astuces restent fréquentes à tous les niveaux.
        return pick(IDLE_LINES[pick(moods)]);
    }

    function scheduleNag() {
        clearTimeout(nagTimer);
        nagTimer = setTimeout(() => {
            if (!isClippy()) return;
            say({ ...pick(CLIPPY_LINES), priority: P.CHATTER });
        }, CLIPPY_NAG_MS);
    }

    // ---------------------------------------------------------------------------
    // Contrôles utilisateur
    // ---------------------------------------------------------------------------
    function render() {
        levelInput.value = String(settings.level);
        levelInput.setAttribute("aria-valuetext", LEVELS[settings.level].name);
        levelName.textContent = LEVELS[settings.level].name;
        muteBtn.textContent = settings.muted ? "Laisser parler Mnémo" : "Faire taire Mnémo";
        muteBtn.setAttribute("aria-pressed", String(settings.muted));
        // Le style Clippy dépend du niveau seulement : « Faire taire » ne change pas la taille de Mnémo.
        root.classList.toggle("mnemo--clippy", settings.level === LEVELS.length - 1);
    }

    // Ferme le panneau de réglages et la bulle : il ne reste que l'icône.
    function closeAll() {
        panel.hidden = true;
        avatarBtn.setAttribute("aria-expanded", "false");
        if (!bubble.hidden) hideBubble();
    }

    // Clic sur l'icône : si quelque chose est ouvert, on referme tout ;
    // sinon on ouvre les réglages.
    avatarBtn.addEventListener("click", () => {
        if (!panel.hidden || !bubble.hidden) {
            closeAll();
            return;
        }
        panel.hidden = false;
        avatarBtn.setAttribute("aria-expanded", "true");
        levelInput.focus();
    });

    levelInput.addEventListener("input", () => {
        settings.level = clamp(Number(levelInput.value), 0, LEVELS.length - 1);
        saveSettings();
        render();
        clearTimeout(nagTimer);
        resetIdle(); // le délai d'inactivité dépend du niveau
        if (isClippy()) {
            say({ text: "MODE CLIPPY ACTIVÉ ! Je vais enfin pouvoir vous aider. Beaucoup. Tout le temps.", priority: P.CRITICAL, mood: "happy", force: true });
        }
    });

    muteBtn.addEventListener("click", () => {
        settings.muted = !settings.muted;
        saveSettings();
        render();
        if (settings.muted) {
            closeAll();
            clearTimeout(nagTimer);
            avatarBtn.focus(); // le focus ne doit pas rester dans le panneau caché
        }
        live.textContent = settings.muted ? "Mnémo est silencieux." : "Mnémo peut de nouveau parler.";
    });

    $("mnemo-close").addEventListener("click", hideBubble);

    document.addEventListener("keydown", (e) => {
        if (e.altKey && e.key.toLowerCase() === "m") {
            e.preventDefault();
            avatarBtn.click();
            if (panel.hidden) avatarBtn.focus();
        } else if (e.key === "Escape" && !bubble.hidden) {
            hideBubble();
        }
    });

    // ---------------------------------------------------------------------------
    // Réactions au contexte du jeu
    // ---------------------------------------------------------------------------
    const click = (id) => document.getElementById(id)?.click();
    const tokens = () => (typeof window.tokens === "number" ? window.tokens : readTokens());
    function readTokens() {
        const n = parseInt(document.getElementById("token-count")?.textContent ?? "", 10);
        return Number.isFinite(n) ? n : 0;
    }

    const on = (type, fn) => document.addEventListener(`musee:${type}`, (e) => fn(e.detail || {}));

    // 1) Arrivée sur une page / zone clé
    on("start", () => {
        say({
            text: "Bienvenue ! Je suis Mnémo, je garde les archives. ZQSD ou flèches pour marcher. Réglez-moi en cliquant sur moi.",
            priority: P.HELP, mood: "happy", once: "welcome",
        });
    });

    on("floor", ({ floor }) => {
        if (!floor) return;
        const future = floor.id === 2;
        say({
            text: future
                ? `${floor.label} : attention, ces souvenirs s'effacent avec le temps. Ancrez-les ou misez au Casino pour les stabiliser.`
                : `${floor.label}. Les bornes colorées contiennent les archives : approchez-vous pour les lire.`,
            priority: future ? P.HELP : P.CONTEXT,
            mood: future ? "worried" : "talk",
            once: `floor-${floor.id}`,
        });
    });

    // 2) Aide réellement utile : souvenir presque effacé -> bouton d'action directe
    on("booth", ({ booth }) => {
        if (!booth) return;
        if (booth.clarity < 0.5) {
            say({
                text: `« ${booth.title} » n'est plus lisible qu'à ${Math.round(booth.clarity * 100)} %. Un ancrage ajoute +25 %.`,
                priority: P.HELP, mood: "worried",
                actions: [{ label: "Ancrer maintenant", run: () => click("btn-anchor") }],
            });
        } else {
            say({ text: `Borne ${booth.year} : ${booth.title}.`, priority: P.CHATTER, mood: "talk" });
        }
    });

    // 3) Erreur / blocage de saisie, avec correction proposée
    on("error", (d) => {
        if (d.code === "no-tokens") {
            const safeOk = tokens() >= 1;
            say({
                text: safeOk
                    ? `Il faut ${d.cost} jetons pour ce pari, vous en avez ${tokens()}. Le pari prudent (1 jeton, 75 %) reste possible.`
                    : "Plus aucun jeton. Ancrer les souvenirs ne coûte rien : approchez-vous d'une borne bleue.",
                priority: P.CRITICAL, mood: "worried",
                actions: safeOk ? [{ label: "Pari prudent", run: () => click("btn-bet-safe") }] : [],
            });
        } else if (d.code === "no-booth") {
            say({
                text: "Pour ancrer un souvenir, placez-vous d'abord à côté d'une borne (elle s'illumine).",
                priority: P.CRITICAL, mood: "worried",
            });
        }
    });

    // Prévention : avertir AVANT l'erreur quand on vise le pari risqué sans assez de jetons
    ["mouseenter", "focus"].forEach((evt) =>
        document.getElementById("btn-bet-risk")?.addEventListener(evt, () => {
            if (tokens() < 2) {
                say({ text: "Psst : ce pari coûte 2 jetons et vous n'en avez pas assez.", priority: P.HELP, mood: "worried" });
            }
        })
    );

    // 4) Réussite / échec d'une action
    on("success", ({ kind }) => {
        const msgs = {
            casino: "Jackpot ! Un souvenir de 2046 est plus net grâce à vous.",
            anchor: "Souvenir ancré. Il tiendra un peu plus longtemps.",
        };
        say({ text: msgs[kind] || "Bien joué !", priority: P.CONTEXT, mood: "happy" });
    });

    on("fail", () => {
        say({ text: "Raté… Le pari prudent gagne 3 fois sur 4, si vous voulez limiter les pertes.", priority: P.CONTEXT, mood: "worried" });
    });

    // 5) Inactivité prolongée : un message varié, adapté au niveau
    //    Discrète : astuces seulement, après 4 × IDLE_MS
    //    Normale  : astuces + humour, après 2 × IDLE_MS
    //    Bavarde  : astuces + humour + bavardage, après IDLE_MS
    //    Clippy   : pareil que Bavarde, plus ses relances insistantes (scheduleNag)
    let idleTimer = null;
    function resetIdle() {
        if (root.dataset.mood === "sleepy") setMood("idle");
        scheduleIdle();
    }
    function scheduleIdle() {
        clearTimeout(idleTimer);
        const factor = LEVELS[settings.level].idleFactor;
        if (!Number.isFinite(factor)) return; // Muette
        idleTimer = setTimeout(() => {
            const line = spontaneousLine();
            if (line) say({ ...line, priority: P.HELP, mood: "sleepy", spontaneous: true });
            scheduleIdle(); // s'il reste inactif, Mnémo reparlera au prochain délai
        }, IDLE_MS * factor);
    }
    ["keydown", "pointerdown", "pointermove", "wheel"].forEach((evt) =>
        window.addEventListener(evt, resetIdle, { passive: true })
    );

    // ---------------------------------------------------------------------------
    render();
    setMood("idle");
    resetIdle();

    // Petite API pour la console / les autres scripts
    window.mnemo = { say: (t) => say({ text: t, priority: P.CRITICAL, force: true }), settings };
})();
