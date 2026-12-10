// Pixel Pour pictures: Fun theme.
window.PP_ART = window.PP_ART || [];
window.PP_ART.push(
  { id: 'rainbow', name: 'Rainbow', theme: 'Fun',
    pal: ['#d0ebff', '#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa', '#ffffff'],
    draw(d, p) {
      d.bg(p[0]);
      // sun with rays
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; d.line([[88 + Math.cos(a) * 10, 12 + Math.sin(a) * 10], [88 + Math.cos(a) * 15, 12 + Math.sin(a) * 15]], 2.4, p[2]); }
      d.circ(88, 12, 8, p[3]);
      // sparkles
      [[10, 14, 4], [30, 6, 3], [64, 8, 3], [8, 44, 3], [92, 40, 3.5]].forEach(([x, y, r]) => d.star(x, y, r, r * 0.35, 4, p[7]));
      // rainbow bands
      [[50, 1], [44, 2], [38, 3], [32, 4], [26, 5], [20, 6], [14, 0]].forEach(([r, c]) => d.dome(50, 86, r, r * 0.95, p[c]));
      // shine streak
      d.ering(50, 86, 47, 44.6, 1.8, p[7], 0, Math.PI * 1.15, Math.PI * 1.35);
      // clouds with blue outline
      const cloud = (pts, c) => pts.forEach(([x, y, r]) => d.circ(x, y, r, c));
      const left = [[10, 82, 10], [22, 76, 12], [34, 82, 9], [18, 88, 9], [30, 89, 8], [4, 89, 7]];
      const right = [[66, 82, 9], [78, 76, 12], [90, 82, 10], [70, 89, 8], [84, 89, 9], [97, 89, 7]];
      const mid = [[50, 95, 9], [40, 97, 8], [60, 97, 8]];
      [left, right, mid].forEach(c => cloud(c.map(([x, y, r]) => [x, y, r + 1.8]), p[5]));
      [left, right, mid].forEach(c => cloud(c, p[7]));
      d.rect(0, 91, 100, 9, p[7]);
      // little bird
      d.spath('M54 22 q 3 -3 6 0 q 3 -3 6 0', 1.8, p[6]);
    } },

  { id: 'heart', name: 'Big Heart', theme: 'Fun',
    pal: ['#ffe3ec', '#e64980', '#ffffff', '#a61e4d', '#ff8fab', '#ffd43b'],
    draw(d, p) {
      d.bg(p[0]);
      const heart = (x, y, s, c) => {
        d.circ(x - 8 * s, y - 2 * s, 9 * s, c); d.circ(x + 8 * s, y - 2 * s, 9 * s, c);
        d.poly([[x - 16.6 * s, y + 1.6 * s], [x + 16.6 * s, y + 1.6 * s], [x, y + 19 * s]], c);
      };
      // background mini hearts
      [[12, 10, 0.32], [86, 76, 0.3], [10, 64, 0.26], [88, 30, 0.24], [30, 90, 0.22], [70, 6, 0.22]].forEach(([x, y, s]) => heart(x, y, s, p[4]));
      // big heart: outline, dark shade, main, highlight
      heart(50, 40, 2.25, p[3]);
      heart(49, 39, 2.05, p[1]);
      d.poly([[66, 70], [82, 50], [86, 38], [84, 30], [78, 50]], p[3]);
      d.ell(32, 30, 9, 5.5, p[4], -0.7);
      d.ell(29, 28, 5, 3.2, p[2], -0.7);
      d.circ(40, 22, 1.8, p[2]);
      // ribbon-style highlight arc
      d.circ(62, 26, 2.2, p[2]);
      [[24, 8], [60, 92], [94, 92], [6, 50], [44, 6], [94, 64]].forEach(([x, y]) => d.circ(x, y, 1.8, p[2]));
      // sparkles
      [[84, 12, 6], [16, 84, 5], [92, 54, 3.5], [8, 36, 3.5]].forEach(([x, y, r]) => d.star(x, y, r, r * 0.38, 4, p[5]));
      [[78, 92, 3], [22, 48, 2.5]].forEach(([x, y, r]) => d.star(x, y, r, r * 0.4, 4, p[2]));
    } },

  { id: 'smiley', name: 'Smiley', theme: 'Fun',
    pal: ['#74c0fc', '#fcc419', '#2b2b2b', '#ff6b6b', '#f08c00', '#ffffff', '#a5d8ff'],
    draw(d, p) {
      d.bg(p[0]);
      // sunburst rays
      for (let i = 0; i < 12; i += 2) {
        const a0 = i * Math.PI / 6, a1 = a0 + Math.PI / 6;
        d.poly([[50, 50], [50 + Math.cos(a0) * 80, 50 + Math.sin(a0) * 80], [50 + Math.cos(a1) * 80, 50 + Math.sin(a1) * 80]], p[6]);
      }
      // face: outline, shade, main
      d.circ(50, 50, 44, p[2]);
      d.circ(50, 50, 41.5, p[4]);
      d.circ(47, 47, 38, p[1]);
      d.ell(30, 26, 8, 4.5, p[5], -0.7);
      // eyes
      d.ell(36, 38, 6, 9.5, p[2]); d.ell(64, 38, 6, 9.5, p[2]);
      d.circ(34, 34, 2.4, p[5]); d.circ(62, 34, 2.4, p[5]);
      // eyebrows
      d.arc(36, 30, 9, 2.4, p[2], Math.PI * 1.25, Math.PI * 1.75);
      d.arc(64, 30, 9, 2.4, p[2], Math.PI * 1.25, Math.PI * 1.75);
      // cheeks
      d.ell(22, 58, 6, 3.6, p[3]); d.ell(78, 58, 6, 3.6, p[3]);
      // open mouth: dark, teeth, tongue
      d.path('M24 56 Q 50 62 76 56 Q 72 86 50 86 Q 28 86 24 56 Z', p[2]);
      d.path('M28 59.5 Q 50 64 72 59.5 L 71 64 Q 50 68 29 64 Z', p[5]);
      d.ell(50, 79, 12, 6, p[3]);
      d.line([[50, 75], [50, 81]], 1.6, p[2]);
    } },

  { id: 'balloon', name: 'Balloons', theme: 'Fun',
    pal: ['#c5f6fa', '#f03e3e', '#495057', '#ffffff', '#ffd43b', '#4c6ef5', '#9c36b5', '#40c057'],
    draw(d, p) {
      d.bg(p[0]);
      // clouds
      d.ell(14, 72, 12, 5, p[3]); d.ell(20, 68, 7, 5, p[3]);
      d.ell(86, 88, 12, 5, p[3]); d.ell(80, 84, 7, 5, p[3]);
      d.ell(80, 8, 10, 3.5, p[3]);
      // strings
      d.spath('M24 56 Q 30 74 44 96', 1.8, p[2]);
      d.spath('M50 46 Q 46 70 48 96', 1.8, p[2]);
      d.spath('M76 54 Q 68 74 52 96', 1.8, p[2]);
      d.spath('M38 74 Q 34 82 40 96', 1.8, p[2]);
      d.spath('M64 72 Q 66 84 56 96', 1.8, p[2]);
      // balloon helper: outline, body, shine, knot
      const bal = (x, y, rx, ry, c) => {
        d.ell(x, y, rx + 1.6, ry + 1.6, p[2]);
        d.ell(x, y, rx, ry, c);
        d.poly([[x - 3, y + ry + 4], [x + 3, y + ry + 4], [x, y + ry - 1]], c);
        d.ell(x - rx * 0.4, y - ry * 0.4, rx * 0.2, ry * 0.32, p[3], 0.5);
        d.circ(x - rx * 0.18, y - ry * 0.7, rx * 0.08 + 0.6, p[3]);
      };
      bal(38, 60, 9, 11, p[7]);
      bal(64, 58, 9, 11, p[6]);
      bal(24, 36, 14, 17, p[5]);
      bal(76, 34, 14, 17, p[4]);
      bal(50, 22, 15, 18, p[1]);
      // gift bow at bottom
      d.rect(36, 90, 28, 10, p[6]);
      d.rect(47, 90, 6, 10, p[4]);
      d.ell(44, 90, 5, 3, p[4], 0.3); d.ell(56, 90, 5, 3, p[4], -0.3);
    } },

  { id: 'gamepad', name: 'Game Controller', theme: 'Fun',
    pal: ['#c3fae8', '#5f3dc4', '#9775fa', '#212529', '#fa5252', '#40c057', '#fcc419', '#ffffff'],
    draw(d, p) {
      d.bg(p[0]);
      // floating shapes
      [[10, 12], [90, 88], [88, 14], [12, 88]].forEach(([x, y], i) => d.star(x, y, 5, 2, 4, p[[6, 4, 5, 2][i]]));
      d.circ(30, 12, 3, p[2]); d.circ(72, 90, 3, p[5]);
      // body outline
      const body = 'M22 30 Q 50 24 78 30 Q 96 34 96 60 Q 98 82 84 84 Q 74 86 66 70 Q 50 66 34 70 Q 26 86 16 84 Q 2 82 4 60 Q 4 34 22 30 Z';
      d.path(body, p[3]);
      d.path('M23 33 Q 50 27 77 33 Q 93 37 93 60 Q 95 79 84 81 Q 76 82 68 67 Q 50 63 32 67 Q 24 82 16 81 Q 5 79 7 60 Q 7 37 23 33 Z', p[1]);
      // highlight on top
      d.path('M24 35 Q 50 30 76 35 Q 86 38 88 44 Q 50 36 12 44 Q 14 38 24 35 Z', p[2]);
      // shading at grips
      // d-pad
      d.circ(26, 52, 11, p[2]);
      d.rrect(22.5, 43, 7, 18, 1.5, p[3]); d.rrect(17, 48.5, 18, 7, 1.5, p[3]);
      d.poly([[26, 44.5], [24, 47.5], [28, 47.5]], p[7]); d.poly([[26, 59.5], [24, 56.5], [28, 56.5]], p[7]);
      // buttons
      [[74, 44, 4], [84, 52, 5], [64, 52, 6], [74, 60, 7]].forEach(([x, y, c]) => { d.circ(x, y + 1, 4.6, p[3]); d.circ(x, y, 4.3, p[c]); d.circ(x - 1.3, y - 1.3, 1.2, p[7]); });
      // middle buttons and light
      d.rrect(40, 46, 7, 3, 1.5, p[3]); d.rrect(53, 46, 7, 3, 1.5, p[3]);
      d.circ(50, 56, 4, p[3]); d.circ(50, 56, 2.4, p[5]);
      // cord
      d.spath('M50 27 Q 52 16 44 10 Q 36 4 44 0', 2.2, p[3]);
    } },

  { id: 'bdaycake', name: 'Birthday Cake', theme: 'Fun',
    pal: ['#d0bfff', '#c8823f', '#ff8fab', '#ffffff', '#4dabf7', '#ffd43b', '#868e96', '#e03131'],
    draw(d, p) {
      d.bg(p[0]);
      // confetti
      [[10, 10, 4], [88, 14, 5], [16, 40, 7], [86, 44, 4], [8, 70, 5], [92, 72, 7], [30, 6, 7], [70, 8, 4]].forEach(([x, y, c], i) => d.rrect(x, y, 3.2, 2, 0.6, p[c]));
      // plate
      d.ell(50, 90, 44, 6, p[6]); d.ell(50, 89, 40, 4, p[3]);
      // bottom tier
      d.rrect(14, 58, 72, 30, 4, p[1]);
      d.rect(14, 70, 72, 4, p[2]);
      d.rect(14, 80, 72, 2, p[3]);
      // frosting drips bottom tier
      d.rect(14, 56, 72, 6, p[3]);
      [[18, 64, 3], [28, 66, 3.5], [40, 63, 2.6], [52, 67, 3.5], [64, 64, 3], [76, 66, 3]].forEach(([x, y, r]) => { d.rect(x - r, 58, r * 2, y - 58, p[3]); d.circ(x, y, r, p[3]); });
      // top tier
      d.rrect(26, 36, 48, 22, 4, p[2]);
      d.rect(26, 34, 48, 5, p[3]);
      [[30, 42, 2.6], [40, 44, 3], [52, 41, 2.4], [62, 44, 3], [70, 42, 2.4]].forEach(([x, y, r]) => { d.rect(x - r, 36, r * 2, y - 36, p[3]); d.circ(x, y, r, p[3]); });
      // sprinkles on top tier
      [[34, 50, 0.6, 4], [44, 52, -0.5, 5], [56, 50, 1, 4], [40, 48, 0, 5], [60, 53, 0.3, 4], [50, 54, -1, 5]].forEach(([x, y, a, c]) => d.line([[x - 1.6 * Math.cos(a), y - 1.6 * Math.sin(a)], [x + 1.6 * Math.cos(a), y + 1.6 * Math.sin(a)]], 1.8, p[c]));
      // dots on bottom tier
      [[22, 78], [34, 77], [46, 78], [58, 77], [70, 78]].forEach(([x, y]) => d.circ(x, y, 1.8, p[4]));
      // candles
      [34, 50, 66].forEach(x => {
        d.rect(x - 2.2, 18, 4.4, 17, p[4]);
        [21, 27].forEach(y => d.line([[x - 2.2, y + 2], [x + 2.2, y]], 1.6, p[3]));
        d.ell(x, 13, 3, 5, p[5]); d.ell(x, 14.5, 1.4, 2.4, p[7]);
      });
      // cherry
      [[42, 33], [58, 33]].forEach(([x, y]) => { d.circ(x, y, 3, p[7]); d.circ(x - 1, y - 1, 0.9, p[3]); });
      [[20, 56], [80, 56]].forEach(([x, y]) => { d.circ(x, y, 2.6, p[7]); });
    } },

  { id: 'kite', name: 'Kite', theme: 'Fun',
    pal: ['#a5d8ff', '#f03e3e', '#ffd43b', '#40c057', '#1c3d5a', '#ffffff', '#1c7ed6', '#2b8a3e'],
    draw(d, p) {
      d.bg(p[0]);
      // clouds and sun
      d.circ(12, 12, 8, p[2]);
      d.ell(80, 64, 12, 4, p[5]); d.ell(86, 60, 7, 4, p[5]);
      d.ell(16, 50, 10, 3.5, p[5]); d.ell(22, 47, 6, 3.5, p[5]);
      // hills
      d.ell(24, 98, 44, 16, p[7]); d.ell(80, 100, 40, 14, p[3]);
      // flowers on hill
      [[14, 90], [30, 88], [72, 92], [88, 94]].forEach(([x, y], i) => { d.circ(x, y, 2, p[i % 2 ? 1 : 2]); });
      // string down to bottom
      d.spath('M54 58 Q 40 74 30 100', 1.6, p[4]);
      // tail
      d.spath('M54 58 Q 64 66 60 76 Q 56 86 68 92', 1.8, p[4]);
      [[59, 64, 1], [62, 74, 2], [60, 84, 6], [68, 92, 1]].forEach(([x, y, c]) => {
        d.poly([[x, y], [x - 5, y - 3], [x - 5, y + 3]], p[c]); d.poly([[x, y], [x + 5, y - 3], [x + 5, y + 3]], p[c]); d.circ(x, y, 1.4, p[4]);
      });
      // kite: outline, four panels
      const T = [56, 6], R = [82, 30], B = [54, 58], L = [30, 30], C = [56, 30];
      d.poly([[T[0], T[1] - 2.5], [R[0] + 2.5, R[1]], [B[0], B[1] + 2.5], [L[0] - 2.5, L[1]]], p[4]);
      d.poly([T, R, C], p[2]); d.poly([R, B, C], p[1]);
      d.poly([B, L, C], p[6]); d.poly([L, T, C], p[1]);
      // highlight stripes
      d.poly([[44, 18], [50, 12], [50, 16], [44, 22]], p[5]);
      // frame sticks
      d.line([T, B], 1.8, p[4]); d.line([L, R], 1.8, p[4]);
      // little star on kite
      d.star(66, 22, 4.5, 2, 5, p[5]);
      d.circ(44, 40, 3, p[2]);
    } },

  { id: 'rubberduck', name: 'Rubber Duck', theme: 'Fun',
    pal: ['#74c0fc', '#ffd43b', '#f59f00', '#e8590c', '#1c3d5a', '#ffffff', '#1971c2'],
    draw(d, p) {
      d.bg(p[0]);
      // tiles on wall
      for (let y = 0; y < 60; y += 15) d.rect(0, y, 100, 1.8, p[5]);
      for (let x = 0; x < 100; x += 15) d.rect(x, 0, 1.8, 60, p[5]);
      // bath water
      d.rect(0, 60, 100, 40, p[6]);
      // body: shade, main
      d.path('M14 58 Q 12 44 22 42 Q 30 40 36 48 Q 50 46 66 46 Q 86 46 88 62 Q 88 80 60 82 L 30 82 Q 12 80 14 58 Z', p[2]);
      d.path('M16 57 Q 14 45 22 44 Q 30 43 35 50 Q 50 48 64 48 Q 82 48 84 60 Q 82 74 58 76 L 32 76 Q 16 74 16 57 Z', p[1]);
      // wing
      d.path('M44 56 Q 60 50 72 58 Q 70 70 52 68 Q 44 66 44 56 Z', p[2]);
      d.spath('M50 60 Q 58 58 64 62', 1.8, p[1]);
      // head
      d.circ(66, 32, 17, p[2]);
      d.circ(64.5, 30.5, 15.5, p[1]);
      d.ell(58, 22, 4, 2.6, p[5], -0.6);
      // beak
      d.path('M78 34 Q 94 30 96 38 Q 92 44 78 42 Z', p[3]);
      d.path('M78 38 Q 88 38 94 38 Q 90 43 78 42 Z', p[2]);
      // eye
      d.ell(70, 28, 4.2, 5.4, p[4]); d.circ(71, 26, 1.6, p[5]);
      // blush
      d.ell(72, 38, 3, 1.8, p[2]);
      // water surface with ripples in front
      d.rect(0, 70, 100, 30, p[6]);
      d.rect(0, 92, 100, 8, p[4]);
      d.spath('M0 70 Q 8 66 16 70 Q 24 74 32 70 Q 40 66 48 70 Q 56 74 64 70 Q 72 66 80 70 Q 88 74 100 70', 2.2, p[0]);
      [[10, 84, 18], [50, 88, 24], [74, 80, 16], [20, 95, 20], [70, 96, 18]].forEach(([x, y, w]) => d.spath(`M${x} ${y} q ${w / 4} -2 ${w / 2} 0 q ${w / 4} 2 ${w / 2} 0`, 1.8, p[0]));
      // bubbles
      [[12, 62, 5], [22, 56, 3.5], [8, 50, 2.6], [88, 64, 4.5], [94, 56, 3], [36, 98, 3], [88, 92, 3.5], [46, 92, 2.4]].forEach(([x, y, r]) => {
        d.circ(x, y, r, p[5]); d.circ(x + r * 0.15, y + r * 0.15, r * 0.6, p[0]); d.circ(x - r * 0.35, y - r * 0.35, Math.max(0.8, r * 0.25), p[5]);
      });
    } },
);
