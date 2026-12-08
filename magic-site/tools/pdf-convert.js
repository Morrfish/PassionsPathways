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
  const fontKey = (fam, r) => FAM[r.mono ? 'mono' : (FAM[r.fam] ? r.fam : fam)][(r.b ? 1 : 0) + (r.i ? 2 : 0)];
  const parseColor = c => {
    if (!c) return null; c = String(c).trim().toLowerCase();
    const named = { red: '#d00000', blue: '#1d4ed8', green: '#15803d', gray: '#666666', grey: '#666666', black: '#000000', white: '#ffffff', orange: '#ea580c', purple: '#7e22ce', navy: '#1e3a8a', maroon: '#7f1d1d', teal: '#0f766e' };
    if (named[c]) c = named[c];
    let m = /^#?([0-9a-f]{6})$/.exec(c); if (m) { const n = parseInt(m[1], 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; }
    m = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(c); if (m) return [parseInt(m[1] + m[1], 16) / 255, parseInt(m[2] + m[2], 16) / 255, parseInt(m[3] + m[3], 16) / 255];
    m = /^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/.exec(c); if (m) return [m[1] / 255, m[2] / 255, m[3] / 255];
    return null;
  };

  const CJK_SPLIT = /(\s+|[⺀-⿿　-〿぀-ヿ㄀-ㄯ㆐-鿿가-힯豈-﫿︰-﹏＀-￯])/u;
  const NOOP_PAGE = new Proxy({}, { get: (t, k) => k === 'node' ? { Annots: () => null, set() { } } : () => { } });
  /* every string in a block tree (to decide which fonts a document needs) */
  const textOf = (x, acc = []) => {
    if (!x || typeof x !== 'object' || ArrayBuffer.isView(x)) return acc;
    if (Array.isArray(x)) { for (const y of x) textOf(y, acc); return acc; }
    for (const k in x) { const v = x[k]; if (k === 'text' && typeof v === 'string') acc.push(v); else if (v && typeof v === 'object') textOf(v, acc); }
    return acc;
  };
  P.blocksText = blocks => textOf(blocks).join('\n');

  class Flow {
    constructor(L, doc, o) {
      this.L = L; this.doc = doc; this.o = Object.assign({ size: [612, 792], margin: 54, fam: 'sans', base: 11, lh: 1.4, color: [0.1, 0.1, 0.12], pageNumbers: false, title: '' }, o);
      this.fonts = {}; this.pages = []; this.page = null; this.y = 0; this.kit = null; this.vars = {};
      this.geom(this.o.size, this.o.margin);
    }
    /* page size and margins (margin: number or {t,r,b,l}) */
    geom(size, margin) {
      [this.W, this.H] = size; const m = typeof margin === 'number' ? { t: margin, r: margin, b: margin, l: margin } : margin;
      this.mt = m.t; this.mr = m.r; this.mb = m.b; this.ml = m.l; this.m = this.ml; this.cw = this.W - this.ml - this.mr;
    }
    async font(r) { const k = fontKey(this.o.fam, r); return this.fonts[k] || (this.fonts[k] = await this.doc.embedFont(this.L.StandardFonts[k])); }
    /** make sure the Noto kit covers this text */
    async ensureKit(text) { if (P.needsUni(text)) { await P.part('uni'); this.kit = await P.kitFor(this.doc, text); } }
    width(it, t) { return it.uni ? P.kitWidth(this.kit, t, it.size, it.b) : it.font.widthOfTextAtSize(t, it.size); }
    /** draw one laid-out item at baseline (x, y) */
    drawItem(page, it, x, y, color) {
      if (it.bg) page.drawRectangle({ x, y: y - it.size * 0.25, width: it.w, height: it.size * 1.15, color: this.L.rgb(...it.bg) });
      if (!it.text.trim()) return;
      const yy = y + (it.rise || 0);
      if (it.uni) P.kitDraw(this.kit, page, it.text, { x, y: yy, size: it.size, bold: it.b, color });
      else page.drawText(it.text, { x, y: yy, size: it.size, font: it.font, color });
    }
    newPage() {
      if (this.fixed) return;
      this.page = this.dry ? NOOP_PAGE : this.doc.addPage([this.W, this.H]);
      if (!this.dry) this.pages.push({ page: this.page, sec: this.sec, W: this.W, H: this.H, ml: this.ml, mr: this.mr, mt: this.mt, mb: this.mb });
      this.y = this.H - this.mt; this.paraTop = this.y;
      if (this.onPage) this.onPage(this.page);
    }
    need(hh) { if (!this.page || (this.y - hh < this.mb && !this.fixed && this.y < this.H - this.mt - 0.5)) this.newPage(); else if (!this.page) this.newPage(); }
    rgb(c) { return this.L.rgb(...(c || this.o.color)); }
    /* break runs into lines that fit width */
    async lines(runs, width, size, { firstIndent = 0 } = {}) {
      const all = runs.map(r => r.field ? '' : String(r.text ?? '')).join('');
      await this.ensureKit(all);
      const rtl = P.dirOf && P.needsUni(all) ? P.dirOf(all) === 'R' : false;
      const out = []; let line = { items: [], w: 0, size: 0, rtl, indent: firstIndent }; let lineW = width - firstIndent;
      const same = (a, b) => a.font === b.font && a.size === b.size && String(a.color) === String(b.color) && a.link === b.link && !!a.u === !!b.u && !!a.s === !!b.s && !!a.uni === !!b.uni && String(a.bg) === String(b.bg) && (a.rise || 0) === (b.rise || 0) && !!a.b === !!b.b;
      const push = () => {
        while (line.items.length && /^\s+$/.test(line.items[line.items.length - 1].text)) { line.w -= line.items.pop().w; }
        const mixed = line.items.some(it => it.uni && P.hasRtl(it.text));
        if (!mixed) { const merged = []; for (const it of line.items) { const last = merged[merged.length - 1]; if (last && same(last, it)) { last.text += it.text; last.w += it.w; } else merged.push({ ...it }); } line.items = merged; }
        else line.bidi = true;
        out.push(line); line = { items: [], w: 0, size: 0, rtl, indent: 0 }; lineW = width;
      };
      for (const r of runs) {
        const rs0 = (r.size || size); const rs = r.va ? rs0 * 0.65 : rs0; const font = await this.font(r);
        const rise = r.va === 'sup' ? rs0 * 0.35 : r.va === 'sub' ? -rs0 * 0.12 : 0;
        let txt = r.field ? String(this.vars[r.field] ?? r.text ?? '') : String(r.text ?? '');
        if (r.caps) txt = txt.toUpperCase();
        const parts = txt.replace(/\t/g, r.pre ? '    ' : '    ').split('\n');
        for (let pi = 0; pi < parts.length; pi++) {
          if (pi > 0) { if (!line.size) line.size = rs; push(); }
          const toks = parts[pi].split(CJK_SPLIT).filter(t => t !== '' && t != null);
          for (let t of toks) {
            const space = /^\s+$/.test(t);
            if (space && !line.items.length && !r.pre) continue;
            if (space && !r.pre) t = ' ';
            const uni = !!(this.kit && P.needsUni(t));
            if (!uni) t = P.ansi(t); else t = t.normalize('NFC');
            if (!t) continue;
            const it0 = { ...r, text: t, font, size: rs, uni, rise };
            let w = this.width(it0, t);
            if (!space && line.w + w > lineW && line.items.length) push();
            if (!space && w > lineW) {
              let chunk = '', cw = 0;
              for (const ch of t) { const chw = this.width(it0, ch); if (line.w + cw + chw > lineW && chunk) { const ww = this.width(it0, chunk); line.items.push({ ...it0, text: chunk, w: ww }); line.w += ww; line.size = Math.max(line.size, rs); push(); chunk = ch; cw = chw; } else { chunk += ch; cw += chw; } }
              t = chunk; w = this.width(it0, t);
            }
            if (space && line.w + w > lineW) { push(); continue; }
            line.items.push({ ...it0, text: t, w }); line.w += w; line.size = Math.max(line.size, rs0);
          }
        }
      }
      if (line.items.length || !out.length) { if (!line.size) line.size = size; push(); }
      return out;
    }
    /** draw one line at baseline `base`, starting at x within `width` */
    drawLine(page, ln, x, width, base, { align = 'left', color, last = true } = {}) {
      if (ln.rtl && (align === 'left' || !align)) align = 'right';
      const avail = width - (ln.indent || 0);
      let extra = 0; const items = ln.bidi ? P.visualOrder(ln.items, ln.rtl) : ln.items;
      if (align === 'justify' && !last) { const n = items.filter(it => it.text === ' ').length; if (n) extra = Math.max(0, (avail - ln.w) / n); }
      let cx = x + (ln.rtl ? 0 : (ln.indent || 0)) + (align === 'center' ? (avail - ln.w) / 2 : align === 'right' ? avail - ln.w : 0);
      for (const it of items) {
        const col = this.rgb(it.color || color);
        this.drawItem(page, it, cx, base, col);
        const ww = it.w + (it.text === ' ' ? extra : 0);
        if (it.u || it.link) page.drawLine({ start: { x: cx, y: base - it.size * 0.12 }, end: { x: cx + ww, y: base - it.size * 0.12 }, thickness: Math.max(0.5, it.size / 18), color: col });
        if (it.s) page.drawLine({ start: { x: cx, y: base + it.size * 0.3 }, end: { x: cx + ww, y: base + it.size * 0.3 }, thickness: Math.max(0.5, it.size / 18), color: col });
        if (it.link && /^(https?:|mailto:)/i.test(it.link)) this.link(cx, base - it.size * 0.2, ww, it.size * 1.05, it.link);
        cx += ww;
      }
    }
    lineHeight(ln, lh) { return typeof lh === 'object' && lh ? (lh.exact ? lh.exact : Math.max(lh.atLeast || 0, ln.size * (lh.mult || this.o.lh))) : ln.size * (lh || this.o.lh); }
    async drawLines(lines, x, width, { align = 'left', lh, bgFn, color, firstFn } = {}) {
      for (let i = 0; i < lines.length; i++) {
        const ln = lines[i];
        const lineH = this.lineHeight(ln, lh);
        this.need(lineH);
        if (bgFn) bgFn(this.page, this.y, lineH);
        const base = this.y - (typeof lh === 'object' && lh && lh.exact ? Math.min(lineH * 0.8, ln.size * 0.92) : ln.size * 0.92);
        if (i === 0 && firstFn) firstFn(this.page, base, ln);
        this.drawLine(this.page, ln, x, width, base, { align, color, last: i === lines.length - 1 });
        this.y -= lineH;
      }
    }
    link(x, y, w, hh, uri) {
      if (this.dry) return;
      const L = this.L, ctx = this.doc.context;
      const a = ctx.register(ctx.obj({ Type: 'Annot', Subtype: 'Link', Rect: [x, y, x + w, y + hh], Border: [0, 0, 0], A: { Type: 'Action', S: 'URI', URI: L.PDFString.of(uri) } }));
      const arr = this.page.node.Annots(); if (arr) arr.push(a); else this.page.node.set(L.PDFName.of('Annots'), ctx.obj([a]));
    }
    async embedImg(b) {
      this.imgCache = this.imgCache || new Map();
      if (this.imgCache.has(b.bytes)) return this.imgCache.get(b.bytes);
      let img = null; try { img = b.type === 'png' ? await this.doc.embedPng(b.bytes) : await this.doc.embedJpg(b.bytes); } catch { }
      this.imgCache.set(b.bytes, img); return img;
    }
    /* a positioned item (floating picture, text box, chart placeholder) on the current page */
    async float(b) {
      if (!this.page) this.newPage();
      const L = this.L, pg = this.page;
      const W = b.w, Hh = b.h;
      const refX = b.relX === 'page' ? 0 : b.relX === 'margin' || b.relX === 'column' ? this.ml : this.ml;
      const refW = b.relX === 'page' ? this.W : this.cw;
      let x = b.alignX === 'center' ? refX + (refW - W) / 2 : b.alignX === 'right' ? refX + refW - W : b.alignX === 'left' ? refX : refX + (b.x || 0);
      let top;
      if (b.relY === 'page') top = this.H - (b.alignY === 'bottom' ? this.H - Hh : b.alignY === 'center' ? (this.H - Hh) / 2 : (b.y || 0));
      else if (b.relY === 'margin') top = (this.H - this.mt) - (b.alignY === 'bottom' ? (this.H - this.mt - this.mb - Hh) : b.alignY === 'center' ? (this.H - this.mt - this.mb - Hh) / 2 : (b.y || 0));
      else if (b.pre) { if (!this.fixed && this.y - (b.y || 0) - Hh < this.mb && this.y < this.H - this.mt - 1) this.newPage(); top = this.y - (b.y || 0); }
      else top = (this.paraTop ?? this.y) - (b.y || 0);
      x = Math.max(-W / 2, Math.min(this.W - W / 2, x));
      const y = top - Hh;
      if (b.rot) { const cx = x + W / 2, cy = y + Hh / 2, a = -b.rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); pg.pushOperators(L.pushGraphicsState(), L.concatTransformationMatrix(c, s, -s, c, cx - c * cx + s * cy, cy - s * cx - c * cy)); }
      if (b.kind === 'img') { const img = await this.embedImg(b); if (img) pg.drawImage(img, { x, y, width: W, height: Hh }); }
      else if (b.kind === 'box' || b.kind === 'placeholder') {
        if (b.fill || b.stroke || b.kind === 'placeholder') pg.drawRectangle({ x, y, width: W, height: Hh, color: b.fill ? L.rgb(...b.fill) : b.kind === 'placeholder' ? L.rgb(0.95, 0.94, 0.97) : undefined, borderColor: b.stroke ? L.rgb(...b.stroke) : b.kind === 'placeholder' ? L.rgb(0.6, 0.58, 0.68) : undefined, borderWidth: b.stroke || b.kind === 'placeholder' ? (b.sw || 0.75) : 0, borderDashArray: b.kind === 'placeholder' ? [4, 3] : undefined });
        if (b.blocks && b.blocks.length) await this.renderFixed(pg, b.blocks, x + (b.pad ?? 7.2), y + Hh - (b.padT ?? 3.6), Math.max(10, W - 2 * (b.pad ?? 7.2)));
      }
      if (b.rot) pg.pushOperators(L.popGraphicsState());
      if (b.wrap === 'topBottom' && b.relY !== 'page' && b.relY !== 'margin') this.y = Math.min(this.y, y - 4);
      else if (b.wrap === 'square' && !this.fixed) (this.zones = this.zones || []).push({ page: pg, top: top, bottom: y - 4, left: x - 6, right: x + W + 6 });
    }
    /** lay out blocks into a fixed area of one page (headers, footers, text boxes); returns the height used */
    async renderFixed(page, blocks, x, yTop, width, { dry = false } = {}) {
      const save = { page: this.page, y: this.y, ml: this.ml, mr: this.mr, cw: this.cw, m: this.m, fixed: this.fixed, dry: this.dry, paraTop: this.paraTop };
      this.page = dry ? NOOP_PAGE : page; this.y = yTop; this.ml = this.m = x; this.cw = width; this.mr = this.W - x - width; this.fixed = true; this.dry = dry;
      try { for (const b of blocks) await this.block(b); return yTop - this.y; }
      finally { Object.assign(this, save); }
    }
    /* text-wrap zone (a square-wrapped floating picture) next to the current position */
    zoneHere() {
      if (!this.zones || !this.zones.length || this.fixed) return null;
      this.zones = this.zones.filter(z => z.page === this.page && z.bottom < this.y);
      const z = this.zones.find(z2 => z2.top >= this.y - 2 || z2.bottom < this.y); if (!z) return null;
      const right = z.left > this.ml + this.cw / 2;
      const cut = right ? this.W - this.mr - z.left : z.right - this.ml;
      if (this.cw - cut < this.cw / 3) { this.y = z.bottom; this.zones = this.zones.filter(q => q !== z); return null; }
      return { side: right ? 'right' : 'left', cut };
    }
    clearZones() { if (this.zones && this.zones.length) { const lows = this.zones.filter(z => z.page === this.page).map(z => z.bottom); if (lows.length) this.y = Math.min(this.y, ...lows); this.zones = []; } }
    paraSpacing(b, def) { return { before: b.spaceBefore ?? 0, after: b.spaceAfter ?? def }; }
    async block(b) {
      const o = this.o, base = o.base;
      if (b.t === 'pagebreak') { if (!this.fixed) this.newPage(); return; }
      if (b.t === 'section') {
        this.sec = b; const fresh = !this.page || this.y >= this.H - this.mt - 0.5;
        this.geom(b.size || [this.W, this.H], b.margin || { t: this.mt, r: this.mr, b: this.mb, l: this.ml });
        if (this.fixed || !this.page) return;
        if (fresh && !this.dry && this.pages.length && this.pages[this.pages.length - 1].page === this.page) { this.doc.removePage(this.doc.getPageCount() - 1); this.pages.pop(); this.page = null; }
        else this.newPage();
        return;
      }
      if (b.t === 'float') return this.float(b);
      if (b.t === 'tabline') {
        if (b.spaceBefore && this.page && this.y < this.H - this.mt - 1) this.y -= b.spaceBefore;
        const segs = [[]];
        for (const r of b.runs) String(r.text ?? '').split('\t').forEach((t, i) => { if (i) segs.push([]); if (t || r.field) segs[segs.length - 1].push({ ...r, text: t }); });
        const laid = []; for (const s of segs) laid.push(s.length ? (await this.lines(s, 10000, base))[0] : null);
        const real = laid.filter(Boolean); const lhh = Math.max(base * 1.2, ...real.map(l => this.lineHeight(l, b.lh)));
        this.need(lhh); this.paraTop = this.y;
        const x0 = this.ml + (b.indL || 0); const baseY = this.y - Math.max(base, ...real.map(l => l.size)) * 0.92;
        let cx = x0 + (b.firstLine > 0 ? b.firstLine : 0);
        laid.forEach((ln, i) => {
          let x = cx, al = 'left';
          if (i > 0) { const stop = (b.tabs || []).find(t => this.ml + t.pos > cx + 0.5); if (stop) { x = this.ml + stop.pos; al = stop.align; } else x = x0 + Math.ceil((cx - x0 + 1) / 36) * 36; }
          if (ln) { const w = ln.w; const sx = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x; this.drawLine(this.page, { ...ln, rtl: false, indent: 0 }, sx, w + 0.01, baseY, {}); cx = sx + w; } else cx = x;
        });
        this.y -= lhh + (b.spaceAfter ?? 0); return;
      }
      if (b.t === 'h') {
        const sz = (b.size || [0, 2.1, 1.7, 1.4, 1.2, 1.05, 1][b.level] * base);
        this.y -= this.page && this.y < this.H - this.mt - 1 ? (b.spaceBefore ?? sz * 0.7) : 0; this.need(sz * 2.4);
        this.paraTop = this.y;
        const lines = await this.lines(b.runs.map(r => ({ ...r, b: r.b ?? true })), this.cw - (b.indL || 0) - (b.indR || 0), sz);
        await this.drawLines(lines, this.ml + (b.indL || 0), this.cw - (b.indL || 0) - (b.indR || 0), { align: b.align, lh: b.lh || 1.25, color: o.headColor });
        if (b.level <= 2 && o.rules !== false && !b.noRule) { this.page.drawLine({ start: { x: this.ml, y: this.y + sz * 0.1 }, end: { x: this.W - this.mr, y: this.y + sz * 0.1 }, thickness: b.level === 1 ? 1.2 : 0.6, color: this.L.rgb(0.8, 0.78, 0.86) }); this.y -= 4; }
        this.y -= b.spaceAfter ?? sz * 0.25; return;
      }
      if (b.t === 'p' || b.t === 'quote' || b.t === 'li' && b.marker) {
        if (b.spaceBefore && this.page && this.y < this.H - this.mt - 1) this.y -= b.spaceBefore;
        if (!this.page) this.newPage();
        let indent = (b.indL || b.indent || 0) + (b.t === 'quote' ? 16 : 0), indR = b.indR || 0;
        const z = this.zoneHere(); if (z) { if (z.side === 'right') indR = Math.max(indR, z.cut); else indent = Math.max(indent, z.cut); }
        const first = b.firstLine || 0; // negative = hanging
        const runs = b.runs.map(r => b.t === 'quote' ? { ...r, i: true, color: r.color || [0.35, 0.33, 0.4] } : r);
        const w = this.cw - indent - indR;
        const lines = await this.lines(runs, w, base, { firstIndent: b.marker ? Math.max(first, 0) : first > 0 ? first : 0 });
        if (first < 0 && !b.marker) { lines.forEach((ln, i) => { if (i === 0) { ln.indent = first; } }); }
        const lh = b.lh || null;
        const firstLineH = lines[0] ? this.lineHeight(lines[0], lh) : base;
        this.need(Math.min(firstLineH * Math.min(2, lines.length), this.H - this.mt - this.mb));
        this.paraTop = this.y;
        const startY = this.y, startPage = this.page;
        let firstFn = null;
        if (b.marker) {
          const mk = b.marker;
          const mr = { ...(b.runs[0] || {}), ...mk.style, text: mk.text, link: null, u: false, s: false, field: null, va: null, bg: null };
          const ml = (await this.lines([mr], 400, base))[0];
          firstFn = (pg, baseY, ln0) => { const mx = ln0.rtl ? this.ml + indent + w + 4 : this.ml + indent + first; this.drawLine(pg, { ...ml, rtl: false, indent: 0 }, mx, ml.w + 1, baseY, {}); };
        }
        const shade = b.shade ? (pg, y, lh2) => pg.drawRectangle({ x: this.ml + indent - 2, y: y - lh2, width: w + 4, height: lh2, color: this.L.rgb(...b.shade) }) : null;
        const bgq = b.t === 'quote' ? (pg, y, lh2) => pg.drawRectangle({ x: this.ml + 3, y: y - lh2, width: 3, height: lh2, color: this.L.rgb(0.75, 0.65, 0.95) }) : null;
        await this.drawLines(lines, this.ml + indent, w, { align: b.align, lh, bgFn: shade || bgq, firstFn });
        if (b.borderBottom && !this.dry) this.page.drawLine({ start: { x: this.ml + indent, y: this.y - 1 }, end: { x: this.ml + indent + w, y: this.y - 1 }, thickness: b.borderBottom.w || 0.75, color: this.L.rgb(...(b.borderBottom.c || [0, 0, 0])) });
        if (b.borderTop && !this.dry && startPage === this.page) this.page.drawLine({ start: { x: this.ml + indent, y: startY + 1 }, end: { x: this.ml + indent + w, y: startY + 1 }, thickness: b.borderTop.w || 0.75, color: this.L.rgb(...(b.borderTop.c || [0, 0, 0])) });
        this.y -= b.spaceAfter != null ? b.spaceAfter : b.tight ? 0 : base * (o.paraGap ?? 0.55); return;
      }
      if (b.t === 'li') {
        const ind = 18 * (b.depth || 0) + 18; const lines = await this.lines(b.runs, this.cw - ind, base);
        const lineH = (lines[0] ? lines[0].size : base) * o.lh; this.need(lineH); this.paraTop = this.y;
        const f = await this.font({}); const mark = b.task != null ? (b.task ? '[x]' : '[  ]') : b.ordered ? `${b.n}.` : (['•', '–', '·'][(b.depth || 0) % 3]);
        const rtl = lines[0] && lines[0].rtl;
        this.page.drawText(mark, { x: rtl ? this.W - this.mr - ind + 6 : this.ml + ind - 6 - f.widthOfTextAtSize(mark, base), y: this.y - base * 0.92, size: base, font: f, color: this.rgb() });
        if (rtl) { await this.drawLines(lines, this.ml, this.cw - ind); }
        else await this.drawLines(lines, this.ml + ind, this.cw - ind);
        this.y -= base * 0.18; return;
      }
      if (b.t === 'code') {
        const sz = base * 0.86; const lines = await this.lines([{ text: b.text.replace(/\t/g, '    '), mono: true, pre: true }], this.cw - 16, sz);
        this.y -= 2;
        await this.drawLines(lines, this.ml + 8, this.cw - 16, { lh: 1.35, bgFn: (pg, y, lh) => pg.drawRectangle({ x: this.ml, y: y - lh, width: this.cw, height: lh, color: this.L.rgb(0.95, 0.94, 0.97) }) });
        this.y -= base * 0.7; return;
      }
      if (b.t === 'hr') { this.need(14); this.y -= 6; this.page.drawLine({ start: { x: this.ml, y: this.y }, end: { x: this.W - this.mr, y: this.y }, thickness: 0.8, color: this.L.rgb(0.75, 0.75, 0.8) }); this.y -= 10; return; }
      if (b.t === 'img') {
        this.clearZones(); const img = await this.embedImg(b); if (!img) return this.block({ t: 'p', runs: [{ text: '[image could not be included]', i: true }] });
        let w = Math.min(this.cw, b.wPt || (b.w || img.width) * 0.75), hh = b.hPt && b.wPt ? b.hPt * w / b.wPt : w * img.height / img.width;
        const maxH = this.H - this.mt - this.mb; if (hh > maxH) { hh = maxH; w = hh * img.width / img.height; }
        this.need(hh + 6);
        const x = b.align === 'center' ? this.ml + (this.cw - w) / 2 : b.align === 'right' ? this.W - this.mr - w : this.ml + (b.indL || 0);
        this.page.drawImage(img, { x, y: this.y - hh, width: w, height: hh }); this.y -= hh + (b.spaceAfter ?? base * 0.6); return;
      }
      if (b.t === 'table') { this.clearZones(); return this.table(b); }
    }
    async cellContent(cell, width, sz) {
      if (cell.paras) {
        const out = [];
        for (const p of cell.paras) {
          const lines = await this.lines(p.runs.map(x => cell.header ? { ...x, b: true } : x), Math.max(4, width - (p.indL || 0)), p.size || sz);
          out.push({ lines, p });
        }
        return out;
      }
      return [{ lines: await this.lines(cell.runs.map(x => cell.header ? { ...x, b: true } : x), width, sz), p: {} }];
    }
    async table(b) {
      const L = this.L, base = this.o.base;
      const rows = b.rows.filter(r => r.length); if (!rows.length) return;
      const nc = b.cols ? b.cols.length : Math.max(...rows.map(r => r.reduce((a, c) => a + (c.span || 1), 0))); const sz = b.size || base * 0.92, pad = b.pad ?? 4, padV = b.padV ?? pad;
      let cws;
      if (b.cols) { const tot = b.cols.reduce((a, c) => a + c, 0); const sc = tot > this.cw ? this.cw / tot : 1; cws = b.cols.map(c => c * sc); }
      else {
        const est = new Array(nc).fill(1);
        for (const r of rows) for (let c = 0; c < r.length; c++) { const t = (r[c].runs || (r[c].paras || []).flatMap(p => p.runs)).map(x => x.text).join(''); est[c] = Math.max(est[c], Math.min(60, t.length)); }
        const tot = est.reduce((a, b2) => a + b2, 0); cws = est.map(e => Math.max(36, this.cw * e / tot)); const sc = this.cw / cws.reduce((a, b2) => a + b2, 0); for (let c = 0; c < nc; c++) cws[c] *= sc;
      }
      const tw = cws.reduce((a, c) => a + c, 0);
      const x0 = b.align === 'center' ? this.ml + (this.cw - tw) / 2 : b.align === 'right' ? this.W - this.mr - tw : this.ml + (b.indL || 0);
      const defB = b.borders === undefined ? { w: 0.6, c: [0.7, 0.68, 0.76] } : b.borders;
      this.y -= b.spaceBefore ?? 4; if (!this.page) this.newPage();
      for (const r of rows) {
        const cells = []; let rh = r.h || 0; let col = 0;
        for (const cell0 of r) {
          const cell = cell0 || { runs: [{ text: '' }] }; const span = cell.span || 1;
          const w = cws.slice(col, col + span).reduce((a, c) => a + c, 0) || 36;
          const content = cell.vcont ? [] : await this.cellContent(cell, w - 2 * pad, sz);
          const hh = content.reduce((s, c) => s + c.lines.reduce((a, l) => a + this.lineHeight(l, c.p.lh || 1.3), 0) + (c.p.spaceAfter || 0) + (c.p.spaceBefore || 0), 0) + 2 * padV;
          if (!cell.vcont) rh = Math.max(rh, hh); cells.push({ cell, content, x: col, w }); col += span;
        }
        this.need(Math.min(rh, this.H - this.mt - this.mb));
        const top = this.y;
        for (const { cell, content, x: ci, w } of cells) {
          const x = x0 + cws.slice(0, ci).reduce((a, c) => a + c, 0);
          const fill = cell.fill || (cell.header && b.borders === undefined ? [0.95, 0.92, 1] : null);
          if (fill) this.page.drawRectangle({ x, y: top - rh, width: w, height: rh, color: L.rgb(...fill) });
          const bd = cell.borders || {};
          const side = (k, a, z) => { const s = bd[k] !== undefined ? bd[k] : (b.bset ? b.bset[k] : defB); if (!s || !s.w) return; this.page.drawLine({ start: a, end: z, thickness: s.w, color: L.rgb(...(s.c || [0, 0, 0])) }); };
          side('top', { x, y: top }, { x: x + w, y: top }); side('bottom', { x, y: top - rh }, { x: x + w, y: top - rh });
          side('left', { x, y: top }, { x, y: top - rh }); side('right', { x: x + w, y: top }, { x: x + w, y: top - rh });
          const contentH = content.reduce((s, c) => s + c.lines.reduce((a, l) => a + this.lineHeight(l, c.p.lh || 1.3), 0) + (c.p.spaceAfter || 0) + (c.p.spaceBefore || 0), 0);
          let yy = top - padV - (cell.vAlign === 'center' ? (rh - 2 * padV - contentH) / 2 : cell.vAlign === 'bottom' ? rh - 2 * padV - contentH : 0);
          for (const { lines, p } of content) {
            yy -= p.spaceBefore || 0;
            for (let li = 0; li < lines.length; li++) { const ln = lines[li]; const lh = this.lineHeight(ln, p.lh || 1.3); this.drawLine(this.page, ln, x + pad + (p.indL || 0), w - 2 * pad - (p.indL || 0), yy - ln.size * 0.92, { align: p.align || cell.align, last: li === lines.length - 1 }); yy -= lh; }
            yy -= p.spaceAfter || 0;
          }
        }
        this.y = top - rh;
      }
      this.y -= b.spaceAfter ?? base * 0.7;
    }
    async run(blocks) {
      await this.ensureKit(P.blocksText(blocks) + (this.o.hfText || ''));
      if (!this.page && !(blocks[0] && blocks[0].t === 'section')) this.newPage();
      for (const b of blocks) await this.block(b);
      if (!this.pages.length) this.newPage();
      const n = this.pages.length;
      if (this.o.headerFooter) {
        for (let i = 0; i < n; i++) {
          const pinfo = this.pages[i]; const sec = pinfo.sec || {}; this.vars = { PAGE: String(i + 1), NUMPAGES: String(n) };
          const W = pinfo.W, Wsave = this.W, Hsave = this.H; this.W = pinfo.W; this.H = pinfo.H;
          const firstOfSec = i === 0 || this.pages[i - 1].sec !== pinfo.sec;
          const pick = kind => { const set = sec[kind] || {}; if (firstOfSec && sec.titlePg) return set.first || null; if (sec.evenOdd && (i + 1) % 2 === 0) return set.even || set.default || null; return set.default || null; };
          const hd = pick('header'), ft = pick('footer');
          const width = W - pinfo.ml - pinfo.mr;
          if (hd && hd.length) await this.renderFixed(pinfo.page, hd, pinfo.ml, pinfo.H - (sec.headerDist ?? 36), width);
          if (ft && ft.length) { const hh = await this.renderFixed(pinfo.page, ft, pinfo.ml, 1000, width, { dry: true }); await this.renderFixed(pinfo.page, ft, pinfo.ml, (sec.footerDist ?? 36) + hh, width); }
          this.W = Wsave; this.H = Hsave;
        }
      }
      if (this.o.pageNumbers) {
        const f = await this.font({});
        this.pages.forEach(({ page: pg, W }, i) => { const t = `${i + 1} / ${n}`; pg.drawText(t, { x: (W - f.widthOfTextAtSize(t, 9)) / 2, y: this.mb / 2 - 3, size: 9, font: f, color: this.L.rgb(0.45, 0.45, 0.5) }); });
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
  const nonLatinNote = () => h.note('Other alphabets found: the matching Noto fonts are built into the PDF (only the letters you use), so the file is a little bigger. Emoji still show as “?”; use “Print / Save as PDF” for those.', 'ok');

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
    const refresh = h.debounce(async () => { warn.innerHTML = ''; if (P.needsUni(ta.value + title.value)) warn.append(nonLatinNote()); if (!ta.value.trim() && !title.value.trim()) return; try { await prev.show(await build()); } catch (e) { h.toast(e.message, 'err'); } }, 400);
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
    const refresh = h.debounce(async () => { warn.innerHTML = ''; if (P.needsUni(ta.value)) warn.append(nonLatinNote()); html.innerHTML = md2html(); try { await prev.show(await build()); } catch (e) { h.toast(e.message, 'err'); } }, 450);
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
  P.ox = { XNS, xml, kids, kid, desc, att, relsOf, mimeOf, toDataUrl, parseColor, imageBlock: (src, align) => imageBlock(src, align) };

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
    let file = null, conv = null, bytes = null;
    const s = setup({ base: 11, fam: 'serif', margin: 22 }); const result = P.resultBox(); const notes = el('div');
    const exact = h.check('Use the Word file’s own layout (page size, margins, fonts, headers & footers)', true);
    const simpleBox = el('div', null, s.node); simpleBox.hidden = true;
    exact.input.addEventListener('change', () => { simpleBox.hidden = exact.input.checked; });
    const frame = el('iframe', { sandbox: 'allow-same-origin', style: 'width:100%;height:520px;border:2.5px solid var(--line);border-radius:11px;background:#fff', title: 'Preview' });
    const prev = P.previewer('Page 1 of the PDF');
    const build = async () => {
      if (exact.input.checked) { await P.part('office'); const r = await P.docxToPdf(bytes); r.warnings.forEach(w => { if (![...notes.children].some(n => n.textContent === w)) notes.append(h.note(w, 'warn')); }); return r.bytes; }
      const d = new DOMParser().parseFromString(`<body>${conv.html}</body>`, 'text/html'); const blocks = await P.htmlToBlocks(d.body);
      return P.blocksToPdf(blocks, { ...s.read(), title: conv.title || h.baseName(file.name) });
    };
    const go = h.btn('📄 Make PDF', () => h.busy(go, async () => { const out = await build(); await prev.show(out); result.show(out, h.baseName(file.name) + '.pdf'); }), 'primary');
    const print = h.btn('🖨️ Print / Save as PDF (any language)', () => P.printHTML(conv.html, { title: h.baseName(file.name), css: s.css() + 'body{font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif}' }));
    const opts = h.grid(h.card(el('div', { class: 'mm-toolbody' }, notes, exact, simpleBox, h.row(go, print),
      h.note('The PDF follows the Word file: page size and margins, headers and footers (first/odd/even pages, page numbers), fonts sizes and colours, spacing, lists, tables with borders and shading, pictures, floating pictures and text boxes. Text doesn’t flow around floating pictures (they get their own space), charts and SmartArt show as labelled boxes, and fonts are matched to sans, serif or monospace.'), prev)), h.section('What was read from the file', frame));
    opts.hidden = true;
    root.append(h.drop({ accept: '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document', label: 'Drop a Word document (.docx)', onFiles: ([f]) => h.busy(null, async () => {
      if (/\.doc$/i.test(f.name)) throw new Error('Old .doc files are not supported. Open it in Word or LibreOffice and save as .docx first.');
      file = f; bytes = await h.readBytes(f); conv = await P.docxToHtml(bytes);
      frame.srcdoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:Calibri,Carlito,Arial,sans-serif;line-height:1.45;padding:14px}img{max-width:100%}table{border-collapse:collapse}td,th{border:1px solid #bbb;padding:3px 6px}.pb{display:block;border-top:2px dashed #ccc;margin:14px 0}</style></head><body>${conv.html}</body></html>`;
      notes.innerHTML = ''; notes.append(h.note(`📄 ${f.name} · ${h.fmtBytes(f.size)} read OK`, 'ok')); conv.warnings.forEach(w => notes.append(h.note(w, 'warn')));
      if (P.needsUni(conv.html.replace(/<[^>]+>|data:[^"]+/g, ''))) notes.append(nonLatinNote());
      opts.hidden = false;
      try { await prev.show(await build()); } catch (e) { console.warn(e); notes.append(h.note('Preview failed: ' + e.message, 'warn')); }
    }) }), opts, result);
  });

  /* ============================ PPTX (renderer lives in pdf-office.js) ============================ */
  reg('pptx-to-pdf', root => {
    const result = P.resultBox(); const prev = P.previewer('First slide'); const notes = el('div');
    const card = h.grid(h.card(el('div', { class: 'mm-toolbody' }, notes, h.note('Each slide becomes one page at the slide’s own size, with its background, theme colours, text boxes (fonts sizes, colours, alignment, bullets), pictures, shapes (rotated, rounded, arrows, lines), groups, tables and SmartArt drawings. Charts show as labelled boxes; animations, shadows and 3-D effects are left out; fonts are matched to sans, serif or monospace.'))), h.card(prev));
    card.hidden = true;
    root.append(h.drop({ accept: '.pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation', label: 'Drop a PowerPoint file (.pptx)', onFiles: ([f]) => h.busy(null, async () => {
      if (/\.ppt$/i.test(f.name)) throw new Error('Old .ppt files are not supported. Save it as .pptx first.');
      notes.innerHTML = ''; notes.append(el('div', { class: 'mm-loading' }, '🪄 Converting slides…')); card.hidden = false;
      await P.part('office'); const r = await P.pptxToPdf(await h.readBytes(f), { onProgress: (i, n) => { notes.firstChild.textContent = `🪄 Slide ${i} of ${n}…`; } });
      notes.innerHTML = ''; notes.append(h.note(`✅ ${r.count} slide${r.count === 1 ? '' : 's'} converted`, 'ok')); r.warnings.forEach(w => notes.append(h.note(w, 'warn')));
      await prev.show(r.bytes); result.show(r.bytes, h.baseName(f.name) + '.pdf');
    }) }), card, result);
  });
})();
