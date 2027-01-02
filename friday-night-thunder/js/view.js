/* Friday Night Thunder: drawing the match (the stadium, players, ball, camera) and the on-screen scoreboard and menus
   that belong to a game in progress. game.js decides what happens; this file shows it. */
(function () {
'use strict';
const FNT = window.FNT = window.FNT || {}, T = window.THREE, V = FNT.view = {}, $ = id => document.getElementById(id), esc = s => FNT.esc(s);
let ballSh, landRing, R, scene, cam, stadium, field, fieldTex, ball, losLine, ftdLine, scoreCv, scoreTex, looks = [], models = {}, holders = [], sprites = {}, coaches = [], sparks = [], extras = [], crowd = null, hype = [0, 0], sadT = [0, 0], lastScore = [0, 0], G = null, camDir = 1, camSnap = true;
const focus = new T.Vector3(), camPos = new T.Vector3(), look = new T.Vector3(), lookNow = new T.Vector3(), tmpV = new T.Vector3();
const BTN_COL = { a: '#22c55e', b: '#ef4444', x: '#3b82f6', y: '#eab308', rb: '#e5e7eb' };

V.init = function () {
  if (R) return; const cv = $('game');
  R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); R.outputEncoding = T.sRGBEncoding;
  scene = new T.Scene(); scene.background = new T.Color(0x0a1326); scene.fog = new T.Fog(0x0a1326, 140, 330);
  cam = new T.PerspectiveCamera(38, 16 / 9, .5, 600);
  V.hemi = new T.HemisphereLight(0xdbe7ff, 0x2a3a2a, .95); scene.add(V.hemi); V.suns = [];
  for (const [x, z] of [[-85, -6], [70, 50], [-70, 50], [70, -50]]) { const l = new T.DirectionalLight(0xffffff, .33); l.position.set(x, 80, z); scene.add(l); V.suns.push(l); }
  // stars
  const sg = new T.BufferGeometry(), sp = []; for (let i = 0; i < 500; i++) { const a = Math.random() * 6.283, e = .15 + Math.random() * 1.3, r = 420; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
  sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); V.stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false })); scene.add(V.stars);
  if (FNT.assets.stadium) { stadium = FNT.assets.stadium; V.stadiumMats = {}; FNT.cheapen(stadium).forEach(m => { V.stadiumMats[m.name] = m; m.userData.base = m.color.clone(); }); scene.add(stadium); }
  else { const g = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshLambertMaterial({ color: 0x1e5a26 })); g.rotation.x = -Math.PI / 2; g.position.y = -.05; scene.add(g); }
  field = new T.Mesh(new T.PlaneGeometry(53.333, 120), new T.MeshLambertMaterial({ color: 0xffffff })); field.rotation.x = -Math.PI / 2; scene.add(field);
  if (FNT.assets.goalpost) { V.posts = [0, 1].map(i => { const g = FNT.assets.goalpost.clone(true); FNT.cheapen(g); g.position.z = i ? 60 : -60; g.rotation.y = i ? Math.PI : 0; scene.add(g); return g; }); }
  if (FNT.assets.ball) { ball = FNT.assets.ball.clone(true); FNT.cheapen(ball); ball.scale.setScalar(FNT.YD * 1.35); } else ball = new T.Mesh(new T.SphereGeometry(.22, 10, 8), new T.MeshLambertMaterial({ color: 0x7a4a2b }));
  scene.add(ball);
  // the ball's shadow on the grass, and a bright ring where a pass or kick is going to come down
  ballSh = new T.Mesh(new T.CircleGeometry(.5, 20), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .55, depthWrite: false })); ballSh.rotation.x = -Math.PI / 2; ballSh.renderOrder = 3; scene.add(ballSh);
  landRing = new T.Mesh(new T.RingGeometry(.5, 1, 36), new T.MeshBasicMaterial({ color: 0xffee00, transparent: true, opacity: 1, depthWrite: false, fog: false, toneMapped: false, side: T.DoubleSide })); landRing.rotation.x = -Math.PI / 2; landRing.renderOrder = 4; scene.add(landRing);
  { const glow = new T.Mesh(new T.CircleGeometry(.5, 28), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .4, depthWrite: false, fog: false, toneMapped: false })); glow.renderOrder = 4; landRing.add(glow);
    const edge = new T.Mesh(new T.RingGeometry(1, 1.12, 36), new T.MeshBasicMaterial({ color: 0xd11a00, transparent: true, opacity: 1, depthWrite: false, fog: false, toneMapped: false, side: T.DoubleSide })); edge.renderOrder = 4; landRing.add(edge); }
  const lm = c => new T.Mesh(new T.PlaneGeometry(53.333, .35), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .75, depthWrite: false }));
  losLine = lm(0x38bdf8); ftdLine = lm(0xfacc15); [losLine, ftdLine].forEach(l => { l.rotation.x = -Math.PI / 2; l.position.y = .04; scene.add(l); });
  scoreCv = document.createElement('canvas'); scoreCv.width = 512; scoreCv.height = 256; scoreTex = new T.CanvasTexture(scoreCv); scoreTex.flipY = false; scoreTex.encoding = T.sRGBEncoding;
  const ss = stadium && stadium.getObjectByName('ScoreScreen'); if (ss) ss.traverse(o => { if (o.isMesh) o.material = new T.MeshBasicMaterial({ map: scoreTex }); });
  { const t = FNT.save && FNT.save.teams; if (t && t.length) V.showStadium(FNT.stadiumOf(t[0]), t[0], t[1] || t[0]); else V.applyStadium(null); }
  addEventListener('resize', size); size();
  let last = performance.now();
  (function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; if (FNT.inGame || (G && G.phase === 'final')) FNT.tick(dt); else { FNT.pollInput(); FNT.menuTick && FNT.menuTick(dt); V.idle(dt); } })(last);
};
function size() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1.2 ? 52 : 38; cam.updateProjectionMatrix(); }
function sprite(key, draw, w, h) {
  if (!sprites[key]) { const c = document.createElement('canvas'); c.width = w || 64; c.height = h || 64; draw(c.getContext('2d'), c); const t = new T.CanvasTexture(c); sprites[key] = new T.SpriteMaterial({ map: t, depthTest: false, transparent: true }); }
  return sprites[key];
}
const btnSprite = b => sprite('b' + b, g => { g.fillStyle = BTN_COL[b]; g.strokeStyle = '#000'; g.lineWidth = 5; g.beginPath(); g.arc(32, 32, 27, 0, 7); g.fill(); g.stroke(); g.fillStyle = b === 'rb' || b === 'y' ? '#000' : '#fff'; g.font = '900 ' + (b === 'rb' ? 26 : 36) + 'px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.toUpperCase(), 32, 34); });
const comboSprite = (h, b) => sprite('c' + h.idx + b, g => { g.fillStyle = h.color; g.strokeStyle = '#000'; g.lineWidth = 4; g.beginPath(); g.moveTo(8, 6); g.lineTo(88, 6); g.lineTo(88, 40); g.lineTo(58, 40); g.lineTo(48, 58); g.lineTo(38, 40); g.lineTo(8, 40); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#000'; g.font = '900 28px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P' + (h.idx + 1), 48, 24);
  g.fillStyle = BTN_COL[b]; g.lineWidth = 5; g.beginPath(); g.arc(124, 28, 24, 0, 7); g.fill(); g.stroke(); g.fillStyle = b === 'rb' || b === 'y' ? '#000' : '#fff'; g.font = '900 ' + (b === 'rb' ? 24 : 32) + 'px Arial'; g.fillText(b.toUpperCase(), 124, 30); }, 160, 64);
const tagSprite = h => sprite('h' + h.idx, g => { g.fillStyle = h.color; g.strokeStyle = '#000'; g.lineWidth = 4; g.beginPath(); g.moveTo(8, 6); g.lineTo(88, 6); g.lineTo(88, 40); g.lineTo(58, 40); g.lineTo(48, 58); g.lineTo(38, 40); g.lineTo(8, 40); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#000'; g.font = '900 28px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P' + (h.idx + 1), 48, 24); }, 96, 64);

/* ----- a match begins ----- */
V.begin = function (g) {
  G = g; V.init(); V.clear();
  const home = G.teams[0].team, away = G.teams[1].team;
  looks = [FNT.makeLook(home, 'home'), FNT.makeLook(away, 'away')];
  V.showStadium(G.o.stadium || FNT.stadiumOf(home), home, away);
  (V.posts || []).forEach((p, i) => p.traverse(o => { if (o.isMesh && o.material.name === 'PostPad') { o.material = o.material.clone(); o.material.name = 'PostPad'; o.material.color.set(i ? away.colors[0] : home.colors[0]).convertSRGBToLinear(); } }));
  [home, away].forEach((t, i) => { if (G.wall && G.wall[i]) return; const n = Math.min(4, Math.max(1, (t.coaches || []).length)); for (let k = 0; k < n; k++) { const c = FNT.makeCoach(t); c.position.set((i ? 1 : -1) * 30.5, 0, -12 + k * 8); c.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; scene.add(c); coaches.push(c); } });
  $('hud').classList.remove('hide'); $('menus').classList.add('hide'); V.score(); V.banner(null); V.meter(null); V.huddle(null); V.patChoice(false); V.pause(false);
  $('turbo').innerHTML = G.humans.map(h => '<div class="tb" style="--c:' + h.color + '"><b>P' + (h.idx + 1) + '</b><i><u id="tb' + h.idx + '"></u></i></div>').join('');
  camSnap = true; lastScore = [0, 0]; hype = [0, 0]; sadT = [0, 0]; V.fades = null;
};
/* ----- the stadium: time of day, colors and which parts are there, all from a stadium description ----- */
const TOD = { night: { sky: 0x0a1326, dark: .42, hemi: .95, sun: .33 }, dusk: { sky: 0x4a3a66, dark: .68, hemi: 1.0, sun: .42 }, day: { sky: 0x86bdf0, dark: 1, hemi: 1.12, sun: .5 } };
/* the Backyard fields: cones and a house; a school with a bus; an alley of brick buildings, parked cars and dumpsters; a fenced blacktop court */
function buildYard(st) {
  const kind = st.yard || null; if (V.yardKind === kind) return; V.yardKind = kind;
  if (V.yardProps) { scene.remove(V.yardProps); V.yardProps.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); V.yardProps = V.yardSides = null; }
  if (!kind) return;
  const g = V.yardProps = new T.Group(), L = new T.Group(), Rt = new T.Group(); V.yardSides = [L, Rt]; g.add(L, Rt); const dim = (TOD[st.time] || TOD.day).dark, side = x => x < 0 ? L : Rt;
  const mat = (c, o) => { const m = new T.MeshLambertMaterial(Object.assign({ color: c }, o)); m.color.multiplyScalar(dim); return m; };
  const box = (par, w, h, d, c, x, y, z, o) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), c.isMaterial ? c : mat(c, o)); m.position.set(x, y, z); par.add(m); return m; };
  // a wall of bricks with rows of windows, some lit
  const wallTex = (base, cols, rows, lit) => { const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'); q.fillStyle = base; q.fillRect(0, 0, 256, 256);
    q.strokeStyle = 'rgba(0,0,0,.18)'; q.lineWidth = 1; for (let y = 0; y < 256; y += 8) { q.beginPath(); q.moveTo(0, y); q.lineTo(256, y); q.stroke(); for (let x = (y / 8 % 2) * 8; x < 256; x += 16) { q.beginPath(); q.moveTo(x, y); q.lineTo(x, y + 8); q.stroke(); } }
    const cw = 256 / cols, rh = 256 / rows; for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { q.fillStyle = lit && (r * 7 + k * 13) % 5 < 2 ? '#ffd98a' : '#243245'; q.fillRect(k * cw + cw * .25, r * rh + rh * .22, cw * .5, rh * .5); q.strokeStyle = '#e8e2d2'; q.lineWidth = 3; q.strokeRect(k * cw + cw * .25, r * rh + rh * .22, cw * .5, rh * .5); }
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; };
  const building = (par, x0, x1, z0, z1, h, base, lit) => box(par, Math.abs(x1 - x0), h, z1 - z0, new T.MeshLambertMaterial({ map: wallTex(base, Math.max(2, Math.round((z1 - z0) / 5)), Math.max(2, Math.round(h / 3.4)), lit), color: new T.Color(0xffffff).multiplyScalar(dim) }), (x0 + x1) / 2, h / 2, (z0 + z1) / 2);
  // chain link: wire drawn on a see-through picture
  const linkTex = (rx, ry) => { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'); q.strokeStyle = '#c9ced6'; q.lineWidth = 3; q.beginPath(); q.moveTo(0, 0); q.lineTo(64, 64); q.moveTo(64, 0); q.lineTo(0, 64); q.moveTo(-32, 32); q.lineTo(32, 96); q.moveTo(32, -32); q.lineTo(96, 32); q.moveTo(32, 96); q.lineTo(96, 32); q.moveTo(-32, 32); q.lineTo(32, -32); q.stroke(); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const fence = (par, x0, z0, x1, z1, h) => { const len = Math.hypot(x1 - x0, z1 - z0), m = new T.Mesh(new T.PlaneGeometry(len, h), new T.MeshBasicMaterial({ map: linkTex(len / .9, h / .9), transparent: true, alphaTest: .35, side: T.DoubleSide })); m.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); m.rotation.y = Math.atan2(z1 - z0, x1 - x0) * -1; par.add(m);
    for (let k = 0; k <= len; k += 8) box(par, .18, h + .2, .18, 0x8b9099, x0 + (x1 - x0) * k / len, (h + .2) / 2, z0 + (z1 - z0) * k / len); box(par, Math.abs(x1 - x0) + .18, .14, Math.abs(z1 - z0) + .18, 0x8b9099, (x0 + x1) / 2, h, (z0 + z1) / 2); };
  const cones = () => { const cg = new T.ConeGeometry(.45, 1.1, 10), cm = mat(0xff6a00); for (const x of [-26.67, 26.67]) for (const z of [-60, -50, 50, 60]) { const m = new T.Mesh(cg, cm); m.position.set(x, .55, z); g.add(m); } };
  const X = 28.4;      // parked things sit here, just past the sideline
  for (const p of st.props || []) { const par = side(p.side), x = p.side * X;
    if (p.t === 'car') { box(par, 1.9, .85, p.len, p.c, x, .75, p.z); box(par, 1.7, .7, p.len * .5, 0x1c2733, x, 1.5, p.z - .2); for (const dz of [-1.5, 1.5]) box(par, 2, .7, .8, 0x111111, x, .35, p.z + dz); box(par, 1.5, .18, .1, 0xfff2b0, x, .85, p.z + p.len / 2, { emissive: 0x554400 }); }
    else if (p.t === 'dumpster') { box(par, 1.8, 1.5, p.len, 0x2f6b45, x, .75, p.z); box(par, 1.9, .12, p.len + .1, 0x1f3f2c, x, 1.56, p.z); }
    else if (p.t === 'bus') { box(par, 2, 2.3, p.len, 0xf2b90f, x, 1.55, p.z); box(par, 2.04, .7, p.len * .86, 0x1c2733, x, 2.05, p.z); box(par, 2.06, .16, p.len, 0x111111, x, 1.2, p.z); for (const dz of [-3.6, 3.6]) box(par, 2.1, .9, 1.1, 0x111111, x, .45, p.z + dz); } }
  if (kind === 'yard') { cones(); const wall = box(g, 16, 7, 10, 0xd9c9a3, -48, 3.5, 12), roof = new T.Mesh(new T.ConeGeometry(12.5, 5, 4), mat(0x7a3b2e)); roof.position.set(-48, 9.5, 12); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, .72); g.add(roof); box(g, .3, 4, 2, 0x5a3a22, -39.9, 2, 12); }
  if (kind === 'school') { cones(); building(L, -46, -29.5, -48, 48, 9.5, '#9c4a36', false); box(L, .3, 3.6, 5, 0x3a4b63, -29.4, 1.8, 0); box(L, 1.2, .5, 9, 0xd7d2c4, -29.2, 9.7, 0);
    for (const z of [-6, -2]) { box(Rt, .15, 3.4, .15, 0x6b7280, 34, 1.7, z); } box(Rt, .15, .15, 4.2, 0x6b7280, 34, 3.4, -4); for (const z of [-5, -3]) { box(Rt, .05, 2.2, .05, 0x222222, 34, 2.2, z); box(Rt, .6, .08, .5, 0xc0392b, 34, 1.1, z); }      // a swing set
    box(Rt, .16, 11, .16, 0xd0d4da, 33, 5.5, 20); box(Rt, .05, 1.3, 2.1, 0xc0392b, 33, 10.2, 21.1); }      // and a flagpole
  if (kind === 'alley') {
    const cols = ['#8a4636', '#6e5a4b', '#7d3f33', '#5f6470', '#94553c', '#6b4a3f']; let k = 0;
    for (const sx of [-1, 1]) for (let z = -78; z < 78; k++) { const len = 18 + (k * 7) % 12, h = 10 + (k * 5) % 8; building(side(sx), sx * 29.5, sx * 44, z, z + len - .3, h, cols[k % cols.length], true); z += len; }
    building(g, -30, 30, 88, 100, 14, '#6e5a4b', true); building(g, -30, 30, -100, -88, 12, '#8a4636', true);
    for (const sx of [-1, 1]) for (const z of [-46, -2, 42]) { box(side(sx), .2, 6.5, .2, 0x3a3f47, sx * 29.1, 3.25, z); box(side(sx), 1.4, .15, .2, 0x3a3f47, sx * 28.5, 6.4, z); const bulb = new T.Mesh(new T.SphereGeometry(.28, 8, 6), new T.MeshBasicMaterial({ color: 0xffe2a0 })); bulb.position.set(sx * 27.9, 6.2, z); side(sx).add(bulb); }
    fence(g, -29.4, 66, 29.4, 66, 4.5); fence(g, -29.4, -66, 29.4, -66, 4.5); }
  if (kind === 'court') {
    fence(L, -28.3, -64, -28.3, 64, 5); fence(Rt, 28.3, -64, 28.3, 64, 5); fence(g, -28.3, 64, 28.3, 64, 5); fence(g, -28.3, -64, 28.3, -64, 5);
    for (const sz of [-1, 1]) for (const x of [-15, 15]) { box(g, .3, 4.2, .3, 0x30343b, x, 2.1, sz * 62.6); box(g, .25, .25, 1.4, 0x30343b, x, 4, sz * 62); box(g, 2.6, 1.7, .1, 0xf3f4f6, x, 4.2, sz * 61.3); const rim = new T.Mesh(new T.TorusGeometry(.38, .05, 6, 14), mat(0xe8590c)); rim.rotation.x = Math.PI / 2; rim.position.set(x, 3.7, sz * 60.8); g.add(rim); }
    const cols = ['#8a6a55', '#7a7f8a', '#9a5a44', '#6e6a62']; let k = 0; for (const sx of [-1, 1]) for (let z = -90; z < 90; k++) { const len = 26 + (k * 7) % 14; building(side(sx), sx * 40, sx * 56, z, z + len - 1.5, 11 + (k * 5) % 9, cols[k % 4], false); z += len; }
    for (const sx of [-1, 1]) for (const z of [-20, 20]) { box(side(sx), 1, .12, 5, 0x8a6a3a, sx * 30.4, .75, z); box(side(sx), .9, .7, .2, 0x4b5563, sx * 30.4, .35, z - 2); box(side(sx), .9, .7, .2, 0x4b5563, sx * 30.4, .35, z + 2); } }
  scene.add(g);
}
V.applyStadium = function (st, home, away) {
  st = st || FNT.defaultStadium(); if (!scene) return; const t = TOD[st.time] || TOD.night, sm = V.stadiumMats || {};
  scene.background.setHex(t.sky); scene.fog.color.setHex(t.sky); V.hemi.intensity = t.hemi; V.suns.forEach((l, i) => l.intensity = t.sun * (i ? .25 : 2.5)); V.hemi.intensity = t.hemi * .27; V.stars.visible = st.time === 'night' || !st.time;
  const main = home ? home.colors[0] : '#1d4fb5';
  for (const k in sm) { const m = sm[k]; m.color.copy(m.userData.base);
    if (k === 'Track') m.color.set(st.trackColor); else if (k === 'Bleacher') m.color.set(st.stands); else if (k === 'TeamAccent') m.color.set(st.accentOwn ? st.accent : main).convertSRGBToLinear();
    else if (k === 'CrowdHome') m.color.set(0xffffff).lerp(new T.Color(main), .35); else if (k === 'CrowdAway') m.color.set(0xffffff).lerp(new T.Color(away ? away.colors[0] : '#888888'), .35);
    if (!/ScoreScreen|Crowd/.test(k) && !(k === 'Lamp' && st.time !== 'day')) m.color.multiplyScalar(k === 'Ground' || k === 'Leaves' ? Math.min(t.dark, .55) : t.dark); }
  buildCrowd(); const flat = !crowd || crowd.flat;
  if (crowd && !crowd.flat) crowd.sides.forEach((sd, i) => { const on = i ? st.awayStands !== false && st.crowd === 'full' : st.crowd !== 'none'; sd.meshes.forEach(m => m.visible = on); crowdColors(sd, i ? (away || home) : home); });
  if (!stadium) return;
  const vis = { Track: st.track, Fence: st.fence, BleachersAway: st.awayStands, CrowdAway: flat && st.awayStands && st.crowd === 'full', CrowdHome: flat && st.crowd !== 'none', PressBox: st.pressBox, Lights: st.lights, Scoreboard: st.scoreboard, ScoreScreen: st.scoreboard, FieldHouse: st.fieldHouse, Trees: st.trees };
  stadium.children.forEach(c => { if (c.name in vis) c.visible = vis[c.name] !== false; else if (c.name === 'BleachersHome' || c.name === 'Benches') c.visible = !st.yard; });
  buildYard(st); if (sm.Ground && st.ground) sm.Ground.color.set(st.ground).multiplyScalar(t.dark);
};
// dress the stadium and paint the field for these teams (also used by the stadium editor, behind the menus)
V.showStadium = function (st, home, away) {
  V.init(); away = away || home; V.applyStadium(st, home, away); sideline(st, home, away);
  const paint = im => { const c = FNT.drawField(home, away, im, st); if (fieldTex) fieldTex.dispose(); fieldTex = new T.CanvasTexture(c); fieldTex.encoding = T.sRGBEncoding; fieldTex.anisotropy = R.capabilities.getMaxAnisotropy(); field.material.map = fieldTex; field.material.needsUpdate = true; };
  paint(null); const mine = V.fieldJob = {}; FNT.logoImage(home, im => { if (V.fieldJob === mine) paint(im); });
};
V.clear = function () {
  if (intro) V.intro(false);
  holders.forEach(h => scene.remove(h.g)); holders = []; models = {}; coaches.forEach(c => scene.remove(c)); coaches = []; sparks.forEach(s => scene.remove(s)); sparks = [];
};
V.end = function () { V.moment(null); $('hud').classList.add('hide'); $('menus').classList.remove('hide'); V.clear(); G = null; };
function holder(pl) {
  const key = pl.team + ':' + pl.d.id; let h = models[key];
  if (!h) {
    const m = (G.o.mascots && FNT.makeMascot(looks[pl.team].team, .95)) || FNT.makePlayer(looks[pl.team], pl.d), g = new T.Group(); g.add(m.root);
    const sh = new T.Mesh(holder.sg || (holder.sg = new T.CircleGeometry(.75, 16)), holder.sm || (holder.sm = new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .32, depthWrite: false }))); sh.rotation.x = -Math.PI / 2; sh.position.y = .03; g.add(sh);
    const ring = new T.Mesh(holder.rg || (holder.rg = new T.RingGeometry(.85, 1.15, 24)), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9, depthWrite: false, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = .05; g.add(ring);
    const sp = new T.Sprite(btnSprite('a')); sp.position.y = 3.6; sp.renderOrder = 9; g.add(sp);
    h = models[key] = { g, m, ring, sp, sh }; holders.push(h); scene.add(g);
  }
  return h;
}

