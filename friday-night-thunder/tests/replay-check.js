/* Friday Night Thunder: instant replay check. Needs a local web server at the repo root, then:  node friday-night-thunder/tests/replay-check.js
   Plays the same seeded computer-vs-computer game twice, once with replays and once without. A replay must only change
   what is drawn, so both games must end with exactly the same score and stats. Then a keyboard player pauses and rewinds every
   replay: the replay clock must stop and run backwards while the game clock and score stay put, and the game must end the same. */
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
  // a player pauses and rewinds every replay; the game must still come out the same as when he leaves them alone
  const ctl = use => p.evaluate(async (use) => {
    const T = FNT.save.teams, draw = FNT.view.draw, bad = {}, note = k => bad[k] = (bad[k] || 0) + 1, key = (t, c) => dispatchEvent(new KeyboardEvent(t, { code: c })); FNT.save.settings.replays = true;
    FNT.startMatch({ home: T[2], away: T[3], mode: 'arcade', quarter: 2, humans: [{ dev: 'kb', team: 0 }], seed: 23, onEnd: () => {} });
    const G = FNT.G(); let ticks = 0, n = 0, at = 0, gt = 0, sc = '', paused = 0, rewound = 0, m = 0; FNT.view.draw = () => {};
    while (G.phase !== 'final' && ticks < 600000) {
      const on = FNT.dev.replay.on(), score = G.teams.map(t => t.score).join();
      if (on && use) { n++; if (n === 1) { gt = G.t; sc = score; } if (n === 5) key('keydown', 'KeyJ'); if (n === 7) key('keyup', 'KeyJ'); if (n === 10) at = FNT.dev.replay.at(); if (n === 20) { if (FNT.dev.replay.at() === at) paused++; key('keydown', 'ArrowLeft'); } if (n === 40) { if (FNT.dev.replay.at() < at) rewound++; key('keyup', 'ArrowLeft'); } if (n === 45) key('keydown', 'KeyJ'); if (n === 47) key('keyup', 'KeyJ');
        if (G.t !== gt) note('game clock moved during a replay'); if (score !== sc) note('score changed during a replay'); } else if (!on) { n = 0; key(m++ % 12 < 6 ? 'keydown' : 'keyup', 'Space'); }      // outside replays he just mashes A, the same way in both runs
      FNT.tick(1 / 30); ticks++;
    }
    const out = { done: G.phase === 'final', paused, rewound, bad, score: G.teams.map(t => t.score).join('-'), stats: JSON.stringify(G.teams.map(t => t.stats)) }; FNT.endMatch(); FNT.view.draw = draw; return out;
  }, use);
  const u = await ctl(true), v = await ctl(false);
  console.log('pause and rewind: paused', u.paused, 'rewound', u.rewound, 'score', u.score, '| left alone: score', v.score, JSON.stringify(u.bad));
  const ok2 = u.done && v.done && u.paused > 0 && u.rewound > 0 && u.paused === u.rewound && !Object.keys(u.bad).length && u.score === v.score && u.stats === v.stats;
  const a = await run(true), c = await run(false);
  console.log('with replays:', a.replays, 'shown, score', a.score.join('-'), '| without:', c.replays, 'shown, score', c.score.join('-'), '| page errors:', errs.length);
  const ok = a.done && c.done && a.replays > 0 && c.replays === 0 && a.stats === c.stats && a.score.join() === c.score.join() && !errs.length && ok2;
  console.log(ok ? 'PASSED: replays were shown and the game came out exactly the same with and without them' : 'FAILED'); if (errs.length) console.log(errs.slice(0, 3)); await b.close(); process.exit(ok ? 0 : 1);
})();
