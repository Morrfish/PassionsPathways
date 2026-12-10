// Pixel Pour: Holidays pictures. Each draw() works in a 100x100 space; colors only from pal.
window.PP_ART.push(
  { id: 'xmastree', name: 'Holiday Tree', theme: 'Holidays',
    pal: ['#13294b', '#1e7b3c', '#51cf66', '#8d5524', '#ffd43b', '#e03131', '#ffffff', '#74c0fc'],
    draw(d, p) {
      d.bg(p[0]);
      [[8, 10], [22, 24], [90, 12], [80, 30], [12, 44], [90, 50], [32, 6], [70, 6], [6, 66], [94, 72]].forEach(([x, y]) => d.star(x, y, 2.6, 1, 4, p[6]));
      // snowy ground
      d.ell(50, 104, 80, 22, p[7]); d.ell(46, 106, 80, 22, p[6]);
      // trunk
      d.rect(42, 76, 16, 14, p[3]); d.rect(52, 76, 5, 14, p[1]); d.rect(52, 76, 2, 14, p[3]);
      // tiers: dark base, light left highlight
      [[14, 40, 20], [27, 59, 29], [41, 80, 38]].forEach(([t, b, w]) => {
        d.poly([[50, t], [50 - w, b], [50 + w, b]], p[1]);
        d.poly([[50, t + 3], [50 - w + 5, b - 2], [44, b - 2]], p[2]);
        for (let x = 50 - w + 4; x <= 50 + w - 3; x += 7) d.circ(x, b - 0.5, 3, p[1]);
      });
      // garlands
      d.line([[38, 31], [52, 36], [63, 33]], 2.2, p[4]);
      d.line([[30, 50], [50, 56], [72, 50]], 2.2, p[4]);
      d.line([[22, 69], [48, 76], [80, 68]], 2.2, p[4]);
      // ornaments
      [[44, 26, 5], [58, 44, 5], [36, 56, 7], [66, 62, 5], [50, 66, 7], [28, 74, 5], [74, 76, 7]].forEach(([x, y, k]) => { d.circ(x, y, 3.2, p[k]); });
      [[56, 26], [40, 44], [24, 64], [60, 74], [42, 72]].forEach(([x, y]) => d.circ(x, y, 3, p[7]));
      // star
      d.star(50, 13, 10, 4.2, 5, p[4]);
      d.star(50, 13, 4, 1.8, 5, p[6]);
      // presents
      d.rect(10, 82, 20, 13, p[5]); d.rect(18, 82, 4, 13, p[4]); d.rect(10, 87, 20, 3, p[4]);
      d.ell(16, 80, 4, 2.5, p[4]); d.ell(24, 80, 4, 2.5, p[4]);
      d.rect(68, 83, 22, 12, p[7]); d.rect(77, 83, 4, 12, p[5]); d.rect(68, 87, 22, 3, p[5]);
      d.ell(75, 81, 4, 2.5, p[5]); d.ell(83, 81, 4, 2.5, p[5]);
      d.rect(32, 88, 12, 9, p[4]); d.rect(36.5, 88, 3, 9, p[5]);
    } },

  { id: 'snowman', name: 'Snowman', theme: 'Holidays',
    pal: ['#3b5bdb', '#ffffff', '#a5d8ff', '#212529', '#ff922b', '#e03131', '#8d5524', '#2b8a3e'],
    draw(d, p) {
      d.bg(p[0]);
      // pine trees
      const pine = (x, y, s) => { d.rect(x - 1.5 * s, y, 3 * s, 6 * s, p[6]); d.poly([[x, y - 22 * s], [x - 10 * s, y - 6 * s], [x + 10 * s, y - 6 * s]], p[7]); d.poly([[x, y - 14 * s], [x - 12 * s, y + 1 * s], [x + 12 * s, y + 1 * s]], p[7]); d.poly([[x, y - 22 * s], [x - 4 * s, y - 15 * s], [x + 2 * s, y - 16 * s]], p[1]); };
      pine(12, 66, 1.1); pine(88, 62, 1.2); pine(26, 70, 0.7);
      // snow hills
      d.ell(20, 98, 50, 20, p[2]); d.ell(85, 96, 40, 18, p[2]); d.ell(50, 102, 70, 14, p[1]);
      // arms
      d.line([[36, 50], [16, 36]], 2.6, p[6]); d.line([[22, 40], [17, 31]], 2, p[6]); d.line([[20, 39], [11, 38]], 2, p[6]);
      d.line([[64, 50], [84, 36]], 2.6, p[6]); d.line([[78, 40], [83, 31]], 2, p[6]); d.line([[80, 39], [89, 38]], 2, p[6]);
      d.circ(17, 35, 3.6, p[4]); d.circ(83, 35, 3.6, p[4]); d.ell(14, 32, 1.8, 3, p[4], -0.5); d.ell(86, 32, 1.8, 3, p[4], 0.5);
      // snow balls with shading
      [[50, 76, 21], [50, 50, 15.5], [50, 28, 12]].forEach(([x, y, r]) => { d.circ(x, y, r, p[2]); d.circ(x - 2.5, y - 2.5, r - 2.5, p[1]); });
      // hat
      d.rect(35, 16, 30, 4, p[3]); d.rect(40, 1, 20, 16, p[3]); d.rect(40, 11, 20, 4, p[5]);
      // face
      d.circ(45, 25, 2, p[3]); d.circ(55, 25, 2, p[3]);
      d.poly([[48.5, 27], [49, 33], [68, 31]], p[4]); d.line([[60, 29.5], [61, 32]], 1.6, p[6]);
      [[43, 34], [46.5, 36], [50.5, 36.5], [54.5, 35.5]].forEach(([x, y]) => d.circ(x, y, 1.3, p[3]));
      // scarf
      d.rrect(36, 37, 28, 6, 3, p[5]); d.rect(55, 40, 7, 16, p[5]);
      d.rect(55, 44, 7, 2.2, p[1]); d.rect(55, 50, 7, 2.2, p[1]); d.rect(42, 38, 2.4, 5, p[1]); d.rect(49, 38, 2.4, 5, p[1]);
      // buttons
      d.circ(48, 49, 2.2, p[3]); d.circ(48, 57, 2.2, p[3]); d.circ(48, 70, 2.4, p[3]); d.circ(48, 80, 2.4, p[3]);
      // snowflakes
      [[8, 10], [28, 20], [74, 10], [92, 26], [68, 24], [8, 34], [30, 44], [74, 56], [94, 80], [6, 82], [20, 6], [86, 6]].forEach(([x, y]) => d.circ(x, y, 1.6, p[1]));
    } },

  { id: 'pumpkin', name: 'Jack-o-Lantern', theme: 'Holidays',
    pal: ['#2b1a4a', '#fd7e14', '#b8460b', '#5c940d', '#111111', '#ffd43b', '#868e96'],
    draw(d, p) {
      d.bg(p[0]);
      // moon
      d.circ(80, 16, 11, p[5]); d.circ(86, 12, 9, p[0]);
      // bats
      const bat = (x, y, s) => { d.path(`M${x} ${y} Q ${x - 5 * s} ${y - 6 * s} ${x - 11 * s} ${y - 3 * s} Q ${x - 8 * s} ${y} ${x - 9 * s} ${y + 3 * s} Q ${x - 5 * s} ${y + 1 * s} ${x} ${y + 3 * s} Q ${x + 5 * s} ${y + 1 * s} ${x + 9 * s} ${y + 3 * s} Q ${x + 8 * s} ${y} ${x + 11 * s} ${y - 3 * s} Q ${x + 5 * s} ${y - 6 * s} ${x} ${y} Z`, p[4]); d.circ(x, y + 1, 2.2 * s, p[4]); };
      bat(20, 14, 1); bat(48, 8, 0.8); bat(66, 30, 0.7);
      // hill, tombstones, fence
      d.ell(50, 106, 90, 26, p[4]);
      d.rrect(2, 60, 13, 24, 6, p[6]); d.rect(7, 64, 3, 11, p[4]); d.rect(4.5, 67, 8, 2.6, p[4]);
      d.rrect(86, 58, 12, 26, 6, p[6]); d.rect(88.5, 66, 7, 2.2, p[4]); d.rect(88.5, 71, 7, 2.2, p[4]);
      // stem + vine
      d.poly([[46, 30], [54, 30], [58, 16], [52, 14]], p[3]);
      d.spath('M54 30 C 64 22, 72 30, 66 36 C 62 40, 58 34, 62 32', 2, p[3]);
      d.ell(40, 26, 7, 3.5, p[3], -0.5); d.line([[34, 29], [46, 23]], 1.6, p[2]);
      // pumpkin body: outline then lobes
      d.ell(50, 62, 36, 30, p[2]);
      d.ell(31, 62, 16, 27.5, p[1]); d.ell(69, 62, 16, 27.5, p[1]); d.ell(50, 62, 18, 29, p[1]);
      d.arc(50, 62, 27, 2.2, p[2], -2.1, -1.0); d.arc(50, 62, 27, 2.2, p[2], 1.0, 2.1);
      d.ering(40, 62, 6, 27, 2, p[2], 0, Math.PI * 0.55, Math.PI * 1.45);
      d.ering(60, 62, 6, 27, 2, p[2], 0, -Math.PI * 0.45, Math.PI * 0.45);
      d.ell(24, 54, 3, 8, p[5], 0.25);
      // face: black cut with yellow glow
      const cut = (pts, inner) => { d.poly(pts, p[4]); d.poly(inner, p[5]); };
      cut([[28, 54], [44, 54], [36, 40]], [[31, 52.5], [41, 52.5], [36, 44]]);
      cut([[56, 54], [72, 54], [64, 40]], [[59, 52.5], [69, 52.5], [64, 44]]);
      cut([[46, 63], [54, 63], [50, 56]], [[48, 62], [52, 62], [50, 59]]);
      d.poly([[24, 66], [76, 66], [70, 82], [62, 76], [56, 84], [50, 78], [44, 84], [38, 76], [30, 82]], p[4]);
      d.poly([[28, 68], [72, 68], [68, 78], [62, 73], [56, 80], [50, 75], [44, 80], [38, 73], [32, 78]], p[5]);
      d.rect(46, 66, 5, 6, p[4]); d.rect(58, 66, 5, 5, p[4]);
      // stars
      [[8, 30], [34, 4], [62, 6], [94, 38], [12, 46]].forEach(([x, y]) => d.star(x, y, 2.4, 1, 4, p[5]));
    } },

  { id: 'gift', name: 'Gift Box', theme: 'Holidays',
    pal: ['#fff0f6', '#4c6ef5', '#283b9e', '#ffd43b', '#e67700', '#e64980', '#40c057'],
    draw(d, p) {
      d.bg(p[0]);
      // confetti
      [[8, 10, 5], [90, 14, 6], [12, 86, 6], [92, 84, 5], [6, 50, 3], [94, 50, 5], [26, 8, 6], [74, 6, 3], [50, 96, 5], [30, 95, 3], [72, 96, 6]].forEach(([x, y, k]) => d.circ(x, y, 2.4, p[k]));
      [[18, 24, 3], [84, 32, 5], [8, 68, 6], [94, 66, 3]].forEach(([x, y, k]) => d.star(x, y, 4, 1.8, 5, p[k]));
      // box front & side
      d.rect(16, 48, 54, 42, p[1]);
      d.poly([[70, 48], [84, 40], [84, 82], [70, 90]], p[2]);
      // lid
      d.poly([[12, 38], [28, 30], [90, 30], [74, 38]], p[1]);
      d.rect(12, 38, 62, 12, p[1]);
      d.poly([[74, 38], [90, 30], [90, 42], [74, 50]], p[2]);
      d.line([[12, 38], [74, 38], [90, 30]], 1.8, p[2]); d.line([[12, 38], [28, 30], [90, 30]], 1.8, p[2]);
      d.rect(16, 50, 54, 2.5, p[2]);
      // ribbon
      d.rect(39, 38, 10, 52, p[3]); d.rect(46, 38, 3, 52, p[4]);
      d.poly([[40, 38], [50, 38], [62, 30], [52, 30]], p[3]);
      d.poly([[74, 41], [90, 33], [90, 38], [74, 46]], p[4]);
      d.poly([[70, 62], [84, 54], [84, 60], [70, 68]], p[4]);
      d.rect(16, 62, 54, 7, p[3]); d.rect(16, 66.5, 54, 2.5, p[4]);
      // bow
      d.ell(38, 24, 14, 8, p[3], 0.35); d.ell(64, 24, 14, 8, p[3], -0.35);
      d.ell(40, 25, 7, 3.5, p[4], 0.35); d.ell(62, 25, 7, 3.5, p[4], -0.35);
      d.poly([[46, 30], [36, 44], [42, 42], [44, 46], [50, 32]], p[3]);
      d.poly([[54, 30], [64, 44], [58, 42], [56, 46], [50, 32]], p[4]);
      d.circ(51, 28, 6, p[3]); d.circ(52, 29, 3, p[4]);
      // tag
      d.line([[56, 32], [62, 54]], 1.6, p[5]);
      d.poly([[56, 54], [68, 54], [70, 58], [68, 66], [56, 66]], p[5]);
      d.circ(66, 58, 1.6, p[0]);
      // polka dots on box
      [[24, 56], [32, 78], [58, 78], [26, 84], [62, 56], [22, 74]].forEach(([x, y]) => d.circ(x, y, 2.6, p[6]));
    } },

  { id: 'gingerbread', name: 'Gingerbread Friend', theme: 'Holidays',
    pal: ['#c92a2a', '#d9822b', '#6b3410', '#ffffff', '#40c057', '#ffd43b', '#f783ac'],
    draw(d, p) {
      d.bg(p[0]);
      // snowflakes + candy stripes background
      [[10, 10], [88, 12], [8, 52], [92, 50], [14, 88], [88, 88], [30, 6], [70, 6]].forEach(([x, y]) => { d.line([[x - 4, y], [x + 4, y]], 1.6, p[3]); d.line([[x - 2, y - 3.5], [x + 2, y + 3.5]], 1.6, p[3]); d.line([[x - 2, y + 3.5], [x + 2, y - 3.5]], 1.6, p[3]); });
      // plate
      d.ell(50, 94, 44, 8, p[3]); d.ell(50, 94, 38, 5, p[6]); d.ell(50, 94, 32, 3, p[3]);
      [[20, 22], [80, 24], [24, 68], [78, 66]].forEach(([x, y]) => d.star(x, y, 4, 1.8, 5, p[5]));
      // cookie outline (dark) then cookie
      const shape = (c, e) => {
        d.circ(50, 24, 15 + e, c);
        d.line([[36, 48], [16, 38]], 13 + 2 * e, c); d.line([[64, 48], [84, 38]], 13 + 2 * e, c);
        d.line([[43, 70], [32, 88]], 14 + 2 * e, c); d.line([[57, 70], [68, 88]], 14 + 2 * e, c);
        d.ell(50, 56, 17 + e, 20 + e, c);
      };
      shape(p[2], 2); shape(p[1], 0);
      // icing zigzags
      const zig = (x, y, h, n) => { const pts = []; for (let i = 0; i <= n; i++) pts.push([x + (i % 2 ? 3 : -3), y + i * h / n]); d.line(pts, 1.8, p[3]); };
      d.line([[20, 33], [17, 37], [20, 41], [17, 45]], 1.8, p[3]); d.line([[80, 33], [83, 37], [80, 41], [83, 45]], 1.8, p[3]);
      d.line([[26, 84], [30, 81], [33, 85], [37, 82], [40, 86]], 1.8, p[3]);
      d.line([[60, 86], [63, 82], [67, 85], [70, 81], [74, 84]], 1.8, p[3]);
      // face
      d.circ(44, 21, 2.8, p[3]); d.circ(56, 21, 2.8, p[3]); d.circ(44.5, 21.5, 1.5, p[2]); d.circ(56.5, 21.5, 1.5, p[2]);
      d.circ(39, 28, 3, p[6]); d.circ(61, 28, 3, p[6]);
      d.arc(50, 25, 7, 1.8, p[3], 0.3, Math.PI - 0.3);
      // icing hair swirl
      d.arc(50, 24, 12, 1.8, p[3], Math.PI * 1.15, Math.PI * 1.85);
      // bow tie
      d.poly([[40, 38], [50, 42], [40, 46]], p[4]); d.poly([[60, 38], [50, 42], [60, 46]], p[4]); d.circ(50, 42, 2.4, p[5]);
      // gumdrop buttons
      d.dome(50, 54, 4, 4, p[0]); d.rect(46, 54, 8, 1.6, p[0]);
      d.dome(50, 63, 4, 4, p[5]); d.rect(46, 63, 8, 1.6, p[5]);
      d.dome(50, 72, 4, 4, p[4]); d.rect(46, 72, 8, 1.6, p[4]);
    } },

  { id: 'easter', name: 'Egg Basket', theme: 'Holidays',
    pal: ['#a5d8ff', '#40c057', '#b5763a', '#5c3a1a', '#f783ac', '#ffd43b', '#9775fa', '#ffffff'],
    draw(d, p) {
      d.bg(p[0]);
      // sun and clouds
      d.circ(86, 12, 9, p[5]);
      [[18, 14], [26, 11], [33, 15]].forEach(([x, y]) => d.circ(x, y, 6, p[7])); d.rect(18, 14, 16, 6, p[7]);
      // grass hill
      d.ell(50, 100, 80, 26, p[1]);
      for (let x = 2; x < 100; x += 6) d.poly([[x - 3, 78], [x, 70 + (x % 4)], [x + 3, 78]], p[1]);
      // flowers
      const flower = (x, y, c) => { d.line([[x, y], [x, y + 10]], 1.8, p[1]); [0, 1, 2, 3, 4].forEach(i => { const a = i * 1.2566; d.circ(x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2, 2.4, c); }); d.circ(x, y, 2, p[5]); };
      flower(10, 64, p[7]); flower(90, 60, p[4]); flower(18, 82, p[6]); flower(84, 84, p[7]);
      // handle
      d.ering(50, 58, 30, 44, 4.5, p[3], 0, Math.PI, Math.PI * 2);
      d.ering(50, 58, 30, 44, 2, p[2], 0, Math.PI * 1.05, Math.PI * 1.95);
      // eggs in basket
      const egg = (x, y, c, s, r) => { d.ell(x, y, 9, 12, c, r); d.line([[x - 8, y - 1], [x - 4, y - 5], [x, y - 1], [x + 4, y - 5], [x + 8, y - 1]], 2, s); d.line([[x - 7.5, y + 4.5], [x + 7.5, y + 4.5]], 2, s); };
      egg(31, 46, p[4], p[7], -0.4); egg(69, 46, p[6], p[5], 0.4); egg(50, 38, p[5], p[4], 0); egg(40, 52, p[7], p[6], -0.15); egg(60, 52, p[4], p[5], 0.15);
      // grass in basket
      for (let x = 24; x <= 76; x += 5) d.poly([[x - 3, 62], [x + 1, 55 + (x % 3) * 2], [x + 3, 62]], p[1]);
      // basket body with weave
      d.path('M20 60 L80 60 L72 92 L28 92 Z', p[2]);
      for (let y = 64; y < 92; y += 7) d.rect(20, y, 60, 2, p[3]);
      for (let x = 26; x < 78; x += 8) d.line([[x, 61], [x + (50 - x) * 0.15, 91]], 1.8, p[3]);
      d.rrect(17, 57, 66, 6, 3, p[3]); d.rrect(19, 58, 62, 2.2, 1, p[2]);
      // egg on grass
      d.ell(88, 92, 6, 7.5, p[5], 0.4); d.line([[83, 91], [93, 94]], 1.8, p[6]);
      d.ell(10, 94, 5.5, 7, p[6], -0.4); d.line([[5, 94], [15, 92]], 1.8, p[7]);
    } },

  { id: 'fireworks', name: 'Fireworks', theme: 'Holidays',
    pal: ['#0b1033', '#3b4b8a', '#ffd43b', '#ff6b6b', '#4dabf7', '#69db7c', '#ffffff', '#f783ac'],
    draw(d, p) {
      d.bg(p[0]);
      const burst = (x, y, r, c1, c2, n) => {
        for (let i = 0; i < n; i++) {
          const a = i * Math.PI * 2 / n;
          d.line([[x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3], [x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85]], 2, c1);
          d.circ(x + Math.cos(a) * r, y + Math.sin(a) * r, 1.8, c2);
        }
        d.circ(x, y, r * 0.18, c2);
      };
      burst(28, 24, 18, p[3], p[2], 14);
      burst(72, 20, 16, p[4], p[6], 12);
      burst(52, 44, 12, p[5], p[2], 10);
      burst(86, 50, 9, p[7], p[6], 9);
      burst(12, 52, 8, p[2], p[7], 8);
      // rising trails
      d.line([[52, 70], [52, 58]], 1.6, p[2]);
      [[40, 6], [94, 8], [4, 8], [60, 4]].forEach(([x, y]) => d.star(x, y, 2.2, 0.9, 4, p[6]));
      // city skyline
      const bld = [[0, 70, 12], [10, 62, 10], [20, 74, 10], [29, 56, 12], [41, 68, 9], [50, 60, 12], [62, 72, 9], [70, 54, 11], [81, 66, 9], [89, 60, 11]];
      bld.forEach(([x, y, w]) => d.rect(x, y, w, 100 - y, p[1]));
      d.poly([[29, 56], [35, 48], [41, 56]], p[1]); d.rect(75, 44, 1.8, 10, p[1]);
      // windows
      bld.forEach(([x, y, w], i) => { for (let yy = y + 4; yy < 86; yy += 6) for (let xx = x + 2; xx < x + w - 2; xx += 4) if ((xx * 7 + yy * 3 + i) % 5 < 3) d.rect(xx, yy, 2, 2.4, p[2]); });
      // water with reflections
      d.rect(0, 88, 100, 12, p[0]);
      [[10, 91, 3], [30, 94, 2], [52, 91, 5], [72, 95, 4], [88, 92, 3], [20, 97, 7], [62, 98, 2]].forEach(([x, y, k]) => d.rect(x - 5, y, 10, 1.8, p[k]));
    } },

  { id: 'turkey', name: 'Thankful Turkey', theme: 'Holidays',
    pal: ['#fff3bf', '#8d5524', '#4a2a10', '#e8590c', '#ffd43b', '#e03131', '#2f9e44', '#ffffff'],
    draw(d, p) {
      d.bg(p[0]);
      // ground and leaves
      d.rect(0, 86, 100, 14, p[6]);
      [[10, 92, 3, 0.5], [88, 94, 5, -0.6], [24, 96, 4, 1], [76, 90, 4, 0.2], [50, 97, 3, -0.3]].forEach(([x, y, k, r]) => { d.ell(x, y, 5, 2.6, p[k], r); });
      // fence
      d.rect(0, 70, 100, 3, p[7]); d.rect(0, 78, 100, 3, p[7]);
      for (let x = 4; x < 100; x += 10) { d.rect(x, 64, 5, 22, p[7]); d.poly([[x, 64], [x + 2.5, 60], [x + 5, 64]], p[7]); }
      // tail fan: three layers
      const fan = (r, w, cols) => { for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.0 + i / 10) ; d.ell(50 + Math.cos(a) * r, 58 + Math.sin(a) * r, w, r * 0.5, cols[i % cols.length], a + Math.PI / 2); } };
      fan(34, 7.5, [p[5], p[3], p[4]]);
      fan(26, 6.5, [p[3], p[4], p[5]]);
      fan(18, 5.5, [p[4], p[5], p[3]]);
      // feather tips
      for (let i = 0; i <= 10; i++) { const a = Math.PI * (1 + i / 10); d.circ(50 + Math.cos(a) * 45, 58 + Math.sin(a) * 45, 2, p[2]); }
      // body
      d.ell(50, 66, 20, 20, p[2]); d.ell(49, 65, 18, 18.5, p[1]);
      d.ell(44, 70, 7, 11, p[2], 0.3); d.ell(56, 70, 7, 11, p[2], -0.3);
      d.ell(43, 69, 5, 9, p[1], 0.3); d.ell(57, 69, 5, 9, p[1], -0.3);
      // head and neck
      d.ell(50, 44, 9, 13, p[1]);
      d.circ(46, 40, 3.6, p[7]); d.circ(54, 40, 3.6, p[7]); d.circ(46.5, 40.5, 1.7, p[2]); d.circ(54.5, 40.5, 1.7, p[2]);
      d.poly([[46, 46], [54, 46], [50, 52]], p[4]);
      d.ell(52.5, 53, 2.6, 4.5, p[5]);
      // feet
      d.line([[44, 84], [44, 90], [40, 93]], 2, p[3]); d.line([[44, 90], [47, 93]], 2, p[3]);
      d.line([[56, 84], [56, 90], [52, 93]], 2, p[3]); d.line([[56, 90], [60, 93]], 2, p[3]);
      // pilgrim-free decoration: little acorns
      d.ell(10, 80, 3.5, 4, p[1]); d.dome(10, 77, 4.5, 3, p[2]);
      d.ell(90, 80, 3.5, 4, p[1]); d.dome(90, 77, 4.5, 3, p[2]);
    } },
);
