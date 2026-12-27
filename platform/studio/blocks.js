/* Blokken in de stijl van MakeCode en Blockly in de Klas (zelos): lijst met categorieën, paneel en blokken met inkepingen.
   Een blok zet echte code bij de cursor. De tekstcode blijft altijd de bron. */
(function (root) {
  "use strict";
  const FONT = "600 15px Roboto, 'Segoe UI', system-ui, sans-serif", NS = "http://www.w3.org/2000/svg", ruler = document.createElement("canvas").getContext("2d");
  const wide = t => { ruler.font = FONT; return Math.ceil(ruler.measureText(t).width); }, svg = (tag, attrs, text) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (text) n.textContent = text; return n; };
  const dark = hex => "#" + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * .75).toString(16).padStart(2, "0")).join("");
  const IN = "c2,0 3,1 4,2 l4,4 c1,1 2,2 4,2 h12 c2,0 3,-1 4,-2 l4,-4 c1,-1 2,-2 4,-2", OUT = "c-2,0 -3,1 -4,2 l-4,4 c-1,1 -2,2 -4,2 h-12 c-2,0 -3,-1 -4,-2 l-4,-4 c-1,-1 -2,-2 -4,-2", H = 48, VAR = "#d63550";
  const hexagon = (x, y, w, h) => `M${x + h / 2},${y} H${x + w - h / 2} L${x + w},${y + h / 2} L${x + w - h / 2},${y + h} H${x + h / 2} L${x},${y + h / 2} z`;
  function outline(kind, w, body = 26) {
    if (kind === "voorwaarde") return hexagon(0, 0, w, 40); if (kind === "waarde") return `M15,0 H${w - 15} a15,15 0 0 1 0,30 H15 a15,15 0 0 1 0,-30 z`;
    const top = kind === "start" ? `M0,14 a14,14 0 0 1 14,-14 H${w - 14} a14,14 0 0 1 14,14` : `M0,4 a4,4 0 0 1 4,-4 H12 ${IN} H${w - 4} a4,4 0 0 1 4,4`, end = h => `V${h - 4} a4,4 0 0 1 -4,4 ${kind === "start" ? "" : `H48 ${OUT} `}H4 a4,4 0 0 1 -4,-4 z`;
    const mouth = y => `V${y - 4} a4,4 0 0 1 -4,4 H64 ${OUT} H20 a4,4 0 0 0 -4,4 v${body - 8} a4,4 0 0 0 4,4 H${w - 4} a4,4 0 0 1 4,4`;
    return kind === "stapel" ? `${top} ${end(H)}` : kind === "anders" ? `${top} ${mouth(H)} ${mouth(H + body + 36)} ${end(H + 2 * body + 60)}` : kind === "andersals" ? `${top} ${mouth(H)} ${mouth(H + body + 44)} ${mouth(H + 2 * body + 80)} ${end(H + 3 * body + 104)}` : `${top} ${mouth(H)} ${end(H + body + 24)}`;
  }
  const words = look => look.slice(1).map(p => Array.isArray(p) ? p[1] : p).join(" ");
  function draw(look, fill, inner) {
    const [kind, ...parts] = look, mid = kind === "waarde" ? 15 : kind === "voorwaarde" ? 20 : H / 2 + (kind === "start" ? 0 : 1), items = []; let x = kind === "voorwaarde" ? 24 : 12;
    for (const p of parts) {
      if (typeof p === "string") { items.push(svg("text", { x, y: mid, fill: "#FFF" }, p)); x += wide(p) + 8; continue; }
      const [soort, t, own] = p, sort = p[4] === "variabele" ? "var" : soort === "lijst" ? "keuze" : soort, w = wide(t) + (sort === "voorwaarde" ? 40 : 24);
      items.push(sort === "voorwaarde" ? svg("path", { d: hexagon(x, mid - 16, w, 32), fill: own || (t.trim() ? inner : dark(fill)), stroke: t.trim() ? dark(own || inner) : "#FFF" }) : svg("rect", { x, y: mid - 15, width: w, height: 30, rx: sort === "keuze" ? 4 : 15, fill: sort === "keuze" ? dark(fill) : sort === "var" ? VAR : "#FFF", stroke: dark(sort === "var" ? VAR : fill) }));
      items.push(svg("text", { x: x + w / 2, y: mid, "text-anchor": "middle", fill: sort === "waarde" ? "#160033" : "#FFF" }, t)); x += w + 8;
    }
    const w = Math.max(x + (kind === "voorwaarde" ? 16 : 4), kind === "andersals" ? wide("anders als") + wide("dan") + 96 : kind === "waarde" ? 0 : 120), h = kind === "waarde" ? 30 : kind === "voorwaarde" ? 40 : kind === "stapel" ? H + 8 : kind === "anders" ? H + 112 + 8 : kind === "andersals" ? H + 182 + 8 : H + 50 + (kind === "start" ? 0 : 8), s = svg("svg", { width: w + 2, height: h + 2, viewBox: `-1 -1 ${w + 2} ${h + 2}`, "aria-hidden": "true" });
    if (kind === "andersals") { const m = H + 26 + 22, sx = 12 + wide("anders als") + 8; items.push(svg("text", { x: 12, y: m, fill: "#FFF" }, "anders als"), svg("path", { d: hexagon(sx, m - 16, 56, 32), fill: dark(fill), stroke: "#FFF" }), svg("text", { x: sx + 64, y: m, fill: "#FFF" }, "dan"), svg("text", { x: 12, y: H + 52 + 44 + 18, fill: "#FFF" }, "anders")); }
    if (kind === "anders") items.push(svg("text", { x: 12, y: H + 26 + 18, fill: "#FFF" }, "anders"));
    s.style.cssText = `font:${FONT};dominant-baseline:central`; s.append(svg("path", { d: outline(kind, w), fill, stroke: dark(fill) }), ...items); return s;
  }
  /* Geneste blokken als plaatje, voor lessen. Een blok is [look, kleur, ...blokken erin]. */
  function picture([look, fill, ...kids], inner) {
    const base = draw(look, fill, inner); if (!kids.length) return base; const parts = kids.map(k => picture(k, inner)); let y = H, wide = +base.getAttribute("width") - 2;
    const rows = parts.map(k => { const g = svg("g", { transform: `translate(16 ${y})` }), h = +k.getAttribute("height") - 2; y += h - 8; wide = Math.max(wide, 16 + +k.getAttribute("width") - 2); g.append(...k.childNodes); return g; }), body = y - H;
    base.firstChild.setAttribute("d", outline(look[0], +base.getAttribute("width") - 2, body)); base.append(...rows); const h = H + body + 24 + (look[0] === "start" ? 0 : 8); base.setAttribute("width", wide + 2); base.setAttribute("height", h + 2); base.setAttribute("viewBox", `-1 -1 ${wide + 2} ${h + 2}`); return base;
  }
  function mount(toolbox, flyout, { onPick }) {
    let open = null, cards = [], colors = {};
    const tabs = () => [...toolbox.children], close = focus => { const old = open; open = null; flyout.hidden = true; flyout.classList.remove("away"); tabs().forEach(b => b.setAttribute("aria-expanded", "false")); if (focus && old) tabs().find(b => b.textContent === old)?.focus(); };
    function block(card) {
      if (card.run) { const b = document.createElement("button"); b.type = "button"; b.className = "maak"; b.textContent = card.name; b.onclick = card.run; return b; }
      const plain = card.code.replace(/[«»|]/g, ""), b = document.createElement("button"), c = document.createElement("code"); b.type = "button"; b.className = "block"; b.draggable = true; b.dataset.card = card.id; b.setAttribute("aria-label", words(card.look)); c.textContent = plain; b.append(draw(card.look, card.look[0] === "waarde" ? VAR : colors[card.cat].fill, (colors["Scène"] || colors[card.cat]).fill), c);
      b.onclick = () => { close(); onPick(card); };
      b.ondragstart = e => { root.GikBlocks.dragged = card.id; e.dataTransfer.setData("text/plain", plain); e.dataTransfer.effectAllowed = "copy"; e.dataTransfer.setDragImage(b.firstChild, 20, 20); setTimeout(() => flyout.classList.add("away")); }; b.ondragend = () => { root.GikBlocks.dragged = null; close(); }; return b;
    }
    function toggle(name) { if (open === name) return close(); close(); open = name; tabs().find(b => b.textContent === name).setAttribute("aria-expanded", "true"); flyout.setAttribute("aria-label", "Blokken: " + name); flyout.replaceChildren(...cards.filter(c => c.cat === name).map(block)); flyout.hidden = false; flyout.scrollTop = 0; }
    toolbox.addEventListener("keydown", e => { const all = tabs(), i = all.indexOf(document.activeElement); if (i < 0) return; if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); all[(i + (e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length].focus(); } else if (e.key === "ArrowRight") { e.preventDefault(); if (open !== all[i].textContent) toggle(all[i].textContent); flyout.querySelector("button")?.focus(); } });
    flyout.addEventListener("keydown", e => { const all = [...flyout.children], i = all.indexOf(document.activeElement); if (e.key === "ArrowLeft") { e.preventDefault(); close(true); } else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); all[(i + (e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length].focus(); } });
    addEventListener("keydown", e => { if (e.key === "Escape" && open) close(toolbox.contains(document.activeElement) || flyout.contains(document.activeElement)); });
    addEventListener("pointerdown", e => { if (open && !toolbox.contains(e.target) && !flyout.contains(e.target)) close(); });
    return { open(name) { if (open !== name) toggle(name); flyout.querySelector("button")?.focus(); }, show(list, categories) { cards = list; colors = categories; close(); toolbox.hidden = !list.length; toolbox.replaceChildren(...Object.keys(colors).filter(name => list.some(c => c.cat === name)).map(name => { const b = document.createElement("button"); b.type = "button"; b.textContent = name; b.dataset.cat = name; b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", flyout.id); b.style.setProperty("--stripe", colors[name].stripe); b.style.setProperty("--fill", colors[name].fill); b.onclick = () => toggle(name); return b; })); } };
  }
  root.GikBlocks = { mount, picture, words, dragged: null };
})(globalThis);
