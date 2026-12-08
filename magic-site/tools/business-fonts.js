/* Mr. Morris' Magic Site: Unicode font kit for business PDFs.
   Noto Sans (OFL) is the default font; extra Noto fonts for other scripts load only when the
   document needs them. Text is split into runs per font, shaped by fontkit (Arabic joining,
   Indic reordering, ligatures) and put in visual order with a small bidi resolver. */
(function () {
  'use strict';
  const FONT_DIR = 'vendor/fonts/noto/';
  const FILES = {
    base: ['NotoSans-Regular.ttf', 'NotoSans-Bold.ttf'],
    arab: ['NotoSansArabic-Regular.ttf', 'NotoSansArabic-Bold.ttf'],
    hebr: ['NotoSansHebrew-Regular.ttf', 'NotoSansHebrew-Bold.ttf'],
    deva: ['NotoSansDevanagari-Regular.ttf', 'NotoSansDevanagari-Bold.ttf'],
    beng: ['NotoSansBengali-Regular.ttf', 'NotoSansBengali-Bold.ttf'],
    taml: ['NotoSansTamil-Regular.ttf', 'NotoSansTamil-Bold.ttf'],
    thai: ['NotoSansThai-Regular.ttf', 'NotoSansThai-Bold.ttf'],
    sc: ['NotoSansSC-Regular.ttf'], jp: ['NotoSansJP-Regular.ttf'], kr: ['NotoSansKR-Regular.ttf'],
  };
  const bytesCache = new Map();
  const getBytes = file => {
    if (!bytesCache.has(file)) bytesCache.set(file, fetch(FONT_DIR + file).then(r => { if (!r.ok) throw new Error('Could not load font ' + file); return r.arrayBuffer(); }).catch(e => { bytesCache.delete(file); throw e; }));
    return bytesCache.get(file);
  };

  const inR = (c, a, b) => c >= a && c <= b;
  // which extra script font a code point needs ('' = the base Noto Sans or a neutral)
  function scriptOf(c) {
    if (c < 0x0590) return '';
    if (inR(c, 0x0590, 0x05FF) || inR(c, 0xFB1D, 0xFB4F)) return 'hebr';
    if (inR(c, 0x0600, 0x06FF) || inR(c, 0x0750, 0x077F) || inR(c, 0x08A0, 0x08FF) || inR(c, 0xFB50, 0xFDFF) || inR(c, 0xFE70, 0xFEFF)) return 'arab';
    if (inR(c, 0x0900, 0x097F) || inR(c, 0xA8E0, 0xA8FF) || c === 0x1CD0) return 'deva';
    if (inR(c, 0x0980, 0x09FF)) return 'beng';
    if (inR(c, 0x0B80, 0x0BFF)) return 'taml';
    if (inR(c, 0x0E00, 0x0E7F)) return 'thai';
    if (inR(c, 0x1100, 0x11FF) || inR(c, 0x3130, 0x318F) || inR(c, 0xAC00, 0xD7AF) || inR(c, 0xA960, 0xA97F) || inR(c, 0xD7B0, 0xD7FF)) return 'hang';
    if (inR(c, 0x3040, 0x30FF) || inR(c, 0x31F0, 0x31FF) || inR(c, 0xFF65, 0xFF9F)) return 'kana';
    if (inR(c, 0x2E80, 0x2FDF) || inR(c, 0x3000, 0x303F) || inR(c, 0x3100, 0x312F) || inR(c, 0x3200, 0x33FF) || inR(c, 0x3400, 0x4DBF) || inR(c, 0x4E00, 0x9FFF) || inR(c, 0xF900, 0xFAFF) || inR(c, 0xFE30, 0xFE4F) || inR(c, 0xFF00, 0xFF64) || inR(c, 0xFFE0, 0xFFEF) || inR(c, 0x20000, 0x2FFFF)) return 'han';
    return '';
  }
  const isRtlScript = c => inR(c, 0x0590, 0x08FF) || inR(c, 0xFB1D, 0xFDFF) || inR(c, 0xFE70, 0xFEFF);
  const reL = /\p{L}/u, reM = /\p{M}/u, reN = /\p{Nd}/u;
  const MIRROR = { '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<', '«': '»', '»': '«' };

  /** Which font keys a document needs, given all of its text. */
  function needs(text) {
    const s = new Set(['base']); let han = false, kana = false, hang = false;
    for (const ch of String(text)) {
      const sc = scriptOf(ch.codePointAt(0)); if (!sc) continue;
      if (sc === 'han') han = true; else if (sc === 'kana') kana = true; else if (sc === 'hang') hang = true; else s.add(sc);
    }
    if (kana) s.add('jp'); if (hang) s.add('kr');
    if (han) s.add(kana ? 'jp' : 'sc');
    return s;
  }

  /** Create a font set for a pdf-lib document. Embeds Noto Sans plus whatever `text` needs. */
  async function create(doc, text) {
    const PDFLib = await MM.h.vendor('pdf-lib');
    if (!window.fontkit) { await MM.h.loadScript('vendor/fontkit/regenerator-runtime.js'); await MM.h.loadScript('vendor/fontkit/fontkit.umd.min.js'); }
    doc.registerFontkit(window.fontkit);
    const keys = needs(text), fonts = {};
    await Promise.all([...keys].map(async k => {
      const [r, b] = FILES[k];
      const [rb, bb] = await Promise.all([getBytes(r), b ? getBytes(b) : null]);
      const R = await doc.embedFont(rb, { subset: true });
      const B = bb ? await doc.embedFont(bb, { subset: true }) : R;
      fonts[k] = { R, B, key: k };
    }));
    const noBold = new Set(Object.values(fonts).filter(f => f.B === f.R).map(f => f.R));
    const kit = f => f.embedder.font;  // the fontkit font behind a pdf-lib font
    const has = (f, cp) => { try { return kit(f).hasGlyphForCodePoint(cp); } catch { return false; } };
    const order = ['base', 'arab', 'hebr', 'deva', 'beng', 'taml', 'thai', 'sc', 'jp', 'kr'].filter(k => fonts[k]);
    const pick = (cp, bold) => {
      const sc = scriptOf(cp); let k = '';
      if (sc === 'han') k = fonts.jp && !fonts.sc ? 'jp' : 'sc'; else if (sc === 'kana') k = 'jp'; else if (sc === 'hang') k = 'kr'; else if (sc) k = sc; else k = 'base';
      let set = fonts[k];
      if (set && has(set.R, cp)) return bold ? set.B : set.R;
      for (const kk of order) if (has(fonts[kk].R, cp)) return bold ? fonts[kk].B : fonts[kk].R;
      return null;
    };

    /* split one line into visual runs [{text, font}] */
    const runCache = new Map();
    function runs(s, bold) {
      s = String(s ?? '').replace(/[   ]/g, ' ').replace(/\t/g, ' ').replace(/[‎‏؜]/g, '');
      const ck = (bold ? 'b' : 'r') + s; if (runCache.has(ck)) return runCache.get(ck);
      const chars = [];
      let prevFont = null;
      for (const ch of s) {
        const cp = ch.codePointAt(0);
        let cls = reM.test(ch) ? 'M' : reN.test(ch) ? 'N' : isRtlScript(cp) && reL.test(ch) ? 'R' : reL.test(ch) ? 'L' : 'W';
        if (cls === 'N' && isRtlScript(cp)) cls = 'AN';
        let font;
        if ((cls === 'M' || cls === 'W' || cls === 'N') && prevFont && prevFont !== fonts.base.R && prevFont !== fonts.base.B && has(prevFont, cp)) font = prevFont;
        else font = pick(cp, bold);
        let c = ch;
        if (!font) { font = bold ? fonts.base.B : fonts.base.R; c = '?'; cls = 'W'; }
        chars.push({ c, cls, font }); prevFont = font;
      }
      // bidi: base direction from the first strong character
      const first = chars.find(x => x.cls === 'R' || x.cls === 'L');
      const base = first && first.cls === 'R' ? 1 : 0;
      let lastStrong = base ? 'R' : 'L';
      const dirs = chars.map(x => { if (x.cls === 'R' || x.cls === 'L') lastStrong = x.cls; if (x.cls === 'N' || x.cls === 'AN') return x.cls === 'AN' || lastStrong === 'R' ? 'NR' : 'L'; return x.cls === 'W' || x.cls === 'M' ? null : x.cls; });
      // marks take the class of what they sit on; neutrals take their neighbours' direction if both agree
      for (let i = 0; i < chars.length; i++) if (chars[i].cls === 'M' && i > 0) dirs[i] = dirs[i - 1] === undefined ? null : dirs[i - 1];
      const strongDir = d => d === 'R' || d === 'NR' ? 'R' : d === 'L' ? 'L' : null;
      for (let i = 0; i < chars.length; i++) {
        if (dirs[i] != null) continue;
        let j = i; while (j < chars.length && dirs[j] == null) j++;
        const before = i > 0 ? strongDir(dirs[i - 1]) : (base ? 'R' : 'L'), after = j < chars.length ? strongDir(dirs[j]) : (base ? 'R' : 'L');
        const d = before === after ? before : (base ? 'R' : 'L');
        for (let k = i; k < j; k++) dirs[k] = d === 'R' ? 'RW' : 'L';
      }
      const levels = dirs.map(d => d === 'R' || d === 'RW' ? 1 : d === 'NR' ? 2 : (base ? 2 : 0));
      // group into runs with the same font and level
      const rs = [];
      chars.forEach((x, i) => { const last = rs[rs.length - 1]; if (last && last.font === x.font && last.level === levels[i]) last.text += x.c; else rs.push({ text: x.c, font: x.font, level: levels[i] }); });
      // fontkit reverses runs whose script is right-to-left; fix up runs where that differs from the level
      rs.forEach(r => {
        const fkReverses = [...r.text].some(ch => isRtlScript(ch.codePointAt(0)));
        const wantReversed = r.level % 2 === 1;
        if (wantReversed && !fkReverses) r.text = [...r.text].reverse().map(ch => MIRROR[ch] || ch).join('');
        else if (!wantReversed && fkReverses) r.text = [...r.text].reverse().join('');
        else if (wantReversed) r.text = [...r.text].map(ch => MIRROR[ch] || ch).join(''); // fontkit reverses; brackets still need mirroring
      });
      // L2: reverse sequences from the highest level down to 1
      const max = Math.max(0, ...rs.map(r => r.level));
      for (let lv = max; lv >= 1; lv--) {
        for (let i = 0; i < rs.length;) {
          if (rs[i].level >= lv) { let j = i; while (j < rs.length && rs[j].level >= lv) j++; const seg = rs.slice(i, j).reverse(); rs.splice(i, j - i, ...seg); i = j; } else i++;
        }
      }
      const out = rs.filter(r => r.text);
      runCache.set(ck, out); return out;
    }

    const wCache = new Map();
    const runW = (r, size) => { const k = r.text + '\u0000' + size; let m = wCache.get(r.font); if (!m) wCache.set(r.font, m = new Map()); let w = m.get(k); if (w == null) { w = r.font.widthOfTextAtSize(r.text, size); m.set(k, w); } return w; };
    const width = (s, size = 10, bold = false) => runs(s, bold).reduce((a, r) => a + runW(r, size), 0);
    function draw(page, s, o) {
      const size = o.size || 10; let x = o.x;
      const rs = runs(s, o.bold); const w = rs.reduce((a, r) => a + runW(r, size), 0);
      if (o.align === 'right') x -= w; else if (o.align === 'center') x -= w / 2;
      rs.forEach(r => {
        const fake = o.bold && noBold.has(r.font);  // CJK ships regular only: thicken it with an outline stroke
        if (fake) { const P = PDFLib, c = o.color || P.rgb(0, 0, 0); page.pushOperators(P.pushGraphicsState(), P.setTextRenderingMode(P.TextRenderingMode.FillAndOutline), P.setLineWidth(size * 0.035), P.setStrokingColor(c)); }
        page.drawText(r.text, { x, y: o.y, size, font: r.font, color: o.color, opacity: o.opacity });
        if (fake) page.pushOperators(PDFLib.popGraphicsState());
        x += runW(r, size);
      });
      return w;
    }
    /* clean a string for measuring/wrapping (unsupported characters become '?') */
    const clean = s => { let o = ''; for (const ch of String(s ?? '')) { const cp = ch.codePointAt(0); o += cp < 32 && ch !== '\n' ? ' ' : (pick(cp, false) || /\s/.test(ch) || reM.test(ch) ? ch : '?'); } return o; };
    return { width, draw, clean, runs, fonts, loaded: [...keys], PDFLib };
  }

  /* Fallback if the font files can't be fetched (e.g. the page was opened from disk): built-in Helvetica, '?' for other characters. */
  async function basic(doc) {
    const PDFLib = await MM.h.vendor('pdf-lib');
    const R = await doc.embedFont(PDFLib.StandardFonts.Helvetica), B = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
    const ok = new Map(); const clean = s => { let o = ''; for (const ch of String(s ?? '').replace(/[\u00a0\u202f\u2007\t]/g, ' ')) { let g = ok.get(ch); if (g == null) { try { R.widthOfTextAtSize(ch, 10); g = true; } catch { g = false; } ok.set(ch, g); } o += g || ch === '\n' ? ch : '?'; } return o; };
    const width = (s, size = 10, bold = false) => (bold ? B : R).widthOfTextAtSize(clean(s), size);
    const draw = (page, s, o) => { const f = o.bold ? B : R, size = o.size || 10; s = clean(s); const w = f.widthOfTextAtSize(s, size); let x = o.x; if (o.align === 'right') x -= w; else if (o.align === 'center') x -= w / 2; page.drawText(s, { x, y: o.y, size, font: f, color: o.color, opacity: o.opacity }); return w; };
    return { width, draw, clean, fonts: {}, loaded: [], PDFLib, basic: true };
  }
  async function createSafe(doc, text) {
    try { return await create(doc, text); }
    catch (e) { console.warn('Unicode fonts unavailable, using built-in Helvetica', e); MM.h.toast('Could not load the Unicode fonts, so the PDF uses a basic font: letters outside English/Western European may show as "?".', 'err'); return basic(doc); }
  }
  window.MMBizFonts = { create: createSafe, needs, FILES };
})();
