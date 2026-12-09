// Ink Dojo — hands, feet, pose figures, head construction and anatomy stamps (128 box, black mask).
// Hands are built from real finger chains: each finger has three segments and a curl (0 straight … 1 fist),
// so the same builder makes open hands, fists, pointing, peace signs and claws. Poses are inked contour
// figures built from joint angles, so the script importer can place a figure in any pose (drawPose).

const PI = Math.PI, rad = d => d*PI/180;
const line = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.stroke(); };
const out = (g, fn) => { g.save(); g.globalCompositeOperation = 'destination-out'; fn(); g.restore(); };

// a limb-like shape from a (radius ra) to b (radius rb), swelling by `bulge` at `peak` (0..1 along it)
function limbShape(g, a, b, ra, rb, bulge = 0, peak = .4){
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-6, u = [dx/l, dy/l], n = [-u[1], u[0]], ang = Math.atan2(u[1], u[0]);
  const N = 12, rr = t => ra + (rb - ra)*t + bulge*(t < peak ? Math.sin(PI/2*t/peak) : Math.cos(PI/2*(t - peak)/(1 - peak)));
  g.beginPath();
  for (let i = 0; i <= N; i++){ const t = i/N, r = rr(t); g.lineTo(a[0] + u[0]*l*t + n[0]*r, a[1] + u[1]*l*t + n[1]*r); }
  g.arc(b[0], b[1], rb, ang + PI/2, ang - PI/2, true);
  for (let i = N; i >= 0; i--){ const t = i/N, r = rr(t); g.lineTo(a[0] + u[0]*l*t - n[0]*r, a[1] + u[1]*l*t - n[1]*r); }
  g.arc(a[0], a[1], ra, ang - PI/2, ang + PI/2, true);
  g.closePath();
}
const capsule = (g, a, b, ra, rb) => limbShape(g, a, b, ra, rb);
// draw shapes as ONE inked contour that covers what is under it; the line is heavier on the lower-right (shadow) side
function union(g, shapes, w, solid = false){
  if (solid){ for (const s of shapes){ s(); g.fill(); } return; }
  g.save(); g.translate(w*.32, w*.42); g.lineWidth = w*2.1; for (const s of shapes){ s(); g.fill(); g.stroke(); } g.restore();
  g.lineWidth = w*2; for (const s of shapes){ s(); g.fill(); g.stroke(); }
  out(g, () => { for (const s of shapes){ s(); g.fill(); } });
}
// a thin crease that tapers at both ends (a quadratic curve a → c → b)
function crease(g, a, c, b, w){
  const N = 10; let p = a;
  for (let i = 1; i <= N; i++){ const t = i/N, q = [(1 - t)*(1 - t)*a[0] + 2*(1 - t)*t*c[0] + t*t*b[0], (1 - t)*(1 - t)*a[1] + 2*(1 - t)*t*c[1] + t*t*b[1]];
    g.lineWidth = Math.max(.15, w*Math.sin(PI*(i - .5)/N)); line(g, p[0], p[1], q[0], q[1]); p = q; }
}

