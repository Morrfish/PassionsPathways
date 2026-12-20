// Pixel Toon Studio: the cartoon engine.
// A cartoon is plain data (see ../CARTOON-FORMAT.md). The picture at any moment
// depends only on the time, so scrubbing, replaying and exporting always match.
import { FONTS } from './font.js';
import { CAST, personOps, PERSON_ANIMS, PERSON_SIZE, POSES, MOODS } from './cast.js';
export { CAST, POSES, MOODS };

export const SIZES = { wide: [320, 180], tall: [180, 320], square: [180, 180] };

export const PALETTE = {
  k: '#1a1a1a', w: '#ffffff', g: '#9aa5b1', d: '#555e68', l: '#e3ebf5',
  r: '#d62d2d', R: '#a81f1f', o: '#f08a2b', y: '#f2c14e', Y: '#ffe98a',
  n: '#8a5a2b', N: '#5a3a1c', t: '#c9955a',
  s: '#f2c9a0', S: '#c98e62', m: '#8d5a3b',
  e: '#3fa34d', E: '#24703a', i: '#9be06a',
  b: '#3b6fd6', B: '#23408f', c: '#6cd3f7', a: '#cfe3f7',
  p: '#a04fd6', P: '#5b2a8c', h: '#f07ab0',
  v: '#1a1a2e', V: '#2d3550',
};

export const TEXT_KINDS = {
  bubble:   { label: 'Speech bubble', font: 'small', color: 'k', bg: 'w', border: 'k', wrap: 118, anim: 'pop', box: 'bubble' },
  thought:  { label: 'Thought bubble', font: 'small', color: 'k', bg: 'w', border: 'k', wrap: 118, anim: 'pop', box: 'thought' },
  shout:    { label: 'Shout', font: 'small', color: 'R', bg: 'Y', border: 'k', wrap: 118, anim: 'pop', box: 'shout' },
  caption:  { label: 'Caption (bottom)', font: 'small', color: 'w', outline: 'k', wrap: -24, anim: 'none', box: 'bar' },
  narrator: { label: 'Narrator box', font: 'small', color: 'k', bg: 'Y', border: 'k', wrap: -120, anim: 'slide', box: 'plain' },
  title:    { label: 'Big title', font: 'big', size: 2, color: 'w', outline: 'k', wrap: -16, anim: 'drop', box: 'none' },
  pop:      { label: 'Pop-up word', font: 'big', size: 2, color: 'y', outline: 'k', wrap: -16, anim: 'pop', box: 'none' },
  label:    { label: 'Small label', font: 'small', color: 'w', outline: 'k', wrap: -16, anim: 'none', box: 'none' },
};
export const TEXT_ANIMS = ['none', 'pop', 'type', 'fade', 'slide', 'drop', 'shake'];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function hash(n) {
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); n ^= n >>> 15;
  return (n >>> 0) / 4294967296;
}
const rnd = (seed, i) => hash(Math.imul(seed | 0, 7919) + Math.imul(i | 0, 104729) + 13);

const EASE = {
  linear: (p) => p,
  in: (p) => p * p,
  out: (p) => 1 - (1 - p) * (1 - p),
  inout: (p) => (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p)),
  back: (p) => 1 + 2.7 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2),
  bounce: (p) => {
    const n = 7.5625, d = 2.75;
    if (p < 1 / d) return n * p * p;
    if (p < 2 / d) return n * (p -= 1.5 / d) * p + 0.75;
    if (p < 2.5 / d) return n * (p -= 2.25 / d) * p + 0.9375;
    return n * (p -= 2.625 / d) * p + 0.984375;
  },
};

function mkCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
  return c;
}

const sayLength = (s) => clamp(0.9 + String(s).split(/\s+/).length * 0.33, 1.3, 6);

