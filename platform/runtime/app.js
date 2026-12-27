/* Proefpagina voor P3. P6 neemt uitvoeren, stoppen en controleren over in de Studio. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id), { GikPreview, GikExport, GikProject, GikFile } = globalThis;
  const code = {
    "game.js": 'player.gravity = 350;\n\ngame.onPress("A", () => {\n  if (player.onGround()) {\n    player.vy = -150;\n  }\n});\n',
    "index.html": '<h1>Ruimteredding</h1>\n<p>Pak 2 kristallen en ga naar het schip.</p>\n<div id="game"></div>\n<p>Beweeg met de pijltjes. Spring met A.</p>\n',
    "style.css": "body {\n  color: white;\n  background: #160033;\n}\n"
  };
  let file = "game.js", view = null, before = null, busy = false;
  const say = text => { $("message").textContent = text; }, px = v => `${v.toFixed(1).replace(".", ",")} px`;
  $("code").value = code[file]; $("code").oninput = e => { code[file] = e.target.value; };
  document.querySelectorAll("[data-file]").forEach(b => { b.onclick = () => { file = b.dataset.file; $("code").value = code[file]; document.querySelectorAll("[data-file]").forEach(o => o.setAttribute("aria-pressed", o === b)); }; });
  function stop() { view?.stop(); view = null; $("stop").disabled = true; }
  function run() {
    stop(); say(""); $("stop").disabled = false;
    view = GikPreview.mount($("preview"), { room: globalThis.GikExampleRoom, code: { ...code }, onStatus: s => { if (["error", "stuck", "notice"].includes(s.state)) say(s.text); else if (s.state === "ready") say("Klaar om te spelen. Klik op Speel."); else say(s.text); } });
  }
  $("run").onclick = run; $("stop").onclick = () => { stop(); say("Gestopt."); $("run").focus(); };
  $("check").onclick = async () => {
    if (busy) return; busy = true; say("Bezig met controleren…"); const r = await GikPreview.checkJump(code["game.js"]); busy = false;
    say(`${r.passed ? "Geslaagd" : "Nog niet"} · ${r.line ? `Regel ${r.line}: ` : ""}${r.text}`);
    if (r.peak !== null) { $("height").textContent = `Hoogste punt: ${px(r.peak)}${before === null ? "" : ` · Vorige keer: ${px(before)}`}`; before = r.peak; }
  };
  const project = () => GikProject.create({ title: "Ruimteredding", room: globalThis.GikExampleRoom, code, exercises: { "spring-hoger": "" } });
  const save = (data, type, name) => { const url = URL.createObjectURL(new Blob([data], { type })), a = Object.assign(document.createElement("a"), { href: url, download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(url), 60000); say(`Download gestart: ${name}`); };
  $("single").onclick = () => { const p = project(); save(GikExport.single(p), "text/html", GikExport.name(p) + ".html"); };
  $("folder").onclick = () => { const p = project(); save(GikExport.folder(p), "application/zip", GikExport.name(p) + "-website.zip"); };
  run();
})();
