/* Sunclaw Squad: the brick figures (cats, rats and one very dramatic moth), their faces, hats, ears, tails, animation and portraits. */
(function (X) {
'use strict';
const T = THREE;
const SKIN = '#e8b45a';

/* Every character here is original to Sunclaw Squad. Heroes wear teal and gold; sky-pirates wear stripes. */
const GOLD = '#f2c84b';
X.CHARS = {
  goldie: { name: 'Goldie Sunpaw', short: 'Goldie', torso: '#d8a83a', legs: '#7a5230', skin: '#f2b83e', hat: { type: 'mane', color: '#d8902a', goggles: true }, trim: '#7a4a24',
    cape: '#c8282a', capeLining: '#8a1a1a',
    cat: { ears: '#f2b83e', inner: '#f2a8a0', tail: '#f2b83e', tip: '#a8641e' },
    face: { muzzle: '#fbe6b8', nose: '#c8604a', whiskers: true, brows: '#8a4a1a', mouth: 'cat' }, art: 'adventurer', hand: 'lantern', ability: 'hook', color: GOLD,
    power: 'Lantern Chain', powerText: 'Swings her lighthouse lantern on a long chain to grab golden rings. Bonks rats too.',
    desc: 'Leader of the Sunclaw Squad and keeper of Lantern Rock. She has practised her heroic pose 4,000 times. She still falls over sometimes.', book: '"Sunclaw Squad... ASSEMBLE! Wait, can we do that again? Ziggy blinked."' },
  tansy: { name: 'Tansy Thornpaw', short: 'Tansy', torso: '#3a6a2a', legs: '#5a4a2a', skin: '#dcae62', hat: { type: 'cap', color: '#2a5a2a' }, trim: '#a0c040',
    cat: { ears: '#dcae62', inner: '#f0a8a0', tail: '#dcae62', tip: '#2a1a10', rings: '#3a2a14' },
    face: { muzzle: '#f6e8c8', nose: '#c06050', whiskers: true, spots: '#4a3018', brows: '#3a2414', mouth: 'smile' }, art: 'scout', hand: 'sling', ability: 'rifle', color: '#9ad050',
    power: 'Acorn Slingshot', powerText: 'Flings acorns a very long way. Hits faraway rats and bullseye targets.',
    desc: 'An ocelot scout who has never missed a shot. She keeps score of everything, out loud.', book: '"That\'s 312 bullseyes. Not that I\'m counting. 313."' },
  butterbean: { name: 'Granny Butterbean', short: 'Granny', torso: '#7a2a3a', legs: '#5a1e2a', skin: '#f4f0ea', skirt: true, hat: { type: 'bun', color: '#ffffff' }, trim: '#f4ead8',
    cat: { ears: '#f4f0ea', inner: '#f0b8b0', tail: '#f4f0ea', tip: '#ffffff', fluffy: true },
    face: { muzzle: '#ffffff', nose: '#d07070', whiskers: true, glasses: true, blush: true, brows: '#d8d4cc', mouth: 'grin' }, art: 'granny', hand: 'pan', ability: 'smash', color: '#f08aa8',
    power: 'Frying Pan', powerText: 'Smashes cracked bricks with one clang. Power spins her pan round and round.',
    desc: 'The Squad\'s cook, and the toughest cat on any island. Always carries cinnamon buns. Always.', book: '"Nobody sinks MY island before supper."' },
  ziggy: { name: 'Ziggy Fizzwhisker', short: 'Ziggy', torso: '#e8702a', legs: '#2a2a4a', skin: '#ecc072', hat: { type: 'spiky', color: '#d8a040' },
    cat: { ears: '#ecc072', inner: '#f4b0a0', tail: '#ecc072', tip: '#2a1a10', rings: '#2a1a10', big: true },
    face: { muzzle: '#fbf0d6', nose: '#d06060', whiskers: true, spots: '#2a1a10', brows: '#5a3a1a', mouth: 'grin' }, art: 'zig', hand: null, ability: 'superjump', color: '#ff9a3a',
    power: 'Spring Paws', powerText: 'Bounces way, way up to high ledges that nobody else can reach.',
    desc: 'A serval kid with enormous ears and even bigger jumps. Narrates his own moves with sound effects.', book: '"BOING! ...Did I say that out loud again?"' },
  wren: { name: 'Captain Wren Skytuft', short: 'Wren', torso: '#6a4528', legs: '#4a3a2a', skin: '#ecb24e', hat: { type: 'aviator', color: '#6a4224' }, trim: '#d4a017',
    cape: '#c8a060', capeLining: '#8a6a3a',
    cat: { ears: '#ecb24e', inner: '#f0b0a0', tail: '#ecb24e', tip: '#2a1a10', rings: '#3a2414' },
    face: { muzzle: '#fbecc8', nose: '#b06050', whiskers: true, spots: '#3a2414', brows: '#5a3a1a', mouth: 'smile' }, art: 'sky', hand: 'spyglass', ability: 'glide', color: '#6ab8ff',
    power: 'Kite Cape', powerText: 'Hold Jump in the air to sail across wide gaps. Power whips up a gust of wind.',
    desc: 'A leopard sky-sailor with a leather flying cap, a spyglass and a story for every occasion. Every. Occasion.', book: '"That reminds me of the time I sailed through a cloud shaped like a sandwich..."' },
  inkwell: { name: 'Inkwell', short: 'Inkwell', torso: '#1e1c26', legs: '#141218', skin: '#24222c', hat: { type: 'cowl', color: '#18161e' }, cape: '#18161e', capeLining: '#3a2a4a',
    cat: { ears: '#24222c', inner: '#5a3a5a', tail: '#24222c', tip: '#24222c' },
    face: { eyes: '#ffd420', nose: '#6a4a5a', whiskers: '#b8b8c0', brows: '#4a4a56', mouth: 'flat' }, art: 'scarf', hand: null, ability: 'invisible', color: '#a080e0',
    power: 'Shadow Fur', powerText: 'Melts into the shadows. Moth lookouts can\'t see her.',
    desc: 'A black cat in a shadowy cloak, of very few words. Usually standing right behind you. How long has she been there?', book: '"..."' },
  ember: { name: 'Ember Rustcoat', short: 'Ember', torso: '#4a4448', legs: '#2a2628', skin: '#eea040', hat: { type: 'aviator', color: '#3a3438' },
    cat: { ears: '#eea040', inner: '#f0b090', tail: '#eea040', tip: '#eea040', tufts: '#1a1210', big: true },
    face: { muzzle: '#fbe2c0', nose: '#a04a2a', whiskers: true, brows: '#5a2a10', mouth: 'grin' }, art: 'smith', hand: 'hammer', ability: 'fireproof', color: '#ff6a2a',
    power: 'Forge Fur', powerText: 'Walks right through fire and lava. Power: a mug of hot cocoa for an extra heart.',
    desc: 'A caracal blacksmith who lives inside a volcano "for the cosy feeling". Can fix anything with a hammer.', book: '"Too hot? There\'s no such thing as too hot."' },
  // ---------- story characters ----------
  barnaby: { name: 'Old Keeper Barnaby', short: 'Barnaby', torso: '#4a5a6a', legs: '#3a3a40', skin: '#a8a49a', skirt: true, hat: { type: 'side', color: '#e0e0e0' },
    cat: { ears: '#a8a49a', inner: '#e0b0a8', tail: '#a8a49a', tip: '#6a665e', rings: '#6a665e' },
    face: { muzzle: '#eeeae0', nose: '#a06a6a', whiskers: true, stripes: '#6a665e', glasses: true, brows: '#f0f0f0', mouth: 'smile' }, art: 'robe', hand: 'staff', ability: 'none', color: '#a8a49a', power: '', powerText: '',
    desc: 'The oldest lighthouse keeper in the Drift. Falls asleep mid-sentence, then wakes up and finishes it.', book: '' },
  mayor: { name: 'Mayor Fluffington', short: 'Mayor', torso: '#6a2a7a', legs: '#2a1a3a', skin: '#f4f0ea', hat: { type: 'tophat', color: '#1a1a1a' },
    cat: { ears: '#f4f0ea', inner: '#f0c0c8', tail: '#f4f0ea', tip: '#f4f0ea', fluffy: true },
    face: { muzzle: '#ffffff', nose: '#e08a9a', whiskers: true, brows: '#d8d4cc', mouth: 'flat' }, art: 'royal', hand: null, ability: 'none', color: '#a070c0', power: '', powerText: '',
    desc: 'The very fluffy mayor of Whiskerwick. Panics professionally.', book: '' },
  nocturna: { name: 'Countess Nocturna', short: 'Nocturna', torso: '#5a3a7a', legs: '#3a2458', skin: '#f0eaf6', skirt: true, hat: { type: 'mothcrown', color: '#3a2a5a' }, trim: '#e0b0ff',
    wings: { color: '#8a5ab8', edge: '#4a2a6a', spot: '#e080ff' }, ruff: '#ffffff',
    cat: { ears: '#f0eaf6', inner: '#e0b0e8', tail: null },
    face: { eyes: '#ff40d0', muzzle: '#ffffff', nose: '#c070c0', lashes: true, brows: '#6a4a8a', mouth: 'smirk' }, art: 'moth', hand: 'wand', ability: 'glide', color: '#a060e0',
    power: 'Dusty Wings', powerText: 'Flutters across wide gaps. Hold Jump in the air.',
    desc: 'A fluffy moth sorceress who loves lights so much she wants to keep ALL of them. In her house. Forever.', book: '"Bring me every light in the Drift! Mwa-ha-ha! ...Someone write down that laugh."' },
  ratchet: { name: 'Captain Gnashley Ratchet', short: 'Ratchet', torso: '#2a2838', legs: '#1a1a22', skin: '#9a9aa2', hat: { type: 'tricorn', color: '#1e1a1a', feather: '#d8302a' }, trim: GOLD,
    cape: '#3a1a1a', capeLining: '#8a1a1a',
    rat: { ears: '#9a9aa2', inner: '#e8a0a8', tail: '#d8a0a8' },
    face: { snout: '#b8b8c0', nose: '#2a1a1a', whiskers: '#f0f0f0', beard: '#e8e8ee', monocle: true, buck: true, brows: '#f0f0f0', angry: true, mouth: 'grin' }, art: 'captain', hand: 'sword', ability: 'superjump', color: '#c03a3a',
    power: 'Peg-Leg Pounce', powerText: 'Pounces up to high ledges. Shouts "YARR" every time.',
    desc: 'The rattiest sky-pirate in the Drift. Mixes up every word he says, but very confidently.', book: '"Hand over the Sunstones, or face my... wrath? Rath? Rash! Face my RASH!"' },
  bristle: { name: 'Bosun Bristle', short: 'Bristle', torso: '#3a2a24', legs: '#2a2020', skin: '#8a8a92', hat: { type: 'tricorn', color: '#1a1616' },
    rat: { ears: '#8a8a92', inner: '#e8a0a8', tail: '#d8a0a8' },
    face: { snout: '#a8a8b0', nose: '#2a1a1a', whiskers: '#d0d0d0', eyes: '#ffd040', buck: true, brows: '#2a2a2a', mouth: 'grin' }, art: 'coat', hand: 'anchor', ability: 'smash', color: '#c82a2a',
    power: 'Anchor Swing', powerText: 'Smashes cracked bricks with a ship\'s anchor. Says "pardon me" first.',
    desc: 'The biggest, politest pirate in the sky. Apologises to everything he breaks.', book: '' },
  guard: { name: 'Rat Deckhand', short: 'Deckhand', torso: '#e8e4dc', legs: '#3a3a3a', skin: '#9a9aa0', hat: { type: 'bandana', color: '#c82a2a' },
    rat: { ears: '#9a9aa0', inner: '#e8a0a8', tail: '#d8a0a8' },
    face: { snout: '#b0b0b6', nose: '#2a1a1a', whiskers: '#d0d0d0', buck: true, angry: true, brows: '#3a3a3a', mouth: 'smirk' }, art: 'pirate', hand: 'sword', ability: 'none', color: '#c82a2a',
    power: 'Rusty Cutlass', powerText: 'Just hits things. Says "yarr" a lot.', desc: 'One of Captain Ratchet\'s sky-pirate crew.', book: '' },
  archer: { name: 'Rat Gunner', short: 'Gunner', torso: '#e8e4dc', legs: '#3a3a3a', skin: '#a09a90', hat: { type: 'goggles', color: '#4a3020' },
    rat: { ears: '#a09a90', inner: '#e8a0a8', tail: '#d8a0a8' },
    face: { snout: '#b8b2a8', nose: '#2a1a1a', whiskers: '#d0d0d0', buck: true, angry: true, brows: '#3a3a3a', mouth: 'flat' }, art: 'pirate', hand: 'rifle', ability: 'none', color: '#2a5ac8', power: '', powerText: '', desc: '', book: '' },
  brute: { name: 'Bilge Brute', short: 'Brute', torso: '#e8e4dc', legs: '#3a2a1a', skin: '#6e6a60', hat: { type: 'none' },
    rat: { ears: '#6e6a60', inner: '#e8a0a8', tail: '#d8a0a8' },
    face: { snout: '#8a867c', nose: '#1a1a1a', whiskers: '#c0c0c0', buck: true, angry: true, brows: '#2a2a2a', mouth: 'teeth' }, art: 'pirate', hand: null, big: 1.7, ability: 'none', color: '#6e6a60', power: '', powerText: '', desc: '', book: '' },
  watch: { name: 'Gloom Moth', short: 'Gloom Moth', torso: '#5a4a7a', legs: '#3a2a5a', skin: '#c8bcd8', hat: { type: 'antennae', color: '#3a2a5a' }, wings: { color: '#6a5a8a', edge: '#3a2a5a', spot: '#c060ff' }, ruff: '#d8d0e8',
    face: { eyes: '#c040ff', angry: true, brows: '#3a2a5a', mouth: 'flat' }, art: 'moth', hand: null, ability: 'none', color: '#8a6ab8', power: '', powerText: '', desc: 'Countess Nocturna\'s fluttery guards.', book: '' }
};
X.HEROES = ['goldie', 'tansy', 'butterbean', 'ziggy', 'wren', 'inkwell', 'ember'];

/* ---------- faces ---------- */
function faceTexture(def) {
  const f = def.face || {};
  return X.canvasTex(256, 72, (g) => {
    g.fillStyle = def.skin; g.fillRect(0, 0, 256, 72);
    const cx = 128;
    if (f.stripes) { g.fillStyle = f.stripes; [[-30, 4], [-14, 0], [2, 4]].forEach(p => { g.beginPath(); g.moveTo(cx + p[0], 0); g.lineTo(cx + p[0] + 12, 0); g.lineTo(cx + p[0] + 6, 13); g.fill(); }); [-1, 1].forEach(sd => { for (let k = 0; k < 2; k++) g.fillRect(cx + sd * 40 - (sd > 0 ? 10 : 0), 22 + k * 9, 10, 3); }); }
    if (f.spots) { g.fillStyle = f.spots; [[-38, 14], [-30, 8], [36, 12], [28, 6], [-8, 6], [10, 9], [-42, 40], [42, 38]].forEach(p => { g.beginPath(); g.arc(cx + p[0], p[1], 2.6, 0, 7); g.fill(); }); }
    if (f.muzzle) { g.fillStyle = f.muzzle; g.beginPath(); g.ellipse(cx - 9, 46, 13, 10, 0, 0, 7); g.ellipse(cx + 9, 46, 13, 10, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx, 54, 9, 7, 0, 0, 7); g.fill(); }
    if (f.snout) { g.fillStyle = f.snout; g.beginPath(); g.moveTo(cx - 20, 38); g.quadraticCurveTo(cx, 30, cx + 20, 38); g.quadraticCurveTo(cx + 14, 60, cx, 62); g.quadraticCurveTo(cx - 14, 60, cx - 20, 38); g.fill(); }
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
      [cx - 13, cx + 13].forEach((x, i) => {
        if (f.patch && i === 1) return;
        if (f.eyes) { g.fillStyle = f.eyes; g.beginPath(); g.ellipse(x, 29, 6, 6.5, 0, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.ellipse(x, 29, 1.8, 5.5, 0, 0, 7); g.fill(); }
        else { g.fillStyle = '#111'; g.beginPath(); g.ellipse(x, 29, 4, 5.5, 0, 0, 7); g.fill(); }
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 1.5, 27, 1.5, 0, 7); g.fill();
      });
      if (f.patch) { g.fillStyle = '#111'; g.beginPath(); g.ellipse(cx + 13, 29, 8, 7, 0, 0, 7); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx - 44, 14); g.lineTo(cx + 44, 40); g.stroke(); }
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
    // whiskers and nose
    if (f.whiskers) {
      g.strokeStyle = typeof f.whiskers === 'string' ? f.whiskers : 'rgba(40,30,20,0.75)'; g.lineWidth = 1.6;
      [-1, 1].forEach(sd => [-4, 0, 4].forEach(dy => { g.beginPath(); g.moveTo(cx + sd * 16, 44 + dy * 0.4); g.lineTo(cx + sd * 50, 40 + dy * 1.6); g.stroke(); }));
    }
    if (f.nose) { g.fillStyle = f.nose; g.beginPath(); g.moveTo(cx - 6, 38); g.lineTo(cx + 6, 38); g.lineTo(cx, 44); g.closePath(); g.fill(); }
    // mouth
    g.lineCap = 'round';
    if (f.buck) { g.fillStyle = '#fff8e0'; g.fillRect(cx - 5, 51, 4.5, 7); g.fillRect(cx + 0.5, 51, 4.5, 7); g.strokeStyle = '#8a8070'; g.lineWidth = 1; g.strokeRect(cx - 5, 51, 10, 7); }
    const m = f.mouth || 'smile';
    if (f.lips && f.mouth === 'smile') { g.fillStyle = f.lips; g.beginPath(); g.moveTo(cx - 9, 46); g.quadraticCurveTo(cx, 50, cx + 9, 46); g.quadraticCurveTo(cx, 55, cx - 9, 46); g.fill(); }
    else if (f.lips) { g.fillStyle = f.lips; g.beginPath(); g.ellipse(cx, 49, 7, 3.2, 0, 0, 7); g.fill(); }
    else if (m === 'cat') { g.strokeStyle = '#111'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(cx, 44); g.lineTo(cx, 47); g.arc(cx - 5, 47, 5, 0, Math.PI * 0.95); g.moveTo(cx, 47); g.arc(cx + 5, 47, 5, Math.PI, Math.PI * 0.05, true); g.stroke(); }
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
      case 'romeo': {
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
      case 'keeper': {
        // teal keeper's coat with a gold lantern-sun badge and a brass belt
        g.fillStyle = '#f4ead0'; g.beginPath(); g.moveTo(24, 0); g.lineTo(32, 10); g.lineTo(40, 0); g.fill();
        g.fillStyle = dark; g.fillRect(30, 10, 4, 54);
        g.fillStyle = GOLD; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.save(); g.translate(20, 26); g.rotate(a); g.fillRect(-1, 7, 2, 5); g.restore(); }
        g.beginPath(); g.arc(20, 26, 6, 0, 7); g.fill(); g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(20, 26, 3, 0, 7); g.fill();
        g.fillStyle = '#5a3a1a'; g.fillRect(0, 46, 64, 6); g.fillStyle = GOLD; g.fillRect(28, 45, 8, 8);
        g.fillStyle = GOLD; [16, 26, 36].forEach(y => { g.beginPath(); g.arc(42, y, 2, 0, 7); g.fill(); });
        break;
      }
      case 'adventurer':
        // mustard explorer's tunic with a brown cross-strap, buckled belt and a pouch
        g.fillStyle = '#f0d8a0'; g.beginPath(); g.moveTo(24, 0); g.lineTo(32, 10); g.lineTo(40, 0); g.fill();
        g.fillStyle = dark; g.fillRect(31, 10, 2, 36);
        g.fillStyle = '#6a3e1e'; g.save(); g.translate(32, 26); g.rotate(-0.8); g.fillRect(-44, -4, 88, 8); g.restore();
        g.fillStyle = '#d4a017'; g.fillRect(20, 30, 6, 6);
        g.fillStyle = '#5a3418'; g.fillRect(0, 46, 64, 7); g.fillStyle = '#e8c048'; g.fillRect(27, 45, 10, 9); g.fillStyle = '#5a3418'; g.fillRect(30, 48, 4, 3);
        g.fillStyle = '#7a4a24'; g.fillRect(44, 52, 10, 10);
        break;
      case 'granny':
        // maroon cardigan with fluffy cream trim over a cream apron with a paw print
        g.fillStyle = '#f4ead8'; g.fillRect(16, 6, 32, 58); g.fillRect(0, 0, 64, 4);
        g.fillStyle = '#f4ead8'; g.fillRect(10, 0, 5, 64); g.fillRect(49, 0, 5, 64);
        g.fillStyle = '#7a2a3a'; g.beginPath(); g.arc(32, 38, 5, 0, 7); g.fill();
        [[25, 30], [29, 27], [35, 27], [39, 30]].forEach(p => { g.beginPath(); g.arc(p[0], p[1], 2.2, 0, 7); g.fill(); });
        g.fillStyle = '#e8dcc4'; g.fillRect(16, 50, 32, 2);
        break;
      case 'captain':
        // dark captain's coat with gold buttons, gold edging and a red sash
        g.fillStyle = '#f4f0e8'; g.beginPath(); g.moveTo(24, 0); g.lineTo(32, 14); g.lineTo(40, 0); g.fill();
        g.strokeStyle = '#d4a017'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 0); g.lineTo(28, 64); g.moveTo(44, 0); g.lineTo(36, 64); g.stroke();
        g.fillStyle = '#d4a017'; [18, 28, 38].forEach(y => { g.beginPath(); g.arc(22, y, 2, 0, 7); g.arc(42, y, 2, 0, 7); g.fill(); });
        g.fillStyle = '#b8282a'; g.fillRect(0, 44, 64, 7);
        g.fillStyle = '#d4a017'; g.fillRect(0, 0, 10, 4); g.fillRect(54, 0, 10, 4);
        break;
      case 'scout':
        g.fillStyle = '#e8dcb0'; g.beginPath(); g.moveTo(22, 0); g.lineTo(32, 14); g.lineTo(42, 0); g.fill();
        g.fillStyle = '#6a4a2a'; g.save(); g.translate(32, 32); g.rotate(0.75); g.fillRect(-42, -3, 84, 6); g.restore();
        g.fillStyle = dark; g.fillRect(8, 30, 12, 10); g.fillRect(44, 30, 12, 10);
        g.fillStyle = '#8a5a2a'; g.beginPath(); g.ellipse(48, 50, 5, 6, 0, 0, 7); g.fill(); g.fillStyle = '#5a3a1a'; g.fillRect(43, 43, 10, 4);
        break;
      case 'zig':
        // an orange hoodie with a zigzag stripe and a pouch pocket
        g.fillStyle = '#ffd04a'; g.beginPath(); g.moveTo(0, 22); for (let x = 0; x <= 64; x += 8) { g.lineTo(x, x % 16 ? 16 : 28); } g.lineTo(64, 34); for (let x = 64; x >= 0; x -= 8) { g.lineTo(x, x % 16 ? 22 : 34); } g.fill();
        g.fillStyle = dark; g.fillRect(16, 44, 32, 14); g.fillStyle = '#f4f4f4'; g.fillRect(24, 0, 3, 14); g.fillRect(37, 0, 3, 14);
        break;
      case 'sky': {
        // sky-captain's coat: double row of brass buttons and a cloud badge
        g.fillStyle = '#f2f2f2'; g.beginPath(); g.moveTo(22, 0); g.lineTo(32, 12); g.lineTo(42, 0); g.fill();
        g.fillStyle = '#d4a017'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(24, 18 + i * 10, 2.4, 0, 7); g.arc(40, 18 + i * 10, 2.4, 0, 7); g.fill(); }
        g.fillRect(0, 0, 12, 4); g.fillRect(52, 0, 12, 4);
        g.fillStyle = '#ffffff'; [[50, 30, 4], [55, 28, 5], [59, 31, 4]].forEach(c => { g.beginPath(); g.arc(c[0], c[1], c[2], 0, 7); g.fill(); });
        g.fillStyle = '#c03a3a'; g.fillRect(0, 50, 64, 5);
        break;
      }
      case 'scarf':
        g.fillStyle = '#8a5ad0'; g.fillRect(10, 0, 44, 9); g.fillRect(38, 6, 9, 30);
        g.fillStyle = '#6a3ab0'; for (let y = 10; y < 36; y += 6) g.fillRect(38, y, 9, 2);
        g.fillStyle = '#f2e040'; g.beginPath(); g.arc(22, 26, 6, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(25, 24, 5, 0, 7); g.fill();
        break;
      case 'smith':
        // a leather apron with a hammer pocket over a rust shirt
        g.fillStyle = '#4a2e1a'; g.fillRect(14, 8, 36, 56); g.fillRect(14, 0, 4, 10); g.fillRect(46, 0, 4, 10);
        g.fillStyle = '#6a4428'; g.fillRect(20, 34, 24, 14);
        g.fillStyle = '#c8c8d0'; g.fillRect(36, 26, 3, 14); g.fillRect(32, 24, 11, 5);
        g.fillStyle = '#d4a017'; [[17, 12], [47, 12]].forEach(p => { g.beginPath(); g.arc(p[0], p[1], 2, 0, 7); g.fill(); });
        break;
      case 'pirate':
        // striped shirt with an open black vest and a red sash
        g.fillStyle = '#c82a2a'; for (let y = 4; y < 64; y += 10) g.fillRect(0, y, 64, 4);
        g.fillStyle = '#1e1a1a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(20, 0); g.lineTo(26, 46); g.lineTo(0, 46); g.fill(); g.beginPath(); g.moveTo(64, 0); g.lineTo(44, 0); g.lineTo(38, 46); g.lineTo(64, 46); g.fill();
        g.fillStyle = '#8a1a1a'; g.fillRect(0, 46, 64, 8); g.fillStyle = '#d4a017'; g.fillRect(29, 46, 6, 8);
        break;
      case 'moth': {
        // a dusky gown with big moth eye-spots
        const tr = def.trim || '#c8a0e0';
        g.fillStyle = dark; g.beginPath(); g.moveTo(14, 0); g.lineTo(32, 18); g.lineTo(50, 0); g.fill();
        [[16, 34], [48, 34]].forEach(p => { g.fillStyle = tr; g.beginPath(); g.arc(p[0], p[1], 9, 0, 7); g.fill(); g.fillStyle = '#2a1a3a'; g.beginPath(); g.arc(p[0], p[1], 5, 0, 7); g.fill(); g.fillStyle = '#f2e0ff'; g.beginPath(); g.arc(p[0] - 1.5, p[1] - 1.5, 1.6, 0, 7); g.fill(); });
        g.fillStyle = tr; g.fillRect(30, 18, 4, 46);
        break;
      }
      case 'hunting':
        g.fillStyle = dark; g.fillRect(8, 30, 14, 12); g.fillRect(42, 30, 14, 12);
        g.fillStyle = '#3a2a14'; g.save(); g.translate(32, 32); g.rotate(0.7); g.fillRect(-40, -4, 80, 7); g.restore();
        g.fillStyle = '#d4a017'; for (let i = 0; i < 5; i++) g.fillRect(16 + i * 7, 18 + i * 7, 3, 5);
        break;
    }
  }, false);
}

