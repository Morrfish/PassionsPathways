// Copies the game and its art into www/ for the Android app.
// www/index.html just opens game/index.html, so the game's ../assets paths keep working.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..'), out = path.join(__dirname, 'www');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.cpSync(path.join(src, 'game'), path.join(out, 'game'), { recursive: true });
fs.cpSync(path.join(src, 'assets'), path.join(out, 'assets'), { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'),
  '<!doctype html><meta charset="utf-8"><style>html{background:#1e1626}</style>' +
  '<script>location.replace("game/index.html")</script>\n');
console.log('game copied');
