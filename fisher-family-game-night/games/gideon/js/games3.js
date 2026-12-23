// Gideon: The Game - levels 11 to 15.
(function(){
'use strict';
var G = window.G, clamp = G.clamp, lerp = G.lerp, rnd = G.rnd;

// ---------- 11. Goal Line Stand: tap fast to shove them back. ----------
G.reg({name:'Goal Line Stand', loser:'w-dizzy', winText:'THEY SHALL NOT PASS!',
  how:'The Wolverines are one yard from the end zone. Not today! Tap as fast as you can to shove their line back, five downs in a row. Uncle Courtnee is yelling from the end zone. They push harder every down.',
  ctl:{t:'Tap, tap, tap anywhere as fast as you can!', k:'Hammer <kbd>Space</kbd> as fast as you can!', p:'Hammer <kbd>A</kbd> as fast as you can!'},
  make:function(){
    var W = G.W, H = G.H, gy = H - 38, P0 = .3, p = P0, n = 0, DOWNS = 5, RATE = [.075, .085, .095, .105, .115], fails = 0, t = 0, rest = 1, puff = [], done = false, taps = 0;
    function push(){ if(done || rest > 0) return; p += .034; taps++; puff.push({x:lerp(W * .2, W * .8, p), y:gy - rnd(0, 20), t:0}); if(taps % 2 === 0) G.tone(180 + p * 200, .05, 'square', .1); }
    return {
      dbg:function(){ return {p:p, n:n, rest:rest}; },
      hud:function(){ return 'Down ' + Math.min(DOWNS, n + 1) + ' of ' + DOWNS; },
      hint:function(){ return rest > 0 || done ? null : G.say({t:'TAP TAP TAP!', k:'Hammer SPACE!', p:'Hammer A!'}); },
      down:function(){ push(); }, press:function(b){ if(b === 'a' || b === 'b' || b === 'x' || b === 'y') push(); },
      update:function(dt){
        t += dt; puff.forEach(function(q){ q.t += dt; }); puff = puff.filter(function(q){ return q.t < .4; });
        if(done) return; if(rest > 0){ rest -= dt; if(rest <= 0) G.sfx('whistle'); return; }
        p -= RATE[n] * Math.pow(.82, fails) * (1 + .7 * Math.sin(t * 1.9)) * dt;   // every replayed down they push a little less hard, so nobody gets stuck
        if(p >= 1){ n++; G.sfx('good'); G.sfx('cheer'); G.shake(6); if(n >= DOWNS){ done = true; G.toast('STOPPED THEM COLD!', '#ffd84a'); setTimeout(G.win, 800); } else { G.toast('STOPPED! Down ' + (n + 1) + ' is coming...', '#ffd84a', 1.1); p = P0; rest = 1.3; } }
        else if(p <= 0){ G.sfx('bad'); G.toast('Flag on the Wolverines! Replay the down. Dig in!', '#fff', 1.2); fails++; p = P0; rest = 1.3; }
      },
      draw:function(c){
        G.bg('bg-field-side'); var ex = W * .2, cx = lerp(ex, W * .8, clamp(p, 0, 1)), sh = rest > 0 || done || G.RM ? 0 : Math.sin(t * 40) * 1.5;
        c.fillStyle = 'rgba(186,12,47,.7)'; c.fillRect(0, gy - 64, ex, H); c.fillStyle = '#fff'; c.fillRect(ex - 3, gy - 64, 6, H); c.save(); c.translate(ex / 2, gy - 44); G.text('O-H-I-O', 0, 0, Math.min(20, ex * .26), '#fff'); c.restore();
        G.uncle('cheer', Math.max(34, ex * .45), gy - 60 - (G.RM ? 0 : Math.abs(Math.sin(t * 7)) * 8), 92);   // Uncle Courtnee, on the sideline behind the end zone
        G.spr('w-line', cx + 200, gy + 4, 104, {a:.95}); G.spr('w-run-' + (Math.floor(t * 8) % 4), cx + 128 - sh, gy + 4, 108); G.spr('b-rec-run', cx - 120 + sh, gy + 2, 100);
        G.shadow(cx + 52, gy, 34); G.spr('w-tackler', cx + 56 - sh, gy + 4, 112);
        G.shadow(cx - 42, gy, 34); G.spr('g-push', cx - 44 + sh, gy + 4, 124); G.tag(cx - 44, gy + 20);
        puff.forEach(function(q){ c.fillStyle = 'rgba(255,255,255,' + (.6 - q.t * 1.5) + ')'; c.beginPath(); c.arc(q.x + q.t * 30, q.y - q.t * 30, 6 + q.t * 22, 0, 7); c.fill(); });
        var bw = Math.min(W - 40, 360), bx = (W - bw) / 2; G.rr(bx, 66, bw, 22, 11, '#1d2b4f', '#fff', 2); c.save(); c.beginPath(); c.rect(bx, 66, bw * clamp(p, 0, 1), 22); c.clip(); G.rr(bx, 66, bw, 22, 11, '#BA0C2F'); c.restore(); G.rr(bx, 66, bw, 22, 11, null, '#fff', 2);
        G.small('BUCKEYES PUSH  >>>', W / 2, 78, 13);
        if(rest > 0 && !done) G.text('GET SET...', W / 2, H * .3, 30, '#fff');
      }
    };
  }});

// ---------- 12. Snow Game: sliding controls, slow down for the ice. ----------
G.reg({name:'Snow Game', loser:'w-mascot-cry', winText:'SNOW PROBLEM!',
  how:'It is a blizzard! The field is slippery, so Gideon cannot stop quickly. Run for 100 yards before the clock runs out, but be going SLOW when you cross the shiny blue ice or you will slip.',
  ctl:{t:'Hold to run. Let go to slide. Hold the BRAKE corner to slow down faster.', k:'Hold <kbd>&rarr;</kbd> or <kbd>Space</kbd> to run, <kbd>&larr;</kbd> to brake.', p:'Hold <kbd>A</kbd> or stick right to run, <kbd>B</kbd> or stick left to brake.'},
  make:function(){
    var W = G.W, H = G.H, gy = H - 40, px = Math.min(130, W * .28), LEN = 11000, SAFE = 215, d = 0, v = 0, time = 75, hold = false, brake = false, ice = [], fall = 0, done = false, flakes = [], x = 900;
    while(x < LEN - 500){ var l = rnd(170, 250); ice.push({x:x, l:l}); x += l + rnd(520, 820); }
    for(var i = 0; i < (G.RM ? 0 : 50); i++) flakes.push({x:Math.random(), y:Math.random(), s:rnd(.2, .6), r:rnd(1.5, 3.5)});
    return {
      dbg:function(){ var nx = 1e9; ice.forEach(function(p){ if(!p.used && p.x + p.l > d) nx = Math.min(nx, p.x - d); }); return {v:v, d:d, ice:nx, time:time, fall:fall}; },
      hud:function(){ return Math.max(0, Math.round((LEN - d) / 110)) + ' yds   ' + Math.max(0, Math.ceil(time)) + ' s'; },
      down:function(px_, py_){ if(px_ < 130 && py_ > H - 270 && py_ < H - 180) brake = true; else hold = true; }, up:function(){ hold = false; brake = false; },
      update:function(dt){
        if(done) return; time -= dt; if(time <= 0){ G.retry('Out of time! Line up again!'); done = true; return; }
        if(fall > 0){ fall -= dt; v = 0; return; }
        var on = null; ice.forEach(function(p){ if(d > p.x && d < p.x + p.l) on = p; });
        var go = hold || G.held.a || G.ax > .3, br = brake || G.held.b || G.ax < -.3;
        if(br) v -= (on ? 90 : 340) * dt; else if(go) v += (on ? 120 : 250) * dt; else v -= (on ? 35 : 115) * dt;
        v = clamp(v, 0, 400); d += v * dt;
        if(on && v > SAFE && !on.used){ on.used = true; fall = 1.3; G.sfx('hit'); G.shake(8); G.toast('WHOA! Slow down on the ice!', '#9be7ff', 1.1); }
        if(on && !on.used && d > on.x + on.l - 12){ on.used = true; G.sfx('good'); }
        if(d >= LEN){ done = true; G.toast('TOUCHDOWN IN THE SNOW!', '#ffd84a'); G.sfx('cheer'); setTimeout(G.win, 700); }
      },
      draw:function(c){
        G.bg('bg-snow', {scroll:d});
        if(LEN - d < W){ var ex = px + LEN - d; c.fillStyle = 'rgba(186,12,47,.8)'; c.fillRect(ex, gy - 60, W, 200); G.text('END ZONE', ex + 110, gy - 24, 26, '#fff'); }
        ice.forEach(function(p){ var sx = p.x - d + px; if(sx > W + 300 || sx + p.l < -20) return;
          c.save(); G.rr(sx, gy - 8, p.l, 30, 15, p.used ? 'rgba(150,215,255,.45)' : 'rgba(120,205,255,.85)', '#fff', 3); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; for(var k = 20; k < p.l - 20; k += 46){ c.beginPath(); c.moveTo(sx + k, gy + 12); c.lineTo(sx + k + 18, gy - 2); c.stroke(); } c.restore();
          c.fillStyle = '#ffd84a'; c.strokeStyle = '#111'; c.lineWidth = 3; c.save(); c.translate(sx - 14, gy - 86); c.rotate(Math.PI / 4); c.fillRect(-17, -17, 34, 34); c.strokeRect(-17, -17, 34, 34); c.restore(); c.fillStyle = '#555'; c.fillRect(sx - 16, gy - 62, 4, 60); G.small('ICE', sx - 14, gy - 85, 13, '#111'); });
        G.shadow(px, gy, 30);
        if(fall > 0) G.spr('g-slide', px, gy + 6, 74, {rot:G.RM ? 0 : (1.3 - fall) * 5});
        else if(v < 15) G.spr('g-side', px, gy + 2, 122); else G.spr('g-run-' + (Math.floor(d / 34) % 4), px, gy + 2, 120);
        G.tag(px, gy + 18);
        c.fillStyle = 'rgba(255,255,255,.85)'; flakes.forEach(function(f){ var fy = ((f.y + G.t * f.s) % 1) * H, fx = (((f.x - d * .0004 * f.s - G.t * .04) % 1) + 1) % 1 * W; c.beginPath(); c.arc(fx, fy, f.r, 0, 7); c.fill(); });
        var bw = Math.min(W - 40, 300), bx = (W - bw) / 2; G.rr(bx, 66, bw, 22, 11, 'rgba(10,12,14,.78)', '#fff', 2); c.fillStyle = v > SAFE ? '#e3123c' : '#35a853'; c.save(); c.beginPath(); c.rect(bx, 66, bw * v / 400, 22); c.clip(); G.rr(bx + 2, 68, bw - 4, 18, 9, c.fillStyle); c.restore();
        c.fillStyle = '#9be7ff'; c.fillRect(bx + bw * SAFE / 400 - 2, 62, 4, 30); G.small(v > SAFE ? 'TOO FAST FOR ICE' : 'safe for ice', bx + bw / 2, 78, 13);
        if(G.dev === 'touch' || G.dev === 'mouse'){ c.globalAlpha = .6; G.rr(8, H - 250, 100, 46, 12, '#16181b', '#fff', 2); c.globalAlpha = 1; G.small('BRAKE', 58, H - 226, 16); }
      }
    };
  }});

// ---------- 13. Two-Minute Drill: read the defense, pick the play. ----------
G.reg({name:'Two-Minute Drill', loser:'w-coach', winText:'TOUCHDOWN WITH NO TIME LEFT!',
  how:'Two minutes on the clock and 90 yards to go. Coach tells you what the Wolverine defense is doing. Pick the play that beats it, then SNAP the ball: stop the marker in the green for extra yards. Call it right again and again and march down the field before time runs out.',
  ctl:{t:'Read what Coach says, then tap the play that beats it.', k:'<kbd>&uarr;</kbd> <kbd>&darr;</kbd> pick a play (or keys <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>), <kbd>Space</kbd> runs it.', p:'Stick or d-pad picks a play, <kbd>A</kbd> runs it.'},
  make:function(){
    var W = G.W, H = G.H, land = W > H, READS = [{say:'They are ALL rushing at you!', look:'blitz', right:0}, {say:'Their defenders are WAY back deep!', look:'deep', right:1}, {say:'They are all bunched in the MIDDLE!', look:'middle', right:2}, {say:'Nobody is guarding DEEP!', look:'up', right:3},
      {say:'One SIDE of the field is wide open!', look:'side', right:4}, {say:'They keep JUMPING around before the snap!', look:'jumpy', right:5}];
    var PLAYS = [{n:'QUICK PASS', s:'gets rid of it before a rush'}, {n:'RUN UP THE MIDDLE', s:'when they back way off'}, {n:'SWEEP OUTSIDE', s:'goes around a crowd in the middle'}, {n:'DEEP BOMB', s:'when nobody is guarding deep'},
      {n:'PASS TO THE SIDELINE', s:'when one side is left open'}, {n:'HARD COUNT', s:'tricks jumpy defenders into a penalty'}];
    var yard = 10, clock = 120, read, opts, sel = 0, st = 'pick', rt = 0, res = null, lastLook = '', cards = [], done = false, from = 10, m = 0, md = 1, snapT = 0;
    function deal(){ do{ read = G.pick(READS); } while(read.look === lastLook); lastLook = read.look; var o = [0, 1, 2, 3, 4, 5].filter(function(i){ return i !== read.right; }); o.sort(function(){ return Math.random() - .5; }); o.length = 2; o.push(read.right); o.sort(function(){ return Math.random() - .5; }); opts = o; sel = 0; st = 'pick'; }
    function choose(i){ if(st !== 'pick' || done) return; sel = i; var ok = opts[i] === read.right, g = ok ? (read.right === 5 ? 5 : Math.round(read.right === 3 ? rnd(8, 11) : rnd(4, 6))) : Math.round(rnd(0, 2)); from = yard; res = {ok:ok, g:Math.min(g, 100 - yard), flag:ok && read.right === 5}; clock -= ok ? 1 : 5; G.sfx(ok ? 'good' : 'bad');
      if(ok && !res.flag){ st = 'snap'; m = 0; md = 1; snapT = 0; } else { st = 'run'; rt = 0; } }
    // after the right call: snap the ball. Stopping the marker in the green is a perfect snap, worth 2 more yards; any snap still runs the play
    function snap(){ if(st !== 'snap') return; if(Math.abs(m - .5) < .17){ res.bonus = 2; res.g = Math.min(res.g + 2, 100 - from); G.sfx('good'); } st = 'run'; rt = 0; G.sfx('throw'); }
    deal();
    var D = {};
    return {
      dbg:function(){ return {st:st, right:opts.indexOf(read.right), sel:sel, yard:yard, cards:cards, m:m}; },
      hint:function(){ return st === 'snap' ? G.say({t:'SNAP IT! Tap when the marker is in the green', k:'SNAP IT! Space when the marker is in the green', p:'SNAP IT! A when the marker is in the green'}) : null; },
      hud:function(){ var s = Math.max(0, Math.ceil(clock)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) + '   ' + Math.max(0, 100 - Math.round(yard)) + ' yds to go'; },
      tap:function(x, y){ if(st === 'snap'){ snap(); return; } cards.forEach(function(r, i){ if(x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) choose(i); }); },
      key:function(c){ var i = ['Digit1', 'Digit2', 'Digit3'].indexOf(c); if(i >= 0){ choose(i); return true; } return false; },
      press:function(b){ if(b === 'up' || b === 'left') sel = (sel + 2) % 3; else if(b === 'down' || b === 'right') sel = (sel + 1) % 3; else if(b === 'a'){ if(st === 'snap') snap(); else choose(sel); } },
      update:function(dt){
        if(done) return;
        if(st === 'pick'){ clock -= dt * .6; }
        else if(st === 'snap'){ snapT += dt; m += md * dt * 1.25; if(m >= 1){ m = 1; md = -1; } else if(m <= 0){ m = 0; md = 1; } if(snapT > 4) snap(); }
        else { rt += dt; yard = from + res.g * clamp(rt / .8, 0, 1); if(rt > 1.5){ yard = from + res.g; if(yard >= 100){ done = true; G.toast('TOUCHDOWN!', '#ffd84a'); G.sfx('cheer'); setTimeout(G.win, 700); return; } deal(); } }
        if(clock <= 0 && !done){ done = true; G.retry('Out of time! Run the drill again!'); }
      },
      draw:function(c){
        c.fillStyle = '#20262b'; c.fillRect(0, 0, W, H);
        // drive bar
        var bw = W - 24, bx = 12, by = 64; G.rr(bx, by, bw, 26, 6, '#2f8a2c', '#fff', 2); c.fillStyle = '#BA0C2F'; c.fillRect(bx + bw * .92, by + 2, bw * .08 - 2, 22); c.fillStyle = 'rgba(255,255,255,.6)'; for(var i = 1; i < 10; i++) c.fillRect(bx + bw * .92 * i / 10, by + 2, 2, 22);
        G.spr('i-ball', bx + bw * .92 * clamp(yard, 0, 100) / 100, by + 13, 20, {mid:true}); G.small('TD', bx + bw * .96, by + 13, 12);
        // left / top: coach, speech and the whiteboard
        var ax = 8, ay = 98, aw = land ? W * .5 - 12 : W - 16, ah = land ? H - 106 : H * .5 - 98;
        var ch = Math.min(96, ah * .34); G.spr('b-coach', ax + ch * .5, ay + ch, ch);
        var sx = ax + ch + 6, sw = aw - ch - 8; G.rr(sx, ay, sw, ch - 6, 12, '#fff', '#111', 3); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(sx + 2, ay + ch * .5); c.lineTo(sx - 12, ay + ch * .62); c.lineTo(sx + 2, ay + ch * .7); c.fill();
        c.save(); c.font = 'bold ' + Math.min(19, sw / 11) + 'px "Trebuchet MS",system-ui,sans-serif'; c.fillStyle = '#16181b'; c.textAlign = 'center'; c.textBaseline = 'middle';
        var words = (st === 'pick' ? read.say : st === 'snap' ? 'Good call! Now snap it!' : res.flag ? 'They jumped! Penalty: ' + res.g + ' free yards!' : res.ok ? (res.bonus ? 'Perfect snap! ' : 'YES! ') + res.g + ' yards!' : 'Stuffed. Only ' + res.g + '. Listen to what I see!').split(' '), lines = [''], mw = sw - 16; words.forEach(function(w){ var t = lines[lines.length - 1] + (lines[lines.length - 1] ? ' ' : '') + w; if(c.measureText(t).width > mw && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = t; });
        lines.forEach(function(l, i){ c.fillText(l, sx + sw / 2, ay + (ch - 6) / 2 + (i - (lines.length - 1) / 2) * 21); }); c.restore();
        var wy = ay + ch + 4, wh = ah - ch - 6; G.rr(ax, wy, aw, wh, 10, '#f4f6f7', '#8d979d', 5);
        var mx = ax + aw / 2, ly = wy + wh * .72; c.strokeStyle = '#9aa3a8'; c.lineWidth = 2; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(ax + 12, ly - 14); c.lineTo(ax + aw - 12, ly - 14); c.stroke(); c.setLineDash([]);
        function O(x, y){ c.strokeStyle = '#BA0C2F'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 8, 0, 7); c.stroke(); }
        function X(x, y, arrow){ c.strokeStyle = '#1d2b4f'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 7, y - 7); c.lineTo(x + 7, y + 7); c.moveTo(x + 7, y - 7); c.lineTo(x - 7, y + 7); c.stroke(); if(arrow){ c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 9); c.lineTo(lerp(x, mx, .5), y + 26); c.stroke(); } }
        var u = Math.min(aw / 9, 34); for(i = -2; i <= 2; i++) O(mx + i * u, ly); O(mx, ly + 24);
        var deepY = wy + 22, lineY = ly - 30, k = read.look;
        if(k === 'blitz') for(i = -3; i <= 3; i++) X(mx + i * u * .9, lineY - (Math.abs(i) % 2) * 12, true);
        else if(k === 'deep'){ for(i = -1; i <= 1; i++) X(mx + i * u, lineY); for(i = 0; i < 4; i++) X(mx + (i - 1.5) * u * 1.7, deepY); }
        else if(k === 'middle'){ for(i = 0; i < 7; i++) X(mx + ((i % 3) - 1) * u * .55 + (i > 5 ? u * .3 : 0), lineY - Math.floor(i / 3) * 20); }
        else if(k === 'side'){ for(i = 0; i < 7; i++) X(mx - u * (.2 + (i % 4) * .85), lineY - Math.floor(i / 4) * 20); var sx0 = mx + u * 1.3, sw0 = ax + aw - 14 - sx0; c.strokeStyle = '#35a853'; c.lineWidth = 3; c.setLineDash([7, 6]); c.strokeRect(sx0, wy + 10, sw0, Math.max(18, ly - 20 - (wy + 10))); c.setLineDash([]); G.small('wide open', sx0 + sw0 / 2, wy + 24, 13, '#1e7a36'); }
        else if(k === 'jumpy'){ for(i = -3; i <= 3; i++){ var jy = G.RM ? (Math.abs(i) % 2) * 9 : Math.max(0, Math.sin(G.t * 9 + i * 2.1)) * 12; X(mx + i * u * .95, lineY - jy); G.small('!', mx + i * u * .95 + 9, lineY - jy - 13, 13, '#e3123c'); } }
        else { for(i = -3; i <= 3; i++) X(mx + i * u * 1.15, lineY - (Math.abs(i) % 2) * 22); c.strokeStyle = '#35a853'; c.lineWidth = 3; c.setLineDash([7, 6]); c.strokeRect(ax + 20, wy + 8, aw - 40, Math.max(18, (lineY - 40) - (wy + 8))); c.setLineDash([]); G.small('wide open', mx, wy + 22, 13, '#1e7a36'); }
        G.small('X = Wolverines   O = Buckeyes', mx, wy + wh - 11, 12, '#555');
        // right / bottom: three play cards
        var cx0 = land ? W * .5 + 8 : 10, cw = land ? W * .5 - 18 : W - 20, cy0 = land ? 100 : H * .5 + 8, chh = Math.min(84, ((land ? H - 110 : H * .5 - 44) - 16) / 3); cards = [];
        opts.forEach(function(pi, i){ var r = {x:cx0, y:cy0 + i * (chh + 8), w:cw, h:chh}; cards.push(r); var chosen = st === 'run' && sel === i, good = st === 'run' && pi === read.right;
          G.rr(r.x, r.y, r.w, r.h, 12, good ? '#d9f7e0' : chosen ? '#ffd9df' : '#fff', (G.dev === 'pad' || G.dev === 'key') && sel === i && st === 'pick' ? '#ffd84a' : '#BA0C2F', (G.dev === 'pad' || G.dev === 'key') && sel === i && st === 'pick' ? 7 : 4);
          G.text(PLAYS[pi].n, r.x + 46, r.y + r.h * .36, Math.min(22, r.w / 13), '#BA0C2F', 'left', 0); G.small(PLAYS[pi].s, r.x + 46, r.y + r.h * .72, Math.min(14, r.w / 19), '#33383d', 'left');
          G.rr(r.x + 8, r.y + r.h / 2 - 15, 30, 30, 8, '#16181b'); G.small(String(i + 1), r.x + 23, r.y + r.h / 2 + 1, 17); });
        if(st === 'snap'){ var py = cy0 + chh + 8, pw = cw, phh = chh, bw2 = pw - 40, bx2 = cx0 + 20, by2 = py + phh * .56;   // the snap meter sits over the middle card
          G.rr(cx0, py, pw, phh, 12, '#16181b', '#ffd84a', 4); G.text('SNAP IT!', cx0 + pw / 2, py + phh * .26, Math.min(22, phh * .3), '#ffd84a', 'center', 0);
          G.rr(bx2, by2, bw2, phh * .3, 8, '#0c0d0f', '#fff', 2); c.fillStyle = '#35a853'; c.fillRect(bx2 + bw2 * .33, by2 + 3, bw2 * .34, phh * .3 - 6); c.fillStyle = '#ffd84a'; c.fillRect(bx2 + m * (bw2 - 8), by2 - 5, 8, phh * .3 + 10); }
      }
    };
  }});

