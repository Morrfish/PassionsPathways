/* Extraordinary Bricks: branching routes. Side paths split off the main route through doorways and rejoin it further on.
   Each one has its own challenge (a jump, stepping stones over a pit, a clockwork patrol, or a gate one hero can open)
   and a treasure at the far end. The main route is never blocked, so a side path is always a choice. */
(function (X) {
'use strict';
const T = THREE;

/* name, side (-1 left, +1 right), z where it starts (nearer the level start), z where it ends, challenge, treasure gate.
   xin (optional) moves the route's inner edge out past a thick wall; the doorway then becomes an arched tunnel through it. */
const ROUTES = {
  0: [
    { name: "Hunter's Trail", sd: -1, z1: 300, z2: 287, kind: 'patrol' },
    { name: "Servants' Passage", sd: 1, z1: 3, z2: -16, kind: 'gap', gate: 'target' },
    { name: "Curator's Corridor", sd: -1, z1: -88, z2: -108, kind: 'pit', gate: 'crack' },
    { name: 'Tomb Bypass', sd: -1, z1: -112, z2: -138, kind: 'patrol', gate: 'target' }
  ],
  1: [
    { name: 'Rose Garden Path', sd: -1, z1: 3, z2: -22, kind: 'gap', gate: 'crack' },
    { name: "Butler's Corridor", sd: 1, z1: -12, z2: -33, kind: 'patrol' },
    { name: 'Library Landing', sd: 1, z1: -55, z2: -67, kind: 'pit' }
  ],
  2: [
    { name: 'Rue des Chats', sd: 1, z1: 3, z2: -19, kind: 'pit', xin: 14, gate: 'crack' },
    { name: 'Bookstall Lane', sd: -1, z1: 3, z2: -10, kind: 'gap', xin: 14, gate: 'target' },
    { name: 'Cafe Terrace', sd: 1, z1: -73, z2: -82, kind: 'patrol', gate: 'crack' },
    { name: 'Sewer Grate Alley', sd: -1, z1: -83, z2: -95, kind: 'gap', gate: 'target' }
  ],
  3: [
    { name: 'Harbour Walk', sd: 1, z1: 3, z2: -24, kind: 'pit', open: true, gate: 'target' },
    { name: 'Fish Market Row', sd: 1, z1: -45, z2: -71, kind: 'patrol', open: true, gate: 'crack' }
  ],
  4: [
    { name: 'Frozen Gully', sd: -1, z1: 4, z2: -15, kind: 'pit' },
    { name: 'Supply Tunnel', sd: -1, z1: -19, z2: -30, kind: 'gap', gate: 'crack' },
    { name: 'Boiler Bypass', sd: 1, z1: -68, z2: -83, kind: 'patrol', gate: 'target' }
  ]
};

function label(W, text, x, y, z) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(30,20,12,0.82)'; g.fillRect(8, 18, 496, 92);
  g.strokeStyle = '#e8c860'; g.lineWidth = 6; g.strokeRect(8, 18, 496, 92);
  g.fillStyle = '#fff2d0'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = 50; g.font = `bold ${fs}px Georgia, serif`; while (g.measureText(text).width > 460) { fs -= 2; g.font = `bold ${fs}px Georgia, serif`; }
  g.fillText(text, 256, 66);
  const sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }));
  sp.position.set(x, y, z); sp.scale.set(3.2, 0.8, 1); W.root.add(sp); return sp;
}
function floorColor(W, x, y, z) {
  let best = null;
  W.root.children.forEach(m => { const b = m.userData && m.userData.box; if (!b || !m.userData.solid) return; if (Math.abs(b.y + b.h - y) < 0.06 && Math.abs(x - b.x) <= b.w / 2 && Math.abs(z - b.z) <= b.d / 2) best = b.color; });
  return best || '#8a8a8a';
}
function wallColor(W, x, y, z) {
  let best = null;
  W.root.children.forEach(m => { const b = m.userData && m.userData.box; if (!b || !m.userData.solid) return; if (y > b.y && y < b.y + b.h && Math.abs(x - b.x) <= b.w / 2 + 0.05 && Math.abs(z - b.z) <= b.d / 2) best = b.color; });
  return best || '#6a5a4a';
}
const hit = (W, x1, y1, z1, x2, y2, z2) => W.solids.some(s => s.on && s.max.x > x1 && s.min.x < x2 && s.max.y > y1 && s.min.y < y2 && s.max.z > z1 && s.min.z < z2);

