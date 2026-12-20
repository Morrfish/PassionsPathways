// Drum sounds. Every drum is synthesized once per kit into a short buffer
// (no sample files), then played back with a volume for each hit.
var DrumKit = (function () {
  var KITS = {
    studio: { name: 'Studio', kf: [155, 50, 0.07], kd: 0.34, kclick: 0.5, st: [190, 285], sd: 0.2, snz: 1700, hat: [8500, 0.05, 0.34], tom: [205, 150, 104], lp: 20000 },
    electro: { name: 'Electro', kf: [125, 42, 0.11], kd: 0.75, kclick: 0.12, st: [172, 330], sd: 0.27, snz: 1000, hat: [10500, 0.03, 0.24], tom: [185, 130, 88], lp: 20000 },
    lofi: { name: 'Lo-Fi', kf: [140, 48, 0.08], kd: 0.3, kclick: 0.3, st: [176, 262], sd: 0.17, snz: 1300, hat: [7000, 0.04, 0.26], tom: [190, 140, 98], lp: 3800 }
  };
  var MIX = { K: 1.0, S: 0.8, R: 0.6, P: 0.6, H: 0.33, O: 0.33, D: 0.4, C: 0.5, 1: 0.8, 2: 0.8, 3: 0.85, M: 0.3, A: 0.36, L: 0.6, l: 0.5 };
  // General MIDI drum notes
  var MIDI = { K: 36, S: 38, R: 37, P: 39, H: 42, O: 46, D: 51, C: 49, 1: 50, 2: 47, 3: 43, M: 70, A: 54, L: 76, l: 77 };

  function tools(oc) {
    var T = {
      osc: function (type, f) { var o = oc.createOscillator(); o.type = type; o.frequency.value = f; o.start(0); return o; },
      noise: function () {
        var b = oc.createBuffer(1, oc.length, oc.sampleRate), d = b.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        var s = oc.createBufferSource(); s.buffer = b; s.start(0); return s;
      },
      filt: function (type, f, q) { var n = oc.createBiquadFilter(); n.type = type; n.frequency.value = f; if (q) n.Q.value = q; return n; },
      // gain with a fast attack and exponential decay
      env: function (peak, decay, attack, at) {
        var g = oc.createGain(); at = at || 0; attack = attack || 0.001;
        g.gain.setValueAtTime(0.0001, 0);
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(peak, at + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
        return g;
      },
      metal: function (f0) {
        var mix = oc.createGain(); mix.gain.value = 0.17;
        [2, 3, 4.16, 5.43, 6.79, 8.21].forEach(function (r) { T.osc('square', f0 * r).connect(mix); });
        return mix;
      },
      chain: function () {
        for (var i = 0; i < arguments.length - 1; i++) arguments[i].connect(arguments[i + 1]);
        arguments[arguments.length - 1].connect(oc.destination);
      }
    };
    return T;
  }

  function sweep(o, f0, f1, t) {
    o.frequency.setValueAtTime(f0, 0);
    o.frequency.exponentialRampToValueAtTime(f1, t);
  }

  var VOICES = {
    K: [1.0, function (T, k) {
      var o = T.osc('sine', k.kf[0]); sweep(o, k.kf[0], k.kf[1], k.kf[2]);
      T.chain(o, T.env(1, k.kd));
      T.chain(T.noise(), T.filt('lowpass', 2800), T.env(k.kclick, 0.012));
    }],
    S: [0.5, function (T, k) {
      var a = T.osc('triangle', k.st[0]), b = T.osc('sine', k.st[1]);
      sweep(a, k.st[0] * 1.3, k.st[0], 0.03);
      T.chain(a, T.env(0.55, 0.11)); T.chain(b, T.env(0.3, 0.07));
      T.chain(T.noise(), T.filt('highpass', k.snz), T.env(0.75, k.sd));
    }],
    R: [0.2, function (T, k) {
      T.chain(T.osc('triangle', 1750), T.env(0.6, 0.012));
      T.chain(T.osc('sine', 480), T.env(0.5, 0.035));
      T.chain(T.noise(), T.filt('bandpass', 2300, 3), T.env(0.6, 0.03));
    }],
    P: [0.45, function (T, k) {
      var bp = T.filt('bandpass', 1150, 1.2), out = T.filt('highpass', 500);
      var n = T.noise();
      [0, 0.011, 0.022].forEach(function (at) { var g = T.env(0.5, 0.012, 0.001, at); n.connect(g); g.connect(bp); });
      var tail = T.env(0.7, 0.16, 0.001, 0.03); n.connect(tail); tail.connect(bp);
      T.chain(bp, out);
    }],
    H: [0.2, function (T, k) {
      T.chain(T.metal(40), T.filt('bandpass', k.hat[0] + 1500, 0.8), T.filt('highpass', k.hat[0] - 1500), T.env(0.9, k.hat[1]));
      T.chain(T.noise(), T.filt('highpass', k.hat[0]), T.env(0.35, k.hat[1] * 0.8));
    }],
    O: [0.7, function (T, k) {
      T.chain(T.metal(40), T.filt('bandpass', k.hat[0] + 1500, 0.8), T.filt('highpass', k.hat[0] - 1500), T.env(0.8, k.hat[2]));
      T.chain(T.noise(), T.filt('highpass', k.hat[0]), T.env(0.3, k.hat[2] * 0.7));
    }],
    D: [1.2, function (T, k) {
      T.chain(T.metal(56), T.filt('bandpass', 6500, 0.6), T.filt('highpass', 4500), T.env(0.45, 1.0));
      T.chain(T.osc('sine', 4300), T.env(0.12, 0.05));
      T.chain(T.noise(), T.filt('highpass', 7000), T.env(0.2, 0.06));
    }],
    C: [1.9, function (T, k) {
      T.chain(T.metal(47), T.filt('highpass', 3500), T.env(0.5, 1.5, 0.002));
      T.chain(T.noise(), T.filt('highpass', 5000), T.env(0.55, 1.2, 0.002));
      T.chain(T.noise(), T.filt('bandpass', 3000, 0.5), T.env(0.3, 0.3));
    }],
    M: [0.15, function (T, k) {
      T.chain(T.noise(), T.filt('bandpass', 6500, 1.5), T.env(0.8, 0.055, 0.012));
    }],
    A: [0.25, function (T, k) {
      T.chain(T.metal(63), T.filt('highpass', 7500), T.env(0.7, 0.13));
      T.chain(T.noise(), T.filt('highpass', 9000), T.env(0.4, 0.09));
    }],
    L: [0.12, function (T, k) { T.chain(T.osc('sine', 1760), T.env(0.9, 0.04)); T.chain(T.osc('square', 880), T.filt('lowpass', 3000), T.env(0.15, 0.02)); }],
    l: [0.12, function (T, k) { T.chain(T.osc('sine', 1175), T.env(0.8, 0.04)); }]
  };
  function tom(i) {
    return [0.6, function (T, k) {
      var f = k.tom[i], o = T.osc('sine', f); sweep(o, f * 1.35, f * 0.85, 0.12);
      T.chain(o, T.env(0.95, 0.3 + i * 0.07));
      T.chain(T.noise(), T.filt('lowpass', 3500), T.env(0.3, 0.015));
    }];
  }
  VOICES[1] = tom(0); VOICES[2] = tom(1); VOICES[3] = tom(2);

  // Render every voice of a kit. Returns a promise of {code: AudioBuffer}.
  function render(kitId, sampleRate) {
    var k = KITS[kitId] || KITS.studio, out = {}, jobs = [];
    Object.keys(VOICES).forEach(function (code) {
      var v = VOICES[code];
      var OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      var oc = new OC(1, Math.ceil(v[0] * sampleRate), sampleRate);
      v[1](tools(oc), k);
      jobs.push(oc.startRendering().then(function (buf) { out[code] = buf; }));
    });
    return Promise.all(jobs).then(function () { return out; });
  }

  return { KITS: KITS, MIX: MIX, MIDI: MIDI, render: render };
})();
