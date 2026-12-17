// Mr. Morris's Game Studio: the game engine. It loads a game (things, levels, rules),
// moves things with their powers, runs the rules every frame and draws the screen.
// The player page gets this file pasted in, together with art.js and catalog.js.
(function () {
  'use strict';
  const A = window.GS_ART, C = window.GS_CAT;

  // ---------- sound effects and music, made on the fly (no sound files needed) ----------
  let actx = null;
  function audio() {
    if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } }
    if (actx && actx.state === 'suspended') actx.resume();
    return actx;
  }
  // Volume (the player's settings): every sound goes through sfxBus, music through musBus.
  const vol = { sound: 1, music: 1 };
  let sfxBus = null, musBus = null;
  function bus(kind) {
    const a = actx; if (!a) return null;
    if (!sfxBus) { sfxBus = a.createGain(); sfxBus.connect(a.destination); musBus = a.createGain(); musBus.connect(a.destination); }
    sfxBus.gain.value = vol.sound; musBus.gain.value = vol.music;
    return kind === 'music' ? musBus : sfxBus;
  }
  function setVolume(kind, v) {
    vol[kind] = Math.max(0, Math.min(1, Number(v) || 0));
    if (sfxBus) { sfxBus.gain.value = vol.sound; musBus.gain.value = vol.music; }
    if (kind === 'music' && music.el) music.el.volume = 0.6 * vol.music;
  }
  function note(freq, t, dur, type, vol, slideTo, dest) {
    const a = actx; if (!a) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || bus('sound') || a.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    const a = audio(); if (!a) return;
    note(freq, a.currentTime + (delay || 0), dur, type, vol, slideTo);
  }
  function noiseAt(t, dur, vol, dest) {
    const a = actx; if (!a) return;
    const len = Math.max(1, Math.floor(a.sampleRate * dur));
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = a.createBufferSource(), g = a.createGain();
    s.buffer = buf; g.gain.setValueAtTime(vol || 0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(g); g.connect(dest || bus('sound') || a.destination); s.start(t);
  }
  function noise(dur, vol, delay) { const a = audio(); if (a) noiseAt(a.currentTime + (delay || 0), dur, vol); }
  const SFX = {
    coin: () => { tone(988, 0.08, 'square', 0.12); tone(1319, 0.25, 'square', 0.12, null, 0.08); },
    jump: () => tone(280, 0.18, 'square', 0.1, 720),
    hit: () => { noise(0.18, 0.25); tone(220, 0.2, 'sawtooth', 0.12, 60); },
    powerup: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, 'square', 0.1, null, i * 0.08)),
    laser: () => tone(1400, 0.14, 'square', 0.08, 220),
    boom: () => { noise(0.5, 0.35); tone(120, 0.4, 'sine', 0.2, 40); },
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.18, 'triangle', 0.16, null, i * 0.1)),
    lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, null, i * 0.16)),
    click: () => tone(700, 0.05, 'square', 0.08),
    pop: () => tone(500, 0.08, 'sine', 0.2, 1100),
    bounce: () => tone(180, 0.3, 'sine', 0.22, 620),
    magic: () => [880, 1175, 1568, 2093, 1568, 2349].forEach((f, i) => tone(f, 0.1, 'triangle', 0.07, null, i * 0.05)),
    door: () => { tone(160, 0.25, 'sawtooth', 0.08, 90); noise(0.15, 0.1, 0.05); },
    beep: () => tone(880, 0.12, 'square', 0.08),
    swoosh: () => { noise(0.3, 0.12); tone(300, 0.3, 'sine', 0.06, 1200); },
    bonk: () => tone(140, 0.12, 'square', 0.14, 70),
    splash: () => { noise(0.45, 0.2); tone(400, 0.2, 'sine', 0.06, 150); },
    alarm: () => [0, 0.2, 0.4].forEach(d => { tone(988, 0.1, 'square', 0.08, null, d); tone(740, 0.1, 'square', 0.08, null, d + 0.1); }),
    step: () => noise(0.05, 0.12),
    yay: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.16, 'square', 0.08, null, i * 0.06)),
    // ---- more sounds ----
    gem: () => [1568, 2093, 2637].forEach((f, i) => tone(f, 0.12, 'triangle', 0.1, null, i * 0.05)),
    bling: () => { tone(2093, 0.3, 'sine', 0.1); tone(2637, 0.4, 'sine', 0.08, null, 0.06); },
    chaching: () => { noise(0.06, 0.15); tone(1319, 0.1, 'square', 0.08, null, 0.06); tone(1760, 0.35, 'square', 0.08, null, 0.14); },
    oneup: () => [659, 784, 1319, 1047, 1175, 1568].forEach((f, i) => tone(f, 0.1, 'square', 0.09, null, i * 0.07)),
    levelup: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, i === 4 ? 0.4 : 0.1, 'square', 0.09, null, i * 0.08)),
    shrink: () => [784, 659, 523, 392].forEach((f, i) => tone(f, 0.1, 'square', 0.09, null, i * 0.07)),
    grow: () => [262, 330, 392, 330, 392, 523].forEach((f, i) => tone(f, 0.08, 'square', 0.09, null, i * 0.05)),
    heal: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 'sine', 0.1, null, i * 0.09)),
    shield: () => { tone(300, 0.4, 'sine', 0.12, 900); tone(450, 0.4, 'triangle', 0.06, 1350); },
    zap: () => { tone(1800, 0.12, 'sawtooth', 0.07, 200); noise(0.08, 0.08); },
    pew: () => tone(1000, 0.1, 'square', 0.07, 400),
    blaster: () => { tone(900, 0.18, 'sawtooth', 0.08, 120); noise(0.1, 0.06); },
    shoot: () => { noise(0.08, 0.3); tone(400, 0.08, 'square', 0.1, 120); },
    bigboom: () => { noise(0.9, 0.45); tone(90, 0.9, 'sine', 0.3, 30); tone(60, 0.7, 'triangle', 0.2, 25, 0.1); },
    crash: () => { noise(0.4, 0.35); noise(0.25, 0.2, 0.12); tone(200, 0.3, 'sawtooth', 0.08, 60); },
    punch: () => { noise(0.08, 0.35); tone(160, 0.12, 'sine', 0.3, 60); },
    slash: () => { noise(0.12, 0.18); tone(2000, 0.12, 'sawtooth', 0.04, 500); },
    sword: () => { tone(2400, 0.25, 'triangle', 0.06, 1800); noise(0.1, 0.12); },
    arrow: () => { tone(1500, 0.15, 'sine', 0.05, 600); noise(0.05, 0.06, 0.13); },
    ouch: () => { tone(600, 0.08, 'square', 0.12, 300); tone(300, 0.18, 'square', 0.1, 200, 0.08); },
    hurt: () => { tone(400, 0.25, 'sawtooth', 0.12, 120); noise(0.12, 0.12); },
    dead: () => [494, 466, 440, 415, 392, 370].forEach((f, i) => tone(f, 0.14, 'square', 0.09, null, i * 0.11)),
    gameover: () => [523, 392, 330, 262, 196].forEach((f, i) => tone(f, i === 4 ? 0.8 : 0.25, 'triangle', 0.15, null, i * 0.25)),
    victory: () => [[523, 0], [523, 0.12], [523, 0.24], [523, 0.36], [415, 0.6], [466, 0.84], [523, 1.08], [466, 1.26], [523, 1.4]].forEach(([f, d], i) => tone(f, i === 8 ? 0.6 : 0.12, 'square', 0.09, null, d)),
    fanfare: () => [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i === 6 ? 0.6 : 0.13, 'triangle', 0.15, null, i * 0.12)),
    ding: () => tone(1319, 0.6, 'sine', 0.15),
    dingdong: () => { tone(988, 0.5, 'sine', 0.14); tone(784, 0.7, 'sine', 0.14, null, 0.35); },
    buzzer: () => tone(140, 0.5, 'sawtooth', 0.12),
    wrong: () => { tone(220, 0.18, 'square', 0.1); tone(180, 0.3, 'square', 0.1, null, 0.18); },
    right: () => { tone(880, 0.1, 'triangle', 0.12); tone(1319, 0.25, 'triangle', 0.12, null, 0.1); },
    select: () => tone(1200, 0.06, 'triangle', 0.1),
    menu: () => { tone(660, 0.05, 'square', 0.06); tone(990, 0.07, 'square', 0.06, null, 0.05); },
    back: () => { tone(990, 0.05, 'square', 0.06); tone(660, 0.07, 'square', 0.06, null, 0.05); },
    type: () => tone(1700 + Math.random() * 300, 0.025, 'square', 0.04),
    talk: () => [0, 0.07, 0.14].forEach(d => tone(300 + Math.random() * 250, 0.05, 'square', 0.05, null, d)),
    blip: () => tone(1500, 0.04, 'sine', 0.12),
    tick: () => tone(2400, 0.02, 'square', 0.05),
    countdown: () => tone(660, 0.18, 'square', 0.1),
    go: () => tone(1320, 0.45, 'square', 0.1),
    engine: () => { tone(70, 0.5, 'sawtooth', 0.08, 140); tone(72, 0.5, 'square', 0.04, 145); },
    skid: () => { noise(0.35, 0.15); tone(900, 0.35, 'sawtooth', 0.03, 700); },
    horn: () => { tone(415, 0.35, 'square', 0.07); tone(523, 0.35, 'square', 0.06); },
    boost: () => { tone(200, 0.6, 'sawtooth', 0.07, 1200); noise(0.5, 0.08); },
    warp: () => { tone(200, 0.6, 'sine', 0.12, 1600); tone(1600, 0.6, 'sine', 0.06, 200); },
    teleport: () => [400, 800, 600, 1200, 900, 1800].forEach((f, i) => tone(f, 0.06, 'sine', 0.1, null, i * 0.04)),
    spell: () => { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.2, 'sine', 0.06, null, i * 0.04)); noise(0.4, 0.05); },
    freeze: () => [2637, 2349, 2093, 2637, 3136].forEach((f, i) => tone(f, 0.1, 'triangle', 0.06, null, i * 0.05)),
    fire: () => { noise(0.5, 0.18); tone(120, 0.4, 'sawtooth', 0.05, 80); },
    thunder: () => { noise(1.2, 0.4); tone(55, 1, 'sine', 0.25, 30); },
    wind: () => { noise(1.2, 0.06); tone(400, 1.2, 'sine', 0.03, 700); },
    rain: () => { for (let i = 0; i < 12; i++) noise(0.03, 0.08, Math.random() * 0.8); },
    bubble: () => [0, 0.08, 0.15].forEach(d => tone(300 + Math.random() * 300, 0.08, 'sine', 0.12, 900, d)),
    drip: () => tone(1200, 0.1, 'sine', 0.14, 400),
    squish: () => { tone(200, 0.15, 'sine', 0.2, 80); noise(0.1, 0.1); },
    slurp: () => tone(300, 0.3, 'sine', 0.12, 900),
    munch: () => [0, 0.1, 0.2].forEach(d => noise(0.06, 0.2, d)),
    gulp: () => { tone(500, 0.08, 'sine', 0.15, 200); tone(300, 0.1, 'sine', 0.12, 120, 0.1); },
    burp: () => tone(90, 0.4, 'sawtooth', 0.1, 70),
    boing: () => { tone(150, 0.45, 'sine', 0.22, 500); tone(160, 0.45, 'triangle', 0.08, 520); },
    spring: () => [300, 600, 450, 900].forEach((f, i) => tone(f, 0.08, 'sine', 0.14, f * 1.4, i * 0.05)),
    whistle: () => tone(1800, 0.4, 'sine', 0.08, 2400),
    slide: () => tone(900, 0.5, 'sine', 0.1, 200),
    rise: () => tone(200, 0.5, 'square', 0.06, 900),
    fall: () => tone(900, 0.6, 'square', 0.06, 150),
    land: () => { noise(0.07, 0.2); tone(110, 0.08, 'sine', 0.2, 60); },
    footstep: () => { noise(0.04, 0.12); noise(0.04, 0.1, 0.25); },
    knock: () => [0, 0.15].forEach(d => { tone(180, 0.06, 'sine', 0.3, 120, d); noise(0.03, 0.15, d); }),
    creak: () => tone(300, 0.6, 'sawtooth', 0.04, 220),
    unlock: () => { tone(1200, 0.04, 'square', 0.08); tone(800, 0.06, 'square', 0.08, null, 0.08); noise(0.04, 0.1, 0.12); },
    locked: () => [0, 0.1].forEach(d => tone(200, 0.07, 'square', 0.1, null, d)),
    chest: () => { tone(160, 0.2, 'sawtooth', 0.06, 100); [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.18, 'triangle', 0.1, null, 0.2 + i * 0.08)); },
    pickup: () => { tone(600, 0.06, 'square', 0.08); tone(900, 0.1, 'square', 0.08, null, 0.05); },
    drop: () => tone(500, 0.12, 'triangle', 0.12, 200),
    throw: () => { noise(0.15, 0.1); tone(500, 0.15, 'sine', 0.05, 900); },
    catch: () => [0, 0.25, 0.5].forEach(d => tone(220, 0.08, 'square', 0.08, 160, d)),
    caught: () => [784, 988, 1175, 1568, 1175, 1568].forEach((f, i) => tone(f, 0.12, 'square', 0.08, null, i * 0.09)),
    monster: () => { tone(110, 0.5, 'sawtooth', 0.12, 80); tone(116, 0.5, 'square', 0.06, 85); noise(0.3, 0.05); },
    roar: () => { tone(90, 0.8, 'sawtooth', 0.15, 60); noise(0.8, 0.2); },
    growl: () => { for (let i = 0; i < 6; i++) tone(80 + Math.random() * 20, 0.07, 'sawtooth', 0.1, null, i * 0.06); },
    squeak: () => tone(2000, 0.1, 'sine', 0.1, 2800),
    meow: () => tone(700, 0.4, 'triangle', 0.1, 500),
    woof: () => { tone(300, 0.12, 'sawtooth', 0.12, 180); noise(0.08, 0.1); },
    tweet: () => [0, 0.12].forEach(d => tone(2600, 0.08, 'sine', 0.08, 3400, d)),
    ghost: () => tone(500, 1, 'sine', 0.08, 300),
    spooky: () => [440, 415, 392, 370].forEach((f, i) => tone(f, 0.4, 'triangle', 0.08, f * 0.98, i * 0.3)),
    robot: () => [0, 0.08, 0.16, 0.24].forEach(d => tone(200 + Math.random() * 400, 0.06, 'square', 0.07, null, d)),
    computer: () => { for (let i = 0; i < 8; i++) tone(800 + Math.random() * 1200, 0.05, 'square', 0.05, null, i * 0.06); },
    alert: () => [0, 0.15].forEach(d => tone(1400, 0.1, 'square', 0.08, null, d)),
    siren: () => { tone(600, 0.5, 'square', 0.06, 1100); tone(1100, 0.5, 'square', 0.06, 600, 0.5); },
    heartbeat: () => [0, 0.18].forEach(d => tone(70, 0.12, 'sine', 0.35, 50, d)),
    drum: () => { tone(150, 0.2, 'sine', 0.35, 45); },
    cymbal: () => noise(0.8, 0.12),
    tada: () => { [523, 659, 784].forEach(f => tone(f, 0.1, 'square', 0.06)); [523, 659, 784, 1047].forEach(f => tone(f, 0.6, 'square', 0.06, null, 0.15)); },
    clap: () => [0, 0.1, 0.2, 0.3, 0.42].forEach(d => noise(0.05, 0.2, d)),
    cheer: () => { noise(1, 0.08); [784, 988, 1175].forEach((f, i) => tone(f, 0.15, 'triangle', 0.06, null, i * 0.1)); },
    laugh: () => [0, 0.12, 0.24, 0.36].forEach((d, i) => tone(500 - i * 30, 0.08, 'square', 0.07, 400 - i * 30, d)),
    snore: () => { noise(0.8, 0.05); tone(80, 0.8, 'sawtooth', 0.04, 60); },
    sparkle: () => { for (let i = 0; i < 8; i++) tone(1800 + Math.random() * 1500, 0.06, 'sine', 0.05, null, i * 0.04); },
    whoosh: () => { noise(0.4, 0.15); tone(150, 0.4, 'sine', 0.05, 600); },
    swing: () => { noise(0.2, 0.12); tone(600, 0.2, 'sine', 0.05, 300); },
    pause: () => [988, 784, 988, 784].forEach((f, i) => tone(f, 0.06, 'square', 0.07, null, i * 0.07)),
    start: () => [523, 784, 1047].forEach((f, i) => tone(f, 0.15, 'square', 0.09, null, i * 0.1)),
    checkpoint: () => [784, 1047, 1319].forEach((f, i) => tone(f, 0.12, 'triangle', 0.12, null, i * 0.06)),
    lap: () => [880, 1175].forEach((f, i) => tone(f, 0.2, 'square', 0.09, null, i * 0.12)),
  };
  function findSound(project, name) {
    const s = (project && project.sounds) || {};
    if (name && String(name).startsWith('s:')) return s[String(name).slice(2)] || null;
    for (const id in s) if (s[id].name === name) return s[id];
    return null;
  }
  let silent = 0; // games started with opts.silent (like a thumbnail snapshot) make no sound
  function sfx(name, project, strict) {
    if (silent) return;
    if (SFX[name]) { try { SFX[name](); } catch (e) { /* sound is optional */ } return; }
    const s = findSound(project, name);
    if (s && s.src) { try { if (!vol.sound) return; const a = new Audio(s.src); a.volume = 0.85 * vol.sound; a.play().catch(() => {}); } catch (e) { /* ignore */ } }
    else if (name && strict) throw new Error('There is no sound called "' + name + '".');
  }

  // Little tunes played by a step sequencer. Numbers are notes of the scale; "." is a rest.
  const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] };
  const SONGS = {
    adventure: { bpm: 128, root: 60, scale: 'major', prog: [0, 4, 5, 3], style: 'arp', lead: '4 . 4 . 2 . 4 . 7 . . . 4 . . . 5 . 5 . 4 . 2 . 1 . . . . . . .', drums: 'k...s...k.k.s...' },
    happy: { bpm: 140, root: 62, scale: 'major', prog: [0, 3, 4, 0], style: 'pulse', lead: '0 2 4 2 0 2 4 . 5 4 2 4 0 . . .', drums: 'k.h.s.h.k.h.s.h.' },
    spooky: { bpm: 88, root: 57, scale: 'minor', prog: [0, 5, 3, 4], style: 'pad', lead: '4 . . 3 . . 2 . . . 1 . . . . . 0 . . 1 . . 2 . . . 4 . . . . .', leadType: 'triangle', drums: 'k.......k.......' },
    space: { bpm: 110, root: 55, scale: 'minor', prog: [0, 3, 5, 4], style: 'arp', lead: '7 . . . 9 . . . 8 . . . 4 . . . 7 . . . 11 . . . 9 . . . . . . .', leadType: 'sine', drums: '....s.......s...' },
    boss: { bpm: 160, root: 52, scale: 'minor', prog: [0, 0, 5, 4], style: 'arp', bass2: true, lead: '0 . 0 . 3 . 0 . 5 . 4 . 3 . 2 .', drums: 'k.hhs.hhk.hhs.hh' },
    chill: { bpm: 84, root: 57, scale: 'major', prog: [0, 5, 3, 4], style: 'pad', lead: '4 . . . 2 . . . 1 . . . 2 . . .', leadType: 'sine', drums: 'k.....h.....s...' },
    racing: { bpm: 170, root: 59, scale: 'major', prog: [0, 5, 3, 4], style: 'arp', bass2: true, lead: '0 2 4 7 4 2 0 2 4 7 9 7 4 2 0 .', drums: 'k.h.s.hhk.h.s.hh' },
    castle: { bpm: 100, root: 50, scale: 'minor', prog: [0, 3, 4, 0], style: 'pulse', lead: '0 . 2 . 3 . 4 . 3 . 2 . 0 . . . 4 . 5 . 4 . 3 . 2 . . . . . . .', leadType: 'triangle', drums: 'k...s...k...s...' },
    underwater: { bpm: 76, root: 60, scale: 'major', prog: [0, 5, 3, 4], style: 'pad', lead: '2 . . 4 . . 7 . . . 6 . . . . . 4 . . 2 . . 4 . . . . . . . . .', leadType: 'sine', drums: '................' },
    jungle: { bpm: 118, root: 57, scale: 'minor', prog: [0, 6, 5, 4], style: 'pulse', lead: '0 . 3 . 4 . 3 0 . . 6 . 4 . . .', leadType: 'triangle', drums: 'k.hkh.s.k.hkhss.' },
    snowy: { bpm: 96, root: 67, scale: 'major', prog: [0, 3, 0, 4], style: 'arp', lead: '4 . 3 . 2 . 1 . 0 . . . . . . .', leadType: 'sine', drums: '....h.......h...' },
    arcade: { bpm: 150, root: 60, scale: 'major', prog: [0, 0, 3, 4], style: 'arp', bass2: true, lead: '7 4 0 4 7 9 7 . 5 2 5 9 7 . . .', drums: 'k.h.s.h.k.k.s.h.' },
    mystery: { bpm: 92, root: 55, scale: 'minor', prog: [0, 1, 0, 6], style: 'arp', lead: '4 . . . 3 . . . 4 . . . 6 . . . 7 . . . 6 . . . 4 . . . . . . .', leadType: 'triangle', drums: 'k.......h...h...' },
    victory: { bpm: 132, root: 60, scale: 'major', prog: [0, 3, 4, 0], style: 'pulse', lead: '0 0 0 . 4 . 7 . 9 . 7 . 11 . . .', drums: 'k.s.k.s.k.s.kss.' },
    battle: { bpm: 168, root: 53, scale: 'minor', prog: [0, 5, 6, 4], style: 'arp', bass2: true, lead: '7 . 6 . 4 . 3 . 4 . 6 . 7 . 9 .', drums: 'k.hsk.hsk.hsk.ss' },
    shop: { bpm: 112, root: 62, scale: 'major', prog: [0, 5, 1, 4], style: 'pulse', lead: '4 . 2 4 . 2 0 . 1 . 3 . 2 . . .', leadType: 'triangle', drums: 'k...h.s.k...h.s.' },
    dreamy: { bpm: 70, root: 64, scale: 'major', prog: [0, 4, 5, 3], style: 'pad', lead: '7 . . . . . 9 . . . . . 4 . . . . . . . . . . . . . . . . . . .', leadType: 'sine', drums: '................' },
  };
  const midi = m => 440 * Math.pow(2, (m - 69) / 12);
  const music = { song: null, step: 0, next: 0, timer: 0, gain: null, el: null, name: null };
  function playStep(s, i, t, sd) {
    const dest = music.gain, sc = SCALES[s.scale] || SCALES.major;
    const semi = d => 12 * Math.floor(d / 7) + sc[((d % 7) + 7) % 7];
    const bar = Math.floor(i / 16), pos = i % 16, deg = s.prog[bar % s.prog.length];
    const chord = [deg, deg + 2, deg + 4].map(semi);
    if (s.style === 'arp' && pos % 2 === 0) note(midi(s.root + 12 + chord[(pos / 2) % 3]), t, sd * 1.8, 'square', 0.03, null, dest);
    if (s.style === 'pulse' && pos % 4 === 0) chord.forEach(c => note(midi(s.root + c), t, sd * 3, 'triangle', 0.035, null, dest));
    if (s.style === 'pad' && pos === 0) chord.forEach(c => note(midi(s.root + c), t, sd * 15, 'sine', 0.045, null, dest));
    if (pos % (s.bass2 ? 2 : 8) === 0) note(midi(s.root - 12 + chord[0]), t, sd * (s.bass2 ? 1.6 : 6), 'triangle', 0.1, null, dest);
    const lead = s.lead.split(' '), tok = lead[i % lead.length];
    if (tok && tok !== '.') note(midi(s.root + 12 + semi(Number(tok))), t, sd * 1.7, s.leadType || 'square', 0.04, null, dest);
    const dr = s.drums[pos];
    if (dr === 'k') note(150, t, 0.14, 'sine', 0.3, 45, dest);
    else if (dr === 's') noiseAt(t, 0.13, 0.12, dest);
    else if (dr === 'h') noiseAt(t, 0.03, 0.04, dest);
  }
  function musicTick() {
    const a = actx, s = music.song;
    if (!a || !s) return;
    const sd = 60 / s.bpm / 4;
    if (music.next < a.currentTime) music.next = a.currentTime + 0.02;
    while (music.next < a.currentTime + 0.15) { playStep(s, music.step, music.next, sd); music.step++; music.next += sd; }
  }
  function stopMusic() {
    clearInterval(music.timer); music.timer = 0;
    if (music.gain) { try { music.gain.disconnect(); } catch (e) { /* gone */ } music.gain = null; }
    if (music.el) { music.el.pause(); music.el = null; }
    music.song = null; music.name = null;
  }
  function playMusic(name, project) {
    if (silent) return;
    if (music.name === name) return;
    stopMusic();
    if (!name || name === 'none') return;
    if (SONGS[name]) {
      const a = audio(); if (!a) return;
      music.song = SONGS[name]; music.step = 0; music.next = a.currentTime + 0.05;
      music.gain = a.createGain(); music.gain.gain.value = 0.55; music.gain.connect(bus('music') || a.destination);
      music.timer = setInterval(musicTick, 25);
    } else {
      const s = findSound(project, name);
      if (!s) throw new Error('There is no music called "' + name + '".');
      try { music.el = new Audio(s.src); music.el.loop = true; music.el.volume = 0.6 * vol.music; music.el.play().catch(() => {}); } catch (e) { /* ignore */ }
    }
    music.name = name;
  }

  // ---------- backgrounds: colours, pictures, effects and videos that can move ----------
  const videos = {};
  function videoFor(src) {
    if (!src || !/^(https:|http:\/\/localhost[:/]|data:video\/|blob:)/.test(src)) return null;
    let v = videos[src];
    if (!v) {
      v = videos[src] = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = 'auto';
      v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
      v.src = src;
      v.addEventListener('loadeddata', () => { if (A.onload) A.onload(); });
      const p = v.play(); if (p && p.catch) p.catch(() => {});
    }
    return v;
  }
  function rand(seed) { let s = seed | 0 || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  // o: { camX, camY, t, viewW, viewH, screenH, still }
  function drawEffect(g, kind, o, L) {
    const R = rand(kind.length * 977 + 13), W = o.viewW, H = o.viewH, t = o.t;
    const par = L.parallax == null ? 0.3 : Number(L.parallax);
    const ox = o.camX * par - t * (Number(L.sx) || 0), oy = o.camY * par - t * (Number(L.sy) || 0);
    const wrap = (v, m) => ((v % m) + m) % m;
    g.save();
    if (kind === 'stars') {
      for (let i = 0; i < 140; i++) {
        const x = wrap(R() * W - ox * (0.4 + (i % 3) * 0.3), W), y = wrap(R() * H - oy * 0.4, H);
        const tw = 0.5 + 0.5 * Math.sin(t * (1 + R() * 3) + i);
        g.globalAlpha = 0.4 + tw * 0.6; g.fillStyle = i % 9 === 0 ? '#ffe9a8' : '#ffffff';
        const s = 1 + (i % 3);
        g.fillRect(x, y, s, s);
      }
    } else if (kind === 'clouds') {
      g.fillStyle = '#ffffff';
      for (let i = 0; i < 9; i++) {
        const cw = 120 + R() * 140, x = wrap(R() * (W + 400) - ox - t * (8 + i * 3), W + 400) - 200, y = R() * H * 0.55;
        g.globalAlpha = 0.75;
        [[0, 0, 0.5], [0.3, -0.18, 0.38], [0.6, 0, 0.42], [0.9, 0.05, 0.3]].forEach(([dx, dy, r]) => { g.beginPath(); g.ellipse(x + dx * cw, y + dy * cw, cw * r, cw * r * 0.6, 0, 0, Math.PI * 2); g.fill(); });
      }
    } else if (kind === 'rain' || kind === 'snow') {
      const snow = kind === 'snow';
      g.strokeStyle = 'rgba(200,220,255,.7)'; g.fillStyle = '#ffffff'; g.lineWidth = 1.5;
      for (let i = 0; i < (snow ? 120 : 160); i++) {
        const sp = snow ? 40 + R() * 50 : 500 + R() * 300;
        const x = wrap(R() * W - ox + (snow ? Math.sin(t + i) * 20 : -t * 60), W), y = wrap(R() * H + t * sp - oy, H);
        if (snow) { g.globalAlpha = 0.85; g.beginPath(); g.arc(x, y, 1.5 + (i % 3), 0, Math.PI * 2); g.fill(); }
        else { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 12); g.stroke(); }
      }
    } else if (kind === 'bubbles' || kind === 'fireflies') {
      const ff = kind === 'fireflies';
      for (let i = 0; i < 40; i++) {
        const x = wrap(R() * W - ox + Math.sin(t * 0.7 + i) * 25, W), y = ff ? wrap(R() * H + Math.cos(t * 0.6 + i) * 25 - oy, H) : wrap(R() * H - t * (30 + R() * 40) - oy, H);
        if (ff) { g.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); g.fillStyle = '#fff59d'; g.shadowColor = '#fff59d'; g.shadowBlur = 10; g.beginPath(); g.arc(x, y, 2.5, 0, Math.PI * 2); g.fill(); }
        else { g.globalAlpha = 0.6; g.strokeStyle = '#d8f3ff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 4 + (i % 5) * 2, 0, Math.PI * 2); g.stroke(); }
      }
    } else if (kind === 'hills' || kind === 'mountains' || kind === 'city') {
      const layers = kind === 'city' ? [['#3b2f6b', 0.2, 0.55], ['#25204a', 0.45, 0.7]] : kind === 'mountains' ? [['#8aa6d6', 0.15, 0.4], ['#5d7bb3', 0.35, 0.55]] : [['#7cc47f', 0.2, 0.62], ['#4f9e57', 0.45, 0.74]];
      layers.forEach(([col, p, top], li) => {
        const lox = o.camX * p * (L.parallax == null ? 1 : Number(L.parallax) / 0.3) - t * (Number(L.sx) || 0) * (li + 1) / 2;
        g.fillStyle = col; g.globalAlpha = 1; g.beginPath(); g.moveTo(0, H);
        const R2 = rand(li * 31 + 7);
        if (kind === 'city') {
          const bw = 46, pts = []; for (let k = 0; k < 60; k++) pts.push(0.15 + R2() * 0.3);
          for (let x = -bw; x < W + bw; x += bw) { const k = Math.floor((x + lox) / bw); const hh = pts[((k % 60) + 60) % 60] * H; const bx = x - wrap(lox, bw); g.lineTo(bx, H * top - hh + H * 0.2); g.lineTo(bx + bw - 4, H * top - hh + H * 0.2); g.lineTo(bx + bw - 4, H); g.lineTo(bx + bw, H); }
        } else {
          const amp = kind === 'mountains' ? 0.22 : 0.07, f = kind === 'mountains' ? 0.012 : 0.008;
          for (let x = 0; x <= W + 10; x += 10) { const wx = x + lox; const y = H * top + Math.sin(wx * f + li) * H * amp + Math.sin(wx * f * 2.7) * H * amp * 0.4; g.lineTo(x, kind === 'mountains' ? H * top - Math.abs(Math.sin(wx * f)) * H * amp * 1.6 : y); }
        }
        g.lineTo(W, H); g.closePath(); g.fill();
      });
    } else if (kind === 'sun') {
      g.globalAlpha = 0.9; const gr = g.createRadialGradient(W * 0.75, H * 0.3, 10, W * 0.75, H * 0.3, H * 0.35);
      gr.addColorStop(0, '#fff6c2'); gr.addColorStop(0.3, 'rgba(255,214,102,.8)'); gr.addColorStop(1, 'rgba(255,214,102,0)');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    g.restore();
  }
  const flashCv = document.createElement('canvas');
  function drawBackground(g, level, project, o, front) {
    const W = o.viewW, H = o.viewH;
    if (!front) {
      if (level.bg2) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, level.bg || '#8fd3ff'); gr.addColorStop(1, level.bg2); g.fillStyle = gr; }
      else g.fillStyle = o.bgColor || level.bg || '#8fd3ff';
      g.fillRect(0, 0, W, H);
    }
    (level.layers || []).forEach(L => {
      if (!!L.front !== !!front || L.off) return;
      g.save();
      g.globalAlpha = L.alpha == null ? 1 : Math.max(0, Math.min(1, Number(L.alpha) / 100));
      if (L.kind === 'effect') { drawEffect(g, L.effect || 'stars', o, L); g.restore(); return; }
      let img = null, iw = 0, ih = 0;
      if (L.kind === 'video') {
        const v = videoFor(L.src);
        if (v && v.readyState >= 2) { img = v; iw = v.videoWidth; ih = v.videoHeight; }
        else { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = 'bold 18px system-ui'; g.fillText('🎬 video loading…', 14, 30); g.restore(); return; }
      } else {
        const key = L.art;
        const frames = A.frameCount(key, project);
        img = A.get(key, project, frames > 1 ? Math.floor(o.t * A.fps(key, project)) : 0);
        if (!img) { g.restore(); return; }
        iw = img.naturalWidth || img.width; ih = img.naturalHeight || img.height;
        if (!key.startsWith('c:') || !(project.art[key.slice(2)] || {}).smooth) g.imageSmoothingEnabled = false;
      }
      if (!iw || !ih) { g.restore(); return; }
      const fit = L.fit || 'fill';
      let dw, dh;
      if (fit === 'stretch') { dw = W; dh = H; }
      else if (fit === 'tile') { const s = L.kind === 'video' ? 1 : A.scaleOf(L.art, project); dw = iw * s; dh = ih * s; }
      else { const s = Math.max((o.screenH || H) / ih, L.kind === 'video' ? W / iw : 0); dw = iw * s; dh = ih * s; }
      const par = L.parallax == null ? 0.5 : Number(L.parallax);
      let ox = -(o.camX * par) + o.t * (Number(L.sx) || 0), oy = -(o.camY * par) + o.t * (Number(L.sy) || 0);
      if (fit !== 'tile') oy += Math.min(0, H - dh) * (fit === 'fill' ? 1 : 0);
      const rep = L.repeat || (fit === 'tile' ? 'both' : 'x');
      const rx = rep === 'x' || rep === 'both', ry = rep === 'y' || rep === 'both';
      const sx0 = rx ? ((ox % dw) + dw) % dw - dw : ox, sy0 = ry ? ((oy % dh) + dh) % dh - dh : oy;
      for (let y = sy0; y < H; y += dh) {
        for (let x = sx0; x < W; x += dw) { g.drawImage(img, Math.round(x), Math.round(y), Math.ceil(dw) + 1, Math.ceil(dh)); if (!rx) break; }
        if (!ry) break;
      }
      g.restore();
    });
  }

  // ---------- particles ----------
  const FX = {
    sparkle: { n: 14, colors: ['#fff6a5', '#ffd166', '#ffffff'], speed: 160, size: 4, life: 0.6, shape: 'star', grav: 0 },
    explosion: { n: 26, colors: ['#ffb703', '#fb5607', '#ff006e', '#ffe066'], speed: 280, size: 6, life: 0.7, shape: 'circle', grav: 200 },
    smoke: { n: 14, colors: ['#c9c9d6', '#9a9aaa', '#e6e6ee'], speed: 70, size: 10, life: 1.1, shape: 'smoke', grav: -60 },
    confetti: { n: 36, colors: ['#ff006e', '#3a86ff', '#ffbe0b', '#8338ec', '#06d6a0'], speed: 300, size: 5, life: 1.4, shape: 'square', grav: 500 },
    hearts: { n: 10, colors: ['#ff4d8d', '#ff85b3'], speed: 110, size: 8, life: 1, shape: 'heart', grav: -80 },
    dust: { n: 10, colors: ['#d8c3a5', '#bfa98a'], speed: 90, size: 5, life: 0.5, shape: 'circle', grav: 60 },
    stars: { n: 12, colors: ['#ffe066', '#ffffff', '#9bf6ff'], speed: 200, size: 6, life: 0.9, shape: 'star', grav: 120 },
    bubbles: { n: 12, colors: ['#bde0fe', '#e0f7ff'], speed: 80, size: 6, life: 1.2, shape: 'ring', grav: -90 },
  };

  const KEYMAP = { ArrowLeft: 'Left', ArrowRight: 'Right', ArrowUp: 'Up', ArrowDown: 'Down', ' ': 'Space', Spacebar: 'Space', Enter: 'Enter', Shift: 'Shift' };
  // Players: a key name stands for an action (Left/A = left, Space = button A, ...). Each player has
  // their own keys and controller (see keysFor in start()).
  const SEM = { Left: 'L', A: 'L', Right: 'R', D: 'R', Up: 'U', W: 'U', Down: 'D', S: 'D', Space: 'A', Enter: 'A', J: 'A', F: 'A', K: 'B', G: 'B', Shift: 'B', E: 'Y' };
  const PKEYS = {
    1: { L: ['A'], R: ['D'], U: ['W'], D: ['S'], A: ['F', 'Space'], B: ['G'], Y: ['E'] },
    2: { L: ['Left'], R: ['Right'], U: ['Up'], D: ['Down'], A: ['K', 'Enter'], B: ['L'], Y: ['O'] },
    3: {}, 4: {},
  };
  // Controller buttons for each action (A or X both count as the main button).
  const PADSEM = { L: ['L'], R: ['R'], U: ['U'], D: ['D'], A: ['A', 'X'], B: ['B'], Y: ['Y'] };
  const PADALL = {};
  Object.keys(PADSEM).forEach(m => { PADALL[m] = [1, 2, 3, 4].reduce((a, i) => a.concat(PADSEM[m].map(b => 'pad' + i + ':' + b)), []); });
  const BTN = { left: 'L', right: 'R', up: 'U', down: 'D', A: 'A', B: 'B', Y: 'Y' };
  const PCOLORS = ['#ffffff', '#ff4d5e', '#3d8bff', '#2fd36b', '#ffc915'];
  function keyName(e) {
    if (KEYMAP[e.key]) return KEYMAP[e.key];
    if (e.key && e.key.length === 1) return e.key.toUpperCase();
    return e.key;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function compare(a, op, b) {
    switch (op) {
      case '=': case '==': case '===': return a === b;
      case '≠': case '!=': case '!==': return a !== b;
      case '>': return a > b;
      case '<': return a < b;
      case '≥': case '>=': return a >= b;
      case '≤': case '<=': return a <= b;
      default: throw new Error('"' + op + '" is not a way to compare. Use =, ≠, >, <, ≥ or ≤');
    }
  }
  function overlap(a, b, pad) { pad = pad || 0; return a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y; }
  const center = n => ({ x: n.x + n.w / 2, y: n.y + n.h / 2 });
  const PLAYER_POWERS = ['platformer', 'topdown', 'runner', 'flap', 'spaceship', 'car', 'grid', 'mouse', 'fps3d'];

  // opts: { startLevel, title (show a title card), onError(info), onEnd(info) }
  function start(project, canvas, opts) {
    opts = opts || {};
    if (opts.silent) silent++;
    const W = project.width || 800, H = project.height || 450;
    canvas.width = W; canvas.height = H;
    const g = canvas.getContext('2d');

    const byName = {}, byId = {};
    (project.things || []).forEach(t => { byName[t.name] = t; byId[t.id] = t; });
    // Groups: a rule can name a whole group ("@Enemies") instead of one thing.
    const groups = {};
    (project.things || []).forEach(t => { if (t.group) (groups[t.group] = groups[t.group] || []).push(t); });
    const isNamed = (i, name) => name.charCodeAt(0) === 64 ? i.t.group === name.slice(1) : i.name === name;
    (project.things || []).forEach(t => {
      t._p = {};
      (t.powers || []).forEach(p => {
        t._p[p.type] = p;
        // Settings that point at other things store an id; keep the thing (and its name) too.
        const def = C.POWER_BY[p.type];
        if (def) def.settings.forEach(s => { if (s.t === 'thing') { const o = byId[p[s.k]]; p['$' + s.k] = o || null; p['_' + s.k] = o ? o.name : null; } });
      });
      t._player = PLAYER_POWERS.some(k => t._p[k]) || !!(t._p.fighter && !/^computer/.test(t._p.fighter.controls || ''));
    });
    // Character select: picks[id of the thing that is played] = id of the chosen thing. A played thing
    // that was chosen as another keeps its own name and id (so rules about it still work) but takes the
    // chosen thing's look, size and powers. A fighter keeps who controls it (you, player 1/2, computer).
    let picks = {};
    const asCache = {};
    function asThing(a, b) {
      if (!a || !b || a === b) return a;
      const k = a.id + '>' + b.id;
      if (asCache[k]) return asCache[k];
      const m = Object.assign({}, b, { id: a.id, name: a.name, group: a.group, vars: a.vars, everyLevel: a.everyLevel, hidden: a.hidden, player: a.player, base: a, as: b });
      m._p = Object.assign({}, a._p, b._p);
      m.powers = Object.values(m._p);
      if (a._p.fighter && b._p.fighter) m._p.fighter = Object.assign({}, b._p.fighter, { controls: a._p.fighter.controls, skill: a._p.fighter.skill });
      m._player = PLAYER_POWERS.some(q => m._p[q]) || !!(m._p.fighter && !/^computer/.test(m._p.fighter.controls || ''));
      return (asCache[k] = m);
    }
    const playedAs = t => (picks[t.id] && byId[picks[t.id]] ? asThing(t, byId[picks[t.id]]) : t);
    const baseOf = t => t.base || t;
    function isChosen(t) {
      if (!t.pick || !t.pickAs || !byId[t.pick] || !byId[t.pickAs]) return false;
      return (picks[t.pickAs] || t.pickAs) === t.pick;
    }
    const shownName = n => (n.t.as ? n.t.as.name : n.name);
    function becomeThing(n, m) {
      if (n.t === m) return;
      const bottom = n.y + n.h, mid = n.x + n.w / 2, hpK = n.maxhp ? n.hp / n.maxhp : 1;
      n.t = m;
      if (!n.st.sized) { n.w = n.w0 = m.w || n.w; n.h = n.h0 = m.h || n.h; n.x = mid - n.w / 2; n.y = bottom - n.h; }
      if (m._p.health) { n.maxhp = Math.max(1, Number(m._p.health.max) || 3); n.hp = Math.max(1, Math.round(n.maxhp * hpK)); syncHealth(n); } else { n.hp = n.maxhp = 0; }
      fightRoster = inst.filter(i => i.t._p.fighter);
    }
    function choosePick(a, b) {
      if (!a || !b) return;
      if (a === b) delete picks[a.id]; else picks[a.id] = b.id;
      const m = playedAs(a);
      inst.forEach(n => { if (!n.dead && baseOf(n.t) === a) becomeThing(n, m); });
    }

    // Things kept on every level start where they were first placed.
    const home = {};
    (project.things || []).forEach(t => {
      if (!t.everyLevel) return;
      for (const l of project.levels || []) { const it = (l.items || []).find(i => i.thing === t.id); if (it) { home[t.id] = it; break; } }
    });
    const usesKeys = (project.things || []).some(t => t._player && !t._p.mouse) || /key(Pressed|Held|Released)/.test(JSON.stringify(project.rules || []));
    const talksKey = (project.things || []).some(t => t._p.talks);
    const touchUI = project.touch === 'on' || (project.touch !== 'off' && usesKeys && (('ontouchstart' in window) || navigator.maxTouchPoints > 0));

    let inst = [], uid = 0, levelIdx = 0, level = null, levelTime = 0, firstFrame = false;
    let counters = {}, msg = null, end = null, shakeT = 0, cam = { x: 0, y: 0 }, pending = null, pendingKeep = false;
    let ruleState = {}, pick = {}, curRule = 0, program = null, problem = null, running = true, showTitle = !!opts.title;
    let parts = [], talkQ = [], flashT = 0, flashColor = '#fff', bgOverride = null, camName = null, camZoom = 1, speed = 1;
    let carry = {}, collectedNow = [], clock = 0;
    // RPG: the bag, quests, questions, shops and battles. 3D: pointer lock for mouse steering.
    let bag = {}, bagOrder = [], quests = [], usedNow = [], beatenNow = [], askQ = null, shopUI = null, battle = null, locked = false;
    let team = [], caughtNow = [], finishedNow = [], race = null, fightRoster = [], lastDt = 0;
    let pauseUI = null;
    const modal = () => pauseUI || askQ || shopUI || battle;
    const saveKey = 'mmgs.save.' + (project.id || project.title || 'game');
    const held = {}, pressed = {}, released = {};
    const pads = {}; // player number -> true while their controller is plugged in
    const mouse = { x: 0, y: 0, sx: 0, sy: 0, clicked: false, uiClick: false, down: false, drag: null, ui: null };

    // ---------- menus, buttons and settings ----------
    // Buttons, sliders and on/off switches are things with kind 'button' | 'slider' | 'switch'.
    // A thing with a kind (words too) and "fixed" stays in place on the screen.
    const UIK = { button: 1, slider: 1, switch: 1 };
    const onScreenT = t => !!(t.fixed && t.kind && t.kind !== 'sprite');
    function inside(i, p) { const x = onScreenT(i.t) ? p.sx : p.x, y = onScreenT(i.t) ? p.sy : p.y; return x >= i.x && x <= i.x + i.w && y >= i.y && y <= i.y + i.h; }
    // The player's settings (sound and music volume), remembered for this game.
    const setKey = 'mmgs.settings.' + (project.id || project.title || 'game');
    const settings = { sound: 100, music: 100 };
    try { let d = null; try { d = localStorage.getItem(setKey); } catch (e) { /* sandboxed */ } Object.assign(settings, JSON.parse(d || opts.settings || 'null') || {}); } catch (e) { /* ignore */ }
    function applySettings() { setVolume('sound', settings.sound / 100); setVolume('music', settings.music / 100); }
    applySettings();
    function keepSettings() {
      const d = JSON.stringify(settings);
      try { localStorage.setItem(setKey, d); } catch (e) { /* the play window keeps it instead */ }
      opts.settings = d;
      if (opts.onSettings) opts.onSettings(d);
    }
    function setSetting(k, v) { settings[k] = Math.round(clamp(Number(v) || 0, 0, 100)); applySettings(); keepSettings(); }
    const canFull = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
    const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
    function setFull(on) {
      try {
        if (on && !isFull()) { const el = document.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen; if (f) { const r = f.call(el); if (r && r.catch) r.catch(() => {}); } }
        else if (!on && isFull()) { const f = document.exitFullscreen || document.webkitExitFullscreen; if (f) { const r = f.call(document); if (r && r.catch) r.catch(() => {}); } }
      } catch (e) { /* not allowed here */ }
    }
    const SETTING = { '@sound': 'sound', '@music': 'music' };
    function uiRange(n) {
      if (SETTING[n.t.counter]) return [0, 100];
      const a = Number(n.t.min) || 0, b = n.t.max == null || n.t.max === '' ? 10 : Number(n.t.max);
      return [a, b === a ? a + 1 : b];
    }
    function uiVal(n) {
      const k = n.t.counter || '';
      if (k === '@fullscreen') return isFull() ? 1 : 0;
      if (SETTING[k]) return settings[SETTING[k]];
      if (k) return val(k);
      if (n.st.val == null) n.st.val = n.t.kind === 'slider' ? (n.t.value != null ? Number(n.t.value) : uiRange(n)[0]) : (n.t.value ? 1 : 0);
      return n.st.val;
    }
    function uiSet(n, v) {
      const k = n.t.counter || '';
      if (k === '@fullscreen') setFull(!!v);
      else if (SETTING[k]) setSetting(SETTING[k], v);
      else if (k) counters[k] = v;
      else n.st.val = v;
    }
    function slide(n, p) {
      const x = onScreenT(n.t) ? p.sx : p.x, pad = n.h / 2, [a, b] = uiRange(n);
      const k = clamp((x - n.x - pad) / Math.max(1, n.w - pad * 2), 0, 1), stp = Math.abs(Number(n.t.step) || 1);
      let v = a + k * (b - a);
      v = Math.round(v / stp) * stp; v = Math.round(v * 1000) / 1000;
      if (v !== uiVal(n)) uiSet(n, v);
    }
    // What a button, slider or switch looks like right now (for drawing).
    function uiLook(n) {
      if (!UIK[n.t.kind]) return {};
      const v = uiVal(n), [a, b] = uiRange(n);
      return { hover: !!n.st.hover || Object.values(uiFoc).includes(n), down: !!n.st.down || n.st.downT > 0, value: v, ratio: clamp((v - a) / (b - a), 0, 1), on: !!v, chosen: isChosen(n.t) };
    }
    function pauseRows() {
      const pct = v => v ? v + '%' : '🔇 off';
      const r = [{ k: 'resume', label: '▶ Keep playing' }, { k: 'sound', label: '🔊 Sounds', right: pct(settings.sound) }, { k: 'music', label: '🎵 Music', right: pct(settings.music) }];
      if (canFull()) r.push({ k: 'full', label: isFull() ? '🗗 Leave full screen' : '⛶ Full screen' });
      r.push({ k: 'restart', label: '🔄 Start this level again' });
      if (levelIdx > 0) r.push({ k: 'home', label: '🏠 Back to the first level' });
      return r;
    }
    function pausePick(i) {
      const r = pauseRows()[i]; if (!r) return;
      sfx('click');
      if (r.k === 'resume') pauseUI = null;
      else if (r.k === 'sound' || r.k === 'music') setSetting(r.k, settings[r.k] ? 0 : 100);
      else if (r.k === 'full') setFull(!isFull());
      else if (r.k === 'restart') { pauseUI = null; api.restartLevel(); }
      else if (r.k === 'home') { pauseUI = null; pending = 0; }
    }
    function openPause() { if (end || showTitle || problem || modal()) return; pauseUI = { sel: 0 }; sfx('pause'); }

    function fail(e) {
      const info = { message: (e && e.message) || String(e), rule: (e && e.rule) || curRule || 0 };
      problem = info;
      if (opts.onError) opts.onError(info);
    }

    // ---------- helpers for powers and rules ----------
    function thingNamed(name) {
      if (String(name).charCodeAt(0) === 64) {
        const gl = groups[String(name).slice(1)];
        if (!gl || !gl.length) throw new Error('There is no group called "' + String(name).slice(1) + '". Give some things that group (in their settings).');
        return gl[Math.floor(Math.random() * gl.length)];
      }
      const t = byName[name];
      if (!t) throw new Error('There is no thing called "' + name + '". Check the spelling (capital letters count).');
      return t;
    }
    function sel(name) {
      if (pick[name]) return pick[name];
      thingNamed(name);
      return inst.filter(i => isNamed(i, name) && !i.dead);
    }
    const alive = name => inst.filter(i => isNamed(i, name) && !i.dead);
    function narrow(name, list) { pick[name] = list; return list.length > 0; }
    function val(name) { return counters[name] || 0; }
    function fill(text) { return String(text == null ? '' : text).replace(/\{([^}]+)\}/g, (m, k) => (k in counters ? Math.round(counters[k] * 100) / 100 : m)); }
    function st() { return ruleState[curRule] || (ruleState[curRule] = {}); }
    function burst(kind, x, y, count) {
      const f = FX[kind] || FX.sparkle;
      const n = count || f.n;
      for (let i = 0; i < n && parts.length < 900; i++) {
        const a = Math.random() * Math.PI * 2, sp = f.speed * (0.3 + Math.random() * 0.7);
        parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (kind === 'confetti' ? 180 : 0), life: f.life * (0.6 + Math.random() * 0.5), max: f.life, color: f.colors[i % f.colors.length], size: f.size * (0.6 + Math.random() * 0.7), shape: f.shape, grav: f.grav, spin: Math.random() * 6 });
      }
    }
    function syncHealth(n) { const h = n.t._p.health; if (h && h.counter) counters[h.counter] = Math.max(0, n.hp); }
    function hurtInst(n, dmg, from, knock) {
      if (n.dead) return;
      const H = n.t._p.health;
      if (H) {
        if (n.safeT > 0) return;
        n.hp -= dmg; n.safeT = Number(H.safe) || 0; n.st.hurt = true;
        if (knock && from) { const d = Math.sign(center(n).x - center(from).x) || 1; n.vx = d * 320; n.vy = -320; n.ground = false; n.st.knockT = 0.2; }
        syncHealth(n);
        if (n.hp <= 0 && !n.st.outDone) {
          n.st.out = true; n.st.outDone = true;
          const what = H.out || 'delete it';
          if (what === 'delete it') { n.dead = true; burst('smoke', center(n).x, center(n).y); }
          else if (what === 'restart the level') { pending = levelIdx; pendingKeep = true; }
          else if (what === 'game over') api.gameOver('Game over!');
          else if (what === 'send it back to the start') { n.x = n.sx; n.y = n.sy; n.vx = 0; n.vy = 0; n.hp = n.maxhp; n.st.outDone = false; syncHealth(n); }
        }
      } else {
        n.st.hurt = true;
        n.x = n.sx; n.y = n.sy; n.vx = 0; n.vy = 0; n.safeT = 1;
      }
    }

    function explode(n) {
      if (n.dead) return;
      const s = n.t._p.bomb, range = Number(s.range) || 110, c = center(n);
      n.dead = true;
      burst('explosion', c.x, c.y, 30); sfx('boom'); shakeT = Math.max(shakeT, 0.35);
      inst.forEach(o => {
        if (o === n || o.dead || o.hidden) return;
        const oc = center(o);
        if (Math.hypot(oc.x - c.x, oc.y - c.y) > range + Math.min(o.w, o.h) / 2) return;
        if (o.t._p.bomb) { o.st.bt = 1e9; return; }
        if (s.breaks !== false && o.t._p.breakable) { o.dead = true; burst('smoke', oc.x, oc.y, 8); return; }
        if (o.t._p.health) hurtInst(o, Number(s.damage) || 1, n, true);
        else if (o.t._player) hurtInst(o, 1, n, false);
      });
    }
    // ---------- RPG helpers ----------
    function players() { return inst.filter(i => i.t._player && !i.dead); }
    function giveItem(name, n) {
      n = Math.round(Number(n) || 0); if (!n) return;
      bag[name] = Math.max(0, (bag[name] || 0) + n);
      if (bag[name] > 0 && !bagOrder.includes(name)) bagOrder.push(name);
      if (bag[name] <= 0) { delete bag[name]; bagOrder = bagOrder.filter(x => x !== name); }
    }
    function useItem(name) {
      if (!(bag[name] > 0)) return;
      const t = byName[name], ip = t && t._p.item;
      if (ip && ip.catches && !battle) { msg = { text: 'Use it in a battle to catch a monster!', t: 1.8 }; return; }
      const heal = ip ? Number(ip.heal) || 0 : 0;
      const hurtMon = heal && team.find(m => m.hp < m.max);
      if (hurtMon) { hurtMon.hp = Math.min(hurtMon.max, hurtMon.hp + heal); players().forEach(p => burst('hearts', center(p).x, p.y, 6)); }
      else if (heal) players().forEach(p => { if (p.maxhp) { p.hp = Math.min(p.maxhp, p.hp + heal); syncHealth(p); burst('hearts', center(p).x, p.y, 6); } });
      if (ip && ip.words) msg = { text: String(ip.words), t: 2 };
      if (ip && ip.sound) sfx(ip.sound, project);
      if (!ip || ip.usedUp !== false) giveItem(name, -1);
      usedNow.push(name);
    }
    function openShop(n, p) {
      const s = n.t._p.shop, list = [];
      [1, 2, 3].forEach(k => { const t = s['$item' + k]; if (t) list.push({ t, price: Math.max(0, Number(s['price' + k]) || 0) }); });
      shopUI = { n, s, list, note: '' };
      sfx('door');
    }
    function buy(i) {
      const it = shopUI.list[i];
      if (!it) return;
      const money = shopUI.s.money;
      if (money && val(money) < it.price) { shopUI.note = 'You need ' + it.price + ' ' + money + '.'; sfx('bonk'); return; }
      if (money) counters[money] = val(money) - it.price;
      giveItem(it.t.name, 1); shopUI.note = 'You bought ' + it.t.name + '!'; sfx('coin');
    }
    // A monster on your team: its stats come from its Turn-based battle power.
    function monStats(t) { const b = (t && t._p.battle) || {}, hp = Math.max(1, Number(b.hp) || 6); return { name: t.name, hp, max: hp, power: Math.max(1, (Number(b.attack) || 1) + 1), lvl: 1, xp: 0 }; }
    function addMonster(t) { if (!t || team.length >= 6) return false; team.push(monStats(t)); return true; }
    function partner() { return team.find(m => m.hp > 0) || null; }
    function startBattle(enemy, p, o) {
      if (battle || !enemy || enemy.dead) return;
      p = p || players()[0];
      if (!p) return;
      o = o || {};
      const s = enemy.t._p.battle || {}, mon = partner();
      const php = mon ? mon.hp : p.maxhp ? p.hp : 10, pmax = mon ? mon.max : p.maxhp || 10, emax = Math.max(1, Number(s.hp) || 6);
      battle = { e: enemy, p, s, mon, temp: !!o.temp, ehp: emax, emax, php, pmax, turn: 'menu', t: 0, intro: 0.9,
        log: fill(String(s.words || 'A wild {name} appears!').replace(/\{name\}/g, enemy.name)) + (mon ? ' Go, ' + mon.name + '!' : ''), guard: false, shake: 0, eshake: 0, old: music.name };
      if (o.first) { battle.ehp = Math.max(1, emax - o.first); battle.eshake = 0.3; battle.log = 'First strike! ' + enemy.name + ' takes ' + o.first + ' damage.'; }
      battle.opts = [['attack', '⚔️ Attack'], ['defend', '🛡️ Defend'], ['heal', '🎒 Heal']];
      if (s.catch) battle.opts.push(['catch', '🔮 Catch']);
      if (s.run !== false) battle.opts.push(['run', '🏃 Run']);
      if (s.music && s.music !== 'none') playMusic(s.music, project);
      sfx('magic');
    }
    function battleAct(k) {
      const b = battle;
      if (!b || b.turn !== 'menu' || b.intro > 0 || !b.opts[k]) return;
      const kind = b.opts[k][0], who = b.mon ? b.mon.name : b.p.name;
      const pow = Math.max(1, b.mon ? b.mon.power : Number(b.s.power) || 2);
      if (kind === 'attack') { const d = Math.max(1, Math.round(pow * (0.75 + Math.random() * 0.6))); b.ehp -= d; b.eshake = 0.3; b.log = who + ' attacks! ' + d + ' damage.'; sfx('hit'); }
      else if (kind === 'defend') { b.guard = true; b.log = who + ' gets ready to block.'; sfx('click'); }
      else if (kind === 'heal') {
        const name = bagOrder.find(n => { const t = byName[n]; return t && t._p.item && Number(t._p.item.heal) > 0; });
        if (!name) { b.log = 'Nothing in the bag can heal.'; sfx('bonk'); return; }
        const heal = Number(byName[name]._p.item.heal) || 1;
        b.php = Math.min(b.pmax, b.php + heal); if (b.mon) b.mon.hp = b.php;
        giveItem(name, byName[name]._p.item.usedUp === false ? 0 : -1); usedNow.push(name);
        b.log = who + ' uses ' + name + ' and heals ' + heal + '.'; sfx('powerup');
      } else if (kind === 'catch') {
        const name = bagOrder.find(n => { const t = byName[n]; return t && t._p.item && t._p.item.catches; });
        if (!name) { b.log = 'You have nothing to catch it with.'; sfx('bonk'); return; }
        if (team.length >= 6) { b.log = 'Your team is full (6 monsters).'; sfx('bonk'); return; }
        giveItem(name, -1); usedNow.push(name);
        b.catching = Math.random() < clamp(0.25 + 0.7 * (1 - b.ehp / b.emax), 0.25, 0.95);
        b.log = 'You throw a ' + name + '…'; b.turn = 'throw'; b.t = 1.1; b.throwName = name; sfx('swoosh');
        return;
      } else if (kind === 'run') {
        if (Math.random() < 0.6) { b.log = 'Got away!'; b.turn = 'ran'; b.t = 0.8; sfx('swoosh'); return; }
        b.log = 'Could not get away!'; sfx('bonk');
      } else return;
      b.turn = b.ehp <= 0 ? 'won' : 'enemy'; b.t = 0.9;
    }
    function battleStep(dt) {
      const b = battle;
      if (b.intro > 0) { b.intro -= dt; return; }
      b.shake = Math.max(0, b.shake - dt); b.eshake = Math.max(0, b.eshake - dt);
      if (b.turn === 'menu') return;
      b.t -= dt;
      if (b.t > 0) return;
      if (b.turn === 'throw') {
        if (b.catching) { b.caught = true; b.log = 'Gotcha! ' + b.e.name + ' joined your team!'; sfx('yay'); b.turn = 'close'; b.t = 1.5; }
        else { b.log = b.e.name + ' broke free!'; b.eshake = 0.3; sfx('bonk'); b.turn = 'enemy'; b.t = 0.8; }
      } else if (b.turn === 'enemy') {
        const hit = Math.max(1, Math.round((Number(b.s.attack) || 1) * (0.8 + Math.random() * 0.5))), d = b.guard ? Math.max(0, Math.floor(hit / 2)) : hit;
        b.php -= d; b.guard = false; b.shake = 0.3;
        b.log = b.e.name + ' attacks! ' + (d ? d + ' damage.' : 'Blocked!'); sfx(d ? 'hit' : 'bonk');
        if (b.mon) b.mon.hp = Math.max(0, b.php);
        b.turn = 'back'; b.t = 0.9;
        if (b.php <= 0) {
          const next = b.mon && partner();
          if (next) { b.log += ' ' + b.mon.name + ' fainted! Go, ' + next.name + '!'; b.mon = next; b.php = next.hp; b.pmax = next.max; }
          else b.turn = 'lost';
        }
      } else if (b.turn === 'back') { b.turn = 'menu'; }
      else if (b.turn === 'won' && !b.done) {
        b.done = true; b.log = b.e.name + ' is beaten!'; sfx('win'); b.t = 1.4; b.turn = 'close';
        const pts = Number(b.s.points) || 0;
        if (b.s.counter && pts) { counters[b.s.counter] = val(b.s.counter) + pts; b.log += ' +' + pts + ' ' + b.s.counter; }
        if (b.mon) {
          const m = b.mon; m.xp += Math.max(1, pts || 3);
          while (m.xp >= m.lvl * 4) { m.xp -= m.lvl * 4; m.lvl++; m.max += 2; m.hp = Math.min(m.max, m.hp + 2); m.power++; b.log += ' ' + m.name + ' grew to level ' + m.lvl + '!'; }
        }
      } else if (b.turn === 'lost' && !b.done) { b.done = true; b.log = (b.mon || team.length ? 'Your team is out of health…' : b.p.name + ' is out of health…'); sfx('lose'); b.t = 1.4; b.turn = 'close'; }
      else endBattle();
    }
    function endBattle() {
      const b = battle; battle = null;
      if (b.s.music && b.s.music !== 'none') { if (b.old) playMusic(b.old, project); else stopMusic(); }
      if (b.mon) b.mon.hp = clamp(b.php, 0, b.mon.max);
      else if (b.p.maxhp && !team.length) { b.p.hp = Math.max(0, Math.min(b.p.maxhp, b.php)); syncHealth(b.p); }
      b.p.st.encCool = 2.5;
      if (b.caught) { addMonster(b.e.t); caughtNow.push(b.e); b.e.dead = true; }
      else if (b.ehp <= 0) { b.e.dead = true; beatenNow.push(b.e); if (!b.temp) burst('stars', center(b.e).x, center(b.e).y, 16); }
      else if (b.php <= 0) {
        if (team.length) {
          team.forEach(m => { m.hp = m.max; });
          b.p.x = b.p.sx; b.p.y = b.p.sy; b.p.vx = b.p.vy = 0; b.p.safeT = 1.5; b.e.st.bcool = 2;
          msg = { text: 'Your team fainted…\nThey were healed back at the start.', t: 2.5 };
        } else if (b.p.maxhp) { b.p.hp = 1; b.p.safeT = 0; hurtInst(b.p, 1, b.e, false); } else api.gameOver('You lost the battle!');
      } else if (!b.temp) {
        // Ran away: a moment to get clear.
        b.e.st.bcool = 2; b.p.safeT = Math.max(b.p.safeT, 1.2);
        const d = Math.sign(center(b.p).x - center(b.e).x) || -1; moveCollide(b.p, d * 40, 0);
      }
      if (b.temp) b.e.dead = true; // wild monsters from tall grass go back into the grass
    }
    function saveGame() {
      const data = JSON.stringify({ counters, bag, bagOrder, quests, team, picks, level: levelIdx, at: Date.now() });
      try { localStorage.setItem(saveKey, data); } catch (e) { /* the editor's play window keeps it instead */ }
      opts.saved = data;
      if (opts.onSave) opts.onSave(data);
      msg = { text: '💾 Saved!', t: 1.2 };
    }
    function savedData() {
      let d = opts.saved || null;
      try { d = localStorage.getItem(saveKey) || d; } catch (e) { /* sandboxed */ }
      try { return d ? JSON.parse(d) : null; } catch (e) { return null; }
    }

    const api = {
      rule(num, cond, act) {
        curRule = num; pick = {};
        try { if (cond()) { if (liveFired) liveFired[num] = 1; act(); } } catch (e) { if (!e.rule) e.rule = num; throw e; }
      },
      // checks
      start: () => firstFrame,
      always: () => true,
      once() { const s = st(); if (s.fired) return false; s.fired = true; return true; },
      every(sec) { const s = st(); sec = Math.max(0.05, Number(sec) || 1); if (s.next == null) s.next = sec; if (levelTime >= s.next) { s.next += sec; if (s.next <= levelTime) s.next = levelTime + sec; return true; } return false; },
      after(sec) { const s = st(); if (!s.done && levelTime >= (Number(sec) || 0)) { s.done = true; return true; } return false; },
      keyPressed: k => keyHit(k),
      keyHeld: k => keyDown(k),
      keyReleased: k => keysFor(k, 0).some(q => released[q]),
      playerButton(p, b, how) { p = Number(p) || 1; const m = BTN[b] || 'A'; const ks = (PKEYS[p][m] || []).concat(PADSEM[m].map(q => 'pad' + p + ':' + q)); const src = how === 'held' ? held : pressed; return ks.some(q => src[q]); },
      controllerIn: p => padIn(Number(p) || 1),
      controllers: () => Object.keys(pads).length,
      clicked(name) { if (padClick) return narrow(name, sel(name).filter(i => i === padClick)); if (!mouse.clicked && !mouse.uiClick) return narrow(name, []); return narrow(name, sel(name).filter(i => !i.hidden && inside(i, mouse))); },
      clickedAnywhere: () => mouse.clicked,
      mouseOver: name => narrow(name, sel(name).filter(i => !i.hidden && inside(i, mouse))),
      switchOn: name => narrow(name, sel(name).filter(i => !!uiVal(i))),
      sliderIs(name, op, n) { return narrow(name, sel(name).filter(i => compare(uiVal(i), op, Number(n) || 0))); },
      touches(a, b) {
        const la = sel(a), lb = sel(b), ra = new Set(), rb = new Set();
        for (const x of la) { if (x.hidden) continue; for (const y of lb) { if (x !== y && !y.hidden && overlap(x, y, 1)) { ra.add(x); rb.add(y); } } }
        if (a === b) { pick[a] = Array.from(new Set([...ra, ...rb])); return ra.size > 0; }
        pick[a] = Array.from(ra); pick[b] = Array.from(rb);
        return ra.size > 0;
      },
      landsOn(a, b) {
        const la = sel(a), lb = sel(b), ra = new Set(), rb = new Set();
        for (const x of la) for (const y of lb) {
          if (x === y || x.hidden || y.hidden) continue;
          const prevBottom = (x.py == null ? x.y : x.py) + x.h;
          if (overlap(x, y, 2) && x.vy >= -1 && prevBottom <= y.y + Math.max(8, y.h * 0.35)) { ra.add(x); rb.add(y); }
        }
        pick[a] = Array.from(ra); if (a !== b) pick[b] = Array.from(rb);
        return ra.size > 0;
      },
      near(a, b, dist) {
        const lb = sel(b), d2 = dist * dist, rb = new Set();
        const ra = sel(a).filter(x => { let hit = false; lb.forEach(y => { if (x === y) return; const dx = (x.x + x.w / 2) - (y.x + y.w / 2), dy = (x.y + x.h / 2) - (y.y + y.h / 2); if (dx * dx + dy * dy <= d2) { hit = true; rb.add(y); } }); return hit; });
        if (a !== b) pick[b] = Array.from(rb);
        return narrow(a, ra);
      },
      onGround: a => narrow(a, sel(a).filter(i => i.ground)),
      falling: a => narrow(a, sel(a).filter(i => i.vy > 0 && !i.ground)),
      isMoving: a => narrow(a, sel(a).filter(i => Math.abs(i.x - (i.px == null ? i.x : i.px)) + Math.abs(i.y - (i.py == null ? i.y : i.py)) > 0.3)),
      jumps: a => narrow(a, sel(a).filter(i => i.st.jumped)),
      shoots: a => narrow(a, sel(a).filter(i => i.st.shot)),
      leavesLevel: a => narrow(a, sel(a).filter(i => i.x + i.w < 0 || i.x > level.w || i.y > level.h || i.y + i.h < 0)),
      count: (a, op, num) => compare(sel(a).length, op, Number(num)),
      healthIs: (a, op, num) => narrow(a, sel(a).filter(i => compare(i.hp, op, Number(num)))),
      // Values each thing keeps for itself (like each enemy's own Hits).
      varIs: (a, k, op, num) => narrow(a, sel(a).filter(i => compare(Number((i.st.vars || {})[k]) || 0, op, Number(num)))),
      getsHurt: a => narrow(a, sel(a).filter(i => i.st.hurt)),
      outOfHealth(a) { thingNamed(a); return narrow(a, inst.filter(i => isNamed(i, a) && i.st.out)); },
      collected(a) { thingNamed(a); return narrow(a, collectedNow.filter(i => isNamed(i, a))); },
      check: (c, op, num) => compare(val(c), op, Number(num)),
      counterIs: (a, op, b) => compare(val(a), op, val(b)),
      chance: pct => Math.random() * 100 < pct,
      levelIs: name => level.name === name,
      hasItem: (name, n) => { thingNamed(name); return (bag[name] || 0) >= (Number(n) || 1); },
      itemUsed: name => { thingNamed(name); return usedNow.includes(name); },
      questStarted: q => quests.some(x => x.name === String(q) && !x.done),
      questDone: q => quests.some(x => x.name === String(q) && x.done),
      beaten(a) { thingNamed(a); return narrow(a, beatenNow.filter(i => isNamed(i, a))); },
      caught(a) { thingNamed(a); return narrow(a, caughtNow.filter(i => isNamed(i, a))); },
      teamCount: (op, n) => compare(team.length, op, Number(n) || 0),
      finishesRace(a) { thingNamed(a); return narrow(a, finishedNow.filter(i => isNamed(i, a))); },
      hasSave: () => !!savedData(),
      // actions
      remove(a) { sel(a).forEach(i => { i.dead = true; }); },
      create(a, x, y) { const n = spawn(thingNamed(a), Number(x) || 0, Number(y) || 0); pick[a] = [n]; return n; },
      createOn(a, b) {
        const t = thingNamed(a), made = [];
        sel(b).forEach(o => { const n = spawn(t, 0, 0); n.x = o.x + o.w / 2 - n.w / 2; n.y = o.y + o.h / 2 - n.h / 2; n.sx = n.x; n.sy = n.y; if (o.flip) n.flip = true; made.push(n); });
        pick[a] = made; return made;
      },
      createRandom(a, edge) {
        const t = thingNamed(a), n = spawn(t, 0, 0), r = Math.random, vw = W / camZoom, vh = H / camZoom;
        // Spots along an edge are inside the part of the level you can see.
        const vx = cam.x, vy = cam.y;
        if (edge === 'top') { n.x = vx + r() * (vw - n.w); n.y = vy - n.h; }
        else if (edge === 'bottom') { n.x = vx + r() * (vw - n.w); n.y = vy + vh; }
        else if (edge === 'left') { n.x = vx - n.w; n.y = vy + r() * (vh - n.h); }
        else if (edge === 'right') { n.x = vx + vw; n.y = vy + r() * (vh - n.h); }
        else { n.x = r() * Math.max(0, level.w - n.w); n.y = r() * Math.max(0, level.h - n.h); }
        n.sx = n.x; n.sy = n.y;
        pick[a] = [n]; return n;
      },
      moveTo(a, x, y) { sel(a).forEach(i => { i.x = Number(x) || 0; i.y = Number(y) || 0; i.vx = 0; i.vy = 0; }); },
      moveOnto(a, b) { const t = sel(b)[0]; if (!t) return; sel(a).forEach(i => { i.x = t.x + t.w / 2 - i.w / 2; i.y = t.y + t.h - i.h; i.vx = 0; i.vy = 0; }); },
      sendBack(a) { sel(a).forEach(i => { i.x = i.sx; i.y = i.sy; i.vx = 0; i.vy = 0; }); },
      saveSpot(a) { sel(a).forEach(i => { i.sx = i.x; i.sy = i.y; }); },
      jump(a) { sel(a).forEach(i => { const p = i.t._p.platformer || i.t._p.runner; i.vy = -((p && p.jump) || 520); i.ground = false; }); },
      setSpeed(a, vx, vy) { sel(a).forEach(i => { i.vx = Number(vx) || 0; i.vy = Number(vy) || 0; i.st.launched = true; }); },
      stopMoving(a) { sel(a).forEach(i => { i.vx = 0; i.vy = 0; i.st.launched = false; i.st.stopped = true; }); },
      hide(a) { sel(a).forEach(i => { i.hidden = true; }); },
      show(a) { sel(a).forEach(i => { i.hidden = false; }); },
      setPicture(a, name) {
        const key = A.byName(String(name), project);
        if (!key) throw new Error('There is no picture called "' + name + '".');
        sel(a).forEach(i => { i.art = key; i.animT = 0; });
      },
      setSize(a, pct) {
        const k = Math.max(0.05, (Number(pct) || 100) / 100);
        sel(a).forEach(i => { const c = center(i); i.w = i.w0 * k; i.h = i.h0 * k; i.x = c.x - i.w / 2; i.y = c.y - i.h / 2; });
      },
      turn(a, deg) { sel(a).forEach(i => { i.angle = ((i.angle + (Number(deg) || 0)) % 360 + 360) % 360; }); },
      setText(a, text) { sel(a).forEach(i => { i.text = String(text); }); },
      say(a, text, sec) { sel(a).forEach(i => { i.say = String(text); i.sayT = Number(sec) || 2; }); },
      talk(name, text) { String(text).split('|').forEach(p => talkQ.push({ name: String(name || ''), text: p.trim() })); },
      hurt(a, num) { sel(a).forEach(i => hurtInst(i, Number(num) || 1)); },
      heal(a, num) { sel(a).forEach(i => { i.hp = Math.min(i.maxhp, i.hp + (Number(num) || 1)); syncHealth(i); burst('hearts', center(i).x, i.y, 5); }); },
      setHealth(a, num) { sel(a).forEach(i => { i.hp = Number(num) || 0; if (i.hp > i.maxhp) i.maxhp = i.hp; i.st.outDone = i.hp <= 0; syncHealth(i); }); },
      add(c, num) { counters[c] = val(c) + (Number(num) || 0); },
      setVar(a, k, num) { sel(a).forEach(i => { (i.st.vars = i.st.vars || {})[k] = Number(num) || 0; }); },
      addVar(a, k, num) { sel(a).forEach(i => { const o = i.st.vars = i.st.vars || {}; o[k] = (Number(o[k]) || 0) + (Number(num) || 0); }); },
      varOf(a, k) { const i = sel(a)[0]; return i ? Number((i.st.vars || {})[k]) || 0 : 0; },
      varToCounter(a, k, c) { const i = sel(a)[0]; counters[c] = i ? Number((i.st.vars || {})[k]) || 0 : 0; },
      set(c, num) { counters[c] = Number(num) || 0; },
      addCounter(c, from, k) { counters[c] = val(c) + val(from) * (k == null ? 1 : Number(k) || 0); },
      multiply(c, k) { const v = val(c), r = v * (Number(k) || 0); counters[c] = Number.isInteger(v) ? Math.ceil(r - 1e-9) : r; },
      sound: name => sfx(name, project, true),
      music: name => playMusic(name, project),
      stopMusic: () => stopMusic(),
      message(text, sec) { msg = { text: String(text), t: Number(sec) || 2 }; },
      burst(kind, a) { if (!FX[kind]) throw new Error('"' + kind + '" is not a kind of burst. Try sparkle, explosion, smoke, confetti, hearts, dust, stars or bubbles.'); sel(a).forEach(i => burst(kind, center(i).x, center(i).y)); },
      shake(sec) { shakeT = Number(sec) || 0.4; },
      flash(color) { flashT = 0.25; flashColor = String(color || '#ffffff'); },
      setBackground(color) { bgOverride = String(color); },
      cameraFollow(a) { thingNamed(a); camName = a; },
      zoom(pct) { camZoom = clamp((Number(pct) || 100) / 100, 0.25, 4); },
      gameSpeed(pct) { speed = clamp((Number(pct) || 100) / 100, 0.1, 3); },
      nextLevel() { if (levelIdx + 1 < project.levels.length) pending = levelIdx + 1; else api.win('You beat the game!'); },
      goToLevel(name) {
        const i = project.levels.findIndex(l => l.name === name);
        if (i < 0) throw new Error('There is no level called "' + name + '".');
        pending = i;
      },
      restartLevel() { pending = levelIdx; pendingKeep = true; },
      pauseGame() { openPause(); },
      setVolume(kind, pct) { setSetting(kind === 'music' ? 'music' : 'sound', Number(pct)); },
      fullScreen(how) { setFull(how === 'on' ? true : how === 'off' ? false : !isFull()); },
      setSlider(name, n) { sel(name).forEach(i => { const [a, b] = uiRange(i); uiSet(i, clamp(Number(n) || 0, Math.min(a, b), Math.max(a, b))); }); },
      setSwitch(name, how) { sel(name).forEach(i => uiSet(i, how === 'on' ? 1 : how === 'off' ? 0 : uiVal(i) ? 0 : 1)); },
      giveItem(name, n) { thingNamed(name); giveItem(name, n == null ? 1 : n); },
      takeItem(name, n) { thingNamed(name); giveItem(name, -(n == null ? 1 : Number(n) || 0)); },
      startQuest(q) { q = String(q); if (!quests.some(x => x.name === q)) { quests.push({ name: q, done: false, t: 0 }); sfx('magic'); msg = { text: '📜 New quest:\n' + fill(q), t: 2 }; } },
      finishQuest(q) { q = String(q); let x = quests.find(y => y.name === q); if (!x) { x = { name: q, done: false }; quests.push(x); } if (!x.done) { x.done = true; x.t = clock; sfx('win'); msg = { text: '✅ Quest done:\n' + fill(q), t: 2.2 }; } },
      ask(text, choices, counter) { if (askQ) return; askQ = { text: String(text), choices: String(choices || 'Yes|No').split('|').map(c => c.trim()).filter(Boolean).slice(0, 6), counter: String(counter || ''), sel: 0 }; },
      startBattle(a) { const e = sel(a).find(i => !i.hidden); if (e) startBattle(e); },
      giveMonster(a) { const t = byName[a]; if (t && addMonster(t)) { msg = { text: '🐾 ' + t.name + ' joined your team!', t: 2 }; sfx('yay'); } },
      healTeam() { team.forEach(m => { m.hp = m.max; }); sfx('powerup'); players().forEach(p => burst('hearts', center(p).x, p.y, 10)); },
      choose(a, b) { const ta = thingNamed(a), tb = thingNamed(b); choosePick(ta, tb); },
      chosen(a, b) { const ta = thingNamed(a), tb = thingNamed(b); return (picks[ta.id] || ta.id) === tb.id; },
      turnInto(a, b) { const tb = thingNamed(b); sel(a).forEach(n => { if (!n.dead) becomeThing(n, asThing(baseOf(n.t), tb)); }); },
      saveGame: () => saveGame(),
      loadGame() {
        const d = savedData();
        if (!d) return;
        counters = Object.assign({}, d.counters || {}); bag = Object.assign({}, d.bag || {}); bagOrder = (d.bagOrder || Object.keys(bag)).filter(n => bag[n] > 0); quests = d.quests || []; team = d.team || [];
        if (d.picks) { picks = {}; Object.keys(d.picks).forEach(k => { if (byId[k] && byId[d.picks[k]]) choosePick(byId[k], byId[d.picks[k]]); }); }
        if (typeof d.level === 'number' && d.level !== levelIdx && project.levels[d.level]) { pending = d.level; pendingKeep = true; }
        msg = { text: '📂 Welcome back!', t: 1.5 };
      },
      clearSave() { try { localStorage.removeItem(saveKey); } catch (e) { /* sandboxed */ } opts.saved = null; if (opts.onSave) opts.onSave(null); },
      win(text) { if (!end) { end = { win: true, text: String(text || 'You win!') }; sfx('win'); if (opts.onEnd) opts.onEnd(end); } },
      gameOver(text) { if (!end) { end = { win: false, text: String(text || 'Game over!') }; sfx('lose'); if (opts.onEnd) opts.onEnd(end); } },
      // helpers
      value: val,
      get: a => sel(a),
      random: (lo, hi) => { lo = Math.ceil(Number(lo) || 0); hi = Math.floor(Number(hi) || 0); return lo + Math.floor(Math.random() * (hi - lo + 1)); },
      mouseX: () => mouse.x,
      mouseY: () => mouse.y,
      time: () => levelTime,
    };

    try {
      const names = Object.keys(api);
      const body = '"use strict";\nreturn function () {\n' + C.compile(project) + '\n};';
      const make = new Function(...names, body);
      const vals = names.map(k => api[k]);
      program = make(...vals);
    } catch (e) {
      fail({ message: 'The code could not be read: ' + e.message, rule: 0 });
    }

    // ---------- things in the level ----------
    function spawn(t, x, y, w, h) {
      const size = { w: w || t.w || 48, h: h || t.h || 48 };
      const n = { uid: ++uid, t, name: t.name, x, y, w: size.w, h: size.h, w0: size.w, h0: size.h, vx: 0, vy: 0, flip: false, hidden: !!t.hidden, ground: false, groundOn: null, angle: 0, sx: x, sy: y, face: { x: 1, y: 0 }, st: {}, dead: false, text: t.text || '', bob: Math.random() * 6, hp: 0, maxhp: 0, safeT: 0, born: clock };
      if (t.kind === 'text') { const s = A.textSize(t, fill(n.text)); n.w = s.w; n.h = s.h; }
      if (needPad(t) && !padIn(needPad(t))) { n.hidden = true; n.st.join = needPad(t); }
      if (t.vars) n.st.vars = Object.assign({}, t.vars);
      const P = t._p;
      if (P.health) { n.hp = n.maxhp = Math.max(1, Number(P.health.max) || 3); }
      if (P.mover) {
        let d = P.mover.dir || 'right', sp = Number(P.mover.speed) || 0;
        if (d === 'random') d = ['right', 'left', 'up', 'down'][Math.floor(Math.random() * 4)];
        n.vx = d === 'right' ? sp : d === 'left' ? -sp : 0;
        n.vy = d === 'down' ? sp : d === 'up' ? -sp : 0;
        if (n.vx < 0) n.flip = true;
      }
      if (P.bounce) {
        const sp = Number(P.bounce.speed) || 200, ang = (Math.random() * 4 | 0) * 90 + 45;
        n.vx = Math.cos(ang * Math.PI / 180) * sp; n.vy = Math.sin(ang * Math.PI / 180) * sp;
      }
      if (P.spaceship) n.angle = 0;
      if (P.ambush) { n.hidden = true; n.st.ambush = true; }
      inst.push(n);
      return n;
    }

    function loadLevel(i, keep) {
      // Remember the health of things kept on every level.
      if (!keep) inst.forEach(n => { if (n.t.everyLevel && !n.dead && !carry[n.t.id + ':set']) { carry[n.t.id] = { hp: n.hp }; carry[n.t.id + ':set'] = true; } });
      Object.keys(carry).forEach(k => { if (k.endsWith(':set')) delete carry[k]; });
      levelIdx = clamp(i | 0, 0, project.levels.length - 1);
      level = Object.assign({ w: W, h: H, bg: '#8fd3ff' }, project.levels[levelIdx]);
      level.w = Math.max(level.w || W, 1); level.h = Math.max(level.h || H, 1);
      for (const c in uiFoc) delete uiFoc[c];
      inst = []; ruleState = {}; levelTime = 0; firstFrame = true; msg = null; pending = null; pendingKeep = false; parts = []; talkQ = [];
      bgOverride = null; camName = null; camZoom = 1; speed = 1;
      (level.items || []).forEach(it => {
        const t0 = byId[it.thing]; if (!t0) return;
        const t = playedAs(t0);
        if (t === t0 || it.w) { const n = spawn(t, it.x, it.y, it.w, it.h); if (it.w) n.st.sized = true; return; }
        // A chosen character stands where the one it replaces stood (same bottom middle).
        const w0 = t0.w || 48, h0 = t0.h || 48, w = t.w || 48, h = t.h || 48;
        spawn(t, it.x + (w0 - w) / 2, it.y + h0 - h);
      });
      Object.keys(home).forEach(id => {
        if ((level.items || []).some(it => it.thing === id)) return;
        const it = home[id]; spawn(playedAs(byId[id]), it.x, it.y, it.w, it.h);
      });
      inst.forEach(n => { if (n.t.everyLevel && carry[n.t.id] && n.t._p.health && carry[n.t.id].hp > 0) n.hp = carry[n.t.id].hp; if (n.t._p.health) syncHealth(n); });
      if (level.music !== undefined && level.music !== '') { try { playMusic(level.music, project); } catch (e) { fail(e); } }
      const gates = inst.filter(i => i.t._p.raceGate), first = gates.find(gt => gateNo(gt) === 1);
      race = gates.length ? { gates, G: Math.max(...gates.map(gateNo)), laps: Math.max(1, Math.round(Number(first && first.t._p.raceGate.laps) || 3)), first, count: 3.5, order: 0 } : null;
      fightRoster = inst.filter(i => i.t._p.fighter);
      updateCamera(true);
    }

    function restartGame() {
      counters = {};
      (project.counters || []).forEach(c => { counters[c.name] = Number(c.start) || 0; });
      end = null; carry = {};
      bag = {}; bagOrder = []; quests = []; askQ = null; shopUI = null; battle = null; pauseUI = null; team = []; picks = {};
      stopMusic();
      loadLevel(opts.startLevel || 0, true);
    }

    // ---------- movement ----------
    let solids = [], plats = [], waters = [], darkC = null;
    function pointBlocked(px, py) {
      for (const s of solids) if (px >= s.x && px <= s.x + s.w && py >= s.y && py <= s.y + s.h) return true;
      for (const p of plats) if (px >= p.x && px <= p.x + p.w && py >= p.y && py <= p.y + 6) return true;
      return false;
    }
    function rectBlocked(r, self) {
      for (const s of solids) if (s !== self && overlap(r, s)) return s;
      return null;
    }
    function tryPush(box, dx, dy, pusher) {
      const r = moveCollide(box, dx, dy, pusher, true);
      return !(dx && r.hitX) && !(dy && r.hitY);
    }
    function moveCollide(n, dx, dy, ignore, isPush) {
      const res = { hitX: false, hitY: false, wall: 0 };
      if (!isPush || dy) { n.ground = false; n.groundOn = null; }
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 8));
      const sx = dx / steps, sy = dy / steps;
      for (let k = 0; k < steps; k++) {
        if (sx) {
          n.x += sx;
          for (const s of solids) {
            if (s === n || s === ignore || !overlap(n, s)) continue;
            if (s.t._p.pushable && n.t._player && !isPush && tryPush(s, sx, 0, n) && !overlap(n, s)) continue;
            n.x = sx > 0 ? s.x - n.w : s.x + s.w; res.hitX = true; res.wall = sx > 0 ? 1 : -1;
          }
        }
        if (sy) {
          const bottom = n.y + n.h;
          n.y += sy;
          for (const s of solids) {
            if (s === n || s === ignore || !overlap(n, s)) continue;
            if (s.t._p.pushable && n.t._player && !isPush && !n.t._p.platformer && !n.t._p.runner && tryPush(s, 0, sy, n) && !overlap(n, s)) continue;
            if (sy > 0) { n.y = s.y - n.h; n.ground = true; n.groundOn = s; } else n.y = s.y + s.h;
            res.hitY = true;
          }
          if (sy > 0) for (const p of plats) {
            if (p !== n && bottom <= p.y + 0.5 && n.y + n.h >= p.y && n.x + n.w > p.x && n.x < p.x + p.w) { n.y = p.y - n.h; n.ground = true; n.groundOn = p; res.hitY = true; }
          }
        }
      }
      if (res.hitX && !isPush) n.vx = 0;
      if (res.hitY && !isPush) n.vy = 0;
      return res;
    }
    // ---------- players and controllers ----------
    // A thing can be played by anyone (every key and controller) or by player 1-4. While a thing moves,
    // `scope` is its player, and every key check turns into that player's keys and controller:
    // player 1 = WASD + F/Space + G (controller 1), player 2 = arrows + K/Enter + L (controller 2),
    // players 3 and 4 = controllers 3 and 4. Key names mean an action: Left/A = left, Space = button A, ...
    let scope = 0;
    function keysFor(k, p) {
      const m = SEM[k];
      if (!p) return m ? [k].concat(PADALL[m]) : [k];
      if (!m) return [k];
      return (PKEYS[p][m] || []).concat(PADSEM[m].map(b => 'pad' + p + ':' + b));
    }
    const keyDown = (...ks) => ks.some(k => keysFor(k, scope).some(q => held[q]));
    const keyHit = (...ks) => ks.some(k => keysFor(k, scope).some(q => pressed[q]));
    // Which player plays a thing (0 = anyone). A fighter's "Who controls it" wins.
    function playerOf(n) {
      const f = n.t._p.fighter;
      if (f) { const k = fighterKind(f); return k === 'p1' ? 1 : k === 'p2' ? 2 : k === 'p3' ? 3 : k === 'p4' ? 4 : k === 'cpu' ? -1 : (Number(n.t.player) || 0); }
      return Number(n.t.player) || 0;
    }
    const padIn = p => !!pads[p];
    // Player 3 and 4 things wait (hidden) until their controller is plugged in.
    const needPad = t => !t._p.fighter && Number(t.player) >= 3 ? Number(t.player) : 0;
    function nearest(n, name) {
      let best = null, bd = Infinity;
      if (name) inst.forEach(o => {
        if (o.name !== name || o.dead || o === n) return;
        const dx = o.x + o.w / 2 - (n.x + n.w / 2), dy = o.y + o.h / 2 - (n.y + n.h / 2), d = dx * dx + dy * dy;
        if (d < bd) { bd = d; best = { o, dx, dy, d: Math.sqrt(d) }; }
      });
      return best;
    }
    function onLadder(n) { return inst.some(l => !l.dead && !l.hidden && l.t._p.ladder && overlap(n, l)); }
    function launchShot(n, shotThing, vx, vy) {
      const shot = spawn(shotThing, 0, 0);
      shot.x = n.x + n.w / 2 - shot.w / 2; shot.y = n.y + n.h / 2 - shot.h / 2;
      shot.vx = vx; shot.vy = vy; shot.flip = vx < 0; shot.st.launched = true; shot.sx = shot.x; shot.sy = shot.y;
      shot.st.wallStop = inst.some(i => i.t._p.fps3d && !i.dead); // in 3D, shots stop at walls
      return shot;
    }

    function runLike(n, s, dt, auto) {
      const sp = (Number(s.speed) || 260) * (n.st.boostT > 0 ? n.st.boostK || 1.8 : 1), grav = Number(s.gravity) || 1500, jumpP = Number(s.jump) || 560;
      const ice = n.groundOn && n.groundOn.t._p.slippery;
      let dir = auto ? 1 : (keyDown('Right', 'D') ? 1 : 0) - (keyDown('Left', 'A') ? 1 : 0);
      if (n.st.wallLock > 0) { n.st.wallLock -= dt; dir = 0; }
      if (n.st.knockT > 0) { n.st.knockT -= dt; dir = 0; }
      const accel = n.st.knockT > 0 ? 0 : ice ? 2.2 : (n.ground ? 16 : 9);
      if (!n.st.wallLock || n.st.wallLock <= 0) n.vx += (dir * sp - n.vx) * Math.min(1, dt * accel);
      if (Math.abs(n.vx) < 1 && !dir && !ice) n.vx = 0;
      if (dir) n.flip = dir < 0;
      // Ladders: Up and Down climb.
      const ladder = n.t._p.platformer && onLadder(n);
      if (ladder && (keyDown('Up', 'W', 'Down', 'S') || n.st.climb)) {
        n.st.climb = true;
        const lp = inst.find(l => l.t._p.ladder && overlap(n, l)).t._p.ladder;
        n.vy = ((keyDown('Down', 'S') ? 1 : 0) - (keyDown('Up', 'W') ? 1 : 0)) * (Number(lp.speed) || 160);
        if (keyHit('Space')) { n.st.climb = false; n.vy = -jumpP * 0.8; n.st.jumped = true; }
        moveCollide(n, n.vx * dt, n.vy * dt);
        return;
      }
      n.st.climb = false;
      if (n.st.inWater) {
        // Swimming: sink slowly, every jump press swims up a bit.
        const wp = n.st.inWater.t._p.water, sink = Number(wp.sink) || 120;
        if (keyHit('Up', 'W', 'Space') || (auto && mouse.clicked)) { n.vy = -(Number(wp.swim) || 300); n.st.jumped = true; burst('bubbles', center(n).x, center(n).y, 3); }
        n.vy = Math.min(n.vy + grav * 0.3 * dt, sink);
        n.vx *= 0.97;
        moveCollide(n, n.vx * 0.7 * dt, n.vy * dt);
        n.st.air = 0; n.st.coyote = 0.1;
        return;
      }
      if (n.ground) n.st.air = 0;
      n.st.coyote = n.ground ? 0.1 : (n.st.coyote || 0) - dt;
      const jumpKey = auto ? keyHit('Up', 'W', 'Space') || mouse.clicked : keyHit('Up', 'W', 'Space');
      n.st.buf = jumpKey ? 0.12 : (n.st.buf || 0) - dt;
      if (n.st.buf > 0 && n.st.coyote > 0) { n.vy = -jumpP; n.st.buf = 0; n.st.coyote = 0; n.st.jumped = true; }
      else if (jumpKey && !n.ground && s.wallJump && n.st.wall && n.st.wallT > 0) { n.vy = -jumpP; n.vx = -n.st.wall * sp * 1.3; n.flip = n.st.wall > 0; n.st.wallLock = 0.16; n.st.buf = 0; n.st.jumped = true; }
      else if (jumpKey && !n.ground && n.st.coyote <= 0 && (n.st.air || 0) < (Number(s.extraJumps) || 0)) { n.st.air = (n.st.air || 0) + 1; n.vy = -jumpP * 0.9; n.st.buf = 0; n.st.jumped = true; burst('dust', center(n).x, n.y + n.h, 6); }
      if (!keyDown('Up', 'W', 'Space') && !(auto && mouse.down) && n.vy < 0) n.vy += grav * dt * 1.2;
      n.vy = Math.min(n.vy + grav * dt, 1100);
      if (n.t._p.glide && !n.ground && n.vy > 0 && (keyDown('Up', 'W', 'Space') || (auto && mouse.down))) { n.vy = Math.min(n.vy, Number(n.t._p.glide.fall) || 90); n.st.gliding = true; } else n.st.gliding = false;
      if (n.st.dashT > 0) { n.vy = 0; }
      const r = moveCollide(n, n.vx * dt, n.vy * dt);
      n.st.wallT = (n.st.wallT || 0) - dt;
      if (r.hitX && !n.ground) { n.st.wall = r.wall; n.st.wallT = 0.12; if (s.wallJump && n.vy > 120) n.vy = 120; }
      if (auto && r.hitX) n.vx = 0;
    }

    // First-person 3D: turn with Left/Right (or the mouse), walk with Up/Down or W/S, step sideways with A/D.
    function move3D(n, s, dt) {
      const sp = (Number(s.speed) || 190) * (n.st.boostT > 0 ? n.st.boostK || 1.8 : 1) * (n.st.inWater ? 0.6 : 1), tr = Number(s.turn) || 150;
      n.angle = ((n.angle + ((keyDown('Right') ? 1 : 0) - (keyDown('Left') ? 1 : 0)) * tr * dt) % 360 + 360) % 360;
      const a = n.angle * Math.PI / 180, fwd = (keyDown('Up', 'W') ? 1 : 0) - (keyDown('Down', 'S') ? 1 : 0), side = (keyDown('D') ? 1 : 0) - (keyDown('A') ? 1 : 0);
      let vx = Math.cos(a) * fwd - Math.sin(a) * side, vy = Math.sin(a) * fwd + Math.cos(a) * side;
      const l = Math.hypot(vx, vy); if (l > 1) { vx /= l; vy /= l; }
      if (n.st.knockT > 0) { n.st.knockT -= dt; n.vx *= 0.9; n.vy *= 0.9; } else { n.vx = vx * sp; n.vy = vy * sp; }
      n.face = { x: Math.cos(a), y: Math.sin(a) };
      moveCollide(n, n.vx * dt, n.vy * dt);
      n.st.bobT = (n.st.bobT || 0) + (fwd || side ? dt : 0);
    }
    // Which way a thing is facing, as a unit vector (for swords and pictures).
    function facing(n) {
      const P = n.t._p;
      if (P.fps3d || P.car || P.aiRacer || P.aim || (P.topdown && P.topdown.turn)) { const r = n.angle * Math.PI / 180; return { x: Math.cos(r), y: Math.sin(r) }; }
      if ((P.topdown || P.grid) && (n.face.x || n.face.y)) { const l = Math.hypot(n.face.x, n.face.y) || 1; return { x: n.face.x / l, y: n.face.y / l }; }
      return { x: n.flip ? -1 : 1, y: 0 };
    }
    // ---------- racing ----------
    const gateNo = gt => Math.max(1, Math.round(Number(gt.t._p.raceGate.order) || 1));
    const isKart = n => !n.dead && !!(n.t._p.car || n.t._p.aiRacer);
    const angDiff = (a, b) => ((a - b) % 360 + 540) % 360 - 180;
    function nextGate(n) {
      const want = n.st.next || 1, c = center(n);
      let best = null, bd = Infinity;
      for (const gt of race.gates) { if (gateNo(gt) !== want) continue; const d = Math.hypot(center(gt).x - c.x, center(gt).y - c.y); if (d < bd) { bd = d; best = gt; } }
      return best ? { gt: best, d: bd } : null;
    }
    function raceProgress(n) { if (n.st.place) return 1e9 - n.st.place; const ng = nextGate(n); return (n.st.crossed || 0) * 100000 - (ng ? ng.d : 0); }
    function racePlace(n) { const me = raceProgress(n); return 1 + inst.filter(o => o !== n && isKart(o) && !o.hidden && raceProgress(o) > me).length; }
    const ordinal = k => k + (k % 10 === 1 && k % 100 !== 11 ? 'st' : k % 10 === 2 && k % 100 !== 12 ? 'nd' : k % 10 === 3 && k % 100 !== 13 ? 'rd' : 'th');
    function raceStep(dt) {
      if (!race) return;
      if (race.count > -1) {
        const before = Math.ceil(race.count - 0.5); race.count -= dt; const after = Math.ceil(race.count - 0.5);
        if (after !== before && before > 0) sfx(after > 0 ? 'beep' : 'powerup');
      }
      const me = inst.find(n => n.t._player && isKart(n));
      if (race.count <= 0 && !(me && me.st.place)) race.time = (race.time || 0) + dt;
      for (const n of inst) {
        if (!isKart(n) || n.st.place) continue;
        const st = n.st;
        if (st.lap == null) { st.lap = 0; st.next = 1; st.crossed = 0; }
        if (st.lastGate && !race.gates.some(gt => gt.uid === st.lastGate && overlap(n, gt))) st.lastGate = null;
        for (const gt of race.gates) {
          if (gateNo(gt) !== st.next || gt.uid === st.lastGate || !overlap(n, gt)) continue;
          st.lastGate = gt.uid;
          if (gateNo(gt) === 1) {
            if (st.lap >= race.laps) {
              st.place = ++race.order; finishedNow.push(n);
              if (n.t._player) {
                sfx('yay');
                const humans = new Set(inst.filter(o => o.t._player && isKart(o) && !o.hidden).map(playerOf));
                if (!race.first || race.first.t._p.raceGate.end !== 'nothing (I will use a rule)') {
                  // With two or more people racing, the first of them over the line wins.
                  if (humans.size > 1) api.win((st.place === 1 ? '🏆 ' : '🏁 ') + shownName(n) + ' beat the other players!' + (st.place === 1 ? '' : '\n(' + ordinal(st.place) + ' place)'));
                  else if (st.place === 1) api.win('🏆 You won the race!'); else api.gameOver('You came ' + ordinal(st.place) + '!\nTry again for 1st place.');
                }
              }
              break;
            }
            st.lap++;
            if (n.t._player && st.lap > 1) { msg = { text: st.lap === race.laps ? 'Final lap!' : 'Lap ' + st.lap, t: 1.3 }; sfx('powerup'); }
          }
          st.crossed++; st.next = gateNo(gt) >= race.G ? 1 : gateNo(gt) + 1;
          break;
        }
      }
    }
    // A computer driver: steers like a car toward the next checkpoint (or the nearest kart in battle mode).
    function aiDrive(n, s, dt) {
      const skill = s.skill === 'easy' ? 0.8 : s.skill === 'hard' ? 1.04 : 0.93;
      const max = (Number(s.speed) || 320) * skill * (n.st.boostT > 0 ? n.st.boostK || 1.8 : 1);
      const battleMode = /battle/.test(s.mode || '');
      let v = n.st.v || 0;
      if (race && race.count > 0) { n.st.v = 0; return; }
      if (n.st.spin > 0) { n.st.spin -= dt; n.angle += 720 * dt; v *= Math.pow(0.1, dt); }
      else {
        let tx = null, ty = null;
        if (battleMode) {
          // No power-up yet? Go and get one. Otherwise hunt a kart that is not right on top of us.
          const dist = o => Math.hypot(center(o).x - center(n).x, center(o).y - center(n).y);
          let best = null, bd = Infinity;
          if (!n.st.held) inst.forEach(o => { if (!o.t._p.itemBox || o.dead || o.st.off > 0) return; const d = dist(o); if (d < bd) { bd = d; best = o; } });
          if (!best) {
            const prey = inst.filter(o => o !== n && !o.hidden && (isKart(o) || (o.t._player && !o.dead)));
            prey.forEach(o => { const d = dist(o) + (d0 => d0 < 120 ? 2000 : 0)(dist(o)) - (o.t._player ? 150 : 0); if (d < bd) { bd = d; best = o; } });
          }
          if (best) { tx = center(best).x; ty = center(best).y; }
        } else if (race && !n.st.place) {
          const ng = nextGate(n);
          if (ng) { const gt = ng.gt, c = center(gt), off = ((n.uid * 37) % 60 - 30) / 100; tx = c.x + (gt.w > gt.h ? gt.w * off : 0); ty = c.y + (gt.h >= gt.w ? gt.h * off : 0); }
        }
        if (tx == null) v *= Math.pow(0.3, dt);
        else {
          const c = center(n);
          let want = Math.atan2(ty - c.y, tx - c.x) * 180 / Math.PI;
          const blocked = (deg, dist) => { const r = deg * Math.PI / 180; return pointBlocked(c.x + Math.cos(r) * dist, c.y + Math.sin(r) * dist); };
          if (blocked(n.angle, 64)) { const l = !blocked(n.angle - 45, 64), r = !blocked(n.angle + 45, 64); want = n.angle + (l && !r ? -70 : r && !l ? 70 : angDiff(want, n.angle) < 0 ? -70 : 70); }
          const diff = angDiff(want, n.angle), tr = (Number(s.turn) || 190) * dt;
          n.angle += clamp(diff, -tr, tr);
          const target = max * (1 - Math.min(0.6, Math.abs(diff) / 150));
          v += (target - v) * Math.min(1, dt * 1.8);
        }
        if (n.st.backT > 0) { n.st.backT -= dt; v = -max * 0.35; n.angle += 100 * dt * (n.uid % 2 ? 1 : -1); }
      }
      const rad = n.angle * Math.PI / 180, ox = n.x, oy = n.y;
      n.vx = Math.cos(rad) * v; n.vy = Math.sin(rad) * v;
      const r = moveCollide(n, n.vx * dt, n.vy * dt);
      if (r.hitX || r.hitY) v *= 0.5;
      const moved = Math.hypot(n.x - ox, n.y - oy);
      n.st.stuck = !(n.st.backT > 0) && !(n.st.spin > 0) && moved < max * dt * 0.15 ? (n.st.stuck || 0) + dt : 0;
      if (n.st.stuck > 0.7) { n.st.backT = 0.6; n.st.stuck = 0; }
      n.st.v = v; n.face = { x: Math.cos(rad), y: Math.sin(rad) };
    }
    // Using a power-up from a box: players press its key, computer drivers wait for a good moment.
    function useHeld(n) {
      const h = n.st.held;
      if (race && race.count > 0) return;
      let go = false;
      if (n.t._player) go = keyHit(h.key);
      else {
        const age = clock - h.t0;
        if (h.boost) go = age > 0.6 + (n.uid % 5) * 0.3;
        else {
          const f = n.angle;
          go = age > 5 || (age > 0.4 && inst.some(o => o !== n && !o.hidden && (isKart(o) || (o.t._player && !o.dead)) && Math.hypot(center(o).x - center(n).x, center(o).y - center(n).y) < 520 && Math.abs(angDiff(Math.atan2(center(o).y - center(n).y, center(o).x - center(n).x) * 180 / Math.PI, f)) < 18));
        }
      }
      if (!go) return;
      n.st.held = null;
      if (h.boost) { n.st.boostT = 1.6; n.st.boostK = 1.7; sfx('powerup'); return; }
      const f = facing(n), sp = 560 + Math.abs(n.st.v || 0), shot = launchShot(n, h.t, f.x * sp, f.y * sp);
      shot.x += f.x * (n.w / 2 + shot.w / 2 + 6); shot.y += f.y * (n.h / 2 + shot.h / 2 + 6);
      shot.angle = n.angle; shot.st.owner = n.uid; shot.st.kartShot = true; shot.st.wallStop = true;
      sfx('laser');
    }
    // Shots from power-up boxes and fighters' special moves.
    function kartShots() {
      for (const sh of inst) {
        if (sh.dead || !(sh.st.kartShot || sh.st.fShot)) continue;
        for (const k of inst) {
          if (k === sh || k.uid === sh.st.owner || k.dead || k.hidden || !overlap(sh, k)) continue;
          if (sh.st.fShot) {
            if (!k.t._p.fighter || k.st.inv > 0) continue;
            sh.dead = true; hitFighter(k, 6, Math.sign(sh.vx) || 1, -0.45, 0.8);
            break;
          }
          if (!(isKart(k) || k.t._player)) continue;
          sh.dead = true; burst('explosion', center(k).x, center(k).y, 14); sfx('boom'); shakeT = Math.max(shakeT, 0.2);
          k.st.spin = 0.9; k.st.v = (k.st.v || 0) * 0.2;
          if (k.t._p.health) hurtInst(k, 1, sh, false);
          break;
        }
      }
    }

    // In 3D, cars are drawn from behind: a little kart in the main colour of their picture.
    const kartCols = {};
    function kartColor(key) {
      if (kartCols[key]) return kartCols[key];
      let col = '#e43b44';
      try {
        const img = A.get(key, project);
        if (img && img.getContext) {
          const d = img.getContext('2d').getImageData(0, 0, img.width, img.height).data, count = {};
          for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; const r = d[i], g2 = d[i + 1], b = d[i + 2], mx = Math.max(r, g2, b), mn = Math.min(r, g2, b); if (mx < 70 || mn > 200 || mx - mn < 40) continue; const k = r + ',' + g2 + ',' + b; count[k] = (count[k] || 0) + 1; }
          const best = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
          if (best) col = 'rgb(' + best + ')';
        }
      } catch (e) { /* keep red */ }
      return (kartCols[key] = col);
    }
    function drawKartBack(sg, col, n) {
      const spin = n.st.spin > 0 ? Math.sin(clock * 30) * 4 : 0;
      sg.save(); sg.translate(32 + spin, 0);
      sg.fillStyle = '#1d1b2e'; sg.fillRect(-30, 24, 13, 16); sg.fillRect(17, 24, 13, 16); // wheels
      sg.fillStyle = col; sg.beginPath(); sg.moveTo(-24, 34); sg.lineTo(-20, 14); sg.lineTo(20, 14); sg.lineTo(24, 34); sg.closePath(); sg.fill();
      sg.fillStyle = 'rgba(0,0,0,.25)'; sg.fillRect(-24, 30, 48, 4);
      sg.fillStyle = '#ff5050'; sg.fillRect(-21, 22, 7, 5); sg.fillRect(14, 22, 7, 5); // tail lights
      sg.fillStyle = col; sg.fillRect(-26, 8, 52, 5); sg.fillStyle = 'rgba(0,0,0,.35)'; sg.fillRect(-26, 12, 52, 1); // spoiler
      sg.fillStyle = '#f2f2f2'; sg.beginPath(); sg.arc(0, 9, 8, 0, Math.PI * 2); sg.fill(); // helmet
      sg.fillStyle = '#3e7bd6'; sg.fillRect(-6, 6, 12, 3);
      if (n.st.boostT > 0) { sg.fillStyle = 'rgba(255,200,60,.9)'; sg.beginPath(); sg.arc(-8, 37, 3 + Math.random() * 2, 0, Math.PI * 2); sg.arc(8, 37, 3 + Math.random() * 2, 0, Math.PI * 2); sg.fill(); }
      sg.restore();
    }

    // ---------- fighters ----------
    const FKEYS = {
      you: { L: ['Left', 'A'], R: ['Right', 'D'], U: ['Up', 'W'], D: ['Down', 'S'], hit: ['Space', 'J'], sp: ['K'] },
      p1: { L: ['A'], R: ['D'], U: ['W'], D: ['S'], hit: ['F'], sp: ['G'] },
      p2: { L: ['Left'], R: ['Right'], U: ['Up'], D: ['Down'], hit: ['K'], sp: ['L'] },
    };
    // Players 3 and 4 are the computer until their controller is plugged in.
    const fighterKind = s => { const c = s.controls || 'you'; return /^computer/.test(c) ? 'cpu' : /^player 1/.test(c) ? 'p1' : /^player 2/.test(c) ? 'p2' : /^player 3/.test(c) ? (padIn(3) ? 'p3' : 'cpu') : /^player 4/.test(c) ? (padIn(4) ? 'p4' : 'cpu') : 'you'; };
    const fighters = () => inst.filter(i => i.t._p.fighter && !i.dead);
    function fight(n, s, dt) {
      const st = n.st;
      if (st.stocks == null) { st.stocks = Math.max(1, Math.round(Number(s.stocks) || 3)); st.dmg = 0; st.jumps = 0; }
      const kind = fighterKind(s);
      let inp;
      if (kind === 'cpu') inp = fighterAI(n, s, dt);
      else {
        // Keyboard keys for this fighter, plus a controller: stick or d-pad moves, A or up jumps, X or Y hits, B special.
        const K = FKEYS[kind] || { L: [], R: [], U: [], D: [], hit: [], sp: [] }, pn = { p1: 1, p2: 2, p3: 3, p4: 4 }[kind] || (Number(n.t.player) || 0);
        const pk = (b, src) => (pn ? ['pad' + pn + ':' + b] : [1, 2, 3, 4].map(i => 'pad' + i + ':' + b)).some(q => src[q]);
        const kd = ks => ks.some(k => held[k]), kh = ks => ks.some(k => pressed[k]);
        inp = { dir: (kd(K.R) || pk('R', held) ? 1 : 0) - (kd(K.L) || pk('L', held) ? 1 : 0), jump: kh(K.U) || pk('U', pressed) || pk('A', pressed), up: kd(K.U) || pk('U', held), down: kd(K.D) || pk('D', held), hit: kh(K.hit) || pk('X', pressed) || pk('Y', pressed), sp: kh(K.sp) || pk('B', pressed) };
      }
      const sp = Number(s.speed) || 270, grav = Number(s.gravity) || 1700, jp = Number(s.jump) || 640;
      if (st.inv > 0) st.inv -= dt;
      if (st.stun > 0) { st.stun -= dt; inp = { dir: 0 }; n.vx *= Math.pow(0.45, dt); }
      else n.vx += ((inp.dir || 0) * sp - n.vx) * Math.min(1, dt * (n.ground ? 14 : 5));
      if (inp.dir) n.flip = inp.dir < 0;
      if (n.ground) st.jumps = 0;
      if (inp.jump) {
        if (n.ground) { n.vy = -jp; n.st.jumped = true; }
        else if (st.jumps < 1) { st.jumps++; n.vy = -jp * 0.9; n.st.jumped = true; burst('dust', center(n).x, n.y + n.h, 6); }
      }
      if (inp.down && !n.ground && n.vy > -100) n.vy += grav * dt * 1.2;
      n.vy = Math.min(n.vy + grav * dt, 1400);
      if (st.dashT > 0) { st.dashT -= dt; n.vx = (n.flip ? -1 : 1) * 720; n.vy = Math.min(n.vy, 60); }
      moveCollide(n, n.vx * dt, n.vy * dt);
      if (inp.down && n.ground && n.groundOn && n.groundOn.t._p.platform) { n.y += 8; n.ground = false; }
      st.atkCool = (st.atkCool || 0) - dt; st.spCool = (st.spCool || 0) - dt;
      if (inp.hit && st.atkCool <= 0) { st.atkT = 0.16; st.atkCool = 0.32; st.atkUp = !!inp.up; st.atkHit = new Set(); sfx('swoosh'); }
      if (inp.sp && st.spCool <= 0) {
        st.spCool = 0.9;
        if (s.$special) { const d = n.flip ? -1 : 1, sh = launchShot(n, s.$special, d * 560, 0); sh.st.owner = n.uid; sh.st.fShot = true; sh.x += d * (n.w / 2 + 6); sh.flip = d < 0; sfx('laser'); }
        else { st.dashT = 0.16; st.atkT = 0.2; st.atkUp = false; st.atkHit = new Set(); st.dashHit = true; sfx('swoosh'); }
      }
      if (st.atkT > 0) {
        st.atkT -= dt;
        const d = n.flip ? -1 : 1, reach = 34, cx = n.x + n.w / 2;
        const box = st.atkUp ? { x: n.x - 6, y: n.y - reach, w: n.w + 12, h: reach + n.h * 0.4 } : { x: d > 0 ? cx : cx - n.w / 2 - reach, y: n.y + n.h * 0.15, w: n.w / 2 + reach, h: n.h * 0.7 };
        st.atkBox = box;
        for (const o of fighters()) {
          if (o === n || st.atkHit.has(o.uid) || o.st.inv > 0 || !overlap(box, o)) continue;
          st.atkHit.add(o.uid);
          const pw = Math.max(0.2, Number(s.power) || 1);
          hitFighter(o, (st.dashHit ? 11 : 8 + Math.random() * 3) * pw, st.atkUp ? 0.2 * d : d, st.atkUp ? -1 : -0.55, pw);
        }
        if (st.atkT <= 0) st.dashHit = false;
      }
      if (n.y > level.h + 160 || n.y < -700 || n.x < -260 || n.x > level.w + 260) koFighter(n);
    }
    function hitFighter(o, dmg, dx, dy, pw) {
      const wt = Math.max(0.3, Number(o.t._p.fighter.weight) || 1);
      o.st.dmg = (o.st.dmg || 0) + Math.round(dmg);
      const kb = (110 + o.st.dmg * 6) * pw / wt, l = Math.hypot(dx, dy) || 1;
      o.vx = dx / l * kb; o.vy = dy / l * kb - 80; o.ground = false;
      o.st.stun = 0.1 + o.st.dmg / 350; o.st.flashT = 0.12;
      burst('stars', center(o).x, center(o).y, 8); sfx('hit'); shakeT = Math.max(shakeT, 0.08 + o.st.dmg / 1500);
    }
    function koFighter(n) {
      const st = n.st, cx = clamp(center(n).x, 20, level.w - 20), cy = clamp(center(n).y, 20, level.h - 20);
      burst('explosion', cx, cy, 24); sfx('boom'); shakeT = Math.max(shakeT, 0.35);
      st.stocks--;
      if (st.stocks > 0) { n.x = n.sx; n.y = n.sy; n.vx = 0; n.vy = 0; st.dmg = 0; st.inv = 2; st.stun = 0; st.dashT = 0; return; }
      n.dead = true;
      const left = fightRoster.filter(i => !i.dead);
      if (fightRoster.length >= 2 && left.length <= 1) {
        const w = left[0], humans = fightRoster.some(i => fighterKind(i.t._p.fighter) !== 'cpu'), text = (w ? shownName(w) : 'Nobody') + ' wins!';
        if (w && fighterKind(w.t._p.fighter) === 'cpu' && humans) api.gameOver(text); else api.win(text);
      }
    }
    function fighterAI(n, s, dt) {
      const st = n.st, lv = s.skill === 'easy' ? 0 : s.skill === 'hard' ? 2 : 1, inp = st.ai || (st.ai = { dir: 0 });
      inp.jump = false; inp.hit = false; inp.sp = false;
      st.think = (st.think || 0) - dt;
      if (st.think > 0) return Object.assign({}, inp);
      st.think = [0.26, 0.16, 0.09][lv];
      const c = center(n), main = solids.reduce((a, b) => (!a || b.w > a.w ? b : a), null);
      if (!main) return Object.assign({}, inp);
      inp.down = false; inp.up = false;
      const off = c.x < main.x + 6 || c.x > main.x + main.w - 6;
      if (off && (n.y + n.h > main.y - 4 || !n.ground)) {
        // get back to the stage
        inp.dir = c.x < main.x + main.w / 2 ? 1 : -1;
        if (n.vy > -60 && (n.ground || st.jumps < 1)) inp.jump = true;
        else if (lv >= 1 && !s.$special && n.y > main.y && st.spCool <= 0) { n.flip = inp.dir < 0; inp.sp = true; }
        return Object.assign({}, inp);
      }
      let tgt = null, bd = Infinity;
      fighters().forEach(o => { if (o === n) return; const d = Math.hypot(center(o).x - c.x, center(o).y - c.y); if (d < bd) { bd = d; tgt = o; } });
      if (!tgt) { inp.dir = 0; return Object.assign({}, inp); }
      const tc = center(tgt), dx = tc.x - c.x, dy = tc.y - c.y;
      inp.dir = Math.abs(dx) > 36 ? Math.sign(dx) : 0;
      if (inp.dir && n.ground) { const ahead = c.x + inp.dir * 40; if (ahead < main.x + 8 || ahead > main.x + main.w - 8) inp.dir = 0; }
      if (dy < -70 && n.ground && Math.random() < 0.45 + lv * 0.2) inp.jump = true;
      if (dy > 70 && n.ground && n.groundOn && n.groundOn.t._p.platform) inp.down = true;
      if (Math.abs(dx) < n.w / 2 + 40 && Math.abs(dy) < 60) {
        n.flip = dx < 0;
        if (Math.random() < [0.4, 0.65, 0.9][lv]) { inp.hit = true; inp.up = dy < -30 || ((tgt.st.dmg || 0) > 90 && Math.random() < 0.3); }
      } else if (s.$special && Math.abs(dy) < 40 && Math.abs(dx) > 150 && Math.random() < [0.08, 0.18, 0.3][lv]) { n.flip = dx < 0; inp.sp = true; }
      if (n.ground && Math.random() < 0.03 * (lv + 1)) inp.jump = true;
      return Object.assign({}, inp);
    }

    const SWING = 0.26; // seconds a sword swing lasts
    // The weapon in its hand: held at its side, or sweeping at angle `swingA` during a swing.
    function drawSword(n, s, swingA, alpha) {
      const art = s.weapon == null ? 'sword' : s.weapon;
      if (!art || n.hidden) return;
      const img = A.get(art, project);
      if (!img) return;
      const body = Math.max(n.w, n.h), c = center(n), d = swingA == null ? facing(n) : null;
      const a = swingA == null ? Math.atan2(d.y, d.x) - (d.y < -0.5 ? 0.5 : 0.9) : swingA;
      // length from the hand to the tip: longer when swinging, so it matches the reach
      const len = swingA == null ? body * 0.8 : body * 0.45 + (Number(s.reach) || 44) * 0.9;
      const side = len / Math.SQRT2, grip = side * 0.12;
      let px = c.x, py = c.y + body * 0.08;
      if (swingA == null) { px += Math.cos(a + 1.4) * body * 0.28; py += Math.sin(a + 1.4) * body * 0.28; }
      else { px += Math.cos(a) * body * 0.18; py += Math.sin(a) * body * 0.18; }
      g.save(); g.globalAlpha = alpha == null ? 1 : alpha; g.imageSmoothingEnabled = false;
      g.translate(px, py); g.rotate(a + Math.PI / 4); // library swords point up-right, so turn them to point along `a`
      g.drawImage(img, -grip, -side + grip, side, side);
      g.restore();
    }
    const isEnemy = o => !o.t._player && (o.t._p.hurts || o.t._p.health || o.t._p.breakable || o.t._p.stomp || o.t._p.battle || o.t._p.chase);
    function swing(n, dt) {
      const s = n.t._p.attack;
      n.st.atkCool = (n.st.atkCool || 0) - dt;
      if (n.st.atkT > 0) n.st.atkT -= dt;
      if (keyHit(s.key || 'Space') && n.st.atkCool <= 0) {
        n.st.atkCool = Math.max(0.1, Number(s.wait) || 0.35); n.st.atkT = SWING; n.st.atkHit = new Set(); n.st.atkDir = facing(n);
        if (s.sound) sfx(s.sound, project);
      }
      if (!(n.st.atkT > 0)) return;
      const d = n.st.atkDir, reach = Number(s.reach) || 44, c = center(n), size = Math.max(n.w, n.h) * 0.6 + reach * 0.6;
      const bx = c.x + d.x * (Math.max(n.w, n.h) / 2 + reach / 2) - size / 2, by = c.y + d.y * (Math.max(n.w, n.h) / 2 + reach / 2) - size / 2;
      n.st.atkBox = { x: bx, y: by, w: size, h: size };
      inst.forEach(o => {
        if (o === n || o.dead || o.hidden || n.st.atkHit.has(o.uid) || !overlap(n.st.atkBox, o)) return;
        if (s._hits ? o.name !== s._hits : !isEnemy(o)) return;
        n.st.atkHit.add(o.uid);
        const oc = center(o);
        if (o.t._p.battle && !battle) { startBattle(o, n, { first: Math.max(1, Number(s.damage) || 1) * 2 }); return; }
        if (o.t._p.health) { o.safeT = 0; hurtInst(o, Number(s.damage) || 1, n, true); }
        else { o.dead = true; burst('smoke', oc.x, oc.y, 10); }
        burst('sparkle', oc.x, oc.y, 6);
        if (o.dead && s.counter) counters[s.counter] = val(s.counter) + (Number(s.points) || 0);
      });
    }
    function levelUp(n) {
      const s = n.t._p.xp;
      if (!s.counter) return;
      const lv = Math.max(1, val(s.level) || 1), need = (Number(s.need) || 10) * (s.grows !== false ? lv : 1);
      if (val(s.counter) < need) return;
      counters[s.counter] = val(s.counter) - need;
      if (s.level) counters[s.level] = lv + 1;
      const extra = Number(s.health) || 0;
      if (n.maxhp) { n.maxhp += extra; n.hp = n.maxhp; syncHealth(n); }
      msg = { text: '⭐ Level up! ⭐\nLevel ' + (lv + 1), t: 2 }; sfx('powerup'); burst('stars', center(n).x, center(n).y, 24);
    }

    function movePowers(n, dt) {
      const P = n.t._p;
      if (n.safeT > 0) n.safeT -= dt;
      if (n.st.ambush) {
        const b = nearest(n, P.ambush._target);
        if (!b || b.d > (Number(P.ambush.range) || 150)) return;
        n.st.ambush = false; n.hidden = false; n.st.squash = 0.15;
        if (P.ambush.sound) sfx(P.ambush.sound, project);
        burst('smoke', center(n).x, center(n).y, 10);
      }
      n.st.inWater = waters.length ? waters.find(w => w !== n && overlap(n, w)) || null : null;
      if (n.st.boostT > 0) { n.st.boostT -= dt; if (Math.random() < 0.3) burst('stars', center(n).x, center(n).y, 1); }
      if (n.st.launched && !P.mover && !P.homing && !P.zigzag) {
        n.x += n.vx * dt; n.y += n.vy * dt;
        if (n.st.wallStop && solids.some(w => w !== n && overlap(n, w))) { n.dead = true; burst('dust', center(n).x, center(n).y, 5); }
        if (n.x < -300 || n.y < -300 || n.x > level.w + 300 || n.y > level.h + 300) n.dead = true;
      }
      if (P.dash) {
        const s = P.dash;
        n.st.dashCool = (n.st.dashCool || 0) - dt;
        if (keyHit(s.key || 'Shift') && n.st.dashCool <= 0) { n.st.dashT = Number(s.time) || 0.18; n.st.dashCool = Number(s.wait) || 0.7; n.st.dashDir = P.topdown && (n.face.x || n.face.y) ? n.face : { x: n.flip ? -1 : 1, y: 0 }; burst('dust', center(n).x, center(n).y, 8); }
      }
      if (n.st.dashT > 0) {
        n.st.dashT -= dt;
        const sp = Number(P.dash.speed) || 750, d = n.st.dashDir, l = Math.hypot(d.x, d.y) || 1;
        n.vx = d.x / l * sp; if (P.topdown) n.vy = d.y / l * sp;
        if (Math.random() < 0.5) burst(P.trail ? P.trail.effect : 'dust', center(n).x, center(n).y, 1);
      }
      if (n.st.encCool > 0) n.st.encCool -= dt;
      if (P.itemBox && n.st.off > 0) n.st.off -= dt;
      if (n.st.held) useHeld(n);
      if (P.fps3d && !P.car) move3D(n, P.fps3d, dt);
      else if (P.fighter) fight(n, P.fighter, dt);
      else if (P.aiRacer) aiDrive(n, P.aiRacer, dt);
      else if (P.platformer) runLike(n, P.platformer, dt, false);
      else if (P.runner) runLike(n, P.runner, dt, true);
      else if (P.topdown) {
        const sp = (Number(P.topdown.speed) || 220) * (n.st.boostT > 0 ? n.st.boostK || 1.8 : 1) * (n.st.inWater ? 0.6 : 1);
        let dx = (keyDown('Right', 'D') ? 1 : 0) - (keyDown('Left', 'A') ? 1 : 0);
        let dy = (keyDown('Down', 'S') ? 1 : 0) - (keyDown('Up', 'W') ? 1 : 0);
        if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
        if (!(n.st.dashT > 0) && !(n.st.knockT > 0)) { n.vx = dx * sp; n.vy = dy * sp; }
        if (n.st.knockT > 0) { n.st.knockT -= dt; n.vx *= 0.9; n.vy *= 0.9; }
        if (dx || dy) { n.face = { x: dx, y: dy }; if (P.topdown.turn) n.angle = Math.atan2(dy, dx) * 180 / Math.PI; }
        if (dx && !P.topdown.turn) n.flip = dx < 0;
        moveCollide(n, n.vx * dt, n.vy * dt);
      } else if (P.flap) {
        const s = P.flap;
        if (keyHit('Space', 'Up', 'W') || mouse.clicked) { n.vy = -(Number(s.flap) || 420); n.st.jumped = true; }
        n.vy = Math.min(n.vy + (Number(s.gravity) || 1300) * dt, 1000);
        n.vx = Number(s.speed) || 0;
        if (s.tilt !== false) n.angle = clamp(n.vy / 12, -30, 70);
        moveCollide(n, n.vx * dt, n.vy * dt);
      } else if (P.spaceship) {
        const s = P.spaceship, turnS = Number(s.turn) || 240, th = Number(s.thrust) || 420, max = Number(s.max) || 420;
        n.angle += ((keyDown('Right', 'D') ? 1 : 0) - (keyDown('Left', 'A') ? 1 : 0)) * turnS * dt;
        const rad = (n.angle - 90) * Math.PI / 180;
        if (keyDown('Up', 'W')) { n.vx += Math.cos(rad) * th * dt; n.vy += Math.sin(rad) * th * dt; if (Math.random() < 0.4) burst('smoke', center(n).x - Math.cos(rad) * n.h / 2, center(n).y - Math.sin(rad) * n.h / 2, 1); }
        if (s.drag !== false) { n.vx *= Math.pow(0.6, dt); n.vy *= Math.pow(0.6, dt); }
        const v = Math.hypot(n.vx, n.vy); if (v > max) { n.vx *= max / v; n.vy *= max / v; }
        const keep = { vx: n.vx, vy: n.vy };
        const r = moveCollide(n, n.vx * dt, n.vy * dt);
        n.vx = r.hitX ? -keep.vx * 0.4 : keep.vx; n.vy = r.hitY ? -keep.vy * 0.4 : keep.vy;
      } else if (P.car) {
        const s = P.car, max = (Number(s.speed) || 340) * (n.st.boostT > 0 ? n.st.boostK || 1.8 : 1);
        let v = n.st.v || 0;
        if (race && race.count > 0) v = 0;
        else if (n.st.spin > 0) { n.st.spin -= dt; n.angle += 720 * dt; v *= Math.pow(0.1, dt); }
        else {
          if (n.st.boostT > 0) v += max * 2 * dt;
          if (keyDown('Up', 'W')) v += max * 1.4 * dt;
          else if (keyDown('Down', 'S')) v -= max * (v > 0 ? 2.5 : 1) * dt;
          else v *= Math.pow(0.35, dt);
          v = clamp(v, -max * 0.4, max);
          const steer = (keyDown('Right', 'D') ? 1 : 0) - (keyDown('Left', 'A') ? 1 : 0);
          n.angle += steer * (Number(s.turn) || 200) * dt * clamp(v / (max * 0.5), -1, 1);
        }
        const rad = n.angle * Math.PI / 180;
        n.vx = Math.cos(rad) * v; n.vy = Math.sin(rad) * v;
        const r = moveCollide(n, n.vx * dt, n.vy * dt);
        if (r.hitX || r.hitY) v *= -0.3;
        n.st.v = v;
      } else if (P.grid) {
        const s = P.grid, size = Number(s.size) || 48, sp = (Number(s.speed) || 8) * size;
        if (n.st.gx == null) { n.st.gx = n.x; n.st.gy = n.y; }
        const atX = Math.abs(n.x - n.st.gx) < 0.01, atY = Math.abs(n.y - n.st.gy) < 0.01;
        if (atX && atY) {
          const want = (k1, k2) => s.hold !== false ? keyDown(k1, k2) : keyHit(k1, k2);
          let dx = 0, dy = 0;
          if (want('Right', 'D')) dx = 1; else if (want('Left', 'A')) dx = -1; else if (want('Down', 'S')) dy = 1; else if (want('Up', 'W')) dy = -1;
          if (dx || dy) {
            n.face = { x: dx, y: dy }; if (dx) n.flip = dx < 0;
            const r = { x: n.x + dx * size, y: n.y + dy * size, w: n.w, h: n.h };
            const blocker = rectBlocked(r, n);
            if (!blocker || (blocker.t._p.pushable && !rectBlocked({ x: blocker.x + dx * size, y: blocker.y + dy * size, w: blocker.w, h: blocker.h }, blocker))) {
              if (blocker) { blocker.st.gx = blocker.x + dx * size; blocker.st.gy = blocker.y + dy * size; blocker.st.slide = true; }
              n.st.gx = r.x; n.st.gy = r.y;
            }
          }
        }
        n.vx = Math.sign(n.st.gx - n.x) * sp; n.vy = Math.sign(n.st.gy - n.y) * sp;
        n.x = Math.abs(n.st.gx - n.x) <= sp * dt ? n.st.gx : n.x + n.vx * dt;
        n.y = Math.abs(n.st.gy - n.y) <= sp * dt ? n.st.gy : n.y + n.vy * dt;
      } else if (P.mouse) {
        const s = P.mouse, tx = mouse.x - n.w / 2, ty = s.onlyX ? n.y : mouse.y - n.h / 2;
        const sp = Number(s.speed) || 0;
        if (!sp) { moveCollide(n, tx - n.x, ty - n.y); }
        else { const dx = tx - n.x, dy = ty - n.y, d = Math.hypot(dx, dy); if (d > 1) moveCollide(n, dx / d * Math.min(d, sp * dt), dy / d * Math.min(d, sp * dt)); }
      }
      if (P.pushable && n.st.slide) {
        const sp = 400;
        n.x = Math.abs(n.st.gx - n.x) <= sp * dt ? n.st.gx : n.x + Math.sign(n.st.gx - n.x) * sp * dt;
        n.y = Math.abs(n.st.gy - n.y) <= sp * dt ? n.st.gy : n.y + Math.sign(n.st.gy - n.y) * sp * dt;
        if (n.x === n.st.gx && n.y === n.st.gy) n.st.slide = false;
      } else if (P.pushable && P.pushable.gravity !== false) {
        n.vy = Math.min(n.vy + 1500 * dt, 1000);
        moveCollide(n, 0, n.vy * dt, null, true);
        if (n.ground) n.vy = 0;
      }
      if (P.patrol) {
        const s = P.patrol;
        if (n.st.dir == null) n.st.dir = -1;
        n.vx = n.st.dir * (Number(s.speed) || 90);
        if (s.gravity !== false) n.vy = Math.min(n.vy + 1500 * dt, 1000); else n.vy = 0;
        const r = moveCollide(n, n.vx * dt, n.vy * dt);
        let turn = r.hitX;
        const dist = Number(s.distance) || 0;
        if (dist > 0 && Math.abs(n.x - n.sx) >= dist && Math.sign(n.x - n.sx) === n.st.dir) turn = true;
        if (s.gravity !== false && n.ground) {
          const px = n.st.dir > 0 ? n.x + n.w + 2 : n.x - 2;
          if (!pointBlocked(px, n.y + n.h + 4)) turn = true;
        }
        if ((n.st.dir < 0 && n.x <= 0) || (n.st.dir > 0 && n.x + n.w >= level.w)) turn = true;
        if (turn) n.st.dir *= -1;
        n.flip = n.st.dir < 0;
      }
      if (P.chase) {
        const s = P.chase, sp = Number(s.speed) || 80;
        const b = nearest(n, s._target);
        const range = Number(s.range) || 0;
        const go = b && (!range || b.d <= range);
        if (s.gravity) {
          n.vx = go ? Math.sign(b.dx) * sp : 0;
          n.vy = Math.min(n.vy + 1500 * dt, 1000);
          moveCollide(n, n.vx * dt, n.vy * dt);
        } else {
          const len = go ? b.d || 1 : 1;
          n.vx = go ? b.dx / len * sp : 0; n.vy = go ? b.dy / len * sp : 0;
          moveCollide(n, n.vx * dt, n.vy * dt);
        }
        if (go && Math.abs(b.dx) > 2) n.flip = b.dx < 0;
      }
      if (P.flee) {
        const s = P.flee, b = nearest(n, s._target);
        if (b && b.d < (Number(s.range) || 200)) {
          const sp = Number(s.speed) || 110, len = b.d || 1;
          n.vx = -b.dx / len * sp; n.vy = -b.dy / len * sp;
          moveCollide(n, n.vx * dt, n.vy * dt);
          if (Math.abs(n.vx) > 2) n.flip = n.vx < 0;
        }
      }
      if (P.wander) {
        const s = P.wander, sp = Number(s.speed) || 70;
        n.st.wt = (n.st.wt || 0) - dt;
        if (n.st.wt <= 0) { n.st.wt = (Number(s.every) || 1.5) * (0.6 + Math.random() * 0.8); const a = Math.random() * Math.PI * 2; n.st.wd = s.gravity ? { x: Math.random() < 0.5 ? -1 : 1, y: 0 } : { x: Math.cos(a), y: Math.sin(a) }; if (Math.random() < 0.2) n.st.wd = { x: 0, y: 0 }; }
        n.vx = n.st.wd.x * sp;
        if (s.gravity) n.vy = Math.min(n.vy + 1500 * dt, 1000); else n.vy = n.st.wd.y * sp;
        const r = moveCollide(n, n.vx * dt, n.vy * dt);
        if (r.hitX) n.st.wd.x *= -1; if (r.hitY && !s.gravity) n.st.wd.y *= -1;
        if (n.x < 0 || n.x + n.w > level.w) { n.st.wd.x *= -1; n.x = clamp(n.x, 0, level.w - n.w); }
        if (!s.gravity && (n.y < 0 || n.y + n.h > level.h)) { n.st.wd.y *= -1; n.y = clamp(n.y, 0, level.h - n.h); }
        if (Math.abs(n.vx) > 2) n.flip = n.vx < 0;
      }
      if (P.orbit) {
        const s = P.orbit, b = s._target ? nearest(n, s._target) : null;
        const c = b ? center(b.o) : (n.st.oc || (n.st.oc = { x: n.sx + n.w / 2, y: n.sy + n.h / 2 + (Number(s.radius) || 80) }));
        n.st.oa = (n.st.oa == null ? -90 : n.st.oa) + (Number(s.speed) || 120) * dt;
        const r = Number(s.radius) || 80, a = n.st.oa * Math.PI / 180;
        n.x = c.x + Math.cos(a) * r - n.w / 2; n.y = c.y + Math.sin(a) * r - n.h / 2;
      }
      if (P.mover) {
        if (!n.st.stopped) { n.x += n.vx * dt; n.y += n.vy * dt; }
        if (P.mover.cleanup !== false && (n.x < -300 || n.y < -300 || n.x > level.w + 300 || n.y > level.h + 300)) n.dead = true;
      }
      if (P.bounce) {
        n.x += n.vx * dt;
        for (const s of solids) if (s !== n && overlap(n, s)) { n.x = n.vx > 0 ? s.x - n.w : s.x + s.w; n.vx = -n.vx; }
        if (n.x < 0) { n.x = 0; n.vx = Math.abs(n.vx); } else if (n.x + n.w > level.w) { n.x = level.w - n.w; n.vx = -Math.abs(n.vx); }
        n.y += n.vy * dt;
        for (const s of solids) if (s !== n && overlap(n, s)) { n.y = n.vy > 0 ? s.y - n.h : s.y + s.h; n.vy = -n.vy; }
        if (n.y < 0) { n.y = 0; n.vy = Math.abs(n.vy); } else if (n.y + n.h > level.h) { n.y = level.h - n.h; n.vy = -Math.abs(n.vy); }
      }
      if (P.falls && !P.platformer && !P.runner && !P.patrol && !P.pushable && !P.hop && !(P.chase && P.chase.gravity)) {
        n.vy = Math.min(n.vy + (Number(P.falls.gravity) || 1500) * dt, 1100);
        moveCollide(n, n.st.launched ? 0 : n.vx * dt, n.vy * dt);
      }
      if (P.hop) {
        const s = P.hop;
        n.vy = Math.min(n.vy + 1500 * dt, 1100);
        if (n.ground) {
          n.vx *= Math.pow(0.001, dt);
          n.st.ht = (n.st.ht == null ? Math.random() * (Number(s.every) || 1.2) : n.st.ht) - dt;
          if (n.st.ht <= 0) {
            n.st.ht = Math.max(0.15, Number(s.every) || 1.2);
            const b = s._target ? nearest(n, s._target) : null;
            const dir = b ? Math.sign(b.dx) || 1 : (Math.random() < 0.5 ? -1 : 1);
            n.vy = -(Number(s.jump) || 480); n.vx = dir * (Number(s.speed) || 120); n.flip = dir < 0; n.ground = false; n.st.squash = 0.12;
          }
        }
        const r = moveCollide(n, n.vx * dt, n.vy * dt);
        if (r.hitX) n.vx = -n.vx * 0.5;
        if (n.x < 0 || n.x + n.w > level.w) { n.x = clamp(n.x, 0, level.w - n.w); n.vx = -n.vx; }
      }
      if (P.zigzag) {
        const s = P.zigzag, sp = Number(s.speed) || 140, d = s.dir || 'left';
        if (n.st.zt == null) { n.st.zt = 0; n.st.zbx = n.x; n.st.zby = n.y; if (n.st.launched) { const l = Math.hypot(n.vx, n.vy) || 1; n.st.zd = { x: n.vx / l, y: n.vy / l }; } else n.st.zd = { x: d === 'left' ? -1 : d === 'right' ? 1 : 0, y: d === 'up' ? -1 : d === 'down' ? 1 : 0 }; }
        n.st.zt += dt;
        n.st.zbx += n.st.zd.x * sp * dt; n.st.zby += n.st.zd.y * sp * dt;
        const off = Math.sin(n.st.zt * (Number(s.waves) || 1) * Math.PI * 2) * (Number(s.size) || 50);
        n.x = n.st.zbx - n.st.zd.y * off; n.y = n.st.zby + n.st.zd.x * off;
        if (n.st.zd.x) n.flip = n.st.zd.x < 0;
        if (n.x < -300 || n.y < -300 || n.x > level.w + 300 || n.y > level.h + 300) n.dead = true;
      }
      if (P.follow) {
        const s = P.follow, b = nearest(n, s._target);
        if (b) {
          const gap = Number(s.gap) || 60, k = 1 - Math.exp(-(Number(s.speed) || 5) * dt);
          if (b.d > gap) { const m = (b.d - gap) * k; n.x += b.dx / b.d * m; n.y += b.dy / b.d * m; }
          if (Math.abs(b.dx) > 4) n.flip = b.dx < 0;
        }
      }
      if (P.homing) {
        const s = P.homing, sp = Number(s.speed) || 220;
        if (n.st.ha == null) n.st.ha = (n.vx || n.vy) ? Math.atan2(n.vy, n.vx) * 180 / Math.PI : (n.flip ? 180 : 0);
        const b = nearest(n, s._target);
        if (b) {
          let want = Math.atan2(b.dy, b.dx) * 180 / Math.PI, diff = ((want - n.st.ha + 540) % 360) - 180;
          const mx = (Number(s.turn) || 120) * dt;
          n.st.ha += clamp(diff, -mx, mx);
        }
        const a = n.st.ha * Math.PI / 180;
        n.vx = Math.cos(a) * sp; n.vy = Math.sin(a) * sp;
        n.x += n.vx * dt; n.y += n.vy * dt; n.angle = n.st.ha;
        if (Math.random() < 0.3) burst('smoke', center(n).x, center(n).y, 1);
        if (n.x < -300 || n.y < -300 || n.x > level.w + 300 || n.y > level.h + 300) n.dead = true;
      }
      if (P.bomb) {
        n.st.bt = (n.st.bt || 0) + dt;
        const sec = Number(P.bomb.sec) || 0;
        if (sec > 0 && n.st.bt >= sec) explode(n);
      }
      if (P.regen && n.maxhp) {
        if (n.hp < n.maxhp && n.hp > 0) {
          n.st.rg = (n.st.rg || 0) + dt;
          if (n.st.rg >= (Number(P.regen.every) || 4)) { n.st.rg = 0; n.hp = Math.min(n.maxhp, n.hp + 1); syncHealth(n); burst('hearts', center(n).x, n.y, 3); }
        } else n.st.rg = 0;
      }
      if (P.magnet) {
        const range = Number(P.magnet.range) || 160, sp = Number(P.magnet.speed) || 380, c = center(n);
        inst.forEach(o => {
          const cp = o.t._p.collect;
          if (!cp || o.dead || o.hidden || o === n || (cp._who && cp._who !== n.name)) return;
          const oc = center(o), dx = c.x - oc.x, dy = c.y - oc.y, d = Math.hypot(dx, dy);
          if (d < range && d > 1) { const m = Math.min(d, sp * dt * (1.5 - d / range)); o.x += dx / d * m; o.y += dy / d * m; }
        });
      }
      if (P.wind) {
        const s = P.wind, pw = Number(s.power) || 260, d = s.dir || 'up';
        inst.forEach(o => {
          if (o === n || o.dead || o.hidden || o.t._p.solid || o.t._p.wind || o.t._p.platform || o.t._p.water || !overlap(n, o)) return;
          const op = o.t._p, heavy = op.platformer || op.runner || op.falls || op.patrol || op.hop || op.pushable || op.flap;
          if (d === 'left' || d === 'right') moveCollide(o, (d === 'left' ? -pw : pw) * dt, 0);
          else if (heavy) { if (d === 'up') { o.vy = Math.max(o.vy - pw * 6 * dt, -pw); o.ground = false; } else o.vy = Math.min(o.vy + pw * 3 * dt, 1100); }
          else moveCollide(o, 0, (d === 'up' ? -pw : pw) * dt);
        });
      }
      if (P.crumble) {
        const s = P.crumble;
        if (!n.st.falling) {
          if (n.st.ct > 0 || inst.some(o => o !== n && !o.dead && o.ground && o.groundOn === n)) {
            n.st.ct = (n.st.ct || 0) + dt;
            if (n.st.ct >= (Number(s.wait) || 0.5)) { n.st.falling = true; n.st.ft = 0; n.vy = 0; burst('dust', center(n).x, n.y + n.h, 8); }
          }
        } else {
          n.vy = Math.min(n.vy + 1500 * dt, 1100); n.y += n.vy * dt; n.st.ft += dt;
          const back = Number(s.back) || 0;
          if (back > 0 && n.st.ft >= back) { n.x = n.sx; n.y = n.sy; n.vy = 0; n.st.falling = false; n.st.ct = 0; burst('sparkle', center(n).x, center(n).y, 6); }
          else if (!back && n.y > level.h + 300) n.dead = true;
        }
      }
      // Standing on a conveyor belt.
      if (n.ground && n.groundOn && n.groundOn.t._p.conveyor) moveCollide(n, (Number(n.groundOn.t._p.conveyor.speed) || 0) * dt, 0.01);
      if (P.shooter) {
        const s = P.shooter;
        n.st.cool = (n.st.cool || 0) - dt;
        if (s.$shot && keyDown(s.key || 'Space') && n.st.cool <= 0) {
          n.st.cool = Math.max(0.05, Number(s.wait) || 0.3);
          const sp = Number(s.speed) || 550;
          let d = s.dir || 'facing', vx = 0, vy = 0;
          if (d === 'facing') {
            if (P.spaceship) { const r = (n.angle - 90) * Math.PI / 180; vx = Math.cos(r) * sp; vy = Math.sin(r) * sp; }
            else if (P.fps3d || P.car || P.aim || (P.topdown && P.topdown.turn)) { const r = n.angle * Math.PI / 180; vx = Math.cos(r) * sp; vy = Math.sin(r) * sp; }
            else if ((P.topdown || P.grid) && (n.face.x || n.face.y)) { const l = Math.hypot(n.face.x, n.face.y) || 1; vx = n.face.x / l * sp; vy = n.face.y / l * sp; }
            else vx = n.flip ? -sp : sp;
          } else if (d === 'mouse') { const c = center(n), dx = mouse.x - c.x, dy = mouse.y - c.y, l = Math.hypot(dx, dy) || 1; vx = dx / l * sp; vy = dy / l * sp; }
          else if (d === 'up') vy = -sp; else if (d === 'down') vy = sp; else if (d === 'left') vx = -sp; else vx = sp;
          launchShot(n, s.$shot, vx, vy);
          n.st.shot = true; n.st.muzzleAt = clock;
        }
      }
      if (P.autoShoot) {
        const s = P.autoShoot;
        n.st.ac = (n.st.ac == null ? (Number(s.every) || 1.5) * Math.random() : n.st.ac) - dt;
        if (n.st.ac <= 0 && s.$shot) {
          n.st.ac = Math.max(0.1, Number(s.every) || 1.5);
          const sp = Number(s.speed) || 300, b = nearest(n, s._target), range = Number(s.range) || 0;
          if (!range || (b && b.d <= range)) {
            let vx = 0, vy = 0;
            const d = s.dir || 'left';
            if (d === 'at the target') { if (b) { vx = b.dx / (b.d || 1) * sp; vy = b.dy / (b.d || 1) * sp; } else vx = -sp; }
            else if (d === 'facing') vx = n.flip ? -sp : sp;
            else if (d === 'up') vy = -sp; else if (d === 'down') vy = sp; else if (d === 'left') vx = -sp; else vx = sp;
            launchShot(n, s.$shot, vx, vy);
            n.st.shot = true;
          }
        }
      }
      if (P.spawner && P.spawner.$what) {
        const s = P.spawner;
        n.st.sp = (n.st.sp == null ? Number(s.every) || 3 : n.st.sp) - dt;
        if (n.st.sp <= 0) {
          n.st.sp = Math.max(0.2, Number(s.every) || 3);
          const max = Number(s.max) || 0;
          if (!max || alive(s.$what.name).length < max) { const m = spawn(s.$what, 0, 0); m.x = n.x + n.w / 2 - m.w / 2; m.y = n.y + n.h / 2 - m.h / 2; m.sx = m.x; m.sy = m.y; }
        }
      }
      if (P.aim) {
        let tx = mouse.x, ty = mouse.y;
        if (P.aim._target) { const b = nearest(n, P.aim._target); if (b) { tx = center(b.o).x; ty = center(b.o).y; } }
        n.angle = Math.atan2(ty - center(n).y, tx - center(n).x) * 180 / Math.PI;
      }
      if (P.spin) n.angle = (n.angle + (Number(P.spin.speed) || 180) * dt) % 360;
      if (P.trail) {
        n.st.tr = (n.st.tr || 0) - dt;
        const moved = Math.abs(n.x - (n.px == null ? n.x : n.px)) + Math.abs(n.y - (n.py == null ? n.y : n.py)) > 0.5;
        if (moved && n.st.tr <= 0) { n.st.tr = 0.04; burst(P.trail.effect || 'sparkle', center(n).x, center(n).y, 1); }
      }
      if (P.attack) swing(n, dt);
      if (P.xp) levelUp(n);
      if (P.battle && n.st.bcool > 0) n.st.bcool -= dt;
      if (P.poses) {
        // Pictures for each action: hitting and specials play once (their whole animation), then
        // getting hit, jumping, moving or standing.
        const f = P.poses, st = n.st, hold = k => Math.max(0.2, A.frameCount(k, project) / A.fps(k, project));
        if (st.atkT > 0 && !(st.pAtk > 0) && !st.dashHit && f.attack) st.poseHold = { k: f.attack, t: hold(f.attack) };
        const sp = (st.spCool || 0) > (st.pSp || 0) + 0.2 || st.shot || (st.dashHit && !(st.pDash));
        if (sp && (f.special || f.attack)) st.poseHold = { k: f.special || f.attack, t: hold(f.special || f.attack) };
        st.pAtk = st.atkT; st.pSp = st.spCool; st.pDash = st.dashHit;
        const vx = Math.abs(n.vx || 0), vy = Math.abs(n.vy || 0), falls = P.platformer || P.fighter || P.runner || P.flap;
        let want = null;
        if (st.poseHold && st.poseHold.t > 0) { st.poseHold.t -= dt; want = st.poseHold.k; }
        else if (st.stun > 0.05 && f.hurt) want = f.hurt;
        else if (falls && !n.ground && f.jump) want = f.jump;
        else if ((vx > 25 || (!falls && vy > 25)) && f.move) want = f.move;
        else want = f.idle || null;
        if (want !== st.poseArt) { st.poseArt = want; n.animT = 0; }
      }
      if (P.faces) {
        const f = P.faces, d = facing(n), want = Math.abs(d.y) > Math.abs(d.x) ? (d.y < 0 ? 'up' : 'down') : (d.x < 0 ? 'left' : 'right');
        n.st.faceArt = f[want] || null; n.st.faceFlip = want === 'left' && !f.left && !!f.right;
        if (want === 'left' && !f.left && f.right) n.st.faceArt = f.right;
      }
      if (P.lifetime) { n.st.life = (n.st.life || 0) + dt; if (n.st.life >= (Number(P.lifetime.sec) || 3)) n.dead = true; }
      if (P.wrap) {
        if (n.x + n.w < 0) n.x = level.w; else if (n.x > level.w) n.x = -n.w;
        if (n.y + n.h < 0) n.y = level.h; else if (n.y > level.h) n.y = -n.h;
      }
      if (P.stay) {
        if (n.x < 0) { n.x = 0; if (n.vx < 0) n.vx = 0; }
        if (n.x + n.w > level.w) { n.x = level.w - n.w; if (n.vx > 0) n.vx = 0; }
        if (n.y < 0) { n.y = 0; if (n.vy < 0) n.vy = 0; }
        if (P.stay.bottom !== false && n.y + n.h > level.h) { n.y = level.h - n.h; if (n.vy > 0) n.vy = 0; n.ground = true; }
      }
    }

    // Moving platforms go first, and carry whatever stands on them.
    function moveSliders(dt) {
      inst.forEach(n => {
        const s = n.t._p.moving;
        if (!s || n.dead) return;
        const dx = Number(s.dx) || 0, dy = Number(s.dy) || 0, len = Math.hypot(dx, dy);
        if (!len) return;
        if (n.st.mp == null) { n.st.mp = 0; n.st.md = 1; n.st.mw = 0; }
        const ox = n.x, oy = n.y;
        if (n.st.mw > 0) n.st.mw -= dt;
        else {
          n.st.mp += n.st.md * (Number(s.speed) || 90) * dt / len;
          if (n.st.mp >= 1) { n.st.mp = 1; n.st.md = -1; n.st.mw = Number(s.pause) || 0; }
          if (n.st.mp <= 0) { n.st.mp = 0; n.st.md = 1; n.st.mw = Number(s.pause) || 0; }
        }
        const e = n.st.mp < 0.5 ? 2 * n.st.mp * n.st.mp : 1 - Math.pow(-2 * n.st.mp + 2, 2) / 2;
        n.x = n.sx + dx * e; n.y = n.sy + dy * e;
        const mx = n.x - ox, my = n.y - oy;
        inst.forEach(o => { if (o !== n && !o.dead && o.ground && o.groundOn === n) { o.x += mx; if (my < 0 || my > 0) o.y += my; } });
      });
    }

    // Powers that react when things touch.
    function touchPowers() {
      for (const n of inst) {
        if (n.dead || n.hidden) continue;
        const P = n.t._p;
        if (P.stomp && P.stomp._who) {
          for (const p of alive(P.stomp._who)) {
            if (p.hidden || n.dead) continue;
            const prevBottom = (p.py == null ? p.y : p.py) + p.h;
            if (overlap(p, n, 2) && p.vy >= 0 && prevBottom <= n.y + n.h * 0.5) {
              n.dead = true; p.vy = -Math.max(380, (Number(((p.t._p.platformer || p.t._p.runner) || {}).jump) || 560) * 0.7); p.ground = false; p.safeT = Math.max(p.safeT, 0.15);
              if (P.stomp.counter) counters[P.stomp.counter] = val(P.stomp.counter) + (Number(P.stomp.points) || 0);
              if (P.stomp.sound) sfx(P.stomp.sound, project);
              burst('dust', center(n).x, center(n).y);
            }
          }
          if (n.dead) continue;
        }
        if (P.collect && P.collect._who) {
          if (alive(P.collect._who).some(p => !p.hidden && overlap(p, n, 1))) {
            n.dead = true; collectedNow.push(n);
            if (P.collect.counter) counters[P.collect.counter] = val(P.collect.counter) + (Number(P.collect.amount) || 0);
            if (P.collect.sound) sfx(P.collect.sound, project);
            const heal = Number(P.collect.heal) || 0;
            if (heal) alive(P.collect._who).forEach(p => { if (overlap(p, n, 1) && p.maxhp) { p.hp = Math.min(p.maxhp, p.hp + heal); syncHealth(p); } });
            burst(heal ? 'hearts' : 'sparkle', center(n).x, center(n).y, 8);
            continue;
          }
        }
        if (P.hurts && P.hurts._who) {
          for (const p of alive(P.hurts._who)) {
            if (p.hidden || p === n || !overlap(p, n, 1) || p.safeT > 0) continue;
            if (p.t._p.health) hurtInst(p, Number(P.hurts.damage) || 1, n, P.hurts.knock !== false);
            else { if (P.hurts.counter) counters[P.hurts.counter] = val(P.hurts.counter) - 1; hurtInst(p, 1, n, false); }
            if (P.hurts.sound) sfx(P.hurts.sound, project);
            shakeT = Math.max(shakeT, 0.2);
          }
        }
        if (P.breakable && P.breakable._by) {
          for (const b of alive(P.breakable._by)) {
            if (b.hidden || b === n || !overlap(b, n)) continue;
            b.dead = true;
            n.st.hits = (n.st.hits || 0) + 1; n.st.flashT = 0.1;
            if (n.st.hits >= (Number(P.breakable.hits) || 1)) {
              n.dead = true;
              if (P.breakable.counter) counters[P.breakable.counter] = val(P.breakable.counter) + (Number(P.breakable.points) || 0);
              if (P.breakable.effect !== 'none') { burst(P.breakable.effect || 'explosion', center(n).x, center(n).y); sfx(P.breakable.effect === 'explosion' ? 'boom' : 'pop'); }
              break;
            } else sfx('bonk');
          }
          if (n.dead) continue;
        }
        if (P.goal && P.goal._who && !n.st.done) {
          const ok = !P.goal.need || val(P.goal.need) >= (Number(P.goal.needN) || 0);
          if (ok && alive(P.goal._who).some(p => overlap(p, n, 1))) {
            n.st.done = true;
            if (P.goal.sound) sfx(P.goal.sound, project);
            if (P.goal.then === 'win the game') api.win('You win!'); else api.nextLevel();
          }
        }
        if (P.checkpoint && P.checkpoint._who) {
          alive(P.checkpoint._who).forEach(p => {
            if (!overlap(p, n, 1) || p.st.cp === n.uid) return;
            p.st.cp = n.uid; p.sx = n.x + n.w / 2 - p.w / 2; p.sy = n.y + n.h - p.h;
            if (!n.st.on) { n.st.on = true; if (P.checkpoint.sound) sfx(P.checkpoint.sound, project); burst('sparkle', center(n).x, n.y); }
          });
        }
        if (P.teleport && P.teleport._who && P.teleport._to) {
          alive(P.teleport._who).forEach(p => {
            if ((p.st.tpCool || 0) > 0 || !overlap(p, n)) return;
            const to = alive(P.teleport._to).find(o => o !== n);
            if (!to) return;
            p.x = to.x + to.w / 2 - p.w / 2; p.y = to.y + to.h / 2 - p.h / 2; p.vx = 0; p.vy = 0; p.st.tpCool = 0.8;
            if (p.st.gx != null) { p.st.gx = p.x; p.st.gy = p.y; }
            if (P.teleport.sound) sfx(P.teleport.sound, project);
            burst('sparkle', center(p).x, center(p).y);
          });
        }
        if (P.talks && P.talks._who) {
          const s = P.talks, range = Number(s.range) || 80;
          const close = alive(s._who).some(p => { const a = center(p), b = center(n); return Math.hypot(a.x - b.x, a.y - b.y) <= range + (n.w + p.w) / 4 || overlap(p, n); });
          n.st.near = close;
          if (close && ((s.auto && !n.st.wasNear) || (!s.auto && keyHit(s.key || 'E')))) api.talk(n.name, s.words || '');
          n.st.wasNear = close;
        }
        if (P.item) {
          const who = P.item._who ? alive(P.item._who) : players();
          if (who.some(p => !p.hidden && overlap(p, n, 1))) {
            n.dead = true; collectedNow.push(n); giveItem(n.name, 1);
            if (P.item.sound) sfx(P.item.sound, project);
            burst('sparkle', center(n).x, center(n).y, 8);
            continue;
          }
        }
        if (P.shop) {
          const s = P.shop, who = s._who ? alive(s._who) : players();
          const close = who.some(p => { const a = center(p), b = center(n); return Math.hypot(a.x - b.x, a.y - b.y) <= 90 + (n.w + p.w) / 4 || overlap(p, n); });
          n.st.near = close;
          if (close && keyHit(s.key || 'E') && !modal()) openShop(n, who[0]);
        }
        if (P.encounter && !battle) {
          const s = P.encounter, list = [s.$m1, s.$m2, s.$m3].filter(Boolean), who = s._who ? alive(s._who) : players();
          for (const p of who) {
            if (p.hidden || p.st.encCool > 0 || p.st.encRoll === clock || !overlap(p, n) || !list.length) continue;
            p.st.encRoll = clock;
            const moving = Math.abs(p.x - (p.px == null ? p.x : p.px)) + Math.abs(p.y - (p.py == null ? p.y : p.py)) > 0.5;
            if (moving && Math.random() < 0.03) burst('dust', center(p).x, p.y + p.h, 2);
            if (moving && Math.random() < (Number(s.chance) || 18) / 100 * lastDt) {
              const e = spawn(list[Math.floor(Math.random() * list.length)], p.x, p.y);
              e.hidden = true; startBattle(e, p, { temp: true });
              break;
            }
          }
        }
        if (P.itemBox && !(n.st.off > 0)) {
          const s = P.itemBox, choices = [s.$item1, s.$item2, s.$item3].filter(Boolean).map(t => ({ t }));
          if (s.boost !== false) choices.push({ boost: true });
          const k = choices.length && inst.find(o => !o.dead && !o.hidden && !o.st.held && (o.t._p.car || o.t._p.aiRacer || o.t._player) && overlap(o, n));
          if (k) {
            k.st.held = Object.assign({ key: s.key || 'Space', t0: clock }, choices[Math.floor(Math.random() * choices.length)]);
            n.st.off = Math.max(0.5, Number(s.back) || 3); sfx('magic'); burst('confetti', center(n).x, center(n).y, 12);
          }
        }
        if (P.battle && !(n.st.bcool > 0) && !battle) {
          const who = P.battle._who ? alive(P.battle._who) : players();
          const p = who.find(o => !o.hidden && overlap(o, n, 1));
          if (p) startBattle(n, p);
        }
        if (P.door) {
          const s = P.door;
          const who = s._who ? alive(s._who) : inst.filter(o => o.t._player && !o.dead);
          const p = who.find(o => !o.hidden && overlap(o, n, 3));
          if (p) {
            const need = Number(s.need) || 0, itemOk = s._item && (bag[s._item] || 0) >= 1;
            if (itemOk || (!s._item && (!s.counter || val(s.counter) >= need))) {
              if (itemOk) { if (s.use !== false) giveItem(s._item, -1); }
              else if (s.counter && s.use !== false) counters[s.counter] = val(s.counter) - need;
              n.dead = true; if (s.sound) sfx(s.sound, project);
              burst('sparkle', center(n).x, center(n).y, 14);
              continue;
            } else if (!(n.sayT > 0)) { n.say = '🔒 Needs ' + (s._item ? 'a ' + s._item : need + ' ' + s.counter); n.sayT = 1.5; }
          }
        }
        if (P.speedPad && P.speedPad._who) {
          const s = P.speedPad;
          alive(s._who).forEach(p => {
            if (p.hidden || !overlap(p, n, 1) || n.dead) return;
            if (!(p.st.boostT > 0.2) && s.sound) sfx(s.sound, project);
            p.st.boostT = Number(s.sec) || 3; p.st.boostK = Math.max(0.1, Number(s.times) || 1.8);
            if (s.used) { n.dead = true; burst('stars', center(n).x, center(n).y, 10); }
          });
          if (n.dead) continue;
        }
        if (P.bomb && P.bomb._who && alive(P.bomb._who).some(p => !p.hidden && overlap(p, n, 1))) { explode(n); continue; }
        if (P.bouncy) {
          inst.forEach(o => {
            if (o === n || o.dead || o.t._p.solid || o.t._p.platform || !(o.vy >= 0)) return;
            const prevBottom = (o.py == null ? o.y : o.py) + o.h;
            if (overlap(o, n, 2) && prevBottom <= n.y + Math.max(10, n.h * 0.5)) {
              o.y = n.y - o.h; o.vy = -(Number(P.bouncy.power) || 950); o.ground = false; o.st.jumped = false; o.st.air = 0;
              if (P.bouncy.sound) sfx(P.bouncy.sound, project);
              n.st.squash = 0.15;
            }
          });
        }
      }
      inst.forEach(n => { if (n.st.tpCool > 0) n.st.tpCool -= 1 / 60; });
    }

    function updateCamera(snap) {
      const vw = W / camZoom, vh = H / camZoom;
      const many = camName ? [] : inst.filter(i => i.t._p.camera && !i.dead && !i.hidden);
      const f = camName ? inst.find(i => i.name === camName && !i.dead) : many[0] || inst.find(i => i.t._p.camera && !i.dead);
      let tx = cam.x, ty = cam.y;
      if (many.length > 1) {
        // Several players with a camera: look at the middle of them all.
        const x0 = Math.min(...many.map(i => i.x)), x1 = Math.max(...many.map(i => i.x + i.w)), y0 = Math.min(...many.map(i => i.y)), y1 = Math.max(...many.map(i => i.y + i.h));
        tx = (x0 + x1) / 2 - vw / 2; ty = (y0 + y1) / 2 - vh / 2;
      } else if (f) { tx = f.x + f.w / 2 - vw / 2; ty = f.y + f.h / 2 - vh / 2; }
      else if (snap) { tx = 0; ty = 0; }
      tx = clamp(tx, 0, Math.max(0, level.w - vw)); ty = clamp(ty, 0, Math.max(0, level.h - vh));
      if (level.w < vw) tx = (level.w - vw) / 2;
      if (level.h < vh) ty = (level.h - vh) / 2;
      if (snap) cam = { x: tx, y: ty };
      else { cam.x += (tx - cam.x) * 0.18; cam.y += (ty - cam.y) * 0.18; }
      // ...and nobody gets left off the side of the screen.
      if (many.length > 1 && level.w > vw) many.forEach(i => { const lo = cam.x + 2, hi = cam.x + vw - i.w - 2; if (i.x < lo) { i.x = lo; if (i.vx < 0) i.vx = 0; } else if (i.x > hi) { i.x = hi; if (i.vx > 0) i.vx = 0; } });
    }

    // ---------- one step of the game ----------
    function step(dt) {
      levelTime += dt; clock += dt; lastDt = dt;
      solids = inst.filter(i => !i.dead && !i.hidden && (i.t._p.solid || i.t._p.pushable || i.t._p.door || (i.t._p.crumble && !i.st.falling)));
      waters = inst.filter(i => !i.dead && !i.hidden && i.t._p.water);
      plats = inst.filter(i => !i.dead && !i.hidden && i.t._p.platform);
      collectedNow = [];
      inst.forEach(i => { i.st.hurt = false; i.st.out = false; });
      // Dragging with the mouse.
      if (mouse.drag && !mouse.drag.dead) { mouse.drag.x = mouse.x - mouse.dragDx; mouse.drag.y = mouse.y - mouse.dragDy; mouse.drag.vx = 0; mouse.drag.vy = 0; }
      moveSliders(dt);
      for (const n of inst.slice()) {
        if (n.st.join) { if (!padIn(n.st.join)) continue; n.hidden = false; delete n.st.join; burst('sparkle', center(n).x, center(n).y, 12); sfx('powerup'); msg = { text: 'Player ' + playerOf(n) + ' joined!', t: 1.4 }; }
        if (n.dead || n === mouse.drag) continue;
        scope = Math.max(0, playerOf(n)); movePowers(n, dt); scope = 0;
      }
      touchPowers();
      raceStep(dt);
      kartShots();
      for (let k = 1; k <= 9; k++) if (pressed[String(k)] && bagOrder[k - 1]) useItem(bagOrder[k - 1]);
      if (program) {
        try { program(); } catch (e) { fail(e); running = false; }
      }
      usedNow = []; beatenNow = []; caughtNow = []; finishedNow = [];
      firstFrame = false;
      inst.forEach(i => {
        const key = i.art || i.st.poseArt || i.t.art;
        if (A.frameCount(key, project) > 1) {
          const mode = i.st.poseArt ? 'always' : (i.t.anim || 'always');
          const moved = Math.abs(i.x - (i.px == null ? i.x : i.px)) + Math.abs(i.y - (i.py == null ? i.y : i.py)) > 0.3;
          if (mode === 'always' || (mode === 'moving' && moved)) i.animT = (i.animT || 0) + dt;
          else if (mode === 'moving') i.animT = 0;
        }
        i.px = i.x; i.py = i.y;
        if (i.sayT > 0) { i.sayT -= dt; if (i.sayT <= 0) i.say = null; }
        if (i.st.squash > 0) i.st.squash -= dt;
        if (i.st.flashT > 0) i.st.flashT -= dt;
        if (i.st.downT > 0) i.st.downT -= dt;
      });
      inst.forEach(i => { i.st.jumped = false; i.st.shot = false; if (i.t.kind === 'text') { const s = A.textSize(i.t, fill(i.text)); i.w = s.w; i.h = s.h; } });
      inst = inst.filter(i => !i.dead);
      // Counters that count by themselves.
      (project.counters || []).forEach(c => {
        const k = Number(c.tick) || 0;
        if (!k) return;
        counters[c.name] = val(c.name) + k * dt;
      });
      for (const p of parts) { p.life -= dt; p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(0.4, dt); }
      parts = parts.filter(p => p.life > 0);
      if (pending != null) loadLevel(pending, pendingKeep);
      else updateCamera(false);
      if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; }
      if (shakeT > 0) shakeT -= dt;
      if (flashT > 0) flashT -= dt;
    }

    // ---------- drawing ----------
    function banner(text, y, size, color) {
      g.font = 'bold ' + size + 'px "Trebuchet MS", system-ui, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      const lines = String(text).split('\n');
      lines.forEach((line, i) => {
        const ly = y + (i - (lines.length - 1) / 2) * size * 1.2;
        g.lineWidth = Math.max(4, size / 5); g.strokeStyle = 'rgba(0,0,0,.75)'; g.strokeText(line, W / 2, ly);
        g.fillStyle = color || '#fff'; g.fillText(line, W / 2, ly);
      });
      g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    }
    function roundRect(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function wrapText(text, maxW) {
      const out = [];
      String(text).split('\n').forEach(par => {
        let line = '';
        par.split(' ').forEach(w => { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; });
        out.push(line);
      });
      return out;
    }
    function drawParticle(p) {
      const a = clamp(p.life / p.max, 0, 1);
      g.globalAlpha = a; g.fillStyle = p.color; g.strokeStyle = p.color;
      const s = p.shape === 'smoke' ? p.size * (2 - a) : p.size;
      g.beginPath();
      if (p.shape === 'square') { g.save(); g.translate(p.x, p.y); g.rotate(p.spin + p.life * 8); g.fillRect(-s / 2, -s / 3, s, s * 0.66); g.restore(); return; }
      if (p.shape === 'star') { for (let k = 0; k < 8; k++) { const r = k % 2 ? s * 0.4 : s; const an = k * Math.PI / 4 + p.spin; g.lineTo(p.x + Math.cos(an) * r, p.y + Math.sin(an) * r); } g.closePath(); g.fill(); return; }
      if (p.shape === 'heart') { g.moveTo(p.x, p.y + s * 0.6); g.bezierCurveTo(p.x - s, p.y - s * 0.2, p.x - s * 0.4, p.y - s, p.x, p.y - s * 0.35); g.bezierCurveTo(p.x + s * 0.4, p.y - s, p.x + s, p.y - s * 0.2, p.x, p.y + s * 0.6); g.fill(); return; }
      if (p.shape === 'ring') { g.lineWidth = 1.5; g.arc(p.x, p.y, s, 0, Math.PI * 2); g.stroke(); return; }
      g.arc(p.x, p.y, s / 2, 0, Math.PI * 2); g.fill();
    }
    function touchButtons() {
      const r = Math.min(W, H) * 0.085, cx = r * 2.3, cy = H - r * 2.3;
      return [
        { k: 'Left', x: cx - r * 1.25, y: cy, r: r * 0.66, label: '◀' }, { k: 'Right', x: cx + r * 1.25, y: cy, r: r * 0.66, label: '▶' },
        { k: 'Up', x: cx, y: cy - r * 1.25, r: r * 0.66, label: '▲' }, { k: 'Down', x: cx, y: cy + r * 1.25, r: r * 0.66, label: '▼' },
        { k: 'Space', x: W - r * 1.6, y: H - r * 1.8, r: r * 0.85, label: 'A' },
        { k: talksKey ? 'E' : 'Shift', x: W - r * 3.5, y: H - r * 1.1, r: r * 0.66, label: 'B' },
      ];
    }
    // ---------- first-person 3D ----------
    // Solid things are walls (each with its picture); everything else is a flat picture standing
    // in the world. One ray per two screen columns, against every wall rectangle.
    const spriteC = document.createElement('canvas');
    let zbuf = null;
    function shade(hex, k) { const n2 = parseInt(String(hex || '#333333').slice(1, 7), 16) || 0; const f = v => Math.round(clamp(v * k, 0, 255)); return 'rgb(' + f((n2 >> 16) & 255) + ',' + f((n2 >> 8) & 255) + ',' + f(n2 & 255) + ')'; }
    // Where a ray from p first enters box w (null if it misses). With full = true: [distance, w, hit an x side].
    function rayBox(p, dx, dy, w, full) {
      const tx1 = (w.x - p.x) / dx, tx2 = (w.x + w.w - p.x) / dx, ty1 = (w.y - p.y) / dy, ty2 = (w.y + w.h - p.y) / dy;
      const nx = Math.min(tx1, tx2), fx = Math.max(tx1, tx2), ny = Math.min(ty1, ty2), fy = Math.max(ty1, ty2);
      const tmin = Math.max(nx, ny), tmax = Math.min(fx, fy);
      if (tmax < tmin || tmin <= 0.5) return null;
      return full ? [tmin, w, nx > ny] : tmin;
    }
    // Flat tiles lying on the ground (road, grass, the finish line): Tile things on the bottom layer with no powers.
    function floorThings(walls) {
      return inst.filter(n => {
        if (n.dead || n.hidden || !n.t.tile || (n.t.layer == null ? 1 : n.t.layer) > 0 || walls.includes(n)) return false;
        const P = n.t._p, ks = Object.keys(P);
        if (ks.some(k => k !== 'raceGate')) return false;
        return !P.raceGate || gateNo(n) === 1 || P.raceGate.show;
      }).sort((a, b) => ((a.t.layer || 0) - (b.t.layer || 0)) || (a.uid - b.uid));
    }
    const texCache = {};
    function texOf(key) {
      if (texCache[key]) return texCache[key];
      const img = A.get(key, project);
      if (!img) return null;
      const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
      if (!iw || !ih) return null;
      try {
        const cv = document.createElement('canvas'); cv.width = iw; cv.height = ih;
        const cg = cv.getContext('2d'); cg.drawImage(img, 0, 0);
        return (texCache[key] = { w: iw, h: ih, d: cg.getImageData(0, 0, iw, ih).data, ts: Math.max(8, iw * A.scaleOf(key, project)), tsh: Math.max(8, ih * A.scaleOf(key, project)) });
      } catch (e) { return (texCache[key] = { w: 0 }); }
    }
    const rgbOf = col => { const m = /^#?([0-9a-f]{6})$/i.exec(col || ''); const v = m ? parseInt(m[1], 16) : 0x3b3346; return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
    let floorC = null, floorImg = null;
    // Paints the ground row by row from the floor tiles (a small picture stretched over the bottom of the screen).
    function castFloor(c, fx, fy, proj, half, hc, floors, walls, base, fogK) {
      const FS = 3, y0 = Math.max(0, Math.floor(half) + 1), fw = Math.ceil(W / FS), fh = Math.ceil((H - y0) / FS);
      if (fh <= 0) return;
      if (!floorC) floorC = document.createElement('canvas');
      if (floorC.width !== fw || floorC.height !== fh) { floorC.width = fw; floorC.height = fh; floorImg = null; }
      const fg = floorC.getContext('2d');
      if (!floorImg) floorImg = fg.createImageData(fw, fh);
      const d = floorImg.data, B = rgbOf(base);
      // A grid so each ground point only checks the tiles near it. Walls go on top (their tops seen from above).
      const CS = 64, gw = Math.ceil(level.w / CS) + 1, gh = Math.ceil(level.h / CS) + 1, grid = new Array(gw * gh);
      floors.concat(walls).forEach(n => {
        const tx = texOf(n.art || n.t.art);
        const e = { n, tx, col: rgbOf(n.t.color), x: n.x, y: n.y, w: n.w, h: n.h };
        for (let gy = Math.max(0, Math.floor(n.y / CS)); gy <= Math.min(gh - 1, Math.floor((n.y + n.h) / CS)); gy++)
          for (let gx = Math.max(0, Math.floor(n.x / CS)); gx <= Math.min(gw - 1, Math.floor((n.x + n.w) / CS)); gx++) (grid[gy * gw + gx] || (grid[gy * gw + gx] = [])).push(e);
      });
      const rx = -fy, ry = fx;
      for (let j = 0; j < fh; j++) {
        const sy = y0 + j * FS + FS / 2 - half, perp = hc * proj / Math.max(0.5, sy);
        const shadeK = 1 - clamp(perp / 900, 0, 1) * fogK * 0.85;
        let wx = c.x + fx * perp + rx * (-W / 2) * perp / proj, wy = c.y + fy * perp + ry * (-W / 2) * perp / proj;
        const sx = rx * FS * perp / proj, sy2 = ry * FS * perp / proj;
        let o = j * fw * 4;
        for (let i = 0; i < fw; i++, wx += sx, wy += sy2, o += 4) {
          let r = B[0], gg = B[1], b = B[2];
          if (perp < 4000 && wx >= 0 && wy >= 0 && wx < level.w && wy < level.h) {
            const cell = grid[Math.floor(wy / CS) * gw + Math.floor(wx / CS)];
            if (cell) for (let q = cell.length - 1; q >= 0; q--) {
              const e = cell[q];
              if (wx < e.x || wy < e.y || wx >= e.x + e.w || wy >= e.y + e.h) continue;
              const tx = e.tx;
              if (tx && tx.w) {
                let u, v;
                if (e.n.t.tile) { u = ((wx - e.x) % tx.ts) / tx.ts; v = ((wy - e.y) % tx.tsh) / tx.tsh; } else { u = (wx - e.x) / e.w; v = (wy - e.y) / e.h; }
                const p = ((Math.floor(v * tx.h) * tx.w) + Math.floor(u * tx.w)) * 4;
                if (tx.d[p + 3] < 40) continue;
                r = tx.d[p]; gg = tx.d[p + 1]; b = tx.d[p + 2];
              } else { r = e.col[0]; gg = e.col[1]; b = e.col[2]; }
              break;
            }
          }
          d[o] = r * shadeK; d[o + 1] = gg * shadeK; d[o + 2] = b * shadeK; d[o + 3] = 255;
        }
      }
      fg.putImageData(floorImg, 0, 0);
      g.imageSmoothingEnabled = false;
      g.drawImage(floorC, 0, 0, fw, fh, 0, y0, fw * FS, fh * FS);
    }
    function draw3D(eye, t) {
      const s = eye.t._p.fps3d, fov = clamp(Number(s.fov) || 66, 30, 120) * Math.PI / 180, WH = Math.max(8, Number(s.wall) || 64);
      const chase = /^behind/.test(s.view || '');
      if (eye.st.camA == null || !chase) eye.st.camA = eye.angle; else eye.st.camA += angDiff(eye.angle, eye.st.camA) * Math.min(1, lastDt * 7);
      const ang = eye.st.camA * Math.PI / 180, proj = (W / 2) / Math.tan(fov / 2), fx = Math.cos(ang), fy = Math.sin(ang);
      const hc = Number(s.eye) > 0 ? Number(s.eye) : chase ? Math.max(WH * 0.75, 40) : WH / 2, over = hc > WH + 0.5; // camera height
      const walls = inst.filter(i => !i.dead && !i.hidden && (i.t._p.solid || i.t._p.pushable || i.t._p.door || (i.t._p.crumble && !i.st.falling)));
      const ec = center(eye);
      let c = ec;
      if (chase) { // the camera sits behind and above, pulled in if a wall is in the way
        let back = Math.max(90, Math.max(eye.w, eye.h) * 2.3);
        if (!over) for (const w of walls) { const d = rayBox(ec, -fx, -fy, w); if (d != null && d < back) back = Math.max(10, d - 8); }
        c = { x: ec.x - fx * back, y: ec.y - fy * back };
      }
      const bob = chase ? 0 : Math.sin((eye.st.bobT || 0) * 9) * 3, half = (chase ? H * 0.4 : H / 2) + bob, fogK = clamp((s.fog == null ? 60 : Number(s.fog)) / 100, 0, 1);
      const sky = s.sky || bgOverride || level.bg || '#1a1a40', floor = s.floor || '#3b3346';
      g.setTransform(1, 0, 0, 1, 0, 0);
      let gr = g.createLinearGradient(0, 0, 0, half);
      gr.addColorStop(0, sky); gr.addColorStop(1, shade(sky, 0.45));
      g.fillStyle = gr; g.fillRect(0, 0, W, half + 1);
      gr = g.createLinearGradient(0, half, 0, H);
      gr.addColorStop(0, shade(floor, 0.35)); gr.addColorStop(1, floor);
      g.fillStyle = gr; g.fillRect(0, half, W, H - half);
      const floors = floorThings(walls);
      if (floors.length) castFloor(c, fx, fy, proj, half, hc, floors, walls, floor, fogK);
      const CW = 2, cols = Math.ceil(W / CW);
      if (!zbuf || zbuf.length !== cols) zbuf = new Float32Array(cols);
      const zcl = over ? [] : null; // per column: [depth, top] of every wall, near to far (the camera is above the walls)
      g.imageSmoothingEnabled = false;
      const slice = (col, hit, best, xside, ra, dx, dy) => {
        const perp = best * Math.cos(ra - ang), hgt = WH * proj / perp, top = half + (hc - WH) * proj / perp;
        const hx = c.x + dx * best, hy = c.y + dy * best, along = xside ? hy - hit.y : hx - hit.x, len = xside ? hit.h : hit.w;
        const key = hit.art || hit.t.art, img = A.get(key, project, Math.floor((hit.animT || 0) * A.fps(key, project)));
        if (img) {
          const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
          let u;
          if (hit.t.tile) { const ts = Math.max(8, iw * A.scaleOf(key, project)); u = ((along % ts) + ts) % ts / ts; } else u = clamp(along / len, 0, 0.9999);
          g.drawImage(img, Math.min(iw - 1, Math.floor(u * iw)), 0, 1, ih, col * CW, top, CW, hgt);
        } else { g.fillStyle = hit.t.color || '#8a8a9a'; g.fillRect(col * CW, top, CW, hgt); }
        const dark = (xside ? 0 : 0.22) + clamp(perp / 900, 0, 1) * fogK * 0.85;
        if (dark > 0.01) { g.fillStyle = 'rgba(0,0,0,' + Math.min(0.92, dark) + ')'; g.fillRect(col * CW, top, CW, hgt); }
        return [perp, top];
      };
      for (let col = 0; col < cols; col++) {
        const ra = ang + Math.atan((col * CW + CW / 2 - W / 2) / proj), dx = Math.cos(ra), dy = Math.sin(ra);
        if (over) { // every wall on this ray, far ones first, so walls behind low walls still show
          const hits = [];
          for (const w of walls) { const d = rayBox(c, dx, dy, w, true); if (d) hits.push(d); }
          hits.sort((a, b) => b[0] - a[0]);
          const zl = [];
          for (const h of hits) zl.unshift(slice(col, h[1], h[0], h[2], ra, dx, dy));
          zcl[col] = zl; zbuf[col] = zl.length ? zl[0][0] : Infinity;
          continue;
        }
        let best = Infinity, hit = null, xside = false;
        for (const w of walls) {
          const d = rayBox(c, dx, dy, w, true);
          if (d && d[0] < best) { best = d[0]; hit = w; xside = d[2]; }
        }
        if (!hit) { zbuf[col] = Infinity; continue; }
        zbuf[col] = slice(col, hit, best, xside, ra, dx, dy)[0];
      }
      // Draws a sprite column by column, hidden behind walls that are nearer.
      const strips = (left, sw, top, sh, pw, ph, depth) => {
        const c0 = Math.max(0, Math.floor(left / CW)), c1 = Math.min(cols - 1, Math.floor((left + sw) / CW));
        for (let col = c0; col <= c1; col++) {
          let bot = top + sh;
          if (over) { for (const z of zcl[col]) { if (z[0] >= depth) break; if (z[1] < bot) bot = z[1]; } } else if (zbuf[col] <= depth) continue;
          const x0 = Math.max(left, col * CW), x1 = Math.min(left + sw, col * CW + CW), dh = bot - top;
          if (x1 <= x0 || dh <= 0.5) continue;
          g.drawImage(spriteC, (x0 - left) / sw * pw, 0, Math.max(0.01, (x1 - x0) / sw * pw), Math.max(0.01, ph * dh / sh), x0, top, x1 - x0, dh);
        }
      };
      // Things standing in the world, far ones first.
      const list = [];
      inst.forEach(n => {
        if ((n === eye && !chase) || n.dead || n.hidden || walls.includes(n) || onScreenT(n.t) || UIK[n.t.kind]) return;
        if (floors.includes(n) && !n.t._p.raceGate) return; // flat on the ground
        const oc = center(n), rx = oc.x - c.x, ry = oc.y - c.y, depth = rx * fx + ry * fy;
        if (depth < 6) return;
        list.push({ n, depth, lat: -rx * fy + ry * fx });
      });
      list.sort((a, b) => b.depth - a.depth);
      for (const o of list) {
        const n = o.n, P = n.t._p, k = proj / o.depth, kart = P.car || P.aiRacer, gate = P.raceGate;
        if (gate && gateNo(n) !== 1 && !gate.show) continue;
        if (P.itemBox && n.st.off > 0) continue;
        let sw = n.w * k, sh = n.h * k;
        if (kart) { sw = Math.max(n.w, n.h) * 0.9 * k; sh = sw * 0.62; }
        const GH = Math.max(WH, 64);
        if (gate) { sw = Math.max(n.w, n.h) * k; sh = GH * 0.22 * k; }
        const cx = W / 2 + o.lat * k, groundY = half + hc * k;
        let lift = gate ? GH * 0.78 * k : 0;
        if (P.itemBox) lift += Math.max(10, n.h * 0.45) * k;
        if (P.float) lift += Math.sin(t * (Number(P.float.speed) || 3) + n.bob) * (Number(P.float.height) || 6) * k;
        if (n.st.launched || P.mover || P.homing || P.zigzag || P.orbit || P.follow || P.bounce) lift += (WH / 2 - n.h / 2) * k; // shots and flyers float at eye height
        const left = cx - sw / 2, top = groundY - sh - lift;
        if (left > W || left + sw < 0) continue;
        const pw = kart ? 64 : gate ? 128 : Math.max(1, Math.min(512, Math.round(n.w))), ph = kart ? 40 : gate ? 24 : Math.max(1, Math.min(512, Math.round(n.h)));
        spriteC.width = pw; spriteC.height = ph;
        const sg = spriteC.getContext('2d');
        if (kart || gate) {
          if (kart) drawKartBack(sg, kartColor(n.art || n.t.art), n);
          else { const sq = 8; for (let yy = 0; yy < ph; yy += sq) for (let xx = 0; xx < pw; xx += sq) { sg.fillStyle = ((xx + yy) / sq) % 2 ? '#1d1b2e' : '#fff'; sg.fillRect(xx, yy, sq, sq); } }
          if (gate) { // poles down to the ground
            const pole = Math.max(2, 4 * k);
            [left, left + sw - pole].forEach(px => { const col = Math.floor((px + pole / 2) / CW); if (col >= 0 && col < cols && (over || zbuf[col] > o.depth)) { g.fillStyle = '#c9ccd6'; g.fillRect(px, top + sh, pole, groundY - top - sh); } });
          }
          const fog = clamp(o.depth / 900, 0, 1) * fogK * 0.85;
          if (fog > 0.02) { sg.globalCompositeOperation = 'source-atop'; sg.fillStyle = 'rgba(0,0,0,' + fog + ')'; sg.fillRect(0, 0, pw, ph); sg.globalCompositeOperation = 'source-over'; }
          strips(left, sw, top, sh, pw, ph, o.depth);
          continue;
        }
        const key = n.art || n.t.art, frame = n.t.anim === 'never' ? 0 : Math.floor((n.animT || 0) * A.fps(key, project));
        let alpha = 1;
        if (P.blink && Math.floor(t * (Number(P.blink.speed) || 3) * 2) % 2) alpha = 0.15;
        if (P.ghost) alpha *= clamp((Number(P.ghost.alpha) || 50) / 100, 0.05, 1);
        if (n.safeT > 0 && n.maxhp && Math.floor(t * 14) % 2) alpha *= 0.35;
        A.draw(sg, key !== n.t.art ? Object.assign({}, n.t, { art: key }) : n.t, project, 0, 0, pw, ph, { flip: n.flip, angle: P.spin ? n.angle : 0, text: fill(n.text), frame, alpha });
        if (n.st.flashT > 0) { sg.globalCompositeOperation = 'source-atop'; sg.fillStyle = 'rgba(255,255,255,.7)'; sg.fillRect(0, 0, pw, ph); sg.globalCompositeOperation = 'source-over'; }
        const fog = clamp(o.depth / 900, 0, 1) * fogK * 0.85;
        if (fog > 0.02) { sg.globalCompositeOperation = 'source-atop'; sg.fillStyle = 'rgba(0,0,0,' + fog + ')'; sg.fillRect(0, 0, pw, ph); sg.globalCompositeOperation = 'source-over'; }
        strips(left, sw, top, sh, pw, ph, o.depth);
        if (n.say && o.depth < 500) { g.font = 'bold 15px "Trebuchet MS", system-ui, sans-serif'; const tw = g.measureText(fill(n.say)).width + 16; g.fillStyle = '#fff'; roundRect(cx - tw / 2, top - 30, tw, 24, 8); g.fill(); g.fillStyle = '#2b1d6b'; g.textBaseline = 'middle'; g.fillText(fill(n.say), cx - tw / 2 + 8, top - 18); g.textBaseline = 'alphabetic'; }
        if ((P.talks || P.shop) && n.st.near && !modal() && !talkQ.length) { g.font = 'bold 14px system-ui'; const st2 = 'Press ' + ((P.talks || P.shop).key || 'E'), tw = g.measureText(st2).width + 14; g.fillStyle = 'rgba(255,255,255,.92)'; roundRect(cx - tw / 2, top - 28, tw, 22, 8); g.fill(); g.fillStyle = '#2b1d6b'; g.textBaseline = 'middle'; g.fillText(st2, cx - tw / 2 + 7, top - 17); g.textBaseline = 'alphabetic'; }
      }
      // Sparks and smoke.
      parts.forEach(p => {
        const rx = p.x - c.x, ry = p.y - c.y, depth = rx * fx + ry * fy;
        if (depth < 40) return; // too close to the eyes
        const k = proj / depth, px2 = W / 2 + (-rx * fy + ry * fx) * k, col = Math.floor(px2 / CW);
        if (col < 0 || col >= cols || zbuf[col] <= depth) return;
        g.globalAlpha = clamp(p.life / p.max, 0, 1); g.fillStyle = p.color;
        const r = chase ? clamp(p.size * k * 0.22, 1, 7) : clamp(p.size * k * 0.5, 1, 14); g.beginPath(); g.arc(px2, half + (hc - WH / 2) * k, r, 0, Math.PI * 2); g.fill();
      });
      g.globalAlpha = 1;
      // What it holds.
      const P = eye.t._p, hand = chase ? 'nothing' : s.hand || 'blaster', sway = Math.sin((eye.st.bobT || 0) * 4.5) * 8;
      if (hand === 'blaster') {
        const bx = W / 2 + 60 + sway, by = H - 70 + Math.abs(bob) * 2;
        if (eye.st.muzzleAt != null && clock - eye.st.muzzleAt < 0.08) { g.fillStyle = 'rgba(255,230,120,.9)'; g.beginPath(); g.arc(bx - 34, by - 52, 22, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#2d2b3d'; roundRect(bx - 40, by - 50, 34, 90, 8); g.fill();
        g.fillStyle = '#57536f'; roundRect(bx - 36, by - 46, 10, 80, 4); g.fill();
        g.fillStyle = '#3fd6e8'; g.fillRect(bx - 22, by - 30, 8, 22);
        g.fillStyle = '#1b1a26'; roundRect(bx - 14, by + 2, 40, 60, 10); g.fill();
      } else if (hand === 'steering wheel') {
        const steer = (keyDown('Right', 'D') ? 1 : 0) - (keyDown('Left', 'A') ? 1 : 0);
        eye.st.wheel = (eye.st.wheel || 0) + (steer * 0.9 - (eye.st.wheel || 0)) * 0.2;
        const wx = W / 2, wy = H + 30, r = Math.min(150, H * 0.36);
        g.fillStyle = 'rgba(25,22,40,.92)'; g.beginPath(); g.moveTo(0, H); g.lineTo(W * 0.18, H - r * 0.55); g.lineTo(W * 0.82, H - r * 0.55); g.lineTo(W, H); g.fill(); // dashboard
        g.save(); g.translate(wx, wy); g.rotate(eye.st.wheel);
        g.lineWidth = 16; g.strokeStyle = '#2a2838'; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
        g.lineWidth = 6; g.strokeStyle = '#4a4762'; g.beginPath(); g.arc(0, 0, r, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
        g.fillStyle = '#2a2838'; g.fillRect(-r, -8, r * 2, 16); g.beginPath(); g.arc(0, 0, 26, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffc915'; g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.fill();
        g.restore();
        const v = Math.abs(eye.st.v || 0);
        g.font = 'bold 20px "Trebuchet MS", system-ui, sans-serif'; g.fillStyle = '#7dff8a'; g.textAlign = 'left'; g.fillText(Math.round(v / 3) + ' km/h', 18, H - 18);
        if (eye.st.boostT > 0) { g.fillStyle = '#ffe066'; g.fillText('⚡ BOOST', 18, H - 44); }
      } else if (hand === 'sword') {
        const img = A.get('sword', project), k = P.attack && eye.st.atkT > 0 ? 1 - eye.st.atkT / SWING : 0;
        g.save(); g.translate(W / 2 + 120 + sway - k * 160, H - 20); g.rotate(-0.5 - k * 1.2);
        if (img) { g.imageSmoothingEnabled = false; g.drawImage(img, -24, -150, 96, 150); } else { g.fillStyle = '#cfd8e6'; g.fillRect(-6, -150, 12, 130); }
        g.restore();
      }
      if (s.cross !== false) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(W / 2, H / 2, 3, 0, Math.PI * 2); g.fill(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1; g.stroke(); }
      if (eye.maxhp && eye.safeT > 0) { const k = clamp(eye.safeT / (Number(P.health.safe) || 1), 0, 1); g.fillStyle = 'rgba(220,20,40,' + (0.35 * k) + ')'; g.fillRect(0, 0, W, H); }
      // A little map in the corner.
      if (s.map !== false && !race) {
        const mw = 150, mh = Math.min(150, mw * level.h / level.w), k = Math.min(mw / level.w, mh / level.h), mx = W - mw - 12, my = 12;
        g.fillStyle = 'rgba(10,10,30,.6)'; roundRect(mx - 4, my - 4, mw + 8, mh + 8, 8); g.fill();
        g.fillStyle = 'rgba(200,200,220,.85)'; walls.forEach(w => g.fillRect(mx + w.x * k, my + w.y * k, Math.max(1, w.w * k), Math.max(1, w.h * k)));
        inst.forEach(n => {
          if (n === eye || n.dead || n.hidden || walls.includes(n) || (n.t.kind && n.t.kind !== 'sprite')) return;
          const P2 = n.t._p, col = isEnemy(n) ? '#ff5470' : (P2.collect || P2.item || P2.goal) ? '#ffd23f' : P2.talks || P2.shop ? '#7cf' : null;
          if (!col) return;
          g.fillStyle = col; g.fillRect(mx + center(n).x * k - 2, my + center(n).y * k - 2, 4, 4);
        });
        const ex = mx + ec.x * k, ey = my + ec.y * k;
        g.fillStyle = '#5ef08a'; g.beginPath(); g.moveTo(ex + Math.cos(ang) * 7, ey + Math.sin(ang) * 7); g.lineTo(ex + Math.cos(ang + 2.4) * 5, ey + Math.sin(ang + 2.4) * 5); g.lineTo(ex + Math.cos(ang - 2.4) * 5, ey + Math.sin(ang - 2.4) * 5); g.fill();
      }
      // Labels that stay on the screen.
      inst.slice().sort((a, b) => ((a.t.layer == null ? 1 : a.t.layer) - (b.t.layer == null ? 1 : b.t.layer)) || (a.uid - b.uid)).forEach(n => { if (!n.dead && !n.hidden && onScreenT(n.t)) A.draw(g, n.t, project, n.x, n.y, n.w, n.h, Object.assign({ text: fill(n.text) }, uiLook(n))); });
      if (!locked && s.mouse !== false && !touchUI && levelTime < 6 && !showTitle) { g.font = 'bold 14px system-ui'; g.fillStyle = 'rgba(255,255,255,.75)'; g.textAlign = 'center'; g.fillText('Click the game to steer with the mouse', W / 2, H - 14); g.textAlign = 'left'; }
    }

    // ---------- bag, quests, questions, shops and battles ----------
    function drawHud(t, eye) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      uiRects = [];
      if (eye && eye.maxhp && eye.t._p.health.bar !== false) {
        g.font = '22px system-ui'; g.textBaseline = 'top';
        for (let i = 0; i < Math.min(eye.maxhp, 20); i++) { g.globalAlpha = i < eye.hp ? 1 : 0.25; g.fillText('❤️', 14 + i * 26, 44); }
        g.globalAlpha = 1; g.textBaseline = 'alphabetic';
      }
      // The bag.
      if (bagOrder.length) {
        const sz = 46, n = Math.min(9, bagOrder.length), bx = W - n * (sz + 6) - 8, by = H - sz - 10 - (touchUI ? Math.min(W, H) * 0.24 : 0);
        bagOrder.slice(0, 9).forEach((name, i) => {
          const x = bx + i * (sz + 6), tdef = byName[name];
          g.fillStyle = 'rgba(20,12,60,.78)'; roundRect(x, by, sz, sz, 9); g.fill();
          g.strokeStyle = '#ffc915'; g.lineWidth = 2; g.stroke();
          if (tdef) A.draw(g, tdef, project, x + 6, by + 6, sz - 12, sz - 12, {});
          g.font = 'bold 12px system-ui'; g.fillStyle = '#ffe066'; g.textBaseline = 'top'; g.fillText(String(i + 1), x + 4, by + 3);
          if (bag[name] > 1) { g.textAlign = 'right'; g.fillStyle = '#fff'; g.font = 'bold 14px system-ui'; g.textBaseline = 'bottom'; g.fillText('×' + bag[name], x + sz - 4, by + sz - 2); g.textAlign = 'left'; }
          g.textBaseline = 'alphabetic';
          uiRects.push({ x, y: by, w: sz, h: sz, bag: name });
        });
      }
      // The monster team (bottom left).
      if (team.length && !battle) {
        const sz = 40, by = H - sz - 14 - (touchUI ? Math.min(W, H) * 0.24 : 0);
        team.forEach((m, i) => {
          const x = 10 + i * (sz + 6), tdef = byName[m.name];
          g.fillStyle = 'rgba(20,12,60,.78)'; roundRect(x, by, sz, sz + 8, 8); g.fill();
          if (tdef) A.draw(g, tdef, project, x + 4, by + 3, sz - 8, sz - 8, { alpha: m.hp > 0 ? 1 : 0.35 });
          g.fillStyle = '#333'; g.fillRect(x + 4, by + sz + 1, sz - 8, 4);
          const k = clamp(m.hp / m.max, 0, 1); g.fillStyle = k > 0.5 ? '#3ecf6e' : k > 0.25 ? '#f5c518' : '#ef4444'; g.fillRect(x + 4, by + sz + 1, (sz - 8) * k, 4);
        });
      }
      // Racing: lap, place, the power-up you hold, and the start countdown.
      const racer = inst.find(i => i.t._player && !i.dead && (i.t._p.car || i.t._p.aiRacer));
      if (race && racer) drawRaceHud(racer);
      if (racer && racer.st.held) {
        const h = racer.st.held, x = W / 2 - 23, y = 10;
        g.fillStyle = 'rgba(20,12,60,.8)'; roundRect(x, y, 46, 46, 10); g.fill(); g.strokeStyle = '#ffc915'; g.lineWidth = 2; g.stroke();
        if (h.t) A.draw(g, h.t, project, x + 7, y + 7, 32, 32, {}); else { g.font = '26px system-ui'; g.textBaseline = 'middle'; g.fillText('⚡', x + 9, y + 25); }
        g.font = 'bold 12px system-ui'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(h.key, x + 23, y + 49); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      }
      if (race && race.count > -0.8) {
        const c = Math.ceil(race.count - 0.5);
        banner(c > 0 ? String(c) : 'GO!', H * 0.42, c > 0 ? 90 : 100, c > 0 ? '#fff' : '#7dff8a');
      }
      // Fighters: damage % and lives along the bottom.
      if (fightRoster.length) {
        const n2 = fightRoster.length, pw = Math.min(190, (W - 20) / n2 - 10), y = (project.counters || []).some(c => c.show) ? 50 : 8;
        fightRoster.forEach((f, i) => {
          const x = W / 2 - (n2 * (pw + 10) - 10) / 2 + i * (pw + 10), dmg = f.st.dmg || 0, out = f.dead;
          g.fillStyle = 'rgba(20,12,60,' + (out ? 0.4 : 0.78) + ')'; roundRect(x, y, pw, 60, 12); g.fill();
          const fp = playerOf(f);
          if (fp > 0 && fightRoster.some(o => o !== f && playerOf(o) > 0)) { g.strokeStyle = PCOLORS[fp]; g.lineWidth = 3; roundRect(x, y, pw, 60, 12); g.stroke(); g.fillStyle = PCOLORS[fp]; g.font = 'bold 11px system-ui'; g.textBaseline = 'top'; g.fillText('P' + fp, x + 8, y + 46); }
          else if (fp < 0) { g.fillStyle = '#b9b3e6'; g.font = 'bold 11px system-ui'; g.textBaseline = 'top'; g.fillText('CPU', x + 8, y + 46); }
          A.draw(g, f.t, project, x + 6, y + 6, 40, 40, { alpha: out ? 0.3 : 1 });
          g.textBaseline = 'top'; g.font = 'bold 13px system-ui'; g.fillStyle = '#fff'; g.fillText(shownName(f), x + 56, y + 6);
          g.font = 'bold 26px "Trebuchet MS", system-ui, sans-serif'; g.fillStyle = out ? '#888' : 'hsl(' + Math.max(0, 55 - dmg / 3) + ',100%,' + Math.max(52, 96 - dmg / 3) + '%)';
          g.fillText(out ? 'OUT' : Math.round(dmg) + '%', x + 56, y + 22);
          for (let k = 0; k < (f.st.stocks || 0); k++) { g.fillStyle = '#ffc915'; g.beginPath(); g.arc(x + pw - 12 - k * 13, y + 13, 5, 0, Math.PI * 2); g.fill(); }
          g.textBaseline = 'alphabetic';
        });
      }
      // Quests.
      const shownQ = quests.filter(q => !q.done || clock - q.t < 4);
      if (shownQ.length) {
        g.font = 'bold 15px "Trebuchet MS", system-ui, sans-serif';
        const lines = shownQ.map(q => (q.done ? '✅ ' : '◻️ ') + fill(q.name)), w = Math.min(320, Math.max(...lines.map(l => g.measureText(l).width)) + 24);
        const x = W - w - 12, y = eye && eye.t._p.fps3d.map !== false ? 180 : 12;
        g.fillStyle = 'rgba(20,12,60,.72)'; roundRect(x, y, w, 30 + lines.length * 22, 10); g.fill();
        g.fillStyle = '#ffc915'; g.textBaseline = 'top'; g.fillText('📜 Quests', x + 12, y + 8);
        lines.forEach((l, i) => { g.fillStyle = shownQ[i].done ? '#9ef0b0' : '#fff'; g.fillText(l, x + 12, y + 30 + i * 22); });
        g.textBaseline = 'alphabetic';
      }
      const menuBox = (title, sub, rows, selI, foot) => {
        const bw = Math.min(520, W - 40), rh = 38, bh = 70 + (sub ? 26 : 0) + rows.length * (rh + 6) + (foot ? 24 : 0), bx = (W - bw) / 2, by = (H - bh) / 2;
        g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, W, H);
        g.fillStyle = 'rgba(20,12,60,.96)'; g.strokeStyle = '#ffc915'; g.lineWidth = 3; roundRect(bx, by, bw, bh, 16); g.fill(); g.stroke();
        g.textBaseline = 'top'; g.font = 'bold 20px "Trebuchet MS", system-ui, sans-serif'; g.fillStyle = '#ffc915';
        wrapText(title, bw - 36).slice(0, 2).forEach((l, i) => g.fillText(l, bx + 18, by + 16 + i * 24));
        let y = by + 46 + (title.length > 40 ? 22 : 0);
        if (sub) { g.font = '16px system-ui'; g.fillStyle = '#d8d2ff'; g.fillText(sub, bx + 18, y); y += 26; }
        rows.forEach((r, i) => {
          const on = i === (selI || 0);
          g.fillStyle = on ? '#ffc915' : 'rgba(255,255,255,.1)'; roundRect(bx + 14, y, bw - 28, rh, 10); g.fill();
          g.fillStyle = on ? '#1a0f3d' : '#fff'; g.font = 'bold 17px "Trebuchet MS", system-ui, sans-serif';
          g.fillText((i + 1) + '.  ' + r.label, bx + 28 + (r.icon ? 34 : 0), y + 10);
          if (r.icon) A.draw(g, r.icon, project, bx + 26, y + 4, 30, 30, {});
          if (r.right) { g.textAlign = 'right'; g.fillText(r.right, bx + bw - 28, y + 10); g.textAlign = 'left'; }
          uiRects.push({ x: bx + 14, y, w: bw - 28, h: rh, i });
          y += rh + 6;
        });
        if (foot) { g.font = '14px system-ui'; g.fillStyle = '#b9b3e6'; g.fillText(foot, bx + 18, y + 2); }
        g.textBaseline = 'alphabetic';
      };
      if (askQ) menuBox(fill(askQ.text), '', askQ.choices.map(c => ({ label: fill(c) })), askQ.sel, 'Press a number, or use the arrows and Space');
      if (pauseUI) {
        g.fillStyle = 'rgba(10,12,40,.55)'; g.fillRect(0, 0, W, H);
        uiRects = [];
        menuBox('⏸️ Paused', project.title || '', pauseRows(), pauseUI.sel, '← → change the volume · Space to pick' + (project.pauseMenu ? ' · P to keep playing' : ''));
      }
      if (shopUI) {
        const m = shopUI.s.money;
        menuBox('🏪 ' + fill(shopUI.s.words || 'Welcome!'), (m ? m + ': ' + Math.floor(val(m)) + '   ' : '') + (shopUI.note || ''),
          shopUI.list.map(it => ({ label: it.t.name, icon: it.t, right: it.price + (m ? ' ' + m : '') })).concat([{ label: '👋 Leave' }]), shopUI.sel, 'Bought things go in your bag (bottom right).');
      }
      if (battle) {
        const b = battle, IN = 0.9;
        if (b.intro > 0.35) {
          // The swoosh into the battle screen: a flash, then black bars sweep across.
          const k = clamp((IN - b.intro) / (IN - 0.35), 0, 1);
          if (k < 0.25 && Math.floor(k * 16) % 2 === 0) { g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, 0, W, H); }
          g.fillStyle = '#0e0a24';
          const rows = 8, rh = H / rows;
          for (let i = 0; i < rows; i++) { const w2 = W * clamp(k * 1.3 - i * 0.03, 0, 1); if (i % 2) g.fillRect(W - w2, i * rh, w2, rh + 1); else g.fillRect(0, i * rh, w2, rh + 1); }
          return;
        }
        const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a1858'); gr.addColorStop(1, '#0e0a24');
        g.fillStyle = gr; g.fillRect(0, 0, W, H);
        g.fillStyle = 'rgba(255,255,255,.06)'; g.beginPath(); g.ellipse(W * 0.72, H * 0.42, 150, 30, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(W * 0.26, H * 0.74, 150, 30, 0, 0, Math.PI * 2); g.fill();
        const es = Math.min(170, H * 0.36), ex = W * 0.72 - es / 2 + (b.eshake > 0 ? (Math.random() - 0.5) * 12 : 0), ey = H * 0.42 - es + 10 + Math.sin(t * 2) * 4;
        const throwing = b.turn === 'throw', tk = throwing ? clamp(1 - b.t / 1.1, 0, 1) : 0;
        if (!b.caught && (b.ehp > 0 || b.turn !== 'close')) {
          const sq = throwing && tk > 0.45 ? Math.max(0, 1 - (tk - 0.45) * 4) : 1; // shrinks into the orb
          if (sq > 0.02) A.draw(g, b.e.art ? Object.assign({}, b.e.t, { art: b.e.art }) : b.e.t, project, ex + es * (1 - sq) / 2, ey + es * (1 - sq), es * sq, es * sq, { flip: true, frame: Math.floor(t * A.fps(b.e.art || b.e.t.art, project)), alpha: sq });
        }
        if (throwing || (b.caught && b.turn === 'close')) {
          const ot = byName[b.throwName], os = 34, k2 = Math.min(1, tk / 0.45);
          const ox = W * 0.3 + (W * 0.72 - W * 0.3) * k2 - os / 2, oy = H * 0.62 + (H * 0.36 - H * 0.62) * k2 - Math.sin(k2 * Math.PI) * 120 - os / 2 + es * 0.4 * (k2 >= 1 ? 1 : 0);
          const wig = k2 >= 1 && !b.caught ? Math.sin(t * 20) * 10 : 0;
          if (ot) A.draw(g, ot, project, ox, oy, os, os, { angle: wig + (k2 < 1 ? k2 * 720 : 0) });
          if (b.caught) { g.font = '28px system-ui'; g.fillText('✨', ox + os, oy - 6); }
        }
        const ps = Math.min(150, H * 0.32), px2 = W * 0.26 - ps / 2 + (b.shake > 0 ? (Math.random() - 0.5) * 12 : 0), py = H * 0.74 - ps + 10;
        const pt = b.mon ? byName[b.mon.name] || b.p.t : b.p.t;
        A.draw(g, pt, project, px2, py, ps, ps, { frame: Math.floor(t * A.fps(pt.art, project)) });
        const bar = (x, y, name, hp, max) => {
          g.fillStyle = 'rgba(255,255,255,.92)'; roundRect(x, y, 230, 52, 10); g.fill();
          g.fillStyle = '#1a0f3d'; g.font = 'bold 16px system-ui'; g.textBaseline = 'top'; g.fillText(name, x + 12, y + 7);
          g.font = 'bold 13px system-ui'; g.textAlign = 'right'; g.fillText(Math.max(0, hp) + ' / ' + max, x + 218, y + 9); g.textAlign = 'left';
          g.fillStyle = '#ddd'; g.fillRect(x + 12, y + 32, 206, 10);
          const k = clamp(hp / max, 0, 1); g.fillStyle = k > 0.5 ? '#3ecf6e' : k > 0.25 ? '#f5c518' : '#ef4444'; g.fillRect(x + 12, y + 32, 206 * k, 10);
          g.textBaseline = 'alphabetic';
        };
        bar(30, 30, b.e.name, b.ehp, b.emax); bar(W - 260, H * 0.5, b.mon ? b.mon.name + '  Lv ' + b.mon.lvl : b.p.name, b.php, b.pmax);
        if (team.length > 1) team.forEach((m, i) => { g.fillStyle = m.hp > 0 ? '#ffc915' : 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(W - 250 + i * 16, H * 0.5 + 64, 5, 0, Math.PI * 2); g.fill(); });
        const bx = 16, bh = 112, by = H - bh - 12, bw = W - 32;
        g.fillStyle = 'rgba(20,12,60,.95)'; g.strokeStyle = '#ffc915'; g.lineWidth = 3; roundRect(bx, by, bw, bh, 14); g.fill(); g.stroke();
        g.font = 'bold 18px "Trebuchet MS", system-ui, sans-serif'; g.fillStyle = '#fff'; g.textBaseline = 'top';
        wrapText(b.log, bw - 36).slice(0, b.turn === 'menu' ? 1 : 3).forEach((l, i) => g.fillText(l, bx + 18, by + 14 + i * 24));
        if (b.turn === 'menu') {
          const n2 = b.opts.length, ow = (bw - 36 - 10 * (n2 - 1)) / n2;
          b.opts.forEach((o, i) => {
            const x = bx + 18 + i * (ow + 10), y = by + 52, on = i === (b.sel || 0);
            g.fillStyle = on ? '#ffc915' : 'rgba(255,255,255,.12)'; roundRect(x, y, ow, 44, 10); g.fill();
            g.fillStyle = on ? '#1a0f3d' : '#fff'; g.font = 'bold ' + (n2 > 4 ? 15 : 16) + 'px system-ui'; g.textAlign = 'center'; g.fillText((i + 1) + '. ' + o[1], x + ow / 2, y + 13); g.textAlign = 'left';
            uiRects.push({ x, y, w: ow, h: 44, i });
          });
        }
        if (b.intro > 0) { g.fillStyle = 'rgba(14,10,36,' + clamp(b.intro / 0.35, 0, 1) + ')'; g.fillRect(0, 0, W, H); }
        g.textBaseline = 'alphabetic';
      }
    }

    // The race screen: big place and standings (left), lap (bottom left), time and map (right), speed (bottom right).
    function drawRaceHud(me) {
      const F = '"Trebuchet MS", system-ui, sans-serif', low = touchUI ? Math.min(W, H) * 0.24 : 0;
      const karts = inst.filter(n => isKart(n) && (!n.hidden || n === me)).map(n => ({ n, p: racePlace(n) })).sort((a, b) => a.p - b.p);
      const place = karts.find(k => k.n === me).p;
      // Two or more people racing: no big place or speed for one of them; names and laps for each.
      const humans = karts.filter(k => k.n.t._player && !k.n.hidden && playerOf(k.n) > 0), multi = new Set(humans.map(k => playerOf(k.n))).size > 1;
      let y = ((project.counters || []).some(c => c.show) ? 44 : 6) + (me.maxhp && me.t._p.health.bar !== false ? 34 : 0);
      const outline = (txt, x, yy, fillS, lw) => { g.lineWidth = lw || 6; g.strokeStyle = 'rgba(20,12,40,.85)'; g.strokeText(txt, x, yy); g.fillStyle = fillS; g.fillText(txt, x, yy); };
      g.lineJoin = 'round'; g.textBaseline = 'top'; g.textAlign = 'left';
      // Big place.
      if (!multi) {
      g.font = 'italic 900 64px ' + F;
      const gr = g.createLinearGradient(0, y, 0, y + 64), cols = place === 1 ? ['#fff6a8', '#ffb400'] : place === 2 ? ['#ffffff', '#9aa7b8'] : place === 3 ? ['#ffd2a1', '#c46a2a'] : ['#ffffff', '#c9c4ff'];
      gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]);
      outline(String(place), 14, y, gr, 8);
      const pw = g.measureText(String(place)).width;
      g.font = 'italic 900 26px ' + F; outline(ordinal(place).replace(/^\d+/, ''), 18 + pw, y + 8, gr, 6);
      y += 72;
      }
      // Standings.
      karts.slice(0, 8).forEach(k => {
        const mine = !multi && k.n === me, col = kartColor(k.n.art || k.n.t.art), kp = multi ? playerOf(k.n) : 0;
        g.fillStyle = mine ? 'rgba(255,201,21,.9)' : 'rgba(20,12,60,.62)'; roundRect(10, y, 176, 24, 8); g.fill();
        if (kp > 0) { g.strokeStyle = PCOLORS[kp]; g.lineWidth = 2.5; roundRect(10, y, 176, 24, 8); g.stroke(); }
        g.font = 'bold 14px ' + F; g.fillStyle = mine ? '#2b1d6b' : '#fff'; g.fillText(String(k.p), 18, y + 5);
        g.fillStyle = col; roundRect(36, y + 4, 22, 16, 5); g.fill(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1; g.stroke();
        g.fillStyle = mine ? '#2b1d6b' : '#fff'; g.fillText((mine ? 'You' : (kp > 0 ? 'P' + kp + ' ' : '') + shownName(k.n)).slice(0, 15), 66, y + 5);
        if (k.n.st.place) g.fillText('🏁', 160, y + 4);
        y += 28;
      });
      // Lap.
      const lap = Math.max(1, Math.min(race.laps, me.st.lap || 1));
      g.textBaseline = 'alphabetic';
      if (multi) {
        humans.slice().sort((a, b) => playerOf(a.n) - playerOf(b.n)).forEach((k, i) => {
          const hp = playerOf(k.n), l = Math.max(1, Math.min(race.laps, k.n.st.lap || 1));
          g.font = 'italic 900 26px ' + F; outline('P' + hp + ' ' + (k.n.st.place ? '🏁' : l + '/' + race.laps), 16 + i * 120, H - 14 - low, PCOLORS[hp], 6);
        });
        g.font = 'bold 14px ' + F; outline('LAPS', 16, H - 48 - low, '#fff', 4);
      } else {
      g.font = 'italic 900 22px ' + F; outline('LAP', 16, H - 52 - low, '#fff', 5);
      g.font = 'italic 900 44px ' + F; outline(lap + '/' + race.laps, 66, H - 14 - low, '#fff', 7);
      }
      // Time.
      const tm = race.time || 0, mm = Math.floor(tm / 60), ss = Math.floor(tm % 60), cs = Math.floor((tm * 100) % 100);
      const tt = mm + "'" + String(ss).padStart(2, '0') + '"' + String(cs).padStart(2, '0');
      g.font = 'italic 900 30px ' + F; g.textAlign = 'right'; g.textBaseline = 'top';
      outline(tt, W - 14, 10, '#fff', 6);
      // Map.
      const mw = Math.min(170, W * 0.22), k2 = Math.min(mw / level.w, mw / level.h), mh = level.h * k2, mx = W - mw - 14, my = 50;
      g.fillStyle = 'rgba(10,10,30,.45)'; roundRect(mx - 6, my - 6, level.w * k2 + 12, mh + 12, 10); g.fill();
      inst.forEach(n => {
        if (n.dead || n.hidden) return;
        const P = n.t._p;
        if (P.solid) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(mx + n.x * k2, my + n.y * k2, Math.max(1, n.w * k2), Math.max(1, n.h * k2)); }
        else if (P.raceGate && gateNo(n) === 1) { g.fillStyle = '#fff'; g.fillRect(mx + n.x * k2, my + n.y * k2, Math.max(2, n.w * k2), Math.max(2, n.h * k2)); }
      });
      karts.slice().reverse().forEach(k => {
        const c = center(k.n), r = k.n === me ? 5 : 4;
        g.fillStyle = kartColor(k.n.art || k.n.t.art); g.beginPath(); g.arc(mx + c.x * k2, my + c.y * k2, r, 0, Math.PI * 2); g.fill();
        g.lineWidth = k.n === me ? 2.5 : 1; g.strokeStyle = k.n === me ? '#fff' : 'rgba(0,0,0,.6)'; g.stroke();
      });
      // Speed.
      if (multi) { g.textAlign = 'left'; return; }
      const car = me.t._p.car, top = Number(car && car.speed) || 360, v = Math.abs(me.st.v || 0), sk = clamp(v / (top * 1.25), 0, 1);
      const sx = W - 78, sy = H - 34 - low, R = 54, a0 = Math.PI * 0.8, a1 = Math.PI * 2.2;
      g.lineCap = 'round';
      g.lineWidth = 12; g.strokeStyle = 'rgba(20,12,40,.7)'; g.beginPath(); g.arc(sx, sy, R, a0, a1); g.stroke();
      const sg = g.createLinearGradient(sx - R, 0, sx + R, 0); sg.addColorStop(0, '#5ef08a'); sg.addColorStop(0.6, '#ffe066'); sg.addColorStop(1, '#ff5470');
      if (sk > 0.005) { g.lineWidth = 8; g.strokeStyle = sg; g.beginPath(); g.arc(sx, sy, R, a0, a0 + (a1 - a0) * sk); g.stroke(); }
      g.lineCap = 'butt'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.font = 'italic 900 34px ' + F; outline(String(Math.round(v / 4)), sx, sy + 6, me.st.boostT > 0 ? '#ffe066' : '#fff', 6);
      g.font = 'bold 13px ' + F; outline('km/h', sx, sy + 24, '#fff', 4);
      g.textAlign = 'left';
    }

    function render() {
      const t = performance.now() / 1000;
      const z = camZoom, vw = W / z, vh = H / z;
      let sx = 0, sy = 0;
      if (shakeT > 0) { sx = Math.round((Math.random() - 0.5) * 12); sy = Math.round((Math.random() - 0.5) * 12); }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.imageSmoothingEnabled = true;
      const bgo = { camX: cam.x, camY: cam.y, t: levelTime, viewW: W, viewH: H, screenH: H, bgColor: bgOverride };
      const eye = eye3D();
      if (eye) draw3D(eye, t); else {
      drawBackground(g, level, project, bgo, false);
      const ox = -cam.x * z + sx, oy = -cam.y * z + sy;
      const list = inst.filter(i => !i.hidden).sort((a, b) => ((a.t.layer == null ? 1 : a.t.layer) - (b.t.layer == null ? 1 : b.t.layer)) || (a.uid - b.uid));
      for (const n of list) {
        const fixed = onScreenT(n.t);
        if (fixed) g.setTransform(1, 0, 0, 1, 0, 0); else g.setTransform(z, 0, 0, z, ox, oy);
        const P = n.t._p;
        let x = n.x, y = n.y, w = n.w, h = n.h, alpha = 1;
        if (P.float) y += Math.sin(t * (Number(P.float.speed) || 3) + n.bob) * (Number(P.float.height) || 6);
        if (P.pulse) { const k = 1 + Math.sin(t * (Number(P.pulse.speed) || 4) + n.bob) * (Number(P.pulse.amount) || 12) / 100; x -= (w * k - w) / 2; y -= (h * k - h) / 2; w *= k; h *= k; }
        if (n.st.squash > 0) { const k = 0.3 * n.st.squash / 0.15; y += h * k; h *= 1 - k; }
        if (P.blink && Math.floor(t * (Number(P.blink.speed) || 3) * 2) % 2) alpha = 0.15;
        if (P.crumble && n.st.ct > 0 && !n.st.falling) { x += (Math.random() - 0.5) * 4; y += (Math.random() - 0.5) * 2; }
        if (P.shadow && !fixed) { const k = (Number(P.shadow.size) || 80) / 100; g.globalAlpha = 0.28; g.fillStyle = '#000'; g.beginPath(); g.ellipse(n.x + n.w / 2, n.y + n.h - 2, Math.max(4, n.w * k / 2), Math.max(3, n.w * k * 0.13), 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
        let ang = n.angle;
        if (P.wobble) ang += Math.sin(t * (Number(P.wobble.speed) || 4) + n.bob) * (Number(P.wobble.deg) || 10);
        if (P.rainbow) g.filter = 'hue-rotate(' + Math.round((t * (Number(P.rainbow.speed) || 1) * 180 + n.bob * 40) % 360) + 'deg) saturate(1.4)';
        if (P.ghost) alpha *= clamp((Number(P.ghost.alpha) || 50) / 100, 0.05, 1);
        if (n.safeT > 0 && n.maxhp && Math.floor(t * 14) % 2) alpha *= 0.35;
        if (P.raceGate && gateNo(n) !== 1 && !P.raceGate.show) continue;
        if (P.itemBox && n.st.off > 0) alpha *= 0.12;
        if (P.fighter && n.st.inv > 0 && Math.floor(t * 14) % 2) alpha *= 0.35;
        if (P.lifetime && P.lifetime.fade !== false) { const left = (Number(P.lifetime.sec) || 3) - (n.st.life || 0); if (left < 0.5) alpha *= clamp(left / 0.5, 0, 1); }
        const key = n.art || n.st.poseArt || n.st.faceArt || n.t.art;
        const frame = n.t.anim === 'never' ? 0 : Math.floor((n.animT || 0) * A.fps(key, project));
        const swinging = P.attack && n.st.atkT > 0 && n.st.atkDir;
        if (P.attack && !swinging) drawSword(n, P.attack, null, alpha);
        if (key === n.st.poseArt && key !== n.t.art && n.t.art) {
          // An action picture with another size (like a wide punch) keeps the same scale, standing on the same spot.
          const ps = A.size(key, project), bs = A.size(n.t.art, project);
          if (ps.w && ps.h && bs.w && bs.h && (ps.w !== bs.w || ps.h !== bs.h)) { const nw = ps.w * w / bs.w, nh = ps.h * h / bs.h; x += (w - nw) / 2; y += h - nh; w = nw; h = nh; }
        }
        A.draw(g, key !== n.t.art ? Object.assign({}, n.t, { art: key }) : n.t, project, x, y, w, h, Object.assign({ flip: P.faces && !n.art ? !!n.st.faceFlip : n.flip, angle: ang, text: fill(n.text), frame, alpha }, uiLook(n)));
        if (swinging) {
          const d = n.st.atkDir, c = center(n), r = Math.max(n.w, n.h) / 2 + (Number(P.attack.reach) || 44) * 0.75, a0 = Math.atan2(d.y, d.x), k = 1 - n.st.atkT / SWING, e = 1 - (1 - k) * (1 - k);
          // a faint trail behind the blade, then the sword itself sweeping across
          g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,' + (0.55 - k * 0.45) + ')'; g.lineWidth = 6; g.beginPath(); g.arc(c.x, c.y, r * 0.92, a0 - 1.2, a0 - 1.2 + 2.4 * e); g.stroke(); g.lineCap = 'butt';
          drawSword(n, P.attack, a0 - 1.2 + 2.4 * e, alpha);
        }
        if (P.fighter && n.st.atkT > 0 && n.st.atkBox) {
          const b = n.st.atkBox, k = n.st.atkT / 0.2;
          g.fillStyle = 'rgba(255,255,255,' + (0.5 * k) + ')'; g.beginPath(); g.ellipse(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, b.h / 2.6, 0, 0, Math.PI * 2); g.fill();
          g.strokeStyle = 'rgba(255,230,120,' + (0.9 * k) + ')'; g.lineWidth = 3; g.stroke();
        }
        if (P.rainbow) g.filter = 'none';
        if (n.st.flashT > 0) {
          // flash white in the thing's own shape, not a box
          const fw = Math.max(1, Math.ceil(w)), fh = Math.max(1, Math.ceil(h));
          flashCv.width = fw; flashCv.height = fh; const fg = flashCv.getContext('2d');
          A.draw(fg, key !== n.t.art ? Object.assign({}, n.t, { art: key }) : n.t, project, 0, 0, fw, fh, Object.assign({ flip: P.faces && !n.art ? !!n.st.faceFlip : n.flip, text: fill(n.text), frame }, uiLook(n)));
          fg.globalCompositeOperation = 'source-atop'; fg.fillStyle = '#fff'; fg.fillRect(0, 0, fw, fh);
          g.globalAlpha = 0.6; g.drawImage(flashCv, x, y, fw, fh); g.globalAlpha = 1;
        }
        if (P.bomb && Number(P.bomb.sec) > 0 && (Number(P.bomb.sec) - (n.st.bt || 0)) < 1.2 && Math.floor(t * 12) % 2) { g.globalAlpha = 0.55; g.fillStyle = '#ff4040'; g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
        if (P.wind && P.wind.show !== false) {
          const d = P.wind.dir || 'up', vert = d === 'up' || d === 'down', sgn = d === 'up' || d === 'left' ? -1 : 1, span = vert ? n.h : n.w;
          g.strokeStyle = 'rgba(150,200,255,.75)'; g.lineWidth = 2; g.beginPath();
          for (let k = 0; k < 6; k++) {
            const pos = ((t * (Number(P.wind.power) || 260) * 0.6 * sgn + k * span / 3 + k * 37) % span + span) % span, cross = ((k * 0.37 + 0.1) % 1);
            if (vert) { const lx = n.x + cross * n.w, ly = n.y + pos; g.moveTo(lx, ly); g.lineTo(lx, ly + 14 * -sgn); }
            else { const ly = n.y + cross * n.h, lx = n.x + pos; g.moveTo(lx, ly); g.lineTo(lx + 14 * -sgn, ly); }
          }
          g.stroke();
        }
        if (P.checkpoint && n.st.on) { g.globalAlpha = 0.35 + 0.25 * Math.sin(t * 5); g.fillStyle = '#9bf6ff'; g.beginPath(); g.ellipse(x + w / 2, y + h, w * 0.7, 6, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
      }
      g.setTransform(z, 0, 0, z, ox, oy);
      parts.forEach(drawParticle); g.globalAlpha = 1;
      // health bars, speech bubbles and "press E" hints
      for (const n of list) {
        const P = n.t._p;
        if (P.health && P.health.bar !== false && n.maxhp) {
          const bw = Math.max(30, Math.min(80, n.w)), bx = n.x + n.w / 2 - bw / 2, by = n.y - 12;
          g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(bx - 1, by - 1, bw + 2, 7);
          const k = clamp(n.hp / n.maxhp, 0, 1);
          g.fillStyle = k > 0.5 ? '#4ade80' : k > 0.25 ? '#facc15' : '#f87171'; g.fillRect(bx, by, bw * k, 5);
        }
        if (((P.talks && !P.talks.auto) || P.shop) && n.st.near && !talkQ.length && !modal()) {
          g.font = 'bold 14px system-ui, sans-serif'; const s = (P.shop ? '🏪 ' : '') + 'Press ' + (touchUI ? 'B' : ((P.talks || P.shop).key || 'E')), tw = g.measureText(s).width + 14;
          g.fillStyle = 'rgba(255,255,255,.92)'; roundRect(n.x + n.w / 2 - tw / 2, n.y - 30, tw, 22, 8); g.fill();
          g.fillStyle = '#2b1d6b'; g.textBaseline = 'middle'; g.fillText(s, n.x + n.w / 2 - tw / 2 + 7, n.y - 19); g.textBaseline = 'alphabetic';
        }
        if (n.say) {
          g.font = 'bold 16px "Trebuchet MS", system-ui, sans-serif';
          const lines = wrapText(fill(n.say), 200), tw = Math.max(...lines.map(l => g.measureText(l).width)) + 20, th = lines.length * 20 + 12;
          const bx = clamp(n.x + n.w / 2 - tw / 2, cam.x + 4, cam.x + vw - tw - 4), by = n.y - th - 14;
          g.fillStyle = '#fff'; g.strokeStyle = '#2b1d6b'; g.lineWidth = 2; roundRect(bx, by, tw, th, 10); g.fill(); g.stroke();
          g.beginPath(); g.moveTo(n.x + n.w / 2 - 6, by + th - 1); g.lineTo(n.x + n.w / 2, by + th + 9); g.lineTo(n.x + n.w / 2 + 6, by + th - 1); g.fill();
          g.fillStyle = '#2b1d6b'; g.textBaseline = 'top'; lines.forEach((l, i) => g.fillText(l, bx + 10, by + 7 + i * 20)); g.textBaseline = 'alphabetic';
        }
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      drawBackground(g, level, project, bgo, true);
      // Dark levels: things with the Light power cut glowing holes in the dark.
      const lights = list.filter(n => n.t._p.light);
      if (lights.length) {
        if (!darkC) darkC = document.createElement('canvas');
        if (darkC.width !== W || darkC.height !== H) { darkC.width = W; darkC.height = H; }
        const d = darkC.getContext('2d');
        d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H);
        d.fillStyle = 'rgba(4,4,18,' + clamp(Math.max(...lights.map(n => Number(n.t._p.light.dark) || 88)) / 100, 0, 1) + ')'; d.fillRect(0, 0, W, H);
        d.globalCompositeOperation = 'destination-out';
        lights.forEach(n => {
          const L = n.t._p.light, c = center(n), lx = (c.x - cam.x) * z + sx, ly = (c.y - cam.y) * z + sy;
          const r = Math.max(10, (Number(L.radius) || 170) * z * (L.flicker ? 1 + Math.sin(t * 9 + n.bob) * 0.04 + (Math.random() - 0.5) * 0.04 : 1));
          const gr = d.createRadialGradient(lx, ly, r * 0.3, lx, ly, r);
          gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
          d.fillStyle = gr; d.fillRect(lx - r, ly - r, r * 2, r * 2);
        });
        g.drawImage(darkC, 0, 0);
      }
      }
      drawHud(t, eye);
      if (flashT > 0) { g.globalAlpha = clamp(flashT / 0.25, 0, 1) * 0.8; g.fillStyle = flashColor; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      // Counters shown on screen.
      const shown = level.menu ? [] : (project.counters || []).filter(c => c.show);
      if (shown.length) {
        g.font = 'bold 22px "Trebuchet MS", system-ui, sans-serif';
        g.textBaseline = 'top'; g.lineJoin = 'round';
        let x = 14;
        shown.forEach(c => {
          const v = val(c.name), s = c.name + ': ' + (c.tick ? Math.max(0, Math.ceil(v - 1e-9)) : Math.round(v * 100) / 100);
          g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,.7)'; g.strokeText(s, x, 12);
          g.fillStyle = '#fff'; g.fillText(s, x, 12);
          x += g.measureText(s).width + 28;
        });
        g.textBaseline = 'alphabetic';
      }
      if (touchUI && !end && !showTitle) {
        touchButtons().forEach(b => {
          g.globalAlpha = held[b.k] ? 0.55 : 0.3; g.fillStyle = '#ffffff';
          g.beginPath(); g.arc(b.x, b.y, b.r, 0, Math.PI * 2); g.fill();
          g.globalAlpha = 0.85; g.fillStyle = '#1a0f3d'; g.font = 'bold ' + Math.round(b.r * 0.8) + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText(b.label, b.x, b.y + 1); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
        });
        g.globalAlpha = 1;
      }
      if (talkQ.length) {
        const tk = talkQ[0], bh = Math.min(170, H * 0.34), bx = 16, by = H - bh - 14, bw = W - 32;
        g.fillStyle = 'rgba(20,12,60,.92)'; g.strokeStyle = '#ffc915'; g.lineWidth = 3; roundRect(bx, by, bw, bh, 14); g.fill(); g.stroke();
        let ty = by + 14;
        g.textBaseline = 'top';
        if (tk.name) { g.font = 'bold 20px "Trebuchet MS", system-ui, sans-serif'; g.fillStyle = '#ffc915'; g.fillText(fill(tk.name), bx + 18, ty); ty += 28; }
        g.font = '20px "Trebuchet MS", system-ui, sans-serif'; g.fillStyle = '#fff';
        wrapText(fill(tk.text), bw - 36).slice(0, 5).forEach((l, i) => g.fillText(l, bx + 18, ty + i * 26));
        g.font = 'bold 14px system-ui'; g.fillStyle = '#b9b3e6'; g.textAlign = 'right';
        g.fillText((talkQ.length > 1 ? '▶ more' : '✓') + '  (click or press any key)', bx + bw - 16, by + bh - 24);
        g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      }
      if (!eye3D()) drawPlayerTags();
      drawCursors();
      if (padNote) {
        padNote.t -= lastFrameDt;
        if (padNote.t <= 0) padNote = null;
        else { g.save(); g.globalAlpha = Math.min(1, padNote.t * 2); g.font = 'bold 15px system-ui, sans-serif'; const tw = g.measureText(padNote.text).width + 28; g.fillStyle = 'rgba(20,12,60,.85)'; roundRect(W / 2 - tw / 2, H - 44, tw, 30, 15); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(padNote.text, W / 2, H - 29); g.restore(); }
      }
      if (msg && !modal()) banner(fill(msg.text), H * 0.28, 38, '#ffe066');
      if (end) {
        g.fillStyle = 'rgba(10,12,40,.72)'; g.fillRect(0, 0, W, H);
        banner(fill(end.text), H * 0.42, 52, end.win ? '#ffe066' : '#ff8a8a');
        banner('Press Space or click to play again', H * 0.62, 22, '#fff');
      }
      if (showTitle) {
        // A game that opens on its own menu screen already shows its title: just a light cover.
        const own = level && level.menu;
        g.fillStyle = own ? 'rgba(10,12,40,.3)' : 'rgba(10,12,40,.6)'; g.fillRect(0, 0, W, H);
        if (!own) banner(project.title || 'My Game', H * 0.4, 50, '#ffe066');
        if (project.subtitle && !own) banner(project.subtitle, H * 0.52, 22, '#ffffff');
        banner(touchUI ? 'Tap to start' : 'Click or press any key to start', own ? H * 0.5 : H * 0.66, own ? 26 : 22, '#fff');
      }
      if (problem) {
        g.fillStyle = 'rgba(120,10,30,.88)'; g.fillRect(0, H - 92, W, 92);
        g.font = 'bold 18px system-ui, sans-serif'; g.fillStyle = '#fff'; g.textBaseline = 'top';
        g.fillText(problem.rule ? 'Problem in rule ' + problem.rule + ':' : 'Problem:', 14, H - 82);
        g.font = '16px system-ui, sans-serif';
        const words = problem.message.split(' '); let line = '', y = H - 56;
        words.forEach(w => { if (g.measureText(line + w).width > W - 28) { g.fillText(line, 14, y); y += 20; line = ''; } line += w + ' '; });
        g.fillText(line, 14, y);
        g.textBaseline = 'alphabetic';
      }
    }

    // ---------- input ----------
    function toScreen(e) {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
    }
    function toWorld(e) { const s = toScreen(e); return { x: s.x / camZoom + cam.x, y: s.y / camZoom + cam.y, sx: s.x, sy: s.y }; }
    const BLOCK = { Space: 1, Up: 1, Down: 1, Left: 1, Right: 1 };
    // Question boxes, shops and battles take the keys and clicks while they are open.
    let uiRects = [];
    function uiPick(i) {
      if (pauseUI) { pauseUI.sel = i; pausePick(i); return; }
      if (askQ) { if (i < 0 || i >= askQ.choices.length) return; if (askQ.counter) counters[askQ.counter] = i + 1; askQ = null; sfx('click'); return; }
      if (shopUI) { if (i === shopUI.list.length) { shopUI = null; sfx('door'); } else buy(i); return; }
      if (battle) battleAct(i);
    }
    function uiKey(k) {
      if (pauseUI) {
        const rows = pauseRows(), r = rows[pauseUI.sel] || {};
        if ((k === 'P' && project.pauseMenu) || k === 'Escape') { pauseUI = null; sfx('click'); return; }
        if (/^[1-9]$/.test(k)) { pauseUI.sel = Math.min(rows.length - 1, Number(k) - 1); pausePick(pauseUI.sel); return; }
        if ((k === 'Left' || k === 'A' || k === 'Right' || k === 'D') && (r.k === 'sound' || r.k === 'music')) { setSetting(r.k, settings[r.k] + (k === 'Left' || k === 'A' ? -10 : 10)); if (r.k === 'sound') sfx('blip'); return; }
        if (k === 'Up' || k === 'W') { pauseUI.sel = (pauseUI.sel + rows.length - 1) % rows.length; sfx('click'); }
        else if (k === 'Down' || k === 'S') { pauseUI.sel = (pauseUI.sel + 1) % rows.length; sfx('click'); }
        else if (k === 'Space' || k === 'Enter') pausePick(pauseUI.sel);
        return;
      }
      const box = askQ || shopUI || battle, count = askQ ? askQ.choices.length : shopUI ? shopUI.list.length + 1 : battle.opts.length;
      if (battle && (battle.turn !== 'menu' || battle.intro > 0)) { if (k === 'Space' || k === 'Enter') battle.t = Math.min(battle.t, 0.05); return; }
      box.sel = box.sel || 0;
      if (/^[1-9]$/.test(k)) { uiPick(Number(k) - 1); return; }
      if (k === 'Up' || k === 'W' || k === 'Left' || k === 'A') { box.sel = (box.sel + count - 1) % count; sfx('click'); }
      else if (k === 'Down' || k === 'S' || k === 'Right' || k === 'D') { box.sel = (box.sel + 1) % count; sfx('click'); }
      else if (k === 'Space' || k === 'Enter') uiPick(box.sel);
      else if (shopUI && (k === (shopUI.s.key || 'E') || k === 'X')) { shopUI = null; sfx('door'); }
    }
    function eye3D() { return inst.find(i => i.t._p.fps3d && !i.dead); }
    function shootKey(n) { const P = n.t._p; return (P.shooter && P.shooter.key) || (P.attack && P.attack.key) || 'Space'; }
    document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === canvas; });
    function onKeyDown(e) {
      const k = keyName(e);
      if (BLOCK[k]) e.preventDefault();
      audio();
      if (showTitle) { showTitle = false; return; }
      if (talkQ.length) { if (!e.repeat) talkQ.shift(); held[k] = true; return; }
      if (k === 'P' && project.pauseMenu && !pauseUI && !e.repeat && !modal()) { openPause(); return; }
      if (modal()) { if (!e.repeat) uiKey(k); held[k] = true; return; }
      if (!held[k] && !e.repeat && SEM[k] && !end) {
        const p = Object.keys(PKEYS).find(q => Object.values(PKEYS[q]).some(a => a.includes(k)));
        if (navUI(Number(p) || 0, SEM[k] === 'Y' ? '' : SEM[k])) { held[k] = true; return; }
      }
      if (!held[k]) pressed[k] = true;
      held[k] = true;
      if (end && (k === 'Space' || k === 'Enter')) restartGame();
    }
    function onKeyUp(e) { const k = keyName(e); if (held[k]) released[k] = true; held[k] = false; }
    const touchPtr = {};
    function buttonAt(s) { return touchUI ? touchButtons().find(b => Math.hypot(s.x - b.x, s.y - b.y) <= b.r * 1.25) : null; }
    function onDown(e) {
      audio();
      if (showTitle) { showTitle = false; return; }
      if (end) { restartGame(); return; }
      if (talkQ.length) { talkQ.shift(); return; }
      if (modal()) { const sp = toScreen(e), r = uiRects.find(q => sp.x >= q.x && sp.x <= q.x + q.w && sp.y >= q.y && sp.y <= q.y + q.h); if (r) uiPick(r.i); return; }
      const sp0 = toScreen(e), slot = uiRects.find(q => q.bag && sp0.x >= q.x && sp0.x <= q.x + q.w && sp0.y >= q.y && sp0.y <= q.y + q.h);
      if (slot) { useItem(slot.bag); return; }
      // Buttons, sliders and switches: clicking them doesn't also make the player jump or shoot.
      if (!locked) {
        const pw = toWorld(e), ui = uiUnder(pw);
        if (ui) {
          Object.assign(mouse, { x: pw.x, y: pw.y, sx: pw.sx, sy: pw.sy, uiClick: true, down: true, ui });
          ui.st.down = true;
          if (ui.t.kind === 'switch') uiSet(ui, uiVal(ui) ? 0 : 1);
          if (ui.t.kind === 'slider') slide(ui, pw);
          if (ui.t.kind === 'button' && ui.t.pick && ui.t.pickAs && byId[ui.t.pick] && byId[ui.t.pickAs]) choosePick(byId[ui.t.pickAs], byId[ui.t.pick]);
          const snd = ui.t.sound == null ? 'click' : ui.t.sound;
          if (snd) sfx(snd, project);
          e.preventDefault();
          return;
        }
      }
      const eye = eye3D();
      if (eye && !touchUI && eye.t._p.fps3d.mouse !== false) {
        if (!locked && canvas.requestPointerLock) { try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (err) { /* not allowed here */ } }
        if (locked) { const k = shootKey(eye); if (!held[k]) pressed[k] = true; held[k] = true; mouse.lockKey = k; return; }
      }
      const p = toWorld(e);
      const b = buttonAt(p);
      if (b) { touchPtr[e.pointerId] = b.k; if (!held[b.k]) pressed[b.k] = true; held[b.k] = true; e.preventDefault(); return; }
      mouse.x = p.x; mouse.y = p.y; mouse.sx = p.sx; mouse.sy = p.sy; mouse.clicked = true; mouse.down = true;
      const hit = inst.filter(i => !i.hidden && i.t._p.drag && p.x >= i.x && p.x <= i.x + i.w && p.y >= i.y && p.y <= i.y + i.h).pop();
      if (hit) { mouse.drag = hit; mouse.dragDx = p.x - hit.x; mouse.dragDy = p.y - hit.y; }
    }
    function onMove(e) {
      if (locked) { const eye = eye3D(); if (eye && !modal()) eye.angle = ((eye.angle + (e.movementX || 0) * 0.18) % 360 + 360) % 360; return; }
      const p = toWorld(e);
      if (touchPtr[e.pointerId]) {
        const b = buttonAt(p), old = touchPtr[e.pointerId];
        if (b && b.k !== old) { held[old] = false; released[old] = true; touchPtr[e.pointerId] = b.k; if (!held[b.k]) pressed[b.k] = true; held[b.k] = true; }
        return;
      }
      mouse.x = p.x; mouse.y = p.y; mouse.sx = p.sx; mouse.sy = p.sy;
      if (mouse.ui && mouse.ui.t.kind === 'slider' && !modal()) slide(mouse.ui, p);
    }
    function onUp(e) {
      const k = e && touchPtr[e.pointerId];
      if (k) { held[k] = false; released[k] = true; delete touchPtr[e.pointerId]; return; }
      if (mouse.lockKey) { held[mouse.lockKey] = false; released[mouse.lockKey] = true; mouse.lockKey = null; }
      if (mouse.ui) { mouse.ui.st.down = false; mouse.ui = null; }
      mouse.down = false; mouse.drag = null;
    }
    function uiUnder(p) { return inst.filter(i => UIK[i.t.kind] && !i.hidden && !i.dead && inside(i, p)).sort((a, b) => ((a.t.layer == null ? 1 : a.t.layer) - (b.t.layer == null ? 1 : b.t.layer)) || (a.uid - b.uid)).pop() || null; }
    function onBlur() { for (const k in held) held[k] = false; }

    // ---------- controllers ----------
    // Controllers 1-4 (in the order the browser lists them) are players 1-4. A browser only lists a
    // controller after one of its buttons is pressed.
    let padClick = null, padNote = null, lastFrameDt = 0;
    function pollPads() {
      let list = [];
      try { list = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(g => g && g.connected !== false) : []; } catch (e) { list = []; }
      const was = Object.assign({}, pads);
      for (const k in pads) delete pads[k];
      list.sort((a, b) => a.index - b.index).slice(0, 4).forEach((gp, i) => {
        const p = i + 1, b = j => !!(gp.buttons[j] && (gp.buttons[j].pressed || gp.buttons[j].value > 0.5));
        const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
        const now = { L: ax < -0.5 || b(14), R: ax > 0.5 || b(15), U: ay < -0.5 || b(12), D: ay > 0.5 || b(13), A: b(0), B: b(1), X: b(2), Y: b(3), S: b(9) };
        pads[p] = true;
        if (!was[p]) padNote = { text: '🎮 Controller ' + p + ' is ready (player ' + p + ')', t: 2.5 };
        for (const k in now) {
          const q = 'pad' + p + ':' + k, before = !!held[q];
          held[q] = now[k];
          if (now[k] && !before && !padEdge(p, k)) pressed[q] = true;
          if (!now[k] && before) released[q] = true;
        }
      });
      for (const p in was) if (!pads[p]) ['L', 'R', 'U', 'D', 'A', 'B', 'X', 'Y', 'S'].forEach(k => { held['pad' + p + ':' + k] = false; });
    }
    // A controller button that works the screens around the game. Returns true when it was used up.
    function padEdge(p, k) {
      if (showTitle) { showTitle = false; return true; }
      if (talkQ.length) { talkQ.shift(); return true; }
      if (end) { if (k === 'A' || k === 'S') restartGame(); return true; }
      if (k === 'S') { if (modal()) uiKey('Escape'); else if (project.pauseMenu) openPause(); return true; }
      if (modal()) { const m = { L: 'Left', R: 'Right', U: 'Up', D: 'Down', A: 'Enter', X: 'Enter', B: 'Escape' }[k]; if (m) uiKey(m); return true; }
      return navUI(p, { X: 'A' }[k] || k);
    }
    // Menu cursors: on a menu (a level with no one to play), the d-pad or keys move a cursor over the
    // buttons and A presses them. Picture cards for player N are worked by player N's cursor.
    const uiFoc = {};
    function cardOwner(t) {
      if (!(t.kind === 'button' && t.pick && t.pickAs && byId[t.pickAs])) return null;
      const a = byId[t.pickAs], f = a._p && a._p.fighter;
      const c = f ? (f.controls || 'you') : '';
      const p = f ? (/^player ([1-4])/.test(c) ? Number(c.match(/^player ([1-4])/)[1]) : 0) : (Number(a.player) || 0);
      return p;
    }
    function navUI(p, k) {
      if (!/^[LRUDA]$/.test(k)) return false;
      if (players().some(n => !n.hidden)) return false;
      const ui = inst.filter(i => UIK[i.t.kind] && !i.hidden && !i.dead);
      if (!ui.length) return false;
      const owners = new Set(ui.map(i => cardOwner(i.t)).filter(o => o != null));
      const c = owners.has(p) ? p : (owners.has(0) || !owners.size ? 0 : null);
      if (c == null) return false;
      const mine = ui.filter(i => { const o = cardOwner(i.t); return o == null || o === c; });
      const box = i => onScreenT(i.t) ? { x: i.x, y: i.y } : { x: (i.x - cam.x) * camZoom, y: (i.y - cam.y) * camZoom };
      const mid = i => { const b = box(i); return { x: b.x + i.w / 2, y: b.y + i.h / 2 }; };
      let f = uiFoc[c] && mine.includes(uiFoc[c]) ? uiFoc[c] : null;
      // The first arrow press shows the cursor; until then A / Space / Enter are left to the game's rules.
      if (!f) { if (k === 'A') return false; uiFoc[c] = mine.slice().sort((a, b) => (mid(a).y - mid(b).y) || (mid(a).x - mid(b).x))[0]; sfx('click'); return true; }
      if (k === 'A') {
        if (f.t.kind === 'switch') uiSet(f, uiVal(f) ? 0 : 1);
        if (f.t.kind === 'button' && f.t.pick && f.t.pickAs && byId[f.t.pick] && byId[f.t.pickAs]) choosePick(byId[f.t.pickAs], byId[f.t.pick]);
        padClick = f; f.st.downT = 0.12;
        const snd = f.t.sound == null ? 'click' : f.t.sound; if (snd) sfx(snd, project);
        return true;
      }
      if (f.t.kind === 'slider' && (k === 'L' || k === 'R')) {
        const [a, b] = uiRange(f), stp = Math.max(Math.abs(Number(f.t.step) || 1), (b - a) / 10);
        uiSet(f, clamp(Math.round((uiVal(f) + (k === 'L' ? -stp : stp)) * 1000) / 1000, a, b)); sfx('blip'); return true;
      }
      const d = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }[k], o = mid(f);
      let best = null, bs = Infinity;
      mine.forEach(i => {
        if (i === f) return;
        const m = mid(i), dx = m.x - o.x, dy = m.y - o.y, along = dx * d[0] + dy * d[1];
        if (along <= 4) return;
        const sc = along + Math.abs(dx * d[1] + dy * d[0]) * 2.5;
        if (sc < bs) { bs = sc; best = i; }
      });
      if (best) { uiFoc[c] = best; sfx('click'); }
      return true;
    }
    function drawCursors() {
      Object.keys(uiFoc).forEach(c => {
        const i = uiFoc[c];
        if (!i || i.dead || i.hidden || !inst.includes(i)) { delete uiFoc[c]; return; }
        const x = onScreenT(i.t) ? i.x : (i.x - cam.x) * camZoom, y = onScreenT(i.t) ? i.y : (i.y - cam.y) * camZoom, w = i.w * (onScreenT(i.t) ? 1 : camZoom), h = i.h * (onScreenT(i.t) ? 1 : camZoom);
        const col = PCOLORS[c] || '#fff', pulse = 0.65 + 0.35 * Math.sin(clock * 8);
        g.save(); g.globalAlpha = pulse; g.strokeStyle = col; g.lineWidth = 4; g.setLineDash([10, 6]); g.lineDashOffset = -clock * 30;
        g.beginPath(); g.rect(x - 5, y - 5, w + 10, h + 10); g.stroke(); g.setLineDash([]);
        if (Number(c) > 0) { g.globalAlpha = 1; g.fillStyle = col; g.fillRect(x - 7, y - 24, 34, 20); g.fillStyle = '#10102a'; g.font = 'bold 14px system-ui, sans-serif'; g.textBaseline = 'middle'; g.fillText('P' + c, x - 1, y - 14); }
        g.restore();
      });
    }
    // A small coloured tag over each player when two or more people play.
    function drawPlayerTags() {
      const ps = inst.filter(n => !n.dead && !n.hidden && playerOf(n) > 0);
      if (new Set(ps.map(playerOf)).size < 2) return;
      ps.forEach(n => {
        const p = playerOf(n), x = (n.x + n.w / 2 - cam.x) * camZoom, y = (n.y - cam.y) * camZoom - 10;
        g.save(); g.fillStyle = PCOLORS[p]; g.strokeStyle = '#10102a'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x - 15, y - 20); g.lineTo(x + 15, y - 20); g.lineTo(x + 15, y - 6); g.lineTo(x + 5, y - 6); g.lineTo(x, y); g.lineTo(x - 5, y - 6); g.lineTo(x - 15, y - 6); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#10102a'; g.font = 'bold 12px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P' + p, x, y - 13);
        g.restore();
      });
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    // ---------- live view for the editor ----------
    // The editor can show which rules fire and what the counters are while the game plays.
    let liveFired = opts.onLive ? {} : null, liveT = 0;
    function liveTick(now) {
      if (!liveFired || now - liveT < 120) return;
      liveT = now;
      const c = {};
      (project.counters || []).forEach(k => { c[k.name] = Math.round(val(k.name) * 100) / 100; });
      try { opts.onLive({ fired: Object.keys(liveFired).map(Number), counters: c, level: level ? level.name : '' }); } catch (e) { /* ignore */ }
      liveFired = {};
    }

    // ---------- main loop ----------
    restartGame();
    let last = performance.now(), raf = 0;
    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now; lastFrameDt = dt;
      pollPads();
      if (running && !problem && !end && !showTitle && !talkQ.length && !modal()) step(dt * speed);
      if (battle && !problem) battleStep(dt);
      for (const k in pressed) delete pressed[k];
      for (const k in released) delete released[k];
      mouse.clicked = false; mouse.uiClick = false; padClick = null;
      // Hover look for buttons, and a pointing-hand cursor over anything clickable.
      let hand = false;
      if (!modal() && !locked) inst.forEach(i => { if (UIK[i.t.kind]) { i.st.hover = !i.hidden && !i.dead && inside(i, mouse); if (i.st.hover) hand = true; } });
      const cur = hand ? 'pointer' : '';
      if (canvas.style.cursor !== cur) canvas.style.cursor = cur;
      render();
      liveTick(now);
    }
    raf = requestAnimationFrame(frame);

    return {
      stop() {
        cancelAnimationFrame(raf);
        if (opts.silent && silent > 0) silent--;
        stopMusic();
        try { if (document.pointerLockElement === canvas) document.exitPointerLock(); } catch (e) { /* ignore */ }
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('blur', onBlur);
        canvas.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      },
      // For tests: peek at the game.
      peek: () => ({ level: level.name, counters: Object.assign({}, counters), things: inst.map(i => ({ name: i.name, x: i.x, y: i.y, ground: i.ground, hp: i.hp, angle: i.angle, lap: i.st.lap, place: i.st.place, dmg: i.st.dmg, stocks: i.st.stocks, held: i.st.held ? (i.st.held.boost ? 'boost' : i.st.held.t.name) : null })), team: JSON.parse(JSON.stringify(team)), race: race && { count: race.count, laps: race.laps }, end, problem, talk: talkQ.slice(), particles: parts.length, music: music.name,
        bag: Object.assign({}, bag), quests: JSON.parse(JSON.stringify(quests)), battle: battle && { turn: battle.turn, ehp: battle.ehp, php: battle.php, log: battle.log }, ask: !!askQ, shop: !!shopUI }),
    };
  }

  window.GS_ENGINE = { start, sfx, drawBackground, playMusic, stopMusic, SONGS, FX };
})();
