/* Startpagina: een kleine, vertrouwde sprongproef. Enkel een getal telt, er draait geen code. */
(function (root) {
  "use strict";
  const $ = id => document.getElementById(id), G = 350, SPEED = 60, FROM = 46, GAP = [58, 98], calm = matchMedia("(prefers-reduced-motion: reduce)");
  const s = root.GikArt.scene($("try-canvas")); let frame = 0, last = [0, false], trail = [];
  function draw(t = 0, vy = 0) {
    s.backdrop(false); s.box("#160033", GAP[0], root.GikArt.FLOOR, GAP[1] - GAP[0], 20); trail.forEach(([x, h]) => s.box("#5200FF", x, root.GikArt.FLOOR - h - 1, 2, 2));
    const h = Math.max(0, -(vy * t + G * t * t / 2)); s.hero(FROM + SPEED * t, h, vy + G * t < 0, false); last = [t, vy];
  }
  function test(vy) {
    cancelAnimationFrame(frame); const time = Math.max(0, -2 * vy / G), end = FROM + SPEED * time, ok = end >= GAP[1]; trail = []; for (let t = 0; t < time; t += .06) trail.push([FROM + SPEED * t, -(vy * t + G * t * t / 2)]);
    const say = () => { $("try-result").textContent = vy >= 0 ? "Marcus gaat niet omhoog. Naar boven is een negatief getal." : ok ? "Marcus haalt de overkant!" : "Marcus komt niet ver genoeg. Probeer een ander getal."; };
    if (calm.matches || !time) { draw(ok ? time : time / 2, vy); return say(); }
    $("try-result").textContent = ""; const start = performance.now(), tick = now => { const t = Math.min(time, (now - start) / 1000); draw(t, vy); if (t < time) frame = requestAnimationFrame(tick); else say(); }; frame = requestAnimationFrame(tick);
  }
  $("try-form").onsubmit = e => { e.preventDefault(); cancelAnimationFrame(frame); /* anders overschrijft de vorige sprong de foutmelding */ const box = $("try-vy"), v = Number($("try-vy").value.trim().replace("−", "-").replace(",", ".")); if (!$("try-vy").value.trim() || !Number.isFinite(v) || Math.abs(v) > 260) { trail = []; draw(0, 0); box.setAttribute("aria-invalid", "true"); $("try-result").className = "error"; $("try-result").textContent = "Vul een getal in tussen −260 en 260."; return box.focus(); } box.removeAttribute("aria-invalid"); $("try-result").className = ""; test(v); };
  draw(0, 0);
  // Bij elke stap een beeld uit de echte games: het voorbeeld, de oefening op de maan en een verzonnen eigen game.
  const V = root.GikVoorbeelden, pictures = { marcus: V.GAMES[0].cover(), astromo: V.GAMES[1].cover(), eigen: root.GikEigen }; document.querySelectorAll("[data-step]").forEach(c => root.GikArt.room(c, pictures[c.dataset.step]));
})(globalThis);