// Fill in defaults and move every piece of text and sound into two flat lists
// timed from the start of the cartoon. Safe to run again on its own output.
export function normalize(src) {
  const c = JSON.parse(JSON.stringify(src));
  c.format = 1;
  c.size = Array.isArray(c.size) ? c.size : (SIZES[c.size] || SIZES.wide);
  c.fps = c.fps || 30;
  c.palette = c.palette || {}; c.sprites = c.sprites || {}; c.songs = c.songs || {};
  c.text = c.text || []; c.audio = c.audio || []; c.scenes = c.scenes || [];
  const [W, H] = c.size;
  // any sprite a scene names that the cartoon does not define comes from the cast
  for (const L of [...c.scenes.flatMap((s) => s.layers || []), ...Object.values(c.sets || {}).flat()]) {
    if (L.sprite && !c.sprites[L.sprite] && CAST[L.sprite]) c.sprites[L.sprite] = JSON.parse(JSON.stringify(CAST[L.sprite]));
  }
  for (const sp of Object.values(c.sprites)) {
    if (sp.person) { sp.frames = { stand: [] }; sp.size = PERSON_SIZE; sp.scale = sp.scale || 2; continue; }
    if (!sp.frames) { sp.frames = { main: { rows: sp.rows, ops: sp.ops } }; delete sp.rows; delete sp.ops; }
  }
  c.text.forEach((x, i) => { if (!x.id) x.id = 'g.text' + i; });
  c.audio.forEach((x, i) => { if (!x.id) x.id = 'g.audio' + i; });
  let start = 0;
  c.scenes.forEach((s, si) => {
    s.id = s.id || 's' + (si + 1);
    s.start = start; s.dur = +s.dur || 5;
    s.layers = s.layers || [];
    if (s.set) {
      const set = (c.sets || {})[s.set] || [];
      s.layers = JSON.parse(JSON.stringify(set)).concat(s.layers); delete s.set;
    }
    s.layers.forEach((L, li) => {
      L.id = L.id || 'L' + li;
      const acts = [];
      for (const a of L.do || []) {
        const n = a.repeat || 1, gap = a.every ?? a.dur ?? 0;
        for (let i = 0; i < n; i++) { const b = { ...a, t: (a.t || 0) + i * gap }; delete b.repeat; delete b.every; acts.push(b); }
      }
      acts.sort((a, b) => a.t - b.t);
      acts.forEach((a, ai) => {
        if (a.say != null) {
          c.text.push({ id: `${s.id}.${L.id}.say${ai}`, t: start + a.t, dur: a.hold || a.dur || sayLength(a.say), kind: a.kind || 'bubble', text: String(a.say), actor: L.id, ...(a.style || {}) });
          delete a.say; delete a.kind; delete a.style; delete a.hold;
        }
        if (a.sfx) {
          c.audio.push({ id: `${s.id}.${L.id}.sfx${ai}`, t: start + a.t + (a.sfxDelay || 0), sfx: a.sfx, vol: a.vol ?? 1 });
          delete a.sfx; delete a.vol; delete a.sfxDelay;
        }
      });
      L.do = acts;
    });
    s.camera = (s.camera || []).map((a) => {
      const b = { ...a };
      if (b.zoom !== undefined) { b.scale = b.zoom; delete b.zoom; }
      if (b.focus) { b.to = b.focus; b.ox = (b.ox || 0) - W / 2; b.oy = (b.oy || 0) - H / 2 - 10; delete b.focus; }
      return b;
    }).sort((a, b) => a.t - b.t);
    (s.text || []).forEach((x, i) => c.text.push({ id: `${s.id}.text${i}`, ...x, t: start + (x.t || 0) }));
    (s.audio || []).forEach((x, i) => c.audio.push({ id: `${s.id}.audio${i}`, ...x, t: start + (x.t || 0) }));
    delete s.text; delete s.audio;
    start += s.dur;
  });
  c.duration = start || 1;
  for (const x of c.text) { x.kind = TEXT_KINDS[x.kind] ? x.kind : 'caption'; x.t = +x.t || 0; x.dur = +x.dur || sayLength(x.text || ''); x.text = String(x.text ?? ''); }
  for (const x of c.audio) { x.t = +x.t || 0; x.vol = x.vol ?? 1; x.track = x.track || (x.song ? 'music' : x.sfx ? 'sfx' : 'voice'); }
  return c;
}

// ---- pixel drawing: every shape breaks down into filled rectangles ----
function paintOps(ops, put, ox = 0, oy = 0) {
  for (const op of ops || []) {
    const k = op[0];
    if (k === 'rect') put(ox + op[1], oy + op[2], op[3], op[4], op[5]);
    else if (k === 'px') put(ox + op[1], oy + op[2], 1, 1, op[3]);
    else if (k === 'erase') put(ox + op[1], oy + op[2], op[3], op[4], null);
    else if (k === 'rows') {
      op[3].forEach((row, y) => {
        let x = 0;
        while (x < row.length) {
          const ch = row[x]; let n = 1;
          while (x + n < row.length && row[x + n] === ch) n++;
          if (ch !== '.' && ch !== ' ') put(ox + op[1] + x, oy + op[2] + y, n, 1, ch);
          x += n;
        }
      });
    } else if (k === 'line') {
      let x0 = Math.round(op[1]), y0 = Math.round(op[2]); const x1 = Math.round(op[3]), y1 = Math.round(op[4]);
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let err = dx + dy;
      for (;;) { put(ox + x0, oy + y0, 1, 1, op[5]); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
    } else if (k === 'circ' || k === 'ring') {
      const [, cx, cy, r, col] = op;
      for (let y = -r; y <= r; y++) {
        const half = Math.round(Math.sqrt(Math.max(0, r * r - y * y + r * 0.8)));
        if (k === 'circ') put(ox + cx - half, oy + cy + y, half * 2 + 1, 1, col);
        else {
          const inner = Math.abs(y) >= r ? -1 : Math.round(Math.sqrt(Math.max(0, (r - 1) * (r - 1) - y * y + (r - 1) * 0.8)));
          if (inner < 0) put(ox + cx - half, oy + cy + y, half * 2 + 1, 1, col);
          else { put(ox + cx - half, oy + cy + y, Math.max(1, half - inner), 1, col); put(ox + cx + inner + 1, oy + cy + y, Math.max(1, half - inner), 1, col); }
        }
      }
    } else if (k === 'poly') {
      const pts = op[1], col = op[2];
      const ys = pts.map((p) => p[1]); const y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
      for (let y = y0; y <= y1; y++) {
        const xs = [];
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i], b = pts[(i + 1) % pts.length];
          if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
        }
        xs.sort((p, q) => p - q);
        for (let i = 0; i + 1 < xs.length; i += 2) { const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]); put(ox + xa, oy + y, Math.max(1, xb - xa), 1, col); }
      }
    } else if (k === 'shift') paintOps(op[3], put, ox + op[1], oy + op[2]);
  }
}

