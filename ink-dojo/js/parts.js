// Ink Dojo — Parts: the artist's own eyes, noses, mouths, hands… sliced from art sheets and kept
// by style (parts/manifest.json, made by tools/slice_parts.py). A part placed on a page lives on its
// own layer and stays editable: move, scale, rotate, flip, crop, erase and restore, mesh warp,
// liquify, perspective, expand, line color, clean-up and line weight. It can be a Reference
// (blue, faded, left out of exports) or Permanent (real ink).
import {makeCanvas} from './engine.js';

export const PART_CATS = [
  ['eyes', 'Eyes', '👁️'], ['brows', 'Brows', '〰️'], ['noses', 'Noses', '👃'], ['mouths', 'Mouths', '👄'], ['ears', 'Ears', '👂'],
  ['heads', 'Heads', '🙂'], ['hair', 'Hair', '💇'], ['expressions', 'Expressions', '😮'], ['hands', 'Hands', '✋'], ['arms', 'Arms', '💪'], ['sleeves', 'Sleeves', '👘'],
  ['legs', 'Legs', '🦵'], ['feet', 'Feet', '🦶'], ['shirts', 'Shirts', '👔'], ['jackets', 'Jackets', '🧥'], ['pants', 'Pants', '👖'], ['skirts', 'Skirts', '🩳'], ['dresses', 'Dresses', '👗'], ['shoes', 'Shoes', '👟'], ['headwear', 'Headwear', '🧢'], ['chests', 'Chests', '🎽'], ['abdomens', 'Abdomens', '🩱'], ['torsos', 'Bodies', '👕'], ['poses', 'Poses', '🧍'], ['clothes', 'Clothes', '👘'], ['accessories', 'Extras', '🎀'], ['effects', 'Effects', '💥'],
];
export const catName = id => (PART_CATS.find(c => c[0] === id) || [id, id.replace(/^./, c => c.toUpperCase()), '🧩']);
export const REF_BLUE = '#3d8bf2';
export const MESH_N = 12;

// ---------------------------------------------------------------- library
let manifest = null;
export async function loadParts(){
  if (manifest) return manifest;
  try { const r = await fetch('parts/manifest.json'); manifest = r.ok ? await r.json() : {styles: []}; }
  catch(e){ manifest = {styles: []}; }
  for (const s of manifest.styles) for (const [cat, list] of Object.entries(s.cats)) for (const it of list){ it.style = s.id; it.cat = cat; it.src = 'parts/' + it.file; it.thumbSrc = 'parts/' + it.thumb; }
  return manifest;
}
export const partsLoaded = () => manifest;
export function partList(style, cat){
  const s = manifest?.styles.find(x => x.id === style); if (!s) return [];
  return cat ? (s.cats[cat] || []) : Object.values(s.cats).flat();
}
export function findPart(style, cat, id){ return partList(style, cat).find(p => p.id === id); }

