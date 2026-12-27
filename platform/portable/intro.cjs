// PLAYWRIGHT=<map> node platform/portable/intro.cjs <out/sim.js> <map>  Start de echte uitgave (zonder meetcode) in de simulator.
const { chromium } = require(process.env.PLAYWRIGHT || "playwright"), fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict");
const [sim, out] = process.argv.slice(2), tools = path.resolve(process.env.PXT_TOOLS || path.join(__dirname, "../../.harness/runs/pocket-tools"));
(async () => {
  const browser = await chromium.launch({ channel: process.env.CHANNEL || "msedge", headless: true });
  try {
    const p = await browser.newPage(), errors = []; p.on("pageerror", e => errors.push(e.message));
    await p.setContent('<canvas id="out" width="160" height="120" style="image-rendering:pixelated;width:640px"></canvas>');
    for (const f of ["pxt-core/built/web/pxtsim.js", "pxt-arcade/built/sim.js"]) await p.addScriptTag({ path: path.join(tools, "node_modules", f) });
    await p.evaluate(code => { pxsim.visuals.GamePlayer = class { draw() {} buttonChanged() {} indicateFocus() {} }; pxsim.theme.resetTheme = () => {}; window.rt = new pxsim.Runtime({ type: "run", code }); rt.run(() => {}); }, fs.readFileSync(sim, "utf8"));
    const snap = async name => { const sum = await p.evaluate(() => { const s = rt.board.screenState; document.getElementById("out").getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(s.screen.buffer), 160, 120), 0, 0); return [...s.screen].reduce((a, v) => (a * 31 + v) >>> 0, 7); }); await p.locator("#out").screenshot({ path: path.join(out, name + ".png") }); return sum; };
    const a = async () => { await p.evaluate(() => rt.board.setButton(5, true)); await p.waitForTimeout(100); await p.evaluate(() => rt.board.setButton(5, false)); };
    await p.waitForTimeout(2500); const intro = await snap("arcade-intro");
    await a(); await p.waitForTimeout(900); const start = await snap("arcade-start"); await p.waitForTimeout(500); const still = await snap("arcade-start");
    await a(); await p.waitForTimeout(150); const jump = await snap("arcade-sprong");
    assert.notEqual(intro, start); assert.equal(start, still, "A sluit de tekst zonder sprong"); assert.notEqual(start, jump); assert.deepEqual(errors, []);
    console.log("PASS uitgave: intro, A sluit de tekst zonder sprong, daarna springt A");
  } finally { await browser.close(); }
})().catch(e => { console.log("FAIL uitgave", e.message); process.exit(1); });
