/* Vertrouwde sprongsimulatie. Eenheden: beeldpunten (px) en seconden, vaste stap van 1/60 s.
   y = 0 is de vloer en een negatieve y ligt erboven, zoals op een scherm. */
(function (root) {
  "use strict";
  const { read, CodeError } = root.JumpParser;
  const DT = 1 / 60, LIMIT = 600, RETURN = {};

  function create(program) {
    const game = { y: 0, vy: 0, gravity: 350 };
    const handlers = [];
    const top = { values: new Map(), parent: null };
    const onGround = () => game.y >= 0 && game.vy >= 0;
    const holder = (scope, name) => { while (!scope.values.has(name)) scope = scope.parent; return scope.values; };
    const number = (value, node, label) => {
      if (typeof value !== "number") throw new CodeError(node.line, `${label} heeft een getal nodig.`);
      if (!Number.isFinite(value) || Math.abs(value) > 1e5) throw new CodeError(node.line, `${label} krijgt een getal dat niet bruikbaar is. Kies een kleiner getal en deel niet door nul.`);
      return value;
    };
    function evaluate(node, scope) {
      switch (node.type) {
        case "value": return node.value;
        case "variable": return holder(scope, node.name).get(node.name);
        case "property": return game[node.name];
        case "onGround": return onGround();
        case "unary": { const v = evaluate(node.value, scope); return node.op === "!" ? !v : node.op === "-" ? -v : +v; }
      }
      const left = evaluate(node.left, scope);
      if (node.op === "&&") return left && evaluate(node.right, scope);
      if (node.op === "||") return left || evaluate(node.right, scope);
      const right = evaluate(node.right, scope);
      switch (node.op) {
        case "===": return left === right; case "!==": return left !== right;
        case "==": return left == right; case "!=": return left != right;
        case "<": return left < right; case ">": return left > right;
        case "<=": return left <= right; case ">=": return left >= right;
        case "+": return left + right; case "-": return left - right;
        case "*": return left * right; default: return left / right;
      }
    }
    function run(list, parent) {
      const scope = parent === null ? top : { values: new Map(), parent };
      for (const node of list) {
        if (node.type === "assign") game[node.target] = number(evaluate(node.value, scope), node, "player." + node.target);
        else if (node.type === "declare") scope.values.set(node.name, evaluate(node.value, scope));
        else if (node.type === "set") holder(scope, node.name).set(node.name, evaluate(node.value, scope));
        else if (node.type === "onPress") handlers.push(node.body);
        else if (node.type === "return") return RETURN;
        else if (node.type === "if" && run(evaluate(node.test, scope) ? node.yes : node.no, scope) === RETURN) return RETURN;
      }
    }
    run(program, null);
    return Object.assign(game, {
      onGround,
      press() { for (const handler of handlers) run(handler, top); },
      step() {
        if (game.y >= 0 && game.vy >= 0 && game.gravity >= 0) { game.y = 0; game.vy = 0; return; }
        game.y += game.vy * DT + game.gravity * DT * DT / 2;
        game.vy += game.gravity * DT;
        if (game.y >= 0 && game.vy >= 0) { game.y = 0; game.vy = 0; }
      }
    });
  }

  function flight(game) {
    const path = [-game.y || 0];
    for (let i = 0; i < LIMIT; i++) {
      game.step(); path.push(-game.y || 0);
      if (game.onGround() && game.gravity >= 0) return { path, landed: true };
    }
    return { path, landed: false };
  }

  function measure(program) {
    const game = create(program);
    game.press();
    const launch = game.vy, gravity = game.gravity;
    const { path, landed } = flight(game);
    return { launch, gravity, landed, path, peak: Math.max(...path) };
  }

  const AIR = [["rising", -20, -80], ["top", -30, 0], ["falling", -20, 60]];

  function checkGuard(program) {
    const jump = measure(program), floor = jump.peak > 0.5;
    const same = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-9);
    // Vergelijk telkens dezelfde vlucht met en zonder een tweede druk op A.
    const airborne = (y, vy, again) => {
      const game = create(program);
      game.press(); game.y = y; game.vy = vy;
      if (again) game.press();
      return flight(game).path;
    };
    const inAir = AIR.filter(([, y, vy]) => !same(airborne(y, vy, false), airborne(y, vy, true))).map(([name]) => name);
    const game = create(program);
    game.press();
    if (!floor) { game.y = -20; game.vy = 0; }
    const landed = flight(game).landed;
    if (landed) game.press();
    const landing = landed && flight(game).path.some(h => h > 0.5);
    return { floor, inAir, air: inAir.length === 0, landed, landing, jump, passed: floor && inAir.length === 0 && landing };
  }

  // Zoek de regel die bij het gedrag hoort. De tests bepalen het oordeel, nooit de tekst van de code.
  function explain(program, result) {
    if (result.passed) return null;
    const handlers = program.filter(n => n.type === "onPress");
    if (!handlers.length) return { line: null, message: 'Je code luistert nog niet naar knop A. Gebruik game.onPress("A", () => { … });' };
    let test = null, assign = null;
    const visit = list => { for (const n of list) {
      if (n.type === "if") { test ||= n; visit(n.yes); visit(n.no); }
      if (n.type === "assign" && n.target === "vy") assign ||= n;
    } };
    handlers.forEach(h => visit(h.body));
    const { floor, inAir } = result;
    if (!assign) return { line: handlers[0].line, message: "Knop A verandert de snelheid nog niet. Geef player.vy een negatieve waarde." };
    if (result.jump.launch > 0) return { line: assign.line, message: "Een positieve snelheid wijst naar beneden. Welke snelheid wijst naar boven?" };
    if (floor && !result.landed) return { line: null, message: `Met zwaartekracht ${String(result.jump.gravity).replace("-", "−")} landt je speler niet op tijd. Kies een groter positief getal voor player.gravity.` };
    const line = test ? test.line : assign.line;
    if (!floor && inAir.length) return { line, message: "Deze voorwaarde staat omgekeerd. Nu kan je speler alleen springen als die niet op de grond staat. Wanneer moet ze waar zijn?" };
    if (!floor) return { line, message: test ? "Vanaf de grond gebeurt er niets. Wanneer is deze voorwaarde waar?" : "De sprong begint niet. Kijk naar de waarde van player.vy." };
    if (inAir.length === 3) return { line, message: test ? "Deze voorwaarde houdt een tweede sprong in de lucht niet tegen. Wat moet je eerst controleren?" : "Deze regel werkt bij elke druk op A, ook in de lucht. Wat moet je eerst controleren?" };
    if (inAir.length === 1 && inAir[0] === "top") return { line, message: "Bovenaan de sprong is de snelheid heel even 0. Dan kan je speler opnieuw springen. Controleer of die op de grond staat." };
    if (inAir.length) {
      const when = { rising: "tijdens het stijgen", top: "bovenaan de sprong", falling: "tijdens het dalen" };
      return { line, message: `Deze voorwaarde laat ook een sprong toe ${inAir.map(k => when[k]).join(" en ")}. Welk deel zorgt daarvoor?` };
    }
    return { line, message: "Na de landing lukt een nieuwe sprong nog niet. Wat is er veranderd sinds de eerste sprong?" };
  }

  // Alles wat van leerlingcode komt, loopt via deze functie: leesfouten en rekenfouten krijgen dezelfde vorm.
  function attempt(source, work) {
    const result = read(source);
    if (!result.ok) return result;
    try { return { ok: true, program: result.program, value: work(result.program) }; }
    catch (error) {
      if (!(error instanceof CodeError)) throw error;
      return { ok: false, line: error.line, message: error.message };
    }
  }

  // Neem alleen het A-knopdeel over als dat veilig kan. Anders toont het voorstel de volledige oefening.
  function proposeCopy(from, to) {
    const a = read(from), b = read(to);
    if (!a.ok) return a;
    const mine = b.ok ? b.program.filter(n => n.type === "onPress") : [], theirs = a.program.filter(n => n.type === "onPress");
    if (theirs.length === 1 && mine.length === 1) {
      const text = to.slice(0, mine[0].start) + from.slice(theirs[0].start, theirs[0].end) + to.slice(mine[0].end);
      if (attempt(text, create).ok) return { ok: true, part: true, text };
    }
    return { ok: true, part: false, text: from };
  }

  root.JumpSim = { DT, create, measure, checkGuard, explain, attempt, proposeCopy };
})(globalThis);
