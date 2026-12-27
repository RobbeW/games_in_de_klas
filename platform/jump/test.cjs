// node --test platform/jump/test.cjs
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
require("./parser.js"); require("./sim.js");
const { attempt, measure, checkGuard, explain, proposeCopy, create } = globalThis.JumpSim;
const { read } = globalThis.JumpParser;

const code = (condition = "player.onGround()", vy = "-150") =>
  `player.gravity = 350;\n\ngame.onPress("A", () => {\n  if (${condition}) {\n    player.vy = ${vy};\n  }\n});\n`;
const run = (source, work) => { const r = attempt(source, work); assert.ok(r.ok, r.message); return r; };
const guard = source => { const r = run(source, checkGuard); return { ...r.value, hint: explain(r.program, r.value) }; };

test("T1: -180 komt hoger dan -150 bij gelijke zwaartekracht", () => {
  const a = run(code(), measure).value, b = run(code(undefined, "-180"), measure).value;
  assert.ok(Math.abs(a.peak - 150 ** 2 / 700) < 0.1, a.peak);
  assert.ok(Math.abs(b.peak - 180 ** 2 / 700) < 0.1, b.peak);
  assert.equal(a.gravity, b.gravity); assert.ok(a.landed && b.landed);
});
test("T1: druk in de lucht heeft geen effect, na de landing wel", () => {
  const g = create(read(code()).program);
  g.press(); for (let i = 0; i < 10; i++) g.step();
  const before = g.vy; g.press(); assert.equal(g.vy, before);
  while (!g.onGround()) g.step();
  g.press(); assert.equal(g.vy, -150);
});
test("juiste en gelijkwaardige oplossingen slagen", () => {
  for (const source of [code(), code("player.onGround()===true"), code("!(!player.onGround())"),
    'player.gravity=350;game.onPress(\'A\',function(){if(!player.onGround())return;player.vy=-180});',
    'const sprong = -170\nplayer.gravity = 350\ngame.onPress("A", () => {\n  const mag = player.onGround()\n  if (mag) player.vy = sprong\n})'])
    assert.equal(guard(source).passed, true, source);
});
test("T1: een omgekeerde voorwaarde krijgt een hint bij regel 4", () => {
  const r = guard(code("!player.onGround()"));
  assert.equal(r.floor, false); assert.equal(r.air, false); assert.equal(r.landing, false);
  assert.equal(r.hint.line, 4); assert.match(r.hint.message, /omgekeerd/);
});
test("foute voorwaarden falen op gedrag", () => {
  assert.deepEqual(guard(code("player.onGround() || player.vy < 0")).inAir, ["rising"]);
  assert.deepEqual(guard(code("player.vy == 0")).inAir, ["top"]);
  assert.deepEqual(guard(code("true")).inAir, ["rising", "top", "falling"]);
  assert.equal(guard('// if (player.onGround())\ngame.onPress("A", () => { player.vy = -150; });').air, false);
  assert.match(guard(code("false")).hint.message, /Vanaf de grond/);
  assert.match(guard(code(undefined, "150")).hint.message, /naar beneden/);
  assert.match(guard("player.gravity = 350;").hint.message, /luistert nog niet/);
  assert.match(guard(code().replace("350", "0")).hint.message, /landt je speler niet/);
  const once = guard('let klaar = true;\ngame.onPress("A", () => { if (klaar) { player.vy = -150; klaar = false; } });');
  assert.equal(once.air, true); assert.equal(once.landing, false);
});
test("onbekende of gevaarlijke code wordt uitgelegd en nooit uitgevoerd", () => {
  globalThis.hit = 0;
  const cases = [["hit = 1;", 1], ["while (true) {}", 1], ["fetch('x')", 1], ["globalThis.hit = 1", 1],
    ["player.constructor.constructor('hit=1')()", 1], ["player.__proto__ = 1", 1], ["\n\nplayer.vy = −180;", 3],
    [code("player.onGround"), 4], [code("player.onGround() = true"), 4], [code().replace("onPress", "onpress"), 3],
    [code().replace("  }\n});", "  }\n"), 6], ["player.vy += 5;", 1], ["player.vy = 1,5;", 1], ["return;", 1],
    ["player.vy = " + "(".repeat(3000), 1], ["player.vy = " + "!".repeat(3000), 1], ["x".repeat(5000), 1],
    ["player.vy = 1/0;", 1], ["player.vy = true;", 1], ["const a = 1;\na = 2;", 2], ["player.vy = a;\nconst a = 1;", 1],
    [code().replace("350;", "350 351;"), 1], ["let constructor = constructor;", 1], ["player.vy = toString;", 1]];
  for (const [source, line] of cases) {
    const r = attempt(source, measure);
    assert.equal(r.ok, false, source.slice(0, 60)); assert.equal(r.line, line, source.slice(0, 60) + " → " + r.message);
    assert.ok(r.message.length > 10);
  }
  assert.equal(globalThis.hit, 0);
});
test("kopie vervangt enkel het A-knopdeel en behoudt eigen regels", () => {
  const mine = '// maan\nplayer.gravity = 200;\n\ngame.onPress("A", () => {\n  player.vy = -90;\n}); // eind\n';
  const p = proposeCopy(code(), mine);
  assert.equal(p.part, true);
  assert.ok(p.text.startsWith("// maan\nplayer.gravity = 200;")); assert.ok(p.text.endsWith("// eind\n")); assert.ok(p.text.includes("onGround"));
  assert.equal(proposeCopy(code(), "kapot (").part, false);
  assert.equal(proposeCopy('const s = -99;\ngame.onPress("A", () => { player.vy = s; });', mine).part, false);
  assert.equal(proposeCopy("kapot (", mine).ok, false);
});
test("de broncode gebruikt geen eval, netwerk of opslag", () => {
  for (const f of ["parser.js", "sim.js", "app.js", "index.html", "style.css"]) {
    const text = fs.readFileSync(path.join(__dirname, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    assert.doesNotMatch(text, /\beval\s*\(|new Function|https?:\/\/|localStorage|indexedDB|fetch\(|innerHTML/, f);
  }
});
