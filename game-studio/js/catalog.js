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
  // Built-in sounds (made by the engine, see SFX in engine.js), in groups for the sound menus.
  const SOUND_GROUPS = [
    ['Collect and power-ups', ['coin', 'gem', 'bling', 'chaching', 'powerup', 'oneup', 'levelup', 'grow', 'shrink', 'heal', 'shield', 'pickup', 'drop', 'chest', 'sparkle', 'magic']],
    ['Jumping and moving', ['jump', 'bounce', 'boing', 'spring', 'land', 'step', 'footstep', 'slide', 'rise', 'fall', 'swoosh', 'whoosh', 'swing', 'warp', 'teleport']],
    ['Shooting and fighting', ['laser', 'pew', 'zap', 'blaster', 'shoot', 'arrow', 'throw', 'slash', 'sword', 'punch', 'hit', 'bonk', 'ouch', 'hurt', 'boom', 'bigboom', 'crash', 'spell', 'freeze', 'fire']],
    ['Winning and losing', ['win', 'yay', 'victory', 'fanfare', 'tada', 'cheer', 'clap', 'right', 'lose', 'wrong', 'dead', 'gameover', 'buzzer']],
    ['Menus and talking', ['click', 'select', 'menu', 'back', 'beep', 'blip', 'tick', 'type', 'talk', 'ding', 'dingdong', 'pause', 'start', 'alert', 'alarm', 'countdown', 'go']],
    ['Racing', ['engine', 'skid', 'horn', 'boost', 'lap', 'checkpoint', 'siren']],
    ['Monsters and animals', ['catch', 'caught', 'monster', 'roar', 'growl', 'ghost', 'spooky', 'squeak', 'meow', 'woof', 'tweet', 'laugh', 'snore', 'robot', 'computer']],
    ['Nature and things', ['splash', 'bubble', 'drip', 'rain', 'wind', 'thunder', 'door', 'knock', 'creak', 'unlock', 'locked', 'pop', 'squish', 'slurp', 'munch', 'gulp', 'burp', 'whistle', 'heartbeat', 'drum', 'cymbal']],
  ];
  const SOUNDS = SOUND_GROUPS.reduce((a, g) => a.concat(g[1]), []);
  const MUSIC = ['adventure', 'happy', 'spooky', 'space', 'boss', 'chill', 'racing', 'castle', 'underwater', 'jungle', 'snowy', 'arcade', 'mystery', 'victory', 'battle', 'shop', 'dreamy'];
  const EFFECTS = ['sparkle', 'explosion', 'smoke', 'confetti', 'hearts', 'dust', 'stars', 'bubbles'];
  const EDGES = ['top', 'bottom', 'left', 'right', 'anywhere'];

  // Param types: thing, key, num, text, counter, op, level, sound, edge, art, effect, music, color
  // label: {name} marks where a param's value goes.
  const WHEN = [
    { type: 'start', cat: 'Game', icon: '🚩', label: 'The level starts', params: [], code: () => 'start()' },
    { type: 'always', cat: 'Game', icon: '🔁', label: 'Always (all the time)', params: [], code: () => 'always()' },
    { type: 'once', cat: 'Game', icon: '1️⃣', label: 'Only the first time (once per level)', params: [], code: () => 'once()' },
    { type: 'every', cat: 'Time', icon: '⏱️', label: 'Every {sec} seconds', params: [{ k: 'sec', t: 'num', def: 1 }], code: p => `every(${n(p.sec)})` },
    { type: 'after', cat: 'Time', icon: '⏳', label: '{sec} seconds after the level starts', params: [{ k: 'sec', t: 'num', def: 3 }], code: p => `after(${n(p.sec)})` },
    { type: 'keyPressed', cat: 'Keys and mouse', icon: '⌨️', label: 'The {key} key is pressed', params: [{ k: 'key', t: 'key', def: 'Space' }], code: p => `keyPressed(${q(p.key)})` },
    { type: 'playerButton', cat: 'Keys and mouse', icon: '🎮', label: 'Player {player} {how} {button}', params: [{ k: 'player', t: 'select', options: ['1', '2', '3', '4'], def: '1' }, { k: 'how', t: 'select', options: ['presses', 'holds'], def: 'presses' }, { k: 'button', t: 'select', options: ['A', 'B', 'Y', 'left', 'right', 'up', 'down'], def: 'A' }], code: p => `playerButton(${q(p.player || '1')}, ${q(p.button || 'A')}, ${q(p.how === 'holds' ? 'held' : 'pressed')})` },
    { type: 'controllerIn', cat: 'Keys and mouse', icon: '🎮', label: 'Controller {player} is plugged in', params: [{ k: 'player', t: 'select', options: ['1', '2', '3', '4'], def: '1' }], code: p => `controllerIn(${q(p.player || '1')})` },
    { type: 'keyHeld', cat: 'Keys and mouse', icon: '⌨️', label: 'The {key} key is held down', params: [{ k: 'key', t: 'key', def: 'Space' }], code: p => `keyHeld(${q(p.key)})` },
    { type: 'keyReleased', cat: 'Keys and mouse', icon: '⌨️', label: 'The {key} key is let go', params: [{ k: 'key', t: 'key', def: 'Space' }], code: p => `keyReleased(${q(p.key)})` },
    { type: 'clicked', cat: 'Keys and mouse', icon: '🖱️', label: '{a} is clicked', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `clicked(${c.thing(p.a)})` },
    { type: 'clickAny', cat: 'Keys and mouse', icon: '🖱️', label: 'The mouse is clicked anywhere', params: [], code: () => 'clickedAnywhere()' },
    { type: 'mouseOver', cat: 'Keys and mouse', icon: '👆', label: 'The mouse is over {a}', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `mouseOver(${c.thing(p.a)})` },
    { type: 'switchOn', cat: 'Menus and settings', icon: '🔛', label: 'The switch {a} is on', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `switchOn(${c.thing(p.a)})` },
    { type: 'sliderIs', cat: 'Menus and settings', icon: '🎚️', label: 'The slider {a} is {op} {n}', params: [{ k: 'a', t: 'thing' }, { k: 'op', t: 'op', def: '≥' }, { k: 'n', t: 'num', def: 5 }], code: (p, c) => `sliderIs(${c.thing(p.a)}, ${q(p.op)}, ${n(p.n)})` },
    { type: 'chosen', cat: 'Menus and settings', icon: '🎭', label: '{b} is chosen to play as {a}', params: [{ k: 'a', t: 'thing' }, { k: 'b', t: 'thing' }], code: (p, c) => `chosen(${c.thing(p.a)}, ${c.thing(p.b)})` },
    { type: 'touch', cat: 'Things', icon: '💥', label: '{a} touches {b}', params: [{ k: 'a', t: 'thing' }, { k: 'b', t: 'thing' }], code: (p, c) => `touches(${c.thing(p.a)}, ${c.thing(p.b)})` },
    { type: 'landsOn', cat: 'Things', icon: '⬇️', label: '{a} lands on top of {b}', params: [{ k: 'a', t: 'thing' }, { k: 'b', t: 'thing' }], code: (p, c) => `landsOn(${c.thing(p.a)}, ${c.thing(p.b)})` },
    { type: 'near', cat: 'Things', icon: '📏', label: '{a} is within {dist} pixels of {b}', params: [{ k: 'a', t: 'thing' }, { k: 'dist', t: 'num', def: 150 }, { k: 'b', t: 'thing' }], code: (p, c) => `near(${c.thing(p.a)}, ${c.thing(p.b)}, ${n(p.dist)})` },
    { type: 'onGround', cat: 'Things', icon: '🦶', label: '{a} is standing on something', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `onGround(${c.thing(p.a)})` },
    { type: 'falling', cat: 'Things', icon: '⬇️', label: '{a} is falling', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `falling(${c.thing(p.a)})` },
    { type: 'moving', cat: 'Things', icon: '🏃', label: '{a} is moving', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `isMoving(${c.thing(p.a)})` },
    { type: 'jumps', cat: 'Things', icon: '🦘', label: '{a} jumps', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `jumps(${c.thing(p.a)})` },
    { type: 'shoots', cat: 'Things', icon: '🔫', label: '{a} shoots', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `shoots(${c.thing(p.a)})` },
    { type: 'leaves', cat: 'Things', icon: '🚪', label: '{a} leaves the level', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `leavesLevel(${c.thing(p.a)})` },
    { type: 'count', cat: 'Things', icon: '🧮', label: 'The number of {a} {op} {n}', params: [{ k: 'a', t: 'thing' }, { k: 'op', t: 'op', def: '=' }, { k: 'n', t: 'num', def: 0 }], code: (p, c) => `count(${c.thing(p.a)}, ${q(p.op)}, ${n(p.n)})` },
    { type: 'health', cat: 'Health', icon: '❤️', label: 'The health of {a} {op} {n}', params: [{ k: 'a', t: 'thing' }, { k: 'op', t: 'op', def: '≤' }, { k: 'n', t: 'num', def: 0 }], code: (p, c) => `healthIs(${c.thing(p.a)}, ${q(p.op)}, ${n(p.n)})` },
    { type: 'hurtNow', cat: 'Health', icon: '🤕', label: '{a} gets hurt', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `getsHurt(${c.thing(p.a)})` },
    { type: 'outOfHealth', cat: 'Health', icon: '💔', label: '{a} runs out of health', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `outOfHealth(${c.thing(p.a)})` },
    { type: 'collected', cat: 'Things', icon: '🪙', label: '{a} is collected', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `collected(${c.thing(p.a)})` },
    { type: 'checkCounter', cat: 'Counters', icon: '⚖️', label: '{counter} {op} the counter {other}', params: [{ k: 'counter', t: 'counter' }, { k: 'op', t: 'op', def: '≥' }, { k: 'other', t: 'counter' }], code: p => `counterIs(${q(p.counter)}, ${q(p.op)}, ${q(p.other)})` },
    { type: 'varIs', cat: 'Values of each thing', icon: '🏷️', label: 'The value {key} of {a} {op} {n}', params: [{ k: 'key', t: 'name', def: 'Hits' }, { k: 'a', t: 'thing' }, { k: 'op', t: 'op', def: '≥' }, { k: 'n', t: 'num', def: 3 }], code: (p, c) => `varIs(${c.thing(p.a)}, ${q(p.key)}, ${q(p.op)}, ${n(p.n)})` },
    { type: 'check', cat: 'Counters', icon: '🔢', label: '{counter} {op} {n}', params: [{ k: 'counter', t: 'counter' }, { k: 'op', t: 'op', def: '≥' }, { k: 'n', t: 'num', def: 10 }], code: p => `check(${q(p.counter)}, ${q(p.op)}, ${n(p.n)})` },
    { type: 'chance', cat: 'Game', icon: '🎲', label: 'Random chance of {pct}%', params: [{ k: 'pct', t: 'num', def: 50 }], code: p => `chance(${n(p.pct)})` },
    { type: 'hasItem', cat: 'Bag and quests', icon: '🎒', label: 'The bag has at least {n} {a}', params: [{ k: 'n', t: 'num', def: 1 }, { k: 'a', t: 'thing' }], code: (p, c) => `hasItem(${c.thing(p.a)}, ${n(p.n)})` },
    { type: 'itemUsed', cat: 'Bag and quests', icon: '✋', label: '{a} is used from the bag', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `itemUsed(${c.thing(p.a)})` },
    { type: 'questStarted', cat: 'Bag and quests', icon: '📜', label: 'The quest {text} has started (and is not done)', params: [{ k: 'text', t: 'text', def: 'Find the lost cat' }], code: p => `questStarted(${q(p.text)})` },
    { type: 'questDone', cat: 'Bag and quests', icon: '✅', label: 'The quest {text} is done', params: [{ k: 'text', t: 'text', def: 'Find the lost cat' }], code: p => `questDone(${q(p.text)})` },
    { type: 'beaten', cat: 'Battles', icon: '🏆', label: '{a} is beaten in a battle', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `beaten(${c.thing(p.a)})` },
    { type: 'teamCount', cat: 'Battles', icon: '🐾', label: 'Your monster team has {op} {n} monsters', params: [{ k: 'op', t: 'op', def: '≥' }, { k: 'n', t: 'num', def: 1 }], code: p => `teamCount(${q(p.op)}, ${n(p.n)})` },
    { type: 'caught', cat: 'Battles', icon: '🔮', label: '{a} is caught for your team', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `caught(${c.thing(p.a)})` },
    { type: 'finishes', cat: 'Racing', icon: '🏁', label: '{a} finishes the race', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `finishesRace(${c.thing(p.a)})` },
    { type: 'hasSave', cat: 'Saving', icon: '💾', label: 'There is a saved game', params: [], code: () => 'hasSave()' },
    { type: 'levelIs', cat: 'Game', icon: '🗺️', label: 'The level is {level}', params: [{ k: 'level', t: 'level' }], code: (p, c) => `levelIs(${c.level(p.level)})` },
    { type: 'levelIsNot', cat: 'Game', icon: '🗺️', label: 'The level is not {level}', params: [{ k: 'level', t: 'level' }], code: (p, c) => `!levelIs(${c.level(p.level)})` },
  ];

  const DO = [
    { type: 'remove', cat: 'Things', icon: '🗑️', label: 'Delete {a}', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `remove(${c.thing(p.a)});` },
    { type: 'createAt', cat: 'Things', icon: '✨', label: 'Make a new {a} on {b}', params: [{ k: 'a', t: 'thing' }, { k: 'b', t: 'thing' }], code: (p, c) => `createOn(${c.thing(p.a)}, ${c.thing(p.b)});` },
    { type: 'createEdge', cat: 'Things', icon: '✨', label: 'Make a new {a} at a random spot ({edge})', params: [{ k: 'a', t: 'thing' }, { k: 'edge', t: 'edge', def: 'top' }], code: (p, c) => `createRandom(${c.thing(p.a)}, ${q(p.edge)});` },
    { type: 'create', cat: 'Things', icon: '✨', label: 'Make a new {a} at x {x}, y {y}', params: [{ k: 'a', t: 'thing' }, { k: 'x', t: 'num', def: 100 }, { k: 'y', t: 'num', def: 100 }], code: (p, c) => `create(${c.thing(p.a)}, ${n(p.x)}, ${n(p.y)});` },
    { type: 'respawn', cat: 'Things', icon: '↩️', label: 'Send {a} back to where it started', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `sendBack(${c.thing(p.a)});` },
    { type: 'moveTo', cat: 'Things', icon: '📍', label: 'Move {a} to x {x}, y {y}', params: [{ k: 'a', t: 'thing' }, { k: 'x', t: 'num', def: 100 }, { k: 'y', t: 'num', def: 100 }], code: (p, c) => `moveTo(${c.thing(p.a)}, ${n(p.x)}, ${n(p.y)});` },
    { type: 'moveOn', cat: 'Things', icon: '📍', label: 'Move {a} onto {b}', params: [{ k: 'a', t: 'thing' }, { k: 'b', t: 'thing' }], code: (p, c) => `moveOnto(${c.thing(p.a)}, ${c.thing(p.b)});` },
    { type: 'jump', cat: 'Things', icon: '🦘', label: 'Make {a} jump', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `jump(${c.thing(p.a)});` },
    { type: 'speed', cat: 'Things', icon: '💨', label: 'Set the speed of {a} to {vx} across, {vy} down', params: [{ k: 'a', t: 'thing' }, { k: 'vx', t: 'num', def: 0 }, { k: 'vy', t: 'num', def: -300 }], code: (p, c) => `setSpeed(${c.thing(p.a)}, ${n(p.vx)}, ${n(p.vy)});` },
    { type: 'stop', cat: 'Things', icon: '🛑', label: 'Stop {a} moving', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `stopMoving(${c.thing(p.a)});` },
    { type: 'setPicture', cat: 'Looks', icon: '🖼️', label: 'Change the picture of {a} to {art}', params: [{ k: 'a', t: 'thing' }, { k: 'art', t: 'art', def: 'hero' }], code: (p, c) => `setPicture(${c.thing(p.a)}, ${c.art(p.art)});` },
    { type: 'size', cat: 'Looks', icon: '📐', label: 'Make {a} {pct}% of its normal size', params: [{ k: 'a', t: 'thing' }, { k: 'pct', t: 'num', def: 150 }], code: (p, c) => `setSize(${c.thing(p.a)}, ${n(p.pct)});` },
    { type: 'turn', cat: 'Looks', icon: '🔃', label: 'Turn {a} by {deg} degrees', params: [{ k: 'a', t: 'thing' }, { k: 'deg', t: 'num', def: 90 }], code: (p, c) => `turn(${c.thing(p.a)}, ${n(p.deg)});` },
    { type: 'hide', cat: 'Looks', icon: '🙈', label: 'Hide {a}', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `hide(${c.thing(p.a)});` },
    { type: 'show', cat: 'Looks', icon: '👀', label: 'Show {a}', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `show(${c.thing(p.a)});` },
    { type: 'setText', cat: 'Looks', icon: '🔤', label: 'Change the words of {a} to {text}', params: [{ k: 'a', t: 'thing' }, { k: 'text', t: 'text', def: 'Score: {Score}' }], code: (p, c) => `setText(${c.thing(p.a)}, ${q(p.text)});` },
    { type: 'say', cat: 'Talking', icon: '💭', label: '{a} says {text} for {sec} seconds', params: [{ k: 'a', t: 'thing' }, { k: 'text', t: 'text', def: 'Hello!' }, { k: 'sec', t: 'num', def: 2 }], code: (p, c) => `say(${c.thing(p.a)}, ${q(p.text)}, ${n(p.sec)});` },
    { type: 'talk', cat: 'Talking', icon: '🗨️', label: 'Show a talk box: {name} says {text}', params: [{ k: 'name', t: 'text', def: 'Villager' }, { k: 'text', t: 'text', def: 'Welcome, traveler!' }], code: p => `talk(${q(p.name)}, ${q(p.text)});` },
    { type: 'hurt', cat: 'Health', icon: '🤕', label: 'Hurt {a} by {n}', params: [{ k: 'a', t: 'thing' }, { k: 'n', t: 'num', def: 1 }], code: (p, c) => `hurt(${c.thing(p.a)}, ${n(p.n)});` },
    { type: 'heal', cat: 'Health', icon: '💖', label: 'Heal {a} by {n}', params: [{ k: 'a', t: 'thing' }, { k: 'n', t: 'num', def: 1 }], code: (p, c) => `heal(${c.thing(p.a)}, ${n(p.n)});` },
    { type: 'setHealth', cat: 'Health', icon: '❤️', label: 'Set the health of {a} to {n}', params: [{ k: 'a', t: 'thing' }, { k: 'n', t: 'num', def: 3 }], code: (p, c) => `setHealth(${c.thing(p.a)}, ${n(p.n)});` },
    { type: 'checkpointHere', cat: 'Health', icon: '🚩', label: 'Make the spot where {a} is now its new start', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `saveSpot(${c.thing(p.a)});` },
    { type: 'add', cat: 'Counters', icon: '➕', label: 'Add {n} to {counter}', params: [{ k: 'n', t: 'num', def: 1 }, { k: 'counter', t: 'counter' }], code: p => `add(${q(p.counter)}, ${n(p.n)});` },
    { type: 'addCounter', cat: 'Counters', icon: '➕', label: 'Add {from} × {times} to {counter}', params: [{ k: 'from', t: 'counter' }, { k: 'times', t: 'num', def: 1 }, { k: 'counter', t: 'counter' }], code: p => `addCounter(${q(p.counter)}, ${q(p.from)}, ${n(p.times)});` },
    { type: 'setVar', cat: 'Values of each thing', icon: '🏷️', label: 'Set the value {key} of {a} to {n}', params: [{ k: 'key', t: 'name', def: 'Hits' }, { k: 'a', t: 'thing' }, { k: 'n', t: 'num', def: 0 }], code: (p, c) => `setVar(${c.thing(p.a)}, ${q(p.key)}, ${n(p.n)});` },
    { type: 'addVar', cat: 'Values of each thing', icon: '🏷️', label: 'Add {n} to the value {key} of {a}', params: [{ k: 'n', t: 'num', def: 1 }, { k: 'key', t: 'name', def: 'Hits' }, { k: 'a', t: 'thing' }], code: (p, c) => `addVar(${c.thing(p.a)}, ${q(p.key)}, ${n(p.n)});` },
    { type: 'varToCounter', cat: 'Values of each thing', icon: '🏷️', label: 'Put the value {key} of {a} in {counter}', params: [{ k: 'key', t: 'name', def: 'Hits' }, { k: 'a', t: 'thing' }, { k: 'counter', t: 'counter' }], code: (p, c) => `varToCounter(${c.thing(p.a)}, ${q(p.key)}, ${q(p.counter)});` },
    { type: 'multiply', cat: 'Counters', icon: '✖️', label: 'Multiply {counter} by {n}', params: [{ k: 'counter', t: 'counter' }, { k: 'n', t: 'num', def: 1.15 }], code: p => `multiply(${q(p.counter)}, ${n(p.n)});` },
    { type: 'set', cat: 'Counters', icon: '🟰', label: 'Set {counter} to {n}', params: [{ k: 'counter', t: 'counter' }, { k: 'n', t: 'num', def: 0 }], code: p => `set(${q(p.counter)}, ${n(p.n)});` },
    { type: 'setRandom', cat: 'Counters', icon: '🎲', label: 'Set {counter} to a random number from {lo} to {hi}', params: [{ k: 'counter', t: 'counter' }, { k: 'lo', t: 'num', def: 1 }, { k: 'hi', t: 'num', def: 6 }], code: p => `set(${q(p.counter)}, random(${n(p.lo)}, ${n(p.hi)}));` },
    { type: 'sound', cat: 'Sound and music', icon: '🔊', label: 'Play the {sound} sound', params: [{ k: 'sound', t: 'sound', def: 'coin' }], code: (p, c) => `sound(${c.sound(p.sound)});` },
    { type: 'music', cat: 'Sound and music', icon: '🎵', label: 'Play the music {music}', params: [{ k: 'music', t: 'music', def: 'adventure' }], code: (p, c) => `music(${c.sound(p.music)});` },
    { type: 'stopMusic', cat: 'Sound and music', icon: '🔇', label: 'Stop the music', params: [], code: () => 'stopMusic();' },
    { type: 'message', cat: 'Screen', icon: '💬', label: 'Show the message {text} for {sec} seconds', params: [{ k: 'text', t: 'text', def: 'Nice!' }, { k: 'sec', t: 'num', def: 2 }], code: p => `message(${q(p.text)}, ${n(p.sec)});` },
    { type: 'burst', cat: 'Screen', icon: '🎆', label: 'Make a {effect} burst on {a}', params: [{ k: 'effect', t: 'effect', def: 'sparkle' }, { k: 'a', t: 'thing' }], code: (p, c) => `burst(${q(p.effect)}, ${c.thing(p.a)});` },
    { type: 'shake', cat: 'Screen', icon: '📳', label: 'Shake the screen', params: [], code: () => 'shake();' },
    { type: 'flash', cat: 'Screen', icon: '⚡', label: 'Flash the screen {color}', params: [{ k: 'color', t: 'color', def: '#ffffff' }], code: p => `flash(${q(p.color)});` },
    { type: 'bgColor', cat: 'Screen', icon: '🎨', label: 'Change the background colour to {color}', params: [{ k: 'color', t: 'color', def: '#1a1a40' }], code: p => `setBackground(${q(p.color)});` },
    { type: 'camFollow', cat: 'Screen', icon: '🎥', label: 'Make the camera follow {a}', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `cameraFollow(${c.thing(p.a)});` },
    { type: 'zoom', cat: 'Screen', icon: '🔍', label: 'Zoom the camera to {pct}%', params: [{ k: 'pct', t: 'num', def: 150 }], code: p => `zoom(${n(p.pct)});` },
    { type: 'slowmo', cat: 'Screen', icon: '🐢', label: 'Set the game speed to {pct}%', params: [{ k: 'pct', t: 'num', def: 50 }], code: p => `gameSpeed(${n(p.pct)});` },
    { type: 'giveItem', cat: 'Bag and quests', icon: '🎒', label: 'Put {n} {a} in the bag', params: [{ k: 'n', t: 'num', def: 1 }, { k: 'a', t: 'thing' }], code: (p, c) => `giveItem(${c.thing(p.a)}, ${n(p.n)});` },
    { type: 'takeItem', cat: 'Bag and quests', icon: '📤', label: 'Take {n} {a} out of the bag', params: [{ k: 'n', t: 'num', def: 1 }, { k: 'a', t: 'thing' }], code: (p, c) => `takeItem(${c.thing(p.a)}, ${n(p.n)});` },
    { type: 'startQuest', cat: 'Bag and quests', icon: '📜', label: 'Start the quest {text}', params: [{ k: 'text', t: 'text', def: 'Find the lost cat' }], code: p => `startQuest(${q(p.text)});` },
    { type: 'finishQuest', cat: 'Bag and quests', icon: '✅', label: 'Finish the quest {text}', params: [{ k: 'text', t: 'text', def: 'Find the lost cat' }], code: p => `finishQuest(${q(p.text)});` },
    { type: 'ask', cat: 'Talking', icon: '❓', label: 'Ask {text} with the answers {choices}, and put the answer number in {counter}', params: [{ k: 'text', t: 'text', def: 'Will you help me?' }, { k: 'choices', t: 'text', def: 'Yes!|No thanks' }, { k: 'counter', t: 'counter' }], code: p => `ask(${q(p.text)}, ${q(p.choices)}, ${q(p.counter)});` },
    { type: 'giveMonster', cat: 'Battles', icon: '🐾', label: 'Add {a} to your monster team', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `giveMonster(${c.thing(p.a)});` },
    { type: 'healTeam', cat: 'Battles', icon: '💖', label: 'Heal your whole monster team', params: [], code: () => 'healTeam();' },
    { type: 'startBattle', cat: 'Battles', icon: '⚔️', label: 'Start a turn-based battle with {a}', params: [{ k: 'a', t: 'thing' }], code: (p, c) => `startBattle(${c.thing(p.a)});` },
    { type: 'saveGame', cat: 'Saving', icon: '💾', label: 'Save the game (counters, bag, quests and level)', params: [], code: () => 'saveGame();' },
    { type: 'loadGame', cat: 'Saving', icon: '📂', label: 'Load the saved game', params: [], code: () => 'loadGame();' },
    { type: 'clearSave', cat: 'Saving', icon: '🗑️', label: 'Delete the saved game', params: [], code: () => 'clearSave();' },
    { type: 'next', cat: 'Levels', icon: '⏭️', label: 'Go to the next level', params: [], code: () => 'nextLevel();' },
    { type: 'goLevel', cat: 'Levels', icon: '🗺️', label: 'Go to the level {level}', params: [{ k: 'level', t: 'level' }], code: (p, c) => `goToLevel(${c.level(p.level)});` },
    { type: 'restart', cat: 'Levels', icon: '🔄', label: 'Restart this level', params: [], code: () => 'restartLevel();' },
    { type: 'win', cat: 'Levels', icon: '🏆', label: 'Win the game: {text}', params: [{ k: 'text', t: 'text', def: 'You win!' }], code: p => `win(${q(p.text)});` },
    { type: 'gameOver', cat: 'Levels', icon: '💀', label: 'Game over: {text}', params: [{ k: 'text', t: 'text', def: 'Game over!' }], code: p => `gameOver(${q(p.text)});` },
    { type: 'pause', cat: 'Menus and settings', icon: '⏸️', label: 'Pause the game (show the pause menu)', params: [], code: () => 'pauseGame();' },
    { type: 'setVolume', cat: 'Menus and settings', icon: '🔊', label: 'Set the {which} volume to {pct}%', params: [{ k: 'which', t: 'pick', options: ['sound', 'music'], def: 'music' }, { k: 'pct', t: 'num', def: 50 }], code: p => `setVolume(${q(p.which)}, ${n(p.pct)});` },
    { type: 'fullScreen', cat: 'Menus and settings', icon: '⛶', label: 'Full screen: {how}', params: [{ k: 'how', t: 'pick', options: ['switch', 'on', 'off'], def: 'switch' }], code: p => `fullScreen(${q(p.how)});` },
    { type: 'setSlider', cat: 'Menus and settings', icon: '🎚️', label: 'Move the slider {a} to {n}', params: [{ k: 'a', t: 'thing' }, { k: 'n', t: 'num', def: 5 }], code: (p, c) => `setSlider(${c.thing(p.a)}, ${n(p.n)});` },
    { type: 'setSwitch', cat: 'Menus and settings', icon: '🔛', label: 'Turn the switch {a} {how}', params: [{ k: 'a', t: 'thing' }, { k: 'how', t: 'pick', options: ['on', 'off', 'the other way'], def: 'on' }], code: (p, c) => `setSwitch(${c.thing(p.a)}, ${q(p.how)});` },
    { type: 'choose', cat: 'Menus and settings', icon: '🎭', label: 'Choose {b} to play as {a} (character select)', params: [{ k: 'a', t: 'thing' }, { k: 'b', t: 'thing' }], code: (p, c) => `choose(${c.thing(p.a)}, ${c.thing(p.b)});` },
    { type: 'turnInto', cat: 'Things', icon: '🪄', label: 'Turn {a} into {b} (its look and powers, this level)', params: [{ k: 'a', t: 'thing' }, { k: 'b', t: 'thing' }], code: (p, c) => `turnInto(${c.thing(p.a)}, ${c.thing(p.b)});` },
  ];

  // Setting types: num, thing, key, select (options), bool, counter, text, sound
  const POWER_CATS = ['Players', 'RPG', 'Racing', 'Fighting', '3D', 'Moves by itself', 'Enemies and danger', 'Items and goals', 'Ground and world', 'Looks and effects'];
  const POWERS = [
    // ---- Players ----
    { type: 'platformer', cat: 'Players', icon: '🏃', name: 'Player: run and jump', desc: 'Left/Right arrows (or A and D) to run. Up, W or Space to jump. Falls with gravity and stands on Solid things.',
      settings: [{ k: 'speed', label: 'Run speed', t: 'num', def: 260 }, { k: 'jump', label: 'Jump power', t: 'num', def: 560 }, { k: 'gravity', label: 'Gravity', t: 'num', def: 1500 },
        { k: 'extraJumps', label: 'Extra jumps in the air (1 = double jump)', t: 'num', def: 0 }, { k: 'wallJump', label: 'Can jump off walls', t: 'bool', def: false }] },
    { type: 'topdown', cat: 'Players', icon: '🧭', name: 'Player: walk around', desc: 'Arrow keys or WASD move in every direction, seen from above. Great for mazes and adventures.',
      settings: [{ k: 'speed', label: 'Speed', t: 'num', def: 220 }, { k: 'turn', label: 'Turns to face where it walks', t: 'bool', def: false }] },
    { type: 'runner', cat: 'Players', icon: '🏃‍♀️', name: 'Player: runs by itself', desc: 'Keeps running to the right. Press Up, W, Space or click to jump. Makes an endless runner.',
      settings: [{ k: 'speed', label: 'Run speed', t: 'num', def: 280 }, { k: 'jump', label: 'Jump power', t: 'num', def: 600 }, { k: 'gravity', label: 'Gravity', t: 'num', def: 1600 }] },
    { type: 'flap', cat: 'Players', icon: '🐦', name: 'Player: flap and fly', desc: 'Press Space, Up or click to flap upward. Gravity pulls it down. Like a flappy bird.',
      settings: [{ k: 'flap', label: 'Flap power', t: 'num', def: 420 }, { k: 'gravity', label: 'Gravity', t: 'num', def: 1300 }, { k: 'speed', label: 'Moves right by itself at', t: 'num', def: 0 }, { k: 'tilt', label: 'Tilts up and down', t: 'bool', def: true }] },
    { type: 'spaceship', cat: 'Players', icon: '🚀', name: 'Player: spin and thrust', desc: 'Left/Right turn it around, Up pushes it forward. Drifts in space like a classic space game.',
      settings: [{ k: 'turn', label: 'Turn speed (degrees a second)', t: 'num', def: 240 }, { k: 'thrust', label: 'Thrust', t: 'num', def: 420 }, { k: 'max', label: 'Top speed', t: 'num', def: 420 }, { k: 'drag', label: 'Slows down by itself', t: 'bool', def: true }] },
    { type: 'car', cat: 'Players', icon: '🏎️', name: 'Player: drive like a car', desc: 'Up to drive, Down to brake and back up, Left/Right to steer. Seen from above.',
      settings: [{ k: 'speed', label: 'Top speed', t: 'num', def: 340 }, { k: 'turn', label: 'Steering', t: 'num', def: 200 }] },
    { type: 'grid', cat: 'Players', icon: '🔲', name: 'Player: step square by square', desc: 'Each arrow press moves one square, like a board game or a puzzle. Solid things block it.',
      settings: [{ k: 'size', label: 'Square size', t: 'num', def: 48 }, { k: 'speed', label: 'Squares a second', t: 'num', def: 8 }, { k: 'hold', label: 'Keeps going while the key is held', t: 'bool', def: true }] },
    { type: 'mouse', cat: 'Players', icon: '🖱️', name: 'Follows the mouse', desc: 'Moves to wherever the mouse (or a finger) is.',
      settings: [{ k: 'speed', label: 'Speed (0 = sticks to the mouse)', t: 'num', def: 0 }, { k: 'onlyX', label: 'Only moves side to side (like a paddle)', t: 'bool', def: false }] },
    { type: 'dash', cat: 'Players', icon: '💨', name: 'Dash', desc: 'Press a key to zoom forward quickly.',
      settings: [{ k: 'key', label: 'Key', t: 'key', def: 'Shift' }, { k: 'speed', label: 'Dash speed', t: 'num', def: 750 }, { k: 'time', label: 'Dash time (seconds)', t: 'num', def: 0.18 }, { k: 'wait', label: 'Seconds between dashes', t: 'num', def: 0.7 }] },
    { type: 'shooter', cat: 'Players', icon: '🔫', name: 'Shoots', desc: 'Shoots another thing when a key is held.',
      settings: [{ k: 'key', label: 'Key', t: 'key', def: 'Space' }, { k: 'shot', label: 'What it shoots', t: 'thing' }, { k: 'dir', label: 'Direction', t: 'select', options: ['facing', 'mouse', 'up', 'down', 'left', 'right'], def: 'facing' }, { k: 'speed', label: 'Shot speed', t: 'num', def: 550 }, { k: 'wait', label: 'Seconds between shots', t: 'num', def: 0.3 }] },
    { type: 'camera', cat: 'Players', icon: '🎥', name: 'Camera follows it', desc: 'The screen scrolls to follow this thing around a big level.', settings: [] },
    { type: 'health', cat: 'Players', icon: '❤️', name: 'Has health', desc: 'Has hit points. Things with the Hurts power (or a Hurt rule) take them away. Shows a health bar.',
      settings: [{ k: 'max', label: 'Health', t: 'num', def: 3 }, { k: 'bar', label: 'Show a health bar', t: 'bool', def: true }, { k: 'safe', label: 'Safe for this many seconds after being hurt', t: 'num', def: 1 },
        { k: 'out', label: 'When its health runs out', t: 'select', options: ['delete it', 'restart the level', 'game over', 'send it back to the start', 'nothing (I will use a rule)'], def: 'delete it' },
        { k: 'counter', label: 'Also keep this counter in step (like Health)', t: 'counter' }] },
    { type: 'glide', cat: 'Players', icon: '🪂', name: 'Glides', desc: 'Hold the jump key in the air to float down slowly, like with a cape or umbrella.',
      settings: [{ k: 'fall', label: 'Fall speed while gliding', t: 'num', def: 90 }] },
    { type: 'regen', cat: 'Players', icon: '💚', name: 'Heals over time', desc: 'Gets back 1 health every few seconds (needs Has health).',
      settings: [{ k: 'every', label: 'Every (seconds)', t: 'num', def: 4 }] },
    { type: 'magnet', cat: 'Players', icon: '🧲', name: 'Magnet', desc: 'Pulls nearby things that Can be collected toward it.',
      settings: [{ k: 'range', label: 'How far it reaches', t: 'num', def: 160 }, { k: 'speed', label: 'Pull speed', t: 'num', def: 380 }] },
    { type: 'attack', cat: 'Players', icon: '⚔️', name: 'Sword swing (attack)', desc: 'Carries a sword (or your own weapon picture) and swings it at whatever is in front when you press a key. Hurts enemies (or deletes them if they have no health). Great for top-down adventures.',
      settings: [{ k: 'key', label: 'Key', t: 'key', def: 'Space' }, { k: 'hits', label: 'Hits (leave empty for any enemy)', t: 'thing' }, { k: 'damage', label: 'Damage', t: 'num', def: 1 }, { k: 'reach', label: 'Reach (pixels)', t: 'num', def: 44 }, { k: 'wait', label: 'Seconds between swings', t: 'num', def: 0.35 },
        { k: 'counter', label: 'Add points to (like XP)', t: 'counter' }, { k: 'points', label: 'Points for each enemy beaten', t: 'num', def: 2 }, { k: 'sound', label: 'Sound', t: 'sound', def: 'swoosh' },
        { k: 'weapon', label: 'Weapon picture', t: 'art', def: 'sword', none: '(no weapon, just the slash)' }] },
    { type: 'poses', cat: 'Players', icon: '🎬', name: 'Pictures for each action', desc: 'Shows a different picture (or animation) when it stands still, moves, jumps, hits, uses its special move or gets hit. Hitting and special moves play their whole animation once. Leave one empty to use its normal picture.',
      settings: [{ k: 'idle', label: 'Standing still', t: 'art' }, { k: 'move', label: 'Moving (walking, running)', t: 'art' }, { k: 'jump', label: 'Jumping or falling', t: 'art' }, { k: 'attack', label: 'Hitting (attack)', t: 'art' }, { k: 'special', label: 'Special move or shooting', t: 'art' }, { k: 'hurt', label: 'Getting hit', t: 'art' }] },
    { type: 'faces', cat: 'Players', icon: '🧭', name: 'Pictures for each direction', desc: 'Shows a different picture when it walks up, down, left or right. Leave one empty to use its normal picture.',
      settings: [{ k: 'down', label: 'Walking down (toward you)', t: 'art' }, { k: 'up', label: 'Walking up (away)', t: 'art' }, { k: 'left', label: 'Walking left', t: 'art' }, { k: 'right', label: 'Walking right', t: 'art' }] },
    // ---- RPG ----
    { type: 'xp', cat: 'RPG', icon: '⭐', name: 'Levels up (XP)', desc: 'When its XP counter fills up, it goes up a level: more health, fully healed, and a "Level up!" message.',
      settings: [{ k: 'counter', label: 'XP counter', t: 'counter' }, { k: 'level', label: 'Level counter', t: 'counter' }, { k: 'need', label: 'XP needed for level 2', t: 'num', def: 10 }, { k: 'grows', label: 'Each level needs more XP', t: 'bool', def: true }, { k: 'health', label: 'Extra health each level', t: 'num', def: 1 }] },
    { type: 'item', cat: 'RPG', icon: '🎒', name: 'Goes in the bag', desc: 'Touching it puts it in the bag (shown at the bottom of the screen). Press its number key (1 to 9) or click it to use it.',
      settings: [{ k: 'who', label: 'Who picks it up', t: 'thing' }, { k: 'heal', label: 'Heals this much when used', t: 'num', def: 0 }, { k: 'usedUp', label: 'Used up when used', t: 'bool', def: true }, { k: 'words', label: 'Words when used (optional)', t: 'text', def: '' }, { k: 'sound', label: 'Sound', t: 'sound', def: 'coin' },
        { k: 'catches', label: 'Catches monsters in battles (a Catch button appears)', t: 'bool', def: false }] },
    { type: 'shop', cat: 'RPG', icon: '🏪', name: 'Shop', desc: 'Walk up and press a key to open a shop. Buy up to 3 things with a counter (like Coins). They go in the bag.',
      settings: [{ k: 'who', label: 'Who can shop', t: 'thing' }, { k: 'key', label: 'Key to open it', t: 'key', def: 'E' }, { k: 'money', label: 'Pay with', t: 'counter' }, { k: 'words', label: 'Shopkeeper says', t: 'text', def: 'Welcome! What would you like?' },
        { k: 'item1', label: 'Sells', t: 'thing' }, { k: 'price1', label: 'Price', t: 'num', def: 5 }, { k: 'item2', label: 'Also sells', t: 'thing' }, { k: 'price2', label: 'Price', t: 'num', def: 10 }, { k: 'item3', label: 'Also sells', t: 'thing' }, { k: 'price3', label: 'Price', t: 'num', def: 20 }] },
    { type: 'battle', cat: 'RPG', icon: '🎲', name: 'Turn-based battle', desc: 'Touching it starts a battle screen: Attack, Defend, use an item or Run, taking turns. Like a classic RPG.',
      settings: [{ k: 'who', label: 'Who battles it', t: 'thing' }, { k: 'hp', label: 'Its health', t: 'num', def: 6 }, { k: 'attack', label: 'How hard it hits', t: 'num', def: 1 }, { k: 'power', label: 'How hard the player hits', t: 'num', def: 2 },
        { k: 'counter', label: 'Winning adds to (like XP)', t: 'counter' }, { k: 'points', label: 'Amount', t: 'num', def: 5 }, { k: 'words', label: 'When the battle starts', t: 'text', def: 'A wild {name} appears!' }, { k: 'music', label: 'Battle music', t: 'select', options: ['boss', 'none', 'adventure', 'spooky', 'space', 'racing'], def: 'boss' },
        { k: 'catch', label: 'Can be caught for your team (with a catching item)', t: 'bool', def: false }, { k: 'run', label: 'You can run away', t: 'bool', def: true }] },
    { type: 'encounter', cat: 'RPG', icon: '🌾', name: 'Tall grass (wild battles)', desc: 'Walking in it can start a surprise turn-based battle with one of up to 3 wild monsters. The monsters do not need to be in the level: they just need the Turn-based battle power.',
      settings: [{ k: 'who', label: 'Who walks in it', t: 'thing' }, { k: 'chance', label: 'Chance of a battle each second of walking (%)', t: 'num', def: 18 },
        { k: 'm1', label: 'Wild monster', t: 'thing' }, { k: 'm2', label: 'Wild monster', t: 'thing' }, { k: 'm3', label: 'Wild monster', t: 'thing' }] },
    // ---- 3D ----
    { type: 'fps3d', cat: '3D', icon: '🕶️', name: '3D view', desc: 'Play the level in 3D, seen through its eyes or from a camera just behind it. Build the level from above as usual: Solid things become 3D walls (with their pictures on them), Tile things on the bottom layer with no powers become the ground (road, grass, carpet), and everything else stands in the world. Up/W walks, Left/Right turn, A/D step sideways. Click the game to steer with the mouse. Give it Player: drive like a car too for a 3D racing game; the chase camera with low walls looks like a kart racer.',
      settings: [{ k: 'speed', label: 'Walk speed', t: 'num', def: 190 }, { k: 'turn', label: 'Turn speed (degrees a second)', t: 'num', def: 150 }, { k: 'fov', label: 'How wide it sees (degrees)', t: 'num', def: 66 }, { k: 'wall', label: 'Wall height', t: 'num', def: 64 },
        { k: 'view', label: 'Camera', t: 'select', options: ['first person', 'behind (chase camera)'], def: 'first person' }, { k: 'eye', label: 'Camera height (0 = automatic; higher than the walls sees over them)', t: 'num', def: 0 },
        { k: 'floor', label: 'Floor colour', t: 'color', def: '#3b3346' }, { k: 'sky', label: 'Ceiling or sky colour (empty = the level background)', t: 'color', def: '' }, { k: 'fog', label: 'Fog (%)', t: 'num', def: 60 }, { k: 'mouse', label: 'Steer with the mouse (click the game)', t: 'bool', def: true },
        { k: 'map', label: 'Show a little map', t: 'bool', def: true }, { k: 'cross', label: 'Show the aiming dot', t: 'bool', def: true }, { k: 'hand', label: 'Hold', t: 'select', options: ['blaster', 'sword', 'steering wheel', 'nothing'], def: 'blaster' }] },
    // ---- Moves by itself ----
    { type: 'mover', cat: 'Moves by itself', icon: '➡️', name: 'Move by itself', desc: 'Keeps moving in one direction. Good for shots, falling rocks and clouds.',
      settings: [{ k: 'dir', label: 'Direction', t: 'select', options: ['right', 'left', 'up', 'down', 'random'], def: 'right' }, { k: 'speed', label: 'Speed', t: 'num', def: 200 }, { k: 'cleanup', label: 'Delete it when it is far outside the level', t: 'bool', def: true }] },
    { type: 'patrol', cat: 'Moves by itself', icon: '↔️', name: 'Patrol back and forth', desc: 'Walks one way, then turns around at walls and ledges. Good for enemies.',
      settings: [{ k: 'speed', label: 'Speed', t: 'num', def: 90 }, { k: 'distance', label: 'Turn after this many pixels (0 = only at walls)', t: 'num', def: 0 }, { k: 'gravity', label: 'Falls with gravity', t: 'bool', def: true }] },
    { type: 'moving', cat: 'Moves by itself', icon: '🛗', name: 'Slides back and forth', desc: 'Glides between where it starts and another spot, then back. Things standing on it ride along. Great for moving platforms.',
      settings: [{ k: 'dx', label: 'Distance across (minus = left)', t: 'num', def: 192 }, { k: 'dy', label: 'Distance down (minus = up)', t: 'num', def: 0 }, { k: 'speed', label: 'Speed', t: 'num', def: 90 }, { k: 'pause', label: 'Waits at each end (seconds)', t: 'num', def: 0.3 }] },
    { type: 'bounce', cat: 'Moves by itself', icon: '🏓', name: 'Bounce around', desc: 'Moves at an angle and bounces off Solid things and the edges of the level.',
      settings: [{ k: 'speed', label: 'Speed', t: 'num', def: 200 }] },
    { type: 'wander', cat: 'Moves by itself', icon: '🐾', name: 'Wanders around', desc: 'Walks in a random direction, then picks a new one now and then.',
      settings: [{ k: 'speed', label: 'Speed', t: 'num', def: 70 }, { k: 'every', label: 'Changes direction every (seconds)', t: 'num', def: 1.5 }, { k: 'gravity', label: 'Falls with gravity (only wanders side to side)', t: 'bool', def: false }] },
    { type: 'orbit', cat: 'Moves by itself', icon: '🪐', name: 'Circles around', desc: 'Goes around and around another thing (or the spot where it starts).',
      settings: [{ k: 'target', label: 'Circles around (leave empty for its start spot)', t: 'thing' }, { k: 'radius', label: 'How far out', t: 'num', def: 80 }, { k: 'speed', label: 'Degrees a second', t: 'num', def: 120 }] },
    { type: 'falls', cat: 'Moves by itself', icon: '🍎', name: 'Falls (gravity)', desc: 'Falls down until it lands on something Solid.',
      settings: [{ k: 'gravity', label: 'Gravity', t: 'num', def: 1500 }] },
    { type: 'drag', cat: 'Moves by itself', icon: '✋', name: 'Drag with the mouse', desc: 'Players can pick it up and move it with the mouse.', settings: [] },
    { type: 'hop', cat: 'Moves by itself', icon: '🐸', name: 'Hops around', desc: 'Jumps every now and then, like a frog or a slime. Can hop toward a target.',
      settings: [{ k: 'every', label: 'Hops every (seconds)', t: 'num', def: 1.2 }, { k: 'jump', label: 'Hop height', t: 'num', def: 480 }, { k: 'speed', label: 'Sideways speed', t: 'num', def: 120 }, { k: 'target', label: 'Hops toward (leave empty for random)', t: 'thing' }] },
    { type: 'zigzag', cat: 'Moves by itself', icon: '〰️', name: 'Zigzags', desc: 'Moves in one direction while weaving from side to side like a wave.',
      settings: [{ k: 'dir', label: 'Direction', t: 'select', options: ['left', 'right', 'up', 'down'], def: 'left' }, { k: 'speed', label: 'Speed', t: 'num', def: 140 }, { k: 'size', label: 'How wide the wave is', t: 'num', def: 50 }, { k: 'waves', label: 'Waves a second', t: 'num', def: 1 }] },
    // ---- Racing ----
    { type: 'raceGate', cat: 'Racing', icon: '🏁', name: 'Race checkpoint', desc: 'Lay these across the track in order: 1 is the start/finish line (it looks checkered), then 2, 3, 4… Racers must pass them in order. Shows the lap and your place, counts down "3, 2, 1, GO!" and shows who won.',
      settings: [{ k: 'order', label: 'Number (1 = start/finish line)', t: 'num', def: 1 }, { k: 'laps', label: 'Laps (only matters on number 1)', t: 'num', def: 3 },
        { k: 'show', label: 'Show it while playing (number 1 always shows)', t: 'bool', def: false }, { k: 'end', label: 'When you finish (number 1)', t: 'select', options: ['show the result', 'nothing (I will use a rule)'], def: 'show the result' }] },
    { type: 'aiRacer', cat: 'Racing', icon: '🤖', name: 'Computer driver', desc: 'Drives by itself like a car. In a race it follows the Race checkpoints; in battle mode it hunts the nearest kart. Uses things from Power-up boxes too.',
      settings: [{ k: 'speed', label: 'Top speed', t: 'num', def: 320 }, { k: 'turn', label: 'Steering', t: 'num', def: 190 }, { k: 'mode', label: 'Mode', t: 'select', options: ['race the track', 'battle: chase the nearest kart'], def: 'race the track' },
        { k: 'skill', label: 'Skill', t: 'select', options: ['easy', 'normal', 'hard'], def: 'normal' }] },
    { type: 'itemBox', cat: 'Racing', icon: '🎁', name: 'Power-up box', desc: 'Drive through it to grab a random power-up: something to shoot (press Space to fire it) or a speed boost. Comes back after a few seconds.',
      settings: [{ k: 'item1', label: 'Can give (something to shoot)', t: 'thing' }, { k: 'item2', label: 'Can give', t: 'thing' }, { k: 'item3', label: 'Can give', t: 'thing' }, { k: 'boost', label: 'Can give a speed boost', t: 'bool', def: true },
        { k: 'key', label: 'Key to use it', t: 'key', def: 'Space' }, { k: 'back', label: 'Comes back after (seconds)', t: 'num', def: 3 }] },
    // ---- Fighting ----
    { type: 'fighter', cat: 'Fighting', icon: '🥊', name: 'Fighter (knock them off the stage)', desc: 'A fighting-game character. Hits add damage %, and the more damage someone has, the farther they fly. Knock everyone off the stage to win. Up jumps (twice in the air), Down falls faster.',
      settings: [{ k: 'controls', label: 'Who controls it', t: 'select', options: ['you (arrows or WASD, Space or J hits, K special)', 'player 1 (WASD, F hits, G special)', 'player 2 (arrows, K hits, L special)', 'player 3 (controller 3, or the computer)', 'player 4 (controller 4, or the computer)', 'computer'], def: 'you (arrows or WASD, Space or J hits, K special)' },
        { k: 'speed', label: 'Run speed', t: 'num', def: 270 }, { k: 'jump', label: 'Jump power', t: 'num', def: 640 }, { k: 'gravity', label: 'Gravity', t: 'num', def: 1700 },
        { k: 'power', label: 'Hit strength', t: 'num', def: 1 }, { k: 'weight', label: 'Weight (heavier flies less far)', t: 'num', def: 1 }, { k: 'special', label: 'Special move shoots (empty = a dash punch)', t: 'thing' },
        { k: 'stocks', label: 'Lives (stocks)', t: 'num', def: 3 }, { k: 'skill', label: 'Computer skill', t: 'select', options: ['easy', 'normal', 'hard'], def: 'normal' }] },
    { type: 'follow', cat: 'Moves by itself', icon: '🐶', name: 'Follows (like a pet)', desc: 'Stays close behind another thing and catches up smoothly. Floats, so it can follow anywhere.',
      settings: [{ k: 'target', label: 'Follows', t: 'thing' }, { k: 'gap', label: 'Stays this far away', t: 'num', def: 60 }, { k: 'speed', label: 'How quickly it catches up', t: 'num', def: 5 }] },
    // ---- Enemies and danger ----
    { type: 'chase', cat: 'Enemies and danger', icon: '👣', name: 'Chase', desc: 'Moves toward another thing.',
      settings: [{ k: 'target', label: 'Chase', t: 'thing' }, { k: 'speed', label: 'Speed', t: 'num', def: 80 }, { k: 'range', label: 'Only when closer than (0 = always)', t: 'num', def: 0 }, { k: 'gravity', label: 'Falls with gravity (only chases side to side)', t: 'bool', def: false }] },
    { type: 'flee', cat: 'Enemies and danger', icon: '🏃‍♂️', name: 'Runs away', desc: 'Moves away from another thing when it gets close.',
      settings: [{ k: 'target', label: 'Runs away from', t: 'thing' }, { k: 'speed', label: 'Speed', t: 'num', def: 110 }, { k: 'range', label: 'When closer than', t: 'num', def: 200 }] },
    { type: 'hurts', cat: 'Enemies and danger', icon: '💢', name: 'Hurts', desc: 'Touching it hurts. Takes health from things with Has health; otherwise sends them back to the start.',
      settings: [{ k: 'who', label: 'Hurts', t: 'thing' }, { k: 'damage', label: 'Damage', t: 'num', def: 1 }, { k: 'counter', label: 'If it has no health, take 1 from this counter (like Lives)', t: 'counter' }, { k: 'knock', label: 'Knocks them back', t: 'bool', def: true }, { k: 'sound', label: 'Sound', t: 'sound', def: 'hit' }] },
    { type: 'stomp', cat: 'Enemies and danger', icon: '👟', name: 'Can be stomped', desc: 'Jump on top of it to defeat it. The player bounces off.',
      settings: [{ k: 'who', label: 'Who can stomp it', t: 'thing' }, { k: 'counter', label: 'Add points to', t: 'counter' }, { k: 'points', label: 'Points', t: 'num', def: 5 }, { k: 'sound', label: 'Sound', t: 'sound', def: 'pop' }] },
    { type: 'breakable', cat: 'Enemies and danger', icon: '🧨', name: 'Breaks when hit', desc: 'Breaks after being hit enough times by another thing (like a Laser). The thing that hit it is used up.',
      settings: [{ k: 'by', label: 'Hit by', t: 'thing' }, { k: 'hits', label: 'Hits it can take', t: 'num', def: 1 }, { k: 'counter', label: 'Add points to', t: 'counter' }, { k: 'points', label: 'Points', t: 'num', def: 1 }, { k: 'effect', label: 'Effect', t: 'select', options: ['explosion', 'sparkle', 'smoke', 'confetti', 'none'], def: 'explosion' }] },
    { type: 'autoShoot', cat: 'Enemies and danger', icon: '🎯', name: 'Shoots by itself', desc: 'Shoots now and then, in a direction or at a target. Good for turrets and bosses.',
      settings: [{ k: 'shot', label: 'What it shoots', t: 'thing' }, { k: 'every', label: 'Every (seconds)', t: 'num', def: 1.5 }, { k: 'dir', label: 'Direction', t: 'select', options: ['at the target', 'left', 'right', 'up', 'down', 'facing'], def: 'left' }, { k: 'target', label: 'Target', t: 'thing' }, { k: 'speed', label: 'Shot speed', t: 'num', def: 300 }, { k: 'range', label: 'Only when the target is closer than (0 = always)', t: 'num', def: 0 }] },
    { type: 'spawner', cat: 'Enemies and danger', icon: '🥚', name: 'Makes copies', desc: 'Makes a new thing at its spot every few seconds. Good for enemy nests and coin fountains.',
      settings: [{ k: 'what', label: 'Makes', t: 'thing' }, { k: 'every', label: 'Every (seconds)', t: 'num', def: 3 }, { k: 'max', label: 'Stops when there are this many (0 = no limit)', t: 'num', def: 10 }] },
    { type: 'homing', cat: 'Enemies and danger', icon: '🚀', name: 'Homing missile', desc: 'Flies forward and slowly turns toward a target. Good with Shoots by itself.',
      settings: [{ k: 'target', label: 'Chases', t: 'thing' }, { k: 'speed', label: 'Speed', t: 'num', def: 220 }, { k: 'turn', label: 'Turn speed (degrees a second)', t: 'num', def: 120 }] },
    { type: 'bomb', cat: 'Enemies and danger', icon: '💣', name: 'Bomb', desc: 'Blows up after a few seconds (or when something touches it), hurting everything nearby.',
      settings: [{ k: 'sec', label: 'Blows up after (seconds, 0 = only when touched)', t: 'num', def: 3 }, { k: 'who', label: 'Blows up when touched by (optional)', t: 'thing' }, { k: 'range', label: 'Blast size', t: 'num', def: 110 }, { k: 'damage', label: 'Damage', t: 'num', def: 1 }, { k: 'breaks', label: 'Also breaks Breaks when hit things nearby', t: 'bool', def: true }] },
    { type: 'ambush', cat: 'Enemies and danger', icon: '🫣', name: 'Pops out when near', desc: 'Stays hidden until a thing comes close, then pops out.',
      settings: [{ k: 'target', label: 'Pops out for', t: 'thing' }, { k: 'range', label: 'How close', t: 'num', def: 150 }, { k: 'sound', label: 'Sound', t: 'sound', def: 'magic' }] },
    // ---- Items and goals ----
    { type: 'collect', cat: 'Items and goals', icon: '🪙', name: 'Can be collected', desc: 'Disappears when touched and adds to a counter. Perfect for coins, gems and stars.',
      settings: [{ k: 'who', label: 'Who collects it', t: 'thing' }, { k: 'counter', label: 'Add to', t: 'counter' }, { k: 'amount', label: 'Amount', t: 'num', def: 1 }, { k: 'sound', label: 'Sound', t: 'sound', def: 'coin' }, { k: 'heal', label: 'Also heals this much', t: 'num', def: 0 }] },
    { type: 'goal', cat: 'Items and goals', icon: '🏁', name: 'Goal', desc: 'When the player touches it, go to the next level (or win the game).',
      settings: [{ k: 'who', label: 'Who has to reach it', t: 'thing' }, { k: 'then', label: 'Then', t: 'select', options: ['next level', 'win the game'], def: 'next level' }, { k: 'need', label: 'Only when this counter… (optional)', t: 'counter' }, { k: 'needN', label: '…is at least', t: 'num', def: 0 }, { k: 'sound', label: 'Sound', t: 'sound', def: 'powerup' }] },
    { type: 'checkpoint', cat: 'Items and goals', icon: '🚩', name: 'Checkpoint', desc: 'When the player touches it, the player will come back here instead of the start.',
      settings: [{ k: 'who', label: 'For', t: 'thing' }, { k: 'sound', label: 'Sound', t: 'sound', def: 'magic' }] },
    { type: 'teleport', cat: 'Items and goals', icon: '🌀', name: 'Teleporter', desc: 'Touching it zaps you to another thing (like a second portal).',
      settings: [{ k: 'who', label: 'Who it zaps', t: 'thing' }, { k: 'to', label: 'Zaps to', t: 'thing' }, { k: 'sound', label: 'Sound', t: 'sound', def: 'swoosh' }] },
    { type: 'talks', cat: 'Items and goals', icon: '🗨️', name: 'Talks', desc: 'Says something in a talk box when the player comes near and presses a key. Great for people in adventure games.',
      settings: [{ k: 'who', label: 'Who it talks to', t: 'thing' }, { k: 'words', label: 'Words (use | to split into pages)', t: 'text', def: 'Hello there!|Watch out for ghosts.' }, { k: 'key', label: 'Key to talk', t: 'key', def: 'E' }, { k: 'range', label: 'How close', t: 'num', def: 80 }, { k: 'auto', label: 'Talks by itself when you touch it (no key)', t: 'bool', def: false }] },
    { type: 'door', cat: 'Items and goals', icon: '🚪', name: 'Locked door', desc: 'Solid until someone touches it with enough of a counter (like Keys). Then it opens.',
      settings: [{ k: 'who', label: 'Who can open it', t: 'thing' }, { k: 'counter', label: 'Needs this counter', t: 'counter' }, { k: 'need', label: 'At least', t: 'num', def: 1 }, { k: 'use', label: 'Uses them up', t: 'bool', def: true }, { k: 'item', label: 'Or needs this in the bag', t: 'thing' }, { k: 'sound', label: 'Sound', t: 'sound', def: 'powerup' }] },
    { type: 'speedPad', cat: 'Items and goals', icon: '⚡', name: 'Speed boost', desc: 'Touching it makes a player much faster for a little while.',
      settings: [{ k: 'who', label: 'Who it speeds up', t: 'thing' }, { k: 'times', label: 'How many times faster', t: 'num', def: 1.8 }, { k: 'sec', label: 'For (seconds)', t: 'num', def: 3 }, { k: 'used', label: 'Disappears after one use', t: 'bool', def: false }, { k: 'sound', label: 'Sound', t: 'sound', def: 'powerup' }] },
    // ---- Ground and world ----
    { type: 'solid', cat: 'Ground and world', icon: '🧱', name: 'Solid', desc: 'Nothing can walk or fall through it. Use it for ground, walls and platforms.', settings: [] },
    { type: 'platform', cat: 'Ground and world', icon: '➖', name: 'Jump-through platform', desc: 'You can jump up through it from below and land on top.', settings: [] },
    { type: 'ladder', cat: 'Ground and world', icon: '🪜', name: 'Ladder', desc: 'Run-and-jump players can climb it with Up and Down.',
      settings: [{ k: 'speed', label: 'Climb speed', t: 'num', def: 160 }] },
    { type: 'bouncy', cat: 'Ground and world', icon: '🛝', name: 'Bouncy (trampoline)', desc: 'Things that land on it get launched up high.',
      settings: [{ k: 'power', label: 'Bounce power', t: 'num', def: 950 }, { k: 'sound', label: 'Sound', t: 'sound', def: 'bounce' }] },
    { type: 'slippery', cat: 'Ground and world', icon: '🧊', name: 'Slippery (ice)', desc: 'Players standing on it slide around.', settings: [] },
    { type: 'conveyor', cat: 'Ground and world', icon: '⏩', name: 'Conveyor belt', desc: 'Moves things standing on it.',
      settings: [{ k: 'speed', label: 'Speed (minus = left)', t: 'num', def: 120 }] },
    { type: 'water', cat: 'Ground and world', icon: '🌊', name: 'Water (swim)', desc: 'Things inside it sink slowly. Run-and-jump players can swim up by pressing jump again and again.',
      settings: [{ k: 'sink', label: 'Sinking speed', t: 'num', def: 120 }, { k: 'swim', label: 'Swim power', t: 'num', def: 300 }] },
    { type: 'wind', cat: 'Ground and world', icon: '🌬️', name: 'Wind (fan)', desc: 'Pushes things that are inside it. Point it up for an air lift.',
      settings: [{ k: 'dir', label: 'Blows', t: 'select', options: ['up', 'down', 'left', 'right'], def: 'up' }, { k: 'power', label: 'Strength', t: 'num', def: 260 }, { k: 'show', label: 'Show little wind lines', t: 'bool', def: true }] },
    { type: 'crumble', cat: 'Ground and world', icon: '🪨', name: 'Falls when stood on', desc: 'Solid ground that shakes and falls a moment after someone stands on it.',
      settings: [{ k: 'wait', label: 'Falls after (seconds)', t: 'num', def: 0.5 }, { k: 'back', label: 'Comes back after (seconds, 0 = never)', t: 'num', def: 3 }] },
    { type: 'pushable', cat: 'Ground and world', icon: '📦', name: 'Can be pushed', desc: 'Players can push it by walking into it. Good for box puzzles.',
      settings: [{ k: 'gravity', label: 'Falls with gravity', t: 'bool', def: true }] },
    { type: 'stay', cat: 'Ground and world', icon: '🔲', name: 'Stays inside the level', desc: 'Cannot leave the sides or top of the level.',
      settings: [{ k: 'bottom', label: 'Also stop it at the bottom', t: 'bool', def: true }] },
    { type: 'wrap', cat: 'Ground and world', icon: '🔄', name: 'Wraps around the edges', desc: 'Going off one side brings it back on the other side.', settings: [] },
    // ---- Looks and effects ----
    { type: 'float', cat: 'Looks and effects', icon: '🎈', name: 'Bobs up and down', desc: 'Gently floats up and down. Nice for coins and items.',
      settings: [{ k: 'height', label: 'How far', t: 'num', def: 6 }, { k: 'speed', label: 'How fast', t: 'num', def: 3 }] },
    { type: 'spin', cat: 'Looks and effects', icon: '🌀', name: 'Spins', desc: 'Turns around and around.',
      settings: [{ k: 'speed', label: 'Degrees per second', t: 'num', def: 180 }] },
    { type: 'aim', cat: 'Looks and effects', icon: '🧿', name: 'Turns to face', desc: 'Always points at the mouse or at another thing. Good for turrets and top-down heroes.',
      settings: [{ k: 'target', label: 'Faces (leave empty for the mouse)', t: 'thing' }] },
    { type: 'pulse', cat: 'Looks and effects', icon: '💓', name: 'Grows and shrinks', desc: 'Gently gets bigger and smaller.',
      settings: [{ k: 'amount', label: 'How much (%)', t: 'num', def: 12 }, { k: 'speed', label: 'How fast', t: 'num', def: 4 }] },
    { type: 'blink', cat: 'Looks and effects', icon: '✨', name: 'Blinks', desc: 'Flashes on and off.',
      settings: [{ k: 'speed', label: 'Blinks a second', t: 'num', def: 3 }] },
    { type: 'trail', cat: 'Looks and effects', icon: '☄️', name: 'Leaves a trail', desc: 'Leaves sparkles behind it when it moves.',
      settings: [{ k: 'effect', label: 'Kind', t: 'select', options: ['sparkle', 'smoke', 'stars', 'bubbles', 'hearts'], def: 'sparkle' }] },
    { type: 'lifetime', cat: 'Looks and effects', icon: '⌛', name: 'Disappears after a while', desc: 'Deletes itself after some seconds. Good for explosions and power-ups.',
      settings: [{ k: 'sec', label: 'Seconds', t: 'num', def: 3 }, { k: 'fade', label: 'Fades out at the end', t: 'bool', def: true }] },
    { type: 'ghost', cat: 'Looks and effects', icon: '👻', name: 'See-through', desc: 'Draws it partly see-through.',
      settings: [{ k: 'alpha', label: 'How solid it looks (%)', t: 'num', def: 50 }] },
    { type: 'light', cat: 'Looks and effects', icon: '🔦', name: 'Light in the dark', desc: 'Makes the level dark, with a glowing circle of light around this thing. Great for caves and spooky games.',
      settings: [{ k: 'radius', label: 'Light size', t: 'num', def: 170 }, { k: 'dark', label: 'How dark the rest is (%)', t: 'num', def: 88 }, { k: 'flicker', label: 'Flickers like a torch', t: 'bool', def: false }] },
    { type: 'shadow', cat: 'Looks and effects', icon: '🌑', name: 'Has a shadow', desc: 'Draws a soft shadow under it.',
      settings: [{ k: 'size', label: 'Shadow size (%)', t: 'num', def: 80 }] },
    { type: 'wobble', cat: 'Looks and effects', icon: '🫨', name: 'Wobbles', desc: 'Rocks gently from side to side.',
      settings: [{ k: 'deg', label: 'How far (degrees)', t: 'num', def: 10 }, { k: 'speed', label: 'How fast', t: 'num', def: 4 }] },
    { type: 'rainbow', cat: 'Looks and effects', icon: '🌈', name: 'Rainbow colours', desc: 'Its colours keep cycling through the rainbow.',
      settings: [{ k: 'speed', label: 'How fast', t: 'num', def: 1 }] },
  ];

  // The words a student can use in their own code (shown in the Code tab).
  const API = [
    ['Checks (When)', [
      ['start()', 'true on the first moment of a level'],
      ['always()', 'always true'],
      ['once()', 'true only the first time it is reached'],
      ['every(seconds)', 'true once every so many seconds'],
      ['after(seconds)', 'true once, that long after the level starts'],
      ['keyPressed("Space")', 'true the moment a key goes down'],
      ['keyHeld("Left")', 'true while a key is held down'],
      ['keyReleased("Space")', 'true the moment a key comes up'],
      ['playerButton("2", "A", "pressed")', 'true when player 2 presses A (their keys or controller 2); "held" while held'],
      ['controllerIn("3")', 'true while controller 3 is plugged in'],
      ['controllers()', 'how many game controllers are plugged in'],
      ['clicked("Coin")', 'true when a Coin is clicked'],
      ['clickedAnywhere()', 'true when the mouse is clicked'],
      ['counterIs("Gems", "≥", "Cost")', 'compares two counters'],
      ['addCounter("Gems", "PerSec", 1)', 'adds one counter (times a number) to another'],
      ['multiply("Cost", 1.15)', 'multiplies a counter (whole numbers stay whole, rounded up)'],
      ['addVar("Slime", "Hits", 1)', 'adds to a value each Slime keeps for itself (setVar sets it)'],
      ['varIs("Slime", "Hits", ">=", 3)', 'true for the Slimes whose own Hits value is at least 3'],
      ['touches("Player", "@Enemies")', 'a name starting with @ means every thing in that group'],
      ['mouseOver("Button")', 'true while the mouse is over it'],
      ['switchOn("Music switch")', 'true while an on/off switch is on'],
      ['chosen("Hero", "Knight")', 'true when Knight was chosen to play as Hero'],
      ['sliderIs("Speed slider", "≥", 5)', 'compares where a slider is'],
      ['touches("Player", "Coin")', 'true when they touch; picks the ones touching'],
      ['landsOn("Player", "Slime")', 'true when the first lands on top of the second'],
      ['near("Ghost", "Player", 150)', 'true when within 150 pixels'],
      ['onGround("Player")', 'true when standing on something'],
      ['falling("Player")', 'true while moving down through the air'],
      ['isMoving("Player")', 'true while it moves'],
      ['jumps("Player")', 'true the moment it jumps'],
      ['shoots("Ship")', 'true the moment it shoots'],
      ['leavesLevel("Player")', 'true when it goes outside the level'],
      ['count("Coin", "=", 0)', 'compare how many there are'],
      ['healthIs("Player", "≤", 1)', 'compare its health'],
      ['getsHurt("Player")  outOfHealth("Boss")', 'the moment it is hurt / runs out of health'],
      ['collected("Coin")', 'the moment one is collected'],
      ['check("Score", "≥", 10)', 'compare a counter'],
      ['chance(25)', 'true 25% of the time'],
      ['levelIs("Level 2")', 'true on that level'],
      ['hasItem("Key", 1)  itemUsed("Potion")', 'what is in the bag / the moment it is used'],
      ['questStarted("Find the cat")  questDone("Find the cat")', 'how a quest is going'],
      ['beaten("Goblin")  hasSave()', 'won a battle / there is a saved game'],
      ['caught("Blobby")  teamCount("≥", 3)', 'monster team'],
      ['finishesRace("Car")', 'a racer crossed the finish line'],
    ]],
    ['Actions (Do)', [
      ['remove("Coin")', 'delete it (only the picked ones)'],
      ['create("Coin", x, y)', 'make a new one at a spot'],
      ['createOn("Laser", "Ship")', 'make a new one on top of another'],
      ['createRandom("Rock", "top")', 'make one at a random spot: top, bottom, left, right, anywhere'],
      ['moveTo("Player", x, y)  moveOnto("Player", "Door")', 'move it'],
      ['sendBack("Player")  saveSpot("Player")', 'back to its start / make this its start'],
      ['jump("Player")', 'make it jump'],
      ['setSpeed("Rock", 0, 200)  stopMoving("Rock")', 'set its speed across and down'],
      ['setPicture("Player", "Hero")', 'change its picture (use the picture\'s name)'],
      ['setSize("Player", 150)  turn("Arrow", 90)', 'size in % and turning in degrees'],
      ['hide("Door")  show("Door")', 'hide or show it'],
      ['setText("Label", "Hi {Score}")', 'change words; {Score} shows a counter'],
      ['say("Cat", "Meow", 2)', 'a speech bubble over it'],
      ['pauseGame()', 'stop the game and show the pause menu'],
      ['setVolume("music", 50)  fullScreen("switch")', 'settings: sound or music volume (0 to 100), full screen on / off / switch'],
      ['setSlider("Speed slider", 5)  setSwitch("Hard mode", "on")', 'move a slider, turn a switch on / off / the other way'],
      ['choose("Hero", "Knight")', 'character select: Hero becomes Knight (look, size, powers) on every level, keeping its name'],
      ['turnInto("Hero", "Ghost")', 'turn the picked Hero into a Ghost for this level'],
      ['talk("Wizard", "Hello!")', 'a talk box; the game waits for a click'],
      ['hurt("Player", 1)  heal("Player", 1)  setHealth("Boss", 10)', 'change health'],
      ['add("Score", 1)  set("Lives", 3)', 'change a counter'],
      ['sound("coin")  music("adventure")  stopMusic()', 'sounds and music (or your own sound\'s name)'],
      ['message("Hi!", 2)', 'show words on the screen for 2 seconds'],
      ['burst("explosion", "Rock")', 'sparkle, explosion, smoke, confetti, hearts, dust, stars, bubbles'],
      ['shake()  flash("#ffffff")  setBackground("#000000")', 'screen effects'],
      ['cameraFollow("Player")  zoom(150)  gameSpeed(50)', 'camera and speed'],
      ['nextLevel()  goToLevel("Boss")  restartLevel()', 'change level'],
      ['win("You did it!")  gameOver("Oh no!")', 'end the game'],
      ['giveItem("Key", 1)  takeItem("Key", 1)', 'put things in the bag or take them out'],
      ['startQuest("Find the cat")  finishQuest("Find the cat")', 'quests shown on the screen'],
      ['ask("Help me?", "Yes|No", "Answer")', 'a question with answers; the answer number goes in a counter'],
      ['startBattle("Goblin")', 'a turn-based battle'],
      ['giveMonster("Blobby")  healTeam()', 'monster team'],
      ['saveGame()  loadGame()  clearSave()', 'save and load the counters, bag, quests and level'],
    ]],
    ['Helpers for your own code', [
      ['value("Score")', 'the number in a counter'],
      ['get("Coin")', 'a list of the Coins; each has x, y, w, h, vx, vy, angle, flip, hidden, hp'],
      ['random(1, 6)', 'a random whole number from 1 to 6'],
      ['mouseX()  mouseY()', 'where the mouse is in the level'],
      ['time()', 'seconds since the level started'],
    ]],
  ];

  const WHEN_BY = {}, DO_BY = {}, POWER_BY = {};
  WHEN.forEach(d => { WHEN_BY[d.type] = d; });
  DO.forEach(d => { DO_BY[d.type] = d; });
  POWERS.forEach(d => { POWER_BY[d.type] = d; });

  function soundName(key, project) {
    if (key && String(key).startsWith('s:')) { const s = project && project.sounds && project.sounds[key.slice(2)]; return s ? s.name : '(missing sound)'; }
    return key == null ? '' : String(key);
  }

  function context(project) {
    const things = {}, levels = {};
    (project.things || []).forEach(t => { things[t.id] = t.name; if (t.group) things['g:' + t.group] = '👥 ' + t.group; });
    (project.levels || []).forEach(l => { levels[l.id] = l.name; });
    return {
      thing: id => q(String(id || '').startsWith('g:') ? '@' + String(id).slice(2) : things[id] != null ? things[id] : '(missing thing)'),
      level: id => q(levels[id] != null ? levels[id] : '(missing level)'),
      thingName: id => things[id] != null ? things[id] : '(missing thing)',
      levelName: id => levels[id] != null ? levels[id] : '(missing level)',
      art: key => q(window.GS_ART ? window.GS_ART.name(key, project) : key),
      artName: key => window.GS_ART ? window.GS_ART.name(key, project) : key,
      sound: key => q(soundName(key, project)),
      soundName: key => soundName(key, project),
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
      if ((p.t === 'sound' || p.t === 'music') && v != null) return wrap(ctx.soundName(v), p);
      if (p.t === 'op') { const o = OPS.find(x => x[0] === v); return wrap(o ? o[1] : v, p); }
      if (p.t === 'text') return wrap('"' + (v == null ? '' : v) + '"', p);
      return wrap(v == null || v === '' ? '?' : String(v), p);
    });
  }

  function describe(rule, ctx) {
    if (rule.code != null) return 'my own code';
    // "When the level starts" (not "When The level starts"); a thing's own name keeps its capital.
    const w = (rule.when || []).map(s => { const d = WHEN_BY[s.type]; if (!d) return '?'; const t = sentence(d, s, ctx); return d.label[0] === '{' ? t : t[0].toLowerCase() + t.slice(1); });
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

  window.GS_CAT = { KEYS, OPS, SOUNDS, SOUND_GROUPS, MUSIC, EFFECTS, EDGES, WHEN, DO, POWERS, POWER_CATS, API, WHEN_BY, DO_BY, POWER_BY, context, sentence, describe, compile, newStep, newPower, soundName };
})();
