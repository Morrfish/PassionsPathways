// ELI: RUN FOR THE PLANET - shared helpers: math, pictures, merged geometry, saving, sound.
'use strict';
var T = THREE;
var EL = {};   // the game's one namespace
(function(){
  EL.clamp = function(v, a, b){ return v < a ? a : v > b ? b : v; };
  EL.lerp = function(a, b, t){ return a + (b - a)*t; };
  EL.rng = function(seed){ var s = seed >>> 0 || 1; return function(){ s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0)/4294967296; }; };
  EL.q = function(name){ var m = new RegExp('[?&]' + name + '(?:=([^&]*))?').exec(location.search); return m ? (m[1] === undefined ? '' : decodeURIComponent(m[1])) : null; };
  EL.debug = EL.q('debug') !== null;
  EL.reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  EL.touch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  EL.fmt = function(t){ if(!(t >= 0) || t === Infinity) return '--'; var m = Math.floor(t/60), s = t - m*60; return (m ? m + ':' + (s < 10 ? '0' : '') : '') + s.toFixed(2); };
  EL.ord = function(n){ return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); };

  // ---- saving
  var PRE = 'mfg-eli-';
  EL.load = function(k, d){ try{ var v = localStorage.getItem(PRE + k); return v == null ? d : JSON.parse(v); }catch(e){ return d; } };
  EL.save = function(k, v){ try{ localStorage.setItem(PRE + k, JSON.stringify(v)); }catch(e){} };
  EL.del = function(k){ try{ localStorage.removeItem(PRE + k); }catch(e){} };

  // ---- pictures: only ever ask for files listed in sprites/have.js
  var HAVE = {}; (window.ELI_HAVE || '').split(' ').forEach(function(n){ if(n) HAVE[n] = 1; });
  var ARTV = window.ELI_ART ? '?v=' + window.ELI_ART : '';   // changes when the pictures change, so browsers fetch the new ones
  EL.have = function(n){ return !!HAVE[n]; };
  EL.img = function(n){ return HAVE[n] ? (n.indexOf('tex/') === 0 ? n : 'sprites/' + n) + '.webp' + ARTV : ''; };
  var loader = new T.TextureLoader(), TEX = {}, NOTEX = location.protocol === 'file:';
  // a picture as a texture, or null when the picture does not exist
  EL.tex = function(name, repeat){
    if(!HAVE[name] || NOTEX) return null;   // opened straight from a folder, the browser will not let 3D use picture files: draw in code instead
    var t = TEX[name];
    if(!t){ t = TEX[name] = loader.load(EL.img(name)); t.colorSpace = T.SRGBColorSpace; if(repeat){ t.wrapS = t.wrapT = T.RepeatWrapping; } t.anisotropy = 2; }
    return t;
  };
  EL.canvasTex = function(w, h, draw, repeat){
    var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if(repeat){ t.wrapS = t.wrapT = T.RepeatWrapping; } return t;
  };
  var sprMats = {};
  EL.spriteMat = function(name, fallbackColor){
    var m = sprMats[name]; if(m) return m;
    var t = EL.tex(name);
    if(!t) t = EL.canvasTex(64, 64, function(g){ g.fillStyle = fallbackColor || '#ffd23a'; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); });
    m = sprMats[name] = new T.SpriteMaterial({map:t, transparent:true, alphaTest:0.25, fog:true});
    return m;
  };

  // ---- Batch: many simple shapes merged into one mesh with vertex colours (one draw call)
  var PRIM = {
    box: new T.BoxGeometry(1, 1, 1),
    cyl: new T.CylinderGeometry(1, 1, 1, 10),
    cyl6: new T.CylinderGeometry(1, 1, 1, 6),
    cone: new T.CylinderGeometry(0, 1, 1, 8),
    sph: new T.SphereGeometry(1, 10, 7),
    sphLo: new T.SphereGeometry(1, 7, 5),
    dome: new T.SphereGeometry(1, 10, 5, 0, Math.PI*2, 0, Math.PI/2),
    rock: new T.DodecahedronGeometry(1, 0),
    tor: new T.TorusGeometry(1, 0.12, 6, 16)
  };
  EL.PRIM = PRIM;
  var m4 = new T.Matrix4(), n3 = new T.Matrix3(), v3 = new T.Vector3(), q = new T.Quaternion(), e = new T.Euler(), sc = new T.Vector3(), col = new T.Color();
  function Batch(){ this.pos = []; this.nor = []; this.col = []; this.idx = []; this.n = 0; this.xf = null; }
  Batch.prototype.add = function(prim, sx, sy, sz, x, y, z, color, rx, ry, rz){
    var g = typeof prim === 'string' ? PRIM[prim] : prim;
    e.set(rx || 0, ry || 0, rz || 0); q.setFromEuler(e); v3.set(x, y, z); sc.set(sx, sy, sz);
    m4.compose(v3, q, sc);
    if(this.xf) m4.premultiply(this.xf);
    n3.getNormalMatrix(m4);
    var P = g.attributes.position, N = g.attributes.normal, I = g.index, base = this.n, i;
    col.set(color);
    for(i = 0; i < P.count; i++){
      v3.fromBufferAttribute(P, i).applyMatrix4(m4); this.pos.push(v3.x, v3.y, v3.z);
      v3.fromBufferAttribute(N, i).applyMatrix3(n3).normalize(); this.nor.push(v3.x, v3.y, v3.z);
      this.col.push(col.r, col.g, col.b);
    }
    if(I){ for(i = 0; i < I.count; i++) this.idx.push(base + I.getX(i)); } else { for(i = 0; i < P.count; i++) this.idx.push(base + i); }
    this.n += P.count; return this;
  };
  Batch.prototype.box = function(sx, sy, sz, x, y, z, c, ry, rx, rz){ return this.add('box', sx, sy, sz, x, y, z, c, rx, ry, rz); };
  Batch.prototype.cyl = function(r, h, x, y, z, c, rx, ry, rz, prim){ return this.add(prim || 'cyl', r, h, r, x, y, z, c, rx, ry, rz); };
  Batch.prototype.cone = function(r, h, x, y, z, c, rx, ry, rz){ return this.add('cone', r, h, r, x, y, z, c, rx, ry, rz); };
  Batch.prototype.sph = function(r, x, y, z, c, sy, sz, prim){ return this.add(prim || 'sphLo', r, r*(sy || 1), r*(sz || 1), x, y, z, c); };
  // local frame: everything added afterwards is placed relative to (x, y, z) turned by heading h
  Batch.prototype.at = function(x, y, z, h){ if(!this.xf) this.xf = new T.Matrix4(); e.set(0, h || 0, 0); q.setFromEuler(e); v3.set(x, y, z); sc.set(1, 1, 1); this.xf.compose(v3, q, sc); return this; };
  Batch.prototype.geometry = function(){
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3));
    g.setIndex(this.n > 65535 ? new T.Uint32BufferAttribute(this.idx, 1) : new T.Uint16BufferAttribute(this.idx, 1));
    g.computeBoundingSphere(); return g;
  };
  var vcMat = null, vcGlow = null;
  EL.vcMat = function(){ return vcMat || (vcMat = new T.MeshLambertMaterial({vertexColors:true})); };
  EL.vcGlow = function(){ return vcGlow || (vcGlow = new T.MeshBasicMaterial({vertexColors:true})); };
  Batch.prototype.mesh = function(mat){ return new T.Mesh(this.geometry(), mat || EL.vcMat()); };
  EL.Batch = Batch;
  var lam = {};
  EL.mat = function(color){ var k = '' + color; return lam[k] || (lam[k] = new T.MeshLambertMaterial({color:color})); };

  // ---- sound: everything is made in code
  var AC = window.AudioContext || window.webkitAudioContext, ac = null, master = null, musicG = null, noiseBuf = null;
  EL.muted = EL.load('mute', false);
  ['pointerdown', 'keydown', 'touchend'].forEach(function(ev){ window.addEventListener(ev, function(){ EL.gesture = true; }, true); });
  EL.audio = function(){
    if(!AC || !EL.gesture) return null;   // sound may only start after a tap or key press
    if(!ac){
      try{ ac = new AC(); }catch(err){ return null; }
      master = ac.createGain(); master.gain.value = EL.muted ? 0 : 0.5; master.connect(ac.destination);
      musicG = ac.createGain(); musicG.gain.value = 0.15; musicG.connect(master);
      noiseBuf = ac.createBuffer(1, ac.sampleRate*0.5, ac.sampleRate); var d = noiseBuf.getChannelData(0); for(var i = 0; i < d.length; i++) d[i] = Math.random()*2 - 1;
    }
    if(ac.state === 'suspended') ac.resume();
    return ac;
  };
  EL.setMute = function(m){ EL.muted = m; EL.save('mute', m); if(master) master.gain.value = m ? 0 : 0.5; if(m) EL.music(null, true); };
  function tone(type, f0, f1, dur, vol, when, dest){
    if(!ac) return; var t = ac.currentTime + (when || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if(f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, freq, when, dest){
    if(!ac) return; var t = ac.currentTime + (when || 0), s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq || 1000; f.Q.value = 0.7;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || master); s.start(t); s.stop(t + dur + 0.02);
  }
  var SFX = {
    click:function(){ tone('square', 660, 880, 0.06, 0.1); },
    back:function(){ tone('square', 520, 330, 0.08, 0.1); },
    beep:function(){ tone('square', 440, 0, 0.16, 0.2); },
    go:function(){ tone('square', 880, 0, 0.45, 0.22); tone('square', 1320, 0, 0.45, 0.1); noise(0.2, 0.3, 2500); },
    tapgood:function(){ tone('triangle', 988, 0, 0.08, 0.2); },
    tapbad:function(){ tone('triangle', 300, 0, 0.08, 0.12); },
    step:function(){ noise(0.04, 0.1, 500); },
    jump:function(){ tone('sine', 300, 560, 0.12, 0.14); },
    slide:function(){ noise(0.3, 0.16, 1400); },
    lace:function(){ tone('square', 988, 0, 0.05, 0.08); tone('square', 1319, 0, 0.1, 0.08, 0.05); },
    box:function(){ for(var i = 0; i < 5; i++) tone('square', 500 + i*130, 0, 0.06, 0.09, i*0.05); },
    cup:function(){ tone('sine', 500, 900, 0.18, 0.16); noise(0.15, 0.1, 3000); },
    boost:function(){ tone('sawtooth', 220, 880, 0.4, 0.14); noise(0.4, 0.14, 1800); },
    trip:function(){ tone('sawtooth', 300, 70, 0.35, 0.2); noise(0.25, 0.25, 500); },
    bump:function(){ noise(0.1, 0.18, 300); },
    splash:function(){ noise(0.35, 0.22, 1500); tone('sine', 300, 120, 0.2, 0.1); },
    shield:function(){ tone('sine', 600, 1200, 0.3, 0.14); tone('sine', 900, 1800, 0.3, 0.08, 0.05); },
    pop:function(){ noise(0.08, 0.35, 2500); tone('square', 900, 200, 0.08, 0.1); },
    whistle:function(){ tone('sine', 2100, 2300, 0.12, 0.16); tone('sine', 2300, 2000, 0.3, 0.16, 0.12); },
    grow:function(){ tone('square', 200, 600, 0.5, 0.14); },
    jet:function(){ noise(0.9, 0.22, 900); tone('sawtooth', 110, 330, 0.9, 0.1); },
    slow:function(){ tone('sine', 700, 200, 0.6, 0.16); },
    wind:function(){ tone('sine', 400, 1100, 0.35, 0.12); noise(0.3, 0.1, 3000); },
    banana:function(){ tone('sine', 700, 300, 0.15, 0.15); },
    stomp:function(){ tone('sine', 110, 40, 0.25, 0.35); noise(0.15, 0.2, 200); },
    laser:function(){ tone('sawtooth', 1400, 300, 0.2, 0.12); },
    crack:function(){ noise(0.3, 0.3, 4000); tone('square', 180, 60, 0.3, 0.12); },
    kick:function(){ [659, 784, 988, 1319].forEach(function(f, i){ tone('square', f, 0, 0.09, 0.14, i*0.07); }); },
    lap:function(){ tone('square', 660, 0, 0.1, 0.14); tone('square', 880, 0, 0.1, 0.14, 0.1); tone('square', 1320, 0, 0.2, 0.14, 0.2); },
    finish:function(){ [523, 659, 784, 1047, 784, 1047].forEach(function(f, i){ tone('square', f, 0, 0.16, 0.16, i*0.13); }); },
    lose:function(){ [392, 330, 262].forEach(function(f, i){ tone('triangle', f, 0, 0.25, 0.18, i*0.2); }); },
    buy:function(){ [784, 988, 1175, 1568].forEach(function(f, i){ tone('triangle', f, 0, 0.14, 0.18, i*0.08); }); },
    no:function(){ tone('square', 200, 150, 0.2, 0.14); },
    talk:function(){ tone('triangle', 500 + Math.random()*300, 0, 0.05, 0.08); },
    alien:function(){ tone('sawtooth', 200, 900, 0.25, 0.1); tone('sawtooth', 900, 200, 0.25, 0.1, 0.25); },
    cheer:function(){ noise(0.9, 0.2, 1200); noise(0.9, 0.14, 2400, 0.1); }
  };
  EL.sfx = function(n){ if(EL.muted || !EL.audio()) return; var f = SFX[n]; if(f) try{ f(); }catch(err){} };

  // music: a small looping tune per mood
  var TUNES = {
    menu:{bpm:108, key:48, sc:[0,2,4,5,7,9,11], lead:'triangle', c:[0,3,4,0], m:['0.2.4.7.','5.4.2.4.','6.4.2.1.','0.4.7...']},
    home:{bpm:150, key:48, sc:[0,2,4,5,7,9,11], lead:'square', c:[0,0,3,4,0,5,3,4], m:['0.24.42.','0.24.7..','5.45.42.','4.21.2..','0.24.42.','7.65.4..','5.42.41.','2.4.6.7.']},
    city:{bpm:156, key:45, sc:[0,2,3,5,7,9,10], lead:'square', c:[0,0,5,4,0,3,5,4], m:['0.2.3.2.','0.2.3-..','5.3.2.3.','4-2-1-..','7.5.3.5.','3.2.0-..','5.3.2.0.','4-.4.6.7']},
    alien:{bpm:160, key:40, sc:[0,2,3,5,7,8,10], lead:'sawtooth', c:[0,0,3,4,0,0,5,4], m:['0.0.3.0.','5.0.3.0.','0.0.3.0.','7-5-3-2-','0.0.3.0.','5.0.7.0.','8.7.5.3.','4-4-6-7-']},
    space:{bpm:148, key:50, sc:[0,2,4,6,7,9,11], lead:'triangle', c:[0,1,0,4,0,1,5,4], m:['0-4-7-4-','1-3-5-3-','0-4-7-9-','8-6-4---','7-4-0-4-','8-5-3-5-','7-9-7-5-','4-6-8---']},
    final:{bpm:172, key:43, sc:[0,2,3,5,7,8,11], lead:'square', c:[0,5,3,4,0,5,6,4], m:['0.7.0.7.','5.4.3.2.','3.5.7.5.','4-6-8---','0.7.0.7.','8.7.5.4.','6.5.3.2.','4.4.6.7.']}
  };
  var mus = {name:null, timer:null, step:0, next:0};
  function hz(n){ return 440*Math.pow(2, (n - 69)/12); }
  function deg(tn, d, oct){ var L = tn.sc.length; return tn.key + tn.sc[((d % L) + L) % L] + 12*Math.floor(d/L) + 12*(oct || 0); }
  function tick(){
    var tn = TUNES[mus.name]; if(!tn || !ac) return;
    var spb = 60/tn.bpm/2;
    if(mus.next < ac.currentTime - 0.5) mus.next = ac.currentTime + 0.05;
    while(mus.next < ac.currentTime + 0.25){
      var bar = Math.floor(mus.step/8) % tn.m.length, i = mus.step % 8, ch = tn.m[bar][i], w = Math.max(0, mus.next - ac.currentTime);
      if(ch !== '.' && ch !== '-'){ var len = 1; while(i + len < 8 && tn.m[bar][i + len] === '-') len++; tone(tn.lead, hz(deg(tn, parseInt(ch, 16), 1)), 0, spb*len*0.95, 0.5, w, musicG); }
      if(i % 2 === 0) tone('triangle', hz(deg(tn, tn.c[bar % tn.c.length] + (i === 4 ? 4 : 0), -1)), 0, spb*1.6, 0.8, w, musicG);
      if(i % 4 === 0) tone('sine', 110, 40, 0.12, 0.9, w, musicG); else if(i % 4 === 2) noise(0.07, 0.5, 3000, w, musicG); else noise(0.03, 0.2, 6000, w, musicG);
      mus.step++; mus.next += spb;
    }
  }
  EL.music = function(name, keepName){
    if(name === mus.name && mus.timer) return;
    if(mus.timer){ clearInterval(mus.timer); mus.timer = null; }
    if(!keepName) mus.name = name;
    if(!name || EL.muted || !EL.audio()) return;
    mus.name = name; mus.step = 0; mus.next = ac.currentTime + 0.1; mus.timer = setInterval(tick, 80);
  };
  EL.musicName = function(){ return mus.name; };
})();
