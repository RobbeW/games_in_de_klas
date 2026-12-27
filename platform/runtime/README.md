# Veilig uitvoeren · P3

Open `index.html` door te dubbelklikken. De proefpagina voert echte JavaScript uit, controleert de sprong en maakt twee webversies. Ze bewaart niets: dat komt samen met P2 in de Studio (P6).

    pagina > vast kader > kader met HTML en CSS van de leerling > worker met game.js

| Bestand | Rol |
| --- | --- |
| `preview.js` | `GikPreview.mount` (spelen), `checkJump` (sprong controleren), `stop` |
| `src/client.js` | Start de worker, bewaakt de tijd, controleert elk antwoord |
| `src/guest.js` | Haalt in de worker alles weg behalve gewone JavaScript |
| `src/view.js`, `view.css` | Spelscherm, ook voor de webversies |
| `src/direct.js` | Aansturing in de webversies |
| `src/probe.js`, `messages.js` | Sprongmeting en Nederlandse meldingen |
| `build.cjs` | Maakt `bundle.js` opnieuw na een wijziging in `src/` of in `../portable/engine.js` |
| `../export/export.js` | `GikExport.single` en `GikExport.folder` voor een project uit P2 |

    node platform/runtime/build.cjs
    node --test platform/runtime/test.cjs
    node platform/runtime/browser.cjs

`browser.cjs` vraagt `PLAYWRIGHT`. `CHANNEL=chrome` kiest Chrome, `ONLY="T3"` kiest testen op naam.

## Afspraken voor P4, P5 en P6

- Toon werk van leerlingen altijd met `GikPreview.mount`, nooit door hun los HTML-bestand in een eigen pagina te openen. In de webversies draait de code zonder tijdsbewaking.
- Zet je een Content-Security-Policy op de Studio, laat dan `script-src 'unsafe-inline' blob:`, `worker-src blob:`, `style-src 'unsafe-inline'` en `img-src data:` toe voor het kader, of test opnieuw. De regels van de pagina gelden ook binnenin.
- De uitslag van een oefening is een hulp bij het leren. Een leerling kan de meting in de eigen worker beïnvloeden. Gebruik ze niet als punt of bewijs.
