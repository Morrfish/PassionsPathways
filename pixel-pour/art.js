// Pixel Pour built-in pictures. Each is drawn on a 100x100 space with flat colors
// from its palette (palette[0] is the background). The game turns it into sand.
window.PP_ART = [
  // ---------------- Animals ----------------
  { id: 'cat', name: 'Kitty', theme: 'Animals',
    pal: ['#8fd3ff', '#f39c34', '#ff8fb1', '#ffffff', '#2b2b2b'],
    draw(d, p) {
      d.bg(p[0]);
      d.poly([[18, 50], [24, 10], [48, 30]], p[1]); d.poly([[82, 50], [76, 10], [52, 30]], p[1]);
      d.poly([[25, 40], [27, 20], [40, 31]], p[2]); d.poly([[75, 40], [73, 20], [60, 31]], p[2]);
      d.ell(50, 58, 35, 31, p[1]);
      d.ell(50, 73, 18, 12, p[3]);
      d.circ(37, 52, 5.5, p[4]); d.circ(63, 52, 5.5, p[4]);
      d.poly([[44, 64], [56, 64], [50, 71]], p[2]);
      d.line([[50, 70], [50, 77]], 2.2, p[4]);
      d.line([[30, 70], [10, 66]], 2.2, p[4]); d.line([[70, 70], [90, 66]], 2.2, p[4]);
    } },
  { id: 'fish', name: 'Goldfish', theme: 'Animals',
    pal: ['#1e6fd9', '#ffb000', '#ff6a00', '#ffffff', '#1d1d1d', '#9fd8ff'],
    draw(d, p) {
      d.bg(p[0]);
      d.circ(82, 22, 5, p[5]); d.circ(88, 9, 3.5, p[5]); d.circ(73, 34, 3.5, p[5]);
      d.poly([[68, 50], [95, 28], [95, 72]], p[2]);
      d.poly([[32, 32], [50, 14], [62, 34]], p[2]);
      d.ell(44, 52, 32, 22, p[1]);
      d.ell(54, 52, 4, 19, p[2]);
      d.poly([[40, 70], [52, 86], [56, 70]], p[2]);
      d.circ(26, 46, 7, p[3]); d.circ(24, 46, 3.5, p[4]);
      d.line([[14, 58], [20, 60]], 2.4, p[4]);
    } },
  { id: 'ladybug', name: 'Ladybug', theme: 'Animals',
    pal: ['#7ed957', '#e63946', '#1d1d1d', '#ffffff'],
    draw(d, p) {
      d.bg(p[0]);
      d.line([[42, 22], [33, 7]], 2.6, p[2]); d.line([[58, 22], [67, 7]], 2.6, p[2]);
      d.circ(33, 7, 3.5, p[2]); d.circ(67, 7, 3.5, p[2]);
      d.circ(50, 28, 15, p[2]);
      d.circ(50, 60, 33, p[1]);
      d.line([[50, 30], [50, 93]], 2.6, p[2]);
      [[36, 48], [64, 48], [31, 70], [69, 70], [42, 84], [58, 84]].forEach(([x, y]) => d.circ(x, y, 6, p[2]));
      d.circ(44, 25, 3.2, p[3]); d.circ(56, 25, 3.2, p[3]);
    } },
  { id: 'penguin', name: 'Penguin', theme: 'Animals',
    pal: ['#bfe6ff', '#222831', '#ffffff', '#ff9a1f'],
    draw(d, p) {
      d.bg(p[0]);
      d.rect(0, 88, 100, 12, p[2]);
      d.ell(26, 58, 7, 20, p[1], 0.35); d.ell(74, 58, 7, 20, p[1], -0.35);
      d.ell(50, 56, 26, 36, p[1]);
      d.ell(50, 63, 18, 27, p[2]);
      d.circ(50, 28, 18, p[1]);
      d.ell(43, 30, 7, 9, p[2]); d.ell(57, 30, 7, 9, p[2]);
      d.circ(44, 31, 2.8, p[1]); d.circ(56, 31, 2.8, p[1]);
      d.poly([[44, 37], [56, 37], [50, 45]], p[3]);
      d.ell(40, 91, 9, 4, p[3]); d.ell(60, 91, 9, 4, p[3]);
    } },

  // ---------------- Food ----------------
  { id: 'watermelon', name: 'Watermelon', theme: 'Food',
    pal: ['#fff4d6', '#2f9e44', '#a9e34b', '#ff4d6d', '#222222'],
    draw(d, p) {
      d.bg(p[0]);
      d.half(50, 34, 46, p[1]); d.half(50, 34, 40, p[2]); d.half(50, 34, 35, p[3]);
      [[30, 44], [50, 42], [70, 44], [40, 56], [60, 56], [50, 66], [22, 38], [78, 38]].forEach(([x, y]) => d.ell(x, y, 2.4, 3.6, p[4]));
    } },
  { id: 'icecream', name: 'Ice Cream', theme: 'Food',
    pal: ['#ffd6e8', '#d4a056', '#ff7eb6', '#7fe0c3', '#e01e37', '#8a5a2b'],
    draw(d, p) {
      d.bg(p[0]);
      d.poly([[30, 52], [70, 52], [50, 97]], p[1]);
      d.line([[36, 60], [56, 86]], 2.2, p[5]); d.line([[46, 54], [62, 74]], 2.2, p[5]);
      d.line([[64, 60], [44, 86]], 2.2, p[5]); d.line([[54, 54], [38, 74]], 2.2, p[5]);
      d.circ(50, 46, 21, p[3]);
      d.circ(50, 27, 17, p[2]);
      d.circ(53, 9, 6.5, p[4]);
    } },
  { id: 'donut', name: 'Donut', theme: 'Food',
    pal: ['#a5d8ff', '#e0a96d', '#ff66b3', '#ffe066', '#ffffff'],
    draw(d, p) {
      d.bg(p[0]);
      d.circ(50, 52, 42, p[1]);
      d.circ(50, 48, 35, p[2]);
      [[22, 62], [36, 76], [64, 76], [78, 62]].forEach(([x, y]) => d.circ(x, y, 7, p[2]));
      d.circ(50, 50, 15, p[1]); d.circ(50, 50, 11, p[0]);
      const sp = [[30, 30, 0.6, 3], [44, 22, -0.4, 4], [62, 24, 0.9, 3], [72, 38, -0.7, 4], [26, 48, 1.2, 4], [70, 58, 0.3, 3], [36, 64, -1, 3], [56, 70, 0.5, 4], [40, 38, 0.2, 4], [62, 42, -0.3, 3]];
      sp.forEach(([x, y, a, c]) => d.line([[x - 3 * Math.cos(a), y - 3 * Math.sin(a)], [x + 3 * Math.cos(a), y + 3 * Math.sin(a)]], 2.6, p[c]));
    } },
  { id: 'strawberry', name: 'Strawberry', theme: 'Food',
    pal: ['#fff3bf', '#e03131', '#2b8a3e', '#ffd43b'],
    draw(d, p) {
      d.bg(p[0]);
      d.ell(50, 50, 33, 28, p[1]);
      d.poly([[18, 52], [82, 52], [50, 95]], p[1]);
      d.ell(39, 25, 13, 5, p[2], 0.35); d.ell(61, 25, 13, 5, p[2], -0.35); d.ell(50, 23, 5, 10, p[2]);
      d.rect(47, 6, 5, 14, p[2]);
      [[36, 40], [50, 38], [64, 40], [30, 54], [44, 52], [58, 52], [70, 54], [38, 66], [52, 66], [64, 66], [46, 78], [56, 80]].forEach(([x, y]) => d.ell(x, y, 2, 3, p[3]));
    } },

  // ---------------- Space ----------------
  { id: 'rocket', name: 'Rocket', theme: 'Space',
    pal: ['#1b1f4b', '#e9ecef', '#ff4757', '#4dabf7', '#ffa94d'],
    draw(d, p) {
      d.bg(p[0]);
      [[12, 15], [86, 20], [18, 70], [82, 76], [70, 8], [10, 42], [90, 50]].forEach(([x, y]) => d.circ(x, y, 1.9, p[4]));
      d.poly([[40, 78], [60, 78], [50, 99]], p[4]);
      d.poly([[38, 56], [22, 82], [38, 78]], p[2]); d.poly([[62, 56], [78, 82], [62, 78]], p[2]);
      d.rrect(37, 28, 26, 52, 6, p[1]);
      d.poly([[37, 31], [63, 31], [50, 6]], p[2]);
      d.circ(50, 46, 8, p[2]); d.circ(50, 46, 5.5, p[3]);
      d.rect(47, 62, 6, 18, p[2]);
    } },
  { id: 'planet', name: 'Ringed Planet', theme: 'Space',
    pal: ['#0b0d2e', '#9775fa', '#ffd43b', '#ffffff', '#e599f7'],
    draw(d, p) {
      d.bg(p[0]);
      [[10, 12], [88, 14], [16, 84], [84, 88], [70, 6], [30, 6], [92, 60], [6, 56]].forEach(([x, y]) => d.circ(x, y, 1.8, p[3]));
      d.ering(50, 52, 44, 12, 4, p[2], -0.3, Math.PI, Math.PI * 2);
      d.circ(50, 52, 26, p[1]);
      d.ell(50, 44, 24, 3.5, p[4]); d.ell(50, 60, 23, 3.5, p[4]);
      d.ering(50, 52, 44, 12, 4, p[2], -0.3, 0, Math.PI);
    } },
  { id: 'alien', name: 'Alien Pal', theme: 'Space',
    pal: ['#2b124c', '#69db7c', '#111111', '#ffffff', '#adb5bd'],
    draw(d, p) {
      d.bg(p[0]);
      d.line([[40, 18], [31, 4]], 3, p[1]); d.line([[60, 18], [69, 4]], 3, p[1]);
      d.circ(31, 4, 4, p[1]); d.circ(69, 4, 4, p[1]);
      d.ell(50, 86, 44, 11, p[4]);
      d.ell(50, 46, 28, 32, p[1]);
      d.ell(38, 46, 9, 13, p[2], 0.45); d.ell(62, 46, 9, 13, p[2], -0.45);
      d.circ(35, 41, 2.8, p[3]); d.circ(59, 41, 2.8, p[3]);
      d.ell(50, 66, 7, 3, p[2]);
    } },
  { id: 'moon', name: 'Moon & Stars', theme: 'Space',
    pal: ['#102a43', '#ffe8a3', '#e5c56e', '#ffffff'],
    draw(d, p) {
      d.bg(p[0]);
      d.circ(44, 52, 34, p[1]);
      d.circ(60, 42, 30, p[0]);
      d.circ(26, 62, 5, p[2]); d.circ(36, 80, 4.5, p[2]); d.circ(20, 44, 3.5, p[2]);
      d.star(78, 70, 6, 2.6, 5, p[3]); d.star(84, 20, 4.5, 2, 5, p[3]); d.star(60, 88, 3.5, 1.6, 5, p[3]);
      d.circ(70, 50, 1.8, p[3]); d.circ(92, 44, 1.8, p[3]);
    } },

  // ---------------- Nature ----------------
  { id: 'sunset', name: 'Sunset', theme: 'Nature',
    pal: ['#f06595', '#ff922b', '#ffe066', '#1c7ed6', '#0b4f8a'],
    draw(d, p) {
      d.bg(p[0]);
      d.rect(0, 32, 100, 30, p[1]);
      d.circ(50, 60, 21, p[2]);
      d.rect(0, 60, 100, 40, p[3]);
      d.rect(38, 65, 24, 3.5, p[2]); d.rect(43, 72, 14, 3.5, p[2]);
      d.line([[8, 80], [28, 80]], 3, p[4]); d.line([[58, 86], [88, 86]], 3, p[4]); d.line([[18, 94], [44, 94]], 3, p[4]);
    } },
  { id: 'tree', name: 'Apple Tree', theme: 'Nature',
    pal: ['#a5d8ff', '#51cf66', '#8d5524', '#2b8a3e', '#fa5252'],
    draw(d, p) {
      d.bg(p[0]);
      d.rect(0, 84, 100, 16, p[1]);
      d.rect(43, 50, 14, 38, p[2]);
      d.circ(50, 36, 26, p[3]); d.circ(30, 48, 17, p[3]); d.circ(70, 48, 17, p[3]);
      [[40, 30], [60, 38], [48, 52], [28, 48], [70, 28], [72, 54]].forEach(([x, y]) => d.circ(x, y, 4.2, p[4]));
    } },
  { id: 'flower', name: 'Flower', theme: 'Nature',
    pal: ['#e7f5ff', '#f783ac', '#fcc419', '#37b24d'],
    draw(d, p) {
      d.bg(p[0]);
      d.line([[50, 50], [50, 99]], 5, p[3]);
      d.ell(63, 78, 13, 5.5, p[3], -0.5); d.ell(37, 70, 13, 5.5, p[3], 0.5);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; d.ell(50 + Math.cos(a) * 21, 40 + Math.sin(a) * 21, 13, 8.5, p[1], a); }
      d.circ(50, 40, 12.5, p[2]);
    } },
  { id: 'mushroom', name: 'Mushroom', theme: 'Nature',
    pal: ['#d3f9d8', '#e8590c', '#ffffff', '#f5c08a', '#40c057'],
    draw(d, p) {
      d.bg(p[0]);
      d.rect(0, 86, 100, 14, p[4]);
      d.rrect(37, 48, 26, 42, 8, p[3]);
      d.dome(50, 54, 44, 36, p[1]);
      [[32, 38], [56, 28], [74, 44], [46, 46], [24, 50]].forEach(([x, y], i) => d.circ(x, y, i === 1 ? 7 : 5, p[2]));
    } },

  // ---------------- Fun ----------------
  { id: 'rainbow', name: 'Rainbow', theme: 'Fun',
    pal: ['#d0ebff', '#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#ffffff'],
    draw(d, p) {
      d.bg(p[0]);
      [[46, 1], [40, 2], [34, 3], [28, 4], [22, 5], [16, 0]].forEach(([r, c]) => d.dome(50, 80, r, r, p[c]));
      d.circ(12, 80, 10, p[6]); d.circ(24, 75, 12, p[6]); d.circ(34, 82, 8, p[6]); d.rect(4, 80, 36, 10, p[6]);
      d.circ(66, 82, 8, p[6]); d.circ(77, 75, 12, p[6]); d.circ(89, 80, 10, p[6]); d.rect(60, 80, 38, 10, p[6]);
    } },
  { id: 'heart', name: 'Big Heart', theme: 'Fun',
    pal: ['#ffe3ec', '#e64980', '#ffffff'],
    draw(d, p) {
      d.bg(p[0]);
      d.circ(34, 40, 19, p[1]); d.circ(66, 40, 19, p[1]);
      d.poly([[16.5, 46], [83.5, 46], [50, 88]], p[1]);
      d.ell(29, 33, 7, 4.5, p[2], -0.7);
      d.star(84, 14, 6, 2.5, 4, p[1]); d.star(14, 84, 5, 2, 4, p[1]);
    } },
  { id: 'smiley', name: 'Smiley', theme: 'Fun',
    pal: ['#74c0fc', '#fcc419', '#2b2b2b', '#ff6b6b'],
    draw(d, p) {
      d.bg(p[0]);
      d.circ(50, 50, 42, p[1]);
      d.ell(36, 38, 5.5, 9, p[2]); d.ell(64, 38, 5.5, 9, p[2]);
      d.arc(50, 52, 25, 5, p[2], 0.15 * Math.PI, 0.85 * Math.PI);
      d.ell(58, 76, 7, 5, p[3]);
    } },
  { id: 'balloon', name: 'Balloons', theme: 'Fun',
    pal: ['#c5f6fa', '#f03e3e', '#495057', '#ffffff', '#ffd43b'],
    draw(d, p) {
      d.bg(p[0]);
      d.line([[80, 44], [74, 70], [78, 100]], 2, p[2]);
      d.ell(80, 30, 13, 16, p[4]);
      d.line([[46, 70], [42, 82], [50, 90], [46, 100]], 2, p[2]);
      d.poly([[42, 74], [50, 74], [46, 67]], p[1]);
      d.ell(46, 38, 26, 31, p[1]);
      d.ell(36, 26, 5, 9, p[3], 0.4);
    } },

  // ---------------- Holidays ----------------
  { id: 'xmastree', name: 'Holiday Tree', theme: 'Holidays',
    pal: ['#1c3d5a', '#2f9e44', '#8d5524', '#ffd43b', '#fa5252', '#ffffff'],
    draw(d, p) {
      d.bg(p[0]);
      [[10, 12], [88, 30], [16, 50], [84, 60], [30, 6], [92, 8]].forEach(([x, y]) => d.circ(x, y, 1.9, p[5]));
      d.rect(0, 88, 100, 12, p[5]);
      d.rect(44, 78, 12, 12, p[2]);
      d.poly([[50, 18], [22, 50], [78, 50]], p[1]);
      d.poly([[50, 32], [17, 66], [83, 66]], p[1]);
      d.poly([[50, 46], [12, 82], [88, 82]], p[1]);
      d.star(50, 15, 8, 3.5, 5, p[3]);
      [[40, 44], [60, 58], [34, 72], [64, 76], [48, 64]].forEach(([x, y]) => d.circ(x, y, 3.8, p[4]));
      [[56, 40], [28, 62], [72, 68], [44, 78]].forEach(([x, y]) => d.circ(x, y, 3.2, p[3]));
    } },
  { id: 'snowman', name: 'Snowman', theme: 'Holidays',
    pal: ['#4dabf7', '#ffffff', '#222222', '#ff922b', '#e03131'],
    draw(d, p) {
      d.bg(p[0]);
      [[10, 14], [86, 22], [18, 46], [82, 52], [66, 6]].forEach(([x, y]) => d.circ(x, y, 2, p[1]));
      d.rect(0, 88, 100, 12, p[1]);
      d.line([[36, 46], [18, 34]], 2.5, p[2]); d.line([[64, 46], [82, 34]], 2.5, p[2]);
      d.circ(50, 74, 22, p[1]); d.circ(50, 46, 16, p[1]); d.circ(50, 24, 12.5, p[1]);
      d.rect(37, 12, 26, 4, p[2]); d.rect(41, 0, 18, 13, p[2]);
      d.circ(45, 22, 2.2, p[2]); d.circ(55, 22, 2.2, p[2]);
      d.poly([[50, 25], [50, 30], [65, 27.5]], p[3]);
      d.rect(37, 33, 26, 5, p[4]); d.rect(54, 33, 6, 15, p[4]);
      d.circ(50, 44, 2.2, p[2]); d.circ(50, 52, 2.2, p[2]); d.circ(50, 68, 2.4, p[2]);
    } },
  { id: 'pumpkin', name: 'Jack-o-Lantern', theme: 'Holidays',
    pal: ['#3b1f5c', '#fd7e14', '#5c940d', '#111111', '#ffd43b'],
    draw(d, p) {
      d.bg(p[0]);
      d.circ(84, 14, 8, p[4]);
      d.rect(46, 12, 8, 16, p[2]);
      d.ell(32, 58, 21, 30, p[1]); d.ell(68, 58, 21, 30, p[1]); d.ell(50, 58, 23, 32, p[1]);
      d.poly([[33, 48], [45, 48], [39, 38]], p[3]); d.poly([[55, 48], [67, 48], [61, 38]], p[3]);
      d.poly([[46, 58], [54, 58], [50, 52]], p[3]);
      d.poly([[27, 65], [73, 65], [67, 78], [59, 72], [50, 80], [41, 72], [33, 78]], p[3]);
    } },
  { id: 'gift', name: 'Gift Box', theme: 'Holidays',
    pal: ['#fff0f6', '#4c6ef5', '#ffd43b', '#e64980'],
    draw(d, p) {
      d.bg(p[0]);
      [[10, 12], [88, 18], [14, 90], [90, 86], [8, 50], [92, 52]].forEach(([x, y]) => d.circ(x, y, 2.4, p[3]));
      d.rect(20, 42, 60, 48, p[1]); d.rect(16, 32, 68, 12, p[1]);
      d.rect(45, 32, 10, 58, p[2]); d.rect(20, 60, 60, 8, p[2]);
      d.ell(39, 25, 12, 7, p[2], 0.4); d.ell(61, 25, 12, 7, p[2], -0.4); d.circ(50, 28, 5.5, p[2]);
    } },
];
