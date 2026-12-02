// Mouth styles. Every style can make every letter-sound shape (see visemes.js).
import { SHAPES, FALLBACK, VISEME_KEYS } from './visemes.js';

export const MOUTH_STYLES = {
  cartoon: { label: 'Cartoon', lw: 12 },
  lips: { label: 'Clay lips', lw: 18, lipFill: true },
  simple: { label: 'Simple line', lw: 10, outline: 'black', teeth: 'none', inside: '#2a0e10', tongue: false },
  toothy: { label: 'Toothy grin', lw: 11, teeth: 'big', grinClosed: true },
  buck: { label: 'Buck teeth', lw: 12, teeth: 'buck', buckAlways: true },
  braces: { label: 'Braces', lw: 12, teeth: 'braces' },
  gap: { label: 'Gap tooth', lw: 12, teeth: 'gap' },
  toothless: { label: 'Toothless (gums)', lw: 13, teeth: 'gums' },
  monster: { label: 'Monster fangs', lw: 12, teeth: 'fangs', fangsAlways: true },
  vampire: { label: 'Vampire', lw: 11, teeth: 'vampire', lip: '#5b0a1a', fangsAlways: true },
  shark: { label: 'Shark teeth', lw: 10, teeth: 'sharp', inside: '#3a0a12' },
  glam: { label: 'Glam lipstick', lw: 20, lipFill: true, lip: '#c2185b', gloss: true },
  cute: { label: 'Cute & tiny', lw: 9, scale: 0.62, teeth: 'none', inside: '#b23a5a', blush: true },
  puppet: { label: 'Puppet (big hinge)', lw: 7, scale: 1.18, teeth: 'none', outline: '#2a0d10', inside: '#3a0710' },
  silly: { label: 'Silly (tongue out)', lw: 12, tongueOut: true },
  mustache: { label: 'Mustache', lw: 12, mustache: true },
  grumpy: { label: 'Grumpy old-timer', lw: 13, teeth: 'gums', mustache: true, frown: true },
  beak: { label: 'Bird beak', special: 'beak' },
  robot: { label: 'Robot speaker', special: 'robot' },
};

// mood → corner curve (positive = smile) and lopsidedness
const MOODS = { happy: [26, 0], neutral: [6, 0], sad: [-22, 0], angry: [-12, 0], surprised: [0, 0], worried: [-10, 4], smug: [12, 12], silly: [18, -6], excited: [32, 0] };

// expressions that a face action can force while the character isn't talking
const ACTIONS = {
  grin: { open: 0.22, width: 0.98, round: 0, top: true, bottom: true, smile: 34 },
  frown: { open: 0, width: 0.6, round: 0, smile: -32 },
  o: { ...SHAPES.o, open: 0.85, smile: 0 },
  tongue: { ...SHAPES.th, open: 0.35, width: 0.7, smile: 10 },
  grit: { ...SHAPES.etc, open: 0.18, width: 0.86, smile: -6 },
  scream: { ...SHAPES.ai, open: 1.15, width: 0.72, smile: -4 },
  smirk: { open: 0, width: 0.6, round: 0, smile: 10, skew: 14 },
};

export function resolveMouth(st, mood) {
  const [mSmile, mSkew] = MOODS[mood] || MOODS.neutral;
  if (st.action && ACTIONS[st.action] && (st.level || 0) < 0.12) {
    const a = ACTIONS[st.action];
    return { ...a, smile: a.smile, skew: a.skew || 0 };
  }
  let v = st.viseme || 'rest';
  const base = SHAPES[v] || SHAPES.rest;
  const amt = st.amt ?? 0.7;
  const open = base.open * (base.open > 0 ? 0.55 + 0.45 * amt : 1);
  let sh = { ...base, open, smile: mSmile * (1 - Math.min(1, open) * 0.65), skew: mSkew };
  if (v === 'rest' && mood === 'surprised') sh = { ...SHAPES.o, open: 0.3, smile: 0, skew: 0 };
  return sh;
}

