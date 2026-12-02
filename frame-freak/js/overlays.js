// Text & shapes drawn on top of the scene (and into recorded videos):
// text boxes, speech/thought bubbles, titles, captions, banners, bursts, stars, hearts, arrows…
// Positions are fractions of the frame, so they look the same in the live view and the video.

export const OVERLAY_PRESETS = {
  title: { label: 'Title text', shape: 'none', text: 'My Freaky Movie', font: 'Bangers', color: '#ffc21a', stroke: '#1a0726', strokeW: 6, size: 0.12, w: 0.7, h: 0.2, x: 0.5, y: 0.2 },
  textbox: { label: 'Text box', shape: 'round', fill: '#ffffff', stroke: '#1a0726', strokeW: 4, text: 'Type here', font: 'Nunito', color: '#1a0726', size: 0.05, w: 0.34, h: 0.16, x: 0.5, y: 0.25 },
  speech: { label: 'Speech bubble', shape: 'speech', fill: '#ffffff', stroke: '#1a0726', strokeW: 4, text: 'Hello!', font: 'Nunito', color: '#1a0726', size: 0.055, w: 0.3, h: 0.2, x: 0.68, y: 0.22, tail: 0.2 },
  thought: { label: 'Thought bubble', shape: 'thought', fill: '#ffffff', stroke: '#1a0726', strokeW: 4, text: 'Hmm…', font: 'Nunito', color: '#1a0726', size: 0.055, w: 0.3, h: 0.22, x: 0.32, y: 0.22, tail: 0.8 },
  shout: { label: 'Shout bubble', shape: 'shout', fill: '#fff36b', stroke: '#1a0726', strokeW: 4, text: 'WHAT?!', font: 'Bangers', color: '#d1162c', size: 0.08, w: 0.32, h: 0.24, x: 0.68, y: 0.22, tail: 0.25 },
  caption: { label: 'Caption bar', shape: 'rect', fill: '#1a0726', stroke: '', strokeW: 0, opacity: 0.85, text: 'Meanwhile…', font: 'Nunito', color: '#ffffff', size: 0.05, w: 1, h: 0.12, x: 0.5, y: 0.92 },
  banner: { label: 'Banner', shape: 'banner', fill: '#ff7a1a', stroke: '#1a0726', strokeW: 4, text: 'THE END', font: 'Bangers', color: '#ffffff', size: 0.08, w: 0.55, h: 0.16, x: 0.5, y: 0.5 },
  burst: { label: 'POW burst', shape: 'burst', fill: '#ffde59', stroke: '#d1162c', strokeW: 5, text: 'POW!', font: 'Bangers', color: '#d1162c', size: 0.09, w: 0.3, h: 0.3, x: 0.75, y: 0.3, rot: -8 },
  rect: { label: 'Rectangle', shape: 'rect', fill: '#34d3dd', stroke: '#1a0726', strokeW: 4, text: '', w: 0.25, h: 0.18, x: 0.5, y: 0.5 },
  rounded: { label: 'Rounded box', shape: 'round', fill: '#a6d82b', stroke: '#1a0726', strokeW: 4, text: '', w: 0.25, h: 0.18, x: 0.5, y: 0.5 },
  circle: { label: 'Circle', shape: 'circle', fill: '#ff5fb4', stroke: '#1a0726', strokeW: 4, text: '', w: 0.18, h: 0.18, x: 0.5, y: 0.5, square: true },
  star: { label: 'Star', shape: 'star', fill: '#ffc21a', stroke: '#1a0726', strokeW: 4, text: '', w: 0.18, h: 0.18, x: 0.5, y: 0.5, square: true },
  heart: { label: 'Heart', shape: 'heart', fill: '#e0245e', stroke: '#1a0726', strokeW: 4, text: '', w: 0.16, h: 0.16, x: 0.5, y: 0.5, square: true },
  arrow: { label: 'Arrow', shape: 'arrow', fill: '#ff7a1a', stroke: '#1a0726', strokeW: 4, text: '', w: 0.24, h: 0.1, x: 0.5, y: 0.5 },
  triangle: { label: 'Triangle', shape: 'triangle', fill: '#b28dff', stroke: '#1a0726', strokeW: 4, text: '', w: 0.18, h: 0.16, x: 0.5, y: 0.5 },
};
export const OVERLAY_SHAPES = { none: 'No background', rect: 'Rectangle', round: 'Rounded box', circle: 'Circle / oval', speech: 'Speech bubble', thought: 'Thought bubble', shout: 'Shout bubble', banner: 'Banner', burst: 'Burst', star: 'Star', heart: 'Heart', arrow: 'Arrow', triangle: 'Triangle' };
export const OVERLAY_FONTS = { Bangers: 'Bangers (comic)', Nunito: 'Nunito (round)', 'Comic Sans MS': 'Comic Sans', Georgia: 'Storybook (serif)', Impact: 'Impact', 'Courier New': 'Typewriter' };
export const OVERLAY_ANIMS = { none: 'Just appear', pop: 'Pop in', fade: 'Fade in', slide: 'Slide up', type: 'Typewriter (letters appear)', wobble: 'Wobble' };

