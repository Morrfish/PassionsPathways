/* Mr. Morris' Magic Site: core engine.
 * - MM_CATALOG (catalog.js) lists every tool: [id, name, category].
 * - tools/<category>.meta.js calls MM.describe({id: {d: "short description", k: "search keywords", e: "🎨"}}).
 * - tools/<category>.js calls MM.tool(id, render) for each tool. Loaded lazily the first time a tool in that category opens.
 * - render(root, h) builds the tool UI inside `root` using the helper kit `h` (MM.h). It may return a cleanup function.
 */
(function () {
  'use strict';

  const CATS = {
    image:     { name: 'Image',              emoji: '🖼️', blurb: 'Compress, convert, resize, filter and frame pictures.' },
    pdf:       { name: 'PDF',                emoji: '📄', blurb: 'Merge, split, sign, protect and convert PDFs.' },
    media:     { name: 'Video & Audio',      emoji: '🎬', blurb: 'Trim, convert, record and generate sound and video.' },
    developer: { name: 'Developer',          emoji: '💻', blurb: 'Encoders, formatters, generators and network helpers.' },
    data:      { name: 'Data',               emoji: '📊', blurb: 'CSV and JSON studios, cleaners, charts and stats.' },
    text:      { name: 'Text',               emoji: '✍️', blurb: 'Count, clean, convert and style words.' },
    design:    { name: 'Design',             emoji: '🎨', blurb: 'Colors, gradients, shadows, SVG and CSS makers.' },
    file:      { name: 'Files',              emoji: '🗂️', blurb: 'ZIP, hex, hashes, renaming and file inspection.' },
    utilities: { name: 'Everyday',           emoji: '🧮', blurb: 'Calculators, converters, timers, QR codes and more.' },
    business:  { name: 'Business',           emoji: '💼', blurb: 'Invoices, receipts and money calculators.' },
    social:    { name: 'Social Media',       emoji: '📣', blurb: 'Post images, banners, captions and threads.' },
    security:  { name: 'Privacy & Security', emoji: '🔐', blurb: 'Passwords, encryption, keys and metadata scrubbing.' },
  };
  const CAT_ORDER = ['image', 'pdf', 'media', 'developer', 'data', 'text', 'design', 'file', 'utilities', 'business', 'social', 'security'];

  const MM = window.MM = {
    CATS, CAT_ORDER,
    list: (window.MM_CATALOG || []).map(([id, name, cat]) => ({ id, name, cat, d: '', k: '', e: '' })),
    byId: {}, impl: {}, loaded: {}, loading: {},
  };
  MM.list.forEach(t => (MM.byId[t.id] = t));

  MM.describe = function (map) {
    for (const id in map) {
      const t = MM.byId[id]; if (!t) continue;
      const m = map[id];
      if (typeof m === 'string') t.d = m; else { t.d = m.d || ''; t.k = m.k || ''; t.e = m.e || ''; }
    }
  };
  MM.tool = function (id, render) { MM.impl[id] = render; };

  /* ---------------- helper kit ---------------- */
  const h = MM.h = {};

  /** h.el('div', {class:'x', style:{...}|'css', onclick:fn, html:'<b>raw</b>', ...attrs}, ...children) */
  h.el = function (tag, props, ...kids) {
    const n = document.createElement(tag);
    if (props && (typeof props !== 'object' || props instanceof Node || Array.isArray(props))) { kids.unshift(props); props = null; }
    if (props) for (const k in props) {
      const v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class' || k === 'className') n.className = v;
      else if (k === 'style') { if (typeof v === 'string') n.style.cssText = v; else Object.assign(n.style, v); }
      else if (k === 'html') n.innerHTML = v;
      else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
      else if (k in n && typeof v !== 'string') n[k] = v;
      else if (k === 'value') n.value = v;
      else n.setAttribute(k, v === true ? '' : v);
    }
    const add = c => { if (c == null || c === false) return; if (Array.isArray(c)) c.forEach(add); else n.append(c instanceof Node ? c : String(c)); };
    kids.forEach(add);
    return n;
  };
  const el = h.el;

  h.btn = (label, onclick, kind) => el('button', { class: 'mm-btn' + (kind ? ' ' + kind : ''), type: 'button', onclick }, label);
  h.input = (props = {}) => el('input', Object.assign({ class: 'mm-input', type: 'text' }, props));
  h.num = (props = {}) => el('input', Object.assign({ class: 'mm-input', type: 'number', step: 'any' }, props));
  h.textarea = (props = {}) => el('textarea', Object.assign({ class: 'mm-input mm-ta', rows: 8, spellcheck: false }, props));
  h.color = (value = '#7c3aed', props = {}) => el('input', Object.assign({ class: 'mm-color', type: 'color', value }, props));
  h.range = (props = {}) => el('input', Object.assign({ class: 'mm-range', type: 'range' }, props));
  /** h.select([['v','Label'], 'plain', ...], value, props) */
  h.select = (options, value, props = {}) => {
    const s = el('select', Object.assign({ class: 'mm-input' }, props));
    options.forEach(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; s.append(el('option', { value: v }, l)); });
    if (value != null) s.value = value;
    return s;
  };
  h.check = (label, checked, props = {}) => {
    const i = el('input', Object.assign({ type: 'checkbox', checked: !!checked }, props));
    const l = el('label', { class: 'mm-check' }, i, ' ', label);
    l.input = i; return l;
  };
  /** labelled control. h.field('Width', input, 'optional hint') */
  h.field = (label, control, hint) => el('label', { class: 'mm-field' }, el('span', { class: 'mm-label' }, label), control, hint ? el('small', { class: 'mm-muted' }, hint) : null);
  h.row = (...kids) => el('div', { class: 'mm-row' }, ...kids);
  h.grid = (...kids) => el('div', { class: 'mm-grid2' }, ...kids);
  h.card = (...kids) => el('div', { class: 'mm-card' }, ...kids);
  h.section = (title, ...kids) => el('div', { class: 'mm-card' }, el('h3', { class: 'mm-h3' }, title), ...kids);
  h.out = (props = {}) => el('pre', Object.assign({ class: 'mm-out' }, props));
  h.note = (text, kind) => el('div', { class: 'mm-note' + (kind ? ' ' + kind : '') }, text);
  /** stat tiles: h.stats([['Words', 12], ['Chars', 80]]) returns element; call .set(pairs) to update */
  h.stats = (pairs = []) => {
    const box = el('div', { class: 'mm-stats' });
    box.set = ps => { box.innerHTML = ''; ps.forEach(([k, v]) => box.append(el('div', { class: 'mm-stat' }, el('b', null, String(v)), el('span', null, k)))); };
    box.set(pairs); return box;
  };
  /** simple table: h.table(['A','B'], [[1,2],[3,4]]) */
  h.table = (head, rows) => el('div', { class: 'mm-tablewrap' }, el('table', { class: 'mm-table' },
    head ? el('thead', null, el('tr', null, head.map(c => el('th', null, String(c))))) : null,
    el('tbody', null, rows.map(r => el('tr', null, r.map(c => el('td', null, c instanceof Node ? c : String(c ?? ''))))))));

  h.toast = (msg, kind) => {
    const t = el('div', { class: 'mm-toast ' + (kind || '') }, msg);
    document.getElementById('mm-toasts').append(t);
    setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3100);
  };
  h.copy = async text => {
    try { await navigator.clipboard.writeText(text); }
    catch { const ta = el('textarea', { style: 'position:fixed;opacity:0' }); ta.value = text; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
    h.toast('Copied ✨');
  };
  /** button that copies getText() (string or function) */
  h.copyBtn = (getText, label = 'Copy') => h.btn(label, () => h.copy(typeof getText === 'function' ? getText() : getText));

  h.download = (data, filename, mime) => {
    const blob = data instanceof Blob ? data : new Blob([data], { type: mime || 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = el('a', { href: url, download: filename }); document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };
  h.downloadBtn = (getData, filename, label = 'Download', mime) => h.btn(label, async () => {
    const d = await (typeof getData === 'function' ? getData() : getData); if (d == null) return;
    h.download(d, typeof filename === 'function' ? filename() : filename, mime);
  }, 'primary');

  /** File picker with drag & drop and paste.
   *  h.drop({accept:'image/*', multiple:true, label:'Drop images', directory:false, onFiles(files[])}) */
  h.drop = (opts = {}) => {
    const inp = el('input', { type: 'file', accept: opts.accept || '', multiple: !!opts.multiple, hidden: true });
    if (opts.directory) { inp.webkitdirectory = true; inp.multiple = true; }
    const zone = el('div', { class: 'mm-drop', tabindex: 0, role: 'button' },
      el('div', { class: 'mm-drop-icon' }, '🪄'),
      el('div', { class: 'mm-drop-title' }, opts.label || (opts.multiple ? 'Drop files here' : 'Drop a file here')),
      el('div', { class: 'mm-muted' }, 'or click to choose' + (opts.accept && opts.accept.includes('image') ? ' · paste works too' : '')),
      inp);
    const give = list => { const files = [...list].filter(Boolean); if (files.length) opts.onFiles && opts.onFiles(opts.multiple || opts.directory ? files : [files[0]]); };
    zone.onclick = () => inp.click();
    zone.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inp.click(); } };
    inp.onchange = () => { give(inp.files); inp.value = ''; };
    zone.ondragover = e => { e.preventDefault(); zone.classList.add('over'); };
    zone.ondragleave = () => zone.classList.remove('over');
    zone.ondrop = e => { e.preventDefault(); zone.classList.remove('over'); give(e.dataTransfer.files); };
    if (opts.accept && /image/.test(opts.accept)) {
      const onPaste = e => { if (!zone.isConnected) return document.removeEventListener('paste', onPaste); const f = [...(e.clipboardData?.files || [])]; if (f.length) give(f); };
      document.addEventListener('paste', onPaste);
    }
    zone.input = inp;
    return zone;
  };

  h.readText = f => f.text();
  h.readBuffer = f => f.arrayBuffer();
  h.readBytes = async f => new Uint8Array(await f.arrayBuffer());
  h.readDataURL = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });
  /** load File/Blob/URL into an HTMLImageElement (decoded) */
  h.loadImage = src => new Promise((res, rej) => {
    const img = new Image(); const url = typeof src === 'string' ? src : URL.createObjectURL(src);
    img.onload = () => res(img); img.onerror = () => rej(new Error('Could not read that image'));
    img.src = url;
  });
  h.canvas = (w, hgt) => { const c = el('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(hgt)); return { c, ctx: c.getContext('2d') }; };
  h.toBlob = (canvas, type = 'image/png', quality) => new Promise(res => canvas.toBlob(res, type, quality));
  h.fmtBytes = n => { if (n == null || isNaN(n)) return '-'; const u = ['B', 'KB', 'MB', 'GB', 'TB']; let i = 0; while (Math.abs(n) >= 1024 && i < u.length - 1) { n /= 1024; i++; } return (i ? n.toFixed(n < 10 ? 2 : 1) : n) + ' ' + u[i]; };
  h.fmtNum = (n, d = 2) => (n == null || !isFinite(n)) ? '-' : Number(n).toLocaleString(undefined, { maximumFractionDigits: d });
  h.baseName = name => name.replace(/\.[^.]+$/, '');
  h.ext = name => (name.match(/\.([^.]+)$/) || [, ''])[1].toLowerCase();
  h.debounce = (fn, ms = 200) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  h.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /** wrap an async action: disables button, shows busy state, reports errors as toasts */
  h.busy = async (btn, fn) => {
    const old = btn && btn.textContent; if (btn) { btn.disabled = true; btn.textContent = '✨ Working…'; }
    try { return await fn(); } catch (e) { console.error(e); h.toast(e.message || String(e), 'err'); }
    finally { if (btn) { btn.disabled = false; btn.textContent = old; } }
  };

  const scripts = {};
  h.loadScript = src => scripts[src] || (scripts[src] = new Promise((res, rej) => {
    const s = el('script', { src }); s.onload = res; s.onerror = () => { delete scripts[src]; rej(new Error('Could not load ' + src)); }; document.head.append(s);
  }));
  /** Lazy-load a bundled library from vendor/. Returns the library object.
   *  names: 'pdf-lib' (PDFLib), 'pdfjs' (pdfjsLib), 'fflate', 'qrcode', 'jsqr', 'yaml', 'marked', 'papaparse', 'xlsx', 'heic2any' */
  const vend = {};
  h.vendor = name => vend[name] || (vend[name] = (async () => {
    const V = 'vendor/';
    switch (name) {
      case 'pdf-lib': await h.loadScript(V + 'pdf-lib.min.js'); return window.PDFLib;
      case 'pdfjs': { const m = await import(new URL(V + 'pdf.min.mjs', location.href).href); m.GlobalWorkerOptions.workerSrc = new URL(V + 'pdf.worker.min.mjs', location.href).href; return m; }
      case 'fflate': await h.loadScript(V + 'fflate.min.js'); return window.fflate;
      case 'qrcode': await h.loadScript(V + 'qrcode.js'); return window.qrcode;
      case 'jsqr': await h.loadScript(V + 'jsQR.js'); return window.jsQR;
      case 'yaml': return await import(new URL(V + 'js-yaml.mjs', location.href).href);
      case 'marked': await h.loadScript(V + 'marked.umd.js'); return window.marked;
      case 'papaparse': await h.loadScript(V + 'papaparse.min.js'); return window.Papa;
      case 'xlsx': await h.loadScript(V + 'xlsx.full.min.js'); return window.XLSX;
      case 'heic2any': await h.loadScript(V + 'heic2any.min.js'); return window.heic2any;
      default: throw new Error('Unknown library ' + name);
    }
  })().catch(e => { delete vend[name]; throw e; }));
  /** Make a ZIP: h.zip([{name:'a.png', data: Blob|Uint8Array|string}]) => Blob */
  h.zip = async files => {
    const ff = await h.vendor('fflate'); const obj = {};
    for (const f of files) {
      let d = f.data;
      if (d instanceof Blob) d = new Uint8Array(await d.arrayBuffer());
      else if (typeof d === 'string') d = new TextEncoder().encode(d);
      let n = f.name, i = 1; while (obj[n]) n = f.name.replace(/(\.[^.]+)?$/, `-${++i}$1`);
      obj[n] = d;
    }
    return new Blob([ff.zipSync(obj, { level: 6 })], { type: 'application/zip' });
  };
  /** Save many outputs: one file downloads directly, several become a ZIP. */
  h.saveAll = async (files, zipName = 'magic-files.zip') => {
    if (!files.length) return;
    if (files.length === 1) return h.download(files[0].data, files[0].name);
    h.download(await h.zip(files), zipName);
  };

  /* ---------------- app shell ---------------- */
  const main = () => document.getElementById('mm-main');
  let cleanup = null;
  const FAV_KEY = 'mm-favs', RECENT_KEY = 'mm-recent';
  const getL = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
  const setL = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  /* Category icon from img/cats/<cat>.webp */
  MM.catIcon = (c, cls = 'mm-caticon') => el('img', { class: cls, src: 'img/cats/' + c + '.webp', alt: '', width: 40, height: 40 });

  /* Tool icon: icons/<id>.webp when listed in icons/icons.js (window.MM_ICONS), else the emoji. */
  const ICONS = new Set(window.MM_ICONS || []);
  MM.icon = (t, cls) => ICONS.has(t.id)
    ? el('img', { class: cls + ' mm-icon-img', src: 'icons/' + t.id + '.webp', alt: '', loading: 'lazy', width: 64, height: 64 })
    : el('span', { class: cls }, t.e || CATS[t.cat].emoji);

  function card(t) {
    const fav = getL(FAV_KEY).includes(t.id);
    return el('a', { class: 'mm-tool', href: '#/t/' + t.id },
      MM.icon(t, 'mm-tool-e'),
      el('span', { class: 'mm-tool-txt' }, el('b', null, t.name), el('small', null, t.d || CATS[t.cat].name)),
      fav ? el('span', { class: 'mm-star', title: 'Favorite' }, '★') : null);
  }

  function score(t, q) {
    const n = t.name.toLowerCase(), id = t.id, all = (n + ' ' + id + ' ' + t.d + ' ' + t.k + ' ' + CATS[t.cat].name).toLowerCase();
    const words = q.toLowerCase().split(/\s+/).filter(Boolean); if (!words.length) return 0;
    let s = 0;
    for (const w of words) {
      if (!all.includes(w)) return 0;
      if (n.startsWith(w)) s += 6; else if (n.includes(w)) s += 4; else if (id.includes(w)) s += 3; else s += 1;
    }
    return s;
  }
  MM.search = q => MM.list.map(t => [t, score(t, q)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).map(x => x[0]);

  function home() {
    document.title = "Mr. Morris' Magic Site";
    const favs = getL(FAV_KEY).map(id => MM.byId[id]).filter(Boolean);
    const recent = getL(RECENT_KEY).map(id => MM.byId[id]).filter(Boolean).slice(0, 8);
    const filter = h.input({ type: 'search', placeholder: 'Filter tools…', class: 'mm-input mm-filter' });
    const chips = el('div', { class: 'mm-chips' });
    const grid = el('div');
    let active = 'all';
    const draw = () => {
      grid.innerHTML = '';
      const q = filter.value.trim();
      if (q) {
        const r = MM.search(q).filter(t => active === 'all' || t.cat === active);
        grid.append(el('p', { class: 'mm-muted' }, r.length + ' tool' + (r.length === 1 ? '' : 's') + ' found'), el('div', { class: 'mm-tools' }, r.map(card)));
        return;
      }
      for (const c of CAT_ORDER) {
        if (active !== 'all' && c !== active) continue;
        const ts = MM.list.filter(t => t.cat === c);
        grid.append(el('section', { class: 'mm-catsec', id: 'cat-' + c },
          el('h2', null, el('a', { href: '#/c/' + c }, MM.catIcon(c), CATS[c].name), el('span', { class: 'mm-count' }, ts.length)),
          el('p', { class: 'mm-muted' }, CATS[c].blurb),
          el('div', { class: 'mm-tools' }, ts.map(card))));
      }
    };
    const mkChip = (key, label) => el('button', { class: 'mm-chip' + (key === active ? ' on' : ''), onclick: e => { active = key; chips.querySelectorAll('.mm-chip').forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); draw(); } }, label);
    chips.append(mkChip('all', '✨ All ' + MM.list.length), ...CAT_ORDER.map(c => mkChip(c, [MM.catIcon(c, 'mm-chipicon'), CATS[c].name])));
    filter.oninput = h.debounce(draw, 120);
    main().append(...[
      el('section', { class: 'mm-hero' },
        el('div', { class: 'mm-stars', 'aria-hidden': 'true' }),
        el('img', { class: 'mm-hero-logo', src: 'img/logo.png', alt: "Mr. Morris' Magic Site" }),
        el('p', null, MM.list.length + ' free tools for pictures, PDFs, video, words, code, design and everyday math. Every one runs right here in your browser, so nothing you open ever gets uploaded.'),
        el('div', { class: 'mm-hero-badges' }, ['🔒 Stays on your device', '🆓 Always free', '🚫 No sign-up', '♾️ No limits'].map(b => el('span', null, b)))),
      favs.length ? el('section', { class: 'mm-catsec' }, el('h2', null, '★ Your favorites'), el('div', { class: 'mm-tools' }, favs.map(card))) : null,
      recent.length ? el('section', { class: 'mm-catsec' }, el('h2', null, '🕘 Recently used'), el('div', { class: 'mm-tools' }, recent.map(card))) : null,
      el('div', { class: 'mm-filterbar' }, filter, chips),
      grid].filter(Boolean));
    draw();
  }

  function catPage(c) {
    const C = CATS[c]; if (!C) return home();
    document.title = C.name + " tools · Mr. Morris' Magic Site";
    const ts = MM.list.filter(t => t.cat === c);
    main().append(
      el('nav', { class: 'mm-crumbs' }, el('a', { href: '#/' }, 'Home'), ' › ', C.name),
      el('section', { class: 'mm-catsec' }, el('h1', null, MM.catIcon(c, 'mm-caticon big'), C.name + ' tools ', el('span', { class: 'mm-count' }, ts.length)), el('p', { class: 'mm-muted' }, C.blurb), el('div', { class: 'mm-tools' }, ts.map(card))));
  }

  MM.loadCategory = cat => MM.loaded[cat] ? Promise.resolve() : (MM.loading[cat] || (MM.loading[cat] = h.loadScript('tools/' + cat + '.js').then(() => { MM.loaded[cat] = true; })));

  async function toolPage(id) {
    const t = MM.byId[id]; if (!t) return notFound();
    document.title = t.name + " · Mr. Morris' Magic Site";
    const recent = getL(RECENT_KEY).filter(x => x !== id); recent.unshift(id); setL(RECENT_KEY, recent.slice(0, 12));
    const favBtn = el('button', { class: 'mm-iconbtn mm-favbtn', title: 'Add to favorites' });
    const paintFav = () => { const on = getL(FAV_KEY).includes(id); favBtn.textContent = on ? '★ Favorite' : '☆ Favorite'; favBtn.classList.toggle('on', on); };
    favBtn.onclick = () => { const f = getL(FAV_KEY); const i = f.indexOf(id); if (i >= 0) f.splice(i, 1); else f.unshift(id); setL(FAV_KEY, f); paintFav(); };
    paintFav();
    const body = el('div', { class: 'mm-toolbody' }, el('div', { class: 'mm-loading' }, el('span', { class: 'mm-spin' }, '🪄'), ' Casting the spell…'));
    const related = MM.list.filter(x => x.cat === t.cat && x.id !== id);
    const words = t.name.toLowerCase().split(/\W+/).filter(w => w.length > 2);
    related.sort((a, b) => words.filter(w => b.name.toLowerCase().includes(w)).length - words.filter(w => a.name.toLowerCase().includes(w)).length);
    main().append(
      el('nav', { class: 'mm-crumbs' }, el('a', { href: '#/' }, 'Home'), ' › ', el('a', { href: '#/c/' + t.cat }, CATS[t.cat].name), ' › ', t.name),
      el('div', { class: 'mm-toolhead' },
        MM.icon(t, 'mm-toolhead-e'),
        el('div', null, el('h1', null, t.name), t.d ? el('p', { class: 'mm-muted' }, t.d) : ''),
        favBtn),
      body,
      el('section', { class: 'mm-catsec mm-related' }, el('h2', null, 'More ' + CATS[t.cat].name.toLowerCase() + ' magic'), el('div', { class: 'mm-tools' }, related.slice(0, 8).map(card))));
    try {
      await MM.loadCategory(t.cat);
      const render = MM.impl[id];
      body.innerHTML = '';
      if (!render) { body.append(h.note('🚧 This spell is still being written. Check back soon!', 'warn')); return; }
      const r = await render(body, h);
      if (typeof r === 'function') cleanup = r;
    } catch (e) {
      console.error(e); body.innerHTML = ''; body.append(h.note('😵 Something went wrong loading this tool: ' + e.message, 'err'));
    }
  }

  function notFound() { main().append(el('section', { class: 'mm-catsec' }, el('h1', null, 'Poof! 🪄'), el('p', null, 'That page vanished. ', el('a', { href: '#/' }, 'Back to all tools')))); }

  function route() {
    if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
    const m = main(); m.innerHTML = '';
    const hash = location.hash.replace(/^#\/?/, '');
    const [kind, arg] = hash.split('/');
    if (kind === 't' && arg) toolPage(decodeURIComponent(arg));
    else if (kind === 'c' && arg) catPage(arg);
    else home();
    window.scrollTo(0, 0);
  }

  function setupSearch() {
    const box = document.getElementById('mm-search'), sug = document.getElementById('mm-suggest');
    let sel = 0, res = [];
    const paint = () => {
      const q = box.value.trim(); res = q ? MM.search(q).slice(0, 10) : [];
      sug.hidden = !res.length; sug.innerHTML = ''; sel = Math.min(sel, res.length - 1);
      res.forEach((t, i) => sug.append(el('a', { href: '#/t/' + t.id, class: i === sel ? 'on' : '', onmousedown: e => e.preventDefault(), onclick: () => { box.value = ''; sug.hidden = true; box.blur(); } },
        el('span', null, t.e || CATS[t.cat].emoji), el('b', null, t.name), el('small', null, CATS[t.cat].name))));
    };
    box.oninput = () => { sel = 0; paint(); };
    box.onfocus = paint;
    box.onblur = () => setTimeout(() => (sug.hidden = true), 120);
    box.onkeydown = e => {
      if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, res.length - 1); paint(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); paint(); e.preventDefault(); }
      else if (e.key === 'Enter' && res[sel]) { location.hash = '#/t/' + res[sel].id; box.value = ''; sug.hidden = true; box.blur(); }
      else if (e.key === 'Escape') { box.blur(); }
    };
    document.addEventListener('keydown', e => {
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !document.activeElement.isContentEditable) { e.preventDefault(); box.focus(); }
    });
  }

  function setupTheme() {
    const b = document.getElementById('mm-theme');
    const apply = t => { document.documentElement.dataset.theme = t; b.textContent = t === 'dark' ? '☀️' : '🌙'; };
    let t = localStorage.getItem('mm-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    apply(t);
    b.onclick = () => { t = t === 'dark' ? 'light' : 'dark'; localStorage.setItem('mm-theme', t); apply(t); };
  }

  MM.start = function () { setupTheme(); setupSearch(); window.addEventListener('hashchange', route); route(); };
})();
