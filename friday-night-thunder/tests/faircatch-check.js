/* Friday Night Thunder: fair catch check. Needs a local web server at the repo root, then:  node friday-night-thunder/tests/faircatch-check.js
   1. A keyboard player returning the opening kickoff presses the fair catch button while the ball is in the air.
   2. Six seeded computer-vs-computer Classic games, where the computer returner calls its own fair catches. The computer only
      waves when a tackler is close, which is rare, so this check widens that distance to make it happen often.
   Each fair catch must end the play at once with no runner, and the receiving team must start first-and-ten on the catch spot. */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto((process.argv[2] || 'http://localhost:8765') + '/friday-night-thunder/'); await p.waitForTimeout(2500);
  const out = await p.evaluate(() => {
    FNT.view.draw = () => {}; const T = FNT.save.teams, bad = {}, note = k => bad[k] = (bad[k] || 0) + 1; let fairs = 0, returns = 0, human = 0, halves = 0;
    const key = (t, c) => dispatchEvent(new KeyboardEvent(t, { code: c }));
    const watch = (G, press) => {                                     // run one game, checking every fair catch
      let n = 0, pend = null;
      while (G.phase !== 'final' && n < 400000) {
        const was = G.fairs || 0, st = G.ball.state; if (press && st === 'kick' && G.ball.kind !== 'fg') key(n % 4 < 2 ? 'keydown' : 'keyup', 'KeyK');
        if (press && st === 'kick' && G.returner) { G.returner.x = G.ball.tx; G.returner.z = G.ball.tz; }      // stand the player under the ball
        FNT.tick(1 / 60); n++;
        if (st === 'kick' && G.ball.state === 'held' && G.ball.kind !== 'fg') returns++;
        if ((G.fairs || 0) > was) { fairs++; if (press) human++; if (G.ball.carrier) note('a runner after a fair catch'); if (G.phase !== 'dead') note('play kept going');
          pend = { team: 1 - G.ball.kickTeam, z: G.result.z, note: G.result.note, q: G.quarter }; }
        if (pend && (G.quarter !== pend.q || G.phase === 'kick')) { halves++; pend = null; }      // the half ended on the fair catch: the next play is a kickoff
        if (pend && G.phase === 'huddle') { if (G.poss !== pend.team) note('wrong team got the ball'); if (Math.abs(G.los - pend.z) > .01) note('wrong spot'); if (G.down !== 1) note('not first down'); pend = null; if (press) return; }
      }
      if (G.phase !== 'final' && !press) note('game did not finish');
    };
    for (const mode of ['classic', 'arcade']) { FNT.startMatch({ home: T[0], away: T[1], mode, quarter: 2, humans: [{ dev: 'kb', team: 0 }], seed: 5, onEnd: () => {} }); watch(FNT.G(), true); key('keyup', 'KeyK'); FNT.endMatch(); }
    FNT.TUNE.fair.near = 22;
    for (let g = 0; g < 6; g++) { FNT.startMatch({ home: T[g * 2], away: T[g * 2 + 1], mode: 'classic', quarter: 5, humans: [], seed: 40 + g, onEnd: () => {} }); watch(FNT.G(), false); FNT.endMatch(); }
    return { fairCatches: fairs, byThePlayer: human, endedAHalf: halves, returns, bad };
  });
  console.log(JSON.stringify(out), 'page errors:', errs.length, errs[0] || ''); const ok = !Object.keys(out.bad).length && !errs.length && out.byThePlayer === 2 && out.fairCatches > 2 && out.returns > 5;
  console.log(ok ? 'PASSED: fair catches end the play on the spot and give the receiving team first down there; returns still happen' : 'FAILED'); await b.close(); process.exit(ok ? 0 : 1);
})();
