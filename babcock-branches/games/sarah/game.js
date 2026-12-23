// Sarah: Saddle Up. A side-scrolling horse riding game for Babcock Branches.
// Every picture is loaded by fixed name from sprites/<name>.webp when it is listed in window.SARAH_ART;
// until then the game draws stand-in art itself.
(function(){
'use strict';
var cv = document.getElementById('c'), g = cv.getContext('2d'), W = 960, H = 560, GY = 440, HX = 230;
var $ = function(id){ return document.getElementById(id); };
var FONT = '"Trebuchet MS", system-ui, sans-serif';

// ---------- pictures ----------
var img = {}, ART = {};
function loadPic(n){ ART[n] = 2; var im = new Image(); im.onload = function(){ img[n] = im; }; im.src = 'sprites/' + n + '.webp'; }
(window.SARAH_ART || []).forEach(function(n){ ART[n] = 1; if(!/^(horse|duck|horse-happy)-(bay|black|palomino|grey|chestnut|paint)$/.test(n)) loadPic(n); });   // per-coat pictures load only for the chosen coat
function pic(n){ if(img[n]) return img[n]; if(ART[n] === 1) loadPic(n); return null; }
// Where things sit inside the picture sheets (made by the art script).
var VZ = 1.15;   // with the real pictures a jump is drawn this much higher than the game counts it, so it clears the bigger art
var HS = {cw:363, ch:331, ax:181, f:.714};                      // riding sheet: 4x2 cells, rider's jacket at ax, hooves on the cell bottom
var DK = {cw:434, ch:160, ax:239, f:.714, mane:[366, 36, .12]};   // duck frame (one picture per coat): jacket at ax, hooves on the bottom
var MANE = [[255, 150, -.45], [260, 138, -.45], [262, 142, -.45], [256, 135, -.45], [250, 76, -.55], [245, 134, -.3], [262, 120, -.45], [214, 70, -1.5]];   // mid-mane per frame: x, y, tilt
var ST = {cw:324, ch:292, f:.8, mane:[228, 68, -.85]};         // standing sheet: 6x1 cells
var JC = {cw:248, ch:236}, EC = {cw:248, ch:248};              // jump sheets 4x2 and extras 3x2: each thing sits bottom-centre in its cell
// per kind: sheet, cell, picture size inside the cell, and how tall to draw it (dh) or how wide (dw)
var PICS = {
  a:['jumps-a', 0, 240, 146, 62], b:['jumps-a', 1, 240, 144, 68], c:['jumps-a', 2, 240, 146, 90], d:['jumps-a', 3, 240, 128, 92],
  e:['jumps-a', 4, 240, 112, 58], f:['jumps-a', 5, 240, 97, 46], g:['jumps-a', 6, 240, 123, 86], h:['jumps-a', 7, 240, 98, 60],
  i:['jumps-b', 0, 240, 120, 85], j:['jumps-b', 1, 240, 140, 60], k:['jumps-b', 2, 240, 192, 112], l:['jumps-b', 3, 240, 152, 104],
  m:['jumps-b', 4, 240, 142, 84], n:['jumps-b', 5, 240, 227, 120], o:['jumps-b', 6, 240, 114, 86], p:['jumps-b', 7, 240, 80, 36],
  q:['extras', 0, 191, 240, 50], r:['extras', 1, 203, 240, 50], s:['extras', 2, 234, 240, 52],
  start:['extras', 3, 240, 183, 300], finish:['extras', 4, 240, 184, 300], fallen:['extras', 5, 240, 89, 36]
};
function part(key, x, y, w, h){   // draw one cut-out thing into the box x, y, w, h
  var P = PICS[key], im = img[P[0]], C = P[0] === 'extras' ? EC : JC, cols = P[0] === 'extras' ? 3 : 4;
  g.drawImage(im, (P[1] % cols)*C.cw + (C.cw - P[2])/2, Math.floor(P[1]/cols)*C.ch + C.ch - P[3], P[2], P[3], x, y, w, h);
}
function fxCell(i, x, y, w, h){ g.drawImage(img.fx, (i % 2)*256, Math.floor(i/2)*256, 256, 256, x, y, w, h); }
function icon(i, x, y, z){ g.drawImage(img.icons, (i % 3)*128, Math.floor(i/3)*128, 128, 128, x - z/2, y - z/2, z, z); }

// Swap the pure magenta saddle pad and leg wraps for the chosen colour, keeping the shading.
var tintCache = {};
function hex(c){ return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
function tint(im, col, key){
  var k = key + col; if(tintCache[k]) return tintCache[k];
  var c = document.createElement('canvas'); c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height;
  var x = c.getContext('2d'); x.drawImage(im, 0, 0);
  try{
    var d = x.getImageData(0, 0, c.width, c.height), p = d.data, rgb = hex(col), i, m, t, sh;
    for(i = 0; i < p.length; i += 4){
      if(!p[i + 3]) continue;
      m = Math.min(p[i], p[i + 2]) - p[i + 1];
      if(m < 36 || Math.abs(p[i] - p[i + 2]) > 90) continue;
      t = Math.min(1, (m - 36)/44); sh = Math.min(1, Math.max(p[i], p[i + 2])/250);
      p[i] += (rgb[0]*sh - p[i])*t; p[i + 1] += (rgb[1]*sh - p[i + 1])*t; p[i + 2] += (rgb[2]*sh - p[i + 2])*t;
    }
    x.putImageData(d, 0, 0);
  }catch(e){}
  if(key) tintCache[k] = c;
  return c;
}

// ---------- sound ----------
var AC = null;
function beep(f, d, type, vol, slide){
  try{
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    var o = AC.createOscillator(), a = AC.createGain();
    o.type = type || 'square'; o.frequency.value = f; if(slide) o.frequency.exponentialRampToValueAtTime(slide, AC.currentTime + d);
    a.gain.value = vol || .04; a.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d);
    o.connect(a); a.connect(AC.destination); o.start(); o.stop(AC.currentTime + d);
  }catch(e){}
}

// ---------- data ----------
var COATS = [
  {id:'bay', name:'Bay', body:'#8a4b22', dark:'#5e3013', mane:'#1c1410', leg:'#2a1a12'},
  {id:'black', name:'Black', body:'#2e2c33', dark:'#19181d', mane:'#0d0c10', leg:'#1a191e', star:1},
  {id:'palomino', name:'Palomino', body:'#e2b04e', dark:'#b98530', mane:'#fff3d6', leg:'#d6a443'},
  {id:'grey', name:'Dapple grey', body:'#a9afb8', dark:'#7d838d', mane:'#e6e9ee', leg:'#8b919b', dapple:1},
  {id:'chestnut', name:'Chestnut', body:'#b9521f', dark:'#8a3912', mane:'#a04418', leg:'#fff', blaze:1},
  {id:'paint', name:'Paint', body:'#8b4a25', dark:'#5f3015', mane:'#f4ead8', leg:'#f4ead8', patch:1}
];
var COLS = ['#e23b3b', '#f08a24', '#f2cf2e', '#3fae4a', '#22a7c9', '#2f62d8', '#8a4bd0', '#ee5fa7'];
var BOWS = ['None', 'Bow', 'Braids', 'Flowers'];
// obstacle kinds: w = width, h = height. tall ones need a held jump.
var OB = {
  a:{n:'Cross rail', w:70, h:40, rail:1}, b:{n:'Rail', w:60, h:55, rail:1}, c:{n:'Oxer', w:110, h:70, rail:1, tall:1},
  d:{n:'Brick wall', w:70, h:80, tall:1}, e:{n:'Hay bales', w:90, h:50}, f:{n:'Log', w:100, h:35}, g:{n:'Hedge', w:80, h:75, tall:1},
  h:{n:'Barrels', w:130, h:50}, i:{n:'Water', w:170, h:14, water:1, tall:1}, j:{n:'Flower box', w:90, h:45},
  k:{n:'Triple bar', w:120, h:90, rail:1, tall:1}, l:{n:'Stone wall', w:80, h:90, tall:1}, m:{n:'Picnic table', w:120, h:60, tall:1},
  n:{n:'Wagon', w:150, h:85, tall:1}, o:{n:'Low branch', w:60, h:0, branch:1}, p:{n:'Mud', w:140, h:0, mud:1},
  q:{n:'Carrot', w:30, h:50, pick:1}, r:{n:'Apple', w:30, h:120, pick:1}, s:{n:'Horseshoe', w:34, h:190, pick:1}
};
var KINDS = 'abcdefghijklmnopqrs'.split('');
var BGS = [
  {id:'bg-paddock', sp:384, fd:12, n:'Paddock', sky:['#7cc6f2', '#d9f1ff'], far:'#7fb764', mid:'#5fa04d', ground:'#c9a56a', edge:'#6fae4c'},
  {id:'bg-meadow', sp:404, fd:14, n:'Meadow', sky:['#8fd0ff', '#f3fbff'], far:'#9ccf74', mid:'#74b852', ground:'#b89a5e', edge:'#7cc455'},
  {id:'bg-forest', sp:364, fd:14, n:'Forest', sky:['#4f8f6a', '#b9e0b0'], far:'#2f6a45', mid:'#22523a', ground:'#8a6a44', edge:'#3f7a40'},
  {id:'bg-beach', sp:398, fd:26, n:'Beach', sky:['#ff9a5a', '#ffe2a8'], far:'#3f86b8', mid:'#56a6cf', ground:'#ecd09a', edge:'#f6e2b6'},
  {id:'bg-arena', sp:436, fd:6, sc:1.1, y0:-56, n:'Arena', sky:['#3c3550', '#6b5f86'], far:'#4a4264', mid:'#5a5078', ground:'#c8a878', edge:'#e8e0d0'},
  {id:'bg-show', sp:391, fd:8, n:'Show ring', sky:['#5aa8ee', '#cfeaff'], far:'#b04a4a', mid:'#8a3a3a', ground:'#caa66c', edge:'#58a84a'}
];
var SPEEDS = [300, 340, 380, 420, 460];
var PH = {v0:820, g:2000, cut:.6, tapT:.59};   // jump: take-off speed, gravity, how much a short tap keeps
var MAXF = 5;

function mulberry(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
var CNAMES = ['Sunny Paddock', 'Barn Lane', 'Wildflower Meadow', 'Muddy Hills', 'Forest Trail', 'Low Branch Woods', 'Sunset Beach', 'Tide Run', 'Indoor Arena', 'Arena Lights', 'Show Qualifier', 'Grand Final'];
var CTIPS = ['Tap to hop the jumps!', 'Barrels and flower boxes: tap to hop.', 'HOLD for a big jump over tall ones!', 'Jump the mud or it slows you down.', 'Water is wide: HOLD to fly over it.', 'Hold DUCK under the low branches!', 'Picnic tables and stone walls: HOLD!', 'Triple bars and wagons need your biggest jump.', 'Quick now: the arena is fast.', 'Stay sharp under the lights.', 'Nearly there. Ride clean!', 'The Grand Final. Go for blue!'];
var POOLS = ['afbe', 'afbejh', 'afbejhcg', 'afbejhcgpd', 'abejhcgpdi', 'abehcgpdio', 'bejhcgdiolm', 'bhcgdiolmkn'];
function airT(tall){ return tall ? 2*PH.v0/PH.g : PH.tapT; }
function makeCourse(i){
  var R = mulberry(977 + i*131), pool = POOLS[Math.min(i, POOLS.length - 1)], v = 340 + i*9, n = 9 + Math.round(i*1.4), items = [], x = 760, prev = null, k, t, o, need, gap, shoe = false;
  for(k = 0; k < n; k++){
    t = pool[Math.floor(R()*pool.length)];
    if(k === 0 && i < 8) t = pool[0];
    if(prev && (t === prev || (OB[t].branch && OB[prev].branch))) t = pool[(pool.indexOf(t) + 1) % pool.length];
    o = OB[t];
    need = prev ? v*((OB[prev].branch || OB[prev].mud ? 0 : airT(OB[prev].tall)/2) + (o.branch || o.mud ? .12 : airT(o.tall)/2)) + (OB[prev].w + o.w)/2 + 70 : 0;
    gap = prev ? need + 40 + R()*Math.max(60, 250 - i*16) : 0;
    if(prev && gap > 400){ items.push({t:'q', x:Math.round((x + gap*.5)/10)*10}); }
    x += gap; x = Math.round(x/10)*10;
    items.push({t:t, x:x});
    if(!o.branch && !o.mud){
      if(o.tall && !o.water && !shoe && k > n*.4){ items.push({t:'s', x:x}); shoe = true; }
      else if(!o.tall && R() < .5) items.push({t:'r', x:x});
    }
    prev = t;
  }
  if(!shoe) items.push({t:'s', x:x});
  items.sort(function(a, b){ return a.x - b.x; });
  return {name:CNAMES[i], tip:CTIPS[i], bg:Math.floor(i/2), v:v, items:items};
}
var COURSES = []; for(var ci = 0; ci < 12; ci++) COURSES.push(makeCourse(ci));

// ---------- share codes ----------
function b36(n, len){ var s = Math.max(0, Math.round(n)).toString(36); while(s.length < len) s = '0' + s; return s; }
function sum36(s){ var t = 7, i; for(i = 0; i < s.length; i++) t = (t*31 + s.charCodeAt(i)) % 1296; return b36(t, 2); }
function encode(c){
  var it = c.items.slice().sort(function(a, b){ return a.x - b.x; }), s = '' + c.bg + c.sp;
  it.forEach(function(o){ s += o.t + b36(o.x/10, 3); });
  return 'SU1-' + s + sum36(s);
}
function decode(code){
  var s = String(code || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if(s.substr(0, 3) !== 'su1') return null; s = s.substr(3);
  if(s.length < 4 || (s.length - 4) % 4) return null;
  var body = s.substr(0, s.length - 2); if(sum36(body) !== s.substr(s.length - 2)) return null;
  var bg = +body[0], sp = +body[1], items = [], i, t, x;
  if(!(bg >= 0 && bg < BGS.length) || !(sp >= 0 && sp < SPEEDS.length)) return null;
  for(i = 2; i < body.length; i += 4){ t = body[i]; x = parseInt(body.substr(i + 1, 3), 36)*10; if(!OB[t] || isNaN(x) || x < 300 || x > 14000) return null; items.push({t:t, x:x}); }
  if(items.length > 80) return null;
  return {bg:bg, sp:sp, items:items};
}

// ---------- saved things ----------
function load(k, d){ try{ var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; }catch(e){ return d; } }
function save(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
var horse = load('sarah-horse', null), hasHorse = !!horse;
if(!horse || typeof horse !== 'object') horse = {};
horse = {coat:COATS[horse.coat] ? horse.coat : 0, col:COLS[horse.col] ? horse.col : 4, bow:BOWS[horse.bow] ? horse.bow : 0, name:typeof horse.name === 'string' ? horse.name.substr(0, 14) : ''};
var prog = load('sarah-prog', {}); if(!prog || typeof prog !== 'object') prog = {};
prog = {un:Math.max(1, Math.min(12, prog.un | 0)), rib:Array.isArray(prog.rib) ? prog.rib : [], shoe:Array.isArray(prog.shoe) ? prog.shoe : []};
var my = load('sarah-my', []); if(!Array.isArray(my)) my = [];
var SLOTS = 6;
function hname(){ return horse.name.trim() || 'Your horse'; }

// ---------- drawing helpers ----------
function txt(s, x, y, size, col, align, stroke, mw){
  g.font = 'bold ' + size + 'px ' + FONT; g.textAlign = align || 'center'; g.textBaseline = 'middle';
  if(stroke){ g.lineWidth = Math.max(3, size*.22); g.strokeStyle = stroke; g.lineJoin = 'round'; if(mw) g.strokeText(s, x, y, mw); else g.strokeText(s, x, y); }
  g.fillStyle = col || '#fff'; if(mw) g.fillText(s, x, y, mw); else g.fillText(s, x, y);
}
function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function ell(x, y, a, b, rot){ g.beginPath(); g.ellipse(x, y, a, b, rot || 0, 0, 6.2832); }
var BT = [];
function button(x, y, w, h, label, fn, o){
  o = o || {};
  g.fillStyle = o.shadow || 'rgba(0,0,0,.35)'; rr(x, y + 4, w, h, o.r || 12); g.fill();
  g.fillStyle = o.off ? '#6b6258' : (o.bg || '#c8532b'); rr(x, y, w, h, o.r || 12); g.fill();
  if(o.sel){ g.lineWidth = 4; g.strokeStyle = '#ffe14a'; g.stroke(); }
  if(label) txt(label, x + w/2, y + h/2 + 1, o.size || 18, o.fg || '#fff');
  if(fn && !o.off) BT.push({x:x, y:y, w:w, h:h, fn:fn});
}
function cell(name, cols, rows, i, x, y, w, h){ var im = img[name], fw = im.naturalWidth/cols, fh = im.naturalHeight/rows; g.drawImage(im, (i % cols)*fw, Math.floor(i/cols)*fh, fw, fh, x, y, w, h); }

// The stand-in horse and rider, drawn in code. (x, y) is the ground under the middle of the horse.
function leg(hx, hy, a, bend, c, wrap, hoof){
  var kx = hx + Math.sin(a)*36, ky = hy + Math.cos(a)*36, b = a - bend, fx = kx + Math.sin(b)*38, fy = ky + Math.cos(b)*38;
  g.lineCap = 'round'; g.strokeStyle = c.dark; g.lineWidth = 13; g.beginPath(); g.moveTo(hx, hy); g.lineTo(kx, ky); g.stroke();
  g.strokeStyle = c.leg; g.lineWidth = 9; g.beginPath(); g.moveTo(kx, ky); g.lineTo(fx, fy); g.stroke();
  g.strokeStyle = wrap; g.lineWidth = 12; g.beginPath(); g.moveTo(kx + (fx - kx)*.3, ky + (fy - ky)*.3); g.lineTo(kx + (fx - kx)*.78, ky + (fy - ky)*.78); g.stroke();
  g.strokeStyle = hoof; g.lineWidth = 11; g.beginPath(); g.moveTo(fx - Math.sin(b)*3, fy - Math.cos(b)*3); g.lineTo(fx, fy); g.stroke();
}
function drawHorse(x, y, s, hs, o){
  var c = COATS[hs.coat], col = COLS[hs.col], name = 'horse-' + c.id;
  if(o.rider !== false && pic(name)){
    var sh = tint(img[name], col, name), fr = o.pose === 'stumble' ? 7 : o.pose === 'jump' ? (o.vy < -250 ? 4 : o.vy < 350 ? 5 : 6) : Math.floor(((o.ph % 1) + 1) % 1*4), k = HS.f*s;
    g.fillStyle = 'rgba(0,0,0,.2)'; ell(x + 6*s, y + (o.lift || 0) + 2, 86*s*(1 - Math.min(.5, (o.lift || 0)/400)), 9*s); g.fill();
    g.save(); g.translate(x, y + 3*s);
    var fx0 = (fr % 4)*HS.cw, fy0 = Math.floor(fr/4)*HS.ch, my = MANE[fr][1];
    var dn = 'duck-' + c.id, dk = o.duck && (o.pose || 'gallop') === 'gallop' ? pic(dn) : null;
    if(dk){   // real ducking picture for this coat
      var ds = tint(dk, col, dn), z = DK.f*s;
      g.drawImage(ds, 0, 0, DK.cw, DK.ch, -DK.ax*z, -DK.ch*z, DK.cw*z, DK.ch*z);
      if(hs.bow && img.bows) deco(hs.bow, col, (DK.mane[0] - DK.ax)*z, (DK.mane[1] - DK.ch)*z, DK.mane[2], 40*s);
      g.restore(); return;
    }
    if(o.duck){   // no duck picture yet: the legs and body stay, the rider and the horse's head and neck squash down low
      var yc = 205, q = .55;
      g.drawImage(sh, fx0, fy0 + yc, HS.cw, HS.ch - yc, -HS.ax*k, -(HS.ch - yc)*k, HS.cw*k, (HS.ch - yc)*k);
      g.drawImage(sh, fx0, fy0, HS.cw, yc, -HS.ax*k, -(HS.ch - yc)*k - yc*q*k, HS.cw*k, yc*q*k + .5);
      my = yc - (yc - my)*q;
    }
    else g.drawImage(sh, fx0, fy0, HS.cw, HS.ch, -HS.ax*k, -HS.ch*k, HS.cw*k, HS.ch*k);
    if(hs.bow && img.bows) deco(hs.bow, col, (MANE[fr][0] - HS.ax)*k, (my - HS.ch)*k, MANE[fr][2], 46*s);
    g.restore();
    return;
  }
  if(o.rider === false && img['horse-stand']){
    var st = tint(img['horse-stand'], col, 'horse-stand'), z = ST.f*s;
    g.fillStyle = 'rgba(0,0,0,.2)'; ell(x, y, 110*z, 10*z); g.fill();
    g.drawImage(st, hs.coat*ST.cw, 0, ST.cw, ST.ch, x - ST.cw*z/2, y - ST.ch*z + 4*z, ST.cw*z, ST.ch*z);
    if(hs.bow && img.bows){ g.save(); g.translate(x - ST.cw*z/2, y - ST.ch*z + 4*z); deco(hs.bow, col, ST.mane[0]*z, ST.mane[1]*z, ST.mane[2], 70*z); g.restore(); }
    return;
  }
  var ph = (o.ph || 0)*6.2832, pose = o.pose || 'gallop', duck = o.duck || 0, A = [0, 0, 0, 0], Bn = [0, 0, 0, 0], bob = 0, rot = 0, i;
  if(pose === 'gallop'){ for(i = 0; i < 4; i++){ var q = ph + [0, .9, 3.3, 4.1][i]; A[i] = Math.sin(q)*.75; Bn[i] = Math.max(0, Math.cos(q))*1.1; } bob = Math.sin(ph*2)*3; rot = Math.sin(ph)*.04; }
  else if(pose === 'jump'){ var up = Math.max(-1, Math.min(1, o.vy/700)); rot = up*.42; A = [-.9 + up*.2, -.7 + up*.2, 1.05, .85]; Bn = [.25, .35, 1.7, 1.5]; }
  else if(pose === 'stumble'){ rot = -.16; A = [.5, .6, .9, 1.0]; Bn = [.1, .1, .2, .2]; }
  else if(pose === 'walk'){ for(i = 0; i < 4; i++){ A[i] = Math.sin(ph + [0, 3.14, 1.57, 4.71][i])*.28; Bn[i] = Math.max(0, Math.cos(ph + [0, 3.14, 1.57, 4.71][i]))*.3; } }
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.18)'; ell(0, (o.lift || 0)/s, 80, 9); g.fill();
  g.translate(0, -84 + bob); g.rotate(rot); g.translate(0, 84 - bob - (pose === 'jump' ? 0 : 0));
  var by = -94 + bob;
  // tail
  g.strokeStyle = c.mane; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(-58, by - 12); g.quadraticCurveTo(-98, by - 30 + Math.sin(ph)*8, -104, by + 30 + Math.cos(ph)*10); g.stroke();
  // far legs
  g.globalAlpha = 1; leg(-40, by + 14, A[1], Bn[1], {dark:c.dark, leg:c.leg}, shade(col), '#151515'); leg(42, by + 14, A[3], Bn[3], {dark:c.dark, leg:c.leg}, shade(col), '#151515');
  // body
  g.fillStyle = c.body; ell(0, by, 64, 31); g.fill();
  if(c.patch){ g.fillStyle = '#f4ead8'; ell(-22, by - 6, 22, 17, .4); g.fill(); ell(30, by + 10, 16, 12, -.3); g.fill(); }
  if(c.dapple){ g.fillStyle = 'rgba(255,255,255,.35)'; for(i = 0; i < 9; i++){ ell(-46 + i*11, by + (i % 3)*9 - 2, 5, 5); g.fill(); } }
  // near legs
  leg(-46, by + 12, A[0], Bn[0], {dark:c.body, leg:c.leg}, col, '#222'); leg(46, by + 12, A[2], Bn[2], {dark:c.body, leg:c.leg}, col, '#222');
  // neck and head
  var hx = 96 + duck*6, hy = by - 62 + duck*34;
  g.fillStyle = c.body; g.beginPath(); g.moveTo(30, by - 24); g.lineTo(60, by + 6); g.lineTo(hx - 4, hy + 14); g.lineTo(hx - 26, hy - 4); g.closePath(); g.fill();
  ell(hx + 8, hy + 6, 25, 13, .5); g.fill();
  g.beginPath(); g.moveTo(hx - 14, hy - 6); g.lineTo(hx - 12, hy - 24); g.lineTo(hx - 2, hy - 8); g.closePath(); g.fill();
  if(c.blaze){ g.fillStyle = '#fff'; ell(hx + 12, hy + 6, 14, 4, .5); g.fill(); }
  if(c.star){ g.fillStyle = '#fff'; ell(hx, hy - 1, 4, 4); g.fill(); }
  g.fillStyle = '#111'; ell(hx + 2, hy + 1, 3, 3); g.fill(); ell(hx + 27, hy + 15, 2, 2); g.fill();
  // mane
  g.strokeStyle = c.mane; g.lineWidth = 10; g.beginPath(); g.moveTo(34, by - 28); g.lineTo(hx - 22, hy - 8); g.stroke();
  if(c.patch){ g.strokeStyle = '#3a2416'; g.lineWidth = 10; g.beginPath(); g.moveTo(34, by - 28); g.lineTo((34 + hx - 22)/2, (by - 28 + hy - 8)/2); g.stroke(); }
  // bridle and reins
  g.strokeStyle = '#3a2410'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(hx + 16, hy - 2); g.lineTo(hx + 12, hy + 16); g.stroke();
  // mane decoration
  var mx = (34 + hx - 22)/2, myy = (by - 28 + hy - 8)/2;
  if(hs.bow === 1){ g.fillStyle = col; g.beginPath(); g.moveTo(mx, myy); g.lineTo(mx - 14, myy - 12); g.lineTo(mx - 14, myy + 8); g.closePath(); g.fill(); g.beginPath(); g.moveTo(mx, myy); g.lineTo(mx + 12, myy - 14); g.lineTo(mx + 14, myy + 6); g.closePath(); g.fill(); g.fillStyle = shade(col); ell(mx, myy, 4, 4); g.fill(); }
  if(hs.bow === 2){ g.fillStyle = col; for(i = 0; i < 4; i++){ ell(38 + (hx - 60)*i/3, by - 30 + (hy - by + 22)*i/3, 5, 5); g.fill(); } }
  if(hs.bow === 3){ for(i = 0; i < 5; i++){ g.fillStyle = i % 2 ? '#fff' : col; ell(hx - 24 + i*6, hy - 14 - Math.sin(i*.8)*5, 5, 5); g.fill(); g.fillStyle = '#f2cf2e'; ell(hx - 24 + i*6, hy - 14 - Math.sin(i*.8)*5, 2, 2); g.fill(); } }
  // saddle pad and saddle
  g.fillStyle = col; rr(-26, by - 36, 50, 34, 8); g.fill(); g.strokeStyle = shade(col); g.lineWidth = 2; g.stroke();
  g.fillStyle = '#5a3418'; rr(-20, by - 40, 38, 14, 7); g.fill();
  if(o.rider !== false){
    var lean = .28 + duck*.85 + (pose === 'jump' ? .25 : 0) - (pose === 'stumble' ? .7 : 0), sx = -2, sy = by - 40, tx = sx + Math.sin(lean)*46, ty = sy - Math.cos(lean)*46;
    // leg and boot
    g.lineCap = 'round'; g.strokeStyle = '#efe6d2'; g.lineWidth = 12; g.beginPath(); g.moveTo(sx, sy + 2); g.lineTo(sx + 12, sy + 24); g.stroke();
    g.strokeStyle = '#231a14'; g.lineWidth = 10; g.beginPath(); g.moveTo(sx + 12, sy + 24); g.lineTo(sx + 8, sy + 50); g.stroke(); g.beginPath(); g.moveTo(sx + 8, sy + 50); g.lineTo(sx + 18, sy + 51); g.stroke();
    // jacket
    g.strokeStyle = '#1f6f8f'; g.lineWidth = 20; g.beginPath(); g.moveTo(sx, sy); g.lineTo(tx, ty); g.stroke();
    // arm to the reins
    g.strokeStyle = '#185a75'; g.lineWidth = 8; g.beginPath(); g.moveTo(tx - 2, ty + 10); g.lineTo(tx + 22, ty + 30); g.stroke();
    g.strokeStyle = '#3a2410'; g.lineWidth = 2; g.beginPath(); g.moveTo(tx + 22, ty + 30); g.lineTo(hx + 12, hy + 14); g.stroke();
    // head, hair, helmet
    var px = tx + Math.sin(lean)*16, py = ty - Math.cos(lean)*16;
    g.strokeStyle = '#7a4a22'; g.lineWidth = 7; g.beginPath(); g.moveTo(px - 8, py + 2); g.quadraticCurveTo(px - 22, py + 10, px - 20 + Math.sin(ph)*3, py + 24); g.stroke();
    g.fillStyle = '#f2c9a0'; ell(px, py, 12, 12); g.fill();
    g.fillStyle = '#1b1b22'; g.beginPath(); g.arc(px, py - 2, 13, 3.3, 6.2); g.lineTo(px + 19, py - 1); g.lineTo(px - 13, py - 1); g.closePath(); g.fill();
    g.fillStyle = '#111'; ell(px + 6, py + 2, 1.8, 1.8); g.fill();
    g.strokeStyle = '#a0522d'; g.lineWidth = 1.6; g.beginPath(); g.arc(px + 5, py + 5, 4, .3, 1.8); g.stroke();
  }
  g.restore();
}
// mane decoration from the bows sheet (bow, braids, flowers), recoloured like the saddle pad
function deco(b, col, x, y, rot, size){
  var t = tint(img.bows, col, 'bows'), w = size*(b === 1 ? 1 : 1.35), h = w*150/168;
  g.save(); g.translate(x, y); g.rotate(rot + (b === 1 ? .5 : 0)); g.drawImage(t, (b - 1)*168, 0, 168, 150, -w/2, -h*(b === 1 ? .5 : .3), w, h); g.restore();
}
var shadeCache = {};
function shade(c){ if(shadeCache[c]) return shadeCache[c]; var r = hex(c); return shadeCache[c] = 'rgb(' + Math.round(r[0]*.68) + ',' + Math.round(r[1]*.68) + ',' + Math.round(r[2]*.68) + ')'; }

// Stand-in obstacles. (x, gy) is the ground under the middle.
function post(x, h){ g.fillStyle = '#fff'; g.fillRect(x - 5, -h, 10, h); g.fillStyle = '#d23b3b'; g.fillRect(x - 5, -h, 10, 8); g.fillRect(x - 5, -h*.5, 10, 6); g.fillStyle = '#b9b9b9'; g.fillRect(x - 9, -4, 18, 4); }
function rail(x1, y1, x2, y2, c){ g.lineCap = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.strokeStyle = c; g.setLineDash([14, 14]); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.setLineDash([]); }
function drawOb(t, x, gy, s, hit, tm){
  var o = OB[t], w = o.w, h = o.h, i, sheet = 'abcdefgh'.indexOf(t) >= 0 ? 'jumps-a' : 'ijklmnop'.indexOf(t) >= 0 ? 'jumps-b' : 'extras';
  if(img[sheet]){
    var P = PICS[t], dh = P[4]*s, dw = dh*P[2]/P[3];
    if(o.pick){ part(t, x - dw/2, gy - h*VZ*s - dh/2 + Math.sin(tm*4 + x)*4*s, dw, dh); }
    else if(o.branch){
      dw = 180*s; dh = dw*P[3]/P[2];
      g.strokeStyle = '#6b3f1d'; g.lineWidth = 13*s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 62*s, gy - 211*s); g.quadraticCurveTo(x + 96*s, gy - 300*s, x + 84*s, gy - 470*s); g.stroke();
      g.strokeStyle = '#8a5a2e'; g.lineWidth = 5*s; g.beginPath(); g.moveTo(x + 60*s, gy - 211*s); g.quadraticCurveTo(x + 93*s, gy - 300*s, x + 81*s, gy - 470*s); g.stroke();
      part(t, x - dw/2, gy - 160*s - dh + (hit ? 5*s : 0), dw, dh);
    }
    else if(o.mud){ dw = 156*s; part(t, x - dw/2, gy - 14*s, dw, 40*s); }
    else if(o.water){ dw = 176*s; dh = dw*P[3]/P[2]; part(t, x - dw/2, gy - dh + 12*s, dw, dh); }
    else {
      part(t, x - dw/2, gy - dh + 5*s, dw, dh);
      if(hit && o.rail) part('fallen', x - 10*s, gy - 22*s, 96*s, 36*s);
    }
    return;
  }
  g.save(); g.translate(x, gy); g.scale(s, s);
  if(t === 'a'){ post(-32, 62); post(32, 62); if(hit){ rail(-30, -6, 34, -3, '#2f62d8'); rail(-36, -2, 28, -8, '#2f62d8'); } else { rail(-32, -52, 32, -22, '#2f62d8'); rail(-32, -22, 32, -52, '#2f62d8'); } }
  else if(t === 'b'){ post(-27, 78); post(27, 78); if(hit) rail(-30, -5, 30, -3, '#d23b3b'); else rail(-27, -h + 4, 27, -h + 4, '#d23b3b'); rail(-27, -28, 27, -28, '#d23b3b'); }
  else if(t === 'c'){ post(-50, 90); post(-18, 90); post(18, 90); post(50, 90); rail(-50, -34, -18, -34, '#3fae4a'); rail(18, -34, 50, -34, '#3fae4a'); if(hit){ rail(-40, -5, 20, -3, '#3fae4a'); rail(-10, -4, 46, -6, '#3fae4a'); } else { rail(-50, -h + 6, -18, -h + 6, '#3fae4a'); rail(18, -h + 4, 50, -h + 4, '#3fae4a'); } }
  else if(t === 'd' || t === 'l'){ var st = t === 'l'; g.fillStyle = st ? '#8d8f96' : '#b5472f'; rr(-w/2, -h, w, h, 5); g.fill(); g.strokeStyle = st ? '#5d5f66' : '#e9d3c2'; g.lineWidth = 2; for(i = 1; i < 5; i++){ g.beginPath(); g.moveTo(-w/2, -h*i/5); g.lineTo(w/2, -h*i/5); g.stroke(); } for(i = 0; i < 10; i++){ var bx = -w/2 + ((i*29) % (w - 8)) + 6, byy = -h*((i % 5))/5; g.beginPath(); g.moveTo(bx, byy); g.lineTo(bx, byy - h/5); g.stroke(); } g.fillStyle = st ? '#b8bac0' : '#e9d3c2'; rr(-w/2 - 4, -h - 7, w + 8, 10, 4); g.fill(); }
  else if(t === 'e'){ for(i = 0; i < 3; i++){ var ex = [-22, 22, 0][i], ey = [0, 0, -26][i]; g.fillStyle = '#e8c24a'; rr(ex - 22, ey - 26, 44, 26, 4); g.fill(); g.strokeStyle = '#a8842a'; g.lineWidth = 2; g.stroke(); g.beginPath(); g.moveTo(ex - 8, ey - 26); g.lineTo(ex - 8, ey); g.moveTo(ex + 8, ey - 26); g.lineTo(ex + 8, ey); g.stroke(); } }
  else if(t === 'f'){ g.fillStyle = '#7a4a22'; rr(-w/2, -h, w, h, 16); g.fill(); g.fillStyle = '#c99a5c'; ell(w/2 - 8, -h/2, 9, h/2 - 2); g.fill(); g.strokeStyle = '#7a4a22'; g.lineWidth = 2; ell(w/2 - 8, -h/2, 4, h/4); g.stroke(); g.fillStyle = '#4c9a3a'; ell(-20, -h, 9, 5, -.4); g.fill(); }
  else if(t === 'g'){ post(-36, 60); post(36, 60); g.fillStyle = '#2f7d32'; for(i = 0; i < 6; i++){ ell(-28 + i*11, -h + 22 + (i % 2)*6, 16, 22); g.fill(); } g.fillStyle = '#3f9a42'; rr(-34, -46, 68, 46, 8); g.fill(); g.fillStyle = '#58b85a'; for(i = 0; i < 5; i++){ ell(-24 + i*12, -h + 12 + (i % 2)*8, 6, 6); g.fill(); } }
  else if(t === 'h'){ for(i = 0; i < 3; i++){ g.fillStyle = ['#2f62d8', '#f2f2f2', '#d23b3b'][i]; rr(-63 + i*43, -h, 40, h, 9); g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-63 + i*43, -h*.33); g.lineTo(-23 + i*43, -h*.33); g.moveTo(-63 + i*43, -h*.66); g.lineTo(-23 + i*43, -h*.66); g.stroke(); } }
  else if(t === 'i'){ g.fillStyle = '#2a8ad6'; rr(-w/2, -6, w, 14, 7); g.fill(); g.fillStyle = '#8fd0ff'; for(i = 0; i < 4; i++){ rr(-w/2 + 16 + i*40, -3 + Math.sin(tm*3 + i)*1.5, 22, 3, 2); g.fill(); } post(-w/2 + 4, 26); post(-w/2 + 40, 26); rail(-w/2 + 4, -18, -w/2 + 40, -18, '#2a8ad6'); if(hit){ g.fillStyle = 'rgba(200,235,255,.9)'; for(i = 0; i < 5; i++){ ell(-30 + i*18, -24 - (i % 2)*14, 5, 8); g.fill(); } } }
  else if(t === 'j'){ g.fillStyle = '#fff'; rr(-w/2, -32, w, 32, 5); g.fill(); g.strokeStyle = '#c9c9c9'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#3f9a42'; rr(-w/2 + 4, -40, w - 8, 12, 6); g.fill(); for(i = 0; i < 6; i++){ g.fillStyle = ['#ee5fa7', '#f2cf2e', '#e23b3b'][i % 3]; ell(-34 + i*14, -44 - (i % 2)*4, 6, 6); g.fill(); } }
  else if(t === 'k'){ for(i = 0; i < 3; i++){ var kx = -44 + i*44, kh = 52 + i*22; post(kx, kh + 10); if(hit && i === 2) rail(kx - 26, -4, kx + 26, -6, '#8a4bd0'); else rail(kx - 20, -kh, kx + 20, -kh, '#8a4bd0'); } }
  else if(t === 'm'){ g.fillStyle = '#b5793f'; rr(-w/2 + 8, -h, w - 16, 10, 4); g.fill(); rr(-w/2, -32, w, 8, 4); g.fill(); g.strokeStyle = '#7a4a22'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-30, -h + 6); g.lineTo(-46, 0); g.moveTo(30, -h + 6); g.lineTo(46, 0); g.stroke(); g.fillStyle = '#e23b3b'; rr(-14, -h - 10, 28, 10, 3); g.fill(); }
  else if(t === 'n'){ g.fillStyle = '#b5472f'; rr(-w/2 + 12, -h + 8, w - 30, 44, 6); g.fill(); g.fillStyle = '#e8c24a'; rr(-w/2 + 18, -h - 6, w - 42, 18, 8); g.fill(); g.strokeStyle = '#5a3418'; g.lineWidth = 6; g.beginPath(); g.moveTo(w/2 - 18, -h + 40); g.lineTo(w/2 + 2, -h + 30); g.stroke(); for(i = 0; i < 2; i++){ var wx = -40 + i*70; g.fillStyle = '#5a3418'; ell(wx, -22, 22, 22); g.fill(); g.fillStyle = '#d9b06c'; ell(wx, -22, 15, 15); g.fill(); g.fillStyle = '#5a3418'; ell(wx, -22, 4, 4); g.fill(); } }
  else if(t === 'o'){ g.strokeStyle = '#6a4222'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(40, -GY); g.quadraticCurveTo(30, -190, -40, -128); g.stroke(); g.fillStyle = '#2f7d32'; for(i = 0; i < 6; i++){ ell(-46 + i*16, -128 - (i % 2)*12 + (hit ? 6 : 0), 20, 15); g.fill(); } g.fillStyle = '#58b85a'; for(i = 0; i < 4; i++){ ell(-38 + i*20, -136 + (i % 2)*10, 8, 6); g.fill(); } g.fillStyle = 'rgba(255,225,74,.9)'; g.beginPath(); g.moveTo(-10, -84); g.lineTo(10, -84); g.lineTo(0, -68); g.closePath(); g.fill(); }
  else if(t === 'p'){ g.fillStyle = '#5a3a20'; ell(0, 4, w/2, 9); g.fill(); g.fillStyle = '#7a5230'; ell(-20, 2, 30, 4); g.fill(); ell(30, 5, 18, 3); g.fill(); }
  else if(t === 'q'){ g.translate(0, -h + Math.sin(tm*4 + x)*4); g.rotate(-.5); g.fillStyle = '#f08a24'; g.beginPath(); g.moveTo(-6, -14); g.lineTo(6, -14); g.lineTo(0, 18); g.closePath(); g.fill(); g.fillStyle = '#3fae4a'; ell(-4, -19, 3, 8, -.3); g.fill(); ell(4, -19, 3, 8, .3); g.fill(); }
  else if(t === 'r'){ g.translate(0, -h + Math.sin(tm*4 + x)*4); g.fillStyle = '#e23b3b'; ell(0, 0, 14, 13); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; ell(-5, -5, 4, 3); g.fill(); g.strokeStyle = '#5a3418'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -11); g.lineTo(3, -19); g.stroke(); g.fillStyle = '#3fae4a'; ell(9, -17, 6, 3, -.4); g.fill(); }
  else if(t === 's'){ g.translate(0, -h + Math.sin(tm*4 + x)*4); g.strokeStyle = '#8a6a10'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 13, 2.4, 7.0); g.stroke(); g.strokeStyle = '#ffd84a'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 13, 2.4, 7.0); g.stroke(); g.fillStyle = '#fff'; ell(-7, -9, 2.5, 2.5); g.fill(); }
  g.restore();
}
function gate(x, gy, s, label, c){
  var i = label === 'START' ? 3 : 4;
  if(img.extras){ var gw = 340*s, gh = gw*183/240; part(i === 3 ? 'start' : 'finish', x - gw/2, gy - gh + 8*s, gw, gh); return; }
  g.save(); g.translate(x, gy); g.scale(s, s);
  g.fillStyle = '#fff'; g.fillRect(-8, -200, 12, 200); g.fillStyle = c; g.fillRect(-8, -200, 12, 20);
  g.fillStyle = c; rr(-6, -196, 150, 44, 6); g.fill(); g.restore();
  txt(label, x + 68*s, gy - 174*s, 24*s, '#fff');
}
function drawBg(b, scroll, gy){
  var T = BGS[b], i, x;
  if(img[T.id]){
    var im = img[T.id], sc = T.sc || 1, bw = 1120*sc, bh = 560*sc, y0 = (T.y0 || 0) + gy - GY, off;
    if(y0 > 0){ g.fillStyle = T.sky[0]; g.fillRect(0, 0, W, y0 + 2); }
    off = -(((scroll*.35) % bw) + bw) % bw; for(x = off; x < W; x += bw) g.drawImage(im, x, y0, bw, bh);
    if(!T.near){   // the ground strip, with a soft top edge so the join does not show
      var c = document.createElement('canvas'), q = c.getContext('2d'), top = T.sp - T.fd, gr0;
      c.width = 1120; c.height = 560 - top; q.drawImage(im, 0, top, 1120, 560 - top, 0, 0, 1120, 560 - top);
      gr0 = q.createLinearGradient(0, 0, 0, T.fd); gr0.addColorStop(0, '#000'); gr0.addColorStop(1, 'rgba(0,0,0,0)');
      q.globalCompositeOperation = 'destination-out'; q.fillStyle = gr0; q.fillRect(0, 0, 1120, T.fd);
      T.near = c; T.top = top;
    }
    off = -((scroll % bw) + bw) % bw; for(x = off; x < W; x += bw) g.drawImage(T.near, x, y0 + T.top*sc, bw, T.near.height*sc);
    return;
  }
  else {
    var gr = g.createLinearGradient(0, 0, 0, gy); gr.addColorStop(0, T.sky[0]); gr.addColorStop(1, T.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, W, gy);
    var o1 = -((scroll*.15) % 480), o2 = -((scroll*.4) % 320);
    if(b === 4){ g.fillStyle = T.far; g.fillRect(0, gy - 190, W, 190); for(x = o2; x < W + 320; x += 320){ g.fillStyle = ['#e23b3b', '#f2cf2e', '#2f62d8'][Math.abs(Math.round((x - o2)/320)) % 3]; g.beginPath(); g.moveTo(x + 40, gy - 190); g.lineTo(x + 100, gy - 190); g.lineTo(x + 70, gy - 120); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,240,180,.8)'; ell(x + 220, 40, 26, 10); g.fill(); } g.fillStyle = T.edge; g.fillRect(0, gy - 44, W, 44); g.fillStyle = '#b0a898'; g.fillRect(0, gy - 48, W, 6); }
    else if(b === 5){ g.fillStyle = T.far; g.fillRect(0, gy - 170, W, 130); for(x = o1 - 480; x < W + 480; x += 14){ g.fillStyle = ['#f2c9a0', '#ffd84a', '#8fd0ff', '#fff', '#ee5fa7'][Math.abs(Math.round((x - o1)/14)*7) % 5]; ell(x, gy - 150 + (Math.abs(Math.round((x - o1)/14)) % 4)*26, 5, 5); g.fill(); } g.fillStyle = '#fff'; g.fillRect(0, gy - 44, W, 8); g.fillStyle = T.edge; g.fillRect(0, gy - 36, W, 36); }
    else {
      g.fillStyle = T.far; g.beginPath(); g.moveTo(0, gy); for(x = o1 - 480; x <= W + 480; x += 40) g.lineTo(x, gy - 90 - Math.sin((x - o1)*.0131)*40 - (b === 3 ? -60 : 0)); g.lineTo(W, gy); g.closePath(); g.fill();
      if(b === 3){ g.fillStyle = 'rgba(255,240,200,.9)'; ell(700, 150, 46, 46); g.fill(); g.fillStyle = T.mid; g.fillRect(0, gy - 50, W, 50); g.fillStyle = 'rgba(255,255,255,.6)'; for(x = o2; x < W + 320; x += 160){ rr(x, gy - 30 + Math.sin(x)*6, 70, 4, 2); g.fill(); } }
      else for(x = o2 - 320; x < W + 320; x += 160){
        var k = Math.abs(Math.round((x - o2)/160)) % 2;
        if(b === 2){ g.fillStyle = '#5a3a20'; g.fillRect(x + 30, gy - 230, 22, 230); g.fillStyle = T.mid; ell(x + 41, gy - 250, 70, 80); g.fill(); g.fillStyle = '#2d6a44'; ell(x + 110, gy - 180, 50, 60); g.fill(); }
        else if(b === 0){ if(k){ g.fillStyle = '#b5372f'; g.fillRect(x + 20, gy - 110, 80, 70); g.beginPath(); g.moveTo(x + 10, gy - 110); g.lineTo(x + 60, gy - 150); g.lineTo(x + 110, gy - 110); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(x + 48, gy - 80, 24, 40); } g.fillStyle = '#fff'; g.fillRect(x, gy - 38, 160, 5); g.fillRect(x, gy - 22, 160, 5); g.fillRect(x + 4, gy - 46, 7, 46); g.fillRect(x + 84, gy - 46, 7, 46); }
        else { g.fillStyle = T.mid; ell(x + 60, gy - 30, 110, 40); g.fill(); for(i = 0; i < 5; i++){ g.fillStyle = ['#ee5fa7', '#f2cf2e', '#fff', '#8a4bd0', '#e23b3b'][i]; ell(x + 10 + i*30, gy - 22 - (i % 2)*18, 5, 5); g.fill(); } }
      }
    }
  }
  g.fillStyle = T.ground; g.fillRect(0, gy, W, H - gy);
  g.fillStyle = T.edge; g.fillRect(0, gy - 2, W, 8);
  g.fillStyle = 'rgba(0,0,0,.07)'; for(x = -((scroll) % 90); x < W; x += 90) ell(x + 30, gy + 30 + ((Math.round((x + scroll)/90)*37) % 60), 14, 3), g.fill();
}
function ribbon(x, y, s, r){
  if(r < 0) return;
  if(img.ribbons){ g.drawImage(img.ribbons, r*160, 0, 160, 200, x - 36*s, y - 45*s, 72*s, 90*s); return; }
  var c = ['#2f62d8', '#d23b3b', '#f2cf2e', '#3fae4a'][r], i;
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = c; g.beginPath(); g.moveTo(-10, 12); g.lineTo(-18, 46); g.lineTo(-8, 38); g.lineTo(-2, 48); g.lineTo(2, 12); g.closePath(); g.fill(); g.beginPath(); g.moveTo(10, 12); g.lineTo(18, 46); g.lineTo(8, 38); g.lineTo(2, 48); g.lineTo(-2, 12); g.closePath(); g.fill();
  for(i = 0; i < 12; i++){ ell(Math.cos(i*.5236)*20, Math.sin(i*.5236)*20, 8, 8); g.fill(); }
  g.fillStyle = '#fff'; ell(0, 0, 17, 17); g.fill(); g.restore();
  txt(['1st', '2nd', '3rd', 'OK'][r], x, y + 1, 13*s, c);
}
var RIBN = ['Blue ribbon: a perfect round!', 'Red ribbon: second place', 'Yellow ribbon: third place', 'Green ribbon: you finished!'];

// ---------- game state ----------
var mode = 'title', S = null, tm = 0, auto = true, Bd = null, stablePh = 0;
function setMode(m){
  mode = m;
  $('title').classList.toggle('on', m === 'title'); $('back').classList.toggle('on', m === 'title');
  $('name').classList.toggle('on', m === 'stable'); if(m === 'stable') $('name').value = horse.name; else $('name').blur();
}
function saveHorse(){ hasHorse = true; save('sarah-horse', horse); }

function begin(course, info){
  var items = course.items.map(function(o){ return {t:o.t, x:o.x, hit:false, got:false}; }).sort(function(a, b){ return a.x - b.x; });
  var last = items.length ? items[items.length - 1].x : 600;
  S = {info:info, name:course.name, tip:course.tip, bg:course.bg, v:course.v, items:items, len:last + 650, x:0, h:0, vy:0, air:false, held:false, duck:false, sp:1, stun:0, mudT:0,
    faults:0, carrots:0, total:items.filter(function(o){ return o.t === 'q' || o.t === 'r'; }).length, shoe:false, hasShoe:items.some(function(o){ return o.t === 's'; }), hasBranch:items.some(function(o){ return o.t === 'o'; }),
    t:0, ph:0, fx:[], over:false, done:0, res:null, msg:course.tip || '', msgT:course.tip ? 3.2 : 0};
  setMode('ride');
}
function startCourse(i){ if(i < 0 || i >= COURSES.length) return; begin(COURSES[i], {kind:'course', i:i}); }
function startCustom(c, from, slot){ begin({name:from === 'build' ? 'Test ride' : 'My course ' + (slot + 1), tip:'', bg:c.bg, v:SPEEDS[c.sp], items:c.items}, {kind:from, slot:slot}); }

function press(){ if(!S || S.over) return; S.held = true; if(!S.air && S.stun <= 0){ S.air = true; S.vy = -PH.v0; S.duck = false; beep(420, .12, 'triangle', .05, 700); S.fx.push({k:'dust', x:S.x - 30, y:0, t:0, d:.4}); } }
function release(){ if(!S) return; S.held = false; if(S.air && S.vy < 0) S.vy *= PH.cut; }
function setDuck(b){ if(S) S.duckKey = !!b; }
function fault(o, word){
  o.hit = true; S.faults++; S.stun = .5; S.sp = .45;
  S.fx.push({k:'txt', s:word, x:o.x, y:OB[o.t].h + 90, t:0, d:.9, c:'#ffe14a'});
  S.fx.push({k:OB[o.t].water ? 'splash' : 'dirt', x:o.x, y:0, t:0, d:.6}); S.face = 2; S.faceT = 1;
  beep(170, .2, 'sawtooth', .06, 80);
  if(S.faults >= MAXF) finish(false);
}
function finish(won){
  if(S.over) return; S.over = true;
  var r = won ? (S.faults === 0 ? 0 : S.faults === 1 ? 1 : S.faults === 2 ? 2 : 3) : -1, best = false;
  if(won && S.info.kind === 'course'){
    var i = S.info.i; if(prog.rib[i] == null || r < prog.rib[i]){ prog.rib[i] = r; best = true; }
    if(S.shoe) prog.shoe[i] = 1;
    prog.un = Math.max(prog.un, Math.min(12, i + 2)); save('sarah-prog', prog);
  }
  S.res = {won:won, rib:r, faults:S.faults, carrots:S.carrots, total:S.total, shoe:S.shoe, time:S.t, best:best};
  if(won){ beep(523, .15, 'square', .05); setTimeout(function(){ beep(659, .15, 'square', .05); }, 150); setTimeout(function(){ beep(784, .3, 'square', .05); }, 300); }
  else beep(200, .5, 'sawtooth', .05, 70);
}
function update(dt){
  tm += dt; stablePh += dt;
  if(mode !== 'ride' || !S) return;
  if(S.over){ S.done += dt; S.ph += dt*(S.res.won ? 1.2 : 0); if(S.res.won) S.x += S.v*.5*dt; return; }
  S.t += dt; if(S.msgT > 0) S.msgT -= dt; if(S.faceT > 0) S.faceT -= dt;
  if(S.stun > 0) S.stun -= dt; else S.sp = Math.min(1, S.sp + dt*1.6);
  var inMud = false, i, o, d, dx, hw;
  // jump
  if(S.air){ S.vy += PH.g*dt; S.h -= S.vy*dt; if(S.h <= 0){ S.h = 0; S.vy = 0; S.air = false; beep(110, .07, 'square', .04); S.fx.push({k:'dust', x:S.x + 20, y:0, t:0, d:.4}); if(S.held && S.stun <= 0){ /* keep holding: wait for a new tap */ } } }
  S.duck = !S.air && !!S.duckKey;
  for(i = 0; i < S.items.length; i++){
    o = S.items[i]; d = OB[o.t]; dx = o.x - S.x;
    if(dx > 400 || dx < -300) continue;
    if(d.pick){ if(!o.got && Math.abs(dx) < 42 && Math.abs(S.h + 70 - d.h) < 56){ o.got = true; S.face = 1; S.faceT = .8; if(o.t === 's'){ S.shoe = true; beep(1200, .25, 'sine', .07, 1800); S.fx.push({k:'txt', s:'Golden horseshoe!', x:o.x, y:d.h + 40, t:0, d:1, c:'#ffe14a'}); } else { S.carrots++; beep(o.t === 'q' ? 900 : 1050, .08, 'sine', .06); } S.fx.push({k:'spark', x:o.x, y:d.h, t:0, d:.4}); } continue; }
    if(d.mud){ if(Math.abs(dx) < d.w*.4 && S.h < 8){ inMud = true; if(!o.hit){ o.hit = true; S.fx.push({k:'dirt', x:o.x, y:0, t:0, d:.5}); S.fx.push({k:'txt', s:'Squelch!', x:o.x, y:100, t:0, d:.8, c:'#d9b06c'}); beep(140, .15, 'sine', .06, 90); } } continue; }
    if(o.hit) continue;
    if(d.branch){ if(Math.abs(dx) < 26 && S.h + (S.duck ? 78 : 125) > 100) fault(o, 'Bonk!'); continue; }
    hw = d.w*.25 + 12;
    if(Math.abs(dx) < hw && S.h < (d.water ? 12 : d.h*.85)){ fault(o, d.water ? 'Splash!' : d.rail ? 'Rail down!' : 'Oops!'); if(S.over) return; }
  }
  if(inMud) S.sp = Math.min(S.sp, .55);
  S.x += S.v*S.sp*dt; S.ph += dt*S.v*S.sp/190;
  for(i = S.fx.length - 1; i >= 0; i--){ S.fx[i].t += dt; if(S.fx[i].t > S.fx[i].d) S.fx.splice(i, 1); }
  if(S.x >= S.len) finish(true);
}

// ---------- screens ----------
function drawRide(){
  var sc = S.x - HX, i, o, sx;
  drawBg(S.bg, sc, GY);
  gate(300 - sc, GY, 1, 'START', '#3fae4a'); gate(S.len - sc, GY, 1, 'FINISH', '#d23b3b');
  for(i = 0; i < S.items.length; i++){ o = S.items[i]; sx = o.x - sc; if(sx < -160 || sx > W + 160 || o.got) continue; drawOb(o.t, sx, GY, 1, o.hit, tm); }
  var vz = img['horse-' + COATS[horse.coat].id] ? VZ : 1;
  drawHorse(HX, GY - S.h*vz, 1, horse, {ph:S.ph, pose:S.over && !S.res.won ? 'stumble' : S.stun > .15 ? 'stumble' : S.air ? 'jump' : 'gallop', vy:S.vy, duck:S.duck ? 1 : 0, lift:S.h*vz});
  S.fx.forEach(function(f){ var p = f.t/f.d, fx = f.x - sc, fy = GY - f.y, z;
    if(f.k === 'txt') txt(f.s, fx, fy - p*40, 28, f.c, 'center', '#3a2410');
    else if(img.fx && f.k !== 'txt'){ g.globalAlpha = Math.min(1, 2.2*(1 - p));
      if(f.k === 'dust'){ z = 50 + p*50; fxCell(0, fx - z/2 - p*26, fy - z*.8, z, z); }
      else if(f.k === 'spark'){ z = 60 + p*70; fxCell(1, fx - z/2, GY - f.y*VZ - z/2, z, z); }
      else if(f.k === 'splash'){ z = 120 + p*70; fxCell(2, fx - z/2, fy - z*.8 + 12, z, z); }
      else { z = 90 + p*60; fxCell(3, fx - z/2, fy - z*.75 - p*14, z, z); }
      g.globalAlpha = 1; }
    else if(f.k === 'dust' || f.k === 'dirt' || f.k === 'splash'){ g.fillStyle = (f.k === 'splash' ? 'rgba(200,235,255,' : 'rgba(240,225,190,') + (.7*(1 - p)) + ')'; ell(fx - p*30, fy - 6 - p*14, 10 + p*16, 7 + p*10); g.fill(); }
    else { g.strokeStyle = 'rgba(255,240,150,' + (1 - p) + ')'; g.lineWidth = 3; for(var a = 0; a < 6; a++){ g.beginPath(); g.moveTo(fx + Math.cos(a)*10*p, fy + Math.sin(a)*10*p); g.lineTo(fx + Math.cos(a)*(14 + 26*p), fy + Math.sin(a)*(14 + 26*p)); g.stroke(); } } });
  // top bar
  g.fillStyle = 'rgba(40,24,10,.72)'; rr(10, 8, 940, 46, 12); g.fill();
  var nx = 24;
  if(img.faces){ var fc = S.over ? (S.res.won ? 3 : 2) : S.faceT > 0 ? S.face : S.stun > 0 ? 2 : 0; g.fillStyle = '#fff3dc'; ell(42, 36, 33, 33); g.fill(); g.lineWidth = 3; g.strokeStyle = '#7a4a1c'; g.stroke(); g.save(); ell(42, 36, 31, 31); g.clip(); g.drawImage(img.faces, (fc % 2)*256, Math.floor(fc/2)*256, 256, 256, 6, 2, 72, 72); g.restore(); nx = 84; }
  txt(S.name, nx, 31, 20, '#ffe14a', 'left', null, 296 - nx - 14);
  for(i = 0; i < MAXF; i++){ g.fillStyle = i < S.faults ? '#e23b3b' : 'rgba(255,255,255,.25)'; ell(300 + i*24, 31, 9, 9); g.fill(); if(i < S.faults) txt('x', 300 + i*24, 31, 14, '#fff'); }
  txt('mistakes', 420, 31, 13, '#f3e2c0', 'left');
  if(img.extras) part('q', 494, 16, 24, 30); else { g.save(); g.translate(506, 31); g.rotate(-.5); g.fillStyle = '#f08a24'; g.beginPath(); g.moveTo(-5, -11); g.lineTo(5, -11); g.lineTo(0, 13); g.closePath(); g.fill(); g.restore(); }
  txt(S.carrots + '/' + S.total, 522, 31, 18, '#fff', 'left');
  if(S.hasShoe){ if(img.icons){ g.globalAlpha = S.shoe ? 1 : .35; icon(0, 594, 31, 30); g.globalAlpha = 1; } else { g.strokeStyle = S.shoe ? '#ffd84a' : 'rgba(255,255,255,.3)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(594, 31, 9, 2.4, 7); g.stroke(); } }
  g.fillStyle = 'rgba(255,255,255,.25)'; rr(626, 26, 240, 10, 5); g.fill(); g.fillStyle = '#ffe14a'; rr(626, 26, Math.max(10, 240*Math.min(1, S.x/S.len)), 10, 5); g.fill();
  button(884, 13, 56, 36, 'Quit', function(){ leaveRide(); }, {size:15, bg:'#6a4a2a', r:9});
  if(S.msgT > 0 && !S.over){ g.globalAlpha = Math.min(1, S.msgT*2); txt(S.msg, W/2, 96, 30, '#fff', 'center', '#3a2410'); g.globalAlpha = 1; }
  if(S.hasBranch && !S.over){ g.fillStyle = S.duck ? '#ffe14a' : 'rgba(40,24,10,.7)'; ell(DUCK.x, DUCK.y, DUCK.r, DUCK.r); g.fill(); g.lineWidth = 4; g.strokeStyle = '#ffe14a'; g.stroke(); txt('DUCK', DUCK.x, DUCK.y, 22, S.duck ? '#3a2410' : '#fff'); }
  if(S.over && S.done > .7) drawResult();
}
var DUCK = {x:880, y:486, r:54};
function leaveRide(){ var k = S.info.kind; S = null; if(k === 'build') setMode('build'); else setMode('courses'); }
function drawResult(){
  var R = S.res, k = S.info.kind, y = 96;
  g.fillStyle = 'rgba(30,18,8,.82)'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff3dc'; rr(210, 70, 540, 420, 22); g.fill(); g.lineWidth = 6; g.strokeStyle = '#7a4a1c'; g.stroke();
  var pn = R.won ? 'win' : 'oops', cx = 480, mw = 500;
  if(img[pn]){ var pw = img[pn].naturalWidth, ph2 = img[pn].naturalHeight, kk = Math.min(196/pw, 246/ph2); g.drawImage(img[pn], 322 - pw*kk/2, 392 - ph2*kk, pw*kk, ph2*kk); cx = 580; mw = 310; }
  txt(R.won ? (R.rib === 0 ? 'Perfect round!' : 'Course complete!') : 'Whoa! Too many mistakes', 480, y + 22, R.won ? 36 : 30, '#7a2c12');
  if(R.won){ ribbon(cx, img.ribbons ? 212 : 200, 1.6, R.rib); txt(RIBN[R.rib], cx, img[pn] ? 302 : 308, 20, '#3a2410', 'center', null, mw); }
  else { txt(hname() + ' needs a breather.', cx, 200, 24, '#3a2410', 'center', null, mw); txt(img[pn] ? 'Tap for small jumps,' : 'Tap for small jumps, HOLD for tall and wide ones.', cx, 240, 19, '#6a4a2a', 'center', null, mw); if(img[pn]) txt('HOLD for tall and wide ones.', cx, 266, 19, '#6a4a2a', 'center', null, mw); }
  if(img[pn]){ txt('Mistakes: ' + R.faults + '    Treats: ' + R.carrots + '/' + R.total, cx, 334, 20, '#3a2410', 'center', null, mw); if(S.hasShoe) txt('Golden horseshoe: ' + (R.shoe ? 'yes!' : 'no'), cx, 360, 20, '#3a2410', 'center', null, mw); if(R.best && R.won) txt('New best!', cx, 386, 20, '#c8532b'); }
  else { txt('Mistakes: ' + R.faults + '     Treats: ' + R.carrots + '/' + R.total + (S.hasShoe ? '     Horseshoe: ' + (R.shoe ? 'yes!' : 'no') : ''), cx, 340, 19, '#3a2410');
    if(R.best && R.won) txt('New best!', cx, 372, 20, '#c8532b'); }
  var hn = horse.coat ? 'horse-happy-' + COATS[horse.coat].id : 'horse-happy';
  if(R.won && pic(hn)){ var hf = R.rib === 0 ? 3 : R.carrots === R.total && R.total ? 2 : 1; g.drawImage(img[hn], (hf % 2)*224, Math.floor(hf/2)*256, 224, 256, 668, 44, 98, 112); }
  var by = 410;
  if(k === 'build'){ button(250, by, 220, 56, 'Back to builder', function(){ S = null; setMode('build'); }, {size:22}); button(490, by, 220, 56, 'Ride again', function(){ startCustom(curBuild(), 'build'); }, {size:22, bg:'#3a6a9a'}); }
  else if(k === 'my'){ var sl = S.info.slot; button(250, by, 220, 56, 'Ride again', function(){ var c = decode(my[sl]); if(c) startCustom(c, 'my', sl); }, {size:22}); button(490, by, 220, 56, 'Courses', function(){ S = null; setMode('courses'); }, {size:22, bg:'#3a6a9a'}); }
  else {
    var i = S.info.i;
    if(R.won && i < 11){ button(228, by, 164, 56, 'Next course', function(){ startCourse(i + 1); }, {size:20}); button(402, by, 156, 56, 'Ride again', function(){ startCourse(i); }, {size:20, bg:'#3a6a9a'}); button(568, by, 164, 56, 'Courses', function(){ S = null; setMode('courses'); }, {size:20, bg:'#6a4a2a'}); }
    else { button(250, by, 220, 56, R.won ? 'Ride again' : 'Try again', function(){ startCourse(i); }, {size:22}); button(490, by, 220, 56, 'Courses', function(){ S = null; setMode('courses'); }, {size:22, bg:'#3a6a9a'}); }
  }
}

function drawStable(){
  var i, x;
  if(img['bg-stable']) g.drawImage(img['bg-stable'], 0, 0, W, H);
  else {
    g.fillStyle = '#8a5a30'; g.fillRect(0, 0, W, H); g.strokeStyle = '#6a4222'; g.lineWidth = 3; for(x = 0; x < W; x += 60){ g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 470); g.stroke(); }
    g.fillStyle = '#d9b06c'; g.fillRect(0, 470, W, 90); g.fillStyle = '#e8c24a'; for(i = 0; i < 40; i++){ rr((i*97) % W, 476 + (i*31) % 76, 26, 3, 1); g.fill(); }
  }
  g.fillStyle = 'rgba(40,24,10,.6)'; rr(14, 8, 932, 44, 12); g.fill();
  txt('The stable: pick your horse', 480, 30, 26, '#ffe14a');
  for(i = 0; i < 6; i++){
    x = 22 + i*154;
    g.fillStyle = i === horse.coat ? '#fff3dc' : 'rgba(255,243,220,.55)'; rr(x, 60, 146, 128, 12); g.fill();
    if(i === horse.coat){ g.lineWidth = 5; g.strokeStyle = '#ffe14a'; g.stroke(); }
    drawHorse(x + (img['horse-stand'] ? 73 : 66), 158, .46, {coat:i, col:horse.col, bow:0}, {pose:'stand', rider:false});
    txt(COATS[i].name, x + 73, 174, 15, '#3a2410');
    (function(i){ BT.push({x:x, y:60, w:146, h:128, fn:function(){ horse.coat = i; saveHorse(); beep(600, .08, 'sine', .05); }}); })(i);
  }
  // big preview
  g.fillStyle = 'rgba(255,243,220,.2)'; rr(22, 200, 470, 300, 16); g.fill();
  if(img['horse-stand']){ drawHorse(270, 478, 1.12, horse, {pose:'stand', rider:false}); txt(hname(), 258, 222, 26, '#fff', 'center', '#3a2410', 440); }
  else drawHorse(250, 470, 1.25, horse, {pose:'walk', ph:stablePh*.5});
  if(img.portrait){ g.fillStyle = '#fff3dc'; ell(74, 446, 44, 44); g.fill(); g.lineWidth = 4; g.strokeStyle = '#7a4a1c'; g.stroke(); g.save(); ell(74, 446, 41, 41); g.clip(); g.drawImage(img.portrait, 28, 396, 92, 103); g.restore(); }
  // options
  g.fillStyle = 'rgba(40,24,10,.72)'; rr(506, 200, 440, 300, 16); g.fill();
  txt('Saddle pad and leg wraps', 522, 222, 18, '#ffe14a', 'left');
  for(i = 0; i < COLS.length; i++){ x = 522 + i*52; (function(i){ button(x, 238, 44, 44, '', function(){ horse.col = i; saveHorse(); beep(700, .08, 'sine', .05); }, {bg:COLS[i], sel:i === horse.col, r:10}); })(i); }
  txt('Mane', 522, 308, 18, '#ffe14a', 'left');
  for(i = 0; i < BOWS.length; i++){ x = 522 + i*104; (function(i){ button(x, 322, 96, 40, BOWS[i], function(){ horse.bow = i; saveHorse(); beep(760, .08, 'sine', .05); }, {bg:'#6a4a2a', sel:i === horse.bow, size:17, r:10}); })(i); }
  txt('Name', 522, 386, 18, '#ffe14a', 'left');
  button(826, 400, 108, 52, 'Ride!', function(){ saveHorse(); setMode('courses'); }, {size:24});
  txt('Tap the box to type a name', 547, 468, 15, '#f3e2c0', 'left');
  button(760, 458, 174, 36, 'Pick one for me', function(){ var n; do { n = HNAMES[Math.floor(Math.random()*HNAMES.length)]; } while(n === horse.name); horse.name = n; $('name').value = n; saveHorse(); beep(820, .08, 'sine', .05); }, {size:16, r:10});   // no keyboard needed (controller, TV)
}
var HNAMES = ['Biscuit', 'Clover', 'Maple', 'Pepper', 'Daisy', 'Comet', 'Honey', 'Willow', 'Thunder', 'Peaches', 'Juniper', 'Scout', 'Buttercup', 'Shadow', 'Cinnamon', 'Star'];

function drawCourses(){
  var i, x, y;
  drawBg(0, tm*20, img['bg-paddock'] ? GY : 500); pic('horse-' + COATS[horse.coat].id); pic('duck-' + COATS[horse.coat].id);
  g.fillStyle = 'rgba(40,24,10,.72)'; rr(14, 8, 932, 44, 12); g.fill();
  txt('Pick a course for ' + hname(), 480, 30, 24, '#ffe14a');
  for(i = 0; i < 12; i++){
    x = 22 + (i % 4)*232; y = 62 + Math.floor(i/4)*96;
    var open = i < prog.un;
    g.fillStyle = 'rgba(0,0,0,.3)'; rr(x, y + 4, 220, 86, 14); g.fill();
    g.fillStyle = open ? '#fff3dc' : '#8d8478'; rr(x, y, 220, 86, 14); g.fill();
    g.fillStyle = open ? '#c8532b' : '#5d564c'; ell(x + 30, y + 30, 20, 20); g.fill(); txt(String(i + 1), x + 30, y + 31, 22, '#fff');
    txt(CNAMES[i], x + 58, y + 22, 17, open ? '#3a2410' : '#d0c8bc', 'left', null, 154);
    txt(open ? BGS[COURSES[i].bg].n : 'Locked', x + 58, y + 44, 14, open ? '#7a5a3a' : '#d0c8bc', 'left');
    if(prog.rib[i] != null) ribbon(x + 190, y + 50, .62, prog.rib[i]);
    if(prog.shoe[i] && img.icons) icon(0, x + 150, y + 62, 28); else if(prog.shoe[i]){ g.strokeStyle = '#d6a010'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(x + 150, y + 62, 9, 2.4, 7); g.stroke(); }
    if(open)(function(i){ BT.push({x:x, y:y, w:220, h:86, fn:function(){ startCourse(i); }}); })(i);
  }
  g.fillStyle = 'rgba(40,24,10,.72)'; rr(14, 354, 932, 132, 14); g.fill();
  txt('My courses: build your own and share the code', 30, 374, 18, '#ffe14a', 'left');
  for(i = 0; i < SLOTS; i++){
    x = 26 + i*153;
    if(my[i]){ (function(i){ button(x, 392, 92, 80, 'Ride ' + (i + 1), function(){ var c = decode(my[i]); if(c && c.items.length) startCustom(c, 'my', i); }, {size:18, bg:'#3a6a9a'}); button(x + 96, 392, 48, 80, 'Edit', function(){ openBuild(i); }, {size:15, bg:'#6a4a2a'}); })(i); }
    else (function(i){ button(x, 392, 144, 80, '+ Build', function(){ openBuild(i); }, {size:20, bg:'#5a7a3a'}); })(i);
  }
  button(22, 500, 150, 48, img.icons ? '    Stable' : 'Stable', function(){ setMode('stable'); }, {size:20, bg:'#6a4a2a'}); if(img.icons) icon(2, 52, 524, 36);
  if(img.logo) g.drawImage(img.logo, 480 - 48, 492, 96, 62);
  button(788, 500, 150, 48, 'Title', function(){ setMode('title'); }, {size:20, bg:'#6a4a2a'});
}

// ---------- course builder ----------
var BGY = 392, BS = .7, PAL = KINDS.concat(['x']);
function openBuild(slot){
  var c = my[slot] ? decode(my[slot]) : null;
  Bd = {slot:slot, items:c ? c.items : [], bg:c ? c.bg : 0, sp:c ? c.sp : 1, scroll:300, sel:'a', drag:null, msg:'Pick a jump below, then tap the track to place it.', msgT:5, dirty:false};
  setMode('build');
}
function curBuild(){ return {bg:Bd.bg, sp:Bd.sp, items:Bd.items.map(function(o){ return {t:o.t, x:o.x}; })}; }
function bMsg(s){ Bd.msg = s; Bd.msgT = 3; }
function bPlace(t, x){
  if(!OB[t]) return false;
  if(Bd.items.length >= 60){ bMsg('That is plenty: 60 things is the most.'); return false; }
  x = Math.max(500, Math.min(12000, Math.round(x/10)*10));
  Bd.items.push({t:t, x:x}); Bd.dirty = true; beep(520, .06, 'sine', .05); return true;
}
function bSave(){ if(!Bd.items.length){ delete my[Bd.slot]; my[Bd.slot] = null; } else my[Bd.slot] = encode(curBuild()); save('sarah-my', my); Bd.dirty = false; bMsg(Bd.items.length ? 'Saved as My course ' + (Bd.slot + 1) + '.' : 'Empty course: slot cleared.'); }
function bMax(){ var m = 1200; Bd.items.forEach(function(o){ m = Math.max(m, o.x + 900); }); return Math.min(12600, m); }
function bScroll(d){ Bd.scroll = Math.max(0, Math.min(bMax() - W/BS + 200, Bd.scroll + d)); }
function drawBuild(){
  var i, o, x, y, sx;
  drawBg(Bd.bg, img[BGS[Bd.bg].id] ? Bd.scroll*BS : Bd.scroll*BS*2, BGY);
  if(!img[BGS[Bd.bg].id]){ g.fillStyle = BGS[Bd.bg].ground; g.fillRect(0, BGY, W, 60); }
  gate((300 - Bd.scroll)*BS, BGY, BS, 'START', '#3fae4a');
  var endX = 650; Bd.items.forEach(function(o){ endX = Math.max(endX, o.x + 650); });
  gate((endX - Bd.scroll)*BS, BGY, BS, 'FINISH', '#d23b3b');
  for(x = Math.ceil(Bd.scroll/500)*500; x < Bd.scroll + W/BS; x += 500){ sx = (x - Bd.scroll)*BS; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(sx - 1, BGY, 2, 14); txt(String(x/100), sx, BGY + 28, 13, 'rgba(0,0,0,.55)'); }
  var srt = Bd.items.slice().sort(function(a, b){ return a.x - b.x; });
  for(i = 0; i < srt.length; i++){ o = srt[i]; sx = (o.x - Bd.scroll)*BS; if(sx < -100 || sx > W + 100) continue; drawOb(o.t, sx, BGY, BS, false, tm); if(Bd.drag && Bd.drag.o === o){ g.strokeStyle = '#ffe14a'; g.lineWidth = 3; ell(sx, BGY + 4, OB[o.t].w*BS*.6 + 8, 8); g.stroke(); } }
  if(!Bd.items.length) txt('Your course is empty. Tap the track to add jumps!', W/2, 220, 26, '#fff', 'center', '#3a2410');
  if(Bd.msgT > 0){ Bd.msgT -= 1/60; txt(Bd.msg, W/2, 78, 20, '#fff', 'center', '#3a2410'); }
  // top bar
  g.fillStyle = 'rgba(40,24,10,.85)'; g.fillRect(0, 0, W, 54);
  var bx = 6, T = function(w, label, fn, bg){ button(bx, 7, w, 40, label, fn, {size:16, bg:bg || '#6a4a2a', r:9}); bx += w + 6; };
  T(66, 'Back', function(){ if(Bd.dirty) bSave(); setMode('courses'); });
  T(44, '\u25C0', function(){ bScroll(-500); }); T(44, '\u25B6', function(){ bScroll(500); });
  T(150, 'Place: ' + BGS[Bd.bg].n, function(){ Bd.bg = (Bd.bg + 1) % BGS.length; Bd.dirty = true; });
  T(104, 'Speed: ' + (Bd.sp + 1), function(){ Bd.sp = (Bd.sp + 1) % SPEEDS.length; Bd.dirty = true; });
  T(72, 'Clear', function(){ Bd.items = []; Bd.dirty = true; bMsg('Cleared.'); });
  T(110, 'Load code', function(){ openShare(false); }, '#3a6a9a');
  T(110, 'Share', function(){ if(!Bd.items.length) return bMsg('Add some jumps first.'); bSave(); openShare(true); }, '#3a6a9a');
  T(72, 'Save', function(){ bSave(); }, '#5a7a3a');
  T(112, 'Test ride', function(){ if(!Bd.items.length) return bMsg('Add some jumps first.'); startCustom(curBuild(), 'build'); }, '#c8532b');
  // palette
  g.fillStyle = 'rgba(40,24,10,.92)'; g.fillRect(0, 438, W, 122);
  for(i = 0; i < PAL.length; i++){
    x = (i % 10)*96 + 2; y = 441 + Math.floor(i/10)*59;
    var t = PAL[i], sel = Bd.sel === t;
    g.fillStyle = sel ? '#ffe14a' : '#fff3dc'; rr(x, y, 92, 56, 8); g.fill();
    if(sel){ g.lineWidth = 3; g.strokeStyle = '#c8532b'; g.stroke(); }
    if(t === 'x' && img.icons){ icon(5, x + 46, y + 20, 36); txt('Eraser', x + 46, y + 46, 13, '#a02a1a'); }
    else if(t !== 'x' && img[PICS[t][0]]){ var P = PICS[t], kq = Math.min(84/P[2], 34/P[3]); part(t, x + 46 - P[2]*kq/2, y + 20 - P[3]*kq/2, P[2]*kq, P[3]*kq); txt(OB[t].n, x + 46, y + 47, 13, '#3a2410', 'center', null, 88); }
    else if(t === 'x'){ g.strokeStyle = '#a02a1a'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 36, y + 10); g.lineTo(x + 56, y + 30); g.moveTo(x + 56, y + 10); g.lineTo(x + 36, y + 30); g.stroke(); txt('Eraser', x + 46, y + 46, 13, '#a02a1a'); }
    else {
      var d = OB[t], sc = d.branch ? .26 : d.pick ? .7 : Math.min(.55, 30/(d.h + 14), 82/d.w);
      g.save(); rr(x, y, 92, 38, 8); g.clip();
      drawOb(t, x + 46, d.branch ? y + 60 : d.pick ? y + 20 + d.h*sc : d.mud || d.water ? y + 28 : y + 36, sc, false, 0); g.restore();
      txt(d.n, x + 46, y + 47, 13, '#3a2410', 'center', null, 88);
    }
    (function(t){ BT.push({x:x, y:y, w:92, h:56, fn:function(){ Bd.sel = t; beep(640, .05, 'sine', .04); }}); })(t);
  }
  txt(Bd.items.length + '/60', 944, 70, 15, '#fff', 'right', '#3a2410');
}
function bDown(p){
  if(p.y < 56 || p.y > 436) return;
  var wx = Bd.scroll + p.x/BS, best = null, bd = 1e9;
  Bd.items.forEach(function(o){ var d = Math.abs(o.x - wx); if(d < Math.max(40, OB[o.t].w*.5) && d < bd){ var top = BGY - (OB[o.t].branch ? 150 : OB[o.t].h + 40)*BS; if(p.y > top - 14){ bd = d; best = o; } } });
  if(best && Bd.sel === 'x'){ Bd.items.splice(Bd.items.indexOf(best), 1); Bd.dirty = true; beep(240, .08, 'square', .04); return; }
  Bd.drag = {o:best, x0:p.x, s0:Bd.scroll, ox:best ? best.x : 0, moved:false};
}
function bMove(p){
  var D = Bd.drag; if(!D) return;
  if(Math.abs(p.x - D.x0) > 8) D.moved = true;
  if(!D.moved) return;
  if(D.o){ D.o.x = Math.max(500, Math.min(12000, Math.round((D.ox + (p.x - D.x0)/BS)/10)*10)); Bd.dirty = true; if(p.x > W - 40) bScroll(12); if(p.x < 40) bScroll(-12); }
  else { Bd.scroll = D.s0 - (p.x - D.x0)/BS; bScroll(0); }
}
function bUp(p){
  var D = Bd.drag; Bd.drag = null; if(!D || D.moved || D.o) return;
  if(Bd.sel === 'x') return;
  bPlace(Bd.sel, Bd.scroll + p.x/BS);
}

// ---------- share code box ----------
function openShare(show){
  $('share').classList.add('on'); $('codeMsg').textContent = '';
  var ta = $('code'); $('codeP').style.display = show ? 'none' : '';
  if(show){ $('shareT').textContent = 'Share your course'; $('shareP').textContent = 'Send this code to the family. They tap Load code in the builder and paste it in.'; ta.value = my[Bd.slot] || encode(curBuild()); ta.readOnly = true; $('codeA').textContent = 'Copy'; $('codeA').onclick = function(){ ta.select(); var ok = false; try{ ok = document.execCommand('copy'); }catch(e){} if(navigator.clipboard) navigator.clipboard.writeText(ta.value).then(function(){ $('codeMsg').textContent = 'Copied!'; }, function(){}); $('codeMsg').textContent = ok ? 'Copied!' : 'Press and hold the code to copy it.'; }; }
  else { $('shareT').textContent = 'Load a course code'; $('shareP').textContent = 'Paste a code someone sent you, then tap Load. It replaces the course in this slot.'; ta.value = ''; ta.readOnly = false; $('codeA').textContent = 'Load';
    $('codeA').onclick = function(){ var c = decode(ta.value); if(!c){ $('codeMsg').textContent = 'That code does not look right. Check it and try again.'; return; } Bd.items = c.items; Bd.bg = c.bg; Bd.sp = c.sp; Bd.scroll = 300; Bd.dirty = true; bSave(); $('share').classList.remove('on'); bMsg('Course loaded!'); }; }
}
$('codeB').onclick = function(){ $('share').classList.remove('on'); };
$('codeP').onclick = function(){   // paste without a keyboard (controller, TV, phone)
  var no = function(){ $('codeMsg').textContent = 'Could not read the clipboard here. Tap the box and paste the code in.'; };
  if(navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(function(t){ if(t){ $('code').value = t.trim(); $('codeMsg').textContent = 'Pasted. Now press Load.'; } else no(); }, no); else no();
};

// ---------- loop ----------
function draw(){
  BT.length = 0; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if(mode === 'ride' && S) drawRide();
  else if(mode === 'stable') drawStable();
  else if(mode === 'build' && Bd) drawBuild();
  else if(mode === 'courses') drawCourses();
  else { drawBg(0, tm*30, GY); drawHorse(HX + 250, GY, 1, horse, {ph:tm*1.6, pose:'gallop'}); }
}
var last = 0;
function frame(t){ var dt = Math.min(.05, (t - last)/1000 || 0); last = t; if(auto){ update(dt); draw(); } requestAnimationFrame(frame); }
requestAnimationFrame(frame);

// ---------- input ----------
function pos(e){ var r = cv.getBoundingClientRect();
  if(document.documentElement.classList.contains('turn')) return {x:(e.clientY - r.top)*W/r.height, y:(r.right - e.clientX)*H/r.width};   // game is turned sideways
  return {x:(e.clientX - r.left)*W/r.width, y:(e.clientY - r.top)*H/r.height}; }
var duckPtr = null, jumpPtr = null;
cv.addEventListener('pointerdown', function(e){
  e.preventDefault(); var p = pos(e), i, b;
  if(document.activeElement === $('name')) $('name').blur();
  for(i = BT.length - 1; i >= 0; i--){ b = BT[i]; if(p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h){ beep(500, .04, 'sine', .03); b.fn(); return; } }
  if(mode === 'ride' && S && !S.over){
    if(S.hasBranch && Math.hypot(p.x - DUCK.x, p.y - DUCK.y) < DUCK.r + 14){ duckPtr = e.pointerId; setDuck(true); return; }
    jumpPtr = e.pointerId; press();
  } else if(mode === 'build' && Bd){ try{ cv.setPointerCapture(e.pointerId); }catch(er){} bDown(p); }
});
cv.addEventListener('pointermove', function(e){ if(mode === 'build' && Bd && Bd.drag) bMove(pos(e)); });
function up(e){
  if(e.pointerId === duckPtr){ duckPtr = null; setDuck(false); }
  if(e.pointerId === jumpPtr){ jumpPtr = null; release(); }
  if(mode === 'build' && Bd && Bd.drag) bUp(pos(e));
}
window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
cv.addEventListener('contextmenu', function(e){ e.preventDefault(); });
window.addEventListener('keydown', function(e){
  if(e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')){ if(e.key === 'Enter' && e.target.id === 'name') e.target.blur(); return; }
  if(mode !== 'ride' || !S) return;
  if(e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW'){ e.preventDefault(); if(!e.repeat) press(); }
  else if(e.code === 'ArrowDown' || e.code === 'KeyS'){ e.preventDefault(); setDuck(true); }
  else if(e.code === 'Escape') leaveRide();
});
window.addEventListener('keyup', function(e){
  if(e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') release();
  else if(e.code === 'ArrowDown' || e.code === 'KeyS') setDuck(false);
});
$('name').addEventListener('input', function(){ horse.name = this.value.substr(0, 14); saveHorse(); });
$('play').onclick = function(){ beep(600, .1, 'sine', .05); setMode(hasHorse ? 'courses' : 'stable'); };

// ---------- test hook ----------
window.__sarah = {
  start:function(i){ startCourse(i); }, startCode:function(code){ var c = decode(code); if(c) startCustom(c, 'my', 0); return !!c; },
  state:function(){ return {mode:mode, horse:JSON.parse(JSON.stringify(horse)), prog:JSON.parse(JSON.stringify(prog)), my:my.slice(),
    ride:S ? {x:S.x, h:S.h, vy:S.vy, air:S.air, duck:S.duck, v:S.v, sp:S.sp, stun:S.stun, faults:S.faults, carrots:S.carrots, total:S.total, shoe:S.shoe, len:S.len, over:S.over, res:S.res, items:S.items.map(function(o){ return {t:o.t, x:o.x, hit:o.hit, got:o.got}; })} : null,
    build:Bd ? {slot:Bd.slot, bg:Bd.bg, sp:Bd.sp, scroll:Bd.scroll, sel:Bd.sel, items:Bd.items.map(function(o){ return {t:o.t, x:o.x}; })} : null,
    buttons:BT.map(function(b){ return {x:b.x, y:b.y, w:b.w, h:b.h}; })}; },
  step:function(dt){ update(dt); draw(); }, manual:function(b){ auto = !b; },
  press:press, release:release, duck:setDuck, mode:setMode, phys:PH, ob:OB, courses:COURSES, encode:encode, decode:decode, tint:tint,
  build:{open:openBuild, place:function(t, x){ return bPlace(t, x); }, remove:function(i){ Bd.items.splice(i, 1); }, save:bSave, code:function(){ return encode(curBuild()); }, ride:function(){ startCustom(curBuild(), 'build'); }}
};
})();