function branch(W, G, r, idx) {
  const sd = r.sd, gy = W.groundAt(sd * 5, r.z1 - 2, 50);
  if (!isFinite(gy) || Math.abs(W.groundAt(sd * 5, r.z2 + 2, 50) - gy) > 0.05) return false;
  const xin = r.xin || (r.open ? 7.5 : 8.0), xout = r.xout || xin + 8.5;   // route floor spans |x| from xin to xout
  const ax = Math.min(sd * xin, sd * xout), bx = Math.max(sd * xin, sd * xout), cx = (ax + bx) / 2, wid = xout - xin;
  if (hit(W, ax + 0.05, gy + 0.05, r.z2, bx - 0.05, gy + 6, r.z1)) return false;   // something is already there
  const fc = floorColor(W, sd * 5, gy, r.z1 - 2), wc = r.open ? '#d8ccb8' : wallColor(W, sd * 7.5, gy + 1, r.z1 - 2);
  const dA = r.z1 - 2, dB = r.z2 + 2;                     // doorways
  const len = r.z1 - r.z2, mid = (r.z1 + r.z2) / 2;
  // ---- the way in and out ----
  if (r.open) {
    // a stone balustrade between the main floor and the terrace, with gaps at both ends
    const bal = (za, zb) => { if (za - zb > 0.3) W.box(sd * 7.75, gy, (za + zb) / 2, 0.5, 0.9, za - zb, '#e8e0d0'); };
    bal(r.z1, dA + 1.3); bal(dA - 1.3, dB + 1.3); bal(dB - 1.3, r.z2);
    for (let z = r.z1 - 0.5; z > r.z2; z -= 2.5) if (Math.abs(z - dA) > 1.6 && Math.abs(z - dB) > 1.6) W.deco(new T.SphereGeometry(0.22, 8, 6), '#e8e0d0', sd * 7.75, gy + 1.1, z, 'plain');
  } else {
    const xc = xin + 0.6;                                 // how far out the doorway is cut
    [dA, dB].forEach(z => {
      const top = W.groundAt(sd * 7.7, z, gy + 30);       // height of the wall being cut through
      W.cut(sd > 0 ? 6.8 : -xc, z - 1.25, sd > 0 ? xc : -6.8, z + 1.25, gy + 0.05);
      if (r.xin) {
        // a thick wall: put the brickwork back above the opening so it reads as an arched tunnel
        const h = Math.max(0.8, top - gy - 3.2), w = xc - 6.8;
        W.slab(sd > 0 ? 6.8 : -xc, z - 1.25, sd > 0 ? xc : -6.8, z + 1.25, gy, fc, 1);   // the wall stood over nothing
        W.box(sd * (6.8 + w / 2), gy + 3.2, z, w, h, 2.9, wc);
        W.box(sd * 7.0, gy + 3.2, z, 0.5, 0.6, 2.9, '#e8e0d0', { solid: false });
        W.box(sd * (xc - 0.2), gy + 3.2, z, 0.5, 0.6, 2.9, '#e8e0d0', { solid: false });
        W.lampPost(sd * (xin + 0.5), z + (z === dA ? -1.6 : 1.6), gy);
      } else W.box(sd * 7.5, gy + 3.2, z, 1.2, 0.8, 2.9, '#e8e0d0', { solid: false });   // a lintel so it reads as a door
    });
  }
  // ---- floor (with the challenge cut into it) ----
  const slab = (za, zb) => { if (za - zb > 0.05) W.slab(ax, za, bx, zb, gy, fc, 1); };
  if (r.kind === 'gap') {
    const g1 = mid + 1.6, g2 = mid - 1.6;                 // a 3.2 gap: one good jump
    slab(r.z1, g1); slab(g2, r.z2);
    W.studLine(cx, g1 - 0.2, cx, g2 + 0.2, 4, gy + 1.6, 25);
  } else if (r.kind === 'pit') {
    const p1 = mid + 3.5, p2 = mid - 3.5;                 // a 7 long pit with stepping stones
    slab(r.z1, p1); slab(p2, r.z2);
    [[-1.5, mid + 1.5], [1.5, mid - 1.5]].forEach(([dx, z], k) => { W.box(cx + dx * sd, gy - 3, z, 2.4, 3, 2.4, k ? '#7a6a5a' : '#8a7a6a'); W.stud(cx + dx * sd, gy + 0.5, z, 100); });
  } else slab(r.z1, r.z2);
  // ---- walls ----
  if (!r.open) {
    W.box(sd * (xout + 0.4), gy, mid, 0.8, 3.2, len + 0.8, wc);
    W.box(cx, gy, r.z1 + 0.4, wid + 1.6, 3.2, 0.8, wc); W.box(cx, gy, r.z2 - 0.4, wid + 1.6, 3.2, 0.8, wc);
  } else {
    for (let z = r.z1 - 2; z > r.z2; z -= 6) W.lampPost(sd * (xout - 0.6), z, gy);
    W.box(cx, gy, r.z1 + 0.25, wid, 0.9, 0.5, '#e8e0d0'); W.box(cx, gy, r.z2 - 0.25, wid, 0.9, 0.5, '#e8e0d0');
  }
  label(W, r.name, sd * 6, gy + 3.9, dA + (r.open ? 0 : 0));
  // ---- the challenge's extras ----
  if (r.kind === 'patrol') {
    W.enemy('constable', cx - 1.5 * sd, mid + 2); W.enemy(Math.random() < 0.5 ? 'rifleman' : 'constable', cx + 1.5 * sd, mid - 2);
    ['crate', 'barrel', 'crate'].forEach((t, k) => W.breakable(t, sd * (xout - 1.2), mid + 3 - k * 3));
  } else {
    W.breakable('crate', sd * (xout - 1.2), r.z1 - 3.5); W.breakable('barrel', sd * (xin + 1.2), r.z1 - 4.5);
  }
  W.studLine(cx, dA - 1, cx, r.kind === 'gap' ? mid + 2.2 : r.kind === 'pit' ? mid + 4.1 : mid + 3.5, 6, gy, 10);
  W.studLine(cx, r.kind === 'pit' ? mid - 4.1 : mid - 2.2, cx, dB + 1, 5, gy, 10);
  // ---- the treasure nook at the far end, outside the walking line ----
  const tz = dB + 0.2, tx = sd * (xout - 1.4);
  W.breakable('trophy', tx, tz - 1.2, { value: 1200 });
  W.stud(tx, gy + 0.6, tz + 0.4, 1000);
  if (r.gate === 'target') {
    const id = 'branchgate' + idx;
    W.door(id, sd * (xout - 1.7), tz + 1.2, 3.2, 2.4, { y: gy, color: '#3a3a3a' });
    W.box(sd * (xout - 3.6), gy, tz - 0.3, 0.6, 2.4, 3.6, wc === '#d8ccb8' ? '#c8bca8' : wc);
    W.target(sd * (xout - 1.7), gy + 3.2, tz + 1.2, id);
  } else if (r.gate === 'crack') {
    W.cracked(sd * (xout - 1.7), gy, tz + 1.2, 3.2, 2.4, 0.6, { value: 400 });
    W.box(sd * (xout - 3.6), gy, tz - 0.3, 0.6, 2.4, 3.6, wc === '#d8ccb8' ? '#c8bca8' : wc);
  }
  if (Math.random() < 0.6) W.heart(cx, gy + 0.6, mid);
  W.branches = W.branches || []; W.branches.push({ name: r.name, sd, z1: r.z1, z2: r.z2, gy, dA, dB, cx, kind: r.kind, gate: r.gate || null });
  return true;
}

Object.keys(ROUTES).forEach(i => {
  const lv = X.LEVELS[i]; if (!lv) return;
  const old = lv.build;
  lv.build = (W, G) => {
    const cfg = old(W, G) || {};
    W.branches = [];
    ROUTES[i].forEach((r, k) => { try { branch(W, G, r, i * 10 + k); } catch (e) { console.warn('branch', r.name, e); } });
    return cfg;
  };
});
X.ROUTES = ROUTES;
})(window.XB);
