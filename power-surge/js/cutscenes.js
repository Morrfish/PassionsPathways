/* POWER SURGE: the story scenes. Each scene is drawn in code. Scenes set inside the TV are drawn at the
   pixel size of their era, so Dex and Pip get sharper as the consoles get newer. */
(function () {
  'use strict';
  const PS = window.PS = window.PS || {};
  const CS = PS.cut = {};
  const W = 320, H = 180;
  const R = (x, c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  const E = (x, c, cx, cy, rx, ry) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); };
  const P = (x, c, pts) => { x.fillStyle = c; x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.closePath(); x.fill(); };
  const RES = [0, 40, 80, 128, 200, 480, 640, 640];   // scene width in pixels for each era (0 = the real world)

  /* ---- the cast ---- */
  function dex(x, cx, by, s, o) {      // by = feet y, s = scale, o: {back, sit, scared, arms}
    o = o || {}; x.save(); x.translate(cx, by); x.scale(s, s);
    if (o.sit) { R(x, '#2b3a8f', -9, -6, 22, 6); } else { R(x, '#2b3a8f', -7, -16, 6, 16); R(x, '#2b3a8f', 1, -16, 6, 16); R(x, '#fff', -8, -2, 7, 3); R(x, '#fff', 1, -2, 7, 3); }
    const ty = o.sit ? -24 : -34;
    R(x, '#e63946', -8, ty, 16, 19); R(x, '#fff', -8, ty + 8, 16, 3);
    if (o.arms === 'up') { R(x, '#e63946', -13, ty - 10, 5, 14); R(x, '#e63946', 8, ty - 10, 5, 14); } else if (o.arms === 'pad') { R(x, '#e63946', -12, ty + 4, 5, 9); R(x, '#e63946', 7, ty + 4, 5, 9); R(x, '#222', -7, ty + 11, 14, 5); } else { R(x, '#e63946', -12, ty + 2, 4, 13); R(x, '#e63946', 8, ty + 2, 4, 13); }
    E(x, '#f1c27d', 0, ty - 8, 8, 8);
    P(x, '#5a3a1a', [-9, ty - 9, -6, ty - 18, 4, ty - 19, 9, ty - 12, 9, ty - 8, 4, ty - 12, -4, ty - 12]);
    if (o.back) { E(x, '#5a3a1a', 0, ty - 9, 8, 8); } else { R(x, '#222', -4, ty - 8, 2, o.scared ? 3 : 2); R(x, '#222', 2, ty - 8, 2, o.scared ? 3 : 2); if (o.scared) E(x, '#222', 0, ty - 3, 2, 2.4); else R(x, '#a33', -2, ty - 4, 4, 1.2); }
    x.restore();
  }
  function pip(x, cx, cy, t, era) {     // Pip: one pixel in 1977, a glowing friend by 20XX
    const b = Math.sin(t * 4) * 2, s = 3 + era * 0.9; cy += b;
    if (era >= 5) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, s * 3); g.addColorStop(0, 'rgba(255,240,106,.8)'); g.addColorStop(1, 'rgba(255,240,106,0)'); x.fillStyle = g; x.fillRect(cx - s * 3, cy - s * 3, s * 6, s * 6); }
    R(x, '#fff06a', cx - s, cy - s, s * 2, s * 2);
    if (era >= 2) { R(x, '#222', cx - s * 0.6, cy - s * 0.4, s * 0.4, s * 0.5); R(x, '#222', cx + s * 0.2, cy - s * 0.4, s * 0.4, s * 0.5); }
    if (era >= 3) R(x, '#222', cx - s * 0.4, cy + s * 0.4, s * 0.8, s * 0.2);
    if (era >= 4) { R(x, '#fff06a', cx - s * 1.6, cy - s * 0.2, s * 0.6, s * 0.4); R(x, '#fff06a', cx + s, cy - s * 0.2, s * 0.6, s * 0.4); }
  }
  function consoles(x, y) {            // every console ever, in one tangle (all made-up machines)
    R(x, '#6b4423', 64, y - 9, 34, 9); R(x, '#222', 64, y - 12, 34, 4); for (let i = 0; i < 5; i++) R(x, '#bbb', 68 + i * 6, y - 11, 3, 2);
    R(x, '#c9c9c9', 102, y - 8, 30, 8); R(x, '#444', 102, y - 5, 30, 2); R(x, '#b22', 106, y - 3, 3, 2);
    R(x, '#1a1a1a', 136, y - 7, 34, 7); R(x, '#333', 144, y - 10, 18, 4);
    R(x, '#888', 174, y - 8, 28, 8); E(x, '#666', 188, y - 8, 9, 2.5);
    R(x, '#3a3a4a', 206, y - 10, 24, 10); P(x, '#333', [206, y - 10, 212, y - 14, 224, y - 14, 230, y - 10]);
    R(x, '#111', 234, y - 22, 9, 22); R(x, '#1e7', 236, y - 20, 1.5, 4);
    R(x, '#eee', 246, y - 20, 8, 20); R(x, '#39f', 248, y - 12, 1.5, 6);
    E(x, '#ddd', 264, y - 4, 8, 4); R(x, '#222', 258, y - 6, 12, 3);
    x.strokeStyle = '#111'; x.lineWidth = 1;
    for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(70 + i * 23, y - 2); x.bezierCurveTo(90 + i * 14, y + 14, 150, y + 4 + (i % 3) * 5, 160, y - 30); x.stroke(); }
    R(x, '#ddd', 150, y + 8, 22, 5); for (let i = 0; i < 5; i++) R(x, '#222', 152 + i * 4, y + 9.5, 2, 2);
  }
  function tv(x, t, glow, screen) {
    R(x, '#3b2a20', 118, 30, 84, 62); R(x, '#1a1210', 122, 34, 62, 50); R(x, '#555', 188, 40, 10, 4); R(x, '#555', 188, 48, 10, 4); E(x, '#888', 193, 64, 4, 4);
    x.save(); x.beginPath(); x.rect(124, 36, 58, 46); x.clip(); if (screen) screen(x, t); else { R(x, '#103', 124, 36, 58, 46); R(x, '#5cff5c', 140 + Math.sin(t * 3) * 10, 50, 6, 6); R(x, '#fff', 150, 70, 8, 3); } x.restore();
    if (glow) { const g = x.createRadialGradient(153, 59, 5, 153, 59, 120 * glow); g.addColorStop(0, 'rgba(255,255,255,' + Math.min(1, glow) + ')'); g.addColorStop(0.3, 'rgba(120,200,255,' + Math.min(0.8, glow * 0.6) + ')'); g.addColorStop(1, 'rgba(120,200,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  }
  function room(x, t, o) {
    o = o || {};
    R(x, o.dark ? '#141a30' : '#27305a', 0, 0, W, 120); R(x, o.dark ? '#1c1410' : '#3a2a20', 0, 120, W, 60);
    R(x, '#0a0e1c', 20, 20, 60, 50); R(x, o.flash ? '#fff' : '#1a2a50', 24, 24, 52, 42); R(x, '#0a0e1c', 49, 24, 2, 42); R(x, '#0a0e1c', 24, 44, 52, 2);
    if (!o.flash) for (let i = 0; i < 14; i++) R(x, 'rgba(180,200,255,.6)', 26 + (i * 37 + t * 60) % 48, 26 + (i * 23 + t * 140) % 38, 1, 4);
    R(x, '#8a3b5c', 236, 28, 44, 56); R(x, '#ffd43b', 244, 36, 28, 18); R(x, '#fff', 244, 60, 28, 3); R(x, '#fff', 244, 66, 20, 3);
    R(x, '#4a3020', 104, 92, 112, 6); R(x, '#3a2418', 108, 98, 6, 22); R(x, '#3a2418', 206, 98, 6, 22);
    tv(x, t, o.glow, o.screen); consoles(x, 124);
    if (o.flash) R(x, 'rgba(255,255,255,.75)', 0, 0, W, H);
  }
  function lightning(x, x0, y0, x1, y1, seed) {
    x.strokeStyle = '#fff'; x.lineWidth = 3; x.shadowColor = '#9cf'; x.shadowBlur = 12; x.beginPath(); x.moveTo(x0, y0);
    for (let i = 1; i <= 8; i++) { const k = i / 8; x.lineTo(x0 + (x1 - x0) * k + Math.sin(seed * 9 + i * 7.3) * 10 * (1 - k), y0 + (y1 - y0) * k); } x.stroke(); x.shadowBlur = 0;
  }
  function house(x, t, flash) {
    R(x, flash ? '#9fb4e8' : '#0a0e22', 0, 0, W, H); for (let i = 0; i < 5; i++) E(x, flash ? '#dfe8ff' : '#1a2140', 40 + i * 70, 22 + (i % 2) * 10, 50, 16);
    R(x, '#0c1a12', 0, 140, W, 40); R(x, '#1c2238', 110, 80, 110, 62); P(x, '#2a1a1a', [100, 82, 165, 40, 230, 82]);
    R(x, '#ffd43b', 172, 92, 30, 22); R(x, flash ? '#fff' : '#7ad', 176, 96, 22, 14); R(x, '#2a1a1a', 128, 110, 20, 32); R(x, '#333', 200, 36, 3, 20); R(x, '#333', 194, 38, 15, 2);
    for (let i = 0; i < 60; i++) R(x, 'rgba(170,190,255,.55)', (i * 53 + t * 90) % W, (i * 31 + t * 260) % H, 1, 6);
    if (flash) lightning(x, 150, 0, 201, 36, Math.floor(t * 12));
  }
  /* inside the TV: a simple backdrop for each era */
  function inside(x, t, era) {
    const sky = ['#000', '#000', '#5c94fc', '#1a1030', '#243a2e', '#0a1018', '#7ec8ff', '#08001a'][era];
    R(x, sky, 0, 0, W, H);
    if (era === 1) { R(x, '#101058', 0, 130, W, 50); for (let i = 0; i < 6; i++) R(x, '#5cff5c', 30 + i * 46 + Math.sin(t * 2) * 10, 30 + (i % 2) * 22, 16, 10); R(x, '#c8581a', 0, 126, W, 4); }
    else if (era === 2) { for (let i = 0; i < 3; i++) { E(x, '#fff', 50 + i * 110, 30 + i * 8, 22, 9); } E(x, '#1f9d3a', 70, 150, 60, 44); E(x, '#1f9d3a', 250, 156, 70, 40); for (let i = 0; i < 20; i++) { R(x, '#c8581a', i * 16, 140, 15, 15); R(x, '#c8581a', i * 16 - 8, 156, 15, 15); } R(x, '#f0a020', 200, 80, 16, 16); R(x, '#f0a020', 216, 80, 16, 16); }
    else if (era === 3) { for (let i = 0; i < 5; i++) { R(x, '#3a2a6a', i * 70, 20, 50, 120); R(x, '#2a1c50', i * 70 + 50, 20, 20, 120); } R(x, '#463a5a', 0, 136, W, 44); for (const tx of [60, 250]) { R(x, '#5a3a1a', tx, 70, 4, 26); P(x, '#ff7a1a', [tx - 5, 72, tx + 9, 72, tx + 2 + Math.sin(t * 9) * 2, 52]); } }
    else if (era === 4) { P(x, '#46564a', [0, 180, 0, 130, 110, 100, 210, 100, 320, 130, 320, 180]); P(x, '#786e56', [0, 0, 110, 40, 110, 100, 0, 130]); P(x, '#6a6048', [320, 0, 210, 40, 210, 100, 320, 130]); R(x, '#243a2e', 110, 40, 100, 60); P(x, '#ffd43b', [160, 56, 166, 70, 180, 70, 169, 79, 173, 93, 160, 85, 147, 93, 151, 79, 140, 70, 154, 70]); }
    else if (era === 5) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#182432'); g.addColorStop(1, '#05070c'); x.fillStyle = g; x.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { R(x, '#2a3442', i * 60 - 10, 20, 40, 120); R(x, '#3bd0ff', i * 60 - 4, 70, 28, 3); } R(x, '#1a222c', 0, 138, W, 42); E(x, 'rgba(59,255,208,.5)', 160, 80, 30 + Math.sin(t * 3) * 3, 30); E(x, '#3bffd0', 160, 80, 16, 16); }
    else if (era === 6) { E(x, '#fff7c0', 260, 34, 18, 18); for (let i = 0; i < 3; i++) E(x, '#fff', 40 + i * 100 + t * 3, 30 + i * 9, 30, 9); R(x, '#5cbe54', 0, 128, W, 52); for (const tx of [40, 110, 280]) { R(x, '#7a4a1a', tx - 3, 100, 6, 30); P(x, '#2e9d4a', [tx - 22, 106, tx + 22, 106, tx, 60]); } R(x, '#b9783f', 180, 96, 50, 34); P(x, '#8a3b2a', [174, 98, 205, 76, 236, 98]); x.strokeStyle = 'rgba(160,60,255,.6)'; x.lineWidth = 6; x.beginPath(); x.arc(160, 300, 230, 0, 7); x.stroke(); }
    else { x.strokeStyle = '#3bd0ff'; x.lineWidth = 1; for (let i = -10; i <= 10; i++) { x.beginPath(); x.moveTo(160 + i * 12, 100); x.lineTo(160 + i * 70, 180); x.stroke(); } for (let i = 0; i < 7; i++) { const yy = 100 + Math.pow((i + (t * 0.5) % 1) / 7, 2) * 80; x.beginPath(); x.moveTo(0, yy); x.lineTo(W, yy); x.stroke(); } for (let i = 0; i < 40; i++) R(x, '#fff', (i * 71) % W, (i * 37) % 96, 1, 1); E(x, '#ff3bd0', 160, 100, 44, 44); R(x, '#08001a', 0, 100, W, 3); for (let i = 0; i < 5; i++) R(x, '#08001a', 110, 70 + i * 7, 100, 2); }
  }
  function glitchKing(x, t, cx, cy, s) {
    x.save(); x.translate(cx, cy); x.scale(s, s);
    for (let i = -2; i <= 2; i++) P(x, '#ffe14d', [i * 9 - 4, -22, i * 9 + 4, -22, i * 9, -36 + Math.abs(i) * 4]);
    R(x, '#2a2030', -30, -22, 60, 46); R(x, '#120024', -25, -17, 50, 36);
    for (let i = 0; i < 5; i++) R(x, 'rgba(255,60,208,.25)', -25, -17 + ((t * 30 + i * 8) % 36), 50, 1.5);
    P(x, '#ff3bd0', [-20, -10, -5, -3, -5, 2, -20, -2]); P(x, '#ff3bd0', [20, -10, 5, -3, 5, 2, 20, -2]);
    const m = 3 + Math.abs(Math.sin(t * 6)) * 5; R(x, '#ff3bd0', -14, 8, 28, m);
    x.restore();
    lightning(x, cx - 30 * s, cy, cx - 60 * s, cy + 30 * s, Math.floor(t * 10)); lightning(x, cx + 30 * s, cy, cx + 60 * s, cy + 30 * s, Math.floor(t * 10) + 5);
  }

  /* painted pictures (img/ folder) that some scenes use */
  const PICS = {};
  /* zoom: how much it creeps in over 6 seconds. z0: starting zoom. fx, fy: the spot (0-1) the zoom holds on. */
  function pic(x, name, t, zoom, z0, fx, fy) {
    let im = PICS[name]; if (!im) { im = PICS[name] = new Image(); im.src = 'img/' + name + '.jpg?v=1'; }
    if (!im.complete || !im.naturalWidth) { R(x, '#000', 0, 0, W, H); return false; }
    const z = (z0 || 1) + (zoom || 0) * Math.min(1, t / 6), w = W * z, h = H * z; x.drawImage(im, -(w - W) * (fx === undefined ? 0.5 : fx), -(h - H) * (fy === undefined ? 0.5 : fy), w, h); return true;
  }
  const flash = (x, a) => { if (a > 0) R(x, 'rgba(255,255,255,' + Math.min(1, a) + ')', 0, 0, W, H); };
  CS.preload = function () { const no = { fillRect() { }, drawImage() { } }; for (const n of ['intro-house', 'intro-playing', 'intro-strike', 'intro-pulled', 'intro-pip', 'intro-king', 'intro-portals']) pic(no, n, 0); };

  /* ---- the script ---- */
  const S = CS.SCRIPTS = {
    intro: [
      { d: (x, t) => { if (!pic(x, 'intro-house', t, 0.1, 1, 0.6, 0.3)) house(x, t, false); flash(x, (t % 3.1) > 2.95 ? 0.6 : 0); }, sfx: 'thunder', text: 'It was the stormiest night of the whole summer.' },
      { d: (x, t) => { if (!pic(x, 'intro-playing', t, 0.25, 1.15, 0.42, 0.1)) room(x, t); }, text: 'Dex did not care. Dex had EVERY game console ever made, and all of them were plugged into one TV.' },
      { d: (x, t) => { if (!pic(x, 'intro-playing', t, 0.3, 1.3, 0.85, 0.95)) room(x, t); R(x, 'rgba(255,90,0,' + (0.1 + Math.sin(t * 10) * 0.08) + ')', 0, 0, W, H); }, text: 'One power strip. Nine consoles. "That thing is going to catch fire," Mom always said. Mom was almost right.' },
      { d: (x, t) => { if (!pic(x, 'intro-strike', t, 0.12, 1, 0.7, 0.3)) room(x, t, { glow: 1.2, dark: 1 }); flash(x, t < 0.4 ? 1 - t * 2.5 : (t > 1.2 && t < 1.4) ? 0.7 : 0); }, sfx: 'zap', text: 'KRA-KOOOM! Lightning hit the antenna, ran down the wire and jumped into all nine consoles at once.' },
      { d: (x, t) => { if (!pic(x, 'intro-pulled', t, 0.15, 1, 0.65, 0.2)) room(x, t, { glow: 1.5, dark: 1 }); flash(x, 1 - t * 4); }, sfx: 'portal', text: 'The screen went white. Then it PULLED. Dex, his socks and his snack were sucked right into the TV!' },
      { d: (x, t) => { if (!pic(x, 'intro-pip', t, 0.25, 1, 0.5, 0.52)) { R(x, '#000', 0, 0, W, H); pip(x, 160, 90, t, 1); } R(x, 'rgba(0,0,0,' + Math.max(0, 1 - t) + ')', 0, 0, W, H); }, text: 'Darkness. Then one tiny square of light. "Hi! I am Pip. I am the very first pixel. You are inside the games now."' },
      { d: (x, t) => { if (!pic(x, 'intro-king', t, 0.12, 1, 0.65, 0.3)) { R(x, '#000', 0, 0, W, H); glitchKing(x, t, 220, 80, 0.9); } flash(x, t < 0.3 ? 0.8 - t * 2.6 : 0); }, sfx: 'zap', text: '"That lightning woke up something bad: the GLITCH KING. He lives in the newest console. To get home you must beat him."' },
      { d: (x, t) => { if (!pic(x, 'intro-portals', t, 0.14, 1, 0.2, 0.5)) { R(x, '#000', 0, 0, W, H); pip(x, 160, 70, t, 1); } }, text: '"The only way there is THROUGH every console, oldest to newest. Grab a blaster. We start in 1977!"' }
    ],
    after1: [
      { era: 1, d: (x, t) => { inside(x, t, 1); dex(x, 120, 150, 1.4, { arms: 'up' }); pip(x, 190, 100, t, 1); }, text: '"You cleared the screen! Back then, that was the whole game. One screen, forever, just getting faster."' },
      { era: 2, d: (x, t) => { inside(x, t, 2); dex(x, 110, 140, 1.4); pip(x, 180, 96, t, 2); }, text: '"Whoa, I have EYES now! Welcome to 8 bits. Games learned to scroll sideways, so everybody started jumping."' }
    ],
    after2: [
      { era: 2, d: (x, t) => { inside(x, t, 2); dex(x, 110, 140, 1.4, { arms: 'up' }); pip(x, 180, 96, t, 2); R(x, '#eee', 260, 60, 4, 80); P(x, '#ff3b3b', [264, 62, 296, 70, 264, 80]); }, text: '"You hit the flag! Keep that Ember Flinger. Everything you find comes with you. The Glitch King hates that."' },
      { era: 3, d: (x, t) => { inside(x, t, 3); dex(x, 120, 150, 1.4); pip(x, 190, 100, t, 3); }, text: '"16 bits! More colours, bigger worlds, and stories that took forty hours. Look for two keys and two very large doors."' }
    ],
    after3: [
      { era: 3, d: (x, t) => { inside(x, t, 3); dex(x, 120, 150, 1.4, { arms: 'up' }); pip(x, 190, 100, t, 3); glitchKing(x, t, 260, 60, 0.5); }, sfx: 'zap', text: 'The Dark Knight fell. On the dungeon wall a face flickered. "CUTE," buzzed the Glitch King. "BUT FLAT. TRY A THIRD DIMENSION."' },
      { era: 4, d: (x, t) => { inside(x, t, 4); dex(x, 120, 156, 1.4, { scared: 1 }); pip(x, 195, 104, t, 4); }, text: '"Polygons! Real 3D! Also fog, because the console cannot draw very far. Collect the eight Poly Stars and mind the zombies."' }
    ],
    after4: [
      { era: 4, d: (x, t) => { inside(x, t, 4); dex(x, 120, 156, 1.4, { arms: 'up' }); pip(x, 195, 104, t, 4); }, text: '"Eight stars! I have ARMS now, look!" Pip waved. The fog pulled back and everything turned sharp and shiny.' },
      { era: 5, d: (x, t) => { inside(x, t, 5); dex(x, 110, 156, 1.4); pip(x, 60, 100, t, 5); }, text: '"High definition. Space marines, big guns and a shield that grows back if you hide. Five reactor cores power this place. Break them."' }
    ],
    after5: [
      { era: 5, d: (x, t) => { inside(x, t, 5); R(x, 'rgba(255,80,40,' + (0.3 + Math.sin(t * 8) * 0.2) + ')', 0, 0, W, H); dex(x, 110, 156, 1.4, { scared: 1, arms: 'up' }); pip(x, 60, 100, t, 5); }, sfx: 'boom', text: 'The last core blew. Alarms howled. "JUMP!" yelled Pip, and they dived out of the airlock into open sky.' },
      { era: 6, d: (x, t) => { inside(x, t, 6); dex(x, 150, 40 + Math.min(90, t * 26), 1.2, { arms: 'up', scared: 1 }); pip(x, 200, 30 + Math.min(80, t * 24), t, 6); }, text: '"The online era! Nineteen other players just landed on this island and a storm is closing in. Last one standing wins."' }
    ],
    after6: [
      { era: 6, d: (x, t) => { inside(x, t, 6); dex(x, 150, 150, 1.5, { arms: 'up' }); pip(x, 210, 96, t, 6); x.fillStyle = '#fff06a'; x.font = 'bold 26px sans-serif'; x.textAlign = 'center'; x.fillText('#1', 160, 50); }, sfx: 'win', text: 'Number one! Confetti fell. Then the whole island folded up like paper and the sky filled with glowing lines.' },
      { era: 7, d: (x, t) => { inside(x, t, 7); dex(x, 130, 160, 1.4); pip(x, 200, 110, t, 7); glitchKing(x, t, 160, 50, 0.7); }, sfx: 'zap', text: '"This is it. The newest machine. Virtual reality." A giant TV with a crown turned around. "WELCOME TO MY THRONE ROOM, PLAYER ONE."' }
    ],
    ending: [
      { era: 7, d: (x, t) => { inside(x, t, 7); glitchKing(x, t, 160 + Math.sin(t * 30) * 4, 70, 1.1 - Math.min(0.9, t * 0.2)); dex(x, 130, 160, 1.4, { arms: 'up' }); pip(x, 200, 110, t, 7); for (let i = 0; i < 30; i++) R(x, ['#f3d', '#3df', '#ff6'][i % 3], 160 + Math.cos(i * 2.4) * t * 30, 70 + Math.sin(i * 2.4) * t * 22, 3, 3); }, sfx: 'boom', text: '"NO! I HAD INFINITE LIVES!" The Glitch King crackled, shrank, and popped like an old TV being switched off.' },
      { era: 7, d: (x, t) => { inside(x, t, 7); dex(x, 130, 160, 1.4); pip(x, 180, 120, t, 7); E(x, 'rgba(255,255,255,' + Math.min(1, t * 0.25) + ')', 160, 90, t * 30, t * 30); }, sfx: 'portal', text: '"The way home is open," said Pip. "Go on. I belong in here. But look for me. I am in every game you will ever play."' },
      { d: (x, t) => { room(x, t, { glow: Math.max(0, 1.4 - t * 0.5) }); const k = Math.min(1, t / 2); dex(x, 153 + 7 * k, 60 + 92 * k, 0.3 + 1.2 * k, { arms: 'up' }); }, text: 'FWOOMP. Dex landed on his bedroom carpet. The storm was over. All nine consoles were humming, good as new.' },
      { d: (x, t) => { room(x, t, { screen: (c, tt) => { R(c, '#103', 124, 36, 58, 46); pip(c, 153, 59, tt, 3); } }); dex(x, 160, 152, 1.5, { back: 1, sit: 1 }); }, text: '"Dex! Dinner!" called Mom. "One sec!" On the TV, one tiny yellow pixel blinked at him. Twice. Like a wink.' },
      { d: (x, t) => { R(x, '#000', 0, 0, W, H); pip(x, 160, 70, t, 7); x.fillStyle = '#fff'; x.font = 'bold 22px monospace'; x.textAlign = 'center'; x.fillText('THE END', 160, 120); x.font = '9px monospace'; x.fillStyle = '#9cf'; x.fillText('Thanks for playing POWER SURGE', 160, 140); }, sfx: 'win', text: 'You beat every era of video games, from 1977 to tomorrow. Game over. You win!' }
    ]
  };

  /* ---- the player ---- */
  let el, can, ctx, low, lctx, txt, hint, cur = null;
  CS.play = function (name, done) {
    el = document.getElementById('cut'); can = document.getElementById('cutCanvas'); txt = document.getElementById('cutText'); hint = document.getElementById('cutHint');
    ctx = can.getContext('2d'); low = low || document.createElement('canvas'); lctx = low.getContext('2d');
    cur = { list: S[name], i: -1, t: 0, shown: 0, done: done, last: performance.now() };
    el.classList.remove('hide'); PS.audio.music(name === 'ending' ? 'ending' : 'story'); CS.preload(); next(); requestAnimationFrame(loop);
  };
  function next() {
    cur.i++; if (cur.i >= cur.list.length) { const d = cur.done; cur = null; el.classList.add('hide'); if (d) d(); return; }
    cur.t = 0; cur.shown = 0; const sc = cur.list[cur.i]; if (sc.sfx) PS.audio.sfx(sc.sfx); txt.textContent = '';
    hint.textContent = (cur.i + 1) + ' / ' + cur.list.length + '   click or press SPACE   (ESC skips)';
  }
  CS.advance = function (skip) {
    if (!cur) return false; PS.audio.init();
    if (skip) { cur.i = cur.list.length; next(); return true; }
    const sc = cur.list[cur.i]; if (cur.shown < sc.text.length) { cur.shown = sc.text.length; txt.textContent = sc.text; } else { PS.audio.sfx('ui'); next(); }
    return true;
  };
  CS.active = function () { return !!cur; };
  function loop(now) {
    if (!cur) return; const dt = Math.min(0.1, (now - cur.last) / 1000); cur.last = now; cur.t += dt;
    const sc = cur.list[cur.i], rw = RES[sc.era || 0];
    if (rw) {            // draw small, then blow it up so the pixels show
      low.width = rw; low.height = Math.round(rw * H / W); lctx.setTransform(rw / W, 0, 0, rw / W, 0, 0); sc.d(lctx, cur.t);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(low, 0, 0, can.width, can.height);
    } else { ctx.setTransform(can.width / W, 0, 0, can.height / H, 0, 0); ctx.imageSmoothingEnabled = true; sc.d(ctx, cur.t); }
    if (cur.shown < sc.text.length) { const before = Math.floor(cur.shown); cur.shown = Math.min(sc.text.length, cur.shown + dt * 42); if (Math.floor(cur.shown) !== before) { txt.textContent = sc.text.slice(0, Math.floor(cur.shown)); if (Math.floor(cur.shown) % 3 === 0) PS.audio.sfx('text'); } }
    requestAnimationFrame(loop);
  }
})();
