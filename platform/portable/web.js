/* Maakt één los HTML-bestand. De broncode van de leerling gaat er ongewijzigd in. */
(function (root) {
  "use strict";
  const html = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const css = `*{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;justify-items:center;align-content:center;gap:12px;padding:16px;background:#160033;color:#fff;font:16px/1.5 Roboto,"Segoe UI",system-ui,sans-serif}h1{margin:0;font-size:1.5rem;line-height:1.25;text-align:center;text-wrap:balance;overflow-wrap:anywhere}p{margin:0;text-align:center}#stage{position:relative;width:min(100%,640px,calc((100dvh - 230px)*4/3));min-width:240px;outline-offset:3px}canvas{display:block;width:100%;image-rendering:pixelated;border:1px solid #8E7BB8;border-radius:10px}button{min-width:56px;min-height:48px;padding:8px 18px;border:1px solid #C9BFFF;border-radius:10px;background:#23084D;color:#fff;font:inherit;font-weight:600;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}button:active{background:#5200FF}#play{position:absolute;left:50%;top:50%;translate:-50% -50%;background:#5200FF;border-color:#fff;border-radius:999px;white-space:nowrap}:focus-visible{outline:3px solid #fff}#touch{display:flex;justify-content:space-between;gap:8px;width:min(100%,640px)}#touch div{display:flex;gap:8px}#status{min-height:1.5em}#count{font-variant-numeric:tabular-nums}[hidden]{display:none!important}`;
  function build({ room, source, engine, player }) {
    const data = JSON.stringify({ format: "gik-web", version: 1, room, source }).replace(/</g, "\\u003c");
    return `<!DOCTYPE html>
<html lang="nl-BE">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
<title>${html(room.title)}</title>
<style>${css}</style>
</head>
<body>
<h1>${html(room.title)}</h1>
<p>Kristallen: <span id="count">0 van ${room.win.pickups}</span></p>
<div id="stage" tabindex="0" role="group" aria-label="Speelveld. Beweeg met de pijltjes en spring met A.">
<canvas id="canvas" width="160" height="120" aria-hidden="true"></canvas>
<button type="button" id="play">Speel</button>
</div>
<p id="status" role="status"></p>
<div id="touch" role="group" aria-label="Knoppen"><div><button type="button" data-button="left" aria-label="Naar links">←</button><button type="button" data-button="right" aria-label="Naar rechts">→</button></div><button type="button" data-button="a">A · Spring</button></div>
<p>Beweeg met de pijltjes. Spring met A. Esc pauzeert.</p>
<script type="application/json" id="project">${data}</script>
<script>${engine}</script>
<script>${player}</script>
</body>
</html>
`;
  }
  root.GikWeb = { build };
})(globalThis);
