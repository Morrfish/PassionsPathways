// Turns processed images into clay meshes (3D), cutouts (2D) and clay shapes.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import * as IP from './imageproc.js';
import { FontLoader } from '../vendor/FontLoader.js';
import { TextGeometry } from '../vendor/TextGeometry.js';

// ---------- 3D clay text ----------
export const FONTS3D = { helvetiker_bold: 'Chunky', optimer_bold: 'Fancy' };
const fontCache = {};
export function loadFont(name) { return fontCache[name] || (fontCache[name] = new FontLoader().loadAsync(`fonts3d/${name in FONTS3D ? name : 'helvetiker_bold'}.typeface.json`)); }
export async function textGeometry(st) {
  const font = await loadFont(st.font3d || 'helvetiker_bold');
  const g = new TextGeometry(String(st.text || 'Hello').slice(0, 200) || ' ', {
    font, size: 0.5, depth: st.depth3d ?? 0.28, curveSegments: 10,
    bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.04, bevelOffset: 0, bevelSegments: 5,
  });
  g.computeBoundingBox();
  const b = g.boundingBox;
  g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
  g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}

export const DEFAULT_SETTINGS = {
  kind: 'clay', removeBg: true, tolerance: 34, trapped: false, keepLargest: true,
  colorMode: 'clay', colors: 10, smooth: 2, paletteEdits: {}, hue: 0, sat: 1, bright: 0,
  thickness: 0.55, roundness: 0.7, backDepth: 0.75, detail: 0.35,
  prints: 0.55, shine: 0.2, seams: true, outline: true, outlineColor: '#ffffff',
  shape: 'ball', shapeColor: '#e4572e', lumpy: 0.5,
};

// ---------- procedural clay surface (fingerprints, dents, tool marks) ----------
let clayNormalTex = null;
export function clayNormalMap() {
  if (clayNormalTex) return clayNormalTex;
  const S = 512;
  const hgt = new Float32Array(S * S);
  const rand = IP.rng(99);
  // tileable value noise
  const noise = (cells, amp) => {
    const g = new Float32Array(cells * cells).map(() => rand());
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const fx = x / S * cells, fy = y / S * cells;
      const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const at = (a, b) => g[((b % cells) * cells) + (a % cells)];
      const v = (at(x0, y0) * (1 - sx) + at(x0 + 1, y0) * sx) * (1 - sy) + (at(x0, y0 + 1) * (1 - sx) + at(x0 + 1, y0 + 1) * sx) * sy;
      hgt[y * S + x] += v * amp;
    }
  };
  noise(6, 1.0); noise(16, 0.45); noise(48, 0.18);
  // fingerprints + tool marks drawn on a canvas, wrapped for tiling
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  g.strokeStyle = 'rgba(255,255,255,0.55)';
  for (let f = 0; f < 9; f++) {
    const cx = rand() * S, cy = rand() * S, rot = rand() * Math.PI, sc = 0.6 + rand() * 0.6, rings = 7 + (rand() * 6 | 0);
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      g.save(); g.translate(cx + ox, cy + oy); g.rotate(rot); g.scale(1, sc);
      g.lineWidth = 1.4;
      for (let k = 1; k <= rings; k++) {
        const a0 = rand() * 0.8, a1 = Math.PI * (1.2 + rand() * 0.7);
        g.beginPath(); g.ellipse(0, 0, k * 3.4, k * 2.6, 0, a0, a1); g.stroke();
      }
      g.restore();
    }
  }
  g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,0.12)';
  for (let k = 0; k < 6; k++) {
    const x = rand() * S, y = rand() * S, a = rand() * Math.PI * 2, L = 20 + rand() * 60;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      g.beginPath(); g.moveTo(x + ox, y + oy);
      g.quadraticCurveTo(x + ox + Math.cos(a + 0.4) * L * 0.5, y + oy + Math.sin(a + 0.4) * L * 0.5, x + ox + Math.cos(a) * L, y + oy + Math.sin(a) * L); g.stroke();
    }
  }
  const fp = g.getImageData(0, 0, S, S).data;
  for (let i = 0; i < S * S; i++) hgt[i] += fp[i * 4] / 255 * 0.35;
  const img = g.createImageData(S, S);
  const k = 2.2;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const hl = hgt[y * S + ((x - 1 + S) % S)], hr = hgt[y * S + ((x + 1) % S)];
    const hu = hgt[((y - 1 + S) % S) * S + x], hd = hgt[((y + 1) % S) * S + x];
    let nx = (hl - hr) * k, ny = (hd - hu) * k, nz = 1;
    const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const p = (y * S + x) * 4;
    img.data[p] = (nx * 0.5 + 0.5) * 255; img.data[p + 1] = (ny * 0.5 + 0.5) * 255; img.data[p + 2] = (nz * 0.5 + 0.5) * 255; img.data[p + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  clayNormalTex = new THREE.CanvasTexture(c);
  clayNormalTex.wrapS = clayNormalTex.wrapT = THREE.RepeatWrapping;
  clayNormalTex.repeat.set(2.5, 2.5);
  clayNormalTex.colorSpace = THREE.NoColorSpace;
  return clayNormalTex;
}

