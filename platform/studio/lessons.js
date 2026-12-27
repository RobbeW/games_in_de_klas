/* Les Springen: vaste teksten, startcode en blokken. */
(function (root) {
  "use strict";
  const jump = (vy, test) => `player.gravity = 350;\n\ngame.onPress("A", () => {\n  if (${test}) {\n    player.vy = ${vy};\n  }\n});\n`;
  const EXAMPLE = jump(-150, "player.onGround()"), HIGHER = jump(-180, "player.onGround()");
  const EXERCISES = {
    "spring-hoger": { name: "Spring hoger", start: EXAMPLE, action: "Vergelijk sprongen",
      text: ["Laat Marcus hoger springen. Verander −150 in −180 en vergelijk je sprong met het voorbeeld.", "Hou de zwaartekracht op 350."],
      hints: ["Zoek de regel die player.vy een waarde geeft.", "Een negatief getal wijst naar boven. Het minteken blijft dus staan.", "Vul aan: player.vy = -…;"],
      question: "Wat hield je gelijk bij beide sprongen? Waarom?" },
    "herstel-sprong": { name: "Herstel de sprong", start: jump(-150, "!player.onGround()"), action: "Controleer",
      text: ["Marcus moet springen vanaf de grond en opnieuw na elke landing. In de lucht doet A niets.", "Voer de code eerst uit. Zoek dan de fout."],
      hints: ["Wanneer mag Marcus springen: op de grond of in de lucht?", "player.onGround() is waar als Marcus op de grond staat. Wat doet het uitroepteken ervoor?", "Vul aan: if ( … ) { player.vy = -150; }"],
      question: "Waarom werkte de vorige voorwaarde niet?" }
  };
  const PREDICTIONS = { hoger: "Marcus springt hoger", lager: "Marcus springt minder hoog", gelijk: "Marcus springt even hoog" };
  const STARTER = {
    "game.js": `// Mijn game: een astronaut op de maan\nplayer.gravity = 200;\n\ngame.onPress("A", () => {\n  player.vy = -90;\n});\n`,
    "index.html": '<h1>Mijn game</h1>\n<p>Pak 2 kristallen en ga naar het schip.</p>\n<div id="game"></div>\n<p>Beweeg met de pijltjes. Spring met A.</p>\n',
    "style.css": "body {\n  color: white;\n  background: #160033;\n}\n"
  };
  /* Blokken zoals in MakeCode en Blockly in de Klas. block: komt op een eigen regel. | is de plaats van de cursor, « » wat geselecteerd wordt.
     look: vorm (stapel, voorwaarde, omhelzing, start) en wat op het blok staat. Een lijst is een veld: [soort, tekst]. */
  const CATEGORIES = {
    // Namen, kleuren en volgorde van MakeCode Arcade. De vulling is net donker genoeg voor witte letters.
    "Sprites": { stripe: "#4b7bec", fill: "#446fd6" }, "Controller": { stripe: "#d54322", fill: "#d14121" }, "Spel": { stripe: "#8854d0", fill: "#8854d0" }, "Muziek": { stripe: "#e30fc0", fill: "#d40eb3" }, "Scène": { stripe: "#4b6584", fill: "#4b6584" }, "Info": { stripe: "#cf6a87", fill: "#af5a72" }, "Lussen": { stripe: "#20bf6b", fill: "#16854a" }, "Logisch": { stripe: "#45aaf2", fill: "#317aae" }, "Variabelen": { stripe: "#dc143c", fill: "#c81236" },
    "Tekst": { stripe: "#5b6ee1", fill: "#4f61d8" }, "Indeling": { stripe: "#10b981", fill: "#0b7a55" }, "Kleuren": { stripe: "#be185d", fill: "#be185d" }, "Letters": { stripe: "#5b6ee1", fill: "#4f61d8" }, "Ruimte": { stripe: "#10b981", fill: "#0b7a55" }
  };
  const CARDS = {
    "game.js": [
      { id: "snelheid", cat: "Sprites", look: ["stapel", "zet", ["var", "speler"], "vy (snelheid y) op", ["waarde", "−150"]], code: "player.vy = «-150»;", block: true, exercise: true },
      { id: "zwaartekracht", cat: "Sprites", look: ["stapel", "zet", ["var", "speler"], "ay (zwaartekracht) op", ["waarde", "350"]], code: "player.gravity = «350»;", block: true },
      { id: "grond", cat: "Scène", look: ["voorwaarde", "botst", ["var", "speler"], "met muur", ["keuze", "onderaan"]], code: "player.onGround()", exercise: true },
      { id: "als-grond", cat: "Logisch", look: ["omhelzing", "als", ["voorwaarde", "botst speler met muur onderaan"], "dan"], code: "if (player.onGround()) {\n  |\n}", block: true },
      { id: "knop", cat: "Controller", look: ["start", "op", ["keuze", "A"], "knop ingedrukt"], code: 'game.onPress("A", () => {\n  |\n});', block: true }
    ],
    "index.html": [
      { id: "titel", cat: "Tekst", look: ["stapel", "grote titel", ["waarde", "Titel"]], code: "<h1>«Titel»</h1>", block: true },
      { id: "tussentitel", cat: "Tekst", look: ["stapel", "tussentitel", ["waarde", "Zo speel je"]], code: "<h2>«Zo speel je»</h2>", block: true },
      { id: "tekst", cat: "Tekst", look: ["stapel", "alinea", ["waarde", "Tekst"]], code: "<p>«Tekst»</p>", block: true },
      { id: "vet", cat: "Tekst", look: ["stapel", "belangrijke woorden", ["waarde", "Let op!"]], code: "<strong>«Let op!»</strong>" },
      { id: "vak", cat: "Indeling", look: ["omhelzing", "vak met inhoud"], code: "<section>\n  |\n</section>", block: true },
      { id: "lijst", cat: "Indeling", look: ["omhelzing", "lijst"], code: "<ul>\n  <li>«Eerste punt»</li>\n  <li>Tweede punt</li>\n</ul>", block: true },
      { id: "plek", cat: "Spel", look: ["stapel", "plaats van je game"], code: '<div id="game"></div>', block: true }
    ],
    "style.css": [
      { id: "achtergrond", cat: "Kleuren", look: ["stapel", "kleur achtergrond", ["waarde", "#160033"]], code: "body {\n  background: «#160033»;\n}", block: true },
      { id: "titelkleur", cat: "Kleuren", look: ["stapel", "kleur van je titel", ["waarde", "gold"]], code: "h1 {\n  color: «gold»;\n}", block: true },
      { id: "tekstgrootte", cat: "Letters", look: ["stapel", "grootte van alinea's", ["waarde", "20px"]], code: "p {\n  font-size: «20px»;\n}", block: true },
      { id: "midden", cat: "Letters", look: ["stapel", "titel in het midden"], code: "h1 {\n  text-align: «center»;\n}", block: true },
      { id: "vakruimte", cat: "Ruimte", look: ["stapel", "ruimte in een vak", ["waarde", "16px"]], code: "section {\n  padding: «16px»;\n}", block: true },
      { id: "rand", cat: "Ruimte", look: ["stapel", "rand rond een vak", ["waarde", "2px"]], code: "section {\n  border: «2px» solid gold;\n}", block: true }
    ]
  };
  /* Voorstellen om te leren testen. Niet elk voorstel is een verbetering: dat moet de leerling zelf ontdekken. */
  const OFFERS = [
    { id: "hoger", name: "Een hogere sprong", why: "“Met een hogere sprong haalt je speler alles wat hoog hangt.”", code: HIGHER },
    { id: "lucht", name: "Springen in de lucht", why: "“Laat je speler ook in de lucht springen. Dan valt niemand nog.”", code: `player.gravity = 350;\n\ngame.onPress("A", () => {\n  player.vy = -130;\n});\n` },
    { id: "zacht", name: "Een kleinere sprong", why: "“Een kleine sprong maakt je game moeilijker en spannender.”", code: jump(-95, "player.onGround()") }
  ];
  // In Voorbeeld en Oefening toont het venster enkel het spel, zonder eigen webpagina.
  const COMPACT = "body{padding:0;background:#160033}#game{width:100%;margin:0}.gik-top{padding:4px 0 4px 8px}.gik-count{visibility:hidden}.gik-stage canvas{border-radius:0}.gik-touch{padding:0 8px}.gik-status{margin:4px 8px}";
  root.GikLessons = { EXAMPLE, HIGHER, EXERCISES, PREDICTIONS, STARTER, CARDS, CATEGORIES, OFFERS, COMPACT };
})(globalThis);
