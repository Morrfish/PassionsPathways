// Clay-style sets and lighting.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { clayNormalMap } from './claymesh.js';

export const BACKDROPS = { room: 'Cozy room', meadow: 'Sunny meadow', stage: 'Theater stage', studio: 'Photo studio', night: 'Starry night', custom: 'My picture' };
export const LIGHTS = { sunny: 'Bright day', warm: 'Warm lamp', studio: 'Soft studio', spooky: 'Spooky', sunset: 'Sunset' };

function tex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
function shade(hex, k) { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); }
function clay(color, map, extra = {}) {
  const n = clayNormalMap();
  return new THREE.MeshPhysicalMaterial({ color, map: map || null, roughness: 0.85, normalMap: n, normalScale: new THREE.Vector2(0.35, 0.35), sheen: 0.4, sheenRoughness: 0.6, ...extra });
}
function box(w, h, d, r, color) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), clay(color));
  m.castShadow = m.receiveShadow = true; return m;
}

function buildSet(type, opt = {}) {
  const g = new THREE.Group();
  const wallC = opt.wall || { room: '#efe1bb', meadow: '#9fd3f0', stage: '#7a1424', studio: '#dfe7ef', night: '#1b2350', custom: '#ffffff' }[type];
  const floorC = opt.floor || { room: '#b98658', meadow: '#6db54a', stage: '#8a5a34', studio: '#dfe7ef', night: '#2a3d6b', custom: '#c7a27a' }[type];
  const floorMap = (type === 'room' || type === 'stage') ? tex(256, 256, (c, w, h) => {
    c.fillStyle = floorC; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { c.fillStyle = shade(floorC, 0.92 + (i % 2) * 0.1); c.fillRect(0, i * h / 4, w, h / 4 - 3); c.fillStyle = shade(floorC, 0.7); c.fillRect(0, (i + 1) * h / 4 - 3, w, 3); c.fillRect(((i * 97) % w), i * h / 4, 3, h / 4); }
  }, [6, 6]) : null;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), clay(floorMap ? '#ffffff' : floorC, floorMap));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.name = 'floor';
  g.add(floor);

  if (type === 'studio') {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), clay(wallC)); wall.position.set(0, 10, -8); wall.receiveShadow = true; wall.name = 'wall'; g.add(wall);
    const cove = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 40, 24, 1, true, Math.PI, Math.PI / 2), clay(wallC, null, { side: THREE.DoubleSide }));
    cove.rotation.z = Math.PI / 2; cove.position.set(0, 2, -6); cove.receiveShadow = true; cove.name = 'cove'; g.add(cove);
    floor.material.color.set(wallC);
    return g;
  }

  let wallMap = null;
  if (type === 'room') wallMap = tex(256, 256, (c, w, h) => {
    c.fillStyle = wallC; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) { c.fillStyle = shade(wallC, 0.95); c.fillRect(x, 0, 12, h); }
    c.fillStyle = shade(wallC, 0.9); for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((i * 53) % w + 22, (i * 89) % h, 2.2, 0, Math.PI * 2); c.fill(); }
  }, [8, 4]);
  if (type === 'meadow') wallMap = tex(16, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5fb3ea'); gr.addColorStop(1, '#d9f1ff'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  if (type === 'stage') wallMap = tex(512, 64, (c, w, h) => { for (let x = 0; x < w; x++) { const k = 0.65 + 0.35 * Math.sin(x / w * Math.PI * 18); c.fillStyle = shade(wallC, k + 0.25); c.fillRect(x, 0, 1, h); } }, [2, 1]);
  if (type === 'night') wallMap = tex(512, 256, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b0f2e'); gr.addColorStop(1, '#2b3a7a'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,255,${200 + (i % 55)},${0.4 + (i % 7) / 10})`; c.beginPath(); c.arc((i * 151) % w, (i * 67) % h * 0.8, (i % 3) * 0.6 + 0.6, 0, Math.PI * 2); c.fill(); }
  });
  if (type === 'custom' && opt.image) {
    wallMap = new THREE.Texture(opt.image); wallMap.colorSpace = THREE.SRGBColorSpace; wallMap.needsUpdate = true;
  }
  let wallW = 40, wallH = 20;
  if (type === 'custom' && opt.image) { wallH = 12; wallW = wallH * opt.image.width / opt.image.height; }
  const wallMat = (type === 'meadow' || type === 'night' || type === 'custom')
    ? new THREE.MeshBasicMaterial({ map: wallMap, color: type === 'custom' && !opt.image ? wallC : 0xffffff })
    : clay(wallMap ? '#ffffff' : wallC, wallMap);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(wallW, wallH), wallMat);
  wall.position.set(0, wallH / 2 - (type === 'custom' ? 0.5 : 0), type === 'meadow' || type === 'night' ? -14 : -6);
  wall.receiveShadow = true; wall.name = 'wall';
  g.add(wall);

  if (type === 'room') {
    const base = box(40, 0.4, 0.2, 0.08, shade(wallC, 0.75)); base.position.set(0, 0.2, -5.9); g.add(base);
    // door
    const door = box(2.2, 3.8, 0.25, 0.12, '#c8473b'); door.position.set(-3.6, 1.9, -5.85); g.add(door);
    const frame = box(2.6, 4.1, 0.18, 0.08, '#d9d9d9'); frame.position.set(-3.6, 2.05, -5.95); g.add(frame);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), clay('#e9c46a')); knob.position.set(-2.8, 1.8, -5.65); knob.castShadow = true; g.add(knob);
    const pane = box(1.2, 0.9, 0.08, 0.05, '#a7dcef'); pane.position.set(-3.6, 2.9, -5.7); g.add(pane);
    // window
    const win = box(2.4, 1.9, 0.2, 0.1, '#f4f1ea'); win.position.set(3.4, 3.1, -5.9); g.add(win);
    const sky = box(2.0, 1.5, 0.1, 0.05, '#9fd8ee'); sky.position.set(3.4, 3.1, -5.78); g.add(sky);
    const bar = box(0.1, 1.5, 0.12, 0.04, '#f4f1ea'); bar.position.set(3.4, 3.1, -5.72); g.add(bar);
    // plant
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.6, 24), clay('#c8693b')); pot.position.set(5.6, 0.3, -4.8); pot.castShadow = true; g.add(pot);
    for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), clay('#4f9a3a')); l.scale.set(0.6, 1.4, 0.6); l.position.set(5.6 + Math.cos(i * 1.3) * 0.2, 0.95 + (i % 2) * 0.2, -4.8 + Math.sin(i * 1.3) * 0.2); l.rotation.z = Math.cos(i * 1.3) * 0.5; l.castShadow = true; g.add(l); }
  }
  if (type === 'meadow') {
    const hills = [[-8, -10, 6, '#5aa53f'], [6, -11, 7, '#4f9a3a'], [0, -12, 5, '#67b548'], [-14, -9, 5, '#5aa53f'], [14, -9, 6, '#5aa53f']];
    for (const [x, z, r, c] of hills) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), clay(c)); m.scale.y = 0.45; m.position.set(x, 0, z); m.receiveShadow = true; g.add(m); }
    for (const [x, y] of [[-6, 7.5], [5, 8.5], [12, 7]]) {
      const cloud = new THREE.Group();
      for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.7 + (i % 2) * 0.3, 20, 14), clay('#ffffff', null, { emissive: '#dfeeff', emissiveIntensity: 0.6 })); s.position.set(i * 0.7 - 1.4, (i % 2) * 0.3, 0); cloud.add(s); }
      cloud.position.set(x, y, -12); g.add(cloud);
    }
    const sun = new THREE.Mesh(new THREE.SphereGeometry(1.2, 32, 16), new THREE.MeshBasicMaterial({ color: '#ffd54a' })); sun.position.set(-11, 10, -13); g.add(sun);
    for (let i = 0; i < 14; i++) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), clay(['#ff6b8b', '#ffd54a', '#ffffff', '#b28dff'][i % 4]));
      f.position.set(Math.sin(i * 2.4) * 7, 0.1, -2 - (i % 5) * 0.8); g.add(f);
    }
  }
  if (type === 'stage') {
    for (const sx of [-1, 1]) { const cur = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 9, 24), clay('#8e1b2c')); cur.position.set(sx * 7.5, 4.5, -5); cur.castShadow = true; g.add(cur); }
    const valance = box(18, 1.1, 0.6, 0.25, '#a32035'); valance.position.set(0, 7.6, -5.2); g.add(valance);
    const lip = box(18, 0.35, 1, 0.12, '#6b4024'); lip.position.set(0, 0.05, 3.5); g.add(lip);
  }
  if (type === 'night') {
    const moon = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshBasicMaterial({ color: '#f6efc9' })); moon.position.set(8, 8, -13); g.add(moon);
    for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.6, 16), clay('#1e3b33')); t.position.set(-9 + i * 3.6, 1.3, -9 - (i % 2)); g.add(t); }
  }
  return g;
}