const imgCache = new Map();
export function loadImage(src){
  if (!imgCache.has(src)) imgCache.set(src, new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Could not load ' + src)); i.src = src; }));
  return imgCache.get(src);
}

// ---------------------------------------------------------------- part state
// local space = the source picture's pixels (0..sw, 0..sh); "expand" adds pad pixels on every side.
export function newPart(item, img, x, y, scale, mode = 'ref'){
  const sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height;
  return {
    src: item.src, style: item.style || 'mine', cat: item.cat || 'misc', pid: item.id || 'image', label: item.label || item.id || 'Part',
    sw, sh, pad: 0, crop: null, x, y, scale, rot: 0, flipX: false, flipY: false, skew: 0,
    mesh: null, mask: null, tint: null, clean: 0, weight: 0, glow: true, noBg: false, lines: false, mode, v: 1,
  };
}
export const clonePart = P => JSON.parse(JSON.stringify(P));
const box = P => ({x0: -P.pad, y0: -P.pad, x1: P.sw + P.pad, y1: P.sh + P.pad});
export const cropOf = P => P.crop || {x: -P.pad, y: -P.pad, w: P.sw + 2*P.pad, h: P.sh + 2*P.pad};

// base mesh node positions (source space)
export function baseNode(P, i, j){ const b = box(P); return [b.x0 + (b.x1 - b.x0)*i/MESH_N, b.y0 + (b.y1 - b.y0)*j/MESH_N]; }
export function ensureMesh(P){
  if (P.mesh) return P.mesh;
  const m = []; for (let j = 0; j <= MESH_N; j++) for (let i = 0; i <= MESH_N; i++) m.push(baseNode(P, i, j));
  return P.mesh = m;
}
const meshIsIdentity = P => !P.mesh || P.mesh.every((p, k) => { const b = baseNode(P, k % (MESH_N + 1), Math.floor(k/(MESH_N + 1))); return Math.abs(p[0] - b[0]) < .01 && Math.abs(p[1] - b[1]) < .01; });

// warped position of a source point (bilinear inside the mesh cell)
export function warpPoint(P, x, y){
  if (!P.mesh) return [x, y];
  const b = box(P), N = MESH_N;
  const fx = (x - b.x0)/(b.x1 - b.x0)*N, fy = (y - b.y0)/(b.y1 - b.y0)*N;
  const i = Math.max(0, Math.min(N - 1, Math.floor(fx))), j = Math.max(0, Math.min(N - 1, Math.floor(fy)));
  const u = fx - i, v = fy - j, M = P.mesh, k = j*(N + 1) + i;
  const a = M[k], c = M[k + 1], d = M[k + N + 1], e = M[k + N + 2];
  return [(1 - v)*((1 - u)*a[0] + u*c[0]) + v*((1 - u)*d[0] + u*e[0]), (1 - v)*((1 - u)*a[1] + u*c[1]) + v*((1 - u)*d[1] + u*e[1])];
}

// centre of the visible part (pivot for rotate/scale)
export function pivot(P){ const c = cropOf(P); return [c.x + c.w/2, c.y + c.h/2]; }
// local (warped) → page
export function matrixOf(P){
  const [cx, cy] = pivot(P);
  return new DOMMatrix().translate(P.x, P.y).rotate(P.rot).skewX(P.skew).scale(P.scale*(P.flipX ? -1 : 1), P.scale*(P.flipY ? -1 : 1)).translate(-cx, -cy);
}
export function toPage(P, x, y){ const w = warpPoint(P, x, y), p = matrixOf(P).transformPoint(new DOMPoint(w[0], w[1])); return [p.x, p.y]; }
export function pageToWarped(P, x, y){ const p = matrixOf(P).inverse().transformPoint(new DOMPoint(x, y)); return [p.x, p.y]; }

// page point → source point (undoes the mesh by finding the triangle it falls in)
export function pageToSource(P, x, y){
  const q = pageToWarped(P, x, y);
  if (!P.mesh) return q;
  const N = MESH_N, M = P.mesh;
  let best = null, bestD = 1e18;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){
    const k = j*(N + 1) + i, A = [k, k + 1, k + N + 2], B = [k, k + N + 2, k + N + 1];
    for (const tri of [A, B]){
      const [p0, p1, p2] = tri.map(t => M[t]);
      const d = (p1[1] - p2[1])*(p0[0] - p2[0]) + (p2[0] - p1[0])*(p0[1] - p2[1]); if (Math.abs(d) < 1e-9) continue;
      const l0 = ((p1[1] - p2[1])*(q[0] - p2[0]) + (p2[0] - p1[0])*(q[1] - p2[1]))/d, l1 = ((p2[1] - p0[1])*(q[0] - p2[0]) + (p0[0] - p2[0])*(q[1] - p2[1]))/d, l2 = 1 - l0 - l1;
      const out = Math.max(0, -l0) + Math.max(0, -l1) + Math.max(0, -l2);
      if (out < bestD){
        bestD = out;
        const s = tri.map(t => baseNode(P, t % (N + 1), Math.floor(t/(N + 1))));
        best = [l0*s[0][0] + l1*s[1][0] + l2*s[2][0], l0*s[0][1] + l1*s[1][1] + l2*s[2][1]];
        if (out === 0) return best;
      }
    }
  }
  return best || q;
}

