// Image processing: background removal, clay colour simplification,
// colour textures and the "inflated" height field used to sculpt the clay.

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export async function blobToImage(blob) {
  if ('createImageBitmap' in window) {
    try { return await createImageBitmap(blob); } catch (e) { /* fall through */ }
  }
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(blob);
    const im = new Image();
    im.onload = () => { URL.revokeObjectURL(url); res(im); };
    im.onerror = rej;
    im.src = url;
  });
}

// Draw an image into a working-size raster (longest side = maxSize).
export function rasterize(img, maxSize = 512) {
  const iw = img.width, ih = img.height;
  const s = maxSize / Math.max(iw, ih);
  const w = Math.max(16, Math.round(iw * s)), h = Math.max(16, Math.round(ih * s));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, 0, 0, w, h);
  return { w, h, rgba: g.getImageData(0, 0, w, h).data };
}

export function srcToBlob(src) {
  const c = document.createElement('canvas');
  c.width = src.w; c.height = src.h;
  c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(src.rgba), src.w, src.h), 0, 0);
  return new Promise(r => c.toBlob(r, 'image/png'));
}

const cdist2 = (r1, g1, b1, r2, g2, b2) => {
  const dr = r1 - r2, dg = g1 - g2, db = b1 - b2;
  return 2 * dr * dr + 4 * dg * dg + 3 * db * db;
};

function kmeans(samples, k, iters, seed) {
  // samples: Float32Array of rgb triplets
  const n = samples.length / 3;
  k = Math.max(1, Math.min(k, n));
  const rand = rng(seed);
  const cent = [];
  let first = Math.floor(rand() * n);
  cent.push([samples[first * 3], samples[first * 3 + 1], samples[first * 3 + 2]]);
  const d = new Float32Array(n).fill(Infinity);
  while (cent.length < k) {
    const c = cent[cent.length - 1];
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const dd = cdist2(samples[i * 3], samples[i * 3 + 1], samples[i * 3 + 2], c[0], c[1], c[2]);
      if (dd < d[i]) d[i] = dd;
      sum += d[i];
    }
    if (sum <= 0) break;
    let r = rand() * sum, pick = n - 1;
    for (let i = 0; i < n; i++) { r -= d[i]; if (r <= 0) { pick = i; break; } }
    cent.push([samples[pick * 3], samples[pick * 3 + 1], samples[pick * 3 + 2]]);
  }
  const assign = new Uint8Array(n);
  for (let it = 0; it < iters; it++) {
    const acc = cent.map(() => [0, 0, 0, 0]);
    for (let i = 0; i < n; i++) {
      const r = samples[i * 3], g = samples[i * 3 + 1], b = samples[i * 3 + 2];
      let best = 0, bd = Infinity;
      for (let j = 0; j < cent.length; j++) {
        const dd = cdist2(r, g, b, cent[j][0], cent[j][1], cent[j][2]);
        if (dd < bd) { bd = dd; best = j; }
      }
      assign[i] = best;
      const a = acc[best]; a[0] += r; a[1] += g; a[2] += b; a[3]++;
    }
    for (let j = 0; j < cent.length; j++) {
      const a = acc[j];
      if (a[3]) cent[j] = [a[0] / a[3], a[1] / a[3], a[2] / a[3]];
    }
  }
  const counts = new Array(cent.length).fill(0);
  for (let i = 0; i < n; i++) counts[assign[i]]++;
  return { cent, counts };
}