// ---------------------------------------------------------------- hands
// Palm toward the viewer, fingers up, thumb on the left. o.f = [[spread°, curl] × index, middle, ring, pinky],
// o.th = {a: [three 2D angles], over: true if it crosses in front of the fingers}, o.rot (turns the whole hand),
// o.back (back of the hand: nails and knuckles instead of palm lines)
const FINGERS = [
  {b: [46, 63], r: 4.6, L: [20, 12.5, 10]}, {b: [57.5, 59.5], r: 4.8, L: [22.5, 14, 10.5]},
  {b: [68.8, 61], r: 4.5, L: [21, 13, 10]}, {b: [79, 65.5], r: 3.9, L: [16, 10.5, 8.5]},
];
const SPREAD = [-6, -1, 4, 10];
function hand(g, o){
  const W = 1.55, U = [], folded = [], joints = [], tips = [];
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.translate(64, 84); g.rotate(rad(o.rot || 0)); g.scale(o.s || 1, o.s || 1); g.translate(-64, -84);
  // palm with the thumb mound, and the wrist
  U.push(() => { g.beginPath(); g.moveTo(42, 63); g.bezierCurveTo(39, 72, 37, 80, 37, 88); g.bezierCurveTo(36, 100, 44, 110, 52, 114);
    g.lineTo(76, 116); g.bezierCurveTo(84, 104, 86, 84, 83, 66); g.bezierCurveTo(74, 58, 54, 57, 42, 63); g.closePath(); });
  U.push(() => limbShape(g, [64.5, 104], [64.5, 150], 12.8, 13.2));
  FINGERS.forEach((F, i) => {
    const [sp, c] = o.f[i], dA = rad(-90 + SPREAD[i] + sp), d = [Math.cos(dA), Math.sin(dA)];
    const bends = [c*88, c*105, c*72], rs = [F.r, F.r*.95, F.r*.9, F.r*.8]; let th = 0, p = F.b;
    for (let k = 0; k < 3; k++){
      th += bends[k]; const cs = Math.cos(rad(th)), q = [p[0] + d[0]*F.L[k]*cs, p[1] + d[1]*F.L[k]*cs];
      const a = p, b = q, ra = rs[k], rb = rs[k + 1];
      if (cs > -.2){ U.push(() => limbShape(g, a, b, ra, rb, -.22, .5)); if (cs > .5 && k < 2) joints.push([b, d, rb]); if (k === 2 && cs > .5) tips.push([b, d, rb]); }
      else folded.push([() => limbShape(g, a, b, ra*1.04, rb*1.04, .2, .5), a, d, ra]);
      p = q;
    }
  });
  const T = o.th, tb = T.b || [41, 97], TL = [16, 12.5, 10.5], TR = [7.6, 6, 5.5, 4.5], tp = [tb];
  T.a.forEach((a, k) => tp.push([tp[k][0] + Math.cos(rad(a))*TL[k], tp[k][1] + Math.sin(rad(a))*TL[k]]));
  const thumb = [0, 1, 2].map(k => () => limbShape(g, tp[k], tp[k + 1], TR[k], TR[k + 1], k ? -.15 : .6, .45));
  if (!T.over) U.push(...thumb);
  union(g, U, W);
  // inside lines: palm creases or knuckles, finger joint creases, nails
  if (!o.back){
    crease(g, [83, 75], [70, 70], [57, 73], 1.1);                    // heart line
    crease(g, [46, 74], [56, 78], [68, 85], 1);                     // head line
    crease(g, [45, 73], [46, 90], [55, 106], 1.1);                  // life line (thumb mound)
    crease(g, [81, 98], [76, 100], [72, 104], .6);
  } else {
    for (const F of FINGERS.slice(0, 3)) crease(g, [F.b[0] - 3, F.b[1] + 4], [F.b[0], F.b[1] + 1.5], [F.b[0] + 3, F.b[1] + 4], .8);
    crease(g, [50, 96], [62, 92], [76, 96], .6);
  }
  for (const [b, d, r] of joints){ const n = [-d[1], d[0]], m = o.back ? -1.2 : 1.2;
    crease(g, [b[0] - n[0]*r*.6, b[1] - n[1]*r*.6], [b[0] + d[0]*m, b[1] + d[1]*m], [b[0] + n[0]*r*.6, b[1] + n[1]*r*.6], .85); }
  if (o.back) for (const [b, d, r] of tips){ g.lineWidth = .9; const ang = Math.atan2(d[1], d[0]); g.beginPath(); g.ellipse(b[0] - d[0]*r*.55, b[1] - d[1]*r*.55, r*.95, r*.6, ang, 0, 7); g.stroke(); }
  // folded fingers sit in front of the palm, pinky first so the index finger is on top
  for (let i = folded.length - 1; i >= 0; i--){ const [s, a, d, r] = folded[i]; union(g, [s], W); const n = [-d[1], d[0]]; crease(g, [a[0] - n[0]*r*.7, a[1] - n[1]*r*.7], [a[0] - d[0]*1.5, a[1] - d[1]*1.5], [a[0] + n[0]*r*.7, a[1] + n[1]*r*.7], .7); }
  if (T.over) union(g, thumb, W);
  { const e = tp[3], a = rad(T.a[2]), c = Math.cos(a), s = Math.sin(a); g.lineWidth = .9;                       // thumbnail
    if (T.over || o.back){ g.beginPath(); g.ellipse(e[0] - c*3.2, e[1] - s*3.2, 3.6, 2.7, a, 0, 7); g.stroke(); }
    crease(g, [tp[2][0] - s*4, tp[2][1] + c*4], [tp[2][0] + c*1.2, tp[2][1] + s*1.2], [tp[2][0] + s*4, tp[2][1] - c*4], .8); }
  g.restore();
}
const OPEN = [[0, 0], [0, 0], [0, 0], [0, 0]], FIST = [[0, 1], [0, 1], [0, 1], [0, 1]];
const THUMB_OUT = {a: [-148, -126, -116]}, THUMB_OVER = {a: [-40, -8, 8], over: true}, THUMB_SIDE = {a: [-150, -172, -180]};

