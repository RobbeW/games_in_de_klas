// node platform/studio/vindbaar.cjs   Zet alles klaar waarmee zoekmachines en AI-assistenten de site vinden en juist beschrijven.
// Zelfde opbouw als op de andere sites van Robbe Wulgaert. Verandert het adres van de site? Pas enkel BASE aan en voer dit opnieuw uit.
const fs = require("node:fs"), path = require("node:path"), TOP = path.join(__dirname, "../.."); require("../lessons/data.js"); const { GOALS, LESSONS } = globalThis.GikCurriculum;
const BASE = "https://robbew.github.io/games_in_de_klas/", HUB = "https://robbew.github.io/aiindeklas/", ME = HUB + "#robbe-wulgaert";
const NL = { lang: "nl-BE", locale: "nl_BE", url: BASE, file: "index.html", image: "docs/beeld/social-preview.png", title: "Games in de Klas", alt: "Games in de Klas — lesproject", description: "Games in de Klas is een browserleeromgeving waarin leerlingen van 12 tot 14 jaar hun eigen game bouwen, eerst met blokken en daarna met JavaScript.",
  teaches: ["Sequentie, selectie en herhaling", "Variabelen en voorwaarden in een eigen game", "Code lezen, testen en herstellen"], abstract: "Leerlijn: 31 vaardigheden in tien lessen; Van blokken naar code: blokken en JavaScript naast elkaar; Voortgang: lokaal bewaard in de browser; Export: speelbare game als bestand", track: ["Computationeel denken", "computationeel-denken"] };
const EN = { lang: "en", locale: "en_GB", url: BASE + "en.html", file: "en.html", image: "docs/beeld/social-preview-en.png", title: "Games in the Classroom", alt: "Games in the Classroom — learning project", description: "Games in the Classroom is a browser learning environment where students aged 12 to 14 build their own game, first with blocks and then with JavaScript. The platform is in Dutch.",
  teaches: ["Sequence, selection and loops", "Variables and conditions in a game of your own", "Reading, testing and fixing code"], abstract: "Learning path: 31 skills in ten lessons; From blocks to code: blocks and JavaScript side by side; Progress: saved locally in the browser; Export: a playable game as a file", track: ["Computational thinking", "computational-thinking"] };
/* Een oefening of les in het Engels: enkel voor llms.txt en resources.json, het platform zelf is Nederlands. */
const ENGLISH = { held: ["Draw your own hero", "Draw a player and choose its size and speed."], springen: ["Jumping and gravity", "Investigate how Marcus jumps and fix a fault in his jump."], wereld: ["Build your level", "Build a level and program what happens when the player touches something."], regels: ["Choices and loops", "Make the game respond in different ways and place many things at once with a loop."], vijanden: ["Enemies and danger", "Give enemies behaviour and build danger that a player can fairly avoid."], leven: ["Images, text and sound", "Let the game show and sound what happens."], groter: ["A bigger game", "Add levels and a final boss, and fix real faults from Super Marcus."], pagina: ["Make your game page", "Explain on your own web page how to play the game."], voorstel: ["Test a suggestion", "Compare a suggestion with your own version and choose with a reason."], tentoonstelling: ["To the class arcade", "Check what becomes public and show your game."] };
const PAGES = [
  { file: "platform.html", url: "platform.html", title: "Leerplatform · Games in de Klas", description: "Het leerplatform van Games in de Klas: 31 vaardigheden met voorbeeld, oefening en je eigen game, met blokken en JavaScript." },
  { file: "platform/lessons/index.html", url: "platform/lessons/", title: "Lessen · Games in de Klas", description: "Tien lessen voor leerkrachten bij Games in de Klas, met doelen, voorbeelden in blokken en code, en vragen voor de klas." },
  { file: "arcade/index.html", url: "arcade/", title: "Klasarcade · Games in de Klas", description: "Speel tien retrogames in de klasarcade van Games in de Klas, in de browser, zonder account of installatie." }];
/* Werkbladen voor de leerkracht en oude adressen: bruikbaar, maar geen zoekresultaat. */
const HIDDEN = ["platform/arcade/index.html", "platform/lessons/nakijken.html", "platform/exhibition/index.html", "platform/pilot/index.html", "platform/pilot/toestel.html", "platform/studio/index.html"];
const esc = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"), meta = (k, v, a = "name") => `<meta ${a}="${k}" content="${esc(v)}">`;
const person = { "@type": "Person", "@id": ME, name: "Robbe Wulgaert", url: HUB };
function graph(p) { return { "@context": "https://schema.org", "@graph": [
  { "@type": "WebPage", "@id": p.url + "#webpage", url: p.url, name: p.title, description: p.description, inLanguage: p.lang, about: { "@id": BASE + "#resource" }, mainEntity: { "@id": BASE + "#resource" } }, person,
  { "@type": ["WebApplication", "LearningResource"], "@id": BASE + "#resource", name: p.title, description: p.description, url: BASE, image: BASE + p.image, creator: { "@id": ME }, license: BASE + "LICENSE.md", inLanguage: "nl-BE", isAccessibleForFree: true, typicalAgeRange: "12-14", applicationCategory: "EducationalApplication", browserRequirements: "JavaScript", teaches: p.teaches, abstract: p.abstract, isPartOf: [{ "@type": "CollectionPage", name: p.track[0], url: HUB + p.track[1] }] }] }; }
