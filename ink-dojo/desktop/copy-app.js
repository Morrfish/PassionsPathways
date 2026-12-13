// Copies the web app next to the desktop shell before packaging.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..'), out = path.join(__dirname, 'app');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of ['index.html', 'icon-256.png']) fs.copyFileSync(path.join(src, f), path.join(out, f));
for (const d of ['js', 'css', 'vendor', 'img', 'fonts', 'parts']) fs.cpSync(path.join(src, d), path.join(out, d), { recursive: true });

fs.mkdirSync(path.join(__dirname, 'licenses'), { recursive: true });
fs.copyFileSync(path.join(src, 'vendor', 'ag-psd-LICENSE.txt'), path.join(__dirname, 'licenses', 'ag-psd-LICENSE.txt'));
fs.copyFileSync(path.join(src, 'vendor', 'jszip-LICENSE.txt'), path.join(__dirname, 'licenses', 'jszip-LICENSE.txt'));
fs.copyFileSync(path.join(src, 'fonts', 'OFL-Bangers.txt'), path.join(__dirname, 'licenses', 'Bangers-OFL.txt'));

fs.mkdirSync(path.join(__dirname, 'build'), { recursive: true });
fs.copyFileSync(path.join(src, 'icon.ico'), path.join(__dirname, 'build', 'icon.ico'));
fs.writeFileSync(path.join(__dirname, 'build', 'license.txt'),
  'Ink Dojo - a manga inking studio.\r\n' +
  'By Passions Pathways.\r\n\r\n' +
  'Ink Dojo includes these open-source parts:\r\n' +
  ' - ag-psd (reads and writes Photoshop files), MIT License\r\n - JSZip, MIT License\r\n - Bangers font, SIL Open Font License\r\n - Electron, MIT License\r\n\r\n' +
  'Their license texts are installed with the app (licenses folder).\r\n\r\n' +
  'Your projects are kept on this computer. Use Export > Ink Dojo project to back them up or move them.\r\n');
console.log('app copied');
