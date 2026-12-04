// 3D view of a finished bead piece, made with three.js.
import * as THREE from 'three';
import { OrbitControls } from 'three/OrbitControls';
import { BEAD } from './palette.js';

function fusedGeometry() {
  // Ironed beads flatten and spread until they touch: a soft square tile
  // with a small hole left in the middle.
  const r = 0.16, a = 0.5;
  const sh = new THREE.Shape();
  sh.moveTo(-a + r, -a);
  sh.lineTo(a - r, -a); sh.quadraticCurveTo(a, -a, a, -a + r);
  sh.lineTo(a, a - r); sh.quadraticCurveTo(a, a, a - r, a);
  sh.lineTo(-a + r, a); sh.quadraticCurveTo(-a, a, -a, a - r);
  sh.lineTo(-a, -a + r); sh.quadraticCurveTo(-a, -a, -a + r, -a);
  const hole = new THREE.Path(); hole.absarc(0, 0, 0.13, 0, Math.PI * 2, true);
  sh.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.46, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.05, bevelSegments: 2, curveSegments: 6 });
  g.translate(0, 0, -0.23);
  g.rotateX(-Math.PI / 2); // lie flat, height along Y like the loose beads
  g.computeVertexNormals();
  return g;
}

function beadGeometry(fused, segs) {
  if (fused) return fusedGeometry();
  // Cross-section of the bead wall (x = distance from axis, y = height),
  // spun around the axis.
  const H = fused ? 0.62 : 0.9, Ro = fused ? 0.555 : 0.46, Ri = fused ? 0.12 : 0.2, r = fused ? 0.2 : 0.13;
  const pts = [];
  const arc = (cx, cy, a0, a1, n = 4) => {
    for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; pts.push(new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r)); }
  };
  const h = H / 2;
  // inner wall bottom -> outer bottom -> outer top -> inner top (counter-clockwise)
  arc(Ri + r, -h + r, Math.PI, Math.PI * 1.5);
  arc(Ro - r, -h + r, Math.PI * 1.5, Math.PI * 2);
  arc(Ro - r, h - r, 0, Math.PI * 0.5);
  arc(Ri + r, h - r, Math.PI * 0.5, Math.PI);
  pts.push(pts[0].clone());
  const g = new THREE.LatheGeometry(pts.reverse(), segs);
  g.computeVertexNormals();
  return g;
}

export class Viewer {
  constructor(wrap) {
    this.wrap = wrap;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    wrap.appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#f6e9ef');
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 2000);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 1.6;

