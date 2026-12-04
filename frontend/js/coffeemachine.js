/*! litha-loader – Loader « machine à café » Litha Espresso (vanilla JS, sans dépendance) */

/* =====================================================================
   COMMENT LIRE CE FICHIER (même si vous n'avez jamais codé)
   =====================================================================

   Ce fichier fabrique une « fenêtre d'attente » (on dit : un loader) :
   pendant qu'un site web charge quelque chose, une machine à café
   dessinée remplit un verre. Quand c'est fini, le verre se penche vers
   l'écran pour « déguster » le café, puis la fenêtre disparaît.

   Le fichier est découpé en 5 parties, dans cet ordre :

     1. LE STYLE (CSS)        → les couleurs, les tailles, les animations.
                                Comme la décoration et les mouvements
                                d'un décor de théâtre.
     2. LA PALETTE            → les 3 couleurs principales, faciles à changer.
     3. LES CAFÉS             → la liste des cafés possibles (espresso,
                                cappuccino…), tirés au hasard.
     4. LE VERRE EN 3D        → le calcul mathématique qui dessine le verre
                                quand il se penche vers vous.
     5. LA « CLASSE »         → le cerveau : les boutons de commande
                                (start, setProgress, complete, stop…)
                                qu'un développeur utilise.

   Quelques mots utiles :
     - « const » / « let »    : on range une valeur dans une boîte nommée.
     - « function »           : une petite recette qu'on peut réutiliser.
     - « class »              : un plan de construction d'un objet (ici,
                                le loader) avec ses boutons de commande.
     - « this »               : « cet objet-ci » (le loader en cours).
     - « // ... » et « /* ... *​/ » : des commentaires. L'ordinateur les
                                ignore, ils sont écrits pour les humains.
   ===================================================================== */


/* =====================================================================
   PARTIE 1 — LE STYLE (CSS)
   =====================================================================
   Le CSS décrit l'APPARENCE. Ici, il est rangé dans un grand texte (entre
   deux accents graves `…`) que le programme injectera dans la page.
   Toutes les classes commencent par « lc- » (pour « litha coffee ») afin
   de ne jamais entrer en conflit avec le site de la personne qui utilise
   ce composant. */
