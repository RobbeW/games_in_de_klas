// Hand-painted pixel-art vista for Super Marcus: Roman Ghent.
// Logical canvas: 480 × 270. All scenery is drawn in integer pixel rectangles.
(function (root) {
  function drawVista(c, camX, camY, time, level) {
    c.save();
    c.imageSmoothingEnabled = false;
    camX = Number(camX) || 0;
    camY = Number(camY) || 0;
    time = Number(time) || 0;
    level = Math.max(0, Number(level) || 0);
    var shift = (level * 29) % 80;
    var sky = c.createLinearGradient(0, 0, 0, 270);
    sky.addColorStop(0, ['#f4a45f','#649dc6','#7c559d','#a04766','#211641'][level]);
    sky.addColorStop(.44, ['#f7c37a','#ffdf97','#ffaca2','#ff8660','#864979'][level]);
    sky.addColorStop(1, '#e78c70');
    c.fillStyle = sky; c.fillRect(0, 0, 480, 270);

    function rect(x, y, w, h, color) {
      c.fillStyle = color; c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
    }
    function cloud(x, y, s, color) {
      x = Math.floor(x); y = Math.floor(y); s = Math.floor(s);
      rect(x + 5*s, y, 7*s, 2*s, color); rect(x + 2*s, y + 2*s, 14*s, 3*s, color);
      rect(x, y + 5*s, 19*s, 2*s, color); rect(x + 4*s, y + 7*s, 11*s, s, color);
      rect(x + 2*s, y + 8*s, 3*s, s, '#eaa071');
    }
    // Fine, stationary haze bands establish the sunset depth.
    rect(0, 77, 480, 2, '#f9ce8a'); rect(0, 101, 480, 1, '#f9bc7e');
    if(level===4)for(let k=0;k<65;k++)rect(k*133%480,k*k*41%112,1,1,'#fbebc5');
    // Sun halo and stepped disc.
    c.globalAlpha = .16; rect(326, 38, 70, 70, '#fff2b0'); rect(334, 30, 54, 86, '#fff2b0'); c.globalAlpha = 1;
    rect(339, 42, 42, 4, '#fff0b0'); rect(333, 46, 54, 4, '#fff0b0');
    rect(329, 50, 62, 24, '#ffe9a1'); rect(333, 74, 54, 8, '#ffe9a1');
    rect(339, 82, 42, 4, '#ffe9a1'); rect(346, 86, 28, 3, '#ffe9a1');
    rect(333, 56, 54, 2, '#fff6c1');
    cloud((35 - camX*.025 + time*2) % 590 - 60, 38, 2, '#f8d49a');
    cloud((205 - camX*.018 - time) % 570 - 40, 66, 1, '#f9d99f');
    cloud((425 - camX*.02 + time*.7) % 610 - 50, 26, 1, '#f8d49a');

    // Far hills: broad stepped violet silhouettes, with light ridge pixels.
    var far = '#8d668c', farLight = '#aa7890', mid = '#695477';
    for (var i = -1; i < 8; i++) {
      var hx = Math.floor(i*190 - camX*.10 - shift);
      rect(hx, 151, 34, 8, far); rect(hx+34, 143, 28, 8, far); rect(hx+62, 135, 22, 8, far);
      rect(hx+84, 129, 18, 6, farLight); rect(hx+102, 135, 22, 8, far);
      rect(hx+124, 143, 25, 8, far); rect(hx+149, 151, 40, 8, far);
      rect(hx+91, 135, 3, 2, '#ddb08e');
    }
    // Terraced middle distance and tiny cypress markers.
    for (i = -1; i < 5; i++) {
      var mx = Math.floor(i*245 - camX*.20 + shift);
      rect(mx, 177, 245, 24, mid); rect(mx+16, 171, 124, 6, '#806181');
      rect(mx+51, 165, 3, 12, '#32485a'); rect(mx+48, 169, 9, 8, '#32485a');
      rect(mx+184, 162, 4, 15, '#36495a'); rect(mx+180, 168, 12, 9, '#36495a');
    }

    // Distant city roofs and warm lit windows.
    var cityShift = Math.floor(-camX*.30);
    for (i = -1; i < 8; i++) {
      var bx = i*132 + cityShift;
      rect(bx, 193, 38, 19, '#8e5861'); rect(bx+4, 187, 30, 6, '#a35f61');
      rect(bx+10, 182, 3, 11, '#b36b63'); rect(bx+21, 189, 4, 9, '#b36b63');
      rect(bx+45, 198, 29, 14, '#765363'); rect(bx+51, 193, 16, 5, '#986064');
      rect(bx+9, 198, 3, 4, '#f6c477'); rect(bx+24, 199, 3, 4, '#f6c477');
    }

    // Aqueduct: repeated arches against the dusky city, with crisp capstones.
    var aqx = Math.floor(-camX*.42) % 76;
    for (i = -1; i < 8; i++) {
      var ax = aqx + i*76;
      rect(ax, 174, 76, 8, '#c88768'); rect(ax+2, 173, 72, 3, '#e0a071');
      rect(ax+4, 182, 7, 42, '#bd795f'); rect(ax+65, 182, 7, 42, '#bd795f');
      rect(ax+11, 185, 54, 29, '#704e66'); rect(ax+17, 185, 42, 4, '#d18a69');
      rect(ax+14, 189, 5, 25, '#8d5c61'); rect(ax+57, 189, 5, 25, '#8d5c61');
      rect(ax+4, 217, 68, 4, '#a96d5e');
    }

    // Villa compound, parallax at middle depth: warm walls and tiled roofs.
    var vx = Math.floor(300 - camX*.52 + shift + (level===3 ? 540 : 0));
    rect(vx-34, 198, 134, 31, '#d59a70'); rect(vx-29, 202, 124, 23, '#e5b27b');
    rect(vx-25, 193, 118, 5, '#b96d58'); rect(vx-20, 188, 108, 5, '#c77a5d');
    rect(vx-14, 184, 96, 4, '#d78b62'); rect(vx-8, 180, 84, 4, '#e19a68');
    rect(vx+2, 176, 64, 4, '#c87959'); rect(vx+9, 172, 50, 4, '#d8875e');
    rect(vx+18, 168, 32, 4, '#e49a68'); rect(vx+26, 164, 16, 4, '#e9a16d');
    // Roof tile rhythm.
    for (i = 0; i < 12; i++) rect(vx-25+i*9, 194, 4, 2, i%2 ? '#e5a170' : '#f0b27a');
    // Temple portico, four pale columns, deep door and pediment.
    rect(vx+2, 198, 65, 5, '#f0cf9a'); rect(vx+8, 203, 5, 21, '#f5d6a0');
    rect(vx+22, 203, 5, 21, '#f5d6a0'); rect(vx+42, 203, 5, 21, '#f5d6a0');
    rect(vx+57, 203, 5, 21, '#f5d6a0'); rect(vx+5, 224, 59, 4, '#f0cf9a');
    rect(vx+30, 207, 11, 18, '#76515a'); rect(vx+33, 210, 5, 15, '#503f53');
    rect(vx-2, 196, 70, 3, '#fff0bd');
    // Cypress silhouettes around the villa and foreground edge.
    function cypress(x, base, h, col) {
      var y = base-h;
      rect(x+5, y, 3, 5, col); rect(x+3, y+5, 7, 7, col); rect(x+1, y+12, 11, 9, col);
      rect(x, y+21, 13, Math.max(5,h-21), col); rect(x+5, base-5, 3, 5, '#493d50');
      rect(x+2, y+15, 2, 12, '#587063');
    }
    cypress(vx-42, 229, 48, '#354b50'); cypress(vx+82, 230, 57, '#2d454d');
    cypress(Math.floor(40-camX*.64), 246, 94, '#263e49');
    cypress(Math.floor(443-camX*.66), 249, 112, '#253b47');

    // Foreground atmospheric ridge only; no gameplay platform geometry.
    rect(0, 240, 480, 30, '#38444f'); rect(0, 246, 480, 5, '#475055');
    rect(0, 258, 480, 2, '#65535a'); rect(12, 240, 31, 4, '#4d5053');
    rect(157, 241, 53, 3, '#4a4b52'); rect(361, 239, 35, 4, '#4a4b52');
    c.restore();
  }
  root.drawVista = drawVista;
})(typeof window !== 'undefined' ? window : globalThis);
