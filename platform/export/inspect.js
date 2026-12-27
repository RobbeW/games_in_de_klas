/* Zet op een rij wat een openbare export toont en wat privé blijft, en zoekt gegevens die er beter niet in staan. */
(function (root) {
  "use strict";
  const SIGNS = [[/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "een e-mailadres"], [/(?<![#\w.])(?:\+32|0032|0)(?:[\s./-]?\d){8,9}\b/g, "een telefoonnummer"], [/\b(?:https?:\/\/|www\.)[^\s"'<>)]+/gi, "een webadres"], [/\b[A-ZÀ-Þ][\wÀ-ÿ-]*(?:straat|laan|steenweg|plein|dreef|kaai)\s+\d+\w?/g, "een adres"]];
  const comments = { "game.js": /\/\/[^\n]*|\/\*[\s\S]*?\*\//g, "style.css": /\/\*[\s\S]*?\*\//g, "index.html": /<!--[\s\S]*?-->/g }, strings = /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`/g;
  const line = (t, i) => t.slice(0, i).split("\n").length;
  const scan = places => places.flatMap(([where, text]) => SIGNS.flatMap(([re, what]) => [...text.matchAll(re)].map(m => ({ where, line: /\./.test(where) ? line(text, m.index) : null, what, text: m[0] }))));
  function inspect(project) {
    const { room, title } = root.GikExport.pick(project), code = project.code, all = root.GikProject.room(project), used = new Set(Object.keys(room.sprites));
    const notes = root.GikProject.FILES.flatMap(file => { const text = file === "game.js" ? code[file].replace(strings, s => s.replace(/[^\n]/g, "x")) : code[file]; return [...text.matchAll(comments[file])].map(m => ({ file, line: line(text, m.index), text: code[file].slice(m.index, m.index + m[0].length).replace(/^\/\/|^\/\*|\*\/$|^<!--|-->$/g, "").trim() })); }).filter(n => n.text);
    const places = [["de naam van je game", project.title], ["index.html", code["index.html"]], ["style.css", code["style.css"]], ["game.js", code["game.js"]], ["je starttekst", room.texts.intro], ["je tekst bij winst", room.texts.win], ["je tekst bij verlies", room.texts.lose]];
    const alerts = scan(places);
    const has = v => typeof v === "string" && v.trim() ? 1 : 0, sum = (o, f) => Object.values(o).reduce((n, v) => n + f(v), 0);
    return { title, named: !!project.title.trim(), texts: [room.texts.intro, room.texts.win, room.texts.lose].filter(Boolean), notes, alerts, room,
      drawings: Object.keys(room.sprites).length + Object.keys(room.tiles).length,
      hidden: { answers: sum(project.exercises, e => has(e.answer)) + Object.entries(project.reflections).reduce((n, [k, v]) => n + (/^voorstel-(basis|versie|besluit)$/.test(k) ? 0 : has(v)), 0) + has(project.progress.example.why), predicted: has(project.progress.example.prediction), versions: project.history.length, drawings: Object.keys(all.sprites).filter(n => !used.has(n)).length, names: Object.keys(all.labels || {}).filter(k => !room.labels?.[k]).length } };
  }
  root.GikInspect = { inspect, scan };
})(globalThis);
