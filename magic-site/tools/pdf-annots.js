/* Mr. Morris' Magic Site: PDF tools, carry links and form fields over when pages are rebuilt
 * (Resize, N-up, Booklet). Each annotation is copied into the new file with its rectangle (and quad points,
 * ink and line coordinates) moved to where the page now sits. Form widgets keep their field, value and
 * appearance, and the fields are rebuilt in the new AcroForm. */
(function () {
  'use strict';
  const P = window.MMPDF;
  if (P.AnnotCarrier) return;
  const KEEP = new Set(['Link', 'Widget', 'Text', 'FreeText', 'Highlight', 'Underline', 'StrikeOut', 'Squiggly', 'Square', 'Circle', 'Line', 'Ink', 'Stamp', 'Polygon', 'PolyLine', 'FileAttachment', 'Caret']);

  class AnnotCarrier {
    /** out: new PDFDocument, src: source PDFDocument */
    constructor(L, out, src) {
      this.L = L; this.out = out; this.src = src;
      this.copier = L.PDFObjectCopier.for(src.context, out.context);
      this.fields = new Map(); // src field ref string -> new ref
      this.where = new Map();  // src page ref string -> { sheet, map }
      this.pending = [];       // link annotations whose destination page is placed later
      this.stats = { kept: 0, dropped: 0, fields: 0, reasons: new Set() };
      this.srcForm = src.catalog.lookupMaybe(L.PDFName.of('AcroForm'), L.PDFDict);
    }
    N(s) { return this.L.PDFName.of(s); }
    /** remember where a source page was put: map(x, y) -> sheet coordinates */
    placed(srcPage, sheet, map, scale) { this.where.set(srcPage.ref.toString(), { sheet, map, scale }); }
    /** placement matrix for P.placeFit / drawPage: translate (x,y), rotate deg, scale (xs,ys), page box origin (left,bottom) */
    static mapper({ x, y, xs, ys, deg, left, bottom }) {
      const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      return (px, py) => { const u = (px - left) * xs, v = (py - bottom) * ys; return [x + u * c - v * s, y + u * s + v * c]; };
    }
    num(o) { const L = this.L; return o instanceof L.PDFNumber ? o.asNumber() : null; }
    arr(dict, key) { return dict.lookupMaybe(this.N(key), this.L.PDFArray); }
    mapRect(rectArr, map) {
      const v = rectArr.asArray().map(n => this.num(this.src.context.lookup(n)) ?? 0);
      const pts = [map(v[0], v[1]), map(v[2], v[1]), map(v[0], v[3]), map(v[2], v[3])];
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    }
    mapPoints(a, map) {
      const v = a.asArray().map(n => this.num(this.src.context.lookup(n)) ?? 0); const out = [];
      for (let i = 0; i + 1 < v.length; i += 2) out.push(...map(v[i], v[i + 1]));
      return out;
    }
    /** shallow clone of a source dict without the given keys, values deep-copied into the new file */
    cloneDict(d, drop) {
      const L = this.L, nd = this.out.context.obj({});
      for (const [k, v] of d.entries()) { if (drop.includes(k.asString().slice(1))) continue; if (!this.safe(v, 0)) { this.stats.reasons.add('actions that jump to other pages'); continue; } nd.set(k, this.copier.copy(v)); }
      return nd;
    }
    /** false if copying v would drag a whole page (and with it the source page tree) into the new file */
    safe(v, depth, seen = new Set()) {
      const L = this.L; if (depth > 6) return true;
      if (v instanceof L.PDFRef) { const k = v.toString(); if (seen.has(k)) return true; seen.add(k); v = this.src.context.lookup(v); }
      let d = v instanceof L.PDFDict ? v : v && v.dict instanceof L.PDFDict ? v.dict : null;
      if (d) { const t = d.lookupMaybe(this.N('Type'), L.PDFName); if (t && ['/Page', '/Pages', '/Catalog'].includes(t.asString())) return false; for (const [k, x] of d.entries()) { if (['/Parent', '/P'].includes(k.asString())) return false; if (!this.safe(x, depth + 1, seen)) return false; } return true; }
      if (v instanceof L.PDFArray) { for (const x of v.asArray()) if (!this.safe(x, depth + 1, seen)) return false; }
      return true;
    }
    acroForm() {
      const L = this.L; let af = this.out.catalog.lookupMaybe(this.N('AcroForm'), L.PDFDict);
      if (!af) {
        af = this.out.context.obj({ Fields: [] });
        if (this.srcForm) { for (const k of ['DA', 'DR', 'Q', 'NeedAppearances']) { const v = this.srcForm.get(this.N(k)); if (v) af.set(this.N(k), this.copier.copy(v)); } }
        this.out.catalog.set(this.N('AcroForm'), this.out.context.register(af));
      }
      return af;
    }
    /** new field (and its parents) for a source field dict ref */
    field(srcRef) {
      const L = this.L, key = srcRef.toString();
      if (this.fields.has(key)) return this.fields.get(key);
      const d = this.src.context.lookup(srcRef, L.PDFDict);
      const nd = this.cloneDict(d, ['Kids', 'P', 'Parent', 'Rect', 'AP', 'AS', 'MK', 'F', 'Subtype', 'Type', 'Border', 'BS', 'StructParent']);
      const ref = this.out.context.register(nd); this.fields.set(key, ref);
      const par = d.get(this.N('Parent'));
      if (par instanceof L.PDFRef) { const pr = this.field(par); nd.set(this.N('Parent'), pr); const pd = this.out.context.lookup(pr, L.PDFDict); let kids = pd.lookupMaybe(this.N('Kids'), L.PDFArray); if (!kids) { kids = this.out.context.obj([]); pd.set(this.N('Kids'), kids); } kids.push(ref); }
      else { const f = this.acroForm(); let arr = f.lookupMaybe(this.N('Fields'), L.PDFArray); if (!arr) { arr = this.out.context.obj([]); f.set(this.N('Fields'), arr); } arr.push(ref); this.stats.fields++; }
      return ref;
    }
    /** copy the annotations of srcPage onto the sheet where it was placed */
    carry(srcPage) {
      const L = this.L; const w = this.where.get(srcPage.ref.toString()); if (!w) return;
      const annots = srcPage.node.lookupMaybe(this.N('Annots'), L.PDFArray); if (!annots) return;
      for (let i = 0; i < annots.size(); i++) {
        const ref = annots.get(i); const a = this.src.context.lookup(ref);
        if (!(a instanceof L.PDFDict)) continue;
        const sub = a.lookupMaybe(this.N('Subtype'), L.PDFName); const st = sub ? sub.asString().slice(1) : '';
        if (st === 'Popup') continue;
        if (!KEEP.has(st)) { this.stats.dropped++; this.stats.reasons.add(st + ' annotations'); continue; }
        try { this.copyOne(a, ref, st, w); this.stats.kept++; }
        catch (e) { console.warn('annotation not copied', e); this.stats.dropped++; this.stats.reasons.add('some ' + st + ' annotations'); }
      }
    }
    copyOne(a, ref, st, w) {
      const L = this.L, N = k => this.N(k), ctx = this.out.context;
      let nd, nref;
      if (st === 'Widget') {
        const isField = a.has(N('T')) || !(a.get(N('Parent')) instanceof L.PDFRef);
        if (isField) {
          // merged field + widget: make the field (with parents), then add the widget keys to it
          nref = this.field(ref); nd = ctx.lookup(nref, L.PDFDict);
          for (const k of ['Subtype', 'Type', 'AP', 'AS', 'MK', 'F', 'Border', 'BS', 'DA', 'Q']) { const v = a.get(N(k)); if (v) nd.set(N(k), this.copier.copy(v)); }
        } else {
          nd = this.cloneDict(a, ['P', 'Parent', 'StructParent']); nref = ctx.register(nd);
          const pr = this.field(a.get(N('Parent'))); nd.set(N('Parent'), pr);
          const pd = ctx.lookup(pr, L.PDFDict); let kids = pd.lookupMaybe(N('Kids'), L.PDFArray); if (!kids) { kids = ctx.obj([]); pd.set(N('Kids'), kids); } kids.push(nref);
        }
        if (!nd.has(N('Type'))) nd.set(N('Type'), N('Annot'));
      } else {
        // links: rewrite in-document destinations to the new sheets
        const drop = ['P', 'Popup', 'Parent', 'IRT', 'StructParent'];
        let dest = null;
        if (st === 'Link') {
          const act = a.lookupMaybe(N('A'), L.PDFDict);
          const d0 = a.get(N('Dest')) || (act && act.lookupMaybe(N('S'), L.PDFName) && act.lookup(N('S')).asString() === '/GoTo' ? act.get(N('D')) : null);
          if (d0) { dest = this.src.context.lookup(d0); drop.push('Dest'); if (act && !a.get(N('Dest'))) drop.push('A'); }
        }
        nd = this.cloneDict(a, drop); nref = ctx.register(nd);
        if (dest) {
          if (!(dest instanceof L.PDFArray)) { this.stats.reasons.add('links to named destinations'); throw new Error('named destination'); }
          this.pending.push({ nd, dest });
        }
      }
      // geometry
      const rect = a.lookupMaybe(N('Rect'), L.PDFArray); if (rect) nd.set(N('Rect'), ctx.obj(this.mapRect(rect, w.map)));
      for (const k of ['QuadPoints', 'Vertices', 'L']) { const q = this.arr(a, k); if (q) nd.set(N(k), ctx.obj(this.mapPoints(q, w.map))); }
      const ink = this.arr(a, 'InkList'); if (ink) nd.set(N('InkList'), ctx.obj(ink.asArray().map(x => ctx.obj(this.mapPoints(this.src.context.lookup(x), w.map)))));
      nd.set(N('P'), w.sheet.ref);
      const arr = w.sheet.node.Annots(); if (arr) arr.push(nref); else w.sheet.node.set(N('Annots'), ctx.obj([nref]));
    }
    /** resolve in-document link targets once every page is placed */
    finish() {
      const L = this.L, N = k => this.N(k), ctx = this.out.context;
      for (const { nd, dest } of this.pending) {
        const pg = dest.get(0); const t = pg instanceof L.PDFRef ? this.where.get(pg.toString()) : null;
        if (!t) { this.stats.reasons.add('links to pages that are not in the new file'); continue; }
        const kind = dest.lookupMaybe(1, L.PDFName); const k = kind ? kind.asString().slice(1) : 'Fit';
        let nd2;
        if (k === 'XYZ') { const x = this.num(dest.lookup(2)), y = this.num(dest.lookup(3)); const [nx, ny] = t.map(x ?? 0, y ?? 0); nd2 = [t.sheet.ref, N('XYZ'), x == null ? null : nx, y == null ? null : ny, null]; }
        else nd2 = [t.sheet.ref, N('Fit')];
        nd.set(N('Dest'), ctx.obj(nd2.map(v => v === null ? L.PDFNull : v)));
      }
      const f = this.out.catalog.lookupMaybe(N('AcroForm'), L.PDFDict);
      if (f && this.stats.fields) f.set(N('NeedAppearances'), L.PDFBool.True);
      return this.stats;
    }
    note() {
      const s = this.stats;
      if (!s.kept && !s.dropped) return null;
      let t = `Kept ${s.kept} link${s.kept === 1 ? '' : 's'} / annotation${s.kept === 1 ? '' : 's'}` + (s.fields ? ` and ${s.fields} form field${s.fields === 1 ? '' : 's'}` : '') + ', moved to the new page positions.';
      if (s.reasons.size) t += ' Not kept: ' + [...s.reasons].join(', ') + '.';
      return t;
    }
  }
  P.AnnotCarrier = AnnotCarrier;
})();
