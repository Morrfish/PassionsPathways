// Animated clay eyes, brows and lip-synced mouths.
import * as THREE from 'three';

export const EYE_STYLES = { round: 'Round', oval: 'Tall oval', button: 'Button', googly: 'Googly', sleepy: 'Sleepy', none: 'No eyes' };
export const MOUTH_STYLES = { cartoon: 'Cartoon', lips: 'Clay lips', simple: 'Simple line', monster: 'Monster', none: 'No mouth' };
export const MOODS = { happy: 'Happy', neutral: 'Calm', sad: 'Sad', angry: 'Grumpy', surprised: 'Surprised' };

export function defaultFace(info) {
  const W = info.width, H = info.height;
  return {
    enabled: false, eyeStyle: 'round', mouthStyle: 'cartoon', mood: 'happy', brows: true, patch: false,
    eyeX: 0, eyeY: H * 0.72, eyeSize: Math.min(0.13, W * 0.08), eyeSpacing: Math.min(0.42, W * 0.22),
    mouthX: 0, mouthY: H * 0.58, mouthSize: Math.min(0.5, W * 0.28), pupilColor: '#1b1410', lipColor: '',
    blink: true, look: true,
  };
}

const ray = new THREE.Raycaster();
// Front surface z of the body at local (x, y); falls back to bbox front.
function surfaceZ(body, x, y) {
  body.updateMatrixWorld(true);
  const o = new THREE.Vector3(x, y, 50).applyMatrix4(body.matrixWorld);
  const target = new THREE.Vector3(x, y, -50).applyMatrix4(body.matrixWorld);
  ray.set(o, target.sub(o).normalize());
  const side = body.material.side;
  body.material.side = THREE.DoubleSide;
  const hit = ray.intersectObject(body, false)[0];
  body.material.side = side;
  if (!hit) return null;
  return body.worldToLocal(hit.point.clone()).z;
}

const glossy = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.25 });
const matte = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.75, sheen: 0.5, sheenRoughness: 0.6 });
const sph = new THREE.SphereGeometry(1, 28, 18);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 28); cyl.rotateX(Math.PI / 2);
const cap = new THREE.CapsuleGeometry(1, 2, 6, 12); cap.rotateZ(Math.PI / 2);

const MOUTH_TEX = 256;

export class FaceRig {
  constructor(body, info, settings) {
    this.body = body; this.info = info; this.s = settings;
    this.group = new THREE.Group();
    this.group.name = 'face';
    body.add(this.group);
    this.blinkT = 2 + Math.random() * 3; this.blinkPhase = 0;
    this.look = new THREE.Vector2(); this.lookTarget = new THREE.Vector2(); this.lookTimer = 1;
    this.googly = [{ p: new THREE.Vector2(), v: new THREE.Vector2() }, { p: new THREE.Vector2(), v: new THREE.Vector2() }];
    this.lastKey = '';
    this.prevWorld = new THREE.Vector3();
    this.rebuild();
  }

