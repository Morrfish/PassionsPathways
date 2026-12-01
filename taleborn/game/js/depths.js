// Taleborn: the Depths engine (owner request 2026-11-30: long side quests, myths for every legendary and pseudo-legendary
// Echo woven through the story, and multi-floor places inside the Realms: underground caves and ruins, factories, towers).
//   TB.DEEP.dungeon(def)  builds a multi-floor place from little text maps (stairs, switches, gates, keys, riddle doors,
//                         rubble a strong Echo can smash, dark floors, chests, heal stones, trainers and bosses).
//   TB.QL                 the Side Quests page of the Journal: long quests with many steps.
//   TB.MYTH               the Myths page of the Journal: every Sovereign, Paragon and Quillion has a 5-chapter myth
//                         whose chapters open as the main story moves on, across all the Realms (myths.js).
// The Realm content lives in depths_sak.js .. depths_mar.js and myths.js; story/11_DEPTHS_AND_MYTHS.md is the design.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const K = TB.KIT("The Depths");

  // ======================================================================
  //  LEVELS: Depths trainers keep up with you if you come back later (never below the design level)
  // ======================================================================
  const topLv = () => Math.max(1, ...((S() && S().party) || []).map((m) => m.level));
  const lv = (base) => Math.max(base, Math.min(100, topLv() - 2));
  // [[name, level], ...] -> Echoes, scaled; raw: exact species (no Ascending)
  const team = (list, o) => list.map(([n, l]) => (o && o.raw ? K.raw : K.mon)(n, o && o.fixed ? l : lv(l)));

  // ======================================================================
  //  DRAWING: the stand-ins for Depths tiles and objects until ChatGPT's art lands (art.js TB.artDeep)
  // ======================================================================
  const artCell = (m, cell, px, py, w, h) => !!(TB.artDeep && TB.artDeep(m, cell, px, py, w, h));
  function drawStairs(m, down, px, py) {
    if (artCell(m, down ? "down" : "up", px, py)) return;
    for (let i = 0; i < 5; i++) {
      const sh = down ? 255 - i * 34 : 140 + i * 22;
      ctx.fillStyle = "rgb(" + sh + "," + Math.round(sh * 0.92) + "," + Math.round(sh * 0.8) + ")";
      ctx.fillRect(px + 4, py + 4 + i * 11, T - 8, 11);
    }
    ctx.strokeStyle = "#3a2a48"; ctx.lineWidth = 3; ctx.strokeRect(px + 4, py + 4, T - 8, 55);
    TB.text(down ? "▼" : "▲", px + 32, py + 16, 26, down ? "#fff" : "#3a2a48", "center", 900);
  }
  function drawSwitch(m, on, px, py, n) {
    if (artCell(m, on ? "switch_on" : "switch_off", px, py)) { if (n) TB.text(String(n), px + 32, py + 2, 20, "#fff", "center", 900); return; }
    TB.rr(px + 14, py + 34, 36, 22, 6, "#5a5068", "#2a2030", 3);
    ctx.strokeStyle = "#2a2030"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(px + 32, py + 44); ctx.lineTo(px + (on ? 48 : 16), py + 14); ctx.stroke();
    ctx.fillStyle = on ? "#5ae07a" : "#e0503a"; ctx.beginPath(); ctx.arc(px + (on ? 48 : 16), py + 14, 8, 0, 7); ctx.fill();
    if (n) TB.text(String(n), px + 32, py + 40, 18, "#ffd36a", "center", 900);
  }
  function drawGate(m, px, py) {
    if (artCell(m, "gate", px, py)) return;
    ctx.fillStyle = "#4a4458"; ctx.fillRect(px, py + 6, T, 8); ctx.fillRect(px, py + 52, T, 8);
    ctx.fillStyle = "#7a7488"; for (let i = 0; i < 5; i++) ctx.fillRect(px + 4 + i * 13, py, 7, T);
  }
  function drawDoor(m, px, py) {
    if (artCell(m, "door", px, py)) return;
    TB.rr(px + 4, py, T - 8, T, 8, "#8a5a34", "#3a2a48", 4);
    ctx.fillStyle = "#f2c232"; ctx.fillRect(px + 26, py + 26, 12, 16); ctx.fillStyle = "#3a2a48"; ctx.fillRect(px + 30, py + 32, 4, 8);
  }
  function drawRiddle(m, px, py) {
    if (artCell(m, "riddle", px, py)) return;
    TB.rr(px + 2, py, T - 4, T, 8, "#9a90a8", "#3a2a48", 4);
    TB.text("?", px + 32, py + 8, 40, "#fffaf2", "center", 900);
  }
  function drawRubble(m, px, py) {
    if (artCell(m, "rubble", px, py)) return;
    ctx.fillStyle = "#8a7a68"; for (const [x, y, r] of [[20, 40, 16], [42, 38, 18], [32, 20, 14], [12, 22, 9], [50, 18, 9]]) { ctx.beginPath(); ctx.arc(px + x, py + y, r, 0, 7); ctx.fill(); }
    ctx.strokeStyle = "#3a2a48"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px + 42, py + 38, 18, 0, 7); ctx.stroke();
  }
  function drawChest(m, open, px, py) {
    if (artCell(m, open ? "chest_open" : "chest", px, py)) return;
    TB.rr(px + 10, py + 22, 44, 34, 6, open ? "#7a5236" : "#b8844c", "#3a2a48", 3);
    if (!open) { ctx.fillStyle = "#f2c232"; ctx.fillRect(px + 28, py + 32, 8, 10); }
  }
  function drawHeal(m, px, py, t) {
    if (artCell(m, "heal", px, py)) return;
    TB.rr(px + 16, py + 20, 32, 38, 8, "#c8c0d8", "#3a2a48", 3);
    ctx.fillStyle = "rgba(255,143,184," + (0.6 + Math.sin(t * 3) * 0.3) + ")"; ctx.beginPath(); ctx.arc(px + 32, py + 22, 12, 0, 7); ctx.fill();
  }
  function drawKey(m, px, py, t) {
    if (artCell(m, "key", px, py)) return;
    const b = Math.sin(t * 4) * 3;
    ctx.strokeStyle = "#f2c232"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(px + 24, py + 28 + b, 9, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px + 33, py + 28 + b); ctx.lineTo(px + 52, py + 28 + b); ctx.lineTo(px + 52, py + 36 + b); ctx.stroke();
  }
  TB.DEEP_DRAW = { stairs: drawStairs, sw: drawSwitch, gate: drawGate, door: drawDoor, riddle: drawRiddle, rubble: drawRubble, chest: drawChest, heal: drawHeal, key: drawKey };

  // darkness: a soft circle of light around you (bigger with a light source)
  function darkOverlay(m) {
    return function (cx, cy, t) {
      if (!isFinite(t)) t = performance.now() / 1000;
      const W = TB.W / (TB.ZOOM || 1), H = TB.H / (TB.ZOOM || 1);
      let r = (typeof m.light === "function" ? m.light() : m.light) || 120;
      if (TB.S && TB.S.gear && Object.values(TB.S.gear).includes("miners_headlamp")) r += 70;
      const x = TB.world.px - cx + 32, y = TB.world.py - cy + 20;
      const g = ctx.createRadialGradient(x, y, r * 0.35, x, y, r + Math.sin(t * 3) * 4);
      g.addColorStop(0, "rgba(8,6,16,0)"); g.addColorStop(1, "rgba(8,6,16,0.94)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W + 2, H + 2);
    };
  }

  // ======================================================================
  //  DUNGEONS
  // ======================================================================
  // def = { id, name, realm, kit, theme: {floor, floor2, wall, carpet, tall, water, battleBg}, enc, smash: [types], smashText,
  //         entrance: {map, x, y, cond, blockedText, look, label}, floors: [ {id, name, map: [...rows], dark, light, enc, spots, chests,
  //         riddles, order, onEnter, banner, gateText} ] }
  // map chars: W wall  F floor  " rubble patch (wild Echoes)  ~ water/pit  c carpet  T table  K shelves
  //   > stairs down (to the next floor's <)   < stairs up   E the way out   S switch (all switches on a floor open every G gate)
  //   G gate   k key   D locked door (uses a key)   R riddle door   X rubble a strong Echo can smash   $ chest   H heal stone
  //   1-9 a person or thing from floor.spots
  const DUN = {};
  const floorFlag = (fid) => "DEEP_" + fid;
  function swState(fid) { const st = S().deep = S().deep || {}; return (st[fid] = st[fid] || { on: [], seq: [] }); }
  const keys = (did) => ((S().deepKeys = S().deepKeys || {})[did] || 0);
  const addKey = (did, n) => { S().deepKeys = S().deepKeys || {}; S().deepKeys[did] = keys(did) + n; };

  function dungeon(def) {
    DUN[def.id] = def;
    const th = def.theme || {};
    const floors = def.floors.map((f, i) => {
      const rows = f.map.map((r) => r.split(""));
      const M = {
        name: f.name, indoor: true, deep: def.id, deepFloor: i, realm: def.realm, deepKit: def.kit,
        floor: th.floor || "#8a8070", floor2: th.floor2 || "#766c5e", wall: th.wall || "#4a4252", carpet: th.carpet || "#7a3a4a",
        tall: th.tall || "#6a7a4a", water: th.water || "#1a2a3a", battleBg: f.battleBg || th.battleBg || "grass",
        warps: [], npcs: [], objects: [], signs: [], encounters: f.enc === undefined ? def.enc : f.enc, triggers: [],
      };
      const marks = { up: [], down: [], exit: [] };
      let sw = 0, chest = 0, riddle = 0, gate = 0, chGroup = 0;
      for (let y = 0; y < rows.length; y++) for (let x = 0; x < rows[y].length; x++) {
        const ch = rows[y][x];
        if (ch === ">") { marks.down.push([x, y]); rows[y][x] = "F"; }
        else if (ch === "<") { marks.up.push([x, y]); rows[y][x] = "F"; }
        else if (ch === "E") { marks.exit.push([x, y]); rows[y][x] = "F"; }
        else if (ch === "S") {
          const n = sw++; rows[y][x] = "F";
          M.objects.push({ x, y, draw: (px, py) => drawSwitch(M, swState(f.id).on.includes(n) || TB.flag(floorFlag(f.id)), px, py, f.numbered ? n + 1 : 0), use: () => pull(def, f, n) });
        } else if (ch === "G") {
          const n = gate++; rows[y][x] = "F";
          M.npcs.push({ id: f.id + "_gate" + n, x, y, look: {}, cond: () => !TB.flag(floorFlag(f.id)), drawFn: (px, py) => drawGate(M, px, py + 20),
            talk: async () => { await say(f.gateText || "(Iron bars. Somewhere on this floor, switches must open them.)"); } });
        } else if (ch === "k") {
          const fl = "DK_" + f.id + "_" + x + "_" + y; rows[y][x] = "F";
          M.objects.push({ x, y, cond: () => !TB.flag(fl), draw: (px, py, t) => { if (!TB.flag(fl)) drawKey(M, px, py, t); },
            use: async () => { TB.setFlag(fl); addKey(def.id, 1); await notice("Found a " + (def.keyName || "Small Key") + "! (" + keys(def.id) + " in hand)"); } });
          // you can also just walk over it
          M.triggers.push({ x, y, cond: () => !TB.flag(fl), run: async () => { TB.setFlag(fl); addKey(def.id, 1); await notice("Found a " + (def.keyName || "Small Key") + "! (" + keys(def.id) + " in hand)"); } });
        } else if (ch === "D") {
          const fl = "DD_" + f.id + "_" + x + "_" + y; rows[y][x] = "F";
          M.npcs.push({ id: f.id + "_door" + x + "_" + y, x, y, look: {}, cond: () => !TB.flag(fl), drawFn: (px, py) => drawDoor(M, px, py + 20),
            talk: async () => {
              if (keys(def.id) > 0) { addKey(def.id, -1); TB.setFlag(fl); await say("(Click. The " + (def.keyName || "Small Key") + " turns. The door swings open.)"); }
              else await say("(Locked. A " + (def.keyName || "Small Key") + " would open it. There must be one somewhere.)");
            } });
        } else if (ch === "R") {
          const n = riddle++, rd = (f.riddles || [])[n], fl = "DR_" + f.id + "_" + n; rows[y][x] = "F";
          M.npcs.push({ id: f.id + "_riddle" + n, x, y, look: {}, cond: () => !TB.flag(fl), drawFn: (px, py) => drawRiddle(M, px, py + 20),
            talk: async () => {
              if (!rd) { TB.setFlag(fl); return; }
              for (const l of [].concat(rd.q)) await say(rd.who || null, l);
              const c = await choose(rd.options, rd.prompt || "Your answer?");
              if (c === rd.answer) { TB.setFlag(fl); await say(rd.right || "(The door grinds aside. Right answer.)"); if (rd.after) await rd.after(); }
              else { await say(rd.wrong || "(Nothing happens. The door waits for a better answer.)"); if (rd.punish) await rd.punish(); }
            } });
        } else if (ch === "C") {
          // choose-doors: a row of C tiles side by side is one group; pick any of them and the whole group opens
          const left = x > 0 && f.map[y][x - 1] === "C";
          if (!left) chGroup++;
          const g = chGroup - 1, fl = "DCH_" + f.id + "_" + g, cd = (f.choices || [])[g] || {}; rows[y][x] = "F";
          M.npcs.push({ id: f.id + "_choose" + x + "_" + y, x, y, look: {}, cond: () => !TB.flag(fl), drawFn: (px, py) => drawDoor(M, px, py + 20),
            talk: async () => {
              const labels = cd.labels || ["Door A", "Door B", "Door C"].slice(0, Math.max(2, (f.map[y].slice(x).match(/^C+/) || [""])[0].length + (left ? 1 : 0)));
              for (const l of [].concat(cd.q || ["(A sign over the doors: CHOOSE.)"])) await say(cd.who || null, l);
              const c = await choose(labels.concat(["Not yet"]));
              if (c >= labels.length) return;
              TB.setFlag(fl); S().deepChoices = S().deepChoices || {}; S().deepChoices[fl] = c;
              await say(cd.after ? cd.after(c) : "(You pick " + labels[c] + ". Every door in the row swings open at once. They all went to the same place anyway.)");
            } });
        } else if (ch === "I") {
          // item doors: need floor.itemDoor = { item, need: "text", open: "text", keep: true }
          const fl = "DI_" + f.id + "_" + x + "_" + y, idr = f.itemDoor || def.itemDoor || {}; rows[y][x] = "F";
          M.npcs.push({ id: f.id + "_itemdoor" + x + "_" + y, x, y, look: {}, cond: () => !TB.flag(fl), drawFn: (px, py) => drawRiddle(M, px, py + 20),
            talk: async () => {
              if (!S().bag[idr.item]) { await say(idr.need || "(Sealed tight. Something must open it.)"); return; }
              TB.setFlag(fl); await say(idr.open || "(It opens.)");
              if (!idr.keep) { S().bag[idr.item]--; if (!S().bag[idr.item]) delete S().bag[idr.item]; }
            } });
        } else if (ch === "X") {
          const fl = "DX_" + f.id + "_" + x + "_" + y; rows[y][x] = "F";
          M.npcs.push({ id: f.id + "_rubble" + x + "_" + y, x, y, look: {}, cond: () => !TB.flag(fl), drawFn: (px, py) => drawRubble(M, px, py + 20),
            talk: async () => {
              const types = def.smash || ["Brawl", "Stone", "Ki", "Metal"];
              const m = S().party.find((p) => p.hp > 0 && TB.CREATURES[p.species].types.some((t) => types.includes(t)));
              if (!m) { await say((def.smashText || "A heap of rubble. A strong Echo could smash it.") + " (Any " + types.join(", ") + " Echo can do it.)"); return; }
              const c = await choose(["Smash it", "Leave it"], TB.monName(m) + " looks ready to smash the rubble.");
              if (c === 0) { TB.setFlag(fl); await say("(" + TB.monName(m) + " smashes it to bits! CRUNCH!)"); }
            } });
        } else if (ch === "$") {
          const n = chest++, c = (f.chests || [])[n] || { coins: 500 }, fl = "DC_" + f.id + "_" + n; rows[y][x] = "F";
          M.objects.push({ x, y, draw: (px, py) => drawChest(M, TB.flag(fl), px, py), use: async () => {
            if (TB.flag(fl)) { await say("(Empty. You already took what was inside.)"); return; }
            TB.setFlag(fl);
            if (c.coins) { S().coins += c.coins; await notice("Found " + c.coins.toLocaleString() + " coins!"); }
            if (c.item) { TB.give(c.item, c.n || 1); await notice("Found " + (c.n > 1 ? c.n + "x " : "") + (TB.ITEMS[c.item] ? TB.ITEMS[c.item].name : c.item) + "!"); }
            if (c.fn) await c.fn();
          } });
        } else if (ch === "H") {
          rows[y][x] = "F";
          M.objects.push({ x, y, draw: (px, py, t) => drawHeal(M, px, py, t), use: async () => {
            TB.healParty(); S().lastHeal = { map: f.id, x, y: y + 1 };
            await say(def.healText || "(A warm stone hums. Your Echoes feel rested.)");
          } });
        } else if (/[1-9]/.test(ch)) {
          const sp = (f.spots || {})[ch]; rows[y][x] = sp && sp.tile ? sp.tile : "F";
          if (sp) for (const one of [].concat(sp)) place(M, one, x, y);
        }
      }
      M.tiles = rows.map((r) => r.join(""));
      f._sw = sw;
      if (f.dark) { M.light = f.light || def.light || 120; M.overlay = darkOverlay(M); }
      M.onEnter = async () => {
        TB.banner(f.banner || f.name);
        if (f.onEnter) await f.onEnter(M);
      };
      M.objects.push(...marks.down.map(([x, y]) => ({ x, y, draw: (px, py) => drawStairs(M, !def.up, px, py) })));
      M.objects.push(...marks.up.map(([x, y]) => ({ x, y, draw: (px, py) => drawStairs(M, !!def.up, px, py) })));
      if (def.exitStairs) M.objects.push(...marks.exit.map(([x, y]) => ({ x, y, draw: (px, py) => drawStairs(M, !def.up, px, py) })));
      TB.MAPS[f.id] = M;
      return { f, M, marks };
    });
    // free tile next to (x, y) so you step off the stairs, not back on them. When the stairs sit in a corridor, pick the
    // side that opens onto the rest of the floor (the biggest walkable area), not a one-tile pocket behind the stairs:
    // landing in the pocket meant the only way out was the stairs you just came up (owner bug report 2026-12-01).
    // back: you are going back up to stairs you already used, so any rubble, gate or door beside them is already open.
    const OBSTACLE = /_(rubble|gate\d+|door|riddle\d+|choose|itemdoor)/;
    function beside(fl, x, y, back) {
      const M = fl.M, mk = fl.marks;
      const stair = (nx, ny) => [...mk.up, ...mk.down, ...mk.exit].some(([sx, sy]) => sx === nx && sy === ny) || M.warps.some((w) => w.x === nx && w.y === ny);
      const open = (nx, ny) => { const ch = (M.tiles[ny] || "")[nx]; return !!ch && !TB.isSolidTile(ch) && !stair(nx, ny); };
      const area = (sx, sy) => {
        const seen = new Set([sx + "," + sy]), q = [[sx, sy]];
        while (q.length) {
          const [cx, cy] = q.pop();
          for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
            const k = (cx + dx) + "," + (cy + dy);
            if (!seen.has(k) && open(cx + dx, cy + dy)) { seen.add(k); q.push([cx + dx, cy + dy]); }
          }
        }
        return seen.size;
      };
      let best = null, bestArea = -1;
      for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (!open(nx, ny) || M.npcs.some((n) => n.x === nx && n.y === ny && !(back && OBSTACLE.test(n.id)))) continue;
        const a = area(nx, ny);
        if (a > bestArea) { best = [nx, ny]; bestArea = a; }
      }
      return best || [x, y + 1];
    }
    // stairs: each > goes to the matching < on the next floor (by order), each < back up
    floors.forEach((fl, i) => {
      const next = floors[i + 1], prev = floors[i - 1];
      fl.marks.down.forEach(([x, y], j) => {
        if (!next) return;
        const [ux, uy] = next.marks.up[Math.min(j, next.marks.up.length - 1)] || [1, 1];
        const [ax, ay] = beside(next, ux, uy);
        fl.M.warps.push({ x, y, to: next.f.id, tx: ax, ty: ay, dir: "down", cond: fl.f.downCond, blockedText: fl.f.downText });
      });
      fl.marks.up.forEach(([x, y], j) => {
        if (!prev) return;
        const [dx, dy] = prev.marks.down[Math.min(j, prev.marks.down.length - 1)] || [1, 1];
        const [ax, ay] = beside(prev, dx, dy, true);
        fl.M.warps.push({ x, y, to: prev.f.id, tx: ax, ty: ay, dir: "down" });
      });
    });
    // the entrance on the overworld, and every E tile back out to it
    const ent = def.entrance;
    def.enter = { map: floors[0].f.id, x: 0, y: 0 };
    const e0 = floors[0].marks.exit[0] || floors[0].marks.up[0];
    if (e0) { const [ax, ay] = beside(floors[0], e0[0], e0[1]); def.enter = { map: floors[0].f.id, x: ax, y: ay }; }
    if (ent) {
      const go = () => ({ map: ent.map, x: def.entrancePos[0], y: def.entrancePos[1] + 1 });
      const install = () => {
        if (!TB.MAPS[ent.map]) { console.warn("deep: no map " + ent.map); return; }
        const [ex, ey] = ent.exact ? [ent.x, ent.y] : TB.EGG.spot(ent.map, ent.x, ent.y, true);
        def.entrancePos = [ex, ey];
        const M = TB.MAPS[ent.map];
        M.warps = M.warps || [];
        M.warps.push({ x: ex, y: ey, to: def.enter.map, tx: def.enter.x, ty: def.enter.y, dir: "up", cond: ent.cond, blockedText: ent.blockedText, deepEntrance: def.id});
        (M.objects = M.objects || []).push({ x: ex, y: ey, deepDoor: def.id, draw: (px, py, t) => drawEntrance(def, ent, px, py, t) });
      };
      def.install = install;
      floors.forEach(({ M, marks }) => marks.exit.forEach(([x, y]) => { M.warps.push({ x, y, to: ent.map, get tx() { return go().x; }, get ty() { return go().y; }, dir: "down" }); }));
    }
    def.maps = floors.map((x) => x.f.id);
    return def;
  }
  function drawEntrance(def, ent, px, py, t) {
    const M = TB.MAPS[ent.map];
    const look = ent.look || "cave";
    if (TB.artDeep && TB.artDeep({ deepKit: def.kit }, "entrance_" + look, px, py - T, 1, 2)) return;
    if (look === "cave") {
      ctx.fillStyle = "#6a5a4a"; ctx.beginPath(); ctx.ellipse(px + 32, py + 40, 38, 40, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#120c18"; ctx.beginPath(); ctx.ellipse(px + 32, py + 44, 26, 30, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(px + 6, py + 44, 52, 18);
    } else if (look === "stairs") {
      ctx.fillStyle = "#3a3448"; ctx.fillRect(px + 4, py + 6, T - 8, T - 6);
      for (let i = 0; i < 4; i++) { ctx.fillStyle = "rgb(" + (120 - i * 25) + "," + (110 - i * 24) + "," + (130 - i * 26) + ")"; ctx.fillRect(px + 8, py + 12 + i * 12, T - 16, 10); }
    } else { // door
      TB.rr(px + 6, py - 10, T - 12, T + 8, 8, "#5a5a6a", "#3a2a48", 4);
      ctx.fillStyle = "#ffd36a"; ctx.fillRect(px + 22, py + 10, 20, 8);
    }
    if (ent.label) { ctx.font = "800 16px " + TB.FONT; const w = ctx.measureText(ent.label).width + 14; TB.rr(px + 32 - w / 2, py - 30, w, 24, 8, "rgba(58,42,72,0.85)"); TB.text(ent.label, px + 32, py - 28, 16, "#fff", "center", 800); }
    if (M && ent.cond && !ent.cond()) { ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(px, py, T, T); }
  }
  // switches: on most floors any order works; floor.order = [indices] wants that order (wrong order resets them)
  async function pull(def, f, n) {
    if (TB.flag(floorFlag(f.id))) { await say(f.doneText || "(The switch is locked in place. The way is open.)"); return; }
    const st = swState(f.id);
    if (st.on.includes(n)) { await say("(This one is already on.)"); return; }
    st.on.push(n);
    await say(f.pullText ? f.pullText(n) : "(CLUNK. The switch drops into place.)");
    const total = f._sw;
    if (f.order) {
      const want = f.order.slice(0, st.on.length);
      if (st.on.some((v, i) => v !== want[i])) {
        st.on = [];
        await say(f.wrongText || "(BZZT! The switches all snap back up. Wrong order. There must be a clue somewhere on this floor.)");
        if (f.onWrong) await f.onWrong();
        return;
      }
    }
    if (st.on.length >= (f.switches || total)) {
      TB.setFlag(floorFlag(f.id));
      await say(f.openText || "(KA-CHUNK. Somewhere on this floor, the bars slide open.)");
      if (f.onOpen) await f.onOpen();
    }
  }
  // spots: { trainer: {id, name, team, intro, winLines, loseLines, prize, after, sight}, look, dir, cond }  |
  //        { npc: true, id, look, dir, talk, cond, drawFn }  |  { obj: true, draw, use, cond }  |  { sign: [lines] }
  function place(M, sp, x, y) {
    if (sp.trainer) M.npcs.push(TB.trainerNpc(Object.assign({ x, y, id: sp.trainer.id, dir: sp.dir || "down" }, sp, { trainer: Object.assign({ team: () => [] }, sp.trainer) })));
    else if (sp.npc) M.npcs.push(Object.assign({ x, y, dir: "down", look: TB.LOOKS.kid }, sp));
    else if (sp.sign) M.signs.push({ x, y, text: [].concat(sp.sign) });
    else M.objects.push(Object.assign({ x, y }, sp));
  }
  // install every dungeon entrance once all maps exist (myths.js calls this at the end)
  function installAll() { for (const d of Object.values(DUN)) if (d.install && !d.installed) { d.install(); d.installed = true; } }

  // ======================================================================
  //  SIDE QUESTS (Journal > Side Quests)
  // ======================================================================
  // q = { id, realm, name, from, start: () => started?, done: () => finished?, rumor: () => text|null, steps: [{ t, done: () => bool, hint }] }
  const QUESTS = [];
  const QL = {
    list: QUESTS,
    add(q) { QUESTS.push(q); return q; },
    get(id) { return QUESTS.find((q) => q.id === id); },
    stepOf(q) { const i = q.steps.findIndex((s) => !s.done()); return i < 0 ? q.steps.length : i; },
    started(q) { return !!q.start(); },
    finished(q) { return q.done ? !!q.done() : QL.stepOf(q) >= q.steps.length; },
    async page() {
      for (;;) {
        const live = QUESTS.filter((q) => QL.started(q));
        const rum = QUESTS.filter((q) => !QL.started(q) && q.rumor && q.rumor());
        const list = [...live.filter((q) => !QL.finished(q)), ...live.filter((q) => QL.finished(q))];
        const rows = list.map((q) => {
          const fin = QL.finished(q), i = QL.stepOf(q);
          return { label: (fin ? "✓ " : "★ ") + q.name, sub: fin ? q.realm + ". Finished." : q.realm + ". Now: " + q.steps[Math.min(i, q.steps.length - 1)].t, right: Math.min(i, q.steps.length) + " / " + q.steps.length, dim: fin };
        });
        for (const q of rum) rows.push({ label: "? " + q.name, sub: q.realm + ". " + q.rumor(), right: "rumor", dim: true });
        if (!rows.length) rows.push({ label: "No long side quests yet", sub: "Talk to people in every town. Some of them need a lot of help." });
        const k = await TB.listScene("Side Quests", rows, { per: 7, rh: 110, footer: "OK: see every step    X: back" });
        if (k < 0) return;
        const q = list[k]; if (!q) continue;
        const i = QL.stepOf(q);
        const srows = q.steps.map((s, j) => j < i ? { label: "✓ " + s.t, sub: s.hint || "", dim: true } : j === i ? { label: "→ " + s.t, sub: s.hint || "" } : { label: "○ ???", sub: "", dim: true });
        srows.unshift({ label: q.name, sub: "From " + q.from + " (" + q.realm + ")", dim: false });
        await TB.listScene(q.name, srows, { per: 8, rh: 100, footer: "X: back" });
      }
    },
  };
  TB.QL = QL;
  // a quest flag helper: QF("SAK_TW") -> step done checks
  const qf = (f) => () => TB.flag(f);

  // ======================================================================
  //  MYTHS (Journal > Myths)
  // ======================================================================
  // m = { id, echo, line, kind: "Sovereign"|"Paragon"|"Origin", realm, title, color, move: {id, name, type, power, cat},
  //       chapters: [{ title, where, open: () => bool, at: [map, x, y], scene: async () => true|false (true = chapter done) }] }
  const MYTHS = [];
  const mFlag = (id, n) => "MYTH_" + id + "_" + n;
  const chDone = (m, n) => TB.flag(mFlag(m.id, n));
  const mStep = (m) => { let n = 0; while (n < m.chapters.length && chDone(m, n)) n++; return n; };
  const chOpen = (m, n) => n === mStep(m) && n < m.chapters.length && !!m.chapters[n].open();
  function ownedOf(m) {
    const all = [...S().party, ...S().box];
    return all.find((x) => TB.CREATURES[x.species] && TB.CREATURES[x.species].line === m.line);
  }
  const MYTH = {
    list: MYTHS,
    add(m) {
      MYTHS.push(m);
      if (m.move) TB.MOVES[m.move.id] = Object.assign({ acc: 100, pp: 5, myth: m.id }, m.move);
      return m;
    },
    get: (id) => MYTHS.find((m) => m.id === id),
    step: mStep, open: chOpen, done: chDone, owned: ownedOf, flag: mFlag,
    // place every chapter's marker on its map (a glowing story-stone, or a person's talk hook)
    install() {
      for (const m of MYTHS) m.chapters.forEach((c, n) => {
        if (!c.at) return;
        const [map, x, y] = c.at;
        if (!TB.MAPS[map]) { console.warn("myth: no map " + map + " for " + m.id + " " + n); return; }
        const fn = async () => MYTH.visit(m, n);
        if (c.hook) { TB.EGG.hook(map, c.hook, async () => { if (chOpen(m, n)) { await fn(); return true; } return false; }); return; }
        const ob = TB.EGG.addObj(map, x, y, { myth: m.id, ch: n, draw: (px, py, t) => drawStone(m, n, px, py, t), use: fn });
        c.pos = [ob.x, ob.y];
      });
    },
    async visit(m, n) {
      if (chDone(m, n)) { await say("(" + (m.chapters[n].doneText || "The story-stone is quiet now. You know this part of the myth.") + ")"); return; }
      if (!chOpen(m, n)) {
        if (n > mStep(m)) await say("(Old marks, about " + m.echo + ". You can't make sense of them yet. An earlier part of the myth comes first.)");
        else await say("(Old marks, about " + m.echo + ". They are faint. The story isn't ready to be told here yet.)");
        return;
      }
      const c = m.chapters[n];
      const ok = await c.scene();
      if (ok === false) return;
      TB.setFlag(mFlag(m.id, n));
      await notice("Myth of " + m.echo + ": Chapter " + (n + 1) + " of " + m.chapters.length + ", \"" + c.title + "\", is told.");
      if (n === m.chapters.length - 1) await MYTH.finish(m);
      TB.save();
    },
    // the last chapter: the Echo itself remembers its myth (it must be yours by then)
    async finish(m) {
      const x = ownedOf(m);
      TB.setFlag("MYTH_" + m.id + "_DONE");
      if (!x) { await say("(The myth is whole. When " + m.echo + " walks with you, it will remember.)"); return; }
      await MYTH.bless(m, x);
    },
    async bless(m, x) {
      if (x.myth) return;
      x.myth = m.id;
      const ratio = x.hp / (x.maxhp || 1);
      TB.calcStats(x); x.hp = Math.max(1, Math.round(x.maxhp * ratio));
      await notice(TB.monName(x) + " remembers its myth! It is MYTH-TOLD: every stat is a little higher.");
      if (m.move && !x.moves.some((v) => v.id === m.move.id)) {
        if (x.moves.length < 4) x.moves.push({ id: m.move.id, pp: TB.MOVES[m.move.id].pp });
        else { const w = x.moves.reduce((a, b) => ((TB.MOVES[a.id].power || 0) <= (TB.MOVES[b.id].power || 0) ? a : b)); w.id = m.move.id; w.pp = TB.MOVES[m.move.id].pp; }
        await notice(TB.monName(x) + " learned its myth move, " + m.move.name + "!");
      }
    },
    async page() {
      for (;;) {
        const seen = MYTHS.filter((m) => mStep(m) > 0 || chOpen(m, 0));
        const rows = seen.map((m) => {
          const k = mStep(m), whole = k >= m.chapters.length;
          const nextOpen = !whole && chOpen(m, k);
          return { label: (whole ? "✓ " : nextOpen ? "✦ " : "○ ") + m.echo + ": " + m.title, sub: whole ? m.kind + ". The myth is whole." : nextOpen ? "Next: " + m.chapters[k].where : m.kind + ". The next chapter isn't ready yet. Keep going in the story.", right: k + " / " + m.chapters.length, dim: whole };
        });
        if (!rows.length) rows.push({ label: "No myths yet", sub: "The legends of every Realm are written in old places. Keep your eyes open." });
        const k = await TB.listScene("Myths  (" + MYTHS.filter((m) => mStep(m) >= m.chapters.length).length + " of " + MYTHS.length + " whole)", rows, { per: 7, rh: 110, footer: "OK: read the chapters    X: back" });
        if (k < 0) return;
        const m = seen[k]; if (!m) continue;
        const st = mStep(m);
        const crow = m.chapters.map((c, j) => j < st ? { label: "✓ " + (j + 1) + ". " + c.title, sub: c.summary || c.where, dim: true } : j === st && chOpen(m, j) ? { label: "✦ " + (j + 1) + ". " + c.title, sub: "Go to: " + c.where } : { label: "○ " + (j + 1) + ". ???", sub: j === st ? "Not yet. " + (c.lock || "Keep going in the story.") : "", dim: true });
        crow.unshift({ label: m.echo + ", " + m.kind + " of " + m.realm, sub: m.blurb || "", dim: false });
        if (m.move) crow.push({ label: "Myth move: " + (mStep(m) >= m.chapters.length ? m.move.name : "???"), sub: "Learned when the myth is whole and " + m.echo + " is with you.", dim: true });
        await TB.listScene(m.title, crow, { per: 8, rh: 100, footer: "X: back" });
      }
    },
  };
  TB.MYTH = MYTH;
  const REALM_CODE = { Sakuraden: "SAK", Capeworth: "CAP", Toonvale: "TOO", Pantheos: "PAN", "Respawn Reach": "RES", Hollowmere: "HOL", "The Midnight Marquee": "MAR" };
  function drawStone(m, n, px, py, t) {
    const open = chOpen(m, n), done = chDone(m, n);
    if (TB.artDeep && TB.artDeep({ deepKit: "OBJ-MYTH-01" }, REALM_CODE[m.realm] || "ALL", px, py - T, 1, 2, { open, done })) return;
    TB.rr(px + 12, py - 26, 40, 82, 10, done ? "#9a94a8" : "#b8b0c8", "#3a2a48", 4);
    ctx.fillStyle = m.color || "#ffd36a"; ctx.globalAlpha = done ? 0.4 : 1;
    ctx.beginPath(); ctx.arc(px + 32, py + 6, 11, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    if (open) { const a = 0.35 + Math.sin(t * 3) * 0.25; ctx.fillStyle = "rgba(255,236,170," + a + ")"; ctx.beginPath(); ctx.arc(px + 32, py + 6, 26, 0, 7); ctx.fill(); }
  }
  // Myth-told Echoes: about 10% higher stats
  const prevCalc = TB.calcStats;
  TB.calcStats = function (mon) {
    const r = prevCalc(mon);
    if (mon && mon.myth) {
      const hpWas = mon.hp, maxWas = mon.maxhp;
      for (const k of ["maxhp", "atk", "def", "foc", "wil", "spd"]) mon[k] = Math.round(mon[k] * 1.1);
      if (hpWas === maxWas) mon.hp = mon.maxhp;
    }
    return r;
  };
  // knowing a Sovereign's myth helps in its Trial: your hits land 15% harder on it
  const prevBattle = TB.battle;
  TB.battle = function (opts) {
    const sov = opts && opts.sovereign ? (opts.wild || (opts.trainer && opts.trainer.team && opts.trainer.team[0])) : null;
    if (sov) {
      const line = TB.CREATURES[sov.species] && TB.CREATURES[sov.species].line;
      const m = MYTHS.find((q) => q.line === line && q.trialHelp != null && mStep(q) >= q.trialHelp);
      if (m) {
        const prev = opts.dmgMod;
        opts = Object.assign({}, opts, { dmgMod: (B, mine, d) => { const dd = prev ? prev(B, mine, d) : d; return mine ? Math.round(dd * 1.15) : dd; } });
        const prevStart = opts.onStart;
        opts.onStart = async (B) => { await say("(You know the myth of " + m.echo + ". You know where to aim. Your hits land harder!)"); if (prevStart) await prevStart(B); };
      }
    }
    return prevBattle(opts);
  };
  // a myth chapter that just opened: tell the player once, when they are free to read it
  let lastCheck = 0;
  const prevUpdate = TB.world.update;
  TB.world.update = function (dt) {
    prevUpdate.call(this, dt);
    const now = performance.now();
    if (now - lastCheck < 1200 || this.busy || this.moving || TB.top() !== this || !this.map || !S() || !S().party || !S().party.length || TB.DEEP_QUIET) return;
    lastCheck = now;
    for (const m of MYTHS) {
      const n = mStep(m);
      if (n < m.chapters.length && chOpen(m, n) && !TB.flag("MYTHN_" + m.id + "_" + n)) {
        TB.setFlag("MYTHN_" + m.id + "_" + n);
        const c = m.chapters[n];
        this.run(async () => { await notice((n === 0 ? "A myth stirs: " : "The myth goes on: ") + m.echo + ", Chapter " + (n + 1) + ", \"" + c.title + "\". Look for it at " + c.where + ". (Menu > Journal > Myths)"); });
        return;
      }
    }
    // a Myth-told Pact or hatchling that joined after its myth was already whole
    for (const m of MYTHS) if (TB.flag("MYTH_" + m.id + "_DONE")) {
      const x = ownedOf(m);
      if (x && !x.myth) { this.run(() => MYTH.bless(m, x)); return; }
    }
  };

  // ======================================================================
  //  JOURNAL: the Realm page, plus Side Quests and Myths
  // ======================================================================
  function hookJournal() {
    const prev = TB.SAK.journal;
    TB.SAK.journal = async function () {
      for (;;) {
        const c = await TB.listScene("Journal", [
          { label: "This Realm", sub: "Seals, errands and the main story where you are" },
          { label: "Side Quests", sub: QUESTS.filter((q) => QL.started(q) && !QL.finished(q)).length + " going, " + QUESTS.filter((q) => QL.finished(q)).length + " finished" },
          { label: "Myths", sub: MYTHS.filter((m) => mStep(m) >= m.chapters.length).length + " of " + MYTHS.length + " legends told in full" },
        ], { per: 3, rh: 120, footer: "X: back" });
        if (c < 0) return;
        if (c === 0) await prev.call(TB.SAK);
        if (c === 1) await QL.page();
        if (c === 2) await MYTH.page();
      }
    };
  }

  // ======================================================================
  //  SMALL HELPERS for the Realm files
  // ======================================================================
  async function battle(o) {
    // o = { name, look, team: [[n, l]], intro, win, lose, bg, prize, rules: {...battle options}, raw, fixed }
    const t = Array.isArray(o.team) ? team(o.team, o) : o.team();
    const r = await TB.battle(Object.assign({ bg: o.bg || (TB.world.map && TB.world.map.battleBg) || "grass",
      trainer: { name: o.name, look: o.look || TB.LOOKS.grunt, team: t, intro: o.intro, winLines: o.win, loseLines: o.lose, prize: o.prize == null ? 3000 : o.prize } }, o.rules || {}));
    if (r === "lose" && !(o.rules && o.rules.noWhiteout)) await TB.whiteout();
    return r === "win";
  }
  // a wild Echo by name (exact species), for story battles: returns "win" | "caught" | "run" | "lose"
  async function wild(name, l, opts) {
    const mon = (opts && opts.asc ? K.mon : K.raw)(name, opts && opts.fixed ? l : lv(l));
    const r = await TB.battle(Object.assign({ wild: mon, bg: (TB.world.map && TB.world.map.battleBg) || "grass" }, opts || {}));
    if (r === "lose") await TB.whiteout();
    return r;
  }
  // a partner who fights beside you in a battle: their Echo chips the foe after each of your turns
  function partner(who, monName, o) {
    o = o || {};
    return async (B) => {
      if (B.turn === 1 && o.first) await say(who, o.first);
      const f = B.foe(); if (!f || f.hp <= 0) return;
      const d = Math.max(1, Math.floor(f.maxhp * (o.pct || 0.12)));
      f.hp = Math.max(0, f.hp - d); B.flash.foe = 0.4;
      await say(who + "'s " + monName + " strikes too! " + TB.monName(f) + " takes a hit!");
    };
  }
  // turn an Echo into another species right now (story Ascensions, Fudalet's cards)
  async function ascendTo(m, name) {
    const id = TB.findSpecies(name), was = m.species, wasNamed = m.nick === TB.CREATURES[was].name;
    if (!(await TB.ascendScene(was, id, TB.monName(m)))) return false;
    const ratio = m.hp / m.maxhp;
    m.species = id; if (wasNamed) m.nick = TB.CREATURES[id].name;
    TB.calcStats(m); m.hp = Math.max(1, Math.round(m.maxhp * ratio));
    S().seen[id] = true; S().caught[id] = true;
    const nm = TB.catchUpMoves(m); if (nm.length) await say(TB.monName(m) + " learned " + nm.join(" and ") + "!");
    return true;
  }
  function gift(name, l) {
    const m = K.raw(name, l); S().seen[m.species] = true; S().caught[m.species] = true;
    if (S().party.length < 6) S().party.push(m); else S().box.push(m);
    return m;
  }
  async function lines(who, list) { for (const l of [].concat(list)) await say(who, l); }
  async function pay(coins, items) {
    if (coins) { S().coins += coins; await notice("Got " + coins.toLocaleString() + " coins!"); }
    for (const [it, n] of items || []) { TB.give(it, n || 1); await notice("Got " + ((n || 1) > 1 ? (n || 1) + "x " : "") + (TB.ITEMS[it] ? TB.ITEMS[it].name : it) + "!"); }
  }
  function item(id, name, desc, extra) { TB.ITEMS[id] = Object.assign({ name, desc, key: true, price: 0 }, extra || {}); return id; }
  // an item that Ascends whichever party Echo's evoText names it (spyfedora, tinysprout, ...): Bag > Use
  function evoItem(id, name, desc, o) {
    o = o || {};
    TB.ITEMS[id] = Object.assign({ name, desc, price: 0 }, o, { fieldUse: async () => {
      const list = S().party.filter((m) => { const c = TB.CREATURES[m.species]; return c.next && (c.evoText || "").includes(name); });
      if (!list.length) { await say("(Nobody in your party reacts to the " + name + ". " + (o.hint || "") + ")"); return; }
      const m = list[0], nx = TB.CREATURES[m.species].next, et = TB.CREATURES[m.species].evoText || "";
      const need = +((/Lv (\d+)\+/.exec(et) || /Level (\d+)/.exec(et) || [0, 0])[1]);
      if (m.level < need) { await say(TB.monName(m) + " isn't ready for the " + name + " yet. It needs to be Lv " + need + "."); return; }
      if (o.where && !o.where()) { await say("(" + TB.monName(m) + " sniffs the " + name + ". " + (o.whereText || "Not here.") + ")"); return; }
      const c = await choose(["Yes", "Not yet"], "Give the " + name + " to " + TB.monName(m) + "?");
      if (c !== 0) return;
      if (await ascendTo(m, TB.CREATURES[nx].name) && !o.keep) { S().bag[id]--; if (!S().bag[id]) delete S().bag[id]; }
    } });
    return id;
  }
  function gear(id, o) { if (TB.GEAR && !TB.GEAR[id]) TB.GEAR[id] = Object.assign({ fx: {}, wardrobe: false }, o); }
  async function giveGear(id) {
    if (!TB.GEAR || !TB.GEAR[id]) return;
    TB.GEAR[id].wardrobe = true;
    await notice("Got the " + TB.GEAR[id].name + "! (Menu > Wardrobe)");
  }
  // add someone to an existing map at a free reachable spot near (x, y)
  const npc = (map, x, y, o) => TB.EGG.addNpc(map, x, y, o);
  const obj = (map, x, y, o) => TB.EGG.addObj(map, x, y, o);

  TB.DEEP = { lv, team, dungeon, DUN, installAll, battle, wild, partner, ascendTo, gift, lines, pay, item, evoItem, gear, giveGear, npc, obj, qf, hookJournal, K, floorFlag, keys, addKey, darkOverlay };
})(window.TB);
