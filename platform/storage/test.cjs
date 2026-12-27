// node --test platform/storage/test.cjs
const test = require("node:test"), assert = require("node:assert/strict"), zlib = require("node:zlib");
require("../contracts/portable-room.js"); require("../contracts/project.js"); require("./gik.js"); require("./store.js");
const { GikProject: G, GikFile: F, GikStore: S } = globalThis, room = require("../contracts/portable-room-v1.example.json");
const make = () => G.create({ title: "Ruimteredding", room, code: { "game.js": "\uFEFF// é ✓\r\nplayer.vy = -150;\r\n", "index.html": "<h1>Hoi</h1>", "style.css": "" }, exercises: { "spring-hoger": "a", "herstel-sprong": "b" }, now: 1000 });
const rich = () => { const p = make(); p.workspace = "oefening"; p.exercise = "herstel-sprong"; p.exercises["herstel-sprong"] = { draft: "kapot (", answer: "Omdat 🚀" }; p.progress.exercises["herstel-sprong"] = { attempts: 3, hints: 2, completed: true }; p.reflections["mijn-sprong"] = "Zweven";
  G.snapshot(p, "Eerste versie", "milestone", 5); const art = [...room.sprites.held]; art[0] = "..222222.."; G.setSprite(p, "held", art); p.code["game.js"] += "// nieuw"; return p; };
const memory = () => { const m = new Map(), s = { m, wait: null, fail: null, puts: 0, get: async id => structuredClone(m.get(id) || null), list: async () => [...m.values()], remove: async id => { m.delete(id); },
  put: async (p, expected) => { s.puts++; const c = structuredClone(p); if (s.wait) await s.wait; if (s.fail) throw s.fail; if (m.has(c.projectId) && m.get(c.projectId).revision !== expected) throw new S.ConflictError(); m.set(c.projectId, c); } }; return s; };

