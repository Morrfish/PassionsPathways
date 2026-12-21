// Drum styles. Each style has three energy levels (soft, normal, big).
// A lane is one drum; each character is one step:
//   X accent, x normal, o soft, g ghost, . rest.   "|" marks beats and is ignored.
// Lanes: K kick, S snare, R cross-stick, P clap, H closed hat, O open hat,
//        D ride, M shaker, A tambourine, L click.
// bpb = beats in a bar, div = steps in a beat (4 = sixteenths, 3 = triplets),
// bpm = the tempo this style usually sits at (helps the listener pick between
// e.g. 70 and 140), swing = how late the off sixteenths are (0 to 0.5).
var DRUM_STYLES = [
  { id: 'rock', name: 'Rock', bpb: 4, div: 4, bpm: 115, levels: [
    { K: 'x...|....|x.x.|....', R: '....|x...|....|x...', H: 'x.o.|x.o.|x.o.|x.o.' },
    { K: 'x...|....|x.x.|....', S: '....|X...|....|X...', H: 'X.x.|X.x.|X.x.|X.x.' },
    { K: 'x...|..x.|x.x.|....', S: '....|X...|....|X...', O: 'x...|x...|x...|x...', H: '..o.|..o.|..o.|..o.' } ] },
  { id: 'pop', name: 'Pop', bpb: 4, div: 4, bpm: 105, levels: [
    { K: 'x...|....|..x.|....', R: '....|x...|....|x...', H: 'x.o.|x.o.|x.o.|x.o.' },
    { K: 'x...|..x.|x...|....', S: '....|X...|....|X...', H: 'x.x.|x.x.|x.x.|x.x.' },
    { K: 'x.x.|..x.|x.x.|....', S: '....|X...|....|X..g', P: '....|x...|....|x...', H: 'x.x.|x.x.|x.x.|x...', O: '....|....|....|..x.' } ] },
  { id: 'campfire', name: 'Campfire', bpb: 4, div: 4, bpm: 100, levels: [
    { K: 'x...|....|x...|....', M: 'x.o.|x.o.|x.o.|x.o.' },
    { K: 'x...|..x.|x...|....', A: '....|x...|....|x...', M: 'xgog|xgog|xgog|xgog' },
    { K: 'x...|..x.|x.x.|....', R: '....|x...|....|x...', A: '....|X...|....|X...', M: 'Xgxg|Xgxg|Xgxg|Xgxg' } ] },
  { id: 'ballad', name: 'Ballad', bpb: 4, div: 4, bpm: 72, levels: [
    { K: 'x...|....|..x.|....', R: '....|....|x...|....', H: 'o...|o...|o...|o...' },
    { K: 'x...|..x.|x...|....', R: '....|x...|....|x...', D: 'x.o.|x.o.|x.o.|x.o.' },
    { K: 'x...|..x.|x...|..x.', S: '....|X...|....|X...', D: 'X.x.|X.x.|X.x.|X.x.' } ] },
  { id: 'funk', name: 'Funk', bpb: 4, div: 4, bpm: 100, levels: [
    { K: 'x...|..x.|..x.|....', R: '....|x...|....|x...', H: 'x.o.|x.o.|x.o.|x.o.' },
    { K: 'x..x|..x.|..x.|.x..', S: '....|X..g|.g..|X..g', H: 'XoxoXoxoXoxoXoxo' },
    { K: 'x..x|..x.|x.x.|.x..', S: '....|X..g|.g..|X.gg', H: 'Xoxo|Xoxo|Xoxo|Xo..', O: '....|....|....|..x.' } ] },
  { id: 'hiphop', name: 'Hip-Hop', bpb: 4, div: 4, bpm: 90, swing: 0.3, levels: [
    { K: 'x...|....|..x.|....', R: '....|x...|....|x...', H: 'x.o.|x.o.|x.o.|x.o.' },
    { K: 'x..x|....|..x.|.x..', S: '....|X...|....|X...', H: 'x.x.|x.x.|x.x.|x.xo' },
    { K: 'x..x|..x.|..x.|.x..', S: '....|X...|....|X...', P: '....|x...|....|x...', H: 'x.xo|x.x.|x.xo|x.x.', O: '....|....|....|..o.' } ] },
  { id: 'dance', name: 'Four on the Floor', bpb: 4, div: 4, bpm: 120, levels: [
    { K: 'x...|x...|x...|x...', H: '..x.|..x.|..x.|..x.' },
    { K: 'x...|x...|x...|x...', P: '....|x...|....|x...', H: 'o.x.|o.x.|o.x.|o.x.' },
    { K: 'x...|x...|x...|x...', S: '....|X...|....|X...', P: '....|x...|....|x...', H: 'o...|o...|o...|o...', O: '..x.|..x.|..x.|..x.' } ] },
  { id: 'driving', name: 'Driving Rock', bpb: 4, div: 4, bpm: 150, levels: [
    { K: 'x...|..x.|x...|..x.', R: '....|x...|....|x...', H: 'x.x.|x.x.|x.x.|x.x.' },
    { K: 'x...|..x.|x...|..x.', S: '....|X...|....|X...', H: 'X.x.|X.x.|X.x.|X.x.' },
    { K: 'x.x.|..x.|x.x.|..x.', S: '....|X...|....|X...', O: 'x.x.|x.x.|x.x.|x.x.' } ] },
  { id: 'halftime', name: 'Half-Time', bpb: 4, div: 4, bpm: 130, levels: [
    { K: 'x...|....|....|....', R: '....|....|x...|....', H: 'x.o.|x.o.|x.o.|x.o.' },
    { K: 'x...|....|....|..x.', S: '....|....|X...|....', H: 'X.x.|X.x.|X.x.|X.x.' },
    { K: 'x...|..x.|....|..x.', S: '....|....|X...|....', O: 'x...|x...|x...|x...', H: '..o.|..o.|..o.|..o.' } ] },
  { id: 'country', name: 'Country Train', bpb: 4, div: 4, bpm: 110, levels: [
    { K: 'x...|....|x...|....', R: '....|x...|....|x...', M: 'xgog|xgog|xgog|xgog' },
    { K: 'x...|....|x...|....', S: 'ggog|xgog|ggog|xgog', H: '....|o...|....|o...' },
    { K: 'x...|..x.|x...|..x.', S: 'ggog|Xgog|ggog|Xgog', H: 'o...|o...|o...|o...' } ] },
  { id: 'reggae', name: 'Reggae', bpb: 4, div: 4, bpm: 75, levels: [
    { K: '....|....|x...|....', R: '....|....|x...|....', H: 'x.o.|x.o.|x.o.|x.o.' },
    { K: '....|....|x...|....', R: '....|....|X...|....', H: 'x.x.|X.x.|x.x.|X.x.' },
    { K: 'x...|x...|x...|x...', S: '....|....|X...|....', H: 'x.x.|X.x.|x.x.|X...', O: '....|....|....|..x.' } ] },
  { id: 'bossa', name: 'Bossa Nova', bpb: 4, div: 4, bpm: 120, levels: [
    { K: 'x...|..x.|x...|..x.', H: 'o.o.|o.o.|o.o.|o.o.' },
    { K: 'x...|..x.|x...|..x.', R: 'x..x|..x.|..x.|.x..', H: 'o.o.|o.o.|o.o.|o.o.' },
    { K: 'x...|..x.|x...|..x.', R: 'x..x|..x.|..x.|.x..', H: 'x.o.|x.o.|x.o.|x.o.', M: 'xgog|xgog|xgog|xgog' } ] },
  { id: 'shuffle', name: 'Blues Shuffle', bpb: 4, div: 3, bpm: 100, levels: [
    { K: 'x..|...|x..|...', R: '...|x..|...|x..', H: 'x.o|x.o|x.o|x.o' },
    { K: 'x..|...|x..|...', S: '...|X..|...|X..', H: 'x.x|x.x|x.x|x.x' },
    { K: 'x..|..x|x..|...', S: '...|X..|...|X.g', D: 'X.x|X.x|X.x|X.x' } ] },
  { id: 'swing', name: 'Jazz Swing', bpb: 4, div: 3, bpm: 130, levels: [
    { K: 'g..|...|g..|...', D: 'x..|x.o|x..|x.o', H: '...|o..|...|o..' },
    { K: 'g..|g..|g..|g..', D: 'x..|x.x|x..|x.x', H: '...|x..|...|x..' },
    { K: 'g..|g..|g..|g.o', S: '..g|...|..g|...', D: 'X..|x.x|X..|x.x', H: '...|x..|...|x..' } ] },
  { id: 'waltz', name: 'Waltz 3/4', bpb: 3, div: 4, bpm: 110, levels: [
    { K: 'x...|....|....', R: '....|x...|x...', H: 'o...|o...|o...' },
    { K: 'x...|....|....', R: '....|x...|x...', H: 'x.o.|x.o.|x.o.' },
    { K: 'x...|....|..x.', S: '....|X...|X...', D: 'x.o.|x.o.|x.o.' } ] },
  { id: 'sixeight', name: 'Slow 6/8', bpb: 2, div: 3, bpm: 60, levels: [
    { K: 'x..|...', R: '...|x..', H: 'xoo|xoo' },
    { K: 'x..|...', S: '...|X..', H: 'xxx|xxx' },
    { K: 'x.x|..x', S: '...|X..', D: 'Xxx|Xxx' } ] },
  { id: 'click', name: 'Just a Click', bpb: 4, div: 4, bpm: 105, click: true, levels: [
    { L: 'X...|x...|x...|x...' }, { L: 'X...|x...|x...|x...' }, { L: 'X...|x...|x...|x...' } ] }
];
// Bass lines for each style (soft, normal, big). Each character is one step:
//   1 root, 5 fifth, 8 octave, 3 third, 7 flat seventh,
//   a = a step leading into the next chord, . = keep holding / rest.
var BASS_LINES = {
  rock:     ['1...|....|1...|....', '1.1.|1.1.|1.1.|1.1.', '1.1.|1.1.|1.1.|1.5.'],
  pop:      ['1...|....|..1.|....', '1...|..1.|1...|..5.', '1.1.|..1.|1.1.|..5.'],
  campfire: ['1...|....|5...|....', '1...|..1.|5...|....', '1...|..1.|5...|..5.'],
  ballad:   ['1...|....|....|....', '1...|..1.|5...|....', '1...|..1.|5...|..3.'],
  funk:     ['1...|..1.|....|....', '1..1|..8.|..1.|.5..', '1..1|..8.|1.7.|.5..'],
  hiphop:   ['1...|....|..1.|....', '1..1|....|..1.|.5..', '1..1|..8.|..1.|.5..'],
  dance:    ['..1.|..1.|..1.|..1.', '1.8.|1.8.|1.8.|1.8.', '1.8.|1.8.|1.8.|1.8.'],
  driving:  ['1...|1...|1...|1...', '1.1.|1.1.|1.1.|1.1.', '1.1.|1.1.|1.1.|1.1.'],
  halftime: ['1...|....|....|....', '1...|....|1...|..5.', '1...|..1.|1...|..5.'],
  country:  ['1...|....|5...|....', '1...|....|5...|....', '1...|..1.|5...|..5.'],
  reggae:   ['1...|..1.|....|5...', '1..1|..1.|....|5...', '1..1|..1.|..3.|5...'],
  bossa:    ['1...|....|5...|....', '1...|..1.|5...|..5.', '1...|..1.|5...|..5.'],
  shuffle:  ['1..|...|5..|...', '1.1|1.1|5.5|1.1', '1.1|3.3|5.5|3.3'],
  swing:    ['1..|...|5..|...', '1..|3..|5..|a..', '1..|3..|5..|a..'],
  waltz:    ['1...|....|....', '1...|....|5...', '1...|5...|8...'],
  sixeight: ['1..|...', '1..|5..', '1.5|8.5']
};
var BASS_GATE = { funk: 0.55, dance: 0.6, hiphop: 0.7, reggae: 0.7, driving: 0.8, rock: 0.85 };
// Rhythm (electric) guitar parts for each style (soft, normal, big):
//   x down-strum, X louder, o softer, u up-strum (top strings), m muted chug, . = let it ring.
var GTR_LINES = {
  rock:     ['x...|....|x...|....', 'X.m.|x.m.|X.m.|x.m.', 'X.x.|x.x.|X.x.|x.x.'],
  pop:      ['x...|....|....|....', 'x...|x.u.|..u.|x.u.', 'X...|x.u.|..u.|x.u.'],
  campfire: ['x...|....|x...|....', 'x...|x.u.|..u.|x.u.', 'x.u.|x.u.|x.u.|x.u.'],
  ballad:   ['....|....|....|....', 'x...|....|....|....', 'x...|....|x...|..u.'],
  funk:     ['....|..x.|....|....', '..x.|.m.x|..m.|.x.m', 'x.mx|.m.x|m.xm|.x.m'],
  hiphop:   ['....|....|....|....', '....|x...|....|....', '....|x...|....|x..u'],
  dance:    ['....|....|....|....', 'm.mm|m.mm|m.mm|m.mm', 'm.mx|m.mm|m.mx|m.mm'],
  driving:  ['x...|....|....|....', 'X.m.|m.m.|x.m.|m.m.', 'X.x.|x.x.|X.x.|x.x.'],
  halftime: ['x...|....|....|....', 'x...|....|x...|....', 'X...|..m.|x...|m.m.'],
  country:  ['x...|....|x...|....', '....|x...|....|x...', '..u.|x.u.|..u.|x.u.'],
  reggae:   ['....|x...|....|x...', '....|x...|....|x...', '....|x.u.|....|x.u.'],
  bossa:    ['x...|....|....|....', 'x..x|..x.|..x.|.x..', 'x..x|..x.|..x.|.x..'],
  shuffle:  ['x..|...|...|...', 'x.m|x.m|x.m|x.m', 'X.m|x.m|X.m|x.m'],
  swing:    ['...|...|...|...', 'x..|x..|x..|x..', 'x..|x..|x..|x..'],
  waltz:    ['x...|....|....', '....|x...|x...', 'x...|x.u.|x.u.'],
  sixeight: ['x..|...', 'x..|x..', 'x.u|x.u']
};
var GTR_GATE = { funk: 0.45, reggae: 0.3, country: 0.45, swing: 0.35, dance: 0.5 };
DRUM_STYLES.forEach(function (s) {
  if (GTR_LINES[s.id]) {
    s.gtr = GTR_LINES[s.id].map(function (l) { return l.replace(/\|/g, ''); });
    s.gtrGate = GTR_GATE[s.id] || 0.97;
    s.gtr.forEach(function (l) { if (l.length !== s.bpb * s.div) console.error('Bad guitar length', s.id, l); });
  }
});
// Keyboard parts for each style (soft, normal, big). Each character is one step:
//   x chord, X louder chord, o softer chord, 1 3 5 8 = single notes of the chord
//   (root, third, fifth, root an octave up) for broken chords, . = keep holding.
var KEY_LINES = {
  rock:     ['x...|....|....|....', 'x...|....|x...|....', 'x...|x...|x...|x...'],
  pop:      ['x...|....|....|....', 'x..x|..x.|....|....', 'x..x|..x.|x..x|..x.'],
  campfire: ['x...|....|....|....', 'x...|....|x...|....', 'x...|..x.|x...|..x.'],
  ballad:   ['x...|....|....|....', '1.5.|8.5.|3.5.|8.5.', 'X.5.|8.5.|x.5.|8.5.'],
  funk:     ['....|x...|....|....', '....|x...|....|..x.', '..x.|...x|..x.|.x..'],
  hiphop:   ['x...|....|....|....', 'x...|....|..x.|....', 'x...|...x|..x.|....'],
  dance:    ['x...|....|....|....', '..x.|..x.|..x.|..x.', '..x.|..x.|..x.|..x.'],
  driving:  ['x...|....|....|....', 'x...|x...|x...|x...', 'x.x.|x.x.|x.x.|x.x.'],
  halftime: ['x...|....|....|....', 'x...|....|....|....', 'x...|....|x...|....'],
  country:  ['x...|....|....|....', '....|x...|....|x...', '..x.|x...|..x.|x...'],
  reggae:   ['....|x...|....|x...', '..x.|..x.|..x.|..x.', '..x.|..x.|..x.|..x.'],
  bossa:    ['x...|....|....|....', 'x...|..x.|...x|..x.', 'x..x|..x.|...x|..x.'],
  shuffle:  ['x..|...|...|...', 'x..|..x|...|x..', 'x.x|..x|x.x|..x'],
  swing:    ['x..|...|...|...', 'x..|...|..x|...', '..x|...|x..|..x'],
  waltz:    ['x...|....|....', '....|x...|x...', '1...|x...|x...'],
  sixeight: ['x..|...', '135|835', 'X35|835']
};
var KEY_GATE = { funk: 0.4, dance: 0.4, reggae: 0.35, country: 0.45, swing: 0.6 };
DRUM_STYLES.forEach(function (s) {
  if (KEY_LINES[s.id]) {
    s.keys = KEY_LINES[s.id].map(function (l) { return l.replace(/\|/g, ''); });
    s.keysGate = KEY_GATE[s.id] || 0.97;
    s.keys.forEach(function (l) { if (l.length !== s.bpb * s.div) console.error('Bad keys length', s.id, l); });
  }
});
DRUM_STYLES.forEach(function (s) {
  if (BASS_LINES[s.id]) {
    s.bass = BASS_LINES[s.id].map(function (l) { return l.replace(/\|/g, ''); });
    s.bassGate = BASS_GATE[s.id] || 0.95;
    s.bass.forEach(function (l) { if (l.length !== s.bpb * s.div) console.error('Bad bass length', s.id, l); });
  }
});
DRUM_STYLES.forEach(function (s) {
  s.levels.forEach(function (lv) {
    for (var k in lv) {
      lv[k] = lv[k].replace(/\|/g, '');
      if (lv[k].length !== s.bpb * s.div) console.error('Bad pattern length', s.id, k, lv[k]);
    }
  });
});
if (typeof module !== 'undefined' && module.exports) module.exports = DRUM_STYLES;
