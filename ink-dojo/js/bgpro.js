// Ink Dojo — detailed background stamps (thin even lines, ¾ views, hatched shadow sides, small details)
// and character stamps (hair, clothing trims). Same rules as bgtips.js: draw a black mask in a 128 box,
// R() is seeded per variant, ground stamps stand on the bottom edge. Path brushes (angleFollow) are drawn
// along the x axis, centred on y = 64, and tile left-to-right.

const T = 128;
const line = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.stroke(); };
const path = (g, p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.closePath(); };
const knock = (g, fn) => { g.save(); g.globalCompositeOperation = 'destination-out'; fn(); g.fill(); g.restore(); };   // clear the area so things behind don't show through
const rnd = (R, a, b) => a + R()*(b - a);

// parallel lines at angle `ang`, `gap` apart, clipped to the path that `clip()` builds
function hatch(g, clip, ang, gap, lw){
  g.save(); clip(); g.clip(); g.lineWidth = lw;
  const c = Math.cos(ang), s = Math.sin(ang), L = T*1.5;
  g.beginPath(); for (let d = -L; d <= L; d += gap){ const x = 64 - s*d, y = 64 + c*d; g.moveTo(x - c*L, y - s*L); g.lineTo(x + c*L, y + s*L); } g.stroke();
  g.restore();
}
function win(g, x, y, w, h, R){ // a window with a frame, a sash line and a sill
  g.lineWidth = .7; g.strokeRect(x, y, w, h); g.lineWidth = .35; g.strokeRect(x + .9, y + .9, w - 1.8, h - 1.8);
  line(g, x + w/2, y + .9, x + w/2, y + h - .9); g.lineWidth = .8; line(g, x - .8, y + h + .9, x + w + .8, y + h + .9);
  if (R && R() < .35){ g.lineWidth = .3; for (let k = 1; k < 4; k++) line(g, x + 1, y + k*h/4, x + w/2 - .5, y + k*h/4); } // a blind pulled half down
}
function quad(g, a, b, c, d){ g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); }
function scallopPath(g, cx, cy, rx, ry, bulges){
  const n = bulges.length; g.beginPath();
  for (let k = 0; k < n; k++){
    const a0 = k/n*Math.PI*2, a1 = (k + 1)/n*Math.PI*2, am = (a0 + a1)/2, b = bulges[k];
    if (!k) g.moveTo(cx + Math.cos(a0)*rx, cy + Math.sin(a0)*ry);
    g.quadraticCurveTo(cx + Math.cos(am)*rx*b, cy + Math.sin(am)*ry*b, cx + Math.cos(a1)*rx, cy + Math.sin(a1)*ry);
  }
  g.closePath();
}
// one clump of foliage: white inside (covers clumps behind it), scalloped outline, hatched on the shadow
// (lower-right) side, a few leaf ticks on the lit side
function clump(g, cx, cy, r, R){
  const bul = Array.from({length: 9 + Math.floor(R()*3)}, () => 1.12 + R()*.1), shape = () => scallopPath(g, cx, cy, r, r*.82, bul);
  shape(); g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(); g.restore();
  g.save(); shape(); g.clip(); g.beginPath(); g.rect(0, 0, T, T); g.ellipse(cx - r*.32, cy - r*.3, r*.8, r*.64, 0, 0, 7); g.clip('evenodd');
  g.lineWidth = .32; g.beginPath(); for (let d = -2*T; d < 2*T; d += 1.35){ g.moveTo(d, 0); g.lineTo(d + T, T); } g.stroke(); g.restore();
  g.lineWidth = .9; shape(); g.stroke();
  g.lineWidth = .45; for (let k = 0; k < 4; k++){ const a = rnd(R, Math.PI*.9, Math.PI*1.6), d = rnd(R, .2, .7)*r, x = cx + Math.cos(a)*d, y = cy + Math.sin(a)*d*.8; g.beginPath(); g.arc(x, y, r*.16, Math.PI*.2, Math.PI*.8); g.stroke(); }
}

