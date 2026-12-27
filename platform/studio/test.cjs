// node --test platform/studio/test.cjs
const test = require("node:test"), assert = require("node:assert/strict");
for (const f of ["../contracts/portable-room.js", "../contracts/example-room.js", "../contracts/project.js", "../jump/parser.js", "../jump/sim.js", "../portable/engine.js", "../runtime/src/probe.js", "./lessons.js", "./editor.js", "../skills/kit.js", "../skills/logic.js", "../skills/data.js"]) require(f);
const { GikLessons: L, GikEditor: E, GikProject: G, JumpSim: S, GikProbe: P, GikEngine } = globalThis;
const put = (text, card) => { const at = text.indexOf("^"), r = E.place(text.replace("^", ""), at, at, card); return r.text.slice(0, r.from) + "[" + r.text.slice(r.from, r.to) + "]" + r.text.slice(r.to); }, card = id => L.CARDS["game.js"].find(c => c.id === id);
test("de kamer van Marcus voldoet aan het contract", () => assert.deepEqual(globalThis.PortableRoom.check(L.ROOM), []));
test("een nieuw project is geldig", () => assert.deepEqual(G.check(G.create({ room: globalThis.GikExampleRoom, code: L.STARTER, exercises: Object.fromEntries(Object.entries(L.EXERCISES).map(([k, e]) => [k, e.start])) })), []));
test("blokken komen op de juiste plaats", () => {
  assert.equal(put("", card("knop")).replace("^", ""), 'game.onPress("A", () => {\n  []\n});'); assert.equal(put("a();^", card("snelheid")), "a();\nplayer.vy = [-150];");
  assert.equal(put('game.onPress("A", () => {^\n});', card("als-grond")), 'game.onPress("A", () => {\n  if (player.onGround()) {\n    []\n  }\n});');
  assert.equal(put('game.onPress("A", () => {\n^\n});', card("snelheid")), 'game.onPress("A", () => {\n  player.vy = [-150];\n});'); assert.equal(put("  x();\n  ^\n", card("snelheid")), "  x();\n  player.vy = [-150];\n");
  assert.equal(put("if (^) {}", card("grond")), "if (player.onGround()[]) {}"); assert.equal(put("a();\n\n^b();", card("zwaartekracht")), "a();\n\nb();\nplayer.gravity = [350];");
});
test("sprong uit twee metingen toont hetzelfde getal", async () => { for (const s of [L.EXAMPLE, L.HIGHER]) { const start = new Function("player", "game", s), r = await P.jump(async run => P.track(GikEngine, start, run)); assert.equal(r.peak.toFixed(1), S.attempt(s, S.measure).value.peak.toFixed(1)); } });
test("voorkant.js hoort bij de huidige voorbeeldgames", () => { const fs = require("node:fs"), path = require("node:path"); assert.equal(fs.readFileSync(path.join(__dirname, "voorkant.js"), "utf8"), require("./voorkant.cjs").build(), "Voer studio/voorkant.cjs opnieuw uit"); });
test("startpagina en Studio: elk bestand bestaat, oud adres stuurt door", () => { const fs = require("node:fs"), path = require("node:path"), root = path.join(__dirname, "../.."); for (const p of ["index.html", "platform.html"]) for (const [, f] of fs.readFileSync(path.join(root, p), "utf8").matchAll(/(?:src|href)="([^"#:]+)"/g)) assert.ok(fs.existsSync(path.join(root, f)), `${p}: ${f}`); const old = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"); assert.match(old, /platform\.html/); assert.match(old, /location\.hash/); });
