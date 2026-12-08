/* Mr. Morris' Magic Site: PDF tools, part 4: documents to PDF (text, Markdown, HTML, Word, PowerPoint).
 * A small text-layout engine on top of pdf-lib's built-in fonts, plus a "print with the browser" route for any language. */
(function () {
  'use strict';
  const P = window.MMPDF;
  const h = MM.h, el = h.el;
  const reg = (id, fn) => { P.impl[id] = fn; };

  /* ============================ layout engine ============================ */
  const FAM = {
    sans: ['Helvetica', 'HelveticaBold', 'HelveticaOblique', 'HelveticaBoldOblique'],
    serif: ['TimesRoman', 'TimesRomanBold', 'TimesRomanItalic', 'TimesRomanBoldItalic'],
    mono: ['Courier', 'CourierBold', 'CourierOblique', 'CourierBoldOblique'],
  };
  const fontKey = (fam, r) => FAM[r.mono ? 'mono' : fam][(r.b ? 1 : 0) + (r.i ? 2 : 0)];
  const parseColor = c => {
    if (!c) return null; c = String(c).trim().toLowerCase();
    const named = { red: '#d00000', blue: '#1d4ed8', green: '#15803d', gray: '#666666', grey: '#666666', black: '#000000', white: '#ffffff', orange: '#ea580c', purple: '#7e22ce', navy: '#1e3a8a', maroon: '#7f1d1d', teal: '#0f766e' };
    if (named[c]) c = named[c];
    let m = /^#?([0-9a-f]{6})$/.exec(c); if (m) { const n = parseInt(m[1], 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; }
    m = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(c); if (m) return [parseInt(m[1] + m[1], 16) / 255, parseInt(m[2] + m[2], 16) / 255, parseInt(m[3] + m[3], 16) / 255];
    m = /^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/.exec(c); if (m) return [m[1] / 255, m[2] / 255, m[3] / 255];
    return null;
  };

  class Flow {
    constructor(L, doc, o) {
      this.L = L; this.doc = doc; this.o = Object.assign({ size: [612, 792], margin: 54, fam: 'sans', base: 11, lh: 1.4, color: [0.1, 0.1, 0.12], pageNumbers: false, title: '' }, o);
      [this.W, this.H] = this.o.size; this.m = this.o.margin; this.cw = this.W - 2 * this.m; this.page = null; this.y = 0; this.fonts = {}; this.pages = [];
    }
    async font(r) { const k = fontKey(this.o.fam, r); return this.fonts[k] || (this.fonts[k] = await this.doc.embedFont(this.L.StandardFonts[k])); }
    newPage() { this.page = this.doc.addPage([this.W, this.H]); this.pages.push(this.page); this.y = this.H - this.m; }
    need(hh) { if (!this.page || this.y - hh < this.m) this.newPage(); }
    rgb(c) { return this.L.rgb(...(c || this.o.color)); }
    /* break runs into lines that fit width */
    async lines(runs, width, size) {
      const out = []; let line = { items: [], w: 0, size: 0 };
      const same = (a, b) => a.font === b.font && a.size === b.size && String(a.color) === String(b.color) && a.link === b.link && !!a.u === !!b.u && !!a.s === !!b.s;
      const push = () => {
        while (line.items.length && /^\s+$/.test(line.items[line.items.length - 1].text)) { line.w -= line.items.pop().w; }
        const merged = []; for (const it of line.items) { const last = merged[merged.length - 1]; if (last && same(last, it)) { last.text += it.text; last.w += it.w; } else merged.push({ ...it }); }
        line.items = merged; out.push(line); line = { items: [], w: 0, size: 0 };
      };
      for (const r of runs) {
        const rs = (r.size || size); const font = await this.font(r);
        const parts = String(r.text ?? '').split('\n');
        for (let pi = 0; pi < parts.length; pi++) {
          if (pi > 0) { if (!line.size) line.size = rs; push(); }
          const toks = P.ansi(parts[pi]).split(/(\s+)/).filter(t => t !== '');
          for (let t of toks) {
            const space = /^\s+$/.test(t);
            if (space && !line.items.length && !r.pre) continue;
            if (space && !r.pre) t = ' ';
            let w = font.widthOfTextAtSize(t, rs);
            if (!space && line.w + w > width && line.items.length) push();
            if (!space && w > width) {
              let chunk = '';
              for (const ch of t) { const cw = font.widthOfTextAtSize(chunk + ch, rs); if (line.w + cw > width && chunk) { line.items.push({ ...r, text: chunk, font, size: rs, w: font.widthOfTextAtSize(chunk, rs) }); line.w += font.widthOfTextAtSize(chunk, rs); line.size = Math.max(line.size, rs); push(); chunk = ch; } else chunk += ch; }
              t = chunk; w = font.widthOfTextAtSize(t, rs);
            }
            if (space && line.w + w > width) { push(); continue; }
            line.items.push({ ...r, text: t, font, size: rs, w }); line.w += w; line.size = Math.max(line.size, rs);
          }
        }
      }
      if (line.items.length || !out.length) { if (!line.size) line.size = size; push(); }
      return out;
    }
    async drawLines(lines, x, width, { align = 'left', lh, bgFn, color } = {}) {
      for (const ln of lines) {
        const lineH = ln.size * (lh || this.o.lh);
        this.need(lineH);
        if (bgFn) bgFn(this.page, this.y, lineH);
        const base = this.y - ln.size * 0.92;
        let cx = x + (align === 'center' ? (width - ln.w) / 2 : align === 'right' ? width - ln.w : 0);
        for (const it of ln.items) {
          const col = this.rgb(it.color || color);
          if (it.text.trim()) this.page.drawText(it.text, { x: cx, y: base, size: it.size, font: it.font, color: col });
          if (it.u || it.link) this.page.drawLine({ start: { x: cx, y: base - it.size * 0.12 }, end: { x: cx + it.w, y: base - it.size * 0.12 }, thickness: Math.max(0.5, it.size / 18), color: col });
          if (it.s) this.page.drawLine({ start: { x: cx, y: base + it.size * 0.3 }, end: { x: cx + it.w, y: base + it.size * 0.3 }, thickness: Math.max(0.5, it.size / 18), color: col });
          if (it.link && /^(https?:|mailto:)/i.test(it.link)) this.link(cx, base - it.size * 0.2, it.w, it.size * 1.05, it.link);
          cx += it.w;
        }
        this.y -= lineH;
      }
    }
    link(x, y, w, hh, uri) {
      const L = this.L, ctx = this.doc.context;
      const a = ctx.register(ctx.obj({ Type: 'Annot', Subtype: 'Link', Rect: [x, y, x + w, y + hh], Border: [0, 0, 0], A: { Type: 'Action', S: 'URI', URI: L.PDFString.of(uri) } }));
      const arr = this.page.node.Annots(); if (arr) arr.push(a); else this.page.node.set(L.PDFName.of('Annots'), ctx.obj([a]));
    }
    async block(b) {
      const o = this.o, base = o.base;
      if (b.t === 'pagebreak') { this.newPage(); return; }
      if (b.t === 'h') {
        const sz = [0, 2.1, 1.7, 1.4, 1.2, 1.05, 1][b.level] * base;
        this.y -= this.page && this.y < this.H - this.m - 1 ? sz * 0.7 : 0; this.need(sz * 2.4);
        const lines = await this.lines(b.runs.map(r => ({ ...r, b: true })), this.cw, sz);
        await this.drawLines(lines, this.m, this.cw, { align: b.align, lh: 1.25, color: o.headColor });
        if (b.level <= 2 && o.rules !== false) { this.page.drawLine({ start: { x: this.m, y: this.y + sz * 0.1 }, end: { x: this.W - this.m, y: this.y + sz * 0.1 }, thickness: b.level === 1 ? 1.2 : 0.6, color: this.L.rgb(0.8, 0.78, 0.86) }); this.y -= 4; }
        this.y -= sz * 0.25; return;
      }
      if (b.t === 'p' || b.t === 'quote') {
        const indent = (b.indent || 0) + (b.t === 'quote' ? 16 : 0);
        const lines = await this.lines(b.runs.map(r => b.t === 'quote' ? { ...r, i: true, color: r.color || [0.35, 0.33, 0.4] } : r), this.cw - indent, base);
        const top = this.y; const startPage = this.page;
        await this.drawLines(lines, this.m + indent, this.cw - indent, { align: b.align, bgFn: b.t === 'quote' ? (pg, y, lh) => pg.drawRectangle({ x: this.m + 3, y: y - lh, width: 3, height: lh, color: this.L.rgb(0.75, 0.65, 0.95) }) : null });
        this.y -= b.tight ? 0 : base * (o.paraGap ?? 0.55); return;
      }
      if (b.t === 'li') {
        const ind = 18 * (b.depth || 0) + 18; const lines = await this.lines(b.runs, this.cw - ind, base);
        const lineH = (lines[0] ? lines[0].size : base) * o.lh; this.need(lineH);
        const f = await this.font({}); const mark = b.task != null ? (b.task ? '[x]' : '[  ]') : b.ordered ? `${b.n}.` : (['•', '–', '·'][(b.depth || 0) % 3]);
        this.page.drawText(mark, { x: this.m + ind - 6 - f.widthOfTextAtSize(mark, base), y: this.y - base * 0.92, size: base, font: f, color: this.rgb() });
        await this.drawLines(lines, this.m + ind, this.cw - ind);
        this.y -= base * 0.18; return;
      }
      if (b.t === 'code') {
        const sz = base * 0.86; const lines = await this.lines([{ text: b.text.replace(/\t/g, '    '), mono: true, pre: true }], this.cw - 16, sz);
        this.y -= 2;
        await this.drawLines(lines, this.m + 8, this.cw - 16, { lh: 1.35, bgFn: (pg, y, lh) => pg.drawRectangle({ x: this.m, y: y - lh, width: this.cw, height: lh, color: this.L.rgb(0.95, 0.94, 0.97) }) });
        this.y -= base * 0.7; return;
      }
      if (b.t === 'hr') { this.need(14); this.y -= 6; this.page.drawLine({ start: { x: this.m, y: this.y }, end: { x: this.W - this.m, y: this.y }, thickness: 0.8, color: this.L.rgb(0.75, 0.75, 0.8) }); this.y -= 10; return; }
      if (b.t === 'img') {
        let img; try { img = b.type === 'png' ? await this.doc.embedPng(b.bytes) : await this.doc.embedJpg(b.bytes); } catch { return this.block({ t: 'p', runs: [{ text: '[image could not be included]', i: true }] }); }
        let w = Math.min(this.cw, (b.w || img.width) * 0.75), hh = w * img.height / img.width;
        const maxH = this.H - 2 * this.m; if (hh > maxH) { hh = maxH; w = hh * img.width / img.height; }
        this.need(hh + 6);
        const x = b.align === 'center' ? this.m + (this.cw - w) / 2 : b.align === 'right' ? this.W - this.m - w : this.m;
        this.page.drawImage(img, { x, y: this.y - hh, width: w, height: hh }); this.y -= hh + base * 0.6; return;
      }
      if (b.t === 'table') {
        const rows = b.rows.filter(r => r.length); if (!rows.length) return;
        const nc = Math.max(...rows.map(r => r.length)); const sz = base * 0.92, pad = 4;
        const est = new Array(nc).fill(1);
        for (const r of rows) for (let c = 0; c < r.length; c++) { const t = r[c].runs.map(x => x.text).join(''); est[c] = Math.max(est[c], Math.min(60, t.length)); }
        const tot = est.reduce((a, b2) => a + b2, 0); const cws = est.map(e => Math.max(36, this.cw * e / tot)); const sc = this.cw / cws.reduce((a, b2) => a + b2, 0); for (let c = 0; c < nc; c++) cws[c] *= sc;
        this.y -= 4;
        for (const r of rows) {
          const cells = []; let rh = 0;
          for (let c = 0; c < nc; c++) { const cell = r[c] || { runs: [{ text: '' }] }; const lines = await this.lines(cell.runs.map(x => cell.header ? { ...x, b: true } : x), cws[c] - 2 * pad, sz); const hh = lines.reduce((s, l) => s + l.size * 1.3, 0) + 2 * pad; rh = Math.max(rh, hh); cells.push({ lines, header: cell.header }); }
          this.need(Math.min(rh, this.H - 2 * this.m));
          let x = this.m; const top = this.y;
          for (let c = 0; c < nc; c++) {
            this.page.drawRectangle({ x, y: top - rh, width: cws[c], height: rh, borderColor: this.L.rgb(0.7, 0.68, 0.76), borderWidth: 0.6, color: cells[c].header ? this.L.rgb(0.95, 0.92, 1) : undefined });
            let yy = top - pad;
            for (const ln of cells[c].lines) { const base0 = yy - ln.size * 0.92; let cx = x + pad; for (const it of ln.items) { if (it.text.trim()) this.page.drawText(it.text, { x: cx, y: base0, size: it.size, font: it.font, color: this.rgb(it.color) }); cx += it.w; } yy -= ln.size * 1.3; }
            x += cws[c];
          }
          this.y = top - rh;
        }
        this.y -= base * 0.7; return;
      }
    }
    async run(blocks) {
      if (!this.page) this.newPage();
      for (const b of blocks) await this.block(b);
      if (this.o.pageNumbers) {
        const f = await this.font({}); const n = this.pages.length;
        this.pages.forEach((pg, i) => { const t = `${i + 1} / ${n}`; pg.drawText(t, { x: (this.W - f.widthOfTextAtSize(t, 9)) / 2, y: this.m / 2 - 3, size: 9, font: f, color: this.L.rgb(0.45, 0.45, 0.5) }); });
      }
    }
  }
  P.Flow = Flow;
  P.blocksToPdf = async (blocks, opts) => {
    const L = await P.lib(); const doc = await L.PDFDocument.create();
    if (opts.title) doc.setTitle(opts.title);
    doc.setCreator("Mr. Morris' Magic Site"); doc.setProducer('pdf-lib');
    const fl = new Flow(L, doc, opts); await fl.run(blocks);
    return doc.save();
  };

  /* ============================ HTML to blocks ============================ */
  const BLOCK = new Set(['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'pre', 'blockquote', 'hr', 'table', 'section', 'article', 'main', 'header', 'footer', 'nav', 'aside', 'figure', 'figcaption', 'body', 'html', 'dl', 'dt', 'dd', 'address', 'center', 'form', 'fieldset', 'details', 'summary', 'thead', 'tbody', 'tr']);
  const dataUrlBytes = src => { const m = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(src || ''); if (!m) return null; const raw = m[2] ? atob(m[3]) : decodeURIComponent(m[3]); return { mime: m[1] || '', bytes: Uint8Array.from(raw, c => c.charCodeAt(0)) }; };
  const imageBlock = async (src, align) => {
    const d = dataUrlBytes(src); if (!d) return null;
    const isPng = d.bytes[0] === 0x89 && d.bytes[1] === 0x50, isJpg = d.bytes[0] === 0xFF && d.bytes[1] === 0xD8;
    if (isPng || isJpg) { const im = await h.loadImage(new Blob([d.bytes], { type: isPng ? 'image/png' : 'image/jpeg' })).catch(() => null); const w = im ? im.naturalWidth : 400; if (im) URL.revokeObjectURL(im.src); return { t: 'img', bytes: d.bytes, type: isPng ? 'png' : 'jpg', w, align }; }
    try { const im = await h.loadImage(new Blob([d.bytes], { type: d.mime || 'image/png' })); const { c, ctx } = h.canvas(im.naturalWidth, im.naturalHeight); ctx.drawImage(im, 0, 0); URL.revokeObjectURL(im.src); return { t: 'img', bytes: new Uint8Array(await (await h.toBlob(c, 'image/png')).arrayBuffer()), type: 'png', w: im.naturalWidth, align }; } catch { return null; }
  };
  P.htmlToBlocks = async (rootNode) => {
    const blocks = []; let pend = null;
    const alignOf = n => { const a = (n.getAttribute && (n.style && n.style.textAlign || n.getAttribute('align')) || '').toLowerCase(); return ['center', 'right'].includes(a) ? a : null; };
    const inline = (node, st, runs) => {
      for (const c of node.childNodes) {
        if (c.nodeType === 3) { const t = c.nodeValue.replace(/\s+/g, ' '); if (t) runs.push({ ...st, text: t }); continue; }
        if (c.nodeType !== 1) continue;
        const tag = c.localName; const s2 = { ...st };
        if (['b', 'strong'].includes(tag)) s2.b = true; else if (['i', 'em', 'cite', 'var'].includes(tag)) s2.i = true; else if (tag === 'u' || tag === 'ins') s2.u = true; else if (['s', 'del', 'strike'].includes(tag)) s2.s = true;
        else if (['code', 'kbd', 'samp', 'tt'].includes(tag)) s2.mono = true; else if (tag === 'a' && c.getAttribute('href')) { s2.link = c.getAttribute('href'); s2.color = [0.11, 0.3, 0.85]; }
        else if (tag === 'br') { runs.push({ ...st, text: '\n' }); continue; } else if (tag === 'img') { runs.push({ ...st, text: c.getAttribute('alt') ? `[${c.getAttribute('alt')}]` : '', i: true }); continue; }
        else if (['script', 'style', 'template', 'head', 'noscript'].includes(tag)) continue;
        const col = c.style && parseColor(c.style.color); if (col) s2.color = col;
        if (c.style && /bold|[6-9]00/.test(c.style.fontWeight)) s2.b = true; if (c.style && c.style.fontStyle === 'italic') s2.i = true;
        inline(c, s2, runs);
      }
      return runs;
    };
    const trimRuns = runs => { while (runs.length && !runs[0].text.trim() && runs[0].text !== '\n') runs.shift(); if (runs[0]) runs[0] = { ...runs[0], text: runs[0].text.replace(/^ +/, '') }; while (runs.length && !runs[runs.length - 1].text.trim()) runs.pop(); if (runs.length) { const l = runs[runs.length - 1]; runs[runs.length - 1] = { ...l, text: l.text.replace(/ +$/, '') }; } return runs; };
    const flush = () => { if (pend) { const r = trimRuns(pend.runs); if (r.length) blocks.push({ t: 'p', runs: r, align: pend.align }); pend = null; } };
    const walk = async (node, ctx) => {
      for (const c of node.childNodes) {
        if (c.nodeType === 3) { if (c.nodeValue.trim()) { pend = pend || { runs: [], align: ctx.align }; pend.runs.push({ text: c.nodeValue.replace(/\s+/g, ' ') }); } continue; }
        if (c.nodeType !== 1) continue;
        const tag = c.localName;
        if (['script', 'style', 'template', 'head', 'noscript', 'iframe', 'object', 'svg'].includes(tag)) continue;
        if (tag === 'img') { flush(); const b = await imageBlock(c.getAttribute('src'), alignOf(c) || ctx.align); if (b) blocks.push(b); else if (c.getAttribute('alt')) blocks.push({ t: 'p', runs: [{ text: `[image: ${c.getAttribute('alt')}]`, i: true }] }); continue; }
        if (!BLOCK.has(tag) && !(c.classList && c.classList.contains('pb'))) { pend = pend || { runs: [], align: ctx.align }; inline({ childNodes: [c] }, ctx.quote ? { i: true } : {}, pend.runs); continue; }
        flush();
        const align = alignOf(c) || ctx.align;
        if (c.classList && c.classList.contains('pb')) { blocks.push({ t: 'pagebreak' }); continue; }
        if (/^h[1-6]$/.test(tag)) { const r = trimRuns(inline(c, {}, [])); if (r.length) blocks.push({ t: 'h', level: +tag[1], runs: r, align }); }
        else if (tag === 'p' || tag === 'dt' || tag === 'summary' || tag === 'figcaption' || tag === 'address') { if (c.querySelector('img')) { await walk(c, { ...ctx, align }); flush(); continue; } const r = trimRuns(inline(c, tag === 'figcaption' ? { i: true } : tag === 'dt' ? { b: true } : {}, [])); blocks.push(r.length ? { t: ctx.quote ? 'quote' : 'p', runs: r, align, indent: ctx.indent } : { t: 'p', runs: [{ text: ' ' }] }); }
        else if (tag === 'pre') blocks.push({ t: 'code', text: c.textContent.replace(/\n$/, '') });
        else if (tag === 'hr') blocks.push({ t: 'hr' });
        else if (tag === 'blockquote') { await walk(c, { ...ctx, quote: true }); flush(); }
        else if (tag === 'ul' || tag === 'ol') {
          let n = +(c.getAttribute('start') || 1);
          for (const li of c.children) {
            if (li.localName !== 'li') continue;
            const clone = li.cloneNode(true); clone.querySelectorAll('ul,ol').forEach(x => x.remove());
            const cb = clone.querySelector('input[type=checkbox]'); let task = null; if (cb) { task = cb.hasAttribute('checked'); cb.remove(); }
            const runs = trimRuns(inline(clone, {}, []));
            blocks.push({ t: 'li', runs: runs.length ? runs : [{ text: ' ' }], ordered: tag === 'ol', n: n++, depth: ctx.depth || 0, task });
            for (const sub of li.querySelectorAll(':scope > ul, :scope > ol')) await walk({ childNodes: [sub] }, { ...ctx, depth: (ctx.depth || 0) + 1 });
          }
        }
        else if (tag === 'table') {
          const rows = [];
          for (const tr of c.querySelectorAll('tr')) { if (tr.closest('table') !== c) continue; rows.push([...tr.children].filter(x => /^t[dh]$/.test(x.localName)).map(td => ({ header: td.localName === 'th', runs: trimRuns(inline(td, {}, [])).map(r => r.text === '\n' ? { ...r, text: ' ' } : r) }))); }
          blocks.push({ t: 'table', rows });
        }
        else if (tag === 'dd') { await walk(c, { ...ctx, indent: (ctx.indent || 0) + 18 }); flush(); }
        else { await walk(c, { ...ctx, align }); flush(); }
      }
    };
    await walk(rootNode, {}); flush();
    return blocks;
  };

  /* sanitize untrusted HTML: drop scripts, handlers, frames and remote resources */
  P.sanitizeHTML = html => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script,iframe,frame,frameset,object,embed,applet,base,meta[http-equiv],link,form,input[type=password]').forEach(n => n.remove());
    doc.querySelectorAll('*').forEach(n => {
      for (const a of [...n.attributes]) {
        const nm = a.name.toLowerCase(), v = a.value.trim().toLowerCase();
        if (nm.startsWith('on') || nm === 'srcset' || nm === 'formaction') n.removeAttribute(a.name);
        else if ((nm === 'href' || nm === 'src' || nm === 'xlink:href' || nm === 'action' || nm === 'poster' || nm === 'background') && (v.startsWith('javascript:') || v.startsWith('vbscript:') || (nm !== 'href' && /^(https?:)?\/\//.test(v)))) n.removeAttribute(a.name);
        else if (nm === 'style' && /url\(\s*['"]?\s*(https?:|\/\/|javascript:)/.test(v)) n.removeAttribute(a.name);
      }
    });
    doc.querySelectorAll('style').forEach(s => { s.textContent = s.textContent.replace(/@import[^;]+;/g, '').replace(/url\(\s*['"]?\s*(https?:|\/\/)[^)]*\)/g, 'none'); });
    return doc;
  };

  /* open the browser's print dialog for some HTML (handles every language and font) */
  P.printHTML = (bodyHTML, { title = 'document', css = '', page = 'A4', margin = '18mm' } = {}) => {
    const frame = el('iframe', { style: 'position:fixed;right:0;bottom:0;width:0;height:0;border:0', title: 'print', sandbox: 'allow-same-origin allow-modals' });
    document.body.append(frame);
    const d = frame.contentDocument;
    d.open(); d.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${h.esc(title)}</title><style>@page{size:${page};margin:${margin}}body{font-family:system-ui,-apple-system,'Segoe UI',Roboto,'Noto Sans',sans-serif;line-height:1.5;color:#111;font-size:11pt}img{max-width:100%}pre{white-space:pre-wrap;background:#f4f2f8;padding:8px;border-radius:6px}code{font-family:ui-monospace,Menlo,Consolas,monospace}table{border-collapse:collapse}td,th{border:1px solid #bbb;padding:3px 6px}blockquote{border-left:3px solid #c4b5fd;margin-left:0;padding-left:12px;color:#444}.pb{break-after:page}${css}</style></head><body>${bodyHTML}</body></html>`); d.close();
    const go = () => { try { frame.contentWindow.focus(); frame.contentWindow.print(); } catch (e) { h.toast('Printing is blocked here: ' + e.message, 'err'); } setTimeout(() => frame.remove(), 60000); };
    const imgs = [...d.images]; Promise.all(imgs.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))).then(() => setTimeout(go, 150));
  };

  /* shared page-setup controls */
  const setup = (defaults = {}) => {
    const c = {
      paper: P.paperSelect(defaults.paper || 'Letter'), orient: h.select([['portrait', 'Portrait'], ['landscape', 'Landscape']], 'portrait'),
      fam: h.select([['sans', 'Sans-serif (Helvetica)'], ['serif', 'Serif (Times)'], ['mono', 'Monospace (Courier)']], defaults.fam || 'sans'),
      size: h.num({ value: defaults.base || 11, min: 6, max: 30, step: 0.5 }), margin: h.num({ value: defaults.margin || 20, min: 5, max: 60 }),
      lh: h.select([['1.2', 'Tight'], ['1.4', 'Normal'], ['1.7', 'Relaxed'], ['2', 'Double']], defaults.lh || '1.4'), nums: h.check('Page numbers', defaults.nums ?? true),
    };
    c.node = el('div', { class: 'mm-toolbody' }, h.row(h.field('Paper', c.paper), h.field('Orientation', c.orient), h.field('Font', c.fam)), h.row(h.field('Text size (pt)', c.size), h.field('Margins (mm)', c.margin), h.field('Line spacing', c.lh), c.nums));
    c.read = () => { let [w, hh] = P.PAPER[c.paper.value]; if (c.orient.value === 'landscape') [w, hh] = [hh, w]; return { size: [w, hh], fam: c.fam.value, base: +c.size.value || 11, margin: P.pt(+c.margin.value || 20), lh: +c.lh.value, pageNumbers: c.nums.input.checked }; };
    c.css = () => `@page{size:${c.paper.value} ${c.orient.value}}`;
    return c;
  };
  const nonLatinNote = () => h.note('Your text has characters (like Chinese, Arabic, Greek, emoji) that the built-in PDF fonts can’t draw; they become “?”. Use “Print / Save as PDF” instead: it keeps every language.', 'warn');

  /* ============================ Text to PDF ============================ */
  reg('text-to-pdf', root => {
    const ta = h.textarea({ rows: 14, placeholder: 'Type or paste text here, or drop a .txt file above…' });
    const title = h.input({ placeholder: 'Optional title at the top' });
    const s = setup({ fam: 'sans' }); const keep = h.check('Keep spaces and indents exactly (good for code)', false);
    const warn = el('div'); const prev = P.previewer('Preview of page 1'); const result = P.resultBox(); let name = 'text';
    const blocks = () => {
      const b = []; if (title.value.trim()) b.push({ t: 'h', level: 1, runs: [{ text: title.value.trim() }] });
      const lines = ta.value.replace(/\r\n?/g, '\n').split('\n');
      if (keep.input.checked) for (const l of lines) b.push({ t: 'p', runs: [{ text: l || ' ', pre: true }], tight: true });
      else { let para = []; const out = () => { if (para.length) b.push({ t: 'p', runs: [{ text: para.join('\n') }] }); para = []; }; for (const l of lines) { if (!l.trim()) out(); else para.push(l); } out(); }
      return b;
    };
    const build = async () => P.blocksToPdf(blocks(), { ...s.read(), fam: keep.input.checked ? 'mono' : s.read().fam, title: title.value || name, paraGap: keep.input.checked ? 0 : 0.6 });
    const refresh = h.debounce(async () => { warn.innerHTML = ''; if (P.hasNonLatin(ta.value + title.value)) warn.append(nonLatinNote()); if (!ta.value.trim() && !title.value.trim()) return; try { await prev.show(await build()); } catch (e) { h.toast(e.message, 'err'); } }, 400);
    const go = h.btn('📄 Make PDF', () => h.busy(go, async () => { if (!ta.value.trim()) throw new Error('Type or paste some text first.'); result.show(await build(), name + '.pdf'); }), 'primary');
    const print = h.btn('🖨️ Print / Save as PDF (any language)', () => { if (!ta.value.trim()) return h.toast('Type some text first', 'err'); P.printHTML((title.value ? `<h1>${h.esc(title.value)}</h1>` : '') + `<div style="white-space:pre-wrap;${keep.input.checked ? 'font-family:ui-monospace,monospace' : ''}">${h.esc(ta.value)}</div>`, { title: name, css: s.css() }); });
    root.append(h.drop({ accept: '.txt,.text,.log,.csv,.md,text/*', label: 'Drop a text file (optional)', onFiles: async ([f]) => { ta.value = await f.text(); name = h.baseName(f.name); refresh(); } }),
      h.grid(h.card(el('div', { class: 'mm-toolbody' }, h.field('Title', title), ta, warn, s.node, keep, h.row(go, print))), h.card(prev)), result);
    root.addEventListener('input', refresh); root.addEventListener('change', refresh);
  });

  /* ============================ Markdown to PDF ============================ */
  const SAMPLE_MD = `# My Project Notes\n\nThis is **Markdown**. It becomes a *clean* PDF with headings, lists and code.\n\n## Checklist\n\n- [x] Write the outline\n- [ ] Add pictures\n- Ask Mr. Morris for feedback\n\n1. First step\n2. Second step\n\n> A good quote goes here.\n\n\`\`\`js\nconsole.log('Hello, PDF!');\n\`\`\`\n\n| Planet | Moons |\n|---|---|\n| Earth | 1 |\n| Mars | 2 |\n\nVisit [the site](https://example.com) for more.\n`;
  const mdInline = (tokens, st = {}, runs = []) => {
    for (const t of tokens || []) {
      if (t.type === 'text' || t.type === 'escape') { if (t.tokens && t.tokens.length) mdInline(t.tokens, st, runs); else runs.push({ ...st, text: decodeEnt(t.text) }); }
      else if (t.type === 'strong') mdInline(t.tokens, { ...st, b: true }, runs);
      else if (t.type === 'em') mdInline(t.tokens, { ...st, i: true }, runs);
      else if (t.type === 'del') mdInline(t.tokens, { ...st, s: true }, runs);
      else if (t.type === 'codespan') runs.push({ ...st, mono: true, text: decodeEnt(t.text), color: [0.55, 0.1, 0.45] });
      else if (t.type === 'link') mdInline(t.tokens, { ...st, link: t.href, color: [0.11, 0.3, 0.85] }, runs);
      else if (t.type === 'image') runs.push({ ...st, i: true, text: `[image: ${t.text || t.href}]` });
      else if (t.type === 'br') runs.push({ ...st, text: '\n' });
      else if (t.type === 'html') runs.push({ ...st, text: t.text.replace(/<[^>]+>/g, '') });
      else if (t.raw) runs.push({ ...st, text: t.raw });
    }
    return runs;
  };
  const decodeEnt = s => { const t = document.createElement('textarea'); t.innerHTML = s; return t.value; };
  const mdBlocks = async (marked, src) => {
    const toks = marked.lexer(src); const out = [];
    const walk = async (tokens, ctx = {}) => {
      for (const t of tokens) {
        if (t.type === 'heading') out.push({ t: 'h', level: t.depth, runs: mdInline(t.tokens) });
        else if (t.type === 'paragraph') {
          const imgs = (t.tokens || []).filter(x => x.type === 'image');
          if (imgs.length && imgs.length === t.tokens.filter(x => x.type !== 'text' || x.text.trim()).length) { for (const im of imgs) { const b = await imageBlock(im.href); out.push(b || { t: 'p', runs: [{ text: `[image: ${im.text || im.href}]`, i: true }] }); } }
          else out.push({ t: ctx.quote ? 'quote' : 'p', runs: mdInline(t.tokens) });
        }
        else if (t.type === 'text') out.push({ t: 'p', runs: mdInline(t.tokens || [t]) });
        else if (t.type === 'code') out.push({ t: 'code', text: t.text });
        else if (t.type === 'blockquote') await walk(t.tokens, { ...ctx, quote: true });
        else if (t.type === 'hr') out.push({ t: 'hr' });
        else if (t.type === 'list') {
          let n = t.start || 1;
          for (const it of t.items) {
            const inl = [], subs = [];
            for (const x of it.tokens) { if (x.type === 'list') subs.push(x); else if (x.type === 'text' || x.type === 'paragraph') { if (inl.length) inl.push({ text: '\n' }); mdInline(x.tokens || [x], {}, inl); } else subs.push(x); }
            out.push({ t: 'li', runs: inl.length ? inl : [{ text: ' ' }], ordered: t.ordered, n: n++, depth: ctx.depth || 0, task: it.task ? !!it.checked : null });
            if (subs.length) await walk(subs, { ...ctx, depth: (ctx.depth || 0) + 1 });
          }
          out.push({ t: 'p', runs: [{ text: '' }], tight: true });
        }
        else if (t.type === 'table') out.push({ t: 'table', rows: [t.header.map(c => ({ header: true, runs: mdInline(c.tokens) })), ...t.rows.map(r => r.map(c => ({ runs: mdInline(c.tokens) })))] });
        else if (t.type === 'html') { const d = P.sanitizeHTML(t.text); out.push(...await P.htmlToBlocks(d.body)); }
      }
    };
    await walk(toks);
    return out;
  };
  reg('markdown-to-pdf', async root => {
    const marked = await h.vendor('marked');
    const ta = h.textarea({ rows: 18, value: SAMPLE_MD }); let name = 'notes';
    const s = setup({ base: 11 }); const prev = P.previewer('Preview of page 1'); const html = el('div', { class: 'mm-card', style: 'max-height:520px;overflow:auto' });
    const warn = el('div'); const result = P.resultBox();
    const md2html = () => P.sanitizeHTML(marked.parse(ta.value)).body.innerHTML;
    const build = async () => P.blocksToPdf(await mdBlocks(marked, ta.value), { ...s.read(), title: name });
    const refresh = h.debounce(async () => { warn.innerHTML = ''; if (P.hasNonLatin(ta.value)) warn.append(nonLatinNote()); html.innerHTML = md2html(); try { await prev.show(await build()); } catch (e) { h.toast(e.message, 'err'); } }, 450);
    const go = h.btn('📄 Make PDF', () => h.busy(go, async () => { if (!ta.value.trim()) throw new Error('Write some Markdown first.'); result.show(await build(), name + '.pdf'); }), 'primary');
    const print = h.btn('🖨️ Print / Save as PDF (any language)', () => P.printHTML(md2html(), { title: name, css: s.css() }));
    root.append(h.drop({ accept: '.md,.markdown,.txt,text/*', label: 'Drop a .md file (or edit the sample below)', onFiles: async ([f]) => { ta.value = await f.text(); name = h.baseName(f.name); refresh(); } }),
      h.grid(h.card(el('div', { class: 'mm-toolbody' }, ta, warn, s.node, h.row(go, print))), h.card(el('div', { class: 'mm-toolbody' }, prev))), h.section('Formatted view', html), result);
    root.addEventListener('input', refresh); root.addEventListener('change', refresh); refresh();
  });

  /* ============================ HTML to PDF ============================ */
  const SAMPLE_HTML = `<h1>Field Trip Permission Slip</h1>\n<p>Our class is visiting the <strong>Science Museum</strong> on <em>Friday</em>.</p>\n<ul>\n  <li>Bring a packed lunch</li>\n  <li>Wear comfortable shoes</li>\n</ul>\n<table>\n  <tr><th>Time</th><th>Activity</th></tr>\n  <tr><td>9:00</td><td>Bus leaves</td></tr>\n  <tr><td>2:30</td><td>Back at school</td></tr>\n</table>\n<p style="color:#7a3fd6">Signature: ____________________</p>`;
  reg('html-to-pdf', root => {
    const ta = h.textarea({ rows: 16, value: SAMPLE_HTML }); let name = 'page';
    const s = setup({ base: 11 }); const result = P.resultBox();
    const frame = el('iframe', { sandbox: 'allow-same-origin', style: 'width:100%;height:480px;border:2.5px solid var(--line);border-radius:11px;background:#fff', title: 'Preview' });
    const clean = () => P.sanitizeHTML(ta.value);
    const refresh = h.debounce(() => { const d = clean(); frame.srcdoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;line-height:1.5;padding:12px}img{max-width:100%}table{border-collapse:collapse}td,th{border:1px solid #bbb;padding:3px 6px}</style>${[...d.querySelectorAll('style')].map(x => x.outerHTML).join('')}</head><body>${d.body.innerHTML}</body></html>`; }, 300);
    ta.addEventListener('input', refresh);
    const print = h.btn('🖨️ Print / Save as PDF', () => { const d = clean(); P.printHTML([...d.querySelectorAll('style')].map(x => x.outerHTML).join('') + d.body.innerHTML, { title: name, css: s.css() }); }, 'primary');
    const go = h.btn('📄 Make a text PDF file', () => h.busy(go, async () => { const blocks = await P.htmlToBlocks(clean().body); if (!blocks.length) throw new Error('There is no content to convert.'); result.show(await P.blocksToPdf(blocks, { ...s.read(), title: name }), name + '.pdf'); }));
    root.append(h.drop({ accept: '.html,.htm,text/html', label: 'Drop an .html file (or paste HTML below)', onFiles: async ([f]) => { ta.value = await f.text(); name = h.baseName(f.name); refresh(); } }),
      h.grid(h.card(el('div', { class: 'mm-toolbody' }, ta, s.node, h.row(print, go),
        h.note('“Print / Save as PDF” keeps the page’s look and any language: pick “Save as PDF” as the printer. “Make a text PDF file” rebuilds headings, lists and tables as a simple document. Scripts and outside files are removed first, so nothing is fetched.'))),
        h.section('Preview (sanitized)', frame)), result);
    refresh();
  });

  /* ============================ DOCX ============================ */
  const XNS = { w: 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', r: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', a: 'http://schemas.openxmlformats.org/drawingml/2006/main', p: 'http://schemas.openxmlformats.org/presentationml/2006/main' };
  const xml = s => new DOMParser().parseFromString(s, 'application/xml');
  const kids = (n, ln) => n ? [...n.children].filter(c => c.localName === ln) : [];
  const kid = (n, ln) => kids(n, ln)[0] || null;
  const desc = (n, ln) => n ? [...n.getElementsByTagNameNS('*', ln)] : [];
  const att = (n, name) => n ? (n.getAttribute(name) ?? n.getAttributeNS(XNS.w, name.replace(/^w:/, '')) ?? null) : null;
  const relsOf = (zip, path) => {
    const dir = path.replace(/[^/]+$/, ''), file = path.replace(/^.*\//, '');
    const raw = zip[dir + '_rels/' + file + '.rels']; const map = {};
    if (!raw) return map;
    for (const r of desc(xml(new TextDecoder().decode(raw)), 'Relationship')) {
      let t = r.getAttribute('Target'); const ext = r.getAttribute('TargetMode') === 'External';
      if (!ext) { if (t.startsWith('/')) t = t.slice(1); else { const parts = (dir + t).split('/'); const st = []; for (const p of parts) { if (p === '..') st.pop(); else if (p !== '.') st.push(p); } t = st.join('/'); } }
      map[r.getAttribute('Id')] = { target: t, ext, type: r.getAttribute('Type') };
    }
    return map;
  };
  const mimeOf = (path, b) => b && b[0] === 0x89 && b[1] === 0x50 ? 'image/png' : b && b[0] === 0xFF && b[1] === 0xD8 ? 'image/jpeg' : /\.gif$/i.test(path) ? 'image/gif' : /\.bmp$/i.test(path) ? 'image/bmp' : /\.svg$/i.test(path) ? 'image/svg+xml' : /\.webp$/i.test(path) ? 'image/webp' : /\.tiff?$/i.test(path) ? 'image/tiff' : /\.(emf|wmf)$/i.test(path) ? 'image/x-emf' : 'application/octet-stream';
  const toDataUrl = (bytes, mime) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return `data:${mime};base64,${btoa(s)}`; };

  P.docxToHtml = async bytes => {
    const ff = await h.vendor('fflate'); const zip = ff.unzipSync(bytes);
    const docPath = 'word/document.xml'; if (!zip[docPath]) throw new Error('This does not look like a Word .docx file.');
    const doc = xml(new TextDecoder().decode(zip[docPath])); const rels = relsOf(zip, docPath);
    const styles = {}; if (zip['word/styles.xml']) for (const s of desc(xml(new TextDecoder().decode(zip['word/styles.xml'])), 'style')) { const id = att(s, 'w:styleId'); const n = kid(s, 'name'); styles[id] = { name: (n && att(n, 'w:val') || '').toLowerCase(), based: att(kid(s, 'basedOn'), 'w:val') }; }
    const numFmt = {}; if (zip['word/numbering.xml']) {
      const nx = xml(new TextDecoder().decode(zip['word/numbering.xml'])); const abs = {};
      for (const a of desc(nx, 'abstractNum')) { const lv = {}; for (const l of kids(a, 'lvl')) lv[att(l, 'w:ilvl')] = att(kid(l, 'numFmt'), 'w:val'); abs[att(a, 'w:abstractNumId')] = lv; }
      for (const n of desc(nx, 'num')) numFmt[att(n, 'w:numId')] = abs[att(kid(n, 'abstractNumId'), 'w:val')] || {};
    }
    const headingOf = sid => { let s = styles[sid], d = 0; while (s && d++ < 5) { const m = /^heading (\d)$/.exec(s.name); if (m) return Math.min(6, +m[1]); if (s.name === 'title') return 1; if (s.name === 'subtitle') return 2; s = styles[s.based]; } const m2 = /^heading(\d)$/i.exec(sid || ''); return m2 ? +m2[1] : sid === 'Title' ? 1 : 0; };
    let warnings = new Set();
    const esc = h.esc;
    const runHtml = r => {
      const pr = kid(r, 'rPr'); let out = '';
      for (const c of r.children) {
        const n = c.localName;
        if (n === 't') out += esc(c.textContent); else if (n === 'tab') out += '&emsp;'; else if (n === 'br') out += att(c, 'w:type') === 'page' ? '<span class="pb"></span>' : '<br>'; else if (n === 'cr') out += '<br>';
        else if (n === 'noBreakHyphen') out += '-'; else if (n === 'sym') out += '•';
        else if (n === 'drawing' || n === 'pict' || n === 'object') {
          for (const blip of [...desc(c, 'blip'), ...desc(c, 'imagedata')]) {
            const id = blip.getAttributeNS(XNS.r, 'embed') || blip.getAttributeNS(XNS.r, 'id') || blip.getAttribute('r:embed') || blip.getAttribute('r:id');
            const rel = rels[id]; const data = rel && zip[rel.target];
            if (!data) continue; const mime = mimeOf(rel.target, data);
            if (mime === 'image/x-emf' || mime === 'image/tiff') { warnings.add('Some pictures use old Windows formats (EMF/WMF/TIFF) that browsers can’t draw, so they were skipped.'); continue; }
            const ext = desc(c, 'extent')[0]; const wpx = ext ? Math.round(+ext.getAttribute('cx') / 9525) : null;
            out += `<img src="${toDataUrl(data, mime)}"${wpx ? ` width="${wpx}"` : ''} alt="">`;
          }
        }
      }
      if (!out) return '';
      if (pr) {
        const on = ln => { const e = kid(pr, ln); return e && !['0', 'false', 'none'].includes(att(e, 'w:val')); };
        const col = att(kid(pr, 'color'), 'w:val');
        if (col && /^[0-9a-f]{6}$/i.test(col) && col.toLowerCase() !== '000000') out = `<span style="color:#${col}">${out}</span>`;
        if (on('strike') || on('dstrike')) out = `<s>${out}</s>`; if (on('u')) out = `<u>${out}</u>`; if (on('i')) out = `<em>${out}</em>`; if (on('b')) out = `<strong>${out}</strong>`;
        const va = att(kid(pr, 'vertAlign'), 'w:val'); if (va === 'superscript') out = `<sup>${out}</sup>`; else if (va === 'subscript') out = `<sub>${out}</sub>`;
        const rf = kid(pr, 'rFonts'); if (rf && /courier|consolas|mono/i.test(att(rf, 'w:ascii') || '')) out = `<code>${out}</code>`;
      }
      return out;
    };
    const inlineHtml = p => {
      let s = '';
      for (const c of p.children) {
        const n = c.localName;
        if (n === 'r') s += runHtml(c);
        else if (n === 'hyperlink') { const rel = rels[c.getAttributeNS(XNS.r, 'id')]; const inner = kids(c, 'r').map(runHtml).join(''); s += rel && rel.ext ? `<a href="${esc(rel.target)}">${inner}</a>` : inner; }
        else if (['ins', 'smartTag', 'fldSimple', 'customXml', 'sdt'].includes(n)) s += inlineHtml(n === 'sdt' ? (kid(c, 'sdtContent') || c) : c);
      }
      return s;
    };
    let html = ''; const listStack = [];
    const closeLists = (depth = 0) => { while (listStack.length > depth) html += `</li></${listStack.pop()}>`; };
    const para = p => {
      const pPr = kid(p, 'pPr'); const sid = att(kid(pPr, 'pStyle'), 'w:val'); const jc = att(kid(pPr, 'jc'), 'w:val');
      const align = jc === 'center' ? 'center' : (jc === 'right' || jc === 'end') ? 'right' : null; const st = align ? ` style="text-align:${align}"` : '';
      const numPr = kid(pPr, 'numPr'); const content = inlineHtml(p);
      if (pPr && kid(pPr, 'pageBreakBefore')) { closeLists(); html += '<span class="pb"></span>'; }
      if (numPr && att(kid(numPr, 'numId'), 'w:val') !== '0') {
        const lvl = +(att(kid(numPr, 'ilvl'), 'w:val') || 0); const fmt = (numFmt[att(kid(numPr, 'numId'), 'w:val')] || {})[lvl] || 'bullet'; const tag = fmt === 'bullet' || fmt === 'none' ? 'ul' : 'ol';
        if (listStack.length > lvl + 1) closeLists(lvl + 1);
        if (listStack.length === lvl + 1) { if (listStack[lvl] !== tag) { closeLists(lvl); } else { html += '</li>'; } }
        while (listStack.length < lvl + 1) { html += `<${tag}>`; listStack.push(tag); }
        html += `<li>${content}`; return;
      }
      closeLists();
      const hl = headingOf(sid);
      if (hl) html += `<h${hl}${st}>${content}</h${hl}>`;
      else if (/quote/i.test(sid || '')) html += `<blockquote><p>${content}</p></blockquote>`;
      else html += `<p${st}>${content || '&nbsp;'}</p>`;
    };
    const table = t => {
      closeLists(); html += '<table>';
      kids(t, 'tr').forEach((tr, ri) => {
        html += '<tr>';
        for (const tc of kids(tr, 'tc')) { const span = att(kid(kid(tc, 'tcPr'), 'gridSpan'), 'w:val'); const cell = kids(tc, 'p').map(inlineHtml).filter(Boolean).join('<br>'); const tag = ri === 0 && kid(kid(tr, 'trPr'), 'tblHeader') ? 'th' : 'td'; html += `<${tag}${span > 1 ? ` colspan="${span}"` : ''}>${cell}</${tag}>`; }
        html += '</tr>';
      });
      html += '</table>';
    };
    const body = desc(doc, 'body')[0];
    const walk = node => { for (const c of node.children) { if (c.localName === 'p') para(c); else if (c.localName === 'tbl') table(c); else if (c.localName === 'sdt') walk(kid(c, 'sdtContent') || c); else if (['customXml', 'ins'].includes(c.localName)) walk(c); } };
    walk(body); closeLists();
    const core = zip['docProps/core.xml'] ? xml(new TextDecoder().decode(zip['docProps/core.xml'])) : null;
    const title = core && desc(core, 'title')[0] ? desc(core, 'title')[0].textContent : '';
    return { html, title, warnings: [...warnings] };
  };

  reg('docx-to-pdf', root => {
    let file = null, conv = null;
    const s = setup({ base: 11, fam: 'serif', margin: 22 }); const result = P.resultBox(); const notes = el('div');
    const frame = el('iframe', { sandbox: 'allow-same-origin', style: 'width:100%;height:520px;border:2.5px solid var(--line);border-radius:11px;background:#fff', title: 'Preview' });
    const go = h.btn('📄 Make PDF', () => h.busy(go, async () => {
      const d = new DOMParser().parseFromString(`<body>${conv.html}</body>`, 'text/html'); const blocks = await P.htmlToBlocks(d.body);
      result.show(await P.blocksToPdf(blocks, { ...s.read(), title: conv.title || h.baseName(file.name) }), h.baseName(file.name) + '.pdf');
    }), 'primary');
    const print = h.btn('🖨️ Print / Save as PDF (closer look, any language)', () => P.printHTML(conv.html, { title: h.baseName(file.name), css: s.css() + 'body{font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif}' }));
    const opts = h.grid(h.card(el('div', { class: 'mm-toolbody' }, notes, s.node, h.row(go, print),
      h.note('Best effort: text, headings, bold/italic, colors, lists, tables, links and pictures come across, and the PDF text is selectable. Exact Word layout (columns, text boxes, headers/footers, fonts) can’t be copied by a browser.'))), h.section('What was read from the file', frame));
    opts.hidden = true;
    root.append(h.drop({ accept: '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document', label: 'Drop a Word document (.docx)', onFiles: ([f]) => h.busy(null, async () => {
      if (/\.doc$/i.test(f.name)) throw new Error('Old .doc files are not supported. Open it in Word or LibreOffice and save as .docx first.');
      file = f; conv = await P.docxToHtml(await h.readBytes(f));
      frame.srcdoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:Calibri,Carlito,Arial,sans-serif;line-height:1.45;padding:14px}img{max-width:100%}table{border-collapse:collapse}td,th{border:1px solid #bbb;padding:3px 6px}.pb{display:block;border-top:2px dashed #ccc;margin:14px 0}</style></head><body>${conv.html}</body></html>`;
      notes.innerHTML = ''; notes.append(h.note(`📄 ${f.name} · ${h.fmtBytes(f.size)} read OK`, 'ok')); conv.warnings.forEach(w => notes.append(h.note(w, 'warn')));
      if (P.hasNonLatin(conv.html.replace(/<[^>]+>|data:[^"]+/g, ''))) notes.append(nonLatinNote());
      opts.hidden = false;
    }) }), opts, result);
  });

  /* ============================ PPTX ============================ */
  const EMU = 12700;
  P.pptxToPdf = async (bytes, { onProgress } = {}) => {
    const ff = await h.vendor('fflate'); const zip = ff.unzipSync(bytes); const L = await P.lib();
    const dec = p => zip[p] ? xml(new TextDecoder().decode(zip[p])) : null;
    const pres = dec('ppt/presentation.xml'); if (!pres) throw new Error('This does not look like a PowerPoint .pptx file.');
    const sz = desc(pres, 'sldSz')[0]; const SW = +(sz ? sz.getAttribute('cx') : 9144000) / EMU, SH = +(sz ? sz.getAttribute('cy') : 6858000) / EMU;
    const prels = relsOf(zip, 'ppt/presentation.xml');
    const slides = desc(pres, 'sldId').map(s => prels[s.getAttributeNS(XNS.r, 'id') || s.getAttribute('r:id')]).filter(Boolean).map(r => r.target);
    const warnings = new Set();
    /* theme colors */
    const theme = {}; const themePath = Object.keys(zip).find(k => /^ppt\/theme\/theme\d+\.xml$/.test(k));
    if (themePath) { const cs = desc(dec(themePath), 'clrScheme')[0]; if (cs) for (const c of cs.children) { const v = kid(c, 'srgbClr') ? kid(c, 'srgbClr').getAttribute('val') : kid(c, 'sysClr') ? kid(c, 'sysClr').getAttribute('lastClr') : null; if (v) theme[c.localName] = v; } }
    const schemeMap = { tx1: 'dk1', tx2: 'dk2', bg1: 'lt1', bg2: 'lt2' };
    const colorOf = n => {
      if (!n) return null; const s = kid(n, 'srgbClr') || kid(n, 'schemeClr') || kid(n, 'sysClr') || kid(n, 'prstClr'); if (!s) return null;
      let hex = s.localName === 'srgbClr' ? s.getAttribute('val') : s.localName === 'schemeClr' ? theme[schemeMap[s.getAttribute('val')] || s.getAttribute('val')] : s.localName === 'sysClr' ? s.getAttribute('lastClr') : ({ black: '000000', white: 'FFFFFF', red: 'FF0000' }[s.getAttribute('val')]);
      if (!hex) return null; let c = parseColor('#' + hex); if (!c) return null;
      const lm = kid(s, 'lumMod'), lo = kid(s, 'lumOff'), sh = kid(s, 'shade'), ti = kid(s, 'tint');
      if (lm) c = c.map(x => x * (+lm.getAttribute('val') / 1e5)); if (lo) c = c.map(x => Math.min(1, x + (+lo.getAttribute('val') / 1e5)));
      if (sh) c = c.map(x => x * (+sh.getAttribute('val') / 1e5)); if (ti) c = c.map(x => x + (1 - x) * (1 - (+ti.getAttribute('val') / 1e5)));
      const al = kid(s, 'alpha'); return { rgb: c, alpha: al ? +al.getAttribute('val') / 1e5 : 1 };
    };
    const xfrmOf = sp => { const x = desc(sp, 'xfrm')[0]; if (!x) return null; const off = kid(x, 'off'), ext = kid(x, 'ext'); if (!off || !ext) return null; return { x: +off.getAttribute('x'), y: +off.getAttribute('y'), w: +ext.getAttribute('cx'), h: +ext.getAttribute('cy') }; };
    const phOf = sp => { const ph = desc(sp, 'ph')[0]; return ph ? { type: ph.getAttribute('type') || 'body', idx: ph.getAttribute('idx') } : null; };
    const findPh = (docx, ph) => { if (!docx || !ph) return null; for (const sp of desc(docx, 'sp')) { const p2 = phOf(sp); if (!p2) continue; if ((ph.idx != null && p2.idx === ph.idx) || (p2.type === ph.type) || (ph.type === 'ctrTitle' && p2.type === 'title') || (ph.type === 'subTitle' && p2.type === 'body')) return sp; } return null; };
    const doc = await L.PDFDocument.create(); const fl = new Flow(L, doc, { size: [SW, SH], margin: 0 });
    const imgCache = {};
    const embedImg = async (path) => {
      if (imgCache[path] !== undefined) return imgCache[path];
      const data = zip[path]; if (!data) return (imgCache[path] = null);
      const mime = mimeOf(path, data); let img = null;
      try {
        if (mime === 'image/png') img = await doc.embedPng(data); else if (mime === 'image/jpeg') img = await doc.embedJpg(data);
        else if (mime === 'image/x-emf' || mime === 'image/tiff') warnings.add('Some pictures use EMF/WMF/TIFF formats that browsers can’t draw and were skipped.');
        else { const im = await h.loadImage(new Blob([data], { type: mime })); const { c, ctx } = h.canvas(im.naturalWidth || 800, im.naturalHeight || 600); ctx.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(im.src); img = await doc.embedPng(new Uint8Array(await (await h.toBlob(c, 'image/png')).arrayBuffer())); }
      } catch { warnings.add('A picture could not be read and was skipped.'); }
      return (imgCache[path] = img);
    };
    for (let si = 0; si < slides.length; si++) {
      onProgress && onProgress(si + 1, slides.length);
      const path = slides[si]; const sd = dec(path); if (!sd) continue; const srels = relsOf(zip, path);
      const layoutRel = Object.values(srels).find(r => /slideLayout/.test(r.type)); const lay = layoutRel ? dec(layoutRel.target) : null;
      const lrels = layoutRel ? relsOf(zip, layoutRel.target) : {}; const masterRel = Object.values(lrels).find(r => /slideMaster/.test(r.type)); const mas = masterRel ? dec(masterRel.target) : null;
      const page = doc.addPage([SW, SH]); fl.page = page;
      /* text defaults from the master */
      const defSize = (phType, lvl) => { const ts = mas && desc(mas, 'txStyles')[0]; const st = ts && kid(ts, phType === 'title' || phType === 'ctrTitle' ? 'titleStyle' : ['body', 'subTitle', 'obj'].includes(phType) || phType == null ? 'bodyStyle' : 'otherStyle'); const lp = st && kid(st, `lvl${(lvl || 0) + 1}pPr`); const dr = lp && kid(lp, 'defRPr'); const v = dr && dr.getAttribute('sz'); return v ? +v / 100 : (phType === 'title' || phType === 'ctrTitle' ? 40 : 18); };
      /* background */
      const bgOf = d => { const bg = d && desc(d, 'bg')[0]; if (!bg) return null; const pr = kid(bg, 'bgPr'); if (pr) { const sf = kid(pr, 'solidFill'); if (sf) return { color: colorOf(sf) }; const bf = kid(pr, 'blipFill'); if (bf) return { blip: desc(bf, 'blip')[0], d }; const gf = kid(pr, 'gradFill'); if (gf) { const g0 = desc(gf, 'gs')[0]; if (g0) return { color: colorOf(g0) }; } } const ref = kid(bg, 'bgRef'); if (ref) return { color: colorOf(ref) }; return null; };
      const bg = bgOf(sd) || bgOf(lay) || bgOf(mas);
      const defColor = bg && bg.color && bg.color.rgb.reduce((a, b2) => a + b2, 0) <= 1.5 ? [1, 1, 1] : (theme.dk1 ? parseColor('#' + theme.dk1) : [0, 0, 0]);
      if (bg && bg.color) page.drawRectangle({ x: 0, y: 0, width: SW, height: SH, color: L.rgb(...bg.color.rgb) });
      else if (bg && bg.blip) { const relsFor = bg.d === sd ? srels : bg.d === lay ? lrels : (masterRel ? relsOf(zip, masterRel.target) : {}); const r = relsFor[bg.blip.getAttributeNS(XNS.r, 'embed')]; const img = r && await embedImg(r.target); if (img) page.drawImage(img, { x: 0, y: 0, width: SW, height: SH }); }
      /* master + layout pictures (logos, decorations) that aren't placeholders */
      const drawTree = async (tree, rels, tf, isLayer) => {
        for (const n of tree.children) {
          const ln = n.localName;
          if (ln === 'grpSp') {
            const gx = desc(kid(n, 'grpSpPr'), 'xfrm')[0]; let t2 = tf;
            if (gx) { const off = kid(gx, 'off'), ext = kid(gx, 'ext'), co = kid(gx, 'chOff'), ce = kid(gx, 'chExt'); if (off && ext && co && ce) { const sx = (+ext.getAttribute('cx') || 1) / (+ce.getAttribute('cx') || 1), sy = (+ext.getAttribute('cy') || 1) / (+ce.getAttribute('cy') || 1); const ox = +off.getAttribute('x'), oy = +off.getAttribute('y'), cx = +co.getAttribute('x'), cy = +co.getAttribute('y'); t2 = r => tf({ x: ox + (r.x - cx) * sx, y: oy + (r.y - cy) * sy, w: r.w * sx, h: r.h * sy }); } }
            await drawTree(n, rels, t2, isLayer); continue;
          }
          if (!['sp', 'pic', 'cxnSp', 'graphicFrame'].includes(ln)) continue;
          const ph = phOf(n); if (isLayer && ph) continue;
          let xf = xfrmOf(ln === 'graphicFrame' ? n : (kid(n, 'spPr') || n)) || (ln === 'graphicFrame' ? xfrmOf(n) : null);
          if (!xf && ph) { const lsp = findPh(lay, ph) || findPh(mas, ph); xf = lsp ? xfrmOf(kid(lsp, 'spPr') || lsp) : null; if (!xf && lsp) { const msp = findPh(mas, ph); xf = msp ? xfrmOf(kid(msp, 'spPr') || msp) : null; } }
          if (!xf) continue;
          const r = tf(xf); const X = r.x / EMU, Y = r.y / EMU, Wd = r.w / EMU, Ht = r.h / EMU; const pdfY = SH - Y - Ht;
          const spPr = kid(n, 'spPr');
          if (ln === 'pic') {
            const blip = desc(n, 'blip')[0]; const rel = blip && rels[blip.getAttributeNS(XNS.r, 'embed')];
            const img = rel && await embedImg(rel.target); if (img) page.drawImage(img, { x: X, y: pdfY, width: Wd, height: Ht });
            continue;
          }
          if (ln === 'graphicFrame') {
            const tbl = desc(n, 'tbl')[0]; if (!tbl) { if (desc(n, 'chart').length) warnings.add('Charts are drawn as empty boxes (chart data is not rendered).'); continue; }
            const cols = desc(tbl, 'gridCol').map(g => +g.getAttribute('w') / EMU); const rowsEl = kids(tbl, 'tr'); let yy = Y;
            for (const tr of rowsEl) {
              const rh = +tr.getAttribute('h') / EMU; let xx = X;
              const cells = kids(tr, 'tc');
              for (let ci = 0; ci < cells.length; ci++) {
                const cw = cols[ci] || Wd / cells.length; const tcPr = kid(cells[ci], 'tcPr'); const fill = tcPr && colorOf(kid(tcPr, 'solidFill'));
                page.drawRectangle({ x: xx, y: SH - yy - rh, width: cw, height: rh, borderColor: L.rgb(.6, .6, .6), borderWidth: .5, color: fill ? L.rgb(...fill.rgb) : undefined });
                await drawText(kid(cells[ci], 'txBody'), { x: xx, y: yy, w: cw, h: rh }, null, 14);
                xx += cw;
              }
              yy += rh;
            }
            continue;
          }
          /* shape fill / outline */
          const geom = spPr && desc(spPr, 'prstGeom')[0]; const prst = geom ? geom.getAttribute('prst') : 'rect';
          const fill = spPr && kid(spPr, 'solidFill') ? colorOf(kid(spPr, 'solidFill')) : (spPr && kid(spPr, 'noFill') ? null : (desc(n, 'fillRef')[0] && !kid(spPr || n, 'noFill') && ln === 'sp' && !ph && !desc(n, 'txBody').length ? colorOf(desc(n, 'fillRef')[0]) : null));
          const lnEl = spPr && kid(spPr, 'ln'); const stroke = lnEl && !kid(lnEl, 'noFill') ? colorOf(kid(lnEl, 'solidFill')) : null; const sw = lnEl && lnEl.getAttribute('w') ? +lnEl.getAttribute('w') / EMU : 1;
          if (ln === 'cxnSp' || prst === 'line' || prst === 'straightConnector1') { if (stroke || ln === 'cxnSp') { const xf2 = desc(spPr, 'xfrm')[0]; const fh = xf2 && xf2.getAttribute('flipH') === '1', fv = xf2 && xf2.getAttribute('flipV') === '1'; page.drawLine({ start: { x: fh ? X + Wd : X, y: fv ? pdfY : pdfY + Ht }, end: { x: fh ? X : X + Wd, y: fv ? pdfY + Ht : pdfY }, thickness: sw, color: stroke ? L.rgb(...stroke.rgb) : L.rgb(0, 0, 0) }); } continue; }
          if (fill || stroke) {
            const o = { color: fill ? L.rgb(...fill.rgb) : undefined, opacity: fill ? fill.alpha : undefined, borderColor: stroke ? L.rgb(...stroke.rgb) : undefined, borderWidth: stroke ? sw : 0 };
            if (prst === 'ellipse') page.drawEllipse({ x: X + Wd / 2, y: pdfY + Ht / 2, xScale: Wd / 2, yScale: Ht / 2, ...o }); else page.drawRectangle({ x: X, y: pdfY, width: Wd, height: Ht, ...o });
          }
          if (prst !== 'rect' && prst !== 'ellipse' && prst !== 'roundRect' && (fill || stroke)) warnings.add('Some special shapes (arrows, stars…) are drawn as simple boxes.');
          const xr = desc(spPr, 'xfrm')[0]; if (xr && xr.getAttribute('rot') && +xr.getAttribute('rot') % 21600000) warnings.add('Rotated shapes are shown unrotated.');
          await drawText(kid(n, 'txBody'), { x: X, y: Y, w: Wd, h: Ht }, ph, null, n);
        }
      };
      const drawText = async (tb, box, ph, forceSize, sp) => {
        if (!tb) return;
        const bp = kid(tb, 'bodyPr'); const ins = k => bp && bp.getAttribute(k) != null ? +bp.getAttribute(k) / EMU : (k === 'lIns' || k === 'rIns' ? 7.2 : 3.6);
        const anchor = (bp && bp.getAttribute('anchor')) || (ph && (ph.type === 'ctrTitle' || ph.type === 'title') ? (ph.type === 'ctrTitle' ? 'b' : 'ctr') : 't');
        const fit = bp && kid(bp, 'normAutofit'); let scale = fit && fit.getAttribute('fontScale') ? +fit.getAttribute('fontScale') / 1e5 : 1;
        const x0 = box.x + ins('lIns'), w = Math.max(10, box.w - ins('lIns') - ins('rIns'));
        const paras = [];
        let autoN = 0;
        for (const p of kids(tb, 'p')) {
          const pPr = kid(p, 'pPr'); const lvl = +(pPr && pPr.getAttribute('lvl') || 0); const algn = pPr && pPr.getAttribute('algn');
          const runs = [];
          for (const r of p.children) {
            if (r.localName === 'br') { runs.push({ text: '\n' }); continue; }
            if (r.localName !== 'r' && r.localName !== 'fld') continue;
            const rp = kid(r, 'rPr'); const t = kid(r, 't'); if (!t) continue;
            const szv = rp && rp.getAttribute('sz'); const col = rp ? colorOf(kid(rp, 'solidFill')) : null;
            runs.push({ text: t.textContent, b: rp && rp.getAttribute('b') === '1', i: rp && rp.getAttribute('i') === '1', u: rp && rp.getAttribute('u') && rp.getAttribute('u') !== 'none', s: rp && /sngStrike|dblStrike/.test(rp.getAttribute('strike') || ''), size: (forceSize || (szv ? +szv / 100 : defSize(ph && ph.type, lvl))) * scale, color: col ? col.rgb : defColor });
          }
          const sizeHere = runs.find(r => r.size) ? runs.find(r => r.size).size : defSize(ph && ph.type, lvl) * scale;
          let bullet = null;
          const isBody = ph && ['body', 'obj'].includes(ph.type) || (!ph && false);
          if (pPr && kid(pPr, 'buChar')) bullet = kid(pPr, 'buChar').getAttribute('char') || '•';
          else if (pPr && kid(pPr, 'buAutoNum')) bullet = (++autoN) + '.';
          else if (isBody && !(pPr && kid(pPr, 'buNone')) && runs.some(r => r.text.trim())) bullet = '•';
          if (bullet && !/^[\x20-\x7e•–—]$/.test(bullet) && !/^\d+\.$/.test(bullet)) bullet = '•';
          paras.push({ runs: runs.length ? runs : [{ text: ' ', size: sizeHere }], align: algn === 'ctr' ? 'center' : algn === 'r' ? 'right' : 'left', lvl, bullet, size: sizeHere });
        }
        const laid = [];
        for (const p of paras) { const ind = p.lvl * 22 + (p.bullet ? 18 : 0); const lines = await fl.lines(p.runs, Math.max(10, w - ind), p.size); laid.push({ p, lines, ind }); }
        let total = laid.reduce((s, l) => s + l.lines.reduce((a, ln) => a + ln.size * 1.15, 0) + l.p.size * 0.25, 0);
        const avail = box.h - ins('tIns') - ins('bIns');
        let y = anchor === 'ctr' ? box.y + ins('tIns') + Math.max(0, (avail - total) / 2) : anchor === 'b' ? box.y + box.h - ins('bIns') - total : box.y + ins('tIns');
        for (const { p, lines, ind } of laid) {
          let first = true;
          for (const ln of lines) {
            const lh = ln.size * 1.15; const base = SH - (y + ln.size * 0.92);
            let cx = x0 + ind + (p.align === 'center' ? (w - ind - ln.w) / 2 : p.align === 'right' ? (w - ind - ln.w) : 0);
            if (first && p.bullet) { const f0 = await fl.font({}); page.drawText(P.ansi(p.bullet), { x: x0 + ind - 16, y: base, size: ln.size, font: f0, color: L.rgb(...((ln.items[0] && ln.items[0].color) || [0, 0, 0])) }); }
            for (const it of ln.items) { if (it.text.trim()) page.drawText(it.text, { x: cx, y: base, size: it.size, font: it.font, color: L.rgb(...(it.color || [0, 0, 0])) }); if (it.u) page.drawLine({ start: { x: cx, y: base - it.size * .12 }, end: { x: cx + it.w, y: base - it.size * .12 }, thickness: it.size / 18, color: L.rgb(...(it.color || [0, 0, 0])) }); cx += it.w; }
            y += lh; first = false;
          }
          y += p.size * 0.25;
        }
      };
      const idt = r => r;
      if (mas) { const t = desc(mas, 'spTree')[0]; if (t) await drawTree(t, relsOf(zip, masterRel.target), idt, true); }
      if (lay) { const t = desc(lay, 'spTree')[0]; if (t) await drawTree(t, lrels, idt, true); }
      const tree = desc(sd, 'spTree')[0]; if (tree) await drawTree(tree, srels, idt, false);
    }
    if (!slides.length) throw new Error('No slides were found in this file.');
    const core = dec('docProps/core.xml'); const title = core && desc(core, 'title')[0] ? desc(core, 'title')[0].textContent : ''; if (title) doc.setTitle(title);
    return { bytes: await doc.save(), count: slides.length, warnings: [...warnings] };
  };

  reg('pptx-to-pdf', root => {
    const result = P.resultBox(); const prev = P.previewer('First slide'); const notes = el('div');
    const card = h.grid(h.card(el('div', { class: 'mm-toolbody' }, notes, h.note('Each slide becomes one page at the slide’s own size. Text boxes, pictures, simple shapes, tables and backgrounds are placed where they sit on the slide. Animations, charts, SmartArt and fancy effects are left out, and fonts are swapped for standard ones.'))), h.card(prev));
    card.hidden = true;
    root.append(h.drop({ accept: '.pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation', label: 'Drop a PowerPoint file (.pptx)', onFiles: ([f]) => h.busy(null, async () => {
      if (/\.ppt$/i.test(f.name)) throw new Error('Old .ppt files are not supported. Save it as .pptx first.');
      notes.innerHTML = ''; notes.append(el('div', { class: 'mm-loading' }, '🪄 Converting slides…')); card.hidden = false;
      const r = await P.pptxToPdf(await h.readBytes(f), { onProgress: (i, n) => { notes.firstChild.textContent = `🪄 Slide ${i} of ${n}…`; } });
      notes.innerHTML = ''; notes.append(h.note(`✅ ${r.count} slide${r.count === 1 ? '' : 's'} converted`, 'ok')); r.warnings.forEach(w => notes.append(h.note(w, 'warn')));
      await prev.show(r.bytes); result.show(r.bytes, h.baseName(f.name) + '.pdf');
    }) }), card, result);
  });
})();