export function clayMaterial(map, st, opts = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    map, color: opts.color || 0xffffff,
    roughness: 0.78 - st.shine * 0.45, metalness: 0,
    normalMap: clayNormalMap(), normalScale: new THREE.Vector2(st.prints * 0.9, st.prints * 0.9),
    sheen: 0.6, sheenRoughness: 0.55, sheenColor: new THREE.Color(0xfff2e6),
    clearcoat: st.shine * 0.5, clearcoatRoughness: 0.55,
    side: opts.side || THREE.FrontSide,
  });
  return m;
}

// ---------- 3D clay from a height field ----------
export function buildClayGeometry(prep, hfData, st) {
  const { w, h, mask } = prep;
  const { hf } = hfData;
  const maxDim = Math.max(w, h);
  const s = 2 / maxDim;
  const step = Math.max(1, maxDim / 140);
  const GW = Math.floor((w - 1) / step) + 1, GH = Math.floor((h - 1) / step) + 1;
  const px = gx => Math.min(w - 1, gx * step), py = gy => Math.min(h - 1, gy * step);
  const sampleH = (x, y) => {
    const x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1);
    const tx = x - x0, ty = y - y0;
    return (hf[y0 * w + x0] * (1 - tx) + hf[y0 * w + x1] * tx) * (1 - ty) + (hf[y1 * w + x0] * (1 - tx) + hf[y1 * w + x1] * tx) * ty;
  };
  const NV = GW * GH;
  const inside = new Uint8Array(NV);
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
    inside[gy * GW + gx] = mask[Math.round(py(gy)) * w + Math.round(px(gx))];
  }
  const cellOn = (gx, gy) => inside[gy * GW + gx] || inside[gy * GW + gx + 1] || inside[(gy + 1) * GW + gx] || inside[(gy + 1) * GW + gx + 1];
  const used = new Uint8Array(NV);
  for (let gy = 0; gy < GH - 1; gy++) for (let gx = 0; gx < GW - 1; gx++) if (cellOn(gx, gy)) {
    used[gy * GW + gx] = used[gy * GW + gx + 1] = used[(gy + 1) * GW + gx] = used[(gy + 1) * GW + gx + 1] = 1;
  }
  // 2D positions (smoothed at the boundary to remove the pixel staircase)
  const X = new Float32Array(NV), Y = new Float32Array(NV), Hh = new Float32Array(NV);
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
    const v = gy * GW + gx;
    X[v] = px(gx); Y[v] = py(gy);
    Hh[v] = inside[v] ? sampleH(X[v], Y[v]) : 0;
  }
  const nbrs = (v) => {
    const gx = v % GW, gy = (v / GW) | 0, out = [];
    if (gx > 0 && used[v - 1]) out.push(v - 1);
    if (gx < GW - 1 && used[v + 1]) out.push(v + 1);
    if (gy > 0 && used[v - GW]) out.push(v - GW);
    if (gy < GH - 1 && used[v + GW]) out.push(v + GW);
    return out;
  };
  for (let it = 0; it < 4; it++) {
    const nx = new Float32Array(X), ny = new Float32Array(Y);
    for (let v = 0; v < NV; v++) {
      if (!used[v]) continue;
      const nb = nbrs(v);
      const edge = !inside[v] || nb.some(q => !inside[q]);
      if (!edge || !nb.length) continue;
      let ax = 0, ay = 0; for (const q of nb) { ax += X[q]; ay += Y[q]; }
      const k = inside[v] ? 0.25 : 0.5;
      nx[v] = X[v] * (1 - k) + ax / nb.length * k; ny[v] = Y[v] * (1 - k) + ay / nb.length * k;
    }
    X.set(nx); Y.set(ny);
  }
  const fi = new Int32Array(NV).fill(-1), bi = new Int32Array(NV).fill(-1);
  const pos = [], uv = [];
  const zF = s * st.thickness, zB = s * st.thickness * st.backDepth;
  let count = 0;
  for (let v = 0; v < NV; v++) if (used[v]) {
    fi[v] = count++;
    pos.push((X[v] - w / 2) * s, (h - Y[v]) * s, Hh[v] * zF);
    uv.push((X[v] + 0.5) / w, 1 - (Y[v] + 0.5) / h);
  }
  for (let v = 0; v < NV; v++) if (used[v]) {
    if (!inside[v]) { bi[v] = fi[v]; continue; }
    bi[v] = count++;
    pos.push((X[v] - w / 2) * s, (h - Y[v]) * s, -Hh[v] * zB);
    uv.push((X[v] + 0.5) / w, 1 - (Y[v] + 0.5) / h);
  }
  const idx = [];
  const tri = (a, b, c) => {
    if (!inside[a] && !inside[b] && !inside[c]) return;
    idx.push(fi[a], fi[b], fi[c]);
    idx.push(bi[a], bi[c], bi[b]);
  };
  for (let gy = 0; gy < GH - 1; gy++) for (let gx = 0; gx < GW - 1; gx++) {
    if (!cellOn(gx, gy)) continue;
    const v00 = gy * GW + gx, v10 = v00 + 1, v01 = v00 + GW, v11 = v01 + 1;
    tri(v00, v01, v10); tri(v10, v01, v11);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return { geometry: geo, scale: s, width: w * s, height: h * s };
}

