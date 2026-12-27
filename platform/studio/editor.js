/* Tekstbewerking met eigen geschiedenis per bestand. Zo werkt Ongedaan maken ook na een blok, kopie of herstart. Kent geen opslag. */
(function (root) {
  "use strict";
  const GROUP = 700, MAX = 200;
  /* Berekent waar een blok komt. Een blok krijgt een eigen regel met de juiste inspringing. */
  function place(text, from, to, card) {
    let code = card.code, start = from, end = to, before = "", after = "";
    if (card.block) {
      const top = text.lastIndexOf("\n", from - 1) + 1, stop = (text.indexOf("\n", to) + 1 || text.length + 1) - 1, line = text.slice(top, stop); let indent = /^[ \t]*/.exec(line)[0];
      if (from === to) {
        if (line.trim()) { if (/[{(]\s*$/.test(line)) indent += "  "; start = end = stop; before = "\n" + indent; } else { start = top; end = stop; before = indent; if (!indent && top > 1) { const prev = text.slice(text.lastIndexOf("\n", top - 2) + 1, top - 1); indent = /^[ \t]*/.exec(prev)[0]; if (/[{(]\s*$/.test(prev)) indent += "  "; before = indent; } }
      } else indent = /^[ \t]*/.exec(text.slice(top, from))[0];
      code = code.replace(/\n/g, "\n" + indent);
    }
    const all = before + code + after, open = all.indexOf("«"), caret = all.indexOf("|"), clean = all.replace(/[«»|]/g, "");
    const a = open >= 0 ? open : caret >= 0 ? caret : clean.length, b = open >= 0 ? all.indexOf("»") - 1 : a;
    return { text: text.slice(0, start) + clean + text.slice(end), from: start + a, to: start + b };
  }
  function create(area, { onChange, onHistory }) {
    const stacks = new Map(); let key = "", kind = "", at = 0, sel = [0, 0];
    const stack = () => stacks.get(key), now = () => ({ text: area.value, from: area.selectionStart, to: area.selectionEnd }), tell = () => onHistory({ undo: !!stack()?.past.length, redo: !!stack()?.next.length });
    const keep = entry => { const s = stack(); s.past.push(entry); if (s.past.length > MAX) s.past.shift(); s.next = []; };
    const show = e => { area.value = e.text; area.setSelectionRange(e.from, e.to); sel = [e.from, e.to]; stack().text = e.text; };
    function open(id, text) { key = id; if (!stacks.has(id) || stacks.get(id).text !== text) stacks.set(id, { past: [], next: [], text }); if (area.value !== text) area.value = text; area.setSelectionRange(0, 0); sel = [0, 0]; kind = ""; tell(); }
    function replace(text, from = 0, to = from) { const s = stack(); if (s.text === text) return; keep({ ...now(), text: s.text }); show({ text, from, to }); kind = ""; onChange(text); tell(); }
    function step(a, b) { const s = stack(), e = s[a].pop(); if (!e) return; s[b].push(now()); show(e); kind = ""; onChange(e.text); tell(); }
    const undo = () => step("past", "next"), redo = () => step("next", "past");
    area.addEventListener("beforeinput", e => { if (e.inputType === "historyUndo") { e.preventDefault(); undo(); } else if (e.inputType === "historyRedo") { e.preventDefault(); redo(); } else sel = [area.selectionStart, area.selectionEnd]; });
    area.addEventListener("input", e => { // typen in één ruk telt als één stap
      const s = stack(), type = e.inputType || "anders", t = Date.now(), joined = type === kind && /^(insertText|deleteContentBackward|deleteContentForward)$/.test(type) && t - at < GROUP; 
      if (!joined) keep({ text: s.text, from: sel[0], to: sel[1] }); else s.next = []; kind = type; at = t; s.text = area.value; onChange(area.value); tell();
    });
    area.addEventListener("keydown", e => {
      if (area.readOnly || e.isComposing) return; const cmd = (e.ctrlKey || e.metaKey) && !e.altKey, k = e.key.toLowerCase();
      if (cmd && k === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); } else if (cmd && k === "y") { e.preventDefault(); redo(); }
      else if (e.key === "Enter" && !cmd && !e.shiftKey && !e.altKey) { const { text, from, to } = now(), indent = /^[ \t]*/.exec(text.slice(text.lastIndexOf("\n", from - 1) + 1, from))[0]; if (!indent) return; e.preventDefault(); replace(text.slice(0, from) + "\n" + indent + text.slice(to), from + 1 + indent.length); }
    });
    return { open, replace, undo, redo, insert(card) { const { text, from, to } = now(), r = place(text, from, to, card); replace(r.text, r.from, r.to); }, forget() { stacks.clear(); } };
  }
  root.GikEditor = { create, place };
})(globalThis);
