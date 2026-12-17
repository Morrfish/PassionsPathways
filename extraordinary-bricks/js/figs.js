/* Extraordinary Bricks: the brick figures (heroes, villains, clockwork men), their faces, hats, animation and portraits. */
(function (X) {
'use strict';
const T = THREE;
const SKIN = '#f3c9a0';

/* Every hero comes from a public-domain novel or story. */
X.CHARS = {
  quatermain: { name: 'Allan Quatermain', short: 'Quatermain', torso: '#4a2e1c', arms: '#5e3a22', legs: '#2e221a', skin: SKIN, hat: { type: 'tophatGog', color: '#4a2c1e' },
    face: { mustache: '#2a1a10', stubble: true, brows: '#2a1a10', angry: true, mouth: 'flat' }, art: 'duster', coat: { color: '#5e3a22', len: 0.1, cape: true }, hand: 'pistol', ability: 'rifle', color: '#d8b46a',
    power: 'Elephant Gun', powerText: 'Fires his rifle. Hits faraway enemies and shoots bullseye targets.',
    desc: 'The greatest hunter in Africa. He says he is retired. He is not very good at being retired.', book: "King Solomon's Mines, H. Rider Haggard (1885)" },
  nemo: { name: 'Captain Nemo', short: 'Nemo', torso: '#1a2442', legs: '#141a30', skin: '#c99068', hat: { type: 'captain', color: '#1a2442' },
    face: { beard: '#f2f2f2', mustache: '#f2f2f2', brows: '#e8e8e8', angry: true, mouth: 'flat' }, art: 'navy', coat: { color: '#1a2442', len: 0.3 }, hand: 'harpoon', ability: 'hook', color: '#4f86d8',
    power: 'Harpoon Hook', powerText: 'Hooks golden rings and yanks things down. The harpoon also hits enemies.',
    desc: 'Captain of the submarine Nautilus. Quiet, clever, and fond of very large engines.', book: 'Twenty Thousand Leagues Under the Seas, Jules Verne (1870)' },
  mina: { name: 'Mina Harker', short: 'Mina', torso: '#6e1830', legs: '#5a1226', skin: '#f6dcc6', skirt: true, hat: { type: 'feather', color: '#6a1a2c', hair: '#6a3a1c' },
    face: { lips: '#b01030', lashes: true, brows: '#5a3018', angry: true, mouth: 'smile' }, art: 'dress', hand: 'lantern', ability: 'glide', color: '#d8404f',
    power: 'Night Wings', powerText: 'Hold Jump in the air to glide across wide gaps. Power sends a swarm of bats.',
    desc: 'A brilliant scientist who once met a certain count from Transylvania. She came back with a few new talents.', book: 'Dracula, Bram Stoker (1897)' },
  griffin: { name: 'The Invisible Man', short: 'Griffin', torso: '#2c2c34', legs: '#1e1e24', skin: '#efe2cc', hat: { type: 'slick', color: '#24160e' },
    face: { mask: true, brows: '#24160e', mouth: 'flat' }, art: 'suit', cravat: '#8a8a92', scarf: '#8a1a22', hand: null, ability: 'invisible', color: '#9aa3b5',
    power: 'Vanish', powerText: 'Turns invisible. Watcher Eyes and clockwork men cannot see him.',
    desc: 'Hawley Griffin, a scientist who made himself invisible. Now he has to wear bandages just so people can find him.', book: 'The Invisible Man, H. G. Wells (1897)' },
  dorian: { name: 'Dorian Gray', short: 'Dorian', torso: '#16161a', legs: '#16161a', skin: '#f6d6b8', hat: { type: 'bowler', color: '#141416' },
    face: { monocle: true, mustache: '#2a1a10', brows: '#2a1a10', angry: true, mouth: 'flat' }, art: 'tux', cravat: '#111', coat: { color: '#16161a', len: 0.3 }, hand: 'cane', ability: 'fireproof', color: '#c9c9d6',
    power: 'Never Ages, Never Burns', powerText: 'Walks through fire without a scratch. His cane hits hard too.',
    desc: 'A young gentleman who has looked exactly the same for a very, very long time. Do not ask about the painting.', book: 'The Picture of Dorian Gray, Oscar Wilde (1890)' },
  jekyll: { name: 'Dr. Jekyll', short: 'Jekyll', torso: '#f2f0ea', legs: '#45454d', skin: SKIN, hat: { type: 'wildGog', color: '#ececec' },
    face: { glasses: true, brows: '#d8d8d8', mouth: 'smile' }, art: 'labcoat', cravat: '#1a5a5a', coat: { color: '#f2f0ea', len: 0.2 }, hand: 'potion', ability: 'hyde', color: '#8fd16a',
    power: 'The Formula', powerText: 'Drinks his potion to become Mr. Hyde, who smashes cracked bricks. Press Power again to change back.',
    desc: 'A polite doctor with a terrible secret. Actually, the secret is about eight feet tall.', book: 'Strange Case of Dr Jekyll and Mr Hyde, Robert Louis Stevenson (1886)' },
  hyde: { name: 'Mr. Hyde', short: 'Hyde', torso: '#5d5d66', legs: '#3f3f47', skin: '#b9a98e', hat: { type: 'wild', color: '#2b2b2b' },
    face: { angry: true, brows: '#2b2b2b', mouth: 'teeth' }, art: 'torn', hand: null, big: 1.6, ability: 'smash', color: '#8fd16a',
    power: 'Smash', powerText: 'Smashes cracked bricks and clobbers clockwork men.', desc: 'Dr. Jekyll after his medicine. Very big. Very grumpy.', book: '' },
  tom: { name: 'Tom Sawyer', short: 'Tom', torso: '#c9b994', legs: '#a8966c', skin: SKIN, hat: { type: 'pith', color: '#e6dcc0' },
    face: { freckles: true, brows: '#6a4020', mouth: 'grin' }, art: 'safari', satchel: true, hand: 'binoculars', ability: 'superjump', color: '#5aa0e8',
    power: 'Super Jump', powerText: 'Leaps way up onto high ledges that nobody else can reach.',
    desc: 'An American adventurer from the Mississippi with more nerve than sense and a jump like a jackrabbit.', book: 'The Adventures of Tom Sawyer, Mark Twain (1876)' },
  moriarty: { name: 'Professor Moriarty', short: 'Moriarty', torso: '#1d1d22', legs: '#1d1d22', skin: '#efd2b4', hat: { type: 'tophat', color: '#111' },
    face: { monocle: true, sideburns: '#8a8a8a', brows: '#666', mouth: 'grin' }, art: 'suit', cravat: '#a01020', hand: 'cane', ability: 'rifle', color: '#a01020',
    power: 'Cane Gun', powerText: 'His walking stick is also a gun. Of course it is.', desc: 'The Napoleon of Crime, secretly the masked Phantom, and secretly M too. Builder of clockwork armies. Terrible at losing.', book: 'The Final Problem, Arthur Conan Doyle (1893)' },
  moran: { name: 'Colonel Moran', short: 'Moran', torso: '#5e5232', legs: '#3d3524', skin: SKIN, hat: { type: 'cap', color: '#4a3f28' },
    face: { mustache: '#6e5236', brows: '#6e5236', mouth: 'flat' }, art: 'hunting', hand: 'rifle', ability: 'rifle', color: '#9a8a5a',
    power: 'Sniper Rifle', powerText: 'A crack shot, just like Quatermain.', desc: "Moriarty's right-hand man and the second-best shot in the Empire. It drives him mad.", book: 'The Adventure of the Empty House, Arthur Conan Doyle (1903)' },
  messenger: { name: 'The Ministry Man', short: 'Messenger', torso: '#6a6a70', legs: '#3a3a40', skin: SKIN, hat: { type: 'bowler', color: '#2a2a2a' },
    face: { mustache: '#5a3a20', brows: '#5a3a20', mouth: 'flat' }, art: 'suit', cravat: '#2a3a6a', hand: null, ability: 'none', color: '#6a6a70', power: '', powerText: '', desc: 'A very proper gentleman from the British government with a very improper request.', book: '' },
  m: { name: 'M', short: 'M', torso: '#3a3a44', legs: '#24242a', skin: '#efd2b4', hat: { type: 'side', color: '#d8d8d8' },
    face: { sideburns: '#d8d8d8', brows: '#bbbbbb', mouth: 'smirk' }, art: 'suit', cravat: '#5a1020', hand: 'cane', ability: 'none', color: '#5a1020', power: '', powerText: '', desc: 'The mysterious head of British Intelligence who gathers the League. Nobody knows his real name. Yet.', book: '' },
  prisoner: { name: 'Prisoner', short: 'Prisoner', torso: '#8a7a5a', legs: '#4a3a2a', skin: SKIN, hat: { type: 'cap', color: '#5a4a3a' },
    face: { beard: '#5a4a3a', brows: '#5a4a3a', mouth: 'smile' }, art: 'vest', hand: null, ability: 'none', color: '#8a7a5a', power: '', powerText: '', desc: 'A scientist kidnapped by the Phantom and forced to build his machines.', book: '' },
  sailor: { name: 'Nautilus Sailor', short: 'Sailor', torso: '#203a6e', legs: '#141c33', skin: '#c08a5a', hat: { type: 'turban', color: '#203a6e' },
    face: { mustache: '#1c1c1c', brows: '#1c1c1c', mouth: 'smile' }, art: 'navy', hand: null, ability: 'none', color: '#4f86d8', power: '', powerText: '', desc: "One of Captain Nemo's loyal crew.", book: '' },
  oldDorian: { name: 'Dorian Gray (at last)', short: 'Old Dorian', torso: '#16161a', legs: '#16161a', skin: '#a8a090', hat: { type: 'wild', color: '#e8e8e8' },
    face: { angry: true, brows: '#e8e8e8', mouth: 'teeth' }, art: 'suit', cravat: '#8a8a8a', hand: 'cane', ability: 'none', color: '#8a8a8a', power: '', powerText: '', desc: 'What Dorian really looks like.', book: '' },
  constable: { name: 'Clockwork Constable', short: 'Constable', torso: '#c39a3c', legs: '#8f6f25', skin: '#d8b24e', hat: { type: 'helmet', color: '#26264a' },
    face: { robot: true }, art: 'gears', hand: null, key: true, ability: 'none', color: '#c39a3c', power: 'Tick Tock', powerText: 'Just punches. Very politely.', desc: "One of Moriarty's wind-up policemen.", book: '' },
  rifleman: { name: 'Clockwork Rifleman', short: 'Rifleman', torso: '#8a6a2a', legs: '#5c461c', skin: '#cfa542', hat: { type: 'cap', color: '#3a2a10' },
    face: { robot: true }, art: 'gears', hand: 'rifle', key: true, ability: 'none', color: '#8a6a2a', power: '', powerText: '', desc: '', book: '' },
  brute: { name: 'Brass Brute', short: 'Brute', torso: '#9c7a2c', legs: '#6c521a', skin: '#c9a040', hat: { type: 'none' },
    face: { robot: true, angry: true }, art: 'gears', hand: null, key: true, big: 1.7, ability: 'none', color: '#9c7a2c', power: '', powerText: '', desc: '', book: '' }
};
X.HEROES = ['quatermain', 'tom', 'griffin', 'nemo', 'mina', 'jekyll', 'dorian'];

/* ---------- faces ---------- */
function faceTexture(def) {
  const f = def.face || {};
  return X.canvasTex(256, 72, (g) => {
    g.fillStyle = def.skin; g.fillRect(0, 0, 256, 72);
    const cx = 128;
    if (f.bandage) {
      g.strokeStyle = 'rgba(150,140,120,0.5)'; g.lineWidth = 2;
      for (let y = 4; y < 72; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + 5); g.stroke(); }
    }
    if (f.stubble) { g.fillStyle = 'rgba(60,40,20,0.18)'; g.beginPath(); g.ellipse(cx, 52, 30, 14, 0, 0, 7); g.fill(); }
    if (f.sideburns) { g.fillStyle = f.sideburns; g.fillRect(cx - 44, 10, 9, 34); g.fillRect(cx + 35, 10, 9, 34); }
    if (f.beard) {
      g.fillStyle = f.beard; g.beginPath(); g.moveTo(cx - 42, 18); g.quadraticCurveTo(cx - 40, 72, cx, 72); g.quadraticCurveTo(cx + 40, 72, cx + 42, 18);
      g.lineTo(cx + 30, 40); g.quadraticCurveTo(cx, 34, cx - 30, 40); g.closePath(); g.fill();
    }
    // eyes
    if (f.goggles) {
      [cx - 16, cx + 16].forEach(x => { g.fillStyle = '#5a4a30'; g.beginPath(); g.arc(x, 28, 13, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(x, 28, 10, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(x - 4, 24, 3, 0, 7); g.fill(); });
      g.fillStyle = '#5a4a30'; g.fillRect(cx - 4, 25, 8, 4);
    } else if (f.mask) {
      g.fillStyle = '#111'; g.beginPath(); g.moveTo(cx - 34, 22); g.quadraticCurveTo(cx, 14, cx + 34, 22); g.lineTo(cx + 30, 38); g.quadraticCurveTo(cx, 32, cx - 30, 38); g.closePath(); g.fill();
      g.fillRect(cx - 60, 23, 30, 6); g.fillRect(cx + 30, 23, 30, 6);
      [cx - 13, cx + 13].forEach(x => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 29, 6, 4, 0, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(x, 29, 2.6, 0, 7); g.fill(); });
    } else if (f.robot) {
      [cx - 14, cx + 14].forEach(x => { g.fillStyle = '#3a2a10'; g.beginPath(); g.arc(x, 28, 9, 0, 7); g.fill(); g.fillStyle = '#ff3a1a'; g.beginPath(); g.arc(x, 28, 6, 0, 7); g.fill(); g.fillStyle = '#ffd0a0'; g.beginPath(); g.arc(x - 2, 26, 2, 0, 7); g.fill(); });
      g.fillStyle = '#3a2a10'; for (let i = 0; i < 5; i++) g.fillRect(cx - 14 + i * 6, 48, 4, 8);
      g.strokeStyle = '#7a5a20'; g.lineWidth = 2; g.strokeRect(cx - 17, 45, 34, 14);
    } else {
      [cx - 13, cx + 13].forEach(x => { g.fillStyle = '#111'; g.beginPath(); g.ellipse(x, 29, 4, 5.5, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 1.5, 27, 1.5, 0, 7); g.fill(); });
      if (f.lashes) { g.strokeStyle = '#111'; g.lineWidth = 2; [cx - 13, cx + 13].forEach((x, i) => { g.beginPath(); g.moveTo(x - 5, 24); g.lineTo(x + 5 * (i ? 1.4 : -0.2), 21); g.stroke(); }); }
    }
    if (f.brows && !f.goggles) {
      g.strokeStyle = f.brows; g.lineWidth = f.angry ? 4 : 3;
      g.beginPath(); g.moveTo(cx - 20, f.angry ? 17 : 20); g.lineTo(cx - 7, f.angry ? 23 : 19); g.stroke();
      g.beginPath(); g.moveTo(cx + 20, f.angry ? 17 : 20); g.lineTo(cx + 7, f.angry ? 23 : 19); g.stroke();
    }
    if (f.glasses) { g.strokeStyle = '#333'; g.lineWidth = 2; [cx - 13, cx + 13].forEach(x => { g.beginPath(); g.arc(x, 29, 9, 0, 7); g.stroke(); }); g.beginPath(); g.moveTo(cx - 4, 28); g.lineTo(cx + 4, 28); g.stroke(); }
    if (f.monocle) { g.strokeStyle = '#d4a017'; g.lineWidth = 2.5; g.beginPath(); g.arc(cx + 13, 29, 9, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx + 21, 33); g.lineTo(cx + 30, 60); g.stroke(); }
    if (f.freckles) { g.fillStyle = '#b06a3a'; [[-20, 38], [-15, 41], [-22, 43], [20, 38], [15, 41], [22, 43]].forEach(p => { g.beginPath(); g.arc(cx + p[0], p[1], 1.3, 0, 7); g.fill(); }); }
    if (f.mustache) { g.fillStyle = f.mustache; g.beginPath(); g.ellipse(cx - 10, 42, 13, 4.5, -0.25, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx + 10, 42, 13, 4.5, 0.25, 0, 7); g.fill(); }
    // mouth
    g.lineCap = 'round';
    const m = f.mouth || 'smile';
    if (f.lips) { g.fillStyle = f.lips; g.beginPath(); g.ellipse(cx, 49, 7, 3.2, 0, 0, 7); g.fill(); }
    else if (m === 'smile') { g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.arc(cx, 40, 11, 0.35, Math.PI - 0.35); g.stroke(); }
    else if (m === 'grin') { g.fillStyle = '#111'; g.beginPath(); g.arc(cx, 42, 12, 0.1, Math.PI - 0.1); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx - 10, 43, 20, 4); }
    else if (m === 'smirk') { g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 9, 49); g.quadraticCurveTo(cx + 4, 52, cx + 11, 45); g.stroke(); }
    else if (m === 'flat') { g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 8, 50); g.lineTo(cx + 8, 50); g.stroke(); }
    else if (m === 'teeth') {
      g.fillStyle = '#111'; g.fillRect(cx - 14, 44, 28, 12); g.fillStyle = '#fff';
      for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(cx - 14 + i * 6, 44); g.lineTo(cx - 11 + i * 6, 49); g.lineTo(cx - 8 + i * 6, 44); g.fill(); g.beginPath(); g.moveTo(cx - 14 + i * 6, 56); g.lineTo(cx - 11 + i * 6, 52); g.lineTo(cx - 8 + i * 6, 56); g.fill(); }
    }
  }, false);
}

