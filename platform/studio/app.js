/* Start, projecten en bewaren. De opslag zelf staat in ../storage. */
(() => {
  "use strict";
  const { room, check } = globalThis.GikProject, { unpack, MAX } = globalThis.GikFile, { idbStore, session, adopt } = globalThis.GikStore, L = globalThis.GikLessons, W = globalThis.GikWorkspace;
  const $ = id => document.getElementById(id), store = idbStore(), el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
  const time = at => { const d = new Date(at), clock = `${d.getHours()}.${String(d.getMinutes()).padStart(2, "0")}`; return d.toDateString() === new Date().toDateString() ? `om ${clock}` : `op ${d.toLocaleDateString("nl-BE", { day: "numeric", month: "long" })} om ${clock}`; };
  const title = p => p.title.trim() || "Naamloze game", say = (text, tone = "") => { $("notice").className = "notice " + tone; $("notice").textContent = text; };
  const tabMemory = { get: () => { try { return sessionStorage.getItem("gik-open"); } catch { return null; } }, set: v => { try { v ? sessionStorage.setItem("gik-open", v) : sessionStorage.removeItem("gik-open"); } catch { /* enkel gemak na herladen */ } } };
  let work = null, copied = false, visit = 0, lesson = null;
  /* Een link uit de lessen (#les-springen): eerst kiest de leerling een project, dan opent de juiste vaardigheid. */
  const LES = globalThis.GikCurriculum.LESSONS, asked = () => LES.find(l => "#les-" + l.id === location.hash) || null, about = l => `Les ${LES.indexOf(l) + 1} van ${LES.length}: ${l.title}.`;

  function ask(head, text, choices) { return new Promise(done => { // geeft het gekozen nummer, of -1 bij Annuleer en Escape
    const d = $("ask"); let picked = -1; $("ask-title").textContent = head; $("ask-text").textContent = text;
    $("ask-actions").replaceChildren(el("button", { type: "button", textContent: "Annuleer", autofocus: true, onclick: () => d.close() }), ...choices.map((c, i) => el("button", { type: "button", textContent: c, className: i === choices.length - 1 ? "primary" : "", onclick: () => { picked = i; d.close(); } }))); d.onclose = () => { if (!d.open) done(picked); }; /* het sluiten van een vorig venster telt niet */ d.showModal();
  }); }
  globalThis.GikAsk = ask;
  /* Vraagt een naam voor een variabele. Geeft de naam zoals ze in de code staat, of null bij Annuleer. */
  globalThis.GikAskName = (head, start, others) => new Promise(done => {
    const d = $("name"), i = $("name-text"), check = () => globalThis.GikSkillLogic.varName(i.value, others), hint = () => { const r = check(); $("name-code").textContent = r.name && r.name !== i.value.trim() ? `In je code: ${r.name}` : ""; }; let made = null; $("name-title").textContent = head; i.value = start; const wrong = text => { $("name-error").textContent = text; text ? i.setAttribute("aria-invalid", "true") : i.removeAttribute("aria-invalid"); }; wrong(""); hint();
    i.oninput = () => { wrong(""); hint(); }; $("name-cancel").onclick = () => d.close(); $("name-form").onsubmit = e => { e.preventDefault(); const r = check(); if (r.fault) { wrong(r.fault); return i.focus(); } made = r.name; d.close(); }; d.onclose = () => { if (!d.open) done(made); }; d.showModal(); i.select();
  });

  /* ---------- Bewaren ---------- */
  function paintStatus(s) {
    const text = s.name === "failed" ? "Lokaal bewaren lukt niet. Download nu je project." : s.unsaved ? "Bezig met bewaren…" : `Lokaal bewaard ${time(s.at)}${s.newer ? " · Nieuwere wijzigingen op dit toestel" : ""}`; if ($("status").textContent !== text) $("status").textContent = text;
    $("top").classList.toggle("failed", s.name === "failed"); $("retry").hidden = s.name !== "failed"; $("project").textContent = title(work.project);
    if (s.copied && !copied) { copied = true; tabMemory.set(work.project.projectId); say("Dit project is ook in een ander venster gewijzigd. Je werk staat nu in een aparte kopie. De andere versie blijft bewaard."); }
  }
  addEventListener("beforeunload", e => { if (work?.status().unsaved) { work.flush(); e.preventDefault(); } });
  document.addEventListener("visibilitychange", () => { if (document.hidden && work?.status().unsaved) work.flush(); });
  async function download() {
    const { bytes, name } = await work.download(), url = URL.createObjectURL(new Blob([bytes], { type: "application/zip" })); el("a", { href: url, download: name }).click(); setTimeout(() => URL.revokeObjectURL(url), 60000); return `Download gestart: ${name}. Controleer of het bestand in je map staat.`;
  }

  /* ---------- Schermen ---------- */
  function screen(name, message = "", tone = "") { document.body.dataset.view = name; $("site").hidden = name === "studio"; $("top").hidden = name !== "studio"; $("start").hidden = name !== "start"; $("projects").hidden = name !== "projecten"; $("werkblad").hidden = name !== "studio"; $("to-start").hidden = name === "start"; $("to-projects").hidden = name !== "start"; document.querySelectorAll("#site .jump").forEach(b => { b.hidden = name !== "start"; }); say(message, tone); document.title = { start: "Games in de Klas", projecten: "Projecten · Games in de Klas", studio: "Game Studio · Games in de Klas" }[name]; const to = name === "projecten" && lesson ? "les-" + lesson.id : name; if (location.hash !== "#" + to) history.pushState(null, "", "#" + to); scrollTo(0, 0); }
  function enter(project, stored, message = "") { visit++; work?.close(); copied = false; work = session(store, project, { stored, onStatus: s => work && paintStatus(s) }); tabMemory.set(project.projectId); screen("studio", message, /niet bewaren/.test(message) ? "" : "info"); W.open(project, change => work.edit(change)); if (lesson) { const l = lesson, s = W.toLesson(l.skills); lesson = null; say(`${message ? message + " " : ""}${about(l)} Je bent bij vaardigheid ${s.nr} van ${globalThis.GikSkills.SKILLS.length}, ${s.name}.`, /niet bewaren/.test(message) ? "" : "info"); } paintStatus(work.status()); if (!stored) work.flush(); $("tab-" + project.workspace).focus(); }
  function drop() { visit++; W.close(); work?.close(); work = null; tabMemory.set(null); }
  async function showProjects(message = "", focus = true) { drop(); screen("projecten", message || (lesson ? `${about(lesson)} Start een nieuw project of ga verder met je project.` : ""), message ? "" : "info"); if (focus) $("projects").querySelector("h1").focus(); await paintRecent(); } // eerst focus: wie snel tabt, raakt zijn plaats niet kwijt
  function showStart() { lesson = null; drop(); screen("start"); $("start").querySelector("h1").focus(); }
  async function mayLeave() {
    const saved = await work.flush(), s = work.status(); if (saved && s.downloaded && !s.newer) return "";
    const pick = await ask(saved ? "Wil je je project meenemen?" : "Je laatste wijzigingen zijn niet bewaard", saved ? "Je werk is op dit toestel bewaard. Download je projectbestand als je op een andere computer verder wilt." : "Dit toestel kan je werk niet bewaren. Download eerst je project, of je bent je wijzigingen kwijt.", [saved ? "Ga verder zonder bestand" : "Vertrek zonder bewaren", "Download projectbestand"]);
    return pick === -1 ? null : pick === 1 ? download() : "";
  }
  let leaving = false;
  async function leave(to) { if (leaving) return; leaving = true; try { const m = await mayLeave(); if (m === null) { if (location.hash !== "#studio") history.pushState(null, "", "#studio"); return; } lesson = asked(); to === "start" ? showStart() : await showProjects(m); } finally { leaving = false; } }
  addEventListener("popstate", () => { const to = location.hash.slice(1); if (work) { if (to !== "studio") leave(to || "start"); } else if (lesson = asked()) showProjects(); else if (to === "projecten" || to === "studio") showProjects(); else showStart(); });

  /* ---------- Projecten ---------- */
  const skill = p => globalThis.GikSkills.of(p.exercise).name, place = p => p.workspace === "oefening" ? `${skill(p)} · Oefening: ${L.EXERCISES[p.exercise]?.name || p.exercise}` : p.workspace === "voorbeeld" ? `${skill(p)} · Voorbeeld` : "Mijn game";
  async function paintRecent() {
    const box = $("recent"), turn = visit; $("projects").classList.remove("empty"); let list; try { list = await store.list(); } catch { return box.replaceChildren(el("p", { className: "notice", textContent: "Deze browser kan niets op dit toestel bewaren. Je kunt wel werken. Download je project voor je de pagina sluit." })); }
    if (turn !== visit) return;
    $("projects").classList.toggle("empty", !list.length); $("new").classList.toggle("primary", !list.length); if (!list.length) return box.replaceChildren();
    box.replaceChildren(...list.map((p, i) => {
      const name = title(p), mini = el("canvas", { width: 160, height: 120 }); mini.setAttribute("aria-hidden", "true"); if (i < 12) store.get(p.projectId).then(q => q && !check(q).length && globalThis.GikArt.room(mini, room(q))).catch(() => {});
      const go = el("button", { type: "button", className: i ? "" : "primary", textContent: "Ga verder", onclick: () => openLocal(p.projectId) }), wipe = el("button", { type: "button", textContent: "Verwijder van dit toestel", onclick: () => remove(p) }); go.setAttribute("aria-label", `Ga verder met ${name}`); wipe.setAttribute("aria-label", `Verwijder ${name} van dit toestel`);
      return el("section", { className: "card mine" }, mini, el("div", { className: "text" }, el("h2", { textContent: name }), el("p", { textContent: place(p) }), el("p", { className: "muted", textContent: `Lokaal bewaard ${time(p.updatedAt)}` }), el("p", { className: "muted", textContent: p.exportedRevision === p.revision ? "Laatste versie gedownload." : "De laatste wijzigingen zitten nog niet in een projectbestand." })), el("div", { className: "actions" }, go, wipe));
    }));
  }
  async function openLocal(id, quiet) {
    try { const turn = visit, p = await store.get(id); if (turn !== visit) return; if (!p) return showProjects(quiet ? "" : "Dit project staat niet meer op dit toestel."); const errors = check(p); if (errors.length) return showProjects(`Dit project kan niet openen. ${errors[0]} Het blijft op dit toestel staan.`); enter(p, true); }
    catch { showProjects("Dit project kan nu niet openen. Laad de pagina opnieuw en probeer nog eens."); }
  }
  async function remove(p) {
    if (await ask(`${title(p)} verwijderen?`, p.exportedRevision === p.revision ? "De kopie op dit toestel verdwijnt en komt niet terug. Controleer eerst of je het gedownloade .gik-bestand hebt." : "Je laatste wijzigingen zitten nog niet in een projectbestand. Na het verwijderen ben je ze kwijt.", ["Verwijder"]) !== 0) return;
    let m = `${title(p)} staat niet meer op dit toestel.`, tone = "ok"; try { await store.remove(p.projectId); } catch { m = "Verwijderen lukt nu niet. Probeer opnieuw."; tone = ""; } say(m, tone); await paintRecent(true); $("projects").querySelector("h1").focus();
  }
  async function openFile(file) {
    if (file.size > MAX.file) return say("Dit projectbestand is te groot om te openen."); let bytes; try { bytes = new Uint8Array(await file.arrayBuffer()); } catch { return say("Dit bestand kan niet gelezen worden. Kies het opnieuw."); }
    const r = await unpack(bytes); if (!r.ok) return say(r.message); const extra = r.ignored.length ? ` Onbekende onderdelen zijn overgeslagen: ${r.ignored.slice(0, 3).join(", ")}.` : "";
    try { const { action, project } = await adopt(store, r.project); enter(project, true, { new: "Je project is geopend en staat nu ook op dit toestel.", same: "Dit project stond al op dit toestel. Je kunt verderwerken.", updated: "Je project is bijgewerkt met de nieuwere versie uit het bestand.", copy: "Op dit toestel staat een andere versie van dit project. Je bestand is geopend als aparte kopie. Beide versies blijven bestaan." }[action] + extra); }
    catch { enter(r.project, false, "Je project is geopend, maar dit toestel kan het niet bewaren. Download het voor je stopt." + extra); }
  }
  $("begin").onclick = $("to-projects").onclick = () => { lesson = null; showProjects(); }; $("to-start").onclick = showStart; document.querySelectorAll("#site .jump").forEach(b => { b.onclick = () => { $(b.dataset.to).scrollIntoView(); $(b.dataset.to).querySelector("h2").focus({ preventScroll: true }); }; });
  $("new").onclick = () => enter(globalThis.GikSkills.fresh(), false);
  for (const g of globalThis.GikVoorbeelden.GAMES) { const mini = el("canvas", { width: 160, height: 120 }), b = el("button", { type: "button", textContent: "Open een kopie", onclick: () => enter(globalThis.GikVoorbeelden.open(g.id), false, `Dit is jouw kopie van ${g.title}. Speel ze, lees de code en verander wat je wilt.`) }); mini.setAttribute("aria-hidden", "true"); b.setAttribute("aria-label", `Open een kopie van ${g.title}`); globalThis.GikArt.room(mini, g.cover()); $("examples").append(el("div", { className: "example" }, mini, el("div", {}, el("h3", { textContent: g.title }), el("p", { textContent: g.text }), b))); }
  $("open").onclick = () => $("file").click(); $("file").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (f) await openFile(f); };
  $("retry").onclick = async () => { if (await work.flush()) say("Bewaren lukt weer.", "ok"); }; $("download").onclick = async () => say(await download()); $("export").onclick = () => globalThis.GikExportDialog.open($("export-dialog"), work.project, { privateFile: download, goTo: W.goTo }); $("leave").onclick = () => leave("projecten");

  // Na herladen opent hetzelfde tabblad opnieuw het project waaraan je werkte.
  const again = tabMemory.get(); if (again && location.hash === "#studio") openLocal(again, true); else if (lesson = asked()) showProjects(); else if (/^#(projecten|studio)$/.test(location.hash)) showProjects("", false); else { document.body.dataset.view = "start"; $("to-start").hidden = true; }
})();
