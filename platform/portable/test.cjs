// node --test platform/portable/test.cjs
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
require("../jump/parser.js"); require("../contracts/portable-room.js"); require("./arcade.js"); require("./web.js"); require("./engine.js");
const { GikArcade, GikWeb, GikEngine } = globalThis, room = require("../contracts/portable-room-v1.example.json");
const read = f => fs.readFileSync(path.join(__dirname, f), "utf8");
const ts = source => GikArcade.build({ room, source });
test("browsercode krijgt uitleg met regel en naam; de bron blijft gelijk", () => {
  const source = read("example/game-web.js"), copy = source, r = ts(source);
  assert.equal(r.ok, false); assert.equal(r.files, undefined); assert.equal(source, copy);
  assert.deepEqual(r.diagnostics.map(d => [d.line, d.name]), [[9, "document"]]);
  assert.match(r.diagnostics[0].message, /^Regel 9: document gebruikt de webpagina\. De Meowbit heeft dat niet\. Je webversie blijft werken/);
});
test("alle browserregels worden gemeld, tekst en commentaar niet", () => {
  const r = ts('// document\nconst a = 1;\n/* window\n fetch */\nlocalStorage.setItem("fetch", 1);\nsetTimeout(() => alert(1), 5);\nplayer.document = 1;');
  assert.deepEqual(r.diagnostics.map(d => d.line + d.name), ["5localStorage", "6setTimeout", "6alert"]);
});
test("andere niet-ondersteunde code krijgt uitleg", () => {
  for (const [source, line, text] of [["while (true) {}", 1, /while kent de Meowbit-export nog niet/], ["\nplayer.vy = player.onGround();", 2, /getal nodig/],
    ["let a = 1;\na = true;", 2, /dezelfde soort/], ["if (player.vy === true) {}", 1, /niet samen gebruiken/], ["player.vy = -true;", 1, /rekenen/], ['game.onPress("B", () => {});', 1, /knop "A"/]]) {
    const r = ts(source); assert.equal(r.ok, false, source); assert.equal(r.diagnostics[0].line, line); assert.match(r.diagnostics[0].message, text); assert.match(r.diagnostics[0].message, /Je broncode blijft staan/);
  }
});
test("vertaling houdt namen apart en gebruikt strikte gelijkheid", () => {
  const code = ts('let held = 2;\ngame.onPress("A", () => { if (held == 2 && player.onGround()) { player.vy = -150; } else { return; } held = held + 1; });').files["main.ts"];
  assert.match(code, /let mijn_held = 2/); assert.match(code, /\(mijn_held === 2\) && held\.isHittingTile/); assert.match(code, /mijn_held = \(mijn_held \+ 1\)/);
});
test("Arcade-pakket bevat de originele bron en kamer", () => {
  const source = read("example/game.js"), { files } = ts(source);
  assert.equal(files["game.js.txt"], source); assert.deepEqual(JSON.parse(files["room.json"]), room); assert.doesNotMatch(files["main.ts"], /meld\(|GIK/);
});
test("webpakket bewaart de bron exact, ook met lastige tekens", () => {
  const source = 'const t = "</script><!-- é ` ${1}";\n' + read("example/game-web.js");
  const page = GikWeb.build({ room: { ...room, title: '<b>"&' }, source, engine: "", player: "" });
  const data = page.match(/id="project">(.*?)<\/script>/s)[1];
  assert.equal(JSON.parse(data).source, source); assert.match(page, /<title>&lt;b&gt;&quot;&amp;<\/title>/); assert.match(page, /default-src 'none'/);
});
test("motor: springen kan meteen bij de start", () => {
  const events = GikEngine.replay(room, (player, game) => game.onPress("A", () => { if (player.onGround()) player.vy = -150; }), [{ t: 0, button: "a", down: true }]);
  assert.equal(events[0].type, "jump");
  const twice = [[true, 0], [false, 0], [true, 0]].map(([down, t]) => ({ t, button: "a", down }));
  assert.deepEqual(GikEngine.replay(room, (player, game) => game.onPress("A", () => { if (player.onGround()) player.vy = -150; }), twice).slice(0, 2).map(e => e.type), ["jump", "no-jump"]);
});
test("motor: muren, rand, verlies, te weinig kristallen en stilstand na het einde", () => {
  const none = () => {}, run = (r, trace) => GikEngine.replay(r, none, trace);
  const wall = structuredClone(room); wall.actors = [{ ...room.actors[3], col: 1, row: 5 }]; wall.win.pickups = 0;
  const g = GikEngine.create(wall, none); g.button("right", true); for (let i = 0; i < 300; i++) g.step(); assert.equal(g.hero.x + g.hero.w, 160);
  g.button("right", false); g.button("left", true); for (let i = 0; i < 400; i++) g.step(); assert.ok(g.hero.x === 0);
  assert.deepEqual(run(room, [{ t: 0, button: "right", down: true }, { t: 2500, button: "right", down: false }]).map(e => e.type), ["lose"]);
  const early = structuredClone(room); early.actors = [room.actors[0], { ...room.actors[3], col: 5 }]; early.win.pickups = 1;
  assert.deepEqual(run(early, [{ t: 0, button: "right", down: true }, { t: 2500, button: "right", down: false }]), []);
});
test("animatie: Arcade houdt één botsingsdoos, zonder animatie blijft de uitvoer gelijk", () => {
  const source = 'game.onPress("A", () => { player.vy = -150; });', r = structuredClone(room), plain = GikArcade.build({ room, source }).files["main.ts"]; assert.doesNotMatch(plain, /vast\(|toon\(/);
  r.sprites["robot-beeld-2"] = r.sprites.robot; r.animations = { robot: { frames: ["robot-beeld-2"], ms: 200 } }; const ts = GikArcade.build({ room: r, source }).files["main.ts"], i = r.actors.findIndex(a => a.sprite === "robot");
  assert.ok(ts.includes(`const film0 = [tekening${Object.keys(r.sprites).indexOf("robot")}, tekening${Object.keys(r.sprites).indexOf("robot-beeld-2")}]\n`) && ts.includes(`toon(dingen[${i}], film0, 200, true)`)); assert.match(ts, /vast\(sprite\)\n    sprite\.bottom/);
});
