/* Spelscherm voor het voorbeeldvenster en beide webversies: tekenen, knoppen, geluid, pauze en herstart. */
(function (root) {
  "use strict";
  const DT = 1 / 60;
  // Vooraf vastgelegd: een element van de leerling met een vreemde naam kan document.… overschrijven.
  const find = Document.prototype.getElementById.bind(document), make = Document.prototype.createElement.bind(document);
  const SOUND = { jump: [[260, 520, .12]], pickup: [[660, 660, .07], [990, 990, .1]], defeat: [[300, 90, .16]], win: [[523, 523, .1], [659, 659, .1], [784, 784, .2]], lose: [[300, 220, .16], [200, 110, .25]], hurt: [[240, 140, .14]], throw: [[700, 300, .08]], "sound-boem": [[180, 40, .3]], "sound-munt": [[988, 988, .07], [1319, 1319, .16]], "sound-raak": [[240, 140, .14]], "sound-toeter": [[392, 392, .1], [392, 392, .1], [523, 523, .2]] };
  for (const [name, from] of [["spring", "jump"], ["win", "win"], ["verlies", "lose"], ["gooi", "throw"], ["versla", "defeat"]]) SOUND["sound-" + name] = SOUND[from];
  // Pixelletters voor levens en score, 5 bij 7. Elk getal is een rij van 5 bits.
  const FONT = { 0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12], "−": [0, 0, 0, 31, 0, 0, 0], ",": [0, 0, 0, 0, 12, 4, 8], "×": [0, 17, 10, 4, 10, 17, 0] }, HEART = [54, 127, 127, 127, 62, 28, 8];
  const BITS = { vuur: ["#FFF609", "#FF8135", "#FF2121"], rook: ["#E5CDC4", "#A4839F", "#5C406C"], sterren: ["#FFFFFF", "#FFF609", "#87F2FF"], confetti: ["#FF2121", "#FFF609", "#78DC52", "#249CA3", "#FF93C4"] };
  function mount({ room, driver, onStatus = () => {} }) {
    const el = (tag, cls, text, parent) => { const n = make(tag); n.className = "gik-" + cls; if (text) n.textContent = text; parent.append(n); return n; };
    const box = find("game") || document.body.appendChild(Object.assign(make("div"), { id: "game" }));
    const top = el("p", "top", "", box), count = el("span", "count", "", top), mute = el("button", "sound", "Zet geluid uit", top); mute.type = "button";
    const stage = el("div", "stage", "", box); stage.tabIndex = 0; stage.setAttribute("role", "group"); stage.setAttribute("aria-label", "Speelveld. Beweeg met de pijltjes, spring met A en pauzeer met Escape.");
    const canvas = el("canvas", "canvas", "", stage); canvas.width = 160; canvas.height = 120; canvas.setAttribute("aria-hidden", "true");
    const play = el("button", "play", "Speel", stage); play.type = "button";
    const says = el("div", "says", "", stage), dialog = el("div", "dialog", "", stage), end = el("p", "end", "", stage); says.setAttribute("aria-hidden", "true"); dialog.hidden = end.hidden = true;
    const status = el("p", "status", room.texts.intro, box); status.setAttribute("role", "status"); const heard = el("p", "sr", "", box); heard.setAttribute("role", "status");
    const pad = el("div", "touch", "", box), arrows = el("div", "arrows", "", pad), acts = el("div", "arrows", "", pad), ctx = canvas.getContext("2d");
    const buttons = [["left", "←", "Naar links", arrows], ["right", "→", "Naar rechts", arrows], ["b", "B", "Knop B", acts], ["a", "A · Spring", "", acts]].map(([name, text, label, parent]) => { const b = el("button", "button", text, parent); b.type = "button"; if (label) b.setAttribute("aria-label", label); b.dataset.button = name; b.hidden = name === "b"; return b; });
    let walking = false, clock = 0; const still = matchMedia("(prefers-reduced-motion: reduce)");
    let state = null, running = false, busy = false, broken = false, last = 0, left = 0, press = [], audio = null, loud = true;

    const T = room.tileSize, big = T === 16, stamps = new Map(); if (big) count.classList.add("gik-sr");
    // Elke tekening wordt één keer getekend en daarna gekopieerd. Zo blijft een grote wereld vlot.
    const stamp = art => { let c = stamps.get(art); if (!c) { c = make("canvas"); c.width = art[0].length; c.height = art.length; const g = c.getContext("2d"); art.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] !== ".") { g.fillStyle = room.palette[parseInt(row[x], 16)]; g.fillRect(x, y, 1, 1); } }); stamps.set(art, c); } return c; };
    const paint = (art, x, y, flip) => { x = Math.round(x) - cam[0]; y = Math.round(y) - cam[1]; const c = stamp(art); if (x >= 160 || y >= 120 || x + c.width <= 0 || y + c.height <= 0) return; if (!flip) return void ctx.drawImage(c, x, y); ctx.save(); ctx.translate(x + c.width, y); ctx.scale(-1, 1); ctx.drawImage(c, 0, 0); ctx.restore(); };
    const stand = (art, x, y, flip) => paint(art, x - art[0].length / 2, y - art.length, flip);
    const art = (name, moving) => { const a = room.animations?.[name]; if (!a || !moving || still.matches) return room.sprites[name]; const i = Math.floor(clock * 1000 / a.ms) % (a.frames.length + 1); return room.sprites[i ? a.frames[i - 1] : name]; };
    const spot = a => [a.sprite, a.col * T + T / 2, (a.row + 1) * T, false], first = { draw: room.actors.map(spot), shots: [], image: null, flip: false, feet: spot(room.player).slice(1, 3) };
    let map = room.map, cam = [0, 0], bits = [], quake = 0, beat = 0, looping = false;
    const sky = room.backdrop && (() => { const c = make("canvas"), g = c.getContext("2d"), pixels = [...room.backdrop.matchAll(/(\d*)([a-p])/g)]; c.width = 160; c.height = 120; let n = 0; for (const [, k, p] of pixels) { let m = Number(k || 1); if (p !== "a") g.fillStyle = room.palette[p.charCodeAt(0) - 97]; while (m > 0 && n < 19200) { const x = n % 160, w = Math.min(m, 160 - x); if (p !== "a") g.fillRect(x, Math.floor(n / 160), w, 1); n += w; m -= w; } } return c; })();
    /* Spatjes, confetti en schudden. Wie minder beweging vraagt, ziet ze niet. */
    function burst(name, x, y, n = 18) { if (still.matches || bits.length > 200) return; for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = 15 + Math.random() * 45; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 25, left: .35 + Math.random() * .4, color: BITS[name][i % BITS[name].length] }); } }
    function move() { const now = performance.now(), d = Math.min(.05, (now - beat) / 1000); beat = now; bits = bits.filter(b => (b.left -= d) > 0); for (const b of bits) { b.x += b.vx * d; b.y += b.vy * d; b.vy += 90 * d; } quake = Math.max(0, quake - d); }
    function loop() { if (looping) return; looping = true; const next = () => { if (running || !bits.length && !quake) { looping = false; return; } draw(); requestAnimationFrame(next); }; requestAnimationFrame(next); }
    const letters = (text, x, y, color) => { ctx.fillStyle = color; for (const c of text) { (FONT[c] || []).forEach((row, j) => { for (let i = 0; i < 5; i++) if (row & 16 >> i) ctx.fillRect(x + i, y + j, 1, 1); }); x += 6; } };
    const panel = (x, w) => { ctx.fillStyle = "#000"; ctx.fillRect(x, 3, w, 13); ctx.fillStyle = "#FFF"; ctx.fillRect(x + 1, 4, w - 2, 11); };
    function meters(n) { // levens links en punten rechts, zoals in MakeCode Arcade
      if (state.lives !== null) { const t = "×" + n(state.lives); panel(3, 14 + t.length * 6); ctx.fillStyle = "#FF2121"; HEART.forEach((row, j) => { for (let i = 0; i < 7; i++) if (row & 64 >> i) ctx.fillRect(6 + i, 6 + j, 1, 1); }); letters(t, 15, 6, "#000"); }
      if (state.score !== null) { const t = n(state.score), w = 5 + t.length * 6; panel(157 - w, w); letters(t, 160 - w, 6, "#000"); }
    }
    function draw() {
      move(); const s = state || first, hero = room.player.sprite, high = room.sprites[hero].length, keep = (v, max) => Math.max(0, Math.min(max, Math.round(v))); cam = [keep(s.feet[0] - 80, map[0].length * T - 160), keep(s.feet[1] - high / 2 - 60, map.length * T - 120)];
      ctx.fillStyle = room.palette[room.background]; ctx.fillRect(0, 0, 160, 120); if (sky) ctx.drawImage(sky, 0, 0); if (quake) cam = cam.map(v => v + Math.round(Math.random() * 6 - 3));
      for (let y = Math.max(0, Math.floor(cam[1] / T)); y < map.length && y * T < cam[1] + 120; y++) for (let x = Math.max(0, Math.floor(cam[0] / T)); x < map[0].length && x * T < cam[0] + 160; x++) { const t = room.tiles[map[y][x]]; if (t) paint(t.art, x * T, y * T); }
      for (const [name, x, y, flip] of s.draw) stand(art(name, true), x, y, flip);
      for (const [name, x, y, flip] of s.shots) paint(room.sprites[name], x, y, flip);
      stand(art(s.image || hero, s.image ? true : walking), ...s.feet, s.flip);
      for (const b of bits) { ctx.fillStyle = b.color; ctx.fillRect(Math.round(b.x) - cam[0], Math.round(b.y) - cam[1], 2, 2); }
      const n = v => String(Math.round(v * 100) / 100).replace(".", ",").replace("-", "−");
      count.textContent = [room.rules !== "code" && room.win.pickups > 0 && `Verzameld: ${state ? state.pickups : 0} van ${room.win.pickups}`, state && state.score !== null && `Score: ${n(state.score)}`, state && state.lives !== null && `Levens: ${n(state.lives)}`, state && state.levels > 1 && `Level ${state.level} van ${state.levels}`].filter(Boolean).join(" · ");
      if (big && state) meters(n); talk(s);
    }
    /* Tekstballonnen en berichten zijn gewone tekst, zodat ze scherp en leesbaar blijven. */
    function talk(s) {
      const list = s.says || []; while (says.childElementCount < list.length) el("span", "say", "", says); while (says.childElementCount > list.length) says.lastChild.remove();
      list.forEach(([x, y, text], i) => { const b = says.children[i], left = Math.max(2, Math.min(98, (x - cam[0]) / 1.6)); if (b.textContent !== text) { b.textContent = text; heard.textContent = text; } b.style.left = left + "%"; b.style.top = Math.max(14, (y - cam[1]) / 1.2) + "%"; b.style.translate = `${-left}% -100%`; });
      const t = s.dialog || ""; if (dialog.dataset.text !== t) { dialog.dataset.text = t; dialog.textContent = t; dialog.hidden = !t; if (t) { el("b", "ok", "A", dialog); heard.textContent = `${t} Druk op A.`; } }
    }
    function beep(name) {
      if (!audio || !loud || !SOUND[name]) return; let at = audio.currentTime;
      for (const [from, to, time] of SOUND[name]) { const o = audio.createOscillator(), g = audio.createGain(); o.type = "square"; o.frequency.setValueAtTime(from, at); o.frequency.linearRampToValueAtTime(to, at + time); g.gain.setValueAtTime(.05, at); g.gain.linearRampToValueAtTime(0, at + time); o.connect(g).connect(audio.destination); o.start(at); o.stop(at + time); at += time; }
    }
    const tell = (name, text, extra) => { status.textContent = text; onStatus({ state: name, text, ...extra }); };
    function halt(label, name, text) { running = false; release(); play.textContent = label; play.hidden = false; tell(name, text); }
    function take(frame) { busy = false; if (broken) return; walking = running && !frame.result && !!state && state.x !== frame.x; state = frame; if (frame.map) map = frame.map; for (const [name, x, y] of frame.effects || []) burst(name, x, y); if (frame.events.includes("shake") && !still.matches) quake = .5; const b = buttons[2]; if (b.hidden === frame.b) { b.hidden = !frame.b; stage.setAttribute("aria-label", `Speelveld. Beweeg met de pijltjes, spring met A${frame.b ? ", gebruik ook B" : ""} en pauzeer met Escape.`); } const own = frame.events.some(e => e.startsWith("sound-")); frame.events.forEach(e => { if (!own || e.startsWith("sound-") || e === "win" || e === "lose") beep(e); });
      const over = running && frame.result; if (over && big) { if (over === "win") for (let i = 0; i < 6; i++) burst("confetti", cam[0] + 15 + i * 26, cam[1] + 45, 14); end.textContent = room.texts[over]; end.hidden = !room.texts[over]; } draw(); if (over) { halt("Speel opnieuw", frame.result, frame.result === "win" ? room.texts.win : room.texts.lose); play.focus({ preventScroll: true }); loop(); } }
    function fresh(then) { end.hidden = true; bits = []; quake = 0; busy = true; left = 0; press = []; driver.start(f => { take(f); if (!broken) then?.(); }); }
    function tick(now) {
      if (!running) return; left = Math.min(.25, left + (now - last) / 1000); last = now;
      const n = Math.floor(left / DT + 1e-6); if (n > 0 && !busy) { left = Math.max(0, left - n * DT); busy = true; clock += n * DT; const list = press; press = []; driver.step(n, list, take); }
      if (running) requestAnimationFrame(tick);
    }
    function go() { if (running || broken) return; running = true; last = performance.now(); play.hidden = true; tell("running", ""); stage.focus({ preventScroll: true }); requestAnimationFrame(tick); }
    play.addEventListener("click", () => {
      if (!audio) try { audio = new AudioContext(); } catch { /* spelen kan ook zonder geluid */ } audio?.resume?.();
      if (broken) return; if (!state || state.result) fresh(go); else go();
    });
    mute.addEventListener("click", () => { loud = !loud; mute.textContent = loud ? "Zet geluid uit" : "Zet geluid aan"; });
    const set = (name, down) => { if (running && press.length < 50) press.push([name, down]); };
    function release() { press = []; for (const b of ["left", "right", "a", "b"]) press.push([b, false]); }
    dialog.addEventListener("click", () => { set("a", true); set("a", false); });
    const keys = { ArrowLeft: "left", ArrowRight: "right", a: "a", A: "a", " ": "a", ArrowUp: "a", b: "b", B: "b" };
    stage.addEventListener("keydown", e => {
      if (e.target !== stage || e.ctrlKey || e.metaKey || e.altKey || !running) return;
      if (e.key === "Escape") { halt("Ga verder", "paused", "Gepauzeerd."); play.focus(); } else if (keys[e.key]) { e.preventDefault(); if (!e.repeat) set(keys[e.key], true); }
    });
    addEventListener("keyup", e => { if (keys[e.key]) set(keys[e.key], false); });
    addEventListener("blur", () => { if (running) release(); });
    document.addEventListener("visibilitychange", () => { if (document.hidden && running) halt("Ga verder", "paused", "Gepauzeerd."); });
    buttons.forEach(b => {
      const name = b.dataset.button; b.addEventListener("pointerdown", e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* geen echte aanwijzer */ } set(name, true); });
      for (const type of ["pointerup", "pointercancel"]) b.addEventListener(type, () => set(name, false));
      b.addEventListener("contextmenu", e => e.preventDefault());
      b.addEventListener("click", e => { if (!e.detail) { set(name, true); setTimeout(() => set(name, false), 120); } });
    });
    draw();
    return {
      ready() { fresh(() => onStatus({ state: "ready", text: "" })); },
      fail({ kind, line, text }) { if (broken) return; broken = true; running = false; driver.stop(); play.hidden = true; tell(kind, line ? `Regel ${line}: ${text}` : text, { line }); }
    };
  }
  root.GikView = { mount };
})(globalThis);
