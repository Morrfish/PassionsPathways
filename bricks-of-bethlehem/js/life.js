/* Bethlehem Bricks: a living world.
   Every animal and every person in a level or town can be interacted with by pressing Use near them:
   - donkeys and camels can be RIDDEN (Use to climb on, Use again, Power or Swap to climb off): faster, single jump only
   - other animals can be petted (they hop, make their noise and show little hearts; the first pet of each gives a few studs)
   - town folk chat (a speech bubble, a wave, a few studs the first time)
   - wells give a drink (one heart back, once per well), trees shake down studs (once each), market stalls hand you a treat,
     campfires warm your hands
   Animals that wander also stop and look at you when you come close.
   It wraps W.animal, W.npc, W.well, W.olive, W.palm, W.stall and W.campfire, so every level and hub gets it automatically. */
(function (X) {
'use strict';
const T = THREE, PI = Math.PI, W = X.W, rnd = X.rnd;

// animals you can ride: seat height (top of the saddle) and speed multiplier
const RIDE = { donkey: { seat: 1.62, speed: 1.5, name: 'donkey' }, camel: { seat: 2.62, speed: 1.65, name: 'camel' } };
const SOUND = { sheep: 'baa', goat: 'baa', ox: 'clank', camel: 'roar', donkey: 'baa', dove: 'chime' };
const PET = {
  sheep: ['Baa! The sheep nuzzles {who}\'s hand.', 'The lamb wags its little tail.', '"The Lord is my shepherd, I shall not want." (Psalm 23)'],
  goat: ['The goat tries to nibble {who}\'s sleeve!', 'The goat bleats and does a happy hop.'],
  ox: ['The big ox gives a happy snort.', 'The ox leans in for a scratch behind the ears.'],
  camel: ['The camel blinks its long eyelashes at {who}.'],
  donkey: ['The donkey flicks its long ears.'],
  dove: ['The dove coos softly.', 'The dove fluffs up its white feathers.']
};
const ANIMAL_NAME = { sheep: 'sheep', goat: 'goat', ox: 'ox', camel: 'camel', donkey: 'donkey', dove: 'dove' };
const CHAT = [
  'Shalom! Peace be with you.', 'Fresh figs today, the sweetest in all the land!', 'Mind the edges, friend. The paths here are steep.',
  'My grandmother says the old promises will come true.', 'The well water is cold and sweet today.', 'I\'m off to the market for barley bread.',
  'What a beautiful day the Lord has made!', 'Have you seen my goat? She wanders off every morning.', 'I found a shiny stud in my sandal this morning!',
  'Psst... I heard there are treasures hidden around here.', 'Bless you, traveller.', 'Have you heard? People say a new teacher is coming.',
  'My father is a potter. Careful, those pots break easily!', 'The olives are nearly ready for the press.', 'Ride a donkey if your feet are tired. They don\'t mind!',
  'Welcome! Come in out of the sun.', 'Every sparrow is known to God, and so are you.', 'My little brother keeps climbing on the rooftops!',
  'The fishermen came in with full nets today.', 'Do you know the way to the well? Oh, it\'s right there!', 'Love your neighbour as yourself, that\'s what I say.'
];

// calmer words for the last week in Jerusalem and Easter (chapters 7 and 8), and a few people with their own lines
const CHAT_CALM = [
  'Peace be with you.', 'The Lord bless you and keep you.', 'Stay close to your friends.', 'Walk carefully, the city is crowded this week.',
  'God is near to those who are sad.', 'Have you heard what the Teacher said? Love one another.', 'Hope is like a lamp. Keep it lit.',
  'We remember the Passover this week.', 'Be gentle with each other today.', 'God keeps His promises.'
];
const OWN_LINES = {
  centurion: ['Truly, this man was the Son of God.'], soldier: ['Keep moving, citizen.', 'Orders are orders.'], templeguard: ['The temple gates close at sunset.'],
  magdalene: ['He knows my name. He always did.'], john: ['Love one another, as He loved us.'], arimathea: ['I gave my own tomb. It was the least I could do.'],
  nicodemus: ['He told me we must be born again. I think I understand now.'], pilate: ['What is truth?'], caiaphas: ['Hmph.'],
  peter: ['Follow Him, and you\'ll never be the same.'], jesusrisen: ['Peace be with you.']
};
function chatLine(o) {
  if (o.lines) return X.pick(o.lines);
  if (OWN_LINES[o.id]) return X.pick(OWN_LINES[o.id]);
  return X.pick(typeof X.G.level === 'number' && X.G.level >= 6 ? CHAT_CALM : CHAT);
}

let rides = []; // animals with a rider
function short(a) { return (a.def && (a.def.short || a.def.name)) || 'You'; }
function face(obj, x, z, k) { const want = Math.atan2(x - obj.position.x, z - obj.position.z); obj.rotation.y += ((want - obj.rotation.y + PI * 3) % (PI * 2) - PI) * Math.min(1, k); }

/* ---------------- registering the living things ---------------- */
const reset0 = W.reset;
W.reset = function (scene) {
  reset0.apply(this, arguments);
  W.animals = []; W.things = []; rides = []; bubbles.length = 0;
  W.updaters.push(lifeUpdate);
};
W.animals = []; W.things = [];

const animal0 = W.animal;
W.animal = function (kind, x, z, o) {
  o = Object.assign({}, o || {});
  const wander = o.wander; delete o.wander;
  const a = animal0(kind, x, z, o);
  a.home = new T.Vector3(x, o.y || 0, z); a.y = o.y || 0; a.wander = wander || 0; a.t = rnd(0, 9); a.hop = 0; a.pause = 0; a.petted = false;
  if (!(kind === 'dove' && o.fly)) W.animals.push(a);
  return a;
};
const npc0 = W.npc;
W.npc = function (id, x, y, z, yaw, o) { const n = npc0.apply(this, arguments); n.chatted = false; return n; };
// remember the meshes a scenery helper made, so trees can sway when shaken
function grab(fn, make) {
  return function () { const before = W.root.children.length; const r = fn.apply(this, arguments); const meshes = W.root.children.slice(before); make(arguments, meshes); return r; };
}
W.well = grab(W.well, (a, m) => W.things.push({ kind: 'well', pos: new T.Vector3(a[0], (a[2] && a[2].y) || 0, a[1]), r: 2.0 }));
W.olive = grab(W.olive, (a, m) => { if ((a[2] || 0) < -3) return; W.things.push({ kind: 'tree', tree: 'olive', pos: new T.Vector3(a[0], a[2] || 0, a[1]), r: 1.7, meshes: m }); });
W.palm = grab(W.palm, (a, m) => { if ((a[2] || 0) < -3) return; W.things.push({ kind: 'tree', tree: 'palm', pos: new T.Vector3(a[0], a[2] || 0, a[1]), r: 1.6, meshes: m }); });
W.stall = grab(W.stall, (a, m) => W.things.push({ kind: 'stall', pos: new T.Vector3(a[0], (a[4] && a[4].y) || 0, a[1]), r: 2.2 }));
W.campfire = grab(W.campfire, (a, m) => W.things.push({ kind: 'fire', pos: new T.Vector3(a[0], (a[2] && a[2].y) || 0, a[1]), r: 1.8 }));

// a town person who strolls about on the flat ground near (x, z) at height y, stopping now and then (and when you come to chat)
let strollN = 0;
W.stroll = function (id, x, y, z, r, o) {
  o = o || {};
  const n = W.npc(id, x, y, z, rnd(0, PI * 2), { key: 'stroll' + (strollN++) });
  n.anim = n.anim || {};
  const home = { x, z }, sp = o.speed || rnd(1.0, 1.5);
  let tx = x, tz = z, wait = rnd(0, 3);
  W.updaters.push(dt => {
    if (!n.f.root.parent) return;
    const ps = X.G.players ? X.G.players() : [];
    const close = ps.some(p => Math.hypot(p.pos.x - n.pos.x, p.pos.z - n.pos.z) < 2.2);
    if (close || bubbles.some(b => b.n === n)) { n.anim.speed = 0; return; }
    if (wait > 0) { wait -= dt; n.anim.speed = 0; return; }
    const dx = tx - n.pos.x, dz = tz - n.pos.z, d = Math.hypot(dx, dz);
    if (d < 0.3) {
      // pick a new spot on level ground, not too near the edge
      for (let k = 0; k < 8; k++) {
        const a = rnd(0, PI * 2), rr = rnd(1, r), px = home.x + Math.cos(a) * rr, pz = home.z + Math.sin(a) * rr;
        let ok = true;
        for (const [ox, oz] of [[0, 0], [0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]]) if (Math.abs(W.groundAt(px + ox, pz + oz, y + 0.4) - y) > 0.15) { ok = false; break; }
        // a straight walk there must stay on the same level ground too
        for (let t = 0.25; ok && t < 1; t += 0.25) if (Math.abs(W.groundAt(X.lerp(n.pos.x, px, t), X.lerp(n.pos.z, pz, t), y + 0.4) - y) > 0.15) ok = false;
        if (ok) { tx = px; tz = pz; break; }
      }
      wait = rnd(1, 4); return;
    }
    const step = Math.min(d, sp * dt);
    n.pos.x += dx / d * step; n.pos.z += dz / d * step;
    const want = Math.atan2(dx, dz), rot = n.f.root.rotation;
    rot.y += ((want - rot.y + PI * 3) % (PI * 2) - PI) * Math.min(1, dt * 6);
    n.anim.speed = sp;
  });
  return n;
};

/* ---------------- each frame ---------------- */
function lifeUpdate(dt) {
  const G = X.G, ps = G.players ? G.players() : [];
  W.animals.forEach(a => {
    if (a.rider) return;
    const g = a.g;
    // stop and look at a player who comes close
    const near = ps.find(p => !p.dead && Math.hypot(p.pos.x - g.position.x, p.pos.z - g.position.z) < 2.6 && Math.abs(p.pos.y - g.position.y) < 2);
    if (near && a.kind !== 'dove') { a.pause = Math.max(a.pause, 0.6); face(g, near.pos.x, near.pos.z, dt * 3); }
    if (a.pause > 0) a.pause -= dt;
    else if (a.wander) {
      a.t += dt * 0.25;
      const t = a.t, w = a.wander;
      g.position.x = a.home.x + Math.sin(t) * w; g.position.z = a.home.z + Math.sin(t * 0.7) * w * 0.7;
      g.rotation.y = Math.atan2(Math.cos(t), Math.cos(t * 0.7) * 0.7);
    }
    if (a.hop > 0) { a.hop = Math.max(0, a.hop - dt); g.position.y = a.y + Math.sin((1 - a.hop / 0.5) * PI) * 0.45; }
  });
  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i]; b.t -= dt;
    if (b.n) { b.sp.position.set(b.n.pos.x, b.n.pos.y + 2.55, b.n.pos.z); if (b.n.anim) b.n.anim.wave = b.t > 1.6; }
    b.sp.material.opacity = Math.min(1, b.t * 2);
    if (b.t <= 0) { W.root.remove(b.sp); b.sp.material.map.dispose(); if (b.n && b.n.anim) b.n.anim.wave = false; bubbles.splice(i, 1); }
  }
  W.things.forEach(t => { if (t.shake > 0) { t.shake -= dt; const k = Math.sin(t.shake * 40) * t.shake * 0.12; t.meshes.forEach(m => { if (m.userData.rx == null) m.userData.rx = m.rotation.z; m.rotation.z = m.userData.rx + k; }); } });
  // riders leave their animal when a cutscene starts, they fall, or they stop being played
  rides.slice().forEach(a => {
    const r = a.rider;
    if (!r || r.dead || G.mode !== 'play' || !(r.isPlayer || r === (G.p2Actor && G.p2Actor())) || G.party.indexOf(r) < 0) dismount(r, true);
  });
}

