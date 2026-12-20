// Check a cartoon and save pictures of it, so it can be looked at before it ships.
//   node tools/preview.mjs cartoons/coal-for-christmas.json            (12 frames spread over the cartoon)
//   node tools/preview.mjs cartoons/coal-for-christmas.json 3.5 4 4.5  (frames at those seconds)
// Writes one sheet picture to tools/out/<id>.png and prints any problems found.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = process.argv[2];
if (!file) { console.error('Give the cartoon file, like cartoons/my-cartoon.json'); process.exit(1); }
const cartoon = JSON.parse(fs.readFileSync(path.resolve(root, file), 'utf8'));
const times = process.argv.slice(3).map(Number);

const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); res.end(fs.readFileSync(p));
}).listen(0);
const port = server.address().port;

const browser = await chromium.launch();
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('Page error:', e.message));
await page.goto(`http://localhost:${port}/tools/blank.html`);
const result = await page.evaluate(async ({ cartoon, times }) => {
  const { normalize, Renderer, check } = await import('/js/engine.js');
  const problems = check(cartoon);
  const c = normalize(cartoon); const r = new Renderer(c); const [W, H] = c.size;
  if (!times.length) { const n = 12; for (let i = 0; i < n; i++) times.push(+(((i + 0.5) / n) * c.duration).toFixed(2)); }
  const cols = W > H ? 3 : 4, scale = 2, rows = Math.ceil(times.length / cols);
  const sheet = document.createElement('canvas'); sheet.width = cols * W * scale; sheet.height = rows * (H * scale + 14);
  const g = sheet.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#222'; g.fillRect(0, 0, sheet.width, sheet.height);
  const one = document.createElement('canvas'); one.width = W; one.height = H; const q = one.getContext('2d');
  times.forEach((t, i) => {
    r.draw(q, t);
    const x = (i % cols) * W * scale, y = Math.floor(i / cols) * (H * scale + 14);
    g.drawImage(one, x, y, W * scale, H * scale);
    g.fillStyle = '#fff'; g.font = '11px monospace'; g.fillText(t + 's  (' + r.sceneAt(t).id + ')', x + 3, y + H * scale + 11);
  });
  return { png: sheet.toDataURL('image/png'), problems, duration: c.duration, scenes: c.scenes.map((s) => `${s.id} ${s.start}-${s.start + s.dur}s`), text: c.text.length, audio: c.audio.length };
}, { cartoon, times });
await browser.close(); server.close();

const outDir = path.join(root, 'tools', 'out'); fs.mkdirSync(outDir, { recursive: true });
const out = path.join(outDir, (cartoon.id || 'cartoon') + '.png');
fs.writeFileSync(out, Buffer.from(result.png.split(',')[1], 'base64'));
console.log(`${cartoon.title || cartoon.id}: ${result.duration}s, ${result.text} texts, ${result.audio} sounds`);
console.log('Scenes: ' + result.scenes.join(' | '));
console.log(result.problems.length ? 'PROBLEMS:\n - ' + result.problems.join('\n - ') : 'No problems found.');
console.log('Pictures: ' + out);
