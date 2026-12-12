// Mr. Morris's Game Studio: the picture library and the code that draws things.
// Shared by the editor and the game player (the player gets this file pasted in).
// Library pictures are 16x16 pixel art, written as rows of letters; each letter is a colour
// in that picture's palette and "." is see-through. Pictures are trimmed to their visible
// pixels, so a thing's size (and its touch box) fits what you see.
(function () {
  'use strict';
  const K = '#1d1b2e';
  const LIB = [
    // ---- Characters ----
    { key: 'hero', name: 'Hero', cat: 'Characters',
      pal: { k: K, r: '#e43b44', s: '#f7c59f', h: '#6b3e1f', b: '#3e7bd6', p: '#2b2d5b', d: '#5a3a22', m: '#b4524a' },
      rows: [
        '................',
        '.....rrrrrr.....',
        '....rrrrrrrrrr..',
        '....hhssssss....',
        '...hhsskssks....',
        '...hhssssssss...',
        '....ssssmmss....',
        '.....ssssss.....',
        '....bbbbbbbb....',
        '...sbbbbbbbbs...',
        '...sbbbbbbbbs...',
        '....pppppppp....',
        '....ppp..ppp....',
        '....ppp..ppp....',
        '...ddd....ddd...',
        '................'] },
    { key: 'explorer', name: 'Explorer', cat: 'Characters',
      pal: { k: K, h: '#7a3fbf', s: '#e9b48a', g: '#3fb68b', d: '#5a3a22', m: '#b4524a' },
      rows: [
        '................',
        '.....hhhhhh.....',
        '....hhhhhhhh....',
        '...hhhsssssh....',
        '..hhhssksskh....',
        '..hh.ssssss.....',
        '..h..sssmss.....',
        '......ssss......',
        '....gggggggg....',
        '...sggggggggs...',
        '...s.gggggg.s...',
        '....gggggggg....',
        '.....ss..ss.....',
        '.....ss..ss.....',
        '....ddd..ddd....',
        '................'] },
    { key: 'robot', name: 'Robot', cat: 'Characters',
      pal: { g: '#9aa7b8', d: '#5d6b7e', c: '#43e0ff', a: '#ff4d4d', m: '#2a3340' },
      rows: [
        '.......aa.......',
        '.......dd.......',
        '...gggggggggg...',
        '...gddddddddg...',
        '...gdccddccdg...',
        '...gddddddddg...',
        '...ggdmmmmdgg...',
        '...gggggggggg...',
        '.....dddddd.....',
        '..dggggggggggd..',
        '..dggaggggaggd..',
        '..dggggggggggd..',
        '...gggggggggg...',
        '....dd....dd....',
        '...ddd....ddd...',
        '................'] },
    { key: 'alien', name: 'Alien', cat: 'Characters',
      pal: { a: '#b6ff5c', g: '#7ed957', k: K, w: '#ffffff', m: '#2e6b2a', p: '#8b5cf6' },
      rows: [
        '................',
        '...a........a...',
        '....a......a....',
        '.....gggggg.....',
        '....gggggggg....',
        '...gggggggggg...',
        '...gkkggggkkg...',
        '...gkwggggkwg...',
        '...gggggggggg...',
        '....gggmmggg....',
        '.....gggggg.....',
        '....pppppppp....',
        '...pppppppppp...',
        '...pp.pppp.pp...',
        '....gg....gg....',
        '................'] },
    { key: 'slime', name: 'Slime', cat: 'Characters',
      pal: { g: '#5ad16b', l: '#b8f5a8', d: '#2e8a45', k: K, m: '#1d1b2e' },
      rows: [
        '................',
        '................',
        '................',
        '................',
        '......gggg......',
        '....gggggggg....',
        '...gllggggggg...',
        '..gglggggggggg..',
        '..gggkggggkggg..',
        '..gggkggggkggg..',
        '.gggggggggggggg.',
        '.ggggggmmgggggg.',
        '.dggggggggggggd.',
        '..dddddddddddd..',
        '................',
        '................'] },
    { key: 'ghost', name: 'Ghost', cat: 'Characters',
      pal: { w: '#eef2ff', k: '#2b2d5b', b: '#c5cdf2' },
      rows: [
        '................',
        '.....wwwwww.....',
        '....wwwwwwww....',
        '...wwwwwwwwww...',
        '...wwkkwwkkww...',
        '...wwkkwwkkww...',
        '..wwwwwwwwwwww..',
        '..wwwwwkkwwwww..',
        '..wwwwwwwwwwww..',
        '..wwwwwwwwwwww..',
        '..bwwwwwwwwwwb..',
        '..bbwwwwwwwwbb..',
        '..b.bbb..bbb.b..',
        '................',
        '................',
        '................'] },
    { key: 'bat', name: 'Bat', cat: 'Characters',
      pal: { k: '#4b2a6b', r: '#ff4d6d', w: '#ffffff' },
      rows: [
        '................',
        '................',
        '................',
        '................',
        '.k............k.',
        '.kk...k..k...kk.',
        '.kkk..kkkk..kkk.',
        '.kkkkkrkkrkkkkk.',
        '.kkkkkkkkkkkkkk.',
        '..kk.kkkkkk.kk..',
        '..k...kwwk...k..',
        '.......kk.......',
        '................',
        '................',
        '................',
        '................'] },
    { key: 'ship', name: 'Spaceship', cat: 'Characters',
      pal: { w: '#dfe6f0', b: '#4cc9f0', r: '#e43b44', d: '#7d8597', o: '#ffb02e', y: '#fff06a' },
      rows: [
        '.......rr.......',
        '......rwwr......',
        '......wbbw......',
        '.....wwbbww.....',
        '.....wwwwww.....',
        '....wwwwwwww....',
        '...rwwwwwwwwr...',
        '..rrwwwwwwwwrr..',
        '.rrrwwwwwwwwrrr.',
        'rrr.wwwwwwww.rrr',
        'rr..wwwwwwww..rr',
        'r....dwwwwd....r',
        '.....dd..dd.....',
        '.....oo..oo.....',
        '......y..y......',
        '................'] },
    { key: 'ufo', name: 'UFO', cat: 'Characters',
      pal: { b: '#4cc9f0', w: '#d8fbff', g: '#9aa7b8', y: '#fff06a', d: '#5d6b7e' },
      rows: [
        '................',
        '................',
        '................',
        '................',
        '......bbbb......',
        '.....bwwbbb.....',
        '.....bbbbbb.....',
        '..gggggggggggg..',
        '.ggyggyggyggygg.',
        '..gggggggggggg..',
        '....dddddddd....',
        '................',
        '................',
        '................',
        '................',
        '................'] },
    // ---- Items ----
    { key: 'coin', name: 'Coin', cat: 'Items',
      pal: { o: '#c98a14', y: '#ffd23f', w: '#fff7c2' },
      rows: [
        '................',
        '................',
        '.....oooooo.....',
        '....oyyyyyyo....',
        '...oyywyyyyyo...',
        '...oywyyoyyyo...',
        '...oywyyoyyyo...',
        '...oyyyyoyyyo...',
        '...oyyyyoyyyo...',
        '...oyyyyoyyyo...',
        '...oyyyyyyyyo...',
        '....oyyyyyyo....',
        '.....oooooo.....',
        '................',
        '................',
        '................'] },
    { key: 'gem', name: 'Gem', cat: 'Items',
      pal: { c: '#3ad6e8', w: '#d8fbff', b: '#1b8fa6' },
      rows: [
        '................',
        '................',
        '....cccccccc....',
        '...cwwcccbbc....',
        '..cwwccccbbbbc..',
        '..cccccccccccc..',
        '...cccccccbbb...',
        '....ccccccbb....',
        '.....cccccb.....',
        '......cccb......',
        '.......cc.......',
        '................',
        '................',
        '................',
        '................',
        '................'] },
    { key: 'heart', name: 'Heart', cat: 'Items',
      pal: { r: '#ff4d6d', w: '#ffc2cf', d: '#c22a4b' },
      rows: [
        '................',
        '................',
        '..rrrr....rrrr..',
        '.rrwwrr..rrrrrr.',
        '.rwwrrrrrrrrrrr.',
        '.rwrrrrrrrrrrrr.',
        '.rrrrrrrrrrrrrd.',
        '..rrrrrrrrrrrd..',
        '...rrrrrrrrrd...',
        '....rrrrrrrd....',
        '.....rrrrrd.....',
        '......rrrd......',
        '.......rd.......',
        '................',
        '................',
        '................'] },
    { key: 'star', name: 'Star', cat: 'Items',
      pal: { y: '#ffd23f', k: K, o: '#f0a020' },
      rows: [
        '................',
        '.......yy.......',
        '.......yy.......',
        '......yyyy......',
        '......yyyy......',
        'yyyyyyyyyyyyyyyy',
        '.yyyyyyyyyyyyyy.',
        '..yyyykyykyyyy..',
        '...yyyyyyyyyy...',
        '....yyyyyyyy....',
        '....yyyyyyyy....',
        '...yyyyyyyyyy...',
        '...yyyo..oyyy...',
        '..yyo......oyy..',
        '..yo........oy..',
        '................'] },
    { key: 'key', name: 'Key', cat: 'Items',
      pal: { y: '#ffd23f', o: '#c98a14' },
      rows: [
        '................',
        '................',
        '................',
        '................',
        '................',
        '..yyyy..........',
        '.yy..yy.........',
        '.yy..yyyyyyyyyy.',
        '.yy..yyoooooooo.',
        '.yy..yy...yy.yy.',
        '..yyyy....yy.yy.',
        '................',
        '................',
        '................',
        '................',
        '................'] },
    { key: 'mushroom', name: 'Mushroom', cat: 'Items',
      pal: { r: '#e43b44', w: '#ffffff', s: '#f6e3c3', k: K },
      rows: [
        '................',
        '................',
        '.....rrrrrr.....',
        '...rrwwrrrrrr...',
        '..rrwwwwrrwwrr..',
        '.rrrwwrrrrwwwrr.',
        '.rrrrrrrrrrwrrr.',
        '.rwwrrrrrrrrrrr.',
        '.rrrrrrrrrrrrrr.',
        '...ssssssssss...',
        '...ssksssskss...',
        '...ssksssskss...',
        '...ssssssssss...',
        '....ssssssss....',
        '................',
        '................'] },
    { key: 'chest', name: 'Treasure', cat: 'Items',
      pal: { b: '#9c5b2e', y: '#ffd23f', k: '#4a2c1a' },
      rows: [
        '................',
        '................',
        '................',
        '..kkkkkkkkkkkk..',
        '.kbbbbbbbbbbbbk.',
        '.kbbbbbbbbbbbbk.',
        '.kyyyyyyyyyyyyk.',
        '.kbbbbbkkbbbbbk.',
        '.kyyyyykkyyyyyk.',
        '.kbbbbbbbbbbbbk.',
        '.kbbbbbbbbbbbbk.',
        '.kbbbbbbbbbbbbk.',
        '.kkkkkkkkkkkkkk.',
        '................',
        '................',
        '................'] },
    { key: 'flag', name: 'Flag', cat: 'Items',
      pal: { r: '#e43b44', k: '#5a5a6e', w: '#ff8a8f' },
      rows: [
        '..k.............',
        '..krrrrrr.......',
        '..krwwrrrrrr....',
        '..krrrrrrrrrrr..',
        '..krrrrrrrrr....',
        '..krrrrrr.......',
        '..k.............',
        '..k.............',
        '..k.............',
        '..k.............',
        '..k.............',
        '..k.............',
        '..k.............',
        '..k.............',
        '.kkk............',
        'kkkkk...........'] },
    { key: 'door', name: 'Door', cat: 'Items',
      pal: { d: '#4a2c1a', b: '#9c5b2e', B: '#7d4622', y: '#ffd23f' },
      rows: [
        '................',
        '....dddddddd....',
        '...dbbbbbbbbd...',
        '...dbBbbbbBbd...',
        '...dbBbbbbBbd...',
        '...dbbbbbbbbd...',
        '...dbBbbbbBbd...',
        '...dbBbbbbBbd...',
        '...dbbbbbbybd...',
        '...dbbbbbbbbd...',
        '...dbBbbbbBbd...',
        '...dbBbbbbBbd...',
        '...dbbbbbbbbd...',
        '...dbbbbbbbbd...',
        '...dddddddddd...',
        '................'] },
    // ---- Tiles (ground, walls, hazards) ----
    { key: 'grass', name: 'Grass', cat: 'Tiles',
      pal: { g: '#5ec24a', l: '#8be06a', G: '#3f9a35', b: '#9a6236', B: '#7a4a26', c: '#b07a48' },
      rows: [
        'lllglllllgllllll',
        'gggggggggggggggg',
        'ggGggggggGgggggg',
        'GgGGgGGgGGGgGGgG',
        'bBbbbbbBbbbbbbBb',
        'bbbbcbbbbbbbbbbb',
        'bbbbbbbbbbBbbcbb',
        'bBbbbbbbbbbbbbbb',
        'bbbbbbcbbbbbbbbb',
        'bbbBbbbbbbbbBbbb',
        'bbbbbbbbbcbbbbbb',
        'bcbbbbbbbbbbbbbB',
        'bbbbbBbbbbbbbbbb',
        'bbbbbbbbbbbcbbbb',
        'bBbbbbbbbbbbbbbb',
        'bbbbbbbcbbbbBbbb'] },
    { key: 'dirt', name: 'Dirt', cat: 'Tiles',
      pal: { b: '#9a6236', B: '#7a4a26', c: '#b07a48' },
      rows: [
        'bBbbbbbBbbbbbbBb',
        'bbbbcbbbbbbbbbbb',
        'bbbbbbbbbbBbbcbb',
        'bBbbbbbbbbbbbbbb',
        'bbbbbbcbbbbbbbbb',
        'bbbBbbbbbbbbBbbb',
        'bbbbbbbbbcbbbbbb',
        'bcbbbbbbbbbbbbbB',
        'bbbbbBbbbbbbbbbb',
        'bbbbbbbbbbbcbbbb',
        'bBbbbbbbbbbbbbbb',
        'bbbbbbbcbbbbBbbb',
        'bbbbbbbbbbbbbbbb',
        'bbcbbbbbBbbbbbcb',
        'bbbbbBbbbbbbbbbb',
        'bBbbbbbbbbcbbbbb'] },
    { key: 'brick', name: 'Brick', cat: 'Tiles',
      pal: { r: '#c4553a', R: '#a3402b', m: '#e8c9a8' },
      rows: [
        'rrrrrrrmrrrrrrrm',
        'rrrrrrrmrrrrrrrm',
        'RRRRRRRmRRRRRRRm',
        'mmmmmmmmmmmmmmmm',
        'rrrmrrrrrrrmrrrr',
        'rrrmrrrrrrrmrrrr',
        'RRRmRRRRRRRmRRRR',
        'mmmmmmmmmmmmmmmm',
        'rrrrrrrmrrrrrrrm',
        'rrrrrrrmrrrrrrrm',
        'RRRRRRRmRRRRRRRm',
        'mmmmmmmmmmmmmmmm',
        'rrrmrrrrrrrmrrrr',
        'rrrmrrrrrrrmrrrr',
        'RRRmRRRRRRRmRRRR',
        'mmmmmmmmmmmmmmmm'] },
    { key: 'stone', name: 'Stone', cat: 'Tiles',
      pal: { s: '#8d96a8', S: '#6b7385', l: '#b3bbc9', d: '#7a8396' },
      rows: [
        'lllllllllllllllS',
        'lsssssssssssssdS',
        'lssdssssssssssdS',
        'lsssssssssdsssdS',
        'lsssssssssssssdS',
        'lssssssdssssssdS',
        'lsssssssssssssdS',
        'lsdsssssssssssdS',
        'lsssssssssssdsdS',
        'lsssssdsssssssdS',
        'lsssssssssssssdS',
        'lssssssssdssssdS',
        'lsdsssssssssssdS',
        'lsssssssssssssdS',
        'lddddddddddddddS',
        'SSSSSSSSSSSSSSSS'] },
    { key: 'crate', name: 'Crate', cat: 'Tiles',
      pal: { d: '#8a5523', w: '#c8873e' },
      rows: [
        'dddddddddddddddd',
        'dwwwwwwwwwwwwwwd',
        'dwddwwwwwwwwddwd',
        'dwwddwwwwwwddwwd',
        'dwwwddwwwwddwwwd',
        'dwwwwddwwddwwwwd',
        'dwwwwwddddwwwwwd',
        'dwwwwwwddwwwwwwd',
        'dwwwwwwddwwwwwwd',
        'dwwwwwddddwwwwwd',
        'dwwwwddwwddwwwwd',
        'dwwwddwwwwddwwwd',
        'dwwddwwwwwwddwwd',
        'dwddwwwwwwwwddwd',
        'dwwwwwwwwwwwwwwd',
        'dddddddddddddddd'] },
    { key: 'ice', name: 'Ice', cat: 'Tiles',
      pal: { i: '#a8e6ff', w: '#ffffff', b: '#6cc4ee' },
      rows: [
        'wwwwwwwwwwwwwwwb',
        'wiiiiiiiiiiiiiib',
        'wiwwiiiiiiiiiiib',
        'wiwiiiiiiiiiiiib',
        'wiiiiiiiiiiiiiib',
        'wiiiiiiiiiwiiiib',
        'wiiiiiiiiwiiiiib',
        'wiiiiiiiiiiiiiib',
        'wiiiiiiiiiiiiiib',
        'wiiiwiiiiiiiiiib',
        'wiiwiiiiiiiiiiib',
        'wiiiiiiiiiiiiiib',
        'wiiiiiiiiiiiwiib',
        'wiiiiiiiiiiwiiib',
        'wiiiiiiiiiiiiiib',
        'bbbbbbbbbbbbbbbb'] },
    { key: 'lava', name: 'Lava', cat: 'Tiles',
      pal: { o: '#ff7b1c', y: '#ffd23f', r: '#d8361f' },
      rows: [
        'yyooooyyyyooooyy',
        'oyyooyyooyyooyyo',
        'oooooooooooooooo',
        'ooooyoooooooyooo',
        'oooooooooooooooo',
        'roooooorooooooor',
        'oorooooooooroooo',
        'oooooroooooooroo',
        'rooooooooroooooo',
        'ooorooooooooooro',
        'oooooooroooooooo',
        'rorooooooooroooo',
        'oooooroooooooror',
        'orooooooroooooro',
        'rooroooooooroooo',
        'oorooroooroooroo'] },
    { key: 'water', name: 'Water', cat: 'Tiles',
      pal: { b: '#3b8ee8', l: '#7fc3ff', d: '#2a6bc0', w: '#d6efff' },
      rows: [
        'wllbbbbwllbbbbbb',
        'lbbbbbbllbbbbbbl',
        'bbbbbbbbbbbbbbbb',
        'bbbbblbbbbbbbbbb',
        'bbbbbbbbbbbblbbb',
        'bbdbbbbbbbbbbbbb',
        'bbbbbbbbdbbbbbbb',
        'bbbbbbbbbbbbbbdb',
        'dbbbbbbbbbbbbbbb',
        'bbbbbdbbbbbbbbbb',
        'bbbbbbbbbbbdbbbb',
        'bbdbbbbbbbbbbbbb',
        'bbbbbbbbbdbbbbbd',
        'bbbbbdbbbbbbbbbb',
        'dbbbbbbbbbbbdbbb',
        'bbbbbbbdbbbbbbbb'] },
    { key: 'spikes', name: 'Spikes', cat: 'Tiles',
      pal: { l: '#dfe3ea', s: '#9aa3b2', d: '#5a6070' },
      rows: [
        '................',
        '................',
        '................',
        '................',
        '................',
        '................',
        '...ls......ls...',
        '...ls......ls...',
        '..llss....llss..',
        '..llss....llss..',
        '.lllsss..lllsss.',
        '.lllsss..lllsss.',
        'llllssssllllssss',
        'llllssssllllssss',
        'dddddddddddddddd',
        'dddddddddddddddd'] },
    // ---- Scenery ----
    { key: 'cloud', name: 'Cloud', cat: 'Scenery',
      pal: { w: '#ffffff', b: '#d6e4f5' },
      rows: [
        '................',
        '................',
        '................',
        '......wwww......',
        '....wwwwwwww....',
        '...wwwwwwwwwww..',
        '.wwwwwwwwwwwwww.',
        'wwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwww',
        '.bbbbbbbbbbbbbb.',
        '..bbbbbbbbbbbb..',
        '................',
        '................',
        '................',
        '................',
        '................'] },
    { key: 'tree', name: 'Tree', cat: 'Scenery',
      pal: { g: '#4caf50', l: '#8be06a', G: '#2e7d32', t: '#7a4a26' },
      rows: [
        '.....gggggg.....',
        '...gggggggggg...',
        '..gglggggggggg..',
        '.gglllggggggggg.',
        '.gglgggggggggGg.',
        '.gggggggggggGGg.',
        '.ggggggggggGGgg.',
        '..ggggggggGGgg..',
        '...ggGggGGGgg...',
        '.....GGGGGG.....',
        '.......tt.......',
        '.......tt.......',
        '.......tt.......',
        '......tttt......',
        '.....tttttt.....',
        '................'] },
    { key: 'bush', name: 'Bush', cat: 'Scenery',
      pal: { g: '#4caf50', l: '#8be06a', G: '#2e7d32' },
      rows: [
        '................',
        '................',
        '................',
        '................',
        '................',
        '................',
        '.....gggg.......',
        '...gglggggggg...',
        '..gglllgggglgg..',
        '.gggggggggllggg.',
        '.ggggggggggggGg.',
        'gggggggggggGGGgg',
        'gGggggggGGGGgGGg',
        'GGGGGGGGGGGGGGGG',
        '................',
        '................'] },
    { key: 'twinkle', name: 'Twinkle', cat: 'Scenery',
      pal: { w: '#ffffff', y: '#fff3a8' },
      rows: [
        '................',
        '................',
        '................',
        '................',
        '................',
        '.......y........',
        '.......y........',
        '.....yywyy......',
        '.......y........',
        '.......y........',
        '................',
        '................',
        '................',
        '................',
        '................',
        '................'] },
    // ---- Shots ----
    { key: 'laser', name: 'Laser', cat: 'Shots',
      pal: { o: '#ff3df5', y: '#ffd6fb' },
      rows: [
        '.......oo.......',
        '......oyyo......',
        '......oyyo......',
        '......oyyo......',
        '......oyyo......',
        '......oyyo......',
        '......oyyo......',
        '.......oo.......'] },
    { key: 'fireball', name: 'Fireball', cat: 'Shots',
      pal: { r: '#d8361f', o: '#ff7b1c', y: '#ffd23f', w: '#fff7c2' },
      rows: [
        '................',
        '................',
        '................',
        '................',
        '.......rr.......',
        '.....rroorr.....',
        '....rooyyoor....',
        '...rooyyyyoor...',
        '...royywwyyor...',
        '...royywwyyor...',
        '...rooyyyyoor...',
        '....rooyyoor....',
        '.....rroorr.....',
        '.......rr.......',
        '................',
        '................'] },
    { key: 'rock', name: 'Space rock', cat: 'Shots',
      pal: { s: '#8a7a6a', d: '#5c4d3f', l: '#b3a593', D: '#6b5c4e' },
      rows: [
        '................',
        '................',
        '.....dddddd.....',
        '...ddssssssdd...',
        '..dsslsssssssd..',
        '.dssllssssDsssd.',
        '.dsssssssDDsssd.',
        '.dssDsssssssssd.',
        '.dsDDssssslsssd.',
        '.dssssssssllssd.',
        '.dsssssssssssd..',
        '..dssDsssssssd..',
        '...ddssssssdd...',
        '.....dddddd.....',
        '................',
        '................'] },
    // ---- added in round 3 ----
    { key: 'villager', name: 'Villager', cat: 'Characters',
      pal: { k: K, s: '#f7c59f', h: '#e8b04a', g: '#3fa34d', G: '#2a6b35', b: '#7a4a24', m: '#b4524a' },
      rows: ['................', '.....hhhhhh.....', '....hhhhhhhh....', '....hssssssh....', '....ssksskss....', '....ssssssss....', '.....ssmmss.....', '......ssss......',
        '....gggggggg....', '...sggGGGGggs...', '...sggggggggs...', '....gggggggg....', '....GGGGGGGG....', '....bbb..bbb....', '...bbbb..bbbb...', '................'] },
    { key: 'bird', name: 'Bird', cat: 'Characters',
      pal: { k: K, y: '#ffc915', o: '#f28c28', w: '#ffffff' },
      rows: ['................', '................', '.....yyyyy......', '....yyyyyyy.....', '...yyyywwkyy....', '...yyyywwwyyoo..', '..yyyyyyyyyyoo..', '.wwyyyyyyyyy....',
        'wwwwwyyyyyyy....', '.wwwwyyyyyy.....', '...yyyyyyyy.....', '....yyyyyy......', '......oo........', '................', '................', '................'] },
    { key: 'car', name: 'Car', cat: 'Characters',
      pal: { k: K, r: '#e43b44', R: '#a32630', w: '#bfe6ff' },
      rows: ['................', '................', '..kk......kk....', '..kk......kk....', '.rrrrrrrrrrrrr..', '.rRRwwrrrrwwRr..', '.rRwwwrrrrwwwrr.', '.rRwwwrrrrwwwrr.',
        '.rRwwwrrrrwwwrr.', '.rRwwwrrrrwwwrr.', '.rRRwwrrrrwwRr..', '.rrrrrrrrrrrrr..', '..kk......kk....', '..kk......kk....', '................', '................'] },
    { key: 'carBlue', name: 'Blue car', cat: 'Characters',
      pal: { k: K, r: '#3e7bd6', R: '#2b4f99', w: '#bfe6ff' },
      rows: ['................', '................', '..kk......kk....', '..kk......kk....', '.rrrrrrrrrrrrr..', '.rRRwwrrrrwwRr..', '.rRwwwrrrrwwwrr.', '.rRwwwrrrrwwwrr.',
        '.rRwwwrrrrwwwrr.', '.rRwwwrrrrwwwrr.', '.rRRwwrrrrwwRr..', '.rrrrrrrrrrrrr..', '..kk......kk....', '..kk......kk....', '................', '................'] },
    { key: 'carGreen', name: 'Green car', cat: 'Characters',
      pal: { k: K, r: '#3ecf6e', R: '#238a47', w: '#bfe6ff' },
      rows: ['................', '................', '..kk......kk....', '..kk......kk....', '.rrrrrrrrrrrrr..', '.rRRwwrrrrwwRr..', '.rRwwwrrrrwwwrr.', '.rRwwwrrrrwwwrr.',
        '.rRwwwrrrrwwwrr.', '.rRwwwrrrrwwwrr.', '.rRRwwrrrrwwRr..', '.rrrrrrrrrrrrr..', '..kk......kk....', '..kk......kk....', '................', '................'] },
    { key: 'carYellow', name: 'Yellow car', cat: 'Characters',
      pal: { k: K, r: '#ffc915', R: '#c98a14', w: '#bfe6ff' },
      rows: ['................', '................', '..kk......kk....', '..kk......kk....', '.rrrrrrrrrrrrr..', '.rRRwwrrrrwwRr..', '.rRwwwrrrrwwwrr.', '.rRwwwrrrrwwwrr.',
        '.rRwwwrrrrwwwrr.', '.rRwwwrrrrwwwrr.', '.rRRwwrrrrwwRr..', '.rrrrrrrrrrrrr..', '..kk......kk....', '..kk......kk....', '................', '................'] },
    { key: 'carPurple', name: 'Purple car', cat: 'Characters',
      pal: { k: K, r: '#a855f7', R: '#6b2fb3', w: '#bfe6ff' },
      rows: ['................', '................', '..kk......kk....', '..kk......kk....', '.rrrrrrrrrrrrr..', '.rRRwwrrrrwwRr..', '.rRwwwrrrrwwwrr.', '.rRwwwrrrrwwwrr.',
        '.rRwwwrrrrwwwrr.', '.rRwwwrrrrwwwrr.', '.rRRwwrrrrwwRr..', '.rrrrrrrrrrrrr..', '..kk......kk....', '..kk......kk....', '................', '................'] },
    { key: 'finish', name: 'Finish line', cat: 'Tiles',
      pal: { k: K, w: '#ffffff' },
      rows: ['wwwwkkkkwwwwkkkk', 'wwwwkkkkwwwwkkkk', 'wwwwkkkkwwwwkkkk', 'wwwwkkkkwwwwkkkk', 'kkkkwwwwkkkkwwww', 'kkkkwwwwkkkkwwww', 'kkkkwwwwkkkkwwww', 'kkkkwwwwkkkkwwww', 'wwwwkkkkwwwwkkkk', 'wwwwkkkkwwwwkkkk', 'wwwwkkkkwwwwkkkk', 'wwwwkkkkwwwwkkkk', 'kkkkwwwwkkkkwwww', 'kkkkwwwwkkkkwwww', 'kkkkwwwwkkkkwwww', 'kkkkwwwwkkkkwwww'] },
    { key: 'road', name: 'Road', cat: 'Tiles',
      pal: { a: '#55575f', b: '#4b4d55', c: '#62646c', d: '#44464d' },
      rows: ['aabaacaaabaaadaa', 'abaaaaadaaacaaab', 'aaacaabaaaaaabaa', 'daaaabaaacadaaaa', 'aacaaaaaabaaacaa', 'abaadaacaaaabaad', 'aaaaabaaaadaaaba', 'acaabaaaacaaabaa', 'aaadaaacaaabaaaa', 'baaaaabaaaaacada', 'aacabaaadaabaaaa', 'aaaaacaaaaaaaaba', 'adaabaaaabacaaaa', 'aaaaaaadaaaaabaa', 'abacaaaaabaadaac', 'aaaaabaacaaaaaaa'] },
    { key: 'curb', name: 'Curb', cat: 'Tiles',
      pal: { r: '#e8383d', R: '#b8262b', w: '#ffffff', W: '#d9dbe3' },
      rows: ['rrrrrrrRwwwwwwwW', 'rrrrrrrRwwwwwwwW', 'rrrrrrrRwwwwwwwW', 'rrrrrrrRwwwwwwwW', 'rrrrrrrRwwwwwwwW', 'rrrrrrrRwwwwwwwW', 'rrrrrrrRwwwwwwwW', 'RRRRRRRRWWWWWWWW', 'wwwwwwwWrrrrrrrR', 'wwwwwwwWrrrrrrrR', 'wwwwwwwWrrrrrrrR', 'wwwwwwwWrrrrrrrR', 'wwwwwwwWrrrrrrrR', 'wwwwwwwWrrrrrrrR', 'wwwwwwwWrrrrrrrR', 'WWWWWWWWRRRRRRRR'] },
    { key: 'bookshelf', name: 'Bookshelf', cat: 'Scenery',
      pal: { k: K, b: '#8a5a32', B: '#5e3a1e', r: '#d64545', g: '#3fa65a', u: '#3e7bd6', y: '#f2c94c', p: '#9b59d0' },
      rows: ['kkkkkkkkkkkkkkkk', 'kbbbbbbbbbbbbbbk', 'kBrrgguuyyprrgBk', 'kBrrgguuyyprrgBk', 'kBrrgguuyyprrgBk', 'kbbbbbbbbbbbbbbk', 'kBuyyprrguuypyBk', 'kBuyyprrguuypyBk', 'kBuyyprrguuypyBk', 'kbbbbbbbbbbbbbbk', 'kBggrruyypggrrBk', 'kBggrruyypggrrBk', 'kBggrruyypggrrBk', 'kbbbbbbbbbbbbbbk', 'kBBBBBBBBBBBBBBk', 'kkkkkkkkkkkkkkkk'] },
    { key: 'safe', name: 'Safe', cat: 'Items',
      pal: { k: K, s: '#7d8796', S: '#5a626e', l: '#a8b2c0', y: '#ffc915', d: '#2b2f36' },
      rows: ['kkkkkkkkkkkkkkkk', 'klllllllllllllsk', 'klssssssssssssSk', 'klsSSSSSSSSSSsSk', 'klsSssssssssSsSk', 'klsSsssyysssSsSk', 'klsSssyddysssSSk', 'klsSssyddysysSSk', 'klsSsssyyssysSSk', 'klsSssssssssSsSk', 'klsSssssssssSsSk', 'klsSSSSSSSSSSsSk', 'klssssssssssssSk', 'kSSSSSSSSSSSSSSk', 'kkdkkkkkkkkkkdkk', '..d.........d...'] },
    { key: 'painting', name: 'Painting', cat: 'Scenery',
      pal: { k: K, f: '#c9962c', F: '#8a6418', s: '#8fd3ff', g: '#5ec24a', G: '#3f9a35', w: '#ffffff', y: '#ffe066' },
      rows: ['ffffffffffffffff', 'fFFFFFFFFFFFFFFf', 'fFssssssssssyyFf', 'fFsswwsssssyyyFf', 'fFswwwwsssssyyFf', 'fFssssssssssssFf', 'fFsssssssgssssFf', 'fFssssssgggsssFf', 'fFsgssssggggssFf', 'fFgggssgggggggFf', 'fFggggggGgggggFf', 'fFgGgggGGGgggGFf', 'fFGGGGGGGGGGGGFf', 'fFFFFFFFFFFFFFFf', 'ffffffffffffffff'] },
    { key: 'clock', name: 'Clock', cat: 'Scenery',
      pal: { k: K, w: '#fdf6e3', b: '#8a5a32', B: '#5e3a1e', d: '#2b1d1d', r: '#d64545' },
      rows: ['.....bbbbbb.....', '...bbBBBBBBbb...', '..bBwwwwwwwwBb..', '.bBwwwwdwwwwwBb.', '.bBwwwwdwwwwwBb.', 'bBwwwwwdwwwwwwBb', 'bBwwwwwdwwwwwwBb', 'bBwdwwwdwwwwdwBb', 'bBwwwwddwwwwwwBb', 'bBwwwdwwwwwwwwBb', 'bBwwdwwwwwwwwwBb', '.bBwwwwwwwwwwBb.', '.bBwwwwdwwwwwBb.', '..bBwwwwwwwwBb..', '...bbBBBBBBbb...', '.....bbbbbb.....'] },
    { key: 'note', name: 'Note', cat: 'Items',
      pal: { k: K, w: '#fffbe6', W: '#e8dfb8', l: '#7a8cb8' },
      rows: ['..kkkkkkkkkkk...', '..kwwwwwwwwwWk..', '..kwlllllllwWWk.', '..kwwwwwwwwwwwk.', '..kwllllllllwwk.', '..kwwwwwwwwwwwk.', '..kwlllllwwwwwk.', '..kwwwwwwwwwwwk.', '..kwllllllllwwk.', '..kwwwwwwwwwwwk.', '..kwlllllllwwwk.', '..kwwwwwwwwwwwk.', '..kkkkkkkkkkkkk.'] },
    { key: 'rug', name: 'Rug', cat: 'Tiles',
      pal: { r: '#a83a3a', R: '#7a2626', y: '#e8b84a', b: '#2f4a8a' },
      rows: ['yyyyyyyyyyyyyyyy', 'yRRRRRRRRRRRRRRy', 'yRrrrrrrrrrrrrRy', 'yRrbbrrrrrrbbrRy', 'yRrbrrryyrrrbrRy', 'yRrrrryrryrrrrRy', 'yRrrryrbbryrrrRy', 'yRrryrbyybryrrRy', 'yRrryrbyybryrrRy', 'yRrrryrbbryrrrRy', 'yRrrrryrryrrrrRy', 'yRrbrrryyrrrbrRy', 'yRrbbrrrrrrbbrRy', 'yRrrrrrrrrrrrrRy', 'yRRRRRRRRRRRRRRy', 'yyyyyyyyyyyyyyyy'] },
    { key: 'tallgrass', name: 'Tall grass', cat: 'Tiles',
      pal: { l: '#b6f07a', g: '#5ec24a', G: '#2f8a2c' },
      rows: ['.l...l....l...l.', '.lg..lg...lg..lg', 'glg.glg..glg.glg', 'gGg.gGgg.gGg.gGg', 'gGgggGGg.gGgggGg', 'gGGggGGgggGGggGg', 'GGGgGGGggGGGgGGG', 'GgGGGgGGgGgGGGgG',
        'GGgGGGGGGGgGGGGG', 'gGGGgGGGgGGGgGGG', 'GGGGGGGGGGGGGGGG', 'GgGGGgGGGgGGGgGG', 'GGGGGGGGGGGGGGGG', 'GGgGGGgGGGgGGGgG', 'GGGGGGGGGGGGGGGG', 'GgGGGgGGGgGGGgGG'] },
    { key: 'orb', name: 'Catch orb', cat: 'Items',
      pal: { k: K, c: '#5ad1e6', C: '#2a7fb8', w: '#ffffff', y: '#ffc915', Y: '#c98a14' },
      rows: ['................', '.....kkkkkk.....', '...kkccccCCkk...', '..kccwwccccCCk..', '..kcwwcccccCCk..', '.kcwccccccccCCk.', '.kccccccccccCCk.', '.kcccccccccCCCk.',
        '.kccccccccCCCCk.', '..kccccccCCCCk..', '..kkCCCCCCCCkk..', '...yyyyyyyyyy...', '..yYYYYYYYYYYy..', '..yyyyyyyyyyyy..', '................', '................'] },
    { key: 'itembox', name: 'Power-up box', cat: 'Items',
      pal: { o: '#7a3cc4', y: '#ffc915', p: '#ff5fa2', w: '#ffffff' },
      rows: ['.oooooooooooooo.', 'oyyyyyyyyyyyyyyo', 'oyppppppppppppyo', 'oyppppwwwwppppyo', 'oypppwwppwwpppyo', 'oypppwwppwwpppyo', 'oyppppppwwppppyo', 'oypppppwwpppppyo',
        'oypppppwwpppppyo', 'oyppppppppppppyo', 'oypppppwwpppppyo', 'oypppppwwpppppyo', 'oyppppppppppppyo', 'oyyyyyyyyyyyyyyo', '.oooooooooooooo.', '................'] },
    { key: 'sword', name: 'Sword', cat: 'Items',
      pal: { w: '#dfe7ee', g: '#9aa0a6', y: '#ffc915', b: '#7a4a24' },
      rows: ['.............ww.', '............www.', '...........www..', '..........www...', '.........www....', '........www.....', '.......www......', '......www.......',
        '..y..www........', '..yyggw.........', '...yyg..........', '...byyy.........', '..bb..yy........', '.bb.............', 'bb..............', '................'] },
    { key: 'potion', name: 'Potion', cat: 'Items',
      pal: { g: '#bfe6ff', p: '#c03ce0', P: '#7d1fa0', b: '#7a4a24', w: '#ffffff' },
      rows: ['................', '......bbbb......', '......bbbb......', '.......gg.......', '.......gg.......', '......gggg......', '.....gppppg.....', '....gpwppppg....',
        '...gppwpppppg...', '...gpppppppPg...', '...gppppppPPg...', '...gPpppppPPg...', '....gPPPPPPg....', '.....gggggg.....', '................', '................'] },
    { key: 'spring', name: 'Spring', cat: 'Items',
      pal: { k: K, r: '#e43b44', w: '#ffffff', g: '#9aa0a6' },
      rows: ['................', '................', '................', '................', '..rrrrrrrrrrrr..', '..rwwwwwwwwwwr..', '..rrrrrrrrrrrr..', '....gggggggg....',
        '.....kkkkkk.....', '....gggggggg....', '.....kkkkkk.....', '....gggggggg....', '.....kkkkkk.....', '....gggggggg....', '..kkkkkkkkkkkk..', '..kkkkkkkkkkkk..'] },
    { key: 'portal', name: 'Portal', cat: 'Items',
      pal: { p: '#8338ec', P: '#c77dff', w: '#ffffff' },
      rows: ['................', '.....pppppp.....', '...ppPPPPPPpp...', '..pPPwwwwwwPPp..', '..pPwwPPPPwwPp..', '.pPwPPppppPPwPp.', '.pPwPpp..ppPwPp.', '.pPwPp....pPwPp.',
        '.pPwPp....pPwPp.', '.pPwPpp..ppPwPp.', '.pPwPPppppPPwPp.', '..pPwwPPPPwwPp..', '..pPPwwwwwwPPp..', '...ppPPPPPPpp...', '.....pppppp.....', '................'] },
    { key: 'checkpoint', name: 'Checkpoint', cat: 'Items',
      pal: { b: '#3e7bd6', w: '#ffffff', g: '#9aa0a6' },
      rows: ['................', '...gbbbbbbb.....', '...gbbwbbbbb....', '...gbwwwbbbbb...', '...gbbwbbbbb....', '...gbbbbbbb.....', '...g............', '...g............',
        '...g............', '...g............', '...g............', '...g............', '...g............', '...g............', '..ggg...........', '.ggggg..........'] },
    { key: 'ladder', name: 'Ladder', cat: 'Tiles',
      pal: { d: '#8a5a2b', l: '#c08a4a' },
      rows: ['..dl........dl..', '..dlllllllllll..', '..dl........dl..', '..dl........dl..', '..dl........dl..', '..dlllllllllll..', '..dl........dl..', '..dl........dl..',
        '..dl........dl..', '..dlllllllllll..', '..dl........dl..', '..dl........dl..', '..dl........dl..', '..dlllllllllll..', '..dl........dl..', '..dl........dl..'] },
    { key: 'pipe', name: 'Pipe', cat: 'Tiles',
      pal: { g: '#3fa34d', G: '#2a6b35', l: '#7fdc8a' },
      rows: Array.from({ length: 16 }, () => 'GllgggggggggggGG') },
    { key: 'sign', name: 'Sign', cat: 'Scenery',
      pal: { b: '#a8743c', d: '#7a4a24', k: K },
      rows: ['................', '................', '.bbbbbbbbbbbbbb.', '.bkkkkbkkkbkkkb.', '.bbbbbbbbbbbbbb.', '.bkkkbkkkkkbkkb.', '.bbbbbbbbbbbbbb.', '.dddddddddddddd.',
        '.......dd.......', '.......dd.......', '.......dd.......', '.......dd.......', '.......dd.......', '......dddd......', '................', '................'] },
  ];
  const CATS = ['Characters', 'Items', 'Tiles', 'Scenery', 'Shots'];
  const SHAPES = [
    { key: 'shape:box', name: 'Colour box', cat: 'Shapes' },
    { key: 'shape:ball', name: 'Colour ball', cat: 'Shapes' },
  ];
  const SCALE = 3; // library pixels are drawn 3x3 screen pixels big
  const byKey = {};
  LIB.forEach(d => { byKey[d.key] = d; });

  // Turn a library picture into a small canvas, trimmed to its visible pixels.
  const built = {};
  function build(def) {
    const h = def.rows.length;
    const w = Math.max.apply(null, def.rows.map(r => r.length));
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = def.rows[y][x];
      if (c && c !== '.' && def.pal[c]) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
    }
    if (x1 < 0) { x0 = 0; y0 = 0; x1 = 0; y1 = 0; }
    const cv = document.createElement('canvas');
    cv.width = x1 - x0 + 1; cv.height = y1 - y0 + 1;
    const g = cv.getContext('2d');
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = def.rows[y][x];
      if (c && c !== '.' && def.pal[c]) { g.fillStyle = def.pal[c]; g.fillRect(x - x0, y - y0, 1, 1); }
    }
    return cv;
  }

  // Pictures students drew or brought in live in project.art[id] =
  // { name, frames: [png data URL, ...], fps, scale, smooth }. Older games used { src }.
  const custom = {};
  const api = { onload: null };
  function framesOf(a) { return a ? (a.frames && a.frames.length ? a.frames : (a.src ? [a.src] : [])) : []; }
  function customEntry(id, project) {
    const a = project && project.art && project.art[id];
    if (!a) return null;
    const srcs = framesOf(a), sig = srcs.join('|');
    let e = custom[id];
    if (!e || e.sig !== sig) {
      e = custom[id] = { sig, imgs: [], ok: false, wait: null };
      e.wait = Promise.all(srcs.map((src, i) => new Promise(res => {
        const img = new Image();
        e.imgs[i] = img;
        img.onload = () => res(); img.onerror = () => res();
        img.src = src;
      }))).then(() => { e.ok = true; if (api.onload) api.onload(); });
    }
    return e;
  }

  function get(key, project, frame) {
    if (!key || key.startsWith('shape:')) return null;
    if (key.startsWith('c:')) {
      const e = customEntry(key.slice(2), project);
      if (!e || !e.ok || !e.imgs.length) return null;
      return e.imgs[((frame | 0) % e.imgs.length + e.imgs.length) % e.imgs.length];
    }
    const def = byKey[key];
    if (!def) return null;
    return built[key] || (built[key] = build(def));
  }

  function frameCount(key, project) {
    if (!key || !key.startsWith('c:')) return 1;
    const a = project && project.art && project.art[key.slice(2)];
    return Math.max(1, framesOf(a).length);
  }
  function fps(key, project) {
    const a = key && key.startsWith('c:') && project && project.art && project.art[key.slice(2)];
    return (a && a.fps) || 8;
  }

  function scaleOf(key, project) {
    if (key && key.startsWith('c:')) {
      const a = project && project.art && project.art[key.slice(2)];
      return (a && a.scale) || 1;
    }
    return SCALE;
  }

  // The size a new thing gets from its picture.
  function size(key, project) {
    if (!key || key.startsWith('shape:')) return { w: 48, h: 48 };
    const img = get(key, project);
    if (!img) return { w: 48, h: 48 };
    const s = scaleOf(key, project);
    return { w: Math.round((img.naturalWidth || img.width) * s), h: Math.round((img.naturalHeight || img.height) * s) };
  }

  // Waits until every picture students drew or brought in has loaded.
  function preload(project) {
    const ids = Object.keys((project && project.art) || {});
    return Promise.all(ids.map(id => { const e = customEntry(id, project); return e ? e.wait : null; }));
  }

  // Finds a picture by its name (for setPicture in rules and code): the game's own pictures
  // first, then the library (by name or key).
  function byName(name, project) {
    const art = (project && project.art) || {};
    for (const id in art) if (art[id].name === name) return 'c:' + id;
    const d = LIB.find(x => x.name === name || x.key === name);
    if (d) return d.key;
    const s = SHAPES.find(x => x.name === name || x.key === name);
    return s ? s.key : null;
  }

  const measurer = document.createElement('canvas').getContext('2d');
  function font(thing) { return 'bold ' + (thing.size || 28) + 'px "Trebuchet MS", system-ui, sans-serif'; }
  function textSize(thing, text) {
    measurer.font = font(thing);
    const lines = String(text == null ? thing.text : text).split('\n');
    const w = Math.max.apply(null, lines.map(l => measurer.measureText(l).width));
    return { w: Math.max(8, Math.ceil(w) + 4), h: Math.ceil((thing.size || 28) * 1.25 * lines.length) };
  }

  // Draws one thing. o: { flip, angle (degrees), alpha, text }
  function draw(g, thing, project, x, y, w, h, o) {
    o = o || {};
    g.save();
    if (o.alpha != null) g.globalAlpha = o.alpha;
    if (thing.kind === 'text') {
      const text = String(o.text != null ? o.text : (thing.text || ''));
      g.font = font(thing);
      g.textBaseline = 'top';
      g.lineJoin = 'round';
      const lh = (thing.size || 28) * 1.25;
      text.split('\n').forEach((line, i) => {
        if (thing.outline !== false) { g.lineWidth = Math.max(3, (thing.size || 28) / 6); g.strokeStyle = 'rgba(0,0,0,.65)'; g.strokeText(line, x + 2, y + i * lh + 2); }
        g.fillStyle = thing.color || '#ffffff';
        g.fillText(line, x + 2, y + i * lh + 2);
      });
      g.restore();
      return;
    }
    g.translate(x + w / 2, y + h / 2);
    if (o.angle) g.rotate(o.angle * Math.PI / 180);
    if (o.flip) g.scale(-1, 1);
    const key = thing.art || 'shape:box';
    if (key.startsWith('shape:')) {
      g.fillStyle = thing.color || '#4cc9f0';
      g.strokeStyle = 'rgba(0,0,0,.25)';
      g.lineWidth = 3;
      if (key === 'shape:ball') {
        g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(0, 0, Math.max(1, w / 2 - 1.5), Math.max(1, h / 2 - 1.5), 0, 0, Math.PI * 2); g.stroke();
      } else {
        g.fillRect(-w / 2, -h / 2, w, h);
        g.strokeRect(-w / 2 + 1.5, -h / 2 + 1.5, Math.max(0, w - 3), Math.max(0, h - 3));
      }
      g.restore();
      return;
    }
    const img = get(key, project, o.frame);
    if (!img) {
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-w / 2, -h / 2, w, h);
      g.strokeStyle = '#888'; g.setLineDash([4, 4]); g.strokeRect(-w / 2, -h / 2, w, h);
      g.restore();
      return;
    }
    const custom = key.startsWith('c:');
    const art = custom && project && project.art ? project.art[key.slice(2)] : null;
    g.imageSmoothingEnabled = !!(art && art.smooth);
    if (thing.tile) {
      const s = scaleOf(key, project);
      const tw = (img.naturalWidth || img.width) * s, th = (img.naturalHeight || img.height) * s;
      g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip();
      for (let ty = 0; ty < h; ty += th) for (let tx = 0; tx < w; tx += tw) g.drawImage(img, -w / 2 + tx, -h / 2 + ty, tw, th);
    } else {
      g.drawImage(img, -w / 2, -h / 2, w, h);
    }
    g.restore();
  }

  // The library picture as 16x16 colour rows (for "start from a library picture" in the painter).
  function pixels(key) {
    const def = byKey[key];
    if (!def) return null;
    return def.rows.map(r => Array.from({ length: 16 }, (_, x) => { const c = r[x]; return c && c !== '.' && def.pal[c] ? def.pal[c] : null; }));
  }

  api.LIB = LIB; api.CATS = CATS; api.SHAPES = SHAPES; api.SCALE = SCALE; api.byKey = byKey;
  api.get = get; api.size = size; api.scaleOf = scaleOf; api.preload = preload; api.draw = draw;
  api.textSize = textSize; api.pixels = pixels; api.frameCount = frameCount; api.fps = fps; api.framesOf = framesOf; api.byName = byName;
  api.name = function (key, project) {
    if (!key) return '';
    if (key.startsWith('c:')) { const a = project && project.art && project.art[key.slice(2)]; return (a && a.name) || 'My picture'; }
    const s = SHAPES.find(x => x.key === key); if (s) return s.name;
    return byKey[key] ? byKey[key].name : key;
  };
  window.GS_ART = api;
})();
