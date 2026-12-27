/* Tabblad Hoes in Mijn game: voorkant, achterkant, opdracht voor een AI-beeld, en kiezen of printen.
   Het platform helpt de leerling de opdracht te schrijven, maar verstuurt ze niet. */
(function (root) {
  "use strict";
  const C = root.GikCover, A = root.GikCoverArt, el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.flat().filter(Boolean)); return n; };
  const STEPS = [["voor", "Voorkant"], ["achter", "Achterkant"], ["ai", "AI-beeld"], ["kies", "Kies en print"]];
  function mount(box, { project, change }) {
    let step = "voor", layer = "held", data = null, turn = 0, boxes = {}, drag = null, target = null, shown = false;
    const now = () => C.of(project()), edit = f => { change(p => { const c = C.of(p); f(c); p.cover = c; }); };
    const steps = el("div", { className: "hs-steps" }, STEPS.map(([id, name], i) => { const b = el("button", { type: "button", id: "hs-" + id, textContent: `${i + 1}. ${name}`, onclick: () => go(id) }); return b; })), stage = el("div", { className: "hs-stage" }), form = el("div", { className: "hs-form" }), body = el("div", { className: "hs-body" }, stage, form), status = el("p", { className: "log", id: "hs-status" });
    steps.setAttribute("role", "group"); steps.setAttribute("aria-label", "Deel van je hoes"); status.setAttribute("role", "status"); box.replaceChildren(steps, body, status); const say = t => { status.textContent = t; };

    const button = (text, onclick, more = {}) => el("button", { type: "button", textContent: text, onclick, ...more }), pressed = (b, on) => { b.setAttribute("aria-pressed", on); return b; };
    const group = (label, ...kids) => { const g = el("div", { className: "hs-group" }, el("p", { className: "field", textContent: label }), el("div", { className: "hs-row" }, kids.flat())); g.setAttribute("role", "group"); g.setAttribute("aria-label", label); return g; };
    const pick = (id, label, options, value, on) => { const s = el("select", { id, onchange: () => on(s.value) }, options.map(([v, t]) => el("option", { value: v, textContent: t }))); s.value = value; return el("div", {}, el("label", { className: "field", htmlFor: id, textContent: label }), s); };
    const write = (id, label, max, value, on, { tip = "", long = false } = {}) => { const i = el(long ? "textarea" : "input", { id, maxLength: max, value, autocomplete: "off", oninput: () => on(i.value) }); if (long) i.rows = 3; const t = tip && el("p", { className: "muted", id: id + "-tip", textContent: tip }); if (t) i.setAttribute("aria-describedby", t.id); return el("div", {}, el("label", { className: "field", htmlFor: id, textContent: label }), t, i); };
    /* Bouwt het formulier opnieuw op en laat de knop met de focus staan waar hij stond. */
    const again = () => { const id = document.activeElement?.id; paintForm(); if (id) document.getElementById(id)?.focus({ preventScroll: true }); draw(); };
    const set = f => { edit(f); again(); };

    async function draw() {
      const mine = ++turn, d = await A.data(project()); if (mine !== turn || !shown) return; data = d; const c = d.cover;
      if (step === "voor") { const s = stage.querySelector("canvas"); if (!s) return; paintFront(s); }
      else if (step === "achter") show(A.rear(d, C.chosen(c)), "Achterkant van je hoes");
      else if (step === "ai") show(A.face(d, d.img ? "ai" : "eigen"), d.img ? "Voorkant met je AI-beeld" : "Je eigen ontwerp");
      else paintChoice();
    }
    const show = (c, name) => { c.setAttribute("role", "img"); c.setAttribute("aria-label", name); stage.replaceChildren(c); };
    function paintFront(s) {
      const x = s.getContext("2d"), k = s.width / C.SIZE.w; x.setTransform(k, 0, 0, k, 0, 0); boxes = A.front(x, data); const b = boxes[layer]; if (!b) return;
      for (const [color, dash] of [["#FFF", []], ["#5200FF", [2.4, 1.6]]]) { x.strokeStyle = color; x.lineWidth = .8; x.setLineDash(dash); x.strokeRect(b.x - 1, b.y - 1, b.w + 2, b.h + 2); } x.setLineDash([]);
    }
    function canvas() {
      const s = el("canvas", { width: C.SIZE.w * 6, height: C.SIZE.h * 6, className: "hs-front" }); s.setAttribute("role", "img"); s.setAttribute("aria-label", "Voorkant van je hoes");
      const at = e => { const r = s.getBoundingClientRect(); return [(e.clientX - r.left) * C.SIZE.w / r.width, (e.clientY - r.top) * C.SIZE.h / r.height]; }, hit = ([x, y]) => ["titel", "held", "ander"].find(k => { const b = boxes[k]; return b && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; });
      s.onpointerdown = e => { if (!data || e.button) return; const p = at(e), k = hit(p); if (!k) return; e.preventDefault(); s.setPointerCapture(e.pointerId); const c = data.cover; drag = { k, id: e.pointerId, from: p, start: k === "titel" ? c.titelY : c[k + "Laag"].x, moved: false }; if (layer !== k) { layer = k; paintForm(); } paintFront(s); };
      s.onpointermove = e => { if (!drag) { s.style.cursor = data && hit(at(e)) ? "grab" : ""; return; } if (e.pointerId !== drag.id) return; const p = at(e), c = data.cover; drag.moved = true; if (drag.k === "titel") c.titelY = clamp(drag.start + p[1] - drag.from[1], 4, 140); else c[drag.k + "Laag"].x = clamp(drag.start + p[0] - drag.from[0], 0, C.SIZE.w); s.style.cursor = "grabbing"; paintFront(s); };
      const drop = () => { if (!drag) return; const { k, moved } = drag, c = data.cover; drag = null; s.style.cursor = ""; if (moved) edit(q => { q.titelY = c.titelY; if (k !== "titel") q[k + "Laag"].x = c[k + "Laag"].x; }); }; s.onpointerup = drop; s.onpointercancel = drop; return s;
    }
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    function front() {
      const c = now(), room = root.GikProject.room(project()), all = C.figures(room).map(n => [n, C.label(room, n)]), world = c.layout === "wereld"; if (world || layer === "ander" && !c.ander) layer = world ? "titel" : "held";
      const move = (text, id, f) => button(text, () => set(f), { id: "hs-" + id }), lay = f => q => f(q[layer + "Laag"]), names = [["titel", "Titel"], !world && ["held", "Held"], !world && c.ander && ["ander", "Tweede figuur"]].filter(Boolean);
      return [group("Opbouw", Object.entries(C.LAYOUTS).map(([k, t]) => pressed(button(t, () => { layer = "held"; set(q => { const s = C.place(k); Object.assign(q, { layout: k, heldLaag: s.held, anderLaag: s.ander, titelY: k === "wereld" ? A.titleY(root.GikProject.room(project())) : 8 }); if (k === "duel" && !q.ander) q.ander = C.rival(room); }); }, { id: "hs-lay-" + k }), k === c.layout))),
        !world && el("div", { className: "hs-pair" }, pick("hs-held", "Held", all, c.held, v => set(q => { q.held = v; })), pick("hs-ander", "Tweede figuur", [["", "Geen"], ...all], c.ander, v => set(q => { q.ander = v; }))),
        world && el("p", { className: "muted", textContent: "Je ziet het begin van je eerste level. Pas het aan bij Wereld." }),
        group("Wat wil je verplaatsen?", names.map(([k, t]) => pressed(button(t, () => { layer = k; again(); }, { id: "hs-layer-" + k }), k === layer))),
        layer === "titel" ? [group("Titel", move("Hoger", "hoger", q => { q.titelY = clamp(q.titelY - 6, 4, 140); }), move("Lager", "lager", q => { q.titelY = clamp(q.titelY + 6, 4, 140); })), pick("hs-kleur", "Kleur van de titel", C.COLORS.map(([t], i) => [String(i), t]), String(c.color), v => set(q => { q.color = Number(v); }))]
          : group(layer === "held" ? "Held" : "Tweede figuur", move("Groter", "groter", lay(l => { l.h = clamp(l.h * 1.15, 14, 150); })), move("Kleiner", "kleiner", lay(l => { l.h = clamp(l.h / 1.15, 14, 150); })), move("Naar links", "links", lay(l => { l.x = clamp(l.x - 6, 0, C.SIZE.w); })), move("Naar rechts", "rechts", lay(l => { l.x = clamp(l.x + 6, 0, C.SIZE.w); })), move("Spiegel", "spiegel", lay(l => { l.flip = !l.flip; }))),
        el("p", { className: "muted", textContent: world ? "Je kunt de titel ook verslepen." : "Je kunt de titel en de figuren ook verslepen." }), next("achter", "Volgende: achterkant")];
    }
    const next = (id, text) => button(text, () => { go(id); box.querySelector("#hs-" + id).focus(); }, { className: "primary", id: "hs-next" });
    function rear() {
      const c = now(), on = k => v => { edit(q => { q[k] = v; }); draw(); };
      return [write("hs-slogan", "Eén sterke zin", C.MAX.slogan, c.slogan, on("slogan"), { tip: "Bijvoorbeeld: Vijf levels. Eén legionair. Veel te veel barbaren." }), write("hs-story", "Waarover gaat je game?", C.MAX.story, c.story, on("story"), { tip: "Zeg wat de speler moet doen. Verklap het einde niet.", long: true }),
        write("hs-maker", "Makersnaam", C.MAX.maker, c.maker, on("maker"), { tip: "Kies een schuilnaam, geen echte naam." }), pick("hs-age", "Voor welke leeftijd?", C.AGES.map(a => [a, a]), c.age, v => set(q => { q.age = v; })), next("ai", "Volgende: AI-beeld")];
    }

    /* ---------- Opdracht voor het AI-beeld ---------- */
    const promptNow = () => C.prompt(now(), root.GikProject.room(project()));
    function paintPrompt() {
      const out = form.querySelector("#hs-prompt"); if (!out) return; out.textContent = promptNow(); const tips = C.advice(now()), found = root.GikInspect.scan([["je opdracht", Object.values(now().prompt).join("\n")]]), list = form.querySelector("#hs-tips");
      const need = tips.filter(t => t.need); list.replaceChildren(...found.map(f => el("li", { className: "warn", textContent: `Er staat ${f.what} in je opdracht: ${f.text}. Haal dat weg.` })), ...(need.length ? [el("li", { textContent: `Vul nog in: ${need.map(t => t.text).join(" ")}` })] : tips.map(t => el("li", { textContent: t.text })))); list.hidden = !list.children.length;
    }
    async function copy() {
      const miss = C.advice(now()).find(t => t.need), leak = root.GikInspect.scan([["", Object.values(now().prompt).join("\n")]])[0]; if (miss) { say(`Vul eerst dit in: ${miss.text}`); return form.querySelector("#hs-q-" + miss.id).focus(); } if (leak) { say(`Haal eerst ${leak.what} weg uit je opdracht.`); return form.querySelector("#hs-q-" + C.FIELDS.find(f => now().prompt[f.id].includes(leak.text))?.id)?.focus(); }
      let ok = true; try { await navigator.clipboard.writeText(promptNow()); } catch { const r = document.createRange(); r.selectNodeContents(form.querySelector("#hs-prompt")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); try { ok = document.execCommand("copy"); } catch { ok = false; } } say(ok ? "Je opdracht is gekopieerd. Plak ze in het AI-programma van je school." : "Kopiëren lukt niet. Selecteer je opdracht en druk op Ctrl+C.");
    }
    const save = (c, name, type = "image/png") => c.toBlob(b => { const url = URL.createObjectURL(b); el("a", { href: url, download: name }).click(); setTimeout(() => URL.revokeObjectURL(url), 60000); say(`Download gestart: ${name}.`); }, type, .94), base = () => root.GikFile.filename(project()).replace(/\.gik$/, "");
    function ai() {
      const c = now(), q = c.prompt, on = k => v => { edit(x => { x.prompt[k] = v; }); paintPrompt(); };
      const file = el("input", { type: "file", id: "hs-file", accept: "image/png,image/jpeg,image/webp", hidden: true, onchange: async () => { const f = file.files[0]; file.value = ""; if (!f) return; const at = project().projectId; say("Je afbeelding wordt gelezen…"); const r = await A.picture(f); if (project()?.projectId !== at) return; if (!r.ok) return say(r.message); edit(x => { x.image = r.url; }); again(); say(["Je afbeelding staat op de hoes.", r.note].filter(Boolean).join(" ")); } });
      const check = (id, text, value, f) => el("label", { className: "choice" }, el("input", { type: "checkbox", id, checked: value, onchange: e => f(e.target.checked) }), text), pre = el("pre", { id: "hs-prompt", tabIndex: 0 }); pre.setAttribute("aria-label", "Mijn opdracht");
      return [el("h3", { textContent: "Bouw je opdracht" }), el("p", { className: "muted", textContent: "Beschrijf enkel je game. Schrijf geen namen van echte mensen." }), C.FIELDS.map(f => write("hs-q-" + f.id, f.name + (f.need ? "" : " (mag je overslaan)"), C.MAX.veld, q[f.id], on(f.id), { tip: f.example + ".", long: true })),
        el("div", { className: "hs-pair" }, Object.entries(C.CHOICES).map(([k, [name, list]]) => pick("hs-q-" + k, name, [["", "Kies"], ...list.map(t => [t, t])], q[k], on(k)))),
        check("hs-schets", "Ik geef mijn eigen ontwerp mee als schets", c.schets, v => set(x => { x.schets = v; })), c.schets && button("Download mijn ontwerp zonder titel", () => save(A.face(data, "eigen", 8, true), base() + "-schets.png"), { id: "hs-sketch" }),
        el("h3", { textContent: "Mijn opdracht" }), pre, el("ul", { id: "hs-tips", className: "hs-tips" }), button("Kopieer mijn opdracht", copy, { id: "hs-copy", className: c.image ? "" : "primary" }),
        el("h3", { textContent: "Haal je beeld op" }), el("p", { textContent: "Plak je opdracht in het AI-programma van je school. Bewaar het beeld op je toestel en kies het hier." }), button(c.image ? "Kies een ander beeld" : "Kies een afbeelding", () => file.click(), { id: "hs-import" }), file,
        c.image && [el("h3", { textContent: "Klopt er iets niet?" }), el("p", { textContent: "Duid aan wat je ziet. Je opdracht wordt aangepast. Kopieer ze opnieuw en vraag een nieuw beeld." }), el("div", {}, Object.entries(C.FIXES).map(([k, [t]]) => check("hs-fix-" + k, t, c.fixes.includes(k), v => { edit(x => { x.fixes = Object.keys(C.FIXES).filter(n => n === k ? v : x.fixes.includes(n)); }); paintPrompt(); }))), button("Kopieer mijn verbeterde opdracht", copy, { id: "hs-copy-2" })],
        next("kies", c.image ? "Volgende: kies je hoes" : "Ga verder zonder AI-beeld")].flat();
    }

    /* ---------- Kiezen en printen ---------- */
    function paintChoice() {
      const c = data.cover, one = (which, name) => { const p = A.face(data, which, 5); p.setAttribute("aria-hidden", "true"); return pressed(el("button", { type: "button", id: "hs-take-" + which, className: "hs-card", onclick: () => { set(q => { q.choice = which; }); say(`Gekozen: ${name}.`); } }, p, el("span", { textContent: name })), C.chosen(c) === which); }, held = document.activeElement?.id;
      const whole = A.whole(data, C.chosen(c), 5); whole.setAttribute("role", "img"); whole.setAttribute("aria-label", "Je volledige hoes: achterkant, rug en voorkant"); whole.className = "hs-whole"; stage.replaceChildren(el("div", { className: "hs-two" }, one("eigen", "Mijn ontwerp"), data.img && one("ai", "Met AI-beeld")), whole); if (held?.startsWith("hs-take-")) document.getElementById(held)?.focus({ preventScroll: true });
    }
    function print() {
      const url = A.whole(data, C.chosen(data.cover)).toDataURL("image/jpeg", .94), f = el("iframe", { className: "hs-print", title: "Hoes printen" }); f.setAttribute("aria-hidden", "true"); f.tabIndex = -1; box.querySelector(".hs-print")?.remove();
      f.onload = () => { const w = f.contentWindow, i = w.document.querySelector("img"); (i.decode ? i.decode() : Promise.resolve()).then(() => { w.focus(); w.print(); say("Kies in het printvenster A4, liggend en ware grootte (100 %)."); }); };
      f.srcdoc = `<!DOCTYPE html><title>Hoes</title><style>@page{size:A4 landscape;margin:0}body{margin:0;padding:13mm 0 0 11mm}img{display:block;width:274mm;height:183mm;outline:.2mm dashed #999}</style><img alt="" src="${url}">`; box.append(f);
    }
    function choose() {
      const c = now(); return [c.image ? el("p", { textContent: "Welk beeld past bij je game? Wat heeft de AI erbij verzonnen? Kies de hoes die jij uit het rek zou nemen." }) : el("p", { textContent: "Dit is je hoes. Wil je ze vergelijken met een AI-beeld? Ga dan naar AI-beeld." }),
        button("Print mijn hoes", print, { id: "hs-printen", className: "primary" }), button("Download mijn hoes", () => save(A.whole(data, C.chosen(data.cover)), base() + "-hoes.jpg", "image/jpeg"), { id: "hs-download" }), el("p", { className: "muted", textContent: "De hoes past in een dvd-doosje. Knip langs de stippellijn." }),
        c.image && button("Verwijder het AI-beeld", async () => { const at = project().projectId; if (await root.GikAsk("AI-beeld verwijderen?", "Het beeld verdwijnt uit je project. Je eigen ontwerp en je opdracht blijven staan.", ["Verwijder het beeld"]) !== 0 || project()?.projectId !== at) return; set(q => { q.image = null; q.choice = "eigen"; }); say("Het AI-beeld is verwijderd."); }, { id: "hs-remove" })];
    }
    function paintForm() { form.replaceChildren(...[{ voor: front, achter: rear, ai, kies: choose }[step]()].flat(3).filter(Boolean)); body.dataset.step = step; [...steps.children].forEach(b => pressed(b, b.id === "hs-" + step)); if (step === "ai") paintPrompt(); }
    function go(id) { step = id; say(""); stage.replaceChildren(...(id === "voor" ? [canvas()] : [])); paintForm(); draw(); if (box.getBoundingClientRect().top < 0 || box.closest("#bouwen").scrollTop) box.scrollIntoView({ block: "start" }); }
    return { show() { if (!shown || target !== project().projectId) { if (target !== project().projectId) { step = "voor"; layer = "held"; } target = project().projectId; shown = true; go(step); } }, hide() { shown = false; turn++; drag = null; }, focus() { box.querySelector("#hs-" + step).focus({ preventScroll: true }); } };
  }
  root.GikCoverPanel = { mount };
})(globalThis);
