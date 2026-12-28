/* Score Studio music engine: pure functions, no DOM.
   Notes from the transcriber: {start, dur, pitch, amp} in seconds.
   After quantizing: {s, e, p, v} in ticks, where 1 tick = one 16th note. */
(function (root) {
  'use strict';

  const TPQ = 4; // ticks per quarter note

  // ---------- small helpers ----------
  const median = (arr) => {
    if (!arr.length) return 0;
    const a = arr.slice().sort((x, y) => x - y);
    return a[Math.floor(a.length / 2)];
  };
  const mod = (n, m) => ((n % m) + m) % m;

  // ---------- tempo & downbeat ----------
  function estimateTempo(notes, duration) {
    const fps = 100;
    const n = Math.ceil(duration * fps) + 8;
    const env = new Float32Array(n);
    const low = new Float32Array(n);
    for (const nt of notes) {
      const i = Math.round(nt.start * fps);
      if (i < 0 || i >= n) continue;
      env[i] += 0.3 + nt.amp;
      if (nt.pitch < 55) low[i] += 0.3 + nt.amp;
    }
    const smooth = (src) => {
      const out = new Float32Array(src.length);
      const k = [0.1, 0.25, 0.3, 0.25, 0.1];
      for (let i = 0; i < src.length; i++) {
        let s = 0;
        for (let j = -2; j <= 2; j++) { const x = src[i + j]; if (x) s += x * k[j + 2]; }
        out[i] = s;
      }
      return out;
    };
    const e = smooth(env), lo = smooth(low);
    let mean = 0; for (let i = 0; i < n; i++) mean += e[i]; mean /= n;
    const z = e.map((x) => x - mean);
    const ac = (lag) => {
      const l0 = Math.floor(lag), f = lag - l0;
      let s0 = 0, s1 = 0;
      for (let i = 0; i + l0 + 1 < n; i++) { s0 += z[i] * z[i + l0]; s1 += z[i] * z[i + l0 + 1]; }
      return s0 * (1 - f) + s1 * f;
    };
    let best = 120, bestScore = -Infinity;
    for (let bpm = 60; bpm <= 190; bpm += 0.5) {
      const lag = (60 / bpm) * fps;
      const prior = Math.exp(-0.5 * Math.pow(Math.log2(bpm / 112) / 0.7, 2));
      const score = (ac(lag) + 0.5 * ac(lag * 2) + 0.25 * ac(lag / 2)) * prior;
      if (score > bestScore) { bestScore = score; best = bpm; }
    }
    if (!notes.length) best = 100;
    const period = (60 / best) * fps;
    // beat phase
    let bestPhase = 0, bestPhaseScore = -Infinity;
    for (let ph = 0; ph < period; ph += 1) {
      let s = 0;
      for (let t = ph; t < n; t += period) s += e[Math.round(t)] || 0;
      if (s > bestPhaseScore) { bestPhaseScore = s; bestPhase = ph; }
    }
    return { bpm: Math.round(best), phase: bestPhase / fps, lowEnv: lo, fps };
  }

  // choose which beat is beat 1, and place the first barline just before the first note
  function findDownbeat(notes, bpm, phase, beatsPerBar, lowEnv, fps) {
    const spb = 60 / bpm;
    let bestM = 0, bestS = -Infinity;
    for (let m = 0; m < beatsPerBar; m++) {
      let s = 0;
      for (let t = phase + m * spb; t * fps < lowEnv.length; t += spb * beatsPerBar) s += lowEnv[Math.round(t * fps)] || 0;
      if (s > bestS) { bestS = s; bestM = m; }
    }
    const first = notes.length ? Math.min(...notes.map((x) => x.start)) : 0;
    let down = phase + bestM * spb;
    const bar = spb * beatsPerBar;
    while (down > first + spb * 0.25) down -= bar;
    while (down + bar <= first - spb * 0.25) down += bar;
    return Math.round(down * 1000) / 1000;
  }

  // ---------- key ----------
  const KS_MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
  const KS_MIN = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
  function detectKey(notes) {
    const h = new Array(12).fill(0);
    for (const n of notes) h[mod(n.pitch, 12)] += n.dur * (0.5 + n.amp);
    const corr = (prof, t) => {
      const mx = h.reduce((a, b) => a + b, 0) / 12, mp = prof.reduce((a, b) => a + b, 0) / 12;
      let num = 0, dx = 0, dy = 0;
      for (let i = 0; i < 12; i++) {
        const x = h[mod(i + t, 12)] - mx, y = prof[i] - mp;
        num += x * y; dx += x * x; dy += y * y;
      }
      return num / Math.sqrt(dx * dy || 1);
    };
    let best = { tonic: 0, minor: false, r: -2 };
    for (let t = 0; t < 12; t++) {
      const a = corr(KS_MAJ, t), b = corr(KS_MIN, t);
      if (a > best.r) best = { tonic: t, minor: false, r: a };
      if (b > best.r) best = { tonic: t, minor: true, r: b };
    }
    return { tonic: best.tonic, minor: best.minor };
  }

  // ---------- spelling ----------
  const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const NAT = [0, 2, 4, 5, 7, 9, 11];
  const SHARP_ORDER = [3, 0, 4, 1, 5, 2, 6]; // F C G D A E B
  const FLAT_ORDER = [6, 2, 5, 1, 4, 0, 3]; // B E A D G C F
  const MAJOR_FIFTHS = { 0: 0, 7: 1, 2: 2, 9: 3, 4: 4, 11: 5, 6: 6, 1: -5, 8: -4, 3: -3, 10: -2, 5: -1 };

  function keyFifths(key) {
    const majTonic = key.minor ? mod(key.tonic + 3, 12) : key.tonic;
    return MAJOR_FIFTHS[majTonic];
  }
  function keyAlters(fifths) {
    const alt = new Array(7).fill(0);
    if (fifths > 0) for (let i = 0; i < fifths; i++) alt[SHARP_ORDER[i]] = 1;
    if (fifths < 0) for (let i = 0; i < -fifths; i++) alt[FLAT_ORDER[i]] = -1;
    return alt;
  }
  function keyTonicLetter(fifths, minor) {
    // tonic letter index by walking fifths from C (major) or A (minor)
    let li = minor ? 5 : 0;
    const steps = mod(fifths, 7);
    for (let i = 0; i < steps; i++) li = mod(li + 4, 7);
    return li;
  }
  function keyName(fifths, minor) {
    const alt = keyAlters(fifths);
    const li = keyTonicLetter(fifths, minor);
    const acc = alt[li] === 1 ? '#' : alt[li] === -1 ? 'b' : '';
    return LETTERS[li] + acc + (minor ? 'm' : '');
  }
  // returns {li, alter} for a pitch class in a key
  function spellPc(pc, fifths, minor) {
    const alt = keyAlters(fifths);
    for (let li = 0; li < 7; li++) if (mod(NAT[li] + alt[li], 12) === pc) return { li, alter: alt[li] };
    if (minor) {
      // raised 6th and 7th spelled as sharps of the scale degree
      const tl = keyTonicLetter(fifths, true);
      for (const deg of [6, 5]) {
        const li = mod(tl + deg, 7);
        if (mod(NAT[li] + alt[li] + 1, 12) === pc) return { li, alter: alt[li] + 1 };
      }
    }
    if (fifths === 0) {
      const map = { 1: [0, 1], 3: [2, -1], 6: [3, 1], 8: [4, 1], 10: [6, -1] };
      const m = map[pc];
      return { li: m[0], alter: m[1] };
    }
    if (fifths > 0) {
      for (let li = 0; li < 7; li++) if (mod(NAT[li] + alt[li] + 1, 12) === pc && alt[li] + 1 <= 1) return { li, alter: alt[li] + 1 };
    } else {
      for (let li = 0; li < 7; li++) if (mod(NAT[li] + alt[li] - 1, 12) === pc && alt[li] - 1 >= -1) return { li, alter: alt[li] - 1 };
    }
    for (let li = 0; li < 7; li++) for (const a of [0, 1, -1]) if (mod(NAT[li] + a, 12) === pc) return { li, alter: a };
    return { li: 0, alter: 0 };
  }
  function spellPitch(p, fifths, minor) {
    const sp = spellPc(mod(p, 12), fifths, minor);
    const octave = Math.floor((p - sp.alter) / 12) - 1;
    return { li: sp.li, alter: sp.alter, octave };
  }
  function pitchName(p, fifths, minor) {
    const s = spellPitch(p, fifths ?? 0, minor ?? false);
    return LETTERS[s.li] + (s.alter === 1 ? '#' : s.alter === -1 ? 'b' : s.alter === 2 ? '##' : s.alter === -2 ? 'bb' : '') + s.octave;
  }
  function transposeFifths(fifths, semis) {
    let f = fifths + MAJOR_FIFTHS[mod(semis, 12)];
    while (f > 6) f -= 12;
    while (f < -6) f += 12;
    return f;
  }

  // ---------- instruments ----------
  const INSTRUMENTS = {
    voice: { name: 'Voice', clef: 'treble', t: 0, prog: 53, lo: 55, hi: 81, wave: 'sine' },
    voicelow: { name: 'Voice (low)', clef: 'bass', t: 0, prog: 53, lo: 40, hi: 67, wave: 'sine' },
    soprano: { name: 'Soprano', clef: 'treble', t: 0, prog: 52, lo: 60, hi: 81, wave: 'sine' },
    alto: { name: 'Alto', clef: 'treble', t: 0, prog: 52, lo: 53, hi: 74, wave: 'sine' },
    tenor: { name: 'Tenor', clef: 'treble-8', t: 12, prog: 52, lo: 48, hi: 69, wave: 'sine' },
    bass: { name: 'Bass', clef: 'bass', t: 0, prog: 52, lo: 40, hi: 64, wave: 'sine' },
    pianorh: { name: 'Piano (right hand)', clef: 'treble', t: 0, prog: 0, lo: 21, hi: 108, wave: 'triangle' },
    pianolh: { name: 'Piano (left hand)', clef: 'bass', t: 0, prog: 0, lo: 21, hi: 108, wave: 'triangle' },
    keys: { name: 'Keyboard / Synth', clef: 'treble', t: 0, prog: 4, lo: 21, hi: 108, wave: 'triangle' },
    strings: { name: 'Strings', clef: 'treble', t: 0, prog: 48, lo: 36, hi: 96, wave: 'sawtooth' },
    flute: { name: 'Flute', clef: 'treble', t: 0, prog: 73, lo: 60, hi: 96, wave: 'sine' },
    violin: { name: 'Violin', clef: 'treble', t: 0, prog: 40, lo: 55, hi: 100, wave: 'sawtooth' },
    viola: { name: 'Viola', clef: 'alto', t: 0, prog: 41, lo: 48, hi: 88, wave: 'sawtooth' },
    cello: { name: 'Cello', clef: 'bass', t: 0, prog: 42, lo: 36, hi: 76, wave: 'sawtooth' },
    clarinet: { name: 'Clarinet in B\u266D', clef: 'treble', t: 2, prog: 71, lo: 50, hi: 91, wave: 'square', xml: { d: -1, c: -2, o: 0 } },
    trumpet: { name: 'Trumpet in B\u266D', clef: 'treble', t: 2, prog: 56, lo: 54, hi: 82, wave: 'square', xml: { d: -1, c: -2, o: 0 } },
    altosax: { name: 'Alto Sax in E\u266D', clef: 'treble', t: 9, prog: 65, lo: 49, hi: 80, wave: 'square', xml: { d: -5, c: -9, o: 0 } },
    tenorsax: { name: 'Tenor Sax in B\u266D', clef: 'treble', t: 14, prog: 66, lo: 44, hi: 75, wave: 'square', xml: { d: -1, c: -2, o: -1 } },
    horn: { name: 'Horn in F', clef: 'treble', t: 7, prog: 60, lo: 41, hi: 77, wave: 'square', xml: { d: -4, c: -7, o: 0 } },
    trombone: { name: 'Trombone', clef: 'bass', t: 0, prog: 57, lo: 40, hi: 72, wave: 'square' },
    guitar: { name: 'Guitar', clef: 'treble-8', t: 12, prog: 25, lo: 40, hi: 88, wave: 'triangle', xml: { d: 0, c: 0, o: -1 } },
    bassguitar: { name: 'Bass Guitar', clef: 'bass', t: 12, prog: 33, lo: 28, hi: 67, wave: 'triangle', xml: { d: 0, c: 0, o: -1 } },
  };

  // ---------- quantize ----------
  function quantize(notes, opts) {
    const spb = 60 / opts.bpm;
    const g = opts.grid || 1;
    const toTick = (t) => Math.round(((t - opts.downbeat) / spb) * TPQ / g) * g;
    let q = [];
    for (const n of notes) {
      const s = toTick(n.start);
      let e = toTick(n.start + n.dur);
      if (e <= s) e = s + g;
      if (s < 0) continue;
      q.push({ s, e, p: n.pitch + (opts.transpose || 0), v: n.amp });
    }
    q.sort((a, b) => a.s - b.s || a.p - b.p);
    // merge duplicate attacks, fix overlapping repeats of the same pitch
    const byPitch = new Map();
    const out = [];
    for (const n of q) {
      const prev = byPitch.get(n.p);
      if (prev && prev.s === n.s) { prev.e = Math.max(prev.e, n.e); prev.v = Math.max(prev.v, n.v); continue; }
      if (prev && prev.e > n.s) prev.e = n.s;
      byPitch.set(n.p, n);
      out.push(n);
    }
    let res = out.filter((n) => n.e > n.s);
    if (opts.cleanOvertones !== false) res = removeOvertones(res);
    return res;
  }

  // drop quiet "ghost" notes that are really overtones (octave, octave+5th, 2 octaves...) of a louder note
  const OVERTONES = new Set([12, 19, 24, 28, 31]);
  function removeOvertones(notes) {
    const drop = new Set();
    for (const n of notes) {
      for (const m of notes) {
        if (m === n || drop.has(m)) continue;
        const iv = n.p - m.p;
        if (!OVERTONES.has(iv)) continue;
        if (Math.abs(m.s - n.s) > 1) continue;
        if (m.e < n.s + (n.e - n.s) * 0.5) continue;
        if (n.v < m.v * (iv === 12 ? 0.85 : 0.95)) { drop.add(n); break; }
      }
    }
    return notes.filter((n) => !drop.has(n));
  }

  // ---------- voice extraction ----------
  function groupByStart(notes) {
    const m = new Map();
    for (const n of notes) { if (!m.has(n.s)) m.set(n.s, []); m.get(n.s).push(n); }
    return [...m.entries()].sort((a, b) => a[0] - b[0]);
  }
  function makeMono(line) {
    line.sort((a, b) => a.s - b.s);
    for (let i = 0; i < line.length - 1; i++) if (line[i].e > line[i + 1].s) line[i].e = line[i + 1].s;
    return line.filter((n) => n.e > n.s);
  }
  function melodyLine(notes, lo = 55, hi = 96) {
    const line = [];
    let cur = null; // melody note still sounding
    for (const [s, grp] of groupByStart(notes)) {
      const cands = grp.filter((n) => n.p >= lo && n.p <= hi);
      if (!cands.length) continue;
      const loud = Math.max(...cands.map((n) => n.v));
      const top = cands.filter((n) => n.v >= loud * 0.45).reduce((a, b) => (b.p > a.p ? b : a));
      // a quiet lower note starting under a held melody note is accompaniment
      if (cur && cur.e > s && top.p < cur.p - 2 && top.v < cur.v * 0.9) continue;
      const n = { s: top.s, e: top.e, p: top.p, v: top.v, src: top };
      line.push(n);
      cur = n;
    }
    return makeMono(line);
  }
  function bassLine(notes, hi = 59) {
    const line = [];
    for (const [, grp] of groupByStart(notes)) {
      const cands = grp.filter((n) => n.p <= hi);
      if (!cands.length) continue;
      const b = cands.reduce((a, c) => (c.p < a.p ? c : a));
      const cur = line[line.length - 1];
      // a higher note starting while the bass is still held is an inner voice, not a new bass note
      if (cur && cur.e > b.s + 1 && b.p > cur.p) continue;
      // a blip, or an octave "echo" of the bass note that is still ringing, is not a new bass note
      if (cur && cur.e > b.s + 1 && (b.e - b.s <= 1 || (mod(b.p - cur.p, 12) === 0 && b.e <= cur.e))) continue;
      line.push({ s: b.s, e: b.e, p: b.p, v: b.v, src: b });
    }
    return makeMono(line);
  }
  function shiftIntoRange(line, center, lo, hi) {
    if (!line.length) return line;
    const med = median(line.map((n) => n.p));
    const k = Math.round((center - med) / 12) * 12;
    return line.map((n) => {
      let p = n.p + k;
      while (p > hi) p -= 12;
      while (p < lo) p += 12;
      return { ...n, p };
    });
  }
  // keep at most max notes sounding at any attack time (outer voices + loudest)
  function thin(notes, max) {
    const keep = new Set();
    for (const [, grp] of groupByStart(notes)) {
      if (grp.length <= max) { grp.forEach((n) => keep.add(n)); continue; }
      const sorted = grp.slice().sort((a, b) => a.p - b.p);
      const pick = new Set([sorted[0], sorted[sorted.length - 1]]);
      const rest = sorted.slice(1, -1).sort((a, b) => b.v - a.v);
      for (const n of rest) { if (pick.size >= max) break; pick.add(n); }
      pick.forEach((n) => keep.add(n));
    }
    return notes.filter((n) => keep.has(n)).map((n) => ({ ...n }));
  }

  function soundingAt(notes, t) { return notes.filter((n) => n.s <= t && n.e > t); }

  function innerVoices(all, S, B) {
    const starts = new Set();
    all.forEach((n) => starts.add(n.s));
    S.forEach((n) => starts.add(n.s));
    B.forEach((n) => starts.add(n.s));
    const end = Math.max(0, ...all.map((n) => n.e));
    const bounds = [...starts].filter((x) => x < end).sort((a, b) => a - b);
    bounds.push(end);
    const sStarts = new Set(S.map((n) => n.s));
    const A = [], T = [];
    let pa = 64, pt = 57;
    for (let i = 0; i < bounds.length - 1; i++) {
      const a = bounds[i], b = bounds[i + 1];
      const act = all.filter((n) => n.s < b && n.e > a);
      if (!act.length) continue;
      const w = new Array(12).fill(0);
      for (const n of act) w[mod(n.p, 12)] += (Math.min(n.e, b) - Math.max(n.s, a)) * (0.5 + n.v);
      const sp = soundingAt(S, a)[0], bp = soundingAt(B, a)[0];
      if (sp) w[mod(sp.p, 12)] += 0.5;
      if (bp) w[mod(bp.p, 12)] += 0.5;
      const pcs = w.map((x, i2) => [i2, x]).filter((x) => x[1] > 0).sort((x, y) => y[1] - x[1]).slice(0, 4);
      const pcSet = new Map(pcs);
      const covered = new Set();
      if (sp) covered.add(mod(sp.p, 12));
      if (bp) covered.add(mod(bp.p, 12));
      const sTop = sp ? sp.p : 79, bBot = bp ? bp.p : 40;
      let best = null;
      for (let A1 = 55; A1 <= 74; A1++) {
        if (!pcSet.has(mod(A1, 12)) || A1 > sTop) continue;
        for (let T1 = 48; T1 <= 67; T1++) {
          if (!pcSet.has(mod(T1, 12)) || T1 >= A1 || T1 < bBot) continue;
          let cost = Math.abs(A1 - pa) + Math.abs(T1 - pt);
          const ca = mod(A1, 12), ct = mod(T1, 12);
          const uncovered = pcs.filter((x) => !covered.has(x[0])).length;
          if (uncovered > 0 && covered.has(ca)) cost += 3;
          if (uncovered > 1 && (covered.has(ct) || ct === ca)) cost += 3;
          cost -= (pcSet.get(ca) + pcSet.get(ct)) * 0.05;
          if (A1 - T1 > 12) cost += 2;
          if (!best || cost < best.cost) best = { cost, A1, T1 };
        }
      }
      if (!best) continue;
      const push = (arr, p) => {
        const last = arr[arr.length - 1];
        if (last && last.e === a && last.p === p && !sStarts.has(a)) last.e = b;
        else arr.push({ s: a, e: b, p, v: 0.6 });
      };
      push(A, best.A1); push(T, best.T1);
      pa = best.A1; pt = best.T1;
    }
    return { A, T };
  }

  // ---------- chord symbols ----------
  const CHORD_TYPES = [
    { suf: '', iv: [0, 4, 7], kind: 'major' },
    { suf: 'm', iv: [0, 3, 7], kind: 'minor' },
    { suf: '7', iv: [0, 4, 7, 10], kind: 'dominant' },
    { suf: 'maj7', iv: [0, 4, 7, 11], kind: 'major-seventh' },
    { suf: 'm7', iv: [0, 3, 7, 10], kind: 'minor-seventh' },
    { suf: 'dim', iv: [0, 3, 6], kind: 'diminished' },
    { suf: 'sus4', iv: [0, 5, 7], kind: 'suspended-fourth' },
  ];
  function chordWeights(notes, a, b) {
    const w = new Array(12).fill(0);
    let lowest = null;
    for (const n of notes) {
      const ov = Math.min(n.e, b) - Math.max(n.s, a);
      if (ov <= 0) continue;
      const reg = n.p < 55 ? 1.6 : n.p < 67 ? 1.1 : 0.6; // low notes define the harmony more than the tune
      w[mod(n.p, 12)] += ov * (0.4 + n.v) * reg;
      if (!lowest || n.p < lowest.p) lowest = n;
    }
    return { w, lowest, total: w.reduce((x, y) => x + y, 0) };
  }
  function scoreChord(cw, r, ct) {
    const { w, lowest, total } = cw;
    let inn = 0;
    for (const iv of ct.iv) inn += w[mod(r + iv, 12)];
    const fancy = ct.suf === '' || ct.suf === 'm' ? 0 : ct.suf === '7' || ct.suf === 'm7' ? 0.06 : 0.1;
    return inn - (total - inn) * 0.6 - fancy * total + (lowest && mod(lowest.p, 12) === r ? total * 0.15 : 0) + (w[r] > 0 ? 0 : -total) + (w[mod(r + ct.iv[1], 12)] > 0 ? 0 : -0.3 * total);
  }
  function bestChord(cw) {
    let best = null;
    for (let r = 0; r < 12; r++) for (const ct of CHORD_TYPES) {
      const sc = scoreChord(cw, r, ct);
      if (!best || sc > best.score) best = { score: sc, r, ct };
    }
    return best;
  }
  function detectChords(notes, measureTicks, totalTicks) {
    const canSplit = measureTicks % 2 === 0 && measureTicks >= 8;
    const half = measureTicks / 2;
    const out = [];
    for (let a = 0; a < totalTicks; a += measureTicks) {
      const whole = chordWeights(notes, a, a + measureTicks);
      if (whole.total < 1) continue;
      const wb = bestChord(whole);
      let segs = [{ t: a, c: wb }];
      if (canSplit) {
        const h1 = chordWeights(notes, a, a + half), h2 = chordWeights(notes, a + half, a + measureTicks);
        if (h1.total >= 1 && h2.total >= 1) {
          const b1 = bestChord(h1), b2 = bestChord(h2);
          const keep1 = scoreChord(h1, wb.r, wb.ct), keep2 = scoreChord(h2, wb.r, wb.ct);
          const gain = (b1.score - keep1) + (b2.score - keep2);
          if (gain > 0.35 * whole.total && (b1.r !== b2.r || b1.ct !== b2.ct)) segs = [{ t: a, c: b1 }, { t: a + half, c: b2 }];
        }
      }
      for (const sg of segs) out.push({ t: sg.t, root: sg.c.r, type: sg.c.ct });
    }
    const res = [];
    let prev = '';
    for (const c of out) {
      const key = c.root + c.type.suf;
      if (key !== prev) res.push(c);
      prev = key;
    }
    return res;
  }
  function chordName(c, fifths, minor, semis = 0) {
    const f = transposeFifths(fifths, semis);
    const sp = spellPc(mod(c.root + semis, 12), f, minor);
    return LETTERS[sp.li] + (sp.alter === 1 ? '#' : sp.alter === -1 ? 'b' : '') + c.type.suf;
  }

  // ---------- arrangements ----------
  const ARRANGEMENTS = {
    vocalpiano: 'Vocal + Piano (rehearsal score)',
    satb: 'Choir (Soprano, Alto, Tenor, Bass)',
    band: 'Pit band (Lead, Keys, Strings, Bass)',
    leadsheet: 'Lead sheet (melody + chord symbols)',
    piano: 'Piano solo',
    melody: 'Melody only',
  };
  function part(id, name, inst, notes, extra) {
    return Object.assign({ id, name, inst, notes }, extra || {});
  }
  function arrange(qnotes, kind) {
    const all = qnotes;
    const mel = melodyLine(all, 55, 96);
    const melSet = new Set(mel.map((n) => n.src));
    const leadInst = (line) => (median(line.map((n) => n.p)) < 58 ? 'voicelow' : 'voice');
    switch (kind) {
      case 'satb': {
        const S = shiftIntoRange(mel, 70, 60, 81);
        const B = shiftIntoRange(bassLine(all, 62), 50, 40, 64);
        const { A, T } = innerVoices(all, S, B);
        return [
          part('S', 'Soprano', 'soprano', S, { group: 'choir' }),
          part('A', 'Alto', 'alto', A, { group: 'choir' }),
          part('T', 'Tenor', 'tenor', T, { group: 'choir' }),
          part('B', 'Bass', 'bass', B, { group: 'choir' }),
        ];
      }
      case 'band': {
        const bass = bassLine(all, 55);
        const bassSet = new Set(bass.map((n) => n.src));
        const rest = all.filter((n) => !melSet.has(n) && !bassSet.has(n));
        const keys = thin(rest.filter((n) => n.p >= 48 && n.p < 72), 4);
        const strings = thin(rest.filter((n) => n.p >= 72), 2);
        const lowFill = thin(rest.filter((n) => n.p < 48), 2);
        return [
          part('Lead', 'Lead Vocal', leadInst(mel), mel.map(strip)),
          part('Keys', 'Keys', 'keys', keys.concat(lowFill.map((n) => ({ ...n, p: n.p + 12 })))),
          part('Str', 'Strings', 'strings', strings),
          part('Bs', 'Bass', 'bassguitar', bass.map(strip)),
        ];
      }
      case 'leadsheet':
      case 'melody':
        return [part('Mel', 'Melody', leadInst(mel), mel.map(strip))];
      case 'piano':
        return [
          part('RH', 'Piano', 'pianorh', thin(all.filter((n) => n.p >= 60), 4), { group: 'piano' }),
          part('LH', 'Piano', 'pianolh', thin(all.filter((n) => n.p < 60), 4), { group: 'piano' }),
        ];
      case 'vocalpiano':
      default: {
        const acc = all.filter((n) => !melSet.has(n));
        return [
          part('Voc', 'Voice', leadInst(mel), mel.map(strip)),
          part('RH', 'Piano', 'pianorh', thin(acc.filter((n) => n.p >= 60), 4), { group: 'piano' }),
          part('LH', 'Piano', 'pianolh', thin(acc.filter((n) => n.p < 60), 4), { group: 'piano' }),
        ];
      }
    }
  }
  function strip(n) { return { s: n.s, e: n.e, p: n.p, v: n.v }; }

  // ---------- slicing a part into notated events ----------
  const NICE = [16, 12, 8, 6, 4, 3, 2, 1];
  function splitDur(q, len, beat, isRest) {
    const out = [];
    while (len > 0) {
      let pick = 1;
      for (const d of NICE) {
        if (d > len) continue;
        const crosses = Math.floor(q / beat) !== Math.floor((q + d - 1) / beat);
        let ok;
        if (!crosses) ok = d === 3 ? q % 2 === 0 : (d === 1 || q % Math.min(d, beat) === 0 || d === 2 && q % 2 === 0);
        else if (q % beat === 0) ok = d === 16 ? q === 0 : d % beat === 0 || d === beat * 1.5 && !isRest;
        else ok = !isRest && (d === 4 || d === 6 || d === 8) && q % 2 === 0 && beat === 4;
        if (d === 3 && beat === 6 && q % 3 !== 0) ok = false;
        if (ok) { pick = d; break; }
      }
      out.push(pick);
      q += pick; len -= pick;
    }
    return out;
  }

  // returns measures: [{events:[{start,dur,pitches:[{p,tie}],chord}]}]
  function sliceToMeasures(notes, measureTicks, nMeasures, beat, chordTicks) {
    const total = measureTicks * nMeasures;
    const b = new Set([0, total]);
    for (let m = 0; m <= nMeasures; m++) b.add(m * measureTicks);
    for (const n of notes) { if (n.s < total) b.add(n.s); if (n.e < total) b.add(n.e); }
    const chordAt = new Map();
    for (const c of chordTicks || []) if (c.t < total) { b.add(c.t); chordAt.set(c.t, c.name); }
    const bounds = [...b].sort((x, y) => x - y);
    const sorted = notes.slice().sort((x, y) => x.s - y.s);
    const measures = Array.from({ length: nMeasures }, () => ({ events: [] }));
    let idx = 0;
    const active = [];
    for (let i = 0; i < bounds.length - 1; i++) {
      const a = bounds[i], c = bounds[i + 1];
      while (idx < sorted.length && sorted[idx].s <= a) active.push(sorted[idx++]);
      for (let k = active.length - 1; k >= 0; k--) if (active[k].e <= a) active.splice(k, 1);
      const snd = active.filter((n) => n.s <= a && n.e > a);
      const m = Math.floor(a / measureTicks);
      if (m >= nMeasures) break;
      const ev = measures[m].events;
      const last = ev[ev.length - 1];
      const chord = chordAt.get(a) || null;
      if (!snd.length && last && !last.pitches.length && !chord) { last.dur += c - a; continue; }
      const uniq = new Map();
      for (const n of snd) if (!uniq.has(n.p)) uniq.set(n.p, n);
      ev.push({ start: a - m * measureTicks, dur: c - a, chord, pitches: [...uniq.values()].sort((x, y) => x.p - y.p).map((n) => ({ p: n.p, tie: n.e > c })) });
    }
    // split into notatable pieces
    for (const meas of measures) {
      const pieces = [];
      for (const ev of meas.events) {
        const lens = splitDur(ev.start, ev.dur, beat, !ev.pitches.length);
        let q = ev.start;
        lens.forEach((d, j) => {
          const lastPiece = j === lens.length - 1;
          pieces.push({ start: q, dur: d, chord: j === 0 ? ev.chord : null, pitches: ev.pitches.map((x) => ({ p: x.p, tie: lastPiece ? x.tie : true })) });
          q += d;
        });
      }
      meas.events = pieces;
    }
    return measures;
  }

  // ---------- ABC output ----------
  function abcPitch(sp) {
    const L = LETTERS[sp.li];
    let s;
    if (sp.octave >= 5) s = L.toLowerCase() + "'".repeat(sp.octave - 5);
    else s = L + ','.repeat(Math.max(0, 4 - sp.octave));
    return s;
  }
  function abcAcc(alter) { return alter === 1 ? '^' : alter === -1 ? '_' : alter === 2 ? '^^' : alter === -2 ? '__' : '='; }
  function abcLen(d) { return d === 1 ? '' : String(d); }

  function measureToAbc(meas, measureTicks, beat, fifths, minor, writtenShift, opts) {
    if (!meas.events.length || (meas.events.every((e) => !e.pitches.length) && !meas.events.some((e) => e.chord))) return 'Z';
    const keyAlt = keyAlters(fifths);
    const state = new Map();
    let s = '';
    for (const ev of meas.events) {
      if (ev.chord && opts.chords) s += '"' + ev.chord + '"';
      if (!ev.pitches.length) {
        s += 'z' + abcLen(ev.dur);
      } else {
        const parts = ev.pitches.map((x) => {
          const sp = spellPitch(x.p + writtenShift, fifths, minor);
          const k = sp.li + ':' + sp.octave;
          const cur = state.has(k) ? state.get(k) : keyAlt[sp.li];
          let acc = '';
          if (cur !== sp.alter) { acc = abcAcc(sp.alter); state.set(k, sp.alter); }
          return acc + abcPitch(sp) + (x.tie ? '-' : '');
        });
        if (parts.length === 1) s += parts[0].replace(/-$/, '') + abcLen(ev.dur) + (parts[0].endsWith('-') ? '-' : '');
        else s += '[' + parts.join('') + ']' + abcLen(ev.dur);
      }
      const end = ev.start + ev.dur;
      if (end % beat === 0 || ev.dur >= beat) s += ' ';
    }
    return s.trim();
  }

  function compressRests(bars) {
    const out = [];
    for (const b of bars) {
      const last = out[out.length - 1];
      if (b === 'Z' && last && /^Z\d*$/.test(last)) out[out.length - 1] = 'Z' + ((parseInt(last.slice(1), 10) || 1) + 1);
      else out.push(b);
    }
    return out;
  }

  function clefOf(inst) { return INSTRUMENTS[inst].clef; }

  /* score: {title, composer, bpm, timeSig:[n,d], key:{fifths, minor}, parts, chords, measuresPerLine}
     mode: 'score' (concert pitch, all parts) or a part index (transposed, single part) */
  function buildScore(model) {
    const [num, den] = model.timeSig;
    const measureTicks = num * (16 / den);
    const beat = den === 8 && num % 3 === 0 ? 6 : 16 / den;
    const totalTicks = Math.max(measureTicks, ...model.parts.flatMap((p) => p.notes.map((n) => n.e)));
    const nMeasures = Math.ceil(totalTicks / measureTicks);
    return { measureTicks, beat, nMeasures };
  }

  function toAbc(model, which) {
    const { measureTicks, beat, nMeasures } = buildScore(model);
    const [num, den] = model.timeSig;
    const single = typeof which === 'number';
    const parts = single ? [model.parts[which]] : model.parts;
    const lines = [];
    lines.push('X:1');
    lines.push('T:' + (model.title || 'Untitled'));
    if (single) lines.push('T:' + partLabel(model.parts[which]));
    if (model.composer) lines.push('C:' + model.composer);
    lines.push('M:' + num + '/' + den);
    lines.push('L:1/16');
    lines.push('Q:1/4=' + model.bpm);
    if (!single && parts.length > 1) {
      let sc = '', i = 0;
      while (i < parts.length) {
        const g = parts[i].group;
        if (g) {
          const grp = [];
          while (i < parts.length && parts[i].group === g) grp.push(parts[i++].id);
          sc += (g === 'piano' ? '{' + grp.join(' ') + '}' : '[' + grp.join(' ') + ']') + ' ';
        } else sc += parts[i++].id + ' ';
      }
      lines.push('%%score ' + sc.trim());
    }
    const shift = single ? INSTRUMENTS[parts[0].inst].t : 0;
    const fifths = single ? transposeFifths(model.key.fifths, INSTRUMENTS[parts[0].inst].t) : model.key.fifths;
    const minor = model.key.minor;
    for (const p of parts) {
      const inst = INSTRUMENTS[p.inst];
      const clef = inst.clef;
      const nm = p.group === 'piano' ? (p === parts.find((x) => x.group === 'piano') ? p.name : '') : p.name;
      const clean = (t) => (t || '').replace(/"/g, '');
      const short = nm.length <= 5 ? nm : nm === 'Piano' ? 'Pno.' : nm.slice(0, 3) + '.';
      lines.push('V:' + p.id + ' clef=' + clef + (nm ? ' name="' + clean(nm) + '"' : '') + (single || !nm ? '' : ' sname="' + clean(short) + '"'));
    }
    lines.push('K:' + keyName(fifths, minor));
    const per = model.measuresPerLine || 4;
    const voiceBars = parts.map((p, pi) => {
      const topPart = pi === 0;
      const chordTicks = model.chords && topPart ? model.chordList.map((c) => ({ t: c.t, name: chordName(c, model.key.fifths, minor, single ? INSTRUMENTS[p.inst].t : 0) })) : [];
      const pShift = single ? INSTRUMENTS[p.inst].t : (INSTRUMENTS[p.inst].clef === 'treble-8' ? 12 : 0); // concert score: tenor-clef parts still read an octave up
      const meas = sliceToMeasures(p.notes, measureTicks, nMeasures, beat, chordTicks);
      return meas.map((m) => measureToAbc(m, measureTicks, beat, fifths, minor, pShift, { chords: model.chords }));
    });
    if (single) {
      const bars = compressRests(voiceBars[0]);
      lines.push('V:' + parts[0].id);
      for (let i = 0; i < bars.length; i += per) lines.push(bars.slice(i, i + per).join(' | ') + ' |' + (i + per >= bars.length ? ']' : ''));
    } else {
      for (let i = 0; i < nMeasures; i += per) {
        parts.forEach((p, pi) => {
          lines.push('[V:' + p.id + '] ' + voiceBars[pi].slice(i, i + per).join(' | ') + (i + per >= nMeasures ? ' |]' : ' |'));
        });
      }
    }
    return lines.join('\n');
  }

  function partLabel(p) {
    const inst = INSTRUMENTS[p.inst];
    if (p.group === 'piano') return 'Piano';
    if (inst.name.startsWith(p.name)) return inst.name;
    return p.name + (inst.t && inst.t % 12 ? ' (' + inst.name + ')' : '');
  }

  // ---------- MusicXML ----------
  const XML_TYPES = { 1: ['16th', 0], 2: ['eighth', 0], 3: ['eighth', 1], 4: ['quarter', 0], 6: ['quarter', 1], 8: ['half', 0], 12: ['half', 1], 16: ['whole', 0] };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const XML_CLEF = { treble: ['G', 2, 0], 'treble-8': ['G', 2, -1], bass: ['F', 4, 0], alto: ['C', 3, 0] };

  function toMusicXML(model) {
    const { measureTicks, beat, nMeasures } = buildScore(model);
    const [num, den] = model.timeSig;
    const minor = model.key.minor;
    let x = '<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 3.1 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">\n<score-partwise version="3.1">\n';
    x += '<work><work-title>' + esc(model.title || 'Untitled') + '</work-title></work>\n';
    x += '<identification>' + (model.composer ? '<creator type="composer">' + esc(model.composer) + '</creator>' : '') + '<encoding><software>Score Studio</software></encoding></identification>\n<part-list>\n';
    let openGroup = null, gnum = 0;
    model.parts.forEach((p, i) => {
      if (p.group && p.group !== openGroup) {
        if (openGroup) x += '<part-group type="stop" number="' + gnum + '"/>\n';
        gnum++;
        x += '<part-group type="start" number="' + gnum + '"><group-symbol>' + (p.group === 'piano' ? 'brace' : 'bracket') + '</group-symbol></part-group>\n';
        openGroup = p.group;
      } else if (!p.group && openGroup) { x += '<part-group type="stop" number="' + gnum + '"/>\n'; openGroup = null; }
      const inst = INSTRUMENTS[p.inst];
      const nm = p.group === 'piano' ? (p.id === 'LH' ? 'Piano LH' : 'Piano RH') : p.name;
      x += '<score-part id="P' + (i + 1) + '"><part-name>' + esc(nm) + '</part-name><score-instrument id="P' + (i + 1) + '-I1"><instrument-name>' + esc(inst.name) + '</instrument-name></score-instrument><midi-instrument id="P' + (i + 1) + '-I1"><midi-channel>' + ((i % 15) + (i % 15 >= 9 ? 2 : 1)) + '</midi-channel><midi-program>' + (inst.prog + 1) + '</midi-program></midi-instrument></score-part>\n';
    });
    if (openGroup) x += '<part-group type="stop" number="' + gnum + '"/>\n';
    x += '</part-list>\n';
    model.parts.forEach((p, i) => {
      const inst = INSTRUMENTS[p.inst];
      const fifths = transposeFifths(model.key.fifths, inst.t);
      const keyAlt = keyAlters(fifths);
      const chordTicks = model.chords && i === 0 ? model.chordList.map((c) => ({ t: c.t, name: 'H', c })) : [];
      const chordMap = new Map(chordTicks.map((c) => [c.t, c.c]));
      const meas = sliceToMeasures(p.notes, measureTicks, nMeasures, beat, chordTicks);
      x += '<part id="P' + (i + 1) + '">\n';
      const tiedIn = new Set();
      meas.forEach((m, mi) => {
        x += '<measure number="' + (mi + 1) + '">';
        if (mi === 0) {
          const cl = XML_CLEF[inst.clef];
          x += '<attributes><divisions>' + TPQ + '</divisions><key><fifths>' + fifths + '</fifths><mode>' + (minor ? 'minor' : 'major') + '</mode></key><time><beats>' + num + '</beats><beat-type>' + den + '</beat-type></time><clef><sign>' + cl[0] + '</sign><line>' + cl[1] + '</line>' + (cl[2] ? '<clef-octave-change>' + cl[2] + '</clef-octave-change>' : '') + '</clef>';
          if (inst.xml) x += '<transpose><diatonic>' + inst.xml.d + '</diatonic><chromatic>' + inst.xml.c + '</chromatic>' + (inst.xml.o ? '<octave-change>' + inst.xml.o + '</octave-change>' : '') + '</transpose>';
          x += '</attributes>';
          if (i === 0) x += '<direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>' + model.bpm + '</per-minute></metronome></direction-type><sound tempo="' + model.bpm + '"/></direction>';
        }
        const state = new Map();
        const allRest = m.events.every((e) => !e.pitches.length);
        if (allRest && !m.events.some((e) => e.chord)) {
          x += '<note><rest measure="yes"/><duration>' + measureTicks + '</duration></note>';
        } else {
          const segStart = mi * measureTicks;
          for (const ev of m.events) {
            const c = chordMap.get(segStart + ev.start);
            if (c && ev.chord) {
              const sp = spellPc(mod(c.root + inst.t, 12), fifths, minor);
              x += '<harmony><root><root-step>' + LETTERS[sp.li] + '</root-step>' + (sp.alter ? '<root-alter>' + sp.alter + '</root-alter>' : '') + '</root><kind>' + c.type.kind + '</kind></harmony>';
            }
            const [type, dot] = XML_TYPES[ev.dur] || ['16th', 0];
            if (!ev.pitches.length) {
              x += '<note><rest/><duration>' + ev.dur + '</duration><type>' + type + '</type>' + (dot ? '<dot/>' : '') + '</note>';
              continue;
            }
            ev.pitches.forEach((pt, k) => {
              const wp = pt.p + inst.t;
              const sp = spellPitch(wp, fifths, minor);
              const sk = sp.li + ':' + sp.octave;
              const cur = state.has(sk) ? state.get(sk) : keyAlt[sp.li];
              let accEl = '';
              if (cur !== sp.alter) { state.set(sk, sp.alter); accEl = '<accidental>' + ({ '-1': 'flat', '0': 'natural', '1': 'sharp', '2': 'double-sharp', '-2': 'flat-flat' })[sp.alter] + '</accidental>'; }
              const stop = tiedIn.has(pt.p), start = pt.tie;
              x += '<note>' + (k ? '<chord/>' : '') + '<pitch><step>' + LETTERS[sp.li] + '</step>' + (sp.alter ? '<alter>' + sp.alter + '</alter>' : '') + '<octave>' + sp.octave + '</octave></pitch><duration>' + ev.dur + '</duration>' + (stop ? '<tie type="stop"/>' : '') + (start ? '<tie type="start"/>' : '') + '<type>' + type + '</type>' + (dot ? '<dot/>' : '') + accEl;
              if (stop || start) x += '<notations>' + (stop ? '<tied type="stop"/>' : '') + (start ? '<tied type="start"/>' : '') + '</notations>';
              x += '</note>';
            });
            tiedIn.clear();
            ev.pitches.forEach((pt) => { if (pt.tie) tiedIn.add(pt.p); });
          }
        }
        if (mi === meas.length - 1) x += '<barline location="right"><bar-style>light-heavy</bar-style></barline>';
        x += '</measure>\n';
      });
      x += '</part>\n';
    });
    x += '</score-partwise>\n';
    return x;
  }

  // ---------- MIDI ----------
  function toMidi(model, secondsPerTick) {
    const PPQ = 480, perTick = PPQ / TPQ;
    const vlq = (n) => { const b = [n & 0x7f]; while ((n >>= 7)) b.unshift((n & 0x7f) | 0x80); return b; };
    const str = (s) => [...s].map((c) => c.charCodeAt(0) & 0x7f);
    const chunk = (id, data) => [...str(id), (data.length >>> 24) & 255, (data.length >>> 16) & 255, (data.length >>> 8) & 255, data.length & 255, ...data];
    const tracks = [];
    const usPerQ = Math.round(60000000 / model.bpm);
    const [num, den] = model.timeSig;
    const meta = [0, 0xff, 0x51, 3, (usPerQ >> 16) & 255, (usPerQ >> 8) & 255, usPerQ & 255, 0, 0xff, 0x58, 4, num, Math.log2(den), 24, 8];
    const title = str(model.title || 'Untitled');
    tracks.push([0, 0xff, 0x03, ...vlq(title.length), ...title, ...meta, 0, 0xff, 0x2f, 0]);
    model.parts.forEach((p, i) => {
      const ch = i < 9 ? i : i + 1;
      const inst = INSTRUMENTS[p.inst];
      const nm = str(p.group === 'piano' ? 'Piano ' + p.id : p.name);
      const ev = [];
      for (const n of p.notes) {
        ev.push({ t: n.s * perTick, d: [0x90 | ch, n.p, Math.max(30, Math.min(127, Math.round(40 + n.v * 87)))] });
        ev.push({ t: n.e * perTick, d: [0x80 | ch, n.p, 0] });
      }
      ev.sort((a, b) => a.t - b.t || (a.d[0] & 0xf0) - (b.d[0] & 0xf0));
      const data = [0, 0xff, 0x03, ...vlq(nm.length), ...nm, 0, 0xc0 | ch, inst.prog];
      let last = 0;
      for (const e of ev) { data.push(...vlq(e.t - last), ...e.d); last = e.t; }
      data.push(0, 0xff, 0x2f, 0);
      tracks.push(data);
    });
    const header = chunk('MThd', [0, 1, 0, tracks.length, (PPQ >> 8) & 255, PPQ & 255]);
    const bytes = header.concat(...tracks.map((t) => chunk('MTrk', t)));
    return new Uint8Array(bytes);
  }

  function rangeOf(notes, inst, fifths, minor) {
    if (!notes.length) return '';
    const lo = Math.min(...notes.map((n) => n.p)), hi = Math.max(...notes.map((n) => n.p));
    const t = INSTRUMENTS[inst].t;
    const f = transposeFifths(fifths, t);
    return { lo, hi, text: pitchName(lo + t, f, minor) + '\u2013' + pitchName(hi + t, f, minor), outside: lo < INSTRUMENTS[inst].lo || hi > INSTRUMENTS[inst].hi };
  }

  const api = {
    TPQ, INSTRUMENTS, ARRANGEMENTS, estimateTempo, findDownbeat, detectKey, keyFifths, keyName, keyAlters,
    spellPitch, pitchName, transposeFifths, quantize, arrange, melodyLine, bassLine, detectChords, chordName,
    sliceToMeasures, splitDur, toAbc, toMusicXML, toMidi, buildScore, rangeOf, partLabel, MAJOR_FIFTHS,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Music = api;
})(typeof window !== 'undefined' ? window : globalThis);