/* ---------------- speech bubbles ---------------- */
const bubbles = [];
function bubble(n, text) {
  bubbles.filter(b => b.n === n).forEach(b => { b.t = 0.01; });
  const c = document.createElement('canvas'); c.width = 512; c.height = 160;
  const g = c.getContext('2d');
  g.font = 'bold 30px Georgia, serif';
  const words = text.split(' '), lines = []; let line = '';
  words.forEach(w => { const tryL = line ? line + ' ' + w : w; if (g.measureText(tryL).width > 440 && line) { lines.push(line); line = w; } else line = tryL; });
  lines.push(line);
  const h = 30 + lines.length * 36;
  g.fillStyle = 'rgba(255,250,236,0.96)'; g.strokeStyle = '#5a4a2a'; g.lineWidth = 5;
  g.beginPath(); if (g.roundRect) g.roundRect(8, 8, 496, h, 26); else g.rect(8, 8, 496, h); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(236, 8 + h - 2); g.lineTo(256, Math.min(156, 8 + h + 26)); g.lineTo(276, 8 + h - 2); g.closePath(); g.fill();
  g.fillStyle = '#3a2a14'; g.textAlign = 'center'; g.textBaseline = 'top'; g.font = 'bold 30px Georgia, serif';
  lines.forEach((l, i) => g.fillText(l, 256, 22 + i * 36));
  const tex = new T.CanvasTexture(c);
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }));
  sp.scale.set(3.4, 3.4 * 160 / 512, 1); sp.renderOrder = 10; W.root.add(sp);
  bubbles.push({ sp, n, t: 3.6 });
}

