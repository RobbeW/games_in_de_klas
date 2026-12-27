// node --test platform/contracts/project.test.cjs   Elke latere versie moet dit vaste bestand blijven openen.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
require("./portable-room.js"); require("./project.js"); require("./example-room.js"); require("../storage/gik.js");
const { GikProject: G, GikFile: F } = globalThis, read = n => fs.readFileSync(path.join(__dirname, n));
test("project-v1.example.gik opent volledig", async () => {
  const r = await F.unpack(new Uint8Array(read("project-v1.example.gik"))); assert.equal(r.ok, true, r.message); const p = r.project;
  assert.deepEqual([p.formatVersion, p.title, p.workspace, p.exercise, p.revision], [1, "Ruimteredding", "oefening", "herstel-sprong", 7]);
  assert.equal(p.exercises["herstel-sprong"].answer, "De voorwaarde stond omgekeerd."); assert.equal(p.progress.exercises["herstel-sprong"].completed, true);
  assert.deepEqual(p.history.map(h => h.name), ["Eerste versie"]); assert.notEqual(p.refs.sprites.held, p.history[0].refs.sprites.held);
  assert.match(p.code["game.js"], /\r\n\/\/ één$/); assert.deepEqual(globalThis.PortableRoom.check(G.room(p)), []);
  assert.deepEqual((await F.unpack(F.pack(p))).project, p);
});
test("example-room.js is gelijk aan de JSON-versie", () => assert.deepEqual(globalThis.GikExampleRoom, JSON.parse(read("portable-room-v1.example.json"))));
