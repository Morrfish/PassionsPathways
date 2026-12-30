// ELI: RUN FOR THE PLANET - one race: runners, rivals, stamina, obstacles, power-ups, the HUD.
'use strict';
(function(){
  var PI = Math.PI, clamp = EL.clamp, lerp = EL.lerp, tmp = {}, tmp2 = {};
  var BEATS = [0, 0.65, 1.3, 1.95], GO = 1.95;

  // ---- particles: one Points object
  // solid: drawn as plain colour that fades out (it shows on a bright track), not as added light. Only the Smash Suit uses it.
  function Particles(n, solid){
    this.cs = solid ? 4 : 3;
    this.n = n; this.pos = new Float32Array(n*3); this.col = new Float32Array(n*this.cs); this.vel = new Float32Array(n*3); this.life = new Float32Array(n); this.max = new Float32Array(n); this.base = new Float32Array(n*3); this.next = 0;
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.pos, 3)); g.setAttribute('color', new T.BufferAttribute(this.col, this.cs));
    var tex = EL.canvasTex(32, 32, function(c){ var gr = c.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(0.5, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 32, 32); });
    this.mesh = new T.Points(g, new T.PointsMaterial({size:solid ? 0.5 : 0.55, map:tex, vertexColors:true, transparent:true, depthWrite:false, blending:solid ? T.NormalBlending : T.AdditiveBlending, sizeAttenuation:true}));
    this.mesh.frustumCulled = false; for(var i = 0; i < n; i++) this.pos[i*3 + 1] = -9999;
  }
  var pc = new T.Color();
  Particles.prototype.emit = function(x, y, z, vx, vy, vz, life, color){
    var i = this.next; this.next = (i + 1) % this.n; var k = i*3;
    this.pos[k] = x; this.pos[k + 1] = y; this.pos[k + 2] = z; this.vel[k] = vx; this.vel[k + 1] = vy; this.vel[k + 2] = vz; this.life[i] = this.max[i] = life;
    pc.set(color); this.base[k] = pc.r; this.base[k + 1] = pc.g; this.base[k + 2] = pc.b;
  };
  Particles.prototype.update = function(dt){
    for(var i = 0; i < this.n; i++){ if(this.life[i] <= 0) continue; var k = i*3; this.life[i] -= dt;
      if(this.life[i] <= 0){ this.pos[k + 1] = -9999; continue; }
      this.pos[k] += this.vel[k]*dt; this.pos[k + 1] += this.vel[k + 1]*dt; this.pos[k + 2] += this.vel[k + 2]*dt; this.vel[k + 1] -= 3*dt;
      var f = this.life[i]/this.max[i];
      if(this.cs === 4){ var c = i*4; this.col[c] = this.base[k]; this.col[c + 1] = this.base[k + 1]; this.col[c + 2] = this.base[k + 2]; this.col[c + 3] = f < 0.5 ? f*2 : 1; }
      else { this.col[k] = this.base[k]*f; this.col[k + 1] = this.base[k + 1]*f; this.col[k + 2] = this.base[k + 2]*f; } }
    this.mesh.geometry.attributes.position.needsUpdate = true; this.mesh.geometry.attributes.color.needsUpdate = true;
  };

  // ---- HUD (one per view)
  function el(tag, cls, parent, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; if(parent) parent.appendChild(e); return e; }
  function makeHud(box, G, r){
    box.innerHTML = '';
    var h = {box:box};
    var tl = el('div', 'h-tl', box);
    h.place = el('div', 'h-place', tl, '1<small>st</small>'); h.lap = el('div', 'h-lap', tl, ''); h.time = el('div', 'h-time', tl, '0.00');
    var tr = el('div', 'h-tr', box);
    h.laces = el('div', 'h-laces', tr, (EL.have('pick-lace') ? '<img src="' + EL.img('pick-lace') + '" alt="">' : '<i></i>') + '<b>0</b>'); h.lacesN = h.laces.querySelector('b');
    h.hearts = el('div', 'h-hearts', tr, '');
    h.prog = el('div', 'h-prog', box, '<div class="h-line"></div>'); h.dots = [];
    G.runners.forEach(function(q){ var d = el('div', 'h-dot' + (q === r ? ' me' : q.human ? ' p2' : q.ch.alien ? ' al' : ''), h.prog); var f = EL.img(q.ch.face || ''); if(f && (q === r || q.boss)) { d.style.backgroundImage = 'url(' + f + ')'; d.classList.add('face'); } h.dots.push(d); });
    var bl = el('div', 'h-bl', box);
    h.smash = !!(r.st && r.st.smash);
    h.stamWrap = el('div', 'h-stam' + (h.smash ? ' sm' : ''), bl, '<span>' + (h.smash ? 'SMASH STAMINA' : 'STAMINA') + '</span><div class="bar"><i></i></div>'); h.stam = h.stamWrap.querySelector('i');
    h.status = el('div', 'h-status', bl, '');
    h.item = el('div', 'h-item', box, '<i class="key"></i>'); h.itemImg = el('img', '', h.item); h.itemImg.alt = ''; h.itemImg.style.display = 'none'; h.itemName = el('span', '', h.item, '');
    h.msg = el('div', 'h-msg', box, ''); h.hint = el('div', 'h-hint', box, '');
    h.shout = el('div', 'h-shout', box, '<img alt=""><div><b></b><span></span></div>'); h.shoutImg = h.shout.querySelector('img'); h.shoutWho = h.shout.querySelector('b'); h.shoutTxt = h.shout.querySelector('span');
    h.beats = el('div', 'h-beats', box, '<div class="lbl">Tap JUMP on every beat!</div><div class="row"><i>3</i><i>2</i><i>1</i><i>GO</i></div>'); h.beatEls = h.beats.querySelectorAll('i');
    h.done = el('div', 'h-done', box, '');
    h.msgT = 0; h.hintT = 0; h.shoutT = 0; h.lastPlace = 0; h.lastItem = -2; h.lastLaces = -1; h.lastStatus = '';
    return h;
  }
  function say(h, text, dur, cls){ h.msg.textContent = text; h.msg.className = 'h-msg on ' + (cls || ''); h.msgT = dur || 1.6; }
  function hint(h, text, dur){ h.hint.textContent = text; h.hint.className = 'h-hint on'; h.hintT = dur || 4.5; }
  function shout(h, face, who, text){ var f = EL.img(face); if(f){ h.shoutImg.src = f; h.shoutImg.style.display = ''; } else h.shoutImg.style.display = 'none'; h.shoutWho.textContent = who; h.shoutTxt.textContent = text; h.shout.className = 'h-shout on'; h.shoutT = 4; }

  // ---- make a race. cfg: {def, mode:'story'|'quick'|'tt'|'endless'|'2p', chars:[id, id2], victory, ease, views:[{cam, hudBox}]}
  EL.Race = function(cfg, scene){
    var G = this, def = cfg.def, i;
    G.cfg = cfg; G.def = def; G.mode = cfg.mode; G.scene = scene; G.time = 0; G.state = 'intro'; G.t = 0; G.ended = false; G.shake = 0; G.slow = null; G.endT = 0;
    var C = G.C = EL.buildCourse(def, {noItems:cfg.mode === 'tt', seed:cfg.mode === 'endless' ? ((Math.random()*1e6) | 0) : 7});
    scene.add(C.group); scene.fog = C.fog; scene.background = C.bg;
    G.baseFog = [C.fog.color.getHex(), C.fog.near, C.fog.far]; G.curFogFar = C.fog.far;
    if(C.gim.event) EL.tex('tex/sky-' + C.gim.event.sky);
    G.fx = new Particles(260); scene.add(G.fx.mesh);
    G.runners = []; G.humans = [];
    var pace = def.pace || 10, ease = cfg.ease || 1;
    G.pace = pace*(cfg.victory ? 1.05 : 1)*ease;
    var ids = [];
    cfg.chars.forEach(function(id, pi){ ids.push({id:id, human:true, pi:pi}); });
    if(cfg.mode !== 'tt' && cfg.mode !== 'endless'){
      var rv = (def.rivals || []).slice(); if(cfg.mode === '2p') rv = rv.slice(0, 5);
      rv.forEach(function(id){ if(cfg.chars.indexOf(id) < 0 || EL.CH[id].alien) ids.push({id:id}); });
    }
    // line up: humans in the middle
    var n = ids.length, order = [], mid = Math.floor(n/2), hum = ids.filter(function(x){ return x.human; }), ais = ids.filter(function(x){ return !x.human; });
    for(i = 0; i < n; i++) order.push(null);
    hum.forEach(function(x, k){ order[clamp(mid - (hum.length > 1 ? 1 : 0) + k*2, 0, n - 1)] = x; });
    var ai = 0; for(i = 0; i < n; i++) if(!order[i]) order[i] = ais[ai++];
    var w0 = C.width(0), gapL = n > 1 ? Math.min(1.35, (w0*2 - 1.6)/(n - 1)) : 0, crewN = 0;
    order.forEach(function(x, k){
      var ch = EL.CH[x.id], look = null, st = null;
      if(x.human){ st = EL.stats(x.id, x.pi); look = st.look; }
      var rig = EL.makeRunner(x.id, {look:look});
      var r = {idx:k, id:x.id, ch:ch, rig:rig, human:!!x.human, pi:x.pi || 0, name:ch.short || ch.name, boss:def.boss === x.id,
        dist:C.loop ? -1.5 : 1.2, lat:(k - (n - 1)/2)*gapL, vlat:0, y:0, vy:0, v:0, stam:100, stamMax:100, sl:0, trip:0, inv:0, fall:0, tired:0, lock:false,
        fx:{rocket:0, shield:0, spring:0, magnet:0, slip:0, frozen:0, jet:0, giant:0, wind:0, start:0, pad:0}, item:-1, laces:0, bonus:0, finished:false, ftime:0, place:0, lap:0, ph:k*1.7, jbuf:0,
        zone:1, push:0, draft:false, kick:false, launch:0, hearts:3, state:'ready', anim:0, taps:[9, 9, 9, 9], scale:1, air:false, shT:0, used:0, trips:0};
      if(x.human){ r.st = st; r.stamMax = r.stam = st.stamMax; }
      else { if(x.id === 'crew'){ crewN++; r.name = 'Crew ' + crewN; }
        r.ai = {f:(ch.f || 0.95) + (x.id === 'crew' ? (crewN - 2)*0.012 : 0), plan:ch.plan || 'even', skill:ch.skill || 0.85, tl:r.lat, lane:r.lat, scanT:0, dec:null, act:null, itemT:0, gimT:4 + k, launch:0.45 + Math.random()*0.45, burst:0}; }
      scene.add(rig.root); G.runners.push(r); if(x.human) G.humans.push(r);
    });
    G.humans.sort(function(a, b){ return a.pi - b.pi; });
    if(G.humans.some(function(r){ return r.st && r.st.smash; })){ G.sfx = new Particles(240, true); G.sfx.mesh.renderOrder = 3; scene.add(G.sfx.mesh); }   // Smash Suit streak and sparks
    G.order = G.runners.slice();
    // ghost for time trial
    if(cfg.mode === 'tt'){ G.rec = []; G.recT = 0; var gd = EL.load('ghost-' + def.id, null); if(gd && gd.d && gd.d.length > 8){ G.ghost = {d:gd.d, rig:EL.makeRunner(cfg.chars[0], {ghost:true}), ph:0}; scene.add(G.ghost.rig.root); } }
    if(C.gim.collapse) G.front = C.gim.collapse.start;
    G.kickDist = Math.max(90, C.total*0.12); if(cfg.mode === 'endless') G.kickDist = -1;
    G.views = [];
    cfg.views.forEach(function(v, k){ var r = G.humans[k]; G.views.push({cam:v.cam, r:r, hud:makeHud(v.box, G, r), cx:0, cy:0, cz:0, init:false, ang:0}); r.view = G.views[k]; });
    G.views.forEach(function(v){ if(v.hud.smash) hint(v.hud, 'SMASH SUIT on: sprint as long as you like!', 5); v.hud.lap.textContent = C.laps > 1 ? 'Lap 1/' + C.laps : ''; if(G.mode === 'endless'){ v.hud.prog.style.display = 'none'; v.hud.place.style.display = 'none'; } if(G.mode === 'tt') v.hud.place.style.display = 'none'; });
    G.hintI = 0; G.shoutDone = {}; G.evDone = false; G.stormOn = false; G.stormDir = 1;
    for(i = 0; i < G.runners.length; i++) place(G, G.runners[i], 0, 1);
  };
  var RP = EL.Race.prototype;

  RP.dispose = function(){
    var G = this, sc = G.scene;
    sc.remove(G.C.group); sc.remove(G.fx.mesh); if(G.sfx){ sc.remove(G.sfx.mesh); G.sfx.mesh.geometry.dispose(); G.sfx.mesh.material.dispose(); } G.runners.forEach(function(r){ sc.remove(r.rig.root); }); if(G.ghost) sc.remove(G.ghost.rig.root);
    var free = function(rig){ if(rig && rig.p && rig.p.dispose) rig.p.dispose(); else if(rig && rig.mixer) rig.mixer.stopAllAction(); };   // the Blender models own a palette texture and a material each
    G.runners.forEach(function(r){ free(r.rig); }); if(G.ghost) free(G.ghost.rig); (G.C.fans || []).forEach(function(f){ free(f.rig); }); (G.C.joggers || []).forEach(function(j){ free(j.rig); });
    G.C.dispose(); G.fx.mesh.geometry.dispose(); sc.fog = null;
  };

  function lapOf(G, r){ return G.C.loop ? clamp(Math.floor(r.dist/G.C.len), 0, G.C.laps - 1) : 0; }
  function grav(G, r){ var lg = G.C.gim.lapGravity; return lg ? lg[Math.min(r.lap, lg.length - 1)] : G.C.gravity; }

  // put the runner's model where the runner is and pose it
  function place(G, r, dt, k){
    var C = G.C, rig = r.rig; C.at(r.dist, r.lat, tmp);
    var fy = r.fall > 0 ? -(0.75 - r.fall)*(0.75 - r.fall)*22 : 0;
    rig.root.position.set(tmp.x, tmp.y + r.y + fy, tmp.z); rig.root.rotation.y = tmp.h - r.vlat*0.035;
    r.wx = tmp.x; r.wy = tmp.y; r.wz = tmp.z; r.wh = tmp.h;
    if(rig.shadow){ rig.shadow.position.y = 0.05 - r.y; rig.shadow.visible = r.fall <= 0 && !C.isGap(r.dist); var ss = 1/(1 + r.y*0.25); rig.shadow.scale.x = rig.shadow.scale.z = (rig.kind === 'skitter' ? 0.6 : 0.42)*ss*r.scale; }
    var st = r.state, amt = clamp((r.v - 8)/6, 0, 1);
    if(st === 'run'){ r.ph += dt*r.v/(rig.stride*(1 + amt*0.35))*PI*0.95; }
    rig.pose(st, r.ph, G.time + r.idx, amt, k || clamp(dt*16, 0, 1));
    var sc = r.fx.giant > 0 ? 1.8 : 1; r.scale += (sc - r.scale)*clamp(dt*6, 0, 1); rig.g.scale.setScalar(rig.baseScale*r.scale);
    if(r.fx.shield > 0 || r.bub){ if(!r.bub){ r.bub = new T.Mesh(EL.GEO.sph, new T.MeshBasicMaterial({color:0x9fe8ff, transparent:true, opacity:0.28, depthWrite:false})); rig.root.add(r.bub); } var bh = (rig.h || (rig.look && rig.look.h) || 1.6)*r.scale; r.bub.scale.setScalar(bh*0.56 + 0.22); r.bub.position.y = bh*0.5; r.bub.visible = r.fx.shield > 0; }   // a bubble the size of whoever is in it
    if(r.fx.frozen > 0 || r.ice){ if(!r.ice){ r.ice = new T.Sprite(EL.spriteMat('pu-7', '#8ad8ff')); r.ice.scale.set(0.8, 0.7, 1); r.ice.position.y = 2.5; rig.root.add(r.ice); } r.ice.visible = r.fx.frozen > 0; }
  }

  // ---- what a power-up does
  function useItem(G, r){
    if(r.item < 0 || r.finished || G.state !== 'run') return;
    var id = EL.PU[r.item].id, C = G.C, h = r.view && r.view.hud, flame = r.st && r.st.perk.flame ? 1.4 : 1, i, o;
    r.item = -1; r.used++; if(r.human) EL.padFx(r.pi, 'use');
    if(id === 'rocket'){ r.fx.rocket = 3*flame; EL.sfx('boost'); }
    else if(id === 'juice'){ r.stam = r.stamMax; r.tired = 0; r.lock = false; EL.sfx('cup'); }
    else if(id === 'bubble'){ r.fx.shield = 25; EL.sfx('shield'); }
    else if(id === 'spring'){ r.fx.spring = 12; EL.sfx('jump'); }
    else if(id === 'magnet'){ r.fx.magnet = 12; EL.sfx('shield'); }
    else if(id === 'slip'){ r.fx.slip = 9; EL.sfx('wind'); }
    else if(id === 'whistle'){ EL.sfx('whistle'); var nHit = 0; for(i = 0; i < G.runners.length; i++){ o = G.runners[i]; if(o !== r && !o.finished && o.dist > r.dist && o.dist < r.dist + 90){ o.fx.frozen = o.human ? 2 : 3.2; nHit++; if(o.view) say(o.view.hud, 'Frozen by a whistle!', 1.4, 'bad'); } } if(h) say(h, nHit ? 'Froze ' + nHit + (nHit > 1 ? ' runners!' : ' runner!') : 'Nobody ahead!', 1.3); }
    else if(id === 'banana'){ C.ob('banana', r.dist - 1.6, r.lat, {owner:r, mv:{kind:'life', life:30}}); EL.sfx('banana'); }
    else if(id === 'jet'){ r.fx.jet = 4.5; r.sl = 0; EL.sfx('jet'); }
    else if(id === 'giant'){ r.fx.giant = 6.5; EL.sfx('grow'); }
    else if(id === 'wind'){ r.fx.wind = 1; EL.sfx('shield'); }
    else if(id === 'slowmo'){ G.slow = {t:4.5, by:r}; EL.sfx('slow'); }
    if(h && id !== 'whistle') say(h, EL.PU.filter(function(p){ return p.id === id; })[0].name + '!', 1.2);
  }
  function giveItem(G, r){
    if(r.item >= 0) return;
    var ahead = r.place <= 2, pool = ahead ? [2, 4, 7, 10, 1, 3, 5, 0] : [0, 0, 8, 9, 6, 11, 5, 1, 3, 2, 6, 8];
    if(G.mode === 'tt' || G.mode === 'endless') pool = [0, 1, 2, 3, 4, 8, 9, 10, 5];
    if(!r.human) pool = [0, 7, 6, 2];
    r.item = pool[(Math.random()*pool.length) | 0];
    if(r.human){ EL.sfx('box'); EL.padFx(r.pi, 'item', 'You got ' + EL.PU[r.item].name + '!'); if(r.view) hint(r.view.hud, EL.PU[r.item].name + ': ' + EL.PU[r.item].tip, 2.5); } else r.ai.itemT = 1 + Math.random()*4;
  }
  // a runner hits something. Returns true if the runner really went down.
  function trip(G, r, ob, how){
    if(r.inv > 0 || r.fx.jet > 0 || r.finished) return false;
    var h = r.view && r.view.hud;
    if(r.fx.giant > 0 && ob){ smash(G, ob); EL.sfx('pop'); return false; }
    if(r.fx.shield > 0){ r.fx.shield = 0; r.inv = 1.2; EL.sfx('pop'); if(h) say(h, 'Shield saved you!', 1.2); return false; }
    if(r.fx.wind > 0){ r.fx.wind = 0; r.inv = 1.4; EL.sfx('shield'); if(h) say(h, 'Second Wind!', 1.2); return false; }
    r.trip = r.human ? 0.85 : 0.75; r.v *= 0.35; r.inv = 1.7; r.sl = 0; r.trips++;
    if(r.human){ EL.sfx(how === 'splash' ? 'splash' : 'trip'); EL.padFx(r.pi, 'trip'); if(!EL.reduced) G.shake = Math.max(G.shake, 0.25); if(G.mode === 'endless'){ r.hearts--; if(h) say(h, r.hearts > 0 ? 'Ouch!' : 'Out of hearts!', 1.2, 'bad'); } else if(h) say(h, how === 'splash' ? 'SPLASH!' : pick(['Oof!', 'Ouch!', 'Whoops!']), 0.9, 'bad'); }
    burst(G, r, how === 'splash' ? 0x8ad0ff : 0xffe0a0, 10);
    return true;
  }
  function pick(a){ return a[(Math.random()*a.length) | 0]; }
  function smash(G, ob){ if(ob.d.flat || ob.type === 'jogger' || ob.mode === 'zone') return; ob.on = false; ob.mesh.visible = false; ob.gone = true; G.C.at(ob.s, ob.lat, tmp2); for(var i = 0; i < 12; i++) G.fx.emit(tmp2.x, tmp2.y + 0.8, tmp2.z, (Math.random() - 0.5)*8, Math.random()*6, (Math.random() - 0.5)*8, 0.7, 0xffc878); }
  function burst(G, r, color, n){ for(var i = 0; i < n; i++) G.fx.emit(r.wx, r.wy + 0.6 + r.y, r.wz, (Math.random() - 0.5)*5, 1 + Math.random()*4, (Math.random() - 0.5)*5, 0.6, color); }

  // ---- rivals: where to steer, when to jump or slide
  var ctl = {steer:0, sprint:false, jump:false, slide:false, use:false};
  function think(G, r, dt, auto){
    var C = G.C, a = r.ai || (r.auto || (r.auto = {tl:r.lat, lane:0, scanT:0, dec:null, act:null, skill:0.97, itemT:0})), obs = C.obs, i, o, d;
    ctl.steer = 0; ctl.sprint = false; ctl.jump = false; ctl.slide = false; ctl.use = false;
    var w = C.width(r.dist) - 0.5, look = r.v*1.15 + 5, s = C.loop ? ((r.dist % C.len) + C.len) % C.len : r.dist;
    a.scanT -= dt;
    if(a.scanT <= 0){
      a.scanT = 0.1; var best = null, bd = 1e9;
      for(i = 0; i < obs.length; i++){
        o = obs[i]; if(!o.on || o.mode === 'fx' || (o.lap >= 0 && o.lap !== r.lap) || o.owner === r) continue;
        d = o.s - s; if(C.loop && d < -C.len/2) d += C.len;
        if(d < -o.l || d > look + (o.mv && o.mv.kind === 'roll' ? 30 : 0)) continue;
        if(o.mode === 'zone'){ if(o.d.kind === 'boost') continue; if(r.id === 'skitter' && o.d.kind === 'sand') continue; if(r.id === 'glacia' && o.d.kind === 'crack') continue; }
        if(Math.abs(r.lat - o.lat) > o.w + 0.6) continue;
        if(d < bd){ bd = d; best = o; }
      }
      if(best){
        if(!a.dec || a.dec.o !== best){ var ok = Math.random() < a.skill || r.id === 'vex' || auto; a.dec = {o:best, ok:ok, side:0};
          var m = best.mode, full = best.w >= w - 0.3;
          if(m === 'block' || m === 'bump' || m === 'zone' || m === 'peel' || ((m === 'jump' || m === 'pit') && !full && best.w < 1.3 && Math.random() < 0.5) || (!ok && !full)){
            var L = best.lat - best.w - 0.85, R = best.lat + best.w + 0.85, canL = L > -w, canR = R < w;
            if(canL || canR){ a.dec.side = (canL && canR) ? (Math.abs(r.lat - L) < Math.abs(r.lat - R) ? L : R) : (canL ? L : R); if(m === 'block' || m === 'bump' || m === 'zone' || m === 'peel') a.dec.ok = true; }
          }
        }
        var dc = a.dec; o = dc.o; a.act = null;
        if(dc.side){ a.tl = dc.side; if(o.mv && (o.mv.kind === 'cross' || o.mv.kind === 'drive')){ a.tl = o.lat > 0 ? Math.max(-w, o.lat - o.w - 1.6) : Math.min(w, o.lat + o.w + 1.6); } }
        else if(dc.ok){ if(o.mode === 'jump' || o.mode === 'pit') a.act = {k:'jump', o:o}; else if(o.mode === 'slide') a.act = {k:'slide', o:o}; }
      } else { a.dec = null; a.act = null;
        // drift back to a comfortable line: a little toward the inside of curves
        var cv = C.curv(r.dist + 12); a.tl = clamp(a.lane*0.6 + (cv > 0.004 ? -w*0.45 : cv < -0.004 ? w*0.45 : 0), -w, w); }
      // step out from behind slower runners
      for(i = 0; i < G.runners.length; i++){ var q = G.runners[i]; if(q === r) continue; d = q.dist - r.dist; if(d > 0.4 && d < 3.5 && Math.abs(q.lat - r.lat) < 0.8 && q.v < r.v + 0.3 && !a.dec){ a.tl = clamp(r.lat + (r.lat > q.lat || q.lat > w - 1 ? 1.4 : -1.4), -w, w); break; } }
    }
    if(a.act){ o = a.act.o; d = o.s - s; if(C.loop && d < -C.len/2) d += C.len;
      var g = grav(G, r), tAir = 2*9.2/g;
      if(a.act.k === 'jump'){ var lead = Math.min(r.v*tAir*0.45, r.v*0.3 + 0.4) + o.l*0.5; if(d - o.l <= lead && d > -o.l) ctl.jump = true; }
      else if(d - o.l <= r.v*0.22 + 0.3 && d > -o.l) ctl.slide = true; }
    // gaps
    if(r.y <= 0.02){ var la = r.v*(grav(G, r) < 15 ? 0.2 : 0.12) + 0.7; if(C.isGap(r.dist + la) && !C.isGap(r.dist)) ctl.jump = Math.random() < (auto ? 1 : 0.985); }
    ctl.steer = clamp((a.tl - r.lat)*1.4, -1, 1);
    if(auto){ var left = C.total - r.dist; ctl.sprint = (r.kick && r.stam > 3) || (r.stam > r.stamMax*0.55 && !r.lock) || (r.sprinting && r.stam > r.stamMax*0.15); r.sprinting = ctl.sprint; if(r.item >= 0) ctl.use = true; }
    return ctl;
  }
  function planK(plan, p, idx){
    if(plan === 'front') return 1.055 - 0.1*p;
    if(plan === 'kick') return p < 0.8 ? 0.975 : 0.975 + (p - 0.8)*0.6;
    if(plan === 'wild') return 1 + 0.045*Math.sin(p*22 + idx*2);
    return p > 0.88 ? 1.03 : 1;
  }

  // ---- one step of one runner
  function step(G, r, dt, inp){
    var C = G.C, fx = r.fx, st = r.st, human = r.human, h = r.view && r.view.hud, i, o, d, k;
    var s = C.loop ? ((r.dist % C.len) + C.len) % C.len : r.dist;
    for(k in fx) if(fx[k] > 0 && k !== 'wind') fx[k] -= dt;
    if(r.inv > 0) r.inv -= dt; if(r.jbuf > 0) r.jbuf -= dt;
    // falling into a gap
    if(r.fall > 0){ r.fall -= dt; if(r.fall <= 0){ r.dist = C.gapEnd(r.dist) + 2.5 + (r.dist - s); r.v = 4; r.y = 0; r.vy = 0; r.inv = 1.5; r.trip = 0.3; } r.state = 'trip'; return; }
    var slope = C.slope(r.dist), w = C.width(r.dist) - 0.4, g = grav(G, r), grounded = r.y <= 0.001 && fx.jet <= 0;
    // --- zones and obstacles
    var zone = 1, push = 0, obs = C.obs, hitR = 0.38*r.scale;
    if(fx.jet <= 0){
      for(i = 0; i < obs.length; i++){
        o = obs[i]; if(!o.on) continue;
        d = o.s - s; if(C.loop){ if(d < -C.len/2) d += C.len; else if(d > C.len/2) d -= C.len; }
        if(d > o.l + 0.5 || d < -o.l - 0.5) continue;
        if(o.lap >= 0 && o.lap !== r.lap) continue;
        if(Math.abs(r.lat - o.lat) > o.w + hitR) continue;
        var m = o.mode;
        if(m === 'fx'){ if(o.type === 'pigeons' && !o.fly){ o.fly = 1; if(human) EL.sfx('wind'); } continue; }
        if(m === 'zone'){ if(r.y > 0.3) continue; var kd = o.d.kind;
          if(kd === 'boost'){ if(fx.pad <= 0 && human) EL.sfx('boost'); fx.pad = 1.5*(st && st.perk.flame ? 1.4 : 1); }
          else if(kd === 'belt'){ push += o.push; }
          else { var sl = o.d.slow; if(st && ((kd === 'mud' && st.perk.mud) || (kd === 'sand' && st.perk.sand) || (kd === 'crack' && st.perk.ice))) sl = 0.95; if(r.id === 'skitter' && kd === 'sand') sl = 1; if(r.id === 'glacia' && kd === 'crack') sl = 1; if(fx.giant > 0) sl = 1; zone = Math.min(zone, sl); if(human && r.zone === 1 && sl < 0.9){ EL.sfx(kd === 'mud' ? 'splash' : 'bump'); if(kd === 'beam' && h) say(h, 'Caught in a beam!', 1, 'bad'); } }
          continue; }
        if(Math.abs(d) > o.l + 0.25) continue;
        if(m === 'jump'){ if(r.y > o.h) continue; if(r.id === 'vex' && r.ai.burst > 0) continue; trip(G, r, o); }
        else if(m === 'slide'){ if(r.sl > 0) continue; if(r.y > 2.4) continue; trip(G, r, o); }
        else if(m === 'pit'){ if(r.y > 0.12) continue; if(Math.abs(d) > o.l - 0.3 || Math.abs(r.lat - o.lat) > o.w - 0.1) continue; trip(G, r, o, o.d.splash ? 'splash' : ''); }
        else if(m === 'block'){ if(r.y > o.top) continue; trip(G, r, o); }
        else if(m === 'peel'){ if(o.owner === r || r.y > 0.3) continue; if(trip(G, r, o) && o.owner && o.owner.view) say(o.owner.view.hud, r.name + ' slipped on your peel!', 1.4); C.removeOb(o); }
        else if(m === 'bump'){ if(r.y > o.top) continue; if(fx.giant > 0){ if(o.type !== 'jogger') smash(G, o); continue; }
          if(r.inv <= 0){ r.v = Math.min(r.v, o.sp ? o.sp*0.95 : r.v*0.6); r.vlat += (r.lat >= o.lat ? 5 : -5); r.inv = 0.35; if(human){ EL.sfx('bump'); if(h && o.type === 'jogger') say(h, pick(['Excuse me!', 'Coming through!', 'Sorry!']), 0.7); } if(o.type === 'cone') o.mesh.rotation.z = 1.4; } }
      }
    }
    if(human && zone < 0.9 && r.zone >= 0.9 && Math.random() < 0.5) burst(G, r, 0xb89060, 5);
    r.zone = zone;
    // --- sprint, stamina
    var sprint = inp.sprint && !r.lock && r.trip <= 0 && r.stam > 0, top, target;
    r.kick = G.kickDist > 0 && (C.total - r.dist) < G.kickDist && !r.finished;
    r.draft = false;
    if(human){
      top = st.top; if(G.mode === 'endless') top += Math.min(3.2, r.dist*0.0007);
      // drafting: right behind another runner
      if(fx.slip > 0) r.draft = true; else for(i = 0; i < G.runners.length; i++){ o = G.runners[i]; if(o === r) continue; d = o.dist - r.dist; if(d > 1 && d < 7.5 && Math.abs(o.lat - r.lat) < 1.1 && o.v > 5){ r.draft = true; break; } }
      if(!r.draft && C.joggers){ for(i = 0; i < C.joggers.length; i++){ o = C.joggers[i]; d = o.s - s; if(d > 1 && d < 6 && Math.abs(o.lat - r.lat) < 1){ r.draft = true; break; } } }
      var climb = C.gim.climb, stairs = slope > 0.1;
      if(st.smash){ r.stam = r.stamMax; r.lock = false; r.tired = 0; }   // the Smash Suit: never out of breath
      else if(sprint){ var dr = 19*(r.draft ? 0.5 : 1)*(r.kick ? 0.6 : 1)*(climb && stairs ? 1.25 : 1); if(fx.slip > 0 || fx.rocket > 0) dr = 0; r.stam -= dr*dt; if(r.stam <= 0){ r.stam = 0; r.tired = 2.2; r.lock = true; if(h) say(h, 'Out of breath!', 1.1, 'bad'); } }
      else { r.stam = Math.min(r.stamMax, r.stam + (8.5 + (r.draft ? 5 : 0))*(climb ? (stairs ? 0.55 : 2.4) : 1)*(r.tired > 0 ? 0.6 : 1)*dt); }
      if(r.lock && r.stam > r.stamMax*0.22) r.lock = false;
      if(r.tired > 0) r.tired -= dt;
      target = top*(sprint ? 1.28 + (r.kick ? 0.05 + st.kick*0.035 : 0) : 1)*(r.tired > 0 ? 0.84 : 1)*(r.draft ? 1.03 : 1);
    } else {
      var a = r.ai, p = clamp(r.dist/C.total, 0, 1), lead = G.humans[0], gap, hb = -1e9;
      for(i = 0; i < G.humans.length; i++) if(G.humans[i].dist > hb){ hb = G.humans[i].dist; lead = G.humans[i]; }
      gap = r.dist - lead.dist;
      var rub = gap > 18 ? 1 - Math.min(0.08, (gap - 18)*0.0025) : gap < -25 ? 1 + Math.min(0.05, (-gap - 25)*0.0015) : 1;
      if(lead.finished) rub = 1;
      target = G.pace*a.f*planK(a.plan, p, r.idx)*rub;
      sprint = planK(a.plan, p, r.idx) > 1.02;
      if(a.burst > 0){ a.burst -= dt; target *= 1.22; }
    }
    if(slope > 0.02) target *= 1 - slope*0.62; else if(slope < -0.02) target *= 1 + Math.min(0.08, -slope*0.3);
    target *= zone;
    if(fx.rocket > 0) target = Math.max(target, (human ? st.top : G.pace)*1.55);
    if(fx.pad > 0) target *= 1.32;
    if(fx.start > 0) target *= 1.18;
    if(fx.jet > 0) target = Math.max(target, (human ? st.top : G.pace)*1.4);
    if(fx.giant > 0) target *= 1.1;
    if(fx.frozen > 0) target *= 0.5;
    if(C.gim.train && r.dist > C.gim.train[0] && r.dist < C.gim.train[1]) target += 2.4;
    if(G.slow && G.slow.by !== r) target *= 0.55;
    if(r.sl > 0) target *= 0.97;
    if(r.trip > 0){ r.trip -= dt; target = 1.5; }
    var acc = target > r.v ? (human ? 1.5 + st.accel*0.28 : 1.9) : 2.6;
    r.v += (target - r.v)*clamp(acc*dt, 0, 1);
    // --- steering
    var latMax = human ? 6.2 + st.accel*0.3 : 5.6, kk = 13;
    var slip = C.slip; if((st && st.perk.ice) || r.id === 'glacia') slip = 0;
    if(slip) kk *= 1 - slip*0.82;
    if(r.y > 0.05 && !(st && st.perk.moon)) kk *= g < 15 ? 0.45 : 0.6;
    if(r.trip > 0) kk *= 0.2;
    r.vlat += (inp.steer*latMax*(r.sl > 0 ? 0.6 : 1) - r.vlat)*clamp(kk*dt, 0, 1);
    var wind = 0; if(G.stormI > 0.05) wind = G.stormDir*2.6*G.stormI*((st && st.perk.sand) ? 0.35 : 1)*(human ? 1 : 0.5);
    r.lat += (r.vlat + push + wind)*dt;
    if(r.lat > w){ r.lat = w; if(r.vlat > 0) r.vlat = 0; } else if(r.lat < -w){ r.lat = -w; if(r.vlat < 0) r.vlat = 0; }
    // --- jump and slide
    if(inp.jump) r.jbuf = 0.14;
    if(r.jbuf > 0 && grounded && r.trip <= 0){ r.jbuf = 0; r.sl = 0; var jv = human ? st.jumpV : 9.2; if(fx.spring > 0) jv *= 1.42; if(g < 15) jv *= 0.9; r.vy = jv; r.y = 0.002; if(human) EL.sfx('jump'); }
    if(inp.slide && grounded && r.sl <= 0 && r.trip <= 0){ r.sl = 0.8; if(human) EL.sfx('slide'); }
    if(inp.slide && !grounded && fx.jet <= 0) r.vy -= 30*dt;   // slide in the air = drop faster
    if(r.sl > 0) r.sl -= dt;
    if(fx.jet > 0){ r.y += (3.4 - r.y)*clamp(dt*5, 0, 1); r.vy = 0; if(Math.random() < 0.5) G.fx.emit(r.wx, r.wy + r.y + 0.6, r.wz, (Math.random() - 0.5)*2, -5, (Math.random() - 0.5)*2, 0.4, 0xffa030); }
    else if(r.y > 0 || r.vy > 0){ r.y += r.vy*dt; r.vy -= g*dt; if(r.y <= 0){ r.y = 0; r.vy = 0; if(human && fx.giant > 0){ EL.sfx('stomp'); if(!EL.reduced) G.shake = 0.3; } } }
    // --- forward
    var cvf = clamp(1 + r.lat*C.curv(r.dist), 0.8, 1.25);
    r.dist += r.v*dt/cvf;
    // --- gaps
    if(r.y <= 0.02 && fx.jet <= 0 && C.isGap(r.dist - 0.55) && C.isGap(r.dist + 0.55) && !r.finished){
      if(fx.wind > 0 || fx.shield > 0){ if(fx.shield > 0) fx.shield = 0; else fx.wind = 0; r.vy = 9; r.y = 0.01; if(h) say(h, 'Saved!', 1); EL.sfx('shield'); }
      else { r.fall = 0.75; r.trips++; if(human){ EL.sfx('trip'); EL.padFx(r.pi, 'trip'); if(h) say(h, pick(['Missed it!', 'Whoa!', 'Mind the gap!']), 1, 'bad'); if(G.mode === 'endless') r.hearts--; } }
    }
    // --- laps
    if(C.loop){ var lp = lapOf(G, r); if(lp !== r.lap && r.dist < C.total){ r.lap = lp; if(human){ EL.sfx('lap'); C.resetLaces(); C.picks.forEach(function(pk2){ if(!pk2.alive){ pk2.alive = true; pk2.sp.visible = true; } }); if(h){ h.lap.textContent = 'Lap ' + (lp + 1) + '/' + C.laps; say(h, C.gim.lapMsg && C.gim.lapMsg[lp] ? C.gim.lapMsg[lp] : (lp === C.laps - 1 ? 'FINAL LAP!' : 'Lap ' + (lp + 1)), 2.4); } } } }
    // --- state for the animation
    r.state = r.trip > 0 ? 'trip' : fx.jet > 0 ? 'fly' : r.sl > 0 ? 'slide' : r.y > 0.05 ? 'jump' : 'run';
    r.air = r.y > 0.05;
    // --- things only people pick up
    if(human){
      var L = C.lace, mag = fx.magnet > 0 ? 7 : (st.perk.glow ? 2.1 : 1.15)*(r.scale > 1.2 ? 1.6 : 1), n = L.length;
      // laces are sorted by s: only look near the runner
      var lo = 0, hi = n - 1, ss = s - mag - 1; while(lo < hi){ var md = (lo + hi) >> 1; if(L[md].s < ss) lo = md + 1; else hi = md; }
      for(i = lo; i < n; i++){ var l = L[i]; if(l.s > s + mag + 1) break; if(!l.alive) continue; if(Math.abs(l.lat - r.lat) < mag && (fx.magnet > 0 || Math.abs(l.y - 0.9 - r.y) < 1.5)){ C.takeLace(l); r.laces++; EL.sfx('lace'); G.fx.emit(l.x, l.yw, l.z, 0, 3, 0, 0.35, 0xffe060); } }
      var P = C.picks;
      for(i = 0; i < P.length; i++){ var pk2 = P[i]; if(!pk2.alive) continue; d = pk2.s - s; if(d > 1.3 || d < -1.3 || Math.abs(pk2.lat - r.lat) > 1.2 || r.y > 2.6) continue;
        if(pk2.type === 'box'){ if(r.item >= 0) continue; giveItem(G, r); }
        else if(pk2.type === 'cup'){ r.stam = Math.min(r.stamMax, r.stam + r.stamMax*0.4); r.tired = 0; r.lock = false; EL.sfx('cup'); if(h) say(h, 'Water! +Stamina', 0.9); }
        else if(pk2.type === 'star'){ r.laces += 5; fx.pad = Math.max(fx.pad, 0.8); EL.sfx('buy'); if(h) say(h, '+5 laces!', 0.8); }
        else if(pk2.type === 'crystal'){ r.laces += 3; EL.sfx('lace'); EL.sfx('shield'); }
        pk2.alive = false; pk2.sp.visible = false; burst(G, r, 0xffffff, 6); }
      if(inp.use) useItem(G, r);
      // sideline shouts and hints
      var sh = C.shouts; for(i = 0; i < sh.length; i++){ var q = sh[i]; if(!G.shoutDone[i + '-' + r.pi + '-' + r.lap] && s > q.s - 14 && s < q.s + 2){ G.shoutDone[i + '-' + r.pi + '-' + r.lap] = 1; var txt = q.text; if(!q.fam && r.id !== 'eli') txt = txt.replace(/Eli/g, r.name); else if(q.fam && r.id !== 'eli') txt = txt.replace('ELI', r.name.toUpperCase()); if(h && G.state === 'run'){ shout(h, q.face, q.who, txt); EL.sfx('talk'); } } }
      if(C.hints && G.mode === 'story' && r.pi === 0 && G.hintI < C.hints.length && r.dist > C.hints[G.hintI].s){ if(h) hint(h, C.hints[G.hintI].t, 5); G.hintI++; }
      // trail and dust
      r.shT -= dt; if(r.shT <= 0 && r.v > 6 && r.y < 0.1){ r.shT = 0.045; var tc = st.trail; if(tc){ G.fx.emit(r.wx + (Math.random() - 0.5)*0.3, r.wy + 0.15, r.wz + (Math.random() - 0.5)*0.3, 0, 0.6, 0, 0.55, tc[(Math.random()*tc.length) | 0]); } if(sprint && Math.random() < 0.5) G.fx.emit(r.wx, r.wy + 0.1, r.wz, (Math.random() - 0.5), 1, (Math.random() - 0.5), 0.4, 0xd8c8a8); }
      if(fx.rocket > 0 || fx.pad > 0) G.fx.emit(r.wx, r.wy + 0.2 + r.y, r.wz, (Math.random() - 0.5)*2, 1, (Math.random() - 0.5)*2, 0.35, 0xff8020);
      // the Smash Suit: a green streak behind the runner, and purple sparks from every step
      if(st.smash && G.sfx && G.state === 'run' && !r.finished){
        var sx = Math.sin(r.wh), sz = Math.cos(r.wh);
        r.smT = (r.smT || 0) - dt;
        if(r.smT <= 0 && r.v > 5){ r.smT = 0.03; for(i = 0; i < 2; i++){ var sb = 0.3 + Math.random()*0.5, sy = 0.3 + Math.random()*1.05;
          G.sfx.emit(r.wx - sx*sb + (Math.random() - 0.5)*0.4, r.wy + r.y + sy, r.wz - sz*sb + (Math.random() - 0.5)*0.4, -sx*2.2, 0.9, -sz*2.2, 0.55, Math.random() < 0.6 ? 0x3ddc4a : 0x8dff5a); } }
        var fs = Math.floor(r.ph/PI);
        if(fs !== r.smStep){ r.smStep = fs; if(r.y < 0.05 && r.state === 'run' && r.v > 4){ var side = (fs & 1) ? 0.16 : -0.16;
          for(i = 0; i < 5; i++) G.sfx.emit(r.wx + sz*side, r.wy + 0.12, r.wz - sx*side, (Math.random() - 0.5)*4.5 - sx*1.5, 1.6 + Math.random()*2.6, (Math.random() - 0.5)*4.5 - sz*1.5, 0.42, Math.random() < 0.6 ? 0x8a2ff7 : 0xc07bff); } }
      }
    } else {
      // rivals: gift boxes and special moves
      var a2 = r.ai;
      if(r.item < 0 && C.picks.length){ for(i = 0; i < C.picks.length; i++){ var pb = C.picks[i]; if(pb.type !== 'box' || !pb.alive) continue; d = pb.s - s; if(d < 1.2 && d > -1.2 && Math.abs(pb.lat - r.lat) < 1.1 && Math.random() < 0.5){ giveItem(G, r); pb.alive = false; pb.sp.visible = false; pb.back = 6; break; } } }
      if(r.item >= 0){ a2.itemT -= dt; if(a2.itemT <= 0) useItem(G, r); }
      a2.gimT -= dt;
      if(a2.gimT <= 0 && G.state === 'run'){
        var hm = G.humans[0], behind = r.dist - hm.dist;
        if(r.id === 'thudd' || (r.id === 'zoom' && r.lap >= 2)){ a2.gimT = r.id === 'zoom' ? 6 : 6.5 + Math.random()*3; if(behind > 4 && behind < 70 && r.y < 0.1){ var wv = C.width(r.dist); C.ob('shock', s - 2, 0, {w:wv, lap:-1, mv:{kind:'back', sp:7, life:6}}); EL.sfx('stomp'); if(!EL.reduced && behind < 40) G.shake = 0.4; if(hm.view && behind < 60) say(hm.view.hud, (r.id === 'zoom' ? 'Zoomulon' : 'Thudd') + ' stomped! JUMP the wave!', 1.5, 'bad'); r.vy = 5; r.y = 0.01; } }
        else if(r.id === 'vex'){ a2.gimT = 7 + Math.random()*4; a2.burst = 1.3; r.vy = 8.5; r.y = 0.01; }
        else if(r.id === 'zigzag'){ a2.gimT = 6 + Math.random()*5; a2.burst = 1.6; }
        else if(r.id === 'skitter'){ a2.gimT = 3 + Math.random()*2; a2.lane = (Math.random()*2 - 1)*(w - 0.5); }
        else if(r.id === 'zoom'){ a2.gimT = 5; r.vy = 7; r.y = 0.01; }
        else a2.gimT = 99;
      }
    }
  }

  // ---- the whole race, one frame. inputs: array of control objects, one per human
  RP.update = function(dt, inputs){
    var G = this, C = G.C, i, r, v, h;
    if(dt > 0.05) dt = 0.05;
    G.time += dt; G.t += dt;
    var slowK = G.slow ? 0.5 : 1; if(G.slow){ G.slow.t -= dt; if(G.slow.t <= 0) G.slow = null; }
    C.update(dt, G.time, slowK);
    if(C.fans){ for(i = 0; i < C.fans.length; i++){ var fn = C.fans[i], fnear = false; for(var q2 = 0; q2 < G.humans.length; q2++){ var fd = fn.s - (C.loop ? G.humans[q2].dist % C.len : G.humans[q2].dist); if(fd > -25 && fd < 110) fnear = true; } fn.rig.root.visible = fnear; if(fnear) fn.rig.pose('cheer', 0, G.time + fn.t, 0, 0.3); } }
    if(C.joggers){ for(i = 0; i < C.joggers.length; i++){ var j = C.joggers[i]; j.ph += dt*j.sp*slowK/0.8*PI; var near = false; for(var q = 0; q < G.humans.length; q++){ var dd = j.s - G.humans[q].dist; if(dd > -15 && dd < 130) near = true; } j.mesh.visible = near; if(near) j.rig.pose('run', j.ph, G.time, 0.1, 1); } }
    for(i = 0; i < C.obs.length; i++){ var ob = C.obs[i]; if(ob.fly){ ob.fly += dt; ob.mesh.position.y += dt*(5 + ob.fly*3); ob.mesh.rotation.y += dt*3; if(ob.fly > 3){ ob.mesh.visible = false; ob.fly = 0; ob.on = false; } } }
    for(i = 0; i < C.picks.length; i++){ var p = C.picks[i]; if(p.alive && p.sp){ p.sp.position.y = p.by + Math.sin(G.time*3 + i)*0.12; } else if(p.back > 0){ p.back -= dt; if(p.back <= 0){ p.alive = true; p.sp.visible = true; } } }

    if(G.state === 'intro'){ if(G.t > 2.4){ G.state = 'count'; G.t = -0.5; G.beatI = 0; G.views.forEach(function(v2){ v2.hud.beats.className = 'h-beats on'; }); } }
    else if(G.state === 'count'){
      while(G.beatI < 4 && G.t >= BEATS[G.beatI]){ EL.sfx(G.beatI === 3 ? 'go' : 'beep'); G.views.forEach(function(v2){ v2.hud.beatEls[G.beatI].className = 'on'; }); G.beatI++; }
      for(i = 0; i < G.humans.length; i++){ r = G.humans[i]; var inp = inputs[i]; if(inp && (inp.jump || inp.tap)){ var bi = 0, be = 9; for(var b = 0; b < 4; b++){ var e = Math.abs(G.t - BEATS[b]); if(e < be){ be = e; bi = b; } } if(be < r.taps[bi]){ r.taps[bi] = be; } EL.sfx(be < 0.11 ? 'tapgood' : 'tapbad'); var bel = r.view.hud.beatEls[bi]; if(be < 0.2) bel.classList.add(be < 0.11 ? 'hit' : 'ok'); } }
      if(G.t >= GO + 0.12){
        G.state = 'run'; G.t = 0; G.raceT = 0;
        G.runners.forEach(function(r2){ var L; if(r2.human){ L = 0; for(var b2 = 0; b2 < 4; b2++) L += r2.taps[b2] < 0.11 ? 1 : r2.taps[b2] < 0.2 ? 0.6 : 0; L /= 4; if(G.auto) L = 0.8; } else L = r2.ai.launch; r2.launch = L; r2.v = 3.5 + 5*L; r2.fx.start = 1.4*L; r2.state = 'run';
          if(r2.view){ var hh = r2.view.hud; hh.beats.className = 'h-beats'; say(hh, L >= 0.85 ? 'PERFECT START!' : L >= 0.5 ? 'Good start!' : 'GO!', 1.3, L >= 0.85 ? 'gold' : ''); if(L >= 0.85) EL.sfx('boost'); } });
        EL.sfx('cheer');
      }
    }
    else if(G.state === 'run' || G.state === 'done'){
      G.raceT += dt;
      // gimmicks
      var gim = C.gim, lead = G.humans[0]; for(i = 1; i < G.humans.length; i++) if(G.humans[i].dist > lead.dist) lead = G.humans[i];
      if(gim.storm){ var ph = (G.raceT + 12) % gim.storm.per, on = ph > gim.storm.per - gim.storm.len, I = on ? clamp(Math.min(ph - (gim.storm.per - gim.storm.len), gim.storm.per - ph)/1.5, 0, 1) : 0; G.stormI = I; if(on && !G.stormOn){ G.stormDir = Math.random() < 0.5 ? -1 : 1; G.views.forEach(function(v2){ say(v2.hud, 'DUST STORM! Wind from the ' + (G.stormDir > 0 ? 'left' : 'right') + '!', 1.8, 'bad'); }); EL.sfx('wind'); } G.stormOn = on;
        if(I > 0.1){ for(i = 0; i < 3; i++){ var hr = G.humans[(Math.random()*G.humans.length) | 0]; G.fx.emit(hr.wx - G.stormDir*8 + (Math.random() - 0.5)*14, hr.wy + Math.random()*3, hr.wz + (Math.random() - 0.5)*24, G.stormDir*14, 0.5, 0, 1.0, 0x8a4a28); } } }
      if(gim.event && !G.evDone && lead.dist > C.total*gim.event.at){ G.evDone = true; var ev = gim.event, st2 = EL.tex('tex/sky-' + ev.sky); if(st2 && C.skyMesh){ C.skyMesh.material.map = st2; C.skyMesh.material.needsUpdate = true; } C.fog.color.setHex(ev.fog[0]); C.bg.setHex(ev.fog[0]); C.fog.near = ev.fog[1]; C.fog.far = ev.fog[2]; G.baseFog = ev.fog.slice(); C.hemi.color.setHex(ev.amb[0]); C.hemi.groundColor.setHex(ev.amb[1]);
        C.eventObs.forEach(function(o2){ o2.on = true; o2.mesh.visible = true; }); EL.sfx('alien'); if(!EL.reduced) G.shake = 0.8; G.views.forEach(function(v2){ say(v2.hud, ev.msg, 2.2, 'bad'); hint(v2.hud, ev.msg2, 5); }); EL.music('alien'); }
      if(gim.collapse){ var last = G.humans[0]; for(i = 1; i < G.humans.length; i++) if(G.humans[i].dist < last.dist) last = G.humans[i];
        if(G.frontHold > 0) G.frontHold -= dt; else G.front += G.pace*gim.collapse.k*dt; if(G.front < last.dist - 130) G.front = last.dist - 130; if(G.front > C.len - 30) G.front = C.len - 30;
        var fi = Math.floor(G.front/EL.DS); if(fi !== G.frontI){ G.frontI = fi; C.cutBehind(G.front); C.at(G.front, 0, tmp); for(i = 0; i < 6; i++) G.fx.emit(tmp.x + (Math.random() - 0.5)*10, tmp.y, tmp.z + (Math.random() - 0.5)*3, (Math.random() - 0.5)*4, -2 - Math.random()*4, (Math.random() - 0.5)*4, 1.2, 0x8ad8ff); if(Math.random() < 0.08) EL.sfx('crack'); }
        G.runners.forEach(function(r2){ if(r2.finished || r2.dist > G.front + 1.5) return; if(r2.human){ r2.dist = G.front + 16; r2.v = 4; r2.inv = 2; r2.trip = 0.5; r2.y = 0; G.frontHold = 3; EL.sfx('crack'); if(r2.view) say(r2.view.hud, 'The crack caught you!', 1.5, 'bad'); if(!EL.reduced) G.shake = 0.5; } else r2.dist = G.front + 8; }); }
      // runners
      for(i = 0; i < G.runners.length; i++){
        r = G.runners[i];
        if(r.finished){ r.v += (0 - r.v)*clamp(dt*1.6, 0, 1); r.dist += r.v*dt; if(r.y > 0){ r.y += r.vy*dt; r.vy -= 28*dt; if(r.y < 0) r.y = 0; } r.vlat *= 0.9; r.state = r.v > 2.5 ? 'run' : (r.place <= 3 ? 'cheer' : 'tired'); continue; }
        var c;
        if(r.human){ c = G.auto ? think(G, r, dt, true) : inputs[r.pi]; }
        else c = think(G, r, dt, false);
        step(G, r, dt*(G.slow && G.slow.by !== r ? 1 : 1), c);
        if(r.dist >= C.total && !r.finished){ r.finished = true; r.ftime = G.raceT; if(r.human){ EL.sfx('finish'); EL.sfx('cheer'); } }
      }
      // soft bumping between runners
      var R = G.runners, n = R.length, a, b2;
      for(i = 0; i < n; i++) for(var k = i + 1; k < n; k++){ a = R[i]; b2 = R[k]; var ds = b2.dist - a.dist; if(ds > 0.9 || ds < -0.9) continue; var dl = b2.lat - a.lat, ad = dl < 0 ? -dl : dl; if(ad > 0.72 || a.y > 0.8 || b2.y > 0.8 || a.fx.jet > 0 || b2.fx.jet > 0) continue; var pu = (0.72 - ad)*0.5*(dl >= 0 ? 1 : -1); a.lat -= pu; b2.lat += pu;
        if(ad < 0.5){ var back = ds > 0 ? a : b2, front = ds > 0 ? b2 : a; if(back.v > front.v && back.fx.giant <= 0) back.v = Math.max(front.v, back.v - 20*dt); } }
      // places
      G.order.sort(function(x, y){ return (x.finished ? (y.finished ? x.ftime - y.ftime : -1) : (y.finished ? 1 : y.dist - x.dist)); });
      for(i = 0; i < G.order.length; i++) G.order[i].place = i + 1;
      // time trial ghost
      if(G.rec && !G.humans[0].finished){ G.recT -= dt; if(G.recT <= 0){ G.recT += 0.1; var hm = G.humans[0]; G.rec.push(Math.round(hm.dist*10), Math.round(hm.lat*50), Math.round(hm.y*20), hm.state === 'slide' ? 2 : hm.state === 'jump' ? 1 : hm.state === 'trip' ? 3 : 0); } }
      if(G.ghost){ var gd = G.ghost.d, f = G.raceT/0.1, gi = Math.floor(f), gt = f - gi; if(gi*4 + 7 < gd.length){ var d0 = gd[gi*4]/10, d1 = gd[gi*4 + 4]/10, gdist = d0 + (d1 - d0)*gt; C.at(gdist, lerp(gd[gi*4 + 1], gd[gi*4 + 5], gt)/50, tmp); var gr = G.ghost.rig; gr.root.visible = true; gr.root.position.set(tmp.x, tmp.y + lerp(gd[gi*4 + 2], gd[gi*4 + 6], gt)/20, tmp.z); gr.root.rotation.y = tmp.h; G.ghost.ph += (d1 - d0)*10*dt/gr.stride*PI*0.95; gr.pose(['run', 'jump', 'slide', 'trip'][gd[gi*4 + 3]], G.ghost.ph, G.time, 0.5, 0.4); } else G.ghost.rig.root.visible = false; }
      // is it over?
      var allDone = true, anyOut = false; for(i = 0; i < G.humans.length; i++){ if(!G.humans[i].finished) allDone = false; if(G.mode === 'endless' && G.humans[i].hearts <= 0) anyOut = true; }
      if((allDone || anyOut) && G.state === 'run'){ G.state = 'done'; G.endT = anyOut ? 1.6 : 3.2; if(anyOut){ G.humans[0].finished = true; G.humans[0].ftime = G.raceT; G.humans[0].place = 9; EL.sfx('lose'); } }
      if(G.state === 'done'){ G.endT -= dt; if(G.endT <= 0 && !G.ended){ G.ended = true; finishUp(G); } }
    }
    for(i = 0; i < G.runners.length; i++) place(G, G.runners[i], dt);
    G.fx.update(dt); if(G.sfx) G.sfx.update(dt);
    if(G.shake > 0) G.shake = Math.max(0, G.shake - dt*1.5);
    for(i = 0; i < G.views.length; i++){ camera(G, G.views[i], dt); hud(G, G.views[i], dt); }
  };

  function finishUp(G){
    var C = G.C, res = {mode:G.mode, def:G.def, time:G.raceT, list:[], humans:[]};
    // runners still out there are placed by how far they got
    // (their times are a guess from their speed; a guess is never allowed to beat the runner placed ahead of them)
    var lastT = 0;
    G.order.forEach(function(r, i){ var t = r.finished ? r.ftime : G.raceT + (C.total - r.dist)/Math.max(6, r.v); if(!r.finished && t < lastT + 0.05) t = lastT + 0.05; lastT = t; res.list.push({id:r.id, name:r.name, human:r.human, pi:r.pi, place:i + 1, time:t, face:r.ch.face}); });
    G.humans.forEach(function(r){ res.humans.push({pi:r.pi, id:r.id, place:r.place, time:r.ftime, laces:r.laces, dist:r.dist, trips:r.trips, launch:r.launch, hearts:r.hearts, smash:!!(r.st && r.st.smash)}); });
    if(G.rec) res.rec = G.rec;
    if(EL.onRaceEnd) EL.onRaceEnd(res, G);
  }

  // ---- the camera behind each human runner
  var cp = {}, cl = {};
  function camera(G, v, dt){
    var C = G.C, r = v.r, cam = v.cam, sc = r.scale, back = 5.9*(0.8 + sc*0.2), up = 2.85*(0.7 + sc*0.3), tx, ty, tz, lx, ly, lz;
    var asp = cam.aspect; if(asp < 1){ back *= 1.25; up *= 1.15; }
    if(G.state === 'intro'){ var u = clamp(G.t/2.2, 0, 1), e = u*u*(3 - 2*u), ang = (1 - e)*PI; C.at(r.dist, r.lat, cp);
      tx = cp.x - Math.sin(cp.h + ang)*back*(1 + (1 - e)*0.6) ; tz = cp.z - Math.cos(cp.h + ang)*back*(1 + (1 - e)*0.6); ty = cp.y + up*(0.6 + 0.4*e) + (1 - e)*0.5; C.at(r.dist + 9*e, r.lat*0.5, cl); lx = lerp(cp.x, cl.x, e); ly = lerp(cp.y + 1.2, cl.y + 1.2, e); lz = lerp(cp.z, cl.z, e); v.init = false; }
    else if(r.finished && G.state !== 'count'){ v.ang = Math.min(PI*0.8, v.ang + dt*0.9); C.at(r.dist, r.lat, cp); tx = cp.x - Math.sin(cp.h + v.ang)*back*0.8; tz = cp.z - Math.cos(cp.h + v.ang)*back*0.8; ty = cp.y + up*0.7; lx = cp.x; ly = cp.y + 1.1; lz = cp.z; }
    else { C.at(r.dist - back, r.lat*0.8, cp); C.at(r.dist + 10, r.lat*0.45, cl); tx = cp.x; ty = Math.max(cp.y, r.wy) + up + r.y*0.35; tz = cp.z; lx = cl.x; ly = cl.y + 1.1 + r.y*0.25; lz = cl.z;
      if(C.P.ceil && ty > r.wy + C.P.ceil.y - 0.5) ty = r.wy + C.P.ceil.y - 0.5; }
    var k = v.init ? clamp(dt*(r.finished ? 3 : 9), 0, 1) : 1; v.init = true;
    v.cx += (tx - v.cx)*k; v.cy += (ty - v.cy)*k; v.cz += (tz - v.cz)*k;
    v.lx = v.lx == null ? lx : v.lx + (lx - v.lx)*k; v.ly = v.ly == null ? ly : v.ly + (ly - v.ly)*k; v.lz = v.lz == null ? lz : v.lz + (lz - v.lz)*k;
    var sh = G.shake;
    cam.position.set(v.cx + (sh ? (Math.random() - 0.5)*sh*0.5 : 0), v.cy + (sh ? (Math.random() - 0.5)*sh*0.5 : 0), v.cz);
    cam.lookAt(v.lx, v.ly, v.lz);
    var fov = 62 + clamp((r.v - 9)*1.6, 0, 12) + (r.fx.rocket > 0 ? 6 : 0); if(asp < 1) fov += 8;
    if(Math.abs(cam.fov - fov) > 0.2){ cam.fov += (fov - cam.fov)*clamp(dt*4, 0, 1); cam.updateProjectionMatrix(); }
  }
  // per view, just before it is drawn: what this runner should see
  RP.preView = function(v){
    var G = this, C = G.C, r = v.r, i;
    if(C.lapGroups){ for(i = 0; i < C.lapGroups.length; i++) C.lapGroups[i].visible = i === Math.min(r.lap, C.lapGroups.length - 1); if(C.gim.lapTint && C.surf) C.surf.material.color.setHex(C.gim.lapTint[Math.min(r.lap, 2)]); }
    var fogC = G.baseFog[0], near = G.baseFog[1], far = G.baseFog[2], sky = true;
    if(C.env){ for(i = 0; i < C.env.length; i++){ var e = C.env[i]; if(r.dist > e.s0 && r.dist < e.s1){ fogC = e.fog[0]; near = e.fog[1]; far = e.fog[2]; sky = e.sky !== false; } } }
    if(G.stormI > 0){ far = lerp(far, C.gim.storm.far, G.stormI); near = lerp(near, 4, G.stormI); }
    C.fog.color.setHex(fogC); C.bg.setHex(fogC); C.fog.near = near; C.fog.far = far; if(C.skyMesh) C.skyMesh.visible = sky;
  };

  function hud(G, v, dt){
    var h = v.hud, r = v.r, C = G.C, i;
    if(h.msgT > 0){ h.msgT -= dt; if(h.msgT <= 0) h.msg.className = 'h-msg'; }
    if(h.hintT > 0){ h.hintT -= dt; if(h.hintT <= 0) h.hint.className = 'h-hint'; }
    if(h.shoutT > 0){ h.shoutT -= dt; if(h.shoutT <= 0) h.shout.className = 'h-shout'; }
    if(G.state === 'intro' || G.state === 'count') { if(!h.introSet){ h.introSet = true; if(G.def && G.def.name) say(h, G.def.name, 2.2, 'title'); } }
    if(r.place !== h.lastPlace && G.mode !== 'tt' && G.mode !== 'endless'){ h.lastPlace = r.place; h.place.innerHTML = r.place + '<small>' + EL.ord(r.place).replace(/\d+/, '') + '</small><em>/' + G.runners.length + '</em>'; }
    var t = G.state === 'run' || G.state === 'done' ? (r.finished ? r.ftime : G.raceT) : 0;
    h.time.textContent = G.mode === 'endless' ? Math.max(0, Math.floor(r.dist)) + ' m' : EL.fmt(t);
    h.stam.style.width = (100*r.stam/r.stamMax).toFixed(1) + '%';
    var stc = h.smash ? 'bar smbar' : r.lock ? 'bar low' : r.kick ? 'bar kick' : r.draft ? 'bar draft' : 'bar'; if(h.stam.parentNode.className !== stc) h.stam.parentNode.className = stc;
    var status = r.kick && !r.finished ? 'FINAL KICK!' : r.draft ? (r.fx.slip > 0 ? 'SLIPSTREAM' : 'DRAFTING') : r.fx.frozen > 0 ? 'FROZEN' : G.slow && G.slow.by === r ? 'SLOW-MO' : r.fx.magnet > 0 ? 'MAGNET' : r.fx.spring > 0 ? 'SPRING SOLES' : '';
    if(status !== h.lastStatus){ if(status === 'FINAL KICK!' && G.state === 'run'){ say(h, 'FINAL KICK! Sprint!', 1.6, 'gold'); EL.sfx('kick'); } h.lastStatus = status; h.status.textContent = status; h.status.className = 'h-status' + (status ? ' on' : '') + (status === 'FINAL KICK!' ? ' kick' : ''); }
    if(r.item !== h.lastItem){ h.lastItem = r.item; if(r.item >= 0){ var pu = EL.PU[r.item], src = EL.img(pu.pic); if(src){ h.itemImg.src = src; h.itemImg.style.display = ''; h.itemName.textContent = ''; } else { h.itemImg.style.display = 'none'; h.itemName.textContent = pu.name; } h.item.className = 'h-item full'; } else { h.itemImg.style.display = 'none'; h.itemName.textContent = ''; h.item.className = 'h-item'; } }
    if(r.laces !== h.lastLaces){ h.lastLaces = r.laces; h.lacesN.textContent = r.laces; }
    if(G.mode === 'endless'){ var hs = ''; for(i = 0; i < 3; i++) hs += '<i class="' + (i < r.hearts ? 'on' : '') + '"></i>'; if(hs !== h.heartS){ h.heartS = hs; h.hearts.innerHTML = hs; } }
    else { for(i = 0; i < G.runners.length; i++){ var q = G.runners[i]; h.dots[i].style.left = (100*clamp(q.dist/C.total, 0, 1)).toFixed(1) + '%'; } }
    if(r.finished && !h.doneSet && G.mode !== 'endless'){ h.doneSet = true; h.done.innerHTML = G.mode === 'tt' ? 'FINISH!<small>' + EL.fmt(r.ftime) + '</small>' : EL.ord(r.place) + ' place!<small>' + EL.fmt(r.ftime) + '</small>'; h.done.className = 'h-done on' + (r.place === 1 ? ' gold' : ''); }
  }
})();
