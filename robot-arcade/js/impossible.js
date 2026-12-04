/* Robot Code Arcade: the secret challenge. It opens only for a player who has earned the
   certificate (or after the teacher sign-in in this browser tab).
   Mr. Morris has shrunk himself. Every level uses the claw, the crane and the rover together,
   on one clock: every step of any machine is one tick, and the Golden Rolly Chair moves one
   square every tick. */
(function () {
  'use strict';
  const { V3 } = RA;

  /* ---------------- who may come in ---------------- */
  const A = window.RAAccounts, me = A && A.Session.get();
  let allowed = false;
  try {
    allowed = !!me && (window.RACert.status(A.Accounts.summary(me)).all || sessionStorage.getItem('ra.teacherOK') === '1');
  } catch (e) { allowed = false; }
  if (!allowed) { location.replace('index.html'); return; }

  const LV = 0.45;            // world height of one level
  const CLAW_Y = 4.4;         // claw resting height
  const CRANE_TOP = 5.2;      // crane arm height
  const MAXD = 6, MAXH = 10;
  const HEAD = ['North', 'East', 'South', 'West'], DC = [0, 1, 0, -1], DR = [1, 0, -1, 0];
  const rad = a => a * Math.PI / 180;
  const norm = a => ((Math.round(a) % 360) + 360) % 360;
  const key = (c, r) => c + ',' + r;
  const prize = n => (window.PRIZES || []).find(p => p.name === n) || { name: n, emoji: '📦', rarity: 'common' };

  /* ---------------- commands: all three machines plus wait ---------------- */
  const commands = [
    { name: 'left', words: ['left'], arg: 'number', min: 1, max: 12, example: 'left 1', help: 'Claw: move left', group: 'claw' },
    { name: 'right', words: ['right'], arg: 'number', min: 1, max: 12, example: 'right 1', help: 'Claw: move right', group: 'claw' },
    { name: 'back', words: ['back'], arg: 'number', min: 1, max: 12, example: 'back 1', help: 'Claw: move back (north)', group: 'claw' },
    { name: 'front', words: ['front'], arg: 'number', min: 1, max: 12, example: 'front 1', help: 'Claw: move front (south)', group: 'claw' },
    { name: 'down', words: ['down'], arg: 'none', example: 'down', help: 'Claw: lower', group: 'claw' },
    { name: 'up', words: ['up'], arg: 'none', example: 'up', help: 'Claw: raise', group: 'claw' },
    { name: 'open', words: ['open'], arg: 'none', example: 'open', help: 'Claw: open / drop', group: 'claw' },
    { name: 'close', words: ['close'], arg: 'none', example: 'close', help: 'Claw: close / grab', group: 'claw' },
    { name: 'rotl', words: ['rotate', 'left'], arg: 'number', min: 1, max: 360, unit: ['degrees', 'degree'], example: 'rotate left 90', help: 'Crane: swing left', group: 'crane' },
    { name: 'rotr', words: ['rotate', 'right'], arg: 'number', min: 1, max: 360, unit: ['degrees', 'degree'], example: 'rotate right 90', help: 'Crane: swing right', group: 'crane' },
    { name: 'tout', words: ['trolley', 'out'], arg: 'number', min: 1, max: 6, example: 'trolley out 1', help: 'Crane: hook farther out', group: 'crane' },
    { name: 'tin', words: ['trolley', 'in'], arg: 'number', min: 1, max: 6, example: 'trolley in 1', help: 'Crane: hook closer in', group: 'crane' },
    { name: 'lower', words: ['lower'], arg: 'number', min: 1, max: 10, example: 'lower 1', help: 'Crane: hook down (levels)', group: 'crane' },
    { name: 'raise', words: ['raise'], arg: 'number', min: 1, max: 10, example: 'raise 1', help: 'Crane: hook up (levels)', group: 'crane' },
    { name: 'hook', words: ['hook'], arg: 'none', example: 'hook', help: 'Crane: hook the marker', group: 'crane' },
    { name: 'unhook', words: ['unhook'], arg: 'none', example: 'unhook', help: 'Crane: let go', group: 'crane' },
    { name: 'forward', words: ['forward'], arg: 'number', min: 1, max: 12, example: 'forward 1', help: 'Rover: drive ahead', group: 'rover' },
    { name: 'backward', words: ['backward'], arg: 'number', min: 1, max: 12, example: 'backward 1', help: 'Rover: back up', group: 'rover' },
    { name: 'tl', words: ['turn', 'left'], arg: 'none', example: 'turn left', help: 'Rover: turn ¼ left', group: 'rover' },
    { name: 'tr', words: ['turn', 'right'], arg: 'none', example: 'turn right', help: 'Rover: turn ¼ right', group: 'rover' },
    { name: 'drill', words: ['drill'], arg: 'none', example: 'drill', help: 'Rover: grab a battery', group: 'rover' },
    { name: 'wait', words: ['wait'], arg: 'number', min: 1, max: 60, unit: ['ticks', 'tick'], example: 'wait 1', help: 'Do nothing for N ticks', group: 'time' }
  ];
  const hints = {
    rotate: 'Say which way: rotate left 90 or rotate right 90', turn: 'Say which way: turn left or turn right',
    trolley: 'Say which way: trolley out 1 or trolley in 1', grab: 'The claw grabs with close. The crane grabs with hook.',
    drop: 'The claw lets go with open. The crane lets go with unhook.', backwards: 'The rover backs up with: backward 1',
    forwards: 'The rover drives with: forward 1', go: 'The rover drives with: forward 1'
  };

  /* ---------------- the levels ----------------
     map: top string = the back row (north). digits = desk height in levels, '.' = open air
     (a long way down to the floor), 'o' = a hole in a desk (level 2) that a prize can plug. */
  const LEVELS = [
    {
      title: 'Shrunk!', par: 24,
      story: 'Mr. Morris tried out his new shrink ray on himself. Oops. He is riding a tiny rover and needs the battery on top of the book stack. Then he has to get to the Grow-Back Machine.',
      tip: 'Use the crane to lay the marker across the gap (the hook meets the marker\'s top at level 3). Drive across. The rover can\'t climb the books, so the claw has to lift Mr. Morris up, and then back down.',
      map: ['222.2222', '222.2232', '222.2222', '222.2222', '222.2222'],
      rover: [0, 1, 1], goal: [7, 0], batteries: [[6, 3]],
      claw: { region: [4, 7, 0, 4], start: [4, 0] },
      crane: { pivot: [3, 3], a: 0, d: 1, h: 8 },
      markers: [{ name: "Liam's Blue Marker", c: 1, r: 3, axis: 'z' }],
      items: [], platforms: [],
      solution: 'rotate left 180\ntrolley out 1\nlower 5\nhook\nraise 2\nrotate left 90\nlower 2\nunhook\nforward 6\nright 2\nback 1\nopen\ndown\nclose\nup\nback 2\nopen\ndrill\ndown\nclose\nup\nright 1\nfront 3\nopen'
    },
    {
      title: 'The Rolly Chair', par: 26,
      story: 'The Golden Rolly Chair is rolling back and forth across the gap. Mr. Morris must hop on at just the right time, ride it, and hop off. A hole in the desk needs plugging too.',
      tip: 'The chair moves 1 square every tick. Count the ticks your program uses before the rover gets to the chair. Use wait to line it up. The claw can drop Isaiah\'s Amazing Fred into the hole.',
      map: ['222...2.2', '222...2..', '222...2o2', '222...222', '222...222'],
      rover: [0, 2, 1], goal: [8, 4], batteries: [[8, 0]],
      claw: { region: [7, 8, 0, 2], start: [7, 0] },
      crane: { pivot: [7, 3], a: 0, d: 1, h: 8 },
      markers: [{ name: "Liam's Blue Marker", c: 6, r: 3, axis: 'z' }],
      items: [{ name: "Isaiah's Amazing Fred", c: 7, r: 0 }],
      platforms: [{ name: 'Golden Rolly Chair', path: [[3, 2], [4, 2], [5, 2]], lvl: 2 }],
      solution: 'rotate left 180\nlower 5\nhook\nraise 1\nrotate right 90\nlower 1\nunhook\nopen\ndown\nclose\nup\nback 2\nopen\nforward 3\nwait 1\nforward 3\nturn right\nforward 2\ndrill\nbackward 2\nturn right\nforward 2\nturn right\nforward 2\nturn right\nforward 2'
    },
    {
      title: 'Pothole Row', par: 25,
      story: 'Somebody drilled three holes in the desk! Fill them with prizes from the claw machine, bridge the next gap, and grab the battery in the far corner.',
      tip: 'The three prizes and the three holes line up the same way. One trip of the claw is: open, down, close, up, back 2, open, front 2, right 1. Put it in a repeat loop!',
      map: ['222222.22', '222222.22', '22ooo2.22', '222222.22', '222222.22', '222222.22'],
      rover: [0, 3, 1], goal: [8, 0], batteries: [[8, 5]],
      claw: { region: [1, 5, 0, 5], start: [2, 1] },
      crane: { pivot: [6, 1], a: 0, d: 1, h: 8 },
      markers: [{ name: "Liam's Blue Marker", c: 7, r: 1, axis: 'z' }],
      items: [{ name: 'Pet Brick', c: 2, r: 1 }, { name: 'Mystery Rock', c: 3, r: 1 }, { name: "Isaiah's Amazing Fred", c: 4, r: 1 }],
      platforms: [],
      solution: 'repeat 3\n  open\n  down\n  close\n  up\n  back 2\n  open\n  front 2\n  right 1\nend\nlower 5\nhook\nraise 1\nrotate left 90\ntrolley out 1\nlower 1\nunhook\nforward 7\nturn left\nforward 2\nturn right\nforward 1\ndrill\nturn right\nforward 5'
    },
    {
      title: 'Drop Zone', par: 25,
      story: 'The only way across is the Golden Rolly Chair, and the claw can\'t reach the other side. The claw has to DROP Mr. Morris onto the chair while it rolls underneath him. Too early or too late, and he falls to the floor!',
      tip: 'The chair rolls up and down column 4 (rows 0 to 5), 1 square every tick, and it starts at row 0. It is at row 4 when the tick is 4, 6, 14, 16, 24, 26 and so on. Bring Mr. Morris over column 4, row 4, then wait until the right tick and open.',
      map: ['222..2.222', '222..2.222', '222....222', '222....222', '222....222', '222....222'],
      rover: [1, 1, 1], goal: [9, 0], batteries: [[9, 5]],
      claw: { region: [0, 4, 0, 5], start: [0, 0] },
      crane: { pivot: [6, 3], a: 0, d: 1, h: 8 },
      markers: [{ name: "Liam's Blue Marker", c: 7, r: 3, axis: 'z' }],
      items: [],
      platforms: [{ name: 'Golden Rolly Chair', path: [[4, 0], [4, 1], [4, 2], [4, 3], [4, 4], [4, 5]], lvl: 2 }],
      solution: 'lower 5\nhook\nraise 1\nrotate left 90\nlower 1\nunhook\nright 1\nback 1\nopen\ndown\nclose\nup\nright 3\nback 3\nwait 6\nopen\nforward 1\nturn right\nforward 1\nturn left\nforward 4\nturn left\nforward 1\ndrill\nbackward 5'
    },
    {
      title: 'The Grow-Back Machine', par: 34,
      story: 'This is it! Three batteries power the Grow-Back Machine on the far side of the classroom. Plug the holes, build the bridge, ride the chair, and bring Mr. Morris back to full size!',
      tip: 'Plan it in parts: claw loop for the holes, crane for the bridge, then the rover. The chair rolls up and down column 8 (rows 0 to 6), 1 square every tick, starting at row 0, so it is at row 6 when the tick is 6, 18, 30, 42, 54, 66… Board it from the top-right battery.',
      map: ['22222.22.22', '22222.22.22', '22222.22.22', '22222.22...', '22222.22...', '2ooo2.22...', '22222.22...'],
      rover: [0, 1, 1], goal: [10, 6], batteries: [[4, 0], [7, 6], [10, 4]],
      claw: { region: [0, 4, 0, 6], start: [1, 3] },
      crane: { pivot: [5, 1], a: 0, d: 1, h: 8 },
      markers: [{ name: "Liam's Blue Marker", c: 6, r: 1, axis: 'z' }],
      items: [{ name: 'Pet Brick', c: 1, r: 3 }, { name: 'Mystery Rock', c: 2, r: 3 }, { name: "Isaiah's Amazing Fred", c: 3, r: 3 }],
      platforms: [{ name: 'Golden Rolly Chair', path: [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 6]], lvl: 2 }],
      solution: 'lower 5\nhook\nraise 1\nrotate left 90\ntrolley out 1\nlower 1\nunhook\nrepeat 3\n  open\n  down\n  close\n  up\n  front 2\n  open\n  back 2\n  right 1\nend\nforward 4\nturn right\nforward 1\ndrill\nbackward 3\nturn left\nforward 3\nturn left\nforward 3\ndrill\nturn right\nwait 9\nforward 3\nturn right\nforward 1\ndrill\nbackward 2'
    }
  ];

  const starter = `# Mr. Morris' Impossible Challenge
# Use the claw, the crane AND the rover.
# Every step is 1 tick. Watch the clock!
`;
  const sh = RA.buildShell({
    id: 'impossible', title: "Mr. Morris' Impossible Challenge", icon: '🧪', accent: '#b45bff', commands, starter, repeat: true,
    tips: [
      'One program runs <b>all three machines</b>. Each line goes to the machine it belongs to.',
      '<b>Every step is 1 tick</b> (a claw move of 3 is 3 ticks, a rotate is 1). Moving things move 1 square per tick.',
      'The rover can\'t climb or drop. Changing height means a ride in the <b>claw</b>.',
      'The marker always hangs <b>across</b> the end of the crane arm. Set it down with desk under both ends.',
      'Mr. Morris can be dropped from any height, but there has to be something under him!'
    ]
  });
  // color the command chips by machine
  const GROUP = { claw: ['🕹️', '#ff4fa3'], crane: ['🏗️', '#ffb000'], rover: ['🚀', '#ff7a3d'], time: ['⏱️', '#2ee6d0'] };
  Array.from(sh.cmdsBox.children).forEach((b, i) => {
    const g = commands[i] ? GROUP[commands[i].group] : GROUP.rover;
    b.style.borderLeft = '4px solid ' + g[1];
  });
  // the command card that stays on screen during every level
  const strip = RA.el('div', { class: 'cmdstrip' }, `
    <span><b style="color:#ff4fa3">🕹️ Claw</b> left/right/back/front N · down · up · open · close</span>
    <span><b style="color:#ffb000">🏗️ Crane</b> rotate left/right D · trolley out/in N · lower/raise N · hook · unhook</span>
    <span><b style="color:#ff7a3d">🚀 Rover</b> forward/backward N · turn left/right · drill · repeat N … end</span>
    <span><b style="color:#2ee6d0">⏱️ Time</b> wait N · every step = 1 tick</span>`);
  sh.root.querySelector('.view').appendChild(strip);
  const css = document.createElement('style');
  css.textContent = `.cmdstrip{position:absolute;left:10px;right:10px;bottom:44px;display:flex;flex-wrap:wrap;gap:6px;pointer-events:none}
    .cmdstrip span{background:rgba(10,12,24,.82);border:1px solid var(--line);border-radius:9px;padding:5px 9px;font-size:12.5px;font-family:var(--mono)}`;
  document.head.appendChild(css);

  /* ---------------- scene ---------------- */
  const stage = RA.createStage(sh.canvas, { bg: 0xdfe7ef, shadowSize: 10, sunX: 5, sunY: 16, sunZ: 9 });
  sh.stage = stage;
  const scene = stage.scene;
  stage.hemi.intensity = 0.9;
  const M = {
    floor: RA.mat(0xb9c2cc, { roughness: .95 }), side: RA.mat(0x7a6650, { roughness: .9 }), top: RA.mat(0xd4a373, { roughness: .7 }),
    books: RA.mat(0x5b8cff), dark: RA.mat(0x1c1f27), yellow: RA.mat(0xffc21a, { roughness: .45 }), chrome: RA.mat(0xd9dee8, { metalness: .8, roughness: .25 }),
    gold: RA.mat(0xd4a017, { metalness: .65, roughness: .3, emissive: 0x3a2800 }), cable: RA.mat(0x222222), wall: RA.mat(0xf2efe6), board: RA.mat(0xffffff),
    green: RA.mat(0x3ddc84, { emissive: 0x0f5a2a, roughness: .3 }), purple: RA.mat(0x8a4dff, { emissive: 0x2a0a5a }), white: RA.mat(0xf4f4f4),
    shirt: RA.mat(0x2a4b8d), skin: RA.mat(0xe0ac85), hair: RA.mat(0x4a3020), pants: RA.mat(0x30333b)
  };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), M.floor); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const grid = new THREE.GridHelper(60, 60, 0xa3adb8, 0xa3adb8); grid.position.y = 0.005; scene.add(grid);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 10), M.wall); wall.position.set(0, 5, -9); scene.add(wall);
  const board = RA.box(9, 2.8, 0.1, M.board, false); board.position.set(0, 5.6, -8.9); scene.add(board);
  const boardText = RA.signPlane("Mr. Morris' Impossible Challenge", 0.6, { w: 1600, h: 128, font: '900 84px system-ui', color: '#2b2b6b' });
  boardText.position.set(0, 6.1, -8.83); scene.add(boardText);
  const boardText2 = RA.signPlane('Technology Classroom · Get to the Grow-Back Machine!', 0.36, { w: 1600, h: 128, font: '700 70px system-ui', color: '#d7263d' });
  boardText2.position.set(0, 5.4, -8.83); scene.add(boardText2);

  const world = new THREE.Group(); scene.add(world);
  let L, S, W, D, lvlIdx = 0;
  const wx = c => c - (W - 1) / 2, wz = r => (D - 1) / 2 - r;

  function itemMesh(p) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d');
    g.fillStyle = '#fdf6e3'; g.fillRect(0, 0, 128, 128); window.PRIZE_ART.drawPrize(g, p, 128);
    const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 0.72), new THREE.MeshStandardMaterial({ map: tex, roughness: .7 }));
    m.castShadow = true; return m;
  }
  function markerMesh(gold) {
    const g = new THREE.Group();
    const body = RA.cyl(0.15, 0.15, 2.3, gold ? M.gold : M.white, 16); body.rotation.z = Math.PI / 2; g.add(body);
    const band = RA.cyl(0.155, 0.155, 0.8, RA.mat(0x1e5bd8), 16); band.rotation.z = Math.PI / 2; g.add(band);
    const cap = RA.cyl(0.17, 0.17, 0.55, RA.mat(0x1e5bd8), 16); cap.rotation.z = Math.PI / 2; cap.position.x = 1.35; g.add(cap);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.25, 12), RA.mat(0x1e5bd8)); tip.rotation.z = Math.PI / 2; tip.position.x = -1.27; g.add(tip);
    return g;
  }
  function chairMesh(lvl) {
    const g = new THREE.Group(), y = lvl * LV;
    const seat = RA.box(0.9, 0.12, 0.9, M.gold); seat.position.y = y - 0.06; g.add(seat);
    const back = RA.box(0.9, 0.6, 0.1, M.gold); back.position.set(0, y + 0.3, -0.42); g.add(back);
    [[-.38, -.38], [.38, -.38], [-.38, .38], [.38, .38]].forEach(([x, z]) => {
      const leg = RA.cyl(0.04, 0.04, y - 0.15, M.gold, 8); leg.position.set(x, (y - 0.15) / 2 + 0.12, z); g.add(leg);
      const wh = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), M.dark); wh.position.set(x, 0.09, z); g.add(wh);
    });
    const lbl = RA.labelSprite('Golden Rolly Chair', 0.2, { w: 640, h: 96, font: 'bold 56px system-ui', bg: 'rgba(90,60,0,.85)' });
    lbl.position.y = y + 0.85; g.add(lbl);
    return g;
  }
  function roverMesh() {
    const g = new THREE.Group();
    const body = RA.box(0.5, 0.14, 0.62, M.white); body.position.y = 0.16; g.add(body);
    [[-.27, -.2], [.27, -.2], [-.27, .2], [.27, .2]].forEach(([x, z]) => { const w = RA.cyl(0.08, 0.08, 0.06, M.dark, 12); w.rotation.z = Math.PI / 2; w.position.set(x, 0.08, z); g.add(w); });
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 3), new THREE.MeshBasicMaterial({ color: 0xffe14d }));
    arrow.rotation.x = -Math.PI / 2; arrow.position.set(0, 0.25, -0.38); g.add(arrow);
    // tiny Mr. Morris
    const legs = RA.box(0.16, 0.14, 0.1, M.pants); legs.position.y = 0.3; g.add(legs);
    const torso = RA.cyl(0.1, 0.11, 0.2, M.shirt, 12); torso.position.y = 0.47; g.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), M.skin); head.position.y = 0.65; head.castShadow = true; g.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.092, 14, 12, 0, Math.PI * 2, 0, Math.PI / 2.4), M.hair); hair.position.y = 0.67; g.add(hair);
    [-.04, .04].forEach(x => { const gl = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 6, 12), M.dark); gl.position.set(x, 0.66, -0.085); g.add(gl); });
    const lbl = RA.labelSprite('Mr. Morris', 0.18, { w: 384, h: 96, font: 'bold 60px system-ui', bg: 'rgba(42,75,141,.9)' });
    lbl.position.y = 0.95; g.add(lbl);
    g.userData.morris = [legs, torso, head, hair];
    return g;
  }

  // the claw (rails over its region only) and the crane are rebuilt with each level
  let claw, clawParts, crane;
  function buildClaw() {
    const g = new THREE.Group(); world.add(g);
    const [c0, c1, r0, r1] = L.claw.region;
    const x0 = wx(c0) - 0.5, x1 = wx(c1) + 0.5, zA = wz(r0) + 0.5, zB = wz(r1) - 0.5, y = CLAW_Y + 0.9;
    [zA, zB].forEach(z => { const rail = RA.box(x1 - x0, 0.08, 0.08, M.chrome); rail.position.set((x0 + x1) / 2, y, z); g.add(rail); });
    [x0, x1].forEach(x => { const rail = RA.box(0.08, 0.08, zA - zB, M.chrome); rail.position.set(x, y, (zA + zB) / 2); g.add(rail); });
    // the area the claw can reach, painted faintly on the floor
    const area = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, zA - zB), new THREE.MeshBasicMaterial({ color: 0xff4fa3, transparent: true, opacity: 0.12, depthWrite: false }));
    area.rotation.x = -Math.PI / 2; area.position.set((x0 + x1) / 2, 0.02, (zA + zB) / 2); g.add(area);
    const bridge = RA.box(0.1, 0.08, zA - zB, M.chrome); bridge.position.y = y - 0.08; g.add(bridge);
    const cable = RA.cyl(0.015, 0.015, 1, M.cable, 6); g.add(cable);
    const head = new THREE.Group(); g.add(head);
    const hub = RA.cyl(0.16, 0.2, 0.24, M.chrome); hub.position.y = 0.45; head.add(hub);
    const cap = RA.cyl(0.08, 0.16, 0.1, RA.mat(0xff4fa3)); cap.position.y = 0.62; head.add(cap);
    const prongs = [];
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI * 2 / 3;
      const piv = new THREE.Group(); piv.position.set(Math.cos(a) * 0.13, 0.34, Math.sin(a) * 0.13); piv.rotation.y = -a;
      const up = RA.box(0.04, 0.3, 0.06, M.chrome); up.position.set(0.03, -0.14, 0); up.rotation.z = 0.2; piv.add(up);
      const lo = RA.box(0.04, 0.22, 0.06, M.chrome); lo.position.set(0.05, -0.36, 0); lo.rotation.z = -0.45; piv.add(lo);
      head.add(piv); prongs.push(piv);
    }
    const lbl = RA.labelSprite('🕹️ Claw', 0.2, { w: 320, h: 96, font: 'bold 60px system-ui', bg: 'rgba(160,20,90,.85)' });
    lbl.position.y = 0.95; head.add(lbl);
    claw = g; clawParts = { bridge, cable, head, prongs, railY: y };
  }
  function buildCrane() {
    const [pc, pr] = L.crane.pivot;
    const g = new THREE.Group(); g.position.set(wx(pc), 0, wz(pr)); world.add(g);
    const base = RA.box(0.6, 0.12, 0.6, M.dark); base.position.y = 0.06; g.add(base);
    const mast = RA.box(0.22, CRANE_TOP, 0.22, M.yellow); mast.position.y = CRANE_TOP / 2; g.add(mast);
    const slew = new THREE.Group(); slew.position.y = CRANE_TOP; g.add(slew);
    const jib = RA.box(MAXD + 0.6, 0.12, 0.14, M.yellow); jib.position.x = (MAXD + 0.6) / 2; slew.add(jib);
    const cj = RA.box(1.2, 0.12, 0.2, M.yellow); cj.position.x = -0.6; slew.add(cj);
    const cw = RA.box(0.4, 0.4, 0.34, RA.mat(0x9a9a98)); cw.position.set(-1.1, -0.2, 0); slew.add(cw);
    const marks = []; for (let d = 1; d <= MAXD; d++) { const l = RA.labelSprite(String(d), 0.16, { w: 96, h: 96, font: 'bold 64px system-ui', bg: 'rgba(0,0,0,.55)', radius: 48 }); l.position.set(d, 0.22, 0); slew.add(l); marks.push(l); }
    const trolley = RA.box(0.3, 0.14, 0.3, M.dark); slew.add(trolley);
    const cable = RA.cyl(0.015, 0.015, 1, M.cable, 6); g.add(cable);
    const hook = new THREE.Group(); g.add(hook);
    const blk = RA.box(0.22, 0.18, 0.16, M.yellow); blk.position.y = 0.2; hook.add(blk);
    const hk = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 8, 14, Math.PI * 1.5), M.chrome); hk.position.y = 0.06; hk.rotation.z = Math.PI * 0.75; hook.add(hk);
    const lbl = RA.labelSprite('🏗️ Crane', 0.2, { w: 340, h: 96, font: 'bold 60px system-ui', bg: 'rgba(150,100,0,.85)' });
    lbl.position.set(0, CRANE_TOP + 0.5, 0); g.add(lbl);
    crane = { g, slew, trolley, cable, hook };
  }

  /* ---------------- level state ---------------- */
  function loadLevel(i) {
    lvlIdx = i; L = LEVELS[i];
    RA.store.set('impossible.mission', i);
    world.clear();
    W = L.map[0].length; D = L.map.length;
    S = { t: 0, base: [], hole: [], plug: {}, bridge: {}, items: [], markers: [], plats: [], bats: [] };
    for (let c = 0; c < W; c++) { S.base[c] = []; S.hole[c] = []; }
    for (let r = 0; r < D; r++) {
      const row = L.map[D - 1 - r];
      for (let c = 0; c < W; c++) {
        const ch = row[c] || '.';
        S.base[c][r] = /[0-9]/.test(ch) ? Number(ch) : null;
        S.hole[c][r] = ch === 'o' ? 2 : null;
        if (S.base[c][r] != null) {
          const h = S.base[c][r] * LV;
          const body = RA.box(0.98, h - 0.06, 0.98, S.base[c][r] > 2 ? M.books : M.side); body.position.set(wx(c), (h - 0.06) / 2, wz(r)); world.add(body);
          const top = RA.box(0.98, 0.06, 0.98, M.top); top.position.set(wx(c), h - 0.03, wz(r)); world.add(top);
        }
        if (ch === 'o') {
          const h = 2 * LV;
          const body = RA.box(0.98, h - 0.3, 0.98, M.side); body.position.set(wx(c), (h - 0.3) / 2, wz(r)); world.add(body);
          [[0, .44, 1, .1], [0, -.44, 1, .1], [.44, 0, .1, 1], [-.44, 0, .1, 1]].forEach(([dx, dz, w, d]) => {
            const rim = RA.box(w, 0.3, d, M.top); rim.position.set(wx(c) + dx, h - 0.15, wz(r) + dz); world.add(rim);
          });
          const pit = RA.box(0.78, 0.02, 0.78, M.dark); pit.position.set(wx(c), h - 0.3, wz(r)); world.add(pit);
        }
      }
    }
    // numbers along the front and left edges, and north
    for (let c = 0; c < W; c++) { const l = RA.groundLabel(String(c), 0.4, { w: 128, h: 128, color: '#2b2f45', font: 'bold 90px system-ui' }); l.position.set(wx(c), 0.03, wz(0) + 0.95); world.add(l); }
    for (let r = 0; r < D; r++) { const l = RA.groundLabel(String(r), 0.4, { w: 128, h: 128, color: '#2b2f45', font: 'bold 90px system-ui' }); l.position.set(wx(0) - 0.95, 0.03, wz(r)); world.add(l); }
    const nl = RA.groundLabel('N ↑ (back)', 0.36, { w: 384, h: 96, color: '#2b2f45', font: 'bold 64px system-ui' }); nl.position.set(0, 0.03, wz(D - 1) - 0.95); world.add(nl);
    // goal: the Grow-Back Machine
    const [gc, gr] = L.goal, gy = S.base[gc][gr] * LV;
    const pad = RA.cyl(0.42, 0.44, 0.06, M.purple, 24); pad.position.set(wx(gc), gy + 0.03, wz(gr)); world.add(pad);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 8, 24, Math.PI), M.purple); arch.position.set(wx(gc), gy + 0.03, wz(gr)); world.add(arch);
    const gl = RA.labelSprite('Grow-Back Machine', 0.2, { w: 640, h: 96, font: 'bold 56px system-ui', bg: 'rgba(90,40,160,.9)' }); gl.position.set(wx(gc), gy + 0.75, wz(gr)); world.add(gl);
    // batteries
    S.bats = L.batteries.map(([c, r]) => {
      const g = new THREE.Group();
      const cell = RA.cyl(0.12, 0.12, 0.32, M.green, 14); cell.position.y = 0.18; g.add(cell);
      const tip = RA.cyl(0.05, 0.05, 0.06, M.chrome, 10); tip.position.y = 0.37; g.add(tip);
      g.position.set(wx(c), surfStatic(c, r) * LV, wz(r)); world.add(g);
      return { c, r, got: false, g };
    });
    // claw-machine prizes sitting on desks
    S.items = L.items.map(it => {
      const p = prize(it.name), m = itemMesh(p);
      const o = { p, c: it.c, r: it.r, lvl: surfStatic(it.c, it.r), mesh: m, plugged: false };
      m.position.set(wx(o.c), o.lvl * LV + 0.36, wz(o.r)); world.add(m);
      return o;
    });
    S.markers = L.markers.map(mk => {
      const m = markerMesh(/gold/i.test(mk.name));
      const o = { name: mk.name, c: mk.c, r: mk.r, axis: mk.axis, lvl: surfStatic(mk.c, mk.r), carried: false, bridged: false, mesh: m };
      world.add(m); placeMarker(o); return o;
    });
    S.plats = L.platforms.map(pl => {
      const m = chairMesh(pl.lvl); world.add(m);
      pl.path.forEach(([c, r]) => { const t = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.25, depthWrite: false })); t.rotation.x = -Math.PI / 2; t.position.set(wx(c), 0.015, wz(r)); world.add(t); });
      const o = { name: pl.name, path: pl.path, lvl: pl.lvl, i: 0, dir: 1, mesh: m };
      placePlat(o); return o;
    });
    // rover with Mr. Morris
    const [rc, rr, rh] = L.rover;
    S.rover = { c: rc, r: rr, h: rh, lvl: surfStatic(rc, rr), held: false, plat: null, mesh: roverMesh(), scale: 1 };
    world.add(S.rover.mesh); placeRover();
    // claw + crane
    buildClaw();
    S.claw = { c: L.claw.start[0], r: L.claw.start[1], y: CLAW_Y, down: false, isOpen: false, open: 0, hold: null };
    placeClaw();
    buildCrane();
    S.crane = { a: L.crane.a, d: L.crane.d, h: L.crane.h, carry: null };
    placeCrane();
    stage.setViews({
      front: { pos: V3(0, 5.2 + D * 0.45, D / 2 + 7.2), target: V3(0, 0.8, 0) },
      top: { pos: V3(0, 9 + W * 0.55, 0.8), target: V3(0, 0, 0) }
    });
    stage.want('front');
    hud(); renderMission();
  }

  /* ---------------- surfaces ---------------- */
  const inGrid = (c, r) => c >= 0 && r >= 0 && c < W && r < D;
  function surfStatic(c, r) { // desk, plugged hole or bridge; null = open air or an open hole
    if (!inGrid(c, r)) return null;
    let s = S.base[c][r];
    if (S.hole[c][r] != null && S.plug[key(c, r)]) s = S.hole[c][r];
    if (S.bridge[key(c, r)] != null) s = Math.max(s == null ? -1 : s, S.bridge[key(c, r)]);
    return s;
  }
  const platAt = (c, r) => S.plats.find(p => p.path[p.i][0] === c && p.path[p.i][1] === r);
  function surfAt(c, r) {
    const s = surfStatic(c, r), p = platAt(c, r);
    return p && (s == null || p.lvl > s) ? p.lvl : s;
  }
  const itemAt = (c, r) => S.items.find(o => !o.plugged && !o.held && o.c === c && o.r === r);

  /* ---------------- drawing the moving parts ---------------- */
  function placeRover() {
    const R = S.rover, m = R.mesh;
    if (R.held) { m.position.set(clawParts.head.position.x, S.claw.y - 0.95, clawParts.head.position.z); }
    else m.position.set(R.x != null ? R.x : wx(R.c), R.lvl * LV, R.z != null ? R.z : wz(R.r));
    m.rotation.y = R.yaw != null ? R.yaw : -R.h * Math.PI / 2;
    m.scale.setScalar(R.scale);
  }
  function placePlat(p, x, z) {
    const [c, r] = p.path[p.i];
    p.mesh.position.set(x != null ? x : wx(c), 0, z != null ? z : wz(r));
  }
  function placeMarker(o) {
    if (o.carried) return;
    o.mesh.position.set(wx(o.c), o.lvl * LV + 0.15, wz(o.r));
    o.mesh.rotation.set(0, o.axis === 'x' ? 0 : Math.PI / 2, 0);
  }
  function placeClaw() {
    const C = S.claw, x = C.x != null ? C.x : wx(C.c), z = C.z != null ? C.z : wz(C.r);
    clawParts.head.position.set(x, C.y, z);
    clawParts.bridge.position.x = x;
    const top = clawParts.railY - 0.1, bot = C.y + 0.7;
    clawParts.cable.scale.y = Math.max(0.01, top - bot); clawParts.cable.position.set(x, (top + bot) / 2, z);
    clawParts.prongs.forEach(p => { p.rotation.z = RA.lerp(-0.2, 0.75, C.open); });
    if (C.hold && C.hold !== 'rover') C.hold.mesh.position.set(x, C.y - 0.6, z);
    if (S.rover.held) placeRover();
  }
  function hookCell() {
    const a = norm(S.crane.a);
    if (a % 90) return null;
    const [pc, pr] = L.crane.pivot;
    return [pc + Math.round(Math.cos(rad(a))) * S.crane.d, pr + Math.round(Math.sin(rad(a))) * S.crane.d];
  }
  function placeCrane() {
    const K = S.crane, [pc, pr] = L.crane.pivot;
    crane.slew.rotation.y = rad(K.a);
    crane.trolley.position.set(K.d, -0.12, 0);
    const hx = Math.cos(rad(K.a)) * K.d, hz = -Math.sin(rad(K.a)) * K.d, hy = K.h * LV;
    crane.hook.position.set(hx, hy, hz);
    const top = CRANE_TOP - 0.15, bot = hy + 0.3;
    crane.cable.scale.y = Math.max(0.01, top - bot); crane.cable.position.set(hx, (top + bot) / 2, hz);
    if (K.carry) {
      K.carry.mesh.position.set(wx(pc) + hx, (K.h - 1) * LV + 0.15, wz(pr) + hz);
      K.carry.mesh.rotation.set(0, rad(K.a) + Math.PI / 2, 0); // hangs across the end of the arm
    }
  }
  function hud() {
    const R = S.rover, C = S.claw, K = S.crane;
    const holding = C.hold === 'rover' ? 'Mr. Morris' : C.hold ? C.hold.p.name : 'nothing';
    sh.setHud([
      ['⏱️ Tick', S.t],
      ['🚀 Rover', R.held ? 'in the claw' : `(${R.c}, ${R.r}) ${HEAD[R.h]}`],
      ['🔋', S.bats.filter(b => b.got).length + ' / ' + S.bats.length],
      ['🕹️ Claw', `(${C.c}, ${C.r}) ${C.down ? 'down' : 'up'}, ${C.isOpen ? 'open' : 'closed'}`],
      ['holding', holding],
      ['🏗️ Crane', `${norm(K.a)}°, trolley ${K.d}, hook ${K.h}${K.carry ? ', carrying marker' : ''}`]
    ]);
  }

  /* ---------------- the clock ---------------- */
  async function tick() {
    S.t++;
    const anims = [];
    S.plats.forEach(p => {
      if (p.path.length < 2) return;
      let ni = p.i + p.dir;
      if (ni < 0 || ni >= p.path.length) { p.dir *= -1; ni = p.i + p.dir; }
      const [c0, r0] = p.path[p.i], [c1, r1] = p.path[ni];
      p.i = ni;
      const riding = S.rover.plat === p && !S.rover.held;
      anims.push(RA.tween(200, k => {
        const x = RA.lerp(wx(c0), wx(c1), k), z = RA.lerp(wz(r0), wz(r1), k);
        placePlat(p, x, z);
        if (riding) { S.rover.x = x; S.rover.z = z; placeRover(); }
      }));
      if (riding) { S.rover.c = c1; S.rover.r = r1; }
    });
    await Promise.all(anims);
    S.rover.x = S.rover.z = null; placeRover();
    S.plats.forEach(p => placePlat(p));
    hud();
  }
  // what is under the rover's spot right now decides if it is riding the chair
  function settleRover() {
    const R = S.rover, s = surfStatic(R.c, R.r), p = platAt(R.c, R.r);
    R.plat = (s == null && p) ? p : null;
  }

  /* ---------------- rover ---------------- */
  function roverFree() { if (S.rover.held) RA.crash('Mr. Morris is hanging in the claw! Drop him with "open" before the rover can drive.'); }
  async function drive(n, dir) {
    roverFree(); stage.want('top');
    const R = S.rover, h = dir > 0 ? R.h : (R.h + 2) % 4;
    for (let i = 0; i < n; i++) {
      const nc = R.c + DC[h], nr = R.r + DR[h];
      const x0 = wx(R.c), z0 = wz(R.r), x1 = wx(nc), z1 = wz(nr);
      const bump = async msg => {
        await RA.tween(140, k => { R.x = RA.lerp(x0, x1, k * 0.3); R.z = RA.lerp(z0, z1, k * 0.3); placeRover(); });
        await RA.tween(160, k => { R.x = RA.lerp(x0, x1, (1 - k) * 0.3); R.z = RA.lerp(z0, z1, (1 - k) * 0.3); placeRover(); });
        R.x = R.z = null; placeRover(); RA.crash(msg);
      };
      if (!inGrid(nc, nr)) await bump('Bonk! That is the edge of the classroom. The rover stopped after ' + i + ' square' + (i === 1 ? '' : 's') + '.');
      if (L.crane.pivot[0] === nc && L.crane.pivot[1] === nr) await bump('Bonk! The crane is in the way.');
      const it = itemAt(nc, nr);
      if (it) await bump('Bonk! ' + it.p.name + ' is in the way after ' + i + ' square' + (i === 1 ? '' : 's') + '.');
      const s = surfAt(nc, nr);
      if (s != null && s > R.lvl) await bump('Bonk! That spot is ' + (s - R.lvl) + ' level' + (s - R.lvl > 1 ? 's' : '') + ' higher. The rover can\'t climb. Lift Mr. Morris with the claw.');
      if (s != null && s < R.lvl) await bump('Whoa! That is a drop of ' + (R.lvl - s) + ' level' + (R.lvl - s > 1 ? 's' : '') + '. The rover can\'t drive down. Lower Mr. Morris with the claw.');
      RA.sfx.step();
      await RA.tween(260, k => { R.x = RA.lerp(x0, x1, k); R.z = RA.lerp(z0, z1, k); placeRover(); }, RA.ease.linear);
      R.c = nc; R.r = nr; R.x = R.z = null; placeRover();
      if (s == null) {
        const hole = S.hole[nc][nr] != null;
        await RA.tween(450, k => { R.mesh.position.y = R.lvl * LV * (1 - k); R.mesh.rotation.x = k * 0.8; }, RA.ease.in);
        RA.crash(hole ? 'Oh no! Mr. Morris drove into a hole in the desk. Plug it with a prize first.' : 'Aaah! Mr. Morris drove off the edge (tick ' + S.t + '). ' + (S.plats.length ? 'Was the chair really there yet?' : 'He needs a bridge.'));
      }
      settleRover();
      await tick();
    }
  }
  async function turn(d) {
    roverFree(); stage.want('top'); RA.sfx.whirr();
    const R = S.rover, y0 = -R.h * Math.PI / 2;
    R.h = (R.h + (d > 0 ? 1 : 3)) % 4;
    await RA.tween(280, k => { R.yaw = y0 - d * k * Math.PI / 2; placeRover(); });
    R.yaw = null; placeRover(); await tick();
  }
  async function drill() {
    roverFree(); stage.want('front');
    const R = S.rover, b = S.bats.find(x => !x.got && x.c === R.c && x.r === R.r);
    if (!b) RA.crash('Nothing to drill here. Mr. Morris needs to be ON the battery square.');
    b.got = true; RA.sfx.grab();
    await RA.tween(380, k => { b.g.scale.setScalar(1 - k); b.g.position.y += 0.01; });
    b.g.visible = false;
    sh.log('🔋 Battery ' + S.bats.filter(x => x.got).length + ' of ' + S.bats.length + ' collected!', 'ok');
    renderMission(); await tick();
  }

  /* ---------------- claw ---------------- */
  const CDIR = { left: [-1, 0], right: [1, 0], back: [0, 1], front: [0, -1] };
  async function clawMove(name, n) {
    const C = S.claw;
    if (C.down) RA.crash('The claw is still down! Use "up" before you move it ' + name + '.');
    stage.want('top');
    const [dc, dr] = CDIR[name], [c0, c1, r0, r1] = L.claw.region;
    for (let i = 0; i < n; i++) {
      const nc = C.c + dc, nr = C.r + dr;
      if (nc < c0 || nc > c1 || nr < r0 || nr > r1) {
        const x0 = wx(C.c), z0 = wz(C.r);
        await RA.tween(120, k => { C.x = x0 + dc * 0.18 * k; C.z = z0 - dr * 0.18 * k; placeClaw(); });
        await RA.tween(140, k => { C.x = x0 + dc * 0.18 * (1 - k); C.z = z0 - dr * 0.18 * (1 - k); placeClaw(); });
        C.x = C.z = null; placeClaw();
        RA.crash('Bonk! The claw rails end there (columns ' + c0 + ' to ' + c1 + ', rows ' + r0 + ' to ' + r1 + '). It moved ' + i + ' of ' + n + '.');
      }
      RA.sfx.step();
      const xa = wx(C.c), za = wz(C.r), xb = wx(nc), zb = wz(nr);
      await RA.tween(220, k => { C.x = RA.lerp(xa, xb, k); C.z = RA.lerp(za, zb, k); placeClaw(); });
      C.c = nc; C.r = nr; C.x = C.z = null; placeClaw(); hud();
      await tick();
    }
  }
  function clawTargetY() {
    const C = S.claw, R = S.rover;
    if (C.hold === 'rover') { const s = surfAt(C.c, C.r); return (s == null ? 0 : s * LV) + 1.15; }
    if (C.hold) { const s = surfAt(C.c, C.r); return (s == null ? 0 : s * LV) + 1.0; }
    if (!R.held && R.c === C.c && R.r === C.r) return R.lvl * LV + 0.62;
    const it = itemAt(C.c, C.r); if (it) return it.lvl * LV + 0.62;
    const s = surfAt(C.c, C.r); return (s == null ? 0 : s * LV) + 0.3;
  }
  async function clawDown() {
    const C = S.claw; stage.want('front');
    if (C.down) { sh.log('The claw is already down.', 'warn'); return tick(); }
    RA.sfx.whirr();
    const y0 = C.y, y1 = clawTargetY();
    await RA.tween(350 + (y0 - y1) * 90, k => { C.y = RA.lerp(y0, y1, k); placeClaw(); });
    C.down = true; hud(); await tick();
  }
  async function clawUp() {
    const C = S.claw; stage.want('front');
    if (!C.down) { sh.log('The claw is already up.', 'info'); return tick(); }
    RA.sfx.whirr();
    const y0 = C.y;
    await RA.tween(350 + (CLAW_Y - y0) * 90, k => { C.y = RA.lerp(y0, CLAW_Y, k); placeClaw(); });
    C.down = false; hud(); await tick();
  }
  async function clawClose() {
    const C = S.claw, R = S.rover; stage.want('front');
    if (!C.isOpen) { sh.log('The claw is already closed.', 'info'); return tick(); }
    RA.sfx.grab();
    let got = null;
    if (C.down && !C.hold) {
      if (!R.held && R.c === C.c && R.r === C.r) got = 'rover';
      else got = itemAt(C.c, C.r) || null;
    }
    await RA.tween(300, k => { C.open = 1 - k * (got ? 0.75 : 1); placeClaw(); });
    C.isOpen = false;
    if (got === 'rover') { C.hold = 'rover'; R.held = true; R.plat = null; placeRover(); sh.log('Got Mr. Morris! Hold on tight, sir.', 'ok'); }
    else if (got) { C.hold = got; got.held = true; placeClaw(); sh.log('Got ' + got.p.name + '!', 'ok'); }
    else if (C.down) sh.log('The claw grabbed… air.', 'warn');
    hud(); await tick();
  }
  async function clawOpen() {
    const C = S.claw, R = S.rover; stage.want('front');
    const was = C.isOpen;
    if (!was) { RA.sfx.step(); await RA.tween(260, k => { C.open = k; placeClaw(); }); }
    C.isOpen = true; C.open = 1; placeClaw();
    if (C.hold === 'rover') {
      C.hold = null; R.held = false;
      const s = surfAt(C.c, C.r), y0 = R.mesh.position.y;
      if (itemAt(C.c, C.r)) RA.crash('Mr. Morris landed on top of ' + itemAt(C.c, C.r).p.name + ' and toppled off!');
      if (L.crane.pivot[0] === C.c && L.crane.pivot[1] === C.r) RA.crash('Mr. Morris bounced off the crane!');
      const land = s == null ? 0 : s * LV;
      R.c = C.c; R.r = C.r;
      await RA.tween(250 + (y0 - land) * 120, k => { R.mesh.position.set(wx(R.c), RA.lerp(y0, land, k), wz(R.r)); }, RA.ease.in);
      if (s == null) {
        R.lvl = 0; placeRover();
        RA.crash('AAAH! Mr. Morris fell all the way to the floor (tick ' + S.t + '). ' + (S.plats.length ? 'The chair wasn\'t under him!' : 'There was nothing under him!'));
      }
      R.lvl = s; settleRover(); placeRover();
      sh.log('Mr. Morris landed safely' + (R.plat ? ' on the ' + R.plat.name : '') + '.', 'ok');
    } else if (C.hold) {
      const it = C.hold; C.hold = null; it.held = false;
      const y0 = it.mesh.position.y;
      if (S.hole[C.c] && S.hole[C.c][C.r] != null && !S.plug[key(C.c, C.r)]) {
        it.c = C.c; it.r = C.r; it.plugged = true; S.plug[key(C.c, C.r)] = true; it.lvl = S.hole[C.c][C.r];
        await RA.tween(300, k => { it.mesh.position.y = RA.lerp(y0, it.lvl * LV - 0.37, k); }, RA.ease.in);
        sh.log('Plunk! ' + it.p.name + ' plugged the hole.', 'ok');
      } else {
        const s = surfAt(C.c, C.r);
        if (s == null) { await RA.tween(400, k => { it.mesh.position.y = RA.lerp(y0, 0.36, k); }, RA.ease.in); RA.crash(it.p.name + ' fell to the floor. Lost!'); }
        if (!R.held && R.c === C.c && R.r === C.r) RA.crash('Ouch! You dropped ' + it.p.name + ' right on Mr. Morris!');
        if (itemAt(C.c, C.r)) RA.crash('There is already something there.');
        it.c = C.c; it.r = C.r; it.lvl = s;
        await RA.tween(300, k => { it.mesh.position.y = RA.lerp(y0, s * LV + 0.36, k); }, RA.ease.in);
        sh.log(it.p.name + ' is sitting on the desk now.', 'info');
      }
    } else if (was) sh.log('The claw is already open.', 'info');
    hud(); await tick();
  }

  /* ---------------- crane ---------------- */
  function markerCells(cx, cr) { // the marker hangs across the end of the arm
    const a = norm(S.crane.a), alongX = a % 180 !== 0; // arm along z -> marker along x
    return alongX ? [[cx - 1, cr], [cx, cr], [cx + 1, cr]] : [[cx, cr - 1], [cx, cr], [cx, cr + 1]];
  }
  async function rotate(dir, deg) {
    stage.want('top'); RA.sfx.whirr();
    const K = S.crane, a0 = K.a, sgn = dir === 'left' ? 1 : -1;
    await RA.tween(Math.max(300, deg * 6), k => { K.a = a0 + sgn * deg * k; placeCrane(); });
    K.a = norm(a0 + sgn * deg); placeCrane(); hud(); await tick();
  }
  async function trolley(dir, n) {
    const K = S.crane, d1 = K.d + (dir === 'out' ? n : -n);
    if (d1 > MAXD) RA.crash('The trolley can only go out to ' + MAXD + '.');
    if (d1 < 1) RA.crash('The trolley can\'t go into the crane tower.');
    stage.want('top');
    for (let i = 0; i < n; i++) {
      RA.sfx.step();
      const da = K.d, db = K.d + (dir === 'out' ? 1 : -1);
      await RA.tween(260, k => { K.d = RA.lerp(da, db, k); placeCrane(); });
      K.d = db; placeCrane(); hud(); await tick();
    }
  }
  function floorUnderHook() {
    const K = S.crane, hc = hookCell();
    if (!hc) return 0;
    if (K.carry) {
      let top = 0;
      markerCells(hc[0], hc[1]).forEach(([c, r]) => { const s = inGrid(c, r) ? surfStatic(c, r) : null; const it = itemAt(c, r); top = Math.max(top, s == null ? 0 : s, it ? it.lvl + 1 : 0); });
      return top;
    }
    const m = S.markers.find(o => !o.carried && o.c === hc[0] && o.r === hc[1]);
    if (m) return m.lvl + 1;
    const it = itemAt(hc[0], hc[1]); if (it) return it.lvl + 1;
    const s = surfStatic(hc[0], hc[1]); return s == null ? 0 : s;
  }
  async function lower(n) {
    stage.want('front');
    const K = S.crane, bottom = K.carry ? K.h - 1 : K.h, room = bottom - floorUnderHook(), h0 = K.h;
    RA.sfx.whirr();
    if (n > room) {
      await RA.tween(120 * Math.max(1, room), k => { K.h = h0 - room * k; placeCrane(); });
      K.h = h0 - room; placeCrane(); hud();
      RA.crash('Crunch! The ' + (K.carry ? 'marker' : 'hook') + ' hit something after ' + room + ' level' + (room === 1 ? '' : 's') + '. You asked for ' + n + '.');
    }
    await RA.tween(120 * n + 120, k => { K.h = h0 - n * k; placeCrane(); });
    K.h = h0 - n; placeCrane(); hud(); await tick();
  }
  async function raise(n) {
    stage.want('front');
    const K = S.crane;
    if (K.h + n > MAXH) RA.crash('The hook can only go up to level ' + MAXH + '.');
    const h0 = K.h; RA.sfx.whirr();
    await RA.tween(120 * n + 120, k => { K.h = h0 + n * k; placeCrane(); });
    K.h = h0 + n; placeCrane(); hud(); await tick();
  }
  async function hook() {
    stage.want('front');
    const K = S.crane;
    if (K.carry) { sh.log('The crane is already carrying the marker.', 'warn'); return tick(); }
    const hc = hookCell();
    if (!hc) RA.crash('The crane arm has to point straight along the desks (0°, 90°, 180° or 270°) to hook anything.');
    const m = S.markers.find(o => !o.carried && o.c === hc[0] && o.r === hc[1]);
    if (!m) RA.crash('Nothing to hook here. The hook must be right over the MIDDLE of the marker.');
    const gap = K.h - (m.lvl + 1);
    if (gap > 0) RA.crash('The hook is ' + gap + ' level' + (gap > 1 ? 's' : '') + ' above the marker. Lower ' + gap + ' more, then hook.');
    if (m.bridged) markerCells(m.c, m.r).forEach(([c, r]) => { delete S.bridge[key(c, r)]; });
    m.carried = true; m.bridged = false; K.carry = m; RA.sfx.grab();
    placeCrane(); sh.log('Hooked ' + m.name + '!', 'ok'); hud(); await tick();
  }
  async function unhook() {
    stage.want('front');
    const K = S.crane, m = K.carry;
    if (!m) { sh.log('Nothing is on the hook.', 'warn'); return tick(); }
    const hc = hookCell();
    if (!hc || Math.abs(K.d - Math.round(K.d)) > 0.01) RA.crash('The marker has to line up with the desk squares before you unhook.');
    const cells = markerCells(hc[0], hc[1]);
    const ends = [cells[0], cells[2]].map(([c, r]) => inGrid(c, r) ? surfStatic(c, r) : null);
    const level = K.h - 1;
    const drop = Math.max(...ends.map(e => e == null ? 0 : e)) < level ? level - Math.max(...ends.map(e => e == null ? 0 : e)) : 0;
    K.carry = null; m.carried = false; m.c = hc[0]; m.r = hc[1];
    m.axis = (norm(K.a) % 180 !== 0) ? 'x' : 'z';
    if (ends[0] == null || ends[1] == null || ends[0] !== ends[1] || drop > 0) {
      const land = Math.max(0, ...ends.map(e => e == null ? 0 : e));
      const y0 = m.mesh.position.y;
      await RA.tween(400, k => { m.mesh.position.y = RA.lerp(y0, land * LV + 0.15, k); m.mesh.rotation.z = k * 0.5; }, RA.ease.in);
      RA.crash(drop > 0 && ends[0] === ends[1] && ends[0] != null
        ? 'Snap! You let go of the marker ' + drop + ' level' + (drop > 1 ? 's' : '') + ' up. Lower until it touches, then unhook.'
        : 'The marker tipped over! A bridge needs desk under BOTH ends, at the same height.');
    }
    m.lvl = level; m.bridged = true;
    cells.forEach(([c, r]) => { if (inGrid(c, r)) S.bridge[key(c, r)] = level; });
    placeMarker(m); RA.sfx.step();
    sh.log(m.name + ' is a bridge now!', 'ok'); hud(); await tick();
  }

  async function waitTicks(n) {
    sh.log('⏱️ Waiting ' + n + ' tick' + (n > 1 ? 's' : '') + '…', 'info');
    for (let i = 0; i < n; i++) await tick();
  }

  /* ---------------- missions panel ---------------- */
  const progress = RA.store.get('impossible.progress', {});
  let teacherPeek = false; try { teacherPeek = sessionStorage.getItem('ra.teacherOK') === '1'; } catch (e) { /* blocked */ }
  const unlocked = i => i === 0 || teacherPeek || !!progress[LEVELS[i - 1].title];
  function renderMission() {
    const opts = LEVELS.map((x, i) => `<option value="${i}" ${i === lvlIdx ? 'selected' : ''} ${unlocked(i) ? '' : 'disabled'}>${unlocked(i) ? '' : '🔒 '}${i + 1}. ${RA.esc(x.title)} ${progress[x.title] ? '⭐'.repeat(progress[x.title]) : ''}</option>`).join('');
    const got = S.bats.filter(b => b.got).length;
    const [c0, c1, r0, r1] = L.claw.region;
    const plat = L.platforms[0];
    const R = S.rover;
    sh.mission.innerHTML = `
      <h2>Level <select class="msel" style="margin-left:6px;background:#0a0c18;border:1px solid var(--line);border-radius:8px;padding:4px;text-transform:none;letter-spacing:0;color:var(--ink);font-size:14px">${opts}</select></h2>
      <h3>${RA.esc(L.title)}</h3>
      <p>${RA.esc(L.story)}</p>
      <ul class="goals">
        <li class="${got === S.bats.length ? 'done' : ''}"><span class="ck">${got === S.bats.length ? '✅' : '🔋'}</span>Drill all ${S.bats.length} batter${S.bats.length > 1 ? 'ies' : 'y'} (${got} / ${S.bats.length})</li>
        <li><span class="ck">🧪</span>End on the Grow-Back Machine at (${L.goal[0]}, ${L.goal[1]})</li>
      </ul>
      <p style="font-size:13px;color:var(--dim);margin-top:8px;line-height:1.5">
        🚀 Mr. Morris starts at (${L.rover[0]}, ${L.rover[1]}) facing ${HEAD[L.rover[2]]}.<br>
        🕹️ Claw rails: columns ${c0}–${c1}, rows ${r0}–${r1}. Starts at (${L.claw.start[0]}, ${L.claw.start[1]}).<br>
        🏗️ Crane at (${L.crane.pivot[0]}, ${L.crane.pivot[1]}), pointing ${L.crane.a}°, trolley ${L.crane.d}, hook level ${L.crane.h}. Desks are level 2.
        ${plat ? `<br>🪑 ${RA.esc(plat.name)}: rolls between (${plat.path[0].join(', ')}) and (${plat.path[plat.path.length - 1].join(', ')}), 1 square per tick, starting at (${plat.path[0].join(', ')}).` : ''}
      </p>
      <p style="color:var(--dim);font-size:13px;margin-top:6px">⭐⭐⭐ if your program is ${L.par} lines or less.</p>
      <div class="mrow"><button class="showhint">💡 Hint</button></div>
      <div class="hint">${RA.esc(L.tip)}</div>`;
    const q = s => sh.mission.querySelector(s);
    q('.msel').onchange = e => { const v = Number(e.target.value); if (sh.running || !unlocked(v)) { e.target.value = lvlIdx; return; } sh.clearLog(); sh.mark(0); loadLevel(v); };
    q('.showhint').onclick = () => q('.hint').classList.toggle('on');
  }

  /* ---------------- run ---------------- */
  RA.attachRunner(sh, {
    commands, hints,
    beforeRun() { loadLevel(lvlIdx); },
    async exec(st) {
      switch (st.name) {
        case 'left': case 'right': case 'back': case 'front': return clawMove(st.name, st.n);
        case 'down': return clawDown();
        case 'up': return clawUp();
        case 'open': return clawOpen();
        case 'close': return clawClose();
        case 'rotl': return rotate('left', st.n);
        case 'rotr': return rotate('right', st.n);
        case 'tout': return trolley('out', st.n);
        case 'tin': return trolley('in', st.n);
        case 'lower': return lower(st.n);
        case 'raise': return raise(st.n);
        case 'hook': return hook();
        case 'unhook': return unhook();
        case 'forward': return drive(st.n, 1);
        case 'backward': return drive(st.n, -1);
        case 'tl': return turn(-1);
        case 'tr': return turn(1);
        case 'drill': return drill();
        case 'wait': return waitTicks(st.n);
      }
    },
    async afterRun(res) {
      stage.want('front');
      if (!res.ok) return;
      const R = S.rover, left = S.bats.filter(b => !b.got).length;
      if (left) return sh.log('Program finished, but ' + left + ' batter' + (left > 1 ? 'ies are' : 'y is') + ' still out there.', 'warn');
      if (R.held || R.c !== L.goal[0] || R.r !== L.goal[1]) return sh.log('All batteries! Now Mr. Morris has to end on the Grow-Back Machine at (' + L.goal[0] + ', ' + L.goal[1] + ').', 'warn');
      const stars = res.lines <= L.par ? 3 : res.lines <= L.par + 6 ? 2 : 1;
      if (!progress[L.title] || stars > progress[L.title]) { progress[L.title] = stars; RA.store.set('impossible.progress', progress); }
      const last = lvlIdx === LEVELS.length - 1;
      if (last) {
        RA.sfx.big();
        await RA.tween(1600, k => { R.scale = 1 + k * 5; placeRover(); }, RA.ease.out);
      } else RA.sfx.win();
      sh.log('🎉 Level complete in ' + res.lines + ' lines, at tick ' + S.t + '!', 'ok');
      renderMission();
      const box = sh.modal(last
        ? `<div style="font-size:72px">🧪🎉</div><h2>You did the IMPOSSIBLE!</h2>
           <div style="font-size:38px;letter-spacing:4px">${'⭐'.repeat(stars)}<span style="opacity:.25">${'⭐'.repeat(3 - stars)}</span></div>
           <p>The Grow-Back Machine worked. Mr. Morris is back to full size, and he owes you one.</p>
           <p style="color:var(--dim)">Only true robot coders make it this far. Show Mr. Morris this screen!</p>
           <div class="acts"><button class="acc" data-close>Woo-hoo!</button></div>`
        : `<div style="font-size:64px">🧪</div><h2>Level complete!</h2>
           <div style="font-size:38px;letter-spacing:4px">${'⭐'.repeat(stars)}<span style="opacity:.25">${'⭐'.repeat(3 - stars)}</span></div>
           <p>Your program used <b>${res.lines}</b> lines. ${stars < 3 ? 'Can you do it in <b>' + L.par + '</b> or less?' : 'Mr. Morris is impressed!'}</p>
           <div class="acts"><button data-close>Stay here</button><button class="acc gonext">Next level &rarr;</button></div>`);
      const nx = box.querySelector('.gonext');
      if (nx) nx.onclick = () => { sh.closeModal(); sh.clearLog(); loadLevel(lvlIdx + 1); };
    },
    reset() { loadLevel(lvlIdx); }
  });

  const saved = Math.min(LEVELS.length - 1, RA.store.get('impossible.mission', 0));
  let startAt = 0; for (let i = 0; i <= saved; i++) if (unlocked(i)) startAt = i;
  loadLevel(startAt);
  sh.modal(`<div style="font-size:64px">🔬😱</div><h2>Mr. Morris has shrunk himself!</h2>
    <p>His shrink-ray experiment went wrong. Now he's tiny, riding a mini rover across the technology classroom.</p>
    <p>Use <b>the claw</b>, <b>the crane</b> and <b>the rover</b>, all in one program, to collect the batteries and get him to the <b>Grow-Back Machine</b>.</p>
    <p style="color:var(--dim)">Everything you did in the arcade, all at once. Every step is one tick of the clock. Good luck. You'll need it.</p>
    <div class="acts"><button class="acc" data-close>I'm ready</button></div>`);
  RA.debug = { LEVELS, load: loadLevel, state: () => S, unlockAll() { LEVELS.forEach(l => { if (!progress[l.title]) progress[l.title] = 1; }); renderMission(); } };
})();
