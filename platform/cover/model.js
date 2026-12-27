/* De hoes van een game: wat de leerling kiest, en de opdracht voor een AI-beeld die daaruit ontstaat.
   Er gaat niets naar een AI-dienst. De leerling kopieert de opdracht en kiest daarna zelf een afbeelding. */
(function (root) {
  "use strict";
  const MAX = { slogan: 60, story: 240, maker: 30, veld: 240, image: 700000 }, IMAGE = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/;
  const LAYOUTS = { held: "Held groot", duel: "Held tegen vijand", wereld: "Wereld eerst" }, AGES = ["3+", "7+", "12+"];
  const COLORS = [["Geel", "#FFF609"], ["Wit", "#FFFFFF"], ["Rood", "#FF5A4D"], ["Lichtblauw", "#87F2FF"], ["Groen", "#78DC52"]];
  // Maten in millimeter: de voorkant van een dvd-hoes is 130 op 183, de rug 14.
  const SIZE = { w: 130, h: 183, spine: 14 }, FLOOR = 152;
  const place = layout => ({ held: { held: { x: 63, h: 88, flip: false }, ander: { x: 113, h: 28, flip: false } }, duel: { held: { x: 35, h: 62, flip: false }, ander: { x: 95, h: 62, flip: false } }, wereld: { held: { x: 63, h: 0, flip: false }, ander: { x: 113, h: 0, flip: false } } })[layout];
  const FIELDS = [
    { id: "held", name: "Wie is je held?", tip: "Beschrijf hoe je held eruitziet: lichaam, kleren, wat die vasthoudt.", example: "Bijvoorbeeld: een Romeinse soldaat met een rood schild en een helm met een kam", need: true, say: "Held" },
    { id: "actie", name: "Wat gebeurt er?", tip: "Kies één spannend moment uit je game.", example: "Bijvoorbeeld: hij springt over een diepe kloof", need: true, say: "Wat gebeurt er" },
    { id: "plaats", name: "Waar is het?", tip: "Beschrijf de plek achter je held.", example: "Bijvoorbeeld: op marmeren platformen, met groene bergen", need: true, say: "Plaats" },
    { id: "gevaar", name: "Wat is het gevaar?", tip: "", example: "Bijvoorbeeld: een barbarenkoning met een bijl", need: false, say: "Gevaar" }];
  const CHOICES = { stijl: ["Stijl", ["Pixelart", "Filmaffiche", "Stripverhaal", "Aquarel", "Klei", "3D-tekenfilm"]], sfeer: ["Sfeer", ["Spannend", "Grappig", "Geheimzinnig", "Vrolijk", "Donker"]], kader: ["Standpunt", ["Van dichtbij", "Van ver", "Van onderuit"]] };
  const FIXES = {
    tekst: ["Er staan letters in het beeld", "Belangrijk: het beeld bevat geen enkele letter, geen enkel cijfer en geen enkel bord met tekst."],
    titel: ["Er is geen plaats voor mijn titel", "Belangrijk: laat het bovenste derde van het beeld leeg, met enkel lucht of achtergrond."],
    held: ["Het lijkt niet op mijn held", "Belangrijk: volg de beschrijving van de held precies. Voeg geen kleren, wapens of kleuren toe."],
    druk: ["Er staat te veel op", "Belangrijk: toon enkel de held en één ander figuur. Hou de achtergrond rustig."],
    stijl: ["De stijl klopt niet", "Belangrijk: gebruik overal dezelfde stijl, ook in de achtergrond."] };

  const obj = v => !!v && typeof v === "object" && !Array.isArray(v), text = (v, max) => typeof v === "string" ? v.slice(0, max) : "", num = (v, lo, hi, or) => Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : or;
  const role = (room, kind) => [room, ...room.levels || []].flatMap(l => l.actors).find(a => a.kind === kind)?.sprite;
  /* Wie kan er op de hoes? Extra beelden van een animatie tellen niet als een eigen figuur. */
  const figures = room => Object.keys(room.sprites).filter(n => !/-beeld-\d+$/.test(n)), label = (room, n) => { const t = room.labels?.[n] || n.replace(/-/g, " "); return t[0].toUpperCase() + t.slice(1); };
  /* Tegenspeler: een vijand uit het level, en anders de grootste tekening die niet bij de speler hoort. Vijanden komen vaak pas door de code in het spel. */
  const rival = room => role(room, "enemy") || figures(room).filter(n => n !== room.player.sprite && !n.startsWith(room.player.sprite + "-")).map(n => [n, room.sprites[n].join("").replace(/\./g, "").length]).sort((a, b) => b[1] - a[1])[0]?.[0] || "";
  /* Leest de hoes uit een project. Wat ontbreekt of niet klopt, krijgt de beginwaarde. */
  function of(project, room = root.GikProject.room(project)) {
    const c = obj(project.cover) ? project.cover : {}, has = n => typeof n === "string" && Object.hasOwn(room.sprites, n), layout = Object.hasOwn(LAYOUTS, c.layout) ? c.layout : "held", start = place(layout), q = obj(c.prompt) ? c.prompt : {};
    const layer = k => { const v = obj(c[k + "Laag"]) ? c[k + "Laag"] : {}, s = start[k]; return { x: num(v.x, 0, SIZE.w, s.x), h: num(v.h, 0, 150, s.h), flip: v.flip === true }; };
    return { layout, held: has(c.held) ? c.held : room.player.sprite, ander: c.ander === "" ? "" : has(c.ander) ? c.ander : rival(room), heldLaag: layer("held"), anderLaag: layer("ander"), titelY: num(c.titelY, 4, 140, 8), color: Number.isInteger(c.color) && COLORS[c.color] ? c.color : 0,
      slogan: text(c.slogan, MAX.slogan), story: text(c.story, MAX.story), maker: text(c.maker, MAX.maker), age: AGES.includes(c.age) ? c.age : AGES[0],
      prompt: { ...Object.fromEntries(FIELDS.map(f => [f.id, text(q[f.id], MAX.veld)])), ...Object.fromEntries(Object.entries(CHOICES).map(([k, [, list]]) => [k, list.includes(q[k]) ? q[k] : ""])) }, fixes: Array.isArray(c.fixes) ? Object.keys(FIXES).filter(k => c.fixes.includes(k)) : [], schets: c.schets === true,
      image: typeof c.image === "string" && c.image.length <= MAX.image && IMAGE.test(c.image) ? c.image : null, choice: c.choice === "ai" ? "ai" : "eigen" };
  }
  const chosen = c => c.choice === "ai" && c.image ? "ai" : "eigen";

  /* De drie kleuren die het meest in een tekening staan, met hun naam. Zo lijkt het beeld op de eigen held. */
  function colors(room, name, naming) {
    const n = {}; for (const row of room.sprites[name] || []) for (const k of row) if (k !== ".") { const t = naming(room, parseInt(k, 16)); if (!/^kleur \d/.test(t)) n[t] = (n[t] || 0) + 1; }
    return Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t]) => t);
  }
  const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " en " + a.at(-1), clean = t => t.trim().replace(/\s+/g, " ").replace(/[.;,]+$/, "");
  function prompt(c, room, naming = root.GikAssets?.color || (() => "kleur 0")) {
    const q = c.prompt, tint = colors(room, c.held, naming);
    return ["Maak een beeld voor de voorkant van een hoes van een platformgame. Staand formaat, verhouding 2 op 3.",
      ...FIELDS.map(f => clean(q[f.id]) && `${f.say}: ${clean(q[f.id])}.`), tint.length > 0 && clean(q.held) && `Kleuren van de held: vooral ${list(tint)}.`,
      Object.entries(CHOICES).map(([k, [name]]) => q[k] && `${name}: ${q[k].toLowerCase().replace("3d", "3D")}.`).filter(Boolean).join(" "),
      c.schets && "Ik voeg mijn eigen ontwerp toe als schets. Hou de held, de kleuren en de plaats van alles.",
      "Laat bovenaan rustige ruimte voor de titel. Zet geen letters, cijfers of logo's in het beeld. Teken geen bestaande personages en geen echte mensen.",
      ...c.fixes.map(k => FIXES[k][1])].filter(Boolean).join("\n");
  }
  /* Wat kan er nog beter aan de opdracht? Eerst wat ontbreekt, dan wat te vaag is. */
  function advice(c) {
    const q = c.prompt, out = []; for (const f of FIELDS) if (f.need && !clean(q[f.id])) out.push({ id: f.id, need: true, text: f.name });
    for (const f of FIELDS) if (f.need && clean(q[f.id]) && clean(q[f.id]).split(" ").length < 4) out.push({ id: f.id, need: false, text: `“${clean(q[f.id])}” is kort. ${f.tip}` });
    if (!q.stijl) out.push({ id: "stijl", need: false, text: "Kies een stijl. Anders kiest de AI er zelf een." }); return out;
  }
  root.GikCover = { MAX, SIZE, FLOOR, LAYOUTS, AGES, COLORS, FIELDS, CHOICES, FIXES, IMAGE, place, figures, rival, label, of, chosen, colors, prompt, advice };
})(globalThis);