/* ---------- torso prints ---------- */
function torsoTexture(def) {
  return X.canvasTex(64, 64, (g) => {
    const c = def.torso; g.fillStyle = c; g.fillRect(0, 0, 64, 64);
    const dark = 'rgba(0,0,0,0.25)', light = 'rgba(255,255,255,0.25)';
    switch (def.art) {
      case 'safari':
        g.fillStyle = '#efe6cc'; g.beginPath(); g.moveTo(22, 0); g.lineTo(32, 16); g.lineTo(42, 0); g.fill();
        g.fillStyle = '#1a1a1a'; g.beginPath(); g.moveTo(30, 3); g.lineTo(34, 3); g.lineTo(34, 24); g.lineTo(32, 27); g.lineTo(30, 24); g.fill();
        g.fillStyle = dark; g.fillRect(10, 22, 14, 12); g.fillRect(40, 22, 14, 12); g.fillRect(31, 14, 2, 50);
        g.fillStyle = '#5a3a1a'; g.fillRect(0, 50, 64, 6); g.fillStyle = '#d4a017'; g.fillRect(29, 50, 6, 6);
        g.fillStyle = '#7a4a2a'; g.save(); g.translate(32, 32); g.rotate(-0.7); g.fillRect(-40, -3, 80, 5); g.restore();
        break;
      case 'navy':
        g.fillStyle = '#d4a017'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(22, 16 + i * 11, 2.6, 0, 7); g.fill(); g.beginPath(); g.arc(42, 16 + i * 11, 2.6, 0, 7); g.fill(); }
        g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.moveTo(18, 0); g.lineTo(28, 12); g.lineTo(22, 12); g.lineTo(12, 2); g.fill(); g.beginPath(); g.moveTo(46, 0); g.lineTo(36, 12); g.lineTo(42, 12); g.lineTo(52, 2); g.fill();
        g.fillStyle = '#d4a017';
        g.fillRect(0, 0, 14, 4); g.fillRect(50, 0, 14, 4);
        g.fillStyle = '#f2efe6'; g.beginPath(); g.moveTo(26, 0); g.lineTo(32, 10); g.lineTo(38, 0); g.fill();
        g.fillStyle = dark; g.fillRect(31, 10, 2, 54);
        break;
      case 'dress':
        g.fillStyle = '#f0e6e0'; g.beginPath(); g.moveTo(18, 0); g.lineTo(32, 20); g.lineTo(46, 0); g.fill();
        g.fillStyle = '#c01830'; g.beginPath(); g.moveTo(14, 0); g.lineTo(32, 14); g.lineTo(50, 0); g.lineTo(46, 0); g.lineTo(32, 9); g.lineTo(18, 0); g.fill();
        g.fillStyle = dark; g.beginPath(); g.moveTo(32, 20); g.lineTo(16, 64); g.lineTo(48, 64); g.fill();
        g.fillStyle = '#d4a017'; g.beginPath(); g.arc(32, 24, 3, 0, 7); g.fill();
        g.fillStyle = '#3a0a14'; g.fillRect(18, 42, 28, 22); g.strokeStyle = '#d8b060'; g.lineWidth = 1.2;
        for (let y = 44; y < 64; y += 5) { g.beginPath(); g.moveTo(28, y); g.lineTo(36, y + 4); g.moveTo(36, y); g.lineTo(28, y + 4); g.stroke(); }
        g.fillStyle = '#2a1a10'; g.fillRect(0, 40, 64, 3);
        break;
      case 'coat':
        g.fillStyle = dark; g.beginPath(); g.moveTo(16, 0); g.lineTo(30, 30); g.lineTo(30, 64); g.lineTo(34, 64); g.lineTo(34, 30); g.lineTo(48, 0); g.fill();
        g.fillStyle = '#8a1a1a'; g.fillRect(20, 0, 24, 8); g.fillRect(36, 6, 6, 22);
        g.fillStyle = '#222'; [20, 34, 48].forEach(y => { g.beginPath(); g.arc(38, y, 2, 0, 7); g.fill(); });
        break;
      case 'suit':
        g.fillStyle = '#f4f4f4'; g.beginPath(); g.moveTo(20, 0); g.lineTo(32, 36); g.lineTo(44, 0); g.fill();
        g.fillStyle = def.cravat || '#ddd'; g.beginPath(); g.moveTo(27, 2); g.lineTo(37, 2); g.lineTo(34, 18); g.lineTo(30, 18); g.fill();
        g.fillStyle = light; g.beginPath(); g.moveTo(18, 0); g.lineTo(28, 30); g.lineTo(24, 30); g.lineTo(14, 2); g.fill(); g.beginPath(); g.moveTo(46, 0); g.lineTo(36, 30); g.lineTo(40, 30); g.lineTo(50, 2); g.fill();
        g.fillStyle = '#d4a017'; g.fillRect(44, 34, 10, 2);
        break;
      case 'vest':
        g.fillStyle = '#f2f0ea'; g.fillRect(0, 0, 64, 64);
        g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.lineTo(22, 0); g.lineTo(30, 40); g.lineTo(28, 64); g.lineTo(0, 64); g.fill();
        g.beginPath(); g.moveTo(64, 0); g.lineTo(42, 0); g.lineTo(34, 40); g.lineTo(36, 64); g.lineTo(64, 64); g.fill();
        g.fillStyle = '#d4a017'; [30, 42, 54].forEach(y => { g.beginPath(); g.arc(37, y, 2, 0, 7); g.fill(); });
        g.fillStyle = '#5a2a10'; g.fillRect(27, 4, 10, 4);
        break;
      case 'torn':
        g.fillStyle = def.skin; g.beginPath(); g.moveTo(14, 0); g.lineTo(30, 44); g.lineTo(26, 54); g.lineTo(38, 50); g.lineTo(34, 44); g.lineTo(50, 0); g.fill();
        g.strokeStyle = 'rgba(60,40,20,0.6)'; g.lineWidth = 1.5; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(26 + i * 2, 14 + i % 3 * 6); g.lineTo(28 + i * 2, 20 + i % 3 * 6); g.stroke(); }
        g.fillStyle = dark; g.fillRect(4, 40, 8, 3); g.fillRect(50, 30, 9, 3);
        break;
      case 'gears':
        g.fillStyle = dark; g.fillRect(6, 6, 52, 52);
        g.fillStyle = '#e8c860';
        const gear = (x, y, r) => { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = i % 2 ? r : r * 0.75; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); g.fillStyle = '#3a2a10'; g.beginPath(); g.arc(x, y, r * 0.3, 0, 7); g.fill(); g.fillStyle = '#e8c860'; };
        gear(24, 26, 13); gear(44, 40, 9);
        g.fillStyle = '#3a2a10'; [[8, 8], [56, 8], [8, 56], [56, 56]].forEach(p => { g.beginPath(); g.arc(p[0], p[1], 2.5, 0, 7); g.fill(); });
        break;
      case 'duster': // open leather coat over a waistcoat, tie and watch chain
        g.fillStyle = '#e8e2d4'; g.beginPath(); g.moveTo(24, 0); g.lineTo(32, 12); g.lineTo(40, 0); g.fill();
        g.fillStyle = '#1a1a1a'; g.beginPath(); g.moveTo(29, 2); g.lineTo(35, 2); g.lineTo(34, 22); g.lineTo(32, 25); g.lineTo(30, 22); g.fill();
        g.fillStyle = '#2e1c12'; g.fillRect(20, 14, 24, 50);
        g.fillStyle = '#d4a017'; [30, 40, 50].forEach(y => { g.beginPath(); g.arc(32, y, 1.8, 0, 7); g.fill(); });
        g.strokeStyle = '#e8c040'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(22, 38); g.quadraticCurveTo(30, 48, 40, 38); g.stroke();
        g.fillStyle = def.arms || c; g.beginPath(); g.moveTo(0, 0); g.lineTo(22, 0); g.lineTo(18, 24); g.lineTo(22, 64); g.lineTo(0, 64); g.fill(); g.beginPath(); g.moveTo(64, 0); g.lineTo(42, 0); g.lineTo(46, 24); g.lineTo(42, 64); g.lineTo(64, 64); g.fill();
        g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.moveTo(22, 0); g.lineTo(14, 20); g.lineTo(19, 22); g.fill(); g.beginPath(); g.moveTo(42, 0); g.lineTo(50, 20); g.lineTo(45, 22); g.fill();
        g.fillStyle = '#3a2414'; g.fillRect(0, 54, 64, 4); g.fillStyle = '#d4a017'; g.fillRect(29, 53, 6, 6);
        break;
      case 'labcoat':
        g.fillStyle = '#3a4a5a'; g.beginPath(); g.moveTo(22, 0); g.lineTo(32, 26); g.lineTo(42, 0); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.moveTo(26, 0); g.lineTo(32, 8); g.lineTo(38, 0); g.fill();
        g.fillStyle = def.cravat || '#1a5a5a'; g.beginPath(); g.moveTo(24, 6); g.lineTo(32, 10); g.lineTo(40, 6); g.lineTo(40, 14); g.lineTo(32, 10); g.lineTo(24, 14); g.fill();
        g.fillStyle = 'rgba(0,0,0,0.15)'; g.beginPath(); g.moveTo(20, 0); g.lineTo(30, 30); g.lineTo(26, 30); g.lineTo(16, 2); g.fill(); g.beginPath(); g.moveTo(44, 0); g.lineTo(34, 30); g.lineTo(38, 30); g.lineTo(48, 2); g.fill();
        g.fillRect(31, 30, 2, 34); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.strokeRect(8, 38, 14, 10);
        g.fillStyle = '#c03030'; g.fillRect(10, 36, 2, 6); g.fillStyle = '#3050c0'; g.fillRect(14, 36, 2, 6);
        g.fillStyle = '#ccc'; [36, 48].forEach(y => { g.beginPath(); g.arc(36, y, 1.6, 0, 7); g.fill(); });
        break;
      case 'tux':
        g.fillStyle = '#f4f4f4'; g.beginPath(); g.moveTo(20, 0); g.lineTo(32, 40); g.lineTo(44, 0); g.fill();
        g.fillStyle = '#111'; g.beginPath(); g.moveTo(25, 4); g.lineTo(32, 8); g.lineTo(39, 4); g.lineTo(39, 12); g.lineTo(32, 8); g.lineTo(25, 12); g.fill();
        g.fillStyle = '#222'; [18, 26, 34].forEach(y => { g.beginPath(); g.arc(32, y, 1.4, 0, 7); g.fill(); });
        g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(18, 0); g.lineTo(29, 34); g.lineTo(25, 34); g.lineTo(14, 2); g.fill(); g.beginPath(); g.moveTo(46, 0); g.lineTo(35, 34); g.lineTo(39, 34); g.lineTo(50, 2); g.fill();
        g.fillStyle = '#f4f4f4'; g.fillRect(44, 14, 8, 3);
        break;
      case 'hunting':
        g.fillStyle = dark; g.fillRect(8, 30, 14, 12); g.fillRect(42, 30, 14, 12);
        g.fillStyle = '#3a2a14'; g.save(); g.translate(32, 32); g.rotate(0.7); g.fillRect(-40, -4, 80, 7); g.restore();
        g.fillStyle = '#d4a017'; for (let i = 0; i < 5; i++) g.fillRect(16 + i * 7, 18 + i * 7, 3, 5);
        break;
    }
  }, false);
}

