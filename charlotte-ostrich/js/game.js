/* Charlotte the Ostrich: hop across the clouds to the Macaroni Penguin. */
(function () {
'use strict';
const T = THREE, CM = window.CM, HZ = CM.HAZARDS;
const TILE = 2, XMAX = 10, W = 30, SAVE_KEY = 'charlotte-ostrich-v1';
const Q = new URLSearchParams(location.search);
const TEST = Q.has('test');

/* ================================================================ data */
const LEVELS = [
  { name: 'Cotton Candy Clouds', theme: 'dawn', rows: 26, speed: 1.0, lanes: { flight: 1 }, haz: ['sparrow', 'pigeon', 'seagull', 'paperPlane'], chunk: [1, 2] },
  { name: 'Breezy Heights', theme: 'day', rows: 32, speed: 1.05, lanes: { flight: 3, drift: 2 }, haz: ['seagull', 'crow', 'goose', 'paperPlane', 'propPlane'], chunk: [1, 3] },
  { name: 'Balloon Bay', theme: 'day2', rows: 36, speed: 1.1, lanes: { flight: 3, drift: 2 }, haz: ['weatherBalloon', 'hotAir', 'eagle', 'propPlane', 'seagull'], chunk: [2, 3] },
  { name: 'Flamingo Falls', theme: 'tropic', rows: 40, speed: 1.14, lanes: { flight: 3, drift: 2, poof: 1 }, haz: ['flamingo', 'pelican', 'kite', 'butterfly', 'paperPlane'], chunk: [2, 3] },
  { name: 'Jet Stream Junction', theme: 'afternoon', rows: 44, speed: 1.19, lanes: { flight: 3, drift: 2, wind: 2 }, haz: ['jet', 'helicopter', 'drone', 'goose', 'hangGlider'], chunk: [2, 3] },
  { name: 'Hummingbird Haven', theme: 'garden', rows: 48, speed: 1.24, lanes: { flight: 3, drift: 2, wind: 1, poof: 1 }, haz: ['hummingbird', 'parrot', 'beeSwarm', 'butterfly', 'drone'], chunk: [2, 3] },
  { name: 'Thunderhead Heights', theme: 'storm', rows: 52, speed: 1.29, lanes: { flight: 3, drift: 2, wind: 1, storm: 2 }, haz: ['blimp', 'helicopter', 'eagle', 'crow', 'jet', 'parachutist'], chunk: [2, 4] },
  { name: 'Lantern Sunset', theme: 'sunset', rows: 55, speed: 1.34, lanes: { flight: 3, drift: 2, poof: 1, wind: 1 }, haz: ['lantern', 'bat', 'owl', 'hotAir', 'parachutist', 'kite'], chunk: [2, 4] },
  { name: 'Starlight Stratosphere', theme: 'night', rows: 58, speed: 1.39, lanes: { flight: 3, drift: 2, wind: 1, storm: 1 }, haz: ['ufo', 'owl', 'bat', 'satellite', 'drone'], chunk: [2, 4] },
  { name: 'Sky Show Spectacular', theme: 'airshow', rows: 62, speed: 1.44, lanes: { flight: 4, drift: 2, wind: 1, poof: 1 }, haz: ['fighterSquad', 'biplane', 'helicopter', 'blimp', 'jet', 'parachutist'], chunk: [2, 4] },
  { name: 'Myth Mist', theme: 'cosmic', rows: 65, speed: 1.49, lanes: { flight: 3, drift: 2, wind: 1, storm: 1, poof: 1 }, haz: ['dragon', 'griffin', 'phoenix', 'ufo', 'bat'], chunk: [2, 4] },
  { name: 'Witching Winds', theme: 'witch', rows: 68, speed: 1.54, lanes: { flight: 3, drift: 2, wind: 2, poof: 1 }, haz: ['witch', 'carpet', 'pegasus', 'bat', 'owl', 'lantern'], chunk: [2, 4] },
  { name: 'Orbit Outpost', theme: 'space', rows: 72, speed: 1.59, lanes: { flight: 4, drift: 2, poof: 1, storm: 1 }, haz: ['satellite', 'shuttle', 'comet', 'ufo', 'rocket'], chunk: [2, 5] },
  { name: 'Thunderbird Peak', theme: 'thunder', rows: 76, speed: 1.64, lanes: { flight: 3, drift: 2, wind: 1, storm: 2, poof: 1 }, haz: ['thunderbird', 'dragon', 'pegasus', 'phoenix', 'griffin'], chunk: [2, 5] },
  { name: "Macaroni's Heaven", theme: 'gold', rows: 84, speed: 1.7, lanes: { flight: 4, drift: 2, wind: 1, storm: 1, poof: 1 },
    haz: ['rocket', 'jet', 'ufo', 'dragon', 'phoenix', 'goose', 'weatherBalloon', 'hotAir', 'helicopter', 'eagle', 'griffin', 'blimp', 'fighterSquad', 'witch', 'pegasus', 'comet', 'thunderbird', 'flamingo'], chunk: [2, 5] },
];
const LANE_INFO = {
  drift: 'Drifting clouds: hop on and ride them. Miss and you fall!',
  wind: 'Wind lanes: the breeze pushes you sideways. Don\'t get blown off the edge!',
  storm: 'Storm clouds: lightning strikes where the cloud glows yellow!',
  poof: 'Poof clouds: they blink, then vanish for a moment. Keep moving!',
};
// cloud: [colour, glow]; flight: runway colour; sea: the sky far below (darker so cloud gaps stand out)
const THEMES = {
  dawn: { top: 0x5f96f5, bot: 0xffb6cf, fog: 0xffcfe0, hemi: [0xffffff, 0xd89ab4, 0.55], sun: [0xfff0e0, 1.15], cloud: [0xffffff, 0xffd6e6], flight: 0x8f72e0, sea: '#c25a92' },
  day: { top: 0x2f78f0, bot: 0xa8dbff, fog: 0xbfe2ff, hemi: [0xffffff, 0x9fb8e0, 0.6], sun: [0xffffff, 1.15], cloud: [0xffffff, 0xd8ecff], flight: 0x4f8fe6, sea: '#3f7fd0' },
  day2: { top: 0x3d8ff5, bot: 0xc6ecff, fog: 0xcdeeff, hemi: [0xffffff, 0xa6d6c4, 0.6], sun: [0xfffbe8, 1.15], cloud: [0xffffff, 0xe0f4ff], flight: 0x3fb5c4, sea: '#2f8fb0' },
  tropic: { top: 0x1fb5d9, bot: 0xffd6a8, fog: 0xffe0c0, hemi: [0xffffff, 0xf0b090, 0.6], sun: [0xfff2d8, 1.15], cloud: [0xffffff, 0xffe6d0], flight: 0x2fbf9f, sea: '#1f9fb0' },
  afternoon: { top: 0x3a6fd8, bot: 0xffcf8a, fog: 0xffdcaa, hemi: [0xffffff, 0xd8a070, 0.6], sun: [0xffe2b0, 1.15], cloud: [0xfffaf2, 0xffe0bc], flight: 0xe58a4a, sea: '#c8743c' },
  garden: { top: 0x46a8f0, bot: 0xd8ffc8, fog: 0xd8f5d0, hemi: [0xffffff, 0xa0d090, 0.6], sun: [0xfffbe0, 1.15], cloud: [0xffffff, 0xe6ffe0], flight: 0x5fbf4f, sea: '#4f9f5a' },
  storm: { top: 0x2a3145, bot: 0x7a8398, fog: 0x7e8798, hemi: [0xd8dde8, 0x50566a, 0.7], sun: [0xc8d0e0, 0.85], cloud: [0xe6e9ef, 0x8a93a6], flight: 0x56607a, sea: '#3a4258' },
  sunset: { top: 0x3a2a78, bot: 0xff8a5c, fog: 0xff9e78, hemi: [0xffe0d0, 0x704070, 0.6], sun: [0xffc090, 1.05], cloud: [0xfff0e8, 0xffb090], flight: 0xc84a6a, sea: '#7a3060' },
  night: { top: 0x070b2a, bot: 0x2c3a78, fog: 0x1f2a5c, hemi: [0xaab8ff, 0x3a3060, 0.75], sun: [0xc8d4ff, 0.8], cloud: [0xe0e6ff, 0x5a64a8], flight: 0x4a54a8, sea: '#141c48', stars: true },
  airshow: { top: 0x1f6ff0, bot: 0xb8e2ff, fog: 0xc6e8ff, hemi: [0xffffff, 0x9fb8e0, 0.6], sun: [0xffffff, 1.15], cloud: [0xffffff, 0xd8ecff], flight: 0xe8505a, sea: '#2a62b8' },
  cosmic: { top: 0x1c0a3a, bot: 0x8a3fa8, fog: 0x5a2a7a, hemi: [0xffd0ff, 0x402060, 0.8], sun: [0xffd8f8, 0.85], cloud: [0xf8eaff, 0xa060c8], flight: 0x8a4ac0, sea: '#3a1660', stars: true },
  witch: { top: 0x12082a, bot: 0x3f6a4a, fog: 0x2a3a3a, hemi: [0xd8ffd0, 0x302040, 0.8], sun: [0xd8ffd8, 0.85], cloud: [0xeaf6ea, 0x60a070], flight: 0x6a3a9a, sea: '#1a2a24', stars: true },
  space: { top: 0x000000, bot: 0x101a40, fog: 0x0a1030, hemi: [0xd0e0ff, 0x202040, 0.8], sun: [0xffffff, 1.0], cloud: [0xe8eeff, 0x6070c0], flight: 0x3a4a8a, sea: '#1a3a8a', stars: true },
  thunder: { top: 0x1a1030, bot: 0x5a4a8a, fog: 0x4a3f70, hemi: [0xe0d8ff, 0x302050, 0.75], sun: [0xd8d0ff, 0.9], cloud: [0xeee8ff, 0x8070c0], flight: 0x2c4bd1, sea: '#241a48', stars: true },
  gold: { top: 0xff9f2f, bot: 0xffe9a8, fog: 0xffe6a8, hemi: [0xffffff, 0xd8a860, 0.65], sun: [0xfff2d0, 1.15], cloud: [0xfffaf0, 0xffe6a8], flight: 0xe8a32a, sea: '#d08a2a' },
};
const ITEMS = [
  { id: 'life', icon: '🥚', name: 'Extra Egg', desc: '+1 life. An egg-stra chance!', price: 25, max: 9 },
  { id: 'shield', icon: '🛡️', name: 'Bubble Shield', desc: 'Blocks one crash with a bird, plane or lightning bolt.', price: 12, max: 3 },
  { id: 'boots', icon: '☁️', name: 'Cloud Boots', desc: 'If you fall, a magic cloud catches you.', price: 15, max: 3 },
  { id: 'slowmo', icon: '⏳', name: 'Slow-Mo Sand', desc: 'Press 1: the whole sky slows down for 6 seconds.', price: 12, max: 5 },
  { id: 'superhop', icon: '🚀', name: 'Rocket Hop', desc: 'Press 2: a giant leap 3 clouds forward, over anything.', price: 10, max: 5 },
  { id: 'magnet', icon: '🧲', name: 'Feather Magnet', desc: 'Next level: pulls in feathers from far away.', price: 10, max: 1 },
  { id: 'double', icon: '✨', name: 'Double Feathers', desc: 'Next level: every feather counts twice.', price: 18, max: 1 },
];
const DODO = {
  greet: [
    'Welcome, welcome! The Dodo Dollar Store, where every feather is a dollar and every dollar is a feather!',
    'Ah, Charlotte! Back again! They say dodos are extinct. Pfft. I\'m just very good at hiding.',
    'Step right up! Finest powerups this side of the stratosphere. Prices in feathers, of course.',
    'Flamingos, eh? Show-offs. Standing on one leg, as if that\'s hard. I do it all the time. Watch. ...Okay, it\'s hard.',
    'Charlotte! You look windswept. Splendid. Windswept customers buy more shields.',
    'Hummingbirds! Tiny, fast, and VERY rude. They never buy anything.',
    'Back from the storm! Your feathers are standing straight up. Very fashionable.',
    'Ah, sunset. The best time to shop. Also the best time for a nap. Mostly shopping, though.',
    'Hello again, long-legs! The Macaroni Penguin is getting closer. Can you feel the fishy glow?',
    'An air show next! Loud planes, loud crowds. Dodo prefers a quiet shop. Like this one. With you in it. Buying things.',
    'Ooh, a returning customer! Dodo\'s favorite kind. Well, after the kind with lots of feathers.',
    'Witches and flying carpets! I sold a carpet a shield once. It still owes me three feathers.',
    'Space?! Charlotte, you are higher than any ostrich in history. Need a helmet? I don\'t sell helmets. Buy a shield.',
    'Last stop before the Macaroni Penguin! Even a mythical dodo gets goosebumps up this high. Good luck, friend.',
  ],
  buy: ['Excellent choice!', 'Pleasure doing business!', 'Ka-ching! Er... ka-FEATHER!', 'A classic! Use it wisely.', 'Sold, to the ostrich in the bandana!'],
  poor: ['Hmm, you\'re a few feathers short, my friend.', 'No feathers, no deal! A dodo\'s gotta eat.', 'Collect more feathers out there and come back!'],
  max: ['You can\'t carry any more of those!', 'Whoa there, your pockets are full!'],
};

/* ================================================================ save */
const store = {
  load() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch (e) { return {}; } },
  save(o) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(o)); } catch (e) {} },
};
let saved = store.load();

