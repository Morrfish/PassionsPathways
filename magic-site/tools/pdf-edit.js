/* Mr. Morris' Magic Site: PDF tools, part 3: one editing engine for the editor, studio, annotator, signer and redactor. */
(function () {
  'use strict';
  const P = window.MMPDF;
  const h = MM.h, el = h.el;
  const reg = (id, fn) => { P.impl[id] = fn; };
  const SVGNS = 'http://www.w3.org/2000/svg';
  const sv = (tag, a = {}) => { const n = document.createElementNS(SVGNS, tag); for (const k in a) if (a[k] != null) n.setAttribute(k, a[k]); return n; };

  if (!document.getElementById('mmp-edit-css')) document.head.append(el('style', { id: 'mmp-edit-css', html: `
.mmpe-wrap{display:grid;grid-template-columns:210px 1fr;gap:14px;align-items:start}
@media(max-width:820px){.mmpe-wrap{grid-template-columns:1fr}}
.mmpe-tools{display:flex;flex-direction:column;gap:6px;position:sticky;top:84px}
@media(max-width:820px){.mmpe-tools{flex-direction:row;flex-wrap:wrap;position:static}}
.mmpe-tool{display:flex;gap:8px;align-items:center;border:2.5px solid var(--line);background:var(--panel);color:var(--ink);border-radius:11px;padding:6px 10px;font:600 14px var(--display);cursor:pointer;text-align:left}
.mmpe-tool.on{background:var(--gold);color:var(--plum)}
.mmpe-tool span{font-size:18px;width:22px;text-align:center}
.mmpe-props{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 10px;border:2.5px solid var(--line);border-radius:12px;background:var(--field)}
.mmpe-props label{display:flex;gap:5px;align-items:center;font-size:13px;font-weight:700}
.mmpe-props .mm-input{width:auto;padding:4px 8px}
.mmpe-stagebox{background:var(--soft);border:2.5px solid var(--line);border-radius:12px;padding:14px;overflow:auto;text-align:center;max-height:80vh}
.mmpe-stage{position:relative;display:inline-block;line-height:0;box-shadow:0 2px 12px rgba(0,0,0,.35);background:#fff;touch-action:none}
.mmpe-stage canvas{display:block}
.mmpe-stage svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}
.mmpe-stage svg .obj{cursor:move}
.mmpe-stage textarea{position:absolute;z-index:3;border:2px dashed var(--purple-l);background:rgba(255,255,255,.85);outline:none;resize:both;padding:0;margin:0;line-height:1.2;overflow:hidden;white-space:pre;min-width:60px}
.mmpe-strip{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 8px}
.mmpe-strip button{flex:none;border:2.5px solid var(--line);border-radius:8px;background:#fff;padding:2px;cursor:pointer;position:relative;line-height:0}
.mmpe-strip button.on{outline:3px solid var(--gold)}
.mmpe-strip button.has::after{content:'';position:absolute;top:3px;right:3px;width:9px;height:9px;border-radius:50%;background:var(--coral);border:1.5px solid var(--plum)}
.mmpe-strip img{height:74px;width:auto}
.mmpe-sig canvas{background:#fff;border:2.5px dashed var(--line);border-radius:12px;touch-action:none;max-width:100%;cursor:crosshair}
.mmpe-sigs{display:flex;gap:8px;flex-wrap:wrap}
.mmpe-sigs button{border:2.5px solid var(--line);border-radius:10px;background:#fff;padding:4px;cursor:pointer;line-height:0}
.mmpe-sigs img{height:44px}
` }));

  /* ---------------- signature maker ---------------- */
  const savedSigs = [];
  P.signaturePad = (onUse, { title = 'Create your signature' } = {}) => {
    const tabs = el('div', { class: 'mmp-tabs' }); const body = el('div', { class: 'mm-toolbody' });
    let mode = 'draw';
    const color = h.select([['#0b1f6b', 'Blue ink'], ['#111111', 'Black ink'], ['#7a3fd6', 'Purple ink']], '#0b1f6b');
    const width = h.select([['2', 'Thin'], ['3.2', 'Medium'], ['5', 'Bold']], '3.2');
    /* draw */
    const dc = el('canvas', { width: 900, height: 280, style: 'width:100%;max-width:600px;aspect-ratio:900/280' }); const dctx = dc.getContext('2d');
    let pts = null, strokes = 0;
    const pos = e => { const r = dc.getBoundingClientRect(); return [(e.clientX - r.left) * dc.width / r.width, (e.clientY - r.top) * dc.height / r.height]; };
    dc.onpointerdown = e => { pts = [pos(e)]; dc.setPointerCapture(e.pointerId); dctx.lineCap = dctx.lineJoin = 'round'; dctx.strokeStyle = color.value; dctx.lineWidth = +width.value * 2; strokes++; };
    dc.onpointermove = e => {
      if (!pts) return; const p = pos(e); pts.push(p); const n = pts.length; if (n < 3) return;
      const [a, b, c] = [pts[n - 3], pts[n - 2], pts[n - 1]];
      dctx.beginPath(); dctx.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); dctx.quadraticCurveTo(b[0], b[1], (b[0] + c[0]) / 2, (b[1] + c[1]) / 2); dctx.stroke();
    };
    dc.onpointerup = () => { if (pts && pts.length < 3) { const [x, y] = pts[0]; dctx.beginPath(); dctx.arc(x, y, +width.value, 0, 7); dctx.fillStyle = color.value; dctx.fill(); } pts = null; };
    /* type */
    const name = h.input({ placeholder: 'Type your name', value: '' });
    const font = h.select([['cursive1', 'Handwriting'], ['cursive2', 'Elegant script'], ['serif', 'Classic italic'], ['fredoka', 'Rounded'], ['mono', 'Typewriter']], 'cursive1');
    const FONTS = { cursive1: "'Segoe Script','Bradley Hand','Comic Sans MS',cursive", cursive2: "'Brush Script MT','Lucida Handwriting','Apple Chancery','Snell Roundhand',cursive", serif: "italic 1em 'Times New Roman',Georgia,serif", fredoka: 'Fredoka,Nunito,sans-serif', mono: "'Courier New',monospace" };
    const tc = el('canvas', { width: 900, height: 280, style: 'width:100%;max-width:600px;aspect-ratio:900/280' });
    const drawTyped = () => { const g = tc.getContext('2d'); g.clearRect(0, 0, tc.width, tc.height); const t = name.value || 'Your Name'; let size = 130; const fam = FONTS[font.value]; const style = font.value === 'serif' ? 'italic ' : ''; do { g.font = `${style}${size}px ${fam.replace(/^italic 1em /, '')}`; size -= 6; } while (g.measureText(t).width > tc.width - 40 && size > 20); g.fillStyle = color.value; g.textBaseline = 'middle'; g.fillText(t, 20, tc.height / 2); if (!name.value) { g.globalAlpha = .25; } };
    name.oninput = drawTyped; font.onchange = drawTyped;
    /* upload */
    const uc = el('canvas', { width: 900, height: 280, style: 'width:100%;max-width:600px' }); let upImg = null;
    const knock = h.check('Remove the white paper background', true);
    const drawUp = () => { if (!upImg) return; const k = Math.min(1, 1200 / upImg.naturalWidth); uc.width = upImg.naturalWidth * k; uc.height = upImg.naturalHeight * k; const g = uc.getContext('2d'); g.drawImage(upImg, 0, 0, uc.width, uc.height); if (knock.input.checked) { const d = g.getImageData(0, 0, uc.width, uc.height); const p = d.data; for (let i = 0; i < p.length; i += 4) { const l = (p[i] + p[i + 1] + p[i + 2]) / 3; if (l > 200) p[i + 3] = 0; else if (l > 150) p[i + 3] = Math.round((200 - l) / 50 * 255); } g.putImageData(d, 0, 0); } };
    knock.input.onchange = drawUp;
    const upDrop = h.drop({ accept: 'image/*', label: 'Drop a photo or scan of your signature', onFiles: async ([f]) => { upImg = await h.loadImage(f); drawUp(); } });
    color.onchange = () => { if (mode === 'type') drawTyped(); };
    const panes = {
      draw: el('div', { class: 'mm-toolbody mmpe-sig' }, el('div', { class: 'mm-muted' }, 'Sign with your mouse, finger or stylus.'), dc, h.row(h.btn('🧽 Clear', () => { dctx.clearRect(0, 0, dc.width, dc.height); strokes = 0; }, 'small'))),
      type: el('div', { class: 'mm-toolbody mmpe-sig' }, h.row(h.field('Name', name), h.field('Style', font)), tc),
      upload: el('div', { class: 'mm-toolbody mmpe-sig' }, upDrop, knock, uc),
    };
    const show = m => { mode = m; tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); body.innerHTML = ''; body.append(panes[m]); if (m === 'type') drawTyped(); };
    [['draw', '✍️ Draw'], ['type', '⌨️ Type'], ['upload', '📷 Upload']].forEach(([m, l]) => tabs.append(el('button', { type: 'button', 'data-m': m, onclick: () => show(m) }, l)));
    const trim = c => {
      const g = c.getContext('2d'); const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) return null; const pad = 6; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(c.width - 1, x1 + pad); y1 = Math.min(c.height - 1, y1 + pad);
      const { c: o, ctx } = h.canvas(x1 - x0 + 1, y1 - y0 + 1); ctx.drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height); return o;
    };
    const savedBox = el('div', { class: 'mmpe-sigs' });
    const drawSaved = () => { savedBox.innerHTML = ''; if (savedSigs.length) savedBox.append(el('b', { style: 'align-self:center' }, 'Reuse:')); savedSigs.forEach(s => savedBox.append(el('button', { type: 'button', title: 'Use this signature', onclick: () => onUse(s) }, el('img', { src: s.src, alt: 'saved signature' })))); };
    const use = h.btn('✅ Use this signature', () => {
      if (mode === 'draw' && !strokes) return h.toast('Draw your signature first', 'err');
      if (mode === 'type' && !name.value.trim()) return h.toast('Type your name first', 'err');
      if (mode === 'upload' && !upImg) return h.toast('Choose an image first', 'err');
      const c = trim(mode === 'draw' ? dc : mode === 'type' ? tc : uc); if (!c) return h.toast('The signature is empty', 'err');
      const s = { src: c.toDataURL('image/png'), w: c.width, h: c.height }; savedSigs.unshift(s); if (savedSigs.length > 6) savedSigs.pop(); drawSaved(); onUse(s);
    }, 'primary');
    const card = h.section(title, tabs, body, h.row(h.field('Ink', color), h.field('Pen', width), use), savedBox);
    show('draw'); drawSaved();
    return card;
  };

  /* ---------------- secure redaction (rasterize) ---------------- */
  P.secureRedact = async (bytes, boxes, { dpi = 150, stripMeta = true, onProgress } = {}) => {
    const L = await P.lib(); const src = await P.load(bytes); const pdf = await P.openJs(bytes);
    const out = await L.PDFDocument.create();
    for (let i = 0; i < src.getPageCount(); i++) {
      const list = boxes[i];
      if (!list || !list.length) { const [cp] = await out.copyPages(src, [i]); out.addPage(cp); continue; }
      onProgress && onProgress(i + 1);
      const pg = await pdf.getPage(i + 1); const vp = pg.getViewport({ scale: 1 });
      const k = dpi / 72; const c = await P.render(pg, k); const g = c.getContext('2d'); const sx = c.width / vp.width, sy = c.height / vp.height;
      g.fillStyle = '#000'; for (const b of list) g.fillRect(Math.floor(b.x * sx), Math.floor(b.y * sy), Math.ceil(b.w * sx) + 1, Math.ceil(b.h * sy) + 1);
      const img = await out.embedJpg(new Uint8Array(await (await h.toBlob(c, 'image/jpeg', 0.9)).arrayBuffer()));
      const page = out.addPage([vp.width, vp.height]); page.drawImage(img, { x: 0, y: 0, width: vp.width, height: vp.height });
      c.width = c.height = 1;
    }
    pdf.destroy();
    if (!stripMeta) P.copyInfo(src, out); else { out.setProducer(''); out.setCreator(''); }
    return out.save();
  };

  /* ---------------- bake objects into a PDF ---------------- */
  const FONT_CSS = { Helvetica: 'Helvetica, Arial, sans-serif', TimesRoman: "'Times New Roman', Times, serif", Courier: "'Courier New', Courier, monospace" };
  const pdfFontName = o => o.font + (o.bold ? 'Bold' : '');
  const hexRGB = async hex => P.hexColor(hex);
  P.bakeObjects = async (doc, objects) => {
    const L = await P.lib();
    for (const [pi, list] of Object.entries(objects)) {
      if (!list.length) continue;
      const page = doc.getPage(+pi); const v = P.vis(page); const H = v.H;
      const pt = (x, y) => v.toPdf(x, H - y);
      const path = pts => pts.map(([x, y], i) => { const p = pt(x, y); return (i ? 'L' : 'M') + p.x.toFixed(2) + ' ' + (-p.y).toFixed(2); }).join(' ');
      const stroke = async (pts, o) => page.drawSvgPath(path(pts), { x: 0, y: 0, borderColor: await hexRGB(o.color), borderWidth: o.width || 2, borderOpacity: o.opacity ?? 1, borderLineCap: L.LineCapStyle.Round });
      for (const o of list) {
        if (o.type === 'redact') continue;
        if (o.type === 'text') {
          const font = await P.font(doc, pdfFontName(o)); const color = await hexRGB(o.color);
          const lines = String(o.text).split('\n');
          for (let i = 0; i < lines.length; i++) { const t = P.needsUni(lines[i]) ? lines[i] : P.ansi(lines[i]); if (!t.trim()) continue; await P.textAt(page, t, o.x, H - (o.y + o.size * 0.8 + i * o.size * 1.2), { size: o.size, font, color, opacity: o.opacity ?? 1, vis: v }); }
        } else if (o.type === 'rect' || o.type === 'hl') {
          const r = v.rectToPdf(o.x, H - (o.y + o.h), o.x + o.w, H - o.y);
          if (o.type === 'hl') page.drawRectangle({ ...r, color: await hexRGB(o.color), opacity: o.opacity ?? 0.38, blendMode: L.BlendMode.Multiply });
          else page.drawRectangle({ ...r, color: o.fill ? await hexRGB(o.fill) : undefined, opacity: o.fill ? (o.opacity ?? 1) : undefined, borderColor: o.stroke ? await hexRGB(o.stroke) : undefined, borderWidth: o.stroke ? o.width : 0, borderOpacity: o.opacity ?? 1 });
        } else if (o.type === 'ellipse') {
          const c = pt(o.x + o.w / 2, o.y + o.h / 2); const sw = v.R % 180;
          page.drawEllipse({ x: c.x, y: c.y, xScale: (sw ? o.h : o.w) / 2, yScale: (sw ? o.w : o.h) / 2, color: o.fill ? await hexRGB(o.fill) : undefined, borderColor: o.stroke ? await hexRGB(o.stroke) : undefined, borderWidth: o.stroke ? o.width : 0, opacity: o.opacity ?? 1, borderOpacity: o.opacity ?? 1 });
        } else if (o.type === 'line') {
          await stroke([[o.x1, o.y1], [o.x2, o.y2]], o);
          if (o.arrow) { const a = Math.atan2(o.y2 - o.y1, o.x2 - o.x1), L2 = 6 + (o.width || 2) * 3; await stroke([[o.x2 - L2 * Math.cos(a - 0.45), o.y2 - L2 * Math.sin(a - 0.45)], [o.x2, o.y2], [o.x2 - L2 * Math.cos(a + 0.45), o.y2 - L2 * Math.sin(a + 0.45)]], o); }
        } else if (o.type === 'ink') { if (o.points.length > 1) await stroke(o.points, o); }
        else if (o.type === 'mark') { const y = o.style === 'strike' ? o.y + o.h * 0.55 : o.y + o.h - 1; await stroke([[o.x, y], [o.x + o.w, y]], { ...o, width: Math.max(1, o.h * 0.08) }); }
        else if (o.type === 'img') {
          const bytes = Uint8Array.from(atob(o.src.split(',')[1]), c => c.charCodeAt(0));
          const img = /^data:image\/jpe?g/.test(o.src) ? await doc.embedJpg(bytes) : await doc.embedPng(bytes);
          const a = pt(o.x, o.y + o.h);
          page.drawImage(img, { x: a.x, y: a.y, width: o.w, height: o.h, rotate: L.degrees(v.R), opacity: o.opacity ?? 1 });
        } else if (o.type === 'note') {
          const a = pt(o.x, o.y + 22), b = pt(o.x + 22, o.y);
          const annot = doc.context.obj({ Type: 'Annot', Subtype: 'Text', Rect: [Math.min(a.x, b.x), Math.min(a.y, b.y), Math.max(a.x, b.x), Math.max(a.y, b.y)], Contents: L.PDFHexString.fromText(o.text || ''), T: L.PDFHexString.fromText('Comment'), Name: 'Comment', C: [1, 0.78, 0.1], Open: false, F: 4, M: L.PDFString.fromDate(new Date()) });
          const ref = doc.context.register(annot);
          const arr = page.node.Annots(); if (arr) arr.push(ref); else page.node.set(L.PDFName.of('Annots'), doc.context.obj([ref]));
        }
      }
    }
  };

  /* ---------------- the editor engine ---------------- */
  const TOOLS = {
    select: ['🖐️', 'Select & move'], text: ['🔤', 'Add text'], hl: ['🖍️', 'Highlight'], underline: ['U̲', 'Underline'], strike: ['S̶', 'Strikethrough'],
    pen: ['✏️', 'Draw'], rect: ['▭', 'Rectangle'], ellipse: ['◯', 'Circle'], line: ['╱', 'Line'], arrow: ['➜', 'Arrow'], note: ['💬', 'Comment'],
    image: ['🖼️', 'Image'], sign: ['✍️', 'Signature'], whiteout: ['⬜', 'White-out'], redact: ['⬛', 'Redact box'], date: ['📅', 'Date'], check: ['✔️', 'Check mark'], cross: ['✖️', 'Cross'],
  };
  /**
   * cfg: { tools: [...], tabs: ['edit','form','pages','watermark'], suffix, primary }
   */
  const editor = async (root, cfg) => {
    let f = null, bytes = null, pdf = null, pageN = 0, nPages = 0, sizes = [], objects = {}, tool = cfg.tools[1] || 'select', sel = null, uid = 0;
    let hist = [], fut = [], scale = 1, alive = true, editing = null, pendingSig = null;
    const props = { color: cfg.color || '#e11d48', width: 2.5, size: 16, font: 'Helvetica', bold: false, fill: '', opacity: 1, hl: '#fcc005' };
    const shell = el('div', { class: 'mm-toolbody' }); shell.hidden = true;
    const tabsBar = el('div', { class: 'mmp-tabs' }); const tabBody = el('div', { class: 'mm-toolbody' });
    const result = P.resultBox();
    const snapshot = () => JSON.stringify(objects);
    const commit = () => { hist.push(snapshot()); if (hist.length > 80) hist.shift(); fut = []; };
    const undo = () => { if (!hist.length) return; fut.push(snapshot()); objects = JSON.parse(hist.pop()); sel = null; drawObjs(); paintStrip(); };
    const redo = () => { if (!fut.length) return; hist.push(snapshot()); objects = JSON.parse(fut.pop()); sel = null; drawObjs(); paintStrip(); };
    const list = () => (objects[pageN] = objects[pageN] || []);
    const totalObjs = () => Object.values(objects).reduce((s, l) => s + l.length, 0);

    /* stage */
    const stage = el('div', { class: 'mmpe-stage' }); const canvas = el('canvas'); const svg = sv('svg');
    stage.append(canvas, svg);
    const stageBox = el('div', { class: 'mmpe-stagebox' }, stage);
    const strip = el('div', { class: 'mmpe-strip' });
    const pageLbl = el('b'); const status = el('span', { class: 'mm-muted' });
    const W = () => sizes[pageN].W, Hh = () => sizes[pageN].H;
    const renderPage = async () => {
      const pg = await pdf.getPage(pageN + 1); const vp1 = pg.getViewport({ scale: 1 });
      const maxW = Math.max(320, Math.min(980, stageBox.clientWidth - 34));
      scale = maxW / vp1.width; const dpr = Math.min(2, window.devicePixelRatio || 1);
      const vp = pg.getViewport({ scale: scale * dpr });
      canvas.width = Math.floor(vp.width); canvas.height = Math.floor(vp.height); canvas.style.width = vp1.width * scale + 'px'; canvas.style.height = vp1.height * scale + 'px';
      const g = canvas.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height);
      await pg.render({ canvasContext: g, viewport: vp }).promise;
      svg.setAttribute('viewBox', `0 0 ${vp1.width} ${vp1.height}`);
      pageLbl.textContent = `Page ${pageN + 1} of ${nPages}`;
      drawObjs(); paintStrip();
    };
    const toPt = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * W() / r.width, (e.clientY - r.top) * Hh() / r.height]; };
    const objNode = o => {
      const g = sv('g', { class: 'obj', 'data-id': o.id });
      if (o.type === 'text') {
        const t = sv('text', { x: o.x, y: o.y + o.size * 0.8, 'font-size': o.size, fill: o.color, 'font-family': FONT_CSS[o.font], 'font-weight': o.bold ? 'bold' : 'normal', opacity: o.opacity ?? 1, 'xml:space': 'preserve' });
        String(o.text).split('\n').forEach((line, i) => { const ts = sv('tspan', { x: o.x, dy: i ? o.size * 1.2 : 0 }); ts.textContent = line || ' '; t.append(ts); });
        g.append(t);
      } else if (o.type === 'rect') g.append(sv('rect', { x: o.x, y: o.y, width: o.w, height: o.h, fill: o.fill || 'none', stroke: o.stroke || 'none', 'stroke-width': o.stroke ? o.width : 0, opacity: o.opacity ?? 1 }));
      else if (o.type === 'hl') g.append(sv('rect', { x: o.x, y: o.y, width: o.w, height: o.h, fill: o.color, 'fill-opacity': o.opacity ?? 0.38, style: 'mix-blend-mode:multiply' }));
      else if (o.type === 'redact') g.append(sv('rect', { x: o.x, y: o.y, width: o.w, height: o.h, fill: '#000', 'fill-opacity': 0.82, stroke: '#fb695f', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }));
      else if (o.type === 'ellipse') g.append(sv('ellipse', { cx: o.x + o.w / 2, cy: o.y + o.h / 2, rx: Math.abs(o.w / 2), ry: Math.abs(o.h / 2), fill: o.fill || 'none', stroke: o.stroke || 'none', 'stroke-width': o.stroke ? o.width : 0, opacity: o.opacity ?? 1 }));
      else if (o.type === 'line') {
        g.append(sv('line', { x1: o.x1, y1: o.y1, x2: o.x2, y2: o.y2, stroke: o.color, 'stroke-width': o.width, 'stroke-linecap': 'round', opacity: o.opacity ?? 1 }));
        if (o.arrow) { const a = Math.atan2(o.y2 - o.y1, o.x2 - o.x1), L2 = 6 + o.width * 3; g.append(sv('polyline', { points: `${o.x2 - L2 * Math.cos(a - .45)},${o.y2 - L2 * Math.sin(a - .45)} ${o.x2},${o.y2} ${o.x2 - L2 * Math.cos(a + .45)},${o.y2 - L2 * Math.sin(a + .45)}`, fill: 'none', stroke: o.color, 'stroke-width': o.width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: o.opacity ?? 1 })); }
        g.append(sv('line', { x1: o.x1, y1: o.y1, x2: o.x2, y2: o.y2, stroke: 'transparent', 'stroke-width': 12 }));
      } else if (o.type === 'ink') g.append(sv('polyline', { points: o.points.map(p => p.join(',')).join(' '), fill: 'none', stroke: o.color, 'stroke-width': o.width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: o.opacity ?? 1 }));
      else if (o.type === 'mark') { const y = o.style === 'strike' ? o.y + o.h * 0.55 : o.y + o.h - 1; g.append(sv('rect', { x: o.x, y: o.y, width: o.w, height: o.h, fill: 'transparent' }), sv('line', { x1: o.x, y1: y, x2: o.x + o.w, y2: y, stroke: o.color, 'stroke-width': Math.max(1, o.h * 0.08) })); }
      else if (o.type === 'img') g.append(sv('image', { href: o.src, x: o.x, y: o.y, width: o.w, height: o.h, preserveAspectRatio: 'none', opacity: o.opacity ?? 1 }));
      else if (o.type === 'note') { g.append(sv('rect', { x: o.x, y: o.y, width: 22, height: 22, rx: 4, fill: '#fcc005', stroke: '#1f0341', 'stroke-width': 1.5 })); const t = sv('text', { x: o.x + 4, y: o.y + 16, 'font-size': 14 }); t.textContent = '💬'; g.append(t); const tt = sv('title'); tt.textContent = o.text; g.append(tt); }
      return g;
    };
    const bbox = o => {
      if (o.type === 'line') return { x: Math.min(o.x1, o.x2), y: Math.min(o.y1, o.y2), w: Math.abs(o.x2 - o.x1), h: Math.abs(o.y2 - o.y1) };
      if (o.type === 'ink') { const xs = o.points.map(p => p[0]), ys = o.points.map(p => p[1]); return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }; }
      if (o.type === 'note') return { x: o.x, y: o.y, w: 22, h: 22 };
      if (o.type === 'text') { const n = svg.querySelector(`g[data-id="${o.id}"]`); if (n) { const b = n.getBBox(); return { x: b.x, y: b.y, w: b.width, h: b.height }; } return { x: o.x, y: o.y, w: 50, h: o.size }; }
      return { x: Math.min(o.x, o.x + o.w), y: Math.min(o.y, o.y + o.h), w: Math.abs(o.w), h: Math.abs(o.h) };
    };
    const drawObjs = () => {
      svg.innerHTML = '';
      for (const o of list()) svg.append(objNode(o));
      if (sel) {
        const o = list().find(x => x.id === sel); if (!o) { sel = null; return; }
        const b = bbox(o), p = 3;
        svg.append(sv('rect', { x: b.x - p, y: b.y - p, width: b.w + 2 * p, height: b.h + 2 * p, fill: 'none', stroke: '#7a3fd6', 'stroke-width': 1.2, 'stroke-dasharray': '5 3', 'pointer-events': 'none' }));
        if (!['note', 'line'].includes(o.type)) svg.append(sv('rect', { class: 'handle', x: b.x + b.w + p - 5, y: b.y + b.h + p - 5, width: 10, height: 10, fill: '#fcc005', stroke: '#1f0341', 'stroke-width': 1.2, style: 'cursor:nwse-resize' }));
      }
      status.textContent = totalObjs() ? `${totalObjs()} change${totalObjs() === 1 ? '' : 's'} so far` : '';
    };
    const paintStrip = () => strip.querySelectorAll('button').forEach((b, i) => { b.classList.toggle('on', i === pageN); b.classList.toggle('has', !!(objects[i] && objects[i].length)); });
    const add = o => { commit(); o.id = ++uid; list().push(o); sel = o.id; drawObjs(); paintStrip(); return o; };
    const findObj = id => list().find(x => x.id === +id);
    const moveObj = (o, dx, dy) => {
      if (o.type === 'line') { o.x1 += dx; o.x2 += dx; o.y1 += dy; o.y2 += dy; }
      else if (o.type === 'ink') o.points = o.points.map(([x, y]) => [x + dx, y + dy]);
      else { o.x += dx; o.y += dy; }
    };
    const resizeObj = (o, start, nx, ny, keep) => {
      const b = start.b; let nw = Math.max(4, nx - b.x), nh = Math.max(4, ny - b.y);
      if (keep || o.type === 'img' || o.type === 'text') { const k = Math.max(nw / b.w, nh / b.h); nw = b.w * k; nh = b.h * k; }
      if (o.type === 'text') o.size = Math.max(4, Math.round(start.o.size * nh / b.h * 10) / 10);
      else if (o.type === 'ink') { const kx = nw / (b.w || 1), ky = nh / (b.h || 1); o.points = start.o.points.map(([x, y]) => [b.x + (x - b.x) * kx, b.y + (y - b.y) * ky]); }
      else { o.w = nw; o.h = nh; o.x = b.x; o.y = b.y; }
    };
    /* pointer interaction */
    let act = null;
    svg.onpointerdown = e => {
      if (editing) return;
      const [x, y] = toPt(e); const target = e.target;
      if (target.classList.contains('handle')) { const o = findObj(sel); commit(); act = { kind: 'resize', o, start: { b: bbox(o), o: JSON.parse(JSON.stringify(o)) } }; svg.setPointerCapture(e.pointerId); return; }
      const g = target.closest && target.closest('g.obj');
      if (g && (tool === 'select' || !['pen', 'hl', 'underline', 'strike', 'rect', 'ellipse', 'line', 'arrow', 'whiteout', 'redact'].includes(tool))) {
        sel = +g.dataset.id; const o = findObj(sel); drawObjs(); commit(); act = { kind: 'move', o, x, y, moved: false }; svg.setPointerCapture(e.pointerId);
        if (e.detail === 2 && o.type === 'text') { act = null; editText(o); } else if (e.detail === 2 && o.type === 'note') { act = null; editNote(o); }
        return;
      }
      sel = null;
      if (tool === 'select') { drawObjs(); return; }
      if (tool === 'text') { e.preventDefault(); editText(null, x, y); return; }
      if (tool === 'date') { add({ type: 'text', x, y: y - props.size * 0.5, text: P.fmtDate(new Date(), 'us'), size: props.size, color: props.color, font: props.font, bold: props.bold }); return; }
      if (tool === 'check' || tool === 'cross') { const s = Math.max(8, props.size); add({ type: 'ink', points: tool === 'check' ? [[x - s * .4, y], [x - s * .1, y + s * .35], [x + s * .5, y - s * .45]] : [[x - s * .35, y - s * .35], [x + s * .35, y + s * .35]], color: props.color, width: Math.max(1.5, s / 7) }); if (tool === 'cross') { const o2 = list()[list().length - 1]; add({ type: 'ink', points: [[x + s * .35, y - s * .35], [x - s * .35, y + s * .35]], color: props.color, width: o2.width }); } return; }
      if (tool === 'note') { e.preventDefault(); editNote(null, x, y); return; }
      if (tool === 'sign' || tool === 'image') { if (pendingSig) { const s = pendingSig; const w = Math.min(W() * 0.45, tool === 'sign' ? 170 : s.w * 0.75), hh = w * s.h / s.w; add({ type: 'img', src: s.src, x: x - w / 2, y: y - hh / 2, w, h: hh, sig: tool === 'sign' }); setTool('select'); } else h.toast(tool === 'sign' ? 'Create a signature first (panel above)' : 'Choose an image first', 'err'); return; }
      commit();
      const base = { color: props.color, width: +props.width, opacity: +props.opacity };
      let o;
      if (tool === 'pen') o = { type: 'ink', points: [[x, y]], ...base };
      else if (tool === 'line' || tool === 'arrow') o = { type: 'line', x1: x, y1: y, x2: x, y2: y, arrow: tool === 'arrow', ...base };
      else if (tool === 'hl') o = { type: 'hl', x, y, w: 0, h: 0, color: props.hl, opacity: 0.38 };
      else if (tool === 'underline' || tool === 'strike') o = { type: 'mark', style: tool, x, y, w: 0, h: 0, color: props.color };
      else if (tool === 'rect' || tool === 'ellipse') o = { type: tool, x, y, w: 0, h: 0, stroke: props.color, fill: props.fill || '', width: +props.width, opacity: +props.opacity };
      else if (tool === 'whiteout') o = { type: 'rect', x, y, w: 0, h: 0, fill: '#ffffff', stroke: '', width: 0, opacity: 1 };
      else if (tool === 'redact') o = { type: 'redact', x, y, w: 0, h: 0 };
      if (!o) return;
      o.id = ++uid; list().push(o); act = { kind: 'draw', o, x, y }; svg.setPointerCapture(e.pointerId); drawObjs();
    };
    svg.onpointermove = e => {
      if (!act) return; const [x, y] = toPt(e); const o = act.o;
      if (act.kind === 'move') { moveObj(o, x - act.x, y - act.y); act.x = x; act.y = y; act.moved = true; }
      else if (act.kind === 'resize') resizeObj(o, act.start, x, y, e.shiftKey);
      else if (o.type === 'ink') o.points.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
      else if (o.type === 'line') { o.x2 = x; o.y2 = y; if (e.shiftKey) { const a = Math.round(Math.atan2(y - o.y1, x - o.x1) / (Math.PI / 4)) * Math.PI / 4, d = Math.hypot(x - o.x1, y - o.y1); o.x2 = o.x1 + d * Math.cos(a); o.y2 = o.y1 + d * Math.sin(a); } }
      else { o.x = Math.min(x, act.x); o.y = Math.min(y, act.y); o.w = Math.abs(x - act.x); o.h = Math.abs(y - act.y); if (e.shiftKey && (o.type === 'rect' || o.type === 'ellipse')) { o.w = o.h = Math.max(o.w, o.h); } }
      drawObjs();
    };
    svg.onpointerup = () => {
      if (!act) return; const o = act.o;
      if (act.kind === 'move' && !act.moved) hist.pop();
      if (act.kind === 'draw') {
        const tiny = o.type === 'ink' ? o.points.length < 2 : o.type === 'line' ? Math.hypot(o.x2 - o.x1, o.y2 - o.y1) < 3 : (o.w < 3 || o.h < 3);
        if (tiny) { if (o.type === 'ink' && o.points.length === 1) { o.points.push([o.points[0][0] + 0.5, o.points[0][1] + 0.5]); } else { objects[pageN] = list().filter(x => x !== o); hist.pop(); } }
        if (o.type === 'mark' && o.h < 3) { o.h = 12; }
        sel = tool === 'pen' ? null : o.id;
      }
      act = null; drawObjs(); paintStrip();
    };
    const finishEdit = () => { if (editing) editing.done(); };
    const floatBox = (x, y, size, value, color) => {
      const r = svg.getBoundingClientRect(); const k = r.width / W();
      const ta = el('textarea', { spellcheck: true }); ta.value = value || '';
      Object.assign(ta.style, { left: x * k + 'px', top: y * k + 'px', fontSize: size * k + 'px', color, minHeight: size * k * 1.3 + 'px' });
      stage.append(ta); ta.focus(); setTimeout(() => { if (ta.isConnected) ta.focus(); }, 0);
      const fit = () => { ta.style.width = '10px'; ta.style.width = Math.max(80, ta.scrollWidth + 12) + 'px'; ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
      ta.oninput = fit; fit();
      return ta;
    };
    const editText = (o, x, y) => {
      finishEdit();
      const ta = floatBox(o ? o.x : x, o ? o.y : y - props.size * 0.6, o ? o.size : props.size, o ? o.text : '', o ? o.color : props.color);
      ta.style.fontFamily = FONT_CSS[o ? o.font : props.font]; ta.style.fontWeight = (o ? o.bold : props.bold) ? 'bold' : 'normal';
      if (o) { const n = svg.querySelector(`g[data-id="${o.id}"]`); if (n) n.style.visibility = 'hidden'; }
      let closed = false;
      const done = (cancel) => {
        if (closed) return; closed = true; editing = null; const t = ta.value.replace(/\s+$/, ''); ta.remove();
        if (cancel) { drawObjs(); return; }
        if (o) { if (!t) { commit(); objects[pageN] = list().filter(q => q !== o); } else if (t !== o.text) { commit(); o.text = t; } drawObjs(); paintStrip(); }
        else if (t) add({ type: 'text', x, y: y - props.size * 0.6, text: t, size: +props.size, color: props.color, font: props.font, bold: props.bold, opacity: +props.opacity });
      };
      editing = { done: () => done(false) };
      ta.onblur = () => done(false);
      ta.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') done(true); if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) done(false); };
    };
    const editNote = (o, x, y) => {
      finishEdit();
      const ta = floatBox(o ? o.x + 24 : x, o ? o.y : y, 12, o ? o.text : '', '#1f0341'); ta.placeholder = 'Type a comment…'; ta.style.background = '#fff7c2'; ta.style.whiteSpace = 'pre-wrap'; ta.style.width = '220px';
      let closed = false;
      const done = () => { if (closed) return; closed = true; editing = null; const t = ta.value.trim(); ta.remove(); if (o) { commit(); if (t) o.text = t; else objects[pageN] = list().filter(q => q !== o); drawObjs(); } else if (t) add({ type: 'note', x, y, text: t }); };
      editing = { done }; ta.onblur = done; ta.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') { ta.value = o ? o.text : ''; done(); } };
    };
    const onKey = e => {
      if (shell.hidden || !alive || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
      if (!sel) return; const o = findObj(sel); if (!o) return;
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); commit(); objects[pageN] = list().filter(x => x !== o); sel = null; drawObjs(); paintStrip(); }
      const nud = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (nud) { e.preventDefault(); commit(); const k = e.shiftKey ? 10 : 1; moveObj(o, nud[0] * k, nud[1] * k); drawObjs(); }
    };
    document.addEventListener('keydown', onKey);

    /* tools + properties */
    const toolBox = el('div', { class: 'mmpe-tools' });
    const sigHost = el('div');
    const imgInput = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif', hidden: true });
    imgInput.onchange = async () => {
      const file = imgInput.files[0]; imgInput.value = ''; if (!file) return;
      const im = await h.loadImage(file); const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight));
      const { c, ctx } = h.canvas(im.naturalWidth * k, im.naturalHeight * k); ctx.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(im.src);
      const isJpg = /jpe?g/.test(file.type);
      pendingSig = { src: c.toDataURL(isJpg ? 'image/jpeg' : 'image/png', 0.9), w: c.width, h: c.height };
      const w = Math.min(W() * 0.5, c.width * 0.75), hh = w * c.height / c.width;
      add({ type: 'img', src: pendingSig.src, x: (W() - w) / 2, y: (Hh() - hh) / 2, w, h: hh }); setTool('select');
      h.toast('Image added: drag to move, pull the yellow corner to resize');
    };
    const setTool = t => {
      finishEdit(); tool = t; toolBox.querySelectorAll('.mmpe-tool').forEach(b => b.classList.toggle('on', b.dataset.t === t));
      svg.style.cursor = t === 'select' ? 'default' : t === 'text' ? 'text' : 'crosshair';
      sigHost.innerHTML = '';
      if (t === 'sign') sigHost.append(P.signaturePad(s => { pendingSig = s; const w = Math.min(W() * 0.4, 170), hh = w * s.h / s.w; add({ type: 'img', src: s.src, x: (W() - w) / 2, y: Hh() * 0.75 - hh / 2, w, h: hh, sig: true }); setTool('select'); h.toast('Signature placed: drag it where it belongs ✍️'); }));
      if (t === 'image') imgInput.click();
      syncProps();
    };
    for (const t of cfg.tools) { const [ic, label] = TOOLS[t]; toolBox.append(el('button', { type: 'button', class: 'mmpe-tool', 'data-t': t, onclick: () => setTool(t), title: label }, el('span', null, ic), label)); }
    toolBox.append(imgInput, el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;margin-top:6px' }, h.btn('↶ Undo', undo, 'small'), h.btn('↷ Redo', redo, 'small'), h.btn('🗑️ Delete', () => { if (!sel) return h.toast('Select something first'); commit(); objects[pageN] = list().filter(x => x.id !== sel); sel = null; drawObjs(); paintStrip(); }, 'small')));
    const pColor = h.color(props.color), pHl = h.select([['#fcc005', '🟨 Yellow'], ['#6ee7b7', '🟩 Green'], ['#93c5fd', '🟦 Blue'], ['#f9a8d4', '🩷 Pink']], props.hl);
    const pWidth = h.select([['1', 'Fine'], ['2.5', 'Normal'], ['4', 'Thick'], ['7', 'Marker']], '2.5');
    const pSize = h.num({ value: props.size, min: 4, max: 200, style: 'width:70px' });
    const pFont = h.select([['Helvetica', 'Sans'], ['TimesRoman', 'Serif'], ['Courier', 'Mono']], 'Helvetica'); const pBold = h.check('Bold', false);
    const pFill = h.select([['', 'No fill'], ['same', 'Filled']], ''); const pOp = h.select([['1', '100%'], ['0.75', '75%'], ['0.5', '50%'], ['0.3', '30%']], '1');
    const propBar = el('div', { class: 'mmpe-props' });
    const lbl = (t, c) => el('label', null, t, c);
    const fields = { color: lbl('Color', pColor), hl: lbl('Highlighter', pHl), width: lbl('Line', pWidth), size: lbl('Size', pSize), font: lbl('Font', pFont), bold: pBold, fill: lbl('Shape', pFill), op: lbl('Opacity', pOp) };
    propBar.append(...Object.values(fields));
    const syncProps = () => {
      const o = sel && findObj(sel); const t = o ? ({ text: 'text', ink: 'pen', line: 'line', rect: 'rect', ellipse: 'ellipse', hl: 'hl', mark: 'underline', img: 'image' }[o.type] || tool) : tool;
      const show = { color: ['text', 'pen', 'line', 'arrow', 'rect', 'ellipse', 'underline', 'strike', 'date', 'check', 'cross'], hl: ['hl'], width: ['pen', 'line', 'arrow', 'rect', 'ellipse'], size: ['text', 'date', 'check', 'cross'], font: ['text', 'date'], bold: ['text', 'date'], fill: ['rect', 'ellipse'], op: ['pen', 'rect', 'ellipse', 'text', 'image', 'line', 'arrow'] };
      let any = false; for (const k in fields) { fields[k].hidden = !show[k].includes(t); any = any || !fields[k].hidden; }
      propBar.hidden = !any;
      if (o) { if (o.color && /^#/.test(o.color) && o.type !== 'hl') pColor.value = o.color; if (o.stroke) pColor.value = o.stroke; if (o.size) pSize.value = o.size; if (o.font) pFont.value = o.font; }
    };
    const applyProps = () => {
      props.color = pColor.value; props.hl = pHl.value; props.width = +pWidth.value; props.size = +pSize.value || 16; props.font = pFont.value; props.bold = pBold.input.checked; props.opacity = +pOp.value; props.fill = pFill.value ? pColor.value : '';
      const o = sel && findObj(sel); if (!o) return; commit();
      if (o.type === 'text') Object.assign(o, { color: props.color, size: props.size, font: props.font, bold: props.bold, opacity: props.opacity });
      else if (o.type === 'ink' || o.type === 'line') Object.assign(o, { color: props.color, width: props.width, opacity: props.opacity });
      else if (o.type === 'rect' && o.fill !== '#ffffff' || o.type === 'ellipse') Object.assign(o, { stroke: props.color, width: props.width, fill: props.fill, opacity: props.opacity });
      else if (o.type === 'hl') o.color = props.hl; else if (o.type === 'mark') o.color = props.color; else if (o.type === 'img') o.opacity = props.opacity;
      drawObjs();
    };
    [pColor, pHl, pWidth, pSize, pFont, pBold.input, pFill, pOp].forEach(i => i.addEventListener('input', applyProps));
    svg.addEventListener('pointerup', syncProps);

    /* bake everything into bytes */
    const formState = { apply: null };
    const bake = async () => {
      finishEdit();
      const doc = await P.load(bytes);
      if (formState.apply) await formState.apply(doc);
      await P.bakeObjects(doc, objects);
      let out = await doc.save();
      const red = {}; let nRed = 0;
      for (const [pi, l] of Object.entries(objects)) { const r = l.filter(o => o.type === 'redact').map(o => ({ x: o.x, y: o.y, w: o.w, h: o.h })); if (r.length) { red[pi] = r; nRed += r.length; } }
      if (nRed) out = await P.secureRedact(out, red, cfg.redactOpts ? cfg.redactOpts() : {});
      return { out, nRed };
    };
    const reload = async (newBytes) => {
      bytes = newBytes; objects = {}; hist = []; fut = []; sel = null; formState.apply = null;
      if (pdf) pdf.destroy(); pdf = await P.openJs(bytes); nPages = pdf.numPages; pageN = Math.min(pageN, nPages - 1);
      sizes = []; strip.innerHTML = '';
      for (let i = 1; i <= nPages; i++) { const pg = await pdf.getPage(i); const vp = pg.getViewport({ scale: 1 }); sizes.push({ W: vp.width, H: vp.height }); const n = i - 1; strip.append(el('button', { type: 'button', title: 'Page ' + i, onclick: () => { finishEdit(); pageN = n; sel = null; renderPage(); } }, el('img', { alt: 'Page ' + i }))); }
      await renderPage();
      (async () => { for (let i = 1; i <= nPages && alive; i++) { try { const c = await P.renderFit(pdf, i, 110); const im = strip.children[i - 1] && strip.children[i - 1].querySelector('img'); if (im) im.src = c.toDataURL('image/jpeg', .7); } catch { } } })();
    };
    const saveBtn = h.btn(cfg.primary || '💾 Save PDF', () => h.busy(saveBtn, async () => {
      const { out, nRed } = await bake();
      result.show(out, `${f.base}-${cfg.suffix}.pdf`, { note: nRed ? `${nRed} area(s) securely redacted` : `${totalObjs()} change(s) applied` });
    }), 'primary');

    /* tabs */
    const editView = el('div', { class: 'mm-toolbody' },
      el('div', { class: 'mmp-bar' }, h.btn('◀', () => { if (pageN > 0) { finishEdit(); pageN--; sel = null; renderPage(); } }, 'small'), pageLbl, h.btn('▶', () => { if (pageN < nPages - 1) { finishEdit(); pageN++; sel = null; renderPage(); } }, 'small'), status, el('span', { class: 'mmp-spacer' }), saveBtn),
      strip, sigHost, cfg.extra ? cfg.extra({ get pdf() { return pdf; }, add, addTo: (pi, o) => { o.id = ++uid; (objects[pi] = objects[pi] || []).push(o); }, commit, redraw: () => { drawObjs(); paintStrip(); }, clear: type => { commit(); for (const k in objects) objects[k] = objects[k].filter(o => o.type !== type); drawObjs(); paintStrip(); }, sizes: () => sizes, count: type => Object.values(objects).flat().filter(o => o.type === type).length }) : null, el('div', { class: 'mmpe-wrap' }, toolBox, el('div', { class: 'mm-toolbody' }, propBar, stageBox)));
    const tabDefs = {
      edit: ['✏️ Edit pages', () => editView],
      form: ['📝 Fill form', () => formView()],
      pages: ['🗂️ Organize pages', () => pagesView()],
      watermark: ['💧 Watermark', () => wmView()],
    };
    let curTab = 'edit';
    const showTab = async t => {
      if (t !== 'edit' && t !== 'form' && totalObjs()) { const { out } = await bake(); await reload(out); h.toast('Your edits were applied first ✨'); }
      curTab = t; tabsBar.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
      tabBody.innerHTML = ''; tabBody.append(await tabDefs[t][1]());
      if (t === 'edit') renderPage();
    };
    if (cfg.tabs && cfg.tabs.length > 1) cfg.tabs.forEach(t => tabsBar.append(el('button', { type: 'button', 'data-t': t, class: t === 'edit' ? 'on' : '', onclick: () => h.busy(null, () => showTab(t)) }, tabDefs[t][0])));
    const formView = async () => {
      const L = await P.lib(); const doc = await P.load(bytes); const form = doc.getForm(); const fl = form.getFields();
      if (!fl.length) return h.note('This PDF has no fillable form fields. Use “Add text” in Edit pages to type on it instead.', 'warn');
      const inputs = [];
      const rows = fl.map(fd => {
        const name = fd.getName(); let ctl;
        try {
          if (fd instanceof L.PDFTextField) { ctl = fd.isMultiline() ? h.textarea({ rows: 3, value: fd.getText() || '' }) : h.input({ value: fd.getText() || '' }); inputs.push([name, 'text', ctl]); }
          else if (fd instanceof L.PDFCheckBox) { ctl = h.check('Checked', fd.isChecked()); inputs.push([name, 'check', ctl.input]); }
          else if (fd instanceof L.PDFDropdown || fd instanceof L.PDFOptionList) { ctl = h.select([['', '(none)'], ...fd.getOptions()], fd.getSelected()[0] || ''); inputs.push([name, 'select', ctl]); }
          else if (fd instanceof L.PDFRadioGroup) { ctl = h.select([['', '(none)'], ...fd.getOptions()], fd.getSelected() || ''); inputs.push([name, 'radio', ctl]); }
          else ctl = el('span', { class: 'mm-muted' }, '(not fillable here)');
        } catch { ctl = el('span', { class: 'mm-muted' }, '(unsupported)'); }
        return h.field(name, ctl);
      });
      const flat = h.check('Flatten the form when saving (fields become plain text, no longer editable)', false);
      formState.apply = async d => {
        const fm = d.getForm();
        for (const [name, kind, ctl] of inputs) {
          try {
            if (kind === 'text') { const tf = fm.getTextField(name); try { tf.setText(ctl.value); } catch { tf.setText(P.ansi(ctl.value)); } }
            else if (kind === 'check') { const cb = fm.getCheckBox(name); ctl.checked ? cb.check() : cb.uncheck(); }
            else if (kind === 'select') { const dd = fm.getField(name); if (ctl.value) dd.select(ctl.value); else if (dd.clear) dd.clear(); }
            else if (kind === 'radio') { const rg = fm.getRadioGroup(name); if (ctl.value) rg.select(ctl.value); else rg.clear(); }
          } catch (e) { console.warn(name, e); }
        }
        try { fm.updateFieldAppearances(await P.font(d, 'Helvetica')); } catch (e) { console.warn(e); }
        if (flat.input.checked) fm.flatten({ updateFieldAppearances: false });
      };
      return h.card(el('div', { class: 'mm-toolbody' }, h.note(`${fl.length} field${fl.length === 1 ? '' : 's'} found. Fill them in, then press save.`, 'ok'), h.grid(...rows), flat, h.row(h.btn('💾 Save filled PDF', e => h.busy(e.currentTarget, async () => { const { out } = await bake(); result.show(out, `${f.base}-filled.pdf`); }), 'primary'))));
    };
    const pagesView = async () => {
      const host = el('div', { class: 'mm-toolbody' });
      await P.organizer(host, { bytes, name: f.name, base: f.base }, 'organize', { apply: async nb => { await reload(nb); h.toast('Pages updated ✨'); showTab('edit'); } });
      host.querySelector('.mmp-bar').closest('.mm-card').after(h.note('When you press Save here, the new page order goes back into the editor.'));
      return host;
    };
    const wmView = async () => {
      const text = h.input({ value: 'DRAFT' }), size = h.num({ value: 64 }), color = h.color('#7a3fd6'), op = h.range({ min: 5, max: 100, value: 22 }), ang = h.num({ value: 45 });
      const tile = h.check('Tile across the page', false);
      const prev = P.previewer();
      const doIt = async preview => {
        const L = await P.lib(); const doc = await P.load(bytes);
        let pages = doc.getPages();
        if (preview) { const d = await L.PDFDocument.create(); const [cp] = await d.copyPages(doc, [pageN]); d.addPage(cp); return run(d, d.getPages()); }
        return run(doc, pages);
        async function run(d, pg) { await P.watermark(d, pg, { text: text.value, size: +size.value || 60, color: await P.hexColor(color.value), font: await P.font(d, 'HelveticaBold'), opacity: (+op.value) / 100, angle: +ang.value || 0, tile: tile.input.checked }); return d.save(); }
      };
      const refresh = h.debounce(async () => { try { await prev.show(await doIt(true)); } catch (e) { h.toast(e.message, 'err'); } }, 300);
      const box = h.grid(h.card(el('div', { class: 'mm-toolbody' }, h.field('Text', text), h.row(h.field('Size', size), h.field('Color', color), h.field('Angle', ang)), h.field('Opacity', op), tile,
        h.row(h.btn('💧 Apply to every page', e => h.busy(e.currentTarget, async () => { await reload(await doIt(false)); h.toast('Watermark added ✨'); showTab('edit'); }), 'primary')))), h.card(prev));
      box.addEventListener('input', refresh); refresh();
      return box;
    };

    shell.append(cfg.tabs && cfg.tabs.length > 1 ? tabsBar : '', tabBody, result);
    tabBody.append(editView);
    P.pickPdf(root, { onFile: async ff => { f = ff; shell.hidden = false; tabBody.innerHTML = ''; tabBody.append(editView); curTab = 'edit'; tabsBar.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === 'edit')); await reload(ff.bytes); f.pages = nPages; setTool(cfg.start || cfg.tools[1] || 'select'); } });
    root.append(shell);
    const ro = new ResizeObserver(h.debounce(() => { if (pdf && curTab === 'edit' && !editing) renderPage(); }, 250)); ro.observe(stageBox);
    return () => { alive = false; ro.disconnect(); document.removeEventListener('keydown', onKey); if (pdf) pdf.destroy(); };
  };

  /* ---------------- the five tools ---------------- */
  reg('pdf-editor', root => {
    root.append(h.note('Click a tool, then click or drag on the page. Double-click text to change it. Use “White-out” to cover old text, then type new text on top.'));
    return editor(root, { tools: ['select', 'text', 'image', 'sign', 'whiteout', 'hl', 'pen', 'rect', 'ellipse', 'line', 'arrow', 'note', 'check', 'date', 'redact'], start: 'text', tabs: ['edit', 'form', 'pages'], suffix: 'edited', color: '#1f0341', primary: '💾 Save PDF' });
  });
  reg('pdf-studio', root => {
    root.append(h.note('One workspace: switch between the tabs to organize pages, annotate, sign and watermark, then save once.'));
    return editor(root, { tools: ['select', 'hl', 'underline', 'strike', 'pen', 'text', 'note', 'rect', 'ellipse', 'arrow', 'sign', 'date', 'check', 'image', 'whiteout'], start: 'hl', tabs: ['edit', 'pages', 'watermark', 'form'], suffix: 'studio', primary: '💾 Save PDF' });
  });
  reg('pdf-annotate', root => editor(root, { tools: ['select', 'hl', 'underline', 'strike', 'pen', 'note', 'text', 'arrow', 'rect', 'ellipse', 'line', 'check', 'cross'], start: 'hl', suffix: 'annotated', primary: '💾 Save annotated PDF' }));
  reg('pdf-sign', root => {
    root.append(h.note('Pick ✍️ Signature, make your signature, then drag it into place. Pull the yellow corner to resize it. Add the date or your printed name with the other tools.'));
    return editor(root, { tools: ['select', 'sign', 'text', 'date', 'check', 'cross', 'image'], start: 'sign', suffix: 'signed', color: '#0b1f6b', primary: '✍️ Save signed PDF' });
  });
  reg('pdf-redact', root => {
    const dpi = h.select([['150', '150 DPI (smaller file)'], ['200', '200 DPI'], ['300', '300 DPI (sharp)']], '200');
    const strip = h.check('Remove document info (author, title, software)', true);
    root.append(h.note('Real redaction: every page you mark is flattened into a picture with the black boxes burned in, so the hidden words cannot be copied, searched or recovered. Text on those pages will no longer be selectable; pages you don’t mark stay as they are.', 'warn'));
    return editor(root, {
      tools: ['select', 'redact'], start: 'redact', suffix: 'redacted', primary: '⬛ Apply redaction & download',
      redactOpts: () => ({ dpi: +dpi.value, stripMeta: strip.input.checked }),
      extra: api => {
        const q = h.input({ placeholder: 'Word, name, number…' }); const cs = h.check('Match case', false); const whole = h.check('Whole words', false);
        const pat = h.select([['', 'Exact text'], ['email', 'All email addresses'], ['phone', 'All phone numbers'], ['ssn', 'All SSN-like numbers (123-45-6789)'], ['card', 'All card-like numbers']], '');
        const info = el('span', { class: 'mm-muted' });
        const find = h.btn('🔍 Find & mark', () => h.busy(find, async () => {
          const pdf = api.pdf; let count = 0; api.commit();
          const RX = { email: /[\w.+-]+@[\w-]+\.[\w.-]+/g, phone: /(\+?\d{1,2}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/g, ssn: /\b\d{3}-\d{2}-\d{4}\b/g, card: /\b(?:\d[ -]?){13,16}\b/g };
          let rx;
          if (pat.value) rx = new RegExp(RX[pat.value].source, 'g');
          else { const s = q.value.trim(); if (!s) throw new Error('Type something to find.'); const esc = s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); rx = new RegExp(whole.input.checked ? `\\b${esc}\\b` : esc, cs.input.checked ? 'g' : 'gi'); }
          for (let i = 1; i <= pdf.numPages; i++) {
            const pg = await pdf.getPage(i); const vp = pg.getViewport({ scale: 1 }); const tc = await pg.getTextContent();
            for (const it of tc.items) {
              if (!it.str) continue; rx.lastIndex = 0; let m;
              while ((m = rx.exec(it.str))) {
                if (!m[0]) { rx.lastIndex++; continue; }
                const [a, b, c, d, e, ff] = it.transform; const size = Math.hypot(c, d) || 10; const len = it.str.length || 1;
                const t0 = m.index / len, t1 = (m.index + m[0].length) / len; const ux = a / Math.hypot(a, b) || 1, uy = b / Math.hypot(a, b) || 0;
                const pts = [[t0, -0.25], [t1, -0.25], [t0, 1.0], [t1, 1.0]].map(([t, k]) => { const x = e + it.width * t * ux - size * k * uy, y = ff + it.width * t * uy + size * k * ux; return vp.convertToViewportPoint(x, y); });
                const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); const pad = 1.2;
                api.addTo(i - 1, { type: 'redact', x: Math.min(...xs) - pad, y: Math.min(...ys) - pad, w: Math.max(...xs) - Math.min(...xs) + 2 * pad, h: Math.max(...ys) - Math.min(...ys) + 2 * pad });
                count++;
              }
            }
          }
          api.redraw(); info.textContent = count ? `Marked ${count} match${count === 1 ? '' : 'es'}. Check each page (pages with a red dot have boxes).` : 'No matches found.';
          if (!count) h.toast('No matches found');
        }), 'teal');
        return h.section('Find text to black out', h.row(h.field('Find', q), h.field('Or a pattern', pat), find), h.row(cs, whole, info, h.btn('Remove all boxes', () => api.clear('redact'), 'small')), h.row(h.field('Quality of redacted pages', dpi), strip),
          el('div', { class: 'mm-muted' }, 'Tip: also drag boxes by hand over pictures, signatures or anything the search cannot find.'));
      },
    });
  });
})();
