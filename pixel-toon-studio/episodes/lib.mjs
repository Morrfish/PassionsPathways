// Screenplay tools: write a long cartoon as a script of beats (say, walk, throw...)
// and build() turns it into a cartoon file. Used by the files in this folder;
// run `node episodes/build.mjs` to write them into ../cartoons/.
import { CAST } from '../js/cast.js';
import { SETS } from './sets.mjs';

const W = 320, H = 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const speakLen = (s) => clamp(0.9 + String(s).split(/\s+/).length * 0.33, 1.3, 6);
const isPerson = (sprite, extra) => !!((extra[sprite] || CAST[sprite] || {}).person);
const suffix = (m) => (m && m !== 'normal' ? '-' + m : '');

// ---- beats: each returns how many seconds it takes ----
// say('sam', 'Hello!', 'happy')   options: { kind: 'shout' | 'thought', quick: true }
export const say = (who, text, mood, o = {}) => (c) => {
  const a = c.actor(who); if (mood) a.mood = mood;
  const d = speakLen(text), m = suffix(a.mood);
  a.L.do.push({ t: c.t, say: text, hold: d, kind: o.kind, ...(a.person ? { anim: 'talk' + m } : {}) });
  if (a.person) a.L.do.push({ t: c.t + d, anim: (a.pose || 'stand') + m });
  return d + (o.quick ? 0.05 : 0.3);
};
export const shout = (who, text, mood = 'angry') => say(who, text, mood, { kind: 'shout' });
export const think = (who, text, mood) => say(who, text, mood, { kind: 'thought' });
export const mood = (who, m) => (c) => { const a = c.actor(who); a.mood = m; if (a.person) a.L.do.push({ t: c.t, anim: 'stand' + suffix(m) }); return 0; };
export const face = (who, dir) => (c) => {
  const a = c.actor(who);
  const right = dir === 'right' ? true : dir === 'left' ? false : c.actor(dir).x >= a.x;
  a.right = right; a.L.do.push({ t: c.t, flip: !right }); return 0;
};
const moveTo = (who, x, speed, anim) => (c) => {
  const a = c.actor(who), d = Math.max(0.1, Math.abs(x - a.x) / speed), m = suffix(a.mood);
  if (Math.abs(x - a.x) < 1) return 0;
  a.right = x > a.x;
  a.L.do.push({ t: c.t, flip: !a.right, dur: d, x, anim: a.person ? anim + m : 'move' });
  a.L.do.push({ t: c.t + d, anim: a.person ? 'stand' + m : Object.keys(a.def.frames || { a: 1 })[0] });
  a.x = x; return d;
};
export const walk = (who, x, speed = 55) => moveTo(who, x, speed, 'walk');
export const run = (who, x, speed = 130) => moveTo(who, x, speed, 'run');
// enter('mia', 'left', 100)  comes on from off screen
export const enter = (who, side, x, o = {}) => (c) => {
  const off = side === 'left' ? -24 : W + 24, a = c.actor(who, { x: off });
  if (o.mood) a.mood = o.mood;
  a.x = off; a.L.do.push({ t: c.t, show: true, x: off, y: a.y });
  return (o.run ? run(who, x) : walk(who, x, o.speed))(c);
};
export const exit = (who, side, o = {}) => (c) => {
  const d = (o.run ? run : walk)(who, side === 'left' ? -24 : W + 24, o.speed)(c);
  c.actor(who).L.do.push({ t: c.t + d, hide: true }); return d;
};
export const jump = (who, n = 1, h = 14) => (c) => {
  const a = c.actor(who), m = suffix(a.mood);
  a.L.do.push({ t: c.t, dur: 0.4, arc: h, repeat: n, ...(a.person ? { anim: 'jump' + m } : {}) });
  c.sfx('jump', 0.5);
  if (a.person) a.L.do.push({ t: c.t + 0.4 * n, anim: 'stand' + m });
  return 0.4 * n;
};
export const cheer = (who, d = 1.2) => (c) => { const a = c.actor(who); if (a.person) { a.L.do.push({ t: c.t, anim: 'dance' + suffix(a.mood) }); a.L.do.push({ t: c.t + d, anim: 'stand' + suffix(a.mood) }); } else a.L.do.push({ t: c.t, dur: 0.3, arc: 8, repeat: Math.round(d / 0.3) }); return d; };
export const point = (who, d = 0.8) => (c) => { const a = c.actor(who), m = suffix(a.mood); a.L.do.push({ t: c.t, anim: 'point' + m }); a.L.do.push({ t: c.t + d, anim: 'stand' + m }); return d; };
export const shake = (who, d = 0.8, amp = 1) => (c) => { c.actor(who).L.do.push({ t: c.t, dur: d, shake: amp }); return d; };
export const spin = (who, d = 0.6, turns = 1) => (c) => { const a = c.actor(who); a.L.do.push({ t: c.t, dur: d, rot: 360 * turns }); a.L.do.push({ t: c.t + d, rot: 0 }); return d; };
export const fall = (who, d = 0.3) => (c) => { c.actor(who).L.do.push({ t: c.t, dur: d, rot: 90, ease: 'in' }); c.sfx('thud', 0.8, d); return d; };
export const getUp = (who, d = 0.3) => (c) => { c.actor(who).L.do.push({ t: c.t, dur: d, rot: 0 }); return d; };
export const fly = (who, x, y, d = 1, arc = 0) => (c) => { const a = c.actor(who); a.right = x >= a.x; a.L.do.push({ t: c.t, flip: !a.right, dur: d, x, y, arc, ease: 'inout' }); a.x = x; a.y = y; return d; };
export const grow = (who, s, d = 0.5) => (c) => { c.actor(who).L.do.push({ t: c.t, dur: d, scale: s, ease: 'back' }); return d; };
export const fade = (who, alpha, d = 0.5) => (c) => { c.actor(who).L.do.push({ t: c.t, dur: d, alpha }); return d; };
export const hide = (who) => (c) => { c.actor(who).L.do.push({ t: c.t, hide: true }); return 0; };
export const show = (who, x, y) => (c) => { const a = c.actor(who, { hide: c.t > 0 }); if (x != null) { a.x = x; a.y = y ?? a.y; } a.L.do.push({ t: c.t, show: true, x: a.x, y: a.y }); return 0; };
export const bob = (who, amp = 1, period = 0.6) => (c) => { c.actor(who).L.do.push({ t: c.t, bob: amp ? [amp, period] : null }); return 0; };
export const puff = (who, colors = ['w', 'l'], n = 12) => (c) => { c.actor(who).L.do.push({ t: c.t, burst: { color: colors, n, speed: 40, life: 0.5, oy: -20 } }); return 0; };
export const emote = (who, sym = '!', d = 0.8) => (c) => { c.actor(who).L.do.push({ t: c.t, say: sym, hold: d }); return d; };
// throwAt('sam', 'pie', 'gloom', { hit: 'splat', colors: ['w'] })
export const throwAt = (who, sprite, target, o = {}) => (c) => {
  const a = c.actor(who), b = c.actor(target), id = c.prop(sprite, { hide: true, z: 8 });
  const L = c.layer(id), f = b.x >= a.x ? 1 : -1, d = o.d || 0.55;
  a.right = f > 0;
  a.L.do.push({ t: c.t, flip: f < 0, ...(a.person ? { anim: 'throw' + suffix(a.mood) } : {}) });
  L.do.push({ t: c.t + 0.25, show: true, at: a.L.id, ox: f * 10, oy: -30 });
  L.do.push({ t: c.t + 0.25, dur: d, to: b.L.id, oy: -26, arc: o.arc ?? 28, rot: 360 * f });
  L.do.push({ t: c.t + 0.25 + d, hide: !o.stay, burst: { color: o.colors || ['w', 'l'], n: 10, speed: 36, life: 0.45 } });
  c.sfx('throw', 0.7, 0.2); c.sfx(o.hit || 'bonk', 0.9, 0.25 + d);
  return 0.3 + d;
};
// give('chef', 'pizza', 'sam')  hands a thing over
export const give = (who, sprite, target, o = {}) => (c) => {
  const a = c.actor(who), b = c.actor(target), id = c.prop(sprite, { hide: true, z: 8 });
  const L = c.layer(id), f = b.x >= a.x ? 1 : -1;
  L.do.push({ t: c.t, show: true, at: a.L.id, ox: f * 12, oy: -18 });
  L.do.push({ t: c.t, dur: 0.6, to: b.L.id, ox: -f * 12, oy: -18, arc: 8 });
  L.do.push({ t: c.t + (o.keep || 1.2), hide: true });
  c.sfx('pop', 0.6, 0.6);
  return 0.8;
};
// things in the scene: put('pie1', 'pie', 200, 120), move('pie1', 100, 150, 0.5, 20), remove('pie1')
export const put = (id, sprite, x, y, o = {}) => (c) => { c.actor(id, { sprite, x, y, z: o.z ?? 3, scale: o.scale, hide: c.t > 0, flip: o.flip }); if (c.t > 0) c.layer(id).do.push({ t: c.t, show: true }); if (o.anim) c.layer(id).anim = o.anim; if (o.bob) c.layer(id).do.push({ t: c.t, bob: o.bob }); return 0; };
export const move = (id, x, y, d = 0.5, arc = 0, o = {}) => (c) => { const a = c.actor(id); a.L.do.push({ t: c.t, dur: d, x, y, arc, ...(o.rot ? { rot: o.rot } : {}), ...(o.ease ? { ease: o.ease } : {}) }); a.x = x; a.y = y; return d; };
export const remove = (id, burst) => (c) => { c.actor(id).L.do.push({ t: c.t, hide: true, ...(burst ? { burst: { color: burst, n: 12, speed: 40, life: 0.5 } } : {}) }); return 0; };
export const anim = (id, name) => (c) => { c.actor(id).L.do.push({ t: c.t, anim: name }); return 0; };
export const follow = (id, who, d = 0.3, ox = 0, oy = -20) => (c) => { c.actor(id).L.do.push({ t: c.t, dur: d, to: c.actor(who).L.id, ox, oy }); return d; };
// sound and words on screen
export const sfx = (name, vol = 0.9) => (c) => { c.sfx(name, vol); return 0; };
export const pop = (text, color = 'y', o = {}) => (c) => { c.S.text.push({ t: c.t, dur: o.d || 0.9, kind: 'pop', text, y: o.y ?? 46, ...(o.x ? { x: o.x } : {}), color, ...(o.size ? { size: o.size } : {}) }); return 0; };
export const caption = (text, d) => (c) => { const len = d || speakLen(text); c.S.text.push({ t: c.t, dur: len, kind: 'caption', text }); return len + 0.2; };
export const narrator = (text, d) => (c) => { const len = d || speakLen(text) + 0.4; c.S.text.push({ t: c.t, dur: len, kind: 'narrator', text, width: 190 }); return len + 0.2; };
export const label = (text, x, y, d = 2, color = 'w') => (c) => { c.S.text.push({ t: c.t, dur: d, kind: 'label', text, x, y, color }); return 0; };
// camera
export const zoom = (who, z = 1.6, d = 0.4) => (c) => {
  const a = c.actor(who), vw = W / z, vh = H / z;
  const cx = clamp(a.x, vw / 2, W - vw / 2), cy = clamp(a.y - 26, vh / 2, H - vh / 2);
  c.S.camera.push({ t: c.t, dur: d, zoom: z, x: cx - W / 2, y: cy - H / 2, ease: 'inout' }); return d;
};
export const unzoom = (d = 0.4) => (c) => { c.S.camera.push({ t: c.t, dur: d, zoom: 1, x: 0, y: 0, ease: 'inout' }); return d; };
export const quake = (d = 0.4, amp = 3) => (c) => { c.S.camera.push({ t: c.t, dur: d, shake: amp }); return 0; };
// timing
export const wait = (d = 0.5) => () => d;
export const par = (...beats) => (c) => { const t0 = c.t; let max = 0; for (const b of beats) { c.t = t0; max = Math.max(max, b(c) || 0); } c.t = t0; return max; };
export const seq = (...beats) => (c) => { const t0 = c.t; for (const b of beats) c.t += b(c) || 0; const d = c.t - t0; c.t = t0; return d; };
export const bg = (...beats) => (c) => { seq(...beats)(c); return 0; };
export const after = (d, ...beats) => seq(wait(d), ...beats);