// the 4 corners of the visible (cropped) part on the page, and its rotate handle
export function corners(P){
  const c = cropOf(P);
  return [[c.x, c.y], [c.x + c.w, c.y], [c.x + c.w, c.y + c.h], [c.x, c.y + c.h]].map(([x, y]) => toPage(P, x, y));
}
export function outline(P, steps = 6){
  const c = cropOf(P), pts = [];
  const edge = (ax, ay, bx, by) => { for (let s = 0; s < steps; s++){ const t = s/steps; pts.push(toPage(P, ax + (bx - ax)*t, ay + (by - ay)*t)); } };
  edge(c.x, c.y, c.x + c.w, c.y); edge(c.x + c.w, c.y, c.x + c.w, c.y + c.h); edge(c.x + c.w, c.y + c.h, c.x, c.y + c.h); edge(c.x, c.y + c.h, c.x, c.y);
  return pts;
}
export function pageBounds(P){
  const pts = outline(P, 4); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of pts){ x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return {x: x0, y: y0, w: x1 - x0, h: y1 - y0};
}
export function hitInside(P, x, y){
  const s = pageToWarped(P, x, y), c = cropOf(P);
  if (!P.mesh) return s[0] >= c.x && s[0] <= c.x + c.w && s[1] >= c.y && s[1] <= c.y + c.h;
  const pts = outline(P, 8); let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++){ const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi)*(y - yi)/(yj - yi) + xi) inside = !inside; }
  return inside;
}

// ---------------------------------------------------------------- editing
export function setPad(P, pad, maskCanvas){
  pad = Math.max(0, Math.round(pad)); if (pad === P.pad) return maskCanvas;
  const old = P.pad, d = pad - old;
  const oldMesh = P.mesh ? P.mesh.map(p => p.slice()) : null, oldP = {...P, mesh: oldMesh};
  P.pad = pad;
  if (P.crop && !(P.crop.x === -old && P.crop.y === -old && P.crop.w === P.sw + 2*old && P.crop.h === P.sh + 2*old)){ /* keep the user's crop */ }
  else P.crop = null;
  if (oldMesh){ P.mesh = null; ensureMesh(P); P.mesh = P.mesh.map(([x, y]) => { const cx = Math.max(-old, Math.min(P.sw + old, x)), cy = Math.max(-old, Math.min(P.sh + old, y)); const w = warpPoint(oldP, cx, cy); return [w[0] + x - cx, w[1] + y - cy]; }); }
  if (maskCanvas){ const m = makeCanvas(P.sw + 2*pad, P.sh + 2*pad), g = m.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, m.width, m.height); g.globalCompositeOperation = 'copy'; g.drawImage(maskCanvas, d, d); g.globalCompositeOperation = 'destination-over'; g.fillRect(0, 0, m.width, m.height); return m; }
  return null;
}
// soft drag of the mesh near a point (warp) — dx, dy in warped space
export function meshDrag(P, sx, sy, dx, dy, radius){
  ensureMesh(P); const r2 = radius*radius;
  P.mesh.forEach((p, k) => { const b = baseNode(P, k % (MESH_N + 1), Math.floor(k/(MESH_N + 1))); const dd = (b[0] - sx)**2 + (b[1] - sy)**2; if (dd < r2*4){ const f = Math.exp(-dd/(r2*.6)); p[0] += dx*f; p[1] += dy*f; } });
}
// liquify push: nodes near a warped point move along the drag
export function liquify(P, wx, wy, dx, dy, radius, strength = .6){
  ensureMesh(P); const r2 = radius*radius;
  for (const p of P.mesh){ const dd = (p[0] - wx)**2 + (p[1] - wy)**2; if (dd < r2){ const f = (1 - dd/r2)**2*strength; p[0] += dx*f; p[1] += dy*f; } }
}
// pinch (-) / bloat (+)
export function bloat(P, wx, wy, radius, amount){
  ensureMesh(P); const r2 = radius*radius;
  for (const p of P.mesh){ const dx = p[0] - wx, dy = p[1] - wy, dd = dx*dx + dy*dy; if (dd < r2 && dd > 1e-6){ const f = (1 - dd/r2)**2*amount; p[0] += dx*f; p[1] += dy*f; } }
}
// corner pin: the 4 crop corners go to q[0..3] (warped space), everything between follows in perspective
export function cornerPin(P, q){
  const c = cropOf(P), src = [[c.x, c.y], [c.x + c.w, c.y], [c.x + c.w, c.y + c.h], [c.x, c.y + c.h]];
  const H = homography(src, q); if (!H) return;
  ensureMesh(P);
  P.mesh = P.mesh.map((_, k) => { const [x, y] = baseNode(P, k % (MESH_N + 1), Math.floor(k/(MESH_N + 1))); const w = H[6]*x + H[7]*y + 1; return [(H[0]*x + H[1]*y + H[2])/w, (H[3]*x + H[4]*y + H[5])/w]; });
}
export function pinCorners(P){ const c = cropOf(P); return [[c.x, c.y], [c.x + c.w, c.y], [c.x + c.w, c.y + c.h], [c.x, c.y + c.h]].map(([x, y]) => warpPoint(P, x, y)); }
function homography(s, d){
  const A = [], b = [];
  for (let i = 0; i < 4; i++){
    const [x, y] = s[i], [u, v] = d[i];
    A.push([x, y, 1, 0, 0, 0, -u*x, -u*y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v*x, -v*y]); b.push(v);
  }
  // gaussian elimination
  const n = 8;
  for (let i = 0; i < n; i++){
    let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
    if (Math.abs(A[m][i]) < 1e-12) return null;
    [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]];
    for (let r = 0; r < n; r++){ if (r === i) continue; const f = A[r][i]/A[i][i]; for (let c = i; c < n; c++) A[r][c] -= f*A[i][c]; b[r] -= f*b[i]; }
  }
  return b.map((v, i) => v/A[i][i]);
}
export function resetWarp(P){ P.mesh = null; }

