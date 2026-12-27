# Bewaren en herstellen · P2

Open `index.html` door te dubbelklikken. Geen installatie of internet nodig. Dit is een proefpagina voor de opslag, niet de Studio: P6 neemt de werking over.

| Bestand | Rol |
| --- | --- |
| `gik.js` | `.gik` lezen en schrijven, met controle en grenzen |
| `store.js` | IndexedDB, automatisch bewaren, conflicten, `adopt` voor een geopend bestand |
| `app.js`, `index.html`, `style.css` | Proefpagina |
| `test.cjs`, `browser.cjs` | Testen. Het formaat staat in [project.md](../contracts/project.md) |

    node --test platform/storage/test.cjs platform/contracts/project.test.cjs platform/contracts/portable-room.test.cjs
    node platform/storage/browser.cjs

`browser.cjs` vraagt `PLAYWRIGHT` (map van Playwright). `CHANNEL=chrome` test Chrome in plaats van Edge.

## Test op een tweede toestel

1. Start een nieuw project. Geef je game een naam, kleur een pixel van de held en bewaar een mijlpaal.
2. Kies bij Oefening “Herstel de sprong”, pas de code aan, controleer en vul het antwoord in.
3. Klik bij Voorbeeld op “Begin voorbeeld opnieuw”. Ga terug naar Oefening. Laad de pagina opnieuw en kies “Ga verder”.
4. Download het projectbestand en zet het samen met de map `platform` op een ander toestel.
5. Open daar `platform/storage/index.html` en kies het bestand. Vergelijk code, held, antwoord, huidige oefening en mijlpaal.
6. Wijzig iets, download opnieuw en open dat bestand op het eerste toestel. Daar hoort “bijgewerkt met de nieuwere versie” te staan.
