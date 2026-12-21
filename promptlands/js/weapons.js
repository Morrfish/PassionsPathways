/* Promptlands: weapons and tools. Reads a description ("flaming golden sword") into a weapon and draws its picture.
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
    bow: { words: ['bow', 'crossbow', 'slingshot', 'cannon', 'launcher'], dmg: 4, cd: .6, reach: 28, ranged: true, text: 'Shoots arrows that fly and drop', icon: '🏹' },
    laser: { words: ['laser', 'lasergun', 'raygun', 'blaster', 'phaser', 'zapper', 'gun', 'pistol', 'rifle'], dmg: 3, cd: .22, reach: 36, ranged: true, text: 'A laser gun: zaps a bright beam, very fast', icon: '🔫' },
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

  /* ---------- weapons crafted out of blocks: better blocks make better weapons ---------- */
  //            strength, special power, color of the metal
  const BLOCKS = {
    grass: [.7], dirt: [.7], sand: [.75], water: [.7], leaves: [.6], pine: [.6], ladder: [.7], stem: [.7], snow: [.8, 'ice'], mushroom: [.75, 'poison'], mgrass: [.85, 'magic'],
    log: [.9], planks: [.9], glass: [1], cactus: [1, 'poison'], ice: [1, 'ice'], lamp: [1, 'lightning'], sandstone: [1.05], stone: [1.1], brick: [1.15], chest: [1.2],
    coal: [1.2, '', [52, 52, 60]], lava: [1.25, 'fire'], dbrick: [1.3], gold: [1.35, '', [246, 206, 58]], iron: [1.45, '', [222, 226, 234]], portal: [1.45, 'magic'], pframe: [1.5, 'magic'], crystal: [1.55, 'magic'], gem: [1.75, 'lightning', [90, 230, 255]]
  };
  const PATP = { metal: .35, crystal: .4, ice: .1, stone: .1, brick: .15, tiles: .1, marble: .15, honeycomb: .05, scales: .2, lava: .2, plank: -.1, bark: -.1, cloud: -.3, slime: -.25, liquid: -.3, snow: -.2, leaves: -.4, fur: -.3, woven: -.25, sand: -.25, dirt: -.3 };
  PL.blockColor = function (m) {                    // the main color of a block, from its own picture
    const k = BLOCKS[m.key]; if (k && k[2]) return k[2];
    const px = PL.renderTile(m.spec, 'side', 0); let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 128) { r += px[i]; g += px[i + 1]; b += px[i + 2]; n++; }
    return n ? [Math.round(r / n), Math.round(g / n), Math.round(b / n)] : [200, 208, 220];
  };
  PL.blockPower = function (m) {
    const k = BLOCKS[m.key], p = m.props || {}, o = { mul: 1, el: '', cd: 1, knock: 1, color: PL.blockColor(m) };
    if (k) { o.mul = k[0]; o.el = k[1] || ''; if (m.key === 'gold') o.cd = .8; return o; }
    o.mul += PATP[m.spec.pattern] || 0;
    if (p.explosive) o.mul += .5; if (p.prickly) { o.mul += .25; o.el = 'poison'; } if (p.falls) o.mul += .15; if (p.scary) o.mul += .2; if (p.glow) o.mul += .1; if (p.liquid) o.mul -= .3; if (p.ghost) o.mul -= .2;
    if (p.flames || m.spec.pattern === 'lava' || m.spec.pattern === 'fire') o.el = 'fire'; else if (p.slippery) o.el = 'ice'; else if (p.fan || p.floaty) o.el = 'wind'; else if (p.sticky && !o.el) o.el = 'poison'; else if ((p.teleport || p.sparkle) && !o.el) o.el = 'magic'; else if (p.glow && !o.el) o.el = 'lightning';
    if (p.bouncy || p.launch) o.knock = 1.9; if (p.speedy) o.cd = .75;
    o.mul = U.clamp(o.mul, .5, 1.8); return o;
  };
  const grade = v => v >= 1.6 ? 'legendary' : v >= 1.35 ? 'very strong' : v >= 1.12 ? 'strong' : v >= .95 ? 'solid' : v >= .8 ? 'a bit weak' : 'weak';
  PL.craftWeapon = function (a, b, type) {
    const T = TYPES[type] || TYPES.sword, A = PL.blockPower(a), Bp = PL.blockPower(b), hi = Math.max(A.mul, Bp.mul), lo = Math.min(A.mul, Bp.mul), mul = hi * .65 + lo * .35, el = A.el || Bp.el;
    const words = (a.name + ' ' + b.name).split(/\s+/).filter((x, i, l) => l.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i).join(' ');
    const spec = { type: TYPES[type] ? type : 'sword', dmg: U.clamp(Math.round(T.dmg * mul * (el === 'magic' ? 1.1 : 1)), 1, 18), cd: U.clamp(T.cd * A.cd * Bp.cd, .15, 1.4), reach: T.reach, ranged: !!T.ranged, mine: !!T.mine, knock: (T.knock || 1) * (el === 'wind' ? 2.5 : 1) * A.knock * Bp.knock, el, c1: A.color, c2: Bp.color, seed: U.hashStr(words + type), big: U.clamp(.85 + mul * .2, .85, 1.25), made: 1 };
    const traits = PL.weaponTraits(spec);
    traits.push(['🧱', a.name + ' is ' + grade(A.mul) + (a.id !== b.id ? ', ' + b.name + ' is ' + grade(Bp.mul) : '') + '. Better blocks make a stronger weapon.']);
    return { spec, name: (words + ' ' + type[0].toUpperCase() + type.slice(1)).slice(0, 28).trim(), traits, mul };
  };

  /* ---------- the picture: 32x32, drawn along the diagonal from the handle (bottom left) to the tip (top right) ----------
     t is how far along the weapon a dot is (0 to 34), s is how far to the side (up and left is plus). */
  PL.WEAPON_GRIP = { sword: 5, dagger: 8, axe: 7, pickaxe: 7, hammer: 10, spear: 13, bow: 17, wand: 6, laser: 9 };
  /* art a player painted: { pal: up to 16 colors, px: 256 letters for a 16 x 16 picture, '.' for nothing } */
  PL.cleanArt = function (a) { if (!a || typeof a !== 'object' || typeof a.px !== 'string' || !/^[0-9a-f.]{256}$/.test(a.px) || !Array.isArray(a.pal) || !a.pal.length || a.pal.length > 16) return undefined; return { px: a.px, pal: a.pal.map(c => Array.isArray(c) ? [0, 1, 2].map(i => U.clamp(c[i] | 0, 0, 255)) : [128, 128, 128]) }; };
  PL.weaponPixels = function (S) {
    const N = 32, px = new Uint8ClampedArray(N * N * 4), head = new Uint8Array(N * N);
    if (S.art) { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const ch = S.art.px[(x >> 1) + (y >> 1) * 16]; if (ch === '.') continue; const c = S.art.pal[parseInt(ch, 16)] || [128, 128, 128], i = (x + y * N) * 4, k = ((x >> 1) + (y >> 1)) % 2 ? 1 : .95; px[i] = c[0] * k; px[i + 1] = c[1] * k; px[i + 2] = c[2] * k; px[i + 3] = 255; } return px; }
    const c1 = S.c1, c2 = S.c2, wood = [132, 88, 48], glow = S.el && ELEMENTS[S.el] ? ELEMENTS[S.el].color : null, T = S.type;
    const sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const lit = (c, s, w) => sh(c, s > w * .4 ? 1.24 : s < -w * .4 ? .72 : 1);
    const shaft = (t, s, a, b, c, w) => (t >= a && t <= b && Math.abs(s) <= (w || 1.35)) ? sh(c || wood, (Math.floor(t / 2.6) % 2 ? 1 : .84) * (s > .35 ? 1.14 : s < -.35 ? .8 : 1)) : null;
    const H = c => { c.h = 1; return c; };
    const f = function (t, s) {
      const as = Math.abs(s); let c, w;
      if (T === 'sword') {
        w = 3.2 * Math.min(1, (33.6 - t) / 6); if (t >= 10.6 && as <= w) return H(as < .55 && t < 27 ? sh(c1, .86) : lit(c1, s, w));
        if (t >= 8 && t < 10.6 && as <= 6.4) return sh(c2, t > 9.3 ? 1.15 : .85);
        if (t < 2.4 && as <= 2.2) return lit(c2, s, 2.2); return shaft(t, s, 2, 8);
      }
      if (T === 'dagger') {
        w = 2.7 * Math.min(1, (25.6 - t) / 5); if (t >= 13 && as <= w) return H(lit(c1, s, w));
        if (t >= 11 && t < 13 && as <= 4.3) return sh(c2, t > 12 ? 1.15 : .85); if (t >= 4 && t < 5.8 && as <= 2) return lit(c2, s, 2); return shaft(t, s, 5, 11);
      }
      if (T === 'spear') {
        w = t < 28 ? (t - 24) * 1.2 : 4.8 * (34 - t) / 6; if (t >= 24 && t <= 34 && as <= w) return H(as < .5 ? sh(c1, .86) : lit(c1, s, w));
        if (t >= 21.5 && t < 24.5 && as <= 2.1) return sh(c2, Math.floor(t) % 2 ? 1.1 : .85); return shaft(t, s, 0, 24);
      }
      if (T === 'axe') {
        const dt = Math.abs(t - 25);
        if (s >= .8 && dt <= 2.8 + s * .6 && s + dt * dt / 34 <= 10.6) return H(s + dt * dt / 34 > 8.6 ? sh(c1, 1.32) : sh(c1, t > 25 ? 1.06 : .8));
        if (s < -.8 && s >= -4.6 && dt <= 2.4 + s * .45) return H(sh(c1, .78));
        if (dt <= 3 && as <= 2) return sh(c2, t > 25 ? 1.12 : .85); return shaft(t, s, 0, 32);
      }
      if (T === 'pickaxe') {
        const tc = 30.4 - s * s / 24, th = 2.4 - as * .11; if (as <= 13.4 && Math.abs(t - tc) <= th) return H(sh(c1, t > tc + .3 ? 1.26 : t < tc - .5 ? .74 : 1));
        if (t >= 27 && t <= 32.6 && as <= 2.3) return sh(c2, s > 0 ? 1.12 : .85); return shaft(t, s, 0, 30);
      }
      if (T === 'hammer') {
        if (t >= 22.6 && t <= 33.4 && as <= 8.6) { if (as > 6.2) return H(sh(c2, s > 0 ? 1.2 : .8)); return H(sh(c1, (t > 31.4 ? 1.28 : t < 24.4 ? .72 : 1) * (Math.abs(t - 28) < .7 ? .86 : 1))); }
        if (t < 2.2 && as <= 2) return lit(c2, s, 2); return shaft(t, s, 1.5, 27, null, 1.5);
      }
      if (T === 'laser') {
        const g = glow || [90, 240, 255];
        if (t >= 30 && t <= 33.5 && as <= 1.5) return H(sh(g, 1.2));                                   // the glowing tip
        if (t >= 22 && t < 30 && as <= 1.7) return H(sh(c1, Math.floor(t) % 3 ? (s > 0 ? 1.15 : .8) : .6));   // barrel
        if (t >= 10 && t < 22 && s <= 3.6 && s >= -3.2) { if (t > 13 && t < 19 && as < 1.3) return H(sh(g, 1.1)); return H(sh(c1, s > 2 ? 1.25 : s < -1.8 ? .7 : 1)); }
        if (t >= 14 && t <= 19 && s > 3.6 && s <= 5.6) return sh(c2, 1.1);                                // sight on top
        if (t >= 9 && t <= 14 && s < -3.2 && s >= -10) return sh(c2, t > 12 ? 1.1 : .8);                   // grip
        if (t >= 14 && t <= 18 && s < -3.2 && s >= -5.6 && (t > 17 || s < -4.6)) return sh(c2, .7);        // trigger guard
        return null;
      }
      if (T === 'bow') {
        const sc = 9.6 * Math.sin(Math.PI * (t - 1) / 32) - 3.2;
        if (as2(t - 17) <= .75 && s >= -3.2 && s <= 13.6) { if (s > 10) return Math.abs(t - 17) <= (13.6 - s) * .8 ? H(sh(glow || c2, 1.1)) : null; return [226, 208, 170]; }
        if (t >= 1 && t <= 33 && Math.abs(s - sc) <= 1.5) return Math.abs(t - 17) < 3.4 ? sh(c2, s > sc ? 1.15 : .85) : H(sh(c1, s > sc ? 1.2 : .82));
        if (t >= 1.5 && t <= 32.5 && Math.abs(s + 3.2) <= .55) return [236, 236, 240]; return null;
      }
      // wand
      const dx = t - 28.6, d = Math.hypot(dx, s), g = glow || c1;
      if (d <= 4.9) return H(Math.hypot(dx - 1.6, s - 1.6) < 1.5 ? [255, 255, 255] : sh(g, d > 3.6 ? (s + dx < 0 ? .7 : 1.05) : 1.2));
      if (t >= 23.5 && t <= 28 && as >= 4.6 && as <= 6.2) return sh(c2, s > 0 ? 1.15 : .8);
      if (t >= 22 && t < 24.4 && as <= 5.6) return sh(c2, .9);
      if (t < 2.2 && as <= 2) return lit(c2, s, 2);
      c = shaft(t, s, 1.5, 23, sh(c2, .62)); if (c && Math.floor((t + s * 1.6) / 3.2) % 2 === 0) c = sh(c, 1.5); return c;
    };
    function as2(v) { return Math.abs(v); }
    const r = U.rng(S.seed + 11), k = Math.SQRT1_2;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const ax = x + .5 - 4, ay = y + .5 - 28, t = (ax - ay) * k, s = (-ax - ay) * k, c = f(t, s), n = 1 + (r() - .5) * (S.made ? .2 : .1);
      if (!c) continue; const i = (x + y * N) * 4; px[i] = U.clamp(c[0] * n, 0, 255); px[i + 1] = U.clamp(c[1] * n, 0, 255); px[i + 2] = U.clamp(c[2] * n, 0, 255); px[i + 3] = 255; head[x + y * N] = c.h ? 1 : 0;
    }
    const open = (x, y) => x < 0 || y < 0 || x >= N || y >= N || !px[(x + y * N) * 4 + 3];
    if (glow) {                 // the edge of the blade shines with its power, and a few sparks fly off it
      const tint = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (head[x + y * N] && (open(x + 1, y) || open(x - 1, y) || open(x, y + 1) || open(x, y - 1))) tint.push(x + y * N);
      tint.forEach(j => { const i = j * 4; px[i] = (px[i] + glow[0] * 1.6) / 2.6; px[i + 1] = (px[i + 1] + glow[1] * 1.6) / 2.6; px[i + 2] = (px[i + 2] + glow[2] * 1.6) / 2.6; });
      for (let n = 0; n < 7 && tint.length; n++) { const j = tint[Math.floor(r() * tint.length)], x = (j % N) + Math.round((r() - .5) * 5), y = Math.floor(j / N) + Math.round((r() - .5) * 5); if (open(x, y) && x >= 0 && y >= 0 && x < N && y < N) { const i = (x + y * N) * 4; px[i] = glow[0]; px[i + 1] = glow[1]; px[i + 2] = glow[2]; px[i + 3] = 254; } }
    }
    return px;
  };
  PL.weaponIcon = function (S, size) {
    const N = 32, px = PL.weaponPixels(S), out = px.slice();        // a dark edge so it shows up against anything
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (x + y * N) * 4; if (px[i + 3]) continue; let near = false; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(o => { const nx = x + o[0], ny = y + o[1]; if (nx >= 0 && ny >= 0 && nx < N && ny < N && px[(nx + ny * N) * 4 + 3] === 255) near = true; }); if (near) { out[i] = 22; out[i + 1] = 18; out[i + 2] = 40; out[i + 3] = 255; } }
    const small = document.createElement('canvas'); small.width = small.height = N; small.getContext('2d').putImageData(new ImageData(out, N, N), 0, 0);
    const c = document.createElement('canvas'); c.width = c.height = Math.max(N, size || 48); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(small, 0, 0, c.width, c.height); return c;
  };
})();
