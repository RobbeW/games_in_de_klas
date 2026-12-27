# Speler voor games van leerlingen · P4

De link Klasarcade op de site opent de [retro-arcade](../../arcade/index.html). Deze map blijft nodig voor de tentoonstelling.

Open `index.html` door te dubbelklikken. Er staan vier voorbeeldgames in: Super Marcus en Crashing Astromo uit de lessen, en twee zelfgemaakte games met verzonnen makers.

| Bestand | Rol |
| --- | --- |
| `release.js` | Uitgave (`gik-release`) en lijst (`gik-collection`): maken, nakijken, lezen |
| `library.js`, `arcade.css` | Covers, zoeken, versies en spelen |
| `scene.js` | Tekent een kamer als cover |
| `games.cjs`, `build.cjs` | De voorbeeldgames en het maken van `collection.js` en `releases/` |

## Afspraken

- Een uitgave bevat enkel de velden in `release.js`. Een onbekend veld, een kapot level of een andere naam dan in de lijst: de game start niet.
- Code van leerlingen draait enkel via `GikPreview` (P3).
- Een versie met `kind: "page"` toont een eigen HTML-pagina, bijvoorbeeld een remaster. Die krijgt geen toegang tot de arcade, maar wordt niet nagekeken. Gebruik dit enkel voor pagina's die je zelf vertrouwt.
- Zonder `src` staat er “Nog niet speelbaar”. Zonder cover toont de kaart de titel.
- Terug naar de lijst sluit de game volledig af, met toetsen en geluid.

De tien remasters staan in de retro-arcade, niet hier.

## Testen

    node platform/arcade/build.cjs
    node --test platform/arcade/test.cjs
    node platform/arcade/browser.cjs

`browser.cjs` vraagt `PLAYWRIGHT`. `CHANNEL=chrome` kiest Chrome, `ONLY="S5"` kiest testen op naam.

## Nakijken als leerkracht

1. Kies een game met de muis, met de pijltjes en op een aanraakscherm. Is duidelijk wat er gebeurt?
2. Wissel tussen de twee versies van Ruimteredding. Merk je het verschil?
3. Speel, ga terug en speel een andere game.
