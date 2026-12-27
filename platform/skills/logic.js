/* Oefeningen zonder scherm: blokkenprogramma's, code met vakken, en testen met de echte spelmotor.
   Enkel getallen en blokken van hier draaien in deze pagina. Vrije tekst van leerlingen draait enkel in GikPreview. */
(function (root) {
  "use strict";
  const DEEP = 12, MANY = 300;
  /* ---------- Blokken ---------- */
  // Categorieën en woorden komen uit de Nederlandse MakeCode Arcade. "var" is een variabele: ding en plek heten in de code net zo.
  const TYPES = {
    start: { sort: "hoed", cat: "Lussen", look: ["start", "bij opstarten"] },
    knop: { sort: "hoed", cat: "Controller", look: ["start", "op", ["keuze", "A"], "knop ingedrukt"] },
    loopsnelheid: { sort: "stapel", cat: "Controller", look: ["stapel", "verplaats", ["var", "speler"], "met knoppen vx", ["waarde", "100"]], naam: "vx", code: v => `player.speed = ${v};`, doe: (player, v) => { player.speed = v; } },
    zwaartekracht: { sort: "stapel", cat: "Sprites", look: ["stapel", "zet", ["var", "speler"], "ay (zwaartekracht) op", ["waarde", "350"]], naam: "ay (zwaartekracht)", code: v => `player.gravity = ${v};`, doe: (player, v) => { player.gravity = v; } },
    sprong: { sort: "stapel", cat: "Sprites", look: ["stapel", "zet", ["var", "speler"], "vy (snelheid y) op", ["waarde", "−150"]], naam: "vy (snelheid y)", code: v => `player.vy = ${v};`, doe: (player, v) => { player.vy = v; } },
    als: { sort: "omhelzing", cat: "Logisch", look: ["omhelzing", "als", ["voorwaarde", ""], "dan"] },
    grond: { sort: "voorwaarde", cat: "Scène", look: ["voorwaarde", "botst", ["var", "speler"], "met muur", ["keuze", "onderaan"]], test: () => "player.onGround()", waar: player => player.onGround() },
    raak: { sort: "hoed", cat: "Sprites", look: ["start", "op", ["var", "speler"], "overlapt met", ["var", "ding"], "van type", ["lijst", "kristal"]], naam: "type", lijst: "ding" },
    verwijder: { sort: "stapel", cat: "Sprites", ding: true, look: ["stapel", "vernietig", ["var", "ding"]], code: () => "ding.remove();", doe: (player, v, game, ding) => ding?.remove() },
    naarstart: { sort: "stapel", cat: "Scène", look: ["stapel", "plaats", ["var", "speler"], "bovenop startplek"], code: () => "player.toStart();", doe: player => player.toStart() },
    score: { sort: "stapel", cat: "Info", look: ["stapel", "verander score met", ["waarde", "1"]], naam: "score", code: v => more("game.score", v), doe: (player, v, game) => { game.score += v; } },
    zetscore: { sort: "stapel", cat: "Info", look: ["stapel", "zet score op", ["waarde", "0"]], naam: "score", code: v => `game.score = ${v};`, doe: (player, v, game) => { game.score = v; } },
    levens: { sort: "stapel", cat: "Info", look: ["stapel", "zet leven op", ["waarde", "3"]], naam: "leven", code: v => `game.lives = ${v};`, doe: (player, v, game) => { game.lives = v; } },
    leven: { sort: "stapel", cat: "Info", look: ["stapel", "verander leven met", ["waarde", "−1"]], naam: "leven", code: v => more("game.lives", v), doe: (player, v, game) => { game.lives += v; } },
    win: { sort: "stapel", cat: "Spel", look: ["stapel", "game over", ["keuze", "WIN"]], code: () => "game.win();", doe: (player, v, game) => game.win() },
    verlies: { sort: "stapel", cat: "Spel", look: ["stapel", "game over", ["keuze", "VERLIES"]], code: () => "game.lose();", doe: (player, v, game) => game.lose() },
    genoeg: { sort: "voorwaarde", cat: "Logisch", look: ["voorwaarde", "score ≥", ["waarde", "1"]], naam: "score", test: v => `game.score >= ${v}`, waar: (player, v, game) => game.score >= v },
    op: { sort: "voorwaarde", cat: "Logisch", look: ["voorwaarde", "leven =", ["waarde", "0"]], naam: "leven", test: v => `game.lives === ${v}`, waar: (player, v, game) => game.lives === v },
    verg: { sort: "voorwaarde", cat: "Logisch", look: ["voorwaarde", ["lijst", "score", "w", "wat", "wat"], ["lijst", "=", "z", "vergelijking", "teken"], ["waarde", "5"]], naam: "getal", test: (v, w, z) => `${WAT[w] || w || "game.score"} ${TEKEN[z] || "==="} ${v}`, waar: (player, v, game, ding, mem, b) => { const [who, what] = (WAT[b.w] || "").split("."), at = { player, game, ding }[who]; return OPS[TEKEN[b.z] || "==="](what ? at?.[what] : mem[b.w], v); } },
    anders: { sort: "omhelzing", cat: "Logisch", look: ["anders", "als", ["voorwaarde", ""], "dan"] },
    andersals: { sort: "omhelzing", cat: "Logisch", look: ["andersals", "als", ["voorwaarde", ""], "dan"] },
    herhaal: { sort: "omhelzing", lus: "i", cat: "Lussen", look: ["omhelzing", "herhaal", ["waarde", "4"], "keer"], naam: "aantal keer", kop: v => `for (let i = 0; i < ${v}; i++) {`, elk: v => Array(Math.max(0, Math.min(1000, Math.ceil(v)))).fill(0) },
    terwijl: { sort: "omhelzing", woord: "while", cat: "Lussen", look: ["omhelzing", "terwijl", ["voorwaarde", ""]] },
    zetx: { sort: "stapel", cat: "Variabelen", look: ["stapel", "zet", ["lijst", "x", "n", "variabele", "variabele"], "op", ["waarde", "56"]], naam: "waarde", code: (v, w, z, n) => `${n} = ${v};`, doe: (player, v, game, ding, plek, mem, b) => { mem[b.n] = v; } },
    xplus: { sort: "stapel", cat: "Variabelen", look: ["stapel", "verander", ["lijst", "x", "n", "variabele", "variabele"], "met", ["waarde", "32"]], naam: "waarde", code: (v, w, z, n) => more(n, v), doe: (player, v, game, ding, plek, mem, b) => { mem[b.n] += v; } },
    xwil: { sort: "stapel", cat: "Variabelen", look: ["stapel", "verander", ["lijst", "x", "n", "variabele", "variabele"], "met kies willekeurig", ["waarde", "110"], "tot", ["waarde", "160", "w", "tot"]], naam: "van", code: (v, w, z, n) => `${n} += game.random(${v}, ${w});`, doe: (player, v, game, ding, plek, mem, b) => { mem[b.n] += game.random(v, val(b.w, mem)); } },
    zetwil: { sort: "stapel", cat: "Variabelen", look: ["stapel", "zet", ["lijst", "x", "n", "variabele", "variabele"], "op kies willekeurig", ["waarde", "1"], "tot", ["waarde", "6", "w", "tot"]], naam: "van", code: (v, w, z, n) => `${n} = game.random(${v}, ${w});`, doe: (player, v, game, ding, plek, mem, b) => { mem[b.n] = game.random(v, val(b.w, mem)); } },
    xkleiner: { sort: "voorwaarde", cat: "Logisch", look: ["voorwaarde", ["lijst", "x", "n", "variabele", "variabele"], "<", ["waarde", "560"]], naam: "waarde", test: (v, w, z, n) => `${n} < ${v}`, waar: (player, v, game, ding, mem, b) => mem[b.n] < v },
    maakx: { sort: "stapel", cat: "Sprites", look: ["stapel", "maak sprite", ["lijst", "burger"], "op x", ["lijst", "x", "n", "variabele", "variabele"], "y", ["waarde", "96", "w", "y"]], naam: "sprite", lijst: "tekening", code: (v, w, z, n) => `game.place(${JSON.stringify(v)}, { x: ${n}, y: ${w} });`, doe: (player, v, game, ding, plek, mem, b) => { game.place(v, { x: mem[b.n], y: val(b.w, mem) }); } },
    maakop: { sort: "stapel", cat: "Sprites", look: ["stapel", "maak sprite", ["lijst", "burger"], "op x", ["waarde", "120", "w", "x"], "y", ["waarde", "96", "z", "y"]], naam: "sprite", lijst: "tekening", code: (v, w, z) => `game.place(${JSON.stringify(v)}, { x: ${w}, y: ${z} });`, doe: (player, v, game, ding, plek, mem, b) => { game.place(v, { x: val(b.w, mem), y: val(b.z, mem) }); } },
    dx: { sort: "stapel", cat: "Sprites", ding: true, look: ["stapel", "zet", ["var", "ding"], "x op", ["waarde", "230"]], naam: "x", code: v => `ding.x = ${v};`, doe: (player, v, game, ding) => { ding.x = v; } },
    knopb: { sort: "hoed", cat: "Controller", look: ["start", "op", ["keuze", "B"], "knop ingedrukt"] },
    altijd: { sort: "hoed", cat: "Spel", look: ["start", "op spel update voor", ["var", "ding"], "van type", ["lijst", "robot"]], naam: "type", lijst: "ding" },
    treft: { sort: "hoed", cat: "Sprites", look: ["start", "op projectiel overlapt met", ["var", "ding"], "van type", ["lijst", "robot"]], naam: "type", lijst: "ding" },
    tegel: { sort: "hoed", cat: "Scène", look: ["start", "op", ["var", "speler"], "overlapt tegel", ["lijst", "lava"]], naam: "tegel", lijst: "tegel" },
    gooi: { sort: "stapel", cat: "Sprites", look: ["stapel", "projectiel", ["lijst", "kristal"], "van", ["var", "speler"]], naam: "projectiel", lijst: "ding", code: v => `player.throw(${JSON.stringify(v)});`, doe: (player, v) => player.throw(v) },
    vx: { sort: "stapel", cat: "Sprites", ding: true, look: ["stapel", "zet", ["var", "ding"], "vx (snelheid x) op", ["waarde", "30"]], naam: "vx (snelheid x)", code: v => `ding.vx = ${v};`, doe: (player, v, game, ding) => { ding.vx = v; } },
    vy: { sort: "stapel", cat: "Sprites", ding: true, look: ["stapel", "zet", ["var", "ding"], "vy (snelheid y) op", ["waarde", "40"]], naam: "vy (snelheid y)", code: v => `ding.vy = ${v};`, doe: (player, v, game, ding) => { ding.vy = v; } },
    hoger: { sort: "voorwaarde", cat: "Logisch", ding: true, look: ["voorwaarde", ["var", "speler"], "y <", ["var", "ding"], "y"], test: () => "player.y < ding.y", waar: (player, v, game, ding) => player.y < ding.y },
    linksvan: { sort: "voorwaarde", cat: "Logisch", ding: true, look: ["voorwaarde", ["var", "speler"], "x <", ["var", "ding"], "x"], test: () => "player.x < ding.x", waar: (player, v, game, ding) => player.x < ding.x },
    lager: { sort: "voorwaarde", cat: "Logisch", ding: true, look: ["voorwaarde", ["var", "speler"], "y >", ["var", "ding"], "y"], test: () => "player.y > ding.y", waar: (player, v, game, ding) => player.y > ding.y },
    rechtsvan: { sort: "voorwaarde", cat: "Logisch", ding: true, look: ["voorwaarde", ["var", "speler"], "x >", ["var", "ding"], "x"], test: () => "player.x > ding.x", waar: (player, v, game, ding) => player.x > ding.x },
    xonder: { sort: "voorwaarde", cat: "Logisch", ding: true, look: ["voorwaarde", ["var", "ding"], "x <", ["waarde", "0"]], naam: "x", test: v => `ding.x < ${v}`, waar: (player, v, game, ding) => ding.x < v },
    xboven: { sort: "voorwaarde", cat: "Logisch", ding: true, look: ["voorwaarde", ["var", "ding"], "x >", ["waarde", "160"]], naam: "x", test: v => `ding.x > ${v}`, waar: (player, v, game, ding) => ding.x > v },
    yonder: { sort: "voorwaarde", cat: "Logisch", ding: true, look: ["voorwaarde", ["var", "ding"], "y <", ["waarde", "0"]], naam: "y", test: v => `ding.y < ${v}`, waar: (player, v, game, ding) => ding.y < v },
    yboven: { sort: "voorwaarde", cat: "Logisch", ding: true, look: ["voorwaarde", ["var", "ding"], "y >", ["waarde", "120"]], naam: "y", test: v => `ding.y > ${v}`, waar: (player, v, game, ding) => ding.y > v },
    tik: { sort: "hoed", cat: "Spel", look: ["start", "op spel update"] },
    level: { sort: "hoed", cat: "Spel", look: ["start", "op begin van een level"] },
    voortegel: { sort: "omhelzing", lus: "plek", cat: "Lussen", look: ["omhelzing", "voor element", ["var", "plek"], "van alle", ["lijst", "plek"], "locaties"], naam: "tegel", lijst: "tegel", kop: v => `for (const plek of game.tiles(${JSON.stringify(v)})) {`, elk: (v, game) => game.tiles(v) },
    vooralle: { sort: "omhelzing", lus: "ding", cat: "Lussen", look: ["omhelzing", "voor element", ["var", "ding"], "van sprites van type", ["lijst", "alien"]], naam: "type", lijst: "ding", kop: v => `for (const ding of game.things(${JSON.stringify(v)})) {`, elk: (v, game) => game.things(v) },
    zet: { sort: "stapel", cat: "Sprites", plek: true, look: ["stapel", "maak sprite", ["lijst", "burger"], "bovenop", ["var", "plek"]], naam: "sprite", lijst: "tekening", code: v => `game.place(${JSON.stringify(v)}, plek);`, doe: (player, v, game, ding, plek) => { game.place(v, plek); } },
    dlevens: { sort: "stapel", cat: "Sprites", ding: true, look: ["stapel", "zet", ["var", "ding"], "leven op", ["waarde", "3"]], naam: "leven", code: v => `ding.lives = ${v};`, doe: (player, v, game, ding) => { ding.lives = v; } },
    dleven: { sort: "stapel", cat: "Sprites", ding: true, look: ["stapel", "verander", ["var", "ding"], "leven met", ["waarde", "−1"]], naam: "leven", code: v => more("ding.lives", v), doe: (player, v, game, ding) => { ding.lives += v; } },
    dop: { sort: "voorwaarde", cat: "Logisch", ding: true, look: ["voorwaarde", ["var", "ding"], "leven =", ["waarde", "0"]], naam: "leven", test: v => `ding.lives === ${v}`, waar: (player, v, game, ding) => ding.lives === v },
    wegmet: { sort: "stapel", cat: "Sprites", ding: true, look: ["stapel", "vernietig", ["var", "ding"], "met", ["lijst", "vuur"], "effect"], naam: "effect", lijst: "effect", code: v => `ding.remove(${JSON.stringify(v)});`, doe: (player, v, game, ding) => ding.remove(v) },
    beeld: { sort: "stapel", cat: "Sprites", look: ["stapel", "zet", ["var", "speler"], "afbeelding op", ["lijst", "astronaut"]], naam: "afbeelding", lijst: "beeld", code: v => `player.image = ${JSON.stringify(v)};`, doe: (player, v) => { player.image = v; } },
    spiegel: { sort: "stapel", cat: "Sprites", look: ["stapel", "draai", ["var", "speler"], "afbeelding naar", ["keuze", "links"]], code: () => "player.flip = true;", doe: player => { player.flip = true; } },
    recht: { sort: "stapel", cat: "Sprites", look: ["stapel", "draai", ["var", "speler"], "afbeelding naar", ["keuze", "rechts"]], code: () => "player.flip = false;", doe: player => { player.flip = false; } },
    zeg: { sort: "stapel", cat: "Sprites", tekst: 60, look: ["stapel", ["var", "speler"], "zegt", ["waarde", "Hallo!"]], naam: "tekst", code: v => `player.say(${JSON.stringify(v)});`, doe: (player, v) => player.say(v) },
    zegv: { sort: "stapel", cat: "Variabelen", look: ["stapel", ["var", "speler"], "zegt", ["lijst", "x", "n", "variabele", "variabele"]], naam: "waarde", code: (v, w, z, n) => `player.say(${n});`, doe: (player, v, game, ding, plek, mem, b) => player.say(mem[b.n]) },
    dzeg: { sort: "stapel", cat: "Sprites", ding: true, tekst: 60, look: ["stapel", ["var", "ding"], "zegt", ["waarde", "Hallo!"]], naam: "tekst", code: v => `ding.say(${JSON.stringify(v)});`, doe: (player, v, game, ding) => ding.say(v) },
    bericht: { sort: "stapel", cat: "Spel", tekst: 60, look: ["stapel", "splash", ["waarde", "Vind de vlag!"]], naam: "tekst", code: v => `game.splash(${JSON.stringify(v)});`, doe: (player, v, game) => game.splash(v) },
    geluid: { sort: "stapel", cat: "Muziek", look: ["stapel", "speel geluid", ["lijst", "munt"]], naam: "geluid", lijst: "geluid", code: v => `game.sound(${JSON.stringify(v)});`, doe: (player, v, game) => game.sound(v) },
    schud: { sort: "stapel", cat: "Scène", look: ["stapel", "cameratrilling"], code: () => "game.shake();", doe: (player, v, game) => game.shake() },
    volgend: { sort: "stapel", cat: "Scène", look: ["stapel", "zet tegelkaart op volgend level"], code: () => "game.nextLevel();", doe: (player, v, game) => game.nextLevel() },
    omhoog: { sort: "voorwaarde", cat: "Logisch", look: ["voorwaarde", ["var", "speler"], "vy (snelheid y) < 0"], test: () => "player.vy < 0", waar: player => player.vy < 0 },
    omlaag: { sort: "voorwaarde", cat: "Logisch", look: ["voorwaarde", ["var", "speler"], "vy (snelheid y) > 0"], test: () => "player.vy > 0", waar: player => player.vy > 0 },
    loopt: { sort: "voorwaarde", cat: "Logisch", look: ["voorwaarde", ["var", "speler"], "vx (snelheid x) ≠ 0"], test: () => "player.vx !== 0", waar: player => player.vx !== 0 },
    naarlinks: { sort: "voorwaarde", cat: "Logisch", look: ["voorwaarde", ["var", "speler"], "vx (snelheid x) < 0"], test: () => "player.vx < 0", waar: player => player.vx < 0 },
    naarrechts: { sort: "voorwaarde", cat: "Logisch", look: ["voorwaarde", ["var", "speler"], "vx (snelheid x) > 0"], test: () => "player.vx > 0", waar: player => player.vx > 0 }
  };
  // Elk startblok opent een regel. "ding" geeft het voorwerp door waarover ze gaat.
  const HATS = { start: null, knop: ["onPress", "A"], knopb: ["onPress", "B"], raak: ["onTouch"], altijd: ["onUpdate"], treft: ["onHit"], tegel: ["onTile"], tik: ["onUpdate", ""], level: ["onLevel", ""] }, GELUID = ["munt", "spring", "raak", "versla", "boem", "gooi", "toeter", "win", "verlies"], EFFECT = ["vuur", "rook", "sterren", "confetti"], THING = ["raak", "altijd", "treft"];
  const WAT = { score: "game.score", leven: "game.lives", level: "game.level", "speler x": "player.x", "speler y": "player.y", "speler vx": "player.vx", "speler vy": "player.vy", "ding x": "ding.x", "ding y": "ding.y", "ding vx": "ding.vx", "ding vy": "ding.vy", "ding leven": "ding.lives" }, TEKEN = { "=": "===", "≠": "!==", "<": "<", "≤": "<=", ">": ">", "≥": ">=" };
  const dingy = b => TYPES[b.t].ding || b.t === "verg" && /^ding /.test(b.w);
  /* ---------- Variabelen van de leerling ---------- */
  // Een naam moet ook in JavaScript kloppen en mag niets anders in het spel betekenen.
  const TAKEN = new Set(`break case catch class const continue debugger default delete do else enum export extends false finally for function if import in instanceof new null return super switch this throw true try typeof var void while with yield let static await async implements interface package private protected public eval arguments undefined NaN Infinity Math Number String Object Array Date Map Set JSON console window document self globalThis i of player game ding plek ${Object.keys(WAT).filter(k => !k.includes(" ")).join(" ")}`.split(" ")), isName = v => typeof v === "string" && /^[A-Za-z][A-Za-z0-9_]{0,19}$/.test(v) && !TAKEN.has(v);
  /* Maakt van "aantal munten" de naam aantalMunten. Geeft { name } of { fault }. */
  function varName(text, others = []) {
    const parts = String(text).normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^A-Za-z0-9_]+/).filter(Boolean), name = parts.map((w, i) => i ? w[0].toUpperCase() + w.slice(1) : w).join("");
    if (!name) return { fault: "Typ een naam, bijvoorbeeld munten." }; if (!/^[A-Za-z]/.test(name)) return { fault: "Begin de naam met een letter." }; if (name.length > 20) return { fault: "Kies een kortere naam. Er passen 20 tekens in." }; if (TAKEN.has(name)) return { fault: `“${name}” betekent al iets in het spel. Kies een andere naam.` }; if (others.includes(name)) return { fault: `Er bestaat al een variabele “${name}”.` }; return { name };
  }
  const isValue = (f, t) => !f.lijst && !TYPES[t].tekst;
  /* Alle variabelen van een programma, in de volgorde waarin ze gemaakt zijn. */
  const vars = p => [...new Set([...p.vars || [], ...every(p).flatMap(b => [b.n, b.t === "verg" && !Object.hasOwn(WAT, b.w) ? b.w : null]).filter(Boolean)])];
  const uses = (b, name) => b.n === name || b.t === "verg" && b.w === name || fields(b.t).some(f => isValue(f, b.t) && b[f.key] === name);
  const val = (v, mem) => v in mem ? mem[v] : number(v) ?? 0;
  function rename(p, from, to) { for (const b of every(p)) { if (b.n === from) b.n = to; if (b.t === "verg" && b.w === from) b.w = to; for (const f of fields(b.t)) if (isValue(f, b.t) && b[f.key] === from) b[f.key] = to; } p.vars = vars({ stacks: [], vars: (p.vars || []).map(v => v === from ? to : v) }); }
  /* Verwijdert een variabele met haar blokken. Stond ze in een getalvak, dan komt daar 0. */
  function forget(p, name) {
    const gone = b => b.n === name || b.t === "verg" && b.w === name, clear = list => { for (let i = list.length - 1; i >= 0; i--) { const b = list[i]; if (gone(b)) { list.splice(i, 1); continue; } for (const k of ["c", "c2"]) if (b[k] && gone(b[k])) b[k] = null; bodies(b).forEach(clear); } };
    p.stacks.forEach(s => clear(s.list)); p.stacks = p.stacks.filter(s => s.list.length); for (const b of every(p)) for (const f of fields(b.t)) if (isValue(f, b.t) && b[f.key] === name) b[f.key] = "0"; p.vars = (p.vars || []).filter(v => v !== name);
  }
  /* De invulvakken van een blok, in leesvolgorde. Het eerste vak heet v, een tweede w, een derde z. */
  const fields = t => TYPES[t].look.filter(x => ["waarde", "lijst"].includes(x[0])).map(x => ({ key: x[2] || "v", naam: x[3] || TYPES[t].naam, start: x[1], lijst: x[0] === "lijst" ? x[4] || TYPES[t].lijst : null, max: x[0] === "lijst" ? 40 : TYPES[t].tekst || 20 }));
  // Elk blok met een mond heeft één tot drie binnenkanten (dan, anders als, anders) en hoogstens twee voorwaarden.
  const conds = b => [b.c, b.c2].filter(Boolean), bodies = b => [b.b, b.d, b.e].filter(Boolean);
  const more = (name, v) => v < 0 ? `${name} -= ${-v};` : `${name} += ${v};`;
  const number = v => { const t = String(v ?? "").trim().replace(/[−–]/g, "-").replace(",", "."); return /^-?\d+(\.\d+)?$/.test(t) && Math.abs(Number(t)) <= 5000 ? Number(t) : null; };
  const make = t => { const k = TYPES[t], b = { t }; for (const f of fields(t)) b[f.key] = f.start; if (k.sort === "hoed" || k.sort === "omhelzing") b.b = []; if (["anders", "andersals"].includes(t)) b.e = []; if (k.sort === "omhelzing" && !k.lus) b.c = null; if (t === "andersals") { b.c2 = null; b.d = []; } return b; };
  /* Leest een bewaard programma. Onbekende vormen geven null, zodat een beschadigd bestand niets kan breken. */
  function load(text) {
    let left = MANY; const list = (v, depth) => { if (!Array.isArray(v) || depth > DEEP) throw 0; return v.map(b => block(b, depth)); };
    const inside = (v, depth) => { const l = list(v, depth); if (l.some(x => !["stapel", "omhelzing"].includes(TYPES[x.t].sort))) throw 0; return l; };
    function block(b, depth) {
      if (!b || !Object.hasOwn(TYPES, b.t) || !left--) throw 0; const k = TYPES[b.t], out = { t: b.t };
      if (b.t === "xwil" && b.w === undefined) { const m = /^(\d+) tot (\d+)$/.exec(b.v); if (m) b = { ...b, v: m[1], w: m[2] }; } /* eerste vorm: één lijst */ for (const f of fields(b.t)) out[f.key] = String(b[f.key] ?? (f.key === "v" ? "" : f.start)).slice(0, f.max); if (out.n !== undefined && !isName(out.n)) throw 0; if (b.t === "verg" && !Object.hasOwn(WAT, out.w) && !isName(out.w)) throw 0; if (k.sort === "hoed" || k.sort === "omhelzing") out.b = inside(b.b, depth + 1); if (b.t === "andersals") out.d = inside(b.d, depth + 1); if (["anders", "andersals"].includes(b.t)) out.e = inside(b.e, depth + 1);
      if (k.sort === "omhelzing" && !k.lus) for (const c of b.t === "andersals" ? ["c", "c2"] : ["c"]) { out[c] = b[c] ? block(b[c], depth + 1) : null; if (out[c] && TYPES[out[c].t].sort !== "voorwaarde") throw 0; } return out;
    }
    try {
      const p = JSON.parse(text); if (!Array.isArray(p?.stacks)) return null; const at = v => Number.isFinite(v) ? Math.max(0, Math.min(2000, Math.round(v))) : 0;
      const own = (Array.isArray(p.vars) ? p.vars : []).filter(isName).slice(0, 40), out = { stacks: p.stacks.map(s => { const l = list(s.list, 0); if (!l.length || l.length > 1 && l.some(b => !["stapel", "omhelzing"].includes(TYPES[b.t].sort))) throw 0; return { x: at(s.x), y: at(s.y), list: l }; }) }; if (own.length) out.vars = own; return out;
    } catch { return null; }
  }
  const save = p => JSON.stringify(p, (k, v) => k === "i" ? undefined : v);
  const hats = p => Object.keys(HATS).flatMap(t => p.stacks.filter(s => s.list[0].t === t).map(s => s.list[0])), loose = p => p.stacks.filter(s => TYPES[s.list[0].t].sort !== "hoed");
  const every = p => { const out = [], go = b => { out.push(b); conds(b).forEach(go); bodies(b).forEach(l => l.forEach(go)); }; p.stacks.forEach(s => s.list.forEach(go)); return out; };
  const needs = list => list.some(b => dingy(b) || conds(b).some(dingy) || TYPES[b.t].lus !== "ding" && bodies(b).some(needs));
  /* Eén bron voor de tekst en voor de regelnummers. Een leeg vak of leeg getal krijgt een veilige waarde en een melding. */
  function write(p) {
    const lines = [], faults = [], known = vars(p), put = text => { lines.push(text); return lines.length; };
    const worth = b => { let bad = false; const values = fields(b.t).map(f => { const v = b[f.key]; if (f.lijst) return v; if (TYPES[b.t].tekst) { if (!v.trim()) bad ||= "Vul een tekst in."; return v; } if (known.includes(v)) return v; const n = number(v); if (n === null) bad ||= `Vul een getal in bij ${f.naam}.`; return n ?? 0; }), at = {}; fields(b.t).forEach((f, i) => { at[f.key] = values[i]; }); return [[at.v, at.w, at.z, at.n], bad]; };
    const lost = (b, n, at) => { const say = `“${TYPES[b.t].look.slice(1).map(x => !Array.isArray(x) ? x : ["var", "keuze"].includes(x[0]) ? x[1] : x[0] === "lijst" && x[4] ? b[x[2]] : "…").join(" ")}” werkt enkel`; if (dingy(b) && !at.ding) faults.push({ line: n, text: `${say} in een startblok met “ding”, zoals “op speler overlapt met ding van type …”.` }); if (TYPES[b.t].plek && !at.plek) faults.push({ line: n, text: `${say} in het blok “voor element plek …”.` }); };
    // Een variabele hoort bij het hele programma. Komt ze in "bij opstarten" het eerst voor in "zet … op", dan maakt dat blok haar. Anders staat ze bovenaan met waarde 0.
    const deep = b => every({ stacks: [{ list: [b] }] }), attached = hats(p).flatMap(deep), inUse = known.filter(v => attached.some(b => uses(b, v))), born = new Set(), none = [];
    for (const v of inUse) { const top = hats(p).find(h => h.t === "start")?.b.find(b => deep(b).some(x => uses(x, v))); if (["zetx", "zetwil"].includes(top?.t) && top.n === v && top.v !== v && top.w !== v) born.add(top); else none.push(v); }
    const body = (list, pad, touch) => list.forEach(b => {
      if (TYPES[b.t].lus) { const [v, bad] = worth(b), n = put(pad + TYPES[b.t].kop(...v)); if (bad) faults.push({ line: n, text: bad }); body(b.b, pad + "  ", { ...touch, [TYPES[b.t].lus]: true }); put(pad + "}"); return; }
      if (TYPES[b.t].sort === "omhelzing") { const head = (c, open) => { const [v, bad] = c ? worth(c) : [[]], n = put(`${pad}${open} (${c ? TYPES[c.t].test(...v) : "false"}) {`); if (bad) faults.push({ line: n, text: bad }); if (!c) faults.push({ line: n, text: `Het blok “${b.t === "terwijl" ? "terwijl" : open.includes("else") ? "anders als" : "als"}” heeft nog geen voorwaarde. Leg er een in het lege vak.` }); else lost(c, n, touch); }; head(b.c, TYPES[b.t].woord || "if"); body(b.b, pad + "  ", touch); if (b.d) { head(b.c2, "} else if"); body(b.d, pad + "  ", touch); } if (b.e) { put(pad + "} else {"); body(b.e, pad + "  ", touch); } put(pad + "}"); return; }
      const [v, bad] = worth(b), n = put(pad + (born.has(b) ? "let " : "") + TYPES[b.t].code(...v)); if (bad) faults.push({ line: n, text: bad }); lost(b, n, touch);
    });
    none.forEach(v => put(`let ${v} = 0;`));
    for (const h of hats(p)) { if (!h.b.length) continue; if (lines.length) put(""); if (h.t === "start") body(h.b, "", {}); else { const [on, key] = HATS[h.t], uses = THING.includes(h.t) && needs(h.b); put(`game.${on}(${key === "" ? "" : JSON.stringify(key ?? h.v) + ", "}(${uses ? "ding" : ""}) => {`); body(h.b, "  ", { ding: THING.includes(h.t) }); put("});"); } }
    return { text: lines.length ? lines.join("\n") + "\n" : "// Nog geen code: klik blokken aan een startblok vast.\n", faults, loose: loose(p).length };
  }
  /* De code van één los blok met zijn beginwaarden, voor de kaarten. */
  const eigen = (t, name) => fields(t).some(f => f.lijst === "variabele") ? { n: name, ...{ zetx: { v: "0" }, xplus: { v: "1" }, xwil: { v: "1", w: "6" } }[t] } : {}; // beginwaarden in de eigen game
  const sample = (t, own = {}) => { const at = {}; for (const f of fields(t)) { const s = own[f.key] ?? f.start; at[f.key] = f.lijst || TYPES[t].tekst ? s : number(s); } return (TYPES[t].code || TYPES[t].test)?.(at.v, at.w, at.z, at.n); };

  /* ---------- Van code terug naar blokken ---------- */
  /* Leest JavaScript die uit onze blokken bestaat, ook als de leerling ze zelf typte. Er wordt niets uitgevoerd.
     Geeft { program, notes } of { line, text } bij de eerste regel zonder blok. */
  function parse(source) {
    const toks = [], rows = source.split("\n"), RE = /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|[A-Za-z_$][\w$]*|\d+(?:\.\d+)?|=>|===|!==|==|!=|<=|>=|\+=|-=|\*=|\/=|\+\+|--|&&|\|\||[^\s]/y; let line = 1, notes = false; const own = new Set(), isVar = t => typeof t === "string" && (t === "x" || own.has(t)), GETAL = "Een variabele in een blok bewaart een getal.";
    const stop = (at, why) => { throw { line: at, why }; };
    for (RE.lastIndex = 0; RE.lastIndex < source.length;) { const t = RE.exec(source)[0]; if (/^\/[/*]/.test(t)) notes ||= !/^\/\/ ?(?:Mijn game|Hier komen jouw spelregels\.|Nog geen code: .*)\s*$/.test(t); else if (/\S/.test(t)) toks.push({ t, line }); line += t.split("\n").length - 1; }
    let at = 0; const peek = (n = 0) => toks[at + n]?.t, here = () => (toks[at] || toks.at(-1) || { line: 1 }).line, is = (...l) => l.every((t, i) => peek(i) === t), eat = (...l) => is(...l) && (at += l.length, true), need = (...l) => { for (const t of l) if (!eat(t)) stop(here()); }, end = () => { eat(";"); };
    const show = n => String(n).replace("-", "−"), mk = (t, o = {}) => ({ ...make(t), ...o }), str = () => { const t = peek(); if (!/^["']/.test(t || "")) stop(here()); at++; if (/\\(?!["'\\])/.test(t)) stop(here()); return t.slice(1, -1).replace(/\\(.)/g, "$1"); };
    const num = () => { const minus = eat("-"); if (!minus) eat("+"); const t = peek(); if (!/^\d/.test(t || "")) stop(here()); at++; const n = minus ? -t : +t; if (Math.abs(n) > 5000) stop(here(), "In een blok past een getal van −5000 tot 5000."); return n; };
    /* names: hoe ding, plek en de teller in dit stuk code heten. */
    const path = names => { let t = peek(); if (!/^[A-Za-z_$]/.test(t || "")) stop(here()); at++; const own = Object.keys(names).find(k => names[k] === t); if (own) t = own; else if (["ding", "plek"].includes(t)) stop(here()); else if (!is(".") && !is("(") && !isVar(t) && !/^(?:true|false|null|undefined)$/.test(t)) stop(toks[at - 1].line, `“${t}” bestaat nog niet. Maak de variabele eerst met let ${t} = 0;`); return eat(".") ? `${t}.${toks[at++]?.t}` : t; };
    /* Een getal of de naam van een variabele. */
    const worth = names => { const t = peek(); if (isVar(t) && peek(1) !== "." && !Object.values(names).includes(t)) { at++; return t; } return num(); }, named = w => isVar(w) ? { n: w } : {};
    const cond = names => {
      const n = here(); if (eat("(")) { const c = cond(names); need(")"); return c; } if (eat("!")) { const c = cond(names); return { not: c }; } if (eat("false")) return null;
      const side = () => /^[\d+-]/.test(peek() || "") ? num() : path(names); let a = side(); if (a === "player.onGround") { need("(", ")"); return mk("grond"); }
      let op = peek(); if (op === "=") stop(n, "Eén = geeft een waarde. Vergelijken doe je met ===."); at++; op = { "==": "===", "!=": "!==" }[op] || op; let b = side(); if (!OPS[op] || op === "==") stop(n); if (typeof a === "number" || /^ding\./.test(a) && /^player\./.test(b) || isVar(a) && typeof b === "string" && !isVar(b)) { [a, b] = [b, a]; op = TURN[op] || op; }
      const t = `${a} ${op} `, fixed = Object.keys(TYPES).find(k => TYPES[k].sort === "voorwaarde" && !fields(k).length && TYPES[k].test() === t + b); if (fixed) return mk(fixed); if (typeof b !== "number" && !isVar(b)) stop(n); const open = Object.keys(TYPES).find(k => TYPES[k].sort === "voorwaarde" && k !== "verg" && TYPES[k].naam && TYPES[k].test("#", 0, 0, isVar(a) ? a : "") === t + "#"); if (open) return mk(open, { v: show(b), ...named(a) });
      const w = isVar(a) ? a : Object.keys(WAT).find(k => WAT[k] === a), z = Object.keys(TEKEN).find(k => TEKEN[k] === op); if (!w) stop(n); return mk("verg", { w, z, v: show(b) });
    };
    const all = names => { const l = [cond(names)], n = here(); while (eat("&&")) l.push(cond(names)); if (is("||")) stop(n, "Voor “of” bestaat nog geen blok. Schrijf twee keer als."); return l; };
    const body = names => { if (!eat("{")) return statement(names); const out = []; while (!eat("}")) { if (at >= toks.length) stop(here(), "Er ontbreekt een }."); out.push(...statement(names)); } return out; };
    function choose(names) {
      const n = here(); need("("); const tests = all(names); need(")"); const yes = body(names); let no = null; if (eat("else")) no = eat("if") ? choose(names) : body(names);
      if (tests.length > 1) { if (no || tests.some(c => c?.not)) stop(n, "Voor “en” met anders bestaat nog geen blok. Leg twee keer als in elkaar."); return [tests.reduceRight((inner, c) => [mk("als", { c, b: inner })], yes)[0]]; }
      let c = tests[0]; if (c?.not) { let turn = true; c = c.not; while (c?.not) { c = c.not; turn = !turn; } if (turn) return [mk("anders", { c, b: no || [], e: yes })]; }
      if (!no) return [mk("als", { c, b: yes })]; const next = no.length === 1 && ["als", "anders"].includes(no[0].t) && no[0]; return [next ? mk("andersals", { c, b: yes, c2: next.c, d: next.b, e: next.e || [] }) : mk("anders", { c, b: yes, e: no })];
    }
    let stepped = null; // game.place("munt", { x: 40 + i * 32, … }) wordt een lus met x
    function repeat(names) {
      const n = here(); need("("); if (!eat("const")) need("let"); const name = toks[at++]?.t;
      if (eat("of")) { need("game", "."); const kind = toks[at++]?.t; if (!["things", "tiles"].includes(kind)) stop(n); need("("); const v = str(); need(")", ")"); return [mk(kind === "things" ? "vooralle" : "voortegel", { v, b: body({ ...names, [kind === "things" ? "ding" : "plek"]: name }) })]; }
      need("="); const from = num(); need(";", name); const op = toks[at++]?.t; if (!["<", "<="].includes(op)) stop(n); const to = worth(names); need(";"); let by = 1; if (eat("++")) need(name); else { need(name); if (!eat("++")) { need("+="); by = num(); } } need(")"); if (by < 1) stop(n); if (typeof to === "string") { if (from || by !== 1 || op !== "<") stop(n); const old = stepped; stepped = null; const b = body({ ...names, i: name }); if (stepped) stop(n); stepped = old; return [mk("herhaal", { v: to, b })]; }
      const times = Math.max(0, Math.ceil((to + (op === "<=" ? 1 : 0) - from) / by)), old = stepped; stepped = null; const inner = body({ ...names, i: name }), s = stepped; stepped = old; if (!s) return [mk("herhaal", { v: show(times), b: inner })];
      if (from || by !== 1) stop(n); return [mk("zetx", { v: show(s.from) }), mk("herhaal", { v: show(times), b: [...inner, mk("xplus", { v: show(s.by) })] })];
    }
    const PLAIN = { "game.win": "win", "game.lose": "verlies", "game.shake": "schud", "game.nextLevel": "volgend", "player.toStart": "naarstart" }, TEXT = { "player.throw": "gooi", "player.say": "zeg", "ding.say": "dzeg", "game.splash": "bericht", "game.sound": "geluid" }, SET = { "player.speed": "loopsnelheid", "player.gravity": "zwaartekracht", "player.vy": "sprong", "game.score": "zetscore", "game.lives": "levens", "ding.x": "dx", "ding.vx": "vx", "ding.vy": "vy", "ding.lives": "dlevens" }, ADD = { "game.score": "score", "game.lives": "leven", "ding.lives": "dleven" }, setter = w => isVar(w) ? "zetx" : SET[w], adder = w => isVar(w) ? "xplus" : ADD[w];
    function statement(names) {
      const n = here(); if (eat(";")) return []; if (eat("if")) return choose(names); if (eat("for")) return repeat(names);
      if (eat("while")) { need("("); const c = all(names); need(")"); if (c.length > 1 || c[0]?.not) stop(n); return [mk("terwijl", { c: c[0], b: body(names) })]; }
      if (eat("let") || eat("var") || eat("const")) { const v = peek(); if (peek(1) !== "=") stop(n, `Geef de variabele meteen een getal, zoals let ${v} = 0;`); if (!/^[\d+-]/.test(peek(2) || "") && !isVar(peek(2)) && !(peek(2) === "game" && peek(4) === "random")) stop(n, GETAL); }
      const w = path(names); if (eat("(")) {
        if (PLAIN[w]) { need(")"); end(); return [mk(PLAIN[w])]; } if (w === "player.say" && isVar(peek()) && peek(1) === ")") { const v = toks[at].t; at += 2; end(); return [mk("zegv", { n: v })]; } if (TEXT[w]) { const v = str(); if (!is(")")) stop(n); need(")"); end(); return [mk(TEXT[w], { v })]; } if (w === "ding.remove") { const v = is(")") ? null : str(); need(")"); end(); return [v === null ? mk("verwijder") : mk("wegmet", { v })]; }
        if (w !== "game.place") stop(n); const v = str(); need(","); if (peek() === names.plek && names.plek) { at++; need(")"); end(); return [mk("zet", { v })]; } need("{"); const got = {};
        do { const k = toks[at++]?.t; if (!["x", "y"].includes(k) || k in got) stop(n); if ((is(",") || is("}")) && isVar(k)) got[k] = k; else { need(":"); { got[k] = worth(names); if (k === "x" && typeof got.x === "number" && names.i && eat("+", names.i)) { const by = eat("*") ? num() : 1; if (stepped || /(?<![\w.])x(?!\s*:)(?![\w])/.test(bald(source))) stop(n); stepped = { from: got.x, by }; got.x = "x"; } } } } while (eat(",") && !is("}")); need("}", ")"); end(); if (!("x" in got && "y" in got)) stop(n); return [typeof got.x === "string" ? mk("maakx", { v, n: got.x, w: show(got.y) }) : mk("maakop", { v, w: show(got.x), z: show(got.y) })];
      }
      if (["++", "--"].includes(peek())) { const v = toks[at++].t === "++" ? 1 : -1; end(); if (!adder(w)) stop(n); return [mk(adder(w), { ...named(w), v: show(v) })]; }
      if (is("+=") || is("-=")) { const sign = toks[at++].t === "+=" ? 1 : -1; if (!adder(w)) stop(n); if (isVar(w) && sign === 1 && eat("game", ".", "random", "(")) { const v = worth(names); need(","); const to = worth(names); need(")"); end(); return [mk("xwil", { n: w, v: show(v), w: show(to) })]; } let v = worth(names); if (sign < 0) { if (typeof v === "string") stop(n, "Een variabele aftrekken kan nog niet met een blok."); v = -v; } end(); return [mk(adder(w), { ...named(w), v: show(v) })]; }
      need("="); if (w === "player.image") { const v = str(); end(); return [mk("beeld", { v })]; } if (w === "player.flip") { const yes = eat("true"); if (!yes) need("false"); end(); return [mk(yes ? "spiegel" : "recht")]; }
      if (!setter(w)) stop(n); if (isVar(w) && eat("game", ".", "random", "(")) { const v = worth(names); need(","); const to = worth(names); need(")"); end(); return [mk("zetwil", { n: w, v: show(v), w: show(to) })]; } if (adder(w) && /^[A-Za-z]/.test(peek() || "") && (!isVar(peek()) || peek() === w && ["+", "-"].includes(peek(1)))) { if (path(names) !== w) stop(n); const sign = eat("+") ? 1 : (need("-"), -1), v = sign < 0 ? -num() : worth(names); end(); return [mk(adder(w), { ...named(w), v: show(v) })]; } const v = worth(names); end(); return [mk(setter(w), { ...named(w), v: show(v) })];
    }
    function rule() {
      const n = here(); need("game", "."); const on = toks[at++].t; need("("); const v = /^["']/.test(peek() || "") ? str() : null; if (v !== null) need(","); let name = null; if (eat("function")) { need("("); if (!is(")")) name = toks[at++].t; need(")"); } else { if (eat("(")) { if (!is(")")) name = toks[at++].t; need(")"); } else name = toks[at++].t; need("=>"); }
      const t = Object.keys(HATS).find(k => HATS[k]?.[0] === on && (HATS[k][1] === undefined ? v !== null : HATS[k][1] === "" ? v === null : String(v).toUpperCase() === HATS[k][1])); if (!t || !is("{")) stop(n); const b = body(THING.includes(t) && name ? { ding: name } : {}); need(")"); end(); return mk(t, { ...(HATS[t][1] === undefined ? { v } : {}), b });
    }
    try {
      toks.forEach((k, i) => { if (!["let", "const", "var"].includes(k.t) || toks[i - 1]?.t === "(" && toks[i - 2]?.t === "for") return; const v = toks[i + 1]?.t || "", made = varName(v); if (own.has(v)) stop(k.line, `De variabele “${v}” wordt twee keer gemaakt. Laat let de tweede keer weg.`); if (made.name !== v) stop(k.line, made.fault || `De naam “${v}” past niet in een blok. Gebruik enkel letters en cijfers.`); own.add(v); });
      const first = [], hats = []; while (at < toks.length) { if (is("game", ".") && /^on[A-Z]/.test(peek(2) || "")) hats.push(rule()); else first.push(...statement({})); }
      const p = load(JSON.stringify({ stacks: [mk("start", { b: first }), ...hats].map(b => ({ x: 0, y: 0, list: [b] })), vars: [...own] })); return p ? { program: p, notes } : { line: 1, text: "Dit is te veel code voor de blokken." };
    } catch (e) { if (!e.line) throw e; const said = (rows[e.line - 1] || "").trim(); return { line: e.line, text: e.why || `Voor “${said.length > 50 ? said.slice(0, 49) + "…" : said}” bestaat nog geen blok.` }; }
  }
  /* Geschatte hoogte van een blok met alles erin: dezelfde maten als het werkblad. */
  const tall = b => { const k = TYPES[b.t], sum = l => Math.max(28, l.reduce((n, x) => n + tall(x), 0)); return !b.b ? 48 : (k.look.some(l => l[0] === "voorwaarde") ? 56 : 48) + sum(b.b) + (b.d ? 56 + sum(b.d) : 0) + (b.e ? 36 + sum(b.e) : 0) + 24; };
  /* Legt gelezen blokken op het werkblad. Wat er al stond, houdt zijn plaats. Losse blokken blijven liggen. */
  function place(p, old) {
    const left = old ? old.stacks.filter(s => TYPES[s.list[0].t].sort === "hoed") : [], out = p.stacks.map(s => { const b = s.list[0], n = left.findIndex(o => o.list[0].t === b.t && same(o.list[0].v) === same(b.v)), o = n < 0 ? null : left.splice(n, 1)[0]; return { ...s, x: o ? o.x : 12, y: o ? o.y : Infinity }; }), high = s => s.list.reduce((n, b) => n + tall(b), 0);
    let low = 16; const set = out.filter(s => s.y < Infinity).sort((a, b) => a.y - b.y); for (const s of set) { const above = set.slice(0, set.indexOf(s)).filter(a => Math.abs(a.x - s.x) < 420); s.y = Math.max(s.y, ...above.map(a => a.y + high(a) + 24)); low = Math.max(low, s.y + high(s) + 24); } for (const s of out.filter(s => s.y === Infinity)) { s.y = low; low += high(s) + 24; }
    const free = (old ? loose(old) : []).map(s => { const x = { ...s, y: Math.max(s.y, low) }; low = x.y + high(x) + 24; return x; }); const known = [...new Set([...old ? vars(old) : [], ...vars(p)])]; return { stacks: [...out, ...free], ...(known.length ? { vars: known } : {}) };
  }
  /* Voert blokken rechtstreeks uit, zonder tekst te evalueren. */
  function runner(p) {
    const mem = Object.create(null); for (const v of vars(p)) mem[v] = 0; const go = (list, player, game, ding, plek) => { const test = c => !!c && TYPES[c.t].waar(player, val(c.v, mem), game, ding, mem, c); for (const b of list) { const k = TYPES[b.t]; if (b.t === "herhaal") { for (let n = 0; n < val(b.v, mem); n++) { if (n >= 1000) { if (b.v in mem) throw new Error("De lus stopt nooit."); break; } go(b.b, player, game, ding, plek); } } else if (k.lus) for (const x of k.elk(k.lijst ? b.v : number(b.v) ?? 0, game)) go(b.b, player, game, k.lus === "ding" ? x : ding, k.lus === "plek" ? x : plek); else if (b.t === "terwijl") { for (let n = 0; test(b.c); n++) { if (n >= 1000) throw new Error("De lus stopt nooit."); go(b.b, player, game, ding, plek); } } else if (k.sort === "omhelzing") { if (test(b.c)) go(b.b, player, game, ding, plek); else if (b.d && test(b.c2)) go(b.d, player, game, ding, plek); else if (b.e) go(b.e, player, game, ding, plek); } else k.doe(player, k.lijst || k.tekst ? b.v : val(b.v, mem), game, ding, plek, mem, b); } };
    return (player, game) => { for (const h of hats(p)) if (h.t === "start") go(h.b, player, game); else { const [on, key] = HATS[h.t]; if (h.b.length) key === "" ? game[on](() => go(h.b, player, game)) : game[on](key ?? h.v, ding => go(h.b, player, game, ding)); } };
  }

  /* ---------- Code met vakken ---------- */
  // In een sjabloon staat elk vak als «nummer». Al de rest ligt vast.
  const pieces = template => template.split(/«(\d+)»/).map((t, i) => i % 2 ? Number(t) : t), quote = t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const fill = (template, values) => pieces(template).map(p => typeof p === "number" ? values[p] ?? "" : p).join("");
  function read(template, text) { const order = [], m = new RegExp("^" + pieces(template).map(p => typeof p === "number" ? (order.push(p), "([^\\n]*?)") : quote(p)).join("") + "$").exec(text); if (!m) return null; const out = []; order.forEach((n, i) => { out[n] = m[i + 1]; }); return out; }

  /* Namen, vergelijkingen en opdrachten in een vak. Er wordt niets geëvalueerd: enkel deze vormen tellen. */
  const bare = v => String(v ?? "").trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, "").trim(), same = v => bare(v).toLowerCase().replace(/-/g, " "), OPS = { ">=": (a, b) => a >= b, ">": (a, b) => a > b, "<=": (a, b) => a <= b, "<": (a, b) => a < b, "===": (a, b) => a === b, "==": (a, b) => a === b, "!==": (a, b) => a !== b, "!=": (a, b) => a !== b }, TURN = { ">": "<", "<": ">", ">=": "<=", "<=": ">=" };
  function compare(text, who) {
    const t = String(text).trim().replace(/^\(([^()]*)\)$/, "$1").trim(), name = who.includes(".") ? who : `game.${who}`, bad = message => ({ fault: message }); if (!t) return bad("Vul de voorwaarde in."); if (t.endsWith(";")) return bad("Laat de puntkomma weg. Hier staat enkel de voorwaarde."); if (/[≥≤]/.test(t)) return bad("Schrijf >= of <= met twee tekens.");
    const flip = /^([−-]?\d+(?:\.\d+)?)\s*([<>=!]+)\s*([a-z]+\s*\.\s*\w+)$/.exec(t), m = flip ? [t, flip[3], TURN[flip[2]] || flip[2], flip[1]] : /^([a-z]+\s*\.\s*\w+)\s*([<>=!]+)\s*([−-]?\d+(?:\.\d+)?)$/.exec(t);
    if (!m) return bad(`Schrijf een vergelijking, bijvoorbeeld ${name} >= 2.`); if (m[1].replace(/\s/g, "") !== name) return bad(`Vergelijk hier ${name}.`); if (m[2] === "=") return bad("Eén = geeft een waarde. Vergelijken doe je met ===, >= of >."); if (!OPS[m[2]]) return bad(`${m[2]} is geen vergelijking. Kies uit ===, >=, >, <= en <.`); const n = number(m[3]); return { test: v => OPS[m[2]](v, n) };
  }
  /* Vergelijkt twee plaatsen, bijvoorbeeld player.y en ding.y. */
  function versus(text, left, right) {
    const t = String(text).trim().replace(/^\(([^()]*)\)$/, "$1").replace(/\(([\w.\s]*)\)/g, "$1").replace(/\s/g, ""), m = /^([\w.]+)([<>=!]+)([\w.]+)$/.exec(t), bad = fault => ({ fault }); if (t.endsWith(";")) return bad("Laat de puntkomma weg. Hier staat enkel de voorwaarde."); if (!m) return bad(`Schrijf een vergelijking met < of >, tussen ${left} en ${right}.`);
    const turn = m[1] === right && m[3] === left; if (!turn && (m[1] !== left || m[3] !== right)) return bad(`Vergelijk hier ${left} met ${right}.`); if (m[2] === "=") return bad("Eén = geeft een waarde. Vergelijken doe je met < of >."); if (!OPS[m[2]]) return bad(`${m[2]} is geen vergelijking. Kies uit <, >, <=, >= en ===.`); return { test: (a, b) => turn ? OPS[m[2]](b, a) : OPS[m[2]](a, b) };
  }
  const order = text => { const t = String(text).trim().replace(/;$/, "").replace(/\s/g, ""); return t === "game.win()" ? { does: "win" } : t === "game.lose()" ? { does: "lose" } : t === "game.nextLevel()" ? { does: "nextLevel" } : { fault: /^game\.(win|lose|nextLevel)$/.test(t) ? "Vergeet de haakjes () niet." : "Schrijf hier een opdracht zoals game.win() of game.lose()." }; };
  /* Een regel die de leerling zelf schrijft: if, else if, else, for of while. Geeft de test of het aantal keer, of zegt wat er scheelt. */
  function head(text, want, who) {
    const t = String(text).trim().replace(/\s+/g, " "), bad = fault => ({ fault }), SHOW = { if: "if (…) {", "else if": "} else if (…) {", else: "} else {", for: "for (let i = 0; i < 5; i++) {", while: "while (…) {" }[want]; if (!t) return bad(`Schrijf hier een regel met ${want}.`);
    if (/^\}? ?(?:elseif|elif|elsif)\b/i.test(t)) return bad("Schrijf else if als twee woorden."); if (/[A-Z]/.test(t.replace(/\(.*/, "")) || /^\}? ?(?:als|anders|terwijl|herhaal)\b/.test(t)) return bad(`Schrijf ${want} in het Engels, met kleine letters.`);
    const word = /^\}? ?(else if|else|if|for|while)\b/.exec(t)?.[1]; if (word !== want) return bad(`Hier hoort een regel met ${want}: ${SHOW}`);
    if (want.startsWith("else") && t[0] !== "}") return bad("Sluit eerst het vorige stuk af. Begin de regel met }."); if (!want.startsWith("else") && t[0] === "}") return bad("Hier valt nog niets af te sluiten. Laat de } vooraan weg."); if (!t.endsWith("{")) return bad("Eindig de regel met {. Daarna komt wat er moet gebeuren.");
    const rest = t.slice(0, -1).replace(/^\}? ?(?:else if|else|if|for|while)/, "").trim(); if (want === "else") return rest ? bad("Na else komt geen voorwaarde. else vangt alles op wat overblijft.") : {}; const m = /^\((.*)\)$/.exec(rest); if (!m) return bad(`Zet haakjes rond ${want === "for" ? "de drie delen" : "de voorwaarde"}: ${SHOW}`);
    if (want !== "for") { if (who !== "x") return compare(m[1], who); const c = compare(m[1].replace(/(?<![\w.])x(?![\w.])/g, "game.x"), "x"); return c.fault ? bad(c.fault.replaceAll("game.x", "x")) : c; }
    const parts = m[1].split(";").map(v => v.trim()); if (parts.length !== 3) return bad(`Een for heeft drie delen, met twee puntkomma’s ertussen: ${SHOW}`); const a = /^let ([a-z]\w*) ?= ?(-?\d+)$/i.exec(parts[0]); if (!a) return bad("Begin met let i = 0. Zo start de teller."); const i = a[1]; if (i === "x") return bad("x houdt de plaats al bij. Noem je teller i.");
    const c = /^(\w+) ?(<=|<) ?(-?\d+)$/.exec(parts[1]); if (!c || c[1] !== i) return bad(`Het tweede deel zegt hoelang de lus doorgaat, bijvoorbeeld ${i} < 5.`); const s = new RegExp(`^(?:${i}\\+\\+|\\+\\+${i}|${i} ?\\+= ?(\\d+)|${i} ?= ?${i} ?\\+ ?(\\d+))$`).exec(parts[2]); if (!s || Number(s[1] ?? s[2] ?? 1) < 1) return bad(`Het derde deel telt verder: ${i}++ telt er 1 bij.`);
    return { times: Math.max(0, Math.ceil((Number(c[3]) + (c[2] === "<=" ? 1 : 0) - Number(a[2])) / Number(s[1] ?? s[2] ?? 1))) };
  }
  const lineOf = (template, n) => template.slice(0, template.indexOf(`«${n}»`)).split("\n").length;
  /* Namen van wat in het level staat, zoals de leerling ze ziet. */
  const title = (room, sprite) => (room.labels?.[sprite] || sprite.replace(/-/g, " ")).toLowerCase(), all = room => [room, ...room.levels || []], actors = room => all(room).flatMap(l => l.actors), names = room => [...new Set(actors(room).map(a => title(room, a.sprite)))], known = (room, name) => Object.keys(room.sprites).some(k => k !== room.player.sprite && [same(k), same(title(room, k))].includes(same(name)));

  const tiles = room => [...new Set(all(room).flatMap(l => l.map).join(""))].filter(k => room.tiles[k]).map(k => same(room.tiles[k].id)), drawn = room => Object.keys(room.sprites).filter(k => !/-beeld-\d+$/.test(k)), pose = room => k => k === room.player.sprite || k.startsWith(room.player.sprite + "-");
  const lists = room => { const things = drawn(room).filter(k => !pose(room)(k)).map(k => title(room, k)); return { ding: [...new Set([...names(room), ...things])], tegel: tiles(room), beeld: drawn(room).filter(pose(room)).map(k => title(room, k)), tekening: [...new Set(things)], geluid: GELUID, effect: EFFECT, wat: Object.keys(WAT), teken: Object.keys(TEKEN) }; };
  /* Zoekt de eerste regel met een naam die niet in het level staat. */
  function missing(room, text) {
    const thrown = new Set([...bald(text).matchAll(/game\s*\.\s*place\s*\(\s*(["'`])(.*?)\1/g)].map(m => same(m[2]))), used = [...(statements(text) || []).filter(s => !["Set", "Press", "Tick", "Level", "Loop"].includes(s.type)).map(s => ({ said: s.said, start: s.start, tile: s.type === "Tile" })), ...[...bald(text).matchAll(/(?:player\s*\.\s*throw|game\s*\.\s*(place|tiles|things))\s*\(\s*(["'`])(.*?)\2/g)].map(m => ({ said: m[3], start: m.index, tile: m[1] === "tiles", thrown: !["tiles", "things"].includes(m[1]) }))].sort((a, b) => a.start - b.start);
    for (const u of used) { const n = same(u.said); if (u.tile) { if (!tiles(room).includes(n)) return { ...u, known: Object.values(room.tiles).some(t => same(t.id) === n) }; } else if (!known(room, u.said)) return { ...u, known: false }; else if (!u.thrown && !thrown.has(n) && !actors(room).some(a => same(a.sprite) === n || same(room.labels?.[a.sprite] || "") === n)) return { ...u, known: true }; } return null;
  }
  // Commentaar wordt witruimte, zodat plaatsen gelijk blijven.
  const bald = text => text.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, m => m[0] === "/" ? m.replace(/[^\n]/g, " ") : m);

  // Getallen zoals leerlingen ze typen (−180, 70,5) worden geldige JavaScript. Al de rest blijft staan zoals getypt.
  const clean = (part, text) => { const v = part.template && read(part.template, text); return v ? fill(part.template, v.map((x, i) => part.fields[i].kind === "getal" ? number(x) ?? x : part.fields[i].kind === "naam" ? bare(x).replace(/["\\]/g, "") : part.fields[i].kind === "tekst" ? x.replace(/["\\]/g, "") : part.fields[i].kind === "opdracht" ? x.trim().replace(/;$/, "") : x)) : text; };

  /* ---------- Kopiëren naar Mijn game ---------- */
  // De lezer uit P1 kent player.speed niet. Spaties houden alle plaatsen en regelnummers gelijk.
  const plain = text => { const out = text.replace(/^[ \t]*(?:player\.speed|game\.lives)[ \t]*=[^\n]*$/gm, t => " ".repeat(t.length)); return (statements(out) || []).filter(s => s.type !== "Set" && !(s.type === "Press" && s.name === "a")).reduce((t, s) => t.slice(0, s.start) + t.slice(s.start, s.end).replace(/[^\n]/g, " ") + t.slice(s.end), out); };
  /* Zoekt op het hoogste niveau de regels game.onPress(…) en game.onTouch(…) en de startwaarden zoals player.speed = 60. null: een haakje of aanhalingsteken klopt niet. */
  function statements(text) {
    const out = [], stack = [], CLOSE = { ")": "(", "]": "[", "}": "{" }; let open = null;
    for (let i = 0; i < text.length; i++) {
      const skip = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`/y; skip.lastIndex = i; const s = skip.exec(text); if (s) { i += s[0].length - 1; continue; }
      if (text[i] === "/" && /(?:^|[(=,:[!&|?{};\n])[ \t]*$/.test(text.slice(Math.max(0, i - 40), i))) { const re = /\/(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^\/\\\n[])+\/[a-z]*/y; re.lastIndex = i; const m = re.exec(text); if (m) { i += m[0].length - 1; continue; } }
      const c = text[i]; if (/["'`]/.test(c)) return null;
      if (!stack.length && !open) { const at = /game\s*\.\s*on(Press|Touch|Update|Tile|Hit)\s*(?=\(\s*(["'`])(.*?)\2)/y; at.lastIndex = i; const m = !/[\w.$]/.test(text[i - 1] || "") && at.exec(text); if (m) { open = { type: m[1], name: same(m[3]), said: m[3], start: i }; i += m[0].length - 1; continue; }
        const free = /game\s*\.\s*on(Update|Level)\s*(?=\(\s*(?:\(|function\b|\w+\s*=>))/y; free.lastIndex = i; const f = !/[\w.$]/.test(text[i - 1] || "") && free.exec(text); if (f) { open = { type: f[1] === "Update" ? "Tick" : "Level", name: "", said: "", start: i }; i += f[0].length - 1; continue; }
        const loop = /(?:(?:let\s+)?x\s*=\s*[\d.]+\s*;\s*)?(?:for\s*\(\s*(?:const|let)\s+\w+\s+of\s+game\s*\.\s*(?:tiles|things)\s*\([^()\n]*\)\s*\)|for\s*\(\s*let\s[^()\n]*\)|while\s*\([^()\n]*\))\s*\{/y; loop.lastIndex = i; if (!/[\w.$]/.test(text[i - 1] || "") && loop.test(text)) { open = { type: "Loop", name: "", said: "", start: i }; i += 2; continue; }
        const set = /(player\.speed|player\.gravity|game\.lives)[ \t]*=(?!=)(?:[^;\n/]|\/(?!\/))*;?/y; set.lastIndex = i; const v = !/[\w.$]/.test(text[i - 1] || "") && set.exec(text); if (v) out.push({ type: "Set", name: v[1], start: i, end: i + v[0].trimEnd().length }); }
      if ("([{".includes(c)) stack.push(c); else if (CLOSE[c]) { if (stack.pop() !== CLOSE[c]) return null; if (!stack.length && open && c === (open.type === "Loop" ? "}" : ")")) { const end = /[ \t]*;/y; end.lastIndex = i + 1; const e = end.exec(text); out.push({ ...open, end: i + 1 + (e ? e[0].length : 0) }); open = null; } }
    }
    return stack.length ? null : out;
  }
  const mentions = (text, t) => [...bald(text).matchAll(/game\s*\.\s*on(Press|Touch|Update|Tile|Hit)\s*\(\s*(["'`])(.*?)\2/g)].filter(m => m[1] === t.type && same(m[3]) === t.name).length;
  // Herkent een vroegere kopie van een regel zonder naam: een lus aan haar eerste regel, de rest aan de vorm zonder voorwaarden en getallen.
  const shape = (code, type) => type === "Loop" ? code.slice(0, code.indexOf("{")).replace(/^let /, "").replace(/\b\d+(?:\.\d+)?\b/g, "0").replace(/\s+/g, "") : code.replace(/\/\/[^\n]*/g, "").replace(/if\s*\([^{]*\)\s*\{/g, "if{").replace(/\d+(?:\.\d+)?/g, "0").replace(/\s+/g, "");
  /* Zet regels uit een oefening in de eigen code. Alles wat er al stond, blijft staan. */
  function merge(from, mine, only) {
    let text = mine; const all = statements(from) || [], no = { ok: false, text: mine }, jump = s => s.type === "Press" && s.name === "a", theirs = all.filter(s => s.type !== "Set" && jump(s) === (only !== "raak")); if (!statements(mine)) return no;
    for (const [line, name] of only === "sprong" ? [] : all.filter(s => s.type === "Set").map(s => [from.slice(s.start, s.end), s.name])) {
      const old = statements(text).findLast(s => s.type === "Set" && s.name === name); if (old) { text = text.slice(0, old.start) + line + text.slice(old.end); continue; }
      const head = /^(?:[ \t]*(?:\/\/[^\n]*)?\n)*/.exec(text)[0], rest = text.slice(head.length); text = head + line + "\n" + (rest && !rest.startsWith("player.") ? "\n" : "") + rest;
    }
    // Twee regels voor dezelfde naam horen samen: de tweede mag de eerste niet vervangen.
    const groups = []; for (const t of only === "regel" ? [] : theirs) { if (["Tick", "Level", "Loop"].includes(t.type)) { const code = from.slice(t.start, t.end), here = text.includes(code.replace(/^let (?=x\b)/, "")), old = here ? null : statements(text).find(s => s.type === t.type && !from.includes(text.slice(s.start, s.end)) && shape(text.slice(s.start, s.end), t.type) === shape(code, t.type)); if (old) text = text.slice(0, old.start) + code + text.slice(old.end); else if (!here) text = text.replace(/\s*$/, "\n\n") + code + "\n"; continue; }  const g = groups.find(g => g[0].type === t.type && g[0].name === t.name); if (g) g.push(t); else groups.push([t]); }
    for (const g of groups) {
      const t = g[0], codes = g.map(x => from.slice(x.start, x.end)), code = codes.join("\n\n"), own = statements(text).filter(s => s.type === t.type && s.name === t.name); if (own.length > 1 && own.length !== g.length || mentions(text, t) > own.length) return no; // dezelfde regel staat ook ergens binnenin
      if (own.length > 1) { for (let i = own.length; i--;) text = text.slice(0, own[i].start) + codes[i] + text.slice(own[i].end); continue; }
      text = own.length ? text.slice(0, own[0].start) + code + text.slice(own[0].end) : text.replace(/\s*$/, "\n\n") + code + "\n";
    }
    // Alle lussen delen één x: enkel de eerste lus maakt de variabele.
    const rows = statements(text).filter(s => s.type === "Loop" && /^(?:let\s+)?x\s*=/.test(text.slice(s.start))), rest = rows.reduceRight((t, s) => t.slice(0, s.start) + t.slice(s.end), bald(text)), own = /\b(?:let|var|const)\s+x\b/.test(rest); for (let i = rows.length; i--;) text = text.slice(0, rows[i].start) + (i || own ? "" : "let ") + text.slice(rows[i].start).replace(/^let\s+/, "");
    if (/\bx: x\b/.test(bald(text)) && !/\b(?:let|var)\s+x\b/.test(bald(text))) return no; // de lus zonder haar variabele zou vastlopen
    return { ok: true, text };
  }

  /* ---------- Testen met de spelmotor ---------- */
  const E = () => root.GikEngine, make1 = (room, start) => E().create(room, start, { quiet: true });
  /* Hou een knop vast tot de game stopt of de tijd om is. */
  function hold(room, start, button, steps = 900) { const g = make1(room, start), T = room.tileSize, path = [[g.hero.x, g.hero.y]]; if (button) g.button(button, true); while (g.steps < steps && !g.result) { g.step(); path.push([g.hero.x, g.hero.y]); } return { won: g.result === "win", lost: g.result === "lose", time: g.steps * E().DT, x: g.hero.x, y: g.hero.y, ground: g.hero.ground, col: Math.min(room.map[0].length - 1, Math.floor((g.hero.x + g.hero.w / 2) / T)), row: Math.ceil((g.hero.y + g.hero.h) / T), path }; }
  function fall(room, start, steps = 1200) { const g = make1(room, start), from = g.hero.y; while (g.steps < steps && !g.hero.ground) g.step(); return { landed: g.hero.ground && g.steps > 0, time: g.steps * E().DT, height: g.hero.y - from }; }
  /* Zet de speler achtereenvolgens op voorwerpen en leest na elke aanraking de stand. Zo telt het gedrag, niet de route. */
  function touches(room, start, ids) {
    const g = make1(room, start), away = () => { g.hero.x = 0; g.hero.y = 0; g.hero.vy = 0; g.step(); }, state = () => ({ gone: g.actors.filter(a => a.gone).map(a => a.id), score: g.score, lives: g.lives, result: g.result }), out = [state()];
    for (const id of ids) { const a = g.actors.find(a => a.id === id); away(); g.hero.x = a.x + (a.w - g.hero.w) / 2; g.hero.y = a.y + a.h - g.hero.h; g.hero.vy = 0; g.step(); out.push(state()); } return out;
  }
  /* Speelt een vast aantal stappen. drive krijgt vóór elke stap de spelmotor en het stapnummer. */
  function play(room, start, steps, drive) { const g = make1(room, start); for (let i = 0; i < steps && !g.result; i++) { drive?.(g, i); g.step(); } return g; }
  /* Laat de speler van boven op een voorwerp vallen. */
  function drop(room, start, id) { return play(room, start, 40, (g, i) => { if (!i) { const a = g.actors.find(a => a.id === id); g.hero.x = a.x + (a.w - g.hero.w) / 2; g.hero.y = a.y - g.hero.h - 10; g.hero.vy = 0; } }); }
  /* Zoekt of iemand het level kan uitspelen: probeert vanaf elke plek waar de speler staat stappen en sprongen. */
  function reach(room, start) {
    const g = make1(room, start), h = g.hero, keep = () => ({ x: h.x, y: h.y, gone: g.actors.map(a => a.gone), on: g.actors.map(a => a.on), zones: g.zones.map(z => z.on), n: g.pickups, score: g.score, lives: g.lives }), seen = new Set(), todo = [];
    const set = s => { h.x = s.x; h.y = s.y; h.vx = h.vy = 0; h.ground = true; g.actors.forEach((a, i) => { a.gone = s.gone[i]; a.on = s.on[i]; }); g.zones.forEach((z, i) => { z.on = s.zones[i]; }); g.pickups = s.n; g.score = s.score; g.lives = s.lives; g.result = null; g.events.length = 0; };
    const add = () => { const k = [Math.round(h.x / 2), Math.round(h.y), g.pickups, g.score, g.lives, g.actors.map(a => +a.gone).join("")].join(); if (!seen.has(k)) { seen.add(k); todo.push(keep()); top = Math.min(top, h.y + h.h); } };
    let top = room.map.length * room.tileSize; for (let i = 0; i < 600 && !h.ground; i++) g.step(); if (!h.ground) return { won: false, top, spots: 0 }; add();
    const MOVES = ["left", "right"].flatMap(d => [[d, 0, 5, false], ...[[0, 400], [0, 12], [0, 24], [0, 36], [10, 400], [20, 400]].map(([a, b]) => [d, a, b, true])]);
    while (todo.length && seen.size < 1500) { const s = todo.shift(); for (const [d, from, to, jump] of MOVES) {
      set(s); if (jump) { g.button("a", true); g.button("a", false); }
      for (let i = 0; i < 400; i++) { if (i === from) g.button(d, true); if (i === to) g.button(d, false); g.step(); if (g.result || i > 1 && h.ground && (jump || i >= to)) break; }
      g.button(d, false); if (g.result === "win") return { won: true, top, spots: seen.size }; if (!g.result && h.ground) add(); } }
    return { won: false, top, spots: seen.size };
  }
  /* Hoogte van één sprong vanaf een vlakke vloer. */
  function peak(room, start) { const g = make1(room, start); for (let i = 0; i < 600 && !g.hero.ground; i++) g.step(); const y = g.hero.y; let up = y; g.button("a", true); for (let i = 0; i < 900; i++) { g.step(); up = Math.min(up, g.hero.y); if (g.hero.ground && i > 2) break; } return Math.round((y - up) * 10) / 10; }
  /* Vergelijkt links en rechts van een tekening. */
  function halves(rows) { let gone = 0, full = 0; for (const r of rows) for (let i = 0; i < r.length; i++) { if (r[i] === ".") continue; full++; if (r[r.length - 1 - i] === ".") gone++; } return { gone, full }; }

  root.GikSkillLogic = { TYPES, conds, bodies, vars, varName, eigen, rename, forget, uses, head, GELUID, EFFECT, actors, fields, sample, parse, place, bare, same, compare, order, lineOf, names, known, lists, missing, versus, play, drop, statements, touches, number, make, load, save, write, runner, loose, every, pieces, fill, read, clean, plain, merge, hold, fall, reach, peak, halves };
})(globalThis);
