/* Mr. Morris' Magic Site: Video & Audio, live part: sound generators and recorders. */
(function () {
  'use strict';
  const M = window.MMMedia, I = M.impl;
  const { fmtTime, sl, encodeWav, cssVar, noteOf } = M;

  /* ---------------- shared generator helpers ---------------- */
  const logSlider = (h, label, min, max, val) => {
    const toPos = f => Math.round(Math.log(f / min) / Math.log(max / min) * 1000), toF = p => min * Math.pow(max / min, p / 1000);
    const r = h.range({ min: 0, max: 1000, value: toPos(val) }), n = h.num({ value: val, min, max, step: 0.01, style: 'width:110px' });
    const note = h.el('span', { class: 'mm-muted', style: 'min-width:70px;font-weight:700' });
    const f = h.field(label, h.el('div', { style: 'display:flex;gap:10px;align-items:center' }, r, n, h.el('span', null, 'Hz'), note));
    const fire = () => { note.textContent = noteOf(+n.value).replace(/ .*/, ''); f.dispatchEvent(new Event('change', { bubbles: true })); };
    r.oninput = () => { n.value = (+toF(+r.value).toFixed(toF(+r.value) < 100 ? 2 : 1)); fire(); };
    n.oninput = () => { const v = +n.value; if (v >= min && v <= max) { r.value = toPos(v); fire(); } };
    Object.defineProperty(f, 'value', { get: () => Math.min(max, Math.max(min, +n.value || min)), set: v => { n.value = v; r.value = toPos(v); note.textContent = noteOf(v).replace(/ .*/, ''); } });
    note.textContent = noteOf(val).replace(/ .*/, '');
    return f;
  };
  const volSlider = (h, v = 30) => sl(h, 'Volume', 0, 100, v, 1, x => x + '%');
  const safeVol = v => Math.pow(v / 100, 2) * 0.8;
  const offline = async (secs, nch, build, sr = 44100) => {
    const ctx = new OfflineAudioContext(nch, Math.max(1, Math.round(secs * sr)), sr);
    build(ctx, ctx.destination, secs);
    const ab = await ctx.startRendering();
    return { sr, ch: Array.from({ length: nch }, (_, i) => ab.getChannelData(i)) };
  };
  /** play/stop button that manages a live graph. start(ctx, out) returns {stop(when)} */
  function liveControl(h, start) {
    let node = null, master = null;
    const btn = h.btn('▶ Play', () => (node ? stop() : play()), 'primary');
    const play = () => {
      const ctx = M.ctx(); master = ctx.createGain(); master.gain.setValueAtTime(0, ctx.currentTime); master.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.03); master.connect(ctx.destination);
      node = start(ctx, master); btn.textContent = '⏹ Stop'; btn.classList.add('danger'); btn.classList.remove('primary');
    };
    const stop = () => {
      if (!node) return; const ctx = M.ctx(), m = master, n = node; node = null;
      m.gain.cancelScheduledValues(ctx.currentTime); m.gain.setValueAtTime(m.gain.value, ctx.currentTime); m.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.04);
      setTimeout(() => { try { n.stop && n.stop(); } catch { /* */ } m.disconnect(); }, 80);
      btn.textContent = '▶ Play'; btn.classList.remove('danger'); btn.classList.add('primary');
    };
    btn.stop = stop; btn.restart = () => { if (node) { stop(); setTimeout(play, 90); } }; btn.isOn = () => !!node; btn.node = () => node;
    return btn;
  }
  const fadeEdges = (c, s = 0.01) => M.applyFade(c, s, s, 'lin');
  /** file-type picker (WAV or MP3) + save button. make() returns { clip, name } (name without extension). */
  function saveAudio(h, text, make) {
    const f = h.select([['wav', 'WAV'], ['mp3_192', 'MP3 · 192 kbps'], ['mp3_128', 'MP3 · 128 kbps'], ['mp3_320', 'MP3 · 320 kbps']], 'wav', { style: 'max-width:170px' });
    const label = () => text.replace('WAV', f.value === 'wav' ? 'WAV' : 'MP3');
    const btn = h.btn(label(), () => h.busy(btn, async () => {
      const { clip, name } = await make(); const mp3 = f.value !== 'wav';
      h.download(mp3 ? await M.encodeMp3(clip, +f.value.slice(4)) : encodeWav(clip, 16), name + (mp3 ? '.mp3' : '.wav'));
    }));
    f.onchange = () => { btn.textContent = label(); };
    return h.el('div', { style: 'display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap' }, h.field('File type', f), btn);
  }
  function exportRow(h, { label = 'Length', min = 1, max = 600, val = 10, unit = 's', make, name }) {
    const d = h.num({ value: val, min, max, step: 1, style: 'max-width:110px' });
    const btn = saveAudio(h, '⬇️ Save WAV', async () => {
      const secs = Math.min(max, Math.max(min, +d.value || val)) * (unit === 'min' ? 60 : 1);
      return { clip: fadeEdges(await make(secs)), name: typeof name === 'function' ? name() : name };
    });
    return h.el('div', { style: 'display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap' }, h.field(label + ' (' + (unit === 'min' ? 'minutes' : 'seconds') + ')', d), btn);
  }

  /* ================= tone generator ================= */
  I['tone-generator'] = (root, h) => {
    const freq = logSlider(h, 'Frequency', 20, 20000, 440);
    const type = h.select([['sine', '∿ Sine (pure)'], ['square', '⊓ Square (buzzy)'], ['sawtooth', '⩘ Sawtooth (bright)'], ['triangle', '△ Triangle (soft)']], 'sine');
    const vol = volSlider(h), pan = sl(h, 'Left / right', -1, 1, 0, 0.1, v => v === 0 ? 'Center' : v < 0 ? Math.round(-v * 100) + '% left' : Math.round(v * 100) + '% right');
    let osc, g, p;
    const btn = liveControl(h, (ctx, out) => {
      osc = ctx.createOscillator(); g = ctx.createGain(); p = ctx.createStereoPanner();
      osc.type = type.value; osc.frequency.value = freq.value; g.gain.value = safeVol(vol.value); p.pan.value = pan.value;
      osc.connect(g).connect(p).connect(out); osc.start(); return { stop: () => osc.stop() };
    });
    const upd = () => { if (!btn.isOn()) return; const t = M.ctx().currentTime; osc.frequency.setTargetAtTime(freq.value, t, 0.01); osc.type = type.value; g.gain.setTargetAtTime(safeVol(vol.value), t, 0.02); p.pan.setTargetAtTime(pan.value, t, 0.02); };
    const card = h.card(freq, h.row(...[['Low C (65)', 65.41], ['Middle C', 261.63], ['A 440', 440], ['1 kHz', 1000], ['Mosquito (17.4k)', 17400]].map(([l, f]) => h.btn(l, () => { freq.value = f; upd(); }, 'small')),
      h.btn('÷2 octave down', () => { freq.value = Math.max(20, freq.value / 2); upd(); }, 'small'), h.btn('×2 octave up', () => { freq.value = Math.min(20000, freq.value * 2); upd(); }, 'small')),
    h.el('div', { style: 'height:8px' }), h.row(h.field('Wave shape', type)), vol, pan, h.el('div', { style: 'height:10px' }), btn);
    card.addEventListener('input', upd); card.addEventListener('change', upd);
    root.append(card, h.card(h.el('h3', { class: 'mm-h3' }, '💾 Save as a file'), exportRow(h, { val: 5, max: 600, name: () => `tone-${type.value}-${freq.value}Hz`, make: s => offline(s, 2, (ctx, out) => { const o = ctx.createOscillator(), gg = ctx.createGain(), pp = ctx.createStereoPanner(); o.type = type.value; o.frequency.value = freq.value; gg.gain.value = safeVol(vol.value); pp.pan.value = pan.value; o.connect(gg).connect(pp).connect(out); o.start(); }) })),
      h.note('🔈 Start with the volume low, especially for high tones and headphones.', 'warn'));
    return () => btn.stop();
  };

  /* ================= noise generator ================= */
  function noise(kind, n) {
    const out = new Float32Array(n); let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'white') out[i] = w * 0.5;
      else if (kind === 'pink') { b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898; out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926; }
      else if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; out[i] = last * 3.5; }
      else if (kind === 'blue') { out[i] = (w - last) * 0.35; last = w; }
    }
    return out;
  }
  I['noise-generator'] = (root, h) => {
    const kind = h.select([['white', '⚪ White: even hiss (testing, masking)'], ['pink', '🌸 Pink: softer, like rain'], ['brown', '🟤 Brown: deep rumble, like a waterfall'], ['blue', '🔵 Blue: bright, airy hiss']], 'pink');
    const vol = volSlider(h, 35);
    const timer = h.select([['0', 'Keep playing'], ['5', 'Stop after 5 min'], ['15', 'Stop after 15 min'], ['30', 'Stop after 30 min'], ['60', 'Stop after 1 hour']], '0');
    const left = h.el('div', { class: 'mm-muted', style: 'font-weight:700' });
    let g, endAt = 0, tick = null;
    const btn = liveControl(h, (ctx, out) => {
      const len = ctx.sampleRate * 8, buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = noise(kind.value, len); const x = Math.round(ctx.sampleRate * 0.05); for (let i = 0; i < x; i++) { const t = i / x; d[i] = d[i] * t + d[len - x + i] * (1 - t); } buf.copyToChannel(d, c); }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.loopEnd = (len - Math.round(ctx.sampleRate * 0.05)) / ctx.sampleRate;
      g = ctx.createGain(); g.gain.value = safeVol(vol.value); src.connect(g).connect(out); src.start();
      endAt = +timer.value ? Date.now() + +timer.value * 60000 : 0;
      return { stop: () => src.stop() };
    });
    tick = setInterval(() => { if (!btn.isOn()) { left.textContent = ''; return; } if (endAt) { const s = (endAt - Date.now()) / 1000; left.textContent = '⏳ ' + fmtTime(s, false) + ' left'; if (s <= 0) btn.stop(); } else left.textContent = '♾️ Playing'; }, 500);
    vol.range.addEventListener('input', () => btn.isOn() && g.gain.setTargetAtTime(safeVol(vol.value), M.ctx().currentTime, 0.05));
    kind.onchange = () => btn.restart(); timer.onchange = () => { endAt = +timer.value && btn.isOn() ? Date.now() + +timer.value * 60000 : 0; };
    root.append(h.card(h.field('Noise color', kind), h.el('div', { style: 'height:8px' }), vol, h.row(h.field('Sleep timer', timer), btn), h.el('div', { style: 'height:6px' }), left),
      h.card(h.el('h3', { class: 'mm-h3' }, '💾 Save as a file'), exportRow(h, { val: 60, max: 600, name: () => kind.value + '-noise', make: async s => { const n = Math.round(s * 44100); const c = { sr: 44100, ch: [noise(kind.value, n), noise(kind.value, n)] }; const k = safeVol(vol.value) / 0.8; c.ch.forEach(x => { for (let i = 0; i < n; i++) x[i] *= k; }); return c; } })),
      h.note('🌧️ Each side gets its own random noise, so it sounds wide on headphones.'));
    return () => { clearInterval(tick); btn.stop(); };
  };

  /* ================= frequency sweep ================= */
  I['frequency-sweep'] = (root, h) => {
    const f0 = logSlider(h, 'Start frequency', 20, 20000, 20), f1 = logSlider(h, 'End frequency', 20, 20000, 20000);
    const secs = sl(h, 'Sweep time', 1, 60, 10, 1, ' s');
    const curve = h.select([['log', 'Logarithmic (equal time per octave)'], ['lin', 'Linear']], 'log');
    const type = h.select([['sine', 'Sine'], ['triangle', 'Triangle'], ['square', 'Square'], ['sawtooth', 'Sawtooth']], 'sine');
    const loop = h.check('Repeat', false), vol = volSlider(h, 25);
    const now = h.el('div', { class: 'mm-big mm-mono', style: 'font-size:40px' }, '— Hz');
    let osc, g, t0 = 0, raf = 0;
    const freqAt = t => { const T = secs.value, x = Math.min(1, t / T); return curve.value === 'lin' ? f0.value + (f1.value - f0.value) * x : f0.value * Math.pow(f1.value / f0.value, x); };
    const schedule = (o, ctx, start, reps) => {
      for (let r = 0; r < reps; r++) { const s = start + r * secs.value; o.frequency.setValueAtTime(f0.value, s); if (curve.value === 'lin') o.frequency.linearRampToValueAtTime(f1.value, s + secs.value); else o.frequency.exponentialRampToValueAtTime(f1.value, s + secs.value); }
    };
    const btn = liveControl(h, (ctx, out) => {
      osc = ctx.createOscillator(); g = ctx.createGain(); osc.type = type.value; g.gain.value = safeVol(vol.value); osc.connect(g).connect(out);
      t0 = ctx.currentTime + 0.02; const reps = loop.input.checked ? 200 : 1; schedule(osc, ctx, t0, reps); osc.start(t0);
      if (!loop.input.checked) osc.stop(t0 + secs.value); osc.onended = () => btn.isOn() && btn.stop();
      const draw = () => { if (!btn.isOn()) { now.textContent = '— Hz'; return; } const t = (M.ctx().currentTime - t0) % secs.value; const f = freqAt(Math.max(0, t)); now.textContent = (f < 1000 ? f.toFixed(0) : (f / 1000).toFixed(2) + 'k') + ' Hz'; raf = requestAnimationFrame(draw); };
      raf = requestAnimationFrame(draw);
      return { stop: () => { try { osc.stop(); } catch { /* */ } } };
    });
    vol.range.addEventListener('input', () => btn.isOn() && g.gain.setTargetAtTime(safeVol(vol.value), M.ctx().currentTime, 0.05));
    root.append(h.card(f0, f1, secs, h.row(h.field('Curve', curve), h.field('Wave', type), loop), vol, h.el('div', { style: 'height:10px' }), h.row(btn), h.el('div', { style: 'height:10px' }), now),
      h.card(h.el('h3', { class: 'mm-h3' }, '💾 Save as a file'), h.el('p', { class: 'mm-muted', style: 'margin:0 0 8px' }, 'Saves one sweep using the settings above.'),
        saveAudio(h, '⬇️ Save WAV', async () => { const c = fadeEdges(await offline(secs.value, 1, (ctx, out) => { const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = type.value; gg.gain.value = safeVol(vol.value); o.connect(gg).connect(out); schedule(o, ctx, 0, 1); o.start(0); })); return { clip: c, name: `sweep-${f0.value}-${f1.value}Hz` }; })),
      h.note('🔊 Use low volume. Most people stop hearing tones somewhere between 14 and 18 kHz, and that limit drops with age.', 'warn'));
    return () => { cancelAnimationFrame(raf); btn.stop(); };
  };

  /* ================= binaural beats ================= */
  I['binaural-beats'] = (root, h) => {
    const carrier = sl(h, 'Base tone', 80, 600, 200, 1, ' Hz'), beat = sl(h, 'Beat (difference between ears)', 0.5, 40, 10, 0.5, ' Hz');
    const vol = volSlider(h, 25), bed = sl(h, 'Soft pink noise underneath', 0, 100, 0, 1, '%');
    const info = h.el('div', { class: 'mm-muted', style: 'font-weight:600' });
    const presets = [['Delta · 2 Hz', 2], ['Theta · 6 Hz', 6], ['Alpha · 10 Hz', 10], ['Beta · 18 Hz', 18], ['Gamma · 40 Hz', 40]];
    let oL, oR, gN, g;
    const show = () => { info.textContent = `Left ear ${carrier.value} Hz · right ear ${(carrier.value + beat.value).toFixed(1)} Hz → you hear a ${beat.value} Hz pulse.`; };
    const graph = (ctx, out) => {
      const L = ctx.createOscillator(), R = ctx.createOscillator(), m = ctx.createChannelMerger(2), gg = ctx.createGain();
      L.frequency.value = carrier.value; R.frequency.value = carrier.value + beat.value; L.connect(m, 0, 0); R.connect(m, 0, 1); gg.gain.value = safeVol(vol.value); m.connect(gg).connect(out);
      const len = ctx.sampleRate * 6, buf = ctx.createBuffer(2, len, ctx.sampleRate); for (let c = 0; c < 2; c++) buf.copyToChannel(noise('pink', len), c);
      const ns = ctx.createBufferSource(); ns.buffer = buf; ns.loop = true; const ng = ctx.createGain(); ng.gain.value = safeVol(bed.value) * 0.5; ns.connect(ng).connect(out);
      L.start(); R.start(); ns.start(); return { L, R, gg, ng, stop: () => { L.stop(); R.stop(); ns.stop(); } };
    };
    const btn = liveControl(h, (ctx, out) => { const n = graph(ctx, out); oL = n.L; oR = n.R; g = n.gg; gN = n.ng; return n; });
    const upd = () => { show(); if (!btn.isOn()) return; const t = M.ctx().currentTime; oL.frequency.setTargetAtTime(carrier.value, t, 0.05); oR.frequency.setTargetAtTime(carrier.value + beat.value, t, 0.05); g.gain.setTargetAtTime(safeVol(vol.value), t, 0.05); gN.gain.setTargetAtTime(safeVol(bed.value) * 0.5, t, 0.05); };
    const card = h.card(carrier, beat, h.row(...presets.map(([l, v]) => h.btn(l, () => { beat.value = v; upd(); }, 'small'))), h.el('div', { style: 'height:8px' }), vol, bed, info, h.el('div', { style: 'height:10px' }), btn);
    card.addEventListener('input', upd); show();
    root.append(h.note('🎧 Use headphones: each ear needs its own tone for the effect to work.', 'warn'), card,
      h.card(h.el('h3', { class: 'mm-h3' }, '💾 Save as a file'), exportRow(h, { unit: 'min', val: 2, max: 10, name: () => `binaural-${carrier.value}Hz-${beat.value}Hz`, make: s => offline(s, 2, (ctx, out) => graph(ctx, out)) })),
      h.note('ℹ️ Many people use these for focus or relaxing. The research on their effects is mixed, so treat it as a fun experiment.'));
    return () => btn.stop();
  };

  /* ================= DTMF ================= */
  const ROWS = [697, 770, 852, 941], COLS = [1209, 1336, 1477, 1633], KEYS = ['123A', '456B', '789C', '*0#D'];
  const dtmfFreq = k => { for (let r = 0; r < 4; r++) { const c = KEYS[r].indexOf(k); if (c >= 0) return [ROWS[r], COLS[c]]; } return null; };
  I['dtmf-generator'] = (root, h) => {
    const vol = volSlider(h, 30);
    const num = h.input({ value: '555-0123', class: 'mm-input mm-mono', placeholder: 'Type a phone number' });
    const toneMs = sl(h, 'Tone length', 40, 500, 120, 10, ' ms'), gapMs = sl(h, 'Gap between tones', 30, 500, 80, 10, ' ms');
    const btnEls = {}; const held = {};
    const ctxOf = () => M.ctx();
    const startKey = k => {
      const f = dtmfFreq(k); if (!f || held[k]) return; const ctx = ctxOf(), g = ctx.createGain(); g.gain.setValueAtTime(0, ctx.currentTime); g.gain.linearRampToValueAtTime(safeVol(vol.value) / 2, ctx.currentTime + 0.005); g.connect(ctx.destination);
      const os = f.map(fr => { const o = ctx.createOscillator(); o.frequency.value = fr; o.connect(g); o.start(); return o; });
      held[k] = { g, os }; btnEls[k] && btnEls[k].classList.add('primary');
    };
    const stopKey = k => { const x = held[k]; if (!x) return; delete held[k]; const ctx = ctxOf(); x.g.gain.setTargetAtTime(0, ctx.currentTime, 0.005); x.os.forEach(o => o.stop(ctx.currentTime + 0.05)); btnEls[k] && btnEls[k].classList.remove('primary'); };
    const pad = h.el('div', { style: 'display:grid;grid-template-columns:repeat(4,64px);gap:10px;justify-content:center' });
    KEYS.join('').split('').forEach(k => {
      const b = h.el('button', { class: 'mm-btn', type: 'button', style: 'height:58px;font-size:22px' }, k); btnEls[k] = b;
      b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); startKey(k); num.value += k; };
      b.onpointerup = b.onpointercancel = () => stopKey(k); pad.append(b);
    });
    const onKey = e => { if (document.activeElement === num) return; const k = e.key.toUpperCase(); if (dtmfFreq(k) && !e.repeat) { if (e.type === 'keydown') { startKey(k); num.value += k; } } if (e.type === 'keyup') stopKey(k); };
    document.addEventListener('keydown', onKey); document.addEventListener('keyup', onKey);
    const seq = () => [...num.value.toUpperCase()].filter(dtmfFreq);
    const build = (ctx, out, t0 = 0) => { let t = t0; const T = toneMs.value / 1000, G = gapMs.value / 1000; for (const k of seq()) { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(safeVol(vol.value) / 2, t + 0.004); g.gain.setValueAtTime(safeVol(vol.value) / 2, t + T - 0.004); g.gain.linearRampToValueAtTime(0, t + T); g.connect(out); for (const fr of dtmfFreq(k)) { const o = ctx.createOscillator(); o.frequency.value = fr; o.connect(g); o.start(t); o.stop(t + T + 0.01); } t += T + G; } return t; };
    let timers = [];
    const play = () => {
      const s = seq(); if (!s.length) return h.toast('Type some digits first', 'err');
      const ctx = ctxOf(); build(ctx, ctx.destination, ctx.currentTime + 0.05);
      timers.forEach(clearTimeout); timers = [];
      s.forEach((k, i) => { const at = 50 + i * (toneMs.value + gapMs.value); timers.push(setTimeout(() => btnEls[k].classList.add('teal'), at), setTimeout(() => btnEls[k].classList.remove('teal'), at + toneMs.value)); });
    };
    root.append(h.grid(h.card(h.el('h3', { class: 'mm-h3' }, '☎️ Keypad'), pad, h.el('p', { class: 'mm-muted', style: 'text-align:center' }, 'Press and hold, or use your keyboard.')),
      h.card(h.field('Number to dial', num), h.el('div', { style: 'height:8px' }), toneMs, gapMs, vol, h.el('div', { style: 'height:10px' }),
        h.row(h.btn('▶ Play number', play, 'primary'), h.btn('Clear', () => { num.value = ''; }, 'small'),
          saveAudio(h, '⬇️ Save WAV', async () => { const s = seq(); if (!s.length) throw new Error('Type some digits first.'); const len = s.length * (toneMs.value + gapMs.value) / 1000 + 0.1; const c = await offline(len, 1, (ctx, out) => build(ctx, out, 0.05)); return { clip: c, name: 'dtmf-' + s.join('').replace(/[*#]/g, x => x === '*' ? 'star' : 'hash') }; })))),
    h.table(['', ...COLS.map(c => c + ' Hz')], ROWS.map((r, i) => [r + ' Hz', ...KEYS[i].split('')])));
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onKey); Object.keys(held).forEach(stopKey); timers.forEach(clearTimeout); };
  };

  /* ================= metronome ================= */
  const TEMPI = [[40, 'Grave'], [60, 'Largo'], [66, 'Larghetto'], [76, 'Adagio'], [108, 'Andante'], [120, 'Moderato'], [156, 'Allegro'], [176, 'Vivace'], [200, 'Presto'], [999, 'Prestissimo']];
  const tempoName = b => (TEMPI.find(([m]) => b < m) || TEMPI[TEMPI.length - 1])[1];
  function clickAt(ctx, out, t, level, sound, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    const f = { click: [1800, 1200, 900], beep: [1320, 880, 660], wood: [900, 620, 480], cow: [560, 420, 340] }[sound][level];
    o.type = sound === 'wood' ? 'triangle' : sound === 'cow' ? 'square' : 'sine'; o.frequency.value = f;
    const len = sound === 'beep' ? 0.06 : sound === 'cow' ? 0.12 : 0.03, peak = vol * (level === 0 ? 1 : level === 1 ? 0.7 : 0.4);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  I['metronome'] = (root, h) => {
    const bpm = sl(h, 'Tempo', 30, 260, 100, 1, v => v + ' BPM');
    const beats = h.select(['1', '2', '3', '4', '5', '6', '7', '8', '9', '12'].map(v => [v, v + ' beats per bar']), '4');
    const sub = h.select([['1', 'No subdivision'], ['2', 'Eighth notes (2)'], ['3', 'Triplets (3)'], ['4', 'Sixteenths (4)']], '1');
    const sound = h.select([['click', 'Click'], ['beep', 'Beep'], ['wood', 'Woodblock'], ['cow', 'Cowbell']], 'click');
    const accent = h.check('Accent beat 1', true), vol = volSlider(h, 70);
    const name = h.el('div', { class: 'mm-muted', style: 'font-weight:700;text-align:center' });
    const big = h.el('div', { class: 'mm-big' }, '100');
    const dots = h.el('div', { style: 'display:flex;gap:12px;justify-content:center;margin:14px 0' });
    let running = false, nextT = 0, step = 0, worker = null, queue = [], raf = 0, taps = [];
    const drawDots = () => { dots.innerHTML = ''; for (let i = 0; i < +beats.value; i++) dots.append(h.el('div', { style: 'width:26px;height:26px;border-radius:50%;border:3px solid var(--line);background:var(--field);transition:transform .05s' })); };
    const showBpm = () => { big.textContent = bpm.value; name.textContent = tempoName(bpm.value); };
    const scheduler = () => {
      const ctx = M.ctx(), spb = 60 / bpm.value / +sub.value, per = +beats.value * +sub.value;
      while (nextT < ctx.currentTime + 0.12) {
        const pos = step % per, isBeat = pos % +sub.value === 0, beatIdx = Math.floor(pos / +sub.value);
        const level = isBeat ? (beatIdx === 0 && accent.input.checked ? 0 : 1) : 2;
        clickAt(ctx, ctx.destination, nextT, level, sound.value, safeVol(vol.value) * 1.2);
        if (isBeat) queue.push({ t: nextT, beat: beatIdx });
        nextT += spb; step++;
      }
    };
    const anim = () => {
      const ctx = M.ctx();
      while (queue.length && queue[0].t <= ctx.currentTime) {
        const q = queue.shift(); [...dots.children].forEach((d, i) => { d.style.background = i === q.beat ? (q.beat === 0 && accent.input.checked ? cssVar('--coral') : cssVar('--gold')) : cssVar('--field'); d.style.transform = i === q.beat ? 'scale(1.25)' : ''; });
      }
      if (running) raf = requestAnimationFrame(anim);
    };
    const start = () => {
      const ctx = M.ctx(); running = true; step = 0; nextT = ctx.currentTime + 0.08; queue = [];
      worker = new Worker(URL.createObjectURL(new Blob(['let t=null;onmessage=e=>{clearInterval(t);if(e.data==="go")t=setInterval(()=>postMessage(0),25)}'], { type: 'text/javascript' })));
      worker.onmessage = scheduler; worker.postMessage('go'); scheduler(); raf = requestAnimationFrame(anim);
      go.textContent = '⏹ Stop'; go.classList.replace('primary', 'danger');
    };
    const stop = () => { running = false; if (worker) { worker.terminate(); worker = null; } cancelAnimationFrame(raf); go.textContent = '▶ Start'; go.classList.replace('danger', 'primary'); drawDots(); };
    const go = h.btn('▶ Start', () => (running ? stop() : start()), 'primary');
    const tap = h.btn('👆 Tap tempo', () => { const n = performance.now(); taps = taps.filter(t => n - t < 2500); taps.push(n); if (taps.length >= 2) { const iv = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); bpm.value = Math.max(30, Math.min(260, Math.round(60000 / iv))); showBpm(); } });
    bpm.range.addEventListener('input', showBpm); beats.onchange = () => { drawDots(); step = 0; };
    const nudge = d => { bpm.value = Math.max(30, Math.min(260, bpm.value + d)); showBpm(); };
    const onKey = e => { if (e.code === 'Space' && !/INPUT|SELECT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)) { e.preventDefault(); running ? stop() : start(); } };
    document.addEventListener('keydown', onKey);
    const bars = h.num({ value: 8, min: 1, max: 200, style: 'max-width:100px' });
    const save = saveAudio(h, '⬇️ Save click track (WAV)', async () => {
      const per = +beats.value * +sub.value, spb = 60 / bpm.value / +sub.value, n = Math.max(1, +bars.value || 8) * per;
      const c = await offline(n * spb + 0.2, 1, (ctx, out) => { for (let i = 0; i < n; i++) { const pos = i % per, isBeat = pos % +sub.value === 0, bi = Math.floor(pos / +sub.value); clickAt(ctx, out, 0.05 + i * spb, isBeat ? (bi === 0 && accent.input.checked ? 0 : 1) : 2, sound.value, safeVol(vol.value) * 1.2); } });
      return { clip: c, name: `click-${bpm.value}bpm-${beats.value}-${bars.value}bars` };
    });
    drawDots(); showBpm();
    root.append(h.card(big, name, dots, h.el('div', { style: 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap' }, h.btn('−5', () => nudge(-5), 'small'), h.btn('−1', () => nudge(-1), 'small'), go, tap, h.btn('+1', () => nudge(1), 'small'), h.btn('+5', () => nudge(5), 'small')),
      h.el('div', { style: 'height:12px' }), bpm, h.row(h.field('Time signature', beats), h.field('Subdivide', sub), h.field('Sound', sound), accent), vol,
      h.el('p', { class: 'mm-muted', style: 'margin:6px 0 0' }, 'Press Space to start or stop. Clicks are scheduled on the audio clock, so they stay steady.')),
    h.card(h.el('h3', { class: 'mm-h3' }, '💾 Click track'), h.row(h.field('Bars', bars), save)));
    return () => { stop(); document.removeEventListener('keydown', onKey); };
  };

  /* ================= recorders ================= */
  function timerEl(h) {
    const el = h.el('div', { class: 'mm-big mm-mono', style: 'font-size:36px' }, '0:00');
    let acc = 0, since = 0, iv = null, dot = '';
    const paint = () => { const s = (acc + (since ? Date.now() - since : 0)) / 1000; el.textContent = dot + fmtTime(s, false); };
    el.start = () => { acc = 0; since = Date.now(); dot = '🔴 '; clearInterval(iv); iv = setInterval(paint, 250); paint(); };
    el.pause = () => { if (since) { acc += Date.now() - since; since = 0; } dot = '⏸ '; paint(); };
    el.resume = () => { since = Date.now(); dot = '🔴 '; paint(); };
    el.stop = () => { el.pause(); clearInterval(iv); dot = ''; paint(); return acc; };
    el.ms = () => acc + (since ? Date.now() - since : 0);
    return el;
  }
  const stopStream = s => s && s.getTracks().forEach(t => t.stop());
  function mediaErr(e) {
    const n = e && e.name;
    if (n === 'NotAllowedError') return 'Permission was blocked. Allow camera/microphone/screen access in the address bar and try again.';
    if (n === 'NotFoundError') return 'No matching device was found. Is a camera or microphone connected?';
    if (n === 'NotReadableError') return 'The device is busy. Close other apps or tabs that are using it.';
    return (e && e.message) || String(e);
  }
  /** Runs a MediaRecorder with pause/resume. Returns controller. */
  function makeRecorder(stream, mime, bits) {
    const chunks = []; const rec = new MediaRecorder(stream, Object.assign(mime ? { mimeType: mime } : {}, bits || {}));
    rec.ondataavailable = e => e.data && e.data.size && chunks.push(e.data);
    const done = new Promise(res => { rec.onstop = () => res(new Blob(chunks, { type: (rec.mimeType || mime || 'video/webm').split(';')[0] })); });
    rec.start(1000);
    return { rec, done };
  }
  function clipList(h, kind) {
    const box = h.el('div', { style: 'display:flex;flex-direction:column;gap:12px' }); const urls = [];
    box.add = (blob, base, extraBtns = []) => {
      const url = URL.createObjectURL(blob); urls.push(url);
      const ext = M.extFor(blob.type); const name = `${base}-${new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')}.${ext}`;
      const media = h.el(kind, { src: url, controls: true, style: kind === 'video' ? 'width:100%;max-height:420px;border-radius:10px;background:#000' : 'width:100%' });
      const card = h.card(h.el('div', { style: 'display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center' }, h.el('b', null, name), h.el('span', { class: 'mm-muted' }, h.fmtBytes(blob.size))),
        h.el('div', { style: 'height:8px' }), media, h.el('div', { style: 'height:8px' }),
        h.row(h.btn('⬇️ Download', () => h.download(blob, name), 'primary'), ...extraBtns.map(([l, f]) => h.btn(l, e => h.busy(e.currentTarget, () => f(blob, name)))), h.btn('🗑️ Delete', () => card.remove(), 'small')));
      box.prepend(card);
    };
    box.dispose = () => urls.forEach(u => URL.revokeObjectURL(u));
    return box;
  }
  async function fillDevices(h, sel, kind, keep) {
    try {
      const all = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === kind);
      const v = keep || sel.value; sel.innerHTML = ''; sel.append(h.el('option', { value: '' }, 'Default'));
      all.forEach((d, i) => sel.append(h.el('option', { value: d.deviceId }, d.label || `${kind === 'videoinput' ? 'Camera' : 'Microphone'} ${i + 1}`)));
      if ([...sel.options].some(o => o.value === v)) sel.value = v;
    } catch { /* ignore */ }
  }
  const needMedia = (h, root, what) => { if (!navigator.mediaDevices || !navigator.mediaDevices[what] || !window.MediaRecorder) { root.append(h.note('😕 This browser can’t record here. Use a current Chrome, Edge, Firefox or Safari, and open the site over https or localhost.', 'err')); return true; } return false; };

  /* ---------- screen recorder ---------- */
  I['screen-recorder'] = (root, h) => {
    if (needMedia(h, root, 'getDisplayMedia')) return;
    const sys = h.check('Record tab / system sound', true), mic = h.check('Add my microphone', false);
    const fps = h.select([['30', '30 fps'], ['60', '60 fps (smooth, bigger)'], ['15', '15 fps (small files)']], '30');
    const q = h.select([['8000000', 'High quality'], ['4000000', 'Medium'], ['1500000', 'Small file']], '4000000');
    const mimes = M.mimes('video'); const fmt = h.select(mimes, mimes[0] && mimes[0][0]);
    const preview = h.el('video', { muted: true, autoplay: true, playsInline: true, style: 'width:100%;max-height:420px;background:#000;border-radius:10px;display:none' });
    const timer = timerEl(h); const list = clipList(h, 'video');
    let streams = [], ctl = null, actx = null;
    const startBtn = h.btn('🔴 Start recording', () => h.busy(startBtn, start), 'primary');
    const pauseBtn = h.btn('⏸ Pause', () => { if (!ctl) return; if (ctl.rec.state === 'recording') { ctl.rec.pause(); timer.pause(); pauseBtn.textContent = '▶ Resume'; } else { ctl.rec.resume(); timer.resume(); pauseBtn.textContent = '⏸ Pause'; } });
    const stopBtn = h.btn('⏹ Stop', () => stop(), 'danger');
    const live = h.row(pauseBtn, stopBtn); live.hidden = true;
    async function start() {
      const disp = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: +fps.value }, audio: sys.input.checked }).catch(e => { throw new Error(mediaErr(e)); });
      streams = [disp]; const tracks = [...disp.getVideoTracks()]; const audios = disp.getAudioTracks();
      if (mic.input.checked) { const m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).catch(e => { h.toast('Microphone: ' + mediaErr(e), 'err'); return null; }); if (m) { streams.push(m); audios.push(...m.getAudioTracks()); } }
      if (audios.length === 1) tracks.push(audios[0]);
      else if (audios.length > 1) { actx = new AudioContext(); const dest = actx.createMediaStreamDestination(); audios.forEach(t => actx.createMediaStreamSource(new MediaStream([t])).connect(dest)); tracks.push(dest.stream.getAudioTracks()[0]); }
      if (sys.input.checked && !disp.getAudioTracks().length) h.toast('No system sound was shared. In the share dialog, tick “Share audio”.');
      const out = new MediaStream(tracks);
      preview.srcObject = disp; preview.style.display = 'block';
      ctl = makeRecorder(out, fmt.value, { videoBitsPerSecond: +q.value, audioBitsPerSecond: 128000 });
      disp.getVideoTracks()[0].addEventListener('ended', stop);
      timer.start(); startBtn.hidden = true; live.hidden = false; pauseBtn.textContent = '⏸ Pause';
    }
    async function stop() {
      if (!ctl) return; const c = ctl; ctl = null; const ms = timer.stop();
      if (c.rec.state !== 'inactive') c.rec.stop();
      const blob = await M.fixWebm(await c.done, ms);
      streams.forEach(stopStream); streams = []; if (actx) { actx.close(); actx = null; }
      preview.srcObject = null; preview.style.display = 'none'; startBtn.hidden = false; live.hidden = true;
      list.add(blob, 'screen-recording');
    }
    root.append(h.card(h.row(sys, mic), h.row(h.field('Frame rate', fps), h.field('Quality', q), h.field('Format', fmt)), h.el('div', { style: 'height:10px' }),
      h.el('div', { style: 'display:flex;gap:14px;align-items:center;flex-wrap:wrap' }, startBtn, live, timer), h.el('div', { style: 'height:10px' }), preview),
    list, h.note('🖥️ Your browser asks what to share: a whole screen, a window or one tab. Sharing a tab is the easiest way to include its sound. Recording stays on this computer.'));
    return () => { if (ctl && ctl.rec.state !== 'inactive') ctl.rec.stop(); streams.forEach(stopStream); if (actx) actx.close(); list.dispose(); };
  };

  /* ---------- webcam recorder ---------- */
  I['webcam-recorder'] = (root, h) => {
    if (needMedia(h, root, 'getUserMedia')) return;
    const cam = h.select([['', 'Default']]), micSel = h.select([['', 'Default']]);
    const res = h.select([['1280x720', '720p HD'], ['1920x1080', '1080p Full HD'], ['640x480', '480p'], ['3840x2160', '4K (if your camera can)']], '1280x720');
    const useMic = h.check('Record sound', true), mirror = h.check('Mirror preview', true);
    const mimes = M.mimes('video'); const fmt = h.select(mimes, mimes[0] && mimes[0][0]);
    const preview = h.el('video', { muted: true, autoplay: true, playsInline: true, style: 'width:100%;max-height:440px;background:#000;border-radius:10px' });
    const timer = timerEl(h); const list = clipList(h, 'video'); const status = h.el('div', { class: 'mm-muted' }, 'Camera is off.');
    let stream = null, ctl = null;
    const camBtn = h.btn('📷 Turn camera on', () => h.busy(camBtn, open), 'teal');
    const recBtn = h.btn('🔴 Record', () => (ctl ? stopRec() : startRec()), 'primary'); recBtn.disabled = true;
    const pauseBtn = h.btn('⏸ Pause', () => { if (!ctl) return; if (ctl.rec.state === 'recording') { ctl.rec.pause(); timer.pause(); pauseBtn.textContent = '▶ Resume'; } else { ctl.rec.resume(); timer.resume(); pauseBtn.textContent = '⏸ Pause'; } }); pauseBtn.hidden = true;
    const mirrorUpd = () => { preview.style.transform = mirror.input.checked ? 'scaleX(-1)' : ''; }; mirror.input.onchange = mirrorUpd; mirrorUpd();
    async function open() {
      if (ctl) return h.toast('Stop recording first', 'err');
      stopStream(stream); const [w, hh] = res.value.split('x').map(Number);
      stream = await navigator.mediaDevices.getUserMedia({ video: { deviceId: cam.value ? { exact: cam.value } : undefined, width: { ideal: w }, height: { ideal: hh } }, audio: useMic.input.checked ? { deviceId: micSel.value ? { exact: micSel.value } : undefined } : false }).catch(e => { throw new Error(mediaErr(e)); });
      preview.srcObject = stream; recBtn.disabled = false; camBtn.textContent = '🔄 Restart camera';
      const s = stream.getVideoTracks()[0].getSettings(); status.textContent = `Camera on: ${s.width}×${s.height}${s.frameRate ? ' @ ' + Math.round(s.frameRate) + ' fps' : ''}${useMic.input.checked ? ' · with sound' : ' · no sound'}`;
      await fillDevices(h, cam, 'videoinput', cam.value || s.deviceId); await fillDevices(h, micSel, 'audioinput');
    }
    function startRec() { if (!stream) return; ctl = makeRecorder(stream, fmt.value, { videoBitsPerSecond: 5000000 }); timer.start(); recBtn.textContent = '⏹ Stop'; recBtn.classList.replace('primary', 'danger'); pauseBtn.hidden = false; pauseBtn.textContent = '⏸ Pause'; }
    async function stopRec() { const c = ctl; ctl = null; const ms = timer.stop(); c.rec.stop(); list.add(await M.fixWebm(await c.done, ms), 'webcam'); recBtn.textContent = '🔴 Record'; recBtn.classList.replace('danger', 'primary'); pauseBtn.hidden = true; }
    [cam, micSel, res].forEach(s => s.onchange = () => stream && h.busy(null, open)); useMic.input.onchange = () => stream && h.busy(null, open);
    root.append(h.card(h.row(h.field('Camera', cam), h.field('Microphone', micSel), h.field('Resolution', res), h.field('Format', fmt)), h.row(useMic, mirror), h.el('div', { style: 'height:10px' }),
      h.el('div', { style: 'display:flex;gap:12px;align-items:center;flex-wrap:wrap' }, camBtn, recBtn, pauseBtn, timer), status, h.el('div', { style: 'height:10px' }), preview), list,
      h.note('🎥 Videos are recorded in your browser and never uploaded. The mirror setting only flips the preview; recordings come out the normal way round.'));
    return () => { if (ctl && ctl.rec.state !== 'inactive') ctl.rec.stop(); stopStream(stream); list.dispose(); };
  };

  /* ---------- voice recorder ---------- */
  I['voice-recorder'] = (root, h) => {
    if (needMedia(h, root, 'getUserMedia')) return;
    const micSel = h.select([['', 'Default']]);
    const ns = h.check('Noise suppression', true), ec = h.check('Echo cancellation', true), agc = h.check('Auto volume', true);
    const mimes = M.mimes('audio'); const fmt = h.select([...mimes, ['wav', 'WAV (uncompressed)'], ['mp3_192', 'MP3 · 192 kbps'], ['mp3_128', 'MP3 · 128 kbps'], ['mp3_64', 'MP3 · 64 kbps mono (voice, small)']], mimes[0] ? mimes[0][0] : 'wav');
    const meter = h.el('canvas', { style: 'width:100%;height:90px;border:2.5px solid var(--line);border-radius:11px;background:var(--field);display:block' });
    const level = h.el('div', { style: 'height:100%;width:0;background:linear-gradient(90deg,var(--teal),var(--gold),var(--coral))' });
    const timer = timerEl(h); const list = clipList(h, 'audio');
    let stream = null, ctl = null, actx = null, an = null, raf = 0, hist = [];
    const recBtn = h.btn('🎙️ Start recording', async () => { if (recBtn.dataset.busy) return; recBtn.dataset.busy = 1; try { await (ctl ? stop() : start()); } catch (e) { console.error(e); h.toast(e.message || String(e), 'err'); } finally { delete recBtn.dataset.busy; } }, 'primary');
    const pauseBtn = h.btn('⏸ Pause', () => { if (!ctl) return; if (ctl.rec.state === 'recording') { ctl.rec.pause(); timer.pause(); pauseBtn.textContent = '▶ Resume'; } else { ctl.rec.resume(); timer.resume(); pauseBtn.textContent = '⏸ Pause'; } }); pauseBtn.hidden = true;
    const draw = () => {
      if (!an) return; const buf = new Float32Array(an.fftSize); an.getFloatTimeDomainData(buf); let p = 0, s = 0; for (const v of buf) { p = Math.max(p, Math.abs(v)); s += v * v; }
      const rms = Math.sqrt(s / buf.length); level.style.width = Math.min(100, Math.max(0, (20 * Math.log10(rms + 1e-9) + 60) / 60 * 100)) + '%';
      if (ctl && ctl.rec.state === 'recording') hist.push(p);
      const dpr = devicePixelRatio || 1, W = meter.clientWidth, H = 90; meter.width = W * dpr; meter.height = H * dpr; const g = meter.getContext('2d'); g.scale(dpr, dpr);
      g.fillStyle = cssVar('--purple-l'); const show = hist.slice(-Math.floor(W / 3));
      show.forEach((v, i) => { const hh = Math.max(2, v * (H - 6)); g.fillRect(i * 3, (H - hh) / 2, 2, hh); });
      if (!show.length) { g.fillStyle = cssVar('--muted'); g.font = '600 13px Nunito'; g.fillText('Live waveform appears here while recording', 10, H / 2 + 4); }
      raf = requestAnimationFrame(draw);
    };
    async function start() {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: micSel.value ? { exact: micSel.value } : undefined, noiseSuppression: ns.input.checked, echoCancellation: ec.input.checked, autoGainControl: agc.input.checked } }).catch(e => { throw new Error(mediaErr(e)); });
      actx = new AudioContext(); an = actx.createAnalyser(); an.fftSize = 2048; actx.createMediaStreamSource(stream).connect(an);
      hist = []; cancelAnimationFrame(raf); raf = requestAnimationFrame(draw);
      const pcm = fmt.value === 'wav' || fmt.value.startsWith('mp3');
      const mime = pcm ? (mimes[0] ? mimes[0][0] : '') : fmt.value;
      ctl = makeRecorder(stream, mime, { audioBitsPerSecond: 128000 }); ctl.wav = fmt.value === 'wav'; ctl.mp3 = fmt.value.startsWith('mp3') ? +fmt.value.slice(4) : 0;
      timer.start(); recBtn.textContent = '⏹ Stop'; recBtn.classList.replace('primary', 'danger'); pauseBtn.hidden = false; pauseBtn.textContent = '⏸ Pause';
      fillDevices(h, micSel, 'audioinput');
    }
    async function stop() {
      const c = ctl; ctl = null; const ms = timer.stop(); c.rec.stop(); let blob = await M.fixWebm(await c.done, ms);
      stopStream(stream); stream = null; cancelAnimationFrame(raf); an = null; if (actx) { actx.close(); actx = null; } level.style.width = '0';
      if (c.wav || c.mp3) { const clip = await M.decode(new File([blob], 'rec.' + M.extFor(blob.type), { type: blob.type })); blob = c.mp3 ? await M.encodeMp3(clip, c.mp3) : encodeWav(clip, 16); }
      const toWav = async (b, name) => { const clip = await M.decode(new File([b], name, { type: b.type })); h.download(encodeWav(clip, 16), h.baseName(name) + '.wav'); };
      const toMp3 = async (b, name) => { const clip = await M.decode(new File([b], name, { type: b.type })); h.download(await M.encodeMp3(clip, 192), h.baseName(name) + '.mp3'); };
      list.add(blob, 'voice-recording', c.wav ? [['Save as MP3', toMp3]] : c.mp3 ? [['Save as WAV', toWav]] : [['Save as WAV', toWav], ['Save as MP3', toMp3]]);
      recBtn.textContent = '🎙️ Start recording'; recBtn.classList.replace('danger', 'primary'); pauseBtn.hidden = true;
    }
    root.append(h.card(h.row(h.field('Microphone', micSel), h.field('Save as', fmt)), h.row(ns, ec, agc), h.el('div', { style: 'height:10px' }),
      h.el('div', { style: 'display:flex;gap:12px;align-items:center;flex-wrap:wrap' }, recBtn, pauseBtn, timer), h.el('div', { style: 'height:10px' }),
      h.el('div', { style: 'height:12px;border:2px solid var(--line);border-radius:999px;overflow:hidden;margin-bottom:8px' }, level), meter), list,
      h.note('🎙️ Turn off noise suppression for music. Your recordings stay on this device until you download them.'));
    raf = requestAnimationFrame(draw);
    fillDevices(h, micSel, 'audioinput');
    return () => { if (ctl && ctl.rec.state !== 'inactive') ctl.rec.stop(); stopStream(stream); cancelAnimationFrame(raf); if (actx) actx.close(); list.dispose(); };
  };

  /* ---------- webcam photo ---------- */
  I['webcam-photo'] = (root, h) => {
    if (needMedia(h, root, 'getUserMedia')) return;
    const cam = h.select([['', 'Default']]);
    const res = h.select([['1920x1080', '1080p'], ['1280x720', '720p'], ['3840x2160', 'Highest available'], ['640x480', '480p']], '1920x1080');
    const delay = h.select([['0', 'No timer'], ['3', '3 seconds'], ['5', '5 seconds'], ['10', '10 seconds']], '3');
    const mirror = h.check('Mirror (like a selfie)', true);
    const filter = h.select([['none', 'No filter'], ['grayscale(1)', 'Black & white'], ['sepia(.9)', 'Sepia'], ['saturate(1.8) contrast(1.1)', 'Vivid'], ['contrast(1.3) brightness(.95)', 'Punchy'], ['hue-rotate(180deg)', 'Alien']], 'none');
    const type = h.select([['image/jpeg', 'JPEG'], ['image/png', 'PNG'], ['image/webp', 'WebP']], 'image/jpeg');
    const video = h.el('video', { muted: true, autoplay: true, playsInline: true, style: 'width:100%;display:block;border-radius:10px;background:#000' });
    const overlay = h.el('div', { style: 'position:absolute;inset:0;display:grid;place-items:center;font:700 120px var(--display);color:#fff;text-shadow:0 4px 0 #000;pointer-events:none' });
    const flash = h.el('div', { style: 'position:absolute;inset:0;background:#fff;opacity:0;transition:opacity .35s;pointer-events:none;border-radius:10px' });
    const stage = h.el('div', { style: 'position:relative;max-width:760px;margin:0 auto' }, video, overlay, flash);
    const gallery = h.el('div', { class: 'mm-thumbs' }); const shots = []; let stream = null, busy = false, timers = [];
    const upd = () => { video.style.transform = mirror.input.checked ? 'scaleX(-1)' : ''; video.style.filter = filter.value === 'none' ? '' : filter.value; };
    mirror.input.onchange = upd; filter.onchange = upd; upd();
    const open = async () => {
      stopStream(stream); const [w, hh] = res.value.split('x').map(Number);
      stream = await navigator.mediaDevices.getUserMedia({ video: { deviceId: cam.value ? { exact: cam.value } : undefined, width: { ideal: w }, height: { ideal: hh } } }).catch(e => { throw new Error(mediaErr(e)); });
      video.srcObject = stream; snap.disabled = false; onBtn.textContent = '🔄 Restart camera';
      await fillDevices(h, cam, 'videoinput', cam.value || stream.getVideoTracks()[0].getSettings().deviceId);
    };
    const capture = async () => {
      const w = video.videoWidth, hh = video.videoHeight; if (!w) return;
      const { c, ctx } = h.canvas(w, hh); if (mirror.input.checked) { ctx.translate(w, 0); ctx.scale(-1, 1); } if (filter.value !== 'none') ctx.filter = filter.value; ctx.drawImage(video, 0, 0, w, hh);
      flash.style.opacity = '0.9'; setTimeout(() => (flash.style.opacity = '0'), 120);
      const blob = await h.toBlob(c, type.value, 0.92); const ext = type.value.split('/')[1].replace('jpeg', 'jpg');
      const name = `photo-${shots.length + 1}-${new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')}.${ext}`; shots.push({ name, data: blob });
      const url = URL.createObjectURL(blob);
      gallery.prepend(h.el('div', { class: 'mm-thumb' }, h.el('img', { src: url, alt: name }), h.el('div', null, `${w}×${hh} · ${h.fmtBytes(blob.size)}`), h.btn('Download', () => h.download(blob, name), 'small')));
      zipBtn.hidden = shots.length < 2;
    };
    const snap = h.btn('📸 Take photo', async () => {
      if (busy || !stream) return; busy = true; const n = +delay.value;
      for (let i = n; i > 0; i--) { overlay.textContent = i; await new Promise(r => timers.push(setTimeout(r, 1000))); }
      overlay.textContent = ''; await capture(); busy = false;
    }, 'primary'); snap.disabled = true;
    const onBtn = h.btn('📷 Turn camera on', () => h.busy(onBtn, open), 'teal');
    const zipBtn = h.btn('⬇️ Download all (ZIP)', () => h.saveAll(shots, 'webcam-photos.zip')); zipBtn.hidden = true;
    cam.onchange = res.onchange = () => stream && h.busy(null, open);
    root.append(h.card(h.row(h.field('Camera', cam), h.field('Resolution', res), h.field('Timer', delay), h.field('Filter', filter), h.field('Format', type)), mirror, h.el('div', { style: 'height:10px' }), h.row(onBtn, snap), h.el('div', { style: 'height:12px' }), stage),
      h.card(h.el('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap' }, h.el('h3', { class: 'mm-h3', style: 'margin:0' }, '🖼️ Your photos'), zipBtn), h.el('div', { style: 'height:10px' }), gallery),
      h.note('📸 Photos are made on this device. Nothing is uploaded.'));
    return () => { stopStream(stream); timers.forEach(clearTimeout); };
  };
})();
