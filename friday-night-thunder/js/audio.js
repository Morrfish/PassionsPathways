/* Friday Night Thunder: sound, all made with the Web Audio API (no sound files). */
(function () {
'use strict';
const FNT = window.FNT = window.FNT || {}; let ac = null, noise = null, crowd = null, crowdGain = null;
function ctx() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    const n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; noise = b; }
  if (ac.state === 'suspended') ac.resume(); return ac;
}
addEventListener('pointerdown', ctx, { once: true }); addEventListener('keydown', ctx, { once: true });
function tone(f0, f1, dur, type, vol, when) { const a = ac, t = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .02); }
function hiss(dur, freq, q, vol, when, type) { const a = ac, t = a.currentTime + (when || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = noise; s.loop = true; f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t + dur + .02); }
FNT.sfx = function (name) {
  if (!FNT.save || !FNT.save.settings.sound || !ctx() || ac.state !== 'running') return;
  switch (name) {
    case 'whistle': tone(2300, 2250, .35, 'square', .05); tone(2500, 2450, .35, 'square', .04); break;
    case 'hike': tone(180, 120, .12, 'sawtooth', .12); tone(240, 150, .1, 'sawtooth', .1, .14); break;
    case 'hit': hiss(.14, 500, 1, .5, 0, 'lowpass'); tone(120, 50, .14, 'sine', .4); break;
    case 'bighit': hiss(.3, 900, .7, .8, 0, 'lowpass'); tone(160, 35, .35, 'sine', .8); tone(90, 30, .4, 'triangle', .5, .03); crowdSwell(1.2); break;
    case 'throw': case 'whoosh': hiss(.18, 1400, 2, .18); break;
    case 'catch': hiss(.06, 2200, 2, .3); tone(300, 200, .06, 'sine', .15); break;
    case 'kick': tone(200, 60, .12, 'sine', .6); hiss(.08, 800, 1, .3, 0, 'lowpass'); break;
    case 'tick': tone(880, 880, .05, 'square', .05); break;
    case 'cheer': crowdSwell(3); break; case 'crowd': crowdSwell(1.5); break;
    case 'thunder': hiss(1.4, 180, .6, .9, 0, 'lowpass'); tone(70, 30, 1.2, 'sawtooth', .35); crowdSwell(2); break;
  }
};
function crowdSwell(sec) { if (!crowdGain) return; const t = ac.currentTime; crowdGain.gain.cancelScheduledValues(t); crowdGain.gain.setValueAtTime(crowdGain.gain.value, t); crowdGain.gain.linearRampToValueAtTime(.34, t + .15); crowdGain.gain.linearRampToValueAtTime(.06, t + sec); }
FNT.crowd = function (on) {
  inGame = !!on;
  if (!on) { if (crowd) { try { crowd.stop(); } catch (e) { } crowd = null; crowdGain = null; } return; }
  if (crowd || !FNT.save.settings.sound || !ctx()) return;
  crowd = ac.createBufferSource(); crowd.buffer = noise; crowd.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = .5; crowdGain = ac.createGain(); crowdGain.gain.value = .06; crowd.connect(f); f.connect(crowdGain); crowdGain.connect(ac.destination); crowd.start();
};
/* ----- music: an original stadium beat, sequenced in code. Full in the menus, drums and bass under the game. ----- */
let inGame = false, mg = null, mOut = null, tap = null, mode = null, step = 0, nextT = 0;
// the music's own wiring: speakers, plus a tap a highlight video can record from
function mWire() { if (mg || !ac) return; mg = ac.createGain(); mg.gain.value = 0; const c = ac.createDynamicsCompressor(); mOut = ac.createGain(); mg.connect(c); c.connect(mOut); mOut.connect(ac.destination); if (ac.createMediaStreamDestination) { tap = ac.createMediaStreamDestination(); c.connect(tap); } }
// a highlight video asks for the music: it plays the full menu beat (silently, if sound is off) and hands back a stream to record
FNT.reelMusic = function (on) { FNT.reelMusicOn = !!on; if (!on) return null; if (!ctx()) return null; mWire(); mode = null; return tap ? tap.stream : null; };
const BPM = 138, S16 = 60 / BPM / 4, ROOTS = [82.41, 82.41, 65.41, 73.42, 82.41, 82.41, 98, 73.42];           // E E C D | E E G D
const BASS = [0, 0, 12, 0, 0, 12, 0, 7, 0, 0, 12, 0, 7, 12, 10, 7], STAB = [0, 3, 6, 10, 12], PENT = [0, 3, 5, 7, 10, 12, 15];
const LEAD = [5, -1, 5, 4, -1, 5, -1, 6, 5, -1, 4, -1, 2, -1, 4, -1, 5, -1, 5, 4, -1, 2, -1, 0, 2, -1, 4, -1, 5, 6, 5, -1];
const semi = n => Math.pow(2, n / 12);
function mNote(f, t, dur, type, vol, cut) { const o = ac.createOscillator(), g = ac.createGain(), fl = ac.createBiquadFilter(); o.type = type; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.setValueAtTime(cut, t); fl.frequency.exponentialRampToValueAtTime(Math.max(120, cut * .35), t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(fl); fl.connect(g); g.connect(mg); o.start(t); o.stop(t + dur + .03); }
function mDrum(t, kind) {
  if (kind === 'kick') { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(42, t + .13); g.gain.setValueAtTime(.95, t); g.gain.exponentialRampToValueAtTime(.001, t + .24); o.connect(g); g.connect(mg); o.start(t); o.stop(t + .27); return; }
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), sn = kind === 'snare', d = sn ? .17 : kind === 'open' ? .11 : .035;
  n.buffer = noise; n.loop = true; f.type = sn ? 'bandpass' : 'highpass'; f.frequency.value = sn ? 1900 : 7500; f.Q.value = sn ? .8 : .5; g.gain.setValueAtTime(sn ? .5 : kind === 'open' ? .16 : .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
  n.connect(f); f.connect(g); g.connect(mg); n.start(t, Math.random()); n.stop(t + d + .02); if (sn) mNote(190, t, .09, 'triangle', .3, 900);
}
function mStep(i, t) {
  const bar = Math.floor(i / 16), s = i % 16, root = ROOTS[bar % 8], full = mode === 'menu', build = bar % 8 === 7;
  if (s % 4 === 0 || (build && s > 11)) mDrum(t, 'kick');
  if (s % 8 === 4 || (build && s > 9 && s % 2)) mDrum(t, 'snare');
  mDrum(t, s % 4 === 2 ? 'open' : 'hat');
  if (s % 2 === 0) mNote(root * semi(BASS[(s / 2 + (bar % 2) * 8) % 16]), t, S16 * 1.7, 'sawtooth', .34, 520);
  if (full && STAB.indexOf(s) >= 0) for (const k of [12, 19, 24]) mNote(root * semi(k), t, S16 * (s === 12 ? 3.2 : 1.5), 'sawtooth', .085, 2400);
  if (full && bar % 16 >= 8) { const n = LEAD[(bar % 2) * 16 + s]; if (n >= 0) mNote(164.81 * 2 * semi(PENT[n]), t, S16 * 1.8, 'square', .075, 3000); }
}
function musicTick() {
  const st = FNT.save && FNT.save.settings, heard = st && st.sound && st.music !== false, want = FNT.reelMusicOn && ac && ac.state === 'running' ? 'menu' : heard && ac && ac.state === 'running' ? (inGame ? 'game' : 'menu') : null;
  if (!want) { if (mg) { mg.gain.setTargetAtTime(0, ac.currentTime, .08); mode = null; } return; }
  mWire(); mOut.gain.value = heard ? 1 : 0;
  if (!mode) { step = 0; nextT = ac.currentTime + .08; }
  if (mode !== want) { mode = want; mg.gain.setTargetAtTime(want === 'menu' ? .5 : .16, ac.currentTime, .4); }
  if (nextT < ac.currentTime - .3) nextT = ac.currentTime + .05;           // the tab was asleep: pick the beat back up
  while (nextT < ac.currentTime + .22) { mStep(step++, nextT); nextT += S16; }
}
setInterval(musicTick, 50);
})();
