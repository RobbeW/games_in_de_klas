/* Projectformaat gik-project versie 1: leeg project, controle en kleine bewerkingen. Geen opslag, geen scherm. */
(function (root) {
  "use strict";
  const ID = /^[a-z][a-z0-9-]{0,40}$/, UUID = /^[a-z0-9-]{8,40}$/, FILES = ["game.js", "index.html", "style.css"];
  const WORKSPACES = ["voorbeeld", "oefening", "mijn-game"], KINDS = ["milestone", "original", "backup"];
  const LIMIT = { code: 200000, text: 5000, title: 80, items: 200 };
  const newId = () => globalThis.crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, "0")).join("");

  // Voorwerpen (tekeningen en levels) veranderen nooit. Een wijziging maakt een nieuw voorwerp en een nieuwe verwijzing.
  function store(project, kind, data) {
    const same = Object.entries(project.objects).find(([, o]) => o.kind === kind && JSON.stringify(o.data) === JSON.stringify(data));
    if (same) return same[0];
    const id = "o" + (1 + Math.max(0, ...Object.keys(project.objects).map(k => Number(k.slice(1)))));
    project.objects[id] = { kind, data: structuredClone(data) };
    return id;
  }
  function setSprite(project, name, art) { project.refs.sprites[name] = store(project, "sprite", art); }

  // Vervangt level en tekeningen in één keer. Voorwerpen waar niets meer naar verwijst, ook geen mijlpaal, verdwijnen.
  function setRoom(project, next) {
    const level = Object.keys(project.refs.levels)[0], { sprites, ...data } = next; project.refs = { sprites: {}, levels: { ...project.refs.levels } };
    for (const [name, art] of Object.entries(sprites)) setSprite(project, name, art); project.refs.levels[level] = store(project, "level", data);
    const used = new Set([project.refs, ...project.history.map(h => h.refs)].flatMap(r => [...Object.values(r.sprites), ...Object.values(r.levels)])); for (const id of Object.keys(project.objects)) if (!used.has(id)) delete project.objects[id];
  }

  function create({ title = "", room, code, exercises, courseVersion = "springen-1", engineVersion = "gik-room-1", now = Date.now() }) {
    const { sprites, ...level } = structuredClone(room);
    const project = { format: "gik-project", formatVersion: 1, projectId: newId(), revision: 0, createdAt: now, updatedAt: now, courseVersion, engineVersion, title,
      workspace: "voorbeeld", exercise: Object.keys(exercises)[0], exports: [], exportedRevision: null,
      code: { ...code }, objects: {}, refs: { sprites: {}, levels: {} },
      exercises: Object.fromEntries(Object.entries(exercises).map(([id, draft]) => [id, { draft, answer: "" }])),
      progress: { example: { prediction: "", why: "" }, exercises: Object.fromEntries(Object.keys(exercises).map(id => [id, { attempts: 0, hints: 0, completed: false }])) },
      history: [], reflections: {} };
    for (const [name, art] of Object.entries(sprites)) setSprite(project, name, art);
    project.refs.levels[level.id] = store(project, "level", level);
    return project;
  }
  function room(project, level = Object.keys(project.refs.levels)[0]) {
    return { ...structuredClone(project.objects[project.refs.levels[level]].data), sprites: Object.fromEntries(Object.entries(project.refs.sprites).map(([n, id]) => [n, structuredClone(project.objects[id].data)])) };
  }
  function snapshot(project, name, kind = "milestone", now = Date.now()) {
    // Het origineel van vóór AI bestaat één keer en wordt nooit vervangen.
    if (kind === "original" && project.history.some(h => h.kind === "original")) return null;
    const item = { id: "h" + (1 + Math.max(0, ...project.history.map(h => Number(h.id.slice(1))))), name, kind, at: now, revision: project.revision, code: { ...project.code }, refs: structuredClone(project.refs), ...(project.blocks ? { blocks: { ...project.blocks } } : {}) };
    project.history.push(item); return item;
  }
  function restore(project, id, now = Date.now()) {
    const item = project.history.find(h => h.id === id); if (!item) return false;
    if (JSON.stringify([project.code, project.refs]) !== JSON.stringify([item.code, item.refs])) snapshot(project, `Vóór terugzetten van ${item.name}`.slice(0, LIMIT.title), "backup", now);
    project.code = { ...item.code }; project.refs = structuredClone(item.refs); if (item.blocks) project.blocks = { ...item.blocks }; return true;
  }

  function check(p) {
    const errors = [], bad = m => { errors.push(m); }, obj = v => !!v && typeof v === "object" && !Array.isArray(v), keys = v => obj(v) ? Object.keys(v) : [];
    const text = (v, max, name) => { if (typeof v !== "string") bad(`${name} ontbreekt.`); else if (v.length > max) bad(`${name} is te lang.`); };
    const count = v => Number.isSafeInteger(v) && v >= 0;
    if (!obj(p) || p.format !== "gik-project") return ["Dit is geen projectbestand van Games in de Klas."];
    if (p.formatVersion !== 1) return [Number.isInteger(p.formatVersion) && p.formatVersion > 1 ? `Dit project is gemaakt met een nieuwere versie (${p.formatVersion}). Open het in de nieuwste versie van de Studio.` : "De versie van dit project is onbekend."];
    if (!UUID.test(p.projectId) || !count(p.revision) || !count(p.createdAt) || !count(p.updatedAt)) bad("De projectgegevens zijn niet volledig.");
    if (p.exportedRevision !== null && !count(p.exportedRevision) || !Array.isArray(p.exports) || p.exports.length > 50 || !p.exports.every(e => UUID.test(e))) bad("De exportgegevens kloppen niet.");
    text(p.title, LIMIT.title, "De titel"); text(p.courseVersion, 40, "De lesversie"); text(p.engineVersion, 40, "De motorversie");
    if (!WORKSPACES.includes(p.workspace)) bad("De werkruimte is onbekend.");
    const code = (c, name) => { if (keys(c).sort().join() !== [...FILES].sort().join()) return bad(`${name} mist een codebestand.`); FILES.forEach(f => text(c[f], LIMIT.code, `${name}, ${f},`)); };
    code(p.code, "Mijn game");
    // Blokken van de eigen game. Ze mogen ontbreken: game.js blijft altijd de code die draait.
    const drawn = (b, name) => { if (b !== undefined && (!obj(b) || typeof b.on !== "boolean" || typeof b.draft !== "string" || b.draft.length > LIMIT.code)) bad(`${name} heeft blokken die niet leesbaar zijn.`); }; drawn(p.blocks, "Mijn game");
    if (!obj(p.objects) || keys(p.objects).length > 2000 || !keys(p.objects).every(k => /^o[1-9]\d{0,6}$/.test(k) && ["sprite", "level"].includes(p.objects[k]?.kind))) return [...errors, "De tekeningen of levels zijn niet leesbaar."];
    const refs = (r, name) => {
      if (!obj(r) || !obj(r.sprites) || !obj(r.levels) || !keys(r.levels).length) return bad(`${name} heeft geen tekeningen of level.`);
      let whole = true;
      for (const [group, kind] of [["sprites", "sprite"], ["levels", "level"]]) for (const [n, id] of Object.entries(r[group])) {
        if (!ID.test(n) || typeof id !== "string" || !Object.hasOwn(p.objects, id) || p.objects[id].kind !== kind) { whole = false; bad(`${name} verwijst naar ${n}, maar dat ontbreekt in het bestand.`); }
      }
      if (whole) for (const level of keys(r.levels)) {
        let faults; try { faults = root.PortableRoom.check(room({ objects: p.objects, refs: r }, level)); } catch { faults = ["Het level is niet leesbaar."]; }
        faults.forEach(m => bad(`${name}: ${m}`));
      }
    };
    refs(p.refs, "Mijn game");
    if (!obj(p.exercises) || keys(p.exercises).length > LIMIT.items) bad("De oefeningen zijn niet leesbaar.");
    else for (const [id, e] of Object.entries(p.exercises)) { if (!ID.test(id) || !obj(e)) { bad("Een oefening is niet leesbaar."); continue; } text(e.draft, LIMIT.code, `Oefening ${id}`); text(e.answer, LIMIT.text, `Het antwoord bij ${id}`); }
    if (!keys(p.exercises).includes(p.exercise)) bad("De huidige oefening ontbreekt.");
    const pr = p.progress; if (!obj(pr) || !obj(pr.example) || !obj(pr.exercises)) bad("De voortgang is niet leesbaar.");
    else { text(pr.example.prediction, 40, "De voorspelling"); text(pr.example.why, LIMIT.text, "De uitleg bij je voorspelling");
      if (!Object.entries(pr.exercises).every(([id, e]) => ID.test(id) && obj(e) && count(e.attempts) && count(e.hints) && typeof e.completed === "boolean")) bad("De voortgang is niet leesbaar."); }
    if (!Array.isArray(p.history) || p.history.length > LIMIT.items) bad("De mijlpalen zijn niet leesbaar.");
    else { const ids = p.history.map(h => h?.id);
      if (new Set(ids).size !== ids.length || p.history.filter(h => h?.kind === "original").length > 1) bad("Een mijlpaal staat dubbel in het bestand.");
      for (const h of p.history) { if (!obj(h) || !/^h[1-9]\d{0,6}$/.test(h.id) || !KINDS.includes(h.kind) || !count(h.at) || !count(h.revision)) { bad("Een mijlpaal is niet leesbaar."); continue; } text(h.name, LIMIT.title, "De naam van een mijlpaal"); code(h.code, `Mijlpaal ${h.name}`); drawn(h.blocks, `Mijlpaal ${h.name}`); refs(h.refs, `Mijlpaal ${h.name}`); } }
    if (!obj(p.reflections) || keys(p.reflections).length > LIMIT.items) bad("De reflecties zijn niet leesbaar."); else for (const [id, v] of Object.entries(p.reflections)) { if (!ID.test(id)) bad("Een reflectie is niet leesbaar."); text(v, LIMIT.text, "Een reflectie"); }
    // De hoes mag ontbreken. GikCover vult aan wat er niet in staat; hier telt enkel of het bestand veilig te lezen is.
    if (p.cover !== undefined && (!obj(p.cover) || JSON.stringify(p.cover).length > 720000 || p.cover.image != null && !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(p.cover.image))) bad("De hoes is niet leesbaar.");
    return [...new Set(errors)];
  }
  // Wat telt als "hetzelfde werk": alles behalve tellers en tijdstippen van bewaren en downloaden.
  const content = p => { const { projectId, revision, createdAt, updatedAt, exports, exportedRevision, ...rest } = p; const sort = v => Array.isArray(v) ? v.map(sort) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sort(v[k])])) : v; return JSON.stringify(sort(rest)); };
  root.GikProject = { FILES, LIMIT, newId, create, room, setSprite, setRoom, snapshot, restore, check, content };
})(globalThis);
