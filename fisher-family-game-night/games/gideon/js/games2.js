// Gideon: The Game - levels 6 to 10.
(function(){
'use strict';
var G = window.G, clamp = G.clamp, lerp = G.lerp, rnd = G.rnd;

// ---------- 6. Break the Line: three lanes coming at you. ----------
G.reg({name:'Break the Line', loser:'w-dizzy', winText:'HE BROKE THE LINE!',
  how:'Gideon is the running back. Wolverine linemen charge down three lanes. Switch lanes to find the gap and juke right through them, all the way to the goal posts!',
  ctl:{t:'Swipe left or right (or tap a side) to switch lanes.', k:'<kbd>&larr;</kbd> <kbd>&rarr;</kbd> switch lanes.', p:'Stick or d-pad left/right switches lanes.'},
  make:function(){
    var W = G.W, H = G.H, py = H - 36, hy = H * .64, lw = Math.min(150, W * .3), lane = 1, lx = 1, rows = [], made = 0, TOTAL = 44, next = 1, zs = .42, inv = 0, juke = 0, done = false, run = 0, self;
    function go(dv){ var n = clamp(lane + dv, 0, 2); if(n !== lane){ lane = n; juke = .22 * dv; G.sfx('tap'); } }
    function proj(l, z){ var k = z * z; return {x:W / 2 + (l - 1) * lw * (.16 + .84 * k), y:hy + (py - hy) * k, s:.1 + .9 * k}; }
    return self = {
      hearts:3, dbg:function(){ return {lane:lane, rows:rows.map(function(r){ return [r.z, r.ls]; })}; },
      hud:function(){ return 'Linemen left: ' + Math.max(0, TOTAL - made + rows.length); },
      swipe:function(d){ if(d === 'left') go(-1); else if(d === 'right') go(1); },
      tap:function(x){ go(x < W / 2 ? -1 : 1); },
      press:function(b){ if(b === 'left') go(-1); else if(b === 'right') go(1); },
      update:function(dt){
        if(done) return; run += dt; inv -= dt; juke *= Math.pow(.001, dt); lx = lerp(lx, lane, Math.min(1, dt * 14)); zs = Math.min(.74, zs + dt * .008); next -= dt;
        if(next <= 0 && made < TOTAL){ var two = made > 5 && Math.random() < .5, open = Math.floor(Math.random() * 3), ls = [0, 1, 2].filter(function(l){ return two ? l !== open : l === (open + 1) % 3 || (made > 14 && Math.random() < .25 && l !== open); });
          if(!ls.length) ls = [(open + 1) % 3]; rows.push({z:0, ls:ls}); made++; if(made === 15 || made === 30) G.heartBack(self); next = Math.max(.85, 1.35 - made * .02); }
        rows.forEach(function(r){ r.z += zs * dt * (.35 + r.z); if(!r.hit && r.z > .9 && r.z < 1.06 && r.ls.indexOf(lane) >= 0 && inv <= 0){ r.hit = true; self.hearts--; inv = 1; G.sfx('hit'); G.shake(9); G.toast('Stuffed! Find the gap!', '#ffd84a', .8); if(self.hearts <= 0) G.retry('Hand it off again!'); }
          if(!r.past && r.z >= 1.06){ r.past = true; if(!r.hit) G.sfx('tap'); } });
        rows = rows.filter(function(r){ return r.z < 1.5; });
        if(made >= TOTAL && !rows.length){ done = true; G.toast('TOUCHDOWN!', '#ffd84a'); G.sfx('cheer'); setTimeout(G.win, 700); }
      },
      draw:function(c){
        var m = G.bg('bg-goalposts'); hy = m.y(.66);
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; for(var i = 0; i < 4; i++){ var a = proj(i - .5, 0), b = proj(i - .5, 1.1); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
        rows.slice().sort(function(a, b){ return a.z - b.z; }).forEach(function(r){ r.ls.forEach(function(l){ var p = proj(l, r.z); if(r.z > 1.25) return; G.shadow(p.x, p.y, 44 * p.s); G.spr(r.past ? 'w-dive' : 'w-line', p.x, p.y + 4 * p.s, (r.past ? 80 : 130) * p.s, {a:r.z > 1.1 ? clamp((1.25 - r.z) * 7, 0, 1) : 1}); }); });
        var gx = W / 2 + (lx - 1) * lw, blink = inv > 0 && Math.floor(G.t * 14) % 2 === 0 && !G.RM;
        G.shadow(gx, py, 34); if(!blink) G.spr(Math.abs(juke) > .06 ? 'g-juke' : 'g-up-' + (Math.floor(run * 9) % 4), gx, py + 4, 128, {flip:juke < 0}); G.tag(gx, py + 20);
      }
    };
  }});

// ---------- 7. Field Goal: aim, power, wind. ----------
G.reg({name:'Field Goal', loser:'w-mascot-mad', winText:'IT IS GOOD!',
  how:'Eight kicks, each from farther back. Uncle Courtnee waves his foam finger on the sideline. First stop the AIM arrow, then stop the POWER bar. Watch the wind: it pushes the ball sideways, so aim a little into it. A miss just means you kick it again.',
  ctl:{t:'Tap to stop the aim. Tap again to stop the power.', k:'<kbd>Space</kbd> stops the aim, then the power.', p:'<kbd>A</kbd> stops the aim, then the power.'},
  make:function(){
    var W = G.W, H = G.H, n = 0, unc = 0, KICKS = 8, DIST = [18, 23, 28, 33, 38, 43, 49, 55], NEED = [.3, .35, .4, .45, .5, .56, .61, .66], TOL = [1, .95, .9, .85, .8, .74, .69, .64], st = 'aim', t = 0, aim = 0, pw = 0, wind = 0, fly = null, kickT = -1, post = {cx:W / 2, hw:90, cy:H * .43, by:H * .62};
    function setup(){ st = 'aim'; t = rnd(0, 6); wind = n === 0 ? rnd(-.25, .25) : rnd(.35, 1) * (Math.random() < .5 ? -1 : 1) * [.45, .55, .65, .75, .85, .92, 1][n - 1]; }
    function act(){
      if(st === 'aim'){ st = 'power'; t = 0; G.sfx('tap'); }
      else if(st === 'power'){ st = 'fly'; kickT = 0; G.sfx('tap'); }
    }
    setup();
    return {
      dbg:function(){ return {st:st, aim:aim, pw:pw, wind:wind, n:n, need:NEED[Math.min(KICKS - 1, n)], tol:TOL[Math.min(KICKS - 1, n)]}; },
      hud:function(){ return 'Kick ' + Math.min(KICKS, n + 1) + ' of ' + KICKS + ': ' + DIST[Math.min(KICKS - 1, n)] + ' yards'; },
      hint:function(){ return st === 'aim' ? G.say({t:'Tap to stop the AIM arrow', k:'Space stops the AIM arrow', p:'A stops the AIM arrow'}) : st === 'power' ? G.say({t:'Tap to stop the POWER (past the line!)', k:'Space stops the POWER (past the line!)', p:'A stops the POWER (past the line!)'}) : null; },
      tap:function(){ act(); }, press:function(b){ if(b === 'a') act(); },
      update:function(dt){
        t += dt; unc -= dt;
        if(st === 'aim') aim = Math.sin(t * (1.5 + n * .1));
        else if(st === 'power'){ var k = (t * (.9 + n * .06)) % 2; pw = k < 1 ? k : 2 - k; }
        else if(st === 'fly'){
          if(kickT >= 0){ kickT += dt; if(kickT > .3 && !fly){ var off = aim * 1.5 + wind * .75, far = pw >= NEED[n], good = far && Math.abs(off) < .92 * TOL[n];
            fly = {t:0, off:off, far:far, good:good}; G.sfx('kick'); } }
          if(fly){ fly.t += dt / 1.25; if(fly.t >= 1){ if(fly.good){ G.sfx('good'); G.sfx('cheer'); G.toast('IT IS GOOD! ' + DIST[n] + ' yards!', '#ffd84a', 1.1); n++; unc = 1.5; st = 'wait'; if(n >= KICKS) setTimeout(G.win, 800); else setTimeout(function(){ fly = null; kickT = -1; setup(); }, 1200); }
              else { G.sfx('bad'); G.toast(!fly.far ? 'Short! More power!' : fly.off < 0 ? 'Wide left! Kick it again.' : 'Wide right! Kick it again.', '#ffd84a', 1.1); st = 'wait'; setTimeout(function(){ fly = null; kickT = -1; setup(); }, 1200); } } }
        }
      },
      draw:function(c){
        var m = G.bg('bg-goalposts'); post = {cx:m.x(.498), hw:(m.x(.622) - m.x(.374)) / 2, cy:m.y(.43), by:m.y(.63)};
        var bx = W / 2 + 26, by = H - 50, sc = TOL[Math.min(KICKS - 1, n)];
        // the farther back, the smaller the target looks: shade the part of the posts that still counts
        c.fillStyle = 'rgba(53,224,106,.25)'; c.fillRect(post.cx - post.hw * .92 * sc, post.cy - 150, post.hw * 1.84 * sc, 150);
        // wind
        var wl = Math.round(Math.abs(wind) * 14), ws = wind > 0 ? 'WIND ' + '>'.repeat(1 + Math.round(Math.abs(wind) * 3)) : '<'.repeat(1 + Math.round(Math.abs(wind) * 3)) + ' WIND';
        G.rr(W / 2 - 92, 66, 184, 30, 10, 'rgba(10,12,14,.75)', '#fff', 2); G.small(wl < 3 ? 'WIND: calm' : ws + '  ' + wl + ' mph', W / 2, 82, 15, '#ffd84a');
        if(st === 'aim' || st === 'power'){
          var txp = post.cx + aim * 1.5 * post.hw; c.strokeStyle = '#ffd84a'; c.lineWidth = 5; c.setLineDash([10, 9]); c.beginPath(); c.moveTo(bx, by - 10); c.lineTo(txp, post.cy - 60); c.stroke(); c.setLineDash([]);
          c.fillStyle = '#ffd84a'; c.strokeStyle = '#111'; c.lineWidth = 3; c.beginPath(); c.arc(txp, post.cy - 60, 11, 0, 7); c.fill(); c.stroke();
        }
        if(st === 'power' || st === 'fly' || st === 'wait'){ var bw = 26, bh = Math.min(200, H * .4), x = W / 2 + Math.min(150, W * .32), y = H - 60 - bh;
          G.rr(x, y, bw, bh, 8, 'rgba(10,12,14,.78)', '#fff', 2); c.fillStyle = pw >= NEED[Math.min(KICKS - 1, n)] ? '#35a853' : '#e3123c'; c.fillRect(x + 3, y + bh - 3 - (bh - 6) * pw, bw - 6, (bh - 6) * pw);
          var ly = y + bh - 3 - (bh - 6) * NEED[Math.min(KICKS - 1, n)]; c.fillStyle = '#ffd84a'; c.fillRect(x - 6, ly - 2, bw + 12, 4); G.small('POWER', x + bw / 2, y - 10, 13); }
        var ux = Math.max(44, W / 2 - Math.min(W * .41, 300)); G.shadow(ux, H - 28, 26); G.uncle(unc > 0 ? 'jump' : 'finger', ux, H - 24 - (G.RM ? 0 : Math.abs(Math.sin(G.t * (unc > 0 ? 10 : 3))) * (unc > 0 ? 16 : 4)), 112);   // Uncle Courtnee and his foam finger
        var f = kickT < 0 ? 0 : kickT < .15 ? 1 : kickT < .3 ? 2 : 3;
        G.shadow(W / 2 - 34, H - 28, 34); G.spr('g-kick-' + f, W / 2 - 34, H - 24, 150); G.tag(W / 2 - 34, H - 12);
        if(!fly){ G.spr('i-ball', bx, by, 30, {mid:true, rot:-1.1}); }
        else { var k = Math.min(1, fly.t), ex = post.cx + fly.off * post.hw, ey = fly.far ? post.cy - 30 - (pw - NEED[Math.min(KICKS - 1, n)]) * 110 : post.by, arc = Math.sin(k * Math.PI) * (fly.far ? 150 : 90);
          G.spr('i-ball', lerp(bx, ex, k), lerp(by, ey, k) - arc, lerp(34, 9, k), {mid:true, rot:k * 22}); }
      }
    };
  }});

// ---------- 8. Sack Attack: tap the quarterback wherever he pops up. ----------
G.reg({name:'Sack Attack', loser:'w-qb', winText:'SACKED AGAIN AND AGAIN!',
  how:'Gideon is on defense now. The nervous Wolverine quarterback pops up all over the field. Sack him before he throws! Leave your own Buckeye teammates alone. 34 sacks wins.',
  ctl:{t:'Tap the Wolverine quarterback as soon as he pops up.', k:'Arrow keys move the gold ring, <kbd>Space</kbd> sacks.', p:'Stick or d-pad moves the gold ring, <kbd>A</kbd> sacks.'},
  make:function(){
    var W = G.W, H = G.H, fw = Math.min(W, 560), x0 = (W - fw) / 2, land = W > H, cols = land ? 3 : 2, rws = land ? 2 : 3, sp = [], got = 0, next = .8, sel = 0, stun = 0, gid = {x:W / 2, y:H - 30, tx:W / 2, ty:H - 30, t:1}, done = false, self;
    for(var r = 0; r < rws; r++) for(var q = 0; q < cols; q++) sp.push({x:x0 + fw * (q + .5) / cols, y:lerp(land ? 150 : 190, H - (land ? 60 : 110), rws === 1 ? 0 : r / (rws - 1)), who:null, t:0, pop:0});
    function hit(i){
      if(done || stun > 0) return; var s = sp[i]; sel = i;
      if(s.who === 'qb'){ s.who = 'down'; s.t = .55; got++; gid = {x:gid.tx, y:gid.ty, tx:s.x - 30, ty:s.y - 6, t:0}; G.sfx('hit'); G.shake(6); G.toast(got >= 34 ? 'SACK NUMBER 34!' : 'SACK!', '#ffd84a', .5); if(got === 11 || got === 22) G.heartBack(self); if(got >= 34){ done = true; G.sfx('cheer'); setTimeout(G.win, 700); } }
      else if(s.who === 'mate'){ stun = .6; G.sfx('bad'); G.toast("Oops, that's our guy!", '#fff', .8); }
    }
    return self = {
      hearts:5, maxHearts:5, dbg:function(){ return {who:sp.map(function(s){ return s.who; }), xy:sp.map(function(s){ return [s.x, s.y - 45]; }), got:got, sel:sel}; },
      hud:function(){ return 'Sacks ' + got + ' of 34'; },
      down:function(x, y){ var b = -1, bd = 78 * 78; sp.forEach(function(s, i){ var d = (s.x - x) * (s.x - x) + (s.y - 45 - y) * (s.y - 45 - y); if(d < bd){ bd = d; b = i; } }); if(b >= 0) hit(b); },
      press:function(b){ var cx = sel % cols, cy = Math.floor(sel / cols); if(b === 'left') cx = Math.max(0, cx - 1); else if(b === 'right') cx = Math.min(cols - 1, cx + 1); else if(b === 'up') cy = Math.max(0, cy - 1); else if(b === 'down') cy = Math.min(rws - 1, cy + 1); else if(b === 'a'){ hit(sel); return; } sel = cy * cols + cx; },
      update:function(dt){
        if(done) return; stun -= dt; next -= dt; gid.t = Math.min(1, gid.t + dt * 7);
        if(next <= 0){ var free = sp.filter(function(s){ return !s.who; }), up = sp.filter(function(s){ return s.who === 'qb' || s.who === 'mate'; }).length; if(free.length && up < (got < 7 ? 1 : 2)){ var s = G.pick(free); s.who = got >= 3 && Math.random() < .22 ? 'mate' : 'qb'; s.t = Math.max(1.15, 2 - got * .028) * (G.dev === 'pad' || G.dev === 'key' ? 1.35 : 1); s.pop = 0; G.sfx('tap'); } next = Math.max(.6, 1.15 - got * .04); }
        sp.forEach(function(s){ if(!s.who) return; s.pop = Math.min(1, s.pop + dt * 8); s.t -= dt; if(s.t <= 0){ if(s.who === 'qb'){ self.hearts--; G.sfx('bad'); G.toast('He got the pass away!', '#9db4ff', .7); if(self.hearts <= 0) G.retry('Too many passes! Rush again!'); } s.who = null; } });
      },
      draw:function(c){
        G.topField(900, null, fw);
        sp.forEach(function(s, i){
          c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; c.beginPath(); c.ellipse(s.x, s.y, 46, 15, 0, 0, 7); c.stroke();
          if((G.dev === 'pad' || G.dev === 'key') && sel === i){ c.strokeStyle = '#ffd84a'; c.lineWidth = 6; c.beginPath(); c.ellipse(s.x, s.y, 56, 21, 0, 0, 7); c.stroke(); }
          if(s.who === 'qb'){ G.spr('w-qb', s.x, s.y + 4, 104 * s.pop); if(s.t < .45) G.spr('i-ball-blue', s.x + 30, s.y - 96, 20, {mid:true}); G.bar(s.x - 30, s.y + 18, 60, 8, s.t / 2, '#e3123c'); }
          else if(s.who === 'mate') G.spr('b-rec-catch', s.x, s.y + 4, 100 * s.pop);
          else if(s.who === 'down') G.spr('w-dizzy', s.x + 10, s.y + 6, 78);
        });
        var gx = lerp(gid.x, gid.tx, gid.t), gy = lerp(gid.y, gid.ty, gid.t);
        if(got === 0 && gid.t >= 1) G.spr('g-juke', gx, gy, 100); else G.spr('g-dive', gx, gy, 62, {flip:gid.tx < gid.x});
        G.tag(gx, gy + 14);
      }
    };
  }});

// ---------- 9. Pick Six: time the jump, then run it back. ----------
G.reg({name:'Pick Six', loser:'w-coach', winText:'PICK SIX!',
  how:'The Wolverines throw a pass. Jump at just the right moment to grab it out of the air! Then run it back the other way, hurdling the diving tacklers, for a touchdown.',
  ctl:{t:'Tap to jump: first to grab the pass, then to hurdle tacklers.', k:'<kbd>Space</kbd> or <kbd>&uarr;</kbd> jumps.', p:'<kbd>A</kbd> jumps.'},
  make:function(){
    var W = G.W, H = G.H, gy = H - 38, ph = 1, gx = W * .56, y = 0, vy = 0, ball = null, wind = 1.2, got = false, d = 0, v = 250, ts = [], next = 520, LEN = 9000, px = Math.min(120, W * .26), down = 0, done = false, tries = 0;
    function jump(){ if(y === 0 && !done && down <= 0){ vy = -610; y = -1; G.sfx('jump'); } }
    function reset2(){ d = 0; ts = []; next = 520; down = 0; y = 0; vy = 0; }
    function back2(){ d = Math.max(0, d - 900); ts = []; next = d + 320; down = 0; y = 0; vy = 0; v = 250; }   // a tackle costs some yards, not the whole run
    return {
      dbg:function(){ return {ph:ph, got:got, y:y, bt:ball ? ball.t : -1, bT:ball ? ball.T : 0, gx:gx, d:d, ts:ts.map(function(t){ return t.x - d; }), down:down}; },
      hud:function(){ return ph === 1 ? 'Jump and grab the pass!' : Math.max(0, Math.round((LEN - d) / 90)) + ' yards to the end zone'; },
      down:function(){ jump(); }, press:function(b){ if(b === 'a' || b === 'up') jump(); },
      update:function(dt){
        if(done) return;
        if(y < 0 || vy < 0){ vy += 1500 * dt; y += vy * dt; if(y >= 0){ y = 0; vy = 0; } }
        if(ph === 1){
          if(got){ wind -= dt; if(wind <= 0){ ph = 2; reset2(); G.toast('RUN IT BACK!', '#ffd84a', .9); } return; }
          if(!ball){ wind -= dt; if(wind <= 0){ ball = {t:0, T:rnd(1.05, 1.5) + (tries > 2 ? .3 : 0)}; G.sfx('throw'); } }
          else { ball.t += dt / ball.T; var bx = lerp(84, W - 60, ball.t), by = gy - 92 - 700 * ball.t * (1 - ball.t) * (175 / 175);
            if(Math.abs(bx - gx) < 32 && Math.abs(by - (gy + y - 138)) < 40){ got = true; ball = null; wind = .9; G.sfx('good'); G.sfx('cheer'); G.toast('PICKED OFF!', '#ffd84a', .9); G.shake(5); }
            else if(ball.t >= 1){ ball = null; wind = rnd(.9, 1.6); tries++; G.sfx('bad'); G.toast('Complete... they line up again. Jump as it gets to you!', '#fff', 1.1); } }
        } else {
          if(down > 0){ down -= dt; if(down <= 0) back2(); return; }
          v = Math.min(310, v + dt * 4); d += v * dt;
          if(d + W > next && next < LEN - 400){ ts.push({x:next + W, sp:rnd(60, 150)}); next += rnd(430, 600); }
          ts.forEach(function(t){ t.x -= t.sp * dt; var dx = t.x - d; if(!t.dive && dx < 170) t.dive = true; if(!t.past && Math.abs(dx) < 34){ if(y > -42){ down = 1.1; G.sfx('hit'); G.shake(8); G.toast('Tackled! Pushed back 10 yards. Keep going!', '#ffd84a', 1); } else t.past = true; } });
          ts = ts.filter(function(t){ return t.x - d > -W; });
          if(d >= LEN){ done = true; G.toast('TOUCHDOWN!', '#ffd84a'); G.sfx('cheer'); setTimeout(G.win, 700); }
        }
      },
      draw:function(c){
        if(ph === 1){
          G.bg('bg-field-side');
          G.shadow(58, gy, 26); G.spr('w-qb', 58, gy + 2, 112); G.shadow(W - 46, gy, 28); G.spr('w-run-0', W - 40, gy + 2, 104);
          G.shadow(gx, gy, 30 + y * .08);
          if(got) G.spr('g-jump', gx, gy + 2 + y, 150); else if(y < 0) G.spr('g-jump', gx, gy + 2 + y, 150); else G.spr('g-juke', gx, gy + 2, 118, {flip:true});
          G.tag(gx, gy + 18);
          if(ball){ var bx = lerp(84, W - 60, ball.t), by = gy - 92 - 700 * ball.t * (1 - ball.t); G.spr('i-ball-blue', bx, by, 30, {mid:true, rot:ball.t * 14});
            c.strokeStyle = 'rgba(255,216,74,.85)'; c.lineWidth = 4; c.setLineDash([7, 7]); c.beginPath(); c.arc(gx, gy - 262, 26, 0, 7); c.stroke(); c.setLineDash([]); G.small('GRAB IT HERE', gx, gy - 300, 13, '#ffd84a'); }
          else if(!got) G.small('Get ready...', 58, gy - 130, 14);
        } else {
          G.bg('bg-field-side', {scroll:d});
          if(LEN - d < W){ var ex = px + LEN - d; c.fillStyle = 'rgba(186,12,47,.82)'; c.fillRect(ex, gy - 70, W, 200); G.text('END ZONE', ex + 110, gy - 30, 26, '#fff'); }
          ts.forEach(function(t){ var sx = t.x - d + px; G.shadow(sx, gy, 30); if(t.dive) G.spr('w-dive', sx, gy + 4, 58); else G.spr('w-run-' + (Math.floor(G.t * 9) % 4), sx, gy + 2, 108); });
          G.shadow(px, gy, 30 + y * .08);
          if(down > 0) G.spr('g-slide', px, gy + 4, 70); else G.spr('g-run-' + (Math.floor(d / 34) % 4), px, gy + 2 + y, 120);
          G.spr('i-ball-blue', px + 20, gy - 52 + y, 20, {mid:true}); G.tag(px, gy + 18);
        }
      }
    };
  }});

// ---------- 10. Halftime Show: marching band rhythm, spell O-H-I-O. ----------
G.reg({name:'Halftime Show', noMusic:true, loser:'w-mascot-cry', winText:'O - H - I - O !',
  how:'Gideon leads the marching band! Notes march down four lanes. Hit each one right as it reaches the gold line, and the band lines up to spell O-H-I-O on the field. Get most of them to finish the show.',
  ctl:{t:'Tap a lane when its note reaches the gold line.', k:'Keys <kbd>D</kbd> <kbd>F</kbd> <kbd>J</kbd> <kbd>K</kbd> play the four lanes.', p:'D-pad <kbd>&larr;</kbd> <kbd>&rarr;</kbd> play the left lanes, <kbd>X</kbd> and <kbd>B</kbd> the right lanes.'},
  make:function(){
    var W = G.W, H = G.H, land = W > H, fa = land ? {x:0, y:36, w:W * .48, h:H - 36} : {x:0, y:36, w:W, h:H * .4 - 36}, la = land ? {x:W * .5, y:36, w:W * .5, h:H - 36} : {x:0, y:H * .4, w:W, h:H * .6};
    var lw = la.w / 4, hitY = la.y + la.h - 112, BEAT = .5, FALL = 1.7, t = 0, notes = [], hits = 0, NEED = 58, flash = [0, 0, 0, 0], dots = [], fin = 0, beatN = -1, tune = [392, 440, 494, 587, 659, 587, 494, 587, 659, 784, 659, 587, 494, 440, 392, 494], over = false;
    var b = 4; for(var i = 0; i < 96; i++){ notes.push({time:b * BEAT, lane:(i * 7 + (i >> 2) * 3 + (i % 5 === 4 ? 1 : 0)) % 4}); b += i > 14 && i % 4 === 2 ? .5 : 1; }
    var END = b * BEAT + 1;
    // the letters, as band members on a little grid
    var L = {O:[[1,0],[2,0],[0,1],[3,1],[0,2],[3,2],[0,3],[3,3],[0,4],[3,4],[1,5],[2,5]], H:[[0,0],[0,1],[0,2],[0,3],[0,4],[0,5],[1,2.5],[2,2.5],[3,0],[3,1],[3,2],[3,3],[3,4],[3,5]], I:[[1.5,1.6],[1.5,2.5],[1.5,3.4],[1.5,4.2],[1.5,5]]};
    var cell = Math.min(fa.w / 21, fa.h / 9), ox = fa.x + (fa.w - cell * 18.5) / 2, oy = fa.y + (fa.h - cell * 5) / 2 + 6;
    ['O', 'H', 'I', 'O'].forEach(function(ch, k){ L[ch].forEach(function(p){ dots.push({x:ox + (k * 5 + p[0]) * cell, y:oy + p[1] * cell, ph:Math.random() * 6}); }); });
    var idot = {x:ox + (10 + 1.5) * cell, y:oy + .3 * cell};
    function play(l){
      if(over) return; flash[l] = .18; var best = null, bd = .24; notes.forEach(function(n){ if(n.hit || n.miss || n.lane !== l) return; var d = Math.abs(n.time - t); if(d < bd){ bd = d; best = n; } });
      if(best){ best.hit = true; hits++; G.tone(tune[hits % tune.length], .22, 'square', .15); G.tone(tune[hits % tune.length] / 2, .22, 'triangle', .18); } else G.tone(150, .06, 'square', .06);
    }
    return {
      dbg:function(){ return {t:t, hits:hits, notes:notes.map(function(n){ return [n.time, n.lane, !!n.hit]; })}; },
      hud:function(){ return 'Notes ' + hits + '  (need ' + NEED + ')'; },
      down:function(x, y){ if(land && x < la.x) x = la.x + (x / la.x) * la.w; play(clamp(Math.floor((x - la.x) / lw), 0, 3)); },
      key:function(c){ var i = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'].indexOf(c); if(i < 0) i = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(c); if(i >= 0){ play(i); return true; } return false; },
      press:function(b){ var i = {left:0, right:1, x:2, b:3}[b]; if(i != null) play(i); },
      update:function(dt){
        t += dt; for(var i = 0; i < 4; i++) flash[i] -= dt;
        var bn = Math.floor(t / BEAT); if(bn !== beatN && !over){ beatN = bn; G.sfx('drum'); if(bn % 2 === 0) G.sfx('boom'); }
        notes.forEach(function(n){ if(!n.hit && !n.miss && t > n.time + .24) n.miss = true; });
        if(!over && t > END){ over = true; if(hits >= NEED){ fin = .001; [523, 659, 784, 1047].forEach(function(f, i){ G.tone(f, .3, 'square', .15, i * .16); }); } else G.retry('Encore! From the top!'); }
        if(fin){ fin += dt; if(fin > 2.3 && fin < 9){ fin = 10; G.sfx('cheer'); G.win(); } }
      },
      draw:function(c){
        c.fillStyle = '#16181b'; c.fillRect(0, 0, W, H);
        // the field with the band
        c.save(); c.beginPath(); c.rect(fa.x, fa.y, fa.w, fa.h); c.clip(); c.fillStyle = '#2f8a2c'; c.fillRect(fa.x, fa.y, fa.w, fa.h);
        for(var i = 0; i < 12; i++){ c.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)'; c.fillRect(fa.x + i * fa.w / 12, fa.y, fa.w / 12, fa.h); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(fa.x + i * fa.w / 12, fa.y, 2, fa.h); }
        var lit = Math.floor(dots.length * Math.min(1, hits / NEED));
        dots.forEach(function(d, i){
          if(i < lit){ var bob = G.RM ? 0 : Math.sin(G.t * 8 + d.ph) * 1.5, r = Math.max(5, cell * .36); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(d.x, d.y + r, r, r * .4, 0, 0, 7); c.fill();
            c.fillStyle = '#17191c'; c.beginPath(); c.arc(d.x, d.y + bob, r, 0, 7); c.fill(); c.fillStyle = '#BA0C2F'; c.fillRect(d.x - r, d.y + bob - 1.5, r * 2, 3); c.fillStyle = '#fff'; c.beginPath(); c.arc(d.x, d.y + bob - r * .9, r * .5, 0, 7); c.fill(); }
          else { c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.beginPath(); c.arc(d.x, d.y, Math.max(4, cell * .28), 0, 7); c.stroke(); }
        });
        if(fin){ var k = clamp(fin / 1.8, 0, 1), sx = lerp(fa.x + fa.w + 40, idot.x, k); G.spr('b-band', sx, idot.y + cell * .6 - (G.RM ? 0 : Math.abs(Math.sin(fin * 10)) * 4), cell * 2.6); if(k >= 1) G.text('DOT THE i!', fa.x + fa.w / 2, fa.y + fa.h - 20, 22, '#ffd84a'); }
        else G.spr('f-drum', fa.x + 34, fa.y + fa.h - 6 - (G.RM ? 0 : Math.abs(Math.sin(t * Math.PI / BEAT)) * 5), Math.min(92, fa.h * .5));
        c.restore();
        // the lanes
        var cols = ['#BA0C2F', '#8d979d', '#BA0C2F', '#8d979d'], lab = G.dev === 'pad' ? ['\u25C0', '\u25B6', 'X', 'B'] : G.dev === 'key' ? ['D', 'F', 'J', 'K'] : ['O', 'H', 'I', 'O'];
        for(i = 0; i < 4; i++){ c.fillStyle = i % 2 ? '#23272b' : '#1b1e21'; c.fillRect(la.x + i * lw, la.y, lw, la.h); if(flash[i] > 0){ c.fillStyle = 'rgba(255,216,74,' + flash[i] * 2.2 + ')'; c.fillRect(la.x + i * lw, la.y, lw, la.h); } }
        c.fillStyle = '#ffd84a'; c.fillRect(la.x, hitY - 3, la.w, 6);
        for(i = 0; i < 4; i++){ var cx = la.x + (i + .5) * lw; G.rr(cx - Math.min(40, lw * .42), hitY + 18, Math.min(80, lw * .84), 52, 12, cols[i], '#fff', 3); G.text(lab[i], cx, hitY + 45, 26, '#fff'); G.ring(cx, hitY, Math.min(30, lw * .36), 'rgba(255,255,255,.5)', 3); }
        notes.forEach(function(n){ if(n.miss && t > n.time + .5) return; var k = 1 - (n.time - t) / FALL; if(k < 0 || n.hit) return; var y = lerp(la.y - 20, hitY, k), cx = la.x + (n.lane + .5) * lw, r = Math.min(28, lw * .34);
          c.globalAlpha = n.miss ? .3 : 1; c.fillStyle = cols[n.lane]; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(cx, y, r, 0, 7); c.fill(); c.stroke(); G.text('\u266A', cx, y + 1, r, '#fff', 'center', 0); c.globalAlpha = 1; });
        c.fillStyle = 'rgba(10,12,14,.62)'; c.fillRect(0, 0, W, 34);
        G.bar(la.x + 10, la.y + (land ? 30 : 6), la.w - 20, 12, hits / NEED, '#35a853');
      }
    };
  }});
})();