// ---------- 14. Hail Mary: one long throw over the defenders. ----------
G.reg({name:'Hail Mary', loser:'w-fan-sad', winText:'CAUGHT IT! UNBELIEVABLE!',
  how:'Five plays left and a long way to go. Gideon heaves it down the field... where Gideon is waiting to catch it! Every throw is longer than the last, some Wolverines run back and forth, and the fifth throw is for the end zone. Hold to build power and watch the little map: let go when the gold dot is in the green zone. Keep it high over the jumping Wolverines.',
  ctl:{t:'Hold to build power, slide up or down to aim, let go to throw.', k:'<kbd>&uarr;</kbd> <kbd>&darr;</kbd> aim, hold <kbd>Space</kbd> for power, let go to throw.', p:'Stick up/down aims, hold <kbd>A</kbd> for power, let go to throw.'},
  make:function(){
    var W = G.W, H = G.H, gy = H - 40, QX = 110, GR = 800, WORLD = 1700, EZ = 1500, rn = 0, nextT = 0,
      LAST = 4,   // mv: how far a defender runs side to side
      RND = [{tx:820, defs:[{x:520, ph:0}]}, {tx:1000, defs:[{x:480, ph:0}, {x:760, ph:2}]}, {tx:1180, defs:[{x:640, ph:1, mv:90}, {x:940, ph:3}]},
        {tx:1340, defs:[{x:560, ph:0}, {x:860, ph:2, mv:110}, {x:1120, ph:4}]}, {tx:1500, defs:[{x:780, ph:0, mv:70}, {x:1070, ph:2}, {x:1290, ph:4, mv:60}]}], TX = RND[0].tx, defs = RND[0].defs, ang = .9, pw = 0, charging = false, cdir = 1, ball = null, cam = 0, intro = 2.4, res = 0, caught = false, sy0 = 0, a0 = 0, thr = 0, last = null;
    function camTo(){ return clamp(TX - W * .62, 0, WORLD - W); }
    cam = camTo();
    function vel(){ return 700 + pw * 560; }
    function landX(){ var v = vel(), vx = Math.cos(ang) * v, vy = -Math.sin(ang) * v, y0 = -95, yT = -120, disc = vy * vy - 2 * GR * (y0 - yT), t = (-vy + Math.sqrt(Math.max(0, disc))) / GR; return QX + 20 + vx * t; }
    function dx(d){ return d.x + (d.mv ? Math.sin(G.t * 1.2 + d.ph * 1.7) * d.mv : 0); }
    function reach(d){ return 150 + Math.max(0, Math.sin(G.t * 2.6 + d.ph)) * 105; }
    function start(){ if(ball || res > 0 || intro > 0 || caught) return; charging = true; pw = 0; cdir = 1; }
    function fire(){ if(!charging) return; charging = false; var v = vel(); ball = {x:QX + 20, y:gy - 95, vx:Math.cos(ang) * v, vy:-Math.sin(ang) * v, rot:0}; thr = .4; G.sfx('throw'); }
    function fail(msg){ last = ball.x; ball = null; res = 1.6; G.sfx('bad'); G.toast(msg, '#fff', 1.4); }
    return {
      dbg:function(){ return {land:landX(), TX:TX, rn:rn, charging:charging, ball:!!ball, res:res, intro:intro, ang:ang, pw:pw, caught:caught, reach:defs.map(reach)}; },
      hud:function(){ return caught ? 'CAUGHT!' : ['Five plays left!', 'Four plays left!', 'Three plays left!', 'Two plays left!', 'One play left!'][rn]; },
      hint:function(){ return intro > 0 ? 'That is a long way...' : null; },
      down:function(x, y){ sy0 = y; a0 = ang; start(); }, move:function(x, y){ if(charging) ang = clamp(a0 + (sy0 - y) * .005, .5, 1.25); }, up:function(){ fire(); },
      press:function(b){ if(b === 'a') start(); }, release:function(b){ if(b === 'a') fire(); },
      update:function(dt){
        thr -= dt; if(intro > 0){ intro -= dt; cam = lerp(0, camTo(), clamp((intro - .4) / 1.6, 0, 1)); return; }
        if(caught){ if(rn < LAST){ nextT -= dt; if(nextT <= 0){ rn++; TX = RND[rn].tx; defs = RND[rn].defs; caught = false; intro = 2.2; pw = 0; last = null; } } return; }
        if(res > 0){ res -= dt; if(res <= 0){ cam = 0; pw = 0; } return; }
        if(!ball){ ang = clamp(ang - G.ay * dt * .7, .5, 1.25); cam = lerp(cam, 0, Math.min(1, dt * 6));
          if(charging){ pw += cdir * dt * .62; if(pw >= 1){ pw = 1; cdir = -1; } else if(pw <= 0){ pw = 0; cdir = 1; } } return; }
        for(var i = 0; i < 2 && ball; i++){ var h = dt / 2; ball.vy += GR * h; ball.x += ball.vx * h; ball.y += ball.vy * h; ball.rot += h * 10;
          for(var j = 0; j < defs.length && ball; j++){ var d = defs[j]; if(Math.abs(ball.x - dx(d)) < 28 && ball.y > gy - reach(d) && ball.y < gy - 30){ G.shake(6); G.sfx('hit'); fail('Batted down! Flag on the Wolverines: one more play. Throw it higher!'); } }
          if(ball && ball.vy > 0 && ball.y >= gy - 120){ if(Math.abs(ball.x - TX) < 62){ caught = true; ball = null; G.sfx('good'); G.sfx('cheer'); if(rn < LAST){ nextT = 1.6; G.toast(rn < LAST - 1 ? 'CAUGHT! Now throw it farther!' : 'CAUGHT! One more: the end zone!', '#ffd84a', 1.4); } else { G.toast('HE THREW IT TO HIMSELF!', '#ffd84a', 1.2); setTimeout(G.win, 1100); } } else if(ball.y >= gy - 10 || Math.abs(ball.x - TX) > 62){ if(ball.y >= gy - 10) fail(ball.x < TX ? 'Too short! Flag on the Wolverines: one more play.' : 'Too far! Flag on the Wolverines: one more play.'); } } }
        if(ball) cam = clamp(ball.x - W * .45, 0, WORLD - W);
      },
      draw:function(c){
        G.bg('bg-field-side', {scroll:cam});
        var ez = EZ - 110 - cam; c.fillStyle = 'rgba(186,12,47,.8)'; c.fillRect(ez, gy - 62, WORLD, 200); c.fillStyle = '#fff'; c.fillRect(ez - 3, gy - 62, 6, 200); if(ez < W) G.text('END ZONE', ez + 120, gy - 28, 24, '#fff');
        defs.forEach(function(d){ var sx = dx(d) - cam, j = reach(d) - 150; G.shadow(sx, gy, 30 - j * .08); G.spr('w-top', sx, gy - j - 60, 118, {mid:true, rot:0}); });
        var tx = TX - cam; G.shadow(tx, gy, 30); G.spr(caught ? 'g-jump' : 'g-catch', tx, gy + 2 - (caught ? 20 : 0), caught ? 150 : 124); G.ring(tx, gy - 118, 28 + Math.sin(G.t * 6) * 3, 'rgba(53,224,106,.9)', 4);
        var qx = QX - cam; G.shadow(qx, gy, 30); G.spr('g-throw-' + (thr > .2 ? 2 : thr > 0 ? 3 : charging ? 1 : 0), qx, gy + 2, 124); G.tag(qx, gy + 18);
        if(!ball && res <= 0 && intro <= 0 && !caught){ var v = vel(); c.fillStyle = '#fff'; for(var i = 1; i <= 9; i++){ var t = i * .07, x = QX + 20 + Math.cos(ang) * v * t - cam, y = gy - 95 - Math.sin(ang) * v * t + GR / 2 * t * t; c.globalAlpha = 1 - i * .09; c.beginPath(); c.arc(x, y, 4.5, 0, 7); c.fill(); } c.globalAlpha = 1; }
        if(ball) G.spr('i-ball', ball.x - cam, ball.y, 30, {mid:true, rot:ball.rot});
        // the little map
        var mw = Math.min(W - 24, 420), mx = (W - mw) / 2, my = 66, sc = mw / WORLD; G.rr(mx, my, mw, 24, 8, '#2f8a2c', '#fff', 2); c.fillStyle = '#35e06a'; c.fillRect(mx + (TX - 62) * sc, my + 2, 124 * sc, 20);
        defs.forEach(function(d){ c.fillStyle = '#1d2b4f'; c.fillRect(mx + dx(d) * sc - 3, my + 4, 6, 16); }); c.fillStyle = '#BA0C2F'; c.beginPath(); c.arc(mx + QX * sc, my + 12, 6, 0, 7); c.fill();
        if(last != null){ c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(mx + clamp(last, 0, WORLD) * sc, my + 12, 4, 0, 7); c.fill(); }
        var px = ball ? ball.x : landX(); if(!caught && intro <= 0){ c.fillStyle = '#ffd84a'; c.strokeStyle = '#111'; c.lineWidth = 2; c.beginPath(); c.arc(mx + clamp(px, 0, WORLD) * sc, my + 12, 7, 0, 7); c.fill(); c.stroke(); }
        if(!ball && intro <= 0 && !caught) G.bar(W / 2 - 65, 96, 130, 18, pw, pw > .05 ? '#BA0C2F' : '#555', 'POWER');
      }
    };
  }});

