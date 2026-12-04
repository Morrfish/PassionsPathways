// The pegboard: draws pegs, beads and the LED guide lights, and handles
// tapping, dragging, zooming and panning with mouse or fingers.
import { beadSprite, roundRect } from './render.js';
import { BEAD } from './palette.js';
import { sfx } from './sound.js';

export class Board {
  constructor(canvas, hooks = {}) {
    this.cv = canvas;
    this.ctx = canvas.getContext('2d');
    this.layer = document.createElement('canvas');
    this.lctx = this.layer.getContext('2d');
    this.hooks = hooks;
    this.tool = 'tweezers';
    this.guide = true;
    this.peek = false;
    this.view = { s: 20, ox: 0, oy: 0 };
    this.pointers = new Map();
    this.undoStack = []; this.redoStack = [];
    this.fuseRow = -1; // -1 = loose, >= h = fully fused
    this.dirty = true;
    this.running = false;
    this._bind();
    new ResizeObserver(() => this.resize()).observe(canvas.parentElement);
  }

  // pat: {w, h, cells}; cells[] = target code or null. free: no target.
  load(pat, placed, free = false) {
    this.pat = pat;
    this.free = free;
    this.placed = placed ? placed.slice() : new Array(pat.w * pat.h).fill(null);
    this.undoStack = []; this.redoStack = [];
    this.fuseRow = -1;
    this.colors = free ? [] : [...new Set(pat.cells.filter(Boolean))];
    if (!this.current || (!free && !this.colors.includes(this.current))) {
      this.current = free ? 'H7' : this.firstUnfinished() || this.colors[0];
    }
    this.resize(true);
    this.changed(false);
  }

  start() { if (!this.running) { this.running = true; this._loop(); } }
  stop() { this.running = false; }

  setTool(t) { this.tool = t; this.cv.style.cursor = t === 'move' ? 'grab' : 'crosshair'; }
  setColor(code) { this.current = code; this.dirty = true; this.hooks.onChange?.(); }

  // ---------- counts ----------
  remaining(code) {
    let n = 0; const t = this.pat.cells, p = this.placed;
    for (let i = 0; i < t.length; i++) if (t[i] === code && p[i] !== code) n++;
    return n;
  }
  total(code) { let n = 0; for (const c of this.pat.cells) if (c === code) n++; return n; }
  stats() {
    const t = this.pat.cells, p = this.placed;
    let total = 0, correct = 0, wrong = 0, placed = 0;
    for (let i = 0; i < t.length; i++) {
      if (t[i]) total++;
      if (p[i]) placed++;
      if (t[i] && p[i] === t[i]) correct++;
      else if (p[i]) wrong++;
    }
    return { total, correct, wrong, placed, complete: !this.free && total > 0 && correct === total && wrong === 0 };
  }
  firstUnfinished() { return this.colors.find(c => this.remaining(c) > 0); }

  // ---------- view ----------
  resize(fit) {
    const r = this.cv.parentElement.getBoundingClientRect();
    if (!r.width) return;
    const dpr = this.dpr = Math.min(3, window.devicePixelRatio || 1);
    this.W = r.width; this.H = r.height;
    this.cv.width = this.layer.width = Math.round(r.width * dpr);
    this.cv.height = this.layer.height = Math.round(r.height * dpr);
    if (fit || !this._fitted) { this.fit(); this._fitted = true; }
    this.dirty = true;
  }
  fit() {
    if (!this.pat) return;
    const wide = this.W > 620;
    const padL = wide ? 84 : 8, padB = wide ? 8 : 70;
    const aw = this.W - padL - 12, ah = this.H - padB - 12;
    const s = Math.min(aw / (this.pat.w + 2), ah / (this.pat.h + 2));
    this.view.s = s;
    this.view.ox = padL + (aw - s * this.pat.w) / 2 + 6;
    this.view.oy = 8 + (ah - s * this.pat.h) / 2;
    this.minS = s * 0.5;
    this.dirty = true;
  }
  zoomAt(f, px, py) {
    const v = this.view;
    const ns = Math.max(this.minS || 4, Math.min(90, v.s * f));
    const k = ns / v.s;
    v.ox = px - (px - v.ox) * k;
    v.oy = py - (py - v.oy) * k;
    v.s = ns;
    this.dirty = true;
  }
  zoom(f) { this.zoomAt(f, this.W / 2, this.H / 2); }
  cellAt(px, py) {
    const v = this.view;
    const cx = Math.floor((px - v.ox) / v.s), cy = Math.floor((py - v.oy) / v.s);
    if (cx < 0 || cy < 0 || cx >= this.pat.w || cy >= this.pat.h) return -1;
    return cy * this.pat.w + cx;
  }

