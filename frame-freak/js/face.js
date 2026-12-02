// Animated clay faces: lots of eye styles with real eyelids, eyebrows, and letter-sound mouths.
// PNG eyes and mouths from parts.js are supported too.
import * as THREE from 'three';
import { MOUTH_STYLES, drawMouth } from './mouths.js';
import { getDecoded, getDecodedSync } from './parts.js';

export const EYE_STYLES = {
  round: { label: 'Round', scl: [1, 1], pupil: 'round', ps: 0.5, hl: 1 },
  oval: { label: 'Tall oval', scl: [0.82, 1.3], pupil: 'round', ps: 0.5, hl: 1 },
  anime: { label: 'Anime sparkle', scl: [0.9, 1.25], iris: 0.85, pupil: 'round', ps: 0.38, hl: 2 },
  lashes: { label: 'Pretty lashes', scl: [1, 1.05], iris: 0.72, pupil: 'round', ps: 0.36, hl: 2, lashes: true },
  cat: { label: 'Cat', scl: [1, 0.85], iris: 0.95, irisDefault: '#9acd32', pupil: 'slit', ps: 0.85, hl: 1 },
  sleepy: { label: 'Sleepy', scl: [1, 1], pupil: 'round', ps: 0.45, hl: 1, lid: 0.5 },
  squint: { label: 'Happy squint', scl: [1, 1], pupil: 'round', ps: 0.45, hl: 1, lid: 0.42, lower: 0.38 },
  angry: { label: 'Angry', scl: [1, 0.9], pupil: 'round', ps: 0.5, hl: 1, lid: 0.38, tilt: -0.45 },
  sad: { label: 'Sad puppy', scl: [1, 1.05], iris: 0.78, pupil: 'round', ps: 0.45, hl: 2, lid: 0.28, tilt: 0.4 },
  scared: { label: 'Scared (tiny pupils)', scl: [1.15, 1.15], pupil: 'round', ps: 0.18, hl: 0 },
  sparkle: { label: 'Starry-eyed', scl: [1, 1.1], iris: 0.8, pupil: 'star', ps: 0.62, hl: 1 },
  heart: { label: 'Heart eyes', scl: [1, 1], pupil: 'heart', ps: 0.85, hl: 1, pupilDefault: '#e0245e' },
  dizzy: { label: 'Dizzy spirals', scl: [1, 1], pupil: 'spiral', ps: 0.88, hl: 0 },
  cyclops: { label: 'Cyclops (one big eye)', scl: [1, 1], iris: 0.72, pupil: 'round', ps: 0.34, hl: 1, single: true, size: 1.9 },
  stalks: { label: 'Eye stalks', scl: [1, 1], pupil: 'round', ps: 0.5, hl: 1, stalk: true },
  button: { label: 'Button beads', special: 'button' },
  dot: { label: 'Little dots', special: 'dot' },
  googly: { label: 'Googly', special: 'googly' },
  alien: { label: 'Alien', special: 'alien' },
  robot: { label: 'Robot screen', special: 'robot' },
  none: { label: 'No eyes' },
};
export const BROW_STYLES = { none: 'No eyebrows', thin: 'Thin', thick: 'Thick', bushy: 'Bushy', unibrow: 'Unibrow', villain: 'Villain (sharp)' };
export const MOODS = { happy: 'Happy', neutral: 'Calm', sad: 'Sad', angry: 'Grumpy', surprised: 'Surprised', worried: 'Worried', smug: 'Smug', silly: 'Silly', excited: 'Excited' };
export const LOOKS = { wander: 'Looks around', camera: 'Looks at the camera', ahead: 'Looks straight ahead' };
export const MOUTH_STYLE_LABELS = Object.fromEntries([...Object.entries(MOUTH_STYLES).map(([k, v]) => [k, v.label]), ['none', 'No mouth']]);
export const EYE_STYLE_LABELS = Object.fromEntries(Object.entries(EYE_STYLES).map(([k, v]) => [k, v.label]));

