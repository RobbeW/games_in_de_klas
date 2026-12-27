/* Maakt van een project een los HTML-bestand en een websitemap. Leest enkel titel, code en kamer: nooit antwoorden, voortgang, mijlpalen of reflecties. */
(function (root) {
  "use strict";
  const html = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), json = v => JSON.stringify(v).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  /* Openbaar is enkel wat het spel nodig heeft: gebruikte tekeningen en tegels, zonder de namen die de leerling eraan gaf. */
  function pick(project) {
    const plain = v => v.trim().toLowerCase().replace(/-/g, " "), all = root.GikProject.room(project), title = project.title.trim() || all.title, whole = [all, ...all.levels || []], names = new Set([all.player.sprite, ...whole.flatMap(l => l.actors.map(a => a.sprite))]), keys = new Set(whole.flatMap(l => l.map).join("")), some = (o, ok) => Object.fromEntries(Object.entries(o).filter(([k]) => ok(k)));
    // Een tekening die enkel de code gebruikt (gooien, plaatsen, tonen), staat niet in het level maar hoort wel bij de game.
    const source = new Set([...project.code["game.js"].matchAll(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"((?:\\.|[^"\\\n])*)"|'((?:\\.|[^'\\\n])*)'|`((?:\\.|[^`\\])*)`/g)].map(m => plain(m[1] ?? m[2] ?? m[3] ?? ""))); if (/\.\s*(?:throw|place)\s*\(|\.\s*image\s*=/.test(project.code["game.js"])) for (const k of Object.keys(all.sprites)) if (!/-beeld-\d+$/.test(k) && [k, all.labels?.[k] || k].some(n => source.has(plain(n)))) names.add(k);
    const animations = some(all.animations || {}, k => names.has(k)); for (const a of Object.values(animations)) a.frames.forEach(n => names.add(n));
    // Een naam gaat enkel mee als de code ze gebruikt. Ze staat dan al in game.js.
    const labels = some(all.labels || {}, k => names.has(k) && source.has(plain(all.labels[k])));
    const named = t => source.has(plain(t.id)), neutral = k => { let id = `tegel-${k}`; while (source.has(plain(id))) id += "-x"; return id; }, tiles = set => all.rules ? Object.fromEntries(Object.entries(set).map(([k, t]) => [k, named(t) ? t : { ...t, id: neutral(k) }])) : set;
    const { format, version, id, texts, screen, tileSize, palette, background, map, player, actors, win, levels, backdrop } = all;
    return { room: { format, version, id, title: title.slice(0, 40), texts, screen, tileSize, palette, background, tiles: tiles(some(all.tiles, k => keys.has(k))), map, sprites: some(all.sprites, k => names.has(k)), player, actors, win, ...(Object.keys(animations).length ? { animations } : {}), ...(Object.keys(labels).length ? { labels } : {}), ...(all.rules ? { rules: all.rules } : {}), ...(levels ? { levels } : {}), ...(backdrop ? { backdrop } : {}) }, title, code: project.code };
  }
  const head = (title, page, policy) => `<!DOCTYPE html>\n${/<html[\s>]/i.test(page) ? "" : '<html lang="nl-BE">\n'}<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta http-equiv="Content-Security-Policy" content="${policy}">\n${/<title[\s>]/i.test(page) ? "" : `<title>${html(title)}</title>\n`}`;
  function single(project) {
    const { room, title, code } = pick(project), page = code["index.html"], P = root.GikParts;
    const load = `gik.room=JSON.parse(document.getElementById("gik-data").textContent).room;gik.load=()=>{const s=document.createElement("script");s.textContent="gik.start(function (player, game) {"+JSON.parse(document.getElementById("gik-data").textContent).source+"\\n});";document.head.append(s)}`;
    return head(title, page, "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; media-src data:; font-src data:; form-action 'none'; base-uri 'none'")
      + `<style>${P.css}</style>\n<style>\n${code["style.css"].replace(/<\/(style)/gi, "<\\/$1")}\n</style>\n<script type="application/json" id="gik-data">${json({ format: "gik-web", version: 2, room, source: code["game.js"] })}</script>\n<script>${P.web}${load}</script>\n${page}`;
  }
  function files(project) {
    const { room, title, code } = pick(project), page = code["index.html"], P = root.GikParts;
    return [["index.html", head(title, page, "default-src 'self' file: data: blob: 'unsafe-inline'; form-action 'none'") + `<link rel="stylesheet" href="engine/gik.css">\n<link rel="stylesheet" href="style.css">\n<script src="engine/gik.js" onerror="addEventListener('DOMContentLoaded',()=>document.body.prepend('Pak eerst de hele map uit. Open daarna index.html opnieuw.'))"></script>\n<script src="engine/kamer.js"></script>\n<script src="game.js" defer></script>\n<!-- Hieronder begint jouw eigen HTML. De game komt in <div id="game"></div>. -->\n${page}`],
      ["style.css", code["style.css"]],
      ["game.js", `// Deze twee regels en de laatste regel verbinden je code met de spelmotor. Laat ze staan.\ngik.start(function (player, game) {\n${code["game.js"]}\n});\n`],
      ["engine/gik.js", P.web], ["engine/gik.css", P.css], ["engine/kamer.js", `// Je level en tekeningen.\ngik.room = ${json(room)};\n`],
      ["LEESMIJ.txt", `${title}\n\n1. Pak de hele map uit.\n2. Open index.html met een dubbelklik. Internet is niet nodig.\n3. Pas index.html (tekst), style.css (kleuren) of game.js (spelregels) aan met een teksteditor. Laad de pagina daarna opnieuw.\n\nBlijf van de map engine af: daar staat de spelmotor.\nWijzigingen in deze map komen niet terug in je projectbestand (.gik).\n`]];
  }
  const name = project => root.GikFile.filename(project).replace(/\.gik$/, "");
  function folder(project) { const base = name(project); return root.GikFile.zip(files(project).map(([n, t]) => [`${base}/${n}`, t])); }
  root.GikExport = { pick, single, files, folder, name };
})(globalThis);
