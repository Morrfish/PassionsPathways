/* Robot Code Arcade completion certificate: what counts as "finished", and drawing the certificate.
   Code Claw: every prize in js/prizes.js. Crane Crew: all 15 jobs (Free Build has no goal, so it is not counted).
   Rover Run: all 22 missions. Change the numbers in NEED if missions are added. */
(function () {
  'use strict';
  const NEED = { prizes: (window.PRIZES || []).length || 40, crane: 15, rover: 22 };

  function status(summary) {
    const claw = { have: summary.prizes, need: NEED.prizes }, crane = { have: summary.craneDone, need: NEED.crane }, rover = { have: summary.roverDone, need: NEED.rover };
    [claw, crane, rover].forEach(g => { g.done = g.have >= g.need; });
    return { claw, crane, rover, all: claw.done && crane.done && rover.done, count: [claw, crane, rover].filter(g => g.done).length };
  }

  const C = { paper: '#FBF7EE', ink: '#14172E', soft: '#4A5068', pink: '#C72C74', gold: '#B8860B', goldLight: '#E9C46A', panel: '#F2ECDD' };
  const SERIF = 'Georgia, "Times New Roman", serif', SANS = '"Segoe UI", Roboto, Arial, sans-serif';
  const EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

  function wrap(g, text, x, y, maxW, lineH) {
    const words = text.split(' '); let line = '', lines = [];
    words.forEach(w => { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line);
    lines.forEach((l, i) => g.fillText(l, x, y + i * lineH));
    return lines.length;
  }
  function fit(g, text, font, size, maxW) { // shrink a long name until it fits
    let s = size; do { g.font = font.replace('#', s); s -= 4; } while (g.measureText(text).width > maxW && s > 30);
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  // stats: { prizes, craneDone, craneStars, roverDone, roverStars }
  function draw(name, stats, date) {
    const W = 1650, H = 1275; // US Letter, landscape, at 150 dpi
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    g.fillStyle = C.paper; g.fillRect(0, 0, W, H);
    // borders
    g.strokeStyle = C.ink; g.lineWidth = 22; g.strokeRect(40, 40, W - 80, H - 80);
    g.strokeStyle = C.gold; g.lineWidth = 4; g.strokeRect(72, 72, W - 144, H - 144);
    g.strokeStyle = C.goldLight; g.lineWidth = 2; g.strokeRect(84, 84, W - 168, H - 168);
    // corner gears
    [[110, 110], [W - 110, 110], [110, H - 110], [W - 110, H - 110]].forEach(([x, y]) => {
      g.save(); g.translate(x, y); g.fillStyle = C.gold;
      for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillRect(-6, -30, 12, 14); }
      g.beginPath(); g.arc(0, 0, 20, 0, Math.PI * 2); g.fill();
      g.fillStyle = C.paper; g.beginPath(); g.arc(0, 0, 8, 0, Math.PI * 2); g.fill(); g.restore();
    });
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.font = '88px ' + EMOJI; g.fillText('🤖', W / 2, 205);
    g.fillStyle = C.pink; g.font = 'bold 30px ' + SANS;
    g.letterSpacing = '8px'; g.fillText('CERTIFICATE OF COMPLETION', W / 2, 268); g.letterSpacing = '0px';
    g.fillStyle = C.ink; g.font = 'bold 84px ' + SERIF; g.fillText('Robot Code Arcade', W / 2, 365);
    g.fillStyle = C.soft; g.font = 'italic 32px ' + SERIF; g.fillText('This certifies that', W / 2, 438);
    g.fillStyle = C.ink; fit(g, name, 'italic bold #px ' + SERIF, 92, 1100); g.fillText(name, W / 2, 545);
    g.strokeStyle = C.gold; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2 - 430, 572); g.lineTo(W / 2 + 430, 572); g.stroke();
    g.fillStyle = C.soft; g.font = '30px ' + SANS;
    wrap(g, 'wrote the code to program a claw machine, a construction crane and a Mars rover, and finished every challenge in the Robot Code Arcade.', W / 2, 628, 1120, 42);
    // three game badges
    const games = [
      ['🕹️', 'Code Claw', 'all ' + stats.prizes + ' prizes collected'],
      ['🏗️', 'Crane Crew', stats.craneDone + ' jobs · ' + stats.craneStars + ' ★'],
      ['🚀', 'Rover Run', stats.roverDone + ' missions · ' + stats.roverStars + ' ★']
    ];
    const bw = 380, gap = 44, bx0 = (W - (3 * bw + 2 * gap)) / 2, by = 730, bh = 200;
    games.forEach(([em, title, line], i) => {
      const x = bx0 + i * (bw + gap);
      g.fillStyle = C.panel; roundRect(g, x, by, bw, bh, 22); g.fill();
      g.strokeStyle = C.goldLight; g.lineWidth = 3; roundRect(g, x, by, bw, bh, 22); g.stroke();
      g.font = '60px ' + EMOJI; g.fillStyle = C.ink; g.fillText(em, x + bw / 2, by + 78);
      g.font = 'bold 34px ' + SANS; g.fillText(title, x + bw / 2, by + 128);
      g.font = '27px ' + SANS; g.fillStyle = C.soft; g.fillText(line, x + bw / 2, by + 170);
    });
    // date and signature lines
    const ly = 1080;
    g.strokeStyle = C.ink; g.lineWidth = 2;
    [[330, date], [W - 330, '']].forEach(([cx, txt]) => {
      g.beginPath(); g.moveTo(cx - 230, ly); g.lineTo(cx + 230, ly); g.stroke();
      if (txt) { g.fillStyle = C.ink; g.font = '30px ' + SANS; g.fillText(txt, cx, ly - 16); }
    });
    g.fillStyle = C.soft; g.font = '24px ' + SANS;
    g.fillText('Date', 330, ly + 36); g.fillText('Teacher signature', W - 330, ly + 36);
    // seal
    g.save(); g.translate(W / 2, ly - 10);
    g.fillStyle = C.gold; g.beginPath();
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 70 : 82; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.closePath(); g.fill();
    g.fillStyle = C.goldLight; g.beginPath(); g.arc(0, 0, 58, 0, Math.PI * 2); g.fill();
    g.fillStyle = C.ink; g.font = 'bold 22px ' + SANS; g.fillText('ROBOT', 0, -10); g.fillText('CODER', 0, 18);
    g.font = '20px ' + SANS; g.fillText('★ ★ ★', 0, 42);
    g.restore();
    return cv;
  }

  function download(cv, fileName) {
    cv.toBlob(blob => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = fileName;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    }, 'image/png');
  }

  window.RACert = { NEED, status, draw, download };
})();
