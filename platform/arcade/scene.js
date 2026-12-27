/* Tekent een kamer als stilstaand beeld: covers, miniaturen en vergelijkingen. */
(function (root) {
  "use strict";
  function room(canvas, r) { // miniatuur van een project
    canvas.width = 160; canvas.height = 120; const ctx = canvas.getContext("2d"), paint = (art, x0, y, x = Math.floor(x0)) => art.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") { ctx.fillStyle = r.palette[parseInt(row[i], 16)]; ctx.fillRect(x + i, y + j, 1, 1); } });
    const T = r.tileSize || 8, H = r.sprites[r.player.sprite].length, keep = (v, max) => Math.max(0, Math.min(max, Math.round(v))), cam = T === 8 ? [0, 0] : [keep((r.player.col + .5) * T - 80, r.map[0].length * T - 160), keep((r.player.row + 1) * T - H / 2 - 60, r.map.length * T - 120)]; // zelfde uitsnede als bij de start van het spel
    ctx.fillStyle = r.palette[r.background]; ctx.fillRect(0, 0, 160, 120); if (r.backdrop) { let n = 0; for (const [, k, p] of r.backdrop.matchAll(/(\d*)([a-p])/g)) { let m = Number(k || 1); if (p !== "a") ctx.fillStyle = r.palette[p.charCodeAt(0) - 97]; while (m > 0 && n < 19200) { const x = n % 160, w = Math.min(m, 160 - x); if (p !== "a") ctx.fillRect(x, Math.floor(n / 160), w, 1); n += w; m -= w; } } }
    ctx.translate(-cam[0], -cam[1]); const seen = (x, y, w, h) => x < cam[0] + 160 && x + w > cam[0] && y < cam[1] + 120 && y + h > cam[1]; r.map.forEach((row, y) => [...row].forEach((c, x) => { if (c === "." || !seen(x * T, y * T, T, T)) return; const id = String(r.tiles[c].id), art = id.startsWith("plek-") && r.sprites[id.slice(5)]; /* op een plek-tegel zet de code iets: toon dat meteen */ if (art) paint(art, x * T + T / 2 - art[0].length / 2, (y + 1) * T - art.length); else paint(r.tiles[c].art, x * T, y * T); }));
    for (const a of [...r.actors, r.player]) { const art = r.sprites[a.sprite]; paint(art, a.col * T + T / 2 - art[0].length / 2, (a.row + 1) * T - art.length); } ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  root.GikScene = { room };
})(globalThis);
