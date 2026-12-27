/* Draait in de worker, vóór de code van de leerling. Haalt eerst alles weg behalve gewone JavaScript. */
(() => {
  "use strict";
  const engine = globalThis.GikEngine, probe = globalThis.GikProbe, send = self.postMessage.bind(self), load = self.importScripts.bind(self), listen = self.addEventListener.bind(self);
  const keep = new Set(("Object Function Array Number parseFloat parseInt Infinity NaN undefined Boolean String Symbol Date Promise RegExp Error AggregateError EvalError RangeError ReferenceError SyntaxError TypeError URIError JSON Math Intl ArrayBuffer Uint8Array Int8Array Uint16Array Int16Array Uint32Array Int32Array Float32Array Float64Array Uint8ClampedArray BigUint64Array BigInt64Array DataView Map BigInt Set WeakMap WeakSet WeakRef FinalizationRegistry Proxy Reflect Iterator decodeURI decodeURIComponent encodeURI encodeURIComponent escape unescape eval isFinite isNaN globalThis self console setTimeout clearTimeout setInterval clearInterval structuredClone queueMicrotask constructor").split(" "));
  for (let o = self; o && o !== Object.prototype; o = Object.getPrototypeOf(o)) for (const k of Reflect.ownKeys(o)) if (typeof k === "string" && !keep.has(k)) try { delete o[k]; } catch { /* de CSP van het kader blijft gelden */ }
  let game = null, seen = 0, start = null;
  const frame = () => { const events = game.events.slice(seen).slice(-20).map(e => e.type === "sound" ? "sound-" + e.id : e.type); seen = game.events.length; return { x: game.hero.x, y: game.hero.y, pickups: game.pickups, score: game.score, lives: game.lives, result: game.result, events, ...game.look() }; };
  listen("message", ({ data }) => {
    if (data.type === "load") { load(data.url); start = globalThis.gikStart; delete globalThis.gikStart; if (data.room) { game = engine.create(data.room, start); seen = 0; send(frame()); } else send({}); }
    else if (data.type === "step") { for (const [name, down] of data.buttons) game.button(name, down); for (let i = 0; i < data.n; i++) game.step(); send(frame()); }
    else if (data.type === "track") send({ path: probe.track(engine, start, data.run) });
  });
  send({ hello: true });
})();
