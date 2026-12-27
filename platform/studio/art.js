/* Tekent Marcus op een canvas in de vertrouwde pagina: de startpagina en de vergelijking van sprongen. */
(function (root) {
  "use strict";
  const FLOOR = 100, KIT = root.GikKit, pixels = {};
  /* Marcus en zijn wereld komen uit de tekeningen van de MakeCode-versie. Elke tekening wordt één keer klaargezet. */
  function sprite(name) { if (pixels[name]) return pixels[name]; const art = KIT.marcus.sprites[name], c = document.createElement("canvas"), x = c.getContext("2d"); c.width = art[0].length; c.height = art.length; art.forEach((row, j) => [...row].forEach((k, i) => { if (k !== ".") { x.fillStyle = KIT.palette[parseInt(k, 16)]; x.fillRect(i, j, 1, 1); } })); return pixels[name] = c; }
  function world() { if (pixels.world) return pixels.world; const c = document.createElement("canvas"); root.GikScene.room(c, { palette: KIT.palette, background: 9, backdrop: KIT.marcus.backdrop, tileSize: 16, map: Array(8).fill("."  .repeat(10)), tiles: {}, sprites: { leeg: ["."] }, player: { sprite: "leeg", col: 0, row: 6 }, actors: [] }); const x = c.getContext("2d"), tile = (id, y) => { const t = Object.values(KIT.marcus.tiles).find(t => t.id === id); for (let k = 0; k < 10; k++) t.art.forEach((row, j) => [...row].forEach((q, i) => { if (q !== "." && y + j < 120) { x.fillStyle = KIT.palette[parseInt(q, 16)]; x.fillRect(k * 16 + i, y + j, 1, 1); } })); }; tile("marmer", FLOOR); tile("gras", FLOOR + 16); return pixels.world = c; }
  function scene(canvas) {
    const ctx = canvas.getContext("2d"), box = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    return {
      box,
      backdrop(space) {
        ctx.setTransform(canvas.width / 160, 0, 0, canvas.width / 160, 0, 0); ctx.imageSmoothingEnabled = false;
        if (space) { box("#160033", 0, 0, 160, 120); for (const [x, y] of [[14, 12], [38, 30], [70, 9], [96, 24], [126, 13], [148, 38], [20, 56], [112, 52]]) box("#FFF", x, y, 1, 1); box("#625B70", 0, FLOOR, 160, 20); box("#837A93", 0, FLOOR, 160, 2); return; }
        ctx.drawImage(world(), 0, 0);
      },
      hero(x, height, rising, space) {
        const y = FLOOR - height;
        if (y < 0) { ctx.fillStyle = space ? "#FFF" : "#160033"; ctx.beginPath(); ctx.moveTo(x, 4); ctx.lineTo(x - 5, 11); ctx.lineTo(x + 5, 11); ctx.fill(); return; }
        if (space?.art) { space.art.forEach((row, j) => [...row].forEach((c, i) => { if (c !== ".") box(space.palette[parseInt(c, 16)], Math.round(x - row.length / 2) + i, y - space.art.length + j, 1, 1); })); return; }
        if (space) { box("#FFF", x - 5, y - 17, 10, 9); box("#F5B82E", x - 2, y - 14, 6, 4); box("#D8D3E6", x - 4, y - 8, 8, 5); box("#FFF", x - 4, y - 3, 3, 3); box("#FFF", x + 1, y - 3, 3, 3); return; }
const m = sprite(height === 0 ? "marcus" : rising ? "marcus-spring" : "marcus-val"); ctx.drawImage(m, Math.round(x - m.width / 2), Math.round(y - m.height));
      },
      label(text, x, y) { ctx.font = "600 7px Roboto, 'Segoe UI', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; const w = ctx.measureText(text).width + 6; box("#FFF", x - w / 2, y - 5, w, 10); ctx.fillStyle = "#160033"; ctx.fillText(text, x, y + .3); },
      line(x, peak, color) { if (peak > FLOOR - 6) return; ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.setLineDash([3, 2]); ctx.beginPath(); ctx.moveTo(x - 26, FLOOR - peak); ctx.lineTo(x + 26, FLOOR - peak); ctx.stroke(); ctx.setLineDash([]); }
    };
  }
  root.GikArt = { FLOOR, scene, room: root.GikScene.room };
})(globalThis);
