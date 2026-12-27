/* Zet foutmeldingen van de browser om naar gewoon Nederlands. */
(function (root) {
  "use strict";
  const BROWSER = new Set("document window alert prompt confirm localStorage sessionStorage indexedDB fetch location navigator history XMLHttpRequest WebSocket Worker importScripts postMessage requestAnimationFrame Audio AudioContext Image".split(" "));
  function explain(raw, preview) {
    const text = String(raw).replace(/^Uncaught\s+/, "").replace(/^(\w*Error):\s*/, "").replace(/^Failed to execute 'importScripts' on 'WorkerGlobalScope':\s*/, "").slice(0, 200); let m;
    if (/^Script error/.test(text)) return "In game.js staat een fout, maar de browser toont hier niet waar. Voer je code uit in de Studio. Daar zie je de regel.";
    if ((m = /^(\S+) is not defined/.exec(text))) return preview && BROWSER.has(m[1]) ? `${m[1]} werkt niet in dit voorbeeldvenster. In je losse webversie werkt het wel.` : `${m[1]} bestaat niet. Kijk of je de naam juist schreef.`;
    if ((m = /^(\S+) is not a function/.exec(text))) return `${m[1]} is geen opdracht die je kunt oproepen. Kijk of je de naam juist schreef.`;
    if (/^Assignment to constant/.test(text)) return "Een const kan niet veranderen. Gebruik let als de waarde moet veranderen.";
    if ((m = /^Identifier '(.+)' has already been declared/.exec(text))) return `De naam ${m[1]} bestaat al. Kies een andere naam.`;
    if (/^missing \) after/.test(text)) return "Er ontbreekt een haakje ).";
    if (/^Unexpected end of input/.test(text)) return "De code stopt te vroeg. Zoek een haakje of accolade die niet gesloten is.";
    if ((m = /^Unexpected token '(.+)'/.exec(text))) return `Het teken ${m[1]} staat hier niet goed. Kijk ook naar de regel erboven.`;
    if (/^Invalid or unexpected token/.test(text)) return "Hier staat een teken dat JavaScript niet begrijpt. Controleer de aanhalingstekens.";
    if (/^Maximum call stack/.test(text)) return "Een functie roept zichzelf steeds opnieuw op.";
    if ((m = /^Cannot (?:read|set) properties of (undefined|null)/.exec(text))) return `Je gebruikt iets dat nog geen waarde heeft (${m[1]}).`;
    if (/^Er staan al \d+ voorwerpen/.test(text)) return text;
    return `De browser meldt: ${text}`;
  }
  // Zoekt de regel met een lus, maar enkel als er precies één is. Tekst en commentaar tellen niet mee.
  function loopLine(source) {
    const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`/g, t => t.replace(/[^\n]/g, " "));
    const at = [...code.matchAll(/\b(?:while|for)\b/g)].map(x => code.slice(0, x.index).split("\n").length); return at.length === 1 ? at[0] : null;
  }
  root.GikMessages = { explain, loopLine, STUCK: "Je code blijft bezig en is gestopt. Zoek een lus die nooit eindigt. Je code is niet gewijzigd." };
})(globalThis);
