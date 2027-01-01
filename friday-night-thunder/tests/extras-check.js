/* Friday Night Thunder: playbook, flip, wide view, switching and special powers check.
   Needs a local web server at the repo root, then:  node friday-night-thunder/tests/extras-check.js
   1. every built-in play is well formed, and flipping a play twice gives the same play back
   2. in the huddle X flips the play that gets called; before the snap Y turns the wide view on and the snap turns it off;
      A moves a defender to the man nearest the ball
   3. special powers: Sure Hands never drops a pass, Hard to Tackle breaks more tackles, Big Hitter makes more big hits */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto((process.argv[2] || 'http://localhost:8765') + '/friday-night-thunder/'); await p.waitForTimeout(2500);
  const out = await p.evaluate(() => {
    FNT.view.draw = () => {}; FNT.toast = () => {}; const T = FNT.save.teams, bad = [], count = {};
    for (const q of FNT.BUILTIN_PLAYS) {
      const k = q.side + q.size; count[k] = (count[k] || 0) + 1;
      if (q.slots.length !== q.size) bad.push(q.name + ': ' + q.slots.length + ' players');
      if (q.side === 'off') { if (q.slots.filter(s => s.job === 'qb').length !== 1) bad.push(q.name + ': quarterbacks'); if (q.kind === 'run' && !q.slots.some(s => s.job === 'run')) bad.push(q.name + ': no runner'); if (q.kind === 'pass' && !q.slots.some(s => s.job === 'route')) bad.push(q.name + ': no routes'); if (q.slots.some(s => s.y > 0)) bad.push(q.name + ': offside'); }
      const f = FNT.flipPlay(q), ff = FNT.flipPlay(f); if (JSON.stringify(ff) !== JSON.stringify(Object.assign(JSON.parse(JSON.stringify(q)), { flipped: false }))) bad.push(q.name + ': flip twice differs');
      if (q.slots.some((s, i) => s.x !== 0 && f.slots[i].x !== -s.x)) bad.push(q.name + ': flip did not mirror');
    }
    // controls
    const key = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code })), tap = code => { key(code, true); FNT.tick(1 / 60); key(code, false); FNT.tick(1 / 60); };
    const run = n => { for (let i = 0; i < n; i++) FNT.tick(1 / 60); }, ctl = {};
    FNT.startMatch({ home: T[0], away: T[1], mode: 'arcade', quarter: 5, humans: [{ dev: 'kb', team: 0 }], seed: 3, onEnd: () => {} }); let G = FNT.G(), n = 0;
    while (!(G.phase === 'huddle' && G.sel && G.sel[0] && G.sel[0].side === 'def') && n++ < 20000) { if (n % 20 === 0) tap('Space'); else run(1); }
    ctl.reachedDefenseHuddle = G.phase === 'huddle'; run(40); tap('KeyJ'); ctl.flipOn = !!G.sel[0].flip; tap('Space'); run(60);
    ctl.flippedPlayCalled = !!(G.plays[0] && G.plays[0].flipped); ctl.presnap = G.phase === 'presnap';
    if (ctl.presnap) { tap('KeyI'); ctl.wideOn = G.pull === true; tap('Space'); const h = G.humans[0], ball = G.ball, d = q => Math.hypot(q.x - ball.x, q.z - ball.z); const best = G.players.filter(q => q.team === 0).sort((a, c) => d(a) - d(c))[0]; ctl.switchedToNearest = h.pl === best; n = 0; while (G.phase === 'presnap' && n++ < 600) run(1); ctl.wideOffAfterSnap = !G.pull; }
    FNT.endMatch();
    // powers
    const games = (pow, pos, mode) => { let drops = 0, big = 0, miss = 0, tk = 0;
      for (let g = 0; g < 3; g++) { const A = JSON.parse(JSON.stringify(T[2])), B = JSON.parse(JSON.stringify(T[3])); if (pow) A.roster.forEach(q => { if (pos.includes(q.pos)) q.pow = { [pow]: true }; });
        FNT.startMatch({ home: A, away: B, mode, quarter: 3, humans: [], seed: 40 + g, onEnd: () => {} }); const G = FNT.G(); let n = 0, last = '';
        while (G.phase !== 'final' && n++ < 400000) { FNT.tick(1 / 60); const l = G.dbg.last; if (l !== last) { last = l; if (pow === 'tank' || !pow) { if (/ on /.test(l) && G.ball.carrier && G.ball.carrier.team === 0) { tk++; if (/MISSED/.test(l)) miss++; } } }
        }
        drops += (G.dbg.drops || [0, 0])[0]; big += G.teams[0].stats.hits; FNT.endMatch(); }
      return { drops, big, missPct: Math.round(miss / Math.max(1, tk) * 100) }; };
    const base = games(null, [], 'arcade'), hands = games('hands', ['WR', 'RB', 'TE'], 'arcade'), tank = games('tank', ['QB', 'WR', 'RB', 'TE'], 'arcade'), ham = games('hammer', ['DL', 'LB', 'DB'], 'arcade');
    return { count, bad, ctl, powers: { dropsNormal: base.drops, dropsSureHands: hands.drops, tacklesMissedNormal: base.missPct, tacklesMissedHardToTackle: tank.missPct, bigHitsNormal: base.big, bigHitsBigHitter: ham.big } };
  });
  console.log(JSON.stringify(out), 'page errors:', errs.length, errs[0] || ''); const c = out.ctl, w = out.powers;
  const ok = !out.bad.length && !errs.length && c.flipOn && c.flippedPlayCalled && c.wideOn && c.wideOffAfterSnap && c.switchedToNearest && w.dropsSureHands === 0 && w.dropsNormal > 0 && w.tacklesMissedHardToTackle > w.tacklesMissedNormal + 10 && w.bigHitsBigHitter > w.bigHitsNormal * 2;
  console.log(ok ? 'PASSED: plays are well formed and flip cleanly; flip, wide view and A-switch work; the special powers do what they say' : 'FAILED'); await b.close(); process.exit(ok ? 0 : 1);
})();