// ---------------------------------------------------------------- rendering
// texture: the source with expand, mask, crop and line effects applied (cached until they change)
const texCache = new WeakMap();
export function texture(P, img, maskCanvas){
  const key = [P.src, P.pad, JSON.stringify(P.crop), P.tint, P.clean, P.weight, P.glow, P.noBg, P.lines, P.mode, maskCanvas?._ver || 0, maskCanvas ? 1 : 0].join('|');
  const prev = texCache.get(P);
  if (prev && prev.key === key) return prev.c;
  const W = P.sw + 2*P.pad, H = P.sh + 2*P.pad, c = makeCanvas(W, H), g = c.getContext('2d');
  g.drawImage(img, P.pad, P.pad, P.sw, P.sh);
  if (maskCanvas){ g.globalCompositeOperation = 'destination-in'; g.drawImage(maskCanvas, 0, 0); g.globalCompositeOperation = 'source-over'; }
  if (P.crop){ const r = P.crop; g.save(); g.beginPath(); g.rect(0, 0, W, H); g.rect(r.x + P.pad, r.y + P.pad, r.w, r.h); g.clip('evenodd'); g.clearRect(0, 0, W, H); g.restore(); }
  if (P.weight){
    const s = Math.abs(P.weight), copy = makeCanvas(W, H), cg = copy.getContext('2d'); cg.drawImage(c, 0, 0);
    if (P.weight > 0){ for (let a = 0; a < 12; a++){ const t = a/12*Math.PI*2; g.drawImage(copy, Math.cos(t)*s, Math.sin(t)*s); } }
    else { for (let a = 0; a < 8; a++){ const t = a/8*Math.PI*2; g.globalCompositeOperation = 'destination-in'; g.drawImage(copy, Math.cos(t)*s, Math.sin(t)*s); } g.globalCompositeOperation = 'source-over'; }
  }
  if (P.noBg || P.lines){ const d = g.getImageData(0, 0, W, H); stripBackground(d, W, H, P.lines); g.putImageData(d, 0, 0); }
  const tint = P.mode === 'ref' ? REF_BLUE : P.tint;
  if (P.clean || !P.glow || tint){
    const d = g.getImageData(0, 0, W, H), a = d.data;
    const T = tint ? [parseInt(tint.slice(1, 3), 16), parseInt(tint.slice(3, 5), 16), parseInt(tint.slice(5, 7), 16)] : null;
    const th = P.clean*255, noGlow = !P.glow;
    for (let i = 0; i < a.length; i += 4){
      let al = a[i + 3]; if (!al) continue;
      const L = (a[i]*.3 + a[i + 1]*.59 + a[i + 2]*.11)/255;
      if (noGlow && L > .8 && al < 235){ a[i + 3] = 0; continue; }      // the soft white halo
      if (th && al < th){ a[i + 3] = 0; continue; }
      if (th) a[i + 3] = Math.min(255, al + (255 - al)*P.clean);
      if (T){ a[i] = T[0] + (255 - T[0])*L; a[i + 1] = T[1] + (255 - T[1])*L; a[i + 2] = T[2] + (255 - T[2])*L; }
    }
    g.putImageData(d, 0, 0);
  }
  texCache.set(P, {key, c});
  return c;
}

