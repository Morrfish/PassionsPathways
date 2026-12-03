// Copies the web app next to the desktop shell before packaging.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..'), out = path.join(__dirname, 'app');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of ['index.html', 'style.css', 'logo.png', 'icon-256.png']) fs.copyFileSync(path.join(src, f), path.join(out, f));
for (const d of ['js', 'vendor', 'fonts', 'fonts3d']) fs.cpSync(path.join(src, d), path.join(out, d), { recursive: true });

fs.mkdirSync(path.join(__dirname, 'licenses'), { recursive: true });
fs.copyFileSync(path.join(src, 'vendor', 'THREE-LICENSE'), path.join(__dirname, 'licenses', 'three.js-LICENSE.txt'));
fs.copyFileSync(path.join(src, 'fonts', 'OFL-Bangers.txt'), path.join(__dirname, 'licenses', 'Bangers-OFL.txt'));
fs.copyFileSync(path.join(src, 'fonts', 'OFL-Nunito.txt'), path.join(__dirname, 'licenses', 'Nunito-OFL.txt'));
fs.copyFileSync(path.join(src, 'fonts3d', 'LICENSE.txt'), path.join(__dirname, 'licenses', '3D-fonts-LICENSE.txt'));

fs.mkdirSync(path.join(__dirname, 'build'), { recursive: true });
fs.copyFileSync(path.join(src, 'icon.ico'), path.join(__dirname, 'build', 'icon.ico'));
fs.writeFileSync(path.join(__dirname, 'build', 'license.txt'),
  'Frame Freak - turn pictures into claymation characters, animate them, make them talk and export videos.\r\n' +
  'By Passions Pathways.\r\n\r\n' +
  'Frame Freak includes these open-source parts:\r\n' +
  ' - three.js, MIT License\r\n - Bangers and Nunito fonts, SIL Open Font License\r\n - Electron, MIT License\r\n\r\n' +
  'Their license texts are installed with the app (licenses folder).\r\n\r\n' +
  'Your library and scenes are kept on this computer. Use "Export library" to back them up or move them.\r\n');
console.log('app copied');