/* ---------------- what is near the player ---------------- */
function rideable(an) {
  if (!RIDE[an.kind] || an.rider || !an.g.parent || !an.g.visible) return false;
  // never an animal that a puzzle uses (one standing next to a glowing task circle)
  return !(W.tasks || []).some(t => { const p = t.pos || t; return !t.done && Math.hypot(p.x - an.g.position.x, p.z - an.g.position.z) < 3.5; });
}
function nearest(a) {
  let best = null, bd = 1e9;
  const consider = (kind, obj, x, y, z, r) => { const d = Math.hypot(x - a.pos.x, z - a.pos.z); if (d < r && d < bd && Math.abs(y - a.pos.y) < 1.7) { bd = d; best = { kind, obj, d }; } };
  W.animals.forEach(an => { if (an.rider || !an.g.parent || !an.g.visible) return; const p = an.g.position; consider(rideable(an) ? 'ride' : 'pet', an, p.x, p.y, p.z, an.kind === 'camel' ? 2.4 : an.kind === 'ox' ? 2.2 : 1.8); });
  const party = new Set((X.G.party || []).map(m => m.f && m.f.root));
  Object.values(W.npcs || {}).forEach(n => { if (!n.f || !n.f.root.parent || !n.f.root.visible || party.has(n.f.root) || n.f.root.rotation.x) return; consider('chat', n, n.pos.x, n.pos.y, n.pos.z, 1.8); });
  W.things.forEach(t => consider(t.kind, t, t.pos.x, t.pos.y, t.pos.z, t.r));
  // a breakable pot right next to you wins, so Use still smashes pots
  if (best) for (const b of (W.breakables || [])) if (Math.hypot(b.pos.x - a.pos.x, b.pos.z - a.pos.z) < Math.min(1.2, best.d) && Math.abs(b.pos.y - a.pos.y) < 2) return null;
  return best;
}
function hint(a) {
  if (a.riding) return `Press <b>{use}</b> to climb off the ${a.riding.animal.kind}`;
  const n = nearest(a); if (!n) return '';
  const o = n.obj;
  switch (n.kind) {
    case 'ride': return `Press <b>{use}</b> to ride the ${o.kind}`;
    case 'pet': return `Press <b>{use}</b> to pet the ${ANIMAL_NAME[o.kind] || o.kind}`;
    case 'chat': return `Press <b>{use}</b> to talk${X.CHARS[o.id] ? ' to <b>' + X.CHARS[o.id].name + '</b>' : ''}`;
    case 'well': return `Press <b>{use}</b> to drink from the well`;
    case 'tree': return o.shaken ? '' : `Press <b>{use}</b> to shake the ${o.tree} tree`;
    case 'stall': return `Press <b>{use}</b> to visit the market stall`;
    case 'fire': return `Press <b>{use}</b> to warm your hands`;
  }
  return '';
}

