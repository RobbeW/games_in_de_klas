/* Proefpagina voor bewaren en herstellen. P6 neemt deze werking over in de Studio. */
(() => {
  "use strict";
  const { create, room, setSprite, snapshot, restore, check, LIMIT } = globalThis.GikProject, { unpack, pack, filename, MAX } = globalThis.GikFile, { idbStore, session, adopt } = globalThis.GikStore;
  const $ = id => document.getElementById(id), store = idbStore();
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(k => k !== null)); return n; };
  const time = at => { const d = new Date(at), clock = `${d.getHours()}.${String(d.getMinutes()).padStart(2, "0")}`; return d.toDateString() === new Date().toDateString() ? `om ${clock}` : `op ${d.toLocaleDateString("nl-BE", { day: "numeric", month: "long" })} om ${clock}`; };
  const jump = test => `player.gravity = 350;\n\ngame.onPress("A", () => {\n  if (${test}) {\n    player.vy = -150;\n  }\n});\n`;
  const EXERCISES = { "spring-hoger": ["Spring hoger", jump("player.onGround()"), "Wat hield je gelijk bij beide sprongen?"], "herstel-sprong": ["Herstel de sprong", jump("!player.onGround()"), "Waarom werkte de vorige voorwaarde niet?"] };
  const CODE = { "game.js": jump("player.onGround()"), "index.html": "<h1>Mijn game</h1>\n<p>Beweeg met de pijltjes. Spring met A.</p>\n", "style.css": "body {\n  color: white;\n  background: #160033;\n}\n" };
  let work = null, color = "9", broken = false;
  const title = p => p.title.trim() || "Naamloze game", say = text => { $("notice").textContent = text; };

  function ask(head, text, yes) { return new Promise(done => {
    $("ask-title").textContent = head; $("ask-text").textContent = text; $("ask-yes").textContent = yes; const d = $("ask"); let ok = false;
    $("ask-yes").onclick = () => { ok = true; d.close(); }; $("ask-no").onclick = () => d.close(); d.onclose = () => done(ok); d.showModal();
  }); }

  /* ---------- Status ---------- */
  function paintStatus(s = work.status()) {
    const parts = [];
    if (s.name === "failed") parts.push("Lokaal bewaren lukt niet. Download nu je project.");
    else if (s.unsaved) parts.push("Bezig met bewaren…"); else parts.push(`Lokaal bewaard ${time(s.at)}`);
    if (s.name !== "failed" && !s.unsaved && s.newer) parts.push("Nieuwere wijzigingen op dit toestel dan in je bestand");
    const text = parts.join(" · "); if ($("status").textContent !== text) $("status").textContent = text;
    $("save").className = s.name === "failed" ? "failed" : ""; $("retry").hidden = s.name !== "failed"; $("project").textContent = `Project: ${title(work.project)}`;
    if (s.copied && !broken) { broken = true; say("Dit project is ook in een ander venster gewijzigd. Je werk staat nu in een aparte kopie. De andere versie blijft bewaard."); }
  }
  const edit = change => work.edit(change);
  addEventListener("beforeunload", e => { if (work?.status().unsaved) { work.flush(); e.preventDefault(); } });
  document.addEventListener("visibilitychange", () => { if (document.hidden && work?.status().unsaved) work.flush(); });

  /* ---------- Openen ---------- */
  function enter(project, stored, message = "") {
    work?.close(); broken = false; work = session(store, project, { stored, onStatus: s => work && paintStatus(s) });
    $("opener").hidden = true; $("editor").hidden = $("project").hidden = $("save").hidden = false; say(message); paint(); paintStatus(); if (!stored) work.flush(); $("tab-" + project.workspace).focus();
  }
  async function showOpener(message = "") {
    work?.close(); work = null; $("editor").hidden = $("project").hidden = $("save").hidden = true; $("opener").hidden = false; say(message); await paintRecent(); 
  }
  async function paintRecent() {
    const box = $("recent"); let list;
    try { list = await store.list(); }
    catch { box.replaceChildren(el("p", { className: "notice", textContent: "Deze browser kan niets op dit toestel bewaren. Je kunt wel werken. Download je project voor je de pagina sluit." })); return; }
    if (!list.length) return box.replaceChildren(el("p", { className: "muted", textContent: "Op dit toestel staat nog geen project." }));
    box.replaceChildren(...list.map((p, i) => {
      const saved = p.exportedRevision === p.revision, name = title(p);
      const go = el("button", { type: "button", className: i ? "" : "primary", textContent: "Ga verder", onclick: () => openLocal(p.projectId) }); go.setAttribute("aria-label", `Ga verder met ${name}`);
      const wipe = el("button", { type: "button", textContent: "Verwijder van dit toestel", onclick: () => remove(p, saved) }); wipe.setAttribute("aria-label", `Verwijder ${name} van dit toestel`);
      return el("section", { className: "card" }, el("h2", { textContent: name }), el("p", { className: "muted", textContent: `Lokaal bewaard ${time(p.updatedAt)} · ${p.workspace === "oefening" ? "Oefening: " + (EXERCISES[p.exercise]?.[0] || p.exercise) : p.workspace === "voorbeeld" ? "Voorbeeld" : "Mijn game"}` }), el("p", { className: "muted", textContent: saved ? "Laatste versie gedownload. Controleer of je het bestand hebt." : "De laatste wijzigingen zitten nog niet in een projectbestand." }), el("div", { className: "row" }, go, wipe));
    }));
  }
  async function openLocal(id) {
    try {
      const p = await store.get(id); if (!p) return showOpener("Dit project staat niet meer op dit toestel.");
      const errors = check(p); if (errors.length) return say(`Dit project kan niet openen. ${errors[0]} Het blijft op dit toestel staan.`);
      enter(p, true);
    } catch { say("Dit project kan nu niet openen. Laad de pagina opnieuw en probeer nog eens."); }
  }
  async function remove(p, saved) {
    if (!await ask(`${title(p)} verwijderen?`, saved ? "De kopie op dit toestel verdwijnt en komt niet terug. Controleer eerst of je het gedownloade .gik-bestand hebt." : "Je laatste wijzigingen zitten nog niet in een projectbestand. Na het verwijderen ben je ze kwijt.", "Verwijder")) return;
    try { await store.remove(p.projectId); say(`${title(p)} staat niet meer op dit toestel.`); } catch { say("Verwijderen lukt nu niet. Probeer opnieuw."); }
    await paintRecent(true); $("opener-title").focus();
  }
  async function openFile(file) {
    if (file.size > MAX.file) return say("Dit projectbestand is te groot om te openen.");
    let bytes; try { bytes = new Uint8Array(await file.arrayBuffer()); } catch { return say("Dit bestand kan niet gelezen worden. Kies het opnieuw."); }
    const r = await unpack(bytes); if (!r.ok) return say(r.message);
    const extra = r.ignored.length ? ` Onbekende onderdelen zijn overgeslagen: ${r.ignored.slice(0, 3).join(", ")}.` : "";
    try {
      const { action, project } = await adopt(store, r.project);
      enter(project, true, { new: "Je project is geopend en staat nu ook op dit toestel.", same: "Dit project stond al op dit toestel. Je kunt verderwerken.", updated: "Je project is bijgewerkt met de nieuwere versie uit het bestand.", copy: "Op dit toestel staat een andere versie van dit project. Je bestand is geopend als aparte kopie. Beide versies blijven bestaan." }[action] + extra);
    } catch { enter(r.project, false, "Je project is geopend, maar dit toestel kan het niet bewaren. Download het voor je stopt." + extra); }
  }
  $("new").onclick = () => enter(create({ room: globalThis.GikExampleRoom, code: CODE, exercises: Object.fromEntries(Object.entries(EXERCISES).map(([id, e]) => [id, e[1]])) }), false);
  $("open").onclick = () => $("file").click();
  $("file").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (f) await openFile(f); };
  $("retry").onclick = async () => { if (await work.flush()) say("Bewaren lukt weer."); };
  $("download").onclick = async () => {
    const { bytes, name } = await work.download(), url = URL.createObjectURL(new Blob([bytes], { type: "application/zip" })), a = el("a", { href: url, download: name });
    a.click(); setTimeout(() => URL.revokeObjectURL(url), 60000); say(`Download gestart: ${name}. Controleer of het bestand in je map staat.`);
  };
  $("leave").onclick = async () => {
    if (!await work.flush() && !await ask("Zonder bewaren vertrekken?", "Dit toestel kan je laatste wijzigingen niet bewaren. Download eerst je project, of je bent ze kwijt.", "Vertrek zonder bewaren")) return;
    await showOpener(); $("opener-title").focus();
  };

  /* ---------- Werkruimtes ---------- */
  let counter = 0;
  function field(label, value, set, props = {}, tag = "textarea") { const id = "f" + ++counter; return [el("label", { htmlFor: id, textContent: label }), el(tag, { id, value, maxLength: LIMIT.text, spellcheck: false, ...(tag === "input" ? { type: "text" } : {}), ...props, oninput: e => { const v = e.target.value; edit(p => set(p, v)); } })]; }
  const button = (text, onclick, className = "") => el("button", { type: "button", textContent: text, onclick, className }), card = (...kids) => el("section", { className: "card" }, ...kids);
  function paint() {
    const p = work.project; document.querySelectorAll("[role=tab]").forEach(t => { const on = t.dataset.ws === p.workspace; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; if (on) $("panel").setAttribute("aria-labelledby", t.id); });
    $("panel").replaceChildren(...{ voorbeeld: example, oefening: exercise, "mijn-game": own }[p.workspace](p));
  }
  function example(p) {
    const e = p.progress.example;
    return [card(el("h2", { textContent: "Voorspelling" }), ...field("Wat verandert er als je −150 vervangt door −180?", e.why, (q, v) => { q.progress.example.why = v; q.progress.example.prediction = v ? "genoteerd" : ""; }), button("Begin voorbeeld opnieuw", () => { edit(q => { q.progress.example = { prediction: "", why: "" }; }); paint(); say("Alleen je voorspelling is gewist. Je oefeningen en je game blijven staan."); }))];
  }
  function exercise(p) {
    const id = p.exercise, state = p.progress.exercises[id] ||= { attempts: 0, hints: 0, completed: false }, info = EXERCISES[id] || [id, "", "Leg uit wat je deed."];
    const pick = el("select", { id: "pick", onchange: e => { edit(q => { q.exercise = e.target.value; }); paint(); $("pick").focus(); } }, ...Object.keys(p.exercises).map(k => el("option", { value: k, textContent: EXERCISES[k]?.[0] || k, selected: k === id })));
    const result = el("p", { id: "result" }); result.setAttribute("role", "status"); result.textContent = `${state.completed ? "Geslaagd" : "Nog niet geslaagd"} · ${state.attempts} ${state.attempts === 1 ? "poging" : "pogingen"}`;
    const test = () => { const { attempt, checkGuard, explain } = globalThis.JumpSim, r = attempt(p.exercises[id].draft, checkGuard), hint = r.ok ? explain(r.program, r.value) : r;
      edit(q => { const s = q.progress.exercises[id]; s.attempts++; if (r.ok && r.value.passed) s.completed = true; }); result.textContent = hint ? `Nog niet · ${hint.line ? `Regel ${hint.line}: ` : ""}${hint.message}` : `Geslaagd · ${state.attempts} ${state.attempts === 1 ? "poging" : "pogingen"}`; };
    return [card(el("label", { htmlFor: "pick", textContent: "Oefening" }), pick, ...field("Jouw code", p.exercises[id].draft, (q, v) => { q.exercises[id].draft = v; }, { className: "code", maxLength: LIMIT.code }), el("div", { className: "row" }, button("Controleer", test, "primary")), result), card(...field(info[2], p.exercises[id].answer, (q, v) => { q.exercises[id].answer = v; }))];
  }
  function own(p) {
    const art = () => room(work.project).sprites.held, palette = room(p).palette, c = el("canvas", { id: "sprite", width: 10, height: 14, tabIndex: 0 }); c.setAttribute("role", "img"); c.setAttribute("aria-label", "Je held. Kies een pixel met de pijltjes en kleur ze met Enter."); let at = [4, 6];
    const draw = focus => { const x = c.getContext("2d"), rows = art(); c.width = rows[0].length; c.height = rows.length; rows.forEach((r, j) => [...r].forEach((v, i) => { if (v !== ".") { x.fillStyle = palette[parseInt(v, 16)]; x.fillRect(i, j, 1, 1); } })); if (focus) { x.fillStyle = "#FF2121"; x.fillRect(at[0] + .3, at[1] + .3, .4, .4); } };
    const dot = (i, j) => { const rows = art(); if (!rows[j] || rows[j][i] === undefined) return; rows[j] = rows[j].slice(0, i) + color + rows[j].slice(i + 1); edit(q => setSprite(q, "held", rows)); draw(document.activeElement === c); };
    c.onpointerdown = e => { const b = c.getBoundingClientRect(); at = [Math.floor((e.clientX - b.left) / b.width * c.width), Math.floor((e.clientY - b.top) / b.height * c.height)]; dot(...at); };
    c.onfocus = () => draw(true); c.onblur = () => draw(false); c.onkeydown = e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) at = [Math.min(c.width - 1, Math.max(0, at[0] + d[0])), Math.min(c.height - 1, Math.max(0, at[1] + d[1]))]; else if (e.key === "Enter") dot(...at); else return; e.preventDefault(); draw(true); };
    const colors = el("div", { className: "row" }, ...[["1", "Wit"], ["5", "Goud"], ["9", "Cyaan"], ["a", "Paars"]].map(([v, name]) => { const b = el("button", { type: "button", className: "swatch", onclick: () => { color = v; colors.querySelectorAll("button").forEach(k => k.setAttribute("aria-pressed", k === b)); } }); b.style.background = palette[parseInt(v, 16)]; b.setAttribute("aria-label", name); b.setAttribute("aria-pressed", v === color); return b; }));
    colors.setAttribute("role", "group"); colors.setAttribute("aria-label", "Kleur");
    const name = el("input", { type: "text", id: "milestone", maxLength: 60 }), list = el("ul", {}, ...p.history.map(h => { const b = button("Zet terug", () => { edit(q => restore(q, h.id)); paint(); say(`${h.name} staat terug. Je vorige versie blijft in de lijst.`); $("milestone").focus(); }); b.setAttribute("aria-label", `Zet ${h.name} terug`); return el("li", {}, el("span", { textContent: `${h.name} · ${time(h.at).replace(/^op /, "")}` }), b); }));
    draw(false);
    return [card(...field("Naam van je game", p.title, (q, v) => { q.title = v; }, { maxLength: LIMIT.title }, "input"), ...field("game.js", p.code["game.js"], (q, v) => { q.code["game.js"] = v; }, { className: "code", maxLength: LIMIT.code })),
      card(el("h2", { textContent: "Je held" }), c, colors), card(...field("Waarom past deze sprong bij jouw wereld?", p.reflections["mijn-sprong"] || "", (q, v) => { q.reflections["mijn-sprong"] = v; })),
      card(el("h2", { textContent: "Mijlpalen" }), el("label", { htmlFor: "milestone", textContent: "Naam van deze versie" }), name, button("Bewaar mijlpaal", () => { const text = name.value.trim() || `Versie ${work.project.history.length + 1}`; if (work.project.history.length >= LIMIT.items - 1) return say("Je hebt het grootste aantal mijlpalen bereikt."); edit(q => snapshot(q, text)); paint(); say(`Mijlpaal ${text} is toegevoegd.`); $("milestone").focus(); }), list)];
  }
  function tab(ws) { edit(p => { p.workspace = ws; }); say(""); paint(); $("tab-" + ws).focus(); }
  $("tabs").onclick = e => { const t = e.target.closest("[role=tab]"); if (t && t.dataset.ws !== work.project.workspace) tab(t.dataset.ws); };
  $("tabs").onkeydown = e => { const all = ["voorbeeld", "oefening", "mijn-game"], at = all.indexOf(work.project.workspace), to = { ArrowRight: (at + 1) % 3, ArrowLeft: (at + 2) % 3, Home: 0, End: 2 }[e.key]; if (to !== undefined) { e.preventDefault(); tab(all[to]); } };
  paintRecent();
})();
