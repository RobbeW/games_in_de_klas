// PLAYWRIGHT=<map> node platform/portable/web.test.cjs <web/index.html> <web met browsercode/index.html> <map voor beelden>
const { chromium } = require(process.env.PLAYWRIGHT || "playwright"), assert = require("node:assert/strict"), path = require("node:path"), fs = require("node:fs"), { pathToFileURL } = require("node:url");
const [plain, extra, out] = process.argv.slice(2).map(f => path.resolve(f)); fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ channel: process.env.CHANNEL || "msedge", headless: true }), errors = [], requests = []; let failed = 0;
  const open = async (file, options = {}) => {
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true, ...options })).newPage(); page.setDefaultTimeout(4000);
    page.on("pageerror", e => errors.push(e.message)); page.on("request", r => r.url().startsWith("file:") || requests.push(r.url()));
    await page.goto(pathToFileURL(file).href); return page;
  };
  const step = async (name, fn) => { try { await fn(); console.log("PASS", name); } catch (e) { failed++; console.log("FAIL", name, "\n   ", e.message.split("\n").slice(0, 5).join("\n    ")); } };
  const status = p => p.locator("#status").textContent(), button = (p, name) => p.getByRole("button", { name, exact: true });
  const win = async (p, down, up) => { const go = [[220, down, "right"], [200, down, "a"], [80, up, "a"], [2050, up, "right"], [100, down, "left"], [500, up, "left"], [150, down, "right"]];
    for (const [ms, act, key] of go) { await p.waitForTimeout(ms); await act(key); } await p.waitForFunction(() => /thuis/.test(document.getElementById("status").textContent)); await up("right"); };
  await Promise.all([
    step("toetsenbord: winnen, opnieuw spelen, verliezen, pauze", async () => {
      const p = await open(plain), k = { right: "ArrowRight", left: "ArrowLeft", a: "a" };
      await p.screenshot({ path: path.join(out, "web-start.png") });
      await p.keyboard.press("Tab"); await p.keyboard.press("Tab"); await p.keyboard.press("Enter");
      await win(p, key => p.keyboard.down(k[key]), key => p.keyboard.up(k[key]));
      await p.screenshot({ path: path.join(out, "web-win.png") }); assert.equal(await p.locator("#count").textContent(), "2 van 2");
      await p.keyboard.press("Enter"); assert.equal(await p.locator("#count").textContent(), "0 van 2");
      await p.keyboard.press("Escape"); assert.equal(await status(p), "Gepauzeerd."); await p.keyboard.press("Enter");
      await p.keyboard.down("ArrowRight"); await p.waitForFunction(() => /geraakt/.test(document.getElementById("status").textContent)); await p.keyboard.up("ArrowRight");
    }),
    step("aanraken op 375 px: lopen en tegelijk springen", async () => {
      const p = await open(plain, { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
      await button(p, "Speel").tap();
      const fire = type => key => p.locator(`[data-button=${key}]`).dispatchEvent(type, { pointerId: 1, bubbles: true });
      await p.evaluate(() => { Element.prototype.setPointerCapture = () => {}; });
      await win(p, fire("pointerdown"), fire("pointerup")); await p.screenshot({ path: path.join(out, "web-375.png") });
    }),
    step("webcode met browserfuncties werkt en staat ongewijzigd in het bestand", async () => {
      const p = await open(extra); assert.equal(await p.evaluate(() => JSON.parse(document.getElementById("project").textContent).source), fs.readFileSync(path.join(__dirname, "example/game-web.js"), "utf8"));
      await button(p, "Speel").click(); await p.keyboard.press("a"); assert.equal(await p.title(), "Sprongen: 1");
      await p.keyboard.press("a"); await p.waitForTimeout(1000); await p.keyboard.press("a"); assert.equal(await p.title(), "Sprongen: 2");
    }),
    step("geen overloop en knoppen ≥ 44 px op zes breedtes", async () => {
      for (const [width, height] of [[320, 640], [375, 812], [640, 360], [768, 1024], [1280, 720], [1920, 1080]]) {
        const p = await open(plain, { viewport: { width, height } });
        const r = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll("button")].filter(b => b.getBoundingClientRect().height < 44 || b.getBoundingClientRect().width < 44).length }));
        assert.deepEqual(r, { over: 0, small: 0 }, width + " px"); await p.context().close();
      }
    })
  ]);
  await step("geen scriptfouten en geen netwerk", () => { assert.deepEqual(errors, []); assert.deepEqual(requests, []); });
  await browser.close(); process.exit(failed ? 1 : 0);
})();
