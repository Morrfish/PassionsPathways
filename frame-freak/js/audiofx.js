// Voice effects (per character) and generated cartoon sound effects.

export const VOICE_FX = {
  none: 'Normal voice', robot: 'Robot', monster: 'Monster', chipmunk: 'Chipmunk', deep: 'Deep / giant',
  echo: 'Echo', cave: 'Big cave', radio: 'Old radio / phone',
};
// Pitch changes only work on recorded clips (they are played faster/slower).
export const FX_RATE = { chipmunk: 1.45, deep: 0.8, monster: 0.78 };

function curve(k) {
  const n = 2048, c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); }
  return c;
}
function impulse(ac, secs, decay) {
  const len = Math.floor(ac.sampleRate * secs), b = ac.createBuffer(2, len, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
  return b;
}

// Builds an effect chain. Returns {input, output, stop()}.
export function makeFx(ac, type) {
  const input = ac.createGain(), output = ac.createGain();
  const extra = [];
  const wet = (node) => { input.connect(node); return node; };
  switch (type) {
    case 'robot': {
      const ring = ac.createGain(); ring.gain.value = 0;
      const osc = ac.createOscillator(); osc.frequency.value = 55; osc.start(); osc.connect(ring.gain); extra.push(osc);
      input.connect(ring);
      const d = ac.createDelay(); d.delayTime.value = 0.012; const fb = ac.createGain(); fb.gain.value = 0.55;
      ring.connect(d); d.connect(fb); fb.connect(d);
      const mix = ac.createGain(); mix.gain.value = 1.6; ring.connect(mix); d.connect(mix); mix.connect(output);
      break;
    }
    case 'monster': {
      const lp = wet(ac.createBiquadFilter()); lp.type = 'lowpass'; lp.frequency.value = 1600;
      const ws = ac.createWaveShaper(); ws.curve = curve(6); lp.connect(ws);
      const ring = ac.createGain(); ring.gain.value = 0.6;
      const osc = ac.createOscillator(); osc.frequency.value = 28; const og = ac.createGain(); og.gain.value = 0.4; osc.connect(og); og.connect(ring.gain); osc.start(); extra.push(osc);
      ws.connect(ring); ring.connect(output);
      break;
    }
    case 'chipmunk': { const hp = wet(ac.createBiquadFilter()); hp.type = 'highpass'; hp.frequency.value = 450; hp.connect(output); break; }
    case 'deep': { const ls = wet(ac.createBiquadFilter()); ls.type = 'lowshelf'; ls.frequency.value = 300; ls.gain.value = 8; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3500; ls.connect(lp); lp.connect(output); break; }
    case 'echo': {
      input.connect(output);
      const d = wet(ac.createDelay(1)); d.delayTime.value = 0.28; const fb = ac.createGain(); fb.gain.value = 0.42;
      d.connect(fb); fb.connect(d); d.connect(output);
      break;
    }
    case 'cave': {
      input.connect(output);
      const cv = wet(ac.createConvolver()); cv.buffer = impulse(ac, 3, 2.5); const g = ac.createGain(); g.gain.value = 0.8; cv.connect(g); g.connect(output);
      break;
    }
    case 'radio': {
      const bp = wet(ac.createBiquadFilter()); bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = 1.1;
      const ws = ac.createWaveShaper(); ws.curve = curve(3); bp.connect(ws); const g = ac.createGain(); g.gain.value = 1.8; ws.connect(g); g.connect(output);
      break;
    }
    default: input.connect(output);
  }
  return { input, output, stop() { extra.forEach(o => { try { o.stop(); } catch (e) { /* */ } }); try { input.disconnect(); } catch (e) { /* */ } } };
}

// ---------- cartoon sound effects, rendered offline into WAV files ----------
export const SFX = {
  boing: 'Boing', pop: 'Pop', whoosh: 'Whoosh', ding: 'Ding!', splat: 'Splat', drumroll: 'Drum roll', rimshot: 'Ba-dum-tss',
  slide: 'Slide whistle', clap: 'Applause', zap: 'Zap', footsteps: 'Footsteps',
};

function noiseBuf(ac, secs) {
  const b = ac.createBuffer(1, Math.floor(ac.sampleRate * secs), ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

export async function renderSfx(type) {
  const dur = { drumroll: 2.2, clap: 2.5, whoosh: 0.8, slide: 1.2, footsteps: 2, rimshot: 1.4 }[type] || 0.9;
  const sr = 44100, ac = new OfflineAudioContext(1, Math.floor(sr * dur), sr);
  const out = ac.createGain(); out.gain.value = 0.8; out.connect(ac.destination);
  const tone = (wave, f0, f1, t0, len, vol = 0.6) => {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = wave;
    o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + len);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
    o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + len + 0.02); return o;
  };
  const noise = (t0, len, ftype, f, vol = 0.6, q = 1) => {
    const s = ac.createBufferSource(); s.buffer = noiseBuf(ac, len + 0.05);
    const fl = ac.createBiquadFilter(); fl.type = ftype; fl.frequency.value = f; fl.Q.value = q;
    const g = ac.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
    s.connect(fl); fl.connect(g); g.connect(out); s.start(t0); return { fl, g };
  };
  switch (type) {
    case 'boing': {
      const o = tone('sine', 140, 420, 0, 0.8, 0.7);
      const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 14; lg.gain.value = 60; lfo.connect(lg); lg.connect(o.frequency); lfo.start(0); lfo.stop(0.85);
      break;
    }
    case 'pop': tone('sine', 900, 180, 0, 0.12, 0.8); noise(0, 0.05, 'highpass', 2000, 0.4); break;
    case 'whoosh': { const n = noise(0, 0.75, 'bandpass', 400, 0.0001, 2); n.g.gain.setValueAtTime(0.0001, 0); n.g.gain.exponentialRampToValueAtTime(0.9, 0.35); n.g.gain.exponentialRampToValueAtTime(0.0001, 0.75); n.fl.frequency.setValueAtTime(300, 0); n.fl.frequency.exponentialRampToValueAtTime(2500, 0.4); n.fl.frequency.exponentialRampToValueAtTime(600, 0.75); break; }
    case 'ding': tone('sine', 1320, 1318, 0, 0.85, 0.5); tone('sine', 2640, 2630, 0, 0.5, 0.2); break;
    case 'splat': noise(0, 0.35, 'lowpass', 900, 0.9); tone('sine', 220, 60, 0, 0.25, 0.5); break;
    case 'drumroll': {
      for (let t = 0; t < 1.9; t += 0.045) noise(t, 0.05, 'bandpass', 220, 0.3 + t * 0.15, 0.8);
      noise(1.9, 0.3, 'lowpass', 300, 1); tone('sine', 120, 50, 1.9, 0.3, 0.8); break;
    }
    case 'rimshot': {
      tone('sine', 180, 60, 0, 0.2, 0.8); noise(0.25, 0.15, 'bandpass', 1800, 0.6);
      noise(0.5, 0.8, 'highpass', 7000, 0.5); break;
    }
    case 'slide': { const o = tone('sine', 400, 1600, 0, 1.1, 0.5); o.frequency.setValueAtTime(1600, 0.6); o.frequency.exponentialRampToValueAtTime(500, 1.1); break; }
    case 'clap': { for (let i = 0; i < 70; i++) { const t = Math.random() * 2.2; noise(t, 0.06, 'bandpass', 1200 + Math.random() * 1200, 0.25 + Math.random() * 0.2, 1.5); } break; }
    case 'zap': tone('sawtooth', 1800, 80, 0, 0.45, 0.35); break;
    case 'footsteps': for (let i = 0; i < 6; i++) { noise(i * 0.32, 0.09, 'lowpass', 700, 0.8); tone('sine', 110, 60, i * 0.32, 0.08, 0.4); } break;
  }
  const buf = await ac.startRendering();
  return wavBlob(buf);
}

export function wavBlob(buf) {
  const ch = buf.getChannelData(0), n = ch.length, sr = buf.sampleRate;
  const ab = new ArrayBuffer(44 + n * 2), v = new DataView(ab);
  const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, ch[i])) * 32767, true);
  return new Blob([ab], { type: 'audio/wav' });
}
