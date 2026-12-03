// Premade motions. Each motion adds to an offset pose:
// o = {x,y,z, rx,ry,rz, sx,sy,sz}. t = local time (seconds * speed), a = amount.
const TAU = Math.PI * 2;
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const ease = (k) => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
const squash = (o, k) => { o.sy *= 1 + k; o.sx *= 1 - k * 0.5; o.sz *= 1 - k * 0.5; };

export const MOTIONS = {
  breathe: { label: 'Breathe (idle)', fn(t, a, o) { squash(o, 0.025 * a * Math.sin(t * 2.2)); } },
  talkbob: { label: 'Talk bounce (follows voice)', fn(t, a, o, c) { squash(o, 0.09 * a * c.level); o.rx -= 0.06 * a * c.level; o.y += 0.03 * a * c.level; } },
  bounce: { label: 'Bounce', fn(t, a, o) { const s = Math.abs(Math.sin(t * 4)); o.y += s * 0.35 * a; squash(o, s < 0.25 ? -0.14 * a * (1 - s / 0.25) : 0.06 * a * s); } },
  hop: { label: 'Hop', fn(t, a, o) {
    const p = (t % 1.3) / 1.3;
    if (p < 0.2) squash(o, -0.16 * a * Math.sin(p / 0.2 * Math.PI));
    else if (p < 0.75) { const k = (p - 0.2) / 0.55; o.y += Math.sin(k * Math.PI) * 0.7 * a; squash(o, 0.1 * a * Math.sin(k * Math.PI)); }
    else squash(o, -0.12 * a * Math.sin((p - 0.75) / 0.25 * Math.PI));
  } },
  jump: { label: 'Big jump', fn(t, a, o) {
    const p = (t % 2.2) / 2.2;
    if (p < 0.25) squash(o, -0.22 * a * Math.sin(p / 0.25 * Math.PI * 0.5));
    else if (p < 0.65) { const k = (p - 0.25) / 0.4; o.y += Math.sin(k * Math.PI) * 1.6 * a; squash(o, 0.15 * a * (1 - Math.abs(k * 2 - 1))); o.rx += Math.sin(k * Math.PI) * 0.1; }
    else if (p < 0.8) squash(o, -0.2 * a * Math.sin((p - 0.65) / 0.15 * Math.PI));
  } },
  waddle: { label: 'Waddle in place', fn(t, a, o) { o.rz += 0.12 * a * Math.sin(t * 6); o.y += Math.abs(Math.sin(t * 6)) * 0.06 * a; } },
  walk: { label: 'Walk back & forth', fn(t, a, o) {
    const range = 2.5 * a, sp = 0.8, L = range * 2;
    const d = (t * sp) % (2 * L); const fwd = d < L; const x = fwd ? -range + d : range - (d - L);
    o.x += x; o.ry += (fwd ? 0.55 : -0.55);
    o.rz += 0.1 * Math.sin(t * 7); o.y += Math.abs(Math.sin(t * 7)) * 0.07;
  } },
  slidein: { label: 'Slide in from left', fn(t, a, o) { const k = ease(t / 1.2); o.x += (k - 1) * 6 * a; o.rz += Math.sin(Math.min(1, t / 1.2) * Math.PI) * 0.15; } },
  popin: { label: 'Pop in (appear)', fn(t, a, o) {
    const k = Math.min(1, t / 0.5); const s = k >= 1 ? 1 : (1 - Math.cos(k * Math.PI * 2.5) * Math.exp(-k * 4)) * k;
    o.sx *= s; o.sy *= s; o.sz *= s;
  } },
  popout: { label: 'Pop out (vanish)', fn(t, a, o) { const k = Math.min(1, t / 0.4); const s = k < 0.3 ? 1 + k * 0.6 : Math.max(0.0001, 1.18 * (1 - (k - 0.3) / 0.7)); o.sx *= s; o.sy *= s; o.sz *= s; } },
  peek: { label: 'Peek up from below', fn(t, a, o) { const p = (t % 4) / 4; const k = p < 0.2 ? ease(p / 0.2) : p < 0.7 ? 1 : 1 - ease((p - 0.7) / 0.2); o.y += (k - 1) * 2.2 * a; } },
  sway: { label: 'Sway', fn(t, a, o) { o.rz += 0.1 * a * Math.sin(t * 1.6); } },
  nod: { label: 'Nod yes', fn(t, a, o) { o.rx += 0.14 * a * Math.max(0, Math.sin(t * 5)); } },
  shake: { label: 'Shake no', fn(t, a, o) { o.ry += 0.3 * a * Math.sin(t * 9); } },
  lookaround: { label: 'Look around', fn(t, a, o) { o.ry += 0.45 * a * Math.sin(t * 0.8) * (0.5 + 0.5 * Math.sin(t * 0.33)); } },
  spin: { label: 'Spin', fn(t, a, o) { o.ry += t * 2 * a; } },
  float: { label: 'Float', fn(t, a, o) { o.y += (0.3 + 0.15 * Math.sin(t * 1.7)) * a; o.rz += 0.06 * Math.sin(t * 1.1); } },
  dance: { label: 'Dance', fn(t, a, o) { const b = Math.abs(Math.sin(t * 5)); o.y += b * 0.18 * a; o.rz += 0.16 * a * Math.sin(t * 2.5); o.ry += 0.3 * a * Math.sin(t * 1.25); squash(o, b < 0.2 ? -0.08 * a : 0.03 * a); } },
  wobble: { label: 'Jelly wobble', fn(t, a, o) { const s = Math.sin(t * 11) * 0.06 * a; o.sx *= 1 + s; o.sz *= 1 + s; o.sy *= 1 - s; } },
  shiver: { label: 'Shiver', fn(t, a, o) { const k = Math.floor(t * 30); o.x += (hash(k) - 0.5) * 0.04 * a; o.rz += (hash(k + 9) - 0.5) * 0.06 * a; } },
  circle: { label: 'Walk in a circle', fn(t, a, o) { const r = 1.6 * a, ang = t * 0.7; o.x += Math.cos(ang) * r; o.z += Math.sin(ang) * r; o.ry += -ang - Math.PI / 2 + Math.PI; o.rz += 0.08 * Math.sin(t * 7); o.y += Math.abs(Math.sin(t * 7)) * 0.05; } },
  fall: { label: 'Fall over', fn(t, a, o) { const k = ease(t / 0.8); o.rz += k * 1.45 * a; } },
  excited: { label: 'Excited wiggle', fn(t, a, o) { o.rz += 0.15 * a * Math.sin(t * 14); o.y += Math.abs(Math.sin(t * 7)) * 0.12 * a; squash(o, 0.04 * a * Math.sin(t * 14)); } },
};