// ---------- background removal ----------
export function autoMask(src, opt) {
  const { w, h, rgba } = src;
  const n = w * h;
  let mask = new Uint8Array(n);
  let transparent = 0;
  for (let i = 0; i < n; i++) if (rgba[i * 4 + 3] < 200) transparent++;

  if (transparent > n * 0.02) {
    for (let i = 0; i < n; i++) mask[i] = rgba[i * 4 + 3] >= 128 ? 1 : 0;
  } else if (!opt.removeBg) {
    mask.fill(1);
  } else {
    // Find the main background colours from the image border.
    const border = [];
    for (let x = 0; x < w; x++) { border.push(x, (h - 1) * w + x); }
    for (let y = 1; y < h - 1; y++) { border.push(y * w, y * w + w - 1); }
    const bs = new Float32Array(border.length * 3);
    border.forEach((p, i) => { bs[i * 3] = rgba[p * 4]; bs[i * 3 + 1] = rgba[p * 4 + 1]; bs[i * 3 + 2] = rgba[p * 4 + 2]; });
    const km = kmeans(bs, 4, 8, 7);
    const bg = km.cent.filter((c, i) => km.counts[i] > border.length * 0.06);
    const tol = opt.tolerance, tol2 = tol * tol * 4.5;
    const isBg = (p) => {
      const r = rgba[p * 4], g = rgba[p * 4 + 1], b = rgba[p * 4 + 2];
      for (const c of bg) if (cdist2(r, g, b, c[0], c[1], c[2]) < tol2) return true;
      return false;
    };
    const seen = new Uint8Array(n);
    const q = new Int32Array(n);
    let qh = 0, qt = 0;
    for (const p of border) if (!seen[p] && isBg(p)) { seen[p] = 1; q[qt++] = p; }
    while (qh < qt) {
      const p = q[qh++];
      const x = p % w, y = (p / w) | 0;
      const nb = [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1];
      for (const m of nb) if (m >= 0 && !seen[m] && isBg(m)) { seen[m] = 1; q[qt++] = m; }
    }
    for (let i = 0; i < n; i++) mask[i] = seen[i] ? 0 : 1;
    if (opt.trapped) for (let i = 0; i < n; i++) if (mask[i] && isBg(i)) mask[i] = 0;
  }
  // tidy: open (remove specks), fill tiny holes, keep main pieces
  mask = dilate(erode(mask, w, h), w, h);
  fillSmallHoles(mask, w, h, Math.max(12, n * 0.0015));
  if (opt.keepLargest) keepMain(mask, w, h);
  return mask;
}

function erode(m, w, h) {
  const o = new Uint8Array(m.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = y * w + x;
    o[p] = m[p] && (x > 0 ? m[p - 1] : 0) && (x < w - 1 ? m[p + 1] : 0) && (y > 0 ? m[p - w] : 0) && (y < h - 1 ? m[p + w] : 0) ? 1 : 0;
  }
  return o;
}
export function dilate(m, w, h) {
  const o = new Uint8Array(m.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = y * w + x;
    o[p] = m[p] || (x > 0 && m[p - 1]) || (x < w - 1 && m[p + 1]) || (y > 0 && m[p - w]) || (y < h - 1 && m[p + w]) ? 1 : 0;
  }
  return o;
}

function components(m, w, h, val) {
  const lab = new Int32Array(m.length).fill(-1);
  const sizes = [], touches = [];
  const q = new Int32Array(m.length);
  for (let s = 0; s < m.length; s++) {
    if (m[s] !== val || lab[s] >= 0) continue;
    const id = sizes.length;
    let qh = 0, qt = 0, size = 0, edge = false;
    q[qt++] = s; lab[s] = id;
    while (qh < qt) {
      const p = q[qh++]; size++;
      const x = p % w, y = (p / w) | 0;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) edge = true;
      const nb = [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1];
      for (const r of nb) if (r >= 0 && m[r] === val && lab[r] < 0) { lab[r] = id; q[qt++] = r; }
    }
    sizes.push(size); touches.push(edge);
  }
  return { lab, sizes, touches };
}
function keepMain(m, w, h) {
  const { lab, sizes } = components(m, w, h, 1);
  if (!sizes.length) return;
  const big = Math.max(...sizes);
  for (let i = 0; i < m.length; i++) if (m[i] && sizes[lab[i]] < big * 0.05) m[i] = 0;
}
function fillSmallHoles(m, w, h, maxSize) {
  const { lab, sizes, touches } = components(m, w, h, 0);
  for (let i = 0; i < m.length; i++) if (!m[i] && !touches[lab[i]] && sizes[lab[i]] < maxSize) m[i] = 1;
}

export function applyEdits(mask, edits) {
  if (!edits) return mask;
  const o = new Uint8Array(mask);
  for (let i = 0; i < o.length; i++) { if (edits[i] > 0) o[i] = 1; else if (edits[i] < 0) o[i] = 0; }
  return o;
}

// Crop to the subject with padding.
export function crop(src, mask, pad = 14) {
  const { w, h } = src;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mask[y * w + x]) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 < 0) { x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1; }
  x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
  const rgba = new Uint8ClampedArray(cw * ch * 4), m = new Uint8Array(cw * ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const sx = x + x0, sy = y + y0;
    if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
    const sp = sy * w + sx, dp = y * cw + x;
    m[dp] = mask[sp];
    rgba[dp * 4] = src.rgba[sp * 4]; rgba[dp * 4 + 1] = src.rgba[sp * 4 + 1];
    rgba[dp * 4 + 2] = src.rgba[sp * 4 + 2]; rgba[dp * 4 + 3] = 255;
  }
  return { w: cw, h: ch, rgba, mask: m, ox: x0, oy: y0 };
}

