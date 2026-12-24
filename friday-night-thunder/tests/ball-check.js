/* Friday Night Thunder: ball and score check. Needs a local web server at the repo root, then:  node friday-night-thunder/tests/ball-check.js
   Plays four seeded computer-vs-computer games and checks on every tick that: no more than one player holds the ball,
   a held ball always has a holder, the score only ever changes by 1, 2, 3 or 6, and never while teams are in the huddle or lined up. */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto((process.argv[2] || 'http://localhost:8765') + '/friday-night-thunder/'); await p.waitForTimeout(2500);
  const out = await p.evaluate(() => {
    FNT.view.draw = () => {}; const T = FNT.save.teams, bad = {}, note = k => bad[k] = (bad[k] || 0) + 1; let ticks = 0, scores = 0;
    for (let g = 0; g < 4; g++) {
      FNT.startMatch({ home: T[g * 2], away: T[g * 2 + 1], mode: g % 2 ? 'classic' : 'arcade', quarter: 2, humans: [], seed: 20 + g, onEnd: () => {} }); const G = FNT.G(); let last = [0, 0], n = 0;
      while (G.phase !== 'final' && n < 300000) {
        const dt = [1 / 30, 1 / 60, 1 / 144][n % 3]; FNT.tick(dt); n++;
        const holders = G.players.filter(q => q.hasBall).length; if (holders > 1) note('two holders');
        if (G.ball.state === 'held' && (!G.ball.carrier || G.players.indexOf(G.ball.carrier) < 0)) note('held ball with no holder');
        G.teams.forEach((t, i) => { const d = t.score - last[i]; if (d) { scores++; if ([1, 2, 3, 6].indexOf(d) < 0) note('score jumped by ' + d); if (G.phase === 'huddle' || G.phase === 'presnap') note('score changed in ' + G.phase); last[i] = t.score; } });
      }
      if (G.phase !== 'final') note('game did not finish'); ticks += n; FNT.endMatch();
    }
    return { ticks, scores, bad };
  });
  console.log(JSON.stringify(out), 'page errors:', errs.length); const ok = !Object.keys(out.bad).length && !errs.length;
  console.log(ok ? 'PASSED: one ball holder at most, and every score change was a legal amount at a legal time' : 'FAILED'); await b.close(); process.exit(ok ? 0 : 1);
})();
