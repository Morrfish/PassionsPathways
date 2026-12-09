// Ink Dojo — background stamp shapes (buildings, city props, landscape, interiors) and background patterns.
//
// Each BG_TIPS entry draws a black mask into a 128 × 128 box (g is already scaled for the real canvas).
// R() is a seeded random number; a brush with `variants: n` gets n differently-seeded copies of its tip,
// so a dragged skyline or forest line doesn't repeat the same shape.
// Stamps that sit on the ground draw their base on the bottom edge (y = 128).

const T = 128, LW = .55; // line weight scale: thin, even lines like printed backgrounds
const line = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.stroke(); };
const poly = (g, p, fill) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.closePath(); fill ? g.fill() : g.stroke(); };
const circ = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI*2); fill ? g.fill() : g.stroke(); };
const cut = (g, fn) => { g.globalCompositeOperation = 'destination-out'; fn(); g.globalCompositeOperation = 'source-over'; };
const pick = (R, a) => a[Math.floor(R()*a.length)];

// a scalloped (leafy) outline around an ellipse
function scallops(g, cx, cy, rx, ry, n, R, fill){
  g.beginPath();
  for (let k = 0; k < n; k++){
    const a0 = k/n*Math.PI*2, a1 = (k + 1)/n*Math.PI*2, am = (a0 + a1)/2, bulge = 1.18 + R()*.12;
    if (!k) g.moveTo(cx + Math.cos(a0)*rx, cy + Math.sin(a0)*ry);
    g.quadraticCurveTo(cx + Math.cos(am)*rx*bulge, cy + Math.sin(am)*ry*bulge, cx + Math.cos(a1)*rx, cy + Math.sin(a1)*ry);
  }
  g.closePath(); fill ? g.fill() : g.stroke();
}
function ridge(R, y0, rough, peaks){
  const pts = [0, y0]; let x = 0;
  for (let k = 0; k < peaks; k++){
    const w = T/peaks, px = x + w*(.3 + R()*.4), top = 18 + R()*(y0 - 40);
    for (let s = 1; s <= 3; s++) pts.push(x + (px - x)*s/3, y0 + (top - y0)*s/3 + (s < 3 ? (R() - .5)*rough : 0));
    for (let s = 1; s <= 3; s++) pts.push(px + (x + w - px)*s/3, top + (y0 - top)*s/3 + (s < 3 ? (R() - .5)*rough : 0));
    x += w;
  }
  pts[pts.length - 1] = y0;
  return pts;
}
function branch(g, R, x, y, a, len, w, depth){
  if (depth <= 0 || len < 3) return;
  const x2 = x + Math.cos(a)*len, y2 = y + Math.sin(a)*len;
  g.lineWidth = LW*(w); line(g, x, y, x2, y2);
  const n = depth > 3 ? 2 : 2 + (R() < .5 ? 1 : 0);
  for (let k = 0; k < n; k++) branch(g, R, x2, y2, a + (k - (n - 1)/2)*.6 + (R() - .5)*.4, len*(.68 + R()*.12), w*.68, depth - 1);
}
function person(g, R, x, h, fill = true){
  const head = 6 + R()*2.5, top = T - h;
  circ(g, x, top + head, head, fill);
  const sw = head*1.7;
  g.beginPath(); g.moveTo(x - sw, T); g.lineTo(x - sw, top + head*2.9); g.quadraticCurveTo(x - sw, top + head*2.1, x, top + head*2.1);
  g.quadraticCurveTo(x + sw, top + head*2.1, x + sw, top + head*2.9); g.lineTo(x + sw, T); fill ? g.fill() : g.stroke();
}

