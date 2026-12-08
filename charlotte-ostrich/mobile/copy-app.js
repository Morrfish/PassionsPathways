// Copies the web game (index.html, js/, ui/) into www/ for the Android app.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..'), out = path.join(__dirname, 'www');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
for (const f of ['index.html', 'js', 'ui']) fs.cpSync(path.join(src, f), path.join(out, f), { recursive: true });
console.log('game copied to www/');