function wrapText(text, font, maxW) {
  const F = FONTS[font] || FONTS.small;
  const width = (s) => { let w = 0; for (const ch of s) w += (F.g[ch] || F.g['?'])[0]; return w; };
  const lines = [];
  for (const para of String(text).split('\n')) {
    let cur = '';
    for (const word of para.split(' ')) {
      const tryLine = cur ? cur + ' ' + word : word;
      if (cur && width(tryLine) > maxW) { lines.push(cur); cur = word; } else cur = tryLine;
    }
    lines.push(cur);
  }
  return { lines, widths: lines.map(width), w: Math.max(1, ...lines.map(width)), lh: F.h + (font === 'big' ? 3 : 1), F };
}

function drawGlyphs(g, lay, x, y, color, align, limit = Infinity) {
  g.fillStyle = color; let count = 0;
  lay.lines.forEach((line, li) => {
    let cx = x + (align === 'left' ? 0 : Math.floor((lay.w - lay.widths[li]) / 2));
    for (const ch of line) {
      if (count++ >= limit) return;
      const gl = lay.F.g[ch] || lay.F.g['?'];
      for (let r = 1; r < gl.length; r++) {
        const row = gl[r]; let i = 0;
        while (i < row.length) {
          if (row[i] === '#') { let n = 1; while (row[i + n] === '#') n++; g.fillRect(cx + i, y + li * lay.lh + r - 1, n, 1); i += n; } else i++;
        }
      }
      cx += gl[0];
    }
  });
}

export class Renderer {
  constructor(cartoon) {
    this.c = cartoon;
    [this.W, this.H] = cartoon.size;
    this.world = mkCanvas(this.W, this.H);
    this.wctx = this.world.getContext('2d');
    this.frames = new Map(); this.texts = new Map(); this.grads = new Map();
    this.boxes = [];
    this.camLayers = new Map();
  }
  color(k) { return k == null ? null : (this.c.palette[k] || PALETTE[k] || k); }
  sceneAt(T) {
    const sc = this.c.scenes;
    for (let i = sc.length - 1; i >= 0; i--) if (T >= sc[i].start) return sc[i];
    return sc[0];
  }

  frameOps(sp, name, depth = 0) {
    if (sp.person) return personOps(sp.person, name);
    let f = sp.frames[name];
    if (!f) f = sp.frames[Object.keys(sp.frames)[0]];
    if (!f || depth > 6) return [];
    let ops = [];
    if (Array.isArray(f)) ops = typeof f[0] === 'string' ? [['rows', 0, 0, f]] : f;
    else {
      if (f.base) ops.push(['shift', f.dx || 0, f.dy || 0, this.frameOps(sp, f.base, depth + 1)]);
      if (f.rows) ops.push(['rows', 0, 0, f.rows]);
      if (f.ops) ops = ops.concat(f.ops);
    }
    return ops.map((op) => (op[0] === 'use' ? ['shift', op[2] || 0, op[3] || 0, this.frameOps(sp, op[1], depth + 1)] : op));
  }
  frame(spName, frameName, swap) {
    const key = spName + '|' + frameName + '|' + (swap ? JSON.stringify(swap) : '');
    let f = this.frames.get(key);
    if (f) return f;
    const sp = this.c.sprites[spName];
    if (!sp) return null;
    const ops = this.frameOps(sp, frameName);
    let w = 1, h = 1;
    if (sp.size) [w, h] = sp.size;
    else {
      // size = the biggest any frame of this sprite reaches, so frames line up
      for (const fn of Object.keys(sp.frames)) paintOps(this.frameOps(sp, fn), (x, y, pw, ph) => { w = Math.max(w, x + pw); h = Math.max(h, y + ph); });
      sp.size = [w, h];
    }
    const cv = mkCanvas(w, h), g = cv.getContext('2d');
    paintOps(ops, (x, y, pw, ph, col) => {
      if (col == null) { g.clearRect(x, y, pw, ph); return; }
      if (swap && swap[col] !== undefined) col = swap[col];
      g.fillStyle = this.color(col); g.fillRect(x, y, pw, ph);
    });
    f = { cv, w, h };
    this.frames.set(key, f);
    return f;
  }

