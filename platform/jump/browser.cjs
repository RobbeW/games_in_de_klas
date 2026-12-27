// Browsertest voor T1 en T6. Vereist Playwright; zie README.md voor de opdracht.
// PLAYWRIGHT = map van een bestaande playwright-installatie, OUT = map voor schermafbeeldingen.
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
const path = require("node:path"), fs = require("node:fs"), { pathToFileURL } = require("node:url"), assert = require("node:assert/strict");
const OUT = path.resolve(process.env.OUT || path.join(__dirname, "../../.harness/runs/P1"));
const URL = pathToFileURL(path.join(__dirname, "index.html")).href;
fs.mkdirSync(OUT, { recursive: true });
let failed = 0;
const step = async (name, fn) => { try { const extra = await fn(); console.log("PASS", name, extra === undefined ? "" : JSON.stringify(extra)); } catch (e) { failed++; console.log("FAIL", name, "\n   ", e.message.split("\n").slice(0, 6).join("\n    ")); } };

(async () => {
  const browser = await chromium.launch({ channel: process.env.CHANNEL || "msedge", headless: true });
  const errors = [], requests = [];
  const open = async options => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true, ...options });
    const page = await context.newPage();
    page.setDefaultTimeout(4000);
    page.on("pageerror", e => errors.push(e.message)); page.on("console", m => m.type() === "error" && errors.push(m.text()));
    page.on("request", r => r.url().startsWith("file:") || requests.push(r.url()));
    page.on("dialog", d => d.accept());
    await page.goto(URL); return page;
  };
  const tab = (p, name) => p.getByRole("tab", { name }).click();
  const shot = (p, name) => p.screenshot({ path: path.join(OUT, name + ".png") });
  const button = (p, name) => p.getByRole("button", { name, exact: true });
  const probe = p => p.evaluate(() => {
    const seen = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && !e.closest("[hidden]"); };
    const small = [...document.querySelectorAll("button,summary,input,textarea,label.choice")].filter(seen).filter(e => e.type !== "radio" && e.id !== "code")
      .filter(e => { const r = e.getBoundingClientRect(); return r.height < 43.5 || r.width < 43.5; }).map(e => (e.id || e.textContent).slice(0, 30));
    return { overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, small };
  });

  const page = await open();
  await step("Voorbeeld: zonder keuze volgt een duidelijke fout", async () => {
    await button(page, "Leg voorspelling vast").click();
    assert.match(await page.locator("#prediction-error").textContent(), /Kies eerst/);
    assert.equal(await page.locator("table").count(), 0);
  });
  await step("Voorbeeld: werkende sprong met toetsenbord, lucht en landing", async () => {
    await button(page, "Speel").click();
    await page.keyboard.press("a"); await page.waitForTimeout(150);
    assert.match(await page.locator("#log").textContent(), /op de grond: verticale snelheid wordt −150/);
    await page.keyboard.press("a");
    assert.match(await page.locator("#log").textContent(), /in de lucht: geen effect/);
    await page.waitForTimeout(1000); await page.keyboard.press("a");
    assert.match(await page.locator("#log").textContent(), /op de grond: verticale/);
    await page.keyboard.press("Escape");
    assert.equal(await page.evaluate(() => document.activeElement.id), "play");
  });
  await step("T1 Voorbeeld: voorspelling eerst, daarna vergelijking", async () => {
    await page.getByLabel("Marcus springt hoger").check();
    await page.getByLabel(/Waarom denk je dat/).fill("Omdat de snelheid groter is.");
    await button(page, "Leg voorspelling vast").click(); await page.waitForTimeout(430);
    await shot(page, "1280-voorbeeld");
    const text = await page.locator("#results").innerText();
    assert.match(text, /32,1 px/); assert.match(text, /46,3 px/); assert.match(text, /Je voorspelde: Marcus springt hoger/);
  });
  await step("T1 Oefening 1: −150 → −180 meten", async () => {
    await tab(page, "Oefening");
    const code = page.locator("#code"), start = await code.inputValue();
    await button(page, "Vergelijk sprongen").click();
    assert.match(await page.locator("#results").innerText(), /even hoog/i);
    await code.fill(start.replace("-150", "-180"));
    assert.match(await page.locator("#results").innerText(), /vorige versie/);
    await button(page, "Vergelijk sprongen").click(); await page.waitForTimeout(430);
    const text = await page.locator("#results").innerText();
    assert.match(text, /14,2 px hoger/); assert.match(text, /Gelukt/);
    await shot(page, "1280-oefening-hoger");
  });
  await step("Niet-ondersteunde code: uitleg bij de regel, code blijft staan, niets uitgevoerd", async () => {
    const code = page.locator("#code"), keep = await code.inputValue(), bad = keep + "while (true) { alert(1); }\n";
    await code.fill(bad); await button(page, "Vergelijk sprongen").click();
    assert.match(await page.locator("#note").textContent(), /^Regel 8: while kent deze oefening nog niet/);
    assert.equal(await code.inputValue(), bad); await shot(page, "1280-oefening-niet-ondersteund");
    await code.fill(keep);
  });
  await step("T1 Oefening 2: omgekeerde voorwaarde krijgt hint op regel 4", async () => {
    await button(page, "2. Herstel de sprong").click();
    await button(page, "Controleer").click(); await page.waitForTimeout(430);
    assert.match(await page.locator("#note").textContent(), /^Regel 4: Deze voorwaarde staat omgekeerd/);
    assert.equal(await page.locator(".result.bad").count(), 3);
    await shot(page, "1280-oefening-fout");
    await page.locator("#code").fill((await page.locator("#code").inputValue()).replace("!player", "player"));
    await button(page, "Controleer").click(); await page.waitForTimeout(430);
    assert.equal(await page.locator(".result.bad").count(), 0);
    assert.match(await page.locator("#results").innerText(), /Gelukt · A na de landing/);
    await shot(page, "1280-oefening-gelukt");
  });
  await step("Mijn game: kopie toont eerst een voorstel, annuleren wijzigt niets", async () => {
    await tab(page, "Mijn game"); const before = await page.locator("#code").inputValue();
    await tab(page, "Oefening"); await button(page, "Bekijk kopie naar Mijn game").click();
    assert.equal(await page.evaluate(() => document.activeElement.id), "cancel");
    await page.waitForTimeout(200); await shot(page, "1280-kopie");
    await page.keyboard.press("Escape"); await tab(page, "Mijn game");
    assert.equal(await page.locator("#code").inputValue(), before);
    await tab(page, "Oefening"); await button(page, "Bekijk kopie naar Mijn game").click();
    await button(page, "Kopieer naar Mijn game").click();
    const after = await page.locator("#code").inputValue();
    assert.match(after, /gravity = 200/); assert.match(after, /onGround/);
    await button(page, "Zet mijn vorige code terug").click();
    assert.equal(await page.locator("#code").inputValue(), before);
  });
  await step("Concepten blijven gescheiden na wisselen en voorbeeld resetten", async () => {
    const mine = (await page.locator("#code").inputValue()).replace("-90", "-111"); await page.locator("#code").fill(mine);
    await page.getByLabel("Naam van je game").fill("Ruimteredding");
    await button(page, "Meet mijn sprong").click(); await page.waitForTimeout(430);
    assert.match(await page.locator("#results").innerText(), /ook in de lucht springen/);
    await shot(page, "1280-mijn-game");
    await tab(page, "Voorbeeld"); await button(page, "Begin voorbeeld opnieuw").click();
    await tab(page, "Oefening"); assert.doesNotMatch(await page.locator("#code").inputValue(), /!player/);
    await button(page, "1. Spring hoger").click(); assert.match(await page.locator("#code").inputValue(), /-180/);
    await tab(page, "Mijn game"); assert.equal(await page.locator("#code").inputValue(), mine);
    await tab(page, "Oefening"); await button(page, "Begin oefening opnieuw").click(); assert.match(await page.locator("#code").inputValue(), /-150/);
    await button(page, "Zet mijn vorige code terug").click(); assert.match(await page.locator("#code").inputValue(), /-180/);
    await tab(page, "Mijn game"); assert.equal(await page.locator("#code").inputValue(), mine);
  });
  await step("T6 enkel toetsenbord: tabs, voorspelling, code, controle", async () => {
    const p = await open(); const focus = () => p.evaluate(() => document.activeElement.id || document.activeElement.textContent.trim().slice(0, 40));
    await p.keyboard.press("Tab"); await p.keyboard.press("Tab"); assert.equal(await focus(), "tab-voorbeeld");
    const ring = await p.evaluate(() => getComputedStyle(document.activeElement).outlineWidth); assert.equal(ring, "3px");
    await p.keyboard.press("ArrowRight"); assert.equal(await focus(), "tab-oefening");
    const order = []; for (let i = 0; i < 14; i++) { await p.keyboard.press("Tab"); order.push(await focus()); if (order.at(-1) === "code") break; }
    assert.ok(order.includes("code"), order.join(" > "));
    await p.keyboard.press("Tab"); assert.equal(await focus(), "stage", "Tab verlaat de editor");
    await p.keyboard.press("Tab"); await p.keyboard.press("Enter"); assert.equal(await focus(), "stage");
    await p.keyboard.press("a"); assert.match(await p.locator("#log").textContent(), /A op de grond/);
    await p.keyboard.press("Escape"); assert.equal(await focus(), "play");
    await p.context().close(); return order;
  });
  for (const [width, height, scale] of [[320, 700], [375, 812], [768, 1024], [1024, 768], [1280, 720], [1440, 900], [1920, 1080], [640, 360, 2]]) {
    await step(`T6 ${width}×${height}${scale ? " (= 1280×720 bij 200% zoom)" : ""}: geen overloop, doelen ≥ 44 px`, async () => {
      const touch = width < 1024, p = await open({ viewport: { width, height }, hasTouch: touch, deviceScaleFactor: scale || 1 }), found = [];
      for (const name of ["Voorbeeld", "Oefening", "Mijn game"]) {
        await tab(p, name);
        if (name === "Mijn game") await p.getByLabel("Naam van je game").fill("De allerlangste ruimtereddingsoperatie van de hele Sint-Lievenscollegemaanexpeditie");
        for (const pane of touch ? ["Opdracht", "Bouwen", "Testen"] : [""]) {
          if (pane) await p.getByRole("group", { name: "Deel van het scherm" }).getByRole("button", { name: pane }).click();
          const visible = await p.locator("main > section:visible").count(); if (visible !== (touch ? 1 : 3)) found.push({ name, pane, visible });
          const r = await probe(p); if (r.overflow > 0 || r.small.length) found.push({ name, pane, ...r });
          if ([375, 640].includes(width) || !pane && width !== 1280) await shot(p, `${width}-${name.replace(" ", "-").toLowerCase()}${pane && "-" + pane.toLowerCase()}`);
        }
      }
      await p.context().close(); assert.deepEqual(found, []);
    });
  }
  await step("T6 aanraken op 375 px: fout, herstel en springen", async () => {
    const p = await open({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
    const tap = name => p.getByRole("button", { name, exact: true }).tap();
    await p.getByRole("tab", { name: "Oefening" }).tap(); await tap("2. Herstel de sprong"); await tap("Bouwen"); await tap("Controleer");
    await p.waitForTimeout(400); assert.ok(await p.locator("#testen").isVisible()); await shot(p, "375-touch-resultaat");
    await tap("Bekijk regel 4"); assert.ok(await p.locator("#note").isVisible()); await shot(p, "375-touch-hint");
    await p.locator("#code").fill((await p.locator("#code").inputValue()).replace("!player", "player"));
    await tap("Testen"); await tap("Speel"); await tap("A, spring"); await p.waitForTimeout(120);
    assert.match(await p.locator("#log").textContent(), /A op de grond: verticale/); await shot(p, "375-touch-sprong");
    await tap("A, spring"); assert.match(await p.locator("#log").textContent(), /in de lucht: geen effect/);
    await p.context().close();
  });
  await step("T6 minder beweging: vergelijking staat stil op het hoogste punt", async () => {
    const p = await open({ reducedMotion: "reduce" }); await tab(p, "Oefening"); await button(p, "Vergelijk sprongen").click();
    const a = await p.locator("#canvas").screenshot(); await p.waitForTimeout(250); const b = await p.locator("#canvas").screenshot();
    assert.ok(a.equals(b)); await shot(p, "1280-minder-beweging"); await p.context().close();
  });
  await step("Contrast van alle zichtbare tekst ≥ 4.5:1 (ui_probe.js)", async () => {
    const file = path.join(__dirname, "../../.harness/scripts/ui_probe.js"); if (!fs.existsSync(file)) return "overgeslagen: probe ontbreekt";
    const out = {};
    for (const name of ["Voorbeeld", "Oefening", "Mijn game"]) { await tab(page, name); out[name] = await page.evaluate(fs.readFileSync(file, "utf8")); }
    fs.writeFileSync(path.join(OUT, "probe.json"), JSON.stringify(out, null, 1));
    for (const r of Object.values(out)) assert.deepEqual(r.lowContrast || r.contrast || [], []);
  });
  await step("Geen scriptfouten en geen netwerkverzoeken", () => { assert.deepEqual(errors, []); assert.deepEqual(requests, []); });
  await browser.close(); console.log(failed ? `${failed} mislukt` : "Alles geslaagd"); process.exit(failed ? 1 : 0);
})();
