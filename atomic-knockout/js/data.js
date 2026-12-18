/* Atomic Knockout: the fighters, their stats and their specials.
   Every fighter is a real element. Powers come from real chemistry. */
window.PB = window.PB || {};

PB.SYMBOLS = ('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr ' +
  'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu ' +
  'Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr ' +
  'Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og').split(' ');

PB.CAT = {
  alkali:     { name: 'Alkali Metal',          color: '#ff7b7b' },
  alkaline:   { name: 'Alkaline Earth Metal',  color: '#ffb067' },
  transition: { name: 'Transition Metal',      color: '#ffd95e' },
  post:       { name: 'Post-Transition Metal', color: '#9fd8c8' },
  metalloid:  { name: 'Metalloid',             color: '#b9e07a' },
  nonmetal:   { name: 'Nonmetal',              color: '#7be08b' },
  halogen:    { name: 'Halogen',               color: '#5fd3e6' },
  noble:      { name: 'Noble Gas',             color: '#b89bff' },
  lanthanide: { name: 'Lanthanide',            color: '#ff9fd0' },
  actinide:   { name: 'Actinide',              color: '#ff8fb8' }
};

/* Where element Z sits on the periodic table: [row, column]. Rows 9 and 10 are the f-block strip. */
PB.cellOf = function (z) {
  if (z === 1) return [1, 1];
  if (z === 2) return [1, 18];
  const two = (z, start, row) => (z - start < 2 ? [row, 1 + z - start] : [row, 13 + z - start - 2]);
  if (z <= 10) return two(z, 3, 2);
  if (z <= 18) return two(z, 11, 3);
  if (z <= 36) return [4, z - 18];
  if (z <= 54) return [5, z - 36];
  if (z <= 56) return [6, z - 54];
  if (z <= 71) return [9, 3 + z - 57];
  if (z <= 86) return [6, 4 + z - 72];
  if (z <= 88) return [7, z - 86];
  if (z <= 103) return [10, 3 + z - 89];
  return [7, 4 + z - 104];
};

PB.catOf = function (z) {
  const has = (a) => a.indexOf(z) >= 0;
  if (has([3, 11, 19, 37, 55, 87])) return 'alkali';
  if (has([4, 12, 20, 38, 56, 88])) return 'alkaline';
  if (has([2, 10, 18, 36, 54, 86, 118])) return 'noble';
  if (has([9, 17, 35, 53, 85, 117])) return 'halogen';
  if (z >= 57 && z <= 71) return 'lanthanide';
  if (z >= 89 && z <= 103) return 'actinide';
  if ((z >= 21 && z <= 30) || (z >= 39 && z <= 48) || (z >= 72 && z <= 80) || (z >= 104 && z <= 112)) return 'transition';
  if (has([5, 14, 32, 33, 51, 52])) return 'metalloid';
  if (has([1, 6, 7, 8, 15, 16, 34])) return 'nonmetal';
  return 'post';
};

/* stats: w = weight (heavier is harder to launch), spd = run speed, air = air speed,
   jumps = jumps in a row, jv = jump power, g = gravity, fall = max fall speed, pow = hit power */