// ---------- 15. The Game: the giant Wolverine captain. Dodge, throw, kick, and the winning touchdown. ----------
G.reg({name:'The Game', loser:'c-down', winText:'BUCKEYES WIN THE GAME!',
  how:'The final showdown under the lights against the giant Wolverine captain. Four rounds: DODGE his throws, THROW at him while he runs around, KICK it right at him, then push past him for the winning TOUCHDOWN!',
  ctl:{t:'Each round tells you what to do: slide to dodge, tap to throw, tap to kick, tap fast to score.', k:'Arrows move and aim, <kbd>Space</kbd> throws, kicks and pushes.', p:'Stick moves and aims, <kbd>A</kbd> throws, kicks and pushes.'},
  make:function(){
    var W = G.W, H = G.H, land = W > H, cy = land ? H * .66 : H * .58, chh = Math.min(230, H * .44), gy = H - 34, ph = 0, t = 0, gx = W / 2, tx = null, cx = W / 2, shots = [], count = 0, nextT = 1.4, dizzy = 0, aimX = W / 2, balls = [], thr = 0, meter = 0, mdir = 1, kickT = -1, prog = 0, done = false, intro = 1.6, hp = 4, self;
    var NAMES = ['ROUND 1: DODGE!', 'ROUND 2: THROW!', 'ROUND 3: KICK!', 'ROUND 4: TOUCHDOWN!'];
    G.toast(NAMES[0], '#ffd84a', 1.4);
    function nextPhase(){ ph++; hp--; count = 0; t = 0; intro = 1.6; shots = []; balls = []; dizzy = 1.2; kickT = -1; G.sfx('good'); G.sfx('cheer'); G.shake(8); if(ph < 4) G.toast(NAMES[ph], '#ffd84a', 1.4); }
    function act(x){
      if(done || intro > 0) return;
      if(ph === 1){ if(balls.length < 2){ var ax = x != null ? x : aimX; balls.push({t:0, x0:gx + 16, tx:ax}); thr = .35; G.sfx('throw'); } }
      else if(ph === 2){ if(kickT < 0){ kickT = 0; var ok = Math.abs(meter - .5) < (count === 0 ? .17 : .12); self.kickOk = ok; G.sfx('kick'); } }
      else if(ph === 3){ prog += .05; if(Math.random() < .5) G.tone(200 + prog * 300, .05, 'square', .1); }
    }
    return self = {
      hearts:3, dbg:function(){ return {ph:ph, count:count, gx:gx, cx:cx, aimX:aimX, meter:meter, kickT:kickT, prog:prog, intro:intro, dizzy:dizzy, shots:shots.map(function(s){ return [s.tx, s.t]; }), t:t}; },
      hud:function(){ return ['Dodge ' + count + ' of 10', 'Hits ' + count + ' of 4', 'Kicks ' + count + ' of 3', 'Push to the end zone!'][Math.min(3, ph)]; },
      hint:function(){ if(intro > 0 || done) return null; return [G.say({t:'Slide left and right to dodge his throws', k:'Arrows: dodge his throws', p:'Stick: dodge his throws'}), G.say({t:'Tap where he is GOING to be', k:'Arrows aim the gold mark, Space throws', p:'Stick aims the gold mark, A throws'}), G.say({t:'Tap when the marker is in the green', k:'Space when the marker is in the green', p:'A when the marker is in the green'}), G.say({t:'TAP TAP TAP!', k:'Hammer SPACE!', p:'Hammer A!'})][Math.min(3, ph)]; },
      down:function(x){ if(ph === 0) tx = x; else if(ph === 3) act(); }, move:function(x){ if(ph === 0) tx = x; }, up:function(){ tx = null; },
      tap:function(x){ if(ph === 1 || ph === 2) act(x); },
      press:function(b){ if(b === 'a' || (ph === 3 && (b === 'b' || b === 'x' || b === 'y'))) act(); },
      update:function(dt){
        t += dt; thr -= dt; dizzy -= dt; if(done) return; if(intro > 0){ intro -= dt; return; }
        if(ph === 0){
          if(tx != null) gx += clamp(tx - gx, -560 * dt, 560 * dt); gx += G.ax * 420 * dt; gx = clamp(gx, 40, W - 40); cx = lerp(cx, W / 2 + Math.sin(t * .9) * W * .2, dt * 3);
          nextT -= dt; if(nextT <= 0 && count + shots.length < 10){ shots.push({t:0, x0:cx - 40, tx:clamp(gx + rnd(-20, 20), 30, W - 30)}); nextT = Math.max(.8, 1.3 - count * .05); G.sfx('throw'); }
          shots.forEach(function(s){ s.t += dt / .95; if(s.t >= 1 && !s.end){ s.end = true; if(Math.abs(s.tx - gx) < 44){ self.hearts--; G.sfx('hit'); G.shake(9); G.toast('Ouch! Keep moving!', '#ffd84a', .7); if(self.hearts <= 0){ self.hearts = 3; count = 0; shots = []; nextT = 1.6; G.toast('Shake it off! Round 1 again!', '#ffd84a', 1.2); } } else { count++; G.sfx('tap'); } } });
          shots = shots.filter(function(s){ return s.t < 1.25; }); if(count >= 10) nextPhase();
        } else if(ph === 1){
          gx = lerp(gx, W / 2, dt * 4); if(dizzy <= 0) cx = W / 2 + Math.sin(t * (1.3 + count * .22)) * W * .34; aimX = clamp(aimX + G.ax * 520 * dt, 30, W - 30);
          balls.forEach(function(b){ b.t += dt / .5; if(b.t >= 1 && !b.end){ b.end = true; if(Math.abs(b.tx - cx) < 74 && dizzy <= 0){ count++; dizzy = .7; G.sfx('hit'); G.shake(7); G.toast('BONK!', '#ffd84a', .5); } } });
          balls = balls.filter(function(b){ return b.t < 1; }); if(count >= 4) nextPhase();
        } else if(ph === 2){
          cx = lerp(cx, W / 2, dt * 4); gx = lerp(gx, W / 2, dt * 4);
          if(kickT < 0){ meter += mdir * dt * (1.15 + count * .25); if(meter >= 1){ meter = 1; mdir = -1; } else if(meter <= 0){ meter = 0; mdir = 1; } }
          else { kickT += dt; if(kickT > .95){ if(self.kickOk){ count++; dizzy = .8; G.sfx('hit'); G.shake(9); G.toast('RIGHT IN THE HELMET!', '#ffd84a', .7); } else { G.sfx('bad'); G.toast('He swatted it! Wait for the green.', '#fff', .9); } kickT = -1; if(count >= 3) nextPhase(); } }
        } else if(ph === 3){
          gx = lerp(gx, W / 2, dt * 4); prog = Math.max(0, prog - dt * .13);
          if(prog >= 1){ done = true; hp = 0; G.toast('TOUCHDOWN!!!', '#ffd84a', 1.3); G.sfx('cheer'); G.shake(10); setTimeout(G.win, 1200); }
        }
      },
      draw:function(c){
        var m = G.bg('bg-night'), s = G.score(), bx0 = m.x(.365), bx1 = m.x(.645), by0 = m.y(.2), by1 = m.y(.335), fs = Math.max(9, (by1 - by0) * .26);
        if(by0 > 36){ G.text('BUCKEYES ' + (s[0] + (done ? 7 : 0)), (bx0 + bx1) / 2, lerp(by0, by1, .3), fs, '#ffd84a', 'center', 0); var rw = G.rival((bx0 + bx1) / 2 - fs * .5, lerp(by0, by1, .72), fs, 'center', '#cfd6da'); G.text(String(s[1]), (bx0 + bx1) / 2 + rw / 2 + fs * .2, lerp(by0, by1, .72), fs, '#cfd6da', 'left', 0); }
        var pose = done ? 'c-down' : ph >= 3 || dizzy > 0 ? 'c-dizzy' : ph === 0 ? (nextT < .35 ? 'c-throw' : 'c-stand') : ph === 1 ? 'c-charge' : 'c-stomp', wob = (pose === 'c-dizzy' && !G.RM) ? Math.sin(t * 9) * .08 : 0;
        if(ph === 3 && !done){ // the push: Gideon runs up the field into him
          var gyy = lerp(gy, cy - 10, prog), sc = lerp(1, .72, prog);
          G.shadow(cx, cy, chh * .3); G.spr(pose, cx + prog * 40, cy + 4, chh, {rot:wob + prog * .25});
          G.shadow(gx, gyy, 30 * sc); G.spr('g-up-' + (Math.floor(t * 10) % 4), gx, gyy + 4, 128 * sc); G.tag(gx, gyy + 18);
          var bw = Math.min(W - 40, 340); G.bar((W - bw) / 2, H * .3, bw, 24, prog, '#BA0C2F', 'PUSH!');
        } else {
          G.shadow(cx, cy, chh * .3); G.spr(pose, cx, cy + 4, done ? chh * .55 : chh, {rot:wob, flip:ph === 1 && Math.cos(t * (1.3 + count * .22)) > 0});
          shots.forEach(function(q){ var k = Math.min(1, q.t); c.strokeStyle = 'rgba(227,18,60,' + (.4 + k * .6) + ')'; c.lineWidth = 5; c.beginPath(); c.ellipse(q.tx, gy - 4, 40 * (1.4 - k * .4), 13, 0, 0, 7); c.stroke(); if(q.t < 1) G.spr('i-ball-blue', lerp(q.x0, q.tx, k), lerp(cy - chh * .8, gy - 50, k) - Math.sin(k * Math.PI) * 70, lerp(18, 42, k), {mid:true, rot:k * 12}); });
          if(ph === 1 && (G.dev === 'pad' || G.dev === 'key')){ c.strokeStyle = '#ffd84a'; c.lineWidth = 5; c.beginPath(); c.arc(aimX, cy - chh * .5, 22, 0, 7); c.moveTo(aimX - 32, cy - chh * .5); c.lineTo(aimX + 32, cy - chh * .5); c.moveTo(aimX, cy - chh * .5 - 32); c.lineTo(aimX, cy - chh * .5 + 32); c.stroke(); }
          balls.forEach(function(b){ var k = Math.min(1, b.t); G.spr('i-ball', lerp(b.x0, b.tx, k), lerp(gy - 90, cy - chh * .5, k) - Math.sin(k * Math.PI) * 50, lerp(34, 18, k), {mid:true, rot:k * 14}); });
          G.shadow(gx, gy, 30);
          if(ph === 0) G.spr(Math.abs(G.ax) > .2 || tx != null ? 'g-up-' + (Math.floor(t * 10) % 4) : 'g-back', gx, gy + 4, 128);
          else if(ph === 1) G.spr('g-throw-' + (thr > .2 ? 2 : thr > 0 ? 3 : 0), gx, gy + 4, 128);
          else if(ph === 2){ var f = kickT < 0 ? 0 : kickT < .12 ? 1 : kickT < .25 ? 2 : 3; G.spr('g-kick-' + f, gx - 30, gy + 4, 140); if(kickT < .2) G.spr('i-ball', gx + 22, gy - 14, 28, {mid:true, rot:-1.1}); else { var kk = clamp((kickT - .2) / .7, 0, 1), ok = self.kickOk; G.spr('i-ball', lerp(gx + 22, ok ? cx : cx + 150, kk), lerp(gy - 14, cy - chh * (ok ? .75 : 1.2), kk) - Math.sin(kk * Math.PI) * 60, lerp(30, 14, kk), {mid:true, rot:kk * 20}); }
            var bw2 = Math.min(W - 40, 320), bx = (W - bw2) / 2, byy = H * .3, zw = (count === 0 ? .34 : .24) * bw2; G.rr(bx, byy, bw2, 26, 8, 'rgba(10,12,14,.8)', '#fff', 2); c.fillStyle = '#35a853'; c.fillRect(bx + bw2 / 2 - zw / 2, byy + 3, zw, 20); c.fillStyle = '#ffd84a'; c.fillRect(bx + meter * (bw2 - 8), byy - 5, 8, 36); }
          G.tag(gx, gy + 18);
        }
        // the captain's energy
        var w = Math.min(220, W * .5), x = (W - w) / 2; G.small('CAPTAIN', x - 6, 78, 13, '#fff', 'right'); for(var i = 0; i < 4; i++) G.rr(x + i * (w / 4) + 2, 68, w / 4 - 4, 18, 6, i < hp ? '#f4c430' : 'rgba(10,12,14,.7)', '#fff', 2);
      }
    };
  }});
})();
