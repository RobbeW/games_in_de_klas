/* Vertaalt een draagbare kamer en leerlingcode naar MakeCode Arcade TypeScript.
   Wat de Meowbit niet kan, krijgt uitleg bij de regel. De broncode van de leerling verandert nooit. */
(function (root) {
  "use strict";
  const { read, CodeError } = root.JumpParser;
  const BROWSER = {
    document: "de webpagina", window: "het browservenster", location: "het webadres", history: "de browsergeschiedenis", navigator: "de browser", screen: "het browserscherm",
    localStorage: "de opslag van de browser", sessionStorage: "de opslag van de browser", indexedDB: "de opslag van de browser",
    fetch: "het internet", XMLHttpRequest: "het internet", WebSocket: "het internet", alert: "een browservenster", prompt: "een browservenster", confirm: "een browservenster",
    Audio: "geluid in de browser", Image: "afbeeldingen in de browser", console: "de browserconsole", addEventListener: "de browser",
    setTimeout: "de klok van de browser", setInterval: "de klok van de browser", requestAnimationFrame: "de klok van de browser"
  };
  // Vervang commentaar en tekst door spaties. Regelnummers blijven gelijk.
  const strip = source => source.replace(/\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`/g, part => part.replace(/[^\n]/g, " "));

  function diagnose(source) {
    const found = [], seen = new Set();
    strip(source).split("\n").forEach((text, i) => {
      for (const m of text.matchAll(/(^|[^.\w$])([A-Za-z_$][\w$]*)/g)) {
        const name = m[2]; if (!Object.hasOwn(BROWSER, name) || seen.has(i + name)) continue;
        seen.add(i + name);
        found.push({ line: i + 1, name, kind: "browser", message: `Regel ${i + 1}: ${name} gebruikt ${BROWSER[name]}. De Meowbit heeft dat niet. Je webversie blijft werken. Vervang deze regel als je ook een Meowbit-versie wilt.` });
      }
    });
    return found;
  }

  const fail = (node, message) => { throw new CodeError(node.line, message); };
  function translate(program) {
    const out = [];
    let scope = { names: new Map(), parent: null };
    const type = name => { for (let s = scope; s; s = s.parent) if (s.names.has(name)) return s.names.get(name); };
    // Arcade kent vaste soorten: een getal en waar/onwaar mag je niet mengen.
    function value(node) {
      switch (node.type) {
        case "value": return [typeof node.value, String(node.value)];
        case "variable": return [type(node.name), "mijn_" + node.name];
        case "property": return ["number", node.name === "vy" ? "held.vy" : "held.ay"];
        case "onGround": return ["boolean", "held.isHittingTile(CollisionDirection.Bottom)"];
        case "unary": {
          const [t, code] = value(node.value);
          if (node.op === "!") return ["boolean", `!(${code})`];
          if (t !== "number") fail(node, "Op de Meowbit kun je alleen met getallen rekenen.");
          return ["number", `${node.op}(${code})`];
        }
      }
      const [a, left] = value(node.left), [b, right] = value(node.right);
      const logic = node.op === "&&" || node.op === "||", equal = /^[=!]==?$/.test(node.op);
      if (a !== b) fail(node, "Op de Meowbit kun je een getal en waar/onwaar niet samen gebruiken. Gebruik twee keer dezelfde soort.");
      if (!logic && !equal && a !== "number") fail(node, "Op de Meowbit kun je alleen met getallen rekenen.");
      return [logic ? a : equal || /[<>]/.test(node.op) ? "boolean" : "number", `(${left} ${equal ? node.op[0] + "==" : node.op} ${right})`];
    }
    function block(list, pad, own = true) {
      if (own) scope = { names: new Map(), parent: scope };
      for (const node of list) {
        const line = text => out.push(pad + text);
        if (node.type === "assign") { const [t, code] = value(node.value); if (t !== "number") fail(node, `player.${node.target} heeft een getal nodig.`); line(`held.${node.target === "vy" ? "vy" : "ay"} = ${code}`); }
        else if (node.type === "declare") { const [t, code] = value(node.value); line(`let mijn_${node.name} = ${code}`); scope.names.set(node.name, t); }
        else if (node.type === "set") { const [t, code] = value(node.value); if (t !== type(node.name)) fail(node, `Op de Meowbit houdt ${node.name} altijd dezelfde soort waarde.`); line(`mijn_${node.name} = ${code}`); }
        else if (node.type === "return") line("return");
        else if (node.type === "if") { line(`if (${value(node.test)[1]}) {`); block(node.yes, pad + "    "); if (node.no.length) { line("} else {"); block(node.no, pad + "    "); } line("}"); }
        else if (node.type === "onPress") { line("controller.A.onEvent(ControllerButtonEvent.Pressed, function () {"); line("    if (klaar) return"); block(node.body, pad + "    "); line("})"); }
      }
      if (own) scope = scope.parent;
    }
    block(program, "", false);
    return out.join("\n");
  }

  const img = rows => "img`\n" + rows.map(r => "    " + r).join("\n") + "\n`";
  function mainTs(room, code, observe) {
    const keys = Object.keys(room.tiles), at = c => keys.indexOf(c) + 1, le = n => [n & 255, n >> 8];
    const hex = [...le(20), ...le(15), ...room.map.flatMap(r => [...r].map(at))].map(b => b.toString(16).padStart(2, "0")).join("");
    const walls = room.map.map(r => [...r].map(c => room.tiles[c]?.solid ? "2" : ".").join(""));
    const kinds = { pickup: "Pickup", enemy: "Vijand", goal: "Doel" }, names = Object.keys(room.sprites), art = n => "tekening" + names.indexOf(n);
    const note = (kind, id, pad = "    ") => observe ? `${pad}meld(${JSON.stringify(kind)}, ${id})\n` : "";
    const moving = Object.keys(room.animations || {}).length > 0;
    const animate = (name, sprite, when) => { const a = room.animations?.[name]; return a ? `    toon(${sprite}, film${Object.keys(room.animations).indexOf(name)}, ${a.ms}, ${when})\n` : ""; };
    return `// ${JSON.stringify(room.title).slice(1, -1)}
// Gemaakt door Games in de Klas uit room.json en game.js. Pas die bestanden aan, niet dit bestand.
namespace SpriteKind {
    export const Pickup = SpriteKind.create()
    export const Vijand = SpriteKind.create()
    export const Doel = SpriteKind.create()
}
${names.map(n => `const ${art(n)} = ${img(room.sprites[n])}`).join("\n")}
${Object.entries(room.animations || {}).map(([n, a], i) => `const film${i} = [${[n, ...a.frames].map(art).join(", ")}]\n`).join("")}let klaar = false
let gepakt = 0
scene.setBackgroundColor(${room.background})
tiles.setTilemap(tiles.createTilemap(hex\`${hex}\`, ${img(walls)}, [${[Array(8).fill("........"), ...keys.map(k => room.tiles[k].art)].map(img).join(", ")}], TileScale.Eight))

${moving ? `// Botsingsdoos: altijd de volledige tekening, ook als een beeld lege randen heeft.
function vast(sprite: Sprite) {
    const doos = sprite._hitbox
    doos.ox = Fx.zeroFx8
    doos.oy = Fx.zeroFx8
    doos.width = Fx8(sprite.image.width)
    doos.height = Fx8(sprite.image.height)
}
function toon(sprite: Sprite, beelden: Image[], duur: number, beweegt: boolean) {
    const beeld = beelden[beweegt ? Math.idiv(control.millis(), duur) % beelden.length : 0]
    if (sprite.image == beeld) return
    sprite.setImage(beeld)
    vast(sprite)
}
` : ""}function zet(sprite: Sprite, kolom: number, rij: number) {
    // Rechthoeken bepalen de botsing, net als in de webversie.
    sprite.flags |= sprites.Flag.HitboxOverlaps
    sprite.x = kolom * 8 + 4
${moving ? "    vast(sprite)\n" : ""}    sprite.bottom = (rij + 1) * 8
}
const held = sprites.create(${art(room.player.sprite)}, SpriteKind.Player)
zet(held, ${room.player.col}, ${room.player.row})
held.ay = ${room.player.gravity}
const namen: string[] = []
const dingen: Sprite[] = []
function maak(id: string, beeld: Image, soort: number, kolom: number, rij: number) {
    const ding = sprites.create(beeld, soort)
    zet(ding, kolom, rij)
    namen.push(id)
    dingen.push(ding)
}
${room.actors.map(a => `maak(${JSON.stringify(a.id)}, ${art(a.sprite)}, SpriteKind.${kinds[a.kind]}, ${a.col}, ${a.row})`).join("\n")}
info.setBackgroundColor(1)
info.setBorderColor(${room.background})
info.setFontColor(${room.background})
info.setScore(0)
${observe ? `function meld(soort: string, id: string) {
    console.log("GIK|" + control.millis() + "|" + soort + "|" + id + "|" + held.x + "|" + held.bottom)
}
` : ""}function einde(win: boolean) {
    klaar = true
    // De standaardteksten over scores zijn Engels. Toon enkel de eigen tekst.
    game.setGameOverScoringType(game.ScoringType.None)
    game.setGameOverMessage(true, ${JSON.stringify(room.texts.win)})
    game.setGameOverMessage(false, ${JSON.stringify(room.texts.lose)})
    game.gameOver(win)
}
sprites.onOverlap(SpriteKind.Player, SpriteKind.Pickup, function (speler, ding) {
    if (klaar || ding.flags & sprites.Flag.Destroyed) return
    ding.destroy()
    gepakt += 1
    info.setScore(gepakt)
${note("pickup", "namen[dingen.indexOf(ding)]")}})
sprites.onOverlap(SpriteKind.Player, SpriteKind.Vijand, function (speler, ding) {
    if (klaar || ding.flags & sprites.Flag.Destroyed) return
    if (speler.vy > 0 && speler.bottom <= ding.y) {
        ding.destroy()
        speler.vy = -terugkaats[dingen.indexOf(ding)]
${note("defeat", "namen[dingen.indexOf(ding)]", "        ")}    } else {
        klaar = true
${note("lose", "namen[dingen.indexOf(ding)]", "        ")}        einde(false)
    }
})
sprites.onOverlap(SpriteKind.Player, SpriteKind.Doel, function (speler, ding) {
    if (klaar || gepakt < ${room.win.pickups}) return
    klaar = true
${note("win", "namen[dingen.indexOf(ding)]")}    einde(true)
})
const terugkaats = [${room.actors.map(a => a.bounce || 0).join(", ")}]
game.onUpdate(function () {
    held.vx = klaar ? 0 : ((controller.right.isPressed() ? 1 : 0) - (controller.left.isPressed() ? 1 : 0)) * ${room.player.speed}
${animate(room.player.sprite, "held", "held.vx != 0")}${room.actors.map((a, i) => animate(a.sprite, `dingen[${i}]`, "true")).join("")}})
${observe ? `let ooit = false
let grond = false
game.onUpdate(function () {
    const nu = held.isHittingTile(CollisionDirection.Bottom)
    if (nu && !grond && ooit) meld("land", "")
    if (!nu && grond && held.vy < 0) meld("jump", "")
    if (nu) ooit = true
    grond = nu
})
` : ""}
${observe || !room.texts.intro ? "" : `game.showLongText(${JSON.stringify(room.texts.intro)}, DialogLayout.Bottom)\n`}// Hieronder staat de vertaling van game.js.
${code}
${observe ? 'meld("start", "")\n' : ""}`;
  }

  function build({ room, source, observe = false }) {
    if (room.tileSize !== 8 || room.levels) throw new Error("Deze omzetter kent enkel kamers met tegels van 8 pixels en één level.");
    const browser = diagnose(source);
    if (browser.length) return { ok: false, diagnostics: browser };
    if (room.rules === "code") return { ok: false, diagnostics: [{ line: null, kind: "unsupported", message: "De Meowbit-export kent zelf geprogrammeerde spelregels nog niet. Je webversie blijft werken." }] };
    const parsed = read(source);
    const explain = e => [{ line: e.line, kind: "unsupported", message: `Regel ${e.line}: ${e.message.replace("deze oefening nog niet", "de Meowbit-export nog niet")} Je broncode blijft staan.`.replace("Je code blijft staan. ", "").replace("Je code blijft staan. Je", "Je") }];
    if (!parsed.ok) return { ok: false, diagnostics: explain(parsed) };
    let code;
    try { code = translate(parsed.program); } catch (e) { if (!(e instanceof CodeError)) throw e; return { ok: false, diagnostics: explain(e) }; }
    const config = { name: room.title, version: "0.0.1", description: "Gemaakt met Games in de Klas", dependencies: { device: "*" }, files: ["main.ts", "room.json", "game.js.txt"], supportedTargets: ["arcade"], preferredEditor: "tsprj", palette: room.palette, screenSize: { width: 160, height: 120 } };
    return { ok: true, diagnostics: [], files: { "main.ts": mainTs(room, code, observe), "pxt.json": JSON.stringify(config, null, 4) + "\n", "room.json": JSON.stringify(room, null, 1) + "\n", "game.js.txt": source } };
  }
  root.GikArcade = { build, diagnose };
})(globalThis);