// Background off: clear everything outside the drawing's dark outline (reached from the edge without
// crossing ink, gaps up to ~12px bridged), so leftover white or grey around it goes; the fill inside stays.
// Lines only: also drop the white fill and paper tone, keeping just the ink (alpha follows how dark it is).
export function stripBackground(d, W, H, linesOnly){
  const a = d.data, N = W*H, lum = new Float32Array(N), ink = new Uint8Array(N);
  for (let i = 0, j = 0; i < N; i++, j += 4){ lum[i] = (a[j]*.299 + a[j + 1]*.587 + a[j + 2]*.114); ink[i] = a[j + 3] > 128 && lum[i] < 95 ? 1 : 0; }
  if (linesOnly){
    for (let i = 0, j = 0; i < N; i++, j += 4){ const k = Math.min(1, Math.max(0, (205 - lum[i])/150)); a[j + 3] = Math.round(a[j + 3]*k); }
    return;
  }
  const R = 6, wall = dilate(ink, W, H, R), out = new Uint8Array(N), q = new Int32Array(N); let qh = 0, qt = 0;
  const push = i => { if (!wall[i] && !out[i]){ out[i] = 1; q[qt++] = i; } };
  for (let x = 0; x < W; x++){ push(x); push((H - 1)*W + x); }
  for (let y = 0; y < H; y++){ push(y*W); push(y*W + W - 1); }
  while (qh < qt){ const i = q[qh++], x = i % W; if (x > 0) push(i - 1); if (x < W - 1) push(i + 1); if (i >= W) push(i - W); if (i < N - W) push(i + W); }
  const band = dilate(out, W, H, R + 1);
  for (let i = 0, j = 0; i < N; i++, j += 4){
    if (out[i]) a[j + 3] = 0;
    else if (band[i] && !ink[i]) a[j + 3] = Math.min(a[j + 3], Math.round(Math.min(1, Math.max(0, (175 - lum[i])/120))*255));
  }
}
function dilate(m, W, H, r){ // square dilation done as two passes of running max
  const t = new Uint8Array(W*H), o = new Uint8Array(W*H);
  for (let y = 0; y < H; y++){ let last = -1e9; for (let x = 0; x < W; x++){ if (m[y*W + x]) last = x; if (x - last <= r) t[y*W + x] = 1; } last = 1e9; for (let x = W - 1; x >= 0; x--){ if (m[y*W + x]) last = x; if (last - x <= r) t[y*W + x] = 1; } }
  for (let x = 0; x < W; x++){ let last = -1e9; for (let y = 0; y < H; y++){ if (t[y*W + x]) last = y; if (y - last <= r) o[y*W + x] = 1; } last = 1e9; for (let y = H - 1; y >= 0; y--){ if (t[y*W + x]) last = y; if (last - y <= r) o[y*W + x] = 1; } }
  return o;
}

