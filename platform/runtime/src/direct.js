/* Aansturing in de losse webversies. De code van de maker draait hier rechtstreeks in de eigen pagina. */
(function (root) {
  "use strict";
  let code = null, view = null, early = null;
  const fail = problem => { if (view) view.fail(problem); else early ||= problem; };
  addEventListener("error", e => { if (e instanceof ErrorEvent) fail({ kind: "error", line: e.lineno || null, text: root.GikMessages.explain(e.message, false) }); });
  // Vanaf schijf verbergt de browser de regel bij fouten in game.js. De fout zelf vertelt het wel.
  const guard = work => { try { return work(); } catch (e) { const at = /game\.js:(\d+)/.exec(e?.stack || ""); if (!at) throw e; fail({ kind: "error", line: Number(at[1]), text: root.GikMessages.explain(e.message, false) }); } };
  const gik = root.gik = { room: null, start(fn) { code = fn; } };
  document.addEventListener("DOMContentLoaded", () => {
    const room = gik.room; let game = null, seen = 0;
    const frame = () => { const events = game.events.slice(seen).map(e => e.type === "sound" ? "sound-" + e.id : e.type); seen = game.events.length; return { x: game.hero.x, y: game.hero.y, pickups: game.pickups, score: game.score, lives: game.lives, result: game.result, events, ...game.look() }; };
    view = root.GikView.mount({ room, driver: { start: done => guard(() => { game = root.GikEngine.create(room, code); seen = 0; done(frame()); }), step: (n, buttons, done) => guard(() => { for (const [b, down] of buttons) game.button(b, down); for (let i = 0; i < n; i++) game.step(); done(frame()); }), stop() {} } });
    if (gik.load) gik.load();
    if (early) view.fail(early); else if (!code) view.fail({ kind: "error", line: null, text: "game.js ontbreekt of werkt niet. Pak de hele map uit en open index.html opnieuw." }); else view.ready();
  });
})(globalThis);
