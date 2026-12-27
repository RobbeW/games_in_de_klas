/* Super Marcus en Crashing Astromo als volledig project, met de tekeningen, levels en getallen uit de MakeCode-versies.
   Een leerling opent een kopie, leest de code en bouwt ze om. */
(function (root) {
  "use strict";
  const S = root.GikSkills, L = root.GikLessons, KIT = root.GikKit, clone = v => structuredClone(v), base = kit => Object.fromEntries(Object.entries(kit.sprites));
  const lose = `function kwijt() {
  game.lives -= 1;
  game.shake();
  if (game.lives === 0) {
    game.lose();
  }
}
`;
  const MARCUS = `// Super Marcus
// Pijltjes: lopen. A: springen. B: een speer gooien.
// Duw tegen een kolom om te klimmen.
game.lives = 5;

${S.climbCode("marcus")}
// Bij de start van elk level zetten lussen alles op zijn plek.
game.onLevel(() => {
  if (game.level === 1) {
    game.splash("Cape vexillum!");
  }
  if (game.level === 2) {
    game.splash("Cave barbaros!");
  }
  if (game.level === 4) {
    game.splash("Serva Blandium!");
  }
  if (game.level === 5) {
    game.splash("Ave Marce! Moriturus me salutat!");
  }
  for (const plek of game.tiles("plek-pilum")) {
    game.place("pilum", plek);
  }
  for (const plek of game.tiles("plek-bijl")) {
    game.place("bijl", plek);
  }
  for (const plek of game.tiles("plek-vuurbal")) {
    game.place("vuurbal", plek);
  }
  for (const plek of game.tiles("plek-orakel")) {
    game.place("orakel", plek);
  }
  for (const ding of game.things("baas")) {
    ding.lives = 3;
    ding.gravity = 350;
  }
});

${lose}
game.onTouch("pilum", (ding) => {
  game.score += 1;
  game.sound("munt");
  ding.remove();
});

// Wie een bijl raakt, wekt een barbaar.
game.onTouch("bijl", (ding) => {
  ding.remove();
  const barbaar = game.place("barbaar", { x: player.x + 80, y: player.y - 5 });
  barbaar.gravity = 350;
});

game.onUpdate("barbaar", (ding) => {
  if (player.x < ding.x) {
    ding.vx = -50;
  } else {
    ding.vx = 50;
  }
  ding.flip = ding.vx > 0;
});

game.onTouch("barbaar", (ding) => {
  if (player.y < ding.y) {
    game.score += 3;
    game.sound("versla");
  } else {
    player.say("Et tu, barbare?");
    kwijt();
  }
  ding.remove("rook");
});

game.onPress("B", () => {
  if (game.score > 0) {
    game.score -= 1;
    player.throw("speer");
  } else {
    player.say("Pila nulla!");
  }
});

game.onHit("barbaar", (ding) => {
  game.score += 1;
  ding.remove("sterren");
});

game.onTouch("vuurbal", (ding) => {
  ding.remove("vuur");
  kwijt();
});

game.onTile("gras", () => {
  game.shake();
  game.lose();
});

game.onTouch("orakel", () => {
  if (game.level === 2) {
    game.splash("M: Quis hic vivit?");
    game.splash("Oraculum: Mitte in caput barbari pila!");
    game.splash("Oraculum: Soli meo obstas! Decede!");
  } else {
    game.splash("M: Tu rursum?");
    game.splash("Oraculum: Mons altissimus est. Exsili!");
  }
});

game.onTouch("vlag", () => {
  game.nextLevel();
});

game.onTouch("blandius", () => {
  game.nextLevel();
});

// De eindbaas volgt Marcus en valt na drie speren.
game.onUpdate("baas", (ding) => {
  if (player.x < ding.x) {
    ding.vx = -50;
  } else {
    ding.vx = 50;
  }
});

// Raakt hij je, dan beginnen jullie allebei weer op je plek.
game.onTouch("baas", (ding) => {
  player.toStart();
  ding.x = 370;
  kwijt();
});

game.onHit("baas", (ding) => {
  ding.lives -= 1;
  ding.say("Et tu, Marcus?");
  if (ding.lives === 0) {
    ding.remove("vuur");
    game.nextLevel();
  }
});
`;
  const ASTROMO = `// Crashing Astromo
// Pijltjes: lopen. A: springen. B: een laser schieten.
// Duw tegen een kraterzuil om te klimmen.
game.lives = 5;

${S.climbCode("astronaut", -185)}
// Bij de start van elk level zetten lussen alles op zijn plek.
game.onLevel(() => {
  if (game.level === 1) {
    game.splash("Vind de vlag!");
  }
  if (game.level === 2) {
    game.splash("Let op voor aliens!");
  }
  if (game.level === 3) {
    game.splash("Verzamel het gereedschap!");
  }
  for (const plek of game.tiles("plek-burger")) {
    game.place("burger", plek);
  }
  for (const plek of game.tiles("plek-sleutel")) {
    game.place("sleutel", plek);
  }
  for (const plek of game.tiles("plek-zwaard")) {
    game.place("zwaard", plek);
  }
  for (const plek of game.tiles("plek-fles")) {
    game.place("fles", plek);
  }
  for (const plek of game.tiles("plek-steen")) {
    game.place("steen", plek);
  }
});

${lose}
game.onTouch("burger", (ding) => {
  game.score += 1;
  game.sound("munt");
  ding.remove();
});

game.onTouch("sleutel", (ding) => {
  game.score += 2;
  game.sound("munt");
  ding.remove("sterren");
});

// Wie een zwaard raakt, wekt een alien.
game.onTouch("zwaard", (ding) => {
  ding.remove();
  const alien = game.place("alien", { x: player.x + 100, y: player.y - 25 });
  alien.gravity = 350;
});

game.onUpdate("alien", (ding) => {
  if (player.x < ding.x) {
    ding.vx = -50;
  } else {
    ding.vx = 50;
  }
});

game.onTouch("alien", (ding) => {
  if (player.y < ding.y) {
    game.score += 1;
    game.sound("versla");
  } else {
    kwijt();
  }
  ding.remove("rook");
});

game.onPress("B", () => {
  if (game.score > 0) {
    game.score -= 1;
    player.throw("laser");
  } else {
    player.say("Geen bommen meer!");
  }
});

game.onHit("alien", (ding) => {
  game.score += 1;
  ding.remove("vuur");
});

// Een steen zweeft op en neer rond de plek waar hij begon.
const begin = new Map();
game.onUpdate("steen", (ding) => {
  if (!begin.has(ding)) {
    begin.set(ding, ding.y);
    ding.vy = 30;
  } else if (ding.vy === 0) {
    // Gebotst tegen de grond of het plafond: keer om.
    ding.vy = ding.y >= begin.get(ding) ? -30 : 30;
  }
  if (ding.y > begin.get(ding) + 30) {
    ding.vy = -30;
  }
  if (ding.y < begin.get(ding) - 30) {
    ding.vy = 30;
  }
});

game.onTouch("steen", (ding) => {
  game.score -= 1;
  game.sound("raak");
  ding.remove("rook");
});

game.onTile("maanrots", () => {
  game.shake();
  game.lose();
});

game.onTouch("fles", (ding) => {
  if (game.level === 2) {
    game.splash("Mo: Hoe komt deze fles hier nu terecht?");
    game.splash("Fles: Om de aliens te verslaan, schiet je met lasers op hen!");
  }
  if (game.level === 3) {
    game.splash("Mo: Opnieuw de fles?");
    game.splash("Fles: Spring om naar boven te raken!");
  }
  if (game.level === 4) {
    game.splash("Mo: Wat ligt er daar?");
    game.splash("Fles: Let op voor de stenen en de aliens! Je bent er bijna!");
  }
  ding.say("Nog veel succes!");
});

game.onTouch("vlag", () => {
  game.nextLevel();
});
`;
  const page = (title, goal, keys) => `<h1>${title}</h1>\n<p>${goal}</p>\n<div id="game"></div>\n<h2>Knoppen</h2>\n<ul>\n${keys.map(k => `  <li>${k}</li>\n`).join("")}</ul>\n`;
  /* De plekken voor vlag, Blandius en de eindbaas worden voorwerpen. De andere gekleurde vakjes leest de code met game.tiles. */
  function build(kit, hero, extra, o) {
    const levels = kit.levels.map((l, i) => {
      let goal = l.goal && { sprite: "vlag", ...l.goal }; const map = l.map.map((r, row) => [...r].map((c, col) => { if (extra[c]) { goal = { sprite: extra[c], col, row }; return "."; } return c; }).join("")); return { map, player: { ...l.player }, actors: [{ id: `${goal.sprite}-${i + 1}`, kind: "goal", ...goal }] };
    }), used = new Set(levels.flatMap(l => l.map).join("")), first = levels[0];
    return clone({ format: "gik-room", version: 1, id: o.id, title: o.title, texts: o.texts, screen: { width: 160, height: 120 }, tileSize: 16, palette: KIT.palette, background: o.background, backdrop: kit.backdrop, tiles: Object.fromEntries(Object.entries(kit.tiles).filter(([k]) => used.has(k))), map: first.map, sprites: base(kit), animations: kit.animations, player: { id: hero, sprite: hero, ...first.player, speed: 100, gravity: 350 }, actors: first.actors, win: { type: "reach-goal", pickups: 0 }, rules: "code", levels: levels.slice(1) });
  }
  const GAMES = [
    { id: "marcus", title: "Super Marcus", text: "5 levels, met barbaren, speren en een eindbaas.", room: () => build(KIT.marcus, "marcus", { n: "blandius", x: "baas" }, { id: "super-marcus", title: "Super Marcus", background: 9, texts: { intro: "Loop, spring met A en gooi met B.", win: "Vincis!", lose: "Perdis! Finis ludi!" } }),
      code: { "game.js": MARCUS, "index.html": page("Super Marcus", "Help Marcus de barbaren te verslaan en Blandius te redden.", ["Pijltjes: lopen", "A: springen", "B: een speer gooien"]), "style.css": L.STARTER["style.css"] } },
    { id: "astromo", title: "Crashing Astromo", text: "4 levels op de maan, met aliens, burgers en lasers.", room: () => build(KIT.astromo, "astronaut", {}, { id: "crashing-astromo", title: "Crashing Astromo", background: 15, texts: { intro: "Loop, spring met A en schiet met B.", win: "WINNER!!!", lose: "BOEMMM!!!" } }),
      code: { "game.js": ASTROMO, "index.html": page("Crashing Astromo", "Mo is neergestort op de maan. Zoek in elk level de vlag.", ["Pijltjes: lopen", "A: springen", "B: een laser schieten"]), "style.css": L.STARTER["style.css"] } }
  ];
  /* Een kopie als gewoon project. Ze opent in Mijn game. */
  function open(id) { const g = GAMES.find(g => g.id === id), p = root.GikProject.create({ title: g.title, room: g.room(), code: g.code, courseVersion: "vaardigheden-2", exercises: Object.fromEntries(Object.entries(L.EXERCISES).map(([id, e]) => [id, e.start])) }); p.workspace = "mijn-game"; p.exercise = "testen-code"; return p; }
  // De tekening op de projectpagina: elke plek toont al wat de code erop zet.
  for (const g of GAMES) g.cover = () => { const r = g.room(); r.map = r.map.map((l, row) => [...l].map((c, col) => { const id = r.tiles[c]?.id || ""; if (!id.startsWith("plek-")) return c; r.actors.push({ id: `voor-${col}-${row}`, kind: "pickup", sprite: id.slice(5), col, row }); return "."; }).join("")); while (r.player.row < r.map.length - 2 && !r.tiles[r.map[r.player.row + 1][r.player.col]]?.solid) r.player.row++; return r; };
  root.GikVoorbeelden = { GAMES, open };
})(globalThis);
