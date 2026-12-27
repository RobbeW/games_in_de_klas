/* Tekeningen, beelden en level bewerken zonder scherm. Elke functie geeft een nieuwe, gecontroleerde kamer of een Nederlandse melding.
   Verwijzingen (tekeningnamen, tegelletters en ID's van voorwerpen) blijven gelijk bij tekenen, hernoemen en verplaatsen. */
(function (root) {
  "use strict";
  const FRAMES = 8, SPEEDS = { 400: "Traag", 200: "Gewoon", 120: "Snel" }, clone = v => structuredClone(v), size = room => room.tileSize || 8;
  const NAMES = { "#FFFFFF": "wit", "#FF2121": "rood", "#E5DEFF": "lichtpaars", "#FF8135": "oranje", "#F5B82E": "goud", "#249CA3": "blauwgroen", "#78DC52": "groen", "#003FAD": "donkerblauw", "#38E8FF": "lichtblauw", "#5200FF": "paars", "#D8D3E6": "lichtgrijs", "#625B70": "grijs", "#C9BFFF": "lila", "#4A4456": "donkergrijs", "#160033": "nachtblauw", "#FF93C4": "roze", "#FFF609": "geel", "#87F2FF": "hemelsblauw", "#8E2EC4": "paars", "#A4839F": "grijspaars", "#5C406C": "donkerpaars", "#E5CDC4": "beige", "#91463D": "bruin", "#000000": "zwart" };
  const color = (room, i) => NAMES[room.palette[i].toUpperCase()] || `kleur ${i}`, cap = s => s[0].toUpperCase() + s.slice(1);
  const PLURAL = { pickup: "Voorwerp", enemy: "Vijand", goal: "Doel" }, START = { kristal: "pickup", robot: "enemy", schip: "goal", vlag: "goal", alien: "enemy", barbaar: "enemy", baas: "enemy", steen: "enemy", vuurbal: "enemy" };
  const label = (room, name) => room.labels?.[name] || cap(name.replace(/-/g, " ")), tileLabel = (room, key) => cap(room.tiles[key].id.replace(/-/g, " "));
  const framesOf = room => new Set(Object.values(room.animations || {}).flatMap(a => a.frames)), names = room => Object.keys(room.sprites).filter(n => !framesOf(room).has(n));
  const role = (room, name) => name === room.player.sprite ? "player" : [room, ...room.levels || []].flatMap(l => l.actors).find(a => a.sprite === name)?.kind || START[name] || (name.startsWith("vijand") ? "enemy" : name.startsWith("doel") ? "goal" : "pickup");

  /* ---------- Tekenvel ---------- */
  // Een vel is het raster waarop de leerling tekent. De kamer bewaart enkel het getekende deel.
  const blank = size => Array(size).fill(".".repeat(size));
  function sheet(room, type, name) {
    if (type === "tile") return { type, name, size: size(room), ms: 200, frames: [[...room.tiles[name].art]] };
    const a = room.animations?.[name], arts = [name, ...(a?.frames || [])].map(n => room.sprites[n]), h = arts[0].length, w = arts[0][0].length, big = Math.max(w, h) > 16 || size(room) === 16 && name === room.player.sprite ? 32 : 16, left = Math.floor((big - w) / 2), side = ".".repeat(left);
    return { type, name, size: big, ms: a?.ms || 200, frames: arts.map(rows => [...Array(big - h).fill(".".repeat(big)), ...rows.map(r => (side + r).padEnd(big, "."))]) };
  }
  const setPixels = (grid, cells, c) => { const g = grid.map(r => [...r]); for (const [x, y] of cells) if (g[y]?.[x] !== undefined) g[y][x] = c; return g.map(r => r.join("")); };
  function line([x0, y0], [x1, y1]) { const out = [], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) out.push([Math.round(x0 + (x1 - x0) * i / (n || 1)), Math.round(y0 + (y1 - y0) * i / (n || 1))]); return out; }
  function fill(grid, x, y, c) { const from = grid[y][x], seen = new Set(), todo = [[x, y]]; if (from === c) return grid; while (todo.length) { const [a, b] = todo.pop(), k = a + "," + b; if (seen.has(k) || grid[b]?.[a] !== from) continue; seen.add(k); todo.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } return setPixels(grid, [...seen].map(k => k.split(",").map(Number)), c); }
  const mirror = grid => grid.map(r => [...r].reverse().join(""));

  const area = (room, thing) => { const T = size(room), art = room.sprites[thing.sprite], w = art[0].length, h = art.length; return { x: thing.col * T + T / 2 - w / 2, y: (thing.row + 1) * T - h, w, h }; };
  const things = room => [{ ...room.player, kind: "player" }, ...room.actors];
  const covers = (room, thing, col, row) => { const T = size(room), a = area(room, thing); return a.x < (col + 1) * T && a.x + a.w > col * T && a.y < (row + 1) * T && a.y + a.h > row * T; };
  const at = (room, col, row) => things(room).reverse().find(t => covers(room, t, col, row));
  function trouble(whole) { // eerste ding dat niet op zijn plaats past
    const T = size(whole); for (const room of levels(whole)) for (const t of things(room)) { const a = area(room, t); if (a.x < 0 || a.y < 0 || a.x + a.w > room.map[0].length * T) return { thing: t, why: "steekt buiten het level" }; for (let y = Math.floor(a.y / T); y <= t.row; y++) for (let x = Math.floor(a.x / T); x * T < a.x + a.w; x++) if (room.tiles[room.map[y][x]]?.solid) return { thing: t, why: "raakt een muur" }; }
  }
  /* Eén level als gewone kamer: eigen kaart, startplaats en voorwerpen, gedeelde tekeningen. */
  const level = (room, i = 0) => { const { levels: more, ...flat } = room, l = i && more[i - 1]; return l ? { ...flat, map: l.map, actors: l.actors, player: { ...room.player, ...l.player } } : flat; };
  const levels = room => [room, ...room.levels || []].map((_, i) => level(room, i)), count = room => 1 + (room.levels?.length || 0);
  /* Voert een bewerking uit op één level en zet het resultaat terug in de hele kamer. */
  function on(room, i, change) {
    const r = change(level(room, i)); if (!r.room || !room.levels) return r; const { map, actors, player, ...rest } = r.room, had = new Set(level(room, i).actors.map(a => a.id)), others = room.levels.map((l, n) => n + 1 === i ? [] : l.actors.map(a => a.id)).concat(i ? room.actors.map(a => a.id) : []).flat();
    const mine = actors.map(a => had.has(a.id) || !others.includes(a.id) ? a : { ...a, id: nextId([...others, ...had, ...Object.values(room.tiles).map(t => t.id)], a.sprite) });
    const next = i ? { ...rest, map: room.map, actors: room.actors, player: room.player, levels: room.levels.map((l, n) => n + 1 === i ? { map, player: { col: player.col, row: player.row }, actors: mine } : l) } : { ...rest, map, actors: mine, player, levels: room.levels }, d = done(next); return d.room ? { ...r, room: d.room } : d;
  }
  function addLevel(room, i) { // een kopie van het gekozen level is een veilig begin
    if (count(room) >= 8) return { message: "Je game heeft al 8 levels." }; const l = level(room, i), next = clone(room), used = levels(room).flatMap(x => x.actors.map(a => a.id)).concat(Object.values(room.tiles).map(t => t.id)), goal = clone(l.actors.find(a => a.kind === "goal")); goal.id = nextId(used, goal.sprite); next.levels = [...next.levels || [], { map: [...l.map], player: { col: l.player.col, row: l.player.row }, actors: [goal] }]; return done(next);
  }
  function dropLevel(room, i) { if (!i) return { message: "Level 1 kun je niet verwijderen." }; const next = clone(room); next.levels.splice(i - 1, 1); if (!next.levels.length) delete next.levels; return done(next); }
  /* Breder groeit rechts, hoger groeit bovenaan. Zo blijft de grond waar ze is. */
  function resize(room, i, cols, rows) {
    return on(room, i, l => { const w = l.map[0].length, h = l.map.length, W = Math.max(10, Math.min(80, w + cols)), H = Math.max(8, Math.min(80, h + rows)); if (W === w && H === h) return { message: cols ? cols > 0 ? "Een level is hoogstens 80 tegels breed." : "Een level is minstens 10 tegels breed." : rows > 0 ? "Een level is hoogstens 80 tegels hoog." : "Een level is minstens 8 tegels hoog." };
      const next = clone(l), dy = H - h, cut = dy < 0 ? l.map.slice(0, -dy) : []; if (things(l).some(t => t.col >= W || t.row + dy < 0) || cut.some(r => /[^.]/.test(r)) || W < w && l.map.some((r, y) => [...r.slice(W)].some(c => c !== "." && (y < h - 2 || c !== r[W - 1])))) return { message: "In dat stuk staat nog iets. Maak het eerst leeg." };
      next.map = (dy < 0 ? next.map.slice(-dy) : [...Array(dy).fill(".".repeat(w)), ...next.map]).map(r => W < w ? r.slice(0, W) : r + r[w - 1].repeat(W - w)); for (const t of [next.player, ...next.actors]) t.row += dy; return done(next); });
  }
  const spot = t => `kolom ${t.col + 1}, rij ${t.row + 1}`;
  function done(room, text = t => `${label(room, t.thing.sprite)} past niet op ${spot(t.thing)}: ${t.thing.kind === "player" ? "je speler" : "de tekening"} ${t.why}.`) {
    const t = trouble(room); if (t) return { message: text(t) }; const errors = root.PortableRoom.check(room); return errors.length ? { message: errors[0] } : { room };
  }

  /* Het getekende deel van alle beelden samen: zo groot is de sprite in het spel. */
  function bounds(list) { let l = Infinity, r = -1, t = Infinity, b = -1; for (const f of list) f.forEach((row, y) => [...row].forEach((c, x) => { if (c !== ".") { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); } })); return r < 0 ? null : { x: l, y: t, w: r - l + 1, h: b - t + 1 }; }
  /* Zet een vel om naar de kamer. Bij een animatie krijgen alle beelden dezelfde maat, zodat de botsingsdoos niet springt. */
  function apply(room, s) {
    const next = clone(room); if (s.type === "tile") { next.tiles[s.name].art = [...s.frames[0]]; return done(next); }
    if (s.frames.some(f => f.every(r => /^\.*$/.test(r)))) return { message: "Teken in elk beeld minstens één pixel. Tot dan houdt je spel de vorige tekening." };
    const { x, y, w, h } = bounds(s.frames);
    const cut = s.frames.map(f => f.slice(y, y + h).map(row => row.slice(x, x + w))), old = next.animations?.[s.name]?.frames || [], extra = cut.slice(1).map((_, i) => `${s.name}-beeld-${i + 2}`);
    old.forEach(n => delete next.sprites[n]); next.sprites[s.name] = cut[0]; extra.forEach((n, i) => { next.sprites[n] = cut[i + 1]; });
    const all = { ...next.animations }; delete all[s.name]; if (extra.length) all[s.name] = { frames: extra, ms: s.ms }; if (Object.keys(all).length) next.animations = all; else delete next.animations;
    return done(next, p => `Deze tekening is te groot voor ${spot(p.thing)}: ${label(next, p.thing.sprite)} ${p.why}. Teken kleiner of verplaats ${label(next, p.thing.sprite)} eerst in Wereld. Tot dan houdt je spel de vorige tekening.`);
  }
  /* De naam van een tegel is haar ID: die staat in de code bij game.onTile. */
  function renameTile(room, key, text) {
    const id = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^[^a-z]+|-+$/g, "").slice(0, 20).replace(/-+$/, ""); if (!id) return { message: "Geef de tegel een naam met minstens één letter." };
    const next = clone(room), used = [room.player.id, ...levels(room).flatMap(l => l.actors.map(a => a.id)), ...Object.keys(room.tiles).filter(k => k !== key).map(k => room.tiles[k].id)]; next.tiles[key].id = used.includes(id) ? free(used, id) : id; return done(next);
  }
  function rename(room, name, text) { const next = clone(room), all = { ...next.labels }; text = text.trim(); if (text) all[name] = text; else delete all[name]; if (Object.keys(all).length) next.labels = all; else delete next.labels; return done(next); }
  const free = (used, base) => { let i = 1; const taken = new Set(used); while (taken.has(`${base}-${i}`)) i++; return `${base}-${i}`; };
  const nextId = (used, base) => `${base}-${1 + Math.max(0, ...used.map(id => id.startsWith(base + "-") ? Number(id.slice(base.length + 1)) || 0 : 0))}`; // een verwijderd nummer komt niet terug zolang een hoger nummer bestaat
  function addSprite(room, kind) {
    if (names(room).length >= 16) return { message: "Je hebt al 16 tekeningen. Pas een bestaande aan." };
    const next = clone(room), base = kind === "enemy" ? "vijand" : "voorwerp", name = free(Object.keys(room.sprites), base); const twice = art => size(room) === 16 ? art.flatMap(r => { const w = [...r].map(c => c + c).join(""); return [w, w]; }) : art, ink = size(room) === 16 ? "8" : "2"; next.sprites[name] = twice(kind === "enemy" ? ["22222222", "21222212", "22222222", "22222222", "21111112", "22222222"].map(r => r.replaceAll("2", ink)) : ["..55..", ".5555.", "555555", "555555", ".5555.", "..55.."]); return { ...done(next), name };
  }
  function addTile(room) {
    const key = [..."abcdefghijklmnopqrstuvwxyz"].find(k => !room.tiles[k]); if (Object.keys(room.tiles).length >= 12) return { message: "Je hebt al 12 tegels. Pas een bestaande aan." };
    const next = clone(room); next.tiles[key] = { id: free(Object.values(room.tiles).map(t => t.id), "tegel"), solid: true, art: Array.from({ length: size(room) }, (_, y) => Array.from({ length: size(room) }, (_, x) => [x, y].some(v => !v || v === size(room) - 1) ? "c" : "b").join("")) }; return { ...done(next), name: key };
  }

  /* Zet een tekening of tegel uit de galerij in de kamer, met haar beelden. */
  function take(room, kit, type, key) {
    if (type === "tile") { const t = kit.tiles[key], same = Object.keys(room.tiles).find(k => room.tiles[k].art.join() === t.art.join()); if (same) return { room, name: same }; const r = addTile(room); if (!r.room) return r; Object.assign(r.room.tiles[r.name], clone(t)); const used = levels(room).flatMap(l => l.actors.map(a => a.id)).concat(room.player.id, Object.values(room.tiles).map(t => t.id)); if (used.includes(t.id)) r.room.tiles[r.name].id = free(used, t.id); return { ...done(r.room), name: r.name }; }
    if (room.sprites[key]) return { message: `${label(room, key)} zit al in je game.` }; if (names(room).length >= 16) return { message: "Je hebt al 16 tekeningen. Pas een bestaande aan." };
    const next = clone(room), a = kit.animations[key]; for (const n of [key, ...a?.frames || []]) next.sprites[n] = clone(kit.sprites[n]); if (a) next.animations = { ...next.animations, [key]: clone(a) }; return { ...done(next), name: key };
  }
  /* Geeft de speler een andere tekening. De oude blijft bestaan. */
  function hero(room, name) { if (levels(room).some(l => l.actors.some(a => a.sprite === name))) return { message: `${label(room, name)} staat al als voorwerp in je level. Wis dat eerst in Wereld.` }; const next = clone(room); next.player.sprite = name; return done(next, t => `${label(room, t.thing.sprite)} past niet op de startplaats: je speler ${t.why}. Verplaats eerst je speler in Wereld.`); }

  /* ---------- Level ---------- */
  function setTiles(room, cells, key) {
    const next = clone(room), g = next.map.map(r => [...r]); let stop = null;
    for (const [x, y] of cells) { if (g[y]?.[x] === undefined) continue; const t = key !== "." && room.tiles[key].solid && at(room, x, y); if (t) stop = t; else g[y][x] = key; }
    next.map = g.map(r => r.join("")); const note = stop && `${label(room, stop.sprite)} staat op ${spot(stop)}. Verplaats die eerst.`; const r = done(next); return note && r.room ? { ...r, note } : r;
  }
  function put(room, name, col, row) {
    const next = clone(room), kind = role(room, name), here = at(room, col, row);
    if (kind === "player") { next.player.col = col; next.player.row = row; return done(next); }
    const goal = kind === "goal" && next.actors.find(a => a.kind === "goal"); if (goal) { Object.assign(goal, { col, row, sprite: name }); return done(next); }
    if (here && here.col === col && here.row === row) return { message: `Op ${spot(here)} staat al ${label(room, here.sprite)}.` };
    next.actors.push({ id: nextId([...next.actors.map(a => a.id), ...Object.values(next.tiles).map(t => t.id)], name), kind, sprite: name, col, row, ...(kind === "enemy" ? { bounce: room.actors.find(a => a.kind === "enemy")?.bounce ?? 120 } : {}) }); return done(next);
  }
  function move(room, id, col, row) { const next = clone(room), t = id === next.player.id ? next.player : next.actors.find(a => a.id === id); t.col = col; t.row = row; return done(next); }
  function erase(room, col, row) {
    const t = at(room, col, row), next = clone(room); if (!t) return setTiles(room, [[col, row]], "."); if (t.kind === "player") return { message: "Je speler kun je niet wissen. Verplaats hem met Verplaats." };
    if (t.kind === "goal" && room.actors.filter(a => a.kind === "goal").length === 1) return { message: "Je spel heeft een doel nodig. Verplaats het met Verplaats." };
    next.actors = next.actors.filter(a => a.id !== t.id); const left = next.actors.filter(a => a.kind === "pickup").length, r = {}; if (next.win.pickups > left) { next.win.pickups = left; r.note = `Je speler moet nu ${left} ${left === 1 ? "voorwerp" : "voorwerpen"} pakken. Kijk je starttekst na.`; } return { ...done(next), ...r };
  }
  function solid(room, key, on) { const next = clone(room); next.tiles[key].solid = on; return done(next, t => `Dat kan nog niet: ${label(next, t.thing.sprite)} staat in deze tegel op ${spot(t.thing)}. Verplaats die eerst.`); }
  function rules(room, change) { const next = clone(room); if (change.texts) next.texts = { ...next.texts, ...change.texts }; if (change.pickups !== undefined) next.win.pickups = change.pickups; if (change.background) next.background = change.background; if (change.backdrop) next.backdrop = change.backdrop; else if (change.backdrop === "") delete next.backdrop; const r = done(next); return change.pickups !== undefined && r.room ? { ...r, note: "Kijk je starttekst na: klopt het aantal nog?" } : r; }

  /* ---------- Ongedaan maken ---------- */
  // Eén geschiedenis voor tekenen en bouwen samen. Elke stap onthoudt waar de wijziging gebeurde.
  function history(max = 100) {
    let past = [], next = [];
    return { push(e) { past.push(e); if (past.length > max) past.shift(); next = []; }, undo() { const e = past.pop(); if (e) next.push(e); return e; }, redo() { const e = next.pop(); if (e) past.push(e); return e; }, clear() { past = []; next = []; }, get can() { return { undo: past.length > 0, redo: next.length > 0 }; } };
  }
  root.GikAssets = { bounds, FRAMES, SPEEDS, ROLE: { player: "Speler", ...PLURAL }, color, cap, label, tileLabel, names, role, sheet, blank, setPixels, line, fill, mirror, area, things, at, apply, rename, renameTile, addSprite, addTile, setTiles, put, move, erase, solid, rules, history, size, level, levels, count, on, addLevel, dropLevel, resize, take, hero };
})(globalThis);
