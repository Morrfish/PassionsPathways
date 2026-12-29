/* Morrfish Arcade: a small "back to the arcade" button for every game.
   Add to a game's page with:  <script src="../arcade/back.js"></script>  (use ../../ for a game one folder deeper)
   Optional: data-pos="tl|tc|tr|bl|bc|br" picks the corner (default tc, top centre).
   It also loads phone.js, which adds the "Phone" button beside it: any phone can then be the game's controller. */
(function () {
  'use strict';
  if (window.__arcadeBack) return; window.__arcadeBack = true;
  const me = document.currentScript;
  const home = me && me.src ? me.src.replace(/back\.js(\?.*)?$/, '') : '../arcade/';
  const pos = (me && me.dataset.pos) || 'tc';
  function add() {
    if (document.getElementById('arcadeBack')) return;
    const bar = document.createElement('div');
    bar.id = 'arcadeBar';
    const a = document.createElement('a');
    a.id = 'arcadeBack'; a.href = home; a.title = 'Back to the Morrfish Arcade';
    a.setAttribute('aria-label', 'Back to the Morrfish Arcade');
    a.innerHTML = '<span style="font-size:11px;margin-right:4px">&#9664;</span>Arcade';
    const v = pos[0] === 't' ? 'top:6px;' : 'bottom:6px;';
    const h = pos[1] === 'l' ? 'left:6px;' : pos[1] === 'r' ? 'right:6px;' : 'left:50%;transform:translateX(-50%);';
    bar.style.cssText = 'position:fixed;' + v + h + 'z-index:2147483000;display:flex;gap:6px;align-items:center;pointer-events:none';
    a.style.cssText = 'display:inline-flex;align-items:center;padding:4px 11px;' +
      'font:600 12px/1.2 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#fff;text-decoration:none;letter-spacing:.3px;' +
      'background:rgba(20,12,40,.62);border:1px solid rgba(255,200,90,.7);border-radius:999px;box-shadow:0 2px 8px rgba(0,0,0,.35);' +
      'opacity:.72;transition:opacity .2s,background .2s;-webkit-tap-highlight-color:transparent;user-select:none;cursor:pointer;pointer-events:auto';
    a.addEventListener('mouseenter', () => { a.style.opacity = '1'; a.style.background = 'rgba(70,30,120,.9)'; });
    a.addEventListener('mouseleave', () => { a.style.opacity = '.72'; a.style.background = 'rgba(20,12,40,.62)'; });
    // games often listen for clicks and touches on the whole page: keep this one to ourselves
    ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach(ev => a.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
    a.addEventListener('click', e => { e.preventDefault(); window.location.href = home; });
    bar.appendChild(a);
    (document.body || document.documentElement).appendChild(bar);
    if (window.__arcadePhoneButton) window.__arcadePhoneButton();
  }
  if (!window.__arcadePhone) { const s = document.createElement('script'); s.src = home + 'phone.js?v=4'; (document.head || document.documentElement).appendChild(s); }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
