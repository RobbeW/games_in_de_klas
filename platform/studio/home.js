/* Startpagina: een kleine, vertrouwde sprongproef. Enkel een getal telt, er draait geen code. */
(function (root) {
  "use strict";
  const $ = id => document.getElementById(id), G = 350, SPEED = 60, FROM = 46, GAP = [58, 98], calm = matchMedia("(prefers-reduced-motion: reduce)");
  const T = document.documentElement.lang === "en" ? { down: "Marcus doesn’t go up. Up is a negative number.", yes: "Marcus reaches the other side!", no: "Marcus doesn’t get far enough. Try another number.", bad: "Enter a number between −260 and 260." }
    : { down: "Marcus gaat niet omhoog. Naar boven is een negatief getal.", yes: "Marcus haalt de overkant!", no: "Marcus komt niet ver genoeg. Probeer een ander getal.", bad: "Vul een getal in tussen −260 en 260." };
  const s = root.GikArt.scene($("try-canvas")); let frame = 0, last = [0, false], trail = [];
  function draw(t = 0, vy = 0) {
    s.backdrop(false); s.box("#160033", GAP[0], root.GikArt.FLOOR, GAP[1] - GAP[0], 20); trail.forEach(([x, h]) => s.box("#5200FF", x, root.GikArt.FLOOR - h - 1, 2, 2));
    const h = Math.max(0, -(vy * t + G * t * t / 2)); s.hero(FROM + SPEED * t, h, vy + G * t < 0, false); last = [t, vy];
  }
  function test(vy) {
    cancelAnimationFrame(frame); const time = Math.max(0, -2 * vy / G), end = FROM + SPEED * time, ok = end >= GAP[1]; trail = []; for (let t = 0; t < time; t += .06) trail.push([FROM + SPEED * t, -(vy * t + G * t * t / 2)]);
    const say = () => { $("try-result").textContent = vy >= 0 ? T.down : ok ? T.yes : T.no; };
    if (calm.matches || !time) { draw(ok ? time : time / 2, vy); return say(); }
    $("try-result").textContent = ""; const start = performance.now(), tick = now => { const t = Math.min(time, (now - start) / 1000); draw(t, vy); if (t < time) frame = requestAnimationFrame(tick); else say(); }; frame = requestAnimationFrame(tick);
  }
  $("try-form").onsubmit = e => { e.preventDefault(); cancelAnimationFrame(frame); /* anders overschrijft de vorige sprong de foutmelding */ const box = $("try-vy"), v = Number($("try-vy").value.trim().replace("−", "-").replace(",", ".")); if (!$("try-vy").value.trim() || !Number.isFinite(v) || Math.abs(v) > 260) { trail = []; draw(0, 0); box.setAttribute("aria-invalid", "true"); $("try-result").className = "error"; $("try-result").textContent = T.bad; return box.focus(); } box.removeAttribute("aria-invalid"); $("try-result").className = ""; test(v); };
  draw(0, 0);
  // Bij elke stap een beeld uit de echte games: het voorbeeld, de oefening op de maan en een verzonnen eigen game.
  const pictures = { ...root.GikVoorkant, eigen: root.GikEigen }; document.querySelectorAll("[data-step]").forEach(c => root.GikArt.room(c, pictures[c.dataset.step]));
})(globalThis);