// Masked box blur of colour (separable).
function blurColors(prep, r) {
  const { w, h, rgba, mask } = prep;
  const out = new Float32Array(w * h * 3);
  for (let i = 0; i < w * h; i++) { out[i * 3] = rgba[i * 4]; out[i * 3 + 1] = rgba[i * 4 + 1]; out[i * 3 + 2] = rgba[i * 4 + 2]; }
  if (r <= 0) return out;
  const tmp = new Float32Array(w * h * 3);
  const pass = (srcA, dstA, horiz) => {
    for (let a = 0; a < (horiz ? h : w); a++) {
      for (let b = 0; b < (horiz ? w : h); b++) {
        const p = horiz ? a * w + b : b * w + a;
        if (!mask[p]) { dstA[p * 3] = srcA[p * 3]; dstA[p * 3 + 1] = srcA[p * 3 + 1]; dstA[p * 3 + 2] = srcA[p * 3 + 2]; continue; }
        let sr = 0, sg = 0, sb = 0, c = 0;
        for (let k = -r; k <= r; k++) {
          const bb = b + k;
          if (bb < 0 || bb >= (horiz ? w : h)) continue;
          const q = horiz ? a * w + bb : bb * w + a;
          if (!mask[q]) continue;
          sr += srcA[q * 3]; sg += srcA[q * 3 + 1]; sb += srcA[q * 3 + 2]; c++;
        }
        dstA[p * 3] = sr / c; dstA[p * 3 + 1] = sg / c; dstA[p * 3 + 2] = sb / c;
      }
    }
  };
  pass(out, tmp, true); pass(tmp, out, false);
  return out;
}

// Reduce to a small set of flat "clay" colours.
export function clayify(prep, { colors, smooth }) {
  const { w, h, mask } = prep;
  const n = w * h;
  const col = blurColors(prep, smooth);
  let inside = 0;
  for (let i = 0; i < n; i++) if (mask[i]) inside++;
  const stride = Math.max(1, Math.floor(inside / 6000));
  const samp = [];
  let k = 0;
  for (let i = 0; i < n; i++) if (mask[i]) { if (k++ % stride === 0) samp.push(col[i * 3], col[i * 3 + 1], col[i * 3 + 2]); }
  if (!samp.length) samp.push(128, 128, 128);
  const km = kmeans(new Float32Array(samp), colors, 12, 1234);
  let pal = km.cent;
  let index = new Uint8Array(n).fill(255);
  for (let i = 0; i < n; i++) {
    if (!mask[i]) continue;
    let best = 0, bd = Infinity;
    for (let j = 0; j < pal.length; j++) {
      const d = cdist2(col[i * 3], col[i * 3 + 1], col[i * 3 + 2], pal[j][0], pal[j][1], pal[j][2]);
      if (d < bd) { bd = d; best = j; }
    }
    index[i] = best;
  }
  // majority filter to remove speckles
  for (let pass = 0; pass < 1 + (smooth > 2 ? 1 : 0); pass++) {
    const o = new Uint8Array(index);
    const cnt = new Uint16Array(pal.length);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      if (index[p] === 255) continue;
      cnt.fill(0);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const v = index[p + dy * w + dx]; if (v !== 255) cnt[v]++; }
      let best = index[p], bc = cnt[best];
      for (let j = 0; j < pal.length; j++) if (cnt[j] > bc + 1) { bc = cnt[j]; best = j; }
      o[p] = best;
    }
    index = o;
  }
  // sort palette by usage
  const counts = new Array(pal.length).fill(0);
  for (let i = 0; i < n; i++) if (index[i] !== 255) counts[index[i]]++;
  const order = pal.map((_, i) => i).filter(i => counts[i] > 0).sort((a, b) => counts[b] - counts[a]);
  const remap = new Uint8Array(256).fill(255);
  order.forEach((o, i) => { remap[o] = i; });
  for (let i = 0; i < n; i++) index[i] = remap[index[i]];
  pal = order.map(o => pal[o].map(v => Math.round(v)));
  return { palette: pal, index };
}

// ---------- colour helpers ----------
export function hexToRgb(hex) {
  const v = parseInt(hex.replace('#', ''), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}
export function rgbToHex([r, g, b]) {
  return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}
function rgb2hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let hh = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    hh /= 6;
  }
  return [hh, s, l];
}
function hsl2rgb(hh, s, l) {
  if (s === 0) return [l * 255, l * 255, l * 255];
  const f = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  return [f(p, q, hh + 1 / 3) * 255, f(p, q, hh) * 255, f(p, q, hh - 1 / 3) * 255];
}
export function adjustColor([r, g, b], hue, sat, bright) {
  if (!hue && sat === 1 && !bright) return [r, g, b];
  let [hh, s, l] = rgb2hsl(r, g, b);
  hh = (hh + hue / 360 + 1) % 1;
  s = Math.min(1, s * sat);
  l = Math.max(0, Math.min(1, l + bright));
  return hsl2rgb(hh, s, l);
}