export function defaultFace(info) {
  const W = info.width, H = info.height;
  return {
    enabled: false, eyeStyle: 'round', mouthStyle: 'cartoon', mood: 'happy', browStyle: 'thick', patch: false,
    eyeX: 0, eyeY: H * 0.72, eyeSize: Math.min(0.13, W * 0.08), eyeSpacing: Math.min(0.42, W * 0.22),
    mouthX: 0, mouthY: H * 0.58, mouthSize: Math.min(0.5, W * 0.28),
    pupilColor: '#1b1410', irisColor: '', whiteColor: '#fbfaf6', lidColor: '', browColor: '',
    lipColor: '', tongueColor: '#e46a7e', teethColor: '#fbf7ee',
    blink: true, look: 'wander',
  };
}
// older saved faces
export function upgradeFace(f) {
  if (f.browStyle == null) f.browStyle = f.brows === false ? 'none' : 'thick';
  if (f.look === true) f.look = 'wander'; else if (f.look === false) f.look = 'ahead';
  if (f.mouthStyle === 'lips' || MOUTH_STYLES[f.mouthStyle] || f.mouthStyle === 'none' || String(f.mouthStyle).startsWith('png:')) { /* ok */ } else f.mouthStyle = 'cartoon';
  for (const [k, v] of Object.entries({ irisColor: '', whiteColor: '#fbfaf6', lidColor: '', browColor: '', tongueColor: '#e46a7e', teethColor: '#fbf7ee' })) if (f[k] == null) f[k] = v;
  return f;
}

const ray = new THREE.Raycaster();
function surfaceZ(body, x, y) {
  body.updateMatrixWorld(true);
  const o = new THREE.Vector3(x, y, 50).applyMatrix4(body.matrixWorld);
  const target = new THREE.Vector3(x, y, -50).applyMatrix4(body.matrixWorld);
  ray.set(o, target.sub(o).normalize());
  const side = body.material.side;
  body.material.side = THREE.DoubleSide;
  const hit = ray.intersectObject(body, false)[0];
  body.material.side = side;
  return hit ? body.worldToLocal(hit.point.clone()).z : null;
}

const sph = new THREE.SphereGeometry(1, 32, 20);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 28); cyl.rotateX(Math.PI / 2);
const cap = new THREE.CapsuleGeometry(1, 2, 6, 12); cap.rotateZ(Math.PI / 2);
const lidTop = new THREE.SphereGeometry(1.07, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
const lidBot = new THREE.SphereGeometry(1.06, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
// curved patch for the iris/pupil that slides over the eyeball
const CAP = 0.95;
const irisGeo = (() => {
  const g = new THREE.SphereGeometry(1.012, 40, 14, 0, Math.PI * 2, 0, CAP);
  g.rotateX(Math.PI / 2);
  const p = g.attributes.position, uv = g.attributes.uv, k = Math.sin(CAP);
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / k * 0.5 + 0.5, p.getY(i) / k * 0.5 + 0.5);
  return g;
})();

const glossy = (c, extra = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.32, clearcoat: 0.85, clearcoatRoughness: 0.2, ...extra });
const matte = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.78, sheen: 0.5, sheenRoughness: 0.6, side: THREE.DoubleSide });