// ---------- clay shapes ----------
export const SHAPES = {
  ball: 'Ball', egg: 'Egg', pill: 'Pill', block: 'Block', cone: 'Cone', puck: 'Pancake', donut: 'Donut', snake: 'Coil', drop: 'Drop',
};
export function shapeGeometry(shape, lumpy = 0.5) {
  let g;
  switch (shape) {
    case 'egg': g = new THREE.SphereGeometry(0.6, 48, 32); g.scale(1, 1.3, 1); g.translate(0, 0.78, 0); break;
    case 'pill': g = new THREE.CapsuleGeometry(0.4, 0.9, 12, 32); g.translate(0, 0.85, 0); break;
    case 'block': g = new RoundedBoxGeometry(1.1, 1.1, 1.1, 6, 0.22); g.translate(0, 0.55, 0); break;
    case 'cone': g = new THREE.ConeGeometry(0.55, 1.4, 48, 12); g.translate(0, 0.7, 0); break;
    case 'puck': g = new THREE.CylinderGeometry(0.7, 0.75, 0.3, 48, 3); g.translate(0, 0.15, 0); break;
    case 'donut': g = new THREE.TorusGeometry(0.5, 0.22, 24, 48); g.rotateX(-Math.PI / 2); g.translate(0, 0.22, 0); break;
    case 'snake': {
      const pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push(new THREE.Vector3(Math.cos(t * 9) * 0.45 * (1 - t * 0.4), 0.15 + t * 1.1, Math.sin(t * 9) * 0.45 * (1 - t * 0.4))); }
      g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.14, 16, false); break;
    }
    case 'drop': {
      const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; const a = t * Math.PI; pts.push(new THREE.Vector2(Math.sin(a) * 0.55 * (1 - t * 0.55) + 0.001, (1 - Math.cos(a)) * 0.7)); }
      g = new THREE.LatheGeometry(pts, 48); break;
    }
    default: g = new THREE.SphereGeometry(0.6, 48, 32); g.translate(0, 0.6, 0);
  }
  // hand-made lumps
  if (lumpy > 0) {
    g.computeVertexNormals();
    const p = g.attributes.position, nrm = g.attributes.normal;
    const r = IP.rng(shape.length * 31);
    const blobs = Array.from({ length: 7 }, () => [r() * 2 - 1, r() * 2, r() * 2 - 1, (r() - 0.5) * 0.06 * lumpy]);
    // merge duplicate seam vertices by keying on position so lumps don't crack seams
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      let dsp = 0;
      for (const b of blobs) { const d2 = (x - b[0]) ** 2 + (y - b[1]) ** 2 + (z - b[2]) ** 2; dsp += b[3] * Math.exp(-d2 * 3); }
      p.setXYZ(i, x + nrm.getX(i) * dsp, y + nrm.getY(i) * dsp, z + nrm.getZ(i) * dsp);
    }
  }
  g.computeVertexNormals();
  g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}