const CSS = `

/* ---------- La fenêtre et son fond ---------- */

/* .lc-o = « overlay » : le voile sombre qui recouvre TOUTE la page,
   et qui centre la fenêtre au milieu de l'écran. Il est invisible au
   départ (opacity:0) puis apparaît en fondu. */
.lc-o{
  position:fixed;            /* collé à l'écran, même si on fait défiler */
  inset:0;                   /* occupe tout l'écran (haut, bas, gauche, droite) */
  z-index:var(--lc-z,9999);  /* passe devant tout le reste du site */
  display:grid;place-items:center; /* centre la fenêtre */
  padding:16px;
  background:rgba(20,10,5,.6);     /* voile brun foncé semi-transparent */
  backdrop-filter:blur(3px);       /* floute légèrement le site derrière */
  opacity:0;
  transition:opacity .25s          /* apparition/disparition en douceur */
}
/* Quand on ajoute la classe « on », le voile devient visible. */
.lc-o.on{opacity:1}

/* .lc-d = « dialog » : la fenêtre blanche (crème) au centre.
   Les trois variables --b, --a, --c sont les couleurs de la machine :
   --b = corps de la machine, --a = couleur d'accent (boutons, voyants),
   --c = couleur du café. Le programme les remplace par celles choisies. */
.lc-d{
  --b:#1f5a3a;--a:#2f8f4e;--c:#4a2a14;
  width:min(92vw,360px);   /* 92 % de l'écran, mais jamais plus de 360 px */
  max-height:92vh;overflow:auto;
  background:#fffaf4;color:#2b1a10;
  border-radius:20px;padding:20px 20px 24px;
  text-align:center;
  box-shadow:0 20px 60px rgba(0,0,0,.4);
  outline:none;
  font-family:system-ui,-apple-system,"Segoe UI",sans-serif
}

/* Le dessin (la machine) : s'adapte à la taille de l'écran (responsive). */
.lc-d svg{overflow:visible;width:min(60vw,240px);height:auto;max-height:42vh}

/* ---------- Les textes et la barre de progression ---------- */

.lc-t{font-size:1.05rem;font-weight:600;margin:8px 0 4px}            /* titre */
.lc-p{font-size:.9rem;opacity:.8;min-height:1.3em;font-variant-numeric:tabular-nums} /* « 42 % » */

/* La barre : un rail gris (.lc-bar) avec, dedans, une barre colorée (i). */
.lc-bar{height:6px;border-radius:3px;background:rgba(0,0,0,.12);margin:10px auto 0;overflow:hidden;max-width:240px}
/* La largeur de la barre colorée = la progression (--l va de 0 à 1). */
.lc-bar i{display:block;height:100%;width:calc(var(--l,0)*100%);background:var(--a);transition:width .4s}
/* Chargement « indéterminé » (durée inconnue) : la barre va et vient. */
.lc-ind .lc-bar i{width:40%;animation:lc-b 1.2s ease-in-out infinite}

/* Le bouton « Déguster ». */
.lc-btn{margin-top:14px;padding:10px 22px;border:0;border-radius:999px;background:var(--a);color:#fff;font:600 1rem inherit;font-family:inherit;cursor:pointer}
/* Contour visible quand on navigue au clavier (accessibilité). */
.lc-btn:focus-visible{outline:3px solid var(--b);outline-offset:2px}

/* ---------- Le café dans le verre ---------- */

/* Le café est un rectangle qu'on « écrase » en hauteur : à 0 il est vide,
   à 1 il remplit le verre. --l = progression, --f = remplissage maximal
   du café choisi (un espresso ne remplit que la moitié du verre). */
.lc-cof{transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(calc(var(--l,0)*var(--f,1)));transition:transform .4s ease}
/* Si la durée est inconnue : le verre se remplit puis se vide en boucle. */
.lc-ind .lc-cof{animation:lc-f 4s ease-in-out infinite}

/* ---------- Animations pendant la dégustation (classe « lc-sip ») ---------- */

/* La machine et le plateau reculent et deviennent flous (profondeur de champ),
   comme un appareil photo qui fait la mise au point sur le verre. */
.lc-mc,.lc-bl{transform-box:fill-box;transform-origin:50% 100%}
.lc-sip .lc-mc{animation:lc-m 3s ease-in-out forwards}
.lc-sip .lc-bl{animation:lc-bl 3s ease-in-out forwards}

/* Éléments de l'ancien verre « à plat » (cachés ci-dessous pendant la
   dégustation, car remplacés par le verre en 3D de la partie 4). */
.lc-sf{opacity:0;fill:#9a6a3e}
.lc-sip .lc-sf{animation:lc-r 3s ease-in-out forwards}
.lc-gl{transform-box:fill-box;transform-origin:50% 100%}
.lc-sip .lc-gl{display:none}   /* on cache le verre plat… */

/* La vapeur monte et grossit pendant la dégustation. */
.lc-stm{transform-box:fill-box;transform-origin:50% 100%}
.lc-sip .lc-stm{animation:lc-sx 3s ease-in-out forwards}

/* Le niveau de café baisse doucement (le temps de la gorgée). */
.lc-sip .lc-cof{transition-duration:1.2s;transition-delay:1.1s}

/* L'ombre du verre sur le plateau : elle change quand le verre bouge. */
.lc-sh{fill:rgba(0,0,0,.28);transform-box:fill-box;transform-origin:50% 50%}
.lc-sip .lc-sh{animation:lc-w 3s ease-in-out forwards}

/* Le bord du verre (vu d'en haut) apparaît en fondu. */
.lc-rim{opacity:0;fill:var(--c);stroke:rgba(255,255,255,.85);stroke-width:2}
.lc-sip .lc-rim{animation:lc-r 3s ease-in-out forwards}

/* Les petits cœurs qui s'envolent (invisibles au départ). */
.lc-hr{opacity:0;font-size:16px;fill:var(--a)}
.lc-sip .lc-hr{animation:lc-h 3s ease-out forwards}

/* ---------- Le filet de café qui coule de la machine ---------- */

/* Un trait en pointillés (6 px plein, 6 px vide) qui « défile » en continu :
   ça donne l'impression que le café coule. */
.lc-st{stroke-dasharray:6 6;animation:lc-s .45s linear infinite}
/* Quand le café est prêt, le filet disparaît. */
.lc-done .lc-st{opacity:0}

/* La vapeur : invisible tant que le café n'est pas prêt, puis elle ondule. */
.lc-sm{opacity:0;fill:none;stroke:var(--c);stroke-width:3;stroke-linecap:round}
.lc-done .lc-sm{opacity:.6;animation:lc-u 2s ease-in-out infinite}

/* ---------- Les « keyframes » : des scénarios d'animation ----------
   Un keyframe décrit un mouvement étape par étape : à 0 % (début),
   à 50 % (milieu), à 100 % (fin)… L'ordinateur calcule tout ce qui se
   passe entre les étapes. */

/* lc-f : le verre se remplit (0 → plein) puis se vide, en boucle. */
@keyframes lc-f{0%{transform:scaleY(0)}75%,90%{transform:scaleY(var(--f,1))}100%{transform:scaleY(0)}}

/* lc-m : la machine recule, rétrécit un peu, s'assombrit et devient floue. */
@keyframes lc-m{0%{transform:scale(1);filter:blur(0) brightness(1)}38%{transform:scale(.98);filter:blur(.5px) brightness(.95)}58%,80%{transform:scale(.94) translateY(-2px);filter:blur(1.8px) brightness(.78)}100%{transform:scale(1);filter:blur(0) brightness(1)}}

/* lc-bl : le plateau devient flou puis redevient net. */
@keyframes lc-bl{0%,100%{filter:blur(0)}58%,80%{filter:blur(1.6px)}}

/* lc-sx : la vapeur monte (translateY négatif = vers le haut) et grossit. */
@keyframes lc-sx{0%,100%{transform:none}58%,80%{transform:translateY(-14px) scale(1.5)}}

/* lc-w : l'ombre du verre s'étale quand il approche de vous. */
@keyframes lc-w{0%{transform:none;opacity:.6}14%{transform:scale(.9);opacity:.4}38%{transform:scale(1.2,1.4);opacity:.5}58%{transform:scale(1.7,2.4) translateY(3px);opacity:.95}78%{transform:scale(1.8,2.6) translateY(4px);opacity:1}100%{transform:none;opacity:.6}}

/* lc-r : apparition puis disparition en fondu (le bord du verre). */
@keyframes lc-r{0%,35%{opacity:0}58%,84%{opacity:1}100%{opacity:0}}

/* lc-h : les cœurs apparaissent puis s'envolent vers le haut. */
@keyframes lc-h{0%,40%{opacity:0;transform:translateY(0)}60%{opacity:1}100%{opacity:0;transform:translateY(-24px)}}

/* lc-s : fait défiler les pointillés du filet de café. */
@keyframes lc-s{to{stroke-dashoffset:-12}}

/* lc-b : la barre de chargement indéterminé glisse de gauche à droite. */
@keyframes lc-b{0%{margin-left:-40%}100%{margin-left:100%}}

/* lc-u : la vapeur ondule (monte et descend en changeant de transparence). */
@keyframes lc-u{0%,100%{transform:translateY(0);opacity:.3}50%{transform:translateY(-6px);opacity:.7}}

/* ---------- Accessibilité : réduction des animations ----------
   Certaines personnes règlent leur appareil pour ne PAS voir
   d'animations (mal de cœur, épilepsie, préférence…). Dans ce cas on
   coupe tous les mouvements et on affiche un verre à moitié plein. */
@media (prefers-reduced-motion:reduce){
  .lc-o,.lc-d *{animation:none!important;transition:none!important}
  .lc-ind .lc-cof{transform:scaleY(calc(.5*var(--f,1)))}
}`;


