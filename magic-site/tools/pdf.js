/* Mr. Morris' Magic Site: PDF tools.
 * pdf-lib does the page surgery, pdf.js does the drawing. Heavier tools live in
 * tools/pdf-view.js, pdf-edit.js, pdf-convert.js and pdf-crypt.js and load on demand. */
(function () {
  'use strict';
  const P = window.MMPDF = window.MMPDF || {};
  P.impl = P.impl || {};
  let h = MM.h;
  const el = (...a) => h.el(...a);
  P.el = el;

  /* ============================ shared helpers ============================ */
  P.lib = () => h.vendor('pdf-lib');
  P.pdfjs = () => h.vendor('pdfjs');
  P.part = name => h.loadScript('tools/pdf-' + name + '.js');
  const ACCEPT = 'application/pdf,.pdf';
  P.ACCEPT = ACCEPT;

  /* one-time CSS for the PDF tools (uses the site's color variables) */
  if (!document.getElementById('mmp-css')) {
    document.head.append(el('style', { id: 'mmp-css', html: `
.mmp-file{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.mmp-file .mm-note{flex:1 1 260px}
.mmp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:12px;user-select:none}
.mmp-page{position:relative;border:2.5px solid var(--line);border-radius:12px;background:var(--field);padding:8px 8px 6px;text-align:center;cursor:pointer;box-shadow:var(--shadow-s);transition:transform .1s}
.mmp-page:hover{transform:translateY(-2px)}
.mmp-page.sel{outline:4px solid var(--teal);outline-offset:1px}
.mmp-page.del{opacity:.45}
.mmp-page.del::after{content:'✕';position:absolute;inset:0;display:grid;place-items:center;font:700 64px var(--display);color:var(--coral);pointer-events:none}
.mmp-page.ins-b{box-shadow:-6px 0 0 var(--gold)}.mmp-page.ins-a{box-shadow:6px 0 0 var(--gold)}
.mmp-page.drag{opacity:.4}
.mmp-pimg{height:150px;display:grid;place-items:center;overflow:hidden}
.mmp-pimg img,.mmp-pimg canvas{max-width:100%;max-height:146px;box-shadow:0 1px 4px rgba(0,0,0,.35);background:#fff;transition:transform .2s}
.mmp-pnum{font:600 13px var(--display);margin-top:4px}
.mmp-pnum small{color:var(--muted);font-weight:500}
.mmp-pbtns{display:flex;gap:3px;justify-content:center;margin-top:4px;flex-wrap:wrap}
.mmp-pbtns button{border:2px solid var(--line);background:var(--panel);color:var(--ink);border-radius:8px;font-size:13px;padding:1px 6px;cursor:pointer}
.mmp-pbtns button:hover{background:var(--gold);color:var(--plum)}
.mmp-list{display:flex;flex-direction:column;gap:8px}
.mmp-item{display:flex;gap:10px;align-items:center;border:2.5px solid var(--line);border-radius:12px;padding:8px 10px;background:var(--field);flex-wrap:wrap}
.mmp-item.ins-b{box-shadow:0 -5px 0 var(--gold)}.mmp-item.ins-a{box-shadow:0 5px 0 var(--gold)}
.mmp-item .mmp-ithumb{width:54px;height:54px;object-fit:contain;background:#fff;border-radius:6px;border:1px solid var(--line)}
.mmp-item .mmp-iname{flex:1 1 180px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}
.mmp-handle{cursor:grab;font-size:20px;color:var(--muted)}
.mmp-stage{position:relative;display:inline-block;max-width:100%;line-height:0}
.mmp-stage canvas{max-width:100%;height:auto;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.3)}
.mmp-prevwrap{text-align:center;background:var(--soft);border-radius:12px;padding:12px;border:2.5px solid var(--line)}
.mmp-prevwrap canvas{max-width:100%;max-height:560px;height:auto;width:auto;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.3)}
.mmp-sel{position:absolute;border:2px dashed var(--coral);background:rgba(251,105,95,.12);pointer-events:none}
.mmp-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.mmp-bar .mm-input{width:auto}
.mmp-spacer{flex:1}
.mmp-pos{display:grid;grid-template-columns:repeat(3,34px);gap:4px}
.mmp-pos button{width:34px;height:28px;border:2px solid var(--line);border-radius:7px;background:var(--panel);cursor:pointer;color:var(--ink);font-size:14px}
.mmp-pos button.on{background:var(--gold);color:var(--plum)}
.mmp-bars div{display:flex;align-items:center;gap:8px;margin:4px 0;font-size:14px}
.mmp-bars i{display:block;height:14px;border-radius:7px;background:var(--purple-l);min-width:2px}
.mmp-bars span{flex:0 0 210px}
.mmp-viewer{background:var(--soft);border:2.5px solid var(--line);border-radius:12px;height:72vh;overflow:auto;padding:14px;text-align:center}
.mmp-vpage{position:relative;margin:0 auto 14px;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.35)}
.mmp-vpage canvas{display:block;width:100%;height:100%}
.textLayer{position:absolute;inset:0;overflow:hidden;line-height:1;text-align:initial;opacity:1;forced-color-adjust:none;transform-origin:0 0;caret-color:CanvasText;z-index:0}
.textLayer :is(span,br){color:transparent;position:absolute;white-space:pre;cursor:text;transform-origin:0% 0%}
.textLayer span.markedContent{top:0;height:0}
.textLayer ::selection{background:rgba(0,90,255,.3)}
.textLayer .mmp-hit{background:rgba(252,192,5,.55);border-radius:2px}
.textLayer .mmp-hit.cur{background:rgba(251,105,95,.6)}
.mmp-pres{position:fixed;inset:0;z-index:200;background:#000;display:flex;align-items:center;justify-content:center;cursor:pointer}
.mmp-pres canvas{max-width:100vw;max-height:100vh;background:#fff}
.mmp-pres .mmp-presbar{position:fixed;bottom:14px;left:50%;transform:translateX(-50%);color:#fff;background:rgba(0,0,0,.55);padding:6px 14px;border-radius:999px;font:600 14px var(--display);opacity:.8}
.mmp-tabs{display:flex;gap:6px;flex-wrap:wrap}
.mmp-tabs button{border:3px solid var(--line);background:var(--panel);color:var(--ink);border-radius:12px 12px 0 0;padding:7px 14px;font:600 15px var(--display);cursor:pointer}
.mmp-tabs button.on{background:var(--gold);color:var(--plum)}
.mmp-diff td.bad{color:var(--coral);font-weight:700}
.mmp-chk{display:flex;flex-wrap:wrap;gap:8px 18px}
` }));
  }

  /* --- text safe for the 14 standard PDF fonts (WinAnsi) --- */
  const WIN_EXTRA = new Set([...'€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'].map(c => c.codePointAt(0)));
  const SUBS = { '−': '-', '‐': '-', '‑': '-', '⁃': '-', '→': '->', '←': '<-', '⇒': '=>', ' ': ' ', ' ': ' ', ' ': ' ', ' ': ' ', ' ': ' ', '​': '', '﻿': '', '✓': 'v', '✔': 'v', '✕': 'x', '✗': 'x', '✘': 'x', '★': '*', '☆': '*', '●': '•', '○': 'o', '▪': '•', '■': '•', '◦': '•', '≤': '<=', '≥': '>=', '≠': '!=', '≈': '~', '­': '', '′': "'", '″': '"', '‟': '"', '‛': "'", '․': '.', '‧': '·', '™': '™', '←→': '<->' };
  P.ansi = s => {
    let o = '';
    for (const ch of String(s ?? '')) {
      const c = ch.codePointAt(0);
      if (c === 9) { o += '    '; continue; }
      if ((c >= 32 && c < 127) || (c >= 160 && c <= 255) || WIN_EXTRA.has(c)) { o += ch; continue; }
      if (c < 32) continue;
      if (SUBS[ch] != null) { o += SUBS[ch]; continue; }
      const base = ch.normalize('NFD')[0]; const bc = base.codePointAt(0);
      o += ((bc >= 32 && bc < 127) || (bc >= 160 && bc <= 255)) ? base : '?';
    }
    return o;
  };
  P.hasNonLatin = s => /[^\u0000-ɏ -⁯€™\s]/.test(s || '');
  /** true when a string has characters the built-in fonts can't draw (these then use the bundled Noto fonts) */
  P.needsUni = s => {
    for (const ch of String(s ?? '')) {
      const c = ch.codePointAt(0);
      if (c < 127 || (c >= 160 && c <= 255) || WIN_EXTRA.has(c) || SUBS[ch] != null || /\s/.test(ch)) continue;
      return true;
    }
    return false;
  };
  /** the standard font `std`, upgraded to a Latin + Noto mix when `text` needs other alphabets */
  P.uniFont = async (doc, std, text) => {
    if (!std || std.isMix || !P.needsUni(text)) return std;
    await P.part('uni');
    return P.mixFont(std, await P.kitFor(doc, text));
  };
  /** draw a string with a standard or mixed font */
  P.drawStr = (page, text, o) => o.font && o.font.isMix ? o.font.draw(page, text, o) : page.drawText(text, o);

  P.hexColor = async hex => { const L = await P.lib(); const m = /^#?([0-9a-f]{6})$/i.exec(hex || '') ; const n = m ? parseInt(m[1], 16) : 0; return L.rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };
  const FONT_NAMES = [['Helvetica', 'Helvetica (clean sans)'], ['HelveticaBold', 'Helvetica Bold'], ['TimesRoman', 'Times (serif)'], ['TimesRomanBold', 'Times Bold'], ['Courier', 'Courier (typewriter)'], ['CourierBold', 'Courier Bold']];
  P.FONT_NAMES = FONT_NAMES;
  const fontCache = new WeakMap();
  P.font = async (doc, name = 'Helvetica') => {
    const L = await P.lib();
    let m = fontCache.get(doc); if (!m) fontCache.set(doc, m = {});
    return m[name] || (m[name] = await doc.embedFont(L.StandardFonts[name] || L.StandardFonts.Helvetica));
  };

  const isPdf = b => new TextDecoder('latin1').decode(b.subarray(0, 1024)).includes('%PDF');
  P.isPdf = isPdf;

  /** Load with pdf-lib. Restriction-only encryption (no open password) is removed automatically. */
  P.load = async (bytes, opts = {}) => {
    const L = await P.lib();
    if (!isPdf(bytes)) throw new Error("That file doesn't look like a PDF.");
    try { return await L.PDFDocument.load(bytes, { updateMetadata: false, ...opts }); }
    catch (e) {
      if (e && /encrypt/i.test(e.message)) {
        await P.part('crypt');
        try { return (await P.crypt.decrypt(bytes, '')).doc; }
        catch (e2) { throw new Error(e2.code === 'PASSWORD' ? 'This PDF is locked with a password. Unlock it first with “Unlock PDF”.' : e2.message); }
      }
      throw new Error('Could not read this PDF (' + (e.message || e) + ').');
    }
  };
  /** pdf.js document; asks for a password if needed */
  P.openJs = async (bytes, password) => {
    const pdfjs = await P.pdfjs();
    try { return await pdfjs.getDocument({ data: bytes.slice(0), password, isEvalSupported: false, verbosity: 0 }).promise; }
    catch (e) {
      if (e && e.name === 'PasswordException') {
        const pw = prompt(e.code === 2 ? 'That password did not work. Try again:' : 'This PDF has an open password. Type it to view the file:');
        if (pw == null) throw new Error('This PDF is password-protected.');
        return P.openJs(bytes, pw);
      }
      throw new Error('Could not read this PDF (' + (e.message || e) + ').');
    }
  };
  /** render a pdf.js page to a canvas */
  P.render = async (page, scale, { bg = '#ffffff', canvas, rotation } = {}) => {
    let vp = page.getViewport({ scale, rotation: rotation == null ? undefined : (page.rotate + rotation) % 360 });
    const maxPx = 36e6, maxSide = 14000;
    let k = Math.min(1, Math.sqrt(maxPx / (vp.width * vp.height)), maxSide / Math.max(vp.width, vp.height));
    if (k < 1) vp = page.getViewport({ scale: scale * k, rotation: rotation == null ? undefined : (page.rotate + rotation) % 360 });
    const c = canvas || document.createElement('canvas');
    c.width = Math.max(1, Math.floor(vp.width)); c.height = Math.max(1, Math.floor(vp.height));
    const ctx = c.getContext('2d');
    if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height); } else ctx.clearRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: ctx, viewport: vp, background: bg || 'rgba(0,0,0,0)' }).promise;
    return c;
  };
  /** render page n (1-based) of pdf.js doc so that it fits in width px */
  P.renderFit = async (pdf, n, width, opts) => { const pg = await pdf.getPage(n); const vp = pg.getViewport({ scale: 1 }); return P.render(pg, width / vp.width, opts); };

  /** "1-3, 5, 8-" → groups of 1-based page numbers */
  P.parseRanges = (str, n) => {
    const groups = [];
    for (let part of String(str || '').split(/[,;]+/)) {
      part = part.trim().toLowerCase(); if (!part) continue;
      const m = part.match(/^(\d+|last|end)?\s*(?:(-|–|—|to|\.\.)\s*(\d+|last|end)?)?$/);
      if (!m || (!m[1] && !m[2])) throw new Error(`I couldn't read “${part}”. Try something like 1-3, 5, 8-`);
      const num = s => (s === 'last' || s === 'end') ? n : parseInt(s, 10);
      const a = m[1] ? num(m[1]) : 1, b = m[2] ? (m[3] ? num(m[3]) : n) : a;
      for (const x of [a, b]) if (x < 1 || x > n) throw new Error(`There is no page ${x}. This PDF has ${n} page${n === 1 ? '' : 's'}.`);
      const g = []; if (a <= b) for (let i = a; i <= b; i++) g.push(i); else for (let i = a; i >= b; i--) g.push(i);
      groups.push(g);
    }
    return groups;
  };
  P.parsePages = (str, n) => P.parseRanges(str, n).flat();
  P.pagesOrAll = (str, n) => String(str || '').trim() ? [...new Set(P.parsePages(str, n))] : Array.from({ length: n }, (_, i) => i + 1);
  /** compress a list of page numbers into "1-3, 7" */
  P.rangeText = nums => { const s = [...new Set(nums)].sort((a, b) => a - b); const out = []; for (let i = 0; i < s.length; i++) { let j = i; while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++; out.push(j > i ? s[i] + '-' + s[j] : String(s[i])); i = j; } return out.join(', '); };

  /** visual page geometry (handles /Rotate and the crop box). Coordinates: origin bottom-left as you see the page. */
  P.vis = page => {
    const box = page.getCropBox();
    const R = (((page.getRotation().angle || 0) % 360) + 360) % 360;
    const w = box.width, hh = box.height, bx = box.x, by = box.y;
    const W = R % 180 ? hh : w, H = R % 180 ? w : hh;
    const toPdf = (dx, dy) => {
      let x, y;
      if (R === 90) { x = w - dy; y = dx; } else if (R === 180) { x = w - dx; y = hh - dy; } else if (R === 270) { x = dy; y = hh - dx; } else { x = dx; y = dy; }
      return { x: x + bx, y: y + by };
    };
    const rectToPdf = (x0, y0, x1, y1) => { const a = toPdf(x0, y0), b = toPdf(x1, y1); return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(a.x - b.x), height: Math.abs(a.y - b.y) }; };
    return { W, H, R, toPdf, rectToPdf, box };
  };
  /** draw upright text at a visual position (x, baseline y), optional extra visual angle (deg, counter-clockwise) */
  P.textAt = async (page, text, x, y, o) => {
    const L = await P.lib(); const v = o.vis || P.vis(page);
    const a = v.toPdf(x, y);
    const font = await P.uniFont(page.doc, o.font, text);
    P.drawStr(page, font.isMix ? text : P.ansi(text), { x: a.x, y: a.y, size: o.size, font, color: o.color, opacity: o.opacity ?? 1, rotate: L.degrees(v.R + (o.angle || 0)) });
  };
  /** place a stamp at one of nine spots: tl tc tr ml mc mr bl bc br */
  P.stampText = async (page, text, o) => {
    const L = await P.lib(); const v = P.vis(page);
    const font = await P.uniFont(page.doc, o.font, text);
    text = font.isMix ? font.prep(text) : P.ansi(text); if (!text) return;
    o = { ...o, font };
    const size = o.size || 11, m = o.margin ?? 28, tw = font.widthOfTextAtSize(text, size);
    const pos = o.pos || 'bc';
    const x = pos[1] === 'l' ? m : pos[1] === 'r' ? v.W - m - tw : (v.W - tw) / 2;
    const y = pos[0] === 't' ? v.H - m - size * 0.75 : pos[0] === 'b' ? m : v.H / 2 - size * 0.35;
    if (o.bg) {
      const pad = 3, r = v.rectToPdf(x - pad, y - size * 0.28 - pad, x + tw + pad, y + size * 0.85 + pad);
      page.drawRectangle({ ...r, color: o.bg, opacity: 1 });
    }
    await P.textAt(page, text, x, y, { ...o, size, vis: v });
    return { x, y, tw };
  };
  /** move the most recently drawn content stream to the back (draw behind the page) */
  P.sendToBack = async page => {
    const L = await P.lib();
    const c = page.node.Contents();
    if (c instanceof L.PDFArray && c.size() > 1) { const last = c.get(c.size() - 1); c.remove(c.size() - 1); c.insert(0, last); }
  };
  P.fmtDate = (d, fmt) => {
    const mo = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const p2 = n => String(n).padStart(2, '0');
    switch (fmt) {
      case 'iso': return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
      case 'us': return `${p2(d.getMonth() + 1)}/${p2(d.getDate())}/${d.getFullYear()}`;
      case 'eu': return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;
      case 'long': return `${mo[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
      case 'longeu': return `${d.getDate()} ${mo[d.getMonth()]} ${d.getFullYear()}`;
      default: return `${mo[d.getMonth()].slice(0, 3)} ${d.getDate()}, ${d.getFullYear()}`;
    }
  };
  P.roman = n => { const t = [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']]; let o = ''; for (const [v, s] of t) while (n >= v) { o += s; n -= v; } return o; };
  P.PAPER = { A3: [841.89, 1190.55], A4: [595.28, 841.89], A5: [419.53, 595.28], Letter: [612, 792], Legal: [612, 1008], Tabloid: [792, 1224] };
  P.paperName = (w, hh) => {
    const a = Math.min(w, hh), b = Math.max(w, hh);
    const all = { ...P.PAPER, B5: [498.9, 708.66], B4: [708.66, 1000.63], Executive: [522, 756], A6: [297.64, 419.53], 'A2': [1190.55, 1683.78], 'A1': [1683.78, 2383.94] };
    for (const k in all) { const [x, y] = all[k]; if (Math.abs(a - x) < 3 && Math.abs(b - y) < 3) return k; }
    return 'Custom';
  };
  P.mm = pt => pt * 25.4 / 72; P.pt = mm => mm * 72 / 25.4;

  /* ============================ UI building blocks ============================ */
  /** A drop zone that turns into a "loaded file" bar. onFile({file,name,base,bytes,size}) may set f.pages. */
  P.pickPdf = (root, { label = 'Drop a PDF here', accept = ACCEPT, onFile, multiple = false }) => {
    const bar = el('div', { class: 'mmp-file', hidden: true });
    const zone = h.drop({
      accept, label, multiple, onFiles: async files => {
        try {
          const list = [];
          for (const file of files) { const bytes = await h.readBytes(file); list.push({ file, name: file.name, base: h.baseName(file.name), bytes, size: file.size }); }
          const f = multiple ? list : list[0];
          await onFile(f);
          bar.innerHTML = '';
          const one = multiple ? null : f;
          bar.append(h.note(one ? `📄 ${one.name} · ${h.fmtBytes(one.size)}${one.pages ? ' · ' + one.pages + ' page' + (one.pages === 1 ? '' : 's') : ''}` : `📄 ${list.length} files loaded`, 'ok'), h.btn('Choose another', () => zone.input.click()));
          bar.hidden = false; zone.hidden = true;
        } catch (e) { console.warn(e); h.toast(e.message || String(e), 'err'); }
      },
    });
    root.append(zone, bar);
    return { zone, bar };
  };
  /** result box: shows size + download button. Auto-downloads once. */
  P.resultBox = () => {
    const box = el('div', { class: 'mm-toolbody' });
    box.show = (data, name, { mime = 'application/pdf', auto = true, note, before } = {}) => {
      const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
      box.innerHTML = '';
      let msg = `✅ Ready: ${name} (${h.fmtBytes(blob.size)})`;
      if (before) { const pct = Math.round((1 - blob.size / before) * 100); msg += pct >= 0 ? ` · ${pct}% smaller than the original ${h.fmtBytes(before)}` : ` · ${-pct}% larger than the original ${h.fmtBytes(before)}`; }
      box.append(h.note(msg + (note ? ' · ' + note : ''), 'ok'), h.row(h.btn('⬇ Download ' + name, () => h.download(blob, name), 'primary')));
      if (auto) h.download(blob, name);
      return blob;
    };
    box.showMany = async (files, zipName, { auto = true, note } = {}) => {
      box.innerHTML = '';
      const total = files.reduce((s, f) => s + (f.data.size ?? f.data.length ?? 0), 0);
      box.append(h.note(`✅ ${files.length} file${files.length === 1 ? '' : 's'} ready (${h.fmtBytes(total)})${note ? ' · ' + note : ''}`, 'ok'));
      const row = h.row(h.btn(files.length > 1 ? '⬇ Download all (ZIP)' : '⬇ Download', () => h.saveAll(files, zipName), 'primary'));
      box.append(row);
      if (files.length > 1 && files.length <= 40) box.append(el('div', { class: 'mmp-bar' }, files.map(f => h.btn(f.name, () => h.download(f.data, f.name), 'small'))));
      if (auto) await h.saveAll(files, zipName);
    };
    return box;
  };
  /** nine-position picker */
  P.posPicker = (value = 'bc', onchange) => {
    const box = el('div', { class: 'mmp-pos' });
    const arrows = { tl: '↖', tc: '↑', tr: '↗', ml: '←', mc: '•', mr: '→', bl: '↙', bc: '↓', br: '↘' };
    box.value = value;
    for (const k of Object.keys(arrows)) {
      const b = el('button', { type: 'button', title: k, class: k === value ? 'on' : '', onclick: () => { box.value = k; box.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); onchange && onchange(k); } }, arrows[k]);
      box.append(b);
    }
    return box;
  };
  P.fontSelect = (v = 'Helvetica') => h.select(FONT_NAMES, v);
  P.paperSelect = (v = 'A4', extra = []) => h.select([...extra, ...Object.keys(P.PAPER).map(k => [k, k + ` (${Math.round(P.mm(P.PAPER[k][0]))}×${Math.round(P.mm(P.PAPER[k][1]))} mm)`])], v);
  /** copy title/author etc. to a new doc */
  P.copyInfo = (src, dst) => { try { const t = src.getTitle(), a = src.getAuthor(), s = src.getSubject(), k = src.getKeywords(); if (t) dst.setTitle(t); if (a) dst.setAuthor(a); if (s) dst.setSubject(s); if (k) dst.setKeywords([k]); } catch { } };
  P.saveDoc = (doc, o = {}) => doc.save({ useObjectStreams: true, ...o });

  /** live preview of page n of some bytes, into a container */
  P.previewer = (label = 'Preview') => {
    const wrap = el('div', { class: 'mmp-prevwrap' }, el('div', { class: 'mm-muted' }, 'The preview will appear here.'));
    let token = 0;
    wrap.show = async (bytes, n = 1, width = 560) => {
      const my = ++token;
      try {
        const pdf = await P.openJs(bytes);
        const c = await P.renderFit(pdf, Math.min(n, pdf.numPages), width * (window.devicePixelRatio > 1 ? 1.5 : 1));
        pdf.destroy();
        if (my !== token) return;
        c.style.maxWidth = width + 'px'; c.style.width = '100%';
        wrap.innerHTML = ''; wrap.append(el('div', { class: 'mm-muted', style: 'margin-bottom:6px;font-weight:600' }, label), c);
      } catch (e) { if (my === token) { wrap.innerHTML = ''; wrap.append(h.note(e.message, 'err')); } }
    };
    return wrap;
  };

  /** thumbnails: render every page once (small), call onThumb(i, dataURL) */
  P.thumbs = async (bytes, onThumb, { width = 150, isAlive = () => true } = {}) => {
    const pdf = await P.openJs(bytes);
    for (let i = 1; i <= pdf.numPages && isAlive(); i++) {
      try { const c = await P.renderFit(pdf, i, width * 1.5); onThumb(i - 1, c.toDataURL('image/jpeg', 0.8), c); } catch (e) { console.warn(e); }
    }
    pdf.destroy();
  };

  /* ============================ page organizer engine ============================ */
  /**
   * Visual page grid. mode: organize | reorder | rotate | delete | duplicate | extract | reverse
   * f = {bytes, name, base}; opts.apply(bytes) replaces the default "download" (used inside the studio).
   */
  P.organizer = async (host, f, mode = 'organize', opts = {}) => {
    const L = await P.lib();
    const src = await P.load(f.bytes);
    const n = src.getPageCount();
    f.pages = n;
    const baseRot = src.getPages().map(p => p.getRotation().angle || 0);
    let uid = 0;
    const mk = (s, extra = {}) => ({ id: ++uid, src: s, rot: 0, sel: false, del: false, ...extra });
    let items = Array.from({ length: n }, (_, i) => mk(i));
    if (mode === 'reverse') items.reverse();
    const thumbs = [];
    let alive = true;
    const grid = el('div', { class: 'mmp-grid' });
    const status = el('div', { class: 'mm-muted', style: 'font-weight:600' });
    const result = P.resultBox();
    let dragId = null;

    const counts = () => {
      const sel = items.filter(i => i.sel).length, del = items.filter(i => i.del).length;
      const kept = items.length - del;
      status.textContent = mode === 'delete' ? `${del} page${del === 1 ? '' : 's'} marked for removal · ${kept} will stay`
        : mode === 'extract' ? `${sel} page${sel === 1 ? '' : 's'} selected to extract`
          : `${items.length} page${items.length === 1 ? '' : 's'}${sel ? ' · ' + sel + ' selected' : ''}${del ? ' · ' + del + ' marked to delete' : ''}`;
      if (mainBtn) mainBtn.textContent = mainLabel();
    };
    const imgFor = it => {
      const im = el('img', { alt: 'Page ' + (it.src + 1) });
      if (thumbs[it.src]) im.src = thumbs[it.src];
      im.style.transform = `rotate(${it.rot}deg)`;
      return im;
    };
    const move = (id, toIdx) => { const from = items.findIndex(x => x.id === id); const [it] = items.splice(from, 1); items.splice(Math.max(0, Math.min(items.length, toIdx)), 0, it); };
    const draw = () => {
      grid.innerHTML = '';
      items.forEach((it, idx) => {
        const btn = (label, title, fn) => el('button', { type: 'button', title, onclick: e => { e.stopPropagation(); fn(); draw(); } }, label);
        const btns = [];
        if (['organize', 'reorder', 'reverse'].includes(mode)) btns.push(btn('◀', 'Move earlier', () => move(it.id, idx - 1)), btn('▶', 'Move later', () => move(it.id, idx + 1)));
        if (['organize', 'rotate'].includes(mode)) btns.push(btn('⟲', 'Rotate left', () => { it.rot = (it.rot + 270) % 360; }), btn('⟳', 'Rotate right', () => { it.rot = (it.rot + 90) % 360; }));
        if (['organize', 'duplicate'].includes(mode)) btns.push(btn('⧉', 'Duplicate this page', () => items.splice(idx + 1, 0, mk(it.src, { rot: it.rot }))));
        if (mode === 'organize' || (mode === 'duplicate' && items.filter(x => x.src === it.src).length > 1)) btns.push(btn('✕', 'Remove this page', () => items.splice(idx, 1)));
        const card = el('div', { class: 'mmp-page' + (it.sel ? ' sel' : '') + (it.del ? ' del' : ''), draggable: ['organize', 'reorder', 'reverse', 'duplicate'].includes(mode) ? 'true' : 'false', title: 'Click to ' + (mode === 'delete' ? 'mark for removal' : 'select') },
          el('div', { class: 'mmp-pimg' }, imgFor(it)),
          el('div', { class: 'mmp-pnum' }, String(idx + 1), it.src < 0 ? el('small', null, ' (blank)') : it.src !== idx ? el('small', null, ` (was ${it.src + 1})`) : null, it.rot ? el('small', null, ` ↻${it.rot}°`) : null),
          btns.length ? el('div', { class: 'mmp-pbtns' }, btns) : null);
        card.dataset.src = it.src;
        card.onclick = () => { if (mode === 'delete') it.del = !it.del; else it.sel = !it.sel; card.classList.toggle('sel', it.sel); card.classList.toggle('del', it.del); counts(); };
        card.ondragstart = e => { dragId = it.id; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', String(it.id)); } catch { } card.classList.add('drag'); };
        card.ondragend = () => { card.classList.remove('drag'); grid.querySelectorAll('.ins-a,.ins-b').forEach(x => x.classList.remove('ins-a', 'ins-b')); };
        card.ondragover = e => { if (dragId == null) return; e.preventDefault(); const r = card.getBoundingClientRect(); const after = e.clientX > r.left + r.width / 2; card.classList.toggle('ins-a', after); card.classList.toggle('ins-b', !after); };
        card.ondragleave = () => card.classList.remove('ins-a', 'ins-b');
        card.ondrop = e => {
          e.preventDefault(); if (dragId == null || dragId === it.id) return;
          const r = card.getBoundingClientRect(); const after = e.clientX > r.left + r.width / 2;
          const from = items.findIndex(x => x.id === dragId); const [moved] = items.splice(from, 1);
          let to = items.findIndex(x => x.id === it.id) + (after ? 1 : 0);
          items.splice(to, 0, moved); dragId = null; draw();
        };
        grid.append(card);
      });
      counts();
    };
    const refreshImgs = () => grid.querySelectorAll('.mmp-page').forEach(c => { const s = +c.dataset.src; const im = c.querySelector('img'); if (thumbs[s] && !im.src) im.src = thumbs[s]; });
    P.thumbs(f.bytes, (i, url) => { thumbs[i] = url; refreshImgs(); }, { isAlive: () => alive && host.isConnected });

    /* --- toolbar --- */
    const selWhere = fn => { items.forEach((it, i) => { it.sel = fn(it, i); }); draw(); };
    const rangeIn = h.input({ placeholder: mode === 'delete' ? 'e.g. 2-4, 9' : 'e.g. 1-3, 7', style: 'max-width:170px' });
    const applyRange = fn => { try { const want = new Set(P.parsePages(rangeIn.value, items.length)); items.forEach((it, i) => fn(it, want.has(i + 1))); draw(); } catch (e) { h.toast(e.message, 'err'); } };
    const selBtns = [h.btn('All', () => selWhere(() => true), 'small'), h.btn('None', () => selWhere(() => false), 'small'), h.btn('Odd', () => selWhere((_, i) => i % 2 === 0), 'small'), h.btn('Even', () => selWhere((_, i) => i % 2 === 1), 'small')];
    const rotSel = deg => { const s = items.filter(i => i.sel); (s.length ? s : items).forEach(it => { it.rot = (it.rot + deg + 360) % 360; }); draw(); };
    const bar = el('div', { class: 'mmp-bar' });
    let mainBtn = null;
    const keepItems = () => mode === 'extract' ? items.filter(i => i.sel) : items.filter(i => !i.del);
    const mainLabel = () => {
      const k = keepItems().length;
      return { organize: '💾 Save PDF', reorder: '💾 Save new order', rotate: '💾 Save rotated PDF', delete: `🗑️ Remove ${items.filter(i => i.del).length} & save`, duplicate: '💾 Save PDF', extract: `📤 Extract ${k} page${k === 1 ? '' : 's'}`, reverse: '💾 Save reversed PDF' }[mode];
    };
    const eachSeparately = h.check('Save each page as its own PDF', false);
    const copies = h.num({ value: 1, min: 1, max: 20, style: 'width:70px' });
    const placement = h.select([['after', 'right after each page'], ['end', 'at the end']], 'after');
    if (mode === 'organize') {
      bar.append(el('b', null, 'Select:'), ...selBtns, el('span', { class: 'mmp-spacer' }),
        h.btn('⟲ Rotate left', () => rotSel(-90), 'small'), h.btn('⟳ Rotate right', () => rotSel(90), 'small'),
        h.btn('⧉ Duplicate selected', () => { const out = []; items.forEach(it => { out.push(it); if (it.sel) out.push(mk(it.src, { rot: it.rot })); }); items = out; draw(); }, 'small'),
        h.btn('✕ Delete selected', () => { if (!items.some(i => i.sel)) return h.toast('Click some pages to select them first'); items = items.filter(i => !i.sel); draw(); }, 'small'),
        h.btn('⇅ Reverse', () => { items.reverse(); draw(); }, 'small'), h.btn('↺ Reset', () => { items = Array.from({ length: n }, (_, i) => mk(i)); draw(); }, 'small'),
        h.btn('＋ Blank page', () => { items.push(mk(-1)); draw(); }, 'small'));
    } else if (mode === 'reorder' || mode === 'reverse') {
      const from = h.num({ min: 1, value: 1, style: 'width:70px' }), to = h.num({ min: 1, value: 1, style: 'width:70px' });
      bar.append(mode === 'reverse' ? el('b', null, 'Pages are shown in reverse order. You can still drag them.') : el('b', null, 'Drag pages to reorder, or move:'),
        el('span', null, 'page'), from, el('span', null, 'to position'), to,
        h.btn('Move', () => { const a = +from.value, b = +to.value; if (!(a >= 1 && a <= items.length && b >= 1 && b <= items.length)) return h.toast('Positions must be between 1 and ' + items.length, 'err'); move(items[a - 1].id, b - 1); draw(); }, 'small'),
        el('span', { class: 'mmp-spacer' }), h.btn('⇅ Reverse', () => { items.reverse(); draw(); }, 'small'), h.btn('↺ Original order', () => { items.sort((a, b) => a.src - b.src); draw(); }, 'small'));
    } else if (mode === 'rotate') {
      bar.append(el('b', null, 'Select:'), ...selBtns, el('span', null, 'or pages'), rangeIn, h.btn('Select', () => applyRange((it, on) => { it.sel = on; }), 'small'), el('span', { class: 'mmp-spacer' }),
        h.btn('⟲ 90° left', () => rotSel(-90), 'teal'), h.btn('⟳ 90° right', () => rotSel(90), 'teal'), h.btn('↻ 180°', () => rotSel(180), 'teal'), h.btn('Reset', () => { items.forEach(i => { i.rot = 0; }); draw(); }, 'small'));
    } else if (mode === 'delete') {
      bar.append(el('b', null, 'Click pages to mark them, or type pages:'), rangeIn, h.btn('Mark', () => applyRange((it, on) => { if (on) it.del = true; }), 'small'), h.btn('Clear marks', () => { items.forEach(i => { i.del = false; }); draw(); }, 'small'));
    } else if (mode === 'duplicate') {
      bar.append(el('b', null, 'Select pages, then make'), copies, el('span', null, 'extra cop(ies)'), placement,
        h.btn('⧉ Duplicate', () => {
          const sel = items.filter(i => i.sel); if (!sel.length) return h.toast('Click the pages you want to copy first', 'err');
          const c = Math.max(1, Math.min(20, +copies.value || 1));
          if (placement.value === 'end') { for (let k = 0; k < c; k++) sel.forEach(it => items.push(mk(it.src, { rot: it.rot }))); }
          else { const out = []; items.forEach(it => { out.push(it); if (it.sel) for (let k = 0; k < c; k++) out.push(mk(it.src, { rot: it.rot })); }); items = out; }
          items.forEach(i => { i.sel = false; }); draw(); h.toast('Copies added ✨');
        }, 'teal'), h.btn('↺ Reset', () => { items = Array.from({ length: n }, (_, i) => mk(i)); draw(); }, 'small'), el('span', null, 'or press ⧉ under a page.'));
    } else if (mode === 'extract') {
      bar.append(el('b', null, 'Click the pages to keep, or type:'), rangeIn, h.btn('Select', () => applyRange((it, on) => { it.sel = on; }), 'small'), ...selBtns, eachSeparately);
    }

    const build = async list => {
      const out = await L.PDFDocument.create();
      const real = list.filter(i => i.src >= 0);
      const copied = await out.copyPages(src, real.map(i => i.src));
      let k = 0;
      for (const it of list) {
        if (it.src < 0) { const prev = out.getPageCount() ? out.getPage(out.getPageCount() - 1).getSize() : { width: 595.28, height: 841.89 }; out.addPage([prev.width, prev.height]); continue; }
        const pg = copied[k++];
        pg.setRotation(L.degrees(((baseRot[it.src] + it.rot) % 360 + 360) % 360));
        out.addPage(pg);
      }
      P.copyInfo(src, out);
      return P.saveDoc(out);
    };
    const suffix = { organize: 'organized', reorder: 'reordered', rotate: 'rotated', delete: 'trimmed', duplicate: 'duplicated', extract: 'extracted', reverse: 'reversed' }[mode];
    mainBtn = h.btn('', () => h.busy(mainBtn, async () => {
      const list = keepItems();
      if (!list.length) throw new Error(mode === 'extract' ? 'Select at least one page to extract.' : 'That would leave no pages!');
      if (mode === 'extract' && eachSeparately.input.checked) {
        const files = [];
        for (const it of list) files.push({ name: `${f.base}-page-${it.src + 1}.pdf`, data: await build([it]) });
        return result.showMany(files, f.base + '-pages.zip');
      }
      const bytes = await build(list);
      if (opts.apply) return opts.apply(bytes);
      result.show(bytes, `${f.base}-${suffix}.pdf`);
    }), 'primary');
    mainBtn.textContent = mainLabel();
    const tips = {
      organize: 'Drag pages to reorder. Click to select, then use the buttons above, or the small buttons under each page.',
      reorder: 'Drag a page and drop it where it should go (a gold line shows the spot). The ◀ ▶ buttons nudge a page one step.',
      rotate: 'Use ⟲ ⟳ under a page to turn just that page, or select pages and use the big buttons. With nothing selected, the big buttons turn every page.',
      delete: 'Pages with a red ✕ will be removed. Click again to keep a page.',
      duplicate: 'Copies appear right in the grid, so you can check before saving.',
      extract: 'Selected pages are copied into a new PDF in the order shown. The original file is not changed.',
      reverse: 'The last page becomes the first. Handy for scans fed in the wrong way round.',
    };
    host.append(h.card(el('div', { class: 'mm-toolbody' }, bar, el('div', { class: 'mm-muted' }, tips[mode]), status)), grid, h.row(mainBtn), result);
    draw();
    return () => { alive = false; };
  };

  /* register a part-hosted tool: loads the part file on first use */
  const T = (id, fn) => MM.tool(id, (root, hh) => { h = hh; return fn(root, hh); });
  const fromPart = (id, part) => T(id, async (root, hh) => { await P.part(part); return P.impl[id](root, hh); });

  /* ============================ page tools ============================ */
  const orgTool = (id, mode, label) => T(id, root => {
    let cleanup = null; const host = el('div', { class: 'mm-toolbody' });
    P.pickPdf(root, { label: label || 'Drop a PDF to see its pages', onFile: async f => { if (cleanup) cleanup(); host.innerHTML = ''; cleanup = await P.organizer(host, f, mode); } });
    root.append(host);
    return () => cleanup && cleanup();
  });
  orgTool('pdf-organizer', 'organize');
  orgTool('pdf-reorder', 'reorder');
  orgTool('pdf-rotate', 'rotate');
  orgTool('pdf-delete-pages', 'delete', 'Drop a PDF to pick pages to remove');
  orgTool('pdf-duplicate', 'duplicate');
  orgTool('pdf-extract', 'extract', 'Drop a PDF to pick pages to extract');
  orgTool('pdf-reverse', 'reverse');

  /* --- Merge --- */
  T('pdf-merge', root => {
    const files = [];
    const list = el('div', { class: 'mmp-list' });
    const result = P.resultBox();
    const blankBetween = h.check('Add a blank page between files', false);
    const name = h.input({ value: 'merged.pdf' });
    let drag = null;
    const add = async fl => {
      for (const file of fl) {
        try {
          const bytes = await h.readBytes(file);
          const doc = await P.load(bytes);
          const item = { file, bytes, doc, pages: doc.getPageCount(), range: h.input({ placeholder: 'all pages', style: 'max-width:140px' }), thumb: el('img', { class: 'mmp-ithumb', alt: '' }) };
          files.push(item);
          P.openJs(bytes).then(async pdf => { const c = await P.renderFit(pdf, 1, 110); item.thumb.src = c.toDataURL('image/jpeg', .8); pdf.destroy(); }).catch(() => { });
        } catch (e) { h.toast(file.name + ': ' + e.message, 'err'); }
      }
      draw();
    };
    const draw = () => {
      list.innerHTML = '';
      if (!files.length) list.append(el('div', { class: 'mm-muted' }, 'No files yet. Add two or more PDFs.'));
      files.forEach((it, i) => {
        const row = el('div', { class: 'mmp-item', draggable: 'true' },
          el('span', { class: 'mmp-handle', title: 'Drag to reorder' }, '⠿'), it.thumb,
          el('span', { class: 'mmp-iname', title: it.file.name }, `${i + 1}. ${it.file.name}`),
          el('span', { class: 'mm-muted' }, `${it.pages} page${it.pages === 1 ? '' : 's'} · ${h.fmtBytes(it.file.size)}`),
          el('label', { class: 'mm-muted', style: 'display:flex;gap:6px;align-items:center' }, 'Pages', it.range),
          h.btn('↑', () => { if (i) { files.splice(i - 1, 0, files.splice(i, 1)[0]); draw(); } }, 'small'),
          h.btn('↓', () => { if (i < files.length - 1) { files.splice(i + 1, 0, files.splice(i, 1)[0]); draw(); } }, 'small'),
          h.btn('✕', () => { files.splice(i, 1); draw(); }, 'small danger'));
        row.ondragstart = () => { drag = i; };
        row.ondragover = e => { e.preventDefault(); const r = row.getBoundingClientRect(); const after = e.clientY > r.top + r.height / 2; row.classList.toggle('ins-a', after); row.classList.toggle('ins-b', !after); };
        row.ondragleave = () => row.classList.remove('ins-a', 'ins-b');
        row.ondrop = e => { e.preventDefault(); if (drag == null) return; const r = row.getBoundingClientRect(); const after = e.clientY > r.top + r.height / 2; const [m] = files.splice(drag, 1); let to = i + (after ? 1 : 0); if (drag < i) to--; files.splice(to, 0, m); drag = null; draw(); };
        list.append(row);
      });
    };
    const go = h.btn('🧩 Merge PDFs', () => h.busy(go, async () => {
      if (files.length < 2) throw new Error('Add at least two PDFs to merge.');
      const L = await P.lib(); const out = await L.PDFDocument.create();
      for (let i = 0; i < files.length; i++) {
        const it = files[i];
        const idx = P.pagesOrAll(it.range.value, it.pages).map(n => n - 1);
        const pages = await out.copyPages(it.doc, idx);
        pages.forEach(p => out.addPage(p));
        if (blankBetween.input.checked && i < files.length - 1) { const s = pages[pages.length - 1].getSize(); out.addPage([s.width, s.height]); }
      }
      let nm = name.value.trim() || 'merged.pdf'; if (!/\.pdf$/i.test(nm)) nm += '.pdf';
      result.show(await P.saveDoc(out), nm, { note: out.getPageCount() + ' pages' });
    }), 'primary');
    root.append(h.drop({ accept: ACCEPT, multiple: true, label: 'Drop PDFs to merge (add more any time)', onFiles: add }),
      h.card(el('div', { class: 'mm-toolbody' }, el('div', { class: 'mmp-bar' }, el('b', null, 'Order'), el('span', { class: 'mm-muted' }, 'drag rows or use ↑ ↓ · type page ranges to merge only some pages'), el('span', { class: 'mmp-spacer' }),
        h.btn('Sort A→Z', () => { files.sort((a, b) => a.file.name.localeCompare(b.file.name, undefined, { numeric: true })); draw(); }, 'small'), h.btn('Clear', () => { files.length = 0; draw(); }, 'small')), list,
        h.row(h.field('Output file name', name), blankBetween), h.row(go))), result);
    draw();
  });

  /* --- Split --- */
  T('pdf-split', root => {
    let f = null, doc = null;
    const mode = h.select([['ranges', 'By ranges (each range is a file)'], ['every', 'Every page is its own file'], ['n', 'Every N pages'], ['at', 'Split after certain pages']], 'ranges');
    const ranges = h.input({ placeholder: 'e.g. 1-3, 4-6, 7-' });
    const nIn = h.num({ value: 2, min: 1 });
    const at = h.input({ placeholder: 'e.g. 3, 8 → pages 1-3, 4-8, 9-end' });
    const fRanges = h.field('Ranges', ranges, 'Commas separate the files. 5- means 5 to the end.'), fN = h.field('Pages per file', nIn), fAt = h.field('Split after pages', at);
    const plan = el('div', { class: 'mm-muted' });
    const result = P.resultBox();
    const groups = () => {
      const n = doc.getPageCount();
      if (mode.value === 'every') return Array.from({ length: n }, (_, i) => [i + 1]);
      if (mode.value === 'n') { const k = Math.max(1, parseInt(nIn.value) || 1); const g = []; for (let i = 1; i <= n; i += k) g.push(Array.from({ length: Math.min(k, n - i + 1) }, (_, j) => i + j)); return g; }
      if (mode.value === 'at') { const cuts = [...new Set(P.parsePages(at.value, n))].sort((a, b) => a - b).filter(x => x < n); const g = []; let s = 1; for (const c of [...cuts, n]) { g.push(Array.from({ length: c - s + 1 }, (_, j) => s + j)); s = c + 1; } return g; }
      const g = P.parseRanges(ranges.value, n); if (!g.length) throw new Error('Type at least one range, like 1-3.'); return g;
    };
    const upd = () => {
      fRanges.hidden = mode.value !== 'ranges'; fN.hidden = mode.value !== 'n'; fAt.hidden = mode.value !== 'at';
      if (!doc) return;
      try { const g = groups(); plan.textContent = `This makes ${g.length} file${g.length === 1 ? '' : 's'}: ` + g.slice(0, 12).map(x => P.rangeText(x)).join(' | ') + (g.length > 12 ? ' …' : ''); }
      catch (e) { plan.textContent = '⚠️ ' + e.message; }
    };
    [mode, ranges, nIn, at].forEach(x => x.addEventListener('input', upd));
    const go = h.btn('✂️ Split PDF', () => h.busy(go, async () => {
      if (!doc) throw new Error('Choose a PDF first.');
      const L = await P.lib(); const g = groups(); const files = [];
      for (const grp of g) {
        const out = await L.PDFDocument.create(); (await out.copyPages(doc, grp.map(x => x - 1))).forEach(p => out.addPage(p));
        files.push({ name: `${f.base}-${grp.length === 1 ? 'page-' + grp[0] : 'pages-' + P.rangeText(grp).replace(/, /g, '_')}.pdf`, data: await P.saveDoc(out) });
      }
      await result.showMany(files, f.base + '-split.zip');
    }), 'primary');
    const opts = h.card(el('div', { class: 'mm-toolbody' }, h.row(h.field('How to split', mode), fRanges, fN, fAt), plan, h.row(go)));
    opts.hidden = true;
    P.pickPdf(root, { onFile: async ff => { f = ff; doc = await P.load(f.bytes); f.pages = doc.getPageCount(); if (!ranges.value) ranges.value = f.pages > 1 ? `1-${Math.ceil(f.pages / 2)}, ${Math.ceil(f.pages / 2) + 1}-` : '1'; opts.hidden = false; upd(); } });
    root.append(opts, result); upd();
  });

  /* --- simple "pick pages and keep them" engine (odd/even, remove by range) --- */
  T('pdf-extract-odd-even', root => {
    let f = null, doc = null;
    const which = h.select([['odd', 'Odd pages (1, 3, 5…)'], ['even', 'Even pages (2, 4, 6…)'], ['both', 'Both, as two separate files']], 'odd');
    const rev = h.check('Reverse the even pages (for back sides scanned last-to-first)', false);
    const result = P.resultBox();
    const go = h.btn('📤 Extract', () => h.busy(go, async () => {
      const L = await P.lib(); const n = doc.getPageCount();
      const make = async (par, reverse) => { let idx = []; for (let i = par === 'odd' ? 0 : 1; i < n; i += 2) idx.push(i); if (reverse) idx.reverse(); if (!idx.length) throw new Error('This PDF has no ' + par + ' pages.'); const out = await L.PDFDocument.create(); (await out.copyPages(doc, idx)).forEach(p => out.addPage(p)); return P.saveDoc(out); };
      if (which.value === 'both') await result.showMany([{ name: f.base + '-odd.pdf', data: await make('odd') }, { name: f.base + '-even.pdf', data: await make('even', rev.input.checked) }], f.base + '-odd-even.zip');
      else result.show(await make(which.value, which.value === 'even' && rev.input.checked), `${f.base}-${which.value}.pdf`);
    }), 'primary');
    const opts = h.card(el('div', { class: 'mm-toolbody' }, h.row(h.field('Which pages', which)), rev, h.row(go))); opts.hidden = true;
    P.pickPdf(root, { onFile: async ff => { f = ff; doc = await P.load(f.bytes); f.pages = doc.getPageCount(); opts.hidden = false; } });
    root.append(opts, result);
  });

  T('pdf-delete-blank', root => {
    let f = null, doc = null;
    const ranges = h.input({ placeholder: 'e.g. 2-4, 9, last' });
    const info = el('div', { class: 'mm-muted' });
    const thr = h.range({ min: 0, max: 1, step: 0.01, value: 0.05 });
    const result = P.resultBox();
    const upd = () => { if (!doc) return; try { const p = [...new Set(P.parsePages(ranges.value, doc.getPageCount()))]; info.textContent = p.length ? `Removing ${p.length} page(s): ${P.rangeText(p)} · ${doc.getPageCount() - p.length} will stay.` : 'Type the pages to remove.'; } catch (e) { info.textContent = '⚠️ ' + e.message; } };
    ranges.oninput = upd;
    const detect = h.btn('🔍 Find blank pages for me', () => h.busy(detect, async () => {
      const pdf = await P.openJs(f.bytes); const blank = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const c = await P.renderFit(pdf, i, 400); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
        let ink = 0; for (let k = 0; k < d.length; k += 4) if (d[k] + d[k + 1] + d[k + 2] < 600) ink++;
        if (ink / (c.width * c.height) * 100 <= +thr.value) blank.push(i);
      }
      pdf.destroy();
      ranges.value = P.rangeText(blank); upd();
      h.toast(blank.length ? `Found ${blank.length} blank-looking page(s)` : 'No blank pages found');
    }));
    const go = h.btn('🗑️ Remove pages', () => h.busy(go, async () => {
      const L = await P.lib(); const n = doc.getPageCount(); const drop = new Set(P.parsePages(ranges.value, n));
      if (!drop.size) throw new Error('Type the pages to remove first.');
      const keep = []; for (let i = 1; i <= n; i++) if (!drop.has(i)) keep.push(i - 1);
      if (!keep.length) throw new Error('That would remove every page!');
      const out = await L.PDFDocument.create(); (await out.copyPages(doc, keep)).forEach(p => out.addPage(p)); P.copyInfo(doc, out);
      result.show(await P.saveDoc(out), f.base + '-removed.pdf', { note: keep.length + ' pages kept' });
    }), 'primary');
    const opts = h.card(el('div', { class: 'mm-toolbody' }, h.row(h.field('Pages to remove', ranges, 'Ranges like 2-4, single pages, or “last”.')), info,
      h.row(detect, h.field('Blank means less ink than (%)', thr)), h.row(go))); opts.hidden = true;
    P.pickPdf(root, { onFile: async ff => { f = ff; doc = await P.load(f.bytes); f.pages = doc.getPageCount(); opts.hidden = false; upd(); } });
    root.append(opts, result);
  });

  /* --- Interleave front and back scans --- */
  T('pdf-interleave', root => {
    let A = null, B = null;
    const lab = (t) => el('div', { class: 'mm-muted', style: 'font-weight:600' }, t);
    const aInfo = lab('Fronts: no file yet'), bInfo = lab('Backs: no file yet');
    const rev = h.check('Back pages are in reverse order (scanned the stack upside down)', true);
    const single = h.check('Both sides are in ONE file (fronts first, then backs)', false);
    const result = P.resultBox();
    const load = async (file, which) => { try { const bytes = await h.readBytes(file); const doc = await P.load(bytes); const o = { name: file.name, doc }; if (which === 'a') { A = o; aInfo.textContent = `Fronts: ${file.name} · ${doc.getPageCount()} pages`; } else { B = o; bInfo.textContent = `Backs: ${file.name} · ${doc.getPageCount()} pages`; } } catch (e) { h.toast(e.message, 'err'); } };
    const zb = h.drop({ accept: ACCEPT, label: 'Back sides PDF', onFiles: ([f]) => load(f, 'b') });
    single.input.onchange = () => { zb.hidden = bInfo.hidden = single.input.checked; };
    const go = h.btn('🔀 Interleave', () => h.busy(go, async () => {
      const L = await P.lib();
      if (!A) throw new Error('Add the fronts PDF first.');
      let fronts, backs, srcA = A.doc, srcB;
      if (single.input.checked) { const n = A.doc.getPageCount(); const half = Math.ceil(n / 2); fronts = [...Array(half).keys()]; backs = Array.from({ length: n - half }, (_, i) => half + i); srcB = A.doc; }
      else { if (!B) throw new Error('Add the backs PDF too.'); fronts = [...Array(A.doc.getPageCount()).keys()]; backs = [...Array(B.doc.getPageCount()).keys()]; srcB = B.doc; }
      if (rev.input.checked) backs.reverse();
      const out = await L.PDFDocument.create();
      const pa = await out.copyPages(srcA, fronts), pb = await out.copyPages(srcB, backs);
      for (let i = 0; i < Math.max(pa.length, pb.length); i++) { if (pa[i]) out.addPage(pa[i]); if (pb[i]) out.addPage(pb[i]); }
      const warn = pa.length !== pb.length ? ` · note: ${pa.length} fronts and ${pb.length} backs, extras were added at the end` : '';
      result.show(await P.saveDoc(out), h.baseName(A.name) + '-interleaved.pdf', { note: out.getPageCount() + ' pages' + warn });
    }), 'primary');
    root.append(h.grid(h.drop({ accept: ACCEPT, label: 'Front sides PDF', onFiles: ([f]) => load(f, 'a') }), zb),
      h.card(el('div', { class: 'mm-toolbody' }, aInfo, bInfo, single, rev, h.row(go))), result);
  });

  /* --- Images to PDF --- */
  const exifOrientation = bytes => {
    if (bytes[0] !== 0xFF || bytes[1] !== 0xD8) return 1;
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength); let o = 2;
    while (o + 4 < bytes.length) {
      if (bytes[o] !== 0xFF) return 1; const mk = bytes[o + 1], len = dv.getUint16(o + 2);
      if (mk === 0xE1 && dv.getUint32(o + 4) === 0x45786966) {
        const t = o + 10, le = dv.getUint16(t) === 0x4949; const g16 = p => dv.getUint16(p, le), g32 = p => dv.getUint32(p, le);
        const ifd = t + g32(t + 4); const cnt = g16(ifd);
        for (let i = 0; i < cnt; i++) { const e = ifd + 2 + i * 12; if (g16(e) === 0x0112) return g16(e + 8); }
        return 1;
      }
      if (mk === 0xDA) return 1; o += 2 + len;
    }
    return 1;
  };
  T('images-to-pdf', root => {
    const imgs = [];
    const list = el('div', { class: 'mmp-grid' });
    const size = P.paperSelect('A4', [['fit', 'Same as each image']]);
    const orient = h.select([['auto', 'Auto (match the image)'], ['portrait', 'Portrait'], ['landscape', 'Landscape']], 'auto');
    const margin = h.num({ value: 10, min: 0, max: 60 });
    const fit = h.select([['contain', 'Fit whole image'], ['cover', 'Fill the page (may crop)'], ['stretch', 'Stretch to fill']], 'contain');
    const quality = h.select([['orig', 'Keep originals (best quality)'], ['0.85', 'Smaller file (JPEG 85%)'], ['0.65', 'Smallest file (JPEG 65%)']], 'orig');
    const name = h.input({ value: 'images.pdf' });
    const result = P.resultBox();
    let drag = null;
    const draw = () => {
      list.innerHTML = '';
      if (!imgs.length) list.append(el('div', { class: 'mm-muted' }, 'No images yet.'));
      imgs.forEach((it, i) => {
        const card = el('div', { class: 'mmp-page', draggable: 'true' }, el('div', { class: 'mmp-pimg' }, el('img', { src: it.url, alt: it.file.name })),
          el('div', { class: 'mmp-pnum', style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap' }, `${i + 1}. ${it.file.name}`),
          el('div', { class: 'mmp-pbtns' }, el('button', { type: 'button', onclick: () => { if (i) { imgs.splice(i - 1, 0, imgs.splice(i, 1)[0]); draw(); } } }, '◀'), el('button', { type: 'button', onclick: () => { if (i < imgs.length - 1) { imgs.splice(i + 1, 0, imgs.splice(i, 1)[0]); draw(); } } }, '▶'), el('button', { type: 'button', onclick: () => { URL.revokeObjectURL(it.url); imgs.splice(i, 1); draw(); } }, '✕')));
        card.ondragstart = () => { drag = i; };
        card.ondragover = e => e.preventDefault();
        card.ondrop = e => { e.preventDefault(); if (drag == null || drag === i) return; const [m] = imgs.splice(drag, 1); imgs.splice(i, 0, m); drag = null; draw(); };
        list.append(card);
      });
    };
    const add = async fl => {
      for (const file of fl) {
        if (!/^image\//.test(file.type) && !/\.(heic|heif|avif|webp|bmp|gif|jpe?g|png|svg)$/i.test(file.name)) { h.toast(file.name + ' is not an image', 'err'); continue; }
        imgs.push({ file, url: URL.createObjectURL(file) });
      }
      if (imgs.length && name.value === 'images.pdf' && fl[0]) name.value = h.baseName(fl[0].name) + '.pdf';
      draw();
    };
    const toBytes = async it => {
      let file = it.file;
      if (/heic|heif/i.test(file.type) || /\.(heic|heif)$/i.test(file.name)) { const conv = await h.vendor('heic2any'); file = await conv({ blob: file, toType: 'image/jpeg', quality: 0.92 }); if (Array.isArray(file)) file = file[0]; }
      const bytes = await h.readBytes(file);
      const isJpg = bytes[0] === 0xFF && bytes[1] === 0xD8, isPng = bytes[0] === 0x89 && bytes[1] === 0x50;
      const q = quality.value;
      if (q === 'orig' && isPng) return { bytes, type: 'png' };
      if (q === 'orig' && isJpg && exifOrientation(bytes) === 1) return { bytes, type: 'jpg' };
      const img = await h.loadImage(file);
      const { c, ctx } = h.canvas(img.naturalWidth, img.naturalHeight);
      const opaque = q !== 'orig' || isJpg;
      if (opaque) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
      ctx.drawImage(img, 0, 0);
      if (img.src.startsWith('blob:') && img.src !== it.url) URL.revokeObjectURL(img.src);
      const blob = await h.toBlob(c, opaque ? 'image/jpeg' : 'image/png', opaque ? (q === 'orig' ? 0.95 : +q) : undefined);
      return { bytes: new Uint8Array(await blob.arrayBuffer()), type: opaque ? 'jpg' : 'png' };
    };
    const go = h.btn('📄 Make PDF', () => h.busy(go, async () => {
      if (!imgs.length) throw new Error('Add some images first.');
      const L = await P.lib(); const doc = await L.PDFDocument.create();
      for (const it of imgs) {
        const { bytes, type } = await toBytes(it);
        const im = type === 'png' ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
        let pw, ph; const m = P.pt(+margin.value || 0);
        if (size.value === 'fit') { pw = im.width * 0.75 + 2 * m; ph = im.height * 0.75 + 2 * m; }
        else { [pw, ph] = P.PAPER[size.value]; const land = orient.value === 'landscape' || (orient.value === 'auto' && im.width > im.height); if (land) [pw, ph] = [ph, pw]; }
        const page = doc.addPage([pw, ph]);
        const bw = pw - 2 * m, bh = ph - 2 * m;
        let w = bw, hh = bh;
        if (fit.value !== 'stretch') { const s = (fit.value === 'cover' ? Math.max : Math.min)(bw / im.width, bh / im.height); w = im.width * s; hh = im.height * s; }
        if (fit.value === 'cover') {
          page.pushOperators(L.pushGraphicsState(), L.rectangle(m, m, bw, bh), L.clip(), L.endPath());
          page.drawImage(im, { x: m + (bw - w) / 2, y: m + (bh - hh) / 2, width: w, height: hh });
          page.pushOperators(L.popGraphicsState());
        } else page.drawImage(im, { x: m + (bw - w) / 2, y: m + (bh - hh) / 2, width: w, height: hh });
      }
      let nm = name.value.trim() || 'images.pdf'; if (!/\.pdf$/i.test(nm)) nm += '.pdf';
      result.show(await P.saveDoc(doc), nm, { note: imgs.length + ' pages' });
    }), 'primary');
    root.append(h.drop({ accept: 'image/*,.heic,.heif', multiple: true, label: 'Drop images (JPG, PNG, WebP, HEIC…)', onFiles: add }),
      h.card(el('div', { class: 'mm-toolbody' }, el('div', { class: 'mm-muted' }, 'Drag the pictures to change their order. Each picture becomes one page.'), list,
        h.row(h.field('Page size', size), h.field('Orientation', orient), h.field('Margin (mm)', margin), h.field('Placement', fit)),
        h.row(h.field('Quality', quality), h.field('File name', name)), h.row(go))), result);
    draw();
    return () => imgs.forEach(i => URL.revokeObjectURL(i.url));
  });

  /* ============================ stamping engine ============================ */
  /**
   * cfg: { controls: el, read(): opts, apply(doc, opts, pages:[{page, index, total}], file), suffix, multiple, note }
   * Shows a live preview of one page.
   */
  const stampTool = (root, cfg) => {
    let files = [], cur = null;
    const result = P.resultBox();
    const preview = P.previewer('Preview');
    const pvPage = h.num({ value: 1, min: 1, style: 'width:80px' });
    let busy = false, again = false;
    const refresh = async () => {
      if (!cur) return; if (busy) { again = true; return; } busy = true;
      try {
        const L = await P.lib();
        const n = cur.doc.getPageCount(); const idx = Math.min(Math.max(1, +pvPage.value || 1), n) - 1;
        const d = await L.PDFDocument.create(); const [pg] = await d.copyPages(cur.doc, [idx]); d.addPage(pg);
        await cfg.apply(d, cfg.read(), [{ page: d.getPage(0), index: idx, total: n }], cur, 0);
        await preview.show(await d.save());
      } catch (e) { preview.innerHTML = ''; preview.append(h.note(e.message, 'err')); }
      busy = false; if (again) { again = false; refresh(); }
    };
    const live = h.debounce(refresh, 280);
    cfg.controls.addEventListener('input', live); cfg.controls.addEventListener('change', live); cfg.controls.addEventListener('click', e => { if (e.target.closest('.mmp-pos')) live(); });
    pvPage.oninput = live;
    const go = h.btn(cfg.action || '✨ Apply & download', () => h.busy(go, async () => {
      if (!files.length) throw new Error('Choose a PDF first.');
      const L = await P.lib(); const o = cfg.read(); const outs = []; let offset = 0; const rows = [];
      for (const f of files) {
        const doc = await P.load(f.bytes); const n = doc.getPageCount();
        const pages = doc.getPages().map((page, index) => ({ page, index, total: n }));
        const info = await cfg.apply(doc, o, pages, f, offset) || {};
        offset += info.used ?? n;
        if (info.row) rows.push(info.row);
        outs.push({ name: `${f.base}-${cfg.suffix}.pdf`, data: await P.saveDoc(doc) });
      }
      if (outs.length === 1) result.show(outs[0].data, outs[0].name);
      else await result.showMany(outs, cfg.suffix + '.zip');
      if (rows.length && cfg.rowsHead) result.append(h.table(cfg.rowsHead, rows));
    }), 'primary');
    const opts = h.grid(h.card(el('div', { class: 'mm-toolbody' }, cfg.controls, cfg.note ? h.note(cfg.note) : null, h.row(go))),
      h.card(el('div', { class: 'mm-toolbody' }, h.row(h.field('Preview page', pvPage)), preview)));
    opts.hidden = true;
    P.pickPdf(root, {
      multiple: !!cfg.multiple, label: cfg.multiple ? 'Drop one or more PDFs' : 'Drop a PDF here', onFile: async ff => {
        files = (Array.isArray(ff) ? ff : [ff]);
        for (const f of files) { f.doc = await P.load(f.bytes); f.pages = f.doc.getPageCount(); }
        cur = files[0]; opts.hidden = false; refresh();
      },
    });
    root.append(opts, result);
  };
  P.stampTool = stampTool;

  /* common style controls for stamps */
  const styleControls = ({ size = 11, color = '#1f0341', font = 'Helvetica', pos = 'bc', margin = 10, opacity = 100 } = {}) => {
    const c = { size: h.num({ value: size, min: 4, max: 200 }), color: h.color(color), font: P.fontSelect(font), pos: P.posPicker(pos), margin: h.num({ value: margin, min: 0, max: 100 }), opacity: h.range({ min: 5, max: 100, value: opacity }) };
    c.node = el('div', { class: 'mm-toolbody' },
      h.row(h.field('Position', c.pos), h.field('Font', c.font), h.field('Size', c.size), h.field('Color', c.color)),
      h.row(h.field('Distance from edge (mm)', c.margin), h.field('Opacity', c.opacity)));
    c.read = async doc => ({ size: +c.size.value || size, color: await P.hexColor(c.color.value), font: await P.font(doc, c.font.value), pos: c.pos.value, margin: P.pt(+c.margin.value || 0), opacity: (+c.opacity.value || 100) / 100 });
    return c;
  };
  const pageScope = () => {
    const s = { which: h.select([['all', 'All pages'], ['skipfirst', 'All except the first'], ['first', 'First page only'], ['odd', 'Odd pages'], ['even', 'Even pages'], ['range', 'Custom pages…']], 'all'), range: h.input({ placeholder: 'e.g. 2-5, 8' }) };
    const fr = h.field('Pages', s.range); fr.hidden = true;
    s.which.addEventListener('change', () => { fr.hidden = s.which.value !== 'range'; });
    s.node = h.row(h.field('Apply to', s.which), fr);
    s.test = (index, total) => {
      const n = index + 1;
      switch (s.which.value) {
        case 'skipfirst': return n > 1; case 'first': return n === 1; case 'odd': return n % 2 === 1; case 'even': return n % 2 === 0;
        case 'range': { try { return new Set(P.parsePages(s.range.value, total)).has(n); } catch { return false; } }
        default: return true;
      }
    };
    return s;
  };
  const fillTokens = (tpl, { n, total, file, date }) => tpl.replace(/\{(page|n|pages|total|date|time|file|year)\}/gi, (_, k) => {
    k = k.toLowerCase();
    if (k === 'page' || k === 'n') return String(n); if (k === 'pages' || k === 'total') return String(total);
    if (k === 'date') return date || P.fmtDate(new Date(), 'long'); if (k === 'time') return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (k === 'year') return String(new Date().getFullYear()); if (k === 'file') return file || ''; return '';
  });

  /* --- Page numbers --- */
  T('pdf-page-numbers', root => {
    const st = styleControls({ pos: 'bc', size: 11 });
    const fmt = h.select([['{n}', '1'], ['Page {n}', 'Page 1'], ['Page {n} of {total}', 'Page 1 of 9'], ['{n} / {total}', '1 / 9'], ['- {n} -', '- 1 -'], ['roman', 'i, ii, iii'], ['custom', 'Custom…']], 'Page {n} of {total}');
    const custom = h.input({ value: 'Page {n}', placeholder: 'Use {n} and {total}' }); const fc = h.field('Custom text', custom, '{n} = number, {total} = count'); fc.hidden = true;
    fmt.addEventListener('change', () => { fc.hidden = fmt.value !== 'custom'; });
    const start = h.num({ value: 1, min: -9999 }), skip = h.num({ value: 0, min: 0 });
    const mirror = h.check('Mirror left/right on even pages (for double-sided printing)', false);
    const controls = el('div', { class: 'mm-toolbody' }, h.row(h.field('Format', fmt), fc), h.row(h.field('Start counting at', start), h.field('Leave first N pages unnumbered', skip)), st.node, mirror);
    stampTool(root, {
      controls, suffix: 'numbered', action: '🔢 Add page numbers',
      read: () => ({}),
      apply: async (doc, _o, pages) => {
        const s = await st.read(doc);
        const sk = Math.max(0, +skip.value || 0), st0 = +start.value || 1;
        for (const { page, index, total } of pages) {
          if (index < sk) continue;
          const num = st0 + index - sk, tot = st0 + total - sk - 1;
          const tpl = fmt.value === 'custom' ? custom.value : fmt.value;
          const text = tpl === 'roman' ? P.roman(Math.max(1, num)) : tpl.replace(/\{n\}/g, num).replace(/\{total\}/g, tot);
          let pos = s.pos; if (mirror.input.checked && (index + 1) % 2 === 0) pos = pos[0] + ({ l: 'r', r: 'l' }[pos[1]] || pos[1]);
          await P.stampText(page, text, { ...s, pos });
        }
      },
    });
  });

  /* --- Header & footer --- */
  T('pdf-header-footer', root => {
    const slots = { tl: '', tc: '', tr: '{date}', bl: '{file}', bc: '', br: 'Page {page} of {pages}' };
    const ins = {}; for (const k in slots) ins[k] = h.input({ value: slots[k], placeholder: '(empty)' });
    const st = styleControls({ size: 9, color: '#444444' });
    const dfmt = h.select([['long', 'December 8, 2026'], ['short', 'Dec 8, 2026'], ['iso', '2026-12-08'], ['us', '12/08/2026'], ['eu', '08/12/2026']], 'long');
    const line = h.check('Draw a thin line under the header / above the footer', false);
    const scope = pageScope();
    const g = el('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px' },
      el('b', null, 'Header left'), el('b', null, 'Header center'), el('b', null, 'Header right'), ins.tl, ins.tc, ins.tr,
      el('b', null, 'Footer left'), el('b', null, 'Footer center'), el('b', null, 'Footer right'), ins.bl, ins.bc, ins.br);
    st.pos.closest('.mm-field').hidden = true;
    const controls = el('div', { class: 'mm-toolbody' }, g, el('div', { class: 'mm-muted' }, 'Tokens: {page} {pages} {date} {time} {file} {year}'), h.row(h.field('Date style', dfmt)), st.node, scope.node, line);
    stampTool(root, {
      controls, suffix: 'header-footer', action: '🧾 Add header & footer', read: () => ({}),
      apply: async (doc, _o, pages, f) => {
        const s = await st.read(doc); const date = P.fmtDate(new Date(), dfmt.value);
        for (const { page, index, total } of pages) {
          if (!scope.test(index, total)) continue;
          for (const k in ins) { const t = ins[k].value.trim(); if (!t) continue; await P.stampText(page, fillTokens(t, { n: index + 1, total, file: f.name, date }), { ...s, pos: k }); }
          if (line.input.checked) {
            const v = P.vis(page); const m = s.margin;
            const y1 = v.H - m - s.size * 1.1, y2 = m + s.size * 1.5;
            for (const [yy, on] of [[y1, ['tl', 'tc', 'tr'].some(k => ins[k].value.trim())], [y2, ['bl', 'bc', 'br'].some(k => ins[k].value.trim())]]) {
              if (!on) continue; const a = v.toPdf(m, yy), b = v.toPdf(v.W - m, yy);
              page.drawLine({ start: a, end: b, thickness: 0.6, color: s.color, opacity: s.opacity });
            }
          }
        }
      },
    });
  });

  /* --- Add date --- */
  T('pdf-add-date', root => {
    const today = new Date(); const iso = P.fmtDate(today, 'iso');
    const date = h.input({ type: 'date', value: iso });
    const fmt = h.select([['long', 'December 8, 2026'], ['short', 'Dec 8, 2026'], ['longeu', '8 December 2026'], ['iso', '2026-12-08'], ['us', '12/08/2026'], ['eu', '08/12/2026']], 'long');
    const prefix = h.input({ value: 'Date: ', placeholder: 'e.g. Received: ' });
    const time = h.check('Include the current time', false);
    const box = h.check('White box behind the date', false);
    const st = styleControls({ pos: 'tr', size: 11 });
    const scope = pageScope(); scope.which.value = 'all';
    const controls = el('div', { class: 'mm-toolbody' }, h.row(h.field('Date', date), h.field('Style', fmt), h.field('Text before the date', prefix)), h.row(time, box), st.node, scope.node);
    stampTool(root, {
      controls, suffix: 'dated', action: '📅 Stamp the date', read: () => ({}),
      apply: async (doc, _o, pages) => {
        const s = await st.read(doc); const L = await P.lib();
        const [y, m, d] = (date.value || iso).split('-').map(Number);
        let txt = prefix.value + P.fmtDate(new Date(y, m - 1, d), fmt.value);
        if (time.input.checked) txt += ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        for (const { page, index, total } of pages) if (scope.test(index, total)) await P.stampText(page, txt, { ...s, bg: box.input.checked ? L.rgb(1, 1, 1) : null });
      },
    });
  });

  /* --- Bates numbering --- */
  T('pdf-bates', root => {
    const prefix = h.input({ value: 'ACME-' }), suffix = h.input({ value: '' }), start = h.num({ value: 1, min: 0 }), digits = h.num({ value: 6, min: 1, max: 12 });
    const box = h.check('White box behind the number (stays readable on busy pages)', true);
    const st = styleControls({ pos: 'br', size: 10, color: '#000000' });
    const sample = el('div', { class: 'mm-big', style: 'font-size:26px' });
    const upd = () => { sample.textContent = prefix.value + String(+start.value || 0).padStart(+digits.value || 6, '0') + suffix.value; };
    [prefix, suffix, start, digits].forEach(x => x.addEventListener('input', upd)); upd();
    const controls = el('div', { class: 'mm-toolbody' }, sample, h.row(h.field('Prefix', prefix), h.field('Start number', start), h.field('Digits', digits), h.field('Suffix', suffix)), st.node, box,
      el('div', { class: 'mm-muted' }, 'Add several PDFs and the numbering carries on from one file to the next, in the order you picked them.'));
    stampTool(root, {
      controls, multiple: true, suffix: 'bates', action: '⚖️ Apply Bates numbers', read: () => ({}), rowsHead: ['File', 'First number', 'Last number'],
      apply: async (doc, _o, pages, f, offset) => {
        const s = await st.read(doc); const L = await P.lib(); const d = Math.max(1, +digits.value || 6);
        const code = i => prefix.value + String((+start.value || 0) + offset + i).padStart(d, '0') + suffix.value;
        for (const { page, index } of pages) await P.stampText(page, code(index), { ...s, bg: box.input.checked ? L.rgb(1, 1, 1) : null });
        return { used: pages.length, row: [f.name, code(0), code(pages.length - 1)] };
      },
    });
  });

  /* --- Watermark --- */
  T('pdf-watermark', root => {
    const text = h.input({ value: 'CONFIDENTIAL' });
    const size = h.num({ value: 60, min: 6, max: 300 }), color = h.color('#fb695f'), font = P.fontSelect('HelveticaBold');
    const opacity = h.range({ min: 5, max: 100, value: 25 }), angle = h.num({ value: 45, min: -180, max: 180 });
    const layout = h.select([['center', 'One, in the middle'], ['tile', 'Tiled across the page']], 'center');
    const layer = h.select([['over', 'On top of the content'], ['under', 'Behind the content']], 'over');
    const scope = pageScope();
    const controls = el('div', { class: 'mm-toolbody' }, h.row(h.field('Watermark text', text)), h.row(h.field('Font', font), h.field('Size', size), h.field('Color', color), h.field('Angle (°)', angle)),
      h.row(h.field('Opacity', opacity), h.field('Layout', layout), h.field('Layer', layer)), scope.node);
    stampTool(root, {
      controls, suffix: 'watermarked', action: '💧 Add watermark', read: () => ({}),
      note: '“Behind the content” can be hidden on scanned pages, since the scan covers the whole page.',
      apply: async (doc, _o, pages) => P.watermark(doc, pages.filter(p => scope.test(p.index, p.total)).map(p => p.page), {
        text: text.value, size: +size.value || 60, color: await P.hexColor(color.value), font: await P.font(doc, font.value), opacity: (+opacity.value) / 100, angle: +angle.value || 0, tile: layout.value === 'tile', under: layer.value === 'under',
      }),
    });
  });
  P.watermark = async (doc, pages, o) => {
    o = { ...o, font: await P.uniFont(doc, o.font, o.text) };
    const txt = o.font.isMix ? o.font.prep(o.text) : P.ansi(o.text); if (!txt.trim()) throw new Error('Type some watermark text.');
    const tw = o.font.widthOfTextAtSize(txt, o.size), a = o.angle * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
    for (const page of pages) {
      const v = P.vis(page);
      const at = async (cx, cy) => {
        const x = cx - cos * tw / 2 + sin * o.size * 0.35, y = cy - sin * tw / 2 - cos * o.size * 0.35;
        await P.textAt(page, txt, x, y, { size: o.size, font: o.font, color: o.color, opacity: o.opacity, angle: o.angle, vis: v });
      };
      if (o.tile) { const sx = tw * Math.abs(cos) + o.size * 3 + 40, sy = tw * Math.abs(sin) + o.size * 2.5 + 30; for (let y = sy / 2; y < v.H + sy; y += sy) for (let x = ((y / sy) % 2) * sx / 2; x < v.W + sx; x += sx) await at(x, y); }
      else await at(v.W / 2, v.H / 2);
      if (o.under) await P.sendToBack(page);
    }
  };

  /* ============================ layout tools ============================ */
  /* fit an embedded page (with source rotation R) into box {x,y,w,h} */
  P.placeFit = async (sheet, emb, R, box, { stretch = false } = {}) => {
    const L = await P.lib();
    const vw = R % 180 ? emb.height : emb.width, vh = R % 180 ? emb.width : emb.height;
    const sx = box.w / vw, sy = box.h / vh, s = Math.min(sx, sy);
    const kx = stretch ? sx : s, ky = stretch ? sy : s;
    const dw = vw * kx, dh = vh * ky, ox = box.x + (box.w - dw) / 2, oy = box.y + (box.h - dh) / 2;
    const xs = R % 180 ? ky : kx, ys = R % 180 ? kx : ky;
    const ew = emb.width * xs, eh = emb.height * ys;
    let x = ox, y = oy;
    if (R === 90) { y = oy + ew; } else if (R === 180) { x = ox + ew; y = oy + eh; } else if (R === 270) { x = ox + eh; }
    sheet.drawPage(emb, { x, y, xScale: xs, yScale: ys, rotate: L.degrees(-R) });
    const out = { x: ox, y: oy, w: dw, h: dh };
    if (emb.mmSrc && P.AnnotCarrier && emb.mmCarrier) { const b = emb.mmSrc.getCropBox(); emb.mmCarrier.placed(emb.mmSrc, sheet, P.AnnotCarrier.mapper({ x, y, xs, ys, deg: -R, left: b.x, bottom: b.y })); }
    return out;
  };
  P.embedAll = async (out, src, idx, carrier) => {
    const pages = idx.map(i => src.getPage(i));
    const boxes = pages.map(p => { const b = p.getCropBox(); return { left: b.x, bottom: b.y, right: b.x + b.width, top: b.y + b.height }; });
    const embs = await out.embedPages(pages, boxes);
    if (carrier) embs.forEach((e, i) => { e.mmSrc = pages[i]; e.mmCarrier = carrier; });
    return embs;
  };
  /** links and form fields: start carrying them from src into out (null when the source has none) */
  P.annotCarrier = async (out, src) => {
    const L = await P.lib();
    const any = src.getPages().some(p => { const a = p.node.lookupMaybe(L.PDFName.of('Annots'), L.PDFArray); return a && a.size(); });
    if (!any) return null;
    await P.part('annots');
    return new P.AnnotCarrier(L, out, src);
  };
  /** finish carrying: copy every page's annotations and return a short note */
  P.annotFinish = (carrier, src) => { if (!carrier) return null; src.getPages().forEach(p => carrier.carry(p)); carrier.finish(); return carrier.note(); };

  const layoutTool = (root, { controls, build, suffix, action, note }) => {
    let f = null, doc = null;
    const result = P.resultBox(), preview = P.previewer('Preview of the first sheet');
    const refresh = h.debounce(async () => { if (!doc) return; try { const bytes = await build(doc, f, true); await preview.show(bytes); } catch (e) { preview.innerHTML = ''; preview.append(h.note(e.message, 'err')); } }, 300);
    controls.addEventListener('input', refresh); controls.addEventListener('change', refresh);
    const go = h.btn(action, () => h.busy(go, async () => { if (!doc) throw new Error('Choose a PDF first.'); P.lastAnnotNote = null; const bytes = await build(doc, f, false); result.show(bytes, `${f.base}-${suffix}.pdf`, P.lastAnnotNote ? { note: P.lastAnnotNote } : undefined); }), 'primary');
    const opts = h.grid(h.card(el('div', { class: 'mm-toolbody' }, controls, note ? h.note(note) : null, h.row(go))), h.card(preview)); opts.hidden = true;
    P.pickPdf(root, { onFile: async ff => { f = ff; doc = await P.load(f.bytes); f.pages = doc.getPageCount(); opts.hidden = false; refresh(); } });
    root.append(opts, result);
    return { refresh, get doc() { return doc; } };
  };
  const sheetSize = (paper, orient, first) => {
    let [w, hh] = paper === 'same' ? [first.W, first.H] : P.PAPER[paper];
    if (paper !== 'same') { const land = orient === 'landscape'; if (land !== (w > hh)) [w, hh] = [hh, w]; }
    return [w, hh];
  };

  /* --- N-up --- */
  T('pdf-n-up', root => {
    const n = h.select([['2', '2 per sheet'], ['4', '4 per sheet'], ['6', '6 per sheet'], ['9', '9 per sheet'], ['16', '16 per sheet']], '2');
    const paper = P.paperSelect('Letter', [['same', 'Same as the original']]);
    const order = h.select([['z', 'Across, then down (Z)'], ['n', 'Down, then across (N)']], 'z');
    const margin = h.num({ value: 8, min: 0, max: 50 }), gap = h.num({ value: 4, min: 0, max: 40 });
    const border = h.check('Thin border around each page', true);
    const controls = el('div', { class: 'mm-toolbody' }, h.row(h.field('Pages per sheet', n), h.field('Sheet size', paper)), h.row(h.field('Order', order), h.field('Margin (mm)', margin), h.field('Gap (mm)', gap)), border);
    layoutTool(root, {
      controls, suffix: n.value + '-up', action: '🗂️ Make N-up PDF',
      build: async (src, f, preview) => {
        const L = await P.lib(); const k = +n.value; const [cols, rows] = { 2: [2, 1], 4: [2, 2], 6: [3, 2], 9: [3, 3], 16: [4, 4] }[k];
        const v0 = P.vis(src.getPage(0)); const land = cols > rows;
        const orient = (k === 2 || k === 6) ? (v0.W > v0.H ? 'portrait' : 'landscape') : (v0.W > v0.H ? 'landscape' : 'portrait');
        let [W, H] = sheetSize(paper.value, orient, v0);
        if (paper.value === 'same' && land !== (W > H)) [W, H] = [H, W];
        let [c, r] = [cols, rows]; if (W < H && c > r) [c, r] = [r, c];
        const out = await L.PDFDocument.create();
        const total = src.getPageCount(); const count = preview ? Math.min(total, k) : total;
        const carrier = preview ? null : await P.annotCarrier(out, src);
        const embs = await P.embedAll(out, src, [...Array(count).keys()], carrier);
        const m = P.pt(+margin.value || 0), g = P.pt(+gap.value || 0);
        const cw = (W - 2 * m - (c - 1) * g) / c, ch = (H - 2 * m - (r - 1) * g) / r;
        for (let i = 0; i < count; i += k) {
          const sheet = out.addPage([W, H]);
          for (let j = 0; j < k && i + j < count; j++) {
            const col = order.value === 'z' ? j % c : Math.floor(j / r), row = order.value === 'z' ? Math.floor(j / c) : j % r;
            const box = { x: m + col * (cw + g), y: H - m - (row + 1) * ch - row * g, w: cw, h: ch };
            const R = (src.getPage(i + j).getRotation().angle % 360 + 360) % 360;
            const pl = await P.placeFit(sheet, embs[i + j], R, box);
            if (border.input.checked) sheet.drawRectangle({ x: pl.x, y: pl.y, width: pl.w, height: pl.h, borderColor: L.rgb(.6, .6, .6), borderWidth: .5 });
          }
        }
        P.lastAnnotNote = P.annotFinish(carrier, src);
        return out.save();
      },
    });
  });

  /* --- Booklet --- */
  T('pdf-booklet', root => {
    const paper = P.paperSelect('Letter', [['same', 'Two original pages side by side']]);
    const bind = h.select([['left', 'Left edge (normal books)'], ['right', 'Right edge (right-to-left books)']], 'left');
    const creep = h.num({ value: 0, min: 0, max: 5, step: 0.1 });
    const lines = h.check('Faint fold line in the middle', false);
    const controls = el('div', { class: 'mm-toolbody' }, h.row(h.field('Sheet size (landscape)', paper), h.field('Binding', bind)), h.row(h.field('Gutter (mm)', creep), lines));
    layoutTool(root, {
      controls, suffix: 'booklet', action: '📖 Make booklet',
      note: 'Print double-sided and choose “flip on short edge”. Fold the stack in half and staple the middle. Blank pages are added so the count is a multiple of 4.',
      build: async (src, f, preview) => {
        const L = await P.lib(); const n = src.getPageCount(); const N = Math.ceil(n / 4) * 4;
        const v0 = P.vis(src.getPage(0));
        let W, H; if (paper.value === 'same') { W = v0.W * 2; H = v0.H; } else { [W, H] = P.PAPER[paper.value]; if (H > W) [W, H] = [H, W]; }
        const out = await L.PDFDocument.create(); const carrier = preview ? null : await P.annotCarrier(out, src); const embs = await P.embedAll(out, src, [...Array(n).keys()], carrier);
        const g = P.pt(+creep.value || 0) / 2;
        const sides = [];
        for (let s = 0; s < N / 4; s++) { sides.push([N - 1 - 2 * s, 2 * s]); sides.push([2 * s + 1, N - 2 - 2 * s]); }
        for (const [l0, r0] of preview ? sides.slice(0, 1) : sides) {
          const [l, r] = bind.value === 'right' ? [r0, l0] : [l0, r0];
          const sheet = out.addPage([W, H]);
          for (const [idx, x] of [[l, 0], [r, W / 2]]) {
            if (idx >= n) continue;
            const R = (src.getPage(idx).getRotation().angle % 360 + 360) % 360;
            await P.placeFit(sheet, embs[idx], R, { x: x + (x ? g : 0), y: 0, w: W / 2 - g, h: H });
          }
          if (lines.input.checked) sheet.drawLine({ start: { x: W / 2, y: 0 }, end: { x: W / 2, y: H }, thickness: .3, color: L.rgb(.7, .7, .7), dashArray: [4, 4] });
        }
        P.lastAnnotNote = P.annotFinish(carrier, src);
        return out.save();
      },
    });
  });

  /* --- Resize pages --- */
  T('pdf-resize', root => {
    const paper = P.paperSelect('A4');
    const orient = h.select([['auto', 'Keep each page’s orientation'], ['portrait', 'Portrait'], ['landscape', 'Landscape']], 'auto');
    const how = h.select([['fit', 'Scale to fit, centered'], ['stretch', 'Stretch to fill'], ['none', 'Don’t scale, just center']], 'fit');
    const controls = el('div', { class: 'mm-toolbody' }, h.row(h.field('New page size', paper), h.field('Orientation', orient), h.field('Content', how)));
    layoutTool(root, {
      controls, suffix: 'resized', action: '📐 Resize pages', note: 'Pages are rebuilt at the new size. Links, comments and form fields move with the page content.',
      build: async (src, f, preview) => {
        const L = await P.lib(); const out = await L.PDFDocument.create();
        const n = preview ? 1 : src.getPageCount(); const carrier = preview ? null : await P.annotCarrier(out, src); const embs = await P.embedAll(out, src, [...Array(n).keys()], carrier);
        for (let i = 0; i < n; i++) {
          const pg = src.getPage(i), v = P.vis(pg); let [W, H] = P.PAPER[paper.value];
          const land = orient.value === 'landscape' || (orient.value === 'auto' && v.W > v.H); if (land !== (W > H)) [W, H] = [H, W];
          const sheet = out.addPage([W, H]);
          if (how.value === 'none') { const k = 1; await P.placeFit(sheet, embs[i], v.R, { x: (W - v.W * k) / 2, y: (H - v.H * k) / 2, w: v.W, h: v.H }); }
          else await P.placeFit(sheet, embs[i], v.R, { x: 0, y: 0, w: W, h: H }, { stretch: how.value === 'stretch' });
        }
        P.lastAnnotNote = P.annotFinish(carrier, src);
        P.copyInfo(src, out);
        return out.save();
      },
    });
  });

  /* --- Add margins (non-destructive: grows the page boxes) --- */
  T('pdf-margins', root => {
    const all = h.num({ value: 15, min: 0, max: 200 });
    const sides = { top: h.num({ value: 15, min: 0 }), right: h.num({ value: 15, min: 0 }), bottom: h.num({ value: 15, min: 0 }), left: h.num({ value: 15, min: 0 }) };
    const preset = h.select([['all', 'Same on every side'], ['binding', 'Binding edge only (left)'], ['notes', 'Notes column (right)'], ['custom', 'Custom per side']], 'all');
    const alt = h.check('Swap left/right on even pages (book binding)', false);
    const sideRow = h.row(...Object.entries(sides).map(([k, i]) => h.field(k[0].toUpperCase() + k.slice(1) + ' (mm)', i)));
    const sync = () => {
      const v = +all.value || 0;
      if (preset.value === 'all') for (const k in sides) sides[k].value = v;
      if (preset.value === 'binding') { sides.left.value = v; sides.top.value = sides.right.value = sides.bottom.value = 0; }
      if (preset.value === 'notes') { sides.right.value = v; sides.top.value = sides.left.value = sides.bottom.value = 0; }
      sideRow.hidden = preset.value !== 'custom'; all.closest('.mm-field').hidden = preset.value === 'custom';
    };
    preset.addEventListener('change', sync); all.addEventListener('input', sync);
    const scope = pageScope();
    const controls = el('div', { class: 'mm-toolbody' }, h.row(h.field('Style', preset), h.field('Margin (mm)', all)), sideRow, alt, scope.node);
    layoutTool(root, {
      controls, suffix: 'margins', action: '⬜ Add margins', note: 'The page grows outward, so nothing is shrunk or cut and links keep working.',
      build: async (src, f, preview) => {
        sync();
        const L = await P.lib(); const doc = await L.PDFDocument.load(await src.save(), { updateMetadata: false });
        const pages = doc.getPages().slice(0, preview ? 1 : undefined);
        if (preview) for (let i = doc.getPageCount() - 1; i > 0; i--) doc.removePage(i);
        pages.forEach((pg, i) => {
          if (!scope.test(i, src.getPageCount())) return;
          let { top, right, bottom, left } = Object.fromEntries(Object.entries(sides).map(([k, x]) => [k, P.pt(+x.value || 0)]));
          if (alt.input.checked && i % 2 === 1) [left, right] = [right, left];
          const v = P.vis(pg); const r = v.rectToPdf(-left, -bottom, v.W + right, v.H + top);
          pg.setMediaBox(r.x, r.y, r.width, r.height); pg.setCropBox(r.x, r.y, r.width, r.height);
          for (const b of ['TrimBox', 'BleedBox', 'ArtBox']) pg.node.delete(L.PDFName.of(b));
        });
        return doc.save();
      },
    });
  });

  /* --- Crop --- */
  T('pdf-crop', root => {
    let f = null, doc = null, pdf = null, pvCanvas = null, pvScale = 1, pvVis = null;
    const ins = { top: h.num({ value: 10, min: 0 }), right: h.num({ value: 10, min: 0 }), bottom: h.num({ value: 10, min: 0 }), left: h.num({ value: 10, min: 0 }) };
    const pvPage = h.num({ value: 1, min: 1, style: 'width:80px' });
    const scope = pageScope();
    const perPage = h.check('Auto-detect separately for every page when saving', false);
    const pad = h.num({ value: 3, min: 0, max: 50 });
    const stage = el('div', { class: 'mmp-stage' }); const selBox = el('div', { class: 'mmp-sel' });
    const result = P.resultBox();
    const drawSel = () => {
      if (!pvCanvas) return; const k = pvCanvas.clientWidth / pvCanvas.width * pvScale; const mm = x => P.pt(+x.value || 0) * k;
      Object.assign(selBox.style, { left: mm(ins.left) + 'px', top: mm(ins.top) + 'px', width: Math.max(0, pvCanvas.clientWidth - mm(ins.left) - mm(ins.right)) + 'px', height: Math.max(0, pvCanvas.clientHeight - mm(ins.top) - mm(ins.bottom)) + 'px' });
    };
    Object.values(ins).forEach(i => i.addEventListener('input', drawSel));
    const showPage = async () => {
      if (!pdf) return; const n = Math.min(Math.max(1, +pvPage.value || 1), pdf.numPages);
      const pg = await pdf.getPage(n); const vp = pg.getViewport({ scale: 1 }); pvScale = Math.min(1.6, 620 / vp.width);
      pvCanvas = await P.render(pg, pvScale); pvVis = P.vis(doc.getPage(n - 1));
      stage.innerHTML = ''; stage.append(pvCanvas, selBox); requestAnimationFrame(drawSel);
    };
    pvPage.oninput = h.debounce(showPage, 250);
    /* drag on the preview to draw the crop area */
    let dragStart = null;
    stage.onpointerdown = e => { if (!pvCanvas) return; const r = pvCanvas.getBoundingClientRect(); dragStart = { x: e.clientX - r.left, y: e.clientY - r.top, r }; stage.setPointerCapture(e.pointerId); };
    stage.onpointermove = e => {
      if (!dragStart) return; const { r } = dragStart; const x = Math.min(Math.max(0, e.clientX - r.left), r.width), y = Math.min(Math.max(0, e.clientY - r.top), r.height);
      const k = r.width / pvCanvas.width * pvScale; const toMm = px => Math.round(P.mm(px / k) * 10) / 10;
      ins.left.value = toMm(Math.min(x, dragStart.x)); ins.right.value = toMm(r.width - Math.max(x, dragStart.x)); ins.top.value = toMm(Math.min(y, dragStart.y)); ins.bottom.value = toMm(r.height - Math.max(y, dragStart.y)); drawSel();
    };
    stage.onpointerup = () => { dragStart = null; };
    stage.style.cursor = 'crosshair'; stage.style.touchAction = 'none';
    const detectOne = async n => {
      const pg = await pdf.getPage(n); const vp = pg.getViewport({ scale: 1 }); const sc = Math.min(1, 500 / vp.width);
      const c = await P.render(pg, sc); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4; if (d[i] + d[i + 1] + d[i + 2] < 735) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
      if (x1 < 0) return null; const p = P.pt(+pad.value || 0) * sc;
      const toMm = px => Math.max(0, Math.round(P.mm(px / sc) * 10) / 10);
      return { left: toMm(x0 - p), top: toMm(y0 - p), right: toMm(c.width - 1 - x1 - p), bottom: toMm(c.height - 1 - y1 - p) };
    };
    const auto = h.btn('🪄 Auto-detect white space', () => h.busy(auto, async () => {
      const m = await detectOne(Math.min(Math.max(1, +pvPage.value || 1), pdf.numPages));
      if (!m) return h.toast('This page looks empty');
      for (const k in ins) ins[k].value = m[k]; drawSel();
    }));
    const go = h.btn('✂️ Crop PDF', () => h.busy(go, async () => {
      const L = await P.lib(); const target = await P.load(f.bytes); const pages = target.getPages();
      for (let i = 0; i < pages.length; i++) {
        if (!scope.test(i, pages.length)) continue;
        let m = Object.fromEntries(Object.entries(ins).map(([k, x]) => [k, +x.value || 0]));
        if (perPage.input.checked) { const d = await detectOne(i + 1); if (d) m = d; }
        const pg = pages[i], v = P.vis(pg); const T_ = P.pt(m.top), Rr = P.pt(m.right), B = P.pt(m.bottom), Lf = P.pt(m.left);
        if (Lf + Rr >= v.W - 2 || T_ + B >= v.H - 2) throw new Error(`The crop on page ${i + 1} leaves nothing behind.`);
        const r = v.rectToPdf(Lf, B, v.W - Rr, v.H - T_);
        pg.setCropBox(r.x, r.y, r.width, r.height); pg.setMediaBox(r.x, r.y, r.width, r.height);
        for (const b of ['TrimBox', 'BleedBox', 'ArtBox']) pg.node.delete(L.PDFName.of(b));
      }
      result.show(await target.save(), f.base + '-cropped.pdf');
    }), 'primary');
    const opts = h.grid(
      h.card(el('div', { class: 'mm-toolbody' }, el('div', { class: 'mm-muted' }, 'Drag on the page to draw the area to keep, or type how much to trim from each edge.'),
        h.row(...Object.entries(ins).map(([k, i]) => h.field('Trim ' + k + ' (mm)', i))), h.row(auto, h.field('Padding (mm)', pad)), perPage, scope.node,
        h.note('Cropping hides the trimmed area. Content outside the crop is still inside the file, so use “Redact PDF” to remove anything private.'), h.row(go))),
      h.card(el('div', { class: 'mm-toolbody' }, h.row(h.field('Preview page', pvPage)), el('div', { style: 'text-align:center' }, stage))));
    opts.hidden = true;
    P.pickPdf(root, { onFile: async ff => { f = ff; doc = await P.load(f.bytes); f.pages = doc.getPageCount(); if (pdf) pdf.destroy(); pdf = await P.openJs(f.bytes); opts.hidden = false; await showPage(); } });
    root.append(opts, result);
    const ro = new ResizeObserver(drawSel); ro.observe(stage);
    return () => { ro.disconnect(); if (pdf) pdf.destroy(); };
  });

  /* ============================ flatten ============================ */
  T('pdf-flatten', root => {
    let f = null, doc = null;
    const info = el('div');
    const annots = h.check('Also bake in comments and other annotations where possible (drops their pop-ups)', false);
    const result = P.resultBox();
    const go = h.btn('🧱 Flatten', () => h.busy(go, async () => {
      const L = await P.lib(); const d = await P.load(f.bytes);
      const form = d.getForm(); const n = form.getFields().length;
      if (n) { try { form.updateFieldAppearances(await P.font(d, 'Helvetica')); } catch { } form.flatten({ updateFieldAppearances: false }); }
      let a = 0;
      if (annots.input.checked) {
        for (const pg of d.getPages()) {
          const arr = pg.node.Annots(); if (!arr) continue;
          const keep = [];
          for (let i = 0; i < arr.size(); i++) {
            const an = arr.lookup(i, L.PDFDict); const st = an.lookup(L.PDFName.of('Subtype'));
            const ap = an.lookup(L.PDFName.of('AP')); const nrm = ap instanceof L.PDFDict ? ap.lookup(L.PDFName.of('N')) : null;
            if (st === L.PDFName.of('Link') || st === L.PDFName.of('Popup') || !(nrm instanceof L.PDFStream)) { if (st !== L.PDFName.of('Popup')) keep.push(arr.get(i)); continue; }
            const rect = an.lookup(L.PDFName.of('Rect'), L.PDFArray).asArray().map(x => x.asNumber());
            const nref = ap.get(L.PDFName.of('N')); const xo = nref instanceof L.PDFRef ? nref : d.context.register(nrm); a++;
            const nm = pg.node.newXObject('Fl', xo);
            const bb = nrm.dict.lookup(L.PDFName.of('BBox'), L.PDFArray).asArray().map(x => x.asNumber());
            const sx = (rect[2] - rect[0]) / ((bb[2] - bb[0]) || 1), sy = (rect[3] - rect[1]) / ((bb[3] - bb[1]) || 1);
            pg.pushOperators(L.pushGraphicsState(), L.concatTransformationMatrix(sx, 0, 0, sy, rect[0] - bb[0] * sx, rect[1] - bb[1] * sy), L.drawObject(nm), L.popGraphicsState());
          }
          pg.node.set(L.PDFName.of('Annots'), d.context.obj(keep));
        }
      }
      if (!n && !a) throw new Error('Nothing to flatten: this PDF has no form fields' + (annots.input.checked ? ' or annotations with appearances.' : '. Tick the annotations box to bake in comments.'));
      result.show(await d.save(), f.base + '-flattened.pdf', { note: `${n} field${n === 1 ? '' : 's'}${a ? ' and ' + a + ' annotation(s)' : ''} turned into page content` });
    }), 'primary');
    const opts = h.card(el('div', { class: 'mm-toolbody' }, info, annots, h.row(go))); opts.hidden = true;
    P.pickPdf(root, {
      onFile: async ff => {
        f = ff; doc = await P.load(f.bytes); f.pages = doc.getPageCount();
        const fields = doc.getForm().getFields(); const L0 = await P.lib();
        info.innerHTML = '';
        info.append(fields.length ? h.table(['Field', 'Type', 'Current value'], fields.slice(0, 200).map(x => { let v = ''; try { v = x.getText ? x.getText() ?? '' : x.isChecked ? (x.isChecked() ? '☑ checked' : '☐') : x.getSelected ? x.getSelected().join(', ') : ''; } catch { } return [x.getName(), x instanceof L0.PDFTextField ? 'Text' : x instanceof L0.PDFCheckBox ? 'Checkbox' : x instanceof L0.PDFRadioGroup ? 'Radio buttons' : x instanceof L0.PDFDropdown ? 'Dropdown' : x instanceof L0.PDFOptionList ? 'List' : x instanceof L0.PDFSignature ? 'Signature' : 'Button', v]; }))
          : h.note('No fillable form fields found in this PDF.', 'warn'));
        opts.hidden = false;
      },
    });
    root.append(opts, result);
  });

  /* ============================ metadata ============================ */
  const DATE_KEYS = ['CreationDate', 'ModDate'];
  T('pdf-inspector', root => {
    let f = null, doc = null;
    const fields = { Title: h.input(), Author: h.input(), Subject: h.input(), Keywords: h.input({ placeholder: 'comma, separated' }), Creator: h.input(), Producer: h.input(), CreationDate: h.input({ type: 'datetime-local' }), ModDate: h.input({ type: 'datetime-local' }) };
    const extra = el('div');
    const result = P.resultBox();
    const toLocal = d => d ? new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '';
    const go = h.btn('💾 Save metadata', () => h.busy(go, async () => {
      const d = await P.load(f.bytes);
      d.setTitle(fields.Title.value); d.setAuthor(fields.Author.value); d.setSubject(fields.Subject.value);
      d.setKeywords(fields.Keywords.value.split(',').map(s => s.trim()).filter(Boolean)); d.setCreator(fields.Creator.value); d.setProducer(fields.Producer.value);
      if (fields.CreationDate.value) d.setCreationDate(new Date(fields.CreationDate.value));
      d.setModificationDate(fields.ModDate.value ? new Date(fields.ModDate.value) : new Date());
      result.show(await d.save(), f.base + '.pdf', { note: 'metadata updated' });
    }), 'primary');
    const opts = h.card(el('div', { class: 'mm-toolbody' }, h.grid(...Object.entries(fields).map(([k, i]) => h.field({ CreationDate: 'Created', ModDate: 'Modified' }[k] || k, i))), extra, h.row(go))); opts.hidden = true;
    P.pickPdf(root, {
      onFile: async ff => {
        f = ff; doc = await P.load(f.bytes); f.pages = doc.getPageCount();
        fields.Title.value = doc.getTitle() || ''; fields.Author.value = doc.getAuthor() || ''; fields.Subject.value = doc.getSubject() || ''; fields.Keywords.value = doc.getKeywords() || '';
        fields.Creator.value = doc.getCreator() || ''; fields.Producer.value = doc.getProducer() || '';
        fields.CreationDate.value = toLocal(doc.getCreationDate()); fields.ModDate.value = toLocal(doc.getModificationDate());
        const L = await P.lib(); const meta = doc.catalog.lookup(L.PDFName.of('Metadata'));
        extra.innerHTML = '';
        const rows = [['Pages', doc.getPageCount()], ['File size', h.fmtBytes(f.size)], ['XMP metadata', meta ? 'yes (' + h.fmtBytes(meta.contents ? meta.contents.length : 0) + ')' : 'none']];
        const info = doc.getInfoDict(); for (const [k, v] of info.entries()) { const key = k.decodeText(); if (!fields[key] && !DATE_KEYS.includes(key)) rows.push([key + ' (custom)', v.decodeText ? v.decodeText() : String(v)]); }
        extra.append(h.table(['Property', 'Value'], rows));
        opts.hidden = false;
      },
    });
    root.append(opts, result);
  });

  T('pdf-remove-metadata', root => {
    let f = null;
    const report = el('div');
    const xmp = h.check('Remove XMP metadata streams (document and pages)', true), ids = h.check('Reset the document ID', true), piece = h.check('Remove app-private data (PieceInfo)', true);
    const result = P.resultBox();
    const go = h.btn('🧽 Strip metadata', () => h.busy(go, async () => {
      const L = await P.lib(); const d = await P.load(f.bytes); const N = n => L.PDFName.of(n);
      const removed = [];
      const info = d.getInfoDict(); for (const [k, v] of info.entries()) { removed.push([k.decodeText(), v.decodeText ? v.decodeText() : String(v)]); info.delete(k); }
      let xm = 0;
      if (xmp.input.checked) {
        if (d.catalog.get(N('Metadata'))) { d.catalog.delete(N('Metadata')); xm++; }
        for (const pg of d.getPages()) if (pg.node.get(N('Metadata'))) { pg.node.delete(N('Metadata')); xm++; }
      }
      if (piece.input.checked) { d.catalog.delete(N('PieceInfo')); for (const pg of d.getPages()) pg.node.delete(N('PieceInfo')); }
      if (ids.input.checked) { const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''); d.context.trailerInfo.ID = d.context.obj([L.PDFHexString.of(id), L.PDFHexString.of(id)]); }
      const bytes = await d.save({ updateFieldAppearances: false });
      result.show(bytes, f.base + '-clean.pdf', { note: `${removed.length} info field(s)${xm ? ' and ' + xm + ' XMP stream(s)' : ''} removed` });
      if (removed.length) result.append(h.table(['Removed field', 'It said'], removed));
    }), 'primary');
    const opts = h.card(el('div', { class: 'mm-toolbody' }, report, xmp, piece, ids, h.row(go))); opts.hidden = true;
    P.pickPdf(root, {
      onFile: async ff => {
        f = ff; const d = await P.load(f.bytes); f.pages = d.getPageCount(); const L = await P.lib();
        const rows = []; for (const [k, v] of d.getInfoDict().entries()) rows.push([k.decodeText(), v.decodeText ? v.decodeText() : String(v)]);
        const hasX = !!d.catalog.get(L.PDFName.of('Metadata'));
        report.innerHTML = ''; report.append(el('b', null, 'Found in this file:'), rows.length ? h.table(['Field', 'Value'], rows) : h.note('No document info fields.'), h.note(hasX ? 'Has an XMP metadata stream (often holds author, software and edit history).' : 'No XMP metadata stream.', hasX ? 'warn' : ''));
        opts.hidden = false;
      },
    });
    root.append(opts, result);
  });

  /* ============================ passwords ============================ */
  const permChecks = (defaults = {}) => {
    const boxes = {};
    const wrap = el('div', { class: 'mmp-chk' });
    return P.part('crypt').then(() => {
      for (const [k, , label] of P.crypt.PERMS) { boxes[k] = h.check(label, defaults[k] ?? true); wrap.append(boxes[k]); }
      return { node: wrap, read: () => Object.fromEntries(Object.entries(boxes).map(([k, b]) => [k, b.input.checked])), set: p => { for (const k in boxes) boxes[k].input.checked = !!p[k]; } };
    });
  };
  const pwInput = ph => { const i = h.input({ type: 'password', placeholder: ph || '', autocomplete: 'new-password' }); return i; };
  const showPw = (...ins) => h.check('Show passwords', false, { onchange: e => ins.forEach(i => { i.type = e.target.checked ? 'text' : 'password'; }) });

  T('pdf-protect', async root => {
    await P.part('crypt');
    let f = null;
    const pw = pwInput('Open password'), pw2 = pwInput('Type it again'), owner = pwInput('Optional');
    const perms = await permChecks();
    const result = P.resultBox();
    const go = h.btn('🔒 Protect PDF', () => h.busy(go, async () => {
      if (!pw.value) throw new Error('Choose a password.'); if (pw.value !== pw2.value) throw new Error('The two passwords don’t match.');
      const d = await P.load(f.bytes); const plain = await d.save({ useObjectStreams: false });
      const out = await P.crypt.encrypt(plain, { userPassword: pw.value, ownerPassword: owner.value || pw.value, perms: perms.read() });
      result.show(out, f.base + '-protected.pdf', { note: 'AES-256 encrypted' });
    }), 'primary');
    const opts = h.card(el('div', { class: 'mm-toolbody' }, h.row(h.field('Password to open', pw), h.field('Confirm password', pw2)), showPw(pw, pw2, owner),
      el('details', null, el('summary', { style: 'cursor:pointer;font-weight:700' }, 'Advanced: permissions & owner password'),
        el('div', { class: 'mm-toolbody', style: 'margin-top:10px' }, h.field('Owner password (lets someone change the permissions)', owner, 'Leave empty to use the same password.'), el('b', null, 'People who open it may:'), perms.node)),
      h.note('Uses AES-256, the strongest standard PDF encryption. There is no way to recover a forgotten password, so keep it somewhere safe!', 'warn'), h.row(go))); opts.hidden = true;
    P.pickPdf(root, { onFile: async ff => { const info = await P.crypt.info(ff.bytes); if (info && info.needsPassword) throw new Error('This PDF already has a password. Use “Change PDF Password” instead.'); f = ff; opts.hidden = false; } });
    root.append(opts, result);
  });

  T('pdf-unlock', async root => {
    await P.part('crypt');
    let f = null;
    const status = el('div'); const pw = pwInput('Password'); const pwField = h.field('Password', pw, 'The open password or the owner password both work.');
    const result = P.resultBox();
    const go = h.btn('🔓 Unlock & download', () => h.busy(go, async () => {
      try {
        const { doc, enc, owner } = await P.crypt.decrypt(f.bytes, pw.value);
        result.show(await doc.save(), f.base + '-unlocked.pdf', { note: `${enc ? enc.label : 'no'} encryption removed${!owner && enc ? ' (opened with the user password)' : ''}` });
      } catch (e) { if (e.code === 'PASSWORD') { pw.focus(); pw.select(); } throw e; }
    }), 'primary');
    pw.onkeydown = e => { if (e.key === 'Enter') go.click(); };
    const opts = h.card(el('div', { class: 'mm-toolbody' }, status, pwField, h.row(go), el('div', { class: 'mm-muted' }, 'Only unlock files you are allowed to open. The password is checked right here in your browser.'))); opts.hidden = true;
    P.pickPdf(root, {
      onFile: async ff => {
        f = ff; const info = await P.crypt.info(f.bytes); status.innerHTML = '';
        if (!info) { opts.hidden = false; pwField.hidden = true; go.hidden = true; status.append(h.note('This PDF is not encrypted. It has no password or restrictions to remove. 🎉', 'ok')); return; }
        go.hidden = false;
        const denied = P.crypt.PERMS.filter(([k]) => !info.perms[k]).map(([, , l]) => l.toLowerCase());
        status.append(h.note(`🔐 ${info.label} encryption. ${info.needsPassword ? 'It needs a password to open.' : 'It opens without a password but has restrictions' + (denied.length ? ': no ' + denied.join(', no ') : '') + '.'}`, info.needsPassword ? 'warn' : ''));
        pwField.hidden = !info.needsPassword; opts.hidden = false;
        if (!info.needsPassword) go.textContent = '🔓 Remove restrictions & download';
      },
    });
    root.append(opts, result);
  });

  T('pdf-change-password', async root => {
    await P.part('crypt');
    let f = null;
    const cur = pwInput('Current password'), npw = pwInput('New open password'), npw2 = pwInput('Type it again'), owner = pwInput('Optional');
    const status = el('div'); const perms = await permChecks();
    const result = P.resultBox();
    const go = h.btn('🔁 Change password', () => h.busy(go, async () => {
      if (npw.value !== npw2.value) throw new Error('The new passwords don’t match.');
      const { doc } = await P.crypt.decrypt(f.bytes, cur.value);
      const plain = await doc.save({ useObjectStreams: false });
      if (!npw.value && !owner.value) { result.show(plain, f.base + '-unlocked.pdf', { note: 'no new password given, so the PDF is now unprotected' }); return; }
      const out = await P.crypt.encrypt(plain, { userPassword: npw.value, ownerPassword: owner.value || npw.value, perms: perms.read() });
      result.show(out, f.base + '-protected.pdf', { note: 'AES-256 with the new password' + (npw.value ? '' : ' (opens without a password, restrictions apply)') });
    }), 'primary');
    const opts = h.card(el('div', { class: 'mm-toolbody' }, status, h.field('Current password', cur), h.row(h.field('New open password', npw, 'Leave empty for no open password'), h.field('Confirm', npw2)), h.field('New owner password', owner, 'Leave empty to use the open password'), showPw(cur, npw, npw2, owner), el('b', null, 'Permissions:'), perms.node, h.row(go))); opts.hidden = true;
    P.pickPdf(root, {
      onFile: async ff => {
        f = ff; const info = await P.crypt.info(f.bytes); status.innerHTML = '';
        status.append(info ? h.note(`🔐 Currently ${info.label}${info.needsPassword ? ', needs a password to open' : ', opens without a password'}.`) : h.note('This PDF has no password yet. Leave “current password” empty.', 'ok'));
        if (info) perms.set(info.perms);
        opts.hidden = false;
      },
    });
    root.append(opts, result);
  });

  T('pdf-restrict', async root => {
    await P.part('crypt');
    let f = null;
    const owner = pwInput('Owner password'); const perms = await permChecks({ print: true, printHigh: true, accessibility: true, modify: false, copy: false, annotate: false, fill: false, assemble: false });
    const result = P.resultBox();
    const go = h.btn('🚫 Apply restrictions', () => h.busy(go, async () => {
      if (!owner.value) throw new Error('Choose an owner password, so only you can lift the restrictions.');
      const d = await P.load(f.bytes); const plain = await d.save({ useObjectStreams: false });
      const out = await P.crypt.encrypt(plain, { userPassword: '', ownerPassword: owner.value, perms: perms.read() });
      result.show(out, f.base + '-restricted.pdf', { note: 'opens without a password, restricted actions blocked' });
    }), 'primary');
    const opts = h.card(el('div', { class: 'mm-toolbody' }, el('b', null, 'Anyone can open the file, but they may only:'), perms.node, h.field('Owner password (needed to change these later)', owner), showPw(owner),
      h.note('Restrictions are respected by Adobe Reader, browsers and most apps, but determined people can get around them. For real secrecy use “Protect PDF”.'), h.row(go))); opts.hidden = true;
    P.pickPdf(root, { onFile: async ff => { const info = await P.crypt.info(ff.bytes); if (info && info.needsPassword) throw new Error('This PDF has an open password. Use “Change PDF Password” instead.'); f = ff; opts.hidden = false; } });
    root.append(opts, result);
  });

  /* ============================ tools that live in other files ============================ */
  for (const id of ['pdf-viewer', 'pdf-presentation', 'pdf-screenshot', 'pdf-to-images', 'pdf-to-jpg', 'pdf-to-png', 'pdf-to-webp', 'pdf-to-text', 'pdf-word-counter', 'pdf-to-html', 'pdf-compare', 'pdf-compress',
    'pdf-size-analyzer', 'pdf-structure', 'pdf-page-counter', 'pdf-page-dimensions', 'pdf-version', 'pdf-fonts', 'pdf-attachments', 'pdf-color-space', 'pdf-images']) fromPart(id, 'view');
  for (const id of ['pdf-editor', 'pdf-studio', 'pdf-annotate', 'pdf-sign', 'pdf-redact']) fromPart(id, 'edit');
  for (const id of ['text-to-pdf', 'markdown-to-pdf', 'docx-to-pdf', 'pptx-to-pdf', 'html-to-pdf']) fromPart(id, 'convert');
})();
