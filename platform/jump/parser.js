/* Beperkte JavaScript-lezer voor de sprongoefening. Leest tekst en maakt een boom met regelnummers.
   Voert nooit code uit: geen eval, geen Function, geen script-tags. Alles buiten de lijst geeft een uitleg. */
(function (root) {
  "use strict";
  const MAX_SOURCE = 4000, MAX_DEPTH = 40;
  const KEYWORDS = new Set(["if", "else", "return", "const", "let", "function", "true", "false"]);
  const UNSUPPORTED = new Set(["while", "for", "do", "switch", "class", "import", "export", "new", "var", "try", "throw",
    "async", "await", "this", "typeof", "delete", "null", "undefined", "break", "continue", "yield"]);

  class CodeError extends Error {
    constructor(line, message) { super(message); this.line = line; }
  }

  function tokenize(source) {
    if (source.length > MAX_SOURCE) throw new CodeError(1, "Je code is te lang voor deze oefening. Hou het bij één sprong.");
    const tokens = [];
    let i = 0, line = 1, newline = false;
    const push = (type, value, start) => { tokens.push({ type, value, line, start, end: i, newline }); newline = false; };
    while (i < source.length) {
      const c = source[i];
      if (c === "\n") { line++; i++; newline = true; continue; }
      if (/\s/.test(c)) { i++; continue; }
      if (source.startsWith("//", i)) { while (i < source.length && source[i] !== "\n") i++; continue; }
      if (source.startsWith("/*", i)) {
        const end = source.indexOf("*/", i + 2);
        if (end < 0) throw new CodeError(line, "Deze commentaar stopt nergens. Sluit af met */.");
        for (; i < end + 2; i++) if (source[i] === "\n") { line++; newline = true; }
        continue;
      }
      const start = i;
      const number = /^(?:\d+(?:\.\d+)?|\.\d+)/.exec(source.slice(i, i + 40));
      if (number) {
        i += number[0].length;
        if (/[\w$.,]/.test(source[i] || "") && !(source[i] === "," && !/\d/.test(source[i + 1] || "")))
          throw new CodeError(line, "Dit getal kan JavaScript niet lezen. Gebruik cijfers en eventueel één punt, zoals -150 of 0.5.");
        push("number", Number(number[0]), start); continue;
      }
      const word = /^[A-Za-z_$][\w$]*/.exec(source.slice(i, i + 200));
      if (word) { i += word[0].length; push(KEYWORDS.has(word[0]) ? "keyword" : "name", word[0], start); continue; }
      if (c === '"' || c === "'") {
        const end = source.indexOf(c, i + 1), stop = source.indexOf("\n", i);
        if (end < 0 || (stop >= 0 && stop < end)) throw new CodeError(line, "Deze tekst mist een aanhalingsteken aan het einde.");
        i = end + 1; push("string", source.slice(start + 1, end), start); continue;
      }
      if (/[−–—]/.test(c)) throw new CodeError(line, "Dit is een lang streepje. Typ een gewoon minteken: -");
      if (/[“”„‘’]/.test(c)) throw new CodeError(line, 'Dit zijn gekrulde aanhalingstekens. Typ rechte aanhalingstekens: "A"');
      const op = ["===", "!==", "=>", "==", "!=", "<=", ">=", "&&", "||", "+=", "-=", "*=", "/=", "++", "--",
        "(", ")", "{", "}", ";", ",", ".", "=", "<", ">", "!", "+", "-", "*", "/"].find(o => source.startsWith(o, i));
      if (!op) throw new CodeError(line, `Het teken ${c} werkt niet in deze oefening. Je code blijft staan.`);
      i += op.length; push("op", op, start);
    }
    push("end", "", i);
    return tokens;
  }

  function parse(source) {
    const tokens = tokenize(source);
    let at = 0, depth = 0, inHandler = false, previous = null;
    let scope = { names: new Map(), parent: null };
    const peek = () => tokens[at];
    const is = value => (peek().type === "op" || peek().type === "keyword") && peek().value === value;
    const next = () => (previous = tokens[at++]);
    const eat = value => is(value) && !!next();
    const shown = t => t.type === "end" ? "het einde van je code" : t.type === "string" ? `"${t.value}"` : String(t.value);
    const fail = (message, token = peek()) => { throw new CodeError(token.type === "end" && previous ? previous.line : token.line, message); };
    // Een ontbrekend teken hoort bij de regel waar je het vergat, niet bij de regel erna.
    const expect = (value, message) => {
      if (!eat(value)) fail(message || `Hier ontbreekt ${value} vóór ${shown(peek())}.`, peek().newline && previous ? previous : peek());
    };
    const deeper = fn => {
      if (++depth > MAX_DEPTH) fail("Er zitten te veel haakjes in elkaar. Maak je code eenvoudiger.");
      const result = fn(); depth--; return result;
    };
    const lookup = name => { for (let s = scope; s; s = s.parent) if (s.names.has(name)) return s.names.get(name); return null; };
    const scoped = fn => { scope = { names: new Map(), parent: scope }; const result = fn(); scope = scope.parent; return result; };
    const semicolon = () => {
      if (eat(";") || is("}") || peek().type === "end" || peek().newline) return;
      if (["+=", "-=", "*=", "/=", "++", "--"].includes(peek().value)) fail(`${peek().value} kent deze oefening nog niet. Schrijf de waarde voluit met =. Je code blijft staan.`);
      fail(`Hier verwacht JavaScript een puntkomma, maar er staat ${shown(peek())}.`);
    };
    const unknownName = token => {
      const lower = token.value.toLowerCase();
      if (lower === "player" || lower === "game") fail(`Schrijf ${lower} met een kleine letter. JavaScript ziet verschil tussen hoofdletters en kleine letters.`, token);
      if (UNSUPPORTED.has(token.value)) fail(`${token.value} kent deze oefening nog niet. Je code blijft staan. Gebruik if, player.vy en player.onGround().`, token);
      fail(`${token.value} is hier niet bekend. Controleer de spelling of maak eerst een variabele met const.`, token);
    };
    const playerMember = () => {
      next(); expect(".", "Na player hoort een punt, zoals in player.vy.");
      const member = next();
      if (["vy", "gravity"].includes(member.value)) return { type: "property", name: member.value, line: member.line };
      if (member.value === "onGround") {
        expect("(", "onGround is een vraag aan het spel. Schrijf er haakjes achter: player.onGround()");
        expect(")", "Tussen de haakjes van player.onGround() hoort niets.");
        return { type: "onGround", line: member.line };
      }
      const close = ["vy", "gravity", "onGround"].find(n => n.toLowerCase() === String(member.value).toLowerCase());
      if (close) fail(`Bedoel je player.${close}? Let op de hoofdletters.`, member);
      fail(`player.${shown(member)} kent deze oefening nog niet. Je kunt player.vy, player.gravity en player.onGround() gebruiken.`, member);
    };

    function primary() {
      const token = peek();
      if (token.type === "number") { next(); return { type: "value", value: token.value, line: token.line }; }
      if (eat("true")) return { type: "value", value: true, line: token.line };
      if (eat("false")) return { type: "value", value: false, line: token.line };
      if (eat("(")) { const e = expression(); expect(")", "Hier ontbreekt een haakje )."); return e; }
      if (token.type === "name" && token.value === "player") return playerMember();
      if (token.type === "name") {
        if (!lookup(token.value)) unknownName(token);
        next(); return { type: "variable", name: token.value, line: token.line };
      }
      return fail(token.value === "=" ? "Eén = geeft een waarde. Vergelijk met ===." : `Hier verwacht JavaScript een waarde, maar er staat ${shown(token)}.`);
    }
    const unary = () => {
      const token = peek();
      if (is("!") || is("-") || is("+")) { next(); return { type: "unary", op: token.value, value: deeper(unary), line: token.line }; }
      return primary();
    };
    const level = (ops, lower) => () => {
      let left = lower();
      while (peek().type === "op" && ops.includes(peek().value)) {
        const token = next(); left = { type: "binary", op: token.value, left, right: lower(), line: token.line };
      }
      return left;
    };
    const logic = level(["||"], level(["&&"], level(["===", "!==", "==", "!="], level(["<", ">", "<=", ">="], level(["+", "-"], level(["*", "/"], unary))))));
    const expression = () => deeper(logic);

    const body = () => scoped(() => {
      expect("{", "Hier ontbreekt een accolade {.");
      const list = [];
      while (!is("}")) {
        if (peek().type === "end") fail("Er ontbreekt een accolade } om een blok te sluiten.");
        list.push(statement());
      }
      next(); return list;
    });
    const branch = () => is("{") ? body() : [statement()];

    function statement() { return deeper(readStatement); }
    function readStatement() {
      const token = peek();
      if (eat(";")) return { type: "empty", line: token.line };
      if (eat("if")) {
        expect("(", "Na if hoort een voorwaarde tussen haakjes.");
        const test = expression();
        if (is("=")) fail("Eén = geeft een waarde. Vergelijk met ===.");
        expect(")", "Sluit de voorwaarde af met een haakje ).");
        if (is(";")) fail("Zet geen puntkomma na de voorwaarde. Anders hoort het blok niet meer bij if.");
        const yes = branch();
        return { type: "if", test, yes, no: eat("else") ? branch() : [], line: token.line };
      }
      if (eat("return")) {
        if (!inHandler) fail("return werkt alleen binnen game.onPress.", token);
        if (!is(";") && !is("}") && !peek().newline) fail("Gebruik hier alleen return; zonder waarde.");
        semicolon(); return { type: "return", line: token.line };
      }
      if (is("const") || is("let")) {
        next(); const name = peek();
        if (name.type !== "name" || UNSUPPORTED.has(name.value)) fail("Kies een naam voor je variabele.");
        if (name.value === "player" || name.value === "game") fail(`${name.value} hoort bij het spel. Kies een andere naam.`);
        if (scope.names.has(name.value)) fail(`${name.value} bestaat al. Kies een andere naam.`);
        next(); expect("=", "Geef je variabele meteen een waarde met =.");
        const value = expression(); semicolon();
        scope.names.set(name.value, { kind: token.value });
        return { type: "declare", name: name.value, value, line: token.line };
      }
      if (token.type === "name" && token.value === "player") {
        const target = playerMember();
        if (target.type === "onGround") fail("player.onGround() stelt alleen een vraag. Gebruik het in een if.", token);
        if (is("==") || is("===")) fail("Met == vergelijk je. Gebruik één = om een waarde te geven.");
        if (!is("=")) { semicolon(); fail(`Geef player.${target.name} een waarde met =.`, token); }
        next(); const value = expression(); semicolon();
        return { type: "assign", target: target.name, value, line: token.line };
      }
      if (token.type === "name" && token.value === "game") {
        next(); expect(".", "Na game hoort een punt, zoals in game.onPress.");
        const member = next();
        if (member.value !== "onPress") fail(String(member.value).toLowerCase() === "onpress" ? "Bedoel je game.onPress? Let op de hoofdletter P." : `game.${shown(member)} kent deze oefening nog niet. Gebruik game.onPress.`, member);
        if (inHandler) fail("Zet game.onPress niet binnen een andere game.onPress.", member);
        expect("(", "Na game.onPress hoort een haakje (.");
        const button = next();
        if (button.type !== "string") fail('Zet de knop tussen aanhalingstekens: "A".', button);
        if (button.value !== "A") fail('Deze oefening luistert alleen naar knop "A".', button);
        expect(",", 'Na "A" hoort een komma.');
        if (eat("function")) { expect("("); expect(")"); }
        else { expect("(", "Schrijf hier () => { om te zeggen wat er moet gebeuren."); expect(")"); expect("=>", "Na () hoort een pijl: =>"); }
        inHandler = true; const handler = body(); inHandler = false;
        expect(")", "Sluit game.onPress af met });"); 
        const end = previous.end; const closed = is(";") && !peek().newline; semicolon();
        return { type: "onPress", body: handler, line: token.line, start: token.start, end: closed ? previous.end : end };
      }
      if (token.type === "name") {
        const variable = lookup(token.value);
        if (!variable) unknownName(token);
        next();
        if (!is("=")) { semicolon(); fail(`Geef ${token.value} een waarde met =.`, token); }
        if (variable.kind === "const") fail(`${token.value} is een const en verandert niet. Gebruik let als de waarde mag wijzigen.`, token);
        next(); const value = expression(); semicolon();
        return { type: "set", name: token.value, value, line: token.line };
      }
      if (is("function")) fail("Eigen functies komen later. Zet je code in game.onPress. Je code blijft staan.");
      if (is("}")) fail("Hier staat een accolade } te veel.");
      return fail(`${shown(token)} kan hier niet staan. Controleer deze regel.`);
    }

    const program = [];
    while (peek().type !== "end") program.push(statement());
    return program;
  }

  function read(source) {
    try { return { ok: true, program: parse(source) }; }
    catch (error) {
      if (!(error instanceof CodeError)) throw error;
      return { ok: false, line: error.line, message: error.message };
    }
  }

  root.JumpParser = { read, CodeError };
})(globalThis);
