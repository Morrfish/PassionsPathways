// Ink Dojo — layer clean-up filters. Each takes a canvas and changes it in place.
import {halftoneRegion} from './brushes.js';
import {makeCanvas} from './engine.js';
import {stripBackground} from './parts.js';

const getData = c => c.getContext('2d', {willReadFrequently: true}).getImageData(0, 0, c.width, c.height);
const putData = (c, d) => c.getContext('2d').putImageData(d, 0, 0);

export const FILTERS = [
  {id: 'clean', name: 'Clean lines from a scan or photo', desc: 'Paper turns transparent, pencil greys become solid ink, specks are removed.',
   params: [['threshold', 'Ink darkness cut-off', 40, 230, 150], ['speck', 'Remove specks smaller than (px)', 0, 60, 6], ['smooth', 'Smooth edges', 0, 3, 1], ['color', 'Line color', 'color', '#000000']]},
  {id: 'nobg', name: 'Remove background around drawings', desc: 'Clears white or grey left around each drawing (outside its outline) but keeps the white fill inside, so the art still covers what is behind it.', params: []},
  {id: 'paper', name: 'Make paper transparent (lines only)', desc: 'Keeps the shading of the lines but removes the white paper.',
   params: [['strength', 'Strength', 0, 100, 100]]},
  {id: 'blue', name: 'Turn into blue sketch', desc: 'Light blue lines at low opacity, the classic "non-photo blue" to ink over. Also marks the layer as a Sketch for Ink Magnet.', params: []},
  {id: 'black', name: 'Recolor all lines', desc: 'Every pixel becomes the chosen color, keeping its transparency.', params: [['color', 'Color', 'color', '#000000']]},
  {id: 'thicken', name: 'Thicken lines', desc: 'Makes every line a little bolder.', params: [['amount', 'Pixels', 1, 6, 1]]},
  {id: 'thin', name: 'Thin lines', desc: 'Makes every line a little finer.', params: [['amount', 'Pixels', 1, 6, 1]]},
  {id: 'smooth', name: 'Smooth jaggies', desc: 'Softens wobbly or pixelated edges, then sharpens them again.', params: [['amount', 'Strength', 1, 4, 1]]},
  {id: 'tone', name: 'Grey shading → screentone dots', desc: 'Turns grey or soft shading into real manga dot tone.', params: [['cell', 'Dot spacing (px)', 4, 20, 7]]},
  {id: 'invert', name: 'Invert (black ↔ white)', desc: 'Swaps light and dark, great for night scenes or white-on-black effects.', params: []},
];

