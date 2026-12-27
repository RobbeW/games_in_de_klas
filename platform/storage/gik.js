/* Leest en schrijft .gik-bestanden (ZIP). Lezen raakt nooit het open project aan: je krijgt een nieuw project of een uitleg. */
(function (root) {
  "use strict";
  const MAX = { file: 10e6, entries: 3000, entry: 2e6, total: 20e6 };
  class GikError extends Error {}
  const fail = m => { throw new GikError(m); };
  const DAMAGED = "Dit projectbestand is beschadigd. Je open project is niet gewijzigd. Probeer een andere kopie van het bestand.";
  const table = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
  const crc = bytes => { let c = ~0; for (const b of bytes) c = table[(c ^ b) & 255] ^ (c >>> 8); return ~c >>> 0; };

  function zip(files) {
    const enc = new TextEncoder(), parts = [], central = []; let offset = 0;
    for (const [name, text] of files) {
      const n = enc.encode(name), data = typeof text === "string" ? enc.encode(text) : text, sum = crc(data);
      const head = new DataView(new ArrayBuffer(30)); [[0, 0x04034b50], [14, sum], [18, data.length], [22, data.length]].forEach(([o, v]) => head.setUint32(o, v, true)); [[4, 20], [6, 0x800], [12, 0x21], [26, n.length]].forEach(([o, v]) => head.setUint16(o, v, true));
      const dir = new DataView(new ArrayBuffer(46)); [[0, 0x02014b50], [16, sum], [20, data.length], [24, data.length], [42, offset]].forEach(([o, v]) => dir.setUint32(o, v, true)); [[4, 20], [6, 20], [8, 0x800], [14, 0x21], [28, n.length]].forEach(([o, v]) => dir.setUint16(o, v, true));
      parts.push(new Uint8Array(head.buffer), n, data); central.push(new Uint8Array(dir.buffer), n); offset += 30 + n.length + data.length;
    }
    const size = central.reduce((s, c) => s + c.length, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, offset, true);
    const all = [...parts, ...central, new Uint8Array(end.buffer)], out = new Uint8Array(offset + size + 22); let at = 0;
    for (const p of all) { out.set(p, at); at += p.length; }
    return out;
  }
  async function inflate(data, limit) {
    const reader = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(), chunks = []; let size = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; size += value.length; if (size > limit) { reader.cancel().catch(() => {}); fail("Dit projectbestand is te groot om te openen."); } chunks.push(value); }
    const out = new Uint8Array(size); let at = 0; for (const c of chunks) { out.set(c, at); at += c.length; } return out;
  }
  async function unzip(bytes) {
    if (bytes.length > MAX.file) fail("Dit projectbestand is te groot om te openen.");
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.length); let end = bytes.length - 22;
    while (end >= 0 && end > bytes.length - 65558 && v.getUint32(end, true) !== 0x06054b50) end--;
    if (end < 0 || v.getUint32(end, true) !== 0x06054b50) fail("Dit is geen volledig .gik-bestand. Kies het bestand dat je uit de Studio downloadde.");
    const count = v.getUint16(end + 10, true); let at = v.getUint32(end + 16, true), total = 0;
    if (count > MAX.entries) fail("Dit projectbestand bevat te veel onderdelen.");
    const files = new Map(), seen = new Set(), dec = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
    for (let i = 0; i < count; i++) {
      if (v.getUint32(at, true) !== 0x02014b50) fail(DAMAGED);
      const [flags, method] = [v.getUint16(at + 8, true), v.getUint16(at + 10, true)], [sum, packed, size] = [16, 20, 24].map(o => v.getUint32(at + o, true));
      const [nl, xl, cl] = [28, 30, 32].map(o => v.getUint16(at + o, true)), local = v.getUint32(at + 42, true), name = dec.decode(bytes.subarray(at + 46, at + 46 + nl));
      at += 46 + nl + xl + cl;
      if (/^\/|\\|(^|\/)\.\.?(\/|$)|[\x00-\x1f:]/.test(name)) fail("Dit projectbestand bevat een onveilige bestandsnaam. Het is niet geopend.");
      if (seen.has(name.toLowerCase())) fail("Dit projectbestand bevat een onderdeel twee keer. Het is niet geopend.");
      seen.add(name.toLowerCase());
      if (name.endsWith("/") || /^__MACOSX\/|(^|\/)(\.DS_Store|Thumbs\.db|desktop\.ini)$/i.test(name)) continue;
      if (flags & 1) fail("Dit projectbestand is met een wachtwoord beveiligd. Het is niet geopend.");
      if (size > MAX.entry || (total += size) > MAX.total) fail("Dit projectbestand is te groot om te openen.");
      if (v.getUint32(local, true) !== 0x04034b50) fail(DAMAGED);
      const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true), raw = bytes.subarray(start, start + packed);
      if (raw.length !== packed || ![0, 8].includes(method)) fail(DAMAGED);
      const data = method ? await inflate(raw, size) : raw;
      if (data.length !== size || crc(data) !== sum) fail(DAMAGED);
      files.set(name, dec.decode(data));
    }
    return files;
  }

  const json = v => JSON.stringify(v, null, 1) + "\n";
  function pack(project) {
    const { code, objects, exercises, progress, history, reflections, ...meta } = project;
    return zip([["project.json", json(meta)],
      ["LEESMIJ.txt", "Dit is een privébestand van Games in de Klas. Het bevat je code, tekeningen, antwoorden en voortgang.\nOpen het in de Studio met Open projectbestand. Deel het niet in de klasarcade.\n"],
      ...Object.entries(code).map(([n, t]) => ["code/" + n, t]), ...Object.entries(objects).map(([id, o]) => [`assets/${id}.json`, json(o)]),
      ...Object.entries(exercises).flatMap(([id, e]) => [[`exercises/${id}/draft.js`, e.draft], [`exercises/${id}/answer.txt`, e.answer]]),
      ["progress.json", json(progress)], ...history.map((h, i) => [`history/${h.id}.json`, json({ order: i, ...h })]), ["private/reflections.json", json(reflections)]]);
  }
  async function unpack(input) {
    try {
      const files = await unzip(input instanceof Uint8Array ? input : new Uint8Array(input)), ignored = [], parse = name => JSON.parse(files.get(name) ?? fail(`Het onderdeel ${name} ontbreekt in dit projectbestand.`));
      const project = { ...parse("project.json"), code: {}, objects: {}, exercises: {}, history: [] };
      // Een nieuwere versie kan andere onderdelen hebben. Meld dat eerst.
      if (project.formatVersion !== 1 || project.format !== "gik-project") return { ok: false, message: root.GikProject.check(project)[0] };
      for (const [name, text] of files) {
        let m;
        if ((m = /^code\/([\w.-]+)$/.exec(name))) project.code[m[1]] = text;
        else if ((m = /^assets\/(o\d+)\.json$/.exec(name))) project.objects[m[1]] = JSON.parse(text);
        else if ((m = /^exercises\/([a-z][a-z0-9-]*)\/(draft\.js|answer\.txt)$/.exec(name))) (project.exercises[m[1]] ||= {})[m[2].split(".")[0]] = text;
        else if (/^history\/h\d+\.json$/.test(name)) project.history.push(JSON.parse(text));
        else if (!["project.json", "progress.json", "private/reflections.json", "LEESMIJ.txt"].includes(name)) ignored.push(name);
      }
      project.progress = parse("progress.json"); project.reflections = parse("private/reflections.json");
      project.history = project.history.sort((a, b) => a.order - b.order).map(({ order, ...h }) => h);
      const errors = root.GikProject.check(project);
      return errors.length ? { ok: false, message: "Dit projectbestand is niet volledig. " + errors[0], errors } : { ok: true, project, ignored };
    } catch (e) { return { ok: false, message: e instanceof GikError ? e.message : DAMAGED }; }
  }
  const filename = p => (p.title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "mijn-game") + ".gik";
  root.GikFile = { pack, unpack, zip, filename, MAX };
})(globalThis);
