// Mouth shapes for letter sounds ("visemes"), the classic animator's mouth chart.

export const VISEMES = {
  rest: 'Rest (quiet)',
  mbp: 'M B P (lips pressed)',
  ai: 'A I (wide open)',
  e: 'E (wide, teeth)',
  o: 'O (round open)',
  u: 'U OO (small round)',
  wq: 'W Q R (pucker)',
  fv: 'F V (teeth on lip)',
  l: 'L (tongue up)',
  th: 'TH (tongue out)',
  etc: 'C D G K N S T X Y Z (teeth)',
  ch: 'CH SH J (lips pushed out)',
};
export const VISEME_KEYS = Object.keys(VISEMES);
export const VISEME_SHORT = { rest: '–', mbp: 'M', ai: 'A', e: 'E', o: 'O', u: 'U', wq: 'W', fv: 'F', l: 'L', th: 'TH', etc: 'S', ch: 'CH' };

// How each shape looks: open = how far the jaw drops, width, round = lip rounding,
// teeth top/bottom, tongue (low/up/out), pucker, pressed lips, lower lip under teeth.
export const SHAPES = {
  rest: { open: 0, width: 0.62, round: 0 },
  mbp: { open: 0, width: 0.55, round: 0, pressed: true },
  ai: { open: 0.9, width: 0.74, round: 0.1, top: true, tongue: 'low' },
  e: { open: 0.38, width: 0.9, round: 0, top: true, bottom: true },
  o: { open: 0.72, width: 0.46, round: 1, tongue: 'low' },
  u: { open: 0.34, width: 0.3, round: 1, pucker: true },
  wq: { open: 0.18, width: 0.24, round: 1, pucker: true },
  fv: { open: 0.16, width: 0.62, round: 0, top: true, lipUnder: true },
  l: { open: 0.52, width: 0.62, round: 0.1, top: true, tongue: 'up' },
  th: { open: 0.26, width: 0.62, round: 0, top: true, tongue: 'out' },
  etc: { open: 0.2, width: 0.72, round: 0, top: true, bottom: true },
  ch: { open: 0.3, width: 0.42, round: 0.55, top: true, bottom: true, pucker: true },
};

// Which shape to use when a picture set is missing one.
export const FALLBACK = {
  rest: ['mbp'], mbp: ['rest'], ai: ['o', 'e', 'etc'], e: ['etc', 'ai'], o: ['u', 'ai'], u: ['wq', 'o'],
  wq: ['u', 'o'], fv: ['etc', 'e', 'mbp'], l: ['ai', 'e', 'etc'], th: ['l', 'etc', 'e'], etc: ['e', 'ai'], ch: ['u', 'etc', 'o'],
};

const VOWEL = new Set(['ai', 'e', 'o', 'u']);

// Turn written words into a list of [shape, weight]. Weight ~ how long the sound lasts.
export function textToVisemes(text) {
  const t = (text || '').toLowerCase();
  const out = [];
  const push = (v, w) => {
    const last = out[out.length - 1];
    if (last && last[0] === v) { last[1] += w * 0.5; return; }
    out.push([v, w]);
  };
  const pairs = { th: 'th', sh: 'ch', ch: 'ch', ph: 'fv', wh: 'wq', qu: 'wq', oo: 'u', ee: 'e', ea: 'e', ie: 'e', ck: 'etc', ng: 'etc', ou: 'o', ow: 'o', oa: 'o', ai: 'ai', ay: 'ai', igh: 'ai', er: 'wq', ir: 'wq', ur: 'wq', tion: 'ch' };
  const single = { a: 'ai', e: 'e', i: 'ai', o: 'o', u: 'u', y: 'e', b: 'mbp', m: 'mbp', p: 'mbp', f: 'fv', v: 'fv', l: 'l', w: 'wq', q: 'wq', r: 'wq', j: 'ch', c: 'etc', d: 'etc', g: 'etc', k: 'etc', n: 'etc', s: 'etc', t: 'etc', x: 'etc', z: 'etc', h: 'etc' };
  for (let i = 0; i < t.length;) {
    let hit = false;
    for (const len of [4, 3, 2]) {
      const k = t.substr(i, len);
      if (pairs[k]) {
        const v = pairs[k];
        push(v, VOWEL.has(v) ? 2.2 : 1.3);
        if (k === 'ou' || k === 'ow') push('u', 1);
        if (k === 'ai' || k === 'ay' || k === 'igh') push('e', 1);
        i += len; hit = true; break;
      }
    }
    if (hit) continue;
    const c = t[i];
    if (single[c]) {
      const v = single[c];
      // silent final e, and h just softens the sound before it
      if (c === 'e' && /[a-z]/.test(t[i - 1] || '') && !/[a-z]/.test(t[i + 1] || '')) { i++; continue; }
      if (c === 'h') { i++; continue; }
      push(v, VOWEL.has(v) ? 2 : v === 'mbp' ? 1.2 : 1);
    } else if (c === '.' || c === '!' || c === '?') push('rest', 4);
    else if (c === ',' || c === ';' || c === ':') push('rest', 2.5);
    else if (c === ' ' || c === '\n') push('rest', 0.8);
    i++;
  }
  return out;
}

