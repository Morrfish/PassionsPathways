// Pixel Toon Studio: the cast. Ready-made original characters, creatures and props
// that any cartoon can use by name (see CARTOON-FORMAT.md, "The cast").
// People are described by parts (skin, hair, clothes, hat) and drawn from them,
// so every person has every pose and mood.

export const POSES = ['stand', 'walk1', 'walk2', 'jump', 'cheer', 'point', 'throw1'];
export const MOODS = ['normal', 'happy', 'angry', 'sad', 'scared'];
export const PERSON_SIZE = [13, 21];
// animations every person has; add "-mood" to any of them, like "walk-angry"
export const PERSON_ANIMS = {
  walk: { frames: ['walk1', 'walk2'], fps: 7 },
  run: { frames: ['walk1', 'walk2'], fps: 12 },
  talk: { frames: ['stand.o', 'stand'], fps: 7 },
  dance: { frames: ['cheer', 'stand'], fps: 4 },
  throw: { frames: ['throw1', 'throw1', 'point', 'point'], fps: 9, loop: false, then: 'stand' },
};

// The drawing commands for one person in one pose. frame is "pose", "pose-mood",
// and may end in ".o" for an open (talking) mouth.
export function personOps(p, frame) {
  let name = String(frame || 'stand'), open = false;
  if (name.endsWith('.o')) { open = true; name = name.slice(0, -2); }
  let [pose, mood] = name.split('-');
  if (pose.endsWith('.o')) { open = true; pose = pose.slice(0, -2); }
  if (!POSES.includes(pose)) pose = 'stand';
  mood = MOODS.includes(mood) ? mood : (p.mood || 'normal');
  const S = p.skin || 's', H = p.hair || 'N', T = p.top || 'b', B = p.skirt ? (p.tights || S) : (p.bottom || 'V'), F = p.shoes || 'k', E = p.eyes || 'k';
  const A = p.sleeve || T, hand = p.gloves || S, C = p.hatColor || 'r';
  const kid = p.kid ? 1 : 0, oy = 3 + kid * 2;
  const o = [];
  const R = (x, y, w, h, c) => { if (c) o.push(['rect', x, y + oy, w, h, c]); };
  const bodyH = 5 - kid, legH = 3 - kid, legY = 9 + bodyH, shoeY = legY + legH, armH = bodyH - 1;
  // bulky: a big lineman build - wider chest, thick arms and legs
  const bulk = p.bulky ? 1 : 0, bx = 3 - bulk, bw = 7 + bulk * 2, aw = 1 + bulk, aL = 2 - bulk * 2, aR = 10 + bulk;

  if (p.cape) { R(1, 9, 2, bodyH + 2, p.cape); R(2, 9, 9, 1, p.cape); }
  if (p.tail) { R(0, legY - 1, 3, 1, p.tail); R(0, legY - 3, 1, 2, p.tail); }
  // legs
  const lift = { walk1: [1, 0], walk2: [0, 1], jump: [1, 1] }[pose] || [0, 0];
  [[4 - bulk, lift[0]], [7, lift[1]]].forEach(([x, l]) => { R(x, legY, 2 + bulk, legH - l, B); R(x, shoeY - l, 3 + bulk, 1, F); });
  // body and clothes
  R(bx, 9, bw, bodyH, T);
  if (p.skirt) R(bx, legY - 1, bw, 2, p.skirt === true ? T : p.skirt);
  if (p.stripe) R(bx, 11, bw, 1, p.stripe);
  if (p.coat) { R(bx, 9, 2, bodyH, p.coat); R(8 + bulk, 9, 2, bodyH, p.coat); }
  if (p.apron) R(4, 10, 5, bodyH - 1, p.apron);
  if (p.collar) R(bx, 9, bw, 1, p.collar);
  if (p.tie) R(6, 9, 1, 3, p.tie);
  if (p.logo) R(6, 10, 2, 2, p.logo);
  if (p.buttons) { R(6, 10, 1, 1, p.buttons); R(6, 12, 1, 1, p.buttons); }
  if (p.belt) R(bx, legY - 1, bw, 1, p.belt);
  // arms
  const down = (x, short) => { R(x, 9, aw, armH - short, A); R(x, 9 + armH - short, aw, 1, hand); };
  const up = (x) => { R(x, 5, aw, 5, A); R(x, 4, aw, 1, hand); };
  if (pose === 'cheer' || pose === 'jump') { up(aL); up(aR); }
  else if (pose === 'point') { down(aL, 0); R(aR, 9, 2, 1 + bulk, A); R(12, 9, 1, 1 + bulk, hand); }
  else if (pose === 'throw1') { up(aL); down(aR, 0); }
  else { down(aL, pose === 'walk1' ? 1 : 0); down(aR, pose === 'walk2' ? 1 : 0); }
  if (bulk) { R(0, 9, 13, 1, A); R(4, 8, 5, 1, S); }
  // head and hair
  R(3, 3, 7, 6, S);
  const st = p.style || 'short';
  if (st !== 'bald' && st !== 'side') {
    if (st === 'spiky') { R(3, 3, 7, 1, H); R(3, 2, 1, 1, H); R(5, 2, 1, 1, H); R(7, 2, 1, 1, H); R(9, 2, 1, 1, H); R(4, 1, 1, 1, H); R(8, 1, 1, 1, H); }
    else if (st === 'afro') { R(2, 1, 9, 3, H); R(2, 4, 2, 3, H); R(10, 3, 1, 2, H); }
    else if (st === 'mohawk') { R(4, 1, 5, 2, H); R(5, 0, 3, 1, H); }
    else { R(3, 2, 7, 2, H); R(2, 3, 2, 3, H); }
    if (st === 'long') R(2, 3, 2, 8, H);
    if (st === 'bob') { R(2, 3, 2, 5, H); R(9, 3, 1, 2, H); }
    if (st === 'pony') { R(1, 4, 2, 2, H); R(0, 6, 2, 3, H); }
    if (st === 'buns') { R(2, 0, 2, 2, H); R(8, 0, 2, 2, H); }
  } else if (st === 'side') { R(2, 4, 2, 3, H); R(3, 3, 1, 1, H); }
  // face
  if (p.mask) R(3, 4, 7, 2, p.mask);
  if (p.visor) R(5, 4, 5, 2, p.visor);
  else if (p.glasses === 'shades') { R(5, 5, 2, 1, 'k'); R(8, 5, 2, 1, 'k'); R(7, 5, 1, 1, 'k'); R(3, 5, 2, 1, 'k'); }
  else {
    if (p.glasses) { R(5, 4, 2, 2, 'a'); R(8, 4, 2, 2, 'a'); R(7, 5, 1, 1, 'k'); }
    if (mood === 'scared') { R(5, 4, 2, 2, 'w'); R(8, 4, 2, 2, 'w'); }
    R(6, 5, 1, 1, p.mask ? 'w' : E); R(mood === 'scared' ? 9 : 8, 5, 1, 1, p.mask ? 'w' : E);
    if (mood === 'angry') { R(5, 4, 2, 1, 'k'); R(8, 4, 2, 1, 'k'); }
    if (mood === 'sad') { R(5, 4, 1, 1, 'k'); R(9, 4, 1, 1, 'k'); R(9, 6, 1, 1, 'c'); }
  }
  if (p.patch) { R(3, 4, 6, 1, 'k'); R(8, 4, 2, 2, 'k'); }
  if (p.blush) { R(4, 6, 1, 1, p.blush); R(9, 6, 1, 1, p.blush); }
  if (p.nose) R(9, 6, 1, 1, p.nose);
  if (p.beard) { R(3, 7, 7, 2, p.beard); R(4, 9, 5, 1, p.beard); }
  if (p.beard && p.longBeard) { R(3, 6, 1, 1, p.beard); R(9, 6, 1, 1, p.beard); R(4, 10, 5, 1, p.beard); R(5, 11, 3, 1, p.beard); }
  const lip = p.lip || '#7a3b2e';
  if (open || mood === 'scared') R(7, 7, 2, 2, 'k');
  else if (mood === 'happy') { R(6, 7, 4, 1, 'k'); R(7, 7, 2, 1, 'w'); }
  else if (mood === 'angry') R(6, 7, 3, 1, 'k');
  else if (mood === 'sad') R(6, 8, 3, 1, 'k');
  else R(7, 7, 2, 1, lip);
  if (p.mustache) R(6, 6, 4, 1, p.mustache);
  if (p.fangs) { R(7, 8, 1, 1, 'w'); R(9, 8, 1, 1, 'w'); }
  // hats
  const hat = p.hat;
  if (hat === 'cap') { R(3, 2, 7, 2, C); R(9, 3, 3, 1, C); }
  else if (hat === 'beanie') { R(3, 1, 7, 3, C); R(6, 0, 2, 1, 'w'); R(3, 3, 7, 1, 'l'); }
  else if (hat === 'tophat') { R(4, -2, 5, 4, C); R(2, 2, 9, 1, C); R(4, 1, 5, 1, p.band || 'r'); }
  else if (hat === 'crown') { R(3, 1, 7, 2, 'y'); R(3, 0, 1, 1, 'y'); R(6, 0, 1, 1, 'y'); R(9, 0, 1, 1, 'y'); R(6, 2, 1, 1, p.band || 'r'); }
  else if (hat === 'chef') { R(3, -2, 7, 2, 'w'); R(4, 0, 5, 2, 'w'); R(4, 2, 5, 1, 'l'); }
  else if (hat === 'helmet') { R(3, 1, 7, 3, C); R(2, 3, 1, 3, C); R(10, 3, 1, 2, C); }
  else if (hat === 'bubble') { R(2, 1, 9, 1, 'a'); R(1, 2, 1, 7, 'a'); R(11, 2, 1, 7, 'a'); R(2, 9, 9, 1, 'g'); }
  else if (hat === 'cowboy') { R(4, 0, 5, 2, C); R(1, 2, 11, 1, C); }
  else if (hat === 'party') { R(6, -1, 1, 1, C); R(5, 0, 3, 1, C); R(4, 1, 5, 2, C); R(6, -2, 1, 1, 'y'); R(5, 1, 1, 1, 'y'); R(7, 2, 1, 1, 'y'); }
  else if (hat === 'wizard') { R(6, -3, 1, 1, C); R(5, -2, 3, 2, C); R(4, 0, 5, 2, C); R(2, 2, 9, 1, C); R(6, 0, 1, 1, 'y'); }
  else if (hat === 'pirate') { R(3, 0, 7, 3, 'k'); R(2, 2, 9, 1, 'k'); R(6, 1, 1, 1, 'w'); }
  else if (hat === 'santa') { R(3, 1, 7, 2, 'r'); R(2, 0, 3, 2, 'r'); R(3, 3, 7, 1, 'w'); R(1, 2, 2, 2, 'w'); }
  else if (hat === 'hood') { R(2, 2, 9, 2, C); R(2, 4, 1, 5, C); R(10, 4, 1, 3, C); }
  else if (hat === 'bow') { R(4, 1, 2, 2, C); R(7, 1, 2, 2, C); R(6, 2, 1, 1, C); }
  else if (hat === 'headband') R(3, 3, 7, 1, C);
  else if (hat === 'antenna') { R(6, 0, 1, 3, 'g'); R(6, -1, 1, 1, C); }
  else if (hat === 'horns') { R(3, 0, 1, 3, C); R(9, 0, 1, 3, C); }
  else if (hat === 'halo') R(4, 0, 5, 1, 'y');
  else if (hat === 'hardhat') { R(3, 1, 7, 2, 'y'); R(2, 3, 9, 1, 'y'); }
  else if (hat === 'ears') { R(3, 1, 2, 2, C); R(8, 1, 2, 2, C); }
  else if (hat === 'bunny') { R(4, -2, 1, 4, C); R(8, -2, 1, 4, C); }
  else if (hat === 'headphones') { R(3, 2, 7, 1, 'k'); R(2, 4, 1, 3, C); R(10, 4, 1, 3, C); }
  else if (hat === 'witch') { R(6, -3, 1, 1, 'k'); R(5, -2, 3, 2, 'k'); R(4, 0, 5, 2, 'k'); R(1, 2, 11, 1, 'k'); R(4, 1, 5, 1, C); }
  return o;
}