export function finalPalette(cl, st) {
  return cl.palette.map((c, i) => {
    const base = st.paletteEdits && st.paletteEdits[i] ? hexToRgb(st.paletteEdits[i]) : c;
    return adjustColor(base, st.hue || 0, st.sat ?? 1, st.bright || 0);
  });
}

// Colour texture. For 2D cutouts the outside is transparent (+ optional sticker outline).
export function colorCanvas(prep, cl, st, forFlat = false) {
  const { w, h, rgba, mask } = prep;
  const n = w * h;
  const out = new Uint8ClampedArray(n * 4);
  const pal = finalPalette(cl, st);
  const clayMode = st.colorMode !== 'photo';
  const known = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (!mask[i]) continue;
    let c;
    if (clayMode) {
      c = pal[cl.index[i]] || [200, 200, 200];
      if (st.seams) {
        const x = i % w, y = (i / w) | 0, me = cl.index[i];
        const diff = (x > 0 && cl.index[i - 1] !== me && cl.index[i - 1] !== 255) || (y > 0 && cl.index[i - w] !== me && cl.index[i - w] !== 255);
        if (diff) c = [c[0] * 0.8, c[1] * 0.8, c[2] * 0.8];
      }
    } else {
      c = adjustColor([rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]], st.hue || 0, st.sat ?? 1, st.bright || 0);
    }
    out[i * 4] = c[0]; out[i * 4 + 1] = c[1]; out[i * 4 + 2] = c[2]; out[i * 4 + 3] = 255;
    known[i] = 1;
  }
  let outlineMask = null;
  if (forFlat && st.outline) {
    const rad = Math.max(2, Math.round(Math.max(w, h) * 0.012));
    let m = mask;
    for (let k = 0; k < rad; k++) m = dilate(m, w, h);
    outlineMask = m;
    const oc = hexToRgb(st.outlineColor || '#ffffff');
    for (let i = 0; i < n; i++) if (m[i] && !mask[i]) {
      out[i * 4] = oc[0]; out[i * 4 + 1] = oc[1]; out[i * 4 + 2] = oc[2]; out[i * 4 + 3] = 255; known[i] = 1;
    }
  }
  // bleed edge colours outward so texture filtering never shows background
  for (let pass = 0; pass < 8; pass++) {
    const add = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = y * w + x;
      if (known[p]) continue;
      let r = 0, g = 0, b = 0, c = 0;
      const nb = [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1];
      for (const q of nb) if (q >= 0 && known[q]) { r += out[q * 4]; g += out[q * 4 + 1]; b += out[q * 4 + 2]; c++; }
      if (c) add.push(p, r / c, g / c, b / c);
    }
    for (let j = 0; j < add.length; j += 4) {
      const p = add[j];
      out[p * 4] = add[j + 1]; out[p * 4 + 1] = add[j + 2]; out[p * 4 + 2] = add[j + 3];
      out[p * 4 + 3] = forFlat ? 0 : 255; known[p] = 1;
    }
  }
  for (let i = 0; i < n; i++) if (!known[i]) out[i * 4 + 3] = forFlat ? 0 : 255;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d').putImageData(new ImageData(out, w, h), 0, 0);
  c._data = out;
  return c;
}

// ---------- height field ----------
function distanceTransform(mask, w, h) {
  const INF = 1e9, d = new Float32Array(w * h);
  for (let i = 0; i < d.length; i++) d[i] = mask[i] ? INF : 0;
  const D = Math.SQRT2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = y * w + x; if (!d[p]) continue;
    let v = d[p];
    if (x === 0 || y === 0 || x === w - 1 || y === h - 1) v = Math.min(v, 1);
    if (x > 0) v = Math.min(v, d[p - 1] + 1);
    if (y > 0) { v = Math.min(v, d[p - w] + 1); if (x > 0) v = Math.min(v, d[p - w - 1] + D); if (x < w - 1) v = Math.min(v, d[p - w + 1] + D); }
    d[p] = v;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const p = y * w + x; if (!d[p]) continue;
    let v = d[p];
    if (x < w - 1) v = Math.min(v, d[p + 1] + 1);
    if (y < h - 1) { v = Math.min(v, d[p + w] + 1); if (x < w - 1) v = Math.min(v, d[p + w + 1] + D); if (x > 0) v = Math.min(v, d[p + w - 1] + D); }
    d[p] = v;
  }
  // distance to the edge, measured from the pixel centre boundary (so edge pixels are ~0.5)
  for (let i = 0; i < d.length; i++) if (d[i]) d[i] -= 0.5;
  return d;
}

