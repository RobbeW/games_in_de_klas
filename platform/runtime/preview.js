/* Voert code van een leerling afgesloten uit. De pagina die dit oproept, krijgt enkel korte statusberichten.
   pagina > kader (vast, verbiedt elke navigatie) > kader met HTML en CSS van de leerling > worker met game.js */
(function (root) {
  "use strict";
  const STATES = ["ready", "running", "paused", "win", "lose", "error", "stuck", "notice"], P = () => root.GikParts;
  const attr = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;"), json = v => JSON.stringify(v).replace(/</g, "\\u003c"), style = s => s.replace(/<\/(style)/gi, "<\\/$1");
  const START = `(()=>{const D=JSON.parse(document.getElementById("gik-data").textContent),out=m=>parent.postMessage(m,"*");const beat=()=>out({type:"beat"});beat();setInterval(beat,500);
if(D.probe)return void GikClient.measure(D.worker,D.source).then(r=>out({type:"result",value:r}));
let told=false;document.addEventListener("securitypolicyviolation",e=>{if(told||/game\\.js|style\\.css/.test(e.blockedURI))return;told=true;out({type:"status",state:"notice",text:/^script/.test(e.effectiveDirective)?"Scripts in index.html werken niet in dit voorbeeldvenster. Zet je spelcode in game.js.":"Bestanden van internet laden niet in dit voorbeeldvenster."})});
for(const t of["click","auxclick"])document.addEventListener(t,e=>{if(e.target.closest?.("a,area"))e.preventDefault()},true);
document.addEventListener("DOMContentLoaded",()=>{let v;const d=GikClient.driver(D.worker,D.source,D.room,p=>v.fail(p));v=GikView.mount({room:D.room,driver:d,onStatus:s=>out({type:"status",...s})});v.ready()})})()`;
  // Het kader meldt zich elke halve seconde. Blijft dat uit, dan is het vastgelopen of door de browser gestopt, bijvoorbeeld door vol geheugen.
  const SILENT = 4, DEAD = "Het voorbeeldvenster reageerde niet meer en is gestopt. Maakt je code steeds nieuwe dingen in een lus? Je code is niet gewijzigd.";
  /* De CSP houdt verzoeken tegen, maar geen verbinding vooraf (preconnect) en geen doorverwijzing. Die onderdelen gaan eruit.
     DOMParser voert niets uit en laadt niets. Enkel het voorbeeld verandert, nooit het bestand van de leerling. */
  function calm(html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    doc.querySelectorAll("link,meta[http-equiv],base,iframe,frame,object,embed,template[shadowrootmode]").forEach(n => n.remove());
    return doc.documentElement.outerHTML;
  }
  function open(data, html, css, receive) {
    const nonce = crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].join("");
    const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${nonce}' blob:; worker-src blob:; style-src 'unsafe-inline'; img-src data:; frame-src 'none'; form-action 'none'; base-uri 'none'">`;
    // Vaste onderdelen staan vóór de HTML van de leerling. Een open tag of commentaar kan ze dan niet inslikken.
    const inner = `<!DOCTYPE html>${/<html[\s>]/i.test(html) ? "" : '<html lang="nl-BE">'}<meta charset="utf-8">${policy}<meta name="viewport" content="width=device-width"><style>${P().css}</style><style>${style(css)}</style><script type="application/json" id="gik-data">${json({ ...data, worker: P().worker })}</script><script nonce="${nonce}">${P().frame}${START}</script>\n${calm(html)}`;
    const shell = `<!DOCTYPE html><html lang="nl-BE"><meta charset="utf-8">${policy}<title>Voorbeeld</title><style>html,body,iframe{display:block;width:100%;height:100%;margin:0;border:0}</style><script nonce="${nonce}">addEventListener("message",e=>{const f=document.querySelector("iframe");if(f&&e.source===f.contentWindow)parent.postMessage(e.data,"*")})</script><iframe sandbox="allow-scripts" title="Voorbeeld van je game" srcdoc="${attr(inner)}"></iframe>`;
    const frame = document.createElement("iframe"); frame.setAttribute("sandbox", "allow-scripts"); frame.referrerPolicy = "no-referrer"; frame.title = "Voorbeeld van je game"; frame.srcdoc = shell;
    const listen = e => { if (e.source === frame.contentWindow && e.data && typeof e.data === "object") { quiet = 0; seen = true; if (e.data.type !== "beat") receive(e.data); } };
    let quiet = 0, seen = false; const stop = () => { clearInterval(clock); removeEventListener("message", listen); frame.remove(); };
    const clock = setInterval(() => { if (seen && !document.hidden && ++quiet > SILENT) { stop(); receive({ type: "dead" }); } }, 1000);
    addEventListener("message", listen);
    return { frame, stop };
  }
  const clean = (v, max) => typeof v === "string" ? v.slice(0, max) : "", line = v => Number.isInteger(v) && v > 0 && v < 1e6 ? v : null;

  function mount(box, { room, code, onStatus = () => {} }) {
    // Een waarschuwing kan vóór "ready" binnenkomen. Herhaal ze dan, anders verdwijnt ze onder "Klaar om te spelen".
    let ready = false, early = null;
    const view = open({ room, source: code["game.js"] }, code["index.html"], code["style.css"], m => { if (m.type === "dead") onStatus({ state: "stuck", text: DEAD, line: null }); else if (m.type === "status" && STATES.includes(m.state)) { clearTimeout(timer); const s = { state: m.state, text: clean(m.text, 400), line: line(m.line) }; onStatus(s); if (s.state === "notice" && !ready) early = s; if (s.state === "ready" && !ready) { ready = true; if (early) onStatus(early); } } });
    const timer = setTimeout(() => onStatus({ state: "error", text: "Het voorbeeldvenster start niet. Probeer opnieuw.", line: null }), 15000);
    box.replaceChildren(view.frame); return { stop() { clearTimeout(timer); view.stop(); } };
  }
  // Meet de sprong in een onzichtbaar kader, zonder de HTML van de leerling.
  function measure(source) {
    return new Promise(ok => {
      const end = r => { clearTimeout(timer); view.stop(); ok(r); }, timer = setTimeout(() => end({ ok: false, line: null, text: "De controle start niet. Probeer opnieuw." }), 20000);
      const view = open({ probe: true, source }, "", "", m => {
        if (m.type === "dead") return end({ ok: false, kind: "stuck", line: null, text: DEAD });
        const r = m.type === "result" && m.value; if (!r || typeof r !== "object") return;
        if (r.ok !== true) return end({ ok: false, kind: r.kind === "stuck" ? "stuck" : "error", line: line(r.line), text: clean(r.text, 400) });
        end({ ok: true, peak: Number.isFinite(r.peak) ? r.peak : 0, floor: r.floor === true, landed: r.landed === true, landing: r.landing === true, upside: r.upside === true, inAir: ["rising", "top", "falling"].filter(k => Array.isArray(r.inAir) && r.inAir.includes(k)) });
      });
      view.frame.hidden = true; document.body.append(view.frame);
    });
  }
  /* Oordeel over de sprong. Enkel metingen tellen. Kan de eenvoudige lezer uit P1 de code ook lezen, dan komt er een regelnummer bij. */
  async function checkJump(source) {
    const r = await measure(source); if (!r.ok) return { passed: false, peak: null, line: r.line, text: r.text };
    const passed = r.floor && !r.inAir.length && r.landing, peak = r.peak; if (passed) return { passed, peak, line: null, text: "Je springt vanaf de grond, niet in de lucht, en opnieuw na de landing." };
    const S = root.JumpSim, a = S?.attempt(source, S.checkGuard), hint = a?.ok && !a.value.passed ? S.explain(a.program, a.value) : null; if (hint) return { passed, peak, ...{ line: hint.line, text: hint.message } };
    const text = !r.floor ? r.upside ? "Je voorwaarde staat omgekeerd: springen lukt enkel in de lucht. Wanneer moet ze waar zijn?" : "Knop A laat je speler niet springen. Kijk naar game.onPress en player.vy."
      : r.inAir.length ? "Je speler kan ook in de lucht opnieuw springen. Wat moet je eerst controleren?" : !r.landed ? "Je speler landt niet op tijd. Kijk naar player.gravity." : "Na de landing lukt een nieuwe sprong niet. Wat veranderde er na de eerste sprong?";
    return { passed, peak, line: null, text };
  }
  root.GikPreview = { mount, measure, checkJump };
})(globalThis);
