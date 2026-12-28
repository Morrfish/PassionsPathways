/* Score Studio UI: load audio, run Basic Pitch, arrange into parts, render with abcjs. */
(function () {
  'use strict';
  const M = window.Music;
  const $ = (s) => document.querySelector(s);
  const FPS = 22050 / 256; // Basic Pitch frames per second

  const S = {
    file: null, buffer: null, url: null,
    frames: null, onsets: null, contours: null, secLen: 0, secFrom: 0,
    raw: [], detected: null, model: null, view: 'score', edits: {},
  };

  // ---------- setup selects ----------
  for (const [k, v] of Object.entries(M.ARRANGEMENTS)) $('#arr').add(new Option(v, k));
  for (let s = 12; s >= -12; s--) $('#transpose').add(new Option(s === 0 ? 'As heard' : (s > 0 ? 'Up ' : 'Down ') + Math.abs(s) + ' half step' + (Math.abs(s) > 1 ? 's' : ''), s));
  $('#transpose').value = '0';
  function fillKeys(detected) {
    const sel = $('#key');
    const cur = sel.value;
    sel.innerHTML = '';
    sel.add(new Option('Auto' + (detected ? ' (' + niceKey(detected.fifths, detected.minor) + ')' : ''), 'auto'));
    for (const minor of [false, true]) for (let f = -6; f <= 6; f++) sel.add(new Option(niceKey(f, minor), f + ',' + (minor ? 1 : 0)));
    sel.value = cur && [...sel.options].some((o) => o.value === cur) ? cur : 'auto';
  }
  const niceKey = (f, minor) => M.keyName(f, minor).replace('m', '').replace('#', '\u266F').replace(/b$/, '\u266D') + (minor ? ' minor' : ' major');
  fillKeys(null);

  // ---------- file loading ----------
  const drop = $('#drop');
  drop.addEventListener('click', () => $('#file').click());
  drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#file').click(); } });
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]); });
  $('#file').addEventListener('change', (e) => { if (e.target.files[0]) loadFile(e.target.files[0]); });

  let actx = null;
  const ctx = () => (actx || (actx = new (window.AudioContext || window.webkitAudioContext)()));

  async function loadFile(file) {
    status('Opening ' + file.name + '\u2026');
    try {
      const data = await file.arrayBuffer();
      const buf = await ctx().decodeAudioData(data.slice(0));
      S.file = file; S.buffer = buf;
      if (S.url) URL.revokeObjectURL(S.url);
      S.url = URL.createObjectURL(file);
      $('#player').src = S.url;
      $('#fileName').textContent = file.name;
      $('#fileDur').textContent = fmtTime(buf.duration);
      $('#from').value = 0;
      $('#to').value = buf.duration.toFixed(1);
      $('#to').max = buf.duration.toFixed(1);
      $('#loaded').classList.remove('hidden');
      const base = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      if (base && !/^recording/i.test(base)) $('#title').value = base;
      status(buf.duration > 240 ? 'This is a long file. Listening to all of it may take a few minutes.' : '');
    } catch (err) {
      status('Could not open that file as audio. Try an MP3 or WAV.', true);
    }
  }
  const fmtTime = (s) => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  function status(msg, bad) { const el = $('#status'); el.textContent = msg; el.classList.toggle('warn', !!bad); }

  // ---------- microphone ----------
  let rec = null;
  $('#recBtn').addEventListener('click', async () => {
    if (rec && rec.state === 'recording') { rec.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const chunks = [];
      rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
        loadFile(new File([blob], 'Recording.' + (blob.type.includes('ogg') ? 'ogg' : blob.type.includes('mp4') ? 'm4a' : 'webm'), { type: blob.type }));
        $('#recBtn').innerHTML = '&#127908; Record from the microphone';
        $('#recNote').textContent = 'Sing, hum, or play an instrument into your mic.';
      };
      rec.start();
      $('#recBtn').innerHTML = '&#9632; Stop recording';
      $('#recNote').textContent = 'Recording\u2026 press stop when you are done.';
    } catch (e) {
      $('#recNote').textContent = 'The microphone is blocked or missing. Allow mic access in your browser and try again.';
    }
  });

  // ---------- transcription ----------
  let bpLoaded = null;
  function loadBasicPitch() {
    if (window.BP) return Promise.resolve();
    if (bpLoaded) return bpLoaded;
    bpLoaded = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'vendor/basic-pitch.bundle.js';
      s.onload = res; s.onerror = () => rej(new Error('Could not load the listening engine.'));
      document.head.appendChild(s);
    });
    return bpLoaded;
  }
  let basicPitch = null;

  $('#goBtn').addEventListener('click', transcribe);
  async function transcribe() {
    if (!S.buffer) return;
    const from = Math.max(0, +$('#from').value || 0);
    const to = Math.min(S.buffer.duration, +$('#to').value || S.buffer.duration);
    if (to - from < 1) { status('Pick a section at least 1 second long.', true); return; }
    $('#goBtn').disabled = true;
    const prog = $('#prog');
    prog.classList.remove('hidden');
    setProg(0);
    try {
      status('Loading the listening engine\u2026');
      await loadBasicPitch();
      if (!basicPitch) basicPitch = new window.BP.BasicPitch('model/model.json');
      status('Getting the audio ready\u2026');
      const len = Math.ceil((to - from) * 22050);
      const off = new OfflineAudioContext(1, len, 22050);
      const src = off.createBufferSource();
      src.buffer = S.buffer;
      src.connect(off.destination);
      src.start(0, from, to - from);
      const mono = await off.startRendering();
      status('Listening for notes\u2026');
      const frames = [], onsets = [], contours = [];
      const t0 = performance.now();
      await basicPitch.evaluateModel(mono, (f, o, c) => { frames.push(...f); onsets.push(...o); contours.push(...c); }, (p) => {
        setProg(p);
        if (p > 0.05) {
          const left = ((performance.now() - t0) / p) * (1 - p) / 1000;
          status('Listening for notes\u2026 about ' + (left < 60 ? Math.ceil(left) + ' s' : Math.ceil(left / 60) + ' min') + ' left');
        }
      });
      S.frames = frames; S.onsets = onsets; S.contours = contours;
      S.secFrom = from; S.secLen = to - from;
      setProg(1);
      extractNotes();
      if (!S.raw.length) { status('No notes were heard in that section. Try a louder or clearer recording.', true); return; }
      autoDetect();
      status('Done! ' + S.raw.length + ' notes heard.');
      $('#step2').classList.remove('hidden');
      $('#step3').classList.remove('hidden');
      S.view = 'score';
      rebuild();
      $('#step2').scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      status('Something went wrong while listening: ' + err.message, true);
    } finally {
      $('#goBtn').disabled = false;
      setTimeout(() => prog.classList.add('hidden'), 800);
    }
  }
  function setProg(p) { $('#prog > div').style.width = Math.round(p * 100) + '%'; }

  function extractNotes() {
    const sens = +$('#sens').value;
    const onsetT = 0.75 - sens * 0.05;
    const frameT = 0.45 - sens * 0.03;
    const minFrames = Math.max(3, Math.round((+$('#minLen').value / 1000) * FPS));
    const BP = window.BP;
    const evs = BP.noteFramesToTime(BP.outputToNotesPoly(S.frames, S.onsets, onsetT, frameT, minFrames, true, null, null, true, 11));
    S.raw = evs.map((n) => ({ start: n.startTimeSeconds, dur: n.durationSeconds, pitch: n.pitchMidi, amp: n.amplitude }))
      .filter((n) => n.pitch >= 28 && n.pitch <= 103)
      .sort((a, b) => a.start - b.start);
  }

  function autoDetect() {
    const t = M.estimateTempo(S.raw, S.secLen);
    const ts = $('#ts').value.split('/').map(Number);
    const beats = ts[0] * 4 / ts[1];
    const key = M.detectKey(S.raw);
    S.detected = { bpm: t.bpm, phase: t.phase, lowEnv: t.lowEnv, fps: t.fps, fifths: M.keyFifths(key), minor: key.minor };
    $('#bpm').value = t.bpm;
    $('#down').value = M.findDownbeat(S.raw, t.bpm, t.phase, beats, t.lowEnv, t.fps).toFixed(2);
    fillKeys(S.detected);
  }

  // ---------- settings ----------
  const debounced = (fn, ms) => { let h; return (...a) => { clearTimeout(h); h = setTimeout(() => fn(...a), ms); }; };
  const rebuildSoon = debounced(rebuild, 250);
  ['#title', '#composer', '#bpm', '#down'].forEach((s) => $(s).addEventListener('input', rebuildSoon));
  ['#arr', '#key', '#transpose', '#grid', '#mpl', '#chords', '#clean'].forEach((s) => $(s).addEventListener('change', rebuild));
  $('#ts').addEventListener('change', () => {
    if (S.detected) {
      const ts = $('#ts').value.split('/').map(Number);
      const d = S.detected;
      // bpm always counts quarter notes, so a bar of 6/8 is 3 quarter beats
      $('#down').value = M.findDownbeat(S.raw, +$('#bpm').value, d.phase, ts[0] * 4 / ts[1], d.lowEnv, d.fps).toFixed(2);
    }
    rebuild();
  });
  const reExtract = debounced(() => { if (S.frames) { extractNotes(); rebuild(); } }, 300);
  $('#sens').addEventListener('input', () => { showSliders(); reExtract(); });
  $('#minLen').addEventListener('input', () => { showSliders(); reExtract(); });
  function showSliders() {
    const s = +$('#sens').value;
    $('#sensV').textContent = s <= 3 ? 'only clear notes' : s <= 6 ? 'normal' : 'everything';
    $('#minLenV').textContent = $('#minLen').value + ' ms';
  }
  showSliders();
  $('#half').addEventListener('click', () => { $('#bpm').value = Math.round(+$('#bpm').value / 2); rebuild(); });
  $('#dbl').addEventListener('click', () => { $('#bpm').value = Math.round(+$('#bpm').value * 2); rebuild(); });
  const nudge = (dir) => { $('#down').value = (+$('#down').value + dir * 60 / +$('#bpm').value).toFixed(2); rebuild(); };
  $('#nudgeL').addEventListener('click', () => nudge(-1));
  $('#nudgeR').addEventListener('click', () => nudge(1));
  let taps = [];
  $('#tapBtn').addEventListener('click', () => {
    const now = performance.now();
    if (taps.length && now - taps[taps.length - 1] > 2500) taps = [];
    taps.push(now);
    if (taps.length >= 4) {
      const iv = [];
      for (let i = 1; i < taps.length; i++) iv.push(taps[i] - taps[i - 1]);
      iv.sort((a, b) => a - b);
      const bpm = Math.round(60000 / iv[Math.floor(iv.length / 2)]);
      $('#bpm').value = bpm;
      $('#tapNote').textContent = 'Tempo set to ' + bpm + '. Keep tapping to refine it.';
      rebuildSoon();
    } else $('#tapNote').textContent = 'Keep tapping\u2026 (' + taps.length + ')';
  });

  // ---------- build the model ----------
  function currentKey() {
    const v = $('#key').value;
    let base = S.detected ? { fifths: S.detected.fifths, minor: S.detected.minor } : { fifths: 0, minor: false };
    if (v !== 'auto') { const [f, m] = v.split(','); base = { fifths: +f, minor: m === '1' }; }
    const tr = +$('#transpose').value;
    return { fifths: M.transposeFifths(base.fifths, tr), minor: base.minor };
  }

  function rebuild() {
    if (!S.raw.length) return;
    const bpm = Math.max(30, Math.min(260, +$('#bpm').value || 100));
    const downbeat = +$('#down').value || 0;
    const ts = $('#ts').value.split('/').map(Number);
    const transpose = +$('#transpose').value;
    const q = M.quantize(S.raw, { bpm, downbeat, grid: +$('#grid').value, transpose, cleanOvertones: $('#clean').checked });
    const arr = $('#arr').value;
    const parts = M.arrange(q, arr);
    const ed = S.edits[arr] || {};
    for (const p of parts) if (ed[p.id]) { if (ed[p.id].name) p.name = ed[p.id].name; if (ed[p.id].inst) p.inst = ed[p.id].inst; }
    const key = currentKey();
    const model = {
      title: $('#title').value.trim() || 'Untitled Song',
      composer: $('#composer').value.trim(),
      bpm, downbeat, timeSig: ts, key, parts,
      chords: $('#chords').checked && arr !== 'melody',
      measuresPerLine: +$('#mpl').value,
    };
    const { measureTicks, nMeasures } = M.buildScore(model);
    model.chordList = M.detectChords(q, measureTicks, measureTicks * nMeasures, key.fifths, key.minor);
    S.model = model;
    S.allNotes = q;
    drawStats(nMeasures);
    drawParts();
    drawTabs();
    render();
  }

  function drawStats(nMeasures) {
    const m = S.model;
    const k = niceKey(m.key.fifths, m.key.minor);
    $('#stats').innerHTML = '';
    const add = (b, t) => { const el = document.createElement('span'); el.className = 'stat'; el.innerHTML = '<b></b> <span></span>'; el.querySelector('b').textContent = b; el.querySelector('span').textContent = t; $('#stats').appendChild(el); };
    add(S.raw.length, 'notes heard');
    add(nMeasures, 'measures');
    add(k, '');
    add(m.bpm, 'beats per minute');
  }

  function unitsOf(parts) {
    const units = [];
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (p.group === 'piano') {
        const idx = [i];
        while (i + 1 < parts.length && parts[i + 1].group === 'piano') idx.push(++i);
        units.push({ label: 'Piano', idx });
      } else units.push({ label: M.partLabel(p), idx: [i] });
    }
    return units;
  }

  function drawParts() {
    const box = $('#parts');
    box.innerHTML = '';
    const arr = $('#arr').value;
    const m = S.model;
    m.parts.forEach((p) => {
      const row = document.createElement('div');
      row.className = 'partrow';
      const name = document.createElement('input');
      name.type = 'text'; name.value = p.name; name.setAttribute('aria-label', 'Part name');
      if (p.group === 'piano') { name.value = 'Piano ' + (p.id === 'LH' ? 'left hand' : 'right hand'); name.disabled = true; }
      name.addEventListener('input', () => { edit(arr, p.id).name = name.value; rebuildSoon(); });
      const sel = document.createElement('select');
      sel.setAttribute('aria-label', 'Instrument');
      for (const [k, v] of Object.entries(M.INSTRUMENTS)) sel.add(new Option(v.name, k));
      sel.value = p.inst;
      if (p.group === 'piano') sel.disabled = true;
      sel.addEventListener('change', () => {
        const e = edit(arr, p.id);
        e.inst = sel.value;
        if (!e.name) e.name = M.INSTRUMENTS[sel.value].name.replace(/ in .*$/, '').replace(/ \(.*\)$/, '');
        rebuild();
      });
      const range = document.createElement('span');
      const r = M.rangeOf(p.notes, p.inst, m.key.fifths, m.key.minor);
      range.className = 'range' + (r && r.outside ? ' bad' : '');
      range.textContent = r ? p.notes.length + ' notes, ' + r.text + (r.outside ? ' (outside the usual range)' : '') : 'no notes';
      const mute = document.createElement('label');
      mute.className = 'note';
      mute.innerHTML = '<input type="checkbox"> mute';
      const cb = mute.querySelector('input');
      cb.checked = !!(S.mute && S.mute[p.id]);
      cb.addEventListener('change', () => { (S.mute = S.mute || {})[p.id] = cb.checked; });
      row.append(name, sel, range, mute);
      box.appendChild(row);
    });
  }
  function edit(arr, id) { S.edits[arr] = S.edits[arr] || {}; return (S.edits[arr][id] = S.edits[arr][id] || {}); }

  function drawTabs() {
    const tabs = $('#tabs');
    tabs.innerHTML = '';
    const units = unitsOf(S.model.parts);
    const views = [{ v: 'score', label: units.length > 1 ? 'Full score' : 'Score' }].concat(units.length > 1 ? units.map((u, i) => ({ v: 'u' + i, label: u.label })) : []);
    if (!views.some((x) => x.v === S.view)) S.view = 'score';
    for (const x of views) {
      const b = document.createElement('button');
      b.className = 'btn small'; b.textContent = x.label; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(x.v === S.view));
      b.addEventListener('click', () => { S.view = x.v; drawTabs(); render(); });
      tabs.appendChild(b);
    }
    $('#printPart').classList.toggle('hidden', S.view === 'score');
  }

  function abcForUnit(model, unit) {
    if (unit.idx.length === 1) return M.toAbc(model, unit.idx[0]);
    const sub = Object.assign({}, model, { parts: unit.idx.map((i) => model.parts[i]) });
    return M.toAbc(sub).replace(/^(T:.*)$/m, '$1\nT:' + unit.label);
  }
  function currentAbc() {
    const m = S.model;
    if (S.view === 'score') return M.toAbc(m);
    const u = unitsOf(m.parts)[+S.view.slice(1)];
    return abcForUnit(m, u);
  }
  function render() {
    const abc = currentAbc();
    S.abc = abc;
    const paper = $('#paper');
    const w = Math.max(600, Math.min(1100, paper.clientWidth - 30));
    window.ABCJS.renderAbc(paper, abc, { responsive: 'resize', staffwidth: w, add_classes: true, paddingleft: 10, paddingright: 10, format: { titlefont: 'Georgia 22', subtitlefont: 'Georgia 15', composerfont: 'Georgia 13', voicefont: 'Georgia 12' } });
  }

  // ---------- playback ----------
  let playing = null;
  function stopAll() {
    if (playing) { clearInterval(playing.timer); playing.nodes.forEach((n) => { try { n.stop(); } catch (e) { /* already stopped */ } }); playing = null; }
    $('#player').pause();
  }
  $('#stopBtn').addEventListener('click', stopAll);
  $('#playBtn').addEventListener('click', () => { stopAll(); playSynth(0); });
  $('#playOrig').addEventListener('click', () => { stopAll(); playOriginal(); });
  $('#playBoth').addEventListener('click', () => { stopAll(); playOriginal(); playSynth(0.0, 0.45); });

  function playOriginal() {
    const p = $('#player');
    p.currentTime = S.secFrom;
    p.play();
    const stopAt = S.secFrom + S.secLen;
    const chk = () => { if (p.currentTime >= stopAt) p.pause(); else if (!p.paused) requestAnimationFrame(chk); };
    requestAnimationFrame(chk);
  }
  function playSynth(delay, vol) {
    const m = S.model;
    if (!m) return;
    const c = ctx();
    c.resume();
    const spt = 60 / m.bpm / M.TPQ;
    const start = c.currentTime + 0.12 + (delay || 0);
    const master = c.createGain();
    master.gain.value = vol || 0.6;
    master.connect(c.destination);
    const events = [];
    m.parts.forEach((p) => {
      if (S.mute && S.mute[p.id]) return;
      const inst = M.INSTRUMENTS[p.inst];
      for (const n of p.notes) events.push({ t: m.downbeat + n.s * spt, d: (n.e - n.s) * spt, p: n.p, v: n.v, wave: inst.wave, piano: inst.prog < 8 || inst.prog === 25 || inst.prog === 33 });
    });
    events.sort((a, b) => a.t - b.t);
    let i = 0;
    const nodes = [];
    const tick = () => {
      const horizon = c.currentTime - start + 0.6;
      while (i < events.length && events[i].t <= horizon) {
        const e = events[i++];
        const when = start + Math.max(0, e.t);
        if (when < c.currentTime - 0.05) continue;
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = e.wave;
        o.frequency.value = 440 * Math.pow(2, (e.p - 69) / 12);
        const peak = (0.05 + e.v * 0.12) * (e.wave === 'sawtooth' || e.wave === 'square' ? 0.45 : 1);
        g.gain.setValueAtTime(0, when);
        g.gain.linearRampToValueAtTime(peak, when + 0.012);
        if (e.piano) g.gain.exponentialRampToValueAtTime(peak * 0.25, when + Math.max(0.05, e.d));
        else g.gain.setValueAtTime(peak * 0.8, when + Math.max(0.02, e.d - 0.04));
        g.gain.linearRampToValueAtTime(0, when + e.d + 0.06);
        o.connect(g).connect(master);
        o.start(when);
        o.stop(when + e.d + 0.1);
        nodes.push(o);
        o.onended = () => { const k = nodes.indexOf(o); if (k >= 0) nodes.splice(k, 1); };
      }
      if (i >= events.length && !nodes.length) stopAll();
    };
    playing = { timer: setInterval(tick, 100), nodes };
    tick();
  }

  // ---------- downloads ----------
  const fileBase = () => (S.model.title || 'score').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_') || 'score';
  function download(name, data, type) {
    const blob = new Blob([data], { type });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  $('#dlXml').addEventListener('click', () => download(fileBase() + '.musicxml', M.toMusicXML(S.model), 'application/vnd.recordare.musicxml+xml'));
  $('#dlMidi').addEventListener('click', () => download(fileBase() + '.mid', M.toMidi(S.model), 'audio/midi'));
  $('#dlAbc').addEventListener('click', () => {
    const units = unitsOf(S.model.parts);
    let txt = M.toAbc(S.model);
    if (units.length > 1) units.forEach((u, i) => { txt += '\n\n' + abcForUnit(S.model, u).replace(/^X:1/, 'X:' + (i + 2)); });
    download(fileBase() + '.abc', txt, 'text/plain');
  });

  // ---------- printing ----------
  function printAbcs(abcs) {
    const area = $('#printArea');
    area.innerHTML = '';
    for (const abc of abcs) {
      const page = document.createElement('div');
      page.className = 'page';
      area.appendChild(page);
      window.ABCJS.renderAbc(page, abc, { staffwidth: 700, scale: 1, paddingleft: 0, paddingright: 0, format: { titlefont: 'Georgia 22', subtitlefont: 'Georgia 15', composerfont: 'Georgia 13' } });
    }
    setTimeout(() => window.print(), 100);
  }
  $('#printScore').addEventListener('click', () => printAbcs([M.toAbc(S.model)]));
  $('#printPart').addEventListener('click', () => printAbcs([currentAbc()]));
  $('#printParts').addEventListener('click', () => printAbcs(unitsOf(S.model.parts).map((u) => abcForUnit(S.model, u))));

  window.addEventListener('resize', debounced(() => { if (S.model) render(); }, 300));

  // test hook
  window.__scoreStudio = { S, loadFile, rebuild };
})();
