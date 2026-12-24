/* Friday Night Thunder: play-calling check. Needs a local web server at the repo root, then:  node friday-night-thunder/tests/calls-check.js
   Draws 6000 calls from a five-play list with seeded dice and checks that every play is used, none dominates,
   the same play is rarely called twice in a row, and the same seed gives the same calls. */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); await p.goto((process.argv[2] || 'http://localhost:8765') + '/friday-night-thunder/'); await p.waitForTimeout(2500);
  const out = await p.evaluate(() => {
    FNT.view.draw = () => {}; const T = FNT.save.teams, list = ['A', 'B', 'C', 'D', 'E'].map(name => ({ name }));
    const run = seed => { FNT.startMatch({ home: T[0], away: T[1], mode: 'classic', quarter: 4, humans: [], seed, onEnd: () => {} }); const G = FNT.G(), seq = []; for (let i = 0; i < 6000; i++) seq.push(FNT.dev.weighted(list, G.teams[0], 'off', 'test').name); FNT.endMatch(); return seq; };
    const a = run(7), a2 = run(7), c = {}; let rep = 0; a.forEach((n, i) => { c[n] = (c[n] || 0) + 1; if (i && a[i - 1] === n) rep++; });
    return { counts: c, repeatPct: +(rep / 60).toFixed(1), sameSeedSame: a.join('') === a2.join('') };
  });
  console.log(JSON.stringify(out)); const v = Object.values(out.counts);
  const ok = v.length === 5 && Math.min(...v) > 900 && Math.max(...v) < 1500 && out.repeatPct < 12 && out.sameSeedSame;
  console.log(ok ? 'PASSED: all plays used evenly, few back-to-back repeats, same seed gives same calls' : 'FAILED'); await b.close(); process.exit(ok ? 0 : 1);
})();
