// Copies the web game next to the desktop shell before packaging.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..'), out = path.join(__dirname, 'app');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of ['index.html', 'logo.png', 'icon-256.png', 'favicon.png']) fs.copyFileSync(path.join(src, f), path.join(out, f));
for (const d of ['js', 'fonts']) fs.cpSync(path.join(src, d), path.join(out, d), { recursive: true });

fs.mkdirSync(path.join(__dirname, 'licenses'), { recursive: true });
fs.copyFileSync(path.join(src, 'js', 'three.LICENSE.txt'), path.join(__dirname, 'licenses', 'three.js-LICENSE.txt'));
fs.copyFileSync(path.join(src, 'fonts', 'OFL-Fredoka.txt'), path.join(__dirname, 'licenses', 'Fredoka-OFL.txt'));

fs.mkdirSync(path.join(__dirname, 'build'), { recursive: true });
fs.copyFileSync(path.join(src, 'icon.ico'), path.join(__dirname, 'build', 'icon.ico'));
fs.writeFileSync(path.join(__dirname, 'build', 'license.txt'),
  'Specimen Zero - a symbiote blob game. Absorb. Grow. Become everything.\r\n' +
  'By Passions Pathways.\r\n\r\n' +
  'Specimen Zero includes these open-source parts:\r\n' +
  ' - three.js, MIT License\r\n - Fredoka font, SIL Open Font License\r\n - Electron, MIT License\r\n\r\n' +
  'Their license texts are installed with the game (licenses folder).\r\n\r\n' +
  'Your progress is saved on this computer.\r\n');
console.log('app copied');
