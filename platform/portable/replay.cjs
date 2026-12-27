// T7: speelt dezelfde knoppen af in de webversie en in de Arcade-simulator en vergelijkt de gebeurtenissen.
// PLAYWRIGHT=<map> PXT_TOOLS=<map> node platform/portable/replay.cjs <web/index.html> <observe/sim.js> <resultaatmap>
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
const fs = require("node:fs"), path = require("node:path"), { pathToFileURL } = require("node:url");
const [web, sim, out] = process.argv.slice(2).map(f => path.resolve(f)), tools = path.resolve(process.env.PXT_TOOLS || path.join(__dirname, "../../.harness/runs/pocket-tools"));
const traces = JSON.parse(fs.readFileSync(path.join(__dirname, "example/traces.json"), "utf8")), RUNS = 3, MS = 100, PX = 6;
fs.mkdirSync(out, { recursive: true });

async function arcade(browser, trace, shot) {
  const page = await browser.newPage(), errors = []; page.on("pageerror", e => errors.push(e.message));
  await page.setContent('<canvas id="out" width="160" height="120" style="image-rendering:pixelated;width:640px"></canvas>');
  for (const f of ["pxt-core/built/web/pxtsim.js", "pxt-arcade/built/sim.js"]) await page.addScriptTag({ path: path.join(tools, "node_modules", f) });
  const result = await page.evaluate(({ code, trace, end }) => new Promise(resolve => {
    pxsim.visuals.GamePlayer = class { draw() {} buttonChanged() {} indicateFocus() {} }; pxsim.theme.resetTheme = () => {};
    const ids = { left: 1, right: 3, a: 5 }, log = []; let text = "", t0 = null, zero = 0, i = 0, starts = 0;
    // Lees de log rechtstreeks: de gewone berichten komen gebundeld en dus te laat voor een tijdmeting.
    const read = data => {
      text += data; const lines = text.split("\n"); text = lines.pop();
      for (const line of lines) { const m = /GIK\|([\d.]+)\|([\w-]+)\|([\w-]*)\|([-\d.]+)\|([-\d.]+)/.exec(line); if (!m) continue;
        if (m[2] === "start") { starts++; if (t0 === null) { t0 = performance.now(); zero = +m[1]; } continue; }
        log.push({ t: Math.round(m[1] - zero), type: m[2], id: m[3], x: +m[4], y: +m[5] }); }
    };
    window.rt = new pxsim.Runtime({ type: "run", code }); rt.board.writeSerial = read; rt.run(() => {});
    const began = performance.now(), timer = setInterval(() => {
      const now = t0 === null ? -1 : performance.now() - t0;
      while (i < trace.length && trace[i].t <= now) { rt.board.setButton(ids[trace[i].button], trace[i].down); i++; }
      if (now > end || performance.now() - began > end + 8000) { clearInterval(timer); resolve({ log, starts }); }
    }, 4);
  }), { code: fs.readFileSync(sim, "utf8"), trace, end: trace.at(-1).t + 900 });
  let restart = false;
  if (shot) { await page.evaluate(() => { const s = rt.board.screenState; document.getElementById("out").getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(s.screen.buffer), 160, 120), 0, 0); }); await page.locator("#out").screenshot({ path: shot });
    restart = await page.evaluate(() => new Promise(done => {
      const old = pxsim.Runtime.postMessage; pxsim.Runtime.postMessage = m => { if (m.command === "restart") done(true); return old(m); };
      let n = 0; const timer = setInterval(() => { rt.board.setButton(5, n % 2 === 0); if (++n > 20) { clearInterval(timer); done(false); } }, 150);
    })); }
  await page.close(); return { ...result, errors, restart };
}
// Spelgebeurtenissen en bewegingen hebben elk hun eigen vaste volgorde. Tussen beide soorten telt enkel de tijd.
const MOVES = ["jump", "land"];
function compare(a, b) {
  const problems = [], name = e => e.type + (e.id ? ":" + e.id : ""); let ms = 0, px = 0;
  for (const moves of [false, true]) {
    const [web, ard] = [a, b].map(list => list.filter(e => MOVES.includes(e.type) === moves));
    if (web.map(name).join() !== ard.map(name).join()) { problems.push(`volgorde verschilt\n    web:    ${web.map(name).join(" ")}\n    arcade: ${ard.map(name).join(" ")}`); continue; }
    web.forEach((e, i) => { ms = Math.max(ms, Math.abs(e.t - ard[i].t)); if (e.type === "land") px = Math.max(px, Math.abs(e.x - ard[i].x), Math.abs(e.y - ard[i].y)); });
  }
  if (ms > MS) problems.push(`tijdsverschil ${ms} ms`); if (px > PX) problems.push(`landing ${px} px verschil`);
  return { problems, ms, px: Math.round(px * 10) / 10 };
}
(async () => {
  const browser = await chromium.launch({ channel: process.env.CHANNEL || "msedge", headless: true });
  const page = await (await browser.newContext({ offline: true })).newPage(); await page.goto(pathToFileURL(web).href);
  const report = {}; let failed = 0;
  // Per ronde lopen de drie reeksen tegelijk; de rondes volgen elkaar op om de timing niet te storen.
  for (let run = 0; run < RUNS; run++) await Promise.all(Object.entries(traces).map(async ([name, trace]) => {
    report[name] ||= { web: (await page.evaluate(t => gikReplay(t), trace)).filter(e => e.type !== "no-jump"), arcade: [] };
    const r = await arcade(browser, trace, run === 0 && path.join(out, `arcade-${name}.png`)), c = compare(report[name].web, r.log);
    if (!r.log.length) c.problems.push("geen uitvoer uit de simulator"); if (r.errors.length) c.problems.push(...r.errors);
    report[name].arcade.push({ ...c, restart: r.restart, events: r.log }); if (c.problems.length) failed++;
    console.log(c.problems.length ? "FAIL" : "PASS", name, "ronde", run + 1, `| ${r.log.length} gebeurtenissen, hoogstens ${c.ms} ms en ${c.px} px verschil`, c.problems.join("\n  "));
  }));
  // Controle op de vergelijking zelf: een speler die 15% trager loopt, moet afgekeurd worden.
  const slow = await page.evaluate(t => { const { room } = JSON.parse(document.getElementById("project").textContent); room.player.speed = 51; return GikEngine.replay(room, gikStart, t); }, traces.win);
  const control = compare(slow.filter(e => e.type !== "no-jump"), report.win.arcade[0].events).problems;
  if (!control.length) failed++;
  console.log(control.length ? "PASS" : "FAIL", "controle: afwijkende kamer wordt afgekeurd |", (control[0] || "").split("\n")[0]);
  // Na het einde vraagt A de simulator om opnieuw te starten.
  for (const name of ["win", "lose"]) if (!report[name].arcade[0].restart) { failed++; console.log("FAIL", name, "herstart met A"); } else console.log("PASS", name, "herstart met A");
  fs.writeFileSync(path.join(out, "replay.json"), JSON.stringify(report, null, 1));
  await browser.close(); process.exit(failed ? 1 : 0);
})();
