// node --test platform/assets/test.cjs
const test = require("node:test"), assert = require("node:assert/strict");
for (const f of ["../contracts/portable-room.js", "../contracts/project.js", "../storage/gik.js", "./model.js"]) require(f);
const { GikAssets: A, GikProject: P, GikFile: F, PortableRoom } = globalThis, example = () => structuredClone(require("../contracts/portable-room-v1.example.json"));
const ok = r => { assert.equal(r.message, undefined); assert.deepEqual(PortableRoom.check(r.room), []); return r.room; };

test("openen en ongewijzigd terugzetten laat elke tekening gelijk", () => { const r = example(); for (const n of A.names(r)) assert.deepEqual(ok(A.apply(r, A.sheet(r, "sprite", n))), r); for (const k in r.tiles) assert.deepEqual(ok(A.apply(r, A.sheet(r, "tile", k))), r); });
test("tekenen snijdt lege randen weg en houdt verwijzingen gelijk", () => {
  const r = example(), s = A.sheet(r, "sprite", "robot"); s.frames[0] = A.setPixels(A.blank(16), A.line([2, 3], [9, 10]), "7"); const n = ok(A.apply(r, s));
  assert.equal(n.sprites.robot.length, 8); assert.equal(n.sprites.robot[0], "7......."); assert.deepEqual(n.actors, r.actors); assert.deepEqual(Object.keys(n.sprites), Object.keys(r.sprites)); assert.deepEqual(r, example());
});
test("vullen, spiegelen en lijn", () => { const g = ["1..", ".1.", "..."], split = ["1.1", "111", "..."]; assert.deepEqual(A.fill(split, 1, 0, "4"), ["141", "111", "..."]); assert.deepEqual(A.fill(g, 2, 0, "4"), ["144", "414", "444"]); assert.deepEqual(A.mirror(g), ["..1", ".1.", "..."]); assert.deepEqual(A.line([0, 0], [3, 1]), [[0, 0], [1, 0], [2, 1], [3, 1]]); });
test("animatie: beelden zijn even groot, volgorde en verwijderen kloppen", () => {
  const r = example(), s = A.sheet(r, "sprite", "held"); s.frames.push(A.setPixels(s.frames[0], [[0, 15]], "2")); s.ms = 120; const n = ok(A.apply(r, s)); assert.deepEqual(n.animations, { held: { frames: ["held-beeld-2"], ms: 120 } });
  assert.equal(n.sprites.held[0].length, n.sprites["held-beeld-2"][0].length); assert.deepEqual(A.names(n), A.names(r)); const back = A.sheet(n, "sprite", "held"); assert.equal(back.frames.length, 2); assert.deepEqual(ok(A.apply(n, back)), n);
  back.frames.shift(); const one = ok(A.apply(n, back)); assert.equal(one.animations, undefined); assert.equal(one.sprites["held-beeld-2"], undefined);
});
test("lege of te grote tekening verandert het spel niet en zegt waarom", () => {
  const r = example(), s = A.sheet(r, "sprite", "held"); s.frames[0] = A.blank(16); assert.match(A.apply(r, s).message, /minstens één pixel/);
  const n = ok(A.put(r, "kristal", 0, 5)), k = A.sheet(n, "sprite", "kristal"); k.frames[0] = Array(16).fill("9".repeat(16)); assert.match(A.apply(n, k).message, /te groot voor kolom 1, rij 6: Kristal steekt buiten het level/);
});
test("level: tegels, plaatsen, verplaatsen en wissen", () => {
  let r = ok(A.setTiles(example(), A.line([0, 7], [3, 7]), "m")); assert.equal(r.map[7].slice(0, 5), "mmmm."); assert.equal(A.solid(r, "m", false).room.tiles.m.solid, false);
  const blocked = A.setTiles(r, [[1, 12], [3, 12]], "m"); assert.match(blocked.note, /Held staat op kolom 2, rij 13/); assert.equal(blocked.room.map[12].slice(0, 5), "...m.");
  assert.match(A.put(r, "kristal", 0, 14).message, /raakt een muur/); r = ok(A.put(r, "kristal", 12, 5)); assert.equal(r.actors.at(-1).id, "kristal-3"); assert.match(A.put(r, "kristal", 12, 5).message, /staat al/);
  r = ok(A.move(r, "kristal-3", 13, 5)); assert.equal(r.actors.find(a => a.id === "kristal-3").col, 13); const ship = r.actors.find(a => a.kind === "goal"); r = ok(A.put(r, "schip", 10, 12)); assert.equal(r.actors.filter(a => a.kind === "goal").length, 1); assert.equal(r.actors.find(a => a.kind === "goal").id, ship.id);
  assert.match(A.erase(r, 10, 12).message, /doel nodig/); assert.match(A.erase(r, 1, 12).message, /speler/); r = ok(A.erase(r, 13, 5)); const less = A.erase(r, 8, 9); assert.equal(less.room.win.pickups, 1); assert.match(less.note, /1 voorwerp /);
});
test("vast maken van een tegel met iets erin wordt geweigerd", () => { let r = ok(A.addTile(example())); const k = Object.keys(r.tiles).at(-1); r = ok(A.solid(r, k, false)); r = ok(A.setTiles(r, [[1, 12]], k)); assert.match(A.solid(r, k, true).message, /Held staat in deze tegel/); });
test("nieuwe tekeningen, namen en rollen", () => { let r = ok(A.addSprite(example(), "enemy")); assert.equal(A.role(r, "vijand-1"), "enemy"); r = ok(A.rename(r, "vijand-1", " Draak ")); assert.equal(A.label(r, "vijand-1"), "Draak"); r = ok(A.put(r, "vijand-1", 5, 12)); assert.equal(r.actors.at(-1).kind, "enemy"); assert.equal(A.label(ok(A.rename(r, "vijand-1", "")), "vijand-1"), "Vijand 1"); });
test("project: honderden wijzigingen blijven klein, mijlpaal behoudt zijn tekening, .gik geeft alles terug", () => {
  const p = P.create({ room: example(), code: { "game.js": "", "index.html": "", "style.css": "" }, exercises: { a: "" } }), first = P.room(p); P.snapshot(p, "Start");
  for (let i = 0; i < 300; i++) { const r = P.room(p), s = A.sheet(r, "sprite", "robot"); s.frames[0] = A.setPixels(s.frames[0], [[i % 16, 12]], "123456789"[i % 9]); P.setRoom(p, ok(A.apply(r, s))); }
  assert.ok(Object.keys(p.objects).length < 12); let r = P.room(p), s = A.sheet(r, "sprite", "held"); s.frames.push(A.mirror(s.frames[0])); r = ok(A.rename(ok(A.apply(r, s)), "held", "Nova")); P.setRoom(p, r); assert.deepEqual(P.check(p), []);
  return F.unpack(F.pack(p)).then(x => { assert.equal(x.ok, true); assert.deepEqual(P.room(x.project), P.room(p)); assert.equal(P.content(x.project), P.content(p)); P.restore(p, "h1"); assert.deepEqual(P.room(p), first); });
});
test("geschiedenis: vooruit, terug en een nieuwe tak", () => { const h = A.history(3); [1, 2, 3, 4].forEach(h.push); assert.deepEqual([h.undo(), h.undo(), h.undo(), h.undo()], [4, 3, 2, undefined]); assert.equal(h.redo(), 2); h.push(9); assert.deepEqual(h.can, { undo: true, redo: false }); });
