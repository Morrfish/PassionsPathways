/* POWER SURGE: every picture in the game is drawn here in code.
   Old-era art is drawn big and then squashed down to a few chunky pixels, so each era looks like its hardware. */
(function () {
  'use strict';
  const PS = window.PS = window.PS || {};
  const A = PS.art = {};
  const T = THREE;

  function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function hex(n) { return '#' + ('000000' + n.toString(16)).slice(-6); }

  /* draw at 64x64 "logical" size, come back as an n-by-n chunky image */
  function pixelate(draw, n, levels, mono) {
    const S = 4, big = cv(n * S, n * S), b = big.getContext('2d');
    b.scale(n * S / 64, n * S / 64); draw(b);
    const src = b.getImageData(0, 0, n * S, n * S).data, out = cv(n, n), o = out.getContext('2d'), img = o.createImageData(n, n);
    const q = levels ? 255 / (levels - 1) : 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = ((y * S + 2) * n * S + x * S + 2) * 4, j = (y * n + x) * 4;
      if (src[i + 3] < 120) continue;
      for (let k = 0; k < 3; k++) { let v = src[i + k]; if (q) v = Math.round(Math.round(v / q) * q); img.data[j + k] = v; }
      if (mono) { img.data[j] = mono[0]; img.data[j + 1] = mono[1]; img.data[j + 2] = mono[2]; }
      img.data[j + 3] = 255;
    }
    o.putImageData(img, 0, 0); return out;
  }
  function tex(c, smooth, rep) {
    const t = new T.CanvasTexture(c);
    if (!smooth) { t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.generateMipmaps = false; }
    if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; }
    return t;
  }
  function bitmap(rows, col) {
    const h = rows.length, w = rows[0].length, c = cv(w, h), x = c.getContext('2d'); x.fillStyle = col;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (rows[j][i] !== '.') x.fillRect(i, j, 1, 1);
    return c;
  }
  const E = (x, c, cx, cy, rx, ry) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); };
  const R = (x, c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  const P = (x, c, pts) => { x.fillStyle = c; x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.closePath(); x.fill(); };

  /* ---------- 1977: hand-placed 8x8 pixels, one colour each ---------- */
  const BM = {
    invader: [['..X..X..', '...XX...', '.XXXXXX.', 'XX.XX.XX', 'XXXXXXXX', '.X.XX.X.', 'X......X', '.X....X.'],
              ['..X..X..', 'X..XX..X', 'XXXXXXXX', 'XX.XX.XX', 'XXXXXXXX', '.XXXXXX.', '.X....X.', 'X......X'], '#5cff5c'],
    chomper: [['..XXXX..', '.XXXXXX.', 'XXXXXXXX', 'XXXXXXXX', 'XXXXXXXX', 'XXXXXXXX', '.XXXXXX.', '..XXXX..'],
              ['..XXXX..', '.XXXXXX.', 'XXXXX...', 'XXXX....', 'XXXX....', 'XXXXX...', '.XXXXXX.', '..XXXX..'], '#ffd43b'],
    mothership: [['......XXXX......', '....XXXXXXXX....', '..XXXXXXXXXXXX..', '.XX.XX.XX.XX.XX.', 'XXXXXXXXXXXXXXXX', '..XXX..XX..XXX..', '...X........X...', '................'],
                 ['......XXXX......', '....XXXXXXXX....', '..XXXXXXXXXXXX..', '.X.XX.XX.XX.XX.X', 'XXXXXXXXXXXXXXXX', '..XXX..XX..XXX..', '....X......X....', '................'], '#ff5ad0']
  };

  /* ---------- vector drawings that get pixelated (64x64 space, f = animation frame) ---------- */
  const DRAW = {
    blockhead(x, f) { R(x, '#e8791a', 14 + f * 4, 50, 14, 10); R(x, '#e8791a', 36 - f * 4, 50, 14, 10); R(x, '#2b6cff', 10, 12, 44, 40); R(x, '#1a3fb0', 10, 44, 44, 8); R(x, '#fff', 17, 24, 11, 12); R(x, '#fff', 36, 24, 11, 12); R(x, '#000', 22, 28, 6, 8); R(x, '#000', 36, 28, 6, 8); P(x, '#000', [14, 18, 30, 24, 30, 27, 14, 22]); P(x, '#000', [50, 18, 34, 24, 34, 27, 50, 22]); R(x, '#fff', 22, 42, 20, 4); },
    hopper(x, f) { const s = f ? 6 : 0; E(x, '#1f9d3a', 32, 40 + s / 2, 24, 18 - s / 2); E(x, '#8be36b', 32, 46 + s / 2, 15, 9); E(x, '#1f9d3a', 20, 22 + s, 9, 9); E(x, '#1f9d3a', 44, 22 + s, 9, 9); E(x, '#fff', 20, 22 + s, 6, 6); E(x, '#fff', 44, 22 + s, 6, 6); E(x, '#000', 21, 23 + s, 3, 3); E(x, '#000', 43, 23 + s, 3, 3); R(x, '#14702a', 6, 54, 16, 6); R(x, '#14702a', 42, 54, 16, 6); },
    wingbird(x, f) { const w = f ? 14 : -10; P(x, '#b3122a', [22, 32, 2, 32 + w, 8, 40]); P(x, '#b3122a', [42, 32, 62, 32 + w, 56, 40]); E(x, '#ff3b4f', 32, 34, 16, 15); E(x, '#fff', 26, 30, 5, 5); E(x, '#fff', 38, 30, 5, 5); E(x, '#000', 27, 31, 2.5, 2.5); E(x, '#000', 37, 31, 2.5, 2.5); P(x, '#ffd43b', [28, 38, 36, 38, 32, 46]); },
    slime(x, f) { const s = f ? 5 : 0; x.fillStyle = '#2fbf6b'; x.beginPath(); x.moveTo(6 - s, 58); x.quadraticCurveTo(4 - s, 20 + s * 2, 32, 16 + s * 2); x.quadraticCurveTo(60 + s, 20 + s * 2, 58 + s, 58); x.closePath(); x.fill(); E(x, '#1b8a49', 32, 54, 24 + s, 5); E(x, '#b6ffd0', 22, 28 + s * 2, 6, 4); E(x, '#fff', 24, 40 + s, 5, 6); E(x, '#fff', 40, 40 + s, 5, 6); E(x, '#102', 25, 41 + s, 2.5, 3); E(x, '#102', 39, 41 + s, 2.5, 3); R(x, '#104', 28, 50, 8, 2); },
    skeleton(x, f) { R(x, '#e9e4cf', 26, 22, 12, 20); for (let i = 0; i < 4; i++) R(x, '#3a3550', 27, 25 + i * 4, 10, 1.5); E(x, '#f4efdc', 32, 13, 9, 9); R(x, '#f4efdc', 27, 18, 10, 6); E(x, '#201830', 28, 13, 2.5, 3); E(x, '#201830', 36, 13, 2.5, 3); R(x, '#201830', 29, 20, 6, 1.5); R(x, '#e9e4cf', 16, 24, 10, 3); R(x, '#e9e4cf', 38, 24, 10, 3); R(x, '#e9e4cf', 26 + f * 2, 42, 4, 18); R(x, '#e9e4cf', 34 - f * 2, 42, 4, 18); x.strokeStyle = '#a0642a'; x.lineWidth = 2.5; x.beginPath(); x.arc(8, 26, 14, -1.1, 1.1); x.stroke(); R(x, '#ddd', 14, 12, 1.2, 28); },
    bat(x, f) { const w = f ? 12 : -12; P(x, '#6b3fb0', [26, 30, 2, 26 + w, 6, 38, 14, 34, 20, 40]); P(x, '#6b3fb0', [38, 30, 62, 26 + w, 58, 38, 50, 34, 44, 40]); E(x, '#4a2a85', 32, 32, 10, 11); P(x, '#4a2a85', [24, 26, 26, 16, 31, 24]); P(x, '#4a2a85', [40, 26, 38, 16, 33, 24]); E(x, '#ff3b3b', 28, 30, 2.5, 2.5); E(x, '#ff3b3b', 36, 30, 2.5, 2.5); P(x, '#fff', [29, 37, 31, 37, 30, 41]); P(x, '#fff', [33, 37, 35, 37, 34, 41]); },
    knight(x, f) { P(x, '#5a1f8f', [14, 22, 50, 22, 58, 60, 6, 60]); R(x, '#2b2f45', 18, 20, 28, 26); R(x, '#474d6e', 22, 22, 20, 10); E(x, '#474d6e', 14, 22, 8, 7); E(x, '#474d6e', 50, 22, 8, 7); R(x, '#2b2f45', 22, 6, 20, 16); P(x, '#c9c9d6', [22, 8, 14, 0, 26, 6]); P(x, '#c9c9d6', [42, 8, 50, 0, 38, 6]); R(x, '#ff2b2b', 25, 12, 14, 3); R(x, '#2b2f45', 20 + f * 2, 46, 9, 14); R(x, '#2b2f45', 35 - f * 2, 46, 9, 14); R(x, '#d9dcec', 54, 4 + f * 3, 4, 36); R(x, '#ffd43b', 49, 38 + f * 3, 14, 4); R(x, '#ffd43b', 26, 30, 12, 3); },
    // pickups and props
    heart(x) { E(x, '#ff3b5c', 22, 24, 13, 13); E(x, '#ff3b5c', 42, 24, 13, 13); P(x, '#ff3b5c', [10, 30, 54, 30, 32, 56]); E(x, '#ffc2cf', 20, 20, 4, 4); },
    ammo(x) { R(x, '#3b4b8f', 14, 12, 36, 44); R(x, '#fff', 20, 18, 24, 14); R(x, '#ffd43b', 20, 38, 24, 4); R(x, '#ffd43b', 20, 46, 24, 4); R(x, '#222', 24, 22, 16, 6); },
    coin(x, f) { E(x, '#ffd43b', 32, 32, f ? 8 : 20, 24); E(x, '#fff3a8', 32, 32, f ? 3 : 10, 14); },
    key(x) { x.strokeStyle = '#ffd43b'; x.lineWidth = 7; x.beginPath(); x.arc(20, 32, 11, 0, 7); x.stroke(); R(x, '#ffd43b', 30, 29, 28, 7); R(x, '#ffd43b', 46, 34, 5, 10); R(x, '#ffd43b', 54, 34, 4, 8); },
    crate(x, f) { R(x, '#7a3bff', 10, 14, 44, 44); R(x, f ? '#fff' : '#ffd43b', 14, 18, 36, 36); x.fillStyle = '#3a1d7a'; x.font = 'bold 34px monospace'; x.textAlign = 'center'; x.fillText('!', 32, 48); },
    torch(x, f) { R(x, '#5a3a1a', 29, 30, 6, 30); P(x, '#ff7a1a', [22, 32, 42, 32, 32 + (f ? 3 : -3), 6]); P(x, '#ffe14d', [27, 32, 37, 32, 32, 16 + (f ? 0 : 4)]); },
    flag(x, f) { R(x, '#eee', 14, 2, 4, 62); P(x, '#ff3b3b', [18, 4, 54, 12 + (f ? 3 : 0), 18, 24]); E(x, '#ffd43b', 16, 3, 5, 3); },
    portal(x, f) { const cols = ['#ff3bd0', '#3bd0ff', '#fff06a', '#fff']; for (let i = 0; i < 4; i++) E(x, cols[(i + f) % 4], 32, 32, 22 - i * 6, 30 - i * 8); },
    door(x) { R(x, '#5a3a1a', 2, 0, 60, 64); R(x, '#3a2410', 30, 0, 4, 64); R(x, '#8a8a9a', 2, 10, 60, 5); R(x, '#8a8a9a', 2, 48, 60, 5); E(x, '#ffd43b', 32, 32, 7, 7); R(x, '#201008', 30, 30, 4, 7); },
    cloud(x) { E(x, '#fff', 20, 36, 16, 10); E(x, '#fff', 36, 30, 18, 14); E(x, '#fff', 50, 38, 12, 8); R(x, '#fff', 14, 36, 40, 10); },
    hill(x) { E(x, '#1f9d3a', 32, 64, 34, 44); E(x, '#14702a', 20, 40, 3, 5); E(x, '#14702a', 40, 34, 3, 5); },
    ball(x) { const g = x.createRadialGradient(26, 24, 2, 32, 32, 22); g.addColorStop(0, '#fff'); g.addColorStop(1, '#8fd0ff'); x.fillStyle = g; x.shadowColor = '#bfe6ff'; x.shadowBlur = 8; x.beginPath(); x.arc(32, 32, 20, 0, 7); x.fill(); x.shadowBlur = 0; },
    rock(x, f) { P(x, '#8a8f9a', [14, 12, 40, 6, 56, 22, 58, 42, 42, 58, 18, 54, 6, 36]); P(x, '#b9bfca', [14, 12, 40, 6, 46, 20, 24, 30, 10, 28]); E(x, '#5d626e', 36, 40, 7, 5); E(x, '#5d626e', 20, 42, 4, 3); E(x, '#5d626e', 46, 28, 3, 3); },
    car(x, f) { R(x, '#1a1a22', 8, 44, 14, 12); R(x, '#1a1a22', 42, 44, 14, 12); P(x, '#ff3b4f', [4, 46, 6, 30, 18, 28, 24, 16, 44, 16, 50, 28, 60, 32, 60, 46]); P(x, '#9fe6ff', [25, 19, 43, 19, 47, 28, 21, 28]); R(x, '#fff06a', 55, 34, 5, 6); R(x, '#b3122a', 4, 40, 56, 4); E(x, '#3a3a46', 15, 50, 5, 5); E(x, '#3a3a46', 49, 50, 5, 5); },
    imp(x, f) { const s = f ? 3 : 0; P(x, '#ff5ab0', [32, 4, 40, 20, 58, 16 + s, 46, 32, 60, 48 - s, 42, 44, 32, 60, 22, 44, 4, 48 - s, 18, 32, 6, 16 + s, 24, 20]); E(x, '#fff', 32, 30, 10, 10); E(x, '#201030', 33, 31, 5, 5); E(x, '#fff', 31, 29, 1.5, 1.5); R(x, '#201030', 25, 44, 14, 3); },
    bug(x, f) { for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { x.strokeStyle = '#1a3a12'; x.lineWidth = 3; x.beginPath(); x.moveTo(32 + sd * 12, 30 + i * 8); x.lineTo(32 + sd * (26 + (f ? 3 : 0)), 24 + i * 12 + (f ? 2 : -2)); x.stroke(); } E(x, '#3bbf3a', 32, 38, 16, 18); E(x, '#8aff6a', 27, 32, 5, 7); R(x, '#1a6a22', 31, 22, 2, 34); E(x, '#1a6a22', 32, 18, 10, 8); E(x, '#fff', 28, 16, 3, 3); E(x, '#fff', 36, 16, 3, 3); },
    dot(x, f) { x.shadowColor = '#fff06a'; x.shadowBlur = 12; E(x, '#fff06a', 32, 32, f ? 11 : 9, f ? 11 : 9); x.shadowBlur = 0; E(x, '#fff', 30, 30, 4, 4); },
    cup(x) { P(x, '#ffd43b', [16, 8, 48, 8, 44, 34, 36, 40, 28, 40, 20, 34]); x.strokeStyle = '#ffd43b'; x.lineWidth = 4; x.beginPath(); x.arc(16, 20, 8, 1.2, 5); x.stroke(); x.beginPath(); x.arc(48, 20, 8, 4.4, 8.2); x.stroke(); R(x, '#e6a81a', 29, 40, 6, 10); R(x, '#e6a81a', 20, 50, 24, 7); P(x, '#fff3a8', [22, 12, 28, 12, 27, 30, 24, 30]); },
    gem(x, f) { x.shadowColor = '#5cffd0'; x.shadowBlur = 8; P(x, '#3bd9a8', [32, 6, 52, 26, 32, 58, 12, 26]); x.shadowBlur = 0; P(x, '#9ffff0', [32, 6, 42, 26, 32, 34, 22, 26]); P(x, '#1f9d7a', [32, 34, 42, 26, 52, 26, 32, 58]); if (f) E(x, '#fff', 24, 18, 3, 3); },
    shard(x, f) { x.shadowColor = '#d08bff'; x.shadowBlur = 10; P(x, '#a04dff', [30, 2, 44, 22, 38, 60, 22, 60, 16, 24]); x.shadowBlur = 0; P(x, '#e0b8ff', [30, 2, 34, 24, 28, 58, 22, 60, 16, 24]); P(x, '#6a2ab8', [44, 22, 50, 40, 44, 60, 38, 60]); if (f) E(x, '#fff', 26, 20, 3, 3); },
    elder(x, f) { P(x, '#3a5ab8', [18, 24, 46, 24, 54, 62, 10, 62]); P(x, '#2a3f8a', [30, 24, 34, 24, 36, 62, 28, 62]); E(x, '#f2c79a', 32, 16, 10, 10); P(x, '#f4f4f4', [22, 18, 42, 18, 38, 40, 32, 46, 26, 40]); E(x, '#201830', 28, 14, 1.8, 2); E(x, '#201830', 36, 14, 1.8, 2); P(x, '#6a4ad0', [20, 10, 32, -2, 44, 10]); R(x, '#7a4a1a', 52, 8 + (f ? 1 : 0), 4, 54); E(x, '#5cf0ff', 54, 8 + (f ? 1 : 0), 6, 6); },
    shop(x, f) { R(x, '#7a4a1a', 6, 40, 52, 22); R(x, '#a86a2a', 4, 36, 56, 7); P(x, '#ff5a5a', [2, 8, 62, 8, 58, 20, 6, 20]); for (let i = 0; i < 4; i++) P(x, '#fff', [8 + i * 14, 8, 15 + i * 14, 8, 14 + i * 14, 20, 8 + i * 14, 20]); P(x, '#2a8a4a', [22, 26, 42, 26, 46, 40, 18, 40]); E(x, '#f2c79a', 32, 26, 8, 8); E(x, '#201830', 29, 25, 1.6, 2); E(x, '#201830', 35, 25, 1.6, 2); P(x, '#ff3b5c', [12, 30, 18, 30, 19, 36, 11, 36]); R(x, '#fff', 13, 27, 4, 4); E(x, '#ffd43b', 50, 33 - (f ? 1 : 0), 4, 4); },
    cannon(x, f) { R(x, '#3a3d46', 14, 40, 36, 20); R(x, '#5d626e', 14, 40, 36, 5); E(x, '#2a2d36', 32, 30, 15, 15); E(x, '#1a1a22', 32, 30, f ? 8 : 9, f ? 8 : 9); E(x, '#ff7a1a', 32, 30, f ? 4 : 2, f ? 4 : 2); R(x, '#ffd43b', 18, 50, 28, 4); },
    champion(x, f) { R(x, '#2a2f45', 22 + f * 2, 44, 8, 18); R(x, '#2a2f45', 34 - f * 2, 44, 8, 18); P(x, '#d8362a', [18, 22, 46, 22, 44, 46, 20, 46]); R(x, '#ffd43b', 20, 40, 24, 5); E(x, '#f2c79a', 32, 14, 9, 9); R(x, '#fff', 22, 8, 20, 4); P(x, '#fff', [42, 8, 52, 4 + f * 3, 50, 12 + f * 3]); R(x, '#201830', 27, 13, 4, 2); R(x, '#201830', 34, 13, 4, 2); E(x, '#ff5a3b', 12, 30 - f * 4, 7, 7); E(x, '#ff5a3b', 52, 30 + f * 4, 7, 7); R(x, '#f2c79a', 14, 24, 6, 6); R(x, '#f2c79a', 44, 24, 6, 6); },
    pal(x, f) { E(x, '#ffb03b', 32, 40, 16, 16); E(x, '#ffe0a0', 32, 44, 9, 9); P(x, '#ffb03b', [18, 30, 14, 12, 28, 26]); P(x, '#ffb03b', [46, 30, 50, 12, 36, 26]); E(x, '#fff', 26, 36, 4, 5); E(x, '#fff', 38, 36, 4, 5); E(x, '#201830', 27, 37, 2, 2.5); E(x, '#201830', 37, 37, 2, 2.5); E(x, '#ff5a8a', 32, 43, 2.5, 2); R(x, '#e6901a', 22, 54 - (f ? 2 : 0), 7, 6); R(x, '#e6901a', 35, 54 - (f ? 0 : 2), 7, 6); },
    spark(x) { R(x, '#fff', 24, 24, 16, 16); },
    bolt(x) { P(x, '#fff06a', [34, 0, 14, 36, 30, 36, 22, 64, 50, 26, 34, 26, 44, 0]); }
  };

  const cache = {};
  /* sprite textures: [frame0, frame1] at the chunkiness of the given era */
  function neon(rows, col) {
    const h = rows.length, w = rows[0].length, S = 14, M = 16, c = cv(w * S + M * 2, h * S + M * 2), x = c.getContext('2d');
    x.shadowColor = col; x.shadowBlur = 14; x.fillStyle = col;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (rows[j][i] !== '.') x.fillRect(M + i * S, M + j * S, S + 0.5, S + 0.5);
    x.shadowBlur = 0; x.fillStyle = 'rgba(255,255,255,.45)';
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (rows[j][i] !== '.') x.fillRect(M + i * S + 2, M + j * S + 2, S - 8, S - 8);
    return c;
  }
  A.sprite = function (name) {
    const k = 's_' + name; if (cache[k]) return cache[k];
    let fr;
    if (BM[name]) fr = [0, 1].map(f => tex(neon(BM[name][f], BM[name][2]), 1));
    else fr = [0, 1].map(f => { const c = cv(192, 192), x = c.getContext('2d'); x.scale(3, 3); x.lineJoin = 'round'; DRAW[name](x, f); return tex(c, 1); });
    return (cache[k] = fr);
  };
  A.spriteCanvas = function (name, n, f) { return pixelate(x => DRAW[name](x, f || 0), n, 0); };

  /* ---------- wall and floor textures for each era ---------- */
  function noiseTex(n, base, vary, seed, lines) {
    const c = cv(n, n), x = c.getContext('2d'), img = x.createImageData(n, n); let s = seed || 7;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < n * n; i++) { const v = (rnd() - 0.5) * vary; img.data[i * 4] = base[0] + v; img.data[i * 4 + 1] = base[1] + v; img.data[i * 4 + 2] = base[2] + v; img.data[i * 4 + 3] = 255; }
    x.putImageData(img, 0, 0); if (lines) lines(x, n); return c;
  }
  A.world = function (era, pal) {
    const id = era.id; let floor, wall, block, ceil, M;
    const frame = (x, n, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.strokeRect(w / 2, w / 2, n - w, n - w); };
    if (id === 1) {
      // glowing vector-screen tiles; every arcade round brings its own colours
      const P1 = pal || { floor: ['#060a2a', '#3b6bff'], wall: ['#1a0a04', '#ff8a3a'], block: ['#04200c', '#5cff5c'] };
      const vec = (bg, line) => { const c = cv(128, 128), x = c.getContext('2d'); R(x, bg, 0, 0, 128, 128); x.shadowColor = line; x.shadowBlur = 12; frame(x, 128, line, 5); x.shadowBlur = 0; x.globalAlpha = 0.3; x.strokeStyle = line; x.lineWidth = 2; x.strokeRect(36, 36, 56, 56); return tex(c, 1, 1); };
      floor = vec(P1.floor[0], P1.floor[1]); wall = vec(P1.wall[0], P1.wall[1]); block = vec(P1.block[0], P1.block[1]);
    } else if (id === 2) {
      const brick = (base, dark, light) => { const c = cv(128, 128), x = c.getContext('2d'); R(x, dark, 0, 0, 128, 128); for (let r = 0; r < 4; r++) for (let i = -1; i < 2; i++) { const bx = i * 64 + (r % 2) * 32 + 2, by = r * 32 + 2; R(x, base, bx, by, 60, 28); R(x, light, bx, by, 60, 5); R(x, light, bx, by, 5, 28); R(x, 'rgba(0,0,0,.28)', bx, by + 23, 60, 5); R(x, 'rgba(0,0,0,.2)', bx + 55, by, 5, 28); } return tex(c, 1, 1); };
      floor = brick('#d8641e', '#4a1a04', '#f79a52'); wall = brick('#2aa84a', '#0c4a1c', '#6fe08a');
      const c = cv(128, 128), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 128, 128); g.addColorStop(0, '#ffd45a'); g.addColorStop(1, '#e88a10'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); frame(x, 128, '#7a3a00', 8); R(x, 'rgba(255,255,255,.45)', 8, 8, 112, 8); for (const p of [[18, 18], [102, 18], [18, 102], [102, 102]]) E(x, '#7a3a00', p[0], p[1], 5, 5); P(x, '#fff3b0', [64, 34, 94, 64, 64, 94, 34, 64]); P(x, '#e88a10', [64, 48, 80, 64, 64, 80, 48, 64]); block = tex(c, 1, 1);
    } else if (id === 3) {
      const stone = (base, seed) => tex(noiseTex(128, base, 22, seed, (x, n) => { for (let r = 0; r < 4; r++) { x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(0, r * 32, n, 3); x.fillStyle = 'rgba(255,255,255,.14)'; x.fillRect(0, r * 32 + 3, n, 3); for (let i = 0; i < 2; i++) { const bx = i * 64 + (r % 2) * 32; x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(bx, r * 32, 3, 32); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(bx + 3, r * 32 + 3, 3, 29); } } }), 1, 1);
      floor = stone([78, 68, 100], 3); wall = stone([122, 106, 156], 5); block = stone([70, 128, 96], 9); ceil = stone([46, 40, 64], 11);
    } else if (id === 4) {
      const t4 = (base, seed, f) => tex(noiseTex(64, base, 24, seed, f), 1, 1);
      floor = t4([70, 86, 70], 3, (x, n) => { x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 2; x.strokeRect(0, 0, n, n); x.strokeRect(0, 0, n / 2, n / 2); x.strokeRect(n / 2, n / 2, n / 2, n / 2); });
      wall = t4([120, 110, 86], 5, (x, n) => { x.fillStyle = 'rgba(40,20,0,.5)'; x.fillRect(0, n - 14, n, 14); x.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 4; i++) x.fillRect(i * 16, 0, 2, n); });
      block = t4([150, 60, 50], 8, (x, n) => { frame(x, n, 'rgba(0,0,0,.6)', 4); x.fillStyle = 'rgba(255,220,120,.7)'; x.fillRect(24, 24, 16, 16); });
      ceil = t4([50, 56, 50], 12);
    } else if (id === 5) {
      const panel = (base, glow) => { const c = noiseTex(256, base, 10, 4), x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 256, 256); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(0,0,0,.25)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgba(0,0,0,.7)'; x.lineWidth = 6; x.strokeRect(3, 3, 250, 250); x.lineWidth = 2; x.strokeRect(20, 20, 216, 216); x.fillStyle = 'rgba(0,0,0,.6)'; for (const p of [[12, 12], [244, 12], [12, 244], [244, 244]]) { x.beginPath(); x.arc(p[0], p[1], 4, 0, 7); x.fill(); } if (glow) { x.fillStyle = glow; x.shadowColor = glow; x.shadowBlur = 14; x.fillRect(30, 118, 196, 10); x.shadowBlur = 0; } return tex(c, 1, 1); };
      floor = panel([58, 64, 76]); wall = panel([84, 92, 108], '#3bd0ff'); block = panel([120, 96, 50], '#ffb03b'); ceil = panel([40, 44, 54]);
    } else if (id === 6) {
      const g = noiseTex(128, [92, 190, 84], 18, 3), gx = g.getContext('2d'); for (let i = 0; i < 26; i++) { gx.fillStyle = i % 2 ? 'rgba(60,150,60,.5)' : 'rgba(160,230,110,.45)'; gx.beginPath(); gx.ellipse((i * 53) % 128, (i * 91) % 128, 10, 6, i, 0, 7); gx.fill(); } floor = tex(g, 1, 1);
      const w = cv(128, 128), wx = w.getContext('2d'); R(wx, '#b9783f', 0, 0, 128, 128); for (let i = 0; i < 4; i++) { R(wx, '#8a5326', 0, i * 32, 128, 4); R(wx, 'rgba(255,255,255,.12)', 0, i * 32 + 4, 128, 6); } for (let i = 0; i < 8; i++) R(wx, '#8a5326', (i * 37) % 128, Math.floor(i / 2) * 32, 3, 32); wall = tex(w, 1, 1);
      const c = cv(128, 128), x = c.getContext('2d'); R(x, '#e0a94a', 0, 0, 128, 128); frame(x, 128, '#8a5a1a', 14); x.strokeStyle = '#8a5a1a'; x.lineWidth = 12; x.beginPath(); x.moveTo(8, 8); x.lineTo(120, 120); x.moveTo(120, 8); x.lineTo(8, 120); x.stroke(); block = tex(c, 1, 1);
    } else {
      const grid = (col) => { const c = cv(128, 128), x = c.getContext('2d'); R(x, '#06000f', 0, 0, 128, 128); x.shadowColor = col; x.shadowBlur = 10; frame(x, 128, col, 4); x.shadowBlur = 0; x.globalAlpha = 0.35; x.strokeStyle = col; x.lineWidth = 1; x.strokeRect(32, 32, 64, 64); return tex(c, 1, 1); };
      const P7 = pal || { floor: '#3bd0ff', wall: '#ff3bd0', block: '#fff06a' };
      floor = grid(P7.floor); wall = grid(P7.wall); block = grid(P7.block);
    }
    const mk = (map) => {
      if (era.style === 'poly') return A.snap(new T.MeshLambertMaterial({ map: map }));
      if (era.style === 'hd') return new T.MeshStandardMaterial({ map: map, roughness: 0.55, metalness: 0.5 });
      if (era.style === 'toon' || era.style === 'pix') return new T.MeshLambertMaterial({ map: map });
      return new T.MeshBasicMaterial({ map: map });
    };
    M = { floor: mk(floor), wall: mk(wall), block: mk(block), ceil: ceil ? mk(ceil) : null };
    return M;
  };

  /* PlayStation-style wobble: snap every corner to a coarse grid */
  A.snap = function (m) { return m; };

  /* ---------- 3D enemies (1996 and later) ---------- */
  function matFor(style, col, o) {
    o = o || {};
    if (style === 'poly') return A.snap(new T.MeshLambertMaterial({ color: col, flatShading: true }));
    if (style === 'hd') return new T.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.4, metalness: 0.6 }, o.glow ? { emissive: col, emissiveIntensity: 1.6 } : {}));
    if (style === 'toon') return new T.MeshLambertMaterial(Object.assign({ color: col }, o.glow ? { emissive: col } : {}));
    return new T.MeshBasicMaterial({ color: col, wireframe: !o.solid });
  }
  A.mat = matFor;
  /* models built in Blender (models/*.glb). If one has not loaded, the simple code-built shape is used instead. */
  const GLB = {}, GLBFILE = { zombie: 'zombie', hound: 'hound', trooper: 'mech', rival: 'mech', brute: 'mech', drone: 'drone', reactor: 'reactor', glitch: 'glitch' }, gmats = {};
  A.loadModels = function () {
    if (!window.GLTFLoader) return; const L = new window.GLTFLoader();
    for (const f of ['mech', 'drone', 'zombie', 'hound', 'reactor', 'glitch']) L.load('models/' + f + '.glb?v=2', (g) => { GLB[f] = g.scene; }, undefined, () => { });
  };
  function glbMat(src, style, col) {
    const k = style + src.name + (col === undefined ? '' : col); if (gmats[k]) return gmats[k];
    const c = col === undefined ? src.color.getHex() : col, glow = src.emissive && src.emissive.getHex() > 0; let m;
    if (style === 'poly') m = A.snap(new T.MeshLambertMaterial({ color: c, flatShading: true, emissive: glow ? c : 0 }));
    else if (style === 'toon') m = new T.MeshLambertMaterial({ color: c, emissive: glow ? c : 0 });
    else { m = src.clone(); m.color.setHex(c); if (glow) { m.emissive.setHex(c); m.emissiveIntensity = 1.4; } }
    return (gmats[k] = m);
  }
  function fromGlb(name, style, tint) {
    const g = new T.Group(), o = GLB[GLBFILE[name]].clone(true), parts = {}; g.add(o);
    const cols = tint || (name === 'brute' ? [0x7a2a2a, 0, 0xffe14d] : null);
    o.traverse((c) => {
      if (['head', 'armL', 'armR', 'legL', 'legR', 'rotor', 'core', 'crown'].indexOf(c.name) >= 0) parts[c.name] = c;
      if (c.isMesh) { const n = c.material.name; c.material = glbMat(c.material, style, cols && n === 'armor' ? cols[0] : cols && n === 'accent' ? cols[2] : undefined); }
    });
    if (name === 'brute') g.scale.setScalar(1.3);
    if (name === 'zombie') parts.armL.rotation.x = parts.armR.rotation.x = -1.4;
    if (name === 'trooper' || name === 'rival') parts.armR.rotation.x = -1.5;
    if (name === 'glitch') {
      const fc = cv(256, 192), ft = new T.CanvasTexture(fc); ft.magFilter = T.NearestFilter;
      const face = new T.Mesh(new T.PlaneGeometry(3.0, 2.14), new T.MeshBasicMaterial({ map: ft })); face.position.set(0, 1.8, 1.02); g.add(face); parts.face = face; parts.faceCanvas = fc; parts.faceTex = ft;
    }
    g.userData.parts = parts; g.userData.mats = []; g.userData.baseScale = g.scale.x; return g;
  }
  A.mesh = function (name, style, tint) {
    if (GLBFILE[name] && GLB[GLBFILE[name]]) return fromGlb(name, style === 'neon' ? 'hd' : style, tint);
    const g = new T.Group(), parts = {}; let mats = [];
    const m = (c, o) => { const mm = matFor(style, c, o); mats.push(mm); return mm; };
    const add = (geo, mat, x, y, z, nm) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); g.add(o); if (nm) parts[nm] = o; return o; };
    const box = (w, h, d) => new T.BoxGeometry(w, h, d);
    const lo = style === 'poly';
    const limb = (w, h, mat, x, y, z, nm) => { const piv = new T.Group(); piv.position.set(x, y, z); const o = new T.Mesh(box(w, h, w), mat); o.position.y = -h / 2; piv.add(o); g.add(piv); parts[nm] = piv; };
    if (name === 'zombie') {
      const skin = m(0x7fae6b), shirt = m(0x5a4a7a), pants = m(0x3a3a4a);
      add(box(0.7, 0.8, 0.4), shirt, 0, 1.25, 0); add(box(0.5, 0.5, 0.5), skin, 0, 1.9, 0, 'head');
      add(box(0.12, 0.08, 0.05), m(0xff2b2b), -0.12, 1.95, 0.26); add(box(0.12, 0.08, 0.05), mats[mats.length - 1], 0.12, 1.95, 0.26);
      limb(0.2, 0.75, skin, -0.46, 1.6, 0, 'armL'); limb(0.2, 0.75, skin, 0.46, 1.6, 0, 'armR'); parts.armL.rotation.x = parts.armR.rotation.x = -1.4;
      limb(0.26, 0.85, pants, -0.2, 0.85, 0, 'legL'); limb(0.26, 0.85, pants, 0.2, 0.85, 0, 'legR');
    } else if (name === 'hound') {
      const fur = m(0x8a3b2a), dark = m(0x3a1a14);
      add(box(0.5, 0.5, 1.2), fur, 0, 0.7, 0); add(box(0.42, 0.42, 0.5), fur, 0, 0.95, 0.75, 'head'); add(box(0.24, 0.2, 0.3), dark, 0, 0.88, 1.1);
      add(new T.ConeGeometry(0.1, 0.25, 4), dark, -0.14, 1.25, 0.7); add(new T.ConeGeometry(0.1, 0.25, 4), dark, 0.14, 1.25, 0.7);
      limb(0.14, 0.5, dark, -0.2, 0.5, 0.45, 'armL'); limb(0.14, 0.5, dark, 0.2, 0.5, 0.45, 'armR'); limb(0.14, 0.5, dark, -0.2, 0.5, -0.45, 'legL'); limb(0.14, 0.5, dark, 0.2, 0.5, -0.45, 'legR');
    } else if (name === 'eye') {
      add(new T.OctahedronGeometry(0.6, lo ? 1 : 2), m(0xe8e0d0), 0, 0.6, 0, 'spin'); add(new T.SphereGeometry(0.28, 8, 6), m(0xff2b2b, { glow: 1 }), 0, 0.6, 0.45); add(new T.SphereGeometry(0.12, 6, 4), m(0x000000), 0, 0.6, 0.7);
    } else if (name === 'trooper' || name === 'rival' || name === 'brute') {
      const s = name === 'brute' ? 1.3 : 1, cols = tint || (name === 'trooper' ? [0x4a5a6a, 0x2a3038, 0xff8a2a] : name === 'brute' ? [0x7a2a2a, 0x2a1a1a, 0xffe14d] : [0xff5ab0, 0x3b2a7a, 0x5cf0ff]);
      const arm = m(cols[0]), under = m(cols[1]), vis = m(cols[2], { glow: 1, solid: 1 });
      const seg = style === 'toon' ? 10 : 14;
      add(new T.CylinderGeometry(0.34 * s, 0.26 * s, 0.75 * s, seg), arm, 0, 1.25 * s, 0); add(new T.SphereGeometry(0.27 * s, seg, 10), arm, 0, 1.82 * s, 0, 'head');
      add(box(0.36 * s, 0.11 * s, 0.1), vis, 0, 1.84 * s, 0.22 * s); add(box(0.4 * s, 0.5 * s, 0.2 * s), under, 0, 1.3 * s, -0.3 * s);
      limb(0.17 * s, 0.7 * s, under, -0.45 * s, 1.58 * s, 0, 'armL'); limb(0.17 * s, 0.7 * s, under, 0.45 * s, 1.58 * s, 0, 'armR');
      limb(0.21 * s, 0.85 * s, under, -0.17 * s, 0.86 * s, 0, 'legL'); limb(0.21 * s, 0.85 * s, under, 0.17 * s, 0.86 * s, 0, 'legR');
      if (name !== 'brute') { parts.armR.rotation.x = -1.5; const gun = new T.Mesh(box(0.12, 0.14, 0.7), m(0x1a1a22)); gun.position.set(0, -0.65, 0.2); parts.armR.add(gun); }
    } else if (name === 'drone') {
      add(new T.SphereGeometry(0.32, 12, 8), m(0x59606e), 0, 0.4, 0); add(new T.TorusGeometry(0.5, 0.06, 6, 16), m(0x2a2f38), 0, 0.4, 0, 'spin').rotation.x = Math.PI / 2; add(new T.SphereGeometry(0.12, 8, 6), m(0xff3b3b, { glow: 1, solid: 1 }), 0, 0.4, 0.3);
    } else if (name === 'reactor') {
      add(new T.CylinderGeometry(1.0, 1.1, 0.5, 16), m(0x3a4250), 0, 0.25, 0); add(new T.CylinderGeometry(1.0, 1.0, 0.4, 16), mats[0], 0, 2.7, 0);
      add(new T.SphereGeometry(0.75, 16, 12), m(0x3bffd0, { glow: 1 }), 0, 1.5, 0, 'core'); for (let i = 0; i < 4; i++) add(box(0.12, 2.2, 0.12), mats[0], Math.cos(i * 1.57) * 0.95, 1.5, Math.sin(i * 1.57) * 0.95);
    } else if (name === 'cube') {
      const c = [0xff3b5c, 0x3b8bff][Math.floor(Math.random() * 2)];
      add(box(0.9, 0.9, 0.9), m(c, { solid: 1 }), 0, 0.5, 0, 'spin'); const e = new T.LineSegments(new T.EdgesGeometry(box(0.96, 0.96, 0.96)), new T.LineBasicMaterial({ color: 0xffffff })); e.position.y = 0.5; g.add(e); parts.edge = e;
      add(new T.ConeGeometry(0.2, 0.36, 3), m(0xffffff, { solid: 1 }), 0, 0.5, 0.47).rotation.x = Math.PI / 2;
    } else if (name === 'firewall') {
      add(new T.IcosahedronGeometry(0.75, 1), m(0x3bffb0), 0, 0.7, 0, 'spin'); add(new T.IcosahedronGeometry(0.36, 0), m(0xffffff, { solid: 1 }), 0, 0.7, 0);
    } else if (name === 'glitch') {
      // a giant angry television wearing a crown of lightning
      add(box(3.4, 2.6, 2.0), m(0x2a2030, { solid: 1 }), 0, 1.8, 0);
      const fc = cv(256, 192), ft = new T.CanvasTexture(fc); ft.magFilter = T.NearestFilter;
      const face = new T.Mesh(new T.PlaneGeometry(2.9, 2.1), new T.MeshBasicMaterial({ map: ft })); face.position.set(0, 1.8, 1.01); g.add(face); parts.face = face; parts.faceCanvas = fc; parts.faceTex = ft;
      const e = new T.LineSegments(new T.EdgesGeometry(box(3.5, 2.7, 2.1)), new T.LineBasicMaterial({ color: 0xffe14d })); e.position.y = 1.8; g.add(e);
      for (let i = -2; i <= 2; i++) add(new T.ConeGeometry(0.25, 0.9 - Math.abs(i) * 0.15, 4), m(0xffe14d, { solid: 1 }), i * 0.6, 3.5, 0);
      limb(0.4, 1.6, m(0xffe14d, { solid: 1 }), -2.1, 2.4, 0, 'armL'); limb(0.4, 1.6, mats[mats.length - 1], 2.1, 2.4, 0, 'armR');
    }
    g.userData.parts = parts; g.userData.mats = mats; return g;
  };

  /* the Glitch King's face is redrawn at the pixel size of whichever era he is copying */
  A.glitchFace = function (parts, eraN, t, hurt) {
    const c = parts.faceCanvas, x = c.getContext('2d'), n = [12, 16, 32, 64, 128, 256, 256][eraN - 1], s = cv(n, Math.round(n * 0.75)), y = s.getContext('2d');
    y.scale(n / 64, n / 64);
    const bg = ['#101058', '#5c94fc', '#3a2a6a', '#243a2e', '#10202c', '#7a3bff', '#120024'][eraN - 1];
    R(y, hurt ? '#fff' : bg, 0, 0, 64, 48);
    for (let i = 0; i < 6; i++) R(y, 'rgba(255,255,255,.12)', 0, ((t * 20 + i * 9) % 48), 64, 1.5);
    const ec = ['#fff', '#fff', '#ffe14d', '#ff3b3b', '#3bd0ff', '#fff06a', '#ff3bd0'][eraN - 1];
    P(y, ec, [8, 12, 26, 20, 26, 26, 8, 22]); P(y, ec, [56, 12, 38, 20, 38, 26, 56, 22]);
    const mo = 4 + Math.abs(Math.sin(t * 6)) * 6; R(y, ec, 16, 32, 32, mo); y.fillStyle = bg; for (let i = 0; i < 5; i++) P(y, bg, [16 + i * 6.4, 32, 22.4 + i * 6.4, 32, 19.2 + i * 6.4, 32 + mo * 0.6]);
    x.imageSmoothingEnabled = false; x.drawImage(s, 0, 0, c.width, c.height); parts.faceTex.needsUpdate = true;
  };

  /* ---------- the guns you see at the bottom of the screen ---------- */
  const WDRAW = [
    function (x, fire) { const g = x.createLinearGradient(60, 0, 116, 0); g.addColorStop(0, '#7d8794'); g.addColorStop(0.5, '#dfe5ee'); g.addColorStop(1, '#6a7380'); x.fillStyle = g; x.beginPath(); x.moveTo(68, 120); x.lineTo(62, 62); x.lineTo(74, 34); x.lineTo(102, 34); x.lineTo(114, 62); x.lineTo(110, 120); x.closePath(); x.fill(); R(x, '#3a424e', 78, 18, 20, 18); R(x, '#aab4c2', 76, 16, 24, 5); R(x, '#3a424e', 64, 96, 48, 6); x.shadowColor = '#3be8ff'; x.shadowBlur = 12; R(x, '#5cf0ff', 79, 54, 18, 30); x.shadowBlur = 0; R(x, '#eaffff', 83, 58, 4, 22); R(x, '#eaffff', 90, 58, 3, 22); if (fire) { x.shadowColor = '#fff'; x.shadowBlur = 14; E(x, '#fff', 88, 10, 14, 11); x.shadowBlur = 0; } },
    function (x, fire) { P(x, '#c81e12', [64, 120, 60, 72, 72, 40, 108, 40, 118, 72, 114, 120]); P(x, '#8f120a', [64, 120, 60, 72, 72, 40, 80, 40, 76, 120]); P(x, '#ff5a2a', [100, 40, 108, 40, 118, 72, 114, 120, 104, 120]); R(x, '#ff9a1a', 61, 100, 55, 7); for (const y of [64, 86]) P(x, '#ffd43b', [90, y - 9, 98, y, 90, y + 9, 82, y]); E(x, '#ffd43b', 90, 40, 21, 9); E(x, '#ffef9a', 90, 38, 17, 6); E(x, '#4a0e00', 90, 40, 13, 5); if (fire) { E(x, '#ff5a1a', 90, 20, 22, 20); E(x, '#ffb01a', 90, 22, 15, 14); E(x, '#fff3a8', 90, 24, 7, 7); } },
    function (x, fire) { x.save(); x.translate(104, 112); x.rotate(fire ? -1.25 : -0.5); R(x, '#3a2a4a', -5, -8, 10, 30); E(x, '#ffd43b', 0, 24, 7, 6); P(x, '#e6a81a', [-24, -8, -18, -18, 18, -18, 24, -8, 12, -6, -12, -6]); P(x, '#ffd43b', [-22, -9, -17, -16, 17, -16, 22, -9]); x.shadowColor = '#5cf0ff'; x.shadowBlur = 10; P(x, '#eef4ff', [-9, -16, 9, -16, 7, -94, 0, -108, -7, -94]); x.shadowBlur = 6; P(x, '#5cd0ff', [-3, -18, 3, -18, 2.5, -92, 0, -100, -2.5, -92]); x.shadowBlur = 0; P(x, '#3b8bff', [0, -19, 6, -12, 0, -5, -6, -12]); P(x, '#bfe6ff', [0, -17, 3, -12, 0, -9]); x.restore(); },
    function (x, fire) { P(x, '#6a4a2a', [96, 120, 92, 84, 124, 78, 140, 120]); P(x, '#8a8f9a', [70, 40, 96, 40, 104, 92, 66, 96]); P(x, '#5d626e', [70, 40, 83, 40, 86, 94, 66, 96]); P(x, '#3a3d46', [72, 30, 82, 30, 83, 42, 71, 42]); P(x, '#3a3d46', [85, 30, 95, 30, 96, 42, 84, 42]); P(x, '#a8733f', [60, 96, 108, 90, 112, 120, 56, 120]); if (fire) { P(x, '#ffe14d', [60, 30, 84, -6, 108, 30, 96, 18, 84, 26, 72, 18]); } },
    function (x, fire) { const g = x.createLinearGradient(58, 0, 118, 0); g.addColorStop(0, '#232b3a'); g.addColorStop(0.45, '#5d6b82'); g.addColorStop(1, '#1a202c'); x.fillStyle = g; x.beginPath(); x.moveTo(70, 30); x.lineTo(104, 30); x.lineTo(118, 120); x.lineTo(56, 120); x.closePath(); x.fill(); P(x, '#2e3848', [74, 30, 100, 30, 104, 58, 70, 58]); R(x, '#11151d', 78, 14, 18, 18); R(x, '#3d485c', 76, 12, 22, 5); x.shadowColor = '#3be8ff'; x.shadowBlur = 12; R(x, '#5cf0ff', 82, 62, 10, 40); P(x, '#5cf0ff', [64, 84, 70, 84, 68, 112, 61, 112]); P(x, '#5cf0ff', [104, 84, 110, 84, 113, 112, 106, 112]); R(x, '#5cf0ff', 84, 20, 6, 6); x.shadowBlur = 0; R(x, '#eaffff', 85, 66, 4, 32); for (let i = 0; i < 3; i++) R(x, '#11151d', 96, 64 + i * 9, 10, 4); if (fire) { x.shadowColor = '#3be8ff'; x.shadowBlur = 16; E(x, '#5cf0ff', 87, 8, 16, 12); E(x, '#fff', 87, 9, 7, 6); x.shadowBlur = 0; } },
    function (x, fire) { x.lineJoin = 'round'; x.strokeStyle = '#1a1030'; x.lineWidth = 5; const sh = (c, pts) => { P(x, c, pts); x.stroke(); }; sh('#ffd43b', [64, 30, 112, 30, 122, 120, 56, 120]); sh('#ff5ab0', [58, 16, 118, 16, 114, 34, 62, 34]); sh('#5cf0ff', [70, 60, 106, 60, 108, 82, 68, 82]); E(x, '#1a1030', 88, 22, 16, 7); if (fire) { E(x, '#fff', 88, 10, 26, 16); E(x, '#ffd43b', 88, 8, 16, 10); } },
    function (x, fire) { x.lineWidth = 3; x.lineCap = 'round'; x.shadowBlur = 14; for (const sd of [-1, 1]) { const cx = 88 + sd * 52, col = sd < 0 ? '#3bd0ff' : '#ff4df0'; x.strokeStyle = col; x.shadowColor = col; x.fillStyle = 'rgba(10,0,30,.75)'; x.beginPath(); x.moveTo(cx - 16, 120); x.lineTo(cx - 14, 72); x.lineTo(cx + 14, 72); x.lineTo(cx + 16, 120); x.fill(); x.stroke(); for (let i = -1.5; i <= 1.5; i++) { x.beginPath(); x.moveTo(cx + i * 7, 72); x.lineTo(cx + i * 8 - sd * 3, fire ? 40 : 50); x.stroke(); } x.beginPath(); x.moveTo(cx - sd * 14, 80); x.lineTo(cx - sd * 26, 66); x.stroke(); if (fire) { E(x, '#fff', cx - sd * 3, 36, 9, 9); } } x.shadowBlur = 0; }
  ];
  const WRES = [352, 352, 352, 352, 352, 352, 352];
  A.weaponImg = function (id) {
    const k = 'w' + id; if (cache[k]) return cache[k];
    const n = WRES[id - 1], out = [0, 1].map(f => { const c = cv(n, Math.round(n * 120 / 176)), x = c.getContext('2d'); x.scale(n / 176, n / 176); WDRAW[id - 1](x, f); if (n <= 100) { const d = x.getImageData(0, 0, c.width, c.height); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] < 128 ? 0 : 255; x.putImageData(d, 0, 0); } return c; });
    return (cache[k] = { idle: out[0], fire: out[1], smooth: n > 100 });
  };

  /* small icon for menus and the weapon bar */
  A.weaponIcon = function (id) { const c = cv(88, 60), x = c.getContext('2d'), w = A.weaponImg(id); x.imageSmoothingEnabled = w.smooth; x.drawImage(w.idle, 0, 0, 88, 60); return c; };
  /* ---------- blocks you can break, mine or build ---------- */
  const bmat = {};
  A.blockMat = function (kind, col) {
    const k = kind + (col || ''); if (bmat[k]) return bmat[k];
    const c = cv(64, 64), x = c.getContext('2d'); let alpha = false;
    const bevel = (base) => { R(x, base, 0, 0, 64, 64); R(x, 'rgba(255,255,255,.4)', 0, 0, 64, 6); R(x, 'rgba(255,255,255,.25)', 0, 0, 6, 64); R(x, 'rgba(0,0,0,.35)', 0, 58, 64, 6); R(x, 'rgba(0,0,0,.25)', 58, 0, 6, 64); };
    const speck = (cols, n, sz, seed) => { let s = seed; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; const px = s % 58; s = (s * 16807) % 2147483647; R(x, cols[i % cols.length], px, s % 58, sz, sz); } };
    if (kind === 'brick') bevel(hex(col || 0xff5a5a));
    else if (kind === 'crack') { bevel('#9a7a5a'); speck(['#8a6a4a', '#aa8a6a'], 40, 6, 5); x.strokeStyle = '#2a1a0a'; x.lineWidth = 3; x.beginPath(); x.moveTo(30, 0); x.lineTo(24, 18); x.lineTo(38, 30); x.lineTo(28, 46); x.lineTo(36, 64); x.moveTo(38, 30); x.lineTo(54, 36); x.moveTo(24, 18); x.lineTo(8, 24); x.stroke(); }
    else if (kind === 'bonus') { bevel('#ffc21a'); P(x, '#fff6c0', [32, 12, 52, 32, 32, 52, 12, 32]); P(x, '#e88a10', [32, 22, 42, 32, 32, 42, 22, 32]); }
    else if (kind === 'cage') { alpha = true; x.clearRect(0, 0, 64, 64); for (let i = 0; i < 5; i++) { R(x, '#dfe6f2', 2 + i * 14, 0, 5, 64); R(x, '#8a93a6', 5 + i * 14, 0, 2, 64); } R(x, '#aab3c6', 0, 0, 64, 6); R(x, '#aab3c6', 0, 58, 64, 6); }
    else if (kind === 'gate') { bevel('#2a2f3a'); for (let i = -1; i < 5; i++) P(x, '#ffb03b', [i * 20, 64, i * 20 + 10, 64, i * 20 + 34, 40, i * 20 + 24, 40]); R(x, '#ff3b3b', 20, 12, 24, 12); }
    else if (kind === 'wood') { R(x, '#7a4a22', 0, 0, 64, 64); for (let i = 0; i < 8; i++) R(x, i % 2 ? '#5d3716' : '#8f5a2c', i * 8, 0, 4, 64); R(x, 'rgba(0,0,0,.25)', 0, 30, 64, 3); }
    else if (kind === 'leaf') { R(x, '#2e9d4a', 0, 0, 64, 64); speck(['#3fbf5a', '#1f7a36', '#58d06e'], 60, 8, 9); }
    else if (kind === 'stone') { bevel('#8a909c'); speck(['#747a86', '#a2a8b4', '#666c78'], 30, 9, 3); }
    else if (kind === 'ore') { bevel('#7a808c'); speck(['#666c78', '#9aa0ac'], 20, 9, 3); speck(['#5cf0ff', '#ffd43b', '#fff'], 14, 7, 21); }
    else if (kind === 'plank') { R(x, '#c89a5a', 0, 0, 64, 64); for (let i = 0; i < 4; i++) { R(x, '#8a5f2a', 0, i * 16, 64, 2); R(x, '#8a5f2a', (i * 23) % 60, i * 16, 2, 16); } }
    else bevel(hex(col || 0x888888));
    const t = tex(c, 1, 0), m = kind === 'brick' ? new T.MeshBasicMaterial({ map: t }) : new T.MeshLambertMaterial({ map: t, transparent: alpha, alphaTest: alpha ? 0.4 : 0, side: alpha ? T.DoubleSide : T.FrontSide });
    return (bmat[k] = m);
  };
  /* a soft top-to-bottom sky */
  A.sky = function (top, bottom) { const c = cv(4, 256), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, top); g.addColorStop(0.62, bottom); g.addColorStop(1, bottom); x.fillStyle = g; x.fillRect(0, 0, 4, 256); return tex(c, 1); };
  /* a little sign with text on it, for things you can use */
  A.label = function (text, col) { const c = cv(256, 64), x = c.getContext('2d'); x.fillStyle = 'rgba(8,4,24,.8)'; x.fillRect(0, 0, 256, 64); x.strokeStyle = col || '#fff06a'; x.lineWidth = 4; x.strokeRect(2, 2, 252, 60); x.fillStyle = col || '#fff06a'; x.font = 'bold 30px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 34); const sp = new T.Sprite(new T.SpriteMaterial({ map: tex(c, 1) })); sp.scale.set(2.4, 0.6, 1); return sp; };
  A.cv = cv; A.tex = tex; A.hex = hex; A.pixelate = pixelate; A.DRAW = DRAW;
})();
