// Babcock Branches: a small "back to the library" tab that is there during play in every game.
// Each game's start screen already has its own "<- Babcock Branches" link; this tab shows whenever that link is not on screen.
(function(){
  'use strict';
  function make(){
    var frame = document.getElementById('frame') || document.body, own = document.querySelector('a.back');
    var b = document.createElement('a'); b.id = 'bbnav'; b.href = '../../'; b.setAttribute('aria-label', 'Back to Babcock Branches');
    b.style.cssText = 'position:absolute;left:0;top:38%;z-index:60;display:none;padding:.5em .7em .5em .5em;border-radius:0 999px 999px 0;background:rgba(21,10,40,.72);color:#f6e7c8;font:bold clamp(11px,1.7cqw,15px) "Trebuchet MS",system-ui,sans-serif;text-decoration:none;border:1px solid rgba(255,255,255,.35);border-left:0;white-space:nowrap;touch-action:manipulation;user-select:none;-webkit-user-select:none;opacity:.8';
    var armed = 0;
    function label(){ b.innerHTML = armed ? '&larr; Leave game? Tap again' : '&larr; Library'; b.style.opacity = armed ? '1' : '.8'; b.style.background = armed ? 'rgba(120,30,40,.92)' : 'rgba(21,10,40,.72)'; }
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(function(ev){ b.addEventListener(ev, function(e){ e.stopPropagation(); }); });
    b.addEventListener('click', function(e){ e.stopPropagation(); if(armed && Date.now() < armed) return; e.preventDefault(); armed = Date.now() + 4000; label(); setTimeout(function(){ if(armed && Date.now() >= armed){ armed = 0; label(); } }, 4100); });
    label(); frame.appendChild(b);
    function seen(el){ if(!el || !el.getClientRects().length) return false; var s = getComputedStyle(el); if(s.visibility === 'hidden' || +s.opacity === 0) return false; var r = el.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2); return !!t && (t === el || el.contains(t)); }
    setInterval(function(){ var show = !seen(own); if(show !== (b.style.display !== 'none')){ b.style.display = show ? 'block' : 'none'; if(!show){ armed = 0; label(); } } }, 400);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', make); else make();
})();
