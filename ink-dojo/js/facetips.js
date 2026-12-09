// Ink Dojo — eyes, mouths, brows, noses and expression marks (stamps in a 128 box, black mask).
// Eyes are drawn as the character's right eye (outer corner on the left of the box, inner corner on the
// right); the "Flip stamp" option mirrors them for the other eye. Brushes using these set backfill so the
// white of the eye and the inside of mouths cover whatever is under them.

const T = 128;
const line = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.stroke(); };
const clear = fn => g => { g.save(); g.globalCompositeOperation = 'destination-out'; fn(g); g.restore(); };
const spike = (g, x, y, a, len, w) => { const c = Math.cos(a), s = Math.sin(a), nx = -s*w/2, ny = c*w/2; g.beginPath(); g.moveTo(x + nx, y + ny); g.lineTo(x + c*len, y + s*len); g.lineTo(x - nx, y - ny); g.closePath(); g.fill(); };
const quadAt = (a, c, b, t) => [(1 - t)*(1 - t)*a[0] + 2*(1 - t)*t*c[0] + t*t*b[0], (1 - t)*(1 - t)*a[1] + 2*(1 - t)*t*c[1] + t*t*b[1]];

// ---------------------------------------------------------------- the eye builder
// o: up (lid arch), low (lower lid depth), tilt (outer corner lift), lid (upper line weight), iris ('shojo' | 'shonen' | 'real' | 'dark' | 'shock' | 'none'),
//    irisR, irisTall, look (x shift), irisDy, pupil (0..1), lashes, wing, lowLine, lowLash, crease, brow ('calm' | 'angry' | 'worried' | 'up' | null), shine (highlight count)
function eye(g, o){
  const A = [12, 64 - (o.tilt || 0)], B = [116, 66];                // outer corner, inner corner
  const cu = [56, 64 - o.up*1.9], cl = [62, 66 + o.low*1.9];
  const opening = () => { g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(...cu, ...B); g.quadraticCurveTo(...cl, ...A); g.closePath(); };
  // white of the eye stays clear; draw the iris clipped to the opening
  g.save(); opening(); g.clip();
  const ix = 62 + (o.look || 0), iy = 66 + (o.irisDy || 0), rx = o.irisR || 24, ry = rx*(o.irisTall || 1.25);
  const iris = () => { g.beginPath(); g.ellipse(ix, iy, rx, ry, 0, 0, Math.PI*2); };
  const pr = rx*(o.pupil ?? .42);
  switch (o.iris){
    case 'shojo': {
      g.lineWidth = 3; iris(); g.stroke();
      g.save(); iris(); g.clip();
      g.fillRect(0, 0, T, iy - ry*.15);                                         // dark upper half
      g.lineWidth = 1.2; for (let k = 0; k < 26; k++){ const a = k/26*Math.PI*2; line(g, ix + Math.cos(a)*pr, iy + Math.sin(a)*pr*1.2, ix + Math.cos(a)*rx, iy + Math.sin(a)*ry); }
      g.lineWidth = 1; g.beginPath(); g.ellipse(ix, iy + ry*.25, rx*.7, ry*.5, 0, 0, Math.PI); g.stroke();
      g.restore();
      g.beginPath(); g.ellipse(ix, iy, pr, pr*1.25, 0, 0, 7); g.fill();
      break;
    }
    case 'shonen': {
      g.lineWidth = 2.6; iris(); g.stroke();
      g.save(); iris(); g.clip(); g.fillRect(0, 0, T, iy - ry*.35); g.lineWidth = 1.1; for (let y = iy - ry*.35; y < iy + ry; y += 3.2) line(g, ix - rx, y + (y - iy)*.2, ix + rx, y); g.restore();
      g.beginPath(); g.ellipse(ix, iy, pr, pr*1.2, 0, 0, 7); g.fill();
      break;
    }
    case 'real': {
      g.lineWidth = 2; iris(); g.stroke();
      g.lineWidth = .8; for (let k = 0; k < 40; k++){ const a = k/40*Math.PI*2, r0 = pr*1.15, r1 = rx*(.75 + (k % 3)*.08); line(g, ix + Math.cos(a)*r0, iy + Math.sin(a)*r0*1.2, ix + Math.cos(a)*r1, iy + Math.sin(a)*r1*(ry/rx)); }
      g.beginPath(); g.ellipse(ix, iy, pr, pr*1.2, 0, 0, 7); g.fill();
      g.lineWidth = .7; for (let y = 0; y < 8; y += 1.6) line(g, 18, A[1] - 10 + y*2.2, 110, B[1] - 26 + y*2.2);   // lid shadow
      break;
    }
    case 'dark': { iris(); g.fill(); break; }
    case 'shock': { g.lineWidth = 1.6; g.beginPath(); g.arc(ix, iy, 8, 0, 7); g.stroke(); g.beginPath(); g.arc(ix, iy, 3.4, 0, 7); g.fill(); break; }
  }
  // highlights (cut to white)
  const sh = o.shine ?? 2;
  clear(g => {
    if (sh >= 1){ g.beginPath(); g.ellipse(ix - rx*.38, iy - ry*.42, rx*.3, ry*.24, -.3, 0, 7); g.fill(); }
    if (sh >= 2){ g.beginPath(); g.arc(ix + rx*.42, iy + ry*.48, rx*.13, 0, 7); g.fill(); }
    if (sh >= 3){ const x = ix + rx*.32, y = iy - ry*.1, s = rx*.22; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s*.25, y - s*.25); g.lineTo(x + s, y); g.lineTo(x + s*.25, y + s*.25); g.lineTo(x, y + s); g.lineTo(x - s*.25, y + s*.25); g.lineTo(x - s, y); g.lineTo(x - s*.25, y - s*.25); g.fill(); }
  })(g);
  g.restore();
  // upper lid: a lens that is thick in the middle and outer third, thin at the inner corner
  const lid = o.lid || 6;
  g.beginPath(); g.moveTo(A[0] - 2, A[1] + 1); g.quadraticCurveTo(cu[0], cu[1] - lid*.6, B[0], B[1]); g.quadraticCurveTo(cu[0] - 6, cu[1] + lid*1.6, A[0] - 2, A[1] + 1); g.fill();
  if (o.wing){ g.beginPath(); g.moveTo(A[0] + 10, A[1] - 6); g.lineTo(A[0] - 10, A[1] - 12); g.lineTo(A[0] - 1, A[1] + 3); g.closePath(); g.fill(); }
  for (let k = 0; k < (o.lashes || 0); k++){ const t = .03 + k*.09, [x, y] = quadAt(A, cu, B, t); spike(g, x, y - lid*.4, -Math.PI*.72 - k*.12, 13 - k*1.5, 3.4); }
  // lower lid near the outer corner, optional lower lashes
  if (o.lowLine !== false){ g.lineWidth = o.lowLine || 1.8; g.beginPath(); for (let t = .55; t <= 1.001; t += .05){ const [x, y] = quadAt(B, cl, A, t); t === .55 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  if (o.lowLash){ g.lineWidth = 1.2; for (let k = 0; k < 3; k++){ const [x, y] = quadAt(B, cl, A, .62 + k*.1); line(g, x, y, x - 3, y + 6); } }
  if (o.crease){ g.lineWidth = 1.2; g.beginPath(); g.moveTo(A[0] + 14, A[1] - 16); g.quadraticCurveTo(cu[0], cu[1] - 12, B[0] - 10, B[1] - 16); g.stroke(); }
  if (o.brow) brow(g, o.brow, -4);
}
function brow(g, kind, dy = 0){
  const shapes = { // outer → inner
    calm: [[14, 22], [60, 6], [112, 18]], angry: [[12, 8], [60, 14], [112, 34]], worried: [[12, 30], [64, 18], [112, 6]], up: [[16, 12], [62, -2], [112, 8]],
  }[kind] || [[14, 22], [60, 6], [112, 18]];
  const [a, c, b] = shapes.map(([x, y]) => [x, y + dy + 10]);
  g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(c[0], c[1] - 4, b[0], b[1] - 2); g.lineTo(b[0], b[1] + 4); g.quadraticCurveTo(c[0], c[1] + 5, a[0], a[1] + 1); g.closePath(); g.fill();
}

export const FACE_TIPS = {
  // ------------------------------------------------------------ eyes
  eyeShojo: g => eye(g, {up: 22, low: 16, tilt: 4, lid: 6, iris: 'shojo', irisR: 27, irisTall: 1.3, lashes: 4, wing: true, lowLash: true, shine: 3}),
  eyeShonen: g => eye(g, {up: 15, low: 10, tilt: 6, lid: 7, iris: 'shonen', irisR: 19, irisTall: 1.2, pupil: .36, wing: true, shine: 1, lowLine: 2.4}),
  eyeReal: g => eye(g, {up: 14, low: 9, tilt: 2, lid: 4.5, iris: 'real', irisR: 18, irisTall: 1.05, pupil: .4, crease: true, shine: 1, lowLine: 1.4}),
  eyeChibi: g => eye(g, {up: 26, low: 24, tilt: 0, lid: 5, iris: 'dark', irisR: 30, irisTall: 1.15, shine: 2, lowLine: false}),
  eyeSharp: g => eye(g, {up: 9, low: 7, tilt: 9, lid: 7, iris: 'shonen', irisR: 15, irisTall: 1.3, pupil: .2, wing: true, shine: 0, brow: 'angry'}),
  eyeSleepy: g => eye(g, {up: 6, low: 9, tilt: -2, lid: 7, iris: 'dark', irisR: 18, irisDy: 4, shine: 1, crease: true}),
  eyeShock: g => eye(g, {up: 22, low: 18, tilt: 0, lid: 3.5, iris: 'shock', shine: 0, lowLine: 1.4, brow: 'up'}),
  eyeAngry: g => eye(g, {up: 13, low: 11, tilt: 6, lid: 7, iris: 'shonen', irisR: 17, pupil: .3, wing: true, shine: 1, brow: 'angry'}),
  eyeWorried: g => eye(g, {up: 17, low: 14, tilt: -2, lid: 5, iris: 'shojo', irisR: 23, irisDy: 4, lashes: 2, shine: 2, brow: 'worried'}),
  eyeTears(g){ eye(g, {up: 18, low: 15, tilt: 2, lid: 5, iris: 'shojo', irisR: 24, irisDy: 3, lashes: 3, shine: 3, brow: 'worried'});
    g.lineWidth = 2; g.beginPath(); g.moveTo(40, 98); g.quadraticCurveTo(54, 104, 84, 100); g.stroke();
    g.beginPath(); g.moveTo(52, 102); g.quadraticCurveTo(44, 112, 50, 122); g.quadraticCurveTo(58, 124, 58, 114); g.quadraticCurveTo(57, 107, 52, 102); g.stroke(); },
  eyeHappy(g){ g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.moveTo(16, 82); g.quadraticCurveTo(64, 22, 112, 82); g.stroke(); },
  eyeClosed(g){ g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(12, 56); g.quadraticCurveTo(64, 92, 116, 58); g.stroke();
    g.lineWidth = 2.4; for (let k = 0; k < 4; k++){ const [x, y] = quadAt([12, 56], [64, 92], [116, 58], .08 + k*.1); line(g, x, y + 2, x - 6, y + 12); } },
  eyeWink(g){ g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(14, 46); g.lineTo(108, 66); g.lineTo(18, 90); g.stroke(); },
  eyeHeart(g){ g.lineWidth = 4; g.beginPath(); g.moveTo(64, 108); g.bezierCurveTo(8, 72, 18, 22, 64, 44); g.bezierCurveTo(110, 22, 120, 72, 64, 108); g.fill();
    clear(g => { g.beginPath(); g.ellipse(44, 48, 9, 6, -.5, 0, 7); g.fill(); })(g); },
  eyeStar(g){ g.beginPath(); for (let i = 0; i < 10; i++){ const a = -Math.PI/2 + i*Math.PI/5, r = i % 2 ? 22 : 54; g.lineTo(64 + Math.cos(a)*r, 66 + Math.sin(a)*r); } g.closePath(); g.lineWidth = 5; g.stroke();
    g.beginPath(); for (let i = 0; i < 10; i++){ const a = -Math.PI/2 + i*Math.PI/5, r = i % 2 ? 10 : 26; g.lineTo(64 + Math.cos(a)*r, 66 + Math.sin(a)*r); } g.closePath(); g.fill(); },
  eyeSpiral(g){ g.lineWidth = 4.5; g.lineCap = 'round'; g.beginPath(); for (let t = 0; t < Math.PI*7; t += .08){ const r = 50*t/(Math.PI*7); g.lineTo(64 + Math.cos(t)*r, 64 + Math.sin(t)*r*.9); } g.stroke(); },
  eyeX(g){ g.lineCap = 'round'; g.lineWidth = 9; line(g, 26, 30, 102, 98); line(g, 102, 30, 26, 98); },
  eyeBlank(g){ g.lineWidth = 6; g.beginPath(); g.ellipse(64, 66, 48, 34, 0, 0, 7); g.stroke(); },
  eyeDots(g){ g.beginPath(); g.ellipse(64, 66, 13, 19, 0, 0, 7); g.fill(); },

  // ------------------------------------------------------------ brows and noses
  browCalm: g => brow(g, 'calm', 40), browAngry: g => brow(g, 'angry', 40), browWorried: g => brow(g, 'worried', 40), browUp: g => brow(g, 'up', 48),
  nose(g, R){ g.lineCap = 'round'; g.lineJoin = 'round'; const k = Math.floor(R()*4); g.lineWidth = 4.5;
    if (k === 0) line(g, 70, 30, 58, 86, 72, 92);                 // side line + base
    else if (k === 1){ line(g, 54, 84, 66, 90, 74, 84); }         // small check
    else if (k === 2){ g.beginPath(); g.moveTo(66, 70); g.lineTo(76, 90); g.lineTo(58, 90); g.closePath(); g.fill(); }   // shadow triangle
    else { line(g, 64, 28, 62, 72); line(g, 50, 90, 58, 94); line(g, 70, 94, 78, 90); } },

  // ------------------------------------------------------------ mouths
  mouthSmile(g){ g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.moveTo(24, 56); g.quadraticCurveTo(64, 92, 104, 56); g.stroke(); g.lineWidth = 3; line(g, 20, 52, 26, 60); line(g, 108, 52, 102, 60); },
  mouthGrin(g){ const m = () => { g.beginPath(); g.moveTo(22, 50); g.quadraticCurveTo(64, 46, 106, 50); g.quadraticCurveTo(96, 104, 64, 104); g.quadraticCurveTo(32, 104, 22, 50); g.closePath(); };
    m(); g.lineWidth = 4.5; g.stroke(); g.save(); m(); g.clip(); g.lineWidth = 3; g.beginPath(); g.moveTo(22, 64); g.quadraticCurveTo(64, 70, 106, 64); g.stroke();
    g.beginPath(); g.moveTo(34, 104); g.quadraticCurveTo(64, 74, 94, 104); g.closePath(); g.fill(); g.restore(); },
  mouthShout(g){ const m = () => { g.beginPath(); g.moveTo(30, 30); g.quadraticCurveTo(64, 22, 98, 30); g.quadraticCurveTo(108, 70, 90, 104); g.quadraticCurveTo(64, 116, 38, 104); g.quadraticCurveTo(20, 70, 30, 30); g.closePath(); };
    m(); g.fill(); clear(g => { g.beginPath(); g.moveTo(34, 34); g.quadraticCurveTo(64, 28, 94, 34); g.lineTo(92, 44); g.quadraticCurveTo(64, 40, 36, 44); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(40, 102); g.quadraticCurveTo(52, 78, 66, 84); g.quadraticCurveTo(80, 78, 88, 102); g.quadraticCurveTo(64, 110, 40, 102); g.fill(); })(g);
    g.lineWidth = 2; line(g, 64, 86, 64, 100); },
  mouthFrown(g){ g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.moveTo(26, 82); g.quadraticCurveTo(64, 46, 102, 82); g.stroke(); },
  mouthCat(g){ g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.moveTo(22, 54); g.quadraticCurveTo(42, 84, 64, 58); g.quadraticCurveTo(86, 84, 106, 54); g.stroke(); },
  mouthWavy(g){ g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); for (let x = 20; x <= 108; x += 2) g.lineTo(x, 66 + Math.sin((x - 20)/88*Math.PI*3)*9); g.stroke(); },
  mouthSmirk(g){ g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.moveTo(26, 66); g.quadraticCurveTo(70, 74, 102, 50); g.stroke(); g.lineWidth = 3; line(g, 98, 46, 108, 52); },
  mouthO(g){ g.lineWidth = 6; g.beginPath(); g.ellipse(64, 66, 18, 24, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(64, 70, 9, 13, 0, 0, 7); g.fill(); },
  mouthFang(g){ g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.moveTo(22, 54); g.quadraticCurveTo(64, 88, 106, 54); g.stroke(); g.beginPath(); g.moveTo(74, 68); g.lineTo(86, 64); g.lineTo(80, 84); g.closePath(); g.lineWidth = 3; g.stroke(); },
  mouthTeeth(g){ g.lineWidth = 4.5; g.beginPath(); g.roundRect ? g.roundRect(20, 42, 88, 44, 16) : g.rect(20, 42, 88, 44); g.stroke(); g.lineWidth = 3; line(g, 22, 64, 106, 64); g.lineWidth = 2.4; for (let x = 34; x < 104; x += 12){ line(g, x, 44, x, 64); line(g, x + 6, 64, x + 6, 84); } },
  mouthTongue(g){ g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.moveTo(24, 52); g.quadraticCurveTo(64, 80, 104, 52); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(54, 66); g.lineTo(54, 88); g.quadraticCurveTo(66, 104, 78, 88); g.lineTo(78, 66); g.stroke(); line(g, 66, 72, 66, 88); },

  // ------------------------------------------------------------ expression marks
  tearStream(g){ g.lineCap = 'round'; g.lineWidth = 3.5; for (const y of [40, 88]){ g.beginPath(); for (let x = -2; x <= T + 2; x += 2) g.lineTo(x, y + Math.sin(x/T*Math.PI*2)*6); g.stroke(); } g.lineWidth = 2; for (const x of [30, 96]){ g.beginPath(); g.ellipse(x, 64 + Math.sin(x/T*Math.PI*2)*6, 6, 4, 0, 0, 7); g.stroke(); } },
  tearDrop(g){ g.lineWidth = 5; g.beginPath(); g.moveTo(64, 10); g.bezierCurveTo(96, 62, 100, 112, 64, 114); g.bezierCurveTo(28, 112, 32, 62, 64, 10); g.stroke(); g.beginPath(); g.ellipse(52, 84, 5, 12, -.3, 0, 7); g.fill(); },
  shockLines(g){ g.lineCap = 'round'; for (let k = 0; k < 14; k++){ const a = k/14*Math.PI*2, r0 = 40, r1 = 58 + (k % 2)*6; g.lineWidth = 4; line(g, 64 + Math.cos(a)*r0, 64 + Math.sin(a)*r0, 64 + Math.cos(a)*r1, 64 + Math.sin(a)*r1); } },
  ticks(g){ g.lineCap = 'round'; g.lineWidth = 7; line(g, 30, 30, 46, 62); line(g, 62, 18, 66, 56); line(g, 96, 28, 84, 62); },
  exclaim(g){ g.beginPath(); g.moveTo(52, 10); g.lineTo(78, 10); g.lineTo(70, 84); g.lineTo(58, 84); g.closePath(); g.fill(); g.beginPath(); g.arc(64, 106, 11, 0, 7); g.fill(); },
  question(g){ g.lineCap = 'round'; g.lineWidth = 14; g.beginPath(); g.arc(64, 42, 26, Math.PI*1.05, Math.PI*2.35); g.quadraticCurveTo(64, 68, 64, 82); g.stroke(); g.beginPath(); g.arc(64, 108, 9, 0, 7); g.fill(); },
  zzz(g){ g.lineCap = 'round'; g.lineJoin = 'round'; const Z = (x, y, s, w) => { g.lineWidth = w; line(g, x, y, x + s, y, x, y + s, x + s, y + s); }; Z(10, 84, 30, 6); Z(52, 50, 24, 5); Z(88, 22, 18, 4); },
  steam(g){ g.lineWidth = 4.5; for (const [x, y, r] of [[36, 74, 22], [86, 52, 26]]){ g.beginPath(); for (let k = 0; k < 7; k++){ const a0 = k/7*Math.PI*2, a1 = (k + 1)/7*Math.PI*2, am = (a0 + a1)/2; if (!k) g.moveTo(x + Math.cos(a0)*r, y + Math.sin(a0)*r); g.quadraticCurveTo(x + Math.cos(am)*r*1.4, y + Math.sin(am)*r*1.4, x + Math.cos(a1)*r, y + Math.sin(a1)*r); } g.closePath(); g.stroke(); }
    g.lineWidth = 3; line(g, 14, 112, 26, 96); line(g, 30, 116, 36, 100); },
  sigh(g){ g.lineWidth = 4.5; g.beginPath(); g.moveTo(14, 96); g.quadraticCurveTo(40, 92, 52, 74); g.stroke(); g.beginPath(); g.ellipse(78, 54, 34, 24, -.3, 0, 7); g.stroke(); g.lineWidth = 2.4; g.beginPath(); g.arc(70, 50, 12, Math.PI*1.1, Math.PI*1.8); g.stroke(); },
  soul(g){ g.lineWidth = 4.5; g.beginPath(); g.moveTo(20, 110); g.bezierCurveTo(40, 112, 46, 90, 58, 82); g.bezierCurveTo(46, 60, 60, 18, 88, 22); g.bezierCurveTo(118, 26, 118, 70, 96, 84); g.bezierCurveTo(82, 92, 72, 88, 58, 82); g.stroke();
    g.beginPath(); g.ellipse(80, 46, 4, 6, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(98, 46, 4, 6, 0, 0, 7); g.fill(); g.lineWidth = 3; g.beginPath(); g.arc(89, 60, 6, Math.PI*.1, Math.PI*.9); g.stroke(); },
  faceShade(g){ g.lineWidth = 2.4; for (let k = 0; k < 18; k++){ const x = 4 + k*7; line(g, x, 8, x, 64 + Math.sin(k*1.7)*10); } },
};
export const FACE_TIP_NAMES = Object.keys(FACE_TIPS);
