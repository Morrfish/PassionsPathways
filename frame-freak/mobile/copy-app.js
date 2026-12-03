// Copies the Frame Freak web app into www/ for the Android app.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..'), out = path.join(__dirname, 'www');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of ['index.html', 'style.css', 'logo.png', 'icon-256.png']) fs.copyFileSync(path.join(src, f), path.join(out, f));
for (const d of ['js', 'vendor', 'fonts', 'fonts3d']) fs.cpSync(path.join(src, d), path.join(out, d), { recursive: true });
// the "back to Passion Pathways" link has nowhere to go inside the app
const ix = path.join(out, 'index.html');
fs.writeFileSync(ix, fs.readFileSync(ix, 'utf8').replace('href="../index.html"', 'href="#"'));
console.log('app copied');
