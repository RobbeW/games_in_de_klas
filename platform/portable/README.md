# Eén kamer, twee uitvoeren · proef P11

Zet `room.json` en `game.js` om naar een los HTML-bestand en, als de code past, naar MakeCode Arcade TypeScript. Het contract staat in [portable-room.md](../contracts/portable-room.md).

| Bestand | Rol |
| --- | --- |
| `export.cjs` | Schrijft altijd `web/index.html` en enkel bij geschikte code `arcade/` |
| `engine.js`, `player.js`, `web.js` | Spelmotor, scherm en HTML-pakket |
| `arcade.js` | Diagnose in het Nederlands en vertaling. Leest `game.js` met `../jump/parser.js` |
| `build.cjs`, `uf2.cjs` | Meowbit-bouw (STM32F401) en controle van de UF2 |
| `replay.cjs`, `intro.cjs`, `web.test.cjs`, `test.cjs` | Vergelijking en testen |
| `example/` | Voorbeeldcode, code met een browserfunctie en drie knoppenreeksen |

De HTML-versie voert de code van de leerling echt uit, in dat losse bestand en zonder netwerk. Open zo'n bestand niet binnen Studio: isolatie volgt in P3.

## Uitvoeren

Vanuit de hoofdmap, met `PLAYWRIGHT` op een Playwright-map en `PXT_TOOLS` op een map met pxt-arcade 4.2.2 (standaard `.harness/runs/pocket-tools`):

    node platform/portable/export.cjs platform/contracts/portable-room-v1.example.json platform/portable/example/game.js OUT
    node platform/portable/export.cjs platform/contracts/portable-room-v1.example.json platform/portable/example/game.js OBS --observe
    node platform/portable/export.cjs platform/contracts/portable-room-v1.example.json platform/portable/example/game-web.js WEB
    node platform/portable/build.cjs OUT p11-release
    node platform/portable/build.cjs OBS p11-observe
    node --test platform/portable/test.cjs platform/contracts/portable-room.test.cjs
    node platform/portable/uf2.cjs OUT
    node platform/portable/web.test.cjs OUT/web/index.html WEB/web/index.html BEELDEN
    node platform/portable/intro.cjs OUT/sim.js BEELDEN
    node platform/portable/replay.cjs OUT/web/index.html OBS/sim.js BEELDEN

`--observe` voegt enkel logregels toe en laat de introtekst weg. Laat `replay.cjs` alleen lopen: andere zware taken verstoren de tijdmeting.

## Testen op een echte Meowbit

Bewaar eerst het huidige spel van het bord. Kopieer [ruimteredding.uf2](../evidence/P11/ruimteredding.uf2) in bootloadermodus naar het station van de Meowbit. Noteer daarna:

1. Start het spel na uit- en inschakelen, zonder computer?
2. Staan de kleuren en teksten goed op het scherm?
3. Werken links, rechts en A? Doet A in de lucht niets?
4. Win één keer (beide kristallen, dan het schip) en verlies één keer tegen de robot.
5. Start A het spel daarna opnieuw? Herhaal dit tien keer en let op vertraging of een foutcode.

Het piekgebruik van het geheugen vraagt een aparte meetversie. Die bestaat nog niet.