let n = 0;
export function newOverlay(key, t = 0) {
  const p = OVERLAY_PRESETS[key];
  const { label, ...rest } = p;
  return { id: 'ov' + Date.now().toString(36) + (n++), type: key, x: 0.5, y: 0.5, w: 0.3, h: 0.2, rot: 0, fill: '#ffffff', stroke: '#1a0726', strokeW: 4, opacity: 1, text: '', font: 'Nunito', color: '#1a0726', size: 0.06, align: 'center', bold: true, tail: 0.2, start: +t.toFixed(2), end: '', anim: 'pop', ...structuredClone(rest) };
}

function shapePath(g, shape, w, h, o) {
  const x = -w / 2, y = -h / 2;
  g.beginPath();
  switch (shape) {
    case 'rect': g.rect(x, y, w, h); break;
    case 'round': g.roundRect ? g.roundRect(x, y, w, h, Math.min(w, h) * 0.22) : g.rect(x, y, w, h); break;
    case 'circle': g.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2); break;
    case 'speech': case 'shout': {
      const bh = h * 0.8, tx = (o.tail - 0.5) * w * 0.9;
      if (shape === 'shout') {
        const pts = 22;
        for (let i = 0; i <= pts; i++) { const a = i / pts * Math.PI * 2, r = i % 2 ? 0.86 : 1; g.lineTo(Math.cos(a) * w / 2 * r, -h * 0.1 + Math.sin(a) * bh / 2 * r); }
        g.closePath();
        g.moveTo(tx - w * 0.06, -h * 0.1 + bh * 0.4); g.lineTo(tx + w * 0.14, h / 2); g.lineTo(tx + w * 0.08, -h * 0.1 + bh * 0.4);
      } else {
        const r = Math.min(w, bh) * 0.28;
        g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
        g.lineTo(x + w, y + bh - r); g.quadraticCurveTo(x + w, y + bh, x + w - r, y + bh);
        g.lineTo(tx + w * 0.08, y + bh); g.lineTo(tx - w * 0.02, h / 2); g.lineTo(tx - w * 0.06, y + bh);
        g.lineTo(x + r, y + bh); g.quadraticCurveTo(x, y + bh, x, y + bh - r);
        g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
      }
      break;
    }
    case 'thought': {
      const bh = h * 0.78, cy = y + bh / 2, bumps = 9;
      for (let i = 0; i <= bumps; i++) { const a = i / bumps * Math.PI * 2; const px = Math.cos(a) * w * 0.42, py = cy + Math.sin(a) * bh * 0.4; g.moveTo(px + w * 0.12, py); g.ellipse(px, py, w * 0.12, bh * 0.2, 0, 0, Math.PI * 2); }
      g.moveTo(0, cy); g.ellipse(0, cy, w * 0.42, bh * 0.4, 0, 0, Math.PI * 2);
      const tx = (o.tail - 0.5) * w * 0.9;
      for (const [k, r] of [[0.35, 0.05], [0.62, 0.035], [0.85, 0.022]]) { const px = tx * k, py = y + bh + (h - bh) * k; g.moveTo(px + w * r, py); g.ellipse(px, py, w * r, w * r * 0.8, 0, 0, Math.PI * 2); }
      break;
    }
    case 'banner': {
      const f = w * 0.08;
      g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w - f, 0); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.lineTo(x + f, 0); g.closePath(); break;
    }
    case 'burst': { const pts = 24; for (let i = 0; i <= pts; i++) { const a = i / pts * Math.PI * 2, r = i % 2 ? 0.62 : 1; g.lineTo(Math.cos(a) * w / 2 * r, Math.sin(a) * h / 2 * r); } g.closePath(); break; }
    case 'star': { for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.42 : 1; g.lineTo(Math.cos(a) * w / 2 * r, Math.sin(a) * h / 2 * r); } g.closePath(); break; }
    case 'heart': g.moveTo(0, h * 0.42); g.bezierCurveTo(-w * 0.7, -h * 0.05, -w * 0.32, -h * 0.62, 0, -h * 0.2); g.bezierCurveTo(w * 0.32, -h * 0.62, w * 0.7, -h * 0.05, 0, h * 0.42); break;
    case 'arrow': g.moveTo(x, -h * 0.2); g.lineTo(x + w * 0.62, -h * 0.2); g.lineTo(x + w * 0.62, y); g.lineTo(x + w, 0); g.lineTo(x + w * 0.62, y + h); g.lineTo(x + w * 0.62, h * 0.2); g.lineTo(x, h * 0.2); g.closePath(); break;
    case 'triangle': g.moveTo(0, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath(); break;
  }
}

