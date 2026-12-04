// Copies the Bead Buddy web app into www/ for the Android app.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..'), out = path.join(__dirname, 'www');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of ['index.html', 'style.css', 'logo.png', 'star.png', 'favicon.png', 'icon-256.png', 'icon-512.png', 'manifest.webmanifest']) fs.copyFileSync(path.join(src, f), path.join(out, f));
for (const d of ['js', 'vendor']) fs.cpSync(path.join(src, d), path.join(out, d), { recursive: true });
console.log('app copied');
