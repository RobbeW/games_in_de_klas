# De hoes van je game

In de [Game Studio](../studio/index.html): Mijn game, tabblad Hoes. Vaardigheid 28 (Je game delen) verwijst ernaar.

| Bestand | Rol |
| --- | --- |
| `model.js` | Keuzes van de leerling, opbouw van de AI-opdracht, raad en verbeteringen |
| `draw.js` | Tekent voorkant, rug en achterkant. Snijdt een gekozen afbeelding bij |
| `panel.js`, `cover.css` | Het tabblad met vier stappen |

## Afspraken

- Eerst ontwerpt de leerling zelf, met eigen tekeningen. Het AI-beeld is een voorstel ernaast en mag je overslaan.
- Het platform bouwt de opdracht mee op, maar verstuurt ze niet. De leerling kopieert ze naar het AI-programma van de school en kiest daarna een afbeelding.
- De opdracht vraagt altijd ruimte voor de titel, geen letters, geen bestaande personages en geen echte mensen. Kopiëren kan niet zolang er een e-mailadres, telefoonnummer, webadres of adres in staat. Namen herkent de controle niet.
- Titel, rug en achterkant blijven van de leerling. Het eigen ontwerp blijft altijd bewaard.
- Koos de leerling het AI-beeld, dan staat dat op de achterkant en in de klasarcade.
- Een afbeelding wordt een JPG van 780 × 1098 pixels. Verborgen gegevens uit het bestand, zoals een locatie, gaan niet mee.
- De hoes staat in `cover` in het projectbestand (.gik). Het veld mag ontbreken. Een openbare export bevat de hoes en de opdracht niet.
- In de klasarcade komt enkel de voorkant, na goedkeuring door de leerkracht. Bij Nakijken staat de opdracht van de leerling.
- Afdrukken: 274 × 183 mm op A4 liggend, ware grootte.

## Testen

`node --test platform/cover/test.cjs` en `PLAYWRIGHT=<map> node platform/cover/browser.cjs`
