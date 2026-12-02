// Timeline: line up voice clips, sounds and motions; scrub; record a voice right at the playhead.
import { el, toast } from './ui.js';
import { MOTIONS, motionEnd } from './motions.js';

const HEAD = 150;
const COLORS = ['#ff7a1a', '#a6d82b', '#34d3dd', '#ff5fb4', '#ffc21a', '#b28dff', '#4fd18b', '#ff8f6b'];

export class Timeline {
  constructor(studio, root, editor) {
    this.s = studio; this.root = root; this.editor = editor;
    this.pxs = 70; this.sel = null; this.peaks = new Map();
    this.bar = el('div.tl-bar', {},
      el('strong', {}, '🎞 Timeline'),
      el('button.small', { title: 'Zoom out', onclick: () => this.zoom(1 / 1.4) }, '－'),
      el('button.small', { title: 'Zoom in', onclick: () => this.zoom(1.4) }, '＋'),
      el('button.small', { title: 'Add a typed line (the mouth says it without a recording)', onclick: () => this.s.addTextLine() }, '💬 Text line'),
      el('span.hint', {}, 'Drag clips to line them up · drag onto another row to change who says it · ● records at the playhead'),
    );
    this.scroll = el('div.tl-scroll');
    this.content = el('div.tl-content');
    this.playhead = el('div.tl-playhead');
    this.scroll.appendChild(this.content);
    root.append(this.bar, this.scroll);
    this.scroll.addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); this.zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15); } }, { passive: false });
  }

  zoom(k) { this.pxs = Math.max(15, Math.min(320, this.pxs * k)); this.render(); }
  x(t) { return HEAD + t * this.pxs; }
  timeAt(clientX) { const r = this.content.getBoundingClientRect(); return Math.max(0, (clientX - r.left - HEAD) / this.pxs); }

  rows() {
    const rows = this.s.instances.map((inst, i) => ({ who: inst.d.uid, name: inst.d.name, inst, color: COLORS[i % COLORS.length] }));
    rows.push({ who: '', name: 'Sounds & music', color: '#c4b2e0' });
    return rows;
  }

  render() {
    const s = this.s, d = s.data; if (!d) return;
    const dur = Math.max(d.duration, ...d.clips.map(c => c.start + s.clipLength(c))) + 2;
    const W = HEAD + dur * this.pxs;
    this.content.innerHTML = ''; this.content.style.width = W + 'px';
    // ruler
    const ruler = el('div.tl-ruler', { style: `width:${W}px` }, el('div.tl-head.tl-corner', {}, ''));
    const step = this.pxs < 30 ? 5 : this.pxs < 60 ? 2 : 1;
    for (let t = 0; t <= dur; t += step / 2) {
      const major = Math.abs(t / step - Math.round(t / step)) < 1e-6;
      ruler.appendChild(el('div.tl-tick' + (major ? '.major' : ''), { style: `left:${this.x(t)}px` }, major ? `${t}s` : ''));
    }
    ruler.appendChild(el('div.tl-end', { style: `left:${this.x(d.duration)}px`, title: 'End of the scene' }));
    this.seekable(ruler);
    this.content.appendChild(ruler);
    const known = new Set(s.instances.map(i => i.d.uid));
    for (const row of this.rows()) {
      const lane = el('div.tl-lane', { 'data-who': row.who });
      const recBtn = el('button.small.tl-rec', { title: row.inst ? `Record ${row.name}'s voice starting at the playhead` : 'Add a sound or music file at the playhead', onclick: () => row.inst ? s.voiceOver(row.who, s.t) : s.pickAudioFile('') }, row.inst ? '●' : '＋');
      const head = el('div.tl-head', {}, el('span.tl-dot', { style: `background:${row.color}` }), el('span.tl-name', { title: row.name }, row.name), recBtn);
      const r = el('div.tl-row', { 'data-who': row.who, style: `width:${W}px` }, head, lane);
      this.seekable(lane);
      for (const c of d.clips.filter(c => (c.who || '') === row.who || (!row.who && c.who && !known.has(c.who)))) lane.appendChild(this.clipBar(c, row));
      this.content.appendChild(r);
      if (row.inst) {
        const ml = el('div.tl-mlane', { 'data-who': row.who });
        const mr = el('div.tl-row.tl-mrow', { style: `width:${W}px` }, el('div.tl-head.tl-mhead', {}, 'motions'), ml);
        row.inst.d.motions.forEach((m, k) => ml.appendChild(this.motionBar(row.inst, m, k, row.color, d.duration)));
        this.content.appendChild(mr);
      }
    }
    // text & shapes row
    const ol = el('div.tl-lane', {});
    const orow = el('div.tl-row.tl-orow', { style: `width:${W}px` }, el('div.tl-head', {}, el('span.tl-dot', { style: 'background:#fff' }), el('span.tl-name', {}, 'Text & shapes')), ol);
    this.seekable(ol);
    (d.overlays || []).forEach((o, i) => ol.appendChild(this.overlayBar(o, i, d.duration)));
    this.content.appendChild(orow);
    this.content.appendChild(this.playhead);
    this.tick(true);
    this.renderEditor();
  }

  seekable(node) {
    node.addEventListener('pointerdown', e => {
      if (e.target !== node && !e.target.classList.contains('tl-tick')) return;
      const go = ev => this.s.seek(this.timeAt(ev.clientX));
      go(e); node.setPointerCapture(e.pointerId);
      const mv = ev => go(ev), up = () => { node.removeEventListener('pointermove', mv); node.removeEventListener('pointerup', up); };
      node.addEventListener('pointermove', mv); node.addEventListener('pointerup', up);
    });
  }

  clipBar(c, row) {
    const s = this.s, len = s.clipLength(c);
    const bar = el('div.tl-clip' + (c === this.sel ? '.sel' : '') + (c.kind === 'text' ? '.text' : ''), {
      style: `left:${this.x(c.start)}px;width:${Math.max(18, len * this.pxs)}px;--c:${row.color}`,
      title: `${c.name || ''}${c.words ? ' — “' + c.words + '”' : ''}`,
    });
    if (c.kind !== 'text') {
      const cv = el('canvas.tl-wave'); bar.appendChild(cv);
      this.drawWave(cv, c, len);
    }
    bar.appendChild(el('span.tl-label', {}, (c.kind === 'text' ? '💬 ' : '🔊 ') + (c.kind === 'text' ? c.text : c.name || 'clip')));
    if (c.words) bar.appendChild(el('span.tl-words', {}, '“' + c.words + '”'));
    // drag to move in time / onto another row
    bar.addEventListener('pointerdown', e => {
      e.stopPropagation();
      const x0 = e.clientX, y0 = e.clientY, s0 = c.start; let moved = false;
      bar.setPointerCapture(e.pointerId);
      const mv = ev => {
        const dx = ev.clientX - x0;
        if (Math.abs(dx) > 3 || Math.abs(ev.clientY - y0) > 3) moved = true;
        c.start = Math.max(0, Math.round((s0 + dx / this.pxs) * 20) / 20);
        bar.style.left = this.x(c.start) + 'px'; bar.style.transform = `translateY(${ev.clientY - y0}px)`;
      };
      const up = ev => {
        bar.removeEventListener('pointermove', mv); bar.removeEventListener('pointerup', up);
        bar.style.transform = '';
        if (!moved) { this.sel = c; this.render(); return; }
        bar.style.pointerEvents = 'none';
        const under = document.elementFromPoint(ev.clientX, ev.clientY);
        const lane = under && under.closest('.tl-row:not(.tl-mrow)');
        if (lane && lane.dataset.who !== undefined && lane.dataset.who !== (c.who || '')) { c.who = lane.dataset.who; toast(c.who ? `Now said by ${s.instances.find(i => i.d.uid === c.who)?.d.name}` : 'Moved to Sounds & music'); }
        s.fitDuration(c); s.dirty(); this.sel = c; this.render();
      };
      bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', up);
    });
    return bar;
  }

  async drawWave(cv, c, len) {
    const s = this.s;
    let p = this.peaks.get(c.audioId);
    if (!p) {
      const buf = await s.getBuffer(c.audioId).catch(() => null); if (!buf) return;
      const d = buf.getChannelData(0), per = Math.max(1, Math.floor(buf.sampleRate / 100));
      p = new Float32Array(Math.ceil(d.length / per));
      for (let i = 0; i < p.length; i++) { let m = 0; for (let j = i * per; j < Math.min(d.length, (i + 1) * per); j++) m = Math.max(m, Math.abs(d[j])); p[i] = m; }
      this.peaks.set(c.audioId, p);
      if (Math.abs(s.clipLength(c) - len) > 0.05) { this.render(); return; }
    }
    const w = Math.max(18, Math.round(len * this.pxs)), h = 34;
    cv.width = w; cv.height = h;
    const g = cv.getContext('2d'); g.fillStyle = 'rgba(255,255,255,.55)';
    const mx = Math.max(0.05, ...p);
    for (let x = 0; x < w; x++) {
      const i = Math.floor(x / w * p.length), a = p[i] / mx * (h / 2 - 2) * (c.vol ?? 1);
      g.fillRect(x, h / 2 - a, 1, Math.max(1, a * 2));
    }
  }

  motionBar(inst, m, k, color, sceneDur) {
    const def = MOTIONS[m.type] || { label: m.type };
    const end = motionEnd(m), open = !isFinite(end);
    const e = open ? Math.max(sceneDur, (+m.start || 0) + 1) : end;
    const bar = el('div.tl-motion' + (open ? '.open' : '') + (def.face ? '.face' : ''), {
      style: `left:${this.x(+m.start || 0)}px;width:${Math.max(14, (e - (+m.start || 0)) * this.pxs)}px;--c:${color}`,
      title: def.label + (open ? ' (keeps going)' : ''),
    }, el('span', {}, def.label));
    const handle = el('div.tl-handle', { title: 'Drag to change when it ends' });
    bar.appendChild(handle);
    const drag = (mode) => (ev0) => {
      ev0.stopPropagation();
      const x0 = ev0.clientX, s0 = +m.start || 0, e0 = e; let moved = false;
      const tgt = ev0.currentTarget; tgt.setPointerCapture(ev0.pointerId);
      const mv = ev => {
        const dt = (ev.clientX - x0) / this.pxs; if (Math.abs(ev.clientX - x0) > 3) moved = true;
        if (mode === 'move') { m.start = Math.max(0, Math.round((s0 + dt) * 20) / 20); if (!open || m.end !== '') { if (m.end !== '' && m.end != null) m.end = Math.round((e0 + dt) * 20) / 20; } }
        else m.end = Math.max((+m.start || 0) + 0.1, Math.round((e0 + dt) * 20) / 20);
        const ne = motionEnd(m), oe = !isFinite(ne) ? Math.max(sceneDur, m.start + 1) : ne;
        bar.style.left = this.x(+m.start) + 'px'; bar.style.width = Math.max(14, (oe - m.start) * this.pxs) + 'px';
      };
      const up = () => {
        tgt.removeEventListener('pointermove', mv); tgt.removeEventListener('pointerup', up);
        if (!moved) { this.s.select(inst); return; }
        this.s.dirty(); this.render(); if (this.s.selected === inst) this.s.renderInspector();
      };
      tgt.addEventListener('pointermove', mv); tgt.addEventListener('pointerup', up);
    };
    bar.addEventListener('pointerdown', drag('move'));
    handle.addEventListener('pointerdown', drag('end'));
    return bar;
  }

  overlayBar(o, i, sceneDur) {
    const open = o.end === '' || o.end == null, top = 3 + (i % 3) * 13;
    const e = open ? Math.max(sceneDur, (+o.start || 0) + 1) : +o.end;
    const label = (o.text || '').split('\n')[0].slice(0, 30) || o.type;
    const bar = el('div.tl-motion.tl-ov' + (open ? '.open' : '') + (this.s.selOverlay === o ? '.sel' : ''), {
      style: `left:${this.x(+o.start || 0)}px;width:${Math.max(14, (e - (+o.start || 0)) * this.pxs)}px;top:${top}px;--c:${o.fill || o.color || '#fff'}`, title: label,
    }, el('span', {}, '📝 ' + label));
    const handle = el('div.tl-handle'); bar.appendChild(handle);
    const drag = (mode) => (ev0) => {
      ev0.stopPropagation();
      const x0 = ev0.clientX, s0 = +o.start || 0, e0 = e; let moved = false;
      const tgt = ev0.currentTarget; tgt.setPointerCapture(ev0.pointerId);
      const mv = ev => {
        const dt = (ev.clientX - x0) / this.pxs; if (Math.abs(ev.clientX - x0) > 3) moved = true;
        if (mode === 'move') { o.start = Math.max(0, Math.round((s0 + dt) * 20) / 20); if (!open) o.end = Math.round((e0 + dt) * 20) / 20; }
        else o.end = Math.max((+o.start || 0) + 0.1, Math.round((e0 + dt) * 20) / 20);
        const oe = o.end === '' ? Math.max(sceneDur, o.start + 1) : +o.end;
        bar.style.left = this.x(+o.start) + 'px'; bar.style.width = Math.max(14, (oe - o.start) * this.pxs) + 'px';
      };
      const up = () => {
        tgt.removeEventListener('pointermove', mv); tgt.removeEventListener('pointerup', up);
        if (!moved) { this.s.seek(Math.max(this.s.t, +o.start || 0) > e ? +o.start : this.s.t < +o.start ? +o.start : this.s.t); this.s.selectOverlay(o); return; }
        this.s.dirty(); this.render(); if (this.s.selOverlay === o) this.s.renderInspector();
      };
      tgt.addEventListener('pointermove', mv); tgt.addEventListener('pointerup', up);
    };
    bar.addEventListener('pointerdown', drag('move'));
    handle.addEventListener('pointerdown', drag('end'));
    return bar;
  }

  tick(force) {
    const t = this.s.t;
    this.playhead.style.left = this.x(t) + 'px';
    if (this.s.playing || force) {
      const x = this.x(t) - this.scroll.scrollLeft;
      if (x > this.scroll.clientWidth - 40 || x < HEAD) this.scroll.scrollLeft = Math.max(0, this.x(t) - HEAD - 40);
    }
  }

  renderEditor() {
    const box = this.editor; box.innerHTML = '';
    const c = this.sel, s = this.s;
    if (!c || !s.data.clips.includes(c)) { this.sel = null; return; }
    const who = el('select', { onchange: e => { c.who = e.target.value; s.dirty(); this.render(); } },
      el('option', { value: '' }, '(sound / music — no one)'), ...s.instances.map(i => el('option', { value: i.d.uid }, i.d.name)));
    who.value = c.who || '';
    const isText = c.kind === 'text';
    box.append(
      el('span', {}, isText ? '💬' : '🔊'),
      isText ? null : el('input.nm', { value: c.name, title: 'Clip name', onchange: e => { c.name = e.target.value; s.dirty(); this.render(); } }),
      el('label.row', {}, 'said by', who),
      el('label.row', {}, 'starts', el('input', { type: 'number', step: '0.05', min: '0', value: c.start, style: 'width:5em', onchange: e => { c.start = Math.max(0, +e.target.value || 0); s.fitDuration(c); s.dirty(); this.render(); } }), 's'),
      isText
        ? el('label.row.grow', {}, 'words', el('input', { value: c.text, placeholder: 'What they say…', onchange: e => { c.text = e.target.value; s.dirty(); this.render(); } }))
        : el('label.row.grow', { title: 'Type what is said and the mouth will make the exact letter shapes' }, 'words said', el('input', { value: c.words || '', placeholder: 'Type the words for perfect mouth shapes (optional)', onchange: e => { c.words = e.target.value; s.dirty(); this.render(); } })),
      isText
        ? el('label.row', {}, 'speed', el('input', { type: 'range', min: '0.4', max: '2', step: '0.05', value: c.speed ?? 1, onchange: e => { c.speed = +e.target.value; s.dirty(); this.render(); } }))
        : el('label.row', {}, 'volume', el('input', { type: 'range', min: '0', max: '2', step: '0.05', value: c.vol ?? 1, oninput: e => { c.vol = +e.target.value; s.dirty(); } })),
      el('button.small', { title: 'Play from the start of this clip', onclick: () => { s.stop(); s.play(c.start); } }, '▶'),
      el('button.small', { title: 'Remove this clip', onclick: () => s.removeClip(c) }, '🗑'),
      el('button.small.ghost', { title: 'Close', onclick: () => { this.sel = null; this.render(); } }, '✕'),
    );
  }
}