/* ================================================================ audio */
const Snd = (() => {
  let ctx = null, master = null, musicGain = null, muted = !!saved.muted, musicTimer = null, step = 0, nextT = 0;
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
      musicGain = ctx.createGain(); musicGain.gain.value = 0.16; musicGain.connect(master);
    } catch (e) { ctx = null; }
  }
  function tone(f, d, type, vol, slide, when, dest) {
    if (!ctx) return;
    const t = when || ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d);
    g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + d + 0.02);
  }
  function noise(d, vol, hp) {
    if (!ctx) return;
    const b = ctx.createBuffer(1, ctx.sampleRate * d, ctx.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length);
    const s = ctx.createBufferSource(); s.buffer = b; const g = ctx.createGain(); g.gain.value = vol || 0.3;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 400;
    s.connect(f); f.connect(g); g.connect(master); s.start();
  }
  // a bouncy little tune (C major pentatonic)
  const MEL = [72, 0, 76, 79, 81, 0, 79, 76, 74, 0, 76, 72, 69, 0, 72, 0, 72, 0, 76, 79, 84, 0, 81, 79, 76, 79, 81, 79, 76, 74, 72, 0];
  const BAS = [48, 55, 52, 55, 45, 52, 48, 52, 41, 48, 45, 48, 43, 50, 47, 50];
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  function sched() {
    if (!ctx) return;
    const beat = 60 / 132 / 2;
    while (nextT < ctx.currentTime + 0.25) {
      const m = MEL[step % MEL.length]; if (m) tone(hz(m), beat * 0.9, 'triangle', 0.5, 0, nextT, musicGain);
      if (step % 2 === 0) tone(hz(BAS[(step / 2) % BAS.length]), beat * 1.6, 'sine', 0.7, 0, nextT, musicGain);
      nextT += beat; step++;
    }
  }
  return {
    init,
    get muted() { return muted; },
    toggle() { muted = !muted; saved.muted = muted; store.save(saved); if (master) master.gain.value = muted ? 0 : 0.5; return muted; },
    music(on) {
      if (!ctx) return;
      if (on && !musicTimer) { nextT = ctx.currentTime + 0.1; musicTimer = setInterval(sched, 90); }
      if (!on && musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    },
    hop() { tone(420, 0.09, 'square', 0.08, 700); },
    feather() { tone(1046, 0.08, 'triangle', 0.18); tone(1568, 0.14, 'triangle', 0.15, 0, ctx && ctx.currentTime + 0.06); },
    gold() { [1046, 1318, 1568, 2093].forEach((f, i) => tone(f, 0.12, 'triangle', 0.15, 0, ctx && ctx.currentTime + i * 0.05)); },
    hit() { noise(0.35, 0.4, 300); tone(300, 0.4, 'sawtooth', 0.15, 80); },
    fall() { tone(800, 1.0, 'triangle', 0.2, 120); },
    zap() { noise(0.5, 0.5, 1200); tone(1200, 0.3, 'sawtooth', 0.1, 200); },
    thunder() { noise(0.6, 0.25, 100); },
    pop() { tone(600, 0.15, 'sine', 0.3, 1500); noise(0.1, 0.2, 2000); },
    bump() { tone(160, 0.08, 'square', 0.08, 120); },
    buy() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.1, 'square', 0.08, 0, ctx && ctx.currentTime + i * 0.06)); },
    nope() { tone(220, 0.15, 'square', 0.1, 180); tone(180, 0.2, 'square', 0.1, 140, ctx && ctx.currentTime + 0.12); },
    win() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.16, 'triangle', 0.2, 0, ctx && ctx.currentTime + i * 0.1)); },
    power() { tone(300, 0.5, 'sine', 0.2, 1200); },
    rocket() { noise(0.6, 0.2, 600); tone(200, 0.6, 'sawtooth', 0.1, 900); },
  };
})();

/* ================================================================ three setup */
const app = document.getElementById('game');
const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputEncoding = T.sRGBEncoding;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
app.appendChild(renderer.domElement);
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 500);

const hemi = new T.HemisphereLight(0xffffff, 0xffc0d0, 0.8); scene.add(hemi);
const sun = new T.DirectionalLight(0xffffff, 1.0);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 70 });
sun.shadow.bias = -0.0008;
scene.add(sun); scene.add(sun.target);