/* ---------------- doing it ---------------- */
function use(a) {
  const G = X.G;
  if (a.riding) { dismount(a); return true; }
  const n = nearest(a); if (!n) return false;
  const o = n.obj, msg = (t) => G.message(t.replace('{who}', short(a)), 2.4);
  const at = o.g ? o.g.position : o.pos;
  a.yaw = Math.atan2(at.x - a.pos.x, at.z - a.pos.z); a.attackT = 0.28;
  switch (n.kind) {
    case 'ride': mount(a, o); break;
    case 'pet': {
      o.hop = 0.5; o.pause = 2.5; face(o.g, a.pos.x, a.pos.z, 1);
      X.sfx(SOUND[o.kind] || 'baa'); W.sparkle(new T.Vector3(at.x, at.y + 1.2, at.z), 0xff7aa8, 12);
      if (!o.petted) { o.petted = true; G.addStuds(25, at.clone().setY(at.y + 1)); }
      msg(X.pick(PET[o.kind] || ['It looks happy to see you.']));
      break;
    }
    case 'chat': {
      const name = X.CHARS[o.id] ? X.CHARS[o.id].name : '';
      o.f.root.rotation.y = Math.atan2(a.pos.x - o.pos.x, a.pos.z - o.pos.z);
      bubble(o, chatLine(o)); X.sfx('switch');
      if (o.anim) o.anim.wave = true; o.hop = 0.35;
      if (!o.chatted) { o.chatted = true; G.addStuds(20, o.pos.clone().setY(o.pos.y + 2)); }
      break;
    }
    case 'well': {
      X.sfx('pour'); W.sparkle(new T.Vector3(o.pos.x, o.pos.y + 1.2, o.pos.z), 0x6ab8ff, 16);
      if (!o.drunk && G.hp < G.maxHp) { o.drunk = true; G.hp = Math.min(G.maxHp, G.hp + 1); X.sfx('heart'); msg('{who} draws up a bucket of cool water. Ahh! One heart back.'); if (G.updateHearts) G.updateHearts(); }
      else msg('{who} draws up a bucket of cool, fresh water and takes a long drink.');
      break;
    }
    case 'tree': {
      o.shake = 0.6; X.sfx('whoosh');
      for (let i = 0; i < 8; i++) W.puff(new T.Vector3(o.pos.x + rnd(-1, 1), o.pos.y + 2.4 + rnd(0, 1), o.pos.z + rnd(-1, 1)), 0x5a8a3a, 0.25, 0.8, new T.Vector3(rnd(-1, 1), -1.5, rnd(-1, 1)));
      if (!o.shaken) { o.shaken = true; W.studBurst(new T.Vector3(o.pos.x, o.pos.y + 2.2, o.pos.z), 60); msg(o.tree === 'palm' ? 'Sweet dates tumble down from the palm!' : 'Olives (and a few studs!) rain down from the branches.'); }
      break;
    }
    case 'stall': {
      X.sfx('ding');
      if (!o.visited) { o.visited = true; G.addStuds(50, o.pos.clone().setY(o.pos.y + 1.5)); msg(X.pick(['The stall keeper hands {who} a ripe fig. "No charge, friend!"', '"Try a date, they\'re fresh from Jericho!"', '"Here, a warm barley loaf for the road."'])); }
      else msg(X.pick(['"Come back tomorrow, I\'ll have more!"', '"Shalom! Mind how you go."']));
      break;
    }
    case 'fire': X.sfx('fire'); W.sparkle(new T.Vector3(o.pos.x, o.pos.y + 0.8, o.pos.z), 0xffa040, 12); msg('{who} warms up by the crackling fire.'); break;
  }
  return true;
}
function mount(a, an) {
  const R = RIDE[an.kind];
  an.rider = a; rides.push(an);
  a.riding = { animal: an, speed: R.speed, lift: R.seat - (a.def.skirt ? 0.42 : 0.5) };
  a.pos.x = an.g.position.x; a.pos.z = an.g.position.z; a.pos.y = Math.max(a.pos.y, an.g.position.y); a.vel.set(0, 0, 0);
  a.yaw = an.g.rotation.y;
  X.sfx(SOUND[an.kind] || 'baa'); W.sparkle(new T.Vector3(a.pos.x, a.pos.y + 2, a.pos.z), 0xffe080, 10);
  if (!an.ridden) { an.ridden = true; X.G.message(`${short(a)} climbs onto the ${an.kind}! Press <b>{use}</b> to climb off.`, 3); }
}
function dismount(a, quiet) {
  if (!a || !a.riding) return;
  const an = a.riding.animal; a.riding = null;
  rides = rides.filter(r => r !== an); an.rider = null;
  // the animal stays where you left it (and wanders around its new spot); you hop off to the side
  an.home.set(an.g.position.x, an.g.position.y, an.g.position.z); an.y = an.g.position.y; an.pause = 1.5; an.t = 0;
  if (!quiet && !a.dead) {
    const sx = Math.cos(an.g.rotation.y), sz = -Math.sin(an.g.rotation.y);
    const nx = a.pos.x + sx * 1.3, nz = a.pos.z + sz * 1.3;
    if (W.groundAt(nx, nz, a.pos.y + 0.5) > a.pos.y - 1) { a.pos.x = nx; a.pos.z = nz; }
    a.vel.set(0, 4, 0); X.sfx('jump');
  }
  if (a.f) { a.f.body.position.y = 0; }
}
// keep the animal under its rider (called after the rider moves each frame)
function carry(a, dt) {
  const an = a.riding.animal, g = an.g;
  g.position.set(a.pos.x, a.pos.y, a.pos.z);
  g.rotation.y = a.f.root.rotation.y;
  const sp = Math.hypot(a.vel.x, a.vel.z);
  an.gait = (an.gait || 0) + dt * sp * 1.6;
  g.position.y += Math.abs(Math.sin(an.gait)) * Math.min(0.12, sp * 0.015);
  g.rotation.x = a.onGround ? Math.sin(an.gait * 2) * 0.03 : -0.15;
}

X.LIFE = { use, hint, mount, dismount, carry, nearest, RIDE };
})(window.XB);
