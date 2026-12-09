// Ink Dojo — the brush engine: stabilizer, Ink Magnet line snapping, rulers, tapers and dabs.
import {tipCanvas, tipFill, toneTile, halftoneRegion} from './brushes.js';
import {makeCanvas, clampRect, unionRect, editPixels, compositeLayers} from './engine.js';

function rng(seed){ let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const ease = t => t >= 1 ? 1 : t <= 0 ? 0 : 1 - (1 - t)*(1 - t);

// ---------------------------------------------------------------- Ink Magnet
// Reads the sketch (or any reference layers) as a "darkness" map, then pulls the pen
// sideways onto the middle of the nearest sketch line while you ink.
export class InkMagnet {
  constructor(){ this.map = null; this.w = 0; this.h = 0; this.key = ''; }
  build(layers, w, h){
    const c = makeCanvas(w, h), g = c.getContext('2d', {willReadFrequently: true});
    compositeLayers(g, layers.map(l => ({...l, opacity: 1, blend: 'source-over', clip: false})), null, w, h);
    const d = g.getImageData(0, 0, w, h).data, n = w*h, m = new Uint8ClampedArray(n);
    let max = 1;
    for (let i = 0, j = 0; i < n; i++, j += 4){
      const a = d[j + 3]; if (!a) continue;
      const lum = d[j]*.3 + d[j + 1]*.59 + d[j + 2]*.11;
      const v = a*(255 - lum)/255; m[i] = v; if (v > max) max = v;
    }
    // stretch contrast so light pencil or blue sketch lines count fully
    const k = 255/Math.max(40, max);
    for (let i = 0; i < n; i++) if (m[i]) m[i] = Math.min(255, m[i]*k);
    this.map = boxBlur(boxBlur(m, w, h, 1), w, h, 1); this.w = w; this.h = h;
  }
  at(x, y){ x |= 0; y |= 0; return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.map[y*this.w + x]; }
  // 2D pull toward the middle of nearby ink (used for the first point)
  snap2d(x, y, R){
    let sw = 0, sx = 0, sy = 0; const s2 = 2*(R*.6)**2;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++){
      const r2 = dx*dx + dy*dy; if (r2 > R*R) continue;
      const v = this.at(x + dx, y + dy)/255; if (v < .08) continue;
      const w = v*v*Math.exp(-r2/s2); sw += w; sx += w*dx; sy += w*dy;
    }
    return sw > .4 ? {x: x + sx/sw, y: y + sy/sw, ok: true} : {x, y, ok: false};
  }
  // offset along the normal n toward the centre of the line
  across(x, y, nx, ny, R){
    let sw = 0, st = 0; const s2 = 2*(R*.55)**2;
    for (let t = -R; t <= R; t += .75){
      const v = this.at(x + nx*t, y + ny*t)/255; if (v < .08) continue;
      const w = v*v*Math.exp(-t*t/s2); sw += w; st += w*t;
    }
    return sw > .35 ? st/sw : null;
  }
}
function boxBlur(src, w, h, r){
  const out = new Uint8ClampedArray(src.length), tmp = new Uint16Array(src.length), d = 2*r + 1;
  for (let y = 0; y < h; y++){ let acc = 0; const o = y*w;
    for (let x = -r; x <= r; x++) acc += src[o + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++){ tmp[o + x] = acc; acc += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)]; } }
  for (let x = 0; x < w; x++){ let acc = 0;
    for (let y = -r; y <= r; y++) acc += tmp[Math.min(h - 1, Math.max(0, y))*w + x];
    for (let y = 0; y < h; y++){ out[y*w + x] = acc/(d*d); acc += tmp[Math.min(h - 1, y + r + 1)*w + x] - tmp[Math.max(0, y - r)*w + x]; } }
  return out;
}

