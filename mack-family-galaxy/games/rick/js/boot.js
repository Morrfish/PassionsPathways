/* Start-up: bring in the shared family models if the library has them, then open the title screen. */
(function () {
  "use strict";
  const R = window.R, FILE = location.protocol === "file:";
  function script(src) { return new Promise(function (res) { const s = document.createElement("script"); s.src = src; s.onload = () => res(true); s.onerror = () => res(false); document.head.appendChild(s); }); }
  const base = "../../models/";
  // the models folder is shared by the whole library; when it is not there the game uses simple stand-in figures
  (FILE ? script(base + "pack.js") : Promise.resolve(true)).then(() => script(base + "mack-models.js")).then(function () { R.start(); });
})();

/* phones as controllers (pad/host.js): a gamepad with this game's button names. With two players, phone 1 is Rick and phone 2 is Uncle Courtnee. */
if (window.MackPad) MackPad.init({
  playing: function () { return !!(window.R && R.G && R.G.mode && !R.paused && !document.querySelector(".scr.on")); },
  pad: { sticks: 2, labels: { 1: "Hand", 4: "Swap", 5: "Swap", 8: "Centre", 9: "Pause", rs: "Look" } },      // the right stick turns and zooms the camera, Select puts it back
  wheel: { gas: [0], gasLabel: "A", brake: [2], brakeLabel: "X", buttons: [{ b: 3, label: "Y", side: "l" }, { b: 1, label: "B (hand)", side: "r" }, { b: 4, label: "Swap", side: "r" }] }
});
if (window.R && R.smash) R.smash.phonePad();      // once Smash Mode is open the phone controller gets a Smash key too
