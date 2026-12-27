/* Kijkt index.html en style.css na op fouten die beginners vaak maken. Leest enkel tekst, voert niets uit en verandert niets. */
(function (root) {
  "use strict";
  const EMPTY = new Set("area base br col embed hr img input link meta source track wbr".split(" ")), LOOSE = new Set("li p dt dd option tr td th thead tbody tfoot html head body".split(" "));
  const GONE = { link: "Zet je opmaak in style.css. Die is al verbonden met je pagina.", iframe: "Andere websites tonen werkt hier niet.", frame: "Andere websites tonen werkt hier niet.", object: "Dit onderdeel werkt hier niet.", embed: "Dit onderdeel werkt hier niet.", base: "Dit onderdeel werkt hier niet." };
  const lineAt = (text, i) => text.slice(0, i).split("\n").length, blank = s => s.replace(/[^\n]/g, " ");
  function html(source) {
    const out = [], add = (at, text) => out.push({ file: "index.html", line: lineAt(source, at), text }), open = [];
    const cut = source.indexOf("<!--", source.lastIndexOf("-->") + 1); if (source.replace(/<!--[\s\S]*?-->/g, "").includes("<!--")) add(cut, "Dit commentaar is niet gesloten. Zet --> achter je commentaar.");
    const text = source.replace(/<!--[\s\S]*?(?:-->|$)/g, blank).replace(/(<(script|style|textarea|title)\b[^>]*>)([\s\S]*?)(<\/\2\s*>)/gi, (_, a, t, b, c) => a + blank(b) + c);
    const re = /<(\/?)([a-z][a-z0-9-]*)/gi; let m;
    while ((m = re.exec(text))) {
      const [all, slash, raw] = m, name = raw.toLowerCase(), from = m.index + all.length; let i = from, quote = false, closed = false;
      for (; i < text.length; i++) { const c = text[i]; if (c === ">") { closed = true; break; } if (c === "<") break; if (c === '"' || c === "'") { const e = text.slice(i + 1, i + 2000).search(c === '"' ? /["<\n]/ : /['<\n]/); if (e < 0 || text[i + 1 + e] !== c) { quote = true; break; } i += e + 1; } }
      const attrs = text.slice(from, i); re.lastIndex = Math.max(i, from);
      if (quote) add(m.index, `Bij <${slash}${raw} staat een aanhalingsteken te weinig.`); else if (!closed) add(m.index, `De tag <${slash}${raw} mist het teken >.`);
      if (slash) { const i = open.map(o => o.name).lastIndexOf(name); if (i < 0) { if (!LOOSE.has(name) && !EMPTY.has(name)) add(m.index, `</${raw}> sluit iets dat niet open staat. Zet er <${raw}> voor of haal deze tag weg.`); continue; } for (const o of open.splice(i).slice(1)) if (!LOOSE.has(o.name)) add(o.at, `<${o.name}> is niet gesloten. Zet er </${o.name}> achter.`); continue; }
      if (GONE[name]) add(m.index, GONE[name]); else if (name === "script") add(m.index, "Zet je spelcode in game.js, niet in index.html.");
      const src = /\bsrc\s*=\s*["']?([^"'\s>]+)/i.exec(attrs)?.[1]; if (src && name !== "script" && !/^data:/i.test(src)) add(m.index, "Losse bestanden en internetadressen laden niet in je game. Teken je beeld in Sprites.");
      if (!EMPTY.has(name) && !/\/\s*$/.test(attrs)) open.push({ name, at: m.index });
    }
    for (const o of open) if (!LOOSE.has(o.name)) add(o.at, `<${o.name}> is niet gesloten. Zet er </${o.name}> achter.`);
    const games = [...text.matchAll(/\bid\s*=\s*["']?game["'\s>]/gi)]; if (!games.length) out.push({ file: "index.html", line: null, text: 'Je pagina heeft geen <div id="game"></div>. Je game komt nu onderaan.' }); else if (games.length > 1) add(games[1].index, 'id="game" staat twee keer op je pagina. Hou er één over.');
    return out.sort((a, b) => (a.line || 1e9) - (b.line || 1e9));
  }
  function css(source) {
    const out = [], add = (at, text) => out.push({ file: "style.css", line: lineAt(source, at), text }), text = source.replace(/\/\*[\s\S]*?(?:\*\/|$)/g, blank).replace(/"[^"\n]*"|'[^'\n]*'|url\([^)]*\)/g, blank);
    if (source.replace(/\/\*[\s\S]*?\*\//g, "").includes("/*")) add(source.lastIndexOf("/*"), "Dit commentaar is niet gesloten. Zet */ achter je commentaar.");
    const open = []; let start = 0, extra = false;
    const rule = (from, to) => { // één regel tussen { of ; en het volgende teken
      const part = text.slice(from, to), at = from + part.search(/\S/); if (!part.trim()) return;
      const two = /:[^:]*\n\s*[a-z-]+\s*:/i.exec(part); if (two) return add(at, "Hier mist een puntkomma. Zet ; aan het einde van deze regel."); if (!part.includes(":")) add(at, `Hier mist een dubbelpunt. Schrijf bijvoorbeeld color: gold;`);
    };
    for (let i = 0; i < text.length; i++) { const c = text[i]; if (c === "{") { if (open.length && !/^\s*@/.test(text.slice(open.at(-1).from, open.at(-1).at)) && !extra) { add(open.at(-1).at, "Deze { is niet gesloten. Zet } na de laatste regel van dit deel."); extra = true; } open.push({ at: i, from: start }); start = i + 1; } else if (c === "}") { if (!open.length) { if (!extra) add(i, "Deze } is er te veel. Haal ze weg."); extra = true; } else if (!extra) rule(start, i); open.pop(); start = i + 1; } else if (c === ";") { if (open.length && !extra) rule(start, i); start = i + 1; } }
    if (open.length && !extra) add(open[0].at, "Deze { is niet gesloten. Zet } na de laatste regel van dit deel."); if (/@import/i.test(text)) add(text.search(/@import/i), "Opmaak van internet laadt niet in je game."); if (/url\(\s*["']?(?!data:)/i.test(source)) add(source.search(/url\(\s*["']?(?!data:)/i), "Losse bestanden en internetadressen laden niet in je game.");
    return out.sort((a, b) => a.line - b.line);
  }
  root.GikPage = { html, css, check: code => [...html(code["index.html"]), ...css(code["style.css"])] };
})(globalThis);