// ---------------------------------------------------------------- pose figures
// angles in degrees: 0 = down, 90 = toward the right of the page, 180 = up, -90 = left.
// a1/l1 = the arm/leg on the left of the page, a2/l2 = the right. t = torso lean, sw = body width (1 front, .35 side),
// face = where the face points (-1 left … 0 front … 1 right), hd = extra head tilt, f1/f2 = foot angles (null = foot toward us),
// back = limbs drawn behind the body. Lengths are in head heights (an 8-head figure).
const LEN8 = {torso: 2.5, shoulder: .95, hip: .5, upper: 1.45, fore: 1.25, thigh: 1.95, shin: 1.85, head: 1};
const CHIBI = {torso: 1.3, shoulder: .6, hip: .36, upper: .72, fore: .62, thigh: .8, shin: .72, head: 1.9};
const dirv = a => [Math.sin(rad(a)), Math.cos(rad(a))];
export const POSES = {
  stand:     {t: 0, a1: [-8, -4], a2: [8, 4], l1: [-4, 0], l2: [4, 0]},
  relaxed:   {t: 3, hd: -6, a1: [-5, -2], a2: [42, -40], l1: [-1, 2], l2: [12, 2]},
  hips:      {t: 0, a1: [-48, 48], a2: [48, -48], l1: [-10, -2], l2: [10, 2]},
  walk:      {sw: .35, face: 1, t: 4, a1: [-24, -12], a2: [26, 55], l1: [24, 6], l2: [-18, -42], f1: 90, f2: 70, back: ['a2', 'l2']},
  run:       {sw: .35, face: 1, t: 16, a1: [-55, 30], a2: [55, 145], l1: [72, -8], l2: [-32, -105], f1: 80, f2: 140, back: ['a2', 'l2']},
  jump:      {t: 0, a1: [-150, -165], a2: [150, 165], l1: [-28, -8], l2: [28, 8]},
  cheer:     {t: -3, hd: 6, a1: [-10, -5], a2: [158, 180], l1: [-5, 0], l2: [6, 0]},
  wave:      {t: 0, hd: 5, a1: [-6, -3], a2: [118, 172], l1: [-4, 0], l2: [5, 0]},
  point:     {sw: .7, face: .6, t: 0, a1: [-6, -3], a2: [90, 90], l1: [-6, 0], l2: [6, 2]},
  think:     {t: 0, hd: 8, a1: [8, 82], a2: [16, 200], l1: [-3, 0], l2: [5, 0]},
  crossed:   {t: 0, a1: [-12, 80], a2: [12, -80], l1: [-6, 0], l2: [6, 0]},
  fight:     {sw: .7, face: .4, t: 6, a1: [-34, 172], a2: [32, -172], l1: [-26, -6], l2: [26, 10]},
  punch:     {sw: .4, face: 1, t: 12, a1: [92, 90], a2: [24, 168], l1: [30, 2], l2: [-36, -22], f1: 90, f2: 90, back: ['a2', 'l2']},
  kick:      {sw: .4, face: 1, t: -24, a1: [60, 150], a2: [-60, -82], l1: [104, 96], l2: [-4, 0], f1: 170, f2: 90, back: ['a2', 'l2']},
  sit:       {sw: .4, face: 1, t: -4, a1: [14, 76], a2: [8, 68], l1: [86, 0], l2: [80, -4], f1: 90, f2: 90, back: ['a2', 'l2']},
  kneel:     {sw: .4, face: 1, t: 0, a1: [22, 72], a2: [6, 12], l1: [76, 0], l2: [4, -90], f1: 90, f2: 180, back: ['a2', 'l2']},
  crouch:    {sw: .4, face: 1, t: 32, a1: [60, 22], a2: [48, 12], l1: [118, 6], l2: [104, 0], f1: 90, f2: 90, back: ['a2', 'l2']},
  fall:      {t: -32, hd: -20, a1: [-128, -162], a2: [142, 118], l1: [-42, -12], l2: [32, 72]},
  fly:       {sw: .4, face: 1, t: 92, a1: [92, 90], a2: [96, 96], l1: [-88, -86], l2: [-80, -70], f1: -90, f2: -80, back: ['a2', 'l2']},
  lie:       {sw: .4, face: -.2, t: 90, hd: -90, a1: [-82, -88], a2: [-86, -92], l1: [-90, -90], l2: [-88, -86], f1: 180, f2: 180, back: ['a2', 'l2']},
};

