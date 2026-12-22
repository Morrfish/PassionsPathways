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
  if (!on) { if (crowd) { try { crowd.stop(); } catch (e) { } crowd = null; crowdGain = null; } return; }
  if (crowd || !FNT.save.settings.sound || !ctx()) return;
  crowd = ac.createBufferSource(); crowd.buffer = noise; crowd.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = .5; crowdGain = ac.createGain(); crowdGain.gain.value = .06; crowd.connect(f); f.connect(crowdGain); crowdGain.connect(ac.destination); crowd.start();
};
})();
