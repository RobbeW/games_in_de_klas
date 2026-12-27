// T8: node platform/portable/uf2.cjs <uitvoermap>  Controleert game.uf2 en haalt de ingebedde bron terug.
const fs = require("node:fs"), path = require("node:path"), os = require("node:os"), { spawnSync } = require("node:child_process"), assert = require("node:assert/strict");
const out = path.resolve(process.argv[2]), tools = path.resolve(process.env.PXT_TOOLS || path.join(__dirname, "../../.harness/runs/pocket-tools"));
const uf2 = fs.readFileSync(path.join(out, "game.uf2")), total = uf2.length / 512;
let low = Infinity, high = 0;
for (let i = 0; i < total; i++) {
  const u = n => uf2.readUInt32LE(i * 512 + n);
  assert.deepEqual([u(0), u(4), u(508)], [0x0a324655, 0x9e5d5157, 0x0ab16f30], "UF2-blok " + i);
  assert.equal(u(20), i); assert.equal(u(24), total); assert.equal(u(28), 0x57755a57, "familie STM32F4");
  if (!(u(8) & 1)) { low = Math.min(low, u(12)); high = Math.max(high, u(12) + u(16)); }
}
const asm = fs.readFileSync(path.join(out, "game.asm"), "utf8").slice(0, 4000);
const size = /generated code sizes[^\n]*|flash usage[^\n]*|.*total[^\n]*(?:bytes|flash)[^\n]*/ig;
console.log(`${total} blokken, familie 0x57755a57 (STM32F4), adressen 0x${low.toString(16)}–0x${high.toString(16)}`);
const flashEnd = 0x08000000 + 480 * 1024; // zelfde grens als de compiler: 480 KiB, met de bootloader inbegrepen
console.log(`Flash: spel ${high - low} bytes, ${flashEnd - high} bytes vrij`);
console.log("Compiler:", (asm.match(size) || ["geen opgave"]).join(" | "));
assert.ok(high < flashEnd);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "p11-")); fs.copyFileSync(path.join(out, "game.uf2"), path.join(dir, "game.uf2"));
fs.mkdirSync(path.join(tools, "p11-extract"), { recursive: true });
const r = spawnSync(process.execPath, [path.join(tools, "node_modules/pxt/pxt"), "extract", path.join(dir, "game.uf2")], { cwd: path.join(tools, "p11-extract"), encoding: "utf8", timeout: 40000 });
const files = fs.readdirSync(path.join(tools, "p11-extract"), { recursive: true }).concat(fs.readdirSync(dir, { recursive: true }).map(f => path.join(dir, f)));
const find = name => files.map(f => path.resolve(tools, "p11-extract", f)).find(f => path.basename(f) === name);
for (const name of ["main.ts", "room.json", "game.js.txt"]) {
  const file = find(name); assert.ok(file, `${name} niet teruggevonden\n${r.stdout}${r.stderr}`);
  assert.ok(fs.readFileSync(file).equals(fs.readFileSync(path.join(out, "arcade", name))), name + " verschilt");
  console.log("Teruggehaald, byte voor byte gelijk:", name);
}