/* ----- the sidelines and the stands: mascots, cheerleaders and a crowd that reacts ----- */
const STANDS = [{ s: -1, x0: 40.6, rows: 14, L: 80, aisles: [-20, 0, 20] }, { s: 1, x0: 40.6, rows: 8, L: 50, aisles: [-8.3, 8.3] }], dummy = new T.Object3D(), tint = new T.Color();
function buildCrowd() {
  const mode = (FNT.save && FNT.save.settings.crowd3d) || 'full'; if (crowd && crowd.mode === mode) return;
  if (crowd) crowd.sides.forEach(sd => sd.meshes.forEach(m => { scene.remove(m); m.dispose(); }));
  crowd = { mode, sides: [], flat: true }; const down = FNT.fanGeo('Fan'), up = FNT.fanGeo('FanUp'); if (mode === 'flat' || !down) return;
  crowd.flat = false; const fill = mode === 'light' ? .36 : .8; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  STANDS.forEach(S => {
    const seats = [];
    for (let i = 0; i < S.rows; i++) for (let z = -S.L / 2 + .7; z < S.L / 2 - .6; z += .8) { if (S.aisles.some(a => Math.abs(z - a) < 1) || rnd() > fill) continue; seats.push({ x: S.s * (S.x0 + i * .9 + .52), y: 1.2 + i * .45 - .34, z: z + (rnd() - .5) * .2, ph: rnd() * 6.283, k: .78 + rnd() * .16, r: rnd(), r2: rnd() }); }
    const n = seats.length, a = new T.InstancedMesh(down.shirt, new T.MeshLambertMaterial({ color: 0xffffff }), n), b = new T.InstancedMesh(down.rest, new T.MeshLambertMaterial({ vertexColors: true }), n);
    const sd = { S, seats, meshes: [a, b], down, up, arms: false, moving: true }; a.frustumCulled = b.frustumCulled = false;
    seats.forEach((q, i) => { const v = .62 + q.r2 * .38; b.setColorAt(i, tint.setRGB(v, v * .97, v * .95)); a.setColorAt(i, tint.setRGB(1, 1, 1)); });
    scene.add(a, b); crowd.sides.push(sd); place(sd, 0, 0);
  });
}
function place(sd, h, t) {
  const rot = -sd.S.s * Math.PI / 2, [a, b] = sd.meshes;
  sd.seats.forEach((q, i) => { dummy.position.set(q.x, q.y + (h > 0 ? Math.abs(Math.sin(t * 7 + q.ph)) * .42 * Math.min(1, h) * (.4 + q.r) : 0), q.z); dummy.rotation.set(0, rot + (q.r2 - .5) * .3, 0); dummy.scale.setScalar(q.k * FNT.YD * .78); dummy.updateMatrix(); a.setMatrixAt(i, dummy.matrix); b.setMatrixAt(i, dummy.matrix); });
  a.instanceMatrix.needsUpdate = b.instanceMatrix.needsUpdate = true;
}
const NEUTRAL = ['#f2f2f2', '#c9ccd2', '#3b4252', '#1f2937', '#6b7280', '#d8c9a8'];
function crowdColors(sd, team) {
  const key = team.id + team.colors.join(); if (sd.key === key) return; sd.key = key; const a = sd.meshes[0];
  sd.seats.forEach((q, i) => a.setColorAt(i, tint.set(q.r < .58 ? team.colors[0] : q.r < .74 ? team.colors[1] : NEUTRAL[Math.floor(q.r2 * NEUTRAL.length)]).convertSRGBToLinear()));
  a.instanceColor.needsUpdate = true;
}
function sideline(st, home, away) {
  extras.forEach(e => scene.remove(e.m.root)); extras = [];
  [home, away].forEach((t, i) => {
    const sx = i ? 1 : -1, face = -sx * Math.PI / 2; if (i && away === home) return;
    if (st.mascots !== false) { const m = FNT.makeMascot(t); if (m) extras.push({ m, team: i, kind: 'mascot', x: sx * 30.4, z: i ? 22 : -22, face }); }
    if (st.cheer !== false && (!i || st.awayStands !== false)) for (let k = 0; k < 6; k++) { const m = FNT.makeCheer(t, k); if (m) extras.push({ m, team: i, kind: 'cheer', x: sx * 36.4, z: (k - 2.5) * 2.7, face, k }); }
  });
  extras.forEach(e => { e.m.root.position.set(e.x, 0, e.z); e.m.root.rotation.y = e.face; scene.add(e.m.root); });
}
let liveT = 0;
function lively(dt) {
  liveT += dt;
  for (let i = 0; i < 2; i++) { hype[i] = Math.max(0, hype[i] - dt); sadT[i] = Math.max(0, sadT[i] - dt); }
  if (crowd && !crowd.flat) crowd.sides.forEach((sd, i) => { const h = hype[i]; if (h > 0 || sd.moving) { const up = h > .25; if (up !== sd.arms && sd.up) { sd.arms = up; sd.meshes[0].geometry = (up ? sd.up : sd.down).shirt; sd.meshes[1].geometry = (up ? sd.up : sd.down).rest; } place(sd, h, liveT); sd.moving = h > 0; } });
  for (const e of extras) {
    const h = hype[e.team] > 0, sad = sadT[e.team] > 0; let a;
    if (e.kind === 'cheer') a = h ? 'cheer' : sad ? 'idle' : 'pom';
    else { a = h ? 'celebrate' : sad ? 'sad' : ['dance', 'wave', 'dance', 'idle'][Math.floor(liveT / 4.5 + e.team) % 4]; e.m.root.position.z = e.z + Math.sin(liveT * .25 + e.team * 2) * 7; }
    e.m.t += dt; FNT.pose(e.m, a, e.m.t, 0, dt || .016);
  }
}
/* ----- the run-out: before kickoff the home team charges out of an inflatable tunnel, between two lines of cheerleaders,
   through smoke, while the visitors jog on from their sideline ----- */