// draw the part onto a context in page space
export function drawPart(g, P, img, maskCanvas){
  const tex = texture(P, img, maskCanvas), M = matrixOf(P);
  g.save();
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if (meshIsIdentity(P)){
    g.setTransform(g.getTransform().multiply(M));
    g.drawImage(tex, -P.pad, -P.pad);
  } else {
    const N = MESH_N, Mh = P.mesh, base = g.getTransform().multiply(M);
    const page = Mh.map(p => p);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){
      const k = j*(N + 1) + i;
      for (const tri of [[k, k + 1, k + N + 2], [k, k + N + 2, k + N + 1]]){
        const s = tri.map(t => { const b = baseNode(P, t % (N + 1), Math.floor(t/(N + 1))); return [b[0] + P.pad, b[1] + P.pad]; });
        const d = tri.map(t => page[t]);
        drawTri(g, base, tex, s, d);
      }
    }
  }
  g.restore();
}
function drawTri(g, base, img, s, d){
  // expand the destination triangle a little so neighbours overlap (no hairline seams)
  const cx = (d[0][0] + d[1][0] + d[2][0])/3, cy = (d[0][1] + d[1][1] + d[2][1])/3;
  const dd = d.map(([x, y]) => { const vx = x - cx, vy = y - cy, l = Math.hypot(vx, vy) || 1; return [x + vx/l*.6, y + vy/l*.6]; });
  const [[x0, y0], [x1, y1], [x2, y2]] = s, [[u0, v0], [u1, v1], [u2, v2]] = d;
  const den = x0*(y2 - y1) - x1*y2 + x2*y1 + (x1 - x2)*y0; if (Math.abs(den) < 1e-9) return;
  const a = -(y0*(u2 - u1) - y1*u2 + y2*u1 + (y1 - y2)*u0)/den, b = (x0*(u2 - u1) - x1*u2 + x2*u1 + (x1 - x2)*u0)/den;
  const c = (x0*(y2*u1 - y1*u2) + y0*(x1*u2 - x2*u1) + (x2*y1 - x1*y2)*u0)/den;
  const dd_ = -(y0*(v2 - v1) - y1*v2 + y2*v1 + (y1 - y2)*v0)/den, e = (x0*(v2 - v1) - x1*v2 + x2*v1 + (x1 - x2)*v0)/den;
  const f = (x0*(y2*v1 - y1*v2) + y0*(x1*v2 - x2*v1) + (x2*y1 - x1*y2)*v0)/den;
  g.setTransform(base);
  g.beginPath(); g.moveTo(dd[0][0], dd[0][1]); g.lineTo(dd[1][0], dd[1][1]); g.lineTo(dd[2][0], dd[2][1]); g.closePath();
  g.save(); g.clip();
  g.setTransform(base.multiply(new DOMMatrix([a, dd_, b, e, c, f])));
  g.drawImage(img, 0, 0);
  g.restore();
}

// render a part layer: clears it and draws the part
export function renderPartLayer(layer, P, img, maskCanvas){
  const g = layer.canvas.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
  drawPart(g, P, img, maskCanvas);
  layer.dirty = true;
}

// masks: white = keep. Stored on the part as a PNG data URL.
export function newMask(P){ const m = makeCanvas(P.sw + 2*P.pad, P.sh + 2*P.pad), g = m.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, m.width, m.height); m._ver = 1; return m; }
export async function maskFromPart(P){
  if (!P.mask) return null;
  const i = await loadImage(P.mask), m = makeCanvas(P.sw + 2*P.pad, P.sh + 2*P.pad); m.getContext('2d').drawImage(i, 0, 0); m._ver = 1; return m;
}
export function paintMask(m, P, sx, sy, r, keep, hard = .6){
  const g = m.getContext('2d'), x = sx + P.pad, y = sy + P.pad;
  const grd = g.createRadialGradient(x, y, r*hard, x, y, r);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalCompositeOperation = keep ? 'source-over' : 'destination-out';
  g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, Math.PI*2); g.fill();
  g.globalCompositeOperation = 'source-over';
  m._ver = (m._ver || 0) + 1;
}

