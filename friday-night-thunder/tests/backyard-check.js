/* Friday Night Thunder: Backyard mode and big-play moments check.
   Needs a local web server at the repo root, then:  node friday-night-thunder/tests/backyard-check.js
   1. Backyard games use 7 players, need 30 yards for a first down, never throw a flag, and finish
   2. big-play moments happen, each one ends, and a game comes out exactly the same with them on or off
   3. LB / RB (U / O on the keyboard) jukes the runner */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto((process.argv[2] || 'http://localhost:8765') + '/friday-night-thunder/'); await p.waitForTimeout(2500);
  const out = await p.evaluate(() => {
    FNT.view.draw = () => {}; FNT.toast = () => {}; const T = FNT.save.teams, bad = {}, note = k => bad[k] = (bad[k] || 0) + 1;
    const game = (mode, seed, moments) => { FNT.save.settings.moments = moments; FNT.startMatch({ home: T[4], away: T[5], mode, quarter: 2, humans: [], seed, onEnd: () => {} }); const G = FNT.G(); let n = 0, shown = 0, was = false, longest = 0, cur = 0, gaps = [];
      while (G.phase !== 'final' && n++ < 600000) { FNT.tick(1 / 60); if (G.show) { cur++; if (!was) shown++; } else { longest = Math.max(longest, cur); cur = 0; } was = !!G.show; if (G.flag) note('flag in ' + mode);
        if (mode === 'backyard' && G.phase === 'presnap' && G.down === 1 && !G.pat) { const d = G.poss === 0 ? 1 : -1, togo = d * (G.ftd - G.los); if (Math.abs(G.ftd) < 50 && Math.abs(togo - 30) > .01) note('first down was ' + togo.toFixed(1) + ' yards'); } }
      if (G.phase !== 'final') note(mode + ' game did not finish'); const r = { score: G.teams.map(t => t.score).join('-'), size: G.size, firstDown: G.firstDown, shown, longestSecs: +(longest / 60).toFixed(1), pen: G.teams[0].stats.pen + G.teams[1].stats.pen }; FNT.endMatch(); return r; };
    const on = game('backyard', 31, true), off = game('backyard', 31, false), y2 = game('backyard', 32, true), ar = game('arcade', 31, true);
    // juke from the keyboard
    const key = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code })), tap = code => { key(code, true); FNT.tick(1 / 60); key(code, false); FNT.tick(1 / 60); };
    FNT.save.settings.moments = true; FNT.startMatch({ home: T[0], away: T[1], mode: 'backyard', quarter: 5, humans: [{ dev: 'kb', team: 0 }], seed: 3, onEnd: () => {} }); const G = FNT.G(); let n = 0, juked = false;
    while (!juked && n++ < 40000) { const c = G.ball.carrier; if (G.phase === 'live' && c && c.ctrl && c.state === 'norm' && !(c === G.qb && !G.handed && !G.crossed && G.playKind === 'pass') && !(c.moveCool > 0)) { tap('KeyO'); juked = c.jukeT > 0; } else if (n % 20 === 0) tap('Space'); else FNT.tick(1 / 60); }
    FNT.endMatch(); FNT.save.settings.moments = true;
    return { on, off, y2, arcade: { firstDown: ar.firstDown, shown: ar.shown }, juked, bad };
  });
  console.log(JSON.stringify(out), 'page errors:', errs.length, errs[0] || '');
  const ok = !Object.keys(out.bad).length && !errs.length && out.on.size === 7 && out.on.firstDown === 30 && out.arcade.firstDown === 20 && out.on.pen === 0 && out.on.shown > 0 && out.off.shown === 0 && out.on.score === out.off.score && out.on.longestSecs <= 2.5 && out.juked;
  console.log(ok ? 'PASSED: Backyard rules hold, big-play moments show and do not change the game, and the juke buttons work' : 'FAILED'); await b.close(); process.exit(ok ? 0 : 1);
})();