// scene('street', { cast: { sam: [80, 'right'], mia: [220, 'left', 'happy'] }, music: 'bounce' }, [ beats ])
export const scene = (set, opts, beats) => ({ set, opts: opts || {}, beats });
// a title card: card('EPISODE 1', 'The Robot Who Ate Homework')
export const card = (title, sub, o = {}) => ({ card: true, title, sub, opts: o });

export function build(meta, scenes) {
  const extra = meta.sprites || {};
  const out = { id: meta.id, version: meta.version || 1, title: meta.title, blurb: meta.blurb, size: 'wide', poster: meta.poster ?? 8, palette: meta.palette || {}, sprites: { ...extra }, sets: {}, scenes: [], audio: [] };
  const music = [];
  let start = 0;
  scenes.forEach((sc, si) => {
    const id = 's' + String(si + 1).padStart(2, '0');
    if (sc.card) {
      const dur = sc.opts.dur || 3.2;
      out.scenes.push({ id, dur, in: 'fade', out: 'fade', bg: 'v', layers: [{ kind: 'grad', colors: sc.opts.colors || ['v', 'B', 'b'] }, { kind: 'stars', n: 50, area: [0, 0, W, H] }, ...(sc.opts.layers || [])],
        text: [{ t: 0.3, dur: dur - 0.5, kind: 'title', text: sc.title, y: sc.opts.y ?? (sc.sub ? 62 : 84), color: 'Y' }, ...(sc.sub ? [{ t: 0.8, dur: dur - 1, kind: 'label', text: sc.sub, y: sc.opts.subY ?? 118, size: 2 }] : [])],
        audio: sc.opts.sfx ? [{ t: 0.3, sfx: sc.opts.sfx }] : [] });
      music.push({ song: sc.opts.music || null, start, dur }); start += dur; return;
    }
    const set = SETS[sc.set]; if (!set) throw new Error(`No set called "${sc.set}"`);
    if (!out.sets[sc.set]) { out.sets[sc.set] = set.layers; Object.assign(out.sprites, set.sprites); Object.assign(out.palette, set.palette || {}); }
    const ground = sc.opts.ground || set.ground;
    const S = { id, dur: 0, in: 'fade', inDur: 0.25, set: sc.set, bg: set.bg || 'k', layers: [], camera: [], text: [], audio: [] };
    const actors = {}; let props = 0;
    const c = {
      t: 0, S,
      actor(name, init = {}) {
        if (actors[name]) return actors[name];
        const sprite = init.sprite || (meta.cast && meta.cast[name]) || name;
        const def = extra[sprite] || out.sprites[sprite] || CAST[sprite]; if (!def) throw new Error(`Scene ${id}: no character or sprite "${sprite}"`);
        const person = !!def.person;
        const a = { x: init.x ?? 160, y: init.y ?? ground, right: !init.flip, mood: init.mood || 'normal', person, def };
        a.L = { id: name, sprite, x: a.x, y: a.y, z: init.z ?? 5, do: [] };
        if (init.flip) a.L.flip = true; if (init.hide) a.L.hide = true; if (init.scale) a.L.scale = init.scale;
        if (person && a.mood !== 'normal') a.L.anim = 'stand-' + a.mood;
        if (!person && def.anims && def.anims.move && init.anim !== false) a.L.anim = init.anim || Object.keys(def.frames)[0];
        S.layers.push(a.L); actors[name] = a; return a;
      },
      layer: (name) => actors[name].L,
      prop(sprite, init) { const name = 'prop' + (++props); c.actor(name, { sprite, ...init, anim: false }); return name; },
      sfx(name, vol = 0.9, delay = 0) { S.audio.push({ t: +(c.t + delay).toFixed(2), sfx: name, vol }); },
    };
    for (const [name, v] of Object.entries(sc.opts.cast || {})) c.actor(name, { x: v[0], flip: v[1] === 'left', mood: v[2], y: v[3] });
    for (const b of sc.beats) c.t += b(c) || 0;
    S.dur = +(c.t + (sc.opts.pad ?? 0.5)).toFixed(2);
    for (const L of S.layers) { L.do = L.do.map((a) => ({ ...a, t: +a.t.toFixed(2), ...(a.dur ? { dur: +a.dur.toFixed(2) } : {}) })); if (!L.do.length) delete L.do; }
    for (const k of ['camera', 'text', 'audio']) { S[k].forEach((x) => { x.t = +x.t.toFixed(2); }); if (!S[k].length) delete S[k]; }
    if (sc.opts.out) S.out = sc.opts.out;
    out.scenes.push(S);
    music.push({ song: sc.opts.music === undefined ? (music.length ? music[music.length - 1].song : null) : sc.opts.music, start, dur: S.dur });
    start += S.dur;
  });
  // one music clip for each run of scenes that share a song
  for (let i = 0; i < music.length; i++) {
    if (!music[i].song) continue;
    let j = i; while (j + 1 < music.length && music[j + 1].song === music[i].song) j++;
    out.audio.push({ id: 'music' + i, t: +music[i].start.toFixed(2), song: music[i].song, vol: meta.musicVol ?? 0.3, dur: +(music[j].start + music[j].dur - music[i].start).toFixed(2), fadeIn: 0.3, fadeOut: 0.6 });
    i = j;
  }
  for (const key of Object.keys(out.sprites)) if (!out.sprites[key]) delete out.sprites[key];
  out.duration = start;
  return out;
}