// Timeline for typed words with no audio: [{t, v}] (seconds), plus total length.
export function textTimeline(text, speed = 1) {
  const seq = textToVisemes(text);
  const unit = 0.07 / Math.max(0.3, speed);
  const steps = []; let t = 0;
  for (const [v, w] of seq) { steps.push({ t, v }); t += w * unit; }
  steps.push({ t, v: 'rest' });
  return { steps, length: t, at(time) { return lookup(steps, time); }, openAt(time) { return lookup(steps, time) === 'rest' ? 0 : 0.8; } };
}
function lookup(steps, time) {
  if (time < 0 || !steps.length) return 'rest';
  let lo = 0, hi = steps.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (steps[mid].t <= time) lo = mid; else hi = mid - 1; }
  return steps[lo].v;
}

// Where in a recording someone is actually making sound (20 ms frames).
export function voicedFrames(buffer) {
  const d = buffer.getChannelData(0), sr = buffer.sampleRate, hop = Math.floor(sr * 0.02);
  const n = Math.floor(d.length / hop), rms = new Float32Array(n);
  let max = 0;
  for (let f = 0; f < n; f++) {
    let s = 0; for (let i = f * hop; i < (f + 1) * hop; i++) s += d[i] * d[i];
    rms[f] = Math.sqrt(s / hop); if (rms[f] > max) max = rms[f];
  }
  const on = new Uint8Array(n);
  for (let f = 0; f < n; f++) on[f] = rms[f] > max * 0.1 ? 1 : 0;
  // fill tiny gaps (< 100 ms) inside words
  for (let f = 0; f < n; f++) if (!on[f]) { let g = f; while (g < n && !on[g]) g++; if (f > 0 && g < n && g - f < 5) for (let k = f; k < g; k++) on[k] = 1; f = g; }
  return { on, rms, max, hop: 0.02 };
}

// Spread typed words over the parts of the recording where there is sound.
export function alignedTimeline(text, vf) {
  const seq = textToVisemes(text).filter(([v]) => v !== 'rest');
  const W = seq.reduce((s, x) => s + x[1], 0);
  const cum = new Float32Array(vf.on.length + 1);
  for (let f = 0; f < vf.on.length; f++) cum[f + 1] = cum[f] + vf.on[f];
  const total = cum[vf.on.length] || 1;
  const bounds = []; let acc = 0;
  for (const [, w] of seq) { acc += w; bounds.push(acc / W); }
  return {
    length: vf.on.length * vf.hop,
    at(time) {
      const f = Math.floor(time / vf.hop);
      if (f < 0 || f >= vf.on.length || !vf.on[f] || !seq.length) return 'rest';
      const p = cum[f] / total;
      let i = 0; while (i < bounds.length - 1 && bounds[i] < p) i++;
      return seq[i][0];
    },
    openAt(time) { const f = Math.floor(time / vf.hop); return f >= 0 && f < vf.on.length ? Math.min(1, vf.rms[f] / (vf.max * 0.6)) : 0; },
  };
}