// ---------------------------------------------------------------- stroke
export class Stroke {
  // env: {doc, layer, brush, color, sizeScale, opacityScale, zoom, stabilize(0..10), magnet:{on,strength,radius, map}, ruler:{on, vps, hv}, symmetry:{on, x}, cleanOnLift, straight, pointerType}
  constructor(env, buffer, preview){
    Object.assign(this, env);
    this.buf = buffer; this.bg = buffer.getContext('2d');
    this.preview = preview; this.pg = preview.getContext('2d');
    this.raw = []; this.out = []; this.rect = null; this.frameRect = null;
    this.seed = (Math.random()*1e9) | 0;
    this.offset = 0; this.constraint = null; this.lastN = [0, 0];
    this.erase = this.brush.tool === 'erase';
    this.paintColor = this.erase ? '#000' : (this.brush.color || this.color);
    if (this.brush.halftone) this.paintColor = '#000';
    this.pattern = this.brush.tone ? this.bg.createPattern(toneTile(this.brush.tone, this.erase ? '#000' : (this.brush.color || this.color)), 'repeat') : null;
    this.tip = this.brush.tip && this.brush.tip !== 'round' ? tipCanvas(this.brush.tip, this.paintColor) : null;
    this.tips = this.tip && this.brush.variants > 1 ? Array.from({length: this.brush.variants}, (_, k) => tipCanvas(this.brush.tip + '#' + k, this.paintColor)) : null;
    // white silhouettes drawn under each stamp (same order as the tips)
    this.flipStamp = !!(env.flipStamp && this.brush.flippable && this.tip);
    const fillOn = this.tip && this.brush.backfill && !this.erase && env.backfill !== false;
    this.fills = !fillOn ? null : this.tips ? this.tips.map((_, k) => tipFill(this.brush.tip + '#' + k)) : [tipFill(this.brush.tip)];
    this.st = null; // live render state
    // make the preview a copy of the layer (once per stroke)
    this.pg.globalCompositeOperation = 'copy'; this.pg.drawImage(this.layer.canvas, 0, 0); this.pg.globalCompositeOperation = 'source-over';
    this.straight = !!(env.straight || this.brush.straight);
    this.stab = {x: 0, y: 0, p: 0, init: false, hist: []};
  }

  // pen samples in page coordinates
  add(samples){
    if (this.shape === 'ellipse') return;
    for (const s of samples){
      this.raw.push(s);
      const q = this.stabilize(s);
      if (q) this.push(q);
    }
    this.renderLive();
  }
  stabilize(s){
    const lvl = this.stabilizeLevel || 0, st = this.stab;
    if (!st.init){ Object.assign(st, {x: s.x, y: s.y, p: s.p, init: true}); return {...s}; }
    if (lvl <= 0) { st.x = s.x; st.y = s.y; st.p = s.p; return {...s}; }
    // pulled string: the nib only moves once the pen is a string-length away
    const L = lvl*1.1/this.zoom, dx = s.x - st.x, dy = s.y - st.y, d = Math.hypot(dx, dy);
    let nx = st.x, ny = st.y;
    if (d > L){ nx = s.x - dx/d*L; ny = s.y - dy/d*L; }
    // then a soft follow for extra silkiness
    const k = 1/(1 + lvl*.35);
    const f = Math.min(1, k*1.6);
    st.x += (nx - st.x)*f; st.y += (ny - st.y)*f;
    st.p += (s.p - st.p)*.5;
    const last = this.out[this.out.length - 1];
    if (last && Math.hypot(st.x - last.x, st.y - last.y) < .3/this.zoom) return null;
    return {x: st.x, y: st.y, p: st.p};
  }
  // pull the nib to where the pen is when lifting, so the line reaches the end
  catchUp(){
    const lvl = this.stabilizeLevel || 0, end = this.raw[this.raw.length - 1];
    if (!end || lvl <= 0) return;
    for (let i = 0; i < 60; i++){
      const st = this.stab, d = Math.hypot(end.x - st.x, end.y - st.y);
      if (d < .5/this.zoom) break;
      st.x += (end.x - st.x)*.35; st.y += (end.y - st.y)*.35;
      const q = {x: st.x, y: st.y, p: st.p*.9 + end.p*.1};
      this.push(q);
    }
  }
  push(q, tail = false){
    const o = this.out;
    if (this.straight){
      // straight line from first to current point
      if (!o.length) o.push(q); else { o.length = 1; o.push(q); }
      return;
    }
    // ruler: perspective / horizontal / vertical lock
    if (this.ruler?.on && o.length){
      const p0 = o[0];
      if (!this.constraint){
        const mx = q.x - p0.x, my = q.y - p0.y, md = Math.hypot(mx, my);
        if (md*this.zoom < 8){ return; }
        const dirs = [];
        for (const v of this.ruler.vps || []){ const dx = v.x - p0.x, dy = v.y - p0.y, d = Math.hypot(dx, dy); if (d > 1) dirs.push([dx/d, dy/d]); }
        if (this.ruler.hv || !dirs.length){ dirs.push([1, 0], [0, 1]); }
        let best = null, bd = -1;
        for (const dv of dirs){ const s = Math.abs((mx*dv[0] + my*dv[1])/md); if (s > bd){ bd = s; best = dv; } }
        this.constraint = best;
      }
      const [ux, uy] = this.constraint, t = (q.x - p0.x)*ux + (q.y - p0.y)*uy;
      q = {x: p0.x + ux*t, y: p0.y + uy*t, p: q.p};
    } else if (this.magnet?.on && this.magnet.map && !tail){
      q = this.applyMagnet(q);
    }
    o.push(q);
  }
  applyMagnet(q){
    const M = this.magnet, R = Math.max(3, Math.round(M.radius/this.zoom)), o = this.out, str = M.strength;
    if (!o.length){
      const s = M.map.snap2d(q.x, q.y, R);
      return {x: q.x + (s.x - q.x)*str, y: q.y + (s.y - q.y)*str, p: q.p};
    }
    // direction from a point a few pixels back along the (unsnapped) path
    const hist = this.stab.hist; hist.push(q); if (hist.length > 12) hist.shift();
    let back = hist[0];
    for (let i = hist.length - 2; i >= 0; i--){ back = hist[i]; if (Math.hypot(q.x - back.x, q.y - back.y) > 4/this.zoom) break; }
    let dx = q.x - back.x, dy = q.y - back.y, d = Math.hypot(dx, dy);
    if (d < 1e-3) return {x: q.x + this.lastN[0]*this.offset, y: q.y + this.lastN[1]*this.offset, p: q.p};
    const nx = -dy/d, ny = dx/d; this.lastN = [nx, ny];
    // search around where we already are so the pen glides along one line
    const base = M.map.across(q.x + nx*this.offset, q.y + ny*this.offset, nx, ny, R);
    const target = base == null ? this.offset*.85 : this.offset + base;
    const maxStep = Math.max(.6, 2.2/this.zoom);
    const delta = Math.max(-maxStep, Math.min(maxStep, target - this.offset));
    this.offset += delta*.7;
    if (Math.abs(this.offset) > R*1.5) this.offset = Math.sign(this.offset)*R*1.5;
    return {x: q.x + nx*this.offset*str, y: q.y + ny*this.offset*str, p: q.p};
  }

