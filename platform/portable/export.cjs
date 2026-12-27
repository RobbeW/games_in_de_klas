// node platform/portable/export.cjs <room.json> <game.js> <uitvoermap> [--observe]
// Schrijft altijd web/index.html. Schrijft arcade/ alleen als alles op de Meowbit past.
const fs = require("node:fs"), path = require("node:path");
require("../jump/parser.js"); require("../contracts/portable-room.js"); require("./arcade.js"); require("./web.js");
const text = f => fs.readFileSync(path.join(__dirname, f), "utf8");

function exportProject(roomFile, sourceFile, out, observe) {
  const room = JSON.parse(fs.readFileSync(roomFile, "utf8")), source = fs.readFileSync(sourceFile, "utf8");
  const errors = globalThis.PortableRoom.check(room);
  if (errors.length) return { errors };
  const write = (name, data) => { const file = path.join(out, name); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, data); };
  write("web/index.html", globalThis.GikWeb.build({ room, source, engine: text("engine.js"), player: text("player.js") }));
  const arcade = globalThis.GikArcade.build({ room, source, observe });
  if (arcade.ok) for (const [name, data] of Object.entries(arcade.files)) write("arcade/" + name, data);
  return { errors, web: path.join(out, "web/index.html"), arcade };
}
module.exports = { exportProject };
if (require.main === module) {
  const [room, source, out, flag] = process.argv.slice(2);
  if (!out) { console.error("Gebruik: node export.cjs <room.json> <game.js> <uitvoermap>"); process.exit(2); }
  const r = exportProject(room, source, out, flag === "--observe");
  if (r.errors.length) { console.error(r.errors.join("\n")); process.exit(1); }
  console.log("Webversie:", r.web);
  console.log(r.arcade.ok ? "Meowbit-bron: " + path.join(out, "arcade") : "Geen Meowbit-versie:\n" + r.arcade.diagnostics.map(d => d.message).join("\n"));
}
