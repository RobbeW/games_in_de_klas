/* Schermlaag van de losse webversie: tekenen, toetsen, aanraken, pauze en herstart. */
(() => {
  "use strict";
  const data = JSON.parse(document.getElementById("project").textContent), { room, source } = data;
  const $ = id => document.getElementById(id), { DT, create, replay } = globalThis.GikEngine;
  const ctx = $("canvas").getContext("2d"), say = text => { $("status").textContent = text; };
  // De originele code staat ongewijzigd in #project. Ze draait enkel in dit losse bestand, niet in Studio.
  const script = document.createElement("script");
  addEventListener("error", e => { broken = true; pause(); say(`Je code stopt op regel ${e.lineno}: ${e.message}`); });
  let broken = false, game = null, running = false, last = 0, left = 0;
  script.textContent = "globalThis.gikStart = function (player, game) {" + source + "\n};";
  document.head.append(script);

  const paint = (art, x, y) => art.forEach((row, r) => { for (let c = 0; c < row.length; c++) if (row[c] !== ".") { ctx.fillStyle = room.palette[parseInt(row[c], 16)]; ctx.fillRect(Math.round(x) + c, Math.round(y) + r, 1, 1); } });
  function draw() {
    ctx.fillStyle = room.palette[room.background]; ctx.fillRect(0, 0, 160, 120);
    room.map.forEach((row, y) => [...row].forEach((c, x) => { if (c !== ".") paint(room.tiles[c].art, x * 8, y * 8); }));
    if (!game) return;
    for (const a of game.actors) if (!a.gone) paint(a.art, a.x, a.y);
    paint(game.hero.art, game.hero.x, game.hero.y);
    $("count").textContent = `${game.pickups} van ${game.needed}`;
  }
  function begin() { game = create(room, globalThis.gikStart); left = 0; draw(); }
  function pause(text) { running = false; $("play").hidden = false; if (text) say(text); }
  function play() {
    if (broken) return;
    if (!game || game.result) begin();
    running = true; last = performance.now(); $("play").hidden = true; say(""); $("stage").focus({ preventScroll: true }); requestAnimationFrame(tick);
  }
  function tick(now) {
    if (!running) return;
    left = Math.min(.25, left + (now - last) / 1000); last = now;
    while (left >= DT) { game.step(); left -= DT; }
    draw();
    if (game.result) { $("play").textContent = "Speel opnieuw"; pause(game.result === "win" ? room.texts.win : room.texts.lose); $("play").focus({ preventScroll: true }); }
    else requestAnimationFrame(tick);
  }
  const keys = { ArrowLeft: "left", ArrowRight: "right", a: "a", A: "a", " ": "a", ArrowUp: "a" };
  $("stage").addEventListener("keydown", e => {
    if (e.target !== $("stage") || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape" && running) { $("play").textContent = "Ga verder"; pause("Gepauzeerd."); $("play").focus(); return; }
    if (keys[e.key] && running) { e.preventDefault(); if (!e.repeat) game.button(keys[e.key], true); }
  });
  addEventListener("keyup", e => { if (keys[e.key] && game) game.button(keys[e.key], false); });
  const release = () => { if (game) for (const b of ["left", "right", "a"]) game.button(b, false); };
  addEventListener("blur", release);
  document.addEventListener("visibilitychange", () => { if (document.hidden && running) { release(); $("play").textContent = "Ga verder"; pause("Gepauzeerd."); } });
  document.querySelectorAll("[data-button]").forEach(b => {
    b.addEventListener("pointerdown", e => { e.preventDefault(); b.setPointerCapture(e.pointerId); if (running) game.button(b.dataset.button, true); });
    for (const type of ["pointerup", "pointercancel"]) b.addEventListener(type, () => game && game.button(b.dataset.button, false));
    b.addEventListener("contextmenu", e => e.preventDefault());
    b.addEventListener("click", e => { if (!e.detail && running) { game.button(b.dataset.button, true); setTimeout(() => game.button(b.dataset.button, false), 120); } });
  });
  $("play").addEventListener("click", play);
  if (!broken) { begin(); say(room.texts.intro); }
  // Voor de vergelijking met Arcade: speel een vaste reeks knoppen af zonder scherm.
  globalThis.gikReplay = trace => replay(room, globalThis.gikStart, trace);
})();
