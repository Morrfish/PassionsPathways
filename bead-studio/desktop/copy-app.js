// Copies the Bead Buddy web app next to the desktop shell before packaging.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..'), out = path.join(__dirname, 'app');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of ['index.html', 'style.css', 'logo.png', 'star.png', 'favicon.png', 'icon-256.png', 'icon-512.png', 'manifest.webmanifest']) fs.copyFileSync(path.join(src, f), path.join(out, f));
for (const d of ['js', 'vendor']) fs.cpSync(path.join(src, d), path.join(out, d), { recursive: true });

fs.mkdirSync(path.join(__dirname, 'licenses'), { recursive: true });
fs.copyFileSync(path.join(src, 'vendor', 'THREE-LICENSE'), path.join(__dirname, 'licenses', 'three.js-LICENSE.txt'));

fs.mkdirSync(path.join(__dirname, 'build'), { recursive: true });
fs.copyFileSync(path.join(src, 'icon.ico'), path.join(__dirname, 'build', 'icon.ico'));
fs.writeFileSync(path.join(__dirname, 'build', 'license.txt'),
  'Bead Buddy - a fuse-bead game. Light up the pegboard, place the beads, iron it and keep it in 3D.\r\n' +
  'By Passions Pathways.\r\n\r\n' +
  'Bead Buddy includes these open-source parts:\r\n' +
  ' - three.js, MIT License\r\n - Electron, MIT License\r\n\r\n' +
  'Their license texts are installed with the app (licenses folder).\r\n\r\n' +
  'Your patterns, progress and collection are kept on this computer.\r\n');
console.log('app copied');
