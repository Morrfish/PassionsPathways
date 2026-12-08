/* Mr. Morris' Magic Site: PDF tools, part 2 (viewing, rendering, text, inspecting, compressing). Loaded by tools/pdf.js. */
(function () {
  'use strict';
  const P = window.MMPDF;
  const h = MM.h, el = h.el;
  const reg = (id, fn) => { P.impl[id] = fn; };

  /* ============================ low-level analysis ============================ */
  async function openForInfo(bytes) {
    const L = await P.lib();
    let doc, note = null;
    try { doc = await P.load(bytes); }
    catch (e) {
      if (!/password/i.test(e.message)) throw e;
      doc = await L.PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false, throwOnInvalidObject: false });
      note = 'This PDF has an open password, so text-based details (titles, attachments) may be hidden. Unlock it first for the full picture.';
    }
    return { doc, note, L };
  }
  const nm = (L, v) => v instanceof L.PDFName ? v.decodeText() : null;
  const txt = v => { try { return v && v.decodeText ? v.decodeText() : v == null ? '' : String(v); } catch { return String(v); } };
  const filtersOf = (L, dict) => { const f = dict.lookup(L.PDFName.of('Filter')); if (f instanceof L.PDFName) return [f.decodeText()]; if (f instanceof L.PDFArray) return f.asArray().map(x => nm(L, dict.context.lookup(x)) || '?'); return []; };
  function describeCS(L, ctx, v) {
    v = ctx.lookup(v);
    if (v instanceof L.PDFName) { const n = v.decodeText(); return { name: n, comps: { DeviceGray: 1, DeviceRGB: 3, DeviceCMYK: 4, G: 1, RGB: 3, CMYK: 4 }[n] || 0, family: { DeviceGray: 'Gray', G: 'Gray', DeviceRGB: 'RGB', RGB: 'RGB', DeviceCMYK: 'CMYK', CMYK: 'CMYK', Pattern: 'Pattern' }[n] || n }; }
    if (v instanceof L.PDFArray && v.size()) {
      const k = nm(L, ctx.lookup(v.get(0)));
      if (k === 'ICCBased') { const s = ctx.lookup(v.get(1)); const n = s && s.dict ? s.dict.lookup(L.PDFName.of('N')) : null; const c = n ? n.asNumber() : 3; const fam = { 1: 'Gray', 3: 'RGB', 4: 'CMYK' }[c] || c + '-channel'; return { name: `ICC profile (${fam})`, comps: c, family: fam, icc: true }; }
      if (k === 'Indexed' || k === 'I') { const base = describeCS(L, ctx, v.get(1)); const hival = ctx.lookup(v.get(2)); return { name: `Indexed palette (${(hival ? hival.asNumber() : 255) + 1} colors of ${base.family})`, comps: 1, family: 'Indexed', base, hival: hival ? hival.asNumber() : 255, lookup: ctx.lookup(v.get(3)) }; }
      if (k === 'Separation') return { name: `Spot color “${nm(L, ctx.lookup(v.get(1))) || '?'}”`, comps: 1, family: 'Spot' };
      if (k === 'DeviceN') { const a = ctx.lookup(v.get(1)); return { name: `DeviceN (${a && a.size ? a.size() : '?'} inks)`, comps: a && a.size ? a.size() : 1, family: 'DeviceN' }; }
      if (k === 'CalRGB') return { name: 'CalRGB', comps: 3, family: 'RGB' };
      if (k === 'CalGray') return { name: 'CalGray', comps: 1, family: 'Gray' };
      if (k === 'Lab') return { name: 'Lab', comps: 3, family: 'Lab' };
      if (k === 'Pattern') return { name: 'Pattern', comps: 0, family: 'Pattern' };
      return { name: k || 'unknown', comps: 0, family: k || '?' };
    }
    return { name: 'none', comps: 0, family: '-' };
  }
  const STD14 = /^(Times-(Roman|Bold|Italic|BoldItalic)|Helvetica(-Bold|-Oblique|-BoldOblique)?|Courier(-Bold|-Oblique|-BoldOblique)?|Symbol|ZapfDingbats|Arial(,Bold|,Italic|,BoldItalic)?|TimesNewRoman(,Bold|,Italic|,BoldItalic)?|CourierNew(,Bold|,Italic|,BoldItalic)?)$/;

  async function analyze(bytes) {
    const { doc, note, L } = await openForInfo(bytes);
    const ctx = doc.context; const N = n => L.PDFName.of(n);
    const fonts = new Map(), images = new Map(), cspaces = new Map(), annots = {}, pages = [];
    const seenForms = new Set();
    const keyOf = (ref, obj) => ref instanceof L.PDFRef ? ref.tag : obj;
    const walkRes = (res, pno, depth = 0) => {
      res = ctx.lookup(res); if (!(res instanceof L.PDFDict) || depth > 12) return;
      const fd = res.lookup(N('Font'));
      if (fd instanceof L.PDFDict) for (const [, ref] of fd.entries()) {
        const f = ctx.lookup(ref); if (!(f instanceof L.PDFDict)) continue; const key = keyOf(ref, f);
        if (!fonts.has(key)) fonts.set(key, fontInfo(f));
        fonts.get(key).pages.add(pno);
      }
      const xo = res.lookup(N('XObject'));
      if (xo instanceof L.PDFDict) for (const [name, ref] of xo.entries()) {
        const s = ctx.lookup(ref); if (!(s instanceof L.PDFStream)) continue; const key = keyOf(ref, s);
        const sub = nm(L, s.dict.lookup(N('Subtype')));
        if (sub === 'Image') { if (!images.has(key)) images.set(key, imageInfo(s, ref, name.decodeText())); images.get(key).pages.add(pno); }
        else if (sub === 'Form') { if (!seenForms.has(key + '@' + pno)) { seenForms.add(key + '@' + pno); walkRes(s.dict.lookup(N('Resources')), pno, depth + 1); } }
      }
      const cs = res.lookup(N('ColorSpace'));
      if (cs instanceof L.PDFDict) for (const [, v] of cs.entries()) { const d = describeCS(L, ctx, v); if (!cspaces.has(d.name)) cspaces.set(d.name, { ...d, pages: new Set() }); cspaces.get(d.name).pages.add(pno); }
    };
    const fontInfo = f => {
      const sub = nm(L, f.lookup(N('Subtype'))) || '?';
      let base = nm(L, f.lookup(N('BaseFont'))) || (sub === 'Type3' ? '(Type 3 drawn font)' : '(unnamed)');
      let desc = f.lookup(N('FontDescriptor')), kind = sub;
      let enc = f.lookup(N('Encoding')); enc = enc instanceof L.PDFName ? enc.decodeText() : enc ? 'custom' : 'built-in';
      if (sub === 'Type0') { const df = f.lookup(N('DescendantFonts')); const d0 = df instanceof L.PDFArray ? ctx.lookup(df.get(0)) : null; if (d0 instanceof L.PDFDict) { desc = d0.lookup(N('FontDescriptor')); kind = 'Type0 / ' + (nm(L, d0.lookup(N('Subtype'))) || '?'); } }
      let file = null;
      if (desc instanceof L.PDFDict) { if (desc.get(N('FontFile'))) file = 'Type 1'; else if (desc.get(N('FontFile2'))) file = 'TrueType'; else if (desc.get(N('FontFile3'))) { const s = desc.lookup(N('FontFile3')); file = (s && s.dict && nm(L, s.dict.lookup(N('Subtype')))) || 'CFF'; } }
      const subset = /^[A-Z]{6}\+/.test(base);
      const clean = base.replace(/^[A-Z]{6}\+/, '');
      const status = sub === 'Type3' ? 'Drawn inside the PDF' : file ? (subset ? 'Embedded (subset)' : 'Embedded (full)') : STD14.test(clean) ? 'Not embedded (standard font)' : 'Not embedded (will be substituted)';
      return { name: clean, subset, type: kind, file, enc, status, embedded: !!file || sub === 'Type3', pages: new Set() };
    };
    const imageInfo = (s, ref, resName) => {
      const d = s.dict; const g = k => { const v = d.lookup(N(k)); return v && v.asNumber ? v.asNumber() : null; };
      const mask = d.lookup(N('ImageMask')); const isMask = mask instanceof L.PDFBool && mask.asBoolean();
      const cs = isMask ? { name: 'Stencil mask', family: 'Mask', comps: 1 } : describeCS(L, ctx, d.get(N('ColorSpace')));
      const filt = filtersOf(L, d);
      return { ref, stream: s, resName, w: g('Width'), h: g('Height'), bpc: g('BitsPerComponent') || (isMask ? 1 : null), cs, filters: filt, bytes: s.contents ? s.contents.length : 0, smask: !!d.get(N('SMask')), isMask, pages: new Set() };
    };
    doc.getPages().forEach((pg, i) => {
      const pno = i + 1;
      const box = n => { const a = ctx.lookup(pg.node.getInheritableAttribute(N(n))); return a instanceof L.PDFArray ? a.asArray().map(x => ctx.lookup(x).asNumber()) : null; };
      const contents = pg.node.Contents(); let csize = 0;
      const addC = c => { c = ctx.lookup(c); if (c instanceof L.PDFStream) csize += c.contents ? c.contents.length : 0; else if (c instanceof L.PDFArray) c.asArray().forEach(addC); };
      if (contents) addC(contents);
      pages.push({ n: pno, page: pg, media: box('MediaBox'), crop: box('CropBox'), bleed: box('BleedBox'), trim: box('TrimBox'), art: box('ArtBox'), rot: pg.getRotation().angle, contentBytes: csize, vis: P.vis(pg) });
      walkRes(pg.node.Resources(), pno);
      const an = pg.node.Annots();
      if (an) for (let k = 0; k < an.size(); k++) { const a = ctx.lookup(an.get(k)); if (!(a instanceof L.PDFDict)) continue; const st = nm(L, a.lookup(N('Subtype'))) || '?'; annots[st] = (annots[st] || 0) + 1; }
    });
    /* attachments */
    const attachments = [];
    const addSpec = (spec, where) => {
      spec = ctx.lookup(spec); if (!(spec instanceof L.PDFDict)) return;
      const name = txt(spec.lookup(N('UF'))) || txt(spec.lookup(N('F'))) || 'attachment';
      const ef = spec.lookup(N('EF')); const s = ef instanceof L.PDFDict ? (ef.lookup(N('UF')) || ef.lookup(N('F'))) : null;
      let size = null; if (s && s.dict) { const par = s.dict.lookup(N('Params')); const sz = par instanceof L.PDFDict ? par.lookup(N('Size')) : null; size = sz ? sz.asNumber() : null; }
      attachments.push({ name, desc: txt(spec.lookup(N('Desc'))), stream: s, size, where });
    };
    const walkTree = (node, depth = 0) => {
      node = ctx.lookup(node); if (!(node instanceof L.PDFDict) || depth > 20) return;
      const names = node.lookup(N('Names')); if (names instanceof L.PDFArray) for (let i = 1; i < names.size(); i += 2) addSpec(names.get(i), 'Document');
      const kids = node.lookup(N('Kids')); if (kids instanceof L.PDFArray) kids.asArray().forEach(k => walkTree(k, depth + 1));
    };
    const namesDict = doc.catalog.lookup(N('Names'));
    if (namesDict instanceof L.PDFDict) walkTree(namesDict.lookup(N('EmbeddedFiles')));
    doc.getPages().forEach((pg, i) => { const an = pg.node.Annots(); if (an) for (let k = 0; k < an.size(); k++) { const a = ctx.lookup(an.get(k)); if (a instanceof L.PDFDict && nm(L, a.lookup(N('Subtype'))) === 'FileAttachment') addSpec(a.get(N('FS')), 'Page ' + (i + 1) + ' (pinned)'); } });
    /* sizes by kind */
    const kinds = {}; const addK = (k, n) => { kinds[k] = (kinds[k] || 0) + n; };
    const fontFiles = new Set(), contentRefs = new Set(), iccRefs = new Set();
    for (const [ref, obj] of ctx.enumerateIndirectObjects()) {
      if (obj instanceof L.PDFDict) {
        for (const k of ['FontFile', 'FontFile2', 'FontFile3']) { const r = obj.get(N(k)); if (r instanceof L.PDFRef) fontFiles.add(r.tag); }
      }
      if (obj instanceof L.PDFArray && obj.size() === 2 && nm(L, ctx.lookup(obj.get(0))) === 'ICCBased' && obj.get(1) instanceof L.PDFRef) iccRefs.add(obj.get(1).tag);
    }
    doc.getPages().forEach(pg => { const c = pg.node.get(N('Contents')); const add = r => { if (r instanceof L.PDFRef) { contentRefs.add(r.tag); const o = ctx.lookup(r); if (o instanceof L.PDFArray) o.asArray().forEach(add); } else if (r instanceof L.PDFArray) r.asArray().forEach(add); }; add(c); });
    for (const [ref, obj] of ctx.enumerateIndirectObjects()) {
      let size = 0; try { size = obj.sizeInBytes(); } catch { }
      if (obj instanceof L.PDFStream) {
        const t = nm(L, obj.dict.lookup(N('Type'))), st = nm(L, obj.dict.lookup(N('Subtype')));
        if (st === 'Image') addK('Images', size);
        else if (fontFiles.has(ref.tag)) addK('Embedded fonts', size);
        else if (contentRefs.has(ref.tag)) addK('Page content (text & drawings)', size);
        else if (st === 'Form') addK('Reusable graphics (form XObjects)', size);
        else if (t === 'Metadata') addK('Metadata (XMP)', size);
        else if (t === 'EmbeddedFile') addK('Attachments', size);
        else if (iccRefs.has(ref.tag)) addK('Color profiles (ICC)', size);
        else addK('Other streams', size);
      } else addK('Structure & objects', size);
    }
    /* doc facts */
    const head = new TextDecoder('latin1').decode(bytes.subarray(0, 1024));
    const tail = new TextDecoder('latin1').decode(bytes.subarray(Math.max(0, bytes.length - 2048)));
    const countEOF = () => { let c = 0; const pat = [0x25, 0x25, 0x45, 0x4F, 0x46]; outer: for (let i = 0; i <= bytes.length - 5; i++) { for (let j = 0; j < 5; j++) if (bytes[i + j] !== pat[j]) continue outer; c++; } return c; };
    const findStr = s => { const pat = [...s].map(c => c.charCodeAt(0)); outer: for (let i = 0; i <= bytes.length - pat.length; i++) { for (let j = 0; j < pat.length; j++) if (bytes[i + j] !== pat[j]) continue outer; return true; } return false; };
    const cat = doc.catalog; const mi = cat.lookup(N('MarkInfo'));
    const marked = mi instanceof L.PDFDict && mi.lookup(N('Marked')) instanceof L.PDFBool && mi.lookup(N('Marked')).asBoolean();
    const meta = cat.lookup(N('Metadata')); let xmp = '';
    try { if (meta instanceof L.PDFStream) xmp = new TextDecoder().decode(meta instanceof L.PDFRawStream && filtersOf(L, meta.dict).length ? L.decodePDFRawStream(meta).decode() : meta.contents || meta.getContents()); } catch { }
    const pdfa = (xmp.match(/pdfaid:part(?:>|=")(\d)/) || [])[1], pdfaC = (xmp.match(/pdfaid:conformance(?:>|=")(\w)/) || [])[1];
    const acro = cat.lookup(N('AcroForm')); const fieldsArr = acro instanceof L.PDFDict ? acro.lookup(N('Fields')) : null;
    const outlines = cat.lookup(N('Outlines')); const oc = outlines instanceof L.PDFDict ? outlines.lookup(N('Count')) : null;
    const jsNames = namesDict instanceof L.PDFDict && namesDict.get(N('JavaScript'));
    const facts = {
      header: (head.match(/%PDF-(\d\.\d)/) || [])[1] || '?', catVersion: nm(L, cat.lookup(N('Version'))),
      linearized: /\/Linearized/.test(head), updates: Math.max(0, countEOF() - 1), xrefStream: findStr('/XRef'), objStreams: findStr('/ObjStm'),
      tagged: marked || !!cat.get(N('StructTreeRoot')), structTree: !!cat.get(N('StructTreeRoot')), lang: txt(cat.lookup(N('Lang'))),
      pdfa: pdfa ? `PDF/A-${pdfa}${(pdfaC || '').toLowerCase()}` : null, xmp: !!meta, encrypted: doc.isEncrypted || !!ctx.trailerInfo.Encrypt,
      fields: fieldsArr instanceof L.PDFArray ? fieldsArr.size() : 0, xfa: acro instanceof L.PDFDict && !!acro.get(N('XFA')),
      outlines: oc ? Math.abs(oc.asNumber()) : (outlines ? 'yes' : 0), javascript: !!jsNames || findStr('/JavaScript') || findStr('/JS'),
      layers: !!cat.get(N('OCProperties')), pageLabels: !!cat.get(N('PageLabels')), objects: ctx.enumerateIndirectObjects().length,
      title: doc.isEncrypted ? '' : (doc.getTitle() || ''), producer: doc.isEncrypted ? '' : (doc.getProducer() || ''), creator: doc.isEncrypted ? '' : (doc.getCreator() || ''),
      eofOk: /%%EOF\s*$/.test(tail),
    };
    return { doc, L, note, fonts: [...fonts.values()], images: [...images.values()], cspaces: [...cspaces.values()], annots, pages, attachments, kinds, facts, size: bytes.length };
  }
  P.analyze = analyze;

  /* decode an image XObject to a canvas (or pass JPEG/JPX bytes through) */
  function unpredict(data, colors, bpc, cols) {
    const bpp = Math.max(1, Math.ceil(colors * bpc / 8)), rowLen = Math.ceil(colors * bpc * cols / 8);
    const rows = Math.floor(data.length / (rowLen + 1)); const out = new Uint8Array(rows * rowLen);
    let prev = new Uint8Array(rowLen);
    for (let r = 0; r < rows; r++) {
      const ft = data[r * (rowLen + 1)], src = data.subarray(r * (rowLen + 1) + 1, (r + 1) * (rowLen + 1)), cur = out.subarray(r * rowLen, (r + 1) * rowLen);
      for (let i = 0; i < rowLen; i++) {
        const a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0; let v = src[i];
        if (ft === 1) v += a; else if (ft === 2) v += b; else if (ft === 3) v += (a + b) >> 1; else if (ft === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += (pa <= pb && pa <= pc) ? a : pb <= pc ? b : c; }
        cur[i] = v & 255;
      }
      prev = cur;
    }
    return out;
  }
  function rawPixels(L, ctx, s) {
    const d = s.dict, N = n => L.PDFName.of(n);
    let data = filtersOf(L, d).length ? L.decodePDFRawStream(s).decode() : s.contents;
    const parms = d.lookup(N('DecodeParms')); const pd = parms instanceof L.PDFArray ? ctx.lookup(parms.get(parms.size() - 1)) : parms;
    if (pd instanceof L.PDFDict) {
      const pr = pd.lookup(N('Predictor')); if (pr && pr.asNumber() >= 10) {
        const g = (k, def) => { const v = pd.lookup(N(k)); return v ? v.asNumber() : def; };
        data = unpredict(data, g('Colors', 1), g('BitsPerComponent', 8), g('Columns', 1));
      }
    }
    return data;
  }
  function decodeToCanvas(L, ctx, s) {
    const d = s.dict, N = n => L.PDFName.of(n);
    const W = d.lookup(N('Width')).asNumber(), H = d.lookup(N('Height')).asNumber();
    const mask = d.lookup(N('ImageMask')); const isMask = mask instanceof L.PDFBool && mask.asBoolean();
    const bpc = isMask ? 1 : (d.lookup(N('BitsPerComponent')) ? d.lookup(N('BitsPerComponent')).asNumber() : 8);
    const cs = isMask ? { comps: 1, family: 'Mask' } : describeCS(L, ctx, d.get(N('ColorSpace')));
    if (!cs.comps) throw new Error('Unsupported color space ' + cs.name);
    const data = rawPixels(L, ctx, s);
    const dec = d.lookup(N('Decode')); const inv = dec instanceof L.PDFArray && dec.size() >= 2 && ctx.lookup(dec.get(0)).asNumber() > ctx.lookup(dec.get(1)).asNumber();
    const comps = cs.comps, rowBits = comps * bpc * W, rowBytes = Math.ceil(rowBits / 8), maxv = (1 << bpc) - 1;
    const sample = (row, idx) => {
      if (bpc === 8) return data[row * rowBytes + idx];
      if (bpc === 16) return data[row * rowBytes + idx * 2];
      const bit = idx * bpc, byte = data[row * rowBytes + (bit >> 3)]; const v = (byte >> (8 - bpc - (bit & 7))) & maxv; return cs.family === 'Indexed' ? v : Math.round(v * 255 / maxv);
    };
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const img = g.createImageData(W, H), px = img.data;
    let lut = null;
    if (cs.family === 'Indexed') { const lk = cs.lookup; lut = lk && lk.asBytes ? lk.asBytes() : lk && lk.contents ? (filtersOf(L, lk.dict).length ? L.decodePDFRawStream(lk).decode() : lk.contents) : new Uint8Array(0); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 4; let r, gg, b, a = 255;
      if (isMask) { let v = sample(y, x); if (inv) v = 255 - v; r = gg = b = 0; a = v ? 0 : 255; }
      else if (cs.family === 'Indexed') { const i = sample(y, x); const bc = cs.base.comps || 3; const k = i * bc; if (bc === 1) { r = gg = b = lut[k] ?? 0; } else if (bc === 4) { const C = lut[k] / 255, M = lut[k + 1] / 255, Y = lut[k + 2] / 255, K = lut[k + 3] / 255; r = 255 * (1 - C) * (1 - K); gg = 255 * (1 - M) * (1 - K); b = 255 * (1 - Y) * (1 - K); } else { r = lut[k] ?? 0; gg = lut[k + 1] ?? 0; b = lut[k + 2] ?? 0; } }
      else if (comps === 1) { let v = sample(y, x); if (inv) v = 255 - v; r = gg = b = v; }
      else if (comps === 3) { r = sample(y, x * 3); gg = sample(y, x * 3 + 1); b = sample(y, x * 3 + 2); }
      else if (comps === 4) { const C = sample(y, x * 4) / 255, M = sample(y, x * 4 + 1) / 255, Y = sample(y, x * 4 + 2) / 255, K = sample(y, x * 4 + 3) / 255; r = 255 * (1 - C) * (1 - K); gg = 255 * (1 - M) * (1 - K); b = 255 * (1 - Y) * (1 - K); }
      else { r = gg = b = sample(y, x * comps); }
      px[o] = r; px[o + 1] = gg; px[o + 2] = b; px[o + 3] = a;
    }
    const sm = d.lookup(N('SMask'));
    if (sm instanceof L.PDFStream && !isMask) {
      try {
        const mw = sm.dict.lookup(N('Width')).asNumber(), mh = sm.dict.lookup(N('Height')).asNumber(), mb = sm.dict.lookup(N('BitsPerComponent')) ? sm.dict.lookup(N('BitsPerComponent')).asNumber() : 8;
        if (mw === W && mh === H && mb === 8) { const md = rawPixels(L, ctx, sm); for (let i = 0; i < W * H; i++) px[i * 4 + 3] = md[i] ?? 255; }
      } catch { }
    }
    g.putImageData(img, 0, 0);
    return c;
  }
  /* the JPEG bytes of a DCT image, undoing any filters stacked before DCTDecode */
  const preDCT = (L, s) => {
    const f = filtersOf(L, s.dict), i = f.indexOf('DCTDecode');
    if (i <= 0) return s.contents;
    const d = s.dict.clone(); d.set(L.PDFName.of('Filter'), d.context.obj(f.slice(0, i).map(x => L.PDFName.of(x)))); d.delete(L.PDFName.of('DecodeParms'));
    return L.decodePDFRawStream(L.PDFRawStream.of(d, s.contents)).decode();
  };
  /* decoded images straight from pdf.js: covers JBIG2, CCITT fax, JPEG 2000, CMYK/Lab/spot colours and
     anything else pdf-lib can't unpack. Images are matched by page and pixel size. */
  const jsImages = bytes => {
    let pdfP = null; const perPage = new Map();
    const list = n => {
      if (perPage.has(n)) return perPage.get(n);
      const pr = (async () => {
        pdfP = pdfP || P.openJs(bytes); const pdf = await pdfP; const pdfjs = await P.pdfjs(); const O = pdfjs.OPS;
        const pg = await pdf.getPage(n); const ops = await pg.getOperatorList(); const out = [];
        for (let i = 0; i < ops.fnArray.length; i++) {
          const fn = ops.fnArray[i], a = ops.argsArray[i];
          if (fn === O.paintImageXObject || fn === O.paintImageXObjectRepeat) out.push({ id: a[0], w: a[1], h: a[2], pg });
          else if (fn === O.paintImageMaskXObject && a[0]) out.push({ mask: a[0], w: a[0].width, h: a[0].height, pg });
        }
        return out;
      })();
      perPage.set(n, pr); return pr;
    };
    const toCanvas = async hit => {
      let img = hit.mask;
      if (!img) img = await new Promise((res, rej) => { const store = String(hit.id).startsWith('g_') ? hit.pg.commonObjs : hit.pg.objs; try { store.get(hit.id, res); } catch (e) { rej(e); } setTimeout(() => rej(new Error('timed out')), 15000); });
      if (!img) throw new Error('pdf.js returned no picture');
      const W = img.width, H = img.height; const { c, ctx: g } = h.canvas(W, H);
      if (img.bitmap) { g.drawImage(img.bitmap, 0, 0); return c; }
      const src = img.data, id = g.createImageData(W, H), px = id.data;
      const kind = img.kind || (hit.mask ? 1 : 0);
      if (kind === 3) px.set(src.subarray(0, px.length));
      else if (kind === 2) { for (let i = 0, j = 0; i < W * H; i++, j += 3) { px[i * 4] = src[j]; px[i * 4 + 1] = src[j + 1]; px[i * 4 + 2] = src[j + 2]; px[i * 4 + 3] = 255; } }
      else { const row = (W + 7) >> 3; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const on = src[y * row + (x >> 3)] & (128 >> (x & 7)); const o = (y * W + x) * 4; if (hit.mask) { px[o] = px[o + 1] = px[o + 2] = 0; px[o + 3] = on ? 0 : 255; } else { px[o] = px[o + 1] = px[o + 2] = on ? 255 : 0; px[o + 3] = 255; } } }
      g.putImageData(id, 0, 0); return c;
    };
    return {
      async canvas(info) {
        for (const n of [...info.pages].sort((a, b) => a - b)) {
          const l = await list(n);
          const hit = l.find(x => !x.used && x.w === info.w && x.h === info.h) || l.find(x => x.w === info.w && x.h === info.h);
          if (!hit) continue;
          l.forEach(x => { if (x === hit || (x.id && x.id === hit.id)) x.used = true; });
          return toCanvas(hit);
        }
        throw new Error('the PDF viewer could not decode it');
      },
      destroy() { if (pdfP) pdfP.then(p => p.destroy()).catch(() => { }); },
    };
  };
  P.jsImages = jsImages;
  const SPECIAL = ['JBIG2Decode', 'CCITTFaxDecode', 'JPXDecode'];
  async function exportImage(L, ctx, info, js) {
    const f = info.filters;
    const viaJs = async why => { const c = await js.canvas(info); return { blob: await h.toBlob(c, 'image/png'), ext: 'png', note: why }; };
    if (js && (f.some(x => SPECIAL.includes(x)) || !info.cs.comps)) { try { return await viaJs(f.find(x => SPECIAL.includes(x)) || info.cs.name); } catch (e) { if (!f.includes('JPXDecode')) throw e; } }
    if (js && f[f.length - 1] === 'DCTDecode' && info.cs.comps === 4) { try { return await viaJs('CMYK'); } catch { } }
    if (f.includes('JPXDecode')) return { blob: new Blob([info.stream.contents], { type: 'image/jp2' }), ext: 'jp2', note: 'JPEG 2000' };
    if (f[f.length - 1] === 'DCTDecode' && !info.smask && info.cs.comps !== 4) return { blob: new Blob([preDCT(L, info.stream)], { type: 'image/jpeg' }), ext: 'jpg' };
    if (f[f.length - 1] === 'DCTDecode') {
      const im = await h.loadImage(new Blob([preDCT(L, info.stream)], { type: 'image/jpeg' }));
      const { c, ctx: g } = h.canvas(im.naturalWidth, im.naturalHeight); g.drawImage(im, 0, 0); URL.revokeObjectURL(im.src);
      return { blob: await h.toBlob(c, 'image/png'), ext: 'png' };
    }
    if (f.some(x => ['JBIG2Decode', 'CCITTFaxDecode'].includes(x))) throw new Error(f.join('+') + ' (fax / scanner format)');
    let c; try { c = decodeToCanvas(L, ctx, info.stream); } catch (e) { if (js) return viaJs(e.message); throw e; }
    return { blob: await h.toBlob(c, 'image/png'), ext: 'png' };
  }

  /* shared: drop zone + analysis + render(report) */
  const infoTool = (root, render, { multiple = false } = {}) => {
    const out = el('div', { class: 'mm-toolbody' });
    P.pickPdf(root, {
      multiple, label: multiple ? 'Drop one or more PDFs' : 'Drop a PDF to inspect', onFile: async ff => {
        out.innerHTML = ''; out.append(el('div', { class: 'mm-loading' }, el('span', { class: 'mm-spin' }, '🪄'), ' Looking inside…'));
        try {
          const list = Array.isArray(ff) ? ff : [ff]; const reps = [];
          for (const f of list) { const a = await analyze(f.bytes); a.file = f; f.pages = a.pages.length; reps.push(a); }
          out.innerHTML = '';
          if (!multiple && reps[0].note) out.append(h.note(reps[0].note, 'warn'));
          await render(out, multiple ? reps : reps[0]);
        } catch (e) { out.innerHTML = ''; throw e; }
      },
    });
    root.append(out);
  };
  const setFmt = s => [...s].sort((a, b) => a - b).length > 12 ? P.rangeText([...s]).split(', ').slice(0, 6).join(', ') + '…' : P.rangeText([...s]);
  const dims = b => b ? `${h.fmtNum(b[2] - b[0], 1)} × ${h.fmtNum(b[3] - b[1], 1)} pt` : '-';

  /* --- Page counter --- */
  reg('pdf-page-counter', root => infoTool(root, (out, reps) => {
    const total = reps.reduce((s, r) => s + r.pages.length, 0);
    const papers = {}, orient = { Portrait: 0, Landscape: 0, Square: 0 };
    const rows = reps.map(r => {
      const sizes = {};
      r.pages.forEach(p => { const n = P.paperName(p.vis.W, p.vis.H); sizes[n] = (sizes[n] || 0) + 1; papers[n] = (papers[n] || 0) + 1; orient[Math.abs(p.vis.W - p.vis.H) < 2 ? 'Square' : p.vis.W > p.vis.H ? 'Landscape' : 'Portrait']++; });
      return [r.file.name, r.pages.length, Object.entries(sizes).map(([k, v]) => `${k} ×${v}`).join(', '), h.fmtBytes(r.size)];
    });
    out.append(h.stats([['Total pages', total], ['Files', reps.length], ['Portrait', orient.Portrait], ['Landscape', orient.Landscape], ...Object.entries(papers).slice(0, 4).map(([k, v]) => [k + ' pages', v])]),
      h.table(['File', 'Pages', 'Paper sizes', 'Size'], rows),
      h.row(h.copyBtn(() => rows.map(r => r[0] + '\t' + r[1]).join('\n') + '\nTotal\t' + total, 'Copy counts')));
  }, { multiple: true }));

  /* --- Page dimensions --- */
  reg('pdf-page-dimensions', root => infoTool(root, (out, r) => {
    const unit = h.select([['mm', 'millimetres'], ['in', 'inches'], ['pt', 'points'], ['cm', 'centimetres']], 'mm');
    const tbl = el('div');
    const fmt = v => unit.value === 'pt' ? h.fmtNum(v, 1) : unit.value === 'in' ? h.fmtNum(v / 72, 2) : unit.value === 'cm' ? h.fmtNum(v * 2.54 / 72, 2) : h.fmtNum(P.mm(v), 1);
    const bx = b => b ? `${fmt(b[2] - b[0])} × ${fmt(b[3] - b[1])}` : '';
    const draw = () => {
      tbl.innerHTML = '';
      tbl.append(h.table(['Page', `Visible size (${unit.value})`, 'Paper', 'Orientation', 'Rotation', 'MediaBox', 'CropBox', 'TrimBox', 'BleedBox'],
        r.pages.map(p => [p.n, `${fmt(p.vis.W)} × ${fmt(p.vis.H)}`, P.paperName(p.vis.W, p.vis.H), Math.abs(p.vis.W - p.vis.H) < 2 ? 'Square' : p.vis.W > p.vis.H ? 'Landscape' : 'Portrait', p.rot + '°', bx(p.media), bx(p.crop) || '(same)', bx(p.trim), bx(p.bleed)])));
    };
    unit.onchange = draw;
    const uniq = new Set(r.pages.map(p => `${Math.round(p.vis.W)}x${Math.round(p.vis.H)}`));
    const p0 = r.pages[0];
    out.append(h.stats([['Pages', r.pages.length], ['Different sizes', uniq.size], ['First page', P.paperName(p0.vis.W, p0.vis.H)], ['Rotated pages', r.pages.filter(p => p.rot).length]]), h.row(h.field('Units', unit)), tbl,
      h.row(h.copyBtn(() => r.pages.map(p => `${p.n}\t${fmt(p.vis.W)} x ${fmt(p.vis.H)} ${unit.value}\t${P.paperName(p.vis.W, p.vis.H)}`).join('\n'), 'Copy as text')));
    draw();
  }));

  /* --- Version checker --- */
  reg('pdf-version', root => infoTool(root, async (out, r) => {
    const f = r.facts; let enc = 'None';
    if (f.encrypted) { await P.part('crypt'); try { const i = await P.crypt.info(r.file.bytes); enc = i ? `${i.label} (revision ${i.R})${i.needsPassword ? ', needs a password' : ', restrictions only'}` : 'None'; } catch (e) { enc = 'Yes (' + e.message + ')'; } }
    const ver = f.catVersion && parseFloat(f.catVersion) > parseFloat(f.header) ? f.catVersion : f.header;
    const yes = b => b ? '✅ Yes' : '➖ No';
    out.append(el('div', { class: 'mm-big' }, 'PDF ' + ver),
      h.table(['Check', 'Result'], [
        ['Header version', f.header], ['Version override in catalog', f.catVersion || '-'], ['Encryption', enc],
        ['Tagged (accessible structure)', yes(f.tagged)], ['Language set', f.lang || '-'], ['Fast web view (linearized)', yes(f.linearized)],
        ['PDF/A archive standard', f.pdfa || '➖ Not declared'], ['Compressed object streams (PDF 1.5+)', yes(f.objStreams)], ['Cross-reference streams', yes(f.xrefStream)],
        ['Incremental updates (edits appended)', f.updates], ['Form fields', f.fields + (f.xfa ? ' (with XFA)' : '')], ['JavaScript', yes(f.javascript)],
        ['Layers', yes(f.layers)], ['Producer', f.producer || '-'], ['Creator app', f.creator || '-'], ['Ends cleanly with %%EOF', yes(f.eofOk)],
      ]));
  }));

  /* --- Fonts --- */
  reg('pdf-fonts', root => infoTool(root, (out, r) => {
    const fonts = r.fonts.sort((a, b) => a.name.localeCompare(b.name));
    const notEmb = fonts.filter(x => !x.embedded);
    out.append(h.stats([['Fonts', fonts.length], ['Embedded', fonts.length - notEmb.length], ['Not embedded', notEmb.length], ['Subsets', fonts.filter(x => x.subset).length]]),
      notEmb.some(x => /substituted/.test(x.status)) ? h.note('Some fonts are not embedded, so other computers may show a look-alike font instead. Printing shops often require embedded fonts.', 'warn') : h.note(fonts.length ? 'Every font will look the same on other computers. 👍' : 'No fonts found. This might be a scanned PDF (pictures of pages).', fonts.length ? 'ok' : 'warn'),
      fonts.length ? h.table(['Font', 'Type', 'Status', 'Font file', 'Encoding', 'Pages'], fonts.map(x => [x.name, x.type, x.status, x.file || '-', x.enc, setFmt(x.pages)])) : '');
  }));

  /* --- Color spaces --- */
  reg('pdf-color-space', root => infoTool(root, (out, r) => {
    const fam = {}; r.images.forEach(i => { fam[i.cs.family] = (fam[i.cs.family] || 0) + 1; });
    const cmyk = r.images.filter(i => i.cs.family === 'CMYK').length + r.cspaces.filter(c => c.family === 'CMYK').length;
    out.append(h.stats([['Images', r.images.length], ...Object.entries(fam).map(([k, v]) => [k + ' images', v]), ['Annotations', Object.values(r.annots).reduce((a, b) => a + b, 0)]]),
      cmyk ? h.note('Contains CMYK color (print-ready). Screens show it converted to RGB.', '') : null,
      el('h3', { class: 'mm-h3' }, 'Images'), r.images.length ? h.table(['#', 'Size (px)', 'Color space', 'Bits', 'Compression', 'Transparency', 'Pages'], r.images.map((i, k) => [k + 1, `${i.w} × ${i.h}`, i.cs.name, i.bpc ?? '-', i.filters.join(' + ') || 'none', i.smask ? 'soft mask' : i.isMask ? 'stencil' : '-', setFmt(i.pages)])) : h.note('No images.'),
      el('h3', { class: 'mm-h3' }, 'Named color spaces in page resources'), r.cspaces.length ? h.table(['Color space', 'Pages'], r.cspaces.map(c => [c.name, setFmt(c.pages)])) : h.note('None (only the basic device colors are used).'),
      el('h3', { class: 'mm-h3' }, 'Annotation types'), Object.keys(r.annots).length ? h.table(['Type', 'Count'], Object.entries(r.annots)) : h.note('No annotations.'));
  }));

  /* --- Structure inspector --- */
  reg('pdf-structure', root => infoTool(root, async (out, r) => {
    const f = r.facts;
    let enc = f.encrypted ? 'Yes' : 'No';
    if (f.encrypted) { await P.part('crypt'); try { const i = await P.crypt.info(r.file.bytes); if (i) enc = `${i.label}${i.needsPassword ? ' · open password' : ' · restrictions only'}`; } catch { } }
    const sec = (t, ...k) => h.section(t, ...k);
    out.append(h.stats([['PDF version', f.catVersion || f.header], ['Pages', r.pages.length], ['Objects', f.objects], ['Fonts', r.fonts.length], ['Images', r.images.length], ['Attachments', r.attachments.length], ['Annotations', Object.values(r.annots).reduce((a, b) => a + b, 0)], ['Form fields', f.fields]]),
      sec('Document', h.table(null, [['Title', f.title || '-'], ['Producer', f.producer || '-'], ['Encryption', enc], ['Tagged / accessible', f.tagged ? 'Yes' : 'No'], ['Bookmarks', f.outlines || 'None'], ['Layers (optional content)', f.layers ? 'Yes' : 'No'], ['Page labels', f.pageLabels ? 'Yes' : 'No'], ['JavaScript', f.javascript ? '⚠️ Yes' : 'No'], ['PDF/A', f.pdfa || 'Not declared'], ['Fast web view', f.linearized ? 'Yes' : 'No'], ['Incremental updates', f.updates], ['File size', h.fmtBytes(r.size)]])),
      sec('Fonts', r.fonts.length ? h.table(['Font', 'Type', 'Status'], r.fonts.map(x => [x.name, x.type, x.status])) : h.note('No fonts.')),
      sec('Color spaces & images', h.table(['Image', 'Pixels', 'Color', 'Compression'], r.images.slice(0, 100).map((i, k) => [k + 1, `${i.w}×${i.h}`, i.cs.name, i.filters.join('+') || 'none'])), r.cspaces.length ? h.table(['Named color space', 'Pages'], r.cspaces.map(c => [c.name, setFmt(c.pages)])) : null),
      sec('Annotations', Object.keys(r.annots).length ? h.table(['Type', 'Count'], Object.entries(r.annots)) : h.note('None.')),
      sec('Attachments', r.attachments.length ? h.table(['File', 'Where', 'Size'], r.attachments.map(a => [a.name, a.where, a.size != null ? h.fmtBytes(a.size) : '?'])) : h.note('None.')),
      sec('Pages', h.table(['Page', 'Size', 'Rotation', 'Content stream'], r.pages.slice(0, 300).map(p => [p.n, `${h.fmtNum(P.mm(p.vis.W), 0)} × ${h.fmtNum(P.mm(p.vis.H), 0)} mm`, p.rot + '°', h.fmtBytes(p.contentBytes)]))));
  }));

  /* --- Size analyzer --- */
  reg('pdf-size-analyzer', root => infoTool(root, (out, r) => {
    const entries = Object.entries(r.kinds).sort((a, b) => b[1] - a[1]); const sum = entries.reduce((s, [, v]) => s + v, 0) || 1;
    const max = entries[0] ? entries[0][1] : 1;
    const bars = el('div', { class: 'mmp-bars' }, entries.map(([k, v]) => el('div', null, el('span', null, k), el('i', { style: { width: Math.max(0.5, v / max * 60) + '%' } }), el('b', null, `${h.fmtBytes(v)} · ${Math.round(v / sum * 100)}%`))));
    const big = [...r.images].sort((a, b) => b.bytes - a.bytes).slice(0, 15);
    const tips = [];
    if ((r.kinds.Images || 0) / sum > 0.5) tips.push('Images are most of the file. “Compress PDF” can shrink them a lot.');
    if ((r.kinds['Embedded fonts'] || 0) / sum > 0.3) tips.push('Fonts take a big share. Fully embedded fonts (not subsets) are a common cause.');
    if (r.facts.updates > 0) tips.push(`The file has ${r.facts.updates} incremental update(s): old versions of edited objects may still be inside. Re-saving with any tool here removes them.`);
    if (r.attachments.length) tips.push('It carries attached files. See “PDF Attachment Extractor”.');
    const pagesTbl = r.pages.map(p => { let img = 0; r.images.forEach(i => { if (i.pages.has(p.n)) img += i.bytes; }); return [p.n, h.fmtBytes(p.contentBytes), h.fmtBytes(img), h.fmtBytes(p.contentBytes + img)]; });
    out.append(h.stats([['File size', h.fmtBytes(r.size)], ['Pages', r.pages.length], ['Per page', h.fmtBytes(r.size / Math.max(1, r.pages.length))], ['Images', r.images.length], ['Fonts', r.fonts.length]]),
      h.section('Where the bytes go', bars, el('div', { class: 'mm-muted' }, 'Sizes are measured per object as stored, so they add up to roughly the file size.')),
      tips.length ? h.note('💡 ' + tips.join(' '), 'warn') : null,
      h.section('Biggest images', big.length ? h.table(['#', 'Size', 'Pixels', 'Compression', 'Color', 'Pages'], big.map((i, k) => [k + 1, h.fmtBytes(i.bytes), `${i.w} × ${i.h}`, i.filters.join('+') || 'none', i.cs.family, setFmt(i.pages)])) : h.note('No images.')),
      h.section('Per page (content + images used)', h.table(['Page', 'Content', 'Images', 'Total'], pagesTbl.slice(0, 500))));
  }));

  /* --- Attachments --- */
  reg('pdf-attachments', root => infoTool(root, (out, r) => {
    const L = r.L;
    const get = a => { if (!a.stream) throw new Error('This attachment has no data.'); const s = a.stream; return filtersOf(L, s.dict).length ? L.decodePDFRawStream(s).decode() : s.contents; };
    if (!r.attachments.length) return out.append(h.note('This PDF has no attached files.', 'ok'));
    out.append(h.stats([['Attachments', r.attachments.length]]),
      h.table(['File', 'Description', 'Where', 'Size', ''], r.attachments.map(a => [a.name, a.desc || '-', a.where, a.size != null ? h.fmtBytes(a.size) : '?', h.btn('⬇ Save', () => { try { h.download(get(a), a.name.split(/[\\/]/).pop()); } catch (e) { h.toast(e.message, 'err'); } }, 'small')])),
      h.row(h.btn('⬇ Save all (ZIP)', async () => { const files = []; for (const a of r.attachments) { try { files.push({ name: a.name.split(/[\\/]/).pop(), data: get(a) }); } catch { } } await h.saveAll(files, r.file.base + '-attachments.zip'); }, 'primary')),
      h.note('Attached files can be anything, so only open ones you trust.', 'warn'));
  }));

  /* --- Extract images --- */
  reg('pdf-images', root => infoTool(root, async (out, r) => {
    const L = r.L; const ctx = r.doc.context;
    const minSize = h.check('Skip tiny images (under 32 px)', true);
    const grid = el('div', { class: 'mm-thumbs' }); const status = el('div', { class: 'mm-muted' });
    let results = []; const js = jsImages(r.file.bytes);
    const run = async () => {
      grid.innerHTML = ''; results = []; let skipped = [];
      const list = r.images.filter(i => !minSize.input.checked || (i.w >= 32 && i.h >= 32));
      let k = 0;
      for (const info of list) {
        k++;
        try {
          const ex = await exportImage(L, ctx, info, js);
          const name = `${r.file.base}-image-${String(k).padStart(3, '0')}-p${[...info.pages][0]}.${ex.ext}`;
          results.push({ name, data: ex.blob });
          const url = URL.createObjectURL(ex.blob);
          grid.append(el('div', { class: 'mm-thumb' }, ex.ext === 'jp2' ? el('div', { style: 'height:110px;display:grid;place-items:center' }, 'JPEG 2000') : el('img', { src: url, alt: name }),
            el('div', null, `${info.w}×${info.h} · ${ex.ext.toUpperCase()} · ${h.fmtBytes(ex.blob.size)}`), h.btn('⬇', () => h.download(ex.blob, name), 'small')));
        } catch (e) { skipped.push(`#${k}: ${e.message}`); }
        status.textContent = `${results.length} image${results.length === 1 ? '' : 's'} extracted` + (skipped.length ? ` · ${skipped.length} skipped` : '');
      }
      if (skipped.length) grid.after(h.note('Skipped: ' + skipped.join('; '), 'warn'));
    };
    minSize.input.onchange = run;
    if (!r.images.length) return out.append(h.note('No images were found inside this PDF. If it is a scan, try “PDF to Images” instead.', 'warn'));
    out.append(h.row(minSize, h.btn('⬇ Download all (ZIP)', () => results.length ? h.saveAll(results, r.file.base + '-images.zip') : h.toast('Nothing to save', 'err'), 'primary')), status, grid,
      el('div', { class: 'mm-muted' }, 'JPEG photos are saved exactly as stored (no quality loss). Other images become PNG, including scanner formats (JBIG2, CCITT fax), JPEG 2000 and CMYK pictures, which are decoded by the built-in PDF viewer.'));
    await run();
  }));

  /* ============================ text extraction ============================ */
  async function pageLines(page) {
    const tc = await page.getTextContent();
    const lines = []; let cur = null;
    for (const it of tc.items) {
      if (!('str' in it)) continue;
      const [a, b, c, d, e, f] = it.transform; const size = Math.hypot(c, d) || Math.hypot(a, b) || 10;
      if (it.str === '' && !it.hasEOL) continue;
      if (!cur || (it.str.trim() && Math.abs(f - cur.y) > size * 0.6)) { cur = { text: '', y: f, x: e, size, endX: e, font: it.fontName }; lines.push(cur); }
      else if (it.str && e - cur.endX > size * 0.2 && !/\s$/.test(cur.text) && !/^\s/.test(it.str)) cur.text += ' ';
      cur.text += it.str; if (it.str.trim()) cur.size = Math.max(cur.size, size); cur.endX = e + (it.width || 0);
      if (it.hasEOL) cur = null;
    }
    return lines.map(l => ({ ...l, text: l.text.replace(/\s+$/, '') }));
  }
  P.pageLines = pageLines;
  async function allText(pdf, onProgress) {
    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) { const pg = await pdf.getPage(i); const lines = await pageLines(pg); pages.push({ n: i, lines, text: lines.map(l => l.text).join('\n') }); onProgress && onProgress(i, pdf.numPages); }
    return pages;
  }
  const unwrap = (text, dehyphen) => {
    let t = text;
    if (dehyphen) t = t.replace(/(\p{L})-\n(\p{Ll})/gu, '$1$2');
    return t.split(/\n{2,}/).map(p => p.replace(/\n(?!\s*([•\-*–]|\d+[.)])\s)/g, ' ').replace(/ {2,}/g, ' ')).join('\n\n');
  };
  const textTool = (root, render) => {
    const out = el('div', { class: 'mm-toolbody' });
    P.pickPdf(root, {
      onFile: async f => {
        out.innerHTML = ''; const prog = el('div', { class: 'mm-loading' }, '📖 Reading pages…'); out.append(prog);
        const pdf = await P.openJs(f.bytes); f.pages = pdf.numPages;
        const pages = await allText(pdf, (i, n) => { prog.textContent = `📖 Reading page ${i} of ${n}…`; });
        pdf.destroy(); out.innerHTML = '';
        if (!pages.some(p => p.text.trim())) out.append(h.note('No selectable text was found. This PDF is probably scanned images of pages, which would need OCR (text recognition).', 'warn'));
        render(out, pages, f);
      },
    });
    root.append(out);
  };

  reg('pdf-to-text', root => textTool(root, (out, pages, f) => {
    const markers = h.check('Page markers', true), join = h.check('Join lines into paragraphs', false), hyph = h.check('Fix words split with a hyphen', true);
    const ta = h.textarea({ rows: 18, readOnly: true });
    const stats = h.stats();
    const build = () => {
      ta.value = pages.map(p => { let t = p.text; if (join.input.checked) t = unwrap(t, hyph.input.checked); else if (hyph.input.checked) t = t.replace(/(\p{L})-\n(\p{Ll})/gu, '$1$2'); return (markers.input.checked ? `--- Page ${p.n} ---\n` : '') + t; }).join(markers.input.checked ? '\n\n' : '\n\n');
      stats.set([['Pages', pages.length], ['Characters', ta.value.length.toLocaleString()], ['Lines', ta.value.split('\n').length.toLocaleString()]]);
    };
    [markers, join, hyph].forEach(c => c.input.onchange = build); build();
    out.append(stats, h.row(markers, join, hyph), ta, h.row(h.copyBtn(() => ta.value, '📋 Copy text'), h.downloadBtn(() => ta.value, f.base + '.txt', '⬇ Download .txt', 'text/plain')));
  }));

  reg('pdf-word-counter', root => textTool(root, (out, pages) => {
    const words = s => s.match(/[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu) || [];
    const rows = pages.map(p => { const w = words(p.text); return [p.n, w.length, p.text.replace(/\s/g, '').length, p.text.length]; });
    const all = pages.map(p => p.text).join('\n');
    const w = words(all); const nw = w.length;
    const sentences = (all.match(/[^.!?]+[.!?]+/g) || []).length;
    const freq = {}; const stop = new Set('the a an and or of to in is it that for on with as was were be by this are at from i you he she we they not but have has had his her their its our your will can'.split(' '));
    w.forEach(x => { const k = x.toLowerCase(); if (k.length > 2 && !stop.has(k)) freq[k] = (freq[k] || 0) + 1; });
    const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 12);
    const mins = n => n < 1 ? '< 1 min' : Math.round(n) + ' min';
    out.append(h.stats([['Words', nw.toLocaleString()], ['Characters', all.length.toLocaleString()], ['No spaces', all.replace(/\s/g, '').length.toLocaleString()], ['Sentences', sentences.toLocaleString()], ['Pages', pages.length], ['Words / page', Math.round(nw / Math.max(1, pages.length))], ['Reading time', mins(nw / 238)], ['Speaking time', mins(nw / 150)]]),
      h.grid(h.section('Per page', h.table(['Page', 'Words', 'Characters (no spaces)', 'Characters'], rows)),
        h.section('Most used words', top.length ? h.table(['Word', 'Times'], top) : h.note('No words found.'))),
      h.row(h.copyBtn(() => `Words: ${nw}\nCharacters: ${all.length}\nPages: ${pages.length}\n` + rows.map(r => `Page ${r[0]}: ${r[1]} words`).join('\n'), '📋 Copy summary')));
  }));

  reg('pdf-to-html', root => textTool(root, (out, pages, f) => {
    const all = pages.flatMap(p => p.lines.filter(l => l.text.trim()));
    const sizeCount = {}; all.forEach(l => { const k = Math.round(l.size); sizeCount[k] = (sizeCount[k] || 0) + l.text.length; });
    const body = +Object.entries(sizeCount).sort((a, b) => b[1] - a[1])[0]?.[0] || 11;
    const esc = h.esc;
    const blocks = [];
    for (const p of pages) {
      let prev = null, para = null;
      for (const l of p.lines) {
        if (!l.text.trim()) { para = null; prev = null; continue; }
        const r = l.size / body; const tag = r >= 1.75 ? 'h1' : r >= 1.35 ? 'h2' : r >= 1.15 ? 'h3' : 'p';
        const bullet = /^\s*([•●▪◦\-–*])\s+/.exec(l.text), numbered = /^\s*(\d+|[a-z])[.)]\s+/.exec(l.text);
        const gap = prev ? Math.abs(prev.y - l.y) : 0;
        if (tag !== 'p') { if (para && para.tag === tag && gap < l.size * 1.6) para.text += ' ' + l.text.trim(); else blocks.push(para = { tag, text: l.text.trim() }); }
        else if (bullet || numbered) blocks.push(para = { tag: 'li', ordered: !!numbered, text: l.text.replace(bullet ? bullet[0] : numbered[0], '').trim() });
        else if (para && (para.tag === 'p' || para.tag === 'li') && gap > 0 && gap < l.size * 1.55 && Math.abs(prev.size - l.size) < 1.5) para.text = para.text.replace(/(\p{L})-$/u, '$1\u0000') + (para.text.endsWith('-') ? '' : ' ') + l.text.trim(), para.text = para.text.replace('\u0000', '');
        else blocks.push(para = { tag: 'p', text: l.text.trim() });
        prev = l;
      }
    }
    let html = '', list = null;
    for (const b of blocks) {
      if (b.tag === 'li') { const lt = b.ordered ? 'ol' : 'ul'; if (list !== lt) { if (list) html += `</${list}>\n`; html += `<${lt}>\n`; list = lt; } html += `  <li>${esc(b.text)}</li>\n`; continue; }
      if (list) { html += `</${list}>\n`; list = null; }
      html += `<${b.tag}>${esc(b.text)}</${b.tag}>\n`;
    }
    if (list) html += `</${list}>\n`;
    const title = esc(blocks.find(b => b.tag === 'h1')?.text || f.base);
    const full = `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${title}</title>\n<style>body{font-family:system-ui,sans-serif;max-width:46em;margin:2em auto;padding:0 1em;line-height:1.6}</style>\n</head>\n<body>\n${html}</body>\n</html>\n`;
    const ta = h.textarea({ rows: 14, readOnly: true }); ta.value = full;
    const frame = el('iframe', { sandbox: '', style: 'width:100%;height:420px;border:2.5px solid var(--line);border-radius:11px;background:#fff', title: 'Preview' }); frame.srcdoc = full;
    out.append(h.stats([['Headings', blocks.filter(b => /^h/.test(b.tag)).length], ['Paragraphs', blocks.filter(b => b.tag === 'p').length], ['List items', blocks.filter(b => b.tag === 'li').length]]),
      h.grid(h.section('Preview', frame), h.section('HTML', ta, h.row(h.copyBtn(() => full, '📋 Copy HTML'), h.downloadBtn(() => full, f.base + '.html', '⬇ Download .html', 'text/html')))),
      h.note('Headings are guessed from text size. Images, tables and exact layout are not kept, just clean, readable structure.'));
  }));

  /* ============================ rendering to images ============================ */
  const toImagesTool = (root, fixed) => {
    let f = null, pdf = null;
    const fmt = h.select([['png', 'PNG (sharp, lossless)'], ['jpeg', 'JPG (small photos)'], ['webp', 'WebP (smallest)']], fixed || 'png');
    const dpi = h.select([['72', '72 DPI (screen)'], ['96', '96 DPI'], ['150', '150 DPI (good)'], ['200', '200 DPI'], ['300', '300 DPI (print)'], ['600', '600 DPI (very large)']], '150');
    const q = h.range({ min: 30, max: 100, value: 88 }); const qf = h.field('Quality', q);
    const pages = h.input({ placeholder: 'all pages, or e.g. 1-3, 6' });
    const transparent = h.check('Transparent background (PNG/WebP only)', false);
    const grid = el('div', { class: 'mm-thumbs' });
    const result = P.resultBox();
    const upd = () => { qf.hidden = fmt.value === 'png'; transparent.hidden = fmt.value === 'jpeg'; };
    fmt.onchange = upd; upd();
    const go = h.btn('🖼️ Convert pages', () => h.busy(go, async () => {
      if (!pdf) throw new Error('Choose a PDF first.');
      const list = P.pagesOrAll(pages.value, pdf.numPages); const type = 'image/' + fmt.value; const files = [];
      grid.innerHTML = '';
      const scale = (+dpi.value) / 72; let fellBack = false;
      for (const n of list) {
        go.textContent = `✨ Page ${n} of ${pdf.numPages}…`;
        const pg = await pdf.getPage(n);
        const c = await P.render(pg, scale, { bg: transparent.input.checked && fmt.value !== 'jpeg' ? null : '#ffffff' });
        let blob = await h.toBlob(c, type, fmt.value === 'png' ? undefined : (+q.value) / 100);
        let ext = fmt.value === 'jpeg' ? 'jpg' : fmt.value;
        if (blob.type !== type) { fellBack = true; ext = 'png'; }
        const name = `${f.base}-page-${String(n).padStart(String(pdf.numPages).length, '0')}.${ext}`;
        files.push({ name, data: blob });
        const url = URL.createObjectURL(blob);
        grid.append(el('div', { class: 'mm-thumb' }, el('img', { src: url, alt: name }), el('div', null, `p.${n} · ${c.width}×${c.height} · ${h.fmtBytes(blob.size)}`), h.btn('⬇', () => h.download(blob, name), 'small')));
        c.width = c.height = 1;
      }
      await result.showMany(files, `${f.base}-${fmt.value === 'jpeg' ? 'jpg' : fmt.value}.zip`, { note: fellBack ? 'this browser cannot make WebP, so PNG was used' : '' });
    }), 'primary');
    const opts = h.card(el('div', { class: 'mm-toolbody' }, h.row(h.field('Format', fmt), h.field('Resolution', dpi), qf, h.field('Pages', pages)), transparent, h.row(go))); opts.hidden = true;
    P.pickPdf(root, { onFile: async ff => { f = ff; if (pdf) pdf.destroy(); pdf = await P.openJs(f.bytes); f.pages = pdf.numPages; opts.hidden = false; grid.innerHTML = ''; result.innerHTML = ''; } });
    root.append(opts, result, grid);
    return () => pdf && pdf.destroy();
  };
  reg('pdf-to-images', root => toImagesTool(root));
  reg('pdf-to-jpg', root => toImagesTool(root, 'jpeg'));
  reg('pdf-to-png', root => toImagesTool(root, 'png'));
  reg('pdf-to-webp', root => toImagesTool(root, 'webp'));

  /* --- Screenshot a region --- */
  reg('pdf-screenshot', root => {
    let f = null, pdf = null, canvas = null, scale = 1, sel = null;
    const pageIn = h.num({ value: 1, min: 1, style: 'width:80px' }); const total = el('span', { class: 'mm-muted' });
    const dpi = h.select([['150', '150 DPI'], ['300', '300 DPI (crisp)'], ['600', '600 DPI (huge)'], ['96', '96 DPI (screen)']], '300');
    const stage = el('div', { class: 'mmp-stage', style: 'cursor:crosshair;touch-action:none' }); const box = el('div', { class: 'mmp-sel', hidden: true });
    const info = el('div', { class: 'mm-muted' }, 'Drag on the page to pick an area. With no area picked, the whole page is captured.');
    const out = el('div', { class: 'mm-toolbody' });
    const show = async () => {
      if (!pdf) return; const n = Math.min(Math.max(1, +pageIn.value || 1), pdf.numPages); pageIn.value = n;
      const pg = await pdf.getPage(n); const vp = pg.getViewport({ scale: 1 }); scale = Math.min(2, 760 / vp.width);
      canvas = await P.render(pg, scale); stage.innerHTML = ''; stage.append(canvas, box); sel = null; box.hidden = true;
    };
    pageIn.oninput = h.debounce(show, 250);
    let st = null;
    stage.onpointerdown = e => { if (!canvas) return; const r = canvas.getBoundingClientRect(); st = { x: e.clientX - r.left, y: e.clientY - r.top, r }; stage.setPointerCapture(e.pointerId); box.hidden = false; };
    stage.onpointermove = e => { if (!st) return; const r = st.r; const x = Math.min(Math.max(0, e.clientX - r.left), r.width), y = Math.min(Math.max(0, e.clientY - r.top), r.height); sel = { x0: Math.min(x, st.x), y0: Math.min(y, st.y), x1: Math.max(x, st.x), y1: Math.max(y, st.y), w: r.width, h: r.height }; Object.assign(box.style, { left: sel.x0 + 'px', top: sel.y0 + 'px', width: sel.x1 - sel.x0 + 'px', height: sel.y1 - sel.y0 + 'px' }); };
    stage.onpointerup = () => { st = null; if (sel && (sel.x1 - sel.x0 < 4 || sel.y1 - sel.y0 < 4)) { sel = null; box.hidden = true; } };
    const capture = async () => {
      const pg = await pdf.getPage(+pageIn.value); const k = (+dpi.value) / 72; const big = await P.render(pg, k);
      let { x0, y0, x1, y1, w, h: hh } = sel || { x0: 0, y0: 0, x1: 1, y1: 1, w: 1, h: 1 };
      const sx = big.width / w, sy = big.height / hh;
      const cw = Math.max(1, Math.round((x1 - x0) * sx)), ch = Math.max(1, Math.round((y1 - y0) * sy));
      const { c, ctx } = h.canvas(cw, ch); ctx.drawImage(big, Math.round(x0 * sx), Math.round(y0 * sy), cw, ch, 0, 0, cw, ch);
      return c;
    };
    const go = h.btn('📸 Capture PNG', () => h.busy(go, async () => {
      const c = await capture(); const blob = await h.toBlob(c, 'image/png'); const name = `${f.base}-p${pageIn.value}-snip.png`;
      out.innerHTML = ''; const url = URL.createObjectURL(blob);
      out.append(h.note(`✅ ${c.width} × ${c.height} px · ${h.fmtBytes(blob.size)}`, 'ok'), el('img', { class: 'mm-preview', src: url, alt: 'Capture' }),
        h.row(h.btn('⬇ Download PNG', () => h.download(blob, name), 'primary'), h.btn('📋 Copy image', async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); h.toast('Image copied ✨'); } catch { h.toast('Your browser blocked copying images. Use Download instead.', 'err'); } })));
      h.download(blob, name);
    }), 'primary');
    const opts = h.card(el('div', { class: 'mm-toolbody' }, h.row(h.field('Page', pageIn), total, h.field('Sharpness', dpi), go, h.btn('Clear selection', () => { sel = null; box.hidden = true; }, 'small')), info, el('div', { style: 'text-align:center' }, stage))); opts.hidden = true;
    P.pickPdf(root, { onFile: async ff => { f = ff; if (pdf) pdf.destroy(); pdf = await P.openJs(f.bytes); f.pages = pdf.numPages; total.textContent = 'of ' + pdf.numPages; pageIn.max = pdf.numPages; opts.hidden = false; await show(); } });
    root.append(opts, out);
    return () => pdf && pdf.destroy();
  });

  /* ============================ viewer ============================ */
  reg('pdf-viewer', root => {
    let pdf = null, f = null, zoom = 'width', scale = 1, wraps = [], io = null, gen = 0;
    let query = '', hits = [], hitIdx = -1; const textCache = [];
    const view = el('div', { class: 'mmp-viewer', tabindex: 0 });
    const pageIn = h.num({ value: 1, min: 1, style: 'width:70px' }); const total = el('span', { class: 'mm-muted' }, '/ 0');
    const zoomSel = h.select([['width', 'Fit width'], ['page', 'Fit page'], ['0.5', '50%'], ['0.75', '75%'], ['1', '100%'], ['1.25', '125%'], ['1.5', '150%'], ['2', '200%'], ['3', '300%']], 'width');
    const search = h.input({ type: 'search', placeholder: '🔍 Find in document', style: 'max-width:230px' }); const hitInfo = el('span', { class: 'mm-muted' });
    const pdfjsP = P.pdfjs();
    const curPage = () => { const top = view.scrollTop + 40; let n = 1; for (const w of wraps) { if (w.offsetTop <= top) n = +w.dataset.n; else break; } return n; };
    const goTo = n => { n = Math.min(Math.max(1, n), wraps.length); const w = wraps[n - 1]; if (w) view.scrollTop = w.offsetTop - 8; pageIn.value = n; };
    const computeScale = async () => {
      const pg = await pdf.getPage(Math.max(1, curPage())); const vp = pg.getViewport({ scale: 1 });
      const W = view.clientWidth - 40, H = view.clientHeight - 30;
      scale = zoom === 'width' ? W / vp.width : zoom === 'page' ? Math.min(W / vp.width, H / vp.height) : +zoom;
    };
    const renderWrap = async (w) => {
      if (w.dataset.done === String(gen)) return; const my = gen; w.dataset.done = String(gen);
      const pg = await pdf.getPage(+w.dataset.n); const vp = pg.getViewport({ scale }); const dpr = Math.min(2, window.devicePixelRatio || 1);
      const c = el('canvas'); c.width = Math.floor(vp.width * dpr); c.height = Math.floor(vp.height * dpr);
      const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      await pg.render({ canvasContext: ctx, viewport: pg.getViewport({ scale: scale * dpr }) }).promise;
      if (my !== gen) return;
      w.innerHTML = ''; w.append(c);
      const tl = el('div', { class: 'textLayer' }); w.append(tl);
      const pdfjs = await pdfjsP;
      const tc = textCache[+w.dataset.n - 1] || await pg.getTextContent();
      const layer = new pdfjs.TextLayer({ textContentSource: tc, container: tl, viewport: vp });
      await layer.render(); w._divs = layer.textDivs; w._items = tc.items;
      paintHits(w);
    };
    const paintHits = w => {
      if (!w._divs) return; const q = query.toLowerCase();
      w._divs.forEach((d, i) => { const s = (w._items[i] && w._items[i].str || '').toLowerCase(); d.classList.toggle('mmp-hit', !!q && s.includes(q)); d.classList.remove('cur'); });
      const cur = hits[hitIdx]; if (cur && cur.page === +w.dataset.n && w._divs[cur.item]) w._divs[cur.item].classList.add('cur');
    };
    const layout = async () => {
      if (!pdf) return; gen++; const keep = curPage(); await computeScale();
      for (const w of wraps) { const vp = w._vp1; w.style.width = vp.width * scale + 'px'; w.style.height = vp.height * scale + 'px'; w.style.setProperty('--scale-factor', scale); w.innerHTML = ''; w.dataset.done = ''; w._divs = null; }
      if (io) io.disconnect();
      io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) renderWrap(e.target); }), { root: view, rootMargin: '700px 0px' });
      wraps.forEach(w => io.observe(w)); goTo(keep);
    };
    const load = async () => {
      view.innerHTML = ''; wraps = []; textCache.length = 0; hits = []; hitIdx = -1;
      for (let i = 1; i <= pdf.numPages; i++) { const pg = await pdf.getPage(i); const w = el('div', { class: 'mmp-vpage' }); w.dataset.n = i; w._vp1 = pg.getViewport({ scale: 1 }); wraps.push(w); view.append(w); }
      total.textContent = '/ ' + pdf.numPages; pageIn.max = pdf.numPages; await layout();
    };
    const doSearch = async () => {
      query = search.value.trim(); hits = []; hitIdx = -1;
      if (query) {
        const q = query.toLowerCase();
        for (let i = 1; i <= pdf.numPages; i++) { if (!textCache[i - 1]) textCache[i - 1] = await (await pdf.getPage(i)).getTextContent(); textCache[i - 1].items.forEach((it, k) => { if (it.str && it.str.toLowerCase().includes(q)) hits.push({ page: i, item: k }); }); }
        hitInfo.textContent = hits.length ? `${hits.length} match${hits.length === 1 ? '' : 'es'}` : 'no matches';
        if (hits.length) step(1);
      } else hitInfo.textContent = '';
      wraps.forEach(paintHits);
    };
    const step = d => { if (!hits.length) return; hitIdx = (hitIdx + d + hits.length) % hits.length; const hit = hits[hitIdx]; hitInfo.textContent = `${hitIdx + 1} of ${hits.length}`; goTo(hit.page); const w = wraps[hit.page - 1]; setTimeout(() => { paintHits(w); const d0 = w._divs && w._divs[hit.item]; if (d0) view.scrollTop = w.offsetTop + d0.offsetTop - view.clientHeight / 3; }, 350); };
    search.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (search.value.trim() !== query) doSearch(); else step(e.shiftKey ? -1 : 1); } };
    search.oninput = h.debounce(() => { if (!search.value.trim()) doSearch(); }, 300);
    view.onscroll = h.debounce(() => { pageIn.value = curPage(); }, 80);
    pageIn.onchange = () => goTo(+pageIn.value);
    zoomSel.onchange = () => { zoom = zoomSel.value; layout(); };
    const zoomBy = k => { zoom = String(Math.min(5, Math.max(0.25, Math.round(scale * k * 100) / 100))); if (![...zoomSel.options].some(o => o.value === zoom)) zoomSel.append(el('option', { value: zoom }, Math.round(+zoom * 100) + '%')); zoomSel.value = zoom; layout(); };
    view.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'PageDown') { goTo(curPage() + 1); e.preventDefault(); } if (e.key === 'ArrowLeft' || e.key === 'PageUp') { goTo(curPage() - 1); e.preventDefault(); } if ((e.ctrlKey || e.metaKey) && e.key === 'f') { e.preventDefault(); search.focus(); } };
    const ro = new ResizeObserver(h.debounce(() => { if (pdf && (zoom === 'width' || zoom === 'page')) layout(); }, 200));
    const bar = el('div', { class: 'mmp-bar' }, h.btn('◀', () => goTo(curPage() - 1), 'small'), pageIn, total, h.btn('▶', () => goTo(curPage() + 1), 'small'), el('span', { class: 'mmp-spacer' }),
      h.btn('−', () => zoomBy(1 / 1.2), 'small'), zoomSel, h.btn('+', () => zoomBy(1.2), 'small'), el('span', { class: 'mmp-spacer' }), search, h.btn('↑', () => step(-1), 'small'), h.btn('↓', () => step(1), 'small'), hitInfo,
      h.btn('⛶', () => { (view.requestFullscreen ? view.requestFullscreen() : Promise.reject()).catch(() => h.toast('Full screen is not available here', 'err')); }, 'small'));
    const shell = h.card(el('div', { class: 'mm-toolbody' }, bar, view)); shell.hidden = true;
    P.pickPdf(root, { label: 'Drop a PDF to read it', onFile: async ff => { f = ff; if (pdf) pdf.destroy(); pdf = await P.openJs(f.bytes); f.pages = pdf.numPages; shell.hidden = false; await load(); view.focus(); } });
    root.append(shell); ro.observe(view);
    document.addEventListener('fullscreenchange', layout);
    return () => { ro.disconnect(); if (io) io.disconnect(); document.removeEventListener('fullscreenchange', layout); if (pdf) pdf.destroy(); };
  });

  /* ============================ presentation ============================ */
  reg('pdf-presentation', root => {
    let pdf = null, f = null, cur = 1, overlay = null, cache = new Map(), black = false, typed = '';
    const thumbs = el('div', { class: 'mm-thumbs' });
    const startAt = h.num({ value: 1, min: 1, style: 'width:80px' });
    const renderSlide = async n => {
      const key = n + '@' + innerWidth + 'x' + innerHeight;
      if (cache.has(key)) return cache.get(key);
      const p = (async () => { const pg = await pdf.getPage(n); const vp = pg.getViewport({ scale: 1 }); const dpr = Math.min(2, window.devicePixelRatio || 1); const s = Math.min(innerWidth / vp.width, innerHeight / vp.height) * dpr; return P.render(pg, s); })();
      cache.set(key, p); if (cache.size > 8) cache.delete(cache.keys().next().value);
      return p;
    };
    const show = async () => {
      if (!overlay) return; const n = cur; const c = await renderSlide(n); if (n !== cur || !overlay) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const img = overlay.querySelector('canvas'); const g = img.getContext('2d'); img.width = c.width; img.height = c.height; img.style.width = c.width / dpr + 'px'; img.style.height = c.height / dpr + 'px';
      g.drawImage(c, 0, 0); img.style.visibility = black ? 'hidden' : 'visible';
      overlay.querySelector('.mmp-presbar').textContent = `${cur} / ${pdf.numPages}  ·  ← → to move, B for black, Esc to exit`;
      if (cur < pdf.numPages) renderSlide(cur + 1);
    };
    const go = d => { cur = Math.min(Math.max(1, cur + d), pdf.numPages); black = false; show(); };
    const keys = e => {
      if (!overlay) return;
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter', 'n'].includes(e.key)) { if (e.key === 'Enter' && typed) { cur = Math.min(Math.max(1, +typed), pdf.numPages); typed = ''; show(); } else go(1); e.preventDefault(); }
      else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace', 'p'].includes(e.key)) { go(-1); e.preventDefault(); }
      else if (e.key === 'Home') { cur = 1; show(); } else if (e.key === 'End') { cur = pdf.numPages; show(); }
      else if (e.key === 'b' || e.key === 'B' || e.key === '.') { black = !black; show(); }
      else if (/^\d$/.test(e.key)) typed += e.key;
      else if (e.key === 'Escape') close();
    };
    const close = () => { if (!overlay) return; overlay.remove(); overlay = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); };
    const onFs = () => { if (!document.fullscreenElement && overlay) close(); };
    const onResize = h.debounce(() => { cache.clear(); show(); }, 150);
    const start = () => {
      if (!pdf) return; cur = Math.min(Math.max(1, +startAt.value || 1), pdf.numPages);
      overlay = el('div', { class: 'mmp-pres', tabindex: 0 }, el('canvas'), el('div', { class: 'mmp-presbar' }));
      let tx = null;
      overlay.onclick = e => { if (e.clientX < innerWidth / 3) go(-1); else go(1); };
      overlay.ontouchstart = e => { tx = e.touches[0].clientX; };
      overlay.ontouchend = e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 40) { go(dx < 0 ? 1 : -1); e.preventDefault(); } tx = null; };
      document.body.append(overlay); overlay.focus();
      if (overlay.requestFullscreen) overlay.requestFullscreen().catch(() => { });
      show();
    };
    document.addEventListener('keydown', keys); document.addEventListener('fullscreenchange', onFs); window.addEventListener('resize', onResize);
    const startBtn = h.btn('▶️ Start presentation', start, 'primary');
    const opts = h.card(el('div', { class: 'mm-toolbody' }, h.row(startBtn, h.field('Start at slide', startAt)), el('div', { class: 'mm-muted' }, 'Keys: → or Space = next, ← = back, Home/End, type a number + Enter to jump, B = black screen, Esc = exit. Click the right side of the screen to advance, the left side to go back. Swipe works on touch screens.'), thumbs)); opts.hidden = true;
    P.pickPdf(root, {
      label: 'Drop your slides (PDF)', onFile: async ff => {
        f = ff; if (pdf) pdf.destroy(); pdf = await P.openJs(f.bytes); f.pages = pdf.numPages; cache.clear(); opts.hidden = false; thumbs.innerHTML = ''; startAt.max = pdf.numPages;
        for (let i = 1; i <= Math.min(pdf.numPages, 60); i++) { const c = await P.renderFit(pdf, i, 200); const n = i; thumbs.append(el('div', { class: 'mm-thumb', style: 'cursor:pointer', onclick: () => { startAt.value = n; start(); } }, c, el('div', null, 'Slide ' + i))); }
      },
    });
    root.append(opts);
    return () => { close(); document.removeEventListener('keydown', keys); document.removeEventListener('fullscreenchange', onFs); window.removeEventListener('resize', onResize); if (pdf) pdf.destroy(); };
  });

  /* ============================ compare ============================ */
  reg('pdf-compare', root => {
    let A = null, B = null, n = 1, mode = 'side', blinkT = null, scores = [];
    const aInfo = el('div', { class: 'mm-muted', style: 'font-weight:600' }, 'Original: none yet'), bInfo = el('div', { class: 'mm-muted', style: 'font-weight:600' }, 'Changed: none yet');
    const pageIn = h.num({ value: 1, min: 1, style: 'width:80px' }); const totalS = el('span', { class: 'mm-muted' });
    const tabs = el('div', { class: 'mmp-tabs' });
    const stage = el('div', { style: 'text-align:center' }); const opacity = h.range({ min: 0, max: 100, value: 50 }); const opF = h.field('Overlay mix', opacity);
    const speed = h.select([['400', 'Fast'], ['800', 'Normal'], ['1400', 'Slow']], '800'); const spF = h.field('Blink speed', speed);
    const scoreBox = el('div');
    const W = 620;
    const getCanvas = async (doc, k) => k <= doc.pdf.numPages ? P.renderFit(doc.pdf, k, W) : (() => { const { c, ctx } = h.canvas(W, W * 1.29); ctx.fillStyle = '#eee'; ctx.fillRect(0, 0, c.width, c.height); ctx.fillStyle = '#999'; ctx.font = '24px sans-serif'; ctx.fillText('(no page ' + k + ')', 30, 60); return c; })();
    const diffCanvas = (a, b) => {
      const w = Math.min(a.width, b.width), hh = Math.min(a.height, b.height);
      const da = a.getContext('2d').getImageData(0, 0, w, hh).data, db = b.getContext('2d').getImageData(0, 0, w, hh).data;
      const { c, ctx } = h.canvas(w, hh); const im = ctx.createImageData(w, hh), o = im.data; let changed = 0;
      for (let i = 0; i < da.length; i += 4) {
        const la = (da[i] + da[i + 1] + da[i + 2]) / 3, lb = (db[i] + db[i + 1] + db[i + 2]) / 3;
        const diff = Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]);
        if (diff > 60) { changed++; if (la < lb) { o[i] = 230; o[i + 1] = 40; o[i + 2] = 40; } else { o[i] = 20; o[i + 1] = 160; o[i + 2] = 70; } o[i + 3] = 255; }
        else { const g = 255 - (255 - la) * 0.25; o[i] = o[i + 1] = o[i + 2] = g; o[i + 3] = 255; }
      }
      ctx.putImageData(im, 0, 0);
      return { c, pct: changed / (w * hh) * 100 };
    };
    const paint = async () => {
      if (!A || !B) return; clearInterval(blinkT); stage.innerHTML = ''; opF.hidden = mode !== 'overlay'; spF.hidden = mode !== 'blink';
      const max = Math.max(A.pdf.numPages, B.pdf.numPages); n = Math.min(Math.max(1, +pageIn.value || 1), max); pageIn.value = n; totalS.textContent = 'of ' + max;
      const [a, b] = await Promise.all([getCanvas(A, n), getCanvas(B, n)]);
      const fit = c => { c.style.maxWidth = '100%'; c.style.background = '#fff'; c.style.boxShadow = '0 2px 8px rgba(0,0,0,.3)'; return c; };
      if (mode === 'side') stage.append(h.grid(el('div', null, el('b', null, 'Original'), el('br'), fit(a)), el('div', null, el('b', null, 'Changed'), el('br'), fit(b))));
      else if (mode === 'overlay') {
        const wrap = el('div', { class: 'mmp-stage' }); fit(a); b.style.cssText = 'position:absolute;left:0;top:0;max-width:100%;'; b.style.opacity = opacity.value / 100; wrap.append(a, b); stage.append(wrap);
        opacity.oninput = () => { b.style.opacity = opacity.value / 100; };
      } else if (mode === 'blink') {
        const lab = el('div', { class: 'mm-big', style: 'font-size:20px' }); let on = false; const wrap = el('div');
        const flip = () => { on = !on; wrap.innerHTML = ''; wrap.append(fit(on ? b : a)); lab.textContent = on ? 'Changed' : 'Original'; };
        flip(); blinkT = setInterval(flip, +speed.value); stage.append(lab, wrap);
      } else { const d = diffCanvas(a, b); stage.append(el('div', { class: 'mm-muted' }, `Red = only in the original (removed) · Green = only in the changed version (added) · ${d.pct.toFixed(2)}% of the page differs`), fit(d.c)); }
    };
    speed.onchange = paint;
    const modes = [['side', '↔️ Side by side'], ['overlay', '🧅 Overlay'], ['blink', '👀 Blink'], ['diff', '🟥 Difference']];
    modes.forEach(([k, l]) => tabs.append(el('button', { type: 'button', class: k === mode ? 'on' : '', onclick: e => { mode = k; tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); paint(); } }, l)));
    pageIn.oninput = h.debounce(paint, 250);
    const scoreAll = async () => {
      const max = Math.max(A.pdf.numPages, B.pdf.numPages); scores = [];
      scoreBox.innerHTML = ''; const prog = el('div', { class: 'mm-muted' }); scoreBox.append(prog);
      for (let k = 1; k <= max; k++) {
        prog.textContent = `Scoring page ${k} of ${max}…`;
        if (k > A.pdf.numPages || k > B.pdf.numPages) { scores.push([k, k > A.pdf.numPages ? 'added page' : 'removed page', 100]); continue; }
        const [a, b] = await Promise.all([P.renderFit(A.pdf, k, 300), P.renderFit(B.pdf, k, 300)]);
        const pct = diffCanvas(a, b).pct; scores.push([k, pct < 0.01 ? 'identical' : pct < 0.5 ? 'tiny changes' : pct < 5 ? 'some changes' : 'big changes', pct]);
      }
      const changed = scores.filter(s => s[2] >= 0.01).length;
      scoreBox.innerHTML = '';
      scoreBox.append(h.stats([['Pages compared', max], ['Pages with changes', changed], ['Identical pages', max - changed]]),
        h.table(['Page', 'Result', 'Change score', ''], scores.map(([k, label, pct]) => [k, label, pct >= 100 ? '-' : pct.toFixed(2) + '%', h.btn('View', () => { pageIn.value = k; paint(); stage.scrollIntoView({ behavior: 'smooth' }); }, 'small')])));
      const t = scoreBox.querySelector('tbody'); scores.forEach((s, i) => { if (s[2] >= 0.01) t.children[i].children[1].classList.add('bad'); }); scoreBox.querySelector('table').classList.add('mmp-diff');
    };
    const shell = h.card(el('div', { class: 'mm-toolbody' }, tabs, h.row(h.field('Page', pageIn), totalS, h.btn('◀', () => { pageIn.value = n - 1; paint(); }, 'small'), h.btn('▶', () => { pageIn.value = n + 1; paint(); }, 'small'), opF, spF), stage)); shell.hidden = true;
    const scoreCard = h.section('Change score for every page', scoreBox); scoreCard.hidden = true;
    const load = async (file, which) => {
      try {
        const bytes = await h.readBytes(file); const pdf = await P.openJs(bytes); const o = { name: file.name, pdf };
        if (which === 'a') { if (A) A.pdf.destroy(); A = o; aInfo.textContent = `Original: ${file.name} · ${pdf.numPages} pages`; } else { if (B) B.pdf.destroy(); B = o; bInfo.textContent = `Changed: ${file.name} · ${pdf.numPages} pages`; }
        if (A && B) { shell.hidden = false; scoreCard.hidden = false; await paint(); await scoreAll(); }
      } catch (e) { h.toast(e.message, 'err'); }
    };
    root.append(h.grid(h.drop({ accept: P.ACCEPT, label: 'Original PDF', onFiles: ([x]) => load(x, 'a') }), h.drop({ accept: P.ACCEPT, label: 'Changed PDF', onFiles: ([x]) => load(x, 'b') })), h.row(aInfo, bInfo), shell, scoreCard);
    return () => { clearInterval(blinkT); if (A) A.pdf.destroy(); if (B) B.pdf.destroy(); };
  });

  /* ============================ compress ============================ */
  reg('pdf-compress', root => {
    let f = null;
    const mode = h.select([['images', 'Recommended: shrink the pictures, keep the text'], ['raster', 'Strongest: turn pages into JPEG images'], ['lossless', 'Gentle: tidy the file only (no quality loss)']], 'images');
    const quality = h.range({ min: 20, max: 95, value: 70 }); const qLabel = el('span', { class: 'mm-muted' });
    const dpi = h.select([['72', '72 DPI (screen, smallest)'], ['100', '100 DPI'], ['150', '150 DPI (good for reading)'], ['200', '200 DPI'], ['300', '300 DPI (print)']], '150');
    const gray = h.check('Black & white (grayscale)', false);
    const keepText = h.check('Keep pages without pictures as they are (text stays sharp and searchable)', true);
    const qF = h.field('JPEG quality', el('div', null, quality, qLabel)), dF = h.field('Resolution', dpi);
    const upd = () => { qLabel.textContent = quality.value + '%'; const m = mode.value; qF.hidden = dF.hidden = gray.hidden = m === 'lossless'; keepText.hidden = m !== 'raster'; };
    [mode, quality].forEach(x => x.addEventListener('input', upd)); upd();
    const result = P.resultBox(); const report = el('div');
    const go = h.btn('🗜️ Compress PDF', () => h.busy(go, async () => {
      const L = await P.lib(); const q = (+quality.value) / 100, d = +dpi.value; let bytes, note = '';
      if (mode.value === 'lossless') {
        const doc = await P.load(f.bytes); bytes = await doc.save({ useObjectStreams: true });
      } else if (mode.value === 'images') {
        const doc = await P.load(f.bytes); const ctx = doc.context; const N = n => L.PDFName.of(n);
        let maxSide = 0; doc.getPages().forEach(p => { const v = P.vis(p); maxSide = Math.max(maxSide, v.W, v.H); });
        const cap = Math.ceil(maxSide / 72 * d);
        let done = 0, skipped = 0, saved = 0, converted = 0; const seen = new Set();
        // which pages use each image (so the PDF viewer can decode the tricky ones)
        const usage = new Map(); const seenF = new Set();
        const walkRes = (res, pno, depth = 0) => { res = ctx.lookup(res); if (!(res instanceof L.PDFDict) || depth > 10) return; const xo = res.lookup(N('XObject')); if (!(xo instanceof L.PDFDict)) return; for (const [, r2] of xo.entries()) { const o = ctx.lookup(r2); if (!(o instanceof L.PDFStream)) continue; const st = nm(L, o.dict.lookup(N('Subtype'))); if (st === 'Image' && r2 instanceof L.PDFRef) { if (!usage.has(r2.tag)) usage.set(r2.tag, new Set()); usage.get(r2.tag).add(pno); } else if (st === 'Form' && r2 instanceof L.PDFRef && !seenF.has(r2.tag + '@' + pno)) { seenF.add(r2.tag + '@' + pno); walkRes(o.dict.lookup(N('Resources')), pno, depth + 1); } } };
        doc.getPages().forEach((pg, i) => walkRes(pg.node.get(N('Resources')) || pg.node.getInheritableAttribute(N('Resources')), i + 1));
        const js = jsImages(f.bytes);
        const all = ctx.enumerateIndirectObjects().filter(([, o]) => o instanceof L.PDFRawStream && nm(L, o.dict.lookup(N('Subtype'))) === 'Image');
        const masks = new Set(); all.forEach(([, o]) => { const sm = o.dict.get(N('SMask')); if (sm instanceof L.PDFRef) masks.add(sm.tag); const mk = o.dict.get(N('Mask')); if (mk instanceof L.PDFRef) masks.add(mk.tag); });
        for (const [ref, s] of all) {
          if (seen.has(ref.tag) || masks.has(ref.tag)) continue; seen.add(ref.tag);
          go.textContent = `✨ Image ${seen.size} of ${all.length}…`;
          try {
            const dd = s.dict; const w = dd.lookup(N('Width')).asNumber(), hh = dd.lookup(N('Height')).asNumber();
            const im = dd.lookup(N('ImageMask')); if (im instanceof L.PDFBool && im.asBoolean()) { skipped++; continue; }
            if (w * hh < 64 * 64) continue;
            const filt = filtersOf(L, dd);
            if (dd.get(N('Mask')) instanceof L.PDFArray) { skipped++; continue; } // colour-key transparency would be lost
            const csd = describeCS(L, ctx, dd.get(N('ColorSpace')));
            const special = filt.some(x => SPECIAL.includes(x)) || !csd.comps || csd.comps === 4 || csd.family === 'Lab' || !!dd.get(N('Decode')) || (csd.family === 'Indexed' && csd.base && csd.base.comps === 4);
            let src;
            let usedJs = false; const viaJs = async () => { const pages = usage.get(ref.tag); if (!pages) throw new Error('image not used on any page'); usedJs = true; return js.canvas({ w, h: hh, pages }); };
            if (special) src = await viaJs();
            else if (filt[filt.length - 1] === 'DCTDecode') { const img = await h.loadImage(new Blob([preDCT(L, s)], { type: 'image/jpeg' })); src = img; }
            else { try { src = decodeToCanvas(L, ctx, s); } catch { src = await viaJs(); } }
            const k = Math.min(1, cap / Math.max(w, hh)); const nw = Math.max(1, Math.round(w * k)), nh = Math.max(1, Math.round(hh * k));
            const { c, ctx: g } = h.canvas(nw, nh); g.fillStyle = '#fff'; g.fillRect(0, 0, nw, nh); g.drawImage(src, 0, 0, nw, nh);
            if (src.src) URL.revokeObjectURL(src.src);
            if (gray.input.checked) { const id = g.getImageData(0, 0, nw, nh), p = id.data; for (let i = 0; i < p.length; i += 4) { const y = p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114; p[i] = p[i + 1] = p[i + 2] = y; } g.putImageData(id, 0, 0); }
            const jb = new Uint8Array(await (await h.toBlob(c, 'image/jpeg', q)).arrayBuffer());
            if (jb.length >= s.contents.length * 0.95) { continue; }
            saved += s.contents.length - jb.length;
            const nd = dd.clone(ctx);
            for (const key of ['Filter', 'DecodeParms', 'Decode', 'Length', 'ColorSpace', 'BitsPerComponent', 'Width', 'Height', 'Intent']) nd.delete(N(key));
            nd.set(N('Filter'), N('DCTDecode')); nd.set(N('ColorSpace'), N('DeviceRGB')); nd.set(N('BitsPerComponent'), L.PDFNumber.of(8)); nd.set(N('Width'), L.PDFNumber.of(nw)); nd.set(N('Height'), L.PDFNumber.of(nh));
            ctx.assign(ref, L.PDFRawStream.of(nd, jb)); done++; if (usedJs) converted++;
          } catch (e) { console.warn(e); skipped++; }
        }
        js.destroy();
        bytes = await doc.save({ useObjectStreams: true });
        note = `${done} image${done === 1 ? '' : 's'} shrunk${converted ? ` (${converted} converted from CMYK, scanner or other colour formats to RGB)` : ''}${skipped ? `, ${skipped} left alone (stencil masks or transparent colour keys)` : ''}`;
      } else {
        const src = await P.load(f.bytes); const pdf = await P.openJs(f.bytes); const pdfjs = await P.pdfjs();
        const out = await L.PDFDocument.create(); let kept = 0, raster = 0;
        const keepIdx = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          go.textContent = `✨ Page ${i} of ${pdf.numPages}…`;
          const pg = await pdf.getPage(i);
          let keep = false;
          if (keepText.input.checked) { const ops = await pg.getOperatorList(); keep = !ops.fnArray.some(fn => fn === pdfjs.OPS.paintImageXObject || fn === pdfjs.OPS.paintInlineImageXObject || fn === pdfjs.OPS.paintImageMaskXObject); }
          if (keep) { const [cp] = await out.copyPages(src, [i - 1]); out.addPage(cp); kept++; continue; }
          const vp = pg.getViewport({ scale: 1 });
          const c = await P.render(pg, d / 72);
          if (gray.input.checked) { const g = c.getContext('2d'); const id = g.getImageData(0, 0, c.width, c.height), p = id.data; for (let k = 0; k < p.length; k += 4) { const y = p[k] * 0.299 + p[k + 1] * 0.587 + p[k + 2] * 0.114; p[k] = p[k + 1] = p[k + 2] = y; } g.putImageData(id, 0, 0); }
          const jpg = await out.embedJpg(new Uint8Array(await (await h.toBlob(c, 'image/jpeg', q)).arrayBuffer()));
          const page = out.addPage([vp.width, vp.height]); page.drawImage(jpg, { x: 0, y: 0, width: vp.width, height: vp.height }); raster++;
          c.width = c.height = 1;
        }
        pdf.destroy(); P.copyInfo(src, out);
        bytes = await out.save({ useObjectStreams: true });
        note = `${raster} page${raster === 1 ? '' : 's'} turned into images${kept ? `, ${kept} text page${kept === 1 ? '' : 's'} kept as-is` : ''}`;
      }
      report.innerHTML = '';
      if (bytes.length >= f.size) {
        report.append(h.note(`This PDF is already well compressed: the result (${h.fmtBytes(bytes.length)}) is not smaller than the original (${h.fmtBytes(f.size)}). Try a lower quality or resolution${mode.value !== 'raster' ? ', or the “Strongest” mode' : ''}.`, 'warn'));
        result.show(bytes, f.base + '-compressed.pdf', { auto: false, before: f.size, note });
      } else result.show(bytes, f.base + '-compressed.pdf', { before: f.size, note });
      result.prepend(h.stats([['Before', h.fmtBytes(f.size)], ['After', h.fmtBytes(bytes.length)], ['Saved', Math.max(0, Math.round((1 - bytes.length / f.size) * 100)) + '%']]));
    }), 'primary');
    const opts = h.card(el('div', { class: 'mm-toolbody' }, h.field('How to compress', mode), h.row(qF, dF), gray, keepText,
      h.note('“Strongest” makes every picture-page a flat image, so its text can no longer be selected or searched. “Recommended” keeps text, drawings and links exactly as they are.'), h.row(go))); opts.hidden = true;
    P.pickPdf(root, { onFile: async ff => { f = ff; const d = await P.load(f.bytes); f.pages = d.getPageCount(); opts.hidden = false; result.innerHTML = ''; report.innerHTML = ''; } });
    root.append(opts, report, result);
  });
})();
