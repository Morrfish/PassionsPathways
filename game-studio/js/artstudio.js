// Mr. Morris's Game Studio: the Art Studio tab. Students draw pixel art and animations,
// bring in their own pictures and sprite sheets, remove backgrounds, change colours and
// clean up photos. Pictures are saved in project.art[id] = { name, frames, fps, scale, smooth }.
(function () {
  'use strict';
  const A = window.GS_ART;
  const MAX = 256, MAX_FRAMES = 32;

  // ---------- helpers ----------
  function h(tag, attrs) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'value') el.value = v;
      else if (k === 'checked') el.checked = !!v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (let i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) { if (c == null || c === false) return; if (Array.isArray(c)) { c.forEach(x => add(el, x)); return; } el.append(c.nodeType ? c : document.createTextNode(String(c))); }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const copy = d => new ImageData(new Uint8ClampedArray(d.data), d.width, d.height);
  const blankImg = (w, hh) => new ImageData(w, hh);
  function hex2rgba(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255]; }
  function rgb2hex(r, g, b) { return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join(''); }
  function rgb2hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    if (mx === mn) return [0, 0, l];
    const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    let hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [hh * 60, s, l];
  }
  function hsl2rgb(hh, s, l) {
    hh = ((hh % 360) + 360) % 360 / 360;
    if (!s) { const v = Math.round(l * 255); return [v, v, v]; }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return [Math.round(f(hh + 1 / 3) * 255), Math.round(f(hh) * 255), Math.round(f(hh - 1 / 3) * 255)];
  }
  function px(img, x, y) { const i = (y * img.width + x) * 4, d = img.data; return [d[i], d[i + 1], d[i + 2], d[i + 3]]; }
  function setPx(img, x, y, c) {
    if (x < 0 || y < 0 || x >= img.width || y >= img.height) return;
    const i = (y * img.width + x) * 4, d = img.data;
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = c[3];
  }
  // 0 = same colour, 1 = as different as can be. See-through pixels all count as the same.
  function cdist(a, b) {
    if (a[3] < 16 && b[3] < 16) return 0;
    const dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2], da = a[3] - b[3];
    return Math.sqrt(dr * dr + dg * dg + db * db + da * da) / 510;
  }
  const tolOf = t => (t / 100) * 0.6;
  function flood(img, x, y, test) {
    const w = img.width, hh = img.height, seen = new Uint8Array(w * hh), out = [];
    const stack = [x, y];
    while (stack.length) {
      const yy = stack.pop(), xx = stack.pop();
      if (xx < 0 || yy < 0 || xx >= w || yy >= hh) continue;
      const k = yy * w + xx;
      if (seen[k]) continue;
      seen[k] = 1;
      if (!test(px(img, xx, yy))) continue;
      out.push(k);
      stack.push(xx + 1, yy, xx - 1, yy, xx, yy + 1, xx, yy - 1);
    }
    return { list: out, seen };
  }
  function imgToData(img, w, hh, smooth, sx, sy, sw, sh) {
    const c = h('canvas', { width: w, height: hh }), g = c.getContext('2d');
    g.imageSmoothingEnabled = !!smooth; g.imageSmoothingQuality = 'high';
    if (sw) g.drawImage(img, sx, sy, sw, sh, 0, 0, w, hh); else g.drawImage(img, 0, 0, w, hh);
    return g.getImageData(0, 0, w, hh);
  }
  function dataToCanvas(d) { const c = h('canvas', { width: d.width, height: d.height }); c.getContext('2d').putImageData(d, 0, 0); return c; }
  function isEmpty(d) { for (let i = 3; i < d.data.length; i += 4) if (d.data[i] > 10) return false; return true; }
  function loadImage(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }

  // ---------- state ----------
  let host = null, pane = null, els = {};
  let doc = null;            // { id, name, w, h, frames: [ImageData], cur, fps, scale, smooth, forThing, newThing, dirty }
  let tool = 'pen', colour = '#1d1b2e', colour2 = '#ffd23f', size = 1, mirror = '', shape = 'star', shadeDark = false, spray = 30, clip = null, sel = null, onionNext = false, filled = false, tol = 25, everywhere = false, allFrames = true, onion = true, grid = true;
  let zoom = 12, hist = [], fut = [], recent = [];
  let drag = null, crop = null, adj = null, replaceFrom = '#ffffff', playing = true, pickingFrom = false;
  const PALETTE = ['#1d1b2e', '#3b3b4f', '#5d6b7e', '#9aa7b8', '#d9dde6', '#ffffff', '#5a1e1e', '#a3402b', '#e43b44', '#ff8fb1', '#ff7b1c', '#ffd23f', '#fff3a8', '#2e8a45', '#5ec24a', '#b6ff5c', '#1b8fa6', '#3ad6e8', '#2b2d5b', '#3e7bd6', '#8b5cf6', '#c084fc', '#5a3a22', '#9a6236', '#e0a75e', '#f7c59f', '#e9b48a', '#a86b4a'];
  const TOOLS = [
    ['pen', '✏️', 'Pen', 'B'], ['eraser', '🧽', 'Eraser', 'E'], ['fill', '🪣', 'Fill', 'G'], ['line', '📏', 'Line', 'L'],
    ['rect', '⬛', 'Box', 'R'], ['ellipse', '⚪', 'Circle', 'O'], ['picker', '💧', 'Pick a colour', 'I'],
    ['magic', '🪄', 'Magic eraser: click a colour to erase it', 'W'], ['move', '✋', 'Move the picture', 'M'], ['crop', '✂️', 'Crop', 'C'],
    ['spray', '💨', 'Spray can', 'S'], ['dither', '🏁', 'Checker brush (dither)', 'K'], ['shade', '🌗', 'Shade: make colours lighter or darker', 'D'],
    ['gradient', '🌅', 'Gradient fill: drag from colour 1 to colour 2', 'U'], ['shape', '⭐', 'Shapes: star, heart and more', 'H'], ['text', '🔤', 'Words', 'T'],
    ['select', '⬚', 'Select: move, copy and paste a part', 'V'],
  ];
  const SHAPES = [['star', '⭐ Star'], ['heart', '❤️ Heart'], ['triangle', '🔺 Triangle'], ['diamond', '🔷 Diamond'], ['arrow', '➡️ Arrow'], ['moon', '🌙 Moon'], ['bolt', '⚡ Lightning'], ['drop', '💧 Drop'], ['cross', '➕ Plus'], ['hexagon', '⬢ Hexagon']];
  const BRUSHES = ['pen', 'eraser', 'line', 'rect', 'ellipse', 'spray', 'dither', 'shade'];
  const MIRRORS = ['pen', 'eraser', 'line', 'rect', 'ellipse', 'fill', 'spray', 'dither', 'shade', 'shape'];

  // ---------- history ----------
  const snap = () => ({ w: doc.w, h: doc.h, cur: doc.cur, fps: doc.fps, frames: doc.frames.map(copy) });
  function pushHist() { hist.push(snap()); if (hist.length > 40) hist.shift(); fut = []; }
  function back(from, to) {
    commitAdjust();
    if (!doc || !from.length) return;
    to.push(snap());
    const s = from.pop();
    doc.w = s.w; doc.h = s.h; doc.frames = s.frames; doc.cur = Math.min(s.cur, s.frames.length - 1); if (s.fps) doc.fps = s.fps;
    dirty(); fitZoomIfNeeded(); renderAll();
  }
  function dirty() { if (doc) { doc.dirty = true; updateHeader(); } }
  const cur = () => doc.frames[doc.cur];
  const targets = () => (allFrames ? doc.frames : [cur()]);

  // ---------- documents ----------
  function newDoc(o) {
    commitAdjust();
    doc = Object.assign({ id: null, name: 'My picture', w: 32, h: 32, frames: [], cur: 0, fps: 8, scale: 2, smooth: false, forThing: null, newThing: false, dirty: false }, o);
    if (!doc.frames.length) doc.frames = [blankImg(doc.w, doc.h)];
    hist = []; fut = []; crop = null;
    zoom = fitZoom();
    renderAll();
  }
  function fitZoom() {
    if (!doc || !els.stage) return 8;
    const W = Math.max(200, els.stage.clientWidth - 40), H = Math.max(200, els.stage.clientHeight - 40);
    return clamp(Math.floor(Math.min(W / doc.w, H / doc.h)), 1, 40);
  }
  function fitZoomIfNeeded() { if (doc.w * zoom > 4000 || doc.h * zoom > 4000) zoom = fitZoom(); }
  async function openArt(id, opts) {
    const P = host.project(), a = P.art[id];
    if (!a) return;
    if (!(await leaveDoc())) return;
    const imgs = await Promise.all(A.framesOf(a).map(loadImage));
    const w = imgs[0].naturalWidth, hh = imgs[0].naturalHeight;
    newDoc(Object.assign({ id, name: a.name || 'My picture', w, h: hh, frames: imgs.map(i => imgToData(i, w, hh, false)), fps: a.fps || 8, scale: a.scale || 1, smooth: !!a.smooth }, opts || {}));
  }
  async function openLibrary(key, opts) {
    if (!(await leaveDoc())) return;
    const rows = A.pixels(key), d = blankImg(16, 16);
    rows.forEach((r, y) => r.forEach((c, x) => { if (c) setPx(d, x, y, hex2rgba(c)); }));
    newDoc(Object.assign({ name: uniqueName((A.byKey[key] ? A.byKey[key].name : 'Picture') + ' (mine)'), w: 16, h: 16, frames: [d], scale: 3, smooth: false }, opts || {}));
    dirty();
  }
  // Saves the open picture first if it has changes (students forget to press Save).
  async function leaveDoc() {
    if (doc && doc.dirty) saveDoc();
    return true;
  }
  function uniqueName(base, exceptId) {
    const P = host.project();
    base = String(base || 'My picture').replace(/["\\{}]/g, '').trim().slice(0, 30) || 'My picture';
    const used = id => Object.keys(P.art).some(k => k !== exceptId && P.art[k].name === id) || A.LIB.some(d => d.name === id);
    let n = base, i = 2;
    while (used(n)) n = base + ' ' + i++;
    return n;
  }
  function saveDoc(after) {
    if (!doc) return null;
    commitAdjust();
    const P = host.project();
    const c = h('canvas', { width: doc.w, height: doc.h }), g = c.getContext('2d');
    const frames = doc.frames.map(f => { g.clearRect(0, 0, doc.w, doc.h); g.putImageData(f, 0, 0); return c.toDataURL('image/png'); });
    const id = doc.id && P.art[doc.id] ? doc.id : 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    doc.name = uniqueName(doc.name, id);
    const key = 'c:' + id, d = doc;
    host.commit(() => {
      P.art[id] = { name: d.name, frames, fps: d.fps, scale: d.scale, smooth: d.smooth };
      const t = d.forThing && P.things.find(x => x.id === d.forThing);
      if (t) { t.art = key; if (!t.tile) { t.w = Math.round(d.w * d.scale); t.h = Math.round(d.h * d.scale); } }
    });
    doc.id = id; doc.dirty = false;
    if (doc.newThing) { doc.newThing = false; host.makeThing(key, { w: Math.round(d.w * d.scale), h: Math.round(d.h * d.scale) }); }
    const bytes = frames.join('').length;
    if (bytes > 900000) host.toast('This picture is big (' + Math.round(bytes / 1024) + ' KB). Big pictures fill up the browser\'s storage; try "Make it smaller".');
    else host.toast('Saved "' + doc.name + '"');
    renderAll();
    if (after) after(key);
    return key;
  }

  // ---------- drawing ----------
  // Every spot a stroke at (x, y) also paints when a mirror is on.
  function mirrored(img, x, y) {
    const W = img.width - 1, H = img.height - 1, out = [[x, y]];
    if (mirror.includes('x')) out.push([W - x, y]);
    if (mirror.includes('y')) out.push([x, H - y]);
    if (mirror === 'xy') out.push([W - x, H - y]);
    return out;
  }
  function dot(img, x, y, c) {
    if (c === 'shade') { shadePx(img, x, y); return; }
    if (c === 'dither') { if ((x + y) % 2 === 0) setPx(img, x, y, drag ? drag.rgb : hex2rgba(colour)); return; }
    setPx(img, x, y, c);
  }
  function stamp(img, x, y, c) {
    const o = Math.floor((size - 1) / 2);
    for (let dy = 0; dy < size; dy++) for (let dx = 0; dx < size; dx++) mirrored(img, x - o + dx, y - o + dy).forEach(([mx, my]) => dot(img, mx, my, c));
  }
  // Shade brush: each pixel changes once per stroke.
  function shadePx(img, x, y) {
    if (x < 0 || y < 0 || x >= img.width || y >= img.height) return;
    const k = y * img.width + x;
    if (drag && drag.done) { if (drag.done.has(k)) return; drag.done.add(k); }
    const p = px(img, x, y);
    if (p[3] < 10) return;
    const [hh, sat, l] = rgb2hsl(p[0], p[1], p[2]);
    const [r, g, b] = hsl2rgb(hh + (shadeDark ? -6 : 6), sat, clamp(l + (shadeDark ? -0.1 : 0.1), 0, 1));
    setPx(img, x, y, [r, g, b, p[3]]);
  }
  function sprayAt(img, x, y, c) {
    const r = Math.max(2, size * 2), n = Math.max(2, Math.round(r * r * spray / 400));
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * r;
      mirrored(img, Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d)).forEach(([mx, my]) => setPx(img, mx, my, c));
    }
  }
  // Draws a path into a box and uses it as a mask (filled, or just its edge).
  function shapePath(g, kind, x, y, w, hh) {
    const cx = x + w / 2, cy = y + hh / 2, P = (u, v) => [x + u * w, y + v * hh];
    g.beginPath();
    const poly = pts => { pts.forEach(([u, v], i) => { const [a, b] = P(u, v); if (i) g.lineTo(a, b); else g.moveTo(a, b); }); g.closePath(); };
    if (kind === 'star') { const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.2 : 0.5, an = -Math.PI / 2 + i * Math.PI / 5; pts.push([0.5 + Math.cos(an) * r, 0.53 + Math.sin(an) * r]); } poly(pts); }
    else if (kind === 'heart') { g.moveTo(cx, y + hh); g.bezierCurveTo(x - w * 0.1, y + hh * 0.55, x, y - hh * 0.05, cx, y + hh * 0.28); g.bezierCurveTo(x + w, y - hh * 0.05, x + w * 1.1, y + hh * 0.55, cx, y + hh); g.closePath(); }
    else if (kind === 'triangle') poly([[0.5, 0], [1, 1], [0, 1]]);
    else if (kind === 'diamond') poly([[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]]);
    else if (kind === 'arrow') poly([[0, 0.3], [0.55, 0.3], [0.55, 0], [1, 0.5], [0.55, 1], [0.55, 0.7], [0, 0.7]]);
    else if (kind === 'bolt') poly([[0.6, 0], [0.1, 0.58], [0.45, 0.58], [0.3, 1], [0.9, 0.4], [0.55, 0.4]]);
    else if (kind === 'drop') { g.moveTo(cx, y); g.bezierCurveTo(x + w * 1.05, y + hh * 0.6, x + w * 0.9, y + hh, cx, y + hh); g.bezierCurveTo(x + w * 0.1, y + hh, x - w * 0.05, y + hh * 0.6, cx, y); g.closePath(); }
    else if (kind === 'cross') poly([[0.35, 0], [0.65, 0], [0.65, 0.35], [1, 0.35], [1, 0.65], [0.65, 0.65], [0.65, 1], [0.35, 1], [0.35, 0.65], [0, 0.65], [0, 0.35], [0.35, 0.35]]);
    else if (kind === 'hexagon') poly([[0.25, 0], [0.75, 0], [1, 0.5], [0.75, 1], [0.25, 1], [0, 0.5]]);
    else if (kind === 'moon') { g.arc(cx, cy, Math.min(w, hh) / 2, 0, Math.PI * 2); g.closePath(); }
  }
  function shapeMask(kind, a, b, W, H) {
    const x0 = Math.min(a.x, b.x), y0 = Math.min(a.y, b.y), w = Math.abs(a.x - b.x) + 1, hh = Math.abs(a.y - b.y) + 1;
    const c = h('canvas', { width: W, height: H }), g = c.getContext('2d');
    g.fillStyle = '#000'; shapePath(g, kind, x0, y0, w, hh); g.fill();
    if (kind === 'moon') { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(x0 + w * 0.68, y0 + hh * 0.4, w * 0.42, hh * 0.42, 0, 0, Math.PI * 2); g.fill(); }
    const d = g.getImageData(0, 0, W, H).data, m = new Uint8Array(W * H);
    for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 110 ? 1 : 0;
    return m;
  }
  function drawShape(img, kind, a, b, c) {
    const W = img.width, H = img.height, m = shapeMask(kind, a, b, W, H), on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && m[y * W + x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!m[y * W + x]) continue;
      if (filled || !on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1)) mirrored(img, x, y).forEach(([mx, my]) => setPx(img, mx, my, c));
    }
  }
  // Gradient: fills the area under the start point, blending colour 1 into colour 2 along the drag.
  function gradientFill(img, a, b, base) {
    const from = px(base, a.x, a.y), t = tolOf(tol), c1 = hex2rgba(colour), c2 = hex2rgba(colour2);
    const area = flood(base, a.x, a.y, p => cdist(p, from) <= t).list;
    const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1;
    area.forEach(k => {
      const x = k % img.width, y = (k / img.width) | 0, u = clamp(((x - a.x) * dx + (y - a.y) * dy) / L, 0, 1);
      setPx(img, x, y, [0, 1, 2, 3].map(i => Math.round(c1[i] + (c2[i] - c1[i]) * u)));
    });
  }
  // Pixel letters: draws words with the browser font, then keeps only solid pixels.
  function stampText(img, x, y, words, c) {
    const fs = 5 + size * 2, W = img.width, H = img.height;
    const cv = h('canvas', { width: W, height: H }), g = cv.getContext('2d');
    g.font = 'bold ' + fs + 'px "Courier New", monospace'; g.textBaseline = 'top'; g.fillStyle = '#000';
    g.fillText(words, x, y);
    const d = g.getImageData(0, 0, W, H).data;
    for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] > 120) setPx(img, i % W, (i / W) | 0, c);
  }
  function line(img, x0, y0, x1, y1, c) {
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      stamp(img, x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function box(img, a, b, c) {
    const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y);
    if (filled) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) stamp(img, x, y, c); return; }
    line(img, x0, y0, x1, y0, c); line(img, x1, y0, x1, y1, c); line(img, x1, y1, x0, y1, c); line(img, x0, y1, x0, y0, c);
  }
  function ellipse(img, a, b, c) {
    const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y);
    const cx = (x0 + x1 + 1) / 2, cy = (y0 + y1 + 1) / 2, rx = (x1 - x0 + 1) / 2, ry = (y1 - y0 + 1) / 2;
    const inside = (x, y) => { const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry; return u * u + v * v <= 1.0001; };
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!inside(x, y)) continue;
      if (filled || !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)) stamp(img, x, y, c);
    }
  }
  function fillAt(img, x, y, c) {
    const from = px(img, x, y), t = tolOf(tol);
    if (cdist(from, c) === 0) return;
    const r = flood(img, x, y, p => cdist(p, from) <= t);
    r.list.forEach(k => setPx(img, k % img.width, (k / img.width) | 0, c));
    mirrored(img, x, y).slice(1).forEach(([mx, my]) => flood(img, mx, my, p => cdist(p, from) <= t).list.forEach(k => setPx(img, k % img.width, (k / img.width) | 0, c)));
  }
  function magicErase(x, y) {
    const from = px(cur(), x, y), t = tolOf(tol);
    targets().forEach(img => {
      if (everywhere) { for (let yy = 0; yy < img.height; yy++) for (let xx = 0; xx < img.width; xx++) if (cdist(px(img, xx, yy), from) <= t) setPx(img, xx, yy, [0, 0, 0, 0]); }
      else if (x < img.width && y < img.height) flood(img, x, y, p => cdist(p, from) <= t).list.forEach(k => setPx(img, k % img.width, (k / img.width) | 0, [0, 0, 0, 0]));
    });
  }

  // ---------- picture tools ----------
  // Removes the background: finds the most common colour around the edges and erases
  // everything joined to the edges that is close to it, then softens the new edge.
  function removeBackground(img) {
    const w = img.width, hh = img.height, counts = new Map(), border = [];
    for (let x = 0; x < w; x++) border.push([x, 0], [x, hh - 1]);
    for (let y = 0; y < hh; y++) border.push([0, y], [w - 1, y]);
    border.forEach(([x, y]) => { const p = px(img, x, y); if (p[3] < 16) return; const q = (p[0] >> 4) + ',' + (p[1] >> 4) + ',' + (p[2] >> 4); counts.set(q, (counts.get(q) || 0) + 1); });
    if (!counts.size) return 0;
    let best = null, bn = 0;
    counts.forEach((n, q) => { if (n > bn) { bn = n; best = q; } });
    const bg = best.split(',').map(v => Number(v) * 16 + 8).concat(255);
    const t = Math.max(0.04, tolOf(tol));
    const gone = new Uint8Array(w * hh);
    let n = 0;
    border.forEach(([x, y]) => {
      const k = y * w + x;
      if (gone[k] || cdist(px(img, x, y), bg) > t) return;
      flood(img, x, y, p => p[3] >= 16 && cdist(p, bg) <= t).list.forEach(i => { if (!gone[i]) { gone[i] = 1; n++; } });
    });
    for (let k = 0; k < w * hh; k++) if (gone[k]) setPx(img, k % w, (k / w) | 0, [0, 0, 0, 0]);
    // soften pixels next to the removed area that are almost background
    for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x;
      if (gone[k]) continue;
      const near = (x > 0 && gone[k - 1]) || (x < w - 1 && gone[k + 1]) || (y > 0 && gone[k - w]) || (y < hh - 1 && gone[k + w]);
      if (!near) continue;
      const p = px(img, x, y), d = cdist(p, bg);
      if (d < t * 2) { p[3] = Math.round(p[3] * clamp((d - t) / t, 0.25, 1)); setPx(img, x, y, p); }
    }
    return n;
  }
  function eachPixel(fn) {
    targets().forEach(img => { const d = img.data; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] === 0) continue; const r = fn(d[i], d[i + 1], d[i + 2]); d[i] = r[0]; d[i + 1] = r[1]; d[i + 2] = r[2]; } });
  }
  function adjustPixel(r, g, b, a) {
    let [hh, s, l] = rgb2hsl(r, g, b);
    hh += a.hue; s = clamp(s * (1 + a.sat / 100), 0, 1);
    let [nr, ng, nb] = hsl2rgb(hh, s, l);
    const br = a.bright * 2.55, k = (259 * (a.contrast * 2.55 + 255)) / (255 * (259 - a.contrast * 2.55));
    const f = v => clamp(Math.round(k * (v + br - 128) + 128), 0, 255);
    return [f(nr), f(ng), f(nb)];
  }
  function startAdjust() {
    if (adj) return;
    adj = { hue: 0, sat: 0, bright: 0, contrast: 0, base: doc.frames.map(copy), all: allFrames };
  }
  function previewAdjust() {
    const list = adj.all ? doc.frames.map((_, i) => i) : [doc.cur];
    list.forEach(i => {
      const src = adj.base[i].data, dst = doc.frames[i].data;
      for (let k = 0; k < src.length; k += 4) {
        dst[k + 3] = src[k + 3];
        if (!src[k + 3]) continue;
        const r = adjustPixel(src[k], src[k + 1], src[k + 2], adj);
        dst[k] = r[0]; dst[k + 1] = r[1]; dst[k + 2] = r[2];
      }
    });
    draw();
  }
  function commitAdjust() {
    if (!adj) return;
    const changed = adj.hue || adj.sat || adj.bright || adj.contrast;
    if (changed) { hist.push({ w: doc.w, h: doc.h, cur: doc.cur, frames: adj.base }); fut = []; dirty(); }
    adj = null;
    if (els.adjust) renderSide();
  }
  function cancelAdjust() { if (!adj) return; doc.frames = adj.base; adj = null; renderAll(); }
  function replaceColour(from, to) {
    const f = hex2rgba(from), tt = hex2rgba(to), [fh, fs, fl] = rgb2hsl(f[0], f[1], f[2]), [th, ts, tl] = rgb2hsl(tt[0], tt[1], tt[2]);
    const lim = Math.max(0.05, tolOf(tol) * 1.2);
    eachPixel((r, g, b) => {
      if (cdist([r, g, b, 255], f) > lim) return [r, g, b];
      const [, , l] = rgb2hsl(r, g, b);
      return hsl2rgb(th, ts || fs * 0, clamp(tl + (l - fl), 0, 1));
    });
  }
  function outline(c) {
    targets().forEach(img => {
      const w = img.width, hh = img.height, solid = (x, y) => x >= 0 && y >= 0 && x < w && y < hh && img.data[(y * w + x) * 4 + 3] > 40, list = [];
      for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) list.push([x, y]);
      list.forEach(([x, y]) => setPx(img, x, y, c));
    });
  }
  function bounds() {
    let x0 = doc.w, y0 = doc.h, x1 = -1, y1 = -1;
    doc.frames.forEach(img => { for (let y = 0; y < doc.h; y++) for (let x = 0; x < doc.w; x++) if (img.data[(y * doc.w + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } });
    return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }
  function cropTo(r) {
    doc.frames = doc.frames.map(f => { const c = dataToCanvas(f); return c.getContext('2d').getImageData(r.x, r.y, r.w, r.h); });
    doc.w = r.w; doc.h = r.h; doc.cur = Math.min(doc.cur, doc.frames.length - 1);
  }
  function canvasSize(w, hh) {
    const ox = Math.floor((w - doc.w) / 2), oy = Math.floor((hh - doc.h) / 2);
    doc.frames = doc.frames.map(f => { const c = h('canvas', { width: w, height: hh }), g = c.getContext('2d'); g.drawImage(dataToCanvas(f), ox, oy); return g.getImageData(0, 0, w, hh); });
    doc.w = w; doc.h = hh;
  }
  function scaleTo(w, hh, smooth) {
    doc.frames = doc.frames.map(f => imgToData(dataToCanvas(f), w, hh, smooth));
    doc.w = w; doc.h = hh;
  }
  function transform(kind) {
    doc.frames = doc.frames.map(f => {
      const src = dataToCanvas(f), rot = kind === 'rotate';
      const c = h('canvas', { width: rot ? f.height : f.width, height: rot ? f.width : f.height }), g = c.getContext('2d');
      if (rot) { g.translate(c.width, 0); g.rotate(Math.PI / 2); }
      else if (kind === 'flipH') { g.translate(c.width, 0); g.scale(-1, 1); }
      else { g.translate(0, c.height); g.scale(1, -1); }
      g.drawImage(src, 0, 0);
      return g.getImageData(0, 0, c.width, c.height);
    });
    if (kind === 'rotate') { const t = doc.w; doc.w = doc.h; doc.h = t; }
  }
  // "Make it pixel art": shrink to a small grid and use only a few colours.
  function pixelArt(n, colours) {
    const k = n / Math.max(doc.w, doc.h), w = Math.max(1, Math.round(doc.w * k)), hh = Math.max(1, Math.round(doc.h * k));
    const small = doc.frames.map(f => {
      const out = blankImg(w, hh), cw = doc.w / w, ch = doc.h / hh;
      for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
        let r = 0, g = 0, b = 0, a = 0, n2 = 0, cells = 0;
        for (let yy = Math.floor(y * ch); yy < Math.min(doc.h, Math.ceil((y + 1) * ch)); yy++) for (let xx = Math.floor(x * cw); xx < Math.min(doc.w, Math.ceil((x + 1) * cw)); xx++) {
          const p = px(f, xx, yy); cells++;
          if (p[3] > 60) { r += p[0]; g += p[1]; b += p[2]; n2++; } a += p[3];
        }
        if (n2 && a / cells > 110) setPx(out, x, y, [Math.round(r / n2), Math.round(g / n2), Math.round(b / n2), 255]);
      }
      return out;
    });
    // pick the colours (a few rounds of k-means)
    const pts = [];
    small.forEach(f => { for (let i = 0; i < f.data.length; i += 4) if (f.data[i + 3]) pts.push([f.data[i], f.data[i + 1], f.data[i + 2]]); });
    if (pts.length) {
      let cents = Array.from({ length: Math.min(colours, pts.length) }, (_, i) => pts[Math.floor(i * pts.length / Math.min(colours, pts.length))].slice());
      const nearest = p => { let bi = 0, bd = Infinity; cents.forEach((c, i) => { const d = (c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2 + (c[2] - p[2]) ** 2; if (d < bd) { bd = d; bi = i; } }); return bi; };
      for (let it = 0; it < 8; it++) {
        const sum = cents.map(() => [0, 0, 0, 0]);
        pts.forEach(p => { const s = sum[nearest(p)]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++; });
        cents = cents.map((c, i) => sum[i][3] ? [sum[i][0] / sum[i][3], sum[i][1] / sum[i][3], sum[i][2] / sum[i][3]] : c);
      }
      cents = cents.map(c => c.map(Math.round));
      small.forEach(f => { for (let i = 0; i < f.data.length; i += 4) if (f.data[i + 3]) { const c = cents[nearest([f.data[i], f.data[i + 1], f.data[i + 2]])]; f.data[i] = c[0]; f.data[i + 1] = c[1]; f.data[i + 2] = c[2]; } });
    }
    doc.frames = small; doc.w = w; doc.h = hh; doc.smooth = false; doc.scale = n <= 16 ? 3 : n <= 32 ? 2 : 1;
  }

  // ---------- effects ----------
  const solidAt = (img, x, y) => x >= 0 && y >= 0 && x < img.width && y < img.height && img.data[(y * img.width + x) * 4 + 3] > 40;
  function dropShadow(c, ox, oy) {
    targets().forEach(img => {
      const src = copy(img), col = [c[0], c[1], c[2], 150];
      for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) if (!solidAt(src, x, y) && solidAt(src, x - ox, y - oy)) setPx(img, x, y, col);
    });
  }
  function glow(c) {
    targets().forEach(img => {
      for (const a of [170, 80]) {
        const src = copy(img), list = [];
        for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) if (src.data[(y * img.width + x) * 4 + 3] < 10 && (solidAt(src, x - 1, y) || solidAt(src, x + 1, y) || solidAt(src, x, y - 1) || solidAt(src, x, y + 1))) list.push([x, y]);
        list.forEach(([x, y]) => setPx(img, x, y, [c[0], c[1], c[2], a]));
      }
    });
  }
  // Light from the top left: edges facing the light get lighter, the others darker.
  function autoShade() {
    targets().forEach(img => {
      const src = copy(img);
      for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
        if (!solidAt(src, x, y)) continue;
        const lit = !solidAt(src, x, y - 1) || !solidAt(src, x - 1, y), dark = !solidAt(src, x, y + 1) || !solidAt(src, x + 1, y);
        if (lit === dark) continue;
        const p = px(src, x, y), [hh, sat, l] = rgb2hsl(p[0], p[1], p[2]);
        const [r, g, b] = hsl2rgb(hh + (lit ? 8 : -8), sat, clamp(l + (lit ? 0.13 : -0.15), 0, 1));
        setPx(img, x, y, [r, g, b, p[3]]);
      }
    });
  }
  function noise(amount) {
    eachPixel((r, g, b) => { const k = (Math.random() - 0.5) * amount * 2; return [clamp(Math.round(r + k), 0, 255), clamp(Math.round(g + k), 0, 255), clamp(Math.round(b + k), 0, 255)]; });
  }
  // Uses only a few colours (picked with a few rounds of k-means).
  function reduceColours(frames, colours) {
    const pts = [];
    frames.forEach(f => { for (let i = 0; i < f.data.length; i += 4) if (f.data[i + 3]) pts.push([f.data[i], f.data[i + 1], f.data[i + 2]]); });
    if (!pts.length) return;
    const step = Math.max(1, Math.floor(pts.length / 20000)), sample = pts.filter((_, i) => i % step === 0), n = Math.min(colours, sample.length);
    let cents = Array.from({ length: n }, (_, i) => sample[Math.floor(i * sample.length / n)].slice());
    const nearest = p => { let bi = 0, bd = Infinity; cents.forEach((c, i) => { const d = (c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2 + (c[2] - p[2]) ** 2; if (d < bd) { bd = d; bi = i; } }); return bi; };
    for (let it = 0; it < 8; it++) {
      const sum = cents.map(() => [0, 0, 0, 0]);
      sample.forEach(p => { const q = sum[nearest(p)]; q[0] += p[0]; q[1] += p[1]; q[2] += p[2]; q[3]++; });
      cents = cents.map((c, i) => sum[i][3] ? [sum[i][0] / sum[i][3], sum[i][1] / sum[i][3], sum[i][2] / sum[i][3]] : c);
    }
    cents = cents.map(c => c.map(Math.round));
    frames.forEach(f => { for (let i = 0; i < f.data.length; i += 4) if (f.data[i + 3]) { const c = cents[nearest([f.data[i], f.data[i + 1], f.data[i + 2]])]; f.data[i] = c[0]; f.data[i + 1] = c[1]; f.data[i + 2] = c[2]; } });
  }
  // Colour styles: every colour is swapped for one from a ramp, dark to light.
  const LOOKS = {
    'Game Boy': ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'],
    'Old photo': ['#2b1d0e', '#5e4027', '#9c7a54', '#d4bc92', '#f3e6c8'],
    'Night': ['#05051a', '#141a45', '#2c3e80', '#5b7bc4', '#a9c4f5'],
    'Gold': ['#3a2203', '#7a4b06', '#c58a12', '#f4c430', '#fff1a6'],
    'Ice': ['#0b2545', '#13315c', '#3a7ca5', '#8ed1fc', '#eefbff'],
    'Lava': ['#1a0000', '#6b0f05', '#c2410c', '#f97316', '#fde047'],
    'Spooky': ['#120018', '#3b0a45', '#6a1b9a', '#7cff4f', '#e6ffd9'],
    'Candy': ['#5b1e5b', '#b83b8c', '#ff7ab6', '#ffc2e2', '#fff0f8'],
  };
  function toLook(ramp) {
    const cs = ramp.map(hex2rgba);
    eachPixel((r, g, b) => { const l = (r * 0.3 + g * 0.59 + b * 0.11) / 255, c = cs[clamp(Math.round(l * (cs.length - 1)), 0, cs.length - 1)]; return [c[0], c[1], c[2]]; });
  }

  // ---------- animation makers ----------
  // Gives the drawing room to move by adding empty space if it touches the edges.
  function roomy(pad) {
    const b = bounds();
    if (!b || (b.w >= doc.w * 0.9 && b.h >= doc.h * 0.9)) return; // fills the canvas (like a background): animate it in place
    const need = Math.min(b.x, b.y, doc.w - b.x - b.w, doc.h - b.y - b.h);
    if (need >= pad) return;
    const add = Math.ceil((pad - need) * 2);
    canvasSize(Math.min(MAX, doc.w + add), Math.min(MAX, doc.h + add));
  }
  function frameFrom(src, fn) {
    const c = h('canvas', { width: doc.w, height: doc.h }), g = c.getContext('2d');
    g.imageSmoothingEnabled = !!doc.smooth;
    fn(g, dataToCanvas(src), doc.w, doc.h);
    return g.getImageData(0, 0, doc.w, doc.h);
  }
  const ANIMS = [
    ['bounce', '⛹️ Bounce', 'Jumps up and squashes when it lands'],
    ['walk', '🚶 Walk bob', 'Bobs up and down a little, like walking'],
    ['float', '🎈 Float', 'Drifts gently up and down'],
    ['wobble', '🫨 Wobble', 'Rocks from side to side'],
    ['spin', '🌀 Spin', 'Turns all the way around'],
    ['pulse', '💓 Pulse', 'Grows and shrinks'],
    ['shake', '📳 Shake', 'Shivers in place'],
    ['blink', '👻 Fade', 'Fades out and back in'],
    ['flash', '⚡ Flash', 'Flashes white, like getting hit'],
    ['squish', '🟰 Squish', 'Squashes flat and springs back'],
  ];
  function makeAnim(kind) {
    const pads = { bounce: 0.25, walk: 0.06, float: 0.12, wobble: 0.15, spin: 0.2, pulse: 0.1, shake: 0.06, squish: 0.1 };
    if (pads[kind]) roomy(Math.ceil(Math.max(doc.w, doc.h) * pads[kind]));
    const base = copy(cur()), b = bounds() || { x: 0, y: 0, w: doc.w, h: doc.h }, out = [];
    const foot = b.y + b.h, mid = b.x + b.w / 2, cy = b.y + b.h / 2, R = v => Math.round(v);
    const at = (dx, dy, sx, sy, ang, alpha) => frameFrom(base, (g, src) => {
      const ax = mid, ay = sy !== 1 ? foot : cy;
      g.globalAlpha = alpha == null ? 1 : alpha;
      g.translate(R(ax + dx), R(ay + dy)); if (ang) g.rotate(ang * Math.PI / 180); g.scale(sx, sy); g.translate(-ax, -ay);
      g.drawImage(src, 0, 0);
    });
    const up = Math.max(2, R(b.h * 0.25));
    if (kind === 'bounce') [[0, 1.12, 0.85], [-up * 0.55, 0.95, 1.08], [-up, 1, 1], [-up * 0.55, 0.95, 1.08], [0, 1, 1], [0, 1.12, 0.85]].forEach(([y, sx, sy]) => out.push(at(0, y, sx, sy)));
    else if (kind === 'walk') [[0, 1, 1], [-1, 1, 1.03], [0, 1, 1], [1, 1, 0.97]].forEach(([y, sx, sy]) => out.push(at(0, R(y * Math.max(1, b.h / 16)), sx, sy)));
    else if (kind === 'float') for (let i = 0; i < 8; i++) out.push(at(0, R(Math.sin(i / 8 * Math.PI * 2) * Math.max(1, b.h * 0.08)), 1, 1));
    else if (kind === 'wobble') for (let i = 0; i < 8; i++) out.push(at(0, 0, 1, 1, Math.sin(i / 8 * Math.PI * 2) * 12));
    else if (kind === 'spin') for (let i = 0; i < 8; i++) out.push(at(0, 0, 1, 1, i * 45));
    else if (kind === 'pulse') for (let i = 0; i < 6; i++) { const k = 1 + Math.sin(i / 6 * Math.PI * 2) * 0.1; out.push(at(0, 0, k, k)); }
    else if (kind === 'shake') [[0, 0], [-1, 0], [1, -1], [0, 1], [1, 0], [-1, 1]].forEach(([x, y]) => out.push(at(x * Math.max(1, R(b.w / 24)), y, 1, 1)));
    else if (kind === 'blink') [1, 0.75, 0.45, 0.2, 0.45, 0.75].forEach(a => out.push(at(0, 0, 1, 1, 0, a)));
    else if (kind === 'flash') { out.push(copy(base)); const w = copy(base); for (let i = 0; i < w.data.length; i += 4) if (w.data[i + 3]) { w.data[i] = w.data[i + 1] = w.data[i + 2] = 255; } out.push(w, copy(base), copy(w)); }
    else if (kind === 'squish') [[1, 1], [1.15, 0.8], [1.25, 0.65], [1.1, 0.85], [0.95, 1.08], [1, 1]].forEach(([sx, sy]) => out.push(at(0, 0, sx, sy)));
    doc.frames = out.slice(0, MAX_FRAMES); doc.cur = 0;
    if (kind === 'spin' || kind === 'flash') doc.fps = 10; else if (kind === 'walk') doc.fps = 6; else doc.fps = 10;
  }
  // In-between: puts a blend of each two frames between them.
  function blend(a, b) {
    const o = blankImg(a.width, a.height);
    for (let i = 0; i < o.data.length; i += 4) {
      const aa = a.data[i + 3], ba = b.data[i + 3], ta = (aa + ba) / 2;
      if (!ta) continue;
      for (let k = 0; k < 3; k++) o.data[i + k] = Math.round((a.data[i + k] * aa + b.data[i + k] * ba) / (aa + ba));
      o.data[i + 3] = Math.round(ta);
    }
    return o;
  }

  // ---------- bringing pictures in ----------
  async function importFiles(files, opts) {
    opts = opts || {};
    files = Array.from(files || []).filter(f => /^image\//.test(f.type));
    if (!files.length) { host.alert('Pick a picture file (PNG, JPG, GIF or WebP).'); return; }
    files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    let imgs;
    try { imgs = await Promise.all(files.map(f => loadImage(URL.createObjectURL(f)))); }
    catch (e) { host.alert('One of those files is not a picture this browser can open.'); return; }
    const names = files.map(f => f.name.replace(/\.[^.]+$/, '').slice(0, 24) || 'Picture');
    if (imgs.length === 1) { importDialog(imgs[0], names[0], opts); return; }
    let dlg;
    dlg = host.dialog('You picked ' + imgs.length + ' pictures', h('div', null,
      h('p', null, 'Are they the frames of one animation (like a character walking), or separate pictures?'),
      h('div', { class: 'row' },
        h('button', { class: 'btn go', onclick: async () => {
          dlg.close();
          if (!(await leaveDoc())) return;
          const first = imgs[0], k = Math.min(1, MAX / Math.max(first.naturalWidth, first.naturalHeight));
          const w = Math.round(first.naturalWidth * k), hh = Math.round(first.naturalHeight * k), pixel = Math.max(w, hh) <= 128;
          newDoc({ name: uniqueName(names[0]), w, h: hh, frames: imgs.slice(0, MAX_FRAMES).map(i => imgToData(i, w, hh, !pixel)), scale: pixel ? Math.max(1, Math.round(48 / Math.max(w, hh))) : 1, smooth: !pixel, newThing: !!opts.newThing });
          saveDoc();
        } }, '🎞️ One animation'),
        h('button', { class: 'btn alt', onclick: () => {
          dlg.close();
          imgs.forEach((img, i) => {
            const k = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
            const w = Math.round(img.naturalWidth * k), hh = Math.round(img.naturalHeight * k), pixel = Math.max(w, hh) <= 128;
            newDoc({ name: uniqueName(names[i]), w, h: hh, frames: [imgToData(img, w, hh, !pixel)], scale: pixel ? Math.max(1, Math.round(48 / Math.max(w, hh))) : 1, smooth: !pixel, newThing: !!opts.newThing });
            saveDoc();
          });
        } }, '🖼️ Separate pictures'))), [], { narrow: true });
  }

  function importDialog(img, name, opts) {
    const W = img.naturalWidth, H = img.naturalHeight;
    const st = { pixel: Math.max(W, H) <= 128, max: Math.max(W, H) > MAX ? MAX : Math.max(W, H) > 128 ? 128 : 0, sheet: !!opts.sheet, cols: 4, rows: 1, skip: true, removeBg: false };
    if (st.sheet) { st.cols = Math.max(1, Math.round(W / H)); st.rows = 1; }
    const prev = h('canvas', { class: 'import-preview' });
    const info = h('p', { class: 'hint' });
    const sheetBox = h('div', { class: 'row' });
    function drawPrev() {
      const k = Math.min(1, 460 / W, 300 / H);
      prev.width = Math.round(W * k); prev.height = Math.round(H * k);
      const g = prev.getContext('2d'); g.imageSmoothingEnabled = !st.pixel; g.drawImage(img, 0, 0, prev.width, prev.height);
      if (st.sheet) {
        g.strokeStyle = '#ff3df5'; g.lineWidth = 2; g.beginPath();
        for (let c = 1; c < st.cols; c++) { const x = Math.round(prev.width * c / st.cols) + 0.5; g.moveTo(x, 0); g.lineTo(x, prev.height); }
        for (let r = 1; r < st.rows; r++) { const y = Math.round(prev.height * r / st.rows) + 0.5; g.moveTo(0, y); g.lineTo(prev.width, y); }
        g.stroke();
      }
      const fw = st.sheet ? Math.floor(W / st.cols) : W, fh = st.sheet ? Math.floor(H / st.rows) : H;
      const k2 = st.max ? Math.min(1, st.max / Math.max(fw, fh)) : 1;
      info.textContent = 'The picture is ' + W + ' × ' + H + ' pixels.' + (st.sheet ? ' Each frame: ' + fw + ' × ' + fh + ', ' + (st.cols * st.rows) + ' frames.' : '') +
        ' It will come in at ' + Math.round(fw * k2) + ' × ' + Math.round(fh * k2) + '.';
      sheetBox.hidden = !st.sheet;
    }
    const num = (k, label) => h('label', { class: 'field' }, h('span', null, label), h('input', { type: 'number', min: 1, max: 32, value: st[k], oninput: e => { st[k] = clamp(Number(e.target.value) || 1, 1, 32); drawPrev(); } }));
    sheetBox.append(num('cols', 'Frames across'), num('rows', 'Rows down'),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: st.skip, onchange: e => { st.skip = e.target.checked; } }), 'Skip empty frames'));
    const body = h('div', null, h('div', { class: 'import-wrap' }, prev), info,
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: st.sheet, onchange: e => { st.sheet = e.target.checked; drawPrev(); } }), '🎞️ This is a sprite sheet: cut it into animation frames'),
      sheetBox,
      h('label', { class: 'field' }, h('span', null, 'What kind of picture is it?'), h('select', { onchange: e => { st.pixel = e.target.value === 'pixel'; drawPrev(); } },
        h('option', { value: 'photo', selected: !st.pixel }, 'A photo or smooth drawing'), h('option', { value: 'pixel', selected: st.pixel }, 'Pixel art (keep the pixels sharp)'))),
      h('label', { class: 'field' }, h('span', null, 'Make it smaller'), h('select', { onchange: e => { st.max = Number(e.target.value); drawPrev(); } },
        [[0, 'Keep its size (up to ' + MAX + ')'], [256, 'Fit in 256 pixels'], [128, 'Fit in 128 pixels (recommended)'], [64, 'Fit in 64 pixels'], [32, 'Fit in 32 pixels']].map(([v, l]) => h('option', { value: v, selected: v === st.max }, l)))),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: st.removeBg, onchange: e => { st.removeBg = e.target.checked; } }), '✨ Remove the background now (works best on a plain background)'));
    drawPrev();
    host.dialog('📷 Bring in a picture', body, [
      { label: 'Cancel', cls: 'alt' },
      { label: 'Bring it in', cls: 'go', onclick: () => {
        const fw = st.sheet ? Math.floor(W / st.cols) : W, fh = st.sheet ? Math.floor(H / st.rows) : H;
        let k = Math.min(1, MAX / Math.max(fw, fh));
        if (st.max) k = Math.min(k, st.max / Math.max(fw, fh));
        const w = Math.max(1, Math.round(fw * k)), hh = Math.max(1, Math.round(fh * k));
        let frames = [];
        if (st.sheet) {
          for (let r = 0; r < st.rows; r++) for (let c = 0; c < st.cols; c++) {
            const d = imgToData(img, w, hh, !st.pixel, c * fw, r * fh, fw, fh);
            if (!(st.skip && isEmpty(d))) frames.push(d);
          }
          frames = frames.slice(0, MAX_FRAMES);
          if (!frames.length) { host.alert('All the frames were empty. Check the number of frames across and down.'); return false; }
        } else frames = [imgToData(img, w, hh, !st.pixel)];
        leaveDoc().then(() => {
          newDoc({ name: uniqueName(name), w, h: hh, frames, scale: st.pixel ? Math.max(1, Math.round(48 / Math.max(w, hh))) : 1, smooth: !st.pixel, newThing: !!opts.newThing, forThing: opts.forThing || null });
          if (st.removeBg) { doc.frames.forEach(removeBackground); }
          saveDoc();
          host.toast('Your picture is in. Clean it up with the tools on the right, then press 💾 Save.');
        });
      } }], { wide: true });
  }

  function newDrawingDialog(opts) {
    opts = opts || {};
    let w = 32, hh = 32;
    const name = h('input', { type: 'text', value: uniqueName('My drawing'), style: { width: '100%' } });
    const cw = h('input', { type: 'number', min: 4, max: MAX, value: 32 }), ch = h('input', { type: 'number', min: 4, max: MAX, value: 32 });
    const sizes = h('div', { class: 'tabs-small' });
    const pick = n => { w = hh = n; cw.value = ch.value = n; [...sizes.children].forEach(b => b.classList.toggle('on', Number(b.dataset.n) === n)); };
    [[16, '16 × 16 chunky'], [32, '32 × 32'], [48, '48 × 48'], [64, '64 × 64 detailed'], [128, '128 × 128 big']].forEach(([n, l]) => sizes.append(h('button', { 'data-n': n, class: n === 32 ? 'on' : '', onclick: () => pick(n) }, l)));
    host.dialog('✏️ New drawing', h('div', null,
      h('label', { class: 'field' }, h('span', null, 'Name'), name),
      h('div', { class: 'field' }, h('span', null, 'Size in pixels'), sizes),
      h('div', { class: 'row' }, h('label', { class: 'field' }, h('span', null, 'Width'), cw), h('label', { class: 'field' }, h('span', null, 'Height'), ch)),
      h('p', { class: 'hint' }, 'Small sizes (16 or 32) are quick and look like classic pixel games. They are drawn bigger in the game.')), [
      { label: 'Cancel', cls: 'alt' },
      { label: 'Start drawing', cls: 'go', onclick: () => {
        w = clamp(Number(cw.value) || 32, 4, MAX); hh = clamp(Number(ch.value) || 32, 4, MAX);
        leaveDoc().then(() => { newDoc({ name: uniqueName(name.value), w, h: hh, scale: Math.max(1, Math.round(48 / Math.max(w, hh))), newThing: !!opts.newThing, forThing: opts.forThing || null }); dirty(); });
      } }], { narrow: true });
  }

  function libraryDialog(opts) {
    let dlg;
    const box = h('div', null, h('p', { class: 'hint' }, 'Pick a library picture to make your own copy and change it.'));
    A.CATS.forEach(cat => box.append(h('h3', null, cat), h('div', { class: 'art-grid' }, A.LIB.filter(d => d.cat === cat).map(d =>
      h('button', { class: 'art-card', onclick: () => { dlg.close(); openLibrary(d.key, opts); } }, thumbOf(d.key, 56), d.name)))));
    dlg = host.dialog('📚 Start from a library picture', box, [], { wide: true });
  }
  function thumbOf(key, size) {
    const P = host.project(), c = h('canvas', { width: size * 2, height: size * 2 }), g = c.getContext('2d'), img = A.get(key, P);
    g.scale(2, 2);
    if (img) {
      const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, k = Math.min((size - 4) / iw, (size - 4) / ih);
      const a = key.startsWith('c:') && P.art[key.slice(2)];
      g.imageSmoothingEnabled = !!(a && a.smooth);
      g.drawImage(img, (size - iw * k) / 2, (size - ih * k) / 2, iw * k, ih * k);
    }
    return c;
  }

  // ---------- rendering ----------
  function mount(el, hostApi) {
    host = hostApi; pane = el;
    els.list = h('div', { class: 'art-list' });
    els.toolbar = h('div', { class: 'art-toolbar' });
    els.view = h('canvas', { class: 'art-canvas' });
    els.stage = h('div', { class: 'art-stage' }, els.view);
    els.frames = h('div', { class: 'art-frames' });
    els.side = h('div', { class: 'art-side' });
    els.empty = h('div', { class: 'art-empty' });
    els.main = h('div', { class: 'art-main' }, els.toolbar, els.stage, els.frames);
    pane.append(h('div', { class: 'art-layout' }, h('div', { class: 'art-left' }, els.list), els.main, els.side), els.empty);
    els.view.addEventListener('pointerdown', onDown);
    els.view.addEventListener('pointermove', onMove);
    els.view.addEventListener('pointerup', onUp);
    els.view.addEventListener('pointercancel', onUp);
    els.stage.addEventListener('wheel', e => { if (!doc || !(e.ctrlKey || e.metaKey)) return; e.preventDefault(); zoom = clamp(zoom + (e.deltaY < 0 ? 1 : -1) * Math.max(1, Math.round(zoom / 6)), 1, 40); draw(); renderToolbar(); }, { passive: false });
    pane.addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); pane.classList.add('drop'); } });
    pane.addEventListener('dragleave', e => { if (e.target === pane || !pane.contains(e.relatedTarget)) pane.classList.remove('drop'); });
    pane.addEventListener('drop', e => { if (!e.dataTransfer.files.length) return; e.preventDefault(); pane.classList.remove('drop'); importFiles(e.dataTransfer.files); });
    document.addEventListener('paste', e => {
      if (pane.hidden) return;
      const f = [...(e.clipboardData ? e.clipboardData.items : [])].filter(i => i.type.startsWith('image/')).map(i => i.getAsFile());
      if (f.length) { e.preventDefault(); importFiles(f); }
    });
    setInterval(tickPreview, 1000 / 12);
  }
  function show() { refresh(); if (doc) { requestAnimationFrame(() => { draw(); }); } }
  function hide() { commitAdjust(); if (doc && doc.dirty) saveDoc(); }
  function refresh() {
    const P = host.project();
    if (doc && doc.id && !P.art[doc.id]) { doc.id = null; doc.dirty = true; }
    renderList();
    if (!doc) { renderEmpty(); return; }
    updateHeader();
  }
  function renderAll() { renderList(); if (!doc) { renderEmpty(); return; } els.empty.hidden = true; pane.querySelector('.art-layout').classList.remove('no-doc'); renderToolbar(); renderFrames(); renderSide(); draw(); }
  function renderEmpty() {
    pane.querySelector('.art-layout').classList.add('no-doc');
    els.empty.hidden = false; els.empty.innerHTML = '';
    els.empty.append(h('div', { class: 'art-empty-box' },
      h('h2', null, '🖌️ Art Studio'),
      h('p', null, 'Draw your own characters and animations, or bring in your own pictures and fix them up: remove the background, change colours, crop and more.'),
      h('div', { class: 'art-big-btns' },
        h('button', { class: 'big-btn', onclick: () => newDrawingDialog() }, h('span', null, '✏️'), h('b', null, 'Draw something new'), h('small', null, 'Pixel art and animations')),
        h('button', { class: 'big-btn', onclick: () => host.pickFiles(f => importFiles(f), true) }, h('span', null, '📷'), h('b', null, 'Bring in a picture'), h('small', null, 'From your computer. You can also paste (Ctrl+V) or drag it here.')),
        h('button', { class: 'big-btn', onclick: () => host.pickFiles(f => importFiles(f, { sheet: true }), false) }, h('span', null, '🎞️'), h('b', null, 'Bring in a sprite sheet'), h('small', null, 'Cut it into animation frames')),
        h('button', { class: 'big-btn', onclick: () => libraryDialog() }, h('span', null, '📚'), h('b', null, 'Change a library picture'), h('small', null, 'Make your own version')))));
  }
  function renderList() {
    const P = host.project(), ids = Object.keys(P.art || {});
    els.list.innerHTML = '';
    els.list.append(h('h2', null, '🖼️ My pictures'),
      h('div', { class: 'art-list-btns' },
        h('button', { class: 'btn sm go', onclick: () => newDrawingDialog() }, '＋ Draw'),
        h('button', { class: 'btn sm alt', onclick: () => host.pickFiles(f => importFiles(f), true) }, '📷 Bring in'),
        h('button', { class: 'btn sm alt', onclick: () => host.pickFiles(f => importFiles(f, { sheet: true }), false) }, '🎞️ Sheet'),
        h('button', { class: 'btn sm alt', onclick: () => libraryDialog() }, '📚 Library')));
    if (!ids.length) els.list.append(h('p', { class: 'hint' }, 'Pictures you draw or bring in show up here.'));
    ids.forEach(id => {
      const a = P.art[id], n = A.framesOf(a).length, on = doc && doc.id === id;
      els.list.append(h('div', { class: 'art-item' + (on ? ' on' : ''), onclick: () => { if (!on) openArt(id); } },
        thumbOf('c:' + id, 40),
        h('span', { class: 'nm' }, a.name || 'My picture', n > 1 ? h('small', null, ' 🎞️' + n) : null),
        h('button', { class: 'icon-btn', title: 'Make a copy', onclick: e => { e.stopPropagation(); host.commit(() => { P.art['a' + Date.now().toString(36)] = Object.assign(JSON.parse(JSON.stringify(a)), { name: uniqueName(a.name + ' copy') }); }); } }, '⧉'),
        h('button', { class: 'icon-btn danger', title: 'Delete', onclick: e => { e.stopPropagation(); deleteArt(id); } }, '🗑')));
    });
  }
  function deleteArt(id) {
    const P = host.project(), users = P.things.filter(t => t.art === 'c:' + id);
    if (users.length) { host.alert('This picture is used by ' + users.map(t => t.name).join(', ') + '. Give ' + (users.length > 1 ? 'them' : 'it') + ' a different picture first.'); return; }
    host.confirm('Delete the picture "' + P.art[id].name + '"?', () => {
      host.commit(() => { delete P.art[id]; });
      if (doc && doc.id === id) { doc = null; }
      renderAll();
    });
  }
  function updateHeader() {
    if (!els.save || !doc) return;
    els.save.textContent = doc.dirty ? '💾 Save picture' : '✓ Saved';
    els.save.classList.toggle('go', doc.dirty);
    els.save.classList.toggle('alt', !doc.dirty);
  }
  function renderToolbar() {
    const tb = els.toolbar; tb.innerHTML = '';
    TOOLS.forEach(([k, icon, label, key]) => tb.append(h('button', { class: 'tool' + (tool === k ? ' on' : ''), title: label + ' (' + key + ')', 'aria-label': label, onclick: () => setTool(k) }, icon)));
    const P = host.project();
    const t = doc.forThing && P.things.find(x => x.id === doc.forThing);
    els.save = h('button', { class: 'btn sm', title: 'Ctrl+S', onclick: () => saveDoc() });
    tb.append(h('span', { class: 'sep' }),
      h('button', { class: 'icon-btn', title: 'Undo (Ctrl+Z)', disabled: !hist.length, onclick: () => back(hist, fut) }, '↶'),
      h('button', { class: 'icon-btn', title: 'Redo (Ctrl+Y)', disabled: !fut.length, onclick: () => back(fut, hist) }, '↷'),
      h('span', { class: 'sep' }),
      h('button', { class: 'icon-btn', title: 'Zoom out', onclick: () => { zoom = clamp(zoom - Math.max(1, Math.round(zoom / 5)), 1, 40); draw(); renderToolbar(); } }, '−'),
      h('span', { class: 'zoom', title: 'Each pixel is drawn this many times bigger' }, '×' + zoom),
      h('button', { class: 'icon-btn', title: 'Zoom in', onclick: () => { zoom = clamp(zoom + Math.max(1, Math.round(zoom / 5)), 1, 40); draw(); renderToolbar(); } }, '＋'),
      h('button', { class: 'icon-btn', title: 'Fit on screen', onclick: () => { zoom = fitZoom(); draw(); renderToolbar(); } }, '⤢'),
      h('label', { class: 'check', title: 'Show the pixel grid' }, h('input', { type: 'checkbox', checked: grid, onchange: e => { grid = e.target.checked; draw(); } }), 'Grid'),
      h('span', { style: { flex: 1 } }),
      h('input', { class: 'art-name', type: 'text', value: doc.name, maxlength: 30, 'aria-label': 'Picture name', onchange: e => { doc.name = e.target.value; dirty(); } }),
      els.save,
      t ? h('span', { class: 'hint', style: { margin: 0 } }, 'for ' + t.name) : h('button', { class: 'btn sm alt', title: 'Save, then make a thing with this picture', onclick: () => saveDoc(key => host.makeThing(key, { w: Math.round(doc.w * doc.scale), h: Math.round(doc.h * doc.scale) })) }, '🧩 Make a thing'));
    updateHeader();
    if (crop && crop.w && crop.h) {
      tb.append(h('div', { class: 'crop-bar' }, '✂️ ' + crop.w + ' × ' + crop.h,
        h('button', { class: 'btn sm go', onclick: () => { pushHist(); cropTo(crop); crop = null; dirty(); zoom = fitZoom(); renderAll(); } }, 'Crop to the box'),
        h('button', { class: 'btn sm alt', onclick: () => { crop = null; renderToolbar(); draw(); } }, 'Cancel')));
    }
  }
  function setTool(k) { commitAdjust(); if (k !== 'select') dropSel(); tool = k; if (k !== 'crop') crop = null; renderToolbar(); renderSide(); draw(); }

  function renderFrames() {
    const f = els.frames; f.innerHTML = '';
    doc.frames.forEach((fr, i) => {
      const c = dataToCanvas(fr), t = h('canvas', { width: 56, height: 56 }), g = t.getContext('2d'), k = Math.min(52 / doc.w, 52 / doc.h);
      g.imageSmoothingEnabled = doc.smooth; g.drawImage(c, (56 - doc.w * k) / 2, (56 - doc.h * k) / 2, doc.w * k, doc.h * k);
      f.append(h('button', { class: 'frame' + (i === doc.cur ? ' on' : ''), title: 'Frame ' + (i + 1), onclick: () => { commitAdjust(); dropSel(); doc.cur = i; renderFrames(); draw(); if (tool === 'select') renderSide(); } }, t, h('small', null, i + 1)));
    });
    const can = doc.frames.length < MAX_FRAMES;
    f.append(h('div', { class: 'frame-btns' },
      h('button', { class: 'btn xs alt', disabled: !can, title: 'Add an empty frame', onclick: () => { pushHist(); doc.frames.splice(doc.cur + 1, 0, blankImg(doc.w, doc.h)); doc.cur++; dirty(); renderAll(); } }, '＋ Frame'),
      h('button', { class: 'btn xs alt', disabled: !can, title: 'Copy this frame (best way to animate: copy, then change a little)', onclick: () => { pushHist(); doc.frames.splice(doc.cur + 1, 0, copy(cur())); doc.cur++; dirty(); renderAll(); } }, '⧉ Copy frame'),
      h('button', { class: 'btn xs alt', disabled: doc.cur === 0, title: 'Move frame left', onclick: () => { pushHist(); const [x] = doc.frames.splice(doc.cur, 1); doc.frames.splice(--doc.cur, 0, x); dirty(); renderAll(); } }, '◀'),
      h('button', { class: 'btn xs alt', disabled: doc.cur === doc.frames.length - 1, title: 'Move frame right', onclick: () => { pushHist(); const [x] = doc.frames.splice(doc.cur, 1); doc.frames.splice(++doc.cur, 0, x); dirty(); renderAll(); } }, '▶'),
      h('button', { class: 'btn xs bad', disabled: doc.frames.length < 2, title: 'Delete this frame', onclick: () => { pushHist(); doc.frames.splice(doc.cur, 1); doc.cur = Math.max(0, doc.cur - 1); dirty(); renderAll(); } }, '🗑'),
      doc.frames.length > 1 ? h('label', { class: 'check', title: 'See the frame before, faintly, to help animate' }, h('input', { type: 'checkbox', checked: onion, onchange: e => { onion = e.target.checked; draw(); } }), 'See last frame') : null,
      doc.frames.length > 1 ? h('label', { class: 'check', title: 'See the next frame, faintly in blue' }, h('input', { type: 'checkbox', checked: onionNext, onchange: e => { onionNext = e.target.checked; draw(); } }), 'See next frame') : null));
  }

  function section(title, ...kids) { return h('div', { class: 'art-sec' }, h('h3', null, title), ...kids); }
  function renderSide() {
    const s = els.side; s.innerHTML = '';
    const rgba = hex2rgba(colour);
    // colour
    const colourInput = h('input', { type: 'color', value: colour, oninput: e => setColour(e.target.value, true) });
    s.append(section('🎨 Colour',
      h('div', { class: 'row' }, h('span', { class: 'swatch big', style: { background: colour } }), colourInput, h('code', null, colour)),
      h('div', { class: 'palette' }, PALETTE.map(c => h('button', { class: c === colour ? 'on' : '', style: { background: c }, title: c, onclick: () => setColour(c) }))),
      recent.length ? h('div', { class: 'palette recent', title: 'Colours you used' }, recent.map(c => h('button', { class: c === colour ? 'on' : '', style: { background: c }, title: c, onclick: () => setColour(c) }))) : null,
      h('div', { class: 'row', style: { marginTop: '6px', alignItems: 'center', gap: '6px' } }, h('span', { class: 'hint', style: { margin: 0 } }, 'Colour 2 (gradients):'),
        h('input', { type: 'color', value: colour2, oninput: e => { colour2 = e.target.value; } }),
        h('button', { class: 'btn xs alt', title: 'Swap colour 1 and colour 2', onclick: () => { const t = colour; colour = colour2; colour2 = t; renderSide(); } }, '⇄ Swap'))));
    // tool options
    const opts = [];
    if (BRUSHES.includes(tool) || tool === 'text') { const lab = tool === 'text' ? 'Letter size: ' : 'Brush size: '; opts.push(h('label', { class: 'field' }, h('span', null, lab + size), h('input', { type: 'range', min: 1, max: 16, value: size, oninput: e => { size = Number(e.target.value); e.target.previousSibling.textContent = lab + size; } }))); }
    if (tool === 'shape') opts.push(h('div', { class: 'chips' }, SHAPES.map(([k, l]) => h('button', { class: 'btn xs ' + (shape === k ? 'go' : 'alt'), onclick: () => { shape = k; renderSide(); } }, l))));
    if (MIRRORS.includes(tool)) opts.push(h('label', { class: 'field' }, h('span', null, '🪞 Mirror'), h('select', { onchange: e => { mirror = e.target.value; draw(); } },
      [['', 'Off'], ['x', '↔ Left and right'], ['y', '↕ Top and bottom'], ['xy', '✣ All four corners']].map(([v, l]) => h('option', { value: v, selected: mirror === v }, l)))));
    if (['rect', 'ellipse', 'shape'].includes(tool)) opts.push(h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: filled, onchange: e => { filled = e.target.checked; } }), 'Filled in'));
    if (['fill', 'magic', 'gradient'].includes(tool)) opts.push(tolField());
    if (tool === 'spray') opts.push(h('label', { class: 'field' }, h('span', null, 'How thick'), h('input', { type: 'range', min: 5, max: 100, value: spray, oninput: e => { spray = Number(e.target.value); } })));
    if (tool === 'shade') opts.push(h('div', { class: 'row' }, h('button', { class: 'btn sm ' + (!shadeDark ? 'go' : 'alt'), onclick: () => { shadeDark = false; renderSide(); } }, '☀️ Lighter'), h('button', { class: 'btn sm ' + (shadeDark ? 'go' : 'alt'), onclick: () => { shadeDark = true; renderSide(); } }, '🌙 Darker')),
      h('p', { class: 'hint' }, 'Rub over your drawing to add light and shadow. It keeps the colour, just lighter or darker.'));
    if (tool === 'dither') opts.push(h('p', { class: 'hint' }, 'Paints every other pixel, like a checkerboard. Great for soft shading in pixel art.'));
    if (tool === 'gradient') opts.push(h('p', { class: 'hint' }, 'Drag across an area: it fills from colour 1 to colour 2 (set colour 2 above).'));
    if (tool === 'shape') opts.push(h('p', { class: 'hint' }, 'Drag a box to draw the shape.'));
    if (tool === 'text') opts.push(h('p', { class: 'hint' }, 'Click where the words should start.'));
    if (tool === 'select') opts.push(h('p', { class: 'hint' }, 'Drag a box around a part. Then drag inside the box to move it. Copy it to put it on another frame.'),
      h('div', { class: 'grid2' },
        h('button', { class: 'btn sm alt', disabled: !sel, onclick: () => selCopy(false) }, '⧉ Copy (Ctrl+C)'),
        h('button', { class: 'btn sm alt', disabled: !sel, onclick: () => selCopy(true) }, '✂️ Cut (Ctrl+X)'),
        h('button', { class: 'btn sm alt', disabled: !clip, onclick: selPaste }, '📋 Paste (Ctrl+V)'),
        h('button', { class: 'btn sm alt', disabled: !sel, onclick: () => selFlip() }, '↔ Flip the part'),
        h('button', { class: 'btn sm bad', disabled: !sel, onclick: selDelete }, '🗑 Delete the part'),
        h('button', { class: 'btn sm go', disabled: !sel, onclick: () => { dropSel(); draw(); renderSide(); } }, '✓ Done')));
    if (tool === 'magic') opts.push(h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: everywhere, onchange: e => { everywhere = e.target.checked; } }), 'Erase that colour everywhere (not just the touching part)'));
    if (tool === 'move') opts.push(h('p', { class: 'hint' }, 'Drag to slide the picture around.'));
    if (tool === 'crop') opts.push(h('p', { class: 'hint' }, 'Drag a box over the part you want to keep, then press Crop to the box.'));
    if (tool === 'picker') opts.push(h('p', { class: 'hint' }, 'Click the picture to take a colour from it.'));
    if (opts.length) s.append(section('🛠️ ' + (TOOLS.find(t => t[0] === tool) || [])[2], ...opts));
    if (doc.frames.length > 1) s.append(h('label', { class: 'check all-frames' }, h('input', { type: 'checkbox', checked: allFrames, onchange: e => { commitAdjust(); allFrames = e.target.checked; } }), 'Changes below work on all frames'));
    // fix up
    const run = (fn, msg) => { commitAdjust(); pushHist(); const r = fn(); dirty(); renderAll(); if (msg) host.toast(typeof msg === 'function' ? msg(r) : msg); };
    const slider = (k, label, min, max) => h('label', { class: 'field slider' }, h('span', null, label),
      h('input', { type: 'range', min, max, value: adj ? adj[k] : 0, oninput: e => { startAdjust(); adj[k] = Number(e.target.value); previewAdjust(); applyRow.hidden = false; } }));
    const applyRow = h('div', { class: 'row', hidden: !adj },
      h('button', { class: 'btn sm go', onclick: () => commitAdjust() }, '✓ Keep it'),
      h('button', { class: 'btn sm alt', onclick: () => cancelAdjust() }, 'Undo'));
    els.adjust = applyRow;
    const fromSwatch = h('button', { class: 'swatch', style: { background: replaceFrom }, title: 'Click, then click the picture to choose the colour to change', onclick: () => { pickingFrom = true; host.toast('Now click the colour in the picture you want to change.'); } });
    s.append(section('✨ Fix up the picture',
      h('button', { class: 'btn sm go wide', onclick: () => run(() => targets().reduce((n, f) => n + removeBackground(f), 0), n => n ? 'Background removed. Use 🪄 or 🧽 to clean up any bits left.' : 'No plain background found at the edges. Try the 🪄 Magic eraser.') }, '✨ Remove the background'),
      tolField(),
      h('div', { class: 'grid2' },
        h('button', { class: 'btn sm alt', onclick: () => { const b = bounds(); if (!b) return; run(() => cropTo(b)); zoom = fitZoom(); draw(); } }, '✂️ Trim edges'),
        h('button', { class: 'btn sm alt', onclick: () => run(() => outline(hex2rgba(colour))) }, '🖍️ Add outline'),
        h('button', { class: 'btn sm alt', onclick: () => run(() => eachPixel((r, g, b) => { const v = Math.round(r * 0.3 + g * 0.59 + b * 0.11); return [v, v, v]; })) }, '⚫ Black & white'),
        h('button', { class: 'btn sm alt', onclick: () => run(() => eachPixel((r, g, b) => [255 - r, 255 - g, 255 - b])) }, '🔄 Opposite colours'))),
      section('🪄 Effects',
        h('div', { class: 'grid2' },
          h('button', { class: 'btn sm alt', title: 'A dark copy just behind and below', onclick: () => run(() => dropShadow([0, 0, 0], 1, 1)) }, '🌑 Drop shadow'),
          h('button', { class: 'btn sm alt', title: 'A soft ring in your colour around it', onclick: () => run(() => glow(hex2rgba(colour))) }, '✨ Glow'),
          h('button', { class: 'btn sm alt', title: 'Light from the top left, shadow on the bottom right', onclick: () => run(autoShade) }, '🌗 Auto shading'),
          h('button', { class: 'btn sm alt', title: 'Little speckles, like stone, dirt or fur', onclick: () => run(() => noise(18)) }, '🧱 Texture'),
          h('select', { title: 'Use only this many colours', onchange: e => { const n = Number(e.target.value); e.target.value = ''; if (n) run(() => reduceColours(targets(), n), 'Now it uses only ' + n + ' colours.'); } },
            h('option', { value: '' }, '🎨 Fewer colours…'), [2, 3, 4, 6, 8, 12, 16].map(n => h('option', { value: n }, n + ' colours'))),
          h('select', { title: 'Give it a colour style', onchange: e => { const k = e.target.value; e.target.value = ''; if (LOOKS[k]) run(() => toLook(LOOKS[k]), k + ' style. Press Undo to go back.'); } },
            h('option', { value: '' }, '🖼️ Colour style…'), Object.keys(LOOKS).map(k => h('option', { value: k }, k))))),
      section('🌈 Change colours',
        slider('hue', 'Colour shift', -180, 180), slider('sat', 'Colourful', -100, 100), slider('bright', 'Brightness', -100, 100), slider('contrast', 'Contrast', -100, 100),
        applyRow,
        h('div', { class: 'replace' }, h('span', null, 'Change'), fromSwatch, h('span', null, 'into'), h('span', { class: 'swatch', style: { background: colour }, title: 'Your colour (pick it above)' }),
          h('button', { class: 'btn sm alt', onclick: () => run(() => replaceColour(replaceFrom, colour)) }, 'Change it')),
        h('p', { class: 'hint' }, 'Recolour keeps the light and dark shading. Make the Tolerance bigger to catch more shades.')),
      section('📐 Size and shape',
        h('p', { class: 'hint', style: { margin: '0 0 6px' } }, 'The picture is ' + doc.w + ' × ' + doc.h + ' pixels.'),
        h('label', { class: 'field' }, h('span', null, 'Size in the game'), h('select', { onchange: e => { doc.scale = Number(e.target.value); dirty(); } },
          [1, 2, 3, 4, 6].map(k => h('option', { value: k, selected: doc.scale === k }, '×' + k + '  (' + doc.w * k + ' × ' + doc.h * k + ')')))),
        h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !doc.smooth, onchange: e => { doc.smooth = !e.target.checked; dirty(); draw(); } }), 'Sharp pixels (pixel art)'),
        h('div', { class: 'grid2' },
          h('button', { class: 'btn sm alt', onclick: () => run(() => transform('flipH')) }, '↔ Flip'),
          h('button', { class: 'btn sm alt', onclick: () => run(() => transform('flipV')) }, '↕ Flip'),
          h('button', { class: 'btn sm alt', onclick: () => { run(() => transform('rotate')); zoom = fitZoom(); draw(); } }, '⟳ Turn'),
          h('button', { class: 'btn sm alt', onclick: resizeDialog }, '📏 Resize…'),
          h('button', { class: 'btn sm alt wide2', onclick: pixelDialog }, '🟪 Make it pixel art…'))),
      section('🎞️ Animation',
        h('canvas', { class: 'anim-preview', width: 120, height: 120, id: 'animPreview' }),
        doc.frames.length > 1 ? h('div', { class: 'row' },
          h('button', { class: 'btn sm alt', onclick: e => { playing = !playing; e.target.textContent = playing ? '⏸ Pause' : '▶ Play'; } }, playing ? '⏸ Pause' : '▶ Play'),
          h('label', { class: 'field', style: { margin: 0 } }, h('span', null, 'Frames per second'), h('input', { type: 'number', min: 1, max: 30, value: doc.fps, onchange: e => { doc.fps = clamp(Number(e.target.value) || 8, 1, 30); dirty(); } })))
          : h('p', { class: 'hint' }, 'One frame. To animate, press ⧉ Copy frame below the picture and change the copy a little, or use a button below.'),
        h('p', { class: 'hint', style: { margin: '8px 0 4px' } }, '🎬 Make it move (from the frame you are on):'),
        h('div', { class: 'grid2' }, ANIMS.map(([k, l, tip]) => h('button', { class: 'btn sm alt', title: tip, onclick: () => { run(() => makeAnim(k), () => 'Made ' + doc.frames.length + ' frames. Press Undo to go back.'); zoom = fitZoom(); draw(); } }, l))),
        doc.frames.length > 1 ? h('div', { class: 'grid2', style: { marginTop: '6px' } },
          h('button', { class: 'btn sm alt', title: 'Play the frames backwards', onclick: () => run(() => { doc.frames.reverse(); doc.cur = doc.frames.length - 1 - doc.cur; }) }, '⏪ Reverse'),
          h('button', { class: 'btn sm alt', title: 'Play forward then back (1 2 3 2)', disabled: doc.frames.length < 3 || doc.frames.length * 2 - 2 > MAX_FRAMES, onclick: () => run(() => { doc.frames = doc.frames.concat(doc.frames.slice(1, -1).reverse().map(copy)); }) }, '🔁 Ping-pong'),
          h('button', { class: 'btn sm alt', title: 'Add a blended frame between each two frames, for smoother movement', disabled: doc.frames.length * 2 > MAX_FRAMES, onclick: () => run(() => { const o = []; doc.frames.forEach((f, i) => { o.push(f); if (i < doc.frames.length - 1) o.push(blend(f, doc.frames[i + 1])); }); doc.frames = o; doc.cur = Math.min(doc.cur * 2, o.length - 1); }) }, '➗ In-between'),
          h('button', { class: 'btn sm alt', title: 'Put this frame\'s drawing on every frame', onclick: () => run(() => { const c0 = cur(); doc.frames = doc.frames.map(() => copy(c0)); }) }, '📑 Same on all')) : null),
      host.canAskClaude && host.canAskClaude() ? section('🤖 Claude (teacher only)',
        h('p', { class: 'hint', style: { margin: '0 0 6px' } }, 'Ask Claude to fix or improve this drawing or animation: clean it up, add frames, change a pose, make it smoother…'),
        h('button', { class: 'btn sm go wide', onclick: () => claudeArt() }, '🤖 Ask Claude to fix this picture')) : null);
  }
  function tolField() {
    return h('label', { class: 'field slider' }, h('span', { class: 'tol-label' }, 'Tolerance (how close a colour must be): ' + tol),
      h('input', { type: 'range', class: 'tol-input', min: 0, max: 100, value: tol, oninput: e => {
        tol = Number(e.target.value);
        els.side.querySelectorAll('.tol-label').forEach(x => { x.textContent = 'Tolerance (how close a colour must be): ' + tol; });
        els.side.querySelectorAll('.tol-input').forEach(x => { if (x !== e.target) x.value = tol; });
      } }));
  }
  function setColour(c, keepSide) {
    colour = c;
    if (['eraser', 'magic', 'picker', 'move', 'crop', 'select'].includes(tool)) { dropSel(); tool = 'pen'; }
    if (keepSide) { const sw = els.side.querySelector('.swatch.big'); if (sw) sw.style.background = c; return; }
    renderToolbar(); renderSide();
  }
  function useColour() { recent = [colour].concat(recent.filter(c => c !== colour)).slice(0, 12); }

  function resizeDialog() {
    const w = h('input', { type: 'number', min: 2, max: MAX, value: doc.w }), hh = h('input', { type: 'number', min: 2, max: MAX, value: doc.h });
    const keep = h('input', { type: 'checkbox', checked: true }), mode = h('select', null, h('option', { value: 'scale' }, 'Stretch or shrink the picture'), h('option', { value: 'canvas' }, 'Change the canvas only (add or cut space around it)'));
    const ratio = doc.h / doc.w;
    w.addEventListener('input', () => { if (keep.checked) hh.value = Math.max(2, Math.round(w.value * ratio)); });
    host.dialog('📏 Resize', h('div', null, h('div', { class: 'row' }, h('label', { class: 'field' }, h('span', null, 'Width'), w), h('label', { class: 'field' }, h('span', null, 'Height'), hh)),
      h('label', { class: 'check' }, keep, 'Keep the same shape'), h('label', { class: 'field' }, h('span', null, 'How'), mode)), [
      { label: 'Cancel', cls: 'alt' },
      { label: 'Resize', cls: 'go', onclick: () => {
        const nw = clamp(Number(w.value) || doc.w, 2, MAX), nh = clamp(Number(hh.value) || doc.h, 2, MAX);
        pushHist();
        if (mode.value === 'scale') scaleTo(nw, nh, doc.smooth); else canvasSize(nw, nh);
        dirty(); zoom = fitZoom(); renderAll();
      } }], { narrow: true });
  }
  function pixelDialog() {
    const n = h('select', null, [16, 24, 32, 48, 64].map(v => h('option', { value: v, selected: v === 32 }, v + ' pixels across')));
    const c = h('select', null, [4, 8, 12, 16, 24, 32].map(v => h('option', { value: v, selected: v === 12 }, v + ' colours')));
    host.dialog('🟪 Make it pixel art', h('div', null, h('p', null, 'Turns a photo or drawing into chunky pixel art, like a retro game.'),
      h('label', { class: 'field' }, h('span', null, 'Size'), n), h('label', { class: 'field' }, h('span', null, 'Colours'), c),
      h('p', { class: 'hint' }, 'Tip: remove the background first.')), [
      { label: 'Cancel', cls: 'alt' },
      { label: 'Make it pixel art', cls: 'go', onclick: () => { commitAdjust(); pushHist(); pixelArt(Number(n.value), Number(c.value)); dirty(); zoom = fitZoom(); renderAll(); } }], { narrow: true });
  }

  // ---------- canvas ----------
  const tmp = h('canvas');
  function draw() {
    if (!doc || !els.view) return;
    const cv = els.view, w = doc.w * zoom, hh = doc.h * zoom;
    if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; }
    const g = cv.getContext('2d');
    g.clearRect(0, 0, w, hh);
    g.imageSmoothingEnabled = false;
    tmp.width = doc.w; tmp.height = doc.h;
    const tg = tmp.getContext('2d');
    if (onion && doc.cur > 0) { tg.putImageData(doc.frames[doc.cur - 1], 0, 0); g.globalAlpha = 0.25; g.drawImage(tmp, 0, 0, w, hh); g.globalAlpha = 1; }
    if (onionNext && doc.cur < doc.frames.length - 1) {
      tg.putImageData(doc.frames[doc.cur + 1], 0, 0); tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = 'rgba(60,120,255,.55)'; tg.fillRect(0, 0, doc.w, doc.h); tg.globalCompositeOperation = 'source-over';
      g.globalAlpha = 0.25; g.drawImage(tmp, 0, 0, w, hh); g.globalAlpha = 1;
    }
    tg.putImageData(cur(), 0, 0);
    g.drawImage(tmp, 0, 0, w, hh);
    if (grid && zoom >= 6) {
      g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1; g.beginPath();
      for (let x = 1; x < doc.w; x++) { g.moveTo(x * zoom + 0.5, 0); g.lineTo(x * zoom + 0.5, hh); }
      for (let y = 1; y < doc.h; y++) { g.moveTo(0, y * zoom + 0.5); g.lineTo(w, y * zoom + 0.5); }
      g.stroke();
    }
    if (mirror && MIRRORS.includes(tool)) {
      g.strokeStyle = 'rgba(255,61,245,.7)'; g.setLineDash([6, 4]); g.beginPath();
      if (mirror.includes('x')) { g.moveTo(w / 2, 0); g.lineTo(w / 2, hh); }
      if (mirror.includes('y')) { g.moveTo(0, hh / 2); g.lineTo(w, hh / 2); }
      g.stroke(); g.setLineDash([]);
    }
    if (sel && sel.w && sel.h) {
      g.lineWidth = 2; g.strokeStyle = '#fff'; g.strokeRect(sel.x * zoom + 1, sel.y * zoom + 1, sel.w * zoom - 2, sel.h * zoom - 2);
      g.strokeStyle = '#ff3df5'; g.setLineDash([6, 4]); g.lineDashOffset = -(performance.now() / 60 | 0); g.strokeRect(sel.x * zoom + 1, sel.y * zoom + 1, sel.w * zoom - 2, sel.h * zoom - 2); g.setLineDash([]);
    }
    if (crop && crop.w && crop.h) {
      g.fillStyle = 'rgba(10,10,40,.45)';
      g.fillRect(0, 0, w, crop.y * zoom); g.fillRect(0, (crop.y + crop.h) * zoom, w, hh - (crop.y + crop.h) * zoom);
      g.fillRect(0, crop.y * zoom, crop.x * zoom, crop.h * zoom); g.fillRect((crop.x + crop.w) * zoom, crop.y * zoom, w - (crop.x + crop.w) * zoom, crop.h * zoom);
      g.strokeStyle = '#ffc915'; g.lineWidth = 2; g.strokeRect(crop.x * zoom + 1, crop.y * zoom + 1, crop.w * zoom - 2, crop.h * zoom - 2);
    }
  }
  let previewT = 0;
  function tickPreview() {
    const c = document.getElementById('animPreview');
    if (!c || !doc || pane.hidden) return;
    previewT += 1 / 12;
    const n = doc.frames.length, f = n > 1 && playing ? Math.floor(previewT * doc.fps) % n : doc.cur;
    const g = c.getContext('2d'), k = Math.min(112 / doc.w, 112 / doc.h);
    g.clearRect(0, 0, 120, 120);
    tmp.width = doc.w; tmp.height = doc.h; tmp.getContext('2d').putImageData(doc.frames[Math.min(f, n - 1)], 0, 0);
    g.imageSmoothingEnabled = doc.smooth;
    g.drawImage(tmp, (120 - doc.w * k) / 2, (120 - doc.h * k) / 2, doc.w * k, doc.h * k);
  }
  function pt(e) {
    const r = els.view.getBoundingClientRect();
    return { x: Math.floor((e.clientX - r.left) / r.width * doc.w), y: Math.floor((e.clientY - r.top) / r.height * doc.h) };
  }
  const inside = p => p.x >= 0 && p.y >= 0 && p.x < doc.w && p.y < doc.h;
  // ---------- selection ----------
  function region(img, r) { return dataToCanvas(img).getContext('2d').getImageData(r.x, r.y, r.w, r.h); }
  function clearRect(img, r) { for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) setPx(img, x, y, [0, 0, 0, 0]); }
  function pasteOver(base, part, x0, y0) {
    const out = copy(base);
    for (let y = 0; y < part.height; y++) for (let x = 0; x < part.width; x++) { const p = px(part, x, y); if (p[3] > 0) setPx(out, x0 + x, y0 + y, p); }
    return out;
  }
  function lift() {
    if (!sel || sel.img) return;
    pushHist();
    sel.img = region(cur(), sel); clearRect(cur(), sel); sel.base = copy(cur());
    doc.frames[doc.cur] = pasteOver(sel.base, sel.img, sel.x, sel.y);
  }
  function dropSel() { sel = null; }
  function selCopy(cut) {
    if (!sel) return;
    clip = sel.img ? copy(sel.img) : region(cur(), sel);
    if (cut) { pushHist(); if (sel.img) doc.frames[doc.cur] = sel.base; else clearRect(cur(), sel); sel = null; dirty(); renderFrames(); }
    host.toast(cut ? 'Cut. Press 📋 Paste to put it somewhere (even on another frame).' : 'Copied. Go to any frame and press 📋 Paste.');
    draw(); renderSide();
  }
  function selPaste() {
    if (!clip) return;
    if (tool !== 'select') { tool = 'select'; renderToolbar(); }
    pushHist();
    const x = sel ? clamp(sel.x, 0, Math.max(0, doc.w - clip.width)) : 0, y = sel ? clamp(sel.y, 0, Math.max(0, doc.h - clip.height)) : 0;
    sel = { x, y, w: clip.width, h: clip.height, img: copy(clip), base: copy(cur()) };
    doc.frames[doc.cur] = pasteOver(sel.base, sel.img, x, y);
    dirty(); draw(); renderFrames(); renderSide();
    host.toast('Pasted. Drag it where you want it, then press ✓ Done.');
  }
  function selFlip() {
    if (!sel) return;
    lift();
    const o = blankImg(sel.img.width, sel.img.height);
    for (let y = 0; y < o.height; y++) for (let x = 0; x < o.width; x++) setPx(o, o.width - 1 - x, y, px(sel.img, x, y));
    sel.img = o; doc.frames[doc.cur] = pasteOver(sel.base, sel.img, sel.x, sel.y);
    dirty(); draw(); renderFrames();
  }
  function selDelete() {
    if (!sel) return;
    pushHist();
    if (sel.img) doc.frames[doc.cur] = sel.base; else clearRect(cur(), sel);
    sel = null; dirty(); draw(); renderFrames(); renderSide();
  }
  function wordsDialog(p) {
    const inp = h('input', { type: 'text', maxlength: 40, style: { width: '100%' }, placeholder: 'Like: GAME OVER' });
    host.dialog('🔤 Words', h('div', null, inp, h('p', { class: 'hint' }, 'Letter size comes from the slider on the right. Small pictures fit only a few letters.')), [
      { label: 'Cancel', cls: 'alt' },
      { label: 'Add the words', cls: 'go', onclick: () => { const t = inp.value.trim(); if (!t) return; pushHist(); stampText(cur(), p.x, p.y, t, hex2rgba(colour)); useColour(); dirty(); renderAll(); } }], { narrow: true });
    setTimeout(() => inp.focus(), 50);
  }
  function onDown(e) {
    if (!doc || e.button > 0) return;
    const p = pt(e);
    if (pickingFrom) {
      pickingFrom = false;
      if (inside(p)) { const c = px(cur(), p.x, p.y); if (c[3] > 10) replaceFrom = rgb2hex(c[0], c[1], c[2]); }
      renderSide(); return;
    }
    commitAdjust();
    els.view.setPointerCapture(e.pointerId);
    const c = tool === 'eraser' ? [0, 0, 0, 0] : hex2rgba(colour);
    if (tool === 'picker') { if (inside(p)) { const q = px(cur(), p.x, p.y); if (q[3] > 10) { colour = rgb2hex(q[0], q[1], q[2]); tool = 'pen'; renderToolbar(); renderSide(); } } return; }
    if (tool === 'crop') { drag = { tool, a: p }; crop = { x: clamp(p.x, 0, doc.w), y: clamp(p.y, 0, doc.h), w: 0, h: 0 }; return; }
    if (tool === 'select') {
      if (sel && p.x >= sel.x && p.y >= sel.y && p.x < sel.x + sel.w && p.y < sel.y + sel.h) { lift(); drag = { tool: 'selmove', a: p, ox: sel.x, oy: sel.y }; }
      else { sel = { x: clamp(p.x, 0, doc.w), y: clamp(p.y, 0, doc.h), w: 0, h: 0 }; drag = { tool, a: p }; }
      draw(); return;
    }
    if (tool === 'text') { if (inside(p)) wordsDialog(p); return; }
    if ((tool === 'fill' || tool === 'magic' || tool === 'gradient') && !inside(p)) return;
    pushHist();
    if (['pen', 'eraser', 'dither', 'shade'].includes(tool)) {
      const cc = tool === 'dither' ? 'dither' : tool === 'shade' ? 'shade' : c;
      drag = { tool, last: p, c: cc, rgb: hex2rgba(colour), done: new Set() };
      stamp(cur(), p.x, p.y, cc);
    }
    else if (tool === 'spray') { sprayAt(cur(), p.x, p.y, c); drag = { tool, c }; }
    else if (tool === 'fill') { fillAt(cur(), p.x, p.y, c); }
    else if (tool === 'magic') { magicErase(p.x, p.y); }
    else { drag = { tool, a: p, base: copy(cur()), c }; }
    if (!['eraser', 'magic', 'shade'].includes(tool)) useColour();
    dirty(); draw();
    if (!drag) { renderFrames(); renderToolbar(); }
  }
  function onMove(e) {
    if (!drag || !doc) return;
    const p = pt(e), f = cur();
    if (['pen', 'eraser', 'dither', 'shade'].includes(drag.tool)) { line(f, drag.last.x, drag.last.y, p.x, p.y, drag.c); drag.last = p; }
    else if (drag.tool === 'spray') sprayAt(f, p.x, p.y, drag.c);
    else if (drag.tool === 'select') {
      const x0 = clamp(Math.min(drag.a.x, p.x), 0, doc.w), y0 = clamp(Math.min(drag.a.y, p.y), 0, doc.h);
      sel = { x: x0, y: y0, w: clamp(Math.max(drag.a.x, p.x) + 1, 0, doc.w) - x0, h: clamp(Math.max(drag.a.y, p.y) + 1, 0, doc.h) - y0 };
    } else if (drag.tool === 'selmove') {
      sel.x = drag.ox + p.x - drag.a.x; sel.y = drag.oy + p.y - drag.a.y;
      doc.frames[doc.cur] = pasteOver(sel.base, sel.img, sel.x, sel.y);
    }
    else if (drag.tool === 'crop') {
      const x0 = clamp(Math.min(drag.a.x, p.x), 0, doc.w), y0 = clamp(Math.min(drag.a.y, p.y), 0, doc.h);
      const x1 = clamp(Math.max(drag.a.x, p.x) + 1, 0, doc.w), y1 = clamp(Math.max(drag.a.y, p.y) + 1, 0, doc.h);
      crop = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    } else if (drag.tool === 'move') {
      const dx = p.x - drag.a.x, dy = p.y - drag.a.y, src = drag.base, out = blankImg(doc.w, doc.h);
      for (let y = 0; y < doc.h; y++) for (let x = 0; x < doc.w; x++) { const sx = x - dx, sy = y - dy; if (sx >= 0 && sy >= 0 && sx < doc.w && sy < doc.h) setPx(out, x, y, px(src, sx, sy)); }
      doc.frames[doc.cur] = out;
    } else {
      const img = copy(drag.base);
      if (drag.tool === 'line') line(img, drag.a.x, drag.a.y, p.x, p.y, drag.c);
      if (drag.tool === 'rect') box(img, drag.a, p, drag.c);
      if (drag.tool === 'ellipse') ellipse(img, drag.a, p, drag.c);
      if (drag.tool === 'shape') drawShape(img, shape, drag.a, p, drag.c);
      if (drag.tool === 'gradient') gradientFill(img, drag.a, p, drag.base);
      doc.frames[doc.cur] = img;
    }
    draw();
  }
  function onUp() {
    if (!drag) return;
    const t = drag.tool; drag = null;
    if (t === 'crop') { if (!crop || crop.w < 1 || crop.h < 1) crop = null; renderToolbar(); draw(); return; }
    if (t === 'select') { if (!sel || sel.w < 1 || sel.h < 1) sel = null; renderSide(); draw(); return; }
    if (t === 'selmove') dirty();
    renderFrames(); renderToolbar();
  }

  // Keyboard shortcuts while the Art tab is open. Returns true if it used the key.
  function key(e) {
    if (!doc) return false;
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (mod && k === 'z' && !e.shiftKey) { back(hist, fut); return true; }
    if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) { back(fut, hist); return true; }
    if (mod && k === 's') { saveDoc(); return true; }
    if (mod && k === 'c' && sel) { selCopy(false); return true; }
    if (mod && k === 'x' && sel) { selCopy(true); return true; }
    if (mod && k === 'v' && clip && tool === 'select') { selPaste(); return true; }
    if (e.key === 'Escape' && sel) { dropSel(); draw(); renderSide(); return true; }
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { selDelete(); return true; }
    if (mod) return false;
    const t = TOOLS.find(x => x[3].toLowerCase() === k);
    if (t) { setTool(t[0]); return true; }
    if (k === '[') { size = Math.max(1, size - 1); renderSide(); return true; }
    if (k === ']') { size = Math.min(16, size + 1); renderSide(); return true; }
    if (e.key === 'Delete' && crop) { pushHist(); targets().forEach(f => { for (let y = crop.y; y < crop.y + crop.h; y++) for (let x = crop.x; x < crop.x + crop.w; x++) setPx(f, x, y, [0, 0, 0, 0]); }); dirty(); draw(); renderFrames(); return true; }
    return false;
  }

  // ---------- Claude (teacher only) ----------
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  // The picture as palette letters, the way Claude reads it ("." = see-through).
  function artForClaude() {
    let frames = doc.frames.map(copy);
    const count = () => { const set = new Set(); frames.forEach(f => { for (let i = 0; i < f.data.length; i += 4) if (f.data[i + 3] >= 128) set.add(rgb2hex(f.data[i], f.data[i + 1], f.data[i + 2])); }); return set; };
    let cols = count();
    if (cols.size > LETTERS.length) { reduceColours(frames, 48); cols = count(); }
    const palette = {}, letterOf = {};
    [...cols].forEach((c, i) => { palette[LETTERS[i]] = c; letterOf[c] = LETTERS[i]; });
    const grids = frames.map(f => {
      const rows = [];
      for (let y = 0; y < f.height; y++) {
        let r = '';
        for (let x = 0; x < f.width; x++) { const p = px(f, x, y); r += p[3] >= 128 ? letterOf[rgb2hex(p[0], p[1], p[2])] : '.'; }
        rows.push(r);
      }
      return rows;
    });
    // All frames side by side, enlarged, on a checkerboard, for Claude to look at.
    const n = frames.length, k = Math.max(1, Math.min(Math.floor(256 / Math.max(doc.w, doc.h)), Math.floor(1800 / (n * (doc.w + 2))))), gap = 6;
    const c = h('canvas', { width: n * doc.w * k + (n - 1) * gap, height: doc.h * k }), g = c.getContext('2d');
    g.fillStyle = '#444'; g.fillRect(0, 0, c.width, c.height);
    frames.forEach((f, i) => {
      const ox = i * (doc.w * k + gap), cs = Math.max(4, k * 2);
      for (let y = 0; y < doc.h * k; y += cs) for (let x = 0; x < doc.w * k; x += cs) { g.fillStyle = ((x + y) / cs) % 2 ? '#d8d8d8' : '#f4f4f4'; g.fillRect(ox + x, y, Math.min(cs, doc.w * k - x), Math.min(cs, doc.h * k - y)); }
      g.imageSmoothingEnabled = false; g.drawImage(dataToCanvas(f), ox, 0, doc.w * k, doc.h * k);
    });
    return { art: { name: doc.name, w: doc.w, h: doc.h, fps: doc.fps, palette, frames: grids }, sheet: c.toDataURL('image/png') };
  }
  function artFromClaude(a) {
    const cols = {};
    Object.keys(a.palette).forEach(k => { cols[k] = hex2rgba(a.palette[k]); });
    return a.frames.map(rows => {
      const d = blankImg(a.w, a.h);
      rows.forEach((r, y) => { for (let x = 0; x < a.w; x++) { const ch = r[x]; if (ch && ch !== '.' && cols[ch]) setPx(d, x, y, cols[ch]); } });
      return d;
    });
  }
  function claudeArt(prefill) {
    if (!doc || !host.canAskClaude || !host.canAskClaude()) return;
    commitAdjust(); dropSel();
    if (doc.w > 64 || doc.h > 64 || doc.frames.length > 16) {
      host.alert('Claude can fix pictures up to 64 × 64 pixels with up to 16 frames. This one is ' + doc.w + ' × ' + doc.h + ' with ' + doc.frames.length + ' frame' + (doc.frames.length > 1 ? 's' : '') + '. Try 📏 Resize or 🟪 Make it pixel art first (you can make it bigger again after).');
      return;
    }
    let dlg;
    const box = h('div');
    const ta = h('textarea', { rows: 4, style: { width: '100%' }, placeholder: 'Like: Clean up the stray pixels and add a dark outline.\nOr: Make the walk smoother with 4 frames.\nOr: Give the knight a red cape and shading.' });
    ta.value = prefill || '';
    const ideas = ['Clean up stray pixels and give it a neat dark outline.', 'Add shading: light from the top left, darker on the bottom right.', 'Make the animation smoother and stop it jittering.', 'Make a 4-frame walk animation from this drawing.', 'Make it look more detailed but keep the same colours.'];
    const model = h('select', null, h('option', { value: 'opus' }, 'Opus (best)'));
    const info = h('p', { class: 'hint' }, 'Checking Claude…');
    const go = h('button', { class: 'btn go' }, '🤖 Ask Claude to do it');
    const drawBox = () => {
      box.innerHTML = '';
      box.append(h('p', { class: 'hint' }, 'Tell Claude what to fix or change in "' + doc.name + '" (' + doc.w + ' × ' + doc.h + ', ' + doc.frames.length + ' frame' + (doc.frames.length > 1 ? 's' : '') + '). It changes the picture here; then you can keep it or press Undo.'),
        ta, h('div', { class: 'chips' }, ideas.map(t => h('button', { class: 'btn xs alt', onclick: () => { ta.value = t; } }, t))),
        h('div', { class: 'row', style: { gap: '8px', alignItems: 'center', marginTop: '6px', flexWrap: 'wrap' } }, h('label', null, 'Claude model ', model), go), info);
    };
    host.api('/api/admin/ai').then(st => {
      model.innerHTML = ''; st.models.forEach(m => model.append(h('option', { value: m.key }, m.label)));
      if (!st.ready) { info.textContent = '⚠ Claude needs your Claude API key first: Teacher Dashboard ▸ ⚙️ Class settings.'; go.disabled = true; return; }
      info.textContent = (st.test_mode ? 'Test mode (no real Claude). ' : '') + 'Used this month: $' + st.spent.toFixed(2) + (st.cap ? ' of your $' + st.cap.toFixed(2) + ' limit' : '') + '. A picture fix usually costs a few cents.';
    }).catch(e => { info.textContent = '⚠ ' + e.message; });
    go.addEventListener('click', async () => {
      const request = ta.value.trim();
      if (!request) { ta.focus(); return; }
      const sent = artForClaude(), d0 = doc;
      box.innerHTML = '';
      const status = h('p', { style: { fontWeight: '700' } }, '🤖 Claude is looking at the picture…');
      box.append(h('div', { class: 'bubble me', style: { maxWidth: '100%' } }, request), status, h('p', { class: 'hint' }, 'This usually takes 20 seconds to a couple of minutes. You can keep this open.'));
      try {
        const last = await host.stream('/api/admin/ai/art', { request, model: model.value, art: sent.art, sheet: sent.sheet, game_id: host.gameId() }, ev => {
          if (ev.progress) status.textContent = '🎨 Claude is drawing… (' + ev.progress.toLocaleString() + ' letters so far)';
        });
        if (!last || last.error || !last.done) throw new Error((last && last.error) || 'Claude did not finish. Try again.');
        if (doc !== d0) throw new Error('You opened a different picture, so Claude\'s picture was not used.');
        box.innerHTML = '';
        box.append(h('div', { class: 'bubble me', style: { maxWidth: '100%' } }, request),
          h('div', { class: 'bubble them', style: { maxWidth: '100%' } }, h('span', { class: 'tag' }, '🤖 Claude'), h('div', null, last.note || 'Done.')));
        if (last.art) {
          pushHist();
          doc.frames = artFromClaude(last.art); doc.w = last.art.w; doc.h = last.art.h; doc.fps = last.art.fps || doc.fps; doc.cur = Math.min(doc.cur, doc.frames.length - 1);
          dirty(); zoom = fitZoom(); renderAll();
          box.append(h('p', { class: 'hint' }, '✓ The picture changed (' + doc.w + ' × ' + doc.h + ', ' + doc.frames.length + ' frame' + (doc.frames.length > 1 ? 's' : '') + '). Cost about $' + (last.cost || 0).toFixed(3) + '. Press 💾 Save to keep it.'),
            h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } },
              h('button', { class: 'btn go', onclick: () => { dlg.close(); saveDoc(); } }, '💾 Keep and save'),
              h('button', { class: 'btn alt', onclick: () => { back(hist, fut); dlg.close(); host.toast('Claude\'s change was taken back.'); } }, '↶ Undo Claude\'s change'),
              h('button', { class: 'btn alt', onclick: () => { dlg.close(); claudeArt(); } }, '🤖 Ask for another change')));
        } else box.append(h('p', { class: 'hint' }, 'The picture was not changed. Cost about $' + (last.cost || 0).toFixed(3) + '.'), h('button', { class: 'btn alt', onclick: () => { dlg.close(); claudeArt(request); } }, 'Try again'));
      } catch (e) {
        box.innerHTML = '';
        box.append(h('p', { style: { color: '#c0263f', fontWeight: '700' } }, '⚠ ' + e.message), h('button', { class: 'btn alt', onclick: drawBox }, 'Try again'));
      }
    });
    drawBox();
    dlg = host.dialog('🤖 Ask Claude to fix this picture', box, [], { wide: true });
  }

  window.GS_ARTSTUDIO = {
    mount, show, hide, refresh, key, importFiles,
    openArt: (id, opts) => openArt(id, opts),
    openLibrary: (k, opts) => openLibrary(k, opts),
    newDrawing: opts => newDrawingDialog(opts),
    get doc() { return doc; },
    save: () => saveDoc(),
    askClaude: p => claudeArt(p),
  };
})();