function rrect(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }

export function drawMouth(g, S, st, styleKey, o) {
  g.clearRect(0, 0, S, S);
  const cx = S / 2, cy = S / 2;
  if (o.patch) {
    const c = o.skinRgb, rgb = `${c[0]},${c[1]},${c[2]}`;
    const gr = g.createRadialGradient(cx, cy, S * 0.18, cx, cy, S * 0.5);
    gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.55, `rgba(${rgb},1)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.save(); g.scale(1, 0.8); g.beginPath(); g.arc(cx, cy / 0.8, S * 0.5, 0, Math.PI * 2); g.fill(); g.restore();
  }
  if (styleKey.startsWith('png:')) { drawPng(g, S, st, o.png); return; }
  const P = MOUTH_STYLES[styleKey] || MOUTH_STYLES.cartoon;
  const sh = resolveMouth(st, o.mood);
  if (P.frown && !st.action) sh.smile -= 14;
  if (P.special === 'beak') return drawBeak(g, S, sh);
  if (P.special === 'robot') return drawRobot(g, S, sh);
  drawStandard(g, S, sh, P, o);
}

function drawStandard(g, S, sh, P, o) {
  const cx = S / 2, cy = S / 2, sc = P.scale || 1;
  const lipCol = o.lipCustom || P.lip || o.lip;
  const outline = P.outline === 'black' ? '#1b1410' : P.outline || lipCol;
  const teethCol = o.teeth || '#fbf7ee', tongueCol = o.tongue || '#e46a7e', inside = o.inside || P.inside || '#4b0f1c';
  const lw = P.lw * sc;
  const W = S * 0.82 * sh.width * sc;
  let H = sh.open * S * 0.46 * sc;
  const smile = sh.smile, skew = sh.skew || 0;
  const L = cx - W / 2, R = cx + W / 2, yL = cy - smile * 0.5 - skew, yR = cy - smile * 0.5 + skew;
  g.lineCap = 'round'; g.lineJoin = 'round';
  let clenched = false;
  if (H < 5 && P.grinClosed && !sh.pressed) { H = S * 0.1 * sc; clenched = true; }
  const extras = () => {
    if (P.blush) { g.fillStyle = 'rgba(255,120,150,0.45)'; for (const x of [S * 0.1, S * 0.9]) { g.beginPath(); g.ellipse(x, cy - S * 0.08, S * 0.08, S * 0.05, 0, 0, Math.PI * 2); g.fill(); } }
    if (P.mustache) drawMustache(g, cx, cy - Math.max(H * 0.45, 10) - 24 * sc, W, o.hair || '#3b2414');
  };
  if (H < 5) {
    // closed mouth (rest, or lips pressed for M B P)
    const pressed = sh.pressed;
    if (P.lipFill || pressed) {
      g.fillStyle = lipCol;
      const puff = pressed ? 1.35 : 1;
      g.beginPath(); g.moveTo(L, yL);
      g.quadraticCurveTo(cx, cy + smile * 0.9 - 22 * puff * sc, R, yR);
      g.quadraticCurveTo(cx, cy + smile * 0.9 + 26 * puff * sc, L, yL); g.fill();
    }
    g.strokeStyle = outline; g.lineWidth = lw * (pressed ? 1.25 : 1);
    g.beginPath(); g.moveTo(L, yL); g.quadraticCurveTo(cx, cy + smile * 0.9, R, yR); g.stroke();
    if (P.buckAlways) { g.fillStyle = teethCol; g.strokeStyle = '#3a2a20'; g.lineWidth = 2.5; for (const s of [-1, 1]) { rrect(g, cx + (s < 0 ? -W * 0.13 : 1), cy + smile * 0.45, W * 0.12, 26 * sc, 5); g.fill(); g.stroke(); } }
    if (P.fangsAlways) { g.fillStyle = teethCol; g.strokeStyle = '#3a2a20'; g.lineWidth = 2.5; for (const s of [-1, 1]) { const x = cx + s * W * 0.24; const y = cy + smile * 0.5; g.beginPath(); g.moveTo(x - 9, y - 3); g.lineTo(x + 9, y - 3); g.lineTo(x, y + 26 * sc); g.closePath(); g.fill(); g.stroke(); } }
    if (P.tongueOut || o.mood === 'silly') drawTongueOut(g, cx + W * 0.12, cy + smile * 0.6 + 4, W, tongueCol);
    extras();
    return;
  }
  const round = sh.round > 0.5;
  const rx = W / 2, ry = Math.max(H / 2, 6);
  const topY = round ? cy + H * 0.1 - ry : cy - H * 0.38 + smile * 0.12;
  const botY = round ? cy + H * 0.1 + ry : cy + H * 0.62 + smile * 0.55;
  const path = () => {
    g.beginPath();
    if (round) g.ellipse(cx, cy + H * 0.1, rx, ry, 0, 0, Math.PI * 2);
    else {
      // control points chosen so the lip edges pass through topY / botY in the middle
      const avg = (yL + yR) / 2;
      g.moveTo(L, yL);
      g.quadraticCurveTo(cx, 2 * topY - avg, R, yR);
      g.quadraticCurveTo(cx, 2 * botY - avg, L, yL);
      g.closePath();
    }
  };
  path(); g.fillStyle = inside; g.fill();
  g.save(); path(); g.clip();
  const both = sh.top && sh.bottom;
  const th = (both ? Math.max(7, H * 0.44) : Math.min(26, Math.max(8, H * 0.24))) * sc * (P.teeth === 'big' ? 1.6 : 1);
  if (P.teeth === 'gums') { g.fillStyle = '#e8899a'; g.fillRect(L - 10, topY - 40, W + 20, 40 + th * 0.7); g.fillRect(L - 10, botY - th * 0.6, W + 20, 60); }
  if (sh.tongue === 'low' && P.tongue !== false) { g.fillStyle = tongueCol; g.beginPath(); g.ellipse(cx, botY - 2, W * 0.3, Math.max(10, H * 0.3), 0, 0, Math.PI * 2); g.fill(); }
  if (sh.tongue === 'up' && P.tongue !== false) { g.fillStyle = tongueCol; g.beginPath(); g.ellipse(cx, topY + th + H * 0.12, W * 0.2, Math.max(9, H * 0.22), 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = 'rgba(120,20,40,.5)'; g.lineWidth = 3; g.stroke(); }
  const teethKind = P.teeth || 'normal';
  if (clenched) { g.fillStyle = teethCol; g.fillRect(L - 10, topY - 10, W + 20, H + 40); g.strokeStyle = 'rgba(80,60,50,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(L, cy + smile * 0.2); g.lineTo(R, cy + smile * 0.2); g.stroke(); for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(L + W * i / 8, topY - 10); g.lineTo(L + W * i / 8, botY + 10); g.stroke(); } }
  else {
    if ((sh.top || teethKind === 'big' || teethKind === 'buck') && teethKind !== 'none' && teethKind !== 'gums') drawTeeth(g, true, teethKind, L, R, W, topY, botY, th, teethCol, sc);
    if ((sh.bottom || teethKind === 'big' || teethKind === 'sharp') && teethKind !== 'none' && teethKind !== 'gums') drawTeeth(g, false, teethKind, L, R, W, topY, botY, th, teethCol, sc);
  }
  if (teethKind === 'fangs' || teethKind === 'vampire') {
    g.fillStyle = teethCol; g.strokeStyle = '#3a2a20'; g.lineWidth = 2.5;
    const len = teethKind === 'vampire' ? Math.max(26, H * 0.6) : Math.max(20, H * 0.4);
    for (const s of [-1, 1]) {
      const x = cx + s * W * (teethKind === 'vampire' ? 0.24 : 0.2);
      g.beginPath(); g.moveTo(x - 10, topY - 4); g.lineTo(x + 10, topY - 4); g.lineTo(x, topY + len); g.closePath(); g.fill(); g.stroke();
      if (teethKind === 'fangs') { g.beginPath(); g.moveTo(x - 9, botY + 4); g.lineTo(x + 9, botY + 4); g.lineTo(x, botY - len * 0.8); g.closePath(); g.fill(); g.stroke(); }
    }
  }
  g.restore();
  // lips
  if (P.lipFill) { g.strokeStyle = lipCol; g.lineWidth = lw * 1.5; path(); g.stroke(); }
  g.strokeStyle = outline; g.lineWidth = lw * (sh.pucker ? 1.7 : 1); path(); g.stroke();
  if (sh.pucker && P.outline !== 'black') {
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3;
    for (const a of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(cx + Math.sin(a) * (rx + lw), cy + H * 0.1 - Math.cos(a) * (ry + lw)); g.lineTo(cx + Math.sin(a) * (rx + lw * 1.7), cy + H * 0.1 - Math.cos(a) * (ry + lw * 1.7)); g.stroke(); }
  }
  if (P.gloss) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; g.beginPath(); g.ellipse(cx - W * 0.12, botY + lw * 0.4, W * 0.14, 5, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  if (sh.lipUnder) { g.strokeStyle = lipCol; g.lineWidth = lw * 1.6; g.beginPath(); g.moveTo(L + W * 0.12, botY - th * 0.2); g.quadraticCurveTo(cx, botY - th * 0.9, R - W * 0.12, botY - th * 0.2); g.stroke(); }
  if (sh.tongue === 'out' || (P.tongueOut && H > 12)) drawTongueOut(g, cx, botY - 4, W, tongueCol);
  extras();
}

function drawTeeth(g, top, kind, L, R, W, topY, botY, th, col, sc) {
  g.fillStyle = col;
  if (kind === 'sharp') {
    const n = 7; g.beginPath();
    for (let i = 0; i < n; i++) {
      const x0 = L + W * i / n, x1 = L + W * (i + 1) / n;
      if (top) { g.moveTo(x0, topY - 20); g.lineTo(x1, topY - 20); g.lineTo((x0 + x1) / 2, topY + th * 1.3); }
      else { g.moveTo(x0, botY + 20); g.lineTo(x1, botY + 20); g.lineTo((x0 + x1) / 2, botY - th * 1.2); }
    }
    g.fill(); return;
  }
  if (kind === 'buck' && top) {
    g.strokeStyle = '#3a2a20'; g.lineWidth = 2.5;
    for (const s of [-1, 1]) { rrect(g, (L + R) / 2 + (s < 0 ? -W * 0.13 : 1), topY - 20, W * 0.12, 20 + th * 1.9, 6); g.fill(); g.stroke(); }
    return;
  }
  if (top) g.fillRect(L - 10, topY - 40, W + 20, 40 + th);
  else g.fillRect(L - 10, botY - th, W + 20, 60);
  g.strokeStyle = 'rgba(120,100,80,.35)'; g.lineWidth = 2;
  const y0 = top ? topY - 5 : botY - th, y1 = top ? topY + th : botY + 5;
  for (let i = 1; i < 6; i++) { const x = L + W * i / 6; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); }
  if (kind === 'gap' && top) { g.fillStyle = '#2a0810'; g.fillRect((L + R) / 2 - 4 * sc, topY - 5, 8 * sc, th + 5); }
  if (kind === 'braces') {
    const y = top ? topY + th * 0.55 : botY - th * 0.5;
    g.strokeStyle = '#8c98a3'; g.lineWidth = 5; g.beginPath(); g.moveTo(L, y); g.lineTo(R, y); g.stroke();
    g.fillStyle = '#c9d1d8'; g.strokeStyle = '#6d7882'; g.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const x = L + W * (i + 0.5) / 6; g.fillRect(x - 6, y - 6, 12, 12); g.strokeRect(x - 6, y - 6, 12, 12); }
  }
}

function drawTongueOut(g, x, y, W, col) {
  g.fillStyle = col; g.strokeStyle = 'rgba(120,20,40,.6)'; g.lineWidth = 3;
  g.beginPath(); g.ellipse(x, y + 16, W * 0.17, 22, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x, y + 26); g.stroke();
}

function drawMustache(g, cx, y, W, col) {
  g.fillStyle = col;
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(cx, y);
    g.bezierCurveTo(cx + s * W * 0.25, y - 18, cx + s * W * 0.55, y - 6, cx + s * W * 0.62, y + 14);
    g.bezierCurveTo(cx + s * W * 0.42, y + 6, cx + s * W * 0.2, y + 16, cx, y + 8);
    g.fill();
  }
}

function drawBeak(g, S, sh) {
  const cx = S / 2, cy = S * 0.42, W = S * 0.7, open = Math.min(1.1, sh.open) * S * 0.32;
  g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#7a3a06';
  g.fillStyle = '#3b0a10'; g.beginPath(); g.moveTo(cx - W / 2, cy); g.lineTo(cx + W / 2, cy); g.lineTo(cx, cy + 20 + open); g.closePath(); g.fill();
  g.fillStyle = '#e8891e'; g.beginPath(); g.moveTo(cx - W / 2 + 10, cy + 4); g.quadraticCurveTo(cx, cy + 12 + open * 0.4, cx + W / 2 - 10, cy + 4); g.lineTo(cx, cy + 30 + open); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffb030'; g.beginPath(); g.moveTo(cx - W / 2, cy); g.quadraticCurveTo(cx, cy - S * 0.2, cx + W / 2, cy); g.lineTo(cx, cy + S * 0.2); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#7a3a06'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * W * 0.12, cy - S * 0.06, 6, 4, 0, 0, Math.PI * 2); g.fill(); }
}

function drawRobot(g, S, sh) {
  const W = S * 0.74, H = S * 0.3, x = (S - W) / 2, y = (S - H) / 2;
  g.fillStyle = '#1d2330'; g.strokeStyle = '#8fa1b3'; g.lineWidth = 7; rrect(g, x, y, W, H, 16); g.fill(); g.stroke();
  const n = 11, bw = W / n * 0.6;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n * 2 - 1;
    let k = sh.round > 0.5 ? 1 - u * u : sh.width > 0.8 ? 0.7 + 0.3 * Math.cos(u * 8) : 0.55 + 0.45 * Math.cos(u * 3);
    if (sh.pressed) k = 0.05;
    const h = Math.max(4, Math.min(1, sh.open * 1.2) * H * 0.8 * k);
    g.fillStyle = sh.open > 0.6 ? '#ffde59' : '#5dfc8d';
    g.fillRect(x + W * (i + 0.5) / n - bw / 2, y + H / 2 - h / 2, bw, h);
  }
}

function drawPng(g, S, st, png) {
  if (!png || !png.images) return;
  const sh = st.action && ACTIONS[st.action] && (st.level || 0) < 0.12 ? ({ grin: 'e', frown: 'rest', o: 'o', tongue: 'th', grit: 'etc', scream: 'ai', smirk: 'rest' })[st.action] : (st.viseme || 'rest');
  let img = png.images[sh];
  if (!img) for (const f of [...(FALLBACK[sh] || []), 'rest', ...VISEME_KEYS]) if (png.images[f]) { img = png.images[f]; break; }
  if (!img) return;
  const k = Math.min(S / img.width, S / img.height) * 0.96;
  const w = img.width * k, h = img.height * k;
  g.drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
}
