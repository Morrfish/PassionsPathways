// Wildkin Outpost: procedural critter art
'use strict';

function hexToRgb(h) {
  if (h.startsWith('rgb')) return h.replace(/[^\d,.]/g, '').split(',').slice(0, 3).map(Number);
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function tint(hex, amt) { // amt -1..1 (neg darker, pos lighter)
  const [r, g, b] = hexToRgb(hex);
  const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
function rgba(hex, a) { const [r, g, b] = hexToRgb(hex); return `rgba(${r},${g},${b},${a})`; }

// soft 3D ball
function ball(ctx, x, y, rx, ry, col, rot) {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  const g = ctx.createRadialGradient(-rx * 0.35, -ry * 0.45, Math.max(1, Math.min(rx, ry) * 0.1), 0, 0, Math.max(rx, ry) * 1.1);
  g.addColorStop(0, tint(col, 0.32));
  g.addColorStop(0.55, col);
  g.addColorStop(1, tint(col, -0.35));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function ell(ctx, x, y, rx, ry, col, rot) {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot || 0, 0, Math.PI * 2);
  ctx.fill();
}
function poly(ctx, pts, col, stroke) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
  if (col) { ctx.fillStyle = col; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
}

function artFor(spKey, stage) {
  const sp = SPECIES[spKey];
  if (stage === 2 && sp.art2) return Object.assign({}, sp.art, sp.art2);
  return sp.art;
}

// Draw a critter with feet at (x,y), facing right (flip=true faces left).
// o: { s: scale, flip, t: time (s), stage, flash (0..1 white), alpha, shadow }
function drawCritter(ctx, spKey, x, y, o) {
  o = o || {};
  const a = artFor(spKey, o.stage || 1);
  const s = (o.s || 1) * ((o.stage === 2) ? 1.22 : 1) * (SPECIES[spKey].legend ? 1.2 : 1);
  const t = o.t || 0;
  const has = (e) => a.extras.includes(e);
  ctx.save();
  ctx.translate(x, y);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  // shadow
  if (o.shadow !== false) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 46 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.scale(o.flip ? -s : s, s);
  const breathe = Math.sin(t * 3.2) * 0.025;
  if (a.type === 'fly') ctx.translate(0, -26 + Math.sin(t * 4) * 6);
  if (has('aura')) drawAura(ctx, a, t);
  ctx.scale(1, 1 + breathe);
  ctx.translate(0, 0);

  if (a.type === 'quad') drawQuad(ctx, a, t, has);
  else if (a.type === 'frog') drawFrog(ctx, a, t, has);
  else if (a.type === 'fly') drawFly(ctx, a, t, has);
  else if (a.type === 'bird') drawBird(ctx, a, t, has);

  if (has('sparks')) drawSparks(ctx, t, a.acc);
  if (has('stars')) drawStarsAround(ctx, t, a.acc);
  ctx.restore();

  if (o.flash) { // white hit flash: redraw silhouette lightly
    ctx.save();
    ctx.globalAlpha = Math.min(1, o.flash) * 0.7;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(x, y - 40 * s, 44 * s, 40 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawAura(ctx, a, t) {
  const g = ctx.createRadialGradient(0, -40, 5, 0, -40, 80);
  g.addColorStop(0, rgba(a.acc, 0.35 + Math.sin(t * 2) * 0.08));
  g.addColorStop(1, rgba(a.acc, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -40, 80, 0, Math.PI * 2);
  ctx.fill();
}
function drawSparks(ctx, t, col) {
  ctx.save();
  ctx.strokeStyle = '#fff6a0';
  ctx.lineWidth = 2.2;
  ctx.shadowColor = col; ctx.shadowBlur = 8;
  for (let i = 0; i < 3; i++) {
    const ph = (t * 1.7 + i * 0.37) % 1;
    if (ph > 0.45) continue;
    const ang = i * 2.1 + Math.floor(t * 1.7 + i * 0.37) * 1.3;
    const cx = Math.cos(ang) * 46, cy = -40 + Math.sin(ang) * 36;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10); ctx.lineTo(cx + 5, cy - 2); ctx.lineTo(cx - 3, cy + 1); ctx.lineTo(cx + 3, cy + 10);
    ctx.stroke();
  }
  ctx.restore();
}
function star(ctx, x, y, r, col) {
  ctx.fillStyle = col;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.42 : r;
    const an = -Math.PI / 2 + i * Math.PI / 5;
    ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr);
  }
  ctx.closePath();
  ctx.fill();
}
function drawStarsAround(ctx, t, col) {
  for (let i = 0; i < 4; i++) {
    const an = t * 0.8 + i * Math.PI / 2;
    const tw = 0.5 + 0.5 * Math.sin(t * 4 + i);
    ctx.globalAlpha *= 1;
    star(ctx, Math.cos(an) * 52, -46 + Math.sin(an) * 18, 3 + tw * 3, i % 2 ? '#fff' : col);
  }
}

// ---------- shared head ----------
function drawHead(ctx, a, hx, hy, r, t, has) {
  const ear = a.ears;
  // back ear / far features
  if (ear === 'round') { ball(ctx, hx - r * 0.55, hy - r * 0.78, r * 0.32, r * 0.32, tint(a.col, -0.15)); }
  if (ear === 'pointy') { poly(ctx, [hx - r * 0.75, hy - r * 0.45, hx - r * 0.55, hy - r * 1.35, hx - r * 0.1, hy - r * 0.75], tint(a.col, -0.18)); }
  if (ear === 'long') { ball(ctx, hx - r * 0.45, hy - r * 1.3, r * 0.22, r * 0.75, tint(a.col, -0.15), -0.35); }
  if (has('gills')) drawGills(ctx, a, hx, hy, r, t, -1);
  if (has('antlers')) drawAntlers(ctx, hx - r * 0.3, hy - r * 0.8, r, t, -1);

  // head
  ball(ctx, hx, hy, r * (has('snout') ? 0.95 : 1), r * 0.92, a.col);
  // cheeks / muzzle
  const mx = hx + r * 0.45, my = hy + r * 0.28;
  if (has('snout')) {
    ball(ctx, hx + r * 0.9, hy + r * 0.2, r * 0.55, r * 0.32, a.belly);
    ball(ctx, hx + r * 1.38, hy + r * 0.12, r * 0.2, r * 0.17, '#ff8aa8');
  } else {
    ball(ctx, mx, my, r * 0.5, r * 0.36, a.belly);
  }
  if (has('mask')) {
    ctx.fillStyle = tint(a.col, -0.55);
    ctx.beginPath();
    ctx.ellipse(hx + r * 0.32, hy - r * 0.1, r * 0.72, r * 0.3, -0.08, 0, Math.PI * 2);
    ctx.fill();
  }
  if (has('moonmark')) { // crescent on forehead
    ctx.fillStyle = a.acc;
    ctx.beginPath(); ctx.arc(hx + r * 0.1, hy - r * 0.55, r * 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = a.col;
    ctx.beginPath(); ctx.arc(hx + r * 0.18, hy - r * 0.6, r * 0.17, 0, Math.PI * 2); ctx.fill();
  }
  if (has('stripes')) {
    ctx.strokeStyle = tint(a.col, -0.6); ctx.lineWidth = r * 0.1; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(hx - r * 0.3 + i * r * 0.28, hy - r * 0.9); ctx.lineTo(hx - r * 0.2 + i * r * 0.3, hy - r * 0.55); ctx.stroke();
    }
  }
  // eyes (3/4 view: far eye smaller)
  drawEye(ctx, a, hx + r * 0.72, hy - r * 0.12, r * 0.2, t, true);
  drawEye(ctx, a, hx + r * 0.18, hy - r * 0.1, r * 0.27, t, false);
  // nose + mouth
  if (!has('snout') && a.type !== 'bird') {
    ell(ctx, hx + r * 0.9, hy + r * 0.16, r * 0.12, r * 0.08, '#2a1e22');
    ctx.strokeStyle = '#2a1e22'; ctx.lineWidth = r * 0.05; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(hx + r * 0.72, hy + r * 0.3, r * 0.14, 0.2, Math.PI - 0.6); ctx.stroke();
  }
  if (has('fangs')) {
    ctx.fillStyle = '#fbf3dc'; ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1;
    poly(ctx, [hx + r * 0.55, hy + r * 0.38, hx + r * 0.72, hy + r * 0.38, hx + r * 0.62, hy + r * 1.05], '#fbf3dc', 'rgba(0,0,0,.2)');
    poly(ctx, [hx + r * 0.85, hy + r * 0.36, hx + r * 0.98, hy + r * 0.36, hx + r * 0.92, hy + r * 0.92], '#f1e6c8', 'rgba(0,0,0,.2)');
  }
  if (has('whiskers')) {
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(hx + r * 0.8, hy + r * 0.25); ctx.lineTo(hx + r * 1.45, hy + r * 0.2 + i * r * 0.18); ctx.stroke();
    }
  }
  // front ears
  if (ear === 'round') {
    ball(ctx, hx + r * 0.15, hy - r * 0.92, r * 0.34, r * 0.34, a.col);
    ell(ctx, hx + r * 0.17, hy - r * 0.9, r * 0.18, r * 0.18, tint(a.belly, -0.05));
  }
  if (ear === 'pointy') {
    poly(ctx, [hx - r * 0.25, hy - r * 0.7, hx + r * 0.05, hy - r * 1.55, hx + r * 0.45, hy - r * 0.75], a.col);
    poly(ctx, [hx - r * 0.1, hy - r * 0.75, hx + r * 0.06, hy - r * 1.3, hx + r * 0.3, hy - r * 0.78], has('tufts') ? a.acc : tint(a.belly, -0.05));
  }
  if (ear === 'long') {
    ball(ctx, hx + r * 0.05, hy - r * 1.45, r * 0.25, r * 0.85, a.col, 0.15);
    ell(ctx, hx + r * 0.07, hy - r * 1.4, r * 0.11, r * 0.6, '#ffc8c8', 0.15);
    if (has('pebbletips')) { ball(ctx, hx + r * 0.18, hy - r * 2.2, r * 0.2, r * 0.18, a.acc); ball(ctx, hx - r * 0.55, hy - r * 2.0, r * 0.18, r * 0.16, a.acc); }
  }
  if (has('gills')) drawGills(ctx, a, hx, hy, r, t, 1);
  if (has('leaf')) drawLeaf(ctx, hx + r * 0.05, hy - r * 0.95, r * 0.75, t, a.acc);
  if (has('crest')) {
    poly(ctx, [hx - r * 0.5, hy - r * 0.6, hx - r * 0.15, hy - r * 1.55, hx + r * 0.05, hy - r * 0.8, hx + r * 0.25, hy - r * 1.3, hx + r * 0.4, hy - r * 0.75], a.acc, 'rgba(0,0,0,.15)');
  }
  if (has('horns')) {
    poly(ctx, [hx - r * 0.2, hy - r * 0.75, hx - r * 0.05, hy - r * 1.45, hx + r * 0.15, hy - r * 0.8], '#f4ecd8', 'rgba(0,0,0,.2)');
    poly(ctx, [hx + r * 0.35, hy - r * 0.72, hx + r * 0.55, hy - r * 1.3, hx + r * 0.65, hy - r * 0.62], '#f4ecd8', 'rgba(0,0,0,.2)');
  }
  if (has('crown')) {
    poly(ctx, [hx - r * 0.35, hy - r * 0.75, hx - r * 0.3, hy - r * 1.2, hx - r * 0.1, hy - r * 0.95, hx + r * 0.1, hy - r * 1.3, hx + r * 0.3, hy - r * 0.95, hx + r * 0.5, hy - r * 1.2, hx + r * 0.5, hy - r * 0.72], '#ffd24a', '#b88a1a');
  }
  if (has('antlers')) drawAntlers(ctx, hx + r * 0.2, hy - r * 0.8, r, t, 1);
}

function drawEye(ctx, a, x, y, r, t, far) {
  const blink = ((t * 0.7) % 4) > 3.88 ? 0.12 : 1;
  if (a.eye === 'small') {
    ell(ctx, x, y, r * 0.45, r * 0.45 * blink, '#1a1214');
    ell(ctx, x - r * 0.12, y - r * 0.14, r * 0.14, r * 0.14 * blink, '#fff');
    return;
  }
  if (a.eye === 'glow') {
    ctx.save(); ctx.shadowColor = a.acc; ctx.shadowBlur = 10;
    ell(ctx, x, y, r * 0.9, r * 0.8 * blink, a.acc);
    ctx.restore();
    ell(ctx, x + r * 0.1, y, r * 0.22, r * 0.62 * blink, '#120a20');
    ell(ctx, x - r * 0.3, y - r * 0.3, r * 0.2, r * 0.2 * blink, '#fff');
    return;
  }
  // big / slit / owl
  const er = a.eye === 'owl' ? r * 1.2 : r;
  if (a.eye === 'owl') ell(ctx, x, y, er * 1.25, er * 1.2, tint(a.belly, -0.05));
  ell(ctx, x, y, er, er * 1.05 * blink, '#fff');
  if (blink < 1) return;
  const iris = a.eye === 'slit' ? '#e8b43a' : (a.eye === 'owl' ? a.acc : '#2a1e2a');
  ell(ctx, x + er * 0.12, y + er * 0.05, er * 0.78, er * 0.85, iris);
  if (a.eye === 'slit') ell(ctx, x + er * 0.16, y + er * 0.05, er * 0.18, er * 0.7, '#1a1214');
  else ell(ctx, x + er * 0.14, y + er * 0.08, er * 0.5, er * 0.56, '#120c14');
  ell(ctx, x - er * 0.18, y - er * 0.3, er * 0.3, er * 0.28, '#fff');
  ell(ctx, x + er * 0.36, y + er * 0.36, er * 0.12, er * 0.12, 'rgba(255,255,255,.85)');
}

function drawGills(ctx, a, hx, hy, r, t, side) {
  const col = a.acc;
  const glow = a.extras.includes('glowgill');
  ctx.save();
  if (glow) { ctx.shadowColor = col; ctx.shadowBlur = 12; }
  const baseX = hx - r * (side < 0 ? 0.55 : 0.15), baseY = hy - r * 0.15;
  for (let i = 0; i < 3; i++) {
    const ang = -2.4 + i * 0.55 + Math.sin(t * 3 + i) * 0.08 + (side < 0 ? -0.15 : 0);
    const len = r * (0.95 - i * 0.08) * (side < 0 ? 0.85 : 1);
    const ex = baseX + Math.cos(ang) * len, ey = baseY + Math.sin(ang) * len;
    ctx.strokeStyle = side < 0 ? tint(col, -0.25) : col;
    ctx.lineWidth = r * 0.13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(baseX, baseY); ctx.lineTo(ex, ey); ctx.stroke();
    // feathery frills
    for (let k = 1; k <= 3; k++) {
      const px = baseX + (ex - baseX) * k / 3.4, py = baseY + (ey - baseY) * k / 3.4;
      ell(ctx, px, py, r * 0.16, r * 0.09, side < 0 ? tint(col, -0.2) : tint(col, 0.15), ang + 1.57);
    }
    ell(ctx, ex, ey, r * 0.14, r * 0.14, side < 0 ? tint(col, -0.2) : tint(col, 0.2));
  }
  ctx.restore();
}
function drawLeaf(ctx, x, y, r, t, col) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.4 + Math.sin(t * 2) * 0.12);
  const g = ctx.createLinearGradient(0, 0, 0, -r * 1.3);
  g.addColorStop(0, tint(col, -0.2)); g.addColorStop(1, tint(col, 0.35));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(r * 0.75, -r * 0.5, 0, -r * 1.35);
  ctx.quadraticCurveTo(-r * 0.75, -r * 0.5, 0, 0);
  ctx.fill();
  ctx.strokeStyle = tint(col, -0.35); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * 1.2); ctx.stroke();
  ctx.restore();
}
function drawAntlers(ctx, x, y, r, t, side) {
  ctx.save();
  ctx.strokeStyle = side < 0 ? '#9ac8e8' : '#d8f4ff';
  ctx.shadowColor = '#9ae6ff'; ctx.shadowBlur = 10;
  ctx.lineWidth = r * 0.12; ctx.lineCap = 'round';
  const k = side < 0 ? 0.8 : 1;
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x - r * 0.3 * k, y - r * 1.3 * k);
  ctx.moveTo(x - r * 0.1 * k, y - r * 0.5 * k); ctx.lineTo(x - r * 0.7 * k, y - r * 0.9 * k);
  ctx.moveTo(x - r * 0.22 * k, y - r * 0.95 * k); ctx.lineTo(x + r * 0.3 * k, y - r * 1.5 * k);
  ctx.moveTo(x - r * 0.3 * k, y - r * 1.3 * k); ctx.lineTo(x - r * 0.75 * k, y - r * 1.7 * k);
  ctx.stroke();
  ctx.restore();
}

