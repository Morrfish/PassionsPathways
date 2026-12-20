// Save a picture of every cast character (name, moods and poses) to tools/out/cast.png.
//   node tools/cast-sheet.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); res.end(fs.readFileSync(p));
}).listen(0);
const browser = await chromium.launch();
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('Page error:', e.message));
await page.goto(`http://localhost:${server.address().port}/tools/blank.html`);
const png = await page.evaluate(async () => {
  const { normalize, Renderer, CAST } = await import('/js/engine.js');
  const ids = Object.keys(CAST);
  const c = normalize({ scenes: [{ dur: 1, layers: ids.map((id) => ({ sprite: id })) }] });
  const r = new Renderer(c);
  const cols = 8, cw = 150, ch = 96, rows = Math.ceil(ids.length / cols);
  const cv = document.createElement('canvas'); cv.width = cols * cw; cv.height = rows * ch;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#2d3a80'; g.fillRect(0, 0, cv.width, cv.height);
  ids.forEach((id, i) => {
    const x = (i % cols) * cw, y = Math.floor(i / cols) * ch, sp = c.sprites[id];
    g.fillStyle = i % 2 ? '#26326f' : '#2d3a80'; g.fillRect(x, y, cw, ch);
    const names = sp.person ? ['stand', 'walk1-happy', 'cheer-happy', 'point-angry', 'stand-scared'] : Object.keys(sp.frames);
    names.forEach((n, k) => { const f = r.frame(id, n); const s = sp.person ? 2 : 3; g.drawImage(f.cv, x + 6 + k * (sp.person ? 28 : f.w * s + 8), y + 74 - f.h * s, f.w * s, f.h * s); });
    g.fillStyle = '#fff'; g.font = 'bold 12px sans-serif'; g.fillText(`${sp.label}  (${id})`, x + 6, y + 90);
  });
  return cv.toDataURL('image/png');
});
await browser.close(); server.close();
fs.mkdirSync(path.join(root, 'tools', 'out'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'out', 'cast.png'), Buffer.from(png.split(',')[1], 'base64'));
console.log('Saved tools/out/cast.png');
