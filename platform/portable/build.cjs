// PXT_TOOLS=<map met node_modules en game/pxt_modules> node platform/portable/build.cjs <uitvoermap> <naam>
// Bouwt <uitvoermap>/arcade voor de Meowbit (STM32F401) in een werkkopie en bewaart UF2, simulatorcode en log.
const fs = require("node:fs"), path = require("node:path"), { spawnSync } = require("node:child_process");
const tools = path.resolve(process.env.PXT_TOOLS || path.join(__dirname, "../../.harness/runs/pocket-tools")), [out, name] = process.argv.slice(2);
if (!/^p11-[a-z]+$/.test(name || "")) { console.error("Naam moet beginnen met p11-"); process.exit(2); }
const work = path.join(tools, name), arcade = path.join(out, "arcade"), built = path.join(work, "built");
fs.mkdirSync(work, { recursive: true });
fs.rmSync(built, { recursive: true, force: true });
if (!fs.existsSync(path.join(work, "pxt_modules"))) fs.cpSync(path.join(tools, "game/pxt_modules"), path.join(work, "pxt_modules"), { recursive: true });
for (const f of fs.readdirSync(arcade)) fs.copyFileSync(path.join(arcade, f), path.join(work, f));
fs.copyFileSync(path.join(tools, "game/tsconfig.json"), path.join(work, "tsconfig.json"));
const r = spawnSync(process.execPath, [path.join(tools, "node_modules/pxt/pxt"), "build", "--hw", "stm32f401"], { cwd: work, encoding: "utf8", timeout: 100000 });
fs.writeFileSync(path.join(out, "build.log"), (r.stdout || "") + (r.stderr || ""));
const uf2 = path.join(built, "binary.uf2");
if (!fs.existsSync(uf2)) { console.error(name, "mislukt, status", r.status, "\n" + fs.readFileSync(path.join(out, "build.log"), "utf8").slice(-1500)); process.exit(1); }
fs.copyFileSync(uf2, path.join(out, "game.uf2"));
fs.copyFileSync(path.join(built, "binary.asm"), path.join(out, "game.asm"));
// `pxt run` schrijft de simulatorcode en stopt daarna met een fout, omdat de opdrachtregel geen Arcade-scherm heeft.
spawnSync(process.execPath, [path.join(tools, "node_modules/pxt/pxt"), "run"], { cwd: work, encoding: "utf8", timeout: 25000 });
const js = path.join(built, "debug/binary.js");
if (!fs.existsSync(js)) { console.error(name, "heeft geen simulatorcode"); process.exit(1); }
fs.copyFileSync(js, path.join(out, "sim.js"));
console.log(name, "gebouwd:", fs.statSync(uf2).size, "bytes UF2, simulatorcode", fs.statSync(js).size, "bytes");
