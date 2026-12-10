// Pixel Pour: Fantasy pictures. Each draw() works in a 100x100 space; colors only from pal.
window.PP_ART.push(
  { id: 'dragon', name: 'Friendly Dragon', theme: 'Fantasy',
    pal: ['#a5d8ff', '#40c057', '#2b8a3e', '#ffe066', '#ff6b6b', '#ffffff', '#212529', '#9775fa'],
    draw(d, p) {
      d.bg(p[0]);
      // clouds
      const cloud = (x, y, s) => { d.circ(x, y, 6 * s, p[5]); d.circ(x + 7 * s, y - 3 * s, 7 * s, p[5]); d.circ(x + 15 * s, y, 6 * s, p[5]); d.rect(x, y, 15 * s, 6 * s, p[5]); };
      cloud(4, 14, 1); cloud(76, 8, 0.8); cloud(-4, 92, 1.4); cloud(60, 94, 1.6);
      // tail
      d.spath('M38 76 C 24 90, 8 84, 10 66', 9, p[2]);
      d.spath('M38 76 C 24 90, 8 84, 10 66', 5.5, p[1]);
      d.poly([[4, 64], [10, 52], [17, 63], [10, 66]], p[4]);
      // wing
      d.poly([[40, 48], [20, 14], [28, 30], [10, 28], [22, 40], [6, 44], [24, 52], [36, 62]], p[2]);
      d.poly([[38, 50], [22, 20], [28, 33], [14, 32], [24, 42], [12, 46], [26, 52], [36, 58]], p[7]);
      d.line([[40, 50], [21, 16]], 2, p[2]); d.line([[38, 52], [12, 30]], 1.8, p[2]); d.line([[37, 55], [8, 44]], 1.8, p[2]);
      // back spikes
      [[34, 50], [30, 58], [29, 67]].forEach(([x, y]) => d.poly([[x + 4, y - 3], [x - 5, y + 1], [x + 3, y + 5]], p[4]));
      // body
      d.ell(48, 66, 20, 21, p[2]); d.ell(47, 65, 18, 19, p[1]);
      d.ell(54, 68, 10, 14, p[3]);
      [60, 66, 72, 78].forEach(y => d.line([[46, y], [62, y]], 1.6, p[2]));
      // feet
      d.ell(38, 86, 9, 5, p[2]); d.ell(38, 85, 7.5, 4, p[1]); d.ell(62, 86, 9, 5, p[2]); d.ell(62, 85, 7.5, 4, p[1]);
      [32, 37, 42].forEach(x => d.circ(x, 89, 1.6, p[5])); [56, 61, 66].forEach(x => d.circ(x, 89, 1.6, p[5]));
      // arm holding nothing but waving
      d.line([[60, 56], [70, 50]], 6, p[2]); d.line([[60, 56], [70, 50]], 3.6, p[1]);
      // head
      [[46, 18], [52, 14], [60, 13]].forEach(([x, y]) => d.poly([[x - 4, y + 6], [x, y - 3], [x + 4, y + 6]], p[4]));
      d.poly([[48, 24], [42, 10], [52, 20]], p[3]); d.poly([[64, 20], [68, 6], [70, 20]], p[3]);
      d.circ(57, 34, 16, p[2]); d.circ(56.5, 33.5, 14.5, p[1]);
      d.ell(72, 40, 11, 8.5, p[2]); d.ell(71.5, 39.5, 9.5, 7, p[1]);
      d.circ(77, 37, 1.6, p[2]); d.circ(80, 39, 1.4, p[2]);
      // eye
      d.circ(60, 29, 6, p[5]); d.circ(61.5, 30, 3.4, p[6]); d.circ(60, 28, 1.6, p[5]);
      // smile and cheek
      d.spath('M62 45 Q 70 50, 79 44', 1.8, p[2]);
      d.circ(50, 40, 3, p[4]);
      // little fire puff
      d.circ(88, 40, 4.5, p[4]); d.circ(94, 36, 3.5, p[4]); d.circ(88.5, 40, 2.2, p[3]); d.circ(94, 36, 1.6, p[3]);
    } },

  { id: 'unicorn', name: 'Unicorn', theme: 'Fantasy',
    pal: ['#e5dbff', '#ffffff', '#adb5bd', '#f06595', '#845ef7', '#4dabf7', '#ffd43b', '#343a40'],
    draw(d, p) {
      d.bg(p[0]);
      // rainbow
      [[46, p[3]], [40, p[6]], [34, p[5]], [28, p[4]], [22, p[0]]].forEach(([r, c]) => d.circ(50, 100, r, c));
      // stars
      [[10, 12], [88, 10], [20, 40], [92, 46], [6, 70], [74, 30]].forEach(([x, y]) => d.star(x, y, 4, 1.7, 5, p[6]));
      // outline pass then fill pass
      const shape = (c, e) => {
        d.poly([[44 - e, 50], [70 + e, 44], [86 + e, 100], [38 - e, 100]], c);
        d.ell(42, 46, 23 + e, 13 + e, c, -0.8);
        d.circ(29, 60, 10 + e, c);
        d.poly([[52 - e, 30], [60, 10 - e * 1.4], [66 + e, 32]], c);
      };
      shape(p[7], 1.8); shape(p[1], 0);
      // shading
      d.poly([[70, 52], [76, 52], [86, 98], [78, 98]], p[2]);
      d.ell(32, 66, 7, 3, p[2], -0.3);
      d.poly([[56, 28], [60, 16], [62, 30]], p[3]);
      // horn
      d.poly([[41, 30], [51, 26], [33, 2]], p[7]);
      d.poly([[42.5, 29], [49.5, 26.5], [34, 5]], p[6]);
      [[44, 22], [41, 16], [38, 10]].forEach(([x, y]) => d.line([[x - 2.5, y + 1.5], [x + 2.5, y - 1]], 1.6, p[1]));
      // mane
      const mc = [p[3], p[4], p[5]];
      [[52, 24, 6], [62, 26, 7], [70, 34, 7], [74, 45, 7], [77, 56, 7], [80, 67, 7], [83, 78, 7], [86, 89, 7], [90, 99, 7], [47, 28, 5]].forEach(([x, y, r], i) => d.circ(x, y, r, mc[i % 3]));
      [[66, 30, 3], [72, 40, 3], [76, 51, 3], [79, 62, 3], [82, 73, 3], [85, 84, 3]].forEach(([x, y, r], i) => d.circ(x, y, r, mc[(i + 1) % 3]));
      // face
      d.ell(42, 41, 3.4, 4.4, p[7]); d.circ(41, 39.5, 1.4, p[1]);
      d.line([[38, 37], [35, 34]], 1.6, p[7]); d.line([[40, 36], [38.5, 32.5]], 1.6, p[7]);
      d.circ(42, 50, 3.2, p[3]);
      d.ell(24, 60, 1.8, 2.6, p[7], 0.3);
      d.spath('M23 66 Q 28 70, 33 67', 1.6, p[7]);
      // bridle-free: flower crown on forehead
      d.circ(54, 34, 3, p[6]); d.circ(54, 34, 1.4, p[3]);
    } },

  { id: 'castle', name: 'Castle', theme: 'Fantasy',
    pal: ['#74c0fc', '#ced4da', '#868e96', '#343a40', '#e03131', '#ffd43b', '#40c057', '#ffffff'],
    draw(d, p) {
      d.bg(p[0]);
      // sun and clouds
      d.circ(88, 12, 8, p[5]);
      [[8, 16], [16, 12], [24, 16], [60, 10], [68, 7], [75, 10]].forEach(([x, y]) => d.circ(x, y, 5.5, p[7]));
      // hill
      d.ell(50, 104, 80, 22, p[6]);
      d.ell(-6, 92, 20, 14, p[6]); d.ell(106, 92, 20, 14, p[6]);
      // keep
      d.rect(36, 30, 28, 26, p[1]); d.rect(58, 30, 6, 26, p[2]);
      for (let x = 36; x < 64; x += 6) d.rect(x, 26, 4, 5, p[1]);
      d.poly([[34, 30], [50, 8], [66, 30]], p[4]); d.poly([[50, 8], [58, 19], [66, 30], [56, 30]], p[3]);
      // walls
      d.rect(18, 50, 64, 40, p[1]);
      for (let x = 18; x < 82; x += 7) d.rect(x, 45, 4.5, 6, p[1]);
      // bricks
      for (let y = 56; y < 88; y += 7) for (let x = 20 + ((y / 7) % 2) * 5; x < 78; x += 11) d.rect(x, y, 6, 2, p[2]);
      // towers
      [[6, 26], [76, 26]].forEach(([x]) => {
        d.rect(x, 40, 18, 50, p[1]); d.rect(x + 13, 40, 5, 50, p[2]);
        d.poly([[x - 3, 41], [x + 9, 14], [x + 21, 41]], p[4]); d.poly([[x + 9, 14], [x + 21, 41], [x + 13, 41]], p[3]);
        d.line([[x + 9, 15], [x + 9, 4]], 1.6, p[3]); d.poly([[x + 9.8, 4], [x + 17, 7], [x + 9.8, 10]], p[5]);
        d.rrect(x + 5, 50, 7, 10, 3.5, p[3]); d.rrect(x + 6.5, 52, 4, 7, 2, p[5]);
        d.rrect(x + 5, 68, 7, 10, 3.5, p[3]); d.rrect(x + 6.5, 70, 4, 7, 2, p[5]);
      });
      d.line([[50, 9], [50, 1]], 1.6, p[3]); d.poly([[50.8, 1], [58, 3.5], [50.8, 6]], p[5]);
      // keep window
      d.rrect(46, 34, 8, 12, 4, p[3]); d.rrect(48, 36, 4, 9, 2, p[5]);
      // gate
      d.dome(50, 72, 11, 11, p[3]); d.rect(39, 72, 22, 18, p[3]);
      for (let x = 42; x < 60; x += 4) d.rect(x, 63, 1.8, 27, p[2]);
      d.rect(39, 74, 22, 1.8, p[2]); d.rect(39, 81, 22, 1.8, p[2]);
      // banners
      d.poly([[26, 56], [34, 56], [34, 70], [30, 66], [26, 70]], p[4]); d.star(30, 61, 2.6, 1.2, 5, p[5]);
      d.poly([[66, 56], [74, 56], [74, 70], [70, 66], [66, 70]], p[4]); d.star(70, 61, 2.6, 1.2, 5, p[5]);
      // path
      d.poly([[40, 90], [60, 90], [70, 100], [30, 100]], p[2]);
      [[44, 93], [54, 96], [40, 98], [60, 99]].forEach(([x, y]) => d.ell(x, y, 3, 1.5, p[1]));
    } },

  { id: 'wizard', name: 'Wizard Hat', theme: 'Fantasy',
    pal: ['#1b1340', '#5f3dc4', '#9775fa', '#ffd43b', '#8d5524', '#ffffff', '#3bc9db', '#e64980'],
    draw(d, p) {
      d.bg(p[0]);
      // moon and stars
      d.circ(14, 14, 9, p[3]); d.circ(19, 10, 8, p[0]);
      [[40, 6], [86, 10], [6, 44], [94, 34], [70, 4]].forEach(([x, y]) => d.star(x, y, 2.4, 1, 4, p[5]));
      // books
      d.rrect(14, 82, 60, 9, 2, p[6]); d.rect(18, 84, 54, 2, p[5]); d.rect(14, 88, 60, 3, p[6]); d.rect(22, 82, 3, 9, p[3]);
      d.rrect(20, 90, 62, 9, 2, p[7]); d.rect(24, 92, 56, 2, p[5]); d.rect(74, 90, 3, 9, p[3]);
      // brim
      d.ell(46, 76, 36, 9, p[1]); d.ell(46, 74, 33, 6.5, p[2]);
      // cone
      d.path('M26 74 C 34 56, 38 36, 46 22 Q 54 6, 72 10 Q 82 13, 84 22 Q 76 16, 68 20 C 60 28, 60 52, 68 74 Z', p[1]);
      d.path('M30 72 C 37 56, 40 40, 46 26 Q 50 18, 56 14 Q 48 24, 44 40 C 41 52, 38 64, 38 72 Z', p[2]);
      d.circ(85, 25, 4, p[3]);
      // band and buckle
      d.path('M27 64 Q 47 70, 67 64 L 68 72 Q 47 78, 26 72 Z', p[3]);
      d.rrect(41, 63, 11, 11, 1.5, p[4]); d.rrect(43.5, 65.5, 6, 6, 1, p[3]);
      // hat stars & moon
      d.star(50, 50, 4.5, 2, 5, p[3]); d.star(40, 38, 3.2, 1.4, 5, p[3]); d.star(56, 30, 3, 1.3, 5, p[5]);
      d.circ(54, 58, 3.6, p[3]); d.circ(56, 57, 3, p[1]);
      // wand
      d.line([[94, 76], [80, 46]], 3.4, p[4]); d.line([[94, 76], [91, 70]], 3.4, p[3]);
      d.star(79, 42, 6, 2.6, 5, p[5]);
      // magic swirl
      d.spath('M76 40 C 64 34, 70 22, 62 14 C 54 6, 44 12, 36 8', 1.8, p[6]);
      [[70, 26, p[7]], [60, 12, p[3]], [44, 9, p[5]], [90, 50, p[6]], [72, 52, p[7]], [88, 34, p[3]]].forEach(([x, y, c]) => d.star(x, y, 3.2, 1.3, 4, c));
      [[66, 36], [52, 10], [30, 10], [84, 58]].forEach(([x, y]) => d.circ(x, y, 1.6, p[6]));
    } },

  { id: 'mermaid', name: 'Mermaid Tail', theme: 'Fantasy',
    pal: ['#a5d8ff', '#1c7ed6', '#868e96', '#495057', '#cc5de8', '#7b2d8b', '#ffd43b', '#ffffff'],
    draw(d, p) {
      d.bg(p[0]);
      d.circ(84, 14, 9, p[6]);
      [[10, 12], [17, 9], [24, 12]].forEach(([x, y]) => d.circ(x, y, 5, p[7])); d.rect(10, 12, 14, 5, p[7]);
      // sea
      d.rect(0, 46, 100, 54, p[1]);
      [[8, 52], [70, 50], [30, 56], [88, 58]].forEach(([x, y]) => d.line([[x, y], [x + 4, y - 1.5], [x + 8, y]], 1.6, p[7]));
      // rock
      d.path('M4 100 L12 76 Q 26 60, 48 62 Q 74 58, 88 76 L96 100 Z', p[2]);
      d.path('M60 61 Q 78 62, 88 76 L96 100 L74 100 Q 76 80, 60 61 Z', p[3]);
      d.line([[30, 72], [36, 80], [32, 88]], 1.8, p[3]); d.line([[50, 70], [54, 76]], 1.6, p[3]);
      // splash foam around rock
      [[6, 92], [14, 96], [90, 94], [84, 98], [96, 90]].forEach(([x, y]) => d.circ(x, y, 3, p[7]));
      // tail: circles along a curve
      const pt = t => { const a = [26, 76], b = [48, 40], c = [74, 30]; const u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; };
      const N = 26;
      for (let i = 0; i <= N; i++) { const [x, y] = pt(i / N); d.circ(x, y, 11 - 7 * i / N + 1.8, p[5]); }
      for (let i = 0; i <= N; i++) { const [x, y] = pt(i / N); d.circ(x, y, 11 - 7 * i / N, p[4]); }
      // scales
      for (let i = 1; i < N - 3; i += 3) { const [x, y] = pt(i / N), r = 11 - 7 * i / N; for (let k = -1; k <= 1; k++) d.arc(x + k * r * 0.25, y + k * r * 0.45, 3, 1.6, p[5], 0.2, Math.PI - 0.2); }
      // fin
      const [fx, fy] = pt(1);
      d.ell(fx + 4, fy - 9, 7, 14, p[5], 0.9); d.ell(fx + 9, fy + 2, 7, 14, p[5], 2.0);
      d.ell(fx + 4, fy - 9, 5.2, 12, p[4], 0.9); d.ell(fx + 9, fy + 2, 5.2, 12, p[4], 2.0);
      d.line([[fx, fy], [fx + 10, fy - 16]], 1.6, p[5]); d.line([[fx, fy], [fx + 18, fy + 2]], 1.6, p[5]);
      d.line([[fx, fy], [fx + 15, fy - 8]], 1.6, p[5]);
      // starfish & pearls
      d.star(56, 74, 7, 3, 5, p[6]); d.circ(56, 74, 1.6, p[5]);
      [[16, 82], [20, 86], [24, 89], [28, 91]].forEach(([x, y]) => d.circ(x, y, 2, p[7]));
      // shell
      d.dome(42, 90, 7, 7, p[4]); [38, 42, 46].forEach(x => d.line([[42, 90], [x, 84]], 1.6, p[5]));
    } },

  { id: 'mushroom', name: 'Mushroom House', theme: 'Fantasy',
    pal: ['#99e9f2', '#e03131', '#a61e1e', '#ffffff', '#8d5524', '#ffd43b', '#2f9e44', '#69db7c'],
    draw(d, p) {
      d.bg(p[0]);
      // hills
      d.ell(16, 76, 34, 22, p[7]); d.ell(88, 72, 30, 24, p[7]);
      d.rect(0, 84, 100, 16, p[6]);
      // trees in back
      [[8, 50], [92, 46]].forEach(([x, y]) => { d.rect(x - 2, y + 10, 4, 16, p[4]); d.circ(x, y, 9, p[6]); d.circ(x - 3, y - 3, 4, p[7]); });
      // stem
      d.path('M32 90 Q 28 70 38 50 L 62 50 Q 72 70 68 90 Z', p[3]);
      // door
      d.dome(50, 76, 8, 8, p[4]); d.rect(42, 76, 16, 14, p[4]);
      d.rect(49.2, 70, 1.6, 20, p[2]); d.circ(54, 82, 1.6, p[5]);
      // windows
      [[37, 64], [63, 64]].forEach(([x, y]) => { d.circ(x, y, 5.5, p[4]); d.circ(x, y, 3.8, p[5]); d.rect(x - 4, y - 0.8, 8, 1.6, p[4]); d.rect(x - 0.8, y - 4, 1.6, 8, p[4]); });
      // cap
      d.dome(50, 54, 44, 34, p[2]);
      d.dome(48, 52, 41, 31, p[1]);
      d.ell(50, 54, 42, 4.5, p[2]);
      [[30, 36, 5], [50, 30, 6.5], [70, 38, 5], [40, 46, 3.5], [62, 46, 3.5], [18, 46, 3.5], [82, 47, 3.5], [44, 34, 0]].forEach(([x, y, r]) => r && d.circ(x, y, r, p[3]));
      d.arc(48, 52, 36, 2, p[3], Math.PI * 1.2, Math.PI * 1.35);
      // chimney
      d.rect(66, 18, 7, 12, p[4]); d.rect(65, 16, 9, 3, p[2]);
      d.circ(72, 10, 3, p[3]); d.circ(77, 5, 2.4, p[3]);
      // path stones
      [[50, 92, 5], [44, 97, 4.5], [56, 98, 4]].forEach(([x, y, r]) => d.ell(x, y, r, 2, p[7]));
      // flowers & small mushroom
      [[24, 88, p[5]], [30, 94, p[1]], [74, 90, p[3]], [80, 95, p[5]], [12, 94, p[3]]].forEach(([x, y, c]) => { d.circ(x, y, 2.6, c); d.circ(x, y, 1, p[5]); });
      d.rect(86, 80, 5, 8, p[3]); d.dome(88.5, 81, 8, 7, p[1]); d.circ(86, 77, 1.6, p[3]); d.circ(91, 78, 1.4, p[3]);
      // grass tufts
      [6, 20, 38, 64, 96].forEach(x => d.poly([[x - 3, 86], [x, 80], [x + 3, 86]], p[6]));
      // fireflies
      [[20, 24], [84, 26], [10, 34], [92, 60]].forEach(([x, y]) => d.circ(x, y, 1.8, p[5]));
    } },

  { id: 'treasure', name: 'Treasure Chest', theme: 'Fantasy',
    pal: ['#3d2b56', '#a0612b', '#5c3317', '#ffd43b', '#e67700', '#e03131', '#4dabf7', '#ffffff'],
    draw(d, p) {
      d.bg(p[0]);
      // light rays
      for (let i = 0; i < 9; i++) { const a = Math.PI * (1.1 + i * 0.1); d.poly([[50, 50], [50 + Math.cos(a - 0.035) * 70, 50 + Math.sin(a - 0.035) * 70], [50 + Math.cos(a + 0.035) * 70, 50 + Math.sin(a + 0.035) * 70]], p[4]); }
      // floor
      d.rect(0, 84, 100, 16, p[2]); for (let x = 0; x < 100; x += 20) d.rect(x, 84, 1.8, 16, p[0]); d.rect(0, 91, 100, 1.6, p[0]);
      // lid (open, inside)
      d.poly([[16, 50], [84, 50], [80, 18], [20, 18]], p[1]);
      d.poly([[22, 48], [78, 48], [75, 24], [25, 24]], p[2]);
      d.rect(46, 18, 8, 30, p[4]);
      // treasure pile
      d.dome(50, 52, 32, 16, p[3]);
      [[30, 48], [40, 42], [52, 40], [62, 44], [70, 49], [46, 48], [58, 50], [36, 50]].forEach(([x, y]) => { d.circ(x, y, 4, p[4]); d.circ(x, y, 2.6, p[3]); });
      // crown
      d.poly([[38, 40], [38, 30], [43, 35], [48, 27], [53, 35], [58, 30], [58, 40]], p[3]); d.rect(38, 37, 20, 3, p[4]);
      d.circ(48, 33, 2, p[5]); d.circ(48, 27, 1.6, p[7]);
      // gems
      d.poly([[64, 36], [70, 36], [72, 39], [67, 45], [62, 39]], p[6]); d.rect(64, 37, 2, 1.8, p[7]);
      d.poly([[26, 42], [31, 42], [33, 45], [28.5, 50], [24, 45]], p[5]);
      // chest body
      d.rect(14, 50, 72, 36, p[1]);
      [60, 70, 78].forEach(y => d.rect(14, y, 72, 1.8, p[2]));
      d.rect(14, 50, 72, 4, p[4]); d.rect(14, 82, 72, 4, p[4]);
      [16, 78].forEach(x => { d.rect(x, 50, 6, 36, p[4]); [57, 67, 77].forEach(y => d.circ(x + 3, y, 1.6, p[3])); });
      // lock
      d.rrect(43, 54, 14, 16, 3, p[3]); d.circ(50, 60, 2.4, p[2]); d.poly([[48.5, 60], [51.5, 60], [52, 66], [48, 66]], p[2]);
      // necklace draped over front
      d.spath('M30 50 Q 34 66, 42 58', 2, p[7]);
      // spilled coins
      [[8, 90], [92, 94], [20, 96], [80, 90], [64, 97], [36, 94]].forEach(([x, y]) => { d.ell(x, y, 4.5, 2.6, p[4]); d.ell(x, y - 0.6, 3.2, 1.7, p[3]); });
      // sparkles
      [[10, 10], [90, 12], [8, 62], [92, 64], [30, 22], [72, 20]].forEach(([x, y]) => d.star(x, y, 4, 1.2, 4, p[7]));
    } },

  { id: 'potion', name: 'Magic Potion', theme: 'Fantasy',
    pal: ['#1d2b53', '#a5d8ff', '#e64980', '#faa2c1', '#b5651d', '#ffffff', '#8ce99a', '#ffd43b'],
    draw(d, p) {
      d.bg(p[0]);
      // stars
      [[8, 8], [92, 10], [12, 36], [88, 34], [30, 4], [70, 6]].forEach(([x, y]) => d.star(x, y, 3, 1.2, 4, p[7]));
      // shelf
      d.rect(0, 86, 100, 14, p[4]); d.rect(0, 86, 100, 2, p[7]); d.rect(0, 94, 100, 1.8, p[0]);
      // big flask
      d.rect(41, 20, 18, 22, p[1]); d.rect(44.5, 22, 11, 22, p[0]);
      d.circ(50, 62, 26, p[1]); d.circ(50, 62, 22.5, p[0]);
      d.path('M29.5 54 A 22.5 22.5 0 1 0 70.5 54 Z', p[2]);
      d.ell(50, 54, 20.5, 3, p[3]);
      d.path('M32 62 A 18 18 0 0 0 44 80 A 22 22 0 0 1 32 62 Z', p[3]);
      d.arc(50, 62, 19, 2.4, p[5], Math.PI * 1.15, Math.PI * 1.4);
      [[44, 66, 3], [56, 70, 2.2], [52, 60, 1.8], [60, 62, 2.6]].forEach(([x, y, r]) => d.circ(x, y, r, p[3]));
      // neck rim + cork
      d.rrect(38, 17, 24, 5, 2, p[1]);
      d.rrect(43, 8, 14, 11, 2, p[4]); d.rect(46, 10, 1.8, 7, p[7]);
      // heart label
      d.circ(46.5, 74, 3.2, p[7]); d.circ(53.5, 74, 3.2, p[7]); d.poly([[43.4, 75], [56.6, 75], [50, 82]], p[7]);
      // bubbles rising
      [[52, 30, 2.2, p[3]], [48, 38, 1.8, p[5]], [56, 4, 2.4, p[3]], [62, 12, 1.8, p[5]], [38, 6, 2, p[6]]].forEach(([x, y, r, c]) => d.circ(x, y, r, c));
      // left tall bottle (green)
      d.rrect(8, 52, 18, 34, 4, p[1]); d.rrect(10.5, 62, 13, 22, 3, p[6]); d.rect(12, 44, 10, 10, p[1]); d.rrect(11, 39, 12, 6, 1.5, p[4]);
      d.rect(12, 64, 2, 14, p[5]); d.rect(10.5, 70, 13, 6, p[7]);
      // right round bottle (gold)
      d.circ(82, 74, 12, p[1]); d.circ(82, 74, 9.5, p[0]); d.path('M73 76 A 9.5 9.5 0 0 0 91 76 Z', p[7]);
      d.rect(78, 56, 8, 8, p[1]); d.rrect(77, 52, 10, 5, 1.5, p[4]);
      d.circ(78, 80, 1.6, p[5]); d.circ(85, 79, 1.6, p[5]);
      // sparkles
      d.star(30, 30, 5, 1.6, 4, p[5]); d.star(72, 40, 4, 1.4, 4, p[6]); d.star(26, 74, 3, 1, 4, p[3]);
    } },
);
