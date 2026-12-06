// XENO SWARM - an alien crowd-runner.
// Mode 1 "Swarm Run": steer a swarm of aliens down a space highway, pick and SHOOT math gates,
//   crack crystal pods for power-ups, dodge hazards, crush Mech squads and storm the Mech Citadel.
// Mode 2 "Saucer Siege" (every 3rd level): slide your saucer, hold to drop aliens through moving
//   multiplier gates and smash the enemy citadel before its Mechs reach you.
// Every 5th level is a boss citadel that fires plasma bombs back at you.
import * as THREE from 'three';

// ======================================================================
//  SAVE DATA
// ======================================================================
const SAVE_KEY = 'xenoSwarm.v1';
const save = Object.assign({ level: 1, coins: 0, up: {}, skin: 0, owned: [0], sound: true, music: true, best: 0, stars: {}, seen: [] },
  JSON.parse(localStorage.getItem(SAVE_KEY) || '{}'));
save.up = Object.assign({ crowd: 0, rate: 0, power: 0, coin: 0 }, save.up);
const persist = () => localStorage.setItem(SAVE_KEY, JSON.stringify(save));

const SKINS = [ // body = carapace colour, glow = eyes, antenna tips and back stripes
  { name: 'Void Xeno', body: '#8b3fd9', glow: '#a8ff2e', cost: 0 },
  { name: 'Toxic Hive', body: '#3c9e3a', glow: '#e45cff', cost: 300 },
  { name: 'Blood Moon', body: '#b3263a', glow: '#ffd23f', cost: 600 },
  { name: 'Frost Brood', body: '#5aa8d6', glow: '#effcff', cost: 1000 },
  { name: 'Golden Queen', body: '#d6a32e', glow: '#ff4fd8', cost: 1600 },
  { name: 'Shadow Stalker', body: '#2e2440', glow: '#ff3030', cost: 2500 },
  { name: 'Chrome Swarm', body: '#c9ccd6', glow: '#4ff0ff', cost: 4000 },
  { name: 'Ember Wraith', body: '#e0521f', glow: '#fff26b', cost: 5500, fx: 'pulse' },
  { name: 'Deep Leviathan', body: '#1d6f8a', glow: '#5dffd8', cost: 7500 },
  { name: 'Spore Mother', body: '#7a8f2e', glow: '#ff8ad8', cost: 9500, fx: 'duo', alt: '#a8466e' },
  { name: 'Neon Phantom', body: '#1a1a2e', glow: '#ff2bd6', cost: 12000, fx: 'duo', alt: '#00d4ff' },
  { name: 'Ruby Empress', body: '#9e1240', glow: '#ffffff', cost: 15000, fx: 'pulse' },
  { name: 'Mech Hunter', body: '#5e6878', glow: '#ff9a3d', world: 5, desc: 'Conquer 5 worlds to unlock' },
  { name: 'Galaxy Swarm', body: '#2a1a6e', glow: '#ffe066', world: 10, fx: 'galaxy', desc: 'Conquer 10 worlds to unlock' },
  { name: 'Rainbow Hive', body: '#ff4f4f', glow: '#ffffff', world: 15, fx: 'rainbow', desc: 'Conquer all 15 worlds to unlock' },
];
const UPS = {
  crowd: { name: 'Bigger Swarm', desc: 'Start every level with +2 aliens', ico: '👽', base: 40 },
  rate: { name: 'Blaster Speed', desc: 'Shoot faster (runs) / drop faster (siege)', ico: '⚡', base: 55 },
  power: { name: 'Blaster Power', desc: 'Each shot powers gates & hurts Mechs more', ico: '💥', base: 80 },
  coin: { name: 'Space Loot', desc: '+15% coins from every level', ico: '💰', base: 65 },
};
const UP_MAX = 20;
// 15 worlds x 10 levels. Level 5 of each world is a mini-boss, level 10 the world boss.
const WORLDS = [
  { name: 'Nebula Gate', sky: ['#0a0420', '#3a1d6e', '#b44dff'], ground: '#5b2d86', road: '#8a86b0', crystals: ['#a8ff2e', '#b07bff', '#7df7ff'], haz: 'spinner' },
  { name: 'Toxic Moon', sky: ['#06140a', '#1f4a1e', '#a8ff2e'], ground: '#3d5a1f', road: '#8aa07a', crystals: ['#a8ff2e', '#e45cff', '#5dff9a'], haz: 'acid' },
  { name: 'Crimson Dunes', sky: ['#1a0508', '#6e1d2a', '#ff7a3d'], ground: '#8a3a22', road: '#b08a80', crystals: ['#ff7a3d', '#ffd23f', '#a8ff2e'], haz: 'saw' },
  { name: 'Frost Rings', sky: ['#04101e', '#1d4a6e', '#bff4ff'], ground: '#4a7aa0', road: '#b8c8dc', crystals: ['#bff4ff', '#7df7ff', '#b07bff'], haz: 'laser' },
  { name: 'Crystal Abyss', sky: ['#14041a', '#5a1d6e', '#ff6bd8'], ground: '#6e2d86', road: '#a888b8', crystals: ['#ff6bd8', '#7df7ff', '#a8ff2e'], haz: 'spinner' },
  { name: 'Iron Foundry', sky: ['#0e0c0c', '#3e342e', '#ff9a3d'], ground: '#4a4038', road: '#9a948e', crystals: ['#ff9a3d', '#ffd23f', '#a8ff2e'], haz: 'saw' },
  { name: 'Solar Forge', sky: ['#1a1004', '#6e4a1d', '#ffe066'], ground: '#a0742e', road: '#c8b48a', crystals: ['#ffe066', '#ff7a3d', '#a8ff2e'], haz: 'laser' },
  { name: 'Shadow Rift', sky: ['#020104', '#1a0f2a', '#6b2fe0'], ground: '#1e1430', road: '#5e5478', crystals: ['#6b2fe0', '#a8ff2e', '#ff3030'], haz: 'acid' },
  { name: 'Storm Giant', sky: ['#020e12', '#1d5a5e', '#4ff0ff'], ground: '#245a64', road: '#8ab4b8', crystals: ['#4ff0ff', '#a8ff2e', '#ffffff'], haz: 'laser' },
  { name: 'Coral Tides', sky: ['#021018', '#0d4a6e', '#3dffd0'], ground: '#1d6e7a', road: '#88b8bc', crystals: ['#3dffd0', '#ff7aa8', '#7df7ff'], haz: 'acid' },
  { name: 'Magma Core', sky: ['#140200', '#5a1004', '#ff5a1d'], ground: '#4a1a0e', road: '#8a6a60', crystals: ['#ff5a1d', '#ffd23f', '#ff3030'], haz: 'saw' },
  { name: 'Spore Jungle', sky: ['#050f04', '#2a4a12', '#d6ff4f'], ground: '#2e5a1a', road: '#8a9e70', crystals: ['#d6ff4f', '#ff6bd8', '#a8ff2e'], haz: 'spinner' },
  { name: 'Neon Grid', sky: ['#04020e', '#1a0a3a', '#ff2bd6'], ground: '#1a1440', road: '#6a62a0', crystals: ['#ff2bd6', '#00d4ff', '#a8ff2e'], haz: 'laser' },
  { name: 'Quantum Void', sky: ['#000000', '#0e0a1e', '#8a7aff'], ground: '#14102a', road: '#4e4a6e', crystals: ['#8a7aff', '#ffffff', '#a8ff2e'], haz: 'spinner' },
  { name: 'Mech Homeworld', sky: ['#120204', '#3a0a14', '#ff3030'], ground: '#3a2a30', road: '#7a7484', crystals: ['#ff3030', '#a8ff2e', '#c9ccd6'], haz: 'saw' },
];
const MAX_LEVEL = WORLDS.length * 10;
// Enemy roster: first level each one appears (that level always has it), and its tip card.
const ENEMIES = {
  tank:   { lvl: 4,  name: 'Tank Mech',      ico: '🦾', tip: 'Huge and tough: every Tank counts as 6 Mechs. Grow your swarm before you hit them!' },
  drone:  { lvl: 7,  name: 'Strike Drones',  ico: '🛸', tip: 'Drones hover, then dive into your swarm. Shoot them out of the sky first!' },
  shield: { lvl: 11, name: 'Shield Troopers', ico: '🛡️', tip: 'Their energy wall blocks your shots. Blast the wall down, then shoot the troopers.' },
  bomber: { lvl: 16, name: 'Bomber Bots',    ico: '💣', tip: 'They walk up and EXPLODE. Pop them from far away. Blasts set off other bombers too!' },
  turret: { lvl: 22, name: 'Laser Turret',   ico: '🎯', tip: 'Watch for the red aiming line and dodge the beam. Steer underneath and shoot to destroy it.' },
};
const hasEnemy = (k, n) => n >= ENEMIES[k].lvl;
// Power-ups from crystal pods. lvl = first level it can drop. dur 0 = instant / one-shot.
const POWERS = {
  rapid:  { lvl: 1,  ico: '⚡', name: 'RAPID FIRE',  dur: 8, tip: 'shoot twice as fast' },
  triple: { lvl: 1,  ico: '🔱', name: 'TRIPLE SHOT', dur: 8, tip: '3 shots at once' },
  power:  { lvl: 1,  ico: '💥', name: 'POWER x2',    dur: 8, tip: 'double damage' },
  shield: { lvl: 3,  ico: '🫧', name: 'BUBBLE SHIELD', dur: 7, tip: 'traps and enemy attacks can\'t hurt you' },
  freeze: { lvl: 6,  ico: '❄️', name: 'FREEZE',      dur: 6, tip: 'traps, enemies and bosses freeze' },
  mega:   { lvl: 9,  ico: '🦖', name: 'MEGA SWARM',  dur: 8, tip: 'giant aliens: double damage in fights' },
  homing: { lvl: 13, ico: '🎯', name: 'HOMING SHOTS', dur: 8, tip: 'shots chase enemies' },
  clone:  { lvl: 17, ico: '🧬', name: 'CLONE RAY',   dur: 0, tip: 'your next good gate counts double' },
  nuke:   { lvl: 25, ico: '☢️', name: 'NUKE',        dur: 0, tip: 'blasts every enemy nearby' },
};
// Boss levels (every 5th) rotate through these; level 100 is the Mech Emperor.
const BOSSES = {
  plasma:   { name: 'Plasma Citadel', ico: '🏰', tip: 'Lobs plasma bombs. Pink circles show where they land: dodge them!' },
  titan:    { name: 'Titan Walker',   ico: '🦿', tip: 'It stomps toward you and sends shockwaves down the road. Steer through the GAP in each wave!' },
  hive:     { name: 'Hive Carrier',   ico: '🛸', tip: 'A mothership that keeps launching drone swarms. Keep shooting to clear the sky!' },
  overlord: { name: 'Laser Overlord', ico: '👁️', tip: 'A glowing red lane shows where its giant laser will hit. Move to the safe side!' },
  fortress: { name: 'Dome Fortress',  ico: '🛡️', tip: 'A force dome makes it tough. Shoot BOTH side pylons to drop the dome first!' },
  emperor:  { name: 'Mech Emperor',   ico: '👑', tip: 'The final boss uses every attack: stomps, drones and plasma. Good luck, commander!' },
};
const bossTypeOf = n => n === MAX_LEVEL ? 'emperor' : ['plasma', 'titan', 'hive', 'overlord', 'fortress'][(n / 5 - 1) % 5];
const worldOf = n => WORLDS[Math.floor((n - 1) / 10) % WORLDS.length];
const upCost = k => Math.round(UPS[k].base * Math.pow(1.42, save.up[k]));
const skinColor = () => new THREE.Color(SKINS[save.skin].body);
const skinGlow = () => new THREE.Color(SKINS[save.skin].glow);
const SKIN = () => SKINS[save.skin].body;

// ======================================================================
//  HELPERS
// ======================================================================
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
function rng(seed) { // mulberry32: same level = same layout
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const fmt = n => n >= 10000 ? (n / 1000).toFixed(1) + 'k' : String(Math.max(0, Math.round(n)));

// ======================================================================
//  AUDIO (tiny synth, no files)
// ======================================================================
let actx = null, master = null;
function ac() {
  if (!actx) {
    try { actx = new (window.AudioContext || window.webkitAudioContext)(); master = actx.createGain(); master.gain.value = .6; master.connect(actx.destination); } catch (e) { return null; }
    setTimeout(() => Music.play(Music.want), 0);
  }
  if (actx.state === 'suspended') actx.resume();
  return actx;
}
function tone(f, dur, type = 'square', vol = .06, slide = 0, delay = 0) {
  if (!save.sound) return; const a = ac(); if (!a) return;
  const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
}
let noiseBuf = null;
function getNoise(a) { if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return noiseBuf; }
function noise(dur, vol = .15, freq = 900) {
  if (!save.sound) return; const a = ac(); if (!a) return; getNoise(a);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
  s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur);
}
const lastSfx = {};
const throttle = (k, ms) => { const n = performance.now(); if (lastSfx[k] && n - lastSfx[k] < ms) return false; lastSfx[k] = n; return true; };
const SFX = {
  shoot() { if (throttle('shoot', 90)) tone(rand(820, 980), .06, 'square', .025, -500); },
  hitGate() { if (throttle('hg', 50)) tone(rand(1200, 1500), .05, 'triangle', .04, 300); },
  good() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .12, 'square', .05, 0, i * .05)); },
  bad() { [400, 300, 200].forEach((f, i) => tone(f, .14, 'sawtooth', .05, -40, i * .07)); },
  pop() { if (throttle('pop', 40)) tone(rand(300, 500), .07, 'sine', .07, 400); },
  splat() { if (throttle('splat', 70)) noise(.08, .08, 1500); },
  boom() { noise(.5, .3, 600); tone(90, .4, 'sine', .2, -50); },
  coin() { tone(988, .08, 'square', .04); tone(1319, .18, 'square', .04, 0, .08); },
  win() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, .18, 'square', .05, 0, i * .1)); },
  lose() { [392, 349, 311, 262].forEach((f, i) => tone(f, .3, 'triangle', .07, -20, i * .18)); },
  click() { tone(660, .05, 'square', .04); },
  warn() { if (throttle('warn', 300)) tone(220, .25, 'sawtooth', .05, 120); },
};

// ======================================================================
//  MUSIC: a tiny step sequencer that plays synthesized tracks (no files).
//  Each world plays the tracks in its own key.
// ======================================================================
const TRACKS = {
  // prog: chord roots in semitones from the key + 'm' minor / 'M' major, one chord per bar
  menu:  { bpm: 92,  prog: [[0, 'm'], [-4, 'M'], [3, 'M'], [-2, 'M']], kick: '', snare: '', hat: '....x.......x...', bass: 'x.......x.......', arp: 'x.x.x.x.x.x.x.x.', arpWave: 'sine', pad: true, lead: false },
  run:   { bpm: 128, prog: [[0, 'm'], [-4, 'M'], [3, 'M'], [-2, 'M']], kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', bass: '..x...x...x...x.', arp: 'xxxxxxxxxxxxxxxx', arpWave: 'square', pad: false, lead: true },
  siege: { bpm: 116, prog: [[0, 'm'], [5, 'm'], [-4, 'M'], [-2, 'M']], kick: 'x.....x...x.....', snare: '....x.......x..x', hat: 'x.x.x.x.x.x.x.x.', bass: 'x..x..x...x..x..', arp: 'x..x..x..x..x.x.', arpWave: 'triangle', pad: true, lead: true },
  boss:  { bpm: 140, prog: [[0, 'm'], [1, 'M'], [0, 'm'], [-2, 'M']], kick: 'x..x..x.x..x..x.', snare: '....x.......x...', hat: 'xxxxxxxxxxxxxxxx', bass: 'xxxxxxxxxxxxxxxx', arp: 'x.xxx.xxx.xxx.xx', arpWave: 'sawtooth', pad: false, lead: true },
};
const KEYS = [0, 2, -2, 3, 5, -3, 7, -5, 1, 4, -4, 6, -6, 8, -1]; // key change per world
const Music = (() => {
  let gain = null, timer = null, cur = null, step = 0, nextT = 0, root = 45, lead = [];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function out() { if (!gain) { gain = actx.createGain(); gain.gain.value = .3; gain.connect(actx.destination); } return gain; }
  function osc(t, f, dur, type, vol, lp, att = .005) {
    const o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g);
    if (lp) { const f2 = actx.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = lp; f2.Q.value = 4; g.connect(f2); f2.connect(out()); } else g.connect(out());
    o.start(t); o.stop(t + dur + .05);
  }
  function hit(t, kind) {
    if (kind === 'kick') { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .16); g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g); g.connect(out()); o.start(t); o.stop(t + .25); return; }
    const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(); s.buffer = getNoise(actx);
    if (kind === 'snare') { f.type = 'bandpass'; f.frequency.value = 1900; g.gain.setValueAtTime(.45, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); osc(t, 190, .1, 'triangle', .25); }
    else { f.type = 'highpass'; f.frequency.value = 7500; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .04); }
    s.connect(f); f.connect(g); g.connect(out()); s.start(t, Math.random() * .5); s.stop(t + .2);
  }
  function makeLead(seed) { // a 2-bar hook from the minor pentatonic scale, different in every world
    const r = rng(seed), pent = [0, 3, 5, 7, 10, 12, 15], m = [];
    for (let i = 0; i < 32; i++) m.push(r() < (i % 4 === 0 ? .75 : i % 2 === 0 ? .35 : .12) ? pent[(r() * pent.length) | 0] : null);
    return m;
  }
  function playStep(T, i, t) {
    const sp = 60 / T.bpm / 4, s16 = i % 16, bar = Math.floor(i / 16), [cr, q] = T.prog[bar % T.prog.length];
    const chord = [0, q === 'm' ? 3 : 4, 7].map(x => root + cr + x);
    if (T.kick[s16] === 'x') hit(t, 'kick');
    if (T.snare[s16] === 'x') hit(t, 'snare');
    if (T.hat[s16] === 'x') hit(t, 'hat');
    if (T.bass[s16] === 'x') osc(t, hz(chord[0] - 12 + (s16 % 8 === 6 ? 12 : 0)), sp * 1.8, 'sawtooth', .22, 520);
    if (T.arp[s16] === 'x') osc(t, hz(chord[(s16 >> (T.bpm > 120 ? 0 : 1)) % 3] + 12 + (Math.floor(s16 / 4) % 2 ? 12 : 0)), sp * 1.1, T.arpWave, T.arpWave === 'sine' ? .09 : .045, T.arpWave === 'sawtooth' ? 2400 : 0);
    if (T.pad && s16 === 0) chord.forEach(m => osc(t, hz(m + 12), sp * 16, 'triangle', .05, 0, .4));
    if (T.lead && bar % 8 >= 4) { const n = lead[i % 32]; if (n !== null) osc(t, hz(root + 24 + n), sp * 1.6, T === TRACKS.boss ? 'sawtooth' : 'square', .05, 3000); }
  }
  function tick() {
    if (!cur || !actx) return;
    const T = TRACKS[cur];
    while (nextT < actx.currentTime + .15) { playStep(T, step, nextT); nextT += 60 / T.bpm / 4; step++; }
  }
  return {
    want: 'menu',
    setWorld(n) { const w = Math.floor((n - 1) / 10) % WORLDS.length; root = 45 + KEYS[w]; lead = makeLead(w * 77 + 5); },
    play(name) {
      this.want = name;
      if (!actx || !save.music || !name) { this.stop(); return; }
      if (cur === name && timer) return;
      this.stop(); cur = name; step = 0; nextT = actx.currentTime + .06;
      out().gain.cancelScheduledValues(actx.currentTime); out().gain.setValueAtTime(.3, actx.currentTime);
      timer = setInterval(tick, 25); tick();
    },
    stop() { if (timer) clearInterval(timer); timer = null; cur = null; },
    fadeOut() { if (gain && actx) { gain.gain.setTargetAtTime(0, actx.currentTime, .3); setTimeout(() => this.stop(), 900); } },
  };
})();

