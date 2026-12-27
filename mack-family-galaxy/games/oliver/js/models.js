// The Blender-made models: the family (the library's shared people, ../../models) and this game's own gear, rides and
// world props (models/gear.glb, rides.glb, world.glb, built by tools/build_models.py).
// Everything here has a code-built stand-in: if a model does not arrive, the game looks the way it did before.
'use strict';
var MM = window.MackModels;
var OM = {state:'wait', ok:false, lib:{}, people:false, scale:1.3, noModels:/[?&]nomodels/.test(location.search)};
var FAMILY = ['oliver', 'rick', 'laurel', 'karah', 'eli', 'felix'];
(function(){
  var V = 1, files = ['gear', 'rides', 'world'], done = false, res;
  OM.ready = new Promise(function(r){ res = r; });
  function finish(ok){ if(done) return; done = true; OM.ok = !!ok; OM.state = ok ? 'ok' : 'none'; res(OM.ok); }
  if(!MM || !MM.loadGLB || OM.noModels){ finish(false); return; }
  var jobs = files.map(function(f){ return MM.loadGLB('models/' + f + '.glb?v=' + V, {pack:'models/pack.js?v=' + V}).then(function(g){ g.scene.updateMatrixWorld(true); g.scene.children.slice().forEach(function(o){ OM.lib[o.name] = o; }); }); });
  jobs.push(MM.preload(FAMILY, {base:'../../models/', v:1}).then(function(){ OM.people = true; }));
  Promise.all(jobs).then(function(){ finish(true); }, function(e){ if(window.console) console.warn('Models not loaded, using the simple shapes: ' + (e && e.message || e)); finish(false); });
  setTimeout(function(){ finish(false); }, 9000);
})();

// ---------- materials, by the name the model gives them ----------
var OMAT = {};
function omMat(name, tint){
  var T = THREE, two = /2$/.test(name), key = name + '|' + (tint || 0), m = OMAT[key];
  if(m) return m;
  if(name.indexOf('tex-') === 0) m = M(name, 1, 0xffffff, {vertexColors:true});
  else if(name === 'Glass') m = new T.MeshLambertMaterial({vertexColors:true, transparent:true, opacity:.38, side:T.DoubleSide, depthWrite:false});
  else if(name.indexOf('Glow') === 0) m = new T.MeshBasicMaterial({vertexColors:true, color:name === 'GlowTint' && tint ? tint : 0xffffff});
  else m = new T.MeshLambertMaterial({vertexColors:true, side:two ? T.DoubleSide : T.FrontSide, color:name.indexOf('Tint') === 0 && tint ? tint : 0xffffff});
  return OMAT[key] = m;
}
function omTinted(name){ return name === 'Tint' || name === 'Tint2' || name === 'GlowTint'; }
// one copy of a model, with its own moving parts (children keep their names): rides, gear, single props
function omMake(name, tint){
  var src = OM.ok && OM.lib[name]; if(!src) return null;
  var o = src.clone(true); o.traverse(function(c){ if(c.isMesh){ c.userData.mat = c.material.name; c.material = omMat(c.material.name, tint); } });
  o.userData.model = name; return o;
}
function omTint(o, tint){ o.traverse(function(c){ if(c.isMesh && omTinted(c.userData.mat)) c.material = omMat(c.userData.mat, tint); }); }
// what a model is drawn with, flattened into its own space: [{geo, mat}] (for drawing lots of them in one go)
var ODRAW = {};
function omDraws(name){
  if(ODRAW[name]) return ODRAW[name];
  var src = OM.lib[name], out = [], inv = new THREE.Matrix4().copy(src.matrixWorld).invert(), m = new THREE.Matrix4();
  src.traverse(function(c){ if(!c.isMesh) return; m.multiplyMatrices(inv, c.matrixWorld); var g = c.geometry, e = m.elements;
    if(Math.abs(e[12]) + Math.abs(e[13]) + Math.abs(e[14]) > 1e-6){ g = g.clone(); g.translate(e[12], e[13], e[14]); }
    out.push({geo:g, mat:c.material.name}); });
  return ODRAW[name] = out;
}