export function runFilter(id, canvas, p = {}){
  const w = canvas.width, h = canvas.height;
  switch (id){
    case 'clean': {
      const d = getData(canvas), a = d.data, th = p.threshold ?? 150, [cr, cg, cb] = hex(p.color || '#000000');
      const mask = new Uint8Array(w*h);
      for (let i = 0, j = 0; i < w*h; i++, j += 4){
        const al = a[j + 3]/255, lum = (a[j]*.3 + a[j + 1]*.59 + a[j + 2]*.11)*al + 255*(1 - al);
        // soft edge: fully ink well below the cut-off, fading over 40 levels
        const v = Math.max(0, Math.min(1, (th - lum)/40 + .5));
        mask[i] = v*255;
      }
      if (p.speck > 0) despeckle(mask, w, h, p.speck*p.speck);
      let m = mask; for (let k = 0; k < (p.smooth ?? 1); k++) m = sharpenEdge(blur1(m, w, h));
      for (let i = 0, j = 0; i < w*h; i++, j += 4){ a[j] = cr; a[j + 1] = cg; a[j + 2] = cb; a[j + 3] = m[i]; }
      putData(canvas, d); break;
    }
    case 'nobg': { const d = getData(canvas); stripBackground(d, w, h, false); putData(canvas, d); break; }
    case 'paper': {
      const d = getData(canvas), a = d.data, s = (p.strength ?? 100)/100;
      for (let j = 0; j < a.length; j += 4){
        const lum = a[j]*.3 + a[j + 1]*.59 + a[j + 2]*.11, ink = 1 - lum/255;
        const na = a[j + 3]*(1 - s + s*Math.min(1, ink*1.25));
        // un-mix the white paper so colors stay true
        if (ink > 0){ const k = Math.min(1, ink*1.25); for (let c = 0; c < 3; c++) a[j + c] = Math.max(0, Math.min(255, 255 - (255 - a[j + c])/Math.max(.01, k))); }
        a[j + 3] = na;
      }
      putData(canvas, d); break;
    }
    case 'blue': {
      const d = getData(canvas), a = d.data;
      for (let j = 0; j < a.length; j += 4){
        const lum = a[j]*.3 + a[j + 1]*.59 + a[j + 2]*.11, al = a[j + 3]/255, ink = (1 - lum/255)*al;
        a[j] = 40; a[j + 1] = 130; a[j + 2] = 255; a[j + 3] = Math.min(255, ink*1.4*255);
      }
      putData(canvas, d); break;
    }
    case 'black': {
      const g = canvas.getContext('2d'); g.save(); g.globalCompositeOperation = 'source-in'; g.fillStyle = p.color || '#000'; g.fillRect(0, 0, w, h); g.restore(); break;
    }
    case 'thicken': case 'thin': {
      const d = getData(canvas), a = d.data; let m = new Uint8Array(w*h);
      for (let i = 0; i < w*h; i++) m[i] = a[i*4 + 3];
      for (let k = 0; k < (p.amount || 1); k++) m = morph(m, w, h, id === 'thicken');
      // keep color of nearest pixel: fill new pixels with the average line color
      let r = 0, gg = 0, b = 0, n = 0; for (let j = 0; j < a.length; j += 4) if (a[j + 3] > 128){ r += a[j]; gg += a[j + 1]; b += a[j + 2]; n++; }
      n = n || 1; r /= n; gg /= n; b /= n;
      for (let i = 0, j = 0; i < w*h; i++, j += 4){ if (!a[j + 3] && m[i]){ a[j] = r; a[j + 1] = gg; a[j + 2] = b; } a[j + 3] = m[i]; }
      putData(canvas, d); break;
    }
    case 'smooth': {
      const d = getData(canvas), a = d.data; let m = new Uint8Array(w*h);
      for (let i = 0; i < w*h; i++) m[i] = a[i*4 + 3];
      for (let k = 0; k < (p.amount || 1); k++) m = blur1(m, w, h);
      m = sharpenEdge(m);
      for (let i = 0; i < w*h; i++) a[i*4 + 3] = m[i];
      putData(canvas, d); break;
    }
    case 'tone': {
      const d = getData(canvas), a = d.data;
      // darkness → alpha in a temporary mask, then halftone it
      const t = makeCanvas(w, h), tg = t.getContext('2d', {willReadFrequently: true}), td = tg.createImageData(w, h);
      for (let j = 0; j < a.length; j += 4){ const lum = a[j]*.3 + a[j + 1]*.59 + a[j + 2]*.11; td.data[j + 3] = (255 - lum)*a[j + 3]/255; }
      tg.putImageData(td, 0, 0);
      halftoneRegion(tg, 0, 0, w, h, p.cell || 7, '#000');
      const g = canvas.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(t, 0, 0); break;
    }
    case 'invert': {
      const d = getData(canvas), a = d.data;
      for (let j = 0; j < a.length; j += 4){ a[j] = 255 - a[j]; a[j + 1] = 255 - a[j + 1]; a[j + 2] = 255 - a[j + 2]; }
      putData(canvas, d); break;
    }
  }
}
const hex = s => { const n = parseInt(s.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
function blur1(m, w, h){
  const o = new Uint8Array(w*h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
    let s = 0, n = 0;
    for (let dy = -1; dy <= 1; dy++){ const yy = y + dy; if (yy < 0 || yy >= h) continue; for (let dx = -1; dx <= 1; dx++){ const xx = x + dx; if (xx < 0 || xx >= w) continue; s += m[yy*w + xx]; n++; } }
    o[y*w + x] = s/n;
  }
  return o;
}
// steepen the alpha ramp so edges are crisp but still anti-aliased
function sharpenEdge(m){ const o = new Uint8Array(m.length); for (let i = 0; i < m.length; i++) o[i] = Math.max(0, Math.min(255, (m[i] - 128)*2.2 + 128)); return o; }
function morph(m, w, h, grow){
  const o = new Uint8Array(w*h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
    const i = y*w + x; let v = m[i];
    const nb = [x > 0 ? m[i - 1] : 0, x < w - 1 ? m[i + 1] : 0, y > 0 ? m[i - w] : 0, y < h - 1 ? m[i + w] : 0];
    for (const n of nb) v = grow ? Math.max(v, n) : Math.min(v, n);
    o[i] = v;
  }
  return o;
}
// remove connected blobs smaller than minArea pixels
function despeckle(m, w, h, minArea){
  const seen = new Uint8Array(w*h), stack = [], blob = [];
  for (let s = 0; s < w*h; s++){
    if (seen[s] || m[s] < 64) continue;
    stack.length = 0; blob.length = 0; stack.push(s); seen[s] = 1;
    while (stack.length){
      const i = stack.pop(); blob.push(i);
      const x = i % w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < w*h && !seen[j] && m[j] >= 64){ seen[j] = 1; stack.push(j); }
    }
    if (blob.length <= minArea) for (const i of blob) m[i] = 0;
  }
}
