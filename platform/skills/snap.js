/* Werkblad met blokken die aan elkaar klikken, zoals in MakeCode. Slepen, klikken en toetsenbord kunnen alles.
   Kent geen opslag: elke wijziging gaat als tekst naar onChange. */
(function (root) {
  "use strict";
  const K = root.GikSkillLogic, { TYPES, conds, bodies } = K, NS = "http://www.w3.org/2000/svg", FONT = "600 15px Roboto, 'Segoe UI', system-ui, sans-serif", ruler = document.createElement("canvas").getContext("2d");
  const wide = t => { ruler.font = FONT; return Math.ceil(ruler.measureText(t).width); }, svg = (tag, attrs, text) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (text) n.textContent = text; return n; };
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; }, dark = hex => "#" + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * .75).toString(16).padStart(2, "0")).join("");
  const IN = "c2,0 3,1 4,2 l4,4 c1,1 2,2 4,2 h12 c2,0 3,-1 4,-2 l4,-4 c1,-1 2,-2 4,-2", OUT = "c-2,0 -3,1 -4,2 l-4,4 c-1,1 -2,2 -4,2 h-12 c-2,0 -3,-1 -4,-2 l-4,-4 c-1,-1 -2,-2 -4,-2", ROW = 48, TALL = 56, FOOT = 24, ELSE = 36, EMPTY = 28, SIX = 44, GREY = "#625B70", NEAR = 56, VAR = "#d63550";
  const six = (x, y, w, h) => `M${x + h / 2},${y} H${x + w - h / 2} L${x + w},${y + h / 2} L${x + w - h / 2},${y + h} H${x + h / 2} L${x},${y + h / 2} z`;
  const shape = (x, y, w, head, body, hat, gaps = body.slice(1).map(() => ELSE)) => { const top = hat ? `M${x},${y + 14} a14,14 0 0 1 14,-14 H${x + w - 14} a14,14 0 0 1 14,14` : `M${x},${y + 4} a4,4 0 0 1 4,-4 H${x + 12} ${IN} H${x + w - 4} a4,4 0 0 1 4,4`, h = head + body.reduce((n, b) => n + b, 0) + (body.length ? FOOT + gaps.reduce((n, g) => n + g, 0) : 0), mouth = b => `a4,4 0 0 1 -4,4 H${x + 64} ${OUT} H${x + 20} a4,4 0 0 0 -4,4 v${b - 8} a4,4 0 0 0 4,4 H${x + w - 4} a4,4 0 0 1 4,4`, end = `V${y + h - 4} a4,4 0 0 1 -4,4 ${hat ? "" : `H${x + 48} ${OUT} `}H${x + 4} a4,4 0 0 1 -4,-4 z`; return `${top} ${body.map((b, i) => `V${y + head + body.slice(0, i).reduce((n, v, j) => n + v + gaps[j], 0) - 4} ${mouth(b)}`).join(" ")} ${end}`; };

  function mount(box, { colors, onChange, onHistory, onVars, askName, ask, bin }) {
    let p = { stacks: [] }, next = 1, picked = null, moving = null, target = null, past = [], ahead = [], last = "", spots = [], places = new Map(), current = null, known = [], seen = "", field = null, holes = [], going = false;
    const stage = el("div", { className: "s-stage" }), art = svg("svg", {}), fields = el("div", { className: "s-fields" }), state = el("p", { className: "s-state" }), note = el("p", { className: "s-note" }); let choices = {};
    stage.setAttribute("role", "group"); stage.setAttribute("aria-label", "Werkblad met blokken"); art.setAttribute("role", "group"); art.setAttribute("aria-label", "Blokken op het werkblad"); state.setAttribute("role", "status"); note.setAttribute("role", "status"); stage.append(art, fields);
    const tool = (text, f) => { const b = el("button", { type: "button", textContent: text, onclick: f }); return b; }, up = tool("Omhoog", () => step(-1)), down = tool("Omlaag", () => step(1)), away = tool("Verwijder blok", () => remove());
    const bar = el("div", { className: "actions s-bar" }, up, down, away); bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Gekozen blok"); box.replaceChildren(bar, stage, state, note);
    const all = () => K.every(p), byId = id => all().find(b => b.i === id), sort = b => TYPES[b.t].sort, name = b => TYPES[b.t].look.slice(1).map(x => typeof x === "string" ? x : ["waarde", "lijst"].includes(x[0]) ? b[x[2] || "v"] || "leeg" : x[0] === "voorwaarde" ? b.c ? name(b.c) : "…" : x[1]).join(" ") + (b.d ? ` … anders als ${b.c2 ? name(b.c2) : "…"}` : "") + (b.e ? " … anders" : "");
    /* Variabelen. Zonder keuze (in een oefening) is de naam een vast plaatje, in de eigen game een lijst zoals in MakeCode. */
    const ONE = l => l[4] === "variabele" && !choices.eigen, vars = () => known.length ? known : ["x"], filled = (b, key) => known.includes(b[key]), isNumber = (b, key) => K.fields(b.t).some(f => f.key === key && !f.lijst) && !TYPES[b.t].tekst;
    const told = () => { const now = K.vars(p).join(); if (now !== seen) { seen = now; onVars?.(); } };
    async function variable(what, name, id) {
      if (what === "+weg") { const n = all().filter(b => K.uses(b, name)).length; if (n && await ask(`Variabele “${name}” verwijderen?`, `${n === 1 ? "Eén blok gebruikt" : `${n} blokken gebruiken`} deze variabele. Haar blokken verdwijnen. In een getalvak komt 0. Met Ongedaan maken krijg je alles terug.`, ["Verwijder"]) !== 0) return again(id, "n"); K.forget(p, name); picked = null; commit(); paint(); state.textContent = `Variabele “${name}” verwijderd.`; return stage.querySelector("[tabindex]")?.focus(); }
      const made = await askName(what === "+naam" ? `Andere naam voor “${name}”` : "Nieuwe variabele", what === "+naam" ? name : "", K.vars(p).filter(v => what !== "+naam" || v !== name)); if (!made) { if (id) again(id, "n"); return null; }
      if (what === "+naam") { if (made !== name) K.rename(p, name, made); } else { p.vars = [...K.vars(p), made]; const b = id && byId(id); if (b) b.n = made; } commit(); paint(); if (id) again(id, "n"); return made;
    }
    /* Zet een variabele in een getalvak: het vak dat je het laatst koos, of het eerste van het gekozen blok. */
    function fill(name, spot) {
      const b = spot ? spot.hole : byId(field?.id) || picked && byId(picked), key = spot ? spot.key : field && byId(field.id) ? field.key : b && K.fields(b.t).find(f => isNumber(b, f.key))?.key;
      if (!b || !key) { state.textContent = "Kies eerst een blok met een getal. Klik daarna opnieuw op de variabele."; return stage.focus?.(); } b[key] = name; picked = b.i; field = null; commit(); paint(b.i); reveal(b.i); state.textContent = `“${name}” ingevuld.`;
    }
    const mark = b => { b.i ??= next++; conds(b).forEach(mark); bodies(b).forEach(l => l.forEach(mark)); return b; };
    const within = (b, id) => b.i === id || [...conds(b), ...bodies(b).flat()].some(x => within(x, id));

    /* ---------- Tekenen ---------- */
    function block(b, x, y, grey, out) {
      const k = TYPES[b.t], c = grey ? GREY : colors[k.cat].fill, kind = k.look[0], parts = [], head = kind === "voorwaarde" ? SIX : k.look.some(l => l[0] === "voorwaarde") ? TALL : ROW, mid = y + head / 2; let at = x + (kind === "voorwaarde" ? 24 : 12), inner = null, row = 0;
      const g = svg("g", { "data-id": b.i, tabindex: 0, role: "button", "aria-pressed": b.i === picked, "aria-label": name(b) + (grey ? ", zit los" : "") }), back = svg("path", { fill: c, stroke: dark(c), "stroke-width": 1 }); g.append(back); out.groups.push(g);
      for (const l of k.look.slice(1)) {
        if (typeof l === "string") { parts.push(svg("text", { x: at, y: mid, fill: "#FFF" }, l)); at += wide(l) + 6; continue; }
        if (l[0] === "var" || ONE(l)) { const said = ONE(l) ? b[l[2]] : l[1], w = wide(said) + 18; parts.push(svg("rect", { x: at, y: mid - 15, width: w, height: 30, rx: 15, fill: grey ? dark(c) : VAR, stroke: dark(grey ? c : VAR) }), svg("text", { x: at + w / 2, y: mid, "text-anchor": "middle", fill: "#FFF" }, said)); at += w + 6; continue; }
        if (l[0] === "keuze") { const w = wide(l[1]) + 24; parts.push(svg("rect", { x: at, y: mid - 15, width: w, height: 30, rx: 4, fill: dark(c) }), svg("text", { x: at + w / 2, y: mid, "text-anchor": "middle", fill: "#FFF" }, l[1])); at += w + 6; }
        else if (l[0] === "waarde") { const v = b[l[2] || "v"], w = Math.max(48, wide(v) + 26), i = el("input", { type: "text", value: v, maxLength: k.tekst || 20, autocomplete: "off", spellcheck: false }); i.setAttribute("aria-label", l[3] || k.naam); i.dataset.id = b.i; i.dataset.key = l[2] || "v"; i.style.cssText = `left:${at}px;top:${mid - 22}px;width:${w}px`; const v1 = !k.tekst && filled(b, l[2] || "v"); if (v1) i.style.color = "#FFF"; parts.push(svg("rect", { x: at, y: mid - 15, width: w, height: 30, rx: 15, fill: v1 ? VAR : "#FFF", stroke: dark(v1 ? VAR : c) })); if (!k.tekst) out.holes.push({ hole: b, key: l[2] || "v", x: at, y: mid - 15, w }); out.inputs.push(i); at += w + 6; }
        else if (l[0] === "lijst") { const own = b[l[2] || "v"], w = wide(own) + 46, name = l[4] === "variabele", red = name || l[4] === "wat" && known.includes(own), i = el("select", {}, ...[...new Set([...name ? vars() : [...choices[l[4] || k.lijst] || [], ...l[4] === "wat" ? known : []], own])].map(v => el("option", { value: v, textContent: v })), ...(name ? [["+nieuw", "Nieuwe variabele…"], ["+naam", `Andere naam voor “${own}”…`], ["+weg", `Verwijder “${own}”…`]].map(([value, textContent]) => el("option", { value, textContent })) : [])); i.value = own; i.setAttribute("aria-label", l[3] || k.naam); i.dataset.id = b.i; i.dataset.key = l[2] || "v"; i.style.cssText = `left:${at}px;top:${mid - 22}px;width:${w}px`; parts.push(svg("rect", { x: at, y: mid - 15, width: w, height: 30, rx: name ? 15 : 4, fill: red ? VAR : dark(c), stroke: red ? dark(VAR) : "none" }), svg("path", { d: `M${at + w - 22},${mid - 3} l5,6 l5,-6`, fill: "none", stroke: "#FFF", "stroke-width": 2 })); out.inputs.push(i); at += w + 6; }
        else { const slot = { slot: b, key: "c", x: at, y: mid - SIX / 2 }; if (b.c) { inner = [b.c, at, mid - SIX / 2]; at += measure(b.c) + 8; } else { parts.push(svg("path", { d: six(at, mid - 18, 72, 36), fill: dark(c), stroke: "#FFF", "stroke-opacity": .5 })); at += 80; } if (!grey || !moving || !within(moving.list[0], b.i)) out.spots.push(slot); }
      }
      if (b.d) row = 12 + wide("anders als") + 8 + (b.c2 ? measure(b.c2) + 8 : 80) + wide("dan") + 6;
      const w = Math.max(at - x + (kind === "voorwaarde" ? 16 : 4), row, kind === "voorwaarde" ? 0 : 128); g.append(...parts); places.set(b.i, { x, y }); let h = head;
      if (inner) block(inner[0], inner[1], inner[2], grey, out);
      if (kind === "voorwaarde") back.setAttribute("d", six(x, y, w, SIX));
      else if (b.b) { const size = chain(b.b, x + 16, y + head, grey, out), tall = [Math.max(EMPTY, size.h)], gaps = []; h = head + tall[0]; const more = (list, gap) => { gaps.push(gap); tall.push(Math.max(EMPTY, chain(list, x + 16, y + h + gap, grey, out).h)); h += gap + tall.at(-1); };
        if (b.d) { const m = y + h + TALL / 2, sx = x + 12 + wide("anders als") + 8; g.append(svg("text", { x: x + 12, y: m, fill: "#FFF" }, "anders als")); if (!grey || !moving || !within(moving.list[0], b.i)) out.spots.push({ slot: b, key: "c2", x: sx, y: m - SIX / 2 }); if (b.c2) block(b.c2, sx, m - SIX / 2, grey, out); else g.append(svg("path", { d: six(sx, m - 18, 72, 36), fill: dark(c), stroke: "#FFF", "stroke-opacity": .5 })); g.append(svg("text", { x: sx + (b.c2 ? measure(b.c2) + 8 : 80), y: m, fill: "#FFF" }, "dan")); more(b.d, TALL); }
        if (b.e) { g.append(svg("text", { x: x + 12, y: y + h + ELSE / 2, fill: "#FFF" }, "anders")); more(b.e, ELSE); } back.setAttribute("d", shape(x, y, w, head, tall, kind === "start", gaps)); h += FOOT; }
      else back.setAttribute("d", shape(x, y, w, head, []));
      out.w = Math.max(out.w, x + w); out.h = Math.max(out.h, y + h); return { w, h };
    }
    const measure = b => TYPES[b.t].look.slice(1).reduce((n, l) => n + (typeof l === "string" ? wide(l) : l[0] === "var" ? wide(l[1]) + 18 : ONE(l) ? wide(b[l[2]]) + 18 : l[0] === "keuze" ? wide(l[1]) + 24 : l[0] === "lijst" ? wide(b[l[2] || "v"]) + 46 : Math.max(48, wide(b[l[2] || "v"]) + 26)) + 6, 40);
    function chain(list, x, y, grey, out, free) { let h = 0; list.forEach((b, n) => { if (!free) out.spots.push({ list, at: n, x, y: y + h }); h += block(b, x, y + h, grey, out).h; }); if (!free) out.spots.push({ list, at: list.length, x, y: y + h }); return { h }; }
    /* Het gele teken waar het blok zal klikken. Raakt de blokken zelf niet aan: een browser laat niets los op een element dat net vervangen is. */
    function hint() { art.querySelector(".s-snap")?.remove(); if (target) art.append(target.hole ? svg("rect", { class: "s-snap", x: target.x - 3, y: target.y - 3, width: target.w + 6, height: 36, rx: 18, fill: "none" }) : target.slot ? svg("path", { class: "s-snap", d: six(target.x - 3, target.y - 3, (target.slot[target.key] ? measure(target.slot[target.key]) : 72) + 6, SIX + 6), fill: "none" }) : svg("path", { class: "s-snap", d: `M${target.x},${target.y} h140`, fill: "none" })); }
    function paint(focus) {
      const out = { groups: [], inputs: [], spots: [], holes: [], w: 0, h: 0 }; places = new Map(); known = K.vars(p);
      for (const s of p.stacks) { const n = out.spots.length; const m = out.groups.length, v = out.inputs.length; if (sort(s.list[0]) === "hoed") block(s.list[0], s.x, s.y, false, out); else { chain(s.list, s.x, s.y, true, out, true); if (s === moving) out.spots.length = n; } if (going && s === moving) { out.groups.slice(m).forEach(g => g.classList.add("s-going")); out.inputs.length = v; } }
      spots = out.spots; holes = out.holes; if (!moving) stage.style.setProperty("--tall", out.h + 32 + "px"); art.setAttribute("width", out.w + 24); art.setAttribute("height", out.h + 24); fields.style.width = out.w + "px"; art.style.cssText = `font:${FONT};dominant-baseline:central`; art.replaceChildren(...out.groups); fields.replaceChildren(...out.inputs);
      hint();
      art.classList.toggle("moving", !!moving); const b = picked && byId(picked), i = b ? route(b) : null; up.disabled = !i || i.at <= 0; down.disabled = !i || i.at >= i.list.length - 1; away.disabled = !b;
      const n = K.loose(p).length; if (!moving) state.textContent = n ? n === 1 ? "Eén blok zit los en doet nog niets." : `${n} groepjes blokken zitten los en doen nog niets.` : ""; if (focus) art.querySelector(`[data-id="${focus}"]`)?.focus({ preventScroll: focus !== true });
    }

    /* ---------- Bewerken ---------- */
    const text = () => K.save(p), history = () => onHistory({ undo: past.length > 0, redo: ahead.length > 0 });
    /* Bewaart enkel wat ook weer te openen is. Past het niet, dan blijft het vorige werkblad staan. */
    function commit() { const t = text(); if (t === last) return true; if (!K.load(t)) { p = K.load(last); p.stacks.forEach(s => s.list.forEach(mark)); picked = null; paint(); note.textContent = "Er passen niet meer blokken bij elkaar. Haal eerst een blok weg."; return false; } past.push(last); if (past.length > 100) past.shift(); ahead = []; last = t; note.textContent = ""; onChange(t); history(); told(); return true; }
    /* Haalt een blok weg, met of zonder wat eronder hangt. */
    function take(id, rest) {
      for (const s of p.stacks) { const r = from(s.list); if (r) { if (!s.list.length) p.stacks.splice(p.stacks.indexOf(s), 1); return r; } }
      function from(list) { const n = list.findIndex(b => b.i === id); if (n >= 0) return list.splice(n, rest ? list.length : 1); for (const b of list) { for (const k of ["c", "c2"]) if (b[k]?.i === id) { const c = b[k]; b[k] = null; return [c]; } for (const l of bodies(b)) { const r = from(l); if (r) return r; } } return null; }
    }
    const fits = (spot, b) => spot.slot ? sort(b) === "voorwaarde" : ["stapel", "omhelzing"].includes(sort(b));
    function put(spot, list) { if (spot.slot) { const old = spot.slot[spot.key]; spot.slot[spot.key] = list[0]; if (old) p.stacks.push({ x: spot.x + 60, y: spot.y + 90, list: [old] }); } else spot.list.splice(spot.at, 0, ...list); spread(); }
    const edge = s => { const o = { groups: [], inputs: [], spots: [], holes: [], w: 0, h: 0 }; chain(s.list, s.x, s.y, true, o, true); return o; }, low = () => Math.max(0, ...p.stacks.map(s => edge(s).h));
    /* Een stapel die groeit, duwt wat eronder staat naar beneden. */
    function spread() { const set = p.stacks.filter(s => s !== moving && s.list.length).sort((a, b) => a.y - b.y); set.forEach((s, n) => { for (const above of set.slice(0, n)) { const e = edge(above); if (s.x < e.w && above.x < edge(s).w && s.y < e.h + 12) s.y = e.h + 24; } }); }
    /* Zonder slepen: het blok gaat naar de meest logische plek bij het gekozen blok. */
    function add(t) {
      if (t.startsWith("var:")) return fill(t.slice(4)); field = null;
      const b = begin(t), chosen = picked && byId(picked), old = chosen && sort(chosen) === "voorwaarde" && sort(b) !== "voorwaarde" ? all().find(x => conds(x).includes(chosen)) || chosen : chosen; if (sort(b) === "hoed") p.stacks.push({ x: 12, y: p.stacks.length ? low() + 24 : 16, list: [b] });
      else { paint(); const ok = spots.filter(s => fits(s, b)); let spot; if (sort(b) === "voorwaarde") spot = ok.find(s => s.slot === old && !s.slot[s.key]) || ok.filter(s => !s.slot[s.key]).at(-1);
        else { const hats = p.stacks.filter(s => sort(s.list[0]) === "hoed").map(s => s.list[0]), into = old?.b && mouth(old) || !old && deepest(hats.at(-1)); spot = into ? ok.find(s => s.list === into && s.at === into.length) : old && (s => s && { ...s, at: s.at + 1 })(ok.find(s => s.list && s.list[s.at] === old)); if (!spot && hats.length) { const l = deepest(hats.at(-1)); spot = ok.find(s => s.list === l && s.at === l.length); } }
        spot ? put(spot, [b]) : p.stacks.push({ x: 60, y: low() + 24, list: [b] }); }
      picked = b.i; if (!commit()) return; paint(b.i); reveal(b.i); state.textContent = `“${name(b)}” toegevoegd. ${state.textContent}`.trim();
    }
    const begin = t => { const b = mark(K.make(t)); if (choices.eigen) Object.assign(b, K.eigen(t, K.vars(p).at(-1) || "x")); const own = choices[TYPES[t].lijst]; if (own?.length) b.v = sort(b) === "hoed" && own.find(n => !p.stacks.some(s => s.list[0].t === t && s.list[0].v === n)) || TYPES[t].lijst === "tekening" && own.find(n => n !== "vlag") /* iets neerzetten: zelden een tweede vlag */ || own[0]; return b; };
    const mouth = b => bodies(b).find(l => !l.length) || bodies(b).at(-1), deepest = b => { if (!b) return null; const c = mouth(b).findLast(x => x.b); return c ? deepest(c) : mouth(b); }; // eerst “dan”, daarna “anders als”, daarna “anders”
    function reveal(id) { const a = places.get(id); if (!a) return; if (a.y < stage.scrollTop || a.y > stage.scrollTop + stage.clientHeight - 70) stage.scrollTop = Math.max(0, a.y - 40); }
    /* Alle plaatsen voor dit blok, van boven naar onder. Los staan is ook een plaats, onderaan. */
    function route(b) {
      const kind = sort(b); if (kind === "hoed") return null; const list = [], go = x => { if (x === b) return; if (kind === "voorwaarde") { if (sort(x) === "omhelzing" && !TYPES[x.t].lus) for (const k of x.d ? ["c", "c2"] : ["c"]) if (!x[k] || x[k] === b) list.push({ slot: x, key: k }); } for (const m of bodies(x)) { if (kind !== "voorwaarde") { const rest = m.filter(y => y !== b); rest.forEach((y, n) => { list.push({ list: m, at: n }); go(y); }); list.push({ list: m, at: rest.length }); } else m.forEach(go); } };
      p.stacks.filter(s => sort(s.list[0]) === "hoed").sort((a, c) => a.y - c.y || a.x - c.x).forEach(s => go(s.list[0])); const at = list.findIndex(s => s.slot ? s.slot[s.key] === b : s.list[s.at] === b); list.push({ free: true }); return { list, at: at < 0 ? list.length - 1 : at };
    }
    function step(d) { const b = byId(picked), r = b && route(b), to = r?.list[r.at + d]; if (!to) return; const [x] = take(b.i); if (to.free) p.stacks.push({ x: 60, y: low() + 24, list: [x] }); else put(to, [x]); if (!commit()) return; paint(); reveal(b.i); state.textContent = `“${name(b)}” staat nu ${to.free ? "los op het werkblad" : where(b)}.`; const btn = d < 0 ? up : down; (btn.disabled ? d < 0 ? down : up : btn).focus(); }
    const where = b => { const o = all().find(x => [...conds(x), ...bodies(x).flat()].includes(b)); return o ? `in “${name(o)}”${o.e?.includes(b) ? `, bij anders, plaats ${o.e.indexOf(b) + 1}` : o.d?.includes(b) ? `, bij anders als, plaats ${o.d.indexOf(b) + 1}` : o.c2 === b ? ", bij anders als" : o.b?.includes(b) ? `, plaats ${o.b.indexOf(b) + 1}` : ""}` : "los op het werkblad"; };
    function remove(id = picked) { const b = id && byId(id); if (!b) return; const n = name(b); take(id); picked = null; commit(); paint(); state.textContent = `“${n}” verwijderd. Met Ongedaan maken krijg je het terug.`; (art.querySelector("g") || stage).focus?.(); }
    function pick(id) { field = null; picked = picked === id ? null : id; paint(id); }
    function travel(a, b) { const t = a.pop(); if (t === undefined) return; b.push(last); last = t; p = K.load(t); p.stacks.forEach(s => s.list.forEach(mark)); picked = null; note.textContent = ""; onChange(t); paint(); history(); told(); }

    /* ---------- Muis, vinger en toetsen ---------- */
    const near = (x, y, b) => { let best = null, d = NEAR; for (const s of spots) if (fits(s, b)) { const n = Math.hypot(s.x - x, s.y - y); if (n < d) { d = n; best = s; } } return best; }, point = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left + stage.scrollLeft, e.clientY - r.top + stage.scrollTop]; };
    /* Terug naar het menu slepen is verwijderen, zoals in MakeCode en Blockly. Tijdens het slepen ligt er een vuilnisbak over het menu.
       Het werkblad knipt af wat erbuiten valt, dus daar neemt een kopie het over die de aanwijzer volgt. */
    const can = el("div", { className: "s-bin", hidden: true, innerHTML: '<span><svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>Verwijder</span>' }), ghost = el("div", { className: "s-ghost", hidden: true }); can.setAttribute("aria-hidden", "true"); ghost.setAttribute("aria-hidden", "true"); ghost.inert = true; if (bin) { bin.after(can); document.body.append(ghost); }
    const menu = () => !!bin && !bin.hidden && bin.checkVisibility(), inside = (e, r) => e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    const over = e => menu() && (inside(e, bin.getBoundingClientRect()) || e.clientX < stage.getBoundingClientRect().left - 8);
    function follow(e) {
      const r = stage.getBoundingClientRect(), was = going; if (can.hidden && menu()) { can.style.cssText = `left:${bin.offsetLeft}px;top:${bin.offsetTop}px;width:${bin.offsetWidth}px;height:${bin.offsetHeight}px`; can.hidden = false; }
      const del = over(e); can.classList.toggle("s-over", del); going = menu() && (del || e.clientX < r.left || e.clientY < r.top);
      if (going && !was) { const o = { groups: [], inputs: [], spots: [], holes: [], w: 0, h: 0 }, s = svg("svg", {}), f = el("div", { className: "s-fields" }); chain(moving.list, 1, 1, sort(moving.list[0]) !== "hoed", o, true); s.setAttribute("width", o.w + 2); s.setAttribute("height", o.h + 2); s.style.cssText = `font:${FONT};dominant-baseline:central`; s.append(...o.groups); f.append(...o.inputs); ghost.replaceChildren(s, f); }
      ghost.hidden = !going; if (going) ghost.style.transform = `translate(${e.clientX - grab.dx}px,${e.clientY - grab.dy}px)`; ghost.classList.toggle("s-over", del); pull(e.clientY);
    }
    /* Op een klein scherm kan het menu boven het beeld staan: wie bovenaan blijft hangen, schuift de pagina mee. */
    let lift = 0; function pull(y) { cancelAnimationFrame(lift); if (y < 72 && menu() && bin.getBoundingClientRect().top < 0) { scrollBy({ top: -8, behavior: "instant" }); lift = requestAnimationFrame(() => grab && pull(y)); } }
    const land = () => { cancelAnimationFrame(lift); going = false; can.hidden = ghost.hidden = true; can.classList.remove("s-over"); ghost.replaceChildren(); };
    let grab = null;
    art.addEventListener("pointerdown", e => { const g = e.target.closest("[data-id]"); if (!g || e.button || !e.isPrimary) return; e.preventDefault(); const id = Number(g.dataset.id), [x, y] = point(e), a = places.get(id); if (stage.contains(document.activeElement)) document.activeElement.blur(); grab = { id, x: e.clientX, y: e.clientY, dx: x - a.x, dy: y - a.y }; try { stage.setPointerCapture(e.pointerId); } catch { /* geen echte aanwijzer */ } });
    // Een vinger op een blok sleept het blok, niet de pagina. touch-action op een svg-groep volstaat niet in elke browser.
    art.addEventListener("touchstart", e => { if (e.touches.length === 1 && e.target.closest("[data-id]") && e.cancelable) e.preventDefault(); }, { passive: false });
    stage.addEventListener("pointermove", e => {
      if (!grab) return; const [x, y] = point(e); if (!moving) { if (Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 6) return; const s = p.stacks.find(s => sort(s.list[0]) === "hoed" && s.list[0].i === grab.id); if (s) moving = s; else { moving = { x: 0, y: 0, list: take(grab.id, true) }; p.stacks.push(moving); } picked = null; }
      moving.x = Math.max(0, x - grab.dx); moving.y = Math.max(0, y - grab.dy); target = null; follow(e); if (sort(moving.list[0]) !== "hoed" && !going) { paint(); target = near(moving.x, moving.y, moving.list[0]); } paint();
    });
    const drop = (e, keep) => { if (!grab) return; const id = grab.id; const away = moving && over(e); grab = null; land(); if (!moving) { if (keep) pick(id); return; } const s = moving, t = target; moving = target = null; if (!keep) { p = K.load(last); p.stacks.forEach(q => q.list.forEach(mark)); return paint(); }
      if (away) { p.stacks.splice(p.stacks.indexOf(s), 1); commit(); paint(); state.textContent = "Blok verwijderd. Met Ongedaan maken krijg je het terug."; return; } if (t) { p.stacks.splice(p.stacks.indexOf(s), 1); put(t, s.list); } field = null; picked = id; if (commit()) paint(id); };
    stage.addEventListener("pointerup", e => drop(e, true)); stage.addEventListener("pointercancel", e => drop(e, false));
    stage.addEventListener("click", e => { if (e.target === stage && picked) { picked = null; paint(); } });
    art.addEventListener("keydown", e => { const g = e.target.closest?.("[data-id]"); if (!g) return; const id = Number(g.dataset.id), list = [...art.querySelectorAll("[data-id]")], n = list.indexOf(g); if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(id); } else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); remove(id); } else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); list[n + (e.key === "ArrowDown" ? 1 : -1)]?.focus(); } });
    document.addEventListener("keydown", e => { if (box.hidden || !box.checkVisibility() || document.querySelector("dialog[open]") || e.target !== document.body && !box.closest("section").contains(e.target)) return; if (!(e.ctrlKey || e.metaKey) || e.altKey) return; const k = e.key.toLowerCase(); if (k === "z" && !e.shiftKey) { e.preventDefault(); document.activeElement?.blur(); travel(past, ahead); } else if (k === "y" || k === "z") { e.preventDefault(); document.activeElement?.blur(); travel(ahead, past); } });
    // Typen telt als één stap tot je het vak verlaat.
    let typed = null;
    let busy = false; // hertekenen terwijl iemand typt: het blok groeit mee
    const again = (id, key, range) => { const i = fields.querySelector(`[data-id="${id}"][data-key="${key}"]`); busy = true; i?.focus(); if (range) i?.setSelectionRange(...range); busy = false; };
    fields.addEventListener("focusin", e => { const { id, key } = e.target.dataset, b = byId(Number(id)); field = b && isNumber(b, key) ? { id: b.i, key } : null; if (field && !busy && filled(b, key)) e.target.select(); if (!busy) typed = last; }); fields.addEventListener("input", e => { const b = byId(Number(e.target.dataset.id)); if (e.target.tagName === "SELECT" && e.target.value[0] === "+") { const what = e.target.value; e.target.value = b[e.target.dataset.key]; return variable(what, b.n, b.i); } b[e.target.dataset.key] = e.target.value; const t = text(); if (typed !== null && typed === last) { past.push(typed); ahead = []; typed = null; } last = t; note.textContent = ""; if (e.target.tagName !== "SELECT") { if (e.isComposing) e.target.style.width = Math.max(48, wide(e.target.value) + 26) + "px"; else { const range = [e.target.selectionStart, e.target.selectionEnd]; paint(); again(b.i, e.target.dataset.key, range); } } onChange(t); history(); });
    fields.addEventListener("change", () => setTimeout(() => { const a = document.activeElement, id = fields.contains(a) && a.dataset.id, key = a?.dataset?.key, g = art.contains(a) && a.closest("[data-id]")?.dataset.id, range = id && a.tagName === "INPUT" && [a.selectionStart, a.selectionEnd]; paint(g || undefined); if (id) again(id, key, range); }));
    // Een blok uit de lijst naar het werkblad slepen.
    const hole = (x, y) => holes.reduce((best, h) => { const d = Math.hypot(Math.max(h.x - x, 0, x - h.x - h.w), y - h.y - 15); return d < (best?.d ?? NEAR) ? { ...h, d } : best; }, null), isPill = t => t?.startsWith("var:");
    // Binnenkomen op een blok of vak telt al als "hier mag het".
    const aim = to => { target = to; hint(); }, ours = t => isPill(t) || !!t && !!TYPES[t];
    stage.addEventListener("dragenter", e => { if (ours(root.GikBlocks.dragged)) { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; } });
    stage.addEventListener("dragover", e => { const t = root.GikBlocks.dragged; if (isPill(t)) { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; return aim(hole(...point(e))); } if (!t || !TYPES[t]) return; e.preventDefault(); e.dataTransfer.dropEffect = "copy"; const [x, y] = point(e), b = K.make(t); aim(sort(b) === "hoed" ? null : near(x - 20, y - 20, b)); }); stage.addEventListener("dragleave", e => { const r = stage.getBoundingClientRect(); if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) return; aim(null); }); // naar een ander blok is niet weg
    stage.addEventListener("drop", e => { const t = root.GikBlocks.dragged; if (isPill(t)) { e.preventDefault(); const to = hole(...point(e)); target = null; if (to) fill(t.slice(4), to); else { paint(); state.textContent = "Sleep een variabele naar een getal in een blok."; } return; } if (!t || !TYPES[t]) return; e.preventDefault(); const [x, y] = point(e), b = begin(t), to = sort(b) === "hoed" ? null : near(x - 20, y - 20, b); target = null; to ? put(to, [b]) : p.stacks.push({ x: Math.max(0, x - 20), y: Math.max(0, y - 20), list: [b] }); field = null; picked = b.i; if (commit()) paint(b.i); });
    return {
      add, undo: () => travel(past, ahead), redo: () => travel(ahead, past), focus: () => (art.querySelector("g") || stage).focus?.(), show(v) { const b = all().find(b => K.same(b.v) === K.same(v)); if (b) { picked = b.i; paint(b.i); reveal(b.i); } }, note(t) { note.textContent = t || ""; },
      open(draft, id, names = {}) { choices = names; if (draft !== last || id !== current) { p = K.load(draft) || { stacks: [] }; p.stacks.forEach(s => s.list.forEach(mark)); last = draft; past = []; ahead = []; picked = null; current = id; field = null; } seen = K.vars(p).join(); note.textContent = ""; paint(); history(); }, create: () => variable("+nieuw"),
      replace(draft) { if (draft === last) return; past.push(last); ahead = []; last = draft; p = K.load(draft); p.stacks.forEach(s => s.list.forEach(mark)); picked = null; onChange(draft); paint(); history(); told(); }, forget() { current = null; past = []; ahead = []; }
    };
  }
  /* Blokken om te bekijken, zonder te bewerken. */
  function picture(box, program, colors) { box.classList.add("snap", "s-view"); box.inert = true; mount(box, { colors, onChange() {}, onHistory() {} }).open(K.save(program), "beeld"); }
  root.GikSnap = { mount, picture };
})(globalThis);
