// node platform/runtime/build.cjs   Zet de onderdelen als tekst in bundle.js. Pagina's zonder server kunnen ze anders niet lezen.
const fs = require("node:fs"), path = require("node:path"), read = f => fs.readFileSync(path.join(__dirname, f), "utf8").replace(/\r\n/g, "\n");
const src = n => read(`src/${n}`), engine = read("../portable/engine.js");
const parts = { worker: engine + src("probe.js") + src("guest.js"), frame: src("messages.js") + src("probe.js") + src("client.js") + src("view.js"), web: engine + src("messages.js") + src("view.js") + src("direct.js"), css: src("view.css") };
const text = "/* Gemaakt door build.cjs. Wijzig de bestanden in src/, niet dit bestand. */\nglobalThis.GikParts = " + JSON.stringify(parts).replace(/</g, "\\u003c") + ";\n";
if (require.main === module) fs.writeFileSync(path.join(__dirname, "bundle.js"), text);
module.exports = text;
