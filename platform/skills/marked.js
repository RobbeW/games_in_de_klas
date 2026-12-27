/* Code waarin enkel de gemarkeerde plaatsen te wijzigen zijn. De rest ligt vast, dus een haakje kan niet verdwijnen. */
(function (root) {
  "use strict";
  const K = root.GikSkillLogic, el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
  function mount(box, { onChange }) {
    let part = null, values = [], note = null;
    const width = (i, least = i.dataset.least || 4) => { i.style.width = `calc(${Math.max(least, i.value.length + 1)}ch + 22px)`; }, rows = () => [...box.querySelectorAll(".v-row")];
    function show(next, text) {
      part = next; values = K.read(part.template, text); if (!values) return false; const lines = [[]];
      for (const p of K.pieces(part.template)) { if (typeof p !== "number") { p.split("\n").forEach((t, i) => { if (i) lines.push([]); if (t) lines.at(-1).push(t); }); continue; }
        const f = part.fields[p], i = el("input", { type: "text", value: values[p], autocomplete: "off", spellcheck: false, maxLength: 80 }); i.setAttribute("autocapitalize", "off"); i.setAttribute("aria-label", `${f.label}, regel ${lines.length}`); i.setAttribute("aria-describedby", "v-note"); if (f.kind === "regel") i.dataset.least = 18; /* plaats voor een volledige regel */ width(i); i.oninput = () => { values[p] = i.value; width(i); say(""); onChange(K.fill(part.template, values)); }; lines.at(-1).push(i); }
      if (!lines.at(-1).length) lines.pop(); note = el("p", { id: "v-note", className: "s-note" }); note.setAttribute("role", "status");
      const code = el("div", { className: "v-code" }, ...lines.map((l, n) => el("div", { className: "v-row" + (l.some(x => typeof x !== "string") ? " v-open" : "") }, (g => { g.setAttribute("aria-hidden", "true"); return g; })(el("span", { className: "v-nr", textContent: n + 1 })), el("code", {}, ...l)))); code.setAttribute("role", "group"); code.setAttribute("aria-label", "Code met vakken"); code.tabIndex = 0;
      box.replaceChildren(el("p", { className: "v-help", textContent: part.fields.length === 1 ? "Je kunt enkel het gemarkeerde vak aanpassen." : "Je kunt enkel de gemarkeerde vakken aanpassen." }), code, note); return true;
    }
    function say(text, line) { if (!note) return; rows().forEach((r, i) => r.classList.toggle("v-bad", i + 1 === line)); note.textContent = text ? (line ? `Regel ${line}: ` : "") + text : ""; }
    return { show, note: say, get values() { return values; }, focus(line) { const i = (line && rows()[line - 1]?.querySelector("input")) || box.querySelector("input"); i?.focus(); i?.select(); } };
  }
  root.GikMarked = { mount };
})(globalThis);
