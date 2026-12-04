// Turn any picture into a fuse-bead pattern using the bead colors we have.
import { BEADS } from './palette.js';

const usable = BEADS.filter(b => !b.clear);

function srgbToLin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
function toLab(r, g, b) {
  r = srgbToLin(r); g = srgbToLin(g); b = srgbToLin(b);
  let x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
  let y = (r * 0.2126 + g * 0.7152 + b * 0.0722);
  let z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  x = f(x); y = f(y); z = f(z);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
function hexLab(hex) { const n = parseInt(hex.slice(1), 16); return toLab((n >> 16) & 255, (n >> 8) & 255, n & 255); }
const beadLab = usable.map(b => hexLab(b.hex));
const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

function nearest(lab, allowed) {
  let best = -1, bd = Infinity;
  for (const k of allowed) { const d = d2(lab, beadLab[k]); if (d < bd) { bd = d; best = k; } }
  return best;
}

// Shrink in halving steps so detail averages nicely instead of aliasing.
function downscale(img, w, h) {
  let cw = img.naturalWidth || img.width, ch = img.naturalHeight || img.height;
  let src = img;
  while (cw / 2 > w * 1.5 && ch / 2 > h * 1.5) {
    cw = Math.round(cw / 2); ch = Math.round(ch / 2);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    x.drawImage(src, 0, 0, cw, ch); src = c;
  }
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high';
  x.drawImage(src, 0, 0, w, h);
  return x.getImageData(0, 0, w, h).data;
}

export function convertImage(img, opts) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const w = Math.max(4, Math.round(opts.width));
  const h = Math.max(4, Math.round(w * ih / iw));
  const data = downscale(img, w, h);
  const S = 4, sub = downscale(img, w * S, h * S); // finer samples for color voting
  const n = w * h;
  const labs = new Array(n), empty = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    let r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
    const a = data[i * 4 + 3];
    if (a < 110) { empty[i] = 1; continue; }
    if (opts.pop) { // a little more color, like bright bead art
      const m = (r + g + b) / 3;
      r = Math.max(0, Math.min(255, m + (r - m) * 1.3));
      g = Math.max(0, Math.min(255, m + (g - m) * 1.3));
      b = Math.max(0, Math.min(255, m + (b - m) * 1.3));
    }
    labs[i] = toLab(r, g, b);
  }

  // Background removal: flood in from the edges over colors close to the
  // most common edge color.
  if (opts.removeBg) {
    const edge = [];
    for (let x = 0; x < w; x++) { edge.push(x, (h - 1) * w + x); }
    for (let y = 0; y < h; y++) { edge.push(y * w, y * w + w - 1); }
    const solid = edge.filter(i => !empty[i]);
    if (solid.length) {
      // pick the edge color with the most similar neighbours
      let bg = null, bestCount = -1;
      for (let k = 0; k < solid.length; k += Math.max(1, Math.floor(solid.length / 60))) {
        const c = labs[solid[k]];
        let cnt = 0; for (const j of solid) if (d2(c, labs[j]) < 160) cnt++;
        if (cnt > bestCount) { bestCount = cnt; bg = c; }
      }
      if (bestCount > solid.length * 0.3) {
        const tol = 380; // squared Lab distance
        const q = solid.filter(i => d2(labs[i], bg) < tol);
        const seen = new Uint8Array(n);
        q.forEach(i => (seen[i] = 1));
        while (q.length) {
          const i = q.pop(); empty[i] = 1;
          const x = i % w, y = (i / w) | 0;
          for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
            if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
            const j = ny * w + nx;
            if (!seen[j] && !empty[j] && d2(labs[j], bg) < tol) { seen[j] = 1; q.push(j); }
          }
        }
      }
    }
  }

  // Each bead takes the color most of its patch is (a vote), so lines stay
  // crisp instead of blending into in-between colors.
  const pop = c => { if (!opts.pop) return c; const m = (c[0] + c[1] + c[2]) / 3; return c.map(v => Math.max(0, Math.min(255, m + (v - m) * 1.3))); };
  const subs = new Array(n);
  const bgLab = opts.removeBg ? findBgLab() : null;
  for (let i = 0; i < n; i++) {
    if (empty[i]) continue;
    const cx = i % w, cy = (i / w) | 0, list = [];
    for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
      const k = ((cy * S + sy) * w * S + cx * S + sx) * 4;
      if (sub[k + 3] < 110) continue;
      const lab = toLab(...pop([sub[k], sub[k + 1], sub[k + 2]]));
      if (bgLab && d2(lab, bgLab) < 380) continue;
      list.push(lab);
    }
    subs[i] = list.length ? list : [labs[i]];
  }
  function findBgLab() {
    const solid = [];
    for (let x = 0; x < w; x++) solid.push(x, (h - 1) * w + x);
    for (let y = 0; y < h; y++) solid.push(y * w, y * w + w - 1);
    const ok = solid.filter(i => labs[i]);
    let bg = null, best = -1;
    for (const i of ok) { let c = 0; for (const j of ok) if (d2(labs[i], labs[j]) < 160) c++; if (c > best) { best = c; bg = labs[i]; } }
    return best > ok.length * 0.3 ? bg : null;
  }
  const vote = (i, allowed) => {
    const tally = new Map();
    for (const lab of subs[i]) { const k = nearest(lab, allowed); tally.set(k, (tally.get(k) || 0) + 1); }
    let best = -1, bc = -1;
    for (const [k, c] of tally) if (c > bc) { bc = c; best = k; }
    return best;
  };

  // Map to beads, then drop the least-used colors until we fit.
  let allowed = usable.map((_, k) => k);
  const idx = new Int16Array(n).fill(-1);
  for (let i = 0; i < n; i++) if (!empty[i]) idx[i] = vote(i, allowed);
  const maxC = Math.max(1, opts.colors);
  for (;;) {
    const count = new Map();
    for (let i = 0; i < n; i++) if (idx[i] >= 0) count.set(idx[i], (count.get(idx[i]) || 0) + 1);
    if (count.size <= maxC) break;
    let drop = -1, low = Infinity;
    for (const [k, c] of count) if (c < low) { low = c; drop = k; }
    const keep = [...count.keys()].filter(k => k !== drop);
    for (let i = 0; i < n; i++) if (idx[i] === drop) idx[i] = vote(i, keep);
  }

  // Tidy up lone stray beads that differ from all four neighbours.
  for (let pass = 0; pass < 1; pass++) {
    const copy = idx.slice();
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x; if (copy[i] < 0) continue;
      const nb = [copy[i - 1], copy[i + 1], copy[i - w], copy[i + w]];
      if (nb.every(v => v !== copy[i]) && nb.every(v => v === nb[0]) && nb[0] >= 0) idx[i] = nb[0];
    }
  }

  let cells = Array.from(idx, k => (k >= 0 ? usable[k].code : null));
  let W = w, H = h;
  if (opts.outline) {
    // grow the canvas by one bead all round so the outline fits
    W = w + 2; H = h + 2;
    const big = new Array(W * H).fill(null);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) big[(y + 1) * W + x + 1] = cells[y * w + x];
    const out = big.slice();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (big[i]) continue;
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (nx >= 0 && ny >= 0 && nx < W && ny < H && big[ny * W + nx]) { out[i] = 'H7'; break; }
      }
    }
    cells = out;
  }
  return trim({ w: W, h: H, cells });
}

// Cut away empty rows/columns around the picture.
export function trim(p) {
  let x0 = p.w, y0 = p.h, x1 = -1, y1 = -1;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.cells[y * p.w + x]) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 < 0) return p;
  const w = x1 - x0 + 1, h = y1 - y0 + 1, cells = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) cells.push(p.cells[y * p.w + x]);
  return { w, h, cells };
}