/* ---------- shared figure geometry ---------- */
const G = {};
function geo() {
  if (G.leg) return G;
  const FG = window.XB_FIGGEO;
  if (FG) { // the Blender-modelled parts
    const build = d => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(d.p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(d.n, 3));
      if (d.u) g.setAttribute('uv', new T.Float32BufferAttribute(d.u, 2));
      g.setIndex(d.i); d.g.forEach(r => g.addGroup(r[0], r[1], r[2])); g.computeBoundingSphere();
      return g;
    };
    ['leg', 'foot', 'hip', 'torso', 'arm', 'hand', 'neck', 'head', 'headStud', 'skirt'].forEach(k => { G[k] = build(FG[k]); });
    return G;
  }
  G.leg = new T.BoxGeometry(0.21, 0.42, 0.25); G.leg.translate(0, -0.21, 0);
  G.foot = new T.BoxGeometry(0.21, 0.1, 0.31); G.foot.translate(0, -0.47, 0.03);
  G.hip = new T.BoxGeometry(0.46, 0.12, 0.25);
  const t = new T.BoxGeometry(0.46, 0.5, 0.25); const p = t.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setX(i, p.getX(i) * 0.8);
  t.computeVertexNormals(); G.torso = t;
  G.arm = new T.BoxGeometry(0.12, 0.34, 0.14); G.arm.translate(0, -0.15, 0);
  G.hand = new T.CylinderGeometry(0.055, 0.055, 0.1, 10); G.hand.translate(0, -0.36, 0.04);
  G.neck = new T.CylinderGeometry(0.07, 0.07, 0.06, 10);
  G.head = new T.CylinderGeometry(0.155, 0.155, 0.27, 24);
  G.headStud = new T.CylinderGeometry(0.085, 0.085, 0.05, 14);
  G.skirt = new T.CylinderGeometry(0.2, 0.31, 0.58, 10);
  return G;
}

