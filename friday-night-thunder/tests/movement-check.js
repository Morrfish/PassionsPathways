/* Friday Night Thunder: movement checks. Run a local web server at the repo root, then:  node friday-night-thunder/tests/movement-check.js
   Measures, for one player at three frame rates and three sets of ratings: time to reach 90% of top speed,
   yards covered in the first second, and time to fully reverse direction from a sprint. */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); await p.goto((process.argv[2] || 'http://localhost:8765') + '/friday-night-thunder/'); await p.waitForTimeout(2500);
  const out = await p.evaluate(() => {
    FNT.view.draw = () => {}; const T = FNT.save.teams, rows = [];
    FNT.startMatch({ noIntro: true, home: T[0], away: T[1], mode: 'classic', quarter: 4, humans: [], seed: 5, onEnd: () => {} });
    const G = FNT.G(), pl = G.players[0]; G.players.length = 1; pl.ctrl = {};
    for (const [name, st] of [['slow lineman', { spd: 48, str: 85, agi: 45 }], ['average', { spd: 70, str: 65, agi: 65 }], ['fast back', { spd: 92, str: 60, agi: 92 }]]) for (const fps of [30, 60, 120]) {
      Object.assign(pl.d.stats, st); FNT.dev.effStats(pl); const dt = 1 / fps; pl.x = 0; pl.z = 0; pl.vx = pl.vz = 0; pl.state = 'norm'; pl.wantX = 0; pl.wantZ = 1;
      let t = 0, t90 = null, y1 = null; while (t < 2) { FNT.dev.movePlayers(dt); t += dt; if (t90 == null && pl.vz >= pl.maxV * .9) t90 = t; if (y1 == null && t >= 1 - 1e-9) y1 = pl.z; }
      pl.wantZ = -1; let tr = 0; while (pl.vz > -pl.maxV * .9 && tr < 3) { FNT.dev.movePlayers(dt); tr += dt; }
      rows.push({ name, fps, top: +pl.maxV.toFixed(2), to90: +t90.toFixed(3), yardsIn1s: +y1.toFixed(2), reverse: +tr.toFixed(3) });
    }
    FNT.endMatch(); return rows;
  });
  console.table(out);
  let bad = 0; for (let i = 0; i < out.length; i += 3) { const a = out[i], c = out[i + 2]; if (Math.abs(a.yardsIn1s - c.yardsIn1s) > .25 || Math.abs(a.reverse - c.reverse) > .07) { bad++; console.log('FRAME RATE CHANGES THE RESULT for', a.name); } }
  if (!(out[0].to90 > out[6].to90 && out[0].reverse > out[6].reverse)) { bad++; console.log('RATINGS DO NOT MATTER'); }
  console.log(bad ? 'FAILED' : 'PASSED: same result at 30, 60 and 120 frames a second; better ratings start and cut faster'); await b.close(); process.exit(bad ? 1 : 0);
})();