  // --------------------------------------------------- rendering
  sizeAt(p){
    const b = this.brush, pc = this.pointerType === 'mouse' || this.pointerType === 'touch' ? 1 : Math.pow(Math.max(0, Math.min(1, p)), b.curve || 1);
    return b.size*this.sizeScale*((b.minSize ?? 1) + (1 - (b.minSize ?? 1))*pc);
  }
  newState(total){ return {i: 0, s: 0, next: 0, total, R: rng(this.seed)}; }
  renderLive(){
    if (this.straight){ this.renderFinal(false); return; }
    const st = this.st || (this.st = this.newState(null));
    this.renderFrom(st, this.out);
  }
  renderFrom(st, pts){
    const b = this.brush, g = this.bg;
    if (!pts.length) return;
    if (st.i === 0 && st.s === 0 && st.next === 0){ this.dab(g, pts[0], 0, st, pts.length === 1 ? null : pts[1]); st.next = this.step(pts[0].p, 0, st); }
    for (let i = Math.max(1, st.i + 1); i < pts.length; i++){
      const a = pts[i - 1], c = pts[i], seg = Math.hypot(c.x - a.x, c.y - a.y);
      if (seg < 1e-6){ st.i = i; continue; }
      while (st.next <= st.s + seg){
        const t = (st.next - st.s)/seg;
        const q = {x: a.x + (c.x - a.x)*t, y: a.y + (c.y - a.y)*t, p: a.p + (c.p - a.p)*t, dx: (c.x - a.x)/seg, dy: (c.y - a.y)/seg};
        this.dab(g, q, st.next, st);
        st.next += this.step(q.p, st.next, st);
      }
      st.s += seg; st.i = i;
    }
  }
  taper(s, total){
    const b = this.brush;
    let f = 1;
    if (b.taperFrac && total){ const T = b.taperFrac*total; f = Math.min(ease(s/T), ease((total - s)/T)); return Math.max(.04, f); }
    if (b.taperIn > 0) f = Math.min(f, ease(s/(b.taperIn*this.sizeScale)));
    if (total != null && b.taperOut > 0) f = Math.min(f, ease((total - s)/(b.taperOut*this.sizeScale)));
    return Math.max(.05, f);
  }
  step(p, s, st){ return Math.max(.3, this.sizeAt(p)*this.taper(s, st.total)*(this.brush.spacing || .08)); }
  dab(g, q, s, st, nextPt){
    const b = this.brush, R = st.R;
    let size = this.sizeAt(q.p)*this.taper(s, st.total);
    if (b.jitterSize) size *= 1 - b.jitterSize*R();
    let x = q.x, y = q.y;
    if (b.scatter){ const a = R()*Math.PI*2, d = R()*b.scatter*size; x += Math.cos(a)*d; y += Math.sin(a)*d; }
    let alpha = b.flow ?? 1;
    if (b.pressOpacity && this.pointerType === 'pen') alpha *= .15 + .85*q.p;
    if (size < .8){ alpha *= size/.8; size = .8; }
    let ang = (b.angle || 0)*Math.PI/180;
    if (b.angleFollow){ let dx = q.dx, dy = q.dy; if (dx == null && nextPt){ dx = nextPt.x - q.x; dy = nextPt.y - q.y; } if (dx != null) ang += Math.atan2(dy, dx); }
    if (b.jitterAngle) ang += (R() - .5)*Math.PI*2*b.jitterAngle;
    const k = this.tips ? Math.floor(R()*this.tips.length) : 0, tip = this.tips ? this.tips[k] : this.tip, fill = this.fills?.[k];
    this.stamp(g, x, y, size, ang, alpha, tip, fill);
    if (this.symmetry?.on){ const mx = 2*this.symmetry.x - x; this.stamp(g, mx, y, size, Math.PI - ang, alpha, tip, fill); }
  }
  stamp(g, x, y, size, ang, alpha, tip = this.tip, fill = null){
    const r = size/2, pad = r*1.6 + 2;
    const box = {x: x - pad, y: y - pad, w: pad*2, h: pad*2};
    this.rect = unionRect(this.rect, box); this.frameRect = unionRect(this.frameRect, box);
    g.globalAlpha = alpha;
    if (tip){
      g.save(); g.translate(x, y); if (ang) g.rotate(ang); if (this.flipStamp) g.scale(-1, 1); if (fill) g.drawImage(fill, -r, -r, size, size); g.drawImage(tip, -r, -r, size, size); g.restore();
    } else {
      g.fillStyle = this.pattern || this.paintColor;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI*2); g.fill();
    }
    g.globalAlpha = 1;
  }
  // re-draw the whole stroke with its final taper and clean-up
  renderFinal(clean = true){
    let pts = this.out;
    if (!pts.length) return;
    if (this.straight && pts.length >= 2){
      const a = pts[0], b = pts[pts.length - 1], maxP = Math.max(...this.raw.map(r => r.p), .5);
      pts = [{...a, p: maxP}, {...b, p: maxP}];
    } else if (clean && this.cleanOnLift && pts.length > 4) pts = chaikin(chaikin(pts));
    if (this.rect){ const r = clampRect(this.rect, this.buf.width, this.buf.height); if (r){ this.bg.clearRect(r.x, r.y, r.w, r.h); this.frameRect = unionRect(this.frameRect, r); } }
    this.rect = null;
    let total = 0; for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    const st = this.newState(total); this.renderFrom(st, pts);
  }
  // copy the changed part of the layer + stroke into the preview canvas
  updatePreview(){
    const r = this.frameRect && clampRect(this.frameRect, this.buf.width, this.buf.height);
    this.frameRect = null;
    if (!r) return;
    const g = this.pg;
    g.clearRect(r.x, r.y, r.w, r.h);
    g.drawImage(this.layer.canvas, r.x, r.y, r.w, r.h, r.x, r.y, r.w, r.h);
    g.globalAlpha = this.brush.opacity*(this.opacityScale ?? 1);
    g.globalCompositeOperation = this.erase ? 'destination-out' : this.layer.alphaLock ? 'source-atop' : 'source-over';
    g.drawImage(this.buf, r.x, r.y, r.w, r.h, r.x, r.y, r.w, r.h);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  // finish: write into the layer as one undo step
  commit(hist){
    this.catchUp();
    this.renderFinal(true);
    const r = this.rect && clampRect(this.rect, this.buf.width, this.buf.height);
    if (!r) return null;
    if (this.brush.halftone) halftoneRegion(this.bg, r.x, r.y, r.w, r.h, this.brush.halftone.cell, this.brush.color || this.color);
    editPixels(hist, this.layer, r, g => {
      g.globalAlpha = this.brush.opacity*(this.opacityScale ?? 1);
      g.globalCompositeOperation = this.erase ? 'destination-out' : this.layer.alphaLock ? 'source-atop' : 'source-over';
      g.drawImage(this.buf, r.x, r.y, r.w, r.h, r.x, r.y, r.w, r.h);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    });
    this.bg.clearRect(r.x, r.y, r.w, r.h);
    return r;
  }
  cancel(){ const r = this.rect && clampRect(this.rect, this.buf.width, this.buf.height); if (r) this.bg.clearRect(r.x, r.y, r.w, r.h); }
  // QuickShape: turn the stroke so far into a straight line (or a circle if it closes on itself)
  toShape(){
    const o = this.out; if (o.length < 3) return false;
    const a = o[0], b = o[o.length - 1];
    let len = 0; for (let i = 1; i < o.length; i++) len += Math.hypot(o[i].x - o[i - 1].x, o[i].y - o[i - 1].y);
    if (Math.hypot(b.x - a.x, b.y - a.y) < len*.18 && len*this.zoom > 80){
      // closed loop → ellipse fitted to the bounds
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const p of o){ x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
      const cx = (x0 + x1)/2, cy = (y0 + y1)/2, rx = (x1 - x0)/2, ry = (y1 - y0)/2, p = o.reduce((t, q) => t + q.p, 0)/o.length;
      const pts = []; for (let i = 0; i <= 120; i++){ const t = -Math.PI/2 + i/120*Math.PI*2; pts.push({x: cx + Math.cos(t)*rx, y: cy + Math.sin(t)*ry, p}); }
      this.out = pts; this.shape = 'ellipse';
    } else { this.straight = true; this.shape = 'line'; o.length = 1; o.push(b); }
    this.renderFinal(false);
    return this.shape;
  }
}
function chaikin(pts){
  if (pts.length < 3) return pts;
  const out = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++){
    const a = pts[i], b = pts[i + 1];
    out.push({x: a.x*.75 + b.x*.25, y: a.y*.75 + b.y*.25, p: a.p*.75 + b.p*.25}, {x: a.x*.25 + b.x*.75, y: a.y*.25 + b.y*.75, p: a.p*.25 + b.p*.75});
  }
  out.push(pts[pts.length - 1]);
  return out;
}