// sky dome
const skyMat = new T.ShaderMaterial({
  uniforms: { top: { value: new T.Color() }, bot: { value: new T.Color() } },
  vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying float h; void main(){ float k = smoothstep(-0.25, 0.6, h); gl_FragColor = vec4(mix(bot, top, k), 1.0); }',
  side: T.BackSide, depthWrite: false, fog: false,
});
const sky = new T.Mesh(new T.SphereGeometry(300, 32, 16), skyMat); sky.renderOrder = -1; scene.add(sky);
// stars
const starGeo = new T.BufferGeometry(); {
  const a = []; for (let i = 0; i < 900; i++) { const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = 280; const y = Math.abs(u); const s = Math.sqrt(1 - y * y); a.push(Math.cos(th) * s * r, y * r - 20, Math.sin(th) * s * r); }
  starGeo.setAttribute('position', new T.Float32BufferAttribute(a, 3));
}
const stars = new T.Points(starGeo, new T.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.9 }));
scene.add(stars);
// sea of clouds far below
function seaTexture(col) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = col; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) {
    const px = Math.random() * 256, py = Math.random() * 256, r = 10 + Math.random() * 30;
    for (let dx = -256; dx <= 256; dx += 256) for (let dy = -256; dy <= 256; dy += 256) {
      const gr = x.createRadialGradient(px + dx, py + dy, 0, px + dx, py + dy, r);
      gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gr; x.beginPath(); x.arc(px + dx, py + dy, r, 0, 7); x.fill();
    }
  }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(10, 10); t.encoding = T.sRGBEncoding; return t;
}
const sea = new T.Mesh(new T.PlaneGeometry(800, 800), new T.MeshBasicMaterial({ color: 0xffffff }));
sea.rotation.x = -Math.PI / 2; sea.position.y = -34; scene.add(sea);
// wind arrows texture
const windTex = (() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#c4ecff'; x.fillRect(0, 0, 128, 64);
  x.strokeStyle = '#1f8fe0'; x.lineWidth = 9; x.lineCap = 'round'; x.lineJoin = 'round';
  [24, 84].forEach(px => { x.beginPath(); x.moveTo(px, 14); x.moveTo(px, 14); x.lineTo(px + 18, 32); x.lineTo(px, 50); x.stroke(); });
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(15, 1); t.encoding = T.sRGBEncoding; return t;
})();

const runwayTex = (() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 128, 64);
  x.fillStyle = '#c9cde0'; x.fillRect(0, 0, 128, 7); x.fillRect(0, 57, 128, 7);
  x.fillStyle = '#ffffff'; x.globalAlpha = 0.85; x.fillRect(10, 27, 50, 10); x.fillRect(74, 27, 50, 10); x.globalAlpha = 1;
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(15, 1); t.encoding = T.sRGBEncoding; return t;
})()

/* ================================================================ state */
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const rowZ = r => -r * TILE;
const diff = idx => idx / (LEVELS.length - 1) * 7; // 0..7 difficulty used for gaps and lengths
const snapX = x => Math.max(-XMAX, Math.min(XMAX, Math.round(x / TILE) * TILE));

let state = 'title';         // title | play | clear | store | ending | over
let paused = false;
let world = null;            // THREE.Group with the level
let rows = [];               // lane descriptions
let goalRow = 0;
let feathersAll = [];
let levelIdx = 0, levelTime = 0, time = 0, hazScale = 1, slowT = 0, shake = 0;
let run = null;
let booth = null, dodoNpc = null, penguin = null, bootCloud = null;
const P = { x: 0, z: 0, y: 0, row: 0, maxRow: 0, hop: null, queued: null, riding: null, ox: 0, dead: null, invuln: 0, face: 0, checkpoint: { row: 0, x: 0 }, flying: false };
const charlotte = CM.outline(CM.charlotte(), 0.035); scene.add(charlotte);
const shieldBubble = new T.Mesh(new T.SphereGeometry(1.5, 24, 16), new T.MeshBasicMaterial({ color: 0x9fe3ff, transparent: true, opacity: 0.22, depthWrite: false }));
shieldBubble.position.y = 1.5; charlotte.add(shieldBubble);
const mats = { cloud: null, flight: null, storm: null, wind: null, goal: null, poof: null };

function newRun() {
  return { level: 0, lives: 3, feathers: TEST ? 500 : 0, score: 0, shield: 0, boots: 0, slowmo: 0, superhop: 0, magnet: 0, double: 0, visits: 0 };
}

/* ================================================================ level build */
function disposeWorld() {
  if (!world) return;
  scene.remove(world);
  world.traverse(o => { if (o.geometry && o.userData.own) o.geometry.dispose(); });
  world = null;
}
function makeMats(th) {
  const cloudEm = new T.Color(th.cloud[1]);
  mats.cloud = new T.MeshToonMaterial({ color: th.cloud[0], emissive: cloudEm, emissiveIntensity: 0.1, gradientMap: CM.mat(0xffffff).gradientMap });
  mats.flight = new T.MeshToonMaterial({ color: th.flight, map: runwayTex, emissive: th.flight, emissiveIntensity: 0.1, gradientMap: mats.cloud.gradientMap });
  mats.storm = new T.MeshToonMaterial({ color: 0x5c6274, emissive: 0x2a2f3c, emissiveIntensity: 0.3, gradientMap: mats.cloud.gradientMap });
  mats.wind = new T.MeshToonMaterial({ color: 0xffffff, map: windTex, emissive: 0x335566, emissiveIntensity: 0.15, gradientMap: mats.cloud.gradientMap });
  mats.poof = new T.MeshToonMaterial({ color: 0xffd6f4, emissive: 0xff8fd0, emissiveIntensity: 0.15, gradientMap: mats.cloud.gradientMap });
  mats.goal = new T.MeshToonMaterial({ color: 0xfff3c4, emissive: 0xffd76a, emissiveIntensity: 0.3, gradientMap: mats.cloud.gradientMap });
}
function applyTheme(th) {
  skyMat.uniforms.top.value.set(th.top); skyMat.uniforms.bot.value.set(th.bot);
  scene.fog = new T.Fog(th.fog, 70, 170);
  hemi.color.set(th.hemi[0]); hemi.groundColor.set(th.hemi[1]); hemi.intensity = th.hemi[2];
  sun.color.set(th.sun[0]); sun.intensity = th.sun[1];
  stars.visible = !!th.stars;
  if (sea.material.map) sea.material.map.dispose();
  sea.material.map = seaTexture(th.sea); sea.material.needsUpdate = true;
  sea.material.color.set(0xffffff);
}

function buildLevel(idx) {
  disposeWorld();
  levelIdx = idx;
  const L = LEVELS[idx], th = THEMES[L.theme], D = diff(idx);
  applyTheme(th); makeMats(th);
  world = new T.Group(); scene.add(world);
  rows = []; feathersAll = [];
  const puffMats = [];   // static cloud puffs (instanced)
  const posts = [];

  const add = (type, opt) => { const r = { i: rows.length, type, z: rowZ(rows.length), haz: [], puffs: [], blocked: new Set(), opt: opt || {} }; rows.push(r); return r; };
  for (let i = 0; i < 3; i++) add('safe', { clear: true, noFeather: i === 0 });
  let lastDir = 1, prevType = 'safe';
  while (rows.length < L.rows) {
    const types = Object.keys(L.lanes); const tot = types.reduce((s, k) => s + L.lanes[k], 0);
    let roll = Math.random() * tot, type = types[0];
    for (const k of types) { roll -= L.lanes[k]; if (roll <= 0) { type = k; break; } }
    if (type === prevType && type !== 'flight' && Math.random() < 0.6) type = 'flight';
    let n = type === 'flight' ? rint(L.chunk[0], L.chunk[1]) : type === 'drift' ? rint(1, D >= 3 ? 3 : 2) : rint(1, 2);
    for (let k = 0; k < n && rows.length < L.rows; k++) { lastDir = -lastDir; add(type, { dir: lastDir }); }
    prevType = type;
    if (!(D >= 4 && Math.random() < 0.25)) add('safe');
  }
  goalRow = rows.length;
  for (let i = 0; i < 6; i++) add('goal');

  rows.forEach(r => {
    const prog = Math.min(1, r.i / L.rows);
    if (r.type === 'drift') return buildDrift(r, L, D, prog);
    if (r.type === 'poof') { posts.push(r.z); return buildPoof(r, L); }
    // solid floor
    const m = r.type === 'flight' ? mats.flight : r.type === 'storm' ? mats.storm : r.type === 'wind' ? mats.wind : r.type === 'goal' ? mats.goal : mats.cloud;
    const floor = new T.Mesh(new T.BoxGeometry(30, 0.6, 1.98), m);
    floor.userData.own = true; floor.position.set(0, -0.3, r.z); floor.receiveShadow = true; world.add(floor);
    for (let x = -15; x <= 15; x += rnd(0.9, 1.4)) {
      puffMats.push([x, -0.2, r.z + 0.92, rnd(0.45, 0.62)]);
      if (r.type !== 'goal') puffMats.push([x + 0.5, -0.22, r.z - 0.92, rnd(0.4, 0.55)]);
    }
    if (r.type !== 'goal') posts.push(r.z);
    if (r.type === 'safe') buildSafe(r, D);
    else if (r.type === 'flight') buildFlight(r, L, D, prog);
    else if (r.type === 'wind') { r.wind = r.opt.dir * rnd(2.0, 3.2) * L.speed; if (r.opt.dir < 0) floor.rotation.y = Math.PI; maybeFeather(r, 0.3); }
    else if (r.type === 'storm') buildStorm(r, L);
  });
  // decorative distant clouds at the sides
  for (let z = 10; z > rowZ(rows.length) - 30; z -= rnd(5, 10)) {
    const side = Math.random() < 0.5 ? -1 : 1, cx = side * rnd(22, 45), cy = rnd(-9, 1), n = rint(3, 6), r0 = rnd(1.5, 3.2);
    for (let k = 0; k < n; k++) puffMats.push([cx + rnd(-r0 * 1.5, r0 * 1.5), cy + rnd(-0.5, r0 * 0.6), z + rnd(-r0, r0), r0 * rnd(0.6, 1.1)]);
  }
  const inst = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), mats.cloud, puffMats.length);
  inst.userData.own = true;
  const mm = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3();
  puffMats.forEach((p, i) => { v.set(p[0], p[1], p[2]); s.set(p[3] * 1.15, p[3] * 0.75, p[3]); mm.compose(v, q, s); inst.setMatrixAt(i, mm); });
  inst.receiveShadow = true; world.add(inst);
  // rainbow edge posts mark the playable area
  const postProto = CM.rainbowPost();
  posts.forEach((z, i) => { if (i % 2) return; [-11.2, 11.2].forEach(x => { const p = postProto.clone(); p.position.set(x, 0, z); world.add(p); }); });

  // goal: Dodo store or the Macaroni Penguin
  const gz = rowZ(goalRow + 3);
  booth = dodoNpc = penguin = null;
  if (idx < LEVELS.length - 1) {
    booth = CM.storeBooth(); booth.position.set(0, 0, gz); booth.rotation.y = 0; world.add(booth);
    dodoNpc = CM.outline(CM.dodo()); dodoNpc.position.set(0, 0, gz - 0.9); dodoNpc.rotation.y = Math.PI; world.add(dodoNpc);
  } else {
    const th2 = CM.throne(); th2.position.set(0, 0, gz - 1); world.add(th2);
    penguin = CM.outline(CM.macaroniPenguin(), 0.04); penguin.position.set(0, 1.4, gz - 1); penguin.rotation.y = Math.PI; penguin.scale.setScalar(1.25); world.add(penguin);
    const beam = new T.Mesh(new T.CylinderGeometry(3, 4, 60, 24, 1, true), new T.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide }));
    beam.position.set(0, 30, gz - 1); world.add(beam);
  }
  resetPlayer(0, 0);
}

