/* Mr. Morris' Magic Site: Privacy & Security tools.
 * Everything runs locally with crypto.getRandomValues and SubtleCrypto. Nothing is sent anywhere. */
(function () {
  'use strict';
  const S = window.MMSec = window.MMSec || {};
  const subtle = crypto.subtle;
  const te = new TextEncoder(), td = new TextDecoder();

  /* ---------------- byte + random helpers ---------------- */
  const randBytes = n => { const b = new Uint8Array(n); for (let i = 0; i < n; i += 65536) crypto.getRandomValues(b.subarray(i, Math.min(n, i + 65536))); return b; };
  /** unbiased integer in [0, n) */
  const randInt = n => {
    if (n <= 1) return 0;
    const lim = Math.floor(0x100000000 / n) * n, u = new Uint32Array(1);
    for (;;) { crypto.getRandomValues(u); if (u[0] < lim) return u[0] % n; }
  };
  const pick = arr => arr[randInt(arr.length)];
  const shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = randInt(i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const hex = (b, upper) => { let s = ''; for (const x of b) s += x.toString(16).padStart(2, '0'); return upper ? s.toUpperCase() : s; };
  const unhex = s => { s = s.replace(/[^0-9a-f]/gi, ''); const b = new Uint8Array(s.length >> 1); for (let i = 0; i < b.length; i++) b[i] = parseInt(s.substr(i * 2, 2), 16); return b; };
  const b64 = b => { let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s); };
  const unb64 = s => { s = s.replace(/[\s]/g, '').replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const bin = atob(s); const b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b; };
  const b64url = b => b64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const concat = (...arrs) => { const n = arrs.reduce((a, b) => a + b.length, 0); const o = new Uint8Array(n); let p = 0; for (const a of arrs) { o.set(a, p); p += a.length; } return o; };
  Object.assign(S, { randBytes, randInt, hex, b64, unb64, b64url });

  /* ---------------- shared UI bits ---------------- */
  function slider(h, label, min, max, val, step = 1, hint) {
    const r = h.range({ min, max, step, value: val });
    const n = h.num({ min, max, step, value: val, style: 'width:90px' });
    const wrap = h.field(label, h.el('div', { style: 'display:flex;gap:10px;align-items:center' }, r, n), hint);
    const sync = src => { const v = Math.min(max, Math.max(min, +src.value || min)); r.value = v; n.value = v; wrap.dispatchEvent(new Event('change', { bubbles: true })); };
    r.oninput = () => sync(r); n.onchange = () => sync(n); n.oninput = () => { if (n.value !== '' && +n.value >= min && +n.value <= max) { r.value = n.value; wrap.dispatchEvent(new Event('change', { bubbles: true })); } };
    Object.defineProperty(wrap, 'value', { get: () => Math.min(max, Math.max(min, +n.value || min)), set: v => { r.value = v; n.value = v; } });
    return wrap;
  }
  const crackTime = bits => {
    // offline attack at 10 billion guesses per second, average case = half the space
    const sec = Math.pow(2, bits - 1) / 1e10;
    if (!isFinite(sec) || sec > 1e18) return 'longer than the age of the universe';
    const u = [['years', 31557600], ['days', 86400], ['hours', 3600], ['minutes', 60], ['seconds', 1]];
    if (sec < 1) return 'less than a second';
    for (const [n, s] of u) if (sec >= s) { const v = sec / s; return (v >= 1e6 ? v.toExponential(1) : Math.round(v).toLocaleString()) + ' ' + n; }
    return 'instantly';
  };
  const strength = bits => bits < 28 ? ['Very weak', 'var(--coral)', 10] : bits < 36 ? ['Weak', 'var(--coral)', 25] : bits < 60 ? ['Fair', 'var(--gold)', 50] : bits < 80 ? ['Strong', 'var(--teal)', 75] : ['Very strong', 'var(--teal)', 100];
  function meter(h) {
    const bar = h.el('div', { style: 'height:100%;width:0;border-radius:999px;transition:width .25s,background .25s' });
    const label = h.el('div', { class: 'mm-muted', style: 'font-weight:600;margin-top:4px' });
    const box = h.el('div', null, h.el('div', { style: 'height:14px;border:2.5px solid var(--line);border-radius:999px;background:var(--field);overflow:hidden' }, bar), label);
    box.set = (bits, extra) => {
      const [name, col, pct] = strength(bits);
      bar.style.width = pct + '%'; bar.style.background = col;
      label.textContent = `${name} · about ${Math.round(bits)} bits of entropy · a fast offline attack would need ${crackTime(bits)}${extra ? ' · ' + extra : ''}`;
    };
    return box;
  }
  /** list of generated values, each with a copy button */
  function listOut(h) {
    const box = h.el('div', { style: 'display:flex;flex-direction:column;gap:8px' });
    let vals = [];
    box.set = arr => {
      vals = arr; box.innerHTML = '';
      arr.forEach(v => box.append(h.el('div', { style: 'display:flex;gap:8px;align-items:center' },
        h.el('code', { class: 'mm-out mm-mono', style: 'flex:1;min-height:0;padding:8px 10px;font-size:16px;user-select:all' }, v),
        h.btn('Copy', () => h.copy(v), 'small'))));
    };
    box.all = () => vals.join('\n');
    return box;
  }
  /** a generator page skeleton: controls card + output card with regenerate / copy all / download */
  function genPage(root, h, { controls, gen, fileName, meterBits, extraButtons }) {
    const out = listOut(h);
    const m = meterBits ? meter(h) : null;
    const run = () => { const vals = gen(); out.set(vals); if (m) m.set(meterBits()); };
    const ctl = h.card(...controls);
    ctl.addEventListener('change', run); ctl.addEventListener('input', h.debounce(run, 60));
    root.append(ctl, h.card(
      h.row(h.btn('🎲 Generate again', run, 'primary'), h.copyBtn(() => out.all(), 'Copy all'),
        h.btn('Download .txt', () => h.download(out.all() + '\n', fileName, 'text/plain')), ...(extraButtons || [])),
      h.el('div', { style: 'height:12px' }), m, m ? h.el('div', { style: 'height:12px' }) : null, out));
    run();
    return run;
  }

  /* ================= Password generator ================= */
  const SETS = { upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', lower: 'abcdefghijklmnopqrstuvwxyz', digits: '0123456789', symbols: '!@#$%^&*()-_=+[]{};:,.<>/?~' };
  const AMBIG = /[Il1O0o|`'"]/g;
  MM.tool('password-generator', (root, h) => {
    const len = slider(h, 'Length', 4, 128, 20);
    const cU = h.check('A–Z uppercase', true), cL = h.check('a–z lowercase', true), cD = h.check('0–9 digits', true), cS = h.check('Symbols', true);
    const sym = h.input({ value: SETS.symbols, class: 'mm-input mm-mono' });
    const amb = h.check('Skip look-alikes (I l 1 O 0 o)', true), each = h.check('At least one from each group', true);
    const count = h.select([1, 3, 5, 10, 20, 50].map(String), '5');
    let pool = '';
    const groups = () => {
      const g = [];
      if (cU.input.checked) g.push(SETS.upper); if (cL.input.checked) g.push(SETS.lower);
      if (cD.input.checked) g.push(SETS.digits); if (cS.input.checked) g.push([...new Set(sym.value.replace(/\s/g, ''))].join(''));
      return g.map(s => amb.input.checked ? s.replace(AMBIG, '') : s).filter(Boolean);
    };
    const one = () => {
      const g = groups(); pool = [...new Set(g.join(''))].join('');
      if (!pool) return '';
      const n = len.value; const chars = [];
      if (each.input.checked && g.length <= n) g.forEach(s => chars.push(pick(s)));
      while (chars.length < n) chars.push(pick(pool));
      return shuffle(chars).join('');
    };
    genPage(root, h, {
      controls: [h.el('h3', { class: 'mm-h3' }, 'Recipe'), len, h.el('div', { style: 'height:8px' }),
        h.row(cU, cL, cD, cS), h.field('Symbols to use', sym), h.row(amb, each, h.field('How many', count))],
      gen: () => { const v = Array.from({ length: +count.value }, one); if (!pool) { h.toast('Pick at least one character group', 'err'); return []; } return v; },
      meterBits: () => len.value * Math.log2(Math.max(1, pool.length)),
      fileName: 'passwords.txt',
    });
    root.append(h.note('🔒 Made with your browser’s cryptographic random generator. Nothing is saved or sent anywhere.'));
  });

  /* ================= Passphrase generator ================= */
  MM.tool('passphrase-generator', async (root, h) => {
    await h.loadScript('tools/security-words.js');
    const W = window.MM_WORDS;
    const n = slider(h, 'Number of words', 3, 12, 5);
    const sep = h.select([['-', 'Dash  ( - )'], [' ', 'Space'], ['.', 'Dot  ( . )'], ['_', 'Underscore  ( _ )'], ['', 'Nothing'], ['custom', 'Custom…']], '-');
    const sepC = h.input({ value: '~', style: 'max-width:90px' });
    const cap = h.select([['none', 'all lowercase'], ['first', 'Capitalize Each Word'], ['upper', 'ALL CAPS'], ['one', 'Capitalize one random word']], 'first');
    const num = h.check('Add a number', true), symc = h.check('Add a symbol', false);
    const count = h.select([1, 3, 5, 10, 20].map(String), '5');
    const SYM = '!@#$%&*?+=';
    const one = () => {
      const words = Array.from({ length: n.value }, () => pick(W));
      if (cap.value === 'first') words.forEach((w, i) => (words[i] = w[0].toUpperCase() + w.slice(1)));
      else if (cap.value === 'upper') words.forEach((w, i) => (words[i] = w.toUpperCase()));
      else if (cap.value === 'one') { const i = randInt(words.length); words[i] = words[i].toUpperCase(); }
      if (num.input.checked) { const i = randInt(words.length); words[i] += randInt(100); }
      if (symc.input.checked) { const i = randInt(words.length); words[i] += pick(SYM); }
      return words.join(sep.value === 'custom' ? sepC.value : sep.value);
    };
    const bits = () => n.value * Math.log2(W.length) + (num.input.checked ? Math.log2(100) + Math.log2(n.value) : 0) + (symc.input.checked ? Math.log2(SYM.length) + Math.log2(n.value) : 0) + (cap.value === 'one' ? Math.log2(n.value) : 0);
    genPage(root, h, {
      controls: [h.el('h3', { class: 'mm-h3' }, 'Recipe'), n, h.el('div', { style: 'height:8px' }),
        h.row(h.field('Between words', sep), h.field('Custom separator', sepC), h.field('Letters', cap)),
        h.row(num, symc, h.field('How many', count))],
      gen: () => Array.from({ length: +count.value }, one),
      meterBits: bits, fileName: 'passphrases.txt',
    });
    root.append(h.note(`📚 Words come from a built-in list of ${W.length.toLocaleString()} everyday English words, picked with cryptographic randomness. Each word adds about ${Math.log2(W.length).toFixed(1)} bits.`));
  });

  /* ================= Random string ================= */
  const PRESETS = [
    ['alnum', 'Letters + digits (A–Z a–z 0–9)', SETS.upper + SETS.lower + SETS.digits],
    ['lower', 'Lowercase + digits', SETS.lower + SETS.digits],
    ['letters', 'Letters only', SETS.upper + SETS.lower],
    ['upper', 'Uppercase + digits', SETS.upper + SETS.digits],
    ['digits', 'Digits only', SETS.digits],
    ['hex', 'Hex (0–9 a–f)', '0123456789abcdef'],
    ['b58', 'Base58 (no 0 O I l)', '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'],
    ['b32', 'Base32 (A–Z 2–7)', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'],
    ['all', 'Letters, digits + symbols', SETS.upper + SETS.lower + SETS.digits + SETS.symbols],
    ['custom', 'Custom characters…', ''],
  ];
  MM.tool('random-string', (root, h) => {
    const preset = h.select(PRESETS.map(p => [p[0], p[1]]), 'alnum');
    const custom = h.input({ value: 'ABC123xyz', class: 'mm-input mm-mono', placeholder: 'Type the characters to pick from' });
    const len = slider(h, 'Length', 1, 256, 24);
    const count = h.select([1, 5, 10, 25, 50, 100].map(String), '10');
    const prefix = h.input({ placeholder: 'e.g. id_' }), suffix = h.input({ placeholder: 'optional' });
    let set = '';
    genPage(root, h, {
      controls: [h.row(h.field('Characters', preset), h.field('Custom set', custom, 'Used when “Custom” is chosen')), len,
        h.row(h.field('How many', count), h.field('Prefix', prefix), h.field('Suffix', suffix))],
      gen: () => {
        set = preset.value === 'custom' ? [...new Set(custom.value)].join('') : PRESETS.find(p => p[0] === preset.value)[2];
        if (!set) { h.toast('Type some characters to pick from', 'err'); return []; }
        return Array.from({ length: +count.value }, () => prefix.value + Array.from({ length: len.value }, () => pick(set)).join('') + suffix.value);
      },
      meterBits: () => len.value * Math.log2(Math.max(1, [...set].length)), fileName: 'random-strings.txt',
    });
  });

  /* ================= Secret key / hex / base64 / PIN ================= */
  const fmtBytes = (b, f) => f === 'hex' ? hex(b) : f === 'HEX' ? hex(b, true) : f === 'b64' ? b64(b) : b64url(b);
  MM.tool('secret-generator', (root, h) => {
    const bits = h.select([['128', '128-bit (16 bytes)'], ['192', '192-bit (24 bytes)'], ['256', '256-bit (32 bytes)'], ['384', '384-bit (48 bytes)'], ['512', '512-bit (64 bytes)']], '256');
    const fmt = h.select([['hex', 'Hex (lowercase)'], ['HEX', 'Hex (UPPERCASE)'], ['b64', 'Base64'], ['b64u', 'Base64URL (no padding)']], 'b64u');
    const envName = h.input({ placeholder: 'e.g. SESSION_SECRET (optional)', class: 'mm-input mm-mono' });
    const count = h.select([1, 3, 5, 10].map(String), '3');
    genPage(root, h, {
      controls: [h.row(h.field('Key size', bits), h.field('Format', fmt), h.field('How many', count)), h.field('Write as an .env line', envName, 'Adds NAME=value so you can paste it straight into a config file')],
      gen: () => Array.from({ length: +count.value }, () => { const v = fmtBytes(randBytes(bits.value / 8), fmt.value); return envName.value.trim() ? envName.value.trim().replace(/\s+/g, '_') + '=' + v : v; }),
      meterBits: () => +bits.value, fileName: 'secret-keys.txt',
    });
    root.append(h.note('🗝️ Good for API secrets, session/cookie signing keys, JWT HS256 secrets and encryption keys. Keep them out of code you share.'));
  });

  MM.tool('random-hex', (root, h) => {
    const len = slider(h, 'Hex characters', 2, 512, 32, 2, 'Every 2 hex characters = 1 random byte');
    const count = h.select([1, 5, 10, 25, 50, 100].map(String), '5');
    const upper = h.check('UPPERCASE', false), pre = h.check('Add 0x prefix', false);
    const group = h.select([['0', 'No grouping'], ['2', 'Pairs  (ab:cd:ef)'], ['4', 'Groups of 4  (abcd-ef01)'], ['8', 'Groups of 8']], '0');
    genPage(root, h, {
      controls: [len, h.row(h.field('How many', count), h.field('Grouping', group), upper, pre)],
      gen: () => Array.from({ length: +count.value }, () => {
        let s = hex(randBytes(Math.ceil(len.value / 2)), upper.input.checked).slice(0, len.value);
        const g = +group.value; if (g) s = s.match(new RegExp('.{1,' + g + '}', 'g')).join(g === 2 ? ':' : '-');
        return (pre.input.checked ? '0x' : '') + s;
      }),
      meterBits: () => len.value * 4, fileName: 'random-hex.txt',
    });
  });

  MM.tool('random-base64', (root, h) => {
    const n = slider(h, 'Number of random bytes', 1, 256, 32);
    const out = h.el('div', { style: 'display:flex;flex-direction:column;gap:12px' });
    const m = meter(h);
    let bytes;
    const show = () => {
      out.innerHTML = '';
      const rows = [['Hex', hex(bytes)], ['Base64', b64(bytes)], ['Base64URL', b64url(bytes)], ['Byte array', '[' + [...bytes].join(', ') + ']']];
      for (const [k, v] of rows) out.append(h.field(k, h.el('div', { style: 'display:flex;gap:8px;align-items:flex-start' }, h.el('pre', { class: 'mm-out', style: 'flex:1;user-select:all' }, v), h.btn('Copy', () => h.copy(v), 'small'))));
      m.set(bytes.length * 8);
    };
    const run = () => { bytes = randBytes(n.value); show(); };
    n.addEventListener('change', run);
    root.append(h.card(n, h.el('div', { style: 'height:10px' }), h.row(h.btn('🎲 New bytes', run, 'primary'), h.btn('Download .bin', () => h.download(bytes, 'random-' + bytes.length + '-bytes.bin')))),
      h.card(m, h.el('div', { style: 'height:12px' }), out));
    run();
  });

  const WEAK_PINS = new Set(['1234', '0000', '1111', '1212', '7777', '1004', '2000', '4444', '2222', '6969', '9999', '3333', '5555', '6666', '1122', '1313', '8888', '4321', '2001', '1010', '123456', '654321', '121212', '112233', '159753', '123123', '000000', '111111', '666666', '696969', '123321', '7777777', '12345678', '87654321', '11111111']);
  const isWeakPin = p => {
    if (WEAK_PINS.has(p) || /^(\d)\1+$/.test(p)) return true;
    let up = true, down = true;
    for (let i = 1; i < p.length; i++) { const d = p.charCodeAt(i) - p.charCodeAt(i - 1); if (d !== 1 && d !== -9) up = false; if (d !== -1 && d !== 9) down = false; }
    if (up || down) return true;
    if (p.length % 2 === 0 && /^(\d\d)\1+$/.test(p)) return true; // 1212..
    if (/^(19|20)\d\d$/.test(p)) return true; // looks like a year
    return false;
  };
  MM.tool('pin-generator', (root, h) => {
    const len = slider(h, 'Digits', 3, 12, 6);
    const count = h.select([1, 5, 10, 25, 50, 100].map(String), '5');
    const weak = h.check('Avoid easy PINs (1234, 0000, 1212, years…)', true), uniq = h.check('No repeated digits', false);
    genPage(root, h, {
      controls: [len, h.row(h.field('How many', count), weak, uniq)],
      gen: () => Array.from({ length: +count.value }, () => {
        for (let tries = 0; tries < 1000; tries++) {
          let p;
          if (uniq.input.checked && len.value <= 10) p = shuffle([...'0123456789']).slice(0, len.value).join('');
          else p = Array.from({ length: len.value }, () => randInt(10)).join('');
          if (!weak.input.checked || !isWeakPin(p)) return p;
        }
        return '';
      }),
      meterBits: () => len.value * Math.log2(10), fileName: 'pins.txt',
    });
    root.append(h.note('📱 PINs are short, so they rely on lockouts after a few wrong tries. Use 6+ digits where you can.'));
  });

  /* ================= EXIF / metadata engine ================= */
  const TAGS = {
    0x010E: 'Image description', 0x010F: 'Camera make', 0x0110: 'Camera model', 0x0112: 'Orientation', 0x011A: 'X resolution', 0x011B: 'Y resolution', 0x0128: 'Resolution unit',
    0x0131: 'Software', 0x0132: 'Date modified', 0x013B: 'Artist', 0x013C: 'Host computer', 0x0213: 'YCbCr positioning', 0x8298: 'Copyright', 0x8769: 'Exif IFD pointer', 0x8825: 'GPS IFD pointer',
    0x829A: 'Exposure time', 0x829D: 'F-number', 0x8822: 'Exposure program', 0x8827: 'ISO', 0x8830: 'Sensitivity type', 0x9000: 'Exif version', 0x9003: 'Date taken', 0x9004: 'Date digitized',
    0x9010: 'Time zone', 0x9011: 'Time zone (taken)', 0x9012: 'Time zone (digitized)', 0x9101: 'Components', 0x9201: 'Shutter speed (APEX)', 0x9202: 'Aperture (APEX)', 0x9203: 'Brightness',
    0x9204: 'Exposure bias', 0x9205: 'Max aperture', 0x9206: 'Subject distance', 0x9207: 'Metering mode', 0x9208: 'Light source', 0x9209: 'Flash', 0x920A: 'Focal length', 0x9214: 'Subject area',
    0x927C: 'Maker note', 0x9286: 'User comment', 0x9290: 'Subsec time', 0x9291: 'Subsec time (taken)', 0x9292: 'Subsec time (digitized)', 0xA000: 'FlashPix version', 0xA001: 'Color space',
    0xA002: 'Pixel width', 0xA003: 'Pixel height', 0xA005: 'Interop IFD pointer', 0xA20E: 'Focal plane X res', 0xA20F: 'Focal plane Y res', 0xA210: 'Focal plane res unit', 0xA217: 'Sensing method',
    0xA300: 'File source', 0xA301: 'Scene type', 0xA401: 'Custom rendered', 0xA402: 'Exposure mode', 0xA403: 'White balance', 0xA404: 'Digital zoom', 0xA405: 'Focal length (35mm)',
    0xA406: 'Scene capture type', 0xA407: 'Gain control', 0xA408: 'Contrast', 0xA409: 'Saturation', 0xA40A: 'Sharpness', 0xA40C: 'Subject distance range', 0xA420: 'Unique image ID',
    0xA430: 'Camera owner', 0xA431: 'Camera serial number', 0xA432: 'Lens specification', 0xA433: 'Lens make', 0xA434: 'Lens model', 0xA435: 'Lens serial number',
    0x0103: 'Compression', 0x0100: 'Image width', 0x0101: 'Image height', 0x0102: 'Bits per sample', 0x0106: 'Photometric', 0x0115: 'Samples per pixel', 0x0201: 'Thumbnail offset', 0x0202: 'Thumbnail length',
    0x4746: 'Rating', 0x4749: 'Rating percent', 0x9C9B: 'Windows title', 0x9C9C: 'Windows comment', 0x9C9D: 'Windows author', 0x9C9E: 'Windows keywords', 0x9C9F: 'Windows subject',
  };
  const GPS_TAGS = { 0: 'GPS version', 1: 'Latitude ref', 2: 'Latitude', 3: 'Longitude ref', 4: 'Longitude', 5: 'Altitude ref', 6: 'Altitude', 7: 'GPS time (UTC)', 8: 'Satellites', 9: 'GPS status',
    10: 'Measure mode', 11: 'Precision (DOP)', 12: 'Speed unit', 13: 'Speed', 14: 'Track ref', 15: 'Direction of travel', 16: 'Image direction ref', 17: 'Image direction', 18: 'Map datum',
    27: 'Processing method', 29: 'GPS date', 30: 'Differential', 31: 'Horizontal error (m)' };
  const ORIENT = { 1: 'Normal', 2: 'Mirrored', 3: 'Upside down', 4: 'Upside down, mirrored', 5: 'Rotated 90° left, mirrored', 6: 'Rotated 90° right', 7: 'Rotated 90° right, mirrored', 8: 'Rotated 90° left' };
  const EXPROG = ['Not defined', 'Manual', 'Auto', 'Aperture priority', 'Shutter priority', 'Creative', 'Action', 'Portrait', 'Landscape'];
  const METER = { 0: 'Unknown', 1: 'Average', 2: 'Center-weighted', 3: 'Spot', 4: 'Multi-spot', 5: 'Pattern', 6: 'Partial' };

  function parseTiff(buf, start, len) {
    const dv = new DataView(buf.buffer, buf.byteOffset + start, Math.min(len ?? buf.length - start, buf.length - start));
    const bo = dv.getUint16(0); const le = bo === 0x4949; if (!le && bo !== 0x4D4D) return null;
    const u16 = o => dv.getUint16(o, le), u32 = o => dv.getUint32(o, le), i32 = o => dv.getInt32(o, le);
    const SIZES = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8 };
    const out = { ifd0: {}, exif: {}, gps: {}, interop: {}, ifd1: {}, raw: {} };
    const readVal = (type, count, off) => {
      const vals = [];
      for (let i = 0; i < count && i < 4096; i++) {
        const o = off + i * SIZES[type];
        if (o + SIZES[type] > dv.byteLength) break;
        switch (type) {
          case 1: case 6: case 7: vals.push(dv.getUint8(o)); break;
          case 2: vals.push(dv.getUint8(o)); break;
          case 3: vals.push(u16(o)); break; case 8: vals.push(dv.getInt16(o, le)); break;
          case 4: vals.push(u32(o)); break; case 9: vals.push(i32(o)); break;
          case 5: vals.push([u32(o), u32(o + 4)]); break; case 10: vals.push([i32(o), i32(o + 4)]); break;
          case 11: vals.push(dv.getFloat32(o, le)); break; case 12: vals.push(dv.getFloat64(o, le)); break;
        }
      }
      if (type === 2) return td.decode(new Uint8Array(vals)).replace(/\0+$/, '').replace(/\0/g, ' ').trim();
      return vals;
    };
    const seen = new Set();
    const readIfd = (off, into) => {
      if (!off || off + 2 > dv.byteLength || seen.has(off)) return 0; seen.add(off);
      const n = u16(off); if (n > 1000) return 0;
      for (let i = 0; i < n; i++) {
        const e = off + 2 + i * 12; if (e + 12 > dv.byteLength) break;
        const tag = u16(e), type = u16(e + 2), count = u32(e + 4); if (!SIZES[type]) continue;
        const size = SIZES[type] * count; const vo = size <= 4 ? e + 8 : u32(e + 8);
        into[tag] = { type, count, v: readVal(type, count, vo), off: vo };
      }
      const nx = off + 2 + n * 12; return nx + 4 <= dv.byteLength ? u32(nx) : 0;
    };
    const next = readIfd(u32(4), out.ifd0);
    if (out.ifd0[0x8769]) readIfd(out.ifd0[0x8769].v[0], out.exif);
    if (out.ifd0[0x8825]) readIfd(out.ifd0[0x8825].v[0], out.gps);
    if (out.exif[0xA005]) readIfd(out.exif[0xA005].v[0], out.interop);
    if (next) readIfd(next, out.ifd1);
    const t1 = out.ifd1;
    if (t1[0x0201] && t1[0x0202]) {
      const o = t1[0x0201].v[0], l = t1[0x0202].v[0];
      if (o + l <= dv.byteLength) out.thumb = new Uint8Array(dv.buffer, dv.byteOffset + o, l).slice();
    }
    return out;
  }
  const rat = r => Array.isArray(r) ? (r[1] ? r[0] / r[1] : 0) : r;
  const dms = v => v && v.length >= 3 ? rat(v[0]) + rat(v[1]) / 60 + rat(v[2]) / 3600 : null;
  function fmtTag(ifd, tag, e) {
    const v = e.v, first = Array.isArray(v) ? v[0] : v;
    if (typeof v === 'string') return v;
    if (ifd === 'gps') {
      if (tag === 2 || tag === 4) { const d = dms(v); return d == null ? '' : d.toFixed(6) + '°'; }
      if (tag === 7) return v.map(x => String(Math.floor(rat(x))).padStart(2, '0')).join(':');
      if (tag === 6) return rat(first).toFixed(1) + ' m';
      if (tag === 0) return v.join('.');
      if (tag === 5) return first === 1 ? 'Below sea level' : 'Above sea level';
    }
    switch (tag) {
      case 0x0112: return ORIENT[first] || first;
      case 0x829A: { const t = rat(first); return t >= 1 ? t + ' s' : '1/' + Math.round(1 / t) + ' s'; }
      case 0x829D: return 'f/' + rat(first).toFixed(1);
      case 0x920A: return rat(first).toFixed(1) + ' mm';
      case 0xA405: return first + ' mm';
      case 0x8822: return EXPROG[first] || first;
      case 0x9207: return METER[first] || first;
      case 0x9209: return (first & 1 ? 'Fired' : 'Did not fire') + (first & 0x40 ? ', red-eye reduction' : '');
      case 0x9204: return rat(first).toFixed(2) + ' EV';
      case 0xA001: return first === 1 ? 'sRGB' : first === 65535 ? 'Uncalibrated' : first;
      case 0xA403: return first ? 'Manual' : 'Auto';
      case 0xA402: return ['Auto', 'Manual', 'Auto bracket'][first] ?? first;
      case 0x0128: case 0xA210: return { 1: 'None', 2: 'inches', 3: 'cm' }[first] || first;
      case 0xA432: return v.map(rat).map(x => +x.toFixed(2)).join(', ');
      case 0x927C: return `(${e.count} bytes of maker data)`;
      case 0x9000: case 0xA000: return String.fromCharCode(...v.slice(0, 4));
      case 0x9286: { const b = v.slice(8); return td.decode(new Uint8Array(b)).replace(/\0/g, '').trim() || '(empty)'; }
      case 0x9C9B: case 0x9C9C: case 0x9C9D: case 0x9C9E: case 0x9C9F: return new TextDecoder('utf-16le').decode(new Uint8Array(v)).replace(/\0/g, '');
    }
    if (e.type === 7 && e.count > 16) return `(${e.count} bytes)`;
    if (e.type === 5 || e.type === 10) return v.map(x => +rat(x).toFixed(4)).join(', ');
    return Array.isArray(v) ? (v.length > 16 ? v.slice(0, 16).join(', ') + '…' : v.join(', ')) : String(v);
  }
  /** Find metadata blocks in any image. Returns {format, tiff, blocks:[{kind,size,detail}], texts:[]} */
  function scanMeta(b) {
    const res = { format: 'unknown', blocks: [], texts: [], tiff: null };
    const addTiff = (off, len) => { if (!res.tiff) { try { res.tiff = parseTiff(b, off, len); } catch (e) { console.warn(e); } } };
    const str = (o, n) => String.fromCharCode(...b.subarray(o, o + n));
    if (b[0] === 0xFF && b[1] === 0xD8) {
      res.format = 'JPEG';
      let p = 2;
      while (p + 4 < b.length) {
        if (b[p] !== 0xFF) { p++; continue; }
        const m = b[p + 1]; if (m === 0xD8 || (m >= 0xD0 && m <= 0xD7) || m === 0x01 || m === 0xFF) { p++; continue; }
        if (m === 0xDA || m === 0xD9) break;
        const len = (b[p + 2] << 8) | b[p + 3]; const d = p + 4;
        if (m === 0xE1 && str(d, 6) === 'Exif\0\0') { res.blocks.push({ kind: 'EXIF (APP1)', size: len }); addTiff(d + 6, len - 8); }
        else if (m === 0xE1 && str(d, 28).startsWith('http://ns.adobe.com/xap/1.0/')) { res.blocks.push({ kind: 'XMP (APP1)', size: len }); res.texts.push(['XMP', td.decode(b.subarray(d + 29, p + 2 + len)).slice(0, 4000)]); }
        else if (m === 0xE1) res.blocks.push({ kind: 'APP1 data', size: len });
        else if (m === 0xED) res.blocks.push({ kind: 'IPTC / Photoshop (APP13)', size: len });
        else if (m === 0xE2 && str(d, 11) === 'ICC_PROFILE') res.blocks.push({ kind: 'ICC color profile (APP2)', size: len });
        else if (m === 0xE0) res.blocks.push({ kind: str(d, 4) === 'JFIF' ? 'JFIF header (APP0)' : 'APP0', size: len });
        else if (m === 0xEE) res.blocks.push({ kind: 'Adobe color info (APP14)', size: len });
        else if (m >= 0xE0 && m <= 0xEF) res.blocks.push({ kind: 'APP' + (m - 0xE0) + ' data', size: len });
        else if (m === 0xFE) { res.blocks.push({ kind: 'Comment (COM)', size: len }); res.texts.push(['Comment', td.decode(b.subarray(d, p + 2 + len))]); }
        p += 2 + len;
      }
    } else if (b[0] === 0x89 && str(1, 3) === 'PNG') {
      res.format = 'PNG';
      const dv = new DataView(b.buffer, b.byteOffset); let p = 8;
      while (p + 8 <= b.length) {
        const len = dv.getUint32(p), type = str(p + 4, 4), d = p + 8;
        if (type === 'eXIf') { res.blocks.push({ kind: 'EXIF (eXIf chunk)', size: len }); addTiff(d, len); }
        else if (type === 'tEXt' || type === 'iTXt' || type === 'zTXt') {
          const chunk = b.subarray(d, d + len); const z = chunk.indexOf(0); const key = td.decode(chunk.subarray(0, z));
          let val = '';
          if (type === 'tEXt') val = td.decode(chunk.subarray(z + 1));
          else if (type === 'iTXt' && chunk[z + 1] === 0) { let q = z + 3; q = chunk.indexOf(0, q) + 1; q = chunk.indexOf(0, q) + 1; val = td.decode(chunk.subarray(q)); }
          else val = '(compressed text)';
          res.blocks.push({ kind: `Text chunk “${key}” (${type})`, size: len }); res.texts.push([key, val.slice(0, 4000)]);
        } else if (type === 'tIME') res.blocks.push({ kind: 'Last-modified time (tIME)', size: len });
        else if (type === 'iCCP') res.blocks.push({ kind: 'ICC color profile (iCCP)', size: len });
        if (type === 'IEND') break;
        p += 12 + len;
      }
    } else if (str(0, 4) === 'RIFF' && str(8, 4) === 'WEBP') {
      res.format = 'WebP';
      const dv = new DataView(b.buffer, b.byteOffset); let p = 12;
      while (p + 8 <= b.length) {
        const type = str(p, 4), len = dv.getUint32(p + 4, true), d = p + 8;
        if (type === 'EXIF') { res.blocks.push({ kind: 'EXIF chunk', size: len }); const o = str(d, 6) === 'Exif\0\0' ? d + 6 : d; addTiff(o, len); }
        else if (type === 'XMP ') { res.blocks.push({ kind: 'XMP chunk', size: len }); res.texts.push(['XMP', td.decode(b.subarray(d, d + len)).slice(0, 4000)]); }
        else if (type === 'ICCP') res.blocks.push({ kind: 'ICC color profile', size: len });
        p += 8 + len + (len & 1);
      }
    } else if ((b[0] === 0x49 && b[1] === 0x49 && b[2] === 42) || (b[0] === 0x4D && b[1] === 0x4D && b[3] === 42)) {
      res.format = 'TIFF'; res.blocks.push({ kind: 'TIFF tags', size: b.length }); addTiff(0);
    } else {
      if (str(4, 4) === 'ftyp') res.format = /hei|mif1|heix|avif/.test(str(8, 4)) ? (str(8, 4).includes('avi') ? 'AVIF' : 'HEIC') : 'ISO media';
      else if (str(0, 3) === 'GIF') res.format = 'GIF';
      else if (str(0, 2) === 'BM') res.format = 'BMP';
      // generic search for an embedded Exif block (HEIC, AVIF and others)
      const lim = Math.min(b.length - 10, 8 * 1024 * 1024);
      for (let i = 0; i < lim; i++) {
        if (b[i] === 0x45 && b[i + 1] === 0x78 && b[i + 2] === 0x69 && b[i + 3] === 0x66 && b[i + 4] === 0 && b[i + 5] === 0 && (b[i + 6] === 0x49 || b[i + 6] === 0x4D)) {
          res.blocks.push({ kind: 'EXIF block', size: 0 }); addTiff(i + 6); break;
        }
      }
    }
    return res;
  }
  /** Friendly summary from parsed TIFF */
  function summarize(t) {
    if (!t) return {};
    const g = (ifd, tag) => t[ifd][tag] ? fmtTag(ifd, tag, t[ifd][tag]) : '';
    const s = {};
    s.camera = [g('ifd0', 0x010F), g('ifd0', 0x0110)].filter(Boolean).join(' ').replace(/^(\w+) \1 /i, '$1 ');
    s.lens = g('exif', 0xA434) || g('exif', 0xA432);
    s.date = g('exif', 0x9003) || g('ifd0', 0x0132);
    s.settings = [g('exif', 0x829D), g('exif', 0x829A), g('exif', 0x8827) && 'ISO ' + g('exif', 0x8827), g('exif', 0x920A)].filter(Boolean).join(' · ');
    s.software = g('ifd0', 0x0131);
    s.artist = [g('ifd0', 0x013B), g('ifd0', 0x8298)].filter(Boolean).join(' / ');
    s.serial = g('exif', 0xA431);
    s.orientation = t.ifd0[0x0112] ? t.ifd0[0x0112].v[0] : 1;
    const G = t.gps;
    if (G[2] && G[4]) {
      let lat = dms(G[2].v), lon = dms(G[4].v);
      if (G[1] && /S/i.test(G[1].v)) lat = -lat; if (G[3] && /W/i.test(G[3].v)) lon = -lon;
      if (isFinite(lat) && isFinite(lon) && !(lat === 0 && lon === 0)) {
        s.gps = { lat, lon, alt: G[6] ? rat(G[6].v[0]) * (G[5] && G[5].v[0] === 1 ? -1 : 1) : null };
      }
    }
    return s;
  }
  const toDMS = (d, pos, neg) => { const a = Math.abs(d); const deg = Math.floor(a), mf = (a - deg) * 60, m = Math.floor(mf), sec = (mf - m) * 60; return `${deg}° ${m}′ ${sec.toFixed(2)}″ ${d >= 0 ? pos : neg}`; };
  S.scanMeta = scanMeta; S.summarize = summarize;

  MM.tool('exif-viewer', (root, h) => {
    const out = h.el('div', { style: 'display:flex;flex-direction:column;gap:14px' });
    root.append(h.drop({ accept: 'image/*,.heic,.heif,.tif,.tiff,.dng', multiple: true, label: 'Drop photos to inspect', onFiles: async files => { out.innerHTML = ''; for (const f of files) await show(f); } }),
      h.note('🔍 Your photos are read right here on your device. Nothing is uploaded.'), out);
    async function show(f) {
      const b = await h.readBytes(f);
      const meta = scanMeta(b), t = meta.tiff, s = summarize(t);
      const card = h.card(h.el('h3', { class: 'mm-h3' }, '📷 ' + f.name));
      out.append(card);
      const top = h.el('div', { style: 'display:grid;grid-template-columns:minmax(0,220px) 1fr;gap:16px;align-items:start' });
      const img = h.el('img', { class: 'mm-preview', style: 'max-height:220px', alt: f.name });
      const url = URL.createObjectURL(f); img.src = url; img.onerror = () => { img.replaceWith(h.el('div', { class: 'mm-muted' }, 'No preview for this format in this browser.')); };
      const stats = h.stats([['Format', meta.format], ['File size', h.fmtBytes(f.size)], ['Metadata blocks', meta.blocks.length]]);
      const facts = h.el('div', { style: 'display:flex;flex-direction:column;gap:10px' }, stats);
      img.addEventListener('load', () => stats.set([['Format', meta.format], ['File size', h.fmtBytes(f.size)], ['Pixels', img.naturalWidth + ' × ' + img.naturalHeight], ['Metadata blocks', meta.blocks.length]]));
      const lines = [['📸 Camera', s.camera], ['🔭 Lens', s.lens], ['🗓️ Taken', s.date], ['⚙️ Settings', s.settings], ['💻 Software', s.software], ['✍️ Artist / copyright', s.artist], ['🔢 Camera serial', s.serial],
        ['🔄 Orientation', s.orientation && s.orientation !== 1 ? ORIENT[s.orientation] : '']].filter(x => x[1]);
      if (lines.length) facts.append(h.table(null, lines));
      if (s.gps) {
        const { lat, lon, alt } = s.gps;
        const coord = lat.toFixed(6) + ', ' + lon.toFixed(6);
        facts.append(h.note(h.el('div', null,
          h.el('div', null, '📍 This photo contains its GPS location!'),
          h.el('div', { class: 'mm-mono', style: 'font-size:18px;margin:6px 0' }, coord),
          h.el('div', { class: 'mm-mono' }, toDMS(lat, 'N', 'S') + '  ' + toDMS(lon, 'E', 'W') + (alt != null ? '  ·  ' + alt.toFixed(1) + ' m altitude' : '')),
          h.el('div', { style: 'margin-top:6px' }, h.btn('Copy coordinates', () => h.copy(coord), 'small'),
            h.el('span', { class: 'mm-muted', style: 'margin-left:8px;font-weight:500' }, 'Paste them into any map app to see the spot.'))), 'warn'));
      } else if (t) facts.append(h.note('✅ No GPS location found in this photo.', 'ok'));
      if (!meta.blocks.length) facts.append(h.note('✨ No metadata found: this file looks clean.', 'ok'));
      top.append(img, facts); card.append(top);
      if (t && t.thumb) { const tb = new Blob([t.thumb], { type: 'image/jpeg' }); card.append(h.el('p', { class: 'mm-muted' }, 'Embedded thumbnail (an old copy can hide here even after editing):'), h.el('img', { src: URL.createObjectURL(tb), style: 'max-height:120px;border:2px solid var(--line);border-radius:8px' })); }
      if (meta.blocks.length) card.append(h.el('h3', { class: 'mm-h3', style: 'margin-top:14px' }, 'Metadata blocks in the file'), h.table(['Block', 'Size'], meta.blocks.map(x => [x.kind, x.size ? h.fmtBytes(x.size) : '-'])));
      const all = [];
      if (t) for (const [ifd, label] of [['ifd0', 'Image'], ['exif', 'Exif'], ['gps', 'GPS'], ['interop', 'Interop'], ['ifd1', 'Thumbnail']]) {
        for (const k in t[ifd]) {
          const tag = +k; const name = ifd === 'gps' ? GPS_TAGS[tag] : TAGS[tag];
          if (!name && ifd !== 'ifd0' && ifd !== 'exif') continue;
          if (tag === 0x8769 || tag === 0x8825 || tag === 0xA005) continue;
          all.push([label, name || ('Tag 0x' + tag.toString(16).padStart(4, '0')), fmtTag(ifd, tag, t[ifd][k])]);
        }
      }
      if (all.length) {
        const det = h.el('details', { style: 'margin-top:12px' }, h.el('summary', { style: 'cursor:pointer;font-weight:700' }, `All ${all.length} tags`), h.table(['Group', 'Tag', 'Value'], all));
        card.append(det);
      }
      meta.texts.forEach(([k, v]) => card.append(h.el('details', { style: 'margin-top:8px' }, h.el('summary', { style: 'cursor:pointer;font-weight:700' }, k), h.out({ text: v }))));
      const json = () => JSON.stringify({ file: f.name, format: meta.format, summary: s, blocks: meta.blocks, tags: all.map(([g, k, v]) => ({ group: g, tag: k, value: v })), text: Object.fromEntries(meta.texts) }, null, 2);
      card.append(h.el('div', { style: 'height:10px' }), h.row(h.btn('Download report (.json)', () => h.download(json(), h.baseName(f.name) + '-metadata.json', 'application/json')),
        h.el('a', { class: 'mm-btn teal', href: '#/t/exif-remover', style: 'text-decoration:none' }, '🧽 Remove metadata')));
    }
  });

  /* lossless strippers */
  function minimalOrientationApp1(o) {
    const b = new Uint8Array(36); const dv = new DataView(b.buffer);
    b.set([0xFF, 0xE1]); dv.setUint16(2, 34); b.set(te.encode('Exif\0\0'), 4);
    b.set([0x4D, 0x4D, 0, 42], 10); dv.setUint32(14, 8); dv.setUint16(18, 1);
    dv.setUint16(20, 0x0112); dv.setUint16(22, 3); dv.setUint32(24, 1); dv.setUint16(28, o); dv.setUint32(32, 0);
    return b;
  }
  function stripJpeg(b, { keepOrientation = true, keepIcc = true } = {}) {
    const parts = [b.subarray(0, 2)]; const removed = [];
    let p = 2, orient = 1;
    const m0 = scanMeta(b); if (m0.tiff) orient = summarize(m0.tiff).orientation || 1;
    let insertedOrient = false;
    while (p + 4 <= b.length) {
      if (b[p] !== 0xFF) throw new Error('This JPEG looks damaged (bad marker).');
      const m = b[p + 1];
      if (m === 0xFF) { p++; continue; }
      if (m === 0xDA || m === 0xD9) { parts.push(b.subarray(p)); break; }
      if ((m >= 0xD0 && m <= 0xD7) || m === 0x01) { parts.push(b.subarray(p, p + 2)); p += 2; continue; }
      const len = (b[p + 2] << 8) | b[p + 3]; const seg = b.subarray(p, p + 2 + len);
      const isApp = m >= 0xE0 && m <= 0xEF;
      let keep = true;
      if (m === 0xFE) keep = false;
      else if (isApp) {
        if (m === 0xE0 || m === 0xEE) keep = true; // JFIF + Adobe color transform are needed to decode correctly
        else if (m === 0xE2 && String.fromCharCode(...seg.subarray(4, 15)) === 'ICC_PROFILE') keep = keepIcc;
        else keep = false;
      }
      if (!keep) removed.push(m === 0xFE ? 'Comment' : m === 0xE1 ? (String.fromCharCode(...seg.subarray(4, 8)) === 'Exif' ? 'EXIF' : 'XMP / APP1') : m === 0xED ? 'IPTC (APP13)' : m === 0xE2 ? 'ICC profile' : 'APP' + (m - 0xE0));
      else parts.push(seg);
      if (!keep && m === 0xE1 && keepOrientation && orient !== 1 && !insertedOrient) { parts.push(minimalOrientationApp1(orient)); insertedOrient = true; }
      p += 2 + len;
    }
    return { data: concat(...parts), removed, keptOrientation: insertedOrient };
  }
  const crcTable = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (b, c = 0xFFFFFFFF) => { for (let i = 0; i < b.length; i++) c = crcTable[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return c; };
  S.crc32 = b => (crc32(b) ^ 0xFFFFFFFF) >>> 0;
  function stripPng(b, { keepIcc = true } = {}) {
    const dv = new DataView(b.buffer, b.byteOffset); const parts = [b.subarray(0, 8)]; const removed = []; let p = 8;
    while (p + 8 <= b.length) {
      const len = dv.getUint32(p), type = String.fromCharCode(...b.subarray(p + 4, p + 8));
      const drop = ['tEXt', 'zTXt', 'iTXt', 'eXIf', 'tIME'].includes(type) || (type === 'iCCP' && !keepIcc);
      if (drop) removed.push(type); else parts.push(b.subarray(p, p + 12 + len));
      p += 12 + len; if (type === 'IEND') break;
    }
    return { data: concat(...parts), removed };
  }
  function stripWebp(b, { keepIcc = true } = {}) {
    const dv = new DataView(b.buffer, b.byteOffset); const parts = []; const removed = []; let p = 12;
    while (p + 8 <= b.length) {
      const type = String.fromCharCode(...b.subarray(p, p + 4)), len = dv.getUint32(p + 4, true), tot = 8 + len + (len & 1);
      if (type === 'EXIF' || type === 'XMP ' || (type === 'ICCP' && !keepIcc)) removed.push(type.trim());
      else parts.push(b.slice(p, p + tot));
      p += tot;
    }
    const vp8x = parts.find(c => String.fromCharCode(...c.subarray(0, 4)) === 'VP8X');
    if (vp8x) { vp8x[8] &= ~(0x08 | 0x04 | (keepIcc ? 0 : 0x20)); }
    const body = concat(...parts); const head = new Uint8Array(12); head.set(te.encode('RIFF')); new DataView(head.buffer).setUint32(4, body.length + 4, true); head.set(te.encode('WEBP'), 8);
    return { data: concat(head, body), removed };
  }
  S.stripJpeg = stripJpeg; S.stripPng = stripPng;

  MM.tool('exif-remover', (root, h) => {
    const keepO = h.check('Keep orientation (so photos stay upright)', true), keepI = h.check('Keep color profile (ICC)', true);
    const list = h.el('div', { style: 'display:flex;flex-direction:column;gap:10px' });
    let results = [];
    const allBtn = h.btn('⬇️ Download all (ZIP)', () => h.saveAll(results.map(r => ({ name: r.name, data: r.blob })), 'clean-photos.zip'), 'primary');
    allBtn.hidden = true;
    root.append(h.card(h.row(keepO, keepI), h.el('p', { class: 'mm-muted', style: 'margin:8px 0 0' }, 'JPEG, PNG and WebP are cleaned losslessly: the picture data is copied byte-for-byte and only the metadata blocks are dropped. Other formats (HEIC, GIF, BMP, TIFF) are redrawn as a fresh JPEG or PNG, which carries no metadata.')),
      h.drop({ accept: 'image/*,.heic,.heif', multiple: true, label: 'Drop photos to clean', onFiles: files => h.busy(null, () => run(files)) }), h.row(allBtn), list);
    async function run(files) {
      results = []; list.innerHTML = '';
      for (const f of files) {
        try {
          const b = await h.readBytes(f); const meta = scanMeta(b);
          let r, ext = h.ext(f.name) || 'jpg', type = f.type;
          const opts = { keepOrientation: keepO.input.checked, keepIcc: keepI.input.checked };
          if (meta.format === 'JPEG') r = stripJpeg(b, opts);
          else if (meta.format === 'PNG') r = stripPng(b, opts);
          else if (meta.format === 'WebP') r = stripWebp(b, opts);
          else {
            let src = f;
            if (meta.format === 'HEIC' || /heic|heif/i.test(ext)) { const conv = await h.vendor('heic2any'); src = await conv({ blob: f, toType: 'image/jpeg', quality: 0.92 }); if (Array.isArray(src)) src = src[0]; }
            const img = await h.loadImage(src); const { c, ctx } = h.canvas(img.naturalWidth, img.naturalHeight); ctx.drawImage(img, 0, 0);
            const png = meta.format === 'GIF' || meta.format === 'BMP' || meta.format === 'PNG';
            type = png ? 'image/png' : 'image/jpeg'; ext = png ? 'png' : 'jpg';
            r = { data: new Uint8Array(await (await h.toBlob(c, type, 0.95)).arrayBuffer()), removed: ['everything (redrawn as a new ' + ext.toUpperCase() + ')'] };
          }
          const blob = new Blob([r.data], { type: type || 'image/jpeg' });
          const after = scanMeta(r.data);
          const left = after.tiff ? Object.keys(after.tiff.ifd0).length + Object.keys(after.tiff.exif).length + Object.keys(after.tiff.gps).length : 0;
          const name = h.baseName(f.name) + '-clean.' + ext;
          results.push({ name, blob });
          const thumb = h.el('img', { src: URL.createObjectURL(blob), style: 'width:72px;height:72px;object-fit:cover;border-radius:8px;border:2px solid var(--line)' });
          list.append(h.card(h.el('div', { style: 'display:flex;gap:14px;align-items:center;flex-wrap:wrap' }, thumb,
            h.el('div', { style: 'flex:1;min-width:200px' }, h.el('b', null, name), h.el('div', { class: 'mm-muted' },
              `${h.fmtBytes(f.size)} → ${h.fmtBytes(blob.size)} · removed: ${r.removed.length ? [...new Set(r.removed)].join(', ') : 'nothing (already clean)'}` +
              (r.keptOrientation ? ' · kept orientation tag only' : '') + (left > 1 ? ' · ' + left + ' tags remain' : ''))),
            h.btn('Download', () => h.download(blob, name), 'primary'))));
        } catch (e) { console.error(e); list.append(h.note('😵 ' + f.name + ': ' + e.message, 'err')); }
      }
      allBtn.hidden = results.length < 2;
      if (results.length) h.toast(`Cleaned ${results.length} file${results.length > 1 ? 's' : ''} ✨`);
    }
  });

  /* ================= Text redactor ================= */
  const luhn = d => { let s = 0, alt = false; for (let i = d.length - 1; i >= 0; i--) { let n = +d[i]; if (alt) { n *= 2; if (n > 9) n -= 9; } s += n; alt = !alt; } return s % 10 === 0; };
  const RX = {
    url: { label: 'Web addresses', tag: 'URL', rx: /\b(?:https?:\/\/|www\.)[^\s<>"')\]]+[^\s<>"')\].,;:!?]/gi },
    email: { label: 'Email addresses', tag: 'EMAIL', rx: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi },
    ip: { label: 'IP addresses', tag: 'IP', rx: /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b|\b(?:[0-9a-f]{1,4}:){7}[0-9a-f]{1,4}\b|\b(?:[0-9a-f]{1,4}:){1,6}:(?:[0-9a-f]{1,4}:?){0,6}[0-9a-f]{1,4}\b/gi },
    card: { label: 'Card numbers (checked with Luhn)', tag: 'CARD', rx: /\b(?:\d[ -]?){12,18}\d\b/g, ok: m => { const d = m.replace(/\D/g, ''); return d.length >= 13 && d.length <= 19 && luhn(d); } },
    ssn: { label: 'US Social Security numbers', tag: 'SSN', rx: /\b(?!000|666|9\d\d)\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b/g },
    phone: { label: 'Phone numbers', tag: 'PHONE', rx: /(?<![\w.])(?:\+\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?|\d{2,4}[\s.-])\d{3,4}[\s.-]?\d{3,4}(?![\w])|(?<![\w.+])\+\d{8,14}\b/g, ok: m => { const n = m.replace(/\D/g, '').length; return n >= 7 && n <= 15; } },
  };
  function findMatches(text, kinds, words, caseSens) {
    const ranges = [];
    const overlaps = (s, e) => ranges.some(r => s < r.e && e > r.s);
    for (const k of kinds) {
      const R = RX[k]; R.rx.lastIndex = 0; let m;
      while ((m = R.rx.exec(text))) { const s = m.index, e = s + m[0].length; if ((!R.ok || R.ok(m[0])) && !overlaps(s, e)) ranges.push({ s, e, k, tag: R.tag }); if (m[0].length === 0) R.rx.lastIndex++; }
    }
    const ws = words.map(w => w.trim()).filter(Boolean).sort((a, b) => b.length - a.length);
    if (ws.length) {
      const rx = new RegExp('(?<![\\p{L}\\p{N}])(?:' + ws.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![\\p{L}\\p{N}])', 'gu' + (caseSens ? '' : 'i'));
      let m; while ((m = rx.exec(text))) { const s = m.index, e = s + m[0].length; if (!overlaps(s, e)) ranges.push({ s, e, k: 'custom', tag: 'REDACTED' }); }
    }
    return ranges.sort((a, b) => a.s - b.s);
  }
  S.findMatches = findMatches;
  MM.tool('text-redactor', (root, h) => {
    const input = h.textarea({ rows: 10, placeholder: 'Paste text here…', value: 'Hi, I’m Jordan Lee. Email me at jordan.lee@example.com or call (555) 123-4567.\nCard on file: 4111 1111 1111 1111. Server: 192.168.0.12, docs at https://example.com/help' });
    const checks = Object.entries(RX).map(([k, r]) => { const c = h.check(r.label, true); c.k = k; return c; });
    const words = h.textarea({ rows: 3, placeholder: 'Names or words to hide, one per line or comma-separated', value: 'Jordan Lee' });
    const caseS = h.check('Match case', false);
    const style = h.select([['block', '█████ black bars'], ['label', '[EMAIL] labels'], ['redacted', '[REDACTED]'], ['stars', '***** stars'], ['last4', 'Keep last 4 characters']], 'block');
    const out = h.el('div', { class: 'mm-out', style: 'white-space:pre-wrap;min-height:120px' });
    const preview = h.el('div', { class: 'mm-out', style: 'white-space:pre-wrap;min-height:80px' });
    const stats = h.stats();
    let result = '';
    const mask = (str, r) => {
      switch (style.value) {
        case 'block': return str.replace(/\S/g, '█');
        case 'label': return '[' + r.tag + ']';
        case 'redacted': return '[REDACTED]';
        case 'stars': return str.replace(/[^\s]/g, '*');
        case 'last4': { const keep = 4; let seen = 0; return [...str].reverse().map(ch => /[\p{L}\p{N}]/u.test(ch) && seen++ < keep ? ch : /\s|[-.@]/.test(ch) ? ch : '•').reverse().join(''); }
      }
    };
    const run = () => {
      const text = input.value;
      const kinds = checks.filter(c => c.input.checked).map(c => c.k);
      const rs = findMatches(text, kinds, words.value.split(/[\n,]/), caseS.input.checked);
      let o = '', last = 0; preview.innerHTML = '';
      for (const r of rs) {
        o += text.slice(last, r.s) + mask(text.slice(r.s, r.e), r);
        preview.append(text.slice(last, r.s), h.el('mark', { title: r.tag, style: 'background:var(--gold);color:var(--plum);border-radius:4px;padding:0 2px' }, text.slice(r.s, r.e)));
        last = r.e;
      }
      o += text.slice(last); preview.append(text.slice(last));
      result = o; out.textContent = o;
      const counts = {}; rs.forEach(r => (counts[r.tag] = (counts[r.tag] || 0) + 1));
      stats.set([['Items hidden', rs.length], ...Object.entries(counts).map(([k, v]) => [k.toLowerCase(), v])]);
    };
    const go = h.debounce(run, 120);
    [input, words].forEach(x => x.addEventListener('input', go));
    [...checks, caseS].forEach(c => c.input.addEventListener('change', run)); style.onchange = run;
    root.append(
      h.grid(h.card(h.field('Your text', input), h.el('div', { style: 'height:10px' }), h.field('Also hide these words / names', words), caseS),
        h.card(h.el('h3', { class: 'mm-h3' }, 'What to find'), h.el('div', { style: 'display:flex;flex-direction:column;gap:6px' }, checks), h.el('div', { style: 'height:10px' }), h.field('Replace with', style))),
      stats,
      h.card(h.el('h3', { class: 'mm-h3' }, 'Redacted text'), out, h.el('div', { style: 'height:10px' }),
        h.row(h.copyBtn(() => result, 'Copy redacted text'), h.btn('Download .txt', () => h.download(result, 'redacted.txt', 'text/plain'), 'primary'))),
      h.card(h.el('h3', { class: 'mm-h3' }, 'What was found (highlighted)'), preview),
      h.note('🛡️ Pattern matching is a helper, not a guarantee. Read the result once more before sharing anything sensitive.', 'warn'));
    run();
  });

  /* ================= JWT inspector ================= */
  const CLAIMS = { iss: 'Issuer', sub: 'Subject', aud: 'Audience', exp: 'Expires', nbf: 'Not valid before', iat: 'Issued at', jti: 'Token ID', auth_time: 'Signed in at', scope: 'Scopes', azp: 'Authorized party', email: 'Email', name: 'Name', nonce: 'Nonce', sid: 'Session ID', roles: 'Roles' };
  const rel = sec => { const d = sec - Date.now() / 1000, a = Math.abs(d); const u = a < 60 ? [a, 'second'] : a < 3600 ? [a / 60, 'minute'] : a < 86400 ? [a / 3600, 'hour'] : [a / 86400, 'day']; const n = Math.round(u[0]); const s = n + ' ' + u[1] + (n === 1 ? '' : 's'); return d >= 0 ? 'in ' + s : s + ' ago'; };
  async function verifyJwt(parts, alg, keyText) {
    const data = te.encode(parts[0] + '.' + parts[1]); const sig = unb64(parts[2]);
    const hashOf = a => 'SHA-' + a.slice(2);
    if (/^HS(256|384|512)$/.test(alg)) {
      const k = await subtle.importKey('raw', te.encode(keyText), { name: 'HMAC', hash: hashOf(alg) }, false, ['verify']);
      return subtle.verify('HMAC', k, sig, data);
    }
    let jwk = null, spki = null; const t = keyText.trim();
    if (t.startsWith('{')) jwk = JSON.parse(t); else { const m = t.match(/-----BEGIN PUBLIC KEY-----([\s\S]+?)-----END PUBLIC KEY-----/); if (!m) throw new Error('Paste a public key as PEM (BEGIN PUBLIC KEY) or JWK'); spki = unb64(m[1]); }
    let algo, vp;
    if (/^RS/.test(alg)) { algo = { name: 'RSASSA-PKCS1-v1_5', hash: hashOf(alg) }; vp = algo.name; }
    else if (/^PS/.test(alg)) { algo = { name: 'RSA-PSS', hash: hashOf(alg) }; vp = { name: 'RSA-PSS', saltLength: +alg.slice(2) / 8 }; }
    else if (/^ES/.test(alg)) { const c = { ES256: 'P-256', ES384: 'P-384', ES512: 'P-521' }[alg]; algo = { name: 'ECDSA', namedCurve: c }; vp = { name: 'ECDSA', hash: { ES256: 'SHA-256', ES384: 'SHA-384', ES512: 'SHA-512' }[alg] }; }
    else if (alg === 'EdDSA') { algo = { name: 'Ed25519' }; vp = 'Ed25519'; }
    else throw new Error('Unsupported algorithm ' + alg);
    if (jwk) { delete jwk.alg; delete jwk.key_ops; delete jwk.use; }
    const key = await subtle.importKey(jwk ? 'jwk' : 'spki', jwk || spki, algo, false, ['verify']);
    return subtle.verify(vp, key, sig, data);
  }
  MM.tool('jwt-inspect', (root, h) => {
    const sample = (() => { const enc = o => b64url(te.encode(JSON.stringify(o))); const now = Math.floor(Date.now() / 1000); return enc({ alg: 'HS256', typ: 'JWT' }) + '.' + enc({ sub: '1234567890', name: 'Sample Student', iat: now - 600, exp: now + 3000 }) + '.'; })();
    const input = h.textarea({ rows: 5, placeholder: 'Paste a JWT (xxxxx.yyyyy.zzzzz)…' });
    const status = h.el('div', { style: 'display:flex;flex-direction:column;gap:8px' });
    const head = h.out(), body = h.out(), claims = h.el('div');
    const key = h.textarea({ rows: 3, placeholder: 'HS256/384/512: the shared secret.  RS/PS/ES/EdDSA: a public key (PEM or JWK).' });
    const vres = h.el('div');
    let parts = null, header = null;
    const run = () => {
      status.innerHTML = ''; head.textContent = ''; body.textContent = ''; claims.innerHTML = ''; vres.innerHTML = ''; parts = null;
      const tok = input.value.trim().replace(/^Bearer\s+/i, ''); if (!tok) return;
      const p = tok.split('.');
      if (p.length === 5) { status.append(h.note('🔒 This is an encrypted token (JWE). Its contents can only be read with the private key; showing the header only.', 'warn')); }
      else if (p.length !== 3) { status.append(h.note('That doesn’t look like a JWT: it should have 3 parts separated by dots.', 'err')); return; }
      let pl;
      try { header = JSON.parse(td.decode(unb64(p[0]))); head.textContent = JSON.stringify(header, null, 2); } catch { status.append(h.note('The header isn’t valid Base64URL JSON.', 'err')); return; }
      if (p.length === 5) return;
      try { pl = JSON.parse(td.decode(unb64(p[1]))); body.textContent = JSON.stringify(pl, null, 2); } catch { status.append(h.note('The payload isn’t valid Base64URL JSON.', 'err')); return; }
      parts = p;
      const now = Date.now() / 1000;
      if (header.alg === 'none' || !p[2]) status.append(h.note(`⚠️ ${header.alg === 'none' ? 'alg is “none”: ' : ''}this token has no signature, so anyone could have written it.`, 'warn'));
      if (typeof pl.exp === 'number') status.append(pl.exp < now ? h.note(`⏰ Expired ${rel(pl.exp)} (${new Date(pl.exp * 1000).toLocaleString()}).`, 'err') : h.note(`✅ Not expired: expires ${rel(pl.exp)} (${new Date(pl.exp * 1000).toLocaleString()}).`, 'ok'));
      else status.append(h.note('ℹ️ No “exp” claim: this token never expires on its own.', 'warn'));
      if (typeof pl.nbf === 'number' && pl.nbf > now) status.append(h.note(`🕒 Not valid yet: becomes valid ${rel(pl.nbf)}.`, 'warn'));
      const rows = Object.entries(pl).map(([k, v]) => {
        let shown = typeof v === 'object' ? JSON.stringify(v) : String(v);
        if (['exp', 'nbf', 'iat', 'auth_time', 'updated_at'].includes(k) && typeof v === 'number') shown = `${v}  →  ${new Date(v * 1000).toLocaleString()} (${rel(v)})`;
        return [k, CLAIMS[k] || '', shown];
      });
      claims.append(h.table(['Claim', 'Meaning', 'Value'], rows));
      status.append(h.stats([['Algorithm', header.alg || '?'], ['Type', header.typ || '-'], ['Key ID', header.kid || '-'], ['Claims', rows.length], ['Size', tok.length + ' chars']]));
    };
    input.addEventListener('input', h.debounce(run, 150));
    const verifyBtn = h.btn('Check signature', () => h.busy(verifyBtn, async () => {
      vres.innerHTML = ''; if (!parts) return h.toast('Paste a token first', 'err');
      if (!parts[2]) return vres.append(h.note('There is no signature to check.', 'warn'));
      if (!key.value.trim()) return h.toast('Paste the secret or public key', 'err');
      const ok = await verifyJwt(parts, header.alg, key.value);
      vres.append(ok ? h.note('✅ Signature is valid for this key.', 'ok') : h.note('❌ Signature does NOT match this key.', 'err'));
    }), 'teal');
    root.append(h.card(h.field('Token', input), h.row(h.btn('Try a sample token', () => { input.value = sample; run(); }, 'small'), h.btn('Clear', () => { input.value = ''; run(); }, 'small'))),
      status,
      h.grid(h.card(h.el('h3', { class: 'mm-h3' }, 'Header'), head, h.row(h.copyBtn(() => head.textContent))), h.card(h.el('h3', { class: 'mm-h3' }, 'Payload'), body, h.row(h.copyBtn(() => body.textContent)))),
      h.card(h.el('h3', { class: 'mm-h3' }, 'Claims'), claims),
      h.card(h.el('h3', { class: 'mm-h3' }, 'Verify the signature (optional)'), key, h.el('div', { style: 'height:8px' }), verifyBtn, h.el('div', { style: 'height:8px' }), vres),
      h.note('🔐 Decoding happens on this page only. Still, treat real tokens like passwords: they can log someone in.'));
  });

  /* ================= File hash ================= */
  // compact MD5 for checksum comparisons (not for security)
  function md5(bytes) {
    const K = new Uint32Array(64), R = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
    for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296);
    const n = bytes.length, padLen = ((n + 8) >> 6) + 1 << 6; const buf = new Uint8Array(padLen); buf.set(bytes); buf[n] = 0x80;
    const dv = new DataView(buf.buffer); dv.setUint32(padLen - 8, (n * 8) >>> 0, true); dv.setUint32(padLen - 4, Math.floor(n / 0x20000000), true);
    let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476; const M = new Uint32Array(16);
    for (let off = 0; off < padLen; off += 64) {
      for (let i = 0; i < 16; i++) M[i] = dv.getUint32(off + i * 4, true);
      let A = a0, B = b0, C = c0, D = d0;
      for (let i = 0; i < 64; i++) {
        let F, g;
        if (i < 16) { F = (B & C) | (~B & D); g = i; } else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) & 15; } else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) & 15; } else { F = C ^ (B | ~D); g = (7 * i) & 15; }
        F = (F + A + K[i] + M[g]) >>> 0; A = D; D = C; C = B; B = (B + ((F << R[i]) | (F >>> (32 - R[i])))) >>> 0;
      }
      a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
    }
    const o = new Uint8Array(16), ov = new DataView(o.buffer); [a0, b0, c0, d0].forEach((v, i) => ov.setUint32(i * 4, v, true)); return o;
  }
  S.md5 = md5;
  MM.tool('file-hash', (root, h) => {
    const algos = [['SHA-256', true], ['SHA-512', true], ['SHA-384', false], ['SHA-1', true], ['MD5', false], ['CRC32', false]].map(([n, on]) => { const c = h.check(n, on); c.algo = n; return c; });
    const upper = h.check('UPPERCASE', false);
    const expect = h.input({ class: 'mm-input mm-mono', placeholder: 'Paste the checksum from the download page to compare (optional)' });
    const list = h.el('div', { style: 'display:flex;flex-direction:column;gap:12px' });
    let done = [];
    const compare = () => {
      const want = expect.value.trim().toLowerCase().replace(/^(sha\d+|md5)[:=\s]*/i, '').replace(/\s/g, '');
      list.querySelectorAll('[data-hash]').forEach(n => { n.style.background = want && n.dataset.hash === want ? 'color-mix(in srgb, var(--teal) 35%, var(--field))' : ''; });
      const verdict = list.querySelector('.mm-verdict'); if (verdict) verdict.remove();
      if (want && done.length) {
        const hit = done.find(d => Object.values(d.hashes).includes(want));
        list.prepend(h.el('div', { class: 'mm-verdict' }, hit ? h.note('✅ Match! ' + hit.name + ' has exactly this checksum.', 'ok') : h.note('❌ No match. The file may be different, damaged, or the checksum is for another algorithm.', 'err')));
      }
    };
    expect.addEventListener('input', compare);
    const run = async files => {
      list.innerHTML = ''; done = [];
      const chosen = algos.filter(a => a.input.checked).map(a => a.algo); if (!chosen.length) return h.toast('Pick at least one algorithm', 'err');
      for (const f of files) {
        const card = h.card(h.el('b', null, f.name), h.el('span', { class: 'mm-muted' }, '  ' + h.fmtBytes(f.size)));
        list.append(card);
        const prog = h.el('div', { class: 'mm-muted' }, 'Reading…'); card.append(prog);
        const buf = await f.arrayBuffer(); const bytes = new Uint8Array(buf); const hashes = {};
        for (const a of chosen) {
          prog.textContent = 'Hashing ' + a + '…'; await new Promise(r => setTimeout(r));
          let v;
          if (a === 'MD5') v = hex(md5(bytes)); else if (a === 'CRC32') v = ((crc32(bytes) ^ 0xFFFFFFFF) >>> 0).toString(16).padStart(8, '0');
          else v = hex(new Uint8Array(await subtle.digest(a, buf)));
          hashes[a] = v;
        }
        prog.remove();
        card.append(h.el('div', { style: 'height:8px' }), h.table(null, chosen.map(a => {
          const v = upper.input.checked ? hashes[a].toUpperCase() : hashes[a];
          return [a, h.el('code', { class: 'mm-mono', 'data-hash': hashes[a], style: 'word-break:break-all;user-select:all;padding:2px 4px;border-radius:6px' }, v), h.btn('Copy', () => h.copy(v), 'small')];
        })));
        done.push({ name: f.name, hashes });
      }
      if (done.length) {
        const a0 = chosen[0];
        list.append(h.row(h.btn(`Download ${a0} checksum file`, () => h.download(done.map(d => d.hashes[a0] + '  ' + d.name).join('\n') + '\n', (done.length === 1 ? done[0].name : 'checksums') + '.' + a0.toLowerCase().replace('-', ''), 'text/plain'), 'primary'),
          h.copyBtn(() => done.map(d => chosen.map(a => `${a} (${d.name}) = ${d.hashes[a]}`).join('\n')).join('\n\n'), 'Copy all')));
      }
      compare();
    };
    root.append(h.card(h.el('div', { class: 'mm-label' }, 'Algorithms'), h.row(...algos, upper), h.el('div', { style: 'height:10px' }), h.field('Expected checksum', expect)),
      h.drop({ multiple: true, label: 'Drop files to hash', onFiles: files => h.busy(null, () => run(files)) }), list,
      h.note('💡 SHA-256 is the usual choice for checking downloads. MD5 and SHA-1 are only good for spotting accidental damage, not tampering.'));
  });

  /* ================= Encryption (AES-256-GCM + PBKDF2) ================= */
  // File format v1: "MMEF" | ver(1)=1 | kdf(1)=1 PBKDF2-SHA256 | iterations u32 BE | salt[16] | iv[12] | ciphertext+tag
  // The 38-byte header is authenticated as AES-GCM additional data. Plaintext = nameLen u16 | name utf8 | content.
  const MAGIC = te.encode('MMEF'), HDR = 38;
  async function deriveKey(pw, salt, iter) {
    const base = await subtle.importKey('raw', te.encode(pw), 'PBKDF2', false, ['deriveKey']);
    return subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function encryptBytes(data, pw, name = '', iter = 600000) {
    const salt = randBytes(16), iv = randBytes(12);
    const head = new Uint8Array(HDR); const dv = new DataView(head.buffer);
    head.set(MAGIC); head[4] = 1; head[5] = 1; dv.setUint32(6, iter); head.set(salt, 10); head.set(iv, 26);
    const nm = te.encode(name).slice(0, 65535); const pre = new Uint8Array(2 + nm.length); new DataView(pre.buffer).setUint16(0, nm.length); pre.set(nm, 2);
    const key = await deriveKey(pw, salt, iter);
    const ct = new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv, additionalData: head }, key, concat(pre, data)));
    return concat(head, ct);
  }
  function readHeader(b) {
    if (b.length < HDR + 16 || String.fromCharCode(...b.subarray(0, 4)) !== 'MMEF') throw new Error('This isn’t a file made by Encrypt File / Encrypt Text.');
    if (b[4] !== 1) throw new Error('This file uses format version ' + b[4] + ', which this page doesn’t know yet.');
    if (b[5] !== 1) throw new Error('Unknown key-derivation method.');
    const iter = new DataView(b.buffer, b.byteOffset).getUint32(6);
    return { version: b[4], iter, salt: b.slice(10, 26), iv: b.slice(26, 38) };
  }
  async function decryptBytes(b, pw) {
    const hd = readHeader(b);
    const key = await deriveKey(pw, hd.salt, hd.iter);
    let pt;
    try { pt = new Uint8Array(await subtle.decrypt({ name: 'AES-GCM', iv: hd.iv, additionalData: b.subarray(0, HDR) }, key, b.subarray(HDR))); }
    catch { throw new Error('Wrong password, or the file was changed or damaged.'); }
    const nl = new DataView(pt.buffer).getUint16(0);
    return { name: td.decode(pt.subarray(2, 2 + nl)), data: pt.subarray(2 + nl), iter: hd.iter };
  }
  S.encryptBytes = encryptBytes; S.decryptBytes = decryptBytes;
  function pwField(h, { confirm, label = 'Password' } = {}) {
    const p = h.input({ type: 'password', autocomplete: 'new-password', placeholder: 'Choose a strong password' });
    const p2 = confirm ? h.input({ type: 'password', autocomplete: 'new-password', placeholder: 'Type it again' }) : null;
    const show = h.check('Show', false); show.input.onchange = () => { const t = show.input.checked ? 'text' : 'password'; p.type = t; if (p2) p2.type = t; };
    const m = confirm ? meter(h) : null;
    const upd = () => { if (!m) return; const v = p.value; let pool = 0; if (/[a-z]/.test(v)) pool += 26; if (/[A-Z]/.test(v)) pool += 26; if (/\d/.test(v)) pool += 10; if (/[^a-zA-Z0-9]/.test(v)) pool += 33; m.set(v.length * Math.log2(Math.max(pool, 1)), 'estimate'); };
    p.addEventListener('input', upd);
    const gen = confirm ? h.btn('🎲 Suggest one', () => { const set = SETS.upper + SETS.lower + SETS.digits + '!@#$%&*-_=+'; const v = Array.from({ length: 20 }, () => pick(set)).join(''); p.value = v; p2.value = v; show.input.checked = true; show.input.onchange(); upd(); h.copy(v); h.toast('Password copied. Save it somewhere safe!'); }, 'small') : null;
    const box = h.el('div', { style: 'display:flex;flex-direction:column;gap:8px' }, h.field(label, p), p2 ? h.field('Confirm password', p2) : null, h.row(show, gen), m);
    box.get = () => {
      if (!p.value) throw new Error('Type a password first.');
      if (p2 && p.value !== p2.value) throw new Error('The two passwords don’t match.');
      return p.value;
    };
    if (m) m.set(0);
    return box;
  }
  const iterSel = h => h.select([['600000', '600,000 rounds (recommended)'], ['1000000', '1,000,000 rounds (slower, stronger)'], ['2000000', '2,000,000 rounds (slowest)']], '600000');

  MM.tool('encrypt-file', (root, h) => {
    let files = [];
    const info = h.el('div', { class: 'mm-muted' }, 'No files chosen yet.');
    const pw = pwField(h, { confirm: true }); const iter = iterSel(h);
    const btn = h.btn('🔒 Encrypt', () => h.busy(btn, async () => {
      if (!files.length) throw new Error('Choose a file first.');
      const pass = pw.get(); const out = [];
      for (const f of files) out.push({ name: f.name + '.enc', data: new Blob([await encryptBytes(await h.readBytes(f), pass, f.name, +iter.value)], { type: 'application/octet-stream' }) });
      await h.saveAll(out, 'encrypted-files.zip');
      h.toast('Encrypted ' + out.length + ' file' + (out.length > 1 ? 's' : '') + ' 🔒');
    }), 'primary');
    root.append(h.drop({ multiple: true, label: 'Drop files to lock', onFiles: f => { files = f; info.textContent = f.map(x => `${x.name} (${h.fmtBytes(x.size)})`).join(', '); } }), info,
      h.card(pw, h.el('div', { style: 'height:8px' }), h.field('Key stretching', iter, 'More rounds make password guessing slower for attackers (and a little slower for you).'), h.el('div', { style: 'height:12px' }), btn),
      h.note('🔐 AES-256-GCM with a key made from your password by PBKDF2-SHA-256. The original file name is hidden inside. If you forget the password, nobody can open the file, not even us.', 'warn'),
      h.el('p', { class: 'mm-muted' }, 'Open .enc files later with ', h.el('a', { href: '#/t/decrypt-file' }, 'Decrypt File'), '.'));
  });

  MM.tool('decrypt-file', (root, h) => {
    let file = null; let bytes = null;
    const info = h.el('div');
    const pw = pwField(h);
    const btn = h.btn('🔓 Decrypt', () => h.busy(btn, async () => {
      if (!bytes) throw new Error('Choose a .enc file first.');
      const r = await decryptBytes(bytes, pw.get());
      const name = r.name || h.baseName(file.name);
      h.download(new Blob([r.data]), name);
      info.innerHTML = ''; info.append(h.note(`✅ Unlocked “${name}” (${h.fmtBytes(r.data.length)}).`, 'ok'));
    }), 'primary');
    root.append(h.drop({ accept: '.enc,application/octet-stream', label: 'Drop a .enc file', onFiles: async ([f]) => {
      file = f; bytes = await h.readBytes(f); info.innerHTML = '';
      try { const hd = readHeader(bytes); info.append(h.note(`📦 ${f.name}: format v${hd.version}, AES-256-GCM, PBKDF2-SHA-256 with ${hd.iter.toLocaleString()} rounds, ${h.fmtBytes(f.size)}.`, 'ok')); }
      catch (e) { info.append(h.note(e.message, 'err')); bytes = null; }
    } }), info, h.card(pw, h.el('div', { style: 'height:12px' }), btn),
      h.note('Works with files from Encrypt File on this site. The original file name comes back automatically.'));
  });

  MM.tool('encrypt-text', (root, h) => {
    const input = h.textarea({ rows: 7, placeholder: 'Type your secret message…' });
    const pw = pwField(h, { confirm: true }); const iter = iterSel(h);
    const out = h.out({ style: 'min-height:80px;user-select:all' });
    const btn = h.btn('🔒 Encrypt message', () => h.busy(btn, async () => {
      if (!input.value) throw new Error('Type a message first.');
      out.textContent = b64(await encryptBytes(te.encode(input.value), pw.get(), '', +iter.value));
    }), 'primary');
    root.append(h.grid(h.card(h.field('Message', input)), h.card(pw, h.el('div', { style: 'height:8px' }), h.field('Key stretching', iter))),
      h.row(btn), h.card(h.el('h3', { class: 'mm-h3' }, 'Encrypted text (safe to paste anywhere)'), out, h.el('div', { style: 'height:8px' }),
        h.row(h.copyBtn(() => out.textContent), h.btn('Download .txt', () => out.textContent && h.download(out.textContent, 'secret-message.txt', 'text/plain')))),
      h.note('🔑 Share the password a different way than the message (in person, or another app).', 'warn'),
      h.el('p', { class: 'mm-muted' }, 'The receiver opens it with ', h.el('a', { href: '#/t/decrypt-text' }, 'Decrypt Text'), ' using the same password.'));
  });

  MM.tool('decrypt-text', (root, h) => {
    const input = h.textarea({ rows: 6, placeholder: 'Paste the encrypted Base64 text…' });
    const pw = pwField(h);
    const out = h.out({ style: 'min-height:80px' });
    const btn = h.btn('🔓 Decrypt message', () => h.busy(btn, async () => {
      const t = input.value.trim(); if (!t) throw new Error('Paste the encrypted text first.');
      let b; try { b = unb64(t); } catch { throw new Error('That isn’t valid Base64 text.'); }
      const r = await decryptBytes(b, pw.get());
      out.textContent = td.decode(r.data); h.toast('Unlocked 🔓');
    }), 'primary');
    root.append(h.grid(h.card(h.field('Encrypted text', input)), h.card(pw, h.el('div', { style: 'height:12px' }), btn)),
      h.card(h.el('h3', { class: 'mm-h3' }, 'Message'), out, h.el('div', { style: 'height:8px' }), h.row(h.copyBtn(() => out.textContent))));
  });

  /* ================= TOTP ================= */
  const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const b32decode = s => {
    s = s.toUpperCase().replace(/[\s=-]/g, ''); let bits = 0, val = 0; const out = [];
    for (const ch of s) { const i = B32.indexOf(ch); if (i < 0) throw new Error('The secret has a character that isn’t Base32: “' + ch + '”'); val = (val << 5) | i; bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } }
    return new Uint8Array(out);
  };
  const b32encode = b => { let bits = 0, val = 0, s = ''; for (const x of b) { val = (val << 8) | x; bits += 8; while (bits >= 5) { s += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } } if (bits) s += B32[(val << (5 - bits)) & 31]; return s; };
  async function totp(secretBytes, { algo = 'SHA-1', digits = 6, period = 30, time = Date.now() / 1000 } = {}) {
    const ctr = Math.floor(time / period); const msg = new Uint8Array(8); const dv = new DataView(msg.buffer);
    dv.setUint32(0, Math.floor(ctr / 0x100000000)); dv.setUint32(4, ctr >>> 0);
    const k = await subtle.importKey('raw', secretBytes, { name: 'HMAC', hash: algo }, false, ['sign']);
    const mac = new Uint8Array(await subtle.sign('HMAC', k, msg));
    const o = mac[mac.length - 1] & 15;
    const code = ((mac[o] & 0x7f) << 24 | mac[o + 1] << 16 | mac[o + 2] << 8 | mac[o + 3]) % 10 ** digits;
    return String(code).padStart(digits, '0');
  }
  S.totp = totp; S.b32decode = b32decode; S.b32encode = b32encode;
  MM.tool('totp-generator', (root, h) => {
    const secret = h.input({ class: 'mm-input mm-mono', placeholder: 'Base32 secret (JBSWY3DPEHPK3PXP) or an otpauth:// link' });
    const algo = h.select([['SHA-1', 'SHA-1 (most apps)'], ['SHA-256', 'SHA-256'], ['SHA-512', 'SHA-512']], 'SHA-1');
    const digits = h.select([['6', '6 digits'], ['8', '8 digits']], '6');
    const period = h.num({ value: 30, min: 10, max: 300, step: 1 });
    const issuer = h.input({ placeholder: 'e.g. Class Website' }), account = h.input({ placeholder: 'e.g. student@school.org' });
    const codeEl = h.el('div', { class: 'mm-big mm-mono', style: 'font-size:56px;letter-spacing:6px;cursor:pointer', title: 'Click to copy' }, '------');
    const nextEl = h.el('div', { class: 'mm-muted', style: 'text-align:center' });
    const bar = h.el('div', { style: 'height:100%;background:var(--teal);transition:width 1s linear' });
    const err = h.el('div');
    const qrBox = h.el('div', { style: 'display:flex;flex-direction:column;align-items:center;gap:8px' });
    let key = null, timer = null, cur = '';
    codeEl.onclick = () => cur && h.copy(cur);
    const parse = () => {
      err.innerHTML = ''; key = null;
      let v = secret.value.trim(); if (!v) return;
      try {
        if (/^otpauth:\/\//i.test(v)) {
          const u = new URL(v);
          if (u.host.toLowerCase() === 'hotp') throw new Error('This is a counter-based (HOTP) link; this tool makes time-based (TOTP) codes.');
          const q = u.searchParams; const label = decodeURIComponent(u.pathname.replace(/^\//, ''));
          if (q.get('algorithm')) algo.value = 'SHA-' + q.get('algorithm').toUpperCase().replace(/^SHA-?/, '');
          if (q.get('digits')) digits.value = q.get('digits'); if (q.get('period')) period.value = q.get('period');
          const [iss, acc] = label.includes(':') ? label.split(':') : [q.get('issuer') || '', label];
          issuer.value = q.get('issuer') || iss; account.value = (acc || '').trim();
          v = q.get('secret') || ''; secret.value = v;
        }
        key = b32decode(v); if (key.length < 10) err.append(h.note('This secret is shorter than usual (less than 80 bits). Double-check you copied all of it.', 'warn'));
        if (!key.length) throw new Error('The secret is empty.');
      } catch (e) { key = null; err.append(h.note(e.message, 'err')); }
      drawQr();
    };
    const tick = async () => {
      if (!key) { codeEl.textContent = '------'; nextEl.textContent = 'Enter a secret to see live codes.'; bar.style.width = '0'; return; }
      const p = +period.value || 30, now = Date.now() / 1000, left = p - (now % p);
      const opts = { algo: algo.value, digits: +digits.value, period: p };
      cur = await totp(key, { ...opts, time: now }); const nx = await totp(key, { ...opts, time: now + p });
      const sp = s => s.length === 6 ? s.slice(0, 3) + ' ' + s.slice(3) : s.slice(0, 4) + ' ' + s.slice(4);
      codeEl.textContent = sp(cur); codeEl.style.color = left < 6 ? 'var(--coral)' : '';
      nextEl.textContent = `Changes in ${Math.ceil(left)} s · next code ${sp(nx)}`; bar.style.width = (left / p * 100) + '%';
    };
    const uri = () => {
      if (!key) return '';
      const label = encodeURIComponent((issuer.value ? issuer.value + ':' : '') + (account.value || 'account'));
      const q = new URLSearchParams({ secret: b32encode(key) }); if (issuer.value) q.set('issuer', issuer.value);
      if (algo.value !== 'SHA-1') q.set('algorithm', algo.value.replace('-', '')); if (digits.value !== '6') q.set('digits', digits.value); if (+period.value !== 30) q.set('period', period.value);
      return `otpauth://totp/${label}?${q.toString().replace(/\+/g, '%20')}`;
    };
    let qrCanvas = null;
    const drawQr = async () => {
      qrBox.innerHTML = ''; const u = uri(); if (!u) return;
      const qrcode = await h.vendor('qrcode'); const q = qrcode(0, 'M'); q.addData(u); q.make();
      const n = q.getModuleCount(), sc = 6, pad = 4; const { c, ctx } = h.canvas((n + pad * 2) * sc, (n + pad * 2) * sc);
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.fillStyle = '#000';
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) ctx.fillRect((x + pad) * sc, (y + pad) * sc, sc, sc);
      c.style.cssText = 'width:220px;image-rendering:pixelated;border:3px solid var(--line);border-radius:10px'; qrCanvas = c;
      qrBox.append(c, h.el('code', { class: 'mm-mono', style: 'font-size:12px;word-break:break-all;max-width:420px;text-align:center' }, u),
        h.row(h.copyBtn(uri, 'Copy link'), h.btn('Download QR', async () => h.download(await h.toBlob(qrCanvas), 'totp-setup-qr.png'), 'small')));
    };
    secret.addEventListener('input', h.debounce(() => { parse(); tick(); }, 200));
    [algo, digits, period].forEach(x => x.addEventListener('change', () => { tick(); drawQr(); }));
    [issuer, account].forEach(x => x.addEventListener('input', h.debounce(drawQr, 250)));
    const newBtn = h.btn('🎲 New random secret', () => { secret.value = b32encode(randBytes(20)); parse(); tick(); }, 'teal');
    const scan = h.drop({ accept: 'image/*', label: 'Or drop a QR code screenshot', onFiles: async ([f]) => {
      try {
        const jsQR = await h.vendor('jsqr'); const img = await h.loadImage(f); const { c, ctx } = h.canvas(img.naturalWidth, img.naturalHeight); ctx.drawImage(img, 0, 0);
        const d = ctx.getImageData(0, 0, c.width, c.height); const r = jsQR(d.data, d.width, d.height);
        if (!r) throw new Error('No QR code found in that picture.');
        if (!/^otpauth:/i.test(r.data)) throw new Error('That QR code isn’t a 2FA setup code.');
        secret.value = r.data; parse(); tick(); h.toast('QR code imported ✨');
      } catch (e) { h.toast(e.message, 'err'); }
    } });
    scan.style.padding = '14px';
    root.append(
      h.grid(h.card(h.field('Secret key or otpauth:// link', secret), h.el('div', { style: 'height:8px' }), h.row(h.field('Algorithm', algo), h.field('Digits', digits), h.field('Period (s)', period)),
        h.el('div', { style: 'height:8px' }), h.row(newBtn), h.el('div', { style: 'height:8px' }), err, scan),
        h.card(h.el('h3', { class: 'mm-h3' }, 'Current code'), codeEl, h.el('div', { style: 'height:10px;border:2px solid var(--line);border-radius:999px;overflow:hidden;margin:8px 0' }, bar), nextEl,
          h.el('div', { style: 'text-align:center;margin-top:8px' }, h.btn('Copy code', () => cur && h.copy(cur), 'primary')))),
      h.card(h.el('h3', { class: 'mm-h3' }, 'Setup QR code (for authenticator apps)'), h.row(h.field('Issuer / site name', issuer), h.field('Account', account)), h.el('div', { style: 'height:10px' }), qrBox),
      h.note('⚠️ A 2FA secret is as sensitive as a password. Anyone who has it can make your codes. Clear this page when you’re done.', 'warn'));
    timer = setInterval(tick, 1000); tick();
    return () => clearInterval(timer);
  });

  /* ================= Keys: DER, OpenSSH, PEM ================= */
  const pem = (label, der) => `-----BEGIN ${label}-----\n${b64(der).match(/.{1,64}/g).join('\n')}\n-----END ${label}-----\n`;
  function derRead(b, p) { // returns {tag, start(content), end}
    const tag = b[p]; let len = b[p + 1], q = p + 2;
    if (len & 0x80) { const n = len & 0x7f; len = 0; for (let i = 0; i < n; i++) len = len * 256 + b[q + i]; q += n; }
    return { tag, start: q, end: q + len };
  }
  const derChildren = (b, node) => { const out = []; let p = node.start; while (p < node.end) { const c = derRead(b, p); out.push(c); p = c.end; } return out; };
  const spkiToPkcs1 = spki => { const top = derRead(spki, 0); const [, bits] = derChildren(spki, top); return spki.slice(bits.start + 1, bits.end); };
  const pkcs8ToPkcs1 = p8 => { const top = derRead(p8, 0); const kids = derChildren(p8, top); return p8.slice(kids[2].start, kids[2].end); };
  const u32be = n => { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n); return b; };
  const sshString = s => { const b = typeof s === 'string' ? te.encode(s) : s; return concat(u32be(b.length), b); };
  const mpint = b => { let i = 0; while (i < b.length - 1 && b[i] === 0) i++; b = b.subarray(i); if (b[0] & 0x80) b = concat(new Uint8Array([0]), b); return sshString(b); };
  const wrap70 = s => s.match(/.{1,70}/g).join('\n');
  async function sshParts(kp, type) {
    const jwk = await subtle.exportKey('jwk', kp.privateKey);
    let pub, priv, name;
    if (type === 'ed25519') {
      name = 'ssh-ed25519';
      const rawPub = new Uint8Array(await subtle.exportKey('raw', kp.publicKey));
      const seed = unb64(jwk.d);
      pub = concat(sshString(name), sshString(rawPub));
      priv = concat(sshString(name), sshString(rawPub), sshString(concat(seed, rawPub)));
    } else if (type === 'rsa') {
      name = 'ssh-rsa';
      const [n, e, d, p, q, qi] = ['n', 'e', 'd', 'p', 'q', 'qi'].map(k => unb64(jwk[k]));
      pub = concat(sshString(name), mpint(e), mpint(n));
      priv = concat(sshString(name), mpint(n), mpint(e), mpint(d), mpint(qi), mpint(p), mpint(q));
    } else {
      const bits = type.slice(5); const curve = 'nistp' + bits; name = 'ecdsa-sha2-' + curve;
      const Q = new Uint8Array(await subtle.exportKey('raw', kp.publicKey));
      pub = concat(sshString(name), sshString(curve), sshString(Q));
      priv = concat(sshString(name), sshString(curve), sshString(Q), mpint(unb64(jwk.d)));
    }
    return { name, pub, priv };
  }
  // OpenSSH private key file. With a passphrase: aes256-ctr + bcrypt KDF (see tools/security-keys.js).
  async function opensshPrivate(parts, comment, passphrase, h) {
    const check = randBytes(4), bs = passphrase ? 16 : 8;
    let sec = concat(check, check, parts.priv, sshString(comment || ''));
    const pad = (bs - (sec.length % bs)) % bs; const padding = new Uint8Array(pad).map((_, i) => i + 1); sec = concat(sec, padding);
    let blob;
    if (passphrase) { await keyKit(h); blob = await S.keys.opensshEncrypt(parts.pub, sec, passphrase, SSH_ROUNDS); }
    else blob = concat(te.encode('openssh-key-v1\0'), sshString('none'), sshString('none'), sshString(''), u32be(1), sshString(parts.pub), sshString(sec));
    return `-----BEGIN OPENSSH PRIVATE KEY-----\n${wrap70(b64(blob))}\n-----END OPENSSH PRIVATE KEY-----\n`;
  }
  const SSH_ROUNDS = 64;
  const keyKit = async h => { if (!S.keys) await (h || MM.h).loadScript('tools/security-keys.js'); };
  /** PKCS#8 PEM, encrypted (PBES2) when a passphrase is given */
  const pkcs8Pem = async (p8, passphrase, h) => { if (!passphrase) return pem('PRIVATE KEY', p8); await keyKit(h); return pem('ENCRYPTED PRIVATE KEY', await S.keys.pkcs8Encrypt(p8, passphrase)); };
  /** passphrase + confirm fields; .get() returns the passphrase or throws if they don't match */
  function passFields(h) {
    const a = h.input({ type: 'password', placeholder: 'Leave empty for no passphrase', autocomplete: 'new-password' });
    const b = h.input({ type: 'password', placeholder: 'Type it again', autocomplete: 'new-password' });
    const show = h.check('Show', false); show.input.onchange = () => { a.type = b.type = show.input.checked ? 'text' : 'password'; };
    const wrap = h.el('div', null, h.row(h.field('Passphrase (optional)', a), h.field('Confirm passphrase', b)), show);
    wrap.get = () => { if (a.value !== b.value) { h.toast('The two passphrases don’t match', 'err'); b.focus(); return null; } return a.value; };
    return wrap;
  }
  const opensshPublic = (parts, comment) => parts.name + ' ' + b64(parts.pub) + (comment ? ' ' + comment : '');
  const fingerprint = async blob => 'SHA256:' + b64(new Uint8Array(await subtle.digest('SHA-256', blob))).replace(/=+$/, '');
  const ALGS = {
    ed25519: { label: 'Ed25519 (modern, small, recommended)', gen: () => subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']) },
    'ecdsa256': { label: 'ECDSA P-256', gen: () => subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']) },
    'ecdsa384': { label: 'ECDSA P-384', gen: () => subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-384' }, true, ['sign', 'verify']) },
    'ecdsa521': { label: 'ECDSA P-521', gen: () => subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-521' }, true, ['sign', 'verify']) },
    rsa2048: { label: 'RSA 2048-bit', gen: () => rsaGen(2048) }, rsa3072: { label: 'RSA 3072-bit', gen: () => rsaGen(3072) }, rsa4096: { label: 'RSA 4096-bit', gen: () => rsaGen(4096) },
  };
  const rsaGen = (bits, name = 'RSASSA-PKCS1-v1_5') => subtle.generateKey({ name, modulusLength: bits, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, name === 'RSA-OAEP' ? ['encrypt', 'decrypt'] : ['sign', 'verify']);
  const sshType = k => k === 'ed25519' ? 'ed25519' : k.startsWith('rsa') ? 'rsa' : 'ecdsa' + k.slice(5);
  let edOk = null;
  const ed25519Supported = async () => { if (edOk == null) { try { await subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']); edOk = true; } catch { edOk = false; } } return edOk; };
  S.sshParts = sshParts; S.opensshPrivate = opensshPrivate; S.opensshPublic = opensshPublic;

  function keyBox(h, title, text, filename) {
    return h.card(h.el('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap' }, h.el('h3', { class: 'mm-h3', style: 'margin:0' }, title),
      h.row(h.copyBtn(text), h.btn('Download ' + filename, () => h.download(text, filename, 'text/plain'), 'small'))), h.el('div', { style: 'height:8px' }), h.out({ text, style: 'font-size:12px;max-height:260px' }));
  }

  MM.tool('key-pair-generator', async (root, h) => {
    const ed = await ed25519Supported();
    const alg = h.select(Object.entries(ALGS).filter(([k]) => ed || k !== 'ed25519').map(([k, v]) => [k, v.label]), ed ? 'ed25519' : 'ecdsa256');
    const comment = h.input({ placeholder: 'Comment / label (e.g. your email)' });
    const pass = passFields(h);
    const out = h.el('div', { style: 'display:flex;flex-direction:column;gap:14px' });
    const btn = h.btn('🔑 Generate key pair', () => h.busy(btn, async () => {
      out.innerHTML = '';
      const pw = pass.get(); if (pw == null) return;
      const kp = await ALGS[alg.value].gen();
      const spki = new Uint8Array(await subtle.exportKey('spki', kp.publicKey)), p8 = new Uint8Array(await subtle.exportKey('pkcs8', kp.privateKey));
      const jpub = await subtle.exportKey('jwk', kp.publicKey), jpriv = await subtle.exportKey('jwk', kp.privateKey);
      const kid = b64url(new Uint8Array(await subtle.digest('SHA-256', spki))).slice(0, 16);
      const jalg = alg.value === 'ed25519' ? 'EdDSA' : alg.value.startsWith('rsa') ? 'RS256' : { ecdsa256: 'ES256', ecdsa384: 'ES384', ecdsa521: 'ES512' }[alg.value];
      Object.assign(jpub, { kid, alg: jalg, use: 'sig' }); Object.assign(jpriv, { kid, alg: jalg, use: 'sig' }); delete jpub.key_ops; delete jpriv.key_ops;
      const parts = await sshParts(kp, sshType(alg.value)); const c = comment.value.trim();
      const base = 'key-' + alg.value;
      const files = [
        ['Public key (PEM, SPKI)', pem('PUBLIC KEY', spki), base + '.pub.pem'],
        [pw ? 'Private key (PEM, encrypted PKCS#8)' : 'Private key (PEM, PKCS#8)', await pkcs8Pem(p8, pw, h), base + '.pem'],
        ['OpenSSH public key', opensshPublic(parts, c) + '\n', base + '.ssh.pub'],
        [pw ? 'OpenSSH private key (passphrase-protected)' : 'OpenSSH private key', await opensshPrivate(parts, c, pw, h), base + '.ssh'],
        ['Public JWK', JSON.stringify(jpub, null, 2), base + '.pub.jwk.json'],
        [pw ? 'Private JWK (NOT encrypted: JWK has no passphrase option)' : 'Private JWK', JSON.stringify(jpriv, null, 2), base + '.jwk.json'],
      ];
      out.append(h.stats([['Algorithm', ALGS[alg.value].label.split(' (')[0]], ['Key ID', kid], ['SSH fingerprint', await fingerprint(parts.pub)]]),
        h.row(h.btn('⬇️ Download all (ZIP)', () => h.saveAll(files.map(f => ({ name: f[2], data: f[1] })), base + '.zip'), 'primary')),
        ...files.map(f => keyBox(h, f[0], f[1], f[2])));
    }), 'primary');
    root.append(h.card(h.row(h.field('Algorithm', alg), h.field('Comment', comment)), h.el('div', { style: 'height:10px' }), pass,
      h.el('p', { class: 'mm-muted', style: 'margin:4px 0 10px;font-size:13px' }, 'With a passphrase, the PEM and OpenSSH private keys are encrypted (AES-256). You must type the passphrase whenever you use them, and it can’t be recovered if forgotten.'), btn),
      !ed ? h.note('This browser can’t make Ed25519 keys yet, so it isn’t listed. Try a current Chrome, Edge, Firefox or Safari.', 'warn') : null,
      out, h.note('🔐 Keys are generated by your browser’s Web Crypto engine. Private keys never leave this page unless you download them. Keep them secret.', 'warn'));
  });

  MM.tool('ssh-key-generator', async (root, h) => {
    const ed = await ed25519Supported();
    const type = h.select([...(ed ? [['ed25519', 'Ed25519 (recommended)']] : []), ['rsa4096', 'RSA 4096-bit'], ['rsa3072', 'RSA 3072-bit'], ['ecdsa256', 'ECDSA P-256'], ['ecdsa384', 'ECDSA P-384']], ed ? 'ed25519' : 'rsa4096');
    const comment = h.input({ placeholder: 'you@example.com', value: '' });
    const fmt = h.select([['openssh', 'OpenSSH (BEGIN OPENSSH PRIVATE KEY)'], ['pkcs8', 'PKCS#8 PEM (BEGIN PRIVATE KEY)']], 'openssh');
    const pass = passFields(h);
    const out = h.el('div', { style: 'display:flex;flex-direction:column;gap:14px' });
    const btn = h.btn('🔑 Generate SSH key', () => h.busy(btn, async () => {
      out.innerHTML = '';
      const pw = pass.get(); if (pw == null) return;
      const kp = await ALGS[type.value].gen(); const parts = await sshParts(kp, sshType(type.value)); const c = comment.value.trim();
      const fname = type.value === 'ed25519' ? 'id_ed25519' : type.value.startsWith('rsa') ? 'id_rsa' : 'id_ecdsa';
      const pubTxt = opensshPublic(parts, c) + '\n';
      const privTxt = fmt.value === 'openssh' ? await opensshPrivate(parts, c, pw, h) : await pkcs8Pem(new Uint8Array(await subtle.exportKey('pkcs8', kp.privateKey)), pw, h);
      const fp = await fingerprint(parts.pub);
      out.append(h.stats([['Type', parts.name], ['Fingerprint', fp], ['Passphrase', pw ? 'Yes (AES-256)' : 'None']]),
        h.row(h.btn('⬇️ Download both (ZIP)', () => h.saveAll([{ name: fname, data: privTxt }, { name: fname + '.pub', data: pubTxt }], fname + '.zip'), 'primary'), h.copyBtn(pubTxt.trim(), 'Copy public key')),
        keyBox(h, 'Public key → paste into GitHub / server', pubTxt, fname + '.pub'), keyBox(h, pw ? 'Private key (passphrase-protected) → keep secret' : 'Private key → keep secret', privTxt, fname),
        h.card(h.el('h3', { class: 'mm-h3' }, 'How to use it'), h.el('ol', { style: 'margin:0;padding-left:20px;line-height:1.8' },
          h.el('li', null, 'Save both files into the ', h.el('code', null, '~/.ssh/'), ' folder.'),
          h.el('li', null, 'On Mac/Linux, lock the private key: ', h.el('code', null, `chmod 600 ~/.ssh/${fname}`)),
          h.el('li', null, 'GitHub: Settings → SSH and GPG keys → New SSH key, then paste the public key.'),
          h.el('li', null, 'Servers: add the public key line to ', h.el('code', null, '~/.ssh/authorized_keys'), '.'),
          pw ? h.el('li', null, 'SSH will ask for your passphrase when it uses the key (an ssh-agent can remember it for the session).') : null)));
    }), 'primary');
    root.append(h.card(h.row(h.field('Key type', type), h.field('Comment (usually your email)', comment), h.field('Private key format', fmt)), h.el('div', { style: 'height:10px' }), pass,
      h.el('p', { class: 'mm-muted', style: 'margin:4px 0 10px;font-size:13px' }, 'A passphrase encrypts the private key file (OpenSSH: AES-256 with bcrypt key stretching, like ssh-keygen; PEM: AES-256 with PBKDF2). If you forget it, the key can’t be unlocked.'), btn),
      out, h.note('ℹ️ Never share the private key file. Without a passphrase, anyone who gets the file can use the key.', 'warn'));
  });

  MM.tool('rsa-key-generator', (root, h) => {
    const bits = h.select([['2048', '2048-bit (fast, common)'], ['3072', '3072-bit (recommended)'], ['4096', '4096-bit (strongest, slow)']], '3072');
    const use = h.select([['RSASSA-PKCS1-v1_5', 'Signing (RS256)'], ['RSA-PSS', 'Signing (PS256)'], ['RSA-OAEP', 'Encryption (RSA-OAEP-256)']], 'RSASSA-PKCS1-v1_5');
    const fmt = h.select([['spki', 'SPKI / PKCS#8 (BEGIN PUBLIC KEY / PRIVATE KEY)'], ['pkcs1', 'PKCS#1 (BEGIN RSA PUBLIC KEY / RSA PRIVATE KEY)']], 'spki');
    const pass = passFields(h);
    const out = h.el('div', { style: 'display:flex;flex-direction:column;gap:14px' });
    const btn = h.btn('🔑 Generate RSA keys', () => h.busy(btn, async () => {
      out.innerHTML = ''; const pw = pass.get(); if (pw == null) return; const t0 = performance.now();
      const kp = await rsaGen(+bits.value, use.value);
      const spki = new Uint8Array(await subtle.exportKey('spki', kp.publicKey)), p8 = new Uint8Array(await subtle.exportKey('pkcs8', kp.privateKey));
      const pub = fmt.value === 'spki' ? pem('PUBLIC KEY', spki) : pem('RSA PUBLIC KEY', spkiToPkcs1(spki));
      // a passphrase always uses encrypted PKCS#8 (the old PKCS#1 "Proc-Type" encryption is weak and deprecated)
      const priv = pw ? await pkcs8Pem(p8, pw, h) : fmt.value === 'spki' ? pem('PRIVATE KEY', p8) : pem('RSA PRIVATE KEY', pkcs8ToPkcs1(p8));
      const jwk = await subtle.exportKey('jwk', kp.publicKey); delete jwk.key_ops;
      const fp = hex(new Uint8Array(await subtle.digest('SHA-256', spki))).match(/../g).join(':');
      out.append(h.stats([['Key size', bits.value + ' bits'], ['Public exponent', '65537'], ['Made in', ((performance.now() - t0) / 1000).toFixed(1) + ' s']]),
        h.field('SHA-256 fingerprint of the public key', h.out({ text: fp, style: 'font-size:12px' })),
        h.row(h.btn('⬇️ Download both (ZIP)', () => h.saveAll([{ name: 'rsa-public.pem', data: pub }, { name: 'rsa-private.pem', data: priv }, { name: 'rsa-public.jwk.json', data: JSON.stringify(jwk, null, 2) }], 'rsa-keys.zip'), 'primary')),
        pw && fmt.value === 'pkcs1' ? h.note('ℹ️ Passphrase-protected private keys are saved as encrypted PKCS#8 (BEGIN ENCRYPTED PRIVATE KEY), which OpenSSL, Python, Java and Node all read. The public key is still PKCS#1.') : null,
        keyBox(h, 'Public key', pub, 'rsa-public.pem'), keyBox(h, pw ? 'Private key (passphrase-protected, keep secret)' : 'Private key (keep secret)', priv, 'rsa-private.pem'), keyBox(h, 'Public key as JWK', JSON.stringify(jwk, null, 2), 'rsa-public.jwk.json'));
    }), 'primary');
    root.append(h.card(h.row(h.field('Key size', bits), h.field('Used for', use), h.field('PEM format', fmt)), h.el('div', { style: 'height:10px' }), pass, h.el('div', { style: 'height:10px' }), btn), out,
      h.note('🔐 Generated locally by Web Crypto. 4096-bit keys can take a few seconds.'));
  });
})();
