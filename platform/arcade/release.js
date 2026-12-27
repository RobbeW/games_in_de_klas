/* Uitgave voor de klasarcade (gik-release versie 1) en de lijst van een tentoonstelling (gik-collection versie 1).
   Een uitgave bevat enkel wat hieronder staat. Een veld dat hier niet staat, komt er niet in en wordt bij het openen geweigerd. */
(function (root) {
  "use strict";
  const ID = /^[a-z][a-z0-9-]{0,40}$/, PATH = /^(?!.*\.\.)[\w-][\w./-]{0,120}$/, LIMIT = { title: 80, maker: 30, premise: 160, label: 30, does: 30, name: 60, code: 200000 };
  const FIELDS = ["format", "version", "id", "edition", "label", "title", "maker", "premise", "controls", "room", "code"], FILES = ["game.js", "index.html", "style.css"], ROOM = ["format", "version", "id", "title", "texts", "screen", "tileSize", "palette", "background", "tiles", "map", "sprites", "player", "actors", "win", "animations", "rules", "labels", "levels", "backdrop"];
  const obj = v => !!v && typeof v === "object" && !Array.isArray(v), text = (v, max, need) => typeof v === "string" && v.length <= max && (!need || !!v.trim()), only = (o, keys) => obj(o) && Object.keys(o).every(k => keys.includes(k));
  const controlsOk = c => Array.isArray(c) && c.length > 0 && c.length <= 8 && c.every(r => Array.isArray(r) && r.length === 2 && text(r[0], 12, true) && text(r[1], LIMIT.does, true));
  const slug = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^[^a-z]+|-+$/g, "").slice(0, 40).replace(/-+$/, "") || "game";

  const usesB = code => /game\.onPress\(\s*["'`]B/i.test(code);

  /* Maakt een uitgave van een project. Enkel GikExport.pick bepaalt wat uit het project openbaar wordt. */
  function make(project, { id, edition = "versie-1", label = "Versie 1", maker, premise, jump = "Springen", second = "Gooien" }) {
    const { room, title, code } = root.GikExport.pick(project);
    return { format: "gik-release", version: 1, id: id || slug(title), edition, label, title, maker, premise, controls: [["← →", "Bewegen"], ["A", jump], ...(usesB(code["game.js"]) ? [["B", second]] : []), ["Esc", "Pauze"]], room, code: Object.fromEntries(FILES.map(f => [f, code[f]])) };
  }
  function check(r) {
    if (!obj(r) || r.format !== "gik-release") return ["Dit is geen uitgave voor de klasarcade."];
    if (r.version !== 1) return ["Deze uitgave is gemaakt met een andere versie."];
    const out = [], bad = (ok, m) => { if (!ok) out.push(m); };
    bad(only(r, FIELDS) && only(r.code, FILES) && only(r.room, ROOM), "De uitgave bevat gegevens die er niet in horen.");
    // Een naam hoort er enkel in als de code ze gebruikt.
    const plain = v => String(v).toLowerCase().replace(/-/g, " "), code = plain(r.code?.["game.js"]); bad(r.room?.labels === undefined || obj(r.room.labels) && Object.values(r.room.labels).length > 0 && Object.values(r.room.labels).every(v => code.includes(plain(v).trim())), "De uitgave bevat namen die niet in de code staan.");
    bad(ID.test(r.id) && ID.test(r.edition), "De uitgave heeft geen geldige naam-ID."); bad(text(r.title, LIMIT.title, true), "De titel ontbreekt of is te lang."); bad(text(r.maker, LIMIT.maker, true), "De makersnaam ontbreekt of is te lang."); bad(text(r.premise, LIMIT.premise, true), "De uitleg ontbreekt of is te lang."); bad(text(r.label, LIMIT.label, true), "De naam van de versie ontbreekt."); bad(controlsOk(r.controls), "De knoppen zijn niet beschreven.");
    bad(obj(r.code) && FILES.every(f => text(r.code[f], LIMIT.code)), "De code is niet volledig.");
    let faults; try { faults = root.PortableRoom.check(r.room); } catch { faults = ["Het level is niet leesbaar."]; } return out.concat(faults);
  }
  /* De lijst bevat per versie genoeg om te kiezen, met de kamer als omslag. De code zit in een eigen bestand. */
  function collect(name, releases, folder = "releases") {
    const games = []; for (const r of releases) { let g = games.find(x => x.id === r.id); if (!g) games.push(g = { id: r.id, editions: [] }); g.editions.push({ id: r.edition, label: r.label, title: r.title, maker: r.maker, premise: r.premise, controls: r.controls, kind: "gik", src: `${folder}/${r.id}-${r.edition}.js`, cover: r.room }); }
    return { format: "gik-collection", version: 1, name, games };
  }
  function editionOk(e) {
    return obj(e) && ID.test(e.id) && text(e.label, LIMIT.label, true) && text(e.title, LIMIT.title, true) && text(e.maker, LIMIT.maker) && text(e.premise, LIMIT.premise) && controlsOk(e.controls) && ["gik", "page"].includes(e.kind) && (e.src === null || typeof e.src === "string" && PATH.test(e.src));
  }
  /* Houdt elk bruikbaar spel over. Een fout in één spel mag de andere niet verbergen. */
  function read(c) {
    if (!obj(c) || c.format !== "gik-collection" || c.version !== 1 || !Array.isArray(c.games)) return { ok: false, name: "", games: [], skipped: 0 };
    const seen = new Set(), games = []; let skipped = 0;
    for (const g of c.games) { const list = Array.isArray(g?.editions) ? g.editions.filter(editionOk) : []; if (!obj(g) || !/^[a-z][a-z0-9_-]{0,50}$/.test(g.id) || seen.has(g.id) || !list.length || new Set(list.map(e => e.id)).size !== list.length) { skipped++; continue; } seen.add(g.id); games.push({ id: g.id, alias: Array.isArray(g.alias) ? g.alias.filter(a => text(a, 60, true)) : [], editions: list }); }
    return { ok: true, name: text(c.name, LIMIT.name) ? c.name : "", games, skipped };
  }
  const safe = v => JSON.stringify(v).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  const collectionFile = c => `globalThis.GikCollection = ${safe(c)};\n`, releaseFile = r => `GikArcade.receive(${safe(r)});\n`;
  root.GikRelease = { LIMIT, usesB, make, check, collect, read, slug, collectionFile, releaseFile };
})(globalThis);
