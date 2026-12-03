/* Robot Code Arcade - hand-drawn pictures for the class prizes and the golden prizes.
   Each picture is drawn on a 100 x 100 grid; the claw machine turns it into a 3D block toy
   and the Prize Shelf shows it as a picture. To add one: write a function here, then give the
   prize `art: 'thatName'` in prizes.js. */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const circle = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill(); };
  const ellipse = (g, x, y, rx, ry, fill, rot) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, TAU); g.fillStyle = fill; g.fill(); };
  const rect = (g, x, y, w, h, fill, r) => {
    g.beginPath();
    if (r) { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    else g.rect(x, y, w, h);
    g.fillStyle = fill; g.fill();
  };
  const poly = (g, pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = fill; g.fill(); };
  const line = (g, pts, color, w) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
  const text = (g, t, x, y, size, fill, font) => { g.font = (font || '900') + ' ' + size + 'px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fill; g.fillText(t, x, y); };
  const GOLD = { dark: '#8a5a00', mid: '#d4a017', light: '#ffd84d', shine: '#fff1a8' };

  const ART = {
    /* ---------------- class prizes ---------------- */
    happyJeff(g) { // Abel: black lollipop face on a stick, cyan marker details
      line(g, [[50, 62], [50, 98]], '#111', 6);
      circle(g, 50, 36, 32, '#0d0d0d');
      circle(g, 38, 34, 10, '#fff'); circle(g, 62, 34, 10, '#fff');
      circle(g, 40, 36, 4.5, '#000'); circle(g, 60, 34, 4.5, '#000');
      const cy = '#2fe3f0';
      line(g, [[26, 22], [36, 20], [44, 23]], cy, 4); line(g, [[56, 21], [66, 18], [72, 22]], cy, 4);
      line(g, [[34, 50], [46, 56], [60, 54], [68, 48]], cy, 4); line(g, [[62, 46], [70, 49]], cy, 4);
      line(g, [[50, 4], [54, 1], [52, 7]], cy, 3.5);
    },
    tardySlip(g) { // Alijah
      rect(g, 16, 10, 68, 82, '#ffc2d4', 4);
      rect(g, 16, 10, 68, 20, '#d7263d', 4);
      text(g, 'TARDY', 50, 21, 15, '#fff');
      [42, 52, 62].forEach(y => line(g, [[24, y], [62, y]], '#c27a8c', 3));
      circle(g, 68, 76, 11, '#fff'); line(g, [[68, 76], [68, 69]], '#222', 2.5); line(g, [[68, 76], [74, 78]], '#222', 2.5);
    },
    horseSaddle(g) { // Amity
      rect(g, 16, 58, 68, 16, '#2b6cb0', 3); line(g, [[18, 66], [82, 66]], '#fff', 3);
      poly(g, [[14, 58], [22, 40], [40, 46], [60, 46], [78, 34], [88, 52], [84, 62], [16, 64]], '#8b4a1f');
      poly(g, [[24, 42], [40, 48], [60, 48], [74, 38], [76, 46], [60, 54], [40, 54], [26, 50]], '#a85d2a');
      rect(g, 20, 26, 8, 18, '#6b3410', 3); circle(g, 24, 26, 6, '#6b3410');
      line(g, [[52, 62], [52, 84]], '#5a2e0c', 5);
      g.beginPath(); g.arc(52, 89, 7, 0, TAU); g.strokeStyle = '#9aa3ad'; g.lineWidth = 4; g.stroke();
    },
    pbSandwich(g) { // Avery: bread, a thick layer of peanut butter, bread
      rect(g, 12, 62, 76, 24, '#c8893f', 8); rect(g, 16, 64, 68, 18, '#f3d9a4', 6);
      g.beginPath(); g.moveTo(8, 48); for (let x = 8; x <= 92; x += 7) g.lineTo(x, 46 + (x / 7 % 2 ? 6 : 0)); g.lineTo(92, 66); for (let x = 92; x >= 8; x -= 7) g.lineTo(x, 64 + (x / 7 % 2 ? 4 : 0)); g.closePath(); g.fillStyle = '#9c5a24'; g.fill();
      rect(g, 12, 14, 76, 36, '#c8893f', 16); rect(g, 17, 18, 66, 28, '#f6e0b0', 12);
    },
    smashTrophy(g) { // Calder
      rect(g, 26, 84, 48, 10, '#3a3a3a', 2); rect(g, 38, 70, 24, 15, '#d4a017', 2);
      poly(g, [[22, 14], [78, 14], [74, 40], [60, 62], [40, 62], [26, 40]], '#f2c230');
      g.beginPath(); g.arc(20, 30, 10, Math.PI * 0.5, Math.PI * 1.5); g.strokeStyle = '#f2c230'; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.arc(80, 30, 10, Math.PI * 1.5, Math.PI * 0.5); g.stroke();
      circle(g, 50, 34, 14, '#fff');
      line(g, [[55, 20], [55, 48]], '#111', 4); line(g, [[36, 38], [64, 38]], '#111', 4);
    },
    missingHomework(g) { // Chris
      rect(g, 20, 8, 60, 84, '#fdfdf8', 3);
      [22, 32, 42, 52, 62, 72, 82].forEach(y => line(g, [[24, y], [76, y]], '#9cc3e6', 2));
      line(g, [[30, 10], [30, 90]], '#f28b8b', 2);
      text(g, 'HW', 50, 18, 12, '#3a4a7a');
      text(g, '?', 52, 56, 52, '#d7263d');
    },
    baseballCard(g) { // Colton
      const grd = g.createLinearGradient(16, 8, 84, 92);
      ['#ff4d6d', '#ffd23f', '#3ddc84', '#4d8dff', '#b45bff'].forEach((c, i) => grd.addColorStop(i / 4, c));
      rect(g, 16, 6, 68, 88, grd, 6);
      rect(g, 22, 12, 56, 52, '#6ec3ff', 3); rect(g, 22, 48, 56, 16, '#3fa34d');
      circle(g, 50, 36, 15, '#fff');
      g.beginPath(); g.arc(38, 36, 11, -0.9, 0.9); g.strokeStyle = '#d7263d'; g.lineWidth = 2.5; g.stroke();
      g.beginPath(); g.arc(62, 36, 11, Math.PI - 0.9, Math.PI + 0.9); g.stroke();
      rect(g, 22, 68, 56, 20, '#fff', 3); text(g, 'RARE', 50, 78, 14, '#c99a00');
    },
    chefHat(g) { // Holden
      [[34, 38, 17], [50, 28, 20], [66, 38, 17]].forEach(([x, y, r]) => circle(g, x, y, r + 2, '#c9ccd4'));
      [[34, 38, 17], [50, 28, 20], [66, 38, 17]].forEach(([x, y, r]) => circle(g, x, y, r, '#ffffff'));
      rect(g, 28, 46, 44, 38, '#c9ccd4', 4); rect(g, 30, 46, 40, 36, '#ffffff', 3);
      [38, 46, 54, 62].forEach(x => line(g, [[x, 50], [x, 78]], '#dcdfe6', 2.5));
      rect(g, 28, 74, 44, 10, '#e9ebf0', 3);
    },
    amazingFred(g) { // Isaiah: rock with a top hat and a sword
      rect(g, 15, 8, 6, 62, '#d7dee6', 2); poly(g, [[15, 8], [18, 1], [21, 8]], '#d7dee6');
      rect(g, 8, 68, 20, 5, '#b08a3a', 2); rect(g, 15, 72, 6, 16, '#4a2c18', 2); circle(g, 18, 90, 3.5, '#b08a3a');
      ellipse(g, 56, 66, 32, 30, '#8f9094');
      ellipse(g, 52, 62, 26, 24, '#a3a4a7');
      [[40, 80, 4], [70, 56, 3], [66, 82, 3.5], [34, 58, 2.5]].forEach(([x, y, r]) => circle(g, x, y, r, '#7b7c80'));
      circle(g, 48, 60, 4.5, '#111'); circle(g, 64, 60, 4.5, '#111'); circle(g, 49, 58.5, 1.6, '#fff'); circle(g, 65, 58.5, 1.6, '#fff');
      circle(g, 56, 67, 3, '#7f8084');
      ellipse(g, 41, 70, 5, 3.5, '#f2a0a8'); ellipse(g, 71, 70, 5, 3.5, '#f2a0a8');
      g.beginPath(); g.arc(56, 72, 9, 0.15, Math.PI - 0.15); g.fillStyle = '#8a2a2a'; g.fill();
      ellipse(g, 56, 38, 24, 5, '#2f3238');
      rect(g, 42, 10, 28, 28, '#3c4048', 2); rect(g, 42, 28, 28, 6, '#d9662b');
    },
    monsterCan(g) { // Izzy
      rect(g, 30, 10, 40, 82, '#16181a', 6);
      rect(g, 32, 8, 36, 6, '#b9bec6', 3); rect(g, 32, 88, 36, 5, '#9aa0a8', 2);
      const gr = '#7cfc00';
      [[38, 26], [50, 24], [62, 26]].forEach(([x, y]) => line(g, [[x, y], [x - 3, y + 12], [x + 2, y + 22], [x - 2, y + 34], [x + 1, y + 44]], gr, 4));
    },
    brokenChromebook(g) { // Jason
      rect(g, 16, 12, 68, 48, '#4a4e57', 4); rect(g, 21, 16, 58, 40, '#1d2234', 2);
      line(g, [[50, 36], [40, 22], [34, 26]], '#e8f0ff', 2.5); line(g, [[50, 36], [66, 20]], '#e8f0ff', 2.5);
      line(g, [[50, 36], [58, 52]], '#e8f0ff', 2.5); line(g, [[50, 36], [28, 48]], '#e8f0ff', 2.5);
      poly(g, [[66, 16], [79, 16], [79, 28]], '#4a4e57');
      poly(g, [[8, 62], [92, 62], [86, 78], [14, 78]], '#b8bcc4');
      [66, 71].forEach(y => line(g, [[22, y], [78, y]], '#7d828c', 2.5));
    },
    blueMarker(g) { // Liam
      g.save(); g.translate(50, 50); g.rotate(-0.6);
      rect(g, -10, -42, 20, 26, '#1e5bd8', 4); rect(g, 8, -40, 4, 20, '#173f9a', 2);
      rect(g, -10, -16, 20, 50, '#eef2fa', 3); rect(g, -10, -2, 20, 18, '#1e5bd8');
      poly(g, [[-8, 34], [8, 34], [3, 44], [-3, 44]], '#1e5bd8');
      g.restore();
    },
    cheerShoes(g) { // Lucy: white and red
      g.save(); g.translate(14, -12); shoe(g, '#d7263d', '#ffffff'); g.restore();
      shoe(g, '#ffffff', '#d7263d');
      function shoe(g, main, accent) {
        rect(g, 8, 70, 74, 12, '#e3e3e3', 5); line(g, [[12, 76], [78, 76]], accent, 3);
        poly(g, [[12, 72], [12, 50], [24, 42], [44, 40], [60, 52], [80, 62], [82, 72]], '#b9b9b9');
        poly(g, [[14, 70], [14, 52], [25, 45], [43, 43], [58, 54], [78, 63], [80, 70]], main);
        line(g, [[22, 64], [46, 56], [70, 66]], accent, 5);
        [[36, 46], [42, 50], [48, 54]].forEach(([x, y]) => line(g, [[x, y], [x + 6, y - 3]], accent, 3));
        rect(g, 10, 48, 6, 14, accent, 2);
      }
    },
    dirtyGlasses(g) { // Ryker: reading glasses, always smudged
      circle(g, 29, 52, 20, '#cfe3f0'); circle(g, 71, 52, 20, '#cfe3f0');
      [[22, 45, 4.5], [34, 59, 3.5], [26, 61, 3], [66, 43, 4], [76, 57, 4.5], [64, 61, 3], [37, 44, 2.5], [79, 46, 2.5]].forEach(([x, y, r]) => circle(g, x, y, r, '#8a6a4a'));
      g.lineWidth = 7; g.strokeStyle = '#1b1b1b';
      g.beginPath(); g.arc(29, 52, 20, 0, TAU); g.stroke(); g.beginPath(); g.arc(71, 52, 20, 0, TAU); g.stroke();
      g.beginPath(); g.arc(50, 50, 7, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      line(g, [[9, 48], [2, 38]], '#1b1b1b', 6); line(g, [[91, 48], [98, 38]], '#1b1b1b', 6);
    },
    sixSeven(g) { // Teegan: a 6 and a 7 stuck together
      g.lineJoin = 'round';
      g.font = '900 82px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 8; g.strokeStyle = '#ffffff';
      g.strokeText('6', 34, 54); g.fillStyle = '#ff8a1f'; g.fillText('6', 34, 54);
      g.strokeText('7', 66, 50); g.fillStyle = '#7b4dff'; g.fillText('7', 66, 50);
    },
    toughKnuckles(g) { // Tommy
      g.font = '86px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('👊', 50, 54);
      g.save(); g.translate(46, 40); g.rotate(-0.35);
      rect(g, -26, -5, 52, 10, '#f6f1e4', 2); [-16, -6, 4, 14].forEach(x => line(g, [[x, -4], [x, 4]], '#cfc6b0', 1.5));
      g.restore();
      text(g, '!', 86, 16, 22, '#d7263d');
    },
    bigBoy(g) { // Tyler: a baby elephant sitting with its legs out
      const gray = '#9aa3ad', dark = '#7d8691';
      ellipse(g, 50, 62, 27, 24, gray);
      ellipse(g, 24, 30, 15, 19, dark); ellipse(g, 76, 30, 15, 19, dark);
      ellipse(g, 25, 31, 9, 13, '#f2b8c6'); ellipse(g, 75, 31, 9, 13, '#f2b8c6');
      circle(g, 50, 32, 20, gray);
      line(g, [[50, 40], [50, 52], [54, 60], [60, 60]], gray, 9);
      circle(g, 42, 28, 3, '#111'); circle(g, 58, 28, 3, '#111');
      ellipse(g, 36, 86, 11, 9, gray); ellipse(g, 64, 86, 11, 9, gray);
      [[30, 92], [36, 94], [42, 92], [58, 92], [64, 94], [70, 92]].forEach(([x, y]) => circle(g, x, y, 2, '#eeeeee'));
      ellipse(g, 22, 64, 7, 12, dark, 0.4); ellipse(g, 78, 64, 7, 12, dark, -0.4);
    },
    chessKing(g) { // Tysen: the winning chess piece
      rect(g, 24, 82, 52, 12, '#d4a017', 4); rect(g, 27, 84, 46, 8, '#2b2b2b', 3);
      poly(g, [[32, 82], [38, 62], [62, 62], [68, 82]], '#2b2b2b');
      rect(g, 34, 56, 32, 7, '#d4a017', 3);
      poly(g, [[38, 56], [32, 30], [68, 30], [62, 56]], '#2b2b2b');
      rect(g, 30, 26, 40, 7, '#3a3a3a', 3);
      rect(g, 46, 6, 8, 22, '#d4a017', 2); rect(g, 40, 12, 20, 7, '#d4a017', 2);
      text(g, '★', 82, 20, 18, '#ffd23f');
    },
    demonCat(g) { // Squibbs (Zakkary): a black demon cat
      const fur = '#16161d', wing = '#3b1b4f';
      poly(g, [[34, 26], [6, 2], [14, 16], [2, 18], [14, 26], [6, 32], [24, 34]], wing);
      poly(g, [[66, 26], [94, 2], [86, 16], [98, 18], [86, 26], [94, 32], [76, 34]], wing);
      line(g, [[74, 84], [90, 72], [88, 54]], fur, 6); poly(g, [[82, 54], [88, 42], [94, 54]], '#7a1020');
      ellipse(g, 50, 72, 24, 24, fur);
      circle(g, 50, 40, 23, fur);
      poly(g, [[34, 36], [46, 39], [36, 42]], '#ff2020'); poly(g, [[66, 36], [54, 39], [64, 42]], '#ff2020');
      circle(g, 40, 39, 1.6, '#ffe0e0'); circle(g, 60, 39, 1.6, '#ffe0e0');
      ellipse(g, 50, 52, 12, 7, '#5a0a14');
      poly(g, [[40, 47], [44, 47], [42, 57]], '#fff'); poly(g, [[56, 47], [60, 47], [58, 57]], '#fff');
      [[46, 47], [50, 47], [54, 47]].forEach(([x, y]) => poly(g, [[x - 1.5, y], [x + 1.5, y], [x, y + 4]], '#fff'));
      ellipse(g, 40, 92, 9, 5, fur); ellipse(g, 60, 92, 9, 5, fur);
    },
    aiCheatSheet(g) { // Jay
      rect(g, 18, 6, 64, 88, '#f4f7ff', 4);
      rect(g, 18, 6, 64, 22, '#5b3fd9', 4);
      text(g, 'AI', 50, 18, 18, '#fff');
      rect(g, 26, 34, 18, 16, '#2ee6d0', 4); circle(g, 31, 41, 2.5, '#123'); circle(g, 39, 41, 2.5, '#123'); line(g, [[35, 34], [35, 30]], '#2ee6d0', 2);
      [[50, 38, 74], [50, 46, 70], [26, 58, 74], [26, 66, 66], [26, 74, 72], [26, 82, 60]].forEach(([x1, y, x2]) => line(g, [[x1, y], [x2, y]], '#8a93b8', 3));
      text(g, '✦', 76, 88, 16, '#ffb000');
    },
    hulkFigure(g) { // Mr. Morris: a green giant action figure
      const green = '#3fa34d', dgreen = '#2c7a37', purple = '#6b2fa0';
      ellipse(g, 50, 94, 30, 5, '#555b66');
      rect(g, 36, 70, 11, 22, green, 3); rect(g, 53, 70, 11, 22, green, 3);
      poly(g, [[34, 58], [66, 58], [68, 74], [32, 74]], purple);
      poly(g, [[34, 74], [38, 70], [42, 75], [46, 70], [50, 75], [54, 70], [58, 75], [62, 70], [66, 74]], purple);
      poly(g, [[20, 26], [80, 26], [70, 60], [30, 60]], green);
      line(g, [[50, 30], [50, 56]], dgreen, 2); line(g, [[36, 38], [48, 40]], dgreen, 2); line(g, [[64, 38], [52, 40]], dgreen, 2);
      line(g, [[20, 30], [12, 52], [14, 66]], green, 12); line(g, [[80, 30], [88, 52], [86, 66]], green, 12);
      circle(g, 14, 70, 8, dgreen); circle(g, 86, 70, 8, dgreen);
      circle(g, 50, 16, 11, green); rect(g, 40, 4, 20, 7, '#1b1b1b', 3);
      line(g, [[43, 14], [48, 16]], '#111', 2.5); line(g, [[57, 14], [52, 16]], '#111', 2.5);
      line(g, [[45, 22], [55, 22]], '#111', 2.5);
    },

    /* ---------------- golden prizes ---------------- */
    goldMarker(g) { // Liam's Gold Edition Blue Marker (blue cap, gold body)
      g.save(); g.translate(50, 50); g.rotate(-0.6);
      rect(g, -10, -42, 20, 26, '#1e5bd8', 4); rect(g, 8, -40, 4, 20, '#173f9a', 2);
      rect(g, -10, -16, 20, 50, GOLD.mid, 3); rect(g, -10, -16, 6, 50, GOLD.light, 3); rect(g, -10, -2, 20, 16, GOLD.dark);
      poly(g, [[-8, 34], [8, 34], [3, 44], [-3, 44]], '#1e5bd8');
      g.restore();
    },
    laptop(g) { // Mr. Morris's Laptop
      rect(g, 16, 12, 68, 48, '#555b66', 4); rect(g, 21, 16, 58, 40, '#7a8090', 2);
      circle(g, 50, 36, 9, '#c8ccd6');
      poly(g, [[8, 62], [92, 62], [86, 78], [14, 78]], '#a8adb8');
      rect(g, 40, 66, 20, 6, '#80858f', 2);
    },
    truck(g) { // Mr. Westrick's Truck (pickup)
      poly(g, [[6, 70], [6, 52], [44, 52], [52, 34], [74, 34], [84, 50], [94, 54], [94, 70]], '#8d939e');
      poly(g, [[55, 38], [71, 38], [79, 50], [55, 50]], '#3c4048');
      rect(g, 8, 48, 36, 6, '#a3a9b3');
      circle(g, 26, 72, 11, '#2a2a2a'); circle(g, 26, 72, 5, '#c8ccd6');
      circle(g, 74, 72, 11, '#2a2a2a'); circle(g, 74, 72, 5, '#c8ccd6');
      rect(g, 88, 56, 6, 5, '#f2f2d0');
    },
    pegLeg(g) { // Pirate Pete's Peg Leg
      rect(g, 26, 6, 48, 22, '#6a4a2a', 8); rect(g, 26, 14, 48, 6, '#3a2814');
      poly(g, [[34, 28], [66, 28], [58, 86], [42, 86]], '#a07040');
      [40, 56, 72].forEach(y => rect(g, 35 + (y - 40) * 0.12, y, 30 - (y - 40) * 0.24, 5, '#5a3a1a', 2));
      rect(g, 40, 84, 20, 10, '#3a2814', 4);
    },
    mysteryMeat(g) { // the Cafeteria's Mystery Meat
      rect(g, 6, 46, 88, 44, '#9aa0aa', 6); rect(g, 10, 50, 50, 36, '#c5cad2', 4); rect(g, 64, 50, 26, 16, '#c5cad2', 3); rect(g, 64, 70, 26, 16, '#c5cad2', 3);
      ellipse(g, 35, 66, 20, 12, '#7a5a48'); circle(g, 26, 62, 5, '#8a6a58'); circle(g, 42, 70, 4, '#6a4a38');
      [[70, 57], [78, 59], [84, 56], [74, 78], [82, 76]].forEach(([x, y]) => circle(g, x, y, 3.5, '#5aa84a'));
      text(g, '?', 50, 22, 34, '#6a6f79');
    },
    crewBelt(g) { // the C.R.E.W. House Belt (wrestling title belt)
      rect(g, 2, 40, 96, 24, '#141414', 8);
      [8, 92].forEach(x => line(g, [[x, 44], [x, 60]], '#3a3a3a', 2));
      rect(g, 6, 44, 14, 16, GOLD.mid, 3); rect(g, 80, 44, 14, 16, GOLD.mid, 3);
      ellipse(g, 50, 52, 30, 27, GOLD.dark); ellipse(g, 50, 52, 27, 24, GOLD.mid); ellipse(g, 50, 50, 22, 18, GOLD.light);
      text(g, 'C.R.E.W.', 50, 52, 11, '#5a3a00');
      circle(g, 50, 34, 4, '#d7263d'); circle(g, 50, 70, 4, '#d7263d'); circle(g, 26, 52, 3, '#2a6cff'); circle(g, 74, 52, 3, '#2a6cff');
    },
    controller(g) { // Golden Game Controller
      poly(g, [[22, 34], [78, 34], [92, 60], [88, 76], [74, 78], [64, 64], [36, 64], [26, 78], [12, 76], [8, 60]], '#5a5f6b');
      rect(g, 22, 44, 6, 18, '#2a2d33'); rect(g, 16, 50, 18, 6, '#2a2d33');
      [[72, 44], [80, 52], [64, 52], [72, 60]].forEach(([x, y]) => circle(g, x, y, 4, '#2a2d33'));
      circle(g, 42, 60, 6, '#2a2d33'); circle(g, 58, 60, 6, '#2a2d33');
    },
    printer3d(g) { // Golden 3D Printer
      g.strokeStyle = '#4a4f5a'; g.lineWidth = 6; g.strokeRect(14, 8, 72, 84);
      rect(g, 14, 24, 72, 6, '#5a5f6b');
      rect(g, 42, 30, 16, 14, '#7a8090', 2); poly(g, [[46, 44], [54, 44], [50, 52]], '#3a3d44');
      rect(g, 22, 80, 56, 6, '#3a3d44');
      poly(g, [[36, 80], [40, 66], [60, 66], [64, 80]], '#9aa0aa'); rect(g, 46, 58, 8, 9, '#9aa0aa');
    },
    goldenMech(g) { // Golden Mech: a big chunky mech robot
      const a = GOLD.mid, b = GOLD.dark, c = GOLD.light;
      rect(g, 28, 84, 18, 10, b, 3); rect(g, 54, 84, 18, 10, b, 3);
      rect(g, 32, 62, 12, 24, a, 3); rect(g, 56, 62, 12, 24, a, 3);
      rect(g, 30, 56, 40, 10, b, 3);
      rect(g, 26, 26, 48, 32, a, 6); rect(g, 34, 32, 32, 14, c, 4); circle(g, 50, 39, 5, '#ff5a36');
      rect(g, 10, 22, 20, 18, b, 5); rect(g, 70, 22, 20, 18, b, 5);
      rect(g, 12, 40, 14, 26, a, 4); rect(g, 74, 40, 14, 26, a, 4);
      rect(g, 74, 62, 14, 8, b, 2); rect(g, 78, 70, 6, 12, '#5a3a00', 2);
      rect(g, 10, 64, 18, 10, b, 3);
      rect(g, 38, 8, 24, 18, a, 5); rect(g, 41, 13, 18, 7, '#d7263d', 2);
      line(g, [[56, 8], [60, 2]], b, 3);
    },
    rollyChair(g) { // Golden Rolly Chair: a regular 4-legged chair with a wheel on each leg
      const frame = '#3a3d44', wheel = '#24262b';
      // back legs (behind the seat)
      line(g, [[32, 50], [32, 78]], frame, 6); line(g, [[68, 50], [68, 78]], frame, 6);
      circle(g, 32, 84, 7.5, wheel); circle(g, 68, 84, 7.5, wheel);
      // backrest on two posts
      line(g, [[34, 46], [34, 30]], frame, 4); line(g, [[66, 46], [66, 30]], frame, 4);
      rect(g, 26, 6, 48, 28, '#5a5f6b', 6); rect(g, 30, 10, 40, 20, '#757b88', 4);
      // seat, seen from a little above
      poly(g, [[30, 46], [70, 46], [84, 60], [16, 60]], '#5a5f6b');
      poly(g, [[16, 60], [84, 60], [84, 66], [16, 66]], '#4a4f5a');
      // front legs from the seat's front corners, each with a wheel
      line(g, [[19, 64], [19, 86]], frame, 6); line(g, [[81, 64], [81, 86]], frame, 6);
      circle(g, 19, 91, 8, wheel); circle(g, 81, 91, 8, wheel);
    }
  };

  // golden prizes drawn in plain colors get turned to gold, keeping their light and dark
  function goldify(g, size) {
    const img = g.getImageData(0, 0, size, size), d = img.data;
    const stops = [[0, [74, 48, 0]], [0.45, [196, 140, 20]], [0.75, [240, 196, 60]], [1, [255, 244, 190]]];
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const l = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255;
      let k = 0; while (k < stops.length - 2 && l > stops[k + 1][0]) k++;
      const [l0, c0] = stops[k], [l1, c1] = stops[k + 1], t = Math.min(1, Math.max(0, (l - l0) / (l1 - l0)));
      d[i] = c0[0] + (c1[0] - c0[0]) * t; d[i + 1] = c0[1] + (c1[1] - c0[1]) * t; d[i + 2] = c0[2] + (c1[2] - c0[2]) * t;
    }
    g.putImageData(img, 0, 0);
  }

  // draw any prize (emoji or art) into a square canvas of `size` pixels
  function drawPrize(g, p, size) {
    if (p.art && ART[p.art]) {
      g.save(); g.scale(size / 100, size / 100); ART[p.art](g); g.restore();
      if (p.goldTint) goldify(g, size);
    } else {
      g.font = (size * 0.86) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.emoji, size / 2, size / 2 + size * 0.06);
      if (p.goldTint) goldify(g, size);
    }
  }
  // a picture (data URL) of a prize, for the shelf and the win pop-up
  const iconCache = {};
  function icon(p) {
    const key = p.name;
    if (iconCache[key]) return iconCache[key];
    const c = document.createElement('canvas'); c.width = c.height = 128;
    drawPrize(c.getContext('2d'), p, 128);
    return (iconCache[key] = c.toDataURL('image/png'));
  }
  // HTML for a prize picture: emoji prizes stay text, drawn prizes become an image
  function iconHTML(p, px, style) {
    if (!p.art && !p.goldTint) return `<span style="font-size:${px}px;line-height:1;${style || ''}">${p.emoji}</span>`;
    return `<img src="${icon(p)}" alt="" width="${Math.round(px * 1.15)}" height="${Math.round(px * 1.15)}" style="vertical-align:middle;${style || ''}">`;
  }

  window.PRIZE_ART = { ART, drawPrize, icon, iconHTML, goldify };
})();
