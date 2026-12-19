/* Promptlands: the players. A "look" says what your character wears; PL.buildPerson(look) builds it from boxes.
   PL.cleanLook(anything) -> a safe look      PL.defaultLook(text) -> a look made from a name      PL.randomLook() -> a surprise */
(function () {
  'use strict';
  const PL = window.PL, U = PL.util, T = window.THREE;
  const SKIN = ['#f8dcc0', '#eebf98', '#d9a070', '#b87c4c', '#8c5c36', '#5f3d24', '#9ad0ff', '#a8e6a1', '#c9a6ff', '#ffd76a'];
  const HAIRC = ['#2a1d16', '#5a3a1e', '#a8672a', '#e2b24a', '#f4e2a0', '#d9482b', '#f08ad0', '#4aa3ff', '#6ad06a', '#b06ae0', '#f2f2f2', '#22222a'];
  const CLOTH = ['#e8483a', '#f08a2a', '#f5c832', '#58c040', '#2aa87a', '#35b8d8', '#3a78e8', '#6a52e0', '#b050d8', '#f06aa8', '#f4f4f4', '#9aa0aa', '#3a3a46', '#7a5230'];
  const EYEC = ['#22222a', '#5a3a1e', '#2a78d8', '#2aa860', '#8a52d8', '#d84a3a'];
  const OPT = PL.LOOK = {
    skin: SKIN, hairC: HAIRC, shirtC: CLOTH, pantsC: CLOTH, shoesC: CLOTH, accC: CLOTH, eyeC: EYEC,
    hair: ['none', 'short', 'long', 'spiky', 'ponytail', 'curly', 'mohawk', 'buns'],
    eyes: ['dots', 'big', 'happy', 'sleepy', 'wink', 'star'],
    mouth: ['smile', 'grin', 'flat', 'open', 'tongue', 'fang'],
    extra: ['none', 'blush', 'freckles', 'whiskers', 'paint'],
    shirt: ['plain', 'stripes', 'star', 'heart', 'bolt', 'hoodie', 'overalls', 'vest', 'jersey'],
    hat: ['none', 'cap', 'beanie', 'tophat', 'crown', 'wizard', 'headband', 'bunny', 'cat', 'helmet', 'bow', 'halo'],
    glasses: ['none', 'round', 'shades', 'goggles'],
    back: ['none', 'cape', 'backpack', 'wings']
  };
  PL.LOOK_LABELS = { skin: 'Skin', hair: 'Hair', hairC: 'Hair color', eyes: 'Eyes', eyeC: 'Eye color', mouth: 'Mouth', extra: 'Face extras', shirt: 'Shirt', shirtC: 'Shirt color', pantsC: 'Pants', shoesC: 'Shoes', hat: 'Hat', glasses: 'Glasses', back: 'On your back', accC: 'Accessory color' };
  PL.LOOK_GROUPS = { '🙂 Face': ['skin', 'eyes', 'eyeC', 'mouth', 'extra', 'hair', 'hairC'], '👕 Clothes': ['shirt', 'shirtC', 'pantsC', 'shoesC'], '🎩 Accessories': ['hat', 'glasses', 'back', 'accC'] };
  const KEYS = Object.keys(OPT);
  PL.cleanLook = function (o) {            // only ever numbers that point into the lists above, so nothing odd can come over the internet
    const l = {}; o = o && typeof o === 'object' ? o : {};
    KEYS.forEach(k => { const v = o[k] | 0; l[k] = v >= 0 && v < OPT[k].length ? v : 0; });
    l.name = String(o.name || '').replace(/[^\w \-]/g, '').slice(0, 16); const su = PL.cleanSuit(o.suit); if (su) l.suit = su; return l;
  };
  PL.defaultLook = function (text) {
    const r = U.rng(U.hashStr('look' + text)), pick = k => Math.floor(r() * OPT[k].length);
    return PL.cleanLook({ skin: Math.floor(r() * 6), hair: 1 + Math.floor(r() * 5), hairC: Math.floor(r() * 6), eyes: 0, mouth: 0, shirtC: pick('shirtC'), pantsC: 6 + Math.floor(r() * 3), shoesC: 12, accC: pick('accC'), eyeC: 0 });
  };
  PL.randomLook = function () { const l = {}; KEYS.forEach(k => { l[k] = Math.floor(Math.random() * OPT[k].length); }); if (Math.random() < .5) l.glasses = 0; if (Math.random() < .4) l.back = 0; if (Math.random() < .3) l.hat = 0; if (l.skin > 5 && Math.random() < .7) l.skin = Math.floor(Math.random() * 6); return PL.cleanLook(l); };

  const hex = h => U.hexRgb(h), css = c => 'rgb(' + c.map(v => Math.round(U.clamp(v, 0, 255))).join(',') + ')', sh = (c, k) => c.map(v => v * k);
  /* the face: a 16x16 picture on the front of the head */
  PL.faceCanvas = function (L) {
    const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
    const skin = hex(SKIN[L.skin]), dark = [34, 28, 40], eye = hex(EYEC[L.eyeC]), acc = hex(CLOTH[L.accC]);
    const d = (x, y, w, h, col) => { g.fillStyle = css(col); g.fillRect(x, y, w || 1, h || 1); };
    d(0, 0, 16, 16, skin); d(0, 13, 16, 3, sh(skin, .94));
    const e = OPT.eyes[L.eyes];
    [3, 10].forEach((x, i) => {
      if (e === 'dots') d(x + 1, 6, 2, 2, eye);
      else if (e === 'big') { d(x, 5, 3, 4, [255, 255, 255]); d(x + 1, 6, 2, 3, eye); d(x + 1, 6, 1, 1, [255, 255, 255]); }
      else if (e === 'happy') { d(x, 7, 1, 1, dark); d(x + 1, 6, 1, 1, dark); d(x + 2, 7, 1, 1, dark); }
      else if (e === 'sleepy') { d(x, 6, 3, 1, dark); d(x + 1, 7, 2, 1, eye); }
      else if (e === 'wink') { if (i) d(x, 7, 3, 1, dark); else d(x + 1, 6, 2, 2, eye); }
      else { d(x + 1, 5, 1, 3, [255, 214, 60]); d(x, 6, 3, 1, [255, 214, 60]); }
    });
    const m = OPT.mouth[L.mouth], red = [190, 60, 70];
    if (m === 'smile') { d(5, 10, 1, 1, dark); d(10, 10, 1, 1, dark); d(6, 11, 4, 1, dark); }
    else if (m === 'grin') { d(5, 10, 6, 2, dark); d(6, 10, 4, 1, [255, 255, 255]); }
    else if (m === 'flat') d(6, 11, 4, 1, dark);
    else if (m === 'open') { d(6, 10, 4, 3, dark); d(7, 11, 2, 2, red); }
    else if (m === 'tongue') { d(5, 10, 1, 1, dark); d(10, 10, 1, 1, dark); d(6, 11, 4, 1, dark); d(7, 12, 2, 1, [240, 120, 150]); }
    else { d(6, 10, 4, 1, dark); d(6, 11, 1, 1, [255, 255, 255]); d(9, 11, 1, 1, [255, 255, 255]); }
    const x = OPT.extra[L.extra];
    if (x === 'blush') { d(1, 9, 2, 1, [245, 140, 150]); d(13, 9, 2, 1, [245, 140, 150]); }
    else if (x === 'freckles') { [[2, 9], [4, 10], [12, 9], [13, 10], [3, 9]].forEach(p => d(p[0], p[1], 1, 1, sh(skin, .72))); }
    else if (x === 'whiskers') { d(0, 9, 3, 1, dark); d(0, 11, 3, 1, dark); d(13, 9, 3, 1, dark); d(13, 11, 3, 1, dark); d(7, 9, 2, 1, [240, 120, 150]); }
    else if (x === 'paint') { d(2, 9, 3, 1, acc); d(11, 9, 3, 1, acc); }
    return c;
  };
  /* the front of the shirt */
  PL.shirtCanvas = function (L) {
    const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
    const col = hex(CLOTH[L.shirtC]), acc = hex(CLOTH[L.accC]), pants = hex(CLOTH[L.pantsC]), lite = U.rgbHsl(col)[2] > .6 ? sh(col, .7) : U.mix(col, [255, 255, 255], .75);
    const d = (x, y, w, h, k) => { g.fillStyle = css(k); g.fillRect(x, y, w || 1, h || 1); };
    d(0, 0, 16, 16, col); const s = OPT.shirt[L.shirt];
    if (s === 'stripes') for (let y = 1; y < 16; y += 4) d(0, y, 16, 2, lite);
    else if (s === 'star') { d(7, 3, 2, 9, acc); d(4, 6, 8, 2, acc); d(5, 9, 2, 3, acc); d(9, 9, 2, 3, acc); d(6, 5, 4, 5, acc); }
    else if (s === 'heart') { d(4, 4, 3, 3, acc); d(9, 4, 3, 3, acc); d(4, 6, 8, 3, acc); d(5, 9, 6, 1, acc); d(6, 10, 4, 1, acc); d(7, 11, 2, 1, acc); }
    else if (s === 'bolt') { d(8, 2, 3, 3, acc); d(6, 5, 4, 2, acc); d(5, 7, 6, 2, acc); d(7, 9, 3, 2, acc); d(6, 11, 2, 3, acc); }
    else if (s === 'hoodie') { d(3, 10, 10, 4, sh(col, .78)); d(6, 0, 1, 6, lite); d(9, 0, 1, 6, lite); d(5, 0, 6, 1, sh(col, .7)); }
    else if (s === 'overalls') { d(3, 5, 10, 11, pants); d(3, 0, 2, 5, pants); d(11, 0, 2, 5, pants); d(4, 6, 1, 1, [245, 200, 60]); d(11, 6, 1, 1, [245, 200, 60]); d(6, 9, 4, 3, sh(pants, .8)); }
    else if (s === 'vest') { d(0, 0, 5, 16, acc); d(11, 0, 5, 16, acc); d(5, 0, 6, 16, [244, 244, 244]); d(7, 3, 2, 1, sh(acc, .6)); d(7, 7, 2, 1, sh(acc, .6)); d(7, 11, 2, 1, sh(acc, .6)); }
    else if (s === 'jersey') { d(0, 0, 16, 2, lite); d(0, 14, 16, 2, lite); d(5, 4, 6, 2, lite); d(9, 6, 2, 3, lite); d(7, 9, 2, 4, lite); }
    return c;
  };
  const hx = c => '#' + c.map(v => ('0' + Math.round(v).toString(16)).slice(-2)).join('');
  PL.lookColors = L => { if (L.suit) { const G = suitGrid(L.suit); return { skin: hx(G[18 * 16 + 1]), shirt: hx(G[10 * 16 + 1]), acc: CLOTH[L.accC] }; } return { skin: SKIN[L.skin], shirt: CLOTH[L.shirtC], acc: CLOTH[L.accC] }; };


  /* ---------- full skins: a 16 x 32 painting of the whole body, seen from the front ----------
     head: columns 4-11, rows 0-7    body: columns 4-11, rows 8-19    arms: columns 0-3 and 12-15, rows 8-19    legs: columns 4-7 and 8-11, rows 20-31
     A skin is { pal: up to 16 colors, px: 512 letters, one per dot, each a number 0-f into pal }. */
  PL.cleanSuit = function (o) {
    if (!o || typeof o !== 'object' || !Array.isArray(o.pal) || typeof o.px !== 'string' || !/^[0-9a-f]{512}$/.test(o.px) || !o.pal.length || o.pal.length > 16) return null;
    const pal = o.pal.map(c => Array.isArray(c) ? [0, 1, 2].map(i => U.clamp(c[i] | 0, 0, 255)) : [128, 128, 128]); while (pal.length < 16) pal.push([128, 128, 128]);
    return { pal: pal.slice(0, o.pal.length), px: o.px };
  };
  const suitGrid = su => { const G = new Array(512); for (let i = 0; i < 512; i++) G[i] = su.pal[parseInt(su.px[i], 16)] || [128, 128, 128]; return G; };
  function packSuit(G) {                    // squeeze a painting down to 16 colors
    const key = c => (c[0] >> 3) + ',' + (c[1] >> 3) + ',' + (c[2] >> 3), count = {}; G.forEach(c => { const k = key(c); (count[k] = count[k] || { c, n: 0 }).n++; });
    const pal = Object.values(count).sort((a, b) => b.n - a.n).slice(0, 16).map(v => v.c.map(Math.round)); let px = '';
    G.forEach(c => { let b = 0, bd = 1e9; pal.forEach((k, i) => { const d = (k[0] - c[0]) ** 2 + (k[1] - c[1]) ** 2 + (k[2] - c[2]) ** 2; if (d < bd) { bd = d; b = i; } }); px += b.toString(16); });
    return { pal, px };
  }
  PL.suitCanvas = function (su, scale) {     // a little picture of a skin, for buttons
    const G = suitGrid(su), c = document.createElement('canvas'), k = scale || 2; c.width = 16 * k; c.height = 32 * k; const g = c.getContext('2d');
    for (let y = 0; y < 32; y++) for (let x = 0; x < 16; x++) { const body = y < 8 ? x > 3 && x < 12 : y < 20 ? true : x > 3 && x < 12; if (body) { g.fillStyle = css(G[y * 16 + x]); g.fillRect(x * k, y * k, k, k); } }
    return c;
  };
  /* paint a skin from a list of choices */
  PL.makeSuit = function (o) {
    const r = U.rng(o.seed || 1), G = new Array(512).fill(null), dk = (c, k) => sh(c, k == null ? .72 : k), lt = (c, k) => U.mix(c, [255, 255, 255], k == null ? .35 : k);
    const skin = o.skin || hex(SKIN[2]), c1 = o.c1, c2 = o.c2, c3 = o.c3, hair = o.hairC || [42, 29, 22], dark = [30, 26, 38], white = [244, 244, 244];
    const R = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && i < 16 && j >= 0 && j < 32) G[j * 16 + i] = c; };
    const both = (x, y, w, h, c) => { R(x, y, w, h, c); R(16 - x - w, y, w, h, c); };   // the same on the left and the right
    const top = o.top || 'suit', suited = [];                                            // suited: the dots a pattern may go over
    const S = (x, y, w, h, c) => { R(x, y, w, h, c); for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) suited.push(j * 16 + i); };
    // body, arms, legs
    if (top === 'armor') {
      S(4, 8, 8, 12, c1); R(4, 8, 8, 1, lt(c1)); R(4, 13, 8, 1, dk(c1)); R(7, 9, 2, 4, c2); R(5, 15, 6, 1, dk(c1)); R(5, 17, 6, 1, dk(c1)); R(4, 19, 8, 1, c2);
      both(0, 8, 4, 12, c1); both(0, 8, 4, 2, lt(c1)); both(0, 13, 4, 1, c2); both(0, 17, 4, 3, c2);
      R(4, 20, 8, 12, c1); both(4, 25, 4, 1, c2); both(4, 28, 4, 4, c2); both(4, 31, 4, 1, dk(c2));
    } else if (top === 'bare') {
      R(4, 8, 8, 12, skin); R(4, 12, 8, 1, dk(skin, .82)); R(7, 8, 2, 4, dk(skin, .9)); [14, 16].forEach(y => { R(6, y, 1, 1, dk(skin, .82)); R(9, y, 1, 1, dk(skin, .82)); });
      both(0, 8, 4, 12, skin); both(0, 12, 4, 1, dk(skin, .82)); if (o.gloves) both(0, 17, 4, 1, c2);
      R(4, 20, 8, 12, skin); R(4, 19, 8, 7, c1); R(4, 19, 8, 1, c2); both(4, 25, 1, 1, skin); both(6, 25, 1, 1, skin); both(4, 31, 4, 1, dk(skin, .8));
    } else if (top === 'gi') {
      S(4, 8, 8, 12, c1); R(7, 8, 2, 4, o.under || skin); R(6, 8, 1, 2, o.under || skin); R(9, 8, 1, 2, o.under || skin); R(6, 10, 1, 2, dk(c1)); R(9, 10, 1, 2, dk(c1)); R(4, 18, 8, 2, c2); R(9, 19, 1, 1, dk(c2));
      both(0, 8, 4, 6, c1); both(0, 14, 4, 6, skin); both(0, 18, 4, 1, c2);
      S(4, 20, 8, 9, c1); R(4, 29, 8, 3, c3); both(7, 20, 1, 9, dk(c1));
    } else if (top === 'coat') {
      R(4, 8, 8, 12, c1); for (let y = 8; y < 18; y++) R(6, y, 4, 1, y % 2 ? white : c3); R(5, 10, 1, 1, [245, 200, 60]); R(5, 13, 1, 1, [245, 200, 60]); R(10, 10, 1, 1, [245, 200, 60]); R(10, 13, 1, 1, [245, 200, 60]); R(4, 18, 8, 2, c2);
      both(0, 8, 4, 12, c1); both(0, 8, 4, 1, [245, 200, 60]); both(0, 16, 4, 2, white); both(0, 18, 4, 2, skin);
      R(4, 20, 8, 12, dk(c1, .5)); both(4, 26, 4, 6, [86, 56, 34]); both(4, 26, 4, 1, [120, 82, 50]);
    } else if (top === 'robe') {
      S(4, 8, 8, 12, c1); S(4, 20, 8, 12, c1); both(0, 8, 4, 10, c1); both(0, 18, 4, 2, skin); both(0, 17, 4, 1, c2); R(4, 30, 8, 2, c2); R(4, 18, 8, 1, c3); R(7, 8, 2, 3, dk(c1)); R(8, 19, 1, 3, c3);
    } else if (top === 'stripes') {
      for (let y = 8; y < 20; y++) { R(0, y, 16, 1, (y >> 1) % 2 ? c2 : c1); } both(0, 18, 4, 2, skin); R(4, 20, 8, 12, o.legs || dk(c2, .6)); both(4, 29, 4, 3, dark);
    } else if (top === 'tunic') {
      S(4, 8, 8, 12, c1); R(7, 8, 2, 2, skin); R(4, 17, 8, 1, c3); R(7, 17, 2, 1, [245, 200, 60]); both(0, 8, 4, o.sleeves ? 10 : 4, c1); both(0, o.sleeves ? 18 : 12, 4, o.sleeves ? 2 : 8, skin); if (o.gloves) both(0, 16, 4, 2, c3);
      R(4, 20, 8, 12, c2); S(4, 20, 8, 3, c1); both(4, 28, 4, 4, c3);
    } else if (top === 'fur') {
      S(0, 8, 16, 12, c1); S(4, 20, 8, 12, c1); R(6, 10, 4, 8, c2); R(7, 9, 2, 1, c2); if (o.shorts !== false) { R(4, 19, 8, 5, c3); both(4, 24, 1, 1, c3); both(6, 24, 1, 1, c3); } both(0, 19, 1, 1, white); both(2, 19, 1, 1, white); both(4, 31, 1, 1, white); both(6, 31, 1, 1, white);
    } else if (top === 'wraps') {
      R(0, 8, 16, 24, c1); for (let y = 8; y < 32; y++) { if (y % 3 === 0) R(0, y, 16, 1, dk(c1, .78)); else if (r() < .5) R(Math.floor(r() * 14), y, 3, 1, dk(c1, .86)); } R(9, 14, 2, 3, dk(c1, .55));
    } else if (top === 'tux') {
      R(4, 8, 8, 12, c1); R(7, 8, 2, 8, white); R(6, 9, 1, 7, c2); R(9, 9, 1, 7, c2); R(7, 8, 2, 1, c3); R(7, 11, 1, 1, dark); R(7, 13, 1, 1, dark); both(0, 8, 4, 10, c1); both(0, 17, 4, 1, white); both(0, 18, 4, 2, skin); R(4, 20, 8, 12, c1); both(7, 20, 1, 10, dk(c1, .7)); both(4, 30, 4, 2, dark);
    } else if (top === 'dress') {
      S(4, 8, 8, 12, c1); R(6, 8, 4, 1, skin); R(4, 18, 8, 1, c3); both(0, 8, 4, 3, c1); both(0, 11, 4, 9, skin); R(4, 20, 8, 12, skin); S(4, 20, 8, 8, c1); R(4, 27, 8, 1, c2); both(4, 30, 4, 2, c2); [21, 24].forEach(y => { R(5, y, 1, 1, c2); R(10, y, 1, 1, c2); });
    } else if (top === 'snow') {
      R(0, 8, 16, 24, white); R(0, 8, 16, 1, c1); R(5, 9, 2, 3, c1); [11, 14, 17].forEach(y => R(7, y, 2, 1, dark)); R(4, 19, 8, 1, [222, 228, 240]); both(0, 17, 4, 3, c2); both(4, 31, 4, 1, [222, 228, 240]);
    } else {                                                                              // a hero suit
      S(4, 8, 8, 12, c1); both(0, 8, 4, 12, c1); for (let y = 8; y < 17; y++) for (let x = 0; x < 4; x++) suited.push(y * 16 + x, y * 16 + 15 - x);
      both(0, 17, 4, 3, c2); R(4, 19, 8, 1, c3); S(4, 20, 8, 12, o.legs || c1); both(4, 28, 4, 4, c2); if (o.shorts) R(4, 20, 8, 3, c2);
    }
    // head
    const f = o.face || 'normal', hx0 = 4;
    if (f === 'mask') { S(4, 0, 8, 8, c1); both(5, 3, 2, 2, white); both(5, 2, 1, 1, dark); both(6, 2, 1, 1, dark); }
    else if (f === 'ninja') { R(4, 0, 8, 8, c1); R(5, 3, 6, 2, skin); both(6, 3, 1, 1, white); both(6, 4, 1, 1, dark); R(4, 1, 8, 1, c2); }
    else if (f === 'visor') { R(4, 0, 8, 8, c1); R(4, 0, 8, 1, lt(c1)); R(5, 2, 6, 3, [120, 220, 255]); R(5, 2, 3, 1, [215, 245, 255]); R(5, 6, 6, 1, dk(c1)); R(7, 0, 2, 1, c2); }
    else if (f === 'skull') { R(4, 0, 8, 8, white); both(5, 2, 2, 2, dark); R(7, 5, 2, 1, dark); for (let x = 5; x < 11; x += 2) R(x, 7, 1, 1, dark); R(5, 6, 6, 1, [215, 215, 215]); }
    else if (f === 'robot') { R(4, 0, 8, 8, c1); R(4, 0, 8, 1, lt(c1)); R(5, 2, 6, 2, dark); both(5, 2, 2, 2, c3); R(5, 5, 6, 2, dark); for (let x = 5; x < 11; x += 2) R(x, 5, 1, 2, lt(c1)); both(4, 3, 1, 2, c2); }
    else if (f === 'wolf') { S(4, 0, 8, 8, c1); both(4, 0, 2, 1, dk(c1, .6)); both(5, 2, 2, 1, [250, 210, 60]); both(6, 2, 1, 1, dark); R(6, 4, 4, 4, c2); R(7, 4, 2, 1, dark); R(6, 6, 4, 1, dark); R(6, 7, 1, 1, white); R(9, 7, 1, 1, white); }
    else if (f === 'dragon') { S(4, 0, 8, 8, c1); both(4, 0, 1, 2, c3); both(5, 2, 2, 2, [250, 220, 60]); both(6, 2, 1, 2, dark); R(5, 5, 6, 3, c2); both(6, 5, 1, 1, dark); R(5, 7, 6, 1, dark); [5, 7, 9].forEach(x => R(x, 7, 1, 1, white)); }
    else if (f === 'pumpkin') { R(4, 0, 8, 8, [240, 140, 40]); [5, 8, 10].forEach(x => R(x, 0, 1, 8, [214, 116, 30])); R(7, 0, 2, 1, [80, 140, 50]); both(5, 2, 2, 2, [255, 226, 90]); both(5, 2, 1, 1, [240, 140, 40]); R(5, 5, 6, 2, [255, 226, 90]); R(6, 5, 1, 1, [240, 140, 40]); R(9, 5, 1, 1, [240, 140, 40]); R(7, 6, 2, 1, [240, 140, 40]); }
    else if (f === 'snow') { R(4, 0, 8, 8, white); both(5, 2, 1, 1, dark); R(7, 4, 3, 1, [245, 140, 40]); [[5, 5], [6, 6], [7, 6], [8, 6], [9, 6], [10, 5]].forEach(q => R(q[0], q[1], 1, 1, dark)); }
    else if (f === 'wraps') { R(4, 0, 8, 8, c1); [1, 5, 7].forEach(y => R(4, y, 8, 1, dk(c1, .78))); R(5, 3, 6, 1, dark); both(5, 3, 2, 1, c3); R(9, 0, 2, 2, dk(c1, .86)); }
    else if (f === 'ghost') { R(4, 0, 8, 8, white); both(5, 2, 2, 3, dark); R(7, 6, 2, 2, dark); R(4, 0, 8, 1, [226, 232, 246]); }
    else if (f === 'clown') { R(4, 0, 8, 8, white); both(4, 0, 2, 4, c2); both(5, 3, 2, 1, dark); both(5, 2, 1, 1, c3); R(7, 4, 2, 2, [230, 50, 50]); R(5, 6, 6, 1, [230, 50, 50]); both(5, 5, 1, 1, [230, 50, 50]); R(6, 0, 4, 1, white); }
    else {
      R(4, 0, 8, 8, skin);
      if (f === 'glow') { both(5, 3, 2, 1, c3); R(4, 2, 8, 1, dk(skin, .8)); R(6, 6, 4, 1, dark); }
      else { both(5, 3, 2, 1, white); both(6, 3, 1, 1, dark); both(5, 4, 2, 1, skin); R(7, 6, 2, 1, dk(skin, .6)); R(6, 5, 1, 1, dk(skin, .9)); if (o.smile !== false) { R(6, 6, 4, 1, [120, 50, 50]); R(6, 5, 1, 1, skin); } }
      const hs = o.hair || 'short';
      if (hs !== 'none') { R(4, 0, 8, 2, hair); R(4, 2, 1, 2, hair); R(11, 2, 1, 2, hair); if (hs === 'spiky') { [5, 7, 10].forEach(x => R(x, 2, 1, 1, hair)); } if (hs === 'long') { R(4, 2, 1, 6, hair); R(11, 2, 1, 6, hair); } if (hs === 'band') R(4, 1, 8, 1, c2); }
      if (f === 'patch') { R(4, 2, 8, 1, dark); R(5, 3, 2, 2, dark); }
      if (o.beard) { R(5, 6, 6, 2, hair); R(7, 6, 2, 1, dk(skin, .6)); }
      if (hs === 'peak') R(7, 2, 2, 1, hair);
      if (o.fangs) { R(6, 7, 1, 1, white); R(9, 7, 1, 1, white); R(6, 6, 4, 1, [120, 30, 40]); }
      if (o.stitch) { R(4, 2, 8, 1, dk(skin, .7)); [5, 7, 9].forEach(x => R(x, 1, 1, 1, dark)); R(10, 4, 1, 3, dark); R(9, 5, 1, 1, dark); R(11, 5, 1, 1, dark); }
      if (o.crownC) { R(4, 0, 8, 1, o.crownC); [4, 7, 8, 11].forEach(x => R(x, 0, 1, 1, lt(o.crownC, .5))); }
    }
    if (o.hood) { R(4, 0, 8, 2, c1); both(4, 2, 1, 6, c1); R(7, 0, 2, 1, dk(c1, .8));
    }
    // a pattern over the suit
    const pat = o.pattern || 'none', spots = [...new Set(suited)];
    if (pat === 'lines') spots.forEach(i => { const x = i % 16, y = i >> 4; if (G[i] === c1 && (x % 3 === 1 || y % 4 === 2)) G[i] = dk(c1, .7); });
    else if (pat === 'spots') spots.forEach(i => { if ((G[i] === c1) && r() < .2) G[i] = c2; });
    else if (pat === 'scales') spots.forEach(i => { const x = i % 16, y = i >> 4; if (G[i] === c1 && (x + (y >> 1)) % 2 === 0 && y % 2 === 0) G[i] = dk(c1, .8); });
    if (pat === 'cracks') for (let n = 0; n < 9; n++) { let x = Math.floor(r() * 16), y = Math.floor(r() * 30); for (let k = 0; k < 5; k++) { const i = y * 16 + x; if (G[i] && i < 512) G[i] = dk(G[i], .6); x = U.clamp(x + Math.floor(r() * 3) - 1, 0, 15); y = Math.min(31, y + 1); } }
    // a badge on the chest
    const em = o.emblem, E = (x, y, w, h) => R(x, y, w, h, c3);
    if (em === 'star') { E(7, 10, 2, 5); E(5, 11, 6, 2); E(6, 14, 1, 1); E(9, 14, 1, 1); }
    else if (em === 'bolt') { E(8, 9, 2, 2); E(7, 11, 2, 2); E(6, 12, 4, 1); E(7, 13, 2, 2); E(6, 15, 2, 1); }
    else if (em === 'heart') { E(6, 10, 1, 2); E(9, 10, 1, 2); E(5, 11, 6, 2); E(6, 13, 4, 1); E(7, 14, 2, 1); }
    else if (em === 'paw') { E(6, 10, 1, 1); E(9, 10, 1, 1); E(7, 9, 2, 1); E(6, 12, 4, 2); E(7, 11, 2, 1); }
    else if (em === 'wave') { E(5, 12, 2, 1); E(7, 11, 2, 1); E(9, 12, 2, 1); E(5, 14, 2, 1); E(7, 13, 2, 1); E(9, 14, 2, 1); }
    for (let i = 0; i < 512; i++) if (!G[i]) G[i] = c1;
    return packSuit(G);
  };
  /* read a skin out of words, like "blue and silver space knight with a star" */
  const COLORS = { red: [220, 52, 46], crimson: [176, 30, 48], orange: [240, 138, 42], yellow: [245, 204, 50], gold: [232, 180, 50], golden: [232, 180, 50], green: [72, 176, 64], lime: [150, 220, 60], teal: [38, 160, 150], cyan: [60, 200, 225], aqua: [60, 200, 225], blue: [50, 110, 225], navy: [34, 50, 120], purple: [140, 78, 210], violet: [140, 78, 210], pink: [240, 110, 170], magenta: [214, 60, 170], white: [240, 240, 240], silver: [176, 184, 196], grey: [128, 132, 142], gray: [128, 132, 142], black: [40, 38, 50], brown: [122, 82, 48], tan: [200, 160, 110] };
  const has = (t, list) => list.some(w => new RegExp('\\b' + w).test(t));
  PL.parseSkin = function (text, variant, look) {
    const t = String(text || '').toLowerCase(), r = U.rng(U.hashStr('skin' + t) + (variant | 0) * 977), found = [], said = [];
    t.replace(/[a-z]+/g, w => { if (COLORS[w] && found.indexOf(COLORS[w]) < 0) { found.push(COLORS[w]); said.push(w); } });
    const o = { seed: 1 + Math.floor(r() * 1e6), skin: hex(SKIN[look ? look.skin : 2]), hairC: hex(HAIRC[look ? look.hairC : 0]) };
    const m = /\b([a-z]+) (skin|hair)\b/g; let q; while ((q = m.exec(t))) if (COLORS[q[1]]) { o[q[2] === 'skin' ? 'skin' : 'hairC'] = COLORS[q[1]]; const i = found.indexOf(COLORS[q[1]]); if (i >= 0) found.splice(i, 1); }
    if (has(t, ['zombie', 'goblin', 'ogre', 'troll', 'alien', 'frog', 'lizard', 'dino'])) o.skin = [120, 190, 90];
    if (has(t, ['rock', 'stone', 'golem', 'statue'])) { o.skin = [140, 136, 132]; o.pattern = 'cracks'; o.face = 'glow'; o.hair = 'none'; }
    if (has(t, ['lava', 'magma', 'fire'])) o.pattern = o.pattern || (has(t, ['lava', 'magma']) ? 'cracks' : undefined);
    if (has(t, ['ice', 'frost', 'snow'])) o.skin = has(t, ['ice', 'frost']) ? [170, 215, 245] : o.skin;
    const vamp = has(t, ['vampire', 'dracula', 'count']); if (vamp) { o.skin = [226, 226, 236]; o.fangs = true; o.hair = 'peak'; o.hairC = [26, 22, 30]; } if (has(t, ['fang'])) o.fangs = true;
    if (has(t, ['ghost', 'spirit', 'phantom'])) { o.face = 'ghost'; found.unshift([238, 240, 250]); }
    if (has(t, ['stitch', 'monster', 'patchwork'])) o.stitch = true; o.hood = has(t, ['hood', 'reaper', 'archer', 'cloak']); if (has(t, ['king', 'queen', 'prince', 'princess', 'crown', 'pharaoh'])) o.crownC = [245, 204, 50];
    o.face = o.face || (has(t, ['werewolf', 'wolf', 'bear', 'fox', 'yeti', 'bigfoot', 'gorilla', 'ape']) ? 'wolf' : has(t, ['dragon', 'dino', 'lizard', 'croc', 'gator']) ? 'dragon' : has(t, ['mummy', 'bandage']) ? 'wraps' : has(t, ['pumpkin', 'jack']) ? 'pumpkin' : has(t, ['snowman']) ? 'snow' : has(t, ['clown', 'jester']) ? 'clown' : undefined);
    o.top = vamp || has(t, ['butler', 'tuxedo', 'gentleman', 'magician', 'detective', 'spy']) ? 'tux' : o.face === 'wolf' || o.face === 'dragon' ? 'fur' : o.face === 'wraps' ? 'wraps' : o.face === 'snow' ? 'snow' : has(t, ['princess', 'queen', 'dress', 'fairy', 'ballerina', 'bride', 'mermaid']) ? 'dress' : has(t, ['elf', 'archer', 'viking', 'farmer', 'peasant', 'hunter', 'scout', 'scarecrow', 'cowboy', 'gnome', 'dwarf']) ? 'tunic' : has(t, ['armor', 'armour', 'knight', 'iron', 'metal', 'steel', 'robot', 'mech', 'android', 'cyborg', 'astronaut', 'space', 'jet']) ? 'armor' : has(t, ['muscle', 'giant', 'strong', 'brute', 'monster', 'ogre', 'troll', 'golem', 'caveman', 'wrestler', 'swim']) ? 'bare' : has(t, ['karate', 'martial', 'fighter', 'kung', 'monk', 'judo', 'dojo', 'gi']) ? 'gi' : has(t, ['pirate', 'captain', 'coat', 'jacket', 'sailor', 'admiral']) ? 'coat' : has(t, ['wizard', 'witch', 'mage', 'robe', 'sorcer', 'priest', 'ghost']) ? 'robe' : has(t, ['stripe', 'bee', 'zebra', 'tiger', 'referee']) ? 'stripes' : 'suit';
    o.face = o.face || (has(t, ['skeleton', 'skull', 'bone']) ? 'skull' : has(t, ['robot', 'mech', 'android', 'cyborg']) ? 'robot' : has(t, ['ninja']) ? 'ninja' : has(t, ['helmet', 'visor', 'astronaut', 'space', 'knight', 'armor', 'armour', 'jet', 'racer', 'pilot']) ? 'visor' : has(t, ['mask', 'hero', 'super', 'spider', 'bug', 'gecko', 'secret']) ? 'mask' : has(t, ['pirate', 'patch']) ? 'patch' : 'normal');
    if (o.face === 'skull') { o.top = 'suit'; found.unshift([40, 38, 50]); o.pattern = 'none'; o.emblem = undefined; }
    o.pattern = o.pattern || (has(t, ['web', 'spider', 'grid', 'net', 'lines', 'circuit']) ? 'lines' : has(t, ['spot', 'dot', 'gecko', 'leopard', 'cheetah', 'ladybug', 'camo']) ? 'spots' : has(t, ['scale', 'dragon', 'fish', 'snake', 'lizard', 'dino', 'mermaid']) ? 'scales' : has(t, ['crack', 'broken']) ? 'cracks' : 'none');
    o.emblem = has(t, ['star']) ? 'star' : has(t, ['bolt', 'lightning', 'thunder', 'electric', 'speed', 'fast']) ? 'bolt' : has(t, ['heart', 'love']) ? 'heart' : has(t, ['paw', 'cat', 'dog', 'wolf', 'animal']) ? 'paw' : has(t, ['wave', 'water', 'ocean', 'sea']) ? 'wave' : (o.top === 'suit' && o.face === 'mask' && !o.pattern.replace('none', '') ? ['star', 'bolt', 'paw', 'wave'][Math.floor(r() * 4)] : undefined);
    o.hair = o.hair || (has(t, ['bald']) ? 'none' : has(t, ['spiky', 'spike']) ? 'spiky' : has(t, ['long hair', 'long']) ? 'long' : has(t, ['headband', 'karate', 'fighter', 'ninja']) ? 'band' : 'short');
    o.beard = has(t, ['beard', 'old', 'wizard', 'dwarf', 'viking']); o.shorts = has(t, ['shorts', 'trunks']); o.gloves = has(t, ['gloves', 'wrist', 'wrestler']);
    const hue = r(); o.c1 = found[0] || U.hslRgb(hue, .7, .5); o.c2 = found[1] || (found[0] ? U.hslRgb((U.rgbHsl(o.c1)[0] + .5 + r() * .2) % 1, .65, .45) : U.hslRgb((hue + .45) % 1, .7, .45)); o.c3 = found[2] || (U.rgbHsl(o.c1)[2] > .7 ? [245, 204, 50] : [244, 232, 190]);
    const nice = { tunic: 'a tunic', fur: 'fur', wraps: 'bandages', tux: 'a fancy suit', dress: 'a dress', snow: 'a snow body', armor: 'armor', bare: 'big and strong', gi: 'fighter clothes', coat: 'a captain\'s coat', robe: 'a robe', stripes: 'stripes', suit: 'a hero suit' };
    const got = said.slice(0, 3).concat([nice[o.top]]); if (o.face !== 'normal' && o.face !== 'glow') got.push({ wolf: 'a beast face', dragon: 'a dragon face', pumpkin: 'a pumpkin head', snow: 'a snowman face', wraps: 'a wrapped face', ghost: 'a ghost face', clown: 'clown paint', mask: 'a mask', ninja: 'a ninja mask', visor: 'a helmet', skull: 'a skull', robot: 'a robot head', patch: 'an eye patch' }[o.face]); if (o.pattern !== 'none') got.push(o.pattern); if (o.emblem) got.push('a ' + o.emblem + ' badge');
    return { suit: PL.makeSuit(o), understood: got };
  };
  /* turn a picture of a character (standing, seen from the front) into a skin */
  PL.suitFromImage = function (img, cut) {
    const W = 64, H = Math.max(16, Math.min(128, Math.round(64 * img.height / img.width))), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(img, 0, 0, W, H);
    const px = g.getImageData(0, 0, W, H).data, n = W * H, on = new Uint8Array(n); for (let i = 0; i < n; i++) on[i] = px[i * 4 + 3] > 127 ? 1 : 0;
    if (cut) {
      const cs = [0, W - 1, n - W, n - 1].map(i => [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]]), like = i => cs.some(k => Math.abs(px[i * 4] - k[0]) + Math.abs(px[i * 4 + 1] - k[1]) + Math.abs(px[i * 4 + 2] - k[2]) < 70), q = [];
      for (let x = 0; x < W; x++) q.push(x, n - W + x); for (let y = 0; y < H; y++) q.push(y * W, y * W + W - 1);
      while (q.length) { const i = q.pop(); if (!on[i] || !like(i)) continue; on[i] = 0; const x = i % W; if (x > 0) q.push(i - 1); if (x < W - 1) q.push(i + 1); if (i >= W) q.push(i - W); if (i < n - W) q.push(i + W); }
    }
    let x0 = W, x1 = -1, y0 = H, y1 = -1; for (let i = 0; i < n; i++) if (on[i]) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0 || (x1 - x0) < 4 || (y1 - y0) < 8) { x0 = 0; y0 = 0; x1 = W - 1; y1 = H - 1; on.fill(1); }
    const G = new Array(512).fill(null), bw = x1 - x0 + 1, bh = y1 - y0 + 1, sum = [0, 0, 0]; let cnt = 0;
    for (let gy = 0; gy < 32; gy++) for (let gx = 0; gx < 16; gx++) {      // each dot of the skin is the average of its patch of the picture
      const a = [0, 0, 0]; let k = 0; for (let y = y0 + Math.floor(gy * bh / 32); y <= y0 + Math.floor((gy + 1) * bh / 32 - .001); y++) for (let x = x0 + Math.floor(gx * bw / 16); x <= x0 + Math.floor((gx + 1) * bw / 16 - .001); x++) { const i = y * W + x; if (on[i]) { a[0] += px[i * 4]; a[1] += px[i * 4 + 1]; a[2] += px[i * 4 + 2]; k++; } }
      if (k) { G[gy * 16 + gx] = a.map(v => v / k); sum[0] += a[0] / k; sum[1] += a[1] / k; sum[2] += a[2] / k; cnt++; }
    }
    const avg = cnt ? sum.map(v => v / cnt) : [128, 128, 128];
    for (let gy = 0; gy < 32; gy++) for (let gx = 0; gx < 16; gx++) if (!G[gy * 16 + gx]) { let f = null; for (let d = 1; d < 16 && !f; d++) f = (gx - d >= 0 && G[gy * 16 + gx - d]) || (gx + d < 16 && G[gy * 16 + gx + d]) || null; G[gy * 16 + gx] = f || avg; }
    return packSuit(G);
  };
  /* skins that come with the game: our own heroes */
  const P = (name, words, o, look, kit) => ({ name, words, o, look: Object.assign({ back: 0, hat: 0, glasses: 0 }, look || {}), kit: kit ? { weapon: kit[0], prompt: kit[1], build: kit[2] } : null }), C = COLORS, pale = [226, 226, 236], gold = [245, 204, 50];
  PL.SKINS = [
    // our own heroes
    P('Gecko Kid', 'wall climber', { top: 'suit', face: 'mask', pattern: 'spots', emblem: 'paw', c1: C.teal, c2: [250, 150, 40], c3: C.lime, seed: 7 }, {}, ['Sticky Tail Whip', 'quick green poison spear', 'treehouse']),
    P('Boulder', 'gentle giant', { top: 'bare', face: 'glow', hair: 'none', pattern: 'cracks', skin: [150, 140, 128], c1: [60, 90, 170], c2: [240, 190, 60], c3: [255, 150, 40], gloves: true, seed: 12 }, {}, ['Boulder Basher', 'giant heavy stone hammer', 'den']),
    P('Jet Knight', 'sky armor', { top: 'armor', face: 'visor', c1: [236, 240, 246], c2: [60, 160, 235], c3: C.lime, seed: 3 }, { back: 3 }, ['Cloud Lance', 'white wind spear', 'rocket']),
    P('Sunny Fist', 'cheerful fighter', { top: 'gi', hair: 'band', c1: [130, 80, 200], c2: gold, c3: [60, 60, 80], hairC: [122, 62, 30], skin: [217, 160, 112], under: [240, 240, 240], seed: 5 }, {}, ['Sunrise Staff', 'quick golden fire spear', 'dojo']),
    P('Captain Coral', 'sea captain', { top: 'coat', face: 'patch', c1: [30, 130, 140], c2: [240, 110, 110], c3: [250, 130, 110], hairC: [200, 70, 40], hair: 'long', skin: [184, 124, 76], seed: 9 }, { hat: 3, accC: 12 }, ['Coral Cutlass', 'pink ice sword', 'ship']),
    P('Night Ninja', 'quiet shadow', { top: 'gi', face: 'ninja', c1: [44, 44, 66], c2: [220, 52, 46], c3: [30, 30, 44], under: [70, 70, 96], seed: 4 }, {}, ['Shadow Dagger', 'fast black dagger', 'dojo']),
    P('Bolt Bot', 'friendly robot', { top: 'armor', face: 'robot', emblem: 'bolt', c1: [245, 190, 50], c2: [70, 78, 96], c3: [90, 230, 255], seed: 8 }, {}, ['Zap Wrench', 'yellow lightning hammer', 'lab']),
    P('Star Ranger', 'space explorer', { top: 'suit', face: 'visor', emblem: 'star', c1: [240, 120, 50], c2: [244, 244, 244], c3: gold, seed: 2 }, { back: 2, accC: 11 }, ['Comet Blaster', 'cosmic magic wand', 'rocket']),
    P('Moss Mage', 'forest wizard', { top: 'robe', beard: true, c1: [60, 130, 70], c2: [200, 160, 60], c3: [150, 100, 50], hairC: [230, 230, 230], skin: [238, 191, 152], seed: 11 }, { hat: 5, accC: 3 }, ['Acorn Wand', 'green magic wand', 'wizard']),
    // spooky stories
    P('Vampire', 'count of the night', { top: 'tux', skin: pale, hair: 'peak', hairC: [26, 22, 30], fangs: true, c1: [34, 30, 44], c2: [170, 30, 50], c3: [170, 30, 50], seed: 21 }, { back: 1, accC: 0 }, ['Bat Wing Blade', 'dark red poison sword', 'darkcastle']),
    P('Werewolf', 'howls at the moon', { top: 'fur', face: 'wolf', c1: [110, 92, 80], c2: [176, 156, 136], c3: [60, 80, 140], seed: 22 }, { hat: 8, hairC: 1 }, ['Moon Claws', 'fast silver dagger', 'den']),
    P('Mummy', 'wrapped up tight', { top: 'wraps', face: 'wraps', c1: [226, 214, 184], c2: [200, 186, 150], c3: [120, 230, 120], seed: 23 }, {}, ['Sandstorm Staff', 'golden wind spear', 'pyramid']),
    P('Witch', 'brews potions', { top: 'dress', skin: [130, 190, 100], hair: 'long', hairC: [40, 30, 50], c1: [60, 40, 90], c2: [240, 140, 40], c3: [240, 140, 40], seed: 24 }, { hat: 5, accC: 12 }, ['Broomstick', 'purple magic wand', 'cottage']),
    P('Stitched Monster', 'made in a lab', { top: 'coat', skin: [140, 180, 150], hair: 'short', hairC: [30, 30, 36], stitch: true, smile: false, c1: [70, 66, 60], c2: [50, 46, 44], c3: [110, 110, 100], seed: 25 }, {}, ['Lightning Rod', 'giant lightning hammer', 'lab']),
    P('Ghost', 'says boo', { top: 'robe', face: 'ghost', c1: [238, 240, 250], c2: [214, 220, 240], c3: [214, 220, 240], seed: 26 }, {}, ['Rattling Chain', 'white ice spear', 'graveyard']),
    P('Zombie', 'very sleepy', { top: 'stripes', skin: [120, 170, 110], hair: 'short', hairC: [60, 70, 50], smile: false, c1: [90, 110, 150], c2: [70, 86, 120], legs: [80, 66, 56], seed: 27 }, {}, ['Rusty Shovel', 'old rotten axe', 'graveyard']),
    P('Bone Buddy', 'silly skeleton', { top: 'suit', face: 'skull', c1: [40, 38, 50], c2: [240, 240, 240], c3: [240, 240, 240], emblem: 'heart', seed: 6 }, {}, ['Funny Bone', 'white dagger', 'graveyard']),
    P('Pumpkin Jack', 'harvest prankster', { top: 'tunic', face: 'pumpkin', sleeves: true, c1: [60, 110, 60], c2: [80, 60, 44], c3: [50, 40, 34], seed: 28 }, {}, ['Vine Whip', 'orange fire spear', 'pumpkin']),
    P('Scarecrow', 'guards the field', { top: 'tunic', skin: [226, 196, 130], hair: 'spiky', hairC: [230, 190, 80], sleeves: true, gloves: true, c1: [150, 90, 50], c2: [70, 96, 150], c3: [230, 190, 80], pattern: 'spots', seed: 29 }, { hat: 3, accC: 13 }, ['Hay Fork', 'wooden spear', 'cabin']),
    P('Grim Reaper', 'spooky but polite', { top: 'robe', face: 'skull', hood: true, c1: [36, 34, 46], c2: [60, 58, 76], c3: [120, 120, 130], seed: 30 }, {}, ['Midnight Scythe', 'giant dark axe', 'graveyard']),
    // legends and fairy tales
    P('Brave Knight', 'sworn to protect', { top: 'armor', face: 'visor', c1: [176, 184, 196], c2: [200, 50, 50], c3: gold, seed: 31 }, { back: 1, accC: 0 }, ['Lionheart Sword', 'legendary silver sword', 'castle']),
    P('Forest Archer', 'robs the greedy', { top: 'tunic', hood: true, hair: 'short', hairC: [122, 72, 40], c1: [50, 130, 60], c2: [120, 84, 50], c3: [90, 60, 36], gloves: true, seed: 32 }, {}, ['Oakwood Bow', 'green wooden bow', 'treehouse']),
    P('King', 'rules the land', { top: 'robe', beard: true, crownC: gold, hairC: [150, 110, 60], c1: [170, 40, 50], c2: [244, 244, 244], c3: gold, seed: 33 }, { hat: 4, back: 1, accC: 0 }, ['Royal Scepter', 'golden magic wand', 'castle']),
    P('Queen', 'wise and fair', { top: 'dress', hair: 'long', hairC: [60, 40, 30], skin: [184, 124, 76], c1: [110, 60, 180], c2: gold, c3: gold, seed: 34 }, { hat: 4, accC: 2 }, ['Diamond Rapier', 'fast crystal sword', 'castle']),
    P('Wizard', 'master of stars', { top: 'robe', beard: true, hairC: [236, 236, 240], c1: [50, 70, 170], c2: gold, c3: gold, emblem: 'star', seed: 35 }, { hat: 5, accC: 6 }, ['Starfall Staff', 'cosmic lightning wand', 'wizard']),
    P('Pirate', 'hunts for treasure', { top: 'coat', face: 'patch', beard: true, hairC: [40, 30, 26], c1: [150, 40, 44], c2: [40, 40, 50], c3: [200, 50, 50], seed: 36 }, { hat: 6, accC: 0 }, ['Treasure Cutlass', 'golden sword', 'ship']),
    P('Viking', 'sails the cold sea', { top: 'tunic', beard: true, hair: 'long', hairC: [220, 150, 50], c1: [110, 80, 56], c2: [80, 90, 110], c3: [70, 50, 36], gloves: true, seed: 37 }, { hat: 9, accC: 11 }, ['Frost Axe', 'heavy ice axe', 'longship']),
    P('Samurai', 'calm and quick', { top: 'armor', hair: 'band', hairC: [30, 28, 34], c1: [150, 34, 40], c2: [40, 38, 50], c3: gold, seed: 38 }, {}, ['Cherry Blossom Katana', 'fast pink sword', 'dojo']),
    P('Pharaoh', 'ruler of the sands', { top: 'bare', hair: 'long', hairC: [40, 80, 190], crownC: gold, skin: [184, 124, 76], c1: [244, 244, 244], c2: gold, c3: gold, gloves: true, seed: 39 }, {}, ['Sun Crook', 'golden fire wand', 'pyramid']),
    P('Mermaid', 'sings under the sea', { top: 'dress', hair: 'long', hairC: [220, 60, 80], c1: [40, 170, 160], c2: [150, 100, 220], c3: [250, 150, 180], pattern: 'scales', seed: 40 }, {}, ['Sea Trident', 'blue ice spear', 'coral']),
    P('Genie', 'grants three wishes', { top: 'bare', skin: [90, 150, 230], hair: 'band', hairC: [30, 30, 60], beard: true, c1: [150, 80, 200], c2: gold, c3: gold, gloves: true, seed: 41 }, {}, ['Wish Lamp', 'golden magic wand', 'coral']),
    P('Fairy', 'tiny and sparkly', { top: 'dress', hair: 'spiky', hairC: [245, 220, 120], c1: [245, 150, 200], c2: [170, 230, 140], c3: gold, seed: 42 }, { back: 3 }, ['Sparkle Wand', 'tiny rainbow wand', 'treehouse']),
    P('Elf', 'quick in the woods', { top: 'tunic', hair: 'long', hairC: [236, 220, 150], sleeves: true, c1: [70, 150, 110], c2: [226, 220, 190], c3: [120, 84, 50], seed: 43 }, {}, ['Leaf Blade', 'quick green sword', 'treehouse']),
    P('Dragon', 'guards the gold', { top: 'fur', face: 'dragon', pattern: 'scales', shorts: false, c1: [190, 50, 44], c2: [240, 190, 90], c3: gold, seed: 44 }, { back: 3, accC: 0 }, ['Ember Fang', 'giant fire sword', 'den']),
    P('Snow Giant', 'hides in the mountains', { top: 'fur', face: 'wolf', shorts: false, c1: [236, 240, 246], c2: [170, 200, 235], c3: gold, seed: 45 }, {}, ['Icicle Club', 'giant ice hammer', 'igloo']),
    P('Snowman', 'loves winter', { top: 'snow', face: 'snow', c1: [220, 50, 50], c2: [60, 130, 80], seed: 46 }, { hat: 3, accC: 12 }, ['Carrot Jabber', 'orange ice dagger', 'igloo']),
    P('Jolly Nick', 'brings winter gifts', { top: 'robe', beard: true, hairC: [244, 244, 244], c1: [200, 40, 44], c2: [244, 244, 244], c3: [40, 40, 46], seed: 47 }, { hat: 2, accC: 0, back: 2 }, ['Candy Cane', 'red and white ice hammer', 'cabin']),
    // people from history and the circus
    P('Cowboy', 'rides the range', { top: 'tunic', hair: 'short', hairC: [122, 72, 40], sleeves: true, c1: [180, 60, 50], c2: [70, 100, 160], c3: [122, 82, 48], seed: 48 }, { hat: 3, accC: 13 }, ['Lucky Lasso', 'fast golden wind spear', 'cabin']),
    P('Detective', 'solves every mystery', { top: 'tux', hair: 'short', hairC: [100, 70, 40], c1: [140, 110, 70], c2: [110, 84, 50], c3: [150, 40, 40], seed: 49 }, { hat: 1, accC: 13, glasses: 1 }, ['Clue Cane', 'quick wooden spear', 'cottage']),
    P('Musketeer', 'all for one', { top: 'tunic', hair: 'long', hairC: [60, 40, 30], beard: true, sleeves: true, gloves: true, c1: [50, 90, 190], c2: [226, 220, 200], c3: [110, 76, 44], emblem: 'star', seed: 50 }, { hat: 3, accC: 6, back: 1 }, ['Swift Rapier', 'fast silver sword', 'castle']),
    P('Gladiator', 'champion of the arena', { top: 'bare', hair: 'short', hairC: [50, 36, 28], skin: [217, 160, 112], c1: [150, 50, 44], c2: gold, c3: gold, gloves: true, seed: 51 }, { hat: 9, accC: 2 }, ['Arena Trident', 'golden spear', 'castle']),
    P('Clown', 'honk honk', { top: 'stripes', face: 'clown', c1: [240, 200, 50], c2: [230, 60, 120], c3: [60, 120, 230], legs: [60, 120, 230], seed: 52 }, { hat: 10, accC: 0 }, ['Squeaky Mallet', 'giant rainbow hammer', 'tent']),
    P('Astronaut', 'walks on the moon', { top: 'armor', face: 'visor', c1: [240, 240, 244], c2: [200, 204, 214], c3: [220, 60, 50], seed: 53 }, { back: 2, accC: 10 }, ['Moon Rock Hammer', 'grey cosmic hammer', 'rocket']),
    P('Alien', 'comes in peace', { top: 'suit', skin: [130, 220, 130], hair: 'none', c1: [150, 80, 220], c2: [90, 230, 220], c3: [240, 240, 120], emblem: 'bolt', seed: 54 }, { glasses: 3, accC: 5 }, ['Ray Zapper', 'green lightning wand', 'rocket'])
  ];

  const tex = cv => { const t = new T.CanvasTexture(cv); t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; return t; };
  /* build the whole person. They face away from +z, are 1.8 tall and stand on y = 0. */
  PL.buildPerson = function (look) {
    const L = PL.cleanLook(look), g = new T.Group(), M = c => new T.MeshLambertMaterial({ color: c }), B = c => new T.MeshBasicMaterial({ color: c });
    const skin = M(SKIN[L.skin]), shirt = M(CLOTH[L.shirtC]), pants = M(CLOTH[L.pantsC]), shoes = M(CLOTH[L.shoesC]), hair = M(HAIRC[L.hairC]), acc = M(CLOTH[L.accC]), dark = M(0x1c1c26), white = M(0xf4f4f4), gold = M(0xf5c832);
    const box = (p, w, h, d, m, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); p.add(b); return b; };
    const piv = (x, y, z) => { const p = new T.Group(); p.position.set(x, y, z); g.add(p); return p; };
    const front = (m, map) => [m, m, m, m, m, new T.MeshLambertMaterial({ map })];
    const SU = L.suit ? suitGrid(L.suit) : null;
    const part = (x0, y0, w, h, topSide) => {          // one body part of a full skin: its picture on the front and back, its main color on the sides
      const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'), n = {}; let best = null;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = SU[(y0 + y) * 16 + x0 + x]; k.fillStyle = css(v); k.fillRect(x, y, 1, 1); if (!topSide || y < 2) { const key = v.join(','); n[key] = (n[key] || 0) + 1; if (!best || n[key] > n[best]) best = key; } }
      const side = M('rgb(' + best + ')'), pic = new T.MeshLambertMaterial({ map: tex(c) }); return [side, side, side, side, topSide ? side : pic, pic];
    };
    if (SU) box(g, .5, .65, .26, part(4, 8, 8, 12), 0, 1.03, 0); else
    box(g, .5, .65, .26, front(shirt, tex(PL.shirtCanvas(L))), 0, 1.03, 0);
    const legs = [-1, 1].map(s => { const p = piv(s * .13, .7, 0); if (SU) { box(p, .235, .7, .25, part(s > 0 ? 4 : 8, 20, 4, 12), 0, -.35, 0); return p; } box(p, .23, .52, .24, pants, 0, -.26, 0); box(p, .245, .18, .27, shoes, 0, -.61, -.012); return p; });
    const arms = [-1, 1].map(s => { const p = piv(s * .34, 1.32, 0); if (SU) { box(p, .17, .74, .2, part(s > 0 ? 0 : 12, 8, 4, 12), 0, -.33, 0); return p; } box(p, .17, .5, .2, shirt, 0, -.21, 0); box(p, .16, .24, .19, skin, 0, -.56, 0); return p; });
    const head = piv(0, 1.36, 0); box(head, .42, .42, .42, SU ? part(4, 0, 8, 8, true) : front(skin, tex(PL.faceCanvas(L))), 0, .21, 0);
    // hair
    const h = SU ? 'none' : OPT.hair[L.hair], top = () => box(head, .45, .1, .45, hair, 0, .43, 0), backH = (len) => box(head, .45, len, .07, hair, 0, .44 - len / 2, .2), fringe = () => box(head, .45, .07, .05, hair, 0, .41, -.2);
    if (h === 'short') { top(); backH(.26); fringe(); }
    else if (h === 'long') { top(); backH(.56); fringe(); box(head, .06, .4, .3, hair, -.22, .24, .06); box(head, .06, .4, .3, hair, .22, .24, .06); }
    else if (h === 'spiky') { top(); backH(.2); [[-.14, -.1], [.12, -.12], [0, .02], [-.12, .14], [.14, .12]].forEach((p, i) => box(head, .1, .12 + (i % 2) * .05, .1, hair, p[0], .52, p[1])); }
    else if (h === 'ponytail') { top(); backH(.24); fringe(); box(head, .1, .1, .1, acc, 0, .36, .27); box(head, .1, .32, .1, hair, 0, .2, .31); }
    else if (h === 'curly') { box(head, .52, .18, .52, hair, 0, .46, 0); box(head, .52, .3, .1, hair, 0, .28, .22); box(head, .08, .26, .34, hair, -.24, .3, .04); box(head, .08, .26, .34, hair, .24, .3, .04); }
    else if (h === 'mohawk') { box(head, .08, .18, .44, hair, 0, .5, 0); }
    else if (h === 'buns') { top(); backH(.22); fringe(); box(head, .15, .15, .15, hair, -.17, .53, .04); box(head, .15, .15, .15, hair, .17, .53, .04); }
    // hat
    const hat = OPT.hat[L.hat];
    if (hat === 'cap') { box(head, .47, .13, .47, acc, 0, .47, 0); box(head, .34, .035, .18, acc, 0, .425, -.3); }
    else if (hat === 'beanie') { box(head, .47, .17, .47, acc, 0, .48, 0); box(head, .48, .06, .48, white, 0, .41, 0); box(head, .1, .1, .1, white, 0, .61, 0); }
    else if (hat === 'tophat') { box(head, .58, .035, .58, dark, 0, .44, 0); box(head, .34, .3, .34, dark, 0, .6, 0); box(head, .35, .06, .35, acc, 0, .49, 0); }
    else if (hat === 'crown') { box(head, .44, .08, .44, gold, 0, .47, 0); [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17], [0, -.19]].forEach(p => box(head, .08, .1, .08, gold, p[0], .55, p[1])); box(head, .06, .06, .03, B(0xe8483a), 0, .47, -.225); }
    else if (hat === 'wizard') { box(head, .62, .035, .62, acc, 0, .44, 0); box(head, .36, .16, .36, acc, 0, .53, 0); box(head, .26, .16, .26, acc, 0, .68, 0); box(head, .15, .16, .15, acc, 0, .83, .02); box(head, .07, .1, .07, gold, 0, .95, .05); }
    else if (hat === 'headband') { box(head, .45, .07, .45, acc, 0, .33, 0); }
    else if (hat === 'bunny') { [-1, 1].forEach(s => { box(head, .09, .34, .06, white, s * .11, .6, .02); box(head, .045, .24, .02, B(0xf5a0b8), s * .11, .6, -.015); }); }
    else if (hat === 'cat') { [-1, 1].forEach(s => { box(head, .12, .12, .07, hair, s * .14, .48, 0); box(head, .06, .06, .02, B(0xf5a0b8), s * .14, .47, -.04); }); }
    else if (hat === 'helmet') { box(head, .48, .2, .48, acc, 0, .44, 0); box(head, .48, .3, .1, acc, 0, .2, .2); box(head, .05, .26, .34, acc, -.225, .2, .03); box(head, .05, .26, .34, acc, .225, .2, .03); box(head, .06, .1, .5, white, 0, .56, 0); }
    else if (hat === 'bow') { box(head, .13, .13, .06, acc, .08, .5, -.05); box(head, .13, .13, .06, acc, .26, .5, -.05); box(head, .06, .07, .07, white, .17, .5, -.05); }
    else if (hat === 'halo') { [[0, -.15, .34, .04], [0, .15, .34, .04], [-.15, 0, .04, .34], [.15, 0, .04, .34]].forEach(p => box(head, p[2], .035, p[3], B(0xffe060), p[0], .64, p[1])); }
    // glasses
    const gl = OPT.glasses[L.glasses];
    if (gl === 'round') { [-1, 1].forEach(s => { box(head, .14, .12, .02, dark, s * .1, .25, -.222); box(head, .09, .07, .02, B(0xbfe8ff), s * .1, .25, -.228); }); box(head, .06, .025, .02, dark, 0, .26, -.222); }
    else if (gl === 'shades') { box(head, .42, .1, .025, dark, 0, .25, -.222); box(head, .02, .03, .2, dark, -.215, .26, -.12); box(head, .02, .03, .2, dark, .215, .26, -.12); }
    else if (gl === 'goggles') { box(head, .44, .11, .03, acc, 0, .36, -.222); [-1, 1].forEach(s => box(head, .13, .07, .02, B(0xbfe8ff), s * .1, .36, -.24)); box(head, .45, .04, .45, dark, 0, .36, 0); }
    // on the back
    const bk = OPT.back[L.back];
    if (bk === 'cape') { const c = box(g, .5, .78, .03, acc, 0, .96, .2); c.rotation.x = .12; box(g, .52, .06, .3, acc, 0, 1.35, .02); }
    else if (bk === 'backpack') { box(g, .36, .42, .15, acc, 0, 1.06, .2); box(g, .26, .14, .04, white, 0, .98, .285); box(g, .06, .5, .28, dark, -.2, 1.1, .01); box(g, .06, .5, .28, dark, .2, 1.1, .01); }
    else if (bk === 'wings') { [-1, 1].forEach(s => { const w = box(g, .34, .46, .03, white, s * .3, 1.2, .2); w.rotation.set(0, s * -.5, s * -.3); const w2 = box(g, .22, .26, .03, white, s * .34, .9, .22); w2.rotation.set(0, s * -.5, s * .25); }); }
    return { g, legs, arms, head, look: L };
  };
  PL.disposePerson = function (g) { g.traverse(m => { if (m.geometry) m.geometry.dispose(); [].concat(m.material || []).forEach(x => { if (x.map) x.map.dispose(); x.dispose(); }); }); };
})();
