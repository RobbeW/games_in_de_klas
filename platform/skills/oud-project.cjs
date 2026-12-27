// Voor browsertests: "Nieuw project starten" geeft een project zoals van vóór de vaardigheden (maangame, twee oefeningen, vrije code).
// Zo blijven de oudere proeven gelden en is meteen getest dat bestaand leerlingenwerk blijft openen.
module.exports = () => addEventListener("DOMContentLoaded", () => {
  const S = globalThis.GikSkills; if (!S) return; const L = globalThis.GikLessons, E = L.EXERCISES, draft = id => "// mijn versie\n" + globalThis.GikSkillLogic.fill(E[id].template, id === "spring-hoger" ? ["-150"] : ["!player.onGround()"]);
  S.fresh = () => globalThis.GikProject.create({ room: globalThis.GikExampleRoom, code: L.STARTER, exercises: { "spring-hoger": draft("spring-hoger"), "herstel-sprong": draft("herstel-sprong") } });
});
