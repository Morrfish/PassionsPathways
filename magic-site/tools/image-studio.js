/* Image tools, studio part: cropper, annotation layer, mockup frames, Photo Editor, Screenshot Studio,
 * crop, redact/pixelate, compare, viewer and the device/window mockups. Loaded on demand by image.js. */
(function () {
  'use strict';
  const I = window.MMIMG, h = I.h, el = h.el, clamp = I.clamp;

  if (!document.getElementById('mmi-css2')) document.head.append(el('style', { id: 'mmi-css2', text: `
.mmi-cropwrap{position:relative;display:inline-block;touch-action:none;user-select:none;overflow:hidden;line-height:0;max-width:100%}
.mmi-cropwrap>canvas{display:block;max-width:100%;max-height:68vh}
.mmi-cropbox{position:absolute;border:2px solid #fff;box-shadow:0 0 0 9999px rgba(10,0,25,.55);cursor:move;background-image:linear-gradient(rgba(255,255,255,.35),rgba(255,255,255,.35)),linear-gradient(rgba(255,255,255,.35),rgba(255,255,255,.35)),linear-gradient(90deg,rgba(255,255,255,.35),rgba(255,255,255,.35)),linear-gradient(90deg,rgba(255,255,255,.35),rgba(255,255,255,.35));background-size:100% 1px,100% 1px,1px 100%,1px 100%;background-position:0 33.33%,0 66.66%,33.33% 0,66.66% 0;background-repeat:no-repeat}
.mmi-hd{position:absolute;width:16px;height:16px;margin:-8px 0 0 -8px;background:#fcc005;border:2px solid #1f0341;border-radius:50%}
.mmi-cropsize{position:absolute;left:4px;top:4px;background:rgba(31,3,65,.8);color:#fff;font:600 12px/1.4 var(--mono);padding:1px 6px;border-radius:6px;pointer-events:none;white-space:nowrap}
.mmi-canvas-draw{touch-action:none;cursor:crosshair}
.mmi-canvas-draw.sel{cursor:default}
.mmi-tools{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px}
.mmi-tool{border:2.5px solid var(--line);border-radius:10px;background:var(--field);color:var(--ink);padding:6px 2px;font:600 12px var(--display);cursor:pointer;text-align:center}
.mmi-tool b{display:block;font-size:18px;line-height:1.1}
.mmi-tool.on{background:var(--gold);color:var(--plum)}
.mmi-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.mmi-bar .mm-input{width:auto}
.mmi-cmp{position:relative;touch-action:none;user-select:none;line-height:0;display:inline-block;max-width:100%}
.mmi-cmp canvas{display:block;max-width:100%;max-height:70vh}
.mmi-viewer{position:relative;height:66vh;min-height:320px;border:2.5px solid var(--line);border-radius:12px;overflow:hidden;background:repeating-conic-gradient(var(--soft) 0 25%,var(--field) 0 50%) 0 0/18px 18px;cursor:grab;touch-action:none}
.mmi-viewer:fullscreen{border-radius:0;height:100vh;background:#111}
.mmi-viewer img{position:absolute;left:50%;top:50%;transform-origin:0 0;max-width:none;user-select:none;-webkit-user-drag:none;image-rendering:auto}
.mmi-viewer.px img{image-rendering:pixelated}
.mmi-vbar{position:absolute;left:10px;bottom:10px;display:flex;gap:6px;flex-wrap:wrap;z-index:2}
.mmi-vinfo{position:absolute;right:10px;top:10px;background:rgba(31,3,65,.82);color:#fff;font:600 13px var(--font);padding:4px 10px;border-radius:999px;z-index:2}
`}));

  /* ================= cropper ================= */
  I.cropUI = (canvas, opts = {}) => {
    const wrap = el('div', { class: 'mmi-cropwrap' }, canvas);
    const box = el('div', { class: 'mmi-cropbox' }), lab = el('div', { class: 'mmi-cropsize' });
    const dirs = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'], pos = { nw: [0, 0], n: [50, 0], ne: [100, 0], e: [100, 50], se: [100, 100], s: [50, 100], sw: [0, 100], w: [0, 50] };
    dirs.forEach(d => box.append(el('div', { class: 'mmi-hd', 'data-d': d, style: `left:${pos[d][0]}%;top:${pos[d][1]}%;cursor:${d}-resize` })));
    box.append(lab); wrap.append(box);
    const W = () => canvas.width, H = () => canvas.height, scaleOut = opts.scale || 1;
    let r = { x: 0, y: 0, w: W(), h: H() }, ratio = null;
    const place = () => {
      const cr = canvas.getBoundingClientRect(), wr = wrap.getBoundingClientRect(); if (!cr.width) return;
      const k = cr.width / W();
      Object.assign(box.style, { left: (cr.left - wr.left + r.x * k) + 'px', top: (cr.top - wr.top + r.y * k) + 'px', width: r.w * k + 'px', height: r.h * k + 'px' });
      lab.textContent = `${Math.round(r.w / scaleOut)} × ${Math.round(r.h / scaleOut)}`;
    };
    const ro = new ResizeObserver(place); ro.observe(canvas);
    const pt = e => { const cr = canvas.getBoundingClientRect(); return { x: clamp((e.clientX - cr.left) / cr.width * W(), 0, W()), y: clamp((e.clientY - cr.top) / cr.height * H(), 0, H()) }; };
    const fromAnchor = (ax, ay, px, py) => {
      let w = Math.abs(px - ax), hh = Math.abs(py - ay); const sx = px >= ax ? 1 : -1, sy = py >= ay ? 1 : -1;
      if (ratio) { const mw = sx > 0 ? W() - ax : ax, mh = sy > 0 ? H() - ay : ay; w = Math.min(Math.max(w, hh * ratio), mw, mh * ratio); hh = w / ratio; }
      return { x: sx > 0 ? ax : ax - w, y: sy > 0 ? ay : ay - hh, w, h: hh };
    };
    let drag = null;
    wrap.addEventListener('pointerdown', e => {
      e.preventDefault(); wrap.setPointerCapture(e.pointerId);
      const p = pt(e), d = e.target.dataset && e.target.dataset.d;
      if (d) drag = { mode: d, r0: { ...r }, p0: p };
      else if (e.target === box || e.target === lab) drag = { mode: 'move', r0: { ...r }, p0: p };
      else drag = { mode: 'new', p0: p };
    });
    wrap.addEventListener('pointermove', e => {
      if (!drag) return; const p = pt(e), r0 = drag.r0;
      if (drag.mode === 'move') { r = { ...r0, x: clamp(r0.x + p.x - drag.p0.x, 0, W() - r0.w), y: clamp(r0.y + p.y - drag.p0.y, 0, H() - r0.h) }; }
      else if (drag.mode === 'new') { const n = fromAnchor(drag.p0.x, drag.p0.y, p.x, p.y); if (n.w > 2 && n.h > 2) r = n; }
      else {
        const d = drag.mode, L = r0.x, T = r0.y, R = r0.x + r0.w, B = r0.y + r0.h;
        if (d.length === 2) { const ax = d.includes('w') ? R : L, ay = d.includes('n') ? B : T; r = fromAnchor(ax, ay, p.x, p.y); }
        else if (d === 'n' || d === 's') { const ay = d === 'n' ? B : T; let hh = Math.abs(p.y - ay), w = r0.w; if (ratio) { w = Math.min(hh * ratio, W()); hh = w / ratio; } const cx = clamp(L + r0.w / 2 - w / 2, 0, W() - w); r = { x: cx, y: p.y < ay ? ay - hh : ay, w, h: hh }; }
        else { const ax = d === 'w' ? R : L; let w = Math.abs(p.x - ax), hh = r0.h; if (ratio) { hh = Math.min(w / ratio, H()); w = hh * ratio; } const cy = clamp(T + r0.h / 2 - hh / 2, 0, H() - hh); r = { x: p.x < ax ? ax - w : ax, y: cy, w, h: hh }; }
        r.w = Math.max(4, r.w); r.h = Math.max(4, r.h);
      }
      place(); opts.onChange && opts.onChange(api.get());
    });
    const end = () => { if (drag) { drag = null; opts.onChange && opts.onChange(api.get()); } };
    wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', end);
    const api = {
      el: wrap,
      get: () => ({ x: Math.round(r.x / scaleOut), y: Math.round(r.y / scaleOut), w: Math.max(1, Math.round(r.w / scaleOut)), h: Math.max(1, Math.round(r.h / scaleOut)) }),
      set: v => { r = { x: v.x * scaleOut, y: v.y * scaleOut, w: v.w * scaleOut, h: v.h * scaleOut }; r.x = clamp(r.x, 0, W() - 1); r.y = clamp(r.y, 0, H() - 1); r.w = Math.min(r.w, W() - r.x); r.h = Math.min(r.h, H() - r.y); place(); },
      setRatio: (rt, keep) => {
        ratio = rt || null;
        if (ratio && !keep) { let w = W() * 0.9, hh = w / ratio; if (hh > H() * 0.9) { hh = H() * 0.9; w = hh * ratio; } r = { x: (W() - w) / 2, y: (H() - hh) / 2, w, h: hh }; }
        if (!ratio && !keep) r = { x: 0, y: 0, w: W(), h: H() };
        place(); opts.onChange && opts.onChange(api.get());
      },
      place, destroy: () => ro.disconnect(),
    };
    requestAnimationFrame(place);
    return api;
  };

  /* ================= annotation shapes ================= */
  const SH = I.SHAPES = {
    select: ['🖐️', 'Move'], pen: ['✏️', 'Pen'], line: ['📏', 'Line'], arrow: ['➡️', 'Arrow'], rect: ['⬜', 'Box'], ellipse: ['⭕', 'Circle'],
    text: ['🔤', 'Text'], highlight: ['🖍️', 'Highlight'], step: ['①', 'Number'], blur: ['💧', 'Blur'], pixel: ['🟪', 'Pixelate'], box: ['⬛', 'Redact'],
  };
  const bb = s => {
    if (s.t === 'pen') { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of s.pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; }
    if (s.t === 'text') return { x: s.x, y: s.y, w: s.bw || s.size * 4, h: s.bh || s.size * 1.2 };
    if (s.t === 'image') return { x: s.x, y: s.y, w: s.w, h: s.h };
    if (s.t === 'step') return { x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 };
    return { x: Math.min(s.x1, s.x2), y: Math.min(s.y1, s.y2), w: Math.abs(s.x2 - s.x1), h: Math.abs(s.y2 - s.y1) };
  };
  I.shapeBox = bb;
  I.moveShape = (s, dx, dy) => {
    if (s.pts) s.pts = s.pts.map(([x, y]) => [x + dx, y + dy]);
    if ('x1' in s) { s.x1 += dx; s.x2 += dx; s.y1 += dy; s.y2 += dy; }
    if ('x' in s) { s.x += dx; s.y += dy; }
  };
  I.cloneShape = s => Object.assign({}, s, s.pts ? { pts: s.pts.map(p => p.slice()) } : null);
  /** draw shape s (in image units) onto context x at scale k; base = the picture under it at the same scale */
  I.drawShape = (x, s, base, k) => {
    if (s.hidden) return;
    x.save(); x.globalAlpha = s.op ?? 1; x.lineCap = 'round'; x.lineJoin = 'round';
    const lw = (s.lw || 4) * k; x.strokeStyle = s.color; x.fillStyle = s.color; x.lineWidth = lw;
    const b = bb(s), X = b.x * k, Y = b.y * k, Wd = b.w * k, Hd = b.h * k;
    switch (s.t) {
      case 'rect': if (s.fill) { x.globalAlpha *= 0.35; x.fillRect(X, Y, Wd, Hd); x.globalAlpha /= 0.35; } I.round(x, X, Y, Wd, Hd, lw * 0.8); x.stroke(); break;
      case 'ellipse': x.beginPath(); x.ellipse(X + Wd / 2, Y + Hd / 2, Wd / 2, Hd / 2, 0, 0, Math.PI * 2); if (s.fill) { x.globalAlpha *= 0.35; x.fill(); x.globalAlpha /= 0.35; } x.stroke(); break;
      case 'line': case 'arrow': {
        const x1 = s.x1 * k, y1 = s.y1 * k, x2 = s.x2 * k, y2 = s.y2 * k, a = Math.atan2(y2 - y1, x2 - x1), hl = Math.max(lw * 3.2, 10 * k);
        x.beginPath(); x.moveTo(x1, y1); x.lineTo(s.t === 'arrow' ? x2 - Math.cos(a) * hl * 0.6 : x2, s.t === 'arrow' ? y2 - Math.sin(a) * hl * 0.6 : y2); x.stroke();
        if (s.t === 'arrow') { x.beginPath(); x.moveTo(x2, y2); x.lineTo(x2 - hl * Math.cos(a - 0.45), y2 - hl * Math.sin(a - 0.45)); x.lineTo(x2 - hl * Math.cos(a + 0.45), y2 - hl * Math.sin(a + 0.45)); x.closePath(); x.fill(); }
        break;
      }
      case 'pen': x.beginPath(); s.pts.forEach(([px, py], i) => i ? x.lineTo(px * k, py * k) : x.moveTo(px * k, py * k)); if (s.pts.length === 1) x.lineTo(s.pts[0][0] * k + 0.1, s.pts[0][1] * k); x.stroke(); break;
      case 'highlight': x.globalCompositeOperation = 'multiply'; x.globalAlpha *= 0.45; x.fillRect(X, Y, Wd, Hd); break;
      case 'box': x.fillRect(X, Y, Wd, Hd); break;
      case 'blur': case 'pixel': {
        if (Wd < 1 || Hd < 1 || !base) break;
        const amt = Math.max(2, (s.amt || 12) * k), pad = s.t === 'blur' ? Math.ceil(amt * 2) : 0;
        const sx = Math.max(0, Math.floor(X - pad)), sy = Math.max(0, Math.floor(Y - pad)), ex = Math.min(base.width, Math.ceil(X + Wd + pad)), ey = Math.min(base.height, Math.ceil(Y + Hd + pad));
        if (ex <= sx || ey <= sy) break;
        let part = I.crop(base, sx, sy, ex - sx, ey - sy);
        part = s.t === 'blur' ? I.blur(part, amt) : I.pixelate(part, amt);
        x.beginPath(); x.rect(X, Y, Wd, Hd); x.clip(); x.drawImage(part, sx, sy); break;
      }
      case 'text': {
        const r = I.text(x, s.text || ' ', { x: s.x * k, y: s.y * k, size: s.size * k, font: s.font || 'Fredoka', weight: 700, color: s.color, stroke: s.stroke || null, strokeW: s.stroke ? s.size * k * 0.14 : 0, align: 'left', valign: 'top', box: s.bg || null, lineH: 1.2 });
        x.font = `700 ${s.size * k}px ${I.fontStack(s.font || 'Fredoka')}`;
        s.bw = Math.max(...r.lines.map(l => x.measureText(l).width)) / k; s.bh = r.height / k; break;
      }
      case 'step': {
        const r = s.r * k; x.beginPath(); x.arc(s.x * k, s.y * k, r, 0, Math.PI * 2); x.fill();
        x.lineWidth = r * 0.14; x.strokeStyle = '#fff'; x.stroke();
        x.fillStyle = '#fff'; x.font = `800 ${r * 1.15}px ${I.fontStack('Fredoka')}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(s.n), s.x * k, s.y * k + r * 0.05); break;
      }
      case 'image': x.drawImage(s.img, X, Y, Wd, Hd); break;
    }
    x.restore();
  };
  I.drawShapes = (x, shapes, base, k) => shapes.forEach(s => I.drawShape(x, s, base, k));

  /** interactive layer over a display canvas. host: {canvas, toImg(e)→{x,y}, redraw(), unit()→px per 1%, onSelect?} */
  I.annotator = (host) => {
    const A = { shapes: [], tool: 'arrow', sel: -1, style: { color: '#fb695f', width: 0.6, fill: false, size: 5, font: 'Fredoka', text: 'Look here!', amt: 1.6, stroke: true, bg: false }, hist: [[]], hi: 0 };
    const cv = host.canvas;
    cv.classList.add('mmi-canvas-draw');
    const snap = () => A.shapes.map(I.cloneShape);
    A.commit = () => { A.hist = A.hist.slice(0, A.hi + 1); A.hist.push(snap()); if (A.hist.length > 60) A.hist.shift(); A.hi = A.hist.length - 1; host.onChange && host.onChange(); };
    A.undo = () => { if (A.hi > 0) { A.hi--; A.shapes = A.hist[A.hi].map(I.cloneShape); A.sel = -1; host.redraw(); host.onChange && host.onChange(); } };
    A.redo = () => { if (A.hi < A.hist.length - 1) { A.hi++; A.shapes = A.hist[A.hi].map(I.cloneShape); A.sel = -1; host.redraw(); host.onChange && host.onChange(); } };
    A.setTool = t => { A.tool = t; cv.classList.toggle('sel', t === 'select'); };
    A.del = () => { if (A.sel >= 0) { A.shapes.splice(A.sel, 1); A.sel = -1; A.commit(); host.redraw(); } };
    A.selected = () => A.shapes[A.sel];
    A.hit = (p) => { const tol = host.unit() * 1.2; for (let i = A.shapes.length - 1; i >= 0; i--) { const s = A.shapes[i]; if (s.hidden) continue; const b = bb(s); if (p.x >= b.x - tol && p.x <= b.x + b.w + tol && p.y >= b.y - tol && p.y <= b.y + b.h + tol) return i; } return -1; };
    A.drawSel = (x, k) => { const s = A.selected(); if (!s) return; const b = bb(s), pad = host.unit() * 0.6; x.save(); x.setLineDash([6, 4]); x.lineWidth = 2; x.strokeStyle = '#fcc005'; x.strokeRect((b.x - pad) * k, (b.y - pad) * k, (b.w + pad * 2) * k, (b.h + pad * 2) * k); x.strokeStyle = '#1f0341'; x.lineDashOffset = 5; x.strokeRect((b.x - pad) * k, (b.y - pad) * k, (b.w + pad * 2) * k, (b.h + pad * 2) * k); x.restore(); };
    let drag = null;
    const down = e => {
      if (host.enabled && !host.enabled()) return;
      e.preventDefault(); cv.setPointerCapture(e.pointerId);
      const p = host.toImg(e), st = A.style, u = host.unit();
      if (A.tool === 'select') { A.sel = A.hit(p); drag = A.sel >= 0 ? { mode: 'move', last: p } : null; host.redraw(); host.onSelect && host.onSelect(); return; }
      if (A.tool === 'text') { A.shapes.push({ t: 'text', x: p.x, y: p.y, text: st.text || 'Text', size: st.size * u, color: st.color, font: st.font, stroke: st.stroke ? (isLight(st.color) ? '#1f0341' : '#ffffff') : null, bg: st.bg ? (isLight(st.color) ? 'rgba(31,3,65,.85)' : 'rgba(255,255,255,.9)') : null }); A.sel = A.shapes.length - 1; A.commit(); host.redraw(); host.onSelect && host.onSelect(); return; }
      if (A.tool === 'step') { const n = A.shapes.filter(s => s.t === 'step').length + 1; A.shapes.push({ t: 'step', x: p.x, y: p.y, r: st.size * u * 0.75, n, color: st.color }); A.sel = -1; A.commit(); host.redraw(); return; }
      const s = { t: A.tool, color: A.tool === 'highlight' ? (st.color === '#fb695f' ? '#fcc005' : st.color) : A.tool === 'box' ? '#000000' : st.color, lw: st.width * u, fill: st.fill, amt: st.amt * u };
      if (A.tool === 'pen') s.pts = [[p.x, p.y]]; else { s.x1 = s.x2 = p.x; s.y1 = s.y2 = p.y; }
      A.shapes.push(s); A.sel = -1; drag = { mode: 'draw', s };
    };
    const move = e => {
      if (!drag) return; const p = host.toImg(e);
      if (drag.mode === 'move') { I.moveShape(A.selected(), p.x - drag.last.x, p.y - drag.last.y); drag.last = p; }
      else if (drag.s.pts) drag.s.pts.push([p.x, p.y]);
      else { drag.s.x2 = p.x; drag.s.y2 = p.y; if (e.shiftKey && /rect|ellipse/.test(drag.s.t)) { const d = Math.max(Math.abs(p.x - drag.s.x1), Math.abs(p.y - drag.s.y1)); drag.s.x2 = drag.s.x1 + Math.sign(p.x - drag.s.x1) * d; drag.s.y2 = drag.s.y1 + Math.sign(p.y - drag.s.y1) * d; } }
      host.redraw(true);
    };
    const up = () => {
      if (!drag) return; const d = drag; drag = null;
      if (d.mode === 'draw') { const b = bb(d.s), u = host.unit(); if (!d.s.pts && b.w < u * 0.4 && b.h < u * 0.4) { A.shapes.pop(); host.redraw(); return; } }
      A.commit(); host.redraw();
    };
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    return A;
  };
  const isLight = hex => { const [r, g, b] = I.hex2rgb(hex); return I.lum(r, g, b) > 150; };

  /** the tool palette + style controls for an annotator */
  I.annotPanel = (A, tools, redraw, extra) => {
    const grid = el('div', { class: 'mmi-tools' });
    const paint = () => grid.querySelectorAll('.mmi-tool').forEach(b => b.classList.toggle('on', b.dataset.t === A.tool));
    tools.forEach(t => grid.append(el('button', { class: 'mmi-tool', type: 'button', 'data-t': t, title: SH[t][1], onclick: () => { A.setTool(t); paint(); syncShow(); } }, el('b', null, SH[t][0]), SH[t][1])));
    const st = A.style;
    const applySel = (k) => { const s = A.selected(); if (!s) return; if (k === 'color' && s.t !== 'box') s.color = st.color; if (k === 'text' && s.t === 'text') s.text = st.text; if (k === 'size' && s.t === 'text') s.size = st.size * (A.unitFn ? A.unitFn() : 1); if (k === 'font' && s.t === 'text') s.font = st.font; if (k === 'width' && s.lw) s.lw = st.width * (A.unitFn ? A.unitFn() : 1); if (k === 'amt' && s.amt) s.amt = st.amt * (A.unitFn ? A.unitFn() : 1); if (k === 'fill' && 'fill' in s) s.fill = st.fill; redraw(); };
    const form = I.form([
      { t: 'color', k: 'color', l: 'Color', show: () => !/blur|pixel|box/.test(A.tool) },
      { t: 'range', k: 'width', l: 'Line width', min: 0.1, max: 3, step: 0.05, show: () => /pen|line|arrow|rect|ellipse/.test(A.tool) },
      { t: 'check', k: 'fill', l: 'Tinted fill', show: () => /rect|ellipse/.test(A.tool) },
      { t: 'area', k: 'text', l: 'Text (click the picture to place it)', rows: 2, show: () => A.tool === 'text' || A.selected()?.t === 'text' },
      { t: 'range', k: 'size', l: 'Size', min: 1, max: 20, step: 0.25, show: () => A.tool === 'text' || A.tool === 'step' || A.selected()?.t === 'text' },
      { t: 'select', k: 'font', l: 'Font', o: I.FONTS, show: () => A.tool === 'text' || A.selected()?.t === 'text' },
      { t: 'row', items: [{ t: 'check', k: 'stroke', l: 'Outline' }, { t: 'check', k: 'bg', l: 'Label box' }], show: () => A.tool === 'text' },
      { t: 'range', k: 'amt', l: 'Strength', min: 0.4, max: 5, step: 0.1, show: () => /blur|pixel/.test(A.tool) },
    ], st, k => applySel(k));
    const syncShow = () => form.sync();
    const btns = el('div', { class: 'mmi-btns' }, h.btn('↶ Undo', () => A.undo(), 'small'), h.btn('↷ Redo', () => A.redo(), 'small'), h.btn('🗑 Delete selected', () => A.del(), 'small'), h.btn('Clear all', () => { if (A.shapes.length) { A.shapes = []; A.sel = -1; A.commit(); redraw(); } }, 'small'));
    paint();
    const node = el('div', { class: 'mmi-form' }, grid, form, btns, extra || null, el('small', { class: 'mm-muted' }, 'Tip: pick 🖐️ Move to drag things around; Delete removes the selected item; Shift keeps boxes square.'));
    node.sync = () => { paint(); form.pull(); };
    return node;
  };
  // keyboard shortcuts for an annotator while mounted
  const keys = (A, extra) => {
    const fn = e => {
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && A.sel >= 0) { e.preventDefault(); A.del(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? A.redo() : A.undo(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); A.redo(); }
      else extra && extra(e);
    };
    document.addEventListener('keydown', fn); return () => document.removeEventListener('keydown', fn);
  };

  /* ================= mockup / frame engine ================= */
  const coverTop = (x, img, dx, dy, dw, dh, align = 'top') => {
    const s = Math.max(dw / img.width, dh / img.height), sw = dw / s, sh = dh / s;
    const sx = (img.width - sw) / 2, sy = align === 'top' ? 0 : (img.height - sh) / 2;
    x.imageSmoothingQuality = 'high'; x.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  };
  const DEVICE = { black: ['#16161a', '#2c2c33'], silver: ['#d9dbe1', '#b5b8c1'], gold: ['#eadbc2', '#c9b391'], purple: ['#5a3d8a', '#3d2766'], blue: ['#36506e', '#23364d'] };
  I.frameWindow = (shot, type, o = {}) => {
    const W = shot.width, u = clamp(W / 1000, 0.6, 4), dark = o.theme === 'dark';
    const bar = Math.round((type === 'browser' ? 52 : 36) * u), R = (type === 'windows' ? 9 : 12) * u;
    const c = I.mk(W, shot.height + bar), x = c.getContext('2d');
    x.save(); I.round(x, 0, 0, W, c.height, R); x.clip();
    x.fillStyle = type === 'windows' ? (dark ? '#202020' : '#f3f3f3') : (dark ? '#2b2b31' : '#e8e8ec'); x.fillRect(0, 0, W, bar);
    x.drawImage(shot, 0, bar);
    x.fillStyle = dark ? 'rgba(0,0,0,.6)' : 'rgba(0,0,0,.12)'; x.fillRect(0, bar - Math.max(1, u), W, Math.max(1, u));
    const txt = dark ? '#d8d8de' : '#4a4a55', font = (s, wgt = 500) => `${wgt} ${s * u}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
    const lights = (cx0) => ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => { x.beginPath(); x.arc(cx0 + i * 20 * u, bar / 2, 6.2 * u, 0, Math.PI * 2); x.fillStyle = col; x.fill(); x.lineWidth = 0.8 * u; x.strokeStyle = 'rgba(0,0,0,.15)'; x.stroke(); });
    if (type === 'mac') {
      lights(20 * u);
      if (o.title) { x.fillStyle = txt; x.font = font(13, 600); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.title, W / 2, bar / 2 + u); }
    } else if (type === 'windows') {
      x.fillStyle = '#7a3fd6'; I.round(x, 14 * u, bar / 2 - 7 * u, 14 * u, 14 * u, 3 * u); x.fill();
      if (o.title) { x.fillStyle = txt; x.font = font(12.5); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(o.title, 38 * u, bar / 2 + u); }
      const bw = 46 * u; x.strokeStyle = txt; x.lineWidth = Math.max(1, u);
      const cx = i => W - bw * (3 - i) + bw / 2, cy = bar / 2;
      x.beginPath(); x.moveTo(cx(0) - 5 * u, cy); x.lineTo(cx(0) + 5 * u, cy); x.stroke();
      x.strokeRect(cx(1) - 5 * u, cy - 5 * u, 10 * u, 10 * u);
      x.fillStyle = '#c42b1c'; if (o.closeRed) x.fillRect(W - bw, 0, bw, bar);
      x.beginPath(); x.moveTo(cx(2) - 5 * u, cy - 5 * u); x.lineTo(cx(2) + 5 * u, cy + 5 * u); x.moveTo(cx(2) + 5 * u, cy - 5 * u); x.lineTo(cx(2) - 5 * u, cy + 5 * u); x.stroke();
    } else {
      lights(20 * u);
      x.fillStyle = txt; x.font = font(20, 400); x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('‹', 96 * u, bar / 2); x.fillText('›', 122 * u, bar / 2);
      x.beginPath(); x.arc(150 * u, bar / 2, 6 * u, 0.3, Math.PI * 1.75); x.lineWidth = 1.6 * u; x.strokeStyle = txt; x.stroke();
      const ax = 176 * u, aw = Math.max(80 * u, W - ax - 56 * u), ah = 32 * u;
      x.fillStyle = dark ? '#1c1c21' : '#ffffff'; I.round(x, ax, (bar - ah) / 2, aw, ah, ah / 2); x.fill();
      x.fillStyle = dark ? '#9a9aa5' : '#8a8a95'; I.round(x, ax + 14 * u, bar / 2 - 2 * u, 9 * u, 7 * u, 1.5 * u); x.fill();
      x.beginPath(); x.arc(ax + 18.5 * u, bar / 2 - 2 * u, 3.2 * u, Math.PI, 0); x.lineWidth = 1.5 * u; x.strokeStyle = x.fillStyle; x.stroke();
      x.fillStyle = txt; x.font = font(14); x.textAlign = 'left';
      let url = o.url || ''; while (url && x.measureText(url).width > aw - 50 * u) url = url.slice(0, -2);
      x.fillText(url, ax + 32 * u, bar / 2 + u);
      x.textAlign = 'center'; x.font = font(18, 700); x.fillText('⋮', W - 26 * u, bar / 2);
    }
    x.restore();
    x.lineWidth = Math.max(1, u); x.strokeStyle = dark ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.14)'; I.round(x, 0.5, 0.5, W - 1, c.height - 1, R); x.stroke();
    return c;
  };
  I.framePhone = (shot, o = {}) => {
    const SW = Math.max(200, shot.width), SH = Math.round(SW * 19.5 / 9), bz = SW * 0.045, btn = SW * 0.012;
    const bw = SW + bz * 2, bh = SH + bz * 2, R = SW * 0.17;
    const c = I.mk(bw + btn * 2, bh), x = c.getContext('2d'), col = DEVICE[o.device] || DEVICE.black;
    x.fillStyle = col[1];
    [[0, 0.2, 0.06], [0, 0.29, 0.1], [0, 0.41, 0.1], [1, 0.27, 0.15]].forEach(([side, t, l]) => { I.round(x, side ? bw + btn * 0.2 : 0, bh * t, btn * 1.8, bh * l, btn); x.fill(); });
    const ox = btn;
    const g = x.createLinearGradient(ox, 0, ox + bw, bh); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]);
    x.fillStyle = g; I.round(x, ox, 0, bw, bh, R); x.fill();
    x.fillStyle = '#050507'; I.round(x, ox + bz * 0.35, bz * 0.35, bw - bz * 0.7, bh - bz * 0.7, R - bz * 0.35); x.fill();
    x.save(); I.round(x, ox + bz, bz, SW, SH, R - bz); x.clip();
    x.fillStyle = '#000'; x.fillRect(ox + bz, bz, SW, SH);
    if (o.fit === 'contain') { const [w, hh] = I.fitDims(shot.width, shot.height, SW, SH); x.fillStyle = o.screenBg || '#000'; x.fillRect(ox + bz, bz, SW, SH); x.drawImage(shot, ox + bz + (SW - w) / 2, bz + (SH - hh) / 2, w, hh); }
    else coverTop(x, shot, ox + bz, bz, SW, SH, o.fit === 'center' ? 'center' : 'top');
    x.restore();
    if (o.island !== false) { const iw = SW * 0.3, ih = SW * 0.085; x.fillStyle = '#000'; I.round(x, ox + bw / 2 - iw / 2, bz + SW * 0.03, iw, ih, ih / 2); x.fill(); }
    return c;
  };
  I.frameLaptop = (shot, o = {}) => {
    const SW = Math.max(300, shot.width), SH = Math.round(SW * 10 / 16), bz = SW * 0.028, top = SW * 0.04;
    const lw = SW + bz * 2, lh = SH + top + bz, bw = lw * 1.16, bh = SW * 0.042;
    const c = I.mk(bw, lh + bh), x = c.getContext('2d'), ox = (bw - lw) / 2, col = DEVICE[o.device] || DEVICE.silver;
    x.fillStyle = col[1]; I.round(x, ox, 0, lw, lh + 4, SW * 0.028); x.fill();
    x.fillStyle = '#0b0b0e'; I.round(x, ox + SW * 0.004, SW * 0.004, lw - SW * 0.008, lh - SW * 0.004, SW * 0.025); x.fill();
    x.save(); x.beginPath(); x.rect(ox + bz, top, SW, SH); x.clip();
    if (o.fit === 'contain') { const [w, hh] = I.fitDims(shot.width, shot.height, SW, SH); x.fillStyle = o.screenBg || '#000'; x.fillRect(ox + bz, top, SW, SH); x.drawImage(shot, ox + bz + (SW - w) / 2, top + (SH - hh) / 2, w, hh); }
    else coverTop(x, shot, ox + bz, top, SW, SH, o.fit === 'center' ? 'center' : 'top');
    x.restore();
    x.fillStyle = '#26262c'; x.beginPath(); x.arc(bw / 2, top / 2, SW * 0.0045, 0, Math.PI * 2); x.fill();
    const g = x.createLinearGradient(0, lh, 0, lh + bh); g.addColorStop(0, col[0]); g.addColorStop(0.55, col[1]); g.addColorStop(1, '#8c8f98');
    x.fillStyle = g; x.beginPath(); x.moveTo(0, lh); x.lineTo(bw, lh); x.lineTo(bw - bh * 0.6, lh + bh); x.lineTo(bh * 0.6, lh + bh); x.closePath(); x.fill();
    x.fillStyle = 'rgba(0,0,0,.18)'; I.round(x, bw / 2 - bw * 0.08, lh, bw * 0.16, bh * 0.32, bh * 0.15); x.fill();
    return c;
  };
  /** o: {type:'none'|'browser'|'mac'|'windows'|'phone'|'laptop', theme, title, url, device, fit, radius(%), pad(%), bg, shadow(0-100), aspect:'auto'|'16:9'...} */
  I.mockup = (shot, o) => {
    let piece;
    if (o.type === 'phone') piece = I.framePhone(shot, o);
    else if (o.type === 'laptop') piece = I.frameLaptop(shot, o);
    else if (o.type && o.type !== 'none') piece = I.frameWindow(shot, o.type, o);
    else { const r = Math.min(shot.width, shot.height) * (o.radius || 0) / 100; piece = I.mk(shot.width, shot.height); const x = piece.getContext('2d'); I.round(x, 0, 0, shot.width, shot.height, r); x.clip(); x.drawImage(shot, 0, 0); }
    const pad = Math.round(Math.max(piece.width, piece.height) * (o.pad || 0) / 100);
    let W = piece.width + pad * 2, H = piece.height + pad * 2;
    const ar = o.aspect && o.aspect !== 'auto' ? I.parseRatio(o.aspect) : null;
    if (ar) { const r = ar[0] / ar[1]; if (W / H < r) W = Math.round(H * r); else H = Math.round(W / r); }
    if (!pad && !ar && !o.bg) return piece;
    const c = I.mk(W, H), x = c.getContext('2d');
    I.paintBg(x, W, H, o.bg);
    if (o.shadow) { const s = Math.max(piece.width, piece.height) * o.shadow / 100 * 0.08; x.shadowColor = `rgba(0,0,0,${0.25 + o.shadow / 300})`; x.shadowBlur = s; x.shadowOffsetY = s * 0.35; }
    x.drawImage(piece, Math.round((W - piece.width) / 2), Math.round((H - piece.height) / 2));
    return c;
  };
  I.GRADS = [['#7a3fd6', '#02bbb0'], ['#fcc005', '#fb695f'], ['#481194', '#fb695f'], ['#02bbb0', '#9be15d'], ['#4facfe', '#00f2fe'], ['#f093fb', '#f5576c'], ['#1f0341', '#7a3fd6'], ['#ffecd2', '#fcb69f'], ['#e0e7ff', '#c7d2fe'], ['#232526', '#414345']];
  const gradPicker = (S, onPick) => {
    const box = el('div', { class: 'mmi-seg' });
    I.GRADS.forEach(([a, b]) => box.append(el('button', { type: 'button', title: a + ' → ' + b, style: `width:34px;height:34px;border-radius:10px;border:2.5px solid var(--line);cursor:pointer;background:linear-gradient(135deg,${a},${b})`, onclick: () => { S.bg1 = a; S.bg2 = b; S.bgType = 'gradient'; onPick(); } })));
    return box;
  };
  const bgOf = S => S.bgType === 'none' ? null : S.bgType === 'solid' ? S.bg1 : { g: [S.bg1, S.bg2], angle: S.angle };

  /* mockup tools (single or batch, via the processor) */
  const mockTool = (id, type, extra = {}) => I.def(id, root => {
    I.processor(root, {
      suffix: type + '-mockup', zipName: type + '-mockups.zip', out: { fmt: 'png', choices: ['png', 'jpeg', 'webp', 'avif'] }, previewMax: 1400,
      state: Object.assign({ theme: 'light', title: 'My project', url: 'https://example.com', device: type === 'laptop' ? 'silver' : 'black', fit: 'top', pad: 8, bgType: 'gradient', bg1: '#7a3fd6', bg2: '#02bbb0', angle: 135, shadow: 50, aspect: 'auto' }, extra),
      controls: cx => [
        { t: 'seg', k: 'theme', l: 'Theme', o: [['light', '☀️ Light'], ['dark', '🌙 Dark']], show: () => /browser|mac|windows/.test(type) },
        { t: 'text', k: 'title', l: 'Window title', show: () => type === 'mac' || type === 'windows' },
        { t: 'text', k: 'url', l: 'Address bar', show: () => type === 'browser' },
        { t: 'seg', k: 'device', l: 'Device color', o: Object.keys(DEVICE), show: () => type === 'phone' || type === 'laptop' },
        { t: 'seg', k: 'fit', l: 'Screenshot fit', o: [['top', 'Fill (from top)'], ['center', 'Fill (centered)'], ['contain', 'Show all']], show: () => type === 'phone' || type === 'laptop' },
        { t: 'range', k: 'pad', l: 'Background padding', min: 0, max: 30, unit: '%' },
        { t: 'seg', k: 'bgType', l: 'Background', o: [['none', 'Transparent'], ['solid', 'Solid'], ['gradient', 'Gradient']] },
        { t: 'html', node: gradPicker(cx.S, () => { cx.form.pull(); cx.refresh(); }) },
        { t: 'row', show: s => s.bgType !== 'none', items: [{ t: 'color', k: 'bg1', l: 'Color 1' }, { t: 'color', k: 'bg2', l: 'Color 2', show: s => s.bgType === 'gradient' }] },
        { t: 'range', k: 'angle', l: 'Gradient angle', min: 0, max: 360, unit: '°', show: s => s.bgType === 'gradient' },
        { t: 'range', k: 'shadow', l: 'Shadow', min: 0, max: 100 },
        { t: 'select', k: 'aspect', l: 'Canvas shape', o: [['auto', 'Fit the frame'], ['16:9', '16:9 slide'], ['1:1', '1:1 square post'], ['4:5', '4:5 portrait post'], ['9:16', '9:16 story']] }],
      process: (c, S, info) => I.mockup(c, { type, theme: S.theme, title: S.title, url: S.url, device: S.device, fit: S.fit, pad: S.pad, bg: bgOf(S), shadow: S.shadow, aspect: S.aspect, scale: info.scale }),
    });
  });
  mockTool('browser-mockup', 'browser');
  mockTool('macos-window-frame', 'mac', { title: 'Finder' });
  mockTool('windows-window-frame', 'windows', { title: 'Notepad' });
  mockTool('phone-mockup', 'phone', { pad: 10 });
  mockTool('laptop-mockup', 'laptop', { pad: 8 });

  /* ================= shared single-image workspace ================= */
  const singleDrop = (root, label, onImage, extraTop) => {
    const drop = h.drop({ accept: 'image/*,.heic,.heif', label, onFiles: fs => h.busy(null, async () => { const s = await I.load(fs[0]); drop.classList.add('mmi-drop-sm'); await onImage(s); }) });
    root.append(...[extraTop, drop].filter(Boolean));
    return drop;
  };
  const toImgFn = (cv, k, ox = 0, oy = 0) => e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * cv.width / k() + ox(), y: (e.clientY - r.top) / r.height * cv.height / k() + oy() }; };
  const outControls = (S, def = 'png') => {
    S._fmt = S._fmt || def; S._q = S._q ?? 0.9;
    return I.form([{ t: 'select', k: '_fmt', l: 'Save as', o: ['png', 'jpeg', 'webp', 'avif'].filter(I.canEncode).map(f => [f, I.FMT[f].label]) }, { t: 'range', k: '_q', l: 'Quality', min: 0.3, max: 1, step: 0.01, fmt: v => Math.round(v * 100) + '%', show: s => I.FMT[s._fmt].lossy }], S);
  };
  const copyImage = async c => {
    try { const b = await h.toBlob(c, 'image/png'); await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); h.toast('Image copied to clipboard ✨'); }
    catch { h.toast('Your browser blocked image copying; use Download instead', 'err'); }
  };

  /* ================= Image Cropper ================= */
  I.def('image-crop', root => {
    let src = null, cropper = null;
    const S = { ratio: 'free', cw: 3, ch: 2, x: 0, y: 0, w: 0, h: 0, resize: 0 };
    const stage = el('div', { class: 'mmi-stage' });
    const numForm = I.form([{ t: 'row', items: [{ t: 'num', k: 'x', l: 'X', min: 0 }, { t: 'num', k: 'y', l: 'Y', min: 0 }] }, { t: 'row', items: [{ t: 'num', k: 'w', l: 'Width', min: 1 }, { t: 'num', k: 'h', l: 'Height', min: 1 }] }], S, () => { if (cropper) cropper.set({ x: S.x, y: S.y, w: S.w, h: S.h }); });
    const rForm = I.form([{ t: 'select', k: 'ratio', l: 'Aspect ratio', o: [...I.RATIOS, ['custom', 'Custom…']] }, { t: 'row', show: s => s.ratio === 'custom', items: [{ t: 'num', k: 'cw', l: 'Width part', min: 0.1 }, { t: 'num', k: 'ch', l: 'Height part', min: 0.1 }] },
      { t: 'select', k: 'resize', l: 'Then resize width to', num: true, o: [[0, 'Keep cropped size'], [2048, '2048 px'], [1600, '1600 px'], [1080, '1080 px'], [800, '800 px'], [512, '512 px'], [256, '256 px']] }], S, k => { if (k === 'ratio' || k === 'cw' || k === 'ch') applyRatio(); });
    const applyRatio = () => { if (!cropper) return; const r = S.ratio === 'free' ? null : S.ratio === 'custom' ? S.cw / S.ch : (I.parseRatio(S.ratio)[0] / I.parseRatio(S.ratio)[1]); cropper.setRatio(r); };
    const outF = outControls(S, 'png');
    const result = async () => { const r = cropper.get(); let c = I.crop(src.canvas, r.x, r.y, r.w, r.h); if (S.resize && c.width !== S.resize) c = I.resize(c, S.resize, c.height * S.resize / c.width); return c; };
    const dl = h.btn('⬇️ Download crop', () => h.busy(dl, async () => { const c = await result(); h.download(await I.encode(c, S._fmt, S._q), `${src.base}-cropped.${I.FMT[S._fmt].ext}`); }), 'primary');
    const work = el('div', { class: 'mmi-work', hidden: true }, el('div', { class: 'mm-card mmi-col' }, rForm, numForm, h.btn('Reset to whole image', () => { S.ratio = 'free'; rForm.pull(); applyRatio(); }, 'small'), outF, el('div', { class: 'mmi-btns' }, dl, h.btn('📋 Copy', async () => copyImage(await result()), 'small'))), el('div', { class: 'mm-card' }, stage, el('p', { class: 'mm-muted', style: 'margin:8px 0 0' }, 'Drag inside the picture to draw a crop box; drag the yellow handles to adjust.')));
    singleDrop(root, 'Drop an image to crop', s => {
      src = s; work.hidden = false;
      const prev = I.fit(s.canvas, 1600), k = prev.width / s.w;
      cropper && cropper.destroy();
      cropper = I.cropUI(prev, { scale: k, onChange: r => { Object.assign(S, r); numForm.pull(); } });
      stage.replaceChildren(cropper.el); applyRatio();
    });
    root.append(work);
    return () => cropper && cropper.destroy();
  });

  /* ================= Blur & Redact / Pixelate ================= */
  const redactTool = (id, def) => I.def(id, root => {
    let src = null, prev = null, k = 1, A = null, panel = null, unkey = null;
    const cv = I.mk(10, 10), stage = el('div', { class: 'mmi-stage' }, cv);
    const S = {};
    const redraw = () => { if (!prev) return; cv.width = prev.width; cv.height = prev.height; const x = cv.getContext('2d'); x.drawImage(prev, 0, 0); I.drawShapes(x, A.shapes, prev, k); A.drawSel(x, k); };
    const render = () => { const c = I.clone(src.canvas); I.drawShapes(c.getContext('2d'), A.shapes, src.canvas, 1); return c; };
    const outF = outControls(S, 'png');
    const dl = h.btn('⬇️ Download', () => h.busy(dl, async () => { if (!A.shapes.length) h.toast('Nothing hidden yet: drag over the parts to hide', 'err'); h.download(await I.encode(render(), S._fmt, S._q), `${src.base}-redacted.${I.FMT[S._fmt].ext}`); }), 'primary');
    const side = el('div', { class: 'mm-card mmi-col' });
    const work = el('div', { class: 'mmi-work', hidden: true }, side, el('div', { class: 'mm-card' }, stage));
    root.append(h.note('Drag boxes over faces, names, plates or numbers. Blur and pixelate are baked into the saved file, and a solid box is the safest for text.'));
    singleDrop(root, 'Drop a photo or screenshot', s => {
      src = s; prev = I.fit(s.canvas, 1600); k = prev.width / s.w; work.hidden = false;
      if (!A) {
        A = I.annotator({ canvas: cv, toImg: toImgFn(cv, () => k, () => 0, () => 0), redraw, unit: () => Math.min(src.w, src.h) / 100 });
        A.unitFn = () => Math.min(src.w, src.h) / 100; A.style.amt = def === 'pixel' ? 2.2 : 1.6; A.setTool(def);
        panel = I.annotPanel(A, ['blur', 'pixel', 'box', 'select'], redraw);
        side.append(el('h3', { class: 'mm-h3' }, 'Hide with'), panel, outF, el('div', { class: 'mmi-btns' }, dl, h.btn('📋 Copy', () => copyImage(render()), 'small')));
        unkey = keys(A);
      } else { A.shapes = []; A.commit(); }
      redraw();
    });
    root.append(work);
    return () => unkey && unkey();
  });
  redactTool('image-redact', 'blur');
  redactTool('image-pixelate', 'pixel');

  /* ================= Photo Editor ================= */
  I.def('photo-editor', root => {
    let base = null, pb = null, s0 = 1, unkey = null;
    const G = { rot: 0, flipH: false, flipV: false, straighten: 0, crop: null };
    const ADJ = { exposure: 0, brightness: 0, contrast: 0, highlights: 0, shadows: 0, saturation: 0, vibrance: 0, warmth: 0, tint: 0, hue: 0, fade: 0, sharpen: 0, blur: 0, vignette: 0, grain: 0 };
    const L = { look: 'original', amount: 100 };
    const S = { _fmt: 'jpeg', _q: 0.92 };
    let rotPrev = null, devCache = null, devKey = '', cropMode = false, cropper = null, tab = 'adjust';
    const cv = I.mk(10, 10), stage = el('div', { class: 'mmi-stage' }, cv);
    const geoKey = () => JSON.stringify([G.rot, G.flipH, G.flipV, G.straighten]);
    let rotKey = '';
    const rotated = () => { const kk = geoKey(); if (kk !== rotKey) { rotKey = kk; rotPrev = I.rotate(pb, G.rot + G.straighten, { flipH: G.flipH, flipV: G.flipV, crop: true }); } return rotPrev; };
    const cropOf = (g, k) => { if (!G.crop) return g; const c = G.crop; return I.crop(g, c.x * k, c.y * k, Math.max(1, c.w * k), Math.max(1, c.h * k)); };
    const develop = (g, k) => {
      let c = g;
      if (L.look !== 'original') c = I.applyLook(c, L.look, L.amount / 100, k);
      const a = {}; let any = false; for (const key of Object.keys(I.ADJ0)) if (ADJ[key]) { a[key] = key === 'hue' ? ADJ[key] * 1.8 : ADJ[key] / 100; any = true; }
      if (any) c = I.adjust(c, a);
      if (ADJ.sharpen > 0) c = I.FX.sharpen.run(c, { amount: ADJ.sharpen * 2, radius: 1.2 }, k);
      if (ADJ.blur > 0) c = I.blur(c, ADJ.blur * 0.25 * k + 0.5);
      if (ADJ.vignette) c = I.vignette(c, Math.abs(ADJ.vignette) / 100, 0.5, ADJ.vignette > 0 ? '#000000' : '#ffffff');
      if (ADJ.grain > 0) c = I.grain(c, ADJ.grain / 100 * 0.8, Math.max(1, 1.5 * k), true);
      return c;
    };
    const shifted = () => A.shapes.map(s => { const c = I.cloneShape(s); if (G.crop) I.moveShape(c, -G.crop.x, -G.crop.y); return c; });
    /* ---- drawings follow the picture: map shapes (and the crop) when rotate / flip / straighten changes ----
     * shapes live in "frame" units: the rotated + flipped picture (before cropping), in original pixels. */
    const geoCopy = () => ({ rot: G.rot, flipH: G.flipH, flipV: G.flipV, straighten: G.straighten });
    let geoPrev = geoCopy();
    const frameOf = g => {
      const W = base.w, H = base.h, deg = g.rot + g.straighten;
      const quarter = ((Math.round(deg) % 90) + 90) % 90 === 0 && Math.abs(deg - Math.round(deg)) < 1e-9;
      if (quarter) { const r = ((Math.round(deg / 90) % 4) + 4) % 4; return r % 2 ? [H, W] : [W, H]; }
      const q4 = Math.round(deg / 90), odd = Math.abs(q4) % 2 === 1;
      return I.innerRect(odd ? H : W, odd ? W : H, (deg - q4 * 90) * Math.PI / 180);
    };
    const toFrame = (g, f, [x, y]) => { const a = (g.rot + g.straighten) * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a); const u = (x - base.w / 2) * (g.flipH ? -1 : 1), v = (y - base.h / 2) * (g.flipV ? -1 : 1); return [f[0] / 2 + u * c - v * sn, f[1] / 2 + u * sn + v * c]; };
    const fromFrame = (g, f, [x, y]) => { const a = -(g.rot + g.straighten) * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a); const u = x - f[0] / 2, v = y - f[1] / 2; return [base.w / 2 + (u * c - v * sn) * (g.flipH ? -1 : 1), base.h / 2 + (u * sn + v * c) * (g.flipV ? -1 : 1)]; };
    const follow = () => {
      const g0 = geoPrev, g1 = geoCopy(); geoPrev = g1;
      if (!base || JSON.stringify(g0) === JSON.stringify(g1)) return;
      const f0 = frameOf(g0), f1 = frameOf(g1), P = pt => toFrame(g1, f1, fromFrame(g0, f0, pt));
      const swap = Math.abs(Math.round((g1.rot - g0.rot) / 90)) % 2 === 1;
      // a box keeps its upright shape: move its center, swap width/height on quarter turns
      const box = (cx, cy, w, hh) => { const [x, y] = P([cx, cy]); return swap ? [x, y, hh, w] : [x, y, w, hh]; };
      for (const s of A.shapes) {
        if (s.pts) s.pts = s.pts.map(P);
        else if (s.t === 'line' || s.t === 'arrow') { [s.x1, s.y1] = P([s.x1, s.y1]); [s.x2, s.y2] = P([s.x2, s.y2]); }
        else if ('x1' in s) { const [x, y, w, hh] = box((s.x1 + s.x2) / 2, (s.y1 + s.y2) / 2, Math.abs(s.x2 - s.x1), Math.abs(s.y2 - s.y1)); s.x1 = x - w / 2; s.x2 = x + w / 2; s.y1 = y - hh / 2; s.y2 = y + hh / 2; }
        else if (s.t === 'step') [s.x, s.y] = P([s.x, s.y]);
        else if (s.t === 'text') { const bw = s.bw || s.size * 4, bh = s.bh || s.size * 1.2, [x, y] = P([s.x + bw / 2, s.y + bh / 2]); s.x = x - bw / 2; s.y = y - bh / 2; } // text stays upright and readable
        else if (s.t === 'image') { const [x, y] = P([s.x + s.w / 2, s.y + s.h / 2]); s.x = x - s.w / 2; s.y = y - s.h / 2; }
      }
      if (G.crop) {
        const c = G.crop; let [x, y, w, hh] = box(c.x + c.w / 2, c.y + c.h / 2, c.w, c.h);
        w = Math.min(w, f1[0]); hh = Math.min(hh, f1[1]);
        const nx = I.clamp(x - w / 2, 0, f1[0] - w), ny = I.clamp(y - hh / 2, 0, f1[1] - hh);
        G.crop = (w >= f1[0] - 1 && hh >= f1[1] - 1) ? null : { x: nx, y: ny, w, h: hh };
      }
    };
    const redraw = (fast) => {
      if (!pb || cropMode) return;
      const key = geoKey() + JSON.stringify([G.crop, ADJ, L]);
      if (key !== devKey || !devCache) { devKey = key; devCache = develop(cropOf(rotated(), s0), s0); }
      cv.width = devCache.width; cv.height = devCache.height;
      const x = cv.getContext('2d'); x.drawImage(devCache, 0, 0);
      const sh = shifted(); I.drawShapes(x, sh, devCache, s0);
      if (A.sel >= 0 && sh[A.sel]) { const keep = A.shapes; A.shapes = sh; A.drawSel(x, s0); A.shapes = keep; }
      if (!fast) paintLayers();
    };
    const schedule = (() => { let t = 0; return () => { cancelAnimationFrame(t); t = requestAnimationFrame(() => redraw()); }; })();
    const A = I.annotator({ canvas: cv, toImg: toImgFn(cv, () => s0, () => G.crop ? G.crop.x : 0, () => G.crop ? G.crop.y : 0), redraw, unit: () => base ? Math.min(base.w, base.h) / 100 : 1, enabled: () => tab === 'draw' || tab === 'layers', onChange: () => pushHist(), onSelect: () => { panel.sync && panel.sync(); paintLayers(); } });
    A.unitFn = () => base ? Math.min(base.w, base.h) / 100 : 1; A.setTool('select');
    // whole-editor history (geometry, adjustments, look, shapes)
    let hist = [], hi = -1, restoring = false;
    const snap = () => ({ G: JSON.parse(JSON.stringify(G)), ADJ: { ...ADJ }, L: { ...L }, BG: { ...BG }, shapes: A.shapes.map(I.cloneShape) });
    const pushHist = h.debounce(() => { if (restoring) return; hist = hist.slice(0, hi + 1); hist.push(snap()); if (hist.length > 80) hist.shift(); hi = hist.length - 1; }, 250);
    const restore = st => { restoring = true; Object.assign(G, JSON.parse(JSON.stringify(st.G))); geoPrev = geoCopy(); if (st.BG && JSON.stringify(st.BG) !== JSON.stringify(BG)) { Object.assign(BG, st.BG); bgForm.pull(); applyBg(true); } Object.assign(ADJ, st.ADJ); Object.assign(L, st.L); A.shapes = st.shapes.map(I.cloneShape); A.sel = -1; adjForm.pull(); lookForm.pull(); paintLooks(); redraw(); restoring = false; };
    const undo = () => { if (hi > 0) { hi--; restore(hist[hi]); } }, redo = () => { if (hi < hist.length - 1) { hi++; restore(hist[hi]); } };

    // panels
    const adjForm = I.form([
      el('b', null, '☀️ Light'),
      { t: 'range', k: 'exposure', l: 'Exposure', min: -100, max: 100 }, { t: 'range', k: 'brightness', l: 'Brightness', min: -100, max: 100 }, { t: 'range', k: 'contrast', l: 'Contrast', min: -100, max: 100 },
      { t: 'range', k: 'highlights', l: 'Highlights', min: -100, max: 100 }, { t: 'range', k: 'shadows', l: 'Shadows', min: -100, max: 100 },
      el('b', null, '🎨 Color'),
      { t: 'range', k: 'saturation', l: 'Saturation', min: -100, max: 100 }, { t: 'range', k: 'vibrance', l: 'Vibrance', min: -100, max: 100 }, { t: 'range', k: 'warmth', l: 'Warmth', min: -100, max: 100 }, { t: 'range', k: 'tint', l: 'Tint', min: -100, max: 100 }, { t: 'range', k: 'hue', l: 'Hue', min: -100, max: 100 },
      el('b', null, '✨ Effects'),
      { t: 'range', k: 'fade', l: 'Fade', min: 0, max: 100 }, { t: 'range', k: 'sharpen', l: 'Sharpen', min: 0, max: 100 }, { t: 'range', k: 'blur', l: 'Soften / blur', min: 0, max: 100 }, { t: 'range', k: 'vignette', l: 'Vignette (− white, + dark)', min: -100, max: 100 }, { t: 'range', k: 'grain', l: 'Grain', min: 0, max: 100 },
      h.btn('Reset adjustments', () => { Object.keys(ADJ).forEach(k => ADJ[k] = 0); adjForm.pull(); schedule(); pushHist(); }, 'small'),
    ], ADJ, () => { schedule(); pushHist(); });
    adjForm.querySelectorAll('input[type=range]').forEach(r => r.addEventListener('dblclick', () => { r.value = 0; r.dispatchEvent(new Event('input')); }));
    const looksBox = el('div', { class: 'mmi-presets' });
    const paintLooks = () => looksBox.querySelectorAll('.mmi-preset').forEach(b => b.classList.toggle('on', b.dataset.v === L.look));
    const lookForm = I.form([{ t: 'html', node: looksBox }, { t: 'range', k: 'amount', l: 'Strength', min: 0, max: 100, unit: '%' }], L, () => { schedule(); pushHist(); });
    const buildLooks = () => { looksBox.innerHTML = ''; const small = I.fit(pb, 140); I.LOOKS.forEach(([k, name]) => looksBox.append(el('button', { class: 'mmi-preset', type: 'button', 'data-v': k, onclick: () => { L.look = k; paintLooks(); schedule(); pushHist(); } }, I.applyLook(small, k, 1, small.width / base.w), name))); paintLooks(); };
    const cropS = { ratio: 'free' };
    const cropForm = I.form([{ t: 'select', k: 'ratio', l: 'Crop shape', o: I.RATIOS }], cropS, () => { if (cropper) { const r = I.parseRatio(cropS.ratio); cropper.setRatio(r ? r[0] / r[1] : null); } });
    const geoForm = I.form([{ t: 'range', k: 'straighten', l: 'Straighten', min: -45, max: 45, step: 0.1, unit: '°' }], G, () => { follow(); schedule(); pushHist(); });
    const cropBtn = h.btn('✂️ Start cropping', () => toggleCrop(), 'teal');
    const geoBtns = el('div', { class: 'mmi-btns' },
      h.btn('↺ 90°', () => { G.rot = (G.rot + 270) % 360; follow(); redraw(); pushHist(); }, 'small'), h.btn('↻ 90°', () => { G.rot = (G.rot + 90) % 360; follow(); redraw(); pushHist(); }, 'small'),
      // flips are stored in the picture's own frame (applied before the rotation): after a quarter turn, a left↔right mirror on screen is an up↕down flip of the picture
      h.btn('⇋ Mirror', () => { if (G.rot % 180) G.flipV = !G.flipV; else G.flipH = !G.flipH; follow(); redraw(); pushHist(); }, 'small'), h.btn('⇵ Flip', () => { if (G.rot % 180) G.flipH = !G.flipH; else G.flipV = !G.flipV; follow(); redraw(); pushHist(); }, 'small'), h.btn('Remove crop', () => { G.crop = null; redraw(); pushHist(); }, 'small'));
    const toggleCrop = () => {
      if (!cropMode) {
        cropMode = true; cropBtn.textContent = '✅ Apply crop';
        const g = I.clone(rotated()); cropper = I.cropUI(g, { scale: s0 });
        stage.replaceChildren(cropper.el);
        const r = I.parseRatio(cropS.ratio); cropper.setRatio(r ? r[0] / r[1] : null);
        if (G.crop && !r) cropper.set(G.crop);
      } else {
        const r = cropper.get(); G.crop = (r.w >= Math.round(rotated().width / s0) - 1 && r.h >= Math.round(rotated().height / s0) - 1) ? null : r;
        cropMode = false; cropBtn.textContent = '✂️ Start cropping'; cropper.destroy(); cropper = null; stage.replaceChildren(cv); redraw(); pushHist();
      }
    };
    const layersBox = el('div', { class: 'mmi-list' });
    const layerOp = { op: 100, scale: 100 };
    const layerForm = I.form([{ t: 'range', k: 'op', l: 'Selected layer opacity', min: 5, max: 100, unit: '%' }, { t: 'range', k: 'scale', l: 'Selected image layer size', min: 5, max: 300, unit: '%', show: () => A.selected()?.t === 'image' }], layerOp, k => {
      const s = A.selected(); if (!s) return;
      if (k === 'op') s.op = layerOp.op / 100;
      if (k === 'scale' && s.t === 'image') { const cx = s.x + s.w / 2, cy = s.y + s.h / 2; s.w = s.iw * layerOp.scale / 100; s.h = s.ih * layerOp.scale / 100; s.x = cx - s.w / 2; s.y = cy - s.h / 2; }
      redraw(true); pushHist();
    });
    const addLayer = h.drop({ accept: 'image/*', label: 'Add an image layer (sticker, logo, photo)', onFiles: fs => h.busy(null, async () => {
      const s = await I.load(fs[0]); const g = cropOf(rotated(), s0); const fw = g.width / s0, fh = g.height / s0;
      const w = fw * 0.4, hh = w * s.h / s.w; A.shapes.push({ t: 'image', img: s.canvas, iw: w, ih: hh, x: (G.crop ? G.crop.x : 0) + (fw - w) / 2, y: (G.crop ? G.crop.y : 0) + (fh - hh) / 2, w, h: hh, op: 1, name: s.name });
      A.sel = A.shapes.length - 1; A.setTool('select'); panel.sync(); A.commit(); redraw();
    }) });
    addLayer.classList.add('mmi-drop-sm');
    const NAMES = { rect: 'Box', ellipse: 'Circle', arrow: 'Arrow', line: 'Line', pen: 'Drawing', text: 'Text', highlight: 'Highlight', blur: 'Blur', pixel: 'Pixelate', box: 'Redaction', step: 'Number', image: 'Image' };
    const paintLayers = () => {
      layersBox.innerHTML = '';
      if (!A.shapes.length) layersBox.append(el('div', { class: 'mm-muted' }, 'No layers yet. Draw, add text or add an image layer.'));
      for (let i = A.shapes.length - 1; i >= 0; i--) {
        const s = A.shapes[i];
        layersBox.append(el('div', { class: 'mmi-li' + (i === A.sel ? ' on' : ''), onclick: () => { A.sel = i; A.setTool('select'); panel.sync(); layerOp.op = Math.round((s.op ?? 1) * 100); if (s.t === 'image') layerOp.scale = Math.round(s.w / s.iw * 100); layerForm.pull(); redraw(); } },
          el('b', null, I.SHAPES[s.t] ? I.SHAPES[s.t][0] : '🖼️'), el('span', null, NAMES[s.t] + (s.t === 'text' ? ': ' + s.text : s.name ? ': ' + s.name : '')),
          h.btn(s.hidden ? '🙈' : '👁', e => { e.stopPropagation(); s.hidden = !s.hidden; A.commit(); redraw(); }, 'small'),
          h.btn('▲', e => { e.stopPropagation(); if (i < A.shapes.length - 1) { [A.shapes[i], A.shapes[i + 1]] = [A.shapes[i + 1], A.shapes[i]]; A.sel = i + 1; A.commit(); redraw(); } }, 'small'),
          h.btn('▼', e => { e.stopPropagation(); if (i > 0) { [A.shapes[i], A.shapes[i - 1]] = [A.shapes[i - 1], A.shapes[i]]; A.sel = i - 1; A.commit(); redraw(); } }, 'small'),
          h.btn('✕', e => { e.stopPropagation(); A.shapes.splice(i, 1); A.sel = -1; A.commit(); redraw(); }, 'small')));
      }
    };
    // background removal / swap with the AI cut-out (tools/image-ai.js, loaded on first use)
    const BG = { mode: 'keep', color: '#ffffff', soft: 30 };
    let orig = null, bgTok = 0;
    const bgForm = I.form([{ t: 'seg', k: 'mode', l: 'Background', o: [['keep', 'Keep it'], ['remove', '✨ Remove (AI)'], ['color', '🎨 New color (AI)']] },
      { t: 'html', node: el('div', { class: 'mmi-aistat', hidden: true }), show: b => b.mode !== 'keep' },
      { t: 'color', k: 'color', l: 'Background color', show: b => b.mode === 'color' }, { t: 'range', k: 'soft', l: 'Edge softness', min: 0, max: 100, show: b => b.mode !== 'keep' }], BG, () => applyBg());
    const setBase = c => { base.canvas = c; pb = I.fit(c, 1600); rotKey = ''; devCache = null; buildLooks(); redraw(); };
    const applyBg = h.debounce(async (noHist) => {
      if (!orig) return; const my = ++bgTok; let c = orig.canvas;
      if (BG.mode !== 'keep') {
        try { await I.part('ai'); c = await I.ai.cut(orig.canvas, orig, { soft: BG.soft, clean: true }); if (BG.mode === 'color') c = I.flatten(c, BG.color); }
        catch (e) { console.warn(e); h.toast("The AI cut-out couldn't run in this browser (" + (e.message || e) + ').', 'err'); BG.mode = 'keep'; bgForm.pull(); c = orig.canvas; }
      }
      if (my !== bgTok || !base) return;
      setBase(c);
      if (BG.mode === 'remove' && /jpeg|bmp/.test(S._fmt)) { S._fmt = 'png'; outF.pull(); }
      if (noHist !== true) pushHist();
    }, 150);
    const panel = I.annotPanel(A, ['select', 'pen', 'arrow', 'line', 'rect', 'ellipse', 'text', 'highlight', 'step', 'blur', 'pixel', 'box'], () => { redraw(); pushHist(); });
    const panes = {
      adjust: el('div', null, adjForm, el('small', { class: 'mm-muted' }, 'Double-click a slider to reset it.')),
      filters: lookForm,
      crop: el('div', { class: 'mmi-form' }, cropForm, cropBtn, geoForm, geoBtns, el('small', { class: 'mm-muted' }, 'Drawings, text and image layers turn, flip and crop along with the picture (text stays upright so you can read it).')),
      bg: el('div', { class: 'mmi-form' }, bgForm, el('small', { class: 'mm-muted' }, 'The AI finds the main subject (a person, pet or object) right on your device. Save as PNG, WebP or AVIF to keep a transparent background.')),
      draw: panel,
      layers: el('div', { class: 'mmi-form' }, addLayer, layersBox, layerForm),
    };
    const tabs = el('div', { class: 'mmi-seg' });
    const tabNames = [['adjust', '🎚️ Adjust'], ['filters', '🎞️ Filters'], ['crop', '✂️ Crop & rotate'], ['draw', '✏️ Draw & text'], ['layers', '🗂️ Layers'], ['bg', '🪄 Background']];
    const paneBox = el('div');
    const setTab = t => { if (cropMode && t !== 'crop') toggleCrop(); tab = t; tabs.querySelectorAll('.mm-chip').forEach(b => b.classList.toggle('on', b.dataset.v === t)); paneBox.replaceChildren(panes[t]); if (t === 'layers') paintLayers(); if (t === 'draw' && A.tool === 'select') { A.setTool('arrow'); panel.sync(); } };
    tabNames.forEach(([k, l]) => tabs.append(el('button', { class: 'mm-chip', type: 'button', 'data-v': k, onclick: () => setTab(k) }, l)));
    const exportCanvas = () => {
      const g = I.rotate(base.canvas, G.rot + G.straighten, { flipH: G.flipH, flipV: G.flipV, crop: true });
      const kk = g.width / (rotated().width / s0);
      const d = develop(cropOf(g, kk), kk), x = d.getContext('2d');
      x.setTransform(1, 0, 0, 1, 0, 0); // the rotated canvas can come back from develop() untouched, with I.rotate's transform still set
      const sh = shifted(); I.drawShapes(x, sh, I.clone(d), kk); return d;
    };
    const outF = outControls(S, 'jpeg');
    const dl = h.btn('⬇️ Download', () => h.busy(dl, async () => { if (cropMode) toggleCrop(); const c = exportCanvas(); h.download(await I.encode(c, S._fmt, S._q), `${base.base}-edited.${I.FMT[S._fmt].ext}`); }), 'primary');
    const top = el('div', { class: 'mm-card mmi-bar' }, h.btn('↶ Undo', undo, 'small'), h.btn('↷ Redo', redo, 'small'),
      h.btn('⟲ Reset all', () => { if (!hist.length) return; restore(hist[0]); hist = [hist[0]]; hi = 0; }, 'small'),
      el('span', { style: 'flex:1' }), h.btn('👁 Hold for original', null, 'small'), h.btn('📋 Copy', () => copyImage(exportCanvas()), 'small'));
    const hold = top.children[3];
    hold.onpointerdown = () => { if (pb && !cropMode) stage.replaceChildren(I.clone(cropOf(rotated(), s0))); };
    hold.onpointerup = hold.onpointerleave = () => { if (!cropMode && stage.firstChild !== cv) stage.replaceChildren(cv); };
    const work = el('div', { class: 'mmi-col', hidden: true }, top, el('div', { class: 'mmi-work wide' }, el('div', { class: 'mm-card mmi-col' }, tabs, paneBox, el('hr', { style: 'border:0;border-top:2px dashed var(--line);opacity:.3;width:100%' }), outF, dl), el('div', { class: 'mm-card' }, stage)));
    singleDrop(root, 'Open a photo to edit', s => {
      base = s; pb = I.fit(s.canvas, 1600); s0 = pb.width / s.w; rotKey = ''; devCache = null;
      orig = { canvas: s.canvas, file: s.file }; bgTok++; Object.assign(BG, { mode: 'keep', color: '#ffffff', soft: 30 }); bgForm.pull();
      Object.assign(G, { rot: 0, flipH: false, flipV: false, straighten: 0, crop: null }); geoPrev = geoCopy(); Object.keys(ADJ).forEach(k => ADJ[k] = 0); L.look = 'original'; L.amount = 100;
      A.shapes = []; A.sel = -1; A.hist = [[]]; A.hi = 0; adjForm.pull(); geoForm.pull(); lookForm.pull();
      S._fmt = /png|webp|gif/i.test(s.type) && I.hasAlpha(I.fit(s.canvas, 200)) ? 'png' : 'jpeg'; outF.pull();
      buildLooks(); work.hidden = false; if (cropMode) toggleCrop(); setTab(tab); redraw();
      hist = []; hi = -1; hist.push(snap()); hi = 0;
    });
    root.append(work);
    unkey = keys(A, e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { } });
    // editor-wide undo takes over ctrl+z
    const kz = e => { if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || !base) return; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.stopImmediatePropagation(); e.shiftKey ? redo() : undo(); } };
    document.addEventListener('keydown', kz, true);
    return () => { unkey && unkey(); document.removeEventListener('keydown', kz, true); cropper && cropper.destroy(); };
  });

  /* ================= Screenshot Studio ================= */
  I.def('screenshot-studio', root => {
    let src = null, prev = null, k = 1, unkey = null;
    const S = { type: 'mac', theme: 'light', title: 'Screenshot', url: 'https://example.com', device: 'black', fit: 'top', pad: 9, bgType: 'gradient', bg1: '#7a3fd6', bg2: '#02bbb0', angle: 135, shadow: 55, radius: 2, aspect: 'auto', _fmt: 'png', _q: 0.92 };
    const cv = I.mk(10, 10), stage = el('div', { class: 'mmi-stage' }, cv);
    const shotCv = I.mk(10, 10), shotStage = el('div', { class: 'mmi-stage', style: 'min-height:120px' }, shotCv);
    const annotated = (c, kk) => { const o = I.clone(c); I.drawShapes(o.getContext('2d'), A.shapes, c, kk); return o; };
    const full = (c, kk) => I.mockup(annotated(c, kk), { type: S.type, theme: S.theme, title: S.title, url: S.url, device: S.device, fit: S.fit, pad: S.pad, bg: bgOf(S), shadow: S.shadow, radius: S.radius, aspect: S.aspect });
    const redraw = h.debounce(() => { if (!prev) return; const o = full(prev, k); cv.width = o.width; cv.height = o.height; cv.getContext('2d').drawImage(o, 0, 0); }, 40);
    const redrawShot = () => { if (!prev) return; shotCv.width = prev.width; shotCv.height = prev.height; const x = shotCv.getContext('2d'); x.drawImage(prev, 0, 0); I.drawShapes(x, A.shapes, prev, k); A.drawSel(x, k); redraw(); };
    const A = I.annotator({ canvas: shotCv, toImg: toImgFn(shotCv, () => k, () => 0, () => 0), redraw: redrawShot, unit: () => src ? Math.min(src.w, src.h) / 100 : 1 });
    A.unitFn = () => src ? Math.min(src.w, src.h) / 100 : 1; A.style.width = 0.5; A.style.size = 4;
    // background removal / swap with the AI cut-out (tools/image-ai.js, loaded on first use)
    const BG = { mode: 'keep', color: '#ffffff', soft: 30 };
    let orig = null, bgTok = 0;
    const bgForm = I.form([{ t: 'seg', k: 'mode', l: 'Background', o: [['keep', 'Keep it'], ['remove', '✨ Remove (AI)'], ['color', '🎨 New color (AI)']] },
      { t: 'html', node: el('div', { class: 'mmi-aistat', hidden: true }), show: b => b.mode !== 'keep' },
      { t: 'color', k: 'color', l: 'Background color', show: b => b.mode === 'color' }, { t: 'range', k: 'soft', l: 'Edge softness', min: 0, max: 100, show: b => b.mode !== 'keep' }], BG, () => applyBg());
    const setBase = c => { base.canvas = c; pb = I.fit(c, 1600); rotKey = ''; devCache = null; buildLooks(); redraw(); };
    const applyBg = h.debounce(async (noHist) => {
      if (!orig) return; const my = ++bgTok; let c = orig.canvas;
      if (BG.mode !== 'keep') {
        try { await I.part('ai'); c = await I.ai.cut(orig.canvas, orig, { soft: BG.soft, clean: true }); if (BG.mode === 'color') c = I.flatten(c, BG.color); }
        catch (e) { console.warn(e); h.toast("The AI cut-out couldn't run in this browser (" + (e.message || e) + ').', 'err'); BG.mode = 'keep'; bgForm.pull(); c = orig.canvas; }
      }
      if (my !== bgTok || !base) return;
      setBase(c);
      if (BG.mode === 'remove' && /jpeg|bmp/.test(S._fmt)) { S._fmt = 'png'; outF.pull(); }
      if (noHist !== true) pushHist();
    }, 150);
    const panel = I.annotPanel(A, ['select', 'arrow', 'rect', 'ellipse', 'text', 'highlight', 'step', 'blur', 'box', 'pen'], redrawShot);
    const form = I.form([
      { t: 'select', k: 'type', l: 'Frame', o: [['none', 'No frame (rounded)'], ['mac', 'macOS window'], ['windows', 'Windows window'], ['browser', 'Browser'], ['phone', 'Phone'], ['laptop', 'Laptop']] },
      { t: 'seg', k: 'theme', l: 'Theme', o: [['light', '☀️ Light'], ['dark', '🌙 Dark']], show: s => /browser|mac|windows/.test(s.type) },
      { t: 'text', k: 'title', l: 'Window title', show: s => s.type === 'mac' || s.type === 'windows' }, { t: 'text', k: 'url', l: 'Address bar', show: s => s.type === 'browser' },
      { t: 'seg', k: 'device', l: 'Device color', o: Object.keys(DEVICE), show: s => s.type === 'phone' || s.type === 'laptop' },
      { t: 'range', k: 'radius', l: 'Corner radius', min: 0, max: 12, step: 0.5, unit: '%', show: s => s.type === 'none' },
      { t: 'range', k: 'pad', l: 'Padding', min: 0, max: 30, unit: '%' },
      { t: 'seg', k: 'bgType', l: 'Background', o: [['none', 'Transparent'], ['solid', 'Solid'], ['gradient', 'Gradient']] },
      { t: 'html', node: gradPicker(S, () => { form.pull(); redraw(); }) },
      { t: 'row', show: s => s.bgType !== 'none', items: [{ t: 'color', k: 'bg1', l: 'Color 1' }, { t: 'color', k: 'bg2', l: 'Color 2', show: s => s.bgType === 'gradient' }] },
      { t: 'range', k: 'angle', l: 'Gradient angle', min: 0, max: 360, unit: '°', show: s => s.bgType === 'gradient' },
      { t: 'range', k: 'shadow', l: 'Shadow', min: 0, max: 100 },
      { t: 'select', k: 'aspect', l: 'Canvas shape', o: [['auto', 'Fit the frame'], ['16:9', '16:9 slide / video'], ['4:3', '4:3'], ['1:1', '1:1 square'], ['4:5', '4:5 portrait post'], ['9:16', '9:16 story'], ['1.91:1', '1.91:1 link preview']] },
    ], S, () => redraw());
    const outF = outControls(S, 'png');
    const dl = h.btn('⬇️ Download', () => h.busy(dl, async () => h.download(await I.encode(full(src.canvas, 1), S._fmt, S._q), `${src.base}-studio.${I.FMT[S._fmt].ext}`)), 'primary');
    const tabs = el('div', { class: 'mmi-seg' }), paneBox = el('div');
    const panes = { frame: form, annotate: el('div', { class: 'mmi-form' }, el('small', { class: 'mm-muted' }, 'Draw on the small copy of your screenshot below the result.'), panel) };
    const setTab = t => { tabs.querySelectorAll('.mm-chip').forEach(b => b.classList.toggle('on', b.dataset.v === t)); paneBox.replaceChildren(panes[t]); shotWrap.hidden = t !== 'annotate'; };
    [['frame', '🖼️ Frame & background'], ['annotate', '✏️ Annotate']].forEach(([v, l]) => tabs.append(el('button', { class: 'mm-chip', type: 'button', 'data-v': v, onclick: () => setTab(v) }, l)));
    const shotWrap = el('div', { class: 'mm-card', hidden: true }, el('h3', { class: 'mm-h3' }, '✏️ Draw here'), shotStage);
    const work = el('div', { class: 'mmi-work wide', hidden: true }, el('div', { class: 'mm-card mmi-col' }, tabs, paneBox, el('hr', { style: 'border:0;border-top:2px dashed var(--line);opacity:.3;width:100%' }), outF, el('div', { class: 'mmi-btns' }, dl, h.btn('📋 Copy image', () => copyImage(full(src.canvas, 1)), 'small'))), el('div', { class: 'mmi-col' }, shotWrap, el('div', { class: 'mm-card' }, stage)));
    singleDrop(root, 'Drop or paste a screenshot (Ctrl+V works)', s => { src = s; prev = I.fit(s.canvas, 1400); k = prev.width / s.w; A.shapes = []; A.sel = -1; A.hist = [[]]; A.hi = 0; work.hidden = false; redrawShot(); });
    root.append(work); setTab('frame');
    unkey = keys(A);
    return () => unkey && unkey();
  });

  /* ================= Image Compare ================= */
  I.def('image-compare', root => {
    let a = null, b = null, pos = 0.5, blinkT = null;
    const S = { mode: 'slider', amp: 4, opacity: 50 };
    const cv = I.mk(10, 10), wrap = el('div', { class: 'mmi-cmp' }, cv), stage = el('div', { class: 'mmi-stage' }, wrap);
    const stats = h.stats([]);
    const pick = (which) => { const d = h.drop({ accept: 'image/*,.heic,.heif', label: which === 'a' ? 'Image A (before)' : 'Image B (after)', onFiles: fs => h.busy(null, async () => { const s = await I.load(fs[0]); if (which === 'a') a = s; else b = s; d.querySelector('.mm-drop-title').textContent = (which === 'a' ? 'A: ' : 'B: ') + s.name; prepare(); }) }); return d; };
    let A2 = null, B2 = null, diffC = null;
    const prepare = () => {
      if (!a || !b) return; work.hidden = false;
      A2 = I.fit(a.canvas, 1600); B2 = I.resize(b.canvas, A2.width, A2.height);
      const da = I.getData(A2).data, db = I.getData(B2).data; let changed = 0, sum = 0, mx = 0;
      for (let i = 0; i < da.length; i += 4) { const d = Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2])); sum += d; if (d > 8) changed++; if (d > mx) mx = d; }
      const n = da.length / 4;
      stats.set([['A size', `${a.w}×${a.h}`], ['B size', `${b.w}×${b.h}`], ['Pixels changed', (changed / n * 100).toFixed(2) + '%'], ['Avg. difference', (sum / n / 2.55).toFixed(2) + '%'], ['Biggest change', Math.round(mx / 2.55) + '%'], ['File sizes', h.fmtBytes(a.size) + ' / ' + h.fmtBytes(b.size)]]);
      draw();
    };
    const draw = () => {
      if (!A2) return; clearInterval(blinkT); blinkT = null;
      cv.width = A2.width; cv.height = A2.height; const x = cv.getContext('2d'), w = cv.width, hh = cv.height;
      x.clearRect(0, 0, w, hh);
      if (S.mode === 'slider') {
        x.drawImage(A2, 0, 0); x.save(); x.beginPath(); x.rect(w * pos, 0, w, hh); x.clip(); x.drawImage(B2, 0, 0); x.restore();
        const lx = w * pos, u = Math.max(1, w / 800); x.fillStyle = '#fcc005'; x.fillRect(lx - 2 * u, 0, 4 * u, hh);
        x.beginPath(); x.arc(lx, hh / 2, 16 * u, 0, Math.PI * 2); x.fill(); x.lineWidth = 3 * u; x.strokeStyle = '#1f0341'; x.stroke();
        x.fillStyle = '#1f0341'; x.font = `700 ${16 * u}px system-ui`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('⇔', lx, hh / 2 + u);
        x.font = `700 ${14 * u}px system-ui`; x.textAlign = 'left'; const tag = (t, tx) => { x.fillStyle = 'rgba(31,3,65,.75)'; const tw = x.measureText(t).width + 14 * u; I.round(x, tx, 10 * u, tw, 24 * u, 8 * u); x.fill(); x.fillStyle = '#fff'; x.fillText(t, tx + 7 * u, 22 * u); };
        tag('A', 10 * u); tag('B', w - 34 * u);
      } else if (S.mode === 'side') {
        cv.width = w * 2 + 10; x.drawImage(A2, 0, 0); x.drawImage(B2, w + 10, 0);
      } else if (S.mode === 'onion') {
        x.drawImage(A2, 0, 0); x.globalAlpha = S.opacity / 100; x.drawImage(B2, 0, 0); x.globalAlpha = 1;
      } else if (S.mode === 'blink') {
        let on = false; x.drawImage(A2, 0, 0); blinkT = setInterval(() => { on = !on; x.drawImage(on ? B2 : A2, 0, 0); }, 600);
      } else {
        const da = I.getData(A2).data, db = I.getData(B2).data, out = x.createImageData(w, hh), d = out.data;
        for (let i = 0; i < da.length; i += 4) {
          const df = Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2])), g = I.lum(da[i], da[i + 1], da[i + 2]) * 0.35 + 140;
          const v = Math.min(255, df * S.amp);
          d[i] = g + (255 - g) * v / 255; d[i + 1] = g * (1 - v / 255) + 59 * v / 255; d[i + 2] = g * (1 - v / 255) + 95 * v / 255; d[i + 3] = 255;
        }
        x.putImageData(out, 0, 0); diffC = I.clone(cv);
      }
    };
    let dragging = false;
    const mv = e => { if (S.mode !== 'slider') return; const r = cv.getBoundingClientRect(); pos = clamp((e.clientX - r.left) / r.width, 0, 1); draw(); };
    wrap.addEventListener('pointerdown', e => { dragging = true; wrap.setPointerCapture(e.pointerId); mv(e); });
    wrap.addEventListener('pointermove', e => { if (dragging) mv(e); });
    wrap.addEventListener('pointerup', () => { dragging = false; });
    const form = I.form([{ t: 'seg', k: 'mode', l: 'View', o: [['slider', '↔ Slider'], ['side', 'Side by side'], ['diff', '🔍 Difference'], ['onion', 'Overlay'], ['blink', 'Blink']] },
      { t: 'range', k: 'amp', l: 'Highlight small changes', min: 1, max: 20, unit: '×', show: s => s.mode === 'diff' }, { t: 'range', k: 'opacity', l: 'B opacity', min: 0, max: 100, unit: '%', show: s => s.mode === 'onion' }], S, () => draw());
    const dl = h.btn('⬇️ Download this view', () => h.busy(dl, async () => h.download(await h.toBlob(cv, 'image/png'), `compare-${S.mode}.png`)), 'primary');
    const work = el('div', { class: 'mmi-col', hidden: true }, el('div', { class: 'mm-card mmi-col' }, form, stats, el('div', { class: 'mmi-btns' }, dl, h.btn('⇄ Swap A and B', () => { [a, b] = [b, a]; prepare(); }, 'small'))), el('div', { class: 'mm-card' }, stage, el('p', { class: 'mm-muted', style: 'margin:8px 0 0' }, 'B is scaled to A’s size if they differ. In slider view, drag across the picture.')));
    root.append(el('div', { class: 'mm-grid2' }, pick('a'), pick('b')), work);
    return () => clearInterval(blinkT);
  });

  /* ================= Image Viewer ================= */
  I.def('image-viewer', root => {
    let files = [], cur = 0, z = 1, px = 0, py = 0, rot = 0, flip = false, url = null, nat = [0, 0], slide = null;
    const img = el('img', { alt: '' }), info = el('div', { class: 'mmi-vinfo' }, '');
    const view = el('div', { class: 'mmi-viewer', tabindex: 0 }, img, info);
    const strip = el('div', { class: 'mmi-strip' });
    const apply = () => { img.style.transform = `translate(${px}px,${py}px) rotate(${rot}deg) scale(${z * (flip ? -1 : 1)},${z}) translate(-50%,-50%)`; info.textContent = `${cur + 1}/${files.length} · ${files[cur]?.name || ''} · ${nat[0]}×${nat[1]} · ${Math.round(z * 100)}%`; view.classList.toggle('px', z > 3); };
    const fitZ = () => { const r = view.getBoundingClientRect(), sw = rot % 180 ? nat[1] : nat[0], sh = rot % 180 ? nat[0] : nat[1]; return Math.min(1, (r.width - 20) / sw, (r.height - 20) / sh) || 1; };
    const show = async i => {
      if (!files.length) return; cur = (i + files.length) % files.length; if (url) URL.revokeObjectURL(url);
      let f = files[cur];
      if (I.isHeic(f)) { try { const s = await I.load(f); f = await h.toBlob(s.canvas, 'image/png'); } catch (e) { h.toast(e.message, 'err'); } }
      url = URL.createObjectURL(f); img.src = url;
      await img.decode().catch(() => { }); nat = [img.naturalWidth, img.naturalHeight]; rot = 0; flip = false; px = py = 0; z = fitZ(); apply();
      strip.querySelectorAll('.mmi-th').forEach((t, j) => t.classList.toggle('on', j === cur));
      strip.children[cur]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    const zoomAt = (f, cx, cy) => { const nz = clamp(z * f, 0.05, 40); const r = view.getBoundingClientRect(); const ox = (cx ?? r.left + r.width / 2) - r.left - r.width / 2, oy = (cy ?? r.top + r.height / 2) - r.top - r.height / 2; px = ox - (ox - px) * nz / z; py = oy - (oy - py) * nz / z; z = nz; apply(); };
    view.addEventListener('wheel', e => { if (!files.length) return; e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); }, { passive: false });
    let drag = null;
    view.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; drag = { x: e.clientX - px, y: e.clientY - py }; view.setPointerCapture(e.pointerId); view.style.cursor = 'grabbing'; });
    view.addEventListener('pointermove', e => { if (drag) { px = e.clientX - drag.x; py = e.clientY - drag.y; apply(); } });
    view.addEventListener('pointerup', () => { drag = null; view.style.cursor = ''; });
    view.addEventListener('dblclick', () => { if (Math.abs(z - fitZ()) < 0.01) { z = 1; } else { z = fitZ(); } px = py = 0; apply(); });
    const B = (t, fn, title) => el('button', { class: 'mm-btn small', type: 'button', title, onclick: e => { e.stopPropagation(); fn(); } }, t);
    const toggleSlide = () => { if (slide) { clearInterval(slide); slide = null; } else slide = setInterval(() => show(cur + 1), 2500); bar.querySelector('[title="Slideshow (S)"]').textContent = slide ? '⏸' : '▶'; };
    const bar = el('div', { class: 'mmi-vbar' }, B('◀', () => show(cur - 1), 'Previous (←)'), B('▶', () => show(cur + 1), 'Next (→)'), B('＋', () => zoomAt(1.25), 'Zoom in (+)'), B('－', () => zoomAt(0.8), 'Zoom out (−)'), B('Fit', () => { z = fitZ(); px = py = 0; apply(); }, 'Fit (0)'), B('1:1', () => { z = 1; px = py = 0; apply(); }, 'Actual size (1)'), B('↻', () => { rot = (rot + 90) % 360; z = fitZ(); apply(); }, 'Rotate (R)'), B('⇋', () => { flip = !flip; apply(); }, 'Mirror (F)'), B('▶', toggleSlide, 'Slideshow (S)'), B('⛶', () => view.requestFullscreen ? (document.fullscreenElement ? document.exitFullscreen() : view.requestFullscreen()) : 0, 'Full screen (Enter)'));
    bar.children[8].textContent = '⏯';
    view.append(bar);
    const onKey = e => {
      if (!files.length || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      const k = e.key, map = { ArrowRight: () => show(cur + 1), ArrowLeft: () => show(cur - 1), ' ': () => show(cur + 1), '+': () => zoomAt(1.25), '=': () => zoomAt(1.25), '-': () => zoomAt(0.8), '0': () => { z = fitZ(); px = py = 0; apply(); }, '1': () => { z = 1; px = py = 0; apply(); }, r: () => { rot = (rot + 90) % 360; z = fitZ(); apply(); }, f: () => { flip = !flip; apply(); }, s: toggleSlide, Enter: () => view.requestFullscreen && view.requestFullscreen(), Home: () => show(0), End: () => show(files.length - 1) };
      const fn = map[k] || map[k.toLowerCase()]; if (fn) { e.preventDefault(); fn(); }
    };
    document.addEventListener('keydown', onKey);
    const drop = h.drop({ accept: 'image/*,.heic,.heif', multiple: true, label: 'Drop images (or a whole folder of them) to view', onFiles: fs => { const im = fs.filter(I.isImageFile); if (!im.length) return h.toast('No images found', 'err'); files.push(...im); drop.classList.add('mmi-drop-sm'); work.hidden = false; paintStrip(); show(files.length - im.length); } });
    const paintStrip = () => { strip.innerHTML = ''; files.forEach((f, i) => { const u = URL.createObjectURL(f); strip.append(el('div', { class: 'mmi-th', onclick: () => show(i) }, el('img', { src: u, loading: 'lazy', onload: () => URL.revokeObjectURL(u), onerror: () => URL.revokeObjectURL(u) }), el('span', null, f.name))); }); };
    const work = el('div', { class: 'mm-card', hidden: true }, view, strip, el('p', { class: 'mm-muted', style: 'margin:6px 0 0;font-size:14px' }, 'Keys: ← → next/previous · + − zoom · 0 fit · 1 actual size · R rotate · F mirror · S slideshow · Enter full screen · scroll to zoom, drag to pan, double-click to toggle zoom.'));
    root.append(drop, work);
    return () => { document.removeEventListener('keydown', onKey); clearInterval(slide); if (url) URL.revokeObjectURL(url); };
  });
})();
