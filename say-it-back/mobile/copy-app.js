// Copies the Say It Back page into www/ for the Android app.
const fs = require('fs'), path = require('path');
const out = path.join(__dirname, 'www');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of ['index.html', 'logo.webp']) fs.copyFileSync(path.join(__dirname, '..', f), path.join(out, f));
console.log('app copied');
