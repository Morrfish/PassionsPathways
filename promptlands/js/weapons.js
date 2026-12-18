/* Promptlands: weapons and tools. Reads a description ("flaming golden sword") into a weapon and draws its little picture.
   PL.parseWeapon(text, variant) -> { spec, name, understood, unknown, traits }      PL.weaponIcon(spec, size) -> canvas */
(function () {
  'use strict';
  const PL = window.PL, U = PL.util;
  const TYPES = {
    sword: { words: ['sword', 'blade', 'saber', 'katana', 'cutlass', 'broadsword'], dmg: 5, cd: .4, reach: 4.6, text: 'A sword: a good all-round weapon', icon: '🗡️' },
    axe: { words: ['axe', 'ax', 'hatchet', 'battleaxe'], dmg: 7, cd: .62, reach: 4.4, text: 'An axe: hits hard, a bit slow', icon: '🪓' },
    pickaxe: { words: ['pickaxe', 'pick', 'drill', 'shovel', 'digger'], dmg: 3, cd: .4, reach: 4.6, mine: true, text: 'A pickaxe: digs through blocks very fast', icon: '⛏️' },
    hammer: { words: ['hammer', 'mace', 'club', 'bat', 'maul', 'mallet'], dmg: 8, cd: .85, reach: 4.4, knock: 2, text: 'A hammer: slow, heavy, sends monsters flying', icon: '🔨' },
    spear: { words: ['spear', 'trident', 'lance', 'pike', 'halberd', 'pitchfork'], dmg: 5, cd: .5, reach: 6.8, text: 'A spear: reaches a long way', icon: '🔱' },
    dagger: { words: ['dagger', 'knife', 'shiv', 'claw', 'claws'], dmg: 3, cd: .2, reach: 4, text: 'A dagger: small, but very quick', icon: '🔪' },
    bow: { words: ['bow', 'crossbow', 'slingshot', 'blaster', 'cannon', 'launcher', 'gun'], dmg: 4, cd: .6, reach: 28, ranged: true, text: 'Shoots from far away', icon: '🏹' },
    wand: { words: ['wand', 'staff', 'scepter', 'sceptre', 'rod', 'spellbook', 'orb'], dmg: 3, cd: .45, reach: 22, ranged: true, text: 'A wand: casts magic from far away', icon: '🪄' }
  };
  const ELEMENTS = {
    fire: { words: ['fire', 'flaming', 'flame', 'fiery', 'burning', 'lava', 'magma', 'blazing', 'inferno', 'hot', 'sun', 'dragon'], color: [255, 120, 30], text: '🔥 Fire: burns for extra damage' },
    ice: { words: ['ice', 'icy', 'frost', 'frozen', 'freezing', 'snow', 'cold', 'winter', 'blizzard'], color: [130, 220, 255], text: '❄️ Ice: freezes monsters so they move slowly' },
    lightning: { words: ['lightning', 'thunder', 'electric', 'storm', 'shock', 'shocking', 'zap', 'tesla', 'spark'], color: [255, 240, 90], text: '⚡ Lightning: jumps to a second monster' },
    poison: { words: ['poison', 'toxic', 'venom', 'acid', 'slime', 'swamp', 'rotten'], color: [130, 220, 60], text: '☠️ Poison: keeps hurting for a few seconds' },
    wind: { words: ['wind', 'windy', 'tornado', 'air', 'gust', 'hurricane', 'cloud'], color: [220, 240, 255], text: '🌬️ Wind: blows monsters far away' },
    magic: { words: ['magic', 'magical', 'enchanted', 'mystic', 'arcane', 'wizard', 'star', 'cosmic', 'galaxy', 'rainbow', 'crystal'], color: [190, 110, 255], text: '✨ Magic: sparkles, and hits a little harder' }
  };
  const MODS = { giant: [1.5, 1.45], huge: [1.5, 1.45], heavy: [1.4, 1.4], big: [1.25, 1.2], massive: [1.6, 1.5], mega: [1.5, 1.3], tiny: [.6, .6], small: [.75, .7], little: [.75, .7], quick: [.8, .6], fast: [.8, .6], light: [.85, .7], speedy: [.8, .55], legendary: [1.4, 1], epic: [1.3, 1], super: [1.25, 1], ultimate: [1.45, 1], mighty: [1.3, 1], sharp: [1.2, 1], rusty: [.7, 1], old: [.8, 1], broken: [.6, 1], wooden: [.75, .9], toy: [.4, .8] };
  const SKIP = new Set('a an the of and with that this it is my made from for very really super-duper'.split(' '));
  const find = (table, w) => { for (const k in table) if (table[k].words.indexOf(w) >= 0) return k; return null; };

  PL.parseWeapon = function (text, variant) {
    variant = variant | 0;
    const words = String(text || '').toLowerCase().replace(/[^a-z0-9\s'-]/g, ' ').replace(/['-]/g, '').split(/\s+/).filter(Boolean).slice(0, 30);
    const understood = [], skip = new Set(); let type = null, el = null, dm = 1, cm = 1;
    words.forEach(function (w0) {
      const tries = [w0]; if (w0.endsWith('s')) tries.push(w0.slice(0, -1));
      for (const w of tries) {
        const t = find(TYPES, w); if (t) { type = t; understood.push({ word: w0, what: 'look' }); skip.add(w0); return; }
        const e = find(ELEMENTS, w); if (e) { el = e; understood.push({ word: w0, what: 'power' }); return; }
        if (MODS[w]) { dm *= MODS[w][0]; cm *= MODS[w][1]; understood.push({ word: w0, what: 'size' }); skip.add(w0); return; }
      }
    });
    const skin = PL.parsePrompt(words.join(' '), variant, { skip, noStamp: true });
    skin.understood.forEach(u => { if (u.what === 'color' || u.what === 'shade') understood.push(u); });
    const seed = (U.hashStr(words.join(' ')) + variant * 7919) >>> 0, r = U.rng(seed);
    if (!type) type = ['sword', 'axe', 'hammer', 'spear', 'dagger', 'wand'][Math.floor(r() * 6)];
    const T = TYPES[type];
    let c1 = skin.spec.c1, c2 = skin.spec.c2;
    if (!skin.userColors) { c1 = el ? U.mix(ELEMENTS[el].color, [235, 235, 245], .35).map(Math.round) : type === 'bow' ? [150, 100, 55] : [200, 208, 220]; c2 = el ? ELEMENTS[el].color : [232, 190, 60]; }
    const dmg = U.clamp(Math.round(T.dmg * dm * (el === 'magic' ? 1.2 : 1) + (variant ? (r() - .5) * 1.5 : 0)), 1, 14);
    const spec = { type, dmg, cd: U.clamp(T.cd * cm, .15, 1.4), reach: T.reach, ranged: !!T.ranged, mine: !!T.mine, knock: (T.knock || 1) * (el === 'wind' ? 2.5 : 1) * Math.sqrt(dm), el: el || '', c1, c2, seed, big: U.clamp(Math.sqrt(dm), .75, 1.3) };
    const keep = words.filter(w => !SKIP.has(w)).slice(0, 4);
    let name = ''; for (const w of keep) { const n = (name ? name + ' ' : '') + w[0].toUpperCase() + w.slice(1); if (n.length > 26 && name) break; name = n; }
    return { spec, name: name || 'Mystery Weapon', understood, unknown: skin.unknown.filter(w => !skip.has(w)), traits: PL.weaponTraits(spec) };
  };
  PL.weaponTraits = function (S) {
    const T = TYPES[S.type], out = [[T.icon, T.text]];
    out.push(['💪', 'Hits for ' + S.dmg + (S.dmg >= 9 ? ' (huge!)' : S.dmg >= 6 ? ' (strong)' : S.dmg <= 2 ? ' (gentle)' : '')]);
    out.push(['⏱️', S.cd < .3 ? 'Very fast' : S.cd < .5 ? 'Fast' : S.cd < .8 ? 'A bit slow' : 'Slow']);
    if (S.el) out.push([ELEMENTS[S.el].text.slice(0, 2), ELEMENTS[S.el].text.slice(2).trim()]);
    return out;
  };
  PL.WEAPON_IDEAS = ['flaming golden sword', 'giant ice hammer', 'lightning spear', 'quick poison dagger', 'rainbow magic wand', 'crystal bow', 'legendary diamond pickaxe', 'tiny wooden sword', 'tornado axe', 'purple wizard staff'];
  PL.WEAPON_HINTS = { 'What it is': ['sword', 'axe', 'pickaxe', 'hammer', 'spear', 'dagger', 'bow', 'wand'], 'Its power': ['flaming', 'ice', 'lightning', 'poison', 'wind', 'magic'], 'How big': ['giant', 'heavy', 'quick', 'tiny', 'legendary'] };
  PL.elementColor = el => el && ELEMENTS[el] ? ELEMENTS[el].color.map(v => v / 255) : [1, 1, 1];

  /* the little 16x16 picture, drawn along the diagonal from the handle (bottom left) to the tip (top right) */
  PL.weaponIcon = function (S, size) {
    const px = new Uint8ClampedArray(16 * 16 * 4);
    const set = (x, y, c, l) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x > 15 || y > 15) return; const i = (x + y * 16) * 4, k = l || 1; px[i] = U.clamp(c[0] * k, 0, 255); px[i + 1] = U.clamp(c[1] * k, 0, 255); px[i + 2] = U.clamp(c[2] * k, 0, 255); px[i + 3] = 255; };
    const at = t => [1 + t, 14 - t];                                 // a point along the weapon
    const wood = [128, 84, 44], c1 = S.c1, c2 = S.c2, glow = S.el ? ELEMENTS[S.el].color : null;
    const shaft = (a, b, c) => { for (let t = a; t <= b; t++) { const p = at(t); set(p[0], p[1], c, t % 2 ? 1 : .85); } };
    const blade = (a, b, w) => { for (let t = a; t <= b; t++) { const p = at(t); set(p[0], p[1], c1, 1.12); if (w > 1 && t < b) { set(p[0] + 1, p[1], c1, .82); set(p[0], p[1] - 1, c1, 1.25); } } };
    const T = S.type;
    if (T === 'sword') { shaft(0, 2, wood); [[-1, -1], [0, 0], [1, 1], [-2, -2], [2, 2]].forEach(o => { const p = at(3.5); set(p[0] + o[0], p[1] + o[1], c2); }); blade(4, 13, 2); }
    else if (T === 'dagger') { shaft(2, 4, wood); [[-1, -1], [0, 0], [1, 1]].forEach(o => { const p = at(5.5); set(p[0] + o[0], p[1] + o[1], c2); }); blade(6, 10, 2); }
    else if (T === 'spear') { shaft(0, 10, wood); blade(10, 13, 2); const p = at(10); set(p[0] - 1, p[1] - 1, c1, .9); set(p[0] + 1, p[1] + 1, c1, .9); }
    else if (T === 'axe') { shaft(0, 12, wood); for (let a = 0; a < 5; a++) for (let b = 0; b < 4 - Math.abs(a - 2); b++) { const p = at(8 + a); set(p[0] + 1 + b, p[1] + 1 + b - (a > 2 ? 0 : 0), c1, b === 3 - Math.abs(a - 2) ? 1.25 : .95); } }
    else if (T === 'pickaxe') { shaft(0, 11, wood); for (let k = -5; k <= 5; k++) { const p = at(11 - Math.abs(k) * .45); set(p[0] + k * .7, p[1] + k * .7, c1, k % 2 ? 1.1 : .9); set(p[0] + k * .7 + (k > 0 ? 0 : 1), p[1] + k * .7 + (k > 0 ? -1 : 0), c1, 1.2); } }
    else if (T === 'hammer') { shaft(0, 9, wood); for (let a = -2; a <= 3; a++) for (let b = -2; b <= 2; b++) { const p = at(11); set(p[0] + a * .5 + b, p[1] - a * .5 + b, c1, b === -2 ? 1.25 : b === 2 ? .75 : 1); set(p[0] + a * .5 + b + 1, p[1] - a * .5 + b, c1, b === 2 ? .75 : 1); } }
    else if (T === 'bow') { for (let k = 0; k <= 12; k++) { const u = k / 12, bx = 2 + u * 11 + Math.sin(u * Math.PI) * 3.2, by = 2 + u * 11 - Math.sin(u * Math.PI) * 3.2; set(bx, by, c1, k % 2 ? 1.1 : .9); set(2 + u * 11, 2 + u * 11, [235, 235, 235]); } shaft(4, 11, [200, 200, 205]); const p = at(12); set(p[0], p[1], c2); set(p[0] - 1, p[1], c2); set(p[0], p[1] + 1, c2); }
    else { shaft(0, 10, c2.map(v => v * .7)); const p = at(12), g = glow || c1; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) set(p[0] + a, p[1] + b, g, a === -1 && b === -1 ? 1.4 : (a + b > 0 ? .8 : 1.1)); set(p[0] + 2, p[1] - 2, g, 1.4); set(p[0] - 3, p[1] - 1, g, 1.3); }
    if (glow && T !== 'wand') { const r = U.rng(S.seed + 5); for (let k = 0; k < 5; k++) { const p = at(6 + Math.floor(r() * 8)); set(p[0] + (r() < .5 ? 1 : -1) * (1 + Math.floor(r() * 2)), p[1] + (r() < .5 ? 1 : -1), glow, 1.1); } }
    // a dark edge so it shows up against anything
    const out = px.slice();
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const i = (x + y * 16) * 4; if (px[i + 3]) continue; let near = false; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(o => { const nx = x + o[0], ny = y + o[1]; if (nx >= 0 && ny >= 0 && nx < 16 && ny < 16 && px[(nx + ny * 16) * 4 + 3]) near = true; }); if (near) { out[i] = 22; out[i + 1] = 18; out[i + 2] = 40; out[i + 3] = 255; } }
    const small = document.createElement('canvas'); small.width = small.height = 16; small.getContext('2d').putImageData(new ImageData(out, 16, 16), 0, 0);
    const c = document.createElement('canvas'); c.width = c.height = size || 48; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(small, 0, 0, c.width, c.height); return c;
  };
})();
