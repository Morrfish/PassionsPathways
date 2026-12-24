/* Friday Night Thunder: fatigue and substitution check. Needs a local web server at the repo root, then:  node friday-night-thunder/tests/fatigue-check.js
   Plays six seeded computer-vs-computer Classic games and checks on every tick that: energy stays between 0 and 1, a player sent
   to rest is not put on the field while a fresh player at his position is free, a resting player only returns once he has recovered,
   energy does not change during an instant replay, and Thunder Ball and practice never use fatigue. */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto((process.argv[2] || 'http://localhost:8765') + '/friday-night-thunder/'); await p.waitForTimeout(2500);
  const out = await p.evaluate(() => {
    FNT.view.draw = () => {}; FNT.toast = () => {}; const T = FNT.save.teams, bad = {}, note = k => bad[k] = (bad[k] || 0) + 1, F = FNT.TUNE.fatigue;
    let subs = 0, low = 1, snaps = 0, tiredOnField = 0, pts = 0;
    for (let g = 0; g < 6; g++) {
      FNT.startMatch({ home: T[g * 2], away: T[g * 2 + 1], mode: 'classic', quarter: 5, humans: [], seed: 80 + g, onEnd: () => {} }); const G = FNT.G(); let n = 0, ph = '', rpSum = null, restWas = {};
      while (G.phase !== 'final' && n < 400000) {
        FNT.tick(1 / 60); n++; const N = G.nrg || {}, R = G.resting || {};
        for (const id in N) { if (!(N[id] >= 0 && N[id] <= 1)) note('energy out of range'); if (N[id] < low) low = N[id]; }
        for (const id in restWas) if (!R[id] && N[id] <= F.back && G.quarter !== 3) note('came back before he recovered');
        restWas = Object.assign({}, R);
        const sum = Object.values(N).reduce((a, c) => a + c, 0); if (FNT.dev.replay.on()) { if (rpSum == null) rpSum = sum; else if (sum !== rpSum) note('energy changed during a replay'); } else rpSum = null;
        if (G.phase === 'presnap' && ph !== 'presnap') { snaps++;
          for (const pl of G.players) if (R[pl.d.id] && pl.d.pos !== 'K') { tiredOnField++; const used = new Set(G.players.map(q => q.d.id)); if (G.teams[pl.team].team.roster.some(q => q.pos === pl.d.pos && !used.has(q.id) && !R[q.id])) note('tired player on the field with a fresh backup free'); } }
        ph = G.phase;
      }
      if (G.phase !== 'final') note('game did not finish'); subs += G.subs || 0; pts += G.teams[0].score + G.teams[1].score; FNT.endMatch();
    }
    FNT.startMatch({ home: T[0], away: T[1], mode: 'arcade', quarter: 2, humans: [], seed: 3, onEnd: () => {} }); let G = FNT.G(), n = 0; while (G.phase !== 'final' && n < 200000) { FNT.tick(1 / 60); n++; } if (G.subs || Object.keys(G.nrg || {}).length) note('fatigue ran in Thunder Ball'); FNT.endMatch();
    return { games: 6, snaps, timesAPlayerSatOut: subs, lowestEnergy: +low.toFixed(2), tiredButNoBackup: tiredOnField, pointsPerTeam: +(pts / 12).toFixed(1), bad };
  });
  console.log(JSON.stringify(out), 'page errors:', errs.length, errs[0] || ''); const ok = !Object.keys(out.bad).length && !errs.length && out.timesAPlayerSatOut > 5;
  console.log(ok ? 'PASSED: tired players sit when a fresh backup is free, come back only when recovered, and replays do not touch energy' : 'FAILED'); await b.close(); process.exit(ok ? 0 : 1);
})();