  // Where a layer is and what it looks like at time T (seconds into its scene).
  state(scene, L, T, depth = 0) {
    const st = { x: L.x || 0, y: L.y || 0, scale: L.scale ?? 1, alpha: L.alpha ?? 1, rot: L.rot || 0, flip: !!L.flip, hide: !!L.hide, anim: L.anim, animT: 0, z: L.z || 0, shake: 0, bob: L.bob || null };
    for (const a of L.do || []) {
      if (T < a.t) break;
      const dur = a.dur || 0;
      const p = dur > 0 ? Math.min(1, (T - a.t) / dur) : 1;
      const e = (EASE[a.ease] || EASE.linear)(p);
      if (a.anim !== undefined) { st.anim = a.anim; st.animT = a.t; }
      if (a.flip !== undefined) st.flip = a.flip;
      if (a.hide) st.hide = true;
      if (a.show) st.hide = false;
      if (a.z !== undefined) st.z = a.z;
      if (a.bob !== undefined) st.bob = a.bob;
      if (a.at) { const o = this.ref(scene, a.at, a.t, depth); if (o) { st.x = o.x + (a.ox || 0); st.y = o.y + (a.oy || 0); } }
      let tx, ty;
      if (a.to) { const o = this.ref(scene, a.to, a.t + dur, depth); if (o) { tx = o.x + (a.ox || 0); ty = o.y + (a.oy || 0); } }
      else {
        if (a.x !== undefined) tx = a.x; else if (a.dx !== undefined) tx = st.x + a.dx;
        if (a.y !== undefined) ty = a.y; else if (a.dy !== undefined) ty = st.y + a.dy;
      }
      if (tx !== undefined) st.x += (tx - st.x) * e;
      if (ty !== undefined) st.y += (ty - st.y) * e;
      if (a.arc && p < 1) st.y -= a.arc * 4 * p * (1 - p);
      if (a.scale !== undefined) st.scale += (a.scale - st.scale) * e;
      if (a.alpha !== undefined) st.alpha += (a.alpha - st.alpha) * e;
      if (a.rot !== undefined) st.rot += (a.rot - st.rot) * e;
      if (a.shake && p < 1) st.shake = a.shake;
    }
    if (st.bob) st.y += Math.round(Math.sin((T * Math.PI * 2) / (st.bob[1] || 1)) * st.bob[0]);
    if (st.shake) { const f = Math.floor(T * 20); st.sx = Math.round((rnd(f, 1) - 0.5) * 2 * st.shake); st.sy = Math.round((rnd(f, 2) - 0.5) * 2 * st.shake); st.x += st.sx; st.y += st.sy; }
    return st;
  }
  ref(scene, id, T, depth) {
    if (depth > 4) return null;
    const L = scene.layers.find((l) => l.id === id);
    return L ? this.state(scene, L, T, depth + 1) : null;
  }
  camera(scene, lt) {
    let L = this.camLayers.get(scene);
    if (!L) { L = { x: 0, y: 0, scale: 1, do: scene.camera || [] }; this.camLayers.set(scene, L); }
    const st = this.state(scene, L, lt);
    // a camera shake moves the finished picture, so the edges never show a gap
    return { x: st.x - (st.sx || 0), y: st.y - (st.sy || 0), zoom: Math.max(0.1, st.scale), sx: st.sx || 0, sy: st.sy || 0 };
  }
  spriteFrame(L, st, T) {
    const sp = this.c.sprites[L.sprite];
    if (!sp) return null;
    let name = st.anim;
    if (sp.person) {            // people: "walk-angry" = the walk animation in the angry mood
      const [base, mood] = String(name || 'stand').split('-'), tail = mood ? '-' + mood : '';
      const an = PERSON_ANIMS[base]; let fr = base;
      if (an) {
        let i = Math.floor(Math.max(0, T - st.animT) * an.fps);
        if (an.loop === false) fr = i >= an.frames.length ? an.then : an.frames[i]; else fr = an.frames[i % an.frames.length];
      }
      const o = fr.endsWith('.o'); if (o) fr = fr.slice(0, -2);
      return { f: this.frame(L.sprite, fr + tail + (o ? '.o' : ''), L.swap), sp };
    }
    for (let guard = 0; guard < 3; guard++) {
      const an = sp.anims && sp.anims[name];
      if (!an) break;
      const fps = an.fps || 6; let i = Math.floor(Math.max(0, T - st.animT) * fps);
      if (an.loop === false) {
        if (i >= an.frames.length && an.then) { name = an.then; continue; }
        i = Math.min(i, an.frames.length - 1);
      } else i %= an.frames.length;
      name = an.frames[i]; break;
    }
    if (!name || !sp.frames[name]) name = Object.keys(sp.frames)[0];
    return { f: this.frame(L.sprite, name, L.swap), sp };
  }
  // box of a sprite layer on screen, used to hang speech bubbles above heads
  actorBox(scene, id, lt, cam) {
    const L = scene.layers.find((l) => l.id === id);
    if (!L || (L.kind && L.kind !== 'sprite')) return null;
    const st = this.state(scene, L, lt);
    const fr = this.spriteFrame(L, st, lt);
    if (!fr || !fr.f) return null;
    const sc = (fr.sp.scale || 1) * st.scale, depth = L.fixed ? 0 : (L.depth ?? 1);
    const w = fr.f.w * sc, h = fr.f.h * sc, anchor = fr.sp.anchor || 'bottom';
    let top = st.y - h, cx = st.x;
    if (anchor === 'center') top = st.y - h / 2; else if (anchor === 'topleft') { top = st.y; cx = st.x + w / 2; }
    const z = L.fixed ? 1 : cam.zoom;
    return { x: (cx - cam.x * depth - this.W / 2) * z + this.W / 2, top: (top - cam.y * depth - this.H / 2) * z + this.H / 2, w: w * z, h: h * z };
  }

