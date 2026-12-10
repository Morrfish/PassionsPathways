// Mr. Morris's Game Studio: everything a rule can check ("When") and do ("Do"), every power a
// thing can have, and the compiler that turns rules into real JavaScript. The Code tab shows
// exactly the code the compiler makes, and the game runs that same code.
(function () {
  'use strict';
  const q = s => JSON.stringify(String(s == null ? '' : s));
  const n = v => { const x = Number(v); return isFinite(x) ? x : 0; };

  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const KEYS = ['Space', 'Left', 'Right', 'Up', 'Down', 'Enter', 'Shift'].concat(LETTERS, '0123456789'.split(''));
  const OPS = [['=', 'is'], ['≠', 'is not'], ['>', 'is more than'], ['<', 'is less than'], ['≥', 'is at least'], ['≤', 'is at most']];
  const SOUNDS = ['coin', 'jump', 'hit', 'powerup', 'laser', 'boom', 'win', 'lose', 'click', 'pop'];
  const EDGES = ['top', 'bottom', 'left', 'right', 'anywhere'];

  // Param types: thing, key, num, text, counter, op, level, sound, edge
  // label: {name} marks where a param's value goes.
  const WHEN = [
    { type: 'start', cat: 'Game', icon: '🚩', label: 'The level starts', params: [], code: () => 'start()' },
    { type: 'always', cat: 'Game', icon: '🔁', label: 'Always (all the time)', params: [], code: () => 'always()' },
    { type: 'every', cat: 'Time', icon: '⏱️', label: 'Every {sec} seconds', params: [{ k: 'sec', t: 'num', def: 1 }], code: p => `every(${n(p.sec)})` },
    { type: 'after', cat: 'Time', icon: '⏳', label: '{sec} seconds after the level starts', params: [{ k: 'sec', t: 'num', def: 3 }], code: p => `after(${n(p.sec)})` },
    { type: 'keyPressed', cat: 'Keys and mouse', icon: '⌨️', label: 'The {key} key is pressed', params: [{ k: 'key', t: 'key', def: 'Space' }], code: p => `keyPressed(${q(p.key)})` },
    { type: 'keyHeld', cat: 'Keys and mouse', icon: '⌨️', label: 'The {key} key is held down', params: [{ k: 'key', t: 'key', def: 'Space' }], code: p => `keyHeld(${q(p.key)})` },
    { type: 'clicked', cat: 'Keys and mouse', icon: '🖱️', label: '{a} is clicked', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `clicked(${c.thing(p.a)})` },
    { type: 'clickAny', cat: 'Keys and mouse', icon: '🖱️', label: 'The mouse is clicked anywhere', params: [], code: () => 'clickedAnywhere()' },
    { type: 'touch', cat: 'Things', icon: '💥', label: '{a} touches {b}', params: [{ k: 'a', t: 'thing' }, { k: 'b', t: 'thing' }], code: (p, c) => `touches(${c.thing(p.a)}, ${c.thing(p.b)})` },
    { type: 'near', cat: 'Things', icon: '📏', label: '{a} is within {dist} pixels of {b}', params: [{ k: 'a', t: 'thing' }, { k: 'dist', t: 'num', def: 150 }, { k: 'b', t: 'thing' }], code: (p, c) => `near(${c.thing(p.a)}, ${c.thing(p.b)}, ${n(p.dist)})` },
    { type: 'onGround', cat: 'Things', icon: '🦶', label: '{a} is standing on something', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `onGround(${c.thing(p.a)})` },
    { type: 'falling', cat: 'Things', icon: '⬇️', label: '{a} is falling', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `falling(${c.thing(p.a)})` },
    { type: 'jumps', cat: 'Things', icon: '🦘', label: '{a} jumps', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `jumps(${c.thing(p.a)})` },
    { type: 'shoots', cat: 'Things', icon: '🔫', label: '{a} shoots', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `shoots(${c.thing(p.a)})` },
    { type: 'leaves', cat: 'Things', icon: '🚪', label: '{a} leaves the level', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `leavesLevel(${c.thing(p.a)})` },
    { type: 'count', cat: 'Things', icon: '🧮', label: 'The number of {a} {op} {n}', params: [{ k: 'a', t: 'thing' }, { k: 'op', t: 'op', def: '=' }, { k: 'n', t: 'num', def: 0 }], code: (p, c) => `count(${c.thing(p.a)}, ${q(p.op)}, ${n(p.n)})` },
    { type: 'check', cat: 'Counters', icon: '🔢', label: '{counter} {op} {n}', params: [{ k: 'counter', t: 'counter' }, { k: 'op', t: 'op', def: '≥' }, { k: 'n', t: 'num', def: 10 }], code: p => `check(${q(p.counter)}, ${q(p.op)}, ${n(p.n)})` },
    { type: 'chance', cat: 'Game', icon: '🎲', label: 'Random chance of {pct}%', params: [{ k: 'pct', t: 'num', def: 50 }], code: p => `chance(${n(p.pct)})` },
    { type: 'levelIs', cat: 'Game', icon: '🗺️', label: 'The level is {level}', params: [{ k: 'level', t: 'level' }], code: (p, c) => `levelIs(${c.level(p.level)})` },
  ];

  const DO = [
    { type: 'remove', cat: 'Things', icon: '🗑️', label: 'Delete {a}', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `remove(${c.thing(p.a)});` },
    { type: 'createAt', cat: 'Things', icon: '✨', label: 'Make a new {a} on {b}', params: [{ k: 'a', t: 'thing' }, { k: 'b', t: 'thing' }], code: (p, c) => `createOn(${c.thing(p.a)}, ${c.thing(p.b)});` },
    { type: 'createEdge', cat: 'Things', icon: '✨', label: 'Make a new {a} at a random spot ({edge})', params: [{ k: 'a', t: 'thing' }, { k: 'edge', t: 'edge', def: 'top' }], code: (p, c) => `createRandom(${c.thing(p.a)}, ${q(p.edge)});` },
    { type: 'create', cat: 'Things', icon: '✨', label: 'Make a new {a} at x {x}, y {y}', params: [{ k: 'a', t: 'thing' }, { k: 'x', t: 'num', def: 100 }, { k: 'y', t: 'num', def: 100 }], code: (p, c) => `create(${c.thing(p.a)}, ${n(p.x)}, ${n(p.y)});` },
    { type: 'respawn', cat: 'Things', icon: '↩️', label: 'Send {a} back to where it started', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `sendBack(${c.thing(p.a)});` },
    { type: 'moveTo', cat: 'Things', icon: '📍', label: 'Move {a} to x {x}, y {y}', params: [{ k: 'a', t: 'thing' }, { k: 'x', t: 'num', def: 100 }, { k: 'y', t: 'num', def: 100 }], code: (p, c) => `moveTo(${c.thing(p.a)}, ${n(p.x)}, ${n(p.y)});` },
    { type: 'jump', cat: 'Things', icon: '🦘', label: 'Make {a} jump', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `jump(${c.thing(p.a)});` },
    { type: 'speed', cat: 'Things', icon: '💨', label: 'Set the speed of {a} to {vx} across, {vy} down', params: [{ k: 'a', t: 'thing' }, { k: 'vx', t: 'num', def: 0 }, { k: 'vy', t: 'num', def: -300 }], code: (p, c) => `setSpeed(${c.thing(p.a)}, ${n(p.vx)}, ${n(p.vy)});` },
    { type: 'setPicture', cat: 'Things', icon: '🖼️', label: 'Change the picture of {a} to {art}', params: [{ k: 'a', t: 'thing' }, { k: 'art', t: 'art', def: 'hero' }], code: (p, c) => `setPicture(${c.thing(p.a)}, ${c.art(p.art)});` },
    { type: 'hide', cat: 'Things', icon: '🙈', label: 'Hide {a}', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `hide(${c.thing(p.a)});` },
    { type: 'show', cat: 'Things', icon: '👀', label: 'Show {a}', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `show(${c.thing(p.a)});` },
    { type: 'setText', cat: 'Things', icon: '🔤', label: 'Change the words of {a} to {text}', params: [{ k: 'a', t: 'thing' }, { k: 'text', t: 'text', def: 'Score: {Score}' }], code: (p, c) => `setText(${c.thing(p.a)}, ${q(p.text)});` },
    { type: 'add', cat: 'Counters', icon: '➕', label: 'Add {n} to {counter}', params: [{ k: 'n', t: 'num', def: 1 }, { k: 'counter', t: 'counter' }], code: p => `add(${q(p.counter)}, ${n(p.n)});` },
    { type: 'set', cat: 'Counters', icon: '🟰', label: 'Set {counter} to {n}', params: [{ k: 'counter', t: 'counter' }, { k: 'n', t: 'num', def: 0 }], code: p => `set(${q(p.counter)}, ${n(p.n)});` },
    { type: 'sound', cat: 'Sound and screen', icon: '🔊', label: 'Play the {sound} sound', params: [{ k: 'sound', t: 'sound', def: 'coin' }], code: p => `sound(${q(p.sound)});` },
    { type: 'message', cat: 'Sound and screen', icon: '💬', label: 'Show the message {text} for {sec} seconds', params: [{ k: 'text', t: 'text', def: 'Nice!' }, { k: 'sec', t: 'num', def: 2 }], code: p => `message(${q(p.text)}, ${n(p.sec)});` },
    { type: 'shake', cat: 'Sound and screen', icon: '📳', label: 'Shake the screen', params: [], code: () => 'shake();' },
    { type: 'next', cat: 'Levels', icon: '⏭️', label: 'Go to the next level', params: [], code: () => 'nextLevel();' },
    { type: 'goLevel', cat: 'Levels', icon: '🗺️', label: 'Go to the level {level}', params: [{ k: 'level', t: 'level' }], code: (p, c) => `goToLevel(${c.level(p.level)});` },
    { type: 'restart', cat: 'Levels', icon: '🔄', label: 'Restart this level', params: [], code: () => 'restartLevel();' },
    { type: 'win', cat: 'Levels', icon: '🏆', label: 'Win the game: {text}', params: [{ k: 'text', t: 'text', def: 'You win!' }], code: p => `win(${q(p.text)});` },
    { type: 'gameOver', cat: 'Levels', icon: '💀', label: 'Game over: {text}', params: [{ k: 'text', t: 'text', def: 'Game over!' }], code: p => `gameOver(${q(p.text)});` },
  ];

  // Setting types: num, thing, key, select (options), bool
  const POWERS = [
    { type: 'platformer', icon: '🏃', name: 'Player: run and jump', desc: 'Left/Right arrows (or A and D) to run. Up, W or Space to jump. Falls with gravity and stands on Solid things.',
      settings: [{ k: 'speed', label: 'Run speed', t: 'num', def: 260 }, { k: 'jump', label: 'Jump power', t: 'num', def: 560 }, { k: 'gravity', label: 'Gravity', t: 'num', def: 1500 }] },
    { type: 'topdown', icon: '🧭', name: 'Player: walk around', desc: 'Arrow keys or WASD move in every direction, seen from above. Great for mazes and adventures.',
      settings: [{ k: 'speed', label: 'Speed', t: 'num', def: 220 }] },
    { type: 'solid', icon: '🧱', name: 'Solid', desc: 'Nothing can walk or fall through it. Use it for ground, walls and platforms.', settings: [] },
    { type: 'platform', icon: '➖', name: 'Jump-through platform', desc: 'You can jump up through it from below and land on top.', settings: [] },
    { type: 'patrol', icon: '↔️', name: 'Patrol back and forth', desc: 'Walks one way, then turns around at walls and ledges. Good for enemies.',
      settings: [{ k: 'speed', label: 'Speed', t: 'num', def: 90 }, { k: 'distance', label: 'Turn after this many pixels (0 = only at walls)', t: 'num', def: 0 }, { k: 'gravity', label: 'Falls with gravity', t: 'bool', def: true }] },
    { type: 'chase', icon: '👣', name: 'Chase', desc: 'Moves toward another thing.',
      settings: [{ k: 'target', label: 'Chase', t: 'thing' }, { k: 'speed', label: 'Speed', t: 'num', def: 80 }, { k: 'range', label: 'Only when closer than (0 = always)', t: 'num', def: 0 }, { k: 'gravity', label: 'Falls with gravity (only chases side to side)', t: 'bool', def: false }] },
    { type: 'mover', icon: '➡️', name: 'Move by itself', desc: 'Keeps moving in one direction. Good for shots, falling rocks and clouds.',
      settings: [{ k: 'dir', label: 'Direction', t: 'select', options: ['right', 'left', 'up', 'down', 'random'], def: 'right' }, { k: 'speed', label: 'Speed', t: 'num', def: 200 }, { k: 'cleanup', label: 'Delete it when it is far outside the level', t: 'bool', def: true }] },
    { type: 'bounce', icon: '🏓', name: 'Bounce around', desc: 'Moves at an angle and bounces off Solid things and the edges of the level.',
      settings: [{ k: 'speed', label: 'Speed', t: 'num', def: 200 }] },
    { type: 'falls', icon: '🍎', name: 'Falls (gravity)', desc: 'Falls down until it lands on something Solid.',
      settings: [{ k: 'gravity', label: 'Gravity', t: 'num', def: 1500 }] },
    { type: 'shooter', icon: '🔫', name: 'Shoots', desc: 'Shoots another thing when a key is held.',
      settings: [{ k: 'key', label: 'Key', t: 'key', def: 'Space' }, { k: 'shot', label: 'What it shoots', t: 'thing' }, { k: 'dir', label: 'Direction', t: 'select', options: ['facing', 'up', 'down', 'left', 'right'], def: 'facing' }, { k: 'speed', label: 'Shot speed', t: 'num', def: 550 }, { k: 'wait', label: 'Seconds between shots', t: 'num', def: 0.3 }] },
    { type: 'camera', icon: '🎥', name: 'Camera follows it', desc: 'The screen scrolls to follow this thing around a big level.', settings: [] },
    { type: 'stay', icon: '🔲', name: 'Stays inside the level', desc: 'Cannot leave the sides or top of the level.',
      settings: [{ k: 'bottom', label: 'Also stop it at the bottom', t: 'bool', def: true }] },
    { type: 'wrap', icon: '🔄', name: 'Wraps around the edges', desc: 'Going off one side brings it back on the other side.', settings: [] },
    { type: 'float', icon: '🎈', name: 'Bobs up and down', desc: 'Gently floats up and down. Nice for coins and items.',
      settings: [{ k: 'height', label: 'How far', t: 'num', def: 6 }, { k: 'speed', label: 'How fast', t: 'num', def: 3 }] },
    { type: 'spin', icon: '🌀', name: 'Spins', desc: 'Turns around and around.',
      settings: [{ k: 'speed', label: 'Degrees per second', t: 'num', def: 180 }] },
    { type: 'drag', icon: '✋', name: 'Drag with the mouse', desc: 'Players can pick it up and move it with the mouse.', settings: [] },
  ];

  // The words a student can use in their own code (shown in the Code tab).
  const API = [
    ['Checks (When)', [
      ['start()', 'true on the first moment of a level'],
      ['always()', 'always true'],
      ['every(seconds)', 'true once every so many seconds'],
      ['after(seconds)', 'true once, that long after the level starts'],
      ['keyPressed("Space")', 'true the moment a key goes down'],
      ['keyHeld("Left")', 'true while a key is held down'],
      ['clicked("Coin")', 'true when a Coin is clicked'],
      ['clickedAnywhere()', 'true when the mouse is clicked'],
      ['touches("Player", "Coin")', 'true when they touch; picks the ones touching'],
      ['near("Ghost", "Player", 150)', 'true when within 150 pixels'],
      ['onGround("Player")', 'true when standing on something'],
      ['falling("Player")', 'true while moving down through the air'],
      ['jumps("Player")', 'true the moment it jumps'],
      ['shoots("Ship")', 'true the moment it shoots'],
      ['leavesLevel("Player")', 'true when it goes outside the level'],
      ['count("Coin", "=", 0)', 'compare how many there are'],
      ['check("Score", "≥", 10)', 'compare a counter'],
      ['chance(25)', 'true 25% of the time'],
      ['levelIs("Level 2")', 'true on that level'],
    ]],
    ['Actions (Do)', [
      ['remove("Coin")', 'delete it (only the picked ones)'],
      ['create("Coin", x, y)', 'make a new one at a spot'],
      ['createOn("Laser", "Ship")', 'make a new one on top of another'],
      ['createRandom("Rock", "top")', 'make one at a random spot: top, bottom, left, right, anywhere'],
      ['moveTo("Player", x, y)', 'move it'],
      ['sendBack("Player")', 'back to where it started'],
      ['jump("Player")', 'make it jump'],
      ['setSpeed("Rock", 0, 200)', 'set its speed across and down'],
      ['setPicture("Player", "Hero")', 'change its picture (use the picture\'s name)'],
      ['hide("Door")  show("Door")', 'hide or show it'],
      ['setText("Label", "Hi {Score}")', 'change words; {Score} shows a counter'],
      ['add("Score", 1)  set("Lives", 3)', 'change a counter'],
      ['sound("coin")', 'coin, jump, hit, powerup, laser, boom, win, lose, click, pop'],
      ['message("Hi!", 2)', 'show words on the screen for 2 seconds'],
      ['shake()', 'shake the screen'],
      ['nextLevel()  goToLevel("Boss")  restartLevel()', 'change level'],
      ['win("You did it!")  gameOver("Oh no!")', 'end the game'],
    ]],
    ['Helpers for your own code', [
      ['value("Score")', 'the number in a counter'],
      ['get("Coin")', 'a list of the Coins; each has x, y, w, h, vx, vy, angle, flip, hidden'],
      ['random(1, 6)', 'a random whole number from 1 to 6'],
      ['mouseX()  mouseY()', 'where the mouse is in the level'],
      ['time()', 'seconds since the level started'],
    ]],
  ];

  const WHEN_BY = {}, DO_BY = {}, POWER_BY = {};
  WHEN.forEach(d => { WHEN_BY[d.type] = d; });
  DO.forEach(d => { DO_BY[d.type] = d; });
  POWERS.forEach(d => { POWER_BY[d.type] = d; });

  function context(project) {
    const things = {}, levels = {};
    (project.things || []).forEach(t => { things[t.id] = t.name; });
    (project.levels || []).forEach(l => { levels[l.id] = l.name; });
    return {
      thing: id => q(things[id] != null ? things[id] : '(missing thing)'),
      level: id => q(levels[id] != null ? levels[id] : '(missing level)'),
      thingName: id => things[id] != null ? things[id] : '(missing thing)',
      levelName: id => levels[id] != null ? levels[id] : '(missing level)',
      art: key => q(window.GS_ART ? window.GS_ART.name(key, project) : key),
      artName: key => window.GS_ART ? window.GS_ART.name(key, project) : key,
    };
  }

  // Plain-English sentence for one When/Do step.
  function sentence(def, step, ctx, wrap) {
    wrap = wrap || (s => s);
    return def.label.replace(/\{(\w+)\}/g, (m, k) => {
      const p = def.params.find(x => x.k === k);
      const v = step[k];
      if (!p) return m;
      if (p.t === 'thing') return wrap(ctx.thingName(v), p);
      if (p.t === 'level') return wrap(ctx.levelName(v), p);
      if (p.t === 'art') return wrap(ctx.artName(v), p);
      if (p.t === 'op') { const o = OPS.find(x => x[0] === v); return wrap(o ? o[1] : v, p); }
      if (p.t === 'text') return wrap('"' + (v == null ? '' : v) + '"', p);
      return wrap(v == null || v === '' ? '?' : String(v), p);
    });
  }

  function describe(rule, ctx) {
    if (rule.code != null) return 'my own code';
    const w = (rule.when || []).map(s => WHEN_BY[s.type] ? sentence(WHEN_BY[s.type], s, ctx) : '?');
    const d = (rule.do || []).map(s => DO_BY[s.type] ? sentence(DO_BY[s.type], s, ctx) : '?');
    return 'When ' + (w.length ? w.join(' and ') : 'always') + ', ' + (d.length ? d.join(', ') : 'do nothing');
  }

  function oneLine(s) { return String(s).replace(/[\r\n]+/g, ' '); }

  // Rules -> JavaScript. Each rule becomes rule(number, () => checks, () => { actions }).
  function compile(project) {
    const ctx = context(project);
    const out = [];
    (project.rules || []).forEach((r, i) => {
      const num = i + 1;
      if (r.off) { out.push(`// Rule ${num} is turned off.`, ''); return; }
      if (r.code != null) {
        out.push(`// Rule ${num}: my own code`);
        out.push(`rule(${num}, () => true, () => {`);
        String(r.code).split('\n').forEach(line => out.push('  ' + line));
        out.push('});', '');
        return;
      }
      out.push('// Rule ' + num + ': ' + oneLine(describe(r, ctx)));
      const conds = (r.when || []).filter(s => WHEN_BY[s.type]).map(s => WHEN_BY[s.type].code(s, ctx));
      const cond = conds.length ? conds.join(' &&\n      ') : 'always()';
      out.push(`rule(${num}, () => ${cond}, () => {`);
      (r.do || []).filter(s => DO_BY[s.type]).forEach(s => out.push('  ' + DO_BY[s.type].code(s, ctx)));
      out.push('});', '');
    });
    return out.join('\n');
  }

  function newStep(def) {
    const s = { type: def.type };
    def.params.forEach(p => { if (p.def !== undefined) s[p.k] = p.def; });
    return s;
  }

  function newPower(def) {
    const s = { type: def.type };
    def.settings.forEach(p => { if (p.def !== undefined) s[p.k] = p.def; });
    return s;
  }

  window.GS_CAT = { KEYS, OPS, SOUNDS, EDGES, WHEN, DO, POWERS, API, WHEN_BY, DO_BY, POWER_BY, context, sentence, describe, compile, newStep, newPower };
})();