let intro = null;
const TUN = { x: -15, z: -62.5 };
V.intro = function (on) {
  if (intro) { intro.things.forEach(o => scene.remove(o)); extras.forEach(e => { if (e.kind === 'cheer') { e.m.root.position.set(e.x, 0, e.z); e.m.root.rotation.y = e.face; } }); intro = null; }
  if (!on || !G || !R) return;
  const home = G.teams[0].team, away = G.teams[1].team, things = [], col = h => new T.Color(h).convertSRGBToLinear(), put = o => { scene.add(o); things.push(o); return o; };
  const c2 = FNT.lum(home.colors[1]) < .12 && FNT.lum(home.colors[0]) < .12 ? '#ffffff' : home.colors[1], mats = [new T.MeshLambertMaterial({ color: col(home.colors[0]) }), new T.MeshLambertMaterial({ color: col(c2) })];
  const tun = new T.Group(); for (let i = 0; i < 8; i++) { const a = new T.Mesh(new T.TorusGeometry(3.1, .66, 10, 22, Math.PI), mats[i % 2]); a.position.z = -i * 1.2; tun.add(a); }
  const back = new T.Mesh(new T.CircleGeometry(3.1, 22, 0, Math.PI), new T.MeshBasicMaterial({ color: 0x05070d })); back.position.z = -8.4; tun.add(back);
  const tex = new T.CanvasTexture(FNT.badge(home, 256)); tex.encoding = T.sRGBEncoding; const sign = new T.Mesh(new T.PlaneGeometry(2.8, 2.8), new T.MeshBasicMaterial({ map: tex, transparent: true })); sign.position.set(0, 5.3, .2); tun.add(sign);
  tun.position.set(TUN.x, 0, TUN.z); put(tun);
  const puffs = [], pg = new T.SphereGeometry(1, 8, 6); for (let i = 0; i < 16; i++) { const m = put(new T.Mesh(pg, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .4, depthWrite: false }))); m.userData = { o: i / 16, sx: (i * 7 % 11) / 11 - .5 }; puffs.push(m); }
  const run = [], add = (team, p, t0, from, to, sp) => { const m = FNT.makePlayer(looks[team], p); m.t = 0; m.root.position.set(from[0], 0, from[1]); put(m.root); run.push({ m, t0, from, to, sp, len: Math.hypot(to[0] - from[0], to[1] - from[1]) }); };
  home.roster.slice(0, 14).forEach((p, k) => add(0, p, .7 + k * .24, [TUN.x + (k % 2 ? .9 : -.9), TUN.z - 5], [TUN.x + 1 + (k % 5) * 2.6 - (k % 2) * 1.2, TUN.z + 33 + Math.floor(k / 5) * 2.6], 10.5));
  away.roster.slice(0, 12).forEach((p, k) => add(1, p, 1.2 + k * .2, [29.5, 12 + k * 1.5], [9 + (k % 4) * 2.4, 14 + Math.floor(k / 4) * 2.6], 6.5));
  let j = 0; extras.forEach(e => { if (e.kind === 'cheer' && e.team === 0) { const left = j % 2 === 0; e.m.root.position.set(TUN.x + (left ? -4.3 : 4.3), 0, TUN.z + 3.5 + Math.floor(j / 2) * 3.4); e.m.root.rotation.y = left ? Math.PI / 2 : -Math.PI / 2; j++; } });
  intro = { things, run, puffs }; V.cheerFor(0, 9); V.cheerFor(1, 2); camSnap = true;
};
function introStep(dt) {
  const t = G.phaseT;
  for (const r of intro.run) {
    const k = Math.max(0, Math.min(1, (t - r.t0) * r.sp / r.len)), m = r.m; m.t += dt;
    m.root.position.set(r.from[0] + (r.to[0] - r.from[0]) * k, 0, r.from[1] + (r.to[1] - r.from[1]) * k); m.root.rotation.y = Math.atan2(r.to[0] - r.from[0], r.to[1] - r.from[1]);
    m.root.visible = t > r.t0 - .05 || r.sp < 8; FNT.pose(m, k >= 1 ? (r.sp > 8 ? 'celebrate' : 'idle') : k > 0 ? 'run' : 'idle', m.t, k > 0 && k < 1 ? r.sp : 0, dt || .016);
  }
  intro.puffs.forEach(p => { const l = (t * .45 + p.userData.o) % 1; p.position.set(TUN.x + p.userData.sx * 7.5, .4 + l * 2.2, TUN.z + 1.5 + l * 5); p.scale.setScalar(.8 + l * 1.6); p.material.opacity = .26 * (1 - l) * Math.max(0, Math.min(1, (7 - t) / 2)); });
}
V.debug = () => ({ cam, scene, R });
V.cheerFor = function (team, secs) { hype[team] = Math.max(hype[team], secs || 3); };
// a picture of a team's helmet for the menus. dir 1 = facing right, -1 = facing left. cb can be called twice (again once the logo has loaded)
V.helmetShot = (function () {
  let r, sc, cm; const cache = {};
  return function (team, dir, cb) {
    const key = team.id + dir + JSON.stringify(team.uniform.helmet) + String(FNT.logoSrc(team) || '').slice(-48); if (cache[key]) return cb(cache[key]);
    if (!FNT.assets.player) return;
    if (!r) { const cv = document.createElement('canvas'); cv.width = cv.height = 512; r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.outputEncoding = T.sRGBEncoding; sc = new T.Scene(); cm = new T.PerspectiveCamera(20, 1, .1, 20); sc.add(new T.HemisphereLight(0xffffff, 0x2a3a55, 1.0)); const d = new T.DirectionalLight(0xffffff, .75); d.position.set(1, 3, 5); sc.add(d); cm.position.set(0, .2, 1.75); cm.lookAt(0, .15, 0); }
    const look = FNT.makeLook(team, 'home'), m = FNT.makePlayer(look, { num: 1, pos: 'QB', skin: 0, acc: { visor: true } }), head = m.n.Head; if (!head) return;
    const g = new T.Group(); head.position.set(0, 0, 0); head.rotation.set(0, dir * 1.12, 0); g.add(head); head.traverse(o => { if (o.isMesh && o.userData.mat === 'Skin') o.visible = false; });
    const shoot = () => { sc.add(g); r.render(sc, cm); sc.remove(g); cb(cache[key] = r.domElement.toDataURL()); };
    shoot(); look.onLogo = shoot;
  };
})();