/* ---------- sculpted parts from Blender (js/models.js, built by tools/build_models.py) ---------- */
function b64(s, Type) { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Type(u.buffer); }
function partGeo(name) {
  const m = X.MODELS && X.MODELS[name];
  if (!m) return null;
  const p = b64(m.p, Int16Array), n = b64(m.n, Int8Array), g = new T.BufferGeometry();
  const pos = new Float32Array(p.length), nor = new Float32Array(n.length);
  for (let i = 0; i < p.length; i++) pos[i] = p[i] / 32767;
  for (let i = 0; i < n.length; i++) nor[i] = n[i] / 127;
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.BufferAttribute(nor, 3));
  g.setIndex(new T.BufferAttribute(b64(m.i, m.w ? Uint32Array : Uint16Array), 1));
  return g;
}
// the face is painted on a band that wraps the head, the same layout as the old round head
function headGeo() {
  const g = partGeo('head').toNonIndexed(), p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = 0.5 + Math.atan2(p.getX(i), p.getZ(i)) / (Math.PI * 2); uv[i * 2 + 1] = (p.getY(i) + 0.135) / 0.27; }
  for (let t = 0; t < p.count; t += 3) {
    const us = [uv[t * 2], uv[t * 2 + 2], uv[t * 2 + 4]];
    if (Math.max(...us) - Math.min(...us) > 0.5) for (let k = 0; k < 3; k++) if (us[k] > 0.5) uv[(t + k) * 2] -= 1;
  }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  return g;
}
// the torso: the print goes on the front, the sides and back stay plain
function torsoGeo() {
  const src = partGeo('torso').toNonIndexed(), p = src.attributes.position, nr = src.attributes.normal;
  const back = [], front = [];
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  for (let t = 0; t < p.count; t += 3) {
    a.fromBufferAttribute(p, t); b.fromBufferAttribute(p, t + 1); c.fromBufferAttribute(p, t + 2);
    const nz = b.clone().sub(a).cross(c.clone().sub(a)).normalize().z;
    (nz > 0.55 ? front : back).push(t);
  }
  const order = back.concat(front), n = p.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  order.forEach((t, j) => { for (let k = 0; k < 3; k++) { const i = t + k, o = j * 3 + k, y = p.getY(i), w = 0.46 * (1 - 0.2 * (y + 0.25) / 0.5);
    pos.set([p.getX(i), y, p.getZ(i)], o * 3); nor.set([nr.getX(i), nr.getY(i), nr.getZ(i)], o * 3); uv.set([0.5 + p.getX(i) / w, (y + 0.25) / 0.5], o * 2); } });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  g.addGroup(0, back.length * 3, 0); g.addGroup(back.length * 3, front.length * 3, 1);
  return g;
}

