// Mr. Morris's Game Studio: builds the stand-alone page a game plays in (the editor's Play
// window, the Showroom and "Download playable game" all use it). The page runs in an
// <iframe sandbox="allow-scripts allow-pointer-lock"> (never allow-same-origin) and talks
// to the page around it only with postMessage: {mmgs:'error'|'esc'|'save'|'settings'}.
(function () {
  'use strict';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cache = {};
  // The three runtime files, as text, ready to go inside <script> tags.
  function sources(ver) {
    if (cache[ver]) return cache[ver];
    const get = f => fetch('js/' + f + '.js?v=' + ver).then(r => { if (!r.ok) throw new Error(f); return r.text(); });
    cache[ver] = Promise.all([get('art'), get('catalog'), get('engine')]).then(list => list.map(s => s.replace(/<\/script/gi, '<\\/script')));
    cache[ver].catch(() => { delete cache[ver]; });
    return cache[ver];
  }
  function html(project, opts, src) {
    const json = JSON.stringify(project).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>' + esc(project.title || 'My Game') + '</title>' +
      '<style>html,body{margin:0;height:100%;background:#0c0a20;overflow:hidden}canvas{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);image-rendering:pixelated;outline:none;touch-action:none}</style>' +
      '</head><body><canvas id="game" tabindex="0"></canvas>' +
      '<script>' + src[0] + '<\/script><script>' + src[1] + '<\/script><script>' + src[2] + '<\/script>' +
      '<script>(function(){var P=' + json + ';var O=' + JSON.stringify(opts || {}) + ';var cv=document.getElementById("game");' +
      'function fit(){var w=P.width||800,h=P.height||450,s=Math.min(innerWidth/w,innerHeight/h);cv.style.width=w*s+"px";cv.style.height=h*s+"px";}addEventListener("resize",fit);fit();' +
      'function tell(m){try{parent.postMessage(m,"*")}catch(e){}}' +
      'O.onError=function(i){tell({mmgs:"error",message:i.message,rule:i.rule||0})};O.onSave=function(d){tell({mmgs:"save",data:d})};O.onSettings=function(d){tell({mmgs:"settings",data:d})};if(O.live)O.onLive=function(d){tell({mmgs:"live",fired:d.fired,counters:d.counters,level:d.level})};' +
      'addEventListener("error",function(e){tell({mmgs:"error",message:e.message,rule:0})});' +
      'addEventListener("keydown",function(e){if(e.key==="Escape")tell({mmgs:"esc"})});' +
      'GS_ART.preload(P).then(function(){window.game=GS_ENGINE.start(P,cv,O);});})();<\/script></body></html>';
  }
  window.GS_PLAYER = { sources, html };
})();