// ---------------------------------------------------------------- effect lines
// a tapered line drawn as a filled sliver
export function sliver(g, x0, y0, x1, y1, w, taperA = .5, taperB = .5){
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 1) return;
  const nx = -dy/L, ny = dx/L, N = Math.max(8, Math.min(60, L/8 | 0)), left = [], right = [];
  for (let i = 0; i <= N; i++){
    const t = i/N; let f = 1;
    if (taperA > 0) f = Math.min(f, ease(t/taperA)); if (taperB > 0) f = Math.min(f, ease((1 - t)/taperB));
    const hw = Math.max(.15, w*f/2), x = x0 + dx*t, y = y0 + dy*t;
    left.push([x + nx*hw, y + ny*hw]); right.push([x - nx*hw, y - ny*hw]);
  }
  g.beginPath(); g.moveTo(...left[0]); for (const p of left) g.lineTo(...p); for (let i = right.length - 1; i >= 0; i--) g.lineTo(...right[i]); g.closePath(); g.fill();
}

// focus (concentration) lines: from the page edge in toward an ellipse around the centre
export function focusLines(g, W, H, cx, cy, rx, ry, {count = 160, width = 6, jitter = .35, seed = 1, color = '#000'} = {}){
  const R = rng(seed), far = Math.hypot(W, H);
  g.fillStyle = color;
  for (let i = 0; i < count; i++){
    const a = (i + R()*.9)/count*Math.PI*2, ca = Math.cos(a), sa = Math.sin(a);
    const inner = 1 + R()*jitter*1.6;
    const x1 = cx + ca*rx*inner, y1 = cy + sa*ry*inner;
    const x0 = cx + ca*far, y0 = cy + sa*far;
    sliver(g, x0, y0, x1, y1, width*(.4 + R()*1.2), 0, .55 + R()*.3);
  }
}
// speed lines: parallel lines across a band, all in one direction
export function speedLines(g, x0, y0, x1, y1, band, {count = 50, width = 4, seed = 2, color = '#000'} = {}){
  const R = rng(seed), dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 4) return;
  const ux = dx/L, uy = dy/L, nx = -uy, ny = ux;
  g.fillStyle = color;
  for (let i = 0; i < count; i++){
    const off = (R()*2 - 1)*band, s = R()*L*.35, e = L - R()*L*.35;
    const ax = x0 + nx*off + ux*s, ay = y0 + ny*off + uy*s, bx = x0 + nx*off + ux*e, by = y0 + ny*off + uy*e;
    sliver(g, ax, ay, bx, by, width*(.3 + R()*1.1), .3, .45);
  }
}

