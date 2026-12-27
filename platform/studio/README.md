# Game Studio · P6

De Studio staat in [`platform.html`](../../platform.html), de startpagina in [`index.html`](../../index.html) en in het Engels in [`en.html`](../../en.html), alle drie in de hoofdmap. Verander je iets op de ene startpagina, doe het dan ook op de andere: een test vergelijkt de opbouw. Open ze door te dubbelklikken. Geen installatie of internet nodig. `studio/index.html` is het oude adres en stuurt door. Hou de map `platform` erbij: de Studio gebruikt onderdelen uit `jump`, `contracts`, `storage`, `runtime`, `portable`, `assets` ([Sprites en Wereld](../assets/README.md)), `website` ([Website](../website/README.md)) en `export` ([Exporteer](../export/README.md)).

| Bestand | Rol |
| --- | --- |
| `app.js` | Projecten, bewaren, downloaden, openen, terugknop |
| `workspace.js` | Voorbeeld, Oefening en Mijn game, testen en kopiëren |
| `editor.js` | Ongedaan maken per bestand en plaatsing van blokken |
| `lessons.js` | Lesteksten, hints, startcode, blokken en de kamer van Marcus |
| `blocks.js` | Lijst, paneel en getekende blokken zoals in MakeCode en Blockly in de Klas |
| `home.js`, `art.js` | Sprongproef op de startpagina en tekeningen |
| `launch.js`, `launch.css` | Openingsbeeld van de startpagina |
| `voorkant.js` | De twee gamebeelden op de startpagina. Maak ze opnieuw met `node platform/studio/voorkant.cjs` als een voorbeeldgame verandert |

- Code van leerlingen draait enkel via `GikPreview` (P3). Laad ze nooit rechtstreeks in de pagina.
- Een andere les krijgt nieuwe oefening-ID's. Hernoem bestaande ID's niet, want bewaarde projecten gebruiken ze.
- Ongedaan maken werkt tot je het project sluit of herlaadt. Bewaarde versies blijven in het project.
- Projecten uit de proefpagina van P2 staan in dezelfde opslag en openen ook in de Studio.

## Testen

    node --test platform/studio/test.cjs
    node platform/studio/browser.cjs

`browser.cjs` vraagt `PLAYWRIGHT`. `CHANNEL=chrome` kiest Chrome, `ONLY="T1"` kiest testen op naam.

## Nakijken als leerkracht

1. Doorloop Voorbeeld en beide oefeningen. Zijn de uitleg en hints duidelijk voor 12- tot 14-jarigen?
2. Maak een fout, bijvoorbeeld zonder haakje, en lees de melding.
3. Open een categorie, klik een blok aan en maak het ongedaan.
4. Sluit het tabblad, open de Studio opnieuw en kies “Ga verder”.
5. Bekijk alles op een schoollaptop en, als dat kan, op het digibord met aanraking.