/* =====================================================================
   PARTIE 2 — LA PALETTE DE COULEURS
   =====================================================================
   Les couleurs s'écrivent en « hexadécimal » : # suivi de 6 caractères
   (rouge, vert, bleu). Pour changer l'allure de la machine, modifiez
   simplement ces trois lignes avec les couleurs de la charte Litha. */
export const LITHA_THEME = {
  bodyColor: '#1f5a3a',   // corps de la machine (vert foncé)
  accentColor: '#2f8f4e', // boutons, voyants, barre de progression (vert)
  coffeeColor: '#4a2a14', // café et vapeur (brun)
};


/* =====================================================================
   PARTIE 3 — LES CAFÉS (tirés au hasard)
   =====================================================================
   Chaque café est décrit par :
     id    : son identifiant (utilisé pour en forcer un : coffee: 'latte')
     name  : son nom affiché à l'écran
     cap   : le niveau de remplissage du verre, de 0 (vide) à 1 (plein)
     foam  : la couleur de la mousse/crème visible quand le verre penche
     stops : ses « couches » de couleur, DU BAS VERS LE HAUT.
             Chaque couche = [position de 0 à 1, couleur].
             Deux couches à la même position = un bord net entre elles
             (par exemple, le café en bas et la mousse blanche en haut). */
export const COFFEES = [
  { id: 'espresso', name: 'Espresso', cap: .5, foam: '#c48d52',
    stops: [[0, '#2b1609'], [.78, '#4a2a14'], [.78, '#b17b43'], [1, '#c48d52']] },
  { id: 'lungo', name: 'Lungo', cap: .85, foam: '#b07a45',
    stops: [[0, '#34190b'], [.9, '#5b3418'], [.9, '#b07a45'], [1, '#b07a45']] },
  { id: 'cappuccino', name: 'Cappuccino', cap: 1, foam: '#fbf3e6',
    stops: [[0, '#3d2010'], [.55, '#5b3418'], [.55, '#f2e4d0'], [1, '#fbf3e6']] },
  { id: 'latte', name: 'Latte', cap: 1, foam: '#f6ecdd',
    stops: [[0, '#4a2a14'], [.25, '#6b4226'], [.25, '#d2ae86'], [.8, '#e6c9a6'], [.8, '#f6ecdd'], [1, '#f6ecdd']] },
  { id: 'macchiato', name: 'Macchiato', cap: .6, foam: '#f8f0e3',
    stops: [[0, '#2f170a'], [.8, '#4a2a14'], [.8, '#f3e7d6'], [1, '#f8f0e3']] },
  { id: 'mocha', name: 'Moka', cap: 1, foam: '#f8eddc',
    stops: [[0, '#2b140c'], [.35, '#4a2412'], [.35, '#6e4126'], [.7, '#8a5530'], [.7, '#f1e3cf'], [1, '#f8eddc']] },
];

// Mémoire du dernier café servi, pour ne pas servir deux fois le même de suite.
let lastCoffee = null;

// Compteur qui donne un numéro unique à chaque fenêtre créée (voir _build).
let uid = 0;


/* =====================================================================
   PARTIE 4 — LE VERRE EN 3D
   =====================================================================
   Un écran est plat (2D). Pour que le verre ait l'air de se pencher vers
   vous, on le dessine « comme une vraie forme en 3D » puis on calcule
   où chacun de ses points apparaît sur l'écran. C'est le principe des
   jeux vidéo, en beaucoup plus simple.

   Notre verre est un cylindre (un tube) : on le décrit avec des cercles
   (« anneaux ») empilés — le bord du haut, le fond, la surface du café.
   Vu en biais, un cercle ressemble à une ellipse (un ovale) : plus le
   verre se penche vers vous, plus l'ovale s'arrondit.

   Cette partie est appelée à CHAQUE image de l'animation (environ 60 fois
   par seconde) pour redessiner le verre à son nouvel angle. */

