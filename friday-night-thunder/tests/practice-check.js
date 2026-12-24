/* Friday Night Thunder: practice mode check. Needs a local web server at the repo root, then:  node friday-night-thunder/tests/practice-check.js
   Runs 40 practice plays with a keyboard player mashing the A button (offense, then defense from another spot, in both
   game styles) and checks that every play comes back to the same spot on first down with the same play highlighted,
   and that practice never keeps score, runs the clock, kicks off or ends. */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto((process.argv[2] || 'http://localhost:8765') + '/friday-night-thunder/'); await p.waitForTimeout(2500);
  const out = await p.evaluate(() => {
    FNT.view.draw = () => {}; const T = FNT.save.teams, bad = {}, note = k => bad[k] = (bad[k] || 0) + 1; let plays = 0, kinds = {};
    const key = (t, c) => dispatchEvent(new KeyboardEvent(t, { code: c }));
    for (const mode of ['arcade', 'classic']) {
      FNT.startMatch({ home: T[0], away: T[1], mode, quarter: 2, humans: [{ dev: 'kb', team: 0 }], seed: 7, practice: { side: 'off', spot: 20 }, onEnd: () => note('game ended') });
      const G = FNT.G(), d = t => t === 0 ? 1 : -1;
      for (let i = 0; i < 20; i++) {
        if (i === 10) FNT.practiceSet('side', 'def'); if (i === 12) FNT.practiceSet('spot', 80);
        const P = G.practice, want = P.side === 'off' ? 0 : 1, los = (P.spot - 50) * d(want);
        if (G.phase !== 'huddle') note('not in the huddle'); if (G.poss !== want) note('wrong team has the ball'); if (Math.abs(G.los - los) > .01) note('wrong spot');
        if (G.down !== 1) note('not first down'); if (G.teams[0].score || G.teams[1].score) note('score kept'); if (G.clock !== G.qLen || G.quarter !== 1) note('clock moved');
        const s = G.sel[0], pick = i < 10 ? (i * 3) % s.list.length : i % s.list.length;
        if (i && i !== 10 && s.cur !== G.lastPick) note('play not remembered'); G.lastPick = pick;
        for (let n = 0; n < 30; n++) FNT.tick(1 / 60);                       // the huddle ignores A for the first moments
        FNT.choosePlay(0, pick); kinds[s.list[pick].kind || s.list[pick].name] = 1; let n = 0, live = false;
        while (n < 6000) { key(n % 12 < 6 ? 'keydown' : 'keyup', 'Space'); FNT.tick(1 / 60); n++; if (G.phase === 'live' || G.phase === 'meter') live = true; if (G.phase === 'kick') note('kicked off'); if (G.phase === 'final') note('game ended'); if (live && G.phase === 'huddle') break; }
        key('keyup', 'Space'); if (!live || G.phase !== 'huddle') note('play did not finish'); plays++;
      }
      FNT.endMatch();
    }
    return { plays, kinds: Object.keys(kinds), bad };
  });
  console.log(JSON.stringify(out), 'page errors:', errs.length, errs[0] || ''); const ok = !Object.keys(out.bad).length && !errs.length;
  console.log(ok ? 'PASSED: every practice play came back to the same spot, first down, same play, no score and no clock' : 'FAILED'); await b.close(); process.exit(ok ? 0 : 1);
})();
