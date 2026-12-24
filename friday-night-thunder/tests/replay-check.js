/* Friday Night Thunder: instant replay check. Needs a local web server at the repo root, then:  node friday-night-thunder/tests/replay-check.js
   Plays the same seeded computer-vs-computer game twice, once with replays and once without. A replay must only change
   what is drawn, so both games must end with exactly the same score and stats. */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto((process.argv[2] || 'http://localhost:8765') + '/friday-night-thunder/'); await p.waitForTimeout(2500);
  const run = on => p.evaluate(async (on) => {
    const T = FNT.save.teams, draw = FNT.view.draw; FNT.save.settings.replays = on; let replays = 0, was = false;
    FNT.startMatch({ home: T[0], away: T[1], mode: 'arcade', quarter: 2, humans: [], seed: 11, onEnd: () => {} });
    const G = FNT.G(); let ticks = 0; FNT.view.draw = () => {};
    while (G.phase !== 'final' && ticks < 400000) {
      FNT.tick(1 / 30); ticks++; const now = FNT.dev.replay.on(); if (now && !was) replays++; was = now;
    }
    const out = { replays, ticks, done: G.phase === 'final', score: G.teams.map(t => t.score), stats: JSON.stringify(G.teams.map(t => t.stats)) }; FNT.endMatch(); FNT.view.draw = draw; return out;
  }, on);
  const a = await run(true), c = await run(false);
  console.log('with replays:', a.replays, 'shown, score', a.score.join('-'), '| without:', c.replays, 'shown, score', c.score.join('-'), '| page errors:', errs.length);
  const ok = a.done && c.done && a.replays > 0 && c.replays === 0 && a.stats === c.stats && a.score.join() === c.score.join() && !errs.length;
  console.log(ok ? 'PASSED: replays were shown and the game came out exactly the same with and without them' : 'FAILED'); if (errs.length) console.log(errs.slice(0, 3)); await b.close(); process.exit(ok ? 0 : 1);
})();