function maybeFeather(r, chance, xs) {
  if (Math.random() > chance) return;
  const cols = xs || [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].filter(c => !r.blocked.has(c));
  const c = pick(cols); addFeather(r, c * TILE, Math.random() < 0.1);
}
function addFeather(r, x, gold, parent) {
  const m = CM.outline(CM.feather(gold), 0.035);
  const f = { mesh: m, row: r.i, x, gold, parent: parent || null, taken: false, ph: Math.random() * 6 };
  if (parent) { m.position.set(x, 0.9, 0); parent.mesh.add(m); } else { m.position.set(x, 0.9, r.z); world.add(m); }
  feathersAll.push(f);
}
function buildSafe(r, idx) {
  if (!r.opt.clear) {
    const nObs = Math.random() < 0.65 ? rint(1, idx >= 3 ? 3 : 2) : 0;
    for (let k = 0; k < nObs; k++) {
      const c = rint(-5, 5); if (r.blocked.has(c - 1) || r.blocked.has(c + 1)) continue;
      r.blocked.add(c);
      const o = Math.random() < 0.75 ? CM.cloudMound(mats.cloud) : CM.rainbowPost();
      o.position.set(c * TILE, 0, r.z); o.rotation.y = rnd(0, 6); world.add(o);
    }
  }
  if (!r.opt.noFeather) { maybeFeather(r, 0.85); maybeFeather(r, 0.45); }
}
function buildFlight(r, L, idx, prog) {
  const type = pick(L.haz), def = HZ[type];
  const speed = def.speed * L.speed * rnd(0.85, 1.12) * (1 + 0.28 * prog);
  const gapMin = 4.2 + speed * 0.5;
  const gap = Math.max(gapMin, gapMin * (2.0 - 0.09 * idx - 0.45 * prog) * rnd(0.9, 1.2));
  const n = Math.max(1, Math.floor(2 * W / (2 * def.hw + gap)));
  const off = rnd(0, 2 * W);
  r.dir = r.opt.dir; r.hazType = type;
  for (let i = 0; i < n; i++) {
    const m = CM.outline(def.make());
    const x = ((off + i * (2 * W / n) + rnd(-1, 1)) % (2 * W)) - W;
    m.position.set(x, def.y, r.z);
    if (r.dir < 0) m.rotation.y = Math.PI;
    m.traverse(o => { if (o.isMesh && !o.userData.isOutline) o.castShadow = true; });
    world.add(m);
    r.haz.push({ mesh: m, x, hw: def.hw, speed, def, ph: Math.random() * 6, ufo: !!(m.userData.ufo || m.userData.erratic), bob: m.userData.bob || 0 });
  }
  maybeFeather(r, 0.35);
}
function buildDrift(r, L, idx, prog) {
  r.dir = r.opt.dir;
  const lenMax = Math.max(2, 4 - Math.floor(idx / 3)), lenMin = Math.max(2, lenMax - 1);
  r.speed = rnd(1.5, 2.6) * L.speed * (1 + 0.2 * prog);
  let x = -W + rnd(0, 3);
  while (x < W - 3) {
    const len = rint(lenMin, lenMax + (idx < 2 ? 1 : 0));
    const hw = len;
    const mesh = CM.puffRaft(len, mats.cloud);
    const p = { mesh, x: x + hw, hw };
    mesh.position.set(p.x, 0, r.z); world.add(mesh);
    r.puffs.push(p);
    if (Math.random() < 0.3) addFeather(r, rnd(-hw + 0.6, hw - 0.6), Math.random() < 0.12, p);
    x += 2 * hw + rnd(2.2, 4.2 + idx * 0.25);
  }
}
// Poof clouds: one cloud per column; neighbours take turns vanishing so there is always a way across.
function buildPoof(r, L) {
  r.poof = { T: 3.6 / Math.sqrt(L.speed), t: rnd(0, 3), tiles: [] };
  for (let c = -5; c <= 5; c++) {
    const m = CM.puffRaft(1, mats.poof); m.scale.set(0.95, 1, 1.1);
    m.position.set(c * TILE, 0, r.z); world.add(m);
    r.poof.tiles.push({ c, m, ph: ((c + 5) % 2) * 0.5, solid: true });
  }
  maybeFeather(r, 0.4);
}
function poofSolid(r, x) {
  const t = r.poof.tiles.find(t => t.c === Math.round(x / TILE));
  return !!t && t.solid;
}
function updatePoof(r, dt) {
  const P0 = r.poof; P0.t += dt;
  for (const t of P0.tiles) {
    const u = ((P0.t / P0.T) + t.ph) % 1;
    t.solid = u < 0.8;
    if (u < 0.6) { t.m.visible = true; t.m.scale.set(0.95, 1, 1.1); }
    else if (u < 0.8) { t.m.visible = Math.floor(u * 60) % 2 === 0 || u < 0.66; const k = 1 - (u - 0.6) * 2; t.m.scale.set(0.95 * k, 1, 1.1 * k); }
    else { t.m.visible = false; }
    if (u < 0.05) t.m.scale.setScalar(0.4 + u * 12);
  }
}
function buildStorm(r, L) {
  r.storm = { t: rnd(0.5, 1.5), strikes: [], rate: 1 / L.speed };
  const dark = new T.Group(); world.add(dark);
  [-1, 1].forEach(side => { for (let k = 0; k < 3; k++) {
    const c = CM.S(0x4a4f5e, rnd(1.3, 1.9), rnd(0.7, 1.0), 1.1, side * (13 + k * 2.2), 3.2 + rnd(-0.4, 0.6), r.z, CM.mat(0x4a4f5e));
    c.castShadow = false; dark.add(c);
  } });
  maybeFeather(r, 0.35);
}

function resetPlayer(row, x) {
  P.row = row; P.x = x; P.z = rowZ(row); P.y = 0; P.hop = null; P.queued = null; P.riding = null; P.dead = null; P.face = 0;
  P.checkpoint = { row, x };
  charlotte.visible = true; charlotte.scale.setScalar(1); charlotte.rotation.set(0, 0, 0);
  CM.animCharlotte(charlotte, 0, -1);
}

