/* Star-Crossed Bricks: branching routes inside the story levels.
   In a few long stretches of each level, a doorway opens off the main street into a second route that runs
   alongside it and comes back out further on: a back alley, a hedge path, a servants' passage, or a high road
   along ledges. Both ends of a route sit between the same two gates or puzzles, so a route is a real choice of
   way, never a way to skip a puzzle or a story scene. Each route has its own studs, a big blue stud and things to
   smash. */
(function (X) {
'use strict';
const T = THREE;
const L = X.LEVELS;

// side: -1 left, 1 right. zA: the way in (nearer the start), zB: the way out. edge: half width of the main floor
const ROUTES = [
  [{ side: 1, zA: 3, zB: -18, kind: 'hedge', edge: 9 }, { side: -1, zA: -88, zB: -98, kind: 'alley', edge: 7 }],
  [{ side: -1, zA: -27.5, zB: -47, kind: 'passage', edge: 7 }],
  [{ side: -1, zA: -26.5, zB: -38, kind: 'alley', edge: 7 }, { side: -1, zA: 280, zB: 258, kind: 'hedge', edge: 12 }],
  [{ side: 1, zA: -46, zB: -80, kind: 'high', edge: 7 }, { side: -1, zA: 4, zB: -12, kind: 'alley', edge: 7 }],
  [{ side: 1, zA: -56, zB: -76, kind: 'high', edge: 7 }, { side: -1, zA: -119, zB: -131, kind: 'hedge', edge: 9 }]
];
const LOOK = {
  alley: { floor: '#a89880', wall: '#c8a888' },
  hedge: { floor: '#5a8a34', wall: '#2f6a2f' },
  passage: { floor: '#8a6a4a', wall: '#8a5a30' },
  high: { floor: '#b8a890', wall: '#c8a888' }
};

function solidAt(W, x, z, y) { return W.solids.some(s => s.on && x > s.min.x && x < s.max.x && z > s.min.z && z < s.max.z && y > s.min.y && y < s.max.y); }
function blk(W, x1, z1, x2, z2, top, color, bottom) {
  bottom = bottom == null ? 0 : bottom;
  return W.box((x1 + x2) / 2, bottom, (z1 + z2) / 2, Math.abs(x2 - x1), top - bottom, Math.abs(z2 - z1), color);
}

function route(W, lv, r) {
  const s = r.side, look = LOOK[r.kind], wide = r.kind === 'high' ? 6 : 5;
  // how deep are the houses or walls on this side? walk out from the street until there is room
  let x0 = r.edge;
  for (const z of [r.zA, r.zB, (r.zA + r.zB) / 2]) {
    let x = r.edge + 0.1, seen = false;
    while (x < r.edge + 16) { const hit = solidAt(W, s * x, z, 1.5); if (hit) seen = true; else if (seen) break; x += 0.25; }
    x0 = Math.max(x0, seen ? x : r.edge);
  }
  x0 = Math.ceil(x0 * 2) / 2;
  const xa = s * x0, xb = s * (x0 + wide), zTop = r.zA + 1.5, zBot = r.zB - 1.5;
  // the lane must be empty
  for (let z = zBot + 0.5; z < zTop; z += 1) for (let k = 0.5; k < wide; k += 1) if (solidAt(W, s * (x0 + k), z, 1.2)) { console.warn('route blocked', lv, r); return; }
  // doorways through to the street, with floor under them
  [r.zA, r.zB].forEach(z => {
    W.cut(s * (r.edge - 0.1), z - 1.4, s * (x0 + 0.1), z + 1.4);
    W.slab(s * (r.edge - 0.2), z - 1.5, s * (x0 + 0.2), z + 1.5, 0, look.floor);
    W.box(s * (r.edge + 0.6), 3, z, Math.min(1, x0 - r.edge), 0.3, 3.4, '#d8c8a8', { solid: false });
  });
  // the lane: floor, an outer wall, end walls
  W.slab(Math.min(xa, xb), zBot, Math.max(xa, xb), zTop, 0, look.floor);
  blk(W, Math.min(xb, xb + s), zBot - 1, Math.max(xb, xb + s), zTop + 1, 5, look.wall);
  blk(W, Math.min(xa, xb), zTop, Math.max(xa, xb), zTop + 1, 5, look.wall);
  blk(W, Math.min(xa, xb), zBot - 1, Math.max(xa, xb), zBot, 5, look.wall);
  const mid = s * (x0 + wide / 2), len = r.zA - r.zB;
  W.studLine(mid, r.zA - 1, mid, r.zB + 1, Math.max(4, Math.round(len / 2)), 0, 10);
  if (r.kind === 'high') {
    // a high road: steps up, a ledge along the outer wall with gaps to jump, steps down
    const lx1 = s * (x0 + 3.2), lx2 = s * (x0 + wide);
    const segs = [[r.zA - 3, r.zA - 3 - (len - 6) * 0.35], [r.zA - 3 - (len - 6) * 0.35 - 2.4, r.zA - 3 - (len - 6) * 0.65 - 2.4], [r.zA - 3 - (len - 6) * 0.65 - 4.8, r.zB + 3]];
    segs.forEach(([z1, z2], k) => { if (z1 - z2 > 1) { blk(W, Math.min(lx1, lx2), z2, Math.max(lx1, lx2), z1, 2.4 + k * 0.6, '#d8c0a0'); W.studLine((lx1 + lx2) / 2, z1 - 0.5, (lx1 + lx2) / 2, z2 + 0.5, Math.max(2, Math.round((z1 - z2) / 1.5)), 2.4 + k * 0.6, 25); } });
    [0.8, 1.6].forEach((t, k) => blk(W, Math.min(lx1, lx2), r.zA - 1.2 - k, Math.max(lx1, lx2), r.zA - 0.2 - k, t, '#c8b090'));
    [0.9, 1.8].forEach((t, k) => blk(W, Math.min(lx1, lx2), r.zB + 0.2 + k, Math.max(lx1, lx2), r.zB + 1.2 + k, t, '#c8b090'));
    W.stud((lx1 + lx2) / 2, 3.6 + 0.5, segs[2][1] + 1.2, 1000);
  } else {
    W.stud(mid, 0.5, r.zB + (len > 14 ? len / 2 : 1), 1000);
    // something to climb in the middle of longer lanes
    if (len > 14) { blk(W, s * (x0 + 0.6), r.zA - len / 2 - 1, s * (x0 + 2.4), r.zA - len / 2 + 1, 1.2, r.kind === 'hedge' ? '#2f6a2f' : '#a07040'); W.stud(s * (x0 + 1.5), 1.7, r.zA - len / 2, 100); }
  }
  // a little character to each kind of route
  if (r.kind === 'alley' || r.kind === 'high') {
    for (let z = r.zA - 3; z > r.zB + 2; z -= 5) { // washing lines overhead
      const y = 4.4;
      W.bAdd(new T.CylinderGeometry(0.02, 0.02, wide, 4), '#5a4a3a', 'plain', mid, y, z, 0, 1, 1, 1, 0, Math.PI / 2);
      for (let k = 0; k < 4; k++) W.bAdd(new T.BoxGeometry(0.6, 0.7, 0.04), X.pick(['#f4f0e8', '#c83a3a', '#3a6ac8', '#e8c040']), 'plain', mid + s * (k - 1.5) * 1.1, y - 0.4, z, 0, 1, 1, 1);
    }
  }
  if (r.kind === 'passage') for (let z = r.zA - 2; z > r.zB + 1; z -= 4) W.wallLamp(xb - s * 0.05, 2.4, z, s);
  if (len > 18 && r.kind !== 'passage') { W.enemy('guard', mid, r.zA - len * 0.45); }
  W.hintZone(r.zA + 3, `There's a <b>${{ alley: 'back alley', hedge: 'garden path', passage: "servants' passage", high: 'high road' }[r.kind]}</b> through the doorway on the ${s < 0 ? 'left' : 'right'}. Take either way!`, r.zA - 1);
}

L.forEach((lv, i) => {
  const old = lv.build;
  lv.build = (W, G) => { const cfg = old(W, G) || {}; (ROUTES[i] || []).forEach(r => { try { route(W, i, r); } catch (e) { console.error(e); } }); return cfg; };
});
})(window.XB);
