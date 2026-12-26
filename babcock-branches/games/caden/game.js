// Kadin: Live Wire. Wiring puzzles for the family electrician.
// Art is loaded by fixed name from sprites/<name>.webp, only for names listed in window.CADEN_ART (index.html).
// Everything has a code-drawn fallback, so the game runs with no art at all.
(function(){
'use strict';
var W = 960, H = 560, cv = document.getElementById('c'), g = cv.getContext('2d');
var FONT = '"Trebuchet MS", system-ui, sans-serif', INK = '#0b1020';
function $(id){ return document.getElementById(id); }

// ---------- art ----------
// Sheets (cells across, down). Cells are trimmed and centred by the art script.
// customers 3x2: grandma, kid, chef, rocker, mayor, robot      parts 4x2: bulb off, bulb on, switch, outlet, breaker, fuse, battery, fan
// plugs 4x2: red, blue, yellow, green, orange, purple, white, black     tools 3x2: strippers, screwdriver, tester, pliers, tape, flashlight
// icons 3x2: wires, path, breaker, tester, stopwatch, padlock   fx 2x2: spark, glow, smoke, star
// Kadin's own pictures: caden-portrait, caden-idle 2x2 (hips, thumbs up, thinking, pointing), caden-work 2x2 (strip wire, screwdriver, tester, breaker),
// caden-zap 2x2, caden-faces 2x2 (happy, focused, surprised, proud), caden-win, caden-oops, story-intro, story-end
var ART = window.CADEN_ART || [], img = {};
var GRID = {customers:[3, 2], fx:[2, 2], plugs:[4, 2], icons:[3, 2], tools:[3, 2], parts:[4, 2], 'caden-idle':[2, 2], 'caden-work':[2, 2], 'caden-zap':[2, 2], 'caden-faces':[2, 2]};
ART.forEach(function(n){ var i = new Image(); i.onload = function(){ img[n] = i; if(n === 'logo' || n === 'caden-portrait') logoArt(); }; i.src = 'sprites/' + n + '.webp?v=2'; });
function logoArt(){
  var h = $('logo'); if(!img.logo) return; h.className = 'logo'; h.innerHTML = '';
  if(img['caden-portrait']){ var p = img['caden-portrait'].cloneNode(); p.alt = ''; p.style.width = 'min(14%,130px)'; p.style.marginRight = '2%'; h.appendChild(p); }
  var l = img.logo.cloneNode(); l.alt = 'Kadin: Live Wire'; h.appendChild(l);
}
// draw cell i of a sheet as big as fits in a w x h box centred on x,y
function cell(name, i, x, y, w, h){
  var im = img[name]; if(!im) return false;
  var G = GRID[name], cw = im.width/G[0], ch = im.height/G[1], k = Math.min(w/cw, h/ch);
  g.drawImage(im, (i % G[0])*cw, Math.floor(i/G[0])*ch, cw, ch, x - cw*k/2, y - ch*k/2, cw*k, ch*k); return true;
}

// ---------- sound ----------
var AC = null;
function beep(f, d, type, vol){
  try{
    if(!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    var o = AC.createOscillator(), a = AC.createGain(); o.type = type || 'square'; o.frequency.value = f;
    a.gain.value = vol || .05; a.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d);
    o.connect(a); a.connect(AC.destination); o.start(); o.stop(AC.currentTime + d);
  }catch(e){}
}

// ---------- helpers ----------
function mulberry(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function txt(s, x, y, size, col, align, plain){
  g.font = (plain ? '' : 'bold ') + size + 'px ' + FONT; g.textAlign = align || 'center'; g.textBaseline = 'middle';
  g.lineWidth = Math.max(3, size/5); g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText(s, x, y); g.fillStyle = col || '#fff'; g.fillText(s, x, y);
}
function lines(s, maxW){   // how many lines wrap() would use with the current font
  var words = s.split(' '), line = '', n = 0;
  for(var i = 0; i < words.length; i++){ var t = line ? line + ' ' + words[i] : words[i]; if(g.measureText(t).width > maxW && line){ n++; line = words[i]; } else line = t; }
  return n + (line ? 1 : 0);
}
function wrap(s, x, y, maxW, lh, size, col){
  g.font = 'bold ' + size + 'px ' + FONT; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = col;
  var words = s.split(' '), line = '';
  for(var i = 0; i < words.length; i++){
    var t = line ? line + ' ' + words[i] : words[i];
    if(g.measureText(t).width > maxW && line){ g.fillText(line, x, y); y += lh; line = words[i]; } else line = t;
  }
  if(line){ g.fillText(line, x, y); y += lh; }
  return y;
}
function inR(p, r){ return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }
function shuffle(a, R){ for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(R()*(i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

// ---------- layout ----------
var P = {x:204, y:56, w:744, h:492};       // the puzzle board
var PW = {x:12, y:446, w:180, h:104};      // main power switch
var HB = {x:12, y:398, w:180, h:40};       // hint button (needs the flashlight)
var MB = {x:872, y:7, w:80, h:34};         // back to the job list

// ---------- jobs ----------
var PLACES = [{n:"Grandma's House", bg:'bg-house', c:'#6b3d5c'}, {n:'The Workshop', bg:'bg-workshop', c:'#4a4436'}, {n:'The Arcade', bg:'bg-arcade', c:'#241a4a'},
  {n:'Concert Stage', bg:'bg-stage', c:'#12205a'}, {n:'Power Station', bg:'bg-powerstation', c:'#243a5a'}];
// st: stages. ['wm', cols, rows, pairs]  ['cp', cols, rows]  ['bb', circuits, limit, things]  ['ff', pieces]
var JOBS = [
  {p:0, c:0, name:'Porch Light', say:'My porch light went dark, dear!', st:[['wm', 5, 4, 3]], par:40},
  {p:0, c:0, name:'Kitchen Lamps', say:'Now the kitchen lamps are out too.', st:[['cp', 4, 3]], par:45},
  {p:0, c:2, name:'Pie Night', say:'I am baking pies here and the breakers keep popping!', st:[['bb', 2, 16, 5]], par:50},
  {p:1, c:5, name:'Dead Bench', say:'BEEP. The work bench has no power.', st:[['ff', 8]], par:45},
  {p:1, c:5, name:'Tool Wall', say:'BOOP. Please wire up the tool wall.', st:[['wm', 6, 4, 4]], par:60},
  {p:1, c:1, name:'Rush: Garage Door', say:'My bike is stuck in the garage! Hurry!', st:[['wm', 5, 4, 3], ['cp', 4, 3]], rush:150},
  {p:2, c:1, name:'Game Row', say:'None of the games will turn on!', st:[['cp', 5, 4]], par:70},
  {p:2, c:1, name:'Too Many Games', say:'When everything is on, the breaker pops.', st:[['bb', 3, 20, 8]], par:80},
  {p:2, c:2, name:'Rush: Snack Bar', say:'The pizza oven must be hot by opening time!', st:[['cp', 4, 4], ['bb', 2, 18, 6], ['ff', 8]], rush:210},
  {p:3, c:3, name:'Silent Speakers', say:'There is a broken cable under the stage.', st:[['ff', 12]], par:60},
  {p:3, c:3, name:'Spotlights', say:'Wire up the spotlights so we can rock!', st:[['wm', 7, 5, 5]], par:90},
  {p:3, c:3, name:'Rush: Showtime', say:'The show starts in a few minutes!', st:[['wm', 6, 4, 4], ['ff', 12], ['cp', 5, 4]], rush:240},
  {p:4, c:4, name:'Control Room', say:'The whole control board is scrambled.', st:[['cp', 7, 5]], par:120},
  {p:4, c:4, name:'City Load', say:'Share the city load across the big breakers.', st:[['bb', 4, 24, 11]], par:120},
  {p:4, c:4, name:'Rush: Light the Town', say:'Turn the whole town back on, Kadin!', st:[['wm', 7, 5, 6], ['bb', 3, 22, 9], ['ff', 16], ['cp', 6, 5]], rush:360}
];
var TYPE = {wm:{n:'Wire Match', ic:0}, cp:{n:'Circuit Path', ic:1}, bb:{n:'Breaker Box', ic:2}, ff:{n:'Find the Fault', ic:3}};
// tools: i = cell in the tools sheet, at = jobs finished before you own it
var TOOLS = [{i:1, n:'Screwdriver', at:0}, {i:0, n:'Wire strippers', at:2, d:'bigger wiring jobs are coming'}, {i:2, n:'Voltage tester', at:3, d:'now you can hunt for broken cables'},
  {i:3, n:'Pliers', at:6, d:'a zap now costs only 2 seconds'}, {i:4, n:'Electrical tape', at:9, d:'your first zap on each job is forgiven'}, {i:5, n:'Flashlight', at:12, d:'tap HINT to see your next move'}];
function hasTool(i){ for(var k = 0; k < TOOLS.length; k++) if(TOOLS[k].i === i) return prog.un >= TOOLS[k].at; return false; }

// ---------- progress ----------
var prog = {un:0, st:[], seen:0};
try{ var sv = JSON.parse(localStorage.getItem('caden-prog') || 'null'); if(sv && typeof sv.un === 'number'){ prog.un = Math.max(0, Math.min(JOBS.length, sv.un)); prog.st = sv.st || []; prog.seen = sv.seen || 0; } }catch(e){}
function save(){ try{ localStorage.setItem('caden-prog', JSON.stringify(prog)); }catch(e){} }

// ---------- state ----------
var S = null, running = false, BACK = document.querySelector('.back');
function say(m){ S.msg = m; S.msgT = 3; }

// =====================================================================
// Wire Match: drag a wire from each plug to the plug of the same colour. Wires cannot cross.
// =====================================================================
var WIRE = ['#e2362c', '#2f7fe6', '#f2c81e', '#33b53a', '#f08a1c', '#9a3fe0', '#f0f0f4', '#3a3a44'];
function makeWM(R, cols, rows, pairs){
  var n = cols*rows, sol, tries = 0;
  function neigh(c){ var o = [], x = c % cols, y = Math.floor(c/cols); if(x > 0) o.push(c - 1); if(x < cols - 1) o.push(c + 1); if(y > 0) o.push(c - cols); if(y < rows - 1) o.push(c + cols); return o; }
  for(;;){
    tries++; var occ = [], ok = true, i; sol = [];
    for(i = 0; i < n; i++) occ.push(-1);
    for(var k = 0; k < pairs && ok; k++){
      var free = []; for(i = 0; i < n; i++) if(occ[i] < 0) free.push(i);
      if(!free.length){ ok = false; break; }
      var c = free[Math.floor(R()*free.length)], path = [c], want = 3 + Math.floor(R()*(cols + rows - 2)); occ[c] = k;
      while(path.length < want){
        var nb = neigh(c).filter(function(q){ return occ[q] < 0; });
        if(!nb.length) break;
        c = nb[Math.floor(R()*nb.length)]; occ[c] = k; path.push(c);
      }
      if(path.length < 3) ok = false;
      sol.push(path);
    }
    if(ok || tries > 500) break;
  }
  var cs = Math.min(92, (P.w - 36)/cols, (P.h - 36)/rows), ox = P.x + (P.w - cols*cs)/2, oy = P.y + (P.h - rows*cs)/2;
  var paths = [], term = [], drag = -1;
  sol.forEach(function(s){ paths.push([]); term.push([s[0], s[s.length - 1]]); });
  function cellAt(p){ var x = Math.floor((p.x - ox)/cs), y = Math.floor((p.y - oy)/cs); return x < 0 || y < 0 || x >= cols || y >= rows ? -1 : y*cols + x; }
  function ctr(c){ return {x:ox + (c % cols + .5)*cs, y:oy + (Math.floor(c/cols) + .5)*cs}; }
  function termOf(c){ for(var k = 0; k < term.length; k++) if(term[k][0] === c || term[k][1] === c) return k; return -1; }
  function complete(k){ var p = paths[k]; return p.length > 1 && termOf(p[p.length - 1]) === k && p[p.length - 1] !== p[0]; }
  function taken(c, k){ for(var j = 0; j < paths.length; j++) if(j !== k && paths[j].indexOf(c) >= 0) return true; return false; }
  function ext(k, c){
    var p = paths[k];
    if(p.length >= 2 && c === p[p.length - 2]){ p.pop(); return true; }
    if(complete(k)) return false;
    var own = p.indexOf(c); if(own >= 0){ p.length = own + 1; return true; }
    var t = termOf(c); if(t >= 0 && t !== k) return false;
    if(taken(c, k)) return false;
    p.push(c); if(t === k) beep(880, .12, 'triangle'); else beep(420, .03, 'triangle', .03);
    return true;
  }
  return {
    live:function(p){ return cellAt(p) >= 0; },
    down:function(p){
      var c = cellAt(p); if(c < 0) return;
      var t = termOf(c); if(t >= 0){ paths[t] = [c]; drag = t; beep(520, .05, 'triangle'); return; }
      for(var k = 0; k < paths.length; k++){ var i = paths[k].indexOf(c); if(i >= 0){ paths[k].length = i + 1; drag = k; return; } }
    },
    move:function(p){
      if(drag < 0) return; var c = cellAt(p); if(c < 0) return;
      for(var guard = 0; guard < 14; guard++){
        var pa = paths[drag], last = pa[pa.length - 1]; if(c === last) break;
        var dx = c % cols - last % cols, dy = Math.floor(c/cols) - Math.floor(last/cols);
        var hx = dx ? last + (dx > 0 ? 1 : -1) : -1, hy = dy ? last + (dy > 0 ? cols : -cols) : -1;
        var first = Math.abs(dx) >= Math.abs(dy) ? hx : hy, second = first === hx ? hy : hx;
        if(!(first >= 0 && ext(drag, first)) && !(second >= 0 && ext(drag, second))) break;
      }
    },
    up:function(){ drag = -1; },
    solved:function(){ for(var k = 0; k < paths.length; k++) if(!complete(k)) return false; return true; },
    next:function(){
      for(var k = 0; k < paths.length; k++) if(!complete(k)) return {t:'drag', pts:sol[k].map(ctr)};
      return null;
    },
    info:function(){ var d = 0; for(var k = 0; k < paths.length; k++) if(complete(k)) d++; return d + ' / ' + paths.length + ' wires'; },
    draw:function(){
      var i, k, c;
      for(i = 0; i < n; i++){ c = ctr(i); g.fillStyle = 'rgba(20,12,6,.42)'; rr(c.x - cs/2 + 3, c.y - cs/2 + 3, cs - 6, cs - 6, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.10)'; g.beginPath(); g.arc(c.x, c.y, 4, 0, 7); g.fill(); }
      g.lineCap = 'round'; g.lineJoin = 'round';
      for(k = 0; k < paths.length; k++){
        var p = paths[k]; if(p.length < 2) continue;
        for(var pass = 0; pass < 3; pass++){
          g.beginPath(); for(i = 0; i < p.length; i++){ c = ctr(p[i]); if(i) g.lineTo(c.x, c.y); else g.moveTo(c.x, c.y); }
          g.lineWidth = [cs*.34, cs*.24, cs*.07][pass]; g.strokeStyle = [INK, WIRE[k], 'rgba(255,255,255,.35)'][pass];
          if(pass === 1 && complete(k) && S.on){ g.shadowColor = WIRE[k]; g.shadowBlur = 14; }
          g.stroke(); g.shadowBlur = 0;
        }
      }
      for(k = 0; k < term.length; k++) for(i = 0; i < 2; i++){
        c = ctr(term[k][i]);
        if(!cell('plugs', k, c.x, c.y, cs*.92, cs*.92)){ g.beginPath(); g.arc(c.x, c.y, cs*.34, 0, 7); g.fillStyle = WIRE[k]; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(c.x, c.y, cs*.14, 0, 7); g.fillStyle = '#c8d4e0'; g.fill(); g.stroke(); }
      }
    }
  };
}

// =====================================================================
// Circuit Path: tap a tile to turn it. Join every bulb to the battery.
// =====================================================================
function makeCP(R, cols, rows){
  var n = cols*rows, sol = [], inT = [], i, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];   // bits: 1 up, 2 right, 4 down, 8 left
  for(i = 0; i < n; i++){ sol.push(0); inT.push(false); }
  function nb(c, d){ var x = c % cols + DX[d], y = Math.floor(c/cols) + DY[d]; return x < 0 || y < 0 || x >= cols || y >= rows ? -1 : y*cols + x; }
  function bits(m){ return (m & 1) + (m >> 1 & 1) + (m >> 2 & 1) + (m >> 3 & 1); }
  function rot(m){ return (m << 1 & 15) | (m >> 3); }
  var src = Math.floor(R()*n), fr = [];
  function push(c){ for(var d = 0; d < 4; d++){ var b = nb(c, d); if(b >= 0 && !inT[b]) fr.push([c, b, d]); } }
  inT[src] = true; push(src);
  while(fr.length){
    var e = fr.splice(Math.floor(R()*fr.length), 1)[0];
    if(inT[e[1]] || bits(sol[e[0]]) >= 3) continue;
    sol[e[0]] |= 1 << e[2]; sol[e[1]] |= 1 << (e[2] + 2) % 4; inT[e[1]] = true; push(e[1]);
  }
  var lamps = []; for(i = 0; i < n; i++) if(i !== src && bits(sol[i]) === 1) lamps.push(i);
  var cur = sol.map(function(m){ var r = Math.floor(R()*4); while(r--) m = rot(m); return m; });
  function liveSet(){
    var L = [], q = [src], c, d; for(c = 0; c < n; c++) L.push(false); L[src] = true;
    while(q.length){ c = q.pop(); for(d = 0; d < 4; d++){ var b = nb(c, d); if(b >= 0 && !L[b] && (cur[c] & 1 << d) && (cur[b] & 1 << (d + 2) % 4)){ L[b] = true; q.push(b); } } }
    return L;
  }
  function solved(){ var L = liveSet(); for(var j = 0; j < lamps.length; j++) if(!L[lamps[j]]) return false; return true; }
  if(solved()) cur[lamps[0]] = rot(cur[lamps[0]]);
  var cs = Math.min(96, (P.w - 36)/cols, (P.h - 36)/rows), ox = P.x + (P.w - cols*cs)/2, oy = P.y + (P.h - rows*cs)/2;
  function cellAt(p){ var x = Math.floor((p.x - ox)/cs), y = Math.floor((p.y - oy)/cs); return x < 0 || y < 0 || x >= cols || y >= rows ? -1 : y*cols + x; }
  function ctr(c){ return {x:ox + (c % cols + .5)*cs, y:oy + (Math.floor(c/cols) + .5)*cs}; }
  return {
    live:function(p){ var c = cellAt(p); return c >= 0 && cur[c] !== 0; },
    down:function(p){ var c = cellAt(p); if(c < 0 || !cur[c]) return; cur[c] = rot(cur[c]); beep(360, .04, 'triangle'); },
    move:function(){}, up:function(){},
    solved:solved,
    next:function(){ for(var c = 0; c < n; c++) if(cur[c] !== sol[c]){ var p = ctr(c); return {t:'tap', x:p.x, y:p.y}; } return null; },
    info:function(){ var L = liveSet(), d = 0; lamps.forEach(function(l){ if(L[l]) d++; }); return d + ' / ' + lamps.length + ' bulbs joined'; },
    draw:function(){
      var L = liveSet(), c, p, d;
      g.lineCap = 'round';
      for(c = 0; c < n; c++){
        p = ctr(c);
        g.fillStyle = 'rgba(16,10,6,.5)'; rr(p.x - cs/2 + 3, p.y - cs/2 + 3, cs - 6, cs - 6, 10); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; g.stroke();
        if(!cur[c]) continue;
        var hot = L[c] && S.on, col = hot ? '#ffe14a' : L[c] ? '#f09a3a' : '#8a94a4';
        for(var pass = 0; pass < 2; pass++){
          g.lineWidth = pass ? cs*.17 : cs*.27; g.strokeStyle = pass ? col : INK;
          if(pass && hot){ g.shadowColor = '#ffe14a'; g.shadowBlur = 12; }
          for(d = 0; d < 4; d++) if(cur[c] & 1 << d){ g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + DX[d]*cs*.5, p.y + DY[d]*cs*.5); g.stroke(); }
          g.shadowBlur = 0;
        }
        if(c === src){ if(!cell('parts', 6, p.x, p.y, cs*.74, cs*.74)){ g.fillStyle = '#2a5fd0'; rr(p.x - cs*.2, p.y - cs*.3, cs*.4, cs*.6, 6); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); txt('+', p.x, p.y, cs*.4, '#ffd84a'); } }
        else if(lamps.indexOf(c) >= 0){
          if(!cell('parts', hot ? 1 : 0, p.x, p.y, cs*(hot ? .86 : .68), cs*(hot ? .86 : .68))){ g.beginPath(); g.arc(p.x, p.y, cs*.24, 0, 7); g.fillStyle = hot ? '#ffe14a' : '#9fb6cc'; if(hot){ g.shadowColor = '#ffe14a'; g.shadowBlur = 18; } g.fill(); g.shadowBlur = 0; g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
        } else { g.beginPath(); g.arc(p.x, p.y, cs*.1, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
      }
    }
  };
}

// =====================================================================
// Breaker Box: put every appliance on a circuit without going over its limit.
// =====================================================================
var THING = {2:'Lamp', 3:'Radio', 4:'Fan', 5:'TV', 6:'Amp', 7:'Lights', 8:'Fridge', 9:'Dryer', 10:'Heater', 11:'Oven', 12:'Welder'};
var CHIP = ['#3fa7d6', '#59b84a', '#e0a020', '#e2673c', '#b455d6', '#d64a7a'];
function makeBB(R, k, cap, n){
  var items = [], c, i, seq = 0;
  for(c = 0; c < k; c++){
    var m = Math.floor(n/k) + (c < n % k ? 1 : 0), total = cap - Math.floor(R()*(k <= 2 ? 3 : 2)), loads = [];
    for(i = 0; i < m; i++) loads.push(2);
    var left = total - 2*m, guard = 0;
    while(left > 0 && guard++ < 500){ i = Math.floor(R()*m); if(loads[i] < 12){ loads[i]++; left--; } }
    loads.forEach(function(l){ items.push({load:l, sol:c, at:-1, o:0}); });
  }
  shuffle(items, R); items.forEach(function(it, j){ it.id = j; it.o = j; });
  var x0 = P.x + 148, barW = P.w - 172, unit = barW/cap, rh = Math.min(76, (P.h - 230)/k), ch = Math.min(46, rh - 22), y0 = P.y + 14;
  var trayY = y0 + k*rh + 30, drag = null, sel = null, dp = null, moved = false, off = null;
  function rowAt(p){ if(p.x < P.x || p.x > P.x + P.w) return -2; if(p.y >= y0 && p.y < y0 + k*rh) return Math.floor((p.y - y0)/rh); return p.y >= y0 + k*rh ? -1 : -2; }
  function sum(c){ var s = 0; items.forEach(function(it){ if(it.at === c) s += it.load; }); return s; }
  function layout(){
    var by = [], t = [], j; for(j = 0; j < k; j++) by.push([]);
    items.forEach(function(it){ if(it.at >= 0) by[it.at].push(it); else t.push(it); });
    by.forEach(function(a, c){ a.sort(function(p, q){ return p.o - q.o; }); var x = x0, u = Math.min(unit, barW/Math.max(1, sum(c))); a.forEach(function(it){ it.x = x; it.y = y0 + c*rh + rh - ch - 6; it.w = it.load*u; x += it.w; }); });
    t.sort(function(p, q){ return p.id - q.id; });
    var tx = P.x + 22, ty = trayY;
    t.forEach(function(it){ it.w = it.load*unit; if(tx + it.w > P.x + P.w - 18){ tx = P.x + 22; ty += ch + 10; } it.x = tx; it.y = ty; tx += it.w + 10; });
  }
  function chipAt(p){ layout(); for(var j = items.length - 1; j >= 0; j--){ var it = items[j]; if(p.x >= it.x - 3 && p.x <= it.x + it.w + 3 && p.y >= it.y - 6 && p.y <= it.y + ch + 6) return it; } return null; }
  function put(it, c){ it.at = c; it.o = ++seq + 1000; beep(c >= 0 ? 520 : 300, .05, 'triangle'); }
  layout();
  return {
    live:function(p){ return !!chipAt(p) || (sel && rowAt(p) > -2); },
    down:function(p){
      var it = chipAt(p);
      if(it){ drag = it; dp = {x:p.x, y:p.y}; off = {x:p.x - it.x, y:p.y - it.y}; moved = false; return; }
      if(sel){ var r = rowAt(p); if(r > -2){ put(sel, r); sel = null; } }
    },
    move:function(p){ if(!drag) return; if(Math.hypot(p.x - dp.x, p.y - dp.y) > 10) moved = true; dp.cx = p.x; dp.cy = p.y; },
    up:function(p){
      if(!drag) return;
      if(moved){ var r = rowAt(p); put(drag, r > -2 ? r : -1); sel = null; }
      else sel = sel === drag ? null : drag;
      drag = null;
    },
    solved:function(){ for(var j = 0; j < items.length; j++) if(items[j].at < 0) return false; for(var c = 0; c < k; c++) if(sum(c) > cap) return false; return true; },
    check:function(){
      for(var c = 0; c < k; c++) if(sum(c) > cap) return {trip:true, msg:'POP! Circuit ' + 'ABCD'[c] + ' is over its limit. The breaker tripped.'};
      return {msg:'Some things are not on a circuit yet.'};
    },
    next:function(){
      layout();
      for(var j = 0; j < items.length; j++){ var it = items[j]; if(it.at !== it.sol){ return {t:'drag', pts:[{x:it.x + it.w/2, y:it.y + ch/2}, {x:x0 + barW/2, y:it.y + ch/2 - 20}, {x:x0 + barW/2, y:y0 + it.sol*rh + rh/2}]}; } }
      return null;
    },
    info:function(){ var d = 0; items.forEach(function(it){ if(it.at >= 0) d++; }); return d + ' / ' + items.length + ' plugged in'; },
    list:function(){ layout(); return items.map(function(it){ return {x:it.x + it.w/2, y:it.y + ch/2, at:it.at, sol:it.sol, load:it.load}; }); },
    draw:function(){
      layout(); var c, j;
      for(c = 0; c < k; c++){
        var y = y0 + c*rh, s = sum(c), over = s > cap, flash = over && Math.floor(S.t*4) % 2;
        g.fillStyle = 'rgba(8,14,26,.55)'; rr(P.x + 10, y + 3, P.w - 20, rh - 6, 12); g.fill();
        if(!cell('parts', 4, P.x + 40, y + rh/2, 54, rh - 12)){ g.fillStyle = '#2b3b5a'; rr(P.x + 22, y + 10, 36, rh - 20, 6); g.fill(); g.fillStyle = '#f2c81e'; rr(P.x + 31, y + rh/2 - 12, 18, 24, 4); g.fill(); }
        txt('Circuit ' + 'ABCD'[c], P.x + 72, y + rh/2 - 10, 15, '#cfe2ff', 'left');
        txt(s + ' / ' + cap, P.x + 72, y + rh/2 + 11, 17, over ? '#ff6a5a' : s === cap ? '#7be08a' : '#ffd84a', 'left');
        g.fillStyle = flash ? '#7a1a14' : '#1a2438'; rr(x0, y + rh - ch - 6, barW, ch, 8); g.fill(); g.lineWidth = 3; g.strokeStyle = over ? '#ff6a5a' : '#5f7396'; g.stroke();
        g.fillStyle = 'rgba(255,255,255,.14)'; for(j = 1; j < cap; j++) g.fillRect(x0 + j*unit - 1, y + rh - ch - 6 + (j % 5 ? ch - 9 : ch - 18), 2, j % 5 ? 7 : 16);
        txt('limit ' + cap, x0 + barW - 4, y + rh - ch - 15, 12, '#9fb4d6', 'right');
        if(over){ var lx = x0 + barW*cap/s; g.fillStyle = '#fff'; g.fillRect(lx - 2, y + rh - ch - 12, 4, ch + 12); txt('limit', lx, y + rh - ch - 18, 12, '#fff'); }
      }
      txt('Drag these onto a circuit:', P.x + 22, trayY - 16, 16, '#ffd84a', 'left');
      function chip(it, x, y, lift){
        g.fillStyle = 'rgba(0,0,0,.35)'; rr(x + 2, y + (lift ? 8 : 4), it.w - 3, ch, 9); g.fill();
        g.fillStyle = CHIP[it.load % CHIP.length]; rr(x + 1, y, it.w - 3, ch, 9); g.fill(); g.lineWidth = it === sel ? 5 : 3; g.strokeStyle = it === sel ? '#fff' : INK; g.stroke();
        var name = THING[it.load] || 'Thing', big = it.w > 96;
        if(big) txt(name + ' ' + it.load, x + it.w/2, y + ch/2 + 1, 17); else { txt(String(it.load), x + it.w/2, y + ch/2 + 1, it.w > 60 ? 22 : 19); }
      }
      items.forEach(function(it){ if(it !== drag || !moved) chip(it, it.x, it.y); });
      if(drag && moved) chip(drag, dp.cx - off.x, dp.cy - off.y, true);
    }
  };
}

// =====================================================================
// Find the Fault: test the screws with the power ON to find the broken piece, swap it with the power OFF.
// =====================================================================
function makeFF(R, n){
  var bad = Math.floor(R()*n), left = Math.ceil(Math.log(n)/Math.LN2) + 1, total = left, fixed = false, res = [], tried = [], pts = [], j;
  var per = n <= 8 ? 5 : n <= 12 ? 7 : 6, rows = Math.ceil((n + 1)/per), sx = (P.w - 150)/(per - 1), sy = rows > 1 ? Math.min(150, (P.h - 200)/(rows - 1)) : 0, top = P.y + (P.h - sy*(rows - 1))/2 + 14;
  for(j = 0; j <= n; j++){ var r = Math.floor(j/per), q = j % per; pts.push({x:P.x + 75 + (r % 2 ? per - 1 - q : q)*sx, y:top + r*sy}); res.push(undefined); }
  res[0] = true; res[n] = false;
  function pointAt(p){ for(var i = 1; i < n; i++) if(Math.hypot(p.x - pts[i].x, p.y - pts[i].y) < 30) return i; return -1; }
  function segAt(p){
    if(pointAt(p) >= 0) return -1;
    for(var i = 0; i < n; i++){
      var a = pts[i], b = pts[i + 1], dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x)*dx + (p.y - a.y)*dy)/(dx*dx + dy*dy)));
      if(Math.hypot(p.x - a.x - t*dx, p.y - a.y - t*dy) < 24 && Math.hypot(p.x - a.x, p.y - a.y) > 30 && Math.hypot(p.x - b.x, p.y - b.y) > 30) return i;
    }
    return -1;
  }
  function bounds(){ var lo = 0, hi = n; for(var i = 0; i <= n; i++){ if(res[i] === true && i > lo) lo = i; } for(i = n; i >= 0; i--){ if(res[i] === false && i < hi) hi = i; } return [lo, hi]; }
  return {
    live:function(p){ return !fixed && segAt(p) >= 0; },
    down:function(p){
      if(fixed) return;
      var i = pointAt(p);
      if(i >= 0){
        if(!S.on){ say('The tester only works with the power ON.'); return; }
        if(res[i] !== undefined) return;
        if(left > 0) left--; else { S.t += 8; say('Tester battery is flat. Slow test: +8 seconds.'); }
        var q2; if(i <= bad){ for(q2 = 1; q2 <= i; q2++) res[q2] = true; } else { for(q2 = i; q2 < n; q2++) res[q2] = false; }
        beep(res[i] ? 880 : 220, .12, res[i] ? 'triangle' : 'sawtooth'); return;
      }
      i = segAt(p); if(i < 0) return;
      if(i === bad){ fixed = true; for(var q = 0; q <= n; q++) res[q] = true; S.spark = {x:(pts[i].x + pts[i + 1].x)/2, y:(pts[i].y + pts[i + 1].y)/2, t:.6}; beep(660, .1, 'triangle'); say('Swapped the broken piece! Now switch the power ON.'); }
      else if(!tried[i]){ tried[i] = true; S.miss++; S.oopsT = 2.5; S.t += 10; beep(160, .2, 'sawtooth'); say('That piece was fine! +10 seconds.'); }
    },
    move:function(){}, up:function(){},
    solved:function(){ return fixed; },
    next:function(){
      var b = bounds();
      if(b[1] - b[0] > 1){ if(!S.on) return POWER(); var m = Math.floor((b[0] + b[1])/2); return {t:'tap', x:pts[m].x, y:pts[m].y}; }
      if(S.on) return POWER();
      return {t:'tap', x:(pts[b[0]].x + pts[b[1]].x)/2, y:(pts[b[0]].y + pts[b[1]].y)/2};
    },
    ownPower:true,
    info:function(){ return fixed ? 'Fixed!' : 'Tests left: ' + left + ' / ' + total; },
    draw:function(){
      var i, a, b;
      g.lineCap = 'round';
      for(i = 0; i < n; i++){
        a = pts[i]; b = pts[i + 1];
        var isNew = fixed && i === bad, hot = fixed && S.on;
        g.lineWidth = 22; g.strokeStyle = INK; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
        g.lineWidth = 15; g.strokeStyle = isNew ? '#f2c81e' : hot ? '#ffe14a' : '#b0552a'; if(hot){ g.shadowColor = '#ffe14a'; g.shadowBlur = 10; } g.stroke(); g.shadowBlur = 0;
        g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.3)'; g.stroke();
        if(tried[i]) txt('OK', (a.x + b.x)/2, (a.y + b.y)/2 - 22, 15, '#7be08a');
      }
      a = pts[0]; if(!cell('parts', 6, a.x, a.y, 64, 64)){ g.fillStyle = '#2a5fd0'; rr(a.x - 18, a.y - 26, 36, 52, 6); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); txt('+', a.x, a.y, 30, '#ffd84a'); }
      txt('POWER', a.x, a.y + 44, 13, '#ffd84a');
      b = pts[n]; var lit = fixed && S.on;
      if(!cell('parts', lit ? 1 : 0, b.x, b.y, lit ? 84 : 66, lit ? 84 : 66)){ g.beginPath(); g.arc(b.x, b.y, 24, 0, 7); g.fillStyle = lit ? '#ffe14a' : '#9fb6cc'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
      for(i = 1; i < n; i++){
        a = pts[i]; var v = res[i];
        g.beginPath(); g.arc(a.x, a.y, 21, 0, 7); g.fillStyle = v === true ? '#35c24a' : v === false ? '#d8402f' : '#c9d3df';
        if(v === true && S.on){ g.shadowColor = '#7bff8a'; g.shadowBlur = 14; } g.fill(); g.shadowBlur = 0; g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
        if(v === undefined) txt('?', a.x, a.y + 1, 22, '#33415a'); else txt(v ? 'ON' : 'X', a.x, a.y + 1, v ? 15 : 20, '#fff');
      }
      if(!cell('tools', 2, P.x + P.w - 46, P.y + 40, 60, 60)){ g.fillStyle = '#f2c81e'; rr(P.x + P.w - 56, P.y + 18, 20, 44, 6); g.fill(); }
      txt(fixed ? 'Fixed!' : 'Tests left: ' + left, P.x + P.w - 80, P.y + 40, 18, left ? '#fff' : '#ff8a7a', 'right');
      txt('Green = power reaches that screw.  Red = no power there.', P.x + P.w/2, P.y + P.h - 22, 15, '#dfe8ff');
    }
  };
}

function make(d, R){ return d[0] === 'wm' ? makeWM(R, d[1], d[2], d[3]) : d[0] === 'cp' ? makeCP(R, d[1], d[2]) : d[0] === 'bb' ? makeBB(R, d[1], d[2], d[3]) : makeFF(R, d[1]); }
var HELP = {
  wm:['Switch the POWER off first! Then join the plugs.', 'Drag a wire from each plug to the plug of the same colour. Wires cannot cross. Then switch the power ON.'],
  cp:['Switch the POWER off first! Then turn the tiles.', 'Tap a tile to turn it. Join every bulb to the battery, then switch the power ON.'],
  bb:['Switch the POWER off first! Then move things.', 'Drag each thing onto a circuit. Never go over the limit. Then switch the power ON.'],
  ff:['Tap the ? screws to test them. Find where the power stops.', 'Now tap the broken piece of cable (between the last green and the first red) to swap it.']
};

// ---------- game flow ----------
function setStage(){
  var d = JOBS[S.job].st[S.si];
  S.type = d[0]; S.pz = make(d, mulberry(S.job*131 + S.si*17 + 5)); S.on = true; S.hint = null; S.hintT = 0;
}
function startJob(j){
  S = {job:j, si:0, t:0, zaps:0, miss:0, on:true, zapT:0, doneT:0, tripT:0, oopsT:0, flipT:0, workT:0, actT:0, msg:'', msgT:0, hint:null, hintT:0, over:false, spark:null};
  setStage(); BACK.style.display = 'none'; $('title').classList.remove('on'); $('end').classList.remove('on'); $('story').classList.remove('on'); running = true;
}
function begin(j){
  if(j === 0 && !prog.seen){
    prog.seen = 1; save();
    $('storyP').textContent = 'It is a quiet night... until every light in town goes out! Grandma, the arcade, the big concert, even the power station: everyone needs Kadin. Grab the tool bag!';
    var im = $('storyI'); if(img['story-intro']){ im.src = img['story-intro'].src; im.style.display = ''; } else im.style.display = 'none';
    $('title').classList.remove('on'); $('story').classList.add('on'); $('storyB').onclick = function(){ startJob(0); };
    return;
  }
  startJob(j);
}
function POWER(){ return {t:'tap', x:PW.x + PW.w/2, y:PW.y + PW.h/2}; }
function zap(){
  S.zaps++; S.zapT = 1.4; S.oopsT = 3; S.t += hasTool(3) ? 2 : 5; S.pz.up({x:0, y:0});
  beep(90, .5, 'sawtooth', .09); setTimeout(function(){ beep(140, .3, 'sawtooth', .07); }, 120);
}
function togglePower(){
  if(S.zapT > 0 || S.doneT > 0) return;
  S.on = !S.on; S.flipT = .9; S.actT = S.t; beep(S.on ? 600 : 300, .08, 'square');
  if(!S.on){ if(S.type !== 'ff') S.msgT = 0; return; }
  if(S.pz.solved()){ S.doneT = 1.5; S.msgT = 0; beep(660, .12, 'triangle'); setTimeout(function(){ beep(880, .14, 'triangle'); }, 120); setTimeout(function(){ beep(1175, .25, 'triangle'); }, 260); return; }
  if(S.type === 'ff') return;
  var c = S.pz.check ? S.pz.check() : null;
  if(c && c.trip){ S.miss++; S.oopsT = 2.5; S.tripT = 1; S.on = false; beep(120, .3, 'sawtooth', .08); say(c.msg); }
  else say(c ? c.msg : 'Not working yet. Switch the power OFF and keep going.');
}
function mistakes(){ return S.miss + Math.max(0, S.zaps - (hasTool(4) ? 1 : 0)); }
function finish(won){
  var J = JOBS[S.job], last = S.job === JOBS.length - 1; S.over = true; running = false;
  var stars = 0, tool = null;
  if(won){
    var par = J.par || J.rush*.6, m = mistakes();
    stars = m === 0 && S.t <= par ? 3 : m <= 1 && S.t <= par*2 ? 2 : 1;
    prog.st[S.job] = Math.max(prog.st[S.job] || 0, stars);
    if(prog.un < S.job + 1){ prog.un = S.job + 1; TOOLS.forEach(function(t){ if(t.at === prog.un) tool = t; }); }
    save();
  }
  S.stars = stars;
  var face = $('endI'), pic = img[won ? (last && img['story-end'] ? 'story-end' : 'caden-win') : 'caden-oops'];
  if(pic){ face.src = pic.src; face.style.display = ''; } else face.style.display = 'none';
  $('endT').textContent = won ? (last ? 'The whole town is shining!' : 'Lights on!  ' + '\u2605\u2605\u2605'.slice(0, stars) + '\u2606\u2606\u2606'.slice(0, 3 - stars)) : 'Out of time!';
  var line = won ? 'Fixed in ' + Math.ceil(S.t) + ' seconds with ' + (S.zaps ? S.zaps + (S.zaps === 1 ? ' zap' : ' zaps') : 'no zaps') + (S.miss ? ' and ' + S.miss + (S.miss === 1 ? ' other mistake.' : ' other mistakes.') : '.') : 'The clock ran out before the lights came on. Stay calm, power OFF first, and try again.';
  if(won && last) line += ' Every window is glowing and the fireworks are going off. Nice work, Kadin!';
  if(tool) line += '  NEW TOOL: ' + tool.n + (tool.d ? ' (' + tool.d + ').' : '.');
  $('endP').textContent = line;
  var A = $('endA');
  if(won && !last){ A.textContent = 'Next job'; A.onclick = function(){ startJob(S.job + 1); }; }
  else { A.textContent = won ? 'Play again' : 'Try again'; A.onclick = function(){ startJob(S.job); }; }
  $('endB').onclick = menu; BACK.style.display = ''; $('end').classList.add('on');
}
function menu(){
  running = false; if(S) S.over = true; BACK.style.display = '';
  $('end').classList.remove('on'); $('story').classList.remove('on'); $('title').classList.add('on'); buildMenu();
}
function buildMenu(){
  var box = $('jobs'); box.innerHTML = '';
  for(var p = 0; p < 5; p++){
    var h = document.createElement('div'); h.className = 'pl'; h.textContent = PLACES[p].n; box.appendChild(h);
    for(var q = 0; q < 3; q++) (function(j){
      var b = document.createElement('button'), st = prog.st[j] || 0, lock = j > prog.un;
      b.className = 'lv' + (lock ? ' lock' : st ? ' done' : '');
      b.innerHTML = (lock ? '&#128274; ' : '') + (j + 1) + '<small>' + (st ? '\u2605\u2605\u2605'.slice(0, st) : '&nbsp;') + '</small>';
      b.title = JOBS[j].name; if(!lock) b.onclick = function(){ begin(j); };
      box.appendChild(b);
    })(p*3 + q);
  }
}

// the next move a perfect player would make (used by the hint and by the tests)
function next(){
  if(!S || S.over || S.zapT > 0 || S.doneT > 0) return null;
  var z = S.pz;
  if(z.solved()) return S.on ? null : POWER();
  if(z.ownPower) return z.next();
  if(S.on) return POWER();
  return z.next();
}

function update(dt){
  if(!S || S.over) return;
  if(S.zapT > 0) S.zapT -= dt;
  if(S.tripT > 0) S.tripT -= dt;
  if(S.msgT > 0) S.msgT -= dt;
  if(S.hintT > 0) S.hintT -= dt;
  if(S.oopsT > 0) S.oopsT -= dt;
  if(S.flipT > 0) S.flipT -= dt;
  if(S.workT > 0) S.workT -= dt;
  if(S.spark){ S.spark.t -= dt; if(S.spark.t <= 0) S.spark = null; }
  if(S.doneT > 0){
    S.doneT -= dt;
    if(S.doneT <= 0){ if(S.si + 1 < JOBS[S.job].st.length){ S.si++; setStage(); } else finish(true); }
    return;
  }
  S.t += dt;
  var J = JOBS[S.job]; if(J.rush && S.t >= J.rush) finish(false);
}

// ---------- input ----------
function pos(e){
  var r = cv.getBoundingClientRect();
  if(document.documentElement.classList.contains('turn')) return {x:(e.clientY - r.top)*W/r.height, y:(r.right - e.clientX)*H/r.width};   // game is turned sideways
  return {x:(e.clientX - r.left)*W/r.width, y:(e.clientY - r.top)*H/r.height};
}
var held = false;
function down(p){
  if(!S || S.over || !running || S.zapT > 0 || S.doneT > 0) return;
  if(inR(p, MB)){ menu(); return; }
  if(inR(p, PW)){ togglePower(); return; }
  if(hasTool(5) && inR(p, HB)){ S.hint = next(); S.hintT = 2.6; beep(700, .06, 'triangle'); return; }
  if(!inR(p, P)) return;
  if(S.on && S.pz.live(p)){ zap(); return; }
  held = true; S.workT = 1.6; S.actT = S.t; S.pz.down(p);
}
function move(p){ if(held && S && !S.over && S.zapT <= 0){ S.workT = 1.6; S.actT = S.t; S.pz.move(p); } }
function up(p){ if(held && S && !S.over) S.pz.up(p); held = false; }
cv.addEventListener('pointerdown', function(e){ e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){} down(pos(e)); });
cv.addEventListener('pointermove', function(e){ move(pos(e)); });
cv.addEventListener('pointerup', function(e){ up(pos(e)); });
cv.addEventListener('pointercancel', function(e){ up(pos(e)); });
addEventListener('keydown', function(e){
  if(!S || S.over || !running) return;
  if(e.code === 'Space'){ e.preventDefault(); togglePower(); } else if(e.code === 'Escape') menu();
});

// ---------- drawing ----------
// Stand-in Kadin, drawn in code until his pictures arrive. Feet at x,y.
function caden(x, y, s, zapped, t){
  g.save(); g.translate(x, y); g.scale(s, s); if(zapped) g.translate(Math.sin(t*60)*3, 0);
  g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round';
  g.fillStyle = '#2f3d55'; rr(-26, -70, 22, 70, 8); g.fill(); g.stroke(); rr(4, -70, 22, 70, 8); g.fill(); g.stroke();              // legs
  g.fillStyle = '#5a3a1e'; rr(-32, -8, 30, 14, 6); g.fill(); g.stroke(); rr(2, -8, 30, 14, 6); g.fill(); g.stroke();              // boots
  g.fillStyle = zapped ? '#6b7f9c' : '#3f7fd6'; rr(-36, -150, 72, 88, 14); g.fill(); g.stroke();                                    // shirt
  g.fillStyle = '#8a5a2a'; rr(-38, -78, 76, 16, 5); g.fill(); g.stroke(); g.fillStyle = '#f2c81e'; rr(-8, -80, 16, 20, 3); g.fill(); g.stroke();   // tool belt
  g.fillStyle = '#6b4320'; rr(-36, -66, 18, 24, 4); g.fill(); g.stroke(); rr(20, -66, 16, 24, 4); g.fill(); g.stroke();
  var arm = zapped ? -2.4 : -.5;
  [[-36, 1], [36, -1]].forEach(function(a){ g.save(); g.translate(a[0], -138); g.rotate(a[1]*arm); g.fillStyle = zapped ? '#6b7f9c' : '#3f7fd6'; rr(-9, 0, 18, 56, 8); g.fill(); g.stroke(); g.fillStyle = zapped ? '#8a7466' : '#f0c090'; g.beginPath(); g.arc(0, 60, 11, 0, 7); g.fill(); g.stroke(); g.restore(); });
  g.fillStyle = zapped ? '#8a7466' : '#f0c090'; g.beginPath(); g.arc(0, -182, 36, 0, 7); g.fill(); g.stroke();                       // head
  g.fillStyle = zapped ? '#2a2a2a' : '#6b4320';
  if(zapped){ g.beginPath(); for(var i = 0; i <= 14; i++){ var a = Math.PI + i/14*Math.PI, r = i % 2 ? 40 : 74; g.lineTo(Math.cos(a)*r, -186 + Math.sin(a)*r); } g.closePath(); g.fill(); g.stroke(); }
  else { g.beginPath(); g.arc(0, -190, 36, Math.PI*1.02, Math.PI*1.98); g.quadraticCurveTo(0, -206, -35, -192); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = '#bfe6ff'; rr(-26, -212, 22, 12, 5); g.fill(); g.stroke(); rr(4, -212, 22, 12, 5); g.fill(); g.stroke();              // safety glasses pushed up
  g.fillStyle = '#fff'; g.beginPath(); g.arc(-13, -182, zapped ? 10 : 6, 0, 7); g.arc(13, -182, zapped ? 10 : 6, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(-13, -182, 3, 0, 7); g.arc(13, -182, 3, 0, 7); g.fill();
  g.lineWidth = 3; g.beginPath(); if(zapped) g.arc(0, -162, 7, 0, 7); else g.arc(0, -168, 12, .2, Math.PI - .2); g.stroke();
  g.restore();
}
function bolt(x, y, s, a){
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  g.beginPath(); g.moveTo(0, -30); g.lineTo(14, -4); g.lineTo(4, -4); g.lineTo(12, 30); g.lineTo(-14, 2); g.lineTo(-3, 2); g.closePath();
  g.fillStyle = '#ffe14a'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.restore();
}
function helpLine(){
  var z = S.pz;
  if(z.solved()) return S.on ? 'It works!' : 'All done here. Switch the POWER on to test it!';
  if(S.type !== 'ff') return HELP[S.type][S.on ? 0 : 1];
  var a = z.next(), pw = a && a.x === PW.x + PW.w/2 && a.y === PW.y + PW.h/2;
  if(S.on) return pw ? 'Found it! Switch the POWER off before you touch the cable.' : HELP.ff[0];
  return pw ? 'Switch the POWER on so the tester works.' : HELP.ff[1];
}
function fmt(t){ t = Math.max(0, Math.ceil(t)); return Math.floor(t/60) + ':' + ('0' + t % 60).slice(-2); }
function draw(){
  var J = JOBS[S.job], PL = PLACES[J.p], i;
  if(img[PL.bg]) g.drawImage(img[PL.bg], 0, 0, W, H); else { g.fillStyle = PL.c; g.fillRect(0, 0, W, H); }
  g.fillStyle = S.on && S.doneT > 0 ? 'rgba(10,14,34,.28)' : 'rgba(6,10,28,.62)'; g.fillRect(0, 0, W, H);

  // top bar
  g.fillStyle = 'rgba(8,12,30,.88)'; g.fillRect(0, 0, W, 48);
  if(!cell('icons', J.rush ? 4 : TYPE[S.type].ic, 26, 24, 40, 40)){ g.beginPath(); g.arc(26, 24, 16, 0, 7); g.fillStyle = '#f2c81e'; g.fill(); }
  txt((S.job + 1) + '. ' + J.name, 52, 17, 19, '#ffd84a', 'left');
  txt(PL.n + '  \u2022  ' + TYPE[S.type].n + (J.st.length > 1 ? '  (part ' + (S.si + 1) + ' of ' + J.st.length + ')' : ''), 52, 37, 13, '#cfe2ff', 'left');
  var left = J.rush ? J.rush - S.t : 0, low = J.rush && left < 30;
  txt(J.rush ? fmt(left) : fmt(S.t), 640, 24, 26, low ? (Math.floor(S.t*3) % 2 ? '#ff6a5a' : '#fff') : J.rush ? '#ffd84a' : '#fff');
  txt(J.rush ? 'time left' : 'time', 640, 43, 10, '#9fb4d6');
  for(i = 0; i < TOOLS.length; i++) if(prog.un >= TOOLS[i].at) cell('tools', TOOLS[i].i, 700 + i*27, 24, 26, 26);
  var fc = S.doneT > 0 ? 3 : S.oopsT > 0 || S.tripT > 0 || low ? 2 : S.workT > 0 ? 1 : 0, hasFace = cell('caden-faces', fc, 586, 24, 46, 46);
  if(S.zaps) txt('zaps ' + S.zaps, hasFace ? 526 : 560, 24, 15, '#ff8a7a');
  g.fillStyle = '#3a5a9a'; rr(MB.x, MB.y, MB.w, MB.h, 17); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); txt('Jobs', MB.x + MB.w/2, MB.y + MB.h/2 + 1, 17);

  // left column: the customer, what to do, the main switch
  g.fillStyle = 'rgba(8,12,30,.72)'; rr(6, 54, 192, 500, 14); g.fill();
  if(!cell('customers', J.c, 52, 108, 90, 96)){ g.beginPath(); g.arc(58, 108, 40, 0, 7); g.fillStyle = '#f0c090'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
  g.fillStyle = '#fff8e0'; rr(98, 60, 96, 98, 10); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
  var bs = 15; for(; bs > 12; bs--){ g.font = 'bold ' + bs + 'px ' + FONT; if(lines(J.say, 86)*(bs + 2) <= 90) break; }
  wrap(J.say, 103, 65, 86, bs + 2, bs, '#3a2a10');
  var line = helpLine();
  g.fillStyle = S.on && S.type !== 'ff' ? '#5a1a14' : '#16233f'; rr(12, 166, 180, hasTool(5) ? 224 : 270, 10); g.fill(); g.lineWidth = 3; g.strokeStyle = S.on && S.type !== 'ff' ? '#ff8a7a' : '#5f7396'; g.stroke();
  var yy = wrap(line, 22, 176, 162, 20, 16, '#fff');
  yy = wrap(S.pz.info(), 22, yy + 8, 162, 19, 15, '#ffd84a');
  // Kadin stands in the space under the instructions
  var boxB = 166 + (hasTool(5) ? 224 : 270), ch = Math.min(170, boxB - yy - 2), sheet = 'caden-idle', pose = 0;
  if(S.doneT > 0) pose = 1;                                                    // thumbs up
  else if(S.flipT > 0){ sheet = 'caden-work'; pose = 3; }                      // flipping the breaker
  else if(S.workT > 0 && (!S.on || S.type === 'ff')){ sheet = 'caden-work'; pose = {wm:0, cp:1, ff:2, bb:3}[S.type] || 0; }
  else if(S.on && S.type !== 'ff' && !S.pz.solved()) pose = 3;                 // pointing: power off first!
  else if(S.t - S.actT > 9) pose = 2;                                          // scratching his head
  if(ch >= 60) cell(sheet, pose, 102, boxB - 2 - ch/2, ch, ch);
  if(hasTool(5)){ g.fillStyle = '#d99a12'; rr(HB.x, HB.y, HB.w, HB.h, 12); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); cell('tools', 5, HB.x + 26, HB.y + HB.h/2, 32, 32); txt('HINT', HB.x + HB.w/2 + 12, HB.y + HB.h/2 + 1, 19); }
  // power switch
  g.fillStyle = S.on ? '#b3261c' : '#1f7a3a'; rr(PW.x, PW.y, PW.w, PW.h, 14); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  if(S.on){ g.save(); g.globalAlpha = .35 + .25*Math.sin(S.t*6); g.strokeStyle = '#ffe14a'; g.lineWidth = 5; rr(PW.x + 4, PW.y + 4, PW.w - 8, PW.h - 8, 11); g.stroke(); g.restore(); }
  g.fillStyle = '#1a2233'; rr(PW.x + 14, PW.y + 16, 56, PW.h - 32, 8); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#f2c81e'; rr(PW.x + 24, S.on ? PW.y + 22 : PW.y + PW.h/2 + 2, 36, PW.h/2 - 24, 6); g.fill(); g.stroke();
  txt('POWER', PW.x + 124, PW.y + 28, 17, '#fff');
  txt(S.on ? 'ON' : 'OFF', PW.x + 124, PW.y + 58, 30, S.on ? '#ffe14a' : '#bfffd0');
  txt(S.on ? 'tap to switch off' : 'safe to work', PW.x + 124, PW.y + 86, 11, '#fff');

  // the board
  var bg = S.type === 'bb' || S.type === 'ff' ? 'panel' : 'board';
  g.save(); rr(P.x, P.y, P.w, P.h, 16); g.clip();
  if(img[bg]) g.drawImage(img[bg], P.x, P.y, P.w, P.h); else { g.fillStyle = bg === 'panel' ? '#4a5a74' : '#8a5026'; g.fillRect(P.x, P.y, P.w, P.h); }
  if(bg === 'panel'){ g.fillStyle = 'rgba(10,16,34,.35)'; g.fillRect(P.x, P.y, P.w, P.h); }
  g.restore();
  rr(P.x, P.y, P.w, P.h, 16); g.lineWidth = 6; g.strokeStyle = S.on ? '#f2c81e' : '#2a5fd0'; g.stroke(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
  S.pz.draw();

  // hint
  if(S.hintT > 0 && S.hint){
    var hn = S.hint, pu = 1 + .2*Math.sin(S.t*10);
    g.save(); g.strokeStyle = '#7bffea'; g.lineWidth = 6; g.shadowColor = '#7bffea'; g.shadowBlur = 12;
    if(hn.t === 'tap'){ g.beginPath(); g.arc(hn.x, hn.y, 34*pu, 0, 7); g.stroke(); }
    else { g.setLineDash([12, 10]); g.beginPath(); hn.pts.forEach(function(q, k){ if(k) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y); }); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(hn.pts[0].x, hn.pts[0].y, 26*pu, 0, 7); g.stroke(); var e = hn.pts[hn.pts.length - 1]; g.beginPath(); g.arc(e.x, e.y, 14, 0, 7); g.fillStyle = '#7bffea'; g.fill(); }
    g.restore();
  }
  if(S.spark) cell('fx', 0, S.spark.x, S.spark.y, 130, 130);

  // messages
  if(S.msgT > 0){
    g.font = 'bold 18px ' + FONT; var mw = Math.min(P.w - 30, g.measureText(S.msg).width + 36), a = Math.min(1, S.msgT*2);
    g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(8,12,30,.92)'; rr(P.x + P.w/2 - mw/2, P.y + P.h - 50, mw, 40, 14); g.fill(); g.lineWidth = 3; g.strokeStyle = '#ffd84a'; g.stroke();
    txt(S.msg, P.x + P.w/2, P.y + P.h - 29, g.measureText(S.msg).width > P.w - 66 ? 14 : 18, '#fff'); g.restore();
  }
  if(S.tripT > 0){ g.fillStyle = 'rgba(255,90,60,' + (.3*S.tripT) + ')'; g.fillRect(P.x, P.y, P.w, P.h); if(!cell('fx', 2, P.x + P.w/2, P.y + P.h/2, 200, 200)) txt('POP!', P.x + P.w/2, P.y + P.h/2, 60, '#ff8a7a'); }
  if(S.doneT > 0){
    var k = 1.5 - S.doneT;
    for(i = 0; i < 7; i++){ var an = i*.9 + k*2, rad = 60 + k*150; if(!cell('fx', 3, P.x + P.w/2 + Math.cos(an)*rad*1.6, P.y + P.h/2 + Math.sin(an)*rad, 46, 46)) bolt(P.x + P.w/2 + Math.cos(an)*rad*1.6, P.y + P.h/2 + Math.sin(an)*rad, .7, an); }
    txt(S.si + 1 < J.st.length ? 'It works! Next part...' : 'IT WORKS!', P.x + P.w/2, P.y + P.h/2, 54, '#ffe14a');
  }
  // ZAP!
  if(S.zapT > 0){
    var z = S.zapT/1.4;
    g.fillStyle = 'rgba(255,240,120,' + (.55*z + (Math.floor(S.zapT*20) % 2 ? .2 : 0)) + ')'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(8,12,30,.55)'; g.fillRect(0, 0, W, H);
    for(i = 0; i < 8; i++) bolt(480 + Math.cos(i*.785 + S.zapT*3)*210, 300 + Math.sin(i*.785 + S.zapT*3)*170, 1.5, i*.785);
    if(!cell('caden-zap', [1, 1, 2, 3][Math.max(0, Math.min(3, Math.floor((1.4 - S.zapT)/.35)))], 480, 320, 380, 380)) caden(480, 500, 1.55, true, S.zapT);
    txt('ZAP!', 480, 70, 76, '#ffe14a'); txt('Switch the POWER off before you touch a wire!', 480, 528, 24, '#fff');
  }
}

// ---------- loop ----------
var lastT = 0, auto = true;
function frame(ts){
  var dt = Math.min(.05, (ts - lastT)/1000 || 0); lastT = ts;
  if(S && running){ if(auto) update(dt); if(S && (running || S.over)) draw(); }
  requestAnimationFrame(frame);
}
buildMenu();
requestAnimationFrame(frame);

// ---------- test hook ----------
function act(a){
  if(!a) return;
  if(a.t === 'tap'){ down(a); up(a); }
  else { down(a.pts[0]); for(var i = 1; i < a.pts.length; i++){ var p = a.pts[i - 1], q = a.pts[i]; move({x:(p.x + q.x)/2, y:(p.y + q.y)/2}); move(q); } up(a.pts[a.pts.length - 1]); }
}
window.__caden = {
  jobs:JOBS.length,
  start:function(j){ startJob(j); return this.state(); },
  manual:function(m){ auto = !m; },
  step:function(dt){ update(dt); if(S && !S.over) draw(); },
  next:next, act:act,
  down:down, move:move, up:up, power:togglePower, menu:menu,
  solve:function(max){ for(var i = 0; i < (max || 4000) && S && !S.over; i++){ var a = next(); if(a) act(a); update(.1); } return this.state(); },
  rect:function(){ return {P:P, PW:PW, HB:HB, MB:MB}; },
  list:function(){ return S && S.pz.list ? S.pz.list() : null; },
  unlock:function(n){ prog.un = n; save(); buildMenu(); },
  state:function(){ return !S ? {prog:prog} : {job:S.job, si:S.si, type:S.type, on:S.on, t:S.t, zaps:S.zaps, miss:S.miss, zapT:S.zapT, doneT:S.doneT, over:S.over, stars:S.stars, solved:S.pz.solved(), info:S.pz.info(), msg:S.msgT > 0 ? S.msg : '', running:running, prog:prog}; }
};
})();
