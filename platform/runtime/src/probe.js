/* Meet een sprong met echte code. `track` draait naast de code van de leerling, `jump` beoordeelt enkel gemeten banen. */
(function (root) {
  "use strict";
  const art = Array(14).fill("1".repeat(10)), floor = Array(8).fill("6".repeat(8));
  const room = row => ({ format: "gik-room", version: 1, id: "proefkamer", title: "Proefkamer", texts: { intro: "", win: "", lose: "" }, screen: { width: 160, height: 120 }, tileSize: 8,
    palette: Array(16).fill("#160033"), background: 1, tiles: { g: { id: "vloer", solid: true, art: floor } }, map: [...Array(13).fill(".".repeat(20)), "g".repeat(20), "g".repeat(20)],
    sprites: { held: art, doel: art }, player: { id: "held", sprite: "held", col: 4, row, speed: 60, gravity: 350 }, actors: [{ id: "doel", kind: "goal", sprite: "doel", col: 18, row: 12 }], win: { type: "reach-goal", pickups: 0 } });
  const FLOOR = room(12), AIR = room(4), STEPS = 600;
  function track(engine, start, { air, presses }) {
    const game = engine.create(air ? AIR : FLOOR, start, { quiet: true }), base = 104, path = [];
    for (let i = 0; i < STEPS; i++) { if (presses.includes(i)) { game.button("a", true); game.button("a", false); } game.step(); path.push(Math.round((base - game.hero.y - game.hero.h) * 100) / 100); }
    return path;
  }
  async function jump(run) {
    const same = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < .02);
    const once = await run({ air: false, presses: [0] }), peak = Math.max(...once), top = once.indexOf(peak), result = { peak, floor: peak > .5, inAir: [], landed: false, landing: false, upside: false };
    if (!result.floor) { const fall = await run({ air: true, presses: [] }), push = await run({ air: true, presses: [12] }); result.upside = !same(fall, push); return result; }
    const down = once.findIndex((v, i) => i > top && v <= 0); result.landed = down > 0;
    const last = down > 0 ? down : STEPS - 1;
    for (const [name, at] of [["rising", Math.max(1, Math.floor(top / 2))], ["top", top], ["falling", Math.floor((top + last) / 2)]]) if (!same(once, await run({ air: false, presses: [0, at] }))) result.inAir.push(name);
    if (result.landed) result.landing = Math.max(...(await run({ air: false, presses: [0, down + 5] })).slice(down + 5)) > .5;
    return result;
  }
  root.GikProbe = { track, jump, FLOOR, STEPS };
})(globalThis);