// For each pixel: radius of the largest inscribed disc that covers it (approx).
function localRadius(d, w, h) {
  const r = new Float32Array(d), reach = new Float32Array(d);
  const D = Math.SQRT2;
  const fw = [[-1, 0, 1], [-1, -1, D], [0, -1, 1], [1, -1, D]];
  const bw = [[1, 0, 1], [1, 1, D], [0, 1, 1], [-1, 1, D]];
  for (let it = 0; it < 2; it++) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = y * w + x; if (!d[p]) continue;
      for (const [dx, dy, c] of fw) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w) continue;
        const q = yy * w + xx; const re = reach[q] - c;
        if (r[q] > r[p] && re >= 0) { r[p] = r[q]; reach[p] = re; }
      }
    }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
      const p = y * w + x; if (!d[p]) continue;
      for (const [dx, dy, c] of bw) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy >= h || xx >= w) continue;
        const q = yy * w + xx; const re = reach[q] - c;
        if (r[q] > r[p] && re >= 0) { r[p] = r[q]; reach[p] = re; }
      }
    }
  }
  return r;
}

function boxBlur(src, w, h, r, mask) {
  const tmp = new Float32Array(src.length), out = new Float32Array(src.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0, c = 0;
    for (let k = -r; k <= r; k++) { const xx = x + k; if (xx < 0 || xx >= w) continue; s += src[y * w + xx]; c++; }
    tmp[y * w + x] = s / c;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0, c = 0;
    for (let k = -r; k <= r; k++) { const yy = y + k; if (yy < 0 || yy >= h) continue; s += tmp[yy * w + x]; c++; }
    out[y * w + x] = mask && !mask[y * w + x] ? 0 : s / c;
  }
  return out;
}

export function heightField(prep, cl, st) {
  const { w, h, mask, rgba } = prep;
  const n = w * h;
  const d = distanceTransform(mask, w, h);
  let maxD = 1;
  for (let i = 0; i < n; i++) if (d[i] > maxD) maxD = d[i];
  // local thickness, blurred so it changes gently (raw values leave diagonal ridges in the clay)
  let r = localRadius(d, w, h);
  const rb = Math.max(2, Math.round(maxD * 0.12));
  r = boxBlur(r, w, h, rb, mask); r = boxBlur(r, w, h, rb, mask); r = boxBlur(r, w, h, rb, mask);
  const e = Math.max(2, maxD * 0.14);
  const round = st.roundness;
  let hf = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    if (!mask[i]) continue;
    const di = d[i];
    const rr = Math.max(r[i], di);
    const circ = Math.sqrt(Math.max(0, di * (2 * rr - di)));
    const dd = Math.min(di, e);
    const flat = Math.sqrt(Math.max(0, dd * (2 * e - dd)));
    hf[i] = flat + (circ - flat) * round;
  }
  // sculpted surface detail from the picture's light/dark areas + seams between colours
  if (st.detail > 0) {
    const lum = new Float32Array(n);
    for (let i = 0; i < n; i++) lum[i] = mask[i] ? (0.3 * rgba[i * 4] + 0.59 * rgba[i * 4 + 1] + 0.11 * rgba[i * 4 + 2]) / 255 : 0;
    const fine = boxBlur(lum, w, h, 1, mask);
    const broad = boxBlur(lum, w, h, Math.max(3, Math.round(maxD * 0.25)), mask);
    const amt = st.detail * maxD * 0.12;
    for (let i = 0; i < n; i++) {
      if (!mask[i]) continue;
      const edgeFade = Math.min(1, d[i] / 4);
      let v = (fine[i] - broad[i]) * amt;
      if (cl && st.colorMode !== 'photo') {
        const x = i % w, me = cl.index[i];
        const seam = (x > 0 && cl.index[i - 1] !== me && cl.index[i - 1] !== 255) || (i >= w && cl.index[i - w] !== me && cl.index[i - w] !== 255);
        if (seam) v -= st.detail * maxD * 0.02;
      }
      hf[i] = Math.max(0, hf[i] + v * edgeFade);
    }
  }
  const sr = Math.max(1, Math.round(maxD * 0.03));
  for (let k = 0; k < 3; k++) hf = boxBlur(hf, w, h, sr, mask);
  return { hf, maxD };
}