let lastBuzz = 0;
function buzz(strength = 'LIGHT') {
  const n = performance.now(); if (n - lastBuzz < 80) return; lastBuzz = n;
  try { const H = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics; if (H) H.impact({ style: strength }); else if (navigator.vibrate) navigator.vibrate(strength === 'HEAVY' ? 40 : 12); } catch (e) { }
}

// ======================================================================
//  RENDERER / SCENE
// ======================================================================
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const FOG = new THREE.Color('#3a1d6e');
scene.fog = new THREE.Fog(FOG, 70, 170);
const camera = new THREE.PerspectiveCamera(55, 1, .1, 900);
scene.add(new THREE.HemisphereLight('#cfe9ff', '#5a2a7a', 1.5));
const sun = new THREE.DirectionalLight('#ffffff', 2.0); sun.position.set(6, 14, 8); scene.add(sun);
const rim = new THREE.DirectionalLight('#9b6bff', 1.0); rim.position.set(-8, 6, -12); scene.add(rim);

// ---- sky: gradient dome, stars, planets (follows the camera) ----
const sky = new THREE.Group(); scene.add(sky);
let skyU = null;
{
  const g = new THREE.SphereGeometry(500, 32, 16);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color('#0a0420') }, mid: { value: new THREE.Color('#3a1d6e') }, bot: { value: new THREE.Color('#ff5fa8') } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 bot; varying vec3 vP; void main(){ float h=vP.y; vec3 c = h>0.05 ? mix(mid, top, smoothstep(0.05,0.6,h)) : mix(bot, mid, smoothstep(-0.25,0.05,h)); gl_FragColor=vec4(c,1.); }',
  });
  skyU = m.uniforms; sky.add(new THREE.Mesh(g, m));
  const sp = new Float32Array(1800 * 3);
  for (let i = 0; i < 1800; i++) { const v = new THREE.Vector3().randomDirection(); v.y = Math.abs(v.y) * .9 + .05; v.normalize().multiplyScalar(450); sp.set([v.x, v.y, v.z], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  sky.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: .85 })));
  const planet = (r, col, col2, pos, ring) => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, col); gr.addColorStop(1, col2); x.fillStyle = gr; x.fillRect(0, 0, 256, 128);
    x.globalAlpha = .25; for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#fff' : '#000'; x.fillRect(0, rand(0, 128), 256, rand(3, 12)); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), new THREE.MeshBasicMaterial({ map: t, fog: false }));
    p.position.copy(pos); p.rotation.z = .3; sky.add(p);
    if (ring) { const rg = new THREE.Mesh(new THREE.RingGeometry(r * 1.35, r * 1.9, 48), new THREE.MeshBasicMaterial({ color: '#ffd9a8', side: THREE.DoubleSide, transparent: true, opacity: .55, fog: false })); rg.position.copy(pos); rg.rotation.x = 1.25; rg.rotation.y = .3; sky.add(rg); }
  };
  planet(70, '#ffb36b', '#c2406b', new THREE.Vector3(-190, 90, -330), true);
  planet(28, '#7df7ff', '#2a5bd6', new THREE.Vector3(170, 140, -360), false);
  planet(14, '#c8ff7a', '#3c8a2a', new THREE.Vector3(90, 60, -380), false);
}
// ---- planet surface far below the highway ----
const groundTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#b4b4b4'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { const r = rand(6, 30), px = rand(0, 256), py = rand(0, 256); x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.arc(px - r * .2, py - r * .2, r * .75, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshLambertMaterial({ map: groundTex }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -22; scene.add(ground);

// ======================================================================
//  GEOMETRY BUILDERS (merged, vertex-coloured, so 1 draw call per crowd)
// ======================================================================
function part(geo, hex, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
  geo = geo.index ? geo.toNonIndexed() : geo;
  geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s)));
  const c = new THREE.Color(hex), n = geo.attributes.position.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}
function merge(parts) {
  let n = 0; parts.forEach(g => n += g.attributes.position.count);
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  for (const g of parts) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; }
  const m = new THREE.BufferGeometry();
  m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); m.setAttribute('color', new THREE.BufferAttribute(col, 3));
  m.computeBoundingSphere(); return m;
}
// Xeno (from the logo): faceted purple carapace, four glowing eyes, bone fangs, segmented antennae.
// Three parts drawn with the same matrices: shell (takes the skin colour), bone, glow. Faces -Z.
const W = '#ffffff', DK = '#5a5070', D = '#14101e';
const P2 = Math.PI / 2;
const shellGeo = merge([
  part(new THREE.OctahedronGeometry(.24, 0), W, [0, .42, .2], [0, 0, 0], [1, .8, 1.3]),            // abdomen
  part(new THREE.OctahedronGeometry(.2, 0), W, [0, .48, -.02], [0, Math.PI / 4, 0], [1.15, 1, 1]), // thorax
  part(new THREE.OctahedronGeometry(.3, 0), W, [0, .8, -.14], [.25, 0, 0], [1.08, .85, 1]),       // big armoured head, snout down
  part(new THREE.ConeGeometry(.085, .44, 4), W, [-.17, 1.0, -.08], [-.35, 0, .55]),               // brow horns
  part(new THREE.ConeGeometry(.085, .44, 4), W, [.17, 1.0, -.08], [-.35, 0, -.55]),
  part(new THREE.ConeGeometry(.08, .3, 4), W, [0, 1.04, -.06], [-.6, Math.PI / 4, 0]),            // crest
  part(new THREE.ConeGeometry(.09, .3, 4), W, [-.3, .78, -.08], [0, 0, 1.35]),                    // cheek plates
  part(new THREE.ConeGeometry(.09, .3, 4), W, [.3, .78, -.08], [0, 0, -1.35]),
  part(new THREE.OctahedronGeometry(.13, 0), W, [-.25, .56, .02], [0, 0, 0], [1.2, .7, 1.1]),      // shoulder plates
  part(new THREE.OctahedronGeometry(.13, 0), W, [.25, .56, .02], [0, 0, 0], [1.2, .7, 1.1]),
  part(new THREE.ConeGeometry(.055, .24, 4), W, [0, .62, .2], [-.7, 0, 0]),                      // back spikes
  part(new THREE.ConeGeometry(.045, .2, 4), W, [0, .52, .42], [-1.1, 0, 0]),
  part(new THREE.CylinderGeometry(.02, .026, .32, 5), W, [-.13, 1.17, -.22], [0, 0, .4]),        // antennae (2 segments)
  part(new THREE.CylinderGeometry(.02, .026, .32, 5), W, [.13, 1.17, -.22], [0, 0, -.4]),
  part(new THREE.CylinderGeometry(.016, .02, .26, 5), W, [-.32, 1.3, -.22], [0, 0, 1.35]),
  part(new THREE.CylinderGeometry(.016, .02, .26, 5), W, [.32, 1.3, -.22], [0, 0, -1.35]),
  ...[-.1, .22].flatMap(z => [-1, 1].flatMap(sx => [                                              // 4 bent legs
    part(new THREE.CylinderGeometry(.04, .032, .26, 5), DK, [sx * .27, .37, z], [0, 0, sx * -1.05]),
    part(new THREE.CylinderGeometry(.032, .014, .34, 5), DK, [sx * .39, .16, z], [0, 0, sx * -.2]),
  ])),
  part(new THREE.ConeGeometry(.05, .4, 4), W, [-.22, .48, -.3], [-1.3, 0, .25]),                  // scythe arms
  part(new THREE.ConeGeometry(.05, .4, 4), W, [.22, .48, -.3], [-1.3, 0, -.25]),
]);
const boneGeo = merge([
  part(new THREE.ConeGeometry(.06, .34, 6), W, [-.13, .56, -.38], [Math.PI - .45, 0, -.5]),      // big curved tusks
  part(new THREE.ConeGeometry(.06, .34, 6), W, [.13, .56, -.38], [Math.PI - .45, 0, .5]),
  part(new THREE.ConeGeometry(.032, .18, 5), W, [-.05, .58, -.42], [Math.PI - .25, 0, -.12]),    // fangs
  part(new THREE.ConeGeometry(.032, .18, 5), W, [.05, .58, -.42], [Math.PI - .25, 0, .12]),
]);
const glowGeo = merge([
  part(new THREE.SphereGeometry(.06, 10, 8), W, [-.12, .86, -.38], [0, 0, .5], [1.55, .75, .7]),  // four eyes
  part(new THREE.SphereGeometry(.06, 10, 8), W, [.12, .86, -.38], [0, 0, -.5], [1.55, .75, .7]),
  part(new THREE.SphereGeometry(.048, 10, 8), W, [-.09, .75, -.41], [0, 0, .5], [1.5, .75, .7]),
  part(new THREE.SphereGeometry(.048, 10, 8), W, [.09, .75, -.41], [0, 0, -.5], [1.5, .75, .7]),
  part(new THREE.ConeGeometry(.035, .16, 4), W, [-.47, 1.25, -.22], [0, 0, 2.3]),                // antenna tips
  part(new THREE.ConeGeometry(.035, .16, 4), W, [.47, 1.25, -.22], [0, 0, -2.3]),
  part(new THREE.BoxGeometry(.035, .03, .4), W, [-.12, .58, .2], [-.15, 0, -.35]),                // back stripes
  part(new THREE.BoxGeometry(.035, .03, .4), W, [.12, .58, .2], [-.15, 0, .35]),
  part(new THREE.BoxGeometry(.03, .03, .3), W, [-.2, 1.0, -.07], [-.35, 0, .55]),                 // horn edges
  part(new THREE.BoxGeometry(.03, .03, .3), W, [.2, 1.0, -.07], [-.35, 0, -.55]),
]);
const XENO_PARTS = [shellGeo, boneGeo, glowGeo];
XENO_PARTS.forEach(g => g.userData.shared = true);
// Mech robot (enemy): silver steel, red visor. Faces +Z (toward the player).
const RED = '#ff2a2a';
const robotGeo = merge([
  part(new THREE.BoxGeometry(.13, .3, .15), DK, [-.11, .15, 0]),
  part(new THREE.BoxGeometry(.13, .3, .15), DK, [.11, .15, 0]),
  part(new THREE.BoxGeometry(.44, .38, .3), W, [0, .48, 0]),
  part(new THREE.BoxGeometry(.2, .1, .04), RED, [0, .52, .16]),
  part(new THREE.BoxGeometry(.32, .25, .28), W, [0, .82, 0]),
  part(new THREE.BoxGeometry(.26, .08, .03), RED, [0, .84, .145]),
  part(new THREE.BoxGeometry(.12, .3, .12), W, [-.29, .48, 0], [0, 0, .15]),
  part(new THREE.BoxGeometry(.12, .3, .12), W, [.29, .48, 0], [0, 0, -.15]),
  part(new THREE.BoxGeometry(.08, .08, .3), D, [.31, .38, .14]),
  part(new THREE.CylinderGeometry(.015, .015, .18, 5), D, [.08, 1.02, 0]),
  part(new THREE.SphereGeometry(.04, 8, 6), RED, [.08, 1.12, 0]),
]);
const MECH = '#d4d8e4', MECH_BIG = '#8a909e', MECH_SHIELD = '#8fb8ff';
const droneGeo = merge([
  part(new THREE.CylinderGeometry(.28, .34, .14, 10), W, [0, 0, 0]),
  part(new THREE.SphereGeometry(.17, 10, 8), W, [0, .08, 0], [0, 0, 0], [1, .7, 1]),
  part(new THREE.SphereGeometry(.08, 8, 6), RED, [0, 0, .3]),
  ...[0, 1, 2, 3].map(i => part(new THREE.BoxGeometry(.75, .04, .06), DK, [0, .04, 0], [0, i * Math.PI / 2 + Math.PI / 4, 0])),
  ...[0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 + Math.PI / 4; return part(new THREE.CylinderGeometry(.16, .16, .02, 12), '#3a3348', [Math.cos(a) * .37, .08, Math.sin(a) * .37]); }),
  part(new THREE.ConeGeometry(.06, .22, 5), D, [0, -.15, .1], [Math.PI, 0, 0]),
]);
const bomberGeo = merge([
  part(new THREE.SphereGeometry(.34, 12, 10), W, [0, .52, 0]),
  part(new THREE.BoxGeometry(.3, .08, .05), RED, [0, .58, .32]),
  part(new THREE.CylinderGeometry(.04, .04, .2, 6), D, [0, .92, 0]),
  part(new THREE.SphereGeometry(.07, 8, 6), '#ffe066', [0, 1.04, 0]),
  part(new THREE.TorusGeometry(.34, .04, 6, 16), D, [0, .52, 0], [Math.PI / 2, 0, 0]),
  part(new THREE.BoxGeometry(.1, .24, .12), DK, [-.15, .12, 0]),
  part(new THREE.BoxGeometry(.1, .24, .12), DK, [.15, .12, 0]),
]);

// ---- instanced pools ----
const MAX_A = 560, MAX_E = 560, MAX_P = 600, MAX_B = 160;
function pool(geo, mat, max) {
  const m = new THREE.InstancedMesh(geo, mat, max); m.count = 0; m.frustumCulled = false;
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, new THREE.Color(1, 1, 1)); scene.add(m); return m;
}
const shellMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .3, flatShading: true });
const boneMat = new THREE.MeshStandardMaterial({ color: '#eadfc8', roughness: .5, metalness: .1, flatShading: true });
const glowMat = new THREE.MeshBasicMaterial({ color: '#a8ff2e', toneMapped: false });
const alienMesh = pool(shellGeo, shellMat, MAX_A);
const alienBone = pool(boneGeo, boneMat, MAX_A);
const alienGlow = pool(glowGeo, glowMat, MAX_A);
function xenoModel(shellM = new THREE.MeshStandardMaterial({ color: skinColor(), vertexColors: true, roughness: .42, metalness: .3, flatShading: true }), glowM = new THREE.MeshBasicMaterial({ color: skinGlow(), toneMapped: false })) {
  const g = new THREE.Group(); g.add(new THREE.Mesh(shellGeo, shellM), new THREE.Mesh(boneGeo, boneMat), new THREE.Mesh(glowGeo, glowM)); return g;
}
const robotMesh = pool(robotGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .7 }), MAX_E);
const droneMesh = pool(droneGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .7 }), 120);
const bomberMesh = pool(bomberGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .35, metalness: .5 }), 80);
const shadowMesh = pool(new THREE.CircleGeometry(.32, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .3, depthWrite: false }), MAX_A + MAX_E);
const partMesh = pool(new THREE.IcosahedronGeometry(.1, 0), new THREE.MeshBasicMaterial({ toneMapped: false }), MAX_P);
const boltMesh = pool(new THREE.CapsuleGeometry(.08, .6, 3, 6).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#c8ff4a', toneMapped: false }), MAX_B);
const orbMesh = pool(new THREE.SphereGeometry(.45, 14, 10), new THREE.MeshBasicMaterial({ color: '#ff3df2', toneMapped: false }), 24);
const dummy = new THREE.Object3D();
const tmpC = new THREE.Color();

// ---- particles ----
const parts = [];
function burst(x, y, z, color, n = 8, spd = 4, life = .6, size = 1) {
  const c = new THREE.Color(color);
  for (let i = 0; i < n && parts.length < MAX_P; i++) {
    const a = Math.random() * 6.283, u = Math.random();
    parts.push({ x, y, z, vx: Math.cos(a) * spd * u, vy: rand(.5, 1.3) * spd, vz: Math.sin(a) * spd * u, life, max: life, c, s: size * rand(.6, 1.4) });
  }
}
function updateParts(dt) {
  let k = 0;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
    p.vy -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .05) { p.y = .05; p.vy *= -.3; p.vx *= .7; p.vz *= .7; }
  }
  for (const p of parts) {
    dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(p.life * 9, p.life * 7, 0); dummy.scale.setScalar(p.s * (p.life / p.max) * 1.4 + .2);
    dummy.updateMatrix(); partMesh.setMatrixAt(k, dummy.matrix); partMesh.setColorAt(k, p.c); k++;
  }
  partMesh.count = k; partMesh.instanceMatrix.needsUpdate = true; if (partMesh.instanceColor) partMesh.instanceColor.needsUpdate = true;
}

// ======================================================================
//  LABELS (HTML numbers that float over 3D things)
// ======================================================================
const labelsRoot = $('labels');
const labels = new Set();
class Label {
  constructor(cls, parent = labelsRoot) { this.el = document.createElement('div'); this.el.className = 'lbl ' + cls; parent.append(this.el); this.pos = new THREE.Vector3(); this.show = true; this._t = null; labels.add(this); }
  set(html) { if (html !== this._t) { this.el.innerHTML = html; this._t = html; } }
  kill() { this.el.remove(); labels.delete(this); }
}
const pv = new THREE.Vector3();
function updateLabels() {
  const w = innerWidth, h = innerHeight;
  for (const l of labels) {
    if (!l.show || l.pos.distanceToSquared(camera.position) > 75 * 75) { l.el.style.display = 'none'; continue; }
    pv.copy(l.pos).project(camera);
    if (pv.z > 1 || pv.z < -1 || Math.abs(pv.x) > 1.3 || Math.abs(pv.y) > 1.3) { l.el.style.display = 'none'; continue; }
    l.el.style.display = '';
    l.el.style.transform = `translate(${((pv.x + 1) / 2 * w).toFixed(1)}px,${((1 - pv.y) / 2 * h).toFixed(1)}px) translate(-50%,-100%)`;
  }
}
function floatText(text, x, y, z, cls = 'good') {
  const l = new Label('float ' + cls); l.set(text); l.pos.set(x, y, z);
  setTimeout(() => l.kill(), 1000);
}