export const BG_TIPS = {
  // ------------------------------------------------------------ city
  skyline(g, R){ // filled silhouette with window holes
    let x = 0;
    while (x < T){
      const w = 12 + R()*24, h = 34 + R()*84, top = T - h;
      g.fillRect(x, top, w + .5, h);
      if (R() < .35) g.fillRect(x + w*.5 - 1, top - 8 - R()*14, 2, 22);
      if (R() < .35) g.fillRect(x + 3, top - 5, w*.45, 6);
      cut(g, () => { const cols = Math.max(1, Math.floor((w - 4)/6));
        for (let y = top + 5; y < T - 6; y += 7) for (let k = 0; k < cols; k++) if (R() < .55) g.fillRect(x + 3 + k*6, y, 3, 4); });
      x += w;
    }
  },
  skylineLine(g, R){ // line-art skyline
    g.lineWidth = LW*(2.2); let x = 1;
    while (x < T - 6){
      const w = Math.min(T - 1 - x, 16 + R()*24), h = 40 + R()*80, top = T - h;
      g.lineWidth = LW*(2.2); g.strokeRect(x, top, w, h + 2);
      if (R() < .4){ line(g, x + w*.5, top, x + w*.5, top - 12 - R()*10); }
      g.lineWidth = LW*(1.1); const cols = Math.max(1, Math.floor((w - 5)/7));
      for (let y = top + 6; y < T - 8; y += 8) for (let k = 0; k < cols; k++) g.strokeRect(x + 4 + k*7, y, 3.5, 4);
      x += w;
    }
  },
  tower(g, R){
    const w = 44 + R()*18, x = T/2 - w/2, top = 6 + R()*10;
    g.lineWidth = LW*(2.6); g.strokeRect(x, top, w, T - top + 2); line(g, x - 3, top, x + w + 3, top);
    if (R() < .5){ g.strokeRect(x + w*.3, top - 8, w*.4, 8); line(g, T/2, top - 8, T/2, top - 22); }
    g.lineWidth = LW*(1.2); const cols = 4 + Math.floor(R()*3), cw = (w - 8)/cols;
    for (let y = top + 6; y < T - 22; y += 8) for (let k = 0; k < cols; k++) g.strokeRect(x + 4 + k*cw + 1, y, cw - 2, 5);
    g.lineWidth = LW*(2); g.strokeRect(T/2 - 9, T - 18, 18, 20); line(g, T/2, T - 18, T/2, T);
  },
  house(g, R){ // two-storey Japanese house
    g.lineWidth = LW*(2.4); const x0 = 22, x1 = 106, wall = 60 + R()*8;
    g.strokeRect(x0, wall, x1 - x0, T - wall + 2);
    const roof = pick(R, ['gable', 'hip', 'flat']);
    if (roof === 'gable'){ poly(g, [x0 - 10, wall + 4, 64, wall - 34, x1 + 10, wall + 4]); g.lineWidth = LW*(1); for (let k = 1; k < 7; k++){ const t = k/7; line(g, 64, wall - 34, x0 - 10 + (x1 - x0 + 20)*t, wall + 4); } }
    else if (roof === 'hip'){ poly(g, [x0 - 10, wall + 4, x0 + 14, wall - 22, x1 - 14, wall - 22, x1 + 10, wall + 4]); g.lineWidth = LW*(1); for (let k = 1; k < 9; k++){ const t = k/9; line(g, x0 + 14 + (x1 - x0 - 28)*t, wall - 22, x0 - 10 + (x1 - x0 + 20)*t, wall + 4); } }
    else { g.strokeRect(x0 - 4, wall - 6, x1 - x0 + 8, 6); }
    g.lineWidth = LW*(2); line(g, x0 - 4, wall + 32, x1 + 4, wall + 32);
    for (const wx of [x0 + 8, x1 - 30]){ g.strokeRect(wx, wall + 8, 22, 16); line(g, wx + 11, wall + 8, wx + 11, wall + 24); }
    g.strokeRect(x0 + 8, wall + 42, 22, 16); line(g, x0 + 19, wall + 42, x0 + 19, wall + 58);
    g.strokeRect(x1 - 30, wall + 38, 20, T - wall - 36); circ(g, x1 - 14, wall + 54, 1.2, true);
    line(g, x1 - 34, wall + 36, x1 - 6, wall + 36);
  },
  apartment(g, R){
    g.lineWidth = LW*(2.4); const x0 = 14 + R()*6, x1 = 114 - R()*6, top = 8 + R()*14, floors = Math.floor((T - top)/18);
    g.strokeRect(x0, top, x1 - x0, T - top + 2); line(g, x0 - 3, top, x1 + 3, top);
    g.lineWidth = LW*(1.4); const units = 3;
    for (let f = 0; f < floors; f++){
      const y = top + 4 + f*18;
      line(g, x0, y + 16, x1, y + 16);
      for (let u = 0; u < units; u++){ const ux = x0 + 4 + u*(x1 - x0 - 8)/units, uw = (x1 - x0 - 8)/units - 6;
        g.strokeRect(ux, y + 2, uw*.45, 10); g.strokeRect(ux + uw*.55, y + 2, uw*.45, 12);
        if (f < floors - 1){ line(g, ux - 1, y + 10, ux + uw + 1, y + 10); for (let k = 0; k <= 4; k++) line(g, ux + k*uw/4, y + 10, ux + k*uw/4, y + 16); } }
    }
  },
  shop(g, R){
    g.lineWidth = LW*(2.4); const x0 = 12, x1 = 116;
    g.strokeRect(x0, 22, x1 - x0, T - 20); g.strokeRect(x0 + 10, 26, x1 - x0 - 20, 14);
    g.lineWidth = LW*(1.6); for (let k = 0; k < 4; k++) line(g, x0 + 18 + k*8 + R()*6, 30, x0 + 18 + k*8 + R()*6, 36);
    g.lineWidth = LW*(2.2); poly(g, [x0 - 4, 46, x1 + 4, 46, x1 + 10, 60, x0 - 10, 60]);
    g.lineWidth = LW*(1.4); for (let k = 1; k < 9; k++){ const t = k/9; line(g, x0 - 4 + (x1 - x0 + 8)*t, 46, x0 - 10 + (x1 - x0 + 20)*t, 60); }
    for (let k = 0; k < 9; k++){ const t = (k + .5)/9, cx = x0 - 10 + (x1 - x0 + 20)*t; g.beginPath(); g.arc(cx, 60, (x1 - x0 + 20)/18, 0, Math.PI); g.stroke(); }
    g.lineWidth = LW*(2); g.strokeRect(x0 + 8, 72, 54, 40); line(g, x0 + 35, 72, x0 + 35, 112);
    g.strokeRect(x1 - 34, 72, 26, 58); line(g, x1 - 21, 72, x1 - 21, T);
  },
  pole(g, R){ // Japanese utility pole
    g.fillRect(61, 0, 6, T);
    g.lineWidth = LW*(3); line(g, 40, 14, 88, 14); line(g, 46, 30, 82, 30);
    for (const x of [42, 54, 74, 86]) g.fillRect(x - 1.5, 8, 3, 6);
    for (const x of [48, 80]) g.fillRect(x - 1.5, 24, 3, 6);
    g.lineWidth = LW*(2); g.strokeRect(68, 40, 12, 20); line(g, 67, 44, 68, 44); line(g, 67, 56, 68, 56);
    g.lineWidth = LW*(1.6); for (let y = 66; y < 118; y += 9){ line(g, 58, y, 61, y); line(g, 67, y + 4, 70, y + 4); }
    g.lineWidth = LW*(1.2); line(g, 40, 14, 20, 20); line(g, 88, 14, 108, 20);
  },
  wires(g){ // draw along a path: parallel overhead wires
    g.lineWidth = 2; for (const y of [42, 58, 72, 88]) line(g, -2, y, T + 2, y);
  },
  lamp(g, R){
    g.fillRect(61, 26, 5, T - 26); g.fillRect(56, T - 6, 15, 6);
    g.lineWidth = LW*(3); g.beginPath(); g.moveTo(63, 30); g.quadraticCurveTo(63, 12, 82, 12); g.stroke();
    poly(g, [74, 12, 98, 12, 94, 22, 78, 22], true);
    g.lineWidth = LW*(1.2); line(g, 78, 26, 74, 34); line(g, 86, 26, 86, 35); line(g, 94, 26, 98, 34);
  },
  vending(g, R){
    g.lineWidth = LW*(2.6); g.strokeRect(32, 8, 64, T - 6); g.strokeRect(36, 12, 56, 50);
    g.lineWidth = LW*(1.3);
    for (let row = 0; row < 3; row++) for (let k = 0; k < 6; k++){ const x = 39 + k*9, y = 16 + row*16; g.strokeRect(x + 1, y, 6, 12); circ(g, x + 4, y + 14, 1, true); }
    g.lineWidth = LW*(1.8); g.strokeRect(36, 68, 40, 14); g.strokeRect(80, 68, 12, 28); line(g, 83, 74, 89, 74);
    g.strokeRect(38, 104, 52, 14);
    for (let k = 0; k < 3; k++) circ(g, 86, 84 + k*5, 1.2, true);
  },
  traffic(g){
    g.fillRect(14, 12, 6, T - 12); g.lineWidth = LW*(3); line(g, 17, 24, 36, 24);
    g.lineWidth = LW*(2.4); g.strokeRect(36, 12, 80, 24); g.beginPath(); g.moveTo(36, 12); g.lineTo(32, 8); g.lineTo(120, 8); g.lineTo(116, 12); g.stroke();
    for (const x of [52, 76, 100]){ circ(g, x, 24, 8); g.beginPath(); g.arc(x, 24, 11, Math.PI*1.1, Math.PI*1.9); g.stroke(); }
    circ(g, 52, 24, 5, true);
  },
  car(g, R){
    g.lineWidth = LW*(2.4); const kind = pick(R, ['sedan', 'box']);
    if (kind === 'sedan'){ g.beginPath(); g.moveTo(6, 112); g.lineTo(6, 96); g.quadraticCurveTo(8, 88, 24, 86); g.lineTo(40, 70); g.quadraticCurveTo(64, 62, 88, 70); g.lineTo(102, 86); g.quadraticCurveTo(122, 88, 122, 100); g.lineTo(122, 112); g.closePath(); g.stroke();
      g.lineWidth = LW*(1.6); poly(g, [44, 74, 62, 70, 62, 86, 32, 86]); poly(g, [68, 70, 86, 73, 96, 86, 68, 86]); }
    else { g.beginPath(); g.moveTo(10, 112); g.lineTo(10, 60); g.quadraticCurveTo(12, 52, 26, 52); g.lineTo(96, 52); g.quadraticCurveTo(110, 54, 118, 76); g.lineTo(120, 112); g.closePath(); g.stroke();
      g.lineWidth = LW*(1.6); g.strokeRect(18, 58, 26, 22); g.strokeRect(50, 58, 26, 22); poly(g, [82, 58, 98, 58, 108, 80, 82, 80]); }
    g.lineWidth = LW*(1.6); line(g, 64, 88, 64, 108);
    g.lineWidth = LW*(2.4); for (const x of [30, 98]){ g.save(); cut(g, () => circ(g, x, 112, 14, true)); g.restore(); circ(g, x, 112, 12); circ(g, x, 112, 5); }
  },
  crowd(g, R){ // background crowd silhouettes
    let x = 4 + R()*6; while (x < T - 4){ person(g, R, x, 50 + R()*36); x += 14 + R()*10; }
  },
  crowdLine(g, R){
    g.lineWidth = LW*(2); let x = 8 + R()*6;
    const xs = []; while (x < T - 6){ xs.push([x, 50 + R()*36]); x += 18 + R()*10; }
    for (const [px, h] of xs){ cut(g, () => person(g, R, px, h, true)); person(g, R, px, h, false); }
  },
  litWindows(g, R){ for (let k = 0; k < 26; k++){ g.globalAlpha = .6 + R()*.4; g.fillRect(R()*120, R()*120, 3 + R()*3, 4 + R()*3); } g.globalAlpha = 1; },
  dash(g){ g.fillRect(8, 58, 112, 12); },
  bar(g){ g.fillRect(-1, 40, T + 2, 48); },
  rail(g){ g.lineWidth = 3; line(g, -2, 40, T + 2, 40); line(g, -2, 88, T + 2, 88); g.lineWidth = 2; g.strokeRect(52, 28, 24, 72); },
  fence(g, R){
    g.lineWidth = 2;
    for (let k = 0; k < 4; k++){ const x = 4 + k*32; poly(g, [x, T + 2, x, 50, x + 10, 38, x + 20, 50, x + 20, T + 2]); }
    g.lineWidth = 2.4; line(g, -2, 66, T + 2, 66); line(g, -2, 108, T + 2, 108);
  },
  guardrail(g){
    g.lineWidth = 2.2; g.beginPath(); g.moveTo(-2, 46); g.lineTo(T + 2, 46); g.moveTo(-2, 72); g.lineTo(T + 2, 72); g.stroke();
    g.lineWidth = 1.2; line(g, -2, 56, T + 2, 56); line(g, -2, 62, T + 2, 62);
    g.lineWidth = 2.4; g.strokeRect(58, 72, 10, 44); line(g, 52, 59, 74, 59);
  },
  torii(g){
    g.lineWidth = LW*(3); g.beginPath(); g.moveTo(4, 22); g.quadraticCurveTo(64, 34, 124, 22); g.lineTo(120, 32); g.quadraticCurveTo(64, 42, 8, 32); g.closePath(); g.stroke();
    g.strokeRect(14, 50, 100, 8); g.strokeRect(58, 38, 12, 12);
    poly(g, [30, 38, 40, 38, 42, T - 1.5, 28, T - 1.5]); poly(g, [88, 38, 98, 38, 100, T - 1.5, 86, T - 1.5]);
  },

  // ------------------------------------------------------------ landscape
  mountains(g, R){ // ridge line with snow caps, tiles left to right
    g.lineWidth = LW*(2.6); g.lineJoin = 'round'; const p = ridge(R, 104, 10, 2); line(g, ...p);
    g.lineWidth = LW*(1.4);
    for (let i = 2; i < p.length - 2; i += 2) if (p[i + 1] < p[i - 1] && p[i + 1] < p[i + 3] && p[i + 1] < 60){
      const x = p[i], y = p[i + 1]; line(g, x - 12, y + 14, x - 6, y + 10, x - 2, y + 16, x + 4, y + 10, x + 12, y + 15);
      for (let k = 0; k < 3; k++) line(g, x - 3 + k*5, y + 18, x - 8 + k*4, y + 34 + R()*10);
    }
  },
  mountainsFill(g, R){ const p = ridge(R, 100, 8, 2); poly(g, [...p, T, T, 0, T], true); },
  hills(g, R){
    g.lineWidth = LW*(2.4); g.beginPath(); g.moveTo(0, 96);
    const a = 50 + R()*30, b = 60 + R()*30;
    g.bezierCurveTo(30, a - 20, 50, a, 64, 80); g.bezierCurveTo(80, b + 10, 100, b - 20, T, 96); g.stroke();
    g.lineWidth = LW*(1); for (let k = 0; k < 6; k++){ const x = 10 + R()*108; line(g, x, 100 + R()*10, x + 6, 98 + R()*10); }
  },
  treeline(g, R){ // distant forest silhouette
    g.beginPath(); g.moveTo(0, T); let x = -6;
    while (x < T + 6){ const w = 8 + R()*8, h = 30 + R()*40; g.lineTo(x, 92); g.lineTo(x + w/2, 92 - h); g.lineTo(x + w, 92); x += w*.7; }
    g.lineTo(T, T); g.closePath(); g.fill(); g.fillRect(0, 90, T, 40);
  },
  pine(g, R){
    g.fillRect(60, 104, 8, 24);
    const tiers = 4 + Math.floor(R()*2);
    for (let k = 0; k < tiers; k++){
      const t = k/(tiers - 1), y = 4 + t*70, w = 14 + t*40, h = 30 + t*6, n = 7;
      g.beginPath(); g.moveTo(64 + (R() - .5)*3, y);
      for (let s = 1; s <= n; s++){ const u = s/n; g.lineTo(64 + w*u + (s % 2 ? -5 : 0), y + h*u + (s % 2 ? -3 : 0)); }
      g.lineTo(64 + w*.2, y + h - 4); g.lineTo(64 - w*.2, y + h - 2);
      for (let s = n; s >= 1; s--){ const u = s/n; g.lineTo(64 - w*u + (s % 2 ? 5 : 0), y + h*u + (s % 2 ? -3 : 0)); }
      g.closePath(); g.fill();
    }
  },
  tree(g, R){ // leafy tree, outline
    g.lineWidth = LW*(2.4);
    g.beginPath(); g.moveTo(56, T); g.quadraticCurveTo(60, 100, 56, 80); g.moveTo(72, T); g.quadraticCurveTo(68, 100, 74, 80); g.stroke();
    g.lineWidth = LW*(1.6); line(g, 58, 86, 48, 74); line(g, 70, 88, 82, 76);
    g.lineWidth = LW*(2.4); const cx = 64, cy = 50, rx = 50 + R()*8, ry = 38 + R()*6;
    cut(g, () => scallops(g, cx, cy, rx, ry, 14, R, true)); scallops(g, cx, cy, rx, ry, 14, R);
    g.lineWidth = LW*(1.4); for (let k = 0; k < 7; k++){ const a = R()*Math.PI*2, d = R()*.6, x = cx + Math.cos(a)*rx*d, y = cy + Math.sin(a)*ry*d; g.beginPath(); g.arc(x, y, 6, Math.PI*.15, Math.PI*.85); g.stroke(); }
  },
  cherry(g, R){
    g.lineWidth = LW*(4); branch(g, R, 64, T, -Math.PI/2, 34, 7, 4);
    const blobs = []; for (let k = 0; k < 15; k++){ const a = -Math.PI*(.05 + R()*.9), d = 18 + R()*34; blobs.push([64 + Math.cos(a)*d*1.3, 62 + Math.sin(a)*d*.75, 13 + R()*5]); }
    g.lineWidth = LW*(1.8); for (const [x, y, q] of blobs){ cut(g, () => scallops(g, x, y, q, q*.78, 7, R, true)); scallops(g, x, y, q, q*.78, 7, R); }
    g.lineWidth = LW*(1); for (let k = 0; k < 14; k++){ const [x, y, q] = blobs[k % blobs.length]; const px = x + (R() - .5)*q, py = y + (R() - .5)*q*.6; for (let p = 0; p < 5; p++){ const a = p/5*Math.PI*2; g.beginPath(); g.arc(px + Math.cos(a)*2.2, py + Math.sin(a)*2.2, 1.4, 0, 7); g.stroke(); } }
    for (let k = 0; k < 10; k++){ const x = 10 + R()*108, y = 80 + R()*44; g.beginPath(); g.ellipse(x, y, 2.4, 1.4, R()*3, 0, 7); g.fill(); }
  },
  bareTree(g, R){ g.lineCap = 'round'; branch(g, R, 64, T, -Math.PI/2 + (R() - .5)*.2, 36, 9, 6); },
  palm(g, R){
    g.lineWidth = LW*(2.2); g.beginPath(); g.moveTo(56, T); g.quadraticCurveTo(54, 70, 70, 34); g.moveTo(68, T); g.quadraticCurveTo(64, 72, 76, 36); g.stroke();
    g.lineWidth = LW*(1.2); for (let k = 0; k < 9; k++){ const t = k/9, y = T - t*90; line(g, 57 + t*10, y, 67 + t*8, y - 3); }
    g.lineWidth = LW*(2); for (let k = 0; k < 7; k++){
      const a = -Math.PI*(.05 + k/6*.9), L = 38 + R()*12, ex = 73 + Math.cos(a)*L, ey = 34 + Math.sin(a)*L*.7 + 18, mx = 73 + Math.cos(a)*L*.5, my = 34 + Math.sin(a)*L*.6 - 4;
      g.beginPath(); g.moveTo(73, 34); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
      g.lineWidth = LW*(1); for (let s = 2; s < 9; s++){ const u = s/9, x = (1 - u)*(1 - u)*73 + 2*(1 - u)*u*mx + u*u*ex, y = (1 - u)*(1 - u)*34 + 2*(1 - u)*u*my + u*u*ey; line(g, x, y, x + (R() - .3)*6, y + 7); } g.lineWidth = LW*(2); }
  },
  bamboo(g, R){ // drag along the stalk
    g.lineWidth = LW*(2.4); line(g, -2, 54, T + 2, 54); line(g, -2, 74, T + 2, 74);
    g.lineWidth = LW*(1.8); line(g, 62, 52, 62, 76); line(g, 66, 53, 66, 75);
    g.lineWidth = LW*(1.6); g.beginPath(); g.moveTo(66, 53); g.quadraticCurveTo(84, 30, 108, 26); g.quadraticCurveTo(88, 40, 66, 53); g.stroke();
  },
  bush(g, R){
    g.lineWidth = LW*(2.4); g.beginPath(); g.moveTo(4, T);
    let x = 4; const n = 7;
    for (let k = 0; k < n; k++){ const t0 = k/n, t1 = (k + 1)/n, y = (t) => T - Math.sin(t*Math.PI)*(60 + R()*6);
      const x1 = 4 + 120*t1; g.quadraticCurveTo((x + x1)/2, y((t0 + t1)/2) - 16, x1, y(t1) + (k < n - 1 ? 0 : 0)); x = x1; }
    g.stroke();
    g.lineWidth = LW*(1.3); for (let k = 0; k < 6; k++){ const x = 24 + R()*80, y = 96 + R()*22; g.beginPath(); g.arc(x, y, 6, Math.PI*1.15, Math.PI*1.85); g.stroke(); }
  },
  reeds(g, R){
    g.lineCap = 'round';
    for (let k = 0; k < 9; k++){ const x = 10 + R()*108, h = 60 + R()*60, lean = (R() - .5)*30; g.lineWidth = 1.6 + R();
      g.beginPath(); g.moveTo(x, T); g.quadraticCurveTo(x + lean*.2, T - h*.6, x + lean, T - h); g.stroke();
      if (R() < .4){ g.save(); g.translate(x + lean*.85, T - h*.9); g.rotate(lean/80); g.beginPath(); g.ellipse(0, 0, 3, 9, 0, 0, 7); g.fill(); g.restore(); } }
  },
  wildflowers(g, R){
    g.lineWidth = 1.4;
    for (let k = 0; k < 7; k++){ const x = 10 + R()*108, y = 20 + R()*90, r = 4 + R()*4;
      line(g, x, y + r, x + (R() - .5)*6, y + r + 14 + R()*10);
      for (let p = 0; p < 5; p++){ const a = p/5*Math.PI*2; g.beginPath(); g.ellipse(x + Math.cos(a)*r, y + Math.sin(a)*r, r*.6, r*.38, a, 0, 7); g.stroke(); }
      circ(g, x, y, 1.8, true); }
  },
  cliff(g, R){
    g.lineWidth = 2.2; line(g, 20, -2, 24, 40, 18, 80, 26, T + 2); line(g, 104, -2, 98, 50, 108, 90, 102, T + 2);
    g.lineWidth = 1.2; for (let k = 0; k < 14; k++){ const x = 28 + R()*70, y = R()*120, L = 10 + R()*22; line(g, x, y, x + (R() - .5)*6, y + L); if (R() < .4) line(g, x, y + L*.5, x + 8, y + L*.5 + 3); }
  },
  wave(g, R){ // breaking ocean wave
    g.lineWidth = LW*(2.6); g.beginPath(); g.moveTo(0, 110); g.bezierCurveTo(30, 106, 50, 30, 92, 26); g.bezierCurveTo(118, 24, 124, 50, 106, 58);
    g.bezierCurveTo(96, 62, 92, 50, 100, 46); g.stroke();
    g.lineWidth = LW*(1.6); g.beginPath(); g.moveTo(14, 112); g.bezierCurveTo(40, 104, 56, 50, 86, 40); g.stroke();
    g.beginPath(); g.moveTo(30, 116); g.bezierCurveTo(50, 106, 62, 70, 82, 58); g.stroke();
    for (let k = 0; k < 6; k++){ const x = 70 + k*9, y = 26 + Math.abs(k - 3)*2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y - 10, x + 9, y - 4); g.stroke(); }
    for (let k = 0; k < 8; k++) circ(g, 100 + R()*24, 60 + R()*30, 1.4 + R()*1.4);
    g.lineWidth = LW*(2.2); line(g, 0, 118, T, 118);
  },
  sea(g, R){ g.lineWidth = 1.8; for (let k = 0; k < 9; k++){ const x = R()*110, y = 10 + R()*108, w = 10 + R()*14; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w/2, y - 5, x + w, y); g.stroke(); } },
  waterfall(g, R){ g.lineCap = 'round'; for (let k = 0; k < 12; k++){ const x = 6 + k*10 + R()*4; g.lineWidth = 1 + R()*1.4; let y = -2; while (y < T){ const L = 14 + R()*40; line(g, x, y, x, Math.min(T + 2, y + L)); y += L + 4 + R()*10; } } },
  cumulus(g, R){ // puffy cloud: scalloped top, flat bottom
    const n = 6 + Math.floor(R()*3), x0 = 8, x1 = 120, base = 98, top = 26 + R()*14;
    const pts = []; for (let k = 0; k <= n; k++){ const t = k/n, a = Math.PI + t*Math.PI; pts.push([64 + Math.cos(a)*(x1 - x0)/2, base + Math.sin(a)*(base - top)*(.75 + R()*.25)]); }
    const path = () => { g.beginPath(); g.moveTo(x0, base);
      for (let k = 1; k < pts.length; k++){ const [ax, ay] = pts[k - 1], [bx, by] = pts[k], mx = (ax + bx)/2, my = (ay + by)/2, len = Math.hypot(bx - ax, by - ay), nx = (by - ay)/len, ny = -(bx - ax)/len;
        g.quadraticCurveTo(mx + nx*len*.55, my + ny*len*.55, bx, by); }
      g.closePath(); };
    path(); cut(g, () => g.fill()); g.lineWidth = LW*(2.4); path(); g.stroke();
    g.lineWidth = LW*(1.3); for (let k = 2; k < pts.length - 2; k += 2){ const [x, y] = pts[k]; g.beginPath(); g.arc(x, y + 16, 10, Math.PI*1.1, Math.PI*1.75); g.stroke(); }
    line(g, x0 + 18, base - 6, x0 + 40, base - 6);
  },
  wisp(g, R){ for (let k = 0; k < 4; k++){ const y = 30 + k*20 + R()*8, x0 = R()*30, x1 = 90 + R()*38; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo((x0 + x1)/2, y - 3, x1, y + 1); g.lineTo(x1 - 6, y + 2); g.quadraticCurveTo((x0 + x1)/2, y + 2.5, x0, y); g.fill(); } },
  sun(g){ g.lineWidth = LW*(2.6); circ(g, 64, 64, 26); g.lineWidth = LW*(2.2); for (let k = 0; k < 16; k++){ const a = k/16*Math.PI*2, r0 = 34, r1 = k % 2 ? 46 : 58; line(g, 64 + Math.cos(a)*r0, 64 + Math.sin(a)*r0, 64 + Math.cos(a)*r1, 64 + Math.sin(a)*r1); } },
  moon(g){ circ(g, 64, 64, 44, true); cut(g, () => circ(g, 86, 52, 40, true)); },
  birds(g, R){ g.lineWidth = 2; g.lineCap = 'round';
    for (let k = 0; k < 4; k++){ const x = 14 + R()*96, y = 20 + R()*88, s = 6 + R()*8; g.beginPath(); g.moveTo(x - s, y - s*.4); g.quadraticCurveTo(x - s*.4, y - s*.7, x, y); g.quadraticCurveTo(x + s*.4, y - s*.7, x + s, y - s*.4); g.stroke(); } },

  // ------------------------------------------------------------ interiors
  books(g, R){ // a row of book spines — drag along a shelf
    let x = 0; g.lineWidth = LW*(1.8);
    while (x < T - 4){
      const w = 7 + R()*9, h = 70 + R()*44, top = T - h;
      if (R() < .12 && x > 10 && x < T - 30){ g.save(); g.translate(x, T); g.rotate(.22); g.strokeRect(0, -h, w, h); g.restore(); x += w + 10; continue; }
      g.strokeRect(x + 1, top, w, h); g.lineWidth = LW*(1.1);
      if (R() < .6){ line(g, x + 1, top + 8, x + 1 + w, top + 8); line(g, x + 1, T - 10, x + 1 + w, T - 10); }
      if (R() < .4) g.fillRect(x + 3, top + 16, w - 3, 8);
      g.lineWidth = LW*(1.8); x += w;
    }
    g.lineWidth = LW*(2.6); line(g, -2, T - 1, T + 2, T - 1);
  },
  window(g){
    g.lineWidth = LW*(2.6); g.strokeRect(30, 22, 68, 82); g.lineWidth = LW*(1.8); line(g, 64, 22, 64, 104); line(g, 30, 62, 98, 62); g.strokeRect(24, 104, 80, 6);
    g.lineWidth = LW*(2); line(g, 10, 12, 118, 12);
    for (const s of [-1, 1]){ const x0 = s < 0 ? 14 : 114; g.beginPath(); g.moveTo(x0, 12); g.bezierCurveTo(x0 + s*18, 40, x0 + s*10, 80, x0 + s*14, 118); g.lineTo(x0 - s*4, 118); g.bezierCurveTo(x0 - s*6, 70, x0 - s*2, 40, x0 - s*2, 12); g.stroke();
      g.lineWidth = LW*(1.2); line(g, x0 + s*4, 20, x0 + s*6, 110); g.lineWidth = LW*(2); }
  },
  door(g){ g.lineWidth = LW*(2.6); g.strokeRect(36, 8, 56, 122); g.lineWidth = LW*(1.6); g.strokeRect(44, 18, 40, 40); g.strokeRect(44, 66, 40, 52); circ(g, 82, 70, 3, true); g.lineWidth = LW*(2); g.strokeRect(30, 4, 68, 126); },
  slidingDoor(g){ g.lineWidth = LW*(2.4); g.strokeRect(12, 6, 104, 124); line(g, 64, 6, 64, 130); g.lineWidth = LW*(1.1);
    for (const x0 of [16, 68]){ for (let x = x0; x <= x0 + 44; x += 11) line(g, x, 10, x, 118); for (let y = 10; y <= 118; y += 13.5) line(g, x0, y, x0 + 44, y); } },
  desk(g){ // school desk and chair, side view
    g.lineWidth = LW*(2.6); g.strokeRect(14, 56, 62, 6); g.lineWidth = LW*(2); g.strokeRect(18, 62, 54, 12);
    line(g, 22, 74, 22, T); line(g, 68, 74, 68, T); line(g, 22, 120, 68, 120);
    g.lineWidth = LW*(2.4); g.strokeRect(84, 84, 32, 5); line(g, 88, 89, 88, T); line(g, 112, 89, 112, T); line(g, 112, 84, 114, 46); g.strokeRect(104, 44, 16, 22);
  },
  plant(g, R){
    g.lineWidth = LW*(2.4); poly(g, [42, 88, 86, 88, 80, T, 48, T]); line(g, 40, 88, 88, 88);
    g.lineWidth = LW*(2); for (let k = 0; k < 7; k++){ const a = -Math.PI*(.12 + k/6*.76), L = 36 + R()*22, ex = 64 + Math.cos(a)*L, ey = 86 + Math.sin(a)*L;
      g.beginPath(); g.moveTo(64, 86); g.quadraticCurveTo(64 + Math.cos(a)*L*.4 + 6, 86 + Math.sin(a)*L*.6, ex, ey); g.quadraticCurveTo(64 + Math.cos(a)*L*.6 - 6, 86 + Math.sin(a)*L*.4, 64, 86); g.stroke(); }
  },
  clock(g){ g.lineWidth = LW*(3); circ(g, 64, 64, 50); g.lineWidth = LW*(1.6); circ(g, 64, 64, 44); for (let k = 0; k < 12; k++){ const a = k/12*Math.PI*2; line(g, 64 + Math.cos(a)*36, 64 + Math.sin(a)*36, 64 + Math.cos(a)*42, 64 + Math.sin(a)*42); }
    g.lineWidth = LW*(3); line(g, 64, 64, 64, 34); line(g, 64, 64, 84, 72); circ(g, 64, 64, 3, true); },
  pendant(g){ g.lineWidth = LW*(1.6); line(g, 64, 0, 64, 50); g.lineWidth = LW*(2.4); g.beginPath(); g.moveTo(58, 50); g.lineTo(70, 50); g.lineTo(98, 86); g.lineTo(30, 86); g.closePath(); g.stroke();
    g.lineWidth = LW*(1.2); for (let k = 0; k < 6; k++){ const a = Math.PI*(.25 + k*.1); line(g, 64 + Math.cos(a)*36, 86 + Math.sin(a)*14, 64 + Math.cos(a)*56, 86 + Math.sin(a)*34); } },
};
export const BG_TIP_NAMES = Object.keys(BG_TIPS);
// tips whose white backfill should leave openings that reach the bottom edge see-through (gates, arches)
export const FILL_FROM_BOTTOM = new Set(['torii']);