// area inside the shape where text goes
function textArea(o, w, h) {
  const k = { speech: [0.84, 0.66, -0.1], shout: [0.62, 0.5, -0.1], thought: [0.64, 0.5, -0.11], burst: [0.6, 0.5, 0], star: [0.5, 0.4, 0.05], heart: [0.56, 0.4, -0.05], banner: [0.78, 0.8, 0], circle: [0.74, 0.7, 0] }[o.shape] || [0.9, 0.84, 0];
  return { w: w * k[0], h: h * k[1], y: h * k[2] };
}

function wrap(g, text, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let cur = '';
    for (const word of para.split(/\s+/)) {
      const t = cur ? cur + ' ' + word : word;
      if (g.measureText(t).width > maxW && cur) { out.push(cur); cur = word; } else cur = t;
    }
    out.push(cur);
  }
  return out;
}

export function isActive(o, t) { return t >= (+o.start || 0) && (o.end === '' || o.end == null || t <= +o.end); }

// Draw all overlays for time t onto g (W×H pixels). skipId: an item being typed into (drawn by the editor instead).
export function drawOverlays(g, W, H, list, t, skipId, still) {
  for (const o of list || []) {
    if (!isActive(o, t)) continue;
    const lt = t - (+o.start || 0);
    let a = o.opacity ?? 1, sc = 1, dy = 0, rot = (o.rot || 0) * Math.PI / 180, textFrac = 1;
    const k = still ? 1 : Math.min(1, lt / 0.45);
    if (o.anim === 'pop') sc = k >= 1 ? 1 : k * (1 + Math.sin(k * Math.PI) * 0.35);
    if (o.anim === 'fade') a *= k;
    if (o.anim === 'slide') { dy = (1 - (1 - (1 - k) ** 3)) * H * 0.15; a *= k; }
    if (o.anim === 'wobble' && !still) rot += Math.sin(lt * 6) * 0.06;
    if (o.anim === 'type' && !still) textFrac = Math.min(1, lt / Math.max(0.6, String(o.text).length * 0.05));
    if (sc <= 0.001 || a <= 0.001) continue;
    const w = o.w * W, h = (o.square ? o.w * W * (o.h / o.w) : o.h * H);
    g.save();
    g.globalAlpha = a;
    g.translate(o.x * W, o.y * H + dy); g.rotate(rot); g.scale(sc, sc);
    if (o.shape && o.shape !== 'none') {
      shapePath(g, o.shape, w, h, o);
      if (o.fill) { g.fillStyle = o.fill; g.fill(); }
      if (o.stroke && o.strokeW) { g.lineWidth = o.strokeW * H / 500; g.strokeStyle = o.stroke; g.lineJoin = 'round'; g.stroke(); }
    }
    if (o.text && o.id !== skipId) {
      const area = textArea(o, w, h);
      let fs = o.size * H;
      const font = (s) => `${o.bold && o.font !== 'Bangers' ? '800 ' : ''}${s}px "${o.font}", Nunito, sans-serif`;
      let lines;
      for (let i = 0; i < 30; i++) { g.font = font(fs); lines = wrap(g, o.text, area.w); if (lines.length * fs * 1.15 <= area.h || fs < 8) break; fs *= 0.9; }
      let shown = Math.round(String(o.text).length * textFrac);
      g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
      const x0 = o.align === 'left' ? -area.w / 2 : o.align === 'right' ? area.w / 2 : 0;
      const y0 = area.y - (lines.length - 1) * fs * 1.15 / 2;
      lines.forEach((ln, i) => {
        if (shown <= 0) return;
        const part = ln.slice(0, shown); shown -= ln.length + 1;
        const y = y0 + i * fs * 1.15;
        if (o.shape === 'none' || o.textStroke) { g.lineWidth = fs * 0.16; g.lineJoin = 'round'; g.strokeStyle = o.stroke || '#000'; g.strokeText(part, x0, y); }
        g.fillStyle = o.color; g.fillText(part, x0, y);
      });
    }
    g.restore();
  }
}