// ======================================================================
//  WORLD PIECES
// ======================================================================
let level = null;            // per-level group (rebuilt each level)
const levelDispose = [];     // textures/materials to free
const RW = 6;                // road half width

const roadTex = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#9c9ca6'; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = 'rgba(30,20,60,.45)'; x.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, 256); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(256, i * 64); x.stroke(); }
  x.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60);
  x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(124, 30, 8, 80); x.fillRect(124, 158, 8, 80);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
})();
const railMat = new THREE.MeshBasicMaterial({ color: '#a8ff2e', toneMapped: false });
const pillarMat = new THREE.MeshStandardMaterial({ color: '#3b2b63', roughness: .7, metalness: .3 });
const idolMat = new THREE.MeshStandardMaterial({ color: '#7a4ab8', roughness: .35, metalness: .75, vertexColors: true, flatShading: true });
const idolGlow = new THREE.MeshBasicMaterial({ color: '#a8ff2e', toneMapped: false });
const pedMat = new THREE.MeshStandardMaterial({ color: '#c9ccd6', roughness: .3, metalness: .9 });
let crystalMats = ['#a8ff2e', '#b07bff', '#7df7ff'].map(c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .6, roughness: .2, transparent: true, opacity: .9 }));

function buildRoad(z0, z1, width = RW * 2) { // from z0 (near) to z1 (far, more negative)
  const len = z0 - z1, mid = (z0 + z1) / 2;
  const tex = roadTex.clone(); tex.needsUpdate = true; tex.repeat.set(width / 4, len / 4); levelDispose.push(tex);
  const road = new THREE.Mesh(new THREE.BoxGeometry(width, 1, len), [
    pillarMat, pillarMat, new THREE.MeshStandardMaterial({ map: tex, color: worldOf(G.n).road, roughness: .5, metalness: .45 }), pillarMat, pillarMat, pillarMat]);
  road.position.set(0, -.5, mid); level.add(road);
  for (const s of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(.25, .35, len), railMat); rail.position.set(s * (width / 2 + .05), .1, mid); level.add(rail);
  }
  for (let z = z0 - 8; z > z1; z -= 28) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.8, 21, 8), pillarMat); p.position.set(0, -11.5, z); level.add(p);
  }
}
function buildDecor(z0, z1, seed, wide = 0) {
  const r = rng(seed);
  for (let z = z0 - 10; z > z1; z -= 16 + r() * 10) {
    const side = r() < .5 ? -1 : 1, x = side * (RW + 6 + wide + r() * 4);
    // floating island with crystals / statues
    const isl = new THREE.Mesh(new THREE.CylinderGeometry(3.2, .6, 4, 7), pillarMat); isl.position.set(x, -2.2, z); level.add(isl);
    if (r() < .45) { // golden alien statue (like the gold statues in the ads)
      const st = xenoModel(idolMat, idolGlow); st.scale.setScalar(3.4); st.position.set(x, -.05, z); st.rotation.y = side > 0 ? -2.6 : 2.6; level.add(st); // giant Xeno idols
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.5, .5, 8), pedMat); ped.position.set(x, -.25, z); level.add(ped);
    } else {
      for (let i = 0; i < 4; i++) {
        const h = 1.5 + r() * 3.5, cr = new THREE.Mesh(new THREE.ConeGeometry(.45 + r() * .4, h, 5), crystalMats[(r() * crystalMats.length) | 0]);
        cr.position.set(x + (r() - .5) * 3, h / 2 - .2, z + (r() - .5) * 3); cr.rotation.set((r() - .5) * .5, r() * 3, (r() - .5) * .5); level.add(cr);
      }
    }
  }
}

// ---- gates ----
const MUL = [-4, -3, -2, 2, 3, 4, 5]; // ladder for ×/÷ gates (negative = divide)
function gateText(g) {
  if (g.kind === 'add') return g.val >= 0 ? '+' + g.val : '−' + (-g.val);
  if (g.kind === 'mul') { const m = MUL[g.step]; return m > 0 ? '×' + m : '÷' + (-m); }
  return '?';
}
const gateGood = g => g.kind === 'mystery' ? null : g.kind === 'add' ? g.val >= 0 : MUL[g.step] > 0;
function drawGate(g) {
  const x = g.ctx, w = 256, h = 128, good = gateGood(g);
  x.clearRect(0, 0, w, h);
  const gr = x.createLinearGradient(0, 0, 0, h);
  if (good === null) { gr.addColorStop(0, '#d88bff'); gr.addColorStop(1, '#7a2fe0'); }
  else if (good) { gr.addColorStop(0, '#c8ff5a'); gr.addColorStop(1, '#3f9e12'); }
  else { gr.addColorStop(0, '#ff7f8f'); gr.addColorStop(1, '#d8163a'); }
  x.fillStyle = gr; x.globalAlpha = .82; x.fillRect(0, 0, w, h); x.globalAlpha = 1;
  x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(0, 0, w, 10);
  x.font = '900 78px "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 10; x.strokeStyle = 'rgba(0,0,0,.75)'; const t = gateText(g);
  x.strokeText(t, w / 2, h / 2 + 4); x.fillStyle = '#fff'; x.fillText(t, w / 2, h / 2 + 4);
  if (g.kind === 'mul' && g.step < MUL.length - 1) { // progress to next step
    x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(30, h - 18, w - 60, 10);
    x.fillStyle = '#ffe66b'; x.fillRect(30, h - 18, (w - 60) * clamp(g.prog / g.need, 0, 1), 10);
  }
  g.tex.needsUpdate = true;
}
const postMat = new THREE.MeshStandardMaterial({ color: '#d8dcff', roughness: .3, metalness: .7 });
function makeGate(kind, x0, x1, z, opts = {}) {
  const g = Object.assign({ kind, x0, x1, z, val: 0, step: 3, prog: 0, need: 8, acc: 0, flash: 0 }, opts);
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; g.ctx = c.getContext('2d');
  g.tex = new THREE.CanvasTexture(c); g.tex.colorSpace = THREE.SRGBColorSpace; levelDispose.push(g.tex);
  const w = x1 - x0, grp = new THREE.Group(); grp.position.set((x0 + x1) / 2, 0, z);
  g.mat = new THREE.MeshBasicMaterial({ map: g.tex, transparent: true, side: THREE.DoubleSide, toneMapped: false, depthWrite: false });
  levelDispose.push(g.mat);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(w - .35, Math.min(2.3, (w - .35) / 2)), g.mat); panel.position.y = 1.6; grp.add(panel);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.12, .14, 2.9, 8), postMat); p.position.set(s * (w / 2 - .12), 1.45, 0); grp.add(p); }
  const top = new THREE.Mesh(new THREE.BoxGeometry(w - .1, .14, .14), postMat); top.position.y = 2.85; grp.add(top);
  g.grp = grp; g.panel = panel; level.add(grp); drawGate(g); return g;
}
function hitGate(g, dmg) { // shooting a gate makes it better
  if (g.kind === 'mystery') return;
  g.acc += dmg; let changed = false;
  if (g.kind === 'add') { while (g.acc >= 1) { g.acc -= 1; g.val += 1; changed = true; } }
  else if (g.step < MUL.length - 1) {
    while (g.acc >= 1) { g.acc -= 1; g.prog++; changed = true; if (g.prog >= g.need) { g.prog = 0; g.step++; g.need += 3; if (g.step >= MUL.length - 1) break; } }
  }
  g.flash = .12; if (changed) drawGate(g);
}
function applyGate(g, count) {
  if (g.kind === 'add') return Math.max(0, count + g.val);
  const m = MUL[g.step]; return m > 0 ? count * m : Math.floor(count / -m);
}

// ---- citadel (enemy fortress) ----
function makeCitadel(boss) {
  const grp = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: boss ? '#c2183a' : '#b93a4e', roughness: .4, metalness: .6 });
  const dark = new THREE.MeshStandardMaterial({ color: '#2c2340', roughness: .5, metalness: .6 });
  const glow = new THREE.MeshBasicMaterial({ color: boss ? '#ff3df2' : '#ffe066', toneMapped: false });
  levelDispose.push(red, dark, glow);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.8, 2.2, 8), dark); base.position.y = 1.1; grp.add(base);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.6, 4, 8), red); body.position.y = 4.2; grp.add(body);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.6, 16, 10, 0, 6.283, 0, 1.6), dark); dome.position.y = 6.1; grp.add(dome);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(.9, 16, 10), glow); eye.position.set(0, 4.6, 3.1); eye.scale.z = .5; grp.add(eye);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * 6.283, t = new THREE.Mesh(new THREE.CylinderGeometry(.45, .55, 3.2, 6), red);
    t.position.set(Math.cos(a) * 4.2, 3.2, Math.sin(a) * 4.2); grp.add(t);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(.6, 1, 6), dark); cap.position.set(Math.cos(a) * 4.2, 5.3, Math.sin(a) * 4.2); grp.add(cap);
    const w = new THREE.Mesh(new THREE.BoxGeometry(.3, .4, .1), glow); w.position.set(Math.cos(a) * 3.2, 4.3, Math.sin(a) * 3.2); w.lookAt(0, 4.3, 0); grp.add(w);
  }
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 3, 6), dark); mast.position.y = 9.5; grp.add(mast);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), glow); beacon.position.y = 11; grp.add(beacon);
  if (boss) {
    const gun = new THREE.Mesh(new THREE.CylinderGeometry(.5, .7, 3, 10), dark); gun.rotation.x = Math.PI / 2.6; gun.position.set(0, 7.2, 1.6); grp.add(gun);
    grp.scale.setScalar(1.25);
  }
  grp.userData.eye = eye; grp.userData.beacon = beacon;
  return grp;
}

// ======================================================================
//  GAME STATE
// ======================================================================
let G = null;          // current level data
let phase = 'menu';    // menu | ready | play | battle | assault | win | lose
let paused = false;
const input = { down: false, lastX: 0 };
let time = 0;
const levelMode = n => n % 5 === 0 ? 'boss' : n % 3 === 0 ? 'siege' : 'run';
const startCount = () => 3 + save.up.crowd * 2;
const fireRate = () => 3.4 + save.up.rate * .45;
const shotDmg = () => 1 + save.up.power * .35;

function clearLevel() {
  if (bubble) bubble.visible = false;
  document.body.classList.remove('frozen');
  if (level) { scene.remove(level); level.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); }); }
  levelDispose.forEach(d => d.dispose()); levelDispose.length = 0;
  for (const l of [...labels]) l.kill();
  parts.length = 0;
  level = new THREE.Group(); scene.add(level);
}

// ---------------------------------------------------------------- RUN LEVEL
function genRun(n, boss) {
  const r = rng(n * 9301 + 49297);
  const S = startCount();
  let exp = S, z = -24;
  const len = Math.min(170 + n * 13, 430);
  const items = [];
  const tut = n === 1 ? ['gate', 'pod', 'gate', 'squad', 'gate', 'spinner', 'gate', 'squad'] : n === 2 ? ['gate', 'gate', 'saw', 'pod', 'squad', 'gate', 'mystery', 'squad', 'gate'] : null;
  let i = 0, last = '', nonGate = 0;
  const intro = Object.keys(ENEMIES).find(k => ENEMIES[k].lvl === n);
  while (z > -len) {
    let type;
    if (tut) type = tut[i] || 'gate';
    else {
      const w = [['gate', 34], ['squad', n >= 2 ? 18 : 0], ['pod', 14], ['spinner', n >= 3 ? 7 : 0], ['saw', n >= 3 ? 7 : 0], ['acid', n >= 4 ? 6 : 0], ['laser', n >= 6 ? 6 : 0], ['mystery', 7],
        ['drones', hasEnemy('drone', n) ? 8 : 0], ['bombers', hasEnemy('bomber', n) ? 7 : 0], ['turret', hasEnemy('turret', n) ? 6 : 0]];
      const wh = w.find(x => x[0] === worldOf(n).haz); if (wh && n >= 3) wh[1] += 8; // each world has a favourite trap
      do { let t = r() * w.reduce((a, b) => a + b[1], 0); type = w.find(x => (t -= x[1]) < 0)[0]; } while (type === last && type !== 'gate');
      if (i < 2 || (nonGate >= 2 && type !== 'mystery')) type = 'gate'; // open with gates, never 3 hazards in a row
      if (i === 3 && intro) type = intro === 'tank' || intro === 'shield' ? 'squad' : intro === 'drone' ? 'drones' : intro === 'bomber' ? 'bombers' : 'turret'; // show the new enemy early
    }
    nonGate = type === 'gate' || type === 'mystery' ? 0 : nonGate + 1;
    last = type; i++;
    const it = { type, z };
    if (type === 'gate' || type === 'mystery') {
      const opt = () => {
        const roll = r();
        if (roll < .38) return { kind: 'add', val: Math.max(3, Math.round((exp * (.25 + r() * .55) + 4 + n) )) };
        if (roll < .62 && exp < 700) return { kind: 'mul', step: n >= 4 && r() < .3 ? 4 : 3 };
        if (roll < .82) return { kind: 'add', val: -Math.max(3, Math.round(exp * (.3 + r() * .4))) };
        return { kind: 'mul', step: r() < .6 || n < 5 ? 2 : 1 };
      };
      let opts;
      const three = n >= 4 && r() < .3;
      do { opts = three ? [opt(), opt(), opt()] : [opt(), opt()]; } while ((n < 6 || i <= 2) && !opts.some(o => o.kind === 'add' ? o.val > 0 : MUL[o.step] > 0));
      if (i <= 1) opts = opts.map(o => (o.kind === 'add' ? o.val > 0 : MUL[o.step] > 0) ? o : { kind: 'add', val: 3 + ((r() * 6) | 0) + Math.floor(n / 4) }); // a fair start
      if (type === 'mystery') opts[(r() * opts.length) | 0] = { kind: 'mystery' };
      it.opts = opts;
      exp = Math.max(...opts.map(o => o.kind === 'mystery' ? exp + 5 : o.kind === 'add' ? exp + o.val : MUL[o.step] > 0 ? exp * MUL[o.step] : exp / -MUL[o.step]));
      exp = Math.min(exp, 4000);
    } else if (type === 'squad') {
      it.n = Math.max(3, Math.round(exp * (.3 + r() * .25)) + Math.floor(n / 2)); exp = Math.max(2, exp - it.n * .9);
      const kr = r();
      it.kind = i === 4 && intro === 'tank' ? 'tank' : i === 4 && intro === 'shield' ? 'shield'
        : hasEnemy('shield', n) && kr < .22 ? 'shield' : hasEnemy('tank', n) && kr < .45 ? 'tank' : 'grunt';
      if (it.kind === 'tank') it.n = Math.max(6, Math.round(it.n / 6) * 6);
      if (it.kind === 'shield') it.wall = Math.round(10 + n * 1.4);
    } else if (type === 'drones') {
      it.k = Math.min(16, 4 + Math.floor(n / 5)); it.hp = 1 + Math.floor(n / 25); exp *= .9;
    } else if (type === 'bombers') {
      it.k = Math.min(6, 2 + Math.floor(n / 12)); it.hp = 3 + Math.floor(n / 8); exp *= .88;
    } else if (type === 'turret') {
      it.side = r() < .5 ? -1 : 1; it.hp = Math.round(10 + n * 1.2); exp *= .9;
    } else if (type === 'pod') {
      it.side = r() < .5 ? -1 : 1; it.hp = Math.round((6 + n * 1.6) * (.8 + r() * .6));
      const pool = ['units', 'units', ...Object.keys(POWERS).filter(k => n >= POWERS[k].lvl)];
      it.reward = pool[(r() * pool.length) | 0];
      it.amount = Math.round(6 + n * 2 + exp * .15);
      if (it.reward === 'units') exp += it.amount;
    } else { it.x = (r() - .5) * 4; it.side = r() < .5 ? -1 : 1; exp *= .9; }
    items.push(it);
    z -= (type === 'gate' || type === 'mystery' ? 24 : 26) + r() * 8;
  }
  const citZ = z - 12;
  let hp = Math.max(15, Math.round(exp * (.5 + Math.min(.25, n * .008))));
  hp += Math.round(fireRate() * shotDmg() * 4); // the blasters chip at it on the way in
  if (boss) hp = Math.round(hp * (bossTypeOf(n) === 'plasma' ? 1.2 : .85) + 20);
  return { items, citZ, hp, start: S };
}

