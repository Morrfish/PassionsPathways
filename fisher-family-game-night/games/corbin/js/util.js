// Corbin's Kart Clash - shared helpers: math, merged geometry, saving, sound.
'use strict';
var T = THREE;
var KC = {};   // the game's one namespace
(function(){
  KC.clamp = function(v, a, b){ return v < a ? a : v > b ? b : v; };
  KC.lerp = function(a, b, t){ return a + (b - a)*t; };
  KC.wrapA = function(a){ while(a > Math.PI) a -= 2*Math.PI; while(a < -Math.PI) a += 2*Math.PI; return a; };
  KC.rng = function(seed){ var s = seed >>> 0 || 1; return function(){ s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0)/4294967296; }; };
  KC.debug = /[?&]debug/.test(location.search);
  KC.blocky = /[?&]blocky=1/.test(location.search);   // ?blocky=1: the old look, everything built from simple shapes in code
  KC.reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  KC.touch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

  // ---- saving
  var PRE = 'ffgn-corbin-';
  KC.load = function(k, d){ try{ var v = localStorage.getItem(PRE + k); return v == null ? d : JSON.parse(v); }catch(e){ return d; } };
  KC.save = function(k, v){ try{ localStorage.setItem(PRE + k, JSON.stringify(v)); }catch(e){} };
  KC.del = function(k){ try{ localStorage.removeItem(PRE + k); }catch(e){} };

  // ---- textures
  var loader = new T.TextureLoader(), TEX = {};
  // trackside pictures in tex/ (painted by the owner): take a name out of this list and that spot goes back to the plain look
  KC.TS = ['banner', 'boards', 'signs', 'crowd', 'sky2-day', 'sky2-sunset', 'sky2-snow', 'sky2-space', 'quilt', 'itembox'];
  KC.pic = function(name){ return !KC.blocky && KC.TS.indexOf(name) >= 0; };
  // flat pictures standing in the world: KC.quad collects them while a world is built, KC.quadMeshes turns them into one mesh per picture
  var QUADS = null;
  KC.quadStart = function(){ QUADS = {}; };
  KC.quad = function(file, cx, cy, cz, rx, ry, rz, ux, uy, uz, w, h, u0, v0, u1, v1){
    if(!QUADS || !KC.pic(file)) return false;
    var q = QUADS[file] || (QUADS[file] = {p:[], uv:[], ix:[]}), n = q.p.length/3, a = w/2, b = h/2;
    q.p.push(cx - rx*a - ux*b, cy - ry*a - uy*b, cz - rz*a - uz*b, cx + rx*a - ux*b, cy + ry*a - uy*b, cz + rz*a - uz*b, cx + rx*a + ux*b, cy + ry*a + uy*b, cz + rz*a + uz*b, cx - rx*a + ux*b, cy - ry*a + uy*b, cz - rz*a + uz*b);
    q.uv.push(u0, v0, u1, v0, u1, v1, u0, v1); q.ix.push(n, n + 1, n + 2, n, n + 2, n + 3);
    return true;
  };
  // an upright picture whose face points along the heading ry
  KC.sign = function(file, x, y, z, ry, w, h, u0, v0, u1, v1){ return KC.quad(file, x, y, z, Math.cos(ry), 0, -Math.sin(ry), 0, 1, 0, w, h, u0, v0, u1, v1); };
  KC.quadMeshes = function(group, dim){
    var Q = QUADS; QUADS = null; if(!Q) return;
    Object.keys(Q).forEach(function(f){
      var q = Q[f], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(q.uv, 2)); g.setIndex(q.ix);
      var cut = f === 'crowd' || f === 'quilt', m = new T.Mesh(g, new T.MeshBasicMaterial({map:KC.tex('tex/' + f + '.webp', f === 'crowd'), color:dim ? 0x8a90b4 : 0xffffff, alphaTest:cut ? 0.5 : 0}));
      group.add(m);
    });
  };
  KC.tex = function(path, repeat){
    var t = TEX[path];
    if(!t){ t = TEX[path] = loader.load(path); t.colorSpace = T.SRGBColorSpace; if(repeat !== false){ t.wrapS = t.wrapT = T.RepeatWrapping; } t.anisotropy = 2; }
    return t;
  };
  KC.canvasTex = function(w, h, draw, repeat){
    var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if(repeat){ t.wrapS = t.wrapT = T.RepeatWrapping; } return t;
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
    tor: new T.TorusGeometry(1, 0.25, 6, 14)
  };
  KC.PRIM = PRIM;
  var m4 = new T.Matrix4(), n3 = new T.Matrix3(), v3 = new T.Vector3(), q = new T.Quaternion(), e = new T.Euler(), sc = new T.Vector3(), col = new T.Color();
  function Batch(){ this.pos = []; this.nor = []; this.col = []; this.idx = []; this.n = 0; }
  // add a primitive: size (sx,sy,sz), position, colour, rotation (rx,ry,rz), optional top-radius taper for cylinders
  Batch.prototype.add = function(prim, sx, sy, sz, x, y, z, color, rx, ry, rz){
    var g = typeof prim === 'string' ? PRIM[prim] : prim;
    e.set(rx || 0, ry || 0, rz || 0); q.setFromEuler(e); v3.set(x, y, z); sc.set(sx, sy, sz);
    m4.compose(v3, q, sc); n3.getNormalMatrix(m4);
    if(this.xf){ m4.premultiply(this.xf); n3.getNormalMatrix(m4); }
    var P = g.attributes.position, N = g.attributes.normal, I = g.index, base = this.n, i;
    col.set(color); // sRGB hex -> linear working space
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
  Batch.prototype.sph = function(r, x, y, z, c, sy, sz, lo){ return this.add(lo ? 'sphLo' : 'sph', r, r*(sy || 1), r*(sz || 1), x, y, z, c); };
  Batch.prototype.geometry = function(){
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3));
    g.setIndex(this.n > 65535 ? new T.Uint32BufferAttribute(this.idx, 1) : new T.Uint16BufferAttribute(this.idx, 1));
    g.computeBoundingSphere(); return g;
  };
  var vcMat = null;
  KC.vcMat = function(){ return vcMat || (vcMat = new T.MeshLambertMaterial({vertexColors:true})); };
  Batch.prototype.mesh = function(mat){ return new T.Mesh(this.geometry(), mat || KC.vcMat()); };
  // Add a ready-made model part (see KC.loadModels): pal is one colour per palette entry, mat an optional Matrix4.
  Batch.prototype.addModel = function(part, pal, mat){
    var P = part.pos, N = part.nor, C = part.ci, I = part.idx, base = this.n, n = C.length, i, lin = [];
    for(i = 0; i < pal.length; i++){ col.set(pal[i]); lin.push(col.r, col.g, col.b); }
    if(this.xf){ mat = mat ? mx.copy(mat).premultiply(this.xf) : this.xf; }
    if(mat) n3.getNormalMatrix(mat);
    for(i = 0; i < n; i++){
      v3.set(P[i*3], P[i*3 + 1], P[i*3 + 2]); if(mat) v3.applyMatrix4(mat); this.pos.push(v3.x, v3.y, v3.z);
      v3.set(N[i*3], N[i*3 + 1], N[i*3 + 2]); if(mat) v3.applyMatrix3(n3).normalize(); this.nor.push(v3.x, v3.y, v3.z);
      var c = C[i]*3; this.col.push(lin[c], lin[c + 1], lin[c + 2]);
    }
    for(i = 0; i < I.length; i++) this.idx.push(base + I[i]);
    this.n += n; return this;
  };
  KC.Batch = Batch;
  // Drop a ready-made prop (models/props.json) into a batch: cols fills in its named colours, s/sy/sz scale it.
  // Returns false when there is no such model (file not loaded, or ?blocky=1), so the caller builds it in code instead.
  var mx = new T.Matrix4(), sm4 = new T.Matrix4(), sq = new T.Quaternion(), se = new T.Euler(), sp3 = new T.Vector3(), ss3 = new T.Vector3();
  KC.stamp = function(b, name, cols, x, y, z, ry, s, sy, sz, rx, rz){
    var m = KC.PM[name]; if(!m) return false;
    if(s == null) s = 1;
    se.set(rx || 0, ry || 0, rz || 0); sq.setFromEuler(se); sm4.compose(sp3.set(x || 0, y || 0, z || 0), sq, ss3.set(s, sy == null ? s : sy, sz == null ? s : sz));
    var pal = m.pal.map(function(r){ return r.charAt(0) === '#' ? r : (cols && cols[r]) || m.def[r]; });
    b.addModel(m.parts.m, pal, sm4); return true;
  };

  // ---- the smooth racer and kart models made in Blender (tools/blender -> models/racers.json and models/karts.json).
  // KC.RM[racer id] = {top:[y, r], sh:[x, y, z], reach, pal:[...], parts:{body, armL, armR, own?, hat2?, ..._lo}}.
  // KC.KM[kart number] = {seat, hood, rear, pal:[...], parts:{body, body_lo}}.
  // If a file cannot be loaded its table stays empty and those models are built in code as before.
  KC.RM = {}; KC.KM = {}; KC.PM = {};   // KC.PM[name] = {pal, def:{colour name: default}, parts:{m}}: scenery, items, hats, wheels
  KC.loadModels = function(done){
    var fin = false, left = 3 + KC.TS.length, end = function(){ if(!fin){ fin = true; KC.TS = KC.TS.filter(function(n){ return picOk[n]; }); done(); } }, one = function(){ if(--left <= 0) end(); }, picOk = {};
    function arr(s, Type){ var bin = atob(s), n = bin.length, b = new Uint8Array(n); for(var i = 0; i < n; i++) b[i] = bin.charCodeAt(i); return new Type(b.buffer); }
    function unpack(src){
      var m = {}, k; for(k in src) if(k !== 'parts') m[k] = src[k];
      m.parts = {};
      Object.keys(src.parts).forEach(function(pn){
        var sp = src.parts[pn], p16 = arr(sp.p, Int16Array), n8 = arr(sp.n, Int8Array), pos = new Float32Array(p16.length), nor = new Float32Array(n8.length), i;
        for(i = 0; i < p16.length; i++) pos[i] = p16[i]/(sp.q || 4096);
        for(i = 0; i < n8.length; i++) nor[i] = n8[i]/127;
        m.parts[pn] = {pos:pos, nor:nor, ci:arr(sp.c, Uint8Array), idx:arr(sp.i, Uint16Array), pivot:sp.pivot};
      });
      return m;
    }
    function get(url, key, table, need){
      try{
        fetch(url).then(function(r){ if(!r.ok) throw new Error('no models'); return r.json(); }).then(function(d){
          var out = {};
          Object.keys(d[key]).forEach(function(id){ var m = unpack(d[key][id]); if(need.every(function(n){ return m.parts[n]; })) out[id] = m; });
          KC[table] = out; one();
        }).catch(one);
      }catch(e){ one(); }
    }
    if(KC.blocky){ end(); return; }
    setTimeout(end, 8000);   // never hold the game up for long
    // the trackside pictures: one that is missing (or still loading when time is up) is taken off the list, and that spot keeps the plain look
    KC.TS.forEach(function(n){ var im = new Image(); im.onload = function(){ picOk[n] = im.naturalWidth > 0; one(); }; im.onerror = one; im.src = 'tex/' + n + '.webp'; });
    get('models/racers.json', 'racers', 'RM', ['body', 'armL', 'armR']);
    get('models/karts.json', 'karts', 'KM', ['body']);
    get('models/props.json', 'props', 'PM', ['m']);
  };

  // ---- sound: everything is made in code
  var AC = window.AudioContext || window.webkitAudioContext, ac = null, master = null, musicG = null, noiseBuf = null;
  KC.muted = KC.load('mute', false);
  ['pointerdown', 'keydown', 'touchend'].forEach(function(ev){ window.addEventListener(ev, function(){ KC.gesture = true; }, true); });
  KC.audio = function(){
    if(!AC || !KC.gesture) return null;   // sound may only start after a tap or key press
    if(!ac){
      try{ ac = new AC(); }catch(err){ return null; }
      master = ac.createGain(); master.gain.value = KC.muted ? 0 : 0.5; master.connect(ac.destination);
      musicG = ac.createGain(); musicG.gain.value = 0.16; musicG.connect(master);
      noiseBuf = ac.createBuffer(1, ac.sampleRate*0.5, ac.sampleRate); var d = noiseBuf.getChannelData(0); for(var i = 0; i < d.length; i++) d[i] = Math.random()*2 - 1;
    }
    if(ac.state === 'suspended') ac.resume();
    return ac;
  };
  KC.setMute = function(m){ KC.muted = m; KC.save('mute', m); if(master) master.gain.value = m ? 0 : 0.5; };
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
    click:function(){ tone('square', 660, 880, 0.06, 0.12); },
    beep:function(){ tone('square', 440, 0, 0.18, 0.2); },
    go:function(){ tone('square', 880, 0, 0.45, 0.22); tone('square', 1320, 0, 0.45, 0.1); },
    item:function(){ for(var i = 0; i < 6; i++) tone('square', 500 + i*120, 0, 0.06, 0.1, i*0.06); },
    got:function(){ tone('triangle', 784, 0, 0.1, 0.25); tone('triangle', 1175, 0, 0.18, 0.25, 0.1); },
    boost:function(){ tone('sawtooth', 220, 880, 0.4, 0.16); noise(0.4, 0.15, 1800); },
    mini:function(){ tone('sawtooth', 330, 990, 0.22, 0.13); },
    hop:function(){ tone('sine', 300, 520, 0.09, 0.14); },
    hit:function(){ tone('sawtooth', 300, 60, 0.4, 0.22); noise(0.3, 0.25, 500); },
    boom:function(){ noise(0.6, 0.5, 200); tone('sine', 120, 30, 0.5, 0.4); },
    bump:function(){ noise(0.1, 0.2, 300); },
    throw_:function(){ tone('sine', 500, 1200, 0.18, 0.15); },
    squawk:function(){ tone('sawtooth', 900, 500, 0.12, 0.16); tone('sawtooth', 1100, 600, 0.16, 0.16, 0.12); },
    splat:function(){ noise(0.25, 0.35, 350); tone('sine', 200, 70, 0.2, 0.2); },
    shield:function(){ tone('sine', 600, 1200, 0.3, 0.16); tone('sine', 900, 1800, 0.3, 0.1, 0.05); },
    pop:function(){ noise(0.08, 0.4, 2500); tone('square', 900, 200, 0.08, 0.12); },
    sneeze:function(){ noise(0.5, 0.4, 900); tone('sawtooth', 700, 90, 0.5, 0.2); },
    grow:function(){ tone('square', 200, 600, 0.5, 0.16); },
    lap:function(){ tone('square', 660, 0, 0.1, 0.16); tone('square', 880, 0, 0.1, 0.16, 0.1); tone('square', 1320, 0, 0.2, 0.16, 0.2); },
    finish:function(){ [523, 659, 784, 1047, 784, 1047].forEach(function(f, i){ tone('square', f, 0, 0.16, 0.18, i*0.13); }); },
    lose:function(){ [392, 330, 262].forEach(function(f, i){ tone('triangle', f, 0, 0.25, 0.2, i*0.2); }); },
    coin:function(){ tone('square', 988, 0, 0.06, 0.12); tone('square', 1319, 0, 0.14, 0.12, 0.06); },
    token:function(){ [784, 988, 1175, 1568].forEach(function(f, i){ tone('triangle', f, 0, 0.14, 0.2, i*0.08); }); },
    fall:function(){ tone('sine', 700, 120, 0.7, 0.2); },
    glitch:function(){ for(var i = 0; i < 8; i++) tone('square', 200 + Math.random()*1500, 0, 0.04, 0.1, i*0.04); },
    splash:function(){ noise(0.3, 0.2, 1500); },
    horn0:function(){ tone('square', 392, 0, 0.3, 0.2); tone('square', 494, 0, 0.3, 0.2); },
    horn1:function(){ tone('sawtooth', 660, 330, 0.35, 0.2); },
    horn2:function(){ tone('triangle', 523, 0, 0.12, 0.25); tone('triangle', 659, 0, 0.12, 0.25, 0.13); tone('triangle', 784, 0, 0.2, 0.25, 0.26); },
    horn3:function(){ tone('square', 180, 160, 0.4, 0.22); tone('square', 181, 161, 0.4, 0.15); }
  };
  KC.sfx = function(n){ if(KC.muted || !KC.audio()) return; var f = SFX[n]; if(f) try{ f(); }catch(err){} };

  // engine hum for player 1
  var eng = null;
  KC.engine = function(speed01, on){
    if(!ac || KC.muted || !on){ if(eng){ eng.g.gain.value = 0; } return; }
    if(!eng){ eng = {o:ac.createOscillator(), g:ac.createGain()}; eng.o.type = 'sawtooth'; eng.g.gain.value = 0; var f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; eng.o.connect(f); f.connect(eng.g); eng.g.connect(master); eng.o.start(); }
    eng.o.frequency.value = 55 + 110*speed01; eng.g.gain.value = 0.05 + 0.04*speed01;
  };

  // music: a small looping tune per mood
  var TUNES = {
    menu:{bpm:112, key:48, sc:[0,2,4,5,7,9,11], lead:'triangle', c:[0,3,4,0], m:['0.2.4.7.','5.4.2.4.','6.4.2.1.','0.4.7...']},
    race:{bpm:150, key:45, sc:[0,2,4,5,7,9,11], lead:'square', c:[0,0,3,4,0,5,3,4], m:['0.24.42.','0.24.7..','5.45.42.','4.21.2..','0.24.42.','7.65.4..','5.42.41.','2.4.6.7.']},
    night:{bpm:138, key:43, sc:[0,2,3,5,7,8,10], lead:'square', c:[0,0,5,4,0,3,5,4], m:['0.2.3.2.','0.2.3-..','5.3.2.3.','4-2-1-..','7.5.3.5.','3.2.0-..','5.3.2.0.','4-.4.6.7']},
    space:{bpm:144, key:50, sc:[0,2,4,6,7,9,11], lead:'triangle', c:[0,1,0,4,0,1,5,4], m:['0-4-7-4-','1-3-5-3-','0-4-7-9-','8-6-4---','7-4-0-4-','8-5-3-5-','7-9-7-5-','4-6-8---']},
    snow:{bpm:140, key:53, sc:[0,2,4,5,7,9,11], lead:'triangle', c:[0,4,5,3,0,4,3,4], m:['4.4.4...','4.4.4...','4.7.0.2.','4-......','5.5.5.5.','5.4.4.4.','4.2.2.4.','2-..7...']},
    battle:{bpm:160, key:40, sc:[0,2,3,5,7,8,10], lead:'sawtooth', c:[0,0,3,4,0,0,5,4], m:['0.0.3.0.','5.0.3.0.','0.0.3.0.','7-5-3-2-','0.0.3.0.','5.0.7.0.','8.7.5.3.','4-4-6-7-']}
  };
  var mus = {name:null, timer:null, step:0, next:0};
  KC.musicOn = KC.load('music', true);
  function hz(n){ return 440*Math.pow(2, (n - 69)/12); }
  function deg(tn, d, oct){ var L = tn.sc.length; return tn.key + tn.sc[((d % L) + L) % L] + 12*Math.floor(d/L) + 12*(oct || 0); }
  function tick(){
    var tn = TUNES[mus.name]; if(!tn || !ac) return;
    var spb = 60/tn.bpm/2;
    while(mus.next < ac.currentTime + 0.25){
      var bar = Math.floor(mus.step/8) % tn.m.length, i = mus.step % 8, ch = tn.m[bar][i], w = Math.max(0, mus.next - ac.currentTime);
      if(ch !== '.' && ch !== '-'){ var len = 1; while(i + len < 8 && tn.m[bar][i + len] === '-') len++; tone(tn.lead, hz(deg(tn, parseInt(ch, 16), 1)), 0, spb*len*0.95, 0.5, w, musicG); }
      if(i % 2 === 0) tone('triangle', hz(deg(tn, tn.c[bar % tn.c.length] + (i === 4 ? 4 : 0), -1)), 0, spb*1.6, 0.8, w, musicG);
      if(i % 4 === 0) tone('sine', 110, 40, 0.12, 0.9, w, musicG); else if(i % 4 === 2) noise(0.07, 0.5, 3000, w, musicG); else noise(0.03, 0.2, 6000, w, musicG);
      mus.step++; mus.next += spb;
    }
  }
  KC.music = function(name){
    if(name === mus.name && mus.timer) return;
    if(mus.timer){ clearInterval(mus.timer); mus.timer = null; }
    mus.name = name;
    if(!name || !KC.musicOn || !KC.audio()) return;
    mus.step = 0; mus.next = ac.currentTime + 0.1; mus.timer = setInterval(tick, 80);
  };
  KC.setMusic = function(on){ KC.musicOn = on; KC.save('music', on); var n = mus.name; if(mus.timer){ clearInterval(mus.timer); mus.timer = null; } mus.name = null; if(on) KC.music(n); else mus.name = n; };
})();
