// Drawing helpers shared by the board, thumbnails and charts.
import { BEAD } from './palette.js';

const spriteCache = new Map();

function shade(hex, amt) {
  let n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
  else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

// A bead seen from above: a ring with a hole. Fused beads are squarer,
// flatter and their holes shrink, the way ironed beads look.
export function beadSprite(code, size, fused = false) {
  size = Math.max(4, Math.round(size));
  const key = code + '|' + size + '|' + (fused ? 1 : 0);
  let c = spriteCache.get(key);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d');
  const b = BEAD[code] || { hex: '#ff00ff' };
  const h = size / 2;
  x.save();
  if (b.clear) x.globalAlpha = 0.55;
  if (fused) {
    const r = size * 0.22, s = size * 0.02;
    x.fillStyle = b.hex;
    roundRect(x, s, s, size - 2 * s, size - 2 * s, r);
    x.fill();
    const g = x.createLinearGradient(0, 0, size, size);
    g.addColorStop(0, 'rgba(255,255,255,.28)');
    g.addColorStop(0.5, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(0,0,0,.12)');
    x.fillStyle = g; x.fill();
    x.beginPath(); x.arc(h, h, size * 0.1, 0, Math.PI * 2);
    x.fillStyle = shade(b.hex, -0.45); x.fill();
  } else {
    x.beginPath(); x.arc(h, h + size * 0.03, size * 0.46, 0, Math.PI * 2);
    x.fillStyle = 'rgba(0,0,0,.18)'; x.fill();
    x.beginPath(); x.arc(h, h, size * 0.45, 0, Math.PI * 2);
    const g = x.createRadialGradient(h - size * .15, h - size * .17, size * .05, h, h, size * .47);
    g.addColorStop(0, shade(b.hex, 0.45));
    g.addColorStop(0.45, b.hex);
    g.addColorStop(1, shade(b.hex, -0.28));
    x.fillStyle = g; x.fill();
    // hole
    x.beginPath(); x.arc(h, h, size * 0.19, 0, Math.PI * 2);
    x.fillStyle = shade(b.hex, -0.55); x.fill();
    x.beginPath(); x.arc(h + size * .02, h + size * .03, size * 0.15, 0, Math.PI * 2);
    x.fillStyle = '#d7e2e6'; x.fill();
  }
  x.restore();
  spriteCache.set(key, c);
  return c;
}

export function roundRect(x, X, Y, W, H, r) {
  x.beginPath();
  x.moveTo(X + r, Y);
  x.arcTo(X + W, Y, X + W, Y + H, r);
  x.arcTo(X + W, Y + H, X, Y + H, r);
  x.arcTo(X, Y + H, X, Y, r);
  x.arcTo(X, Y, X + W, Y, r);
  x.closePath();
}

// Small picture of a pattern for cards. cells: array of code|null.
export function drawThumb(canvas, pat, opts = {}) {
  const px = opts.px || 220;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = canvas.height = px * dpr;
  const x = canvas.getContext('2d');
  x.clearRect(0, 0, canvas.width, canvas.height);
  const n = Math.max(pat.w, pat.h);
  const cell = (canvas.width * 0.9) / n;
  const ox = (canvas.width - cell * pat.w) / 2, oy = (canvas.height - cell * pat.h) / 2;
  const cells = opts.cells || pat.cells;
  const fused = !!opts.fused;
  for (let i = 0; i < cells.length; i++) {
    const code = cells[i];
    if (!code) continue;
    const cx = i % pat.w, cy = (i / pat.w) | 0;
    if (cell < 5) {
      x.fillStyle = BEAD[code]?.hex || '#f0f';
      x.fillRect(ox + cx * cell, oy + cy * cell, cell + 0.5, cell + 0.5);
    } else {
      x.drawImage(beadSprite(code, cell, fused), ox + cx * cell, oy + cy * cell, cell, cell);
    }
  }
  if (opts.ghost) { // faint full pattern under progress
    x.globalAlpha = 0.18;
    for (let i = 0; i < pat.cells.length; i++) {
      if (!pat.cells[i] || cells[i]) continue;
      x.fillStyle = BEAD[pat.cells[i]].hex;
      x.fillRect(ox + (i % pat.w) * cell, oy + ((i / pat.w) | 0) * cell, cell, cell);
    }
    x.globalAlpha = 1;
  }
}

// Printable chart: colored squares with grid lines every 5, like a paper pattern.
export function drawChart(canvas, pat) {
  const cell = Math.max(10, Math.min(24, Math.floor(900 / Math.max(pat.w, pat.h))));
  canvas.width = pat.w * cell + 1; canvas.height = pat.h * cell + 1;
  const x = canvas.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, canvas.width, canvas.height);
  x.font = `bold ${Math.floor(cell * 0.38)}px sans-serif`;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let i = 0; i < pat.cells.length; i++) {
    const code = pat.cells[i]; if (!code) continue;
    const cx = (i % pat.w) * cell, cy = ((i / pat.w) | 0) * cell;
    x.fillStyle = BEAD[code].hex; x.fillRect(cx, cy, cell, cell);
    if (cell >= 18) {
      const lum = luminance(BEAD[code].hex);
      x.fillStyle = lum > 0.55 ? '#0008' : '#fffb';
      x.fillText(code, cx + cell / 2, cy + cell / 2 + 1);
    }
  }
  for (let i = 0; i <= pat.w; i++) {
    x.fillStyle = i % 5 === 0 ? '#0006' : '#0001';
    x.fillRect(i * cell, 0, 1, canvas.height);
  }
  for (let j = 0; j <= pat.h; j++) {
    x.fillStyle = j % 5 === 0 ? '#0006' : '#0001';
    x.fillRect(0, j * cell, canvas.width, 1);
  }
}

export function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}
