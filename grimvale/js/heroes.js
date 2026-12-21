/* Grimvale: the heroes. Every hero is an original character who stands for one kind of video game.
   To change a hero, change its numbers here. To add one, copy a block and give it a new id.

   weapon / alt:  kind 'hit' (instant bullet), 'proj' (flying shot), 'melee' (swing), 'beam' (healing beam)
     dmg, rate (seconds between shots), ammo (0 = never runs out), reload, spread, pellets, range, fall [start, end] (damage drops to half),
     speed, grav, splash (radius), splashDmg, heal (heals friends it hits), crit (headshot multiplier), color
   a1 (Shift), a2 (E), ult (Q):  name, cd, text, do: which power (see ABILITIES in sim.js), plus that power's numbers
     ai: when a computer player uses it ('engage', 'escape', 'heal', 'combat', 'travel') */
(function () {
  'use strict';
  const GC = window.GC = window.GC || {};
  /* power pictures made so far (art/icons/<hero>_<slot>.webp). A power that is not listed still shows its emoji. */
  const ICONS = { brickjaw: 'a1 a2 ult', bulwark: 'a1 a2 ult', blitz: 'a1 a2 ult', vex: 'a1', calloway: 'alt a1 a2 ult', tempo: 'a1 a2 ult', quill: 'a2' };
  GC.icon = (h, slot) => (ICONS[h.id] || '').split(' ').indexOf(slot) >= 0 ? '<img class="aico" src="art/icons/' + h.id + '_' + slot + '.webp?v=1" alt="">' : (h[slot] || {}).icon || '';
  GC.ROLES = { tank: { name: 'Tank', color: '#5aa9ff', text: 'Big health. Goes in first and makes space.' }, damage: { name: 'Damage', color: '#ff6b5a', text: 'Knocks out the other team.' }, support: { name: 'Support', color: '#59e08a', text: 'Heals and powers up the team.' } };

  GC.HEROES = [
    /* ---------------- TANKS ---------------- */
    {
      id: 'brickjaw', name: 'Brickjaw', role: 'tank', genre: 'Arcade brawler', icon: '🥊', hp: 520, speed: 5.2, scale: 1.22,
      blurb: 'A side-scrolling street brawler who never met a wall he could not walk through.',
      look: { skin: 0xc98f62, main: 0xb5342a, accent: 0xf2c14e, dark: 0x2b2b33, hat: 'mohawk', gun: 'shotgun' },
      weapon: { name: 'Knuckle Blaster', kind: 'hit', dmg: 7, pellets: 8, rate: .75, ammo: 6, reload: 1.6, spread: .085, range: 24, fall: [6, 16], color: 0xffc04d, text: 'Short range blast. Get close.' },
      a1: { name: 'Shoulder Rush', icon: '💥', cd: 7, do: 'dash', speed: 17, dur: .55, dmg: 50, knock: 10, ai: 'engage', aiR: 10, text: 'Charge forward and knock enemies away.' },
      a2: { name: 'Tough It Out', icon: '😤', cd: 10, do: 'buff', dur: 3.5, fx: { dr: .5 }, ai: 'escape', text: 'Take half damage for a few seconds.' },
      ult: { name: 'Screen Shaker', icon: '🌋', do: 'wave', r: 9, dmg: 80, stun: 1.6, knock: 6, up: 7, color: 0xffc04d, aiR: 8, text: 'Slam the ground. Everyone near you is stunned.' }
    },
    {
      id: 'bulwark', name: 'Dame Bulwark', role: 'tank', genre: 'Fantasy RPG', icon: '🛡️', hp: 500, speed: 5.0, scale: 1.2,
      blurb: 'A knight from a sword and sorcery quest. Her party always walks behind her.',
      look: { skin: 0xe8b98f, main: 0x9aa6b8, accent: 0x3559c7, dark: 0x4a5266, hat: 'helm', gun: 'hammer' },
      weapon: { name: 'Oathblade', kind: 'melee', dmg: 70, rate: .8, range: 3.6, arc: 1.0, color: 0xcfd8ff, text: 'A wide swing that hits everyone in front of you.' },
      a1: { name: 'Tower Shield', icon: '🛡️', cd: 11, do: 'barrier', follow: true, hp: 700, dur: 6, w: 5.5, h: 3.4, color: 0x6fa8ff, ai: 'combat', text: 'A big shield moves with you and blocks enemy shots.' },
      a2: { name: 'Shield Bash', icon: '⚔️', cd: 7, do: 'dash', speed: 16, dur: .32, dmg: 40, stun: .8, ai: 'engage', aiR: 6, text: 'Lunge forward. The first enemies you hit are stunned.' },
      ult: { name: 'Royal Rally', icon: '👑', do: 'buff', target: 'allies', r: 14, shield: 150, dur: 8, fx: { dr: .3 }, color: 0x6fa8ff, text: 'Your whole team near you gets extra health and armor.' }
    },
    {
      id: 'hex9', name: 'Hex-9', role: 'tank', genre: 'Mech battler', icon: '🤖', hp: 550, speed: 4.8, scale: 1.3,
      blurb: 'A walking battle machine with a very small, very loud pilot inside.',
      look: { skin: 0x7fd6e8, main: 0x6c7a3a, accent: 0xff8a2a, dark: 0x33382a, hat: 'antenna', gun: 'cannons' },
      weapon: { name: 'Twin Autocannons', kind: 'hit', dmg: 9, rate: .09, ammo: 80, reload: 2.2, spread: .035, range: 60, fall: [15, 35], color: 0xffa64d, text: 'A steady stream of shots.' },
      a1: { name: 'Jump Jets', icon: '🚀', cd: 7, do: 'leap', up: 11, fwd: 10, slam: 30, slamR: 4, ai: 'travel', text: 'Fly up and forward. Land on enemies to hurt them.' },
      a2: { name: 'Micro Missiles', icon: '🎇', cd: 9, do: 'volley', n: 6, gap: .1, proj: { dmg: 16, speed: 34, splash: 2.6, splashDmg: 14, color: 0xff8a2a, size: .22 }, ai: 'combat', text: 'Fire six small rockets.' },
      ult: { name: 'Full Burst', icon: '🔥', do: 'buff', dur: 6, fx: { rate: 1.7, dr: .3, noammo: 1 }, color: 0xff8a2a, text: 'Fire much faster and never reload for 6 seconds.' }
    },
    {
      id: 'kerplunk', name: 'Kerplunk', role: 'tank', genre: 'Platformer', icon: '🐸', hp: 480, speed: 5.6, scale: 1.18, jump: 9.2,
      blurb: 'A cheerful frog from a jump-and-run game. Stomping on things is how he says hello.',
      look: { skin: 0x58c452, main: 0x58c452, accent: 0xffe34d, dark: 0x2c7a3a, hat: 'frog', gun: 'launcher' },
      weapon: { name: 'Bubble Spit', kind: 'proj', dmg: 32, rate: .42, ammo: 12, reload: 1.5, speed: 30, grav: 6, splash: 1.8, splashDmg: 16, size: .3, color: 0x8ff0ff, text: 'Lobs bubbles that pop on hit.' },
      a1: { name: 'Belly Flop', icon: '⬇️', cd: 7, do: 'leap', up: 12, fwd: 8, slam: 70, slamR: 5.5, knock: 7, ai: 'engage', aiR: 12, text: 'Leap high and stomp where you land.' },
      a2: { name: 'Tongue Snatch', icon: '👅', cd: 9, do: 'hook', range: 20, dmg: 20, color: 0xff7aa8, ai: 'combat', text: 'Pull an enemy right up to you.' },
      ult: { name: 'Power-Up', icon: '⭐', do: 'buff', dur: 8, heal: 250, shield: 250, fx: { dmg: 1.4, speed: 1.25, big: 1 }, color: 0xffe34d, text: 'Grow huge: more health, more damage, more speed.' }
    },
    {
      id: 'tundra', name: 'Tundra', role: 'tank', genre: 'Survival crafting', icon: '🪓', hp: 470, speed: 5.0, scale: 1.2,
      blurb: 'She punched a tree on day one and has been building forts ever since.',
      look: { skin: 0xd9a57a, main: 0x8a5a33, accent: 0x4fb3d9, dark: 0x4a3524, hat: 'hardhat', gun: 'rifle' },
      weapon: { name: 'Rivet Gun', kind: 'proj', dmg: 24, rate: .22, ammo: 30, reload: 1.7, speed: 58, spread: .01, size: .12, color: 0xd9e4ea, text: 'Fast metal rivets.' },
      a1: { name: 'Quick Wall', icon: '🧱', cd: 10, do: 'wall', hp: 500, dur: 6, w: 6, h: 3.6, dist: 6, ai: 'escape', text: 'Build a wall in front of you. Nobody gets through.' },
      a2: { name: 'Campfire', icon: '🏕️', cd: 14, do: 'zone', at: 'self', r: 5, dur: 6, heal: 30, color: 0xffa64d, ai: 'heal', text: 'A fire that heals you and friends who stand by it.' },
      ult: { name: 'Stronghold', icon: '🏰', do: 'dome', r: 7, hp: 1200, dur: 9, color: 0x4fb3d9, text: 'A big dome. Enemy shots cannot get in.' }
    },
    {
      id: 'blitz', name: 'Blitz', role: 'tank', genre: 'Sports game', icon: '🏈', hp: 500, speed: 5.5, scale: 1.22,
      blurb: 'Most valuable player five seasons running. Treats every doorway like a goal line.',
      look: { skin: 0x8a5a3c, main: 0x1f8a4c, accent: 0xffffff, dark: 0x14324a, hat: 'helm', gun: 'launcher' },
      weapon: { name: 'Ball Cannon', kind: 'proj', dmg: 45, rate: .6, ammo: 8, reload: 1.6, speed: 46, grav: 3, size: .22, color: 0xb5642a, text: 'Fires hard, heavy balls.' },
      a1: { name: 'Tackle', icon: '🏃', cd: 7, do: 'dash', speed: 18, dur: .4, dmg: 45, stun: 1, ai: 'engage', aiR: 8, text: 'Charge forward. Enemies you hit are stunned.' },
      a2: { name: 'Huddle Up', icon: '🤝', cd: 11, do: 'buff', target: 'allies', r: 9, shield: 80, dur: 4, fx: { dr: .25 }, color: 0x1f8a4c, ai: 'combat', text: 'You and friends near you get extra health and armor.' },
      ult: { name: 'Stampede', icon: '🏆', do: 'buff', target: 'allies', r: 14, dur: 7, fx: { speed: 1.5, dmg: 1.2, dr: .3 }, color: 0x1f8a4c, text: 'Your whole team near you runs faster, hits harder and takes less damage.' }
    },
    {
      id: 'lanternjack', name: 'Lanternjack', role: 'tank', genre: 'Spooky adventure', icon: '🎃', hp: 480, speed: 5.1, scale: 1.24,
      blurb: 'A pumpkin-headed scarecrow from a haunted farm. More friendly than he looks, unless you are on the other team.',
      look: { skin: 0xf08a24, main: 0x5a4632, accent: 0xffd34d, dark: 0x2e2a36, hat: 'straw', gun: 'scythe' },
      weapon: { name: 'Harvest Scythe', kind: 'melee', dmg: 60, rate: .7, range: 4, arc: 1.1, color: 0xffd34d, text: 'A long, wide swing.' },
      a1: { name: 'Vine Hook', icon: '🪝', cd: 9, do: 'hook', range: 18, dmg: 25, color: 0x6fae3a, ai: 'combat', text: 'Pull an enemy right up to you.' },
      a2: { name: 'Gloom Patch', icon: '🌫️', cd: 11, do: 'zone', at: 'self', r: 6, dur: 5, slow: .6, dmgs: 14, color: 0x7a4dff, ai: 'combat', text: 'Fog around you slows and hurts enemies.' },
      ult: { name: 'Midnight Harvest', icon: '🌙', do: 'zone', at: 'self', r: 11, dur: 8, dmgs: 30, slow: .55, heal: 25, color: 0xff8a24, text: 'A big haunted field: enemies in it are hurt and slowed, friends heal.' }
    },
    /* ---------------- DAMAGE ---------------- */
    {
      id: 'vex', name: 'Vex', role: 'damage', genre: 'Sci-fi shooter', icon: '🔫', hp: 225, speed: 5.6, scale: 1,
      blurb: 'A space trooper who has cleared more alien corridors than anyone can count.',
      look: { skin: 0x8a6a52, main: 0x2f6f5e, accent: 0x7dffb0, dark: 0x1e2e2a, hat: 'visor', gun: 'rifle' },
      weapon: { name: 'Pulse Rifle', kind: 'hit', dmg: 17, rate: .1, ammo: 30, reload: 1.5, spread: .018, range: 70, fall: [25, 45], crit: 2, color: 0x7dffb0, text: 'Accurate automatic rifle. Aim for the head.' },
      a1: { name: 'Sprint', icon: '🏃', cd: 6, do: 'buff', dur: 3.5, fx: { speed: 1.6 }, ai: 'travel', text: 'Run much faster.' },
      a2: { name: 'Frag', icon: '💣', cd: 8, do: 'throw', proj: { dmg: 0, speed: 22, grav: 18, splash: 4.5, splashDmg: 110, size: .22, color: 0x7dffb0 }, ai: 'combat', text: 'Toss a grenade that explodes when it lands.' },
      ult: { name: 'Smart Lock', icon: '🎯', do: 'buff', dur: 6, fx: { lock: 1, noammo: 1 }, color: 0x7dffb0, text: 'Your shots find the nearest enemy you can see.' }
    },
    {
      id: 'kiro', name: 'Kiro', role: 'damage', genre: 'Ninja action', icon: '🥷', hp: 200, speed: 6.2, scale: .96, jumps: 2,
      blurb: 'Fast, quiet and gone before the screen stops flashing. Jumps twice.',
      look: { skin: 0xe2b48c, main: 0x30304a, accent: 0xd43f6a, dark: 0x1b1b2a, hat: 'hood', gun: 'stars' },
      weapon: { name: 'Star Fan', kind: 'proj', dmg: 22, pellets: 3, rate: .5, ammo: 8, reload: 1.2, speed: 62, spread: .05, size: .13, crit: 1.5, color: 0xe8e8ff, text: 'Throws three stars at once.' },
      a1: { name: 'Shadow Step', icon: '💨', cd: 5, do: 'dash', speed: 26, dur: .2, dmg: 30, ai: 'engage', aiR: 9, text: 'Zip forward through enemies and cut them.' },
      a2: { name: 'Smoke Bomb', icon: '🌫️', cd: 12, do: 'buff', dur: 4, fx: { invis: 1, speed: 1.3 }, ai: 'escape', text: 'Turn invisible until you attack.' },
      ult: { name: 'Thousand Cuts', icon: '🗡️', do: 'buff', dur: 7, fx: { ultw: 1, speed: 1.4 }, color: 0xd43f6a, text: 'Draw your blade: fast, strong slashes up close.',
        weapon: { name: 'Blade', kind: 'melee', dmg: 55, rate: .28, range: 4.2, arc: 1.1, color: 0xd43f6a } }
    },
    {
      id: 'calloway', name: 'Calloway', role: 'damage', genre: 'Western', icon: '🤠', hp: 225, speed: 5.5, scale: 1,
      blurb: 'A dusty trail gunslinger. Six shots, and every one of them counts.',
      look: { skin: 0xb98a63, main: 0x7a4b2a, accent: 0xc9302c, dark: 0x3a2617, hat: 'cowboy', gun: 'pistol' },
      weapon: { name: 'Six-Shooter', kind: 'hit', dmg: 62, rate: .5, ammo: 6, reload: 1.4, spread: .004, range: 70, fall: [20, 40], crit: 2, color: 0xffe2a0, text: 'Slow, strong and exact.' },
      alt: { name: 'Fan the Hammer', kind: 'hit', dmg: 45, rate: .13, spread: .075, range: 40, fall: [8, 20], color: 0xffe2a0, text: 'Right click: empty the gun fast, but less exact.' },
      a1: { name: 'Tumble', icon: '🤸', cd: 6, do: 'dash', speed: 14, dur: .35, reload: true, move: true, ai: 'escape', text: 'Roll the way you are moving. Your gun reloads.' },
      a2: { name: 'Flash Powder', icon: '✨', cd: 10, do: 'throw', proj: { dmg: 0, speed: 26, grav: 14, splash: 4, splashDmg: 20, stun: .9, size: .18, color: 0xffffff }, ai: 'combat', text: 'A bright pop that stuns enemies.' },
      ult: { name: 'Dead Aim', icon: '☀️', do: 'buff', dur: 5, fx: { dmg: 1.8, noammo: 1 }, color: 0xffe2a0, text: 'Much stronger shots and no reloading for 5 seconds.' }
    },
    {
      id: 'pyra', name: 'Pyra Lux', role: 'damage', genre: 'Spell caster RPG', icon: '🔥', hp: 200, speed: 5.4, scale: .98,
      blurb: 'Top of her class at wizard school, mostly because the school burned down.',
      look: { skin: 0xf0c9a8, main: 0x6b2fa3, accent: 0xff7a1a, dark: 0x3d1b5e, hat: 'wizard', gun: 'staff' },
      weapon: { name: 'Ember Bolt', kind: 'proj', dmg: 40, rate: .55, ammo: 0, speed: 38, splash: 2.2, splashDmg: 20, size: .24, color: 0xff7a1a, text: 'Fire bolts that burst. Never runs out.' },
      a1: { name: 'Blink', icon: '🌀', cd: 6, do: 'blink', dist: 12, ai: 'escape', text: 'Teleport forward.' },
      a2: { name: 'Frost Ring', icon: '❄️', cd: 10, do: 'wave', r: 7, dmg: 40, slow: .5, slowT: 2.5, color: 0x9fe8ff, ai: 'engage', aiR: 6, text: 'Freeze the air around you. Enemies are slowed.' },
      ult: { name: 'Meteor', icon: '☄️', do: 'strike', range: 45, delay: 1.4, r: 8, dmg: 300, color: 0xff7a1a, text: 'Call a meteor down where you aim.' }
    },
    {
      id: 'rosa', name: 'Rosa Redline', role: 'damage', genre: 'Racing', icon: '🏎️', hp: 225, speed: 5.9, scale: 1,
      blurb: 'A champion driver who left her car at the start line and kept the speed.',
      look: { skin: 0xc68a5f, main: 0xd42a2a, accent: 0xffffff, dark: 0x222226, hat: 'cap', gun: 'smg' },
      weapon: { name: 'Nitro SMGs', kind: 'hit', dmg: 9, rate: .06, ammo: 40, reload: 1.3, spread: .04, range: 45, fall: [10, 25], color: 0xff5a5a, text: 'Very fast fire. Best up close.' },
      a1: { name: 'Nitro Boost', icon: '⏩', cd: 6, do: 'buff', dur: 2.5, fx: { speed: 1.9 }, ai: 'travel', text: 'A burst of top speed.' },
      a2: { name: 'Oil Slick', icon: '🛢️', cd: 10, do: 'zone', at: 'aim', range: 14, r: 4.5, dur: 6, slow: .5, dmgs: 12, color: 0x2b2b33, ai: 'combat', text: 'A puddle that slows and hurts enemies.' },
      ult: { name: 'Burnout', icon: '🏁', do: 'buff', dur: 6, fx: { speed: 1.7, trail: 1 }, color: 0xff5a2a, text: 'Race around and leave a trail of fire behind you.' }
    },
    {
      id: 'jab', name: 'Jab', role: 'damage', genre: 'Fighting game', icon: '🥋', hp: 250, speed: 6.0, scale: 1,
      blurb: 'A tournament champion who has never lost a round. She does not need a gun.',
      look: { skin: 0xc98f62, main: 0xf2f2f2, accent: 0xe03a3a, dark: 0x23232b, hat: 'none', gun: 'gloves' },
      weapon: { name: 'One-Two', kind: 'melee', dmg: 34, rate: .3, range: 3.2, arc: .9, color: 0xe03a3a, text: 'Very fast punches. Get close.' },
      a1: { name: 'Dash Punch', icon: '👊', cd: 5, do: 'dash', speed: 22, dur: .25, dmg: 40, ai: 'engage', aiR: 10, text: 'Fly forward fist first.' },
      a2: { name: 'Rising Upper', icon: '⬆️', cd: 8, do: 'wave', r: 4.5, cone: 1.0, dmg: 45, knock: 3, up: 10, color: 0xe03a3a, ai: 'engage', aiR: 4, text: 'Launch the enemies in front of you into the air.' },
      ult: { name: 'Final Round', icon: '🔔', do: 'buff', dur: 7, heal: 100, fx: { rate: 1.6, speed: 1.35, dr: .4 }, color: 0xe03a3a, text: 'Punch faster, run faster and take much less damage.' }
    },
    {
      id: 'marlow', name: 'Marlow', role: 'damage', genre: 'Stealth game', icon: '🕶️', hp: 200, speed: 5.5, scale: 1,
      blurb: 'Nobody has ever seen him finish a mission. That is how he knows he did it right.',
      look: { skin: 0xd8b08c, main: 0x3a4250, accent: 0x58e0ff, dark: 0x1c2028, hat: 'visor', gun: 'sniper' },
      weapon: { name: 'Quiet Rifle', kind: 'hit', dmg: 95, rate: 1.0, ammo: 5, reload: 1.8, spread: .001, range: 90, crit: 2, color: 0x58e0ff, text: 'One slow, strong shot. Aim for the head.' },
      alt: { name: 'Sidearm', kind: 'hit', dmg: 16, rate: .14, spread: .03, range: 40, fall: [10, 25], color: 0x58e0ff, text: 'Right click: a quick pistol for close calls.' },
      a1: { name: 'Cloak', icon: '👻', cd: 12, do: 'buff', dur: 5, fx: { invis: 1, speed: 1.2 }, ai: 'escape', text: 'Turn invisible until you attack.' },
      a2: { name: 'Grapple', icon: '🧗', cd: 8, do: 'leap', up: 9, fwd: 13, ai: 'travel', text: 'Swing up and forward.' },
      ult: { name: 'Rail Shot', icon: '⚡', do: 'line', range: 60, w: 2.4, dmg: 280, heal: 0, color: 0x58e0ff, text: 'One huge shot that goes through every enemy in a line.' }
    },
    /* ---------------- SUPPORT ---------------- */
    {
      id: 'mend', name: 'Sister Mend', role: 'support', genre: 'Party healer', icon: '✨', hp: 200, speed: 5.5, scale: .98,
      blurb: 'The healer every adventuring party forgets to thank.',
      look: { skin: 0xf2d0b0, main: 0xf4f1e6, accent: 0xe6b422, dark: 0x8a7f66, hat: 'halo', gun: 'staff' },
      weapon: { name: 'Mending Staff', kind: 'beam', heal: 55, range: 17, color: 0xffe680, text: 'Hold to heal the friend you are looking at.' },
      alt: { name: 'Smite', kind: 'proj', dmg: 20, rate: .3, speed: 46, size: .16, color: 0xffe680, text: 'Right click: bolts of light.' },
      a1: { name: 'Guardian Leap', icon: '🕊️', cd: 5, do: 'dash', speed: 20, dur: .4, fly: true, ai: 'escape', text: 'Fly quickly the way you are looking.' },
      a2: { name: 'Blessing', icon: '💛', cd: 10, do: 'buff', target: 'allies', r: 9, heal: 70, dur: 3, fx: { dr: .35 }, color: 0xffe680, ai: 'heal', text: 'Heal and protect friends near you.' },
      ult: { name: 'Miracle', icon: '🌟', do: 'buff', target: 'allies', r: 14, heal: 400, dur: 1.5, fx: { invuln: 1 }, color: 0xffe680, text: 'A huge heal. Friends near you cannot be hurt for a moment.' }
    },
    {
      id: 'tempo', name: 'DJ Tempo', role: 'support', genre: 'Rhythm game', icon: '🎧', hp: 200, speed: 5.8, scale: 1,
      blurb: 'Hits every note. Friends near the music slowly heal.',
      look: { skin: 0x7a5236, main: 0x18b8a6, accent: 0xff4fd8, dark: 0x16323a, hat: 'headphones', gun: 'blaster' },
      aura: { r: 9, heal: 14 },
      weapon: { name: 'Beat Blaster', kind: 'proj', dmg: 18, rate: .16, ammo: 20, reload: 1.3, speed: 52, size: .16, color: 0xff4fd8, text: 'Quick sound shots. Friends near you heal on their own.' },
      a1: { name: 'Tempo Up', icon: '🎵', cd: 9, do: 'buff', target: 'allies', r: 10, dur: 3.5, fx: { speed: 1.45 }, color: 0x18b8a6, ai: 'travel', text: 'You and friends near you run faster.' },
      a2: { name: 'Bass Kick', icon: '🔊', cd: 7, do: 'wave', r: 7, cone: .9, dmg: 30, knock: 13, up: 4, color: 0xff4fd8, ai: 'engage', aiR: 6, text: 'A blast of sound pushes enemies back.' },
      ult: { name: 'Grand Finale', icon: '🎆', do: 'buff', target: 'allies', r: 14, shield: 200, dur: 7, fx: { dmg: 1.25 }, color: 0xff4fd8, text: 'Friends near you get extra health and hit harder.' }
    },
    {
      id: 'sprocket', name: 'Sprocket', role: 'support', genre: 'Puzzle game', icon: '🧩', hp: 200, speed: 5.4, scale: .95,
      blurb: 'A tidy little robot who believes every problem is a block in the wrong place.',
      look: { skin: 0xdfe6ee, main: 0x3b82d6, accent: 0xffc93c, dark: 0x27425f, hat: 'antenna', gun: 'launcher' },
      weapon: { name: 'Block Launcher', kind: 'proj', dmg: 30, heal: 38, rate: .5, ammo: 10, reload: 1.4, speed: 44, splash: 1.6, splashDmg: 12, size: .24, box: 1, color: 0xffc93c, text: 'Blocks hurt enemies and heal friends.' },
      a1: { name: 'Bubble Shield', icon: '🫧', cd: 8, do: 'buff', target: 'ally1', r: 16, shield: 120, dur: 5, fx: {}, color: 0x8fd0ff, ai: 'heal', text: 'Give extra health to the friend you look at (or yourself).' },
      a2: { name: 'Slow Field', icon: '⏳', cd: 11, do: 'zone', at: 'aim', range: 16, r: 5, dur: 4, slow: .5, color: 0x8fd0ff, ai: 'combat', text: 'A field that slows enemies.' },
      ult: { name: 'Line Clear', icon: '📏', do: 'line', range: 40, w: 3, dmg: 180, heal: 250, color: 0xffc93c, text: 'A long beam: hurts every enemy and heals every friend in the line.' }
    },
    {
      id: 'juniper', name: 'Juniper', role: 'support', genre: 'Farming sim', icon: '🌱', hp: 210, speed: 5.5, scale: 1,
      blurb: 'Left a quiet farm with a pocket full of seeds. Things grow where she walks.',
      look: { skin: 0xe6b88a, main: 0x3f7fbf, accent: 0x7ac74f, dark: 0x6b4a2b, hat: 'straw', gun: 'pistol' },
      weapon: { name: 'Seed Slinger', kind: 'proj', dmg: 16, heal: 22, rate: .18, ammo: 24, reload: 1.4, speed: 52, size: .13, color: 0x9be36b, text: 'Seeds hurt enemies and heal friends.' },
      a1: { name: 'Healing Sprout', icon: '🌷', cd: 13, do: 'deploy', kind: 'sprout', hp: 150, dur: 14, r: 7, heal: 28, ai: 'heal', text: 'Plant a flower that heals friends near it.' },
      a2: { name: 'Bramble Snare', icon: '🌿', cd: 10, do: 'throw', proj: { dmg: 30, speed: 34, grav: 8, size: .2, color: 0x4f9a3a, zone: { r: 3, dur: 2.5, root: 1, color: 0x4f9a3a } }, ai: 'combat', text: 'Vines hold enemies in place.' },
      ult: { name: 'Harvest Moon', icon: '🌕', do: 'zone', at: 'self', r: 12, dur: 8, heal: 60, slow: .6, color: 0x9be36b, text: 'A big garden heals friends and slows enemies.' }
    },
    {
      id: 'quill', name: 'Captain Quill', role: 'support', genre: 'Strategy game', icon: '🚩', hp: 225, speed: 5.4, scale: 1,
      blurb: 'Used to move little units around a map. Now she is one of them.',
      look: { skin: 0xd8a47c, main: 0x23406e, accent: 0xe8c14a, dark: 0x15243d, hat: 'plume', gun: 'pistol' },
      weapon: { name: 'Signal Pistol', kind: 'hit', dmg: 34, rate: .32, ammo: 12, reload: 1.3, spread: .006, range: 70, fall: [25, 45], crit: 2, color: 0xe8c14a, text: 'A careful, steady pistol.' },
      a1: { name: 'Battle Standard', icon: '🚩', cd: 12, do: 'zone', at: 'self', r: 7, dur: 7, heal: 15, boost: 1.25, color: 0xe8c14a, ai: 'combat', text: 'Plant a flag. Friends near it heal and hit harder.' },
      a2: { name: 'Field Rations', icon: '🍞', cd: 10, do: 'buff', target: 'allies', r: 9, heal: 80, dur: .1, fx: {}, color: 0xe8c14a, ai: 'heal', text: 'A quick heal for you and friends near you.' },
      ult: { name: 'Reinforcements', icon: '🪖', do: 'deploy', kind: 'turret', n: 2, hp: 250, dur: 12, range: 24, dmg: 9, rate: .25, text: 'Call in two turrets that shoot enemies.' }
    },
    {
      id: 'saffron', name: 'Chef Saffron', role: 'support', genre: 'Cooking game', icon: '🍲', hp: 200, speed: 5.5, scale: 1,
      blurb: 'Ran the busiest kitchen in town with a timer ticking. A battlefield is quieter.',
      look: { skin: 0xa8734a, main: 0xf4f1e6, accent: 0xff7a2a, dark: 0x3a3a44, hat: 'none', gun: 'ladle' },
      weapon: { name: 'Soup Ladle', kind: 'proj', dmg: 20, heal: 30, rate: .28, ammo: 14, reload: 1.4, speed: 40, grav: 5, size: .18, color: 0xff9a3a, text: 'Flings hot soup. It hurts enemies and heals friends.' },
      a1: { name: 'Hot Sauce', icon: '🌶️', cd: 9, do: 'buff', target: 'ally1', r: 16, heal: 40, dur: 5, fx: { dmg: 1.3 }, color: 0xff5a2a, ai: 'heal', text: 'The friend you look at (or you) heals a little and hits harder.' },
      a2: { name: 'Pepper Cloud', icon: '💨', cd: 10, do: 'throw', proj: { dmg: 15, speed: 30, grav: 10, size: .2, color: 0x8a8a8a, zone: { r: 4, dur: 4, slow: .5, dmgs: 10, color: 0x8a8a8a } }, ai: 'combat', text: 'A cloud of pepper slows and hurts enemies.' },
      ult: { name: 'Grand Banquet', icon: '🍽️', do: 'buff', target: 'allies', r: 14, heal: 200, shield: 150, dur: 8, fx: { speed: 1.2 }, color: 0xff9a3a, text: 'A feast: a big heal, extra health and a little speed for friends near you.' }
    },
    {
      id: 'pip', name: 'Pip', role: 'support', genre: 'Creature collector', icon: '🐾', hp: 200, speed: 5.7, scale: .94,
      blurb: 'Set out at ten years old to befriend every creature in the tall grass. Still counting.',
      look: { skin: 0xf0c9a8, main: 0xe8483a, accent: 0xffd34d, dark: 0x2a4a8a, hat: 'cap', gun: 'blaster' },
      weapon: { name: 'Treat Tosser', kind: 'proj', dmg: 17, heal: 24, rate: .2, ammo: 20, reload: 1.3, speed: 55, size: .14, color: 0xffd34d, text: 'Treats hurt enemies and heal friends.' },
      a1: { name: 'Guard Buddy', icon: '🐶', cd: 14, do: 'deploy', kind: 'turret', hp: 180, dur: 12, range: 22, dmg: 7, rate: .25, ai: 'combat', text: 'Send out a little helper that shoots enemies.' },
      a2: { name: 'Berry Toss', icon: '🍓', cd: 8, do: 'buff', target: 'ally1', r: 18, heal: 90, dur: .1, fx: {}, color: 0xff5a8a, ai: 'heal', text: 'A quick heal for the friend you look at (or you).' },
      ult: { name: 'Best Friends', icon: '💞', do: 'buff', target: 'allies', r: 14, heal: 150, dur: 7, fx: { dmg: 1.3, speed: 1.2 }, color: 0xffd34d, text: 'Friends near you heal, hit harder and run faster.' }
    }
  ];
  GC.HEROES.forEach((h, i) => { h.i = i; h.r = .42 * h.scale; h.h = 1.8 * h.scale; h.eye = h.h - .22; });

  /* ---------------- how a hero looks: built from boxes ---------------- */
  const mats = {};
  const mat = c => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color: c }));
  const geo = new THREE.BoxGeometry(1, 1, 1);
  function box(parent, w, h, d, c, x, y, z) { const m = new THREE.Mesh(geo, mat(c)); m.scale.set(w, h, d); m.position.set(x || 0, y || 0, z || 0); parent.add(m); return m; }
  GC.box = box;

  /* ---------------- models made in Blender (blender/build_models.py). Until one has loaded, the box version below is used. ---------------- */
  GC.models = {}; GC.modelsLoaded = 0;
  const MAINM = new THREE.MeshLambertMaterial({ vertexColors: true }), GLOWM = new THREE.MeshBasicMaterial({ vertexColors: true });
  const WEAPONS = ['bulwark', 'marlow', 'vex', 'hex9', 'kerplunk', 'blitz', 'tundra', 'mend', 'saffron', 'lanternjack'];   /* heroes with a textured weapon model */
  GC.loadModels = function () {
    if (!window.GLTFLoader || /[?&]boxes/.test(location.search)) return; const L = new window.GLTFLoader();
    GC.HEROES.map(h => h.id).concat(Object.keys(RIGS).map(k => k + '_gear'), WEAPONS.map(k => k + '_weapon'), ['bulwark_shield'], ['prop_cart', 'prop_turret', 'prop_sprout', 'prop_flag', 'prop_point', 'prop_pad', 'prop_medkit', 'prop_dummy']).forEach(n => L.load('models/' + n + '.glb?v=20', g => { g.scene.animations = g.animations; GC.models[n] = g.scene; GC.modelsLoaded++; }, undefined, () => { }));
  };
  function paint(o, team) { o.traverse(m => { if (m.isMesh) m.material = m.material.name === 'TEAM' ? mat(team) : m.material.name === 'GLOW' ? GLOWM : MAINM; }); return o; }
  /* a copy of a prop (cart, turret, sprout, flag, point, pad, medkit, dummy), or null if it has not loaded. `size` scales it
     (the files are about 1.9 across their longest side); `tint` (0 to 1) washes its texture with the team's color */
  const propMats = {};
  GC.prop = function (name, team, size, tint) {
    const src = GC.models['prop_' + name]; if (!src) return null; const o = src.clone(true); o.scale.setScalar(size || 1);
    o.traverse(m => { if (!m.isMesh) return; if (m.material.name === 'TEAM' || m.material.name === 'GLOW' || !m.material.map) { m.material = m.material.name === 'TEAM' ? mat(team) : m.material.name === 'GLOW' ? GLOWM : MAINM; return; } const k = name + (tint ? team + '|' + tint : ''); m.material = propMats[k] || (propMats[k] = new THREE.MeshLambertMaterial({ map: m.material.map, color: new THREE.Color(0xffffff).lerp(new THREE.Color(team), tint || 0), side: THREE.DoubleSide })); });
    return o;
  };
  /* a textured part (<id>_weapon.glb or <id>_shield.glb, made by blender/build_weapon.py), or null if there is none */
  function texPart(id, file, name) {
    const tex = GC.models[id + '_' + file]; if (!tex) return null; const o = tex.getObjectByName(name).clone(true), k = file + id;
    o.traverse(m => { if (m.isMesh) m.material = propMats[k] || (propMats[k] = new THREE.MeshLambertMaterial({ map: m.material.map, emissive: 0xffffff, emissiveMap: m.material.map, emissiveIntensity: .3, side: THREE.DoubleSide })); });   /* a little of its own light, so the side facing the player is not black */
    return o;
  }
  /* a hero's weapon: the textured model <id>_weapon.glb (made by blender/build_weapon.py) when there is one, else the built one */
  function modelGun(h) {
    const got = texPart(h.id, 'weapon', 'gun'); if (got) return got;   /* a little of its own light, so the side facing the player is not black */
    const src = GC.models[h.id + '_gear'] || GC.models[h.id], g = src && src.getObjectByName('gun'); return g ? paint(g.clone(true), 0xffffff) : null;
  }


  /* ---------------- heroes with a real skeleton (made by blender/build_rigged.py). The model has Walking and Running animations;
     standing still is one held frame of the walk. Gear (weapon, shield) comes from <id>_gear.glb and is fixed to a hand or arm bone.
     idle: which moment of the walk to stand in (0..1). hand / arm: bone names. hold: bones kept as they are when standing, so a shield or gun arm stays steady.
     aim: how far the weapon arm is raised (0 hangs down, about 1.35 points forward). wrot: how the weapon is turned in the hand (1.25 stands it upright).
     staff: a weapon carried upright like a staff, also in first person. gunHands: the guns are fixed to the ends of the arms in place of hands. support: a point on the weapon (in the weapon's own measures) that the left hand
     reaches for, so a long gun is held in both hands. bend: how much of the aim is done by the elbow, which brings the gun in to the body. stretch: makes the left arm that much longer so it can reach. ---------------- */
  const MX = n => 'mixamorig' + n, ARM_L = ['LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand'].map(MX), ARM_R = ['RightShoulder', 'RightArm', 'RightForeArm', 'RightHand'].map(MX);
  const RIG = o => Object.assign({ idle: .1, height: 1.86, aim: 1.35, hand: MX('RightHand'), arm: MX('RightArm'), spine: MX('Spine1'), hips: MX('Hips'), hold: ARM_R }, o);
  const RIGS = {
    bulwark: RIG({ aim: .25, wrot: .75, shieldArm: MX('LeftForeArm'), hold: ARM_L }),
    brickjaw: RIG({ height: 1.88 }),
    hex9: RIG({ height: 1.91, two: true, gunHands: true, hold: ARM_R.concat(ARM_L) }),
    kerplunk: RIG({ height: 1.89 }),
    blitz: RIG({ height: 1.87 }),
    lanternjack: RIG({ height: 1.89, aim: .25, wrot: 1.25 }),
    tundra: RIG({ height: 1.87 }),
    vex: RIG({ height: 1.87 }),
    kiro: RIG({ height: 1.87 }),
    calloway: RIG({ height: 1.87 }),
    jab: RIG({ height: 1.87, two: true, hold: ARM_R.concat(ARM_L) }),
    rosa: RIG({ height: 1.87 }),
    pyra: RIG({ height: 1.87 }),
    marlow: RIG({ height: 1.87, support: [0, -.03, -.11], bend: 1.15, stretch: 1.45, fp: { arm: .45, fore: .9 }, hold: ARM_R.concat(ARM_L) }), mend: RIG({ height: 1.87, aim: .25, wrot: 1.25, staff: true }), tempo: RIG({ height: 1.87 }), sprocket: RIG({ height: 1.87 }),
    juniper: RIG({ height: 1.87 }), quill: RIG({ height: 1.87 }), saffron: RIG({ height: 1.87, aim: .25, wrot: 1.25, staff: true }), pip: RIG({ height: 1.87 })
  };
  GC.RIGS = RIGS;
  GC.hasModel = id => !!GC.models[id] && (!RIGS[id] || !!GC.models[id + '_gear']);
  function cloneRig(src) {
    const map = new Map(), back = new Map(), c = src.clone(true);
    (function walk(a, b) { map.set(a, b); back.set(b, a); for (let i = 0; i < a.children.length; i++) walk(a.children[i], b.children[i]); })(src, c);
    c.traverse(n => { if (n.isSkinnedMesh) { const o = back.get(n); n.skeleton = new THREE.Skeleton(o.skeleton.bones.map(b => map.get(b)), o.skeleton.boneInverses); n.bind(n.skeleton, o.bindMatrix); n.frustumCulled = false; } });
    return c;
  }
  /* the model's own colors for blue; for red, the blue cloth is repainted red */
  const rigMats = {};
  function rigMat(id, src, red) {
    const k = id + (red ? 'r' : 'b'); if (rigMats[k]) return rigMats[k];
    let map = src.map;
    if (map && red && map.image) {
      const im = map.image, cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, cv.width, cv.height), a = d.data;
      for (let i = 0; i < a.length; i += 4) { const r = a[i], gg = a[i + 1], b = a[i + 2]; if (b > r * 1.3 && b > gg * 1.15) { a[i] = Math.min(255, b * 1.05); a[i + 1] = Math.min(r, gg) * .5; a[i + 2] = Math.min(r, gg) * .45; } }
      g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(cv); t.flipY = map.flipY; t.wrapS = map.wrapS; t.wrapT = map.wrapT; map = t;
    }
    if (map) map.encoding = THREE.LinearEncoding;
    return rigMats[k] = new THREE.MeshLambertMaterial({ map, color: map ? 0xffffff : 0xb4bcc8 });
  }
  const _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _v = new THREE.Vector3();
  /* turn a bone around an axis given in the world, whatever way the bone itself points */
  function turn(bone, axis, ang) { bone.parent.getWorldQuaternion(_p); _q.setFromAxisAngle(axis, ang); bone.quaternion.premultiply(_p.clone().invert().multiply(_q).multiply(_p)); }
  /* First person: the hero's own whole model, seen from its eyes. The head is shrunk away, the right arm is bent up in front
     and a melee weapon stands upright in the hand. */
  GC.FPV = { y: -.9, z: .1, arm: .95, fore: .4, in: .2, w: .72 };
  GC.buildFP = (h, team) => RIGS[h.id] && GC.hasModel(h.id) ? buildRig(h, team, true) : null;
  function buildRig(h, team, fp) {
    const R = RIGS[h.id], src = GC.models[h.id], gear = GC.models[h.id + '_gear'], red = team === 0xff5a4a;
    const g = new THREE.Group(), inner = cloneRig(src); g.add(inner); { const fp = inner.getObjectByName('fparm'); if (fp) fp.parent.remove(fp); } inner.rotation.y = Math.PI; inner.scale.setScalar(h.h * 1.04 / R.height);
    inner.traverse(n => { if (n.isSkinnedMesh) { n.material = rigMat(h.id, n.material, red); if (fp) n.frustumCulled = false; } });
    const bone = n => inner.getObjectByName(n), hand = bone(R.hand), arm = bone(R.arm), spine = bone(R.spine), sArm = bone(R.shieldArm);
    const mixer = new THREE.AnimationMixer(inner), clip = n => src.animations.find(c => c.name === n);
    const still = c => { c = c.clone(); for (const t of c.tracks) if (t.name === R.hips + '.position') for (let i = 0; i < t.values.length; i += 3) { t.values[i] = t.values[0]; t.values[i + 2] = t.values[2]; } return c; };   /* run on the spot */
    const wc = still(clip('Walking')), rc = still(clip('Running')), ic = wc.clone(); ic.name = 'Idle'; ic.uuid = THREE.MathUtils.generateUUID();
    const walk = mixer.clipAction(wc), run = mixer.clipAction(rc), idle = mixer.clipAction(ic);
    idle.play(); idle.timeScale = 0; idle.time = ic.duration * R.idle; walk.play(); run.play(); walk.setEffectiveWeight(0); run.setEffectiveWeight(0);
    mixer.update(0); g.updateMatrixWorld(true);
    const melee = h.weapon.kind === 'melee' || R.staff, fore = (fp || R.bend) && bone(MX('RightForeArm')), up = new THREE.Vector3(0, 1, 0);
    const grip = []; inner.traverse(b => { if (b.isBone && /RightHand(Index|Middle|Ring|Pinky)[123]/.test(b.name)) { b.rotation.z += R.curl || 1.1; grip.push(b.name); } });
    if (R.support) inner.traverse(b => { if (b.isBone && /LeftHand(Index|Middle|Ring|Pinky)[123]/.test(b.name)) { b.rotation.z -= .7; grip.push(b.name); } });   /* fingers closed on the grip */
    if (fp) { const hd = bone(MX('Neck')) || bone(MX('Head')); if (hd) { hd.scale.setScalar(.001); hd.position.multiplyScalar(-4); } }   /* head shrunk and tucked down into the chest, out of the camera's way */
    const held = (fp ? ARM_R.concat(R.hold || []) : R.hold || []).concat(grip).map(n => bone(n)).filter(Boolean).map(b => [b, b.quaternion.clone()]);
    /* put the gear in place while she stands, then let the bone carry it */
    const dummy = () => new THREE.Object3D(), weapon = GC.buildWeapon(h), k = h.scale;
    hand.getWorldPosition(_v); const off = R.gunHands ? 0 : 1; weapon.position.copy(_v).add(new THREE.Vector3(-.035 * k * off, -.095 * k * off, -.02 * k * off)); const F = Object.assign({}, GC.FPV, R.fp); weapon.rotation.x = fp ? (melee ? Math.PI / 2 - F.arm - F.fore : -F.arm - F.fore) : R.wrot || -1.2; weapon.scale.setScalar(fp ? k * GC.FPV.w : k); g.add(weapon); g.updateMatrixWorld(true); (R.gunHands ? hand.parent : hand).attach(weapon);
    const handL = R.two && bone(MX('LeftHand')), armL = R.two && bone(MX('LeftArm'));
    /* a long gun: the left hand reaches for a point under the barrel. Each turn swings one arm bone so the hand moves toward that point. */
    let reach = null;
    if (R.support) {
      const tgt = dummy(); tgt.position.fromArray(R.support); weapon.add(tgt); const chain = [bone(MX('LeftForeArm')), bone(MX('LeftArm'))], hl = bone(MX('LeftHand')); if (R.stretch) { chain[0].position.multiplyScalar(R.stretch); hl.position.multiplyScalar(R.stretch); }   /* a slightly longer arm, so the hand gets there */
      const a = new THREE.Vector3(), b = new THREE.Vector3(), t = new THREE.Vector3(), q = new THREE.Quaternion();
      reach = () => { spine.updateMatrixWorld(true); tgt.getWorldPosition(t); for (let i = 0; i < 6; i++) for (const c of chain) { c.getWorldPosition(_v); hl.getWorldPosition(a).sub(_v).normalize(); b.copy(t).sub(_v).normalize(); q.setFromUnitVectors(a, b); c.parent.getWorldQuaternion(_p); c.quaternion.premultiply(_p.clone().invert().multiply(q).multiply(_p)); c.updateMatrixWorld(true); } };
    }
    if (handL) { const w2 = GC.buildWeapon(h); handL.getWorldPosition(_v); w2.position.copy(_v).add(new THREE.Vector3(.035 * k * off, -.095 * k * off, -.02 * k * off)); w2.rotation.x = -1.2; w2.scale.setScalar(k); g.add(w2); g.updateMatrixWorld(true); (R.gunHands ? handL.parent : handL).attach(w2); }
    if (R.gunHands) { hand.scale.setScalar(.001); if (handL) handL.scale.setScalar(.001); }   /* the guns are the hands: they sit on the ends of the arms and the hands are shrunk away */
    const shT = texPart(h.id, 'shield', 'shield'), sh = shT || (gear && gear.getObjectByName('shield'));
    if (sh && sArm) { const s = shT || paint(sh.clone(true), team); sArm.getWorldPosition(_v); s.position.copy(_v).add(new THREE.Vector3(-.16 * k, -.1 * k, -.06 * k)); s.scale.setScalar(k); g.add(s); g.updateMatrixWorld(true); sArm.attach(s); }
    if (!fp) { const ring = new THREE.Mesh(new THREE.RingGeometry(.5 * k, .62 * k, 24), new THREE.MeshBasicMaterial({ color: team, transparent: true, opacity: .75, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .04; g.add(ring); }   /* team ring at the feet */
    const w = [1, 0, 0], right = new THREE.Vector3(), sq = spine ? spine.quaternion.clone() : null;
    g.rig = {
      mixer, update(dt, speed, pitch, swing) {
        const tw = speed < .6 ? [1, 0, 0] : speed < 3.6 ? [0, 1, 0] : [0, 0, 1], f = Math.min(1, dt * 9);
        for (let i = 0; i < 3; i++) w[i] += (tw[i] - w[i]) * f;
        idle.setEffectiveWeight(w[0]); walk.setEffectiveWeight(w[1]); run.setEffectiveWeight(w[2]);
        walk.timeScale = Math.max(.5, speed / 2.2); run.timeScale = Math.max(.6, speed / 5.2);
        if (spine) spine.quaternion.copy(sq);   /* take back last frame's lean: the mixer only rewrites a bone when its animation value changes */
        mixer.update(dt); if (spine) sq.copy(spine.quaternion); for (const [b, q] of held) b.quaternion.copy(q); if (R.gunHands) { hand.scale.setScalar(.001); if (handL) handL.scale.setScalar(.001); } g.updateMatrixWorld(true);
        right.set(1, 0, 0).applyQuaternion(g.getWorldQuaternion(_p));
        if (spine) turn(spine, right, pitch * .45);
        if (fp) { up.set(0, 1, 0).applyQuaternion(g.getWorldQuaternion(_p)); if (arm) { turn(arm, right, F.arm + Math.sin(swing * Math.PI) * .9); turn(arm, up, F.in); } if (fore) turn(fore, right, F.fore); if (armL) { turn(armL, right, GC.FPV.arm); turn(armL, up, -GC.FPV.in); } if (reach) reach(); return; }
        if (arm) turn(arm, right, R.aim - (R.bend || 0) + pitch * (R.aim > 1 ? 1 : .5) + Math.sin(swing * Math.PI) * 1.5);
        if (R.bend && fore) turn(fore, right, R.bend);
        if (armL) turn(armL, right, R.aim + pitch);
        if (reach) reach();
      }
    };
    g.parts = { inner, legL: dummy(), legR: dummy(), armL: dummy(), armR: dummy(), head: dummy(), body: dummy(), gun: weapon, two: false }; g.isModel = true;
    return g;
  }

  /* weapons point along -z, with the grip at 0,0,0 */
  GC.buildWeapon = function (h) {
    const mg = modelGun(h); if (mg) { const w = new THREE.Group(); mg.position.set(0, 0, 0); w.add(mg); return w; }
    const L = h.look, g = new THREE.Group(), A = L.accent, D = L.dark, M = 0x8b929c;
    switch (L.gun) {
      case 'rifle': box(g, .1, .14, .7, D, 0, 0, -.3); box(g, .06, .06, .3, M, 0, .02, -.78); box(g, .08, .2, .1, D, 0, -.14, -.05); box(g, .11, .05, .3, A, 0, .09, -.3); break;
      case 'shotgun': box(g, .2, .2, .5, D, 0, 0, -.25); box(g, .26, .26, .16, A, 0, 0, -.55); box(g, .1, .2, .1, D, 0, -.16, 0); break;
      case 'hammer': box(g, .07, .07, 1.1, 0x7a5a3a, 0, 0, -.4); box(g, .5, .32, .32, M, 0, 0, -.95); box(g, .52, .1, .34, A, 0, 0, -.95); break;
      case 'cannons': box(g, .22, .22, .6, D, 0, 0, -.3); box(g, .09, .09, .5, M, -.06, .04, -.75); box(g, .09, .09, .5, M, .06, .04, -.75); box(g, .24, .06, .2, A, 0, .13, -.2); break;
      case 'pistol': box(g, .08, .12, .34, M, 0, .02, -.2); box(g, .08, .2, .1, D, 0, -.1, -.02); box(g, .09, .04, .1, A, 0, .09, -.3); break;
      case 'staff': box(g, .06, .06, 1.3, 0x7a5a3a, 0, 0, -.35); box(g, .2, .2, .2, A, 0, 0, -1.02); box(g, .12, .28, .12, L.main, 0, 0, -1.02); break;
      case 'stars': box(g, .3, .03, .3, M, 0, 0, -.25).rotation.y = .78; box(g, .3, .03, .3, 0xe8e8ff, 0, .01, -.25); box(g, .08, .05, .08, A, 0, .02, -.25); break;
      case 'launcher': box(g, .24, .24, .7, L.main === L.skin ? D : L.main, 0, 0, -.3); box(g, .28, .28, .1, A, 0, 0, -.68); box(g, .1, .2, .1, D, 0, -.18, -.05); break;
      case 'smg': box(g, .09, .14, .36, D, 0, 0, -.2); box(g, .07, .22, .09, A, 0, -.14, -.16); box(g, .05, .05, .16, M, 0, .02, -.44); break;
      case 'scythe': box(g, .06, .06, 1.5, 0x7a5a3a, 0, 0, -.4); box(g, .6, .05, .16, M, -.28, 0, -1.1); break;
      case 'gloves': box(g, .26, .26, .3, A, 0, 0, -.12); box(g, .28, .1, .1, 0xf2f2f2, 0, 0, .06); break;
      case 'sniper': box(g, .09, .13, .8, D, 0, 0, -.3); box(g, .05, .05, .5, M, 0, .02, -.9); box(g, .07, .07, .3, A, 0, .12, -.25); box(g, .08, .2, .1, D, 0, -.14, -.02); break;
      case 'ladle': box(g, .05, .05, .9, M, 0, 0, -.3); box(g, .24, .14, .24, M, 0, -.03, -.8); box(g, .18, .04, .18, A, 0, .04, -.8); break;
      case 'blaster': box(g, .2, .2, .36, D, 0, 0, -.2); box(g, .26, .26, .06, A, 0, 0, -.4); box(g, .14, .14, .05, L.main, 0, 0, -.44); box(g, .08, .18, .1, D, 0, -.15, 0); break;
    }
    return g;
  };

  function hat(head, L) {
    const A = L.accent, D = L.dark, M = L.main;
    switch (L.hat) {
      case 'mohawk': box(head, .1, .2, .46, A, 0, .32, 0); box(head, .5, .08, .1, D, 0, .08, -.24); break;
      case 'helm': box(head, .52, .3, .52, M, 0, .16, 0); box(head, .52, .1, .1, D, 0, .0, -.24); box(head, .08, .26, .3, A, 0, .4, .02); break;
      case 'antenna': box(head, .5, .1, .5, D, 0, .26, 0); box(head, .04, .3, .04, D, .14, .44, 0); box(head, .1, .1, .1, A, .14, .62, 0); box(head, .36, .12, .04, A, 0, .02, -.25); break;
      case 'frog': box(head, .2, .2, .2, 0xffffff, -.17, .3, -.12); box(head, .2, .2, .2, 0xffffff, .17, .3, -.12); box(head, .08, .1, .06, 0x111111, -.17, .3, -.22); box(head, .08, .1, .06, 0x111111, .17, .3, -.22); box(head, .36, .05, .04, D, 0, -.12, -.24); break;
      case 'hardhat': box(head, .54, .16, .54, 0xf2c230, 0, .28, 0); box(head, .58, .05, .7, 0xf2c230, 0, .2, -.05); box(head, .3, .1, .04, A, 0, .04, -.25); break;
      case 'visor': box(head, .52, .22, .52, M, 0, .2, 0); box(head, .48, .14, .06, A, 0, .02, -.24); break;
      case 'hood': box(head, .52, .28, .52, M, 0, .16, 0); box(head, .5, .16, .06, M, 0, -.16, -.23); box(head, .6, .06, .1, A, 0, .12, .28); break;
      case 'cowboy': box(head, .9, .05, .9, M, 0, .24, 0); box(head, .46, .22, .46, M, 0, .36, 0); box(head, .48, .06, .48, A, 0, .29, 0); break;
      case 'wizard': box(head, .8, .05, .8, M, 0, .24, 0); box(head, .4, .22, .4, M, 0, .36, 0); box(head, .26, .22, .26, M, 0, .58, .04); box(head, .12, .2, .12, A, 0, .78, .1); break;
      case 'cap': box(head, .5, .14, .5, M, 0, .28, 0); box(head, .4, .04, .26, M, 0, .23, -.36); box(head, .5, .05, .06, A, 0, .26, -.24); break;
      case 'halo': box(head, .5, .2, .5, 0xd8b56a, 0, .22, .04); box(head, .5, .05, .5, A, 0, .52, 0); box(head, .3, .06, .3, 0xf4f1e6, 0, .52, 0).visible = false; break;
      case 'headphones': box(head, .5, .14, .5, 0x23232b, 0, .26, 0); box(head, .58, .06, .1, A, 0, .34, 0); box(head, .08, .26, .22, A, -.28, .06, 0); box(head, .08, .26, .22, A, .28, .06, 0); break;
      case 'straw': box(head, .95, .05, .95, 0xe3c66a, 0, .24, 0); box(head, .46, .16, .46, 0xe3c66a, 0, .33, 0); box(head, .48, .05, .48, A, 0, .28, 0); break;
      case 'plume': box(head, .52, .2, .52, M, 0, .24, 0); box(head, .7, .05, .3, M, 0, .16, 0); box(head, .1, .34, .1, 0xd93a3a, 0, .5, -.12); box(head, .2, .06, .04, A, 0, .22, -.26); break;
    }
  }

  /* a whole hero. team is the trim color. Returns a group with .parts for animating. Faces -z. */
  GC.buildHero = function (h, team) {
    if (RIGS[h.id] && GC.hasModel(h.id)) return buildRig(h, team);
    if (GC.models[h.id] && !RIGS[h.id]) {
      const g = new THREE.Group(), inner = paint(GC.models[h.id].clone(true), team); g.add(inner); inner.scale.setScalar(h.scale * .93);
      const P = n => inner.getObjectByName(n), old = P('gun'); if (old) old.parent.remove(old);
      const two = h.look.gun === 'cannons' || h.look.gun === 'smg' || h.look.gun === 'gloves', armL = P('armL'), armR = P('armR');
      const put = arm => { const w = GC.buildWeapon(h); w.rotation.x = -Math.PI / 2; w.position.set(0, -.62, -.06); arm.add(w); return w; };
      const gun = put(armR); if (two) put(armL);
      g.parts = { inner, legL: P('legL'), legR: P('legR'), armL, armR, head: P('head'), body: P('body'), gun, two }; g.isModel = true;
      return g;
    }
    const L = h.look, g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); inner.scale.setScalar(h.scale * .93);
    const wide = h.role === 'tank' ? 1.25 : 1, robot = h.id === 'hex9' || h.id === 'sprocket';
    const mk = (x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); inner.add(p); return p; };
    const legL = mk(-.17 * wide, .75), legR = mk(.17 * wide, .75), armL = mk(-.47 * wide, 1.4), armR = mk(.47 * wide, 1.4);
    box(legL, .26 * wide, .75, .3, L.dark, 0, -.375, 0); box(legR, .26 * wide, .75, .3, L.dark, 0, -.375, 0);
    box(legL, .28 * wide, .14, .36, robot ? L.accent : 0x2a2a2a, 0, -.68, -.03); box(legR, .28 * wide, .14, .36, robot ? L.accent : 0x2a2a2a, 0, -.68, -.03);
    const body = box(inner, .72 * wide, .7, .42, L.main, 0, 1.1, 0);
    box(inner, .74 * wide, .12, .44, team, 0, .82, 0); box(inner, .3 * wide, .22, .04, L.accent, 0, 1.2, -.22);
    box(armL, .2 * wide, .65, .24, L.main, 0, -.3, 0); box(armR, .2 * wide, .65, .24, L.main, 0, -.3, 0);
    box(armL, .22 * wide, .16, .26, L.skin, 0, -.6, 0); box(armR, .22 * wide, .16, .26, L.skin, 0, -.6, 0);
    box(armL, .26 * wide, .14, .3, team, 0, .02, 0); box(armR, .26 * wide, .14, .3, team, 0, .02, 0);
    const head = new THREE.Group(); head.position.set(0, 1.7, 0); inner.add(head);
    box(head, .46, .46, .46, L.skin, 0, 0, 0);
    if (L.hat !== 'frog') { box(head, .08, .08, .03, robot ? L.accent : 0x1a1a1a, -.11, .04, -.235); box(head, .08, .08, .03, robot ? L.accent : 0x1a1a1a, .11, .04, -.235); }
    hat(head, L);
    const gun = GC.buildWeapon(h); gun.rotation.x = -Math.PI / 2; gun.position.set(0, -.62, -.06); armR.add(gun);
    if (L.gun === 'cannons' || L.gun === 'smg' || L.gun === 'gloves') { const g2 = GC.buildWeapon(h); g2.rotation.x = -Math.PI / 2; g2.position.set(0, -.62, -.06); armL.add(g2); }
    if (h.id === 'bulwark') { box(armL, .08, .8, .6, L.accent, -.14, -.45, 0); box(armL, .04, .5, .36, 0xe8c14a, -.19, -.45, 0); }
    g.parts = { inner, legL, legR, armL, armR, head, body, gun, two: L.gun === 'cannons' || L.gun === 'smg' || L.gun === 'gloves' };
    return g;
  };
})();
