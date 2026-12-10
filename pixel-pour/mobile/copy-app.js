// Copies the game (everything the web page needs) into www/ for the Android app.
const fs = require('fs'), path = require('path');
const game = path.join(__dirname, '..');
const out = path.join(__dirname, 'www');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
for (const item of ['index.html', 'style.css', 'game.js', 'art', 'logo.png', 'icon.png', 'favicon.png']) {
  fs.cpSync(path.join(game, item), path.join(out, item), { recursive: true });
}
// the app has no website around it, so drop the "back to PassionsPathways" link
const html = path.join(out, 'index.html');
fs.writeFileSync(html, fs.readFileSync(html, 'utf8').replace(/\s*<p class="foot">[\s\S]*?<\/p>/, ''));
console.log('game copied to www/');
