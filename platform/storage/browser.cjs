// PLAYWRIGHT=<map> OUT=<map> node platform/storage/browser.cjs   T2 in echte browsers, met echte IndexedDB en downloads.
const { chromium } = require(process.env.PLAYWRIGHT || "playwright"), fs = require("node:fs"), path = require("node:path"), os = require("node:os"), assert = require("node:assert/strict"), { pathToFileURL } = require("node:url");
require("../contracts/portable-room.js"); require("../contracts/project.js"); require("./gik.js");
const URL = pathToFileURL(path.join(__dirname, "index.html")).href, OUT = path.resolve(process.env.OUT || path.join(__dirname, "../../.harness/runs/P2/shots")); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const browser = await chromium.launch({ channel: process.env.CHANNEL || "msedge", headless: true }), errors = [], requests = []; let failed = 0;
  const profile = async (options = {}, init) => { const c = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true, acceptDownloads: true, ...options }); if (init) await c.addInitScript(init); return c; };
  const open = async context => { const p = await context.newPage(); p.setDefaultTimeout(5000); p.on("pageerror", e => errors.push(e.message)); p.on("request", r => /^(file|blob):/.test(r.url()) || requests.push(r.url())); p.on("dialog", d => d.accept()); await p.goto(URL); return p; };
  const step = async (name, fn) => { try { await fn(); console.log("PASS", name); } catch (e) { failed++; console.log("FAIL", name, "\n   ", e.message.split("\n").slice(0, 6).join("\n    ")); } };
  const b = (p, name) => p.getByRole("button", { name, exact: true }), tab = (p, name) => p.getByRole("tab", { name }).click(), saved = p => p.waitForFunction(() => /^Lokaal bewaard om/.test(document.getElementById("status").textContent)), notice = p => p.locator("#notice").textContent(), shot = (p, n) => p.screenshot({ path: path.join(OUT, n + ".png"), fullPage: true });
  const download = async (p, name) => { const [d] = await Promise.all([p.waitForEvent("download"), b(p, "Projectbestand downloaden").click()]), file = path.join(os.tmpdir(), `p2-${process.pid}-${name}.gik`); await d.saveAs(file); return file; };
  const load = async (p, file) => p.locator("#file").setInputFiles(file), records = p => p.evaluate(() => new Promise(ok => { const r = indexedDB.open("games-in-de-klas"); r.onsuccess = () => { const q = r.result.transaction("projects").objectStore("projects").getAll(); q.onsuccess = () => { r.result.close(); ok(q.result); }; }; }));
  const fill = async p => {
    await b(p, "Nieuw project starten").click(); await p.getByLabel(/Wat verandert er/).fill("Hij springt hoger."); await tab(p, "Mijn game"); await p.getByLabel("Naam van je game").fill("Ruimteredding"); await p.getByLabel("Waarom past deze sprong").fill("Zweven op de maan 🚀");
    await p.getByLabel("Naam van deze versie").fill("Eerste versie"); await b(p, "Bewaar mijlpaal").click(); await p.locator("#sprite").click({ position: { x: 10, y: 270 } }); await p.getByLabel("game.js").fill("// é\nplayer.vy = -99;"); 
    await tab(p, "Voorbeeld"); await b(p, "Begin voorbeeld opnieuw").click(); await tab(p, "Oefening"); await p.locator("#pick").selectOption("herstel-sprong"); await b(p, "Controleer").click();
    await p.getByLabel("Jouw code").fill((await p.getByLabel("Jouw code").inputValue()).replace("!", "")); await b(p, "Controleer").click(); await p.getByLabel(/Waarom werkte/).fill("De voorwaarde stond omgekeerd."); await saved(p);
  };
  const content = r => globalThis.GikProject.content(r);
  await Promise.all([
    step("T2: oefening, tekening, reset, herladen, download en schoon profiel geven hetzelfde project", async () => {
      const c = await profile(), p = await open(c); await shot(p, "eerste-bezoek"); await fill(p); const [before] = await records(p); assert.equal(before.exercises["herstel-sprong"].answer, "De voorwaarde stond omgekeerd."); assert.equal(before.progress.exercises["herstel-sprong"].completed, true); assert.equal(before.progress.example.why, ""); assert.equal(before.history.length, 1); assert.notDeepEqual(before.refs, before.history[0].refs);
      await p.reload(); await shot(p, "ga-verder"); await b(p, "Ga verder met Ruimteredding").click(); assert.equal(await p.locator("[role=tab][aria-selected=true]").textContent(), "Oefening"); assert.equal(await p.locator("#pick").inputValue(), "herstel-sprong"); assert.equal(content((await records(p))[0]), content(before)); await shot(p, "oefening");
      const file = await download(p, "rondreis"); await saved(p); assert.match(await notice(p), /Download gestart: ruimteredding\.gik/);
      const p2 = await open(await profile()); await load(p2, file); await p2.locator("#editor").waitFor(); assert.match(await notice(p2), /geopend en staat nu ook/); assert.equal(content((await records(p2))[0]), content(before)); assert.equal(await p2.locator("#pick").inputValue(), "herstel-sprong");
      await tab(p2, "Mijn game"); await saved(p2); assert.match(await p2.locator("#status").textContent(), /Nieuwere wijzigingen/); await shot(p2, "mijn-game"); await b(p2, "Zet Eerste versie terug").click(); assert.match(await p2.getByLabel("game.js").inputValue(), /onGround/); assert.equal(await p2.locator("li").count(), 2); await b(p2, "Zet Vóór terugzetten van Eerste versie terug").click(); assert.equal(await p2.getByLabel("game.js").inputValue(), "// é\nplayer.vy = -99;");
      const back = await download(p2, "terug"); await b(p, "Projecten").click(); await load(p, back); await p.locator("#editor").waitFor(); assert.match(await notice(p), /bijgewerkt/); assert.equal((await records(p)).length, 1);
    }),
    step("T2: beschadigd bestand laat open werk en lokale kopie ongemoeid", async () => {
      const p = await open(await profile()); await fill(p); const file = await download(p, "stuk"), bytes = fs.readFileSync(file); await saved(p); const before = JSON.stringify(await records(p)); await b(p, "Projecten").click();
      const tries = [["half", bytes.subarray(0, bytes.length / 2), /geen volledig/], ["tekst", Buffer.from("hallo"), /geen volledig/], ["leeg", Buffer.alloc(0), /geen volledig/], ["bit", (() => { const x = Buffer.from(bytes); x[x.indexOf("player.vy")] ^= 1; return x; })(), /beschadigd/]];
      for (const [name, data, re] of tries) { await p.locator("#file").setInputFiles({ name: name + ".gik", mimeType: "application/zip", buffer: data }); await p.waitForFunction(r => new RegExp(r).test(document.getElementById("notice").textContent), re.source); assert.equal(JSON.stringify(await records(p)), before); assert.ok(await p.locator("#opener").isVisible()); await p.evaluate(() => { document.getElementById("notice").textContent = ""; }); }
      await load(p, file); await p.locator("#editor").waitFor(); assert.match(await notice(p), /stond al/);
    }),
    step("T2: opslag geweigerd vanaf de start: werken, downloaden en elders openen", async () => {
      const p = await open(await profile({}, () => { IDBFactory.prototype.open = () => { throw new DOMException("geweigerd", "SecurityError"); }; })); assert.match(await p.locator("#recent").textContent(), /kan niets op dit toestel bewaren/);
      await b(p, "Nieuw project starten").click(); await p.waitForFunction(() => /lukt niet/.test(document.getElementById("status").textContent)); await tab(p, "Mijn game"); await p.getByLabel("game.js").fill("// zonder opslag"); await p.waitForTimeout(600); assert.match(await p.locator("#status").textContent(), /Lokaal bewaren lukt niet\. Download nu je project\./); assert.equal(await p.getByLabel("game.js").inputValue(), "// zonder opslag"); await shot(p, "opslag-mislukt");
      await b(p, "Projecten").click(); assert.ok(await p.getByRole("dialog").isVisible()); await b(p, "Annuleer").click(); assert.equal(await p.getByLabel("game.js").inputValue(), "// zonder opslag");
      const file = await download(p, "geweigerd"), p2 = await open(await profile()); await load(p2, file); await p2.locator("#editor").waitFor(); assert.equal(await p2.getByLabel("game.js").inputValue(), "// zonder opslag");
    }),
    step("T2: opslag valt uit tijdens het werk en herstelt", async () => {
      const p = await open(await profile({}, () => { const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (...a) { if (window.vol) throw new DOMException("vol", "QuotaExceededError"); return put.apply(this, a); }; })); await fill(p); await p.evaluate(() => { window.vol = true; }); await tab(p, "Mijn game"); await p.getByLabel("game.js").fill("// na de fout");
      await b(p, "Probeer opnieuw").waitFor(); assert.equal(await p.getByLabel("game.js").inputValue(), "// na de fout"); assert.notEqual((await records(p))[0].code["game.js"], "// na de fout"); await p.evaluate(() => { window.vol = false; }); await b(p, "Probeer opnieuw").click(); await saved(p); assert.equal((await records(p))[0].code["game.js"], "// na de fout");
    }),
    step("twee vensters: beide versies blijven bestaan", async () => {
      const c = await profile(), p = await open(c); await fill(p); await tab(p, "Mijn game"); await saved(p); const q = await open(c); await b(q, "Ga verder met Ruimteredding").click(); await q.getByLabel("game.js").fill("// venster 2"); await saved(q); await p.getByLabel("game.js").fill("// venster 1"); await p.waitForFunction(() => /ander venster/.test(document.getElementById("notice").textContent)); await saved(p);
      assert.deepEqual((await records(p)).map(r => r.code["game.js"]).sort(), ["// venster 1", "// venster 2"]);
    }),
    step("verwijderen vraagt bevestiging", async () => {
      const p = await open(await profile()); await fill(p); await b(p, "Projecten").click(); assert.equal(await p.getByText(/Gedeelde computer/).count(), 0);
      await b(p, "Verwijder Ruimteredding van dit toestel").click(); assert.match(await p.locator("#ask-text").textContent(), /nog niet in een projectbestand/); await p.keyboard.press("Escape"); assert.equal((await records(p)).length, 1); await b(p, "Verwijder Ruimteredding van dit toestel").click(); await b(p, "Verwijder").click(); await p.waitForFunction(() => /niet meer op dit toestel/.test(document.getElementById("notice").textContent)); assert.equal((await records(p)).length, 0);
    }),
    step("meteen herladen na typen: het laatste woord is bewaard", async () => { const p = await open(await profile()); await fill(p); await tab(p, "Mijn game"); await p.getByLabel("game.js").fill("// laatste woord"); await p.reload(); await b(p, "Ga verder met Ruimteredding").click(); assert.equal(await p.getByLabel("game.js").inputValue(), "// laatste woord"); }),
    step("geen overloop en doelen ≥ 44 px van 320 tot 1920 px", async () => {
      const probe = fs.readFileSync(path.join(__dirname, "../../.harness/scripts/ui_probe.js"), "utf8");
      for (const [width, height] of [[320, 640], [375, 812], [640, 360], [768, 1024], [1280, 720], [1920, 1080]]) { const p = await open(await profile({ viewport: { width, height } })); await b(p, "Nieuw project starten").click(); for (const ws of ["Voorbeeld", "Oefening", "Mijn game"]) { await tab(p, ws); if (ws === "Mijn game") await p.getByLabel("Naam van je game").fill("De allerlangste ruimtereddingsoperatie van de Sint-Lievenscollegemaanexpeditie"); const r = await p.evaluate(probe); assert.deepEqual([r.hOverflow, r.under24, r.under44Touch, r.lowContrast], [0, [], [], []], `${width} ${ws}`); } if (width === 375) await shot(p, "375-mijn-game"); await p.context().close(); }
    })
  ]);
  await step("geen scriptfouten en geen netwerk", () => { assert.deepEqual(errors, []); assert.deepEqual(requests, []); });
  await browser.close(); process.exit(failed ? 1 : 0);
})();
