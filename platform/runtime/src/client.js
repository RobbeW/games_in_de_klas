/* Start de worker, bewaakt de tijd en controleert elk antwoord. Draait in het afgesloten kader. */
(function (root) {
  "use strict";
  const { explain, loopLine, STUCK } = root.GikMessages, TICK = 100, BUDGET = { hello: 100, load: 20, step: 10, track: 20 };
  function spawn(parts, source, fail) {
    // Extra regels vóór de code zouden regelnummers verschuiven. Daarom staat het begin op dezelfde regel.
    const url = text => URL.createObjectURL(new Blob([text], { type: "text/javascript" })), main = url(parts), code = url("globalThis.gikStart = function (player, game) {" + source + "\n};");
    const worker = new Worker(main); let waiting = null, ticks = 0, budget = BUDGET.hello, dead = false; const queue = [];
    const stop = () => { if (dead) return; dead = true; worker.terminate(); clearInterval(clock); URL.revokeObjectURL(main); URL.revokeObjectURL(code); };
    // Tellen in stapjes: na slaapstand van de computer telt er één stap, niet de hele pauze.
    const clock = setInterval(() => { if (budget && ++ticks > budget) { stop(); fail({ kind: "stuck", line: loopLine(source), text: STUCK }); } }, TICK);
    const next = () => { if (dead || waiting || budget || !queue.length) return; const [message, done] = queue.shift(); waiting = done; ticks = 0; budget = BUDGET[message.type]; worker.postMessage(message); };
    worker.onmessage = ({ data }) => { if (dead) return; const done = waiting; if (!done && !data?.hello) return; waiting = null; budget = 0; if (done) done(data); next(); };
    worker.onerror = e => { e.preventDefault(); if (dead) return; stop(); fail({ kind: "error", line: e.filename === code && e.lineno > 0 ? e.lineno : null, text: explain(e.message || "onbekende fout", true) }); };
    return { stop, ask: (message, done) => { queue.push([message, done]); next(); }, code };
  }
  const num = (v, min, max) => typeof v === "number" && v >= min && v <= max ? v : min;
  function frame(raw, room) {
    const f = raw && typeof raw === "object" ? raw : {};
    const T = room.tileSize, wide = map => Array.isArray(map) && map.length <= 80 && map.length > 0 && map.every(r => typeof r === "string" && r.length === map[0].length && r.length >= 10 && r.length <= 80 && /^[a-z.]+$/.test(r)), max = [80 * T + 50, 80 * T + 50];
    const list = (v, n, ok, make) => Array.isArray(v) ? v.slice(0, n).filter(s => Array.isArray(s) && ok(s)).map(make) : [], known = n => typeof n === "string" && Object.hasOwn(room.sprites, n), at = (x, y) => [num(x, -50, max[0]), num(y, -50, max[1])], words = (t, n) => typeof t === "string" ? t.slice(0, n) : "", thing = ([name, x, y, flip]) => [name, ...at(x, y), flip === true];
    return { x: num(f.x, -50, max[0]), pickups: Math.floor(num(f.pickups, 0, 300)), score: Number.isFinite(f.score) ? num(f.score, -99999, 99999) : null, lives: Number.isFinite(f.lives) ? num(f.lives, 0, 99999) : null, result: ["win", "lose"].includes(f.result) ? f.result : null, events: Array.isArray(f.events) ? f.events.slice(0, 20).filter(e => typeof e === "string") : [],
      feet: Array.isArray(f.feet) ? at(...f.feet) : [0, 0], image: known(f.image) ? f.image : null, flip: f.flip === true, draw: list(f.draw, 300, s => known(s[0]), thing), shots: list(f.shots, 10, s => known(s[0]), thing), says: list(f.says, 12, s => typeof s[2] === "string", ([x, y, t]) => [...at(x, y), words(t, 60)]), effects: list(f.effects, 20, s => ["vuur", "rook", "sterren", "confetti"].includes(s[0]), ([n, x, y]) => [n, ...at(x, y)]),
      dialog: words(f.dialog, 120) || null, level: Math.floor(num(f.level, 1, 8)), levels: Math.floor(num(f.levels, 1, 8)), ...(wide(f.map) ? { map: f.map } : {}), b: f.b === true };
  }
  // Zelfde vorm als de directe aansturing in de losse webversie.
  function driver(parts, source, room, fail) {
    let client = null;
    return {
      start(done) { client?.stop(); client = spawn(parts, source, fail); client.ask({ type: "load", url: client.code, room }, first => {
        // Een tweede vraag: zo valt ook code op die pas na het laden blijft hangen.
        client.ask({ type: "step", n: 0, buttons: [] }, r => done(frame({ ...r, map: r?.map ?? first?.map, events: [first?.events, r?.events].flatMap(e => Array.isArray(e) ? e : []) }, room))); }); }, // de kaart en geluiden van de start zitten in het eerste antwoord
      step(n, buttons, done) { client.ask({ type: "step", n, buttons }, r => done(frame(r, room))); },
      stop() { client?.stop(); }
    };
  }
  function measure(parts, source) {
    return new Promise(ok => {
      const client = spawn(parts, source, problem => ok({ ok: false, ...problem })), path = r => Array.isArray(r?.path) && r.path.length === root.GikProbe.STEPS ? r.path.map(v => num(v, -200, 200)) : Array(root.GikProbe.STEPS).fill(0);
      client.ask({ type: "load", url: client.code }, async () => { const result = await root.GikProbe.jump(run => new Promise(done => client.ask({ type: "track", run }, r => done(path(r))))); client.stop(); ok({ ok: true, ...result }); });
    });
  }
  root.GikClient = { driver, measure };
})(globalThis);