// ---------- body types ----------
function drawTail(ctx, a, x, y, t, has) {
  const sw = Math.sin(t * 2.6) * 0.18;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sw);
  switch (a.tail) {
    case 'ringed':
      ball(ctx, -26, -14, 26, 15, a.col, -0.5);
      ctx.save();
      ctx.beginPath(); ctx.ellipse(-26, -14, 26, 15, -0.5, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = tint(a.col, -0.55);
      for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(-12 - i * 14, -6 - i * 8); ctx.rotate(-0.5 + 1.57); ctx.fillRect(-20, -3.5, 40, 7); ctx.restore(); }
      ctx.restore();
      break;
    case 'flame': {
      const fl = Math.sin(t * 12) * 3;
      ball(ctx, -20, -10, 22, 13, a.col, -0.6);
      ctx.save(); ctx.shadowColor = '#ffb030'; ctx.shadowBlur = 14;
      ctx.fillStyle = '#ffcf3a';
      ctx.beginPath(); ctx.moveTo(-30, -14); ctx.quadraticCurveTo(-50, -30, -44 + fl, -56); ctx.quadraticCurveTo(-34, -36, -24, -36); ctx.quadraticCurveTo(-30, -50, -18 - fl, -62); ctx.quadraticCurveTo(-8, -32, -14, -16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff2b0';
      ctx.beginPath(); ctx.moveTo(-26, -18); ctx.quadraticCurveTo(-36, -34, -28, -46 + fl); ctx.quadraticCurveTo(-20, -30, -18, -20); ctx.closePath(); ctx.fill();
      ctx.restore();
      break;
    }
    case 'paddle':
      ctx.fillStyle = tint(a.col, -0.1);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-30, -24, -58, -6); ctx.quadraticCurveTo(-34, 8, 0, 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = rgba(a.acc, 0.55);
      ctx.beginPath(); ctx.moveTo(-6, -4); ctx.quadraticCurveTo(-30, -28, -56, -8); ctx.quadraticCurveTo(-30, -16, -6, -2); ctx.closePath(); ctx.fill();
      break;
    case 'thin':
      ctx.strokeStyle = a.col; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-26, 4, -30, -26); ctx.quadraticCurveTo(-32, -40, -22, -44); ctx.stroke();
      if (has('stripes')) { ctx.strokeStyle = tint(a.col, -0.6); ctx.lineWidth = 7; ctx.setLineDash([4, 7]); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-26, 4, -30, -26); ctx.stroke(); ctx.setLineDash([]); }
      break;
    case 'thick':
      ball(ctx, -24, -2, 26, 9, tint(a.col, -0.08), -0.15);
      break;
    case 'fluffy':
      ball(ctx, -6, -8, 15, 14, a.belly);
      break;
    case 'stub':
      ball(ctx, -4, -4, 9, 8, tint(a.col, -0.1));
      break;
  }
  ctx.restore();
}

