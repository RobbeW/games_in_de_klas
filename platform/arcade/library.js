/* De klasarcade: covers, zoeken, details, versies en spelen. Code van leerlingen draait enkel in GikPreview.
   Titels en teksten komen altijd via textContent op het scherm. */
(function (root) {
  "use strict";
  const R = root.GikRelease, el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.flat().filter(Boolean)); return n; }, plain = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  let waiting = null; const receive = r => { const w = waiting; waiting = null; w?.(r); };
  /* Elke uitgave staat in een eigen bestand en wordt pas geladen als je speelt. */
  function fetchRelease(src) { return new Promise((ok, no) => { const s = el("script", { src: src + "?" + Date.now() }), end = (f, v) => { clearTimeout(timer); s.remove(); if (waiting === take) waiting = null; f(v); }, take = r => end(ok, r), timer = setTimeout(() => end(no, "traag"), 8000); waiting = take; s.onerror = () => end(no, "weg"); s.onload = () => setTimeout(() => end(no, "leeg")); document.head.append(s); }); }

  function cover(edition) {
    const box = el("span", { className: "cover" }), name = () => { box.replaceChildren(el("span", { className: "cover-name", textContent: edition.title })); box.setAttribute("aria-hidden", "true"); };
    if (typeof edition.cover === "string" && /^(?!.*\.\.)[\w-][\w./-]*\.(png|jpg|webp)$/.test(edition.cover)) { const i = el("img", { src: edition.cover, alt: "", loading: "lazy" }); i.onerror = name; box.append(i); return box; }
    try { if (edition.cover && typeof edition.cover === "object" && !root.PortableRoom.check(edition.cover).length) { const c = el("canvas"); c.setAttribute("aria-hidden", "true"); root.GikScene.room(c, edition.cover); box.append(c); return box; } } catch { /* dan de titel */ }
    name(); return box;
  }

  function mount(box, source) {
    const data = R.read(source), games = data.games; let picked = null, edition = {}, view = null, turn = 0, scroll = 0, cards = [];
    const now = g => g.editions.find(e => e.id === edition[g.id]) || g.editions[0], count = n => `${n} ${n === 1 ? "game" : "games"}`;
    const search = el("input", { type: "search", id: "zoek", placeholder: "Zoek op titel of maker", autocomplete: "off" }), result = el("p", { className: "found" }), grid = el("ul", { className: "grid" }), detail = el("section", { className: "detail" }), empty = el("div", { className: "empty", hidden: true });
    result.setAttribute("role", "status"); detail.setAttribute("aria-label", "Over deze game"); grid.setAttribute("aria-label", "Games");
    const heading = el("h1", { textContent: data.name || "Klasarcade", tabIndex: -1 }), library = el("div", { className: "library" },
      el("div", { className: "shelf-head" }, el("div", {}, heading, result), games.length > 0 && el("div", { className: "search" }, el("label", { htmlFor: "zoek", textContent: "Zoek een game" }), search)),
      data.skipped > 0 && el("p", { className: "warn", textContent: `${data.skipped === 1 ? "Eén game kan" : `${data.skipped} games kunnen`} niet getoond worden. De andere games werken gewoon.` }),
      el("div", { className: "shelf" }, grid, detail), empty, games.length > 0 && el("p", { className: "keys", textContent: "Pijltjes: kiezen · Enter: spelen · Esc: terug" })), player = el("div", { className: "player", hidden: true });
    box.replaceChildren(library, player);

    const wideEnough = matchMedia("(min-width: 1024px)"), columns = () => { const top = cards.find(c => !c.item.hidden)?.item.offsetTop; return Math.max(1, cards.filter(c => !c.item.hidden && c.item.offsetTop === top).length); }, shown = () => cards.filter(c => !c.item.hidden);
    /* Op een klein scherm staan de details onder de rij van de gekozen game. */
    function place() { const list = shown(), at = list.findIndex(c => c.game === picked); if (wideEnough.matches || at < 0) { detail.style.order = ""; if (detail.parentNode === grid || detail.parentNode?.parentNode === grid) { slot.remove(); library.querySelector(".shelf").append(detail); } return; } slot.remove(); const n = columns(), last = list[Math.min(list.length - 1, at - at % n + n - 1)]; slot.append(detail); last.item.after(slot); }
    const slot = el("li", { className: "slot" });
    function paintDetail() {
      const g = picked, hold = detail.contains(document.activeElement) && document.activeElement.dataset.edition; detail.hidden = !g; if (!g) return detail.replaceChildren(); const e = now(g), can = e.src !== null;
      const versions = g.editions.length > 1 && el("div", { className: "versions" }, g.editions.map(x => { const b = el("button", { type: "button", textContent: x.label, onclick: () => { edition[g.id] = x.id; paintDetail(); repaint(g); } }); b.dataset.edition = x.id; b.setAttribute("aria-pressed", x === e); return b; })); if (versions) { versions.setAttribute("role", "group"); versions.setAttribute("aria-label", "Kies een versie"); }
      detail.replaceChildren(...[wideEnough.matches && cover(e), el("h2", { textContent: e.title }), e.maker && el("p", { className: "maker", textContent: `Gemaakt door ${e.maker}` }), e.premise && el("p", { textContent: e.premise }), e.coverAi === true && el("p", { className: "maker", textContent: "Beeld op de hoes gemaakt met AI" }), versions, el("dl", { className: "controls" }, e.controls.map(([k, d]) => el("div", {}, el("dt", {}, el("kbd", { textContent: k })), el("dd", { textContent: d })))),
        can ? el("button", { type: "button", className: "play", textContent: "Speel", onclick: () => play(g) }) : el("p", { className: "warn", textContent: "Nog niet speelbaar. Vraag je leerkracht wanneer deze game klaar is." })].filter(Boolean));
      if (hold) detail.querySelector(`[data-edition="${hold}"]`)?.focus();
    }
    function choose(g, focus) { picked = g; for (const c of cards) { const on = c.game === g; c.button.setAttribute("aria-pressed", on); c.button.tabIndex = on ? 0 : -1; if (on && focus) c.button.focus(); } paintDetail(); place(); }
    function face(g) { const e = now(g); return [cover(e), el("span", { className: "name", textContent: e.title }), el("span", { className: "by", textContent: e.maker || "" })]; }
    function repaint(g) { cards.find(c => c.game === g).button.replaceChildren(...face(g)); }
    cards = games.map(game => {
      const button = el("button", { type: "button", className: "game", onclick: () => choose(game, true) }, face(game)), item = el("li", {}, button); button.dataset.game = game.id;
      button.addEventListener("keydown", e => {
        if (e.key === "Enter") { e.preventDefault(); if (!e.repeat) { choose(game); if (now(game).src !== null) play(game); } return; }
        const list = shown(), i = list.findIndex(c => c.game === game), n = columns(), to = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + n, ArrowUp: i - n, Home: 0, End: list.length - 1 }[e.key]; if (to === undefined) return; e.preventDefault(); if (list[to]) choose(list[to].game, true); else if (e.key === "ArrowDown" && Math.floor(i / n) < Math.floor((list.length - 1) / n)) choose(list.at(-1).game, true);
      });
      return { game, button, item };
    });
    grid.append(...cards.map(c => c.item));
    function filter() {
      const q = plain(search.value.trim()); for (const c of cards) c.item.hidden = !!q && ![...c.game.alias, c.game.id.replace(/[_-]/g, " "), ...c.game.editions.flatMap(e => [e.title, e.maker])].some(t => plain(t).includes(q));
      const list = shown(); result.textContent = q ? `${count(list.length)} gevonden` : count(games.length); library.querySelector(".shelf").hidden = !list.length; empty.hidden = !!list.length;
      if (!list.length) empty.replaceChildren(...(games.length ? [el("h2", { textContent: "Geen game gevonden" }), el("p", { textContent: `Er is geen titel of maker met “${search.value.trim()}”.` }), el("button", { type: "button", textContent: "Toon alle games", onclick: () => { search.value = ""; filter(); search.focus(); } })]
        : data.ok ? [el("h2", { textContent: "Nog geen games" }), el("p", { textContent: "Je leerkracht zet hier games klaar. Kom later terug." })] : [el("h2", { textContent: "De klasarcade kan niet openen" }), el("p", { textContent: "De lijst met games ontbreekt of is beschadigd. Hou alle bestanden van de map samen en probeer opnieuw." }), el("button", { type: "button", textContent: "Probeer opnieuw", onclick: () => location.reload() })]));
      if (list.length) choose(list.some(c => c.game === picked) ? picked : list[0].game);
    }
    search.addEventListener("input", filter); search.addEventListener("keydown", e => { if (e.key === "Escape" && search.value) { e.preventDefault(); search.value = ""; filter(); } });
    addEventListener("resize", () => { if (picked && !library.hidden) { place(); } }); wideEnough.addEventListener("change", () => { if (picked) { paintDetail(); place(); } });

    /* ---------- Spelen ---------- */
    function stop() { turn++; view?.stop(); view = null; }
    function back() { if (player.hidden) return; stop(); if (document.fullscreenElement) document.exitFullscreen(); player.hidden = true; player.replaceChildren(); library.hidden = false; document.body.classList.remove("playing"); place(); scrollTo(0, scroll); cards.find(c => c.game === picked)?.button.focus({ preventScroll: true }); }
    async function play(g) {
      if (player.hidden) scroll = scrollY; stop(); const mine = turn, e = now(g), stage = el("div", { className: "stage" }), status = el("p", { className: "state" }), again = el("button", { type: "button", textContent: "Probeer opnieuw", hidden: true, onclick: () => play(g) }), full = el("button", { type: "button", textContent: "Volledig scherm", onclick: () => document.fullscreenElement ? document.exitFullscreen() : player.requestFullscreen?.().catch(() => { status.textContent = "Volledig scherm werkt hier niet."; }) }); status.setAttribute("role", "status");
      const exit = el("button", { type: "button", className: "exit", textContent: "Terug naar de klasarcade", onclick: back }); player.replaceChildren(el("div", { className: "player-bar" }, exit, el("h1", { textContent: g.editions.length > 1 ? `${e.title} · ${e.label}` : e.title }), el("div", { className: "actions" }, again, full)), status, stage, el("dl", { className: "controls" }, e.controls.map(([k, d]) => el("div", {}, el("dt", {}, el("kbd", { textContent: k })), el("dd", { textContent: d })))));
      library.hidden = true; player.hidden = false; document.body.classList.add("playing"); scrollTo(0, 0); exit.focus(); status.textContent = "De game wordt geladen…";
      const fail = text => { if (mine !== turn) return; stop(); stage.replaceChildren(); status.textContent = text; again.hidden = false; again.focus(); };
      if (e.kind === "page") { const f = el("iframe", { title: e.title, src: e.src }); f.setAttribute("sandbox", "allow-scripts"); f.referrerPolicy = "no-referrer"; const hear = m => { if (m.source === f.contentWindow && m.data === "arcade:return") back(); }; addEventListener("message", hear); f.onload = () => { if (mine === turn) status.textContent = ""; }; stage.append(f); view = { stop() { removeEventListener("message", hear); f.contentWindow?.postMessage("dispose", "*"); f.remove(); } }; return; }
      let r; try { r = await fetchRelease(e.src); } catch { return fail("Deze game kan nu niet laden. Het bestand ontbreekt of is beschadigd. De andere games werken gewoon."); } if (mine !== turn) return;
      // Eerst nakijken, dan pas uitvoeren. Een geweigerde uitgave start nooit.
      if (R.check(r).length || r.id !== g.id || r.edition !== e.id || r.title !== e.title) return fail("Deze game is niet in orde en is niet gestart. Vraag je leerkracht om ze opnieuw klaar te zetten.");
      view = root.GikPreview.mount(stage, { room: r.room, code: r.code, onStatus: s => { if (mine !== turn) return; if (s.state === "ready") status.textContent = ""; else if (s.state === "error" || s.state === "stuck") fail("Deze game stopte door een fout in de code. De andere games werken gewoon."); } }); stage.querySelector("iframe").title = e.title;
    }
    addEventListener("keydown", e => { if (e.key === "Escape" && !player.hidden && !document.fullscreenElement) back(); });
    filter(); return { back, games };
  }
  root.GikArcade = { mount, receive };
})(globalThis);
