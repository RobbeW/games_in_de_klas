# Springen · oefening P1

Dubbelklik op `index.html`, of open het bestand in Edge, Chrome of Firefox. Er is geen server, installatie of internet nodig. Alles staat in het geheugen: na sluiten of herladen is het werk weg. P2 voegt bewaren toe.

| Bestand | Rol |
| --- | --- |
| `parser.js` | Leest een kleine deelverzameling van JavaScript en geeft fouten met regelnummer. Voert nooit code uit. |
| `sim.js` | Vertrouwde natuurkunde (160 × 120 px, stap 1/60 s), metingen, grondcontrole, hints en het kopievoorstel. |
| `app.js`, `index.html`, `style.css` | De drie werkruimtes. |
| `marcus.png` | Drie houdingen (idle0, rise, fall), uitgesneden uit `remastered/atlas.png`. |
| `favicon.png` | Ongewijzigde RW-favicon uit het harnas. |

De oefening begrijpt `player.vy`, `player.gravity`, `player.onGround()`, `game.onPress("A", …)`, `if`/`else`, `return`, `const`, `let`, getallen, vergelijkingen en rekenen. De rest krijgt uitleg en blijft staan.

## Testen

Vanuit de hoofdmap, met Node 24:

    node --test platform/jump/test.cjs
    node platform/jump/browser.cjs

De browsertest heeft Playwright en Edge nodig. Zet `PLAYWRIGHT` op de map van een bestaande installatie, `CHANNEL` op `chrome` voor Chrome en `OUT` op een andere map voor de schermafbeeldingen (standaard `.harness/runs/P1/`).
