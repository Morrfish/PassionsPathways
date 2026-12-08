/* Mr. Morris' Magic Site: PDF tools, Office part: Word (.docx) laid out page by page.
 * Reads styles, numbering, sections (page size, margins, headers/footers), tables, pictures, text boxes and fields,
 * then hands blocks to the Flow layout engine in pdf-convert.js. Loaded only by the Word/PowerPoint tools. */
(function () {
  'use strict';
  const P = window.MMPDF;
  const h = MM.h;
  const { XNS, xml, kids, kid, desc, relsOf, mimeOf, parseColor } = P.ox;
  const W_NS = XNS.w;
  const wa = (n, name) => n ? (n.getAttributeNS(W_NS, name) ?? n.getAttribute('w:' + name) ?? n.getAttribute(name)) : null;
  const rid = n => n ? (n.getAttributeNS(XNS.r, 'embed') || n.getAttributeNS(XNS.r, 'id') || n.getAttributeNS(XNS.r, 'link') || n.getAttribute('r:embed') || n.getAttribute('r:id')) : null;
  const tw = v => v == null || v === '' ? null : +v / 20;          // twips -> pt
  const EMU = 12700;
  const onOff = e => !!e && !['0', 'false', 'off', 'none'].includes(String(wa(e, 'val') ?? '1'));
  const famOf = name => !name ? null : /courier|consolas|mono|lucida console|menlo|source code/i.test(name) ? 'mono' : /times|cambria|georgia|garamond|book antiqua|palatino|serif|century|minion|baskerville|constantia/i.test(name) && !/sans/i.test(name) ? 'serif' : 'sans';
  const HL = { yellow: [1, 1, 0], green: [0, 1, 0], cyan: [0, 1, 1], magenta: [1, 0, 1], blue: [0, 0, 1], red: [1, 0, 0], darkBlue: [0, 0, .55], darkCyan: [0, .55, .55], darkGreen: [0, .5, 0], darkMagenta: [.55, 0, .55], darkRed: [.55, 0, 0], darkYellow: [.5, .5, 0], darkGray: [.5, .5, .5], lightGray: [.83, .83, .83], black: [0, 0, 0], white: [1, 1, 1] };
  const hexRgb = v => v && /^[0-9a-f]{6}$/i.test(v) ? parseColor('#' + v) : null;

  /* ---------------- number formats ---------------- */
  const roman = n => { const t = [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']]; let s = ''; for (const [v, r] of t) while (n >= v) { s += r; n -= v; } return s; };
  const letters = n => { let s = ''; n = Math.max(1, n); while (n > 0) { n--; s = String.fromCharCode(97 + (n % 26)) + s; n = Math.floor(n / 26); } return s; };
  const ordinal = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 >> 3) ^ 1 && n % 10] || 'th');
  const fmtNum = (n, f) => {
    switch (f) {
      case 'lowerLetter': return letters(n); case 'upperLetter': return letters(n).toUpperCase();
      case 'lowerRoman': return roman(n); case 'upperRoman': return roman(n).toUpperCase();
      case 'decimalZero': return String(n).padStart(2, '0'); case 'ordinal': return ordinal(n);
      case 'none': return ''; case 'chineseCounting': case 'ideographDigital': return String(n);
      default: return String(n);
    }
  };
  const bulletChar = t => { if (!t) return '•'; const c = t.codePointAt(0); if (c >= 0xF000 && c <= 0xF0FF) return ({ 0xF0A7: '▪', 0xF0D8: '➢', 0xF0FC: '✓', 0xF076: '❖', 0xF0B7: '•', 0xF06F: 'o', 0xF0A8: '◦' })[c] || '•'; return t; };

  /* ---------------- property readers ---------------- */
  function readRPr(rPr, theme) {
    const o = {}; if (!rPr) return o;
    for (const e of rPr.children) {
      const n = e.localName;
      if (n === 'b') o.b = onOff(e); else if (n === 'i') o.i = onOff(e);
      else if (n === 'u') o.u = !['none', '0'].includes(wa(e, 'val') || 'single');
      else if (n === 'strike' || n === 'dstrike') o.s = onOff(e);
      else if (n === 'caps' || n === 'smallCaps') o.caps = onOff(e);
      else if (n === 'vanish') o.hidden = onOff(e);
      else if (n === 'sz') o.size = +wa(e, 'val') / 2;
      else if (n === 'color') { const v = wa(e, 'val'); const tc = wa(e, 'themeColor'); const c = v && v !== 'auto' ? hexRgb(v) : tc && theme[tc] ? hexRgb(theme[tc]) : null; if (c) o.color = c; else if (v === 'auto') o.color = null; }
      else if (n === 'rFonts') { const f = wa(e, 'ascii') || wa(e, 'hAnsi') || (wa(e, 'asciiTheme') ? theme[/major/.test(wa(e, 'asciiTheme')) ? '_major' : '_minor'] : null); const fm = famOf(f); if (fm) o.fam = fm; }
      else if (n === 'vertAlign') { const v = wa(e, 'val'); o.va = v === 'superscript' ? 'sup' : v === 'subscript' ? 'sub' : null; }
      else if (n === 'highlight') { const c = HL[wa(e, 'val')]; o.bg = c || null; }
      else if (n === 'shd') { const f = wa(e, 'fill'); if (f && f !== 'auto') o.bg = hexRgb(f); }
      else if (n === 'rStyle') o.rStyle = wa(e, 'val');
    }
    return o;
  }
  const border = e => { if (!e) return undefined; const v = wa(e, 'val'); if (!v || v === 'none' || v === 'nil') return null; const sz = +(wa(e, 'sz') || 4) / 8; const c = wa(e, 'color'); return { w: Math.max(0.25, v === 'double' ? sz * 2.5 : sz), c: c && c !== 'auto' ? hexRgb(c) || [0, 0, 0] : [0, 0, 0] }; };
  function readPPr(pPr) {
    const o = {}; if (!pPr) return o;
    for (const e of pPr.children) {
      const n = e.localName;
      if (n === 'jc') { const v = wa(e, 'val'); o.align = v === 'center' ? 'center' : v === 'right' || v === 'end' ? 'right' : v === 'both' || v === 'distribute' ? 'justify' : 'left'; }
      else if (n === 'spacing') {
        if (wa(e, 'before') != null) o.before = tw(wa(e, 'before')); if (wa(e, 'after') != null) o.after = tw(wa(e, 'after'));
        if (wa(e, 'beforeAutospacing') === '1') o.before = 14; if (wa(e, 'afterAutospacing') === '1') o.after = 14;
        const line = wa(e, 'line'); if (line != null) { const rule = wa(e, 'lineRule') || 'auto'; o.line = rule === 'auto' ? { mult: +line / 240 } : rule === 'exact' ? { exact: +line / 20 } : { atLeast: +line / 20 }; }
      }
      else if (n === 'ind') {
        const l = wa(e, 'left') ?? wa(e, 'start'), r = wa(e, 'right') ?? wa(e, 'end'), f = wa(e, 'firstLine'), hg = wa(e, 'hanging');
        if (l != null) o.indL = tw(l); if (r != null) o.indR = tw(r); if (hg != null) o.first = -tw(hg); else if (f != null) o.first = tw(f);
      }
      else if (n === 'numPr') { const id = wa(kid(e, 'numId'), 'val'); if (id != null) o.numId = id; const lv = wa(kid(e, 'ilvl'), 'val'); if (lv != null) o.ilvl = +lv; }
      else if (n === 'pageBreakBefore') o.pageBreakBefore = onOff(e);
      else if (n === 'contextualSpacing') o.ctxSp = onOff(e);
      else if (n === 'shd') { const f = wa(e, 'fill'); if (f && f !== 'auto') o.shade = hexRgb(f); }
      else if (n === 'pBdr') { const t = border(kid(e, 'top')), b = border(kid(e, 'bottom')); if (t !== undefined) o.bTop = t; if (b !== undefined) o.bBottom = b; }
      else if (n === 'tabs') { o.tabs = kids(e, 'tab').filter(t => wa(t, 'val') !== 'clear').map(t => ({ pos: tw(wa(t, 'pos')), align: ({ center: 'center', right: 'right', end: 'right', decimal: 'right' })[wa(t, 'val')] || 'left' })).sort((a, b) => a.pos - b.pos); }
      else if (n === 'outlineLvl') o.outline = +wa(e, 'val');
      else if (n === 'bidi') o.bidi = onOff(e);
    }
    return o;
  }
  const merge = (...xs) => Object.assign({}, ...xs.filter(Boolean));

  /* ---------------- main converter ---------------- */
  P.docxToBlocks = async bytes => {
    const ff = await h.vendor('fflate'); const zip = ff.unzipSync(bytes);
    const dec = p => zip[p] ? xml(new TextDecoder().decode(zip[p])) : null;
    const docX = dec('word/document.xml'); if (!docX) throw new Error('This does not look like a Word .docx file.');
    const warnings = new Set();
    /* theme colours + fonts */
    const theme = {};
    const docRels = relsOf(zip, 'word/document.xml');
    const themeRel = Object.values(docRels).find(r => /theme$/.test(r.type));
    const th = themeRel ? dec(themeRel.target) : null;
    if (th) {
      const cs = desc(th, 'clrScheme')[0]; if (cs) for (const c of cs.children) { const v = kid(c, 'srgbClr') ? kid(c, 'srgbClr').getAttribute('val') : kid(c, 'sysClr') ? kid(c, 'sysClr').getAttribute('lastClr') : null; if (v) theme[c.localName] = v; }
      Object.assign(theme, { text1: theme.dk1, text2: theme.dk2, background1: theme.lt1, background2: theme.lt2, dark1: theme.dk1, light1: theme.lt1, dark2: theme.dk2, light2: theme.lt2, hyperlink: theme.hlink });
      const maj = desc(th, 'majorFont')[0], min = desc(th, 'minorFont')[0];
      theme._major = maj && kid(maj, 'latin') ? kid(maj, 'latin').getAttribute('typeface') : null; theme._minor = min && kid(min, 'latin') ? kid(min, 'latin').getAttribute('typeface') : null;
    }
    /* styles */
    const stX = dec('word/styles.xml'); const styles = {}; let defR = {}, defP = {}; let defParaStyle = null, defTableStyle = null;
    if (stX) {
      const dd = desc(stX, 'docDefaults')[0];
      if (dd) { defR = readRPr(desc(dd, 'rPr')[0], theme); defP = readPPr(desc(dd, 'pPr')[0]); }
      for (const s of desc(stX, 'style')) {
        const id = wa(s, 'styleId'); const type = wa(s, 'type');
        const tcond = {}; for (const c of kids(s, 'tblStylePr')) tcond[wa(c, 'type')] = { r: readRPr(kid(c, 'rPr'), theme), tc: kid(c, 'tcPr') };
        styles[id] = { id, type, name: (wa(kid(s, 'name'), 'val') || '').toLowerCase(), based: wa(kid(s, 'basedOn'), 'val'), p: readPPr(kid(s, 'pPr')), r: readRPr(kid(s, 'rPr'), theme), tbl: kid(s, 'tblPr'), tc: kid(s, 'tcPr'), cond: tcond };
        if (wa(s, 'default') === '1' && type === 'paragraph') defParaStyle = id;
        if (wa(s, 'default') === '1' && type === 'table') defTableStyle = id;
      }
    }
    const resolved = {};
    const style = id => {
      if (!id || !styles[id]) return { p: {}, r: {}, name: '', chain: [] };
      if (resolved[id]) return resolved[id];
      resolved[id] = { p: {}, r: {}, name: '', chain: [] }; // cycle guard
      const s = styles[id]; const base = s.based ? style(s.based) : { p: {}, r: {}, chain: [] };
      const out = { id, p: merge(base.p, s.p), r: merge(base.r, s.r), name: s.name, chain: [...base.chain, s] };
      const m = /^heading (\d)$/.exec(s.name); if (m && out.p.outline == null) out.p.outline = +m[1] - 1;
      return (resolved[id] = out);
    };
    /* numbering */
    const numX = dec('word/numbering.xml'); const abs = {}, nums = {};
    if (numX) {
      for (const a of desc(numX, 'abstractNum')) { const lv = {}; for (const l of kids(a, 'lvl')) lv[+wa(l, 'ilvl')] = { start: +(wa(kid(l, 'start'), 'val') ?? 1), fmt: wa(kid(l, 'numFmt'), 'val') || 'decimal', text: wa(kid(l, 'lvlText'), 'val') ?? '', p: readPPr(kid(l, 'pPr')), r: readRPr(kid(l, 'rPr'), theme), suff: wa(kid(l, 'suff'), 'val') }; abs[wa(a, 'abstractNumId')] = { lv, link: wa(kid(a, 'numStyleLink'), 'val') }; }
      for (const n of desc(numX, 'num')) { const ov = {}; for (const o of kids(n, 'lvlOverride')) { const so = kid(o, 'startOverride'); if (so) ov[+wa(o, 'ilvl')] = +wa(so, 'val'); } nums[wa(n, 'numId')] = { abs: wa(kid(n, 'abstractNumId'), 'val'), ov }; }
    }
    const counters = {};
    const numberFor = (numId, ilvl) => {
      const n = nums[numId]; if (!n || numId === '0') return null; const a = abs[n.abs]; if (!a) return null;
      const lv = a.lv[ilvl] || a.lv[0]; if (!lv) return null;
      const key = n.abs; const c = counters[key] || (counters[key] = { vals: [], seen: new Set() });
      for (let k = 0; k <= ilvl; k++) if (c.vals[k] == null) c.vals[k] = ((n.ov[k] ?? (a.lv[k] ? a.lv[k].start : 1))) - 1;
      if (!c.seen.has(numId + ':' + ilvl) && n.ov[ilvl] != null) c.vals[ilvl] = n.ov[ilvl] - 1;
      c.seen.add(numId + ':' + ilvl);
      c.vals[ilvl]++; c.vals.length = ilvl + 1;
      let text = lv.fmt === 'bullet' ? bulletChar(lv.text) : lv.text.replace(/%(\d)/g, (_, d) => { const k = +d - 1; const l2 = a.lv[k] || lv; return fmtNum(c.vals[k] ?? l2.start, k === ilvl ? lv.fmt : l2.fmt); });
      return { text, p: lv.p, r: lv.r, bullet: lv.fmt === 'bullet' };
    };
    const settings = dec('word/settings.xml');
    const evenOdd = !!(settings && desc(settings, 'evenAndOddHeaders')[0] && onOff(desc(settings, 'evenAndOddHeaders')[0]));

    /* images */
    const imgCache = {};
    const imageData = async (path) => {
      if (imgCache[path] !== undefined) return imgCache[path];
      const data = zip[path]; if (!data) return (imgCache[path] = null);
      const mime = mimeOf(path, data);
      if (mime === 'image/png') return (imgCache[path] = { bytes: data, type: 'png' });
      if (mime === 'image/jpeg') return (imgCache[path] = { bytes: data, type: 'jpg' });
      if (mime === 'image/x-emf' || mime === 'image/tiff') { warnings.add('Some pictures use old Windows formats (EMF/WMF/TIFF) that browsers can’t draw; a labelled box marks where they go.'); return (imgCache[path] = { unsupported: path.split('.').pop().toUpperCase() }); }
      try { const im = await h.loadImage(new Blob([data], { type: mime })); const { c, ctx } = h.canvas(im.naturalWidth || 400, im.naturalHeight || 300); ctx.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(im.src); return (imgCache[path] = { bytes: new Uint8Array(await (await h.toBlob(c, 'image/png')).arrayBuffer()), type: 'png' }); }
      catch { warnings.add('A picture could not be read and was skipped.'); return (imgCache[path] = null); }
    };
    const chartTitle = (rels, gd) => {
      const ch = desc(gd, 'chart')[0]; const r = ch && rels[rid(ch)]; const cx = r && dec(r.target); if (!cx) return 'Chart';
      const t = desc(cx, 'title')[0]; const txt = t ? desc(t, 't').map(x => x.textContent).join('') : '';
      return 'Chart' + (txt ? ': ' + txt : '');
    };

    /* ---------- part parser (document body, header, footer, text box) ---------- */
    async function parseBody(node, ctx) {
      const out = [];
      for (const c of node.children) {
        const n = c.localName;
        if (n === 'p') out.push(...await para(c, ctx));
        else if (n === 'tbl') out.push(...await table(c, ctx));
        else if (n === 'sdt') out.push(...await parseBody(kid(c, 'sdtContent') || c, ctx));
        else if (n === 'customXml' || n === 'ins' || n === 'moveTo') out.push(...await parseBody(c, ctx));
        else if (n === 'AlternateContent') { const ch = kid(c, 'Choice') || kid(c, 'Fallback'); if (ch) out.push(...await parseBody(ch, ctx)); }
      }
      // contextual spacing: no space between paragraphs of the same style
      for (let i = 0; i < out.length; i++) {
        const b = out[i]; if (!b.ctxSp) continue;
        const nx = out[i + 1], pv = out[i - 1];
        if (nx && nx.styleId === b.styleId) b.spaceAfter = 0;
        if (pv && pv.styleId === b.styleId) b.spaceBefore = 0;
      }
      return out;
    }

    async function drawingBlock(dr, ctx, runStyle) {
      // dr: w:drawing element
      const anchor = kid(dr, 'anchor'), inline = kid(dr, 'inline'); const box = anchor || inline; if (!box) return null;
      const ext = kid(box, 'extent'); let wPt = ext ? +ext.getAttribute('cx') / EMU : 100, hPt = ext ? +ext.getAttribute('cy') / EMU : 80;
      const gd = desc(box, 'graphicData')[0]; const uri = gd ? gd.getAttribute('uri') || '' : '';
      const xfrm = desc(box, 'xfrm')[0]; const rot = xfrm && xfrm.getAttribute('rot') ? +xfrm.getAttribute('rot') / 60000 : 0;
      let item = null;
      if (/picture/.test(uri) || desc(gd, 'blip').length && !/wordprocessingShape|chart|diagram/.test(uri)) {
        const blip = desc(gd, 'blip')[0]; const r = blip && ctx.rels[rid(blip)];
        const d = r && !r.ext ? await imageData(r.target) : null;
        if (d && d.unsupported) item = { kind: 'placeholder', blocks: [{ t: 'p', runs: [{ text: `[${d.unsupported} picture]`, i: true, size: 8, color: [.4, .4, .45] }], spaceAfter: 0 }] };
        else if (d) item = { kind: 'img', bytes: d.bytes, type: d.type };
        else if (r && r.ext) item = { kind: 'placeholder', blocks: [{ t: 'p', runs: [{ text: '[linked picture]', i: true, size: 8 }], spaceAfter: 0 }] };
      } else if (/wordprocessingShape/.test(uri)) {
        const wsp = desc(gd, 'wsp')[0]; const sp = wsp && kid(wsp, 'spPr');
        const fillE = sp && kid(sp, 'solidFill'); const lnE = sp && kid(sp, 'ln');
        const colorOfFill = f => { if (!f) return null; const s = kid(f, 'srgbClr'); if (s) return hexRgb(s.getAttribute('val')); const sc = kid(f, 'schemeClr'); if (sc) { const v = sc.getAttribute('val'); return hexRgb(theme[{ tx1: 'dk1', bg1: 'lt1', tx2: 'dk2', bg2: 'lt2' }[v] || v]); } return null; };
        const fill = colorOfFill(fillE); const stroke = lnE && !kid(lnE, 'noFill') ? colorOfFill(kid(lnE, 'solidFill')) || (kid(lnE, 'solidFill') ? [0, 0, 0] : null) : null;
        const txb = desc(wsp, 'txbxContent')[0];
        const bp = wsp && kid(wsp, 'bodyPr'); const ins = (k, d) => bp && bp.getAttribute(k) != null ? +bp.getAttribute(k) / EMU : d;
        item = { kind: 'box', fill, stroke, sw: lnE && lnE.getAttribute('w') ? +lnE.getAttribute('w') / EMU : 0.75, blocks: txb ? await parseBody(txb, ctx) : [], pad: ins('lIns', 7.2), padT: ins('tIns', 3.6) };
      } else if (/chart/.test(uri)) {
        item = { kind: 'placeholder', blocks: [{ t: 'p', runs: [{ text: chartTitle(ctx.rels, gd), b: true, size: 10, color: [.35, .33, .45] }, { text: '\n(chart: open the original file to see it drawn)', size: 8, color: [.45, .45, .5] }], align: 'center', spaceAfter: 0 }] };
        warnings.add('Charts are shown as labelled boxes (the chart drawing itself is not rendered).');
      } else if (/diagram/.test(uri)) {
        item = { kind: 'placeholder', blocks: [{ t: 'p', runs: [{ text: 'SmartArt diagram', b: true, size: 10, color: [.35, .33, .45] }], align: 'center', spaceAfter: 0 }] };
        warnings.add('SmartArt diagrams are shown as labelled boxes.');
      } else if (/wordprocessingGroup|wordprocessingCanvas/.test(uri)) {
        const blips = desc(gd, 'blip'); const r = blips[0] && ctx.rels[rid(blips[0])]; const d = r && await imageData(r.target);
        item = d && !d.unsupported ? { kind: 'img', bytes: d.bytes, type: d.type } : { kind: 'placeholder', blocks: [{ t: 'p', runs: [{ text: 'Drawing', i: true, size: 9 }], align: 'center', spaceAfter: 0 }] };
        if (blips.length > 1 || !d) warnings.add('Grouped drawings are simplified.');
      }
      if (!item) return null;
      if (inline) return item.kind === 'img' ? { t: 'img', bytes: item.bytes, type: item.type, wPt, hPt } : { t: 'float', ...item, w: wPt, h: hPt, relX: 'column', alignX: 'left', relY: 'paragraph', y: 0, wrap: 'topBottom', pre: true, rot };
      // anchored
      const posH = kid(anchor, 'positionH'), posV = kid(anchor, 'positionV');
      const off = e => e && kid(e, 'posOffset') ? +kid(e, 'posOffset').textContent / EMU : 0;
      const al = e => e && kid(e, 'align') ? kid(e, 'align').textContent : null;
      const relX = posH ? posH.getAttribute('relativeFrom') : 'column', relY = posV ? posV.getAttribute('relativeFrom') : 'paragraph';
      const wrapE = [...anchor.children].find(e => /^wrap/.test(e.localName));
      const wrap = !wrapE || wrapE.localName === 'wrapNone' ? 'none' : wrapE.localName === 'wrapTopAndBottom' ? 'topBottom' : 'square';
      const behind = anchor.getAttribute('behindDoc') === '1';
      const relXn = relX === 'page' || relX === 'leftMargin' || relX === 'rightMargin' ? 'page' : 'margin';
      const relYn = relY === 'page' || relY === 'topMargin' || relY === 'bottomMargin' ? 'page' : relY === 'margin' ? 'margin' : 'paragraph';
      const alignX = al(posH) === 'inside' ? 'left' : al(posH) === 'outside' ? 'right' : al(posH);
      return { t: 'float', ...item, w: wPt, h: hPt, relX: relXn, x: off(posH), alignX, relY: relYn, y: off(posV), alignY: al(posV), wrap: behind ? 'none' : wrap, pre: relYn === 'paragraph' && !behind && (wrap === 'square' || (wrap === 'topBottom' && off(posV) < 12)), rot };
    }
    async function vmlBlock(pict, ctx) {
      const shape = [...pict.getElementsByTagName('*')].find(e => ['shape', 'rect', 'roundrect', 'oval'].includes(e.localName)); if (!shape) return null;
      const st = {}; (shape.getAttribute('style') || '').split(';').forEach(kv => { const [k, v] = kv.split(':'); if (k && v) st[k.trim()] = v.trim(); });
      const pt = v => { if (!v) return 0; const m = /^(-?[\d.]+)(pt|in|px|mm|cm)?$/.exec(v); if (!m) return 0; const n = +m[1]; return m[2] === 'in' ? n * 72 : m[2] === 'px' ? n * 0.75 : m[2] === 'mm' ? n * 72 / 25.4 : m[2] === 'cm' ? n * 72 / 2.54 : n; };
      const w = pt(st.width) || 100, hh = pt(st.height) || 60;
      const im = desc(shape, 'imagedata')[0];
      if (im) { const r = ctx.rels[rid(im)]; const d = r && await imageData(r.target); if (d && !d.unsupported) return st.position === 'absolute' ? { t: 'float', kind: 'img', bytes: d.bytes, type: d.type, w, h: hh, relX: 'margin', x: pt(st['margin-left']), relY: 'paragraph', y: pt(st['margin-top']), wrap: 'topBottom', pre: true } : { t: 'img', bytes: d.bytes, type: d.type, wPt: w, hPt: hh }; return null; }
      const tb = desc(shape, 'txbxContent')[0];
      if (tb) { const fc = shape.getAttribute('fillcolor'); const sc = shape.getAttribute('strokecolor'); return { t: 'float', kind: 'box', fill: fc ? parseColor(fc.replace(/\s.*$/, '')) : null, stroke: shape.getAttribute('stroked') === 'f' ? null : (sc ? parseColor(sc.replace(/\s.*$/, '')) : [0, 0, 0]), blocks: await parseBody(tb, ctx), w, h: hh, relX: 'margin', x: pt(st['margin-left']), relY: 'paragraph', y: pt(st['margin-top']), wrap: 'topBottom', pre: true }; }
      return null;
    }

    async function para(p, ctx) {
      const pPrE = kid(p, 'pPr'); const direct = readPPr(pPrE);
      const sid = wa(kid(pPrE, 'pStyle'), 'val') || defParaStyle; const st = style(sid);
      const normal = !sid || sid === defParaStyle;
      let pp = normal ? merge(defP, st.p, ctx.tableP) : merge(defP, ctx.tableP, st.p);
      const numId = direct.numId ?? pp.numId, ilvl = direct.ilvl ?? pp.ilvl ?? 0;
      const num = numId != null && !ctx.noNum ? numberFor(numId, ilvl) : null;
      if (num) pp = merge(pp, num.p);
      pp = merge(pp, direct);
      const baseR = normal ? merge(defR, st.r, ctx.tableR) : merge(defR, ctx.tableR, st.r);
      if (baseR.size == null) baseR.size = 10;
      /* walk runs */
      const segs = []; let runs = []; const pre = [], post = [];
      const flushRuns = () => { if (runs.length) segs.push({ runs }); runs = []; };
      const field = { stack: [] };
      const addText = (text, rp, link) => { if (!text) return; const top = field.stack[field.stack.length - 1]; if (top && top.skip) return; const lk = link || (top && top.link) || null; runs.push({ text, ...rp, link: lk, color: lk && !rp.color ? [0.02, 0.39, 0.76] : rp.color, u: rp.u || !!lk }); };
      const runProps = r => { const rPr = kid(r, 'rPr'); const d = readRPr(rPr, theme); const rs = d.rStyle ? style(d.rStyle).r : {}; const o = merge(baseR, rs, d); delete o.rStyle; return o; };
      async function walkRun(r, link) {
        const rp = runProps(r); if (rp.hidden) return;
        for (const c of r.children) {
          const n = c.localName;
          if (n === 't') addText(c.textContent, rp, link);
          else if (n === 'tab' || n === 'ptab') addText('\t', rp, link);
          else if (n === 'br') { const ty = wa(c, 'type'); if (ty === 'page') { flushRuns(); segs.push({ pagebreak: true }); } else addText('\n', rp, link); }
          else if (n === 'cr') addText('\n', rp, link);
          else if (n === 'noBreakHyphen') addText('-', rp, link);
          else if (n === 'sym') { const ch = parseInt(wa(c, 'char') || '2022', 16); addText(bulletChar(String.fromCodePoint(ch >= 0xF000 ? ch : ch)), rp, link); }
          else if (n === 'fldChar') {
            const ty = wa(c, 'fldCharType');
            if (ty === 'begin') field.stack.push({ instr: '', skip: false });
            else if (ty === 'separate') { const top = field.stack[field.stack.length - 1]; if (top) { const ins = top.instr.trim(); const m = /^(PAGE|NUMPAGES|SECTIONPAGES)\b/i.exec(ins); if (m) { runs.push({ ...rp, text: '0', field: m[1].toUpperCase() === 'PAGE' ? 'PAGE' : 'NUMPAGES' }); top.done = true; top.skip = true; } const hm = /^HYPERLINK\s+"([^"]+)"/i.exec(ins); if (hm) top.link = hm[1]; } }
            else if (ty === 'end') { const top = field.stack.pop(); if (top && !top.done) { const m = /^(PAGE|NUMPAGES)\b/i.exec(top.instr.trim()); if (m) runs.push({ ...rp, text: '0', field: m[1].toUpperCase() }); } }
          }
          else if (n === 'instrText') { const top = field.stack[field.stack.length - 1]; if (top) top.instr += c.textContent; }
          else if (n === 'drawing') { const b = await drawingBlock(c, ctx, rp); if (b) { if (b.t === 'img') { flushRuns(); segs.push({ img: b }); } else (b.pre ? pre : post).push(b); } }
          else if (n === 'pict' || n === 'object') { const b = await vmlBlock(c, ctx); if (b) { if (b.t === 'img') { flushRuns(); segs.push({ img: b }); } else (b.pre ? pre : post).push(b); } }
          else if (n === 'AlternateContent') {
            const choice = kid(c, 'Choice'), fb = kid(c, 'Fallback');
            const useFb = fb && choice && desc(choice, 'graphicData').some(g => /chart|diagram/.test(g.getAttribute('uri') || '')) && (desc(fb, 'imagedata').length || desc(fb, 'blip').length);
            const pick = useFb ? fb : (choice || fb); if (pick) await walkRun(pick, link);
          }
          else if (n === 'footnoteReference' || n === 'endnoteReference') { ctx.notes = (ctx.notes || 0) + 1; runs.push({ ...rp, text: String(ctx.notes), va: 'sup' }); }
        }
      }
      async function walkInline(node, link) {
        for (const c of node.children) {
          const n = c.localName;
          if (n === 'r') await walkRun(c, link);
          else if (n === 'hyperlink') { const r = ctx.rels[rid(c)]; await walkInline(c, r && r.ext ? r.target : link); }
          else if (n === 'fldSimple') { const ins = (wa(c, 'instr') || '').trim(); const m = /^(PAGE|NUMPAGES|SECTIONPAGES)\b/i.exec(ins); if (m) { const r0 = kid(c, 'r'); runs.push({ ...(r0 ? runProps(r0) : baseR), text: '0', field: m[1].toUpperCase() === 'PAGE' ? 'PAGE' : 'NUMPAGES' }); } else { const hm = /^HYPERLINK\s+"([^"]+)"/i.exec(ins); await walkInline(c, hm ? hm[1] : link); } }
          else if (['ins', 'smartTag', 'customXml', 'moveTo', 'bdo', 'dir'].includes(n)) await walkInline(c, link);
          else if (n === 'sdt') await walkInline(kid(c, 'sdtContent') || c, link);
          else if (n === 'AlternateContent') { const ch = kid(c, 'Choice') || kid(c, 'Fallback'); if (ch) await walkInline(ch, link); }
        }
      }
      await walkInline(p, null); flushRuns();
      /* build blocks */
      const out = [];
      if (pp.pageBreakBefore && !ctx.fixed) out.push({ t: 'pagebreak' });
      out.push(...pre);
      const lh = pp.line ? (pp.line.mult ? { mult: pp.line.mult * 1.17 } : pp.line) : { mult: 1.17 };
      const mk = { t: 'p', align: pp.bidi && (!pp.align || pp.align === 'left') ? 'right' : pp.align || 'left', spaceBefore: pp.before || 0, spaceAfter: pp.after || 0, lh, indL: pp.indL || 0, indR: pp.indR || 0, firstLine: pp.first || 0, shade: pp.shade, borderTop: pp.bTop, borderBottom: pp.bBottom, styleId: sid, ctxSp: pp.ctxSp };
      let marker = num ? { text: num.text, style: merge(baseR, num.r) } : null;
      if (marker && num.bullet && !num.text) marker = null;
      const textSegs = segs.filter(s => s.runs);
      if (!segs.length) out.push({ ...mk, runs: [{ text: ' ', ...baseR }], marker });
      let first = true;
      for (const s of segs) {
        if (s.pagebreak) { if (!ctx.fixed) out.push({ t: 'pagebreak' }); first = false; continue; }
        if (s.img) { out.push({ ...s.img, align: mk.align, indL: mk.indL, spaceAfter: s === segs[segs.length - 1] ? mk.spaceAfter : 2 }); first = false; continue; }
        if (!s.runs.some(r => r.text.trim() || r.field) && segs.length > 1) continue;
        const tabbed = s.runs.some(r => r.text.includes('\t')) && pp.tabs && pp.tabs.length;
        const b = { ...mk, runs: s.runs, marker: first ? marker : null, spaceBefore: first ? mk.spaceBefore : 0, spaceAfter: s === textSegs[textSegs.length - 1] ? mk.spaceAfter : 0 };
        if (tabbed) { b.t = 'tabline'; b.tabs = pp.tabs; }
        out.push(b); first = false;
      }
      out.push(...post);
      return out;
    }

    async function table(t, ctx) {
      const tblPr = kid(t, 'tblPr'); const sid = wa(kid(tblPr, 'tblStyle'), 'val') || defTableStyle; const tst = sid && styles[sid] ? styles[sid] : null;
      const chain = []; let s = tst; let guard = 0; while (s && guard++ < 6) { chain.unshift(s); s = styles[s.based]; }
      const bset = {}; const readB = pr => { const bd = pr && kid(pr, 'tblBorders'); if (!bd) return; for (const k of ['top', 'left', 'bottom', 'right', 'insideH', 'insideV', 'start', 'end']) { const b = border(kid(bd, k)); if (b !== undefined) bset[k === 'start' ? 'left' : k === 'end' ? 'right' : k] = b; } };
      chain.forEach(x => readB(x.tbl)); readB(tblPr);
      const look = kid(tblPr, 'tblLook'); const lookVal = look ? parseInt(wa(look, 'val') || '0', 16) : 0x4A0;
      const firstRowOn = look ? (wa(look, 'firstRow') != null ? wa(look, 'firstRow') === '1' : !!(lookVal & 0x20)) : true;
      const bandOn = look ? (wa(look, 'noHBand') != null ? wa(look, 'noHBand') !== '1' : !(lookVal & 0x200)) : true;
      const cond = Object.assign({}, ...chain.map(x => x.cond));
      const shdOf = tcPr => { const e = tcPr && kid(tcPr, 'shd'); const f = e && wa(e, 'fill'); return f && f !== 'auto' ? hexRgb(f) : null; };
      const cols = kids(kid(t, 'tblGrid'), 'gridCol').map(g => tw(wa(g, 'w')) || 40);
      const jc = wa(kid(tblPr, 'jc'), 'val'); const ind = tw(wa(kid(tblPr, 'tblInd'), 'w')) || 0;
      const trs = kids(t, 'tr'); const rows = [];
      const cellMarB = kid(tblPr, 'tblCellMar'); const padL = cellMarB && kid(cellMarB, 'left') ? tw(wa(kid(cellMarB, 'left'), 'w')) : 5.4;
      const grid = []; // grid[r][c] -> cell
      for (let ri = 0; ri < trs.length; ri++) {
        const tr = trs[ri]; const trPr = kid(tr, 'trPr'); const row = []; let col = 0;
        const hgt = trPr && kid(trPr, 'trHeight') ? tw(wa(kid(trPr, 'trHeight'), 'val')) : 0;
        const isHead = (ri === 0 && firstRowOn && cond.firstRow);
        const band = bandOn && !isHead && cond.band1Horz && ((ri - (firstRowOn && cond.firstRow ? 1 : 0)) % 2 === 0) ? cond.band1Horz : null;
        const condR = isHead ? cond.firstRow.r : band ? band.r : null;
        const condShade = isHead ? shdOf(cond.firstRow.tc) : band ? shdOf(band.tc) : null;
        grid[ri] = [];
        for (const tc of kids(tr, 'tc')) {
          const tcPr = kid(tc, 'tcPr'); const span = +(wa(kid(tcPr, 'gridSpan'), 'val') || 1);
          const vm = kid(tcPr, 'vMerge'); const vcont = vm && (wa(vm, 'val') || 'continue') === 'continue';
          const tcB = kid(tcPr, 'tcBorders'); const lastCol = col + span >= cols.length;
          const side = (k, inner, outer) => { const own = tcB ? border(kid(tcB, k)) ?? (k === 'left' ? border(kid(tcB, 'start')) : k === 'right' ? border(kid(tcB, 'end')) : undefined) : undefined; if (own !== undefined) return own; return outer ? (bset[outer] ?? null) : (bset[inner] ?? null); };
          const borders = { top: side('top', 'insideH', ri === 0 ? 'top' : null), bottom: side('bottom', 'insideH', ri === trs.length - 1 ? 'bottom' : null), left: side('left', 'insideV', col === 0 ? 'left' : null), right: side('right', 'insideV', lastCol ? 'right' : null) };
          const paras = [];
          if (!vcont) {
            const cctx = { ...ctx, fixed: true, tableR: merge(...chain.map(x => x.r), condR), tableP: merge(...chain.map(x => x.p)) };
            const bl = await parseBody(tc, cctx);
            for (const b of bl) {
              if (b.t === 'p' || b.t === 'tabline') { const runs = b.marker ? [{ ...b.marker.style, text: b.marker.text }, ...b.runs] : b.runs; paras.push({ runs: runs.map(r => ({ ...r, text: String(r.text).replace(/\t/g, '  ') })), align: b.align, spaceBefore: b.spaceBefore, spaceAfter: b.spaceAfter, lh: b.lh, indL: b.indL }); }
              else if (b.t === 'img') paras.push({ runs: [{ text: '[picture]', i: true, size: 8 }] });
            }
            if (!paras.length) paras.push({ runs: [{ text: ' ' }] });
          }
          const va = wa(kid(tcPr, 'vAlign'), 'val');
          const cell = { paras, span, fill: shdOf(tcPr) || condShade, borders, vcont, vAlign: va === 'center' ? 'center' : va === 'bottom' ? 'bottom' : 'top' };
          for (let k = 0; k < span; k++) grid[ri][col + k] = cell;
          row.push(cell); col += span;
        }
        row.h = hgt; rows.push(row);
      }
      // vertical merges: hide the lines between merged cells
      for (let ri = 1; ri < grid.length; ri++) for (let c = 0; c < grid[ri].length; c++) { const cell = grid[ri][c]; if (cell && cell.vcont && grid[ri - 1][c]) { grid[ri - 1][c].borders.bottom = null; cell.borders.top = null; cell.fill = cell.fill || grid[ri - 1][c].fill; } }
      return [{ t: 'table', rows, cols: cols.length ? cols : null, borders: null, align: jc === 'center' ? 'center' : jc === 'right' || jc === 'end' ? 'right' : 'left', indL: ind, pad: Math.min(8, padL || 5.4), padV: 1, spaceBefore: 2, spaceAfter: 6 }];
    }

    /* ---------- sections ---------- */
    const body = desc(docX, 'body')[0];
    const secOf = async (sp, prev) => {
      const pg = kid(sp, 'pgSz'), mar = kid(sp, 'pgMar');
      let W = tw(wa(pg, 'w')) || (prev ? prev.size[0] : 612), H = tw(wa(pg, 'h')) || (prev ? prev.size[1] : 792);
      if (wa(pg, 'orient') === 'landscape' && H > W) [W, H] = [H, W];
      const m = k => { const v = tw(wa(mar, k)); return v == null ? null : Math.abs(v); };
      const margin = { t: m('top') ?? 72, r: m('right') ?? 72, b: m('bottom') ?? 72, l: (m('left') ?? 72) + (m('gutter') || 0) };
      const out = { t: 'section', size: [W, H], margin, headerDist: m('header') ?? 36, footerDist: m('footer') ?? 36, titlePg: onOff(kid(sp, 'titlePg')), evenOdd, header: { ...(prev ? prev.header : {}) }, footer: { ...(prev ? prev.footer : {}) }, newPage: !['continuous'].includes(wa(kid(sp, 'type'), 'val')) };
      for (const kind of ['header', 'footer']) {
        for (const ref of kids(sp, kind + 'Reference')) {
          const r = docRels[rid(ref)]; const part = r && dec(r.target); if (!part) continue;
          const ctx = { rels: relsOf(zip, r.target), fixed: true, noNum: false };
          out[kind][wa(ref, 'type') || 'default'] = await parseBody(part.documentElement, ctx);
        }
      }
      return out;
    };
    // split body into sections
    const groups = []; let cur = [];
    for (const c of body.children) {
      if (c.localName === 'sectPr') continue;
      cur.push(c);
      const sp = c.localName === 'p' && kid(kid(c, 'pPr'), 'sectPr');
      if (sp) { groups.push({ nodes: cur, sp }); cur = []; }
    }
    groups.push({ nodes: cur, sp: kid(body, 'sectPr') });
    const blocks = []; let prevSec = null; let hfText = '';
    const mainCtx = { rels: docRels };
    for (let gi = 0; gi < groups.length; gi++) {
      const g = groups[gi];
      const sec = await secOf(g.sp, prevSec); if (gi === 0) sec.newPage = true; prevSec = sec;
      hfText += P.blocksText([sec.header, sec.footer]);
      blocks.push(sec);
      const holder = { children: g.nodes };
      blocks.push(...await parseBody(holder, mainCtx));
    }
    const core = dec('docProps/core.xml'); const title = core && desc(core, 'title')[0] ? desc(core, 'title')[0].textContent : '';
    if (Object.keys(nums).length === 0 && desc(docX, 'numPr').length) warnings.add('List numbering definitions are missing; lists show without numbers.');
    return { blocks, title, warnings: [...warnings], hfText, base: defR.size || 10, fam: defR.fam || famOf(theme._minor) || 'sans' };
  };

  P.docxToPdf = async bytes => {
    const r = await P.docxToBlocks(bytes);
    const L = await P.lib(); const doc = await L.PDFDocument.create();
    if (r.title) doc.setTitle(r.title);
    doc.setCreator("Mr. Morris' Magic Site"); doc.setProducer('pdf-lib');
    const sec0 = r.blocks.find(b => b.t === 'section') || {};
    const fl = new P.Flow(L, doc, { size: sec0.size || [612, 792], margin: sec0.margin || 72, fam: r.fam, base: r.base, lh: 1.17, color: [0, 0, 0], headerFooter: true, hfText: r.hfText, rules: false });
    await fl.run(r.blocks);
    return { bytes: await doc.save(), pages: doc.getPageCount(), warnings: r.warnings, title: r.title };
  };
})();

