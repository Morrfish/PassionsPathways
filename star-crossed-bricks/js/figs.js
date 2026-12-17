/* Star-Crossed Bricks: the brick figures, their faces, hats, animation and portraits. */
(function (X) {
'use strict';
const T = THREE;
const SKIN = '#f3c9a0';

/* Characters from William Shakespeare's Romeo and Juliet (1597). Montagues wear blue, Capulets wear red. */
const MON = '#2a4a9a', CAP = '#a01a2a', GOLD = '#d4a017';
X.CHARS = {
  romeo: { name: 'Romeo Montague', short: 'Romeo', torso: '#1c2a5a', legs: '#1a2040', skin: SKIN, hat: { type: 'curls', color: '#6a3a1a' }, trim: GOLD,
    sleeves: '#f2ede2', puff: '#f2ede2', cape: '#b01e28', capeLining: '#7a1018',
    face: { brows: '#4a2a14', mouth: 'smile' }, art: 'romeo', hand: null, ability: 'superjump', color: '#5a8ae8',
    power: "Love's Light Wings", powerText: 'Leaps up onto high walls and balconies that nobody else can reach.',
    desc: 'A Montague and a hopeless romantic. He falls in love about once a week, but this time it is for real.', book: "“With love's light wings did I o'erperch these walls.” (Act 2, Scene 2)" },
  juliet: { name: 'Juliet Capulet', short: 'Juliet', torso: '#a81c2c', legs: '#8a1424', skin: '#f6dcc6', skirt: true, hat: { type: 'wavy', color: '#5e3218' }, trim: GOLD,
    sleeves: '#f4e4d0', puff: ['#f4e4d0', '#b01e2c'],
    face: { lips: '#c02040', lashes: true, brows: '#5e3218', mouth: 'smile' }, art: 'juliet', hand: null, ability: 'hook', color: '#e8506a',
    power: 'Rope Ladder', powerText: 'Throws her rope ladder up to golden rings and pulls things down. It hits enemies too.',
    desc: 'A Capulet, almost fourteen. Clever, brave, and much quicker to make up her mind than Romeo.', book: '“My only love sprung from my only hate!” (Act 1, Scene 5)' },
  mercutio: { name: 'Mercutio', short: 'Mercutio', torso: '#e0a020', legs: '#6a2a7a', skin: SKIN, hat: { type: 'feather', color: '#6a2a7a', feather: '#f4f4f4' }, trim: '#6a2a7a',
    face: { mustache: '#3a2414', brows: '#3a2414', mouth: 'grin' }, art: 'doublet', hand: 'rapier', ability: 'glide', color: '#f0c040',
    power: "Queen Mab's Wings", powerText: 'Hold Jump in the air to float across wide gaps on a dream. Power throws a cloud of fairy dust.',
    desc: "Romeo's best friend and the Prince's cousin. He never stops joking, and he never backs down from a fight.", book: '“O, then, I see Queen Mab hath been with you.” (Act 1, Scene 4)' },
  benvolio: { name: 'Benvolio', short: 'Benvolio', torso: '#4a7ab8', legs: '#24344a', skin: SKIN, hat: { type: 'beret', color: '#1a2a5a' }, trim: '#c8c8d0', maskForm: 'benvolioM',
    face: { brows: '#6a4a2a', mouth: 'flat' }, art: 'doublet', hand: 'rapier', ability: 'invisible', color: '#8ab0e0',
    power: 'Masquerade Mask', powerText: "Puts on his party mask. Capulet lookouts can't tell who he is.",
    desc: "Romeo's cousin, and the only person in Verona who wants everybody to calm down.", book: '“I do but keep the peace. Put up thy sword.” (Act 1, Scene 1)' },
  benvolioM: { name: 'Benvolio (masked)', short: 'Benvolio', torso: '#4a7ab8', legs: '#24344a', skin: SKIN, hat: { type: 'beret', color: '#1a2a5a' }, trim: '#c8c8d0',
    face: { mask: '#14141c', brows: '#6a4a2a', mouth: 'smile' }, art: 'doublet', hand: 'rapier', ability: 'invisible', color: '#8ab0e0',
    power: 'Masquerade Mask', powerText: "Masked! Capulet lookouts can't tell who he is.", desc: '', book: '' },
  friar: { name: 'Friar Laurence', short: 'Friar', torso: '#7a5a3a', legs: '#6a4a2e', skin: SKIN, skirt: true, hat: { type: 'tonsure', color: '#9a9a9a' },
    face: { brows: '#9a9a9a', mouth: 'smile', blush: true }, art: 'robe', hand: 'staff', ability: 'fireproof', color: '#a8d070',
    power: 'Herb Lore', powerText: 'Knows every plant. Walks safely through poison weeds. Power brews healing herbs for an extra heart.',
    desc: 'A kind, clever friar who grows herbs and gives good advice. His plans are brilliant. Mostly.', book: '“Wisely and slow; they stumble that run fast.” (Act 2, Scene 3)' },
  nurse: { name: 'The Nurse', short: 'Nurse', torso: '#6a7a8a', legs: '#4a5a6a', skin: '#f0c8a8', skirt: true, hat: { type: 'wimple', color: '#f4f0e8' },
    face: { brows: '#8a6a4a', mouth: 'grin', blush: true }, art: 'apron', hand: 'pin', ability: 'smash', color: '#c0c8d0',
    power: 'Rolling Pin', powerText: 'Smashes cracked bricks. Power spins her rolling pin round and round.',
    desc: "Juliet's nurse, who has looked after her since she was a baby. She loves a long story, and a sit-down afterwards.", book: '“Faith, I am aweary; give me leave awhile.” (Act 2, Scene 5)' },
  balthasar: { name: 'Balthasar', short: 'Balthasar', torso: '#4a5a9a', legs: '#5a4a2a', skin: '#d8a070', hat: { type: 'cap', color: '#5a3a1a' }, trim: '#2a3a6a',
    face: { freckles: true, brows: '#2a1a10', mouth: 'smile' }, art: 'tunic', hand: 'sling', ability: 'rifle', color: '#7a9ad8',
    power: 'Sling', powerText: 'Slings stones a long way. Hits faraway enemies and bullseye targets.',
    desc: "Romeo's loyal servant. Fast on his feet and a dead-eye with a sling.", book: '“I will be gone, sir, and not trouble you.” (Act 5, Scene 3)' },
  tybalt: { name: 'Tybalt', short: 'Tybalt', torso: '#7a0a1a', legs: '#161616', skin: '#efcfae', hat: { type: 'feather', color: '#161616', feather: CAP }, trim: GOLD,
    face: { angry: true, mustache: '#161616', brows: '#161616', mouth: 'smirk' }, art: 'doublet', hand: 'rapier', ability: 'superjump', color: CAP,
    power: 'Prince of Cats', powerText: 'Leaps like a cat onto high ledges. A very quick swordsman.',
    desc: "Juliet's cousin, with the hottest temper in Verona. People call him the Prince of Cats.", book: '“What, drawn, and talk of peace! I hate the word.” (Act 1, Scene 1)' },
  paris: { name: 'Count Paris', short: 'Paris', torso: '#ece4cc', legs: '#8a6a2a', skin: SKIN, hat: { type: 'feather', color: '#8a6a2a', feather: GOLD }, trim: GOLD,
    face: { brows: '#c8a050', mouth: 'smile' }, art: 'doublet', hand: 'flowers', ability: 'rifle', color: '#e8d8a0',
    power: 'Flower Toss', powerText: 'Throws roses at bullseye targets. Very romantic. Very accurate.',
    desc: "A rich young count who wants to marry Juliet. Polite, handsome, and completely in the way.", book: '“Sweet flower, with flowers thy bridal bed I strew.” (Act 5, Scene 3)' },
  prince: { name: 'Prince Escalus', short: 'Prince', torso: '#5a1a6a', legs: '#2a1a3a', skin: SKIN, hat: { type: 'crown', color: GOLD },
    face: { beard: '#bcbcbc', brows: '#bcbcbc', mouth: 'flat' }, art: 'royal', hand: null, ability: 'none', color: '#8a4aa0', power: '', powerText: '',
    desc: 'The ruler of Verona. He is very, very tired of the Montagues and Capulets fighting in his streets.', book: '' },
  capulet: { name: 'Lord Capulet', short: 'Capulet', torso: '#8a1a2a', legs: '#3a1a1a', skin: SKIN, hat: { type: 'side', color: '#cfcfcf' },
    face: { beard: '#cfcfcf', brows: '#cfcfcf', mouth: 'smile' }, art: 'royal', hand: null, ability: 'none', color: CAP, power: '', powerText: '', desc: "Juliet's father. Loves a party.", book: '' },
  ladycap: { name: 'Lady Capulet', short: 'Lady Capulet', torso: '#9a1a3a', legs: '#5a0a1a', skin: '#f6dcc6', skirt: true, hat: { type: 'headdress', color: '#2a1a1a' }, trim: GOLD,
    face: { lips: '#901030', lashes: true, brows: '#2a1a1a' }, art: 'gown', hand: null, ability: 'none', color: CAP, power: '', powerText: '', desc: "Juliet's mother.", book: '' },
  montague: { name: 'Lord Montague', short: 'Montague', torso: '#1a3a7a', legs: '#141a30', skin: SKIN, hat: { type: 'side', color: '#9a9a9a' },
    face: { beard: '#9a9a9a', brows: '#9a9a9a', mouth: 'flat' }, art: 'royal', hand: null, ability: 'none', color: MON, power: '', powerText: '', desc: "Romeo's father.", book: '' },
  peter: { name: 'Peter', short: 'Peter', torso: CAP, legs: '#e0b020', skin: SKIN, hat: { type: 'cap', color: '#e0b020' },
    face: { brows: '#5a3a1a', mouth: 'grin', freckles: true }, art: 'livery', hand: null, ability: 'none', color: CAP, power: '', powerText: '', desc: 'A Capulet servant. He has a very important list, and he cannot read it.', book: '' },
  apothecary: { name: 'The Apothecary', short: 'Apothecary', torso: '#3a3a30', legs: '#2a2a20', skin: '#d8c8a8', skirt: true, hat: { type: 'hood', color: '#2a2a24' },
    face: { beard: '#6a6a5a', brows: '#6a6a5a', mouth: 'flat' }, art: 'robe', hand: 'potion', ability: 'none', color: '#5a5a4a', power: '', powerText: '', desc: 'A poor, strange shopkeeper in Mantua.', book: '' },
  guard: { name: 'Capulet Servingman', short: 'Servingman', torso: CAP, legs: '#e0b020', skin: SKIN, hat: { type: 'cap', color: CAP },
    face: { angry: true, brows: '#3a2414', mouth: 'flat' }, art: 'livery', hand: 'sword', ability: 'none', color: CAP, power: 'Sword and Buckler', powerText: 'Just hits things. Bites his thumb a lot.', desc: 'One of the Capulet servants who start all the trouble.', book: '' },
  archer: { name: 'Capulet Bowman', short: 'Bowman', torso: '#7a1424', legs: '#3a2a1a', skin: SKIN, hat: { type: 'cap', color: '#3a2a1a' },
    face: { angry: true, brows: '#3a2414', mustache: '#3a2414', mouth: 'flat' }, art: 'livery', hand: 'bow', ability: 'none', color: CAP, power: '', powerText: '', desc: '', book: '' },
  brute: { name: 'Capulet Bruiser', short: 'Bruiser', torso: CAP, legs: '#e0b020', skin: '#e8b890', hat: { type: 'none' },
    face: { angry: true, brows: '#3a2414', beard: '#3a2414', mouth: 'teeth' }, art: 'livery', hand: null, big: 1.7, ability: 'none', color: CAP, power: '', powerText: '', desc: '', book: '' },
  watch: { name: 'The Watch', short: 'Watchman', torso: '#4a4a5a', legs: '#2a2a2a', skin: SKIN, hat: { type: 'morion', color: '#9aa0aa' },
    face: { angry: true, brows: '#3a2414', mustache: '#3a2414', mouth: 'flat' }, art: 'tunic', trim: '#c8c8c8', hand: 'spear', ability: 'none', color: '#6a6a7a', power: '', powerText: '', desc: 'The city guard of Verona and Mantua.', book: '' }
};
/* the rest of the cast, dressed in the same style as Romeo and Juliet on the box art:
   puffed and slashed sleeves, embroidered doublets, capes for the nobles, two-colour livery for the servants */
const dress = (id, o) => Object.assign(X.CHARS[id], o);
dress('mercutio', { art: 'embroid', sleeves: '#6a2a7a', puff: ['#e0a020', '#6a2a7a'], cape: '#6a2a7a', capeLining: '#e0a020' });
['benvolio', 'benvolioM'].forEach(id => dress(id, { art: 'embroid', torso: '#2f5a9a', sleeves: '#e4ecf6', puff: ['#2f5a9a', '#e4ecf6'] }));
dress('tybalt', { art: 'embroid', sleeves: '#1c1c1c', puff: ['#7a0a1a', '#1c1c1c'], cape: '#161616', capeLining: '#9a0a1e' });
dress('paris', { art: 'embroid', sleeves: '#f4eedc', puff: ['#ece4cc', '#d4a017'], cape: '#5a8ac8', capeLining: '#d4a017' });
dress('balthasar', { sleeves: '#e8dcc0', puff: ['#4a5a9a', '#e8dcc0'] });
dress('friar', { cape: '#5e4228', capeLining: '#4a3420' });
dress('nurse', { sleeves: '#f4f0e8', puff: ['#6a7a8a', '#f4f0e8'] });
dress('prince', { sleeves: '#d4a017', puff: ['#5a1a6a', '#d4a017'], cape: '#3a0a4a', capeLining: '#d4a017' });
dress('capulet', { sleeves: '#5a0a14', puff: ['#8a1a2a', '#d4a017'], cape: '#5a0a14', capeLining: '#d4a017' });
dress('montague', { sleeves: '#0e1e4a', puff: ['#1a3a7a', '#c8c8d0'], cape: '#0e1e4a', capeLining: '#c8c8d0' });
dress('ladycap', { sleeves: '#f4e4d0', puff: ['#9a1a3a', '#d4a017'] });
dress('apothecary', { cape: '#24241e' });
['peter', 'guard', 'brute'].forEach(id => dress(id, { puff: ['#a01a2a', '#e0b020'] }));
dress('archer', { puff: ['#7a1424', '#3a2a1a'] });
dress('watch', { puff: '#9aa0aa' });

X.HEROES = ['romeo', 'benvolio', 'balthasar', 'mercutio', 'juliet', 'nurse', 'friar'];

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
    if (f.sideburns) { g.fillStyle = f.sideburns; g.fillRect(cx - 44, 10, 9, 34); g.fillRect(cx + 35, 10, 9, 34); }
    if (f.beard) {
      g.fillStyle = f.beard; g.beginPath(); g.moveTo(cx - 42, 18); g.quadraticCurveTo(cx - 40, 72, cx, 72); g.quadraticCurveTo(cx + 40, 72, cx + 42, 18);
      g.lineTo(cx + 30, 40); g.quadraticCurveTo(cx, 34, cx - 30, 40); g.closePath(); g.fill();
    }
    // eyes
    if (f.goggles) {
      [cx - 16, cx + 16].forEach(x => { g.fillStyle = '#5a4a30'; g.beginPath(); g.arc(x, 28, 13, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(x, 28, 10, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(x - 4, 24, 3, 0, 7); g.fill(); });
      g.fillStyle = '#5a4a30'; g.fillRect(cx - 4, 25, 8, 4);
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
    if (f.blush) { g.fillStyle = 'rgba(230,90,90,0.35)'; g.beginPath(); g.arc(cx - 24, 40, 6, 0, 7); g.arc(cx + 24, 40, 6, 0, 7); g.fill(); }
    if (f.mask) {
      g.fillStyle = f.mask; g.beginPath(); g.moveTo(cx - 34, 20); g.quadraticCurveTo(cx, 12, cx + 34, 20); g.lineTo(cx + 30, 36); g.quadraticCurveTo(cx, 44, cx - 30, 36); g.closePath(); g.fill();
      g.fillStyle = '#d4a017'; g.fillRect(cx - 34, 19, 68, 2);
      [cx - 13, cx + 13].forEach(x => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 28, 6, 4, 0, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(x, 28, 3, 0, 7); g.fill(); });
    }
    if (f.mustache) { g.fillStyle = f.mustache; g.beginPath(); g.ellipse(cx - 9, 42, 12, 4, -0.2, 0, 7); g.ellipse(cx + 9, 42, 12, 4, 0.2, 0, 7); g.fill(); }
    // mouth
    g.lineCap = 'round';
    const m = f.mouth || 'smile';
    if (f.lips && f.mouth === 'smile') { g.fillStyle = f.lips; g.beginPath(); g.moveTo(cx - 9, 46); g.quadraticCurveTo(cx, 50, cx + 9, 46); g.quadraticCurveTo(cx, 55, cx - 9, 46); g.fill(); }
    else if (f.lips) { g.fillStyle = f.lips; g.beginPath(); g.ellipse(cx, 49, 7, 3.2, 0, 0, 7); g.fill(); }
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
        g.fillStyle = dark; g.fillRect(10, 22, 14, 12); g.fillRect(40, 22, 14, 12); g.fillRect(31, 14, 2, 50);
        g.fillStyle = '#5a3a1a'; g.fillRect(0, 50, 64, 6); g.fillStyle = '#d4a017'; g.fillRect(29, 50, 6, 6);
        g.fillStyle = '#7a4a2a'; g.save(); g.translate(32, 32); g.rotate(-0.7); g.fillRect(-40, -3, 80, 5); g.restore();
        break;
      case 'navy':
        g.fillStyle = '#d4a017'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(22, 14 + i * 12, 2.5, 0, 7); g.arc(42, 14 + i * 12, 2.5, 0, 7); g.fill(); }
        g.fillRect(0, 0, 14, 4); g.fillRect(50, 0, 14, 4);
        g.fillStyle = '#f2efe6'; g.beginPath(); g.moveTo(26, 0); g.lineTo(32, 10); g.lineTo(38, 0); g.fill();
        g.fillStyle = dark; g.fillRect(31, 10, 2, 54);
        break;
      case 'dress':
        g.fillStyle = '#f0e6e0'; g.beginPath(); g.moveTo(18, 0); g.lineTo(32, 20); g.lineTo(46, 0); g.fill();
        g.fillStyle = '#c01830'; g.beginPath(); g.moveTo(14, 0); g.lineTo(32, 14); g.lineTo(50, 0); g.lineTo(46, 0); g.lineTo(32, 9); g.lineTo(18, 0); g.fill();
        g.fillStyle = dark; g.beginPath(); g.moveTo(32, 20); g.lineTo(16, 64); g.lineTo(48, 64); g.fill();
        g.fillStyle = '#d4a017'; g.beginPath(); g.arc(32, 24, 3, 0, 7); g.fill();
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
      case 'romeo': case 'embroid': {
        // navy doublet with gold embroidery, a white shirt at the neck and a brown belt with a gold buckle
        const tr = def.trim || '#d4a017';
        g.fillStyle = '#f2ede2'; g.beginPath(); g.moveTo(25, 0); g.lineTo(32, 10); g.lineTo(39, 0); g.fill();
        g.strokeStyle = tr; g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(25, 0); g.lineTo(32, 10); g.lineTo(39, 0); g.stroke();
        g.beginPath(); g.moveTo(32, 10); g.lineTo(32, 46); g.stroke();
        for (let y = 14; y < 44; y += 8) [-1, 1].forEach(sd => { g.beginPath(); g.arc(32 + sd * 8, y, 4, sd > 0 ? Math.PI : 0, sd > 0 ? Math.PI * 2.6 : Math.PI * 1.6); g.stroke(); g.beginPath(); g.arc(32 + sd * 15, y + 3, 2.5, 0, 7); g.stroke(); });
        g.fillStyle = tr; for (let y = 13; y < 46; y += 6) { g.beginPath(); g.arc(32, y, 1.3, 0, 7); g.fill(); }
        g.fillRect(0, 0, 64, 2);
        g.fillStyle = '#5a3418'; g.fillRect(0, 47, 64, 7);
        g.fillStyle = tr; g.fillRect(27, 46, 10, 9); g.fillStyle = '#5a3418'; g.fillRect(30, 49, 4, 3);
        g.fillStyle = dark; g.fillRect(0, 55, 64, 9);
        break;
      }
      case 'juliet': {
        // red gown with an embroidered gold bodice and a cream neckline
        const tr = def.trim || '#d4a017';
        g.fillStyle = '#f4e4d0'; g.fillRect(14, 0, 36, 10);
        g.fillStyle = tr; g.fillRect(12, 9, 40, 3);
        g.fillStyle = '#7a1420'; g.beginPath(); g.moveTo(20, 12); g.lineTo(44, 12); g.lineTo(36, 58); g.lineTo(28, 58); g.fill();
        g.strokeStyle = tr; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(20, 12); g.lineTo(28, 58); g.moveTo(44, 12); g.lineTo(36, 58); g.stroke();
        for (let y = 18; y < 54; y += 7) { g.beginPath(); g.moveTo(32, y - 3); g.quadraticCurveTo(26, y, 32, y + 3); g.quadraticCurveTo(38, y, 32, y - 3); g.stroke(); }
        g.fillStyle = tr; for (let y = 16; y < 56; y += 7) { g.beginPath(); g.arc(32, y, 1.2, 0, 7); g.fill(); }
        for (let x = 16; x < 50; x += 4) { g.beginPath(); g.arc(x, 4, 1.1, 0, 7); g.fill(); }
        g.fillStyle = light; g.fillRect(0, 12, 8, 52); g.fillRect(56, 12, 8, 52);
        break;
      }
      case 'doublet': {
        const tr = def.trim || '#d4a017';
        g.fillStyle = 'rgba(255,255,255,0.18)'; for (let x = 6; x < 60; x += 10) g.fillRect(x, 10, 3, 34);
        g.fillStyle = '#f4f0e8'; g.beginPath(); g.moveTo(24, 0); g.lineTo(32, 8); g.lineTo(40, 0); g.fill();
        g.strokeStyle = tr; g.lineWidth = 2; for (let y = 10; y < 44; y += 6) { g.beginPath(); g.moveTo(28, y); g.lineTo(36, y + 4); g.moveTo(36, y); g.lineTo(28, y + 4); g.stroke(); }
        g.fillStyle = tr; g.fillRect(0, 0, 64, 3); g.fillRect(0, 44, 64, 6);
        g.fillStyle = dark; for (let x = 4; x < 64; x += 8) g.fillRect(x, 50, 5, 14);
        break;
      }
      case 'gown': {
        const tr = def.trim || '#d4a017';
        g.fillStyle = '#f4e8dc'; g.fillRect(16, 0, 32, 12);
        g.fillStyle = tr; g.fillRect(14, 11, 36, 3); g.fillRect(14, 0, 3, 14); g.fillRect(47, 0, 3, 14);
        g.beginPath(); g.moveTo(22, 14); g.lineTo(32, 50); g.lineTo(42, 14); g.lineTo(39, 14); g.lineTo(32, 40); g.lineTo(25, 14); g.fill();
        g.fillStyle = light; g.fillRect(0, 14, 10, 50); g.fillRect(54, 14, 10, 50);
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(32, 7, 2.2, 0, 7); g.fill();
        break;
      }
      case 'robe':
        g.fillStyle = dark; g.beginPath(); g.moveTo(10, 0); g.quadraticCurveTo(32, 22, 54, 0); g.lineTo(46, 0); g.quadraticCurveTo(32, 12, 18, 0); g.fill();
        g.fillStyle = '#e8dcb0'; g.fillRect(0, 40, 64, 4); g.fillRect(36, 40, 4, 22); g.fillRect(40, 56, 4, 6);
        g.fillStyle = '#5a3a1a'; g.fillRect(30, 14, 4, 14); g.fillRect(26, 18, 12, 4);
        break;
      case 'apron':
        g.fillStyle = '#f4f0e8'; g.fillRect(18, 12, 28, 52); g.fillRect(14, 0, 4, 14); g.fillRect(46, 0, 4, 14);
        g.fillStyle = '#d8d0c0'; g.fillRect(18, 40, 28, 2); g.fillRect(22, 44, 10, 10);
        g.fillStyle = '#f4f0e8'; g.fillRect(0, 38, 64, 4);
        break;
      case 'tunic': {
        const tr = def.trim || '#5a3a1a';
        g.fillStyle = '#e8dcc0'; g.beginPath(); g.moveTo(24, 0); g.lineTo(32, 14); g.lineTo(40, 0); g.fill();
        g.fillStyle = '#5a3a1a'; g.fillRect(0, 44, 64, 6); g.fillStyle = '#c8a040'; g.fillRect(29, 44, 6, 6);
        g.fillStyle = tr; g.fillRect(0, 0, 64, 3); g.fillRect(0, 60, 64, 4);
        g.fillStyle = '#6a4a2a'; g.fillRect(44, 48, 10, 10);
        break;
      }
      case 'livery':
        g.fillStyle = '#e0b020'; g.fillRect(32, 0, 32, 64);
        g.fillStyle = c; g.fillRect(32, 32, 32, 32); g.fillStyle = '#e0b020'; g.fillRect(0, 32, 32, 32);
        g.fillStyle = '#fff'; g.beginPath(); g.moveTo(24, 0); g.lineTo(32, 8); g.lineTo(40, 0); g.fill();
        g.fillStyle = '#3a2a1a'; g.fillRect(0, 50, 64, 5);
        break;
      case 'royal':
        g.fillStyle = '#f4f4f0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 0); g.lineTo(64, 12); g.lineTo(40, 24); g.lineTo(24, 24); g.lineTo(0, 12); g.fill();
        g.fillStyle = '#111'; [[8, 5], [20, 9], [32, 6], [44, 9], [56, 5], [28, 18], [36, 18]].forEach(p => g.fillRect(p[0], p[1], 2, 3));
        g.strokeStyle = '#d4a017'; g.lineWidth = 3; g.beginPath(); g.moveTo(14, 14); g.quadraticCurveTo(32, 46, 50, 14); g.stroke();
        g.fillStyle = '#d4a017'; g.beginPath(); g.arc(32, 36, 5, 0, 7); g.fill();
        g.fillStyle = dark; g.fillRect(31, 40, 2, 24);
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
// a part modelled in Blender (js/figparts.js), as a three.js geometry with its material groups
function part(name) {
  const d = X.FIGPARTS && X.FIGPARTS[name]; if (!d) return null;
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(d.p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(d.n, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(d.uv, 2));
  g.setIndex(d.i);
  d.g.forEach(gr => g.addGroup(gr[0], gr[1], gr[2]));
  g.computeBoundingSphere();
  return g;
}
function geo() {
  if (G.leg) return G;
  if (X.FIGPARTS) {
    G.leg = part('leg'); G.foot = new T.BufferGeometry();
    G.hip = part('hip'); G.torso = part('torso'); G.arm = part('arm'); G.hand = part('hand');
    G.neck = part('neck'); G.head = part('head'); G.headStud = part('headStud'); G.skirt = part('skirt');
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
    case 'pith': add(cap(0.2), 0, 0.04, 0).scale.set(1, 0.85, 1.1); add(new T.CylinderGeometry(0.27, 0.27, 0.025, 20), 0, 0.04, 0.01).scale.set(1, 1, 1.12); add(new T.CylinderGeometry(0.2, 0.2, 0.04, 20), 0, 0.07, 0, X.mat('#5a3a1a')); break;
    case 'turban': add(cap(0.19, 0.55), 0, 0.0, 0).scale.set(1, 1.1, 1); add(new T.TorusGeometry(0.16, 0.05, 8, 20), 0, 0.03, 0).rotation.x = Math.PI / 2; add(new T.SphereGeometry(0.035, 8, 8), 0, 0.1, 0.18, X.mat('#d0102a', 'shiny')); break;
    case 'bun': add(cap(0.168, 0.55), 0, -0.02, 0); add(new T.BoxGeometry(0.3, 0.2, 0.08), 0, -0.1, -0.12); add(new T.SphereGeometry(0.085, 12, 10), 0, 0.08, -0.15); break;
    case 'bowler': add(cap(0.175), 0, 0.03, 0).scale.set(1, 0.9, 1); add(new T.CylinderGeometry(0.235, 0.235, 0.02, 20), 0, 0.03, 0); break;
    case 'slick': add(cap(0.167, 0.48), 0, -0.01, 0); add(new T.BoxGeometry(0.29, 0.16, 0.07), 0, -0.08, -0.12); add(new T.SphereGeometry(0.06, 10, 8), 0.05, 0.12, 0.1).scale.set(1.6, 0.6, 1); break;
    case 'side': add(cap(0.167, 0.45), 0, -0.01, 0); add(new T.BoxGeometry(0.29, 0.14, 0.07), 0, -0.07, -0.12); break;
    case 'wild': add(cap(0.172, 0.55), 0, -0.02, 0); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const c = add(new T.ConeGeometry(0.05, 0.16, 6), Math.cos(a) * 0.11, 0.09, Math.sin(a) * 0.11 - 0.02); c.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); } break;
    case 'cowboy': add(new T.CylinderGeometry(0.3, 0.3, 0.025, 22), 0, 0.03, 0).scale.set(1, 1, 0.9); add(new T.CylinderGeometry(0.14, 0.165, 0.16, 18), 0, 0.12, 0); add(new T.CylinderGeometry(0.168, 0.168, 0.03, 18), 0, 0.06, 0, X.mat('#3a2010')); break;
    case 'tophat': add(new T.CylinderGeometry(0.24, 0.24, 0.02, 22), 0, 0.03, 0); add(new T.CylinderGeometry(0.15, 0.15, 0.32, 20), 0, 0.2, 0); add(new T.CylinderGeometry(0.152, 0.152, 0.05, 20), 0, 0.07, 0, X.mat('#7a1020')); break;
    case 'helmet': add(cap(0.18, 0.5), 0, 0.03, 0).scale.set(1, 1.7, 1.05); add(new T.CylinderGeometry(0.21, 0.21, 0.02, 20), 0, 0.03, 0); add(new T.SphereGeometry(0.035, 8, 8), 0, 0.34, 0); add(new T.CircleGeometry(0.045, 8), 0, 0.15, 0.17, X.mat('#e8c860', 'shiny')); break;
    case 'hair': add(cap(0.172, 0.5), 0, -0.01, 0); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; add(new T.SphereGeometry(0.065, 8, 6), Math.cos(a) * 0.14, 0.05 + (i % 2) * 0.03, Math.sin(a) * 0.14 - 0.02); } add(new T.SphereGeometry(0.07, 8, 6), 0.04, 0.12, 0.1); break;
    case 'curls': {
      // shoulder-length curly hair, swept to one side at the front
      add(cap(0.182, 0.56), 0, -0.012, -0.005).scale.set(1, 0.9, 1);
      for (let i = 0; i < 12; i++) { const a = -0.25 + i / 11 * (Math.PI + 0.5); add(new T.SphereGeometry(0.062, 9, 7), Math.cos(a) * 0.168, 0.0 + Math.sin(i * 1.7) * 0.015, -Math.sin(a) * 0.15 + 0.02); }
      for (let i = 0; i < 9; i++) { const a = Math.PI * 0.08 + i / 8 * Math.PI * 0.84; add(new T.SphereGeometry(0.064, 9, 7), Math.cos(a) * 0.165, -0.1 - (i % 2) * 0.04, -Math.sin(a) * 0.12 - 0.04); }
      [-1, 1].forEach(sd => { add(new T.SphereGeometry(0.058, 8, 6), sd * 0.165, -0.06, 0.05); add(new T.SphereGeometry(0.055, 8, 6), sd * 0.17, -0.15, 0.01); });
      const fr = add(new T.SphereGeometry(0.09, 10, 8), 0.04, 0.035, 0.12); fr.scale.set(1.5, 0.6, 0.7); fr.rotation.z = -0.25;
      add(new T.SphereGeometry(0.05, 8, 6), -0.09, 0.03, 0.12);
      break;
    }
    case 'wavy': {
      // long wavy hair down the back, with a beaded gold headband
      add(cap(0.176, 0.55), 0, -0.01, 0);
      add(new T.BoxGeometry(0.34, 0.46, 0.11), 0, -0.22, -0.11);
      for (let i = 0; i < 6; i++) add(new T.SphereGeometry(0.065, 9, 7), -0.15 + i * 0.06, -0.44 - (i % 2) * 0.03, -0.1);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) add(new T.SphereGeometry(0.055, 8, 6), -0.12 + i * 0.08 + (r % 2) * 0.04, -0.06 - r * 0.12, -0.17);
      [-1, 1].forEach(sd => { for (let k = 0; k < 4; k++) add(new T.SphereGeometry(0.062, 9, 7), sd * (0.16 + (k % 2) * 0.02), -0.04 - k * 0.1, 0.0 + (k % 2) * 0.03); });
      for (let i = 0; i < 7; i++) { const a = Math.PI * 0.15 + i / 6 * Math.PI * 0.7; add(new T.SphereGeometry(0.06, 9, 7), Math.cos(a) * 0.16, 0.08, Math.sin(a) * -0.13 - 0.02); }
      const gold = X.mat('#e8b830', 'shiny');
      for (let i = 0; i < 16; i++) { const a = -0.3 + i / 15 * (Math.PI + 0.6); add(new T.SphereGeometry(0.02, 6, 5), Math.cos(a) * 0.178, 0.045, Math.sin(a) * 0.168, gold); }
      break;
    }
    case 'long': add(cap(0.17, 0.52), 0, -0.01, 0); add(new T.BoxGeometry(0.32, 0.42, 0.1), 0, -0.2, -0.12); add(new T.BoxGeometry(0.06, 0.3, 0.12), -0.15, -0.14, 0); add(new T.BoxGeometry(0.06, 0.3, 0.12), 0.15, -0.14, 0); { const c = add(new T.TorusGeometry(0.168, 0.012, 6, 24), 0, 0.03, 0, X.mat('#ffd040', 'shiny')); c.rotation.x = Math.PI / 2 - 0.15; } add(new T.SphereGeometry(0.025, 6, 4), 0, 0.06, 0.165, X.mat('#ffffff', 'shiny')); break;
    case 'beret': { const b = add(new T.CylinderGeometry(0.2, 0.19, 0.06, 20), 0.03, 0.07, 0); b.rotation.z = -0.18; add(cap(0.168, 0.35), 0, -0.01, 0, X.mat('#6a4a2a', 'shiny')); break; }
    case 'feather': { const b = add(new T.CylinderGeometry(0.21, 0.2, 0.07, 20), 0.02, 0.07, 0); b.rotation.z = -0.15; add(new T.TorusGeometry(0.19, 0.02, 6, 20), 0.02, 0.06, 0, X.mat('#d4a017', 'shiny')).rotation.x = Math.PI / 2; const f = add(new T.ConeGeometry(0.035, 0.4, 6), -0.15, 0.24, -0.05, X.mat(h.feather || '#ffffff', 'shiny')); f.rotation.z = 0.6; f.rotation.x = -0.3; add(cap(0.168, 0.35), 0, -0.01, 0, X.mat('#2a1a10', 'shiny')); break; }
    case 'tonsure': { const r = add(new T.TorusGeometry(0.15, 0.04, 8, 20), 0, 0.02, 0); r.rotation.x = Math.PI / 2; add(new T.BoxGeometry(0.28, 0.1, 0.06), 0, -0.06, -0.13); break; }
    case 'wimple': add(cap(0.18, 0.56), 0, -0.01, 0).scale.set(1, 1.05, 1.05); add(new T.BoxGeometry(0.36, 0.34, 0.12), 0, -0.14, -0.12); add(new T.TorusGeometry(0.17, 0.025, 6, 20), 0, 0.0, 0, X.mat('#d8d0c0', 'shiny')).rotation.x = Math.PI / 2 - 0.2; break;
    case 'crown': { add(new T.CylinderGeometry(0.18, 0.17, 0.1, 20, 1, true), 0, 0.06, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(new T.ConeGeometry(0.03, 0.1, 4), Math.cos(a) * 0.17, 0.16, Math.sin(a) * 0.17); } add(new T.SphereGeometry(0.03, 6, 4), 0, 0.06, 0.18, X.mat('#d01a3a', 'shiny')); add(cap(0.165, 0.3), 0, 0, 0, X.mat('#bcbcbc', 'shiny')); break; }
    case 'headdress': add(cap(0.172, 0.52), 0, -0.01, 0); { const t = add(new T.TorusGeometry(0.18, 0.04, 6, 20, Math.PI), 0, 0.02, 0.02, X.mat('#d4a017', 'shiny')); t.rotation.x = -0.4; } add(new T.BoxGeometry(0.34, 0.36, 0.08), 0, -0.14, -0.13); break;
    case 'hood': add(cap(0.21, 0.6), 0, -0.04, -0.01).scale.set(1, 1.15, 1.1); add(new T.BoxGeometry(0.36, 0.3, 0.12), 0, -0.14, -0.13); break;
    case 'morion': add(cap(0.18, 0.5), 0, 0.03, 0).scale.set(1, 1.1, 1.1); add(new T.CylinderGeometry(0.27, 0.27, 0.02, 20), 0, 0.04, 0).scale.set(0.8, 1, 1.25); add(new T.BoxGeometry(0.03, 0.1, 0.34), 0, 0.22, 0); break;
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
  if (type === 'rapier') { add(new T.BoxGeometry(0.025, 0.025, 0.85), '#e0e4ea', 0, 0, 0.45); add(new T.SphereGeometry(0.07, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#d4a017', 0, 0, 0.04).rotation.x = Math.PI / 2; add(new T.BoxGeometry(0.03, 0.03, 0.14), '#3a2414', 0, 0, -0.05); }
  if (type === 'sword') { add(new T.BoxGeometry(0.05, 0.03, 0.55), '#d0d4da', 0, 0, 0.32); add(new T.BoxGeometry(0.2, 0.04, 0.04), '#6a4a2a', 0, 0, 0.04); }
  if (type === 'sling') { add(new T.BoxGeometry(0.02, 0.3, 0.02), '#6a4a2a', 0, -0.12, 0.04); add(new T.SphereGeometry(0.05, 8, 6), '#8a7a6a', 0, -0.28, 0.04); }
  if (type === 'pin') { add(new T.CylinderGeometry(0.06, 0.06, 0.36, 10), '#d8b07a', 0, 0, 0.18).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(0.025, 0.025, 0.12, 8), '#a07a4a', 0, 0, -0.04).rotation.x = Math.PI / 2; }
  if (type === 'flowers') { add(new T.ConeGeometry(0.08, 0.2, 8), '#3a7a2a', 0, 0, 0.05).rotation.x = Math.PI; ['#e02040', '#ff6080', '#f4f4f4'].forEach((c, i) => add(new T.SphereGeometry(0.045, 8, 6), c, -0.04 + i * 0.04, 0.11, 0.05)); }
  if (type === 'bow') { const b = add(new T.TorusGeometry(0.32, 0.02, 6, 16, Math.PI), '#6a4a2a', 0, 0, 0.08); b.rotation.y = Math.PI / 2; add(new T.BoxGeometry(0.005, 0.64, 0.005), '#f4f4f4', 0, 0, 0.08); }
  if (type === 'spear') { add(new T.CylinderGeometry(0.02, 0.02, 1.4, 6), '#6a4a2a', 0, 0.3, 0.04); add(new T.ConeGeometry(0.05, 0.2, 6), '#c8ccd4', 0, 1.08, 0.04); add(new T.BoxGeometry(0.2, 0.12, 0.02), '#c8ccd4', 0, 0.9, 0.04); }
  if (type === 'staff') { add(new T.CylinderGeometry(0.025, 0.025, 1.1, 6), '#7a5a3a', 0, 0.15, 0.04); add(new T.SphereGeometry(0.06, 8, 6), '#5aa040', 0, 0.72, 0.04); }
  if (type === 'potion') { add(new T.SphereGeometry(0.07, 12, 10), '#6aff4a', 0, 0.02, 0.05); add(new T.CylinderGeometry(0.025, 0.025, 0.08, 8), '#cfe', 0, 0.1, 0.05); }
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
  const M = (c, kind) => { const m = X.mat(c, kind || 'shiny').clone(); if (m.shininess > 40) { m.shininess = 40; m.specular && m.specular.setHex(0x444444); } mats.push(m); return m; };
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
  const armM = def.sleeves ? M(def.sleeves) : torsoM;
  [f.armL, f.armR].forEach(a => { mesh(g0.arm, armM, a); mesh(g0.hand, skinM, a); });
  if (def.puff) {
    // puffed sleeves at the shoulders, plain or striped
    const pm = Array.isArray(def.puff) ? new T.MeshPhongMaterial({ shininess: 40, map: X.canvasTex(32, 16, g => { def.puff.forEach((c, i) => { g.fillStyle = c; for (let x = i * 4; x < 32; x += 4 * def.puff.length) g.fillRect(x, 0, 4, 16); }); }) }) : M(def.puff);
    if (pm.map) mats.push(pm);
    [f.armL, f.armR].forEach(a => { const p = mesh(new T.SphereGeometry(0.1, 12, 9), pm, a, 0, -0.02, 0); p.scale.set(1, 0.95, 1.05); });
  }
  if (def.cape) {
    // a cape hanging from the shoulders, wider at the bottom
    const cg = new T.BoxGeometry(0.5, 0.66, 0.035); const cp = cg.attributes.position;
    for (let i = 0; i < cp.count; i++) if (cp.getY(i) < 0) cp.setX(i, cp.getX(i) * 1.3);
    cg.computeVertexNormals(); cg.translate(0, -0.33, 0);
    const capeM = M(def.cape), linM = M(def.capeLining || def.cape);
    const cape = new T.Mesh(cg, [capeM, capeM, capeM, capeM, linM, capeM]); cape.position.set(0, 1.12, -0.15); cape.rotation.x = 0.14; cape.castShadow = true; body.add(cape); f.cape = cape;
    [-1, 1].forEach(sd => { const c = mesh(new T.SphereGeometry(0.075, 10, 8), capeM, body, sd * 0.19, 1.1, -0.07); c.scale.set(1.2, 0.7, 1.3); });
  }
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
  if (f.cape) { const flow = 0.14 + sp * 0.5 + (s.air ? 0.45 : 0) + (s.glide ? 0.3 : 0); f.cape.rotation.x += (flow + Math.sin(f.t * 9) * 0.04 * sp - f.cape.rotation.x) * k; }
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