function drawQuad(ctx, a, t, has) {
  const [bx, by] = a.body;
  const leg = a.leg;
  const hr = a.head;
  const bodyY = -(leg + by * 0.75);
  const walk = Math.sin(t * 3) * 1.5;
  // far legs
  const legW = Math.max(8, bx * 0.24);
  const lc = tint(a.col, -0.18);
  legPart(ctx, -bx * 0.45, bodyY + by * 0.3, legW, leg + by * 0.35, lc, has, walk);
  legPart(ctx, bx * 0.48, bodyY + by * 0.3, legW, leg + by * 0.35, lc, has, -walk);
  // tail
  drawTail(ctx, a, -bx * 0.85, bodyY + by * 0.1, t, has);
  if (has('leafcape')) {
    for (let i = 0; i < 4; i++) drawLeaf(ctx, -bx * 0.4 + i * 10, bodyY - by * 0.5, 22, t + i, a.acc);
  }
  // torso
  ball(ctx, 0, bodyY, bx, by, a.col);
  ell(ctx, bx * 0.15, bodyY + by * 0.45, bx * 0.65, by * 0.45, rgba(a.belly, 0.9));
  if (has('spots')) {
    for (let i = 0; i < 5; i++) ell(ctx, -bx * 0.6 + i * bx * 0.28, bodyY - by * 0.35 + (i % 2) * 6, 3, 3, rgba(a.acc, 0.8));
  }
  if (has('stripes')) {
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, bodyY, bx, by, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = tint(a.col, -0.62);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      const sx = -bx * 0.7 + i * bx * 0.4;
      ctx.moveTo(sx, bodyY - by); ctx.quadraticCurveTo(sx + 10, bodyY - by * 0.2, sx - 2, bodyY + by * 0.2); ctx.quadraticCurveTo(sx + 4, bodyY - by * 0.3, sx + 8, bodyY - by); ctx.fill();
    }
    ctx.restore();
  }
  if (has('shell')) {
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, bodyY - 2, bx * 1.02, by * 1.02, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.clip();
    ball(ctx, 0, bodyY, bx * 1.02, by * 1.02, a.acc);
    ctx.strokeStyle = tint(a.acc, -0.4); ctx.lineWidth = 2.5;
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.ellipse(0, bodyY + by * 0.2, bx * (0.2 + i * 0.2), by * 1.2, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
    ctx.restore();
  }
  if (has('moss')) drawMoss(ctx, 0, bodyY - by * 0.65, bx, a);
  if (has('crystals')) {
    for (let i = 0; i < 3; i++) {
      const cx = -bx * 0.4 + i * bx * 0.35, cy = bodyY - by * 0.75 - (i === 1 ? 4 : 0);
      poly(ctx, [cx - 6, cy + 4, cx, cy - 18 - i * 3, cx + 6, cy + 4], '#b8e8ff', '#6aa8d8');
    }
  }
  if (has('flameback')) drawFlameRow(ctx, -bx * 0.6, bodyY - by * 0.8, bx * 1.1, t);
  if (has('mane')) {
    for (let i = 0; i < 5; i++) ball(ctx, bx * 0.35 + i * 4, bodyY - by * 0.5 + i * 5, 12, 10, a.belly);
  }
  if (has('quills')) {
    for (let i = 0; i < 6; i++) poly(ctx, [-bx * 0.7 + i * 12, bodyY - by * 0.6, -bx * 0.8 + i * 12, bodyY - by - 16, -bx * 0.55 + i * 12, bodyY - by * 0.7], a.acc);
  }
  if (has('embers')) {
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.8 + i * 0.33) % 1;
      ell(ctx, -bx * 0.3 + i * 14, bodyY - by - ph * 30, 3 * (1 - ph), 3 * (1 - ph), rgba('#ff8a3a', 1 - ph));
    }
  }
  // near legs
  legPart(ctx, -bx * 0.3, bodyY + by * 0.35, legW, leg + by * 0.3, a.col, has, -walk);
  legPart(ctx, bx * 0.62, bodyY + by * 0.35, legW, leg + by * 0.3, a.col, has, walk);
  if (has('digclaws')) {
    for (let i = 0; i < 3; i++) poly(ctx, [bx * 0.62 + legW * 0.6 + i * 4, -4, bx * 0.62 + legW * 0.6 + i * 4 + 10, -2, bx * 0.62 + legW * 0.6 + i * 4 + 2, 0], '#f4ecd8');
  }
  if (has('scarf')) {
    ctx.fillStyle = '#e8463a';
    ctx.beginPath(); ctx.ellipse(bx * 0.6, bodyY - by * 0.35, 12, 16, 0.4, 0, Math.PI * 2); ctx.fill();
  }
  // head
  const hx = bx * 0.78 + hr * 0.35, hy = bodyY - by * 0.55 + (a.headY != null ? a.headY + by : -hr * 0.25);
  drawHead(ctx, a, hx, hy, hr, t, has);
  if (has('waves')) drawWaves(ctx, t, a.acc);
}
function legPart(ctx, x, top, w, h, col, has, off) {
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, tint(col, 0.1)); g.addColorStop(1, tint(col, -0.18));
  ctx.fillStyle = g;
  const fx = x + (off || 0);
  ctx.beginPath();
  ctx.moveTo(x - w / 2, top);
  ctx.lineTo(x + w / 2, top);
  ctx.lineTo(fx + w / 2, -w * 0.3);
  ctx.quadraticCurveTo(fx + w / 2 + 3, 0, fx, 0);
  ctx.quadraticCurveTo(fx - w / 2 - 2, 0, fx - w / 2, -w * 0.3);
  ctx.closePath();
  ctx.fill();
  if (has('claws')) {
    ctx.fillStyle = '#f6eed6';
    for (let i = 0; i < 3; i++) poly(ctx, [fx - w * 0.3 + i * w * 0.3, -2, fx - w * 0.3 + i * w * 0.3 + 5, -1, fx - w * 0.3 + i * w * 0.3 + 1, 3], '#f6eed6');
  }
}
function drawMoss(ctx, x, y, bx, a) {
  for (let i = 0; i < 7; i++) {
    const px = x - bx * 0.7 + i * bx * 0.23, py = y + Math.abs(i - 3) * 3;
    ball(ctx, px, py, 9, 7, i % 2 ? a.acc : tint(a.acc, 0.15));
  }
  if (a.extras.includes('flowers')) {
    const cols = ['#ffd2ea', '#fff', '#ffe46a'];
    for (let i = 0; i < 3; i++) {
      const px = x - bx * 0.5 + i * bx * 0.45, py = y - 6;
      for (let p = 0; p < 5; p++) ell(ctx, px + Math.cos(p * 1.256) * 3.5, py + Math.sin(p * 1.256) * 3.5, 2.8, 2.8, cols[i]);
      ell(ctx, px, py, 2, 2, '#ffb02a');
    }
  }
}
function drawFlameRow(ctx, x, y, w, t) {
  ctx.save(); ctx.shadowColor = '#ff9a2a'; ctx.shadowBlur = 12;
  for (let i = 0; i < 4; i++) {
    const fx = x + i * w / 4, fh = 16 + Math.sin(t * 10 + i * 2) * 5;
    ctx.fillStyle = i % 2 ? '#ffcf3a' : '#ff7a2a';
    ctx.beginPath(); ctx.moveTo(fx - 7, y + 4); ctx.quadraticCurveTo(fx - 4, y - fh * 0.6, fx + 1, y - fh); ctx.quadraticCurveTo(fx + 8, y - fh * 0.4, fx + 7, y + 4); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function drawWaves(ctx, t, col) {
  ctx.save(); ctx.strokeStyle = rgba(col, 0.7); ctx.lineWidth = 3;
  for (let i = 0; i < 2; i++) {
    const r = 50 + ((t * 20 + i * 18) % 36);
    ctx.globalAlpha = 1 - ((t * 20 + i * 18) % 36) / 36;
    ctx.beginPath(); ctx.ellipse(0, -4, r, r * 0.25, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function drawFrog(ctx, a, t, has) {
  const [bx, by] = a.body;
  // back leg
  ball(ctx, -bx * 0.55, -14, 18, 14, tint(a.col, -0.2));
  ball(ctx, 0, -by, bx, by, a.col);
  ell(ctx, bx * 0.25, -by * 0.6, bx * 0.6, by * 0.55, a.belly);
  if (has('moss')) drawMoss(ctx, -bx * 0.15, -by * 1.7, bx * 0.9, a);
  // front leg
  ball(ctx, -bx * 0.3, -10, 18, 12, a.col);
  ball(ctx, bx * 0.55, -6, 9, 7, tint(a.col, -0.05));
  // head: wide, bulgy eyes on top
  const hx = bx * 0.55, hy = -by * 1.35;
  ball(ctx, hx, hy, a.head * 1.1, a.head * 0.78, a.col);
  ball(ctx, hx - a.head * 0.4, hy - a.head * 0.7, a.head * 0.38, a.head * 0.38, a.col);
  ball(ctx, hx + a.head * 0.45, hy - a.head * 0.7, a.head * 0.42, a.head * 0.42, a.col);
  drawEye(ctx, a, hx - a.head * 0.38, hy - a.head * 0.72, a.head * 0.26, t, true);
  drawEye(ctx, a, hx + a.head * 0.47, hy - a.head * 0.72, a.head * 0.3, t, false);
  ctx.strokeStyle = tint(a.col, -0.55); ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hx - a.head * 0.2, hy + a.head * 0.2); ctx.quadraticCurveTo(hx + a.head * 0.5, hy + a.head * 0.5, hx + a.head * 1.0, hy + a.head * 0.05); ctx.stroke();
  ell(ctx, hx + a.head * 0.85, hy + a.head * 0.3, a.head * 0.18, a.head * 0.1, 'rgba(255,140,170,.55)');
  if (has('crown')) {
    const r = a.head, cx = hx + 4, cy = hy - r * 0.95;
    poly(ctx, [cx - r * 0.4, cy + 4, cx - r * 0.35, cy - r * 0.4, cx - r * 0.12, cy - r * 0.15, cx + r * 0.05, cy - r * 0.5, cx + r * 0.22, cy - r * 0.15, cx + r * 0.45, cy - r * 0.4, cx + r * 0.45, cy + 4], '#ffd24a', '#b88a1a');
  }
}

function drawFly(ctx, a, t, has) {
  const flap = Math.sin(t * 16) * 0.35;
  // wings
  const wingCol = a.acc;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(-4, -36);
    ctx.scale(1, side > 0 ? 1 - Math.abs(flap) * 0.8 : 0.85 - Math.abs(flap) * 0.6);
    const wc = side < 0 ? tint(wingCol, -0.2) : wingCol;
    const g = ctx.createRadialGradient(-30, -20, 4, -30, -20, 60);
    g.addColorStop(0, '#fffbe8'); g.addColorStop(0.6, wc); g.addColorStop(1, tint(wc, -0.3));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(-24 * (side < 0 ? 0.8 : 1), -26, 34, 26, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-16, 10, 22, 16, 0.5, 0, Math.PI * 2); ctx.fill();
    ell(ctx, -30, -30, 8, 8, side < 0 ? 'rgba(80,60,40,.3)' : '#5a3a1a');
    ell(ctx, -30, -30, 4, 4, '#fff6c0');
    ctx.restore();
  }
  // fluffy body
  ball(ctx, -6, -26, a.body[0], a.body[1], a.col);
  if (has('fluff')) for (let i = 0; i < 6; i++) ball(ctx, 6 + Math.cos(i) * 10, -48 + Math.sin(i * 1.7) * 4, 8, 7, a.belly);
  // head
  const hx = 12, hy = -54;
  ball(ctx, hx, hy, a.head, a.head * 0.9, a.col);
  drawEye(ctx, a, hx + a.head * 0.6, hy - 2, a.head * 0.27, t, true);
  drawEye(ctx, a, hx + a.head * 0.05, hy - 2, a.head * 0.34, t, false);
  ctx.strokeStyle = '#2a1e22'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(hx + a.head * 0.38, hy + a.head * 0.35, 4, 0.2, Math.PI - 0.2); ctx.stroke();
  if (has('antennae')) {
    ctx.strokeStyle = '#6a5030'; ctx.lineWidth = 2;
    for (const k of [0, 1]) {
      ctx.beginPath(); ctx.moveTo(hx - 2 + k * 12, hy - a.head * 0.8); ctx.quadraticCurveTo(hx - 10 + k * 20, hy - a.head * 2, hx - 18 + k * 26, hy - a.head * 1.9); ctx.stroke();
      for (let f = 0; f < 4; f++) ell(ctx, hx - 14 + k * 22 - f * 2, hy - a.head * 1.75 + f * 3, 5, 2, a.acc, 0.6);
    }
  }
}

function drawBird(ctx, a, t, has) {
  const [bx, by] = a.body;
  const by0 = -by - a.leg;
  // feet
  ctx.fillStyle = '#e8a83a';
  for (const fx of [-8, 10]) { ell(ctx, fx, -3, 7, 3.5, '#e8a83a'); }
  // body
  ball(ctx, 0, by0, bx, by, a.col);
  // belly with feather marks
  ell(ctx, 4, by0 + by * 0.25, bx * 0.7, by * 0.6, a.belly);
  ctx.strokeStyle = tint(a.belly, -0.25); ctx.lineWidth = 1.5;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    ctx.beginPath(); ctx.arc(-6 + c * 9 + (r % 2) * 4, by0 + by * 0.05 + r * 9, 3, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  // wings
  const fl = Math.sin(t * 2.5) * 0.08;
  ball(ctx, -bx * 0.75, by0 + 4, bx * 0.38, by * 0.75, tint(a.col, -0.2), 0.2 + fl);
  ball(ctx, bx * 0.8, by0 + 6, bx * 0.32, by * 0.7, tint(a.col, -0.1), -0.15 - fl);
  // face disc
  const hx = 4, hy = by0 - by * 0.45;
  // ear tufts
  poly(ctx, [hx - 22, hy - 10, hx - 26, hy - 34, hx - 8, hy - 18], tint(a.col, -0.2));
  poly(ctx, [hx + 12, hy - 18, hx + 26, hy - 36, hx + 24, hy - 10], a.col);
  if (has('horns')) {
    poly(ctx, [hx - 14, hy - 18, hx - 20, hy - 44, hx - 4, hy - 22], '#e8dcff', 'rgba(0,0,0,.2)');
    poly(ctx, [hx + 8, hy - 20, hx + 18, hy - 46, hx + 18, hy - 18], '#e8dcff', 'rgba(0,0,0,.2)');
  }
  drawEye(ctx, a, hx - 9, hy, 9, t, true);
  drawEye(ctx, a, hx + 13, hy, 10, t, false);
  poly(ctx, [hx + 1, hy + 6, hx + 7, hy + 6, hx + 4, hy + 14], '#e8a83a');
}

// little portrait (for lists): draws into a given small canvas
function critterThumb(spKey, stage, size) {
  const c = document.createElement('canvas');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = size * dpr; c.height = size * dpr;
  c.style.width = size + 'px'; c.style.height = size + 'px';
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  const s = size / 150 / ((stage === 2) ? 1.12 : 1);
  drawCritter(ctx, spKey, size * 0.5, size * 0.86, { s, stage, t: 0.3, shadow: true });
  return c;
}
