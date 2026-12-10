// Pixel Pour pictures: Nature theme.
window.PP_ART = window.PP_ART || [];
window.PP_ART.push(
  { id: 'sunset', name: 'Sunset', theme: 'Nature',
    pal: ['#7048e8', '#f06595', '#ff922b', '#ffe066', '#1c7ed6', '#0b4f8a', '#2d1b3d'],
    draw(d, p) {
      d.bg(p[0]);
      // sky bands with soft wavy edges
      d.rect(0, 22, 100, 40, p[1]);
      for (let x = 0; x <= 100; x += 14) d.ell(x, 22, 9, 4, p[1]);
      d.rect(0, 40, 100, 22, p[2]);
      for (let x = 7; x <= 107; x += 14) d.ell(x, 40, 9, 4, p[2]);
      // pink clouds in purple sky, purple clouds in pink sky
      d.ell(20, 10, 14, 3.5, p[1]); d.ell(28, 7, 8, 3, p[1]);
      d.ell(78, 14, 12, 3, p[1]);
      d.ell(64, 30, 15, 2.6, p[0]); d.ell(14, 33, 10, 2.4, p[0]);
      // sun with retro stripes
      d.circ(46, 62, 22, p[3]);
      d.rect(22, 49, 48, 2.4, p[2]); d.rect(22, 54, 48, 3, p[2]);
      // sea
      d.rect(0, 62, 100, 38, p[4]);
      d.rect(0, 62, 100, 2.6, p[5]);
      // sun reflection
      [[46, 67, 30], [46, 72, 22], [46, 77, 16], [46, 83, 10], [46, 89, 6]].forEach(([x, y, w]) => d.rrect(x - w / 2, y, w, 2.6, 1.3, p[3]));
      [[30, 70, 8], [62, 75, 8]].forEach(([x, y, w]) => d.rrect(x - w / 2, y, w, 2.2, 1.1, p[2]));
      // waves
      [[4, 80, 20], [62, 85, 26], [10, 93, 24], [70, 95, 22], [36, 97, 14]].forEach(([x, y, w]) => d.line([[x, y], [x + w, y]], 2.4, p[5]));
      // island with palm tree silhouette
      d.dome(84, 64, 22, 7, p[6]);
      d.spath('M86 60 Q 84 42 77 30', 3.2, p[6]);
      [[-2.6, 12], [-1.9, 11], [-0.6, 12], [0.4, 10], [2.5, 10], [-3.3, 9]].forEach(([a, l]) => {
        d.ell(77 + Math.cos(a) * l * 0.8, 30 + Math.sin(a) * l * 0.6 + 2, l, 2.6, p[6], a);
      });
      d.circ(78, 32, 2.4, p[6]);
      // birds
      ['M18 24 q 3 -3 6 0 q 3 -3 6 0', 'M34 16 q 2.5 -2.5 5 0 q 2.5 -2.5 5 0', 'M54 20 q 2 -2 4 0 q 2 -2 4 0'].forEach(s => d.spath(s, 1.8, p[6]));
    } },

  { id: 'tree', name: 'Apple Tree', theme: 'Nature',
    pal: ['#a5d8ff', '#51cf66', '#8d5524', '#2b8a3e', '#fa5252', '#ffffff', '#4a2a10', '#ffe066'],
    draw(d, p) {
      d.bg(p[0]);
      d.circ(88, 11, 7, p[7]);
      d.ell(16, 12, 10, 4, p[5]); d.ell(23, 9, 6, 4, p[5]); d.ell(70, 20, 7, 3, p[5]);
      // far hill and ground
      d.ell(10, 86, 40, 14, p[3]); d.ell(92, 88, 30, 12, p[3]);
      d.rect(0, 84, 100, 16, p[1]);
      [[6, 90], [18, 95], [30, 89], [70, 92], [84, 96], [94, 89], [58, 97]].forEach(([x, y]) => d.poly([[x - 2, y + 2], [x, y - 3], [x + 2, y + 2]], p[3]));
      // trunk with roots and bark
      d.poly([[42, 52], [58, 52], [60, 82], [68, 88], [32, 88], [40, 82]], p[2]);
      d.poly([[53, 52], [58, 52], [60, 82], [68, 88], [56, 88]], p[6]);
      d.line([[46, 60], [46, 70]], 1.8, p[6]); d.line([[44, 75], [45, 82]], 1.8, p[6]);
      d.ell(49, 66, 2.2, 3, p[6]);
      d.line([[48, 54], [36, 46]], 4, p[2]); d.line([[54, 54], [66, 44]], 4, p[2]);
      // canopy: dark base, lighter highlight on upper left
      [[50, 30, 24], [28, 44, 16], [72, 44, 16], [36, 22, 14], [66, 22, 14], [50, 50, 14]].forEach(([x, y, r]) => d.circ(x, y, r, p[3]));
      [[44, 20, 11], [27, 40, 9], [36, 30, 8], [60, 14, 7], [68, 36, 7], [48, 40, 6]].forEach(([x, y, r]) => d.circ(x + 1, y + 1, r, p[1]));
      [[46, 24, 7], [30, 44, 5], [64, 19, 4], [70, 39, 4], [50, 43, 3.5]].forEach(([x, y, r]) => d.circ(x + 2, y + 2, r, p[3]));
      // apples with shine
      [[38, 27], [58, 34], [48, 50], [26, 48], [72, 26], [74, 50], [62, 52], [32, 36], [52, 18]].forEach(([x, y]) => {
        d.circ(x, y, 3.8, p[4]); d.circ(x - 1.2, y - 1.2, 1.1, p[5]);
      });
      // fallen apples
      d.circ(26, 90, 3.6, p[4]); d.circ(74, 92, 3.6, p[4]); d.circ(25, 89, 1, p[5]); d.circ(73, 91, 1, p[5]);
    } },

  { id: 'flower', name: 'Flower', theme: 'Nature',
    pal: ['#d0ebff', '#f783ac', '#fcc419', '#37b24d', '#c2255c', '#e67700', '#1b6e2a', '#ffffff'],
    draw(d, p) {
      d.bg(p[0]);
      d.ell(16, 12, 11, 4, p[7]); d.ell(22, 9, 6, 4, p[7]); d.ell(84, 18, 10, 3.5, p[7]);
      // ground with grass blades
      d.rect(0, 88, 100, 12, p[6]);
      for (let x = 0; x < 100; x += 6) d.poly([[x, 90], [x + 3, 80 + (x % 4) * 2], [x + 5, 90]], p[3]);
      // stem with shading
      d.line([[50, 52], [49, 70], [51, 96]], 6, p[3]);
      d.line([[52, 54], [51, 70], [53, 96]], 2, p[6]);
      // leaves with veins
      d.ell(66, 76, 14, 6, p[3], -0.5); d.line([[54, 82], [77, 70]], 1.8, p[6]);
      d.ell(34, 68, 14, 6, p[3], 0.5); d.line([[46, 74], [23, 62]], 1.8, p[6]);
      // side buds
      d.line([[20, 99], [18, 74]], 3, p[3]); d.ell(18, 70, 5, 7, p[4]); d.poly([[13, 72], [23, 72], [18, 78]], p[3]);
      d.line([[82, 99], [84, 70]], 3, p[3]); d.ell(84, 66, 5, 7, p[1]); d.poly([[79, 68], [89, 68], [84, 74]], p[3]);
      // petals: dark outline layer, then pink, then light streak
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2; d.ell(50 + Math.cos(a) * 22, 38 + Math.sin(a) * 22, 14.5, 9.5, p[4], a); }
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2; d.ell(50 + Math.cos(a) * 21.5, 38 + Math.sin(a) * 21.5, 12.4, 7.6, p[1], a); }
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2; d.line([[50 + Math.cos(a) * 16, 38 + Math.sin(a) * 16], [50 + Math.cos(a) * 28, 38 + Math.sin(a) * 28]], 1.8, p[4]); }
      // center
      d.circ(50, 38, 13.5, p[5]);
      d.circ(49, 37, 11.5, p[2]);
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; d.circ(50 + Math.cos(a) * 7.5, 38 + Math.sin(a) * 7.5, 1.4, p[5]); }
      d.circ(45, 33, 2.4, p[7]);
    } },

  { id: 'mushroom', name: 'Mushroom', theme: 'Nature',
    pal: ['#d3f9d8', '#e8590c', '#ffffff', '#f5d0a0', '#40c057', '#9c1c1c', '#b07a45', '#2b8a3e'],
    draw(d, p) {
      d.bg(p[0]);
      // background forest trees
      [[8, 78, 12], [92, 76, 12], [24, 82, 8], [76, 82, 8]].forEach(([x, y, r]) => { d.circ(x, y, r, p[4]); d.circ(x - r * 0.3, y - r * 0.3, r * 0.45, p[7]); });
      [[12, 8], [30, 14], [70, 10], [88, 16]].forEach(([x, y]) => d.star(x, y, 3, 1.2, 4, p[2]));
      // ground
      d.rect(0, 84, 100, 16, p[4]);
      d.ell(50, 86, 52, 6, p[4]);
      for (let x = 2; x < 100; x += 7) d.poly([[x, 92], [x + 2.5, 84 + (x % 3) * 2], [x + 5, 92]], p[7]);
      // stem with shading
      d.path('M38 52 Q 34 72 36 88 L 64 88 Q 66 72 62 52 Z', p[3]);
      d.path('M55 52 Q 60 72 58 88 L 64 88 Q 66 72 62 52 Z', p[6]);
      d.ell(50, 62, 14, 3, p[3]);
      d.ering(50, 62, 14, 3, 1.8, p[6], 0, 0, Math.PI);
      // cap underside (gills)
      d.ell(50, 52, 40, 7, p[6]);
      d.ell(50, 51, 36, 5, p[3]);
      // cap: dark shade, main, then spots
      d.dome(50, 52, 46, 40, p[5]);
      d.dome(48, 50, 43, 37, p[1]);
      d.ell(50, 50, 46, 4, p[5]);
      [[30, 36, 6], [52, 24, 8], [74, 38, 6], [44, 42, 4.5], [64, 26, 3.5], [18, 46, 4], [84, 48, 3.5], [36, 22, 3.5]].forEach(([x, y, r]) => d.circ(x, y, r, p[2]));
      d.ell(26, 26, 3, 7, p[2], 0.7);
      // little mushroom
      d.rect(81, 80, 6, 10, p[3]);
      d.dome(84, 81, 10, 9, p[1]); d.circ(81, 76, 1.8, p[2]); d.circ(87, 77, 1.6, p[2]);
      d.rect(13, 82, 5, 8, p[3]);
      d.dome(15.5, 83, 8, 7, p[5]); d.circ(15, 79, 1.6, p[2]);
    } },

  { id: 'waterfall', name: 'Waterfall', theme: 'Nature',
    pal: ['#a5d8ff', '#868e96', '#495057', '#ffffff', '#4dabf7', '#1971c2', '#51cf66', '#2b8a3e'],
    draw(d, p) {
      d.bg(p[0]);
      d.ell(20, 10, 12, 4, p[3]); d.ell(78, 8, 10, 3.5, p[3]);
      // distant hills
      d.ell(50, 26, 40, 10, p[6]);
      // cliffs
      d.poly([[0, 20], [20, 18], [36, 24], [34, 80], [0, 84]], p[1]);
      d.poly([[100, 20], [80, 18], [64, 24], [66, 80], [100, 84]], p[1]);
      // shading and cracks
      d.poly([[26, 24], [36, 24], [34, 80], [24, 80]], p[2]);
      d.poly([[64, 24], [70, 24], [72, 80], [66, 80]], p[2]);
      [[[6, 36], [14, 40], [12, 48]], [[4, 60], [16, 62]], [[84, 40], [94, 44]], [[80, 58], [90, 56], [94, 66]], [[16, 70], [22, 74]]].forEach(pts => d.line(pts, 1.8, p[2]));
      // grass tops
      d.poly([[0, 16], [20, 14], [38, 22], [36, 27], [20, 22], [0, 24]], p[6]);
      d.poly([[100, 16], [80, 14], [62, 22], [64, 27], [80, 22], [100, 24]], p[6]);
      // pine trees on cliffs
      [[8, 16, 8], [18, 14, 6], [90, 15, 8], [80, 13, 6]].forEach(([x, y, h]) => { d.poly([[x - 5, y], [x, y - h * 1.6], [x + 5, y]], p[7]); d.poly([[x - 4, y - h * 0.7], [x, y - h * 2.2], [x + 4, y - h * 0.7]], p[7]); });
      // falling water
      d.rect(36, 22, 28, 64, p[4]);
      d.rect(36, 22, 4, 64, p[5]); d.rect(60, 22, 4, 64, p[5]);
      [[44, 26, 18], [52, 34, 24], [48, 56, 16], [56, 60, 14], [42, 46, 12]].forEach(([x, y, h]) => d.line([[x, y], [x, y + h]], 2, p[3]));
      d.ell(50, 23, 14, 3, p[3]);
      // pool
      d.rect(0, 80, 100, 20, p[5]);
      d.ell(50, 82, 50, 5, p[4]);
      [[10, 92, 14], [66, 94, 18], [34, 97, 12], [80, 88, 12]].forEach(([x, y, w]) => d.line([[x, y], [x + w, y]], 1.8, p[4]));
      // foam splash
      [[38, 82, 5], [46, 80, 6], [55, 81, 6], [62, 83, 5], [30, 85, 3.5], [70, 85, 3.5], [50, 86, 4]].forEach(([x, y, r]) => d.circ(x, y, r, p[3]));
      // rocks in pool
      d.dome(14, 84, 9, 6, p[2]); d.dome(88, 86, 8, 5, p[2]);
      d.dome(12, 83, 5, 3, p[1]); d.dome(86, 85, 4, 2.5, p[1]);
    } },

  { id: 'cactus', name: 'Desert Cactus', theme: 'Nature',
    pal: ['#99e9f2', '#ffd8a8', '#e8a35c', '#2f9e44', '#145c26', '#ff6b9e', '#ffffff', '#c05621'],
    draw(d, p) {
      d.bg(p[0]);
      d.circ(82, 16, 9, p[6]); d.circ(82, 16, 7, p[1]);
      d.ell(22, 12, 10, 3.5, p[6]); d.ell(28, 9, 6, 3, p[6]);
      // mesas
      d.poly([[0, 58], [4, 40], [26, 40], [30, 58]], p[7]);
      d.poly([[60, 58], [66, 44], [80, 44], [86, 58]], p[7]);
      d.rect(4, 46, 22, 1.8, p[2]); d.rect(65, 50, 17, 1.8, p[2]);
      // dunes
      d.ell(20, 66, 50, 12, p[2]);
      d.ell(80, 70, 50, 14, p[1]);
      d.rect(0, 70, 100, 30, p[1]);
      d.ell(30, 92, 40, 6, p[2]);
      [[60, 82, 16], [8, 78, 12], [74, 94, 18]].forEach(([x, y, w]) => d.spath(`M${x} ${y} q ${w / 2} -2.5 ${w} 0`, 1.8, p[2]));
      // saguaro
      const arm = (pts, w) => { d.line(pts, w + 3, p[4]); d.line(pts, w, p[3]); };
      arm([[44, 62], [30, 62], [28, 40]], 9);
      arm([[56, 52], [70, 52], [72, 30]], 9);
      d.rrect(41, 18, 18, 72, 9, p[4]);
      d.rrect(42.5, 19.5, 15, 69, 7.5, p[3]);
      [46, 50, 54].forEach(x => d.line([[x, 24], [x, 86]], 1.7, p[4]));
      d.line([[28, 44], [28, 58]], 1.6, p[4]); d.line([[72, 34], [72, 48]], 1.6, p[4]);
      [[44, 30], [56, 40], [44, 50], [56, 62], [44, 72], [56, 80], [26, 50], [74, 40], [52, 26]].forEach(([x, y]) => d.circ(x, y, 1.1, p[6]));
      // flower on top
      for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; d.circ(50 + Math.cos(a) * 3.4, 17 + Math.sin(a) * 3.4, 2.8, p[5]); }
      d.circ(50, 17, 1.8, p[1]);
      // shadow at base
      d.ell(56, 90, 16, 2.5, p[2]);
      // barrel cactus
      d.ell(84, 86, 9, 8, p[4]); d.ell(84, 86, 7.5, 6.6, p[3]);
      d.line([[84, 80], [84, 92]], 1.6, p[4]); d.ering(84, 86, 4, 6, 1.6, p[4], 0, -Math.PI / 2, Math.PI / 2);
      d.circ(84, 78, 3, p[5]); d.circ(84, 78, 1.2, p[1]);
      // small rocks
      d.dome(16, 90, 6, 4, p[7]); d.dome(24, 92, 3.5, 2.5, p[7]);
    } },

  { id: 'butterflower', name: 'Butterfly & Flower', theme: 'Nature',
    pal: ['#99e9f2', '#ff922b', '#212529', '#ffffff', '#f783ac', '#fcc419', '#37b24d', '#1b6e2a'],
    draw(d, p) {
      d.bg(p[0]);
      d.ell(14, 10, 10, 4, p[3]); d.ell(20, 7, 6, 4, p[3]); d.ell(86, 62, 10, 3.5, p[3]); d.ell(12, 56, 9, 3, p[3]);
      // grass
      d.rect(0, 90, 100, 10, p[7]);
      for (let x = 0; x < 100; x += 5) d.poly([[x, 92], [x + 2.5, 83 + (x % 3) * 2], [x + 5, 92]], p[6]);
      // flower stem & leaves
      d.line([[50, 72], [50, 99]], 4, p[6]);
      d.ell(40, 86, 9, 4, p[6], 0.5); d.ell(60, 84, 9, 4, p[6], -0.5);
      d.line([[34, 82], [44, 89]], 1.6, p[7]); d.line([[66, 80], [56, 87]], 1.6, p[7]);
      // flower head
      for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7; d.ell(50 + Math.cos(a) * 12, 72 + Math.sin(a) * 7, 9, 5.5, p[4], a); }
      d.ell(50, 72, 8, 5.5, p[5]); d.circ(48, 71, 1.6, p[3]);
      d.circ(14, 80, 5, p[5]); d.circ(14, 80, 2, p[1]); d.line([[14, 85], [14, 92]], 2, p[6]);
      d.circ(88, 84, 4, p[5]); d.circ(88, 84, 1.6, p[1]);
      // wings: black base
      const wing = (s) => {
        d.path(`M50 40 C ${50 + s * 10} 16, ${50 + s * 38} 6, ${50 + s * 44} 14 C ${50 + s * 48} 22, ${50 + s * 36} 38, 50 44 Z`, p[2]);
        d.path(`M50 44 C ${50 + s * 30} 42, ${50 + s * 40} 50, ${50 + s * 34} 60 C ${50 + s * 28} 68, ${50 + s * 14} 62, 50 48 Z`, p[2]);
        // orange panels
        d.path(`M${50 + s * 4} 39 C ${50 + s * 12} 21, ${50 + s * 30} 13, ${50 + s * 36} 17 C ${50 + s * 38} 23, ${50 + s * 30} 34, ${50 + s * 5} 42 Z`, p[1]);
        d.path(`M${50 + s * 5} 46 C ${50 + s * 24} 45, ${50 + s * 33} 51, ${50 + s * 29} 57 C ${50 + s * 24} 62, ${50 + s * 14} 58, ${50 + s * 5} 49 Z`, p[1]);
        // veins
        d.line([[50 + s * 6, 39], [50 + s * 26, 22]], 1.6, p[2]);
        d.line([[50 + s * 8, 41], [50 + s * 32, 30]], 1.6, p[2]);
        d.line([[50 + s * 8, 48], [50 + s * 26, 55]], 1.6, p[2]);
        // white dots on edge
        [[42, 15], [44, 22], [38, 32], [30, 38], [36, 54], [30, 60], [22, 62]].forEach(([dx, y]) => d.circ(50 + s * dx, y, 1.3, p[3]));
      };
      wing(1); wing(-1);
      // body, head, antennae
      d.ell(50, 46, 2.6, 12, p[2]);
      d.circ(50, 33, 3.2, p[2]);
      d.spath('M49 31 Q 46 22 40 20', 1.6, p[2]); d.spath('M51 31 Q 54 22 60 20', 1.6, p[2]);
      d.circ(40, 20, 1.6, p[2]); d.circ(60, 20, 1.6, p[2]);
      // a second tiny butterfly
      d.ell(16, 34, 4, 3, p[5], -0.5); d.ell(21, 34, 4, 3, p[5], 0.5); d.line([[18.5, 31], [18.5, 37]], 1.6, p[2]);
      d.ell(84, 30, 4, 3, p[4], -0.5); d.ell(89, 30, 4, 3, p[4], 0.5); d.line([[86.5, 27], [86.5, 33]], 1.6, p[2]);
    } },

  { id: 'snowpines', name: 'Snowy Pines', theme: 'Nature',
    pal: ['#1c2a5a', '#4263eb', '#ffffff', '#a5d8ff', '#2b8a3e', '#0f4a25', '#ffe066', '#8d5524'],
    draw(d, p) {
      d.bg(p[0]);
      // moon & stars / snowflakes
      d.circ(80, 16, 9, p[6]); d.circ(84, 13, 7.5, p[0]);
      [[10, 8], [30, 14], [50, 6], [64, 22], [92, 34], [8, 30], [40, 26], [22, 40], [72, 36]].forEach(([x, y]) => d.circ(x, y, 1.1, p[2]));
      // mountains with snowy peaks
      d.poly([[-10, 70], [24, 30], [58, 70]], p[1]);
      d.poly([[30, 70], [66, 26], [110, 70]], p[1]);
      d.poly([[24, 30], [16, 40], [22, 38], [26, 42], [31, 38]], p[2]);
      d.poly([[66, 26], [57, 37], [62, 35], [67, 40], [72, 34], [75, 37]], p[2]);
      d.poly([[24, 30], [16, 40], [-10, 70], [6, 70]], p[3]);
      d.poly([[66, 26], [57, 37], [30, 70], [48, 70]], p[3]);
      // snowy ground with shadows
      d.rect(0, 70, 100, 30, p[2]);
      d.ell(20, 70, 34, 6, p[2]); d.ell(80, 72, 34, 5, p[2]);
      d.ell(30, 94, 30, 3, p[3]); d.ell(80, 88, 22, 2.5, p[3]);
      // pines
      const pine = (x, y, s) => {
        d.rect(x - 2 * s, y, 4 * s, 6 * s, p[7]);
        for (let i = 0; i < 3; i++) {
          const ty = y - i * 8 * s, w = (11 - i * 3) * s;
          d.poly([[x - w, ty], [x, ty - 13 * s], [x + w, ty]], p[4]);
          d.poly([[x, ty - 13 * s], [x + w, ty], [x, ty]], p[5]);
          d.poly([[x - w, ty], [x - w * 0.4, ty - 3.5 * s], [x + w * 0.3, ty - 2.2 * s], [x + w, ty], [x + w * 0.6, ty + 1.8 * s], [x - w * 0.4, ty + 1.5 * s]], p[2]);
        }
        d.poly([[x - 2 * s, y - 26 * s], [x, y - 30 * s], [x + 2 * s, y - 26 * s]], p[2]);
        d.ell(x + 4 * s, y + 5 * s, 9 * s, 1.6 * s, p[3]);
      };
      // log cabin
      d.rect(42, 64, 22, 14, p[7]);
      [67, 71, 75].forEach(y => d.rect(42, y, 22, 1.6, p[0]));
      d.poly([[38, 65], [53, 52], [68, 65]], p[2]);
      d.rect(49, 67, 7, 6, p[6]); d.rect(52, 67, 1.6, 6, p[7]);
      d.rect(58, 52, 4, 8, p[7]); d.ell(60, 52, 2.6, 1.6, p[2]);
      [[61, 46], [64, 40], [62, 34]].forEach(([x, y], i) => d.circ(x, y, 1.8 - i * 0.2, p[3]));
      pine(12, 76, 1.0); pine(88, 74, 0.95); pine(74, 90, 1.15); pine(28, 92, 1.3);
      // falling snow
      [[56, 50], [8, 56], [94, 54], [48, 62], [20, 52], [60, 92], [6, 96], [92, 94]].forEach(([x, y]) => d.circ(x, y, 1.2, p[2]));
    } },
);
