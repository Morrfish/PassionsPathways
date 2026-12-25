// Babcock Branches library: Tim, the friendly spirit, floats around the shelves and plays with the game cases.
// Pictures are the 2x2 sheets from his own game: tim-float (float, glide, wave, thumbs up),
// tim-haunt (wiggly fingers, blow, point, calming hands), tim-laugh (chuckle, big laugh, wink, hand on heart).
(function(){
  'use strict';
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var S = 'games/tim/sprites/', css = document.createElement('style');
  css.textContent =
    '#timGhost{position:fixed;left:0;top:0;width:var(--ts,160px);height:var(--ts,160px);z-index:4;cursor:pointer;will-change:transform;-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
    '#timGhost i{position:absolute;inset:0;background-size:200% 200%;background-repeat:no-repeat;filter:drop-shadow(0 0 10px rgba(120,220,255,.75));animation:timbob 3.2s ease-in-out infinite}' +
    '#timGhost.flip i{transform:scaleX(-1);animation-name:timbobf}' +
    '#timGhost b{position:absolute;left:50%;bottom:100%;transform:translateX(-50%);white-space:nowrap;background:#fff7e0;color:#2a1640;font:700 13px/1.2 system-ui,sans-serif;padding:5px 10px;border-radius:12px;box-shadow:0 3px 8px rgba(0,0,0,.5);opacity:0;transition:opacity .25s;pointer-events:none}' +
    '#timGhost b.on{opacity:1}' +
    '@keyframes timbob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-9px) rotate(2deg)}}' +
    '@keyframes timbobf{0%,100%{transform:scaleX(-1) translateY(0) rotate(-2deg)}50%{transform:scaleX(-1) translateY(-9px) rotate(2deg)}}' +
    '.case.tim-wiggle .box{animation:timwig .9s ease-in-out}' +
    '.case.tim-puff .box{animation:timpuff 1.1s ease-out}' +
    '.case.tim-glow .box{animation:timglow 1.4s ease-in-out}' +
    '.case.tim-hop .box{animation:timhop .8s ease-out}' +
    '@keyframes timwig{0%,100%{transform:rotate(0)}15%{transform:rotate(-5deg)}35%{transform:rotate(5deg)}55%{transform:rotate(-4deg)}75%{transform:rotate(3deg)}}' +
    '@keyframes timpuff{0%,100%{transform:rotate(0) translateX(0)}35%{transform:rotate(7deg) translateX(8px)}70%{transform:rotate(-2deg)}}' +
    '@keyframes timglow{0%,100%{filter:none}50%{filter:brightness(1.25) drop-shadow(0 0 16px rgba(130,225,255,.95))}}' +
    '@keyframes timhop{0%,100%{transform:translateY(0)}40%{transform:translateY(-16px) rotate(-2deg)}70%{transform:translateY(0)}85%{transform:translateY(-5px)}}' +
    '.timspark{position:fixed;z-index:4;pointer-events:none;font-size:18px;animation:timspark 1s ease-out forwards}' +
    '@keyframes timspark{0%{opacity:1;transform:translate(0,0) scale(.6)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1.3)}}' +
    '@media (max-width:600px){#timGhost{--ts:104px}#timGhost b{font-size:11px}}';
  document.head.appendChild(css);
  ['tim-float', 'tim-haunt', 'tim-laugh'].forEach(function(n){ new Image().src = S + n + '.webp'; });

  var g = document.createElement('div'); g.id = 'timGhost'; g.setAttribute('aria-hidden', 'true');
  var pic = document.createElement('i'), bub = document.createElement('b'); g.appendChild(pic); g.appendChild(bub);
  function pose(sheet, f){ pic.style.backgroundImage = 'url(' + S + 'tim-' + sheet + '.webp)'; pic.style.backgroundPosition = (f % 2 ? '100%' : '0%') + ' ' + (f > 1 ? '100%' : '0%'); }
  var x = -200, y = 120, tx = 0, ty = 0, busy = 0, mode = 'idle', act = null, target = null, bubT = 0, last = 0, wait = 2;
  function size(){ return g.offsetWidth || 120; }
  function say(t, secs){ bub.textContent = t; bub.classList.add('on'); clearTimeout(bubT); bubT = setTimeout(function(){ bub.classList.remove('on'); }, (secs || 2.2)*1000); }
  function place(){ g.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'; }
  function flip(v){ g.classList.toggle('flip', !!v); }
  function clampX(v){ return Math.max(4, Math.min(innerWidth - size() - 4, v)); }
  function clampY(v){ return Math.max(40, Math.min(innerHeight - size() - 4, v)); }
  function visibleCases(){ var out = [], l = document.querySelectorAll('.case'); for(var i = 0; i < l.length; i++){ var r = l[i].getBoundingClientRect(); if(r.top > 30 && r.bottom < innerHeight - 10 && r.width > 20) out.push(l[i]); } return out; }
  function fx(el, cls, ms){ el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(function(){ el.classList.remove(cls); }, ms); }
  function sparks(cx, cy, chars){ for(var i = 0; i < 5; i++){ var s = document.createElement('span'); s.className = 'timspark'; s.textContent = chars[i % chars.length]; var a = Math.random()*6.28; s.style.left = cx + 'px'; s.style.top = cy + 'px'; s.style.setProperty('--dx', Math.cos(a)*46 + 'px'); s.style.setProperty('--dy', (Math.sin(a)*46 - 20) + 'px'); document.body.appendChild(s); setTimeout(function(e){ e.remove(); }, 1000, s); } }
  // what Tim does when he reaches a game case: [sheet, frame, effect on the case, how long, things he might say]
  var ACTS = [
    ['haunt', 0, 'tim-wiggle', 1.6, ['Wooooo!', 'Boo! Hee hee.', 'Wiggle wiggle!']],
    ['haunt', 1, 'tim-puff', 1.7, ['Whoosh!', 'A little breeze...']],
    ['haunt', 2, 'tim-glow', 1.8, ['Try this one!', 'Ooh, this one is fun.', 'Pick me!']],
    ['float', 3, 'tim-hop', 1.6, ['Great game!', 'Two thumbs up!']],
    ['laugh', 2, 'tim-glow', 1.6, ['Shh... our secret.']],
    ['haunt', 3, null, 1.5, ['Easy now.', 'There, all tidy.']]
  ];
  var HELLO = ['Hi there!', 'Happy haunting!', 'Welcome, kiddo!', 'Good to see you!'], TICKLE = ['Ha ha ha!', 'That tickles!', 'Hee hee!', 'You found me!'];
  function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
  function goTo(nx, ny, then){ tx = clampX(nx); ty = clampY(ny); mode = 'fly'; act = then || null; flip(tx < x); pose('float', 1); }
  function visit(el, a){
    var r = el.getBoundingClientRect(), s = size(), left = r.left - s*.8 > 4 && (r.right + s*.8 > innerWidth - 4 || Math.random() < .6);
    target = el; goTo(left ? r.left - s*.8 : r.right - s*.2, r.top + r.height*.3 - s*.3, function(){
      var q = target.getBoundingClientRect(); if(q.bottom < 0 || q.top > innerHeight){ rest(1); return; }
      flip(!left); pose(a[0], a[1]); if(a[2]) fx(target, a[2], 1500); if(Math.random() < .75) say(pick(a[4]));
      if(a[1] !== 3 || a[0] !== 'haunt') sparks(left ? q.left + 10 : q.right - 10, q.top + q.height*.35, ['\u2728', '\u2B50', '\uD83C\uDF83', '\uD83C\uDF42']);
      mode = 'act'; busy = a[3];
    });
  }
  function rest(t){ mode = 'idle'; wait = t == null ? 2 + Math.random()*3 : t; pose('float', 0); }
  function next(){
    var cs = visibleCases(), roll = Math.random();
    if(cs.length && roll < .7) visit(pick(cs), pick(ACTS));
    else if(roll < .85){ var logo = document.querySelector('.logo, header img, h1'), r = logo && logo.getBoundingClientRect();
      if(r && r.bottom > 60 && r.top < innerHeight) goTo(r.right - size()*.3, r.top + r.height*.2, function(){ flip(true); pose('float', 2); say(pick(HELLO)); mode = 'act'; busy = 1.8; });
      else goTo(Math.random()*innerWidth, 60 + Math.random()*innerHeight*.5, function(){ rest(); }); }
    else goTo(Math.random()*innerWidth, 60 + Math.random()*(innerHeight - 200), function(){ pose('laugh', 3); mode = 'act'; busy = 1.4; });
  }
  function tick(now){
    requestAnimationFrame(tick); var dt = Math.min(.05, (now - last)/1000 || 0); last = now;
    if(document.hidden) return;
    if(mode === 'fly'){ var dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy), sp = Math.max(90, Math.min(360, d*1.6))*dt;
      if(d <= sp + 1){ x = tx; y = ty; var f = act; act = null; mode = 'idle'; wait = .2; pose('float', 0); if(f) f(); } else { x += dx/d*sp; y += dy/d*sp; } }
    else if(mode === 'act'){ busy -= dt; if(busy <= 0) rest(); }
    else { wait -= dt; if(wait <= 0) next(); }
    place();
  }
  // tap or click Tim: he laughs
  g.addEventListener('click', function(e){ e.stopPropagation(); pose('laugh', 1); say(pick(TICKLE)); sparks(x + size()/2, y + size()/2, ['\u2728', '\uD83D\uDC7B', '\u2B50']); mode = 'act'; busy = 1.6; act = null; });
  // hovering a case now and then brings him over to point at it
  var hoverT = 0;
  document.addEventListener('pointerover', function(e){ var c = e.target.closest && e.target.closest('.case'); if(!c || e.pointerType === 'touch') return; clearTimeout(hoverT);
    hoverT = setTimeout(function(){ if(mode === 'idle' && c.matches(':hover')) visit(c, ACTS[2]); }, 900); });
  window.addEventListener('scroll', function(){ if(mode === 'act' && target){ busy = Math.min(busy, .3); } }, {passive:true});
  window.addEventListener('resize', function(){ x = clampX(x); y = clampY(y); });
  function start(){
    document.body.appendChild(g); pose('float', 2);
    if(still){ x = clampX(innerWidth - size() - 12); y = clampY(innerHeight - size() - 12); pic.style.animation = 'none'; place(); return; }
    x = -size(); y = clampY(innerHeight*.3); place();
    goTo(innerWidth*.08, innerHeight*.28, function(){ flip(false); pose('float', 2); say(pick(HELLO)); mode = 'act'; busy = 2; });
    requestAnimationFrame(tick);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.__timGhost = {state:function(){ return {mode:mode, x:x, y:y}; }, visit:function(i, a){ var c = visibleCases(); if(c[i]) visit(c[i], ACTS[a || 0]); }};
})();