/* Le scénario du mouvement du verre pendant la dégustation.
   Chaque ligne = [moment, décalage, hauteur, taille, inclinaison].
     moment      : de 0 (début) à 1 (fin de l'animation)
     décalage    : déplacement vers la gauche (négatif) ou la droite
     hauteur     : déplacement vers le haut (négatif) ou le bas
     taille      : 1 = taille normale, 1.5 = une fois et demie plus gros
     inclinaison : angle en degrés dont le verre se penche vers vous
   Lecture : au début tout est « normal » ; vers 58 % de l'animation le
   verre est gros, remonté, et penché à 50° ; à la fin, il revient. */
const KF = [[0,0,0,1,0],[.14,-2,-8,1.1,4],[.38,-6,-13,1.42,20],[.58,-4,-22,1.52,50],[.78,-4,-24,1.55,56],[1,0,0,1,0]];

/* « Adoucisseur » : transforme un progrès de 0 à 1 en une courbe en S
   (démarrage lent, milieu rapide, arrivée lente). Rend le mouvement
   naturel au lieu de mécanique. */
const sm = (k) => k * k * (3 - 2 * k);

/* pose(u) : à un moment donné u (0 → 1), dit où se trouve le verre.
   Elle cherche entre quelles deux lignes de KF on se situe, puis calcule
   une valeur intermédiaire (c'est ce qu'on appelle « interpoler »).
   Renvoie : [décalage, hauteur, taille, inclinaison]. */
function pose(u) {
  for (let i = 1; i < KF.length; i++) {
    if (u <= KF[i][0]) {
      const a = KF[i - 1], b = KF[i];            // l'étape d'avant et l'étape d'après
      const k = sm((u - a[0]) / (b[0] - a[0]));  // où on en est entre les deux (0 → 1)
      return [1, 2, 3, 4].map((j) => a[j] + (b[j] - a[j]) * k); // valeur intermédiaire
    }
  }
  return [0, 0, 1, 0]; // sécurité : position de repos
}

/* level(u) : le niveau de café dans le verre pendant la dégustation.
   Plein jusqu'à 35 % de l'animation, puis il baisse doucement jusqu'à 35 %
   de sa hauteur (à 75 % de l'animation) : c'est la gorgée. */
const level = (u) => (u < .35 ? 1 : u > .75 ? .35 : 1 - .65 * sm((u - .35) / .4));

/* Outils géométriques pour dessiner le contour du verre. L'idée : on a
   plein de points (ceux du bord du haut et du fond). Le contour visible
   est la forme qui les entoure tous, comme un élastique tendu autour de
   clous : c'est ce qu'on appelle l'« enveloppe convexe ». */

// cross : dit de quel côté tourne un virage entre trois points (gauche ou droite).
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

// hull : trouve l'enveloppe (le contour) d'un nuage de points.
function hull(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); // points triés de gauche à droite
  const h = [];
  for (const pass of [0, 1]) {            // 1er passage : contour du bas ; 2e : contour du haut
    const st = [];
    for (const q of pass ? p.slice().reverse() : p) {
      // On retire les points qui « rentrent » à l'intérieur : ils ne font pas partie du contour.
      while (st.length > 1 && cross(st[st.length - 2], st[st.length - 1], q) <= 0) st.pop();
      st.push(q);
    }
    st.pop();
    h.push(...st);
  }
  return h;
}

