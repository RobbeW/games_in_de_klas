/* Controleert een draagbare kamer (gik-room versie 1). Geeft een lijst met fouten in gewoon Nederlands. */
(function (root) {
  "use strict";
  const ID = /^[a-z][a-z0-9-]{0,30}$/;
  /* Een achtergrond is 160 × 120 pixels. Letters a tot p zijn de kleuren 0 tot 15, een getal ervoor zegt hoe vaak. */
  function backdrop(text) { const out = new Uint8Array(19200); let n = 0; if (!/^(?:\d{0,5}[a-p])+$/.test(text)) return null; for (const [, k, c] of text.matchAll(/(\d*)([a-p])/g)) { const m = Number(k || 1); if (n + m > 19200) return null; out.fill(c.charCodeAt(0) - 97, n, n += m); } return n === 19200 ? out : null; }
  function check(room) {
    const errors = [], bad = message => { errors.push(message); };
    const whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
    if (!room || typeof room !== "object" || room.format !== "gik-room") return ["Dit is geen kamer van Games in de Klas."];
    if (room.version !== 1) return [`Deze kamer gebruikt versie ${room.version}. Dit programma kent alleen versie 1.`];
    const art = (rows, name, width, height, edges = true) => {
      if (!Array.isArray(rows) || !rows.length || !rows.every(r => typeof r === "string" && r.length === rows[0].length && /^[1-9a-f.]+$/.test(r))) return bad(`De tekening ${name} heeft ongelijke rijen of een onbekende kleur.`);
      if (width && (rows.length !== height || rows[0].length !== width)) return bad(`De tekening ${name} moet ${width} × ${height} pixels zijn.`);
      if (width) return;
      if (rows.length > 32 || rows[0].length > 32) bad(`De tekening ${name} is groter dan 32 × 32 pixels.`);
      if (!edges) return;
      const edge = [rows[0], rows.at(-1), rows.map(r => r[0]).join(""), rows.map(r => r.at(-1)).join("")];
      if (edge.some(line => /^\.+$/.test(line))) bad(`De tekening ${name} heeft een lege rand. Snij die weg, want de tekening bepaalt de botsingen.`);
    };
    if (!ID.test(room.id)) bad("De kamer heeft geen geldige naam-ID.");
    if (typeof room.title !== "string" || !room.title.trim() || room.title.length > 40) bad("Geef de kamer een titel van hoogstens 40 tekens.");
    for (const [key, max] of [["intro", 60], ["win", 26], ["lose", 26]]) if (typeof room.texts?.[key] !== "string" || room.texts[key].length > max) bad(`De tekst ${key} ontbreekt of is langer dan ${max} tekens.`);
    if (room.screen?.width !== 160 || room.screen?.height !== 120 || ![8, 16].includes(room.tileSize)) return [...errors, "Een kamer is 160 × 120 pixels met tegels van 8 of 16 pixels."];
    const T = room.tileSize, big = T === 16;
    if (room.backdrop !== undefined && (typeof room.backdrop !== "string" || room.backdrop.length > 40000 || !backdrop(room.backdrop))) bad("De achtergrondtekening is niet leesbaar.");
    if (!Array.isArray(room.palette) || room.palette.length !== 16 || !room.palette.every(c => /^#[0-9A-Fa-f]{6}$/.test(c))) bad("Het palet moet precies 16 kleuren hebben.");
    if (!whole(room.background, 1, 15)) bad("De achtergrond verwijst naar een onbekende kleur.");
    const ids = [], tiles = room.tiles || {}, sprites = room.sprites || {};
    for (const [key, tile] of Object.entries(tiles)) {
      if (!/^[a-z]$/.test(key) || typeof tile.solid !== "boolean") bad(`De tegel ${key} is niet volledig.`);
      ids.push(tile.id); art(tile.art, tile.id, T, T);
    }
    // Beelden van één animatie zijn even groot en raken samen alle randen. Zo blijft de botsingsdoos bij elk beeld gelijk.
    const animations = room.animations ?? {}, labels = room.labels ?? {}, frames = new Set(), plain = v => !!v && typeof v === "object" && !Array.isArray(v);
    if (!plain(animations) || !plain(labels)) return [...errors, "De animaties of namen zijn niet leesbaar."];
    for (const [key, a] of Object.entries(animations)) {
      const list = plain(a) && Array.isArray(a.frames) ? a.frames : [], all = [key, ...list];
      if (!list.length || list.length > 7 || !whole(a.ms, 100, 1000)) { bad(`De animatie ${key} heeft 2 tot 8 beelden en een tijd van 100 tot 1000 ms per beeld nodig.`); continue; }
      if (!all.every(n => typeof n === "string" && Object.hasOwn(sprites, n))) { bad(`De animatie ${key} mist een beeld.`); continue; }
      if (new Set(all).size !== all.length || all.some(n => frames.has(n)) || list.some(n => Object.hasOwn(animations, n))) { bad(`De animatie ${key} deelt een beeld met een andere tekening.`); continue; }
      all.forEach(n => frames.add(n)); const arts = all.map(n => sprites[n]); arts.forEach((rows, i) => art(rows, all[i], 0, 0, false)); if (errors.length) continue;
      if (arts.some(r => r.length !== arts[0].length || r[0].length !== arts[0][0].length)) { bad(`De beelden van ${key} zijn niet even groot.`); continue; }
      art(arts[0].map((row, y) => [...row].map((_, x) => arts.some(r => r[y][x] !== ".") ? "1" : ".").join("")), key);
    }
    for (const [key, rows] of Object.entries(sprites)) { if (!ID.test(key)) bad(`De tekening ${key} heeft geen geldige naam.`); if (!frames.has(key)) art(rows, key); }
    for (const [key, name] of Object.entries(labels)) if (!Object.hasOwn(sprites, key) || typeof name !== "string" || !name.trim() || name.length > 20) bad(`De naam van tekening ${key} ontbreekt of is langer dan 20 tekens.`);
    // Extra levels hebben een eigen kaart, startplaats en voorwerpen. Al de rest delen ze met het eerste level.
    const levels = room.levels ?? [], exact = (o, keys) => plain(o) && Object.keys(o).sort().join() === keys; if (!Array.isArray(levels) || levels.length > 7 || !levels.every(l => exact(l, "actors,map,player") && exact(l.player, "col,row"))) return [...errors, "De extra levels zijn niet leesbaar. Een game heeft hoogstens 8 levels."];
    if (room.levels && !levels.length) bad("De lijst met extra levels is leeg.");
    for (const level of [room, ...levels]) {
    const map = level.map, W = map?.[0]?.length, H = map?.length, at = levels.length ? `Level ${1 + [room, ...levels].indexOf(level)}: ` : "";
    if (!Array.isArray(map) || !(big ? whole(W, 10, 80) && whole(H, 8, 80) : W === 20 && H === 15) || !map.every(r => typeof r === "string" && r.length === W)) { bad(at + (big ? "De kaart moet 10 tot 80 tegels breed en 8 tot 80 tegels hoog zijn." : "De kaart moet 15 rijen van 20 tegels hebben.")); continue; }
    else for (const char of new Set(map.join(""))) if (char !== "." && !Object.hasOwn(tiles, char)) bad(`${at}De kaart gebruikt tegel ${char}, maar die bestaat niet.`);
    const place = (thing, name) => {
      if (!thing || !whole(thing.col, 0, W - 1) || !whole(thing.row, 0, H - 1)) return bad(`${at}${name} staat buiten de kaart.`);
      if (level === room || thing !== hero) ids.push(thing.id);
      if (!Object.hasOwn(sprites, thing.sprite)) return bad(`${at}${name} gebruikt tekening ${thing.sprite}, maar die bestaat niet.`);
      if (errors.length) return;
      const w = sprites[thing.sprite][0].length, h = sprites[thing.sprite].length, left = thing.col * T + T / 2 - w / 2, top = (thing.row + 1) * T - h;
      if (left < 0 || top < 0 || left + w > W * T) return bad(`${at}${name} past niet volledig in de kamer.`);
      for (let y = Math.floor(top / T); y <= thing.row; y++) for (let x = Math.floor(left / T); x * T < left + w; x++) if (tiles[map[y][x]]?.solid) return bad(`${at}${name} staat in een muur.`);
    };
    const actors = Array.isArray(level.actors) ? level.actors : [], hero = level === room ? room.player : { ...level.player, id: room.player?.id, sprite: room.player?.sprite };
    place(hero, "De speler");
    if (level === room && (!whole(room.player?.speed, 1, 200) || !whole(room.player?.gravity, 1, 2000))) bad("De speler heeft een wandelsnelheid (1 tot 200) en een zwaartekracht (1 tot 2000) nodig.");
    for (const a of actors) {
      place(a, String(a.id));
      if (!["pickup", "enemy", "goal"].includes(a.kind)) bad(`${a.id} heeft een onbekende rol: ${a.kind}.`);
      if (a.kind === "enemy" && !whole(a.bounce, 0, 400)) bad(`${a.id} heeft een terugkaatssnelheid van 0 tot 400 nodig.`);
    }
    if (actors.length > 40) bad(`${at}Een kamer bevat hoogstens 40 voorwerpen.`);
    if (!actors.some(a => a.kind === "goal")) bad(at ? `${at}er is nog geen doel.` : "Deze kamer heeft geen doel.");
    }
    if (!ids.every(id => ID.test(id)) || new Set(ids).size !== ids.length) bad("Elke tegel en elk voorwerp heeft een eigen, unieke ID nodig.");
    const pickups = (Array.isArray(room.actors) ? room.actors : []).filter(a => a.kind === "pickup").length;
    if (room.win?.type !== "reach-goal" || !whole(room.win.pickups, 0, 40)) bad("De winvoorwaarde is onbekend.");
    else if (room.win.pickups > pickups) bad(`Je vraagt ${room.win.pickups} voorwerpen, maar er zijn er maar ${pickups}.`);
    if (room.rules !== undefined && room.rules !== "code") bad("De spelregels zijn onbekend.");
    return errors;
  }
  root.PortableRoom = { VERSION: 1, check, backdrop };
})(globalThis);