// ---------- props standing around the world ----------
// prop(name, parent, x, y, z, turn, size, tint, fallback): the Blender model when there is one (all the copies of a model in
// one place are drawn together), else fallback(group) builds the old simple shapes. opt: {rx, rz, sy} lean and stretch.
var PROPQ = [], propDummy = new THREE.Object3D();
function prop(name, par, x, y, z, ry, s, tint, fb, opt){
  var e = {name:name, par:par, x:x, y:y, z:z, ry:ry || 0, s:s === undefined ? 1 : s, tint:tint || 0, fb:fb, opt:opt || {}};
  if(OM.state === 'wait') PROPQ.push(e); else propFlush([e]);
  return e;
}
function propFallback(e){ if(!e.fb) return; var g = new THREE.Group(); g.position.set(e.x, e.y, e.z); g.rotation.set(e.opt.rx || 0, e.ry, e.opt.rz || 0); g.scale.setScalar(e.s); e.par.add(g); e.fb(g); }
function propFlush(list){
  var by = {}, col = new THREE.Color();
  list.forEach(function(e){ if(!OM.ok || !OM.lib[e.name]){ propFallback(e); return; } var k = e.par.uuid + '|' + e.name; (by[k] = by[k] || []).push(e); });
  Object.keys(by).forEach(function(k){
    var es = by[k], e0 = es[0];
    omDraws(e0.name).forEach(function(d){
      var tinted = omTinted(d.mat), im = new THREE.InstancedMesh(d.geo, omMat(d.mat, 0), es.length);
      es.forEach(function(e, i){ propDummy.position.set(e.x, e.y, e.z); propDummy.rotation.set(e.opt.rx || 0, e.ry, e.opt.rz || 0); propDummy.scale.set(e.s, e.s*(e.opt.sy || 1), e.s); propDummy.updateMatrix(); im.setMatrixAt(i, propDummy.matrix); if(tinted) im.setColorAt(i, col.set(e.tint || 0xffffff)); });
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); e0.par.add(im);
    });
  });
}
// lots of one model spread over the whole kingdom (trees): drawn in squares of land, so the far ones can be skipped
var SCATTER = [];
function scatter(name, list, cell){   // list: [x, y, z, size, turn]
  var cells = {}; cell = cell || 105;
  list.forEach(function(o){ var k = Math.floor(o[0]/cell) + '|' + Math.floor(o[2]/cell); (cells[k] = cells[k] || []).push(o); });
  Object.keys(cells).forEach(function(k){
    var es = cells[k], cx = 0, cz = 0; es.forEach(function(o){ cx += o[0]/es.length; cz += o[2]/es.length; });
    omDraws(name).forEach(function(d){
      var im = new THREE.InstancedMesh(d.geo, omMat(d.mat, 0), es.length);
      es.forEach(function(o, i){ propDummy.position.set(o[0], o[1], o[2]); propDummy.rotation.set(0, o[4] || 0, 0); propDummy.scale.setScalar(o[3]); propDummy.updateMatrix(); im.setMatrixAt(i, propDummy.matrix); });
      im.computeBoundingSphere(); scene.add(im); SCATTER.push({m:im, x:cx, z:cz, r:cell*.75});
    });
  });
}
function scatterCull(px, pz){ for(var i = 0; i < SCATTER.length; i++){ var s = SCATTER[i]; s.m.visible = dist(px, pz, s.x, s.z) < 215 + s.r; } }