  drawLayer(g, scene, L, st, T, cam) {
    const W = this.W, H = this.H, depth = L.fixed ? 0 : (L.depth ?? 1);
    const ox = -Math.round(cam.x * depth), oy = -Math.round(cam.y * depth);
    for (const a of L.do || []) {           // particle bursts
      if (!a.burst || T < a.t) continue;
      const b = a.burst, life = b.life || 0.6, tt = T - a.t;
      if (tt > life) continue;
      const o = this.state(scene, L, a.t);
      const cols = [].concat(b.color || 'w');
      for (let i = 0; i < (b.n || 10); i++) {
        const ang = rnd(i, 3 + a.t * 100) * Math.PI * 2, sp = (b.speed || 40) * (0.4 + rnd(i, 5));
        const px = o.x + (b.ox || 0) + Math.cos(ang) * sp * tt, py = o.y + (b.oy || 0) + Math.sin(ang) * sp * tt + (b.gravity ?? 120) * tt * tt;
        const s = b.size || (rnd(i, 9) < 0.4 ? 2 : 1);
        g.fillStyle = this.color(cols[i % cols.length]);
        if (tt / life < 0.7 || (i + Math.floor(T * 20)) % 2) g.fillRect(Math.round(px + ox), Math.round(py + oy), s, s);
      }
    }
    if (st.hide || st.alpha <= 0) return;
    g.globalAlpha = clamp(st.alpha, 0, 1);
    const kind = L.kind || 'sprite';
    const x = Math.round(st.x) + ox, y = Math.round(st.y) + oy;
    if (kind === 'rect') {
      g.fillStyle = this.color(L.color || 'k'); g.fillRect(x, y, L.w ?? W, L.h ?? H);
    } else if (kind === 'grad') {
      let cv = this.grads.get(L);
      const w = L.w ?? W, h = L.h ?? H;
      if (!cv) {
        cv = mkCanvas(w, h); const q = cv.getContext('2d'); const cols = L.colors || ['v', 'B']; const bh = h / cols.length;
        cols.forEach((col, i) => {
          const y0 = Math.round(i * bh), y1 = Math.round((i + 1) * bh);
          q.fillStyle = this.color(col); q.fillRect(0, y0, w, y1 - y0);
          if (i > 0) for (let r = 1; r <= 3; r++) { const step = r === 1 ? 2 : r === 2 ? 4 : 8; for (let px = (r * 3) % step; px < w; px += step) q.fillRect(px, y0 - r * 2, 1, 1), q.fillRect((px + step / 2) % w, y0 - r * 2 + 1, 1, 1); }
        });
        this.grads.set(L, cv);
      }
      g.drawImage(cv, x, y);
    } else if (kind === 'stars') {
      const [ax, ay, aw, ah] = L.area || [0, 0, W, H * 0.6]; const cols = [].concat(L.colors || ['w', 'a', 'Y']); const seed = L.seed || 1;
      for (let i = 0; i < (L.n || 40); i++) {
        if (rnd(Math.floor(T * 2) + i * 31, seed) < 0.12) continue;
        g.fillStyle = this.color(cols[i % cols.length]);
        g.fillRect(Math.round(ax + rnd(i, seed) * aw) + x, Math.round(ay + rnd(i, seed + 7) * ah) + y, 1, 1);
      }
    } else if (kind === 'snow' || kind === 'rain') {
      const n = L.n || 60, speed = L.speed || (kind === 'snow' ? 22 : 220), wind = L.wind || 0;
      g.fillStyle = this.color(L.color || (kind === 'snow' ? 'w' : 'c'));
      for (let i = 0; i < n; i++) {
        const sp = speed * (0.5 + rnd(i, 21));
        let py = (rnd(i, 22) * (H + 8) + T * sp) % (H + 8) - 4;
        let px = rnd(i, 23) * W + wind * T + (kind === 'snow' ? Math.sin(T * 1.3 + i) * 3 : 0);
        px = ((px % W) + W) % W;
        if (kind === 'snow') { const s = rnd(i, 24) < 0.25 ? 2 : 1; g.fillRect(Math.round(px), Math.round(py), s, s); }
        else g.fillRect(Math.round(px), Math.round(py), 1, 4);
      }
    } else {
      const fr = this.spriteFrame(L, st, T);
      if (!fr || !fr.f) { g.globalAlpha = 1; return; }
      const { f, sp } = fr, sc = (sp.scale || 1) * st.scale, w = f.w * sc, h = f.h * sc, anchor = sp.anchor || 'bottom';
      let dx = x - w / 2, dy = y - h;
      if (anchor === 'center') dy = y - h / 2; else if (anchor === 'topleft') { dx = x; dy = y; }
      dx = Math.round(dx); dy = Math.round(dy);
      if (L.tile) {
        const sx = L.scroll ? L.scroll[0] * T : 0;
        let start = ((dx + sx) % w + w) % w - w;
        for (let tx = start; tx < W; tx += w) g.drawImage(f.cv, Math.round(tx), dy, w, h);
      } else if (st.rot || st.flip) {
        g.save(); g.translate(dx + w / 2, dy + h / 2);
        if (st.rot) g.rotate((st.rot * Math.PI) / 180);
        if (st.flip) g.scale(-1, 1);
        g.drawImage(f.cv, -w / 2, -h / 2, w, h); g.restore();
      } else g.drawImage(f.cv, dx, dy, w, h);
    }
    g.globalAlpha = 1;
  }

