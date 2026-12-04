// Tiny synthesized sounds (no audio files needed).
let ac = null, enabled = true, lastClick = 0;
export function setSound(on) { enabled = on; }

function ctx() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(freq, dur, type = 'sine', vol = 0.15, slide = 0, delay = 0) {
  const a = ctx(); if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.08) {
  const a = ctx(); if (!a) return;
  const len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  f.type = 'highpass'; f.frequency.value = 1800; g.gain.value = vol;
  s.buffer = buf; s.connect(f).connect(g).connect(a.destination); s.start();
}

export function sfx(name) {
  if (!enabled) return;
  const now = performance.now();
  if (name === 'click' || name === 'pop' || name === 'oops') {
    if (now - lastClick < 35) return; lastClick = now;
  }
  switch (name) {
    case 'click': tone(1500 + Math.random() * 500, 0.04, 'triangle', 0.12, -600); break;
    case 'pop': tone(500, 0.06, 'sine', 0.12, -250); break;
    case 'oops': tone(220, 0.12, 'square', 0.05, -60); break;
    case 'fill': for (let i = 0; i < 4; i++) tone(900 + i * 220, 0.05, 'triangle', 0.08, 0, i * 0.03); break;
    case 'done': [660, 880, 1320].forEach((f, i) => tone(f, 0.18, 'triangle', 0.12, 0, i * 0.09)); break;
    case 'win': [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.28, 'triangle', 0.12, 0, i * 0.11)); break;
    case 'steam': noise(1.6, 0.06); break;
  }
}