// ---------- the family ----------
// figure(id, look): a person the game can move like before. It starts as the code-built stand-in (look: what person() takes);
// when the Blender models are in, the shared model of that family member steps in, dressed for the Kingdom of Maybe.
var FIGS = [];
var BASE = {granny:'laurel'};   // Granny Maple is not one of the family: she borrows a grown-up body and wears her own things
function figure(id, look){
  var g = person(look); g.userData.id = id; g.userData.look = look; g.userData.parts.g = g;
  if(FAMILY.indexOf(id) >= 0 || BASE[id]){ if(OM.ok) figUp(g); else if(OM.state === 'wait') FIGS.push(g); }
  return g;
}
OM.ready.then(function(ok){ if(ok) FIGS.forEach(figUp); FIGS = []; });
function restPos(p, bone){ var sk = p.mesh.skeleton, b = p.bones[bone], i = sk.bones.indexOf(b); return new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[i]).invert()); }
function hex(c){ return '#' + ('00000' + c.toString(16)).slice(-6); }
function gearOn(p, bone, name, tint){ var o = omMake(name, tint); if(o) p.attach(bone, o); return o; }
function headGear(p, name){ var o = gearOn(p, 'Head', name), I = p.info; if(o){ o.position.set(0, I.headCenterY - I.headJointY, .012); o.scale.setScalar(I.headRadius); } return o; }
function handGear(p, bone, name, lift){ var o = gearOn(p, bone, name); if(o){ o.position.set(bone === 'Hand.L' ? .012 : -.012, -.062, .012); o.rotation.set(lift === undefined ? 1.25 : lift, 0, 0); } return o; }
var OUTFIT = {
  oliver:function(g, p){ p.setColors({Sleeve:'#f2e2c8', Pants:'#5a4630', Leg:'#5a4630', Shoes:'#6a4226', Belt:'#6a4226'}); },
  rick:function(g, p){ p.setColors({Shirt:'#3a4a7a', Pants:'#4a3a2a', Leg:'#4a3a2a', Shoes:'#3a2a1c', Belt:'#3a2a1c', Hand:'#7a4a2a'});
    gearOn(p, 'Hips', 'apron'); if(g.userData.look.prop) handGear(p, 'Hand.R', 'hammer', 1.0); },
  laurel:function(g, p){ p.setColors({Shirt:'#7a3a9a', Sleeve:'#8a4ab0', Pants:'#5a2a7a', Leg:'#5a2a7a', Shoes:'#f2c230', Belt:'#f2c230'});
    gearOn(p, 'Hips', 'gown'); headGear(p, 'crown'); },
  karah:function(g, p){ var I = p.info, k = I.height/1.45; p.setColors({Shirt:'#4a7a3a', Sleeve:'#4a7a3a', Pants:'#5a4630', Leg:'#5a4630', Shoes:'#6a4226', Belt:'#6a4226', Accent:'#8a4fc8'});
    headGear(p, 'hood'); var c = gearOn(p, 'Chest', 'cape', 0x3f6a34); if(c){ c.position.y = I.shoulderY - restPos(p, 'Chest').y; c.scale.setScalar(k); g.userData.cape = c.getObjectByName('cape_back'); }
    if(g.userData.look.prop){ handGear(p, 'Hand.L', 'bow', .25); var q = gearOn(p, 'Chest', 'quiver'); if(q){ q.position.set(0, I.shoulderY - restPos(p, 'Chest').y, -.03); q.scale.setScalar(k); } } },
  eli:function(g, p){ p.setColors({Shirt:'#2a4a9a', Sleeve:'#f2e2c8', Pants:'#2a3050', Leg:'#2a3050', Shoes:'#f4f4f4', Accent:'#f2c230'});
    if(g.userData.look.prop) handGear(p, 'Hand.R', 'scroll', 1.3); if(g.userData.look.bag){ var b = gearOn(p, 'Hips', 'bag', 0x8a5a34); if(b) b.scale.setScalar(p.info.height/1.45); } },
  granny:function(g, p){ p.root.scale.setScalar(OM.scale*.92); p.setColors({Hair:'#c8c8c8', Brow:'#a8a8a8', Skin:'#e8b890', Hand:'#e8b890', Shirt:'#8a5a44', Sleeve:'#8a5a44', Pants:'#6a4434', Leg:'#6a4434', Shoes:'#4a3020', Belt:'#f2e2c0', Accent:'#f2e2c0', Earring:'#c8c8c8'});
    gearOn(p, 'Hips', 'dress', 0x8a5a44); headGear(p, 'specs'); },
  felix:function(g, p){ p.setColors({Shirt:'#e8791c', Sleeve:'#f2e2c8', Pants:'#6a4a2a', Leg:'#6a4a2a', Shoes:'#5a3a22', Belt:'#5a3a22', Accent:'#b84a12'}); }
};
function figUp(g){
  if(g.userData.mp || !OM.people) return;
  var p = null; try { p = MM.make(BASE[g.userData.id] || g.userData.id, {clip:'Idle'}); } catch(e){ p = null; }
  if(!p) return;
  p.root.scale.setScalar(OM.scale); g.add(p.root); g.userData.parts.body.visible = false; g.userData.mp = p; g.userData.gear = {};
  try { OUTFIT[g.userData.id](g, p); } catch(e){ if(window.console) console.warn(e); }
  if(g.userData.onModel) g.userData.onModel(g, p);
}
// play a clip without restarting one that is already going (Jump would start over every frame)
function mplay(p, clip, fade, speed){ if(p.current !== clip) p.play(clip, fade === undefined ? .18 : fade, speed ? {speed:speed} : undefined); else if(speed && clip !== 'Jump') p.play(clip, 0, {speed:speed}); }
function figFree(g){ if(g.userData.mp){ g.userData.mp.dispose(); g.userData.mp = null; } }