  // Draw the cartoon at time T onto a context that is W x H pixels.
  draw(ctx, T, opts = {}) {
    const c = this.c, W = this.W, H = this.H;
    T = clamp(T, 0, c.duration - 1e-4);
    T = Math.floor(T * c.fps + 1e-6) / c.fps;
    const scene = this.sceneAt(T), lt = T - scene.start;
    const cam = this.camera(scene, lt);
    const g = this.wctx;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    g.fillStyle = this.color(scene.bg || 'k'); g.fillRect(0, 0, W, H);
    const list = scene.layers.map((L, i) => ({ L, i, st: this.state(scene, L, lt) }));
    list.sort((a, b) => a.st.z - b.st.z || a.i - b.i);
    for (const it of list) if (!it.L.fixed) this.drawLayer(g, scene, it.L, it.st, lt, cam);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
    if (cam.zoom === 1 && (cam.sx || cam.sy)) {
      ctx.drawImage(this.world, -8, -8, W + 16, H + 16);
      ctx.drawImage(this.world, -cam.sx, -cam.sy);
    } else if (cam.zoom === 1) ctx.drawImage(this.world, 0, 0);
    else {
      ctx.fillStyle = this.color(scene.bg || 'k'); ctx.fillRect(0, 0, W, H);
      const vw = W / cam.zoom, vh = H / cam.zoom;
      ctx.drawImage(this.world, (W - vw) / 2 + cam.sx / cam.zoom, (H - vh) / 2 + cam.sy / cam.zoom, vw, vh, 0, 0, W, H);
    }
    for (const it of list) if (it.L.fixed) this.drawLayer(ctx, scene, it.L, it.st, lt, cam);
    this.transition(ctx, scene, lt);
    this.boxes = [];
    if (!opts.noText) for (const x of c.text) if (T >= x.t && T < x.t + x.dur) this.drawText(ctx, x, T, scene, lt, cam);
  }

  transition(ctx, scene, lt) {
    const W = this.W, H = this.H;
    const din = scene.inDur ?? 0.5, dout = scene.outDur ?? 0.5;
    let k = 0, type = null;
    if (scene.in && scene.in !== 'cut' && lt < din) { k = 1 - lt / din; type = scene.in; }
    else if (scene.out && scene.out !== 'cut' && lt > scene.dur - dout) { k = 1 - (scene.dur - lt) / dout; type = scene.out; }
    if (!type || k <= 0) return;
    if (type === 'fade' || type === 'white') {
      ctx.globalAlpha = Math.round(k * 6) / 6; ctx.fillStyle = type === 'white' ? '#fff' : '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
    } else if (type === 'wipe') {
      ctx.fillStyle = '#000'; const w = Math.round(k * W);
      if (lt < din) ctx.fillRect(W - w, 0, w, H); else ctx.fillRect(0, 0, w, H);
    } else if (type === 'iris') {
      const cx = W / 2, cy = H / 2, r = (1 - k) * Math.hypot(W, H) / 2;
      ctx.fillStyle = '#000';
      for (let y = 0; y < H; y++) {
        const dy = y + 0.5 - cy, half = r * r - dy * dy;
        if (half <= 0) { ctx.fillRect(0, y, W, 1); continue; }
        const hw = Math.sqrt(half);
        ctx.fillRect(0, y, Math.max(0, Math.round(cx - hw)), 1);
        ctx.fillRect(Math.round(cx + hw), y, W, 1);
      }
    }
  }

