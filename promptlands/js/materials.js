/* Promptlands: the Material Forge.
   Turns a typed description ("glowing purple crystal that bounces") into a material:
   a 16x16 texture drawn from code, plus a set of behaviors. Everything runs in the browser;
   nothing is sent anywhere.
   PL.parsePrompt(text, variant) -> { spec, name, understood, unknown }
   PL.renderTile(spec, face, frame) -> Uint8ClampedArray (16*16*4), face = 'top' | 'side' | 'bottom' */
(function (root) {
  'use strict';
  const PL = root.PL = root.PL || {};
  const T = 16;

  /* ---------- small maths ---------- */
  function hashStr(s) { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function hash2(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const mod = (a, n) => ((a % n) + n) % n;
  const smooth = t => t * t * (3 - 2 * t);
  /* value noise that wraps every 16 pixels, so tiles join up without seams */
  function tnoise(x, y, cell, seed) {
    const p = T / cell, fx = x / cell, fy = y / cell;
    const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = smooth(fx - x0), ty = smooth(fy - y0);
    const a = hash2(mod(x0, p), mod(y0, p), seed), b = hash2(mod(x0 + 1, p), mod(y0, p), seed);
    const c = hash2(mod(x0, p), mod(y0 + 1, p), seed), d = hash2(mod(x0 + 1, p), mod(y0 + 1, p), seed);
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  }
  function hexRgb(h) { const n = parseInt(h.replace('#', ''), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgbHex(c) { return '#' + c.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''); }
  function rgbHsl(c) {
    const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    let h = 0, s = 0; const d = mx - mn;
    if (d) { s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
    return [h, s, l];
  }
  function hslRgb(h, s, l) {
    h = mod(h, 1); s = clamp(s, 0, 1); l = clamp(l, 0, 1);
    const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = t => { t = mod(t, 1); return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
  }
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  PL.util = { hashStr, hash2, rng, clamp, mod, hexRgb, rgbHex, rgbHsl, hslRgb, mix, tnoise };

  /* ---------- little pictures that can be stamped on a block ---------- */
  const STAMPS = {
    heart: ['.XX..XX.', 'XXXXXXXX', 'XXXXXXXX', 'XXXXXXXX', '.XXXXXX.', '..XXXX..', '...XX...', '........'],
    star: ['...XX...', '...XX...', 'XXXXXXXX', '.XXXXXX.', '..XXXX..', '.XXXXXX.', '.XX..XX.', 'X......X'],
    smile: ['..XXXX..', '.X....X.', 'X.X..X.X', 'X......X', 'X.X..X.X', 'X..XX..X', '.X....X.', '..XXXX..'],
    skull: ['.XXXXXX.', 'XXXXXXXX', 'X..XX..X', 'X..XX..X', 'XXX..XXX', '.XXXXXX.', '.X.XX.X.', '.X.XX.X.'],
    flower: ['..X..X..', '.XXXXXX.', '.XX..XX.', 'XX.XX.XX', 'XX.XX.XX', '.XX..XX.', '.XXXXXX.', '..X..X..'],
    bolt: ['....XXX.', '...XXX..', '..XXX...', '.XXXXXX.', '...XXX..', '..XXX...', '.XXX....', '.X......'],
    eye: ['........', '..XXXX..', '.X....X.', 'X..XX..X', 'X..XX..X', '.X....X.', '..XXXX..', '........'],
    moon: ['..XXXX..', '.XXX....', 'XXX.....', 'XXX.....', 'XXX.....', 'XXX.....', '.XXX....', '..XXXX..'],
    arrow: ['...XX...', '..XXXX..', '.XXXXXX.', 'XXXXXXXX', '...XX...', '...XX...', '...XX...', '...XX...'],
    paw: ['.X....X.', '.X.XX.X.', '...XX...', '.X....X.', '..XXXX..', '.XXXXXX.', '.XXXXXX.', '..X..X..'],
    cross: ['...XX...', '...XX...', '...XX...', 'XXXXXXXX', 'XXXXXXXX', '...XX...', '...XX...', '...XX...'],
    diamond: ['...XX...', '..XXXX..', '.XXXXXX.', 'XXXXXXXX', 'XXXXXXXX', '.XXXXXX.', '..XXXX..', '...XX...']
  };

  /* ---------- patterns: each gives [blend toward 2nd color 0..1, lighter/darker, see-through 0..1] ---------- */
  const PAT = {
    plain: (x, y, c) => [0, (hash2(x, y, c.s) - .5) * .12, 1],
    stone: (x, y, c) => { const n = tnoise(x, y, 4, c.s), m = tnoise(x, y, 8, c.s + 7); return [m > .7 ? .45 : 0, (n - .5) * .34 + (hash2(x, y, c.s) - .5) * .09, 1]; },
    dirt: (x, y, c) => { const h = hash2(x, y, c.s); return [h > .86 ? .6 : 0, (tnoise(x, y, 4, c.s) - .5) * .2 + (h - .5) * .16, 1]; },
    sand: (x, y, c) => { const h = hash2(x, y, c.s); return [h > .93 ? .5 : 0, (h - .5) * .13 + (tnoise(x, y, 8, c.s) - .5) * .08, 1]; },
    brick: (x, y, c) => {
      const row = Math.floor(y / 4), ox = (x + (row % 2) * 4) % 8;
      if (y % 4 === 3 || ox === 7) return [1, (hash2(x, y, c.s) - .5) * .08, 1];
      const b = hash2(Math.floor((x + (row % 2) * 4) / 8) % 2, row, c.s + 3);
      return [0, (b - .5) * .22 + (hash2(x, y, c.s) - .5) * .08 + (y % 4 === 0 ? .06 : 0), 1];
    },
    plank: (x, y, c) => {
      const row = Math.floor(y / 4), joint = Math.floor(hash2(row, 1, c.s) * 16);
      if (y % 4 === 3) return [.8, -.12, 1];
      if (x === joint) return [.8, -.1, 1];
      return [0, (tnoise(x * .5, y * 2, 4, c.s + row) - .5) * .2 + (hash2(row, 9, c.s) - .5) * .1, 1];
    },
    bark: (x, y, c) => { const v = tnoise(x * 2, y * .5, 4, c.s); return [v > .62 ? .7 : 0, (v - .5) * .3 + (hash2(x, y, c.s) - .5) * .08, 1]; },
    rings: (x, y, c) => { const d = Math.hypot(x - 7.5, y - 7.5); if (d > 7) return [.7, -.1, 1]; return [1, Math.sin(d * 2.1) * .1 + (hash2(x, y, c.s) - .5) * .06 + .1, 1]; },
    crystal: (x, y, c) => {
      const a = Math.floor((x + y) / 4), b = Math.floor((x - y + 32) / 5), f = hash2(a, b, c.s);
      const edge = (x + y) % 4 === 0 || (x - y + 32) % 5 === 0;
      const tw = hash2(x, y, c.s + 5 + c.f) > .94 ? .5 : 0;
      return [f > .6 ? .5 : 0, (f - .5) * .42 + (edge ? .22 : 0) + tw, 1];
    },
    metal: (x, y, c) => {
      let l = (hash2(1, y, c.s) - .5) * .1 + (hash2(x, y, c.s) - .5) * .04;
      if (x === 0 || y === 0) l += .22; if (x === 15 || y === 15) l -= .25;
      const rv = (x === 2 || x === 13) && (y === 2 || y === 13);
      if (rv) l -= .28; if (x + y === 10 || x + y === 11) l += .12;
      return [0, l, 1];
    },
    stripes: (x, y, c) => { const k = c.s % 3, v = k === 0 ? x + y : k === 1 ? y : x; return [Math.floor(v / 4) % 2, (hash2(x, y, c.s) - .5) * .07, 1]; },
    checker: (x, y, c) => [(Math.floor(x / 4) + Math.floor(y / 4)) % 2, (hash2(x, y, c.s) - .5) * .07, 1],
    dots: (x, y, c) => { const dx = (x % 8) - 3.5, dy = (y % 8) - 3.5; return [dx * dx + dy * dy < 5.5 ? 1 : 0, (hash2(x, y, c.s) - .5) * .07, 1]; },
    swirl: (x, y, c) => { const dx = x - 7.5, dy = y - 7.5, d = Math.hypot(dx, dy); return [Math.sin(Math.atan2(dy, dx) * 2 + d * .85 + c.ph * 6.283) > 0 ? 1 : 0, (hash2(x, y, c.s) - .5) * .06, 1]; },
    scales: (x, y, c) => { const row = Math.floor(y / 4), ox = mod(x + (row % 2) * 4, 8) - 3.5, oy = (y % 4); const d = Math.hypot(ox, oy + 1.5); return [d > 3.6 && d < 4.8 ? 1 : 0, (3 - oy) * .05 - .06 + (hash2(x, y, c.s) - .5) * .05, 1]; },
    fur: (x, y, c) => { const v = tnoise(x * 2.6, y * .6, 4, c.s); return [v > .7 ? .5 : 0, (v - .5) * .5 + (hash2(x, y, c.s) - .5) * .1, 1]; },
    leaves: (x, y, c) => { const n = tnoise(x, y, 2, c.s), h = hash2(x, y, c.s); return [n > .68 ? .6 : 0, (n - .5) * .5 + (h - .5) * .12, h < .14 && n < .5 ? 0 : 1]; },
    glass: (x, y, c) => {
      if (x === 0 || y === 0 || x === 15 || y === 15) return [1, 0, 1];
      const g = (x + y === 9 || x + y === 10 || x + y === 19) && x > 1 && y > 1 && x < 14 && y < 14;
      return g ? [1, .5, .75] : [0, .1, .28];
    },
    liquid: (x, y, c) => {
      const w = Math.sin((y + Math.sin((x / 16 + c.ph) * 6.283) * 1.6) / 16 * 6.283 * 2 + c.ph * 6.283);
      return [w > .78 ? .6 : 0, w * .09 + (tnoise(x, y, 8, c.s) - .5) * .1, 1];
    },
    lava: (x, y, c) => {
      const n = tnoise(x, y, 4, c.s) + tnoise(x, y, 8, c.s + 2) * Math.cos(c.ph * 6.283) * .3 + tnoise(x, y, 8, c.s + 4) * Math.sin(c.ph * 6.283) * .3;
      const t = clamp((n - .35) * 2.2, 0, 1);
      return [t, (1 - t) * .25 + (hash2(x, y, c.s) - .5) * .06, 1];
    },
    cloud: (x, y, c) => { const n = tnoise(x, y, 8, c.s) * .6 + tnoise(x, y, 4, c.s + 1) * .4; return [n > .62 ? .4 : 0, (n - .5) * .22, 1]; },
    stars: (x, y, c) => {
      const h = hash2(x, y, c.s), n = tnoise(x, y, 8, c.s + 3);
      if (h > .955) return [1, hash2(x, y, c.s + c.f * 11) > .4 ? .35 : -.2, 1];
      return [n > .6 ? .3 : 0, (n - .5) * .3, 1];
    },
    circuit: (x, y, c) => {
      const hl = (y === 3 && x < 11) || (y === 11 && x > 4) || (y === 7 && x > 1 && x < 14);
      const vl = (x === 4 && y > 3 && y < 12) || (x === 11 && y < 8) || (x === 13 && y > 7);
      const node = ((x === 4 || x === 11) && (y === 3 || y === 11)) || (x === 13 && y === 7) || (x === 1 && y === 7);
      const pulse = node && ((c.f + x) % 2 === 0) ? .3 : 0;
      return [hl || vl || node ? 1 : 0, (hash2(x, y, c.s) - .5) * .06 + (node ? .18 : 0) + pulse, 1];
    },
    cheese: (x, y, c) => {
      let hole = false;
      for (let i = 0; i < 5; i++) { const hx = hash2(i, 1, c.s) * 16, hy = hash2(i, 2, c.s) * 16, r = 1.2 + hash2(i, 3, c.s) * 1.6; const dx = Math.min(Math.abs(x - hx), 16 - Math.abs(x - hx)), dy = Math.min(Math.abs(y - hy), 16 - Math.abs(y - hy)); if (dx * dx + dy * dy < r * r) hole = true; }
      return [hole ? 1 : 0, (hash2(x, y, c.s) - .5) * .06, 1];
    },
    ice: (x, y, c) => {
      const crack = mod(x * 3 + y * 2 + Math.floor(tnoise(x, y, 4, c.s) * 5), 23) === 0 || mod(x - y * 2 + Math.floor(tnoise(x, y, 8, c.s) * 4), 19) === 0;
      return [crack ? 1 : 0, (tnoise(x, y, 8, c.s + 1) - .5) * .16 + (x + y === 8 ? .14 : 0), 1];
    },
    marble: (x, y, c) => { const v = Math.abs(Math.sin((x + y * .6 + tnoise(x, y, 8, c.s) * 9) / 16 * 6.283)); return [v < .16 ? 1 : v < .3 ? .4 : 0, (tnoise(x, y, 4, c.s + 5) - .5) * .1, 1]; },
    honeycomb: (x, y, c) => { const row = Math.floor(y / 4), ox = mod(x + (row % 2) * 4, 8); const edge = (y % 4 === 0 && ox > 1 && ox < 6) || ox === 0 || (ox === 7); return [edge ? 1 : 0, (hash2(Math.floor((x + (row % 2) * 4) / 8) % 2, row, c.s) - .5) * .16, 1]; },
    tiles: (x, y, c) => { if (x % 8 === 7 || y % 8 === 7) return [1, 0, 1]; const b = hash2(Math.floor(x / 8), Math.floor(y / 8), c.s); return [0, (b - .5) * .14 + (x % 8 === 0 || y % 8 === 0 ? .08 : 0), 1]; },
    woven: (x, y, c) => { const a = (Math.floor(x / 4) + Math.floor(y / 4)) % 2; const l = a ? (x % 4 === 0 || x % 4 === 3 ? -.16 : .05) : (y % 4 === 0 || y % 4 === 3 ? -.16 : .05); return [a ? .35 : 0, l + (hash2(x, y, c.s) - .5) * .06, 1]; },
    slime: (x, y, c) => {
      const edge = x === 0 || y === 0 || x === 15 || y === 15, n = tnoise(x, y, 8, c.s);
      const glint = (x === 3 && y > 2 && y < 6) || (y === 3 && x > 2 && x < 6);
      const bub = hash2(x, y, c.s + c.f * 3) > .975;
      return [edge ? .7 : 0, (n - .5) * .16 + (glint ? .4 : 0) + (bub ? .25 : 0) + (edge ? -.12 : 0), 1];
    },
    grasstop: (x, y, c) => { const h = hash2(x, y, c.s); return [h > .8 ? .5 : 0, (tnoise(x, y, 4, c.s) - .5) * .22 + (h - .5) * .16, 1]; },
    snow: (x, y, c) => [hash2(x, y, c.s) > .9 ? .5 : 0, (tnoise(x, y, 8, c.s) - .5) * .06, 1],
    rainbow: (x, y, c) => [0, (hash2(x, y, c.s) - .5) * .06, 1],
    fire: (x, y, c) => {
      const n = tnoise(x, mod(y + c.f * 4, 16), 4, c.s), h = (15 - y) / 15;
      const t = clamp(h * 1.1 + (n - .5) * .9, 0, 1);
      return [t, (1 - t) * .3, 1];
    }
  };
  PL.patterns = Object.keys(PAT);

  /* ---------- drawing one face of a material ---------- */
  PL.encodePaint = function (px) { let b = ''; for (let i = 0; i < px.length; i++) b += String.fromCharCode(px[i]); return btoa(b); };
  /* a painted side is 16x16, or 32x32 when it came from a picture */
  PL.decodePaint = function (str) { const b = atob(str), out = new Uint8ClampedArray(b.length >= 4096 ? 4096 : T * T * 4); for (let i = 0; i < out.length && i < b.length; i++) out[i] = b.charCodeAt(i); return out; };
  PL.paintSize = px => px.length >= 4096 ? 32 : 16;
  PL.shrinkPaint = function (px) {            // 32 -> 16
    if (px.length < 4096) return px; const out = new Uint8ClampedArray(1024);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const o = (x + y * 16) * 4; let a = 0, r = 0, g = 0, b = 0; for (let k = 0; k < 4; k++) { const i = ((x * 2 + (k & 1)) + (y * 2 + (k >> 1)) * 32) * 4, al = px[i + 3]; a += al; r += px[i] * al; g += px[i + 1] * al; b += px[i + 2] * al; } if (a) { out[o] = r / a; out[o + 1] = g / a; out[o + 2] = b / a; } out[o + 3] = a >= 510 ? 255 : 0; }
    return out;
  };
  PL.growPaint = function (px) {              // 16 -> 32
    if (px.length >= 4096) return px; const out = new Uint8ClampedArray(4096);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const i = ((x >> 1) + (y >> 1) * 16) * 4, o = (x + y * 32) * 4; out[o] = px[i]; out[o + 1] = px[i + 1]; out[o + 2] = px[i + 2]; out[o + 3] = px[i + 3]; }
    return out;
  };
  /* the 32x32 picture of a side that the world and the previews show */
  PL.renderTileHi = function (spec, face, frame) {
    if (spec.paint && spec.paint[face]) return PL.growPaint(PL.decodePaint(spec.paint[face]));
    return PL.growPaint(PL.renderTile(spec, face, frame));
  };
  PL.renderTile = function (spec, face, frame) {
    if (spec.paint && spec.paint[face]) return PL.shrinkPaint(PL.decodePaint(spec.paint[face]));      // the player painted this side by hand
    const out = new Uint8ClampedArray(T * T * 4), f = frame | 0;
    const ctx = { s: spec.seed | 0, f, ph: f / 4 };
    const c1 = spec.c1, c2 = spec.c2, ov = spec.overlays || [];
    let pat = spec.pattern, alpha = spec.alpha == null ? 1 : spec.alpha;
    let top = null;                                   // grass, logs and "topped" blocks look different from above
    if (spec.faces) { const fs = spec.faces[face]; if (fs) { pat = fs.pattern || pat; top = fs; } }
    const fn = PAT[pat] || PAT.plain;
    const A = (top && top.c1) || c1, B = (top && top.c2) || c2;
    const r = rng(ctx.s + 99);
    const cracks = [];
    if (ov.indexOf('cracked') >= 0) for (let i = 0; i < 3; i++) { let x = Math.floor(r() * 16), y = Math.floor(r() * 16); for (let k = 0; k < 9; k++) { cracks.push(x + y * 16); if (r() < .6) x = mod(x + (r() < .5 ? 1 : -1), 16); else y = mod(y + 1, 16); } }
    const stamp = spec.stamp && STAMPS[spec.stamp];
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      let [t, l, a] = fn(x, y, ctx);
      let col;
      if (pat === 'rainbow') col = hslRgb((x + y) / 22 + ctx.ph + (spec.seed % 7) / 7, .85, .56);
      else col = mix(A, B, t);
      // a fringe that hangs over the top edge: grass on dirt, icing on cake, snow on stone
      if (face === 'side' && spec.cap) {
        const depth = 3 + Math.floor(hash2(x, 3, ctx.s) * 3);
        if (y < depth) { col = spec.cap.slice(); l = (hash2(x, y, ctx.s + 1) - .5) * .18; }
      }
      for (let i = 0; i < ov.length; i++) {
        const o = ov[i];
        if (o === 'mossy') { if (tnoise(x, y, 4, ctx.s + 40) > .62) { col = mix(col, [74, 140, 58], .8); l += (hash2(x, y, ctx.s) - .5) * .1; } }
        else if (o === 'rusty') { if (tnoise(x, y, 4, ctx.s + 41) > .6 || hash2(x, y, ctx.s + 8) > .93) col = mix(col, [176, 84, 34], .75); }
        else if (o === 'sparkly') { if (hash2(x, y, ctx.s + 42 + f * 17) > .95) { col = mix(col, [255, 255, 255], .85); l += .2; } }
        else if (o === 'frosty') { const e = Math.min(x, y, 15 - x, 15 - y); if (hash2(x, y, ctx.s + 43) > .25 + e * .2) col = mix(col, [235, 247, 255], .7); }
        else if (o === 'dirty') { if (tnoise(x, y, 4, ctx.s + 44) > .6) col = mix(col, [70, 52, 36], .55); }
        else if (o === 'shiny') { const d = mod(x + y - f * 2, 32); if (d === 9 || d === 10) l += .28; else if (d === 13) l += .14; }
        else if (o === 'striped') { if (Math.floor((x + y) / 4) % 2) col = mix(col, B, .75); }
        else if (o === 'spotted') { const dx = (x % 8) - 3.5, dy = (y % 8) - 3.5; if (dx * dx + dy * dy < 4.5) col = mix(col, B, .85); }
        else if (o === 'glowcore') { const d = Math.hypot(x - 7.5, y - 7.5) / 10; l += (1 - d) * .22 * (1 + Math.sin(ctx.ph * 6.283) * .35); }
        else if (o === 'framed') { if (x === 0 || y === 0 || x === 15 || y === 15) l -= .28; else if (x === 1 || y === 1) l += .1; }
        else if (o === 'holey') { if (hash2(x >> 1, y >> 1, ctx.s + 45) > .8) a = 0; }
        else if (o === 'rough') l += (hash2(x, y, ctx.s + 46) - .5) * .22;
      }
      if (cracks.indexOf(x + y * 16) >= 0) l -= .38;
      if (stamp && x >= 4 && x < 12 && y >= 4 && y < 12 && stamp[y - 4][x - 4] === 'X') { col = (spec.stampColor || B).slice(); l = 0; a = Math.max(a, .9); }
      if (ov.indexOf('smooth') >= 0) l *= .45;
      const k = 1 + l, i4 = (x + y * T) * 4;
      out[i4] = col[0] * k; out[i4 + 1] = col[1] * k; out[i4 + 2] = col[2] * k;
      out[i4 + 3] = a === 0 ? 0 : clamp(a * alpha, 0, 1) * 255;
    }
    return out;
  };

  /* ---------- the words the Forge understands ---------- */
  const COLORS = {
    red: '#d83a34', crimson: '#b0122a', scarlet: '#e8301c', maroon: '#7a1f2b', ruby: '#c9184a', cherry: '#c81d4a',
    orange: '#f08a24', tangerine: '#ff9a3c', amber: '#f5a623', peach: '#ffb48a', coral: '#ff6f61', rust: '#b0541f',
    yellow: '#f4d03f', gold: '#e9b824', golden: '#e9b824', lemon: '#fff04d', mustard: '#c9a227', cream: '#f5ecd2',
    green: '#4caf50', lime: '#a4de02', emerald: '#1fa66a', mint: '#98e6c0', olive: '#7a8b2a', forest: '#2c6e3a', jade: '#3fa887',
    blue: '#3a78e0', navy: '#1c2f6b', azure: '#2f9bff', sky: '#7ec8f5', cyan: '#22c9d6', aqua: '#3fd9c9', teal: '#1f8a8a', turquoise: '#30cfc0', sapphire: '#1c4fc4', cobalt: '#2148b8',
    purple: '#8e44c9', violet: '#7a3fe0', indigo: '#4b2e9e', lavender: '#b9a4f0', magenta: '#d62fc0', plum: '#6e2a6a', amethyst: '#9b5de5', lilac: '#c8a8e8',
    pink: '#f277b4', rose: '#e8567f', fuchsia: '#f032a8', salmon: '#fa8072', bubblegum: '#ff8ad1',
    brown: '#8b5a2b', tan: '#c9a26b', beige: '#dcc9a3', chocolate: '#5c3317', caramel: '#b9722d', bronze: '#a9712c', copper: '#c46a36', khaki: '#b8a871',
    white: '#f2f2f2', ivory: '#f3ecd8', snow: '#f4f9ff', black: '#1b1b20', gray: '#8a8d93', grey: '#8a8d93', silver: '#c2c8d0', charcoal: '#3a3d44', slate: '#5f6b7a'
  };
  /* behaviors: what a block can DO */
  const PROP_INFO = {
    glow: { icon: '💡', text: 'Glows and lights up blocks around it' },
    bouncy: { icon: '🦘', text: 'Bounces you into the air' },
    slippery: { icon: '⛸️', text: 'Slippery to walk on' },
    sticky: { icon: '🍯', text: 'Sticky: slows you down' },
    speedy: { icon: '⚡', text: 'Speeds you up' },
    liquid: { icon: '🌊', text: 'A liquid you can swim through' },
    clear: { icon: '🪟', text: 'See-through' },
    ghost: { icon: '👻', text: 'You can walk right through it' },
    falls: { icon: '⬇️', text: 'Falls if nothing holds it up' },
    explosive: { icon: '💥', text: 'Explodes when you break it' },
    sparkle: { icon: '✨', text: 'Gives off sparkles' },
    smoke: { icon: '💨', text: 'Gives off smoke' },
    bubbles: { icon: '🫧', text: 'Gives off bubbles' },
    animated: { icon: '🎞️', text: 'Its picture moves' },
    launch: { icon: '🚀', text: 'Launches you sky high' },
    teleport: { icon: '🌀', text: 'Step on it to zip to the nearest other one' },
    floaty: { icon: '🎈', text: 'Makes you light: big slow floaty jumps' },
    climb: { icon: '🧗', text: 'You can climb up its sides' },
    vanish: { icon: '🫥', text: 'Vanishes when you step on it, then comes back' },
    music: { icon: '🎵', text: 'Plays a note when you step on it (higher up = higher note)' },
    fan: { icon: '🌬️', text: 'Blows you up into the air' },
    grow: { icon: '🌱', text: 'Slowly grows taller by itself' },
    tasty: { icon: '🍪', text: 'Creatures come over to eat it' },
    scary: { icon: '😱', text: 'Creatures stay away from it' },
    prickly: { icon: '🌵', text: 'Ouch! Pokes you and knocks you back' },
    checkpoint: { icon: '🚩', text: 'Step on it to set your home. Press R to zip back' },
    confetti: { icon: '🎉', text: 'Throws confetti' },
    hearts: { icon: '💕', text: 'Gives off little hearts' },
    drip: { icon: '💧', text: 'Drips from underneath' },
    flames: { icon: '🔥', text: 'Has flames on top' }
  };
  /* short names for the buttons in the designer */
  PL.PROP_NAMES = { glow: 'Glow', bouncy: 'Bouncy', slippery: 'Slippery', sticky: 'Sticky', speedy: 'Speedy', liquid: 'Liquid', clear: 'See-through', ghost: 'Walk-through', falls: 'Falls', explosive: 'Explosive', sparkle: 'Sparkles', smoke: 'Smoke', bubbles: 'Bubbles', animated: 'Moving picture',
    launch: 'Launch pad', teleport: 'Teleport', floaty: 'Floaty', climb: 'Climbable', vanish: 'Vanishing', music: 'Musical', fan: 'Fan', grow: 'Grows', tasty: 'Tasty', scary: 'Scary', prickly: 'Prickly', checkpoint: 'Checkpoint', confetti: 'Confetti', hearts: 'Hearts', drip: 'Drips', flames: 'Flames' };
  PL.PROP_INFO = PROP_INFO;
  const PROPS = {
    glow: ['glow', 'glowing', 'glowy', 'glows', 'light', 'lit', 'lamp', 'lantern', 'bright', 'neon', 'luminous', 'radiant', 'shining', 'torch', 'bulb', 'laser', 'radioactive', 'nuclear', 'plasma', 'electric', 'energy', 'sun', 'solar'],
    bouncy: ['bouncy', 'bounce', 'bounces', 'bouncing', 'trampoline', 'spring', 'springy', 'rubber', 'rubbery', 'jump', 'jumpy', 'boing'],
    slippery: ['slippery', 'slip', 'slick', 'slides', 'slide', 'sliding', 'icy', 'frozen', 'greasy', 'oily', 'soapy', 'skate'],
    sticky: ['sticky', 'stick', 'gooey', 'goo', 'gluey', 'glue', 'tar', 'syrup', 'gum', 'quicksand', 'swamp', 'slow', 'web', 'cobweb'],
    speedy: ['speedy', 'speed', 'fast', 'turbo', 'zoom', 'boost', 'booster', 'quick', 'racing', 'conveyor', 'rocket', 'nitro', 'dash'],
    liquid: ['liquid', 'watery', 'pool', 'ocean', 'sea', 'river', 'lake', 'juice', 'soda', 'potion', 'soup', 'milk', 'swim', 'swimmable', 'molten', 'melted', 'runny'],
    clear: ['clear', 'seethrough', 'transparent', 'translucent', 'invisible', 'window', 'crystalline'],
    ghost: ['ghost', 'ghostly', 'phantom', 'spooky', 'hologram', 'holographic', 'illusion', 'fake', 'passable', 'walkthrough', 'mist', 'fog', 'foggy', 'misty', 'vapor', 'shadow', 'spirit'],
    falls: ['falling', 'falls', 'fall', 'heavy', 'loose', 'crumbly', 'crumbling', 'dust', 'dusty', 'powder', 'avalanche', 'gravity'],
    explosive: ['explosive', 'explode', 'explodes', 'exploding', 'explosion', 'tnt', 'dynamite', 'bomb', 'boom', 'kaboom', 'firework', 'fireworks', 'volatile', 'blast'],
    sparkle: ['sparkle', 'sparkly', 'sparkles', 'sparkling', 'glitter', 'glittery', 'glittering', 'twinkle', 'twinkling', 'magic', 'magical', 'fairy', 'enchanted', 'shimmer', 'shimmering', 'pixie', 'stardust', 'unicorn', 'wizard'],
    smoke: ['smoke', 'smoky', 'smoking', 'steam', 'steaming', 'steamy', 'smoldering', 'burning', 'ash', 'chimney', 'exhaust'],
    bubbles: ['bubble', 'bubbles', 'bubbly', 'bubbling', 'fizzy', 'fizz', 'boiling', 'foam', 'foamy', 'soap'],
    animated: ['animated', 'moving', 'flowing', 'pulsing', 'pulse', 'flickering', 'flicker', 'swirling', 'wavy', 'alive', 'living', 'shifting'],
    launch: ['launch', 'launcher', 'launchpad', 'launching', 'launches', 'catapult', 'cannon', 'geyser', 'superjump', 'jetpack'],
    teleport: ['teleport', 'teleporter', 'teleporting', 'teleports', 'portal', 'warp', 'wormhole', 'zap'],
    floaty: ['floaty', 'float', 'floating', 'floats', 'weightless', 'antigravity', 'lowgravity', 'moonwalk', 'balloon', 'feather', 'feathery', 'helium'],
    climb: ['climb', 'climbable', 'climbing', 'climbs', 'ladder', 'rope', 'scaffold', 'grip', 'grippy'],
    vanish: ['vanish', 'vanishing', 'vanishes', 'disappearing', 'disappears', 'disappear', 'trap', 'trapdoor', 'fragile', 'breakaway', 'flimsy'],
    music: ['music', 'musical', 'note', 'notes', 'piano', 'xylophone', 'drum', 'bell', 'song', 'singing', 'melody', 'jukebox', 'instrument', 'chime'],
    fan: ['fan', 'wind', 'windy', 'updraft', 'blower', 'vent', 'breeze', 'breezy', 'tornado', 'whirlwind', 'gust', 'blowing'],
    grow: ['grow', 'grows', 'growing', 'sprout', 'sprouting', 'beanstalk', 'bamboo', 'spreading'],
    tasty: ['tasty', 'yummy', 'delicious', 'food', 'treat', 'treats', 'snack', 'bait', 'feeder', 'kibble'],
    scary: ['scary', 'scarecrow', 'creepy', 'terrifying', 'frightening', 'repellent'],
    prickly: ['prickly', 'thorny', 'thorns', 'thorn', 'ouch', 'sharp', 'spiky', 'spikes', 'spike', 'stinging', 'needles', 'pointy'],
    checkpoint: ['checkpoint', 'home', 'spawn', 'respawn', 'savepoint', 'flagpole', 'base', 'bed'],
    confetti: ['confetti', 'celebration', 'celebrate', 'birthday', 'pinata'],
    hearts: ['hearts', 'lovey', 'cupid', 'kisses', 'lovely'],
    drip: ['drip', 'dripping', 'drippy', 'drips', 'leaky', 'leaking', 'melting', 'raining', 'rainy', 'wet', 'soggy'],
    flames: ['flaming', 'ablaze', 'blazing', 'onfire', 'embers', 'campfire', 'bonfire']
  };
  /* looks that can be layered on top of any block */
  const OVERLAYS = {
    cracked: ['cracked', 'cracks', 'broken', 'ancient', 'old', 'ruined', 'ruins', 'shattered', 'damaged', 'weathered'],
    mossy: ['mossy', 'moss', 'overgrown', 'vines', 'viney', 'jungle', 'ancient', 'ruins'],
    rusty: ['rusty', 'rusted', 'corroded'],
    sparkly: ['sparkly', 'sparkle', 'sparkles', 'sparkling', 'glitter', 'glittery', 'glittering', 'twinkling', 'jeweled', 'bedazzled', 'stardust'],
    frosty: ['frosty', 'frost', 'frosted', 'frozen', 'icy', 'snowy', 'wintry'],
    dirty: ['dirty', 'muddy', 'grimy', 'stained', 'filthy'],
    shiny: ['shiny', 'polished', 'glossy', 'chrome', 'mirror', 'reflective', 'gleaming'],
    striped: ['striped', 'stripy', 'stripey', 'zebra', 'tiger', 'banded'],
    spotted: ['spotted', 'spotty', 'polka', 'dotted', 'leopard', 'cheetah', 'ladybug', 'freckled'],
    glowcore: ['core', 'reactor', 'pulsing', 'radioactive', 'nuclear', 'energy', 'power', 'powered'],
    framed: ['framed', 'crate', 'box', 'boxed', 'bordered', 'panel', 'block'],
    holey: ['holey', 'holes', 'grate', 'grid', 'mesh', 'net', 'lattice', 'fence', 'cage'],
    rough: ['rough', 'bumpy', 'gritty', 'grainy', 'coarse', 'jagged'],
    smooth: ['smooth', 'soft', 'silky', 'flat', 'clean', 'plain', 'simple']
  };
  const STAMP_WORDS = { heart: ['heart', 'hearts', 'love', 'valentine'], star: ['star', 'starred'], smile: ['smile', 'smiley', 'smiling', 'face', 'happy', 'emoji'], skull: ['skull', 'skulls', 'skeleton', 'pirate', 'danger', 'poison', 'toxic', 'deadly'], flower: ['flower', 'flowers', 'flowery', 'floral', 'daisy', 'blossom'], bolt: ['lightning', 'bolt', 'thunder', 'zap', 'shock', 'voltage'], eye: ['eye', 'eyes', 'eyeball', 'watching'], moon: ['moon', 'lunar', 'crescent'], arrow: ['arrow', 'arrows'], paw: ['paw', 'paws', 'pawprint', 'cat', 'dog', 'kitty', 'puppy'], cross: ['plus', 'medic', 'health', 'healing', 'hospital'], diamond: ['rune', 'runes', 'symbol', 'sigil', 'glyph'] };
  /* things: a look, starting colors, and sometimes behaviors */
  const TH = (pattern, c1, c2, props, extra) => Object.assign({ pattern, c1, c2, props: props || [] }, extra || {});
  const THINGS = {
    stone: TH('stone', '#8b8f96', '#6f737a'), gravel: TH('dirt', '#8f8d8a', '#5e5c5a', ['falls']), pebbles: TH('dirt', '#8f8d8a', '#5e5c5a', ['falls']), rock: TH('stone', '#85807a', '#6a655f'), rocky: TH('stone', '#85807a', '#6a655f'), cobblestone: TH('tiles', '#8b8f96', '#5b5e64'), cobble: TH('tiles', '#8b8f96', '#5b5e64'), boulder: TH('stone', '#7d7a76', '#5f5c58'), granite: TH('stone', '#a08a84', '#6e5d59'), concrete: TH('plain', '#a3a6a8', '#8b8e90'), cement: TH('plain', '#a3a6a8', '#8b8e90'), asphalt: TH('sand', '#3c3e43', '#55585e'),
    brick: TH('brick', '#b5503c', '#d9cfc0'), bricks: TH('brick', '#b5503c', '#d9cfc0'), wall: TH('brick', '#a8a29a', '#6f6a63'), castle: TH('brick', '#9a9ca3', '#5e6068'),
    wood: TH('plank', '#b98a4e', '#7a5527'), wooden: TH('plank', '#b98a4e', '#7a5527'), plank: TH('plank', '#b98a4e', '#7a5527'), planks: TH('plank', '#b98a4e', '#7a5527'), board: TH('plank', '#b98a4e', '#7a5527'), timber: TH('plank', '#a87a40', '#6b4a20'), oak: TH('plank', '#b98a4e', '#7a5527'), bamboo: TH('plank', '#b9c46a', '#7f8a3a'),
    log: TH('bark', '#7a5a34', '#4e3820', [], { faces: { top: { pattern: 'rings', c1: '#4e3820', c2: '#c9a26b' }, bottom: { pattern: 'rings', c1: '#4e3820', c2: '#c9a26b' } } }), bark: TH('bark', '#7a5a34', '#4e3820'), tree: TH('bark', '#7a5a34', '#4e3820'), trunk: TH('bark', '#7a5a34', '#4e3820'),
    leaf: TH('leaves', '#3f9a3c', '#2a6e2a'), leaves: TH('leaves', '#3f9a3c', '#2a6e2a'), leafy: TH('leaves', '#3f9a3c', '#2a6e2a'), bush: TH('leaves', '#3f9a3c', '#2a6e2a'), hedge: TH('leaves', '#358a3a', '#22602a'),
    grass: TH('grasstop', '#5fae3e', '#7fc653'), grassy: TH('grasstop', '#5fae3e', '#7fc653'), turf: TH('grasstop', '#5fae3e', '#7fc653'), lawn: TH('grasstop', '#5fae3e', '#7fc653'),
    dirt: TH('dirt', '#8a6238', '#5e4124'), soil: TH('dirt', '#6e4c2a', '#4a321a'), earth: TH('dirt', '#8a6238', '#5e4124'), mud: TH('dirt', '#5e4630', '#3d2c1c', ['sticky']), clay: TH('plain', '#b9785a', '#99604a'),
    sand: TH('sand', '#e3d199', '#bfa868', ['falls']), sandy: TH('sand', '#e3d199', '#bfa868'), beach: TH('sand', '#ecdca8', '#c9b478'), desert: TH('sand', '#e0bb72', '#b8904a'), sandstone: TH('tiles', '#dcc68a', '#b89c5a'),
    crystal: TH('crystal', '#9b7bf0', '#e0d2ff'), crystals: TH('crystal', '#9b7bf0', '#e0d2ff'), gem: TH('crystal', '#3fd0c9', '#d8fffb'), gems: TH('crystal', '#3fd0c9', '#d8fffb'), jewel: TH('crystal', '#e04a8a', '#ffd8ea'), gemstone: TH('crystal', '#3fd0c9', '#d8fffb'), quartz: TH('crystal', '#eee6e2', '#ffffff'), prism: TH('crystal', '#bfe8ff', '#ffffff'),
    diamond: TH('crystal', '#7fe6f0', '#e8ffff'), emerald: TH('crystal', '#1fa66a', '#9ff0c4'), ruby: TH('crystal', '#c9184a', '#ff9ab8'), sapphire: TH('crystal', '#1c4fc4', '#9ab8ff'), amethyst: TH('crystal', '#9b5de5', '#e0c8ff'), opal: TH('crystal', '#c8e8e0', '#f0c8e8'), topaz: TH('crystal', '#f0a830', '#ffe8a8'),
    obsidian: TH('stone', '#221a30', '#3a2a55', [], { overlays: ['shiny'] }),
    metal: TH('metal', '#a9b0ba', '#6f7680'), metallic: TH('metal', '#a9b0ba', '#6f7680'), steel: TH('metal', '#9aa4b0', '#606a76'), iron: TH('metal', '#b8b4ae', '#7a7670'), titanium: TH('metal', '#c4ccd4', '#8088a0'), aluminum: TH('metal', '#d0d4d8', '#9a9ea2'), armor: TH('metal', '#8a94a0', '#505a66'), robot: TH('metal', '#a9b0ba', '#3fd0ff'), machine: TH('metal', '#8a9098', '#f0a830'),
    gold: TH('metal', '#f2c230', '#b88a10'), golden: TH('metal', '#f2c230', '#b88a10'), treasure: TH('metal', '#f2c230', '#b88a10', ['sparkle']), silver: TH('metal', '#d0d6de', '#8a9098'), copper: TH('metal', '#c8743c', '#8a4a20'), bronze: TH('metal', '#b0803a', '#70501c'), platinum: TH('metal', '#dfe3e6', '#9aa0a8'), coin: TH('metal', '#f2c230', '#b88a10'),
    glass: TH('glass', '#bfe6f5', '#ffffff', ['clear'], { alpha: 1 }), mirror: TH('metal', '#d8e8f0', '#a0b8c8', [], { overlays: ['shiny'] }),
    water: TH('liquid', '#2f7fe0', '#bfe0ff', ['liquid', 'animated'], { alpha: .62 }), wave: TH('liquid', '#2f7fe0', '#bfe0ff', ['animated']), waves: TH('liquid', '#2f7fe0', '#bfe0ff', ['animated']), rain: TH('liquid', '#5a9ae8', '#d0e8ff', ['animated']),
    lava: TH('lava', '#ffb020', '#7a1408', ['glow', 'liquid', 'animated', 'smoke'], { glowColor: '#ff7a1a' }), magma: TH('lava', '#ff9a20', '#4a0c08', ['glow', 'animated'], { glowColor: '#ff6a1a' }), volcano: TH('lava', '#ff9a20', '#3a2a28', ['glow', 'animated', 'smoke'], { glowColor: '#ff6a1a' }), volcanic: TH('lava', '#ff9a20', '#3a2a28', ['glow', 'animated'], { glowColor: '#ff6a1a' }),
    fire: TH('fire', '#c81e0a', '#ffe060', ['glow', 'animated', 'smoke', 'ghost'], { glowColor: '#ff8a2a' }), flame: TH('fire', '#c81e0a', '#ffe060', ['glow', 'animated', 'ghost'], { glowColor: '#ff8a2a' }), flames: TH('fire', '#c81e0a', '#ffe060', ['glow', 'animated', 'ghost'], { glowColor: '#ff8a2a' }), fiery: TH('fire', '#c81e0a', '#ffe060', ['glow', 'animated'], { glowColor: '#ff8a2a' }), flaming: TH('fire', '#c81e0a', '#ffe060', ['glow', 'animated'], { glowColor: '#ff8a2a' }), ember: TH('lava', '#ff8a20', '#2a1a18', ['glow', 'animated'], { glowColor: '#ff6a1a' }), hot: TH('lava', '#ff9a20', '#7a1408', ['glow', 'animated'], { glowColor: '#ff6a1a' }),
    ice: TH('ice', '#a8dcf5', '#ffffff', ['slippery']), glacier: TH('ice', '#8fd0f0', '#ffffff', ['slippery']), snow: TH('snow', '#f4f9ff', '#cfe4f5'), snowy: TH('snow', '#f4f9ff', '#cfe4f5'), icicle: TH('ice', '#a8dcf5', '#ffffff', ['slippery']),
    cloud: TH('cloud', '#f6f8fb', '#d5dde8', ['ghost']), clouds: TH('cloud', '#f6f8fb', '#d5dde8', ['ghost']), cloudy: TH('cloud', '#f6f8fb', '#d5dde8'), fluffy: TH('cloud', '#f6f8fb', '#d5dde8'), cotton: TH('cloud', '#f6f8fb', '#e0e4ea'), marshmallow: TH('cloud', '#fbf6f2', '#eedfd6', ['bouncy']), pillow: TH('cloud', '#f6f2fb', '#dcd0ec', ['bouncy']), wool: TH('fur', '#eeeeee', '#cfcfcf'), cushion: TH('woven', '#c85a6a', '#8a2a3a', ['bouncy']),
    slime: TH('slime', '#6fd04a', '#2f7a22', ['bouncy', 'sticky'], { alpha: .82 }), slimy: TH('slime', '#6fd04a', '#2f7a22', ['sticky'], { alpha: .82 }), jelly: TH('slime', '#e8507a', '#8a1c3a', ['bouncy'], { alpha: .8 }), jello: TH('slime', '#e8507a', '#8a1c3a', ['bouncy'], { alpha: .8 }), gel: TH('slime', '#4ac0e8', '#1a6a8a', ['bouncy'], { alpha: .8 }), gelatin: TH('slime', '#e8a030', '#8a5010', ['bouncy'], { alpha: .8 }), ooze: TH('slime', '#8ae030', '#3a6a10', ['sticky'], { alpha: .85 }), blob: TH('slime', '#6fd04a', '#2f7a22', ['bouncy'], { alpha: .85 }),
    honey: TH('honeycomb', '#f0a820', '#a86408', ['sticky']), honeycomb: TH('honeycomb', '#f0a820', '#a86408'), beehive: TH('honeycomb', '#e8b040', '#8a5a10'), hive: TH('honeycomb', '#e8b040', '#8a5a10'), hexagon: TH('honeycomb', '#7a8a9a', '#3a4450'), hex: TH('honeycomb', '#7a8a9a', '#3a4450'),
    galaxy: TH('stars', '#2a1a55', '#ffffff', ['animated'], { c3: '#7a3fc0' }), space: TH('stars', '#10102a', '#ffffff', ['animated']), cosmic: TH('stars', '#2a1a55', '#f0d8ff', ['animated']), nebula: TH('stars', '#4a1a6a', '#ffd8f8', ['animated']), starry: TH('stars', '#14183a', '#fff8c8', ['animated']), stars: TH('stars', '#14183a', '#fff8c8', ['animated']), night: TH('stars', '#0e1230', '#e8ecff', ['animated']), universe: TH('stars', '#1a1040', '#ffffff', ['animated']), void: TH('stars', '#08060f', '#8a5ae0', ['animated', 'ghost']), alien: TH('scales', '#5ae08a', '#1a6a3a', ['glow']),
    circuit: TH('circuit', '#1f5a3a', '#f0c040', ['animated']), circuits: TH('circuit', '#1f5a3a', '#f0c040', ['animated']), computer: TH('circuit', '#2a3440', '#3fe0a0', ['animated']), tech: TH('circuit', '#26303c', '#3fc8ff', ['animated']), techno: TH('circuit', '#26303c', '#3fc8ff', ['animated']), cyber: TH('circuit', '#1a1030', '#f03fd0', ['animated', 'glow']), digital: TH('circuit', '#102030', '#3fff8a', ['animated']), chip: TH('circuit', '#1f5a3a', '#f0c040', ['animated']), wire: TH('circuit', '#3a3a40', '#f08030', ['animated']), wires: TH('circuit', '#3a3a40', '#f08030', ['animated']), matrix: TH('circuit', '#061408', '#3fff5a', ['animated', 'glow']), code: TH('circuit', '#0c1420', '#5affb0', ['animated']),
    rainbow: TH('rainbow', '#ff5a5a', '#5a8aff', ['animated']), prismatic: TH('rainbow', '#ff5a5a', '#5a8aff', ['animated']), disco: TH('rainbow', '#ff5a5a', '#5a8aff', ['animated', 'glow', 'sparkle'], { overlays: ['sparkly'] }), party: TH('rainbow', '#ff5a5a', '#5a8aff', ['animated', 'sparkle']), tie: TH('swirl', '#f03f8a', '#3fc0f0'),
    cheese: TH('cheese', '#f5c542', '#c8922a'), swiss: TH('cheese', '#f5dc82', '#c8a84a'), sponge: TH('cheese', '#e8d040', '#a88a10', ['bouncy']), moon: TH('cheese', '#c8c8cc', '#9a9aa0'), crater: TH('cheese', '#b0a8a0', '#807870'), asteroid: TH('cheese', '#8a7a6e', '#5a4e46'),
    candy: TH('stripes', '#f04a6a', '#ffffff'), peppermint: TH('swirl', '#e8304a', '#ffffff'), lollipop: TH('swirl', '#f05aa8', '#ffe85a'), cane: TH('stripes', '#e8304a', '#ffffff'), licorice: TH('stripes', '#1c1c20', '#c8203a'), gumdrop: TH('slime', '#a84ae0', '#5a1a8a', ['bouncy']),
    chocolate: TH('tiles', '#6a3c1c', '#3e2210'), fudge: TH('tiles', '#4e2a14', '#2e180a'), cookie: TH('dots', '#d4a25a', '#5a3214'), brownie: TH('dirt', '#5a3418', '#3a200e'), cake: TH('plain', '#f0d8a0', '#e8a0b8', [], { cap: '#ff9ac0', faces: { top: { pattern: 'dots', c1: '#ff9ac0', c2: '#ffffff' } } }), cupcake: TH('plain', '#d8a868', '#ff9ac0', [], { cap: '#ff9ac0', faces: { top: { pattern: 'dots', c1: '#ff9ac0', c2: '#ffe85a' } } }), donut: TH('dots', '#f08ab8', '#ffe85a'), sprinkles: TH('dots', '#fff0f5', '#f04a8a', [], { overlays: ['sparkly'] }), icing: TH('cloud', '#ffd8e8', '#ffb0d0'), frosting: TH('cloud', '#ffd8e8', '#ffb0d0'), waffle: TH('tiles', '#e0a848', '#a87020'), pizza: TH('dots', '#f0c048', '#c8301c'), bread: TH('sand', '#d8a860', '#a87830'), toast: TH('sand', '#c89048', '#8a5a20'), popcorn: TH('cloud', '#fff4c8', '#f0d070'), pancake: TH('plain', '#e0b060', '#a87020', [], { cap: '#8a4a10' }), watermelon: TH('stripes', '#2f8a3a', '#1c5a24', [], { faces: { top: { pattern: 'dots', c1: '#f04a5a', c2: '#1c1c1c' } } }), melon: TH('stripes', '#2f8a3a', '#1c5a24'), pumpkin: TH('stripes', '#f08a1c', '#c8660c', [], { stamp: 'smile', stampColor: '#2a1a08' }), bacon: TH('stripes', '#c8403a', '#f0c8a8'), meat: TH('marble', '#c8403a', '#f0c8c0'), noodle: TH('woven', '#f0d888', '#c8a848'), noodles: TH('woven', '#f0d888', '#c8a848'), spaghetti: TH('woven', '#f0d888', '#c8303a'),
    marble: TH('marble', '#eceae6', '#8a8d93'), granite2: TH('stone', '#a08a84', '#6e5d59'), tile: TH('tiles', '#e8e4dc', '#9a968e'), tiles: TH('tiles', '#e8e4dc', '#9a968e'), tiled: TH('tiles', '#e8e4dc', '#9a968e'), floor: TH('tiles', '#c8b89a', '#7a6e5a'), bathroom: TH('tiles', '#d8f0f5', '#8ab0b8'), pavement: TH('tiles', '#9a9da2', '#6a6d72'), path: TH('tiles', '#b8a888', '#7a6e58'), road: TH('sand', '#3c3e43', '#f0d040', [], { overlays: ['striped'] }),
    checker: TH('checker', '#f0f0f0', '#202024'), checkered: TH('checker', '#f0f0f0', '#202024'), checkerboard: TH('checker', '#f0f0f0', '#202024'), chess: TH('checker', '#f0e8d8', '#3a2a1c'), plaid: TH('checker', '#c8303a', '#1c3a2a'), racing2: TH('checker', '#f0f0f0', '#202024'), flag: TH('checker', '#f0f0f0', '#202024'),
    stripes: TH('stripes', '#f0f0f0', '#e84a4a'), stripe: TH('stripes', '#f0f0f0', '#e84a4a'), dots: TH('dots', '#f0f0f0', '#e84a8a'), dot: TH('dots', '#f0f0f0', '#e84a8a'), spots: TH('dots', '#f0f0f0', '#2a2a2a'), swirl: TH('swirl', '#8a4ae0', '#f0c8ff', ['animated']), swirly: TH('swirl', '#8a4ae0', '#f0c8ff', ['animated']), spiral: TH('swirl', '#3a8ae0', '#c8f0ff', ['animated']), portal: TH('swirl', '#7a2ae0', '#f08aff', ['animated', 'glow', 'ghost', 'sparkle']), vortex: TH('swirl', '#2a1a6a', '#8ac8ff', ['animated', 'glow']), hypno: TH('swirl', '#f0f0f0', '#1c1c20', ['animated']), tornado: TH('swirl', '#8a9098', '#d8dce0', ['animated']),
    scales: TH('scales', '#3fa878', '#1c5a3e'), scaly: TH('scales', '#3fa878', '#1c5a3e'), dragon: TH('scales', '#c8303a', '#f0a830'), snake: TH('scales', '#6aa83a', '#2a4a14'), lizard: TH('scales', '#5ab04a', '#2a5a1c'), fish: TH('scales', '#4a9ae0', '#c8e8ff'), mermaid: TH('scales', '#3fd0b8', '#a84ae0', ['sparkle']), dinosaur: TH('scales', '#5a8a3a', '#2a4a1c'), dino: TH('scales', '#5a8a3a', '#2a4a1c'), reptile: TH('scales', '#5a8a3a', '#2a4a1c'), roof: TH('scales', '#b0503a', '#6a2a1c'), shingles: TH('scales', '#6a5a50', '#3a302a'), feather: TH('scales', '#f0f0f5', '#b8c0d0'), feathers: TH('scales', '#f0f0f5', '#b8c0d0'),
    fur: TH('fur', '#b8834a', '#7a5226'), furry: TH('fur', '#b8834a', '#7a5226'), fuzzy: TH('fur', '#c89ad0', '#8a5a98'), hairy: TH('fur', '#6a4a2a', '#3a2814'), carpet: TH('fur', '#b03a4a', '#7a1c2a'), rug: TH('woven', '#b03a4a', '#f0d080'), hay: TH('fur', '#e0c050', '#a88a20'), straw: TH('fur', '#e0c868', '#a89030'), bear: TH('fur', '#7a5230', '#4a3018'), monster: TH('fur', '#7a4ae0', '#3a1c8a', [], { stamp: 'eye', stampColor: '#ffffff' }), wolf: TH('fur', '#8a8d93', '#5a5d63'),
    woven: TH('woven', '#c8a868', '#8a6a30'), basket: TH('woven', '#c8a868', '#8a6a30'), wicker: TH('woven', '#c8a868', '#8a6a30'), cloth: TH('woven', '#d8d0c0', '#a89a80'), fabric: TH('woven', '#6a8ac8', '#3a5a98'), denim: TH('woven', '#3a5a98', '#1c3060'), knit: TH('woven', '#c85a6a', '#8a2a3a'), sweater: TH('woven', '#c85a6a', '#f0e8d8'), rope: TH('woven', '#c8a868', '#8a6a30'), chain: TH('woven', '#a0a8b0', '#50585e'), leather: TH('dirt', '#7a4a26', '#5a3418'),
    bone: TH('plain', '#ece4d0', '#b8ac90', [], { overlays: ['cracked'] }), bones: TH('plain', '#ece4d0', '#b8ac90', [], { stamp: 'skull', stampColor: '#3a342a' }), fossil: TH('stone', '#b8a888', '#7a6e58', [], { stamp: 'skull', stampColor: '#5a5040' }), paper: TH('plain', '#f5f0e0', '#d8d0b8'), cardboard: TH('plank', '#c8a070', '#9a7848'), plastic: TH('plain', '#e84a4a', '#b82a2a', [], { overlays: ['shiny', 'smooth'] }), lego: TH('dots', '#e83a3a', '#f05a5a'), toy: TH('dots', '#3a8ae8', '#f0d040'), balloon: TH('plain', '#e83a5a', '#ff8aa0', ['bouncy'], { overlays: ['shiny', 'smooth'] }), bubblewrap: TH('dots', '#d8ecf5', '#ffffff', ['bouncy']), tnt: TH('stripes', '#d8302a', '#f0f0f0', ['explosive'], { stamp: 'bolt', stampColor: '#201010' }), dynamite: TH('stripes', '#d8302a', '#f0f0f0', ['explosive'], { stamp: 'bolt', stampColor: '#201010' }), bomb: TH('metal', '#2a2a30', '#101014', ['explosive'], { stamp: 'skull', stampColor: '#f0f0f0' }),
    moss: TH('grasstop', '#4a8a3a', '#6aa84a'), coral: TH('cheese', '#ff7a6a', '#c84a3a'), mushroom: TH('dots', '#d8303a', '#f8f0e8'), cactus: TH('stripes', '#3f9a4a', '#2a7a34', [], { overlays: ['rough'] }), vine: TH('leaves', '#3f9a3c', '#2a6e2a'), seaweed: TH('leaves', '#2a8a5a', '#1c5a3a'), web2: TH('woven', '#e8e8f0', '#a0a0b0'), ghost: TH('cloud', '#e8f0ff', '#b0c0e8', ['ghost', 'glow'], { alpha: .7, stamp: 'eye', stampColor: '#202840' }), pumpkin2: TH('stripes', '#f08a1c', '#c8660c'), zombie: TH('dirt', '#6a8a4a', '#3a4a2a', [], { overlays: ['cracked'] }), blood: TH('liquid', '#a8101c', '#e8404a', ['liquid'], { alpha: .85 }), acid: TH('liquid', '#a8f020', '#f0ff8a', ['liquid', 'glow', 'bubbles', 'animated'], { alpha: .75 }), poison: TH('liquid', '#8a2ac8', '#d88aff', ['liquid', 'bubbles', 'animated'], { alpha: .78 }), oil: TH('liquid', '#18181e', '#5a4a8a', ['liquid', 'slippery'], { alpha: .92 }), swamp2: TH('liquid', '#4a6a2a', '#8aa84a', ['liquid', 'sticky'], { alpha: .85 }),
    lightning: TH('plain', '#f8f0a0', '#ffffff', ['glow', 'sparkle'], { stamp: 'bolt', stampColor: '#3a78e0' }), sun2: TH('plain', '#ffd83a', '#ff9a1c', ['glow']), star2: TH('plain', '#ffe85a', '#fff8c8', ['glow', 'sparkle']), aurora: TH('liquid', '#3fe0a8', '#a85af0', ['glow', 'animated']), neon2: TH('plain', '#f03fd0', '#ffffff', ['glow'])
  };
  ['granite2', 'racing2', 'web2', 'pumpkin2', 'swamp2', 'sun2', 'star2', 'neon2'].forEach(k => delete THINGS[k]);
  const TONES = { dark: [0, 0, -.2], deep: [0, .1, -.16], shadow: [0, -.1, -.22], midnight: [0, 0, -.26], light: [0, 0, .16], pale: [0, -.25, .2], pastel: [0, -.3, .2], faded: [0, -.4, .1], dull: [0, -.4, 0], bright: [0, .2, .06], vivid: [0, .3, 0], neon: [0, .5, .06], hot: [0, .2, 0], electric: [0, .4, .05], baby: [0, -.2, .2], royal: [0, .2, -.08] };
  const SKIP = new Set(('pad a an the of and or with that this it its is are be to in on for from into like as at by my your made make makes making want block blocks cube material thing stuff very really super so too kind some has have will can when you i me one two up down out but not no yes please called named new big little small cool awesome epic best texture pattern color colored colour coloured looks look looking which who what through around over under walk stand touch step them they also just get gets lets let does do every all any off there here then than more most much many while if').split(' '));
  const PLACE = new Set('floor wall tile tiles tiled path road pavement castle toy machine board flag block'.split(' '));
  const GENERIC = new Set('scales scaly stripes stripe dots dot spots swirl swirly spiral checker checkered checkerboard fur furry fuzzy hairy woven cloth fabric metal metallic stone rock rocky wood wooden plank planks crystal crystals gem gems hot fiery flaming snowy sandy cloudy fluffy leafy grassy slimy starry'.split(' '));
  PL.vocab = { COLORS, PROPS, OVERLAYS, THINGS, STAMP_WORDS, TONES };

  function stem(w) {       // try a few simple endings so "bricks", "glowing" and "bouncier" still match
    const tries = [w];
    if (w.endsWith('ies')) tries.push(w.slice(0, -3) + 'y');
    if (w.endsWith('es')) tries.push(w.slice(0, -2));
    if (w.endsWith('s')) tries.push(w.slice(0, -1));
    if (w.endsWith('ing')) tries.push(w.slice(0, -3), w.slice(0, -3) + 'e');
    if (w.endsWith('ed')) tries.push(w.slice(0, -2), w.slice(0, -1));
    if (w.endsWith('ish')) tries.push(w.slice(0, -3));
    if (w.endsWith('y')) tries.push(w.slice(0, -1));
    return tries;
  }
  const findIn = (table, w) => { for (const k in table) if (table[k].indexOf(w) >= 0) return k; return null; };

  /* ---------- reading a prompt ---------- */
  PL.parsePrompt = function (text, variant, opts) {
    variant = variant | 0; opts = opts || {};
    const raw = String(text || '').toLowerCase().replace(/[^a-z0-9\s'-]/g, ' ').replace(/['-]/g, '');
    const words = raw.split(/\s+/).filter(Boolean).slice(0, 40);
    const understood = [], unknown = [];
    const colors = [], baseColors = [], things = [], props = {}, overlays = [], tones = [];
    let stamp = null;
    const take = function (w0, isBase) {
      if (SKIP.has(w0) || /^\d+$/.test(w0) || (!isBase && opts.skip && opts.skip.has(w0))) return;
      let hit = false, shown = false;
      const note = (what) => { if (!shown && !isBase) { understood.push({ word: w0, what }); shown = true; } };
      for (const w of stem(w0)) {
        if (TONES[w] && !hit) { tones.push(w); note('shade'); hit = true; }
        if (COLORS[w]) { (isBase ? baseColors : colors).push({ w, c: hexRgb(COLORS[w]) }); note('color'); hit = true; }
        if (THINGS[w]) { things.push({ w, t: THINGS[w] }); note('look'); hit = true; }
        const p = findIn(PROPS, w); if (p) { props[p] = true; note('power'); hit = true; }
        const o = findIn(OVERLAYS, w); if (o) { if (overlays.indexOf(o) < 0) overlays.push(o); note('detail'); hit = true; }
        const s = findIn(STAMP_WORDS, w); if (s) { stamp = s; note('picture'); hit = true; }
        if (hit) break;
      }
      if (!hit && !isBase && w0.length > 1) unknown.push(w0);
    };
    // a starting look (a cow is white with black spots) that the player's own words can change
    if (opts.base) opts.base.split(' ').forEach(w => take(w, true));
    words.forEach(w => take(w, false));
    const userColors = colors.length;
    (userColors ? baseColors.slice(1) : baseColors).forEach(c => colors.push(c));      // "purple cow": purple with the cow's black spots
    const seed = (hashStr(words.join(' ')) + variant * 7919) >>> 0, r = rng(seed);
    // the last "thing" word is the main look ("glowing purple BRICK"); earlier ones add their powers
    // "disco FLOOR" should look like disco, and "checkered TILE" like a checkerboard, so place words and pattern words rank lower
    const tier = w => PLACE.has(w) ? 0 : GENERIC.has(w) ? 1 : 2;
    let main = null, best = -1;
    things.forEach(x => { const t = tier(x.w); if (t >= best) { best = t; main = x.t; } });
    things.forEach(x => (x.t.props || []).forEach(p => { props[p] = true; }));
    let pattern, c1, c2;
    if (main) { pattern = main.pattern; c1 = hexRgb(main.c1); c2 = hexRgb(main.c2); }
    else {
      const pats = ['plain', 'stone', 'crystal', 'tiles', 'swirl', 'dots', 'stripes', 'marble', 'woven', 'scales', 'metal', 'cloud'];
      pattern = overlays.indexOf('striped') >= 0 ? 'stripes' : overlays.indexOf('spotted') >= 0 ? 'dots' : (colors.length && !unknown.length ? 'plain' : pats[Math.floor(r() * pats.length)]);
      c1 = hslRgb(r(), .45 + r() * .4, .42 + r() * .2); c2 = null;
    }
    if (variant && main) {           // "try another": same idea, different look
      const alts = { stone: ['dirt', 'marble', 'tiles'], brick: ['tiles', 'honeycomb'], plank: ['bark', 'woven'], crystal: ['ice', 'marble'], metal: ['tiles', 'plain'], dots: ['cheese', 'checker'], stripes: ['checker', 'swirl'], cloud: ['plain', 'snow'], slime: ['cloud', 'liquid'], scales: ['honeycomb', 'woven'], fur: ['bark', 'woven'], tiles: ['brick', 'checker'], swirl: ['marble', 'stripes'], plain: ['sand', 'stone'], stars: ['crystal', 'dots'], lava: ['marble', 'stone'], liquid: ['marble', 'swirl'] }[pattern];
      if (alts && variant % 3) pattern = alts[(variant % 3) - 1] || pattern;
    }
    if (colors.length) {
      c1 = colors[0].c;
      if (colors.length > 1) c2 = colors[1].c;
      else if (main) {               // keep the thing's contrast, but in the color asked for
        const a = rgbHsl(hexRgb(main.c1)), b = rgbHsl(hexRgb(main.c2)), h = rgbHsl(c1);
        c2 = b[1] < .12 ? hexRgb(main.c2) : hslRgb(h[0], clamp(h[1] + (b[1] - a[1]) * .5, 0, 1), clamp(h[2] + (b[2] - a[2]), .08, .93));
      } else c2 = null;
    }
    tones.forEach(function (t) { const d = TONES[t], h = rgbHsl(c1); c1 = hslRgb(h[0], h[1] + d[1], clamp(h[2] + d[2], .05, .95)); if (c2) { const g = rgbHsl(c2); c2 = hslRgb(g[0], g[1] + d[1], clamp(g[2] + d[2] * .7, .05, .95)); } });
    if (!c2) { const h = rgbHsl(c1); c2 = hslRgb(h[0] + (r() - .5) * .08, h[1], h[2] > .5 ? h[2] - .22 : h[2] + .24); }
    if (variant) { const h = rgbHsl(c1), g = rgbHsl(c2), d = (r() - .5) * .05; c1 = hslRgb(h[0] + d, h[1], clamp(h[2] + (r() - .5) * .1, .05, .95)); c2 = hslRgb(g[0] + d, g[1], g[2]); }
    if (main && main.overlays) main.overlays.forEach(o => { if (overlays.indexOf(o) < 0) overlays.push(o); });
    if (props.sparkle && overlays.indexOf('sparkly') < 0) overlays.push('sparkly');
    // patterns that are the whole block shouldn't also be layered on top of themselves
    const ov = overlays.filter(o => !((o === 'striped' && pattern === 'stripes') || (o === 'spotted' && pattern === 'dots')));
    if (!stamp && main && main.stamp) stamp = main.stamp;
    if (opts.noStamp) stamp = null;
    let alpha = main && main.alpha != null ? main.alpha : 1;
    if (props.clear && pattern !== 'glass') alpha = Math.min(alpha, .5);
    if (props.liquid) alpha = Math.min(alpha, main && main.alpha != null ? main.alpha : .68);
    if (props.ghost && alpha === 1) alpha = .72;
    if (alpha < 1) props.clear = true;
    if (props.liquid) { delete props.ghost; delete props.falls; delete props.bouncy; }
    const moving = ['liquid', 'lava', 'fire', 'swirl', 'stars', 'rainbow', 'circuit', 'slime'].indexOf(pattern) >= 0 || ov.indexOf('sparkly') >= 0 || ov.indexOf('shiny') >= 0 || ov.indexOf('glowcore') >= 0;
    if (props.animated && !moving) ov.push('shiny');
    if (moving && (props.animated || ov.indexOf('sparkly') >= 0 || ov.indexOf('glowcore') >= 0)) props.animated = true; else if (!moving) delete props.animated;
    const spec = { pattern, c1: c1.map(Math.round), c2: c2.map(Math.round), overlays: ov, props, seed, alpha };
    if (stamp) { spec.stamp = stamp; if (main && main.stampColor) spec.stampColor = hexRgb(main.stampColor); else { const l = rgbHsl(c1)[2]; spec.stampColor = colors.length > 1 ? c2.map(Math.round) : (l > .55 ? [40, 34, 48] : [250, 246, 235]); } }
    if (main && main.faces) { spec.faces = {}; for (const f in main.faces) spec.faces[f] = { pattern: main.faces[f].pattern, c1: hexRgb(main.faces[f].c1), c2: hexRgb(main.faces[f].c2) }; }
    if (main && main.cap) spec.cap = hexRgb(main.cap);
    if (ov.indexOf('frosty') >= 0 && !spec.cap && words.some(w => /snow|frost|icing/.test(w))) spec.cap = [240, 248, 255];
    if (props.glow) { const g = main && main.glowColor ? hexRgb(main.glowColor) : c1; const h = rgbHsl(g); spec.glowColor = hslRgb(h[0], Math.min(1, h[1] + .1), clamp(Math.max(h[2], .58), 0, .8)).map(Math.round); }
    return { spec, name: PL.nameFor(words, understood, unknown), understood, unknown, userColors, empty: !understood.length && !unknown.length };
  };

  /* ---------- the designer: choices the player clicked, laid over what the words said ----------
     tw = { pattern, c1, c2, stamp ('' for none), stampColor, glowColor, ov: {name: true/false}, props: {name: true/false} } */
  PL.applyTweak = function (spec, tw) {
    if (!tw) return spec;
    const p = spec.props;
    if (tw.pattern && PAT[tw.pattern]) { if (tw.pattern !== spec.pattern) { delete spec.faces; delete spec.cap; } spec.pattern = tw.pattern; }
    if (tw.c1) { spec.c1 = tw.c1.slice(0, 3); delete spec.faces; delete spec.cap; }
    if (tw.c2) { spec.c2 = tw.c2.slice(0, 3); delete spec.faces; }
    if (tw.stamp != null) { if (tw.stamp && STAMPS[tw.stamp]) { spec.stamp = tw.stamp; if (!spec.stampColor) spec.stampColor = rgbHsl(spec.c1)[2] > .55 ? [40, 34, 48] : [250, 246, 235]; } else delete spec.stamp; }
    if (tw.stampColor && spec.stamp) spec.stampColor = tw.stampColor.slice(0, 3);
    let ov = (spec.overlays || []).slice();
    if (tw.props) for (const k in tw.props) { if (!PROP_INFO[k]) continue; if (tw.props[k]) p[k] = true; else delete p[k]; }
    if (tw.props && tw.props.sparkle && ov.indexOf('sparkly') < 0) ov.push('sparkly');
    if (tw.ov) for (const k in tw.ov) { if (!OVERLAYS[k]) continue; const i = ov.indexOf(k); if (tw.ov[k] && i < 0) ov.push(k); else if (!tw.ov[k] && i >= 0) ov.splice(i, 1); }
    spec.overlays = ov;
    // keep everything agreeing with everything else
    if (p.liquid) { delete p.ghost; delete p.falls; delete p.bouncy; delete p.launch; delete p.climb; delete p.vanish; }
    const base = spec.pattern === 'glass' ? 1 : spec.alpha == null ? 1 : spec.alpha;
    let alpha = tw.props || tw.pattern ? 1 : base;
    if (p.liquid) alpha = Math.min(base < 1 ? base : .68, .68);
    if (p.clear && spec.pattern !== 'glass') alpha = Math.min(alpha, base < 1 ? base : .5);
    if (p.ghost && alpha === 1 && !(tw.props && tw.props.clear === false)) alpha = .72;
    spec.alpha = alpha; if (alpha < 1) p.clear = true; else if (spec.pattern !== 'glass') delete p.clear;
    const moving = ['liquid', 'lava', 'fire', 'swirl', 'stars', 'rainbow', 'circuit', 'slime'].indexOf(spec.pattern) >= 0 || ov.indexOf('sparkly') >= 0 || ov.indexOf('shiny') >= 0 || ov.indexOf('glowcore') >= 0;
    if (p.animated && !moving) ov.push('shiny');
    if (tw.glowColor) spec.glowColor = tw.glowColor.slice(0, 3);
    if (p.glow && (!spec.glowColor || (tw.c1 && !tw.glowColor))) { const h = rgbHsl(spec.c1); spec.glowColor = hslRgb(h[0], Math.min(1, h[1] + .1), clamp(Math.max(h[2], .58), 0, .8)).map(Math.round); }
    if (!p.glow) delete spec.glowColor;
    return spec;
  };
  PL.STAMP_NAMES = Object.keys(STAMPS);
  PL.OVERLAY_NAMES = Object.keys(OVERLAYS);

  PL.nameFor = function (words, understood, unknown) {
    const keep = words.filter(w => !SKIP.has(w) && !/^\d+$/.test(w)).slice(0, 4);
    if (!keep.length) return 'Mystery Block';
    let name = '';
    for (const w of keep) { const next = (name ? name + ' ' : '') + w[0].toUpperCase() + w.slice(1); if (next.length > 26 && name) break; name = next; }
    return name.slice(0, 28);
  };

  /* ideas shown in the Forge, and hint words for the "try adding" row */
  PL.IDEAS = ['glowing purple crystal', 'bouncy pink jelly', 'rainbow disco floor', 'slippery blue ice with cracks', 'mossy ancient castle brick', 'explosive red tnt', 'sparkly gold treasure', 'galaxy portal', 'sticky honey', 'neon green circuit', 'lava', 'ghost cloud', 'speedy checkered racing tile', 'chocolate cake', 'dragon scales', 'fuzzy monster', 'see-through orange glass', 'falling gray gravel', 'bubbling acid', 'striped candy with a heart', 'musical rainbow piano', 'windy fan vent', 'teleport portal', 'tasty cookie', 'climbable rope ladder', 'vanishing trap floor', 'confetti birthday cake', 'floaty balloon'];
  PL.HINTS = {
    'A power': ['glowing', 'bouncy', 'launch pad', 'teleport', 'climbable', 'fan', 'musical', 'vanishing', 'floaty', 'speedy', 'slippery', 'sticky', 'explosive', 'growing', 'tasty', 'checkpoint', 'confetti', 'ghost', 'falling', 'see-through'],
    'A detail': ['sparkly', 'mossy', 'cracked', 'rusty', 'shiny', 'frosty', 'striped', 'spotted'],
    'A picture': ['heart', 'star', 'skull', 'smile', 'lightning', 'flower', 'paw', 'eye']
  };
})(typeof window !== 'undefined' ? window : globalThis);