// Oliver's clothes from the dress-up screen, on the model
function dressModel(g, c){
  var p = g.userData.mp, gr = g.userData.gear, I = p.info, cape = CAPES[c.cape], k;
  p.setColors({Shirt:hex(TUNICS[c.tunic] || TUNICS[0]), Accent:hex(cape || 0xb83a34)});
  if(!gr.cape){ gr.cape = gearOn(p, 'Chest', 'cape', cape || 0xb83a34); if(gr.cape){ gr.cape.position.y = I.shoulderY - restPos(p, 'Chest').y; g.userData.cape = gr.cape.getObjectByName('cape_back'); } }
  if(gr.cape){ gr.cape.visible = !!cape; if(cape) omTint(gr.cape, cape); }
  if(!gr.bag) gr.bag = gearOn(p, 'Hips', 'bag', BAGS[c.bag] || BAGS[0]);
  if(gr.bag) omTint(gr.bag, BAGS[c.bag] || BAGS[0]);
  k = c.hat || 0; if(gr.hatK !== k){ if(gr.hat){ gr.hat.parent.remove(gr.hat); gr.hat = null; } if(k) gr.hat = headGear(p, 'hat' + k); gr.hatK = k; }
}
// what Oliver holds: the weapon of this story
// how each thing sits in the closed hand: [tilt forward from upright, roll, twist, size]. The grip of every weapon model is its origin.
var HOLD = {sword:[.12, 0, 0, 1.05], trombone:[1.05, 0, 0, 1.1], wand:[.6, 0, 0, .85], fishingpole:[.55, 0, 0, 1.05], sandwich:[1.2, 0, 0, 1.1], boomerang:[.2, 0, 0, 1.1], noodle:[.4, 0, 0, 1.05], mop:[.2, 0, 0, .95], umbrella:[.05, 0, 0, 1.05]};
function holdSet(o, w){ var h = HOLD[w] || [.12, 0, 0, 1.2]; o.rotation.set(Math.PI/2 + h[0], h[2], h[1], 'XYZ'); o.scale.setScalar(h[3]); }
function holdModel(g, w){
  var p = g.userData.mp, gr = g.userData.gear; if(gr.weaponK === w) return;
  if(gr.weapon){ gr.weapon.parent.remove(gr.weapon); gr.weapon = null; }
  gr.weaponK = w; if(w){ gr.weapon = gearOn(p, 'Hand.R', w); if(gr.weapon){ gr.weapon.position.set(.004, -.052, .004); holdSet(gr.weapon, w); } }
}
// looking through Oliver's eyes: his forearm and fist come up from the bottom corner holding the same model, and swing with it
var FPR = null;
function fpHand(on, w, atk, kind, t, spd){
  if(!on || !w || !OM.ok || !OM.lib[w]){ if(FPR) FPR.g.visible = false; return; }
  if(!FPR){ var g = new THREE.Group(), h = new THREE.Group(), mp = hero.userData.mp, skin = (mp && mp.colors && mp.colors.Skin) || '#f0c39c';
    var arm = new THREE.Mesh(new THREE.CapsuleGeometry(.036, .3, 6, 14), new THREE.MeshLambertMaterial({color:'#f2e2c8'})); arm.position.set(0, .17, 0); h.add(arm);
    var fist = new THREE.Mesh(new THREE.SphereGeometry(.05, 18, 14), new THREE.MeshLambertMaterial({color:skin})); fist.position.set(0, -.05, 0); fist.scale.set(1, 1.15, 1.1); h.add(fist);
    h.quaternion.set(0, .7071, .7071, 0); g.add(h); g.scale.setScalar(1.0); if(!cam.parent) scene.add(cam); cam.add(g); FPR = {g:g, h:h, k:null, o:null}; }
  if(FPR.k !== w){ if(FPR.o) FPR.h.remove(FPR.o); FPR.o = omMake(w); FPR.o.position.set(.004, -.052, .004); holdSet(FPR.o, w); FPR.h.add(FPR.o); FPR.k = w; }
  var g = FPR.g, bob = Math.sin(t*9)*Math.min(.02, spd*.004); g.visible = true; g.position.set(.36, -.34 + bob, -.8); g.rotation.set(-.2, 0, .12);
  if(atk > 0){ var a = 1 - atk/.3, e = a*a*(3 - 2*a), up = Math.sin(a*3.14);
    if(kind === 'cone'){ g.position.set(.34 - up*.2, -.36 + up*.12, -.74); g.rotation.x = -.12 - up*.25; }
    else if(kind === 'shot'){ g.position.z = -.74 - up*.22; g.rotation.x = -.12 - up*.55; }
    else if(kind === 'spin'){ g.rotation.set(-.4, 0, .1 + 1.2 - e*2.2); }
    else { g.rotation.x = .75 - e*1.75; g.position.y = -.36 + up*.1; g.position.x = .34 - e*.14; } }
}
// bend a bone part of the way to a pose after the clip has moved it (the swing of a weapon, sitting astride)
var bq = new THREE.Quaternion(), be = new THREE.Euler();
function boneTo(p, bone, x, y, z, w){ var b = p.bones[bone]; if(!b) return; bq.setFromEuler(be.set(x, y, z)); if(w >= 1) b.quaternion.copy(bq); else b.quaternion.slerp(bq, w); }
function boneAdd(p, bone, x, y, z, pre){ var b = p.bones[bone]; if(!b) return; bq.setFromEuler(be.set(x, y, z)); if(pre) b.quaternion.premultiply(bq); else b.quaternion.multiply(bq); }
OM.ready.then(function(){ var q = PROPQ; PROPQ = []; propFlush(q); });