function hatMesh(h, skin) {
  const g = new T.Group(); if (!h || h.type === 'none') return g;
  const m = X.mat(h.color, 'shiny');
  const add = (geom, x, y, z, mat) => { const me = new T.Mesh(geom, mat || m); me.position.set(x || 0, y || 0, z || 0); me.castShadow = true; g.add(me); return me; };
  const cap = (r, len) => new T.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, Math.PI * (len || 0.5));
  switch (h.type) {
    case 'pith': add(new T.CylinderGeometry(0.17, 0.17, 0.08, 18, 1, true), 0, -0.04, -0.02, X.mat('#5a3418')).scale.set(1, 1, 0.9); add(cap(0.2), 0, 0.04, 0).scale.set(1, 0.85, 1.1); add(new T.CylinderGeometry(0.27, 0.27, 0.025, 20), 0, 0.04, 0.01).scale.set(1, 1, 1.12); add(new T.CylinderGeometry(0.2, 0.2, 0.04, 20), 0, 0.07, 0, X.mat('#5a3a1a')); break;
    case 'turban': add(cap(0.19, 0.55), 0, 0.0, 0).scale.set(1, 1.1, 1); add(new T.TorusGeometry(0.16, 0.05, 8, 20), 0, 0.03, 0).rotation.x = Math.PI / 2; add(new T.SphereGeometry(0.035, 8, 8), 0, 0.1, 0.18, X.mat('#d0102a', 'shiny')); break;
    case 'bun': add(cap(0.168, 0.55), 0, -0.02, 0); add(new T.BoxGeometry(0.3, 0.2, 0.08), 0, -0.1, -0.12); add(new T.SphereGeometry(0.085, 12, 10), 0, 0.08, -0.15); break;
    case 'bowler': add(cap(0.175), 0, 0.03, 0).scale.set(1, 0.9, 1); add(new T.CylinderGeometry(0.235, 0.235, 0.02, 20), 0, 0.03, 0); break;
    case 'slick': add(cap(0.167, 0.48), 0, -0.01, 0); add(new T.BoxGeometry(0.29, 0.16, 0.07), 0, -0.08, -0.12); add(new T.SphereGeometry(0.06, 10, 8), 0.05, 0.12, 0.1).scale.set(1.6, 0.6, 1); break;
    case 'side': add(cap(0.167, 0.45), 0, -0.01, 0); add(new T.BoxGeometry(0.29, 0.14, 0.07), 0, -0.07, -0.12); break;
    case 'wild': add(cap(0.172, 0.55), 0, -0.02, 0); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const c = add(new T.ConeGeometry(0.05, 0.16, 6), Math.cos(a) * 0.11, 0.09, Math.sin(a) * 0.11 - 0.02); c.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); } break;
    case 'cowboy': add(new T.CylinderGeometry(0.3, 0.3, 0.025, 22), 0, 0.03, 0).scale.set(1, 1, 0.9); add(new T.CylinderGeometry(0.14, 0.165, 0.16, 18), 0, 0.12, 0); add(new T.CylinderGeometry(0.168, 0.168, 0.03, 18), 0, 0.06, 0, X.mat('#3a2010')); break;
    case 'tophat': add(new T.CylinderGeometry(0.24, 0.24, 0.02, 22), 0, 0.03, 0); add(new T.CylinderGeometry(0.15, 0.15, 0.32, 20), 0, 0.2, 0); add(new T.CylinderGeometry(0.152, 0.152, 0.05, 20), 0, 0.07, 0, X.mat('#7a1020')); break;
    case 'helmet': add(cap(0.18, 0.5), 0, 0.03, 0).scale.set(1, 1.7, 1.05); add(new T.CylinderGeometry(0.21, 0.21, 0.02, 20), 0, 0.03, 0); add(new T.SphereGeometry(0.035, 8, 8), 0, 0.34, 0); add(new T.CircleGeometry(0.045, 8), 0, 0.15, 0.17, X.mat('#e8c860', 'shiny')); break;
    case 'tophatGog': {
      add(new T.CylinderGeometry(0.27, 0.27, 0.025, 24), 0, 0.03, 0).scale.set(1, 1, 0.95);
      add(new T.CylinderGeometry(0.17, 0.155, 0.34, 22), 0, 0.21, 0);
      add(new T.CylinderGeometry(0.158, 0.158, 0.06, 22), 0, 0.08, 0, X.mat('#24160e'));
      const brass = X.mat('#c8962a', 'shiny'), lens = X.mat('#8a5a1a', 'glass');
      [-0.065, 0.065].forEach(x => { const r = add(new T.CylinderGeometry(0.055, 0.055, 0.06, 14), x, 0.15, 0.15, brass); r.rotation.x = Math.PI / 2; const l = add(new T.CircleGeometry(0.042, 14), x, 0.15, 0.182, lens); });
      add(new T.CylinderGeometry(0.22, 0.22, 0.12, 20), 0, -0.06, -0.02, X.mat('#24160e')).scale.set(1, 1, 0.8);
      break;
    }
    case 'captain': {
      add(new T.CylinderGeometry(0.2, 0.17, 0.13, 22), 0, 0.09, 0).scale.set(1, 1, 1.05);
      add(new T.CylinderGeometry(0.172, 0.172, 0.04, 22), 0, 0.04, 0, X.mat('#111'));
      add(new T.BoxGeometry(0.26, 0.02, 0.1), 0, 0.03, 0.18, X.mat('#111', 'shiny')).rotation.x = 0.25;
      const gold = X.mat('#e0b030', 'shiny');
      add(new T.BoxGeometry(0.012, 0.06, 0.01), 0, 0.1, 0.19, gold); add(new T.BoxGeometry(0.05, 0.01, 0.01), 0, 0.12, 0.19, gold);
      add(new T.TorusGeometry(0.022, 0.006, 4, 10, Math.PI), 0, 0.075, 0.19, gold).rotation.z = Math.PI;
      add(new T.CylinderGeometry(0.205, 0.205, 0.015, 22), 0, 0.075, 0, gold);
      add(new T.CylinderGeometry(0.17, 0.17, 0.1, 18), 0, -0.07, -0.03, X.mat('#ececec')).scale.set(1, 1, 0.8);
      break;
    }
    case 'feather': {
      const hair = X.mat(h.hair || '#6a3a1c', 'shiny');
      add(cap(0.168, 0.55), 0, -0.02, 0, hair);
      [[-0.15, -0.06, 0.04], [0.15, -0.06, 0.04], [-0.14, -0.14, 0.02], [0.14, -0.14, 0.02], [-0.1, -0.08, -0.12], [0.1, -0.08, -0.12], [0, -0.1, -0.15], [-0.06, -0.2, -0.13], [0.06, -0.2, -0.13], [-0.16, -0.22, -0.02], [0.16, -0.22, -0.02]]
        .forEach(p => add(new T.SphereGeometry(0.058, 10, 8), p[0], p[1], p[2], hair));
      add(new T.CylinderGeometry(0.3, 0.3, 0.025, 24), 0, 0.07, -0.01).rotation.x = -0.12;
      add(new T.CylinderGeometry(0.14, 0.17, 0.13, 20), 0, 0.14, -0.02);
      add(new T.CylinderGeometry(0.172, 0.172, 0.035, 20), 0, 0.1, -0.02, X.mat('#3a0a14'));
      const fe = X.mat('#b01828', 'shiny');
      [[0.1, 0.32, -0.08, 0.5], [0.06, 0.3, -0.12, 0.25], [0.14, 0.28, -0.05, 0.75]].forEach(p => { const c = add(new T.ConeGeometry(0.035, 0.3, 6), p[0], p[1], p[2], fe); c.rotation.set(-0.5, 0, -p[3]); c.scale.set(1.4, 1, 0.5); });
      add(new T.SphereGeometry(0.04, 8, 8), 0.12, 0.17, 0.05, X.mat('#e8c0c8', 'shiny'));
      break;
    }
    case 'wildGog': {
      add(cap(0.172, 0.5), 0, -0.02, 0);
      for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2; const c = add(new T.ConeGeometry(0.055, 0.2, 6), Math.cos(a) * 0.12, 0.06 + (i % 2) * 0.03, Math.sin(a) * 0.12 - 0.03); c.rotation.set(Math.sin(a) * 1.0, 0, -Math.cos(a) * 1.0); }
      add(new T.ConeGeometry(0.05, 0.18, 6), 0, 0.17, -0.02).rotation.x = -0.3;
      [-0.16, 0.16].forEach(x => add(new T.BoxGeometry(0.05, 0.16, 0.14), x, -0.08, -0.02));
      const brass = X.mat('#8a6a3a', 'shiny'), lens = X.mat('#9ad8e8', 'glass');
      add(new T.TorusGeometry(0.17, 0.014, 6, 24), 0, 0.03, 0).rotation.x = Math.PI / 2;
      [-0.06, 0.06].forEach(x => { const r = add(new T.CylinderGeometry(0.048, 0.048, 0.05, 14), x, 0.04, 0.155, brass); r.rotation.x = Math.PI / 2 - 0.4; add(new T.CircleGeometry(0.036, 14), x, 0.052, 0.18, lens).rotation.x = -0.4; });
      break;
    }
    case 'cap': add(cap(0.172, 0.4), 0, 0.02, 0).scale.set(1, 0.7, 1.05); add(new T.BoxGeometry(0.24, 0.02, 0.12), 0, 0.03, 0.18); break;
  }
  return g;
}