PB.ROSTER = [
  { z: 1, sym: 'H', name: 'Hydrogen', nick: 'Star Fuel', mass: '1.008', val: 1, color: '#f1f3f5', look: { rough: .45 },
    stats: { w: .7, spd: .17, air: .15, jumps: 4, jv: .30, g: .013, fall: .24, pow: .85 },
    fact: 'The lightest and most common element in the universe. Stars like our Sun shine by fusing hydrogen into helium.',
    sp: {
      n: { name: 'Proton Pop', type: 'proj', speed: .42, r: .22, dmg: 4, kb: 2, kg: .4, ang: 30, life: 60, color: '#ff9f9f', cd: 20 },
      u: { name: 'Balloon Lift', type: 'float', frames: 70, vy: .16, drift: .12 },
      d: { name: 'Hindenburg Burst', type: 'burst', at: 14, r: 2.0, dmg: 12, kb: 5, kg: 1.0, ang: 50, selfDmg: 3, color: '#ffa94d', dur: 36, cd: 60 }
    } },
  { z: 2, sym: 'He', name: 'Helium', nick: 'The Floater', mass: '4.003', val: 2, color: '#99e9f2', look: { rough: .3, opacity: .85 },
    stats: { w: .72, spd: .14, air: .15, jumps: 4, jv: .30, g: .012, fall: .22, pow: .85 },
    fact: 'Lighter than air, so helium balloons float. Sound travels almost 3 times faster through helium, which is why it makes voices sound squeaky.',
    sp: {
      n: { name: 'Squeaky Wave', type: 'proj', speed: .16, r: .55, dmg: 5, kb: 4.5, kg: .7, ang: 35, life: 90, pierce: true, color: '#d0bfff', cd: 45, shape: 'ring' },
      u: { name: 'Party Balloon', type: 'float', frames: 90, vy: .17, drift: .13 },
      d: { name: 'Noble Shield', type: 'reflect', frames: 40 }
    } },
  { z: 3, sym: 'Li', name: 'Lithium', nick: 'Power Cell', mass: '6.94', val: 1, color: '#cc80ff', look: { metal: .5, rough: .35 },
    stats: { w: .8, spd: .2, air: .14, jumps: 2, jv: .37, g: .02, fall: .36, pow: .9 },
    fact: 'The lightest metal. It is soft enough to cut with a butter knife, and it powers the rechargeable batteries in phones and laptops.',
    sp: {
      n: { name: 'Battery Bolt', type: 'proj', speed: .38, r: .25, dmg: 5, kb: 2, kg: .4, ang: 20, life: 55, effect: 'stun', color: '#fff36b', cd: 35, shape: 'bolt' },
      u: { name: 'Charge Jump', type: 'rise', vy: .62, vx: .12, dmg: 6, kb: 3.5, kg: .6, ang: 80, hitFrames: 12 },
      d: { name: 'Overcharge', type: 'buff', frames: 360, selfDmg: 4, cd: 720 }
    } },
  { z: 6, sym: 'C', name: 'Carbon', nick: 'Diamond Heart', mass: '12.011', val: 4, color: '#3d434a', look: { rough: .6 },
    stats: { w: 1.1, spd: .14, air: .11, jumps: 2, jv: .35, g: .02, fall: .35, pow: 1.05 },
    fact: 'Pencil "lead" (graphite) and diamond are both pure carbon. The atoms are just arranged differently. Every living thing is built on carbon.',
    sp: {
      n: { name: 'Pencil Lead', type: 'proj', speed: .36, r: .2, dmg: 7, kb: 3, kg: .6, ang: 15, life: 50, color: '#868e96', cd: 30, shape: 'rod' },
      u: { name: 'Nanotube Spring', type: 'rise', vy: .66, vx: .08, dmg: 7, kb: 4, kg: .7, ang: 85, hitFrames: 10 },
      d: { name: 'Diamond Form', type: 'armor', frames: 54, hitAt: 44, r: 1.5, dmg: 14, kb: 5.5, kg: 1.05, ang: 40, cd: 60 }
    } },
  { z: 7, sym: 'N', name: 'Nitrogen', nick: 'Deep Freeze', mass: '14.007', val: 5, color: '#4263eb', look: { rough: .4 },
    stats: { w: .85, spd: .16, air: .13, jumps: 3, jv: .32, g: .016, fall: .30, pow: .95 },
    fact: 'Makes up about 78% of the air you breathe. As a liquid it is -196 °C (-321 °F), cold enough to freeze a flower solid in seconds.',
    sp: {
      n: { name: 'Liquid Nitrogen', type: 'proj', speed: .3, r: .3, dmg: 4, kb: 1, kg: .2, ang: 20, life: 28, count: 3, spread: .08, effect: 'freeze', color: '#c5f6fa', cd: 70 },
      u: { name: 'Gas Jet', type: 'rise', vy: .58, vx: .14, dmg: 4, kb: 3, kg: .5, ang: 80, hitFrames: 14 },
      d: { name: 'Cryo Burst', type: 'burst', at: 12, r: 1.8, dmg: 6, kb: 2.5, kg: .5, ang: 60, effect: 'freeze', color: '#a5f3fc', dur: 32, cd: 90 }
    } },
  { z: 8, sym: 'O', name: 'Oxygen', nick: 'The Breather', mass: '15.999', val: 6, color: '#ff3b3b', look: { rough: .4 },
    stats: { w: .9, spd: .16, air: .13, jumps: 3, jv: .33, g: .017, fall: .30, pow: .95 },
    fact: 'About 21% of the air. You need it to breathe, fires need it to burn, and it is the reason iron turns into rust.',
    sp: {
      n: { name: 'Ozone Ring', type: 'proj', speed: .26, r: .45, dmg: 6, kb: 3, kg: .6, ang: 35, life: 70, color: '#ffa8a8', cd: 35, shape: 'ring' },
      u: { name: 'Updraft', type: 'rise', vy: .6, vx: .12, dmg: 5, kb: 3, kg: .6, ang: 85, hitFrames: 12 },
      d: { name: 'Rust Cloud', type: 'cloud', r: 1.8, life: 300, tick: 25, dmg: 2, effect: 'rust', color: '#e8590c', cd: 240 }
    } },
  { z: 9, sym: 'F', name: 'Fluorine', nick: 'Hot Head', mass: '18.998', val: 7, color: '#94d82d', look: { rough: .4 },
    stats: { w: .85, spd: .21, air: .14, jumps: 2, jv: .38, g: .021, fall: .38, pow: 1.1 },
    fact: 'The most reactive element of all: it reacts with almost everything. As fluoride, it is in toothpaste to help keep teeth strong.',
    sp: {
      n: { name: 'Fluoro Fang', type: 'dash', speed: .42, frames: 14, dmg: 10, kb: 4.5, kg: .9, ang: 35, cd: 40 },
      u: { name: 'Reactive Leap', type: 'rise', vy: .64, vx: .18, dmg: 8, kb: 4.5, kg: .8, ang: 70, hitFrames: 14 },
      d: { name: 'Frenzy Flurry', type: 'frenzy', frames: 30, dmg: 2, finDmg: 6, kb: 4.5, kg: 1.0, cd: 40 }
    } },
  { z: 10, sym: 'Ne', name: 'Neon', nick: 'Bright Lights', mass: '20.180', val: 8, color: '#ff5d3b', look: { emissive: .7, rough: .3 },
    stats: { w: .9, spd: .16, air: .13, jumps: 3, jv: .32, g: .016, fall: .30, pow: .95 },
    fact: 'A noble gas that glows bright red-orange when electricity runs through it. That is how classic neon signs light up.',
    sp: {
      n: { name: 'Neon Beam', type: 'proj', speed: .75, r: .22, dmg: 5, kb: 2.5, kg: .5, ang: 10, life: 40, pierce: true, color: '#ff6b6b', cd: 45, shape: 'beam' },
      u: { name: 'Sign Flicker', type: 'teleport', dist: 5.5 },
      d: { name: 'Blinding Flash', type: 'burst', at: 16, r: 2.2, dmg: 5, kb: 2, kg: .3, ang: 70, effect: 'stun', color: '#ffc9c9', dur: 34, cd: 120 }
    } },
  { z: 11, sym: 'Na', name: 'Sodium', nick: 'Splash Bomb', mass: '22.990', val: 1, color: '#ab5cf2', look: { metal: .5, rough: .35 },
    stats: { w: .95, spd: .17, air: .12, jumps: 2, jv: .36, g: .019, fall: .34, pow: 1.0 },
    fact: 'A soft metal that reacts wildly with water, sometimes with a bang. Joined with chlorine it makes ordinary table salt (NaCl).',
    sp: {
      n: { name: 'Salt Shaker', type: 'proj', speed: .22, arc: .22, grav: .014, r: .22, dmg: 4, kb: 2.5, kg: .5, ang: 45, life: 90, count: 3, spread: .06, color: '#ffffff', cd: 40, shape: 'cube' },
      u: { name: 'Fizz Rocket', type: 'rise', vy: .68, vx: .12, dmg: 6, kb: 3.5, kg: .6, ang: 80, hitFrames: 10 },
      d: { name: 'Water Boom', type: 'burst', at: 20, r: 2.6, dmg: 16, kb: 6, kg: 1.15, ang: 50, selfDmg: 6, color: '#4dabf7', dur: 44, cd: 150 }
    } },
  { z: 17, sym: 'Cl', name: 'Chlorine', nick: 'Pool Patrol', mass: '35.45', val: 7, color: '#51cf66', look: { rough: .4, opacity: .9 },
    stats: { w: 1.0, spd: .15, air: .12, jumps: 3, jv: .33, g: .017, fall: .31, pow: 1.0 },
    fact: 'A greenish, poisonous gas. A little of it keeps swimming pools and drinking water clean. Joined with sodium it makes table salt.',
    sp: {
      n: { name: 'Bleach Spray', type: 'proj', speed: .28, r: .3, dmg: 3, kb: 1.5, kg: .3, ang: 25, life: 35, count: 2, spread: .05, effect: 'poison', color: '#c0eb75', cd: 35 },
      u: { name: 'Gas Lift', type: 'float', frames: 55, vy: .18, drift: .14 },
      d: { name: 'Toxic Cloud', type: 'cloud', r: 2.0, life: 300, tick: 20, dmg: 2, effect: 'poison', color: '#a9e34b', cd: 240 }
    } },
  { z: 20, sym: 'Ca', name: 'Calcium', nick: 'Bone Crusher', mass: '40.078', val: 2, color: '#f8f0d8', look: { metal: .2, rough: .5 },
    stats: { w: 1.05, spd: .15, air: .12, jumps: 2, jv: .36, g: .02, fall: .35, pow: 1.05 },
    fact: 'The mineral in your bones and teeth. Milk, cheese and leafy greens are full of it, and seashells and chalk are made of it too.',
    sp: {
      n: { name: 'Bone Boomerang', type: 'proj', speed: .38, r: .3, dmg: 6, kb: 3, kg: .6, ang: 35, life: 90, boomerang: true, pierce: true, color: '#fff9db', cd: 60, shape: 'bone' },
      u: { name: 'Milk Jump', type: 'rise', vy: .64, vx: .12, dmg: 6, kb: 3.5, kg: .6, ang: 80, hitFrames: 12 },
      d: { name: 'Shell Slam', type: 'pound', dmg: 10, kb: 4, kg: .8, wave: 7 }
    } },
  { z: 26, sym: 'Fe', name: 'Iron', nick: 'Magnetic Tank', mass: '55.845', val: 2, color: '#a0522d', look: { metal: .8, rough: .45 },
    stats: { w: 1.4, spd: .12, air: .10, jumps: 2, jv: .34, g: .023, fall: .40, pow: 1.25 },
    fact: 'The main metal in steel. Your blood is red because of iron, which carries oxygen around your body. Earth\'s core is mostly iron.',
    sp: {
      n: { name: 'Magnet Pull', type: 'pull', range: 7, strength: .13, frames: 34, dmg: 9, kb: 4.5, kg: .9, ang: 45, cd: 90 },
      u: { name: 'Rocket Rivet', type: 'rise', vy: .6, vx: .1, dmg: 8, kb: 4.5, kg: .8, ang: 85, hitFrames: 12 },
      d: { name: 'Anvil Drop', type: 'pound', dmg: 14, kb: 5, kg: 1.0, wave: 9 }
    } },
  { z: 29, sym: 'Cu', name: 'Copper', nick: 'Live Wire', mass: '63.546', val: 1, color: '#c87533', look: { metal: .85, rough: .3 },
    stats: { w: 1.15, spd: .15, air: .12, jumps: 2, jv: .35, g: .02, fall: .35, pow: 1.05 },
    fact: 'One of the best conductors of electricity, so it is in almost every wire. The Statue of Liberty is copper that turned green over time.',
    sp: {
      n: { name: 'Lightning Bolt', type: 'proj', speed: .6, r: .25, dmg: 6, kb: 2, kg: .4, ang: 15, life: 40, effect: 'stun', color: '#74c0fc', cd: 50, shape: 'bolt' },
      u: { name: 'Wire Zip', type: 'zip', speed: .55, frames: 16, dmg: 6, kb: 3.5, kg: .6, ang: 70 },
      d: { name: 'Static Field', type: 'burst', at: 10, r: 1.9, dmg: 9, kb: 4, kg: .8, ang: 60, effect: 'stun', color: '#74c0fc', dur: 34, cd: 90 }
    } },
  { z: 79, sym: 'Au', name: 'Gold', nick: 'Golden Guard', mass: '196.97', val: 1, color: '#ffc61a', look: { metal: 1, rough: .22 },
    stats: { w: 1.5, spd: .11, air: .10, jumps: 2, jv: .34, g: .023, fall: .40, pow: 1.2 },
    fact: 'Gold almost never rusts or tarnishes. It is so soft that a single gram can be hammered into a sheet about a meter square.',
    sp: {
      n: { name: 'Gold Coin', type: 'proj', speed: .3, arc: .18, grav: .012, r: .3, dmg: 7, kb: 3.5, kg: .7, ang: 40, life: 90, color: '#ffd43b', cd: 35, shape: 'coin' },
      u: { name: 'Golden Glide', type: 'rise', vy: .6, vx: .16, dmg: 7, kb: 4, kg: .7, ang: 80, hitFrames: 12 },
      d: { name: 'Gleam Counter', type: 'counter', window: [4, 34], dur: 46, mult: 1.4 }
    } },
  { z: 80, sym: 'Hg', name: 'Mercury', nick: 'Liquid Metal', mass: '200.59', val: 2, color: '#ced4da', look: { metal: 1, rough: .08 },
    stats: { w: 1.3, spd: .17, air: .12, jumps: 2, jv: .35, g: .022, fall: .38, pow: 1.1 },
    fact: 'The only metal that is liquid at room temperature. It used to be in thermometers. It is toxic, so never touch it!',
    sp: {
      n: { name: 'Quicksilver Dash', type: 'dash', speed: .5, frames: 12, dmg: 8, kb: 4, kg: .8, ang: 30, cd: 40 },
      u: { name: 'Liquid Rise', type: 'zip', speed: .5, frames: 18, dmg: 5, kb: 3, kg: .5, ang: 80 },
      d: { name: 'Mercury Puddle', type: 'puddle', w: 1.6, life: 420, cd: 300 }
    } },
  { z: 92, sym: 'U', name: 'Uranium', nick: 'Meltdown', mass: '238.03', val: 2, color: '#2ee86b', look: { metal: .6, rough: .35, emissive: .35 },
    stats: { w: 1.6, spd: .11, air: .095, jumps: 2, jv: .33, g: .024, fall: .42, pow: 1.3 },
    fact: 'A radioactive metal. One uranium fuel pellet about the size of a fingertip makes as much energy as roughly a ton of coal.',
    sp: {
      n: { name: 'Alpha Particle', type: 'proj', speed: .34, r: .3, dmg: 7, kb: 3, kg: .6, ang: 30, life: 60, effect: 'poison', color: '#b2f2bb', cd: 40 },
      u: { name: 'Fission Jump', type: 'rise', vy: .6, vx: .1, dmg: 9, kb: 5, kg: .8, ang: 85, hitFrames: 12 },
      d: { name: 'Meltdown', type: 'burst', at: 56, r: 3.4, dmg: 22, kb: 7, kg: 1.25, ang: 50, selfDmg: 8, color: '#69db7c', dur: 76, charge: true, cd: 240 }
    } }
];
PB.ROSTER.forEach(e => { e.cat = PB.catOf(e.z); });

PB.EFFECT_TEXT = {
  freeze: 'freezes', stun: 'stuns', poison: 'poisons', rust: 'rusts (makes them easier to launch)'
};