  dispose() {
    this.group.traverse(o => { if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } if (o.geometry && o.userData.own) o.geometry.dispose(); });
    this.body.remove(this.group);
  }

  skinColor(x, y) {
    const c = this.info.colorAt(x, y);
    return new THREE.Color(c[0] / 255, c[1] / 255, c[2] / 255);
  }

  rebuild() {
    for (const c of [...this.group.children]) {
      c.traverse(o => { if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } if (o.geometry && o.userData.own) o.geometry.dispose(); });
      this.group.remove(c);
    }
    this.eyes = []; this.brows = []; this.mouth = null;
    const s = this.s;
    this.group.visible = !!s.enabled;
    if (!s.enabled) return;
    const flat = this.info.flat;
    const z0 = (x, y) => { const z = surfaceZ(this.body, x, y); return z == null ? (flat ? 0 : this.info.depth * 0.5) : z; };

    if (s.eyeStyle !== 'none') {
      for (const side of [-1, 1]) {
        const x = s.eyeX + side * s.eyeSpacing / 2, y = s.eyeY;
        const R = s.eyeSize;
        const eye = new THREE.Group();
        eye.position.set(x, y, z0(x, y) - R * (flat ? 0.05 : 0.15));
        const blinkG = new THREE.Group(); eye.add(blinkG);
        const zs = flat ? 0.25 : 0.6;
        let pupil = null;
        if (s.eyeStyle === 'button') {
          const b = new THREE.Mesh(sph, glossy(s.pupilColor)); b.scale.set(R * 0.75, R * 0.75, R * 0.5 * zs / 0.6); b.position.z = R * 0.2; blinkG.add(b);
        } else if (s.eyeStyle === 'googly') {
          const w = new THREE.Mesh(cyl, glossy('#ffffff')); w.scale.set(R * 1.05, R * 1.05, R * 0.35); w.position.z = R * 0.25; blinkG.add(w);
          pupil = new THREE.Mesh(cyl, glossy(s.pupilColor)); pupil.scale.set(R * 0.5, R * 0.5, R * 0.1); pupil.position.z = R * 0.45; blinkG.add(pupil);
        } else {
          const sc = new THREE.Mesh(sph, glossy('#fbfaf6'));
          const tall = s.eyeStyle === 'oval' ? 1.3 : 1;
          const wide = s.eyeStyle === 'oval' ? 0.82 : 1;
          sc.scale.set(R * wide, R * tall, R * zs); blinkG.add(sc);
          pupil = new THREE.Group();
          const p = new THREE.Mesh(sph, glossy(s.pupilColor)); p.scale.set(R * 0.48 * wide, R * 0.55 * tall, R * 0.22);
          const hl = new THREE.Mesh(sph, new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.scale.setScalar(R * 0.13); hl.position.set(R * 0.16, R * 0.2, R * 0.16);
          pupil.add(p, hl); pupil.position.z = R * zs * 0.88; blinkG.add(pupil);
          if (s.eyeStyle === 'sleepy') {
            const lid = new THREE.Mesh(new THREE.SphereGeometry(1.06, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), matte(this.skinColor(x, y + R * 1.5)));
            lid.userData.own = true;
            lid.scale.set(R * wide, R * tall, R * zs); lid.rotation.x = 0.35; blinkG.add(lid);
          }
        }
        if (s.mood === 'surprised') eye.scale.setScalar(1.15);
        this.group.add(eye);
        this.eyes.push({ eye, blinkG, pupil, side, R });
        if (s.brows) {
          const col = this.skinColor(x, y + R * 2).multiplyScalar(0.45);
          const b = new THREE.Mesh(cap, matte(col));
          const bw = R * 0.55, bt = R * 0.17;
          b.scale.set(bw * 0.5, bt, bt * (flat ? 0.4 : 1));
          const lift = s.mood === 'surprised' ? 1.85 : s.mood === 'angry' ? 1.2 : 1.45;
          const by = y + R * lift * (s.eyeStyle === 'oval' ? 1.25 : 1);
          b.position.set(x, by, z0(x, by) + bt * 0.3);
          const tilt = { angry: -0.45, sad: 0.4, happy: 0.12, neutral: 0, surprised: 0.18 }[s.mood] || 0;
          b.rotation.z = tilt * -side;
          this.group.add(b); this.brows.push(b);
        }
      }
    }

    if (s.mouthStyle !== 'none') {
      const size = s.mouthSize;
      const segs = 10;
      const geo = new THREE.PlaneGeometry(size, size, segs, segs);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i) + s.mouthX, y = pos.getY(i) + s.mouthY;
        const z = z0(x, y);
        pos.setXYZ(i, x, y, z + (flat ? 0.004 : 0.006));
      }
      geo.computeVertexNormals();
      const canvas = document.createElement('canvas'); canvas.width = canvas.height = MOUTH_TEX;
      const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, side: THREE.DoubleSide });
      const m = new THREE.Mesh(geo, mat); m.userData.own = true;
      m.renderOrder = 2;
      this.group.add(m);
      const skin = new THREE.Color(0, 0, 0);
      for (const [dx, dy] of [[-0.6, 0], [0.6, 0], [0, 0.55], [-0.45, 0.4], [0.45, 0.4]]) skin.add(this.skinColor(s.mouthX + dx * size, s.mouthY + dy * size).multiplyScalar(0.2));
      const lip = s.lipColor ? new THREE.Color(s.lipColor) : skin.clone().multiplyScalar(0.62).lerp(new THREE.Color('#8a2b2b'), 0.35);
      this.mouth = { mesh: m, canvas, tex, ctx: canvas.getContext('2d'), lip: '#' + lip.getHexString(), skin: '#' + skin.getHexString() };
      this.lastKey = '';
      this.drawMouth({ open: 0, wide: 0, round: 0, teeth: 0 });
    }
  }

  drawMouth(v) {
    const M = this.mouth; if (!M) return;
    const s = this.s, g = M.ctx, S = MOUTH_TEX;
    const key = [v.open, v.wide, v.round, v.teeth].map(x => Math.round(x * 20)).join(',');
    if (key === this.lastKey) return;
    this.lastKey = key;
    g.clearRect(0, 0, S, S);
    const cx = S / 2, cy = S / 2;
    if (s.patch) {
      const c = new THREE.Color(M.skin), rgb = `${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0}`;
      const gr = g.createRadialGradient(cx, cy, S * 0.18, cx, cy, S * 0.5);
      gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.55, `rgba(${rgb},1)`); gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr;
      g.save(); g.scale(1, 0.8); g.beginPath(); g.arc(cx, cy / 0.8, S * 0.5, 0, Math.PI * 2); g.fill(); g.restore();
    }
    const style = s.mouthStyle;
    const smile = { happy: 26, neutral: 6, sad: -22, angry: -10, surprised: 0 }[s.mood] ?? 6;
    let open = v.open, round = v.round, wide = v.wide;
    if (s.mood === 'surprised' && open < 0.25) { open = Math.max(open, 0.28); round = Math.max(round, 0.8); }
    const W = S * 0.62 * (1 + 0.22 * wide - 0.38 * round);
    const Hh = 6 + open * S * 0.46 * (1 - 0.25 * wide);
    const outline = style === 'simple' ? '#1b1410' : M.lip;
    const lw = style === 'lips' ? 20 : style === 'simple' ? 10 : 12;
    g.lineCap = 'round'; g.lineJoin = 'round';
    const L = cx - W / 2, R = cx + W / 2;
    const cornerY = cy - smile * 0.5;
    if (open < 0.07 && v.teeth < 0.4) {
      // closed mouth
      g.strokeStyle = outline; g.lineWidth = lw;
      g.beginPath(); g.moveTo(L, cornerY); g.quadraticCurveTo(cx, cy + smile * 0.9, R, cornerY); g.stroke();
      if (style === 'lips') {
        g.fillStyle = M.lip; g.globalAlpha = 0.85;
        g.beginPath(); g.moveTo(L, cornerY); g.quadraticCurveTo(cx, cy + smile * 0.9 - 26, R, cornerY); g.quadraticCurveTo(cx, cy + smile * 0.9 + 30, L, cornerY); g.fill();
        g.globalAlpha = 1;
      }
      if (style === 'monster') this.fangs(g, cx, cy + smile * 0.35, W, 0.6);
      M.tex.needsUpdate = true;
      return;
    }
    const top = cy - Hh * 0.38, bot = cy + Hh * 0.62;
    const path = () => {
      g.beginPath();
      if (round > 0.5) {
        const rw = W / 2 * (0.75 + 0.25 * (1 - round)), rh = Math.max(Hh / 2, rw * 0.7 * Math.max(0.4, open));
        g.ellipse(cx, cy + Hh * 0.1, rw, rh, 0, 0, Math.PI * 2);
      } else {
        g.moveTo(L, cornerY);
        g.quadraticCurveTo(cx, top + smile * 0.25, R, cornerY);
        g.quadraticCurveTo(cx, bot + smile * 1.1, L, cornerY);
        g.closePath();
      }
    };
    path();
    g.fillStyle = style === 'simple' ? '#2a0e10' : '#4b0f1c';
    g.fill();
    g.save(); path(); g.clip();
    if (style !== 'simple') {
      // tongue
      g.fillStyle = '#e46a7e';
      g.beginPath(); g.ellipse(cx, bot + smile * 0.6, W * 0.3, Math.max(10, Hh * 0.32), 0, 0, Math.PI * 2); g.fill();
      // teeth
      if (open > 0.18 || v.teeth > 0.4) {
        g.fillStyle = '#fbf7ee';
        const th = Math.min(22, Math.max(8, Hh * 0.22));
        g.fillRect(L, top - 30, W, 30 + th + smile * 0.25);
        if (v.teeth > 0.4) g.fillRect(L, bot + smile * 0.9 - th * 0.9, W, 40);
      }
    }
    g.restore();
    g.strokeStyle = outline; g.lineWidth = lw;
    path(); g.stroke();
    if (style === 'monster') this.fangs(g, cx, top + smile * 0.12 + lw * 0.3, W, 1);
    M.tex.needsUpdate = true;
  }

  fangs(g, cx, y, W, k) {
    g.fillStyle = '#fffdf3'; g.strokeStyle = '#3a2a20'; g.lineWidth = 3;
    for (const sx of [-1, 1]) {
      const x = cx + sx * W * 0.22;
      g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x + 12, y); g.lineTo(x, y + 30 * k); g.closePath(); g.fill(); g.stroke();
    }
  }

  update(dt, voice) {
    if (!this.s.enabled) return;
    const s = this.s;
    // blink
    if (s.blink) {
      this.blinkT -= dt;
      if (this.blinkT <= 0) { this.blinkPhase = 0.16; this.blinkT = 1.8 + Math.random() * 3.5; if (Math.random() < 0.15) this.blinkT = 0.25; }
    }
    let lid = 1;
    if (this.blinkPhase > 0) { this.blinkPhase -= dt; const k = Math.max(0, this.blinkPhase) / 0.16; lid = 0.08 + 0.92 * Math.abs(k * 2 - 1); }
    // look around
    if (s.look) {
      this.lookTimer -= dt;
      if (this.lookTimer <= 0) {
        this.lookTimer = 0.6 + Math.random() * 2.4;
        this.lookTarget.set((Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.3);
        if (Math.random() < 0.4) this.lookTarget.set(0, 0);
      }
    } else this.lookTarget.set(0, 0);
    this.look.lerp(this.lookTarget, Math.min(1, dt * 14));
    // googly physics: pupils lag behind body motion
    const wp = new THREE.Vector3(); this.body.getWorldPosition(wp);
    const vel = wp.clone().sub(this.prevWorld); this.prevWorld.copy(wp);
    for (const e of this.eyes) {
      e.blinkG.scale.y = lid;
      if (!e.pupil) continue;
      if (s.eyeStyle === 'googly') {
        const gg = this.googly[e.side < 0 ? 0 : 1];
        gg.v.x += (-gg.p.x * 60 - vel.x * 900 - gg.v.x * 3) * dt;
        gg.v.y += ((-0.35 - gg.p.y) * 60 - vel.y * 900 - gg.v.y * 3) * dt;
        gg.p.addScaledVector(gg.v, dt);
        if (gg.p.length() > 0.5) gg.p.setLength(0.5);
        e.pupil.position.x = gg.p.x * e.R; e.pupil.position.y = gg.p.y * e.R;
      } else {
        e.pupil.position.x = this.look.x * e.R; e.pupil.position.y = this.look.y * e.R;
      }
    }
    this.drawMouth(voice || { open: 0, wide: 0, round: 0, teeth: 0 });
  }
}
