// Copies the game next to the desktop shell before packaging (the store art and this folder stay out).
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..'), out = path.join(__dirname, 'app');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of ['index.html', 'manifest.json', 'js', 'img', 'fonts']) fs.cpSync(path.join(src, f), path.join(out, f), { recursive: true });
console.log('game copied');
