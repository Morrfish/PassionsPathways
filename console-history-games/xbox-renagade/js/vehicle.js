// RENAGADE: drivable vehicles (car, SUV, motorcycle, four-wheeler, semi truck).
// Arcade physics: speed along the heading plus some sideways slide for drifting.
'use strict';
const VEHICLES = (() => {
  const SPECS = {
    car:  { name: 'Sedan',        max: 30, rev: 9, accel: 11, brake: 22, turn: 1.9, wheelbase: 2.7, grip: 7, len: 4.4, wid: 1.8, offroad: 0.6, seat: [0.37, 1.0, 0.1], cam: [0, 3.2, -7.5], tough: 1 },
    suv:  { name: 'SUV',          max: 27, rev: 9, accel: 10, brake: 20, turn: 1.7, wheelbase: 3.0, grip: 7, len: 4.8, wid: 2.0, offroad: 0.85, seat: [0.42, 1.35, 0.3], cam: [0, 3.8, -8.5], tough: 1.5 },
    moto: { name: 'Motorcycle',   max: 34, rev: 4, accel: 14, brake: 20, turn: 2.6, wheelbase: 1.45, grip: 9, len: 2.1, wid: 0.8, offroad: 0.55, seat: [0, 0.86, 0.3], cam: [0, 2.4, -5.5], tough: 0.6, rider: true },
    quad: { name: 'Four-Wheeler', max: 23, rev: 6, accel: 12, brake: 20, turn: 2.4, wheelbase: 1.25, grip: 9, len: 1.9, wid: 1.25, offroad: 1.0, seat: [0, 0.86, 0.15], cam: [0, 2.6, -5.5], tough: 0.8, rider: true },
    semi: { name: 'Semi Truck',   max: 21, rev: 6, accel: 6, brake: 14, turn: 1.2, wheelbase: 5.4, grip: 6, len: 7.5, wid: 2.5, offroad: 0.7, seat: [0.6, 2.6, -1.2], cam: [0, 5.5, -13], tough: 3 },
  };
  const _fw = new THREE.Vector3();
  class Vehicle {
    constructor(def, scene) {
      this.def = def; this.id = def.id; this.kind = def.kind; this.spec = SPECS[def.kind];
      const m = ACTORS.vehicleModel(def.kind, { color: def.color });
      this.root = m.root; this.wheels = m.wheels;
      this.mesh = new THREE.Group(); this.mesh.add(this.root); scene.add(this.mesh);
      this.x = def.x; this.z = def.z; this.yaw = def.ry || 0; this.y = WORLD.height(this.x, this.z);
      this.speed = 0; this.lat = 0; this.steer = 0; this.spin = 0; this.pitch = 0; this.roll = 0;
      this.locked = !!def.locked; this.occupied = false;
      this.headlights = null;
      this.sync();
    }
    get fwd() { return _fw.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)); }
    seatWorld(out) {
      const s = this.spec.seat, c = Math.cos(this.yaw), sn = Math.sin(this.yaw);
      // seat offset: x to the left side (driver), z forward
      out.set(this.x + s[0] * c + s[2] * sn, this.y + s[1], this.z - s[0] * sn + s[2] * c);
      return out;
    }
    exitSpot() {
      const c = Math.cos(this.yaw), s = Math.sin(this.yaw), side = this.spec.wid / 2 + 1.0;
      // left side of the vehicle (driver door), else right
      const spots = [[side, 0], [-side, 0], [0, -this.spec.len / 2 - 1.2], [0, this.spec.len / 2 + 1.2]];
      for (const [lx, lz] of spots) {
        const p = { x: this.x + lx * c + lz * s, z: this.z - lx * s + lz * c };
        const q = { x: p.x, z: p.z }; WORLD.collide(q, 0.4, WORLD.height(p.x, p.z), 1.7);
        if (Math.hypot(q.x - p.x, q.z - p.z) < 0.05) return p;
      }
      return { x: this.x + side * c, z: this.z - side * s };
    }
    update(dt, input, others, onHit) {
      const S = this.spec;
      let thr = 0, steer = 0, hand = false;
      if (input) { thr = input.throttle; steer = input.steer; hand = input.handbrake; }
      const surf = WORLD.surface(this.x, this.z);
      const off = surf === 'road' ? 1 : surf === 'rubble' ? Math.min(1, S.offroad * 0.75 + 0.1) : S.offroad + (1 - S.offroad) * 0.35;
      // throttle / brake
      if (thr > 0) this.speed += (this.speed < -0.5 ? S.brake : S.accel) * thr * dt;
      else if (thr < 0) this.speed += (this.speed > 0.5 ? -S.brake : -S.accel * 0.7) * -thr * dt;
      const drag = 0.25 + (1 - off) * 1.6 + (thr === 0 ? 0.6 : 0);
      this.speed -= this.speed * drag * dt * 0.35;
      if (thr === 0 && Math.abs(this.speed) < 0.4) this.speed = 0;
      if (hand) this.speed *= 1 - 1.8 * dt;
      const maxF = S.max * (0.55 + 0.45 * off);
      this.speed = Math.max(-S.rev, Math.min(maxF, this.speed));
      // steering: less steering lock at speed
      const lock = 0.6 / (1 + Math.abs(this.speed) * 0.04);
      this.steer += (steer * lock - this.steer) * Math.min(1, dt * 6);
      const yawRate = this.speed * Math.tan(this.steer) / S.wheelbase * (S.turn / 1.9);
      this.yaw += yawRate * dt;
      // sideways slide (handbrake and fast corners)
      this.lat += -yawRate * this.speed * 0.06 * (hand ? 3 : 1) * dt * 10 * 0.1;
      this.lat -= this.lat * Math.min(1, (hand ? S.grip * 0.25 : S.grip) * dt);
      const f = this.fwd, sx = Math.cos(this.yaw), sz = -Math.sin(this.yaw);
      const px = this.x, pz = this.z;
      this.x += (f.x * this.speed + sx * this.lat) * dt;
      this.z += (f.z * this.speed + sz * this.lat) * dt;
      this.x = Math.max(-WORLD.LIMIT_X, Math.min(WORLD.LIMIT_X, this.x));
      // collisions: circles along the length
      const n = Math.max(2, Math.round(S.len / S.wid)), r = S.wid / 2;
      let crash = null;
      for (let i = 0; i < n; i++) {
        const o = (i / (n - 1) - 0.5) * (S.len - S.wid);
        const c = { x: this.x + f.x * o, z: this.z + f.z * o };
        const hit = WORLD.collide(c, r, this.y + 0.3, 1.6);
        if (hit) {
          const dx = c.x - (this.x + f.x * o), dz = c.z - (this.z + f.z * o);
          this.x += dx; this.z += dz;
          if (!crash) crash = hit;
        }
      }
      for (const v of others) {
        if (v === this) continue;
        const dx = this.x - v.x, dz = this.z - v.z, d = Math.hypot(dx, dz), min = (S.len + v.spec.len) * 0.3;
        if (d < min && d > 0.01) { const p = (min - d) / d; this.x += dx * p * 0.6; this.z += dz * p * 0.6; v.x -= dx * p * 0.4; v.z -= dz * p * 0.4; if (Math.abs(this.speed) > 4) crash = crash || { c: { tag: 'vehicle' }, nx: dx / d, nz: dz / d }; }
      }
      if (crash) {
        const head = -(crash.nx * f.x + crash.nz * f.z); // 1 = straight into it
        const imp = Math.abs(this.speed) * Math.max(0.2, head);
        if (crash.c.tag === 'barricade' && onHit) onHit('barricade', this, imp);
        if (imp > 5 && onHit) onHit('crash', this, imp);
        this.speed *= head > 0.6 ? -0.25 : 0.75;
      }
      // follow the ground
      const hf = WORLD.height(this.x + f.x * S.len * 0.4, this.z + f.z * S.len * 0.4);
      const hb = WORLD.height(this.x - f.x * S.len * 0.4, this.z - f.z * S.len * 0.4);
      const hl = WORLD.height(this.x + sx * S.wid * 0.5, this.z + sz * S.wid * 0.5);
      const hr = WORLD.height(this.x - sx * S.wid * 0.5, this.z - sz * S.wid * 0.5);
      this.y = Math.max((hf + hb + hl + hr) / 4, Math.min(hf, hb, hl, hr));
      this.pitch += (Math.atan2(hb - hf, S.len * 0.8) - this.pitch) * Math.min(1, dt * 8);
      this.roll += (Math.atan2(hl - hr, S.wid) + (S.rider ? -this.steer * Math.min(1, Math.abs(this.speed) / 15) * 0.6 : 0) - this.roll) * Math.min(1, dt * 6);
      this.spin += this.speed * dt / 0.4;
      this.moved = Math.hypot(this.x - px, this.z - pz);
      this.sync();
      return { surf, slide: Math.abs(this.lat) };
    }
    sync() {
      this.mesh.position.set(this.x, this.y, this.z);
      this.mesh.rotation.set(this.pitch, this.yaw, this.roll, 'YXZ');
      for (const w of this.wheels) {
        w.rotation.x = this.spin;
        if (w.name.startsWith('wheel_F')) w.rotation.y = this.steer;
      }
    }
  }
  return { Vehicle, SPECS };
})();
