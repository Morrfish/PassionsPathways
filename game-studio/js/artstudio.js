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
  let tool = 'pen', colour = '#1d1b2e', size = 1, mirror = false, filled = false, tol = 25, everywhere = false, allFrames = true, onion = true, grid = true;
  let zoom = 12, hist = [], fut = [], recent = [];
  let drag = null, crop = null, adj = null, replaceFrom = '#ffffff', playing = true, pickingFrom = false;
  const PALETTE = ['#1d1b2e', '#3b3b4f', '#5d6b7e', '#9aa7b8', '#d9dde6', '#ffffff', '#5a1e1e', '#a3402b', '#e43b44', '#ff8fb1', '#ff7b1c', '#ffd23f', '#fff3a8', '#2e8a45', '#5ec24a', '#b6ff5c', '#1b8fa6', '#3ad6e8', '#2b2d5b', '#3e7bd6', '#8b5cf6', '#c084fc', '#5a3a22', '#9a6236', '#e0a75e', '#f7c59f', '#e9b48a', '#a86b4a'];
  const TOOLS = [
    ['pen', '✏️', 'Pen', 'B'], ['eraser', '🧽', 'Eraser', 'E'], ['fill', '🪣', 'Fill', 'G'], ['line', '📏', 'Line', 'L'],
    ['rect', '⬛', 'Box', 'R'], ['ellipse', '⚪', 'Circle', 'O'], ['picker', '💧', 'Pick a colour', 'I'],
    ['magic', '🪄', 'Magic eraser: click a colour to erase it', 'W'], ['move', '✋', 'Move the picture', 'M'], ['crop', '✂️', 'Crop', 'C'],
  ];

  // ---------- history ----------
  const snap = () => ({ w: doc.w, h: doc.h, cur: doc.cur, frames: doc.frames.map(copy) });
  function pushHist() { hist.push(snap()); if (hist.length > 40) hist.shift(); fut = []; }
  function back(from, to) {
    commitAdjust();
    if (!doc || !from.length) return;
    to.push(snap());
    const s = from.pop();
    doc.w = s.w; doc.h = s.h; doc.frames = s.frames; doc.cur = Math.min(s.cur, s.frames.length - 1);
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
  function stamp(img, x, y, c) {
    const o = Math.floor((size - 1) / 2);
    for (let dy = 0; dy < size; dy++) for (let dx = 0; dx < size; dx++) {
      setPx(img, x - o + dx, y - o + dy, c);
      if (mirror) setPx(img, img.width - 1 - (x - o + dx), y - o + dy, c);
    }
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
    if (mirror) { const mx = img.width - 1 - x; const r2 = flood(img, mx, y, p => cdist(p, from) <= t); r2.list.forEach(k => setPx(img, k % img.width, (k / img.width) | 0, c)); }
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
  function setTool(k) { commitAdjust(); tool = k; if (k !== 'crop') crop = null; renderToolbar(); renderSide(); draw(); }

  function renderFrames() {
    const f = els.frames; f.innerHTML = '';
    doc.frames.forEach((fr, i) => {
      const c = dataToCanvas(fr), t = h('canvas', { width: 56, height: 56 }), g = t.getContext('2d'), k = Math.min(52 / doc.w, 52 / doc.h);
      g.imageSmoothingEnabled = doc.smooth; g.drawImage(c, (56 - doc.w * k) / 2, (56 - doc.h * k) / 2, doc.w * k, doc.h * k);
      f.append(h('button', { class: 'frame' + (i === doc.cur ? ' on' : ''), title: 'Frame ' + (i + 1), onclick: () => { commitAdjust(); doc.cur = i; renderFrames(); draw(); } }, t, h('small', null, i + 1)));
    });
    const can = doc.frames.length < MAX_FRAMES;
    f.append(h('div', { class: 'frame-btns' },
      h('button', { class: 'btn xs alt', disabled: !can, title: 'Add an empty frame', onclick: () => { pushHist(); doc.frames.splice(doc.cur + 1, 0, blankImg(doc.w, doc.h)); doc.cur++; dirty(); renderAll(); } }, '＋ Frame'),
      h('button', { class: 'btn xs alt', disabled: !can, title: 'Copy this frame (best way to animate: copy, then change a little)', onclick: () => { pushHist(); doc.frames.splice(doc.cur + 1, 0, copy(cur())); doc.cur++; dirty(); renderAll(); } }, '⧉ Copy frame'),
      h('button', { class: 'btn xs alt', disabled: doc.cur === 0, title: 'Move frame left', onclick: () => { pushHist(); const [x] = doc.frames.splice(doc.cur, 1); doc.frames.splice(--doc.cur, 0, x); dirty(); renderAll(); } }, '◀'),
      h('button', { class: 'btn xs alt', disabled: doc.cur === doc.frames.length - 1, title: 'Move frame right', onclick: () => { pushHist(); const [x] = doc.frames.splice(doc.cur, 1); doc.frames.splice(++doc.cur, 0, x); dirty(); renderAll(); } }, '▶'),
      h('button', { class: 'btn xs bad', disabled: doc.frames.length < 2, title: 'Delete this frame', onclick: () => { pushHist(); doc.frames.splice(doc.cur, 1); doc.cur = Math.max(0, doc.cur - 1); dirty(); renderAll(); } }, '🗑'),
      doc.frames.length > 1 ? h('label', { class: 'check', title: 'See the frame before, faintly, to help animate' }, h('input', { type: 'checkbox', checked: onion, onchange: e => { onion = e.target.checked; draw(); } }), 'See last frame') : null));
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
      recent.length ? h('div', { class: 'palette recent', title: 'Colours you used' }, recent.map(c => h('button', { class: c === colour ? 'on' : '', style: { background: c }, title: c, onclick: () => setColour(c) }))) : null));
    // tool options
    const opts = [];
    if (['pen', 'eraser', 'line', 'rect', 'ellipse'].includes(tool)) opts.push(h('label', { class: 'field' }, h('span', null, 'Brush size: ' + size), h('input', { type: 'range', min: 1, max: 16, value: size, oninput: e => { size = Number(e.target.value); e.target.previousSibling.textContent = 'Brush size: ' + size; } })));
    if (['pen', 'eraser', 'line', 'rect', 'ellipse', 'fill'].includes(tool)) opts.push(h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: mirror, onchange: e => { mirror = e.target.checked; draw(); } }), '🪞 Mirror (draw both sides at once)'));
    if (['rect', 'ellipse'].includes(tool)) opts.push(h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: filled, onchange: e => { filled = e.target.checked; } }), 'Filled in'));
    if (['fill', 'magic'].includes(tool)) opts.push(tolField());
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
          : h('p', { class: 'hint' }, 'One frame. To animate, press ⧉ Copy frame below the picture and change the copy a little.')));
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
    if (tool === 'eraser' || tool === 'magic' || tool === 'picker' || tool === 'move' || tool === 'crop') tool = 'pen';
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
    tg.putImageData(cur(), 0, 0);
    g.drawImage(tmp, 0, 0, w, hh);
    if (grid && zoom >= 6) {
      g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1; g.beginPath();
      for (let x = 1; x < doc.w; x++) { g.moveTo(x * zoom + 0.5, 0); g.lineTo(x * zoom + 0.5, hh); }
      for (let y = 1; y < doc.h; y++) { g.moveTo(0, y * zoom + 0.5); g.lineTo(w, y * zoom + 0.5); }
      g.stroke();
    }
    if (mirror && ['pen', 'eraser', 'line', 'rect', 'ellipse', 'fill'].includes(tool)) {
      g.strokeStyle = 'rgba(255,61,245,.7)'; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, hh); g.stroke(); g.setLineDash([]);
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
    if ((tool === 'fill' || tool === 'magic') && !inside(p)) return;
    pushHist();
    if (tool === 'pen' || tool === 'eraser') { stamp(cur(), p.x, p.y, c); drag = { tool, last: p, c }; }
    else if (tool === 'fill') { fillAt(cur(), p.x, p.y, c); }
    else if (tool === 'magic') { magicErase(p.x, p.y); }
    else { drag = { tool, a: p, base: copy(cur()), c }; }
    if (tool !== 'eraser' && tool !== 'magic') useColour();
    dirty(); draw();
    if (!drag) { renderFrames(); renderToolbar(); }
  }
  function onMove(e) {
    if (!drag || !doc) return;
    const p = pt(e), f = cur();
    if (drag.tool === 'pen' || drag.tool === 'eraser') { line(f, drag.last.x, drag.last.y, p.x, p.y, drag.c); drag.last = p; }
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
      doc.frames[doc.cur] = img;
    }
    draw();
  }
  function onUp() {
    if (!drag) return;
    const t = drag.tool; drag = null;
    if (t === 'crop') { if (!crop || crop.w < 1 || crop.h < 1) crop = null; renderToolbar(); draw(); return; }
    renderFrames(); renderToolbar();
  }

  // Keyboard shortcuts while the Art tab is open. Returns true if it used the key.
  function key(e) {
    if (!doc) return false;
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (mod && k === 'z' && !e.shiftKey) { back(hist, fut); return true; }
    if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) { back(fut, hist); return true; }
    if (mod && k === 's') { saveDoc(); return true; }
    if (mod) return false;
    const t = TOOLS.find(x => x[3].toLowerCase() === k);
    if (t) { setTool(t[0]); return true; }
    if (k === '[') { size = Math.max(1, size - 1); renderSide(); return true; }
    if (k === ']') { size = Math.min(16, size + 1); renderSide(); return true; }
    if (e.key === 'Delete' && crop) { pushHist(); targets().forEach(f => { for (let y = crop.y; y < crop.y + crop.h; y++) for (let x = crop.x; x < crop.x + crop.w; x++) setPx(f, x, y, [0, 0, 0, 0]); }); dirty(); draw(); renderFrames(); return true; }
    return false;
  }

  window.GS_ARTSTUDIO = {
    mount, show, hide, refresh, key, importFiles,
    openArt: (id, opts) => openArt(id, opts),
    openLibrary: (k, opts) => openLibrary(k, opts),
    newDrawing: opts => newDrawingDialog(opts),
    get doc() { return doc; },
    save: () => saveDoc(),
  };
})();