const landing = p => [meta("copyright", "Copyright (c) 2026 Robbe Wulgaert"), meta("robots", "index, follow, max-image-preview:large"), `<link rel="canonical" href="${p.url}">`, `<link rel="alternate" hreflang="nl-BE" href="${NL.url}">`, `<link rel="alternate" hreflang="en" href="${EN.url}">`, `<link rel="alternate" hreflang="x-default" href="${NL.url}">`, `<link rel="alternate" type="application/json" href="${BASE}resources.json">`,
  ...[["type", "website"], ["locale", p.locale], ["title", p.title], ["description", p.description], ["url", p.url], ["image", BASE + p.image], ["image:width", "1200"], ["image:height", "630"], ["image:alt", p.alt]].map(([k, v]) => meta("og:" + k, v, "property")),
  ...[["card", "summary_large_image"], ["title", p.title], ["description", p.description], ["image", BASE + p.image], ["image:alt", p.alt]].map(([k, v]) => meta("twitter:" + k, v)), `<script type="application/ld+json">${JSON.stringify(graph(p)).replace(/</g, "\\u003c")}</script>`];
const inner = p => [meta("robots", "index, follow, max-image-preview:large"), `<link rel="canonical" href="${BASE + p.url}">`, ...[["type", "website"], ["locale", "nl_BE"], ["title", p.title], ["description", p.description], ["url", BASE + p.url], ["image", BASE + NL.image], ["image:alt", NL.alt]].map(([k, v]) => meta("og:" + k, v, "property")), meta("twitter:card", "summary_large_image")];
/* Alles tussen de twee merktekens wordt vervangen. De rest van de pagina blijft zoals ze is. */
function head(html, lines, description) {
  const nl = html.includes("\r\n") ? "\r\n" : "\n"; html = html.replace(/<!-- vindbaar -->[\s\S]*?<!-- \/vindbaar -->\r?\n/, "");
  if (description) { const d = meta("description", description); html = /<meta name="description"/.test(html) ? html.replace(/<meta name="description" content="[^"]*">/, () => d) : html.replace("</title>", () => "</title>" + nl + d); }
  return html.replace(/<link rel="icon"/, m => ["<!-- vindbaar -->", ...lines, "<!-- /vindbaar -->", ""].join(nl) + m);
}
const lesson = (l, i) => ({ position: i + 1, id: l.id, url: `${BASE}platform.html#les-${l.id}`, nl: { title: l.title, description: l.aim }, en: { title: ENGLISH[l.id][0], description: ENGLISH[l.id][1] }, goals: l.goals.map(g => GOALS[g].name) });
const catalogue = () => JSON.stringify({ name: NL.title, nameEn: EN.title, author: person.name, authorUrl: HUB, url: BASE, urlEn: EN.url, description: { nl: NL.description, en: EN.description }, inLanguage: "nl-BE", ageRange: "12-14", free: true, account: false, installation: false, license: BASE + "LICENSE.md", teaches: { nl: NL.teaches, en: EN.teaches }, pages: PAGES.map(p => ({ title: p.title, url: BASE + p.url, description: p.description })), lessons: LESSONS.map(lesson) }, null, 2) + "\n";
const llms = () => `# Games in de Klas (Games in the Classroom)

> ${EN.description}

Made by Robbe Wulgaert, AI in de Klas (${HUB}). Free for education with attribution to "Robbe Wulgaert – AI in de Klas"; no commercial use without written permission.

- Language: the platform and teacher pages are in Dutch (Flanders). Only the landing page also exists in English.
- Runs in the browser, also offline after download. No account or installation. Work is saved in the browser on the device.
- Every skill has three steps: an example from Super Marcus, an exercise, and use in the student's own game.
- Blocks come first and look like MakeCode Arcade. The matching JavaScript is shown next to them.
- Place in the learning path: after Blockly, JavaScript and HTML in de Klas, before Project Delphi (Python).

## Pages

- [Landing page (Dutch)](${NL.url}): what students do, for teachers, privacy and licence
- [Landing page (English)](${EN.url}): the same page in English
${PAGES.map((p, i) => `- [${p.title.split(" · ")[0]}](${BASE + p.url}): ${["learning platform with 31 skills and the student's own game", "ten lesson plans for teachers, with goals and class questions", "class arcade with playable games"][i]}`).join("\n")}

## Lessons

${LESSONS.map((l, i) => `${i + 1}. [${l.title}](${BASE}platform.html#les-${l.id}): ${ENGLISH[l.id].join(". ")}`).join("\n")}

## More

- [Catalogue as JSON](${BASE}resources.json): pages and lessons in Dutch and English
- [Licence](${BASE}LICENSE.md)
- [All learning paths by Robbe Wulgaert](${HUB}projects): Blockly, JavaScript, HTML, Python and AI literacy
`;
function outputs() {
  const read = f => fs.readFileSync(path.join(TOP, f), "utf8"), out = {};
  for (const p of [NL, EN]) out[p.file] = head(read(p.file), landing(p), p.description);
  for (const p of PAGES) out[p.file] = head(read(p.file), inner(p), p.description);
  for (const f of HIDDEN) out[f] = head(read(f), [meta("robots", "noindex, follow")]);
  out["robots.txt"] = `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`;
  out["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[NL.url, EN.url, ...PAGES.map(p => BASE + p.url)].map(u => `  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`;
  out["resources.json"] = catalogue(); out["llms.txt"] = llms(); return out;
}
module.exports = { BASE, NL, EN, PAGES, HIDDEN, outputs }; if (require.main === module) { for (const [f, s] of Object.entries(outputs())) fs.writeFileSync(path.join(TOP, f), s); console.log("Klaar voor " + BASE); }