// ---------------------------------------------------------------- script pages: consistent parts per character
// Every character gets one look per style (the same eye and nose design on every page). Moods pick
// the matching expression from the same group (male rows / female rows) of the artist's sheet.
const MOOD_TAGS = {
  happy: ['happy', 'closed', 'calm', 'soft'], love: ['happy', 'soft', 'calm'], laugh: ['closed', 'happy'], sad: ['sad', 'worried'], cry: ['sad', 'worried'],
  angry: ['angry', 'fierce', 'serious'], mad: ['angry', 'fierce'], shocked: ['surprise', 'shock'], surprised: ['surprise', 'shock'], scared: ['surprise', 'worried'],
  worried: ['worried', 'sad'], nervous: ['worried'], embarrassed: ['worried', 'soft', 'side'], shy: ['side', 'soft', 'worried'], determined: ['determined', 'serious', 'fierce'],
  serious: ['serious', 'determined'], smug: ['smirk', 'side'], suspicious: ['side', 'smirk'], bored: ['bored', 'tired', 'sleepy'], tired: ['tired', 'sleepy', 'bored'],
  sleepy: ['sleepy', 'closed', 'tired'], calm: ['calm', 'neutral'], neutral: ['neutral', 'calm'],
};
const hash = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
export function castLook(style, name, gender){
  const pick = (cat, want) => {
    let L = partList(style, cat); if (!L.length) return null;
    const g = gender && L.some(p => p.tags?.includes(gender)) ? L.filter(p => p.tags.includes(gender)) : L;
    const neutral = g.filter(p => p.tags?.some(t => want.includes(t)));
    const pool = neutral.length ? neutral : g;
    return pool[hash(name + cat) % pool.length];
  };
  // heads: one design (a sheet row, front view in column 1); headFor() turns it with the same row
  const heads = partList(style, 'heads'), hg = gender && heads.some(p => p.tags?.includes(gender)) ? heads.filter(p => p.tags.includes(gender)) : heads;
  const fronts = hg.filter(p => p.col === 1), head = fronts.length ? fronts[hash(name + 'heads') % fronts.length] : null;
  return {style, gender, eyes: pick('eyes', ['neutral', 'calm']), noses: pick('noses', ['front']), mouths: pick('mouths', ['smile', 'neutral', 'calm']), brows: pick('brows', ['neutral', 'calm']),
    heads: head, hair: pick('hair', [])};
}
export function headFor(look, facing){
  const base = look.heads; if (!base) return null;
  const f = Math.abs(facing || 0), col = f > .3 ? 2 : 1;
  return partList(look.style, 'heads').find(p => p.row === base.row && p.col === col) || base;
}
export function moodPart(look, cat, mood, extra = []){
  const base = look[cat]; if (!base) return null;
  const want = [...(MOOD_TAGS[mood] || []), ...extra];
  if (!want.length) return base;
  let L = partList(look.style, cat);
  if (look.gender && L.some(p => p.tags?.includes(look.gender))) L = L.filter(p => p.tags.includes(look.gender));
  for (const t of want){ const m = L.filter(p => p.tags?.includes(t)); if (m.length) return m.includes(base) ? base : m[hash(base.id + mood) % m.length]; }
  return base;
}
export function noseFor(look, facing){
  const base = look.noses; if (!base) return null;
  const want = Math.abs(facing || 0) > .6 ? 'side' : Math.abs(facing || 0) > .25 ? 'three-quarter' : 'front';
  if (base.tags?.includes(want)) return base;
  // same row of the sheet (same design), the column for that angle
  const L = partList(look.style, 'noses');
  return L.find(p => p.row === base.row && p.tags?.includes(want)) || base;
}
