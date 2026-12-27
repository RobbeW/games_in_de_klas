/* Schermen Sprites en Wereld. Tekenen kan met muis, vinger, pen en toetsenbord. Eén haal is één stap in Ongedaan maken. */
(function (root) {
  "use strict";
  const A = root.GikAssets, $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
  const button = (text, onclick, more = {}) => el("button", { type: "button", textContent: text, onclick, ...more });
  const group = (label, cls, ...kids) => { const n = el("div", { className: cls }, ...kids); n.setAttribute("role", "group"); n.setAttribute("aria-label", label); return n; };
  const press = (b, on) => { b.setAttribute("aria-pressed", on); return b; }, calm = matchMedia("(prefers-reduced-motion: reduce)");
  const paint = (ctx, art, palette, x, y, s = 1) => art.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") { ctx.fillStyle = palette[parseInt(row[i], 16)]; ctx.fillRect((x + i) * s, (y + j) * s, s, s); } });

  // Een groot level bestaat uit duizenden tegels. Elke tekening wordt één keer getekend en daarna gekopieerd.
  const stamps = new Map(), stamp = (ctx, art, palette, x, y, s) => { const k = art.join() + s + palette.join(); let c = stamps.get(k); if (!c) { if (stamps.size > 300) stamps.clear(); c = el("canvas", { width: art[0].length * s, height: art.length * s }); paint(c.getContext("2d"), art, palette, 0, 0, s); stamps.set(k, c); } ctx.drawImage(c, x * s, y * s); };

  /* Raster met een zichtbare cursor. `stroke(cellen, klaar)` krijgt de cellen van één haal. */
  function board(id, name, cols, rows, size, { draw, stroke, say }) {
    const canvas = el("canvas", { id, width: cols * size, height: rows * size, tabIndex: 0, className: "a-board" }), ctx = canvas.getContext("2d"); let cur = [0, rows - 1], from = null, cells = [], shown = false;
    canvas.setAttribute("role", "application"); canvas.setAttribute("aria-roledescription", "tekenraster"); canvas.setAttribute("aria-label", name); canvas.setAttribute("aria-describedby", "a-keys a-cell");
    const cell = e => { const b = canvas.getBoundingClientRect(), k = (v, n) => Math.max(0, Math.min(n - 1, Math.floor(v * n))); return [k((e.clientX - b.left) / b.width, cols), k((e.clientY - b.top) / b.height, rows)]; };
    const show = () => { ctx.clearRect(0, 0, canvas.width, canvas.height); draw(ctx, cells); if (shown) { const [x, y] = cur; ctx.lineWidth = 6; ctx.strokeStyle = "#FFF"; ctx.strokeRect(x * size + 2, y * size + 2, size - 4, size - 4); ctx.lineWidth = 3; ctx.strokeStyle = "#5200FF"; ctx.strokeRect(x * size + 2, y * size + 2, size - 4, size - 4); } };
    // Bij een groot level schuift het venster mee met de cursor.
    const see = ([x, y]) => { const v = canvas.parentElement; if (!v?.classList.contains("a-scroll")) return; const c = canvas.clientWidth / cols; v.scrollLeft = Math.max(x * c + 3 * c - v.clientWidth, Math.min(v.scrollLeft, (x - 2) * c)); v.scrollTop = Math.max(y * c + 3 * c - v.clientHeight, Math.min(v.scrollTop, (y - 2) * c)); };
    const end = keep => { if (!from) return; const list = cells; from = null; cells = []; if (keep) stroke(list); show(); say(cur); };
    canvas.addEventListener("pointerdown", e => { if (e.button || !e.isPrimary) return; e.preventDefault(); canvas.focus({ preventScroll: true }); try { canvas.setPointerCapture(e.pointerId); } catch { /* geen echte aanwijzer */ } shown = false; from = cur = cell(e); cells = [from]; show(); });
    canvas.addEventListener("pointermove", e => { if (!from || !e.isPrimary) return; for (const c of e.getCoalescedEvents?.() || [e]) { const to = cell(c); if (to[0] !== from[0] || to[1] !== from[1]) { cells.push(...A.line(from, to).slice(1)); from = cur = to; } } show(); });
    canvas.addEventListener("pointerup", () => end(true)); canvas.addEventListener("pointercancel", () => end(false));
    canvas.addEventListener("keydown", e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return; const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (d) { e.preventDefault(); shown = true; cur = [Math.max(0, Math.min(cols - 1, cur[0] + d[0])), Math.max(0, Math.min(rows - 1, cur[1] + d[1]))]; show(); say(cur); see(cur); }
      else if (e.key === " " || e.key === "Enter") { e.preventDefault(); shown = true; stroke([cur]); show(); say(cur); }
    });
    canvas.addEventListener("focus", () => { shown = canvas.matches(":focus-visible"); show(); say(cur); }); canvas.addEventListener("blur", () => { shown = false; show(); });
    return { canvas, show };
  }

  function mount(box, { project, save, say, kits = () => [], grow = () => true }) {
    let tab = "sprites", room = null, sheet = null, frame = 0, tool = "potlood", ink = "1", worldTool = "verplaats", held = null, overlay = false, playing = !calm.matches, lvl = 0, gallery = false, view = [0, 1e6], timer = 0, message = "", past = A.history(); const drafts = new Map(), key = s => s.type + "/" + s.name;
    let grid = null, tick = 0;
    const flat = v => JSON.stringify(v, (_, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a < b ? -1 : 1)) : x), same = (a, b) => flat(a) === flat(b), note = text => { message = text || ""; if ($("a-note")) $("a-note").textContent = message; };

    function open(type, name) { sheet = clone(drafts.get(type + "/" + name) || A.sheet(room, type, name)); frame = 0; }
    const clone = v => structuredClone(v);
    /* Elke wijziging loopt hierlangs: vergelijken, bewaren, onthouden. */
    function commit(nextRoom, nextSheet = sheet, text = "") {
      const before = { room, sheet: clone(sheet), frame, draft: sheet ? drafts.has(key(sheet)) : false }; if (same(room, nextRoom) && same(sheet, nextSheet)) { note(text); return false; }
      const changed = !same(room, nextRoom); room = nextRoom; sheet = clone(nextSheet); frame = Math.min(frame, sheet.frames.length - 1); if (changed) save(room); past.push({ tab, lvl, before, after: { room, sheet: clone(sheet), frame } }); note(text); return true;
    }
    function drawn(next, at = frame) { const r = A.apply(room, next); if (r.room) drafts.delete(key(next)); else drafts.set(key(next), clone(next)); const f = Math.min(at, next.frames.length - 1), ok = commit(r.room || room, next, r.message || ""); frame = f; return ok; }
    function travel(e, side) { if (!e) return; const s = e[side], changed = !same(room, s.room); tab = e.tab; room = s.room; lvl = Math.min(e.lvl, A.count(room) - 1); sheet = clone(s.sheet); frame = s.frame; held = null; const r = A.apply(room, sheet); if (r.room) drafts.delete(key(sheet)); else drafts.set(key(sheet), clone(sheet)); if (changed) save(room); note(r.message || ""); paintAll(); api.onTab(tab); }
    const undo = () => { travel(past.undo(), "before"); keep("a-undo", "a-redo"); }, redo = () => { travel(past.redo(), "after"); keep("a-redo", "a-undo"); }, keep = (a, b) => { const x = $(a); (x.disabled ? $(b) : x).focus(); };
    const result = (r, then) => { if (!r.room) { note(r.message); return false; } commit(r.room, sheet, r.note || ""); then?.(); return true; };
    const refocus = sel => { paintAll(); box.querySelector(sel)?.focus(); };
    const thumb = (art, s = 32) => { const c = el("canvas", { width: s, height: s, className: "a-thumb" }), n = Math.max(art.length, art[0].length), k = Math.max(1, Math.floor(s / n)), ctx = c.getContext("2d"); c.setAttribute("aria-hidden", "true"); ctx.translate(Math.floor((s - art[0].length * k) / 2), Math.floor((s - art.length * k) / 2)); paint(ctx, art, room.palette, 0, 0, k); return c; };
    const pick = (text, art, on, onclick, sel) => { const b = press(el("button", { type: "button", className: "a-pick", onclick }, art && thumb(art), el("span", { textContent: text })), on); b.dataset.pick = sel; return b; };
    const bar = () => { const can = past.can; return el("div", { className: "actions a-history" }, button("Ongedaan maken", undo, { id: "a-undo", disabled: !can.undo }), button("Opnieuw", redo, { id: "a-redo", disabled: !can.redo })); };
    const live = () => { const cell = el("p", { id: "a-cell", className: "a-cell" }), n = el("p", { id: "a-note", className: "a-note", textContent: message }); cell.setAttribute("role", "status"); n.setAttribute("role", "status"); return [cell, n]; };
    const tell = text => { if ($("a-cell")) $("a-cell").textContent = text; };

    /* ---------- Sprites ---------- */
    const dot = c => c === "." ? "leeg" : A.color(room, parseInt(c, 16));
    function drawSprite(ctx, cells) {
      const g = tool === "vullen" ? sheet.frames[frame] : A.setPixels(sheet.frames[frame], cells, tool === "gum" ? "." : ink), n = sheet.size, s = ctx.canvas.width / n;
      // Lege vakjes tonen de achtergrond van het spel met een stip. Zo verschilt leeg van elke verfkleur, ook van wit en nachtblauw.
      const back = room.palette[room.background], light = [1, 3, 5].reduce((t, i) => t + parseInt(back.slice(i, i + 2), 16), 0) > 380, d = Math.round(s / 5); ctx.fillStyle = back; ctx.fillRect(0, 0, n * s, n * s); paint(ctx, g, room.palette, 0, 0, s);
      ctx.fillStyle = light ? "#160033" : "#C9BFFF"; g.forEach((row, y) => [...row].forEach((c, x) => { if (c === ".") ctx.fillRect(x * s + (s - d) / 2, y * s + (s - d) / 2, d, d); }));
      ctx.fillStyle = "rgba(131,122,147,.5)"; for (let i = 1; i < n; i++) { ctx.fillRect(i * s, 0, 1, n * s); ctx.fillRect(0, i * s, n * s, 1); }
      const b = sheet.type === "sprite" && A.bounds(sheet.frames.map((f, i) => i === frame ? g : f)); if (b) for (const [w, color] of [[5, "#FFF"], [2, "#5200FF"]]) { ctx.lineWidth = w; ctx.strokeStyle = color; ctx.strokeRect(b.x * s + 1, b.y * s + 1, b.w * s - 2, b.h * s - 2); }
    }
    // Het tekenraster is groter dan de sprite. Het kader en deze zin tonen hoe groot die in het spel is.
    const measure = () => { const b = A.bounds(sheet.frames), t = A.size(room); return b ? `Het kader is je sprite: ${b.w} pixels breed en ${b.h} hoog. Eén tegel is ${t} bij ${t}.` : "Je tekening is nog leeg."; };
    function spriteStroke(cells) { const next = clone(sheet), g = next.frames[frame]; next.frames[frame] = tool === "vullen" ? A.fill(g, ...cells.at(-1), ink) : A.setPixels(g, cells, tool === "gum" ? "." : ink); if (drawn(next)) quick(); }
    // Na een haal verversen we enkel wat verandert, zodat het raster zijn focus houdt.
    function quick() { const can = past.can; $("a-undo").disabled = !can.undo; $("a-redo").disabled = !can.redo; const list = box.querySelector(".a-list"); if (list) { const y = list.scrollTop; list.replaceWith(picker()); box.querySelector(".a-list").scrollTop = y; } if ($("a-dims")) { const t = measure(); if ($("a-dims").textContent !== t) $("a-dims").textContent = t; } const f = $("a-frames"); if (f) f.replaceWith(frames()); tick = 0; preview(); }
    const chosen = (type, name) => sheet?.type === type && sheet.name === name;
    function picker() {
      const go = (type, name) => () => { open(type, name); note(drafts.has(key(sheet)) ? A.apply(room, sheet).message : ""); refocus(`[data-pick="${type}/${name}"]`); };
      return group("Kies wat je tekent", "a-list", ...A.names(room).map(n => pick(A.label(room, n), room.sprites[n], chosen("sprite", n), go("sprite", n), "sprite/" + n)), ...Object.keys(room.tiles).map(k => pick(A.tileLabel(room, k), room.tiles[k].art, chosen("tile", k), go("tile", k), "tile/" + k)));
    }
    function add(type, make) { const r = make(); if (!r.room) return note(r.message); const s = A.sheet(r.room, type, r.name); frame = 0; commit(r.room, s, "Je nieuwe tekening staat klaar. " + (type === "tile" ? "Plaats de tegel in Wereld." : "Plaats ze in Wereld.")); refocus(`[data-pick="${type}/${r.name}"]`); }
    function frames() {
      const list = sheet.frames.map((g, i) => { const b = pick(`Beeld ${i + 1}`, g, i === frame, () => { frame = i; refocus(`[data-pick="frame/${i}"]`); }, "frame/" + i); return b; });
      const n = sheet.frames.length, speed = el("select", { id: "a-speed", onchange: e => { const next = clone(sheet); next.ms = Number(e.target.value); drawn(next); refocus("#a-speed"); } }, ...Object.entries(A.SPEEDS).sort((a, b) => b[0] - a[0]).map(([ms, t]) => el("option", { value: ms, textContent: t }))); if (!A.SPEEDS[sheet.ms]) speed.append(el("option", { value: sheet.ms, textContent: `${sheet.ms} ms` })); speed.value = sheet.ms;
      return el("div", { id: "a-frames" }, el("h2", { textContent: "Animatie" }), group("Beelden van de animatie", "a-frames", ...list),
        el("div", { className: "actions" }, button("Kopieer naar nieuw beeld", () => { const next = clone(sheet); next.frames.splice(frame + 1, 0, [...sheet.frames[frame]]); drawn(next, frame + 1); refocus(`[data-pick="frame/${frame}"]`); }, { disabled: n >= A.FRAMES }), n > 1 && button(`Verwijder beeld ${frame + 1}`, () => { const next = clone(sheet); next.frames.splice(frame, 1); drawn(next, Math.max(0, frame - 1)); refocus(`[data-pick="frame/${frame}"]`); })),
        n > 1 ? el("div", {}, el("label", { className: "field", htmlFor: "a-speed", textContent: "Tempo" }), speed, press(button("Speel animatie", e => { playing = !playing; press(e.target, playing); preview(); }, { className: "wide" }), playing)) : el("p", { className: "muted", textContent: "Kopieer dit beeld en verander iets kleins. Zo lijkt je tekening te bewegen." }));
    }
    function preview() {
      clearTimeout(timer); const c = $("a-real"); if (!c) return; const n = sheet.frames.length, i = playing && n > 1 ? tick++ % n : frame, ctx = c.getContext("2d"); ctx.fillStyle = room.palette[room.background]; ctx.fillRect(0, 0, c.width, c.height);
      const step = sheet.size, times = sheet.type === "tile" ? 32 / step : 1, off = (32 - step * times) / 2; for (let y = 0; y < times; y++) for (let x = 0; x < times; x++) paint(ctx, sheet.frames[i], room.palette, off + x * step, off + y * step, 1); if (playing && n > 1) timer = setTimeout(preview, sheet.ms);
    }
    function sprites() {
      const s = sheet, isTile = s.type === "tile", title = isTile ? A.tileLabel(room, s.name) : A.label(room, s.name);
      const tools = group("Gereedschap", "a-tools", ...[["potlood", "Potlood"], ["gum", "Gum"], ["vullen", "Vullen"]].map(([id, text]) => { const b = press(button(text, () => { tool = id; refocus(`[data-pick="tool/${id}"]`); }), tool === id); b.dataset.pick = "tool/" + id; return b; }));
      const edit = (text, f) => button(text, () => { const next = clone(sheet); next.frames[frame] = f(next.frames[frame]); drawn(next); quick(); grid.show(); });
      const colors = group("Kleur", "a-colors", ...room.palette.slice(1).map((hex, i) => { const c = (i + 1).toString(16), b = press(el("button", { type: "button", title: A.cap(A.color(room, i + 1)), onclick: () => { ink = c; if (tool === "gum") tool = "potlood"; refocus(`[data-pick="ink/${c}"]`); } }), ink === c && tool !== "gum"); b.setAttribute("aria-label", A.color(room, i + 1)); b.style.setProperty("--c", hex); b.dataset.pick = "ink/" + c; return b; }));
      grid = board("a-grid", `Tekening ${title}, beeld ${frame + 1}`, s.size, s.size, s.size > 16 ? 14 : 28, { draw: drawSprite, stroke: spriteStroke, say: ([x, y]) => tell(`Kolom ${x + 1}, rij ${y + 1}: ${dot(sheet.frames[frame][y][x])}`) });
      const name = el("input", { id: "a-name", type: "text", maxLength: 20, autocomplete: "off", value: isTile ? title : room.labels?.[s.name] || "", placeholder: isTile ? "" : A.label({ labels: {} }, s.name), onchange: e => { result((isTile ? A.renameTile : A.rename)(room, s.name, e.target.value)); if (isTile) e.target.value = A.tileLabel(room, s.name); quick(); } }), named = !isTile || room.rules === "code";
      const real = el("canvas", { id: "a-real", width: 32, height: 32 }); real.setAttribute("aria-hidden", "true");
      return [el("div", { className: "a-head" }, el("h2", { id: "a-title", textContent: title }), bar()), picker(),
        el("div", { className: "a-work" }, el("div", { className: "a-draw" }, grid.canvas, !isTile && (() => { const d = el("p", { id: "a-dims", className: "a-cell", textContent: measure() }); d.setAttribute("role", "status"); return d; })(), ...live()),
          el("div", { className: "a-paint" }, tools, colors, el("div", { className: "actions" }, edit("Spiegel", A.mirror), edit("Wis alles", g => A.blank(g.length)))),
          el("div", { className: "a-side" }, !isTile && frames(), el("h2", { textContent: "Ware grootte" }), real, !isTile && el("p", { className: "muted", textContent: "Rol: " + A.ROLE[A.role(room, s.name)] }), !isTile && kits().length > 0 && s.name !== room.player.sprite && button("Maak dit mijn speler", () => { result(A.hero(room, s.name)); refocus("#a-hero"); }, { id: "a-hero", className: "wide" }), named && el("label", { className: "field", htmlFor: "a-name", textContent: "Naam" }), named && name, el("p", { id: "a-keys", className: "muted a-keys", textContent: "Punt: leeg vakje. Toetsenbord: beweeg met de pijltjes, teken met de spatiebalk." }))),
        el("div", { className: "actions a-new" }, button("Nieuw voorwerp", () => add("sprite", () => A.addSprite(room, "pickup"))), button("Nieuwe vijand", () => add("sprite", () => A.addSprite(room, "enemy"))), button("Nieuwe tegel", () => add("tile", () => A.addTile(room))), kits().length > 0 && press(button("Galerij", () => { gallery = !gallery; refocus("#a-gallery"); if (gallery) box.querySelector(".a-shelf").scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, { id: "a-gallery" }), gallery)), gallery && kits().length > 0 && shelf()];
    }

    /* Tekeningen uit de voorbeeldgames. Kiezen zet een kopie in de eigen game. */
    function shelf() {
      return el("div", { className: "a-shelf" }, ...kits().flatMap(k => [el("h2", { textContent: k.name }), group(k.name, "a-list", ...Object.keys(k.sprites).filter(n => !/-beeld-\d+$/.test(n)).map(n => pick(A.label({}, n), k.sprites[n], false, () => add("sprite", () => A.take(room, k, "sprite", n)), "kit/" + n)), ...Object.keys(k.tiles).filter(t => !k.tiles[t].id.startsWith("plek-")).map(t => pick(A.tileLabel(k, t), k.tiles[t].art, false, () => add("tile", () => A.take(room, k, "tile", t)), "kit/tegel-" + t)))]));
    }

    /* ---------- Wereld ---------- */
    const flat1 = () => A.level(room, lvl), T = () => A.size(room);
    const target = () => worldTool.split("/");
    function strokeRoom(cells) { // voorbeeld tijdens het slepen
      const room = flat1(), [type, name] = target(); if (type === "tile" && cells.length) return A.setTiles(room, cells, name).room || room; if (type === "gum" && cells.length && !A.at(room, ...cells[0])) return A.setTiles(room, cells.filter(c => !A.at(room, ...c)), ".").room || room; return room;
    }
    function drawWorld(ctx, cells) {
      const r = strokeRoom(cells), t8 = T(), W = r.map[0].length, H = r.map.length, s = ctx.canvas.width / (W * t8), P = room.palette; ctx.imageSmoothingEnabled = false; ctx.fillStyle = P[r.background]; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); r.map.forEach((row, y) => [...row].forEach((c, x) => { if (c !== ".") stamp(ctx, r.tiles[c].art, P, x * t8, y * t8, s); }));
      ctx.fillStyle = "rgba(255,255,255,.16)"; for (let i = 1; i < W; i++) ctx.fillRect(i * t8 * s, 0, 1, H * t8 * s); for (let i = 1; i < H; i++) ctx.fillRect(0, i * t8 * s, W * t8 * s, 1);
      const [type, name] = target(), last = cells.at(-1), grabbed = held || (type === "verplaats" && cells.length ? A.at(r, ...cells[0])?.id : null);
      for (const t of A.things(r)) { const a = A.area(r, grabbed === t.id && last ? { ...t, col: last[0], row: last[1] } : t); stamp(ctx, r.sprites[t.sprite], P, a.x, a.y, s); if (overlay || grabbed === t.id) { ctx.lineWidth = 4; ctx.strokeStyle = "#160033"; ctx.strokeRect(a.x * s, a.y * s, a.w * s, a.h * s); ctx.lineWidth = 2; ctx.strokeStyle = t.kind === "enemy" ? "#FF8135" : t.kind === "player" ? "#38E8FF" : "#FFF"; ctx.strokeRect(a.x * s, a.y * s, a.w * s, a.h * s); } }
      if (type === "sprite" && last) { const art = r.sprites[name], a = A.area(r, { sprite: name, col: last[0], row: last[1] }); ctx.globalAlpha = .6; stamp(ctx, art, P, a.x, a.y, s); ctx.globalAlpha = 1; }
      if (overlay) r.map.forEach((row, y) => [...row].forEach((c, x) => { if (!r.tiles[c]?.solid) return; const X = x * t8 * s, Y = y * t8 * s, k = t8 * s; ctx.save(); ctx.beginPath(); ctx.rect(X, Y, k, k); ctx.clip(); for (const [w, color] of [[5, "#160033"], [2, "#FFF"]]) { ctx.lineWidth = w; ctx.strokeStyle = color; ctx.beginPath(); ctx.moveTo(X, Y + k); ctx.lineTo(X + k, Y); ctx.stroke(); } ctx.restore(); }));
    }
    function worldStroke(cells) {
      const [type, name] = target(), first = cells[0], last = cells.at(-1), flat = flat1(), one = f => A.on(room, lvl, f); let r;
      if (type === "tile") r = one(l => A.setTiles(l, cells, name));
      else if (type === "gum") r = one(l => A.at(l, ...first) ? A.erase(l, ...first) : A.setTiles(l, cells.filter(c => !A.at(l, ...c)), "."));
      else if (type === "sprite") r = one(l => A.put(l, name, ...last));
      else { const t = A.at(flat, ...first); if (cells.length > 1) { if (!t) return note("Sleep een speler, voorwerp of vijand."); r = one(l => A.move(l, t.id, ...last)); held = null; } else if (held) { const id = held; r = one(l => A.move(l, id, ...last)); held = null; } else { if (!t) return note("Hier staat niets om te verplaatsen."); held = t.id; return note(`${A.label(room, t.sprite)} vastgenomen. Kies nu de nieuwe plaats.`); } }
      result(r); const can = past.can; $("a-undo").disabled = !can.undo; $("a-redo").disabled = !can.redo; const old = $("a-pickups"); if (old) { const n = pickups(); old.replaceWith(n); }
    }
    const tileText = (x, y) => { const now = flat1(), t = A.at(now, x, y), c = now.map[y][x]; return [t && A.label(room, t.sprite), c !== "." && A.tileLabel(room, c) + (room.tiles[c].solid ? ", vast" : ", alleen versiering")].filter(Boolean).join(" · ") || "leeg"; };
    function pickups() { const n = room.actors.filter(a => a.kind === "pickup").length, s = el("select", { id: "a-pickups", onchange: e => { result(A.rules(room, { pickups: Number(e.target.value) })); refocus("#a-pickups"); } }, ...Array.from({ length: n + 1 }, (_, i) => el("option", { value: i, textContent: String(i) }))); s.value = room.win.pickups; return s; }
    /* Groot level: het venster schuift met knoppen, want slepen tekent. */
    function windowed(canvas) {
      const v = el("div", { className: "a-scroll" }, canvas), go = (dx, dy) => { v.scrollBy({ left: dx * v.clientWidth * .6, top: dy * v.clientHeight * .6, behavior: calm.matches ? "auto" : "smooth" }); }, arrow = (text, name, dx, dy) => { const b = button(text, () => go(dx, dy)); b.setAttribute("aria-label", name); return b; }, w = flat1().map[0].length, h = flat1().map.length; canvas.style.width = `max(100%, ${w * 32}px)`;
      v.addEventListener("scroll", () => { view = [v.scrollLeft, v.scrollTop]; }); requestAnimationFrame(() => { const max = v.scrollHeight - v.clientHeight; [v.scrollLeft, v.scrollTop] = [view[0], Math.min(view[1], max)]; });
      const pan = group("Schuif het level", "actions a-pan", arrow("←", "Naar links", -1, 0), arrow("→", "Naar rechts", 1, 0), h > 10 && arrow("↑", "Naar boven", 0, -1), h > 10 && arrow("↓", "Naar beneden", 0, 1)); new ResizeObserver(() => { pan.hidden = v.scrollWidth <= v.clientWidth + 1 && v.scrollHeight <= v.clientHeight + 1; }).observe(v);
      return el("div", {}, pan, v);
    }
    function sizes() {
      const w = flat1().map[0].length, h = flat1().map.length, n = A.count(room), change = (id, make) => () => { if (result(make())) { lvl = Math.min(lvl, A.count(room) - 1); } refocus("#" + id); }, b = (id, text, make, off) => button(text, change(id, make), { id, disabled: off });
      const levels = group("Kies een level", "a-tools", ...Array.from({ length: n }, (_, i) => { const x = press(button(`Level ${i + 1}`, () => { lvl = i; held = null; view = [0, 1e6]; note(""); refocus(`[data-pick="level/${i}"]`); }), i === lvl); x.dataset.pick = "level/" + i; return x; }));
      return el("div", { className: "a-sizes" }, el("div", {}, el("p", { className: "muted", textContent: n === 1 ? "1 level" : `${n} levels` }), levels, el("div", { className: "actions" }, button("Nieuw level", () => { if (result(A.addLevel(room, lvl))) { lvl = A.count(room) - 1; view = [0, 1e6]; note("Dit is een kopie van je level. Bouw ze om."); } refocus(`[data-pick="level/${lvl}"]`); }, { id: "a-level-new", disabled: n >= 8 }), lvl > 0 && button(`Verwijder level ${lvl + 1}`, () => { if (result(A.dropLevel(room, lvl))) lvl--; refocus(`[data-pick="level/${lvl}"]`); }, { id: "a-level-drop" }))),
        el("div", {}, el("p", { id: "a-size", className: "muted", textContent: `${w} tegels breed, ${h} tegels hoog` }), el("div", { className: "actions" }, b("a-wider", "Breder", () => A.resize(room, lvl, 5, 0), w >= 80), b("a-narrow", "Smaller", () => A.resize(room, lvl, -5, 0), w <= 10), b("a-higher", "Hoger", () => A.resize(room, lvl, 0, 2), h >= 80), b("a-lower", "Lager", () => A.resize(room, lvl, 0, -2), h <= 8))));
    }
    function world() {
      const choose = id => () => { worldTool = id; held = null; note(""); refocus(`[data-pick="${id}"]`); }, [type, name] = target();
      const tools = group("Gereedschap", "a-list", pick("Verplaats", null, type === "verplaats", choose("verplaats"), "verplaats"), pick("Gum", null, type === "gum", choose("gum"), "gum"), ...Object.keys(room.tiles).map(k => pick(A.tileLabel(room, k), room.tiles[k].art, worldTool === "tile/" + k, choose("tile/" + k), "tile/" + k)), ...A.names(room).map(n => pick(A.label(room, n) + (A.role(room, n) === "player" ? " (start)" : A.role(room, n) === "goal" ? " (doel)" : ""), room.sprites[n], worldTool === "sprite/" + n, choose("sprite/" + n), "sprite/" + n)));
      const W = flat1().map[0].length, H = flat1().map.length, big = T() === 16; grid = board("a-map", `Level van ${W} kolommen en ${H} rijen`, W, H, 32, { draw: drawWorld, stroke: worldStroke, say: ([x, y]) => tell(`Kolom ${x + 1}, rij ${y + 1}: ${tileText(x, y)}`) });
      const check = (text, id, on, change) => el("label", { className: "choice" }, el("input", { type: "checkbox", id, checked: on, onchange: change }), text);
      const text = (id, label, max) => [el("label", { className: "field", htmlFor: "a-" + id, textContent: label }), el("input", { type: "text", id: "a-" + id, maxLength: max, autocomplete: "off", value: room.texts[id], onchange: e => { result(A.rules(room, { texts: { [id]: e.target.value } })); quick(); } })];
      const back = el("select", { id: "a-back", onchange: e => { result(A.rules(room, { background: Number(e.target.value) })); refocus("#a-back"); } }, ...room.palette.slice(1).map((_, i) => el("option", { value: i + 1, textContent: A.cap(A.color(room, i + 1)) }))); back.value = room.background; const sky = el("select", { id: "a-sky", onchange: e => { result(A.rules(room, { backdrop: e.target.value })); refocus("#a-sky"); } }, el("option", { value: "", textContent: "Geen" }), ...kits().map(k => el("option", { value: k.backdrop, textContent: k.sky }))); sky.value = room.backdrop || ""; if (room.backdrop && !sky.value) { sky.append(el("option", { value: room.backdrop, textContent: "Eigen" })); sky.value = room.backdrop; }
      return [el("div", { className: "a-head" }, el("h2", { id: "a-title", textContent: "Bouw je level" }), bar()), tools, el("div", { className: "a-options" }, check("Toon botsingen", "a-overlay", overlay, e => { overlay = e.target.checked; refocus("#a-overlay"); }), type === "tile" && check("Speler botst tegen deze tegel", "a-solid", room.tiles[name].solid, e => { result(A.solid(room, name, e.target.checked)); refocus("#a-solid"); })), overlay && el("p", { className: "muted", textContent: "Strepen: vaste tegels. Kaders: het deel dat iets kan raken." }),
        type === "sprite" && room.rules === "code" && ["pickup", "enemy"].includes(A.role(room, name)) && el("p", { className: "muted a-tip", textContent: `Wat ${A.label(room, name)} doet, schrijf je in Programmeer: game.onTouch("${A.label(room, name).toLowerCase()}", …)` }),
        big && grow() && sizes(), big ? windowed(grid.canvas) : grid.canvas, ...live(), el("p", { id: "a-keys", className: "muted a-keys", textContent: "Toetsenbord: beweeg met de pijltjes, plaats met de spatiebalk." }),
        el("div", { className: "a-rules" }, el("h2", { textContent: room.rules === "code" ? "Teksten en achtergrond" : "Spelregels" }), el("div", { className: "a-two" }, room.rules !== "code" && el("div", {}, el("label", { className: "field", htmlFor: "a-pickups", textContent: "Voorwerpen nodig om te winnen" }), pickups()), el("div", {}, el("label", { className: "field", htmlFor: "a-back", textContent: big ? "Achtergrondkleur" : "Achtergrond" }), back), kits().length > 0 && el("div", {}, el("label", { className: "field", htmlFor: "a-sky", textContent: "Achtergrondtekening" }), sky)), ...text("intro", "Starttekst", 60), ...text("win", "Tekst bij winst", 26), ...text("lose", "Tekst bij verlies", 26))];
    }
    function paintAll() { clearTimeout(timer); if (!room) return; const at = box.querySelector(".a-list")?.scrollTop || 0; box.replaceChildren(...(tab === "sprites" ? sprites() : world()).filter(Boolean)); box.setAttribute("aria-labelledby", "a-title"); const list = box.querySelector(".a-list"); if (list) list.scrollTop = at; grid.show(); tick = 0; if (tab === "sprites") preview(); }
    box.addEventListener("keydown", e => { if (!(e.ctrlKey || e.metaKey) || e.altKey || /^(INPUT)$/.test(e.target.tagName) && e.target.type === "text") return; const k = e.key.toLowerCase(), f = k === "z" ? e.shiftKey ? redo : undo : k === "y" ? redo : null; if (!f) return; e.preventDefault(); const id = document.activeElement?.id; f(); if (id) $(id)?.focus(); });
    const api = {
      onTab() {}, show(name, first) { tab = name; const next = project(); if (!room || !same(room, next)) { room = next; past.clear(); drafts.clear(); sheet = null; } lvl = Math.min(lvl, A.count(room) - 1); if (!sheet) open("sprite", room.sprites[first] ? first : room.player.sprite); held = null; if (worldTool.includes("/")) { const [t, n] = target(); if (!(t === "tile" ? room.tiles : room.sprites)[n]) worldTool = "verplaats"; } note(tab === "sprites" && drafts.has(key(sheet)) ? A.apply(room, sheet).message : ""); paintAll(); },
      hide() { clearTimeout(timer); box.replaceChildren(); grid = null; }, forget() { room = sheet = null; past.clear(); drafts.clear(); worldTool = "verplaats"; tool = "potlood"; ink = "1"; overlay = gallery = false; lvl = 0; view = [0, 1e6]; }
    };
    return api;
  }
  root.GikAssetPanel = { mount };
})(globalThis);