// ---------- finding the singing inside a song ----------
// Drums and beats are short noise bursts; singing is pitched (a clear repeating
// waveform) and lasts. Vocals are usually mixed in the center, many instruments to the sides.
function biquad(data, sr, type, f, q = 0.707) {
  const w = 2 * Math.PI * f / sr, cs = Math.cos(w), al = Math.sin(w) / (2 * q);
  let b0, b1, b2;
  if (type === 'lp') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = (1 - cs) / 2; } else { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = (1 + cs) / 2; }
  const a0 = 1 + al, a1 = -2 * cs, a2 = 1 - al;
  const out = new Float32Array(data.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < data.length; i++) {
    const x = data[i], y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    out[i] = y; x2 = x1; x1 = x; y2 = y1; y1 = y;
  }
  return out;
}
const band = (d, sr) => biquad(biquad(biquad(biquad(d, sr, 'hp', 160), sr, 'hp', 160), sr, 'lp', 3400), sr, 'lp', 3400);

export async function vocalFrames(buffer) {
  const sr = buffer.sampleRate, ch = buffer.numberOfChannels;
  const L = buffer.getChannelData(0), R = ch > 1 ? buffer.getChannelData(1) : L;
  const mid = new Float32Array(L.length), side = ch > 1 ? new Float32Array(L.length) : null;
  for (let i = 0; i < L.length; i++) { mid[i] = (L[i] + R[i]) / 2; if (side) side[i] = (L[i] - R[i]) / 2; }
  const fm = band(mid, sr), fs = side ? band(side, sr) : null;
  // work at ~12 kHz for the pitch check
  const dec = Math.max(1, Math.round(sr / 12000)), dsr = sr / dec;
  const ds = new Float32Array(Math.floor(fm.length / dec));
  for (let i = 0; i < ds.length; i++) ds[i] = fm[i * dec];
  const hop = 0.02, hopS = Math.round(sr * hop), n = Math.floor(fm.length / hopS);
  const win = 512, minLag = Math.floor(dsr / 1000), maxLag = Math.ceil(dsr / 110);
  const rms = new Float32Array(n), conf = new Float32Array(n), sideRatio = new Float32Array(n);
  let max = 0;
  for (let f = 0; f < n; f++) {
    let s = 0, ss = 0;
    for (let i = f * hopS; i < Math.min(fm.length, (f + 1) * hopS); i++) { s += fm[i] * fm[i]; if (fs) ss += fs[i] * fs[i]; }
    rms[f] = Math.sqrt(s / hopS); if (rms[f] > max) max = rms[f];
    sideRatio[f] = fs ? Math.sqrt(ss / hopS) / (rms[f] + 1e-9) : 0;
    // normalised autocorrelation: how strongly the waveform repeats at a singing pitch
    const st = Math.floor(f * hopS / dec);
    if (st + win + maxLag < ds.length) {
      let e0 = 0; for (let i = 0; i < win; i++) e0 += ds[st + i] * ds[st + i];
      if (e0 > 1e-8) {
        let best = 0;
        for (let lag = minLag; lag <= maxLag; lag++) {
          let c = 0, e1 = 0;
          for (let i = 0; i < win; i += 2) { const b = ds[st + i + lag]; c += ds[st + i] * b; e1 += b * b; }
          const r = c / Math.sqrt((e0 / 2) * e1 + 1e-12);
          if (r > best) best = r;
        }
        conf[f] = best;
      }
    }
    if (f % 400 === 0) await new Promise(r => setTimeout(r, 0));
  }
  // adaptive loudness floor, then pitched + loud enough + (centered if stereo)
  const sorted = Array.from(rms).sort((a, b) => a - b), floor = sorted[Math.floor(sorted.length * 0.3)] || 0;
  const on = new Uint8Array(n);
  for (let f = 0; f < n; f++) on[f] = conf[f] > 0.62 && rms[f] > Math.max(floor * 1.4, max * 0.06) && (!fs || sideRatio[f] < 0.7) ? 1 : 0;
  // a sung note lasts; drop blips shorter than ~100 ms, then fill tiny gaps inside phrases
  for (let f = 0; f < n; f++) if (on[f]) { let g = f; while (g < n && on[g]) g++; if (g - f < 5) for (let k = f; k < g; k++) on[k] = 0; f = g; }
  for (let f = 0; f < n; f++) if (!on[f]) { let g = f; while (g < n && !on[g]) g++; if (f > 0 && g < n && g - f < 4) for (let k = f; k < g; k++) on[k] = 1; f = g; }
  let vmax = 0; for (let f = 0; f < n; f++) if (on[f] && rms[f] > vmax) vmax = rms[f];
  return { on, rms, max: vmax || max, hop, conf };
}