// ---------------------------------------------------------------- background patterns (screentone kinds)
// fn(c, g, cell, v, R): size the canvas c, then draw one repeating tile. v is the line weight / darkness 0..1.
export const BG_TONES = {
  windows(c, g, cell, v){ c.width = cell*2; c.height = Math.round(cell*1.6); g.lineWidth = Math.max(1, v*cell*.5); g.strokeRect(cell*.35, cell*.3, cell*1.3, cell*.9); g.fillRect(cell*.35, cell*1.1, cell*1.3, Math.max(1, v*cell*.4)); },
  kawara(c, g, cell, v){ c.width = cell; c.height = cell*2; g.lineWidth = Math.max(1, v*cell*.5);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, cell*2); g.moveTo(cell, 0); g.lineTo(cell, cell*2); g.stroke();
    g.beginPath(); g.arc(cell/2, cell*1.5, cell/2 - g.lineWidth/2, 0, Math.PI); g.stroke();
    g.beginPath(); g.moveTo(cell*.5, cell*.15); g.lineTo(cell*.5, cell*1.1); g.globalAlpha = .45; g.stroke(); g.globalAlpha = 1; },
  stone(c, g, cell, v, R){ const W = cell*6; c.width = c.height = W; g.lineWidth = Math.max(1, v*cell*.4); g.lineJoin = 'round';
    for (let row = 0; row < 6; row++){
      const n = 4 + Math.floor(R()*2), cuts = [0]; for (let k = 1; k < n; k++) cuts.push(W*(k + (R() - .5)*.6)/n); cuts.push(W);
      const shift = R()*W, y = row*cell;
      for (let k = 0; k < n; k++){ const x = cuts[k] + shift, w = cuts[k + 1] - cuts[k];
        for (const dx of [0, -W]){ g.beginPath(); g.roundRect ? g.roundRect(x + dx + 1.5, y + 1.5, w - 3, cell - 3, cell*.25) : g.rect(x + dx + 1.5, y + 1.5, w - 3, cell - 3); g.stroke(); } }
    } },
  cobble(c, g, cell, v, R){ c.width = cell*4; c.height = cell*2; g.lineWidth = Math.max(1, v*cell*.45);
    for (let row = 0; row < 2; row++) for (let k = -1; k < 5; k++){ const x = k*cell + (row % 2)*cell/2, y = row*cell; g.beginPath(); g.ellipse(x + cell/2, y + cell/2, cell*.44, cell*.38, (R() - .5)*.4, 0, 7); g.stroke(); } },
  tiles(c, g, cell, v){ c.width = c.height = cell; const w = Math.max(1, v*cell*.4); g.fillRect(0, 0, cell, w); g.fillRect(0, 0, w, cell); },
  planks(c, g, cell, v){ c.width = cell*8; c.height = cell*2; const w = Math.max(1, v*cell*.35); g.fillRect(0, 0, c.width, w); g.fillRect(0, cell, c.width, w); g.fillRect(cell*2, 0, w, cell); g.fillRect(cell*6, cell, w, cell);
    g.lineWidth = Math.max(.6, w*.5); g.globalAlpha = .6; g.beginPath(); g.moveTo(cell*3, cell*.5); g.quadraticCurveTo(cell*4, cell*.3, cell*5, cell*.5); g.moveTo(cell*.5, cell*1.5); g.quadraticCurveTo(cell*1.5, cell*1.7, cell*3, cell*1.5); g.stroke(); g.globalAlpha = 1; },
  tatami(c, g, cell, v){ c.width = cell*4; c.height = cell*8; const w = Math.max(1, v*cell*.5); g.strokeStyle = g.fillStyle;
    g.fillRect(0, 0, c.width, w*2.5); g.fillRect(cell*2, 0, w*2.5, c.height); g.fillRect(0, cell*4, cell*2, w*2.5);
    g.globalAlpha = .45; g.lineWidth = Math.max(.5, w*.35); for (let x = 0; x < c.width; x += Math.max(2, cell/5)){ g.beginPath(); g.moveTo(x, 0); g.lineTo(x, c.height); g.stroke(); } g.globalAlpha = 1; },
  shoji(c, g, cell, v){ c.width = cell*2; c.height = Math.round(cell*2.6); const w = Math.max(1, v*cell*.25); g.fillRect(0, 0, c.width, w); g.fillRect(0, 0, w, c.height); g.fillRect(cell, 0, w, c.height); g.fillRect(0, Math.round(cell*1.3), c.width, w); },
  herring(c, g, cell, v){ c.width = cell*2; c.height = cell*2; g.lineWidth = Math.max(1, v*cell*.3); g.lineCap = 'square';
    for (let k = -2; k < 4; k++){ const y = k*cell; g.beginPath(); g.moveTo(0, y); g.lineTo(cell, y + cell); g.lineTo(cell*2, y); g.stroke(); g.beginPath(); g.moveTo(cell/2, y + cell/2); g.lineTo(0, y + cell); g.moveTo(cell*1.5, y + cell/2); g.lineTo(cell*2, y + cell); g.stroke(); } },
  chain(c, g, cell, v){ c.width = c.height = cell; g.lineWidth = Math.max(1, v*cell*.25); g.beginPath(); g.moveTo(cell/2, 0); g.lineTo(cell, cell/2); g.lineTo(cell/2, cell); g.lineTo(0, cell/2); g.closePath(); g.stroke(); },
  hex(c, g, cell, v){ const s = cell/2, h = Math.sqrt(3)*s; c.width = Math.round(s*3); c.height = Math.round(h); g.lineWidth = Math.max(1, v*cell*.25);
    const hx = (x, y) => { g.beginPath(); for (let k = 0; k < 6; k++){ const a = k*Math.PI/3; g.lineTo(x + Math.cos(a)*s, y + Math.sin(a)*s); } g.closePath(); g.stroke(); };
    hx(0, 0); hx(s*3, 0); hx(0, h); hx(s*3, h); hx(s*1.5, h/2); },
  gravel(c, g, cell, v, R){ c.width = c.height = 96; g.lineWidth = 1; const n = Math.round(96*96*v/(cell*4));
    for (let k = 0; k < n; k++){ const x = R()*96, y = R()*96, r = 1 + R()*cell*.3; g.beginPath(); g.ellipse(x, y, r, r*.75, R()*3, 0, 7); R() < .25 ? g.fill() : g.stroke(); } },
  concrete(c, g, cell, v, R){ c.width = c.height = 128; for (let k = 0; k < 128*128*v/40; k++){ g.globalAlpha = .3 + R()*.6; g.fillRect(R()*128, R()*128, 1 + R()*1.5, 1 + R()*1.5); }
    g.globalAlpha = 1; for (let k = 0; k < 4; k++){ g.beginPath(); g.arc(R()*128, R()*128, 1.2 + R()*1.5, 0, 7); g.fill(); } },
  stripes(c, g, cell, v){ c.width = cell*2; c.height = 4; g.fillRect(0, 0, Math.max(1, v*cell*2), 4); g.globalAlpha = .5; g.fillRect(cell, 0, Math.max(1, v*cell*.5), 4); g.globalAlpha = 1; },
};
