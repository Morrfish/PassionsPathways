// Gideon: The Game - levels 1 to 5. Every level is its own small game with its own controls.
(function(){
'use strict';
var G = window.G, clamp = G.clamp, lerp = G.lerp, rnd = G.rnd;

// ---------- 1. Tailgate Toss: cornhole. Drag back and let go. ----------
G.reg({name:'Tailgate Toss', loser:'w-fan-sad', winText:'GIDEON WINS THE TOSS!',
  how:'Cornhole in the parking lot against a Wolverine fan. Uncle Courtnee, Gideon\'s tailgate buddy, is right there beside him, flipping burgers and cheering every bag. Land a bag on the board for 1 point, or drop it in the hole for 3. First to 21 wins!',
  ctl:{t:'Drag back anywhere and let go to throw.', k:'<kbd>&uarr;</kbd><kbd>&darr;</kbd> aim, <kbd>&larr;</kbd><kbd>&rarr;</kbd> power, <kbd>Space</kbd> throws.', p:'Stick up/down aims, left/right sets power, <kbd>A</kbd> throws.'},
  make:function(){
    var W = G.W, H = G.H, gy = H - 60, gx = 74, bx = Math.min(W - 95, gx + 430), hx = bx - 23, hy = gy - 80, ox = gx + 46, oy = gy - 78;
    var ang = .95, pow = 360, bag = null, fan = null, me = 0, them = 0, drag = null, wait = 0, pose = 0, lay = [], fanPose = 0, unc = 0, uncPose = 'cheer', WIN = 21;
    // whose turn: turn slides 0 -> 1 as the rival fan walks up to the front to throw and Gideon steps back, then 1 -> 0 again. ft: 0 Gideon's turn, 1 fan walking in, 2 fan's bag in the air, 3 fan about to step back
    var turn = 0, tt = 0, ft = 0, hold = 0, myT = 0;
    function ready(){ return !bag && !fan && wait <= 0 && ft === 0 && turn < .05; }
    function fanAt(){ return {x:lerp(gx - 40, gx + 16, turn), y:lerp(gy + 2, gy + 32, turn), h:lerp(118, 172, turn)}; }
    function path(t){ return {x:ox + Math.cos(ang) * pow * t, y:oy - Math.sin(ang) * pow * t + 450 * t * t}; }
    function toss(){ if(!ready()) return; bag = {x:ox, y:oy, vx:Math.cos(ang) * pow, vy:-Math.sin(ang) * pow, rot:0}; pose = .35; G.sfx('throw'); }
    function landed(pts, b){
      me += pts; lay.push({x:b.x, y:b.y, blue:false, in:pts === 3}); if(lay.length > 7) lay.shift();
      if(pts === 3){ G.toast('IN THE HOLE! +3', '#ffd84a'); G.sfx('good'); G.sfx('cheer'); unc = 1.5; uncPose = 'jump'; } else if(pts === 1){ G.toast('On the board! +1'); G.sfx('good'); unc = 1.1; uncPose = 'cheer'; } else { G.toast(b.x < hx ? 'Short!' : 'Long!', '#cfd6da', .8); G.sfx('tap'); }
      bag = null; if(me >= WIN){ wait = 9; unc = 9; uncPose = 'jump'; setTimeout(G.win, 700); return; }
      wait = .45; ft = 1; tt = 1;
    }
    function fanToss(){
      var hit = them < 4 && Math.random() < .3, tx = hit ? bx + rnd(-30, 40) : (Math.random() < .5 ? bx - rnd(110, 190) : bx + rnd(90, 150));
      var fa = fanAt(); fan = {t:0, x0:fa.x + fa.h * .3, y0:fa.y - fa.h * .55, tx:Math.min(W + 30, tx), ty:hit ? gy - 50 : gy - 6, hit:hit}; fanPose = .4; G.sfx('throw');
    }
    return {
      dbg:function(){ return {me:me, them:them, busy:!ready(), turn:turn, ft:ft, ang:ang, pow:pow, ox:ox, oy:oy, hx:hx, hy:hy}; },
      hud:function(){ return 'Gideon ' + me + '  -  Wolverine fan ' + them + '  (first to ' + WIN + ')'; },
      down:function(x, y){ if(ready()) drag = {x:x, y:y, ok:false}; },
      move:function(x, y){ if(!drag) return; var dx = x - drag.x, dy = y - drag.y, l = Math.sqrt(dx * dx + dy * dy); if(l > 14){ drag.ok = true; pow = clamp(l * 4.4, 250, 820); ang = clamp(Math.atan2(dy, -dx), .3, 1.35); } drag.cx = x; drag.cy = y; },
      up:function(){ if(drag && drag.ok) toss(); drag = null; },
      press:function(b){ if(b === 'a') toss(); },
      update:function(dt){
        wait -= dt; pose -= dt; fanPose -= dt; unc -= dt;
        if(wait <= 0 || ft !== 1) turn += clamp(tt - turn, -dt / .55, dt / .55);
        if(ft === 1 && turn >= 1){ ft = 2; fanToss(); } else if(ft === 3){ hold -= dt; if(hold <= 0){ ft = 0; tt = 0; myT = 1.5; } }
        myT -= dt;
        if(!bag && !fan){ ang = clamp(ang - G.ay * dt * .9, .3, 1.35); pow = clamp(pow + G.ax * dt * 260, 250, 820); }
        if(bag){ for(var i = 0; i < 3 && bag; i++){ var h = dt / 3; bag.vy += 900 * h; bag.x += bag.vx * h; bag.y += bag.vy * h; bag.rot += h * 6;
          if(bag.vy > 0){ var dx = bag.x - hx, dy = bag.y - hy; if(dx * dx + dy * dy < 19 * 19) landed(3, {x:hx, y:hy}); else if(bag.x > bx - 62 && bag.x < bx + 58 && bag.y >= gy - 52 - (bag.x - bx) * .25) landed(1, bag); else if(bag.y >= gy - 4 || bag.x > W + 40) landed(0, bag); } } }
        if(fan){ fan.t += dt / .9; if(fan.t >= 1){ if(fan.hit){ them++; G.toast('The fan sneaks one on. +1', '#9db4ff', .9); } lay.push({x:fan.tx, y:fan.ty, blue:true}); if(lay.length > 7) lay.shift(); fan = null; wait = .25; ft = 3; hold = .45; } }
      },
      draw:function(c){
        G.bg('bg-tailgate');
        var ux = (gx + bx) / 2 + 6, uy = gy - 44, ub = unc > 0 && !G.RM ? Math.abs(Math.sin(G.t * 10)) * (uncPose === 'jump' ? 16 : 6) : 0;   // Uncle Courtnee, Gideon's tailgate buddy, a few steps back beside the lane
        G.shadow(ux, uy, 26); G.uncle(unc > 0 ? uncPose : 'grill', ux, uy + 2 - ub, 108); G.nameTag('Uncle Courtnee', ux, uy + 14);
        G.shadow(bx, gy + 8, 70); G.spr('i-board', bx, gy + 12, 112);
        G.ring(hx, hy, 15 + Math.sin(G.t * 5) * 2, 'rgba(255,216,74,.9)', 3);
        lay.forEach(function(b){ if(!b.in) G.spr(b.blue ? 'i-bag-blue' : 'i-bag', b.x, b.y + 8, 22); });
        var fa = fanAt(), mx = lerp(gx, gx - 46, turn), my = lerp(gy + 8, gy - 4, turn), mh = lerp(150, 130, turn), step = turn > .02 && turn < .98 && !G.RM ? Math.abs(Math.sin(G.t * 16)) * 4 : 0;
        function drawFan(){ G.shadow(fa.x + 6, fa.y, fa.h * .29); G.spr(fanPose > 0 || turn > .5 ? 'w-fan-toss' : (me >= 15 ? 'w-fan-sad' : 'w-fan-toss'), fa.x + (fanPose > 0 ? 6 : 0), fa.y - step, fa.h, {a:turn > .5 ? 1 : .96}); }
        function drawMe(){ G.shadow(mx, my - 2, mh * .27); G.spr('f-toss', mx + (pose > 0 ? 6 : 0), my - step, mh); if(turn < .3) G.tag(mx, gy + 26); }
        if(turn > .5){ drawMe(); drawFan(); } else { drawFan(); drawMe(); }   // whoever is throwing stands in front
        if(turn > .05 || ft){ var lw = Math.min(W - 16, 250), lx = (W - lw) / 2, lb = W > H ? 58 : 92; c.globalAlpha = clamp(turn * 3 + (ft ? .4 : 0), 0, 1); G.rr(lx, lb, lw, 30, 12, 'rgba(29,43,79,.92)', '#fff', 2); var rw = G.rival(lx + 14, lb + 16, 18, 'left'); G.text("FAN'S TURN", lx + 22 + rw, lb + 16, 18, '#ffd84a', 'left', 0); c.globalAlpha = 1; }
        else if(myT > 0){ var gw = 190; c.globalAlpha = clamp(myT * 3, 0, 1); G.rr((W - gw) / 2, W > H ? 58 : 92, gw, 30, 12, 'rgba(186,12,47,.92)', '#fff', 2); G.text("GIDEON'S TURN", W / 2, (W > H ? 58 : 92) + 16, 18, '#fff', 'center', 0); c.globalAlpha = 1; }
        if(ready()){
          c.fillStyle = '#fff'; for(var i = 1; i <= 11; i++){ var p = path(i * .075); if(p.y > gy) break; c.globalAlpha = 1 - i * .06; c.beginPath(); c.arc(p.x, p.y, 4.5, 0, 7); c.fill(); } c.globalAlpha = 1;
          G.spr('i-bag', ox, oy + 12, 24);
          G.bar(W / 2 - 70, 66, 140, 18, (pow - 250) / 570, '#BA0C2F', 'POWER');
          if(drag && drag.ok){ c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.setLineDash([8, 8]); c.beginPath(); c.moveTo(drag.x, drag.y); c.lineTo(drag.cx, drag.cy); c.stroke(); c.setLineDash([]); }
        }
        if(bag) G.spr('i-bag', bag.x, bag.y, 26, {mid:true, rot:bag.rot});
        if(fan){ var t = fan.t; G.spr('i-bag-blue', lerp(fan.x0, fan.tx, t), lerp(fan.y0, fan.ty, t) - Math.sin(t * Math.PI) * 120, 24, {mid:true, rot:t * 9}); }
      }
    };
  }});

// ---------- 2. Out of the Tunnel: runner, jump and slide. ----------
G.reg({name:'Out of the Tunnel', loser:'w-mascot-mad', winText:'HERE COME THE BUCKEYES!',
  how:'Lead the team out of the tunnel! Jump over the water coolers and cables. Slide under the TV cameras. Three trips and you line up again.',
  ctl:{t:'Tap the right side to JUMP. Tap the left side to SLIDE.', k:'<kbd>&uarr;</kbd> or <kbd>Space</kbd> jumps, <kbd>&darr;</kbd> slides.', p:'<kbd>A</kbd> jumps, <kbd>B</kbd> or d-pad down slides.'},
  make:function(){
    var W = G.W, H = G.H, gy = H - 52, px = Math.min(110, W * .22), LEN = 15000, half = 0, d = 0, v = 235, y = 0, vy = 0, slide = 0, inv = 0, obs = [], next = 700, done = 0, self;
    function jump(){ if(y === 0 && slide <= 0 && !done){ vy = -590; y = -1; G.sfx('jump'); } }
    function sl(){ if(y === 0 && !done){ slide = .62; G.sfx('throw'); } }
    return self = {
      hearts:3, dbg:function(){ return {d:d, y:y, obs:obs.filter(function(o){ return !o.hit && o.x > d - 20; }).map(function(o){ return [o.x - d, o.t]; })}; },
      hud:function(){ return Math.max(0, Math.round((LEN - d) / 150)) + ' yards to the field'; },
      down:function(x){ if(x > W / 2) jump(); else sl(); },
      press:function(b){ if(b === 'a' || b === 'up') jump(); else if(b === 'b' || b === 'x' || b === 'down') sl(); },
      update:function(dt){
        if(done){ done += dt; d += v * dt; return; }
        v = Math.min(330, v + dt * 2.2); d += v * dt; inv -= dt; slide -= dt; if(half < 2 && d > LEN * (half + 1) / 3){ half++; G.heartBack(self); }
        if(y < 0 || vy < 0){ vy += 1500 * dt; y += vy * dt; if(y >= 0){ y = 0; vy = 0; } }
        if(d + W > next && next < LEN - 500){ var r = Math.random(), t = r < .36 ? 'cooler' : r < .64 ? 'cable' : 'camera'; obs.push({x:next + W, t:t}); next += rnd(400, 560) + v * .25; }
        obs.forEach(function(o){
          var sx = o.x - d + px - W * .0, dx = Math.abs(o.x - d - 0); if(o.hit) return;
          var near = Math.abs(o.x - d) < (o.t === 'cable' ? 34 : 30), bad = false;
          if(near){ if(o.t === 'cooler') bad = y > -48; else if(o.t === 'cable') bad = y > -20; else bad = slide <= 0; }
          if(bad && inv <= 0){ o.hit = true; self.hearts--; inv = 1.1; G.sfx('hit'); G.shake(8); G.toast(o.t === 'camera' ? 'Bonk! Slide under those!' : 'Tripped! Jump those!', '#ffd84a', .9); v = Math.max(200, v - 50); if(self.hearts <= 0) G.retry('Line up and run it again!'); }
        });
        obs = obs.filter(function(o){ return o.x - d > -W; });
        if(d >= LEN){ done = .001; G.sfx('cheer'); setTimeout(G.win, 900); }
      },
      draw:function(c){
        G.bg('bg-tunnel', {scroll:d, u1:.83});
        if(LEN - d < W * 1.4){ var ex = px + (LEN - d) + 60, g = c.createLinearGradient(ex - 260, 0, ex + 60, 0); g.addColorStop(0, 'rgba(255,255,240,0)'); g.addColorStop(1, 'rgba(255,255,240,1)'); c.fillStyle = g; c.fillRect(ex - 260, 0, W, H); }
        obs.forEach(function(o){
          var sx = o.x - d + px, k = o.hit ? .5 : 1;
          if(o.t === 'cooler'){ G.shadow(sx, gy + 2, 26); G.spr('i-cooler', sx, gy + 4, 62, {a:k, rot:o.hit ? .6 : 0}); }
          else if(o.t === 'cable'){ G.spr('i-cable', sx, gy + 8, 44, {a:k}); }
          else { c.fillStyle = '#3a3f44'; c.fillRect(sx - 4, 0, 8, gy - 128); c.fillRect(sx - 30, gy - 132, 60, 8); G.spr('i-camera', sx, gy - 62, 70, {a:k}); c.fillStyle = 'rgba(255,216,74,.9)'; c.fillRect(sx - 34, gy - 62, 68, 5); }
        });
        var blink = inv > 0 && Math.floor(G.t * 14) % 2 === 0 && !G.RM;
        // the team follows
        for(var i = 2; i >= 1; i--) G.spr('b-rec-run', px - 58 * i, gy + 2 + (i % 2) * 3 - Math.abs(Math.sin(G.t * 9 + i)) * 5, 96, {a:.9});
        G.shadow(px, gy + 3, 30);
        if(!blink){ if(slide > 0) G.spr('g-slide', px + 6, gy + 6, 74); else G.spr('g-run-' + (Math.floor(d / 34) % 4), px, gy + 4 + y, 120); }
        if(slide <= 0) G.tag(px, gy + 22);
        if(G.dev === 'touch' || G.dev === 'mouse'){ c.globalAlpha = .5; var zy = gy - 250; G.rr(8, zy, 96, 44, 12, '#16181b', '#fff', 2); G.rr(W - 104, zy, 96, 44, 12, '#BA0C2F', '#fff', 2); c.globalAlpha = .9; G.small('SLIDE', 56, zy + 23, 16); G.small('JUMP', W - 56, zy + 23, 16); c.globalAlpha = 1; }
        if(done){ c.fillStyle = 'rgba(255,255,240,' + clamp(done * 1.4, 0, 1) + ')'; c.fillRect(0, 0, W, H); }
      }
    };
  }});

// ---------- 3. Kickoff Return: top-down weaving. ----------
G.reg({name:'Kickoff Return', loser:'w-dizzy', winText:'TOUCHDOWN BUCKEYES!',
  how:'Gideon catches the kickoff. Weave up the field past the Wolverine tacklers, all the way to the scarlet end zone!',
  ctl:{t:'Slide your finger left and right. Gideon follows it.', k:'<kbd>&larr;</kbd> <kbd>&rarr;</kbd> to weave.', p:'Left stick or d-pad to weave.'},
  make:function(){
    var W = G.W, H = G.H, fw = Math.min(W, 560), x0 = (W - fw) / 2, D = 12000, half = 0, d = 0, x = W / 2, tx = null, v = 215, ts = [], next = 500, inv = 0, done = false, py = H - 125, self;
    return self = {
      hearts:3, dbg:function(){ return {x:x, d:d, x0:x0, fw:fw, ts:ts.filter(function(t){ return !t.out; }).map(function(t){ return [t.x, t.y - d - 125]; })}; },
      hud:function(){ return Math.max(0, Math.round((D - d - 125) / 119)) + ' yards to go'; },
      down:function(px){ tx = px; }, move:function(px){ tx = px; }, up:function(){ tx = null; },
      update:function(dt){
        if(done){ d += v * dt * .5; return; }
        v = Math.min(300, v + dt * 2.5); d += v * dt; inv -= dt; if(half < 2 && d > D * (half + 1) / 3){ half++; G.heartBack(self); }
        if(tx != null) x += clamp(tx - x, -520 * dt, 520 * dt); x += G.ax * 380 * dt; x = clamp(x, x0 + 34, x0 + fw - 34);
        if(d + H > next && next < D - 500){ var n = d > 2500 && Math.random() < .45 ? 2 : 1; for(var i = 0; i < n; i++) ts.push({x:x0 + 40 + Math.random() * (fw - 80), y:next + H * .15 + i * 70, vx:0, sp:rnd(40, 110), home:rnd(30, 75 + Math.min(d, 6400) / 90)}); next += rnd(210, 330); }
        ts.forEach(function(t){
          if(t.out){ t.x += t.vx * dt; t.rot += dt * 9; return; }
          t.y -= t.sp * dt; var wy = d + 125; if(t.y > wy - 20) t.x += clamp(x - t.x, -1, 1) * t.home * dt;
          var dx = t.x - x, dy = t.y - wy;
          if(dx * dx + dy * dy < 44 * 44){ t.out = true; t.vx = dx > 0 ? 260 : -260; t.rot = 0; if(inv <= 0){ self.hearts--; inv = 1.2; G.sfx('hit'); G.shake(9); G.toast('Shook him off!', '#ffd84a', .7); if(self.hearts <= 0) G.retry('Tackled! Kick it again!'); } }
          else if(!t.miss && dy < -50){ t.miss = true; }
        });
        ts = ts.filter(function(t){ return t.y > d - 150 && t.x > -100 && t.x < W + 100; });
        if(d + 125 >= D + 30){ done = true; G.sfx('cheer'); setTimeout(G.win, 600); }
      },
      draw:function(c){
        G.topField(d, D, fw);
        ts.forEach(function(t){ var sy = H - (t.y - d); if(sy < -80 || sy > H + 80) return; G.shadow(t.x, sy + 26, 28); G.spr(t.out || t.miss ? 'w-dive' : 'w-top', t.x, sy, t.out || t.miss ? 50 : 74, {mid:true, rot:t.out ? t.rot : 0, flip:t.x < x}); });
        var blink = inv > 0 && Math.floor(G.t * 14) % 2 === 0 && !G.RM;
        G.shadow(x, py + 44, 26); if(!blink) G.spr('g-up-' + (Math.floor(d / 30) % 4), x, py + 46, 104); G.tag(x, py + 62);
      }
    };
  }});

// ---------- 4. Quarterback Challenge: tap the open receiver. ----------
G.reg({name:'Quarterback Challenge', loser:'w-coach', winText:'TOUCHDOWN PASS!',
  how:'Gideon is the quarterback. One receiver gets OPEN (green ring). Throw to him before the pocket closes! Do not throw to a covered man. Twenty catches wins.',
  ctl:{t:'Tap the receiver with the green ring.', k:'<kbd>&larr;</kbd> <kbd>&rarr;</kbd> pick a receiver, <kbd>Space</kbd> throws.', p:'Stick or d-pad picks a receiver, <kbd>A</kbd> throws.'},
  make:function(){
    var W = G.W, H = G.H, fw = Math.min(W, 560), x0 = (W - fw) / 2, qy = H - 62, rec = [], open = -1, ot = 1, pocket = 1, got = 0, ball = null, sel = 1, thr = 0, lock = 0, self;
    for(var i = 0; i < 3; i++) rec.push({bx:x0 + fw * (.2 + i * .3), by:H * (.36 + (i === 1 ? -.05 : .07)), ph:i * 2.1, x:0, y:0, off:0});
    function period(){ return Math.max(1.05, 1.9 - got * .065); }
    function fire(i){
      if(ball || lock > 0) return; sel = i; var r = rec[i]; ball = {t:0, x0:W / 2 + 14, y0:qy - 80, r:r, ok:open === i}; thr = .4; G.sfx('throw');
    }
    return self = {
      hearts:3, dbg:function(){ return {open:open, got:got}; },
      hud:function(){ return 'Catches ' + got + ' of 20'; },
      tap:function(x, y){ var b = -1, bd = 80 * 80; rec.forEach(function(r, i){ var d = (r.x - x) * (r.x - x) + (r.y - 40 - y) * (r.y - 40 - y); if(d < bd){ bd = d; b = i; } }); if(b >= 0) fire(b); },
      press:function(b){ if(b === 'left') sel = Math.max(0, sel - 1); else if(b === 'right') sel = Math.min(2, sel + 1); else if(b === 'a') fire(sel); },
      update:function(dt){
        thr -= dt; lock -= dt;
        rec.forEach(function(r, i){ r.x = r.bx + Math.sin(G.t * 1.3 + r.ph) * fw * .07; r.y = r.by + Math.cos(G.t * 1.7 + r.ph) * 22; r.off = lerp(r.off, open === i ? 1 : 0, Math.min(1, dt * 9)); });
        if(ball){ ball.t += dt / .42; if(ball.t >= 1){
          if(ball.ok){ got++; G.sfx('good'); G.toast(got >= 20 ? 'TOUCHDOWN!' : 'Caught it!', '#ffd84a', .7); pocket = 1; if(got === 7 || got === 14) G.heartBack(self); if(got >= 20){ lock = 9; G.sfx('cheer'); setTimeout(G.win, 600); } }
          else { self.hearts--; G.sfx('bad'); G.toast('Batted down! Wait for the green ring.', '#ffd84a', 1); pocket = 1; if(self.hearts <= 0) G.retry('Huddle up! Try again!'); }
          ball = null; open = -1; ot = .5; lock = Math.max(lock, .3); } return; }
        if(lock > 5) return;
        ot -= dt; if(ot <= 0){ if(open < 0){ var n; do{ n = Math.floor(Math.random() * 3); } while(n === self.lastOpen); open = self.lastOpen = n; ot = period(); G.sfx('tap'); } else { open = -1; ot = .35; } }
        pocket -= dt / Math.max(5, 9 - got * .3);
        if(pocket <= 0){ pocket = 1; self.hearts--; G.sfx('hit'); G.shake(8); G.toast('Sacked! Throw faster!', '#ffd84a', 1); open = -1; ot = .6; if(self.hearts <= 0) G.retry('Huddle up! Try again!'); }
      },
      draw:function(c){
        G.topField(300, 300 + H - 96, fw);
        rec.forEach(function(r, i){
          var op = open === i; G.shadow(r.x, r.y + 2, 24);
          G.spr('b-rec-run', r.x, r.y + 2, 88, {flip:i === 0});
          G.spr('w-tackler', r.x + 20 + r.off * 62 * (i === 2 ? -1 : 1), r.y + 8 - r.off * 26, 74, {flip:i === 2 ? r.off > .5 : r.off < .5});
          if(op){ G.ring(r.x, r.y - 40, 50 + Math.sin(G.t * 10) * 3, '#35e06a', 6); G.text('OPEN!', r.x, r.y - 104, 22, '#35e06a'); }
          if(G.dev !== 'touch' && G.dev !== 'mouse' && sel === i){ c.fillStyle = '#ffd84a'; c.strokeStyle = '#111'; c.lineWidth = 3; c.beginPath(); c.moveTo(r.x, r.y + 12); c.lineTo(r.x - 14, r.y + 34); c.lineTo(r.x + 14, r.y + 34); c.closePath(); c.fill(); c.stroke(); }
        });
        var k = 1 - pocket, lx = lerp(Math.min(170, fw * .42), 52, k);
        G.spr('b-block', W / 2 - lx - 26, qy - 36, 84, {flip:false, a:.95}); G.spr('w-line', W / 2 + lx + 10, qy - 30, 84);
        G.shadow(W / 2, qy + 2, 30); G.spr('g-throw-' + (thr > .25 ? 2 : thr > 0 ? 3 : 0), W / 2, qy + 4, 118); G.tag(W / 2, qy + 22);
        if(ball){ var t = ball.t; G.spr('i-ball', lerp(ball.x0, ball.r.x, t), lerp(ball.y0, ball.r.y - 50, t) - Math.sin(t * Math.PI) * 40, 26, {mid:true, rot:t * 12}); }
        G.bar(W / 2 - 70, qy - 150, 140, 16, pocket, pocket > .35 ? '#35a853' : '#e3123c', 'POCKET');
      }
    };
  }});

// ---------- 5. Catch Everything: catch scarlet, let blue drop. ----------
G.reg({name:'Catch Everything', loser:'w-mascot-cry', winText:'HANDS LIKE GLUE!',
  how:'Passes are raining down! Catch 36 Buckeye footballs (brown with the scarlet stripe). Let the Wolverines\' blue footballs drop. Three blue ones and you start over.',
  ctl:{t:'Slide your finger left and right under the Buckeye balls.', k:'<kbd>&larr;</kbd> <kbd>&rarr;</kbd> to move.', p:'Left stick or d-pad to move.'},
  make:function(){
    var W = G.W, H = G.H, gy = H - 34, x = W / 2, tx = null, balls = [], next = .6, got = 0, t = 0, pop = 0, streak = 0, done = false, self;
    return self = {
      hearts:3, dbg:function(){ return {x:x, got:got, balls:balls.map(function(b){ return [b.x, b.y, b.blue]; })}; },
      hud:function(){ return 'Caught ' + got + ' of 36' + (streak >= 3 ? '   streak ' + streak + '!' : ''); },
      down:function(px){ tx = px; }, move:function(px){ tx = px; }, up:function(){ tx = null; },
      update:function(dt){
        if(done) return; t += dt; pop -= dt; next -= dt;
        if(tx != null) x += clamp(tx - x, -620 * dt, 620 * dt); x += G.ax * 440 * dt; x = clamp(x, 40, W - 40);
        if(next <= 0){ var blue = t > 3 && Math.random() < .3; balls.push({x:rnd(36, W - 36), y:-30, vy:rnd(170, 220) + Math.min(120, t * 3), blue:blue, rot:rnd(0, 6), vr:rnd(-4, 4)}); next = Math.max(.5, .95 - t * .01); }
        balls.forEach(function(b){
          b.y += b.vy * dt; b.rot += b.vr * dt;
          if(!b.dead && Math.abs(b.x - x) < 46 && b.y > gy - 128 && b.y < gy - 70){ b.dead = true;
            if(b.blue){ self.hearts--; streak = 0; G.sfx('bad'); G.shake(6); G.toast('Yuck! Let the blue ones drop!', '#9db4ff', .9); if(self.hearts <= 0) G.retry('Too many blue ones! Again!'); }
            else { got++; streak++; pop = .18; G.sfx('good'); if(got === 12 || got === 24) G.heartBack(self); if(got >= 36){ done = true; G.sfx('cheer'); setTimeout(G.win, 500); } } }
          if(!b.dead && b.y > gy - 8){ b.dead = true; if(!b.blue) streak = 0; }
        });
        balls = balls.filter(function(b){ return !b.dead; });
      },
      draw:function(c){
        G.bg('bg-field-side');
        balls.forEach(function(b){ G.spr(b.blue ? 'i-ball-blue' : 'i-ball', b.x, b.y, 38, {mid:true, rot:b.rot}); });
        G.shadow(x, gy + 2, 36); G.spr('g-catch', x, gy + 4 - (pop > 0 ? 6 : 0), 132); G.tag(x, gy + 20);
      }
    };
  }});
})();
