// Camera shots: blocks on camera lines. Where shots overlap in time, the higher line wins,
// so a wide shot can run the whole scene while short close-ups cut in and out above it.
import * as THREE from 'three';

export const SHOT_TYPES = {
  still: { icon: '📷', label: 'Still view', tip: 'Holds the view you set up' },
  push: { icon: '🔍', label: 'Push in', tip: 'Slowly moves closer' },
  pull: { icon: '🔙', label: 'Pull out', tip: 'Slowly moves back' },
  pan: { icon: '↔', label: 'Pan across', tip: 'Slides sideways across the scene' },
  orbit: { icon: '⟲', label: 'Orbit', tip: 'Circles around what it looks at' },
  crane: { icon: '⬆', label: 'Crane up', tip: 'Rises up while looking at the scene' },
  zoom: { icon: '🔭', label: 'Zoom in', tip: 'Zooms the lens in without moving' },
  hand: { icon: '🤳', label: 'Handheld', tip: 'Your view with a little hand wobble' },
  closeup: { icon: '🎯', label: 'Close-up', tip: 'Close on a character’s face, follows them' },
  follow: { icon: '👣', label: 'Follow', tip: 'Keeps the view but follows a character' },
  wide: { icon: '🏞', label: 'Wide shot', tip: 'Shows the whole set' },
};

const V = (a) => new THREE.Vector3(...a);
const ease = (u) => u * u * (3 - 2 * u);

export function newShot(kind, line, start, view, target) {
  return {
    id: 'sh' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    kind, line, start: +start.toFixed(3), len: kind === 'wide' ? 4 : 3, amount: 1, trans: 'cut', blend: 0.6,
    view: { pos: view.pos.map(v => +v.toFixed(3)), tgt: view.tgt.map(v => +v.toFixed(3)), fov: +view.fov.toFixed(1) }, target: target || '',
  };
}

// The pose one shot gives at time t. headOf(uid) → world position of a character's face (or null).
export function shotPose(sh, t, headOf) {
  const u = Math.max(0, Math.min(1, (t - sh.start) / Math.max(0.05, sh.len))), e = ease(u), a = sh.amount ?? 1;
  let pos = V(sh.view.pos), tgt = V(sh.view.tgt), fov = sh.view.fov || 35;
  const fwd = tgt.clone().sub(pos), dist = fwd.length(); fwd.normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  switch (sh.kind) {
    case 'push': pos.addScaledVector(fwd, dist * 0.4 * a * e); break;
    case 'pull': pos.addScaledVector(fwd, -dist * 0.5 * a * e); break;
    case 'pan': { const off = (e - 0.5) * 4 * a; pos.addScaledVector(right, off); tgt.addScaledVector(right, off); break; }
    case 'orbit': { const off = pos.clone().sub(tgt).applyAxisAngle(new THREE.Vector3(0, 1, 0), (e - 0.5) * 1.6 * a); pos = tgt.clone().add(off); break; }
    case 'crane': pos.y += (e * 3 - 0.5) * a; tgt.y += e * 0.4 * a; break;
    case 'zoom': fov = fov * (1 - 0.45 * a * e); break;
    case 'hand': { const k = 0.07 * a; pos.x += Math.sin(t * 1.3) * k + Math.sin(t * 3.1) * k * 0.3; pos.y += Math.sin(t * 1.7) * k; tgt.x += Math.sin(t * 0.9) * k * 0.7; break; }
    case 'wide': pos = new THREE.Vector3(0, 3.4, 13 / Math.max(0.5, a)); tgt = new THREE.Vector3(0, 1.2, 0); fov = 35; break;
    case 'closeup': case 'follow': {
      const head = sh.target && headOf(sh.target);
      if (head) {
        if (sh.kind === 'follow') { const off = pos.clone().sub(tgt); tgt = head.clone(); pos = head.clone().add(off); }
        else { const back = pos.clone().sub(tgt).setY(0).normalize(); if (!isFinite(back.x)) back.set(0, 0, 1); tgt = head.clone(); pos = head.clone().addScaledVector(back, 2.4 / Math.max(0.4, a)).add(new THREE.Vector3(0, 0.15, 0)); fov = 32; }
      }
      break;
    }
  }
  return { pos, tgt, fov };
}

// Which shot is showing at time t: the highest line that has a shot there.
export function activeShot(shots, t, skip) {
  let best = null;
  for (const sh of shots || []) {
    if (sh === skip || t < sh.start || t > sh.start + sh.len) continue;
    if (!best || sh.line > best.line || (sh.line === best.line && sh.start > best.start)) best = sh;
  }
  return best;
}

// Final camera pose at t (with blends between shots), or null when no shot covers t.
export function cameraAt(shots, t, headOf, depth = 0) {
  const sh = activeShot(shots, t);
  if (!sh) return null;
  const p = shotPose(sh, t, headOf);
  if (sh.trans === 'blend' && depth < 3 && t - sh.start < (sh.blend || 0.6)) {
    const under = cameraAt(shots.filter(s => s !== sh), t, headOf, depth + 1) || cameraAt(shots.filter(s => s !== sh), sh.start - 0.001, headOf, depth + 1);
    if (under) {
      const k = ease((t - sh.start) / (sh.blend || 0.6));
      return { pos: under.pos.lerp(p.pos, k), tgt: under.tgt.lerp(p.tgt, k), fov: under.fov + (p.fov - under.fov) * k };
    }
  }
  return p;
}
