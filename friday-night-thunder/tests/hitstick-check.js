/* Friday Night Thunder: hit stick check. Needs a local web server at the repo root, then:  node friday-night-thunder/tests/hitstick-check.js
   Feeds a pretend controller's right stick through the input code and counts how many hits fire. */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto((process.argv[2] || 'http://localhost:8765') + '/friday-night-thunder/'); await p.waitForTimeout(2000);
  const out = await p.evaluate(async () => {
    const pad = { connected: true, axes: [0, 0, 0, 0], buttons: Array(17).fill(0).map(() => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [pad, null, null, null];
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const feed = async (vals, gapMs) => { let n = 0; for (const v of vals) { pad.axes[2] = v; FNT.pollInput(); const d = FNT.devices().find(x => x.id === 'gp0'); if (d && d.flick) n++; if (gapMs) await wait(gapMs); } return n; };
    const res = {}; await feed([0, 0]);
    res.onePush = await feed([0, .4, .8, 1, 1, 1, 1, 1]);                         // pushed and held: one hit
    await wait(350); await feed([0]);
    res.wobble = await feed([.72, .66, .72, .66, .72, .66, .72]);                // shaking at the edge: one hit
    await wait(350); await feed([0]);
    res.twoPushes = await feed([1, 0, 0, 0, 0, 1], 80);                          // push, back to middle, push again 0.4s later: two hits
    await wait(350); await feed([0]);
    res.tooFast = await feed([1, 0, 1]);                                         // two pushes inside the gap: one hit
    await wait(350); await feed([0]);
    res.drift = await feed([.2, .25, .2, .28, .2]);                              // a drifting stick: no hit
    await feed([0]); await wait(350); pad.axes[2] = 1; window.dispatchEvent(new Event('blur')); res.afterBlurHeld = await feed([1, 1, 1]);   // held while the window lost focus: no hit
    return res;
  });
  console.log(JSON.stringify(out));
  const ok = out.onePush === 1 && out.wobble === 1 && out.twoPushes === 2 && out.tooFast === 1 && out.drift === 0 && out.afterBlurHeld === 0;
  console.log(ok ? 'PASSED: one hit per push; held, wobbling, drifting and unfocused sticks do not fire extra hits' : 'FAILED'); await b.close(); process.exit(ok ? 0 : 1);
})();