// path : transforme une liste de points en « instructions de dessin » SVG
// (M = poser le crayon, L = tracer une ligne, Z = fermer la forme).
const path = (pts) => 'M' + pts.map((q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z';

/* Les dimensions du verre (en unités du dessin) :
     GH = hauteur du verre              RT = rayon du haut
     RB = rayon du fond (= RT : parois droites, c'est un cylindre)
     SE / CE = sinus / cosinus de l'angle de vue (on regarde le verre
               très légèrement d'en haut, ce qui donne le petit ovale du bord)
     N  = nombre de points utilisés pour dessiner un cercle (36 = bien rond) */
const GH = 58.3, RT = 28, RB = 28, SE = .143, CE = .99, N = 36;

/* drawGlass : dessine le verre à l'instant u (0 → 1) de l'animation.
     q   = outil pour retrouver un élément du dessin
     u   = avancement de l'animation
     cap = remplissage maximal du café choisi */
function drawGlass(q, u, cap) {
  // 1) Où est le verre, et de quel angle est-il penché à cet instant ?
  const [tx, ty, sc, a] = pose(u);               // décalage, hauteur, taille, inclinaison
  const A = a * Math.PI / 180;                   // on convertit les degrés en radians (unité des maths)
  const cA = Math.cos(A), sA = Math.sin(A);      // cosinus et sinus de l'inclinaison

  // 2) pr : « projeter » = transformer un point 3D (x, y, z) en point d'écran 2D.
  //    x = gauche/droite, y = haut/bas, z = profondeur (vers vous).
  const pr = (x, y, z) => {
    // On penche le verre vers vous (rotation autour de l'axe horizontal)…
    const y1 = y * cA - z * sA, z1 = y * sA + z * cA;
    // …puis on tient compte de notre angle de vue.
    const up = y1 * CE - z1 * SE, zc = z1 * CE + y1 * SE;
    // Perspective : ce qui est plus proche de vous paraît plus grand.
    const k = sc / (1 - zc / 320);
    // Position finale sur l'écran (103 = milieu de la machine, 225.7 = le plateau).
    return [103 + tx + x * k, 225.7 + ty - up * k];
  };

  // 3) rad : le rayon du verre à une hauteur y (constant ici, car parois droites).
  const rad = (y) => RB + (RT - RB) * y / GH;

  // 4) ring : fabrique un cercle (anneau) de rayon r à la hauteur y,
  //    composé de N points, déjà projetés à l'écran.
  const ring = (r, y) => Array.from({ length: N }, (_, i) => {
    const f = i / N * 2 * Math.PI;              // angle du point sur le cercle
    return pr(r * Math.cos(f), y, r * Math.sin(f));
  });

  // 5) Les formes à dessiner :
  //    yc   = hauteur actuelle du café     top  = bord du haut du verre
  //    bot  = fond du verre                surf = surface du café
  const yc = level(u) * cap * GH, top = ring(RT, GH), bot = ring(RB, 0), surf = ring(rad(yc), yc);

  // 6) set : applique une forme à l'un des 8 morceaux du dessin (lc-g0 … lc-g7).
  const set = (c, pts) => q('.lc-g' + c).setAttribute('d', path(pts));
  const body = hull(bot.concat(top));           // contour extérieur du verre

  set(0, body);                                 // 0 : le verre (vitre translucide)
  set(1, hull(bot.concat(surf)));               // 1 : le café (du fond jusqu'à sa surface)
  set(2, surf);                                 // 2 : la surface du café
  set(3, ring(rad(yc) * .86, yc));              // 3 : la mousse / crème, un peu plus petite
  set(4, body);                                 // 4 : l'ombrage qui donne du volume
  set(5, ring(RT * .91, GH));                   // 5 : l'intérieur du bord (épaisseur du verre)
  set(6, top);                                  // 6 : le bord du verre
  set(7, body);                                 // 7 : le trait de contour

  // La mousse devient visible progressivement à mesure que le verre se penche.
  q('.lc-g3').setAttribute('fill-opacity', Math.min(1, a / 28));
}


/* =====================================================================
   PARTIE 5 — LA CLASSE « LithaLoader » (le cerveau)
   =====================================================================
   C'est ce qu'un développeur utilise. Exemple d'utilisation :

       const loader = new LithaLoader();   // on crée le loader
       loader.start();                     // on l'affiche
       loader.setProgress(60);             // on indique « 60 % chargé »
       loader.complete();                  // c'est fini : le café est prêt

   Le loader vit toujours dans l'un de ces 4 états (this.state) :
       'closed'   → fermé, rien n'est affiché
       'loading'  → en cours de chargement
       'done'     → chargement fini, café prêt
       'tasting'  → animation de dégustation en cours */
export class LithaLoader {

  /* ---- constructor : appelé UNE fois, à la création (new LithaLoader()) ----
     Il enregistre les réglages. « options » = les réglages donnés par le
     développeur ; ceux qu'il ne donne pas gardent la valeur par défaut. */
  constructor(options = {}) {
    this.o = {
      coffee: 'random',  // 'random' = café au hasard, ou l'id d'un café précis (ex. 'latte')
      coffees: null,     // liste de cafés personnalisée (même format que COFFEES)
      title: null,       // titre pendant le chargement (par défaut : « Votre <café> se prépare… »)
      doneText: null,    // texte à la fin (par défaut : « Votre <café> est prêt ! »)
      doneButton: 'Déguster',   // texte du bouton
      brandText: 'LITHA',       // grand mot écrit sur la machine
      subText: 'ESPRESSO',      // petit mot écrit sous le grand
      ...LITHA_THEME,           // les 3 couleurs (bodyColor, accentColor, coffeeColor)
      showPercent: true,        // afficher « 42 % » sous la barre ?
      autoClose: 1800,   // millisecondes d'attente après la fin avant de déguster ; 0 = attendre un clic
      tasting: true,     // jouer l'animation de dégustation avant de fermer ?
      sipText: 'Miam, quel délice !', // texte pendant la dégustation
      closable: false,   // la touche Échap peut-elle fermer la fenêtre ?
      zIndex: 9999,      // « hauteur » d'empilement (plus grand = plus devant)
      container: null,   // où placer la fenêtre (par défaut : tout le document)
      onClose: null,     // fonction appelée quand la fenêtre se ferme (facultatif)
      ...options,        // les réglages du développeur écrasent les valeurs par défaut
    };
    this.el = null;          // la fenêtre (pas encore créée)
    this.progress = null;    // la progression (pas encore connue)
    this.state = 'closed';   // état de départ : fermé
  }

  /* ---- _build : fabrique la fenêtre (le « décor ») ----
     Le « _ » au début du nom signifie : « usage interne, ne pas appeler
     directement ». Appelée automatiquement par start(). */
  _build() {

    // 1) On injecte le style (la partie 1) dans la page, une seule fois.
    if (!document.getElementById('lc-style')) {
      const s = document.createElement('style');
      s.id = 'lc-style';
      s.textContent = CSS;
      document.head.appendChild(s);
    }

    // 2) On prépare un identifiant unique (lc1, lc2…) : si plusieurs loaders
    //    existent, leurs dessins ne se mélangent pas.
    const o = this.o, id = 'lc' + ++uid;

    // 3) On crée le voile sombre qui recouvrira la page.
    const ov = document.createElement('div');
    ov.className = 'lc-o';
    ov.style.setProperty('--lc-z', o.zIndex);

    // 4) On écrit le contenu de la fenêtre en HTML + SVG.
    //    Le SVG est un dessin fait de formes (rectangles, cercles, ovales…).
    //    ATTENTION à l'ordre : ce qui est écrit EN DERNIER est dessiné
    //    DEVANT. C'est pourquoi le verre est tout à la fin : il est au
    //    premier plan, devant la machine, la vapeur et les cœurs.
    ov.innerHTML = `
<div class="lc-d lc-ind" role="dialog" aria-modal="true" aria-labelledby="${id}t" tabindex="-1">
<svg viewBox="0 0 240 250" aria-hidden="true" focusable="false">

<!-- Les « fournitures » du dessin, déclarées d'avance : -->
<defs>
  <!-- k : dégradé vertical = les COUCHES de couleur du café (rempli plus bas par le code) -->
  <linearGradient id="${id}k" x1="0" y1="1" x2="0" y2="0"></linearGradient>
  <!-- g : dégradé horizontal blanc → noir transparent = effet « verre rond » (reflet à gauche, ombre à droite) -->
  <linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".3" stop-color="#fff" stop-opacity=".08"/><stop offset=".75" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
  <!-- c : un « moule » en forme de verre, pour que le café ne dépasse jamais -->
  <clipPath id="${id}c"><path d="M75 168h56v56q0 5-5 5h-46q-5 0-5-5z"/></clipPath>
</defs>

<!-- LA MACHINE (groupe « lc-mc ») -->
<g class="lc-mc">
  <rect x="28" y="14" width="150" height="215" rx="16" fill="var(--b)"/>      <!-- corps de la machine -->
  <rect x="42" y="28" width="122" height="44" rx="8" fill="rgba(0,0,0,.25)"/>  <!-- écran sombre -->
  <text x="103" y="49" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="system-ui,sans-serif" class="lc-br"></text> <!-- texte « LITHA » -->
  <text x="103" y="64" text-anchor="middle" font-size="9" letter-spacing="3" fill="#fff" fill-opacity=".75" font-family="system-ui,sans-serif" class="lc-sb"></text> <!-- texte « ESPRESSO » -->
  <circle cx="60" cy="92" r="7" fill="var(--a)"/><circle cx="84" cy="92" r="7" fill="rgba(255,255,255,.35)"/> <!-- deux voyants -->
  <rect x="64" y="108" width="78" height="26" rx="6" fill="rgba(0,0,0,.3)"/>   <!-- zone de la buse -->
  <rect x="95" y="134" width="16" height="14" rx="3" fill="#bbb"/>             <!-- buse grise -->
  <line class="lc-st" x1="103" y1="148" x2="103" y2="205" stroke="var(--c)" stroke-width="4"/> <!-- filet de café qui coule -->
</g>

<!-- Le plateau sur lequel est posé le verre -->
<g class="lc-bl"><rect x="14" y="229" width="178" height="12" rx="5" fill="var(--b)"/></g>

<!-- L'ombre du verre sur le plateau -->
<ellipse class="lc-sh" cx="103" cy="229" rx="30" ry="4"/>

<!-- La vapeur : deux petites courbes -->
<g class="lc-stm"><path class="lc-sm" d="M92 160q-6-9 0-17t0-15"/><path class="lc-sm" d="M114 160q-6-9 0-17t0-15"/></g>

<!-- Les deux cœurs de la dégustation (invisibles tant qu'on ne déguste pas) -->
<text class="lc-hr" x="140" y="140">♥</text><text class="lc-hr" x="150" y="160" font-size="11">♥</text>

<!-- LE VERRE « AU REPOS » (pendant le chargement) : dessin à plat -->
<g class="lc-gl">
  <path d="M75 168h56v56q0 5-5 5h-46q-5 0-5-5z" fill="rgba(255,255,255,.35)"/>  <!-- vitre -->
  <rect class="lc-cof" x="75" y="168" width="56" height="61" fill="url(#${id}k)" clip-path="url(#${id}c)"/> <!-- café (qui monte) -->
  <path d="M75 168h56v56q0 5-5 5h-46q-5 0-5-5z" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="2"/> <!-- contour -->
  <rect x="75" y="168" width="56" height="61" fill="url(#${id}g)" clip-path="url(#${id}c)"/> <!-- ombrage -->
  <ellipse cx="103" cy="226" rx="26" ry="4" fill="rgba(0,0,0,.18)"/>             <!-- fond du verre -->
  <ellipse cx="103" cy="168" rx="28" ry="4" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.6"/>   <!-- bord du haut -->
  <ellipse cx="103" cy="168.4" rx="25.5" ry="3.1" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1"/> <!-- épaisseur du verre -->
  <ellipse class="lc-rim" cx="103" cy="168" rx="28" ry="6"/>
  <ellipse class="lc-sf" cx="103" cy="170" rx="22" ry="3.6"/>
</g>

<!-- LE VERRE EN 3D (utilisé seulement pendant la dégustation, caché au départ).
     Ses 8 morceaux (lc-g0 à lc-g7) sont redessinés à chaque image par drawGlass. -->
<g class="lc-dg" style="display:none">
  <path class="lc-g0" fill="rgba(255,255,255,.3)"/>  <!-- vitre -->
  <path class="lc-g1" fill="url(#${id}k)"/>          <!-- café en couches -->
  <path class="lc-g2" fill="var(--c)"/>              <!-- surface du café -->
  <path class="lc-g3" fill="#9a6a3e"/>               <!-- mousse / crème -->
  <path class="lc-g4" fill="url(#${id}g)"/>          <!-- ombrage -->
  <path class="lc-g5" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1"/>   <!-- épaisseur du verre -->
  <path class="lc-g6" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.6"/>  <!-- bord du verre -->
  <path class="lc-g7" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="2" stroke-linejoin="round"/> <!-- contour -->
</g>
</svg>

<!-- Sous le dessin : le titre, la barre de progression, le pourcentage, le bouton -->
<div class="lc-t" id="${id}t"></div>
<div class="lc-bar" role="progressbar" aria-labelledby="${id}t" aria-valuemin="0" aria-valuemax="100"><i></i></div>
<div class="lc-p" role="status" aria-live="polite"></div>
<button type="button" class="lc-btn" hidden></button>
</div>`;

    // 5) On garde en mémoire la fenêtre (this.el), la boîte blanche (this.d),
    //    et un petit outil (this.q) pour retrouver n'importe quel élément dedans.
    this.el = ov;
    this.d = ov.firstElementChild;
    this.q = (s) => ov.querySelector(s);

    // 6) On applique les couleurs choisies.
    this.d.style.setProperty('--b', o.bodyColor);
    this.d.style.setProperty('--a', o.accentColor);
    this.d.style.setProperty('--c', o.coffeeColor);

    // 7) CHOIX DU CAFÉ.
    //    On prend la liste fournie par le développeur, sinon notre liste COFFEES.
    const list = o.coffees && o.coffees.length ? o.coffees : COFFEES;
    //    Si un café précis est demandé (ex. 'latte'), on le cherche…
    let t = list.find((c) => c.id === o.coffee);
    //    …sinon on tire au hasard, en évitant de resservir le même que la dernière fois.
    if (!t) {
      do t = list[Math.floor(Math.random() * list.length)]; while (list.length > 1 && t.id === lastCoffee);
    }
    lastCoffee = t.id;   // on mémorise ce choix pour la prochaine fois
    this.type = t;       // le café servi cette fois-ci

    // 8) On peint le café choisi : couches de couleur, niveau maximal, mousse.
    this.q('linearGradient[id$="k"]').innerHTML = t.stops
      .map(([off, col]) => `<stop offset="${off}" stop-color="${col}"/>`).join('');
    this.d.style.setProperty('--f', t.cap);
    this.q('.lc-g2').setAttribute('fill', t.stops[t.stops.length - 1][1]);
    this.q('.lc-g3').setAttribute('fill', t.foam);

    // 9) On écrit les textes (marque, bouton).
    this.q('.lc-br').textContent = o.brandText;
    this.q('.lc-sb').textContent = o.subText;
    this.q('.lc-btn').textContent = o.doneButton;

    // 10) Un clic sur « Déguster » lance la dégustation.
    this.q('.lc-btn').addEventListener('click', () => this.taste());

    // 11) Gestion du clavier :
    //     - Échap ferme la fenêtre (si l'option « closable » est activée) ;
    //     - Tab est bloqué : le curseur reste dans la fenêtre (accessibilité,
    //       pour qu'on ne puisse pas cliquer sur la page cachée derrière).
    ov.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && o.closable) this.stop();
      else if (e.key === 'Tab') {
        e.preventDefault();
        const b = this.q('.lc-btn');
        (b.hidden ? this.d : b).focus();
      }
    });
  }

  /* ---- start : OUVRE le loader ----
     Sans progression connue, la barre va et vient (« durée indéterminée »)
     jusqu'au premier appel à setProgress. On peut lui donner un titre. */
  start(title) {
    clearTimeout(this._t);   // on annule d'éventuels minuteurs précédents
    if (this.state === 'closed') {
      // Le loader était fermé : on fabrique la fenêtre et on l'ajoute à la page.
      this._build();
      this._prev = document.activeElement;   // on retient où était le curseur pour le lui rendre ensuite
      (this.o.container || document.body).appendChild(this.el);
      requestAnimationFrame(() => this.el && this.el.classList.add('on')); // apparition en fondu
      this.d.focus();
    }
    this.state = 'loading';
    this.progress = null;
    this.q('.lc-t').textContent = title || this.o.title || `Votre ${this.type.name.toLowerCase()} se prépare…`;
    this.q('.lc-btn').hidden = true;
    cancelAnimationFrame(this._raf);                       // on arrête une éventuelle animation 3D
    if (this.el) this.q('.lc-dg').style.display = 'none';  // on recache le verre 3D
    this.d.classList.remove('lc-done', 'lc-sip');          // on enlève les « étiquettes » de fin / dégustation
    this.d.classList.add('lc-ind');                        // on remet le mode « durée indéterminée »
    this.q('.lc-bar').removeAttribute('aria-valuenow');
    this.q('.lc-p').textContent = '';
    return this;   // permet d'enchaîner : loader.start().setProgress(10)
  }

  /* ---- setProgress : indique la PROGRESSION RÉELLE, de 0 à 100 ----
     Le verre se remplit en fonction. À 100, le café est servi (complete). */
  setProgress(value) {
    if (this.state !== 'loading') this.start();       // si pas encore ouvert, on ouvre
    const v = Math.max(0, Math.min(100, Number(value) || 0)); // on force la valeur entre 0 et 100
    this.progress = v;
    this.d.classList.remove('lc-ind');                 // fin du mode « durée indéterminée »
    this.d.style.setProperty('--l', v / 100);          // niveau du verre et de la barre (0 → 1)
    this.q('.lc-bar').setAttribute('aria-valuenow', Math.round(v)); // information pour les lecteurs d'écran
    if (this.o.showPercent) this.q('.lc-p').textContent = Math.round(v) + ' %';
    if (v >= 100) this.complete();                     // 100 % = terminé
    return this;
  }

  /* ---- complete : le chargement est TERMINÉ, le café est prêt ----
     On affiche le message de fin et le bouton « Déguster ».
     Si autoClose > 0, la dégustation démarre toute seule après ce délai. */
  complete() {
    if (this.state !== 'loading') return this;   // rien à faire si on n'était pas en chargement
    this.state = 'done';
    this.d.classList.remove('lc-ind');
    this.d.classList.add('lc-done');             // la vapeur apparaît, le filet de café s'arrête
    this.d.style.setProperty('--l', 1);          // verre complètement rempli
    this.q('.lc-bar').setAttribute('aria-valuenow', 100);
    this.q('.lc-t').textContent = this.o.doneText || `Votre ${this.type.name.toLowerCase()} est prêt !`;
    this.q('.lc-p').textContent = this.o.showPercent ? '100 %' : '';
    const b = this.q('.lc-btn');
    b.hidden = false;                            // on montre le bouton
    b.focus();
    if (this.o.autoClose > 0) this._t = setTimeout(() => this.taste(), this.o.autoClose);
    return this;
  }

  /* ---- taste : l'animation de DÉGUSTATION, puis fermeture ----
     Le verre s'approche de vous et se penche, on boit une gorgée,
     puis la fenêtre se ferme. */
  taste() {
    if (this.state !== 'done') return this;      // on ne déguste qu'un café déjà prêt
    clearTimeout(this._t);
    // Une personne a-t-elle demandé « pas d'animations » dans ses réglages ?
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Si oui (ou si l'option est désactivée), on ferme directement, sans animation.
    if (!this.o.tasting || reduce) return this.stop();

    this.state = 'tasting';
    this.q('.lc-btn').hidden = true;
    this.q('.lc-t').textContent = this.o.sipText;
    this.q('.lc-p').textContent = '';
    this.d.style.setProperty('--l', 0.3);        // la barre redescend (le café se boit)
    this._t0 = performance.now();                // heure de départ de l'animation
    this.q('.lc-dg').style.display = '';         // on MONTRE le verre 3D…
    drawGlass(this.q, 0, this.type.cap);         // …déjà dessiné à sa position de départ
    this.d.classList.add('lc-sip');              // ça déclenche les animations CSS (flou, vapeur, cœurs…)

    // tick : appelée à chaque image (~60 fois/s) pour redessiner le verre.
    const tick = (now) => {
      if (this.state !== 'tasting') return;                  // on s'arrête si on a fermé entre-temps
      const u = Math.min(1, (now - this._t0) / 3000);        // avancement de 0 à 1 sur 3 secondes
      drawGlass(this.q, u, this.type.cap);                   // on redessine le verre à ce moment
      if (u < 1) this._raf = requestAnimationFrame(tick);    // pas fini ? on recommence à l'image suivante
    };
    this._raf = requestAnimationFrame(tick);
    this._t = setTimeout(() => this.stop(), 3200);           // fermeture 3,2 s plus tard
    return this;
  }

  /* ---- stop : FERME le loader immédiatement (avec un fondu) ----
     Utile aussi en cas d'erreur de chargement. */
  stop() {
    if (this.state === 'closed') return this;    // déjà fermé : rien à faire
    clearTimeout(this._t);
    cancelAnimationFrame(this._raf);
    const el = this.el;
    this.state = 'closed';
    this.el = null;
    el.classList.remove('on');                   // lance le fondu de disparition
    setTimeout(() => el.remove(), 260);          // on retire la fenêtre quand le fondu est fini
    if (this._prev && this._prev.focus) this._prev.focus();   // on rend le curseur où il était
    if (typeof this.o.onClose === 'function') this.o.onClose(); // on prévient le développeur
    return this;
  }

  /* ---- wrap : raccourci pratique pour attendre une « promesse » ----
     Une promesse est un travail qui se termine plus tard (par exemple le
     chargement de données). wrap affiche le loader, attend la fin du
     travail, puis sert le café. En cas d'erreur, il ferme et transmet l'erreur.
     Exemple : await loader.wrap(fetch('/api/data')); */
  async wrap(promise) {
    this.start();
    try {
      const r = await promise;   // on attend que le travail soit fini
      this.complete();           // succès : le café est prêt
      return r;
    } catch (e) {
      this.stop();               // échec : on ferme
      throw e;                   // et on transmet l'erreur
    }
  }

  /* ---- isOpen : « vrai » si la fenêtre est actuellement affichée ---- */
  get isOpen() { return this.state !== 'closed'; }
}

// Export « par défaut » : permet d'écrire  import LithaLoader from 'litha-loader'
export default LithaLoader;
