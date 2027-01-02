/* Friday Night Thunder: Backyard mode and big-play moments check.
   Needs a local web server at the repo root, then:  node friday-night-thunder/tests/backyard-check.js
   1. Backyard games use 7 players, need 30 yards for a first down, never throw a flag, and finish
   2. big-play moments happen, each one ends, and a game comes out exactly the same with them on or off
   3. LB / RB (U / O on the keyboard) jukes the runner, and the juke moves him well over a yard sideways
   4. on the walled fields (alley, court) nobody goes out of bounds at the sideline, and runners jump off the wall
   5. every touchdown scorer gets a celebration from the library
   6. runners truck tacklers, and every turnover's camera swing (a beat of slow motion) ends */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto((process.argv[2] || 'http://localhost:8765') + '/friday-night-thunder/'); await p.waitForTimeout(2500);
  const out = await p.evaluate(() => {
    FNT.view.draw = () => {}; FNT.toast = () => {}; const T = FNT.save.teams, bad = {}, note = k => bad[k] = (bad[k] || 0) + 1;
    const ids = FNT.CELEBS.map(c => c[0]); const game = (mode, seed, moments, yardKind) => { FNT.save.settings.moments = moments; FNT.startMatch({ home: T[4], away: T[5], mode, yardKind: yardKind || 'yard', quarter: 2, humans: [], seed, onEnd: () => {} }); const G = FNT.G(); let n = 0, shown = 0, was = false, longest = 0, cur = 0, gaps = [];
      while (G.phase !== 'final' && n++ < 600000) { FNT.tick(1 / 60); if (G.show) { cur++; if (!was) shown++; } else { longest = Math.max(longest, cur); cur = 0; } was = !!G.show; if (G.flag) note('flag in ' + mode); if (G.flip && G.flip.t > 1) note('camera swing did not end'); if (G.wall && G.result && G.result.oob && Math.abs(G.result.x) > 26) note('out of bounds at a wall'); if (G.wall && G.phase === 'live') for (const q of G.players) if ((G.wall[0] && q.x < -26.67) || (G.wall[1] && q.x > 26.67)) note('player past the wall');
        if (G.scorer && G.scorer.state === 'celeb' && !ids.includes(G.scorer.celebA)) note('scorer without a celebration');
        if (mode === 'backyard' && G.phase === 'presnap' && G.down === 1 && !G.pat) { const d = G.poss === 0 ? 1 : -1, togo = d * (G.ftd - G.los); if (Math.abs(G.ftd) < 50 && Math.abs(togo - 30) > .01) note('first down was ' + togo.toFixed(1) + ' yards'); } }
      if (G.phase !== 'final') note(mode + ' game did not finish'); const r = { score: G.teams.map(t => t.score).join('-'), size: G.size, firstDown: G.firstDown, shown, longestSecs: +(longest / 60).toFixed(1), pen: G.teams[0].stats.pen + G.teams[1].stats.pen, leaps: G.leaps || 0, tds: G.tds || 0, trucks: G.trucks || 0, flips: G.flips || 0, flipOpen: !!G.flip }; FNT.endMatch(); return r; };
    const on = game('backyard', 31, true), off = game('backyard', 31, false), y2 = game('backyard', 32, true), ar = game('arcade', 31, true), alley = game('backyard', 33, true, 'alley'), court = game('backyard', 34, true, 'court'), school = game('backyard', 35, true, 'school');
    // juke from the keyboard
    const key = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code })), tap = code => { key(code, true); FNT.tick(1 / 60); key(code, false); FNT.tick(1 / 60); };
    FNT.save.settings.moments = true; FNT.startMatch({ home: T[0], away: T[1], mode: 'backyard', quarter: 5, humans: [{ dev: 'kb', team: 0 }], seed: 3, onEnd: () => {} }); const G = FNT.G(); let n = 0, juked = false, slide = 0;
    while (!juked && n++ < 40000) { const c = G.ball.carrier; if (G.phase === 'live' && c && c.ctrl && c.state === 'norm' && !(c === G.qb && !G.handed && !G.crossed && G.playKind === 'pass') && !(c.moveCool > 0)) { const x0 = c.x, z0 = c.z, f = c.face; tap('KeyO'); juked = c.jukeT > 0; if (juked) { for (let i = 0; i < 24; i++) FNT.tick(1 / 60); slide = Math.abs((c.x - x0) * Math.cos(f) - (c.z - z0) * Math.sin(f)); } } else if (n % 20 === 0) tap('Space'); else FNT.tick(1 / 60); }
    // truck from the keyboard: a strong runner flicks up (H while holding W) with a weak tackler right in front of him
    let trucked = false; n = 0; key('KeyW', true);
    while (!trucked && n++ < 60000) { const c = G.ball.carrier; if (G.phase === 'final') break; if (G.phase === 'live' && c && c.ctrl && c.state === 'norm' && !(c.moveCool > 0)) { c.st.str = 110; tap('KeyH'); if (c.state === 'truck') { const d = G.players.filter(q => q.team !== c.team && q.state !== 'down')[0]; d.st.str = 20; d.cool = 0; d.x = c.x + Math.sin(c.face) * 1.2; d.z = c.z + Math.cos(c.face) * 1.2; const t0 = G.trucks || 0; for (let i = 0; i < 12; i++) FNT.tick(1 / 60); trucked = (G.trucks || 0) > t0 && d.state === 'down'; } } else if (n % 20 === 0) tap('Space'); else FNT.tick(1 / 60); }
    key('KeyW', false);
    FNT.endMatch(); FNT.save.settings.moments = true;
    return { on, off, y2, arcade: { firstDown: ar.firstDown, shown: ar.shown }, alley, court, school, trucked, juked, slide: +slide.toFixed(2), celebs: ids.length, bad };
  });
  console.log(JSON.stringify(out), 'page errors:', errs.length, errs[0] || '');
  const ok = !Object.keys(out.bad).length && !errs.length && out.on.size === 7 && out.on.firstDown === 30 && out.arcade.firstDown === 20 && out.on.pen === 0 && out.on.shown > 0 && out.off.shown === 0 && out.on.score === out.off.score && out.on.longestSecs <= 2.5 && out.juked && out.slide > 1.2 && out.alley.leaps + out.court.leaps + out.school.leaps > 0 && out.celebs >= 12 && out.on.tds > 0 && out.trucked && [out.on, out.y2, out.alley, out.court, out.school].reduce((a, g) => a + g.flips, 0) > 0;
  console.log(ok ? 'PASSED: Backyard rules hold, big-play moments show and do not change the game, the juke moves the runner, walls keep everyone in, runners jump off them, and scorers celebrate' : 'FAILED'); await b.close(); process.exit(ok ? 0 : 1);
})();
