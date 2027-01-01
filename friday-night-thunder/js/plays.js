/* Friday Night Thunder: the playbook.
   A play is a list of spots. Each spot says who lines up there (pos), where (x = yards to the right of the ball,
   y = yards up the field from the ball; the offense lines up at y <= 0, the defense at y >= 1), and what he does:
     offense jobs:  qb | route (path = points to run through) | block | run (takes the handoff, then runs the path) | kick
     defense jobs:  rush | man | zone (zone = the point he guards) | spy
   size is 7 (Thunder Ball) or 11 (Classic).  Plays made in the play editor are saved in FNT.save.plays in the same shape. */
(function () {
'use strict';
const FNT = window.FNT = window.FNT || {};

// a route by name for a receiver lined up at (x, y); "in" means toward the middle of the field
function route(kind, x, y) {
  const s = x < 0 ? 1 : x > 0 ? -1 : 1, o = -s;   // s = one step toward the middle, o = one step toward the sideline
  switch (kind) {
    case 'fly': return [[x, 12], [x, 45]];
    case 'slant': return [[x, 3], [x + s * 12, 12], [x + s * 24, 22]];
    case 'in': return [[x, 10], [x + s * 18, 10]];
    case 'dig': return [[x, 14], [x + s * 20, 14]];
    case 'out': return [[x, 9], [x + o * 9, 9]];
    case 'post': return [[x, 12], [x + s * 12, 30], [x + s * 14, 45]];
    case 'corner': return [[x, 12], [x + o * 9, 26], [x + o * 10, 40]];
    case 'curl': return [[x, 11], [x + s * 1.5, 8.5]];
    case 'hitch': return [[x, 6], [x + s, 4.5]];
    case 'flat': return [[x + o * 4, y + 1], [x + o * 10, 3]];
    case 'drag': return [[x, 3], [x + s * 24, 4]];
    case 'wheel': return [[x + o * 5, 1], [x + o * 8, 8], [x + o * 8, 40]];
    case 'seam': return [[x, 40]];
    case 'screen': return [[x + o * 3, y - 1], [x + o * 8, -1]];
    case 'swing': return [[x + o * 6, y], [x + o * 12, 2], [x + o * 13, 12]];
    case 'comeback': return [[x, 15], [x + o * 3, 12]];
    case 'cross': return [[x, 6], [x + s * 22, 14]];
    case 'fade': return [[x + o * 2, 10], [x + o * 3, 40]];
  }
  return [[x, 10]];
}
FNT.ROUTES = ['fly', 'slant', 'in', 'dig', 'out', 'post', 'corner', 'curl', 'hitch', 'flat', 'drag', 'wheel', 'seam', 'screen', 'swing', 'comeback', 'cross', 'fade'];
FNT.routePath = route;
// a run by name for a back at (x, y)
function runPath(kind, x) {
  switch (kind) {
    case 'dive': return [[0.8, -1], [1, 6], [1, 40]];
    case 'diveL': return [[-0.8, -1], [-1, 6], [-1, 40]];
    case 'offR': return [[4, -2], [6, 3], [7, 40]];
    case 'offL': return [[-4, -2], [-6, 3], [-7, 40]];
    case 'sweepR': return [[8, -4], [15, -1], [18, 8], [19, 40]];
    case 'sweepL': return [[-8, -4], [-15, -1], [-18, 8], [-19, 40]];
    case 'drawR': return [[x, -4], [2, 0], [3, 40]];
    case 'counterR': return [[x - 2, -4], [3, -2], [6, 4], [7, 40]];
    case 'counterL': return [[x + 2, -4], [-3, -2], [-6, 4], [-7, 40]];
    case 'optR': return [[8, -5], [14, -2], [16, 40]];      // option: the back trails the quarterback to this side, ready for the pitch
    case 'optL': return [[-8, -5], [-14, -2], [-16, 40]];
  }
  return [[0, 5], [0, 40]];
}

/* ----- offense formations: [pos, x, y] ----- */
const F7 = {
  spread: [['OL', -2.2, 0], ['OL', 0, 0], ['OL', 2.2, 0], ['QB', 0, -5], ['WR', -17, 0], ['WR', 17, 0], ['RB', 3, -5]],
  trips: [['OL', -2.2, 0], ['OL', 0, 0], ['OL', 2.2, 0], ['QB', 0, -5], ['WR', -17, 0], ['WR', 13, 0], ['WR', 19, -1]],
  power: [['OL', -2.2, 0], ['OL', 0, 0], ['OL', 2.2, 0], ['QB', 0, -1.2], ['TE', 4.4, 0], ['WR', -17, 0], ['RB', 0, -6]],
  twins: [['OL', -2.2, 0], ['OL', 0, 0], ['OL', 2.2, 0], ['QB', 0, -5], ['WR', -13, -1], ['WR', -19, 0], ['RB', -3, -5]],
  bunch: [['OL', -2.2, 0], ['OL', 0, 0], ['OL', 2.2, 0], ['QB', 0, -5], ['WR', 8, 0], ['WR', 10.5, -1], ['WR', 5.5, -1]],
  empty: [['OL', -2.2, 0], ['OL', 0, 0], ['OL', 2.2, 0], ['QB', 0, -5], ['WR', -18, 0], ['WR', 18, 0], ['WR', -9, -1]],
  wishbone: [['OL', -2.2, 0], ['OL', 0, 0], ['OL', 2.2, 0], ['QB', 0, -1.2], ['RB', -3, -5], ['RB', 3, -5], ['RB', 0, -6.5]]
};
const F11 = {
  iform: [['OL', -4, 0], ['OL', -2, 0], ['OL', 0, 0], ['OL', 2, 0], ['OL', 4, 0], ['QB', 0, -1.2], ['TE', 6, 0], ['WR', -19, 0], ['WR', 19, -1], ['RB', 0, -4.2], ['RB', 0, -7]],
  shotgun: [['OL', -4, 0], ['OL', -2, 0], ['OL', 0, 0], ['OL', 2, 0], ['OL', 4, 0], ['QB', 0, -5], ['TE', 6, 0], ['WR', -19, 0], ['WR', 19, -1], ['WR', -11, -1], ['RB', 3, -5]],
  spread: [['OL', -4, 0], ['OL', -2, 0], ['OL', 0, 0], ['OL', 2, 0], ['OL', 4, 0], ['QB', 0, -5], ['WR', 12, -1], ['WR', -20, 0], ['WR', 20, 0], ['WR', -12, -1], ['RB', -3, -5]],
  wing: [['OL', -4, 0], ['OL', -2, 0], ['OL', 0, 0], ['OL', 2, 0], ['OL', 4, 0], ['QB', 0, -1.2], ['TE', 6, 0], ['TE', -6, 0], ['WR', 18, -1], ['RB', 7.5, -1.5], ['RB', 0, -6]],
  trips: [['OL', -4, 0], ['OL', -2, 0], ['OL', 0, 0], ['OL', 2, 0], ['OL', 4, 0], ['QB', 0, -5], ['TE', -6, 0], ['WR', -19, 0], ['WR', 20, 0], ['WR', 15, -1], ['WR', 10, -1]],
  empty: [['OL', -4, 0], ['OL', -2, 0], ['OL', 0, 0], ['OL', 2, 0], ['OL', 4, 0], ['QB', 0, -5], ['WR', 8, -1], ['WR', -20, 0], ['WR', 20, 0], ['WR', -13, -1], ['WR', 14, -1]],
  proset: [['OL', -4, 0], ['OL', -2, 0], ['OL', 0, 0], ['OL', 2, 0], ['OL', 4, 0], ['QB', 0, -1.2], ['TE', 6, 0], ['WR', -19, 0], ['WR', 19, -1], ['RB', -3, -5], ['RB', 3, -5]]
};
/* a play is written short: [name, kind, formation, [job for each skill spot, in order, after the line and QB]]
   skill jobs: a route name, 'block', or 'run:<run name>' */
function buildOff(size, id, name, kind, form, jobs) {
  const F = (size === 7 ? F7 : F11)[form], slots = []; let j = 0, opt = 0;
  for (const [pos, x, y] of F) {
    if (pos === 'OL') slots.push({ pos, x, y, job: 'block' });
    else if (pos === 'QB') slots.push({ pos, x, y, job: 'qb' });
    else {
      const jb = jobs[j++] || 'block';
      if (jb === 'block') slots.push({ pos, x, y, job: 'block' });
      else if (jb.startsWith('run:')) { if (jb === 'run:optR') opt = 1; if (jb === 'run:optL') opt = -1; slots.push({ pos, x, y, job: 'run', path: runPath(jb.slice(4), x) }); }
      else slots.push({ pos, x, y, job: 'route', path: route(jb, x, y) });
    }
  }
  const play = { id, name, side: 'off', size, kind, form, slots }; if (opt) play.opt = opt; return play;
}
const OFF7 = [
  ['Four Streaks', 'pass', 'spread', ['fly', 'fly', 'seam']], ['Slant Flood', 'pass', 'spread', ['slant', 'slant', 'flat']],
  ['Deep Post', 'pass', 'spread', ['post', 'corner', 'swing']], ['Quick Outs', 'pass', 'spread', ['out', 'out', 'drag']],
  ['Trips Cross', 'pass', 'trips', ['post', 'cross', 'out']], ['Trips Bomb', 'pass', 'trips', ['fly', 'fade', 'corner']],
  ['Curl Flat', 'pass', 'spread', ['curl', 'curl', 'flat']], ['Hail Thunder', 'pass', 'trips', ['fly', 'fly', 'post']],
  ['Twins Switch', 'pass', 'twins', ['slant', 'corner', 'wheel']], ['Dig It', 'pass', 'twins', ['dig', 'fly', 'flat']],
  ['TE Pop', 'pass', 'power', ['seam', 'post', 'flat']], ['Screen Left', 'pass', 'spread', ['fly', 'fly', 'screen']],
  ['Power Dive', 'run', 'power', ['block', 'fly', 'run:dive']], ['Sweep Right', 'run', 'power', ['block', 'slant', 'run:sweepR']],
  ['Sweep Left', 'run', 'power', ['block', 'fly', 'run:sweepL']], ['Gun Draw', 'run', 'spread', ['fly', 'fly', 'run:drawR']],
  ['Off Tackle', 'run', 'power', ['block', 'out', 'run:offR']], ['Counter', 'run', 'power', ['block', 'fly', 'run:counterL']],
  ['Option Right', 'run', 'spread', ['fly', 'fly', 'run:optR']], ['Option Left', 'run', 'twins', ['fly', 'fly', 'run:optL']],
  ['Bunch Rub', 'pass', 'bunch', ['corner', 'flat', 'slant']], ['Bunch Verts', 'pass', 'bunch', ['fly', 'wheel', 'seam']],
  ['Empty Sticks', 'pass', 'empty', ['hitch', 'hitch', 'out']], ['Empty Shot', 'pass', 'empty', ['post', 'fade', 'dig']],
  ['Comeback Kid', 'pass', 'spread', ['comeback', 'comeback', 'swing']], ['Wheel Deal', 'pass', 'spread', ['post', 'in', 'wheel']],
  ['Trips Screen', 'pass', 'trips', ['fly', 'in', 'screen']], ['Drag Race', 'pass', 'twins', ['drag', 'post', 'swing']],
  ['Bone Dive', 'run', 'wishbone', ['block', 'block', 'run:dive']], ['Bone Sweep', 'run', 'wishbone', ['block', 'block', 'run:sweepR']],
  ['Bone Option', 'run', 'wishbone', ['block', 'block', 'run:optR']], ['Gun Counter', 'run', 'spread', ['fly', 'slant', 'run:counterL']],
  ['Twins Toss', 'run', 'twins', ['block', 'block', 'run:sweepL']], ['Bone Pass', 'pass', 'wishbone', ['wheel', 'flat', 'seam']]
];
const OFF11 = [
  ['I Dive', 'run', 'iform', ['block', 'fly', 'fly', 'block', 'run:dive']], ['I Off Tackle', 'run', 'iform', ['block', 'fly', 'slant', 'block', 'run:offR']],
  ['I Toss Sweep', 'run', 'iform', ['block', 'fly', 'in', 'block', 'run:sweepR']], ['I Counter', 'run', 'iform', ['block', 'fly', 'fly', 'block', 'run:counterL']],
  ['Wing Sweep Left', 'run', 'wing', ['block', 'block', 'fly', 'block', 'run:sweepL']], ['Wing Power', 'run', 'wing', ['block', 'block', 'fly', 'block', 'run:offR']],
  ['Shotgun Draw', 'run', 'shotgun', ['block', 'fly', 'fly', 'slant', 'run:drawR']],
  ['Play Action Post', 'pass', 'iform', ['corner', 'post', 'fly', 'block', 'flat']], ['I Curls', 'pass', 'iform', ['hitch', 'curl', 'curl', 'block', 'swing']],
  ['Gun Slants', 'pass', 'shotgun', ['drag', 'slant', 'slant', 'slant', 'flat']], ['Gun Verticals', 'pass', 'shotgun', ['seam', 'fly', 'fly', 'seam', 'swing']],
  ['Gun Flood', 'pass', 'shotgun', ['out', 'post', 'corner', 'in', 'flat']], ['Gun Mesh', 'pass', 'shotgun', ['drag', 'dig', 'comeback', 'cross', 'wheel']],
  ['Spread Streaks', 'pass', 'spread', ['seam', 'fly', 'fly', 'seam', 'swing']], ['Spread Outs', 'pass', 'spread', ['out', 'curl', 'curl', 'out', 'drag']],
  ['Spread Post Corner', 'pass', 'spread', ['corner', 'post', 'post', 'corner', 'flat']], ['Spread Screen', 'pass', 'spread', ['fly', 'fly', 'fly', 'in', 'screen']],
  ['TE Cross', 'pass', 'wing', ['cross', 'corner', 'post', 'flat', 'block']],
  ['Gun Option Right', 'run', 'shotgun', ['block', 'fly', 'fly', 'slant', 'run:optR']], ['Spread Option Left', 'run', 'spread', ['fly', 'fly', 'fly', 'fly', 'run:optL']],
  ['Trips Flood', 'pass', 'trips', ['drag', 'post', 'corner', 'out', 'flat']], ['Trips Verticals', 'pass', 'trips', ['seam', 'fly', 'fly', 'seam', 'post']],
  ['Trips Bubble', 'pass', 'trips', ['block', 'slant', 'fly', 'in', 'screen']], ['Empty Quick', 'pass', 'empty', ['slant', 'hitch', 'hitch', 'out', 'out']],
  ['Empty Deep', 'pass', 'empty', ['dig', 'post', 'fade', 'seam', 'corner']], ['Pro Curl Flat', 'pass', 'proset', ['drag', 'curl', 'curl', 'flat', 'swing']],
  ['Pro Boot', 'pass', 'proset', ['cross', 'post', 'comeback', 'block', 'flat']], ['Wing Wheel', 'pass', 'wing', ['seam', 'drag', 'post', 'wheel', 'block']],
  ['Pro Dive', 'run', 'proset', ['block', 'fly', 'fly', 'block', 'run:dive']], ['Pro Sweep Left', 'run', 'proset', ['block', 'fly', 'in', 'run:sweepL', 'block']],
  ['Pro Counter', 'run', 'proset', ['block', 'fly', 'fly', 'block', 'run:counterL']], ['Pro Option', 'run', 'proset', ['block', 'fly', 'fly', 'block', 'run:optR']],
  ['Trips Draw', 'run', 'shotgun', ['block', 'fly', 'fly', 'fly', 'run:drawR']], ['I Dive Left', 'run', 'iform', ['block', 'fly', 'fly', 'block', 'run:diveL']]
];

/* ----- defense: [pos, x, y, job, zone point] ----- */
const DEF7 = [
  ['Man Lock', [['DL', -2.2, 1.7, 'rush'], ['DL', 2.2, 1.7, 'rush'], ['LB', 0, 4.5, 'spy'], ['DB', -17, 5, 'man'], ['DB', 17, 5, 'man'], ['DB', 4, 6, 'man'], ['DB', 0, 13, 'zone', [0, 17]]]],
  ['Cover 2', [['DL', -2.2, 1.7, 'rush'], ['DL', 2.2, 1.7, 'rush'], ['LB', 0, 5, 'zone', [0, 7]], ['DB', -16, 5, 'zone', [-17, 6]], ['DB', 16, 5, 'zone', [17, 6]], ['DB', -11, 13, 'zone', [-13, 18]], ['DB', 11, 13, 'zone', [13, 18]]]],
  ['Cover 3', [['DL', -2.2, 1.7, 'rush'], ['DL', 2.2, 1.7, 'rush'], ['LB', -6, 5, 'zone', [-9, 7]], ['LB', 6, 5, 'zone', [9, 7]], ['DB', -17, 8, 'zone', [-18, 18]], ['DB', 17, 8, 'zone', [18, 18]], ['DB', 0, 13, 'zone', [0, 19]]]],
  ['Thunder Blitz', [['DL', -2.5, 1.7, 'rush'], ['DL', 2.5, 1.7, 'rush'], ['LB', 0, 3, 'rush'], ['DB', -17, 4, 'man'], ['DB', 17, 4, 'man'], ['DB', 4, 5, 'man'], ['DB', -5, 3, 'rush']]],
  ['Edge Heat', [['DL', -5, 1.7, 'rush'], ['DL', 0, 1.7, 'rush'], ['DL', 5, 1.7, 'rush'], ['LB', 0, 5, 'zone', [0, 8]], ['DB', -17, 6, 'man'], ['DB', 17, 6, 'man'], ['DB', 0, 13, 'zone', [0, 17]]]],
  ['Prevent', [['DL', -2.2, 1.7, 'rush'], ['DL', 2.2, 1.7, 'rush'], ['DB', -9, 9, 'zone', [-10, 12]], ['DB', 9, 9, 'zone', [10, 12]], ['DB', -18, 14, 'zone', [-18, 24]], ['DB', 18, 14, 'zone', [18, 24]], ['DB', 0, 18, 'zone', [0, 28]]]],
  ['Goal Line', [['DL', -4, 1.7, 'rush'], ['DL', -1.5, 1.7, 'rush'], ['DL', 1.5, 1.7, 'rush'], ['DL', 4, 1.7, 'rush'], ['LB', 0, 3, 'spy'], ['DB', -14, 3, 'man'], ['DB', 14, 3, 'man']]],
  ['Spy Zone', [['DL', -2.2, 1.7, 'rush'], ['DL', 2.2, 1.7, 'rush'], ['LB', 0, 4, 'spy'], ['DB', -15, 6, 'zone', [-16, 9]], ['DB', 15, 6, 'zone', [16, 9]], ['DB', -7, 13, 'zone', [-9, 19]], ['DB', 7, 13, 'zone', [9, 19]]]],
  ['Cover 1 Robber', [['DL', -2.2, 1.7, 'rush'], ['DL', 2.2, 1.7, 'rush'], ['LB', 0, 6, 'zone', [0, 10]], ['DB', -17, 5, 'man'], ['DB', 17, 5, 'man'], ['DB', 5, 6, 'man'], ['DB', 0, 15, 'zone', [0, 22]]]],
  ['Corner Fire', [['DL', -2.2, 1.7, 'rush'], ['DL', 2.2, 1.7, 'rush'], ['DB', -12, 2.5, 'rush'], ['LB', 0, 5, 'zone', [0, 7]], ['DB', 17, 5, 'man'], ['DB', -8, 10, 'zone', [-14, 12]], ['DB', 6, 13, 'zone', [6, 18]]]],
  ['All Out', [['DL', -4.5, 1.7, 'rush'], ['DL', -1.5, 1.7, 'rush'], ['DL', 1.5, 1.7, 'rush'], ['DL', 4.5, 1.7, 'rush'], ['LB', 0, 3, 'rush'], ['DB', -17, 4, 'man'], ['DB', 17, 4, 'man']]],
  ['Cover 4', [['DL', -2.2, 1.7, 'rush'], ['DL', 2.2, 1.7, 'rush'], ['LB', 0, 5, 'zone', [0, 7]], ['DB', -18, 9, 'zone', [-19, 20]], ['DB', -6, 11, 'zone', [-7, 21]], ['DB', 6, 11, 'zone', [7, 21]], ['DB', 18, 9, 'zone', [19, 20]]]],
  ['Double Spy', [['DL', -2.2, 1.7, 'rush'], ['DL', 2.2, 1.7, 'rush'], ['LB', -3, 4, 'spy'], ['LB', 3, 4, 'spy'], ['DB', -17, 5, 'man'], ['DB', 17, 5, 'man'], ['DB', 0, 14, 'zone', [0, 19]]]],
  ['Flat Trap', [['DL', -2.2, 1.7, 'rush'], ['DL', 2.2, 1.7, 'rush'], ['DB', -14, 3, 'zone', [-16, 3]], ['DB', 14, 3, 'zone', [16, 3]], ['LB', 0, 5, 'zone', [0, 9]], ['DB', -9, 13, 'zone', [-11, 19]], ['DB', 9, 13, 'zone', [11, 19]]]]
];
const L4 = [['DL', -5, 1.7, 'rush'], ['DL', -1.7, 1.7, 'rush'], ['DL', 1.7, 1.7, 'rush'], ['DL', 5, 1.7, 'rush']];
const DEF11 = [
  ['4-3 Man', L4.concat([['LB', -5, 4.5, 'man'], ['LB', 0, 4.5, 'spy'], ['LB', 5, 4.5, 'man'], ['DB', -19, 6, 'man'], ['DB', 19, 6, 'man'], ['DB', -7, 13, 'zone', [-9, 18]], ['DB', 7, 13, 'zone', [9, 18]]])],
  ['4-3 Cover 2', L4.concat([['LB', -7, 4.5, 'zone', [-9, 7]], ['LB', 0, 4.5, 'zone', [0, 8]], ['LB', 7, 4.5, 'zone', [9, 7]], ['DB', -19, 5, 'zone', [-20, 6]], ['DB', 19, 5, 'zone', [20, 6]], ['DB', -10, 14, 'zone', [-13, 19]], ['DB', 10, 14, 'zone', [13, 19]]])],
  ['4-3 Cover 3', L4.concat([['LB', -8, 4.5, 'zone', [-13, 7]], ['LB', 0, 4.5, 'zone', [0, 8]], ['LB', 8, 4.5, 'zone', [13, 7]], ['DB', -19, 8, 'zone', [-19, 19]], ['DB', 19, 8, 'zone', [19, 19]], ['DB', 0, 14, 'zone', [0, 20]], ['DB', 6, 7, 'zone', [6, 11]]])],
  ['Mike Blitz', L4.concat([['LB', -5, 4.5, 'man'], ['LB', 0, 3, 'rush'], ['LB', 5, 4.5, 'man'], ['DB', -19, 5, 'man'], ['DB', 19, 5, 'man'], ['DB', -6, 12, 'man'], ['DB', 0, 15, 'zone', [0, 19]]])],
  ['Storm Blitz', L4.concat([['LB', -6, 2.5, 'rush'], ['LB', 0, 4.5, 'spy'], ['LB', 6, 2.5, 'rush'], ['DB', -19, 5, 'man'], ['DB', 19, 5, 'man'], ['DB', -8, 8, 'man'], ['DB', 0, 15, 'zone', [0, 19]]])],
  ['Nickel Zone', [['DL', -4, 1.7, 'rush'], ['DL', 0, 1.7, 'rush'], ['DL', 4, 1.7, 'rush']].concat([['LB', -5, 4.5, 'zone', [-7, 7]], ['LB', 5, 4.5, 'zone', [7, 7]], ['DB', -19, 6, 'zone', [-20, 8]], ['DB', 19, 6, 'zone', [20, 8]], ['DB', -11, 6, 'zone', [-13, 12]], ['DB', 11, 6, 'zone', [13, 12]], ['DB', -8, 15, 'zone', [-10, 22]], ['DB', 8, 15, 'zone', [10, 22]]])],
  ['Goal Line Wall', [['DL', -6, 1.7, 'rush'], ['DL', -3.5, 1.7, 'rush'], ['DL', -1.2, 1.7, 'rush'], ['DL', 1.2, 1.7, 'rush'], ['DL', 3.5, 1.7, 'rush'], ['DL', 6, 1.7, 'rush'], ['LB', -2.5, 3, 'spy'], ['LB', 2.5, 3, 'rush'], ['DB', -17, 3, 'man'], ['DB', 17, 3, 'man'], ['DB', 0, 7, 'zone', [0, 8]]]],
  ['Prevent Deep', [['DL', -4, 1.7, 'rush'], ['DL', 0, 1.7, 'rush'], ['DL', 4, 1.7, 'rush']].concat([['LB', 0, 6, 'zone', [0, 10]], ['DB', -12, 9, 'zone', [-13, 13]], ['DB', 12, 9, 'zone', [13, 13]], ['DB', -20, 12, 'zone', [-20, 24]], ['DB', 20, 12, 'zone', [20, 24]], ['DB', -7, 17, 'zone', [-8, 27]], ['DB', 7, 17, 'zone', [8, 27]], ['DB', 0, 22, 'zone', [0, 32]]])],
  ['4-3 Cover 1', L4.concat([['LB', -5, 4.5, 'man'], ['LB', 0, 5, 'zone', [0, 9]], ['LB', 5, 4.5, 'man'], ['DB', -19, 5, 'man'], ['DB', 19, 5, 'man'], ['DB', -9, 7, 'man'], ['DB', 0, 15, 'zone', [0, 22]]])],
  ['4-3 Cover 4', L4.concat([['LB', -7, 4.5, 'zone', [-10, 6]], ['LB', 0, 4.5, 'zone', [0, 7]], ['LB', 7, 4.5, 'zone', [10, 6]], ['DB', -19, 8, 'zone', [-20, 20]], ['DB', 19, 8, 'zone', [20, 20]], ['DB', -7, 12, 'zone', [-7, 22]], ['DB', 7, 12, 'zone', [7, 22]]])],
  ['Corner Blitz', L4.concat([['LB', -5, 4.5, 'zone', [-8, 7]], ['LB', 0, 4.5, 'zone', [0, 8]], ['LB', 5, 4.5, 'man'], ['DB', -14, 2.5, 'rush'], ['DB', 19, 5, 'man'], ['DB', -10, 11, 'zone', [-16, 13]], ['DB', 4, 14, 'zone', [4, 20]]])],
  ['Safety Blitz', L4.concat([['LB', -5, 4.5, 'man'], ['LB', 0, 4.5, 'spy'], ['LB', 5, 4.5, 'man'], ['DB', -19, 5, 'man'], ['DB', 19, 5, 'man'], ['DB', 3, 4, 'rush'], ['DB', 0, 15, 'zone', [0, 20]]])],
  ['All Out Blitz', L4.concat([['LB', -6, 2.5, 'rush'], ['LB', 0, 3, 'rush'], ['LB', 6, 2.5, 'rush'], ['DB', -19, 4, 'man'], ['DB', 19, 4, 'man'], ['DB', -9, 5, 'man'], ['DB', 8, 5, 'man']])],
  ['Dime Man', [['DL', -4, 1.7, 'rush'], ['DL', 0, 1.7, 'rush'], ['DL', 4, 1.7, 'rush']].concat([['LB', 0, 4.5, 'spy'], ['DB', -19, 5, 'man'], ['DB', 19, 5, 'man'], ['DB', -11, 5, 'man'], ['DB', 11, 5, 'man'], ['DB', 5, 6, 'man'], ['DB', -8, 15, 'zone', [-10, 21]], ['DB', 8, 15, 'zone', [10, 21]]])],
  ['5-2 Run Stop', [['DL', -6, 1.7, 'rush'], ['DL', -3, 1.7, 'rush'], ['DL', 0, 1.7, 'rush'], ['DL', 3, 1.7, 'rush'], ['DL', 6, 1.7, 'rush'], ['LB', -2.5, 4, 'spy'], ['LB', 2.5, 4, 'spy'], ['DB', -19, 5, 'man'], ['DB', 19, 5, 'man'], ['DB', -6, 9, 'zone', [-8, 12]], ['DB', 6, 9, 'zone', [8, 12]]]]
];
function buildDef(size, id, name, rows) {
  return { id, name, side: 'def', size, kind: rows.filter(r => r[3] === 'rush').length > (size === 7 ? 2 : 4) ? 'blitz' : rows.some(r => r[3] === 'man') ? 'man' : 'zone',
    slots: rows.map(r => ({ pos: r[0], x: r[1], y: r[2], job: r[3], zone: r[4] ? r[4].slice() : [r[1], r[2] + 3] })) };
}
/* special teams */
function special(size) {
  const line = size === 7 ? [-2.2, 0, 2.2] : [-4, -2, 0, 2, 4], out = [];
  const mk = (kind, name, back, extras) => {
    const slots = line.map(x => ({ pos: 'OL', x, y: 0, job: 'block' }));
    slots.push({ pos: 'K', x: 0, y: back, job: 'kick' });
    extras.forEach(e => slots.push({ pos: e[0], x: e[1], y: e[2], job: e[3], path: e[4] }));
    out.push({ id: kind + size, name, side: 'off', size, kind, slots });
  };
  mk('punt', 'Punt', -11, size === 7 ? [['TE', -4.4, 0, 'route', [[-6, 35]]], ['TE', 4.4, 0, 'route', [[6, 35]]], ['RB', 2, -5, 'block']]
    : [['TE', -6, 0, 'block'], ['TE', 6, 0, 'block'], ['WR', -20, 0, 'route', [[-18, 40]]], ['WR', 20, 0, 'route', [[18, 40]]], ['RB', 2, -5, 'block']]);
  mk('fg', 'Field Goal', -7, size === 7 ? [['TE', -4.4, 0, 'block'], ['TE', 4.4, 0, 'block'], ['QB', 0.5, -6.5, 'block']]
    : [['TE', -6, 0, 'block'], ['TE', 6, 0, 'block'], ['TE', -8, -.5, 'block'], ['TE', 8, -.5, 'block'], ['QB', 0.5, -6.5, 'block']]);
  return out;
}
FNT.BUILTIN_PLAYS = [];
OFF7.forEach((p, i) => FNT.BUILTIN_PLAYS.push(buildOff(7, 'o7-' + i, p[0], p[1], p[2], p[3])));
OFF11.forEach((p, i) => FNT.BUILTIN_PLAYS.push(buildOff(11, 'o11-' + i, p[0], p[1], p[2], p[3])));
DEF7.forEach((p, i) => FNT.BUILTIN_PLAYS.push(buildDef(7, 'd7-' + i, p[0], p[1])));
DEF11.forEach((p, i) => FNT.BUILTIN_PLAYS.push(buildDef(11, 'd11-' + i, p[0], p[1])));
FNT.SPECIAL = {}; special(7).concat(special(11)).forEach(p => FNT.SPECIAL[p.id] = p);
FNT.FORMATIONS = { 7: F7, 11: F11 };

// the same play run the other way: every spot, route and zone mirrored left to right
FNT.flipPlay = function (play) {
  const f = JSON.parse(JSON.stringify(play)); f.flipped = !play.flipped; if (f.opt) f.opt = -f.opt;
  f.slots.forEach(s => { s.x = -s.x; if (s.path) s.path.forEach(q => q[0] = -q[0]); if (s.zone) s.zone[0] = -s.zone[0]; });
  return f;
};
// a new blank play for the editor
FNT.blankPlay = function (side, size, form) {
  if (side === 'off') { const p = buildOff(size, FNT.uid(), 'My Play', 'pass', form || Object.keys(size === 7 ? F7 : F11)[0], []); p.custom = true; p.slots.forEach(s => { if (s.pos !== 'OL' && s.job === 'block') { s.job = 'route'; s.path = route('fly', s.x, s.y); } }); return p; }
  const src = FNT.BUILTIN_PLAYS.find(p => p.side === 'def' && p.size === size), p = JSON.parse(JSON.stringify(src));
  p.id = FNT.uid(); p.name = 'My Defense'; p.custom = true; return p;
};
// every play a team can call: the built-in ones and the custom ones, minus the ones turned off in that team's book
FNT.allPlays = (side, size) => FNT.BUILTIN_PLAYS.concat(FNT.save.plays).filter(p => p.side === side && p.size === size);
FNT.teamPlays = function (team, side, size) {
  const off = (team.book && team.book[side]) || [], all = FNT.allPlays(side, size).filter(p => !p.team || p.team === team.id);
  const on = all.filter(p => !off.includes(p.id));
  return on.length >= 2 ? on : all;
};
// draw a play as a little chalkboard picture
FNT.drawPlay = function (cv, play, opt) {
  opt = opt || {}; const g = cv.getContext('2d'), W = cv.width, H = cv.height, off = play.side === 'off';
  const sx = W / 50, yLos = off ? H * .62 : H * .8, sy = H / (off ? 34 : 30);
  const X = x => W / 2 + x * sx, Y = y => yLos - y * sy;
  g.fillStyle = opt.bg || '#14532d'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1;
  for (let y = -10; y <= 30; y += 5) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(W, Y(y)); g.stroke(); }
  g.strokeStyle = '#7dd3fc'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(W, Y(0)); g.stroke();
  const r = Math.max(3, W / 46);
  play.slots.forEach((s, i) => {
    const sel = opt.sel === i;
    if (off) {
      if ((s.job === 'route' || s.job === 'run') && s.path && s.path.length) {
        g.strokeStyle = s.job === 'run' ? '#fb923c' : '#fde047'; g.lineWidth = sel ? 3 : 2; g.beginPath(); g.moveTo(X(s.x), Y(s.y));
        let px = s.x, py = s.y, qx = s.x, qy = s.y;
        for (const p of s.path) { g.lineTo(X(p[0]), Y(p[1])); qx = px; qy = py; px = p[0]; py = p[1]; }
        g.stroke();
        const a = Math.atan2(Y(py) - Y(qy), X(px) - X(qx)); g.fillStyle = g.strokeStyle; g.beginPath();
        g.moveTo(X(px) + Math.cos(a) * r * 1.6, Y(py) + Math.sin(a) * r * 1.6); g.lineTo(X(px) + Math.cos(a + 2.4) * r * 1.3, Y(py) + Math.sin(a + 2.4) * r * 1.3); g.lineTo(X(px) + Math.cos(a - 2.4) * r * 1.3, Y(py) + Math.sin(a - 2.4) * r * 1.3); g.fill();
      } else if (s.job === 'block') { g.strokeStyle = '#e5e7eb'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(s.x), Y(s.y)); g.lineTo(X(s.x), Y(s.y + 1.6)); g.moveTo(X(s.x) - r, Y(s.y + 1.6)); g.lineTo(X(s.x) + r, Y(s.y + 1.6)); g.stroke(); }
      g.fillStyle = s.job === 'qb' ? '#f87171' : s.job === 'run' ? '#fb923c' : s.pos === 'OL' ? '#e5e7eb' : s.job === 'kick' ? '#c084fc' : '#fde047';
      g.beginPath(); g.arc(X(s.x), Y(s.y), r, 0, 7); g.fill();
    } else {
      if (s.job === 'zone') { g.fillStyle = 'rgba(96,165,250,.28)'; g.beginPath(); g.ellipse(X(s.zone[0]), Y(s.zone[1]), 5.5 * sx, 4.5 * sy, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(147,197,253,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(s.x), Y(s.y)); g.lineTo(X(s.zone[0]), Y(s.zone[1])); g.stroke(); }
      if (s.job === 'rush') { g.strokeStyle = '#f87171'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(s.x), Y(s.y)); g.lineTo(X(s.x * .5), Y(-3)); g.stroke(); }
      g.fillStyle = s.job === 'rush' ? '#f87171' : s.job === 'man' ? '#fde047' : s.job === 'spy' ? '#c084fc' : '#60a5fa';
      g.font = 'bold ' + Math.round(r * 2.6) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('×', X(s.x), Y(s.y));
    }
    if (sel) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(X(s.x), Y(s.y), r + 4, 0, 7); g.stroke(); }
  });
  return { X, Y, sx, sy, yLos };
};
})();