// world-space joints for a pose, head height 1, pelvis at the origin

// joints for a pose, head height 1, pelvis at the origin
function skeleton(P, L){
  const sw = P.sw ?? 1, up = [Math.sin(rad(P.t || 0)), -Math.cos(rad(P.t || 0))], perp = [-up[1], up[0]];
  const at = (p, v, s) => [p[0] + v[0]*s, p[1] + v[1]*s];
  const pel = [0, 0], neck = at(pel, up, L.torso), sh = at(neck, up, -.28);
  const J = {pel, neck, up, perp, sw, at, head: at(neck, up, .62*L.head)};
  [['a1', -1], ['a2', 1]].forEach(([k, s]) => { const S = at(sh, perp, s*L.shoulder*Math.max(sw, .25)), E = at(S, dirv(P[k][0]), L.upper), Wr = at(E, dirv(P[k][1]), L.fore); J[k] = [S, E, Wr]; });
  [['l1', -1], ['l2', 1]].forEach(([k, s]) => { const H = at(pel, perp, s*L.hip*Math.max(sw, .3)), K = at(H, dirv(P[k][0]), L.thigh), A = at(K, dirv(P[k][1]), L.shin); J[k] = [H, K, A]; });
  return J;
}
function poseBox(J, L){
  const pts = [J.head, J.at(J.neck, J.up, 1.15*L.head), J.pel, ...J.a1, ...J.a2, ...J.l1, ...J.l2]; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of pts){ x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return [x0 - .55, y0 - .3, x1 + .55, y1 + .3];
}
// size of a pose in head heights: {w, h}
export function poseExtent(P, style = 'figure'){
  if (typeof P === 'string') P = POSES[P];
  const L = style === 'chibi' ? CHIBI : LEN8, [x0, y0, x1, y1] = poseBox(skeleton(P, L), L);
  return {w: x1 - x0, h: y1 - y0};
}
// draw a pose into a box. style: 'figure' (inked contour figure with guide lines), 'solid' (black silhouette), 'chibi'
export function drawPose(g, P, box = [4, 4, 124, 124], style = 'figure', lw = 1.6, fit = false){
  if (typeof P === 'string') P = POSES[P];
  const chibi = style === 'chibi', solid = style === 'solid', L = chibi ? CHIBI : LEN8, J = skeleton(P, L);
  const [x0, y0, x1, y1] = poseBox(J, L), bw = box[2] - box[0], bh = box[3] - box[1];
  const s = Math.min(bw/(x1 - x0), bh/(y1 - y0), fit ? 1e9 : chibi ? bh/4.3 : bh/8.4);
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.translate(box[0] + bw/2 - (x0 + x1)/2*s, box[3] - y1*s); g.scale(s, s);
  const W = lw/s, k = chibi ? .95 : 1, face = P.face || 0;
  const thin = w => { g.lineWidth = W*w; };
  const mitt = (B, C) => {
    const d = [C[0] - B[0], C[1] - B[1]], l = Math.hypot(...d) || 1, u = [d[0]/l, d[1]/l], n = [-u[1], u[0]], hs = .42*k, side = face >= 0 ? 1 : -1;
    return [() => limbShape(g, C, [C[0] + u[0]*hs*.55, C[1] + u[1]*hs*.55], .1*k, .13*k, .02),
      () => limbShape(g, [C[0] + u[0]*hs*.5, C[1] + u[1]*hs*.5], [C[0] + u[0]*hs, C[1] + u[1]*hs], .12*k, .07*k, .01),
      () => limbShape(g, [C[0] + u[0]*hs*.2, C[1] + u[1]*hs*.2], [C[0] + u[0]*hs*.5 + n[0]*side*.16*k, C[1] + u[1]*hs*.5 + n[1]*side*.16*k], .06*k, .045*k)];
  };
  const foot = (C, fa) => {
    if (fa == null) return [() => { g.beginPath(); g.ellipse(C[0], C[1] + .1, .17*k, .13*k, 0, 0, 7); }];
    const v = dirv(fa), dn = dirv(fa - 90), p = (a, b) => [C[0] + v[0]*a*k + dn[0]*b*k, C[1] + v[1]*a*k + dn[1]*b*k];
    return [() => { const h = p(-.2, .1), hb = p(-.16, .17), t = p(.78, .17), tt = p(.8, .07), ins = p(.3, -.06), an = p(.05, -.14);
      g.beginPath(); g.moveTo(...an); g.quadraticCurveTo(...p(-.18, -.06), ...h); g.quadraticCurveTo(...p(-.2, .17), ...hb); g.lineTo(...t);
      g.quadraticCurveTo(...p(.86, .14), ...tt); g.quadraticCurveTo(...p(.55, -.02), ...ins); g.quadraticCurveTo(...p(.14, -.08), ...an); g.closePath(); }];
  };
  const limb = key => {
    const [A, B, C] = J[key], arm = key[0] === 'a', sh = [];
    if (arm){ sh.push(() => limbShape(g, A, B, .26*k, .17*k, .05*k, .3), () => limbShape(g, B, C, .17*k, .11*k, .05*k, .25), ...mitt(B, C)); }
    else sh.push(() => limbShape(g, A, B, .34*k, .2*k, .05*k, .25), () => limbShape(g, B, C, .2*k, .11*k, .07*k, .28), ...foot(C, P['f' + key[1]]));
    union(g, sh, W, solid);
    if (!solid){ const d1 = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(...d1) || 1, n = [-d1[1]/l, d1[0]/l], r = arm ? .1*k : .12*k;
      thin(.5); g.beginPath(); g.moveTo(B[0] - n[0]*r, B[1] - n[1]*r); g.quadraticCurveTo(B[0] + d1[0]/l*.05, B[1] + d1[1]/l*.05, B[0] + n[0]*r, B[1] + n[1]*r); g.stroke(); }
  };
  // torso: one contour from the neck through chest, waist and hips
  const tw = Math.max(J.sw, .62)*(chibi ? .72 : 1), fwd = Math.abs(face) > .5 && J.sw < .6 ? face*.12 : 0;
  const T = (x, y) => { const xx = x*tw + (y > 1 ? fwd : 0); return [J.pel[0] + J.perp[0]*xx + J.up[0]*y*L.torso/2.5, J.pel[1] + J.perp[1]*xx + J.up[1]*y*L.torso/2.5]; };
  const side = [[.2, 2.6], [.55, 2.42], [.88, 2.22], [.8, 1.9], [.74, 1.5], [.58, .95], [.66, .45], [.72, .1], [.6, -.2], [.12, -.36]];
  const torso = () => { g.beginPath(); g.moveTo(...T(0, 2.62));
    for (const [x, y] of side) g.lineTo(...T(x, y));
    g.lineTo(...T(0, -.4));
    for (const [x, y] of [...side].reverse()) g.lineTo(...T(-x, y));
    g.closePath(); };
  const neck = () => limbShape(g, J.at(J.neck, J.up, -.2), J.at(J.neck, J.up, .35*L.head), .17*k, .15*k);
  const hA = Math.atan2(J.up[1], J.up[0]) + PI/2 + rad(P.hd || 0), HS = L.head;
  const head = () => { g.save(); g.translate(...J.head); g.rotate(hA); g.scale(HS, HS);
    const f = face, jx = f*.14;
    g.beginPath(); g.moveTo(-.4, -.05); g.bezierCurveTo(-.46, -.62, .46, -.62, .4, -.05);
    g.bezierCurveTo(.38 + jx*.5, .2, .28 + jx, .36, .04 + jx*1.6, .48); g.bezierCurveTo(-.2 + jx, .42, -.36 + jx*.3, .22, -.4, -.05); g.closePath(); g.restore(); };
  const back = P.back || [];
  for (const key of ['a1', 'a2', 'l1', 'l2']) if (back.includes(key)) limb(key);
  for (const key of ['l1', 'l2']) if (!back.includes(key)) limb(key);
  union(g, [torso, neck], W, solid);
  if (!solid){   // chest, navel and centre guide lines
    thin(.45); const c1 = T(0, 2.5), c2 = T(0, -.3); line(g, ...c1, ...c2);
    g.beginPath(); g.moveTo(...T(-.62, 1.62)); g.quadraticCurveTo(...T(-.32, 1.32), ...T(-.05, 1.55)); g.stroke();
    g.beginPath(); g.moveTo(...T(.62, 1.62)); g.quadraticCurveTo(...T(.32, 1.32), ...T(.05, 1.55)); g.stroke();
    g.beginPath(); g.moveTo(...T(-.6, .12)); g.quadraticCurveTo(...T(0, -.12), ...T(.6, .12)); g.stroke();
  }
  union(g, [head], W, solid);
  if (!solid){ g.save(); g.translate(...J.head); g.rotate(hA); g.scale(HS, HS); thin(.45/HS);
    const f = face; g.beginPath(); g.ellipse(0, 0, Math.max(.02, .4*Math.abs(f)), .48, 0, f >= 0 ? -PI/2 : PI/2, f >= 0 ? PI/2 : PI*1.5); g.stroke();
    g.beginPath(); g.ellipse(0, .02, .41, .07, 0, 0, PI); g.stroke(); g.restore(); }
  for (const key of ['a1', 'a2']) if (!back.includes(key)) limb(key);
  g.restore();
}
// ---------------------------------------------------------------- tips
const hp = o => g => hand(g, o);
const poseTip = (name, style) => g => drawPose(g, POSES[name], [6, 4, 122, 124], style);
const POSE_LIST = Object.keys(POSES);