// ---------------------------------------------------------------- fills
// flood fill a region bounded by lines in `refCanvas`; returns a mask canvas or null
export function floodMask(refCanvas, x, y, {tolerance = 60, grow = 2, gapClose = 0} = {}){
  const w = refCanvas.width, h = refCanvas.height;
  x |= 0; y |= 0; if (x < 0 || y < 0 || x >= w || y >= h) return null;
  const d = refCanvas.getContext('2d', {willReadFrequently: true}).getImageData(0, 0, w, h).data;
  // "ink" value per pixel: darkness × alpha over white paper
  const ink = new Uint8Array(w*h);
  for (let i = 0, j = 0; i < w*h; i++, j += 4){ const a = d[j + 3]/255, lum = d[j]*.3 + d[j + 1]*.59 + d[j + 2]*.11; ink[i] = (255 - (lum*a + 255*(1 - a))); }
  let wall = ink;
  if (gapClose > 0){ wall = dilate(ink.map(v => v > tolerance ? 1 : 0), w, h, gapClose); for (let i = 0; i < wall.length; i++) wall[i] = wall[i] ? 255 : ink[i]; }
  const seedV = ink[y*w + x], lim = Math.max(tolerance, seedV + 20);
  let seed = y*w + x;
  if (wall[seed] > lim){
    // the tap landed inside a closed gap: start from the nearest open pixel
    let best = -1, bd = 1e9; const R = gapClose + 3;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++){ const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const j = yy*w + xx; if (wall[j] <= lim && dx*dx + dy*dy < bd){ bd = dx*dx + dy*dy; best = j; } }
    if (best < 0) return null; seed = best;
  }
  const m = new Uint8Array(w*h), stack = [seed];
  while (stack.length){
    const i = stack.pop(); if (m[i] || wall[i] > lim) continue;
    let l = i, r = i; const row = (i/w | 0)*w;
    while (l > row && !m[l - 1] && wall[l - 1] <= lim) l--;
    while (r < row + w - 1 && !m[r + 1] && wall[r + 1] <= lim) r++;
    for (let k = l; k <= r; k++){ m[k] = 1; if (k - w >= 0 && !m[k - w] && wall[k - w] <= lim) stack.push(k - w); if (k + w < w*h && !m[k + w] && wall[k + w] <= lim) stack.push(k + w); }
  }
  const grown = grow > 0 ? dilate(m, w, h, grow + gapClose) : m;
  const c = makeCanvas(w, h), g = c.getContext('2d'), img = g.createImageData(w, h);
  let any = false;
  for (let i = 0; i < w*h; i++) if (grown[i]){ img.data[i*4 + 3] = 255; any = true; }
  if (!any) return null;
  g.putImageData(img, 0, 0);
  return c;
}
export function dilate(m, w, h, r){
  let a = m;
  for (let k = 0; k < r; k++){
    const b = new Uint8Array(w*h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
      const i = y*w + x;
      if (a[i] || (x > 0 && a[i - 1]) || (x < w - 1 && a[i + 1]) || (y > 0 && a[i - w]) || (y < h - 1 && a[i + w])) b[i] = 1;
    }
    a = b;
  }
  return a;
}