function itemMesh(type) {
  const g = new T.Group(); if (!type) return g;
  const add = (geom, color, x, y, z) => { const me = new T.Mesh(geom, X.mat(color, 'shiny')); me.position.set(x, y, z); me.castShadow = true; g.add(me); return me; };
  if (type === 'rifle') { add(new T.BoxGeometry(0.05, 0.05, 0.9), '#2a2a2a', 0, 0, 0.18); add(new T.BoxGeometry(0.07, 0.11, 0.32), '#6b3e1e', 0, -0.03, -0.18); add(new T.BoxGeometry(0.06, 0.06, 0.4), '#6b3e1e', 0, -0.02, 0.2); }
  if (type === 'harpoon') { add(new T.BoxGeometry(0.08, 0.08, 0.6), '#3a4a5a', 0, 0, 0.12); add(new T.ConeGeometry(0.05, 0.16, 8), '#d0d0d0', 0, 0, 0.5).rotation.x = Math.PI / 2; add(new T.BoxGeometry(0.04, 0.12, 0.06), '#222', 0, -0.08, -0.05); }
  if (type === 'cane') { add(new T.CylinderGeometry(0.02, 0.02, 0.7, 8), '#111', 0, -0.25, 0.04); add(new T.SphereGeometry(0.04, 10, 8), '#e0e0e0', 0, 0.1, 0.04); }
  if (type === 'pistol') {
    add(new T.CylinderGeometry(0.035, 0.045, 0.34, 10), '#b8862a', 0, 0.02, 0.2).rotation.x = Math.PI / 2;
    add(new T.CylinderGeometry(0.055, 0.055, 0.04, 10), '#d8a840', 0, 0.02, 0.37).rotation.x = Math.PI / 2;
    add(new T.BoxGeometry(0.06, 0.08, 0.12), '#5a3a1a', 0, 0.0, 0.03); add(new T.BoxGeometry(0.05, 0.14, 0.06), '#5a3a1a', 0, -0.07, -0.03);
    add(new T.TorusGeometry(0.03, 0.008, 4, 10), '#b8862a', 0, -0.03, 0.07).rotation.y = Math.PI / 2;
    const glow = new T.Mesh(new T.SphereGeometry(0.035, 8, 8), new T.MeshBasicMaterial({ color: 0xffc040 })); glow.position.set(0, 0.02, 0.4); g.add(glow);
  }
  if (type === 'lantern') {
    add(new T.CylinderGeometry(0.06, 0.07, 0.025, 10), '#8a6a2a', 0, -0.06, 0.05); add(new T.ConeGeometry(0.07, 0.06, 10), '#8a6a2a', 0, 0.12, 0.05);
    const gl = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.14, 10), new T.MeshBasicMaterial({ color: 0xffd060 })); gl.position.set(0, 0.03, 0.05); g.add(gl);
    [0, 1, 2, 3].forEach(i => add(new T.BoxGeometry(0.012, 0.16, 0.012), '#5a4a2a', Math.cos(i * Math.PI / 2) * 0.06, 0.03, 0.05 + Math.sin(i * Math.PI / 2) * 0.06));
    add(new T.TorusGeometry(0.04, 0.008, 4, 10), '#5a4a2a', 0, 0.18, 0.05);
    g.position.y = -0.12;
  }
  if (type === 'binoculars') {
    [-0.045, 0.045].forEach(x => { add(new T.CylinderGeometry(0.035, 0.04, 0.16, 10), '#1a1a1a', x, 0.02, 0.08).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(0.042, 0.042, 0.02, 10), '#b8862a', x, 0.02, 0.165).rotation.x = Math.PI / 2; });
    add(new T.BoxGeometry(0.06, 0.03, 0.05), '#333', 0, 0.02, 0.06);
  }
  if (type === 'potion') {
    const liq = new T.Mesh(new T.ConeGeometry(0.075, 0.13, 12), new T.MeshBasicMaterial({ color: 0x5aff3a })); liq.position.set(0, 0.03, 0.05); g.add(liq);
    add(new T.CylinderGeometry(0.022, 0.022, 0.09, 8), '#cfe', 0, 0.13, 0.05); add(new T.CylinderGeometry(0.026, 0.026, 0.02, 8), '#8a5a2a', 0, 0.18, 0.05);
  }
  return g;
}

