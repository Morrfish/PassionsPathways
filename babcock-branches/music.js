// Babcock Branches: one small looping tune per game, made in code (no sound files).
// Each game page loads this with <script src="../../music.js" data-theme="name">.
// The tune starts on the first tap or key press and a Music button next to "Full screen" turns it off and on.
(function(){
  'use strict';
  var SC = {maj:[0,2,4,5,7,9,11], min:[0,2,3,5,7,8,10], dor:[0,2,3,5,7,9,10], mix:[0,2,4,5,7,9,10], phr:[0,1,3,5,7,8,10], lyd:[0,2,4,6,7,9,11], har:[0,2,3,5,7,8,11]};
  // m: eight bars of eight notes each (0-9 then a-e are steps of the scale, . is a rest, - holds the note); c: the chord under each bar
  var TH = {
    shannon:{bpm:96, key:50, sc:'maj', lead:'triangle', bass:'h', dr:1, c:[0,0,3,4,0,5,4,0], m:['4-5-7-5-','4-2-0---','2-4-5-4-','2-----..','4-5-7-9-','7-5-4---','5-4-2-1-','0-----..']},
    tim:{bpm:108, key:45, sc:'har', lead:'square', bass:'w', dr:1, c:[0,0,3,4,0,0,4,0], m:['0.2.4.2.','0.2.4-..','5.4.2.4.','6-4---..','0.2.4.7.','6.4.2-..','3.2.1.6.','0---....']},
    luke:{bpm:118, key:38, sc:'dor', lead:'sawtooth', bass:'p', dr:3, lo:24, c:[0,0,0,6,0,3,6,0], m:['0-0.4-4.','3-2-0---','0-0.4-4.','6-5-4---','7-7.6-4.','5-4-2---','3-3.2-0.','0-------']},
    lindsey:{bpm:134, key:53, sc:'maj', lead:'square', bass:'w', dr:2, c:[0,0,0,4,3,0,4,0], m:['0.4.2.5.','4.2.0...','0.4.2.5.','7.6.4...','5.5.4.2.','4.4.2.0.','1.2.4.6.','7-..7...']},
    damien:{bpm:140, key:40, sc:'min', lead:'sawtooth', bass:'p', dr:3, lo:24, c:[0,0,0,0,5,3,0,4], m:['0.0.2.3.','0.0.6-4-','0.0.2.3.','4-3-2-0-','7.7.6.4.','3.3.4.2.','0.0.2.3.','4-6-7---']},
    'j-ton':{bpm:126, key:43, sc:'min', lead:'triangle', bass:'g', dr:2, lo:24, c:[0,0,3,4,0,5,4,0], m:['0-2.4-4.','4-5.4-2.','3-3.2-2.','1-2.0---','0-2.4-4.','4-5.7-5.','4-3.2-1.','0-----..']},
    dom:{bpm:152, key:40, sc:'phr', lead:'sawtooth', bass:'p', dr:3, lo:24, c:[0,0,0,1,0,3,1,0], m:['0.0.1.0.','3.0.1.0.','0.0.1.0.','4-3-1-0-','7.7.8.7.','5.4.3.1.','0.1.3.4.','3-1-0---']},
    andy:{bpm:100, key:43, sc:'mix', lead:'triangle', bass:'w', dr:2, lo:24, c:[0,6,0,3,0,3,6,0], m:['0-.2-.4-','6-4-2-..','0-.2-.4-','5-4-2-0-','7-.6-.4-','5-4-2-..','3-.2-.0-','1---0---']},
    sarah:{bpm:146, key:45, sc:'maj', lead:'triangle', bass:'g', dr:2, lo:24, c:[0,0,3,0,0,4,3,0], m:['0.24.42.','0.24.7..','5.45.42.','4.21.0..','0.24.42.','7.65.4..','5.42.41.','0-......']},
    caden:{bpm:116, key:48, sc:'dor', lead:'square', bass:'p', dr:2, c:[0,0,0,3,0,3,0,4], m:['0..3.0.4','..3.2.0.','0..3.0.5','..4.3.2.','7..6.4.3','..4.5.4.','0..3.0.4','2-1-0---']},
    bryn:{bpm:128, key:43, sc:'maj', lead:'square', bass:'p', dr:2, lo:24, c:[0,4,5,3,0,4,3,0], m:['4.4.5.7.','7.5.4.2.','0.0.2.4.','4-2-2---','4.4.5.7.','7.9.7.5.','4.5.4.2.','0---....']},
    megan:{bpm:84, key:50, sc:'min', lead:'sine', bass:'h', dr:0, arp:1, c:[0,5,3,4,0,5,4,0], m:['0---4---','3---2---','0---5---','4-------','7---6---','4---3---','2---1---','0-------']},
    courtnee:{bpm:142, key:48, sc:'maj', lead:'square', bass:'w', dr:2, c:[0,0,3,4,0,5,4,0], m:['0.2.4.7.','4.2.4...','5.4.2.0.','1.2.4...','0.2.4.7.','9.7.4...','5.4.2.1.','0.4.7...']},
    siren:{bpm:112, key:53, sc:'lyd', lead:'triangle', bass:'h', dr:1, c:[0,0,1,0,0,5,1,0], m:['0-4-3-4-','7---4---','5-4-3-1-','2-------','0-4-3-4-','7---9---','8-7-5-3-','4---0---']},
    jacob:{bpm:132, key:45, sc:'min', lead:'square', bass:'p', dr:2, c:[0,0,5,4,0,5,3,4], m:['02474207','02474207','57979757','46898640','7-4-2-0-','5-4-2-4-','3-2-0-2-','4---0---']},
    bethany:{bpm:80, key:50, sc:'dor', lead:'triangle', bass:'h', dr:0, arp:1, c:[0,3,0,6,0,3,6,0], m:['0---2-4-','5---4---','7---6-4-','5-------','4---5-7-','9---7---','6---4-2-','0-------']}
  };
  var me = document.currentScript, name = me && me.getAttribute('data-theme'), T = TH[name]; if(!T) return;
  var on = true; try{ on = localStorage.getItem('bb-music') !== '0'; }catch(e){}
  var AC = window.AudioContext || window.webkitAudioContext, ac = null, out = null, step = 0, next = 0, timer = null, noise = null;
  if(!AC) return;
  function hz(n){ return 440*Math.pow(2, (n - 69)/12); }
  function deg(d){ var s = SC[T.sc]; return T.key + s[((d % 7) + 7) % 7] + 12*Math.floor(d/7); }
  function tone(n, t, len, type, vol){
    var o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = hz(n);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.setValueAtTime(vol, t + Math.max(.02, len - .05)); g.gain.linearRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02);
  }
  function hit(t, len, vol, hp){
    var s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + len + .02);
  }
  function kick(t, vol){
    var o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + .12);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + .16); o.connect(g); g.connect(out); o.start(t); o.stop(t + .18);
  }
  function val(ch){ return ch >= 'a' ? ch.charCodeAt(0) - 87 : +ch; }
  function play(i, t){
    var e = 30/T.bpm, bar = Math.floor(i/8) % 8, k = i % 8, row = T.m[bar], ch = row.charAt(k), root = T.c[bar];
    var soft = T.lead === 'triangle' || T.lead === 'sine', lv = soft ? .5 : .2;
    if(ch !== '.' && ch !== '-'){ var n = 1; while(k + n < 8 && row.charAt(k + n) === '-') n++; tone(deg(val(ch)) + (T.lo || 12), t, e*n*.95, T.lead, lv); }
    var b = T.bass, bn = null, bl = e*.9;
    if(b === 'p') bn = root; else if(b === 'w'){ if(k % 2 === 0) bn = root + (k % 4 === 2 ? 4 : 0); bl = e*1.6; }
    else if(b === 'h'){ if(k % 4 === 0) bn = root + (k === 4 ? 4 : 0); bl = e*3.6; } else if(b === 'g'){ if(k % 4 !== 1) bn = root; bl = e*.7; }
    if(bn !== null) tone(deg(bn) - (T.lo ? 0 : 12), t, bl, 'triangle', .55);
    if(T.arp && k % 2 === 1) tone(deg(root + [2, 4, 7, 4][(k - 1)/2]) + 12, t, e*1.5, 'sine', .22);
    if(T.dr){ if(k % 2 === 0 || T.dr > 1) hit(t, .04, T.dr > 1 ? .12 : .08, 6000);
      if(T.dr > 1 && k % 4 === 0) kick(t, T.dr > 2 ? .9 : .6); if(T.dr > 2 && k % 4 === 2) hit(t, .12, .3, 1500); }
  }
  function tick(){ if(!ac || !on) return; var e = 30/T.bpm; if(next < ac.currentTime) next = ac.currentTime + .05; while(next < ac.currentTime + .25){ play(step++, next); next += e; } }
  function start(){
    if(!on || document.hidden) return;
    if(!ac){ try{ ac = new AC(); }catch(x){ return; } out = ac.createGain(); out.gain.value = .11; out.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate*.3, ac.sampleRate); var d = noise.getChannelData(0); for(var i = 0; i < d.length; i++) d[i] = Math.random()*2 - 1; }
    if(ac.state === 'suspended' && ac.resume) ac.resume();
    if(!timer) timer = setInterval(tick, 60);
  }
  function stop(){ if(timer){ clearInterval(timer); timer = null; } if(ac && ac.state === 'running' && ac.suspend) ac.suspend(); }
  ['pointerdown', 'keydown', 'touchend'].forEach(function(ev){ window.addEventListener(ev, function(){ if(on && !timer) start(); }, true); });
  document.addEventListener('visibilitychange', function(){ if(document.hidden) stop(); else if(on && ac) start(); });

  // the Music button sits just left of the Full screen button and looks like it
  function button(){
    var fs = document.getElementById('fs'); if(!fs || document.getElementById('bbmus')) return;
    var b = document.createElement('button'); b.id = 'bbmus'; b.type = 'button'; b.className = fs.className;
    var cs = getComputedStyle(fs); b.style.cssText = 'position:absolute;margin:0;bottom:' + cs.bottom + ';font-size:' + cs.fontSize + ';padding:' + cs.padding + ';background:' + cs.backgroundColor + ';color:' + cs.color + ';box-shadow:' + cs.boxShadow + ';z-index:' + (cs.zIndex === 'auto' ? 'auto' : cs.zIndex);
    function label(){ b.textContent = on ? '\u266A Music on' : '\u266A Music off'; b.style.opacity = on ? '1' : '.7'; }
    function place(){ var p = fs.offsetParent; if(!p) return; var cs2 = getComputedStyle(fs); b.style.bottom = cs2.bottom; b.style.fontSize = cs2.fontSize; b.style.right = (p.clientWidth - fs.offsetLeft + 8) + 'px'; }
    b.addEventListener('click', function(ev){ ev.stopPropagation(); on = !on; try{ localStorage.setItem('bb-music', on ? '1' : '0'); }catch(x){} label(); if(on) start(); else stop(); });
    fs.parentNode.insertBefore(b, fs); label(); place(); window.addEventListener('resize', place); setInterval(place, 1000);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', button); else button();
  window.__bbmusic = {theme:name, state:function(){ return {on:on, playing:!!timer, step:step, ctx:ac ? ac.state : 'none'}; }};
})();