function buildRun(n) {
  const boss = levelMode(n) === 'boss';
  const d = genRun(n, boss);
  G = {
    mode: 'run', n, boss, speed: 8.5 + Math.min(3, n * .08), startZ: 0, endZ: d.citZ,
    swarm: { cx: 0, tcx: 0, z: 0, count: d.start, units: [], R: 1 },
    gatePairs: [], pods: [], obstacles: [], squads: [], drones: [], bombers: [], turrets: [], bolts: [], orbs: [], fireT: 0, powers: {}, enemyTypes: new Set(),
    cit: null, battleAcc: 0, active: null, endCount: 0,
  };
  buildRoad(30, d.citZ - 22);
  buildDecor(30, d.citZ - 20, n * 13);
  // finish pad
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7.5, .3, 32), new THREE.MeshStandardMaterial({ color: '#2a1d4a', emissive: '#ff2d55', emissiveIntensity: .25, roughness: .4 }));
  pad.position.set(0, .02, d.citZ - 1); level.add(pad); levelDispose.push(pad.material);
  for (const it of d.items) {
    if (it.opts) {
      const k = it.opts.length, gap = .12, w = (RW * 2 - gap * (k - 1)) / k;
      const gates = it.opts.map((o, i) => makeGate(o.kind, -RW + i * (w + gap), -RW + i * (w + gap) + w, it.z, o));
      G.gatePairs.push({ z: it.z, gates, used: false });
    } else if (it.type === 'pod') {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 1.8, 6), new THREE.MeshStandardMaterial({ color: '#7df7ff', emissive: '#2bd4ff', emissiveIntensity: .5, transparent: true, opacity: .85, roughness: .1 }));
      levelDispose.push(mesh.material);
      const x = it.side * 3; mesh.position.set(x, .9, it.z); level.add(mesh);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, .12, 6, 18), postMat); ring.rotation.x = Math.PI / 2; ring.position.y = -.7; mesh.add(ring);
      const lab = new Label('pod'); lab.pos.set(x, 2.6, it.z);
      const name = it.reward === 'units' ? '+' + it.amount + ' ALIENS' : POWERS[it.reward].ico + ' ' + POWERS[it.reward].name;
      G.pods.push({ x, z: it.z, hp: it.hp, max: it.hp, reward: it.reward, amount: it.amount, name, mesh, lab, dead: false });
    } else if (it.type === 'squad') {
      const per = it.kind === 'tank' ? 6 : 1, sp = it.kind === 'tank' ? 1.5 : .78;
      const sq = { z: it.z, n: it.n, kind: it.kind, per, units: [], frontZ: it.z, dead: false, acc: 0, lab: new Label('enemy') };
      const vis = visN(sq), cols = Math.min(Math.floor(11 / sp) + 1, Math.max(3, Math.ceil(Math.sqrt(vis * 2))));
      for (let i = 0; i < vis; i++) { const c = i % cols, row = Math.floor(i / cols); sq.units.push({ x: (c - (cols - 1) / 2) * sp, z: it.z - row * sp, ph: Math.random() * 6 }); }
      if (it.kind === 'shield') { // energy wall in front of the troopers
        const m = new THREE.Mesh(new THREE.BoxGeometry(RW * 2 - .4, 1.7, .12), new THREE.MeshBasicMaterial({ color: '#4fb0ff', transparent: true, opacity: .6, toneMapped: false, depthWrite: false }));
        m.position.set(0, .85, it.z + 1.2); level.add(m); levelDispose.push(m.material);
        const edge = new THREE.Mesh(new THREE.BoxGeometry(RW * 2 - .4, .14, .16), new THREE.MeshBasicMaterial({ color: '#bfe6ff', toneMapped: false })); edge.position.y = .85; m.add(edge); levelDispose.push(edge.material);
        sq.wall = { hp: it.wall, max: it.wall, mesh: m, z: it.z + 1.2 };
      }
      if (it.kind !== 'grunt') G.enemyTypes.add(it.kind);
      G.squads.push(sq);
    } else if (it.type === 'drones') {
      const grp = { z: it.z, list: [], active: false };
      for (let i = 0; i < it.k; i++) grp.list.push({ x: (i % 6 - 2.5) * 1.6 + rand(-.3, .3), y: 2 + (i / 6 | 0) * .7, z: it.z - (i / 6 | 0) * 1.4, hp: it.hp, vx: 0, vz: 0, ph: Math.random() * 6, dead: false });
      G.drones.push(grp); G.enemyTypes.add('drone');
    } else if (it.type === 'bombers') {
      const grp = { z: it.z, list: [] };
      for (let i = 0; i < it.k; i++) grp.list.push({ x: (i - (it.k - 1) / 2) * 2, z: it.z - rand(0, 1.5), hp: it.hp, ph: Math.random() * 6, dead: false, active: false });
      G.bombers.push(grp); G.enemyTypes.add('bomber');
    } else if (it.type === 'turret') {
      G.turrets.push(makeTurret(it.side * 4.6, it.z, it.hp)); G.enemyTypes.add('turret');
    } else if (['spinner', 'saw', 'acid', 'laser'].includes(it.type)) {
      G.obstacles.push(makeObstacle(it));
    }
  }
  // citadel
  const bt = boss ? bossTypeOf(n) : null;
  const grp = makeBoss(bt); grp.position.set(0, 0, d.citZ - 4); level.add(grp);
  const front = { titan: 3.5, emperor: 4.5, hive: 5, overlord: 3.5 }[bt] || (boss ? 6 : 5);
  G.cit = { type: bt, z: d.citZ - 4, front: d.citZ - 4 + front, fo: front, hp: d.hp, max: d.hp, grp, lab: new Label('boss'), fireT: 2.5, t2: 3, t3: 4, dead: false, waves: [], dome: false, pylons: [] };
  G.cit.lab.pos.set(0, boss ? 4.2 : 3.4, G.cit.front + .5);
  if (bt) setupBoss(G.cit);
  G.swarm.units = [];
  syncUnits(true);
}

const sawMat = new THREE.MeshStandardMaterial({ color: '#dfe3f0', metalness: .9, roughness: .25 });
const laserMat = new THREE.MeshBasicMaterial({ color: '#ff2d55', toneMapped: false });
function makeObstacle(it) {
  const o = { type: it.type, z: it.z, x: it.x, side: it.side, t: Math.random() * 6 };
  if (it.type === 'spinner') {
    o.x = it.side * 3.2; o.len = 2.9; o.speed = 1.3 + Math.random() * .6;
    const g = new THREE.Group(); g.position.set(o.x, 0, o.z);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, 1.2, 10), postMat); post.position.y = .6; g.add(post);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, o.len * 2, 8), laserMat); bar.rotation.z = Math.PI / 2; bar.position.y = .6;
    const piv = new THREE.Group(); piv.add(bar); g.add(piv); o.piv = piv; level.add(g);
  } else if (it.type === 'saw') {
    o.amp = 4; o.speed = 1.3 + Math.random() * .7;
    const saw = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .16, 16), sawMat); saw.rotation.x = Math.PI / 2;
    for (let i = 0; i < 12; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(.16, .35, 4), sawMat); const a = i / 12 * 6.283; t.position.set(Math.cos(a) * 1.2, 0, Math.sin(a) * 1.2); t.rotation.set(0, 0, 0); t.rotation.z = -Math.PI / 2; t.rotation.y = -a; saw.add(t); }
    const g = new THREE.Group(); g.add(saw); saw.position.y = 1.1; level.add(g); o.g = g; o.saw = saw;
    const track = new THREE.Mesh(new THREE.BoxGeometry(RW * 2, .08, .5), new THREE.MeshBasicMaterial({ color: '#1a1030' })); track.position.set(0, .02, o.z); level.add(track); levelDispose.push(track.material);
  } else if (it.type === 'acid') {
    o.x0 = it.side < 0 ? -RW : 0; o.x1 = it.side < 0 ? 0 : RW; o.z0 = o.z + 3; o.z1 = o.z - 3;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(RW, 6), new THREE.MeshBasicMaterial({ color: '#7dff2b', transparent: true, opacity: .75, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.position.set((o.x0 + o.x1) / 2, .03, o.z); level.add(m); levelDispose.push(m.material); o.m = m;
  } else if (it.type === 'laser') {
    o.half = -1; o.timer = 1.6;
    for (const s of [-1, 0, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.4, 1.6, .4), postMat); p.position.set(s * (RW - .2) * (s ? 1 : 0), .8, o.z); level.add(p); }
    o.beams = [-1, 1].map(s => { const b = new THREE.Mesh(new THREE.BoxGeometry(RW - .4, .12, .12), laserMat); b.position.set(s * RW / 2, .7, o.z); level.add(b); const b2 = b.clone(); b2.position.y = 1.2; level.add(b2); return [b, b2]; });
  }
  return o;
}

const visN = sq => Math.min(Math.ceil(sq.n / sq.per), 140);
const turretMat = new THREE.MeshStandardMaterial({ color: '#9aa0b2', metalness: .85, roughness: .3 });
const aimMat = new THREE.MeshBasicMaterial({ color: '#ff2a2a', transparent: true, opacity: .5, toneMapped: false, depthWrite: false });
const beamMat = new THREE.MeshBasicMaterial({ color: '#ff6a6a', toneMapped: false });
function makeTurret(x, z, hp) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.8, 1, .8, 8), turretMat); base.position.y = .4; g.add(base);
  const head = new THREE.Group(); head.position.y = 1.2; g.add(head);
  const hb = new THREE.Mesh(new THREE.BoxGeometry(.9, .6, .9), turretMat); head.add(hb);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(.12, .16, 1.2, 8), turretMat); barrel.rotation.x = Math.PI / 2; barrel.position.z = .7; head.add(barrel);
  const lens = new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8), laserMat); lens.position.z = 1.3; head.add(lens);
  level.add(g);
  const aim = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, 1), aimMat); aim.visible = false; level.add(aim);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(.32, .32, 1), beamMat); beam.visible = false; level.add(beam);
  const lab = new Label('enemy'); lab.pos.set(x, 2.5, z);
  return { x, z, hp, max: hp, g, head, aim, beam, lab, t: 1.2, state: 'cool', tx: 0, tz: 0, dead: false };
}
function beamBetween(m, x0, z0, x1, z1, y) { // stretch a 1-long box from point to point
  const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz);
  m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.rotation.set(0, Math.atan2(dx, dz), 0); m.scale.set(1, 1, len);
}
// ---- swarm units ----
const VIS = 190, GA = 2.39996;
function syncUnits(instant) {
  const S = G.swarm, want = Math.min(S.count, VIS);
  while (S.units.length < want) {
    S.units.push({ x: S.cx + rand(-.4, .4), z: S.z + rand(-.4, .4), ph: Math.random() * 6, s: instant ? 1 : 0, ry: 0 });
  }
  while (S.units.length > want) { const u = S.units.pop(); if (!instant) burst(u.x, .5, u.z, SKIN(), 3, 3, .4, .8); }
  S.R = .34 * Math.sqrt(Math.max(1, S.units.length));
}
function loseUnits(k, where = 'random', color = SKIN()) {
  const S = G.swarm; if (k <= 0) return;
  S.count = Math.max(0, S.count - k);
  const want = Math.min(S.count, VIS); let rem = S.units.length - want;
  if (rem <= 0) return;
  if (where === 'front') S.units.sort((a, b) => a.z - b.z);
  for (let i = 0; i < rem; i++) {
    const idx = where === 'front' ? 0 : (Math.random() * S.units.length) | 0;
    const u = S.units.splice(idx, 1)[0]; burst(u.x, .5, u.z, color, 5, 4, .5);
  }
  SFX.splat();
}
function killUnitsAt(test, color, maxFrac = 1) { // kill visible units matching test(u); maxFrac caps the loss for big swarms
  if (G.powers && G.powers.shield > 0) { if (G.swarm.units.some(test) && throttle('blk', 150)) { const S = G.swarm; burst(S.cx, 1.2, S.z - S.R, '#7df7ff', 8, 5, .4); tone(1500, .08, 'sine', .04, -600); } return 0; }
  const S = G.swarm, ratio = S.count / Math.max(1, S.units.length); let k = 0;
  for (let i = S.units.length - 1; i >= 0; i--) { const u = S.units[i]; if (test(u)) { S.units.splice(i, 1); burst(u.x, .5, u.z, color || SKIN(), 6, 4.5, .5); k++; } }
  if (k) { S.count = Math.max(0, S.count - Math.max(k, Math.min(Math.round(k * ratio), Math.ceil(S.count * maxFrac)))); SFX.splat(); buzz(); }
  return k;
}

function updateRun(dt) {
  const S = G.swarm;
  S.cx = lerp(S.cx, S.tcx, Math.min(1, dt * 12));
  const prevZ = S.z;
  if (phase === 'play') S.z -= G.speed * dt;

  // gates
  for (const p of G.gatePairs) {
    for (const g of p.gates) { if (g.flash > 0) { g.flash -= dt; g.panel.scale.setScalar(1 + g.flash * 1.2); } }
    if (p.used) { for (const g of p.gates) { g.grp.scale.y = Math.max(.01, g.grp.scale.y - dt * 5); if (g.grp.scale.y <= .02) g.grp.visible = false; } continue; }
    if (prevZ > p.z && S.z <= p.z) {
      p.used = true;
      const g = p.gates.find(g => S.cx >= g.x0 - .1 && S.cx <= g.x1 + .1) || p.gates[0];
      let gg = g;
      if (g.kind === 'mystery') { // random surprise, usually good
        const r = Math.random();
        gg = r < .35 ? { kind: 'mul', step: 3 + (Math.random() < .3 ? 1 : 0) } : r < .75 ? { kind: 'add', val: 10 + Math.round(S.count * .5) } : r < .9 ? { kind: 'add', val: -Math.round(S.count * .3) } : { kind: 'mul', step: 2 };
      }
      const before = S.count, after = Math.round(applyGate(gg, before));
      const txt = (g.kind === 'mystery' ? '? ' : '') + gateText(gg);
      let gain = after - before;
      if (gain > 0 && G.powers.clone > 0) { G.powers.clone = 0; gain *= 2; floatText('🧬 CLONED x2!', S.cx, 3.4, S.z - 1, 'gold'); }
      if (after >= before) { S.count = before + gain; SFX.good(); buzz('MEDIUM'); floatText(txt, S.cx, 2.5, S.z - 1, 'good'); burst(S.cx, 1.5, S.z - 1, '#a8ff2e', 18, 6, .7); }
      else { loseUnits(before - after); SFX.bad(); buzz('HEAVY'); floatText(txt, S.cx, 2.5, S.z - 1, 'bad'); }
      if (after >= before * 3 && after > 20) flash(.25);
      if (S.count <= 0) return lose('Your swarm was divided into nothing!');
    }
  }
  // pods
  for (const p of G.pods) {
    if (p.dead) continue;
    p.mesh.rotation.y += dt; p.lab.set(`<small>${p.name}</small>${Math.ceil(p.hp)}`);
    if (S.z - S.R * .8 < p.z + .9 && S.z > p.z - 1 && Math.abs(S.cx - p.x) < S.R * .9 + .9) { // crashed into it
      const k = killUnitsAt(u => Math.abs(u.x - p.x) < 1.1 && Math.abs(u.z - p.z) < 1.2, '#7df7ff');
      if (k || S.z < p.z) { p.dead = true; p.mesh.visible = false; p.lab.kill(); burst(p.x, 1, p.z, '#7df7ff', 20, 6, .7); SFX.boom(); }
    }
    if (S.z < p.z - 3 && !p.dead) { p.dead = true; p.lab.kill(); }
  }
  // obstacles
  const hdt = G.powers.freeze > 0 ? 0 : dt; // FREEZE stops traps, enemies and boss attacks
  for (const o of G.obstacles) updateObstacle(o, hdt);
  if (S.count <= 0) return lose('Your swarm was wiped out by a trap!');

  // squads
  for (const sq of G.squads) {
    if (sq.dead) continue;
    sq.lab.set((sq.wall && sq.wall.hp > 0 ? `🛡${Math.ceil(sq.wall.hp)} · ` : sq.kind === 'tank' ? '🦾 ' : '') + fmt(sq.n)); sq.lab.pos.set(0, sq.kind === 'tank' ? 2.6 : 1.9, sq.frontZ + .3);
    if (sq.wall && sq.wall.hp > 0) sq.wall.mesh.material.opacity = .5 + .25 * Math.sin(time * 6) * Math.sin(time * 6);
    const vis = visN(sq); while (sq.units.length > vis) { const u = sq.units.shift(); burst(u.x, .5, u.z, '#c9ccd6', 5, 4, .5); }
    if (phase === 'play' && S.z - S.R * .8 < sq.frontZ + 1.5 && S.z > sq.frontZ - 20) { phase = 'battle'; G.active = sq; G.battleAcc = 0; breakWall(sq); }
  }
  if (phase === 'battle') {
    const sq = G.active;
    for (const u of sq.units) u.z += dt * 3; // mechs charge
    sq.frontZ = Math.max(...sq.units.map(u => u.z), sq.frontZ);
    G.battleAcc += dt * (6 + Math.min(S.count, sq.n) * 1.3) * (sq.kind === 'tank' ? .6 : 1);
    let k = Math.min(Math.floor(G.battleAcc), S.count, sq.n); G.battleAcc -= Math.floor(G.battleAcc);
    if (k > 0) {
      loseUnits(k, 'front'); sq.n = Math.max(0, sq.n - k * (G.powers.mega > 0 ? 2 : 1));
      for (let i = 0; i < k && sq.units.length > visN(sq); i++) { sq.units.sort((a, b) => b.z - a.z); const u = sq.units.shift(); burst(u.x, .5, u.z, '#c9ccd6', 6, 5, .5); }
      buzz();
    }
    S.z = Math.max(S.z - dt * 2, sq.frontZ + S.R * .8 + .3);
    if (sq.n <= 0) { sq.dead = true; sq.lab.kill(); sq.units.length = 0; phase = 'play'; floatText('CRUSHED!', S.cx, 3, S.z - 2, 'gold'); SFX.good(); }
    else if (S.count <= 0) return lose('The Mech squad was too strong!');
  }
  updateDrones(hdt); updateBombers(hdt); updateTurrets(hdt);
  if (S.count <= 0 && phase !== 'lose') return lose(G.loseWhy || 'Your swarm was wiped out!');
  // citadel
  const C = G.cit;
  if (!C.dead) {
    C.lab.set(`${fmt(C.hp)}<small>${C.type ? BOSSES[C.type].name.toUpperCase() : 'MECH CITADEL'}${C.dome ? ' · DOMED' : ''}</small>`);
    if (C.grp.userData.beacon) C.grp.userData.beacon.scale.setScalar(1 + Math.sin(time * 8) * .3);
    if (phase === 'play' && S.z - S.R * .8 < C.front + 1) { phase = 'assault'; G.battleAcc = 0; }
    if (C.type) updateBoss(C, hdt);
  }
  if (phase === 'assault') {
    G.battleAcc += dt * (7 + Math.min(S.count, C.hp) * 1.1);
    const k = Math.min(Math.floor(G.battleAcc), S.count, Math.ceil(C.hp)); G.battleAcc -= Math.floor(G.battleAcc);
    if (k > 0) { G.loseWhy = 'The boss was too strong: grow a bigger swarm or buy upgrades!'; loseUnits(k, 'front', '#ffe066'); C.hp -= k * (G.powers.mega > 0 ? 2 : 1) * (C.dome ? .4 : 1); C.grp.position.x = Math.sin(time * 60) * .08; buzz(); }
    S.z = Math.max(S.z - dt * 3, C.front + S.R * .7);
    if (C.hp <= 0) return destroyCitadel();
    if (S.count <= 0) return lose('The citadel held out. Grow a bigger swarm!');
  }
  // boss orbs
  updateOrbs(hdt);
  // shooting
  if (phase === 'play' || phase === 'battle' || phase === 'assault') {
    const rate = fireRate() * (G.powers.rapid > 0 ? 2 : 1);
    G.fireT -= dt;
    while (G.fireT <= 0) { G.fireT += 1 / rate; shoot(); }
  }
  updateBolts(dt);
  for (const k in G.powers) if (k !== 'clone') G.powers[k] = Math.max(0, G.powers[k] - dt);
  updateBubble(); document.body.classList.toggle('frozen', G.powers.freeze > 0);
  syncUnits();
  updateSwarmUnits(dt);
}
function shoot() {
  const S = G.swarm; if (G.bolts.length > MAX_B - 3) return;
  const z = S.z - S.R * .8 - .4, dmg = shotDmg() * (G.powers.power > 0 ? 2 : 1);
  const dirs = G.powers.triple > 0 ? [-.12, 0, .12] : [0];
  for (const d of dirs) G.bolts.push({ x: S.cx, y: .9, z, vx: d * 40, vz: -40, life: 1.1, dmg });
  SFX.shoot();
}
function updateBolts(dt) {
  const S = G.swarm;
  for (let i = G.bolts.length - 1; i >= 0; i--) {
    const b = G.bolts[i], pz = b.z;
    if (G.powers.homing > 0) { const t = homingTarget(b); if (t) b.vx = clamp((t.x - b.x) * 6, -30, 30); }
    b.x += b.vx * dt; b.z += b.vz * dt; b.life -= dt;
    let hit = false;
    if (Math.abs(b.x) > RW + .5) hit = true;
    for (const p of G.gatePairs) {
      if (p.used || hit || !(pz > p.z && b.z <= p.z)) continue;
      const g = p.gates.find(g => b.x >= g.x0 && b.x <= g.x1);
      if (g) { hitGate(g, b.dmg); SFX.hitGate(); burst(b.x, b.y, p.z + .1, '#ffffff', 2, 2, .25, .6); hit = true; }
    }
    if (!hit) for (const p of G.pods) {
      if (p.dead || Math.abs(b.x - p.x) > 1 || !(pz > p.z - .9 && b.z <= p.z + .9)) continue;
      p.hp -= b.dmg; hit = true; burst(b.x, 1.2, p.z + .9, '#7df7ff', 3, 3, .3, .7); SFX.hitGate();
      p.mesh.scale.setScalar(1.12);
      if (p.hp <= 0) { podReward(p); }
    }
    if (!hit) for (const grp of G.drones) for (const d of grp.list) {
      if (hit || d.dead || Math.abs(b.x - d.x) > .75 || Math.abs(b.z - d.z) > .9) continue;
      d.hp -= b.dmg; hit = true; burst(d.x, d.y, d.z, '#ff6a6a', 3, 3, .3, .6);
      if (d.hp <= 0) { d.dead = true; burst(d.x, d.y, d.z, '#c9ccd6', 12, 5, .6); SFX.pop(); }
    }
    if (!hit) for (const grp of G.bombers) for (const m of grp.list) {
      if (hit || m.dead || Math.abs(b.x - m.x) > .7 || Math.abs(b.z - m.z) > .9) continue;
      m.hp -= b.dmg; hit = true; burst(m.x, .6, m.z, '#ffb13b', 3, 3, .3, .6);
      if (m.hp <= 0) explodeBomber(m, false);
    }
    if (!hit) for (const t of G.turrets) {
      if (t.dead || Math.abs(b.x - t.x) > 1.1 || !(pz > t.z - .8 && b.z <= t.z + .8)) continue;
      t.hp -= b.dmg; hit = true; burst(b.x, 1.2, t.z + .8, '#ff6a6a', 3, 3, .3, .7); SFX.hitGate();
      if (t.hp <= 0) { t.dead = true; t.g.visible = false; t.aim.visible = t.beam.visible = false; t.lab.kill(); burst(t.x, 1, t.z, '#ffb13b', 30, 8, .8); SFX.boom(); floatText('TURRET DOWN!', t.x, 3, t.z, 'gold'); }
    }
    if (!hit) for (const sq of G.squads) {
      if (sq.dead) continue;
      if (sq.wall && sq.wall.hp > 0 && pz > sq.wall.z && b.z <= sq.wall.z) {
        sq.wall.hp -= b.dmg; hit = true; burst(b.x, b.y, sq.wall.z, '#4fb0ff', 3, 3, .3, .7); SFX.hitGate();
        if (sq.wall.hp <= 0) breakWall(sq);
        continue;
      }
      if (!(b.z <= sq.frontZ + .3 && b.z > sq.frontZ - 3)) continue;
      if (sq.wall && sq.wall.hp > 0) continue;
      sq.acc += b.dmg; const k = Math.floor(sq.acc); sq.acc -= k; sq.n = Math.max(0, sq.n - k); hit = true;
      burst(b.x, .8, sq.frontZ, '#c9ccd6', 2, 3, .3, .6);
      if (sq.n <= 0) { sq.dead = true; sq.lab.kill(); sq.units.length = 0; if (G.active === sq) phase = 'play'; floatText('CRUSHED!', S.cx, 3, S.z - 2, 'gold'); }
    }
    if (!hit) for (const py of G.cit.pylons) {
      if (py.dead || Math.abs(b.x - py.x) > 1.1 || !(pz > py.z - .8 && b.z <= py.z + .8)) continue;
      py.hp -= b.dmg; hit = true; burst(b.x, 1.5, py.z + .6, '#4fb0ff', 3, 3, .3, .7); SFX.hitGate();
      if (py.hp <= 0) killPylon(G.cit, py);
    }
    if (!hit && !G.cit.dead && b.z <= G.cit.front && G.cit.dome) { hit = true; burst(b.x, 1.5, G.cit.front, '#4fb0ff', 2, 3, .3, .6); }
    if (!hit && !G.cit.dead && b.z <= G.cit.front) { G.cit.hp -= b.dmg; hit = true; burst(b.x, 1.5, G.cit.front, '#ffe066', 3, 3, .3, .7); if (G.cit.hp <= 0 && phase !== 'win') { destroyCitadel(); return; } }
    if (hit || b.life <= 0) G.bolts.splice(i, 1);
  }
  for (const p of G.pods) if (!p.dead) p.mesh.scale.setScalar(lerp(p.mesh.scale.x, 1, dt * 10));
}

