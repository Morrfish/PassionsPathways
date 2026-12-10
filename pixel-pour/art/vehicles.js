// Pixel Pour: Vehicles pictures
(function () {
  const wheel = (d, x, y, r, tire, hub, cap) => { d.circ(x, y, r, tire); d.circ(x, y, r * 0.55, hub); d.circ(x, y, r * 0.22, cap); };
  const cloud = (d, x, y, s, c) => { d.circ(x, y, 5 * s, c); d.circ(x + 6 * s, y - 2 * s, 6 * s, c); d.circ(x + 12 * s, y, 5 * s, c); d.rect(x, y, 12 * s, 5 * s, c); };
  window.PP_ART.push(
    { id: 'firetruck', name: 'Fire Truck', theme: 'Vehicles',
      pal: ['#a5d8ff', '#e03131', '#8b1a1a', '#f8f9fa', '#212529', '#868e96', '#1c7ed6', '#fcc419'],
      draw(d, p) {
        d.bg(p[0]);
        cloud(d, 8, 14, 1.2, p[3]); cloud(d, 66, 10, 1, p[3]);
        // road
        d.rect(0, 82, 100, 18, p[5]);
        for (let x = 4; x < 100; x += 22) d.rect(x, 93, 12, 2.4, p[3]);
        // ladder
        d.line([[4, 34], [70, 34]], 2, p[3]); d.line([[4, 40], [70, 40]], 2, p[3]);
        for (let x = 8; x < 70; x += 6) d.line([[x, 34], [x, 40]], 1.6, p[3]);
        d.rect(60, 40, 4, 6, p[5]);
        // body
        d.rect(4, 44, 64, 36, p[1]);
        d.rect(4, 72, 64, 8, p[2]);
        d.rect(4, 60, 92, 3, p[3]);
        // compartments
        [[8, 47], [26, 47], [44, 47]].forEach(([x, y]) => { d.rrect(x, y, 15, 11, 1.5, p[2]); d.rrect(x + 1.8, y + 1.8, 11.4, 7.4, 1, p[1]); d.rect(x + 5, y + 4.5, 5, 1.8, p[5]); });
        // hose reel
        d.circ(17, 68, 4.4, p[7]); d.circ(17, 68, 2, p[5]); d.rect(30, 65, 34, 2.4, p[7]);
        // cab
        d.path('M66 30 L84 30 Q90 30 92 40 L96 56 L96 80 L66 80 Z', p[1]);
        d.rect(66, 72, 30, 8, p[2]);
        d.path('M71 34 L83 34 Q86 34 87 40 L90 52 L71 52 Z', p[6]);
        d.poly([[74, 36], [78, 36], [74, 46]], p[3]);
        d.line([[68, 54], [68, 72]], 1.6, p[2]);
        d.rect(73, 56, 5, 1.8, p[5]);
        // lights
        d.rrect(72, 25, 12, 5, 2, p[7]); d.rect(76, 25, 4, 5, p[1]);
        d.rect(91, 64, 5, 6, p[7]);
        d.rect(86, 80, 12, 3, p[5]);
        // wheels
        d.rect(14, 76, 18, 6, p[4]); d.rect(70, 76, 18, 6, p[4]);
        wheel(d, 23, 82, 9, p[4], p[5], p[3]); wheel(d, 79, 82, 9, p[4], p[5], p[3]);
      } },

    { id: 'racecar', name: 'Race Car', theme: 'Vehicles',
      pal: ['#d0ebff', '#495057', '#1c7ed6', '#0b3d91', '#f8f9fa', '#111111', '#fab005', '#40c057'],
      draw(d, p) {
        d.bg(p[0]);
        cloud(d, 60, 10, 1.1, p[4]);
        // grandstand flags + grass
        d.rect(0, 40, 100, 14, p[7]);
        for (let i = 0; i < 6; i++) d.circ(8 + i * 17, 40, 7, p[7]);
        // track
        d.rect(0, 54, 100, 46, p[1]);
        for (let x = 0; x < 100; x += 8) { d.rect(x, 54, 4, 3, p[4]); d.rect(x + 4, 54, 4, 3, p[5]); }
        d.rect(0, 94, 100, 2.4, p[4]);
        // checkered flag
        d.line([[10, 6], [10, 38]], 2, p[5]);
        d.path('M11 6 Q20 3 28 7 Q36 11 40 7 L40 23 Q34 27 28 23 Q20 19 11 22 Z', p[4]);
        for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) d.rect(11 + i * 7.3 + (j ? 3.6 : 0), 8 + j * 7, 3.6, 7, p[5]);
        // speed lines
        d.line([[2, 66], [14, 66]], 2, p[4]); d.line([[0, 74], [10, 74]], 2, p[4]); d.line([[4, 82], [16, 82]], 2, p[4]);
        // rear wing
        d.rect(18, 50, 3, 14, p[5]); d.rect(24, 50, 3, 12, p[5]); d.rrect(10, 46, 22, 6, 1, p[6]); d.rect(10, 50, 22, 2, p[5]);
        // body
        d.path('M16 66 L22 60 L44 58 L52 50 L64 50 L70 58 L90 62 Q96 64 96 72 L96 78 L16 78 Z', p[2]);
        d.path('M16 72 L96 72 L96 78 L16 78 Z', p[3]);
        d.line([[24, 63], [86, 66]], 2, p[4]);
        // number disc
        d.circ(40, 68, 5.5, p[4]); d.star(40, 68, 4, 1.8, 5, p[6]);
        // driver
        d.circ(57, 50, 6, p[6]); d.rect(57, 47, 6, 4, p[5]); d.rect(51, 52, 12, 2, p[6]);
        // front wing
        d.rect(84, 76, 14, 4, p[3]);
        // wheels
        wheel(d, 30, 78, 10, p[5], p[1], p[6]); wheel(d, 80, 78, 9, p[5], p[1], p[6]);
        d.ell(55, 90, 40, 2, p[5]);
      } },

    { id: 'schoolbus', name: 'School Bus', theme: 'Vehicles',
      pal: ['#c5f6fa', '#fcc419', '#e67700', '#212529', '#4dabf7', '#868e96', '#f8f9fa', '#e03131'],
      draw(d, p) {
        d.bg(p[0]);
        d.circ(88, 10, 7, p[1]);
        cloud(d, 10, 12, 1, p[6]); cloud(d, 52, 8, 0.8, p[6]);
        // road
        d.rect(0, 84, 100, 16, p[5]);
        for (let x = 6; x < 100; x += 24) d.rect(x, 94, 12, 2.4, p[6]);
        // bus body
        d.rrect(4, 30, 80, 52, 5, p[1]);
        d.rrect(80, 52, 17, 30, 3, p[1]);
        d.rect(4, 74, 93, 8, p[2]);
        d.rect(4, 30, 80, 4, p[2]);
        // stripes
        d.rect(4, 58, 93, 2.4, p[3]); d.rect(4, 66, 93, 2.4, p[3]);
        // windows
        for (let i = 0; i < 5; i++) { const x = 8 + i * 12; d.rect(x, 38, 9.5, 14, p[4]); d.rect(x + 1.5, 39.5, 2.5, 6, p[6]); }
        // door
        d.rect(68, 37, 11, 37, p[3]); d.rect(69.6, 39, 3.6, 16, p[4]); d.rect(74.4, 39, 3.6, 16, p[4]);
        d.rect(69.6, 58, 3.6, 14, p[4]); d.rect(74.4, 58, 3.6, 14, p[4]);
        // windshield + lights
        d.rect(82, 37, 5, 15, p[4]);
        d.rect(92, 56, 4, 4, p[6]); d.rect(94, 76, 4, 6, p[5]);
        d.circ(10, 28, 2.4, p[7]); d.circ(78, 28, 2.4, p[7]); d.circ(18, 28, 2.4, p[2]); d.circ(70, 28, 2.4, p[2]);
        // stop sign
        d.rect(0, 54, 4, 3, p[3]);
        d.poly([[-1, 47], [3, 47], [6, 50], [6, 56], [3, 59], [-1, 59]], p[7]);
        // wheels
        d.rect(12, 76, 20, 6, p[3]); d.rect(66, 76, 20, 6, p[3]);
        wheel(d, 22, 82, 9, p[3], p[5], p[6]); wheel(d, 76, 82, 9, p[3], p[5], p[6]);
      } },

    { id: 'sailboat', name: 'Sailboat', theme: 'Vehicles',
      pal: ['#d0ebff', '#1864ab', '#4dabf7', '#f8f9fa', '#e03131', '#8d5524', '#ffd43b', '#adb5bd'],
      draw(d, p) {
        d.bg(p[0]);
        // sun
        d.circ(82, 16, 10, p[6]);
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; d.line([[82 + Math.cos(a) * 13, 16 + Math.sin(a) * 13], [82 + Math.cos(a) * 17, 16 + Math.sin(a) * 17]], 2, p[6]); }
        cloud(d, 6, 18, 1, p[3]);
        // gulls
        d.spath('M40 12 Q43 9 46 12 Q49 9 52 12', 1.8, p[5]);
        d.spath('M58 26 Q60 24 62 26 Q64 24 66 26', 1.6, p[5]);
        // distant island
        d.dome(16, 66, 16, 6, p[7]);
        // sea
        d.rect(0, 66, 100, 34, p[2]);
        d.rect(0, 80, 100, 20, p[1]);
        for (let x = 0; x < 100; x += 14) d.arc(x + 7, 76, 5, 2, p[3], Math.PI, Math.PI * 2);
        for (let x = 6; x < 100; x += 16) d.arc(x + 4, 92, 4, 1.8, p[2], Math.PI, Math.PI * 2);
        // mast
        d.rect(48, 8, 3, 66, p[5]);
        d.poly([[51, 8], [60, 11], [51, 14]], p[4]);
        // sails
        d.poly([[46, 14], [46, 66], [16, 66]], p[3]);
        d.poly([[46, 30], [46, 66], [34, 66]], p[7]);
        d.path('M53 12 Q80 34 82 66 L53 66 Z', p[3]);
        d.rect(53, 30, 28, 5, p[4]); d.rect(53, 46, 30, 5, p[4]);
        d.path('M53 12 Q80 34 82 66 L76 66 Q74 38 53 16 Z', p[7]);
        // hull
        d.path('M10 68 L92 68 L82 84 L20 84 Z', p[4]);
        d.rect(10, 68, 82, 3, p[3]);
        d.poly([[16, 78], [86, 78], [82, 84], [20, 84]], p[5]);
        [32, 46, 60].forEach(x => { d.circ(x, 74, 2.4, p[3]); d.circ(x, 74, 1.2, p[1]); });
      } },

    { id: 'hotairballoon', name: 'Hot Air Balloon', theme: 'Vehicles',
      pal: ['#74c0fc', '#f8f9fa', '#e03131', '#ffd43b', '#7048e8', '#8d5524', '#51cf66', '#2b8a3e'],
      draw(d, p) {
        d.bg(p[0]);
        cloud(d, 4, 20, 1.2, p[1]); cloud(d, 76, 40, 1, p[1]); cloud(d, 74, 8, 0.7, p[1]);
        // hills
        d.ell(20, 100, 40, 18, p[6]); d.ell(84, 100, 34, 22, p[7]); d.ell(60, 104, 26, 12, p[6]);
        d.circ(80, 80, 4, p[6]); d.rect(79, 82, 2, 6, p[5]);
        // small far balloon
        d.circ(16, 52, 6, p[4]); d.poly([[11, 55], [21, 55], [18, 62], [14, 62]], p[4]); d.rect(14, 64, 4, 3, p[5]);
        // balloon gores
        const B = 'M50 6 C 80 6, 84 34, 76 50 C 70 60, 60 64, 58 68 L42 68 C 40 64, 30 60, 24 50 C 16 34, 20 6, 50 6 Z';
        d.path(B, p[2]);
        d.ell(50, 36, 19, 30, p[3]);
        d.ell(50, 36, 11, 30, p[4]);
        d.ell(50, 36, 4.5, 30, p[3]);
        // reshape bottom (sky cut)
        d.poly([[24, 50], [42, 68], [24, 70]], p[0]); d.poly([[76, 50], [58, 68], [76, 70]], p[0]);
        d.path('M26 30 Q34 4 50 6 Q34 10 30 30 Z', p[1]);
        // band
        d.poly([[28, 52], [72, 52], [64, 60], [36, 60]], p[5]);
        // skirt
        d.poly([[42, 66], [58, 66], [56, 70], [44, 70]], p[2]);
        // ropes
        d.line([[44, 70], [44, 80]], 1.6, p[5]); d.line([[56, 70], [56, 80]], 1.6, p[5]);
        // basket
        d.rrect(41, 78, 18, 12, 2, p[5]);
        d.rect(41, 78, 18, 3, p[3]);
        d.line([[47, 82], [47, 90]], 1.6, p[3]); d.line([[53, 82], [53, 90]], 1.6, p[3]);
      } },

    { id: 'train', name: 'Steam Train', theme: 'Vehicles',
      pal: ['#d0ebff', '#c92a2a', '#212529', '#fab005', '#ced4da', '#8d5524', '#37b24d', '#868e96'],
      draw(d, p) {
        d.bg(p[0]);
        // smoke
        [[78, 22, 6], [68, 14, 8], [54, 9, 9], [38, 8, 8], [24, 12, 7], [12, 16, 6]].forEach(([x, y, r]) => d.circ(x, y, r, p[4]));
        // hills + grass
        d.ell(14, 66, 30, 16, p[6]); d.ell(90, 66, 26, 12, p[6]);
        d.rect(0, 64, 100, 36, p[6]);
        // track
        for (let x = 2; x < 100; x += 8) d.rect(x, 84, 5, 7, p[5]);
        d.rect(0, 84, 100, 2.6, p[7]);
        // cab
        d.rect(8, 30, 30, 46, p[1]);
        d.rect(4, 26, 38, 6, p[2]);
        d.rrect(13, 37, 18, 14, 2, p[3]); d.rect(15.5, 39.5, 13, 9, p[0]);
        d.rect(8, 58, 30, 3, p[3]);
        // boiler
        d.rrect(36, 44, 50, 26, 5, p[1]);
        d.rect(36, 62, 50, 8, p[2]);
        [48, 62, 76].forEach(x => d.rect(x, 44, 3, 18, p[3]));
        d.rect(86, 46, 4, 22, p[2]);
        d.circ(88, 50, 3, p[3]);
        // dome, stack
        d.dome(58, 44, 6, 6, p[3]);
        d.poly([[72, 44], [80, 44], [83, 26], [69, 26]], p[2]);
        d.rect(67, 24, 18, 4, p[2]);
        // cowcatcher
        d.poly([[86, 68], [92, 68], [99, 82], [86, 82]], p[1]);
        for (let y = 71; y < 82; y += 4) d.line([[87, y], [94, y]], 1.6, p[2]);
        d.rect(4, 68, 84, 6, p[2]);
        // wheels
        wheel(d, 22, 76, 9, p[2], p[1], p[3]);
        wheel(d, 46, 78, 7, p[2], p[1], p[3]); wheel(d, 64, 78, 7, p[2], p[1], p[3]); wheel(d, 80, 79, 5, p[2], p[1], p[3]);
        d.line([[22, 78], [46, 80], [64, 80]], 2, p[7]);
      } },

    { id: 'airplane', name: 'Airplane', theme: 'Vehicles',
      pal: ['#4dabf7', '#a5d8ff', '#f8f9fa', '#868e96', '#1c3d7a', '#e03131', '#ffd43b', '#40c057'],
      draw(d, p) {
        d.bg(p[0]);
        d.circ(86, 12, 8, p[6]);
        // lower sky + land far below
        d.rect(0, 70, 100, 30, p[1]);
        d.ell(20, 100, 30, 10, p[7]); d.ell(80, 100, 26, 8, p[7]);
        cloud(d, 4, 76, 1.4, p[2]); cloud(d, 60, 82, 1.6, p[2]); cloud(d, 10, 16, 0.9, p[2]);
        // trail
        d.line([[0, 52], [8, 51]], 2, p[2]); d.line([[0, 46], [6, 46]], 2, p[2]);
        // far wing
        d.poly([[44, 42], [56, 42], [62, 22], [56, 22]], p[3]);
        // tail
        d.poly([[10, 46], [6, 22], [14, 22], [28, 44]], p[5]);
        d.poly([[6, 22], [14, 22], [16, 26], [7, 28]], p[4]);
        d.ell(16, 46, 8, 3, p[3], 0);
        // fuselage
        d.path('M8 48 Q10 40 22 40 L80 40 Q94 42 97 50 Q94 58 84 58 L22 58 Q10 56 8 48 Z', p[2]);
        d.path('M8 50 L97 50 Q94 58 84 58 L22 58 Q10 56 8 50 Z', p[3]);
        d.rect(14, 48, 80, 2.6, p[4]);
        // windows
        for (let x = 28; x < 80; x += 6) d.circ(x, 44.5, 1.5, p[4]);
        d.path('M86 42 Q92 43 95 47 L86 47 Z', p[4]);
        // door
        d.rrect(74, 41, 4, 9, 1, p[3]);
        // near wing + engine
        d.poly([[42, 54], [58, 54], [38, 82], [30, 82]], p[2]);
        d.poly([[30, 82], [38, 82], [40, 79], [32, 79]], p[5]);
        d.rrect(42, 62, 14, 7, 3, p[3]); d.circ(56, 65.5, 3.5, p[4]);
      } },

    { id: 'tractor', name: 'Tractor', theme: 'Vehicles',
      pal: ['#bde0fe', '#2f9e44', '#1b5e20', '#fcc419', '#212529', '#868e96', '#8d5524', '#d9a066'],
      draw(d, p) {
        d.bg(p[0]);
        d.circ(14, 14, 8, p[3]);
        // fields
        d.rect(0, 56, 100, 44, p[7]);
        for (let y = 60; y < 100; y += 7) d.rect(0, y, 100, 2.8, p[6]);
        d.ell(80, 58, 30, 6, p[1]); d.ell(30, 58, 20, 4, p[2]);
        // barn far right
        d.rect(84, 40, 14, 16, p[6]); d.poly([[82, 41], [91, 32], [100, 41]], p[2]);
        // exhaust + puffs
        d.rect(58, 20, 3.4, 18, p[5]); d.circ(62, 14, 3, p[5]); d.circ(68, 9, 4, p[5]);
        // hood
        d.rrect(46, 38, 34, 22, 3, p[1]);
        d.rect(46, 54, 34, 6, p[2]);
        for (let x = 66; x < 78; x += 4) d.line([[x, 42], [x, 52]], 1.6, p[2]);
        d.rect(78, 44, 4, 6, p[3]);
        // cab
        d.rect(18, 22, 30, 4, p[2]);
        d.rect(20, 26, 3, 24, p[2]); d.rect(43, 26, 3, 24, p[2]);
        d.rect(23, 26, 20, 20, p[0]);
        d.rect(18, 46, 30, 18, p[1]);
        d.rect(18, 58, 30, 6, p[2]);
        // driver steering wheel
        d.line([[36, 44], [40, 38]], 2, p[4]);
        // seat
        d.rect(25, 38, 4, 8, p[4]);
        // wheels
        d.circ(30, 70, 17, p[4]); d.circ(30, 70, 10, p[3]); d.circ(30, 70, 4, p[5]);
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; d.line([[30 + Math.cos(a) * 10, 70 + Math.sin(a) * 10], [30 + Math.cos(a) * 4, 70 + Math.sin(a) * 4]], 1.8, p[1]); d.circ(30 + Math.cos(a + 0.26) * 17, 70 + Math.sin(a + 0.26) * 17, 1.8, p[4]); }
        d.circ(30, 70, 4, p[5]);
        d.circ(70, 76, 10, p[4]); d.circ(70, 76, 6, p[3]); d.circ(70, 76, 2.4, p[5]);
      } },
  );
})();
