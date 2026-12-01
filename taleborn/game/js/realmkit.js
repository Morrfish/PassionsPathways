// Taleborn: shared helpers for building Realm maps and story scenes (used by the Realm files after Sakuraden).
// TB.KIT(realmName) returns small helpers bound to that Realm: grid drawing, rooms, doors, trainers, team levels.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  TB.KIT = function (realm, defaults) {
    defaults = defaults || {};
    const sp = (n) => TB.findSpecies(n);
    // an Echo at a level, Ascended along plain "Level N" steps (conditional Ascensions stay put)
    function mon(n, l) {
      let id = sp(n);
      for (let i = 0; i < 5; i++) { const c = TB.CREATURES[id]; if (c && c.evoLevel && l >= c.evoLevel && c.next && !/at night|in daytime|at the|with|holding|alignment/.test(c.evoText)) id = c.next; else break; }
      return TB.makeMon(id, l);
    }
    // the exact species at a level, never Ascended (story Echoes: 'a Gigglet in a mask' stays a Gigglet)
    const raw = (n, l) => TB.makeMon(sp(n), l);
    const G = (w, h, fill) => Array.from({ length: h }, () => Array(w).fill(fill));
    const rect = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y] && g[y][x] !== undefined) g[y][x] = ch; };
    const put = (g, x, y, ch) => { if (g[y] && g[y][x] !== undefined) g[y][x] = ch; };
    const strs = (g) => g.map((r) => r.join(""));
    const beat = (id) => TB.flag("TR_" + id);
    const tr = (o) => TB.trainerNpc(o);
    // a trainer who stands in the way and steps aside (dx, dy) once beaten
    const blocker = (o, dx, dy) => Object.assign({}, o, { x: () => (beat(o.trainer.id) ? o.x + (dx || 0) : o.x), y: () => (beat(o.trainer.id) ? o.y + (dy || 0) : o.y), talk: (n) => TB.trainerChallenge(n, false) });
    function room(id, o) {
      const w = o.w || 11, h = o.h || 8;
      const g = G(w, h, "F");
      rect(g, 0, 0, w - 1, 0, "W"); rect(g, 0, 0, 0, h - 1, "W"); rect(g, w - 1, 0, w - 1, h - 1, "W"); rect(g, 0, h - 1, w - 1, h - 1, "W");
      const dx = Math.floor(w / 2);
      put(g, dx, h - 1, "c"); put(g, dx, h - 2, "c");
      if (o.build) o.build(g, { put, rect });
      TB.MAPS[id] = Object.assign({
        name: o.name, indoor: true, tiles: strs(g), floor: o.floor || defaults.floor || "#e8d8b8", floor2: o.floor2 || defaults.floor2 || "#d8c8a0",
        wall: o.wall || defaults.wall || "#f4ecdc", carpet: o.carpet || defaults.carpet || "#d8343a",
        warps: [{ x: dx, y: h - 1, to: o.exit.map, tx: o.exit.x, ty: o.exit.y, dir: "down" }],
        battleBg: o.battleBg || defaults.battleBg || "grass", realm,
        npcs: [], objects: [], signs: [],
      }, o.extra || {});
      return TB.MAPS[id];
    }
    // with no ex, you come in one step above the room's own exit door (its middle bottom tile), whatever size the room is.
    // (It used to be a fixed 5,6, which is inside the wall or a table in small or wide rooms.)
    const inside = (to) => { const m = TB.MAPS[to]; if (!m || !m.tiles) return [5, 6]; const ex = (m.warps || []).find((w) => w.y === m.tiles.length - 1); return [ex ? ex.x : Math.floor(m.tiles[0].length / 2), m.tiles.length - 2]; };
    const door = (b, to, ex) => Object.assign(b, { door: ex ? { x: b.x + Math.floor(b.w / 2), y: b.y + b.h - 1, to, tx: ex.x, ty: ex.y, dir: "up" }
      : { x: b.x + Math.floor(b.w / 2), y: b.y + b.h - 1, to, dir: "up",
          get tx() { return this._tx != null ? this._tx : inside(to)[0]; }, set tx(v) { this._tx = v; },
          get ty() { return this._ty != null ? this._ty : inside(to)[1]; }, set ty(v) { this._ty = v; } } });
    const out = (b, map) => ({ x: b.x + Math.floor(b.w / 2), y: b.y + b.h, map });
    function inn(id, name, look, speaker, lines, exit, kind, stock) { TB.innMap(id, name, look, speaker, lines, exit, kind, stock); TB.MAPS[id].realm = realm; if (defaults.battleBg) TB.MAPS[id].battleBg = defaults.battleBg; return TB.MAPS[id]; }
    async function fadeTo(map, x, y, dir) { await TB.fade(300, true); TB.world.load(map, x, y, dir || "down"); await TB.fade(300, false); }
    async function lose(id, team, name) { await TB.whiteout(); if (TB.HELP && team) await TB.HELP.onLoss(id, team, name); }
    function sign(m, x, y, text) { m.signs = m.signs || []; m.signs.push({ x, y, text: [].concat(text) }); }
    // a list of required tasks shown in the Journal and by the Master: [{name, how, now, need}]
    const done = (c) => c.now >= c.need;
    const rows = (list) => list.map((c) => ({ label: (done(c) ? "✓ " : "○ ") + c.name, sub: c.how, right: Math.min(c.now, c.need) + " / " + c.need, dim: done(c) }));
    return { sp, mon, raw, G, rect, put, strs, beat, tr, blocker, room, door, out, inn, fadeTo, lose, sign, done, rows };
  };
})(window.TB);
