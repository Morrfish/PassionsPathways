// Copies the Overlay Cam web app into www/ for the Android app.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..'), out = path.join(__dirname, 'www');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of ['index.html', 'fonts.css', 'logo.png', 'icon.png']) fs.copyFileSync(path.join(src, f), path.join(out, f));
fs.cpSync(path.join(src, 'fonts'), path.join(out, 'fonts'), { recursive: true });
console.log('app copied');
