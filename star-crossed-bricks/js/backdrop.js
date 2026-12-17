/* Star-Crossed Bricks: the backdrop behind every level, so there is never an empty patch of plain colour.
   A sky dome (brick clouds by day, stars and a moon by night, a brick vault indoors) with Verona's skyline
   on the horizon, and a brick landscape far below the open edges. */
(function (X) {
'use strict';
const T = THREE;

function lum(hex) { const c = new T.Color(hex); return 0.3 * c.r + 0.59 * c.g + 0.11 * c.b; }
function mix(a, b, t) { const c = new T.Color(a); c.lerp(new T.Color(b), t); return '#' + c.getHexString(); }

const skyCache = {};
function skyTex(th) {
  const sky = th.sky || '#6a8ac0', fog = th.fog || sky;
  const kind = th.dome || (lum(sky) < 0.15 ? 'night' : 'day');
  const key = kind + sky + fog;
  if (skyCache[key]) return skyCache[key];
  const c = document.createElement('canvas'); c.width = 2048; c.height = 512;
  const g = c.getContext('2d'), Wd = 2048, H = 512, hz = 256;
  let seed = 7; const r = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  // wrap-around drawing helper
  const wrap = (x, w, f) => { f(x); if (x + w > Wd) f(x - Wd); if (x < 0) f(x + Wd); };

  if (kind === 'indoor' || kind === 'tomb') {
    // a brick vault: rows of dark bricks, arches, and warm lights (or cold ones in the tomb)
    const base = kind === 'indoor' ? '#3a2418' : '#1c1e26';
    g.fillStyle = base; g.fillRect(0, 0, Wd, H);
    for (let row = 0; row < 32; row++) for (let x = (row % 2) * -32; x < Wd; x += 64) {
      g.fillStyle = mix(base, kind === 'indoor' ? '#6a4028' : '#3a3e4a', 0.2 + r() * 0.45); g.fillRect(x + 2, row * 16 + 2, 60, 12);
    }
    for (let a = 0; a < 12; a++) {
      const x = a * Wd / 12 + 40, w = Wd / 12 - 80;
      g.fillStyle = kind === 'indoor' ? 'rgba(20,10,4,0.75)' : 'rgba(0,0,6,0.8)';
      g.beginPath(); g.moveTo(x, H); g.lineTo(x, hz - 40); g.arc(x + w / 2, hz - 40, w / 2, Math.PI, 0); g.lineTo(x + w, H); g.fill();
      g.strokeStyle = kind === 'indoor' ? '#8a6040' : '#4a4e5a'; g.lineWidth = 6; g.stroke();
      const lx = x + w / 2, ly = hz - 110;
      const gr = g.createRadialGradient(lx, ly, 2, lx, ly, 60);
      gr.addColorStop(0, kind === 'indoor' ? 'rgba(255,200,120,0.9)' : 'rgba(150,180,255,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(lx - 60, ly - 60, 120, 120);
    }
    g.fillStyle = fog; g.globalAlpha = 0.55; g.fillRect(0, hz + 40, Wd, H); g.globalAlpha = 1;
  } else {
    // sky gradient: deeper at the top, the fog colour at the horizon so distant bricks fade into it
    const top = kind === 'night' ? mix(sky, '#000010', 0.4) : mix(sky, '#2a5aa8', lum(sky) > 0.6 ? 0.35 : 0.15);
    const gr = g.createLinearGradient(0, 0, 0, hz);
    gr.addColorStop(0, top); gr.addColorStop(0.75, mix(sky, fog, 0.4)); gr.addColorStop(1, fog);
    g.fillStyle = gr; g.fillRect(0, 0, Wd, hz); g.fillStyle = fog; g.fillRect(0, hz, Wd, H - hz);
    if (kind === 'night') {
      for (let i = 0; i < 420; i++) { const x = r() * Wd, y = r() * (hz - 30), s = r() < 0.12 ? 3 : 2; g.fillStyle = `rgba(255,255,${200 + Math.floor(r() * 55)},${0.4 + r() * 0.6})`; g.fillRect(x, y, s, s); }
      // a round brick moon with studs
      const mx = 1300, my = 90, mr = 38;
      const mg = g.createRadialGradient(mx, my, mr, mx, my, mr * 3); mg.addColorStop(0, 'rgba(255,250,220,0.35)'); mg.addColorStop(1, 'rgba(255,250,220,0)');
      g.fillStyle = mg; g.fillRect(mx - mr * 3, my - mr * 3, mr * 6, mr * 6);
      g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(mx, my, mr, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.08)'; [[-12, -10], [12, -10], [-12, 12], [12, 12]].forEach(([dx, dy]) => { g.beginPath(); g.arc(mx + dx, my + dy, 9, 0, Math.PI * 2); g.fill(); });
    } else {
      // brick-built clouds: stacks of rounded white bricks with studs on top
      const cloud = kind === 'day' ? '#ffffff' : mix('#ffffff', fog, 0.35);
      for (let i = 0; i < 22; i++) {
        const cx = r() * Wd, cy = 50 + r() * 150, n = 3 + Math.floor(r() * 4), bw = 36 + r() * 20;
        for (let row = 0; row < 3; row++) {
          const cnt = n - row, x0 = cx - cnt * bw / 2 + (row % 2) * bw * 0.3, y = cy - row * 18;
          for (let k = 0; k < cnt; k++) wrap(x0 + k * bw, bw, xx => {
            g.fillStyle = cloud; g.globalAlpha = 0.92; g.fillRect(xx, y, bw - 2, 18);
            g.fillStyle = 'rgba(0,0,0,0.07)'; g.fillRect(xx, y + 14, bw - 2, 4);
            g.fillStyle = cloud; for (let sx = 6; sx < bw - 8; sx += 14) g.fillRect(xx + sx, y - 4, 9, 4);
            g.globalAlpha = 1;
          });
        }
      }
    }
    // Verona on the horizon: hills, cypresses, towers and domes, fading into the haze
    const far = mix(fog, kind === 'night' ? '#000000' : '#3a4a5a', kind === 'night' ? 0.45 : 0.28);
    const near = mix(fog, kind === 'night' ? '#000000' : '#2a3a2a', kind === 'night' ? 0.6 : 0.42);
    g.fillStyle = far;
    g.beginPath(); g.moveTo(0, hz);
    for (let x = 0; x <= Wd; x += 16) g.lineTo(x, hz - 28 - 22 * Math.sin(x / 140) - 14 * Math.sin(x / 47 + 1));
    g.lineTo(Wd, hz); g.fill();
    g.fillStyle = near;
    for (let x = 0; x < Wd; ) {
      const w = 18 + r() * 40, h = 10 + r() * 26, kindB = r();
      g.fillRect(x, hz - h, w, h);
      if (kindB < 0.12) { g.fillRect(x + w / 2 - 6, hz - h - 46, 12, 46); g.fillRect(x + w / 2 - 9, hz - h - 50, 18, 6); } // tower
      else if (kindB < 0.2) { g.beginPath(); g.arc(x + w / 2, hz - h, w / 2.2, Math.PI, 0); g.fill(); } // dome
      else if (kindB < 0.45) { g.beginPath(); g.moveTo(x, hz - h); g.lineTo(x + w / 2, hz - h - 10); g.lineTo(x + w, hz - h); g.fill(); } // roof
      if (r() < 0.35) { const cx = x + w + 4; g.beginPath(); g.ellipse(cx, hz - 24, 5, 24, 0, 0, Math.PI * 2); g.fill(); } // cypress
      if (kind === 'night' && r() < 0.5) { g.fillStyle = 'rgba(255,200,110,0.85)'; g.fillRect(x + 4 + r() * (w - 10), hz - h + 4 + r() * (h - 10), 3, 4); g.fillStyle = near; }
      x += w + r() * 10;
    }
  }
  const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping;
  return (skyCache[key] = t);
}

// the sky dome follows whichever camera is drawing it, so it works in split screen too
function dome(W, th) {
  if (W.skyDome && W.skyDome.parent === W.root) { W.skyDome.material.map = skyTex(th); W.skyDome.material.needsUpdate = true; return; }
  const geo = new T.SphereGeometry(300, 48, 24);
  const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: skyTex(th), side: T.BackSide, fog: false, depthWrite: false }));
  m.renderOrder = -10; m.frustumCulled = false;
  m.onBeforeRender = (r, s, cam) => { m.position.copy(cam.position); m.updateMatrixWorld(); };
  W.root.add(m); W.skyDome = m;
}