  // Build the picture of one piece of text (box, tail and letters) once and keep it.
  textCanvas(x, K, limit, tail) {
    const key = [x.text, x.kind, x.font, x.color, x.bg, x.width, limit, tail && tail.x, tail && tail.up].join('|');
    let hit = this.texts.get(key);
    if (hit) return hit;
    if (this.texts.size > 300) this.texts.clear();
    const font = x.font || K.font;
    const maxW = x.width || (K.wrap < 0 ? this.W + K.wrap : K.wrap);
    const lay = wrapText(x.text, font, Math.max(20, maxW));
    const th = lay.lines.length * lay.lh - 1;
    const color = this.color(x.color || K.color), bg = this.color(x.bg || K.bg), border = this.color(K.border);
    const box = K.box;
    const pad = box === 'none' ? 1 : box === 'bar' ? 3 : 4, tailH = box === 'bubble' || box === 'shout' || box === 'thought' ? 5 : 0;
    const spike = box === 'shout' ? 3 : 0;
    const bw = lay.w + pad * 2 + spike * 2, bh = th + pad * 2 + spike * 2;
    const cv = mkCanvas(bw, bh + tailH), g = cv.getContext('2d');
    const up = tail && tail.up, by = up ? tailH : 0;
    if (box === 'bubble' || box === 'thought' || box === 'plain') {
      g.fillStyle = border; g.fillRect(1, by, bw - 2, bh); g.fillRect(0, by + 1, bw, bh - 2);
      g.fillStyle = bg; g.fillRect(1, by + 1, bw - 2, bh - 2);
      if (box !== 'plain') { g.fillStyle = border; g.fillRect(1, by + 1, 1, 1); g.fillRect(bw - 2, by + 1, 1, 1); g.fillRect(1, by + bh - 2, 1, 1); g.fillRect(bw - 2, by + bh - 2, 1, 1); }
    } else if (box === 'shout') {
      g.fillStyle = border;
      const pts = []; const nx = Math.max(3, Math.round(bw / 9)), ny = Math.max(2, Math.round(bh / 9));
      for (let i = 0; i < nx; i++) { pts.push([(i / nx) * bw, by + spike]); pts.push([((i + 0.5) / nx) * bw, by]); }
      for (let i = 0; i < ny; i++) { pts.push([bw - spike, by + (i / ny) * bh]); pts.push([bw, by + ((i + 0.5) / ny) * bh]); }
      for (let i = nx; i > 0; i--) { pts.push([(i / nx) * bw, by + bh - spike]); pts.push([((i - 0.5) / nx) * bw, by + bh]); }
      for (let i = ny; i > 0; i--) { pts.push([spike, by + (i / ny) * bh]); pts.push([0, by + ((i - 0.5) / ny) * bh]); }
      paintOps([['poly', pts, 0]], (px, py, pw, ph) => g.fillRect(px, py, pw, ph));
      g.fillStyle = bg; g.fillRect(spike + 1, by + spike + 1, bw - spike * 2 - 2, bh - spike * 2 - 2);
    } else if (box === 'bar') {
      g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(0, 0, bw, bh);
    }
    if (tailH && tail) {
      const tx = clamp(Math.round(tail.x), 5, bw - 6);
      if (box === 'thought') {
        g.fillStyle = border; const y0 = up ? 0 : bh;
        g.fillRect(tx - 1, up ? y0 + 2 : y0 + 0, 4, 3); g.fillRect(tx + (tail.x > bw / 2 ? 3 : -3), up ? y0 : y0 + 3, 2, 2);
        g.fillStyle = bg; g.fillRect(tx, up ? y0 + 3 : y0 + 1, 2, 1);
      } else {
        for (let r = 0; r < tailH; r++) {
          const wRow = tailH - r, yy = up ? tailH - 1 - r : bh + r - 1;
          g.fillStyle = border; g.fillRect(tx - 1, yy, wRow + 2, 1);
          if (r < tailH - 1) { g.fillStyle = bg; g.fillRect(tx, yy, wRow, 1); }
        }
        if (!up) { g.fillStyle = bg; g.fillRect(tx, bh - 1, tailH, 1); } else { g.fillStyle = bg; g.fillRect(tx, tailH, tailH, 1); }
      }
    }
    const txX = pad + spike, txY = by + pad + spike;
    const outline = this.color(x.outline || K.outline);
    if (outline) for (const [ax, ay] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) drawGlyphs(g, lay, txX + ax, txY + ay, outline, 'center', limit);
    drawGlyphs(g, lay, txX, txY, color, 'center', limit);
    hit = { cv, w: bw, h: bh + tailH, bodyH: bh, tailH };
    this.texts.set(key, hit);
    return hit;
  }