// Face actions: they change the eyes / mouth for a moment (default length in seconds).
const F = (label, dur, fn) => ({ label, dur, face: true, fn: (t, a, o) => fn(o.face, t, a) });
Object.assign(MOTIONS, {
  f_wink: F('👁 Wink', 0.5, f => { f.wink = 'left'; }),
  f_winkr: F('👁 Wink (other eye)', 0.5, f => { f.wink = 'right'; }),
  f_blink: F('👁 Fast blinking', 2, f => { f.blinkFast = true; }),
  f_shut: F('👁 Eyes closed', 2, f => { f.shut = true; }),
  f_squint: F('👁 Squint', 2, f => { f.squint = true; }),
  f_wide: F('👁 Eyes pop wide', 1.5, f => { f.wide = true; }),
  f_cross: F('👁 Cross-eyed', 2, f => { f.cross = true; }),
  f_roll: F('👁 Eye roll', 1.2, (f, t) => { f.roll = Math.min(1, t / 1.2) * Math.PI; }),
  f_left: F('👁 Look left', 2, f => { f.lookX = -0.6; f.lookY = 0; }),
  f_right: F('👁 Look right', 2, f => { f.lookX = 0.6; f.lookY = 0; }),
  f_up: F('👁 Look up', 2, f => { f.lookX = 0; f.lookY = 0.45; }),
  f_down: F('👁 Look down', 2, f => { f.lookX = 0; f.lookY = -0.45; }),
  f_side: F('👁 Side-eye', 2, f => { f.sideEye = true; f.lookX = 0.6; }),
  f_brow: F('👁 Raise an eyebrow', 1.5, f => { f.browRaise = true; }),
  f_grin: F('👄 Big grin', 2, f => { f.mouth = 'grin'; }),
  f_frown: F('👄 Frown', 2, f => { f.mouth = 'frown'; }),
  f_o: F('👄 "Ooh!" mouth', 1.5, f => { f.mouth = 'o'; f.wide = true; }),
  f_tongue: F('👄 Stick tongue out', 1.5, f => { f.mouth = 'tongue'; }),
  f_grit: F('👄 Grit teeth', 1.5, f => { f.mouth = 'grit'; f.squint = true; }),
  f_scream: F('👄 Scream', 1.5, f => { f.mouth = 'scream'; f.wide = true; }),
  f_smirk: F('👄 Smirk', 2, f => { f.mouth = 'smirk'; f.browRaise = true; }),
});

export function blankPose() { return { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1, sz: 1, face: {} }; }
export function motionEnd(m) {
  const def = MOTIONS[m.type];
  if (m.end !== '' && m.end != null) return +m.end;
  return def && def.face ? (+m.start || 0) + def.dur : Infinity;
}

export function evalMotions(list, t, ctx) {
  const o = blankPose();
  for (const m of list || []) {
    const def = MOTIONS[m.type]; if (!def) continue;
    const start = +m.start || 0, end = motionEnd(m);
    if (def.face) { if (t >= start && t <= end) def.fn((t - start) * (m.speed ?? 1), m.amp ?? 1, o, ctx); continue; }
    if (t < start) { if (m.type === 'popin') { o.sx *= 0.0001; o.sy *= 0.0001; o.sz *= 0.0001; } continue; }
    let lt = (Math.min(t, end) - start) * (m.speed ?? 1);
    if (t > end && m.type !== 'popout' && m.type !== 'fall' && m.type !== 'slidein' && m.type !== 'popin') continue;
    def.fn(lt, m.amp ?? 1, o, ctx);
  }
  return o;
}