/* ----- camera ----- */
V.cut = function () { if (!G) return; camDir = G.poss === 0 ? 1 : -1; camSnap = true; };
V.snap = function () { camSnap = true; };
let rpEl = null;
V.replayTag = function (t) { if (!rpEl) { rpEl = document.createElement('div'); rpEl.style.cssText = 'position:fixed;left:18px;bottom:18px;z-index:30;padding:6px 14px;background:rgba(0,0,0,.7);color:#ffd23f;font:700 18px/1.2 system-ui,sans-serif;letter-spacing:.06em;border-left:4px solid #ffd23f;pointer-events:none;display:none'; document.body.appendChild(rpEl); } rpEl.textContent = t || ''; rpEl.style.display = t ? 'block' : 'none'; };
V.forward = function () { cam.getWorldDirection(tmpV); const m = Math.hypot(tmpV.x, tmpV.z) || 1; return [tmpV.x / m, tmpV.z / m]; };
function camera(dt) {
  const b = G.ball, side = FNT.save.settings.camera === 'side'; let tx = b.x, tz = b.z;
  let recvCam = false;
  if (b.state === 'kick' && b.kind !== 'fg') {
    const k = Math.min(1, b.t / b.dur), rec = 1 - b.kickTeam, rd = rec === 0 ? 1 : -1; tz = b.z + (b.tz - b.z) * .35 * k;
    // a player is receiving this kick: turn the camera around behind the returner, so he sees the ball come down and then runs up the screen
    if (G.teams[rec] && G.teams[rec].humans.length && FNT.save.settings.camera !== 'side') { if (camDir !== rd) { camDir = rd; camSnap = true; } recvCam = true; tx = b.tx; tz = b.tz; }
  }
  if (G.phase === 'huddle' || G.phase === 'presnap' || G.phase === 'pat') { tx = G.ballX; tz = G.los; }
  tx = FNT.clamp(tx, -24, 24); tz = FNT.clamp(tz, -58, 58);
  const k = camSnap ? 1 : 1 - Math.exp(-dt * 3.6); focus.x += (tx - focus.x) * k; focus.z += (tz - focus.z) * k;
  const pre = G.phase === 'presnap' || G.phase === 'huddle', wide = G.size === 11 ? 1.12 : 1, high = FNT.save.settings.camera === 'high', back = (high ? (pre ? 17 : 21) : (pre ? 10.5 : 14)) * wide, up = (high ? (pre ? 9.5 : 12.5) : (pre ? 4.6 : 6.6)) * wide;
  if (side) { camPos.set(-37, 27, focus.z); look.set(6, 0, focus.z); }
  else { camPos.set(focus.x * .55, up, focus.z - camDir * back); look.set(focus.x * .8, high ? 1 : 1.6, focus.z + camDir * (high ? 9 : 11)); }
  if (recvCam) { camPos.set(focus.x * .55, 9.5 * wide, focus.z - camDir * 19 * wide); look.set(focus.x * .8, 2.5, focus.z + camDir * 14); }
  if (G.pull && G.phase === 'presnap') { if (side) { camPos.set(-46, 40, focus.z); look.set(2, 0, focus.z); } else { camPos.set(0, 21 * wide, focus.z - camDir * 27 * wide); look.set(0, 0, focus.z + camDir * 6); } }   // the wide look before the snap
  if (!side && !high && b.state === 'held' && b.carrier && (b.carrier.team === 0 ? 1 : -1) !== camDir) { camPos.set(focus.x * .55, 11 * wide, focus.z - camDir * 19 * wide); look.set(focus.x * .8, 1, focus.z + camDir * 2); }   // a return comes toward the camera: pull up so the runner's path shows
  if (G.rp) { const a = (G.rp.k - .5) * 1.4, sx = focus.x > 0 ? -1 : 1; camPos.set(focus.x + sx * Math.cos(a) * 11, 3.4, focus.z + Math.sin(a) * 11 * camDir); look.set(focus.x, 1.3, focus.z); }   // instant replay: low, from the side, drifting past the play
  if (G.phase === 'final' || G.phase === 'pat') { const a = G.t * .25; camPos.set(focus.x + Math.sin(a) * 26, 12, focus.z + Math.cos(a) * 26); look.set(focus.x, 1.5, focus.z); }
  const s = camSnap || G.phase === 'final' ? 1 : 1 - Math.exp(-dt * 5); cam.position.lerp(camPos, s); lookNow.lerp(look, camSnap ? 1 : 1 - Math.exp(-dt * 7));
  if (G.shake > 0) { cam.position.x += (Math.random() - .5) * G.shake * 1.6; cam.position.y += (Math.random() - .5) * G.shake * 1.6; }
  // the touchdown cutscene: three shots of the scorer's celebration. A low push-in from the front, a slow walk around him, then a close-up from below
  { const sc = G.scorer; if (sc && G.cine && !G.show && !G.rp && G.phase === 'dead') { const t = G.phaseT, L = FNT.TUNE.celeb.secs, f = sc.face; let a, r, h, ly;
      if (t < L * .28) { const k = t / (L * .28); a = f + .25; r = 10 - k * 4.5; h = 1.1 + k * .6; ly = 1.5; }
      else if (t < L * .68) { const k = (t - L * .28) / (L * .4); a = f - .9 + k * 1.8; r = 6; h = 2.4; ly = 1.5; }
      else { const k = (t - L * .68) / (L * .32); a = f - .35 + k * .3; r = 4 - k * .5; h = .8; ly = 1.75; }
      cam.position.set(sc.x + Math.sin(a) * r, h, sc.z + Math.cos(a) * r); lookNow.set(sc.x, ly, sc.z); camSnap = true; } }
  // a turnover: the camera swings half a circle around the player who took the ball, and ends up behind him going the other way
  { const f = G.flip, side = FNT.save.settings.camera === 'side';
    if (f && f.from == null) { f.from = camDir; if (side || G.show) { f.from = f.dir; if (!side) camDir = f.dir; } V.flipTo = f.dir; }      // a big-play moment is already circling him: just come out facing the new way
    if (f && f.from !== f.dir && !G.show) { const k = Math.min(1, f.t / f.len), e = k * k * (3 - 2 * k), a = (f.from > 0 ? Math.PI : 0) + e * Math.PI, r = 11 - Math.sin(e * Math.PI) * 3; cam.position.set(f.pl.x + Math.sin(a) * r, 5.5 - Math.sin(e * Math.PI) * 2, f.pl.z + Math.cos(a) * r); lookNow.set(f.pl.x, 1.4, f.pl.z); }
    if (!f && V.flipTo) { if (!side && G.phase === 'live') { camDir = V.flipTo; camSnap = true; } V.flipTo = 0; } }
  if (G.show) { const k = G.show.t / G.show.len, a = k * Math.PI * 2 + (camDir > 0 ? Math.PI : 0), r = 7.5 - Math.sin(k * Math.PI) * 2; cam.position.set(G.show.x + Math.sin(a) * r, 2.4 + Math.sin(k * Math.PI) * 1.2, G.show.z + Math.cos(a) * r); lookNow.set(G.show.x, 1.3, G.show.z); }   // big-play moment: one full circle around the player
  if (V.yardSides) { V.yardSides[0].visible = cam.position.x > -27.6; V.yardSides[1].visible = cam.position.x < 27.6; }      // never look through the back of a building
  // the run-out: first from the grass in front of the tunnel as they burst out, then up and to the side as they cross the field
  if (intro && G.phase === 'intro') { const t = G.phaseT; introStep(dt);
    if (t < 3.4) { cam.position.set(TUN.x + 3 - t * .5, 1.3 + t * .3, TUN.z + 17 + t * 2.4); lookNow.set(TUN.x, 2.2, TUN.z + 1 + t * 1.6); }
    else { const k = Math.min(1, (t - 3.4) / 4.4); cam.position.set(TUN.x + 19 - k * 5, 6.5 + k * 2.5, TUN.z + 16 + k * 16); lookNow.set(TUN.x + 5, 1.5, TUN.z + 20 + k * 12); }
    camSnap = true; }
  cam.lookAt(lookNow); camSnap = false;
  // goal posts and the big scoreboard turn see-through when they would be in the way: when the camera is behind or beside one,
  // and (fainter) when the play is right in front of one, except on a field goal or extra point, when the kicker needs to see the posts
  if (!V.fades) { V.fades = (V.posts || []).map(p => ({ o: p, z: p.position.z, r: 16 })); if (stadium) stadium.children.forEach(c => { if (c.name === 'Scoreboard' || c.name === 'ScoreScreen') { const bx = new T.Box3().setFromObject(c); V.fades.push({ o: c, z: (bx.min.z + bx.max.z) / 2, r: 26 }); } }); }
  const kicking = G.playKind === 'fg' || G.phase === 'meter' || (b.state === 'kick' && b.kind === 'fg');
  V.fades.forEach(f => { const cz = cam.position.z, behind = f.z > 0 ? cz > f.z - 4 : cz < f.z + 4, ahead = (f.z - cz) * camDir > 0 && Math.abs(focus.z - f.z) < 26 && !kicking;
    const want = G.rp || !f.o.visible ? 1 : Math.abs(cz - f.z) < f.r || behind ? .14 : ahead ? .38 : 1;
    if (f.fade === undefined) { f.fade = -1; f.o.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; } }); }
    if (f.fade !== want) { f.fade = want; f.o.traverse(o => { if (o.isMesh) { o.material.opacity = want; o.material.depthWrite = want === 1; } }); } });
}

