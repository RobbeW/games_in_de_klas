# Projectformaat gik-project · versie 1

Een `.gik` is een ZIP met één privéproject. `project.js` maakt en controleert projecten, `../storage/gik.js` leest en schrijft het bestand. Voorbeeld: `project-v1.example.gik` (verzonnen gegevens). Test: `project.test.cjs`.

| Pad in de ZIP | Inhoud |
| --- | --- |
| `project.json` | formatVersion, projectId, revision, lesversie, motorversie, titel, huidige werkruimte en oefening, tekening- en levelverwijzingen, exportstempels |
| `code/` | `game.js`, `index.html`, `style.css`, teken voor teken bewaard, ook als de code fouten bevat |
| `assets/o<n>.json` | Eén tekening of level. Een wijziging krijgt een ander nummer. Een voorwerp verdwijnt pas als geen level, tekening of mijlpaal er nog naar verwijst |
| `exercises/<id>/` | `draft.js` en `answer.txt` |
| `progress.json` | Voorspelling, pogingen, hints, geslaagd |
| `history/h<n>.json` | Mijlpaal met code en verwijzingen. Soort: `milestone`, `backup` of één `original` van vóór AI |
| `private/reflections.json` | Reflecties. Nooit in een publieke export |

## Regels

- Elk level samen met de tekeningen voldoet aan [portable-room v1](portable-room.md).
- Een onbekende hogere versie, ontbrekende verwijzing, onveilig pad of dubbel onderdeel wordt geweigerd. Onbekende extra bestanden worden overgeslagen en gemeld.
- `project.json` kan `blocks` bevatten: `on` (bouwt de leerling met blokken?) en `draft` (het werkblad als tekst). Het veld mag ontbreken. `code/game.js` is altijd de code die draait.
- Grenzen: 10 MB ingepakt, 20 MB uitgepakt, 2 MB en 3000 onderdelen, 200.000 tekens per codebestand, 200 mijlpalen.
- Terugzetten maakt eerst een `backup` van de huidige versie en daarna een nieuwe revisie.
- Een gewijzigde betekenis of een nieuw verplicht veld krijgt een nieuwe formatVersion. Zet dan een kopie om en laat het voorbeeldbestand van versie 1 slagen. Er is nog geen omzetting, want er is nog maar één versie.

## Een bestand openen op een toestel waar het project al staat

| Situatie | Gevolg |
| --- | --- |
| Zelfde inhoud | Lokale versie opent |
| Bestand bouwt verder op de laatste download en hier veranderde niets | Lokale versie wordt bijgewerkt |
| Alle andere gevallen | Bestand opent als aparte kopie. Beide versies blijven |
