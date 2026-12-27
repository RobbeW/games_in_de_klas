# Super Marcus Pocket

Open Super-Marcus-Pocket.uf2 via Importeren in MakeCode Arcade om de TypeScript-code te bekijken. Bewaar eerst je huidige spel op de Meowbit. Sluit het bord met een USB-datakabel aan in de bootloadermodus en kopieer de UF2 naar het verwisselbare station van de Meowbit. Wacht tot het spel start.

## Spelen

Gebruik links en rechts om te bewegen. Spring met A, ook tegen een muur. Werp met B in de kijkrichting. Het getal rechtsboven telt je pila. Spring van boven op een barbaar voor drie extra speren. Lees het Latijn en druk op A voor de vertaling. Zoek de vlag, red Blandius en raak de veldheer drie keer. In de arena krijg je na je laatste worp weer een speer.

## Technische proef

De vijf kaarten en tegelbestanden komen ongewijzigd uit super_marcus-main. De personages zijn omgezet uit remastered/atlas.png naar het Arcade-palet. Dezelfde tegels dienen als speer en bijl op elke vindplaats. Alleen een geactiveerde bijl maakt een vijand aan. De vuurballen bewegen zonder deeltjes. De originele Latijnse formuleringen blijven behouden, met aangepaste interpunctie. De introductie, het orakel en de begroeting van de eindbaas hebben Nederlandse vertalingen.

De bron gebruikt de TypeScript-editor. De oorspronkelijke blokken blijven in het aparte origineel. Bouw in een werkkopie met pxt-arcade 4.2.2 en pxt-core 13.3.3.

    pxt install --hw stm32f401
    pxt build --hw stm32f401

De uitvoer staat in built/binary.uf2. De compiler meldt 471448 van 491520 bytes flash in gebruik. Het RAM-verbruik is nog niet gemeten. De ingebedde main.ts is met pxt extract gecontroleerd.

## Testen

De Arcade-simulator in Edge toonde het startscherm, de eerste dialogen, de speerteller, alle vijf kaarten en de nederlaag van de veldheer gevolgd door Vincis! Een tijdelijke testversie verplaatste Marcus naar doelen en forceerde drie treffers. Die sneltoetsen zitten niet in de UF2. De kale CLI-runner mist de Arcade-simulatorfuncties.

Nog te testen op een echte Meowbit

- Start koud op en doorloop alle vijf kaarten zonder sneltoetsen.
- Controleer de sprong bij platformranden, muursprong, worpen in beide richtingen en beide manieren om een barbaar te verslaan.
- Lees beide orakelgesprekken volledig. Controleer of A bij het sluiten geen sprong veroorzaakt.
- Let op vertraging of geheugenfouten in de villa. Controleer de vuurballen en de redding van Blandius.
- Mis alle speren, wacht op aanvulling en versla de veldheer. Test ook verlies en herstart.