// which overlay is under (px, py) in a W×H frame (topmost first)
export function hitOverlay(list, t, px, py, W, H) {
  for (let i = (list || []).length - 1; i >= 0; i--) {
    const o = list[i]; if (!isActive(o, t)) continue;
    const w = o.w * W, h = o.square ? o.w * W * (o.h / o.w) : o.h * H;
    const r = -(o.rot || 0) * Math.PI / 180, dx = px - o.x * W, dy = py - o.y * H;
    const lx = dx * Math.cos(r) - dy * Math.sin(r), ly = dx * Math.sin(r) + dy * Math.cos(r);
    if (Math.abs(lx) <= w / 2 && Math.abs(ly) <= h / 2) return o;
  }
  return null;
}

// On-screen editor: move / resize / rotate handles and in-place typing.
export class OverlayEditor {
  constructor(view, studio) {
    this.view = view; this.s = studio; this.item = null;
    this.box = document.createElement('div'); this.box.className = 'ov-box hidden';
    for (const h of ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w', 'rot']) { const d = document.createElement('div'); d.className = 'ov-h ov-' + h; d.dataset.h = h; this.box.appendChild(d); }
    this.ta = document.createElement('textarea'); this.ta.className = 'ov-text hidden'; this.ta.spellcheck = false;
    this.box.appendChild(this.ta);
    view.appendChild(this.box);
    this.box.addEventListener('pointerdown', e => this.down(e));
    this.box.addEventListener('dblclick', () => this.startTyping());
    this.ta.addEventListener('input', () => { if (this.item) { this.item.text = this.ta.value; this.s.dirty(); this.s.syncOverlayInspector(); } });
    this.ta.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') this.stopTyping(); });
    this.ta.addEventListener('blur', () => this.stopTyping());
  }
  size() { return { W: this.view.clientWidth, H: this.view.clientHeight }; }
  select(o) { this.stopTyping(); this.item = o; this.place(); }
  place() {
    const o = this.item;
    if (!o || !isActive(o, this.s.t)) { this.box.classList.add('hidden'); return; }
    const { W, H } = this.size();
    const w = o.w * W, h = o.square ? o.w * W * (o.h / o.w) : o.h * H;
    Object.assign(this.box.style, { left: (o.x * W - w / 2) + 'px', top: (o.y * H - h / 2) + 'px', width: w + 'px', height: h + 'px', transform: `rotate(${o.rot || 0}deg)` });
    this.box.classList.remove('hidden');
  }
  startTyping() {
    const o = this.item; if (!o) return;
    this.typing = true; this.ta.classList.remove('hidden'); this.ta.value = o.text || '';
    const { H } = this.size();
    Object.assign(this.ta.style, { fontFamily: `"${o.font}", Nunito, sans-serif`, color: o.color, fontSize: Math.max(12, o.size * H * 0.8) + 'px', textAlign: o.align || 'center', fontWeight: o.bold ? 800 : 400 });
    this.ta.focus(); this.ta.select();
  }
  stopTyping() { if (!this.typing) return; this.typing = false; this.ta.classList.add('hidden'); this.s.renderClips(); }
  down(e) {
    if (this.typing && e.target === this.ta) return;
    e.preventDefault(); e.stopPropagation();
    const o = this.item; if (!o) return;
    const h = e.target.dataset.h || 'move';
    const { W, H } = this.size();
    const r0 = this.view.getBoundingClientRect();
    const start = { x: e.clientX, y: e.clientY, o: { ...o } };
    const cx = r0.left + o.x * W, cy = r0.top + o.y * H;
    this.box.setPointerCapture(e.pointerId);
    const mv = ev => {
      const dx = (ev.clientX - start.x) / W, dy = (ev.clientY - start.y) / H;
      if (h === 'move') { o.x = start.o.x + dx; o.y = start.o.y + dy; }
      else if (h === 'rot') { o.rot = Math.round(Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI + 90); if (Math.abs(o.rot % 90) < 4) o.rot = Math.round(o.rot / 90) * 90; }
      else {
        // resize in the item's own (rotated) frame, keeping the opposite side still
        const rr = (o.rot || 0) * Math.PI / 180, lx = dx * W * Math.cos(rr) + dy * H * Math.sin(rr), ly = -dx * W * Math.sin(rr) + dy * H * Math.cos(rr);
        let dw = 0, dh = 0;
        if (h.includes('e')) dw = lx; if (h.includes('w')) dw = -lx;
        if (h.includes('s')) dh = ly; if (h.includes('n')) dh = -ly;
        const w0 = start.o.w * W, h0 = (start.o.square ? start.o.w * W * (start.o.h / start.o.w) : start.o.h * H);
        let nw = Math.max(20, w0 + dw), nh = Math.max(16, h0 + dh);
        if (o.square || ev.shiftKey) { const k = Math.max(nw / w0, nh / h0); nw = w0 * k; nh = h0 * k; }
        o.w = nw / W; o.h = o.square ? o.w * (start.o.h / start.o.w) : nh / H;
        const sx = (h.includes('e') ? 1 : h.includes('w') ? -1 : 0) * (nw - w0) / 2, sy = (h.includes('s') ? 1 : h.includes('n') ? -1 : 0) * (nh - h0) / 2;
        o.x = start.o.x + (sx * Math.cos(rr) - sy * Math.sin(rr)) / W; o.y = start.o.y + (sx * Math.sin(rr) + sy * Math.cos(rr)) / H;
      }
      this.place();
    };
    const up = () => { this.box.removeEventListener('pointermove', mv); this.box.removeEventListener('pointerup', up); this.s.dirty(); this.s.syncOverlayInspector(); };
    this.box.addEventListener('pointermove', mv); this.box.addEventListener('pointerup', up);
  }
}