  // ---------- editing ----------
  set(i, code, stroke) {
    if (i < 0 || this.placed[i] === code) return false;
    stroke.push([i, this.placed[i], code]);
    this.placed[i] = code;
    return true;
  }
  applyAt(i, stroke) {
    if (i < 0 || this.fuseRow >= 0) return;
    const { w, h } = this.pat;
    let did = false;
    if (this.tool === 'tweezers') {
      did = this.set(i, this.current, stroke);
      if (did) {
        const t = this.pat.cells[i];
        if (!this.free && t !== this.current) sfx('oops'); else sfx('click');
      }
    } else if (this.tool === 'eraser') {
      did = this.set(i, null, stroke);
      if (did) sfx('pop');
    } else if (this.tool === 'magic') {
      if (this.free) { did = this.flood(i, stroke); if (did) sfx('fill'); return this.afterEdit(did); }
      const cx = i % w, cy = (i / w) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const x = cx + dx, y = cy + dy;
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const j = y * w + x;
        if (this.pat.cells[j] === this.current && this.placed[j] !== this.current) did = this.set(j, this.current, stroke) || did;
      }
      if (did) sfx('click');
    }
    this.afterEdit(did);
  }
  afterEdit(did) { if (did) this.changed(true); }
  flood(i, stroke) {
    const { w, h } = this.pat, from = this.placed[i], to = this.current;
    if (from === to) return false;
    const q = [i], seen = new Uint8Array(w * h); seen[i] = 1;
    while (q.length) {
      const k = q.pop();
      this.set(k, to, stroke);
      const x = k % w, y = (k / w) | 0;
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const n = ny * w + nx;
        if (!seen[n] && this.placed[n] === from) { seen[n] = 1; q.push(n); }
      }
    }
    return true;
  }
  undo() {
    const s = this.undoStack.pop(); if (!s) return;
    for (let k = s.length - 1; k >= 0; k--) this.placed[s[k][0]] = s[k][1];
    this.redoStack.push(s); this.changed(false);
  }
  redo() {
    const s = this.redoStack.pop(); if (!s) return;
    for (const [i, , n] of s) this.placed[i] = n;
    this.undoStack.push(s); this.changed(false);
  }
  clearAll() {
    const stroke = [];
    for (let i = 0; i < this.placed.length; i++) this.set(i, null, stroke);
    if (stroke.length) { this.undoStack.push(stroke); this.redoStack = []; }
    this.changed(false);
  }
  changed(byUser) {
    this.dirty = true;
    this.lit = null;
    if (!this.free && byUser) {
      const left = this.remaining(this.current);
      if (left === 0 && this.total(this.current) > 0 && !this._doneFired?.has(this.current)) {
        (this._doneFired ||= new Set()).add(this.current);
        this.hooks.onColorDone?.(this.current);
      }
      if (left > 0) this._doneFired?.delete(this.current);
    }
    this.hooks.onChange?.();
  }

  // ---------- ironing ----------
  iron(done) {
    const rows = this.pat.h + 3;
    const t0 = performance.now(), dur = Math.min(3200, 900 + rows * 60);
    this.ironing = true;
    sfx('steam');
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      this.fuseRow = k * rows - 1;
      this.dirty = true;
      if (k < 1) requestAnimationFrame(step);
      else { this.fuseRow = this.pat.h + 5; this.ironing = false; this.dirty = true; done?.(); }
    };
    requestAnimationFrame(step);
  }

  // ---------- drawing ----------
  _loop() {
    if (!this.running) return;
    this.draw(performance.now());
    requestAnimationFrame(() => this._loop());
  }
  drawLayer() {
    const x = this.lctx, d = this.dpr, v = this.view, { w, h } = this.pat;
    const s = v.s * d, ox = v.ox * d, oy = v.oy * d;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, this.layer.width, this.layer.height);
    // the clear plastic pegboard
    const pad = s * 0.6;
    x.fillStyle = '#cfdde3';
    roundRect(x, ox - pad, oy - pad, w * s + pad * 2, h * s + pad * 2, s * 0.8);
    x.fill();
    x.fillStyle = '#dfe9ed';
    roundRect(x, ox - pad * .6, oy - pad * .6, w * s + pad * 1.2, h * s + pad * 1.2, s * 0.6);
    x.fill();
    // visible range
    const c0 = Math.max(0, Math.floor(-ox / s)), c1 = Math.min(w, Math.ceil((this.layer.width - ox) / s));
    const r0 = Math.max(0, Math.floor(-oy / s)), r1 = Math.min(h, Math.ceil((this.layer.height - oy) / s));
    const pegR = Math.max(0.8, s * 0.13);
    const showPeg = s > 5;
    // 5x5 helper lines on big boards
    if (s > 7 && (w > 20 || h > 20)) {
      x.fillStyle = '#c3d3da';
      for (let c = 5; c < w; c += 5) x.fillRect(ox + c * s - 0.5 * d, oy, 1 * d, h * s);
      for (let r = 5; r < h; r += 5) x.fillRect(ox, oy + r * s - 0.5 * d, w * s, 1 * d);
    }
    for (let r = r0; r < r1; r++) {
      const fusedRow = this.fuseRow >= r;
      for (let c = c0; c < c1; c++) {
        const i = r * w + c, px = ox + c * s, py = oy + r * s;
        const p = this.placed[i];
        if (p) {
          x.drawImage(beadSprite(p, s, fusedRow), px, py, s, s);
          if (!this.free && p !== this.pat.cells[i] && this.fuseRow < 0) {
            x.strokeStyle = '#ff2b55'; x.lineWidth = Math.max(1.5, s * 0.08);
            x.beginPath(); x.arc(px + s / 2, py + s / 2, s * 0.47, 0, Math.PI * 2); x.stroke();
          }
        } else {
          const t = this.pat.cells[i];
          if (this.peek && t) {
            x.fillStyle = BEAD[t].hex; x.globalAlpha = 0.45;
            x.beginPath(); x.arc(px + s / 2, py + s / 2, s * 0.36, 0, Math.PI * 2); x.fill();
            x.globalAlpha = 1;
          }
          if (showPeg) {
            x.fillStyle = '#b9cbd2';
            x.beginPath(); x.arc(px + s / 2, py + s / 2 + s * .03, pegR, 0, Math.PI * 2); x.fill();
            x.fillStyle = '#f4f8fa';
            x.beginPath(); x.arc(px + s / 2, py + s / 2, pegR * 0.85, 0, Math.PI * 2); x.fill();
          }
        }
      }
    }
  }
  litCells() {
    if (this.lit) return this.lit;
    const out = [];
    if (!this.free && this.guide) {
      const t = this.pat.cells, p = this.placed, cur = this.current;
      for (let i = 0; i < t.length; i++) if (t[i] === cur && p[i] !== cur) out.push(i);
    }
    return (this.lit = out);
  }
  glowSprite(size) {
    size = Math.max(6, Math.round(size));
    if (this._glow && this._glow.width === size) return this._glow;
    const c = document.createElement('canvas'); c.width = c.height = size;
    const x = c.getContext('2d'), h = size / 2;
    const g = x.createRadialGradient(h, h, 0, h, h, h);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(235,250,255,.95)');
    g.addColorStop(0.6, 'rgba(190,235,255,.45)');
    g.addColorStop(1, 'rgba(160,220,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, size, size);
    x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = Math.max(1, size * 0.07);
    x.beginPath(); x.arc(h, h, size * 0.24, 0, Math.PI * 2); x.stroke();
    return (this._glow = c);
  }
  draw(t) {
    if (!this.pat) return;
    if (this.dirty) { this.drawLayer(); this.dirty = false; }
    const x = this.ctx, d = this.dpr, v = this.view, w = this.pat.w;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, this.cv.width, this.cv.height);
    x.drawImage(this.layer, 0, 0);
    const s = v.s * d, ox = v.ox * d, oy = v.oy * d;
    // LED guide lights for the current color
    if (this.fuseRow < 0) {
      const lit = this.litCells();
      if (lit.length) {
        const g = this.glowSprite(s * 1.25), off = (s * 1.25 - s) / 2;
        x.globalAlpha = 0.62 + 0.38 * Math.sin(t / 260);
        const W = this.cv.width, H = this.cv.height;
        for (const i of lit) {
          const px = ox + (i % w) * s, py = oy + ((i / w) | 0) * s;
          if (px < -s || py < -s || px > W || py > H) continue;
          x.drawImage(g, px - off, py - off);
        }
        x.globalAlpha = 1;
      }
    }
    // the iron gliding down the board
    if (this.ironing) {
      const y = oy + (this.fuseRow + 0.5) * s;
      const bw = this.pat.w * s + s * 2;
      const ih = Math.max(30 * d, s * 2.2);
      x.save();
      x.fillStyle = 'rgba(255,170,80,.18)';
      x.fillRect(ox - s, oy - s * .6, bw, y - oy + s * .6);
      x.translate(ox - s, y - ih * 0.5);
      x.fillStyle = '#ffffffcc';
      for (let k = 0; k < 6; k++) {
        const sx = (k + 0.5) * bw / 6 + Math.sin(t / 150 + k) * 6 * d;
        x.globalAlpha = 0.35 + 0.25 * Math.sin(t / 200 + k);
        x.beginPath(); x.arc(sx, -ih * 0.4 - (t / 6 + k * 20) % (ih * .8), ih * 0.18, 0, Math.PI * 2); x.fill();
      }
      x.globalAlpha = 1;
      const g = x.createLinearGradient(0, 0, 0, ih);
      g.addColorStop(0, '#f6f6f8'); g.addColorStop(0.7, '#c9ccd4'); g.addColorStop(1, '#8e939c');
      x.fillStyle = g;
      roundRect(x, 0, ih * 0.15, bw, ih * 0.7, ih * 0.3); x.fill();
      x.fillStyle = '#f07fae';
      roundRect(x, bw * 0.3, -ih * 0.2, bw * 0.4, ih * 0.45, ih * 0.2); x.fill();
      x.restore();
    }
  }

  // ---------- input ----------
  _bind() {
    const cv = this.cv;
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    let mode = null, stroke = null, last = -1, pinch = null, panLast = null;
    const endStroke = () => {
      if (stroke && stroke.length) { this.undoStack.push(stroke); this.redoStack = []; if (this.undoStack.length > 300) this.undoStack.shift(); this.hooks.onChange?.(); }
      stroke = null;
    };
    const revertStroke = () => {
      if (!stroke) return;
      for (let k = stroke.length - 1; k >= 0; k--) this.placed[stroke[k][0]] = stroke[k][1];
      stroke = null; this.changed(false);
    };
    const paintLine = (a, b) => {
      const w = this.pat.w;
      if (a < 0) { this.applyAt(b, stroke); return; }
      let x0 = a % w, y0 = (a / w) | 0; const x1 = b % w, y1 = (b / w) | 0;
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let err = dx + dy;
      for (;;) {
        this.applyAt(y0 * w + x0, stroke);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * err;
        if (e2 >= dy) { err += dy; x0 += sx; }
        if (e2 <= dx) { err += dx; y0 += sy; }
      }
    };
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('pointerdown', e => {
      if (!this.pat) return;
      cv.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, pos(e));
      if (this.pointers.size === 2) {
        revertStroke();
        const [a, b] = [...this.pointers.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), m: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
        mode = 'pinch';
        return;
      }
      if (this.pointers.size > 2) return;
      const p = pos(e);
      if (this.tool === 'move' || e.button === 1 || e.button === 2 || this.space || this.fuseRow >= 0) {
        mode = 'pan'; panLast = p; cv.style.cursor = 'grabbing';
      } else {
        mode = 'paint'; stroke = []; last = -1;
        const i = this.cellAt(p.x, p.y);
        if (i >= 0) { if (this.tool === 'magic' && this.free) this.applyAt(i, stroke); else paintLine(-1, i); last = i; }
      }
    });
    cv.addEventListener('pointermove', e => {
      if (!this.pointers.has(e.pointerId)) return;
      const p = pos(e);
      this.pointers.set(e.pointerId, p);
      if (mode === 'pinch' && this.pointers.size >= 2) {
        const [a, b] = [...this.pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        this.view.ox += m.x - pinch.m.x; this.view.oy += m.y - pinch.m.y;
        this.zoomAt(d / pinch.d, m.x, m.y);
        pinch = { d, m };
      } else if (mode === 'pan') {
        this.view.ox += p.x - panLast.x; this.view.oy += p.y - panLast.y; panLast = p; this.dirty = true;
      } else if (mode === 'paint' && !(this.tool === 'magic' && this.free)) {
        const i = this.cellAt(p.x, p.y);
        if (i >= 0 && i !== last) { paintLine(last, i); last = i; }
      }
    });
    const up = e => {
      if (!this.pointers.has(e.pointerId)) return;
      this.pointers.delete(e.pointerId);
      if (mode === 'paint') endStroke();
      if (this.pointers.size === 0) { mode = null; this.setTool(this.tool); }
      else if (mode === 'pinch' && this.pointers.size === 1) { mode = 'pan'; panLast = [...this.pointers.values()][0]; }
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => {
      e.preventDefault();
      const p = pos(e);
      if (e.ctrlKey || Math.abs(e.deltaY) > Math.abs(e.deltaX)) this.zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018)), p.x, p.y);
      else { this.view.ox -= e.deltaX; this.dirty = true; }
    }, { passive: false });
    window.addEventListener('keydown', e => { if (e.code === 'Space' && e.target === document.body) { this.space = true; e.preventDefault(); } });
    window.addEventListener('keyup', e => { if (e.code === 'Space') this.space = false; });
  }
}
