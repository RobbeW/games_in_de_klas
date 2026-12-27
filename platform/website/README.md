# Website · P8

Open de [Game Studio](../studio/index.html), kies Mijn game en daarna Website. Links staan `index.html` en `style.css`, rechts de echte pagina. Die volgt je code na een korte pauze in het typen.

`check.js` zoekt veelgemaakte fouten en noemt de regel: een tag die niet gesloten is, een vergeten aanhalingsteken, accolade, dubbelpunt of puntkomma, geen plek voor de game, scripts in HTML en bestanden van internet. Het leest enkel tekst en verandert niets. Het is geen volledige HTML- of CSS-controle: een onbekende kleur of eigenschap krijgt geen melding.

De blokken staan in `studio/lessons.js` (`CARDS` en `CATEGORIES`). De pagina draait afgeschermd via `GikPreview` (P3).

    node --test platform/website/test.cjs
