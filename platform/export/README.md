# Exporteren · P8

| Bestand | Rol |
| --- | --- |
| `export.js` | Maakt één HTML-bestand of een websitemap. `pick()` bepaalt wat openbaar wordt |
| `inspect.js` | Zet op een rij wat openbaar wordt en wat privé blijft, en zoekt e-mailadressen, telefoonnummers, webadressen en straatadressen |
| `dialog.js`, `export.css` | Het venster Exporteer |

- **Openbaar:** naam van de game, `index.html`, `style.css`, `game.js` met opmerkingen, spelteksten, level en gebruikte tekeningen.
- **Enkel in het projectbestand (.gik):** antwoorden, redenen, voorspelling, reflectie, oefeningen, pogingen, hints, bewaarde versies, namen van tekeningen en ongebruikte tekeningen.
- Een nieuw veld in de kamer blijft privé tot iemand het bewust in `pick()` zet.
- De controle waarschuwt maar houdt niets tegen. Ze herkent geen namen van mensen. Laat leerlingen hun tekst zelf nalezen en kijk als leerkracht na voor je iets publiceert.

## Testen

    node --test platform/export/test.cjs
    node platform/export/browser.cjs

`browser.cjs` vraagt `PLAYWRIGHT`. `CHANNEL=chrome` kiest Chrome, `ONLY="T4"` kiest testen op naam.

## Nakijken als leerkracht

1. Open in Mijn game elke categorie. Herkennen leerlingen de blokken van MakeCode en Blockly in de Klas?
2. Pas in Website een tekst en een kleur aan. Laat ook eens een puntkomma weg.
3. Kies Exporteer en lees beide lijsten. Is duidelijk wat openbaar wordt?
4. Open het HTML-bestand en de uitgepakte map op een ander toestel, zonder internet.