/* build a figure. Its feet are at y=0 and it faces +z. */
X.makeFig = function (id, opts) {
  opts = opts || {};
  const def = typeof id === 'string' ? X.CHARS[id] : id;
  const g0 = geo();
  const root = new T.Group();
  const body = new T.Group(); root.add(body);
  const mats = [];
  const M = (c, kind) => { const m = X.mat(c, kind || 'shiny').clone(); mats.push(m); return m; };
  const legM = M(def.legs), torsoM = M(def.torso), skinM = M(def.skin), hipM = M(def.legs);
  const mesh = (geom, mat, parent, x, y, z) => { const me = new T.Mesh(geom, mat); me.position.set(x || 0, y || 0, z || 0); me.castShadow = true; (parent || body).add(me); return me; };
  const f = { def, id: typeof id === 'string' ? id : def.id, root, body, mats };
  // legs
  f.legL = new T.Group(); f.legR = new T.Group();
  f.legL.position.set(-0.115, 0.52, 0); f.legR.position.set(0.115, 0.52, 0);
  if (def.skirt) {
    mesh(g0.skirt, legM, body, 0, 0.29, 0);
  } else {
    body.add(f.legL, f.legR);
    [f.legL, f.legR].forEach(l => { mesh(g0.leg, legM, l); mesh(g0.foot, legM, l); });
  }
  mesh(g0.hip, hipM, body, 0, 0.57, 0);
  // torso with its print on the front
  const tt = torsoTexture(def);
  const front = new T.MeshPhongMaterial({ map: tt, shininess: 40 }); mats.push(front);
  f.torso = new T.Mesh(g0.torso, [torsoM, torsoM, torsoM, torsoM, front, torsoM]); f.torso.position.y = 0.88; f.torso.castShadow = true; body.add(f.torso);
  if (def.key) { const k = new T.Group(); const km = M('#e8c860'); mesh(new T.CylinderGeometry(0.025, 0.025, 0.18, 8), km, k, 0, 0, -0.09).rotation.x = Math.PI / 2; mesh(new T.TorusGeometry(0.08, 0.025, 6, 12), km, k, 0, 0, -0.2); k.position.set(0, 0.92, -0.12); body.add(k); f.key = k; }
  // arms
  f.armL = new T.Group(); f.armR = new T.Group();
  f.armL.position.set(-0.27, 1.06, 0); f.armR.position.set(0.27, 1.06, 0);
  f.armL.rotation.z = -0.12; f.armR.rotation.z = 0.12;
  body.add(f.armL, f.armR);
  const armM = def.arms ? M(def.arms) : (def.coat ? M(def.coat.color) : torsoM);
  [f.armL, f.armR].forEach(a => { mesh(g0.arm, armM, a); mesh(g0.hand, skinM, a); });
  if (def.coat) { // coat tails hang from the waist; the long ones flap as you walk
    const cm = M(def.coat.color), len = 0.62 - def.coat.len;
    f.tails = [];
    [[-0.14, 0], [0.14, 0], [0, 1]].forEach(([x, back]) => {
      const t = new T.Group(); t.position.set(x, 0.62, back ? -0.13 : 0.125); body.add(t);
      const w = back ? 0.47 : 0.17, gm = new T.BoxGeometry(w, len, 0.035); gm.translate(0, -len / 2, 0);
      mesh(gm, cm, t); t.userData.back = back; f.tails.push(t);
    });
    if (def.coat.cape) {
      const cp = new T.Group(); cp.position.set(0, 1.14, -0.13); body.add(cp);
      const cg = new T.BoxGeometry(0.6, 0.62, 0.04); cg.translate(0, -0.31, -0.02); mesh(cg, cm, cp);
      const sh = new T.BoxGeometry(0.62, 0.06, 0.34); mesh(sh, cm, body, 0, 1.12, 0);
      f.cape = cp;
    }
  }
  if (def.scarf) { const sm = M(def.scarf); mesh(new T.TorusGeometry(0.1, 0.045, 8, 16), sm, body, 0, 1.15, 0).rotation.x = Math.PI / 2; const e = mesh(new T.BoxGeometry(0.08, 0.26, 0.03), sm, body, 0.08, 1.0, 0.14); e.rotation.z = 0.15; }
  if (def.satchel) { const bm = M('#6a4a2a'); mesh(new T.BoxGeometry(0.06, 0.16, 0.2), bm, body, -0.27, 0.6, 0.02); }
  const item = itemMesh(def.hand); item.position.set(0, -0.37, 0.05); f.armR.add(item); f.item = item;
  // head
  mesh(g0.neck, skinM, body, 0, 1.15, 0);
  f.head = new T.Group(); f.head.position.y = 1.32; body.add(f.head);
  const faceM = new T.MeshPhongMaterial({ map: faceTexture(def), shininess: 30 }); mats.push(faceM);
  const hm = new T.Mesh(g0.head, [faceM, skinM, skinM]); hm.rotation.y = Math.PI; hm.castShadow = true; f.head.add(hm);
  mesh(g0.headStud, skinM, f.head, 0, 0.16, 0);
  const hat = hatMesh(def.hat, def.skin); hat.position.y = 0.13; f.head.add(hat);
  hat.traverse(o => { if (o.material) { o.material = o.material.clone(); mats.push(o.material); } });
  item.traverse(o => { if (o.material) { o.material = o.material.clone(); mats.push(o.material); } });
  if (f.key) f.key.traverse(o => { if (o.material && mats.indexOf(o.material) < 0) mats.push(o.material); });
  if (def.big) { root.scale.setScalar(def.big); f.torso.scale.x = 1.15; f.armL.position.x = -0.3; f.armR.position.x = 0.3; }
  f.scale = def.big || 1;
  f.t = Math.random() * 10;
  return f;
};