function solidTexture(hex) {
  const c = document.createElement('canvas'); c.width = c.height = 4;
  const g = c.getContext('2d'); g.fillStyle = hex; g.fillRect(0, 0, 4, 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  c._data = g.getImageData(0, 0, 4, 4).data;
  return { tex: t, canvas: c };
}

// ---------- full pipeline ----------
// Given a raster source + settings + mask edits, produce everything needed.
export function process(src, st, edits) {
  const mask = IP.applyEdits(IP.autoMask(src, st), edits);
  const prep = IP.crop(src, mask);
  const cl = IP.clayify(prep, { colors: st.colors, smooth: st.smooth });
  return { mask, prep, cl };
}

export function canvasTexture(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Builds a renderable object. Returns {mesh, info} where info has width/height/colorAt
export function buildMesh(kind, proc, st) {
  if (kind === 'shape') {
    const geo = shapeGeometry(st.shape, st.lumpy);
    const { tex, canvas } = solidTexture(st.shapeColor);
    const mat = clayMaterial(tex, st);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = mesh.receiveShadow = true;
    const bb = geo.boundingBox;
    return { mesh, canvas, info: { width: bb.max.x - bb.min.x, height: bb.max.y - bb.min.y, depth: bb.max.z - bb.min.z, colorAt: () => IP.hexToRgb(st.shapeColor) } };
  }
  const { prep, cl } = proc;
  const flat = kind === 'flat';
  const canvas = IP.colorCanvas(prep, cl, st, flat);
  const tex = canvasTexture(canvas);
  const s = 2 / Math.max(prep.w, prep.h);
  const W = prep.w * s, H = prep.h * s;
  const colorAt = (x, y) => {
    const px = Math.max(0, Math.min(prep.w - 1, Math.round(x / s + prep.w / 2)));
    const py = Math.max(0, Math.min(prep.h - 1, Math.round(prep.h - y / s)));
    const d = canvas._data, p = (py * prep.w + px) * 4;
    return [d[p], d[p + 1], d[p + 2]];
  };
  let mesh;
  if (flat) {
    const geo = new THREE.PlaneGeometry(W, H);
    geo.translate(0, H / 2, 0);
    const mat = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85 - st.shine * 0.4, normalMap: clayNormalMap(), normalScale: new THREE.Vector2(st.prints * 0.4, st.prints * 0.4) });
    mesh = new THREE.Mesh(geo, mat);
    mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
    mesh.castShadow = true; mesh.receiveShadow = false;
    return { mesh, canvas, info: { width: W, height: H, depth: 0.01, colorAt, flat: true } };
  }
  const hfd = IP.heightField(prep, cl, st);
  const built = buildClayGeometry(prep, hfd, st);
  const mat = clayMaterial(tex, st);
  mesh = new THREE.Mesh(built.geometry, mat);
  mesh.castShadow = mesh.receiveShadow = true;
  const bb = built.geometry.boundingBox;
  return { mesh, canvas, info: { width: built.width, height: built.height, depth: bb.max.z - bb.min.z, colorAt } };
}

// Load a library record into a mesh (async because the source image must be decoded).
export async function buildFromRecord(rec) {
  const st = { ...DEFAULT_SETTINGS, ...rec.settings };
  if (rec.kind === 'text3d') {
    const geo = await textGeometry(st);
    const { tex } = solidTexture(st.shapeColor);
    const mesh = new THREE.Mesh(geo, clayMaterial(tex, st));
    mesh.castShadow = mesh.receiveShadow = true;
    const bb = geo.boundingBox;
    return { mesh, info: { width: bb.max.x - bb.min.x, height: bb.max.y - bb.min.y, depth: bb.max.z - bb.min.z, colorAt: () => IP.hexToRgb(st.shapeColor) } };
  }
  if (rec.kind === 'shape') return buildMesh('shape', null, st);
  const img = await IP.blobToImage(rec.srcBlob);
  const src = IP.rasterize(img, rec.srcSize || 512);
  const proc = process(src, st, rec.edits || null);
  return buildMesh(rec.kind, proc, st);
}

// Simple flat icon for objects made straight in the scene (clay text / quick shapes).
export function quickThumb(kind, st) {
  const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d');
  const col = st.shapeColor || '#ff7a1a';
  if (kind === 'text3d') {
    const t = String(st.text || '').split('\n')[0].slice(0, 12) || 'Aa';
    let fs = 90; g.font = `${fs}px Bangers, Impact, sans-serif`;
    while (g.measureText(t).width > 180 && fs > 20) { fs -= 6; g.font = `${fs}px Bangers, Impact, sans-serif`; }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = fs * 0.18; g.strokeStyle = '#1a0726'; g.strokeText(t, 100, 104); g.fillStyle = col; g.fillText(t, 100, 100);
  } else {
    const gr = g.createRadialGradient(80, 70, 10, 100, 100, 80); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.25, col); gr.addColorStop(1, '#000000');
    g.fillStyle = gr; g.beginPath(); g.ellipse(100, 104, 70, 66, 0, 0, Math.PI * 2); g.fill();
  }
  return c.toDataURL('image/png');
}
