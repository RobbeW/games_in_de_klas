# Proefles · P10

| Onderdeel | Gebruik |
| --- | --- |
| [Proefles](index.html) | Verloop van twee lessen, observatieblad, vragen en beslissing. Om af te drukken |
| [Toestelcheck](toestel.html) | Test in vijf minuten of een toestel en browser geschikt zijn |
| `games-in-de-klas.zip` | Alles voor een schoollaptop. Uitpakken en `index.html` openen |

## Zo begin je

1. Kopieer de zip naar een schoollaptop en pak ze uit.
2. Doe de Toestelcheck op elke soort toestel en in elke browser.
3. Druk de Proefles af en geef de lessen met één klas.
4. Vul de beslissing in. Bewaar ingevulde bladen en verslagen buiten deze map.

De Toestelcheck gebruikt een eigen opslag en raakt geen projecten aan. Wat niet getest is, telt nooit als geslaagd.

## Testen

    node platform/pilot/pakket.cjs
    node --test platform/pilot/test.cjs
    node platform/pilot/browser.cjs
    node platform/pilot/a11y.cjs
    node platform/pilot/ui.cjs

Na elke wijziging in het platform: eerst `node platform/exhibition/build.cjs`, dan `pakket.cjs`. Een test merkt een verouderde zip. De laatste drie vragen `PLAYWRIGHT`. `a11y.cjs` vervangt geen test met een schermlezer.
