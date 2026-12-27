# Sprites en Wereld · P7

Tekenen, animeren en een level bouwen in de Studio. Open [de Studio](../studio/index.html), kies Mijn game en daarna Sprites of Wereld.

| Bestand | Rol |
| --- | --- |
| `model.js` | Alle bewerkingen zonder scherm. Geeft een gecontroleerde kamer of een Nederlandse melding |
| `panel.js` | De twee schermen, muis, vinger, toetsenbord en Ongedaan maken |
| `assets.css` | Opmaak, met de tokens van de Studio |

## Afspraken

- Een tekening houdt haar naam in `sprites` als vaste verwijzing. Wat de leerling als naam typt, staat apart in `labels`. Tegelletters en ID's van voorwerpen blijven gelijk bij tekenen en verplaatsen.
- Een vel is 16 × 16 (tegels 8 × 8). De kamer bewaart het getekende deel. Dat deel is ook de botsingsdoos.
- Een animatie heeft 2 tot 4 beelden van gelijke grootte. De speler beweegt tijdens het wandelen, andere tekeningen altijd.
- Een lege of te grote tekening komt niet in het spel. Het spel houdt de vorige en de melding zegt wat te doen. Het vel blijft staan tot je het project sluit of herlaadt.
- Ongedaan maken geldt voor Sprites en Wereld samen, 100 stappen, en toont het scherm waar de wijziging gebeurde. Code heeft een eigen geschiedenis. Een bewaarde versie terugzetten begint een nieuwe geschiedenis.
- Grenzen: 16 tekeningen, 12 tegels, 40 voorwerpen.

## Testen

    node --test platform/assets/test.cjs
    node platform/assets/browser.cjs

`browser.cjs` vraagt `PLAYWRIGHT`. `CHANNEL=chrome` kiest Chrome, `ONLY="T3"` kiest testen op naam.

## Nakijken als leerkracht

1. Teken een eigen held en geef hem een tweede beeld. Is duidelijk hoe je een animatie maakt?
2. Bouw een muur, zet “Toon botsingen” aan en maak de tegel daarna versiering.
3. Wis alles en lees de melding.
4. Probeer tekenen met de vinger op een echt aanraakscherm.
