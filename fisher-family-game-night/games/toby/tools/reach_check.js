// Can Toby actually get to every hidden toy, treat, nap spot, gift and paw sign?
// Usage (from anywhere, with the repo served):  node reach_check.js http://localhost:8836/fisher-family-game-night/games/toby/index.html [fps]
// It loads the real game, reads the real platforms and item positions, then searches every place Toby can stand,
// using the game's own walking, jumping, stepping-up, dropping-down and climbing rules (copied from js/world.js).
// It prints anything he cannot touch, first with ordinary jumps only and then with the Zoomies.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto(process.argv[2]); await p.waitForFunction(() => document.getElementById('loading').style.display === 'none');
  const fps = +process.argv[3] || 60;       // optional 3rd argument: frames per second to assume (a slow phone jumps a little lower)
  const out = await p.evaluate((fps) => {
    var W = T.W, geo = W.geo(), F = 900/1774, Q = 6, DT = 1/fps;
    var items = [];
    W.toys.forEach(function(o){ items.push({k:'toy', id:o.id, strip:o.strip, x:o.x, y:o.y}); });
    W.treats.forEach(function(o, i){ items.push({k:'treat', id:'treat' + i, strip:o.strip, x:o.x, y:o.y}); });
    W.naps.forEach(function(o){ items.push({k:'nap', id:o.id, strip:o.strip, x:o.x, y:o.y, lap:!!o.lap, bonus:!!o.bonus}); });
    W.gifts.forEach(function(o){ items.push({k:'gift', id:o.d.id, strip:o.strip, x:o.x, y:o.y}); });
    W.marks.forEach(function(o){ items.push({k:'mark', id:'job' + o.n, strip:o.strip, x:o.x, y:o.y}); });
    W.knocks.forEach(function(o){ items.push({k:'knock', id:o.spr, strip:o.strip, x:o.hx, y:o.hy}); });
    function yAt(pl, x){ if(pl.y1 === pl.y2) return pl.y1; var t = Math.max(0, Math.min(1, (x - pl.x1)/(pl.x2 - pl.x1))); return pl.y1 + (pl.y2 - pl.y1)*t; }
    function fl(strip, x){ return W.roomAt(strip, x).fl; }
    function run(zoom){
      var SP = zoom ? 290 : 118, JV = zoom ? -590 : -480, got = {}, seen = {}, queue = [], climbSeen = {};
      function touch(strip, x, y, standing){
        for(var i = 0; i < items.length; i++){ var o = items[i]; if(got[o.id] || o.strip !== strip) continue; var dx = Math.abs(o.x - x);
          if(o.k === 'toy'){ if(dx < 26 && Math.abs(o.y - y) < 40) got[o.id] = 1; }
          else if(o.k === 'treat'){ if(dx < 24 && o.y > y - 70 && o.y < y + 12) got[o.id] = 1; }
          else if(!standing) continue;
          else if(o.k === 'nap'){ if(dx < (o.bonus ? 40 : o.lap ? 55 : 44) && Math.abs(o.y - y) < (o.bonus ? 125 : o.lap ? 80 : 30)) got[o.id] = 1; }
          else if(o.k === 'gift'){ if(dx < 30 && Math.abs(o.y - y) < 40) got[o.id] = 1; }
          else if(o.k === 'mark'){ if(dx < 34 && Math.abs(o.y - y) < 50) got[o.id] = 1; }
          else if(o.k === 'knock'){ if(dx < 42 && Math.abs(o.y - y) < 30) got[o.id] = 1; } }
      }
      function stand(strip, on, x){
        var G = geo[strip]; x = Math.max(6, Math.min(G.w - 6, x));
        var key = strip + '|' + (on === 'floor' ? 'f' : G.plats.indexOf(on)) + '|' + Math.round(x/Q);
        if(seen[key]) return; seen[key] = 1; queue.push({strip:strip, on:on, x:x});
      }
      function climb(strip, ci){ var key = strip + ci; if(climbSeen[key]) return; climbSeen[key] = 1; queue.push({strip:strip, climb:ci}); }
      // fly through the air from x,y with a steering plan: plan(t) -> -1, 0 or 1
      function air(strip, x, y, vy, plan, ignore, noclimb){
        var G = geo[strip], t = 0, ignT = 0.3;
        for(var n = 0; n < 400; n++){
          var px = x, py = y, vx = plan(t)*SP; t += DT;
          x = Math.max(6, Math.min(G.w - 6, x + vx*DT)); vy = Math.min(720, vy + 1000*DT); y += vy*DT;
          if(ignore){ ignT -= DT; if(ignT <= 0) ignore = null; }
          touch(strip, x, y, false);
          if(t > (noclimb || 0)) for(var c = 0; c < G.climbs.length; c++){ var z = G.climbs[c]; if(x > z.x1 && x < z.x2 && y > z.top + 4 && y <= z.bot + 2) climb(strip, c); }
          if(vy >= 0) for(var i = 0; i < G.plats.length; i++){ var pl = G.plats[i]; if(pl === ignore || x < pl.x1 - 4 || x > pl.x2 + 4) continue;
            var y0 = yAt(pl, px), y1 = yAt(pl, x); if(py <= y0 + 2 && y >= y1){ stand(strip, pl, x); return; } }
          if(y >= fl(strip, x)){ stand(strip, 'floor', x); return; }
        }
      }
      var PLANS = [];
      [-1, 1].forEach(function(d){
        PLANS.push(function(){ return d; });
        [0.1, 0.2, 0.3, 0.45, 0.6, 0.8].forEach(function(T1){ PLANS.push(function(t){ return t < T1 ? d : 0; }); PLANS.push(function(t){ return t < T1 ? 0 : d; }); PLANS.push(function(t){ return t < T1 ? -d : d; }); });
      });
      PLANS.push(function(){ return 0; });
      stand('down', 'floor', W.ROOM.living.ox + 300*F);
      while(queue.length){
        var s = queue.pop(), G = geo[s.strip];
        if(s.climb != null){
          var z = G.climbs[s.climb];
          for(var cy = z.top; cy <= z.bot; cy += 10) for(var cx = z.x1 + 8; cx <= z.x2 - 8; cx += 12){
            touch(s.strip, cx, cy, false);
            [-1, 1].forEach(function(d){ air(s.strip, cx, cy, -330, function(){ return d; }, null, 0.35); air(s.strip, cx, cy, -330, function(t){ return t < 0.25 ? d : 0; }, null, 0.35); });
          }
          for(cx = z.x1 + 8; cx <= z.x2 - 8; cx += 6){ air(s.strip, cx, z.top, 0, function(){ return 0; }); air(s.strip, cx, z.bot, 0, function(){ return 0; }); }
          continue;
        }
        var x = s.x, on = s.on, y = on === 'floor' ? fl(s.strip, x) : yAt(on, x);
        touch(s.strip, x, y, true);
        // the two floors join at the front-hall stairs
        if(s.strip === 'down' && on !== 'floor' && on.ramp && on.room === 'stairs' && x > W.ROOM.stairs.ox + 1756*F){ stand('up', 'floor', 30); }
        if(s.strip === 'up' && x < 14){ var rp = geo.down.plats.filter(function(q){ return q.ramp && q.room === 'stairs'; })[0]; stand('down', rp, W.ROOM.stairs.ox + 1735*F); }
        // walk
        [-Q, Q].forEach(function(d){ var nx = x + d;
          if(on === 'floor'){ stand(s.strip, 'floor', nx); }
          else if(nx < on.x1 - 5 || nx > on.x2 + 5){ air(s.strip, nx, y, 0, function(){ return d > 0 ? 1 : -1; }); air(s.strip, nx, y, 0, function(){ return 0; }); air(s.strip, nx, y, 0, function(t){ return t < 0.15 ? (d > 0 ? 1 : -1) : (d > 0 ? -1 : 1); }); }
          else stand(s.strip, on, nx); });
        // hold UP: step onto a low step, or grab something climbable
        for(var i = 0; i < G.plats.length; i++){ var pl = G.plats[i]; if(pl === on || x < pl.x1 || x > pl.x2) continue; var yy = yAt(pl, x); if(yy < y - 1 && yy > y - 34) stand(s.strip, pl, x); }
        for(var c = 0; c < G.climbs.length; c++){ var z2 = G.climbs[c]; if(x > z2.x1 && x < z2.x2 && y > z2.top + 4 && y <= z2.bot + 2) climb(s.strip, c); }
        // jump, and hop down through a shelf
        PLANS.forEach(function(pl){ air(s.strip, x, y, JV, pl); if(on !== 'floor') air(s.strip, x, y, 0, pl, on); });
      }
      return items.filter(function(o){ return !got[o.id]; }).map(function(o){ var r = W.roomAt(o.strip, o.x); return {k:o.k, id:o.id, room:r.img.slice(3), px:Math.round((o.x - r.ox)/F), gy:Math.round(o.y), py:Math.round(o.y/F)}; });
    }
    return {n:items.length, normal:run(false), zoom:run(true)};
  }, fps);
  console.log(out.n + ' things checked at ' + fps + ' frames a second');
  console.log('Out of reach with ordinary jumps (' + out.normal.length + '):'); out.normal.forEach(o => console.log('  ', JSON.stringify(o)));
  console.log('Out of reach even with the Zoomies (' + out.zoom.length + '):'); out.zoom.forEach(o => console.log('  ', JSON.stringify(o)));
  await b.close();
  process.exit(out.zoom.length ? 1 : 0);
})();
