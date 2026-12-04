# litha-chargement-machine-a-cafe

Un loader animé en forme de machine à café, dessiné sur `<canvas>`.
Le café coule dans la tasse au rythme de la progression, puis de la vapeur s'en échappe.

- JavaScript sans dépendance, utilisable avec une simple balise `<script>` ou via `import` / `require`
- Dessiné entièrement en Canvas 2D : pas d'image, pas de CSS
- 4 recettes : Espresso, Cappuccino, Latte, Moka
- S'adapte à la taille demandée en gardant ses proportions

Créé pendant la Nuit de l'Info 2026.

## Installation

```bash
npm install litha-chargement-machine-a-cafe
```

## Utilisation rapide

### Avec un bundler (Vite, webpack, Parcel…)

```js
import { pickTransitionCoffee, drawCoffeeMachineCanvas } from "litha-chargement-machine-a-cafe";
// ou : const { pickTransitionCoffee, drawCoffeeMachineCanvas } = require("litha-chargement-machine-a-cafe");

const canvas = document.getElementById("loader");
const ctx = canvas.getContext("2d");

pickTransitionCoffee(); // choisit une recette au hasard

let tick = 0;
function frame() {
  tick += 1;
  const progress = Math.min(1, tick / 240); // 0 → 1 en environ 4 s

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawCoffeeMachineCanvas(ctx, 0, 0, canvas.width, canvas.height, progress, tick);

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
```

### Sans bundler : une simple balise `<script>`

Le fichier s'utilise directement dans une page HTML, même ouverte en double-cliquant dessus (`file://`).
Les fonctions deviennent alors globales.

```html
<meta charset="UTF-8"> <!-- nécessaire pour les accents du texte « PRÊT · 100% » -->
<canvas id="loader" width="320" height="500"></canvas>

<!-- depuis node_modules… -->
<script src="node_modules/litha-chargement-machine-a-cafe/coffee-transition.js"></script>
<!-- …ou depuis un CDN -->
<!-- <script src="https://unpkg.com/litha-chargement-machine-a-cafe"></script> -->

<script>
  const ctx = document.getElementById("loader").getContext("2d");
  pickTransitionCoffee();
  drawCoffeeMachineCanvas(ctx, 0, 0, 320, 500, 0.6, 0);
</script>
```

Cette méthode déclare des globales nommées `TRANSITION_COFFEES`, `pickTransitionCoffee`,
`drawCoffeeMachineCanvas`, `drawSteamWisp` et `roundRectPath` : évite d'utiliser ces noms ailleurs dans ta page.

## API

### `drawCoffeeMachineCanvas(ctx, x, y, width, height, progress, tick)`

Dessine une image de l'animation. Appelle-la à chaque frame.

| Paramètre  | Type                       | Description                                                          |
|------------|----------------------------|----------------------------------------------------------------------|
| `ctx`      | `CanvasRenderingContext2D` | Le contexte du canvas                                                |
| `x`, `y`   | `number`                   | Coin haut gauche de la zone de dessin                                |
| `width`    | `number`                   | Largeur de la zone                                                   |
| `height`   | `number`                   | Hauteur de la zone                                                   |
| `progress` | `number`                   | Avancement de `0` à `1` (les valeurs hors limites sont ramenées dans l'intervalle) |
| `tick`     | `number`                   | Compteur de frames, qui sert à animer la vapeur                      |

La machine est centrée dans la zone, avec un ratio d'environ 176 × 290.
La vapeur apparaît au-delà de 35 % de progression ; à 100 %, le texte affiche « PRÊT ».
L'état du contexte (couleurs, transformations) est sauvegardé puis restauré : la fonction ne modifie pas le reste de ton dessin.

### `pickTransitionCoffee()`

Choisit une recette au hasard, jamais deux fois la même d'affilée, et la renvoie.
Les appels suivants à `drawCoffeeMachineCanvas` utilisent cette recette.

```js
const coffee = pickTransitionCoffee();
console.log(coffee.name); // "LATTE"
```

### `TRANSITION_COFFEES`

Le tableau des recettes disponibles. Chaque recette a cette forme :

```js
{
  name: "ESPRESSO",      // nom affiché sur la machine
  cap: 0.55,             // niveau de remplissage final de la tasse (0 à 1)
  stops: [               // dégradé du café, du fond vers la surface
    [0, "#2b1609"],
    [0.78, "#4a2a14"],
    [1, "#c48d52"]
  ]
}
```

## Exemple : afficher le loader pendant un chargement

```js
import { pickTransitionCoffee, drawCoffeeMachineCanvas } from "litha-chargement-machine-a-cafe";

async function withCoffee(canvas, promise) {
  const ctx = canvas.getContext("2d");
  let tick = 0;
  let progress = 0;
  let running = true;

  pickTransitionCoffee();

  (function frame() {
    if (!running) return;
    tick += 1;
    // avance vers 90 % tant que la promesse n'est pas résolue
    progress += (0.9 - progress) * 0.02;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawCoffeeMachineCanvas(ctx, 0, 0, canvas.width, canvas.height, progress, tick);
    requestAnimationFrame(frame);
  })();

  try {
    return await promise;
  } finally {
    running = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawCoffeeMachineCanvas(ctx, 0, 0, canvas.width, canvas.height, 1, tick);
  }
}

const data = await withCoffee(document.querySelector("#loader"), fetch("/api").then(r => r.json()));
```

## Compatibilité

Tous les navigateurs qui gèrent Canvas 2D et ES2015 (`const`, fonctions fléchées).
Le paquet s'importe aussi sous Node.js, avec `require` ou `import` (pour lire `TRANSITION_COFFEES`, par exemple), mais le dessin demande un canvas.

## Licence

MIT

##### Défi CESI -- Mascotte

On a créé une mascotte s'appelant Mnémo qui donne des conseils, fait des blagues, ou autre en fonction des déplacements de l'utilisateur.
Ily a un menu avec un slider en bas à droite qui peut être activé et désactivé via un bouton.