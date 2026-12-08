/* Social media tools for Mr. Morris' Magic Site.
 * Engines: canvas image templates (all fixed-size makers), resizer, profile picture, character counting, caption helpers, thread splitter. */
(function () {
  'use strict';

  const CSS = `
.so-wrap{display:grid;grid-template-columns:minmax(280px,380px) 1fr;gap:14px;align-items:start}
@media(max-width:900px){.so-wrap{grid-template-columns:1fr}}
.so-side{display:flex;flex-direction:column;gap:12px}
.so-side .mm-card{padding:12px 14px}
.so-side .mm-h3{font-size:16px;margin-bottom:8px}
.so-stage{position:sticky;top:90px;display:flex;flex-direction:column;gap:10px}
.so-canvas{display:block;max-width:100%;max-height:68vh;width:auto;height:auto;margin:0 auto;border:2.5px solid var(--line);border-radius:10px;background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/20px 20px;box-shadow:var(--shadow-s)}
.so-chips{display:flex;flex-wrap:wrap;gap:6px}
.so-chips .mm-btn.on{background:var(--gold);color:var(--plum)}
.so-sw{width:30px;height:30px;border-radius:50%;border:2.5px solid var(--line);cursor:pointer;padding:0}
.so-meta{font-size:13px;color:var(--muted);text-align:center}
.so-bar{height:9px;border:2px solid var(--line);border-radius:99px;background:var(--field);overflow:hidden;min-width:80px}
.so-bar>i{display:block;height:100%;background:var(--teal)}
.so-bar.warn>i{background:var(--gold)}.so-bar.over>i{background:var(--coral)}
.so-over{color:var(--coral);font-weight:800}
.so-post{border:2.5px solid var(--line);border-radius:14px;padding:12px 14px;background:var(--field);margin-bottom:10px;box-shadow:var(--shadow-s)}
.so-post p{margin:0 0 8px;white-space:pre-wrap;word-break:break-word}
.so-post .mm-row{align-items:center}
.so-fold{white-space:pre-wrap;word-break:break-word;background:var(--field);border:2px dashed var(--line);border-radius:10px;padding:10px;font-size:15px}
.so-fold b{color:var(--muted)}
`;
  const css = () => { if (!document.getElementById('so-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'so-css', textContent: CSS })); };

  const segG = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  const graphemes = s => segG ? Array.from(segG.segment(s), x => x.segment) : Array.from(s);
  const slug = s => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

  /* ---------------- sizes & safe zones ---------------- */
  const SIZES = {
    'instagram-post': { name: 'Instagram post (square)', w: 1080, h: 1080, guides: [{ t: 'rect', x: 135, y: 0, w: 810, h: 1080, label: 'Profile grid shows this 3:4 area' }] },
    'instagram-portrait': { name: 'Instagram post (portrait 4:5)', w: 1080, h: 1350, guides: [{ t: 'rect', x: 33, y: 0, w: 1013, h: 1350, label: 'Profile grid crop (3:4)' }] },
    'instagram-story': { name: 'Instagram / Facebook story', w: 1080, h: 1920, box: { x: 80, y: 270, w: 920, h: 1310 }, guides: [{ t: 'zone', x: 0, y: 0, w: 1080, h: 250, label: 'Profile name & progress bar' }, { t: 'zone', x: 0, y: 1580, w: 1080, h: 340, label: 'Reply box & buttons' }] },
    'tiktok': { name: 'TikTok / Reels / Shorts cover', w: 1080, h: 1920, box: { x: 80, y: 240, w: 820, h: 1200 }, guides: [{ t: 'zone', x: 0, y: 0, w: 1080, h: 200, label: 'Top tabs' }, { t: 'zone', x: 920, y: 600, w: 160, h: 900, label: 'Buttons' }, { t: 'zone', x: 0, y: 1500, w: 1080, h: 420, label: 'Caption & sound' }] },
    'x-post': { name: 'X / Twitter post', w: 1600, h: 900, guides: [{ t: 'rect', x: 0, y: 0, w: 1600, h: 900, inset: 70, label: 'Keep key content inside' }] },
    'x-header': { name: 'X / Twitter header', w: 1500, h: 500, box: { x: 440, y: 70, w: 990, h: 340 }, guides: [{ t: 'circle', cx: 215, cy: 470, r: 150, label: 'Profile photo covers this (approx.)' }, { t: 'rect', x: 0, y: 60, w: 1500, h: 380, label: 'Safe band on phones (approx.)' }] },
    'linkedin-post': { name: 'LinkedIn post', w: 1200, h: 627, guides: [{ t: 'rect', x: 0, y: 0, w: 1200, h: 627, inset: 60, label: 'Keep key content inside' }] },
    'linkedin-banner': { name: 'LinkedIn banner', w: 1584, h: 396, box: { x: 420, y: 40, w: 1110, h: 300 }, guides: [{ t: 'circle', cx: 210, cy: 396, r: 150, label: 'Profile photo (approx.)' }, { t: 'rect', x: 0, y: 0, w: 1584, h: 396, inset: 40, label: 'Phones crop the edges' }] },
    'facebook-post': { name: 'Facebook post / link', w: 1200, h: 630, guides: [{ t: 'rect', x: 0, y: 0, w: 1200, h: 630, inset: 60, label: 'Keep key content inside' }] },
    'facebook-cover': { name: 'Facebook cover', w: 851, h: 315, box: { x: 120, y: 30, w: 611, h: 255 }, guides: [{ t: 'rect', x: 105, y: 0, w: 640, h: 315, label: 'Phones show this middle part (approx.)' }] },
    'youtube-thumbnail': { name: 'YouTube thumbnail', w: 1280, h: 720, guides: [{ t: 'zone', x: 1060, y: 630, w: 190, h: 64, label: 'Video length' }, { t: 'rect', x: 0, y: 0, w: 1280, h: 720, inset: 50, label: '' }] },
    'youtube-banner': { name: 'YouTube channel banner', w: 2560, h: 1440, box: { x: 547, y: 548, w: 1466, h: 344 }, guides: [{ t: 'rect', x: 0, y: 508, w: 2560, h: 423, label: 'Desktop' }, { t: 'rect', x: 352, y: 508, w: 1855, h: 423, label: 'Tablet' }, { t: 'rect', x: 507, y: 508, w: 1546, h: 423, label: 'Safe area: shows on every device', strong: true }, { t: 'rect', x: 0, y: 0, w: 2560, h: 1440, label: 'TV shows everything' }] },
    'og-image': { name: 'Open Graph / link preview', w: 1200, h: 630, guides: [{ t: 'rect', x: 285, y: 0, w: 630, h: 630, label: 'Some apps crop to this square' }, { t: 'rect', x: 0, y: 0, w: 1200, h: 630, inset: 60, label: '' }] },
    'pinterest': { name: 'Pinterest pin', w: 1000, h: 1500, guides: [{ t: 'zone', x: 860, y: 1390, w: 120, h: 90, label: 'Buttons' }] },
    'custom': { name: 'Custom size', w: 1200, h: 1200, guides: [] },
  };

  /* ---------------- drawing helpers ---------------- */
  function coverRect(iw, ih, W, H, posX = 50, posY = 50, zoom = 1) {
    const s = Math.max(W / iw, H / ih) * zoom;
    const w = iw * s, hh = ih * s;
    return { x: (W - w) * posX / 100, y: (H - hh) * posY / 100, w, h: hh };
  }
  function containRect(iw, ih, W, H) { const s = Math.min(W / iw, H / ih); const w = iw * s, hh = ih * s; return { x: (W - w) / 2, y: (H - hh) / 2, w, h: hh }; }
  /** Blur that works everywhere: shrink then enlarge (several passes) */
  function softBlur(src, W, H, amount) {
    const k = Math.max(2, Math.min(64, amount));
    const sw = Math.max(1, Math.round(W / k)), sh = Math.max(1, Math.round(H / k));
    const a = document.createElement('canvas'); a.width = sw; a.height = sh;
    const ac = a.getContext('2d'); ac.imageSmoothingQuality = 'high'; ac.drawImage(src, 0, 0, sw, sh);
    const b = document.createElement('canvas'); b.width = Math.max(1, sw * 2); b.height = Math.max(1, sh * 2);
    const bc = b.getContext('2d'); bc.imageSmoothingQuality = 'high'; bc.drawImage(a, 0, 0, b.width, b.height);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const cc = c.getContext('2d'); cc.imageSmoothingQuality = 'high'; cc.drawImage(b, 0, 0, W, H);
    return c;
  }
  function drawImageCover(ctx, img, x, y, w, h, posX, posY, zoom, blur) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const r = coverRect(img.naturalWidth || img.width, img.naturalHeight || img.height, w, h, posX, posY, zoom);
    if (blur > 0) {
      const tmp = document.createElement('canvas'); tmp.width = Math.round(w); tmp.height = Math.round(h);
      tmp.getContext('2d').drawImage(img, r.x, r.y, r.w, r.h);
      ctx.drawImage(softBlur(tmp, tmp.width, tmp.height, blur), x, y, w, h);
    } else ctx.drawImage(img, x + r.x, y + r.y, r.w, r.h);
    ctx.restore();
  }
  function linGrad(ctx, x, y, w, h, angle, stops) {
    const a = (angle - 90) * Math.PI / 180, cx = x + w / 2, cy = y + h / 2;
    const len = Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a));
    const g = ctx.createLinearGradient(cx - Math.cos(a) * len / 2, cy - Math.sin(a) * len / 2, cx + Math.cos(a) * len / 2, cy + Math.sin(a) * len / 2);
    stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
    return g;
  }
  function roundRect(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  const hexA = (hex, a) => { const m = hex.replace('#', ''); const n = parseInt(m.length === 3 ? m.replace(/./g, '$&$&') : m, 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  const lum = hex => { const m = hex.replace('#', ''); const n = parseInt(m.length === 3 ? m.replace(/./g, '$&$&') : m, 16); return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };

  function drawGuides(ctx, P, W, H) {
    const lw = Math.max(2, Math.round(Math.min(W, H) / 300));
    const fs = Math.max(14, Math.round(Math.min(W, H) / 32));
    ctx.save();
    ctx.font = `700 ${fs}px system-ui, sans-serif`; ctx.textBaseline = 'top';
    const label = (txt, x, y, col) => { if (!txt) return; const tw = ctx.measureText(txt).width; ctx.fillStyle = col; ctx.fillRect(x, y, tw + fs * 0.8, fs * 1.5); ctx.fillStyle = '#fff'; ctx.fillText(txt, x + fs * 0.4, y + fs * 0.25); };
    for (const g of P.guides || []) {
      if (g.t === 'zone') {
        ctx.fillStyle = 'rgba(251,105,95,.30)'; ctx.fillRect(g.x, g.y, g.w, g.h);
        ctx.setLineDash([]); ctx.strokeStyle = 'rgba(251,105,95,.9)'; ctx.lineWidth = lw; ctx.strokeRect(g.x, g.y, g.w, g.h);
        label('⛔ ' + g.label, g.x + lw * 3, g.y + lw * 3, 'rgba(180,40,30,.9)');
      } else if (g.t === 'circle') {
        ctx.fillStyle = 'rgba(251,105,95,.28)'; ctx.beginPath(); ctx.arc(g.cx, g.cy, g.r, 0, Math.PI * 2); ctx.fill();
        ctx.setLineDash([lw * 4, lw * 3]); ctx.strokeStyle = 'rgba(251,105,95,.95)'; ctx.lineWidth = lw; ctx.stroke();
        label(g.label, Math.max(4, g.cx - g.r), Math.max(4, g.cy - g.r - fs * 1.8), 'rgba(180,40,30,.9)');
      } else {
        const i = g.inset || 0;
        ctx.setLineDash([lw * 5, lw * 4]); ctx.strokeStyle = g.strong ? 'rgba(2,187,176,1)' : 'rgba(0,200,255,.9)'; ctx.lineWidth = g.strong ? lw * 2 : lw;
        ctx.strokeRect(g.x + i + lw / 2, g.y + i + lw / 2, g.w - 2 * i - lw, g.h - 2 * i - lw);
        label(g.label, g.x + i + lw * 3, g.y + i + lw * 3, g.strong ? 'rgba(2,140,130,.95)' : 'rgba(0,120,170,.9)');
      }
    }
    ctx.restore();
  }

  /* ---------------- template engine ---------------- */
  const FONTS = [
    ['Fredoka', "'Fredoka', 'Nunito', sans-serif"], ['Nunito', "'Nunito', sans-serif"], ['Clean sans', "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif"],
    ['Poster (Impact)', "Impact, 'Arial Black', 'Helvetica Neue', sans-serif"], ['Serif', "Georgia, 'Times New Roman', serif"], ['Typewriter', "ui-monospace, 'Courier New', monospace"], ['Playful', "'Comic Sans MS', 'Chalkboard SE', 'Comic Neue', cursive"],
  ];
  const THEMES = [
    { n: 'Magic', c1: '#481194', c2: '#7a3fd6', text: '#ffffff', accent: '#fcc005', bg: 'gradient' },
    { n: 'Ocean', c1: '#023e8a', c2: '#02bbb0', text: '#ffffff', accent: '#ffe066', bg: 'gradient' },
    { n: 'Sunset', c1: '#fb695f', c2: '#fcc005', text: '#1f0341', accent: '#ffffff', bg: 'gradient' },
    { n: 'Mint', c1: '#d8f8ef', c2: '#a6ecdc', text: '#063b37', accent: '#481194', bg: 'gradient' },
    { n: 'Paper', c1: '#fffbe8', c2: '#fff1b8', text: '#1f0341', accent: '#fb695f', bg: 'solid' },
    { n: 'Night', c1: '#0b0b14', c2: '#2a1458', text: '#ffffff', accent: '#02bbb0', bg: 'radial' },
    { n: 'Bubblegum', c1: '#ff7ac6', c2: '#7a5cff', text: '#ffffff', accent: '#fff36b', bg: 'gradient' },
  ];
  const LAYOUTS = [['center', 'Centered'], ['left', 'Left'], ['bottom', 'Bottom band'], ['top', 'Top'], ['card', 'Card'], ['split', 'Photo + text'], ['thumb', 'Bold thumbnail']];

  function parseRich(text) { // *word* = accent color
    const out = []; let acc = false;
    for (const part of text.split(/(\*)/)) { if (part === '*') { acc = !acc; continue; } for (const w of part.split(/(\s+)/)) if (w) out.push({ w, acc }); }
    return out;
  }
  function wrapRich(ctx, toks, maxW) {
    const lines = []; let line = [], lw = 0;
    const space = ctx.measureText(' ').width;
    for (const t of toks) {
      if (/^\s+$/.test(t.w)) { if (t.w.includes('\n')) { lines.push(line); line = []; lw = 0; } continue; }
      const w = ctx.measureText(t.w).width;
      if (line.length && lw + space + w > maxW) { lines.push(line); line = []; lw = 0; }
      line.push({ ...t, width: w }); lw += (line.length > 1 ? space : 0) + w;
    }
    if (line.length) lines.push(line);
    return lines.map(l => ({ toks: l, width: l.reduce((a, t) => a + t.width, 0) + Math.max(0, l.length - 1) * space, space }));
  }

  function renderTemplate(ctx, S, imgs, withGuides) {
    const W = S.w, H = S.h, P = SIZES[S.preset] || SIZES.custom;
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    const unit = Math.min(W, H);
    // ---- background
    let textArea = P.box && S.preset !== 'custom' ? { ...P.box } : { x: unit * 0.08, y: unit * 0.08, w: W - unit * 0.16, h: H - unit * 0.16 };
    const paintBg = (x, y, w, h, kind) => {
      if (kind === 'image' && imgs.bg) {
        ctx.fillStyle = S.c1; ctx.fillRect(x, y, w, h);
        drawImageCover(ctx, imgs.bg, x, y, w, h, S.posX, S.posY, S.zoom, S.blur);
        if (S.overlay > 0) { ctx.fillStyle = `rgba(0,0,0,${S.overlay})`; ctx.fillRect(x, y, w, h); }
        if (S.tint > 0) { ctx.fillStyle = hexA(S.c1, S.tint); ctx.fillRect(x, y, w, h); }
        return;
      }
      if (kind === 'solid') ctx.fillStyle = S.c1;
      else if (kind === 'radial') { const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, Math.hypot(w, h) / 2); g.addColorStop(0, S.c2); g.addColorStop(1, S.c1); ctx.fillStyle = g; }
      else ctx.fillStyle = linGrad(ctx, x, y, w, h, S.angle, [S.c1, S.c2]);
      ctx.fillRect(x, y, w, h);
      if (S.pattern === 'dots' || S.pattern === 'stars') {
        ctx.save(); ctx.fillStyle = lum(S.c1) > 0.6 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.10)';
        const step = unit / 16, r = unit / 260;
        for (let yy = y + step / 2; yy < y + h; yy += step) for (let xx = x + step / 2; xx < x + w; xx += step) {
          if (S.pattern === 'stars') { if (((xx * 7 + yy * 13) | 0) % 5) continue; ctx.font = `${r * 7}px sans-serif`; ctx.fillText('✦', xx, yy); }
          else { ctx.beginPath(); ctx.arc(xx, yy, r, 0, Math.PI * 2); ctx.fill(); }
        }
        ctx.restore();
      }
    };
    const kind = S.bgType === 'image' && !imgs.bg ? 'gradient' : S.bgType;
    if (S.layout === 'split') {
      const portrait = H > W * 1.1;
      const half = portrait ? { x: 0, y: 0, w: W, h: H * 0.5 } : { x: 0, y: 0, w: W * 0.5, h: H };
      ctx.fillStyle = S.c1; ctx.fillRect(0, 0, W, H);
      if (S.pattern !== 'none') paintBg(0, 0, W, H, kind === 'image' ? 'solid' : kind);
      if (imgs.bg) drawImageCover(ctx, imgs.bg, half.x, half.y, half.w, half.h, S.posX, S.posY, S.zoom, S.blur);
      else { ctx.save(); ctx.fillStyle = linGrad(ctx, half.x, half.y, half.w, half.h, S.angle, [S.c2, S.accent]); ctx.fillRect(half.x, half.y, half.w, half.h); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = `700 ${unit * 0.05}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('📷 add a photo', half.x + half.w / 2, half.y + half.h / 2); ctx.restore(); }
      const pad = unit * 0.07;
      textArea = portrait ? { x: pad, y: H * 0.5 + pad, w: W - 2 * pad, h: H * 0.5 - 2 * pad } : { x: W * 0.5 + pad, y: pad, w: W * 0.5 - 2 * pad, h: H - 2 * pad };
      if (P.box && S.preset !== 'custom') {
        const b = P.box, x0 = Math.max(textArea.x, b.x), y0 = Math.max(textArea.y, b.y), x1 = Math.min(textArea.x + textArea.w, b.x + b.w), y1 = Math.min(textArea.y + textArea.h, b.y + b.h);
        if (x1 - x0 > b.w * 0.3 && y1 - y0 > b.h * 0.25) textArea = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
        else textArea = portrait ? { x: b.x, y: b.y + b.h * 0.5, w: b.w, h: b.h * 0.5 } : { x: b.x + b.w * 0.5, y: b.y, w: b.w * 0.5, h: b.h };
      }
    } else paintBg(0, 0, W, H, kind);

    // ---- text stack
    const fontFam = (FONTS.find(f => f[0] === S.font) || FONTS[0])[1];
    const items = [];
    const base = Math.min(textArea.h * 0.34, textArea.w * 0.16) * S.scale;
    const caseUp = s => S.upper ? s.toLocaleUpperCase() : s;
    const isThumb = S.layout === 'thumb';
    let titleSize = base * (isThumb ? 1.25 : 1);
    const weight = isThumb || S.font === 'Nunito' ? 900 : S.font === 'Fredoka' ? 700 : 700;
    let lay;
    for (let iter = 0; iter < 60; iter++) {
      const T = titleSize;
      const spec = [];
      if (S.kicker.trim()) spec.push({ kind: 'kicker', size: T * 0.3, text: S.kicker.trim().toUpperCase(), weight: 800 });
      if (S.title.trim()) spec.push({ kind: 'title', size: T, text: caseUp(S.title.trim()), weight });
      if (S.sub.trim()) spec.push({ kind: 'sub', size: T * 0.42, text: S.sub.trim(), weight: 500 });
      if (S.footer.trim()) spec.push({ kind: 'footer', size: T * 0.28, text: S.footer.trim(), weight: 700 });
      let total = 0, maxW = 0, ok = true;
      for (const it of spec) {
        ctx.font = `${it.weight} ${it.size}px ${fontFam}`;
        it.lines = wrapRich(ctx, parseRich(it.text), textArea.w * (it.kind === 'kicker' ? 0.9 : 1));
        it.lh = it.size * (it.kind === 'title' ? 1.08 : 1.25);
        it.h = it.lines.length * it.lh + (it.kind === 'kicker' ? it.size * 0.7 : 0);
        it.gap = it.kind === 'kicker' ? T * 0.22 : it.kind === 'title' ? T * 0.28 : T * 0.3;
        for (const l of it.lines) { maxW = Math.max(maxW, l.width); if (l.width > textArea.w * 1.001) ok = false; }
        total += it.h;
      }
      total += spec.slice(0, -1).reduce((a, it) => a + it.gap, 0);
      lay = { spec, total, maxW };
      if (ok && total <= textArea.h) break;
      titleSize *= 0.94;
      if (titleSize < 8) break;
    }
    // vertical anchor
    const align = S.align !== 'auto' ? S.align : (['left', 'split', 'thumb'].includes(S.layout) ? 'left' : 'center');
    let y;
    if (S.layout === 'top') y = textArea.y;
    else if (S.layout === 'bottom') {
      y = textArea.y + textArea.h - lay.total;
      const top = Math.max(0, y - unit * 0.12);
      const g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.45, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,.78)');
      if (S.scrim) { ctx.fillStyle = g; ctx.fillRect(0, top, W, H - top); }
    } else y = textArea.y + (textArea.h - lay.total) / 2;
    const xFor = w => align === 'left' ? textArea.x : align === 'right' ? textArea.x + textArea.w - w : textArea.x + (textArea.w - w) / 2;
    if (S.layout === 'card' && lay.spec.length) {
      const pad = titleSize * 0.55;
      const cw = Math.min(textArea.w + pad, lay.maxW + pad * 2), ch = lay.total + pad * 2;
      const cx = align === 'left' ? textArea.x - pad / 2 : align === 'right' ? textArea.x + textArea.w - cw + pad / 2 : textArea.x + (textArea.w - cw) / 2;
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = unit * 0.03; ctx.shadowOffsetY = unit * 0.01;
      ctx.fillStyle = hexA(S.cardColor, 0.92); roundRect(ctx, cx, y - pad, cw, ch, unit * 0.035); ctx.fill(); ctx.restore();
    }
    ctx.textBaseline = 'alphabetic';
    for (const it of lay.spec) {
      ctx.font = `${it.weight} ${it.size}px ${fontFam}`;
      if (it.kind === 'kicker') {
        const l = it.lines[0] || { width: 0, toks: [] };
        const pw = l.width + it.size * 1.4, ph = it.size * 1.7;
        const px = xFor(pw);
        ctx.fillStyle = S.accent; roundRect(ctx, px, y, pw, ph, ph / 2); ctx.fill();
        ctx.fillStyle = lum(S.accent) > 0.55 ? '#1f0341' : '#ffffff';
        ctx.fillText(l.toks.map(t => t.w).join(' '), px + it.size * 0.7, y + ph / 2 + it.size * 0.36);
        y += ph + it.gap; continue;
      }
      const color = it.kind === 'footer' ? (S.layout === 'card' ? S.color : S.accent) : S.color;
      for (const l of it.lines) {
        let x = xFor(l.width);
        const by = y + it.size * (it.kind === 'title' ? 0.86 : 0.92);
        for (const t of l.toks) {
          ctx.save();
          if (S.shadow && S.layout !== 'card') { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = it.size * 0.12; ctx.shadowOffsetY = it.size * 0.05; }
          if ((S.outline || isThumb) && it.kind === 'title') { ctx.lineJoin = 'round'; ctx.lineWidth = it.size * 0.12; ctx.strokeStyle = S.outlineColor; ctx.strokeText(t.w, x, by); ctx.shadowColor = 'transparent'; }
          ctx.fillStyle = t.acc ? S.accent : color;
          ctx.fillText(t.w, x, by);
          ctx.restore();
          x += t.width + l.space;
        }
        y += it.lh;
      }
      y += it.gap;
    }
    // ---- logo
    if (imgs.logo) {
      const sz = unit * S.logoSize / 100, m = unit * 0.05;
      const r = containRect(imgs.logo.naturalWidth, imgs.logo.naturalHeight, sz, sz);
      const pos = S.logoPos;
      let lx = pos.includes('l') ? m : pos.includes('r') ? W - m - r.w : (W - r.w) / 2;
      let ly = pos.includes('t') ? m : H - m - r.h;
      if (P.box && S.preset !== 'custom') { if (pos.includes('t')) ly = Math.max(ly, P.box.y); else ly = Math.min(ly, P.box.y + P.box.h - r.h); if (pos.includes('l')) lx = Math.max(lx, P.box.x); if (pos.includes('r')) lx = Math.min(lx, P.box.x + P.box.w - r.w); }
      ctx.globalAlpha = S.logoOpacity; ctx.drawImage(imgs.logo, lx, ly, r.w, r.h); ctx.globalAlpha = 1;
    }
    if (withGuides) drawGuides(ctx, P, W, H);
    ctx.restore();
  }

  function templateMaker(root, h, opt) {
    css();
    const S = Object.assign({
      preset: opt.preset || 'instagram-post', w: 0, h: 0, layout: opt.layout || 'center', kicker: opt.kicker ?? 'New!', title: opt.title || 'Your *big* headline here', sub: opt.sub ?? 'A short line that explains it', footer: opt.footer ?? '@mrmorris',
      font: 'Fredoka', scale: 1, color: '#ffffff', accent: '#fcc005', align: 'auto', upper: false, shadow: true, outline: false, outlineColor: '#1f0341', scrim: true, cardColor: '#ffffff',
      bgType: 'gradient', c1: '#481194', c2: '#7a3fd6', angle: 135, pattern: 'stars', posX: 50, posY: 50, zoom: 1, blur: 0, overlay: 0.35, tint: 0,
      logoPos: 'br', logoSize: 14, logoOpacity: 1,
    }, opt.state || {});
    const P0 = SIZES[S.preset]; S.w = P0.w; S.h = P0.h;
    const imgs = { bg: null, logo: null };
    const cv = h.el('canvas', { class: 'so-canvas' });
    const ctx = cv.getContext('2d');
    const meta = h.el('div', { class: 'so-meta' });
    const guides = h.check('Show safe-zone guides (not saved)', true);
    let raf = 0;
    const draw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (cv.width !== S.w || cv.height !== S.h) { cv.width = S.w; cv.height = S.h; } renderTemplate(ctx, S, imgs, guides.input.checked); meta.textContent = `${S.w} × ${S.h} px · ${SIZES[S.preset].name}`; }); };
    const bind = (el, key, conv = v => v, ev = 'input') => { el.addEventListener(ev, () => { S[key] = conv(el.input ? el.input.checked : el.value); draw(); }); if (el.input) el.input.addEventListener('change', () => { S[key] = el.input.checked; draw(); }); return el; };
    const num = v => +v;

    // platform
    let platformCard = null, cw, ch;
    if (opt.choosePlatform) {
      const sel = h.select(Object.entries(SIZES).map(([k, v]) => [k, `${v.name} (${v.w}×${v.h})`]), S.preset);
      cw = h.num({ value: S.w, min: 16, max: 8000, step: 1 }); ch = h.num({ value: S.h, min: 16, max: 8000, step: 1 });
      const customRow = h.row(h.field('Width', cw), h.field('Height', ch));
      const sync = () => { customRow.style.display = S.preset === 'custom' ? '' : 'none'; };
      sel.onchange = () => { S.preset = sel.value; const p = SIZES[S.preset]; if (S.preset === 'custom') { S.w = Math.max(16, Math.min(8000, +cw.value || 1200)); S.h = Math.max(16, Math.min(8000, +ch.value || 1200)); } else { S.w = p.w; S.h = p.h; cw.value = p.w; ch.value = p.h; } sync(); draw(); };
      [cw, ch].forEach(x => x.addEventListener('input', () => { if (S.preset !== 'custom') return; S.w = Math.max(16, Math.min(8000, +cw.value || 16)); S.h = Math.max(16, Math.min(8000, +ch.value || 16)); draw(); }));
      platformCard = h.section('📐 Platform & size', sel, customRow); sync();
    }
    // layout chips
    const layBtns = {};
    const layoutBar = h.el('div', { class: 'so-chips' }, LAYOUTS.map(([k, n]) => (layBtns[k] = h.btn(n, () => { S.layout = k; if (k === 'card') { colorIn.value = S.color = lum(S.cardColor) > 0.5 ? '#1f0341' : '#ffffff'; } paintLay(); draw(); }, 'small'))));
    const paintLay = () => { for (const k in layBtns) layBtns[k].classList.toggle('on', k === S.layout); };
    paintLay();
    // text
    const kick = bind(h.input({ value: S.kicker, placeholder: 'Small label (optional)' }), 'kicker');
    const title = bind(h.textarea({ rows: 2, value: S.title, style: 'min-height:60px;font-family:var(--font)' }), 'title');
    title.value = S.title;
    const sub = bind(h.input({ value: S.sub }), 'sub'), foot = bind(h.input({ value: S.footer }), 'footer');
    const font = bind(h.select(FONTS.map(f => f[0]), S.font), 'font', v => v, 'change');
    const size = bind(h.range({ min: 40, max: 160, value: 100 }), 'scale', v => v / 100);
    const colorIn = bind(h.color(S.color), 'color'), accentIn = bind(h.color(S.accent), 'accent'), outlineCol = bind(h.color(S.outlineColor), 'outlineColor'), cardCol = bind(h.color(S.cardColor), 'cardColor');
    const align = bind(h.select([['auto', 'Auto'], ['left', 'Left'], ['center', 'Center'], ['right', 'Right']], 'auto'), 'align', v => v, 'change');
    const upper = bind(h.check('UPPERCASE headline', S.upper), 'upper'), shadow = bind(h.check('Shadow', S.shadow), 'shadow'), outline = bind(h.check('Outline', S.outline), 'outline'), scrim = bind(h.check('Dark fade behind bottom text', S.scrim), 'scrim');
    // background
    const bgType = h.select([['solid', 'Solid color'], ['gradient', 'Gradient'], ['radial', 'Glow (radial)'], ['image', 'Photo']], S.bgType);
    const c1 = bind(h.color(S.c1), 'c1'), c2 = bind(h.color(S.c2), 'c2');
    const angle = bind(h.range({ min: 0, max: 360, value: S.angle }), 'angle', num);
    const pattern = bind(h.select([['none', 'No pattern'], ['dots', 'Dots'], ['stars', 'Sparkles']], S.pattern), 'pattern', v => v, 'change');
    const photoInp = h.el('input', { type: 'file', accept: 'image/*', hidden: true });
    const photoBtn = h.btn('📷 Choose photo', () => photoInp.click());
    const photoClear = h.btn('Remove', () => { imgs.bg = null; if (S.bgType === 'image') { S.bgType = 'gradient'; bgType.value = 'gradient'; } syncBg(); draw(); }, 'small');
    const zoom = bind(h.range({ min: 100, max: 300, value: 100 }), 'zoom', v => v / 100), px = bind(h.range({ min: 0, max: 100, value: 50 }), 'posX', num), py = bind(h.range({ min: 0, max: 100, value: 50 }), 'posY', num);
    const blur = bind(h.range({ min: 0, max: 40, value: 0 }), 'blur', num), overlay = bind(h.range({ min: 0, max: 85, value: 35 }), 'overlay', v => v / 100), tint = bind(h.range({ min: 0, max: 80, value: 0 }), 'tint', v => v / 100);
    const photoBox = h.el('div', null, h.row(h.field('Zoom', zoom), h.field('Blur', blur)), h.row(h.field('Left ↔ right', px), h.field('Up ↕ down', py)), h.row(h.field('Darken', overlay), h.field('Tint with color 1', tint)));
    const gradBox = h.el('div', null, h.field('Gradient angle', angle));
    const syncBg = () => { gradBox.style.display = S.bgType === 'gradient' || S.layout === 'split' ? '' : 'none'; photoBox.style.display = imgs.bg ? '' : 'none'; photoClear.style.display = imgs.bg ? '' : 'none'; };
    bgType.onchange = () => { S.bgType = bgType.value; if (S.bgType === 'image' && !imgs.bg) photoInp.click(); syncBg(); draw(); };
    const loadInto = async (file, key) => {
      if (!file || !/^image\//.test(file.type)) return h.toast('Please choose an image file', 'err');
      try { imgs[key] = await h.loadImage(file); } catch (e) { return h.toast(e.message, 'err'); }
      if (key === 'bg' && S.layout !== 'split') { S.bgType = 'image'; bgType.value = 'image'; }
      syncBg(); syncLogo(); draw();
    };
    photoInp.onchange = () => { loadInto(photoInp.files[0], 'bg'); photoInp.value = ''; };
    // logo
    const logoInp = h.el('input', { type: 'file', accept: 'image/*', hidden: true });
    logoInp.onchange = () => { loadInto(logoInp.files[0], 'logo'); logoInp.value = ''; };
    const logoPos = bind(h.select([['tl', 'Top left'], ['tc', 'Top center'], ['tr', 'Top right'], ['bl', 'Bottom left'], ['bc', 'Bottom center'], ['br', 'Bottom right']], S.logoPos), 'logoPos', v => v, 'change');
    const logoSize = bind(h.range({ min: 4, max: 40, value: S.logoSize }), 'logoSize', num), logoOp = bind(h.range({ min: 10, max: 100, value: 100 }), 'logoOpacity', v => v / 100);
    const logoOpts = h.el('div', null, h.row(h.field('Position', logoPos), h.field('Size', logoSize), h.field('Opacity', logoOp)), h.btn('Remove logo', () => { imgs.logo = null; syncLogo(); draw(); }, 'small'));
    const syncLogo = () => { logoOpts.style.display = imgs.logo ? '' : 'none'; };
    // themes
    const themeRow = h.el('div', { class: 'so-chips' }, THEMES.map(t => { const b = h.el('button', { class: 'so-sw', type: 'button', title: t.n, style: `background:linear-gradient(135deg,${t.c1},${t.c2});box-shadow:inset 0 0 0 3px ${t.accent}` }); b.onclick = () => { Object.assign(S, { c1: t.c1, c2: t.c2, color: t.text, accent: t.accent }); if (S.bgType !== 'image') { S.bgType = t.bg; bgType.value = t.bg; } c1.value = t.c1; c2.value = t.c2; colorIn.value = t.text; accentIn.value = t.accent; syncBg(); draw(); }; return b; }));
    // drop a photo directly on the preview
    cv.addEventListener('dragover', e => e.preventDefault());
    cv.addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) loadInto(f, 'bg'); });
    const fmt = h.select([['image/png', 'PNG'], ['image/jpeg', 'JPG'], ['image/webp', 'WebP']], 'image/png');
    const save = h.btn('⬇️ Download image', () => h.busy(save, async () => {
      const { c, ctx: x } = h.canvas(S.w, S.h);
      if (fmt.value === 'image/jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, S.w, S.h); }
      renderTemplate(x, S, imgs, false);
      const blob = await h.toBlob(c, fmt.value, 0.92);
      if (!blob) throw new Error('Could not create the image');
      const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[fmt.value];
      h.download(blob, `${S.preset === 'custom' ? 'social-image' : S.preset}-${S.w}x${S.h}.${ext}`);
    }), 'primary');
    guides.input.addEventListener('change', draw);

    const side = h.el('div', { class: 'so-side' },
      platformCard,
      h.section('🧩 Layout', layoutBar),
      h.section('✏️ Text', h.field('Label', kick), h.field('Headline', title, 'Tip: wrap words in *stars* to color them'), h.field('Second line', sub), h.field('Footer / handle', foot)),
      h.section('🔤 Style', h.row(h.field('Font', font), h.field('Align', align)), h.field('Text size', size), h.row(h.field('Text', colorIn), h.field('Accent', accentIn), h.field('Outline', outlineCol), h.field('Card', cardCol)), h.el('div', { class: 'so-chips' }, upper, shadow, outline, scrim)),
      h.section('🎨 Background', h.el('div', { style: 'margin-bottom:8px' }, themeRow), h.row(h.field('Type', bgType), h.field('Color 1', c1), h.field('Color 2', c2)), gradBox, h.field('Pattern', pattern), h.row(photoBtn, photoClear, photoInp), photoBox),
      h.section('🏷️ Logo', h.btn('Add logo image', () => logoInp.click()), logoInp, logoOpts));
    root.append(h.el('div', { class: 'so-wrap' }, side,
      h.el('div', { class: 'so-stage' }, h.card(cv, meta, h.el('div', { class: 'mm-row', style: 'justify-content:center;margin-top:10px;align-items:center' }, guides, h.field('Format', fmt), save)),
        h.note('💡 Drop a photo on the preview to use it as the background. The colored guide lines only show here; they are not in the download.'))));
    syncBg(); syncLogo();
    draw();
    if (document.fonts) { document.fonts.load('700 40px Fredoka').then(draw, () => {}); document.fonts.load('900 40px Nunito').then(draw, () => {}); }
    return () => cancelAnimationFrame(raf);
  }

  /* ---------------- resizer ---------------- */
  function resizer(root, h) {
    css();
    let files = [], first = null;
    const target = h.select(Object.entries(SIZES).map(([k, v]) => [k, `${v.name} (${v.w}×${v.h})`]), 'instagram-post');
    const cw = h.num({ value: 1200, min: 16, max: 8000, step: 1 }), ch = h.num({ value: 1200, min: 16, max: 8000, step: 1 });
    const customRow = h.row(h.field('Width', cw), h.field('Height', ch));
    const mode = h.select([['blur', 'Fit with blurred background'], ['fit', 'Fit with solid color (no crop)'], ['fill', 'Fill and crop'], ['stretch', 'Stretch (may distort)']], 'blur');
    const bg = h.color('#ffffff'), blurAmt = h.range({ min: 4, max: 60, value: 24 });
    const posX = h.range({ min: 0, max: 100, value: 50 }), posY = h.range({ min: 0, max: 100, value: 50 });
    const fmt = h.select([['image/jpeg', 'JPG'], ['image/png', 'PNG'], ['image/webp', 'WebP']], 'image/jpeg');
    const q = h.range({ min: 50, max: 100, value: 92 });
    const guides = h.check('Show safe-zone guides (not saved)', true);
    const cv = h.el('canvas', { class: 'so-canvas' }); const meta = h.el('div', { class: 'so-meta' });
    const list = h.el('div', { class: 'mm-muted' });
    const dims = () => target.value === 'custom' ? [Math.max(16, Math.min(8000, +cw.value || 16)), Math.max(16, Math.min(8000, +ch.value || 16))] : [SIZES[target.value].w, SIZES[target.value].h];
    function renderTo(c, img, W, H, key) {
      c.width = W; c.height = H; const x = c.getContext('2d');
      const iw = img.naturalWidth, ih = img.naturalHeight;
      x.imageSmoothingQuality = 'high';
      if (mode.value === 'stretch') x.drawImage(img, 0, 0, W, H);
      else if (mode.value === 'fill') { const r = coverRect(iw, ih, W, H, +posX.value, +posY.value); x.drawImage(img, r.x, r.y, r.w, r.h); }
      else {
        if (mode.value === 'blur') {
          const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H;
          const r0 = coverRect(iw, ih, W, H); tmp.getContext('2d').drawImage(img, r0.x, r0.y, r0.w, r0.h);
          x.drawImage(softBlur(tmp, W, H, +blurAmt.value), 0, 0); x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(0, 0, W, H);
        } else if (!(fmt.value === 'image/png' && bg.value.toLowerCase() === '#transparent')) { x.fillStyle = bg.value; x.fillRect(0, 0, W, H); }
        const r = containRect(iw, ih, W, H); x.drawImage(img, r.x, r.y, r.w, r.h);
      }
      if (key) drawGuides(x, SIZES[key], W, H);
    }
    const draw = () => {
      customRow.style.display = target.value === 'custom' ? '' : 'none';
      const [W, H] = dims();
      bg.parentElement.style.display = mode.value === 'fit' ? '' : 'none';
      blurAmt.parentElement.style.display = mode.value === 'blur' ? '' : 'none';
      posRow.style.display = mode.value === 'fill' ? '' : 'none';
      if (!first) { cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.fillStyle = '#ece6f7'; x.fillRect(0, 0, W, H); x.fillStyle = '#7a3fd6'; x.font = `700 ${Math.min(W, H) / 14}px system-ui`; x.textAlign = 'center'; x.fillText('Your photo goes here', W / 2, H / 2); if (guides.input.checked) drawGuides(x, SIZES[target.value], W, H); meta.textContent = `${W} × ${H} px`; return; }
      renderTo(cv, first, W, H, guides.input.checked ? target.value : null);
      meta.textContent = `${W} × ${H} px · from ${first.naturalWidth} × ${first.naturalHeight}`;
    };
    const posRow = h.row(h.field('Crop left ↔ right', posX), h.field('Crop up ↕ down', posY));
    const drop = h.drop({ accept: 'image/*', multiple: true, label: 'Drop photos to resize', onFiles: async fs => {
      const imgsOk = fs.filter(f => /^image\//.test(f.type));
      if (!imgsOk.length) return h.toast('Those are not images', 'err');
      files = [];
      for (const f of imgsOk) { try { files.push({ f, img: await h.loadImage(f) }); } catch { h.toast('Skipped ' + f.name, 'err'); } }
      first = files[0] ? files[0].img : null;
      list.textContent = files.length ? `${files.length} photo${files.length > 1 ? 's' : ''} ready: ${files.map(x => x.f.name).join(', ').slice(0, 200)}` : '';
      draw();
    } });
    const ext = () => ({ 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[fmt.value]);
    const makeOne = async (item, key, W, H) => { const c = document.createElement('canvas'); renderTo(c, item.img, W, H, null); return { name: `${h.baseName(item.f.name)}-${key}-${W}x${H}.${ext()}`, data: await h.toBlob(c, fmt.value, +q.value / 100) }; };
    const save = h.btn('⬇️ Download', () => h.busy(save, async () => {
      if (!files.length) return h.toast('Add a photo first', 'err');
      const [W, H] = dims(); const out = [];
      for (const it of files) out.push(await makeOne(it, target.value, W, H));
      await h.saveAll(out, 'resized-for-social.zip');
    }), 'primary');
    const all = h.btn('📦 Every platform size (ZIP)', () => h.busy(all, async () => {
      if (!files.length) return h.toast('Add a photo first', 'err');
      const out = [];
      for (const it of files) for (const [k, p] of Object.entries(SIZES)) if (k !== 'custom') out.push(await makeOne(it, k, p.w, p.h));
      await h.saveAll(out, 'all-social-sizes.zip');
    }));
    const ctl = h.el('div', { class: 'so-side' },
      h.section('📐 Size', h.field('Platform', target), customRow),
      h.section('🪄 How to fit', h.field('Mode', mode), h.field('Background color', bg), h.field('Blur strength', blurAmt), posRow),
      h.section('💾 Save', h.row(h.field('Format', fmt), h.field('Quality', q)), h.el('div', { class: 'mm-row', style: 'margin-top:8px' }, save, all)));
    ctl.addEventListener('input', draw); ctl.addEventListener('change', draw); guides.input.addEventListener('change', draw);
    root.append(drop, list, h.el('div', { class: 'so-wrap' }, ctl, h.el('div', { class: 'so-stage' }, h.card(cv, meta, h.el('div', { class: 'mm-row', style: 'justify-content:center;margin-top:8px' }, guides)))));
    draw();
  }

  /* ---------------- profile picture ---------------- */
  function profilePic(root, h) {
    css();
    const S = { zoom: 1, ox: 0, oy: 0, rot: 0 };
    let img = null;
    const shape = h.select([['circle', 'Circle'], ['rounded', 'Rounded square'], ['square', 'Square']], 'circle');
    const ring = h.select([['none', 'No ring'], ['solid', 'Solid ring'], ['gradient', 'Gradient ring'], ['rainbow', 'Rainbow ring']], 'gradient');
    const r1 = h.color('#fcc005'), r2 = h.color('#7a3fd6');
    const ringW = h.range({ min: 1, max: 15, value: 5 }), gap = h.range({ min: 0, max: 8, value: 2 });
    const gapCol = h.color('#ffffff');
    const bgMode = h.select([['transparent', 'Transparent outside'], ['color', 'Fill with color']], 'transparent');
    const bgCol = h.color('#481194');
    const photoBg = h.color('#02bbb0');
    const zoom = h.range({ min: 100, max: 400, value: 100 }), rot = h.range({ min: -180, max: 180, value: 0 });
    const out = h.select([['400', '400 × 400'], ['800', '800 × 800'], ['1080', '1080 × 1080'], ['2048', '2048 × 2048']], '800');
    const initials = h.input({ value: 'MM', maxlength: 3 });
    const cv = h.el('canvas', { class: 'so-canvas', width: 600, height: 600, style: 'cursor:grab;touch-action:none;max-height:520px' });
    function render(c, N) {
      c.width = N; c.height = N; const x = c.getContext('2d');
      x.clearRect(0, 0, N, N);
      if (bgMode.value === 'color') { x.fillStyle = bgCol.value; x.fillRect(0, 0, N, N); }
      const rw = ring.value === 'none' ? 0 : N * ringW.value / 100, gp = ring.value === 'none' ? 0 : N * gap.value / 100;
      const inner = N - 2 * (rw + gp);
      const path = (ctx, o, s) => { if (shape.value === 'circle') { ctx.beginPath(); ctx.arc(N / 2, N / 2, s / 2, 0, Math.PI * 2); } else if (shape.value === 'rounded') roundRect(ctx, o, o, s, s, s * 0.22); else { ctx.beginPath(); ctx.rect(o, o, s, s); } };
      if (rw) {
        let st;
        if (ring.value === 'solid') st = r1.value;
        else if (ring.value === 'gradient') st = linGrad(x, 0, 0, N, N, 45, [r1.value, r2.value]);
        else { st = x.createConicGradient ? x.createConicGradient(0, N / 2, N / 2) : x.createLinearGradient(0, 0, N, N); ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#00c7be', '#007aff', '#af52de', '#ff3b30'].forEach((c, i, a) => st.addColorStop(i / (a.length - 1), c)); }
        x.fillStyle = st; path(x, 0, N); x.fill();
        x.save(); path(x, rw, N - 2 * rw); x.clip(); x.clearRect(0, 0, N, N); if (bgMode.value === 'color') { x.fillStyle = bgCol.value; x.fillRect(0, 0, N, N); } x.restore();
        if (gp) { x.fillStyle = gapCol.value; path(x, rw, N - 2 * rw); x.fill(); }
      }
      x.save(); path(x, rw + gp, inner); x.clip();
      x.fillStyle = photoBg.value; x.fillRect(0, 0, N, N);
      if (img) {
        const r = coverRect(img.naturalWidth, img.naturalHeight, inner, inner, 50, 50, S.zoom);
        x.translate(N / 2 + S.ox * inner, N / 2 + S.oy * inner); x.rotate(S.rot * Math.PI / 180);
        x.drawImage(img, -r.w / 2, -r.h / 2, r.w, r.h);
      } else {
        x.fillStyle = lum(photoBg.value) > 0.6 ? '#1f0341' : '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.font = `700 ${inner * 0.4}px 'Fredoka', 'Nunito', sans-serif`; x.fillText(initials.value.toUpperCase() || '🙂', N / 2, N / 2 + inner * 0.02);
      }
      x.restore();
    }
    const draw = () => { S.zoom = zoom.value / 100; S.rot = +rot.value; render(cv, 600); r2.parentElement.style.display = ring.value === 'gradient' ? '' : 'none'; bgCol.parentElement.style.display = bgMode.value === 'color' ? '' : 'none'; };
    let drag = null;
    cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, ox: S.ox, oy: S.oy }; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
    cv.addEventListener('pointermove', e => { if (!drag) return; const k = cv.getBoundingClientRect().width; S.ox = drag.ox + (e.clientX - drag.x) / k; S.oy = drag.oy + (e.clientY - drag.y) / k; draw(); });
    cv.addEventListener('pointerup', () => { drag = null; cv.style.cursor = 'grab'; });
    cv.addEventListener('wheel', e => { if (!img) return; e.preventDefault(); zoom.value = Math.max(100, Math.min(400, +zoom.value - Math.sign(e.deltaY) * 8)); draw(); }, { passive: false });
    const drop = h.drop({ accept: 'image/*', label: 'Drop your photo', onFiles: async ([f]) => { try { img = await h.loadImage(f); S.ox = S.oy = 0; zoom.value = 100; rot.value = 0; draw(); } catch (e) { h.toast(e.message, 'err'); } } });
    const save = h.btn('⬇️ Download PNG', () => h.busy(save, async () => { const c = document.createElement('canvas'); render(c, +out.value); h.download(await h.toBlob(c, 'image/png'), `profile-picture-${out.value}.png`); }), 'primary');
    const ctl = h.el('div', { class: 'so-side' },
      h.section('🖼️ Photo', h.field('Zoom', zoom), h.field('Rotate', rot), h.el('div', { class: 'mm-row' }, h.btn('Re-center', () => { S.ox = S.oy = 0; draw(); }, 'small')), h.el('small', { class: 'mm-muted' }, 'Drag the picture to move it. Scroll to zoom.'), h.field('No photo? Initials', initials), h.field('Background behind photo', photoBg)),
      h.section('⭕ Shape & ring', h.field('Shape', shape), h.field('Ring', ring), h.row(h.field('Ring color', r1), h.field('Second color', r2)), h.row(h.field('Ring width', ringW), h.field('Gap', gap)), h.field('Gap color', gapCol)),
      h.section('💾 Save', h.field('Outside the shape', bgMode), h.field('Fill color', bgCol), h.field('Size', out), h.el('div', { style: 'margin-top:8px' }, save)));
    ctl.addEventListener('input', draw); ctl.addEventListener('change', draw);
    root.append(drop, h.el('div', { class: 'so-wrap' }, ctl, h.el('div', { class: 'so-stage' }, h.card(cv), h.note('💡 Most apps show profile photos as circles, so keep your face in the middle.'))));
    draw();
    if (document.fonts) document.fonts.load('700 40px Fredoka').then(draw, () => {});
  }

  /* ---------------- counting ---------------- */
  const URL_RE = /\b(?:https?:\/\/|www\.)[^\s<>"']+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|org|net|edu|gov|io|co|ly|me|app|dev|ai|us|uk|ca)\b(?:\/[^\s<>"']*)?/gi;
  function xWeight(text) { // X / Twitter weighted length
    let n = 0; let rest = text.replace(URL_RE, () => { n += 23; return ''; });
    for (const g of graphemes(rest)) {
      if (/\p{Extended_Pictographic}/u.test(g) || /[\u{1F1E6}-\u{1F1FF}]/u.test(g)) { n += 2; continue; }
      for (const ch of g) { const c = ch.codePointAt(0); n += (c <= 4351 || (c >= 8192 && c <= 8205) || (c >= 8208 && c <= 8223) || (c >= 8242 && c <= 8247)) ? 1 : 2; }
    }
    return n;
  }
  const mastodonLen = t => { let n = 0; const r = t.replace(/https?:\/\/[^\s<>"']+/gi, () => { n += 23; return ''; }).replace(/@(\w+)@[\w.-]+\w/g, '@$1'); return n + graphemes(r).length; };
  const GSM = '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà';
  const GSM_EXT = '^{}\\[~]|€\f';
  function smsInfo(t) {
    let gsm = true, units = 0;
    for (const c of t) { if (GSM.includes(c)) units++; else if (GSM_EXT.includes(c)) units += 2; else { gsm = false; break; } }
    if (!gsm) units = t.length;
    const single = gsm ? 160 : 70, multi = gsm ? 153 : 67;
    const parts = units === 0 ? 0 : units <= single ? 1 : Math.ceil(units / multi);
    return { units, gsm, parts, single };
  }
  const PLATFORMS = [
    { n: 'X (Twitter) post', lim: 280, f: xWeight, tip: 'Links count as 23; emoji count as 2.' },
    { n: 'Threads post', lim: 500 },
    { n: 'Bluesky post', lim: 300 },
    { n: 'Mastodon post', lim: 500, f: mastodonLen, tip: 'Links count as 23.' },
    { n: 'Instagram caption', lim: 2200, fold: 125 },
    { n: 'Instagram bio', lim: 150 },
    { n: 'Facebook post', lim: 63206, fold: 480 },
    { n: 'LinkedIn post', lim: 3000, fold: 210 },
    { n: 'LinkedIn headline', lim: 220 },
    { n: 'TikTok caption', lim: 4000 },
    { n: 'YouTube title', lim: 100, fold: 70 },
    { n: 'YouTube description', lim: 5000, fold: 150 },
    { n: 'Pinterest description', lim: 500 },
    { n: 'Google title (SEO)', lim: 60 },
    { n: 'Meta description (SEO)', lim: 160 },
    { n: 'SMS text message', lim: 160, sms: true },
  ];
  window.MMSocial = { xWeight, graphemes, PLATFORMS };

  function charCounter(root, h) {
    css();
    const ta = h.textarea({ rows: 9, spellcheck: true, style: 'font-family:var(--font);font-size:16px' });
    ta.value = 'Our class garden just bloomed! 🌻🌱 Huge thanks to every student who watered, weeded and waited.\n\nSee photos at https://example.com/garden #SchoolGarden #STEM @mrmorris';
    const stats = h.stats([]); const tbl = h.el('div'); const notes = h.el('div', { style: 'display:flex;flex-direction:column;gap:8px' });
    const run = () => {
      const t = ta.value, g = graphemes(t).length;
      const tags = (t.match(/(?<![\p{L}\p{N}_&])#[\p{L}\p{N}_]+/gu) || []).length, ments = (t.match(/(?<![\w.])@\w+/g) || []).length;
      stats.set([['Characters', g], ['Words', (t.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length], ['Hashtags', tags], ['Mentions', ments], ['Emoji', (t.match(/\p{Extended_Pictographic}/gu) || []).length], ['Lines', t ? t.split('\n').length : 0]]);
      const rows = PLATFORMS.map(p => {
        let n, lim = p.lim, extra = '';
        if (p.sms) { const s = smsInfo(t); n = s.units; lim = s.single; extra = s.parts > 1 ? ` · ${s.parts} texts` : s.gsm ? '' : ' · special characters: 70 per text'; }
        else n = p.f ? p.f(t) : g;
        const pct = Math.min(100, n / lim * 100), over = n > lim;
        const bar = h.el('div', { class: 'so-bar' + (over ? ' over' : pct > 90 ? ' warn' : '') }, h.el('i', { style: `width:${pct}%` }));
        const left = h.el('span', { class: over ? 'so-over' : '' }, over ? `${(n - lim).toLocaleString()} over` : `${(lim - n).toLocaleString()} left`);
        return [p.n, `${n.toLocaleString()} / ${lim.toLocaleString()}${extra}`, bar, left];
      });
      tbl.innerHTML = ''; tbl.append(h.table(['Where', 'Count', '', 'Room'], rows));
      notes.innerHTML = '';
      if (tags > 30) notes.append(h.note(`⚠️ Instagram allows at most 30 hashtags. You have ${tags}.`, 'warn'));
      if (t.length > 125) {
        const cut = graphemes(t).slice(0, 125).join('');
        notes.append(h.el('div', null, h.el('b', null, '👀 What shows before “more” on Instagram (about 125 characters):'), h.el('div', { class: 'so-fold' }, cut, h.el('b', null, '… more'))));
      }
    };
    ta.addEventListener('input', h.debounce(run, 60));
    root.append(h.section('✏️ Your post', ta, h.el('div', { class: 'mm-row', style: 'margin-top:8px' }, h.copyBtn(() => ta.value), h.btn('Clear', () => { ta.value = ''; run(); ta.focus(); }))), stats, h.section('📏 Platform limits', tbl, h.el('p', { class: 'mm-muted', style: 'font-size:13px;margin:8px 0 0' }, 'X counts links as 23 and most emoji as 2. SMS fits 160 plain characters, or 70 if you use emoji or special letters.')), notes);
    run();
  }

  /* ---------------- caption helpers ---------------- */
  const BLANK = { braille: '\u2800', hangul: '\u3164', dot: '.', zw: '\u200b' };
  function ioSimple(root, h, o) { // simple in/out with live update
    const inp = h.textarea({ rows: 10, spellcheck: true, style: 'font-family:var(--font);font-size:15px' }); inp.value = o.sample;
    const out = h.textarea({ rows: 10, readOnly: true, style: 'font-family:var(--font);font-size:15px;background:var(--soft)' });
    const info = h.el('div', { class: 'mm-muted', style: 'font-size:13px;min-height:1.2em' });
    const extra = h.el('div');
    const run = () => { const r = o.run(inp.value); out.value = r.text; info.textContent = r.info || ''; extra.innerHTML = ''; if (r.extra) extra.append(r.extra); };
    const ctl = h.card(h.el('div', { class: 'mm-row' }, o.controls));
    ctl.addEventListener('input', h.debounce(run, 80)); ctl.addEventListener('change', run);
    inp.addEventListener('input', h.debounce(run, 80));
    root.append(ctl, h.grid(h.section(o.inLabel || '✏️ Your text', inp), h.section(o.outLabel || '✨ Ready to paste', out, info, h.el('div', { class: 'mm-row', style: 'margin-top:6px' }, h.copyBtn(() => out.value), h.downloadBtn(() => out.value, o.outName || 'caption.txt', 'Download', 'text/plain;charset=utf-8')))), extra);
    run();
    return { inp, out, run };
  }
  const tagsIn = t => t.match(/(?<![\p{L}\p{N}_&])#[\p{L}\p{N}_]+/gu) || [];

  function captionFormatter(root, h) {
    css();
    const breaks = h.select([['braille', 'Invisible blank lines (keeps spacing)'], ['dot', 'A dot on blank lines'], ['keep', 'Leave blank lines as they are']], 'braille');
    const tagMode = h.select([['end', 'Move hashtags to the end'], ['comment', 'Move hashtags to a first comment'], ['keep', 'Leave hashtags where they are']], 'end');
    const dedupe = h.check('Remove repeated hashtags', true), limit = h.check('Keep at most 30 hashtags', true), tidy = h.check('Tidy spaces', true), sep = h.check('Separate hashtags with dots', false);
    ioSimple(root, h, {
      sample: 'Field trip day!   🚌   \n\n\nWe visited the science museum and saw a real T. rex skeleton #FieldTrip #science\n\nBest. Day. Ever.   #STEM #science #ClassOf2027  ',
      controls: [h.field('Line breaks', breaks), h.field('Hashtags', tagMode), dedupe, limit, tidy, sep], inLabel: '✏️ Your caption', outLabel: '📸 Caption ready to paste', outName: 'caption.txt',
      run: text => {
        let t = text.replace(/\r\n?/g, '\n');
        let tags = [];
        if (tagMode.value !== 'keep') {
          tags = tagsIn(t);
          t = t.replace(/(?<![\p{L}\p{N}_&])#[\p{L}\p{N}_]+/gu, '');
        }
        if (dedupe.input.checked) { const seen = new Set(); tags = tags.filter(x => { const k = x.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); }
        let dropped = 0;
        if (limit.input.checked && tags.length > 30) { dropped = tags.length - 30; tags = tags.slice(0, 30); }
        let ls = t.split('\n');
        if (tidy.input.checked) ls = ls.map(l => l.replace(/[ \t\u00a0]+/g, ' ').trim());
        else ls = ls.map(l => l.replace(/[ \t]+$/, ''));
        // collapse 3+ blank lines into one blank, drop leading/trailing blanks
        const kept = []; for (const l of ls) { if (!l.trim() && (!kept.length || !kept[kept.length - 1].trim())) continue; kept.push(l); }
        while (kept.length && !kept[kept.length - 1].trim()) kept.pop();
        const blank = breaks.value === 'keep' ? '' : BLANK[breaks.value];
        let body = kept.map(l => l.trim() ? l : blank).join('\n');
        const tagBlock = tags.join(sep.input.checked ? ' • ' : ' ');
        let comment = '';
        if (tags.length && tagMode.value === 'end') body += '\n' + (blank || '') + '\n' + (sep.input.checked ? '' : '') + tagBlock;
        if (tags.length && tagMode.value === 'comment') comment = tagBlock;
        const n = graphemes(body).length;
        const extra = comment ? h.section('💬 First comment (hashtags)', h.out({ text: comment }), h.el('div', { class: 'mm-row', style: 'margin-top:8px' }, h.copyBtn(comment, 'Copy hashtags'))) : null;
        return { text: body, info: `${n} / 2,200 characters · ${tags.length || tagsIn(body).length} hashtags` + (dropped ? ` · ${dropped} extra hashtags removed` : ''), extra };
      },
    });
  }

  function lineBreakFormatter(root, h) {
    css();
    const method = h.select([['braille', 'Invisible character (Braille blank)'], ['hangul', 'Invisible character (Hangul filler)'], ['zw', 'Zero-width space'], ['dot', 'A dot']], 'braille');
    const indent = h.check('Keep indents and extra spaces', true), multi = h.check('Keep several blank lines in a row', true), bullets = h.check('Turn - and * bullets into •', false);
    ioSimple(root, h, {
      sample: 'Three things I learned this week:\n\n- Plants need light\n- Water matters\n- Patience pays off\n\n\nWhat did you learn? 👇',
      controls: [h.field('Fill blank lines with', method), indent, multi, bullets], inLabel: '✏️ Your post', outLabel: '📋 Paste this into Instagram or LinkedIn', outName: 'post.txt',
      run: text => {
        const b = BLANK[method.value];
        let ls = text.replace(/\r\n?/g, '\n').split('\n').map(l => l.replace(/[ \t]+$/, ''));
        if (bullets.input.checked) ls = ls.map(l => l.replace(/^(\s*)[-*+]\s+/, '$1• '));
        if (indent.input.checked) ls = ls.map(l => l.replace(/^ +/, m => '\u2002'.repeat(m.length)).replace(/ {2,}/g, m => ' ' + '\u2002'.repeat(m.length - 1)));
        if (!multi.input.checked) { const k = []; for (const l of ls) { if (!l.trim() && k.length && !k[k.length - 1].trim()) continue; k.push(l); } ls = k; }
        while (ls.length && !ls[ls.length - 1].trim()) ls.pop();
        const blanks = ls.filter(l => !l.trim()).length;
        return { text: ls.map(l => l.trim() ? l : b).join('\n'), info: `${blanks} blank line${blanks === 1 ? '' : 's'} protected · ${graphemes(ls.join('\n')).length} characters` };
      },
    });
    root.append(h.note('💡 Instagram and some apps delete empty lines. Filling them with an invisible character keeps your spacing.'));
  }

  function hashtagFormatter(root, h) {
    css();
    const style = h.select([['camel', '#CamelCase (easier to read)'], ['lower', '#lowercase'], ['keep', 'Keep my capitals']], 'camel');
    const split = h.select([['auto', 'Commas or new lines'], ['words', 'Every word']], 'auto');
    const sepSel = h.select([[' ', 'Spaces'], ['\n', 'New lines'], [', ', 'Commas']], ' ');
    const max = h.num({ value: 30, min: 1, max: 100, step: 1 });
    const uniq = h.check('Remove duplicates', true), accents = h.check('Remove accents (é → e)', true), sort = h.check('Sort A→Z', false);
    ioSimple(root, h, {
      sample: 'science fair, field trip\nclass of 2027, STEM\nscience fair, café day, #already_tagged',
      controls: [h.field('Style', style), h.field('Split by', split), h.field('Separate with', sepSel), h.field('Max hashtags', max), uniq, accents, sort], inLabel: '✏️ Words or phrases', outLabel: '#️\u20e3 Hashtags', outName: 'hashtags.txt',
      run: text => {
        let parts = split.value === 'words' ? text.split(/[\s,;]+/) : text.split(/[,;\n]+/);
        let tags = parts.map(p => {
          let s = p.trim().replace(/^#+/, ''); if (!s) return '';
          if (accents.input.checked) s = s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
          const words = s.split(/[^\p{L}\p{N}_]+/u).filter(Boolean);
          if (style.value === 'camel') s = words.map(w => w === w.toUpperCase() && w.length <= 5 ? w : w[0].toLocaleUpperCase() + w.slice(1).toLocaleLowerCase()).join('');
          else if (style.value === 'lower') s = words.join('').toLocaleLowerCase();
          else s = words.join('');
          return s && /\p{L}/u.test(s) ? '#' + s : (s ? '#' + s : '');
        }).filter(Boolean);
        if (uniq.input.checked) { const seen = new Set(); tags = tags.filter(t => !seen.has(t.toLowerCase()) && seen.add(t.toLowerCase())); }
        if (sort.input.checked) tags.sort((a, b) => a.localeCompare(b));
        const total = tags.length; const m = Math.max(1, +max.value || 30); tags = tags.slice(0, m);
        const onlyNum = tags.filter(t => /^#\d+$/.test(t)).length;
        return { text: tags.join(sepSel.value), info: `${tags.length} hashtag${tags.length === 1 ? '' : 's'}` + (total > m ? ` (${total - m} over your limit were left out)` : '') + (onlyNum ? ` · ${onlyNum} are only numbers, which most apps won't link` : '') };
      },
    });
  }

  /* ---------------- thread splitter ---------------- */
  const THREAD_PLATFORMS = { x: { n: 'X (Twitter)', lim: 280, f: xWeight }, threads: { n: 'Threads', lim: 500 }, bluesky: { n: 'Bluesky', lim: 300 }, mastodon: { n: 'Mastodon', lim: 500, f: mastodonLen }, custom: { n: 'Custom', lim: 280 } };
  function splitThread(text, o) {
    const len = o.len;
    const fmt = (i, n) => ({ slash: `${i}/${n}`, open: `${i}/`, paren: `(${i}/${n})`, brack: `[${i}/${n}]`, thread: `🧵 ${i}/${n}`, none: '' }[o.numbering]);
    const paras = text.replace(/\r\n?/g, '\n').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
    const tryN = N => {
      const reserve = o.numbering === 'none' ? 0 : len(fmt(N, N)) + 1;
      const cap = Math.max(10, o.lim - reserve);
      const posts = []; let cur = '';
      const push = () => { if (cur.trim()) posts.push(cur.trim()); cur = ''; };
      const addUnit = (u, joiner) => {
        const cand = cur ? cur + joiner + u : u;
        if (len(cand) <= cap) { cur = cand; return; }
        push();
        if (len(u) <= cap) { cur = u; return; }
        // too long: split by words
        for (const w of u.split(/\s+/)) {
          const c2 = cur ? cur + ' ' + w : w;
          if (len(c2) <= cap) { cur = c2; continue; }
          push();
          if (len(w) <= cap) { cur = w; continue; }
          let piece = ''; for (const g of graphemes(w)) { if (len(piece + g) > cap) { posts.push(piece); piece = ''; } piece += g; } cur = piece;
        }
      };
      paras.forEach((p, pi) => {
        if (o.paraBreak && cur && len(cur + '\n\n' + p) > cap) push();
        const units = o.sentences ? (p.match(/[^.!?…]+(?:[.!?…]+["'”’)]*|$)\s*/g) || [p]).map(s => s.trim()).filter(Boolean) : [p];
        units.forEach((u, ui) => addUnit(u, ui === 0 ? (cur ? '\n\n' : '') : ' '));
      });
      push();
      return posts;
    };
    let N = 1, posts = tryN(N);
    for (let k = 0; k < 6 && posts.length !== N; k++) { N = posts.length; posts = tryN(N); }
    const n = posts.length;
    return posts.map((p, i) => { const tag = fmt(i + 1, n); if (!tag) return p; return o.pos === 'start' ? tag + ' ' + p : p + ' ' + tag; });
  }
  window.MMSocial.splitThread = splitThread;

  function threadSplitter(root, h) {
    css();
    const plat = h.select(Object.entries(THREAD_PLATFORMS).map(([k, v]) => [k, v.lim && k !== 'custom' ? `${v.n} (${v.lim})` : v.n]), 'x');
    const lim = h.num({ value: 280, min: 20, max: 10000, step: 1 });
    const numbering = h.select([['slash', '1/5'], ['open', '1/'], ['paren', '(1/5)'], ['brack', '[1/5]'], ['thread', '🧵 1/5'], ['none', 'No numbers']], 'slash');
    const pos = h.select([['end', 'At the end'], ['start', 'At the start']], 'end');
    const sentences = h.check('Split between sentences when possible', true), paraBreak = h.check('Start a new post at paragraphs', false);
    const ta = h.textarea({ rows: 10, spellcheck: true, style: 'font-family:var(--font);font-size:15px' });
    ta.value = 'Here is how our class grew a garden from scratch, and what we learned along the way. First, we tested the soil. It was too sandy, so we mixed in compost from the cafeteria scraps we had been saving since September.\n\nNext, we planned the beds. Every group picked a crop: tomatoes, beans, sunflowers and herbs. We measured how much sun each spot got by checking it every hour for a whole day.\n\nThe hardest part was patience! Seeds take time. Some of our beans sprouted in four days, but the peppers took almost three weeks. We kept a journal and drew pictures every Monday.\n\nNow we have more vegetables than we can eat, so we are donating them to the food pantry. Thanks for following along! 🌱';
    const list = h.el('div'); const info = h.el('div', { class: 'mm-muted', style: 'margin-bottom:8px;font-weight:700' });
    let posts = [];
    const run = () => {
      const P = THREAD_PLATFORMS[plat.value];
      lim.parentElement.style.display = plat.value === 'custom' ? '' : 'none';
      const L = plat.value === 'custom' ? Math.max(20, +lim.value || 280) : P.lim;
      const len = P.f || (s => graphemes(s).length);
      posts = ta.value.trim() ? splitThread(ta.value, { lim: L, len, numbering: numbering.value, pos: pos.value, sentences: sentences.input.checked, paraBreak: paraBreak.input.checked }) : [];
      info.textContent = posts.length ? `${posts.length} post${posts.length === 1 ? '' : 's'} for ${P.n}` : 'Paste your long text to split it.';
      list.innerHTML = '';
      posts.forEach((p, i) => {
        const n = len(p);
        list.append(h.el('div', { class: 'so-post' }, h.el('p', null, p), h.el('div', { class: 'mm-row' }, h.el('span', { class: 'mm-muted', style: 'font-size:13px' }, `Post ${i + 1} · ${n}/${L}`), h.el('div', { class: 'so-bar' + (n > L ? ' over' : ''), style: 'flex:1' }, h.el('i', { style: `width:${Math.min(100, n / L * 100)}%` })), h.btn('Copy', () => h.copy(p), 'small'))));
      });
    };
    const ctl = h.card(h.el('div', { class: 'mm-row' }, h.field('Platform', plat), h.field('Limit', lim), h.field('Numbering', numbering), h.field('Number position', pos), sentences, paraBreak));
    ctl.addEventListener('input', h.debounce(run, 100)); ctl.addEventListener('change', run);
    ta.addEventListener('input', h.debounce(run, 150));
    const allText = () => posts.join('\n\n---\n\n');
    root.append(ctl, h.grid(h.section('✏️ Your long text', ta, h.el('div', { class: 'mm-muted', style: 'font-size:13px;margin-top:6px' }, 'Posts break between words, never in the middle of one (unless a single word is longer than the limit).')),
      h.section('🧵 Your thread', info, list, h.el('div', { class: 'mm-row', style: 'margin-top:6px' }, h.copyBtn(allText, 'Copy all'), h.downloadBtn(() => posts.length ? allText() : (h.toast('Nothing to download yet', 'err'), null), 'thread.txt', 'Download', 'text/plain;charset=utf-8')))));
    run();
  }

  /* ---------------- register ---------------- */
  const M = MM.tool;
  M('social-image-maker', (root, h) => templateMaker(root, h, { preset: 'instagram-post', choosePlatform: true, title: 'Make *magic* posts', sub: 'Pick a platform, type, and download', kicker: 'Social' }));
  M('instagram-post-image', (root, h) => templateMaker(root, h, { preset: 'instagram-post', title: 'Science Fair *Friday!*', sub: 'Gym · 9 AM · Everyone welcome', kicker: 'This week' }));
  M('instagram-story-image', (root, h) => templateMaker(root, h, { preset: 'instagram-story', title: 'Book Fair is *here*', sub: 'Swipe up to see the list', kicker: 'Today', state: { pattern: 'dots' } }));
  M('x-post-image', (root, h) => templateMaker(root, h, { preset: 'x-post', layout: 'left', title: '5 study tips that *actually* work', sub: 'A thread for test week', kicker: 'Tips' }));
  M('x-header-image', (root, h) => templateMaker(root, h, { preset: 'x-header', layout: 'left', title: 'Teaching, tinkering & *tech*', sub: 'Room 204 · Coding Club', kicker: '', footer: '' }));
  M('linkedin-post-image', (root, h) => templateMaker(root, h, { preset: 'linkedin-post', layout: 'card', title: 'What I learned teaching *kids to code*', sub: '3 lessons from this school year', kicker: 'Article', footer: 'Mr. Morris', state: { color: '#1f0341' } }));
  M('linkedin-banner-image', (root, h) => templateMaker(root, h, { preset: 'linkedin-banner', layout: 'left', title: 'Educator · Maker · *Coach*', sub: 'Helping students build cool things', kicker: '', footer: '', state: { c1: '#023e8a', c2: '#02bbb0', accent: '#ffe066' } }));
  M('youtube-thumbnail-image', (root, h) => templateMaker(root, h, { preset: 'youtube-thumbnail', layout: 'thumb', title: 'I built a *ROBOT* in 24 hours', sub: '', kicker: 'New video', footer: '', state: { upper: true, font: 'Nunito', c1: '#fb695f', c2: '#481194', accent: '#fcc005', pattern: 'none' } }));
  M('youtube-banner-image', (root, h) => templateMaker(root, h, { preset: 'youtube-banner', title: 'Mr. Morris *Makes*', sub: 'New science & coding videos every Friday', kicker: '', footer: '' }));
  M('og-image-maker', (root, h) => templateMaker(root, h, { preset: 'og-image', layout: 'left', title: 'How to grow a *class garden*', sub: 'A step-by-step guide for teachers', kicker: 'Blog', footer: 'example.com' }));
  M('social-image-resizer', (root, h) => resizer(root, h));
  M('profile-picture-maker', (root, h) => profilePic(root, h));
  M('social-character-counter', (root, h) => charCounter(root, h));
  M('caption-formatter', (root, h) => captionFormatter(root, h));
  M('line-break-formatter', (root, h) => lineBreakFormatter(root, h));
  M('hashtag-formatter', (root, h) => hashtagFormatter(root, h));
  M('thread-splitter', (root, h) => threadSplitter(root, h));
})();
