/* Openingsbeeld: Marcus springt over de kloof. Eén keer per bezoek, enkel op de startpagina.
   Elke toets, klik of tik sluit het meteen. Staat bovenaan in <body>, zodat de pagina er niet eerst onder flitst. */
(function () {
  "use strict";
  const HOLD = 1200, FADE = 240, KEY = "gik-opening";
  if (document.hidden) return;
  try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, "1"); } catch { /* zonder opslag: gewoon tonen */ }
  const box = document.createElement("div"); box.className = "launch"; box.setAttribute("aria-hidden", "true");
  box.innerHTML = `<div class="launch-emblem"><svg viewBox="0 0 48 48" shape-rendering="crispEdges"><rect class="up" style="--d:0ms" x="1" y="38" width="18" height="8" fill="#C9BFFF"/><rect class="up" style="--d:130ms" x="30" y="30" width="18" height="16" fill="#C9BFFF"/><g class="hx"><g class="hy"><path fill="#FFF" d="M35 14h2v2h-2zM37 14h2v2h-2zM39 14h2v2h-2zM41 14h2v2h-2zM43 14h2v2h-2zM35 16h2v2h-2zM43 16h2v2h-2zM35 18h2v2h-2zM37 18h2v2h-2zM41 18h2v2h-2zM43 18h2v2h-2zM35 20h2v2h-2zM37 20h2v2h-2zM41 20h2v2h-2zM43 20h2v2h-2zM33 22h2v2h-2zM35 22h2v2h-2zM37 22h2v2h-2zM39 22h2v2h-2zM33 24h2v2h-2zM35 24h2v2h-2zM37 24h2v2h-2zM39 24h2v2h-2zM35 26h2v2h-2zM37 26h2v2h-2zM39 26h2v2h-2zM35 28h2v2h-2zM41 28h2v2h-2z"/><path fill="#C9BFFF" d="M35 10h2v2h-2zM37 10h2v2h-2zM39 10h2v2h-2zM41 10h2v2h-2zM43 10h2v2h-2zM33 12h2v2h-2zM35 12h2v2h-2zM37 12h2v2h-2zM39 12h2v2h-2zM41 12h2v2h-2zM43 12h2v2h-2zM45 12h2v2h-2zM41 22h2v2h-2zM43 22h2v2h-2zM45 22h2v2h-2zM41 24h2v2h-2zM43 24h2v2h-2zM45 24h2v2h-2zM41 26h2v2h-2zM43 26h2v2h-2zM45 26h2v2h-2z"/></g></g><rect class="dot" style="--d:350ms" x="14" y="18" width="2" height="2" fill="#FFF"/><rect class="dot" style="--d:430ms" x="20" y="12" width="2" height="2" fill="#FFF"/><rect class="dot" style="--d:510ms" x="26" y="10" width="2" height="2" fill="#FFF"/><rect class="pop" style="--d:620ms" x="37" y="3" width="4" height="4" fill="#FFF"/></svg></div><p class="launch-title">${document.documentElement.lang === "en" ? "Games in the Classroom" : "Games in de Klas"}</p>`;
  document.body.prepend(box);
  let gone = false; const rest = () => [...document.body.children].filter(e => e !== box && !/^(SCRIPT|NOSCRIPT|DIALOG)$/.test(e.tagName));
  const lock = () => { if (!gone) rest().forEach(e => { e.inert = true; }); };
  // De toets zelf blijft werken: de pagina is al vrij voor de browser ze verwerkt.
  function leave() { if (gone) return; gone = true; clearTimeout(timer); removeEventListener("keydown", leave, true); removeEventListener("pointerdown", leave, true); removeEventListener("drop", leave, true); rest().forEach(e => { e.inert = false; }); box.classList.add("leaving"); setTimeout(() => box.remove(), FADE + 20); }
  const timer = setTimeout(leave, HOLD); addEventListener("keydown", leave, true); addEventListener("pointerdown", leave, true); addEventListener("drop", leave, true);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", lock); else lock();
})();
