// Turn every episode script in this folder into a cartoon file in ../cartoons/.
//   node episodes/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, '..', 'cartoons');
const index = JSON.parse(fs.readFileSync(path.join(out, 'index.json'), 'utf8'));
for (const f of fs.readdirSync(here).filter((n) => /\.mjs$/.test(n) && !['lib.mjs', 'sets.mjs', 'build.mjs', 'bluffton-logo.mjs'].includes(n)).sort((a, b) => (parseInt(a.slice(2)) || 999) - (parseInt(b.slice(2)) || 999))) {
  const c = (await import(pathToFileURL(path.join(here, f)))).default;
  const mins = Math.floor(c.duration / 60), secs = Math.round(c.duration % 60);
  delete c.duration;
  const file = c.id + '.json';
  fs.writeFileSync(path.join(out, file), JSON.stringify(c));
  if (!index.some((e) => e.file === file)) index.push({ file });
  console.log(`${f} -> cartoons/${file}  ${mins}:${String(secs).padStart(2, '0')}  ${c.scenes.length} scenes`);
}
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index, null, 2) + '\n');