function breakWall(sq) {
  if (!sq.wall || sq.wall.hp <= -999) return;
  sq.wall.hp = -1000; sq.wall.mesh.visible = false;
  for (let x = -5; x <= 5; x += 1.2) burst(x, .9, sq.wall.z, '#4fb0ff', 4, 5, .6);
  noise(.3, .15, 3000); floatText('SHIELD DOWN!', 0, 2.6, sq.wall.z, 'gold');
}
function updateDrones(dt) {
  const S = G.swarm;
  for (const grp of G.drones) {
    if (!grp.active && S.z - grp.z < 30 && (phase === 'play' || phase === 'battle')) { grp.active = true; SFX.warn(); }
    for (const d of grp.list) {
      if (d.dead) continue;
      if (!grp.active) { d.y = 2 + Math.sin(time * 3 + d.ph) * .25; continue; }
      const tx = S.cx + Math.cos(d.ph) * S.R * .4, tz = S.z, dx = tx - d.x, dz = tz - d.z, dist = Math.hypot(dx, dz) || 1;
      const spd = 11 + G.n * .05; d.x += dx / dist * spd * dt; d.z += dz / dist * spd * dt; d.y = Math.max(.6, d.y - dt * 1.2);
      if (dist < S.R * .7 + .6) { // dive hit
        d.dead = true; burst(d.x, d.y, d.z, '#ff6a6a', 14, 6, .5); noise(.15, .12, 2000);
        killUnitsAt(u => Math.hypot(u.x - d.x, u.z - d.z) < .8, '#ff6a6a', .025); G.loseWhy = 'Strike Drones took out your swarm!';
      }
    }
  }
}
function explodeBomber(m, atSwarm) {
  if (m.dead) return; m.dead = true;
  burst(m.x, .7, m.z, '#ffb13b', 30, 9, .8); burst(m.x, .7, m.z, '#ff4a2a', 16, 7, .6); SFX.boom(); buzz(atSwarm ? 'HEAVY' : 'MEDIUM');
  if (atSwarm) { killUnitsAt(u => Math.hypot(u.x - m.x, u.z - m.z) < 2.3, '#ffb13b', .12); flash(.2); G.loseWhy = 'Bomber Bots blew up your swarm!'; }
  else floatText('BOOM!', m.x, 2, m.z, 'gold');
  for (const grp of G.bombers) for (const o of grp.list) if (!o.dead && Math.hypot(o.x - m.x, o.z - m.z) < 2.6) setTimeout(() => explodeBomber(o, false), 120); // chain reaction
}
function updateBombers(dt) {
  const S = G.swarm;
  for (const grp of G.bombers) for (const m of grp.list) {
    if (m.dead) continue;
    if (!m.active && S.z - m.z < 34 && (phase === 'play' || phase === 'battle')) m.active = true;
    if (!m.active) continue;
    m.z += dt * (3 + G.n * .02); m.x = lerp(m.x, S.cx, dt * .5);
    if (Math.hypot(m.x - S.cx, m.z - S.z) < S.R * .8 + .7) explodeBomber(m, true);
    if (m.z > S.z + 6) m.dead = true;
  }
}
function updateTurrets(dt) {
  const S = G.swarm;
  for (const t of G.turrets) {
    if (t.dead) continue;
    t.lab.set('🎯 ' + Math.ceil(t.hp));
    const live = S.z - t.z < 42 && S.z > t.z - 1 && (phase === 'play' || phase === 'battle');
    t.head.rotation.y = lerp(t.head.rotation.y, Math.atan2(S.cx - t.x, S.z - t.z), dt * 4);
    if (!live) { t.aim.visible = t.beam.visible = false; continue; }
    t.t -= dt;
    if (t.state === 'cool' && t.t <= 0) { t.state = 'aim'; t.t = .85; SFX.warn(); }
    if (t.state === 'aim') { // tracks you, then locks
      if (t.t > .3) { t.tx = S.cx; t.tz = S.z; }
      const ext = 1.6, ex = t.x + (t.tx - t.x) * ext, ez = t.z + (t.tz - t.z) * ext;
      t.aim.visible = Math.sin(time * 40) > -.3; beamBetween(t.aim, t.x, t.z, ex, ez, .8);
      if (t.t <= 0) { t.state = 'fire'; t.t = .22; t.aim.visible = false; t.beam.visible = true; beamBetween(t.beam, t.x, t.z, ex, ez, .8); tone(1200, .25, 'sawtooth', .06, -900);
        const dx = ex - t.x, dz = ez - t.z, L2 = dx * dx + dz * dz;
        killUnitsAt(u => { const k = clamp(((u.x - t.x) * dx + (u.z - t.z) * dz) / L2, 0, 1); return Math.hypot(u.x - t.x - k * dx, u.z - t.z - k * dz) < .6; }, '#ff6a6a', .1);
        G.loseWhy = 'The Laser Turret fried your swarm!'; }
    } else if (t.state === 'fire' && t.t <= 0) { t.state = 'cool'; t.t = Math.max(1.4, 2.6 - G.n * .01); t.beam.visible = false; }
  }
}

