// Copies the game (everything the web page needs) into www/ for the Android app.
const fs = require('fs'), path = require('path');
const game = path.join(__dirname, '..');
const out = path.join(__dirname, 'www');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
for (const item of ['index.html', 'style.css', 'app.js', 'chart.js', 'icon.svg', 'manifest.json']) {
  fs.cpSync(path.join(game, item), path.join(out, item), { recursive: true });
}
console.log('game copied to www/');
