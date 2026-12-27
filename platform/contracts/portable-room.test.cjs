// node --test platform/contracts/portable-room.test.cjs
const test = require("node:test"), assert = require("node:assert/strict");
require("./portable-room.js");
const example = () => structuredClone(require("./portable-room-v1.example.json"));
const { check } = globalThis.PortableRoom;
test("versie 1: het voorbeeld is geldig", () => assert.deepEqual(check(example()), []));
test("onbekende versies en andere bestanden worden geweigerd", () => {
  assert.match(check({ ...example(), version: 2 })[0], /alleen versie 1/);
  for (const value of [null, [], {}, "kamer"]) assert.equal(check(value).length, 1);
});
test("elke fout krijgt een eigen uitleg", () => {
  const cases = [[r => { r.map[0] = "z" + r.map[0].slice(1); }, /tegel z/], [r => { r.map.pop(); }, /15 rijen/], [r => { r.actors[0].id = "schip"; }, /unieke ID/],
    [r => { r.actors[0].sprite = "weg"; }, /tekening weg/], [r => { r.actors[0].row = 13; }, /in een muur/], [r => { r.actors[0].row = 99; }, /buiten de kaart/],
    [r => { r.win.pickups = 3; }, /maar 2/], [r => { r.sprites.held.unshift(".........."); }, /lege rand/], [r => { r.palette.pop(); }, /16 kleuren/],
    [r => { r.actors[2].kind = "draak"; }, /onbekende rol/], [r => { r.actors.pop(); }, /geen doel/], [r => { r.player.speed = "snel"; }, /wandelsnelheid/],
    [r => { r.sprites.held[0] = "zzzzzzzzzz"; }, /onbekende kleur/], [r => { r.texts.win = "x".repeat(27); }, /26 tekens/]];
  for (const [change, expected] of cases) { const r = example(); change(r); assert.match(check(r).join("\n"), expected); }
});
test("animatie en namen: optioneel, even groot en samen tegen alle randen", () => {
  const make = change => { const r = example(); r.sprites.held = ["1.", "1.", "1."]; r.sprites["held-beeld-2"] = [".1", ".1", ".1"]; r.animations = { held: { frames: ["held-beeld-2"], ms: 150 } }; r.labels = { held: "Nova" }; change?.(r); return check(r).join("\n"); };
  assert.equal(make(), "");
  for (const [change, expected] of [[r => { r.sprites["held-beeld-2"].pop(); }, /niet even groot/], [r => { r.sprites["held-beeld-2"] = ["1.", "1.", "1."]; }, /lege rand/], [r => { r.animations.held.frames = ["weg"]; }, /mist een beeld/], [r => { r.animations.held.ms = 20; }, /100 tot 1000/],
    [r => { r.animations.held.frames = ["held"]; }, /deelt een beeld/], [r => { r.animations.robot = { frames: ["held-beeld-2"], ms: 150 }; }, /deelt een beeld/], [r => { r.animations = []; }, /niet leesbaar/], [r => { r.animations = { held: null }; }, /2 tot 8/], [r => { delete r.animations; }, /lege rand/], [r => { r.labels.held = "x".repeat(21); }, /20 tekens/], [r => { r.labels.weg = "x"; }, /tekening weg/]]) assert.match(make(change), expected);
});