function irisTexture(style, irisCol, pupilCol) {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), m = S / 2, unit = S / 2 / Math.sin(CAP); // px per eye-radius
  if (style.iris) {
    const r = style.iris * 0.62 * unit;
    const gr = g.createRadialGradient(m, m, r * 0.2, m, m, r);
    const ic = new THREE.Color(irisCol);
    gr.addColorStop(0, '#' + ic.clone().multiplyScalar(1.35).getHexString()); gr.addColorStop(0.75, irisCol); gr.addColorStop(1, '#' + ic.clone().multiplyScalar(0.45).getHexString());
    g.fillStyle = gr; g.beginPath(); g.arc(m, m, r, 0, Math.PI * 2); g.fill();
  }
  const pr = style.ps * 0.62 * unit;
  g.fillStyle = pupilCol; g.strokeStyle = pupilCol;
  switch (style.pupil) {
    case 'slit': g.beginPath(); g.ellipse(m, m, pr * 0.22, pr, 0, 0, Math.PI * 2); g.fill(); break;
    case 'heart': { const s = pr * 1.1; g.beginPath(); g.moveTo(m, m + s * 0.7); g.bezierCurveTo(m - s * 1.2, m - s * 0.1, m - s * 0.5, m - s * 0.95, m, m - s * 0.35); g.bezierCurveTo(m + s * 0.5, m - s * 0.95, m + s * 1.2, m - s * 0.1, m, m + s * 0.7); g.fill(); break; }
    case 'star': { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? pr * 0.42 : pr; g.lineTo(m + Math.cos(a) * rr, m + Math.sin(a) * rr); } g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#7a4b00'; g.stroke(); break; }
    case 'spiral': { g.lineWidth = pr * 0.16; g.lineCap = 'round'; g.beginPath(); for (let a = 0; a < Math.PI * 6; a += 0.1) { const rr = pr * a / (Math.PI * 6); g.lineTo(m + Math.cos(a) * rr, m + Math.sin(a) * rr); } g.stroke(); break; }
    case 'rect': g.fillRect(m - pr * 0.6, m - pr * 0.6, pr * 1.2, pr * 1.2); break;
    default: g.beginPath(); g.arc(m, m, pr, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = '#ffffff';
  if (style.hl >= 1) { g.beginPath(); g.arc(m + pr * 0.45, m - pr * 0.5, Math.max(6, pr * 0.32), 0, Math.PI * 2); g.fill(); }
  if (style.hl >= 2) { g.beginPath(); g.arc(m - pr * 0.35, m + pr * 0.4, Math.max(4, pr * 0.16), 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

const MOOD_LIDS = { angry: [0.3, 0, -0.45], sad: [0.25, 0, 0.4], happy: [0, 0.22, 0], worried: [0.12, 0, 0.32], smug: [0.45, 0, 0], excited: [0, 0, 0], surprised: [0, 0, 0] };
const MOUTH_TEX = 256;

export class FaceRig {
  constructor(body, info, settings) {
    this.body = body; this.info = info; this.s = upgradeFace(settings);
    this.group = new THREE.Group(); this.group.name = 'face';
    body.add(this.group);
    this.blinkT = 2 + Math.random() * 3; this.blinkPhase = 0;
    this.look = new THREE.Vector2(); this.lookTarget = new THREE.Vector2(); this.lookTimer = 1;
    this.googly = [{ p: new THREE.Vector2(), v: new THREE.Vector2() }, { p: new THREE.Vector2(), v: new THREE.Vector2() }];
    this.prevWorld = new THREE.Vector3(); this.t = 0; this.lastKey = '';
    this.rebuild();
  }

  disposeGroup() {
    for (const c of [...this.group.children]) {
      c.traverse(o => { if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } if (o.geometry && o.userData.own) o.geometry.dispose(); });
      this.group.remove(c);
    }
  }
  dispose() { this.disposeGroup(); this.body.remove(this.group); }

  skinColor(x, y) { const c = this.info.colorAt(x, y); return new THREE.Color(c[0] / 255, c[1] / 255, c[2] / 255); }
  z0(x, y) { const z = surfaceZ(this.body, x, y); return z == null ? (this.info.flat ? 0 : this.info.depth * 0.5) : z; }

  rebuild() {
    this.disposeGroup();
    this.eyes = []; this.brows = []; this.mouth = null; this.pngEyes = null;
    const s = this.s;
    this.group.visible = !!s.enabled;
    if (!s.enabled) return;
    this.buildMouth();
    this.buildBrows();
    if (String(s.eyeStyle).startsWith('png:')) {
      const id = s.eyeStyle.slice(4), token = (this.token = {});
      getDecoded(id).then(d => { if (this.token === token && d) this.buildPngEyes(d); });
    } else if (s.eyeStyle !== 'none') this.buildEyes();
    if (String(s.mouthStyle).startsWith('png:')) getDecoded(s.mouthStyle.slice(4)).then(() => { this.lastKey = ''; });
  }

  eyeSpots(single) {
    const s = this.s;
    return single ? [{ side: 0, x: s.eyeX, y: s.eyeY }] : [-1, 1].map(side => ({ side, x: s.eyeX + side * s.eyeSpacing / 2, y: s.eyeY }));
  }

  buildEyes() {
    const s = this.s, st = EYE_STYLES[s.eyeStyle] || EYE_STYLES.round, flat = this.info.flat;
    const zs = flat ? 0.28 : 0.62;
    for (const spot of this.eyeSpots(st.single)) {
      const R = s.eyeSize * (st.size || 1);
      const eye = new THREE.Group();
      const skin = s.lidColor ? new THREE.Color(s.lidColor) : this.skinColor(spot.x, spot.y + R * 1.6);
      let z = this.z0(spot.x, spot.y) - R * (flat ? 0.05 : 0.15);
      const holder = new THREE.Group(); eye.add(holder);
      if (st.stalk) {
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.22, R * 0.3, R * 1.6, 12), matte(skin)); stalk.userData.own = true;
        stalk.position.set(0, R * 0.8, R * 0.1); eye.add(stalk);
        holder.position.set(0, R * 1.8, R * 0.25);
        z += R * 0.15;
      }
      eye.position.set(spot.x, spot.y, z);
      const blinkG = new THREE.Group(); holder.add(blinkG);
      const rec = { eye, holder, blinkG, side: spot.side, R, st, iris: null, lids: null, scl: st.scl || [1, 1], zs };
      if (st.special === 'button' || st.special === 'dot') {
        const k = st.special === 'dot' ? 0.42 : 0.75;
        const b = new THREE.Mesh(sph, glossy(s.pupilColor)); b.scale.set(R * k, R * k, R * k * 0.7); b.position.z = R * 0.15; blinkG.add(b);
        const hl = new THREE.Mesh(sph, new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.scale.setScalar(R * k * 0.22); hl.position.set(R * k * 0.3, R * k * 0.35, R * k * 0.6); blinkG.add(hl);
      } else if (st.special === 'googly') {
        const w = new THREE.Mesh(cyl, glossy('#ffffff')); w.scale.set(R * 1.05, R * 1.05, R * 0.35); w.position.z = R * 0.25; blinkG.add(w);
        rec.googly = new THREE.Mesh(cyl, glossy(s.pupilColor)); rec.googly.scale.set(R * 0.5, R * 0.5, R * 0.1); rec.googly.position.z = R * 0.45; blinkG.add(rec.googly);
      } else if (st.special === 'alien') {
        const b = new THREE.Mesh(sph, glossy('#0d0d12')); b.scale.set(R * 1.25, R * 0.72, R * zs); b.rotation.z = -spot.side * 0.45; blinkG.add(b);
        const hl = new THREE.Mesh(sph, new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.scale.setScalar(R * 0.16); hl.position.set(R * 0.35, R * 0.2, R * zs * 0.8); blinkG.add(hl);
        rec.slide = hl;
      } else if (st.special === 'robot') {
        const box = new THREE.Mesh(new THREE.BoxGeometry(R * 2, R * 1.5, R * 0.5), glossy('#1d2330', { roughness: 0.5 })); box.userData.own = true; blinkG.add(box);
        holder.position.z += R * 0.35;
        const led = new THREE.Mesh(new THREE.PlaneGeometry(R * 0.7, R * 0.7), new THREE.MeshBasicMaterial({ color: s.irisColor || '#38e1ff' })); led.userData.own = true;
        led.position.z = R * 0.26; blinkG.add(led); rec.slide = led;
      } else {
        const white = new THREE.Mesh(sph, glossy(s.whiteColor || '#fbfaf6'));
        white.scale.set(R * rec.scl[0], R * rec.scl[1], R * zs); blinkG.add(white);
        const tex = irisTexture(st, s.irisColor || st.irisDefault || '#6b4423', st.pupilDefault && s.pupilColor === '#1b1410' ? st.pupilDefault : s.pupilColor);
        const im = new THREE.Mesh(irisGeo, new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, roughness: 0.25, clearcoat: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
        im.renderOrder = 3;
        // rotate inside the squashed eyeball so the iris slides over its surface
        const ir = new THREE.Group(), rot = new THREE.Group(); rot.add(im); ir.add(rot); ir.scale.set(R * rec.scl[0], R * rec.scl[1], R * zs);
        blinkG.add(ir); rec.iris = rot;
        // eyelids (skin coloured shells that roll down over the eye)
        const lm = matte(skin);
        const tilt = new THREE.Group(); tilt.scale.set(R * rec.scl[0], R * rec.scl[1], R * zs);
        const up = new THREE.Mesh(lidTop, lm), lo = new THREE.Mesh(lidBot, lm.clone());
        tilt.add(up, lo); holder.add(tilt);
        rec.lids = { tilt, up, lo };
        if (st.lashes) {
          const lc = glossy('#1b1410'), sx = spot.side || 1;
          for (let i = 0; i < 3; i++) {
            const lash = new THREE.Mesh(cap, lc), ang = 0.45 + i * 0.38;
            lash.scale.set(R * 0.16, R * 0.05, R * 0.05);
            lash.position.set(sx * Math.cos(ang) * R * 1.02 * rec.scl[0], Math.sin(ang) * R * 1.02 * rec.scl[1], R * zs * 0.35);
            lash.rotation.z = sx * ang; holder.add(lash);
          }
        }
      }
      this.group.add(eye);
      this.eyes.push(rec);
    }
  }

  buildPngEyes(d) {
    const s = this.s;
    const img = d.images.open; if (!img) return;
    for (const spot of this.eyeSpots(false)) {
      const R = s.eyeSize * 1.25;
      const aspect = img.width / img.height;
      const eye = new THREE.Group();
      eye.position.set(spot.x, spot.y, this.z0(spot.x, spot.y) + 0.004);
      const mk = () => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c, t }; };
      const base = mk();
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(R * 2 * aspect, R * 2), new THREE.MeshStandardMaterial({ map: base.t, transparent: true, alphaTest: 0.05, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
      mesh.userData.own = true; mesh.renderOrder = 3;
      if (spot.side > 0 && d.mirror) mesh.scale.x = -1;
      eye.add(mesh);
      let pupil = null;
      if (d.images.pupil) {
        const pi = d.images.pupil, pa = pi.width / pi.height, pc = mk(); pc.c.width = pi.width; pc.c.height = pi.height; pc.c.getContext('2d').drawImage(pi, 0, 0); pc.t.needsUpdate = true;
        const ph = R * 2 * (pi.height / img.height);
        pupil = new THREE.Mesh(new THREE.PlaneGeometry(ph * pa, ph), new THREE.MeshStandardMaterial({ map: pc.t, transparent: true, alphaTest: 0.05, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
        pupil.userData.own = true; pupil.renderOrder = 4; pupil.position.z = 0.002; eye.add(pupil);
      }
      this.group.add(eye);
      this.eyes.push({ png: true, eye, mesh, canvas: base.c, tex: base.t, pupil, side: spot.side, R, d, state: '' });
    }
  }

  buildBrows() {
    const s = this.s, style = s.browStyle;
    if (!style || style === 'none' || s.eyeStyle === 'none') return;
    const est = EYE_STYLES[s.eyeStyle] || {};
    const R = s.eyeSize * (est.size || 1);
    const tall = est.scl ? est.scl[1] : 1;
    const spots = style === 'unibrow' || est.single ? [{ side: 0, x: s.eyeX }] : [-1, 1].map(side => ({ side, x: s.eyeX + side * s.eyeSpacing / 2 }));
    const col = s.browColor ? new THREE.Color(s.browColor) : this.skinColor(s.eyeX, s.eyeY + R * 2.2).multiplyScalar(0.42);
    const dims = { thin: [0.55, 0.09], thick: [0.55, 0.17], bushy: [0.65, 0.27], unibrow: [0.5 + s.eyeSpacing / s.eyeSize * 0.5, 0.17], villain: [0.62, 0.14] }[style] || [0.55, 0.17];
    for (const sp of spots) {
      const b = new THREE.Mesh(cap, matte(col));
      const bw = R * dims[0] * (est.single ? 1.4 : 1), bt = R * dims[1];
      b.scale.set(bw * 0.5, bt, bt * (this.info.flat ? 0.4 : 1));
      const by = s.eyeY + R * 1.45 * tall + (est.stalk ? R * 1.8 : 0);
      b.position.set(sp.x, by, this.z0(sp.x, by) + bt * 0.3 + (est.stalk ? R * 0.4 : 0));
      b.userData.base = { y: b.position.y, side: sp.side, R };
      if (style === 'villain') b.userData.base.extraTilt = -0.35;
      this.group.add(b); this.brows.push(b);
    }
  }

  buildMouth() {
    const s = this.s;
    if (!s.mouthStyle || s.mouthStyle === 'none') return;
    const size = s.mouthSize * ((MOUTH_STYLES[s.mouthStyle] || {}).special === 'robot' ? 1.1 : 1), segs = 10, flat = this.info.flat;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + s.mouthX, y = pos.getY(i) + s.mouthY;
      pos.setXYZ(i, x, y, this.z0(x, y) + (flat ? 0.004 : 0.006));
    }
    geo.computeVertexNormals();
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = MOUTH_TEX;
    const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, side: THREE.DoubleSide });
    const m = new THREE.Mesh(geo, mat); m.userData.own = true; m.renderOrder = 2;
    this.group.add(m);
    const skin = new THREE.Color(0, 0, 0);
    for (const [dx, dy] of [[-0.6, 0], [0.6, 0], [0, 0.55], [-0.45, 0.4], [0.45, 0.4]]) skin.add(this.skinColor(s.mouthX + dx * size, s.mouthY + dy * size).multiplyScalar(0.2));
    const lip = skin.clone().multiplyScalar(0.62).lerp(new THREE.Color('#8a2b2b'), 0.35);
    const hair = skin.clone().multiplyScalar(0.35);
    this.mouth = { mesh: m, canvas, tex, ctx: canvas.getContext('2d'), lip: '#' + lip.getHexString(), hair: '#' + hair.getHexString(), skinRgb: [skin.r * 255 | 0, skin.g * 255 | 0, skin.b * 255 | 0] };
    this.lastKey = '';
    this.drawMouth({ viseme: 'rest', amt: 0, level: 0 });
  }

  drawMouth(v) {
    const M = this.mouth; if (!M) return;
    const s = this.s;
    const png = String(s.mouthStyle).startsWith('png:') ? getDecodedSync(s.mouthStyle.slice(4)) : null;
    const key = [v.viseme, Math.round((v.amt || 0) * 8), v.action || '', (v.level || 0) > 0.12 ? 1 : 0, png ? 1 : 0].join('|');
    if (key === this.lastKey) return;
    this.lastKey = key;
    drawMouth(M.ctx, MOUTH_TEX, v, s.mouthStyle, {
      mood: s.mood, lip: M.lip, lipCustom: s.lipColor || '', patch: s.patch, skinRgb: M.skinRgb, hair: M.hair,
      tongue: s.tongueColor, teeth: s.teethColor, png,
    });
    M.tex.needsUpdate = true;
  }

  // voice: {viseme, amt, level}; ctx: {actions, lookAt (world Vector3 or null), time}
  update(dt, voice, ctx = {}) {
    if (!this.s.enabled) return;
    const s = this.s, A = ctx.actions || {};
    this.t += dt;
    // blinking
    if (s.blink) {
      this.blinkT -= dt;
      if (this.blinkT <= 0) { this.blinkPhase = 0.16; this.blinkT = 1.8 + Math.random() * 3.5; if (Math.random() < 0.15) this.blinkT = 0.25; }
      if (A.blinkFast && this.blinkT > 0.35) this.blinkT = 0.35;
    }
    let blink = 0;
    if (this.blinkPhase > 0) { this.blinkPhase -= dt; const k = Math.max(0, this.blinkPhase) / 0.16; blink = 1 - Math.abs(k * 2 - 1); }
    // where to look
    if (A.lookX != null || A.lookY != null) this.lookTarget.set(A.lookX || 0, A.lookY || 0);
    else if (ctx.lookAt) {
      const p = this.body.worldToLocal(ctx.lookAt.clone());
      const c = new THREE.Vector3(s.eyeX, s.eyeY, this.info.depth * 0.5);
      const d = p.sub(c);
      this.lookTarget.set(THREE.MathUtils.clamp(d.x / Math.max(0.5, d.z) * 1.4, -0.6, 0.6), THREE.MathUtils.clamp(d.y / Math.max(0.5, d.z) * 1.4, -0.45, 0.45));
    } else if (s.look === 'wander') {
      this.lookTimer -= dt;
      if (this.lookTimer <= 0) {
        this.lookTimer = 0.6 + Math.random() * 2.4;
        this.lookTarget.set((Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.4);
        if (Math.random() < 0.4) this.lookTarget.set(0, 0);
      }
    } else this.lookTarget.set(0, 0);
    if (A.roll != null) this.lookTarget.set(Math.cos(A.roll) * 0.55, Math.sin(A.roll) * 0.45);
    this.look.lerp(this.lookTarget, Math.min(1, dt * 14));
    // lids from style + mood + actions
    const st = EYE_STYLES[s.eyeStyle] || {};
    const ml = MOOD_LIDS[s.mood] || [0, 0, 0];
    let upBase = Math.max(st.lid || 0, ml[0]), loBase = Math.max(st.lower || 0, ml[1]);
    let tilt = (st.tilt || 0) + ml[2];
    let wide = s.mood === 'surprised' || s.mood === 'excited' ? 1.12 : 1;
    if (A.squint) { upBase = Math.max(upBase, 0.45); loBase = Math.max(loBase, 0.38); }
    if (A.wide) { upBase = 0; loBase = 0; wide = 1.25; tilt = 0; }
    if (A.sideEye) upBase = Math.max(upBase, 0.42);
    const level = voice ? voice.level || 0 : 0;
    // googly physics
    const wp = new THREE.Vector3(); this.body.getWorldPosition(wp);
    const vel = wp.clone().sub(this.prevWorld); this.prevWorld.copy(wp);
    for (const e of this.eyes) {
      const shut = A.shut || (A.wink === 'left' && e.side < 0) || (A.wink === 'right' && e.side > 0) || (A.wink && e.side === 0);
      const cover = shut ? 1 : Math.max(upBase, blink);
      let lx = this.look.x, ly = this.look.y;
      if (A.cross) lx = -e.side * 0.55;
      if (e.png) { this.updatePngEye(e, cover, lx, ly); continue; }
      e.holder.scale.setScalar(wide);
      if (e.lids) {
        e.lids.up.rotation.x = -Math.PI / 2 + Math.min(1, cover) * Math.PI;
        e.lids.lo.rotation.x = Math.PI / 2 - Math.min(0.9, loBase) * Math.PI * 0.95;
        e.lids.tilt.rotation.z = tilt * (e.side || 1) * -1 * (e.side === 0 ? 0 : 1);
        e.blinkG.scale.y = 1;
      } else e.blinkG.scale.y = 1 - cover * 0.92;
      if (e.iris) { e.iris.rotation.y = lx * 0.75; e.iris.rotation.x = -ly * 0.75; }
      if (e.slide) { e.slide.position.x = lx * e.R * 0.5; e.slide.position.y = ly * e.R * 0.35; }
      if (e.googly) {
        const gg = this.googly[e.side < 0 ? 0 : 1];
        gg.v.x += (-gg.p.x * 60 - vel.x * 900 - gg.v.x * 3) * dt;
        gg.v.y += ((-0.35 - gg.p.y) * 60 - vel.y * 900 - gg.v.y * 3) * dt;
        gg.p.addScaledVector(gg.v, dt);
        if (gg.p.length() > 0.5) gg.p.setLength(0.5);
        e.googly.position.x = gg.p.x * e.R; e.googly.position.y = gg.p.y * e.R;
      }
      if (st.stalk) { e.holder.rotation.z = Math.sin(this.t * 2.6 + e.side) * 0.12; e.holder.rotation.x = Math.sin(this.t * 1.9 + e.side * 2) * 0.08; }
    }
    // brows: mood tilt, rise when surprised or talking loudly
    for (const b of this.brows) {
      const B = b.userData.base;
      const moodTilt = { angry: -0.45, sad: 0.4, happy: 0.12, neutral: 0, surprised: 0.18, worried: 0.45, smug: -0.15, silly: 0.25, excited: 0.2 }[s.mood] || 0;
      const lift = (s.mood === 'surprised' || A.wide ? 0.45 : s.mood === 'angry' ? -0.2 : 0) + level * 0.35 + (A.browRaise ? 0.5 : 0);
      b.position.y = B.y + lift * B.R;
      b.rotation.z = (moodTilt + (B.extraTilt || 0) + (A.wide ? 0.15 : 0)) * -B.side;
      if (A.browRaise && B.side > 0) b.position.y += B.R * 0.25;
    }
    this.drawMouth(voice ? { ...voice, action: A.mouth } : { viseme: 'rest', amt: 0, level: 0, action: A.mouth });
  }

  updatePngEye(e, cover, lx, ly) {
    const img = cover > 0.7 ? (e.d.images.closed || null) : cover > 0.3 ? (e.d.images.half || e.d.images.open) : e.d.images.open;
    const state = img ? (img === e.d.images.closed ? 'c' : img === e.d.images.half ? 'h' : 'o') : 'o';
    if (state !== e.state) {
      const use = img || e.d.images.open;
      const g = e.canvas.getContext('2d'); g.clearRect(0, 0, e.canvas.width, e.canvas.height);
      g.drawImage(use, 0, 0, e.canvas.width, e.canvas.height); e.tex.needsUpdate = true; e.state = state;
    }
    // no closed picture: squash the eye to blink
    e.eye.scale.y = !e.d.images.closed && cover > 0.3 ? Math.max(0.08, 1 - cover * 0.92) : 1;
    if (e.pupil) { e.pupil.visible = state === 'o'; e.pupil.position.x = lx * e.R * 0.55; e.pupil.position.y = ly * e.R * 0.4; }
  }
}
