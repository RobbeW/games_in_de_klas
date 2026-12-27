# Vergelijk met een voorstel · P5

In de [Game Studio](../studio/index.html): Mijn game, onderaan de opdracht “Vergelijk met een voorstel”. De knop verschijnt zodra de game een sprong heeft, want daarover gaan de voorstellen.

| Bestand | Rol |
| --- | --- |
| `model.js` | Eigen versie bewaren, voorstel ernaast zetten, kiezen |
| `compare.js`, `reflection.css` | Het venster |
| `../studio/lessons.js` (`OFFERS`) | De drie voorstellen uit de les |

## Afspraken

- Er gaat niets naar een AI-dienst. Een voorstel komt uit de les of de leerling plakt code die jij gaf.
- Bij het eerste voorstel wordt de versie zonder hulp bewaard (`original`). Die wordt nooit vervangen.
- Een van de drie voorstellen laat de speler ook in de lucht springen. Dat klinkt goed, maar maakt de meeste levels te makkelijk. De leerling moet dat zelf ontdekken.
- Kiezen verandert enkel `game.js`. Een voorstel met een fout kan niet overgenomen worden.
- Eerst een reden, dan een keuze. Afwijzen telt evenveel als overnemen.
- Antwoorden staan in `reflections` en komen nooit in een openbare export. Neemt een leerling een voorstel over, dan is die code wel openbaar, want ze is dan deel van de game.

## Testen

    node --test platform/reflection/test.cjs
    node platform/reflection/browser.cjs

## Nakijken als leerkracht

1. Test elk voorstel. Zijn de drie redenen geloofwaardig genoeg om over te twijfelen?
2. Vraag een voorstel aan een AI-assistent, plak het en vergelijk.
3. Is het een goed idee dat leerlingen eerst een reden moeten schrijven?
