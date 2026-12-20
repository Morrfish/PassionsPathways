// node riff-rush/tools/test-chart.js
// Makes a fake song of clicks at known times and checks the notes land on them.
const C = require('../chart.js');
const sr = 44100, dur = 30, data = new Float32Array(sr * dur);
const times = [];
for (let t = 2; t < dur - 1; t += 0.5) times.push(t);
times.forEach((t, n) => {
  const f = [110, 330, 880, 2200][n % 4], s = Math.floor(t * sr);
  for (let i = 0; i < sr * 0.4; i++) data[s + i] += Math.sin(2 * Math.PI * f * i / sr) * Math.exp(-i / (sr * 0.03)) * 0.8;
});
for (let i = 0; i < data.length; i++) data[i] += (Math.random() - 0.5) * 0.002;
(async () => {
  const a = await C.analyze([data], sr);
  let found = 0, worst = 0;
  times.forEach(t => {
    const near = a.onsets.reduce((m, o) => Math.min(m, Math.abs(o[0] - t)), 9);
    if (near < 0.03) found++;
    worst = Math.max(worst, near);
  });
  console.log('onsets', a.onsets.length, 'of', times.length, 'found', found, 'worst ms', Math.round(worst * 1000), 'bpm', a.bpm);
  let fail = found < times.length || a.onsets.length > times.length + 3;
  if (a.bpm !== 120) { console.log('bpm wrong'); fail = true; }
  for (const lv of Object.keys(C.LEVELS)) {
    const notes = C.makeChart(a.onsets, lv, dur);
    const lanes = [0, 0, 0, 0];
    notes.forEach(n => lanes[n.l]++);
    console.log(lv, notes.length, 'notes, lanes', lanes.join(' '));
    if (!notes.length || notes.some(n => n.l < 0 || n.l >= C.LEVELS[lv].lanes)) fail = true;
    for (let i = 1; i < notes.length; i++) if (notes[i].t < notes[i - 1].t) fail = true;
  }
  const med = C.makeChart(a.onsets, 'medium', dur);
  if (med.filter(n => n.l === 0).length < 5 || med.filter(n => n.l === 3).length < 5) { console.log('pitch not spread over lanes'); fail = true; }
  console.log(fail ? 'FAIL' : 'PASS');
  process.exit(fail ? 1 : 0);
})();