/* ============================ PowerPoint (.pptx) ============================ */
(function () {
  'use strict';
  const P = window.MMPDF;
  const h = MM.h;
  const { XNS, xml, kids, kid, desc, relsOf, mimeOf, parseColor } = P.ox;
  const EMU = 12700;
  const rid = n => n ? (n.getAttributeNS(XNS.r, 'embed') || n.getAttributeNS(XNS.r, 'id') || n.getAttribute('r:embed') || n.getAttribute('r:id')) : null;
  const num = (n, a, d = 0) => n && n.getAttribute(a) != null ? +n.getAttribute(a) : d;
  const famOf = name => !name ? null : /courier|consolas|mono|lucida console|menlo/i.test(name) ? 'mono' : /times|cambria|georgia|garamond|book antiqua|palatino|serif|century|minion|baskerville|constantia/i.test(name) && !/sans/i.test(name) ? 'serif' : 'sans';
  const WINGDINGS = { 'Ø': '➢', '§': '▪', 'ü': '✓', 'q': '❑', 'v': '❖', 'n': '■', 'l': '●', 'o': '❍', 'Ü': '•', 'à': '→', 'è': '➔', 'ª': '•' };

  /* preset geometry -> SVG path in a w x h box (y down) */
  function presetPath(prst, w, hh, adj) {
    const a = (k, d) => (adj[k] ?? d) / 100000; const ss = Math.min(w, hh);
    const E = (cx, cy, rx, ry) => { const k = 0.5523; return `M${cx - rx} ${cy} C${cx - rx} ${cy - ry * k} ${cx - rx * k} ${cy - ry} ${cx} ${cy - ry} C${cx + rx * k} ${cy - ry} ${cx + rx} ${cy - ry * k} ${cx + rx} ${cy} C${cx + rx} ${cy + ry * k} ${cx + rx * k} ${cy + ry} ${cx} ${cy + ry} C${cx - rx * k} ${cy + ry} ${cx - rx} ${cy + ry * k} ${cx - rx} ${cy} Z`; };
    const poly = pts => 'M' + pts.map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join(' L') + ' Z';
    switch (prst) {
      case 'rect': case 'flowChartProcess': case 'snip1Rect': return { d: poly([[0, 0], [w, 0], [w, hh], [0, hh]]) };
      case 'roundRect': case 'flowChartAlternateProcess': { const r = ss * a('adj', prst === 'roundRect' ? 16667 : 16667); const k = r * 0.4477; return { d: `M${r} 0 L${w - r} 0 C${w - k} 0 ${w} ${k} ${w} ${r} L${w} ${hh - r} C${w} ${hh - k} ${w - k} ${hh} ${w - r} ${hh} L${r} ${hh} C${k} ${hh} 0 ${hh - k} 0 ${hh - r} L0 ${r} C0 ${k} ${k} 0 ${r} 0 Z` }; }
      case 'ellipse': case 'flowChartConnector': return { d: E(w / 2, hh / 2, w / 2, hh / 2) };
      case 'triangle': case 'flowChartExtract': { const x = w * a('adj', 50000); return { d: poly([[x, 0], [w, hh], [0, hh]]) }; }
      case 'rtTriangle': return { d: poly([[0, 0], [w, hh], [0, hh]]) };
      case 'diamond': case 'flowChartDecision': return { d: poly([[w / 2, 0], [w, hh / 2], [w / 2, hh], [0, hh / 2]]) };
      case 'parallelogram': case 'flowChartInputOutput': { const x = ss * a('adj', 25000); return { d: poly([[x, 0], [w, 0], [w - x, hh], [0, hh]]) }; }
      case 'trapezoid': { const x = ss * a('adj', 25000); return { d: poly([[x, 0], [w - x, 0], [w, hh], [0, hh]]) }; }
      case 'homePlate': { const x = w - ss * a('adj', 50000); return { d: poly([[0, 0], [x, 0], [w, hh / 2], [x, hh], [0, hh]]) }; }
      case 'chevron': { const x = ss * a('adj', 50000); return { d: poly([[0, 0], [w - x, 0], [w, hh / 2], [w - x, hh], [0, hh], [x, hh / 2]]) }; }
      case 'pentagon': return { d: poly([[w / 2, 0], [w, hh * 0.38], [w * 0.81, hh], [w * 0.19, hh], [0, hh * 0.38]]) };
      case 'hexagon': { const x = ss * a('adj', 25000); return { d: poly([[x, 0], [w - x, 0], [w, hh / 2], [w - x, hh], [x, hh], [0, hh / 2]]) }; }
      case 'octagon': { const x = ss * a('adj', 29289); return { d: poly([[x, 0], [w - x, 0], [w, x], [w, hh - x], [w - x, hh], [x, hh], [0, hh - x], [0, x]]) }; }
      case 'plus': case 'mathPlus': { const x = ss * a('adj', 25000); return { d: poly([[x, 0], [w - x, 0], [w - x, x], [w, x], [w, hh - x], [w - x, hh - x], [w - x, hh], [x, hh], [x, hh - x], [0, hh - x], [0, x], [x, x]].map(([px, py]) => [px, py])) }; }
      case 'star5': { const pts = []; for (let i = 0; i < 10; i++) { const ang = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.38 : 1; pts.push([w / 2 + Math.cos(ang) * w / 2 * r, hh * 0.52 + Math.sin(ang) * hh * 0.52 * r]); } return { d: poly(pts) }; }
      case 'rightArrow': case 'leftArrow': case 'upArrow': case 'downArrow': case 'leftRightArrow': {
        const vert = prst === 'upArrow' || prst === 'downArrow'; const L = vert ? hh : w, T = vert ? w : hh;
        const shaft = T * a('adj1', 50000), head = Math.min(L, ss * a('adj2', prst === 'leftRightArrow' ? 50000 : 50000));
        const y0 = (T - shaft) / 2, y1 = (T + shaft) / 2;
        let pts = prst === 'leftRightArrow' ? [[0, T / 2], [head, 0], [head, y0], [L - head, y0], [L - head, 0], [L, T / 2], [L - head, T], [L - head, y1], [head, y1], [head, T]] : [[0, y0], [L - head, y0], [L - head, 0], [L, T / 2], [L - head, T], [L - head, y1], [0, y1]];
        if (prst === 'leftArrow' || prst === 'upArrow') pts = pts.map(([x, y]) => [L - x, y]);
        if (vert) pts = pts.map(([x, y]) => [y, x]);
        return { d: poly(pts) };
      }
      case 'line': case 'straightConnector1': case 'bentConnector2': case 'bentConnector3': case 'curvedConnector3': return { d: `M0 0 L${w} ${hh}`, line: true };
      case 'can': case 'flowChartMagneticDisk': { const ry = Math.min(hh / 2, ss * a('adj', 25000) / 2); return { d: `M0 ${ry} L0 ${hh - ry} C0 ${hh + ry * 0.33} ${w} ${hh + ry * 0.33} ${w} ${hh - ry} L${w} ${ry} ` + E(w / 2, ry, w / 2, ry).replace(/^M[^C]+/, `M0 ${ry} `) }; }
      case 'heart': return { d: `M${w / 2} ${hh * 0.25} C${w / 2} 0 0 0 0 ${hh * 0.3} C0 ${hh * 0.6} ${w / 2} ${hh * 0.8} ${w / 2} ${hh} C${w / 2} ${hh * 0.8} ${w} ${hh * 0.6} ${w} ${hh * 0.3} C${w} 0 ${w / 2} 0 ${w / 2} ${hh * 0.25} Z` };
      case 'wedgeRectCallout': case 'wedgeRoundRectCallout': { const tx = w * (0.5 + a('adj1', -20833)), ty = hh * (0.5 + a('adj2', 62500)); return { d: poly([[0, 0], [w, 0], [w, hh], [w * 0.35, hh], [tx, ty], [w * 0.2, hh], [0, hh]]) }; }
      default: return null;
    }
  }
  /* custom geometry (a:custGeom) -> SVG path */
  function customPath(cg, w, hh) {
    let d = '';
    for (const path of desc(cg, 'path')) {
      const pw = num(path, 'w', 0) || 1, ph = num(path, 'h', 0) || 1; const sx = path.getAttribute('w') ? w / pw : 1 / EMU, sy = path.getAttribute('h') ? hh / ph : 1 / EMU;
      let cx = 0, cy = 0;
      const pt = e => [num(e, 'x') * sx, num(e, 'y') * sy];
      for (const c of path.children) {
        const pts = kids(c, 'pt').map(pt);
        if (c.localName === 'moveTo' && pts[0]) { d += `M${pts[0][0]} ${pts[0][1]} `; [cx, cy] = pts[0]; }
        else if (c.localName === 'lnTo' && pts[0]) { d += `L${pts[0][0]} ${pts[0][1]} `; [cx, cy] = pts[0]; }
        else if (c.localName === 'cubicBezTo' && pts.length === 3) { d += `C${pts.map(p => p.join(' ')).join(' ')} `; [cx, cy] = pts[2]; }
        else if (c.localName === 'quadBezTo' && pts.length === 2) { d += `Q${pts.map(p => p.join(' ')).join(' ')} `; [cx, cy] = pts[1]; }
        else if (c.localName === 'arcTo') {
          const wR = num(c, 'wR') * sx, hR = num(c, 'hR') * sy, st = num(c, 'stAng') / 60000 * Math.PI / 180, sw = num(c, 'swAng') / 60000 * Math.PI / 180;
          const ox = cx - wR * Math.cos(st), oy = cy - hR * Math.sin(st); const n = Math.max(2, Math.ceil(Math.abs(sw) / 0.2));
          for (let i = 1; i <= n; i++) { const t = st + sw * i / n; cx = ox + wR * Math.cos(t); cy = oy + hR * Math.sin(t); d += `L${cx} ${cy} `; }
        }
        else if (c.localName === 'close') d += 'Z ';
      }
    }
    return d.trim() || null;
  }

  P.pptxToPdf = async (bytes, { onProgress } = {}) => {
    const ff = await h.vendor('fflate'); const zip = ff.unzipSync(bytes); const L = await P.lib();
    const dec = p => zip[p] ? xml(new TextDecoder().decode(zip[p])) : null;
    const pres = dec('ppt/presentation.xml'); if (!pres) throw new Error('This does not look like a PowerPoint .pptx file.');
    const sz = desc(pres, 'sldSz')[0]; const SW = num(sz, 'cx', 9144000) / EMU, SH = num(sz, 'cy', 6858000) / EMU;
    const prels = relsOf(zip, 'ppt/presentation.xml');
    const slides = desc(pres, 'sldId').map(s => prels[rid(s)]).filter(Boolean).map(r => r.target);
    if (!slides.length) throw new Error('No slides were found in this file.');
    const defText = desc(pres, 'defaultTextStyle')[0];
    const warnings = new Set();
    const doc = await L.PDFDocument.create();
    // all text, so the right fonts are embedded once
    const allText = Object.keys(zip).filter(k => /^ppt\/(slides|slideLayouts|slideMasters)\/[^/]+\.xml$/.test(k)).map(k => desc(dec(k), 't').map(t => t.textContent).join(' ')).join('\n');
    const fl = new P.Flow(L, doc, { size: [SW, SH], margin: 0, lh: 1.2 });
    await fl.ensureKit(allText);
    const imgCache = {};
    const embedImg = async path => {
      if (imgCache[path] !== undefined) return imgCache[path];
      const data = zip[path]; if (!data) return (imgCache[path] = null);
      const mime = mimeOf(path, data); let img = null;
      try {
        if (mime === 'image/png') img = await doc.embedPng(data); else if (mime === 'image/jpeg') img = await doc.embedJpg(data);
        else if (mime === 'image/x-emf' || mime === 'image/tiff') { warnings.add('Some pictures use EMF/WMF/TIFF formats that browsers can’t draw; a labelled box marks where they go.'); img = 'unsupported'; }
        else { const im = await h.loadImage(new Blob([data], { type: mime })); const { c, ctx } = h.canvas(im.naturalWidth || 800, im.naturalHeight || 600); ctx.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(im.src); img = await doc.embedPng(new Uint8Array(await (await h.toBlob(c, 'image/png')).arrayBuffer())); }
      } catch { warnings.add('A picture could not be read and was skipped.'); }
      return (imgCache[path] = img);
    };
    const tableStyles = dec('ppt/tableStyles.xml');

    for (let si = 0; si < slides.length; si++) {
      onProgress && onProgress(si + 1, slides.length);
      const path = slides[si]; const sd = dec(path); if (!sd) continue; const srels = relsOf(zip, path);
      const layoutRel = Object.values(srels).find(r => /slideLayout$/.test(r.type)); const lay = layoutRel ? dec(layoutRel.target) : null;
      const lrels = layoutRel ? relsOf(zip, layoutRel.target) : {}; const masterRel = Object.values(lrels).find(r => /slideMaster$/.test(r.type)); const mas = masterRel ? dec(masterRel.target) : null;
      const mrels = masterRel ? relsOf(zip, masterRel.target) : {};
      /* theme + colour map */
      const themeRel = Object.values(mrels).find(r => /theme$/.test(r.type)); const th = themeRel ? dec(themeRel.target) : null;
      const theme = {}; if (th) { const cs = desc(th, 'clrScheme')[0]; if (cs) for (const c of cs.children) { const v = kid(c, 'srgbClr') ? kid(c, 'srgbClr').getAttribute('val') : kid(c, 'sysClr') ? kid(c, 'sysClr').getAttribute('lastClr') : null; if (v) theme[c.localName] = v; } }
      const fonts = { major: th && desc(th, 'majorFont')[0] && kid(desc(th, 'majorFont')[0], 'latin') ? kid(desc(th, 'majorFont')[0], 'latin').getAttribute('typeface') : null, minor: th && desc(th, 'minorFont')[0] && kid(desc(th, 'minorFont')[0], 'latin') ? kid(desc(th, 'minorFont')[0], 'latin').getAttribute('typeface') : null };
      const lnStyles = th ? kids(desc(th, 'lnStyleLst')[0], 'ln') : [];
      const cmapEl = mas && desc(mas, 'clrMap')[0]; const cmap = { bg1: 'lt1', tx1: 'dk1', bg2: 'lt2', tx2: 'dk2' };
      if (cmapEl) for (const a of cmapEl.attributes) cmap[a.name] = a.value;
      const ovr = desc(sd, 'clrMapOvr')[0]; const ovm = ovr && desc(ovr, 'overrideClrMapping')[0]; if (ovm) for (const a of ovm.attributes) cmap[a.name] = a.value;
      const clr = (s, ph) => {
        if (!s) return null; let hex;
        const t = s.localName;
        if (t === 'srgbClr') hex = s.getAttribute('val'); else if (t === 'sysClr') hex = s.getAttribute('lastClr') || (s.getAttribute('val') === 'window' ? 'FFFFFF' : '000000');
        else if (t === 'schemeClr') { let v = s.getAttribute('val'); if (v === 'phClr') return ph || null; hex = theme[cmap[v] || v]; }
        else if (t === 'prstClr') hex = ({ black: '000000', white: 'FFFFFF', red: 'FF0000', green: '008000', blue: '0000FF', yellow: 'FFFF00', gray: '808080' })[s.getAttribute('val')] || '000000';
        else if (t === 'scrgbClr') { return { rgb: ['r', 'g', 'b'].map(k => Math.min(1, num(s, k) / 1e5)), alpha: 1 }; }
        if (!hex) return null; let c = parseColor('#' + hex); if (!c) return null;
        for (const m of s.children) {
          const v = num(m, 'val') / 1e5;
          if (m.localName === 'lumMod') c = c.map(x => x * v); else if (m.localName === 'lumOff') c = c.map(x => Math.min(1, x + v));
          else if (m.localName === 'shade') c = c.map(x => x * v); else if (m.localName === 'tint') c = c.map(x => x + (1 - x) * (1 - v));
        }
        const al = kid(s, 'alpha'); return { rgb: c.map(x => Math.max(0, Math.min(1, x))), alpha: al ? num(al, 'val') / 1e5 : 1 };
      };
      const colorIn = (n, ph) => n ? clr([...n.children].find(c => /Clr$/.test(c.localName)), ph) : null;
      const fillOf = (pr, styleRef) => {
        if (pr) {
          for (const c of pr.children) {
            if (c.localName === 'noFill') return { none: true };
            if (c.localName === 'solidFill') return { color: colorIn(c) };
            if (c.localName === 'gradFill') { const gs = desc(c, 'gs').map(g => ({ pos: num(g, 'pos') / 1e5, color: colorIn(g) })).filter(g => g.color); const lin = kid(c, 'lin'); if (gs.length) return { grad: gs, ang: lin ? num(lin, 'ang') / 60000 : 90, color: { rgb: [0, 1, 2].map(i => gs.reduce((a, g) => a + g.color.rgb[i], 0) / gs.length), alpha: 1 } }; }
            if (c.localName === 'blipFill') return { blip: desc(c, 'blip')[0], el: c };
            if (c.localName === 'pattFill') return { color: colorIn(kid(c, 'fgClr')) };
            if (c.localName === 'grpFill') return { grp: true };
          }
        }
        if (styleRef && num(styleRef, 'idx') > 0) return { color: colorIn(styleRef) };
        return null;
      };
      const lineOf = (pr, styleRef) => {
        const ln = pr && kid(pr, 'ln');
        let color = null, w = null, none = false;
        if (ln) { if (kid(ln, 'noFill')) none = true; const sf = kid(ln, 'solidFill'); if (sf) color = colorIn(sf); if (kid(ln, 'gradFill')) color = colorIn(desc(kid(ln, 'gradFill'), 'gs')[0]); if (ln.getAttribute('w')) w = num(ln, 'w') / EMU; }
        if (none) return null;
        if (!color && styleRef && num(styleRef, 'idx') > 0) { color = colorIn(styleRef); if (w == null) { const tl = lnStyles[num(styleRef, 'idx') - 1]; w = tl && tl.getAttribute('w') ? num(tl, 'w') / EMU : 0.75; } }
        if (!color) return null;
        const dash = ln && kid(ln, 'prstDash') ? kid(ln, 'prstDash').getAttribute('val') : 'solid';
        return { color, w: w ?? 0.75, dash: dash === 'solid' ? null : /dot/i.test(dash) ? [1, 2] : [4, 3], head: ln && kid(ln, 'headEnd') && kid(ln, 'headEnd').getAttribute('type') !== 'none' ? kid(ln, 'headEnd').getAttribute('type') : null, tail: ln && kid(ln, 'tailEnd') && kid(ln, 'tailEnd').getAttribute('type') !== 'none' ? kid(ln, 'tailEnd').getAttribute('type') : null };
      };
      const page = doc.addPage([SW, SH]); fl.page = page;
      const ops = { push: () => page.pushOperators(L.pushGraphicsState()), pop: () => page.pushOperators(L.popGraphicsState()) };
      const rotateAbout = (deg, cx, cy) => { const a = -deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); page.pushOperators(L.concatTransformationMatrix(c, s, -s, c, cx - c * cx + s * cy, cy - s * cx - c * cy)); };
      const flipAbout = (fh, fv, cx, cy) => page.pushOperators(L.concatTransformationMatrix(fh ? -1 : 1, 0, 0, fv ? -1 : 1, fh ? 2 * cx : 0, fv ? 2 * cy : 0));
      /* background */
      const bgOf = d => { const bg = d && desc(d, 'bg')[0]; if (!bg) return null; const pr = kid(bg, 'bgPr'); if (pr) return { f: fillOf(pr), d }; const ref = kid(bg, 'bgRef'); if (ref) { const idx = num(ref, 'idx'); const col = colorIn(ref); if (idx >= 1001 && th) { const st = [...(desc(th, 'bgFillStyleLst')[0] || { children: [] }).children][idx - 1001]; if (st && st.localName === 'gradFill') { const gs = desc(st, 'gs').map(g => ({ pos: num(g, 'pos') / 1e5, color: colorIn(g, col) })).filter(g => g.color); if (gs.length) return { f: { grad: gs, ang: kid(st, 'lin') ? num(kid(st, 'lin'), 'ang') / 60000 : 90, color: col }, d }; } } return { f: { color: col }, d }; } return null; };
      const bgd = bgOf(sd) || bgOf(lay) || bgOf(mas);
      const fillRect = async (f, x, y, w, hh, relsFor) => {
        if (!f || f.none) return;
        if (f.grad && f.grad.length > 1) {
          const n = 48, ang = ((f.ang % 360) + 360) % 360, vert = ang > 45 && ang < 135 || ang > 225 && ang < 315; const rev = ang >= 135 && ang < 315;
          const at = t => { const g = f.grad; if (t <= g[0].pos) return g[0].color.rgb; for (let i = 1; i < g.length; i++) if (t <= g[i].pos) { const k = (t - g[i - 1].pos) / ((g[i].pos - g[i - 1].pos) || 1); return g[i].color.rgb.map((v, j) => g[i - 1].color.rgb[j] + (v - g[i - 1].color.rgb[j]) * k); } return g[g.length - 1].color.rgb; };
          for (let i = 0; i < n; i++) { const t = rev ? 1 - (i + 0.5) / n : (i + 0.5) / n; const c = at(t); if (vert) page.drawRectangle({ x, y: y + hh - (i + 1) * hh / n, width: w, height: hh / n + 0.5, color: L.rgb(...c) }); else page.drawRectangle({ x: x + i * w / n, y, width: w / n + 0.5, height: hh, color: L.rgb(...c) }); }
          return;
        }
        if (f.color) { page.drawRectangle({ x, y, width: w, height: hh, color: L.rgb(...f.color.rgb), opacity: f.color.alpha }); return; }
        if (f.blip) { const r = relsFor[rid(f.blip)]; const img = r && await embedImg(r.target); if (img && img !== 'unsupported') page.drawImage(img, { x, y, width: w, height: hh }); }
      };
      if (bgd) await fillRect(bgd.f, 0, 0, SW, SH, bgd.d === sd ? srels : bgd.d === lay ? lrels : mrels);

      /* placeholders and inherited text styles */
      const phOf = sp => { const ph = desc(sp, 'ph')[0]; return ph ? { type: ph.getAttribute('type') || 'body', idx: ph.getAttribute('idx') } : null; };
      const findPh = (d, ph) => {
        if (!d || !ph) return null; const all = desc(d, 'sp').filter(s => phOf(s));
        const same = t => t === ph.type || (ph.type === 'ctrTitle' && t === 'title') || (ph.type === 'subTitle' && t === 'body') || (ph.type === 'obj' && t === 'body');
        return all.find(s => ph.idx != null && phOf(s).idx === ph.idx && same(phOf(s).type)) || all.find(s => ph.idx != null && phOf(s).idx === ph.idx) || all.find(s => same(phOf(s).type)) || null;
      };
      const masterStyle = ph => { const ts = mas && desc(mas, 'txStyles')[0]; if (!ts) return null; return kid(ts, !ph ? 'otherStyle' : ph.type === 'title' || ph.type === 'ctrTitle' ? 'titleStyle' : ['body', 'subTitle', 'obj'].includes(ph.type) || /^\d+$/.test(ph.type) ? 'bodyStyle' : 'otherStyle'); };
      const lvlProps = (lst, lvl) => { if (!lst) return null; return kid(lst, `lvl${lvl + 1}pPr`); };
      /** chain of lvlNpPr elements from least to most specific */
      const textChain = (sp, ph, lvl) => {
        const out = [];
        if (!ph) out.push(lvlProps(defText, lvl));
        out.push(lvlProps(masterStyle(ph), lvl));
        if (ph) { const m = findPh(mas, ph), l = findPh(lay, ph); for (const s of [m, l]) { const lst = s && desc(kid(s, 'txBody'), 'lstStyle')[0]; out.push(lvlProps(lst, lvl)); } }
        const own = desc(kid(sp, 'txBody') || sp, 'lstStyle')[0];
        return { inh: out.filter(Boolean), own: lvlProps(own, lvl) };
      };
      const bodyPrChain = (sp, ph) => { const out = []; if (ph) for (const s of [findPh(mas, ph), findPh(lay, ph)]) { const b = s && desc(kid(s, 'txBody'), 'bodyPr')[0]; if (b) out.push(b); } const own = kid(sp, 'txBody') ? kid(kid(sp, 'txBody'), 'bodyPr') : null; if (own) out.push(own); return out; };
      const bpAttr = (chain, a) => { for (let i = chain.length - 1; i >= 0; i--) if (chain[i].getAttribute(a) != null) return chain[i].getAttribute(a); return null; };
      const runFromRPr = (o, rPr, fontColor) => {
        if (!rPr) return o;
        if (rPr.getAttribute('sz')) o.size = num(rPr, 'sz') / 100;
        if (rPr.getAttribute('b') != null) o.b = rPr.getAttribute('b') === '1' || rPr.getAttribute('b') === 'true';
        if (rPr.getAttribute('i') != null) o.i = rPr.getAttribute('i') === '1' || rPr.getAttribute('i') === 'true';
        if (rPr.getAttribute('u') != null) o.u = rPr.getAttribute('u') !== 'none';
        if (rPr.getAttribute('strike') != null) o.s = /Strike/.test(rPr.getAttribute('strike')) && rPr.getAttribute('strike') !== 'noStrike';
        if (rPr.getAttribute('cap') != null) o.caps = rPr.getAttribute('cap') === 'all';
        if (rPr.getAttribute('baseline') != null) { const b = num(rPr, 'baseline'); o.va = b > 0 ? 'sup' : b < 0 ? 'sub' : null; }
        const sf = kid(rPr, 'solidFill'); if (sf) { const c = colorIn(sf); if (c) o.color = c.rgb; }
        const gf = kid(rPr, 'gradFill'); if (gf) { const c = colorIn(desc(gf, 'gs')[0]); if (c) o.color = c.rgb; }
        const hl = kid(rPr, 'highlight'); if (hl) { const c = colorIn(hl); if (c) o.bg = c.rgb; }
        const lat = kid(rPr, 'latin'); if (lat) { let tf = lat.getAttribute('typeface'); if (tf === '+mj-lt') tf = fonts.major; else if (tf === '+mn-lt') tf = fonts.minor; const f = famOf(tf); if (f) o.fam = f; }
        return o;
      };
      const pPropsFrom = (o, pPr) => {
        if (!pPr) return o;
        for (const a of ['marL', 'indent']) if (pPr.getAttribute(a) != null) o[a] = num(pPr, a) / EMU;
        if (pPr.getAttribute('algn')) o.algn = pPr.getAttribute('algn');
        if (pPr.getAttribute('rtl') === '1') o.rtl = true;
        const sp = (n) => { const e = kid(pPr, n); if (!e) return undefined; const pts = kid(e, 'spcPts'), pct = kid(e, 'spcPct'); return pts ? { pt: num(pts, 'val') / 100 } : pct ? { pct: num(pct, 'val') / 1e5 } : undefined; };
        const ls = sp('lnSpc'); if (ls) o.lnSpc = ls; const sb = sp('spcBef'); if (sb) o.spcBef = sb; const sa = sp('spcAft'); if (sa) o.spcAft = sa;
        if (kid(pPr, 'buNone')) o.bu = null; else if (kid(pPr, 'buChar')) o.bu = { char: kid(pPr, 'buChar').getAttribute('char') }; else if (kid(pPr, 'buAutoNum')) o.bu = { auto: kid(pPr, 'buAutoNum').getAttribute('type') || 'arabicPeriod', start: num(kid(pPr, 'buAutoNum'), 'startAt', 1) };
        if (kid(pPr, 'buFont')) o.buFont = kid(pPr, 'buFont').getAttribute('typeface');
        if (kid(pPr, 'buClr')) { const c = colorIn(kid(pPr, 'buClr')); if (c) o.buClr = c.rgb; }
        if (kid(pPr, 'buSzPct')) o.buSz = num(kid(pPr, 'buSzPct'), 'val') / 1e5;
        const dr = kid(pPr, 'defRPr'); if (dr) o.def = runFromRPr({ ...(o.def || {}) }, dr);
        return o;
      };
      const autoNum = (type, n) => { const rom = x => { const t = [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']]; let s = ''; for (const [v, r] of t) while (x >= v) { s += r; x -= v; } return s; }; const al = x => String.fromCharCode(96 + ((x - 1) % 26) + 1); let core = /^alphaLc/.test(type) ? al(n) : /^alphaUc/.test(type) ? al(n).toUpperCase() : /^romanLc/.test(type) ? rom(n) : /^romanUc/.test(type) ? rom(n).toUpperCase() : String(n); return /ParenBoth/.test(type) ? `(${core})` : /ParenR/.test(type) ? core + ')' : /Plain/.test(type) ? core : core + '.'; };

      /** draw a text body into box {x, y(top, slide coords pt), w, h} */
      const drawText = async (tb, box, sp, ph, extra = {}) => {
        if (!tb) return;
        const bpc = [...bodyPrChain(sp, ph), ...(extra.bodyPr ? [extra.bodyPr] : [])];
        const insA = (k, d) => { const v = bpAttr(bpc, k); return v != null ? +v / EMU : d; };
        const lI = insA('lIns', 7.2), rI = insA('rIns', 7.2), tI = insA('tIns', 3.6), bI = insA('bIns', 3.6);
        const anchor = bpAttr(bpc, 'anchor') || (ph && ph.type === 'ctrTitle' ? 'b' : ph && ph.type === 'title' ? 'ctr' : 't');
        const wrapNone = bpAttr(bpc, 'wrap') === 'none';
        const fit = bpc.map(b => kid(b, 'normAutofit')).filter(Boolean).pop();
        const scale = fit && fit.getAttribute('fontScale') ? num(fit, 'fontScale') / 1e5 : 1, lnRed = fit && fit.getAttribute('lnSpcReduction') ? num(fit, 'lnSpcReduction') / 1e5 : 0;
        const vert = bpAttr(bpc, 'vert'); if (vert && vert !== 'horz') warnings.add('Vertical text is drawn horizontally.');
        const x0 = box.x + lI, w = Math.max(6, box.w - lI - rI);
        const laid = []; const counters = {};
        for (const p of kids(tb, 'p')) {
          const pPr = kid(p, 'pPr'); const lvl = +(pPr && pPr.getAttribute('lvl') || 0);
          let pp = { def: { ...(extra.defRun || {}) } };
          const ch = textChain(sp, ph, lvl);
          for (const e of ch.inh) pp = pPropsFrom(pp, e);
          if (extra.fontColor && !ph) pp.def.color = extra.fontColor;
          if (ch.own) pp = pPropsFrom(pp, ch.own);
          pp = pPropsFrom(pp, pPr);
          const base = { size: 18, color: extra.fontColor || [0, 0, 0], ...pp.def };
          const runs = [];
          for (const r of p.children) {
            if (r.localName === 'br') { runs.push({ ...base, ...runFromRPr({}, kid(r, 'rPr')), text: '\n' }); continue; }
            if (r.localName !== 'r' && r.localName !== 'fld') continue;
            const t = kid(r, 't'); if (!t) continue;
            const o = runFromRPr({ ...base }, kid(r, 'rPr'));
            const hl = kid(kid(r, 'rPr'), 'hlinkClick'); if (hl) { const rr = extra.rels && extra.rels[rid(hl)]; if (rr && rr.ext) o.link = rr.target; }
            runs.push({ ...o, text: t.textContent });
          }
          const endR = runFromRPr({ ...base }, kid(p, 'endParaRPr'));
          const has = runs.some(r => r.text.trim());
          const size0 = (runs.find(r => r.text.trim()) || endR).size;
          runs.forEach(r => { r.size = (r.size || 18) * scale; });
          let bullet = null;
          if (has && pp.bu) {
            if (pp.bu.char) { let ch = pp.bu.char; if (/wingdings|symbol/i.test(pp.buFont || '')) ch = WINGDINGS[ch] || '•'; else if (ch.codePointAt(0) >= 0xF000) ch = '•'; bullet = ch; }
            else if (pp.bu.auto) { const k = lvl; counters[k] = (counters[k] ?? pp.bu.start - 1) + 1; for (const kk in counters) if (+kk > k) delete counters[kk]; bullet = autoNum(pp.bu.auto, counters[k]); }
          } else if (!has) { /* empty paragraph keeps numbering */ }
          const marL = pp.marL ?? 0, ind = pp.indent ?? 0;
          const align = pp.algn === 'ctr' ? 'center' : pp.algn === 'r' ? 'right' : pp.algn === 'just' || pp.algn === 'dist' ? 'justify' : pp.rtl ? 'right' : 'left';
          const fs = size0 * scale;
          const lsMult = pp.lnSpc && pp.lnSpc.pct != null ? pp.lnSpc.pct * (1 - lnRed) : 1 - lnRed;
          const lh = pp.lnSpc && pp.lnSpc.pt != null ? { exact: pp.lnSpc.pt * scale } : { mult: 1.2 * lsMult };
          const spc = s => !s ? 0 : s.pt != null ? s.pt * scale : s.pct * fs * 1.2;
          const width = wrapNone ? 5000 : Math.max(6, w - marL);
          const lines = await fl.lines(runs.length ? runs : [{ ...endR, size: fs, text: ' ' }], width, fs);
          laid.push({ lines, marL, ind, align, lh, before: spc(pp.spcBef), after: spc(pp.spcAft), bullet, bu: { color: pp.buClr || (runs[0] && runs[0].color) || base.color, size: fs * (pp.buSz || 1), font: runs[0] || base } });
        }
        let total = 0; laid.forEach((p, i) => { total += (i ? p.before : 0) + p.lines.reduce((a, l) => a + fl.lineHeight(l, p.lh), 0) + (i < laid.length - 1 ? p.after : 0); });
        const avail = box.h - tI - bI;
        let y = anchor === 'ctr' ? box.y + tI + (avail - total) / 2 : anchor === 'b' ? box.y + box.h - bI - total : box.y + tI;
        for (let pi = 0; pi < laid.length; pi++) {
          const p = laid[pi];
          if (pi) y += p.before;
          for (let li = 0; li < p.lines.length; li++) {
            const ln = p.lines[li];
            const lh = fl.lineHeight(ln, p.lh); const base = SH - (y + Math.min(ln.size * 0.95, lh * 0.82));
            if (li === 0 && p.bullet) {
              const bx = x0 + Math.max(0, p.marL + p.ind);
              const bl = await fl.lines([{ ...p.bu.font, text: p.bullet, size: p.bu.size, color: p.bu.color, u: false, s: false, link: null, va: null }], 400, p.bu.size);
              if (bl[0]) fl.drawLine(page, { ...bl[0], rtl: false }, bx, bl[0].w + 0.01, base, {});
            }
            fl.drawLine(page, ln, x0 + p.marL, w - p.marL, base, { align: p.align, last: li === p.lines.length - 1 });
            y += lh;
          }
          y += p.after;
        }
      };

      /* ---------------- shapes ---------------- */
      const drawGeom = async (n, spPr, style, X, Yt, Wd, Ht, rels, fh, fv) => {
        const geom = spPr && kid(spPr, 'prstGeom'); const cg = spPr && kid(spPr, 'custGeom');
        const prst = geom ? geom.getAttribute('prst') : (cg ? 'custom' : (n.localName === 'cxnSp' ? 'line' : 'rect'));
        const adj = {}; if (geom) for (const g of desc(geom, 'gd')) { const m = /val\s+(-?\d+)/.exec(g.getAttribute('fmla') || ''); if (m) adj[g.getAttribute('name')] = +m[1]; }
        let path = cg ? { d: customPath(cg, Wd, Ht) } : presetPath(prst, Wd, Ht, adj);
        if (!path || !path.d) { if (prst !== 'custom') warnings.add('Some special shapes are drawn as plain boxes.'); path = presetPath('rect', Wd, Ht, {}); }
        const isLine = path.line || n.localName === 'cxnSp';
        const fill = isLine ? null : fillOf(spPr, style && kid(style, 'fillRef'));
        const line = lineOf(spPr, style && kid(style, 'lnRef')) || (n.localName === 'cxnSp' ? { color: { rgb: [0, 0, 0], alpha: 1 }, w: 0.75 } : null);
        const cx = X + Wd / 2, cyP = SH - Yt - Ht / 2;
        if (fh || fv) { ops.push(); flipAbout(fh, fv, cx, cyP); }
        if (fill && fill.blip) {
          const r = rels[rid(fill.blip)]; const img = r && await embedImg(r.target);
          if (img && img !== 'unsupported') { ops.push(); page.pushOperators(L.rectangle(X, SH - Yt - Ht, Wd, Ht), L.clip(), L.endPath()); page.drawImage(img, { x: X, y: SH - Yt - Ht, width: Wd, height: Ht }); ops.pop(); }
        } else if (fill && (fill.color || fill.grad) && !fill.none) {
          if (fill.grad && prst === 'rect' && !fh && !fv) await fillRect(fill, X, SH - Yt - Ht, Wd, Ht, rels);
          else page.drawSvgPath(path.d, { x: X, y: SH - Yt, color: L.rgb(...fill.color.rgb), opacity: fill.color.alpha });
        }
        if (line) {
          page.drawSvgPath(path.d, { x: X, y: SH - Yt, borderColor: L.rgb(...line.color.rgb), borderWidth: line.w, borderOpacity: line.color.alpha, borderDashArray: line.dash || undefined, borderLineCap: isLine ? L.LineCapStyle.Round : undefined });
          if (isLine && (line.head || line.tail)) {
            const tip = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), s = Math.max(5, line.w * 3.5); const p1 = [x2 - s * Math.cos(a - 0.45), y2 - s * Math.sin(a - 0.45)], p2 = [x2 - s * Math.cos(a + 0.45), y2 - s * Math.sin(a + 0.45)]; page.drawSvgPath(`M${x2} ${y2} L${p1[0]} ${p1[1]} L${p2[0]} ${p2[1]} Z`, { x: X, y: SH - Yt, color: L.rgb(...line.color.rgb) }); };
            if (line.tail) tip(0, 0, Wd, Ht); if (line.head) tip(Wd, Ht, 0, 0);
          }
        }
        if (fh || fv) ops.pop();
      };
      const xfrmOf = (pr) => { const x = pr && kid(pr, 'xfrm'); if (!x) return null; const off = kid(x, 'off'), ext = kid(x, 'ext'); if (!off || !ext) return null; return { x: num(off, 'x'), y: num(off, 'y'), w: num(ext, 'cx'), h: num(ext, 'cy'), rot: num(x, 'rot') / 60000, fh: x.getAttribute('flipH') === '1', fv: x.getAttribute('flipV') === '1', el: x }; };
      const chartLabel = (gd, rels) => { const ch = desc(gd, 'chart')[0]; const r = ch && rels[rid(ch)]; const cx = r && dec(r.target); const t = cx && desc(cx, 'title')[0]; const txt = t ? desc(t, 't').map(x => x.textContent).join('') : ''; return 'Chart' + (txt ? ': ' + txt : ''); };
      const placeholderBox = async (label, X, Yt, Wd, Ht) => {
        page.drawRectangle({ x: X, y: SH - Yt - Ht, width: Wd, height: Ht, color: L.rgb(0.96, 0.95, 0.98), borderColor: L.rgb(0.6, 0.58, 0.68), borderWidth: 1, borderDashArray: [5, 4] });
        const ls = await fl.lines([{ text: label, b: true, size: Math.max(9, Math.min(20, Ht / 8)), color: [0.35, 0.33, 0.45] }], Wd - 10, 14);
        let yy = SH - Yt - Ht / 2 + (ls.length * 16) / 2 - 12; for (const l of ls) { fl.drawLine(page, l, X + 5, Wd - 10, yy, { align: 'center' }); yy -= l.size * 1.2; }
      };

      const tableStyle = (tbl) => {
        const id = (desc(tbl, 'tableStyleId')[0] || {}).textContent;
        const def = tableStyles && desc(tableStyles, 'tblStyle').find(s => s.getAttribute('styleId') === id);
        const parts = {};
        if (def) for (const c of def.children) { const ts = kid(c, 'tcStyle'), tx = kid(c, 'tcTxStyle'); parts[c.localName] = { fill: ts ? fillOf(kid(ts, 'fill')) : null, bdr: ts ? kid(ts, 'tcBdr') : null, color: tx ? colorIn(tx) : null, b: tx ? tx.getAttribute('b') === 'on' : null }; }
        else if (id || !tableStyles) { // built-in default look ("Medium Style 2 - Accent 1")
          const ac = parseColor('#' + (theme.accent1 || '4472C4')); const tint = t => ac.map(x => x + (1 - x) * (1 - t));
          parts.wholeTbl = { fill: { color: { rgb: tint(0.2), alpha: 1 } }, color: { rgb: parseColor('#' + (theme.dk1 || '000000')) }, white: true };
          parts.band1H = { fill: { color: { rgb: tint(0.4), alpha: 1 } } };
          parts.firstRow = { fill: { color: { rgb: ac, alpha: 1 } }, color: { rgb: [1, 1, 1] }, b: true };
          parts.lastRow = { fill: { color: { rgb: ac, alpha: 1 } }, color: { rgb: [1, 1, 1] }, b: true };
          parts.firstCol = { fill: { color: { rgb: ac, alpha: 1 } }, color: { rgb: [1, 1, 1] }, b: true };
          parts.lastCol = parts.firstCol;
        }
        return parts;
      };
      const drawTable = async (tbl, X, Yt, Wd, Ht, rels) => {
        const tblPr = kid(tbl, 'tblPr'); const flag = a => tblPr && (tblPr.getAttribute(a) === '1' || tblPr.getAttribute(a) === 'true');
        const st = tableStyle(tbl);
        const cols = desc(kid(tbl, 'tblGrid'), 'gridCol').map(g => num(g, 'w') / EMU);
        const trs = kids(tbl, 'tr'); let yy = Yt;
        for (let ri = 0; ri < trs.length; ri++) {
          const tr = trs[ri]; const rh = num(tr, 'h') / EMU; let xx = X; const cells = kids(tr, 'tc');
          // measure the row: grow it if text needs more room
          let need = rh;
          for (let ci = 0; ci < cells.length; ci++) { const tc = cells[ci]; if (tc.getAttribute('hMerge') === '1' || tc.getAttribute('vMerge') === '1') continue; const span = +(tc.getAttribute('gridSpan') || 1); const cw = cols.slice(ci, ci + span).reduce((a, c) => a + c, 0) || Wd / cells.length; const t = desc(tc, 't').map(x => x.textContent).join(' '); const ls = await fl.lines([{ text: t || ' ', size: 18 }], Math.max(10, cw - 14.4), 18); need = Math.max(need, ls.length * 18 * 1.2 + 7.2); }
          const rowH = Math.max(rh, Math.min(need, rh * 3 || need));
          for (let ci = 0; ci < cells.length; ci++) {
            const tc = cells[ci]; const span = +(tc.getAttribute('gridSpan') || 1); const cw = cols.slice(ci, ci + span).reduce((a, c) => a + c, 0) || Wd / cells.length;
            if (tc.getAttribute('hMerge') === '1') { xx += cols[ci] || 0; continue; }
            const rowSpan = +(tc.getAttribute('rowSpan') || 1); const ch = rowSpan > 1 ? trs.slice(ri, ri + rowSpan).reduce((a, t2) => a + num(t2, 'h') / EMU, 0) : rowH;
            if (tc.getAttribute('vMerge') === '1') { xx += cw; continue; }
            const layers = ['wholeTbl']; if (flag('bandRow') && ((ri - (flag('firstRow') ? 1 : 0)) % 2 === 0)) layers.push('band1H'); if (flag('bandRow') && ((ri - (flag('firstRow') ? 1 : 0)) % 2 === 1)) layers.push('band2H'); if (flag('firstCol') && ci === 0) layers.push('firstCol'); if (flag('lastCol') && ci === cells.length - 1) layers.push('lastCol'); if (flag('lastRow') && ri === trs.length - 1) layers.push('lastRow'); if (flag('firstRow') && ri === 0) layers.push('firstRow');
            let sFill = null, sColor = null, sB = null, bdr = [];
            for (const k of layers) { const p2 = st[k]; if (!p2) continue; if (p2.fill) sFill = p2.fill; if (p2.color) sColor = p2.color; if (p2.b != null) sB = p2.b; if (p2.bdr) bdr.push(p2.bdr); }
            const tcPr = kid(tc, 'tcPr'); const own = tcPr ? fillOf(tcPr) : null; const f = own || sFill;
            if (f && !f.none) await fillRect(f, xx, SH - yy - ch, cw, ch, rels);
            // borders: own lnL/lnR/lnT/lnB, else table style, else white hairlines for the default look
            const side = (k, sk, a, b2) => { const e = tcPr && kid(tcPr, k); let ln = null; if (e) { if (!kid(e, 'noFill')) { const sf = kid(e, 'solidFill'); const c = sf ? colorIn(sf) : null; if (c) ln = { color: c, w: e.getAttribute('w') ? num(e, 'w') / EMU : 1 }; } } else { for (const bd of bdr) { const be = kid(bd, sk); const l2 = be && kid(be, 'ln'); if (l2 && !kid(l2, 'noFill')) { const c = colorIn(kid(l2, 'solidFill')); if (c) ln = { color: c, w: l2.getAttribute('w') ? num(l2, 'w') / EMU : 1 }; } } if (!ln && st.wholeTbl && st.wholeTbl.white) ln = { color: { rgb: [1, 1, 1], alpha: 1 }, w: 1 }; } if (ln) page.drawLine({ start: a, end: b2, thickness: ln.w, color: L.rgb(...ln.color.rgb) }); };
            const by = SH - yy - ch, ty = SH - yy;
            side('lnT', ri === 0 ? 'top' : 'insideH', { x: xx, y: ty }, { x: xx + cw, y: ty }); side('lnB', ri === trs.length - 1 ? 'bottom' : 'insideH', { x: xx, y: by }, { x: xx + cw, y: by });
            side('lnL', ci === 0 ? 'left' : 'insideV', { x: xx, y: by }, { x: xx, y: ty }); side('lnR', ci === cells.length - 1 ? 'right' : 'insideV', { x: xx + cw, y: by }, { x: xx + cw, y: ty });
            const mar = k => tcPr && tcPr.getAttribute(k) != null ? num(tcPr, k) / EMU : (k === 'marL' || k === 'marR' ? 7.2 : 3.6);
            const bp = { getAttribute: k => ({ lIns: mar('marL') * EMU, rIns: mar('marR') * EMU, tIns: mar('marT') * EMU, bIns: mar('marB') * EMU, anchor: tcPr && tcPr.getAttribute('anchor') })[k] ?? null, children: [] };
            const defRun = { size: 18 }; if (sColor) defRun.color = sColor.rgb; if (sB != null) defRun.b = sB;
            await drawText(kid(tc, 'txBody'), { x: xx, y: yy, w: cw, h: ch }, tc, null, { bodyPr: bp, defRun, rels });
            xx += cw;
          }
          yy += rowH;
        }
      };

      const drawTree = async (tree, rels, tf, isLayer, depth = 0) => {
        for (let n of tree.children) {
          let ln = n.localName;
          if (ln === 'AlternateContent') {
            const choice = kid(n, 'Choice'), fb = kid(n, 'Fallback');
            const hard = choice && desc(choice, 'graphicData').some(g => /chart|diagram|model3d|ole/i.test(g.getAttribute('uri') || ''));
            const pick = hard && fb && desc(fb, 'blip').length ? fb : (choice || fb); if (pick) await drawTree(pick, rels, tf, isLayer, depth); continue;
          }
          if (ln === 'grpSp') {
            const gp = kid(n, 'grpSpPr'); const gx = gp && kid(gp, 'xfrm'); let t2 = tf; let rot = 0, cx0 = 0, cy0 = 0;
            if (gx) { const off = kid(gx, 'off'), ext = kid(gx, 'ext'), co = kid(gx, 'chOff'), ce = kid(gx, 'chExt'); if (off && ext && co && ce) { const sx = (num(ext, 'cx') || 1) / (num(ce, 'cx') || 1), sy = (num(ext, 'cy') || 1) / (num(ce, 'cy') || 1); const ox = num(off, 'x'), oy = num(off, 'y'), cx = num(co, 'x'), cy = num(co, 'y'); t2 = r => tf({ ...r, x: ox + (r.x - cx) * sx, y: oy + (r.y - cy) * sy, w: r.w * sx, h: r.h * sy }); const R = tf({ x: ox, y: oy, w: num(ext, 'cx'), h: num(ext, 'cy') }); rot = num(gx, 'rot') / 60000; cx0 = R.x / EMU + R.w / EMU / 2; cy0 = SH - R.y / EMU - R.h / EMU / 2; } }
            if (rot) { ops.push(); rotateAbout(rot, cx0, cy0); }
            await drawTree(n, rels, t2, isLayer, depth + 1);
            if (rot) ops.pop();
            continue;
          }
          if (!['sp', 'pic', 'cxnSp', 'graphicFrame'].includes(ln)) continue;
          const nv = [...n.children].find(c => /^nv/.test(c.localName)); const cNvPr = nv && kid(nv, 'cNvPr'); if (cNvPr && cNvPr.getAttribute('hidden') === '1') continue;
          const ph = phOf(n); if (isLayer && ph) continue;
          const spPr = kid(n, 'spPr'); const style = kid(n, 'style');
          let xf = ln === 'graphicFrame' ? xfrmOf(n) : xfrmOf(spPr);
          if (!xf && ph) { for (const d of [lay, mas]) { const s2 = findPh(d, ph); const x2 = s2 && xfrmOf(kid(s2, 'spPr')); if (x2) { xf = x2; break; } } }
          if (!xf) continue;
          const r = tf(xf); const X = r.x / EMU, Yt = r.y / EMU, Wd = r.w / EMU, Ht = r.h / EMU;
          const rot = xf.rot || 0; const cx = X + Wd / 2, cyP = SH - Yt - Ht / 2;
          if (rot) { ops.push(); rotateAbout(rot, cx, cyP); }
          try {
            if (ln === 'pic') {
              const bf = kid(n, 'blipFill'); const blip = bf && desc(bf, 'blip')[0]; const rel = blip && rels[rid(blip)];
              const img = rel && !rel.ext ? await embedImg(rel.target) : null;
              if (img === 'unsupported' || (!img && rel)) await placeholderBox(img === 'unsupported' ? 'Picture (EMF/WMF)' : 'Picture', X, Yt, Wd, Ht);
              else if (img) {
                const src = bf && kid(bf, 'srcRect'); const cr = k => src && src.getAttribute(k) ? num(src, k) / 1e5 : 0;
                const l = cr('l'), t = cr('t'), rr = cr('r'), b = cr('b');
                const fullW = Wd / Math.max(0.01, 1 - l - rr), fullH = Ht / Math.max(0.01, 1 - t - b);
                ops.push();
                if (xf.fh || xf.fv) flipAbout(xf.fh, xf.fv, cx, cyP);
                page.pushOperators(L.rectangle(X, SH - Yt - Ht, Wd, Ht), L.clip(), L.endPath());
                page.drawImage(img, { x: X - l * fullW, y: SH - Yt - Ht - b * fullH, width: fullW, height: fullH });
                ops.pop();
                const lnp = lineOf(spPr, style && kid(style, 'lnRef')); if (lnp) page.drawRectangle({ x: X, y: SH - Yt - Ht, width: Wd, height: Ht, borderColor: L.rgb(...lnp.color.rgb), borderWidth: lnp.w });
              }
              continue;
            }
            if (ln === 'graphicFrame') {
              const gd = desc(n, 'graphicData')[0]; const uri = gd ? gd.getAttribute('uri') || '' : '';
              const tbl = desc(n, 'tbl')[0];
              if (tbl) { await drawTable(tbl, X, Yt, Wd, Ht, rels); continue; }
              if (/chart/.test(uri)) { await placeholderBox(chartLabel(gd, rels), X, Yt, Wd, Ht); warnings.add('Charts are shown as labelled boxes (their drawing isn’t rendered).'); continue; }
              if (/diagram/.test(uri)) {
                // SmartArt: PowerPoint stores a ready-made drawing of it; draw that if present
                const dm = desc(gd, 'relIds')[0]; const dataRel = dm && rels[dm.getAttributeNS(XNS.r, 'dm') || dm.getAttribute('r:dm')];
                const data = dataRel && dec(dataRel.target); const ext = data && desc(data, 'dataModelExt')[0];
                const drRel = ext && rels[ext.getAttribute('relId')]; const drawing = drRel && dec(drRel.target);
                const tree = drawing && desc(drawing, 'spTree')[0];
                if (tree) { const drels = relsOf(zip, drRel.target); await drawTree(tree, drels, q => ({ ...q, x: q.x + xf.x, y: q.y + xf.y }), false, depth + 1); }
                else { await placeholderBox('SmartArt diagram', X, Yt, Wd, Ht); warnings.add('Some SmartArt has no saved drawing and shows as a labelled box.'); }
                continue;
              }
              const pic = desc(n, 'pic')[0]; if (pic) { const blip = desc(pic, 'blip')[0]; const rel = blip && rels[rid(blip)]; const img = rel && await embedImg(rel.target); if (img && img !== 'unsupported') page.drawImage(img, { x: X, y: SH - Yt - Ht, width: Wd, height: Ht }); else await placeholderBox('Embedded object', X, Yt, Wd, Ht); continue; }
              await placeholderBox('Embedded object', X, Yt, Wd, Ht); continue;
            }
            // sp / cxnSp
            if (spPr || style) await drawGeom(n, spPr, style, X, Yt, Wd, Ht, rels, xf.fh, xf.fv);
            const fontRef = style && kid(style, 'fontRef'); const fc = fontRef ? colorIn(fontRef) : null;
            const tb = kid(n, 'txBody');
            if (tb && desc(tb, 't').length) await drawText(tb, { x: X, y: Yt, w: Wd, h: Ht }, n, ph, { fontColor: fc ? fc.rgb : (theme[cmap.tx1 || 'dk1'] ? parseColor('#' + theme[cmap.tx1 || 'dk1']) : [0, 0, 0]), rels });
          } finally { if (rot) ops.pop(); }
        }
      };
      const idt = r => r;
      const showMas = !(lay && lay.documentElement.getAttribute('showMasterSp') === '0') && !(sd.documentElement.getAttribute('showMasterSp') === '0');
      if (mas && showMas) { const t = desc(mas, 'spTree')[0]; if (t) await drawTree(t, mrels, idt, true); }
      if (lay && sd.documentElement.getAttribute('showMasterSp') !== '0') { const t = desc(lay, 'spTree')[0]; if (t) await drawTree(t, lrels, idt, true); }
      const tree = desc(sd, 'spTree')[0]; if (tree) await drawTree(tree, srels, idt, false);
    }
    const core = dec('docProps/core.xml'); const title = core && desc(core, 'title')[0] ? desc(core, 'title')[0].textContent : ''; if (title) doc.setTitle(title);
    return { bytes: await doc.save(), count: slides.length, warnings: [...warnings] };
  };
})();