export const BODY_TIPS = {
  // hands
  handOpen: hp({f: OPEN, th: THUMB_OUT}),
  handSpread: hp({f: [[-14, 0], [-3, 0], [8, 0], [20, 0]], th: {a: [-170, -150, -140]}}),
  handBack: hp({f: [[-4, 0], [0, 0], [3, 0], [6, .08]], th: {a: [-142, -122, -112]}, back: true}),
  handRelaxed: hp({f: [[0, .18], [0, .3], [2, .4], [4, .5]], th: {a: [-130, -108, -98]}}),
  handFist: hp({f: FIST, th: THUMB_OVER, s: 1.05}),
  handPoint: hp({f: [[0, 0], [0, 1], [0, 1], [0, 1]], th: THUMB_OVER}),
  handPeace: hp({f: [[-12, 0], [8, 0], [0, 1], [0, 1]], th: THUMB_OVER}),
  handThumbUp: hp({f: FIST, th: THUMB_SIDE, rot: 90, s: .9}),
  handRock: hp({f: [[-6, 0], [0, 1], [0, 1], [10, 0]], th: THUMB_OVER}),
  handOK: hp({f: [[6, .6], [-2, 0], [4, 0], [12, 0]], th: {a: [-112, -82, -50], over: true}}),
  handClaw: hp({f: [[-18, .36], [-6, .38], [7, .38], [20, .36]], th: {a: [-168, -150, -128]}}),
  handGrab: hp({f: [[-8, .3], [-2, .32], [4, .34], [10, .36]], th: {a: [-160, -130, -100]}}),
  handGun: hp({f: [[0, 0], [0, 1], [0, 1], [0, 1]], th: THUMB_SIDE, rot: 90, s: .85}),
  handWave: hp({f: [[-10, 0], [-2, 0], [6, 0], [16, 0]], th: {a: [-160, -138, -128]}, rot: -16, s: .92}),
  handStop: hp({f: [[-2, 0], [0, 0], [2, 0], [4, 0]], th: {a: [-140, -118, -108]}, rot: 0, back: false, s: 1}),
  handPinch: hp({f: [[2, .5], [2, .25], [4, .35], [8, .45]], th: {a: [-108, -80, -62], over: true}}),

  // feet
  footSide(g){ g.lineWidth = 2.6; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(44, 8); g.lineTo(46, 70); g.bezierCurveTo(44, 86, 30, 96, 26, 108); g.bezierCurveTo(24, 118, 34, 120, 44, 118);
    g.bezierCurveTo(70, 118, 92, 120, 110, 116); g.bezierCurveTo(120, 114, 122, 104, 112, 100); g.bezierCurveTo(96, 96, 84, 92, 72, 76); g.lineTo(66, 8); g.stroke();
    g.lineWidth = 1.4; g.beginPath(); g.arc(56, 84, 5, 0, 7); g.stroke(); g.beginPath(); g.moveTo(100, 100); g.quadraticCurveTo(106, 104, 112, 104); g.stroke(); },
  footFront(g){ g.lineWidth = 2.6; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(52, 6); g.lineTo(50, 66); g.bezierCurveTo(40, 80, 34, 96, 36, 112); g.bezierCurveTo(44, 122, 86, 122, 94, 110); g.bezierCurveTo(92, 92, 86, 78, 78, 66); g.lineTo(76, 6); g.stroke();
    g.lineWidth = 1.4; [[42, 110, 6], [55, 113, 5], [66, 114, 4.4], [76, 113, 4], [86, 110, 3.6]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, PI*1.05, PI*1.95); g.stroke(); });
    g.beginPath(); g.arc(46, 66, 4, 0, 7); g.stroke(); g.beginPath(); g.arc(82, 64, 4, 0, 7); g.stroke(); },
  sneaker(g){ g.lineWidth = 2.6; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(34, 52); g.lineTo(66, 50); g.bezierCurveTo(74, 64, 84, 72, 104, 80); g.bezierCurveTo(120, 86, 122, 98, 116, 104); g.lineTo(18, 104); g.bezierCurveTo(14, 90, 20, 70, 34, 52); g.closePath();
    out(g, () => g.fill()); g.stroke();
    g.beginPath(); g.moveTo(14, 104); g.lineTo(120, 104); g.lineTo(118, 114); g.lineTo(16, 114); g.closePath(); out(g, () => g.fill()); g.stroke();
    g.lineWidth = 1.4; line(g, 20, 109, 116, 109);
    for (let k = 0; k < 4; k++) line(g, 66 + k*7, 56 + k*5, 76 + k*7, 52 + k*5);
    g.beginPath(); g.moveTo(40, 92); g.quadraticCurveTo(70, 80, 100, 96); g.stroke(); },

  // poses (inked contour figures) and silhouettes
  ...Object.fromEntries(POSE_LIST.map(k => ['pose_' + k, poseTip(k, 'figure')])),
  chibiPose(g, R){ const k = POSE_LIST[Math.floor(R()*POSE_LIST.length)]; drawPose(g, POSES[k], [10, 4, 118, 124], 'chibi', 1.8); },
  crowd(g, R){ const k = ['stand', 'relaxed', 'walk', 'hips', 'crossed', 'think', 'wave', 'point', 'cheer'][Math.floor(R()*9)];
    if (R() < .5){ g.translate(128, 0); g.scale(-1, 1); } drawPose(g, POSES[k], [14, 4, 114, 124], 'solid'); },

  // head construction
  headFront(g){ g.lineWidth = 1.8; g.beginPath(); g.arc(64, 52, 36, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(30, 62); g.bezierCurveTo(34, 96, 50, 120, 64, 122); g.bezierCurveTo(78, 120, 94, 96, 98, 62); g.stroke();
    g.lineWidth = 1.1; line(g, 64, 14, 64, 124); line(g, 28, 52, 100, 52); line(g, 32, 74, 96, 74); line(g, 40, 98, 88, 98);
    g.beginPath(); g.ellipse(64, 52, 36, 9, 0, 0, PI); g.stroke(); },
  headThreeQ(g){ g.lineWidth = 1.8; g.beginPath(); g.arc(60, 52, 36, 0, 7); g.stroke();
    g.beginPath(); g.ellipse(38, 56, 12, 20, -.1, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(32, 74); g.bezierCurveTo(44, 106, 64, 120, 80, 120); g.bezierCurveTo(90, 116, 96, 92, 95, 62); g.stroke();
    g.lineWidth = 1.1; g.beginPath(); g.moveTo(78, 16); g.bezierCurveTo(92, 44, 92, 84, 82, 120); g.stroke();
    g.beginPath(); g.ellipse(60, 52, 36, 9, 0, 0, PI); g.stroke(); line(g, 52, 74, 96, 74); line(g, 60, 98, 92, 98); },
  headSide(g){ g.lineWidth = 1.8; g.beginPath(); g.arc(58, 50, 36, 0, 7); g.stroke();
    g.beginPath(); g.ellipse(52, 54, 11, 18, 0, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(40, 82); g.bezierCurveTo(56, 108, 70, 118, 86, 118); g.bezierCurveTo(96, 116, 96, 106, 94, 96); g.stroke();
    g.lineWidth = 1.1; line(g, 22, 50, 100, 50); line(g, 64, 72, 98, 72); line(g, 92, 14, 92, 96); },

  // anatomy
  abs(g){ g.lineWidth = 2; g.lineCap = 'round';
    line(g, 64, 10, 64, 116);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++){ const y = 18 + k*30; g.beginPath(); g.moveTo(64 + s*4, y + 2); g.bezierCurveTo(64 + s*26, y, 64 + s*30, y + 12, 64 + s*26, y + 24); g.stroke(); }
    for (const s of [-1, 1]){ g.beginPath(); g.moveTo(64 + s*30, 8); g.bezierCurveTo(64 + s*40, 40, 64 + s*38, 90, 64 + s*16, 120); g.stroke();
      g.lineWidth = 1.2; for (let k = 0; k < 3; k++){ line(g, 64 + s*(42 - k*2), 30 + k*14, 64 + s*(50 - k), 26 + k*14); } g.lineWidth = 2; } },
  collarbone(g){ g.lineWidth = 2.2; g.lineCap = 'round';
    for (const s of [-1, 1]){ g.beginPath(); g.moveTo(64 + s*6, 60); g.bezierCurveTo(64 + s*24, 52, 64 + s*36, 66, 64 + s*58, 56); g.stroke();
      g.lineWidth = 1.5; g.beginPath(); g.moveTo(64 + s*22, 8); g.quadraticCurveTo(64 + s*12, 38, 64 + s*5, 56); g.stroke(); g.lineWidth = 2.2; }
    g.beginPath(); g.arc(64, 60, 5, PI*.1, PI*.9); g.stroke(); },
  muscleArm(g){ g.lineWidth = 2.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(10, 40); g.bezierCurveTo(40, 18, 72, 26, 92, 42); g.bezierCurveTo(104, 36, 116, 38, 124, 46); g.stroke();
    g.beginPath(); g.moveTo(10, 84); g.bezierCurveTo(44, 96, 70, 88, 90, 78); g.bezierCurveTo(104, 82, 116, 80, 124, 74); g.stroke();
    g.lineWidth = 1.4; g.beginPath(); g.moveTo(30, 54); g.quadraticCurveTo(58, 44, 80, 56); g.stroke(); g.beginPath(); g.moveTo(84, 48); g.quadraticCurveTo(92, 60, 88, 74); g.stroke(); },
  knuckles(g){ g.lineWidth = 1.8; g.lineCap = 'round';
    for (let k = 0; k < 4; k++){ const x = 22 + k*28, y = 64 - Math.sin(k/3*PI)*8; g.beginPath(); g.arc(x, y, 10, PI*1.1, PI*1.9); g.stroke(); g.lineWidth = 1.1; line(g, x - 5, y + 10, x + 5, y + 10); line(g, x - 4, y + 14, x + 4, y + 14); g.lineWidth = 1.8; } },
};
export const BODY_TIP_NAMES = Object.keys(BODY_TIPS);