test("rondreis: pack en unpack geven exact hetzelfde project", async () => {
  const p = rich(); assert.deepEqual(G.check(p), []);
  const r = await F.unpack(F.pack(p)); assert.equal(r.ok, true, r.message); assert.deepEqual(r.project, p); assert.deepEqual(r.ignored, []);
  assert.deepEqual(globalThis.PortableRoom.check(G.room(p)), []);
});
test("mijlpalen: vaste tekeningen, terugzetten verliest niets, origineel is uniek", () => {
  const p = rich(), now = structuredClone(p.code); assert.equal(G.room(p).sprites.held[0], "..222222..");
  assert.equal(G.restore(p, "h1", 9), true); assert.equal(G.room(p).sprites.held[0], room.sprites.held[0]); assert.equal(p.history.at(-1).kind, "backup"); assert.deepEqual(p.history.at(-1).code, now);
  G.restore(p, "h2", 10); assert.deepEqual(p.code, now); assert.equal(G.room(p).sprites.held[0], "..222222..");
  assert.ok(G.snapshot(p, "Origineel", "original")); assert.equal(G.snapshot(p, "Nog een", "original"), null); assert.deepEqual(G.check(p), []);
});
test("elke afgebroken of beschadigde kopie wordt geweigerd", async () => {
  const good = F.pack(rich());
  for (let i = 0; i < 40; i++) { const cut = good.slice(0, Math.floor(good.length * i / 40)), r = await F.unpack(cut); assert.equal(r.ok, false); assert.ok(r.message.length > 20); }
  const data = Buffer.from(good), at = data.indexOf("player.vy"); data[at] ^= 1; assert.match((await F.unpack(new Uint8Array(data))).message, /beschadigd/);
  let silent = 0; const base = JSON.stringify(rich().code);
  for (let i = 0; i < 300; i++) { const c = good.slice(), k = (i * 7919) % c.length; c[k] ^= 255; const r = await F.unpack(c); if (r.ok && JSON.stringify(r.project.code) !== base) silent++; } assert.equal(silent, 0);
});
test("onveilige, dubbele, ontbrekende, te grote en nieuwere inhoud wordt geweigerd", async () => {
  const p = rich(), text = (o, name) => [name, JSON.stringify(o)], { code, objects, exercises, progress, history, reflections, ...meta } = p, no = async (files, re) => { const r = await F.unpack(F.zip(files)); assert.equal(r.ok, false); assert.match(r.message, re); };
  await no([["../x", ""]], /onveilige/); await no([["/x", ""]], /onveilige/); await no([["a\\b", ""]], /onveilige/); await no([["C:x", ""]], /onveilige/); await no([["a", ""], ["A", ""]], /twee keer/);
  await no([["hallo.txt", "x"]], /project\.json ontbreekt/); await no([text({ ...meta, formatVersion: 2 }, "project.json")], /nieuwere versie \(2\)/); await no([["project.json", "{"]], /beschadigd/);
  await no([["groot", "x".repeat(2e6 + 1)]], /te groot/); await no(Array.from({ length: 3001 }, (_, i) => ["f" + i, ""]), /te veel/);
  const lost = structuredClone(p); delete lost.objects[lost.history[0].refs.sprites.held]; assert.match((await F.unpack(F.pack(lost))).message, /Eerste versie verwijst naar held/);
  assert.match((await F.unpack(new Uint8Array(0))).message, /geen volledig/);
});
test("een opnieuw ingepakt bestand opent; een zipbom stopt op tijd", async () => {
  const deflated = (name, body, claim = body.length) => { const raw = zlib.deflateRawSync(body), n = Buffer.from(name), l = Buffer.alloc(30), c = Buffer.alloc(46), e = Buffer.alloc(22), sum = zlib.crc32(body);
    l.writeUInt32LE(0x04034b50); l.writeUInt16LE(8, 8); l.writeUInt16LE(n.length, 26); c.writeUInt32LE(0x02014b50); c.writeUInt16LE(8, 10); c.writeUInt32LE(sum, 16); c.writeUInt32LE(raw.length, 20); c.writeUInt32LE(claim, 24); c.writeUInt16LE(n.length, 28);
    e.writeUInt32LE(0x06054b50); e.writeUInt16LE(1, 8); e.writeUInt16LE(1, 10); e.writeUInt32LE(46 + n.length, 12); e.writeUInt32LE(30 + n.length + raw.length, 16); return new Uint8Array(Buffer.concat([l, n, raw, c, n, e])); };
  assert.match((await F.unpack(deflated("project.json", Buffer.from(JSON.stringify({ format: "gik-project", formatVersion: 9 }))))).message, /nieuwere versie/);
  assert.match((await F.unpack(deflated("project.json", Buffer.alloc(50e6), 1000))).message, /te groot/);
});
test("een trage schrijfbeurt toont nieuwer werk nooit als bewaard", async () => {
  const store = memory(), seen = []; let go; store.wait = new Promise(r => { go = r; });
  const s = S.session(store, make(), { delay: 1e6, onStatus: x => seen.push(x) }); const done = s.flush(); await null;
  s.edit(p => { p.code["game.js"] = "nieuwer"; }); assert.equal(s.status().unsaved, true); store.wait = null; go(); await done;
  assert.ok(seen.filter(x => x.name === "saved").every(x => !x.unsaved)); assert.equal(s.status().name, "saved"); assert.equal(store.m.get(s.project.projectId).code["game.js"], "nieuwer"); s.close();
});
test("mislukte opslag houdt het werk en lukt later opnieuw", async () => {
  const store = memory(), s = S.session(store, make(), { delay: 1e6 }); await s.flush(); store.fail = new Error("QuotaExceededError"); s.edit(p => { p.title = "Nieuw"; });
  assert.equal(await s.flush(), false); assert.equal(s.status().name, "failed"); assert.equal(s.project.title, "Nieuw");
  const file = await s.download(), r = await F.unpack(file.bytes); assert.equal(r.project.title, "Nieuw"); assert.equal(file.name, "nieuw.gik");
  store.fail = null; assert.equal(await s.flush(), true); assert.equal(store.m.get(s.project.projectId).title, "Nieuw"); s.close();
});
test("twee vensters: het tweede wordt een kopie en beide versies blijven", async () => {
  const store = memory(), a = S.session(store, make(), { delay: 1e6 }); await a.flush(); const b = S.session(store, structuredClone(a.project), { delay: 1e6, stored: true });
  a.edit(p => { p.code["game.js"] = "A"; }); await a.flush(); b.edit(p => { p.code["game.js"] = "B"; }); await b.flush();
  assert.equal(store.m.size, 2); assert.equal(b.status().copied, true); assert.match(b.project.title, /\(kopie\)$/); assert.deepEqual([...store.m.values()].map(p => p.code["game.js"]).sort(), ["A", "B"]); a.close(); b.close();
});
test("school, thuis, school: het nieuwere bestand vervangt; bij twijfel komt er een kopie", async () => {
  const school = memory(), home = memory(), s = S.session(school, make(), { delay: 1e6 }), one = (await F.unpack((await s.download()).bytes)).project; assert.equal(s.status().newer, false);
  const h = await S.adopt(home, one); assert.equal(h.action, "new"); const hs = S.session(home, h.project, { delay: 1e6, stored: true }); hs.edit(p => { p.code["game.js"] = "thuis"; }); assert.equal(hs.status().newer, true);
  const two = (await F.unpack((await hs.download()).bytes)).project;
  const back = await S.adopt(school, two); assert.equal(back.action, "updated"); assert.equal(back.project.code["game.js"], "thuis"); assert.equal(school.m.size, 1);
  assert.equal((await S.adopt(school, two)).action, "same"); assert.equal((await S.adopt(school, one)).action, "copy"); assert.equal(school.m.size, 2);
  const s2 = S.session(school, back.project, { delay: 1e6, stored: true }); s2.edit(p => { p.code["game.js"] = "school"; }); await s2.flush(); hs.edit(p => { p.title = "Thuis 2"; });
  const three = (await F.unpack((await hs.download()).bytes)).project; assert.equal((await S.adopt(school, three)).action, "copy"); assert.equal(school.m.get(one.projectId).code["game.js"], "school"); [s, hs, s2].forEach(x => x.close());
});
