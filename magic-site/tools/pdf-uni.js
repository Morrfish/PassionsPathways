/* Mr. Morris' Magic Site: PDF tools, Unicode text part.
 * Lets the PDF tools write any alphabet. The 14 built-in PDF fonts (Helvetica, Times, Courier) still draw plain
 * Latin text, so ordinary files stay small; anything else (Greek, Cyrillic, Arabic, Hebrew, Indic scripts, Thai,
 * Chinese, Japanese, Korean...) is drawn with the bundled Noto fonts through the shared font kit in
 * tools/business-fonts.js (fontkit shaping, subset embedding, bidi ordering). */
(function () {
  'use strict';
  const P = window.MMPDF;
  const h = MM.h;
  if (P.uniReady) return;

  const kits = new WeakMap(); // doc -> { kit, text, keys:Set }
  /** a font kit for this pdf-lib document that covers `text` (re-created with more fonts if new scripts appear) */
  P.kitFor = async (doc, text) => {
    if (!window.MMBizFonts) await h.loadScript('tools/business-fonts.js');
    const F = window.MMBizFonts;
    const need = F.needs(text);
    let c = kits.get(doc);
    if (c && [...need].every(k => c.keys.has(k))) return c.kit;
    const all = (c ? c.text : '') + '\n' + text;
    const kit = await F.create(doc, all);
    kit.noBold = new Set(Object.values(kit.fonts).filter(f => f.B === f.R).map(f => f.R));
    kits.set(doc, { kit, text: all, keys: new Set(kit.loaded) });
    return kit;
  };

  /** width of a string drawn with the kit */
  P.kitWidth = (kit, text, size, bold) => kit.width(text, size, !!bold);

  /** draw with the kit at (x, y) baseline; supports rotation (degrees, counter-clockwise), opacity and fake bold for CJK */
  P.kitDraw = (kit, page, text, o) => {
    const L = kit.PDFLib; const size = o.size || 10;
    const rs = kit.runs(text, !!o.bold);
    const deg = typeof o.rotate === 'number' ? o.rotate : (o.rotate && o.rotate.angle) || 0;
    const rad = deg * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad);
    let adv = 0;
    for (const r of rs) {
      const w = r.font.widthOfTextAtSize(r.text, size);
      const fake = o.bold && (o.opacity == null || o.opacity >= 1) && kit.noBold && kit.noBold.has(r.font);
      if (fake) page.pushOperators(L.pushGraphicsState(), L.setTextRenderingMode(L.TextRenderingMode.FillAndOutline), L.setLineWidth(size * 0.035), L.setStrokingColor(o.color || L.rgb(0, 0, 0)));
      if (r.text.trim()) page.drawText(r.text, { x: o.x + c * adv, y: o.y + s * adv, size, font: r.font, color: o.color, opacity: o.opacity, rotate: deg ? L.degrees(deg) : undefined });
      if (fake) page.pushOperators(L.popGraphicsState());
      adv += w;
    }
    return adv;
  };

  /** a font-like object: plain Latin goes to the standard font, everything else to the Noto kit */
  P.mixFont = (std, kit, bold) => {
    const isBold = bold != null ? bold : /Bold/.test(std && std.name || '');
    return {
      isMix: true, std, kit, bold: isBold, name: std.name,
      widthOfTextAtSize: (t, size) => P.needsUni(t) ? kit.width(t, size, isBold) : std.widthOfTextAtSize(P.ansi(t), size),
      heightAtSize: (size, o) => std.heightAtSize(size, o),
      prep: t => P.needsUni(t) ? String(t).normalize('NFC').replace(/\t/g, '    ') : P.ansi(t),
      draw: (page, t, o) => {
        if (!P.needsUni(t)) { page.drawText(P.ansi(t), { ...o, font: std }); return std.widthOfTextAtSize(P.ansi(t), o.size); }
        return P.kitDraw(kit, page, t, { ...o, bold: isBold });
      },
    };
  };

  /* ------------------------------------------------------------------ bidi at word level */
  const RTL = /[֐-ࣿיִ-﷿ﹰ-﻿]/;
  const LTR = /[A-Za-zÀ-ɏͰ-֏ऀ-῿Ⰰ-﬜\u{10000}-\u{10FFFF}]/u;
  P.dirOf = t => { for (const ch of String(t)) { if (RTL.test(ch)) return 'R'; if (LTR.test(ch) || /\p{L}/u.test(ch)) return 'L'; } return ''; };
  P.hasRtl = t => RTL.test(t || '');
  /** reorder a line's items (logical order) into visual left-to-right order */
  P.visualOrder = (items, rtlBase) => {
    if (!items.some(it => P.hasRtl(it.text))) return items;
    const d = items.map(it => { const t = it.text; if (/^[\s\p{P}\p{S}]*$/u.test(t)) return ''; if (P.hasRtl(t)) return 'R'; return /\d/.test(t) && !/\p{L}/u.test(t) ? 'N' : 'L'; });
    const base = rtlBase ? 'R' : 'L';
    // numbers inside RTL text keep their own LTR order but sit with the RTL words
    const res = d.map((x, i) => x || null);
    for (let i = 0; i < res.length; i++) {
      if (res[i] != null) continue;
      let j = i; while (j < res.length && res[j] == null) j++;
      const strong = x => x === 'N' ? (rtlBase ? 'R' : 'L') : x;
      const a = i > 0 ? strong(res[i - 1]) : base, b = j < res.length ? strong(res[j]) : base;
      for (let k = i; k < j; k++) res[k] = a === b ? a : base;
    }
    const lv = res.map(x => x === 'R' ? 1 : x === 'N' ? (rtlBase ? 2 : 0) : (rtlBase ? 2 : 0));
    const order = items.map((it, i) => ({ it, lv: lv[i] }));
    const max = Math.max(...lv);
    for (let l = max; l >= 1; l--) {
      for (let i = 0; i < order.length;) {
        if (order[i].lv >= l) { let j = i; while (j < order.length && order[j].lv >= l) j++; const seg = order.slice(i, j).reverse(); order.splice(i, j - i, ...seg); i = j; } else i++;
      }
    }
    return order.map(o => o.it);
  };
  P.uniReady = true;
})();
