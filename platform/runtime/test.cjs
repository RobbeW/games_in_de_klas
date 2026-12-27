// node --test platform/runtime/test.cjs
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
for (const f of ["../contracts/portable-room.js", "../contracts/project.js", "../contracts/example-room.js", "../storage/gik.js", "../portable/engine.js", "./src/messages.js", "./src/probe.js", "./bundle.js", "../export/export.js"]) require(f);
const { GikMessages: M, GikProbe: B, GikEngine: E, GikExport: X, GikProject: G, GikFile: F } = globalThis;
const jump = source => { const start = new Function("player", "game", source); return B.jump(async run => B.track(E, start, run)); }, on = body => `game.onPress("A", () => { ${body} });`;
test("bundle.js is actueel", () => assert.equal(fs.readFileSync(path.join(__dirname, "bundle.js"), "utf8"), require("./build.cjs")));
test("de proefkamer voldoet aan het contract", () => assert.deepEqual(globalThis.PortableRoom.check(B.FLOOR), []));
test("sprongmeting: −180 komt hoger, en echte JavaScript telt mee", async () => {
  const a = await jump(on("if (player.onGround()) player.vy = -150;")), b = await jump(on("if (player.onGround()) player.vy = -180;"));
  assert.ok(Math.abs(a.peak - 150 ** 2 / 700) < 1.5, a.peak); assert.ok(Math.abs(b.peak - 180 ** 2 / 700) < 1.5, b.peak);
  for (const r of [a, b, await jump("const s = [100, 50].reduce((x, y) => x + y); function spring() { if (!player.onGround()) return; player.vy = -s; }" + on("spring();"))]) assert.deepEqual([r.floor, r.inAir, r.landing], [true, [], true]);
  const free = await jump(on("player.vy = -150;")); assert.deepEqual(free.inAir, ["rising", "top", "falling"]);
  const upside = await jump(on("if (!player.onGround()) player.vy = -150;")); assert.deepEqual([upside.floor, upside.upside], [false, true]);
  const once = await jump("let klaar = false;" + on("if (!klaar) { klaar = true; player.vy = -150; }")); assert.deepEqual([once.floor, once.inAir, once.landing], [true, [], false]);
  assert.equal((await jump("player.gravity = 0;" + on("if (player.onGround()) player.vy = -150;"))).landed, false); assert.equal((await jump("")).upside, false);
});
test("meldingen in het Nederlands en de regel van één lus", () => {
  for (const [raw, re] of [["Uncaught ReferenceError: plaer is not defined", /plaer bestaat niet/], ["Uncaught TypeError: player.spring is not a function", /player\.spring is geen opdracht/], ["Uncaught SyntaxError: Unexpected token '}'", /teken }/], ["Uncaught TypeError: Assignment to constant variable.", /const/], ["iets anders", /De browser meldt: iets anders/]]) assert.match(M.explain(raw, true), re);
  assert.match(M.explain("document is not defined", true), /losse webversie/); assert.equal(M.loopLine("// while\nlet a = 'for';\n\nwhile (true) {}"), 4); assert.equal(M.loopLine("for(;;){}\nwhile(1){}"), null);
});
test("export bevat code en kamer, en nooit privéwerk", async () => {
  const code = { "game.js": '// </script> <!-- é\nplayer.vy = 1; // $& $1', "index.html": "<h1>Hoi</h1>", "style.css": "p{color:red}/*</style>*/" }, p = G.create({ title: "Mijn & game", room: globalThis.GikExampleRoom, code, exercises: { sprong: "GEHEIM-1" } });
  p.exercises.sprong.answer = "GEHEIM-2"; p.reflections.x = "GEHEIM-3"; p.progress.example.why = "GEHEIM-4"; G.snapshot(p, "GEHEIM-5"); p.history[0].code["game.js"] = "GEHEIM-6"; const id = p.projectId;
  const one = X.single(p), all = X.files(p), text = one + JSON.stringify(all) + Buffer.from(X.folder(p)).toString("latin1"); assert.doesNotMatch(text, /GEHEIM/); assert.ok(!text.includes(id));
  assert.equal(JSON.parse(/id="gik-data">(.*?)<\/script>/s.exec(one)[1]).source, code["game.js"]); const get = n => all.find(f => f[0] === n)[1];
  assert.ok(get("game.js").includes("\n" + code["game.js"] + "\n")); assert.equal(get("style.css"), code["style.css"]); assert.ok(get("index.html").endsWith(code["index.html"])); assert.match(one, /<title>Mijn &amp; game<\/title>/); assert.equal(X.name(p), "mijn-game");
});