X.setFigOpacity = function (f, o) {
  f.mats.forEach(m => { m.transparent = o < 1; m.opacity = o; m.depthWrite = o >= 1; });
};
X.tintFig = function (f, hex, amt) {
  f.mats.forEach(m => { if (m.emissive) m.emissive.setHex(hex); if (m.emissiveIntensity !== undefined) m.emissiveIntensity = amt; });
};

/* pose the figure. s = {speed, air, attack (0..1), glide, cheer, stun} */
X.animFig = function (f, s, dt) {
  f.t += dt;
  const sp = Math.min(1, (s.speed || 0) / 6);
  const w = Math.sin(f.t * 13) * sp;
  let lL = w * 0.8, lR = -w * 0.8, aL = -w * 0.7, aR = w * 0.7, az = 0.12;
  let bob = Math.abs(Math.cos(f.t * 13)) * 0.05 * sp;
  if (s.air) { lL = -0.7; lR = 0.4; aL = -2.6; aR = -2.4; bob = 0; }
  if (s.glide) { aL = 0; aR = 0; az = 1.45; lL = 0.3; lR = 0.3; }
  if (s.cheer) { aL = -2.9; aR = -2.9; bob = Math.abs(Math.sin(f.t * 8)) * 0.15; }
  if (s.aim) { aR = -1.5; }
  if (s.attack > 0) { const p = s.attack; aR = -2.4 * Math.sin(p * Math.PI) - 0.3; if (s.big) aL = -2.0 * Math.sin(p * Math.PI); }
  if (s.stun) { aL = -0.3; aR = -0.3; f.body.rotation.z = Math.sin(f.t * 4) * 0.15; } else f.body.rotation.z = 0;
  if (!s.speed && !s.air && !s.attack && !s.cheer) { bob = Math.sin(f.t * 2) * 0.01; aL = Math.sin(f.t * 1.5) * 0.05; aR = -aL; }
  const k = Math.min(1, dt * 18);
  f.legL.rotation.x += (lL - f.legL.rotation.x) * k; f.legR.rotation.x += (lR - f.legR.rotation.x) * k;
  f.armL.rotation.x += (aL - f.armL.rotation.x) * k; f.armR.rotation.x += (aR - f.armR.rotation.x) * k;
  f.armL.rotation.z += (-az - f.armL.rotation.z) * k; f.armR.rotation.z += (az - f.armR.rotation.z) * k;
  f.body.position.y = bob;
  if (f.tails) { const fl = s.air ? 0.6 : sp * 0.45 + Math.abs(w) * 0.2; f.tails.forEach(t => { const target = t.userData.back ? fl : -Math.max(Math.abs(lL), Math.abs(lR)) * 0.5; t.rotation.x += (target * (t.userData.back ? 1 : 1) - t.rotation.x) * k; }); }
  if (f.cape) f.cape.rotation.x += ((s.air ? 0.8 : sp * 0.5 + Math.abs(w) * 0.1) - f.cape.rotation.x) * k;
  if (f.key) f.key.rotation.z += dt * 3;
};

