/* Toont de lessenreeks uit data.js. */
(() => {
  "use strict";
  const { GOALS, LESSONS } = globalThis.GikCurriculum, $ = id => document.getElementById(id), el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.flat().filter(Boolean)); return n; };
  const list = (tag, items) => el(tag, {}, items.map(t => el("li", { textContent: t })));
  const words = ([look, , ...kids]) => globalThis.GikBlocks.words(look) + (kids.length ? ": " + kids.map(words).join(", ") : "");
  function side(title, s) { const pre = s.code && el("pre", { tabIndex: 0, textContent: s.code.split("\n").map(l => l.replace(/^ {4}/, m => s.code.startsWith("    ") ? "" : m)).join("\n") }); if (pre) pre.setAttribute("aria-label", `Code in ${title}`); const box = s.blokken && el("div", { className: "blocks", tabIndex: 0 }, globalThis.GikBlocks.picture(s.blokken, "#007C8C")); if (box) { box.setAttribute("role", "img"); box.setAttribute("aria-label", `Blokken: ${words(s.blokken)}`); } return el("section", { className: "x-card" }, el("h4", { textContent: title }), s.note && el("p", { textContent: s.note }), box, pre); }
  $("toc").append(el("ol", {}, LESSONS.map(l => el("li", {}, el("a", { href: "#" + l.id, textContent: l.title })))));
  $("lessen").append(...LESSONS.map((l, i) => { const s = el("article", { id: l.id, className: "card lesson" }, el("p", { className: "step", textContent: `Les ${i + 1} · ${l.goals.map(g => GOALS[g].name).join(" en ")}` }), el("h2", { textContent: l.title }), el("p", { textContent: l.aim }), el("p", { className: "muted", textContent: `In de Studio: ${l.place}` }), el("p", {}, el("a", { className: "go", href: "../studio/index.html#les-" + l.id, textContent: `Open les ${i + 1} in de Studio` })),
    el("h3", { textContent: "Van MakeCode naar de Studio" }), el("div", { className: "x-two" }, side(l.id === "springen" || l.makecode.code ? "MakeCode · Super Marcus" : "MakeCode", l.makecode), side("Game Studio", l.hier)), list("ul", l.differs),
    el("h3", { textContent: "Wat je doet" }), list("ol", l.steps), el("p", {}, el("strong", { textContent: "Dit toon je: " }), l.show), el("details", {}, el("summary", { textContent: "Voor de leerkracht" }), list("ul", l.teacher), el("p", { textContent: `Vraag om door te vragen: ${l.goals.map(g => GOALS[g].ask).join(" ")}` }))); return s; }));
  $("doelenlijst").append(...Object.values(GOALS).flatMap(g => [el("dt", { textContent: g.name }), el("dd", {}, g.text, el("br"), el("span", { className: "muted", textContent: `Bewijs: ${g.proof}` }))]));
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
