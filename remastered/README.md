# Super Marcus · Remastered

Open index.html rechtstreeks in een browser. Het bestand werkt zelfstandig, ook offline. Geluid staat aanvankelijk uit. Herstart begint het huidige level opnieuw. Na het sluiten van het venster vervalt je voortgang.

Pijltjes bewegen, A springt, B werpt in je kijkrichting. Esc pauzeert. Op een aanraakscherm kun je lopen en tegelijk springen. Bereik de gouden Romeinse adelaar (aquila), red Blandius en ontwijk de veldheer zodra de rode streep verschijnt. De zilveren adelaar bij een controlepunt wordt goud zodra je er landt. Een doorzichtige veldheer is tijdelijk onkwetsbaar.

## In de klas

Vergelijk de originele MakeCode-functie StartLevel met load in game.js. De vijf parcoursen gebruiken hertekende figuren. sprites.js bewaart originele voorbeelden uit super_marcus-main/main.ts met hun regelnummers en wordt niet meer geladen. De landschappen in vista.js zijn nieuw. Deze versie gebruikt Canvas en JavaScript. Ze kan niet rechtstreeks in MakeCode Blocks worden geopend.

Onderzoek in step wat er gebeurt als je de verticale startsnelheid van -335 naar -365 wijzigt. Vergelijk dezelfde sprong. Verander de zwaartekracht pas bij een tweede proef. De speler krijgt 105 ms om nog te springen nadat hij een rand verlaat. Een sprong tot 145 ms voor de landing wordt onthouden.

Bewerk shell.html, game.js, vista.js, animation.js of atlas.js. Voer vanuit deze map python build.py uit om index.html opnieuw te maken. De speler heeft geen Python nodig.
De loopcyclus in animation.js gebruikt acht houdingen. De afgelegde afstand bepaalt de volgende houding. Vergelijk met de oorspronkelijke tijdgestuurde animatie in MakeCode. animation.gif toont twee fragmenten uit de spelwereld zonder de bedieningsbalk.

## Pixelatelier

Bekijk characters.gif voor de figuren en animation.gif voor twee echte spelfragmenten. atlas.js tekent de beelden bij het laden. atlas.png en atlas.json zijn een momentopname van alle 76 vakken. De spelcode gebruikt de namen uit animation.js. Elk vak is 64 × 64 pixels. Het anker van een personage ligt op (32,60) en dat van een voorwerp op (32,32). De x en y in het JSON-bestand wijzen naar de linkerbovenhoek van het vak.

De wachter heft zijn bijl op als Marcus nadert. De oorspronkelijke contactafstand blijft gelden. De veldheer laat zijn aanval zien met zijn houding en een lijn op de vloer. Test een aangepaste animatie ook tijdens de sprong en bij een richtingswissel. Na wijzigingen aan atlas.js bouw je het spel opnieuw. De losse PNG, JSON en filmpjes worden niet automatisch vernieuwd.

## Latijn en gevechten

In levels 2 en 3 spreekt het orakel. Ga op je eigen tempo verder met A, de knop of Enter. De Nederlandse vertaling staat onder elke zin. De veldheer begroet je voor het gevecht. De oorspronkelijke aanspreekvormen “Et tu, Marcus?” en “Et tu, Marce?” zijn behouden. Na een treffer valt de vijand in vijf fasen neer. De veldheer valt voordat het overwinningsscherm verschijnt.