/* ----- one frame ----- */
let hintEl = null, hintNow = '';
function hint(t) { if (t === hintNow) return; hintNow = t; if (!hintEl) { hintEl = document.createElement('div'); hintEl.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:30;padding:6px 16px;border-radius:8px;background:rgba(0,0,0,.72);color:#fff;font:700 15px/1.3 system-ui,sans-serif;pointer-events:none;white-space:nowrap;display:none'; document.body.appendChild(hintEl); } hintEl.textContent = t; hintEl.style.display = t ? 'block' : 'none'; }
V.hint = hint;
V.draw = function (g, dt) {
  G = g; if (!R) return; const b = G.ball, live = G.phase === 'live';
  hint(G.phase === 'presnap' && !G.paused && G.humans.length && G.playKind !== 'kickoff' ? 'A: ' + (G.teams[G.poss].humans.length ? 'snap (quarterback) or jump to the man nearest the ball' : 'jump to the man nearest the ball') + '  ·  LB / RB: change player  ·  Y: ' + (G.pull ? 'close view' : 'wide view') : '');
  holders.forEach(h => h.used = false);
  for (const pl of G.players) {
    const h = holder(pl), m = h.m; h.used = true; h.g.visible = true;
    // what you see eases toward where the player really is: small bumps and shoves do not show as jitter
    { const p = h.g.position, far = Math.abs(pl.x - p.x) + Math.abs(pl.z - p.z) > 2.5 || !h.seen || !dt, k = far ? 1 : 1 - Math.exp(-dt * 22); p.x += (pl.x - p.x) * k; p.z += (pl.z - p.z) * k; p.y = 0;
      let df = pl.face - (h.face === undefined || far ? pl.face : h.face); while (df > Math.PI) df -= 6.2832; while (df < -Math.PI) df += 6.2832; h.face = (h.face === undefined || far ? pl.face : h.face) + df * (far ? 1 : 1 - Math.exp(-dt * 16)); h.seen = true; }
    m.root.rotation.y = h.face + pl.spinA; m.root.position.y = pl.leap > 0 ? Math.sin((1 - pl.leap / FNT.TUNE.yard.leap) * Math.PI) * 2.6 : 0;
    const sp = Math.hypot(pl.vx, pl.vz); let a;
    switch (pl.state) {
      case 'down': a = pl.downAnim || 'down'; break; case 'getup': a = 'getup'; break; case 'dive': a = 'dive'; break; case 'hitstick': a = 'hitstick'; break; case 'stumble': a = 'stumble'; break;
      case 'jump': a = 'jump'; break; case 'spin': a = 'spin'; break; case 'hurdle': a = 'hurdle'; break; case 'stiff': a = 'stiff'; break; case 'truck': a = 'truck'; break; case 'throw': a = 'throw'; break; case 'kick': a = 'kick'; break; case 'celeb': a = pl.celebA || 'celebrate'; break;
      case 'engaged': case 'blocking': a = 'block'; break;
      default: a = sp > .9 ? (pl.hasBall ? 'carry' : 'run') : G.phase === 'presnap' || G.phase === 'meter' ? pl.stance : (b.state === 'air' && b.target === pl && b.dur - b.t < .4 ? 'catch' : pl.hasBall ? 'idle' : live ? 'ready' : 'idle');
    }
    if (pl.jukeT > 0 && pl.state === 'norm' && pl.jukeX != null) a = (pl.jukeX * Math.cos(h.face) - pl.jukeZ * Math.sin(h.face)) >= 0 ? 'jukeR' : 'jukeL';
    if (a === 'c_spin') m.root.rotation.y += m.t * 9;
    if (a !== pl.anim) { pl.anim = a; if (pl.state === 'norm') pl.animT = 0; }
    m.t += dt; m.ph = (m.ph || 0) + dt * (7 + sp * 1.5); FNT.pose(m, a, a === 'run' || a === 'carry' ? m.ph : a === 'idle' || a === 'block' || a === 'stumble' || a === 'celebrate' || a === 'stiff' ? m.t : a === 'jukeL' || a === 'jukeR' ? FNT.TUNE.juke.secs - pl.jukeT : pl.animT, sp, dt || .016);
    const hu = pl.ctrl; h.ring.visible = !!hu; if (hu) h.ring.material.color.set(hu.color);
    const showBtn = pl.btn && (G.phase === 'presnap' || live && !G.passed && !G.handed && G.playKind === 'pass' && !G.crossed && G.ball.carrier === G.qb) && G.teams[pl.team].humans.length && G.playKind === 'pass';
    const big = FNT.clamp(Math.hypot(cam.position.x - pl.x, cam.position.y - 3.5, cam.position.z - pl.z) / 20, .42, 3) * (G.pull && G.phase === 'presnap' ? 1.3 : 1);      // labels stay about the same size on screen, near or far
    if (showBtn && hu) { h.sp.visible = true; h.sp.material = comboSprite(hu, pl.btn); h.sp.scale.set(3.5 * big, 1.4 * big, 1); h.sp.position.y = 3.7 + (big - 1); }
    else if (showBtn) { h.sp.visible = true; h.sp.material = btnSprite(pl.btn); h.sp.scale.set(1.5 * big, 1.5 * big, 1); h.sp.position.y = 3.5 + (big - 1); }
    else if (hu) { h.sp.visible = true; h.sp.material = tagSprite(hu); h.sp.scale.set(2.1 * big, 1.4 * big, 1); h.sp.position.y = 3.7 + (big - 1); }
    else h.sp.visible = false;
    h.sh.visible = pl.state !== 'down';
  }
  holders.forEach(h => { if (!h.used) { h.g.visible = false; h.seen = false; } });
  // the ball
  if (b.carrier && b.state === 'held') { const c = b.carrier, hc = holder(c), f = hc.face === undefined ? c.face : hc.face, s = Math.sin(f), co = Math.cos(f), thr = c.state === 'throw', low = c.state === 'down' || c.state === 'dive'; ball.position.set(hc.g.position.x + co * -.42 + s * (low ? .9 : .3), low ? .35 : thr ? 2.2 : 1.35, hc.g.position.z + s * .42 + co * (low ? .9 : .3)); ball.rotation.set(0, f, 0); }
  else { ball.position.set(b.x, b.y, b.z); if (b.state === 'air' || b.state === 'kick') { ball.rotation.set(b.state === 'kick' ? b.spin : 0, Math.atan2(b.tx - b.fx, b.tz - b.fz), b.state === 'air' ? b.spin : 0); } else if (b.state === 'loose') ball.rotation.x = b.spin; else ball.rotation.set(0, 0, 0); }
  { const fly = b.state === 'air' || b.state === 'kick' || b.state === 'loose', aim = (b.state === 'air' || b.state === 'kick') && b.kind !== 'fg';
    ballSh.visible = fly; if (fly) { const k = 1 + Math.min(1.6, Math.max(0, b.y) * .07); ballSh.position.set(b.x, .07, b.z); ballSh.scale.setScalar(k); ballSh.material.opacity = Math.max(.25, .6 - b.y * .012); }
    landRing.visible = aim; if (aim) { const left = Math.max(0, 1 - b.t / Math.max(.01, b.dur)), k = 2 + left * 3.2; landRing.position.set(b.tx, .08, b.tz); landRing.scale.setScalar(k); landRing.material.color.setHex(Math.sin(performance.now() / 70) > 0 ? 0xffee00 : 0xffffff); /* big, and it flashes yellow and white */ } }
  const kick = G.playKind === 'kickoff' || G.playKind === 'return' || G.pat; losLine.visible = ftdLine.visible = !kick && G.phase !== 'final'; losLine.position.z = G.los; ftdLine.position.z = G.ftd; if (Math.abs(G.ftd) >= 50) ftdLine.visible = false;
  // thunder glow
  G.teams.forEach((t, i) => { const m = looks[i] && looks[i].mats.Jersey; if (m) { if (t.thunderPlays > 0) m.emissive.setRGB(.35 + Math.sin(G.t * 12) * .2, .3 + Math.sin(G.t * 12) * .15, 0); else m.emissive.setRGB(0, 0, 0); } });
  for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.userData.t += dt; const k = s.userData.t / .45; s.scale.setScalar(1 + k * 5); s.material.opacity = Math.max(0, .9 * (1 - k)); if (k >= 1) { scene.remove(s); sparks.splice(i, 1); } }
  G.teams.forEach((t, i) => { if (t.score > lastScore[i]) { hype[i] = 6; sadT[1 - i] = 4; } lastScore[i] = t.score; });
  lively(dt);
  camera(dt);
  R.render(scene, cam); if (FNT.reel && FNT.reel.on) FNT.reel.frame(R.domElement);
  // little things on the scoreboard that change every frame
  const c = Math.ceil(G.clock), ck = (G.ot ? 'OT' : Math.floor(c / 60) + ':' + String(c % 60).padStart(2, '0'));
  if (V.lastClock !== ck) { V.lastClock = ck; const e = $('sbclock'); if (e) e.textContent = ck; }
  for (const h of G.humans) { const e = $('tb' + h.idx); if (e) e.style.width = Math.round(h.turbo * 100) + '%'; }
  G.teams.forEach((t, i) => { const e = $('th' + i); if (e) { e.style.width = t.thunder + '%'; e.parentNode.classList.toggle('on', t.thunderPlays > 0); } });
  const st = G.phase + G.down + Math.round(G.los) + Math.round(G.ftd) + G.poss; if (st !== V.lastSit) { V.lastSit = st; V.situation(); }
};
// when no game is on: a slow fly-around of the empty stadium behind the menus
V.idle = function (dt) { if (!R || FNT.previewBusy) return; V.it = (V.it || 0) + dt; const a = V.it * .06; if (Math.floor(V.it / 9) !== Math.floor((V.it - dt) / 9)) hype[Math.floor(V.it / 9) % 2] = 2.6; lively(dt); cam.position.set(Math.sin(a) * 75, 26 + Math.sin(a * 2) * 6, Math.cos(a) * 95); cam.lookAt(0, 2, 0); R.render(scene, cam); };
V.spark = function (x, z) { const s = new T.Mesh(new T.RingGeometry(.5, .8, 20), new T.MeshBasicMaterial({ color: 0xfff7ae, transparent: true, opacity: .9, depthWrite: false, side: T.DoubleSide })); s.rotation.x = -Math.PI / 2; s.position.set(x, .3, z); s.userData.t = 0; scene.add(s); sparks.push(s); const f = $('flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); };
V.pop = function (x, z, text) { tmpV.set(x, 3, z).project(cam); const e = document.createElement('div'); e.className = 'pop'; e.textContent = text; e.style.left = (tmpV.x * .5 + .5) * 100 + '%'; e.style.top = (-tmpV.y * .5 + .5) * 100 + '%'; $('pops').appendChild(e); setTimeout(() => e.remove(), 1100); };

/* ----- scoreboard and overlays ----- */
const ORD = ['', '1st', '2nd', '3rd', '4th', '4th'];
V.situation = function () {
  const e = $('sbsit'); if (!e || !G) return; const d = G.poss === 0 ? 1 : -1, togo = Math.round(d * (G.ftd - G.los)), yl = Math.round(50 - Math.abs(G.los)), sideT = G.los * d < 0 ? G.teams[G.poss] : G.teams[1 - G.poss];
  if (G.playKind === 'kickoff' && G.phase !== 'huddle' && G.phase !== 'presnap') { e.textContent = 'KICKOFF'; return; }
  if (G.pat || G.phase === 'pat') { e.textContent = 'EXTRA POINT TRY'; return; }
  e.innerHTML = '<b>' + ORD[G.down] + ' &amp; ' + (Math.abs(G.ftd) >= 50 ? 'GOAL' : Math.max(1, togo)) + '</b> · ball on ' + (yl === 50 ? '50' : esc(sideT.team.abbr) + ' ' + yl);
  for (let i = 0; i < 2; i++) { const p = $('sbp' + i); if (p) p.style.visibility = G.poss === i ? 'visible' : 'hidden'; }
};
V.score = function () {
  if (!G) return; const t = G.teams, q = G.ot ? 'OT' + (G.ot.n > 1 ? G.ot.n : '') : 'Q' + G.quarter;
  const side = i => '<div class="sbt" style="--c:' + t[i].team.colors[0] + ';--d:' + (FNT.lum(t[i].team.colors[0]) > .6 ? '#111' : '#fff') + '">' + FNT.logoHTML(t[i].team, 34) + '<span class="ab">' + esc(t[i].team.abbr) + '</span><span id="sbp' + i + '" class="poss">●</span><span class="sc">' + t[i].score + '</span>' + (G.arcade ? '<i class="th"><u id="th' + i + '"></u></i>' : '') + '</div>';
  $('sb').innerHTML = side(0) + '<div class="sbm"><span>' + q + '</span><b id="sbclock"></b></div>' + side(1) + '<div id="sbsit"></div>'; V.lastClock = V.lastSit = null;
  // the big board behind the end zone
  const g = scoreCv.getContext('2d'); g.fillStyle = '#0b0f14'; g.fillRect(0, 0, 512, 256); g.textAlign = 'center'; g.textBaseline = 'middle';
  [0, 1].forEach(i => { const x = i ? 384 : 128; g.fillStyle = t[i].team.colors[0]; g.fillRect(i ? 266 : 10, 10, 236, 70); g.fillStyle = FNT.lum(t[i].team.colors[0]) > .6 ? '#111' : '#fff'; g.font = '900 40px Impact, Arial'; g.fillText(t[i].team.name.toUpperCase().slice(0, 12), x, 47, 220); g.fillStyle = '#ffb020'; g.font = '900 120px Impact, Arial'; g.fillText(t[i].score, x, 165); });
  g.fillStyle = '#fff'; g.font = '900 30px Arial'; g.fillText(q, 256, 120); g.fillStyle = '#ffb020'; g.font = '900 24px Arial'; g.fillText(G.arcade ? 'THUNDER BALL' : 'CLASSIC', 256, 232); scoreTex.needsUpdate = true;
};
V.moment = function (big, small, cine, keep) { const e = $('moment'); if (!e) return; $('hud').classList.toggle('moment', !!big); if (!big) { e.classList.add('hide'); return; } e.classList.toggle('cine', !!cine); e.children[1].textContent = big; e.children[2].textContent = small || ''; e.classList.remove('hide'); if (keep) return; e.children[1].style.animation = 'none'; void e.offsetWidth; e.children[1].style.animation = ''; };
V.banner = function (m) { const e = $('banner'); if (!m) { e.classList.add('hide'); return; } e.classList.remove('hide'); e.innerHTML = '<b>' + esc(m.big) + '</b>' + (m.small ? '<span>' + esc(m.small) + '</span>' : ''); e.classList.remove('slam'); void e.offsetWidth; e.classList.add('slam'); };
V.meter = function (m) {
  const e = $('meter'); if (!m) { e.classList.add('hide'); return; } e.classList.remove('hide');
  const name = { kickoff: 'KICKOFF', punt: 'PUNT', fg: G.pat ? 'EXTRA POINT' : 'FIELD GOAL' }[m.kind];
  $('meterlab').textContent = name + ' · ' + (m.stage === 0 ? 'POWER' : 'AIM') + (m.hu ? ' · press A (Space)' : '');
  e.classList.toggle('aim', m.stage === 1); $('metercur').style.left = (m.stage === 0 ? (m.cur || 0) * 100 : 50 + (m.cur || 0) * 50) + '%';
};
V.patChoice = function (on) { const e = $('pat'); e.classList.toggle('hide', !on); if (on && G) { const hu = G.teams[G.patTeam].humans[0]; e.innerHTML = '<h3>' + esc(G.teams[G.patTeam].team.name) + ' touchdown!</h3>' + (hu ? '<button class="btn" onclick="FNT.patPick(false)">A · Kick the extra point (1)</button><button class="btn" onclick="FNT.patPick(true)">X · Go for two (2)</button>' : '<p>The coach is deciding…</p>'); } };
V.pause = function (on) { $('pause').classList.toggle('hide', !on); };
V.huddle = function (sel) {
  const e = $('playsel'); if (!sel) { e.classList.add('hide'); e.innerHTML = ''; return; } e.classList.remove('hide'); const PER = 6; let html = '';
  [0, 1].forEach(i => {
    const s = sel[i], t = G.teams[i].team; html += '<div class="psel" style="--c:' + t.colors[0] + '"><h3>' + FNT.logoHTML(t, 30) + esc(t.name) + ' <em>' + (s.side === 'off' ? 'OFFENSE' : 'DEFENSE') + '</em></h3>';
    if (s.done) html += '<div class="ready">' + (s.hu ? 'READY ✔' : 'Coach has the call') + '</div>';
    else {
      const pg = Math.floor(s.cur / PER), pages = Math.ceil(s.list.length / PER); html += '<div class="pgrid">'; s.shown = s.list.map(q => s.flip && q.kind !== 'punt' && q.kind !== 'fg' ? FNT.flipPlay(q) : q);
      for (let k = pg * PER; k < Math.min(s.list.length, pg * PER + PER); k++) html += '<button class="pcard' + (k === s.cur ? ' cur' : '') + '" onclick="FNT.choosePlay(' + i + ',' + k + ')"><canvas width="150" height="100" data-t="' + i + '" data-k="' + k + '"></canvas><span>' + esc(s.list[k].name) + '</span></button>';
      html += '</div><div class="phint">P' + (s.hu.idx + 1) + ': stick to pick · A to call it · X to flip' + (s.flip ? ' (FLIPPED)' : '') + ' · LB / RB page ' + (pg + 1) + ' of ' + pages + ' <button class="btn sm" style="margin-left:8px" onclick="FNT.flipHuddle(' + i + ')">⇄ Flip plays</button></div>';
    }
    html += '</div>';
  });
  e.innerHTML = html; e.querySelectorAll('canvas').forEach(c => FNT.drawPlay(c, sel[+c.dataset.t].shown[+c.dataset.k]));
};

/* ----- a small turning model for the team and player editors ----- */
V.preview = (function () {
  let r, sc, cm, model, look, canvas, raf, t0 = 0, yaw = .5, drag = null;
  function loop(now) {
    if (!canvas || !canvas.isConnected) { stop(); return; } raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - t0) / 1000); t0 = now; if (!drag) yaw += dt * .5;
    if (model) { model.root.rotation.y = yaw; model.t += dt; FNT.pose(model, model.anim || 'idle', model.t, 0, dt); }
    const w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== w || canvas.height !== h) { r.setSize(w, h, false); cm.aspect = w / h; cm.updateProjectionMatrix(); }
    r.render(sc, cm);
  }
  function stop() { cancelAnimationFrame(raf); if (r) { r.dispose(); r.forceContextLoss && r.forceContextLoss(); } r = canvas = model = null; }
  return {
    show(cv, team, player, kit, zoomHead, kind) {
      if (canvas !== cv) { stop(); canvas = cv; r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.outputEncoding = T.sRGBEncoding; sc = new T.Scene(); cm = new T.PerspectiveCamera(30, 1, .1, 50); sc.add(new T.HemisphereLight(0xffffff, 0x445566, 1.05)); const d = new T.DirectionalLight(0xffffff, .55); d.position.set(2, 4, 5); sc.add(d);
        cv.onpointerdown = e => { drag = [e.clientX, yaw]; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (drag) yaw = drag[1] + (e.clientX - drag[0]) * .012; }; cv.onpointerup = () => drag = null; t0 = performance.now(); raf = requestAnimationFrame(loop); }
      if (model) sc.remove(model.root);
      if (kind === 'mascot' && FNT.assets.mascot) { model = FNT.makeMascot(team, .8); model.anim = 'dance'; } else { look = FNT.makeLook(team, kit || 'home'); model = FNT.makePlayer(look, player); } sc.add(model.root);
      if (kind === 'mascot') { cm.position.set(0, 1.45, 5.2); cm.lookAt(0, 1.2, 0); } else if (zoomHead) { cm.position.set(0, 2.15, 2.6); cm.lookAt(0, 2.1, 0); } else { cm.position.set(0, 1.6, 5.4); cm.lookAt(0, 1.2, 0); }
    }, stop
  };
})();
})();
