# Vaardigheden

Elke vaardigheid heeft drie stappen: **Voorbeeld** (kijk bij Super Marcus en voorspel), **Oefening** (doe na op de maan, eerst met blokken en dan met code) en **Mijn game** (maak je eigen versie). Er zijn 31 vaardigheden in één vaste volgorde. Zie `design/exercise-roadmap.md`.

| Bestand | Wat het doet |
| --- | --- |
| `data.js` | De vaardigheden, oefeningen, teksten, hints en controles. Een nieuwe vaardigheid voeg je hier toe. |
| `kit.js` | Tekeningen, tegels, levels en achtergronden uit de MakeCode-versies van Super Marcus en Crashing Astromo. Gemaakt door een script; niet met de hand wijzigen. |
| `voorbeelden.js` | Beide games volledig, als kopie te openen op de projectpagina. |
| `logic.js` | Blokken naar JavaScript, code met vakken, een regel kopiëren naar Mijn game en de metingen (lopen, vallen, bereikbaarheid). Geen scherm nodig. |
| `snap.js` | Werkblad met blokken die aan elkaar klikken: muis, vinger en toetsenbord. |
| `marked.js` | Code waarin enkel de gemarkeerde vakken te wijzigen zijn. |
| `skills.css` | Uiterlijk, met de tokens van `studio/style.css`. |
| `oud-project.cjs` | Enkel voor tests: een project van vóór de vaardigheden. |

## Afspraken

- Soorten oefening: `teken`, `wereld`, `blokken`, `code` en `pagina` (HTML of CSS met vakken; `page()` geeft het voorbeeld). `measured` betekent dat de spelmotor de sprong meet; andere oefeningen hebben een eigen `check`.
- Het concept van een oefening staat in `exercises[id].draft`. Bij blokken en levels is dat JSON.
- Past oude of eigen code niet in de vakken, dan opent de gewone editor. Er gaat niets verloren.
- Antwoorden bij Voorbeeld staan in `exercises["kijk-<vaardigheid>"]`. Mijn game vraagt geen uitleg. "In mijn game" volgt uit de code en het level (`own` in `data.js`).
- Nieuwe projecten en oefenkamers met voorwerpen hebben `rules: "code"`: voorwerpen en vijanden doen niets tot de leerling ze programmeert met `game.onTouch`. Oudere kamers houden hun vaste gedrag.
- Voorbeeld gebruikt de echte levels, tekeningen en getallen uit MakeCode: tegels van 16 pixels, snelheid 100, zwaartekracht 350, sprong −150 (Marcus) of −185 (Astromo).
- `extra` is code die in het venster meeloopt en niet van de leerling is: de houdingen bij springen en omkijken. Vaardigheid 21 leert ze zelf maken.
- Projecten hebben een `courseVersion`. `vaardigheden-1` opent met tegels van 8 pixels. `refresh` zet daar enkel oefeningen terug die niet meer passen; de eigen game en de voortgang blijven.
- Alle vaardigheden volgen elkaar op, van 1 tot 31. De Studio noemt er geen enkele optioneel. Een leerling kan in de lijst altijd zelf een andere openen.
- Regels voor beweging, tegels en gooien: `game.onUpdate`, `game.onTile`, `game.onHit`, `player.throw` en `ding.x/y/vx/vy`. Zie `contracts/portable-room.md`. y telt van boven naar beneden.
- Een vak heeft een soort: `getal`, `naam`, `vergelijking`, `opdracht`, `regel` of `code`. Een `regel` is een volledige regel met if, else if, else, for of while; `head` in `logic.js` leest ze. Vergelijkingen worden gelezen, nooit uitgevoerd als code.
- Kopiëren naar Mijn game vervangt enkel de regel met dezelfde knop of naam. Al de rest blijft staan.
- Mijn game opent met blokken. `project.blocks` bewaart ze (`on` en `draft`); `code/game.js` blijft altijd wat er draait. Geven de blokken die code niet meer, dan leest `parse` in `logic.js` ze opnieuw uit de code.
- De knoppen Blokken en JavaScript wisselen van manier. Bestaat voor een regel nog geen blok, dan zegt de Studio welke. De laatste blokken en de code blijven allebei bewaard.
- Eigen variabelen: `program.vars` bewaart de namen. Een getalvak mag een getal of zo'n naam bevatten. `varName` maakt van een getypte naam een geldige naam in code; `rename` en `forget` passen alle blokken aan.
- Een nieuw blok in `TYPES` heeft ook een lezer nodig in `parse`. Een test zet elk blok om naar code en terug.

## Testen

`node --test platform/skills/test.cjs` en `PLAYWRIGHT=<map> node platform/skills/browser.cjs` (`CHANNEL=chrome` en `ONLY=<naam>` mogen).
