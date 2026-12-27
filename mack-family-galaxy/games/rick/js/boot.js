/* Start-up: bring in the shared family models if the library has them, then open the title screen. */
(function () {
  "use strict";
  const R = window.R, FILE = location.protocol === "file:";
  function script(src) { return new Promise(function (res) { const s = document.createElement("script"); s.src = src; s.onload = () => res(true); s.onerror = () => res(false); document.head.appendChild(s); }); }
  const base = "../../models/";
  // the models folder is shared by the whole library; when it is not there the game uses simple stand-in figures
  (FILE ? script(base + "pack.js") : Promise.resolve(true)).then(() => script(base + "mack-models.js")).then(function () { R.start(); });
})();
