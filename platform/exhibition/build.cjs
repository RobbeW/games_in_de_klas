// node platform/exhibition/build.cjs   Zet de bestanden van de klasarcade als tekst in bundle.js, voor pagina's zonder server.
const fs = require("node:fs"), path = require("node:path"), read = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8").replace(/\r\n/g, "\n");
const scripts = ["contracts/portable-room.js", "runtime/bundle.js", "runtime/preview.js", "arcade/scene.js", "arcade/release.js", "arcade/library.js"], name = f => f === "runtime/bundle.js" ? "arcade/spelmotor.js" : "arcade/" + path.basename(f), files = Object.fromEntries([...scripts, "arcade/arcade.css"].map(f => [name(f), read(f)]));
const page = read("arcade/index.html").replace(/<link rel="icon"[^>]*>\n/, "").replace('href="arcade.css"', 'href="arcade/arcade.css"').replace(/<a class="link"[^>]*>[^<]*<\/a>/, "").replace(/<script src=[\s\S]*collection\.js"><\/script>/, [...scripts.map(name), "collection.js"].map(f => `<script src="${f}"></script>`).join(""));
if (/\.\.\//.test(page)) throw Error("De pagina verwijst nog naar een map hogerop.");
const text = "/* Gemaakt door build.cjs. Wijzig de bestanden in ../arcade, niet dit bestand. */\nglobalThis.GikExhibitParts = " + JSON.stringify({ page, files }).replace(/</g, "\\u003c") + ";\n";
if (require.main === module) fs.writeFileSync(path.join(__dirname, "bundle.js"), text); module.exports = text;