  drawText(ctx, x, T, scene, lt, cam) {
    const K = TEXT_KINDS[x.kind] || TEXT_KINDS.caption, W = this.W, H = this.H;
    const size = clamp(Math.round(x.size || K.size || 1), 1, 6);
    const anim = x.anim || K.anim, age = T - x.t;
    const limit = anim === 'type' ? Math.floor(age * 28) + 1 : Infinity;
    const anchored = x.actor && (K.box === 'bubble' || K.box === 'thought' || K.box === 'shout') ? this.actorBox(scene, x.actor, lt, cam) : null;
    let el = this.textCanvas(x, K, limit, { x: 0, up: false });
    let w = el.w * size, h = el.h * size, left, top;
    if (anchored) {
      const cx = anchored.x + (x.ox || 0);
      left = clamp(Math.round(cx - w / 2), 2, Math.max(2, W - 2 - w));
      top = Math.round(anchored.top - h - 1 + (x.oy || 0));
      let up = false;
      if (top < 2 && !x.oy) { top = Math.round(anchored.top + anchored.h + 2); up = true; if (top + h > H - 2) { top = 2; up = false; } }
      top = clamp(top, 2, Math.max(2, H - 2 - h));
      el = this.textCanvas(x, K, limit, { x: (anchored.x - left) / size - 2, up });
    } else {
      let cx = x.x, cy = x.y;
      if (cx == null) cx = x.kind === 'narrator' ? 4 + w / 2 : W / 2;
      if (cy == null) cy = x.kind === 'caption' ? H - 6 - h / 2 : x.kind === 'narrator' ? 4 + h / 2 : K.box === 'none' ? H / 2 : H * 0.3;
      if (el.tailH) el = this.textCanvas(x, K, limit, { x: el.w / 2 - 2, up: false });
      left = Math.round(cx - w / 2); top = Math.round(cy - h / 2);
    }
    this.boxes.push({ id: x.id, x: left, y: top, w, h, anchored: !!anchored });
    let sc = 1, dx = 0, dy = 0, alpha = 1;
    if (anim === 'pop') sc = age < 0.07 ? 0.5 : age < 0.16 ? 1.25 : 1;
    else if (anim === 'fade') alpha = Math.min(1, Math.ceil((age / 0.35) * 4) / 4);
    else if (anim === 'slide') { const p = Math.min(1, age / 0.25); dy = Math.round((1 - EASE.out(p)) * 10); alpha = p < 0.3 ? 0.5 : 1; }
    else if (anim === 'drop') { const p = Math.min(1, age / 0.5); dy = -Math.round((1 - EASE.bounce(p)) * (top + h)); }
    else if (anim === 'shake') { const f = Math.floor(T * 15); dx = Math.round((rnd(f, 41) - 0.5) * 3); dy = Math.round((rnd(f, 42) - 0.5) * 3); }
    const left2 = x.dur - age;
    if (left2 < 0.08 && anim === 'pop') sc = 0.6;
    ctx.globalAlpha = alpha;
    const dw = w * sc, dh = h * sc;
    ctx.drawImage(el.cv, Math.round(left + (w - dw) / 2 + dx), Math.round(top + (h - dh) / 2 + dy), Math.round(dw), Math.round(dh));
    ctx.globalAlpha = 1;
  }
}

// Things a cartoon file might have wrong, in words a person can act on.
export function check(src) {
  const out = [];
  let c;
  try { c = normalize(src); } catch (e) { return ['Could not read the cartoon: ' + e.message]; }
  if (!c.scenes.length) out.push('The cartoon has no scenes.');
  for (const s of c.scenes) {
    const ids = new Set();
    for (const L of s.layers) {
      if (ids.has(L.id)) out.push(`Scene "${s.id}": two layers are both called "${L.id}".`);
      ids.add(L.id);
      const kind = L.kind || 'sprite';
      if (kind === 'sprite') {
        const sp = c.sprites[L.sprite];
        if (!sp) { out.push(`Scene "${s.id}": layer "${L.id}" uses sprite "${L.sprite}", which does not exist.`); continue; }
        const names = [L.anim, ...L.do.map((a) => a.anim)].filter((n) => n !== undefined);
        if (sp.person) {
          for (const n of names) { const [b, m] = String(n).split('-'); if (!(PERSON_ANIMS[b] || POSES.includes(b)) || (m && !MOODS.includes(m))) out.push(`Scene "${s.id}": "${L.id}" plays "${n}", which is not a pose, animation or mood a cast person has.`); }
          continue;
        }
        for (const n of names) if (!(sp.anims && sp.anims[n]) && !sp.frames[n]) out.push(`Scene "${s.id}": "${L.id}" plays "${n}", which sprite "${L.sprite}" does not have.`);
        for (const [an, def] of Object.entries(sp.anims || {})) for (const fn of def.frames) if (!sp.frames[fn]) out.push(`Sprite "${L.sprite}": animation "${an}" uses frame "${fn}", which does not exist.`);
      }
      for (const a of L.do) {
        for (const k of ['at', 'to']) if (a[k] && !s.layers.some((l) => l.id === a[k])) out.push(`Scene "${s.id}": "${L.id}" points at "${a[k]}", which is not in this scene.`);
        if (a.t > s.dur) out.push(`Scene "${s.id}": "${L.id}" has an action at ${a.t}s but the scene is only ${s.dur}s long.`);
      }
    }
  }
  for (const x of c.text) {
    if (!x.actor) continue;
    const s = [...c.scenes].reverse().find((sc) => x.t >= sc.start) || c.scenes[0];
    if (s && !s.layers.some((l) => l.id === x.actor)) out.push(`Text "${x.text.slice(0, 24)}" is said by "${x.actor}", who is not in scene "${s.id}".`);
  }
  return [...new Set(out)];
}