/* draw each character's portrait once, for the HUD, menus and hint icons */
X.portraits = {}; X.portraitTex = {};
X.makePortraits = function () {
  const size = 160;
  let r;
  try { r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (e) { return; }
  r.setSize(size, size); r.setPixelRatio(1);
  const sc = new T.Scene();
  sc.add(new T.HemisphereLight(0xffffff, 0x554433, 0.75));
  const dl = new T.DirectionalLight(0xffffff, 0.75); dl.position.set(2, 3, 4); sc.add(dl);
  const cam = new T.PerspectiveCamera(30, 1, 0.1, 20);
  Object.keys(X.CHARS).forEach(id => {
    const f = X.makeFig(id);
    const s = f.scale;
    sc.add(f.root);
    cam.position.set(0.55 * s, 1.35 * s, 2.0 * s); cam.lookAt(0, 1.12 * s, 0);
    f.root.rotation.y = 0.25;
    r.render(sc, cam);
    const c = document.createElement('canvas'); c.width = c.height = size;
    c.getContext('2d').drawImage(r.domElement, 0, 0);
    X.portraits[id] = c.toDataURL();
    const t = new T.CanvasTexture(c); X.portraitTex[id] = t;
    sc.remove(f.root);
  });
  r.dispose(); try { r.forceContextLoss(); } catch (e) {}
};
})(window.XB);
