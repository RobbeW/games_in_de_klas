/* Spelmotor voor de webversie. Volgt de afspraken in platform/contracts/portable-room.md. Kent geen DOM. */
(function (root) {
  "use strict";
  const DT = 1 / 60, MAX = 500, MANY = 240, EFFECTS = ["vuur", "rook", "sterren", "confetti"];
  const clamp = v => Math.max(-MAX, Math.min(MAX, v));

  /* quiet: berichten wachten niet op een knop. Zo kan een test een game uitspelen. */
  function create(room, start, { quiet = false } = {}) {
    const T = room.tileSize || 8, levels = [room, ...room.levels || []]; let map = [...room.map], W = map[0].length, H = map.length;
    const box = (thing, more) => { const art = room.sprites[thing.sprite], w = art[0].length, h = art.length; return { id: thing.id, art, w, h, x: thing.col * T + T / 2 - w / 2, y: (thing.row + 1) * T - h, ...more }; };
    const hero = box(room.player, { vx: 0, vy: 0, speed: room.player.speed, gravity: room.player.gravity, ground: false, wall: false, image: null, flip: false, say: null });
    const actor = a => box(a, { kind: a.kind, bounce: a.bounce, gone: false, sprite: a.sprite, on: false, vx: 0, vy: 0, gravity: 0, ground: false, lives: 1, image: null, flip: false, say: null });
    const actors = room.actors.map(actor), held = new Set(), handlers = [], throwing = [], ticks = [], begins = [], rules = { touch: [], update: [], hit: [] }, events = [];
    let home = [hero.x, hero.y], fresh = true, ready = false, onward = false, placed = 0, effects = [];
    const game = { level: 1, dialogs: [], room, hero, actors, events, zones: [], shots: [], thrown: 0, pickups: 0, needed: room.win.pickups, score: null, lives: null, result: null, steps: 0 };
    const log = (type, id = "") => events.push({ t: Math.round(game.steps * DT * 1000), type, id, x: Math.round((hero.x + hero.w / 2) * 10) / 10, y: Math.round((hero.y + hero.h) * 10) / 10 });
    const solid = (x, y) => x < 0 || y < 0 || x >= W || y >= H || !!room.tiles[map[y][x]]?.solid;
    const cells = (b, ok) => { for (let y = Math.floor(b.y / T); y * T < b.y + b.h; y++) for (let x = Math.floor(b.x / T); x * T < b.x + b.w; x++) if (ok(x, y)) return true; return false; };
    const blocked = (b = hero) => cells(b, solid), meets = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    // Wie op een tegel start, kan meteen springen.
    hero.y += 1; hero.ground = blocked(); hero.y -= 1;
    // x is het midden en y de onderkant. y telt van boven naar beneden.
    const player = {
      get x() { return hero.x + hero.w / 2; }, get y() { return hero.y + hero.h; },
      get vx() { return hero.vx; }, get vy() { return hero.vy; }, set vy(v) { hero.vy = Number(v) || 0; },
      get gravity() { return hero.gravity; }, set gravity(v) { hero.gravity = Number(v) || 0; },
      get speed() { return hero.speed; }, set speed(v) { hero.speed = Math.max(0, Math.min(MAX, Number(v) || 0)); },
      get image() { return hero.image || room.player.sprite; }, set image(v) { const key = sprite(v); if (key) hero.image = key; }, get flip() { return hero.flip; }, set flip(v) { hero.flip = !!v; },
      onGround: () => hero.ground && hero.vy >= 0, onWall: () => hero.wall, say(text, ms) { hero.say = speech(text, ms); },
      toStart() { [hero.x, hero.y] = home; hero.vx = hero.vy = 0; moved = true; },
      throw(name) {
        const key = sprite(name); if (!key || game.shots.length >= 10 || game.result) return; const art = room.sprites[key], w = art[0].length, h = art.length;
        game.shots.push({ sprite: key, art, w, h, x: hero.x + hero.w / 2 + (face > 0 ? 0 : -w), y: hero.y + (hero.h - h) / (h > hero.h ? 1 : 2), vx: face * 200, flip: face < 0 }); game.thrown++; log("throw", key);
      }
    };
    // Namen zoals de leerling ze ziet: hoofdletters en koppeltekens maken niet uit.
    const plain = v => String(v).trim().toLowerCase().replace(/-/g, " "), same = (key, name) => plain(key) === name || plain(room.labels?.[key] ?? "") === name, sprite = name => Object.keys(room.sprites).find(k => same(k, plain(name)));
    const whole = v => Math.max(-99999, Math.min(99999, Number(v) || 0)), end = (result, id) => { if (!game.result) { game.result = result; log(result, id); } };
    const shows = fn => { if (/\bgame\s*\.\s*score\b/.test(Function.prototype.toString.call(fn))) game.score ??= 0; };
    let moved = false, face = 1; const speed = v => clamp(Number(v) || 0);
    const place = (a, x, y) => { const old = [a.x, a.y]; a.x = x; a.y = y; if (!Number.isFinite(x + y) || blocked(a)) [a.x, a.y] = old; }; // in een muur zetten kan niet
    const speech = (text, ms) => { const t = String(text ?? "").slice(0, 60); return t ? { text: t, until: game.steps + Math.round(Math.max(100, Math.min(10000, Number(ms) || 2000)) / 1000 / DT) } : null; };
    const thing = a => a.me ||= Object.freeze({
      get x() { return a.x + a.w / 2; }, set x(v) { place(a, Number(v) - a.w / 2, a.y); }, get y() { return a.y + a.h; }, set y(v) { place(a, a.x, Number(v) - a.h); },
      get vx() { return a.vx; }, set vx(v) { a.vx = speed(v); }, get vy() { return a.vy; }, set vy(v) { a.vy = speed(v); },
      get gravity() { return a.gravity; }, set gravity(v) { a.gravity = Number(v) || 0; }, get lives() { return a.lives; }, set lives(v) { a.lives = Math.max(0, whole(v)); },
      get image() { return a.image || a.sprite; }, set image(v) { const key = sprite(v); if (key) a.image = key; }, get flip() { return a.flip; }, set flip(v) { a.flip = !!v; },
      onGround: () => a.ground && a.vy >= 0, say(text, ms) { a.say = speech(text, ms); },
      remove(effect) { if (a.gone) return; a.gone = true; if (EFFECTS.includes(effect)) effects.push([effect, a.x + a.w / 2, a.y + a.h / 2]); if (a.kind === "pickup") game.pickups++; log(a.kind === "enemy" ? "defeat" : "pickup", a.id); }
    });
    const everything = [room, ...room.levels || []].flatMap(l => l.actors);
    /* Zet een tekening op een plek uit game.tiles, of bij de speler of een ander voorwerp. */
    function put(name, where) {
      const key = sprite(name); if (!key || !where || game.result) return; if (actors.reduce((n, a) => n + !a.gone, 0) >= MANY) throw new Error(`Er staan al ${MANY} voorwerpen in je level. Stopt je lus wel?`);
      const old = everything.find(a => a.sprite === key), a = actor({ id: `${key}-p${++placed}`, kind: old && old.kind !== "goal" ? old.kind : "pickup", bounce: old?.bounce ?? 120, sprite: key, col: where.col ?? 0, row: where.row ?? 0 });
      if (Number.isInteger(where.col) && map[where.row]?.[where.col] !== undefined) { map[where.row] = map[where.row].slice(0, where.col) + "." + map[where.row].slice(where.col + 1); fresh = true; } else { a.x = Number(where.x) - a.w / 2; a.y = Number(where.y) - a.h; if (!Number.isFinite(a.x + a.y)) return; }
      actors.push(a); if (ready) { bind(a); a.on = over(a); } return thing(a);
    }
    const rule = kind => (name, handler) => { if (typeof handler === "function") { rules[kind].push([plain(name), handler]); shows(handler); } };
    const board = {
      onPress(button, handler) { if (["A", "B"].includes(button) && typeof handler === "function") { (button === "A" ? handlers : throwing).push(handler); shows(handler); } },
      onTouch: rule("touch"), onUpdate(name, handler) { if (typeof name === "function") { ticks.push(name); shows(name); } else rule("update")(name, handler); }, onHit: rule("hit"),
      onTile(name, handler) { if (typeof handler === "function") { const n = plain(name); game.zones.push({ keys: Object.keys(room.tiles).filter(k => plain(room.tiles[k].id) === n), handler, on: false }); shows(handler); } },
      onLevel(handler) { if (typeof handler === "function") { begins.push(handler); shows(handler); } },
      get level() { return game.level; }, get levels() { return levels.length; }, nextLevel() { if (game.result || onward) return; if (game.level >= levels.length) return end("win"); onward = moved = true; },
      tiles(name) { const n = plain(name), out = []; map.forEach((row, y) => { for (let x = 0; x < W; x++) if (row[x] !== "." && plain(room.tiles[row[x]].id) === n) out.push(Object.freeze({ col: x, row: y, x: x * T + T / 2, y: (y + 1) * T })); }); return out; },
      things(name) { const n = plain(name); return actors.filter(a => !a.gone && same(a.sprite, n)).map(thing); }, place: put,
      splash(text) { const t = String(text ?? "").slice(0, 120); if (t && !game.result) { if (!quiet && game.dialogs.length < 20) game.dialogs.push(t); log("splash", t); } },
      random(from, to) { const a = Number(from) || 0, b = Number(to) || 0, low = Math.ceil(Math.min(a, b)); return low + Math.floor(Math.random() * (Math.floor(Math.max(a, b)) - low + 1)); },
      shake() { log("shake"); }, sound(name) { log("sound", plain(name).slice(0, 12)); },
      get score() { return game.score ?? 0; }, set score(v) { game.score = whole(v); },
      get lives() { return game.lives ?? 0; }, set lives(v) { const now = Math.max(0, whole(v)); if (game.lives !== null && now < game.lives) log("hurt"); game.lives = now; },
      win() { end("win"); }, lose() { end("lose"); }
    };
    start(player, board);
    // Wat de leerling zelf programmeert, vervangt het vaste gedrag. In een kamer met rules "code" doet enkel het doel vanzelf iets.
    const mine = (a, kind) => rules[kind].filter(([name]) => same(a.sprite, name)).map(t => t[1]);
    function bind(a) { a.rules = mine(a, "touch"); a.updates = mine(a, "update"); a.hits = mine(a, "hit"); }
    const meet = a => { if (!a.on) { a.on = true; for (const f of a.rules) f(thing(a)); } };

    const over = a => meets(hero, a);
    // Een versiering raak je door erin te staan, een vaste tegel door ertegen of erop te staan.
    const treads = z => { const is = hard => (x, y) => { const k = map[y]?.[x]; return z.keys.includes(k) && !!room.tiles[k].solid === hard; }, { x, y, w, h } = hero; return cells(hero, is(false)) || cells({ x: x - 1, y, w: w + 2, h }, is(true)) || cells({ x, y: y - 1, w, h: h + 2 }, is(true)); };
    /* Verplaatst iets langs één as, tot tegen een muur. Geeft false bij een muur. */
    function slide(b, axis, size, d) {
      for (let n = Math.ceil(Math.abs(d) / 4), i = 0; i < n; i++) { b[axis] += d / n; if (blocked(b)) { b[axis] = d > 0 ? Math.floor((b[axis] + b[size]) / T) * T - b[size] : Math.ceil(b[axis] / T) * T; return false; } } return true;
    }
    function live() {
      for (const f of ticks) if (!game.result) f();
      for (const a of actors) { for (const f of a.updates) if (!a.gone && !game.result) f(thing(a)); if (a.gone || game.result) continue; if (a.gravity) { a.vy = speed(a.vy + a.gravity * DT); a.ground = false; if (!slide(a, "y", "h", a.vy * DT)) { a.ground = a.vy >= 0; a.vy = 0; } if (a.vx && !slide(a, "x", "w", a.vx * DT)) a.vx = 0; continue; } if (a.vx && !slide(a, "x", "w", a.vx * DT)) a.vx = 0; if (a.vy && !slide(a, "y", "h", a.vy * DT)) a.vy = 0; }
      const flies = s => {
        if (blocked(s)) return false;
        for (let i = 0; i < 2; i++) { const free = slide(s, "x", "w", s.vx * DT / 2), a = !game.result && actors.find(a => !a.gone && a.hits.length && meets(s, a)); if (a) { for (const f of a.hits) f(thing(a)); return false; } if (!free) return false; } return true;
      }, out = new Set(game.shots.slice().filter(s => !flies(s))); game.shots = game.shots.filter(s => !out.has(s)); // een worp uit onHit telt mee
      if (moved) settle();
    }
    const settle = () => { moved = false; for (const a of actors) a.on = over(a); for (const z of game.zones) z.on = treads(z); }; // wat op de startplaats staat, telt pas na opnieuw aanraken
    /* Naar het volgende level: nieuwe kaart en voorwerpen, zelfde regels, score en levens. */
    function enter() {
      onward = false; game.level++; const l = levels[game.level - 1], b = box({ ...room.player, ...l.player }); map = [...l.map]; W = map[0].length; H = map.length; fresh = true; actors.splice(0, actors.length, ...l.actors.map(actor)); game.shots = []; effects = [];
      hero.x = b.x; hero.y = b.y; home = [b.x, b.y]; hero.vx = hero.vy = 0; hero.say = null; hero.y += 1; hero.ground = blocked(); hero.y -= 1; begin(); log("level", String(game.level));
    }
    const begin = () => { for (const f of begins) f(); actors.forEach(bind); ready = true; settle(); };
    function touch(a) {
      if (a.rules.length) meet(a);
      else if (room.rules === "code" && a.kind !== "goal") return;
      else if (a.kind === "pickup") { a.gone = true; game.pickups++; log("pickup", a.id); }
      else if (a.kind === "goal") { if (room.rules === "code" || game.pickups >= game.needed) { game.result = "win"; log("win", a.id); } }
      else if (hero.vy > 0 && hero.y + hero.h <= a.y + a.h / 2) { a.gone = true; hero.vy = -a.bounce; log("defeat", a.id); }
      else { game.result = "lose"; log("lose", a.id); }
    }
    game.button = (name, down) => {
      if (down && !held.has(name) && game.dialogs.length && (name === "a" || name === "b")) { held.add(name); game.dialogs.shift(); return; } // eerst het bericht weg
      if (down && !held.has(name) && name === "a" && !game.result) { const before = hero.vy; for (const h of handlers) h(); log(hero.vy === before ? "no-jump" : "jump"); }
      if (down && !held.has(name) && name === "b" && !game.result) for (const h of throwing) h();
      down ? held.add(name) : held.delete(name);
    };
    game.step = () => {
      game.steps++; // de klok loopt door, ook na het einde
      if (game.result || game.dialogs.length) return;
      if (actors.length > MANY) actors.splice(0, actors.length, ...actors.filter(a => !a.gone)); // verdwenen voorwerpen opruimen
      live(); if (game.result) return; if (onward) return enter();
      const ovy = clamp(hero.vy), wasGround = hero.ground;
      hero.vx = ((held.has("right") ? 1 : 0) - (held.has("left") ? 1 : 0)) * hero.speed; if (hero.vx) face = Math.sign(hero.vx);
      hero.vy = clamp(hero.vy + hero.gravity * DT); hero.ground = false;
      const dx = hero.vx * DT, dy = (ovy + hero.vy) / 2 * DT, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 4));
      let goX = true, goY = true; hero.wall = false;
      moved = false;
      for (let i = 0; i < n && !game.result && !moved; i++) {
        if (goX && dx) { hero.x += dx / n; if (blocked()) { hero.x = dx > 0 ? Math.floor((hero.x + hero.w) / T) * T - hero.w : Math.ceil(hero.x / T) * T; goX = false; hero.wall = true; } }
        if (goY && dy) {
          hero.y += dy / n;
          if (blocked()) { hero.y = dy > 0 ? Math.floor((hero.y + hero.h) / T) * T - hero.h : Math.ceil(hero.y / T) * T; hero.ground = dy > 0; hero.vy = 0; goY = false; }
        }
        for (const a of actors) { if (a.gone || game.result || moved) continue; if (over(a)) touch(a); else a.on = false; }
        for (const z of game.zones) { if (game.result || moved) break; if (!treads(z)) z.on = false; else if (!z.on) { z.on = true; z.handler(); } }
      }
      if (onward && !game.result) return enter();
      if (moved) settle();
      if (hero.ground && !wasGround) log("land");
    };
    // Wat het scherm nodig heeft naast de speler. De kaart gaat enkel mee als ze veranderde.
    game.look = () => {
      const says = [hero, ...actors.filter(a => !a.gone)].filter(b => b.say && b.say.until > game.steps).map(b => [b.x + b.w / 2, b.y, b.say.text]), out = { draw: actors.filter(a => !a.gone).map(a => [a.image || a.sprite, a.x + a.w / 2, a.y + a.h, a.flip]), shots: game.shots.map(s => [s.sprite, s.x, s.y, s.flip]), b: throwing.length > 0, image: hero.image, flip: hero.flip, feet: [hero.x + hero.w / 2, hero.y + hero.h], says, dialog: game.result ? null : game.dialogs[0] ?? null, effects, level: game.level, levels: levels.length, ...(fresh ? { map: [...map] } : {}) };
      fresh = false; effects = []; return out;
    };
    if (begins.length || placed) begin(); else { actors.forEach(bind); ready = true; }
    return game;
  }

  function replay(room, start, trace) {
    const game = create(room, start), end = trace.at(-1).t + 500;
    let i = 0;
    while (game.steps * DT * 1000 < end) {
      while (i < trace.length && trace[i].t <= game.steps * DT * 1000) { game.button(trace[i].button, trace[i].down); i++; }
      game.step();
    }
    return game.events;
  }
  root.GikEngine = { DT, create, replay };
})(globalThis);