const person = (label, parts) => ({ label, group: 'People', scale: 2, person: parts });
const two = (label, group, a, b, extra = {}) => ({ label, group, scale: 2, frames: { a, b }, anims: { move: { frames: ['a', 'b'], fps: 5 } }, ...extra });
const prop = (label, rows, extra = {}) => ({ label, group: 'Props', scale: 2, anchor: 'center', rows, ...extra });

export const CAST = {
  // ---- kids ----
  sam: person('Sam', { kid: 1, hair: 'N', style: 'short', top: 'b', bottom: 'V', shoes: 'r' }),
  mia: person('Mia', { kid: 1, skin: 'S', hair: 'k', style: 'pony', top: 'h', bottom: 'p', shoes: 'w' }),
  leo: person('Leo', { kid: 1, skin: 'm', hair: 'k', style: 'afro', top: 'y', bottom: 'b', shoes: 'w' }),
  zoe: person('Zoe', { kid: 1, hair: 'o', style: 'buns', top: 'e', skirt: 'E', shoes: 'k', blush: 'h' }),
  kai: person('Kai', { kid: 1, skin: 'S', hair: 'k', style: 'spiky', top: 'r', stripe: 'w', bottom: 'd', shoes: 'k', hat: 'headphones', hatColor: 'c' }),
  ava: person('Ava', { kid: 1, skin: 'm', hair: 'N', style: 'long', top: 'p', bottom: 'V', shoes: 'h', hat: 'bow', hatColor: 'y' }),
  // ---- family and town ----
  mom: person('Mom', { hair: 'n', style: 'bob', top: 'c', bottom: 'B', shoes: 'n' }),
  dad: person('Dad', { skin: 'S', hair: 'k', style: 'short', top: 'e', bottom: 'n', shoes: 'k', mustache: 'k', glasses: true }),
  grandma: person('Grandma', { hair: 'l', style: 'buns', top: 'p', skirt: 'P', shoes: 'k', glasses: true }),
  grandpa: person('Grandpa', { hair: 'l', style: 'side', top: 't', bottom: 'n', shoes: 'k', mustache: 'l', coat: 'N' }),
  teacher: person('Teacher', { skin: 'm', hair: 'k', style: 'bob', top: 'w', bottom: 'B', shoes: 'k', coat: 'b', glasses: true }),
  chef: person('Chef', { hair: 'k', style: 'short', top: 'w', bottom: 'd', shoes: 'k', buttons: 'k', hat: 'chef', mustache: 'k' }),
  doctor: person('Doctor', { skin: 'S', hair: 'k', style: 'pony', top: 'c', bottom: 'c', shoes: 'w', coat: 'w', logo: 'r' }),
  officer: person('Officer', { skin: 'm', hair: 'k', top: 'B', bottom: 'B', shoes: 'k', hat: 'cap', hatColor: 'B', logo: 'y', belt: 'k' }),
  firefighter: person('Firefighter', { hair: 'N', top: 'y', stripe: 'g', bottom: 'y', shoes: 'k', hat: 'helmet', hatColor: 'r' }),
  builder: person('Builder', { skin: 'S', hair: 'k', top: 'o', stripe: 'Y', bottom: 'b', shoes: 'n', hat: 'hardhat' }),
  farmer: person('Farmer', { hair: 'o', top: 'r', bottom: 'b', apron: 'b', shoes: 'n', hat: 'cowboy', hatColor: 't' }),
  scientist: person('Scientist', { hair: 'l', style: 'spiky', top: 'i', bottom: 'd', shoes: 'k', coat: 'w', glasses: true }),
  detective: person('Detective', { skin: 'S', hair: 'N', top: 't', bottom: 'n', shoes: 'k', coat: 't', collar: 'n', hat: 'cowboy', hatColor: 'n' }),
  rockstar: person('Rock Star', { hair: 'p', style: 'mohawk', top: 'k', logo: 'r', bottom: 'k', shoes: 'r', glasses: 'shades' }),
  athlete: person('Athlete', { skin: 'm', hair: 'k', top: 'r', stripe: 'w', bottom: 'w', shoes: 'k', hat: 'headband', hatColor: 'w' }),
  dancer: person('Dancer', { skin: 'S', hair: 'k', style: 'buns', top: 'h', skirt: 'h', tights: 'w', shoes: 'h' }),
  clown: person('Clown', { skin: 'w', hair: 'r', style: 'afro', top: 'y', buttons: 'r', bottom: 'p', shoes: 'r', nose: 'r', lip: 'r' }),
  // ---- storybook ----
  king: person('King', { hair: 'n', top: 'r', bottom: 'P', shoes: 'k', cape: 'p', belt: 'y', hat: 'crown', beard: 'n' }),
  queen: person('Queen', { skin: 'm', hair: 'k', style: 'long', top: 'p', skirt: 'p', shoes: 'y', cape: 'r', hat: 'crown', band: 'c' }),
  princess: person('Princess', { hair: 'y', style: 'long', top: 'h', skirt: 'h', shoes: 'w', hat: 'crown', band: 'h', blush: 'h' }),
  knight: person('Knight', { top: 'g', bottom: 'd', shoes: 'd', sleeve: 'g', gloves: 'd', logo: 'r', hat: 'helmet', hatColor: 'g' }),
  wizard: person('Wizard', { hair: 'l', style: 'long', top: 'B', skirt: 'B', tights: 'B', shoes: 'n', beard: 'l', hat: 'wizard', hatColor: 'B' }),
  witch: person('Witch', { skin: 'i', hair: 'k', style: 'long', top: 'k', skirt: 'k', tights: 'p', shoes: 'k', hat: 'witch', hatColor: 'p', nose: 'e' }),
  elf: person('Elf', { kid: 1, hair: 'y', top: 'e', belt: 'k', bottom: 'r', shoes: 'e', hat: 'party', hatColor: 'e', blush: 'h' }),
  santa: person('Santa', { hair: 'w', top: 'r', belt: 'k', bottom: 'r', shoes: 'k', gloves: 'w', beard: 'w', hat: 'santa', nose: '#e89a8a' }),
  pirate: person('Pirate', { skin: 'S', hair: 'k', top: 'w', stripe: 'r', bottom: 'N', shoes: 'k', belt: 'r', hat: 'pirate', patch: true, beard: 'k' }),
  ninja: person('Ninja', { skin: 'k', top: 'k', bottom: 'k', shoes: 'd', belt: 'r', style: 'bald', mask: 's', hat: 'headband', hatColor: 'r' }),
  cowboy: person('Cowboy', { hair: 'N', top: 't', coat: 'n', bottom: 'b', shoes: 'N', belt: 'y', hat: 'cowboy', hatColor: 'N', mustache: 'N' }),
  astronaut: person('Astronaut', { skin: 'S', hair: 'k', top: 'w', bottom: 'w', shoes: 'g', gloves: 'g', logo: 'b', stripe: 'o', hat: 'bubble' }),
  // ---- heroes and spooky ----
  hero: person('Captain Comet', { hair: 'N', top: 'p', bottom: 'p', shoes: 'y', gloves: 'y', cape: 'y', belt: 'y', logo: 'y', mask: 'P' }),
  sidekick: person('Sparkplug', { kid: 1, skin: 'm', hair: 'k', style: 'spiky', top: 'o', bottom: 'B', shoes: 'c', gloves: 'c', cape: 'c', logo: 'c', mask: 'B' }),
  villain: person('Dr. Gloom', { skin: 'l', style: 'bald', top: 'k', bottom: 'k', shoes: 'P', gloves: 'P', cape: 'P', collar: 'P', mood: 'angry', mustache: 'k' }),
  robot: person('Robot', { skin: 'g', style: 'bald', top: 'd', bottom: 'g', shoes: 'd', gloves: 'r', logo: 'c', visor: 'c', hat: 'antenna', lip: 'k' }),
  alien: person('Alien', { kid: 1, skin: 'i', style: 'bald', top: 'P', bottom: 'P', shoes: 'c', belt: 'c', eyes: 'k', hat: 'antenna', hatColor: 'h', lip: 'E' }),
  zombie: person('Zombie', { skin: '#8fb58a', hair: 'N', style: 'spiky', top: 'n', bottom: 'd', shoes: 'k', eyes: 'r', lip: 'E' }),
  skeleton: person('Skeleton', { skin: 'w', style: 'bald', top: 'w', stripe: 'k', bottom: 'w', shoes: 'w', lip: 'k' }),
  vampire: person('Vampire', { skin: 'l', hair: 'k', top: 'w', coat: 'k', bottom: 'k', shoes: 'k', cape: 'R', collar: 'R', fangs: true, eyes: 'r' }),
  monster: person('Fuzz Monster', { skin: 'p', hair: 'p', style: 'afro', top: 'p', bottom: 'p', shoes: 'P', gloves: 'P', hat: 'horns', hatColor: 'Y', fangs: true }),
  catkid: person('Cat Kid', { kid: 1, skin: 'o', style: 'bald', top: 'o', stripe: 'w', bottom: 'o', shoes: 'w', gloves: 'w', hat: 'ears', hatColor: 'o', tail: 'o', nose: 'h' }),
  bunny: person('Bunny', { kid: 1, skin: 'w', style: 'bald', top: 'a', bottom: 'w', shoes: 'h', hat: 'bunny', hatColor: 'w', nose: 'h', blush: 'h' }),

  // ---- creatures (animation: "move") ----
  dog: two('Dog', 'Creatures',
    ['........N.N.', 't.......ttt.', '.t......tkt.', '.ttttttttttk', '.tttttttttt.', '.tttttttt...', '.t.t..t.t...', '.t.t..t.t...'],
    ['........N.N.', '.t......ttt.', '.t......tkt.', '.ttttttttttk', '.tttttttttt.', '.tttttttt...', '.tt....tt...', 't.......t...']),
  cat: two('Cat', 'Creatures',
    ['g.......g.g.', 'g.......ggg.', 'g.......gkg.', '.gggggggggh.', '.ggggggggg..', '.gggggggg...', '.g.g..g.g...', '.g.g..g.g...'],
    ['.g......g.g.', 'g.......ggg.', 'g.......gkg.', '.gggggggggh.', '.ggggggggg..', '.gggggggg...', '.gg....gg...', 'g.......g...']),
  bird: two('Bird', 'Creatures',
    ['...bbb..', '..bbkboo', 'Bbbbbbb.', '.Bbbbbb.', '..bbbb..', '...y.y..'],
    ['B..bbb..', 'Bbbbkboo', '.bbbbbb.', '..bbbbb.', '..bbbb..', '...y.y..'], { anchor: 'center' }),
  ghost: two('Ghost', 'Creatures',
    ['..wwwww..', '.wwwwwww.', 'wwkwwwkww', 'wwkwwwkww', 'wwwwwwwww', 'wwwkkkwww', 'wwwwwwwww', 'wwwwwwwww', 'w.ww.ww.w'],
    ['..wwwww..', '.wwwwwww.', 'wwkwwwkww', 'wwkwwwkww', 'wwwwwwwww', 'wwwkkkwww', 'wwwwwwwww', 'wwwwwwwww', '.ww.ww.ww']),
  slime: two('Slime', 'Creatures',
    ['..........', '...iiii...', '..ieeeei..', '.iekeekei.', '.eeeeeeee.', 'eeeeeeeeee'],
    ['..........', '..........', '..iiiiii..', '.iekeekei.', 'eeeeeeeeee', 'eeeeeeeeee']),
  frog: two('Frog', 'Creatures',
    ['.ww..ww.', '.kw..kw.', 'eeeeeeee', 'eEEEEEEe', 'eeeeeeee', 'ee.ee.ee'],
    ['........', '.ww..ww.', '.kw..kw.', 'eeeeeeee', 'eEEEEEEe', 'eeeeeeee']),

  // ---- props ----
  ball: prop('Ball', ['.rrrr.', 'rrwwrr', 'rwwrrr', 'rrrrrr', 'rrrrrr', '.rrrr.']),
  star: prop('Star', ['...y...', '...y...', 'yyyyyyy', '.yyyyy.', '.yy.yy.', 'yy...yy']),
  heart: prop('Heart', ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...']),
  gift: prop('Gift', ['..y.y..', '.yyyyy.', 'rrryrrr', 'yyyyyyy', 'rrryrrr', 'rrryrrr']),
  pizza: prop('Pizza slice', ['tttttttt', 'yyryyyy.', '.yyyry..', '.yryyy..', '..yyy...', '..yy....', '...y....']),
  cookie: prop('Cookie', ['.tttt.', 'tNtttt', 'ttttNt', 'ttNttt', 'tttNtt', '.tttt.']),
  cake: prop('Cake', ['....r....', '..hhhhh..', '.hhhhhhh.', '.hwhhhwh.', '.YYYYYYY.', '.hhhhhhh.', '.YYYYYYY.', 'lllllllll'], { anchor: 'bottom' }),
  pie: prop('Cream pie', ['..wwww..', '.wwwwww.', 'wwwwwwww', 'tttttttt', '.gggggg.']),
  banana: prop('Banana peel', ['...yy...', '..yyyy..', '.yy..yy.', 'yy....yy', 'y......y']),
  bone: prop('Bone', ['w.....w', 'wwwwwww', 'w.....w']),
  trophy: prop('Trophy', ['yyyyyyy', 'y.yyy.y', '.yyyyy.', '..yyy..', '...y...', '..yyy..', '.nnnnn.'], { anchor: 'bottom' }),
  phone: prop('Phone', ['kkkk', 'kcck', 'kcck', 'kcck', 'kkkk']),
  book: prop('Book', ['bbbbbbb', 'bwwwwwb', 'bwwwwwb', 'bbbbbbb']),
  balloon: prop('Balloon', ['.rrr.', 'rrwrr', 'rrrrr', '.rrr.', '..r..', '..g..', '.g...', '..g..'], { anchor: 'bottom' }),
  bomb: prop('Cartoon bomb', ['....y.', '...g..', '.kkk..', 'kkwkk.', 'kkkkk.', '.kkk..']),
  coin: prop('Coin', ['.yyy.', 'yyYyy', 'yYyyy', 'yyyyy', '.yyy.']),
  key: prop('Key', ['yyy....', 'y.yyyyy', 'yyy.y.y']),
  rocket: prop('Rocket', ['..r..', '.rrr.', '.wcw.', '.www.', 'rwwwr', 'r.o.r', '..y..'], { anchor: 'bottom' }),
};
