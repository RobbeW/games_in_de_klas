# Games in de Klas

Auteur: Robbe Wulgaert · AI in de Klas · [robbewulgaert.be](https://www.robbewulgaert.be)  
© 2026 Robbe Wulgaert

Leerlingen van 12 tot 14 jaar bouwen hun eigen game, eerst met blokken en daarna met JavaScript. De startpagina bestaat ook in het Engels, het leerplatform is in het Nederlands.

![Startpagina van Games in de Klas](docs/beeld/start.png)

## Doel

Games in de Klas volgt op Blockly, JavaScript en HTML in de Klas. Leerlingen:

- programmeren met blokken die op MakeCode Arcade lijken en zien meteen de JavaScript erbij;
- oefenen met opeenvolging, keuzes (`if`, `else if`, `else`), lussen (`for`, `while`) en eigen variabelen;
- tekenen hun eigen held, tegels en levels;
- maken in HTML en CSS een webpagina bij hun game;
- testen een voorstel voor hun game en beslissen zelf of ze het overnemen.

## Openen

1. Kies op GitHub **Code** en daarna **Download ZIP**.
2. Pak de hele map uit. Openen vanuit de zip werkt niet.
3. Dubbelklik op `index.html`.

Een installatie, account of internetverbinding is niet nodig. Gebruik een recente versie van Chrome of Edge.

## Zo werkt een vaardigheid

De leerlijn telt 31 vaardigheden in één vaste volgorde. Elke vaardigheid heeft drie stappen:

| Stap | Wat de leerling doet |
| --- | --- |
| **Voorbeeld** | Bekijkt een stukje van Super Marcus en voorspelt wat er gebeurt |
| **Oefening** | Bouwt het na met blokken en past daarna de code aan, met hints en een controle |
| **Mijn game** | Gebruikt het in de eigen game, met blokken of met JavaScript |

![Blokken met een eigen variabele in Mijn game](docs/beeld/blokken.png)

## Tien lessen

| Les | Titel |
| --- | --- |
| 1 | Teken je eigen held |
| 2 | Springen en zwaartekracht |
| 3 | Bouw je level |
| 4 | Keuzes en lussen |
| 5 | Vijanden en gevaar |
| 6 | Beeld, tekst en geluid |
| 7 | Een grotere game |
| 8 | Maak je spelpagina |
| 9 | Test een voorstel |
| 10 | Naar de klasarcade |

## Voor leerkrachten

| Onderdeel | Waarvoor |
| --- | --- |
| [Lessen](platform/lessons/index.html) | Lesplan met doelen en vragen voor de klas |
| [Nakijken](platform/lessons/nakijken.html) | Projectbestanden openen en per doel bekijken wat een leerling toonde |
| [Tentoonstelling](platform/exhibition/index.html) | Games goedkeuren en er één klasarcade van maken |
| [Klasarcade](arcade/index.html) | Tien retrogames om te spelen |
| [Voorbeeld van een tentoonstelling](platform/arcade/index.html) | Vier games zoals leerlingen ze inleveren |
| [Proefles](platform/pilot/index.html) | Toestellen testen en twee lessen proberen met één klas |

Op GitHub zie je achter deze links de broncode. Open de pagina's vanuit de uitgepakte map.

## Werk bewaren en privacy

- Projecten blijven in de browser op het toestel. Er is geen account, geen advertentie en geen bezoekersteller.
- Leerlingen downloaden hun projectbestand (`.gik`) om op een ander toestel verder te werken of om het in te dienen.
- Laat leerlingen een makersnaam kiezen die niet hun echte naam is.
- Zet geen projectbestanden of nakijkbladen van leerlingen in deze map.

## Stand van zaken

- De software is automatisch getest in Edge en Chrome, op schermen van telefoon tot digibord.
- Nog geen klas heeft ermee gewerkt. Echte tablets en schermlezers zijn ook nog niet getest.
- Een variabele kan enkel een getal bevatten. Voor "of" (`||`) bestaat nog geen blok.

## Projectstructuur

```text
index.html           # startpagina
en.html              # startpagina in het Engels
robots.txt, sitemap.xml, llms.txt, resources.json  # voor zoekmachines en AI-assistenten
platform.html        # Game Studio voor leerlingen
platform/studio/     # opmaak en scripts van startpagina en Studio
platform/skills/     # vaardigheden, oefeningen en blokken
platform/lessons/    # lessen en nakijken
arcade/              # klasarcade met tien retrogames
platform/arcade/     # speler voor games van leerlingen, gebruikt door de tentoonstelling
platform/exhibition/ # tentoonstelling samenstellen
platform/pilot/      # proefles en toestelcheck
super_marcus-main/   # oorspronkelijke MakeCode-versie van Super Marcus
remastered/          # nieuwe webversie van Super Marcus
design/              # ontwerp en planning (Engels)
docs/ontwikkeling.md # technische notities (Engels)
```

Wil je zelf iets aanpassen? Begin bij [de uitleg over de vaardigheden](platform/skills/README.md) en [de technische notities](docs/ontwikkeling.md).

## Vragen of een fout gevonden?

Stel je vraag in de [Discord-server](https://discord.com/invite/U77FKEQfC6).

## Licentie

Het oorspronkelijke materiaal van Robbe Wulgaert mag je gratis gebruiken, kopiëren en aanpassen voor onderwijs. Vermeld daarbij duidelijk:

```text
Robbe Wulgaert - AI in de Klas
```

Verkopen of commercieel verspreiden mag niet zonder schriftelijke toestemming. Materiaal van derden houdt zijn eigen licentie. Lees de [volledige licentie](LICENSE.md) (Engels).
