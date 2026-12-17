// TITAN WASTE LAND - procedural textures.
// Every texture is painted in code on a canvas (no image files), so the game
// still runs offline on any school network.
var TW = window.TW || (window.TW = {});

(function () {
  // ---------- seeded random + value noise ----------
  var seed = 1337;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  TW.rnd = rnd;
  TW.rr = function (a, b) { return a + (b - a) * rnd(); };

  var P = new Uint8Array(512);
  (function () { var p = []; for (var i = 0; i < 256; i++) p[i] = i; for (i = 255; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = p[i]; p[i] = p[j]; p[j] = t; } for (i = 0; i < 512; i++) P[i] = p[i & 255]; })();
  function fade(t) { return t * t * (3 - 2 * t); }
  function hash(x, y) { return P[(P[x & 255] + y) & 511] / 255; }
  function vnoise(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    var u = fade(xf), v = fade(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, oct) { var s = 0, a = 0.5, f = 1, n = 0; for (var i = 0; i < (oct || 4); i++) { s += vnoise(x * f, y * f) * a; n += a; a *= 0.5; f *= 2.03; } return s / n; }
  TW.vnoise = vnoise; TW.fbm = fbm;

  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function toTex(c, rx, ry, srgb) {
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx || 1, ry || 1);
    t.anisotropy = 8;
    if (srgb !== false) t.encoding = THREE.sRGBEncoding;
    return t;
  }
  TW.toTex = toTex;

  // Fill a canvas with per-pixel noise mixed between colors (tileable-ish by wrapping coords)
  function noiseFill(ctx, w, h, scale, c1, c2, oct, contrast) {
    var img = ctx.getImageData(0, 0, w, h), d = img.data;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      // wrap the noise so the texture tiles
      var nx = x / w, ny = y / h;
      var n = (fbm(nx * scale, ny * scale, oct) * (1 - nx) * (1 - ny) + fbm((nx - 1) * scale, ny * scale, oct) * nx * (1 - ny) +
        fbm(nx * scale, (ny - 1) * scale, oct) * (1 - nx) * ny + fbm((nx - 1) * scale, (ny - 1) * scale, oct) * nx * ny);
      n = Math.min(1, Math.max(0, (n - 0.5) * (contrast || 1.6) + 0.5));
      var i = (y * w + x) * 4;
      d[i] = c1[0] + (c2[0] - c1[0]) * n; d[i + 1] = c1[1] + (c2[1] - c1[1]) * n; d[i + 2] = c1[2] + (c2[2] - c1[2]) * n; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  var cache = {};
  TW.tex = {};

  // Cracked desert dirt for the junkyard floor
  TW.tex.dirt = function () {
    if (cache.dirt) return cache.dirt;
    var c = canvas(512, 512), g = c.getContext('2d');
    noiseFill(g, 512, 512, 14, [92, 78, 66], [140, 122, 102], 5, 1.25);
    // small stones and grit
    for (var i = 0; i < 2600; i++) {
      var x = rnd() * 512, y = rnd() * 512, r = Math.pow(rnd(), 3) * 2.4 + 0.3, k = rnd();
      g.fillStyle = k < 0.55 ? 'rgba(52,44,38,' + (0.25 + rnd() * 0.35) + ')' : k < 0.9 ? 'rgba(176,160,140,' + (0.2 + rnd() * 0.3) + ')' : 'rgba(120,70,44,0.45)';
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    g.strokeStyle = 'rgba(50,40,34,0.3)'; g.lineWidth = 0.8;
    for (i = 0; i < 60; i++) {
      var px = rnd() * 512, py = rnd() * 512; g.beginPath(); g.moveTo(px, py);
      for (var s2 = 0; s2 < 6; s2++) { px += (rnd() - 0.5) * 26; py += (rnd() - 0.5) * 26; g.lineTo(px, py); }
      g.stroke();
    }
    return (cache.dirt = toTex(c, 1, 1));
  };

  // Weathered painted armour panel (like Evan's art: chipped white / red / black plates)
  // base: [r,g,b], seams: draw panel lines
  TW.tex.panel = function (key, base, opts) {
    opts = opts || {};
    if (cache['p' + key]) return cache['p' + key];
    var S = 256, c = canvas(S, S), g = c.getContext('2d');
    var dk = base.map(function (v) { return v * 0.78; });
    noiseFill(g, S, S, 6, dk, base, 3, 1.2);
    // edge wear: paint chipped off near panel edges shows bare steel, plus a few small chips elsewhere
    var chips = (opts.chips == null ? 160 : opts.chips) * 0.45;
    for (var i = 0; i < chips; i++) {
      var edge = rnd() < 0.7, x, y;
      if (edge) { var side = (rnd() * 4) | 0, t = rnd() * S, dd = Math.pow(rnd(), 2) * 22 + 3; x = side === 0 ? dd : side === 1 ? S - dd : t; y = side === 2 ? dd : side === 3 ? S - dd : t; if (side < 2) y = t; }
      else { x = rnd() * S; y = rnd() * S; }
      var r = Math.pow(rnd(), 2.5) * (edge ? 5 : 3) + 0.4;
      g.beginPath();
      for (var a = 0; a < 8; a++) { var ang = a / 8 * 6.283, rr2 = r * (0.45 + rnd() * 0.8); g.lineTo(x + Math.cos(ang) * rr2 * 1.4, y + Math.sin(ang) * rr2); }
      g.closePath();
      g.fillStyle = 'rgba(40,36,34,0.55)'; g.fill();
      g.save(); g.translate(x, y); g.scale(0.7, 0.7); g.translate(-x, -y);
      g.fillStyle = 'rgba(' + (120 + rnd() * 30 | 0) + ',' + (116 + rnd() * 26 | 0) + ',' + (110 + rnd() * 20 | 0) + ',0.95)'; g.fill(); g.restore();
    }
    // dust and grime gathering toward the bottom
    var gg = g.createLinearGradient(0, S * 0.5, 0, S); gg.addColorStop(0, 'rgba(90,70,50,0)'); gg.addColorStop(1, 'rgba(90,70,50,0.22)'); g.fillStyle = gg; g.fillRect(0, 0, S, S);
    for (i = 0; i < 300; i++) { g.fillStyle = 'rgba(' + (rnd() < 0.5 ? '255,250,240' : '30,24,20') + ',' + (0.04 + rnd() * 0.06) + ')'; g.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 2, 1 + rnd() * 2); }
    // rust streaks
    for (i = 0; i < (opts.rust || 14); i++) {
      var sx = rnd() * S, sy = rnd() * S, len = 20 + rnd() * 60;
      var gr = g.createLinearGradient(sx, sy, sx, sy + len);
      gr.addColorStop(0, 'rgba(110,50,20,0.45)'); gr.addColorStop(1, 'rgba(110,50,20,0)');
      g.fillStyle = gr; g.fillRect(sx, sy, 2 + rnd() * 3, len);
    }
    // scratches
    g.strokeStyle = 'rgba(230,225,215,0.14)'; g.lineWidth = 0.6;
    for (i = 0; i < 22; i++) { var qx = rnd() * S, qy = rnd() * S; g.beginPath(); g.moveTo(qx, qy); g.lineTo(qx + (rnd() - 0.5) * 30, qy + (rnd() - 0.5) * 12); g.stroke(); }
    if (opts.seams !== false) {
      g.strokeStyle = 'rgba(10,8,8,0.7)'; g.lineWidth = 2;
      g.strokeRect(3, 3, S - 6, S - 6);
      g.beginPath(); g.moveTo(0, S * 0.55); g.lineTo(S, S * 0.55); g.stroke();
      g.fillStyle = 'rgba(20,18,16,0.8)';
      [[12, 12], [S - 12, 12], [12, S - 12], [S - 12, S - 12], [S / 2, S * 0.55 + 10]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 3, 0, 7); g.fill(); });
      g.fillStyle = 'rgba(200,200,190,0.35)';
      [[12, 12], [S - 12, 12], [12, S - 12], [S - 12, S - 12]].forEach(function (p) { g.beginPath(); g.arc(p[0] - 1, p[1] - 1, 1.2, 0, 7); g.fill(); });
    }
    if (opts.hazard) {
      g.save(); g.beginPath(); g.rect(0, S - 40, S, 40); g.clip();
      for (var hx = -40; hx < S + 40; hx += 28) { g.fillStyle = '#d9a514'; g.beginPath(); g.moveTo(hx, S); g.lineTo(hx + 14, S); g.lineTo(hx + 54, S - 40); g.lineTo(hx + 40, S - 40); g.fill(); }
      g.restore();
    }
    return (cache['p' + key] = toTex(c));
  };

  // Rusty corrugated scrap metal
  TW.tex.rust = function () {
    if (cache.rust) return cache.rust;
    var S = 256, c = canvas(S, S), g = c.getContext('2d');
    noiseFill(g, S, S, 7, [60, 34, 20], [150, 82, 40], 4, 1.8);
    for (var x = 0; x < S; x += 16) {
      var gr = g.createLinearGradient(x, 0, x + 16, 0);
      gr.addColorStop(0, 'rgba(0,0,0,0.35)'); gr.addColorStop(0.5, 'rgba(255,220,180,0.12)'); gr.addColorStop(1, 'rgba(0,0,0,0.35)');
      g.fillStyle = gr; g.fillRect(x, 0, 16, S);
    }
    for (var i = 0; i < 60; i++) { g.fillStyle = 'rgba(40,20,12,' + rnd() * 0.5 + ')'; g.beginPath(); g.arc(rnd() * S, rnd() * S, rnd() * 10, 0, 7); g.fill(); }
    return (cache.rust = toTex(c));
  };

  // Dark gun metal / bare steel
  TW.tex.steel = function () {
    if (cache.steel) return cache.steel;
    var S = 256, c = canvas(S, S), g = c.getContext('2d');
    noiseFill(g, S, S, 12, [38, 38, 42], [78, 76, 80], 3, 1.1);
    g.strokeStyle = 'rgba(160,160,170,0.12)';
    for (var i = 0; i < 300; i++) { var y = rnd() * S; g.beginPath(); g.moveTo(rnd() * S, y); g.lineTo(rnd() * S, y + rnd() * 2); g.stroke(); }
    return (cache.steel = toTex(c));
  };

  // Cloth for scarves / coats
  TW.tex.cloth = function (key, base) {
    if (cache['c' + key]) return cache['c' + key];
    var S = 128, c = canvas(S, S), g = c.getContext('2d');
    noiseFill(g, S, S, 10, base.map(function (v) { return v * 0.6; }), base, 3, 1.4);
    g.globalAlpha = 0.18;
    for (var y = 0; y < S; y += 2) { g.fillStyle = y % 4 ? '#000' : '#fff'; g.fillRect(0, y, S, 1); }
    g.globalAlpha = 1;
    for (var i = 0; i < 25; i++) { g.fillStyle = 'rgba(70,50,30,0.35)'; g.beginPath(); g.arc(rnd() * S, rnd() * S, rnd() * 9, 0, 7); g.fill(); }
    return (cache['c' + key] = toTex(c));
  };

  // The Dominion war banner: red cloth, white downward triangle, torn bottom
  TW.tex.banner = function () {
    if (cache.banner) return cache.banner;
    var W = 256, H = 512, c = canvas(W, H), g = c.getContext('2d');
    noiseFill(g, W, H, 8, [90, 14, 18], [160, 28, 30], 3, 1.3);
    g.fillStyle = 'rgba(0,0,0,0.25)'; for (var x = 0; x < W; x += 24) g.fillRect(x, 0, 6, H);
    // triangle emblem
    g.fillStyle = '#e8e2d8';
    g.beginPath(); g.moveTo(40, 110); g.lineTo(216, 110); g.lineTo(128, 300); g.closePath(); g.fill();
    g.fillStyle = 'rgba(140,24,26,1)';
    g.beginPath(); g.moveTo(84, 136); g.lineTo(172, 136); g.lineTo(128, 232); g.closePath(); g.fill();
    // grime on emblem
    for (var i = 0; i < 120; i++) { g.fillStyle = 'rgba(40,10,10,' + rnd() * 0.5 + ')'; g.beginPath(); g.arc(40 + rnd() * 176, 110 + rnd() * 190, rnd() * 5, 0, 7); g.fill(); }
    // tattered bottom edge (transparent)
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.moveTo(0, H);
    for (x = 0; x <= W; x += 8) g.lineTo(x, H - 40 - rnd() * 110 * (0.4 + Math.abs(Math.sin(x * 0.05))));
    g.lineTo(W, H); g.closePath(); g.fill();
    for (i = 0; i < 12; i++) { g.beginPath(); g.arc(rnd() * W, rnd() * H, 2 + rnd() * 8, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'source-over';
    var t = toTex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return (cache.banner = t);
  };

  // Steel deck plates (used by the hangar / later the Dominion ship)
  TW.tex.deck = function () {
    if (cache.deck) return cache.deck;
    var S = 256, c = canvas(S, S), g = c.getContext('2d');
    noiseFill(g, S, S, 8, [34, 34, 36], [70, 68, 70], 3, 1.2);
    g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 3; g.strokeRect(0, 0, S, S); g.beginPath(); g.moveTo(S / 2, 0); g.lineTo(S / 2, S); g.stroke();
    g.fillStyle = 'rgba(150,150,150,0.2)';
    for (var y = 10; y < S; y += 18) for (var x = 10; x < S; x += 18) { g.save(); g.translate(x + (y / 18 % 2) * 9, y); g.rotate(0.6); g.fillRect(-5, -1.2, 10, 2.4); g.restore(); }
    return (cache.deck = toTex(c));
  };

  // Small round glow sprite for muzzle flashes, lights, sparks
  TW.tex.glow = function () {
    if (cache.glow) return cache.glow;
    var c = canvas(64, 64), g = c.getContext('2d');
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    var t = new THREE.CanvasTexture(c); return (cache.glow = t);
  };

  // Soft smoke puff
  TW.tex.smoke = function () {
    if (cache.smoke) return cache.smoke;
    var c = canvas(64, 64), g = c.getContext('2d');
    for (var i = 0; i < 14; i++) {
      var x = 20 + rnd() * 24, y = 20 + rnd() * 24, r = 8 + rnd() * 14;
      var gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    }
    var t = new THREE.CanvasTexture(c); return (cache.smoke = t);
  };

  // Painted name stencil (ZYRA chest plate from the art)
  TW.tex.stencil = function (text, base) {
    var key = 's' + text + base.join();
    if (cache[key]) return cache[key];
    var S = 256, c = canvas(S, S), g = c.getContext('2d');
    var dk = base.map(function (v) { return v * 0.8; });
    noiseFill(g, S, S, 6, dk, base, 3, 1.2);
    g.fillStyle = '#1a1818'; g.font = 'bold 64px Arial Black, Impact, sans-serif'; g.textAlign = 'center';
    g.fillText(text, S / 2, 100);
    g.lineWidth = 9; g.strokeStyle = '#1a1818';
    g.beginPath(); g.moveTo(80, 130); g.lineTo(176, 130); g.lineTo(128, 220); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(108, 150); g.lineTo(148, 150); g.lineTo(128, 190); g.closePath(); g.stroke();
    for (var i = 0; i < 90; i++) { g.fillStyle = 'rgba(30,26,24,' + (0.5 + rnd() * 0.5) + ')'; g.beginPath(); g.arc(rnd() * S, rnd() * S, Math.pow(rnd(), 2) * 7, 0, 7); g.fill(); }
    return (cache[key] = toTex(c));
  };
})();
