/* Schermlogica. Leerlingtekst komt altijd via textContent of value op het scherm, nooit als HTML. */
(() => {
  "use strict";
  const { DT, create, measure, checkGuard, explain, attempt, proposeCopy } = globalThis.JumpSim;
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const px = value => value.toLocaleString("nl-BE", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " px";
  const num = value => value.toLocaleString("nl-BE", { maximumFractionDigits: 2, useGrouping: false }).replace("-", "−");

  const jump = (vy, test) => `player.gravity = 350;\n\ngame.onPress("A", () => {\n  if (${test}) {\n    player.vy = ${vy};\n  }\n});\n`;
  const EXAMPLE = jump(-150, "player.onGround()"), HIGHER = jump(-180, "player.onGround()");
  const EXERCISES = {
    "spring-hoger": {
      name: "Spring hoger", start: EXAMPLE, action: "Vergelijk sprongen",
      text: ["Laat Marcus hoger springen. Verander −150 in −180 en vergelijk je sprong met het voorbeeld.", "Hou de zwaartekracht op 350."],
      hints: ["Zoek de regel die player.vy een waarde geeft.", "Een negatief getal wijst naar boven. Het minteken blijft dus staan.", "Vul aan: player.vy = -…;"],
      question: "Wat hield je gelijk bij beide sprongen? Waarom?"
    },
    "herstel-sprong": {
      name: "Herstel de sprong", start: jump(-150, "!player.onGround()"), action: "Controleer",
      text: ["Marcus moet springen vanaf de grond en opnieuw na elke landing. In de lucht doet A niets.", "Speel eerst. Zoek dan de fout in de code."],
      hints: ["Wanneer mag Marcus springen: op de grond of in de lucht?", "player.onGround() is waar als Marcus op de grond staat. Wat doet het uitroepteken ervoor?", "Vul aan: if ( … ) { player.vy = -150; }"],
      question: "Waarom werkte de vorige voorwaarde niet?"
    }
  };
  const OWN = `// Mijn game: een astronaut op de maan\nplayer.gravity = 200;\n\ngame.onPress("A", () => {\n  player.vy = -90;\n});\n`;
  const PREDICTIONS = { hoger: "Marcus springt hoger", lager: "Marcus springt minder hoog", gelijk: "Marcus springt even hoog" };

  // P1 houdt alles in het geheugen. P2 voegt bewaren en herstellen toe.
  const state = {
    ws: "voorbeeld", exercise: "spring-hoger", title: "", why: "", choice: "", prediction: null,
    drafts: { "spring-hoger": EXERCISES["spring-hoger"].start, "herstel-sprong": EXERCISES["herstel-sprong"].start, "mijn-game": OWN },
    answers: {}, hints: {}, results: {}, undo: {}
  };
  const key = () => state.ws === "oefening" ? state.exercise : state.ws;
  const source = () => state.ws === "voorbeeld" ? EXAMPLE : state.drafts[key()];
  const dirty = () => state.title || state.choice || state.why || state.prediction || Object.values(state.answers).some(Boolean) || state.drafts["mijn-game"] !== OWN
    || Object.entries(EXERCISES).some(([id, e]) => state.drafts[id] !== e.start);
  addEventListener("beforeunload", event => { if (dirty()) event.preventDefault(); });

  /* ---------- Speelveld ---------- */
  const ctx = $("canvas").getContext("2d");
  const marcus = new Image();
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const SCALE = 4, FLOOR = 100;
  let game = null, frame = 0, scene = null;

  const box = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
  function backdrop() {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0); ctx.imageSmoothingEnabled = false;
    if (state.ws === "mijn-game") {
      box("#160033", 0, 0, 160, 120);
      for (const [x, y] of [[14, 12], [38, 30], [70, 9], [96, 24], [126, 13], [148, 38], [20, 56], [112, 52]]) box("#FFFFFF", x, y, 1, 1);
      box("#D8D3E6", 124, 72, 26, 28); box("#5200FF", 130, 64, 14, 8); box("#F5B82E", 133, 80, 8, 6);
      box("#625B70", 0, FLOOR, 160, 20); box("#837A93", 0, FLOOR, 160, 2); box("#4A4456", 20, 108, 14, 3); box("#4A4456", 88, 111, 20, 3);
      return;
    }
    box("#87CEFA", 0, 0, 160, 120); box("#B8C795", 0, 68, 160, 32); box("#9FB07B", 92, 54, 68, 46);
    for (const x of [97, 105, 146]) { box("#2D5A27", x, 36, 4, 20); box("#6B4423", x + 1, 56, 2, 9); }
    box("#F3EAD3", 113, 43, 30, 15); box("#CD4F39", 111, 38, 34, 5);
    for (const x of [117, 124, 131, 138]) box("#D9CBA8", x, 45, 2, 13);
    box("#DBA765", 0, FLOOR, 160, 20); box("#C48F4E", 0, FLOOR, 160, 2);
  }
  function hero(x, height, vy) {
    const y = FLOOR - height;
    if (y < 0) { // boven beeld: toon een pijl zodat je de speler niet kwijt bent
      ctx.fillStyle = state.ws === "mijn-game" ? "#FFFFFF" : "#160033";
      ctx.beginPath(); ctx.moveTo(x, 4); ctx.lineTo(x - 5, 11); ctx.lineTo(x + 5, 11); ctx.fill(); return;
    }
    if (state.ws === "mijn-game") {
      box("#FFFFFF", x - 5, y - 17, 10, 9); box("#F5B82E", x - 2, y - 14, 6, 4); box("#D8D3E6", x - 4, y - 8, 8, 5);
      box("#FFFFFF", x - 4, y - 3, 3, 3); box("#FFFFFF", x + 1, y - 3, 3, 3); return;
    }
    const pose = height <= 0 ? 0 : vy < 0 ? 1 : 2;
    if (marcus.complete && marcus.naturalWidth) ctx.drawImage(marcus, pose * 32, 0, 32, 40, x - 16, y - 38, 32, 40);
    else box("#CD4F39", x - 6, y - 30, 12, 30);
  }
  function label(text, x, y) {
    ctx.font = "600 7px Roboto, 'Segoe UI', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const w = ctx.measureText(text).width + 6; box("#FFFFFF", x - w / 2, y - 5, w, 10); ctx.fillStyle = "#160033"; ctx.fillText(text, x, y + .3);
  }
  function peakLine(x, peak, color) {
    if (peak > FLOOR - 6) return;
    ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.setLineDash([3, 2]);
    ctx.beginPath(); ctx.moveTo(x - 26, FLOOR - peak); ctx.lineTo(x + 26, FLOOR - peak); ctx.stroke(); ctx.setLineDash([]);
  }
  function draw() {
    backdrop();
    if (game) { hero(56, Math.max(0, -game.y), game.vy); return; }
    if (!scene) { hero(56, 0, 0); return; }
    scene.jumps.forEach((j, i) => {
      const x = i ? 116 : 44, last = j.path.length - 1, at = scene.still ? j.path.indexOf(j.peak) : Math.min(scene.at, last);
      peakLine(x, j.peak, state.ws === "mijn-game" ? "#FFFFFF" : "#160033");
      hero(x, j.path[at], j.path[Math.min(at + 1, last)] > j.path[at] ? -1 : 1);
      label(j.label, x, 111);
    });
  }
  marcus.onload = draw; marcus.src = "marcus.png";

  function halt() { cancelAnimationFrame(frame); game = null; $("play").disabled = false; $("stop").disabled = $("a").disabled = true; }
  function animate(jumps) {
    halt(); scene = { jumps, at: 0, still: calm.matches };
    if (calm.matches) return draw();
    const start = performance.now(), end = Math.max(...jumps.map(j => j.path.length));
    const tick = now => { scene.at = Math.max(0, Math.floor((now - start) / 1000 / DT)); draw(); if (scene.at < end) frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
  }
  function play() {
    const result = attempt(source(), create);
    if (!result.ok) return showError(result);
    halt(); clearNote(); scene = null; game = result.value;
    $("play").disabled = true; $("stop").disabled = $("a").disabled = false;
    $("log").textContent = "Druk op A om te springen. Esc stopt.";
    $("stage").focus({ preventScroll: true });
    let last = performance.now(), left = 0;
    const tick = now => {
      left = Math.min(left + (now - last) / 1000, .25); last = now;
      while (left >= DT) { game.step(); left -= DT; }
      draw(); frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }
  function stop() {
    if (!game) return;
    const inside = $("testen").contains(document.activeElement);
    halt(); draw(); $("log").textContent = "Gestopt."; if (inside) $("play").focus({ preventScroll: true });
  }
  function press() {
    if (!game) return;
    const ground = game.onGround(), before = game.vy, where = ground ? "op de grond" : "in de lucht";
    try { game.press(); }
    catch (error) { if (!(error instanceof globalThis.JumpParser.CodeError)) throw error; stop(); return showError(error); }
    const text = game.vy === before ? `A ${where}: geen effect.` : `A ${where}: verticale snelheid wordt ${num(game.vy)}.`;
    $("log").textContent = $("log").textContent === text ? text + " " : text;
  }

  /* ---------- Editor en uitleg ---------- */
  const code = $("code");
  function clearNote() { $("note").textContent = ""; $("mark").hidden = true; paintLines(null); }
  function paintLines(bad) {
    const n = code.value.split("\n").length;
    $("gutter").replaceChildren(...Array.from({ length: n }, (_, i) => i + 1 === bad ? el("b", { textContent: `!${i + 1}\n` }) : `${i + 1}\n`));
    // Extra ruimte voor een horizontale schuifbalk zodat de laatste regel leesbaar blijft.
    code.style.height = n * 24 + 24 + (code.scrollWidth > code.clientWidth ? 18 : 0) + "px";
  }
  function showNote(line, message) {
    $("note").textContent = (line ? `Regel ${line}: ` : "") + message;
    $("mark").hidden = !line; paintLines(line);
    if (line) {
      $("mark").style.top = 12 + (line - 1) * 24 + "px";
      const view = $("editor"), top = (line - 1) * 24;
      if (top < view.scrollTop || top > view.scrollTop + view.clientHeight - 120) view.scrollTop = Math.max(0, top - 48);
    }
  }
  function showError(error) { halt(); draw(); $("log").textContent = ""; setPane("bouwen"); showNote(error.line, error.message); }
  function goToLine(line) {
    setPane("bouwen");
    const lines = code.value.split("\n"), start = lines.slice(0, line - 1).join("\n").length + (line > 1 ? 1 : 0);
    code.focus(); code.setSelectionRange(start, start + lines[line - 1].length);
  }
  function edited() {
    state.drafts[key()] = code.value;
    if (game || scene) { halt(); scene = null; draw(); $("log").textContent = "Je code is gewijzigd. Speel of test opnieuw."; }
    clearNote(); paintRestore(); paintResults();
  }
  function replaceDraft(id, text) { state.undo[id] = { before: state.drafts[id], after: text }; state.drafts[id] = text; }
  function paintRestore() { const u = state.undo[key()]; $("restore").hidden = !u || u.after !== state.drafts[key()] || u.before === u.after; }

  /* ---------- Testen ---------- */
  function check() {
    const id = key(), text = source(), result = attempt(text, checkGuard);
    if (!result.ok) { delete state.results[id]; paintResults(); return showError(result); }
    const guard = result.value, hint = explain(result.program, guard);
    state.results[id] = { source: text, guard, hint };
    clearNote(); $("log").textContent = "";
    const mine = { ...guard.jump, label: "Jouw code" };
    animate([{ ...attempt(EXAMPLE, measure).value, label: "Voorbeeld" }, mine]);
    if (id === "herstel-sprong" && hint) showNote(hint.line, hint.message);
    paintResults(); setPane("testen");
  }
  function row(name, value) { return el("tr", {}, el("th", { scope: "row", textContent: name }), el("td", { textContent: value })); }
  function heights(caption, rows) { return el("table", {}, el("caption", { textContent: caption }), el("tbody", {}, ...rows.map(r => row(...r)))); }
  function difference(a, b) { // Reken met de getoonde, afgeronde hoogtes zodat leerlingen het verschil kunnen narekenen.
    const d = (Math.round(b * 10) - Math.round(a * 10)) / 10; return d === 0 ? "Even hoog" : px(Math.abs(d)) + (d > 0 ? " hoger" : " lager"); }
  function card(kind, text) { return el("p", { className: "result " + kind, textContent: text }); }

  function resultNodes() {
    if (state.ws === "voorbeeld") {
      if (!state.prediction) return [card("info", "Speel de sprong met −150. Leg daarna je voorspelling vast om beide sprongen te vergelijken.")];
      const a = attempt(EXAMPLE, measure).value, b = attempt(HIGHER, measure).value;
      return [
        heights("Hoogste punt boven de grond", [["Snelheid −150", px(a.peak)], ["Snelheid −180", px(b.peak)], ["Verschil", difference(a.peak, b.peak)]]),
        card("info", `Je voorspelde: ${PREDICTIONS[state.prediction]}. ${state.prediction === "hoger" ? "Dat klopt met de meting." : "De meting toont iets anders. Wat verraste je?"}`),
        el("p", { textContent: "Een negatieve snelheid wijst naar boven. Met −180 vertrekt Marcus sneller en komt hij hoger. De zwaartekracht bleef 350." }),
        el("button", { type: "button", textContent: "Vergelijk nog eens", onclick: compareExample })
      ];
    }
    const r = state.results[key()], out = [];
    if (!r) return [card("info", state.ws === "mijn-game" ? "Meet je sprong om te zien hoe hoog je speler komt." : `Kies ${EXERCISES[state.exercise].action} om je code te testen.`)];
    if (r.source !== source()) out.push(el("p", { className: "stale", textContent: "Je hebt je code gewijzigd. Deze uitslag hoort bij de vorige versie." }));
    const { guard, hint } = r, base = attempt(EXAMPLE, measure).value;
    const table = heights("Hoogste punt boven de grond", [["Voorbeeld (−150)", px(base.peak)], [`Jouw code (${num(guard.jump.launch)})`, px(guard.jump.peak)], ["Verschil", difference(base.peak, guard.jump.peak)]]);
    const when = { rising: "tijdens het stijgen", top: "bovenaan", falling: "tijdens het dalen" };
    const lineButton = () => hint && hint.line && r.source === source() && el("button", { type: "button", textContent: `Bekijk regel ${hint.line}`, onclick: () => { showNote(hint.line, hint.message); goToLine(hint.line); } });
    if (state.ws === "mijn-game") {
      out.push(table);
      out.push(card("info", !guard.floor ? "Vanaf de grond springt je speler nog niet." : !guard.landed ? hint.message
        : guard.air ? "Je speler springt alleen vanaf de grond." : "Je speler kan ook in de lucht springen. Is dat een regel van jouw game?"));
      if (!guard.floor) out.push(card("info", hint.message));
      if (guard.jump.gravity !== 350) out.push(el("p", { textContent: `Jouw wereld heeft zwaartekracht ${num(guard.jump.gravity)}. In het voorbeeld is dat 350.` }));
    } else if (state.exercise === "spring-hoger") {
      out.push(table);
      const changed = guard.jump.gravity !== 350;
      if (changed) out.push(card("info", "Je veranderde ook de zwaartekracht. Zo weet je niet welke wijziging het verschil maakt. Zet ze terug op 350."));
      else if (!guard.passed) out.push(card("bad", "Nog niet · " + hint.message));
      else if (Math.abs(guard.jump.peak - base.peak) < .05) out.push(card("info", "Beide sprongen zijn even hoog. Verander de snelheid in je code."));
      else if (guard.jump.launch === -180) out.push(card("", "Gelukt · Marcus springt met −180 hoger dan met −150."));
      else out.push(card("info", `Je testte snelheid ${num(guard.jump.launch)}. Test ook −180, zoals in de voorspelling.`));
    } else {
      out.push(el("h2", { textContent: "Testresultaten" }));
      const line = (ok, name, extra) => card(ok ? "" : "bad", ok ? `Gelukt · ${name}` : `Nog niet · ${extra}`);
      out.push(line(guard.floor, "A op de grond: Marcus springt", "A op de grond doet niets. Marcus moet springen."));
      out.push(line(guard.air, "A in de lucht: geen effect", `A in de lucht geeft een nieuwe sprong ${guard.inAir.map(k => when[k]).join(", ").replace(/, ([^,]*)$/, " en $1")}. A moet daar niets doen.`));
      out.push(line(guard.landing, "A na de landing: Marcus springt opnieuw", guard.landed ? "A na de landing doet niets. Marcus moet opnieuw springen." : "Marcus landt niet, dus een nieuwe sprong lukt niet."));
    }
    if (hint && state.ws === "oefening") { const b = lineButton(); if (b) out.push(b); }
    if (state.ws === "oefening" && guard.passed && r.source === source()) out.push(copyButton());
    return out;
  }
  function paintResults() { $("results").replaceChildren(...resultNodes()); }
  function compareExample() {
    $("log").textContent = "";
    animate([{ ...attempt(EXAMPLE, measure).value, label: "−150" }, { ...attempt(HIGHER, measure).value, label: "−180" }]);
  }

  /* ---------- Opdrachtpaneel ---------- */
  function answer(id, question, get, set) {
    return [el("label", { className: "field", htmlFor: id, textContent: question }), el("textarea", { id, className: "answer", value: get() || "", oninput: e => set(e.target.value) })];
  }
  function copyButton() { return el("button", { type: "button", className: "wide", textContent: "Bekijk kopie naar Mijn game", onclick: openCopy }); }

  function taskNodes() {
    if (state.ws === "voorbeeld") {
      const nodes = [el("p", { className: "step", textContent: "Springen · Voorspel" }), el("h1", { textContent: "Hoe hoog springt Marcus?" }),
        el("p", { textContent: "Speel eerst de sprong met verticale snelheid −150. Voorspel daarna wat −180 doet." })];
      if (state.prediction) {
        nodes.push(el("p", {}, el("strong", { textContent: "Jouw voorspelling: " }), PREDICTIONS[state.prediction] + "."));
        if (state.why) nodes.push(el("p", { textContent: `Jouw reden: ${state.why}` }));
        nodes.push(el("button", { type: "button", className: "primary wide", textContent: "Verder naar Oefening", onclick: () => switchTo("oefening", true) }));
        nodes.push(el("button", { type: "button", className: "wide", textContent: "Begin voorbeeld opnieuw", onclick: resetExample }));
        nodes.push(el("p", { textContent: "Opnieuw beginnen wist alleen je voorspelling. Je code in Oefening en Mijn game blijft staan." }));
        return nodes;
      }
      const error = el("p", { className: "error", id: "prediction-error" }); error.setAttribute("role", "alert");
      const form = el("form", { noValidate: true, onsubmit: event => {
        event.preventDefault();
        const picked = new FormData(form).get("prediction");
        if (!picked) { error.textContent = "Kies eerst wat er volgens jou verandert."; form.querySelector("input").focus(); return; }
        state.prediction = picked; paintTask(); paintResults(); compareExample(); setPane("testen");
        if (innerWidth < 1024) $("results").querySelector("button").focus({ preventScroll: true }); else $("opdracht").querySelector("button").focus();
        $("log").textContent = "Voorspelling genoteerd. Dit zijn beide sprongen.";
      } });
      const set = el("fieldset", {}, el("legend", { textContent: "Wat verandert er als je −150 vervangt door −180?" }),
        ...Object.entries(PREDICTIONS).map(([value, text]) => { const input = el("input", { type: "radio", name: "prediction", value }); input.setAttribute("aria-describedby", "prediction-error"); return el("label", { className: "choice" }, input, text); }));
      form.append(set, error, ...answer("why", "Waarom denk je dat? (mag je overslaan)", () => state.why, v => state.why = v), el("button", { type: "submit", className: "primary wide", textContent: "Leg voorspelling vast" }));
      return [...nodes, form];
    }
    if (state.ws === "oefening") {
      const id = state.exercise, ex = EXERCISES[id], ids = Object.keys(EXERCISES), shown = state.hints[id] || 0;
      const steps = el("div", { className: "steps" }, ...ids.map((k, i) => {
        const b = el("button", { type: "button", textContent: `${i + 1}. ${EXERCISES[k].name}`, onclick: () => { state.exercise = k; enter(); $("opdracht").querySelector("[aria-pressed=true]").focus(); } });
        b.setAttribute("aria-pressed", k === id); return b;
      }));
      steps.setAttribute("role", "group"); steps.setAttribute("aria-label", "Kies een oefening");
      const nodes = [el("p", { className: "step", textContent: `Springen · Oefening ${ids.indexOf(id) + 1} van ${ids.length}` }), steps, el("h1", { textContent: ex.name }), ...ex.text.map(t => el("p", { textContent: t }))];
      const list = el("ol", { className: "hints", hidden: !shown }, ...ex.hints.slice(0, shown).map(t => el("li", { textContent: t })));
      list.setAttribute("aria-live", "polite"); nodes.push(list);
      if (shown < ex.hints.length) nodes.push(el("button", { type: "button", id: "hint", className: "wide", textContent: `Toon hint ${shown + 1} van ${ex.hints.length}`, onclick: () => { state.hints[id] = shown + 1; paintTask(); ($("hint") || $("answer")).focus(); } }));
      nodes.push(...answer("answer", ex.question, () => state.answers[id], v => state.answers[id] = v),
        el("button", { type: "button", className: "wide", textContent: "Begin oefening opnieuw", onclick: () => { replaceDraft(id, ex.start); delete state.results[id]; enter(); $("log").textContent = "De startcode staat terug. Je vorige code kun je nog terugzetten."; $("restore").hidden || setPane("bouwen"); } }));
      return nodes;
    }
    return [el("p", { className: "step", textContent: "Springen · Ontwerp" }), el("h1", { textContent: "Kies jouw sprong" }),
      el("p", { textContent: "Dit is je eigen kladversie. Kies een snelheid en zwaartekracht die bij jouw wereld passen." }),
      el("label", { className: "field", htmlFor: "title", textContent: "Naam van je game" }),
      el("input", { id: "title", type: "text", maxLength: 80, autocomplete: "off", value: state.title, oninput: e => { state.title = e.target.value; paintTitle(); } }),
      ...answer("choice", "Waarom past deze sprong bij jouw wereld?", () => state.choice, v => state.choice = v),
      el("p", { textContent: "Wil je een sprong uit Oefening gebruiken? Test daar eerst je code. Als de sprong lukt, kun je een kopie bekijken voor je iets vervangt." })];
  }
  function paintTask() { $("opdracht").replaceChildren(...taskNodes()); }
  function paintTitle() { $("project").textContent = state.title.trim() || "Naamloze game"; }
  function resetExample() { state.prediction = null; state.why = ""; scene = null; halt(); draw(); $("log").textContent = ""; paintTask(); paintResults(); $("opdracht").querySelector("input").focus(); }

  /* ---------- Kopiëren met voorbeeld en bevestiging ---------- */
  let proposal = null;
  function lines(target, text, other) {
    const a = text.split("\n"), b = other.split("\n");
    let head = 0, tail = 0;
    while (head < a.length && head < b.length && a[head] === b[head]) head++;
    while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++;
    target.replaceChildren(...a.map((line, i) => {
      const changed = i >= head && i < a.length - tail;
      return el("span", { className: changed ? "changed" : "", textContent: (changed ? "› " : "  ") + (line || " ") });
    }));
  }
  function openCopy() {
    const mine = state.drafts["mijn-game"], result = proposeCopy(state.drafts[state.exercise], mine);
    if (!result.ok) return showError(result);
    proposal = result.text;
    $("copy-text").textContent = `Uit oefening “${EXERCISES[state.exercise].name}”. ` + (proposal === mine ? "Deze code staat al in Mijn game. Er verandert niets."
      : result.part ? "Alleen het deel game.onPress wordt vervangen. Je andere regels en je oefening blijven staan." : "De volledige code van Mijn game wordt vervangen. Je oefening blijft staan.") + " Het teken › toont een gewijzigde regel.";
    lines($("before"), mine, proposal); lines($("after"), proposal, mine);
    $("confirm").disabled = proposal === mine;
    $("copy").showModal();
  }
  $("cancel").onclick = () => $("copy").close();
  $("confirm").onclick = () => {
    replaceDraft("mijn-game", proposal); $("copy").close(); switchTo("mijn-game"); setPane("bouwen"); code.focus();
    $("log").textContent = "Sprong gekopieerd. Je vorige code kun je nog terugzetten.";
  };
  $("restore").onclick = () => { const id = key(); state.drafts[id] = state.undo[id].before; delete state.undo[id]; enter(); $("log").textContent = "Je vorige code staat terug."; code.focus(); };

  /* ---------- Navigatie ---------- */
  function setPane(name) {
    document.body.dataset.pane = name;
    document.querySelectorAll(".panes button").forEach(b => b.setAttribute("aria-pressed", b.dataset.pane === name));
    paintLines($("mark").hidden ? null : 1 + Math.round((parseFloat($("mark").style.top) - 12) / 24));
  }
  function enter() {
    halt(); scene = null; $("log").textContent = "";
    document.querySelectorAll("[role=tab]").forEach(t => { const on = t.dataset.ws === state.ws; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; if (on) $("werkblad").setAttribute("aria-labelledby", t.id); });
    const example = state.ws === "voorbeeld";
    code.value = source(); code.readOnly = example; $("editor").classList.toggle("readonly", example);
    $("file").textContent = example ? "voorbeeld.js · alleen lezen" : state.ws === "oefening" ? `${state.exercise}.js` : "game.js";
    $("check").hidden = example; $("check").textContent = state.ws === "oefening" ? EXERCISES[state.exercise].action : "Meet mijn sprong";
    clearNote(); paintRestore(); paintTask(); paintResults(); draw();
    $("opdracht").scrollTop = $("testen").scrollTop = 0;
  }
  function switchTo(ws, focus) { state.ws = ws; enter(); setPane("opdracht"); if (focus) $("tab-" + ws).focus(); }

  $("tabs").addEventListener("click", e => { const t = e.target.closest("[role=tab]"); if (t && t.dataset.ws !== state.ws) switchTo(t.dataset.ws); });
  $("tabs").addEventListener("keydown", e => {
    const tabs = [...document.querySelectorAll("[role=tab]")], at = tabs.findIndex(t => t.dataset.ws === state.ws);
    const to = { ArrowRight: (at + 1) % 3, ArrowLeft: (at + 2) % 3, Home: 0, End: 2 }[e.key];
    if (to !== undefined) { e.preventDefault(); switchTo(tabs[to].dataset.ws, true); }
  });
  document.querySelector(".panes").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setPane(b.dataset.pane); });
  $("toggle-task").onclick = e => { const off = document.body.classList.toggle("no-task"); e.target.textContent = off ? "Toon opdracht" : "Verberg opdracht"; e.target.setAttribute("aria-expanded", !off); paintLines(null); };
  addEventListener("resize", () => { if (innerWidth < 1024 && document.body.classList.contains("no-task")) $("toggle-task").click(); setPane(document.body.dataset.pane); });
  code.addEventListener("input", edited);
  $("editor").addEventListener("pointerdown", e => { if (e.target === $("editor") || e.target.className === "page") { e.preventDefault(); code.focus(); } });
  $("check").onclick = check; $("play").onclick = play; $("stop").onclick = stop; $("a").onclick = press;
  $("stage").addEventListener("pointerdown", () => { if (game) press(); });
  // De lettertoets werkt alleen binnen het testdeel, zodat typen in de editor nooit een sprong start.
  $("testen").addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape" && game) { e.preventDefault(); stop(); }
    else if (e.key.toLowerCase() === "a" && game && !e.repeat) { e.preventDefault(); press(); }
  });
  // Speel niet verder in een verborgen tabblad.
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });

  enter(); setPane("opdracht");
})();
