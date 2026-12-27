# Lessen en Nakijken · P9

- [Lessen](index.html): tien lessen, met MakeCode naast de Game Studio. Voor leerlingen, met per les een deel voor de leerkracht.
- [Nakijken](nakijken.html): open projectbestanden (.gik), lees de antwoorden, speel de versies en noteer je oordeel per doel.

Probeer Nakijken met de drie verzonnen projecten in `voorbeelden/`.

| Bestand | Rol |
| --- | --- |
| `data.js`, `page.js` | Inhoud en scherm van de lessen |
| `review.js` | Bewijs uit een project, oordeel en nakijkblad |
| `lessons.css` | Opmaak, ook voor de Tentoonstelling |
| `voorbeelden.cjs` | Maakt de drie verzonnen projecten opnieuw |

## Afspraken

- De MakeCode-code staat letterlijk in `super_marcus-main/main.ts`. Een test controleert dat. De MakeCode-blokken zijn nagetekend, geen schermafbeeldingen.
- Nakijken stelt nooit een oordeel voor en geeft geen punten.
- Er wordt niets bewaard of verstuurd. Sluit je het venster, dan zijn je notities weg. Download eerst het nakijkblad.
- Het nakijkblad bevat gegevens over leerlingen. Hou het uit deze map.

## Testen

    node --test platform/lessons/test.cjs platform/exhibition/test.cjs
    node platform/lessons/browser.cjs

`browser.cjs` test de drie pagina's en vraagt `PLAYWRIGHT`. `CHANNEL=chrome` kiest Chrome.

## Nakijken als leerkracht

1. Kloppen de volgorde en de opdrachten met je klas? Hoeveel lestijd reken je per les?
2. Is de vergelijking met MakeCode duidelijk voor leerlingen die Super Marcus maakten?
3. Open de drie voorbeelden. Zie je genoeg om per doel een niveau te kiezen?
4. Kloppen de doelen en de drie niveaus met je evaluatie?
