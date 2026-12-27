/* Eigen versie en voorstel naast elkaar. Beide staan als bewaarde versie in het project en blijven dus speelbaar.
   De eerste eigen versie (kind: original) wordt nooit vervangen. Antwoorden zijn privé en staan in reflections. */
(function (root) {
  "use strict";
  const K = { basis: "voorstel-basis", offer: "voorstel-versie", choice: "voorstel-besluit", difference: "voorstel-verschil", reason: "voorstel-keuze" }, NOTES = [K.basis, K.offer, K.choice], P = () => root.GikProject;
  const at = (p, id) => p.history.find(h => h.id === id) || null, same = (p, h) => JSON.stringify([p.code, p.refs]) === JSON.stringify([h.code, h.refs]);
  const room = p => p.history.length <= P().LIMIT.items - 5;
  function start(p, name, source, now) {
    if (!room(p)) return false; const known = p.history.find(h => same(p, h)), n = p.history.filter(h => /^Voorstel \d/.test(h.name)).length + 1;
    const basis = P().snapshot(p, "Mijn versie zonder hulp", "original", now) || known || P().snapshot(p, `Mijn versie vóór voorstel ${n}`, "milestone", now);
    const own = p.code; p.code = { ...own, "game.js": source }; const offer = P().snapshot(p, `Voorstel ${n}: ${name}`.slice(0, P().LIMIT.title), "milestone", now); p.code = own;
    Object.assign(p.reflections, { [K.basis]: basis.id, [K.offer]: offer.id, [K.choice]: "", [K.difference]: "", [K.reason]: "" }); return true;
  }
  /* Geeft beide versies met het level zoals het toen was. */
  function current(p) { const basis = at(p, p.reflections[K.basis]), offer = at(p, p.reflections[K.offer]); if (!basis || !offer) return null; const show = h => ({ id: h.id, name: h.name, code: h.code, room: P().room({ objects: p.objects, refs: h.refs }) }); return { basis: show(basis), offer: show(offer), choice: p.reflections[K.choice] || "", difference: p.reflections[K.difference] || "", reason: p.reflections[K.reason] || "" }; }
  /* Kiezen verandert enkel game.js. Tekeningen, level en pagina die je later aanpaste, blijven staan. */
  function decide(p, take, now) {
    const c = current(p); if (!c || !c.reason.trim() || !room(p)) return false; const next = (take ? c.offer : c.basis).code["game.js"];
    if (p.code["game.js"] !== next) { if (!p.history.some(h => same(p, h))) P().snapshot(p, "Vóór je keuze", "backup", now); p.code = { ...p.code, "game.js": next }; } p.reflections[K.choice] = take ? "overgenomen" : "afgewezen"; return true;
  }
  const original = p => p.history.find(h => h.kind === "original") || null;
  root.GikReflection = { K, NOTES, start, current, decide, original };
})(globalThis);
