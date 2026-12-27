// node --test platform/export/test.cjs
const test = require("node:test"), assert = require("node:assert/strict");
for (const f of ["../contracts/portable-room.js", "../contracts/example-room.js", "../contracts/project.js", "../storage/gik.js", "../runtime/bundle.js", "./export.js", "./inspect.js", "../assets/model.js"]) require(f);
const { GikProject: P, GikExport: X, GikInspect: I, GikAssets: A, GikExampleRoom, PortableRoom } = globalThis;
const make = () => { const p = P.create({ title: "Maanreis", room: GikExampleRoom, code: { "game.js": "// eerste\nplayer.vy = 1; const u = 'http://geen // opmerking';", "index.html": '<!-- plan -->\n<h1>Hoi</h1><div id="game"></div>', "style.css": "/* kleur */\n@media (a) { p { color: red } }" }, exercises: { a: "" } }); return p; };
test("privégegevens komen in geen enkele openbare export", () => {
  const p = make(); let n = 0; const mark = () => `GEHEIM${++n}X`; p.exercises.a = { draft: mark(), answer: mark() }; p.progress.example.why = mark(); p.progress.example.prediction = mark(); p.reflections["mijn-sprong"] = mark(); P.snapshot(p, mark()); p.history[0].code["game.js"] = mark();
  let r = A.addSprite(P.room(p), "enemy"); r = A.rename(r.room, r.name, "GEHEIM88X").room; r = A.rename(r, "held", "GEHEIM99X").room; r = A.addTile(r).room; P.setRoom(p, r); assert.deepEqual(P.check(p), []);
  const out = X.single(p) + X.files(p).map(f => f.join("\n")).join("\n"); assert.doesNotMatch(out, /GEHEIM/); assert.doesNotMatch(out, /vijand-1|tegel-1/); assert.ok(!out.includes(p.projectId)); for (const k of ["reflections", "exercises", "history", "progress", "labels"]) assert.ok(!out.includes(`"${k}"`), k);
  assert.match(JSON.stringify(p), /GEHEIM1X.*GEHEIM/); const h = I.inspect(p).hidden; assert.deepEqual(h, { answers: 3, predicted: 1, versions: 1, drawings: 1, names: 2 });
});
test("openbare kamer is geldig en speelt hetzelfde, ook met animatie", () => { const p = make(), r = P.room(p), s = A.sheet(r, "sprite", "held"); s.frames.push(A.mirror(s.frames[0])); P.setRoom(p, A.apply(r, s).room); const { room } = X.pick(p); assert.deepEqual(PortableRoom.check(room), []); assert.deepEqual(room.animations.held.frames, ["held-beeld-2"]); assert.deepEqual([room.map, room.actors, room.player], [r.map, r.actors, r.player]); });
test("opmerkingen en gegevens worden gevonden met de juiste regel", () => {
  const p = make(); assert.deepEqual(I.inspect(p).notes, [{ file: "game.js", line: 1, text: "eerste" }, { file: "index.html", line: 1, text: "plan" }, { file: "style.css", line: 1, text: "kleur" }]); assert.equal(I.inspect(p).alerts.length, 1);
  p.code["index.html"] = "<p>x</p>\n<p>Mail mij: nova.test@example.org of 0470 12 34 56</p>\n<p>Teststraat 12</p>"; p.code["game.js"] = "player.vy = -150; player.gravity = 350;"; assert.deepEqual(I.inspect(p).alerts.map(a => [a.where, a.line, a.what]), [["index.html", 2, "een e-mailadres"], ["index.html", 2, "een telefoonnummer"], ["index.html", 3, "een adres"]]);
  p.code["index.html"] = "<p>Versie 2026. Score 1200, snelheid -150. Tijd 10.34</p>"; p.code["style.css"] = "body { background: #003344; width: 0100px }"; assert.deepEqual(I.inspect(p).alerts, []);
});
test("eigen spelregels werken ook in de openbare kamer; enkel namen uit de code gaan mee", () => {
  require("../portable/engine.js"); require("../arcade/release.js"); const p = make(), start = 'game.onTouch("Gouden munt", (ding) => {\n  game.score += 1;\n  ding.remove();\n});\n'; let r = { ...P.room(p), rules: "code" }; r = A.rename(r, "kristal", "Gouden munt").room; r = A.rename(r, "robot", "GEHEIM5X").room; P.setRoom(p, r); p.code["game.js"] = start;
  const { room, code } = X.pick(p); assert.deepEqual([room.rules, room.labels], ["code", { kristal: "Gouden munt" }]); assert.deepEqual(PortableRoom.check(room), []); assert.doesNotMatch(X.single(p), /GEHEIM/); const c = globalThis.GikEngine.create(room, new Function("player", "game", code["game.js"])), k = c.actors.find(a => a.id === "kristal-1"); c.hero.x = k.x; c.hero.y = k.y; c.step(); assert.deepEqual([k.gone, c.score], [true, 1]);
  const release = globalThis.GikRelease.make(p, { maker: "Nova", premise: "Haal alles op." }); assert.deepEqual(globalThis.GikRelease.check(release), []); release.room.labels.robot = "Nova Peeters"; assert.match(globalThis.GikRelease.check(release).join(), /namen die niet in de code staan/);
});

test("worp gaat mee; ongebruikte namen en tekeningen niet, ook niet als ze op een stukje code lijken", () => {
  require("../portable/engine.js"); const p = make(), r = { ...P.room(p), rules: "code" }, t = Object.keys(r.tiles), art = r.sprites[r.actors[0].sprite]; r.sprites = { ...r.sprites, speer: art, geheim: art, bal: art }; r.labels = { geheim: "Mo", speer: "Pilum" };
  r.tiles = structuredClone(r.tiles); r.tiles[t[0]].id = "mama"; p.code["game.js"] = '// move "bal"\ngame.onPress("B", () => { player.throw("pilum"); });\n'; p.code["room.json"] = JSON.stringify(r); const q = { ...p, room: r }, old = P.room; P.room = () => structuredClone(r); let out; try { out = X.pick(q).room; } finally { P.room = old; }
  assert.ok(out.sprites.speer && !out.sprites.geheim && !out.sprites.bal); assert.deepEqual(out.labels, { speer: "Pilum" }); assert.doesNotMatch(JSON.stringify(out), /mama|Mo"/); assert.deepEqual(PortableRoom.check(out), []); const g = globalThis.GikEngine.create(out, new Function("player", "game", p.code["game.js"])); g.button("b", true); g.step(); assert.equal(g.thrown, 1);
  P.room = () => { const x = structuredClone(r); x.rules = undefined; delete x.rules; return x; }; try { assert.equal(X.pick(q).room.tiles[t[0]].id, "mama"); } finally { P.room = old; }
});
