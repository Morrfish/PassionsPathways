// Timeline — a small DAW: select, move, copy/paste, split, trim, fade, mute/solo,
// loop region, drag-in audio files, motion bars and text & shape bars.
import { el, toast } from './ui.js';
import { MOTIONS, motionEnd } from './motions.js';
import { SHOT_TYPES } from './camshots.js';

const HEAD = 170;
const COLORS = ['#ff7a1a', '#a6d82b', '#34d3dd', '#ff5fb4', '#ffc21a', '#b28dff', '#4fd18b', '#ff8f6b'];
const MOUTH_MODES = { talk: '👄 Talks (moves mouth)', sing: '🎤 Sings along (follows vocals)', none: '🔇 No mouth (music / sound)' };
let clipboard = [];

export class Timeline {
  constructor(studio, root, editor) {
    this.s = studio; this.root = root; this.editor = editor;
    this.pxs = 70; this.sel = new Set(); this.peaks = new Map(); this.snap = 0.1;
    const snapSel = el('select', { title: 'Snap: clips line up with the grid and with each other', onchange: e => { this.snap = +e.target.value; } },
      ...[['0', 'Snap off'], ['0.05', 'Snap 0.05s'], ['0.1', 'Snap 0.1s'], ['0.25', 'Snap ¼s'], ['0.5', 'Snap ½s'], ['1', 'Snap 1s']].map(([v, l]) => el('option', { value: v }, l)));
    snapSel.value = '0.1';
    const b = (label, title, fn) => el('button.small', { title, onclick: fn }, label);
    this.bar = el('div.tl-bar', {},
      el('button.small.tl-fold', { title: 'Hide or show the timeline', onclick: () => this.fold(!this.folded) }, '▾'),
      el('strong', {}, '🎞 Timeline'),
      b('－', 'Zoom out (Ctrl + mouse wheel)', () => this.zoom(1 / 1.4)), b('＋', 'Zoom in', () => this.zoom(1.4)),
      el('span.tl-sep'),
      b('✂ Split', 'Split the selected clips at the playhead (S)', () => this.splitAtPlayhead()),
      b('⧉ Dup', 'Duplicate (Ctrl+D)', () => this.duplicate()),
      b('📋 Copy', 'Copy (Ctrl+C)', () => this.copy()),
      b('✂ Cut', 'Cut (Ctrl+X)', () => this.cut()),
      b('📥 Paste', 'Paste at the playhead (Ctrl+V)', () => this.paste()),
      b('🗑', 'Delete selected clips (Delete)', () => this.deleteSel()),
      el('span.tl-sep'), snapSel,
      b('[ Loop', 'Loop starts at the playhead', () => this.setLoop('in')),
      b('Loop ]', 'Loop ends at the playhead', () => this.setLoop('out')),
      b('⟲ ✕', 'Clear the loop region', () => this.setLoop('clear')),
      el('span.tl-sep'),
      b('💬 Text line', 'A typed line the mouth says without a recording', () => this.s.addTextLine()),
      b('💾 Export audio', 'Mix all the sound into one WAV file', () => this.s.exportMix()),
    );
    this.palette = el('div.tl-palette', {}, el('span.tl-pal-label', {}, '🎥 Drag a camera move onto a Camera line:'),
      ...Object.entries(SHOT_TYPES).map(([k, v]) => {
        const chip = el('button.small.tl-shotchip', { draggable: true, title: v.tip + ' — drag onto a Camera line (or click to add at the playhead)', onclick: () => this.s.addShot(k) }, v.icon + ' ' + v.label);
        chip.addEventListener('dragstart', e => { e.dataTransfer.setData('text/x-shot', k); e.dataTransfer.effectAllowed = 'copy'; this.root.classList.add('dragging-shot'); });
        chip.addEventListener('dragend', () => this.root.classList.remove('dragging-shot'));
        return chip;
      }));
    this.hint = el('div.tl-hint', {}, 'Click to select (Shift/Ctrl adds) · drag to move · drag clip edges to trim · top corners fade · right-click for more · drop audio files on a row · S splits at the playhead');
    this.scroll = el('div.tl-scroll');
    this.content = el('div.tl-content');
    this.playhead = el('div.tl-playhead');
    this.scroll.appendChild(this.content);
    root.append(this.bar, this.palette, this.hint, this.scroll);
    try { if (localStorage.getItem('ff-tl-folded') === '1') this.fold(true); } catch (e) { /* ignore */ }
    this.scroll.addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); this.zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15); } }, { passive: false });
    // drag audio files from the computer onto a row
    this.scroll.addEventListener('dragover', e => { if ([...e.dataTransfer.items].some(i => i.kind === 'file')) { e.preventDefault(); this.scroll.classList.add('drop'); } });
    this.scroll.addEventListener('dragleave', () => this.scroll.classList.remove('drop'));
    this.scroll.addEventListener('drop', async e => {
      e.preventDefault(); this.scroll.classList.remove('drop');
      const files = [...e.dataTransfer.files].filter(f => f.type.startsWith('audio/') || /\.(mp3|wav|m4a|aac|ogg|oga|webm|flac)$/i.test(f.name));
      if (!files.length) { toast('Drop audio files (mp3, wav, m4a, ogg…) here.'); return; }
      const row = document.elementFromPoint(e.clientX, e.clientY)?.closest('.tl-row:not(.tl-mrow):not(.tl-orow)');
      let t = this.snapT(this.timeAt(e.clientX));
      for (const f of files) {
        await this.s.addAudio(f, f.name.replace(/\.[^.]+$/, ''), row ? row.dataset.who : '', +t.toFixed(3));
        const c = this.s.data.clips[this.s.data.clips.length - 1]; t += this.s.clipLength(c);
      }
    });
    document.addEventListener('pointerdown', e => { if (this.menu && !this.menu.contains(e.target)) this.closeMenu(); });
  }

  fold(on) {
    this.folded = on;
    this.root.classList.toggle('folded', on);
    this.editor.classList.toggle('hidden', on);
    const b = this.bar.querySelector('.tl-fold'); if (b) { b.textContent = on ? '▸' : '▾'; b.title = on ? 'Show the timeline' : 'Hide the timeline'; }
    try { localStorage.setItem('ff-tl-folded', on ? '1' : '0'); } catch (e) { /* ignore */ }
    requestAnimationFrame(() => this.s.fitView && this.s.fitView());
  }

  zoom(k) { this.pxs = Math.max(12, Math.min(400, this.pxs * k)); this.render(); }
  x(t) { return HEAD + t * this.pxs; }
  timeAt(clientX) { const r = this.content.getBoundingClientRect(); return Math.max(0, (clientX - r.left - HEAD) / this.pxs); }

  // snap to the grid, other clips' edges, the playhead and the loop points
  snapT(t, exclude) {
    if (!this.snap) return Math.max(0, t);
    const tol = 8 / this.pxs, s = this.s;
    let best = null, bd = tol;
    const cand = [s.t, s.data.loopIn, s.data.loopOut].filter(v => v != null);
    for (const c of s.data.clips) if (!exclude || !exclude.has(c)) cand.push(c.start, c.start + s.clipLength(c));
    for (const v of cand) { const d = Math.abs(v - t); if (d < bd) { bd = d; best = v; } }
    return Math.max(0, best ?? Math.round(t / this.snap) * this.snap);
  }

  rows() {
    const rows = this.s.instances.map((inst, i) => ({ who: inst.d.uid, name: inst.d.name, inst, color: COLORS[i % COLORS.length] }));
    rows.push({ who: '', name: 'Sounds & music', color: '#c4b2e0' });
    return rows;
  }

  // ---------- selection ----------
  selectOnly(c) { this.sel = new Set(c ? [c] : []); }
  get selected() { return [...this.sel].filter(c => this.s.data.clips.includes(c)); }

  render() {
    const s = this.s, d = s.data; if (!d) return;
    this.sel = new Set(this.selected);
    const dur = Math.max(d.duration, ...d.clips.map(c => c.start + s.clipLength(c))) + 3;
    const W = HEAD + dur * this.pxs;
    this.content.innerHTML = ''; this.content.style.width = W + 'px';
    // ruler + loop region
    const ruler = el('div.tl-ruler', { style: `width:${W}px`, title: 'Click to move the playhead · Shift-drag to make a loop region' }, el('div.tl-head.tl-corner', {}, ''));
    const step = this.pxs < 25 ? 5 : this.pxs < 50 ? 2 : this.pxs > 220 ? 0.5 : 1;
    for (let t = 0; t <= dur + 1e-6; t += step / 2) {
      const major = Math.abs(t / step - Math.round(t / step)) < 1e-6;
      ruler.appendChild(el('div.tl-tick' + (major ? '.major' : ''), { style: `left:${this.x(t)}px` }, major ? `${+t.toFixed(2)}s` : ''));
    }
    if (d.loopIn != null && d.loopOut > d.loopIn) ruler.appendChild(el('div.tl-loop', { style: `left:${this.x(d.loopIn)}px;width:${(d.loopOut - d.loopIn) * this.pxs}px`, title: 'Loop region (turn on Loop to repeat it)' }));
    ruler.appendChild(el('div.tl-end', { style: `left:${this.x(d.duration)}px`, title: 'End of the scene' }));
    this.seekable(ruler, true);
    this.content.appendChild(ruler);
    // camera lines (higher line wins)
    for (let line = d.camLines - 1; line >= 0; line--) {
      const cl = el('div.tl-lane.tl-camlane', { 'data-line': line });
      const empty = !d.shots.some(x => x.line === line);
      const head = el('div.tl-head.tl-track', {},
        el('div.tl-title', {}, el('span', {}, '🎥'), el('span.tl-name', {}, `Camera ${line + 1}`), line === d.camLines - 1 && d.camLines > 1 ? el('span.tl-tag', { title: 'Shots on higher lines win' }, 'top') : null),
        line === d.camLines - 1 ? el('button.small', { title: 'Add another camera line on top', onclick: () => { d.camLines++; s.dirty(); this.render(); } }, '＋ line') : null,
        empty && d.camLines > 1 && line === d.camLines - 1 ? el('button.small.ghost', { title: 'Remove this empty line', onclick: () => { d.camLines--; s.dirty(); this.render(); } }, '－') : null);
      const crow = el('div.tl-row.tl-crow', { 'data-line': line, style: `width:${W}px` }, head, cl);
      this.seekable(cl);
      cl.addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('text/x-shot')) { e.preventDefault(); cl.classList.add('drop'); } });
      cl.addEventListener('dragleave', () => cl.classList.remove('drop'));
      cl.addEventListener('drop', e => {
        const k = e.dataTransfer.getData('text/x-shot'); cl.classList.remove('drop');
        if (!k) return;
        e.preventDefault(); e.stopPropagation();
        s.addShot(k, line, this.snapT(this.timeAt(e.clientX)));
      });
      if (empty) cl.appendChild(el('span.tl-empty', {}, line === 0 ? 'Drop a camera move here (e.g. 🏞 Wide or 📷 Still for the whole scene)' : 'Drop cutaway shots here — they show instead of the line below'));
      for (const sh of d.shots.filter(x => x.line === line)) cl.appendChild(this.shotBar(sh));
      this.content.appendChild(crow);
    }
    const known = new Set(s.instances.map(i => i.d.uid));
    for (const row of this.rows()) {
      const tr = s.track(row.who);
      const lane = el('div.tl-lane', { 'data-who': row.who });
      const tbtn = (label, on, title, fn) => el('button.tl-tb' + (on ? '.on' : ''), { title, onclick: fn }, label);
      const head = el('div.tl-head.tl-track', {},
        el('div.tl-title', {}, el('span.tl-dot', { style: `background:${row.color}` }), el('span.tl-name', { title: row.name }, row.name)),
        tbtn('M', tr.mute, 'Mute this row', () => { s.setTrack(row.who, { mute: !tr.mute }); this.render(); }),
        tbtn('S', tr.solo, 'Solo: only hear rows with S on', () => { s.setTrack(row.who, { solo: !tr.solo }); this.render(); }),
        el('input.tl-vol', { type: 'range', min: '0', max: '1.5', step: '0.05', value: tr.vol ?? 1, title: 'Row volume', oninput: e => s.setTrack(row.who, { vol: +e.target.value }) }),
        el('button.small.tl-rec', { title: row.inst ? `Record ${row.name}'s voice from the playhead` : 'Add a sound or music file at the playhead', onclick: () => row.inst ? s.voiceOver(row.who, s.t) : s.pickAudioFile('') }, row.inst ? '●' : '＋'));
      // overlapping clips stack in layers so none hide each other
      const rowClips = d.clips.filter(c => (c.who || '') === row.who || (!row.who && c.who && !known.has(c.who))).sort((a, b) => a.start - b.start);
      const ends = []; const layer = new Map();
      for (const c of rowClips) {
        let k = ends.findIndex(e => e <= c.start + 1e-3); if (k < 0) { k = ends.length; ends.push(0); }
        ends[k] = c.start + s.clipLength(c); layer.set(c, k);
      }
      const layers = Math.max(1, ends.length);
      const r = el('div.tl-row' + (tr.mute ? '.muted' : ''), { 'data-who': row.who, style: `width:${W}px;height:${8 + layers * 40}px` }, head, lane);
      this.seekable(lane);
      for (const c of rowClips) { const bar = this.clipBar(c, row); bar.style.top = (4 + layer.get(c) * 40) + 'px'; lane.appendChild(bar); }
      this.content.appendChild(r);
      if (row.inst) {
        const ml = el('div.tl-mlane', { 'data-who': row.who });
        const mr = el('div.tl-row.tl-mrow', { style: `width:${W}px` }, el('div.tl-head.tl-mhead', {}, 'motions'), ml);
        row.inst.d.motions.forEach((m, k) => ml.appendChild(this.motionBar(row.inst, m, k, row.color, d.duration)));
        this.content.appendChild(mr);
      }
    }
    const ol = el('div.tl-lane', {});
    const orow = el('div.tl-row.tl-orow', { style: `width:${W}px` }, el('div.tl-head', {}, el('span.tl-dot', { style: 'background:#fff' }), el('span.tl-name', {}, 'Text & shapes')), ol);
    this.seekable(ol);
    (d.overlays || []).forEach((o, i) => ol.appendChild(this.overlayBar(o, i, d.duration)));
    this.content.appendChild(orow);
    this.content.appendChild(this.playhead);
    this.tick(true);
    this.renderEditor();
  }

  seekable(node, ruler) {
    node.addEventListener('pointerdown', e => {
      if (e.target !== node && !e.target.classList.contains('tl-tick') && !e.target.classList.contains('tl-loop')) return;
      if (!ruler && !e.shiftKey && !e.ctrlKey && !e.metaKey && this.sel.size) { this.sel.clear(); this.render(); }
      const d = this.s.data, t0 = this.timeAt(e.clientX);
      const loopDrag = ruler && e.shiftKey;
      const go = ev => {
        const t = this.timeAt(ev.clientX);
        if (loopDrag) { d.loopIn = +this.snapT(Math.min(t0, t)).toFixed(3); d.loopOut = +this.snapT(Math.max(t0, t)).toFixed(3); this.drawLoopOnly(); }
        else this.s.seek(this.snap && ev.altKey ? this.snapT(t) : t);
      };
      go(e); node.setPointerCapture(e.pointerId);
      const mv = ev => go(ev), up = () => { node.removeEventListener('pointermove', mv); node.removeEventListener('pointerup', up); if (loopDrag) { this.s.dirty(); this.render(); } };
      node.addEventListener('pointermove', mv); node.addEventListener('pointerup', up);
    });
  }
  drawLoopOnly() {
    const d = this.s.data, r = this.content.querySelector('.tl-ruler'); if (!r) return;
    let lp = r.querySelector('.tl-loop'); if (!lp) { lp = el('div.tl-loop'); r.appendChild(lp); }
    lp.style.left = this.x(d.loopIn) + 'px'; lp.style.width = Math.max(0, (d.loopOut - d.loopIn) * this.pxs) + 'px';
  }

  clipBar(c, row) {
    const s = this.s, len = s.clipLength(c), isText = c.kind === 'text';
    const mouthIcon = !c.who ? '' : c.mouth === 'none' ? '🔇 ' : c.mouth === 'sing' ? '🎤 ' : '';
    const bar = el('div.tl-clip' + (this.sel.has(c) ? '.sel' : '') + (isText ? '.text' : ''), {
      style: `left:${this.x(c.start)}px;width:${Math.max(10, len * this.pxs)}px;--c:${row.color}`,
      title: `${c.name || ''}${c.words ? ' — “' + c.words + '”' : ''}`,
    });
    if (!isText) { const cv = el('canvas.tl-wave'); bar.appendChild(cv); this.drawWave(cv, c, len); }
    bar.appendChild(el('span.tl-label', {}, (isText ? '💬 ' : '🔊 ') + mouthIcon + (isText ? c.text : c.name || 'clip')));
    if (c.words) bar.appendChild(el('span.tl-words', {}, '“' + c.words + '”'));
    if (!isText) {
      for (const k of ['l', 'r']) bar.appendChild(el('div.tl-trim.tl-trim-' + k, { 'data-act': 'trim-' + k, title: 'Drag to trim' }));
      for (const k of ['in', 'out']) bar.appendChild(el('div.tl-fade.tl-fade-' + k, { 'data-act': 'fade-' + k, title: k === 'in' ? 'Drag to fade in' : 'Drag to fade out' }));
    }
    bar.addEventListener('contextmenu', e => { e.preventDefault(); if (!this.sel.has(c)) { this.selectOnly(c); this.render(); } this.openMenu(e.clientX, e.clientY); });
    bar.addEventListener('pointerdown', e => {
      if (e.button === 2) return;
      e.stopPropagation(); this.closeMenu();
      const act = e.target.dataset.act || 'move';
      const add = e.shiftKey || e.ctrlKey || e.metaKey;
      if (act === 'move') {
        if (add) { if (this.sel.has(c)) this.sel.delete(c); else this.sel.add(c); this.render(); return; }
        if (!this.sel.has(c)) this.selectOnly(c);
      } else this.selectOnly(c);
      const x0 = e.clientX, y0 = e.clientY; let moved = false;
      const group = [...this.sel].map(k => ({ k, start: k.start }));
      const o0 = { start: c.start, offset: c.offset || 0, len: s.clipBufLen(c), fi: c.fadeIn || 0, fo: c.fadeOut || 0, rate: s.clipRate(c) };
      const buf = s.buffers.get(c.audioId), full = buf ? buf.duration : o0.offset + o0.len;
      bar.setPointerCapture(e.pointerId);
      const mv = ev => {
        const dx = ev.clientX - x0; if (Math.abs(dx) > 3 || Math.abs(ev.clientY - y0) > 3) moved = true;
        if (!moved) return;
        const dt = dx / this.pxs;
        if (act === 'move') {
          const ns = this.snapT(o0.start + dt, this.sel), delta = ns - o0.start;
          const minStart = Math.min(...group.map(g => g.start));
          const dd = Math.max(delta, -minStart);
          for (const g of group) g.k.start = +(g.start + dd).toFixed(3);
          bar.style.transform = group.length === 1 ? `translateY(${ev.clientY - y0}px)` : '';
          this.refreshBars();
        } else if (act === 'trim-l') {
          const endT = o0.start + o0.len / o0.rate;
          let ns = this.snapT(o0.start + dt, new Set([c]));
          ns = Math.max(ns, o0.start - o0.offset / o0.rate, 0); ns = Math.min(ns, endT - 0.05);
          c.start = +ns.toFixed(3); c.offset = o0.offset + (ns - o0.start) * o0.rate; c.length = (endT - ns) * o0.rate;
          this.refreshBars();
        } else if (act === 'trim-r') {
          let ne = this.snapT(o0.start + o0.len / o0.rate + dt, new Set([c]));
          ne = Math.min(ne, o0.start + (full - o0.offset) / o0.rate); ne = Math.max(ne, o0.start + 0.05);
          c.length = (ne - o0.start) * o0.rate;
          this.refreshBars();
        } else if (act === 'fade-in') { c.fadeIn = Math.max(0, Math.min(o0.fi + dt, s.clipLength(c) / 2)); this.refreshBars(); }
        else if (act === 'fade-out') { c.fadeOut = Math.max(0, Math.min(o0.fo - dt, s.clipLength(c) / 2)); this.refreshBars(); }
      };
      const up = ev => {
        bar.removeEventListener('pointermove', mv); bar.removeEventListener('pointerup', up);
        bar.style.transform = '';
        if (!moved) { if (act === 'move' && !add) { this.selectOnly(c); } this.render(); return; }
        if (act === 'move' && group.length === 1) {
          bar.style.pointerEvents = 'none';
          const lane = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.tl-row:not(.tl-mrow):not(.tl-orow)');
          if (lane && lane.dataset.who !== undefined && lane.dataset.who !== (c.who || '')) {
            c.who = lane.dataset.who;
            toast(c.who ? `Now said by ${s.instances.find(i => i.d.uid === c.who)?.d.name}` : 'Moved to Sounds & music (won’t move a mouth)');
          }
        }
        s.tlCache.delete(c.id);
        for (const g of group) s.fitDuration(g.k);
        s.dirty(); this.render();
      };
      bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', up);
    });
    bar._clip = c;
    return bar;
  }

  shotBar(sh) {
    const s = this.s, def = SHOT_TYPES[sh.kind] || SHOT_TYPES.still;
    const who = sh.target ? s.instances.find(i => i.d.uid === sh.target)?.d.name : '';
    const bar = el('div.tl-shot' + (s.selShot === sh ? '.sel' : '') + (sh.trans === 'blend' ? '.blend' : ''), {
      style: `left:${this.x(sh.start)}px;width:${Math.max(16, sh.len * this.pxs)}px`,
      title: `${def.label}${who ? ' on ' + who : ''} · ${sh.start.toFixed(1)}–${(sh.start + sh.len).toFixed(1)}s · drag to move, pull the edges to resize, right-click to delete`,
    }, el('span.tl-label', {}, `${def.icon} ${def.label}${who ? ' · ' + who : ''}`),
      el('div.tl-trim.tl-trim-l', { 'data-act': 'l' }), el('div.tl-trim.tl-trim-r', { 'data-act': 'r' }));
    bar.addEventListener('contextmenu', e => { e.preventDefault(); s.removeShot(sh); });
    bar.addEventListener('pointerdown', e => {
      if (e.button === 2) return;
      e.stopPropagation(); this.sel.clear(); this.closeMenu();
      const act = e.target.dataset.act || 'move';
      const x0 = e.clientX, y0 = e.clientY, s0 = sh.start, l0 = sh.len; let moved = false;
      bar.setPointerCapture(e.pointerId);
      const mv = ev => {
        const dx = ev.clientX - x0; if (Math.abs(dx) > 3 || Math.abs(ev.clientY - y0) > 3) moved = true; if (!moved) return;
        const dt = dx / this.pxs;
        if (act === 'move') { sh.start = +Math.max(0, this.snapT(s0 + dt)).toFixed(3); bar.style.transform = `translateY(${ev.clientY - y0}px)`; }
        else if (act === 'l') { const end = s0 + l0; const ns = Math.min(end - 0.2, Math.max(0, this.snapT(s0 + dt))); sh.start = +ns.toFixed(3); sh.len = +(end - ns).toFixed(3); }
        else sh.len = +Math.max(0.2, this.snapT(s0 + l0 + dt) - s0).toFixed(3);
        bar.style.left = this.x(sh.start) + 'px'; bar.style.width = Math.max(16, sh.len * this.pxs) + 'px';
        s.camUser = false;
      };
      const up = ev => {
        bar.removeEventListener('pointermove', mv); bar.removeEventListener('pointerup', up);
        bar.style.transform = '';
        s.selShot = sh;
        if (!moved) { if (s.t < sh.start || s.t > sh.start + sh.len) s.seek(sh.start + Math.min(0.5, sh.len / 2)); else s.camUser = false; this.render(); return; }
        if (act === 'move') {
          bar.style.pointerEvents = 'none';
          const row = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.tl-crow');
          if (row) sh.line = +row.dataset.line;
        }
        const end = sh.start + sh.len; if (end > s.data.duration) { s.data.duration = Math.ceil(end); }
        s.dirty(); this.render();
      };
      bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', up);
    });
    return bar;
  }

  renderShotEditor() {
    const s = this.s, sh = s.selShot, box = this.editor, def = SHOT_TYPES[sh.kind];
    const kind = el('select', { onchange: e => { sh.kind = e.target.value; if ((sh.kind === 'closeup' || sh.kind === 'follow') && !sh.target) sh.target = (s.selected || s.instances[0])?.d.uid || ''; s.dirty(); s.camUser = false; this.render(); } },
      ...Object.entries(SHOT_TYPES).map(([k, v]) => el('option', { value: k }, v.icon + ' ' + v.label)));
    kind.value = sh.kind;
    const who = el('select', { onchange: e => { sh.target = e.target.value; s.dirty(); s.camUser = false; this.render(); } }, ...s.instances.map(i => el('option', { value: i.d.uid }, i.d.name)));
    who.value = sh.target || '';
    const trans = el('select', { onchange: e => { sh.trans = e.target.value; s.dirty(); this.render(); } }, el('option', { value: 'cut' }, 'Cut in'), el('option', { value: 'blend' }, 'Blend in smoothly'));
    trans.value = sh.trans || 'cut';
    const num = (label, val, on) => el('label.row', {}, label, el('input', { type: 'number', min: '0', step: '0.1', value: (+val).toFixed(2), style: 'width:4.6em', onchange: e => { on(Math.max(0, +e.target.value || 0)); s.dirty(); s.camUser = false; this.render(); } }), 's');
    box.append(
      el('strong', {}, `🎥 Camera ${sh.line + 1}:`), kind,
      (sh.kind === 'closeup' || sh.kind === 'follow') ? el('label.row', {}, 'on', who) : null,
      num('starts', sh.start, v => { sh.start = v; }),
      num('lasts', sh.len, v => { sh.len = Math.max(0.2, v); }),
      sh.kind !== 'still' ? el('label.row', { title: 'How strong the move is' }, 'strength', el('input', { type: 'range', min: '0.2', max: '2.5', step: '0.05', value: sh.amount ?? 1, oninput: e => { sh.amount = +e.target.value; s.dirty(); s.camUser = false; } })) : null,
      el('label.row', {}, trans),
      el('button.small', { title: 'Use the camera view you have now as this shot’s starting view', onclick: () => { sh.view = { pos: s.camera.position.toArray(), tgt: s.orbit.target.toArray(), fov: s.camera.fov }; s.dirty(); s.camUser = false; toast('This shot now starts from your current view.'); } }, '📷 Use my current view'),
      el('button.small', { title: 'Look through this shot', onclick: () => { s.seek(sh.start + sh.len / 2); } }, '👁 Preview'),
      el('button.small', { title: 'Delete this shot (Delete)', onclick: () => s.removeShot(sh) }, '🗑'),
      el('button.small.ghost', { onclick: () => { s.selShot = null; this.render(); } }, '✕'),
      el('span.hint', {}, def.tip),
    );
  }

  // cheap update of clip positions/sizes while dragging
  refreshBars() {
    for (const bar of this.content.querySelectorAll('.tl-clip')) {
      const c = bar._clip; if (!c) continue;
      const len = this.s.clipLength(c);
      bar.style.left = this.x(c.start) + 'px'; bar.style.width = Math.max(10, len * this.pxs) + 'px';
      const cv = bar.querySelector('canvas'); if (cv) this.drawWave(cv, c, len);
    }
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
    const w = Math.max(10, Math.round(len * this.pxs)), h = 34;
    if (cv.width !== w) cv.width = w; cv.height = h;
    const g = cv.getContext('2d'); g.clearRect(0, 0, w, h);
    const a0 = (c.offset || 0) * 100, span = s.clipBufLen(c) * 100;
    let mx = 0.05; for (let i = Math.floor(a0); i < Math.min(p.length, a0 + span); i++) mx = Math.max(mx, p[i]);
    g.fillStyle = 'rgba(255,255,255,.6)';
    const tlLen = s.clipLength(c), fi = Math.min(c.fadeIn || 0, tlLen / 2), fo = Math.min(c.fadeOut || 0, tlLen / 2);
    for (let x = 0; x < w; x++) {
      const tt = x / w * tlLen, env = Math.min(1, fi ? tt / fi : 1, fo ? (tlLen - tt) / fo : 1);
      const i = Math.floor(a0 + x / w * span), amp = (p[i] || 0) / mx * (h / 2 - 2) * Math.min(1.6, c.vol ?? 1) * env;
      g.fillRect(x, h / 2 - amp, 1, Math.max(1, amp * 2));
    }
    // fade envelope line
    g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath();
    g.moveTo(0, fi ? h - 1 : 1); g.lineTo(fi * this.pxs, 1); g.lineTo(w - fo * this.pxs, 1); g.lineTo(w, fo ? h - 1 : 1); g.stroke();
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
        if (mode === 'move') { m.start = +this.snapT(s0 + dt).toFixed(3); if (m.end !== '' && m.end != null) m.end = +(m.start + (e0 - s0)).toFixed(3); }
        else m.end = Math.max((+m.start || 0) + 0.1, +this.snapT(e0 + dt).toFixed(3));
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
        if (mode === 'move') { o.start = +this.snapT(s0 + dt).toFixed(3); if (!open) o.end = +(o.start + (e0 - s0)).toFixed(3); }
        else o.end = Math.max((+o.start || 0) + 0.1, +this.snapT(e0 + dt).toFixed(3));
        const oe = o.end === '' ? Math.max(sceneDur, o.start + 1) : +o.end;
        bar.style.left = this.x(+o.start) + 'px'; bar.style.width = Math.max(14, (oe - o.start) * this.pxs) + 'px';
      };
      const up = () => {
        tgt.removeEventListener('pointermove', mv); tgt.removeEventListener('pointerup', up);
        if (!moved) { if (this.s.t < +o.start || (!open && this.s.t > +o.end)) this.s.seek(+o.start); this.s.selectOverlay(o); return; }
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

  // ---------- editing commands ----------
  changed() { this.s.dirty(); this.render(); }
  copy() { const sel = this.selected; if (!sel.length) return toast('Select clips first.'); clipboard = sel.map(c => structuredClone(c)); toast(`Copied ${sel.length} clip(s).`); }
  cut() { if (!this.sel.size) return; this.copy(); this.deleteSel(true); }
  paste() {
    if (!clipboard.length) return toast('Nothing copied yet.');
    const t0 = Math.min(...clipboard.map(c => c.start)), now = this.s.t, made = [];
    const known = new Set(['', ...this.s.instances.map(i => i.d.uid)]);
    for (const c of clipboard) {
      const n = { ...structuredClone(c), id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), start: +(now + c.start - t0).toFixed(3) };
      if (!known.has(n.who)) n.who = '';
      this.s.data.clips.push(n); this.s.fitDuration(n); made.push(n);
    }
    this.sel = new Set(made); this.changed();
  }
  duplicate() {
    const sel = this.selected; if (!sel.length) return toast('Select clips first.');
    const end = Math.max(...sel.map(c => c.start + this.s.clipLength(c))), t0 = Math.min(...sel.map(c => c.start)), made = [];
    for (const c of sel) { const n = { ...structuredClone(c), id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), start: +(end + c.start - t0).toFixed(3) }; this.s.data.clips.push(n); this.s.fitDuration(n); made.push(n); }
    this.sel = new Set(made); this.changed();
  }
  deleteSel(quiet) {
    const sel = this.selected; if (!sel.length) return;
    for (const c of sel) this.s.removeClip(c);
    this.sel.clear(); this.changed();
    if (!quiet) toast(`Deleted ${sel.length} clip(s). Ctrl+Z brings them back.`);
  }
  splitAtPlayhead() {
    const t = this.s.t;
    let targets = this.selected.filter(c => c.start < t && c.start + this.s.clipLength(c) > t);
    if (!targets.length) targets = this.s.data.clips.filter(c => c.kind !== 'text' && c.start < t && c.start + this.s.clipLength(c) > t);
    if (!targets.length) return toast('Move the playhead over a clip to split it.');
    const made = []; for (const c of targets) { const r = this.s.splitClip(c, t); if (r) made.push(r); }
    this.sel = new Set(made); this.changed();
  }
  nudge(dt) { for (const c of this.selected) c.start = Math.max(0, +(c.start + dt).toFixed(3)); this.changed(); }
  setLoop(which) {
    const d = this.s.data;
    if (which === 'clear') { d.loopIn = d.loopOut = null; }
    else if (which === 'in') { d.loopIn = +this.s.t.toFixed(3); if (d.loopOut == null || d.loopOut <= d.loopIn) d.loopOut = +(d.loopIn + 2).toFixed(3); }
    else { d.loopOut = +this.s.t.toFixed(3); if (d.loopIn == null || d.loopIn >= d.loopOut) d.loopIn = Math.max(0, +(d.loopOut - 2).toFixed(3)); }
    if (which !== 'clear') toast('Loop region set — tick “Loop” and press Play to repeat it.');
    this.changed();
  }

  // returns true when the key was used by the timeline
  onKey(e) {
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (mod && k === 'a' && this.s.data.clips.length) { e.preventDefault(); this.sel = new Set(this.s.data.clips); this.render(); return true; }
    if (mod && k === 'v' && clipboard.length) { e.preventDefault(); this.paste(); return true; }
    if (!this.sel.size && this.s.selShot && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); this.s.removeShot(this.s.selShot); return true; }
    if (!this.sel.size) {
      if (k === 's' && !mod && this.s.data.clips.some(c => c.kind !== 'text' && c.start < this.s.t && c.start + this.s.clipLength(c) > this.s.t) && !this.s.selected) { e.preventDefault(); this.splitAtPlayhead(); return true; }
      return false;
    }
    if (mod && k === 'c') { e.preventDefault(); this.copy(); return true; }
    if (mod && k === 'x') { e.preventDefault(); this.cut(); return true; }
    if (mod && k === 'd') { e.preventDefault(); this.duplicate(); return true; }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); this.deleteSel(); return true; }
    if (k === 's' && !mod) { e.preventDefault(); this.splitAtPlayhead(); return true; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); this.nudge((e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 1 : (this.snap || 0.05))); return true; }
    if (e.key === 'Escape') { this.sel.clear(); this.render(); return true; }
    return false;
  }

  // ---------- right-click menu ----------
  closeMenu() { if (this.menu) { this.menu.remove(); this.menu = null; } }
  openMenu(x, y) {
    this.closeMenu();
    const s = this.s, sel = this.selected, one = sel.length === 1 ? sel[0] : null, audio = sel.filter(c => c.kind !== 'text');
    const item = (label, fn, dis) => el('button' + (dis ? '.dis' : ''), { onclick: async () => { this.closeMenu(); if (!dis) { await fn(); this.changed(); } } }, label);
    const rows = this.rows();
    this.menu = el('div.tl-menu', { style: `left:${x}px;top:${y}px` },
      item('✂ Split at playhead  (S)', () => this.splitAtPlayhead()),
      item('📋 Copy  (Ctrl+C)', () => this.copy()),
      item('✂ Cut  (Ctrl+X)', () => this.cut()),
      item('📥 Paste at playhead  (Ctrl+V)', () => this.paste(), !clipboard.length),
      item('⧉ Duplicate  (Ctrl+D)', () => this.duplicate()),
      el('hr'),
      item('↳ Fade in ½s', () => audio.forEach(c => { c.fadeIn = 0.5; }), !audio.length),
      item('↲ Fade out ½s', () => audio.forEach(c => { c.fadeOut = 0.5; }), !audio.length),
      item('✕ Remove fades', () => audio.forEach(c => { c.fadeIn = 0; c.fadeOut = 0; }), !audio.length),
      item('📈 Normalize (even out volume)', async () => { for (const c of audio) await s.normalizeClip(c); toast('Volume evened out.'); }, !audio.length),
      item('↺ Reverse', async () => { for (const c of audio) await s.reverseClip(c); this.peaks.clear(); }, !audio.length),
      item('⟷ Untrim (use the whole recording)', () => audio.forEach(c => { c.offset = 0; c.length = null; }), !audio.length),
      el('hr'),
      ...Object.entries(MOUTH_MODES).map(([k, v]) => item(v, () => sel.forEach(c => { c.mouth = k; s.tlCache.delete(c.id); if (k === 'sing' && c.audioId) s.vocalMask(c); }))),
      el('hr'),
      ...rows.map(r => item('→ Move to ' + r.name, () => sel.forEach(c => { c.who = r.who; s.tlCache.delete(c.id); }))),
      el('hr'),
      one && one.kind !== 'text' ? item('✎ Rename…', () => { const n = prompt('Clip name', one.name || ''); if (n != null) one.name = n; }) : null,
      item('🗑 Delete  (Del)', () => this.deleteSel()),
    );
    document.body.appendChild(this.menu);
    const r = this.menu.getBoundingClientRect();
    if (r.bottom > innerHeight) this.menu.style.top = Math.max(4, innerHeight - r.height - 4) + 'px';
    if (r.right > innerWidth) this.menu.style.left = Math.max(4, innerWidth - r.width - 4) + 'px';
  }

  // ---------- clip details bar ----------
  renderEditor() {
    const box = this.editor; box.innerHTML = '';
    const sel = this.selected, s = this.s;
    if (!sel.length && s.selShot && (s.data.shots || []).includes(s.selShot)) { this.renderShotEditor(); return; }
    if (!sel.length) return;
    if (sel.length > 1) {
      box.append(el('strong', {}, `${sel.length} clips selected`),
        el('button.small', { onclick: () => this.copy() }, '📋 Copy'), el('button.small', { onclick: () => this.duplicate() }, '⧉ Duplicate'),
        el('button.small', { onclick: () => this.deleteSel() }, '🗑 Delete'), el('span.hint', {}, 'Drag any of them to move them together · arrow keys nudge'));
      return;
    }
    const c = sel[0], isText = c.kind === 'text';
    const who = el('select', { onchange: e => { c.who = e.target.value; s.dirty(); this.render(); } },
      el('option', { value: '' }, '(sound / music — no one)'), ...s.instances.map(i => el('option', { value: i.d.uid }, i.d.name)));
    who.value = c.who || '';
    const mouth = el('select', { title: 'Should this clip move the mouth?', onchange: e => { c.mouth = e.target.value; s.tlCache.delete(c.id); if (c.mouth === 'sing') s.vocalMask(c); s.dirty(); this.render(); } },
      ...Object.entries(MOUTH_MODES).map(([k, v]) => el('option', { value: k }, v)));
    mouth.value = c.mouth || 'talk';
    const num = (label, val, step, on, title) => el('label.row', { title }, label, el('input', { type: 'number', step, min: '0', value: (+val).toFixed(2), style: 'width:4.6em', onchange: e => { on(Math.max(0, +e.target.value || 0)); s.dirty(); this.render(); } }));
    box.append(
      el('span', {}, isText ? '💬' : '🔊'),
      isText ? null : el('input.nm', { value: c.name, title: 'Clip name', onchange: e => { c.name = e.target.value; s.dirty(); this.render(); } }),
      el('label.row', {}, 'said by', who),
      c.who ? el('label.row', {}, mouth) : null,
      num('starts', c.start, '0.05', v => { c.start = v; s.fitDuration(c); }),
      isText
        ? el('label.row.grow', {}, 'words', el('input', { value: c.text, placeholder: 'What they say…', onchange: e => { c.text = e.target.value; s.dirty(); this.render(); } }))
        : el('label.row.grow', { title: 'Type what is said and the mouth will make the exact letter shapes' }, 'words said', el('input', { value: c.words || '', placeholder: 'Type the words for perfect mouth shapes (optional)', onchange: e => { c.words = e.target.value; s.tlCache.delete(c.id); s.dirty(); this.render(); } })),
      isText
        ? el('label.row', {}, 'speed', el('input', { type: 'range', min: '0.4', max: '2', step: '0.05', value: c.speed ?? 1, onchange: e => { c.speed = +e.target.value; s.dirty(); this.render(); } }))
        : el('label.row', {}, 'volume', el('input', { type: 'range', min: '0', max: '3', step: '0.05', value: c.vol ?? 1, oninput: e => { c.vol = +e.target.value; s.dirty(); this.refreshBars(); } })),
      isText ? null : num('fade in', c.fadeIn || 0, '0.1', v => { c.fadeIn = v; }, 'Seconds to fade in'),
      isText ? null : num('fade out', c.fadeOut || 0, '0.1', v => { c.fadeOut = v; }, 'Seconds to fade out'),
      el('button.small', { title: 'Play from the start of this clip', onclick: () => { s.stop(); s.play(c.start); } }, '▶'),
      el('button.small', { title: 'More: split, reverse, normalize…', onclick: e => { const r = e.target.getBoundingClientRect(); this.openMenu(r.left, r.bottom + 4); } }, '⋯'),
      el('button.small', { title: 'Remove this clip', onclick: () => this.deleteSel() }, '🗑'),
    );
  }
}