// far below the open edges: a brick landscape of fields, rooftops and trees, well under the fall line
function landscape(W, th) {
  if (W.landRoot === W.root) return; // a mid-level change of light keeps the same landscape
  let x1 = 1e9, x2 = -1e9, z1 = 1e9, z2 = -1e9;
  W.solids.forEach(s => { if (!s.on || s.max.y < -4) return; x1 = Math.min(x1, s.min.x); x2 = Math.max(x2, s.max.x); z1 = Math.min(z1, s.min.z); z2 = Math.max(z2, s.max.z); });
  if (x1 > x2) return;
  W.landRoot = W.root;
  const y = (W.killY || -8) - 1.2, pad = 70;
  const kind = th.dome === 'indoor' || th.dome === 'tomb' ? 'flag' : 'lawn';
  const night = lum(th.sky || '#888') < 0.15;
  const ground = kind === 'flag' ? (th.dome === 'tomb' ? '#3a3c44' : '#5a4434') : night ? '#3a5a34' : '#6a9a44';
  X.texPlane(W, x2 - x1 + pad * 2, z2 - z1 + pad * 2, ground, (x1 + x2) / 2, y, (z1 + z2) / 2, kind);
  // scenery on it, only where it can be seen (not right under the level)
  let seed = 11; const r = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const under = (x, z) => W.solids.some(s => s.on && s.max.y > -1 && x > s.min.x - 2 && x < s.max.x + 2 && z > s.min.z - 2 && z < s.max.z + 2);
  const roofs = ['#b8502a', '#c8643a', '#a8442a'], walls = ['#e8d0a0', '#d8b888', '#f0dcb0', '#c8a878'];
  const box = (w, h, d) => X.brickGeo(w, h, d);
  for (let i = 0; i < 260; i++) {
    const x = x1 - pad + r() * (x2 - x1 + pad * 2), z = z1 - pad + r() * (z2 - z1 + pad * 2);
    if (under(x, z)) continue;
    const k = W.kit(x, y, z, Math.floor(r() * 4) * Math.PI / 2), t = r();
    if (kind === 'flag') {
      if (t < 0.5) k.add(box(1 + r() * 2, 0.6 + r() * 2.4, 1 + r() * 2), mix(ground, '#000000', 0.15 + r() * 0.2), 'side', 0, 0.6, 0);
      continue;
    }
    if (t < 0.35) { // a little house with a tiled roof
      const w = 3 + r() * 3, d = 3 + r() * 3, h = 2 + r() * 3;
      k.add(box(w, h, d), walls[Math.floor(r() * walls.length)], 'side', 0, h / 2, 0)
        .add(box(w + 0.4, 0.6, d + 0.4), roofs[Math.floor(r() * roofs.length)], 'top', 0, h + 0.3, 0)
        .add(box(w * 0.6, 0.5, d * 0.6), roofs[Math.floor(r() * roofs.length)], 'top', 0, h + 0.85, 0);
    } else if (t < 0.6) { // a round tree
      const s = 1.2 + r() * 1.2;
      k.add(box(0.5, 1.4, 0.5), '#6a4a2a', 'side', 0, 0.7, 0).add(new T.SphereGeometry(s, 7, 5), mix('#3a7a2a', '#5a9a3a', r()), 'leaf', 0, 1.4 + s * 0.8, 0);
    } else if (t < 0.8) { // a cypress
      const h = 3 + r() * 3;
      k.add(new T.ConeGeometry(0.7, h, 6), '#2a5a2a', 'leaf', 0, h / 2 + 0.3, 0);
    } else { // a field strip or a hedge
      k.add(box(4 + r() * 6, 0.3, 1.2 + r() * 2), r() < 0.5 ? '#a8a040' : '#5a8a30', 'top', 0, 0.15, 0);
    }
  }
  W.flushBatch();
}

X.backdrop = function (W, th) {
  th = th || {};
  try { dome(W, th); landscape(W, th); } catch (e) { console.error(e); }
};
})(window.XB);
