/* Friday Night Thunder: option play check. Needs a local web server at the repo root, then:  node friday-night-thunder/tests/option-check.js
   Makes the computer call nothing but option plays for four seeded games (two of each style) and checks that the quarterback
   both keeps and pitches, that every pitch goes to a back who is level with or behind him, that there is never more than one
   ball holder, and that the games finish. It also reports how many yards the option gains. */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto((process.argv[2] || 'http://localhost:8765') + '/friday-night-thunder/'); await p.waitForTimeout(2500);
  const out = await p.evaluate(() => {
    FNT.view.draw = () => {}; FNT.toast = () => {}; const T = FNT.save.teams, bad = {}, note = k => bad[k] = (bad[k] || 0) + 1, real = FNT.teamPlays;
    FNT.teamPlays = (t, side, size) => { const l = real(t, side, size); return side === 'off' ? l.filter(q => q.opt) : l; };
    let pitches = 0, keeps = 0, rush = 0, att = 0, pts = 0, names = {};
    for (let g = 0; g < 4; g++) {
      FNT.startMatch({ home: T[g * 2], away: T[g * 2 + 1], mode: g % 2 ? 'classic' : 'arcade', quarter: 3, humans: [], seed: 120 + g, onEnd: () => {} }); const G = FNT.G(); let n = 0, was = 0, qz = 0;
      while (G.phase !== 'final' && n < 400000) {
        if (G.qb) qz = G.qb.z; FNT.tick(1 / 60); n++;
        if (G.players.filter(q => q.hasBall).length > 1) note('two ball holders');
        if ((G.pitches || 0) > was) { was = G.pitches; const c = G.ball.carrier, d = G.offAtSnap === 0 ? 1 : -1; if (!c || c === G.qb) note('pitch did not reach the back'); else { if (d * (c.z - G.qb.z) > .6) note('forward pitch'); if (d * (G.qb.z - G.los) > .6) note('pitch after crossing the line'); } }
        if (G.phase === 'presnap' && G.plays[G.poss] && G.plays[G.poss].opt) names[G.plays[G.poss].name] = 1;
      }
      if (G.phase !== 'final') note('game did not finish'); pitches += G.pitches || 0; keeps += G.keeps || 0;
      for (const t of G.teams) { rush += t.stats.rush; pts += t.score; } for (const id in G.pstats) att += G.pstats[id].rAtt || 0; FNT.endMatch();
    }
    FNT.teamPlays = real;
    return { plays: Object.keys(names), pitches, keeps, rushes: att, yardsPerRush: +(rush / Math.max(1, att)).toFixed(2), pointsPerTeam: +(pts / 8).toFixed(1), bad };
  });
  console.log(JSON.stringify(out), 'page errors:', errs.length, errs[0] || ''); const ok = !Object.keys(out.bad).length && !errs.length && out.pitches > 10 && out.keeps > 10 && out.plays.length === 4;
  console.log(ok ? 'PASSED: the quarterback keeps and pitches, every pitch is legal, and one player holds the ball at a time' : 'FAILED'); await b.close(); process.exit(ok ? 0 : 1);
})();
