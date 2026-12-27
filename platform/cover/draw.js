/* Tekent de hoes op een canvas, in millimeter: voorkant, rug en achterkant. Dezelfde tekening dient voor het scherm, de arcade en het papier. */
(function (root) {
  "use strict";
  const C = root.GikCover, { w: W, h: H, spine: R } = C.SIZE, INK = "#160033", FONT = 'Roboto, "Segoe UI", system-ui, sans-serif';
  const make = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  function pixels(room, art) { const c = make(art[0].length, art.length), x = c.getContext("2d"); art.forEach((row, j) => [...row].forEach((k, i) => { if (k !== ".") { x.fillStyle = room.palette[parseInt(k, 16)]; x.fillRect(i, j, 1, 1); } })); return c; }
  function view(room) { const c = make(160, 120); root.GikScene.room(c, room); return c; }
  const empty = room => { const T = room.tileSize || 8; return { ...room, map: Array(Math.ceil(120 / T)).fill(".".repeat(160 / T)), actors: [], sprites: { leeg: ["."] }, player: { ...room.player, sprite: "leeg", col: 0, row: 0 } }; };
  /* De vloer van de hoes: de vaste tegel waar je in dit level het meest op loopt, en wat eronder ligt. */
  function ground(room) {
    const n = {}, solid = c => c !== "." && room.tiles[c]?.solid; room.map.forEach((row, y) => [...row].forEach((c, x) => { if (solid(c) && y && !solid(room.map[y - 1][x])) { const k = c + (solid(room.map[y + 1]?.[x]) ? room.map[y + 1][x] : c); n[k] = (n[k] || 0) + 1; } }));
    const best = Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0]; return best && [...best].map(c => room.tiles[c].art);
  }
  /* Zet de speler op de grond, zoals een tel na de start van het spel. */
  const land = r0 => { const r = { ...r0, player: { ...r0.player } }; while (r.player.row < r.map.length - 2 && !r.tiles[r.map[r.player.row + 1][r.player.col]]?.solid) r.player.row++; return r; };
  /* Waar past de titel bij Wereld eerst? Boven de speler, of eronder als die hoog in beeld staat. */
  function titleY(room0) { const room = land(room0), T = room.tileSize || 8, h = room.sprites[room.player.sprite].length, feet = (room.player.row + 1) * T, cam = T === 8 ? 0 : Math.max(0, Math.min(room.map.length * T - 120, feet - h / 2 - 60)); return (feet - h - cam) * H / 120 < 62 ? 118 : 8; }
  function figure(ctx, room, name, layer) {
    if (!name || !layer.h) return null; const art = room.sprites[name], s = Math.min(layer.h / art.length, 124 / art[0].length), w = art[0].length * s, h = art.length * s, x = layer.x - w / 2, y = C.FLOOR - h;
    ctx.save(); ctx.translate(layer.flip ? x + w : x, y); ctx.scale(layer.flip ? -s : s, s); ctx.drawImage(pixels(room, art), 0, 0); ctx.restore(); return { x, y, w, h };
  }
  /* Titel: elk woord op een eigen regel, zo groot als het past. Veel woorden worden over drie regels verdeeld. */
  function title(ctx, text, y, color) {
    const words = text.trim().split(/\s+/), lines = words.length <= 3 ? words : [0, 1, 2].map(i => words.slice(Math.ceil(i * words.length / 3), Math.ceil((i + 1) * words.length / 3)).join(" ")); ctx.save(); ctx.font = `900 10px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.lineJoin = "round";
    const size = Math.min(26, 64 / lines.length, ...lines.map(l => 1160 / Math.max(1, ctx.measureText(l).width))), wide = Math.max(...lines.map(l => ctx.measureText(l).width)) * size / 10; ctx.font = `900 ${size}px ${FONT}`; ctx.lineWidth = Math.max(1.4, size * .22); ctx.strokeStyle = INK; ctx.fillStyle = color;
    lines.forEach((l, i) => ctx.strokeText(l, W / 2, y + i * size)); lines.forEach((l, i) => ctx.fillText(l, W / 2, y + i * size)); ctx.restore(); return { x: (W - wide) / 2, y, w: wide, h: size * lines.length };
  }
  /* Geeft terug waar elke laag staat, zodat je ze kunt aanwijzen en verslepen. */
  function front(ctx, { room, cover: c, title: name, img }, which = "eigen", bare = false) {
    const box = {}; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.fillStyle = room.palette[room.background]; ctx.fillRect(0, 0, W, H);
    if (which === "ai" && img) { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; const s = Math.max(W / img.naturalWidth, H / img.naturalHeight), w = img.naturalWidth * s, h = img.naturalHeight * s; ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h); }
    else {
      ctx.imageSmoothingEnabled = false; const cw = 120 * W / H;
      if (c.layout === "wereld") { const T = room.tileSize || 8, cam = T === 8 ? 0 : Math.max(0, Math.min(room.map[0].length * T - 160, (room.player.col + .5) * T - 80)), px = (room.player.col + .5) * T - cam; ctx.drawImage(view(land(room)), Math.max(0, Math.min(160 - cw, px - cw / 2)), 0, cw, 120, 0, 0, W, H); }
      else { ctx.drawImage(view(empty(room)), 37, 0, cw, 120, 0, 0, W, H); const g = ground(room); if (g) { const u = 16 / g[0].length, [top, below] = g.map(a => pixels(room, a)); for (let y = C.FLOOR, n = 0; y < H; y += 16, n++) for (let x = 0; x < W; x += 16) ctx.drawImage(n ? below : top, x, y, 16, g[0].length * u); } }
      box.ander = figure(ctx, room, c.ander, c.anderLaag); box.held = figure(ctx, room, c.held, c.heldLaag);
    }
    if (!bare) box.titel = title(ctx, name, c.titelY, C.COLORS[c.color][1]); ctx.restore(); return box;
  }
  function wrap(ctx, text, x, y, width, line, max) { // tekst over regels, geeft de volgende y
    let row = "", n = 0; const out = () => { if (n < max) ctx.fillText(row, x, y); y += line; n++; row = ""; };
    for (let w of text.trim().split(/\s+/).filter(Boolean)) { while (ctx.measureText(w).width > width) { let k = w.length; while (ctx.measureText(w.slice(0, k)).width > width) k--; if (row) out(); row = w.slice(0, k); out(); w = w.slice(k); } if (row && ctx.measureText(row + " " + w).width > width) out(); row = row ? row + " " + w : w; } if (row) out(); return y;
  }
  const keys = code => [["← →", "lopen"], /game\.onPress\(\s*["'`]A/i.test(code) && ["A", "springen"], /game\.onPress\(\s*["'`]B/i.test(code) && ["B", /\.throw\(/.test(code) ? "gooien" : "actie"]].filter(Boolean);
  /* Twee beelden uit de game: het begin, en een ander level of een plek verderop. */
  function shots(room) {
    const more = room.levels?.at(-1), T = room.tileSize || 8, far = Math.min(room.map[0].length - 4, room.player.col + 10); let next = null;
    if (more) next = { ...room, map: more.map, actors: more.actors, player: { ...room.player, ...more.player } }; else if (T === 16 && room.map[0].length > 14) next = { ...room, player: { ...room.player, col: far } }; return [room, next].filter(Boolean).map(r => view(land(r)));
  }
  function back(ctx, { room, cover: c, code, title: name }, which) {
    ctx.save(); ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#FFF"; ctx.textBaseline = "top"; ctx.font = `700 8.4px ${FONT}`; let y = wrap(ctx, c.slogan || name, 8, 9, W - 16, 9.8, 3) + 3; ctx.font = `400 5px ${FONT}`; y = wrap(ctx, c.story, 8, y, W - 16, 7, 9) + 4;
    ctx.imageSmoothingEnabled = false; const s = shots(room), w = (W - 20) / 2, h = w * .75; s.forEach((v, i) => { const x = 8 + i * (w + 4); ctx.drawImage(v, x, y, w, h); ctx.strokeStyle = "#FFF"; ctx.lineWidth = .7; ctx.strokeRect(x, y, w, h); }); y += h + 7;
    ctx.font = `600 5px ${FONT}`; let x = 8; for (const [k, t] of keys(code)) { const kw = ctx.measureText(k).width + 4; ctx.strokeStyle = "#C9BFFF"; ctx.lineWidth = .4; ctx.strokeRect(x, y - 1.6, kw, 7.6); ctx.fillText(k, x + 2, y); ctx.fillText(t, x + kw + 2, y); x += kw + ctx.measureText(t).width + 8; }
    ctx.textBaseline = "alphabetic"; ctx.font = `400 4.6px ${FONT}`; ctx.fillStyle = "#C9BFFF"; if (which === "ai") ctx.fillText("Beeld op de voorkant gemaakt met AI", 8, H - 15); if (c.maker.trim()) ctx.fillText(`Gemaakt door ${c.maker.trim()}`, 8, H - 8);
    ctx.font = `800 7px ${FONT}`; const aw = ctx.measureText(c.age).width + 6; ctx.strokeStyle = ctx.fillStyle = "#FFF"; ctx.lineWidth = .8; ctx.strokeRect(W - 8 - aw, H - 18, aw, 11); ctx.fillText(c.age, W - 5 - aw, H - 10); ctx.restore();
  }
  function spine(ctx, name) { ctx.save(); ctx.fillStyle = "#5200FF"; ctx.fillRect(0, 0, R, H); ctx.translate(R / 2, H / 2); ctx.rotate(Math.PI / 2); ctx.fillStyle = "#FFF"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `700 7px ${FONT}`; const w = ctx.measureText(name).width; if (w > H - 16) ctx.font = `700 ${7 * (H - 16) / w}px ${FONT}`; ctx.fillText(name, 0, .4); ctx.restore(); }
  const sized = (w, h, scale) => { const c = make(Math.round(w * scale), Math.round(h * scale)), ctx = c.getContext("2d"); ctx.scale(scale, scale); return [c, ctx]; };
  const face = (d, which, scale = 6, bare) => { const [c, ctx] = sized(W, H, scale); front(ctx, d, which, bare); return c; }, rear = (d, which, scale = 6) => { const [c, ctx] = sized(W, H, scale); back(ctx, d, which); return c; };
  function whole(d, which, scale = 11.8) { const [c, ctx] = sized(2 * W + R, H, scale); back(ctx, d, which); ctx.translate(W, 0); spine(ctx, d.title); ctx.translate(R, 0); front(ctx, d, which); return c; }
  const load = src => new Promise(ok => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  /* Alles wat de tekening nodig heeft, uit een project. */
  async function data(project) { const room = root.GikProject.room(project), cover = C.of(project, room); return { room, cover, code: project.code["game.js"], title: project.title.trim() || "Mijn game", img: await load(cover.image) }; }
  /* Snijdt een gekozen afbeelding bij tot de voorkant en maakt ze klein genoeg. Verborgen gegevens in het bestand, zoals een locatie, gaan niet mee. */
  async function picture(file) {
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return { ok: false, message: "Kies een afbeelding van het type PNG, JPG of WebP." }; if (file.size > 20e6) return { ok: false, message: "Deze afbeelding is te groot. Kies er een van hoogstens 20 MB." };
    let bmp; try { bmp = await createImageBitmap(file); } catch { return { ok: false, message: "Deze afbeelding kan niet gelezen worden. Sla ze opnieuw op en probeer nog eens." }; }
    const r = Math.max(780 / bmp.width, 1098 / bmp.height), w = bmp.width * r, h = bmp.height * r, c = make(780, 1098), x = c.getContext("2d"); x.fillStyle = "#FFF"; x.fillRect(0, 0, 780, 1098); x.imageSmoothingQuality = "high"; x.drawImage(bmp, (780 - w) / 2, (1098 - h) / 2, w, h); const small = Math.max(bmp.width, bmp.height) < 700, lost = Math.round(100 * (1 - Math.min(1, 780 * 1098 / (w * h)))); bmp.close();
    for (const q of [.86, .75, .6, .45, .3]) { const url = c.toDataURL("image/jpeg", q); if (url.length <= C.MAX.image) return { ok: true, url, note: [lost > 25 && "De zijkanten zijn weggesneden, want een hoes staat rechtop. Vraag een staand beeld.", small && "Dit beeld is klein. Op papier kan het wazig zijn."].filter(Boolean).join(" ") }; } return { ok: false, message: "Deze afbeelding blijft te groot. Kies een eenvoudiger beeld." };
  }
  root.GikCoverArt = { titleY, front, face, rear, whole, data, picture, keys };
})(globalThis);