function givePower(k, x, z) {
  const P = POWERS[k], S = G.swarm;
  floatText(P.ico + ' ' + P.name + '!', x, 2.5, z, 'gold'); setHint(P.tip.toUpperCase()); setTimeout(() => { if ($('hint').textContent === P.tip.toUpperCase()) setHint(''); }, 1800);
  if (k === 'nuke') return nuke();
  G.powers[k] = P.dur || 1;
  if (k === 'freeze') { flash(.2); tone(1800, .5, 'sine', .05, -1200); }
  if (k === 'shield') tone(600, .4, 'sine', .06, 600);
}
function nuke() {
  const S = G.swarm, R2 = 50; flash(.8); SFX.boom(); setTimeout(SFX.boom, 150); buzz('HEAVY');
  for (let i = 0; i < 40; i++) burst(rand(-RW, RW), rand(.5, 6), S.z - rand(4, R2), i % 2 ? '#a8ff2e' : '#ffe066', 4, 8, 1);
  G.drones.forEach(g => g.list.forEach(d => { if (!d.dead && S.z - d.z < R2) { d.dead = true; burst(d.x, d.y, d.z, '#c9ccd6', 8, 5, .5); } }));
  G.bombers.forEach(g => g.list.forEach(m => { if (!m.dead && S.z - m.z < R2) { m.dead = true; burst(m.x, .6, m.z, '#ffb13b', 10, 6, .5); } }));
  G.turrets.forEach(t => { if (!t.dead && S.z - t.z < R2) { t.hp = 0; t.dead = true; t.g.visible = t.aim.visible = t.beam.visible = false; t.lab.kill(); } });
  G.squads.forEach(sq => { if (!sq.dead && S.z - sq.frontZ < R2) { sq.n = Math.floor(sq.n / 2); breakWall(sq); if (sq.n <= 0) { sq.dead = true; sq.lab.kill(); sq.units.length = 0; if (G.active === sq) phase = 'play'; } } });
  if (!G.cit.dead && S.z - G.cit.z < R2 + 20) { G.cit.hp -= Math.ceil(G.cit.max * .15); G.cit.pylons.forEach(p => { if (!p.dead) killPylon(G.cit, p); }); if (G.cit.hp <= 0) destroyCitadel(); }
  G.orbs.forEach(o => { level.remove(o.ring); }); G.orbs.length = 0;
}
function homingTarget(b) { // nearest live enemy in front of the shot
  let best = null, bd = 1e9;
  const look = (x, z) => { const dz = b.z - z; if (dz < 0 || dz > 30) return; const d = dz + Math.abs(x - b.x) * 2; if (d < bd) { bd = d; best = { x }; } };
  G.drones.forEach(g => g.list.forEach(d => !d.dead && look(d.x, d.z)));
  G.bombers.forEach(g => g.list.forEach(m => !m.dead && look(m.x, m.z)));
  G.turrets.forEach(t => !t.dead && look(t.x, t.z));
  G.cit.pylons.forEach(p => !p.dead && look(p.x, p.z));
  return best;
}
let bubble = null;
function updateBubble() {
  const S = G.swarm, on = G.powers.shield > 0;
  if (!bubble) { bubble = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), new THREE.MeshBasicMaterial({ color: '#7df7ff', transparent: true, opacity: .22, toneMapped: false, depthWrite: false })); scene.add(bubble); }
  bubble.visible = on && G.mode === 'run'; if (!on) return;
  const r = S.R * 1.05 + 1; bubble.position.set(S.cx, .4, S.z); bubble.scale.set(r, r * .7, r * .9);
  bubble.material.opacity = G.powers.shield < 2 ? (Math.sin(time * 20) > 0 ? .3 : .05) : .22 + Math.sin(time * 5) * .05;
}
function podReward(p) {
  const S = G.swarm;
  p.dead = true; p.mesh.visible = false; p.lab.kill();
  burst(p.x, 1, p.z, '#7df7ff', 30, 7, .8); burst(p.x, 1, p.z, '#ffe066', 14, 6, .7); SFX.boom(); SFX.coin(); buzz('MEDIUM');
  if (p.reward === 'units') { S.count += p.amount; floatText('+' + p.amount, p.x, 2.5, p.z, 'good'); }
  else givePower(p.reward, p.x, p.z);
}
function updateObstacle(o, dt) {
  const S = G.swarm; o.t += dt;
  const near = Math.abs(S.z - o.z) < S.R + 6;
  if (o.type === 'spinner') {
    o.piv.rotation.y += o.speed * dt; const a = -o.piv.rotation.y, ca = Math.cos(a), sa = Math.sin(a);
    if (near) killUnitsAt(u => { // distance from unit to the rotating bar segment
      const dx = u.x - o.x, dz = u.z - o.z, t = clamp(dx * ca + dz * sa, -o.len, o.len);
      return Math.hypot(dx - t * ca, dz - t * sa) < .42;
    }, '#ff2d55');
  } else if (o.type === 'saw') {
    const x = Math.sin(o.t * o.speed) * o.amp; o.g.position.set(x, 0, o.z); o.saw.rotation.y += dt * 14;
    if (near) killUnitsAt(u => Math.hypot(u.x - x, u.z - o.z) < 1.25, '#ff2d55');
  } else if (o.type === 'acid') {
    o.m.material.opacity = .6 + Math.sin(o.t * 6) * .15;
    if (Math.random() < .3) burst(rand(o.x0, o.x1), .1, rand(o.z1, o.z0), '#a8ff5a', 1, 2, .5, .7);
    if (near) killUnitsAt(u => u.x > o.x0 && u.x < o.x1 && u.z < o.z0 && u.z > o.z1 && Math.random() < dt * 5, '#a8ff5a');
  } else if (o.type === 'laser') {
    o.timer -= dt; if (o.timer <= 0) { o.timer = 1.6; o.half *= -1; }
    const on = o.timer > .35; // short gap so you can see it switch
    o.beams.forEach((bb, i) => { const act = on && (i === 0 ? -1 : 1) === o.half; bb.forEach(b => { b.visible = act || (o.timer < .35 && Math.sin(o.t * 40) > 0 && (i === 0 ? -1 : 1) !== o.half); }); });
    if (near && on) killUnitsAt(u => Math.abs(u.z - o.z) < .3 && Math.sign(u.x) === o.half, '#ff2d55');
  }
}
function fireOrb() {
  const S = G.swarm, C = G.cit;
  const tx = clamp(S.cx + rand(-1.5, 1.5), -RW + 1, RW - 1), tz = S.z - G.speed * 1.3 * (phase === 'play' ? 1 : 0);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.55, 24), new THREE.MeshBasicMaterial({ color: '#ff3df2', transparent: true, opacity: .8, toneMapped: false, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(tx, .06, tz); level.add(ring); levelDispose.push(ring.material);
  G.orbs.push({ sx: 0, sy: C.type === 'emperor' ? 9 : 9, sz: C.z + 2, tx, tz, t: 0, dur: 1.3, ring });
  SFX.warn();
}
function updateOrbs(dt) {
  let k = 0;
  for (let i = G.orbs.length - 1; i >= 0; i--) {
    const o = G.orbs[i]; o.t += dt / o.dur; const t = Math.min(1, o.t);
    const x = lerp(o.sx, o.tx, t), z = lerp(o.sz, o.tz, t), y = lerp(o.sy, .4, t) + Math.sin(t * Math.PI) * 8;
    o.ring.scale.setScalar(1.2 - t * .3);
    if (t >= 1) {
      level.remove(o.ring); o.ring.geometry.dispose(); G.orbs.splice(i, 1);
      burst(x, .5, z, '#ff3df2', 24, 7, .7); SFX.boom(); buzz('HEAVY');
      killUnitsAt(u => Math.hypot(u.x - x, u.z - z) < 1.5, '#ff3df2', .15); G.loseWhy = 'The boss bombed your swarm!';
      if (G.swarm.count <= 0 && phase !== 'lose') lose('The boss bombed your swarm!');
      continue;
    }
    dummy.position.set(x, y, z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1 + Math.sin(time * 30) * .15); dummy.updateMatrix(); orbMesh.setMatrixAt(k++, dummy.matrix);
  }
  orbMesh.count = k; orbMesh.instanceMatrix.needsUpdate = true;
}

// ======================================================================
//  BOSSES
// ======================================================================
const steelMat = new THREE.MeshStandardMaterial({ color: '#c9ccd6', roughness: .3, metalness: .85, flatShading: true });
const gunMat = new THREE.MeshStandardMaterial({ color: '#3a3646', roughness: .4, metalness: .8, flatShading: true });
const redGlow = new THREE.MeshBasicMaterial({ color: '#ff2a2a', toneMapped: false });
const goldBoss = new THREE.MeshStandardMaterial({ color: '#ffc94a', roughness: .25, metalness: .95, flatShading: true });
const domeMat = new THREE.MeshBasicMaterial({ color: '#4fb0ff', transparent: true, opacity: .28, toneMapped: false, depthWrite: false, side: THREE.DoubleSide });
function box(w, h, d, mat, x, y, z, parent) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); parent.add(m); return m; }
function makeTitan(emperor) {
  const g = new THREE.Group(), body = emperor ? goldBoss : steelMat;
  const legs = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(s * 1.1, 3.2, 0); box(1, 3.2, 1.2, gunMat, 0, -1.6, 0, l); box(1.4, .5, 1.8, body, 0, -3.1, .2, l); g.add(l); return l; });
  box(3.4, 2.6, 2.2, body, 0, 4.6, 0, g);                      // torso
  box(2.2, .5, .1, redGlow, 0, 4.9, 1.12, g);                  // chest light
  box(1.6, 1.2, 1.5, body, 0, 6.5, .1, g);                     // head
  box(1.2, .25, .1, redGlow, 0, 6.6, .87, g);                  // visor
  for (const s of [-1, 1]) { box(1, 1, 1, gunMat, s * 2.3, 5.3, 0, g); const c = box(.5, .5, 2.2, gunMat, s * 2.3, 5.6, .9, g); box(.35, .35, .1, redGlow, s * 2.3, 5.6, 2.02, g); box(.7, 2.4, .7, body, s * 2.3, 3.6, 0, g); }
  if (emperor) for (let i = -2; i <= 2; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.22, .8, 4), goldBoss); c.position.set(i * .32, 7.4, .1); g.add(c); }
  g.userData.legs = legs; g.scale.setScalar(emperor ? 1.25 : 1); return g;
}
function makeHive() {
  const g = new THREE.Group(), hull = new THREE.Group(); hull.position.y = 6.5; g.add(hull);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 4, 1.4, 24), steelMat); hull.add(disc);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 10, 0, 6.283, 0, 1.5), gunMat); dome.position.y = .6; hull.add(dome);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(4.6, .25, 6, 32), redGlow); ring.rotation.x = Math.PI / 2; ring.position.y = -.75; hull.add(ring);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; box(.5, .3, .3, redGlow, Math.cos(a) * 6.1, 0, Math.sin(a) * 6.1, hull); }
  const bay = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, .2, 16), redGlow); bay.position.y = -.75; hull.add(bay);
  g.userData.hull = hull; return g;
}
function makeOverlord() {
  const g = new THREE.Group();
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.6, 7, 8), gunMat); tower.position.y = 3.5; g.add(tower);
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.6, 3, 4), steelMat); const a = i / 4 * 6.283 + .4; f.position.set(Math.cos(a) * 2.4, 1.5, Math.sin(a) * 2.4); g.add(f); }
  const eyeG = new THREE.Group(); eyeG.position.y = 8.6; g.add(eyeG);
  eyeG.add(new THREE.Mesh(new THREE.SphereGeometry(2, 24, 16), new THREE.MeshStandardMaterial({ color: '#f4f0ff', roughness: .2 })));
  const iris = new THREE.Mesh(new THREE.SphereGeometry(.95, 18, 12), redGlow); iris.position.z = 1.78; iris.scale.z = .45; eyeG.add(iris);
  const pupil = new THREE.Mesh(new THREE.SphereGeometry(.45, 12, 10), new THREE.MeshBasicMaterial({ color: '#120006' })); pupil.position.z = 2.1; pupil.scale.z = .35; eyeG.add(pupil);
  const lid = new THREE.Mesh(new THREE.TorusGeometry(2.05, .3, 8, 24), steelMat); eyeG.add(lid);
  g.userData.eye = eyeG; return g;
}
function makeBoss(type) {
  if (type === 'titan' || type === 'emperor') return makeTitan(type === 'emperor');
  if (type === 'hive') return makeHive();
  if (type === 'overlord') return makeOverlord();
  const c = makeCitadel(!!type);
  if (type === 'fortress') { const d = new THREE.Mesh(new THREE.SphereGeometry(7.5, 28, 14, 0, 6.283, 0, 1.6), domeMat); c.add(d); c.userData.dome = d; }
  return c;
}
function setupBoss(C) {
  const t = C.type;
  if (t === 'fortress') {
    C.dome = true;
    for (const s of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(s * 4.4, 0, C.z + 13);
      box(.9, 3.2, .9, gunMat, 0, 1.6, 0, g); const orb = new THREE.Mesh(new THREE.SphereGeometry(.6, 14, 10), new THREE.MeshBasicMaterial({ color: '#4fb0ff', toneMapped: false })); orb.position.y = 3.6; g.add(orb);
      level.add(g); levelDispose.push(orb.material);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(.15, .15, 1), domeMat); level.add(beam); beamBetween(beam, s * 4.4, C.z + 13, 0, C.z, 3.6);
      const hp = Math.round(C.max * .18 + 10), lab = new Label('enemy'); lab.pos.set(s * 4.4, 4.8, C.z + 13);
      C.pylons.push({ x: s * 4.4, z: C.z + 13, hp, max: hp, g, beam, lab, dead: false });
    }
  }
  if (t === 'overlord') {
    C.lanes = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ff2a2a', transparent: true, opacity: .3, toneMapped: false, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.visible = false; level.add(m); levelDispose.push(m.material); return m; });
    C.lstate = 'cool'; C.lt = 2.5;
  }
}
function killPylon(C, py) {
  py.dead = true; py.g.visible = false; py.beam.visible = false; py.lab.kill();
  burst(py.x, 2, py.z, '#4fb0ff', 30, 8, .8); SFX.boom(); floatText('PYLON DOWN!', py.x, 3.5, py.z, 'gold');
  if (C.pylons.every(p => p.dead)) { C.dome = false; if (C.grp.userData.dome) C.grp.userData.dome.visible = false; flash(.3); floatText('DOME DOWN!', 0, 6, C.z + 6, 'gold'); for (let i = 0; i < 6; i++) burst(rand(-6, 6), rand(2, 7), C.z + rand(-2, 5), '#4fb0ff', 15, 7, .8); }
}
function stompWave(C) { // shockwave wall with one gap, rolling toward the swarm
  const S = G.swarm, gap = clamp(S.cx + rand(-3.5, 3.5), -RW + 2.4, RW - 2.4), gw = 4.6, z = C.front + 1;
  const grp = new THREE.Group(); grp.position.z = z;
  const mat = new THREE.MeshBasicMaterial({ color: '#ff5a2a', transparent: true, opacity: .85, toneMapped: false }); levelDispose.push(mat);
  const segL = (gap - gw / 2) - (-RW), segR = RW - (gap + gw / 2);
  if (segL > .1) { const m = new THREE.Mesh(new THREE.BoxGeometry(segL, .9, .5), mat); m.position.set(-RW + segL / 2, .45, 0); grp.add(m); }
  if (segR > .1) { const m = new THREE.Mesh(new THREE.BoxGeometry(segR, .9, .5), mat); m.position.set(RW - segR / 2, .45, 0); grp.add(m); }
  const gm = new THREE.Mesh(new THREE.BoxGeometry(gw, .05, .6), new THREE.MeshBasicMaterial({ color: '#a8ff2e', toneMapped: false })); gm.position.set(gap, .03, 0); grp.add(gm); levelDispose.push(gm.material);
  level.add(grp); C.waves.push({ z, gap, gw, grp, done: false });
  noise(.35, .25, 300); tone(70, .4, 'sine', .25, -30); buzz('HEAVY');
  for (const l of C.grp.userData.legs || []) l.rotation.x = .25;
}
function updateBoss(C, dt) {
  const S = G.swarm, t = C.type, near = S.z - C.z < 60, fighting = phase === 'play' || phase === 'battle' || phase === 'assault';
  if (t === 'titan' || t === 'emperor') { // walk forward, stomp
    const legs = C.grp.userData.legs;
    if (near && fighting && phase !== 'assault' && dt > 0) { C.z += dt * 1.6; C.front = C.z + C.fo; C.grp.position.z = C.z; C.lab.pos.z = C.front + .5;
      legs.forEach((l, i) => l.rotation.x = Math.sin(time * 4 + i * Math.PI) * .35); }
    C.t2 -= dt;
    if (near && fighting && C.t2 <= 0) { C.t2 = Math.max(2.2, 3.4 - G.n * .012); stompWave(C); }
  }
  for (let i = C.waves.length - 1; i >= 0; i--) {
    const w = C.waves[i], pz = w.z; w.z += dt * 13; w.grp.position.z = w.z;
    if (!w.done && pz < S.z && w.z >= S.z) { w.done = true; killUnitsAt(u => Math.abs(u.x - w.gap) > w.gw / 2, '#ff5a2a', .2); G.loseWhy = 'The Titan\'s shockwave flattened your swarm!'; }
    if (w.z > S.z + 12) { level.remove(w.grp); C.waves.splice(i, 1); }
  }
  if (t === 'hive' || t === 'emperor') {
    if (t === 'hive') { const h = C.grp.userData.hull; h.rotation.y += dt * .4; h.position.y = 6.5 + Math.sin(time * 1.5) * .4; }
    C.t3 -= dt;
    if (near && fighting && C.t3 <= 0 && G.drones.filter(g => g.list.some(d => !d.dead) && g.z < C.z + 10).length >= 2) C.t3 = 1;
    if (near && fighting && C.t3 <= 0) { // launch a drone wave
      C.t3 = t === 'hive' ? Math.max(3.4, 5 - G.n * .015) : 7;
      const k = Math.min(8, 3 + Math.floor(G.n / 20)), grp = { z: C.z + 4, list: [], active: true };
      for (let j = 0; j < k; j++) grp.list.push({ x: rand(-4, 4), y: 5.5, z: C.z + 3 + rand(0, 2), hp: 1 + Math.floor(G.n / 30), vx: 0, vz: 0, ph: Math.random() * 6, dead: false });
      G.drones.push(grp); SFX.warn(); floatText('DRONES!', 0, 7, C.z + 4, 'bad');
    }
  }
  if (t === 'plasma' || t === 'emperor' || t === 'fortress') {
    C.fireT -= dt;
    if (near && fighting && C.fireT <= 0) { C.fireT = t === 'emperor' ? 2.6 : t === 'fortress' ? 3 : Math.max(1.1, 2.2 - G.n * .02); fireOrb(); }
  }
  if (t === 'fortress') for (const py of C.pylons) if (!py.dead) py.lab.set('🛡 ' + Math.ceil(py.hp));
  if (t === 'overlord') {
    const eye = C.grp.userData.eye; eye.rotation.y = lerp(eye.rotation.y, Math.atan2(S.cx, S.z - C.z) * .6, dt * 3); eye.rotation.x = .35;
    C.lt -= dt;
    if (!near || !fighting) { C.lanes.forEach(l => l.visible = false); return; }
    if (C.lstate === 'cool' && C.lt <= 0) { // pick a danger pattern and telegraph it
      const pats = G.n >= 40 ? ['L', 'R', 'C', 'E'] : ['L', 'R'];
      C.pat = pats[(Math.random() * pats.length) | 0]; C.lstate = 'warn'; C.lt = 1.1; SFX.warn();
    }
    if (C.lstate === 'warn' || C.lstate === 'fire') {
      const zc = S.z - 2, len = 22, [a, b] = C.lanes, fire = C.lstate === 'fire';
      const set = (m, x, w) => { m.visible = true; m.position.set(x, .06, zc); m.scale.set(w, len, 1); m.material.opacity = fire ? .9 : .2 + .25 * Math.abs(Math.sin(time * 10)); m.material.color.set(fire ? '#ffd0d0' : '#ff2a2a'); };
      b.visible = false;
      if (C.pat === 'L') set(a, -RW / 2, RW); else if (C.pat === 'R') set(a, RW / 2, RW);
      else if (C.pat === 'C') set(a, 0, 5); else { set(a, -RW + 1.75, 3.5); set(b, RW - 1.75, 3.5); }
      if (C.lstate === 'warn' && C.lt <= 0) {
        C.lstate = 'fire'; C.lt = .3; tone(900, .35, 'sawtooth', .08, -700); flash(.15);
        const hitX = x => C.pat === 'L' ? x < .3 : C.pat === 'R' ? x > -.3 : C.pat === 'C' ? Math.abs(x) < 2.8 : Math.abs(x) > 2.2;
        killUnitsAt(u => hitX(u.x), '#ff6a6a', .18); G.loseWhy = 'The Laser Overlord burned your swarm!';
      } else if (C.lstate === 'fire' && C.lt <= 0) { C.lstate = 'cool'; C.lt = Math.max(1.6, 3 - G.n * .012); C.lanes.forEach(l => l.visible = false); }
    }
  }
}
function destroyCitadel() {
  const C = G.cit; C.dead = true; C.hp = 0; C.lab.kill();
  C.waves.forEach(w => level.remove(w.grp)); C.waves.length = 0; (C.lanes || []).forEach(l => l.visible = false);
  G.drones.forEach(g => g.list.forEach(d => { if (!d.dead) { d.dead = true; burst(d.x, d.y, d.z, '#c9ccd6', 8, 5, .5); } }));
  for (let i = 0; i < 5; i++) setTimeout(() => { burst(rand(-4, 4), rand(2, 8), C.z + rand(-3, 3), i % 2 ? '#ffe066' : '#c9ccd6', 30, 9, 1); SFX.boom(); }, i * 140);
  C.grp.visible = false; flash(.5); buzz('HEAVY');
  G.endCount = G.swarm.count;
  win();
}
function updateSwarmUnits(dt) {
  const S = G.swarm, cheer = phase === 'win' || phase === 'menu' || phase === 'ready';
  for (let i = 0; i < S.units.length; i++) {
    const u = S.units[i], r = .34 * Math.sqrt(i + .5), a = i * GA;
    const tx = clamp(S.cx + Math.cos(a) * r, -RW + .3, RW - .3), tz = S.z + Math.sin(a) * r * .8;
    const k = Math.min(1, dt * (phase === 'assault' || phase === 'battle' ? 4 : 9));
    u.x = lerp(u.x, tx, k); u.z = lerp(u.z, tz, k); u.s = Math.min(1, u.s + dt * 5);
    u.ry = lerp(u.ry, 0, Math.min(1, dt * 6)); // the menu/win cameras sit in front, the run camera behind
  }
}

