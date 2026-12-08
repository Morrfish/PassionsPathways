/* Mr. Morris' Magic Site: Design tools */
(function () {
  'use strict';
  const h = MM.h, el = h.el;

  /* ============ shared UI helpers ============ */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const round = (v, d = 2) => { const p = 10 ** d; return Math.round(v * p) / p; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rint = (a, b) => Math.floor(rnd(a, b + 1));

  /** Two-way bound controls. B = bind(state, update) */
  function bind(state, upd) {
    const syncs = [];
    const fire = () => upd && upd();
    const B = {
      sync() { syncs.forEach(f => f()); },
      range(key, label, min, max, step = 1, unit = '') {
        const r = h.range({ min, max, step, value: state[key] });
        const v = el('b', { class: 'mm-mono', style: 'font-weight:600' });
        const show = () => (v.textContent = state[key] + unit);
        r.oninput = () => { state[key] = +r.value; show(); fire(); };
        syncs.push(() => { r.value = state[key]; show(); });
        show();
        return el('label', { class: 'mm-field' }, el('span', { class: 'mm-label' }, label + ' ', v), r);
      },
      num(key, label, props = {}, hint) {
        const i = h.num(Object.assign({ value: state[key] }, props));
        i.oninput = () => { if (i.value !== '' && isFinite(+i.value)) { state[key] = +i.value; fire(); } };
        syncs.push(() => { if (document.activeElement !== i) i.value = state[key]; });
        return h.field(label, i, hint);
      },
      text(key, label, props = {}) {
        const i = h.input(Object.assign({ value: state[key] }, props));
        i.oninput = () => { state[key] = i.value; fire(); };
        syncs.push(() => { if (document.activeElement !== i) i.value = state[key]; });
        return h.field(label, i);
      },
      color(key, label) {
        const c = h.color(toHex6(state[key]));
        const t = h.input({ value: state[key], class: 'mm-input mm-mono', style: 'flex:1;min-width:0' });
        c.oninput = () => { state[key] = c.value; t.value = c.value; fire(); };
        t.oninput = () => { const p = Color.parse(t.value); if (p) { state[key] = t.value.trim(); c.value = Color.hex(p).slice(0, 7); fire(); } };
        syncs.push(() => { c.value = toHex6(state[key]); if (document.activeElement !== t) t.value = state[key]; });
        return el('label', { class: 'mm-field' }, el('span', { class: 'mm-label' }, label), el('div', { style: 'display:flex;gap:6px;align-items:center' }, c, t));
      },
      select(key, label, opts) {
        const s = h.select(opts, state[key]);
        s.onchange = () => { state[key] = isNaN(+s.value) || s.value === '' ? s.value : (typeof state[key] === 'number' ? +s.value : s.value); fire(); };
        syncs.push(() => { s.value = state[key]; });
        return h.field(label, s);
      },
      check(key, label) {
        const c = h.check(label, state[key]);
        c.input.onchange = () => { state[key] = c.input.checked; fire(); };
        syncs.push(() => { c.input.checked = !!state[key]; });
        return c;
      },
    };
    return B;
  }
  const toHex6 = s => { const p = Color.parse(s); return p ? Color.hex(Object.assign({}, p, { a: 1 })) : '#000000'; };

  /** code output card with copy (+ optional download) */
  function codeBox(title, opts = {}) {
    const pre = h.out({ class: 'mm-out mm-mono' });
    let txt = '';
    const btns = el('div', { class: 'mm-row', style: 'margin-left:auto' }, h.copyBtn(() => txt));
    if (opts.download) btns.append(h.btn('Download', () => h.download(txt, opts.download, opts.mime || 'text/plain')));
    const box = el('div', { class: 'mm-card' }, el('div', { class: 'mm-row', style: 'align-items:center;margin-bottom:8px' }, el('h3', { class: 'mm-h3', style: 'margin:0' }, title), btns), pre);
    box.set = t => { txt = t; pre.textContent = t; };
    return box;
  }
  /** tabbed code area: tabs = {CSS: fn, Tailwind: fn} */
  function codeTabs(title, file) {
    const pre = h.out({ class: 'mm-out mm-mono' });
    const tabs = el('div', { class: 'mm-row', style: 'gap:6px' });
    let data = {}, cur = null;
    const paint = () => { pre.textContent = data[cur] || ''; tabs.querySelectorAll('button').forEach(b => b.classList.toggle('primary', b.dataset.k === cur)); };
    const box = el('div', { class: 'mm-card' },
      el('div', { class: 'mm-row', style: 'align-items:center;margin-bottom:8px' }, el('h3', { class: 'mm-h3', style: 'margin:0' }, title), tabs,
        el('div', { style: 'margin-left:auto', class: 'mm-row' }, h.copyBtn(() => data[cur] || ''), file ? h.btn('Download', () => h.download(data[cur] || '', file(cur), 'text/plain')) : null)), pre);
    box.set = d => {
      data = d; if (!(cur in d)) cur = Object.keys(d)[0];
      tabs.innerHTML = '';
      Object.keys(d).forEach(k => { const b = h.btn(k, () => { cur = k; paint(); }, 'small'); b.dataset.k = k; tabs.append(b); });
      paint();
    };
    return box;
  }
  const tw = (prop, val) => `${prop}-[${String(val).replace(/_/g, '\\_').replace(/\s+/g, '_')}]`;
  const stage = (inner, opts = {}) => el('div', {
    class: 'dz-stage', style: `min-height:${opts.h || 260}px;display:grid;place-items:center;border:2.5px solid var(--line);border-radius:14px;padding:24px;overflow:hidden;position:relative;` + (opts.style || '')
  }, inner);
  const checker = 'repeating-conic-gradient(#d9d9d9 0 25%, #fff 0 50%) 0 0 / 20px 20px';
  function injectStyle(root, css) { const s = el('style', null, css); root.append(s); return s; }
  const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'design';
  async function canvasDownload(canvas, name, type = 'image/png', q) { const b = await h.toBlob(canvas, type, q); if (!b) throw new Error('Could not make the image'); h.download(b, name); }
  function svgToCanvas(svgText, w, hgt, bg) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(new Blob([svgText], { type: 'image/svg+xml' }));
      const img = new Image();
      img.onload = () => { const { c, ctx } = h.canvas(w, hgt); if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, hgt); } ctx.drawImage(img, 0, 0, w, hgt); URL.revokeObjectURL(url); res(c); };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('That SVG could not be drawn. Check that it is valid SVG.')); };
      img.src = url;
    });
  }

  /* ============ color library ============ */
  const Color = {};
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const delin = c => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
  let probe;
  Color.parse = function (s) {
    if (s == null) return null;
    if (typeof s === 'object') return s;
    s = String(s).trim().toLowerCase();
    if (!s) return null;
    let m;
    if ((m = s.match(/^#?([0-9a-f]{3,8})$/)) && [3, 4, 6, 8].includes(m[1].length)) {
      let x = m[1]; if (x.length <= 4) x = [...x].map(c => c + c).join('');
      return { r: parseInt(x.slice(0, 2), 16), g: parseInt(x.slice(2, 4), 16), b: parseInt(x.slice(4, 6), 16), a: x.length === 8 ? round(parseInt(x.slice(6, 8), 16) / 255, 3) : 1 };
    }
    const nums = str => str.split(/[\s,\/]+/).filter(Boolean);
    const pv = (v, scale) => v.endsWith('%') ? parseFloat(v) / 100 * scale : parseFloat(v);
    if ((m = s.match(/^rgba?\((.+)\)$/))) {
      const p = nums(m[1]); if (p.length < 3) return null;
      return { r: clamp(Math.round(pv(p[0], 255)), 0, 255), g: clamp(Math.round(pv(p[1], 255)), 0, 255), b: clamp(Math.round(pv(p[2], 255)), 0, 255), a: p[3] != null ? clamp(pv(p[3], 1), 0, 1) : 1 };
    }
    if ((m = s.match(/^hsla?\((.+)\)$/))) {
      const p = nums(m[1]); if (p.length < 3) return null;
      const rgb = Color.hsl2rgb(parseFloat(p[0]), parseFloat(p[1]), parseFloat(p[2]));
      rgb.a = p[3] != null ? clamp(pv(p[3], 1), 0, 1) : 1; return rgb;
    }
    if ((m = s.match(/^hsva?\((.+)\)$/) || s.match(/^hsb\((.+)\)$/))) {
      const p = nums(m[1]); if (p.length < 3) return null;
      const rgb = Color.hsv2rgb(parseFloat(p[0]), parseFloat(p[1]), parseFloat(p[2])); rgb.a = 1; return rgb;
    }
    if ((m = s.match(/^cmyk\((.+)\)$/))) {
      const p = nums(m[1]).map(v => parseFloat(v)); if (p.length < 4) return null;
      const rgb = Color.cmyk2rgb(...p); rgb.a = 1; return rgb;
    }
    if ((m = s.match(/^oklch\((.+)\)$/))) {
      const p = nums(m[1]); if (p.length < 3) return null;
      const L = p[0].endsWith('%') ? parseFloat(p[0]) / 100 : parseFloat(p[0]);
      const C = p[1].endsWith('%') ? parseFloat(p[1]) / 100 * 0.4 : parseFloat(p[1]);
      const rgb = Color.oklch2rgb(L, C, parseFloat(p[2]) || 0);
      rgb.a = p[3] != null ? clamp(pv(p[3], 1), 0, 1) : 1; return rgb;
    }
    if (/^[a-z]+$/.test(s)) {
      if (!probe) probe = document.createElement('canvas').getContext('2d');
      probe.fillStyle = '#010203'; probe.fillStyle = s;
      const v = probe.fillStyle;
      if (v === '#010203' && s !== '#010203') return null;
      return Color.parse(v);
    }
    return null;
  };
  const hx = n => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0');
  Color.hex = c => '#' + hx(c.r) + hx(c.g) + hx(c.b) + (c.a != null && c.a < 1 ? hx(c.a * 255) : '');
  Color.rgb2hsl = (r, g, b) => {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2; let hh = 0, s = 0;
    if (max !== min) {
      const d = max - min; s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      hh = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4; hh *= 60;
    }
    return { h: hh, s: s * 100, l: l * 100 };
  };
  Color.hsl2rgb = (hh, s, l) => {
    hh = ((hh % 360) + 360) % 360; s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100;
    const k = n => (n + hh / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    return { r: Math.round(f(0) * 255), g: Math.round(f(8) * 255), b: Math.round(f(4) * 255) };
  };
  Color.rgb2hsv = (r, g, b) => {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let hh = 0; if (d) hh = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    hh = (hh * 60 + 360) % 360;
    return { h: hh, s: max ? d / max * 100 : 0, v: max * 100 };
  };
  Color.hsv2rgb = (hh, s, v) => {
    hh = ((hh % 360) + 360) % 360; s /= 100; v /= 100;
    const f = n => { const k = (n + hh / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
    return { r: Math.round(f(5) * 255), g: Math.round(f(3) * 255), b: Math.round(f(1) * 255) };
  };
  Color.rgb2cmyk = (r, g, b) => {
    const k = 1 - Math.max(r, g, b) / 255; if (k >= 1) return { c: 0, m: 0, y: 0, k: 100 };
    return { c: (1 - r / 255 - k) / (1 - k) * 100, m: (1 - g / 255 - k) / (1 - k) * 100, y: (1 - b / 255 - k) / (1 - k) * 100, k: k * 100 };
  };
  Color.cmyk2rgb = (c, m, y, k) => ({ r: Math.round(255 * (1 - c / 100) * (1 - k / 100)), g: Math.round(255 * (1 - m / 100) * (1 - k / 100)), b: Math.round(255 * (1 - y / 100) * (1 - k / 100)) });
  Color.rgb2oklab = (r, g, b) => {
    r = lin(r); g = lin(g); b = lin(b);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return { L: 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, a: 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, b: 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s };
  };
  const oklab2lin = (L, a, b) => {
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
  };
  Color.rgb2oklch = (r, g, b) => { const o = Color.rgb2oklab(r, g, b); const C = Math.hypot(o.a, o.b); let H = Math.atan2(o.b, o.a) * 180 / Math.PI; if (H < 0) H += 360; return { L: o.L, C, H: C < 1e-4 ? 0 : H }; };
  Color.oklch2rgb = (L, C, H) => {
    const conv = c => { const hr = H * Math.PI / 180; return oklab2lin(L, c * Math.cos(hr), c * Math.sin(hr)); };
    let v = conv(C);
    if (v.some(x => x < -1e-4 || x > 1.0001)) { // gamut map: reduce chroma
      let lo = 0, hi = C; for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; const t = conv(mid); if (t.some(x => x < -1e-4 || x > 1.0001)) hi = mid; else lo = mid; } v = conv(lo);
    }
    return { r: Math.round(clamp(delin(clamp(v[0], 0, 1)), 0, 255)), g: Math.round(clamp(delin(clamp(v[1], 0, 1)), 0, 255)), b: Math.round(clamp(delin(clamp(v[2], 0, 1)), 0, 255)) };
  };
  Color.lum = c => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  Color.contrast = (a, b) => { const x = Color.lum(a), y = Color.lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  Color.formats = c => {
    const hsl = Color.rgb2hsl(c.r, c.g, c.b), hsv = Color.rgb2hsv(c.r, c.g, c.b), cm = Color.rgb2cmyk(c.r, c.g, c.b), ok = Color.rgb2oklch(c.r, c.g, c.b);
    const a = c.a != null && c.a < 1 ? c.a : null;
    return {
      HEX: Color.hex(c).toUpperCase(),
      RGB: a != null ? `rgb(${c.r} ${c.g} ${c.b} / ${round(a, 2)})` : `rgb(${c.r}, ${c.g}, ${c.b})`,
      HSL: a != null ? `hsl(${Math.round(hsl.h)} ${Math.round(hsl.s)}% ${Math.round(hsl.l)}% / ${round(a, 2)})` : `hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%)`,
      HSV: `hsv(${Math.round(hsv.h)}, ${Math.round(hsv.s)}%, ${Math.round(hsv.v)}%)`,
      CMYK: `cmyk(${Math.round(cm.c)}%, ${Math.round(cm.m)}%, ${Math.round(cm.y)}%, ${Math.round(cm.k)}%)`,
      OKLCH: `oklch(${round(ok.L * 100, 1)}% ${round(ok.C, 3)} ${round(ok.H, 1)}${a != null ? ' / ' + round(a, 2) : ''})`,
    };
  };
  Color.fromHsl = (hh, s, l) => Color.hex(Color.hsl2rgb(hh, s, l));
  Color.textOn = c => Color.lum(Color.parse(c)) > 0.35 ? '#1a1a1a' : '#ffffff';
  Color.random = () => Color.fromHsl(rnd(0, 360), rnd(45, 90), rnd(40, 70));
  const NAMES = { red: '#ff0000', orange: '#ffa500', yellow: '#ffff00', lime: '#00ff00', green: '#008000', teal: '#008080', cyan: '#00ffff', blue: '#0000ff', navy: '#000080', purple: '#800080', magenta: '#ff00ff', pink: '#ffc0cb', brown: '#8b4513', maroon: '#800000', olive: '#808000', gold: '#ffd700', coral: '#ff7f50', salmon: '#fa8072', violet: '#ee82ee', indigo: '#4b0082', turquoise: '#40e0d0', beige: '#f5f5dc', tan: '#d2b48c', khaki: '#f0e68c', lavender: '#e6e6fa', crimson: '#dc143c', black: '#000000', white: '#ffffff', gray: '#808080', silver: '#c0c0c0', 'sky blue': '#87ceeb', 'forest green': '#228b22', 'mint': '#98ff98', 'peach': '#ffdab9', 'mustard': '#ffdb58', 'charcoal': '#36454f', 'slate': '#708090', 'plum': '#dda0dd', 'chocolate': '#d2691e', 'cream': '#fffdd0' };
  Color.nearestName = c => {
    let best = '', bd = 1e9; const a = Color.rgb2oklab(c.r, c.g, c.b);
    for (const n in NAMES) { const p = Color.parse(NAMES[n]); const b = Color.rgb2oklab(p.r, p.g, p.b); const d = (a.L - b.L) ** 2 + (a.a - b.a) ** 2 + (a.b - b.b) ** 2; if (d < bd) { bd = d; best = n; } }
    return best;
  };

  /* ============ Color Picker ============ */
  MM.tool('color-tools', (root) => {
    let cur = Color.parse('#7a3fd6');
    const swatch = el('div', { style: 'height:150px;border-radius:14px;border:3px solid var(--line);display:grid;place-items:center;font:700 22px var(--display)' });
    const native = h.color('#7a3fd6', { style: 'width:70px;height:48px' });
    const any = h.input({ placeholder: 'Type any color: #ff8800, rgb(...), hsl(...), oklch(...), tomato', class: 'mm-input mm-mono' });
    const alpha = h.range({ min: 0, max: 100, value: 100 });
    const rows = el('div', { style: 'display:grid;gap:8px' });
    const nameEl = el('span', { class: 'mm-muted' });
    const sliders = {};
    const hslBox = el('div', { style: 'display:grid;gap:6px' });
    [['h', 'Hue', 360], ['s', 'Saturation', 100], ['l', 'Lightness', 100]].forEach(([k, lab, max]) => {
      const r = h.range({ min: 0, max, value: 0 }); sliders[k] = r;
      r.oninput = () => { const rgb = Color.hsl2rgb(+sliders.h.value, +sliders.s.value, +sliders.l.value); rgb.a = cur.a; set(rgb, 'hsl'); };
      hslBox.append(h.field(lab, r));
    });
    const history = el('div', { class: 'mm-row', style: 'gap:6px' });
    const hist = [];
    const set = (c, from) => {
      cur = Object.assign({ a: 1 }, c);
      const f = Color.formats(cur);
      swatch.style.background = `linear-gradient(${f.RGB.startsWith('rgb(') && cur.a < 1 ? f.RGB : Color.hex(cur)}, ${cur.a < 1 ? f.RGB : Color.hex(cur)}), ${checker}`;
      swatch.style.color = Color.textOn(Color.hex(Object.assign({}, cur, { a: 1 })));
      swatch.textContent = f.HEX;
      if (from !== 'native') native.value = Color.hex(Object.assign({}, cur, { a: 1 })).slice(0, 7);
      if (from !== 'hsl') { const hs = Color.rgb2hsl(cur.r, cur.g, cur.b); sliders.h.value = hs.h; sliders.s.value = hs.s; sliders.l.value = hs.l; }
      if (from !== 'alpha') alpha.value = Math.round(cur.a * 100);
      nameEl.textContent = 'Closest common name: ' + Color.nearestName(cur);
      rows.innerHTML = '';
      Object.entries(f).forEach(([k, v]) => rows.append(el('div', { style: 'display:flex;gap:8px;align-items:center' },
        el('b', { style: 'width:62px;font-family:var(--display)' }, k), el('code', { class: 'mm-input mm-mono', style: 'flex:1;padding:7px 10px' }, v), h.btn('Copy', () => h.copy(v), 'small'))));
      rows.append(el('div', { style: 'display:flex;gap:8px;align-items:center' }, el('b', { style: 'width:62px;font-family:var(--display)' }, 'CSS var'), el('code', { class: 'mm-input mm-mono', style: 'flex:1;padding:7px 10px' }, `--color: ${f.HEX};`), h.btn('Copy', () => h.copy(`--color: ${f.HEX};`), 'small')));
    };
    const remember = () => {
      const hex = Color.hex(cur); if (hist[0] === hex) return; hist.unshift(hex); hist.splice(16);
      history.innerHTML = ''; hist.forEach(x => history.append(el('button', { title: x, onclick: () => set(Color.parse(x)), style: `width:30px;height:30px;border-radius:8px;border:2px solid var(--line);cursor:pointer;background:${x}` })));
    };
    native.oninput = () => { const p = Color.parse(native.value); p.a = cur.a; set(p, 'native'); };
    native.onchange = remember;
    any.oninput = () => { const p = Color.parse(any.value); if (p) { set(p); any.style.borderColor = ''; } else any.style.borderColor = 'var(--coral)'; };
    any.onchange = remember;
    alpha.oninput = () => set(Object.assign({}, cur, { a: +alpha.value / 100 }), 'alpha');

    const eyeBtn = h.btn('💧 Pick from screen', async () => {
      if (!window.EyeDropper) return h.toast('Your browser has no screen eyedropper. Use "pick from an image" below instead.', 'err');
      try { const r = await new window.EyeDropper().open(); set(Color.parse(r.sRGBHex)); remember(); } catch (e) { /* cancelled */ }
    }, 'teal');
    // pick from image
    const picCanvas = el('canvas', { style: 'max-width:100%;cursor:crosshair;border-radius:10px;display:none;border:2px solid var(--line)' });
    const drop = h.drop({ accept: 'image/*', label: 'Or drop a picture to pick colors from it', onFiles: async ([f]) => {
      try {
        const img = await h.loadImage(f); const sc = Math.min(1, 900 / img.naturalWidth);
        picCanvas.width = img.naturalWidth * sc; picCanvas.height = img.naturalHeight * sc;
        picCanvas.getContext('2d').drawImage(img, 0, 0, picCanvas.width, picCanvas.height); picCanvas.style.display = 'block';
      } catch (e) { h.toast(e.message, 'err'); }
    } });
    const pickAt = (e, commit) => {
      const r = picCanvas.getBoundingClientRect(); const x = (e.clientX - r.left) * picCanvas.width / r.width, y = (e.clientY - r.top) * picCanvas.height / r.height;
      const d = picCanvas.getContext('2d').getImageData(Math.floor(x), Math.floor(y), 1, 1).data; set({ r: d[0], g: d[1], b: d[2], a: 1 }); if (commit) remember();
    };
    picCanvas.onmousemove = e => { if (e.buttons) pickAt(e); };
    picCanvas.onclick = e => pickAt(e, true);
    root.append(
      h.grid(
        h.card(swatch, el('div', { class: 'mm-row', style: 'margin-top:12px;align-items:center' }, native, eyeBtn), el('div', { style: 'margin-top:10px' }, h.field('Any color format', any)), el('div', { style: 'margin-top:10px' }, hslBox, h.field('Opacity (alpha)', alpha)), el('p', null, nameEl)),
        el('div', { style: 'display:flex;flex-direction:column;gap:14px' }, h.section('Every format', rows), h.section('Recent picks', history, el('small', { class: 'mm-muted' }, 'Colors you settle on appear here. Click one to bring it back.')))),
      h.section('Pick from an image', drop, el('div', { style: 'margin-top:10px' }, picCanvas), el('small', { class: 'mm-muted' }, 'Click (or drag) on the picture to sample a pixel. The picture never leaves your device.')));
    set(cur); remember();
  });

  /* ============ Palette Generator ============ */
  const HARMONY = {
    analogous: b => [-40, -20, 0, 20, 40].map(d => [b.h + d, b.s, b.l]),
    complementary: b => [[b.h, b.s, b.l - 18], [b.h, b.s, b.l], [b.h, b.s * 0.5, 92], [b.h + 180, b.s, b.l], [b.h + 180, b.s, b.l - 18]],
    'split-complementary': b => [[b.h, b.s, b.l], [b.h + 150, b.s, b.l], [b.h + 210, b.s, b.l], [b.h + 150, b.s, b.l + 20], [b.h + 210, b.s, b.l - 15]],
    triadic: b => [[b.h, b.s, b.l], [b.h + 120, b.s, b.l], [b.h + 240, b.s, b.l], [b.h, b.s * 0.4, 90], [b.h, b.s, b.l - 25]],
    tetradic: b => [[b.h, b.s, b.l], [b.h + 90, b.s, b.l], [b.h + 180, b.s, b.l], [b.h + 270, b.s, b.l], [b.h, b.s * 0.3, 95]],
    square: b => [0, 90, 180, 270, 45].map((d, i) => [b.h + d, b.s, i === 4 ? b.l + 20 : b.l]),
    monochromatic: b => [20, 35, 50, 65, 80].map(l => [b.h, b.s, l]),
    shades: b => [0, 1, 2, 3, 4].map(i => [b.h, b.s, b.l * (1 - i * 0.2)]),
    tints: b => [0, 1, 2, 3, 4].map(i => [b.h, b.s, b.l + (100 - b.l) * i * 0.2]),
  };
  MM.tool('palette-generator', (root) => {
    const st = { base: '#7a3fd6', rule: 'analogous', count: 5, scaleColor: '#7a3fd6' };
    let cols = [], locks = [];
    const sw = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px' });
    const gen = (random) => {
      const base = Color.parse(st.base); const b = Color.rgb2hsl(base.r, base.g, base.b);
      if (random) { b.h = rnd(0, 360); b.s = rnd(45, 85); b.l = rnd(40, 62); }
      let list = HARMONY[st.rule](b).map(([hh, s, l]) => Color.fromHsl(hh, clamp(s, 0, 100), clamp(l, 6, 96)));
      while (list.length < st.count) { const p = Color.parse(list[list.length % 5]); const q = Color.rgb2hsl(p.r, p.g, p.b); list.push(Color.fromHsl(q.h + rnd(-15, 15), q.s, clamp(q.l + rnd(-25, 25), 8, 95))); }
      list = list.slice(0, st.count);
      cols = list.map((c, i) => locks[i] ? cols[i] : c);
      paint(); outs();
    };
    const paint = () => {
      sw.innerHTML = '';
      cols.forEach((c, i) => {
        const fg = Color.textOn(c);
        const lock = el('button', { class: 'mm-btn small', title: 'Lock this color', onclick: () => { locks[i] = !locks[i]; paint(); } }, locks[i] ? '🔒' : '🔓');
        const pick = h.color(c, { style: 'width:36px;height:30px', oninput: e => { cols[i] = e.target.value; locks[i] = true; paint(); outs(); } });
        sw.append(el('div', { style: `background:${c};color:${fg};border:3px solid var(--line);border-radius:14px;height:180px;display:flex;flex-direction:column;justify-content:space-between;padding:8px` },
          el('div', { style: 'display:flex;justify-content:space-between' }, lock, pick),
          el('button', { style: `all:unset;cursor:pointer;font:700 16px var(--mono);color:${fg}`, title: 'Copy', onclick: () => h.copy(c.toUpperCase()) }, c.toUpperCase())));
      });
    };
    const code = codeTabs('Export');
    const outs = () => code.set({
      'CSS variables': ':root {\n' + cols.map((c, i) => `  --color-${i + 1}: ${c};`).join('\n') + '\n}',
      JSON: JSON.stringify(cols.map(c => c.toUpperCase()), null, 2),
      Tailwind: 'colors: {\n  brand: {\n' + cols.map((c, i) => `    ${(i + 1) * 100}: '${c}',`).join('\n') + '\n  }\n}',
      SCSS: cols.map((c, i) => `$color-${i + 1}: ${c};`).join('\n'),
    });
    const B = bind(st, () => { locks = []; gen(); });
    const pngBtn = h.btn('Download PNG', () => {
      const w = 220, { c, ctx } = h.canvas(w * cols.length, 300);
      cols.forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(i * w, 0, w, 230); ctx.fillStyle = '#fff'; ctx.fillRect(i * w, 230, w, 70); ctx.fillStyle = '#222'; ctx.font = 'bold 22px monospace'; ctx.textAlign = 'center'; ctx.fillText(col.toUpperCase(), i * w + w / 2, 275); });
      canvasDownload(c, 'palette.png');
    }, 'primary');
    // scale
    const scaleBox = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(70px,1fr));gap:6px' });
    const scaleCode = codeBox('Scale as CSS variables');
    const drawScale = () => {
      const p = Color.parse(st.scaleColor); if (!p) return; const ok = Color.rgb2oklch(p.r, p.g, p.b);
      const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
      const Ls = [0.97, 0.93, 0.87, 0.78, 0.68, 0.58, 0.5, 0.42, 0.35, 0.27, 0.2];
      const list = steps.map((s, i) => [s, Color.hex(Color.oklch2rgb(Ls[i], ok.C * (i === 0 ? 0.25 : i === 1 ? 0.45 : i < 3 ? 0.75 : 1), ok.H))]);
      scaleBox.innerHTML = '';
      list.forEach(([s, c]) => scaleBox.append(el('button', { onclick: () => h.copy(c), title: 'Copy ' + c, style: `cursor:pointer;background:${c};color:${Color.textOn(c)};border:2px solid var(--line);border-radius:10px;height:70px;font:600 12px var(--mono)` }, String(s), el('br'), c)));
      scaleCode.set(':root {\n' + list.map(([s, c]) => `  --brand-${s}: ${c};`).join('\n') + '\n}');
    };
    const SB = bind(st, drawScale);
    root.append(
      h.card(el('div', { class: 'mm-row' }, B.color('base', 'Base color'), B.select('rule', 'Harmony rule', Object.keys(HARMONY).map(k => [k, k[0].toUpperCase() + k.slice(1).replace('-', ' ')])), B.select('count', 'Colors', [[3, '3'], [4, '4'], [5, '5'], [6, '6'], [7, '7'], [8, '8']]),
        h.btn('🎲 Shuffle (space)', () => gen(true), 'teal'), pngBtn),
        el('div', { style: 'margin-top:14px' }, sw), el('small', { class: 'mm-muted' }, 'Lock the colors you love, then shuffle the rest. Click a hex code to copy it.')),
      code,
      h.section('Full color scale (50 to 950)', el('div', { class: 'mm-row' }, SB.color('scaleColor', 'Scale from')), el('div', { style: 'margin-top:10px' }, scaleBox)), scaleCode);
    const onKey = e => { if (e.code === 'Space' && !/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName)) { e.preventDefault(); gen(true); } };
    document.addEventListener('keydown', onKey);
    gen(); drawScale();
    return () => document.removeEventListener('keydown', onKey);
  });

  /* ============ Contrast Checker ============ */
  function fixColor(fg, bg, target) {
    // adjust fg lightness (keep hue/sat) to reach target ratio; return closest
    const f = Color.parse(fg), b = Color.parse(bg); const hs = Color.rgb2hsl(f.r, f.g, f.b);
    let best = null, bd = 1e9;
    for (let l = 0; l <= 100; l += 0.5) {
      const c = Color.hsl2rgb(hs.h, hs.s, l);
      if (Color.contrast(c, b) >= target) { const d = Math.abs(l - hs.l); if (d < bd) { bd = d; best = Color.hex(c); } }
    }
    return best;
  }
  MM.tool('contrast-checker', (root) => {
    const st = { fg: '#481194', bg: '#fffbe8' };
    const ratioEl = el('div', { class: 'mm-big' });
    const results = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px' });
    const prev = el('div', { style: 'border:3px solid var(--line);border-radius:14px;padding:20px' });
    const fixes = el('div', { style: 'display:grid;gap:8px' });
    const upd = () => {
      const f = Color.parse(st.fg), b = Color.parse(st.bg); if (!f || !b) return;
      // blend alpha fg over bg
      const fb = f.a < 1 ? { r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a) } : f;
      const r = Color.contrast(fb, b);
      ratioEl.textContent = round(r, 2).toFixed(2) + ' : 1';
      ratioEl.style.color = r >= 4.5 ? 'var(--teal)' : r >= 3 ? 'var(--gold-d)' : 'var(--coral)';
      const tests = [['AA normal text', 4.5], ['AA large text', 3], ['AAA normal text', 7], ['AAA large text', 4.5], ['UI parts & icons (AA)', 3]];
      results.innerHTML = '';
      tests.forEach(([n, t]) => { const ok = r >= t; results.append(el('div', { class: 'mm-note ' + (ok ? 'ok' : 'err'), style: 'text-align:center' }, el('div', { style: 'font-size:22px' }, ok ? '✅ Pass' : '❌ Fail'), el('small', null, n + ' · needs ' + t + ':1'))); });
      prev.style.background = st.bg; prev.style.color = st.fg;
      prev.innerHTML = '';
      prev.append(el('div', { style: 'font:700 28px var(--display)' }, 'Large heading text (24px+)'), el('p', { style: 'font-size:16px;margin:8px 0' }, 'Normal body text at 16px. The quick brown fox jumps over the lazy dog. Can everyone read this comfortably?'),
        el('div', { style: 'display:flex;gap:10px;align-items:center' }, el('span', { style: `border:2px solid ${st.fg};border-radius:8px;padding:6px 14px;font-weight:700` }, 'Button'), el('span', { style: 'font-size:26px' }, '★ ✉ ⚙'), el('small', null, 'Small 12px caption')));
      fixes.innerHTML = '';
      if (r >= 7) { fixes.append(h.note('This pair already passes every level. Nice work!', 'ok')); return; }
      [[4.5, 'AA'], [7, 'AAA']].forEach(([t, lvl]) => {
        if (r >= t) return;
        const nf = fixColor(st.fg, st.bg, t), nb = fixColor(st.bg, st.fg, t);
        const row = el('div', { class: 'mm-row', style: 'align-items:center' }, el('b', { style: 'min-width:60px' }, lvl + ':'));
        if (nf) row.append(el('button', { class: 'mm-btn small', onclick: () => { st.fg = nf; B.sync(); upd(); } }, el('span', { style: `display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:middle;background:${nf};border:1px solid #000` }), ' Text → ' + nf));
        if (nb) row.append(el('button', { class: 'mm-btn small', onclick: () => { st.bg = nb; B.sync(); upd(); } }, el('span', { style: `display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:middle;background:${nb};border:1px solid #000` }), ' Background → ' + nb));
        if (!nf && !nb) row.append(el('span', { class: 'mm-muted' }, 'No lightness change of this hue gets there. Try black or white.'));
        fixes.append(row);
      });
    };
    const B = bind(st, upd);
    root.append(
      h.grid(
        h.card(el('div', { class: 'mm-row' }, B.color('fg', 'Text color'), B.color('bg', 'Background color')),
          el('div', { class: 'mm-row', style: 'margin-top:10px' }, h.btn('⇅ Swap', () => { [st.fg, st.bg] = [st.bg, st.fg]; B.sync(); upd(); })),
          ratioEl, el('p', { class: 'mm-muted', style: 'text-align:center;margin:0' }, 'Contrast ratio (1:1 is none, 21:1 is black on white)')),
        h.section('Live preview', prev)),
      h.section('WCAG 2 results', results),
      h.section('Suggested fixes (closest lightness that passes)', fixes),
      h.note('Large text means at least 24px regular or 18.66px bold. Ratios use the WCAG 2.x relative luminance formula.'));
    upd();
  });

  /* ============ Color Blindness Simulator ============ */
  const CVD = {
    protanopia: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
    deuteranopia: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.011820, 0.042940, 0.968881],
    tritanopia: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.303900],
  };
  const CVD_LIST = [
    ['normal', 'Typical vision', null, 1], ['protanopia', 'Protanopia (no red cones)', 'protanopia', 1], ['protanomaly', 'Protanomaly (weak red)', 'protanopia', 0.6],
    ['deuteranopia', 'Deuteranopia (no green cones)', 'deuteranopia', 1], ['deuteranomaly', 'Deuteranomaly (weak green, most common)', 'deuteranopia', 0.6],
    ['tritanopia', 'Tritanopia (no blue cones)', 'tritanopia', 1], ['tritanomaly', 'Tritanomaly (weak blue)', 'tritanopia', 0.6],
    ['achromatopsia', 'Achromatopsia (no color)', 'mono', 1], ['achromatomaly', 'Achromatomaly (weak color)', 'mono', 0.6],
  ];
  const LIN = new Float32Array(256).map((_, i) => lin(i));
  const toS = x => clamp(Math.round(delin(clamp(x, 0, 1))), 0, 255);
  function cvdMatrix(kind, sev) {
    const id = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    const full = kind === 'mono' ? [0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722] : CVD[kind];
    return id.map((v, i) => v * (1 - sev) + full[i] * sev);
  }
  function simulateRGB(c, m) { const r = LIN[c.r], g = LIN[c.g], b = LIN[c.b]; return { r: toS(m[0] * r + m[1] * g + m[2] * b), g: toS(m[3] * r + m[4] * g + m[5] * b), b: toS(m[6] * r + m[7] * g + m[8] * b) }; }
  MM.tool('color-blindness-simulator', (root) => {
    const out = el('div', { class: 'mm-thumbs', style: 'grid-template-columns:repeat(auto-fill,minmax(260px,1fr))' });
    const palIn = h.input({ value: '#e63946, #2a9d8f, #f4a261, #457b9d, #8ab17d, #e9c46a', class: 'mm-input mm-mono' });
    const palOut = el('div', { style: 'display:grid;gap:8px' });
    let srcImg = null, name = 'image';
    const drawPal = () => {
      const cols = palIn.value.split(/[\s,;]+(?![^(]*\))/).map(s => s.trim()).filter(Boolean).map(Color.parse).filter(Boolean);
      palOut.innerHTML = '';
      if (!cols.length) { palOut.append(h.note('Type some colors, separated by commas.', 'warn')); return; }
      CVD_LIST.forEach(([, lab, kind, sev]) => {
        palOut.append(el('div', { style: 'display:flex;gap:10px;align-items:center' }, el('span', { style: 'width:280px;flex:none;font-weight:600;font-size:14px' }, lab),
          el('div', { style: 'display:flex;flex:1;height:34px;border-radius:8px;overflow:hidden;border:2px solid var(--line)' }, cols.map(c => { const s = kind ? simulateRGB(c, cvdMatrix(kind, sev)) : c; return el('div', { style: `flex:1;background:${Color.hex(s)}`, title: Color.hex(s) }); }))));
      });
    };
    palIn.oninput = h.debounce(drawPal, 150);
    const drawImg = async () => {
      if (!srcImg) return;
      out.innerHTML = '';
      const sc = Math.min(1, 1000 / Math.max(srcImg.naturalWidth, srcImg.naturalHeight));
      const w = Math.round(srcImg.naturalWidth * sc), hh = Math.round(srcImg.naturalHeight * sc);
      const base = h.canvas(w, hh); base.ctx.drawImage(srcImg, 0, 0, w, hh);
      const src = base.ctx.getImageData(0, 0, w, hh);
      for (const [key, lab, kind, sev] of CVD_LIST) {
        const { c, ctx } = h.canvas(w, hh); const id = ctx.createImageData(w, hh); const d = id.data, s = src.data;
        if (!kind) d.set(s); else {
          const m = cvdMatrix(kind, sev);
          for (let i = 0; i < s.length; i += 4) { const r = LIN[s[i]], g = LIN[s[i + 1]], b = LIN[s[i + 2]]; d[i] = toS(m[0] * r + m[1] * g + m[2] * b); d[i + 1] = toS(m[3] * r + m[4] * g + m[5] * b); d[i + 2] = toS(m[6] * r + m[7] * g + m[8] * b); d[i + 3] = s[i + 3]; }
        }
        ctx.putImageData(id, 0, 0);
        c.style.cssText = 'width:100%;height:auto;max-height:none;border-radius:8px';
        out.append(el('div', { class: 'mm-thumb' }, c, el('b', null, lab), el('div', null, h.btn('Download', () => canvasDownload(c, `${name}-${key}.png`), 'small'))));
        await new Promise(r => setTimeout(r, 0));
      }
    };
    root.append(
      h.section('Simulate a picture', h.drop({ accept: 'image/*', label: 'Drop a picture, chart or screenshot', onFiles: async ([f]) => { try { srcImg = await h.loadImage(f); name = h.baseName(f.name); await drawImg(); } catch (e) { h.toast(e.message, 'err'); } } }), el('div', { style: 'margin-top:12px' }, out)),
      h.section('Simulate a palette', h.field('Colors (comma separated)', palIn), el('div', { style: 'margin-top:12px' }, palOut)),
      h.note('Uses the Machado (2009) model in linear RGB. "Weak" types blend 60% of the full effect, which is an approximation; real vision varies from person to person.'));
    drawPal();
  });


  /* ============ layer editor (shadows, text shadows) ============ */
  function layerEditor(opts) {
    // opts: {layers, make(), controls(B, layer), onChange(), label}
    const box = el('div', { style: 'display:flex;flex-direction:column;gap:10px' });
    const tabs = el('div', { class: 'mm-row', style: 'gap:6px;align-items:center' });
    const ctl = el('div', { style: 'display:grid;gap:8px' });
    let cur = 0;
    const paint = () => {
      tabs.innerHTML = '';
      opts.layers.forEach((L, i) => tabs.append(h.btn((opts.label || 'Layer') + ' ' + (i + 1), () => { cur = i; paint(); }, 'small' + (i === cur ? ' primary' : ''))));
      tabs.append(h.btn('＋ Add', () => { opts.layers.push(opts.make(opts.layers[cur])); cur = opts.layers.length - 1; paint(); opts.onChange(); }, 'small teal'));
      if (opts.layers.length > 1) tabs.append(h.btn('✕ Remove', () => { opts.layers.splice(cur, 1); cur = Math.max(0, cur - 1); paint(); opts.onChange(); }, 'small danger'));
      ctl.innerHTML = '';
      if (!opts.layers.length) return;
      const B = bind(opts.layers[cur], opts.onChange);
      ctl.append(opts.controls(B, opts.layers[cur]));
    };
    box.append(tabs, ctl);
    box.refresh = () => { cur = Math.min(cur, opts.layers.length - 1); paint(); };
    paint();
    return box;
  }
  const rgba = (c, a) => { const p = Color.parse(c) || { r: 0, g: 0, b: 0 }; return a >= 1 ? Color.hex({ r: p.r, g: p.g, b: p.b }) : `rgba(${p.r}, ${p.g}, ${p.b}, ${round(a, 2)})`; };
  const presetRow = (presets, apply) => el('div', { class: 'mm-row', style: 'gap:6px' }, el('b', { style: 'align-self:center' }, 'Presets:'), Object.keys(presets).map(k => h.btn(k, () => apply(presets[k]), 'small')));

  /* ============ Gradient Generator ============ */
  function gradientCSS(g) {
    const stops = g.stops.slice().sort((a, b) => a.p - b.p).map(s => `${rgba(s.c, s.a ?? 1)} ${s.p}%`).join(', ');
    const rep = g.repeat ? 'repeating-' : '';
    if (g.type === 'linear') return `${rep}linear-gradient(${g.angle}deg, ${stops})`;
    if (g.type === 'radial') return `${rep}radial-gradient(${g.shape} at ${g.x}% ${g.y}%, ${stops})`;
    return `${rep}conic-gradient(from ${g.angle}deg at ${g.x}% ${g.y}%, ${stops})`;
  }
  function paintGradient(ctx, w, hh, g) {
    const stops = g.stops.slice().sort((a, b) => a.p - b.p);
    let grad;
    ctx.save();
    if (g.type === 'linear') {
      const a = g.angle * Math.PI / 180, L = Math.abs(w * Math.sin(a)) + Math.abs(hh * Math.cos(a));
      const dx = Math.sin(a) * L / 2, dy = -Math.cos(a) * L / 2;
      grad = ctx.createLinearGradient(w / 2 - dx, hh / 2 - dy, w / 2 + dx, hh / 2 + dy);
    } else if (g.type === 'radial') {
      const cx = w * g.x / 100, cy = hh * g.y / 100;
      const fx = Math.max(cx, w - cx), fy = Math.max(cy, hh - cy);
      if (g.shape === 'circle') grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(fx, fy));
      else { const rx = fx * Math.SQRT2, ry = fy * Math.SQRT2; ctx.translate(cx, cy); ctx.scale(1, ry / rx); ctx.translate(-cx, -cy); grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx); }
    } else {
      grad = ctx.createConicGradient((g.angle - 90) * Math.PI / 180, w * g.x / 100, hh * g.y / 100);
    }
    const first = stops[0].p, last = stops[stops.length - 1].p, span = Math.max(0.0001, last - first);
    if (g.repeat) { // emulate repetition by laying stops over 0..100
      for (let k = 0; k * span < 100 + span; k++) stops.forEach(s => { const pos = (first + k * span + (s.p - first)) / 100; if (pos <= 1) grad.addColorStop(clamp(pos, 0, 1), rgba(s.c, s.a ?? 1)); });
    } else stops.forEach(s => grad.addColorStop(clamp(s.p / 100, 0, 1), rgba(s.c, s.a ?? 1)));
    ctx.fillStyle = grad; ctx.fillRect(-w * 4, -hh * 4, w * 9, hh * 9);
    ctx.restore();
  }
  MM.tool('gradient-generator', (root) => {
    const g = { type: 'linear', angle: 135, shape: 'ellipse', x: 50, y: 50, repeat: false, stops: [{ c: '#481194', p: 0, a: 1 }, { c: '#fb695f', p: 55, a: 1 }, { c: '#fcc005', p: 100, a: 1 }], w: 1920, h: 1080 };
    const prev = stage('', { h: 300 });
    const code = codeTabs('Code');
    const stopsBox = el('div', { style: 'display:grid;gap:8px' });
    const upd = () => {
      const css = gradientCSS(g);
      prev.style.background = css + ', ' + checker;
      code.set({ CSS: `background: ${g.stops[0].c};\nbackground: ${css};`, Tailwind: tw('bg', css), 'CSS variable': `--gradient: ${css};` });
      ctlWrap.querySelectorAll('[data-for]').forEach(n => (n.style.display = n.dataset.for.split(' ').includes(g.type) ? '' : 'none'));
    };
    const drawStops = () => {
      stopsBox.innerHTML = '';
      g.stops.forEach((s, i) => {
        const B = bind(s, upd);
        stopsBox.append(el('div', { style: 'display:grid;grid-template-columns:1.4fr 1fr 1fr auto;gap:8px;align-items:end' }, B.color('c', 'Stop ' + (i + 1)), B.range('p', 'Position', 0, 100, 1, '%'), B.range('a', 'Opacity', 0, 1, 0.05),
          g.stops.length > 2 ? h.btn('✕', () => { g.stops.splice(i, 1); drawStops(); upd(); }, 'small danger') : el('span')));
      });
    };
    const B = bind(g, upd);
    const PRESETS = {
      Sunset: { type: 'linear', angle: 135, stops: [{ c: '#ff7e5f', p: 0 }, { c: '#feb47b', p: 100 }] },
      Ocean: { type: 'linear', angle: 160, stops: [{ c: '#2193b0', p: 0 }, { c: '#6dd5ed', p: 100 }] },
      Aurora: { type: 'linear', angle: 120, stops: [{ c: '#00c9a7', p: 0 }, { c: '#845ec2', p: 50 }, { c: '#ff6f91', p: 100 }] },
      Spotlight: { type: 'radial', shape: 'circle', x: 30, y: 30, stops: [{ c: '#fffbe8', p: 0 }, { c: '#7a3fd6', p: 60 }, { c: '#1f0341', p: 100 }] },
      'Color wheel': { type: 'conic', angle: 0, x: 50, y: 50, stops: [0, 60, 120, 180, 240, 300, 360].map((d, i) => ({ c: Color.fromHsl(d, 90, 55), p: Math.round(i / 6 * 100) })) },
      Stripes: { type: 'linear', angle: 45, repeat: true, stops: [{ c: '#fcc005', p: 0 }, { c: '#fcc005', p: 5 }, { c: '#1f0341', p: 5 }, { c: '#1f0341', p: 10 }] },
    };
    const apply = p => { Object.assign(g, { repeat: false, x: 50, y: 50 }, JSON.parse(JSON.stringify(p))); g.stops.forEach(s => (s.a = s.a ?? 1)); B.sync(); drawStops(); upd(); };
    const ctlWrap = el('div', { style: 'display:grid;gap:10px' },
      el('div', { class: 'mm-row' }, B.select('type', 'Type', [['linear', 'Linear'], ['radial', 'Radial'], ['conic', 'Conic']]), B.check('repeat', 'Repeating')),
      el('div', { 'data-for': 'linear conic' }, B.range('angle', 'Angle', 0, 360, 1, '°')),
      el('div', { 'data-for': 'radial' }, B.select('shape', 'Shape', ['ellipse', 'circle'])),
      el('div', { 'data-for': 'radial conic', class: 'mm-row' }, B.range('x', 'Center X', 0, 100, 1, '%'), B.range('y', 'Center Y', 0, 100, 1, '%')));
    root.append(
      h.grid(
        h.card(ctlWrap, el('h3', { class: 'mm-h3', style: 'margin-top:14px' }, 'Color stops'), stopsBox,
          el('div', { class: 'mm-row', style: 'margin-top:8px' }, h.btn('＋ Add stop', () => { g.stops.push({ c: Color.random(), p: 50, a: 1 }); drawStops(); upd(); }, 'teal'), h.btn('🎲 Random', () => { const n = rint(2, 4); g.stops = Array.from({ length: n }, (_, i) => ({ c: Color.random(), p: Math.round(i / (n - 1) * 100), a: 1 })); g.angle = rint(0, 359); B.sync(); drawStops(); upd(); }),
            h.btn('⇄ Reverse', () => { g.stops.forEach(s => (s.p = 100 - s.p)); g.stops.reverse(); drawStops(); upd(); }))),
        el('div', { style: 'display:flex;flex-direction:column;gap:14px' }, h.card(prev, el('div', { style: 'margin-top:10px' }, presetRow(PRESETS, apply))), code)),
      h.section('Download as an image', el('div', { class: 'mm-row' }, B.num('w', 'Width (px)', { min: 1, max: 8000 }), B.num('h', 'Height (px)', { min: 1, max: 8000 }),
        h.btn('Download PNG', () => { const W = clamp(g.w, 1, 8000), H = clamp(g.h, 1, 8000); const { c, ctx } = h.canvas(W, H); paintGradient(ctx, W, H, g); return canvasDownload(c, `gradient-${W}x${H}.png`); }, 'primary'))));
    drawStops(); upd();
  });

  /* ============ Box Shadow ============ */
  const shadowStr = L => L.map(s => `${s.inset ? 'inset ' : ''}${s.x}px ${s.y}px ${s.blur}px ${s.spread}px ${rgba(s.color, s.alpha)}`).join(',\n    ');
  MM.tool('css-shadow', (root) => {
    const st = { bg: '#f3ecff', box: '#ffffff', radius: 18 };
    let layers = [{ x: 0, y: 10, blur: 30, spread: -6, color: '#1f0341', alpha: 0.25, inset: false }];
    const boxEl = el('div', { style: 'width:200px;height:140px' });
    const prev = stage(boxEl, { h: 300 });
    const code = codeTabs('Code');
    const upd = () => {
      const s = shadowStr(layers);
      prev.style.background = st.bg; boxEl.style.background = st.box; boxEl.style.borderRadius = st.radius + 'px'; boxEl.style.boxShadow = s.replace(/\n\s*/g, ' ');
      code.set({ CSS: `box-shadow: ${s};`, Tailwind: tw('shadow', s.replace(/\n\s*/g, ' ')), 'CSS variable': `--shadow: ${s.replace(/\n\s*/g, ' ')};` });
    };
    const ed = layerEditor({
      layers, onChange: upd, label: 'Shadow',
      make: p => Object.assign({}, p || { x: 0, y: 4, blur: 10, spread: 0, color: '#000000', alpha: 0.2, inset: false }),
      controls: B => el('div', { style: 'display:grid;gap:8px' }, el('div', { class: 'mm-grid2', style: 'grid-template-columns:1fr 1fr' }, B.range('x', 'Offset X', -100, 100, 1, 'px'), B.range('y', 'Offset Y', -100, 100, 1, 'px'), B.range('blur', 'Blur', 0, 150, 1, 'px'), B.range('spread', 'Spread', -60, 60, 1, 'px')),
        el('div', { class: 'mm-row' }, B.color('color', 'Color'), B.range('alpha', 'Opacity', 0, 1, 0.01)), B.check('inset', 'Inset (inner shadow)')),
    });
    const mk = (arr) => arr.map(([x, y, blur, spread, alpha, inset]) => ({ x, y, blur, spread, color: '#1f0341', alpha, inset: !!inset }));
    const PRESETS = {
      Soft: mk([[0, 10, 30, -6, 0.25]]),
      Smooth: mk([[0, 1, 2, 0, 0.07], [0, 2, 4, 0, 0.07], [0, 4, 8, 0, 0.07], [0, 8, 16, 0, 0.07], [0, 16, 32, 0, 0.07]]),
      Floating: mk([[0, 30, 60, -12, 0.3], [0, 18, 36, -18, 0.3]]),
      Hard: mk([[6, 6, 0, 0, 1]]),
      Inner: mk([[0, 2, 8, 0, 0.3, 1]]),
      Glow: [{ x: 0, y: 0, blur: 30, spread: 4, color: '#7a3fd6', alpha: 0.6, inset: false }],
    };
    const B = bind(st, upd);
    root.append(h.grid(
      h.card(ed, el('div', { class: 'mm-row', style: 'margin-top:12px' }, B.color('bg', 'Background'), B.color('box', 'Box color'), B.range('radius', 'Corner radius', 0, 80, 1, 'px'))),
      el('div', { style: 'display:flex;flex-direction:column;gap:14px' }, h.card(prev, el('div', { style: 'margin-top:10px' }, presetRow(PRESETS, p => { layers.splice(0, layers.length, ...JSON.parse(JSON.stringify(p))); ed.refresh(); upd(); }))), code)));
    upd();
  });

  /* ============ Border Radius ============ */
  MM.tool('border-radius', (root) => {
    const st = { tl: 24, tr: 24, br: 24, bl: 24, tlv: 24, trv: 24, brv: 24, blv: 24, link: true, ellip: false, unit: 'px', w: 240, h: 170, color: '#7a3fd6', border: 0 };
    const boxEl = el('div');
    const prev = stage(boxEl, { h: 300, style: 'background:' + checker });
    const code = codeTabs('Code');
    const KEYS = ['tl', 'tr', 'br', 'bl'];
    const val = () => {
      const u = st.unit, a = KEYS.map(k => st[k] + u), b = KEYS.map(k => st[k + 'v'] + u);
      const short = arr => arr.every(v => v === arr[0]) ? arr[0] : (arr[0] === arr[2] && arr[1] === arr[3]) ? `${arr[0]} ${arr[1]}` : arr.join(' ');
      return st.ellip ? `${short(a)} / ${short(b)}` : short(a);
    };
    const upd = () => {
      const v = val();
      Object.assign(boxEl.style, { width: st.w + 'px', height: st.h + 'px', background: st.color, borderRadius: v, border: st.border ? `${st.border}px solid var(--plum)` : 'none' });
      const tws = { tl: 'tl', tr: 'tr', br: 'br', bl: 'bl' };
      code.set({ CSS: `border-radius: ${v};`, Tailwind: st.ellip ? tw('rounded', v) : (KEYS.every(k => st[k] === st.tl) ? tw('rounded', st.tl + st.unit) : KEYS.map(k => tw('rounded-' + tws[k], st[k] + st.unit)).join(' ')), Longhand: `border-top-left-radius: ${st.tl}${st.unit}${st.ellip ? ' ' + st.tlv + st.unit : ''};\nborder-top-right-radius: ${st.tr}${st.unit}${st.ellip ? ' ' + st.trv + st.unit : ''};\nborder-bottom-right-radius: ${st.br}${st.unit}${st.ellip ? ' ' + st.brv + st.unit : ''};\nborder-bottom-left-radius: ${st.bl}${st.unit}${st.ellip ? ' ' + st.blv + st.unit : ''};` });
    };
    const B = bind(st, () => upd());
    const linked = (k) => {
      const f = B.range(k, { tl: 'Top left', tr: 'Top right', br: 'Bottom right', bl: 'Bottom left' }[k.slice(0, 2)] + (k.endsWith('v') ? ' (vertical)' : ''), 0, 200, 1);
      f.querySelector('input').addEventListener('input', () => { if (st.link) { const v = st[k]; (k.endsWith('v') ? KEYS.map(x => x + 'v') : KEYS).forEach(x => (st[x] = v)); if (!st.ellip) KEYS.forEach(x => (st[x + 'v'] = v)); B.sync(); upd(); } else if (!st.ellip && !k.endsWith('v')) { st[k + 'v'] = st[k]; } });
      return f;
    };
    const vert = el('div', { class: 'mm-grid2', style: 'grid-template-columns:1fr 1fr' }, KEYS.map(k => linked(k + 'v')));
    const ellipChk = B.check('ellip', 'Elliptical corners (separate vertical radius)');
    ellipChk.input.addEventListener('change', () => { vert.style.display = st.ellip ? '' : 'none'; });
    vert.style.display = 'none';
    root.append(h.grid(
      h.card(el('div', { class: 'mm-row' }, B.check('link', 'Link all corners'), B.select('unit', 'Unit', ['px', '%', 'rem'])), el('div', { class: 'mm-grid2', style: 'grid-template-columns:1fr 1fr;margin-top:10px' }, KEYS.map(linked)), el('div', { style: 'margin:8px 0' }, ellipChk), vert,
        el('div', { class: 'mm-row', style: 'margin-top:10px' }, B.range('w', 'Box width', 40, 400, 1, 'px'), B.range('h', 'Box height', 40, 300, 1, 'px')), el('div', { class: 'mm-row' }, B.color('color', 'Fill'), B.range('border', 'Border', 0, 12, 1, 'px')),
        el('div', { class: 'mm-row', style: 'margin-top:8px' }, h.btn('🎲 Random blob', () => { st.unit = '%'; st.ellip = true; st.link = false; ellipChk.input.checked = true; vert.style.display = ''; KEYS.forEach(k => { st[k] = rint(25, 75); st[k + 'v'] = rint(25, 75); }); B.sync(); upd(); }), h.btn('Reset', () => { Object.assign(st, { link: true, ellip: false, unit: 'px' }); KEYS.forEach(k => { st[k] = 24; st[k + 'v'] = 24; }); vert.style.display = 'none'; B.sync(); upd(); }))),
      el('div', { style: 'display:flex;flex-direction:column;gap:14px' }, h.card(prev), code)));
    upd();
  });

  /* ============ Text Shadow ============ */
  MM.tool('text-shadow-generator', (root) => {
    useWebFonts();
    const st = { text: 'Magic!', size: 84, color: '#fcc005', bg: '#481194', font: "'Fredoka', sans-serif", weight: 700 };
    let layers = [{ x: 4, y: 4, blur: 0, color: '#1f0341', alpha: 1 }];
    const txt = el('div', { contenteditable: 'true', spellcheck: false, style: 'outline:none;text-align:center;line-height:1.1' });
    const prev = stage(txt, { h: 260 });
    const code = codeTabs('Code');
    const str = () => layers.map(s => `${s.x}px ${s.y}px ${s.blur}px ${rgba(s.color, s.alpha)}`).join(',\n    ');
    const upd = () => {
      if (txt.textContent !== st.text && document.activeElement !== txt) txt.textContent = st.text;
      const s = str();
      Object.assign(txt.style, { fontSize: st.size + 'px', color: st.color, fontFamily: st.font, fontWeight: st.weight, textShadow: s.replace(/\n\s*/g, ' ') }); prev.style.background = st.bg;
      code.set({ CSS: `color: ${st.color};\ntext-shadow: ${s};`, Tailwind: `[text-shadow:${s.replace(/\n\s*/g, ' ').replace(/\s+/g, '_')}]` });
    };
    txt.oninput = () => { st.text = txt.textContent; };
    const ed = layerEditor({
      layers, onChange: upd, label: 'Shadow', make: p => Object.assign({}, p || { x: 2, y: 2, blur: 4, color: '#000000', alpha: 0.5 }),
      controls: B => el('div', { style: 'display:grid;gap:8px' }, el('div', { class: 'mm-grid2', style: 'grid-template-columns:1fr 1fr' }, B.range('x', 'Offset X', -50, 50, 1, 'px'), B.range('y', 'Offset Y', -50, 50, 1, 'px')), B.range('blur', 'Blur', 0, 60, 1, 'px'), el('div', { class: 'mm-row' }, B.color('color', 'Color'), B.range('alpha', 'Opacity', 0, 1, 0.01))),
    });
    const L = (x, y, blur, color, alpha = 1) => ({ x, y, blur, color, alpha });
    const PRESETS = {
      Soft: { color: '#fffbe8', bg: '#481194', layers: [L(0, 4, 14, '#000000', 0.45)] },
      'Neo-brutal': { color: '#fcc005', bg: '#fffbe8', layers: [L(5, 5, 0, '#1f0341')] },
      '3D': { color: '#fffbe8', bg: '#02bbb0', layers: Array.from({ length: 6 }, (_, i) => L(i + 1, i + 1, 0, '#1f0341', 1 - i * 0.08)) },
      Neon: { color: '#ffffff', bg: '#0b0016', layers: [L(0, 0, 4, '#ffffff'), L(0, 0, 12, '#ff2bd6'), L(0, 0, 28, '#ff2bd6'), L(0, 0, 50, '#7a3fd6')] },
      Retro: { color: '#fb695f', bg: '#fffbe8', layers: [L(3, 3, 0, '#fcc005'), L(6, 6, 0, '#02bbb0'), L(9, 9, 0, '#481194')] },
      Outline: { color: '#fffbe8', bg: '#fb695f', layers: [L(-2, -2, 0, '#1f0341'), L(2, -2, 0, '#1f0341'), L(-2, 2, 0, '#1f0341'), L(2, 2, 0, '#1f0341')] },
      'Long shadow': { color: '#fffbe8', bg: '#7a3fd6', layers: Array.from({ length: 20 }, (_, i) => L(i + 1, i + 1, 0, '#481194')) },
    };
    const B = bind(st, upd);
    root.append(h.grid(
      h.card(ed, el('div', { class: 'mm-row', style: 'margin-top:12px' }, B.text('text', 'Text'), B.range('size', 'Size', 16, 160, 1, 'px')),
        el('div', { class: 'mm-row' }, B.color('color', 'Text color'), B.color('bg', 'Background')),
        el('div', { class: 'mm-row' }, B.select('font', 'Font', [["'Fredoka', sans-serif", 'Fredoka (rounded)'], ["'Nunito', sans-serif", 'Nunito'], ...webFontStackOpts(), ['Georgia, serif', 'Georgia (serif)'], ['Impact, sans-serif', 'Impact'], ['ui-monospace, monospace', 'Monospace'], ['system-ui, sans-serif', 'System UI']]), B.select('weight', 'Weight', [[400, '400'], [600, '600'], [700, '700'], [900, '900']]))),
      el('div', { style: 'display:flex;flex-direction:column;gap:14px' }, h.card(prev, el('small', { class: 'mm-muted' }, 'Tip: click the preview text to type your own.'), el('div', { style: 'margin-top:8px' }, presetRow(PRESETS, p => { st.color = p.color; st.bg = p.bg; layers.splice(0, layers.length, ...JSON.parse(JSON.stringify(p.layers))); B.sync(); ed.refresh(); upd(); }))), code)));
    upd();
  });

  /* ============ Glassmorphism ============ */
  MM.tool('glassmorphism-generator', (root) => {
    const st = { blur: 14, alpha: 0.22, color: '#ffffff', sat: 160, border: 0.35, radius: 22, shadow: 0.25, scene: 'blobs' };
    const card = el('div', { style: 'width:min(340px,90%);padding:26px;color:#fff' }, el('div', { style: 'font:700 24px var(--display)' }, 'Frosted glass'), el('p', { style: 'margin:6px 0 0' }, 'Anything behind this card is softly blurred, like looking through a frosted window.'));
    const prev = stage(card, { h: 340 });
    const SCENES = {
      blobs: 'radial-gradient(circle at 20% 25%, #fb695f 0 18%, transparent 19%), radial-gradient(circle at 78% 70%, #02bbb0 0 22%, transparent 23%), radial-gradient(circle at 70% 18%, #fcc005 0 12%, transparent 13%), linear-gradient(135deg, #481194, #7a3fd6)',
      sunset: 'linear-gradient(160deg, #ff7e5f, #feb47b 45%, #6a3093)',
      stripes: 'repeating-linear-gradient(45deg, #481194 0 30px, #fcc005 30px 60px)',
      dark: 'radial-gradient(circle at 30% 30%, #7a3fd6 0 20%, transparent 21%), radial-gradient(circle at 75% 65%, #02bbb0 0 15%, transparent 16%), #0b0016',
    };
    const code = codeTabs('Code');
    const upd = () => {
      prev.style.background = SCENES[st.scene];
      const p = Color.parse(st.color) || { r: 255, g: 255, b: 255 };
      const bg = `rgba(${p.r}, ${p.g}, ${p.b}, ${st.alpha})`, bd = `1px solid rgba(255, 255, 255, ${st.border})`, sh = `0 8px 32px rgba(0, 0, 0, ${st.shadow})`, bf = `blur(${st.blur}px) saturate(${st.sat}%)`;
      Object.assign(card.style, { background: bg, border: bd, borderRadius: st.radius + 'px', boxShadow: sh, backdropFilter: bf, webkitBackdropFilter: bf, color: Color.lum(p) > 0.5 && st.alpha > 0.6 ? '#1f0341' : '#fff' });
      const css = `.glass {\n  background: ${bg};\n  border-radius: ${st.radius}px;\n  border: ${bd};\n  box-shadow: ${sh};\n  backdrop-filter: ${bf};\n  -webkit-backdrop-filter: ${bf};\n}`;
      code.set({ CSS: css, Tailwind: [tw('bg', bg), tw('rounded', st.radius + 'px'), tw('border', `rgba(255,255,255,${st.border})`), 'border', tw('shadow', sh), tw('backdrop-blur', st.blur + 'px'), tw('backdrop-saturate', st.sat / 100)].join(' ') });
    };
    const B = bind(st, upd);
    root.append(h.grid(
      h.card(B.range('blur', 'Blur', 0, 40, 1, 'px'), B.range('alpha', 'Transparency (fill opacity)', 0, 1, 0.01), B.range('sat', 'Saturation', 100, 250, 5, '%'), B.range('border', 'Border opacity', 0, 1, 0.01), B.range('radius', 'Corner radius', 0, 60, 1, 'px'), B.range('shadow', 'Shadow strength', 0, 0.8, 0.01),
        el('div', { class: 'mm-row' }, B.color('color', 'Glass tint'), B.select('scene', 'Backdrop', [['blobs', 'Colorful blobs'], ['sunset', 'Sunset'], ['stripes', 'Stripes'], ['dark', 'Night']]))),
      el('div', { style: 'display:flex;flex-direction:column;gap:14px' }, h.card(prev), code)));
    upd();
  });

  /* ============ Neumorphism ============ */
  function shade(hex, amt) { const p = Color.parse(hex); const f = v => clamp(Math.round(v + amt * 255), 0, 255); return Color.hex({ r: f(p.r), g: f(p.g), b: f(p.b) }); }
  MM.tool('neumorphism-generator', (root) => {
    const st = { color: '#e0e5ec', size: 220, radius: 40, distance: 18, intensity: 0.15, blur: 36, shape: 'flat', light: 'tl' };
    const box = el('div');
    const prev = stage(box, { h: 340 });
    const code = codeTabs('Code');
    const upd = () => {
      const dark = shade(st.color, -st.intensity), light = shade(st.color, st.intensity);
      const dir = { tl: [1, 1], tr: [-1, 1], bl: [1, -1], br: [-1, -1] }[st.light];
      const dx = st.distance * dir[0], dy = st.distance * dir[1];
      let bgv = st.color;
      if (st.shape === 'concave') bgv = `linear-gradient(${{ tl: 145, tr: 225, bl: 45, br: 315 }[st.light]}deg, ${shade(st.color, -0.06)}, ${shade(st.color, 0.06)})`;
      if (st.shape === 'convex') bgv = `linear-gradient(${{ tl: 145, tr: 225, bl: 45, br: 315 }[st.light]}deg, ${shade(st.color, 0.06)}, ${shade(st.color, -0.06)})`;
      const inset = st.shape === 'pressed' ? 'inset ' : '';
      const sh = `${inset}${dx}px ${dy}px ${st.blur}px ${dark},\n    ${inset}${-dx}px ${-dy}px ${st.blur}px ${light}`;
      prev.style.background = st.color;
      Object.assign(box.style, { width: st.size + 'px', height: st.size + 'px', borderRadius: st.radius + 'px', background: bgv, boxShadow: sh.replace(/\n\s*/g, ' ') });
      const css = `.neumorphic {\n  border-radius: ${st.radius}px;\n  background: ${bgv};\n  box-shadow: ${sh};\n}`;
      code.set({ CSS: css, Tailwind: [tw('rounded', st.radius + 'px'), tw('bg', bgv), tw('shadow', sh.replace(/\n\s*/g, ' '))].join(' ') });
    };
    const B = bind(st, upd);
    root.append(h.grid(
      h.card(el('div', { class: 'mm-row' }, B.color('color', 'Surface color'), B.select('shape', 'Shape', [['flat', 'Flat'], ['concave', 'Concave'], ['convex', 'Convex'], ['pressed', 'Pressed (inset)']]), B.select('light', 'Light from', [['tl', 'Top left'], ['tr', 'Top right'], ['bl', 'Bottom left'], ['br', 'Bottom right']])),
        B.range('size', 'Size', 60, 300, 1, 'px'), B.range('radius', 'Radius', 0, 150, 1, 'px'), B.range('distance', 'Distance', 1, 50, 1, 'px'), B.range('intensity', 'Intensity', 0.02, 0.4, 0.01), B.range('blur', 'Blur', 0, 100, 1, 'px')),
      el('div', { style: 'display:flex;flex-direction:column;gap:14px' }, h.card(prev), code)),
      h.note('Neumorphism looks best with soft, light-to-mid surface colors. Remember to keep text contrast high for readability.'));
    upd();
  });

  /* ============ Neo-Brutalism ============ */
  MM.tool('neo-brutalism-generator', (root) => {
    const st = { card: '#fffbe8', accent: '#fcc005', ink: '#1f0341', bg: '#a7f3d0', border: 3, sx: 6, sy: 6, radius: 10, hover: 'lift' };
    const uid = 'nb' + Math.random().toString(36).slice(2, 7);
    const styleEl = injectStyle(root, '');
    const card = el('div', { class: uid + '-card', style: 'width:min(340px,92%)' },
      el('div', { style: 'font:700 24px var(--display);margin-bottom:6px' }, 'Bold & blocky'), el('p', { style: 'margin:0 0 14px' }, 'Thick outlines, flat colors and hard shadows. Hover and click the button!'),
      el('input', { class: uid + '-input', placeholder: 'Type here…' }), el('div', { style: 'margin-top:12px' }, el('button', { class: uid + '-btn', type: 'button' }, 'Press me')));
    const prev = stage(card, { h: 340 });
    const code = codeTabs('Code');
    const upd = () => {
      const sh = `${st.sx}px ${st.sy}px 0 ${st.ink}`;
      const hov = { lift: [`translate(-2px, -2px)`, `${st.sx + 2}px ${st.sy + 2}px 0 ${st.ink}`], sink: [`translate(${st.sx / 2}px, ${st.sy / 2}px)`, `${st.sx / 2}px ${st.sy / 2}px 0 ${st.ink}`], none: ['none', sh] }[st.hover];
      const css = `.card {\n  background: ${st.card};\n  color: ${st.ink};\n  border: ${st.border}px solid ${st.ink};\n  border-radius: ${st.radius}px;\n  box-shadow: ${sh};\n  padding: 24px;\n}\n.btn {\n  background: ${st.accent};\n  color: ${st.ink};\n  border: ${st.border}px solid ${st.ink};\n  border-radius: ${st.radius}px;\n  box-shadow: ${sh};\n  padding: 10px 22px;\n  font-weight: 700;\n  cursor: pointer;\n  transition: transform .1s, box-shadow .1s;\n}\n.btn:hover {\n  transform: ${hov[0]};\n  box-shadow: ${hov[1]};\n}\n.btn:active {\n  transform: translate(${st.sx}px, ${st.sy}px);\n  box-shadow: 0 0 0 ${st.ink};\n}\n.input {\n  background: #fff;\n  border: ${st.border}px solid ${st.ink};\n  border-radius: ${st.radius}px;\n  padding: 10px 12px;\n}\n.input:focus {\n  outline: none;\n  box-shadow: ${Math.max(2, st.sx / 2)}px ${Math.max(2, st.sy / 2)}px 0 ${st.ink};\n}`;
      styleEl.textContent = css.replace(/\.(card|btn|input)\b/g, `.${uid}-$1`) + `\n.${uid}-input{width:100%;box-sizing:border-box;font:inherit;color:${st.ink}}`;
      prev.style.background = st.bg;
      code.set({ CSS: css, 'Tailwind (card)': [tw('bg', st.card), tw('text', st.ink), tw('border', st.border + 'px'), tw('border', st.ink), tw('rounded', st.radius + 'px'), tw('shadow', sh), 'p-6'].join(' ') });
    };
    const B = bind(st, upd);
    root.append(h.grid(
      h.card(el('div', { class: 'mm-row' }, B.color('card', 'Card'), B.color('accent', 'Accent')), el('div', { class: 'mm-row' }, B.color('ink', 'Ink (border & shadow)'), B.color('bg', 'Page')),
        B.range('border', 'Border width', 1, 8, 1, 'px'), el('div', { class: 'mm-row' }, B.range('sx', 'Shadow X', -16, 16, 1, 'px'), B.range('sy', 'Shadow Y', -16, 16, 1, 'px')), B.range('radius', 'Radius', 0, 30, 1, 'px'),
        B.select('hover', 'Button hover effect', [['lift', 'Lift up'], ['sink', 'Sink down'], ['none', 'None']])),
      el('div', { style: 'display:flex;flex-direction:column;gap:14px' }, h.card(prev), code)));
    upd();
  });

  /* ============ CSS Button ============ */
  MM.tool('css-button-generator', (root) => {
    useWebFonts();
    const st = { font: 'system-ui, sans-serif', label: 'Click me', style: 'solid', bg: '#7a3fd6', fg: '#ffffff', bg2: '#fb695f', radius: 12, px: 24, py: 12, size: 17, weight: 700, border: 2, hover: 'lift', shadow: true };
    const uid = 'bt' + Math.random().toString(36).slice(2, 7);
    const styleEl = injectStyle(root, '');
    const btn = el('button', { class: uid, type: 'button' });
    const prev = stage(btn, { h: 220 });
    const code = codeTabs('Code');
    const css = () => {
      const p = Color.parse(st.bg), dark = shade(st.bg, -0.12), ink = '#1f0341';
      let base = '', hov = '';
      const common = `  font: ${st.weight} ${st.size}px/1 ${st.font};\n  padding: ${st.py}px ${st.px}px;\n  border-radius: ${st.radius}px;\n  cursor: pointer;\n  transition: transform .15s, box-shadow .15s, background .15s;\n`;
      switch (st.style) {
        case 'solid': base = `  background: ${st.bg};\n  color: ${st.fg};\n  border: none;\n` + (st.shadow ? `  box-shadow: 0 4px 14px rgba(${p.r}, ${p.g}, ${p.b}, 0.4);\n` : ''); hov = `  background: ${dark};\n`; break;
        case 'outline': base = `  background: transparent;\n  color: ${st.bg};\n  border: ${st.border}px solid ${st.bg};\n`; hov = `  background: ${st.bg};\n  color: ${st.fg};\n`; break;
        case 'soft': base = `  background: rgba(${p.r}, ${p.g}, ${p.b}, 0.15);\n  color: ${shade(st.bg, -0.15)};\n  border: none;\n`; hov = `  background: rgba(${p.r}, ${p.g}, ${p.b}, 0.25);\n`; break;
        case 'gradient': base = `  background: linear-gradient(135deg, ${st.bg}, ${st.bg2});\n  color: ${st.fg};\n  border: none;\n` + (st.shadow ? `  box-shadow: 0 6px 18px rgba(${p.r}, ${p.g}, ${p.b}, 0.35);\n` : ''); hov = `  filter: brightness(1.08);\n`; break;
        case 'brutal': base = `  background: ${st.bg};\n  color: ${st.fg};\n  border: ${st.border + 1}px solid ${ink};\n  box-shadow: 4px 4px 0 ${ink};\n`; hov = `  box-shadow: 6px 6px 0 ${ink};\n`; break;
        case 'pill': base = `  background: ${st.bg};\n  color: ${st.fg};\n  border: none;\n  border-radius: 999px;\n`; hov = `  background: ${dark};\n`; break;
        case 'ghost': base = `  background: transparent;\n  color: ${st.bg};\n  border: none;\n`; hov = `  background: rgba(${p.r}, ${p.g}, ${p.b}, 0.1);\n`; break;
      }
      const move = { lift: 'translateY(-2px)', grow: 'scale(1.05)', none: '' }[st.hover];
      if (move) hov += `  transform: ${move};\n`;
      if (st.hover === 'lift' && st.style === 'brutal') hov = `  transform: translate(-2px, -2px);\n  box-shadow: 6px 6px 0 ${ink};\n`;
      const active = st.style === 'brutal' ? `  transform: translate(4px, 4px);\n  box-shadow: 0 0 0 ${ink};\n` : `  transform: translateY(1px) scale(0.98);\n`;
      return `.btn {\n${common.replace(/border-radius: [^;]+;\n/, st.style === 'pill' ? '' : '$&')}${base}}\n.btn:hover {\n${hov}}\n.btn:active {\n${active}}\n.btn:focus-visible {\n  outline: 3px solid ${st.bg2};\n  outline-offset: 3px;\n}`;
    };
    const upd = () => {
      const c = css(); btn.textContent = st.label; btn.className = uid;
      styleEl.textContent = c.replace(/\.btn/g, '.' + uid);
      code.set({ CSS: c, HTML: `<button class="btn" type="button">${h.esc(st.label)}</button>` });
      ctrls.querySelectorAll('[data-for]').forEach(n => (n.style.display = n.dataset.for.split(' ').includes(st.style) ? '' : 'none'));
    };
    const B = bind(st, upd);
    const ctrls = h.card(B.text('label', 'Button text'), B.select('style', 'Style', [['solid', 'Solid'], ['outline', 'Outline'], ['soft', 'Soft tint'], ['gradient', 'Gradient'], ['brutal', 'Neo-brutal'], ['pill', 'Pill'], ['ghost', 'Ghost']]),
      el('div', { class: 'mm-row' }, B.color('bg', 'Main color'), B.color('fg', 'Text color')), el('div', { 'data-for': 'gradient outline solid soft brutal pill ghost' }, B.color('bg2', 'Second color (gradient end & focus ring)')),
      el('div', { class: 'mm-row' }, B.range('px', 'Padding X', 4, 60, 1, 'px'), B.range('py', 'Padding Y', 2, 40, 1, 'px')), el('div', { class: 'mm-row' }, B.range('size', 'Font size', 10, 32, 1, 'px'), B.select('weight', 'Weight', [[400, '400'], [600, '600'], [700, '700'], [800, '800']])),
      B.select('font', 'Font', [['system-ui, sans-serif', 'System UI'], ["'Fredoka', sans-serif", 'Fredoka'], ["'Nunito', sans-serif", 'Nunito'], ...webFontStackOpts()]),
      el('div', { class: 'mm-row' }, B.range('radius', 'Radius', 0, 40, 1, 'px'), el('div', { 'data-for': 'outline brutal' }, B.range('border', 'Border', 1, 6, 1, 'px'))),
      el('div', { class: 'mm-row' }, B.select('hover', 'Hover effect', [['lift', 'Lift'], ['grow', 'Grow'], ['none', 'Color only']]), el('div', { 'data-for': 'solid gradient' }, B.check('shadow', 'Soft shadow'))));
    root.append(h.grid(ctrls, el('div', { style: 'display:flex;flex-direction:column;gap:14px' }, h.card(prev, el('small', { class: 'mm-muted' }, 'Hover, click and Tab to the button to try every state.')), code)));
    upd();
  });

  /* ============ CSS Blob ============ */
  function blobPath(v, W, H) {
    // v: [t1,t2,b1,b2 horizontal %, l1,l2,r1,r2 vertical %] as in border-radius: a% b% c% d% / e% f% g% h%
    const [a, b, c, d, e, f, g, hh] = v;
    const tlh = W * a / 100, trh = W * b / 100, brh = W * c / 100, blh = W * d / 100;
    const tlv = H * e / 100, trv = H * f / 100, brv = H * g / 100, blv = H * hh / 100;
    const r = n => round(n, 1);
    return `M${r(tlh)},0 L${r(W - trh)},0 A${r(trh)},${r(trv)} 0 0 1 ${W},${r(trv)} L${W},${r(H - brv)} A${r(brh)},${r(brv)} 0 0 1 ${r(W - brh)},${H} L${r(blh)},${H} A${r(blh)},${r(blv)} 0 0 1 0,${r(H - blv)} L0,${r(tlv)} A${r(tlh)},${r(tlv)} 0 0 1 ${r(tlh)},0 Z`;
  }
  const blobRadius = v => `${v[0]}% ${v[1]}% ${v[2]}% ${v[3]}% / ${v[4]}% ${v[5]}% ${v[6]}% ${v[7]}%`;
  const randBlob = (k = 1) => { const t = rint(20, 80), bb = rint(20, 80), l = rint(20, 80), r = rint(20, 80); const j = x => clamp(Math.round(50 + (x - 50) * k), 5, 95); return [j(t), 100 - j(t), 100 - j(bb), j(bb), j(l), j(r), 100 - j(r), 100 - j(l)]; };
  MM.tool('css-blob-generator', (root) => {
    const st = { c1: '#7a3fd6', c2: '#fb695f', fill: 'gradient', size: 260, complexity: 1, animate: false, speed: 8 };
    let v = randBlob(), v2 = randBlob(), v3 = randBlob();
    const blob = el('div');
    const prev = stage(blob, { h: 340, style: 'background:' + checker });
    const code = codeTabs('Code', k => k === 'SVG' ? 'blob.svg' : 'blob.css');
    const anim = injectStyle(root, '');
    const fillCSS = () => st.fill === 'gradient' ? `linear-gradient(135deg, ${st.c1}, ${st.c2})` : st.c1;
    const svg = () => { const W = st.size, H = st.size; const grad = st.fill === 'gradient' ? `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${st.c1}"/><stop offset="1" stop-color="${st.c2}"/></linearGradient></defs>` : ''; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${grad}<path d="${blobPath(v, W, H)}" fill="${st.fill === 'gradient' ? 'url(#g)' : st.c1}"/></svg>`; };
    const upd = () => {
      Object.assign(blob.style, { width: st.size + 'px', height: st.size + 'px', background: fillCSS(), borderRadius: blobRadius(v), animation: st.animate ? `mmblob ${st.speed}s ease-in-out infinite` : 'none' });
      const kf = `@keyframes blob-morph {\n  0%, 100% { border-radius: ${blobRadius(v)}; }\n  33% { border-radius: ${blobRadius(v2)}; }\n  66% { border-radius: ${blobRadius(v3)}; }\n}`;
      anim.textContent = kf.replace('blob-morph', 'mmblob');
      const css = `.blob {\n  width: ${st.size}px;\n  height: ${st.size}px;\n  background: ${fillCSS()};\n  border-radius: ${blobRadius(v)};${st.animate ? `\n  animation: blob-morph ${st.speed}s ease-in-out infinite;` : ''}\n}` + (st.animate ? '\n' + kf : '');
      code.set({ CSS: css, Tailwind: [tw('w', st.size + 'px'), tw('h', st.size + 'px'), tw('bg', fillCSS()), tw('rounded', blobRadius(v))].join(' '), SVG: svg() });
    };
    const B = bind(st, upd);
    const regen = () => { v = randBlob(st.complexity); v2 = randBlob(st.complexity); v3 = randBlob(st.complexity); upd(); };
    root.append(h.grid(
      h.card(el('div', { class: 'mm-row' }, h.btn('🎲 New blob', regen, 'primary'), B.check('animate', 'Animate (morph)')), B.select('fill', 'Fill', [['gradient', 'Gradient'], ['solid', 'Solid']]), el('div', { class: 'mm-row' }, B.color('c1', 'Color 1'), B.color('c2', 'Color 2')),
        B.range('size', 'Size', 80, 400, 1, 'px'), B.range('complexity', 'Wobble', 0.2, 1, 0.05), B.range('speed', 'Morph speed (seconds per loop)', 2, 20, 1, 's'),
        el('div', { class: 'mm-row', style: 'margin-top:8px' }, h.btn('Download SVG', () => h.download(svg(), 'blob.svg', 'image/svg+xml')),
          h.btn('Download PNG', async () => { const s = svg(); const c = await svgToCanvas(s.replace(`width="${st.size}" height="${st.size}"`, `width="${st.size * 2}" height="${st.size * 2}"`), st.size * 2, st.size * 2); return canvasDownload(c, 'blob.png'); }))),
      el('div', { style: 'display:flex;flex-direction:column;gap:14px' }, h.card(prev), code)));
    upd();
  });

  /* ============ CSS Noise ============ */
  const noiseSVG = (o, size = 240) => `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><filter id='n'><feTurbulence type='${o.type}' baseFrequency='${o.freq}' numOctaves='${o.oct}' seed='${o.seed}' stitchTiles='stitch'/><feColorMatrix type='saturate' values='${o.color ? 1 : 0}'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='${o.opacity}'/></svg>`;
  const svgURI = s => `url("data:image/svg+xml,${encodeURIComponent(s).replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%3A/g, ':').replace(/%2F/g, '/').replace(/%2C/g, ',').replace(/%3B/g, ';')}")`;
  MM.tool('css-noise-generator', (root) => {
    const st = { base: '#7a3fd6', type: 'fractalNoise', freq: 0.8, oct: 4, opacity: 0.45, seed: 1, color: false, blend: 'overlay', gradient: true, base2: '#fb695f' };
    const box = el('div', { style: 'width:100%;height:100%;position:absolute;inset:0' });
    const prev = stage(box, { h: 320 });
    const code = codeTabs('Code');
    const upd = () => {
      const uri = svgURI(noiseSVG(st));
      const bgc = st.gradient ? `linear-gradient(135deg, ${st.base}, ${st.base2})` : st.base;
      Object.assign(box.style, { backgroundColor: st.base, backgroundImage: `${uri}, ${bgc.startsWith('linear') ? bgc : 'none'}`, backgroundBlendMode: `${st.blend}, normal` });
      const css = `.grain {\n  background-color: ${st.base};\n  background-image: ${uri}${st.gradient ? `,\n    ${bgc}` : ''};\n  background-blend-mode: ${st.blend}${st.gradient ? ', normal' : ''};\n}`;
      code.set({ CSS: css, 'SVG file': noiseSVG(st).replace(/'/g, '"') });
    };
    const B = bind(st, upd);
    root.append(h.grid(
      h.card(el('div', { class: 'mm-row' }, B.color('base', 'Base color'), B.check('gradient', 'Gradient')), B.color('base2', 'Gradient end'), B.select('type', 'Noise type', [['fractalNoise', 'Fractal (soft grain)'], ['turbulence', 'Turbulence (streaky)']]),
        B.range('freq', 'Grain size (frequency)', 0.1, 2, 0.05), B.range('oct', 'Detail (octaves)', 1, 8, 1), B.range('opacity', 'Strength', 0, 1, 0.01), B.select('blend', 'Blend mode', ['overlay', 'soft-light', 'multiply', 'screen', 'normal']),
        el('div', { class: 'mm-row' }, B.check('color', 'Colored noise'), h.btn('🎲 New seed', () => { st.seed = rint(1, 9999); upd(); })),
        el('div', { class: 'mm-row', style: 'margin-top:8px' }, h.btn('Download SVG', () => h.download(noiseSVG(st).replace(/'/g, '"'), 'noise.svg', 'image/svg+xml')),
          h.btn('Download PNG (1024px)', async () => { const s = noiseSVG(st, 1024).replace(/'/g, '"'); const c = await svgToCanvas(s, 1024, 1024); return canvasDownload(c, 'noise.png'); }))),
      el('div', { style: 'display:flex;flex-direction:column;gap:14px' }, h.card(prev), code)),
      h.note('The grain is a tiny inline SVG (feTurbulence), so it costs well under 1 KB and stays sharp on every screen.'));
    upd();
  });

  /* ============ clamp() and responsive font ============ */
  function clampCalc(minS, maxS, minV, maxV, root, unit) {
    const slope = (maxS - minS) / (maxV - minV), icpt = minS - slope * minV;
    const u = x => unit === 'rem' ? round(x / root, 4) + 'rem' : round(x, 3) + 'px';
    const pref = `${u(icpt)} + ${round(slope * 100, 4)}vw`;
    return { slope, icpt, css: `clamp(${u(Math.min(minS, maxS))}, ${pref}, ${u(Math.max(minS, maxS))})`, at: vw => clamp(icpt + slope * vw, Math.min(minS, maxS), Math.max(minS, maxS)) };
  }
  MM.tool('clamp-generator', (root) => {
    const st = { minS: 18, maxS: 40, minV: 375, maxV: 1440, root: 16, unit: 'rem', prop: 'font-size', test: 800 };
    const sample = el('div', { style: 'font-family:var(--display);font-weight:700;line-height:1.1;overflow-wrap:anywhere' }, 'Fluid and fabulous');
    const info = el('div', { class: 'mm-out mm-mono' });
    const testOut = el('div', { class: 'mm-muted' });
    const code = codeTabs('Code');
    const bar = el('div', { style: 'height:16px;background:var(--teal);border-radius:6px;border:2px solid var(--line)' });
    const upd = () => {
      if (st.maxV <= st.minV) { info.textContent = 'The maximum viewport must be wider than the minimum viewport.'; return; }
      const r = clampCalc(st.minS, st.maxS, st.minV, st.maxV, st.root, st.unit);
      code.set({ CSS: `${st.prop}: ${r.css};`, 'CSS variable': `--fluid: ${r.css};`, Tailwind: tw(st.prop === 'font-size' ? 'text' : st.prop === 'padding' ? 'p' : st.prop === 'gap' ? 'gap' : st.prop === 'width' ? 'w' : 'm', r.css) });
      info.textContent = `slope      = (max − min) / (maxVW − minVW) = (${st.maxS} − ${st.minS}) / (${st.maxV} − ${st.minV}) = ${round(r.slope, 5)}\nintercept  = min − slope × minVW = ${st.minS} − ${round(r.slope, 5)} × ${st.minV} = ${round(r.icpt, 3)}px\npreferred  = intercept + slope × 100vw = ${round(r.icpt, 3)}px + ${round(r.slope * 100, 4)}vw\n${st.unit === 'rem' ? `rem values = px ÷ ${st.root}` : ''}`;
      const px = r.at(st.test);
      testOut.textContent = `At a ${st.test}px wide screen: ${round(px, 2)}px`;
      if (st.prop === 'font-size') { sample.style.fontSize = px + 'px'; bar.style.width = '0'; bar.style.display = 'none'; sample.style.display = ''; }
      else { sample.style.display = 'none'; bar.style.display = ''; bar.style.width = Math.min(100, px / Math.max(st.maxS, st.minS) * 100) + '%'; }
    };
    const B = bind(st, upd);
    root.append(h.grid(
      h.card(B.select('prop', 'CSS property', ['font-size', 'padding', 'margin', 'gap', 'width']), el('div', { class: 'mm-row' }, B.num('minS', 'Min size (px)'), B.num('maxS', 'Max size (px)')),
        el('div', { class: 'mm-row' }, B.num('minV', 'Min viewport (px)'), B.num('maxV', 'Max viewport (px)')), el('div', { class: 'mm-row' }, B.select('unit', 'Output unit', ['rem', 'px']), B.num('root', 'Root font size (px)'))),
      el('div', { style: 'display:flex;flex-direction:column;gap:14px' }, code, h.section('Try it', B.range('test', 'Pretend screen width', 280, 1920, 1, 'px'), testOut, el('div', { style: 'margin-top:8px' }, sample, bar)))),
      h.section('How it is worked out', info));
    upd();
  });

  MM.tool('responsive-font-calculator', (root) => {
    const st = { minV: 360, maxV: 1280, root: 16, ratioMin: 1.2, ratioMax: 1.333, baseMin: 16, baseMax: 19, test: 800 };
    const roles = [['h1', 4], ['h2', 3], ['h3', 2], ['h4', 1], ['body', 0], ['small', -1]];
    const tbl = el('div'); const code = codeTabs('Code'); const prev = el('div', { style: 'display:grid;gap:6px' });
    const upd = () => {
      if (st.maxV <= st.minV) return;
      const rows = roles.map(([n, step]) => { const mn = st.baseMin * st.ratioMin ** step, mx = st.baseMax * st.ratioMax ** step; return [n, mn, mx, clampCalc(mn, mx, st.minV, st.maxV, st.root, 'rem')]; });
      tbl.innerHTML = ''; tbl.append(h.table(['Role', `At ${st.minV}px`, `At ${st.test}px`, `At ${st.maxV}px`, 'clamp()'], rows.map(([n, mn, mx, r]) => [n, round(mn, 1) + 'px', round(r.at(st.test), 1) + 'px', round(mx, 1) + 'px', r.css])));
      prev.innerHTML = '';
      rows.forEach(([n, , , r]) => prev.append(el('div', { style: `font-size:${r.at(st.test)}px;line-height:1.2;font-family:${n === 'body' || n === 'small' ? 'var(--font)' : 'var(--display)'};font-weight:${n.startsWith('h') ? 700 : 400}` }, n === 'body' ? 'Body text that reads comfortably on every screen.' : n === 'small' ? 'Small print and captions' : `${n.toUpperCase()} heading`)));
      code.set({ 'CSS variables': ':root {\n' + rows.map(([n, , , r]) => `  --fs-${n}: ${r.css};`).join('\n') + '\n}\n\n' + rows.map(([n]) => `${n === 'body' ? 'body' : n === 'small' ? 'small' : n} { font-size: var(--fs-${n}); }`).join('\n'), Tailwind: 'fontSize: {\n' + rows.map(([n, , , r]) => `  '${n}': '${r.css}',`).join('\n') + '\n}' });
    };
    const B = bind(st, upd);
    const RATIOS = [[1.067, '1.067 Minor second'], [1.125, '1.125 Major second'], [1.2, '1.2 Minor third'], [1.25, '1.25 Major third'], [1.333, '1.333 Perfect fourth'], [1.414, '1.414 Augmented fourth'], [1.5, '1.5 Perfect fifth'], [1.618, '1.618 Golden ratio']];
    root.append(h.grid(
      h.card(el('div', { class: 'mm-row' }, B.num('baseMin', 'Body size on phones (px)'), B.num('baseMax', 'Body size on desktops (px)')), el('div', { class: 'mm-row' }, B.select('ratioMin', 'Scale on phones', RATIOS), B.select('ratioMax', 'Scale on desktops', RATIOS)),
        el('div', { class: 'mm-row' }, B.num('minV', 'Phone width (px)'), B.num('maxV', 'Desktop width (px)'), B.num('root', 'Root size (px)'))),
      h.section('Preview', B.range('test', 'Pretend screen width', 320, 1920, 1, 'px'), prev)), tbl, code);
    upd();
  });

  /* ============ Type Scale ============ */
  MM.tool('type-scale', (root) => {
    useWebFonts();
    const st = { base: 16, ratio: 1.25, up: 6, down: 2, root: 16, font: "'Fredoka', sans-serif", text: 'The quick brown fox', lh: 1.2 };
    const list = el('div', { style: 'display:grid;gap:4px;overflow:auto' });
    const code = codeTabs('Code');
    const upd = () => {
      const steps = []; for (let i = st.up; i >= -st.down; i--) steps.push([i, st.base * st.ratio ** i]);
      list.innerHTML = '';
      steps.forEach(([i, px]) => list.append(el('div', { style: 'display:flex;gap:14px;align-items:baseline;border-bottom:1px dashed var(--soft);padding:4px 0' },
        el('code', { style: 'flex:none;width:130px;font-size:12px', class: 'mm-muted' }, `step ${i} · ${round(px, 2)}px · ${round(px / st.root, 3)}rem`), el('span', { style: `font-family:${st.font};font-size:${px}px;line-height:${st.lh};white-space:nowrap` }, st.text))));
      const name = i => i === 0 ? 'base' : i > 0 ? `${i}` : `n${-i}`;
      code.set({
        'CSS variables': ':root {\n' + steps.map(([i, px]) => `  --step-${name(i)}: ${round(px / st.root, 4)}rem; /* ${round(px, 2)}px */`).join('\n') + '\n}',
        'SCSS map': '$type-scale: (\n' + steps.map(([i, px]) => `  "${name(i)}": ${round(px / st.root, 4)}rem,`).join('\n') + '\n);',
        Tailwind: 'fontSize: {\n' + steps.map(([i, px]) => `  '${name(i)}': ['${round(px / st.root, 4)}rem', { lineHeight: '${st.lh}' }],`).join('\n') + '\n}',
      });
    };
    const B = bind(st, upd);
    root.append(h.card(el('div', { class: 'mm-row' }, B.num('base', 'Base size (px)', { min: 4 }), B.select('ratio', 'Ratio', [[1.067, 'Minor second · 1.067'], [1.125, 'Major second · 1.125'], [1.2, 'Minor third · 1.2'], [1.25, 'Major third · 1.25'], [1.333, 'Perfect fourth · 1.333'], [1.414, 'Augmented fourth · 1.414'], [1.5, 'Perfect fifth · 1.5'], [1.618, 'Golden ratio · 1.618'], [2, 'Octave · 2']]),
      B.range('up', 'Steps up', 0, 10, 1), B.range('down', 'Steps down', 0, 5, 1)),
      el('div', { class: 'mm-row' }, B.text('text', 'Sample text'), B.select('font', 'Font', [["'Fredoka', sans-serif", 'Fredoka'], ["'Nunito', sans-serif", 'Nunito'], ...webFontStackOpts(), ['Georgia, serif', 'Georgia'], ['system-ui, sans-serif', 'System UI'], ['ui-monospace, monospace', 'Monospace']]), B.num('lh', 'Line height', { step: 0.05 }), B.num('root', 'Root size (px)'))),
      h.card(list), code);
    upd();
  });

  /* ============ Spacing ============ */
  MM.tool('spacing-calculator', (root) => {
    const st = { base: 4, root: 16, scale: 'tailwind', prefix: 'space', px: 24 };
    const SCALES = {
      tailwind: [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24],
      linear: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      tshirt: [['3xs', 0.5], ['2xs', 1], ['xs', 2], ['sm', 3], ['md', 4], ['lg', 6], ['xl', 8], ['2xl', 12], ['3xl', 16], ['4xl', 24]],
      fibonacci: [1, 2, 3, 5, 8, 13, 21, 34],
      double: [1, 2, 4, 8, 16, 32, 64],
    };
    const tbl = el('div'); const code = codeTabs('Code');
    const conv = el('div', { class: 'mm-muted', style: 'font-weight:700' });
    const upd = () => {
      const items = SCALES[st.scale].map(x => Array.isArray(x) ? x : [String(x).replace('.', '_'), x]).map(([n, m]) => [n, m * st.base]);
      tbl.innerHTML = '';
      tbl.append(h.table(['Token', 'px', 'rem', 'Visual'], items.map(([n, px]) => [`--${st.prefix}-${n}`, px, round(px / st.root, 4), el('div', { style: `height:14px;width:${Math.min(px, 400)}px;background:var(--purple-l);border-radius:3px` })])));
      code.set({
        'CSS variables': ':root {\n' + items.map(([n, px]) => `  --${st.prefix}-${n}: ${round(px / st.root, 4)}rem; /* ${px}px */`).join('\n') + '\n}',
        Tailwind: 'spacing: {\n' + items.map(([n, px]) => `  '${String(n).replace('_', '.')}': '${round(px / st.root, 4)}rem',`).join('\n') + '\n}',
        JSON: JSON.stringify(Object.fromEntries(items.map(([n, px]) => [n, { px, rem: round(px / st.root, 4) }])), null, 2),
      });
      conv.textContent = `${st.px}px = ${round(st.px / st.root, 4)}rem  ·  ${round(st.px / st.base, 3)} × base unit`;
    };
    const B = bind(st, upd);
    root.append(h.card(el('div', { class: 'mm-row' }, B.num('base', 'Base unit (px)', { min: 1 }), B.num('root', 'Root font size (px)', { min: 1 }), B.select('scale', 'Scale', [['tailwind', 'Tailwind-style'], ['linear', 'Linear (1×, 2×, 3×…)'], ['tshirt', 'T-shirt sizes'], ['fibonacci', 'Fibonacci'], ['double', 'Doubling']]), B.text('prefix', 'Token prefix')),
      el('div', { class: 'mm-row', style: 'margin-top:10px;align-items:center' }, B.num('px', 'Quick convert (px)'), conv)), tbl, code);
    upd();
  });

  /* ============ px ⇄ rem / em ============ */
  MM.tool('px-to-rem', (root) => {
    const st = { root: 16, parent: 16 };
    const px = h.num({ value: 24 }), rem = h.num({ value: 1.5 }), em = h.num({ value: 1.5 });
    const from = src => {
      let p = +px.value; if (src === 'rem') p = +rem.value * st.root; if (src === 'em') p = +em.value * st.parent;
      if (!isFinite(p)) return;
      if (src !== 'px') px.value = round(p, 4); if (src !== 'rem') rem.value = round(p / st.root, 4); if (src !== 'em') em.value = round(p / st.parent, 4);
      drawTable();
    };
    px.oninput = () => from('px'); rem.oninput = () => from('rem'); em.oninput = () => from('em');
    const tbl = el('div');
    const drawTable = () => { tbl.innerHTML = ''; tbl.append(h.table(['px', 'rem', 'em (parent ' + st.parent + 'px)'], [1, 2, 4, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72, 96, 128].map(p => [p, round(p / st.root, 4), round(p / st.parent, 4)]))); };
    const cssIn = h.textarea({ value: '.card {\n  padding: 24px 32px;\n  font-size: 18px;\n  border: 1px solid #ccc;\n  margin-bottom: 40px;\n}', rows: 8 });
    const skip1 = h.check('Keep 1px values (hairline borders)', true);
    const target = h.select([['rem', 'rem'], ['em', 'em']], 'rem');
    const cssOut = codeBox('Converted CSS');
    const conv = () => { const div = target.value === 'rem' ? st.root : st.parent; cssOut.set(cssIn.value.replace(/(-?\d*\.?\d+)px\b/g, (m, n) => (skip1.input.checked && Math.abs(+n) <= 1) ? m : (+n === 0 ? '0' : round(+n / div, 4) + target.value))); };
    cssIn.oninput = h.debounce(conv, 150); skip1.input.onchange = conv; target.onchange = conv;
    const B = bind(st, () => { from('px'); conv(); });
    root.append(h.grid(h.card(el('div', { class: 'mm-row' }, B.num('root', 'Root (html) font size, px'), B.num('parent', 'Parent font size, px (for em)')),
      el('div', { class: 'mm-row', style: 'margin-top:12px' }, h.field('Pixels', px), h.field('rem', rem), h.field('em', em)), el('small', { class: 'mm-muted' }, 'Type in any box and the others follow. rem = px ÷ root size; em = px ÷ parent size.')), tbl),
      h.section('Convert a whole stylesheet', el('div', { class: 'mm-row' }, h.field('Convert px to', target), skip1), cssIn), cssOut);
    from('px'); conv();
  });

  /* ============ Viewport units ============ */
  MM.tool('viewport-calculator', (root) => {
    const st = { w: 1440, h: 900, value: 50, unit: 'vw', px: 320 };
    const res = el('div', { class: 'mm-big' }); const res2 = el('div'); const tbl = el('div');
    const DEV = [['1440x900', 'Laptop 1440×900'], ['1920x1080', 'Desktop 1920×1080'], ['1280x800', 'Small laptop 1280×800'], ['768x1024', 'Tablet 768×1024'], ['390x844', 'Phone 390×844'], ['360x800', 'Android 360×800'], ['2560x1440', 'QHD 2560×1440']];
    const dev = h.select([['', 'Device preset…'], ...DEV], '');
    const upd = () => {
      const u = { vw: st.w / 100, vh: st.h / 100, vmin: Math.min(st.w, st.h) / 100, vmax: Math.max(st.w, st.h) / 100 };
      res.textContent = `${st.value}${st.unit} = ${round(st.value * u[st.unit], 2)}px`;
      res2.innerHTML = ''; res2.append(h.table(['Unit', `${st.px}px equals`], Object.keys(u).map(k => [k, round(st.px / u[k], 4) + k])));
      tbl.innerHTML = ''; tbl.append(h.table(['Value', 'vw', 'vh', 'vmin', 'vmax'], [1, 5, 10, 25, 33.33, 50, 75, 100].map(v => [v, ...Object.values(u).map(x => round(v * x, 1) + 'px')])));
    };
    dev.onchange = () => { if (dev.value) { const [w, hh] = dev.value.split('x').map(Number); st.w = w; st.h = hh; B.sync(); upd(); } };
    const B = bind(st, upd);
    root.append(h.card(el('div', { class: 'mm-row' }, B.num('w', 'Viewport width (px)'), B.num('h', 'Viewport height (px)'), h.field('Preset', dev))),
      h.grid(h.section('Viewport units → pixels', el('div', { class: 'mm-row' }, B.num('value', 'Value'), B.select('unit', 'Unit', ['vw', 'vh', 'vmin', 'vmax'])), res),
        h.section('Pixels → viewport units', B.num('px', 'Pixels'), res2)), h.section('Quick reference', tbl),
      h.note('Mobile browsers show and hide their toolbars, so 100vh can be taller than what is visible. Use svh/dvh for "small" and "dynamic" viewport heights.'));
    upd();
  });

  /* ============ 8px Grid ============ */
  MM.tool('grid-calculator', (root) => {
    const st = { grid: 8, values: '13, 22, 37, 50, 75, 103', container: 1200, cols: 12, gutter: 24, margin: 32 };
    const out = el('div'); const lay = el('div'); const viz = el('div', { style: 'display:flex;border:2px solid var(--line);border-radius:8px;overflow:hidden;height:60px;background:var(--field)' });
    const upd = () => {
      const g = st.grid || 8; const vals = st.values.split(/[\s,;]+/).map(Number).filter(n => isFinite(n) && String(n) !== '');
      out.innerHTML = '';
      out.append(h.table(['Value', 'Round down', 'Nearest', 'Round up', 'Grid units'], vals.map(v => [v, Math.floor(v / g) * g, Math.round(v / g) * g, Math.ceil(v / g) * g, round(v / g, 2)])));
      const inner = st.container - 2 * st.margin, col = (inner - st.gutter * (st.cols - 1)) / st.cols;
      lay.innerHTML = '';
      lay.append(h.stats([['Column width', round(col, 2) + 'px'], ['Snapped to grid', Math.round(col / g) * g + 'px'], ['Content width', inner + 'px'], ['Gutter on grid?', st.gutter % g === 0 ? 'Yes ✅' : 'No ⚠️']]));
      viz.innerHTML = ''; viz.style.padding = `0 ${st.margin / st.container * 100}%`; viz.style.gap = `${st.gutter / st.container * 100}%`;
      for (let i = 0; i < Math.min(st.cols, 48); i++) viz.append(el('div', { style: 'flex:1;background:color-mix(in srgb, var(--coral) 45%, transparent)' }));
    };
    const B = bind(st, upd);
    const mult = el('div', { class: 'mm-row', style: 'gap:6px' });
    const drawMult = () => { mult.innerHTML = ''; for (let i = 1; i <= 16; i++) mult.append(el('span', { class: 'mm-btn small', style: 'cursor:default' }, i * st.grid + 'px')); };
    root.append(h.card(el('div', { class: 'mm-row' }, B.num('grid', 'Grid size (px)', { min: 1 }), B.text('values', 'Sizes to snap (comma separated)'))), out,
      h.section('Multiples of the grid', mult),
      h.section('Column layout', el('div', { class: 'mm-row' }, B.num('container', 'Container width'), B.num('cols', 'Columns', { min: 1 }), B.num('gutter', 'Gutter'), B.num('margin', 'Outer margin')), el('div', { style: 'margin:10px 0' }, viz), lay));
    const oldUpd = upd; B.sync(); oldUpd(); drawMult();
    root.addEventListener('input', () => drawMult());
  });

  /* ============ Golden Ratio ============ */
  MM.tool('golden-ratio', (root) => {
    const PHI = (1 + Math.sqrt(5)) / 2;
    const st = { n: 960, base: 16 };
    const stats = el('div'); const viz = el('div'); const scale = el('div'); const code = codeBox('Golden type scale (CSS)');
    const upd = () => {
      const a = st.n / PHI, b = st.n - a;
      stats.innerHTML = ''; stats.append(h.stats([['Larger part (n ÷ φ)', round(a, 2)], ['Smaller part (n − larger)', round(b, 2)], ['n × φ', round(st.n * PHI, 2)], ['n ÷ φ²', round(st.n / PHI / PHI, 2)]]),
        el('p', { class: 'mm-muted' }, `φ = (1 + √5) ÷ 2 ≈ ${PHI.toFixed(6)}. For a ${st.n}px layout: a ${round(a)}px main column and a ${round(b)}px sidebar.`));
      // spiral visual
      let x = 0, y = 0, w = 400, hh = 400 / PHI; let s = '', dir = 0; const rects = [];
      for (let i = 0; i < 9; i++) {
        const sq = Math.min(w, hh);
        let r;
        if (dir === 0) { r = [x, y, sq]; x += sq; w -= sq; }
        else if (dir === 1) { r = [x, y, sq]; y += sq; hh -= sq; }
        else if (dir === 2) { r = [x + w - sq, y, sq]; w -= sq; }
        else { r = [x, y + hh - sq, sq]; hh -= sq; }
        rects.push([r, dir]); dir = (dir + 1) % 4;
      }
      const cols = ['#fcc005', '#02bbb0', '#fb695f', '#7a3fd6'];
      rects.forEach(([[rx, ry, sq], d], i) => {
        s += `<rect x="${rx}" y="${ry}" width="${sq}" height="${sq}" fill="${cols[i % 4]}" fill-opacity=".55" stroke="#1f0341" stroke-width="1.5"/>`;
        const arc = [[rx + sq, ry + sq, rx, ry + sq, rx + sq, ry], [rx, ry + sq, rx, ry, rx + sq, ry + sq], [rx, ry, rx + sq, ry, rx, ry + sq], [rx + sq, ry, rx + sq, ry + sq, rx, ry]][d];
        s += `<path d="M${arc[2]},${arc[3]} A${sq},${sq} 0 0 1 ${arc[4]},${arc[5]}" fill="none" stroke="#1f0341" stroke-width="2.5"/>`;
      });
      viz.innerHTML = `<svg viewBox="-2 -2 404 ${400 / PHI + 4}" style="width:100%;max-width:520px;display:block;margin:auto">${s}</svg>`;
      const steps = [-2, -1, 0, 1, 2, 3, 4].map(i => [i, st.base * PHI ** i]);
      scale.innerHTML = ''; steps.slice().reverse().forEach(([i, px]) => scale.append(el('div', { style: `font-size:${Math.min(px, 120)}px;font-family:var(--display);line-height:1.15;white-space:nowrap;overflow:hidden` }, `${round(px, 1)}px Golden`)));
      code.set(':root {\n' + steps.map(([i, px]) => `  --golden-${i < 0 ? 'n' + -i : i}: ${round(px / 16, 4)}rem; /* ${round(px, 2)}px */`).join('\n') + '\n}');
    };
    const B = bind(st, upd);
    root.append(h.grid(h.card(B.num('n', 'Size to split (px or any unit)'), stats), h.card(viz)), h.section('Golden type scale', B.num('base', 'Base font size (px)'), scale), code);
    upd();
  });

  /* ============ CSS Pattern (pure CSS) ============ */
  function cssPattern(k, fg, bg, s, t) {
    const hs = s / 2;
    switch (k) {
      case 'dots': return { bg, img: `radial-gradient(circle, ${fg} ${t}px, transparent ${t + 0.5}px)`, size: `${s}px ${s}px` };
      case 'polka': return { bg, img: `radial-gradient(circle, ${fg} ${t}px, transparent ${t + 0.5}px), radial-gradient(circle, ${fg} ${t}px, transparent ${t + 0.5}px)`, size: `${s}px ${s}px`, pos: `0 0, ${hs}px ${hs}px` };
      case 'checker': return { bg, img: `repeating-conic-gradient(${fg} 0 25%, ${bg} 0 50%)`, size: `${s}px ${s}px` };
      case 'stripes': return { bg, img: `repeating-linear-gradient(90deg, ${fg} 0 ${t}px, transparent ${t}px ${s}px)` };
      case 'hstripes': return { bg, img: `repeating-linear-gradient(0deg, ${fg} 0 ${t}px, transparent ${t}px ${s}px)` };
      case 'diagonal': return { bg, img: `repeating-linear-gradient(45deg, ${fg} 0 ${t}px, transparent ${t}px ${s}px)` };
      case 'grid': return { bg, img: `linear-gradient(${fg} ${t}px, transparent ${t}px), linear-gradient(90deg, ${fg} ${t}px, transparent ${t}px)`, size: `${s}px ${s}px` };
      case 'graph': return { bg, img: `linear-gradient(${fg} 2px, transparent 2px), linear-gradient(90deg, ${fg} 2px, transparent 2px), linear-gradient(color-mix(in srgb, ${fg} 45%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, ${fg} 45%, transparent) 1px, transparent 1px)`, size: `${s * 5}px ${s * 5}px, ${s * 5}px ${s * 5}px, ${s}px ${s}px, ${s}px ${s}px` };
      case 'zigzag': return { bg, img: `linear-gradient(135deg, ${fg} 25%, transparent 25%) -${hs}px 0, linear-gradient(225deg, ${fg} 25%, transparent 25%) -${hs}px 0, linear-gradient(315deg, ${fg} 25%, transparent 25%), linear-gradient(45deg, ${fg} 25%, transparent 25%)`, size: `${s}px ${s}px`, inlinePos: true };
      case 'diamonds': return { bg, img: `linear-gradient(135deg, ${fg} 25%, transparent 25%) ${hs}px 0, linear-gradient(225deg, ${fg} 25%, transparent 25%) ${hs}px 0, linear-gradient(315deg, ${fg} 25%, transparent 25%), linear-gradient(45deg, ${fg} 25%, transparent 25%)`, size: `${s}px ${s}px`, inlinePos: true };
      case 'triangles': return { bg, img: `linear-gradient(45deg, ${fg} 50%, transparent 50%)`, size: `${s}px ${s}px` };
      case 'cross': return { bg, img: `linear-gradient(${fg} ${t}px, transparent ${t}px) 0 ${hs - t / 2}px / ${s}px ${s}px, linear-gradient(90deg, ${fg} ${t}px, transparent ${t}px) ${hs - t / 2}px 0 / ${s}px ${s}px`, inlineAll: true };
      case 'waves': return { bg, img: `radial-gradient(circle at 100% 50%, transparent ${s * 0.2}px, ${fg} ${s * 0.2 + 0.5}px ${s * 0.3}px, transparent ${s * 0.3 + 0.5}px) 0 0 / ${s}px ${s}px, radial-gradient(circle at 0 50%, transparent ${s * 0.2}px, ${fg} ${s * 0.2 + 0.5}px ${s * 0.3}px, transparent ${s * 0.3 + 0.5}px) ${hs}px ${hs}px / ${s}px ${s}px`, inlineAll: true };
      case 'circles': return { bg, img: `repeating-radial-gradient(circle at 0 0, transparent 0, ${bg} ${s / 2}px), repeating-linear-gradient(${fg}, color-mix(in srgb, ${fg} 70%, ${bg}))`, inlineAll: false };
      case 'boxes': return { bg, img: `linear-gradient(${fg} ${t}px, transparent ${t}px), linear-gradient(90deg, ${fg} ${t}px, transparent ${t}px), linear-gradient(${fg} ${t / 2}px, transparent ${t / 2}px), linear-gradient(90deg, ${fg} ${t / 2}px, ${bg} ${t / 2}px)`, size: `${s}px ${s}px, ${s}px ${s}px, ${hs}px ${hs}px, ${hs}px ${hs}px` };
    }
  }
  MM.tool('css-pattern-generator', (root) => {
    const st = { kind: 'polka', fg: '#7a3fd6', bg: '#fffbe8', size: 32, thick: 4 };
    const box = el('div', { style: 'position:absolute;inset:0' });
    const prev = stage(box, { h: 320 });
    const code = codeTabs('Code');
    const gallery = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px' });
    const KINDS = [['dots', 'Dots'], ['polka', 'Polka'], ['checker', 'Checkerboard'], ['stripes', 'Vertical stripes'], ['hstripes', 'Horizontal stripes'], ['diagonal', 'Diagonal stripes'], ['grid', 'Grid lines'], ['graph', 'Graph paper'], ['zigzag', 'Zigzag'], ['diamonds', 'Diamonds'], ['triangles', 'Triangles'], ['cross', 'Plus signs'], ['waves', 'Waves'], ['circles', 'Ripples'], ['boxes', 'Boxes']];
    const decl = p => {
      const lines = [`background-color: ${p.bg};`];
      if (p.inlineAll || p.inlinePos) lines.push(`background: ${p.img.split(/,\s*(?=(?:linear|radial|repeating|conic))/).join(',\n    ')}${p.inlinePos ? '' : ''};`, `background-color: ${p.bg};`);
      else lines.push(`background-image: ${p.img.split(/,\s*(?=(?:linear|radial|repeating|conic))/).join(',\n    ')};`);
      if (p.size) lines.push(`background-size: ${p.size};`);
      if (p.pos) lines.push(`background-position: ${p.pos};`);
      return lines;
    };
    const applyTo = (node, p) => { node.removeAttribute('style'); node.style.cssText = (node === box ? 'position:absolute;inset:0;' : node.dataset.base) + decl(p).join(''); };
    const upd = () => {
      const p = cssPattern(st.kind, st.fg, st.bg, st.size, st.thick);
      applyTo(box, p);
      const lines = decl(p);
      code.set({ CSS: `.pattern {\n  ${lines.join('\n  ')}\n}` });
      gallery.querySelectorAll('button').forEach(b => { const q = cssPattern(b.dataset.k, st.fg, st.bg, 16, 2); applyTo(b, q); b.style.outline = b.dataset.k === st.kind ? '4px solid var(--gold)' : ''; });
    };
    KINDS.forEach(([k, n]) => { const b = el('button', { title: n, 'data-k': k, onclick: () => { st.kind = k; B.sync(); upd(); } }); b.dataset.base = 'width:100%;height:64px;border:2px solid var(--line);border-radius:10px;cursor:pointer;'; gallery.append(el('div', { style: 'text-align:center;font-size:12px' }, b, el('div', null, n))); b.style.width = '100%'; });
    const B = bind(st, upd);
    root.append(h.grid(h.card(B.select('kind', 'Pattern', KINDS), el('div', { class: 'mm-row' }, B.color('fg', 'Pattern color'), B.color('bg', 'Background')), B.range('size', 'Tile size', 8, 120, 1, 'px'), B.range('thick', 'Line / dot size', 1, 30, 1, 'px')),
      el('div', { style: 'display:flex;flex-direction:column;gap:14px' }, h.card(prev), code)), h.section('All patterns', gallery),
      h.note('These are made only from CSS gradients: no images, nothing to download, and they scale perfectly.'));
    upd();
  });

  /* ============ Fonts ============ */
  const FONT_CANDIDATES = ['Arial', 'Arial Black', 'Helvetica', 'Helvetica Neue', 'Verdana', 'Tahoma', 'Trebuchet MS', 'Segoe UI', 'Calibri', 'Candara', 'Corbel', 'Gill Sans', 'Optima', 'Futura', 'Avenir', 'Avenir Next', 'Lucida Grande', 'Franklin Gothic Medium', 'Century Gothic', 'Ubuntu', 'Cantarell', 'Noto Sans', 'DejaVu Sans', 'Liberation Sans', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Inter', 'SF Pro Display',
    'Georgia', 'Times New Roman', 'Times', 'Palatino', 'Palatino Linotype', 'Book Antiqua', 'Garamond', 'Baskerville', 'Didot', 'Cambria', 'Constantia', 'Hoefler Text', 'Charter', 'Rockwell', 'Noto Serif', 'DejaVu Serif', 'Liberation Serif', 'Bookman Old Style', 'Merriweather',
    'Courier New', 'Consolas', 'Menlo', 'Monaco', 'Lucida Console', 'Cascadia Code', 'DejaVu Sans Mono', 'Liberation Mono', 'Ubuntu Mono', 'Fira Code', 'SF Mono',
    'Impact', 'Comic Sans MS', 'Brush Script MT', 'Papyrus', 'Copperplate', 'Bradley Hand', 'Marker Felt', 'Chalkboard', 'Snell Roundhand', 'Segoe Print', 'Segoe Script'];
  let installedCache = null;
  function installedFonts() {
    if (installedCache) return installedCache;
    const ctx = document.createElement('canvas').getContext('2d'); const s = 'mmmmmmmmmmlli1WQ@#&gy';
    const base = ['monospace', 'serif', 'sans-serif'].map(b => { ctx.font = `72px ${b}`; return [b, ctx.measureText(s).width]; });
    installedCache = FONT_CANDIDATES.filter(f => base.some(([b, w]) => { ctx.font = `72px "${f}", ${b}`; return ctx.measureText(s).width !== w; }));
    return installedCache;
  }
  const generic = f => /mono|courier|consol|menlo|monaco|code/i.test(f) ? 'monospace' : /georgia|times|palatino|garamond|baskerville|didot|cambria|constantia|hoefler|charter|rockwell|serif|bookman|merriweather|antiqua/i.test(f) ? 'serif' : /brush|script|hand|felt|chalk|comic|papyrus|print/i.test(f) ? 'cursive' : 'sans-serif';
  const stackOf = f => /^(serif|sans-serif|monospace|cursive|system-ui)$/.test(f) ? f : `"${f}", ${generic(f)}`;
  const userFonts = []; // [{family, label}]
  async function loadFontFile(file) {
    const buf = await file.arrayBuffer();
    const family = 'MMFont-' + h.baseName(file.name).replace(/[^\w-]/g, '').slice(0, 40) + '-' + Math.random().toString(36).slice(2, 6);
    const ff = new FontFace(family, buf);
    await ff.load(); document.fonts.add(ff);
    let info = {}; try { info = await parseFontInfo(new Uint8Array(buf)); } catch (e) { info = { error: e.message }; }
    return { family, file, buf, info, label: info.full || info.family || h.baseName(file.name) };
  }
  async function parseFontInfo(u8) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    const tag = String.fromCharCode(u8[0], u8[1], u8[2], u8[3]);
    const tables = {}; let format;
    if (tag === 'wOFF') {
      format = 'WOFF'; const n = dv.getUint16(12); const ff = await h.vendor('fflate');
      for (let i = 0; i < n; i++) {
        const o = 44 + i * 20; const t = String.fromCharCode(u8[o], u8[o + 1], u8[o + 2], u8[o + 3]);
        const off = dv.getUint32(o + 4), comp = dv.getUint32(o + 8), orig = dv.getUint32(o + 12);
        if (['name', 'maxp', 'OS/2', 'head', 'cmap'].includes(t)) { const raw = u8.subarray(off, off + comp); tables[t] = comp < orig ? ff.unzlibSync(raw) : raw; }
      }
    } else if (tag === 'wOF2') return { format: 'WOFF2', note: 'WOFF2 files are Brotli-compressed, so only the preview is shown (no name details).' };
    else if (tag === 'OTTO' || dv.getUint32(0) === 0x00010000 || tag === 'true') {
      format = tag === 'OTTO' ? 'OpenType (CFF)' : 'TrueType';
      const n = dv.getUint16(4);
      for (let i = 0; i < n; i++) { const o = 12 + i * 16; const t = String.fromCharCode(u8[o], u8[o + 1], u8[o + 2], u8[o + 3]); tables[t] = u8.subarray(dv.getUint32(o + 8), dv.getUint32(o + 8) + dv.getUint32(o + 12)); }
    } else if (tag === 'ttcf') return { format: 'TrueType Collection' };
    else throw new Error('Not a font file');
    const info = { format };
    const T = t => tables[t] ? new DataView(tables[t].buffer, tables[t].byteOffset, tables[t].byteLength) : null;
    const nm = T('name');
    if (nm) {
      const cnt = nm.getUint16(2), so = nm.getUint16(4); const names = {};
      for (let i = 0; i < cnt; i++) {
        const o = 6 + i * 12; const pid = nm.getUint16(o), eid = nm.getUint16(o + 2), lang = nm.getUint16(o + 4), id = nm.getUint16(o + 6), len = nm.getUint16(o + 8), off = nm.getUint16(o + 10);
        const bytes = tables.name.subarray(so + off, so + off + len); let s = '';
        if (pid === 3 || pid === 0) { for (let j = 0; j + 1 < bytes.length; j += 2) s += String.fromCharCode((bytes[j] << 8) | bytes[j + 1]); if (names[id] && pid === 3 && lang !== 0x409) continue; }
        else if (pid === 1 && eid === 0) { if (names[id]) continue; s = String.fromCharCode(...bytes); }
        else continue;
        names[id] = s;
      }
      Object.assign(info, { copyright: names[0], family: names[16] || names[1], style: names[17] || names[2], full: names[4], version: names[5], designer: names[9], license: names[13], vendor: names[8] });
    }
    const mp = T('maxp'); if (mp) info.glyphs = mp.getUint16(4);
    const hd = T('head'); if (hd) info.upm = hd.getUint16(18);
    const os = T('OS/2'); if (os) { info.weight = os.getUint16(4); info.width = os.getUint16(6); }
    return info;
  }

  MM.tool('font-inspector', (root) => {
    const st = { text: 'Sphinx of black quartz, judge my vow.', size: 48, color: '', italic: false, weight: 400 };
    const cards = el('div', { style: 'display:grid;gap:14px' });
    const fonts = [];
    const sizes = [12, 16, 20, 28, 36, 48, 72];
    const GRID = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!?&@#$%*()[]{}<>+-=/\\.,:;\'"€£¥©®™ÀÉÎÕÜçñßæøå';
    const draw = () => {
      cards.innerHTML = '';
      if (!fonts.length) { cards.append(h.note('Drop a font file above (TTF, OTF, WOFF or WOFF2), or type the name of a font already on your computer.')); return; }
      fonts.forEach((f, idx) => {
        const fam = f.local ? stackOf(f.family) : `"${f.family}"`;
        const style = `font-family:${fam};font-style:${st.italic ? 'italic' : 'normal'};font-weight:${st.weight}`;
        const sample = el('div', { contenteditable: true, spellcheck: false, style: style + `;font-size:${st.size}px;line-height:1.2;outline:none;overflow-wrap:anywhere` }, st.text);
        sample.oninput = () => { st.text = sample.textContent; };
        const water = el('div', null, sizes.map(s => el('div', { style: style + `;font-size:${s}px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis` }, el('small', { class: 'mm-muted', style: 'font:12px var(--mono);display:inline-block;width:42px' }, s + 'px'), st.text)));
        const glyphs = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:4px' }, [...GRID].map(ch => el('div', { title: 'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'), style: style + ';font-size:26px;text-align:center;border:1.5px solid var(--soft);border-radius:8px;padding:4px 0' }, ch)));
        const i = f.info || {};
        const meta = [['File', f.file ? f.file.name : '(installed font)'], ['Size', f.file ? h.fmtBytes(f.file.size) : '-'], ['Format', i.format || '-'], ['Family', i.family || f.family], ['Style', i.style || '-'], ['Version', i.version || '-'], ['Glyphs', i.glyphs ?? '-'], ['Units per em', i.upm ?? '-'], ['Weight class', i.weight ?? '-'], ['Designer', i.designer || '-'], ['Copyright', i.copyright || '-']];
        const css = f.file ? `@font-face {\n  font-family: "${i.family || h.baseName(f.file.name)}";\n  src: url("${f.file.name}") format("${{ ttf: 'truetype', otf: 'opentype', woff: 'woff', woff2: 'woff2' }[h.ext(f.file.name)] || 'truetype'}");\n  font-weight: ${i.weight || 400};\n  font-style: ${/italic|oblique/i.test(i.style || '') ? 'italic' : 'normal'};\n  font-display: swap;\n}` : `font-family: ${stackOf(f.family)};`;
        cards.append(el('div', { class: 'mm-card' }, el('div', { class: 'mm-row', style: 'align-items:center;margin-bottom:8px' }, el('h3', { class: 'mm-h3', style: 'margin:0' }, f.label), el('div', { style: 'margin-left:auto', class: 'mm-row' }, h.copyBtn(css, 'Copy CSS'), h.btn('✕', () => { fonts.splice(idx, 1); draw(); }, 'small danger'))),
          sample, el('details', { open: idx === 0 }, el('summary', { style: 'cursor:pointer;font-weight:700;margin:10px 0' }, 'Waterfall, glyphs and details'), water, el('div', { style: 'margin:12px 0' }, glyphs), h.table(null, meta.map(([k, v]) => [k, String(v)])), i.note ? h.note(i.note) : null)));
      });
    };
    const B = bind(st, draw);
    const localName = h.input({ placeholder: 'e.g. Georgia', list: 'mm-fontlist' });
    const dl = el('datalist', { id: 'mm-fontlist' }, installedFonts().map(f => el('option', { value: f })));
    const addLocal = name => { if (!name) return; fonts.unshift({ family: name, label: name + ' (installed)', local: true, info: {} }); draw(); };
    const lfa = window.queryLocalFonts ? h.btn('List all my fonts', async () => {
      try { const all = await window.queryLocalFonts(); const fams = [...new Set(all.map(f => f.family))]; dl.innerHTML = ''; fams.forEach(f => dl.append(el('option', { value: f }))); h.toast(fams.length + ' fonts found. Start typing a name.'); } catch (e) { h.toast('Permission was not given', 'err'); }
    }) : null;
    root.append(
      h.drop({ accept: '.ttf,.otf,.woff,.woff2,font/*', multiple: true, label: 'Drop font files to preview them', onFiles: async files => { for (const f of files) { try { fonts.unshift(await loadFontFile(f)); } catch (e) { h.toast(f.name + ': ' + (e.message || 'not a font I can read'), 'err'); } } draw(); } }),
      h.card(el('div', { class: 'mm-row' }, h.field('Or preview an installed font', localName), h.btn('Add', () => addLocal(localName.value.trim()), 'teal'), lfa, dl),
        el('div', { class: 'mm-row', style: 'margin-top:10px' }, B.text('text', 'Sample text'), B.range('size', 'Size', 10, 160, 1, 'px'), B.select('weight', 'Weight', [100, 200, 300, 400, 500, 600, 700, 800, 900].map(w => [w, String(w)])), B.check('italic', 'Italic'))),
      cards);
    draw();
  });

  /* Bundled free fonts (SIL Open Font License 1.1, latin subset woff2 from Fontsource) in vendor/fonts/web/.
     They are registered with FontFace only when a tool that offers them opens; the browser then fetches
     each file the first time some text uses it. [family, kind, file stem, weights ('a b' = variable)] */
  const WEBFONTS = [
    ['Inter', 'sans', 'inter', '100 900'], ['Roboto', 'sans', 'roboto', '100 900'], ['Open Sans', 'sans', 'open-sans', '300 800'], ['Lato', 'sans', 'lato', [400, 700]],
    ['Montserrat', 'sans', 'montserrat', '100 900'], ['Poppins', 'sans', 'poppins', [300, 400, 600, 700]], ['Raleway', 'sans', 'raleway', '100 900'], ['Oswald', 'sans', 'oswald', '200 700'],
    ['DM Sans', 'sans', 'dm-sans', '100 1000'], ['Work Sans', 'sans', 'work-sans', '100 900'], ['Rubik', 'sans', 'rubik', '300 900'], ['Space Grotesk', 'sans', 'space-grotesk', '300 700'],
    ['Archivo', 'sans', 'archivo', '100 900'], ['Bebas Neue', 'display', 'bebas-neue', [400]],
    ['Playfair Display', 'serif', 'playfair-display', '400 900'], ['Merriweather', 'serif', 'merriweather', '300 900'], ['Lora', 'serif', 'lora', '400 700'], ['Libre Baskerville', 'serif', 'libre-baskerville', [400, 700]],
    ['Source Serif 4', 'serif', 'source-serif-4', '200 900'], ['DM Serif Display', 'serif', 'dm-serif-display', [400]], ['EB Garamond', 'serif', 'eb-garamond', '400 800'], ['Crimson Pro', 'serif', 'crimson-pro', '200 900'],
    ['Abril Fatface', 'display', 'abril-fatface', [400]], ['Pacifico', 'script', 'pacifico', [400]], ['Caveat', 'script', 'caveat', '400 700'],
    ['Fira Code', 'mono', 'fira-code', '300 700'], ['JetBrains Mono', 'mono', 'jetbrains-mono', '100 800'],
  ];
  const WF_GENERIC = { sans: 'sans-serif', display: 'sans-serif', serif: 'serif', script: 'cursive', mono: 'monospace' };
  const WF_KIND = { sans: 'sans', display: 'display', serif: 'serif', script: 'handwriting', mono: 'mono' };
  const isWebFont = f => WEBFONTS.some(w => w[0] === f);
  const wfStack = f => { const w = WEBFONTS.find(x => x[0] === f); return w ? `'${f}', ${WF_GENERIC[w[1]]}` : null; };
  let webFaces = null;
  /** Register the bundled fonts (once). Returns a promise that resolves when the given families are loaded. */
  function useWebFonts(families) {
    if (!webFaces && typeof FontFace === 'function') {
      webFaces = [];
      WEBFONTS.forEach(([fam, , stem, w]) => {
        const add = (file, weight) => { try { const f = new FontFace(fam, `url(vendor/fonts/web/${file}) format('woff2')`, { weight, display: 'swap' }); document.fonts.add(f); webFaces.push(f); } catch (e) { console.warn(e); } };
        if (typeof w === 'string') add(`${stem}-latin-wght-normal.woff2`, w); else w.forEach(x => add(`${stem}-latin-${x}-normal.woff2`, String(x)));
      });
    }
    if (!webFaces) return Promise.resolve();
    const want = families ? webFaces.filter(f => families.includes(f.family.replace(/["']/g, ''))) : [];
    return Promise.all(want.map(f => f.load().catch(() => null)));
  }
  /** [value, label] options of bundled fonts as CSS stacks, for font pickers in other tools */
  const webFontStackOpts = () => WEBFONTS.map(([f, k]) => [wfStack(f), `${f} (${WF_KIND[k]})`]);
  const WF_LICENSE = 'Bundled fonts are free under the SIL Open Font License 1.1: use them in school, personal and commercial work, in websites, apps and print, and share them. The one rule: don’t sell the font files on their own.';

  /* Pairs built only from bundled fonts, so they always render: [heading, body, name, heading weight] */
  const WEB_PAIRS = [
    ['Playfair Display', 'Source Serif 4', 'Classic editorial', 700], ['Montserrat', 'Merriweather', 'Modern + bookish', 700], ['Oswald', 'Open Sans', 'Bold headlines', 600],
    ['Bebas Neue', 'Lato', 'Poster punch', 400], ['DM Serif Display', 'DM Sans', 'Sister fonts', 400], ['Space Grotesk', 'Inter', 'Tech startup', 700],
    ['Abril Fatface', 'Lora', 'Magazine cover', 400], ['Poppins', 'Roboto', 'Clean app', 600], ['Libre Baskerville', 'Raleway', 'Elegant & airy', 700],
    ['EB Garamond', 'Work Sans', 'Old meets new', 600], ['Pacifico', 'Nunito', 'Cozy café', 400], ['Caveat', 'Rubik', 'Handwritten notes', 700],
    ['Archivo', 'Crimson Pro', 'Newspaper', 800], ['JetBrains Mono', 'Inter', 'Developer docs', 700], ['Fredoka', 'Nunito', 'Playful (this site!)', 700],
    ['Rubik', 'Fira Code', 'Code tutorial', 600],
  ];
  const PAIRS = [
    ['Georgia', 'Verdana', 'Classic editorial'], ['Palatino', 'Helvetica', 'Elegant & clean'], ['Trebuchet MS', 'Georgia', 'Friendly blog'], ['Impact', 'Arial', 'Loud poster'],
    ['Fredoka', 'Nunito', 'Playful (this site!)'], ['Baskerville', 'Gill Sans', 'Bookish'], ['Rockwell', 'Segoe UI', 'Sturdy slab'], ['Didot', 'Avenir', 'Fashion magazine'],
    ['Courier New', 'Georgia', 'Typewriter notes'], ['Cambria', 'Calibri', 'Office classic'], ['Futura', 'Garamond', 'Modern meets old'], ['Arial Black', 'Times New Roman', 'Newspaper'],
  ];
  MM.tool('font-pairing', (root) => {
    useWebFonts();
    const avail = installedFonts().filter(f => !isWebFont(f));
    const st = { head: 'Playfair Display', body: 'Source Serif 4', hw: 700, bw: 400, hs: 44, bs: 18, lh: 1.6, ls: 0, bg: '#fffbe8', fg: '#1f0341', accent: '#7a3fd6' };
    const opts = () => [['Fredoka', 'Fredoka (site font)'], ['Nunito', 'Nunito (site font)'], ...WEBFONTS.map(([f, k]) => [f, `${f} · ${WF_KIND[k]} (bundled)`]), ...userFonts.map(u => [u.family, u.label + ' (your file)']), ...avail.map(f => [f, f + ' (installed)']), ['system-ui', 'System UI'], ['serif', 'Generic serif'], ['sans-serif', 'Generic sans-serif'], ['monospace', 'Generic monospace']];
    const fam = f => userFonts.find(u => u.family === f) ? `"${f}"` : (f === 'Fredoka' || f === 'Nunito') ? `'${f}', sans-serif` : wfStack(f) || stackOf(f);
    const getIt = f => { const w = WEBFONTS.find(x => x[0] === f); if (!w) return f === 'Fredoka' || f === 'Nunito' ? `/* ${f}: free (OFL) on Google Fonts and Fontsource */\n@import "@fontsource-variable/${f.toLowerCase()}";` : `/* ${f}: ${userFonts.find(u => u.family === f) ? 'your own font file: host it next to your CSS with @font-face' : 'installed on this computer: visitors may not have it'} */`; const pkg = (typeof w[3] === 'string' ? '@fontsource-variable/' : '@fontsource/') + w[2]; return `/* ${f}: free under the SIL Open Font License */\n/* npm install ${pkg}, then: */\n@import "${pkg}";\n/* or download it from Google Fonts and self-host with @font-face */`; };
    const card = el('div', { style: 'border:3px solid var(--line);border-radius:16px;padding:28px', contenteditable: true, spellcheck: false });
    card.innerHTML = '<h2 data-r="h">The Art of Pairing Fonts</h2><p data-r="k">A LITTLE GUIDE FOR CURIOUS DESIGNERS</p><p data-r="b">Good type pairing is like a great duet: one voice leads and the other supports. Pick a heading font with personality and a body font that stays easy to read for long paragraphs. Click anywhere here to type your own words.</p><h3 data-r="h">Contrast, not conflict</h3><p data-r="b">Mix a serif with a sans-serif, or a bold display face with a calm text face. Keep it to two families.</p>';
    const code = codeTabs('Code');
    const hSel = el('div'), bSel = el('div');
    const upd = () => {
      Object.assign(card.style, { background: st.bg, color: st.fg });
      card.querySelectorAll('[data-r="h"]').forEach((n, i) => Object.assign(n.style, { fontFamily: fam(st.head), fontWeight: st.hw, fontSize: (i ? st.hs * 0.6 : st.hs) + 'px', margin: '0 0 10px', lineHeight: 1.15, letterSpacing: st.ls + 'px' }));
      card.querySelectorAll('[data-r="k"]').forEach(n => Object.assign(n.style, { fontFamily: fam(st.body), fontWeight: 700, fontSize: st.bs * 0.75 + 'px', letterSpacing: '2px', color: st.accent, margin: '0 0 12px' }));
      card.querySelectorAll('[data-r="b"]').forEach(n => Object.assign(n.style, { fontFamily: fam(st.body), fontWeight: st.bw, fontSize: st.bs + 'px', lineHeight: st.lh, margin: '0 0 16px' }));
      useWebFonts([st.head, st.body].filter(isWebFont));
      code.set({ 'Get the fonts': [...new Set([st.head, st.body])].map(getIt).join('\n\n'), CSS: `h1, h2, h3 {\n  font-family: ${fam(st.head)};\n  font-weight: ${st.hw};\n  letter-spacing: ${st.ls}px;\n}\nh1 { font-size: ${st.hs}px; line-height: 1.15; }\n\nbody {\n  font-family: ${fam(st.body)};\n  font-weight: ${st.bw};\n  font-size: ${st.bs}px;\n  line-height: ${st.lh};\n  color: ${st.fg};\n  background: ${st.bg};\n}`, Tailwind: `fontFamily: {\n  heading: [${fam(st.head).split(',').map(s => `'${s.trim().replace(/['"]/g, '')}'`).join(', ')}],\n  body: [${fam(st.body).split(',').map(s => `'${s.trim().replace(/['"]/g, '')}'`).join(', ')}],\n}` });
    };
    const B = bind(st, upd);
    const rebuildSelects = () => { hSel.innerHTML = ''; bSel.innerHTML = ''; hSel.append(B.select('head', 'Heading font', opts())); bSel.append(B.select('body', 'Body font', opts())); };
    rebuildSelects();
    const pairBtns = el('div', { class: 'mm-row', style: 'gap:6px' });
    const pairBtn = (a, b, n, w) => { const bt = h.btn('', () => { st.head = a; st.body = b; if (w) st.hw = w; B.sync(); upd(); }, 'small'); bt.append(el('span', { style: `font-family:${fam(a)};font-weight:${w || 700}` }, n), el('span', { class: 'mm-muted', style: `font:400 11px ${fam(b)};margin-left:6px` }, `${a} + ${b}`)); bt.title = `${a} + ${b}`; return bt; };
    WEB_PAIRS.forEach(([a, b, n, w]) => pairBtns.append(pairBtn(a, b, n, w)));
    useWebFonts(WEB_PAIRS.flatMap(p => [p[0], p[1]]));
    const devBtns = el('div', { class: 'mm-row', style: 'gap:6px' });
    const okPairs = PAIRS.filter(([a, b]) => a !== 'Fredoka' && [a, b].every(f => f === 'Nunito' || avail.includes(f)));
    okPairs.forEach(([a, b, n]) => devBtns.append(pairBtn(a, b, n)));
    root.append(h.grid(
      h.card(hSel, el('div', { class: 'mm-row' }, B.select('hw', 'Heading weight', [300, 400, 500, 600, 700, 800, 900].map(w => [w, String(w)])), B.range('hs', 'Heading size', 20, 90, 1, 'px')), B.range('ls', 'Heading letter spacing', -3, 6, 0.5, 'px'),
        bSel, el('div', { class: 'mm-row' }, B.select('bw', 'Body weight', [300, 400, 500, 600].map(w => [w, String(w)])), B.range('bs', 'Body size', 12, 26, 1, 'px')), B.range('lh', 'Line height', 1, 2.2, 0.05),
        el('div', { class: 'mm-row' }, B.color('fg', 'Text'), B.color('bg', 'Paper'), B.color('accent', 'Accent')),
        el('div', { class: 'mm-row', style: 'margin-top:8px' }, h.btn('🎲 Surprise me', () => { const all = WEBFONTS.map(w => w[0]); const body = WEBFONTS.filter(w => w[1] === 'sans' || w[1] === 'serif').map(w => w[0]); st.head = all[rint(0, all.length - 1)]; st.body = body[rint(0, body.length - 1)]; B.sync(); upd(); }, 'teal'),
          (() => { const d = h.drop({ accept: '.ttf,.otf,.woff,.woff2', multiple: true, label: 'Add your own font files', onFiles: async files => { for (const f of files) { try { const r = await loadFontFile(f); userFonts.push({ family: r.family, label: r.label }); st.head = r.family; } catch (e) { h.toast(f.name + ': not a readable font', 'err'); } } rebuildSelects(); upd(); } }); d.style.padding = '10px'; return d; })())),
      el('div', { style: 'display:flex;flex-direction:column;gap:14px' }, card, h.section('Tried-and-true pairs', pairBtns), okPairs.length ? h.section('Pairs from fonts installed on this device', devBtns) : null, code)),
      h.note(`${WEBFONTS.length + 2} free fonts come with this site (they load from this site only when you open the tool), plus ${avail.length} common fonts found on this device and any font files you add. Nothing is uploaded.`),
      el('div', { class: 'mm-note' }, '📜 ' + WF_LICENSE + ' ', el('a', { href: 'vendor/fonts/web/LICENSES.txt', target: '_blank', rel: 'noopener' }, 'Read the full license texts')));
    upd();
  });

  /* ============ SVG helpers ============ */
  function parseSVG(text) {
    const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
    const err = doc.querySelector('parsererror');
    if (err) throw new Error('This is not valid SVG: ' + (err.textContent || '').split('\n').filter(Boolean).slice(0, 2).join(' ').slice(0, 200));
    if (doc.documentElement.localName !== 'svg') throw new Error('The file does not start with an <svg> element.');
    return doc;
  }
  function svgSize(svgEl) {
    const vb = (svgEl.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
    const num = v => { const m = String(v || '').match(/^([\d.]+)(px)?$/); return m ? +m[1] : null; };
    let w = num(svgEl.getAttribute('width')), hh = num(svgEl.getAttribute('height'));
    if (vb.length === 4 && vb.every(isFinite)) { if (!w && !hh) { w = vb[2]; hh = vb[3]; } else if (!w) w = hh * vb[2] / vb[3]; else if (!hh) hh = w * vb[3] / vb[2]; }
    return { w: w || 300, h: hh || 150, vb: vb.length === 4 ? vb : null };
  }
  function svgInput(onSvg, label = 'Drop SVG files', multiple = false) {
    const ta = h.textarea({ placeholder: 'Or paste SVG code here…', rows: 6 });
    const drop = h.drop({ accept: '.svg,image/svg+xml', multiple, label, onFiles: async files => { const list = await Promise.all(files.map(async f => ({ name: h.baseName(f.name), text: await f.text(), size: f.size }))); if (!multiple) ta.value = list[0].text; onSvg(list); } });
    ta.oninput = h.debounce(() => { if (ta.value.trim()) onSvg([{ name: 'drawing', text: ta.value, size: new Blob([ta.value]).size }]); }, 300);
    return { el: el('div', { style: 'display:grid;gap:10px' }, drop, ta), ta };
  }
  const SAMPLE_SVG = `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<!-- Created with a vector editor -->
<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd" width="200" height="200" viewBox="0 0 200 200" version="1.1" id="svg8" inkscape:version="1.2" sodipodi:docname="star.svg">
  <metadata id="metadata5"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"/></metadata>
  <sodipodi:namedview id="base" pagecolor="#ffffff" inkscape:zoom="1.4"/>
  <defs id="defs2"></defs>
  <g id="layer1" inkscape:label="Layer 1" inkscape:groupmode="layer">
    <g id="g10"></g>
    <circle cx="100.000000" cy="100.000000" r="90.000000" style="fill:#fcc005;stroke:#1f0341;stroke-width:6.000000" id="circle1"/>
    <path d="M 100.000000,30.000000 L 117.633600,75.729490 L 166.573600,78.369490 L 128.531200,109.270500 L 141.144700,156.630500 L 100.000000,129.999900 L 58.855300,156.630500 L 71.468800,109.270500 L 33.426400,78.369490 L 82.366400,75.729490 Z" fill="#7a3fd6" stroke="#1f0341" stroke-width="4.000000" id="path12"/>
  </g>
</svg>`;

  /* ============ SVG Viewer ============ */
  MM.tool('svg-tools', (root) => {
    let cur = null, url = null;
    const img = el('img', { alt: 'SVG preview', style: 'max-width:none;display:block;margin:auto' });
    const view = el('div', { style: `overflow:auto;max-height:600px;border:2.5px solid var(--line);border-radius:12px;padding:16px;background:${checker}` }, img);
    const st = { zoom: 100, bg: 'checker' };
    const info = el('div'); const src = h.out({ class: 'mm-out mm-mono', style: 'max-height:300px' });
    const upd = () => {
      if (!cur) return;
      view.style.background = { checker, white: '#fff', black: '#111', purple: 'var(--purple)' }[st.bg];
      img.style.width = cur.size.w * st.zoom / 100 + 'px'; img.style.height = cur.size.h * st.zoom / 100 + 'px';
    };
    const load = ([f]) => {
      try {
        const doc = parseSVG(f.text); const s = svgSize(doc.documentElement);
        if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob([f.text], { type: 'image/svg+xml' }));
        img.src = url; cur = { ...f, size: s };
        const n = doc.getElementsByTagName('*').length;
        const risky = doc.querySelectorAll('script, foreignObject').length + [...doc.getElementsByTagName('*')].filter(e => [...e.attributes].some(a => /^on/i.test(a.name))).length;
        info.innerHTML = ''; info.append(h.stats([['Width', round(s.w, 2)], ['Height', round(s.h, 2)], ['viewBox', s.vb ? s.vb.join(' ') : 'none'], ['Elements', n], ['File size', h.fmtBytes(f.size)], ['Scripts / handlers', risky ? risky + ' (blocked)' : 'none']]));
        src.textContent = f.text; upd();
      } catch (e) { h.toast(e.message, 'err'); }
    };
    const inp = svgInput(load);
    const B = bind(st, upd);
    root.append(h.card(inp.el, el('div', { class: 'mm-row', style: 'margin-top:8px' }, h.btn('Load a sample', () => { inp.ta.value = SAMPLE_SVG; load([{ name: 'sample', text: SAMPLE_SVG, size: SAMPLE_SVG.length }]); }))),
      h.card(el('div', { class: 'mm-row', style: 'margin-bottom:10px' }, B.range('zoom', 'Zoom', 10, 800, 5, '%'), B.select('bg', 'Background', [['checker', 'Checkerboard'], ['white', 'White'], ['black', 'Black'], ['purple', 'Purple']]),
        h.btn('Download SVG', () => cur ? h.download(cur.text, cur.name + '.svg', 'image/svg+xml') : h.toast('Load an SVG first', 'err'))), view, el('div', { style: 'margin-top:10px' }, info)),
      h.section('Source code', src), h.note('The SVG is shown as an image, so any scripts inside it cannot run. That makes it safe to open files from anywhere.'));
    return () => url && URL.revokeObjectURL(url);
  });

  /* ============ SVG Optimizer ============ */
  const EDITOR_NS = /inkscape|sodipodi|sketch|adobe|illustrator|serif\.com|figma|vectornator|boxy-svg|purl\.org\/dc|creativecommons|w3\.org\/1999\/02\/22-rdf/i;
  const EDITOR_PREFIX = /^(inkscape|sodipodi|sketch|i|x|a|graph|serif|figma|dc|cc|rdf|vectornator|bx):/;
  function optimizeSVG(text, o) {
    const doc = parseSVG(text); const svg = doc.documentElement;
    const rmNums = s => s.replace(/-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi, m => { let v = String(round(+m, o.precision)); if (o.precision > 0) v = v.replace(/^(-?)0\./, '$1.'); return v === '-0' ? '0' : v; });
    const numAttr = /^(x|y|x1|x2|y1|y2|cx|cy|r|rx|ry|width|height|stroke-width|offset|font-size|opacity|fill-opacity|stroke-opacity|stroke-dashoffset|stroke-miterlimit|fx|fy|dx|dy)$/;
    const used = new Set();
    if (o.ids) {
      const all = doc.getElementsByTagName('*');
      for (const n of all) for (const a of n.attributes) { const re = /url\(#([^)]+)\)|^#(.+)$/g; let m; while ((m = re.exec(a.value))) used.add(m[1] || m[2]); }
      doc.querySelectorAll('style').forEach(s => (s.textContent.match(/#[\w-]+/g) || []).forEach(x => used.add(x.slice(1))));
    }
    const walk = node => {
      for (const c of [...node.childNodes]) {
        if (c.nodeType === 8 && o.comments) { c.remove(); continue; }
        if (c.nodeType === 7 || c.nodeType === 10) { c.remove(); continue; }
        if (c.nodeType === 3) { if (!c.nodeValue.trim() && node.localName !== 'text' && node.localName !== 'tspan') c.remove(); else if (o.whitespace && node.localName !== 'text' && node.localName !== 'tspan') c.nodeValue = c.nodeValue.replace(/\s+/g, ' '); continue; }
        if (c.nodeType === 4) continue;
        if (c.nodeType !== 1) continue;
        const ln = c.localName, ns = c.namespaceURI || '';
        if (o.metadata && (ln === 'metadata' || EDITOR_NS.test(ns) || ln === 'namedview')) { c.remove(); continue; }
        if (o.titles && (ln === 'title' || ln === 'desc')) { c.remove(); continue; }
        if (o.scripts && (ln === 'script')) { c.remove(); continue; }
        for (const a of [...c.attributes]) {
          const n = a.name;
          if (o.metadata && (EDITOR_PREFIX.test(n) || (n.startsWith('xmlns:') && EDITOR_NS.test(a.value)) || EDITOR_NS.test(a.namespaceURI || ''))) { c.removeAttribute(n); continue; }
          if (o.data && n.startsWith('data-')) { c.removeAttribute(n); continue; }
          if (o.scripts && /^on/i.test(n)) { c.removeAttribute(n); continue; }
          if (o.ids && n === 'id' && !used.has(a.value)) { c.removeAttribute(n); continue; }
          if (n === 'version' && c === svg) { c.removeAttribute(n); continue; }
          if (n === 'xml:space' || (n === 'enable-background')) { c.removeAttribute(n); continue; }
          let v = a.value;
          if (o.round) {
            if (n === 'd' || n === 'points' || n === 'transform' || n === 'viewBox' || n === 'gradientTransform' || n === 'patternTransform') v = rmNums(v);
            else if (numAttr.test(n) && /^[-\d.e]+(px)?$/i.test(v.trim())) v = rmNums(v.trim().replace(/px$/, ''));
            else if (n === 'style') v = v.replace(/(-?\d*\.\d+)/g, m => rmNums(m));
          }
          if (n === 'd' || n === 'points') v = v.replace(/\s*,\s*/g, ',').replace(/\s+/g, ' ').replace(/ ?([a-zA-Z]) ?/g, '$1').replace(/ -/g, '-').replace(/,-/g, '-').trim();
          if (n === 'style') { v = v.split(';').map(s => s.trim()).filter(Boolean).map(s => s.replace(/\s*:\s*/, ':')).join(';'); if (!v) { c.removeAttribute(n); continue; } }
          if (o.colors) v = v.replace(/#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3\b/gi, '#$1$2$3');
          if (v !== a.value) c.setAttribute(n, v);
        }
        walk(c);
        if (o.groups) {
          if ((ln === 'g' || ln === 'defs') && !c.childNodes.length) { c.remove(); continue; }
          if (ln === 'g' && !c.attributes.length) { while (c.firstChild) node.insertBefore(c.firstChild, c); c.remove(); continue; }
        }
      }
    };
    walk(doc);
    for (const a of [...svg.attributes]) if (a.name.startsWith('xmlns:') && EDITOR_NS.test(a.value) && o.metadata) svg.removeAttribute(a.name);
    if (o.dims && svg.getAttribute('viewBox')) { svg.removeAttribute('width'); svg.removeAttribute('height'); }
    return serialize(svg, o.pretty);
  }
  function serialize(node, pretty, depth = 0) {
    const ind = pretty ? '  '.repeat(depth) : '';
    const nl = pretty ? '\n' : '';
    if (node.nodeType === 3) { const t = node.nodeValue.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); return pretty ? (t.trim() ? ind + t.trim() + nl : '') : t; }
    if (node.nodeType === 4) return ind + '<![CDATA[' + node.nodeValue + ']]>' + nl;
    if (node.nodeType === 8) return ind + '<!--' + node.nodeValue + '-->' + nl;
    if (node.nodeType !== 1) return '';
    const attrs = [...node.attributes].map(a => ` ${a.name}="${a.value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}"`).join('');
    const kids = [...node.childNodes];
    if (!kids.length) return `${ind}<${node.tagName}${attrs}/>${nl}`;
    const textOnly = kids.every(k => k.nodeType === 3 || k.nodeType === 4);
    if (textOnly || node.localName === 'text') return `${ind}<${node.tagName}${attrs}>${kids.map(k => serialize(k, false)).join('')}</${node.tagName}>${nl}`;
    return `${ind}<${node.tagName}${attrs}>${nl}${kids.map(k => serialize(k, pretty, depth + 1)).join('')}${ind}</${node.tagName}>${nl}`;
  }
  MM.tool('svg-optimizer', (root) => {
    const o = { comments: true, metadata: true, titles: false, data: false, ids: true, groups: true, round: true, precision: 2, colors: true, whitespace: true, dims: false, scripts: true, pretty: false };
    let cur = null, result = '', urls = [];
    const stats = el('div'); const before = el('img', { class: 'mm-preview', style: 'height:220px' }), after = el('img', { class: 'mm-preview', style: 'height:220px' });
    const outBox = codeBox('Optimized SVG');
    const run = () => {
      if (!cur) return;
      try {
        result = optimizeSVG(cur.text, o);
        const a = new Blob([cur.text]).size, b = new Blob([result]).size;
        stats.innerHTML = ''; stats.append(h.stats([['Before', h.fmtBytes(a)], ['After', h.fmtBytes(b)], ['Saved', h.fmtBytes(a - b)], ['Smaller by', round((1 - b / a) * 100, 1) + '%']]));
        urls.forEach(u => URL.revokeObjectURL(u)); urls = [cur.text, result].map(t => URL.createObjectURL(new Blob([t], { type: 'image/svg+xml' })));
        before.src = urls[0]; after.src = urls[1]; outBox.set(result);
      } catch (e) { stats.innerHTML = ''; stats.append(h.note(e.message, 'err')); }
    };
    const inp = svgInput(([f]) => { cur = f; run(); });
    const B = bind(o, run);
    const many = h.drop({ accept: '.svg,image/svg+xml', multiple: true, label: 'Batch: drop many SVGs to optimize them all into a ZIP', onFiles: async files => {
      const out = []; let a = 0, b = 0;
      for (const f of files) { try { const t = await f.text(); const r = optimizeSVG(t, o); a += f.size; b += new Blob([r]).size; out.push({ name: h.baseName(f.name) + '.min.svg', data: r }); } catch (e) { h.toast(f.name + ': ' + e.message, 'err'); } }
      if (out.length) { await h.saveAll(out, 'svg-optimized.zip'); h.toast(`${out.length} files: ${h.fmtBytes(a)} → ${h.fmtBytes(b)}`); }
    } });
    root.append(h.grid(h.card(inp.el, el('div', { class: 'mm-row', style: 'margin-top:8px' }, h.btn('Load a messy sample', () => { inp.ta.value = SAMPLE_SVG; cur = { name: 'sample', text: SAMPLE_SVG }; run(); }))),
      h.section('Options', el('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:6px' },
        B.check('comments', 'Remove comments'), B.check('metadata', 'Remove editor metadata'), B.check('titles', 'Remove <title> and <desc>'), B.check('data', 'Remove data-* attributes'),
        B.check('ids', 'Remove unused IDs'), B.check('groups', 'Remove empty groups'), B.check('round', 'Round numbers'), B.check('colors', 'Shorten colors (#aabbcc → #abc)'),
        B.check('whitespace', 'Collapse whitespace'), B.check('dims', 'Drop width/height (keep viewBox)'), B.check('scripts', 'Strip scripts & event handlers'), B.check('pretty', 'Pretty print output')),
        B.range('precision', 'Decimal places', 0, 5, 1))),
      stats,
      h.grid(h.section('Before', before), h.section('After', after)),
      el('div', { class: 'mm-row' }, h.btn('Download optimized SVG', () => result ? h.download(result, (cur.name || 'drawing') + '.min.svg', 'image/svg+xml') : h.toast('Load an SVG first', 'err'), 'primary')), outBox, h.card(many));
    return () => urls.forEach(u => URL.revokeObjectURL(u));
  });

  /* ============ SVG to PNG ============ */
  MM.tool('svg-to-png', (root) => {
    const st = { mode: 'scale', scale: 2, width: 1024, bg: 'transparent', color: '#ffffff', fmt: 'image/png', q: 0.92 };
    let files = [];
    const list = el('div', { class: 'mm-thumbs' });
    const sizeFor = f => { const s = svgSize(parseSVG(f.text).documentElement); const W = st.mode === 'scale' ? s.w * st.scale : st.width; return { W: Math.round(W), H: Math.round(W * s.h / s.w), s }; };
    const render = async f => {
      const doc = parseSVG(f.text); const svg = doc.documentElement; const { W, H, s } = sizeFor(f);
      if (!svg.getAttribute('viewBox')) svg.setAttribute('viewBox', `0 0 ${s.w} ${s.h}`);
      svg.setAttribute('width', W); svg.setAttribute('height', H);
      if (!svg.getAttribute('xmlns')) svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      const bg = st.bg === 'color' ? st.color : (st.fmt === 'image/jpeg' ? '#ffffff' : null);
      return svgToCanvas(new XMLSerializer().serializeToString(doc), W, H, bg);
    };
    const ext = () => ({ 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' })[st.fmt];
    const draw = async () => {
      list.innerHTML = '';
      for (const f of files) {
        try { const c = await render(f); const { W, H } = sizeFor(f); c.style.cssText = 'background:' + checker; list.append(el('div', { class: 'mm-thumb' }, c, el('b', null, f.name), el('div', null, `${W} × ${H}px`), h.btn('Download', async () => canvasDownload(await render(f), `${f.name}-${W}x${H}.${ext()}`, st.fmt, st.q), 'small'))); }
        catch (e) { list.append(el('div', { class: 'mm-thumb' }, h.note(f.name + ': ' + e.message, 'err'))); }
      }
    };
    const inp = svgInput(l => { files = l; draw(); }, 'Drop one or many SVG files', true);
    const B = bind(st, () => { draw(); ctl.querySelectorAll('[data-for]').forEach(n => (n.style.display = n.dataset.for === st.mode || n.dataset.for === st.bg ? '' : 'none')); });
    const ctl = h.card(el('div', { class: 'mm-row' }, B.select('mode', 'Size by', [['scale', 'Scale factor'], ['width', 'Exact width']]), el('div', { 'data-for': 'scale' }, B.select('scale', 'Scale', [[0.5, '0.5×'], [1, '1×'], [2, '2×'], [3, '3×'], [4, '4×'], [8, '8×'], [16, '16×']])), el('div', { 'data-for': 'width', style: 'display:none' }, B.num('width', 'Width (px)', { min: 1, max: 16000 }))),
      el('div', { class: 'mm-row' }, B.select('fmt', 'Format', [['image/png', 'PNG'], ['image/jpeg', 'JPG'], ['image/webp', 'WebP']]), B.select('bg', 'Background', [['transparent', 'Transparent'], ['color', 'Solid color']]), el('div', { 'data-for': 'color', style: 'display:none' }, B.color('color', 'Color'))),
      el('div', { class: 'mm-row', style: 'margin-top:10px' }, h.btn('Download all', btn => h.busy(btn.currentTarget, async () => { if (!files.length) throw new Error('Add an SVG first'); const out = []; for (const f of files) { const { W, H } = sizeFor(f); out.push({ name: `${f.name}-${W}x${H}.${ext()}`, data: await h.toBlob(await render(f), st.fmt, st.q) }); } await h.saveAll(out, 'svg-images.zip'); }), 'primary'),
        h.btn('Try a sample', () => { files = [{ name: 'star', text: SAMPLE_SVG }]; draw(); })));
    root.append(h.grid(h.card(inp.el), ctl), list, h.note('JPG has no transparency, so a white background is used unless you pick a color.'));
  });

  /* ============ SVG Inspector ============ */
  MM.tool('svg-inspector', (root) => {
    const out = el('div', { style: 'display:flex;flex-direction:column;gap:14px' });
    const inspect = ([f]) => {
      out.innerHTML = '';
      let doc; try { doc = parseSVG(f.text); } catch (e) { out.append(h.note(e.message, 'err')); return; }
      const svg = doc.documentElement, s = svgSize(svg), all = [...doc.getElementsByTagName('*')];
      const counts = {}; all.forEach(e => (counts[e.localName] = (counts[e.localName] || 0) + 1));
      const colors = new Map(); const addC = v => { if (!v) return; v = v.trim(); if (/^(none|currentcolor|inherit|transparent)$/i.test(v) || v.startsWith('url(')) return; const p = Color.parse(v); if (p) { const k = Color.hex(p); colors.set(k, (colors.get(k) || 0) + 1); } };
      all.forEach(e => { ['fill', 'stroke', 'stop-color', 'color', 'flood-color'].forEach(a => addC(e.getAttribute(a))); const sty = e.getAttribute('style') || ''; (sty.match(/(?:fill|stroke|stop-color|color)\s*:\s*([^;]+)/g) || []).forEach(m => addC(m.split(':')[1])); });
      doc.querySelectorAll('style').forEach(se => (se.textContent.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi) || []).forEach(addC));
      const fonts = new Set(); all.forEach(e => { const ff = e.getAttribute('font-family') || ((e.getAttribute('style') || '').match(/font-family\s*:\s*([^;]+)/) || [])[1]; if (ff) fonts.add(ff.trim()); });
      const ids = all.map(e => e.getAttribute('id')).filter(Boolean);
      const issues = [];
      const scripts = doc.querySelectorAll('script').length; if (scripts) issues.push(['err', `${scripts} <script> element(s): code would run if this SVG is opened directly or inlined.`]);
      const handlers = all.filter(e => [...e.attributes].some(a => /^on/i.test(a.name))); if (handlers.length) issues.push(['err', `${handlers.length} element(s) with event handlers (onload, onclick…).`]);
      const jsLinks = all.filter(e => [...e.attributes].some(a => /href$/i.test(a.name) && /^\s*javascript:/i.test(a.value))); if (jsLinks.length) issues.push(['err', `${jsLinks.length} javascript: link(s).`]);
      const fo = doc.querySelectorAll('foreignObject').length; if (fo) issues.push(['warn', `${fo} <foreignObject> element(s) that can hold HTML.`]);
      const ext = all.filter(e => [...e.attributes].some(a => /href$/i.test(a.name) && /^\s*(https?:)?\/\//i.test(a.value))); if (ext.length) issues.push(['warn', `${ext.length} external link(s) or image(s) loaded from the internet.`]);
      if (/<!ENTITY/i.test(f.text)) issues.push(['err', 'Contains XML ENTITY declarations (can be used for attacks).']);
      if (/<!--/.test(f.text)) issues.push(['warn', 'Contains comments (harmless, but they add size).']);
      if (/inkscape|sodipodi|illustrator|sketch/i.test(f.text)) issues.push(['warn', 'Contains editor metadata (the SVG Optimizer can strip it).']);
      if (!svg.getAttribute('viewBox')) issues.push(['warn', 'No viewBox, so the drawing will not scale cleanly.']);
      const imgs = doc.querySelectorAll('image');
      const pathLen = [...doc.querySelectorAll('path')].reduce((t, p) => t + (p.getAttribute('d') || '').length, 0);
      out.append(
        h.stats([['File size', h.fmtBytes(new Blob([f.text]).size)], ['Width', round(s.w, 2)], ['Height', round(s.h, 2)], ['Aspect ratio', round(s.w / s.h, 4)], ['viewBox', s.vb ? s.vb.join(' ') : 'none'], ['Elements', all.length], ['Paths', counts.path || 0], ['Path data', h.fmtBytes(pathLen)]]),
        h.section('Safety report', issues.filter(i => i[0] === 'err').length ? null : h.note('✅ No scripts, event handlers or javascript: links found.', 'ok'), ...issues.map(([k, t]) => h.note((k === 'err' ? '⛔ ' : '⚠️ ') + t, k))),
        h.grid(h.section('Elements', h.table(['Tag', 'Count'], Object.entries(counts).sort((a, b) => b[1] - a[1]))),
          h.section('Colors used (' + colors.size + ')', colors.size ? el('div', { style: 'display:grid;gap:6px' }, [...colors].sort((a, b) => b[1] - a[1]).map(([c, n]) => el('div', { style: 'display:flex;gap:8px;align-items:center' }, el('span', { style: `width:28px;height:28px;border-radius:6px;border:2px solid var(--line);background:${c}` }), el('code', null, c), el('small', { class: 'mm-muted' }, n + '×'), h.btn('Copy', () => h.copy(c), 'small')))) : el('span', { class: 'mm-muted' }, 'No explicit colors (uses defaults or currentColor).'))),
        h.section('Root attributes', h.table(['Attribute', 'Value'], [...svg.attributes].map(a => [a.name, a.value.slice(0, 200)]))),
        h.section('Other details', h.table(null, [['Fonts', [...fonts].join(', ') || 'none'], ['IDs', ids.length ? ids.slice(0, 60).join(', ') + (ids.length > 60 ? ' …' : '') : 'none'], ['Embedded images', imgs.length ? `${imgs.length} (${[...imgs].filter(i => /^data:/.test(i.getAttribute('href') || i.getAttribute('xlink:href') || '')).length} inline)` : 'none'], ['Gradients', (counts.linearGradient || 0) + (counts.radialGradient || 0)], ['Text elements', counts.text || 0], ['Animations', (counts.animate || 0) + (counts.animateTransform || 0) + (counts.animateMotion || 0) + (counts.set || 0)]])));
    };
    const inp = svgInput(inspect);
    root.append(h.card(inp.el, el('div', { class: 'mm-row', style: 'margin-top:8px' }, h.btn('Inspect a sample', () => { inp.ta.value = SAMPLE_SVG; inspect([{ name: 'sample', text: SAMPLE_SVG }]); }))), out);
  });

  /* ============ canvas generators ============ */
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function addGrain(ctx, W, H, amount, seed = 7, mono = true) {
    if (amount <= 0) return; const R = rng(seed); const id = ctx.getImageData(0, 0, W, H), d = id.data; const a = amount * 255;
    for (let i = 0; i < d.length; i += 4) { const n = (R() - 0.5) * a; if (mono) { d[i] += n; d[i + 1] += n; d[i + 2] += n; } else { d[i] += (R() - 0.5) * a; d[i + 1] += (R() - 0.5) * a; d[i + 2] += (R() - 0.5) * a; } }
    ctx.putImageData(id, 0, 0);
  }
  function paintMesh(ctx, W, H, bg, pts) {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    pts.forEach(p => paintGradient(ctx, W, H, { type: 'radial', shape: 'ellipse', x: p.x, y: p.y, stops: [{ c: p.c, p: 0, a: 1 }, { c: p.c, p: p.r ?? 50, a: 0 }] }));
  }
  const meshCSS = (bg, pts) => `background-color: ${bg};\nbackground-image:\n  ${pts.map(p => `radial-gradient(at ${round(p.x, 1)}% ${round(p.y, 1)}%, ${p.c} 0px, transparent ${p.r ?? 50}%)`).join(',\n  ')};`;
  function meshSVG(bg, pts, W, H) {
    let defs = '', body = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
    pts.forEach((p, i) => {
      const cx = W * p.x / 100, cy = H * p.y / 100, fx = Math.max(cx, W - cx), fy = Math.max(cy, H - cy), rx = fx * Math.SQRT2, ry = fy * Math.SQRT2;
      defs += `<radialGradient id="m${i}" gradientUnits="userSpaceOnUse" cx="${round(cx)}" cy="${round(cy)}" r="${round(rx)}" gradientTransform="translate(${round(cx)} ${round(cy)}) scale(1 ${round(ry / rx, 4)}) translate(${-round(cx)} ${-round(cy)})"><stop offset="0" stop-color="${p.c}"/><stop offset="${(p.r ?? 50) / 100}" stop-color="${p.c}" stop-opacity="0"/></radialGradient>`;
      body += `<rect width="${W}" height="${H}" fill="url(#m${i})"/>`;
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${body}</svg>`;
  }
  const SIZES = [['1920x1080', 'Desktop 1920×1080'], ['2560x1440', 'QHD 2560×1440'], ['3840x2160', '4K 3840×2160'], ['1170x2532', 'Phone 1170×2532'], ['1080x1920', 'Story 1080×1920'], ['1080x1080', 'Square 1080×1080'], ['1500x500', 'Banner 1500×500'], ['1200x630', 'Link preview 1200×630'], ['custom', 'Custom…']];

  MM.tool('mesh-gradient-generator', (root) => {
    const st = { bg: '#fffbe8', size: '1920x1080', w: 1920, h: 1080, grain: 0, spread: 50 };
    let pts = [];
    const shuffle = () => { const base = rnd(0, 360); const n = rint(4, 6); pts = Array.from({ length: n }, (_, i) => ({ x: rnd(0, 100), y: rnd(0, 100), c: Color.fromHsl(base + i * rnd(25, 70), rnd(60, 95), rnd(55, 75)), r: st.spread })); st.bg = Color.fromHsl(base, 70, 92); B.sync(); draw(); };
    const area = el('div', { style: 'position:relative;height:380px;border:3px solid var(--line);border-radius:14px;overflow:hidden;touch-action:none' });
    const list = el('div', { style: 'display:grid;gap:6px' });
    const code = codeTabs('Code');
    const dims = () => st.size === 'custom' ? [clamp(st.w, 16, 8000), clamp(st.h, 16, 8000)] : st.size.split('x').map(Number);
    const draw = () => {
      pts.forEach(p => (p.r = st.spread));
      const css = meshCSS(st.bg, pts);
      area.style.cssText = area.style.cssText.replace(/background[^;]*;/g, '');
      area.style.backgroundColor = st.bg; area.style.backgroundImage = pts.map(p => `radial-gradient(at ${p.x}% ${p.y}%, ${p.c} 0px, transparent ${p.r}%)`).join(',');
      const [W, H] = dims(); area.style.aspectRatio = `${W} / ${H}`; area.style.height = 'auto'; area.style.maxHeight = '520px';
      area.querySelectorAll('.dz-h').forEach(n => n.remove());
      pts.forEach((p, i) => {
        const hd = el('div', { class: 'dz-h', title: 'Drag me', style: `position:absolute;left:${p.x}%;top:${p.y}%;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #1f0341;background:${p.c};cursor:grab` });
        hd.onpointerdown = e => { hd.setPointerCapture(e.pointerId); hd.onpointermove = ev => { const r = area.getBoundingClientRect(); p.x = round(clamp((ev.clientX - r.left) / r.width * 100, 0, 100), 1); p.y = round(clamp((ev.clientY - r.top) / r.height * 100, 0, 100), 1); hd.style.left = p.x + '%'; hd.style.top = p.y + '%'; area.style.backgroundImage = pts.map(q => `radial-gradient(at ${q.x}% ${q.y}%, ${q.c} 0px, transparent ${q.r}%)`).join(','); }; };
        hd.onpointerup = () => { hd.onpointermove = null; draw(); };
        area.append(hd);
      });
      list.innerHTML = '';
      pts.forEach((p, i) => { const B2 = bind(p, draw); list.append(el('div', { class: 'mm-row', style: 'align-items:end' }, B2.color('c', 'Point ' + (i + 1)), pts.length > 1 ? h.btn('✕', () => { pts.splice(i, 1); draw(); }, 'small danger') : null)); });
      code.set({ CSS: css, Tailwind: tw('bg', pts.map(p => `radial-gradient(at ${round(p.x, 1)}% ${round(p.y, 1)}%, ${p.c} 0px, transparent ${p.r}%)`).join(', ')) + ' ' + tw('bg', st.bg) });
    };
    const render = () => { const [W, H] = dims(); const { c, ctx } = h.canvas(W, H); paintMesh(ctx, W, H, st.bg, pts); addGrain(ctx, W, H, st.grain); return c; };
    const B = bind(st, () => { sizeRow.querySelector('[data-c]').style.display = st.size === 'custom' ? '' : 'none'; draw(); });
    const sizeRow = el('div', { class: 'mm-row' }, B.select('size', 'Download size', SIZES), el('div', { 'data-c': 1, class: 'mm-row', style: 'display:none' }, B.num('w', 'W'), B.num('h', 'H')));
    root.append(h.grid(
      el('div', { style: 'display:flex;flex-direction:column;gap:10px' }, area, el('small', { class: 'mm-muted' }, 'Drag the dots to move each color.')),
      h.card(el('div', { class: 'mm-row' }, h.btn('🎲 Shuffle', shuffle, 'primary'), h.btn('＋ Add point', () => { pts.push({ x: rnd(10, 90), y: rnd(10, 90), c: Color.random(), r: st.spread }); draw(); }, 'teal')),
        B.color('bg', 'Base color'), B.range('spread', 'Softness (spread)', 20, 90, 1, '%'), B.range('grain', 'Grain (PNG only)', 0, 0.3, 0.01), list, sizeRow,
        el('div', { class: 'mm-row', style: 'margin-top:8px' }, h.btn('Download PNG', e => h.busy(e.currentTarget, () => { const [W, H] = dims(); return canvasDownload(render(), `mesh-gradient-${W}x${H}.png`); }), 'primary'),
          h.btn('Download SVG', () => { const [W, H] = dims(); h.download(meshSVG(st.bg, pts, W, H), `mesh-gradient-${W}x${H}.svg`, 'image/svg+xml'); })))), code);
    shuffle();
  });

  /* ---- background generator ---- */
  function paintBackground(ctx, W, H, o) {
    const R = rng(o.seed); const cols = o.colors;
    const S = Math.min(W, H);
    const gradBase = () => paintGradient(ctx, W, H, { type: 'linear', angle: o.angle, stops: cols.map((c, i) => ({ c, p: Math.round(i / (cols.length - 1) * 100), a: 1 })) });
    switch (o.kind) {
      case 'mesh': paintMesh(ctx, W, H, cols[0], cols.slice(1).concat(cols.slice(1, 3)).map(c => ({ x: R() * 100, y: R() * 100, c, r: 55 }))); break;
      case 'gradient': gradBase(); break;
      case 'radial': paintGradient(ctx, W, H, { type: 'radial', shape: 'ellipse', x: 30 + R() * 40, y: 30 + R() * 40, stops: cols.map((c, i) => ({ c, p: Math.round(i / (cols.length - 1) * 100), a: 1 })) }); break;
      case 'aurora': {
        ctx.fillStyle = cols[0]; ctx.fillRect(0, 0, W, H);
        ctx.filter = `blur(${Math.round(S / 9)}px)`;
        for (let i = 0; i < 7; i++) { ctx.fillStyle = cols[1 + (i % (cols.length - 1))]; ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.ellipse(R() * W, R() * H, S * (0.2 + R() * 0.3), S * (0.12 + R() * 0.25), R() * Math.PI, 0, Math.PI * 2); ctx.fill(); }
        ctx.filter = 'none'; ctx.globalAlpha = 1; break;
      }
      case 'waves': {
        ctx.fillStyle = cols[0]; ctx.fillRect(0, 0, W, H);
        const n = cols.length - 1 + 2;
        for (let i = 0; i < n; i++) {
          const base = H * (0.35 + i * 0.6 / n), amp = H * (0.03 + R() * 0.06), fr = 1 + R() * 2, ph = R() * 6;
          ctx.fillStyle = cols[1 + (i % (cols.length - 1))]; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(0, H);
          for (let x = 0; x <= W; x += Math.max(2, W / 300)) ctx.lineTo(x, base + Math.sin(x / W * Math.PI * 2 * fr + ph) * amp);
          ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
        }
        ctx.globalAlpha = 1; break;
      }
      case 'dots': case 'grid': case 'stripes': {
        gradBase(); const step = S / o.density; ctx.fillStyle = ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(1, step / 14);
        if (o.kind === 'dots') for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) { ctx.beginPath(); ctx.arc(x, y, step / 9, 0, Math.PI * 2); ctx.fill(); }
        if (o.kind === 'grid') { ctx.beginPath(); for (let x = 0; x < W; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, H); } for (let y = 0; y < H; y += step) { ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke(); }
        if (o.kind === 'stripes') { ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(Math.PI / 4); const D = Math.hypot(W, H); for (let x = -D; x < D; x += step) ctx.fillRect(x, -D, step / 2.5, 2 * D); ctx.restore(); }
        break;
      }
      case 'solid': ctx.fillStyle = cols[0]; ctx.fillRect(0, 0, W, H); break;
    }
    if (o.vignette) { const g = ctx.createRadialGradient(W / 2, H / 2, S * 0.3, W / 2, H / 2, Math.hypot(W, H) / 2); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.45)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    addGrain(ctx, W, H, o.grain, o.seed + 1);
  }
  MM.tool('background-generator', (root) => {
    const st = { kind: 'mesh', size: '1920x1080', w: 1920, h: 1080, angle: 135, grain: 0.06, density: 24, vignette: false, seed: 1, fmt: 'image/png' };
    let colors = [];
    const prev = el('canvas', { style: 'width:100%;height:auto;border:3px solid var(--line);border-radius:14px;display:block' });
    const sw = el('div', { class: 'mm-row', style: 'gap:6px' });
    const dims = () => st.size === 'custom' ? [clamp(st.w, 16, 8000), clamp(st.h, 16, 8000)] : st.size.split('x').map(Number);
    const opts = () => Object.assign({}, st, { colors });
    const draw = () => {
      const [W, H] = dims(); const sc = Math.min(1, 900 / Math.max(W, H)); prev.width = Math.round(W * sc); prev.height = Math.round(H * sc);
      const ctx = prev.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, prev.width, prev.height);
      ctx.save(); ctx.scale(sc, sc); const o = opts(); o.grain = 0; paintBackground(ctx, W, H, o); ctx.restore();
      if (st.grain) addGrain(ctx, prev.width, prev.height, st.grain, st.seed + 1);
      sw.innerHTML = ''; colors.forEach((c, i) => sw.append(h.color(c, { oninput: e => { colors[i] = e.target.value; draw(); } })));
      sizeRow.querySelector('[data-c]').style.display = st.size === 'custom' ? '' : 'none';
    };
    const shuffle = () => { const base = rnd(0, 360), rule = rint(0, 2); colors = [0, 1, 2, 3].map(i => Color.fromHsl(base + [i * 30, i * 120, i * 60][rule], rnd(55, 90), i === 0 ? rnd(15, 35) : rnd(45, 70))); st.seed = rint(1, 1e6); st.angle = rint(0, 359); B.sync(); draw(); };
    const B = bind(st, draw);
    const sizeRow = el('div', { class: 'mm-row' }, B.select('size', 'Size', SIZES), el('div', { 'data-c': 1, class: 'mm-row', style: 'display:none' }, B.num('w', 'Width'), B.num('h', 'Height')));
    root.append(h.grid(h.card(prev),
      h.card(el('div', { class: 'mm-row' }, h.btn('🎲 Shuffle', shuffle, 'primary'), h.btn('🔁 New layout', () => { st.seed = rint(1, 1e6); draw(); })),
        B.select('kind', 'Style', [['mesh', 'Mesh gradient'], ['gradient', 'Linear gradient'], ['radial', 'Radial glow'], ['aurora', 'Aurora blobs'], ['waves', 'Layered waves'], ['dots', 'Dots on gradient'], ['grid', 'Grid on gradient'], ['stripes', 'Stripes on gradient'], ['solid', 'Solid + grain']]),
        el('div', null, el('span', { class: 'mm-label' }, 'Colors'), sw), B.range('angle', 'Gradient angle', 0, 360, 1, '°'), B.range('density', 'Pattern density', 6, 60, 1), B.range('grain', 'Grain', 0, 0.3, 0.01), B.check('vignette', 'Dark vignette'),
        sizeRow, B.select('fmt', 'Format', [['image/png', 'PNG'], ['image/jpeg', 'JPG'], ['image/webp', 'WebP']]),
        h.btn('Download', e => h.busy(e.currentTarget, async () => { const [W, H] = dims(); const { c, ctx } = h.canvas(W, H); paintBackground(ctx, W, H, opts()); await canvasDownload(c, `background-${st.kind}-${W}x${H}.${{ 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[st.fmt]}`, st.fmt, 0.92); }), 'primary'))));
    shuffle();
  });

  /* ---- SVG pattern tiles ---- */
  function patternTile(k, s, t, fg) {
    const S = s, hS = s / 2, st = `stroke="${fg}" stroke-width="${t}" fill="none"`;
    switch (k) {
      case 'dots': return { w: S, h: S, body: `<circle cx="${hS}" cy="${hS}" r="${t}" fill="${fg}"/>` };
      case 'grid': return { w: S, h: S, body: `<path d="M${S} 0H0V${S}" ${st.replace(`stroke-width="${t}"`, `stroke-width="${t * 2}"`)}/>` };
      case 'stripes': return { w: S, h: S, body: `<rect width="${t}" height="${S}" fill="${fg}"/>` };
      case 'diagonal': return { w: S, h: S, body: `<path d="M${-S / 4},${S / 4}l${hS},${-hS}M0,${S}l${S},${-S}M${S * 0.75},${S * 1.25}l${hS},${-hS}" ${st}/>` };
      case 'waves': return { w: S, h: hS, body: `<path d="M0 ${S / 4}Q${S / 4} 0 ${hS} ${S / 4}T${S} ${S / 4}" ${st}/>` };
      case 'checks': return { w: S, h: S, body: `<rect width="${hS}" height="${hS}" fill="${fg}"/><rect x="${hS}" y="${hS}" width="${hS}" height="${hS}" fill="${fg}"/>` };
      case 'triangles': return { w: S, h: S, body: `<path d="M0 ${S}L${hS} 0L${S} ${S}Z" fill="${fg}"/>` };
      case 'zigzag': return { w: S, h: hS, body: `<path d="M0 ${S * 0.375}L${hS} ${S * 0.125}L${S} ${S * 0.375}" ${st}/>` };
      case 'plus': return { w: S, h: S, body: `<path d="M${hS} ${hS - t * 2.5}v${t * 5}M${hS - t * 2.5} ${hS}h${t * 5}" ${st}/>` };
      case 'circles': return { w: S, h: S, body: `<circle cx="${hS}" cy="${hS}" r="${Math.max(1, hS - t)}" ${st}/>` };
      case 'diamonds': return { w: S, h: S, body: `<path d="M${hS} ${t}L${S - t} ${hS}L${hS} ${S - t}L${t} ${hS}Z" fill="${fg}"/>` };
      case 'bricks': return { w: S, h: S, body: `<path d="M0 0H${S}M0 ${hS}H${S}M${t / 2} 0V${hS}M${hS} ${hS}V${S}" ${st}/>` };
      case 'hexagons': { const r = hS, w = r * Math.sqrt(3), H = 3 * r, f = n => round(n, 2); return { w: f(w), h: f(H), body: `<path d="M${f(w / 2)},0L${f(w)},${f(r / 2)}L${f(w)},${f(1.5 * r)}L${f(w / 2)},${f(2 * r)}L0,${f(1.5 * r)}L0,${f(r / 2)}ZM${f(w / 2)},${f(2 * r)}L${f(w / 2)},${f(3 * r)}" ${st}/>` }; }
      case 'crosses': return { w: S, h: S, body: `<path d="M${hS - t * 2} ${hS - t * 2}l${t * 4} ${t * 4}M${hS + t * 2} ${hS - t * 2}l${-t * 4} ${t * 4}" ${st}/>` };
      case 'scales': return { w: S, h: hS, body: `<path d="M0 ${hS}A${hS} ${hS} 0 0 1 ${S} ${hS}M${-hS} 0A${hS} ${hS} 0 0 1 ${hS} 0A${hS} ${hS} 0 0 1 ${S + hS} 0" ${st}/>` };
    }
  }
  MM.tool('pattern-generator', (root) => {
    const st = { kind: 'dots', fg: '#7a3fd6', bg: '#fffbe8', transparent: false, size: 40, thick: 4, angle: 0, w: 1920, h: 1080 };
    const box = el('div', { style: 'position:absolute;inset:0' });
    const prev = stage(box, { h: 340 });
    const code = codeTabs('Code');
    const KINDS = [['dots', 'Dots'], ['grid', 'Grid'], ['stripes', 'Stripes'], ['diagonal', 'Diagonal lines'], ['waves', 'Waves'], ['checks', 'Checks'], ['triangles', 'Triangles'], ['zigzag', 'Zigzag'], ['plus', 'Plus'], ['crosses', 'Crosses'], ['circles', 'Rings'], ['diamonds', 'Diamonds'], ['bricks', 'Bricks'], ['hexagons', 'Hexagons'], ['scales', 'Scales']];
    const tileSVG = () => { const t = patternTile(st.kind, st.size, st.thick, st.fg); return { t, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${t.w}" height="${t.h}" viewBox="0 0 ${t.w} ${t.h}">${st.transparent ? '' : `<rect width="100%" height="100%" fill="${st.bg}"/>`}${t.body}</svg>` }; };
    const fullSVG = (W, H) => { const t = patternTile(st.kind, st.size, st.thick, st.fg); return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><pattern id="p" width="${t.w}" height="${t.h}" patternUnits="userSpaceOnUse"${st.angle ? ` patternTransform="rotate(${st.angle})"` : ''}>${t.body}</pattern></defs>${st.transparent ? '' : `<rect width="100%" height="100%" fill="${st.bg}"/>`}<rect width="100%" height="100%" fill="url(#p)"/></svg>`; };
    let url;
    const upd = () => {
      const { svg } = tileSVG();
      if (st.angle) { if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob([fullSVG(1200, 800)], { type: 'image/svg+xml' })); box.style.background = `url("${url}") center / cover`; }
      else box.style.background = `${svgURI(svg)}`;
      prev.style.background = checker;
      code.set({ 'CSS (tile)': `background-color: ${st.transparent ? 'transparent' : st.bg};\nbackground-image: ${svgURI(svg)};`, 'SVG tile': svg, 'Full SVG': fullSVG(st.w, st.h) });
    };
    const B = bind(st, upd);
    root.append(h.grid(
      h.card(B.select('kind', 'Pattern', KINDS), el('div', { class: 'mm-row' }, B.color('fg', 'Pattern color'), B.color('bg', 'Background')), B.check('transparent', 'Transparent background'),
        B.range('size', 'Tile size', 8, 160, 1, 'px'), B.range('thick', 'Stroke / dot size', 1, 30, 0.5, 'px'), B.range('angle', 'Rotate (SVG and PNG)', 0, 180, 1, '°'),
        el('div', { class: 'mm-row' }, B.num('w', 'Export width'), B.num('h', 'Export height')),
        el('div', { class: 'mm-row', style: 'margin-top:8px' }, h.btn('Download PNG', e => h.busy(e.currentTarget, async () => { const W = clamp(st.w, 1, 8000), H = clamp(st.h, 1, 8000); await canvasDownload(await svgToCanvas(fullSVG(W, H), W, H), `pattern-${st.kind}-${W}x${H}.png`); }), 'primary'),
          h.btn('Download SVG', () => h.download(fullSVG(clamp(st.w, 1, 8000), clamp(st.h, 1, 8000)), `pattern-${st.kind}.svg`, 'image/svg+xml')), h.btn('Download tile', () => h.download(tileSVG().svg, `pattern-${st.kind}-tile.svg`, 'image/svg+xml')))),
      el('div', { style: 'display:flex;flex-direction:column;gap:14px' }, h.card(prev), code)));
    upd();
    return () => url && URL.revokeObjectURL(url);
  });

  /* ---- noise textures ---- */
  function valueNoise(W, H, scale, oct, seed) {
    const R = rng(seed); const out = new Float32Array(W * H); let amp = 1, total = 0;
    for (let o = 0; o < oct; o++) {
      const cx = Math.max(1, Math.round(W / scale * 2 ** o)), cy = Math.max(1, Math.round(H / scale * 2 ** o));
      const g = new Float32Array(cx * cy).map(() => R());
      for (let y = 0; y < H; y++) {
        const fy = y / H * cy, y0 = Math.floor(fy), ty = fy - y0, sy = ty * ty * (3 - 2 * ty), y1 = (y0 + 1) % cy;
        for (let x = 0; x < W; x++) {
          const fx = x / W * cx, x0 = Math.floor(fx), tx = fx - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % cx;
          const a = g[y0 * cx + x0], b = g[y0 * cx + x1], c = g[y1 * cx + x0], d = g[y1 * cx + x1];
          out[y * W + x] += amp * (a + (b - a) * sx + (c - a + (d - c - b + a) * sx) * sy);
        }
      }
      total += amp; amp *= 0.5;
    }
    for (let i = 0; i < out.length; i++) out[i] /= total;
    return out;
  }
  function paintNoise(ctx, W, H, o) {
    const id = ctx.createImageData(W, H), d = id.data; const R = rng(o.seed); const base = Color.parse(o.color) || { r: 128, g: 128, b: 128 };
    const k = o.intensity;
    let field = null; if (o.kind === 'clouds') field = valueNoise(W, H, o.scale, 5, o.seed);
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      let n, nr, ng, nb;
      if (o.kind === 'clouds') n = field[p] * 2 - 1;
      else if (o.kind === 'static') n = R() < 0.5 ? -1 : 1;
      else n = (R() + R() + R()) / 1.5 - 1; // smoother "film" distribution
      if (o.kind === 'color') { nr = (R() * 2 - 1); ng = (R() * 2 - 1); nb = (R() * 2 - 1); } else nr = ng = nb = n;
      if (o.transparent) { const v = n > 0 ? 255 : 0; d[i] = d[i + 1] = d[i + 2] = o.kind === 'color' ? 0 : v; if (o.kind === 'color') { d[i] = (nr + 1) * 127; d[i + 1] = (ng + 1) * 127; d[i + 2] = (nb + 1) * 127; } d[i + 3] = Math.abs(n) * 255 * k; }
      else { d[i] = base.r + nr * 127 * k; d[i + 1] = base.g + ng * 127 * k; d[i + 2] = base.b + nb * 127 * k; d[i + 3] = 255; }
    }
    ctx.putImageData(id, 0, 0);
  }
  MM.tool('noise-texture-generator', (root) => {
    const st = { kind: 'grain', color: '#808080', intensity: 0.35, scale: 64, w: 512, h: 512, transparent: false, seed: 42 };
    const prev = el('canvas', { style: 'width:100%;max-width:512px;height:auto;display:block;margin:auto;border:3px solid var(--line);border-radius:12px;background:' + checker });
    const make = (W, H) => { const { c, ctx } = h.canvas(W, H); paintNoise(ctx, W, H, st); return c; };
    const draw = () => { const W = clamp(st.w, 8, 4096), H = clamp(st.h, 8, 4096); const sc = Math.min(1, 512 / Math.max(W, H)); const c = make(Math.round(W * sc) || 1, Math.round(H * sc) || 1); prev.width = c.width; prev.height = c.height; prev.getContext('2d').drawImage(c, 0, 0); };
    const B = bind(st, h.debounce(draw, 60));
    root.append(h.grid(h.card(prev, el('small', { class: 'mm-muted', style: 'display:block;text-align:center;margin-top:6px' }, 'Preview is scaled down for very large sizes. Clouds tile seamlessly.')),
      h.card(B.select('kind', 'Texture', [['grain', 'Film grain'], ['color', 'Color noise'], ['static', 'TV static'], ['clouds', 'Soft clouds (seamless)']]), B.color('color', 'Base color'), B.range('intensity', 'Intensity', 0.02, 1, 0.01), B.range('scale', 'Cloud size', 8, 256, 1, 'px'),
        B.check('transparent', 'Transparent overlay (to lay over other art)'), el('div', { class: 'mm-row' }, B.num('w', 'Width'), B.num('h', 'Height')),
        el('div', { class: 'mm-row', style: 'margin-top:8px' }, h.btn('🎲 New seed', () => { st.seed = rint(1, 1e6); draw(); }), h.btn('Download PNG', e => h.busy(e.currentTarget, () => canvasDownload(make(clamp(st.w, 8, 4096), clamp(st.h, 8, 4096)), `noise-${st.kind}-${st.w}x${st.h}.png`)), 'primary')),
        h.note('Use it in CSS: background-image: url("noise.png");'))));
    draw();
  });
})();