export const PRO_TIPS = {
  // ------------------------------------------------------------ buildings (¾ view, eye level low)
  tower(g, R){
    const H = 112, Dv = 170, x0 = rnd(R, 10, 16), x1 = rnd(R, 66, 76), top = rnd(R, 12, 24), sd = rnd(R, 24, 34);
    const S = (y, d) => [x1 + d, y + (H - y)*d/Dv];
    const side = () => quad(g, [x1, top], S(top, sd), S(T + 2, sd), [x1, T + 2]);
    g.lineWidth = 1.2; g.strokeRect(x0, top, x1 - x0, T - top + 4); side(); g.stroke();
    hatch(g, side, Math.PI/2, 1.25, .32);
    const n = 4 + Math.floor(R()*3), cw = (x1 - x0 - 4)/n;
    for (let y = top + 7; y < T - 22; y += 7.5){
      g.lineWidth = .3; line(g, x0, y - 1.8, x1, y - 1.8);
      for (let k = 0; k < n; k++) win(g, x0 + 2 + k*cw + cw*.16, y, cw*.68, 4.2, R);
      for (let j = 0; j < 2; j++){ const d0 = sd*(.14 + j*.46), d1 = d0 + sd*.3; quad(g, S(y, d0), S(y, d1), S(y + 4.2, d1), S(y + 4.2, d0)); g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(); g.restore(); g.lineWidth = .5; g.stroke(); }
    }
    g.lineWidth = .6; line(g, x0, top + 2.2, x1, top + 2.2, ...S(top + 2.2, sd));
    // rooftop: water tank on legs, AC units and a railing
    const tx = rnd(R, x0 + 4, x1 - 20); g.lineWidth = .6;
    line(g, tx + 2, top, tx + 2, top - 5); line(g, tx + 10, top, tx + 10, top - 5); line(g, tx + 2, top - 3, tx + 10, top - 5);
    g.strokeRect(tx, top - 13, 12, 8); g.beginPath(); g.ellipse(tx + 6, top - 13, 6, 1.4, 0, 0, 7); g.stroke();
    for (let k = 0; k < 2; k++){ const ax = rnd(R, x0 + 2, x1 - 9); g.strokeRect(ax, top - 4.5, 7, 4.5); g.beginPath(); g.arc(ax + 2.4, top - 2.2, 1.3, 0, 7); g.stroke(); }
    g.lineWidth = .35; line(g, x1 - 16, top - 4, x1, top - 4, ...S(top - 4, sd)); for (let x = x1 - 16; x <= x1; x += 2.5) line(g, x, top, x, top - 4);
    // entrance with a canopy
    const m = (x0 + x1)/2; g.lineWidth = .9; g.strokeRect(m - 15, T - 18, 30, 2.2);
    g.lineWidth = .6; g.strokeRect(m - 10, T - 15.5, 20, 16); line(g, m, T - 15.5, m, T); g.lineWidth = .35; line(g, m - 2, T - 9, m - 2, T - 5); line(g, m + 2, T - 9, m + 2, T - 5);
  },
  apartment(g, R){
    const H = 112, Dv = 170, x0 = rnd(R, 6, 10), x1 = rnd(R, 84, 92), top = rnd(R, 10, 20), sd = rnd(R, 20, 28);
    const S = (y, d) => [x1 + d, y + (H - y)*d/Dv];
    const side = () => quad(g, [x1, top], S(top, sd), S(T + 2, sd), [x1, T + 2]);
    g.lineWidth = 1.15; g.strokeRect(x0, top, x1 - x0, T - top + 4); side(); g.stroke();
    hatch(g, side, Math.PI/2, 1.15, .3);
    const fh = 14, nf = Math.floor((T - top - 2)/fh), units = 3, uw = (x1 - x0)/units;
    for (let f = 0; f < nf; f++){
      const ys = top + (f + 1)*fh, ground = f === nf - 1;
      // sliding doors behind the balcony
      for (let u = 0; u < units; u++){ const ux = x0 + u*uw; g.lineWidth = .45; g.strokeRect(ux + 3, ys - fh + 2.5, uw - 6, fh - 4); line(g, ux + uw/2, ys - fh + 2.5, ux + uw/2, ys - 1.5);
        if (!ground && R() < .45){ g.lineWidth = .35; line(g, ux + 3, ys - fh + 4, ux + uw - 3, ys - fh + 4); for (let k = 0; k < 3; k++){ const lx = ux + 5 + R()*(uw - 12); g.strokeRect(lx, ys - fh + 4, 2.5, 3.5); } } }
      if (!ground){
        const panel = () => { g.beginPath(); g.rect(x0 + .8, ys - 5.5, x1 - x0 - 1.6, 5.5); };
        panel(); g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(); g.restore(); g.lineWidth = .55; panel(); g.stroke();
        hatch(g, panel, -Math.PI/3, 1.6, .28);
        for (let u = 0; u < units; u++){ const ux = x0 + u*uw; if (u) { g.lineWidth = .7; line(g, ux, ys - fh + .5, ux, ys); }
          if (R() < .55){ const ax = ux + uw - 10; g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(ax, ys - 10.5, 7, 4.6); g.restore(); g.lineWidth = .5; g.strokeRect(ax, ys - 10.5, 7, 4.6); g.beginPath(); g.arc(ax + 2.5, ys - 8.2, 1.4, 0, 7); g.stroke(); } }
      }
      g.lineWidth = .9; line(g, x0, ys, x1, ys); g.lineWidth = .45; line(g, x0, ys + 1.2, x1, ys + 1.2); line(g, ...S(ys, 0), ...S(ys, sd));
    }
    g.lineWidth = .6; line(g, x0, top + 2, x1, top + 2, ...S(top + 2, sd));
    g.lineWidth = .7; const ex = rnd(R, x0 + 6, x1 - 24); g.strokeRect(ex, top - 9, 16, 9); g.lineWidth = .35; for (let x = x0; x < x1; x += 2.6) line(g, x, top, x, top - 3.5); line(g, x0, top - 3.5, x1, top - 3.5);
  },
  house(g, R){
    const H = 100, Dv = 150, x0 = 16, x1 = rnd(R, 62, 70), wt = rnd(R, 60, 66), sd = rnd(R, 32, 42);
    const S = (x, y, d) => [x + d, y + (H - y)*d/Dv];
    const ax = (x0 + x1)/2, ay = wt - rnd(R, 24, 30), eL = [x0 - 6, wt + 3], eR = [x1 + 6, wt + 3];
    // side wall (shadow side) and its windows
    const side = () => quad(g, [x1, wt], S(x1, wt, sd), S(x1, T + 2, sd), [x1, T + 2]);
    g.lineWidth = 1.1; side(); g.stroke(); hatch(g, side, Math.PI/2, 1.9, .3);
    for (const [y, h] of [[wt + 8, 12], [wt + 40, 12]]){ const d0 = sd*.3, d1 = sd*.68; quad(g, S(x1, y, d0), S(x1, y, d1), S(x1, y + h, d1), S(x1, y + h, d0)); g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(); g.restore(); g.lineWidth = .55; g.stroke(); }
    // roof plane receding to the right, filled with tile rows
    const roof = () => quad(g, [ax, ay], eR, S(eR[0], eR[1], sd + 6), S(ax, ay, sd + 6));
    roof(); g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(); g.restore(); g.lineWidth = 1; roof(); g.stroke();
    g.lineWidth = .38; for (let k = 1; k < 16; k++){ const t = k/16, p = S(ax, ay, (sd + 6)*t), q = S(eR[0], eR[1], (sd + 6)*t); line(g, ...p, ...q); }
    g.lineWidth = .3; for (let k = 1; k < 7; k++){ const t = k/7; const a = [ax + (eR[0] - ax)*t, ay + (eR[1] - ay)*t]; line(g, ...a, ...S(a[0], a[1], sd + 6)); }
    g.lineWidth = 1.1; line(g, ax, ay, ...S(ax, ay, sd + 6));
    // front wall + gable
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(x0, wt, x1 - x0, T - wt + 2); g.beginPath(); g.moveTo(...eL); g.lineTo(ax, ay); g.lineTo(...eR); g.fill(); g.restore();
    g.lineWidth = 1.15; g.strokeRect(x0, wt, x1 - x0, T - wt + 3); g.beginPath(); g.moveTo(...eL); g.lineTo(ax, ay); g.lineTo(...eR); g.stroke();
    g.lineWidth = .5; g.beginPath(); g.moveTo(eL[0] + 4, eL[1] - 1); g.lineTo(ax, ay + 4); g.lineTo(eR[0] - 4, eR[1] - 1); g.stroke();
    g.lineWidth = .3; for (let x = x0 + 4; x < x1 - 2; x += 3){ const yTop = wt - (1 - Math.abs(x - ax)/((x1 - x0)/2 + 6))*(wt - ay) + 5; if (yTop < wt) line(g, x, yTop, x, wt); }   // gable boards
    g.lineWidth = .7; line(g, x0, wt + 32, x1, wt + 32); line(g, ...S(x1, wt + 32, 0), ...S(x1, wt + 32, sd));
    const w2 = (x1 - x0 - 12)/2; win(g, x0 + 4, wt + 7, w2, 14, R); win(g, x1 - 4 - w2, wt + 7, w2, 14, R); win(g, x0 + 4, wt + 40, w2, 13, R);
    const dx = x1 - 4 - w2 + 2; g.lineWidth = .7; g.strokeRect(dx, wt + 41, w2 - 4, T - wt - 41 + 2); g.beginPath(); g.arc(dx + w2 - 7, wt + 56, .9, 0, 7); g.fill();
    g.lineWidth = .9; line(g, dx - 3, wt + 38, dx + w2 - 1, wt + 38); g.lineWidth = .4; line(g, dx - 3, wt + 39.3, dx + w2 - 1, wt + 39.3);
    // AC unit and a gutter pipe on the side
    g.lineWidth = .5; const ac = S(x1, T - 12, sd*.15); g.strokeRect(ac[0], ac[1], 8, 6); g.beginPath(); g.arc(ac[0] + 3, ac[1] + 3, 1.6, 0, 7); g.stroke();
    line(g, ...S(x1, wt + 2, sd - 1), ...S(x1, T, sd - 1));
  },
  shop(g, R){
    const x0 = 8, x1 = 120, top = rnd(R, 6, 14);
    g.lineWidth = 1.15; g.strokeRect(x0, top, x1 - x0, T - top + 4);
    win(g, x0 + 10, top + 8, 30, 18, R); win(g, x1 - 40, top + 8, 30, 18, R);
    // sign board with lettering-like marks
    g.lineWidth = .9; g.strokeRect(x0 + 4, 44, x1 - x0 - 8, 14); g.lineWidth = .4; g.strokeRect(x0 + 5.5, 45.5, x1 - x0 - 11, 11);
    g.lineWidth = 1.1; const n = 3 + Math.floor(R()*3), gw = 10, gx = 64 - n*(gw + 3)/2;
    for (let k = 0; k < n; k++){ const x = gx + k*(gw + 3); line(g, x, 47.5, x + gw, 47.5); line(g, x + gw/2, 47.5, x + gw/2, 55.5); if (R() < .6) line(g, x + 1, 51.5, x + gw - 1, 51.5); if (R() < .6) line(g, x + 2, 55.5, x + gw - 2, 53); if (R() < .5) line(g, x + 1, 49.5, x + 3, 54); }
    // striped awning, alternate stripes hatched
    const aw = (k) => { const n = 10, u0 = k/n, u1 = (k + 1)/n; g.beginPath(); g.moveTo(x0 + (x1 - x0)*u0, 60); g.lineTo(x0 + (x1 - x0)*u1, 60); g.lineTo(x0 - 6 + (x1 - x0 + 12)*u1, 72); g.lineTo(x0 - 6 + (x1 - x0 + 12)*u0, 72); g.closePath(); };
    for (let k = 0; k < 10; k++){ aw(k); g.lineWidth = .6; g.stroke(); if (k % 2) hatch(g, () => aw(k), Math.PI/2, 1.1, .35); }
    g.lineWidth = .6; for (let k = 0; k < 10; k++){ const x = x0 - 6 + (x1 - x0 + 12)*(k + .5)/10; g.beginPath(); g.arc(x, 72, (x1 - x0 + 12)/20, 0, Math.PI); g.stroke(); }
    // shop window with shelves, door, menu board, plant
    g.lineWidth = .9; g.strokeRect(x0 + 6, 82, 62, 42); g.lineWidth = .4; for (const y of [94, 106, 118]){ line(g, x0 + 7, y, x0 + 67, y); let x = x0 + 9; while (x < x0 + 64){ const w = rnd(R, 2.5, 5), h = rnd(R, 4, 9); g.strokeRect(x, y - h, w, h); x += w + rnd(R, .8, 3); } }
    g.lineWidth = .9; g.strokeRect(x1 - 42, 82, 24, 46); g.lineWidth = .45; g.strokeRect(x1 - 39, 85, 18, 28); line(g, x1 - 22, 100, x1 - 22, 106);
    g.lineWidth = .6; line(g, x1 - 13, T, x1 - 9, 104, x1 - 5, T); line(g, x1 - 12.5, 110, x1 - 5.5, 110); g.strokeRect(x1 - 12, 106, 6, 8);
    g.lineWidth = .6; g.beginPath(); g.moveTo(x0 + 72, T); g.lineTo(x0 + 73, 118); g.lineTo(x0 + 81, 118); g.lineTo(x0 + 82, T); g.stroke(); for (let k = 0; k < 6; k++){ const a = -Math.PI*(.15 + k*.14); line(g, x0 + 77, 118, x0 + 77 + Math.cos(a)*9, 118 + Math.sin(a)*9); }
  },
  skylineLine(g, R){
    let x = 0; const H = 160, Dv = 260;
    while (x < T - 3){
      const w = Math.min(T - x, rnd(R, 14, 26)), h = rnd(R, 40, 112), top = T - h, sd = w*rnd(R, .2, .35);
      const S = (y, d) => [x + w + d, y + (H - y)*d/Dv];
      const body = () => { g.beginPath(); g.moveTo(x, top); g.lineTo(x + w, top); g.lineTo(...S(top, sd)); g.lineTo(...S(T + 2, sd)); g.lineTo(x, T + 2); g.closePath(); };
      body(); g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(); g.restore();
      g.lineWidth = .95; body(); g.stroke(); line(g, x + w, top, x + w, T + 2);
      hatch(g, () => quad(g, [x + w, top], S(top, sd), S(T + 2, sd), [x + w, T + 2]), Math.PI/2, 1.2, .3);
      g.lineWidth = .35; const cols = Math.max(1, Math.floor((w - 3)/5)), cw = (w - 3)/cols;
      for (let y = top + 4; y < T - 4; y += 5) for (let k = 0; k < cols; k++) g.strokeRect(x + 1.5 + k*cw + cw*.2, y, cw*.6, 2.8);
      const roof = R(); g.lineWidth = .55;
      if (roof < .25) line(g, x + w*.5, top, x + w*.5, top - rnd(R, 8, 18));
      else if (roof < .45){ g.strokeRect(x + w*.2, top - 6, w*.3, 6); }
      else if (roof < .6){ g.strokeRect(x + w*.15, top - 8, w*.7, 8); line(g, x + w*.5, top - 8, x + w*.5, top - 16); }
      x += w + sd*(R() < .5 ? 1 : .3);
    }
  },
  // ------------------------------------------------------------ landscape
  mountains(g, R){
    const base = 100, peaks = [];
    const pts = [[0, base - rnd(R, 0, 10)]]; let x = 0;
    for (let k = 0; k < 2; k++){ const w = T/2, px = x + w*rnd(R, .35, .65), py = rnd(R, 14, 50); const vx = x + w, vy = base - rnd(R, 0, 14);
      const from = pts[pts.length - 1];
      for (let s = 1; s <= 4; s++){ const t = s/4; pts.push([from[0] + (px - from[0])*t, from[1] + (py - from[1])*t + (s < 4 ? rnd(R, -4, 4) : 0)]); }
      peaks.push(pts.length - 1);
      for (let s = 1; s <= 4; s++){ const t = s/4; pts.push([px + (vx - px)*t, py + (vy - py)*t + (s < 4 ? rnd(R, -4, 4) : 0)]); }
      x += w;
    }
    pts[pts.length - 1][1] = pts[0][1];
    g.lineWidth = 1.2; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    for (const pi of peaks){
      const [px, py] = pts[pi];
      // shadow side: lines running down the right-hand slope
      g.lineWidth = .38;
      for (let i = pi; i < pi + 4; i++){ const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
        for (let t = 0; t < 1; t += .16){ const sx = ax + (bx - ax)*t, sy = ay + (by - ay)*t, len = Math.max(4, (base + 10 - sy)*.55*(1 - (i - pi)/5)); line(g, sx, sy + .8, sx - len*.28, sy + len); } }
      // spine, snow line and rock lines on the lit side
      g.lineWidth = .6; line(g, px, py, px - 2, py + 9, px + 1, py + 17, px - 3, py + 28);
      g.lineWidth = .5; line(g, px - 9, py + 12, px - 6, py + 9, px - 3, py + 13, px + 1, py + 9, px + 5, py + 14, px + 9, py + 11);
      g.lineWidth = .35; for (let k = 0; k < 3; k++){ const [lx, ly] = pts[pi - 1 - k] || pts[0]; line(g, lx + 2, ly + 3, lx + 6, ly + 10); }
    }
  },
  hills(g, R){
    g.lineWidth = 1.1; g.beginPath(); g.moveTo(0, 96);
    const a = rnd(R, 50, 72), b = rnd(R, 56, 80);
    g.bezierCurveTo(30, a - 18, 50, a, 64, 82); g.bezierCurveTo(80, b + 10, 100, b - 18, T, 96); g.stroke();
    g.lineWidth = .45; g.beginPath(); g.moveTo(20, 100); g.bezierCurveTo(40, a + 6, 56, a + 16, 70, 96); g.stroke();
    g.lineWidth = .35; for (let k = 0; k < 18; k++){ const x = rnd(R, 6, 122), y = rnd(R, 90, 124); line(g, x, y, x + 1.2, y - 3); line(g, x + 2, y, x + 3, y - 2.5); }
  },
  tree(g, R){
    // trunk with bark and forks, shaded on the right
    const trunk = () => { g.beginPath(); g.moveTo(54, T + 1); g.quadraticCurveTo(60, 104, 57, 78); g.lineTo(71, 78); g.quadraticCurveTo(68, 104, 74, T + 1); g.closePath(); };
    trunk(); g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(); g.restore(); g.lineWidth = 1; trunk(); g.stroke();
    hatch(g, () => { trunk(); }, Math.PI/2, 1.1, .3); g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(55, 76, 9, 54); g.restore(); g.lineWidth = 1; trunk(); g.stroke();
    g.lineWidth = .4; for (let k = 0; k < 5; k++){ const y = rnd(R, 86, 124); line(g, 59, y, 60.5, y + 3); }
    g.lineWidth = 1.2; line(g, 60, 82, 46, 64); line(g, 68, 82, 84, 62); line(g, 64, 80, 63, 58);
    const layout = [[64, 22], [40, 32], [88, 32], [24, 52], [64, 44], [104, 52], [42, 68], [86, 68], [64, 74]];
    const cs = layout.filter(() => R() > .08).map(([x, y]) => [x + rnd(R, -5, 5), y + rnd(R, -4, 4), rnd(R, 16, 21)]);
    cs.sort((p, q) => p[1] - q[1]); for (const [x, y, r] of cs) clump(g, x, y, r, R);
  },
  bush(g, R){
    const n = 4 + Math.floor(R()*2), cs = [];
    for (let k = 0; k < n; k++){ const x = 12 + k*(104/(n - 1)) + rnd(R, -5, 5); cs.push([x, rnd(R, 94, 104), rnd(R, 15, 22)]); }
    cs.sort((p, q) => p[1] - q[1]); for (const [x, y, r] of cs) clump(g, x, y, r, R);
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(0, 118, T, 10); g.restore();
    g.lineWidth = .9; line(g, 0, 118, T, 118); g.lineWidth = .35; for (let k = 0; k < 14; k++){ const x = rnd(R, 2, 126); line(g, x, 118, x + rnd(R, -2, 2), 114); }
  },
  pineDetail(g, R){
    g.lineWidth = .9; line(g, 61, T, 62, 100); line(g, 67, T, 66, 100); g.lineWidth = .3; for (let y = 104; y < T; y += 4) line(g, 62.5, y, 64, y + 2);
    const tiers = 5;
    for (let k = 0; k < tiers; k++){
      const t = k/(tiers - 1), y = 6 + t*72, w = 12 + t*38, h = 26 + t*8;
      const outline = () => { g.beginPath(); g.moveTo(64, y); for (let s = 1; s <= 8; s++){ const u = s/8; g.lineTo(64 + w*u + (s % 2 ? -3 : 0), y + h*u - (s % 2 ? 2.5 : 0)); } g.lineTo(64 - w, y + h); for (let s = 7; s >= 1; s--){ const u = s/8; g.lineTo(64 - w*u + (s % 2 ? 3 : 0), y + h*u - (s % 2 ? 2.5 : 0)); } g.closePath(); };
      outline(); g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(); g.restore(); g.lineWidth = .8; outline(); g.stroke();
      g.lineWidth = .35; for (let s = 0; s < 18; s++){ const u = R(), side = R() < .5 ? -1 : 1, x = 64 + side*w*u*.85, yy = y + h*u*.9 + rnd(R, 2, 6); line(g, x, yy, x + side*3, yy + 4); }
      hatch(g, () => { g.beginPath(); g.moveTo(64, y + 4); g.lineTo(64 + w, y + h); g.lineTo(64 + 6, y + h); g.closePath(); }, Math.PI/2 - .4, 1.2, .3);
    }
  },
  cumulus(g, R){
    const n = 6 + Math.floor(R()*3), x0 = 8, x1 = 120, base = 98, top = rnd(R, 24, 38);
    const pts = []; for (let k = 0; k <= n; k++){ const t = k/n, a = Math.PI + t*Math.PI; pts.push([64 + Math.cos(a)*(x1 - x0)/2, base + Math.sin(a)*(base - top)*rnd(R, .75, 1)]); }
    const cloud = () => { g.beginPath(); g.moveTo(x0, base);
      for (let k = 1; k < pts.length; k++){ const [ax, ay] = pts[k - 1], [bx, by] = pts[k], mx = (ax + bx)/2, my = (ay + by)/2, len = Math.hypot(bx - ax, by - ay), nx = (by - ay)/len, ny = -(bx - ax)/len;
        g.quadraticCurveTo(mx + nx*len*.55, my + ny*len*.55, bx, by); } g.closePath(); };
    cloud(); g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(); g.restore(); g.lineWidth = .9; cloud(); g.stroke();
    g.lineWidth = .45; for (let k = 2; k < pts.length - 2; k += 2){ const [x, y] = pts[k]; g.beginPath(); g.arc(x, y + 15, 9, Math.PI*1.1, Math.PI*1.75); g.stroke(); }
    hatch(g, () => { cloud(); }, 0, 1.6, .3); g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(0, 0, T, base - 12); g.restore();
    g.lineWidth = .9; cloud(); g.stroke(); g.lineWidth = .45; for (let k = 2; k < pts.length - 2; k += 2){ const [x, y] = pts[k]; g.beginPath(); g.arc(x, y + 15, 9, Math.PI*1.1, Math.PI*1.75); g.stroke(); }
  },

  // ------------------------------------------------------------ hair & faces (path brushes run along x)
  hairClump(g, R){ g.lineCap = 'round'; for (let k = 0; k < 7; k++){ const y = 30 + k*11 + rnd(R, -2, 2); g.lineWidth = rnd(R, 2.4, 4); line(g, -4, y, T + 4, y); } },
  hairShine(g, R){ for (let k = 0; k < 6; k++){ const x = 8 + k*21.5 + rnd(R, -2, 2), h = rnd(R, 26, 52), w = rnd(R, 4, 7); g.beginPath(); g.moveTo(x, 64 - h/2); g.quadraticCurveTo(x + w, 64, x, 64 + h/2); g.quadraticCurveTo(x - w, 64, x, 64 - h/2); g.fill(); } },
  braid(g){ g.lineWidth = 4.5; for (const [cx, rot] of [[32, -.55], [96, .55]]){ g.beginPath(); g.ellipse(cx, 64, 36, 19, rot, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.ellipse(cx, 64, 24, 8, rot, 0, 7); g.stroke(); g.lineWidth = 4.5; } },
  iris(g){ g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke(); g.lineWidth = 2;
    for (let k = 0; k < 40; k++){ const a = k/40*Math.PI*2; line(g, 64 + Math.cos(a)*20, 64 + Math.sin(a)*20, 64 + Math.cos(a)*(44 + (k % 3)*4), 64 + Math.sin(a)*(44 + (k % 3)*4)); }
    g.beginPath(); g.arc(64, 64, 17, 0, 7); g.fill(); g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(44, 42, 13, 0, 7); g.fill(); g.beginPath(); g.arc(84, 84, 5, 0, 7); g.fill(); g.restore(); },
  lashes(g, R){ g.lineCap = 'round'; for (let k = 0; k < 7; k++){ const x = 8 + k*18, h = rnd(R, 26, 46); g.lineWidth = 5; g.beginPath(); g.moveTo(x, 96); g.quadraticCurveTo(x + 4, 96 - h*.6, x + 14, 96 - h); g.stroke(); } g.lineWidth = 9; line(g, -2, 98, T + 2, 98); },

  // ------------------------------------------------------------ clothing (path brushes run along x)
  stitch(g){ g.beginPath(); g.roundRect ? g.roundRect(14, 58, 100, 12, 6) : g.rect(14, 58, 100, 12); g.fill(); },
  stitch2(g){ for (const y of [36, 82]){ g.beginPath(); g.roundRect ? g.roundRect(14, y, 100, 10, 5) : g.rect(14, y, 100, 10); g.fill(); } },
  zipper(g){ g.fillRect(-1, 28, T + 2, 6); g.fillRect(-1, 94, T + 2, 6); for (let k = 0; k < 8; k++){ const x = k*16 + 2, top = k % 2 === 0; g.beginPath(); g.roundRect ? g.roundRect(x, top ? 38 : 58, 12, 32, 3) : g.rect(x, top ? 38 : 58, 12, 32); g.fill(); } },
  lace(g){ g.lineWidth = 4; line(g, -2, 36, T + 2, 36); line(g, -2, 46, T + 2, 46);
    for (let k = 0; k < 4; k++){ const cx = 16 + k*32; g.beginPath(); g.arc(cx, 46, 16, 0, Math.PI); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.arc(cx, 52, 6, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, 66, 2.6, 0, 7); g.fill(); for (let p = 0; p < 5; p++){ const a = Math.PI*(.1 + p*.2); g.beginPath(); g.arc(cx + Math.cos(a)*20, 46 + Math.sin(a)*20, 2, 0, 7); g.fill(); } g.lineWidth = 4; } },
  ruffle(g){ g.lineWidth = 4; line(g, -2, 34, T + 2, 34); g.beginPath(); for (let x = -2; x <= T + 2; x += 2) g.lineTo(x, 84 + Math.sin(x/T*Math.PI*4)*12); g.stroke();
    g.lineWidth = 2.4; for (let k = 0; k < 4; k++){ const x = (k + .75)*32; line(g, x - 4, 38, x, 92); line(g, x + 8, 40, x + 6, 70); } },
  button(g){ g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(64, 64, 40, 0, 7); g.stroke(); for (const [x, y] of [[50, 50], [78, 50], [50, 78], [78, 78]]){ g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } },
  chain(g){ g.lineWidth = 7; g.beginPath(); g.ellipse(32, 64, 34, 18, 0, 0, 7); g.stroke(); g.lineWidth = 8; g.beginPath(); g.ellipse(96, 64, 34, 7, 0, 0, 7); g.stroke(); },
  hatchSet(g){ g.lineCap = 'round'; for (let k = 0; k < 4; k++){ const x = 14 + k*30; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 28); g.quadraticCurveTo(x + 8, 64, x + 4, 100); g.stroke(); } },
};
export const PRO_TIP_NAMES = Object.keys(PRO_TIPS);