// ---------------------------------------------------------------- SIEGE LEVEL
function buildSiege(n) {
  const r = rng(n * 7717 + 3);
  G = {
    mode: 'siege', enemyTypes: new Set(['tank', 'drone', 'shield', 'bomber'].filter(k => hasEnemy(k, n))), n, sx: 0, tsx: 0, saucerZ: 2, baseZ: -40, hp: 300 + Math.min(n, 60) * 40, max: 0,
    aliens: [], robots: [], gates: [], spow: {}, spod: null, spodT: 6, fireT: 0, waveT: 3, wave: 0, shield: 5, fired: 0, bruteEvery: 18,
    rate: 5 + save.up.rate * .5, rspeed: 3.2 + Math.min(2, n * .05),
  };
  G.max = G.hp;
  buildRoad(8, -48, 16);
  buildDecor(8, -48, n * 31, 2);
  // gates rows
  const rows = n >= 9 ? [-14, -25] : [-17];
  let id = 1;
  for (const z of rows) {
    const k = r() < .5 ? 2 : 3;
    for (let i = 0; i < k; i++) {
      const roll = r(), opt = roll < .45 ? { kind: 'mul', step: 3 } : roll < .65 ? { kind: 'mul', step: 4 } : { kind: 'add', val: 3 + ((r() * 4) | 0) };
      const w = 3.4, g = makeGate(opt.kind, -w / 2, w / 2, z, opt);
      g.id = id; id <<= 1; g.cx = -5 + (i + .5) * (10 / k); g.amp = 1 + r() * 2.2; g.spd = .5 + r() * .9; g.ph = r() * 6; g.w = w;
      G.gates.push(g);
    }
  }
  // citadel
  const grp = makeCitadel(n % 2 === 0); grp.position.set(0, 0, G.baseZ - 2); level.add(grp); G.cgrp = grp;
  G.lab = new Label('boss'); G.lab.pos.set(0, 1.2, G.baseZ + 6);
  // saucer
  const sc = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(1.8, .7, .5, 24), new THREE.MeshStandardMaterial({ color: '#c8d0ff', metalness: .85, roughness: .25 }));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(.9, 18, 10, 0, 6.283, 0, 1.6), new THREE.MeshStandardMaterial({ color: skinColor(), transparent: true, opacity: .7, roughness: .05 }));
  dome.position.y = .2; const pilot = xenoModel(); pilot.scale.setScalar(.9); pilot.rotation.y = Math.PI; pilot.position.y = -.05;
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.4, 20, 1, true), new THREE.MeshBasicMaterial({ color: skinGlow(), transparent: true, opacity: .25, depthWrite: false, toneMapped: false }));
  beam.position.y = -1.3; sc.add(hull, dome, pilot, beam);
  for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), railMat); const a = i / 8 * 6.283; l.position.set(Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55); sc.add(l); }
  sc.position.set(0, 1.9, G.saucerZ); level.add(sc); G.saucer = sc; G.beam = beam;
  [hull, dome, beam].forEach(m => levelDispose.push(m.material));
}
function updateSiege(dt) {
  G.sx = lerp(G.sx, G.tsx, Math.min(1, dt * 14));
  G.saucer.position.x = G.sx; G.saucer.rotation.y += dt * 1.5; G.saucer.position.y = 1.9 + Math.sin(time * 3) * .12;
  G.beam.material.opacity = input.down && phase === 'play' ? .4 : .12;
  // drop aliens
  if (phase === 'play' && input.down) {
    G.fireT -= dt;
    while (G.fireT <= 0) {
      G.fireT += 1 / (G.rate * (G.spow.rapid > 0 ? 2 : 1)); G.fired++;
      const brute = G.fired % G.bruteEvery === 0 || (G.bruteQueue > 0 && G.bruteQueue--);
      if (G.aliens.length < 420) G.aliens.push({ x: G.sx + rand(-.3, .3), z: G.saucerZ - .6, used: 0, hp: brute ? 14 : 1, big: brute, s: 0, ph: Math.random() * 6 });
      if (brute) { floatText('BRUTE!', G.sx, 3, G.saucerZ - 2, 'gold'); tone(160, .3, 'sawtooth', .08, -60); } else SFX.pop();
    }
  } else G.fireT = Math.min(G.fireT, 0);
  // gates
  for (const g of G.gates) {
    const x = g.cx + Math.sin(time * g.spd + g.ph) * g.amp; g.x = clamp(x, -8 + g.w / 2, 8 - g.w / 2); g.grp.position.x = g.x;
    if (g.flash > 0) { g.flash -= dt; g.panel.scale.setScalar(1 + g.flash); }
  }
  // aliens
  const spd = 7;
  for (let i = G.aliens.length - 1; i >= 0; i--) {
    const a = G.aliens[i], pz = a.z;
    a.s = Math.min(1, a.s + dt * 6);
    a.z -= spd * dt * (a.big ? .7 : 1);
    if (a.z < G.baseZ + 10) a.x = lerp(a.x, clamp(a.x, -3.5, 3.5), dt * 2);
    a.x = clamp(a.x, -7.6, 7.6);
    for (const g of G.gates) {
      if ((a.used & g.id) || !(pz > g.z && a.z <= g.z) || Math.abs(a.x - g.x) > g.w / 2) continue;
      a.used |= g.id; g.flash = .1;
      const extra = g.kind === 'add' ? g.val : MUL[g.step] - 1;
      for (let k = 0; k < extra && G.aliens.length < 420; k++) G.aliens.push({ x: clamp(a.x + rand(-1, 1), -7.6, 7.6), z: a.z - rand(0, .8), used: a.used, hp: a.big ? 6 : 1, big: false, s: .3, ph: Math.random() * 6 });
      if (throttle('gm', 80)) tone(880 + Math.random() * 300, .05, 'triangle', .03, 200);
    }
    if (a.z <= G.baseZ + 4.6) { // hit the citadel
      G.hp -= a.big ? 10 : 1; burst(a.x, 1, a.z, '#ffe066', a.big ? 20 : 4, 5, .5); G.aliens.splice(i, 1); SFX.splat();
      G.cgrp.position.x = rand(-.1, .1);
      if (G.hp <= 0) return siegeWin();
    }
  }
  updateSiegePods(dt);
  document.body.classList.toggle('frozen', G.spow.freeze > 0);
  // robot waves
  if (phase === 'play' && !(G.spow.freeze > 0)) {
    G.waveT -= dt;
    if (G.waveT <= 0) {
      G.wave++; G.waveT = Math.max(1.9, 3.2 - G.n * .025);
      const cnt = 2 + Math.min(6, Math.floor(G.n / 6)) + ((Math.random() * 2) | 0);
      for (let k = 0; k < cnt && G.robots.length < 220; k++) {
        const r = Math.random(), n = G.n;
        const kind = hasEnemy('drone', n) && r < .2 ? 'drone' : hasEnemy('shield', n) && r < .35 ? 'shield' : hasEnemy('bomber', n) && r < .45 ? 'bomber' : 'grunt';
        G.robots.push({ x: rand(-4, 4), z: G.baseZ + 5 + rand(0, 1), hp: kind === 'shield' ? 4 : kind === 'bomber' ? 2 : 1, big: false, kind, ph: Math.random() * 6 });
      }
      if (G.wave % 3 === 0 && G.n >= 3) G.robots.push({ x: rand(-3, 3), z: G.baseZ + 5, hp: 6 + G.n, big: true, kind: 'tank', ph: 0 });
    }
  }
  for (let i = G.robots.length - 1; i >= 0; i--) {
    const r = G.robots[i]; r.z += (G.spow.freeze > 0 ? 0 : G.rspeed) * dt * (r.big ? .6 : r.kind === 'drone' ? 1.8 : r.kind === 'shield' ? .8 : 1);
    if (r.z > G.saucerZ - 1.2) { // got through!
      G.robots.splice(i, 1); G.shield--; burst(r.x, 1, r.z, '#c9ccd6', 20, 6, .6); SFX.bad(); buzz('HEAVY'); flash(.2);
      if (G.shield <= 0) return lose('Mechs broke through your saucer shield!');
    }
  }
  // fights: alien vs robot
  for (let i = G.robots.length - 1; i >= 0; i--) {
    const r = G.robots[i], rr = r.big ? 1.1 : .55;
    for (let j = G.aliens.length - 1; j >= 0 && r.hp > 0; j--) {
      const a = G.aliens[j], ar = a.big ? .7 : .3;
      if (Math.abs(a.z - r.z) > rr + ar || Math.abs(a.x - r.x) > rr + ar) continue;
      const d = Math.min(a.hp, r.hp); a.hp -= d; r.hp -= d;
      if (a.hp <= 0) { G.aliens.splice(j, 1); burst(a.x, .5, a.z, SKIN(), 4, 4, .4); }
    }
    if (r.hp <= 0) {
      G.robots.splice(i, 1); burst(r.x, .6, r.z, r.kind === 'bomber' ? '#ffb13b' : '#c9ccd6', r.big || r.kind === 'bomber' ? 24 : 6, 5, .5); SFX.splat();
      if (r.kind === 'bomber') { SFX.boom(); for (let j = G.aliens.length - 1; j >= 0; j--) { const a = G.aliens[j]; if (Math.hypot(a.x - r.x, a.z - r.z) < 1.8 && !a.big) { G.aliens.splice(j, 1); burst(a.x, .5, a.z, SKIN(), 3, 4, .4); } } }
    }
  }
  G.lab.set(`${fmt(Math.max(0, G.hp))}<small>MECH CITADEL</small>`);
  G.cgrp.position.x = lerp(G.cgrp.position.x, 0, dt * 10);
}
const SPOWERS = {
  rapid:  { ico: '⚡', name: 'RAPID DROP',  dur: 8 },
  brutes: { ico: '🦍', name: 'BRUTE SQUAD', dur: 0 },
  freeze: { ico: '❄️', name: 'FREEZE',      dur: 5 },
  heal:   { ico: '💚', name: '+1 SHIELD',   dur: 0 },
  nuke:   { ico: '☢️', name: 'NUKE',        dur: 0 },
};
function spawnSiegePod() {
  const keys = Object.keys(SPOWERS).filter(k => k !== 'nuke' || G.n >= 25), k = keys[(Math.random() * keys.length) | 0];
  const x = rand(-5, 5), z = rand(-9, -6), hp = 6 + Math.floor(G.n / 4);
  const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(.9, 0), new THREE.MeshStandardMaterial({ color: '#7df7ff', emissive: '#2bd4ff', emissiveIntensity: .6, transparent: true, opacity: .9, flatShading: true }));
  mesh.position.set(x, 1.2, z); level.add(mesh); levelDispose.push(mesh.material);
  const lab = new Label('pod'); lab.pos.set(x, 2.7, z);
  G.spod = { k, x, z, hp, mesh, lab };
}
function updateSiegePods(dt) {
  for (const k in G.spow) G.spow[k] = Math.max(0, G.spow[k] - dt);
  if (phase !== 'play') return;
  if (!G.spod) { G.spodT -= dt; if (G.spodT <= 0) { G.spodT = rand(7, 11); spawnSiegePod(); } return; }
  const p = G.spod, P = SPOWERS[p.k]; p.mesh.rotation.y += dt * 2; p.lab.set(`<small>${P.ico} ${P.name}</small>${Math.ceil(p.hp)}`);
  for (let j = G.aliens.length - 1; j >= 0 && p.hp > 0; j--) { const a = G.aliens[j]; if (Math.abs(a.x - p.x) < 1 && Math.abs(a.z - p.z) < 1) { p.hp -= a.big ? 6 : 1; G.aliens.splice(j, 1); burst(a.x, 1, a.z, '#7df7ff', 3, 3, .3); } }
  if (p.hp > 0) return;
  level.remove(p.mesh); p.lab.kill(); G.spod = null; burst(p.x, 1.2, p.z, '#7df7ff', 30, 7, .8); SFX.boom(); SFX.coin(); floatText(P.ico + ' ' + P.name + '!', p.x, 3, p.z, 'gold');
  if (p.k === 'heal') G.shield = Math.min(5, G.shield + 1);
  else if (p.k === 'brutes') G.bruteQueue = (G.bruteQueue || 0) + 5;
  else if (p.k === 'nuke') { flash(.7); G.robots.forEach(r => burst(r.x, .6, r.z, '#ffb13b', 8, 6, .6)); G.robots.length = 0; G.hp -= Math.ceil(G.max * .1); if (G.hp <= 0) siegeWin(); }
  else { G.spow[p.k] = P.dur; if (p.k === 'freeze') flash(.2); }
}
function siegeWin() {
  G.hp = 0; G.lab.kill(); G.cgrp.visible = false; flash(.5); buzz('HEAVY');
  for (let i = 0; i < 5; i++) setTimeout(() => { burst(rand(-4, 4), rand(2, 8), G.baseZ + rand(-3, 3), i % 2 ? '#ffe066' : '#c9ccd6', 30, 9, 1); SFX.boom(); }, i * 140);
  G.robots.forEach(r => burst(r.x, .6, r.z, '#c9ccd6', 6, 5, .5)); G.robots.length = 0;
  G.endCount = G.aliens.length; win();
}