    this.scene.add(new THREE.HemisphereLight('#ffffff', '#e9c7d6', 1.6));
    const sun = this.sun = new THREE.DirectionalLight('#ffffff', 2.2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0005;
    this.scene.add(sun, sun.target);
    const fill = new THREE.DirectionalLight('#cfe8ff', 0.7);
    fill.position.set(-30, 20, -20);
    this.scene.add(fill);

    this.ground = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshStandardMaterial({ color: '#f2dde7', roughness: 1 }));
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.fused = true; this.pose = 'stand';
    new ResizeObserver(() => this.resize()).observe(wrap);
    this.running = false;
  }
  resize() {
    const r = this.wrap.getBoundingClientRect();
    if (!r.width) return;
    this.renderer.setSize(r.width, r.height, false);
    this.renderer.domElement.style.width = r.width + 'px';
    this.renderer.domElement.style.height = r.height + 'px';
    this.camera.aspect = r.width / r.height;
    this.camera.updateProjectionMatrix();
  }
  show(piece) { this.piece = piece; this.build(); this.frame(); this.start(); }
  setFused(f) { this.fused = f; this.build(); }
  setPose(p) { this.pose = p; if (p === 'board') this.fused = false; this.build(); this.frame(); }
  setSpin(on) { this.controls.autoRotate = on; }
  start() { if (this.running) return; this.running = true; const loop = () => { if (!this.running) return; this.controls.update(); this.renderer.render(this.scene, this.camera); requestAnimationFrame(loop); }; loop(); }
  stop() { this.running = false; }
  snapshot() { this.renderer.render(this.scene, this.camera); return this.renderer.domElement.toDataURL('image/png'); }

  clearGroup() {
    for (const o of [...this.group.children]) {
      this.group.remove(o);
      o.geometry?.dispose();
      if (o.material) [].concat(o.material).forEach(m => m.dispose());
    }
    this.group.rotation.set(0, 0, 0);
    this.group.position.set(0, 0, 0);
  }

  build() {
    this.clearGroup();
    const p = this.piece; if (!p) return;
    const list = [];
    for (let i = 0; i < p.cells.length; i++) if (p.cells[i]) list.push(i);
    const segs = list.length > 3000 ? 10 : list.length > 1200 ? 14 : 20;
    const fused = this.fused && this.pose !== 'board';
    const geo = beadGeometry(fused, segs);
    const H = fused ? 0.62 : 0.9;
    const solid = list.filter(i => !BEAD[p.cells[i]].clear), clear = list.filter(i => BEAD[p.cells[i]].clear);
    const make = (ids, mat) => {
      if (!ids.length) return;
      const mesh = new THREE.InstancedMesh(geo, mat, ids.length);
      const m = new THREE.Matrix4(), c = new THREE.Color();
      ids.forEach((i, k) => {
        const x = (i % p.w) - (p.w - 1) / 2, z = ((i / p.w) | 0) - (p.h - 1) / 2;
        m.makeTranslation(x, H / 2, z);
        mesh.setMatrixAt(k, m);
        mesh.setColorAt(k, c.set(BEAD[p.cells[i]].hex));
      });
      mesh.castShadow = mesh.receiveShadow = true;
      this.group.add(mesh);
    };
    make(solid, new THREE.MeshStandardMaterial({ roughness: fused ? 0.55 : 0.38, metalness: 0 }));
    make(clear, new THREE.MeshStandardMaterial({ roughness: 0.15, transparent: true, opacity: 0.45 }));

    if (this.pose === 'board') {
      // a clear pegboard under the loose beads
      const bw = p.w + 1.2, bd = p.h + 1.2;
      const plate = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.25, bd), new THREE.MeshStandardMaterial({ color: '#cfe3ea', roughness: 0.25, transparent: true, opacity: 0.85 }));
      plate.position.y = -0.125; plate.receiveShadow = true;
      this.group.add(plate);
      const pegGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.7, 8);
      const pegs = new THREE.InstancedMesh(pegGeo, new THREE.MeshStandardMaterial({ color: '#e6f1f5', roughness: 0.3 }), p.w * p.h);
      const m = new THREE.Matrix4();
      for (let i = 0; i < p.w * p.h; i++) {
        m.makeTranslation((i % p.w) - (p.w - 1) / 2, 0.35, ((i / p.w) | 0) - (p.h - 1) / 2);
        pegs.setMatrixAt(i, m);
      }
      pegs.receiveShadow = true;
      this.group.add(pegs);
    }

    const size = Math.max(p.w, p.h);
    if (this.pose === 'stand') {
      // stand the piece up like a little sign, bottom resting on the floor
      this.group.rotation.x = Math.PI / 2;
      this.group.position.y = p.h / 2 + 0.1;
      this.ground.position.y = 0;
    } else {
      this.ground.position.y = this.pose === 'board' ? -0.26 : 0;
    }
    this.ground.scale.setScalar(size * 1.6);
    this.sun.position.set(size * 0.6, size * 1.4, size * 1.1);
    this.sun.target.position.set(0, 0, 0);
    const sc = this.sun.shadow.camera;
    sc.left = sc.bottom = -size; sc.right = sc.top = size; sc.near = 0.5; sc.far = size * 5;
    sc.updateProjectionMatrix();
  }
  frame() {
    const p = this.piece; if (!p) return;
    const size = Math.max(p.w, p.h);
    // far enough back that the whole piece fits, on wide and narrow screens
    const t = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const dist = Math.max(size / 2 / t, size / 2 / (t * Math.min(1, this.camera.aspect))) * 1.25 + 4;
    if (this.pose === 'stand') {
      this.controls.target.set(0, p.h / 2, 0);
      this.camera.position.set(0, p.h * 0.62, dist);
    } else {
      this.controls.target.set(0, 0, 0);
      this.camera.position.set(0, dist * 0.95, dist * 0.55);
    }
    this.controls.minDistance = 3; this.controls.maxDistance = dist * 3;
    this.controls.update();
  }
}