// ---------------------------------------------------------------- clothing patterns
export const PRO_TONES = {
  plaid(c, g, cell, v){ // school-skirt tartan in pure lines: hatched bands that cross
    const W = cell*6; c.width = c.height = W; const lw = Math.max(.8, v*cell*.25), gap = Math.max(2, cell*.28);
    g.lineWidth = lw;
    for (let x = 0; x < W; x += gap) if (x % W < cell*2){ g.beginPath(); g.moveTo(0, x); g.lineTo(W, x); g.stroke(); }
    for (let y = 0; y < W; y += gap) if (y % W < cell*2){ g.beginPath(); g.moveTo(y, 0); g.lineTo(y, W); g.stroke(); }
    g.lineWidth = lw*1.6; for (const p of [cell*3.6, cell*4.4]){ g.beginPath(); g.moveTo(p, 0); g.lineTo(p, W); g.moveTo(0, p); g.lineTo(W, p); g.stroke(); }
  },
  denim(c, g, cell, v, R){ c.width = c.height = cell*8; const W = c.width; g.lineWidth = Math.max(.6, v*cell*.3);
    for (let d = -W; d < W*2; d += Math.max(2.2, cell*.45)){ g.beginPath(); g.moveTo(d, 0); g.lineTo(d - W, W); g.stroke(); }
    g.globalAlpha = .5; for (let k = 0; k < W*W/40; k++) g.fillRect(R()*W, R()*W, 1, 1); g.globalAlpha = 1; },
  knit(c, g, cell, v){ c.width = cell; c.height = cell; g.lineWidth = Math.max(.7, v*cell*.3); g.beginPath(); g.moveTo(cell*.1, cell*.1); g.lineTo(cell*.5, cell*.9); g.lineTo(cell*.9, cell*.1); g.stroke(); },
  houndstooth(c, g, cell){ c.width = c.height = cell*2; const s = cell/2;
    g.fillRect(0, 0, cell, cell); g.beginPath(); g.moveTo(cell, 0); g.lineTo(cell + s, 0); g.lineTo(cell, s); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0, cell); g.lineTo(s, cell); g.lineTo(0, cell + s); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(cell, cell); g.lineTo(cell*2, cell); g.lineTo(cell, cell*2); g.closePath(); g.fill(); },
};