// ======================================================================
//  DRAW INSTANCES
// ======================================================================
function drawUnits() {
  let a = 0, e = 0, s = 0, dr = 0, bm = 0; const sk = SKINS[save.skin], col = skinColor(), alt = new THREE.Color(sk.alt || sk.glow), uc = new THREE.Color();
  glowMat.color.copy(skinGlow()); if (sk.fx === 'pulse') glowMat.color.multiplyScalar(.55 + .45 * Math.abs(Math.sin(time * 3)));
  if (sk.fx === 'rainbow') glowMat.color.setHSL((time * .15 + .5) % 1, 1, .7);
  const ucol = ph => sk.fx === 'rainbow' ? uc.setHSL((time * .15 + ph * .16) % 1, .75, .52)
    : sk.fx === 'duo' ? (ph % 2 < 1 ? alt : col)
    : sk.fx === 'galaxy' ? uc.copy(col).lerp(alt.set('#ff4fd8'), .5 + .5 * Math.sin(time * 2 + ph * 3))
    : sk.fx === 'pulse' ? uc.copy(col).multiplyScalar(.85 + .25 * Math.sin(time * 4 + ph)) : col;
  const xenoExtra = i => { alienBone.setMatrixAt(i, dummy.matrix); alienGlow.setMatrixAt(i, dummy.matrix); };
  const put = (mesh, idx, x, y, z, ry, sc, tilt) => { dummy.position.set(x, y, z); dummy.rotation.set(tilt, ry, 0); dummy.scale.setScalar(sc); dummy.updateMatrix(); mesh.setMatrixAt(idx, dummy.matrix); };
  const shadow = (x, z, sc) => { if (s >= MAX_A + MAX_E) return; dummy.position.set(x, .02, z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(sc); dummy.updateMatrix(); shadowMesh.setMatrixAt(s++, dummy.matrix); };
  if (G && G.mode === 'run') {
    const S = G.swarm, running = phase === 'play' || phase === 'battle' || phase === 'assault', cheer = phase === 'win';
    for (const u of S.units) {
      if (a >= MAX_A) break;
      const bob = running ? Math.abs(Math.sin(time * 13 + u.ph)) * .14 : cheer ? Math.abs(Math.sin(time * 7 + u.ph)) * .6 : Math.abs(Math.sin(time * 3 + u.ph)) * .05;
      put(alienMesh, a, u.x, bob, u.z, u.ry, u.s * .95 * (G.powers.mega > 0 ? 1.55 : 1), running ? -.18 : 0); alienMesh.setColorAt(a, ucol(u.ph)); xenoExtra(a); a++; shadow(u.x, u.z, u.s);
    }
    for (const sq of G.squads) {
      if (sq.dead) continue;
      for (const u of sq.units) {
        if (e >= MAX_E) break;
        const bob = phase === 'battle' && G.active === sq ? Math.abs(Math.sin(time * 12 + u.ph)) * .12 : Math.sin(time * 4 + u.ph) * .03;
        const sc = sq.kind === 'tank' ? 1.9 : 1;
        put(robotMesh, e, u.x, Math.max(0, bob), u.z, 0, sc, 0); tmpC.set(sq.kind === 'tank' ? MECH_BIG : sq.kind === 'shield' ? MECH_SHIELD : MECH); robotMesh.setColorAt(e, tmpC); e++; shadow(u.x, u.z, sc);
      }
    }
    for (const grp of G.drones) for (const d of grp.list) if (!d.dead && dr < 120) { put(droneMesh, dr, d.x, d.y, d.z, time * 2 + d.ph, 1, grp.active ? .4 : 0); dr++; shadow(d.x, d.z, .8); }
    for (const grp of G.bombers) for (const m of grp.list) if (!m.dead && bm < 80) { const near = m.active ? 1 + Math.max(0, Math.sin(time * 18)) * .12 : 1; put(bomberMesh, bm, m.x, Math.abs(Math.sin(time * 10 + m.ph)) * .1, m.z, 0, near, 0); tmpC.set(Math.sin(time * (m.active ? 16 : 4)) > 0 ? '#ff8a3d' : '#d4d8e4'); bomberMesh.setColorAt(bm, tmpC); bm++; shadow(m.x, m.z, 1.1); }
    // bolts
    let b = 0;
    for (const bl of G.bolts) { dummy.position.set(bl.x, bl.y, bl.z); dummy.rotation.set(0, Math.atan2(-bl.vx, -bl.vz), 0); dummy.scale.setScalar(1); dummy.updateMatrix(); boltMesh.setMatrixAt(b++, dummy.matrix); }
    boltMesh.count = b; boltMesh.instanceMatrix.needsUpdate = true;
  } else if (G && G.mode === 'siege') {
    for (const u of G.aliens) {
      if (a >= MAX_A) break;
      const sc = (u.big ? 2.1 : .9) * u.s;
      put(alienMesh, a, u.x, Math.abs(Math.sin(time * 13 + u.ph)) * .12, u.z, phase === 'win' ? Math.PI : 0, sc, -.15);
      alienMesh.setColorAt(a, u.big ? tmpC.copy(ucol(u.ph)).multiplyScalar(.75) : ucol(u.ph)); xenoExtra(a); a++; shadow(u.x, u.z, sc);
    }
    for (const r of G.robots) {
      if (r.kind === 'drone') { if (dr < 120) { put(droneMesh, dr++, r.x, 1.4 + Math.sin(time * 5 + r.ph) * .15, r.z, time * 3, 1, .3); shadow(r.x, r.z, .8); } continue; }
      if (r.kind === 'bomber') { if (bm < 80) { put(bomberMesh, bm, r.x, 0, r.z, 0, 1, 0); tmpC.set(Math.sin(time * 14) > 0 ? '#ff8a3d' : '#d4d8e4'); bomberMesh.setColorAt(bm, tmpC); bm++; shadow(r.x, r.z, 1.1); } continue; }
      if (e >= MAX_E) break;
      const sc = r.big ? 1.9 : 1; put(robotMesh, e, r.x, Math.abs(Math.sin(time * 11 + r.ph)) * .1, r.z, 0, sc, .12);
      tmpC.set(r.big ? MECH_BIG : r.kind === 'shield' ? MECH_SHIELD : MECH); robotMesh.setColorAt(e, tmpC); e++; shadow(r.x, r.z, sc);
    }
    boltMesh.count = 0;
  } else boltMesh.count = 0;
  alienMesh.count = alienBone.count = alienGlow.count = a; robotMesh.count = e; shadowMesh.count = s; droneMesh.count = dr; bomberMesh.count = bm;
  for (const m of [alienMesh, alienBone, alienGlow, robotMesh, shadowMesh, droneMesh, bomberMesh]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  if (!G || G.mode !== 'run') orbMesh.count = 0;
}

// ======================================================================
//  CAMERA
// ======================================================================
const camPos = new THREE.Vector3(0, 6, 10), camLook = new THREE.Vector3();
const tPos = new THREE.Vector3(), tLook = new THREE.Vector3();
let camOverride = null; // testing only
function updateCamera(dt, snap) {
  const asp = camera.aspect, k = clamp(.62 / asp, 1, 1.75);
  if (!G) return;
  if (G.mode === 'run') {
    const S = G.swarm;
    if (phase === 'menu') { tPos.set(S.cx + 1.4, 1.9 + S.R * .4, S.z - 4.6 - S.R); tLook.set(S.cx, 1.35, S.z); }
    else if (phase === 'ready') { tPos.set(S.cx + 2.5, 3.2 + S.R * .5, S.z - 7 - S.R); tLook.set(S.cx, .9, S.z); }
    else if (phase === 'win') { tPos.set(S.cx + 3, 4 + S.R * .4, S.z - 9 - S.R); tLook.set(S.cx, 1, S.z); }
    else {
      const extra = phase === 'assault' ? 4 : 0;
      tPos.set(S.cx * .35, (9.5 + extra) * k + S.R * .35, S.z + 12 * k + S.R * .5); tLook.set(S.cx * .35, 0, S.z - 11 - extra);
    }
  } else {
    if (phase === 'menu' || phase === 'ready') { tPos.set(0, 9 * k, G.baseZ + 22); tLook.set(0, 3, G.baseZ); }
    else { tPos.set(G.sx * .12, 20 * k, 13 * k - 2); tLook.set(G.sx * .12, 0, -17); }
  }
  if (camOverride) { tPos.copy(camOverride[0]); tLook.copy(camOverride[1]); snap = true; }
  const f = snap ? 1 : Math.min(1, dt * (phase === 'play' || phase === 'battle' ? 6 : 2.5));
  camPos.lerp(tPos, f); camLook.lerp(tLook, f);
  camera.position.copy(camPos); camera.lookAt(camLook);
  sky.position.copy(camera.position);
  ground.position.x = camera.position.x; ground.position.z = camera.position.z;
  groundTex.offset.set(camera.position.x / 30, -camera.position.z / 30);
}

// ======================================================================
//  UI
// ======================================================================
const ui = {
  hud: $('hud'), menu: $('menu'), up: $('upPanel'), skin: $('skinPanel'), pause: $('pausePanel'), end: $('endPanel'),
};
function show(el, on) { el.classList.toggle('hidden', !on); }
function flash(a) { const f = $('flash'); f.style.transition = 'none'; f.style.opacity = a; requestAnimationFrame(() => { f.style.transition = 'opacity .35s'; f.style.opacity = 0; }); }
function refreshCoins() {
  $('hudCoins').textContent = fmt(save.coins);
  document.querySelectorAll('#menuCoins b, .cval').forEach(e => e.textContent = fmt(save.coins));
}
function refreshMenu() {
  refreshCoins();
  const m = levelMode(save.level);
  $('playLvl').textContent = 'LEVEL ' + save.level + ' · ' + worldOf(save.level).name.toUpperCase();
  const b = $('modeBadge'); b.className = 'modeBadge ' + (m === 'run' ? '' : m);
  b.textContent = m === 'run' ? 'SWARM RUN' : m === 'siege' ? 'SAUCER SIEGE' : 'BOSS CITADEL';
  $('sndBtn').textContent = save.sound ? '🔊' : '🔇'; $('musBtn').classList.toggle('off', !save.music);
}
function renderUpgrades() {
  const list = $('upList'); list.innerHTML = '';
  for (const k in UPS) {
    const u = UPS[k], lv = save.up[k], cost = upCost(k), maxed = lv >= UP_MAX;
    const d = document.createElement('div'); d.className = 'item';
    d.innerHTML = `<div class="ico">${u.ico}</div><div class="txt"><b>${u.name} <small>Lv ${lv}</small></b><span>${u.desc}</span><div class="lvdots">${Array.from({ length: 10 }, (_, i) => `<i class="${i < Math.ceil(lv / 2) ? 'on' : ''}"></i>`).join('')}</div></div>`;
    const btn = document.createElement('button'); btn.className = 'buy'; btn.innerHTML = maxed ? 'MAX' : `<span class="coin" style="width:14px;height:14px;vertical-align:-2px"></span> ${fmt(cost)}`;
    btn.disabled = maxed || save.coins < cost;
    btn.onclick = () => { if (save.coins < cost || maxed) return; save.coins -= cost; save.up[k]++; persist(); SFX.coin(); renderUpgrades(); refreshCoins(); if (phase === 'menu') startLevel(save.level, true); };
    d.append(btn); list.append(d);
  }
}
function renderSkins() {
  const list = $('skinList'); list.innerHTML = '';
  SKINS.forEach((s, i) => {
    const earned = s.world && save.level > s.world * 10;
    if (earned && !save.owned.includes(i)) { save.owned.push(i); persist(); }
    const owned = save.owned.includes(i), eq = save.skin === i;
    const fxName = { pulse: 'Glowing', duo: 'Two-tone', galaxy: 'Shimmering', rainbow: 'Rainbow' }[s.fx];
    const bg = s.fx === 'rainbow' ? 'linear-gradient(135deg,#ff4f4f,#ffd23f,#5dff9a,#4fb0ff,#b07bff)' : s.fx === 'duo' ? `linear-gradient(135deg, ${s.body} 50%, ${s.alt} 50%)` : s.fx === 'galaxy' ? `linear-gradient(135deg, ${s.body}, #ff4fd8)` : s.body;
    const d = document.createElement('div'); d.className = 'item';
    d.innerHTML = `<div class="swatch" style="background:radial-gradient(circle at 35% 40%, ${s.glow} 0 12%, transparent 13%), radial-gradient(circle at 65% 40%, ${s.glow} 0 12%, transparent 13%), ${bg}"></div><div class="txt"><b>${s.name}</b><span>${owned ? 'Owned' : s.desc || 'Unlock this swarm colour'}${fxName ? ' · ✨ ' + fxName : ''}</span></div>`;
    const btn = document.createElement('button'); btn.className = 'buy' + (eq ? ' eq' : '');
    btn.innerHTML = eq ? 'USING' : owned ? 'USE' : s.world ? '🔒 WORLD ' + s.world : `<span class="coin" style="width:14px;height:14px;vertical-align:-2px"></span> ${fmt(s.cost)}`;
    btn.disabled = !owned && (s.world || save.coins < s.cost);
    btn.onclick = () => {
      if (!owned) { if (s.world || save.coins < s.cost) return; save.coins -= s.cost; save.owned.push(i); SFX.coin(); }
      save.skin = i; persist(); SFX.click(); renderSkins(); refreshCoins(); if (phase === 'menu') startLevel(save.level, true);
    };
    d.append(btn); list.append(d);
  });
}
function setHint(t) { $('hint').textContent = t; }
function updateHud() {
  if (!G) return;
  let p;
  if (G.mode === 'run') p = clamp((G.startZ - G.swarm.z) / (G.startZ - G.endZ), 0, 1);
  else p = clamp(1 - G.hp / G.max, 0, 1);
  $('progFill').style.width = (p * 100) + '%'; $('progAlien').style.left = (p * 100) + '%';
  const bb = $('bossBar');
  if (G.mode === 'run' && G.cit.type && !G.cit.dead && G.swarm.z - G.cit.z < 75 && phase !== 'menu') {
    bb.classList.remove('hidden'); $('bossName').textContent = BOSSES[G.cit.type].ico + ' ' + BOSSES[G.cit.type].name.toUpperCase();
    $('bossFill').style.width = clamp(G.cit.hp / G.cit.max, 0, 1) * 100 + '%';
  } else bb.classList.add('hidden');
  if (G.mode === 'siege') {
    const pw = $('powers'); let h = '';
    for (const k in G.spow) if (G.spow[k] > 0) h += `<div class="pw">${SPOWERS[k].ico} ${SPOWERS[k].name}${SPOWERS[k].dur ? ' ' + Math.ceil(G.spow[k]) + 's' : ''}</div>`;
    if (pw._h !== h) { pw.innerHTML = h; pw._h = h; }
    $('hearts').textContent = '♥'.repeat(Math.max(0, G.shield)) + '♡'.repeat(Math.max(0, 5 - G.shield));
    $('bruteFill').style.width = ((G.fired % G.bruteEvery) / G.bruteEvery * 100) + '%';
  } else {
    const pw = $('powers'); let h = '';
    for (const k in G.powers) if (G.powers[k] > 0) h += `<div class="pw">${POWERS[k].ico} ${POWERS[k].name}${POWERS[k].dur ? ' ' + Math.ceil(G.powers[k]) + 's' : ': NEXT GATE'}</div>`;
    if (pw._h !== h) { pw.innerHTML = h; pw._h = h; }
  }
}

// crowd count label
let crowdLabel = null;
function updateCrowdLabel() {
  if (!G || G.mode !== 'run') { if (crowdLabel) crowdLabel.show = false; return; }
  if (!crowdLabel || !labels.has(crowdLabel)) crowdLabel = new Label('crowd');
  const S = G.swarm; crowdLabel.show = S.count > 0 && phase !== 'win' && phase !== 'menu';
  crowdLabel.set(fmt(S.count)); crowdLabel.pos.set(S.cx, 1.6 + Math.min(1.2, S.R * .25), S.z);
}

// ======================================================================
//  FLOW
// ======================================================================
function applyWorld(n) {
  const w = worldOf(n);
  skyU.top.value.set(w.sky[0]); skyU.mid.value.set(w.sky[1]); skyU.bot.value.set(w.sky[2]);
  scene.fog.color.set(w.sky[1]); ground.material.color.set(w.ground);
  crystalMats.forEach(m => m.dispose());
  crystalMats = w.crystals.map(c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .6, roughness: .2, transparent: true, opacity: .9 }));
}
function startLevel(n, toMenu) {
  G = { n }; // so builders can read the level number before the level exists
  applyWorld(n);
  clearLevel();
  crowdLabel = null;
  const m = levelMode(n);
  if (m === 'siege') buildSiege(n); else buildRun(n);
  phase = toMenu ? 'menu' : 'ready';
  updateCamera(0, true);
  show(ui.menu, !!toMenu); show(ui.hud, !toMenu); show(ui.end, false);
  show($('siegeBar'), G.mode === 'siege'); show($('progress'), true); $('powers').innerHTML = ''; $('powers')._h = '';
  $('lvlPill').innerHTML = `<small>${worldOf(n).name.toUpperCase()}</small>` + (m === 'boss' ? 'BOSS ' : '') + 'LEVEL ' + n;
  if (!toMenu) setHint(G.mode === 'siege' ? 'HOLD to drop aliens · DRAG to aim' : n <= 2 ? 'DRAG to steer · your swarm shoots automatically!' : 'DRAG to start');
  refreshMenu();
  Music.setWorld(n); Music.play(toMenu ? 'menu' : m === 'boss' ? 'boss' : m === 'siege' ? 'siege' : 'run');
  show($('newEnemy'), false);
  if (!toMenu) { // boss card every boss level; tip card the first time an enemy type shows up
    const card = (head, e) => { $('neHead').textContent = head; $('neIco').textContent = e.ico; $('neName').textContent = e.name; $('neTip').textContent = e.tip; show($('newEnemy'), true); };
    const k = [...G.enemyTypes].find(k => !save.seen.includes(k));
    if (G.mode === 'run' && G.cit.type) card(save.seen.includes('boss:' + G.cit.type) ? 'BOSS FIGHT' : 'NEW BOSS', BOSSES[G.cit.type]), save.seen.includes('boss:' + G.cit.type) || (save.seen.push('boss:' + G.cit.type), persist());
    else if (k) { save.seen.push(k); persist(); card('NEW ENEMY', ENEMIES[k]); }
  }
}
function beginPlay() {
  if (phase !== 'ready') return;
  phase = 'play'; setHint(''); show($('newEnemy'), false);
  if (G.mode === 'run' && G.n === 1) setTimeout(() => { if (phase === 'play') { setHint('Shoot RED gates to turn them green!'); setTimeout(() => setHint(''), 2600); } }, 800);
}
function win() {
  if (phase === 'win') return;
  phase = 'win'; Music.fadeOut(); SFX.win(); setHint('');
  const n = G.n, boss = levelMode(n) === 'boss';
  let coins = G.mode === 'run' ? 20 + n * 6 + Math.floor(Math.min(G.endCount, 2000) * .4) : 30 + n * 8 + G.shield * 10 + Math.floor(G.endCount * .2);
  if (boss) coins *= 2;
  coins = Math.round(coins * (1 + save.up.coin * .15));
  const stars = G.mode === 'run' ? (G.endCount >= G.cit.max * .5 ? 3 : G.endCount >= G.cit.max * .2 ? 2 : 1) : (G.shield >= 5 ? 3 : G.shield >= 3 ? 2 : 1);
  save.stars[n] = Math.max(save.stars[n] || 0, stars);
  save.coins += coins; save.level = Math.max(save.level, n + 1); save.best = Math.max(save.best, n); persist();
  const worldDone = n % 10 === 0 && n <= MAX_LEVEL;
  setTimeout(() => {
    $('endTitle').textContent = worldDone ? worldOf(n).name.toUpperCase() + ' CONQUERED!' : boss ? 'BOSS DEFEATED!' : 'PLANET CONQUERED!';
    $('endStars').innerHTML = [1, 2, 3].map(i => `<span class="${i <= stars ? 'on' : ''}">★</span>`).join('');
    $('endStars').classList.remove('hidden');
    $('endStats').innerHTML = (worldDone && n < MAX_LEVEL ? `New world unlocked: <b>${worldOf(n + 1).name}</b><br>` : '') + (n === MAX_LEVEL ? '<b>ALL ' + WORLDS.length + ' WORLDS CONQUERED!</b><br>Endless mode unlocked.<br>' : '') + (G.mode === 'run' ? `Aliens left: <b>${fmt(G.endCount)}</b>` : `Shield left: <b>${'♥'.repeat(G.shield)}</b>`);
    $('endCoins').querySelector('b').textContent = '+' + fmt(coins);
    $('endBtn').textContent = 'NEXT LEVEL';
    $('endBtn').onclick = () => { SFX.click(); startLevel(n + 1); };
    show(ui.end, true); refreshCoins(); SFX.coin();
  }, 1400);
}
const TIPS = ['Shoot red gates: every hit adds +1. Enough hits turn ÷ into ×!', 'Crack crystal pods from a distance for power-ups. Running into them costs aliens.', 'Upgrade Blaster Power so every shot counts for more.', 'Purple "?" gates are a gamble, but usually a good one.', 'Boss citadels drop plasma bombs: watch for the pink circles and dodge!', 'In Saucer Siege, aim your drop so aliens pass through the moving gates.', 'Bigger Swarm upgrades give you more aliens at the start of every level.'];
function lose(why) {
  if (phase === 'lose' || phase === 'win') return;
  phase = 'lose'; Music.fadeOut(); SFX.lose(); buzz('HEAVY'); setHint('');
  const tip = TIPS[(Math.random() * TIPS.length) | 0];
  const consolation = 5 + G.n * 2;
  save.coins += consolation; persist();
  setTimeout(() => {
    $('endTitle').textContent = 'SWARM DEFEATED'; $('endStars').classList.add('hidden');
    $('endStats').innerHTML = `${why}<br><span class="tip">TIP: ${tip}</span>`;
    $('endCoins').querySelector('b').textContent = '+' + consolation;
    $('endBtn').textContent = 'TRY AGAIN'; G.loseWhy = null;
    $('endBtn').onclick = () => { SFX.click(); startLevel(G.n); };
    show(ui.end, true); refreshCoins();
  }, 900);
}

// ---------------------------------------------------------------- input
canvas.addEventListener('pointerdown', e => {
  ac(); input.down = true; input.lastX = e.clientX;
  try { canvas.setPointerCapture(e.pointerId); } catch (_) { }
  if (phase === 'ready' && !paused) beginPlay();
});
canvas.addEventListener('pointermove', e => {
  if (!input.down || paused || !G) return;
  const dx = e.clientX - input.lastX; input.lastX = e.clientX;
  const sens = 2.4 * 12 / Math.min(innerWidth, 700);
  if (G.mode === 'run') G.swarm.tcx = clamp(G.swarm.tcx + dx * sens * .5, -RW + .8, RW - .8);
  else G.tsx = clamp(G.tsx + dx * sens * .65, -7, 7);
});
const up = () => { input.down = false; };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
window.addEventListener('keydown', e => { // desktop testing
  if (!G) return;
  if (e.key === 'ArrowLeft' || e.key === 'a') { if (G.mode === 'run') G.swarm.tcx = clamp(G.swarm.tcx - 1, -RW + .8, RW - .8); else G.tsx = clamp(G.tsx - 1, -7, 7); }
  if (e.key === 'ArrowRight' || e.key === 'd') { if (G.mode === 'run') G.swarm.tcx = clamp(G.swarm.tcx + 1, -RW + .8, RW - .8); else G.tsx = clamp(G.tsx + 1, -7, 7); }
  if (e.key === ' ') { input.down = true; if (phase === 'ready') beginPlay(); }
});
window.addEventListener('keyup', e => { if (e.key === ' ') input.down = false; });

$('playBtn').onclick = () => { ac(); SFX.click(); startLevel(save.level); };
$('mapBtn').onclick = () => { ac(); SFX.click(); renderMap(); show($('mapPanel'), true); const c = document.querySelector('.node.cur'); if (c) c.scrollIntoView({ block: 'center' }); };
function renderMap() {
  const list = $('mapList'); list.innerHTML = '';
  const total = Object.values(save.stars).reduce((a, b) => a + b, 0);
  $('mapStars').textContent = `★ ${total} / ${MAX_LEVEL * 3}`;
  WORLDS.forEach((w, wi) => {
    const first = wi * 10 + 1, locked = first > save.level;
    const sec = document.createElement('div'); sec.className = 'world' + (locked ? ' locked' : '');
    sec.style.setProperty('--w1', w.sky[2]); sec.style.setProperty('--w2', w.sky[1]);
    sec.innerHTML = `<div class="wname"><small>WORLD ${wi + 1}</small>${w.name}</div>`;
    const grid = document.createElement('div'); grid.className = 'nodes';
    for (let n = first; n < first + 10; n++) {
      const b = document.createElement('button'), st = save.stars[n] || 0, m = levelMode(n);
      b.className = 'node' + (n > save.level ? ' lock' : '') + (n === save.level ? ' cur' : '') + (m === 'boss' ? ' boss' : m === 'siege' ? ' siege' : '');
      b.innerHTML = n > save.level ? '🔒' : `${n}<i>${'★'.repeat(st)}${'☆'.repeat(st ? 3 - st : 0)}</i>`;
      if (n <= save.level) b.onclick = () => { SFX.click(); show($('mapPanel'), false); startLevel(n); };
      grid.append(b);
    }
    sec.append(grid); list.append(sec);
  });
  if (save.level > MAX_LEVEL) {
    const b = document.createElement('button'); b.className = 'bigbtn'; b.innerHTML = `ENDLESS <small>LEVEL ${save.level}</small>`;
    b.onclick = () => { show($('mapPanel'), false); startLevel(save.level); }; list.append(b);
  }
}
$('upBtn').onclick = () => { SFX.click(); renderUpgrades(); refreshCoins(); show(ui.up, true); };
$('skinBtn').onclick = () => { SFX.click(); renderSkins(); refreshCoins(); show(ui.skin, true); };
$('sndBtn').onclick = () => { save.sound = !save.sound; persist(); refreshMenu(); SFX.click(); };
$('musBtn').onclick = () => { ac(); save.music = !save.music; persist(); refreshMenu(); Music.play(Music.want); };
document.querySelectorAll('.panel .close').forEach(b => b.onclick = () => { SFX.click(); show(b.closest('.panel'), false); });
$('pauseBtn').onclick = () => { if (phase === 'win' || phase === 'lose') return; paused = true; show(ui.pause, true); Music.stop(); };
$('resumeBtn').onclick = () => { paused = false; show(ui.pause, false); Music.play(Music.want); };
$('quitBtn').onclick = () => { paused = false; show(ui.pause, false); startLevel(save.level, true); };
$('endMenu').onclick = () => { SFX.click(); startLevel(save.level, true); };
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { Music.stop(); if (phase === 'play' || phase === 'battle' || phase === 'assault') { paused = true; show(ui.pause, true); } }
  else if (!paused && phase !== 'win' && phase !== 'lose') Music.play(Music.want);
});
try {
  const App = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (App) App.addListener('backButton', () => {
    if (!$('mapPanel').classList.contains('hidden')) show($('mapPanel'), false);
    else if (!ui.up.classList.contains('hidden')) show(ui.up, false);
    else if (!ui.skin.classList.contains('hidden')) show(ui.skin, false);
    else if (phase === 'menu') App.exitApp();
    else if (paused) { paused = false; show(ui.pause, false); startLevel(save.level, true); }
    else if (phase === 'win' || phase === 'lose') startLevel(save.level, true);
    else { paused = true; show(ui.pause, true); Music.stop(); }
  });
} catch (e) { }

// ---------------------------------------------------------------- loop
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = w / h > 1 ? 50 : 58; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize); resize();

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(.05, (now - last) / 1000); last = now;
  if (paused) dt = 0;
  time += dt;
  if (G && dt > 0) {
    if (G.mode === 'run') { if (phase !== 'lose') updateRun(dt); else { G.bolts.length = 0; updateSwarmUnits(dt); } }
    else updateSiege(dt);
    if (G.mode === 'run' && (phase === 'menu' || phase === 'ready')) { syncUnits(); }
  }
  updateParts(dt);
  drawUnits();
  updateCamera(dt);
  updateCrowdLabel();
  updateLabels();
  updateHud();
  renderer.render(scene, camera);
}
startLevel(save.level, true);
requestAnimationFrame(frame);
window.__xeno = { get G() { return G; }, get phase() { return phase; }, save, startLevel, givePower, cam: (p, l) => { camOverride = p ? [new THREE.Vector3(...p), new THREE.Vector3(...l)] : null; } }; // for testing