export function applyLighting(lights, preset) {
  const P = {
    sunny: { hemi: ['#dff1ff', '#8a7558', 1.1], key: ['#fff4e0', 2.6], rim: ['#cfe6ff', 0.8], bg: '#bfe3f7', exp: 1.0 },
    warm: { hemi: ['#ffe6c7', '#6b4b33', 0.9], key: ['#ffcf94', 2.4], rim: ['#ffd9a8', 0.6], bg: '#3a2a22', exp: 1.05 },
    studio: { hemi: ['#ffffff', '#9aa3ad', 1.3], key: ['#ffffff', 1.9], rim: ['#ffffff', 1.0], bg: '#dfe7ef', exp: 1.0 },
    spooky: { hemi: ['#5161a8', '#120d1f', 0.7], key: ['#8fb6ff', 1.6], rim: ['#7cff9a', 1.4], bg: '#0d0f1e', exp: 1.0 },
    sunset: { hemi: ['#ffb38a', '#4a2a4a', 0.9], key: ['#ff9a5c', 2.6], rim: ['#ff6fa8', 1.0], bg: '#f4a273', exp: 1.0 },
  }[preset] || null;
  if (!P) return;
  lights.hemi.color.set(P.hemi[0]); lights.hemi.groundColor.set(P.hemi[1]); lights.hemi.intensity = P.hemi[2];
  lights.key.color.set(P.key[0]); lights.key.intensity = P.key[1];
  lights.rim.color.set(P.rim[0]); lights.rim.intensity = P.rim[1];
  return P;
}