/* ================================================================ particles */
const parts = [];
const partGeo = new T.SphereGeometry(1, 8, 6);
function burst(x, y, z, colors, n, spd, size, grav) {
  for (let i = 0; i < n; i++) {
    const m = new T.Mesh(partGeo, CM.glow(pick(colors), 0.5)); const s = size * rnd(0.6, 1.2);
    m.scale.set(s, s * (Math.random() < 0.5 ? 0.4 : 1), s);
    m.position.set(x, y, z); scene.add(m);
    parts.push({ m, v: new T.Vector3(rnd(-1, 1), rnd(0.3, 1.4), rnd(-1, 1)).multiplyScalar(spd), life: rnd(0.7, 1.3), g: grav == null ? 9 : grav, spin: rnd(-8, 8) });
  }
}
const flyers = [];   // collected feathers flying to Charlotte
function updateParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt;
    p.v.y -= p.g * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.z += p.spin * dt; p.m.rotation.x += p.spin * dt * 0.5;
    if (p.life < 0.3) p.m.scale.multiplyScalar(0.9);
    if (p.life <= 0) { scene.remove(p.m); parts.splice(i, 1); }
  }
  for (let i = flyers.length - 1; i >= 0; i--) {
    const f = flyers[i]; f.t += dt * 3;
    const tgt = new T.Vector3(P.x, 2.4, P.z);
    f.m.position.lerpVectors(f.from, tgt, Math.min(1, f.t)); f.m.position.y += Math.sin(Math.min(1, f.t) * Math.PI) * 1.2;
    f.m.scale.setScalar(Math.max(0.05, 1 - f.t * 0.7)); f.m.rotation.y += dt * 20;
    if (f.t >= 1) { scene.remove(f.m); flyers.splice(i, 1); }
  }
}

/* ================================================================ input */
const DIRS = { f: [0, 1], b: [0, -1], l: [-1, 0], r: [1, 0] };
function tryHop(d, big) {
  if (state !== 'play' || paused || P.dead) return;
  if (P.hop) { if (!big) P.queued = d; return; }
  let tr = P.row + DIRS[d][1] * (big ? 3 : 1), tx = P.x + DIRS[d][0] * TILE;
  P.face = d === 'f' ? 0 : d === 'b' ? Math.PI : d === 'l' ? Math.PI / 2 : -Math.PI / 2;
  if (tr < 0) { Snd.bump(); return; }
  tr = Math.min(tr, rows.length - 1);
  const row = rows[tr];
  if (row.type !== 'drift') {
    tx = snapX(tx);
    if (DIRS[d][0] && Math.abs(P.x + DIRS[d][0] * TILE) > XMAX + 0.5 && !P.riding) { Snd.bump(); bumpAnim(); return; }
    if (!big && row.blocked.has(Math.round(tx / TILE))) { Snd.bump(); bumpAnim(); return; }
    if (big && row.blocked.has(Math.round(tx / TILE))) { // land next to the obstacle
      const free = [1, -1, 2, -2].map(k => Math.round(tx / TILE) + k).find(c => Math.abs(c) <= 5 && !row.blocked.has(c));
      tx = free * TILE;
    }
  } else if (Math.abs(tx) > XMAX + 1.5) { Snd.bump(); bumpAnim(); return; }
  leaveRide();
  P.hop = { fx: P.x, fz: P.z, tx, tz: rowZ(tr), tr, t: 0, dur: big ? 0.65 : 0.16, h: big ? 4 : 0.7, big: !!big };
  if (big) Snd.rocket(); else Snd.hop();
}
function bumpAnim() { P.bump = 0.15; }
function leaveRide() {
  if (P.riding && P.riding.boot && bootCloud) { const bc = bootCloud; bootCloud = null; fadeOut(bc); }
  P.riding = null;
}
function fadeOut(obj) { const t0 = time; obj.userData.fade = t0; fading.push(obj); }
const fading = [];

addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  Snd.init();
  if (state === 'ending' && (k === ' ' || k === 'enter')) { endingNext(); return; }
  if (k === 'p' || k === 'escape') { if (state === 'play') setPaused(!paused); return; }
  if (k === 'm') { setMute(Snd.toggle()); return; }
  if (e.repeat) return;
  if (k === 'arrowup' || k === 'w') tryHop('f');
  else if (k === 'arrowdown' || k === 's') tryHop('b');
  else if (k === 'arrowleft' || k === 'a') tryHop('l');
  else if (k === 'arrowright' || k === 'd') tryHop('r');
  else if (k === '1' || k === 'q') useSlowmo();
  else if (k === '2' || k === 'e') useSuperhop();
});
let touch0 = null;
renderer.domElement.addEventListener('pointerdown', e => { Snd.init(); touch0 = { x: e.clientX, y: e.clientY, t: performance.now() }; });
renderer.domElement.addEventListener('pointerup', e => {
  if (!touch0) return;
  const dx = e.clientX - touch0.x, dy = e.clientY - touch0.y; touch0 = null;
  if (state === 'ending') { endingNext(); return; }
  if (e.pointerType === 'mouse' && Math.hypot(dx, dy) < 25) return; // mouse clicks don't hop; keys do
  if (Math.hypot(dx, dy) < 25) tryHop('f');
  else if (Math.abs(dx) > Math.abs(dy)) tryHop(dx > 0 ? 'r' : 'l');
  else tryHop(dy < 0 ? 'f' : 'b');
});
document.querySelectorAll('[data-hop]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Snd.init(); tryHop(b.dataset.hop); }));

function useSlowmo() {
  if (state !== 'play' || paused || P.dead || run.slowmo <= 0 || slowT > 0) return;
  run.slowmo--; slowT = 6; Snd.power(); toast('⏳ Slow-Mo!'); hud();
}
function useSuperhop() {
  if (state !== 'play' || paused || P.dead || run.superhop <= 0 || P.hop) return;
  run.superhop--; tryHop('f', true); hud();
}

/* ================================================================ gameplay */
function landed() {
  const row = rows[P.row];
  if (P.row > P.maxRow) { run.score += 10 * (P.row - P.maxRow); P.maxRow = P.row; }
  if (row.type === 'drift') {
    const p = row.puffs.find(p => Math.abs(P.x - p.x) < p.hw + 0.35);
    if (p) { P.riding = p; P.ox = Math.max(-p.hw + 0.3, Math.min(p.hw - 0.3, P.x - p.x)); p.squish = 0.25; }
    else { fall(); return; }
  }
  if (row.type === 'poof' && !poofSolid(row, P.x)) { fall(); return; }
  if (row.type === 'safe') P.checkpoint = { row: P.row, x: P.x };
  if (row.type === 'goal' && P.row >= goalRow) { levelClear(); return; }
  collectAt();
  hud();
  if (P.queued) { const q = P.queued; P.queued = null; tryHop(q); }
}
function collectAt() {
  const R = run.magnet ? 4.5 : 0.95, RR = run.magnet ? 1 : 0;
  for (const f of feathersAll) {
    if (f.taken || Math.abs(f.row - P.row) > RR) continue;
    const fx = f.parent ? f.parent.x + f.x : f.x;
    if (Math.abs(fx - P.x) < R) takeFeather(f);
  }
}
function takeFeather(f) {
  f.taken = true;
  const wp = new T.Vector3(); f.mesh.getWorldPosition(wp);
  f.mesh.parent.remove(f.mesh);
  scene.add(f.mesh); f.mesh.position.copy(wp);
  flyers.push({ m: f.mesh, from: wp.clone(), t: 0 });
  const n = (f.gold ? 5 : 1) * (run.double ? 2 : 1);
  run.feathers += n; run.score += 5 * n;
  if (f.gold) Snd.gold(); else Snd.feather();
  popText('+' + n + ' 🪶', f.gold ? '#ffcc2e' : '#ff7eb6');
  hud();
}
function hazardHit() {
  if (P.dead || P.invuln > 0 || state !== 'play') return;
  if (P.hop && P.hop.big && P.hop.t < 0.9) return;
  const r = Math.round(-P.z / TILE), row = rows[r];
  if (!row || !row.haz.length || P.y > 2.2) return;
  for (const h of row.haz) if (Math.abs(h.x - P.x) < h.hw + 0.42) { die('hit', h); return; }
}
function fall() {
  if (run.boots > 0) {
    run.boots--; Snd.pop(); toast('☁️ Cloud Boots saved you!');
    const x = Math.max(-XMAX, Math.min(XMAX, P.x));
    bootCloud = CM.puffRaft(1, mats.cloud); bootCloud.position.set(x, 0, rowZ(P.row)); world.add(bootCloud);
    P.x = x; P.riding = { x, hw: 1, boot: true }; P.ox = 0; hud();
    if (P.queued) P.queued = null;
    return;
  }
  die('fall');
}
function die(kind, h) {
  if (kind !== 'fall' && run.shield > 0) {
    run.shield--; P.invuln = 1.6; Snd.pop(); toast('🛡️ Shield popped!');
    burst(P.x, 1.5, P.z, [0x9fe3ff, 0xffffff], 18, 6, 0.15, 3); shake = 0.3; hud(); return;
  }
  P.dead = { kind, t: 0, spin: h ? Math.sign(h.speed) : 1, dir: h ? (rows[P.row] && rows[P.row].dir) || 1 : 1 };
  P.hop = null; P.queued = null; P.riding = null;
  shake = kind === 'fall' ? 0.1 : 0.5;
  if (kind === 'fall') Snd.fall(); else if (kind === 'zap') Snd.zap(); else Snd.hit();
  if (kind !== 'fall') burst(P.x, 1.4, P.z, kind === 'zap' ? [0xffe14d, 0xffffff, 0x2a2530] : [0x2a2530, 0xfbf1e1, 0xf2735e], 26, 7, 0.14, 7);
  run.lives--; hud();
  showMsg(kind === 'fall' ? pick(['Whoooaaa!', 'Down she goes!', 'Mind the gap!']) : kind === 'zap' ? pick(['ZAP! Frizzy feathers!', 'Shocking!']) : pick(['BONK!', 'Ouch! Feathers everywhere!', 'Watch the skies!']), 1.2);
}
function updateDeath(dt) {
  const d = P.dead; d.t += dt;
  if (d.kind === 'fall') { P.y -= dt * (4 + d.t * 18); charlotte.rotation.x += dt * 3; charlotte.scale.setScalar(Math.max(0.2, 1 - d.t * 0.5)); }
  else if (d.kind === 'zap') { charlotte.rotation.y += dt * 25; charlotte.visible = Math.floor(d.t * 20) % 2 === 0; }
  else { P.y += dt * (8 - d.t * 16); P.x += d.dir * dt * 8; charlotte.rotation.z += dt * 12 * d.dir; }
  if (d.t > 1.4) {
    if (run.lives <= 0) return gameOver();
    resetPlayer(P.checkpoint.row, P.checkpoint.x);
    P.invuln = 2;
  }
}

function updateWorld(dt, real) {
  levelTime += real;
  windTex.offset.x -= real * 1.2;
  for (const r of rows) {
    if (r.haz.length) for (const h of r.haz) {
      let v = h.speed * r.dir;
      if (h.ufo) v *= 1 + Math.sin((time + h.ph) * 1.6) * 0.7;
      h.x += v * dt;
      if (h.x > W + h.hw) h.x -= 2 * W + 2 * h.hw; else if (h.x < -W - h.hw) h.x += 2 * W + 2 * h.hw;
      h.mesh.position.x = h.x;
      if (h.bob) h.mesh.position.y = h.def.y + Math.sin((time + h.ph) * 1.4) * h.bob;
      const nearby = Math.abs(r.z - P.z) < 50 && state !== 'ending'; h.mesh.visible = nearby;
      if (nearby && h.mesh.userData.anim) h.mesh.userData.anim(time);
    }
    if (r.puffs.length) for (const p of r.puffs) {
      p.x += r.speed * r.dir * dt;
      if (p.x > W + p.hw) p.x -= 2 * W + 2 * p.hw; else if (p.x < -W - p.hw) p.x += 2 * W + 2 * p.hw;
      p.mesh.position.x = p.x;
      p.squish = Math.max(0, (p.squish || 0) - real);
      p.mesh.position.y = -Math.sin(p.squish * 12) * p.squish * 0.6 + Math.sin(time * 1.5 + p.x * 0.2) * 0.04;
    }
    if (r.storm) updateStorm(r, dt);
    if (r.poof) updatePoof(r, dt);
  }
  for (const f of feathersAll) if (!f.taken) { f.mesh.rotation.y = time * 2.5 + f.ph; f.mesh.position.y = 0.95 + Math.sin(time * 3 + f.ph) * 0.15; }
  if (dodoNpc) dodoNpc.userData.anim(time);
  if (penguin) penguin.userData.anim(time);
  for (let i = fading.length - 1; i >= 0; i--) {
    const o = fading[i], k = (time - o.userData.fade) / 0.5;
    o.scale.setScalar(Math.max(0.01, 1 - k)); if (k >= 1) { o.parent && o.parent.remove(o); fading.splice(i, 1); }
  }
}
const ringGeo = new T.RingGeometry(0.5, 1.05, 24);
function updateStorm(r, dt) {
  const s = r.storm;
  s.t -= dt;
  if (s.t <= 0) {
    s.t = rnd(0.9, 1.7) * s.rate;
    const nearPlayer = Math.abs(P.row - r.i) <= 2 && Math.random() < 0.45;
    const x = nearPlayer ? snapX(P.x) : rint(-5, 5) * TILE;
    const ring = new T.Mesh(ringGeo, new T.MeshBasicMaterial({ color: 0xffe14d, transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.04, r.z); world.add(ring);
    s.strikes.push({ x, t: 0, ring, bolt: null });
  }
  for (let i = s.strikes.length - 1; i >= 0; i--) {
    const k = s.strikes[i]; k.t += dt;
    if (k.t < 1.0) { k.ring.material.opacity = 0.35 + 0.45 * Math.abs(Math.sin(k.t * 14)); k.ring.scale.setScalar(1 + k.t * 0.2); }
    else if (!k.bolt) {
      k.bolt = makeBolt(); k.bolt.position.set(k.x, 0, r.z); world.add(k.bolt);
      if (Math.abs(r.z - P.z) < 30) { Snd.thunder(); flash(); }
      burst(k.x, 0.3, r.z, [0xffe14d, 0xffffff], 8, 5, 0.1, 6);
    }
    if (k.bolt && k.t < 1.3) {
      k.bolt.visible = Math.floor(k.t * 30) % 2 === 0 || k.t < 1.08;
      if (!P.dead && P.invuln <= 0 && state === 'play' && Math.round(-P.z / TILE) === r.i && Math.abs(P.x - k.x) < 1.05 && P.y < 2) die('zap');
    }
    if (k.t >= 1.3) { world.remove(k.ring); k.ring.material.dispose(); if (k.bolt) world.remove(k.bolt); s.strikes.splice(i, 1); }
  }
}
const boltMat = new T.MeshBasicMaterial({ color: 0xfff6a0 });
function makeBolt() {
  const g = new T.Group(); let x = 0, y = 0;
  for (let i = 0; i < 10; i++) {
    const nx = rnd(-0.6, 0.6), ny = y + 1.4;
    const len = Math.hypot(nx - x, ny - y);
    const seg = new T.Mesh(new T.BoxGeometry(0.16, len, 0.16), boltMat);
    seg.position.set((x + nx) / 2, (y + ny) / 2, 0); seg.rotation.z = -Math.atan2(nx - x, ny - y); g.add(seg);
    x = nx; y = ny;
  }
  return g;
}

function updatePlayer(dt) {
  if (P.dead) { updateDeath(dt); return; }
  P.invuln = Math.max(0, P.invuln - dt);
  let hopP = -1;
  if (P.hop) {
    const h = P.hop; h.t += dt / h.dur; const k = Math.min(1, h.t);
    P.x = h.fx + (h.tx - h.fx) * k; P.z = h.fz + (h.tz - h.fz) * k; P.y = Math.sin(k * Math.PI) * h.h;
    hopP = k;
    if (h.t >= 1) { P.hop = null; P.row = h.tr; P.x = h.tx; P.z = h.tz; P.y = 0; landed(); if (state !== 'play' || P.dead) return; }
  } else if (P.riding) {
    if (!P.riding.boot) P.x = P.riding.x + P.ox;
    if (Math.abs(P.x) > XMAX + 1.6) { leaveRide(); fall(); return; }
  } else {
    const row = rows[P.row];
    if (row && row.type === 'poof' && !poofSolid(row, P.x)) { burst(P.x, 0.2, P.z, [0xffd6f4, 0xffffff], 10, 4, 0.2, 2); fall(); return; }
    if (row && row.type === 'wind') {
      P.x += row.wind * dt * hazScale;
      if (Math.abs(P.x) > XMAX + 1.0) { fall(); return; }
    }
  }
  if (P.riding || (rows[P.row] && rows[P.row].type === 'wind')) collectAt();
  else if (run.magnet && !P.hop) collectAt();
  hazardHit();
  // visual
  P.bump = Math.max(0, (P.bump || 0) - dt);
  const ang = charlotte.rotation.y, diff = Math.atan2(Math.sin(P.face - ang), Math.cos(P.face - ang));
  charlotte.rotation.y = ang + diff * Math.min(1, dt * 18);
  CM.animCharlotte(charlotte, time, hopP);
  charlotte.visible = P.invuln > 0 ? Math.floor(P.invuln * 12) % 2 === 0 : true;
}

/* ================================================================ level flow */
function startLevel(idx) {
  buildLevel(idx);
  run.level = idx;
  P.maxRow = 0; levelTime = 0; slowT = 0; P.invuln = 0;
  state = 'play'; paused = false;
  showScreen(null);
  hud();
  camSnap = true;
  const L = LEVELS[idx];
  const seen = new Set(); LEVELS.slice(0, idx).forEach(l => l.haz.forEach(h => seen.add(h)));
  const newHaz = L.haz.filter(h => !seen.has(h)).map(h => HZ[h].name);
  const seenLanes = new Set(); LEVELS.slice(0, idx).forEach(l => Object.keys(l.lanes).forEach(k => seenLanes.add(k)));
  const newLanes = Object.keys(L.lanes).filter(k => !seenLanes.has(k) && LANE_INFO[k]).map(k => LANE_INFO[k]);
  const b = document.getElementById('banner');
  b.innerHTML = `<div class="lv">Level ${idx + 1} of ${LEVELS.length}</div><div class="nm">${L.name}</div>` +
    (newHaz.length ? `<div class="new">New in the sky: ${newHaz.join(', ')}</div>` : '') +
    newLanes.map(t => `<div class="new">${t}</div>`).join('') +
    (run.magnet || run.double ? `<div class="new">${run.magnet ? '🧲 Magnet on! ' : ''}${run.double ? '✨ Double feathers!' : ''}</div>` : '');
  b.classList.remove('hide'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  clearTimeout(b._t); b._t = setTimeout(() => b.classList.add('hide'), 3800);
  Snd.music(true);
}
function levelClear() {
  state = 'clear'; Snd.win();
  run.score += 500 + (levelIdx + 1) * 100;
  burst(P.x, 2, P.z, [0xff5fa2, 0xffd23f, 0x7cf2c8, 0x9b6bff, 0x4db8ff], 60, 9, 0.12, 6);
  hud();
  if (levelIdx === LEVELS.length - 1) { setTimeout(startEnding, 1200); return; }
  showMsg('Level complete! +' + (500 + (levelIdx + 1) * 100), 2);
  setTimeout(() => openStore(levelIdx + 1), 2200);
}
function gameOver() {
  state = 'over'; Snd.music(false);
  const best = Math.max(saved.best || 0, run.score); saved.best = best; store.save(saved);
  document.getElementById('overInfo').innerHTML = `You reached <b>${LEVELS[levelIdx].name}</b><br>Score: <b>${run.score}</b> &nbsp; Best: <b>${best}</b>`;
  showScreen('over');
}
function retryLevel() {
  run.lives = 3; run.score = Math.floor(run.score * 0.8);
  startLevel(levelIdx);
}

/* ================================================================ store */
let storeNext = 1;
function openStore(next) {
  state = 'store'; storeNext = next;
  run.magnet = 0; run.double = 0;
  run.visits++;
  saved.run = Object.assign({}, run, { level: next }); saved.best = Math.max(saved.best || 0, run.score); store.save(saved);
  let greet = DODO.greet[Math.min(DODO.greet.length - 1, next - 1)];
  if (run.visits === 1) { run.shield++; greet += ' First visit? Here, have a free Bubble Shield, on the house!'; }
  const L = LEVELS[next];
  const seen = new Set(); LEVELS.slice(0, next).forEach(l => l.haz.forEach(h => seen.add(h)));
  const newHaz = L.haz.filter(h => !seen.has(h)).map(h => HZ[h].name.toLowerCase());
  dodoSay(greet + (newHaz.length ? ` Next stop: ${L.name}. I hear there are ${listWords(newHaz)} up there!` : ''));
  document.getElementById('storeNext').textContent = `Next: Level ${next + 1}: ${L.name}`;
  renderStore();
  showScreen('store');
  Snd.music(false);
}
function listWords(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
function owned(id) { return run[id === 'life' ? 'lives' : id] || 0; }
function renderStore() {
  document.getElementById('storeFeathers').textContent = run.feathers;
  const grid = document.getElementById('storeGrid'); grid.innerHTML = '';
  ITEMS.forEach(it => {
    const n = owned(it.id), full = n >= it.max, poor = run.feathers < it.price;
    const d = document.createElement('div'); d.className = 'item' + (full ? ' full' : '');
    d.innerHTML = `<div class="ic">${it.icon}</div><div class="tx"><div class="nm">${it.name} <span class="own">${it.id === 'life' ? '🥚' : 'have'} ${n}</span></div><div class="ds">${it.desc}</div></div>
      <button class="buy${poor || full ? ' dim' : ''}">${full ? 'Full' : it.price + ' 🪶'}</button>`;
    d.querySelector('button').onclick = () => buy(it);
    grid.appendChild(d);
  });
}
function buy(it) {
  Snd.init();
  if (owned(it.id) >= it.max) { Snd.nope(); dodoSay(pick(DODO.max)); return; }
  if (run.feathers < it.price) { Snd.nope(); dodoSay(pick(DODO.poor)); return; }
  run.feathers -= it.price;
  if (it.id === 'life') run.lives++; else run[it.id]++;
  Snd.buy(); dodoSay(pick(DODO.buy) + ' ' + it.icon);
  renderStore(); hud();
  saved.run = Object.assign({}, run, { level: storeNext }); store.save(saved);
}
function dodoSay(t) { const b = document.getElementById('dodoSay'); b.textContent = t; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; }

/* ================================================================ ending */
let endStep = 0, endT = 0;
const END_LINES = [
  ['Macaroni Penguin', 'Charlotte the Ostrich... you crossed every cloud in the sky to find me.'],
  ['Macaroni Penguin', 'You dodged birds and planes, balloons and blimps, lightning, dragons and even UFOs!'],
  ['Charlotte', 'I just... I\'ve always wanted to fly. Ever since I was a little egg.'],
  ['Macaroni Penguin', 'Ostriches aren\'t supposed to fly. But a heart this brave was never meant to stay on the ground.'],
  ['Macaroni Penguin', 'By the power of the Great Macaroni... RISE, CHARLOTTE!'],
];
function startEnding() {
  state = 'ending'; endStep = 0; endT = 0; Snd.music(false);
  P.face = 0; charlotte.rotation.set(0, 0, 0); charlotte.visible = true; P.invuln = 0;
  showScreen('dialog'); showLine();
}
function showLine() {
  const l = END_LINES[endStep];
  document.getElementById('dlgName').textContent = l[0];
  document.getElementById('dlgText').textContent = l[1];
}
function endingNext() {
  if (state !== 'ending' || P.flying) return;
  endStep++;
  if (endStep < END_LINES.length) { showLine(); Snd.hop(); return; }
  showScreen(null);
  P.flying = true; endT = 0; Snd.power(); Snd.win();
  burst(P.x, 2, P.z, [0xffe680, 0xffffff, 0xff7eb6], 80, 8, 0.12, 2);
  setTimeout(() => {
    const best = Math.max(saved.best || 0, run.score); saved.best = best; saved.won = true; delete saved.run; store.save(saved);
    document.getElementById('winInfo').innerHTML = `Score: <b>${run.score}</b> &nbsp; Feathers left: <b>${run.feathers}</b><br>Best: <b>${best}</b>`;
    showScreen('win'); Snd.win();
  }, 6500);
}
function updateEnding(dt) {
  if (!P.flying) { CM.animCharlotte(charlotte, time, -1); return; }
  endT += dt;
  const r = 5 + endT * 0.6, a = endT * 1.4;
  const cx = penguin ? penguin.position.x : 0, cz = penguin ? penguin.position.z + 2 : P.z;
  const tx = cx + Math.sin(a) * r, tz = cz + Math.cos(a) * r;
  const ty = Math.min(8, endT * 1.3) + Math.sin(endT * 3) * 0.3;
  const k = Math.min(1, endT * 0.8);
  P.x += (tx - P.x) * k * dt * 3; P.z += (tz - P.z) * k * dt * 3; P.y += (ty - P.y) * dt * 3;
  charlotte.rotation.y = a + Math.PI / 2 + Math.PI;
  CM.animCharlotte(charlotte, time, -1, true);
  if (Math.random() < dt * 20) burst(P.x, P.y + 1.2, P.z, [0xffe680, 0xffffff, 0xff7eb6, 0x9fe3ff], 2, 2, 0.08, -1);
}

/* ================================================================ camera + loop */
let camSnap = true;
const camPos = new T.Vector3(), camLook = new T.Vector3(), tmpV = new T.Vector3();
function updateCamera(dt) {
  const aspect = innerWidth / innerHeight;
  const portrait = aspect < 1;
  camera.fov = portrait ? Math.min(75, 2 * Math.atan(Math.tan(0.52) / aspect) * 180 / Math.PI * 0.62) : 50;
  camera.updateProjectionMatrix();
  let pos, look;
  if (state === 'title') {
    const a = time * 0.15;
    pos = tmpV.set(Math.sin(a) * 9, 6 + Math.sin(time * 0.3), P.z + 9 + Math.cos(a) * 3);
    look = new T.Vector3(0, 1.6, P.z - 3);
  } else if (state === 'ending' || (state === 'clear' && penguin)) {
    const pz = penguin ? penguin.position.z : P.z;
    if (P.flying) { pos = tmpV.set(0, 6 + P.y * 0.7, pz + 20); look = new T.Vector3(P.x * 0.4, P.y * 0.85 + 1.5, pz + 1); }
    else { pos = tmpV.set(10, 5, (P.z + pz) / 2 + 4); look = new T.Vector3(0, 2.2, (P.z + pz) / 2); }
  } else if (state === 'clear' || state === 'store') {
    pos = tmpV.set(P.x * 0.3 + 3, 5, P.z + 7); look = new T.Vector3(0, 1.8, rowZ(goalRow + 3));
  } else {
    const back = portrait ? 12 : 10.5, up = portrait ? 17 : 13.5;
    const fx = P.dead ? P.checkpoint.x : P.x, fz = P.dead && P.dead.kind !== 'fall' ? rowZ(P.row) : P.z;
    pos = tmpV.set(fx * 0.4, up, fz + back);
    look = new T.Vector3(fx * 0.4, 0, fz - (portrait ? 7 : 5));
  }
  if (camSnap) { camPos.copy(pos); camLook.copy(look); camSnap = false; }
  const k = 1 - Math.exp(-dt * 4.5);
  camPos.lerp(pos, k); camLook.lerp(look, k);
  camera.position.copy(camPos);
  if (shake > 0) { camera.position.x += rnd(-1, 1) * shake; camera.position.y += rnd(-1, 1) * shake; shake = Math.max(0, shake - dt * 1.5); }
  camera.lookAt(camLook);
  sky.position.copy(camera.position); stars.position.copy(camera.position);
  sun.position.set(P.x + 10, 22, P.z + 8); sun.target.position.set(P.x, 0, P.z - 4);
  sea.position.x = camera.position.x; sea.position.z = camera.position.z - 60;
  sea.material.map && sea.material.map.offset.set(camera.position.x / 80, -(camera.position.z - 60) / 80);
}

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (paused || document.hidden) { renderer.render(scene, camera); return; }
  time += dt;
  slowT = Math.max(0, slowT - dt);
  hazScale = slowT > 0 ? 0.4 : 1;
  document.body.classList.toggle('slowmo', slowT > 0);
  if (world && state !== 'over') updateWorld(dt * hazScale, dt);
  if (state === 'play') updatePlayer(dt);
  else if (state === 'clear') { CM.animCharlotte(charlotte, time, (time * 2.5) % 1); P.y = Math.abs(Math.sin(time * Math.PI * 2.5)) * 0.6; }
  else if (state === 'ending') updateEnding(dt);
  else if (state === 'title' || state === 'store') CM.animCharlotte(charlotte, time, -1);
  charlotte.position.set(P.x, P.y + (P.riding ? (P.riding.mesh ? P.riding.mesh.position.y : 0) : 0), P.z);
  if (P.bump > 0) charlotte.position.z += Math.sin(P.bump * 40) * 0.08;
  shieldBubble.visible = !!run && run.shield > 0 && state === 'play';
  if (shieldBubble.visible) { shieldBubble.scale.setScalar(1 + Math.sin(time * 4) * 0.03); }
  updateParts(dt);
  updateCamera(dt);
  if (state === 'play') progress();
  renderer.render(scene, camera);
}

/* ================================================================ UI */
const $ = id => document.getElementById(id);
function showScreen(id) {
  ['title', 'story', 'how', 'store', 'over', 'win', 'dialog', 'pause'].forEach(s => $(s).classList.toggle('hide', s !== id));
  $('hud').classList.toggle('hide', !(state === 'play' || state === 'clear'));
}
function hud() {
  if (!run) return;
  $('hLives').textContent = run.lives;
  $('hFeathers').textContent = run.feathers;
  $('hScore').textContent = run.score;
  $('hLevel').textContent = `${levelIdx + 1}. ${LEVELS[levelIdx].name}`;
  $('bSlow').querySelector('b').textContent = run.slowmo; $('bSlow').classList.toggle('dim', !run.slowmo);
  $('bHop').querySelector('b').textContent = run.superhop; $('bHop').classList.toggle('dim', !run.superhop);
  const pas = [];
  if (run.shield) pas.push(`<span title="Bubble Shield">🛡️${run.shield}</span>`);
  if (run.boots) pas.push(`<span title="Cloud Boots">☁️${run.boots}</span>`);
  if (run.magnet) pas.push('<span title="Feather Magnet">🧲</span>');
  if (run.double) pas.push('<span title="Double Feathers">✨x2</span>');
  $('hPass').innerHTML = pas.join('');
}
function progress() {
  const k = Math.max(0, Math.min(1, -P.z / TILE / goalRow));
  $('pFill').style.width = (k * 100) + '%';
  $('pChar').style.left = (k * 100) + '%';
  $('pGoal').textContent = levelIdx === LEVELS.length - 1 ? '🐧' : '🦤';
}
function toast(t) { const d = $('toast'); d.textContent = t; d.classList.remove('hide'); clearTimeout(d._t); d._t = setTimeout(() => d.classList.add('hide'), 1500); }
function showMsg(t, s) { const d = $('msg'); d.textContent = t; d.classList.remove('hide'); d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; clearTimeout(d._t); d._t = setTimeout(() => d.classList.add('hide'), (s || 1.5) * 1000); }
function popText(t, c) {
  const v = new T.Vector3(P.x, 3, P.z).project(camera);
  const d = document.createElement('div'); d.className = 'pop'; d.textContent = t; d.style.color = c;
  d.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; d.style.top = ((1 - v.y) / 2 * innerHeight) + 'px';
  document.body.appendChild(d); setTimeout(() => d.remove(), 900);
}
function flash() { const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
function setPaused(p) { paused = p; showScreen(p ? 'pause' : null); if (p) Snd.music(false); else Snd.music(true); }
function setMute(m) { $('bMute').textContent = m ? '🔇' : '🔊'; if (m) Snd.music(false); else if (state === 'play') Snd.music(true); }

let storyStep = 0;
const STORY = [
  { who: 'charlotte', text: 'Charlotte the Ostrich has always dreamed of one thing: <b>flying</b>. But ostriches can\'t fly... can they?' },
  { who: 'penguin', text: 'High above the clouds lives the <b>Macaroni Penguin</b>, the great sky spirit with the golden crest. Legend says he can grant the power of flight to anyone who reaches him.' },
  { who: 'dodo', text: 'Along the way, the mythical <b>Dodo</b> runs the <b>Dodo Dollar Store</b>. Collect pink and gold <b>feathers</b> in the sky to buy powerups!' },
  { who: 'sky', text: 'But the sky is busy! Birds, planes, weather balloons, UFOs and stranger things zoom across the clouds. Hop carefully. It gets harder the higher you go!' },
];
function showStory() {
  const s = STORY[storyStep];
  $('storyArt').className = 'art ' + s.who;
  $('storyText').innerHTML = s.text;
  $('storyDots').innerHTML = STORY.map((_, i) => `<i class="${i === storyStep ? 'on' : ''}"></i>`).join('');
  $('storyNext').textContent = storyStep === STORY.length - 1 ? 'Let\'s go! ▶' : 'Next ▶';
}
$('bNew').onclick = () => { Snd.init(); run = newRun(); delete saved.run; store.save(saved); storyStep = 0; showStory(); showScreen('story'); };
$('bCont').onclick = () => { Snd.init(); run = Object.assign(newRun(), saved.run); levelIdx = Math.max(0, run.level - 1); buildLevel(levelIdx); P.row = goalRow; P.z = rowZ(goalRow); camSnap = true; openStore(run.level); };
$('bHow').onclick = () => showScreen('how');
$('howBack').onclick = () => showScreen('title');
$('storyNext').onclick = () => { Snd.hop(); storyStep++; if (storyStep >= STORY.length) startLevel(TEST && Q.get('level') ? +Q.get('level') - 1 : 0); else showStory(); };
$('storySkip').onclick = () => startLevel(TEST && Q.get('level') ? +Q.get('level') - 1 : 0);
$('storeGo').onclick = () => { Snd.init(); startLevel(storeNext); };
$('bRetry').onclick = () => retryLevel();
$('bTitle').onclick = () => toTitle();
$('bWinTitle').onclick = () => toTitle();
$('bResume').onclick = () => setPaused(false);
$('bQuit').onclick = () => { paused = false; toTitle(); };
$('bPause').onclick = () => { if (state === 'play') setPaused(true); };
$('bMute').onclick = () => setMute(Snd.toggle());
$('bSlow').onclick = e => { e.stopPropagation(); useSlowmo(); };
$('bHop').onclick = e => { e.stopPropagation(); useSuperhop(); };
$('dialog').onclick = () => endingNext();

function toTitle() {
  state = 'title'; P.flying = false; Snd.music(false);
  saved = store.load();
  run = newRun();
  buildLevel(0); camSnap = true;
  $('bCont').classList.toggle('hide', !saved.run);
  if (saved.run) $('bCont').textContent = `Continue (Level ${saved.run.level + 1})`;
  $('best').textContent = saved.best ? `Best score: ${saved.best}${saved.won ? ' 🐧 Charlotte flew!' : ''}` : '';
  showScreen('title');
}
// When the phone app goes to the background: pause the game and the music.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (state === 'play' && !paused) setPaused(true); else Snd.music(false); }
});
// Android app (Capacitor): the back button pauses, closes a screen, or leaves from the title.
(function androidBack() {
  const App = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (!App || !App.addListener) return;
  App.addListener('backButton', () => {
    if (state === 'play') { setPaused(!paused); return; }
    if (!$('how').classList.contains('hide') || !$('story').classList.contains('hide')) { showScreen('title'); return; }
    if (state === 'title') { App.exitApp(); return; }
    if (state === 'over' || state === 'store') toTitle();
  });
})();
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
setMute(Snd.muted);
toTitle();
requestAnimationFrame(frame);
window.__charlotte = { P, get rows() { return rows; }, get state() { return state; }, get run() { return run; }, startLevel: i => { run = run || newRun(); startLevel(i); }, openStore, tryHop, get goalRow() { return goalRow; } };
})();
