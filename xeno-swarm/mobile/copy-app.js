// Copies the game into www/ for the Android app.
const fs = require('fs'), path = require('path');
const out = path.join(__dirname, 'www');
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(__dirname, '..', 'game'), out, { recursive: true });
console.log('game copied to www/');