function picTexture(img) {
  const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}

// Builds a set, then lays the person's own pictures over it:
//  opt.image      background picture (replaces the back wall / sky)
//  opt.bgFit      'fit' (shown once) | 'repeat' (repeats sideways) | 'stretch' (fills the width)
//  opt.bgSize     picture height in scene units, opt.bgY moves it up/down
//  opt.floorImage floor picture, opt.floorTile size of one tile (0 = stretch over the whole floor)
//  opt.hideProps  remove the set's decorations (door, window, plant, hills…)
export function buildBackdrop(type, opt = {}) {
  const g = buildSet(type, opt);
  const floor = g.getObjectByName('floor'), wall = g.getObjectByName('wall');
  if (opt.hideProps || type === 'custom') for (const c of [...g.children]) if (!['floor', 'wall', 'cove'].includes(c.name)) g.remove(c);
  if (opt.floorImage && floor) {
    const t = picTexture(opt.floorImage);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    const tile = opt.floorTile ?? 4;
    const asp = opt.floorImage.width / opt.floorImage.height;
    if (tile > 0) t.repeat.set(40 / tile, 40 / (tile / asp)); else t.repeat.set(1, 1);
    floor.material = clay('#ffffff', t);
    floor.material.normalScale.set(0.15, 0.15);
  }
  if (opt.image) {
    const z = wall ? wall.position.z : -6;
    if (wall) g.remove(wall);
    const img = opt.image, asp = img.width / img.height;
    const H = opt.bgSize || 12, fit = opt.bgFit || 'fit';
    const t = picTexture(img);
    let W = H * asp;
    if (fit === 'repeat') { const tw = W; W = 80; t.wrapS = THREE.RepeatWrapping; t.repeat.set(W / tw, 1); }
    if (fit === 'stretch') W = 80;
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t }));
    pic.position.set(0, H / 2 + (opt.bgY || 0) - 0.3, z + 0.01); pic.name = 'wall';
    g.add(pic);
    // plain colour behind it so the edges never show black
    if (fit === 'fit') { const back = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshBasicMaterial({ color: opt.wall || '#ffffff' })); back.position.set(0, 20, z - 0.05); back.name = 'wall-back'; g.add(back); }
  }
  return g;
}