/* ---------- shared figure geometry ---------- */
const G = {};
function geo() {
  if (G.leg) return G;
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
  G.sculpted = !!(X.MODELS && X.MODELS.head);
  if (G.sculpted) {
    ['leg', 'foot', 'hip', 'arm', 'hand', 'ear', 'earIn', 'ratEar'].forEach(k => { G['m_' + k] = partGeo(k); });
    G.m_head = headGeo(); G.m_torso = torsoGeo();
  }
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
    case 'bun': add(cap(0.168, 0.55), 0, -0.02, 0); add(new T.SphereGeometry(0.16, 16, 10), 0, -0.06, -0.07).scale.set(1.02, 0.72, 0.62); add(new T.SphereGeometry(0.085, 12, 10), 0, 0.08, -0.15); break;
    case 'bowler': add(cap(0.175), 0, 0.03, 0).scale.set(1, 0.9, 1); add(new T.CylinderGeometry(0.235, 0.235, 0.02, 20), 0, 0.03, 0); break;
    case 'slick': add(cap(0.167, 0.48), 0, -0.01, 0); add(new T.BoxGeometry(0.29, 0.16, 0.07), 0, -0.08, -0.12); add(new T.SphereGeometry(0.06, 10, 8), 0.05, 0.12, 0.1).scale.set(1.6, 0.6, 1); break;
    case 'side': add(cap(0.167, 0.45), 0, -0.01, 0); add(new T.SphereGeometry(0.155, 16, 10), 0, -0.05, -0.07).scale.set(1, 0.6, 0.6); break;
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
    case 'mane': {
      // a big wavy golden mane that falls past the shoulders, with flying goggles pushed up on top
      add(cap(0.185, 0.56), 0, -0.01, -0.005).scale.set(1.05, 0.95, 1.05);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const a = Math.PI * 0.05 + i / 8 * Math.PI * 0.9; add(new T.SphereGeometry(0.075 - r * 0.005, 9, 7), Math.cos(a) * (0.2 + r * 0.02), 0.02 - r * 0.13, -Math.sin(a) * 0.15 - 0.03 - r * 0.02); }
      [-1, 1].forEach(sd => { for (let k = 0; k < 4; k++) add(new T.SphereGeometry(0.07, 9, 7), sd * (0.19 + (k % 2) * 0.03), -0.04 - k * 0.1, 0.03 - k * 0.02); });
      for (let i = 0; i < 5; i++) { const fr = add(new T.SphereGeometry(0.06, 8, 6), -0.12 + i * 0.06, 0.06 + Math.sin(i) * 0.015, 0.14); fr.scale.set(1.1, 0.7, 0.8); }
      if (h.goggles) { const gm = X.mat('#7ac8ff', 'glass'); const band = add(new T.TorusGeometry(0.19, 0.018, 6, 22, Math.PI), 0, 0.09, 0, X.mat('#5a3418', 'shiny')); band.rotation.set(-1.2, 0, 0);
        [-1, 1].forEach(sd => { const r = add(new T.TorusGeometry(0.05, 0.016, 6, 14), sd * 0.065, 0.16, 0.12, X.mat('#d4a017', 'shiny')); r.rotation.x = -0.9; add(new T.CircleGeometry(0.045, 12), sd * 0.065, 0.162, 0.122, gm).rotation.x = -0.9; }); }
      break;
    }
    case 'cowl': { const hm = X.mat(h.color, 'shiny').clone(); hm.side = T.DoubleSide; add(new T.SphereGeometry(0.205, 18, 10, Math.PI * 0.82, Math.PI * 1.36, 0, Math.PI * 0.62), 0, -0.04, -0.02, hm).scale.set(1.05, 1.15, 1.1); add(new T.SphereGeometry(0.2, 16, 10), 0, -0.13, -0.09).scale.set(1, 0.95, 0.6); break; }
    case 'mothcrown': {
      // fluffy white hair, a little gold tiara and two feathery antennae
      add(cap(0.18, 0.5), 0, -0.01, 0, X.mat('#ffffff', 'shiny')).scale.set(1.05, 0.95, 1.05);
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(new T.SphereGeometry(0.06, 8, 6), Math.cos(a) * 0.16, 0.04, Math.sin(a) * 0.16, X.mat('#ffffff', 'shiny')); }
      const gold = X.mat('#e8c048', 'shiny'); add(new T.CylinderGeometry(0.12, 0.13, 0.05, 16, 1, true), 0, 0.1, 0.02, gold);
      add(new T.OctahedronGeometry(0.035), 0, 0.15, 0.13, X.mat('#ff60e0', 'glow'));
      [-1, 1].forEach(sd => { const a = add(new T.CylinderGeometry(0.012, 0.012, 0.32, 5), sd * 0.07, 0.25, 0.02); a.rotation.z = -sd * 0.5; const f = add(new T.SphereGeometry(0.06, 8, 6), sd * 0.16, 0.39, 0.02); f.scale.set(1.6, 0.6, 0.4); });
      break;
    }
    case 'tuft': add(cap(0.172, 0.42), 0, -0.005, 0).scale.set(1, 0.8, 1); { const t = add(new T.ConeGeometry(0.06, 0.16, 6), 0.02, 0.14, 0.06); t.rotation.set(0.5, 0, -0.3); } add(new T.SphereGeometry(0.06, 8, 6), 0, -0.04, -0.17); add(new T.CylinderGeometry(0.035, 0.02, 0.26, 6), 0, -0.2, -0.19); break;
    case 'spiky': add(cap(0.17, 0.4), 0, -0.01, 0).scale.set(1, 0.75, 1); for (let i = 0; i < 5; i++) { const c = add(new T.ConeGeometry(0.04, 0.13, 5), -0.08 + i * 0.04, 0.09, 0.06 - Math.abs(i - 2) * 0.02); c.rotation.x = 0.3; } break;
    case 'aviator': { add(cap(0.18, 0.5), 0, -0.01, 0).scale.set(1, 0.9, 1.05); [-1, 1].forEach(sd => add(new T.BoxGeometry(0.04, 0.16, 0.1), sd * 0.17, -0.1, 0)); const gm = X.mat('#9ad0ff', 'glass'); [-1, 1].forEach(sd => { const r = add(new T.TorusGeometry(0.045, 0.014, 6, 14), sd * 0.06, 0.06, 0.15, X.mat('#d4a017', 'shiny')); r.rotation.x = -0.4; add(new T.CircleGeometry(0.04, 12), sd * 0.06, 0.06, 0.155, gm).rotation.x = -0.4; }); break; }
    case 'goggles': { const b = add(new T.TorusGeometry(0.163, 0.02, 6, 24), 0, 0.02, 0); b.rotation.x = Math.PI / 2; [-1, 1].forEach(sd => { add(new T.CylinderGeometry(0.05, 0.05, 0.05, 12), sd * 0.065, 0.04, 0.16, X.mat('#d4a017', 'shiny')).rotation.x = Math.PI / 2; add(new T.CircleGeometry(0.038, 12), sd * 0.065, 0.04, 0.187, X.mat('#ff9a3a', 'glow')); }); break; }
    case 'antennae': [-1, 1].forEach(sd => { const a = add(new T.CylinderGeometry(0.012, 0.012, 0.3, 5), sd * 0.07, 0.15, 0.02); a.rotation.z = -sd * 0.45; const f = add(new T.SphereGeometry(0.05, 8, 6), sd * 0.14, 0.29, 0.02); f.scale.set(1.5, 0.7, 0.5); }); add(cap(0.168, 0.35), 0, -0.01, 0); break;
    case 'tricorn': { add(new T.CylinderGeometry(0.2, 0.2, 0.06, 3), 0, 0.06, 0).rotation.y = Math.PI; add(new T.CylinderGeometry(0.13, 0.16, 0.12, 14), 0, 0.12, 0); add(new T.BoxGeometry(0.08, 0.06, 0.02), 0, 0.13, 0.14, X.mat('#f4f4f4', 'shiny')); if (h.feather) { const f = add(new T.ConeGeometry(0.05, 0.34, 6), -0.12, 0.24, -0.04, X.mat(h.feather, 'shiny')); f.rotation.z = 0.7; f.scale.z = 0.4; } break; }
    case 'bandana': add(cap(0.172, 0.42), 0, -0.005, 0).scale.set(1, 0.8, 1); add(new T.SphereGeometry(0.04, 6, 6), 0.06, -0.02, -0.17); { const k = add(new T.BoxGeometry(0.03, 0.12, 0.05), 0.09, -0.08, -0.18); k.rotation.z = 0.3; } break;
    case 'cap': add(cap(0.178, 0.5), 0, -0.01, 0).scale.set(1, 0.72, 1.05); { const br = add(new T.CylinderGeometry(0.13, 0.13, 0.018, 18, 1, false, -Math.PI / 2, Math.PI), 0, -0.005, 0.14); br.scale.set(1, 1, 0.75); br.rotation.x = 0.12; } add(new T.SphereGeometry(0.02, 6, 5), 0, 0.12, 0); break;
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
  if (type === 'lantern') { add(new T.CylinderGeometry(0.008, 0.008, 0.2, 4), '#666', 0, -0.05, 0.05); add(new T.BoxGeometry(0.16, 0.2, 0.16), '#1f5a5a', 0, -0.22, 0.05); add(new T.BoxGeometry(0.11, 0.15, 0.17), '#ffe27a', 0, -0.22, 0.05).material = X.mat('#ffe27a', 'glow'); add(new T.ConeGeometry(0.12, 0.08, 4), '#d4a017', 0, -0.08, 0.05).rotation.y = Math.PI / 4; }
  if (type === 'spyglass') { add(new T.CylinderGeometry(0.035, 0.05, 0.42, 10), '#d4a017', 0, 0, 0.18).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(0.052, 0.052, 0.06, 10), '#5a3a1a', 0, 0, 0.05).rotation.x = Math.PI / 2; }
  if (type === 'hammer') { add(new T.CylinderGeometry(0.025, 0.025, 0.5, 8), '#6a4a2a', 0, 0, 0.2).rotation.x = Math.PI / 2; add(new T.BoxGeometry(0.12, 0.12, 0.24), '#5a5a64', 0, 0, 0.45).rotation.x = Math.PI / 2; }
  if (type === 'pan') { add(new T.CylinderGeometry(0.02, 0.02, 0.3, 6), '#3a2a1a', 0, 0, 0.14).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(0.17, 0.15, 0.05, 16), '#2a2a2a', 0, 0, 0.45); }
  if (type === 'anchor') { add(new T.CylinderGeometry(0.03, 0.03, 0.6, 6), '#5a5a64', 0, 0, 0.3).rotation.x = Math.PI / 2; const a = add(new T.TorusGeometry(0.16, 0.03, 6, 12, Math.PI), '#5a5a64', 0, 0, 0.6); a.rotation.set(Math.PI, Math.PI / 2, 0); add(new T.TorusGeometry(0.05, 0.015, 6, 10), '#5a5a64', 0, 0, 0.02); }
  if (type === 'wand') { add(new T.CylinderGeometry(0.02, 0.025, 0.9, 6), '#3a2a5a', 0, 0.2, 0.04); const m = add(new T.TorusGeometry(0.1, 0.03, 6, 12, Math.PI * 1.4), '#c8a0e0', 0, 0.72, 0.04); m.rotation.z = 0.6; add(new T.SphereGeometry(0.05, 8, 6), '#e0c0ff', 0, 0.72, 0.04).material = X.mat('#e0c0ff', 'glow'); }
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
    [f.legL, f.legR].forEach(l => { mesh(g0.sculpted ? g0.m_leg : g0.leg, legM, l); mesh(g0.sculpted ? g0.m_foot : g0.foot, legM, l); });
  }
  mesh(g0.sculpted ? g0.m_hip : g0.hip, hipM, body, 0, 0.57, 0);
  // torso with its print on the front
  const tt = torsoTexture(def);
  const front = new T.MeshPhongMaterial({ map: tt, shininess: 40 }); mats.push(front);
  f.torso = g0.sculpted ? new T.Mesh(g0.m_torso, [torsoM, front]) : new T.Mesh(g0.torso, [torsoM, torsoM, torsoM, torsoM, front, torsoM]); f.torso.position.y = 0.88; f.torso.castShadow = true; body.add(f.torso);
  if (def.key) { const k = new T.Group(); const km = M('#e8c860'); mesh(new T.CylinderGeometry(0.025, 0.025, 0.18, 8), km, k, 0, 0, -0.09).rotation.x = Math.PI / 2; mesh(new T.TorusGeometry(0.08, 0.025, 6, 12), km, k, 0, 0, -0.2); k.position.set(0, 0.92, -0.12); body.add(k); f.key = k; }
  // arms
  f.armL = new T.Group(); f.armR = new T.Group();
  f.armL.position.set(-0.27, 1.06, 0); f.armR.position.set(0.27, 1.06, 0);
  f.armL.rotation.z = -0.12; f.armR.rotation.z = 0.12;
  body.add(f.armL, f.armR);
  const armM = def.sleeves ? M(def.sleeves) : torsoM;
  [f.armL, f.armR].forEach(a => { mesh(g0.sculpted ? g0.m_arm : g0.arm, armM, a); mesh(g0.sculpted ? g0.m_hand : g0.hand, skinM, a); });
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
  if (def.wings) {
    // two big moth wings with eye spots, flapping from the shoulders
    const w = def.wings;
    const tex = X.canvasTex(128, 128, g => {
      g.fillStyle = w.edge; g.beginPath(); g.ellipse(64, 44, 60, 42, -0.25, 0, 7); g.fill(); g.beginPath(); g.ellipse(60, 98, 44, 28, 0.35, 0, 7); g.fill();
      g.fillStyle = w.color; g.beginPath(); g.ellipse(64, 44, 52, 34, -0.25, 0, 7); g.fill(); g.beginPath(); g.ellipse(60, 98, 36, 21, 0.35, 0, 7); g.fill();
      [[72, 40, 15], [58, 98, 9]].forEach(e => { g.fillStyle = '#f8e8ff'; g.beginPath(); g.arc(e[0], e[1], e[2], 0, 7); g.fill(); g.fillStyle = w.spot; g.beginPath(); g.arc(e[0], e[1], e[2] * 0.7, 0, 7); g.fill(); g.fillStyle = '#1a0a2a'; g.beginPath(); g.arc(e[0], e[1], e[2] * 0.35, 0, 7); g.fill(); });
    }, false);
    const wm = new T.MeshPhongMaterial({ map: tex, transparent: true, alphaTest: 0.4, side: T.DoubleSide, shininess: 20 }); mats.push(wm);
    f.wings = [-1, 1].map(sd => {
      const pv = new T.Group(); pv.position.set(sd * 0.05, 1.0, -0.15); body.add(pv);
      const pl = new T.Mesh(new T.PlaneGeometry(0.85, 0.85), wm); pl.position.set(sd * 0.42, 0.05, 0); pl.scale.x = sd; pv.add(pl);
      pv.userData.sd = sd; return pv;
    });
  }
  if (def.ruff) { const rm = M(def.ruff); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mesh(new T.SphereGeometry(0.07, 8, 6), rm, body, Math.cos(a) * 0.17, 1.13, Math.sin(a) * 0.12); } }
  const item = itemMesh(def.hand); item.position.set(0, -0.37, 0.05); f.armR.add(item); f.item = item;
  // head
  mesh(g0.neck, skinM, body, 0, 1.15, 0);
  f.head = new T.Group(); f.head.position.y = 1.32; body.add(f.head);
  const faceM = new T.MeshPhongMaterial({ map: faceTexture(def), shininess: 30 }); mats.push(faceM);
  if (g0.sculpted) { const hm = new T.Mesh(g0.m_head, faceM); hm.castShadow = true; f.head.add(hm); }
  else { const hm = new T.Mesh(g0.head, [faceM, skinM, skinM]); hm.rotation.y = Math.PI; hm.castShadow = true; f.head.add(hm); mesh(g0.headStud, skinM, f.head, 0, 0.16, 0); }
  const hat = hatMesh(def.hat, def.skin); hat.position.y = g0.sculpted ? 0.1 : 0.13; if (g0.sculpted) hat.scale.set(1.08, 1, 1.08); f.head.add(hat);
  if (def.cat || def.rat) {
    const c = def.cat || def.rat, em = M(c.ears), im = M(c.inner || c.ears);
    [-1, 1].forEach(sd => {
      if (def.cat) {
        const big = c.big ? 1.3 : 1, up = def.hat && def.hat.type !== 'none' && def.hat.type !== 'goggles' && def.hat.type !== 'spiky' ? 0.06 : 0, wx = up ? 0.115 : 0.1;
        if (g0.sculpted) {
          [[g0.m_ear, em], [g0.m_earIn, im]].forEach(([gg, mm], q) => { const e = mesh(gg, mm, f.head, sd * (wx + 0.005), 0.105 + up * 0.9, -0.005 + q * 0.004); e.rotation.set(-0.12, -sd * 0.3, -sd * 0.3); e.scale.setScalar(big); });
        } else {
          const e = mesh(new T.ConeGeometry(0.075 * big, 0.15 * big, 4), em, f.head, sd * wx, 0.2 + up + (big - 1) * 0.05, -0.01); e.rotation.set(0, Math.PI / 4, -sd * 0.28);
          const n = mesh(new T.ConeGeometry(0.045 * big, 0.1 * big, 3), im, f.head, sd * wx, 0.19 + up + (big - 1) * 0.05, 0.035); n.rotation.z = -sd * 0.28;
        }
        if (c.tufts) { const t = mesh(new T.ConeGeometry(0.018, 0.09, 4), M(c.tufts), f.head, sd * (wx + 0.04), 0.31 + up, -0.01); t.rotation.z = -sd * 0.28; }
      } else {
        if (g0.sculpted) {
          const e = mesh(g0.m_ratEar, em, f.head, sd * 0.14, 0.17, -0.02); e.rotation.set(-0.15, -sd * 0.35, -sd * 0.4);
          const n = mesh(g0.m_ratEar, im, f.head, sd * 0.142, 0.168, -0.004); n.rotation.copy(e.rotation); n.scale.set(0.66, 0.66, 0.6);
        } else {
          const e = mesh(new T.CylinderGeometry(0.085, 0.085, 0.03, 14), em, f.head, sd * 0.13, 0.19, -0.01); e.rotation.set(Math.PI / 2, 0, -sd * 0.4);
          const n = mesh(new T.CylinderGeometry(0.055, 0.055, 0.032, 12), im, f.head, sd * 0.13, 0.19, 0.0); n.rotation.set(Math.PI / 2, 0, -sd * 0.4);
        }
      }
    });
    // the tail: a tube curling out from the back of the hips
    const pts = def.cat ? [[0, 0, 0], [0, -0.06, -0.16], [0.02, 0.06, -0.32], [0.05, 0.3, -0.38], [0.08, 0.46, -0.3]] : [[0, 0, 0], [0, -0.18, -0.2], [0, -0.42, -0.32], [0.1, -0.5, -0.6], [0.22, -0.5, -0.8]];
    const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2])));
    const tail = new T.Group(); tail.position.set(0, 0.6, -0.12); if (c.tail) body.add(tail);
    const tw = def.cat ? (c.fluffy ? 0.055 : 0.04) : 0.022;
    mesh(new T.TubeGeometry(curve, 16, tw, 7), M(c.tail), tail);
    if (def.cat) {
      if (c.rings) for (let k = 1; k < 4; k++) { const r = mesh(new T.TorusGeometry(tw + 0.004, 0.012, 5, 10), M(c.rings), tail); const pt = curve.getPoint(0.25 + k * 0.17), tg = curve.getTangent(0.25 + k * 0.17); r.position.copy(pt); r.lookAt(pt.clone().add(tg)); }
      const tip = mesh(new T.SphereGeometry(tw * 1.15, 8, 6), M(c.tip || c.tail), tail); tip.position.copy(curve.getPoint(1));
    }
    f.tail = tail;
  }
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
  if (f.wings) { const fl = s.glide || s.air ? Math.sin(f.t * 16) * 0.6 : Math.sin(f.t * 3) * 0.25; f.wings.forEach(w => { w.rotation.y = w.userData.sd * (0.35 + fl); }); }
  if (f.tail) f.tail.rotation.y = Math.sin(f.t * (sp > 0.1 ? 9 : 2.4)) * (sp > 0.1 ? 0.25 : 0.35);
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
