// Wildkin Outpost: main game (state, camp, menus)
'use strict';

const SAVE_KEY = 'wildkin-outpost-v1';
const $ = (id) => document.getElementById(id);
let S = null;          // saved state
let uid = 1;

// ---------- critters ----------
function mkCritter(sp, lv, pw, stage) {
  const c = { id: Date.now().toString(36) + (uid++), sp, lv, pw: pw || 0, stage: stage || 1, xp: 0 };
  c.hp = stats(c).hp;
  return c;
}
function stats(c) {
  const b = SPECIES[c.sp].base;
  const lvF = 1 + c.lv * 0.12, pwF = 1 + c.pw * 0.045, evF = c.stage === 2 ? 1.18 : 1;
  return {
    hp: Math.round(b.hp * 1.4 * lvF * pwF * evF + 10),
    atk: Math.round(b.atk * lvF * pwF * evF),
    def: Math.round(b.def * lvF * pwF * evF),
    spd: Math.round(b.spd * lvF * pwF * evF),
  };
}
function cName(c) { const sp = SPECIES[c.sp]; return c.stage === 2 ? sp.evoName : sp.name; }
function movesOf(c) {
  const ls = SPECIES[c.sp].learn.filter(([l]) => l <= c.lv).map(([, m]) => m);
  return ls.slice(-4);
}
function xpNeed(lv) { return Math.round(12 + lv * lv * 2.6); }
function addXp(c, n) {
  const ups = [];
  if (c.lv >= 50) return ups;
  c.xp += n;
  while (c.xp >= xpNeed(c.lv) && c.lv < 50) {
    c.xp -= xpNeed(c.lv);
    const before = movesOf(c);
    const oldMax = stats(c).hp;
    c.lv++;
    c.hp += stats(c).hp - oldMax;
    const learned = movesOf(c).filter(m => !before.includes(m));
    ups.push({ lv: c.lv, learned });
  }
  return ups;
}
function maxPower() { return 2 + S.upg.lab * 3; }
function allCritters() { return S.team.concat(S.box); }
function elTag(el) { return `<span class="el" style="background:${ELEMENTS[el].col}">${ELEMENTS[el].icon} ${ELEMENTS[el].name}</span>`; }

// ---------- state ----------
function newState(starter) {
  const st = {
    v: 1, coins: 120, orbs: 5, cells: 2,
    seeds: { sunberry: 6, tidebulb: 3 }, crops: { sunberry: 2 },
    team: [], box: [], seen: {}, caught: {},
    plots: [{}, {}, {}, {}, {}, {}],
    upg: { lab: 1, farm: 2, tent: 1 },
    wins: 0, zone: 'woods',
    flags: {}, stats: { caught: 0, wins: 0, harvested: 0, charged: 0 },
    quests: null, sound: true, created: Date.now(),
  };
  const c = mkCritter(starter, 3, 0, 1);
  st.team.push(c);
  st.seen[starter] = st.caught[starter] = 1;
  return st;
}
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } }
function load() {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.team && s.team.length) return s; } catch (e) { }
  return null;
}

// ---------- quests (ranger tasks) ----------
const QUEST_TYPES = [
  { type: 'catch', text: (n) => `Catch ${n} wild critter${n > 1 ? 's' : ''}`, n: [1, 3] },
  { type: 'wins', text: (n) => `Win ${n} battle${n > 1 ? 's' : ''}`, n: [2, 5] },
  { type: 'harvested', text: (n) => `Harvest ${n} crops`, n: [10, 30] },
  { type: 'charged', text: (n) => `Charge power ${n} time${n > 1 ? 's' : ''} in the lab`, n: [1, 3] },
];
function makeQuests() {
  const pick = QUEST_TYPES.slice().sort(() => Math.random() - 0.5).slice(0, 3);
  S.quests = pick.map(q => {
    const n = q.n[0] + Math.floor(Math.random() * (q.n[1] - q.n[0] + 1));
    return { type: q.type, need: n, start: S.stats[q.type], done: false, reward: { coins: 40 + n * 12, cells: q.type === 'charged' ? 1 : (Math.random() < 0.5 ? 1 : 0), orbs: q.type === 'catch' ? 2 : 1 } };
  });
}
function questProgress(q) { return Math.min(q.need, S.stats[q.type] - q.start); }
function bump(stat, n) {
  S.stats[stat] = (S.stats[stat] || 0) + (n || 1);
  updateHud();
}

// ---------- UI helpers ----------
function toast(msg, ms) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  $('toasts').appendChild(t);
  setTimeout(() => t.remove(), ms || 2200);
  while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
}
let modalOnClose = null;
function openModal(title, build, onClose) {
  $('sheetTitle').textContent = title;
  const body = $('sheetBody');
  body.innerHTML = '';
  if (typeof build === 'string') body.innerHTML = build; else build(body);
  $('modal').classList.remove('hide');
  modalOnClose = onClose || null;
  sfx('open');
}
function closeModal() {
  $('modal').classList.add('hide');
  const f = modalOnClose; modalOnClose = null;
  if (f) f();
  updateHud();
}
function el(tag, attrs, html) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) { if (k === 'onclick') e.onclick = attrs[k]; else if (k === 'cls') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }
  if (html != null) e.innerHTML = html;
  return e;
}
function updateHud() {
  if (!S) return;
  $('hCoins').textContent = S.coins.toLocaleString();
  $('hOrbs').textContent = S.orbs;
  $('hCells').textContent = S.cells;
  $('hRank').textContent = RANKS[Math.min(S.wins, RANKS.length - 1)];
  const zone = ZONES.find(z => z.id === S.zone);
  $('zoneTag').textContent = '🌲 Grove: ' + zone.name;
  // goal banner
  const g = currentGoal();
  $('goal').innerHTML = g;
  $('goal').classList.toggle('hide', !g);
  // quest dot
  const ready = S.quests && S.quests.some(q => !q.done && questProgress(q) >= q.need);
  $('qDot').classList.toggle('hide', !ready);
}
function currentGoal() {
  const f = S.flags;
  if (!f.planted) return '🌱 Tap an empty <b>farm plot</b> to plant seeds. Crops feed and power up your critters.';
  if (!f.caught) return '🌿 Wild critters roam the <b>grove</b> at the top of camp. Tap one to battle and catch it!';
  if (!f.charged) return '⚡ Visit the yellow <b>Charge Lab</b> camper to raise a critter\'s power.';
  if (!f.arena) return '🏆 Ready? Tap the red <b>Arena Gate</b> to challenge your first rival.';
  if (!f.evolved && S.wins >= 2) return '🧬 Reach the level and power needed, then <b>evolve</b> a critter in the Charge Lab.';
  return '';
}

// ---------- sound ----------
let AC = null;
function sfx(kind) {
  if (!S || !S.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain();
    o.connect(g); g.connect(AC.destination);
    const t = AC.currentTime;
    const P = { open: [520, 660, 0.08, 'sine'], hit: [180, 90, 0.15, 'square'], coin: [880, 1320, 0.12, 'triangle'], catch: [440, 990, 0.35, 'triangle'], fail: [300, 150, 0.25, 'sawtooth'], level: [523, 1046, 0.4, 'triangle'], charge: [200, 900, 0.5, 'sawtooth'], plant: [330, 440, 0.1, 'sine'], evolve: [300, 1500, 1.0, 'triangle'] }[kind] || [440, 440, 0.1, 'sine'];
    o.type = P[3];
    o.frequency.setValueAtTime(P[0], t);
    o.frequency.exponentialRampToValueAtTime(P[1], t + P[2]);
    g.gain.setValueAtTime(0.08, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + P[2] + 0.05);
    o.start(t); o.stop(t + P[2] + 0.06);
  } catch (e) { }
}

// ---------- camp interaction ----------
const cv = $('cv');
const ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth; H = window.innerHeight;
  cv.width = W * DPR; cv.height = H * DPR;
  Battle.resize && Battle.resize();
}
window.addEventListener('resize', resize);

let ptr = null;
cv.addEventListener('pointerdown', (e) => {
  if (!S) return;
  ptr = { x: e.clientX, y: e.clientY, cx: World.cam.x, cy: World.cam.y, drag: false };
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove', (e) => {
  if (!ptr) return;
  const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
  if (!ptr.drag && Math.hypot(dx, dy) > 10) { ptr.drag = true; World.camLock = false; }
  if (ptr.drag) { const Z = World.zoom || 1; World.cam.x = ptr.cx - dx / Z; World.cam.y = ptr.cy - dy / Z; }
});
cv.addEventListener('pointerup', (e) => {
  if (!ptr) return;
  const p = ptr; ptr = null;
  if (p.drag) return;
  onTap(e.clientX, e.clientY);
});

function onTap(sx, sy) {
  if (!$('modal').classList.contains('hide') || Battle.active) return;
  World.camLock = true;
  const Z = World.zoom || 1;
  const h = World.pick(sx / Z, sy / Z);
  if (h.kind === 'ground') {
    World.walkTo(h.x, h.y);
    World.marker = { x: Math.max(1.5, Math.min(MAP - 2, h.x)), y: Math.max(1.5, Math.min(MAP - 2, h.y)), t: 1 };
    return;
  }
  if (h.kind === 'bld') {
    const b = BUILDINGS.find(q => q.id === h.id);
    const fx = b.x + b.w + 0.6, fy = b.y + b.d + 0.4;
    World.walkTo(fx, fy, () => openBuilding(b.id));
    return;
  }
  if (h.kind === 'plot') {
    const [x, y] = PLOT_SLOTS[h.id];
    const plot = S.plots[h.id];
    if (plot.crop && cropReady(plot)) { World.walkTo(x + PLOT_W + 0.4, y + PLOT_D / 2, () => harvest(h.id)); return; }
    World.walkTo(x + PLOT_W + 0.4, y + PLOT_D / 2, () => openPlot(h.id));
    return;
  }
  if (h.kind === 'buyplot') { openBuyPlot(h.id); return; }
  if (h.kind === 'wild') {
    const w = h.ref;
    World.walkTo(w.x + 0.8, w.y + 0.6, () => {
      if (!World.wild.includes(w)) return;
      if (!S.team.some(c => c.hp > 0)) { toast('😴 Your team is worn out. Rest at the tent first!'); return; }
      startWildBattle(w);
    });
  }
}

// ---------- farming ----------
function cropReady(plot) { return plot.crop && (Date.now() - plot.at) / 1000 >= CROPS[plot.crop].grow; }
function harvest(i) {
  const plot = S.plots[i];
  if (!plot.crop || !cropReady(plot)) return;
  const n = 4 + Math.floor(Math.random() * 3) + (S.upg.farm >= 4 ? 1 : 0);
  S.crops[plot.crop] = (S.crops[plot.crop] || 0) + n;
  const [x, y] = PLOT_SLOTS[i];
  World.burst(x + PLOT_W / 2, y + PLOT_D / 2, 20, CROPS[plot.crop].col, 14);
  toast(`${CROPS[plot.crop].icon} +${n} ${CROPS[plot.crop].name}`);
  bump('harvested', n);
  sfx('coin');
  S.plots[i] = {};
  save();
}
function openPlot(i) {
  const plot = S.plots[i];
  if (plot.crop) {
    const cr = CROPS[plot.crop];
    const left = Math.max(0, Math.ceil(cr.grow - (Date.now() - plot.at) / 1000));
    openModal('Farm Plot', (b) => {
      b.appendChild(el('div', { cls: 'card' }, `<div style="font-size:40px">${cr.icon}</div><div class="grow"><div class="nm">${cr.name} ${elTag(cr.el)}</div><div class="sub" id="plotLeft">Ready in ${left}s</div></div>`));
      const sp = el('button', { cls: 'btn teal', style: 'margin-top:12px;width:100%' }, `⚡ Grow it now (1 Spark Cell)`);
      if (S.cells < 1) sp.disabled = true;
      sp.onclick = () => { S.cells--; plot.at = Date.now() - cr.grow * 1000; save(); closeModal(); toast('🌱 Super-grown!'); };
      b.appendChild(sp);
    });
    return;
  }
  openModal('Plant Seeds', (b) => {
    b.appendChild(el('div', { cls: 'note' }, 'Crops grow even while you are away. Feed them to critters for XP, or use them in the lab to charge power. Matching a crop to a critter\'s element works best.'));
    const list = el('div', { cls: 'list' });
    for (const k of CROP_ORDER) {
      const cr = CROPS[k];
      const have = S.seeds[k] || 0;
      const locked = S.wins < cr.unlock;
      const card = el('div', { cls: 'card' + (have && !locked ? ' tap' : '') }, `<div style="font-size:32px">${locked ? '🔒' : cr.icon}</div><div class="grow"><div class="nm">${cr.name} ${elTag(cr.el)}</div><div class="sub">${locked ? `Unlocks at arena rank ${RANKS[cr.unlock]}` : `Grows in ${cr.grow}s · you have ${have} seed${have === 1 ? '' : 's'}`}</div></div>`);
      if (!locked) {
        const btn = el('button', { cls: 'btn small ' + (have ? 'green' : '') }, have ? 'Plant' : `Buy 🪙${cr.seed}`);
        btn.onclick = (ev) => {
          ev.stopPropagation();
          if (!have) {
            if (S.coins < cr.seed) { toast('Not enough coins'); return; }
            S.coins -= cr.seed; S.seeds[k] = (S.seeds[k] || 0) + 1;
          }
          S.seeds[k]--;
          S.plots[i] = { crop: k, at: Date.now() };
          S.flags.planted = 1;
          const [x, y] = PLOT_SLOTS[i];
          World.burst(x + PLOT_W / 2, y + PLOT_D / 2, 10, '#7ad84a', 10);
          sfx('plant'); save(); closeModal();
        };
        card.appendChild(btn);
      }
      list.appendChild(card);
    }
    b.appendChild(list);
  });
}
function openBuyPlot(i) {
  const cost = UPGRADES.farm.cost[i];
  openModal('New Farm Plot', (b) => {
    b.appendChild(el('div', { cls: 'note' }, `Clear more land for another farm plot. More plots means more crops for feeding and charging.`));
    const btn = el('button', { cls: 'btn', style: 'width:100%' }, `Build plot for 🪙 ${cost}`);
    if (S.coins < cost) btn.disabled = true;
    btn.onclick = () => { S.coins -= cost; S.upg.farm++; save(); closeModal(); toast('🌱 New plot ready!'); sfx('coin'); };
    b.appendChild(btn);
  });
}

// ---------- buildings ----------
function openBuilding(id) {
  if (id === 'lab') return Lab.open();
  if (id === 'tent') return openTent();
  if (id === 'tower') return openTower();
  if (id === 'arena') return openArena();
  if (id === 'shop') return openShop();
  if (id === 'fire') return openQuests();
}

function healAll() { for (const c of allCritters()) c.hp = stats(c).hp; }
function openTent() {
  openModal('Rest Tent', (b) => {
    const hurt = allCritters().filter(c => c.hp < stats(c).hp).length;
    b.appendChild(el('div', { cls: 'note' }, hurt ? `${hurt} critter${hurt > 1 ? 's need' : ' needs'} a rest.` : 'Everyone is rested and ready.'));
    const h = el('button', { cls: 'btn green', style: 'width:100%' }, '😴 Rest and heal everyone (free)');
    h.onclick = () => { healAll(); save(); closeModal(); toast('💤 Your team is fully healed!'); sfx('level'); };
    b.appendChild(h);
    const lv = S.upg.tent;
    b.appendChild(el('div', { cls: 'sect' }, `Tent level ${lv}`));
    const info = ['Heals for free.', 'Cozy Tent: critters slowly heal on their own while you are in camp.', 'Lodge Tent: critters heal quickly in camp, and get +15% XP from battles.'];
    b.appendChild(el('div', { cls: 'sub' }, info[lv - 1]));
    if (lv < UPGRADES.tent.max) {
      const cost = UPGRADES.tent.cost[lv];
      const u = el('button', { cls: 'btn teal', style: 'width:100%;margin-top:10px' }, `Upgrade (🪙 ${cost}): ${info[lv]}`);
      if (S.coins < cost) u.disabled = true;
      u.onclick = () => { S.coins -= cost; S.upg.tent++; save(); closeModal(); toast('⛺ Tent upgraded!'); sfx('coin'); };
      b.appendChild(u);
    }
  });
}

function openTower() {
  openModal('Lookout Tower', (b) => {
    b.appendChild(el('div', { cls: 'note' }, 'From up here you can call critters from farther lands into your grove. New lands open as you climb the arena ranks.'));
    const list = el('div', { cls: 'list' });
    for (const z of ZONES) {
      const locked = S.wins < z.need;
      const cur = S.zone === z.id;
      const card = el('div', { cls: 'card' + (locked || cur ? '' : ' tap') }, `<div style="width:56px;height:56px;border-radius:14px;background:linear-gradient(${z.sky[0]},${z.ground});flex:0 0 auto;display:flex;align-items:center;justify-content:center;font-size:26px">${locked ? '🔒' : '🌲'}</div><div class="grow"><div class="nm">${z.name}${cur ? ' <span class="pill">here now</span>' : ''}</div><div class="sub">${locked ? `Beat ${z.need} arena rivals to unlock` : `Critter levels ${z.lv[0]}–${z.lv[1]}`}</div><div class="sub">${locked ? '' : z.pool.map(k => S.seen[k] ? SPECIES[k].name : '???').join(' · ')}</div></div>`);
      if (!locked && !cur) card.onclick = () => { S.zone = z.id; World.spawnWild(z); save(); closeModal(); toast('🔭 Critters from ' + z.name + ' wander into the grove!'); };
      list.appendChild(card);
    }
    b.appendChild(list);
    const re = el('button', { cls: 'btn teal small', style: 'margin-top:12px' }, '🔄 Call new critters (🪙 10)');
    re.onclick = () => { if (S.coins < 10) return toast('Not enough coins'); S.coins -= 10; World.spawnWild(ZONES.find(z => z.id === S.zone)); closeModal(); toast('New critters wander in!'); };
    b.appendChild(re);
  });
}

function openArena() {
  openModal('Arena Gate', (b) => {
    b.appendChild(el('div', { cls: 'note' }, `Rank: <b>${RANKS[Math.min(S.wins, RANKS.length - 1)]}</b>. Beat each rival to climb the ladder. Rivals bring up to ${Math.max(...RIVALS.map(r => r.team.length))} critters, so bring a team of 3!`));
    const list = el('div', { cls: 'list' });
    RIVALS.forEach((r, i) => {
      const beaten = i < S.wins, next = i === S.wins, locked = i > S.wins;
      const tm = r.team.map(([sp, lv, , st]) => `${S.seen[sp] ? (st === 2 ? SPECIES[sp].evoName : SPECIES[sp].name) : '???'} Lv${lv}`).join(', ');
      const card = el('div', { cls: 'card' }, `<div style="width:50px;height:50px;border-radius:50%;background:${r.col};display:flex;align-items:center;justify-content:center;font-size:24px;flex:0 0 auto;border:3px solid #fff;box-shadow:0 2px 0 #ccc">${locked ? '🔒' : beaten ? '✅' : '⚔️'}</div><div class="grow"><div class="nm">${r.name} <span class="sub">${r.title}</span></div><div class="sub">${locked ? 'Beat the rival above first' : tm}</div></div>`);
      if (!locked) {
        const btn = el('button', { cls: 'btn small ' + (next ? 'red' : 'teal') }, next ? 'Battle!' : 'Rematch');
        btn.onclick = () => {
          if (!S.team.some(c => c.hp > 0)) return toast('😴 Rest at the tent first!');
          closeModal(); S.flags.arena = 1; startRivalBattle(i);
        };
        card.appendChild(btn);
      }
      list.appendChild(card);
    });
    b.appendChild(list);
  });
}

function openShop() {
  openModal('Supply Stall', (b) => {
    const buy = (label, cost, fn, sub) => {
      const card = el('div', { cls: 'card' }, `<div class="grow"><div class="nm">${label}</div><div class="sub">${sub || ''}</div></div>`);
      const btn = el('button', { cls: 'btn small' }, `🪙 ${cost}`);
      if (S.coins < cost) btn.disabled = true;
      btn.onclick = () => { if (S.coins < cost) return; S.coins -= cost; fn(); save(); sfx('coin'); openShop(); };
      card.appendChild(btn);
      return card;
    };
    b.appendChild(el('div', { cls: 'sect' }, 'Gear'));
    const g = el('div', { cls: 'list' });
    g.appendChild(buy('🟢 Snare Orb ×1', 30, () => S.orbs++, `Used to catch weakened critters. You have ${S.orbs}.`));
    g.appendChild(buy('🟢 Snare Orbs ×5', 130, () => S.orbs += 5, 'Bundle deal!'));
    g.appendChild(buy('⚡ Spark Cell ×1', 60, () => S.cells++, `Powers the Charge Lab. You have ${S.cells}.`));
    b.appendChild(g);
    b.appendChild(el('div', { cls: 'sect' }, 'Seeds'));
    const sl = el('div', { cls: 'list' });
    for (const k of CROP_ORDER) {
      const cr = CROPS[k];
      if (S.wins < cr.unlock) { sl.appendChild(el('div', { cls: 'card' }, `<div class="grow"><div class="nm">🔒 ${cr.name}</div><div class="sub">Unlocks at rank ${RANKS[cr.unlock]}</div></div>`)); continue; }
      sl.appendChild(buy(`${cr.icon} ${cr.name} seeds ×5`, cr.seed * 5, () => S.seeds[k] = (S.seeds[k] || 0) + 5, `You have ${S.seeds[k] || 0}. ${ELEMENTS[cr.el].name} crop.`));
    }
    b.appendChild(sl);
    b.appendChild(el('div', { cls: 'sect' }, 'Sell crops'));
    const sell = el('div', { cls: 'list' });
    let any = false;
    for (const k of CROP_ORDER) {
      const n = S.crops[k] || 0; if (!n) continue; any = true;
      const cr = CROPS[k];
      const card = el('div', { cls: 'card' }, `<div class="grow"><div class="nm">${cr.icon} ${cr.name} ×${n}</div><div class="sub">🪙 ${cr.sell} each</div></div>`);
      const b1 = el('button', { cls: 'btn small teal' }, 'Sell 1');
      b1.onclick = () => { S.crops[k]--; S.coins += cr.sell; sfx('coin'); save(); openShop(); };
      const ba = el('button', { cls: 'btn small' }, 'Sell all');
      ba.onclick = () => { S.coins += cr.sell * S.crops[k]; S.crops[k] = 0; sfx('coin'); save(); openShop(); };
      card.appendChild(b1); card.appendChild(ba);
      sell.appendChild(card);
    }
    if (!any) sell.appendChild(el('div', { cls: 'sub' }, 'No crops to sell yet.'));
    b.appendChild(sell);
  });
}

function openQuests() {
  if (!S.quests || S.quests.every(q => q.done)) makeQuests();
  openModal('Ranger Tasks', (b) => {
    b.appendChild(el('div', { cls: 'note' }, 'Finish tasks around camp for rewards. New tasks appear when all three are done.'));
    const list = el('div', { cls: 'list' });
    for (const q of S.quests) {
      const qt = QUEST_TYPES.find(t => t.type === q.type);
      const p = questProgress(q);
      const rw = [`🪙${q.reward.coins}`, q.reward.orbs ? `🟢${q.reward.orbs}` : '', q.reward.cells ? `⚡${q.reward.cells}` : ''].filter(Boolean).join(' ');
      const card = el('div', { cls: 'card' }, `<div class="grow"><div class="nm">${q.done ? '✅ ' : ''}${qt.text(q.need)}</div><div class="hpbar xp"><i style="width:${p / q.need * 100}%"></i></div><div class="sub">${p}/${q.need} · Reward ${rw}</div></div>`);
      if (!q.done && p >= q.need) {
        const btn = el('button', { cls: 'btn small green' }, 'Claim');
        btn.onclick = () => { q.done = true; S.coins += q.reward.coins; S.orbs += q.reward.orbs; S.cells += q.reward.cells; sfx('coin'); save(); toast('🎉 Task complete! ' + rw); openQuests(); };
        card.appendChild(btn);
      }
      list.appendChild(card);
    }
    b.appendChild(list);
  });
}

// ---------- team / dex / bag ----------
function critterCard(c, onclick) {
  const st = stats(c);
  const sp = SPECIES[c.sp];
  const card = el('div', { cls: 'card' + (onclick ? ' tap' : '') });
  card.appendChild(critterThumb(c.sp, c.stage, 64));
  card.appendChild(el('div', { cls: 'grow' }, `<div class="nm">${cName(c)} ${elTag(sp.el)}</div><div class="sub">Lv ${c.lv} · ⚡ Power ${c.pw} · ❤️ ${Math.max(0, Math.ceil(c.hp))}/${st.hp}</div><div class="hpbar"><i style="width:${Math.max(0, c.hp) / st.hp * 100}%;${c.hp / st.hp < 0.3 ? 'background:#ff6a4a' : ''}"></i></div>`));
  if (onclick) card.onclick = onclick;
  return card;
}
function openTeam() {
  openModal('Your Critters', (b) => {
    b.appendChild(el('div', { cls: 'sect' }, `Battle team (${S.team.length}/3)`));
    const tl = el('div', { cls: 'list' });
    S.team.forEach(c => tl.appendChild(critterCard(c, () => openCritter(c))));
    b.appendChild(tl);
    b.appendChild(el('div', { cls: 'sect' }, `Critter pen (${S.box.length})`));
    const bl = el('div', { cls: 'list' });
    if (!S.box.length) bl.appendChild(el('div', { cls: 'sub' }, 'Critters you catch beyond your team of 3 rest here.'));
    S.box.forEach(c => bl.appendChild(critterCard(c, () => openCritter(c))));
    b.appendChild(bl);
  });
}
function openCritter(c) {
  const sp = SPECIES[c.sp];
  openModal(cName(c), (b) => {
    const st = stats(c);
    const top = el('div', { cls: 'row' });
    top.appendChild(critterThumb(c.sp, c.stage, 120));
    top.appendChild(el('div', { cls: 'grow' }, `<div class="nm" style="font-size:20px">${cName(c)} ${elTag(sp.el)}</div><div class="sub">Level ${c.lv} · Power ${c.pw}/${maxPower()}</div><div class="hpbar"><i style="width:${c.hp / st.hp * 100}%"></i></div><div class="sub">❤️ ${Math.ceil(c.hp)}/${st.hp}</div><div class="hpbar xp"><i style="width:${c.xp / xpNeed(c.lv) * 100}%"></i></div><div class="sub">XP ${c.xp}/${xpNeed(c.lv)}</div>`));
    b.appendChild(top);
    b.appendChild(el('div', { cls: 'statgrid' }, `<div class="stat"><b>${st.hp}</b><span>Health</span></div><div class="stat"><b>${st.atk}</b><span>Attack</span></div><div class="stat"><b>${st.def}</b><span>Defense</span></div><div class="stat"><b>${st.spd}</b><span>Speed</span></div>`));
    const mv = el('div', { cls: 'moves' });
    for (const m of movesOf(c)) {
      const M = MOVES[m];
      mv.appendChild(el('div', { cls: 'mv', style: `background:${ELEMENTS[M.el].col}` }, `${M.name}<small>${ELEMENTS[M.el].icon} ${M.pow ? 'Power ' + M.pow : M.desc}</small>`));
    }
    b.appendChild(mv);
    const next = sp.learn.find(([l]) => l > c.lv);
    if (next) b.appendChild(el('div', { cls: 'sub', style: 'margin-top:6px' }, `Learns ${MOVES[next[1]].name} at level ${next[0]}.`));
    if (sp.evo && c.stage === 1) b.appendChild(el('div', { cls: 'note' }, `🧬 Evolves into <b>${sp.evoName}</b> at level ${sp.evo.lv} with power ${sp.evo.pw} (in the Charge Lab).`));
    b.appendChild(el('div', { cls: 'sub', style: 'margin:8px 0;font-style:italic' }, sp.dex));
    // feed
    b.appendChild(el('div', { cls: 'sect' }, 'Feed a crop (+XP)'));
    const fr = el('div', { cls: 'row', style: 'flex-wrap:wrap;gap:6px' });
    let anyCrop = false;
    for (const k of CROP_ORDER) {
      const n = S.crops[k] || 0; if (!n) continue; anyCrop = true;
      const cr = CROPS[k];
      const match = cr.el === sp.el;
      const fb = el('button', { cls: 'btn small ' + (match ? 'green' : 'teal') }, `${cr.icon} ×${n}${match ? ' ★' : ''}`);
      fb.onclick = () => {
        S.crops[k]--;
        const gain = (match ? 30 : 15) + c.lv * 2;
        const ups = addXp(c, gain);
        c.hp = Math.min(stats(c).hp, c.hp + stats(c).hp * 0.15);
        sfx(ups.length ? 'level' : 'plant');
        toast(`😋 ${cName(c)} loved it! +${gain} XP` + (ups.length ? ` · Level ${c.lv}!` : ''));
        save(); openCritter(c);
      };
      fr.appendChild(fb);
    }
    if (!anyCrop) fr.appendChild(el('div', { cls: 'sub' }, 'Harvest crops from your farm to feed critters. ★ = favorite food (double XP).'));
    b.appendChild(fr);
    // team actions
    const acts = el('div', { cls: 'row', style: 'margin-top:14px;flex-wrap:wrap;gap:8px' });
    const inTeam = S.team.includes(c);
    if (inTeam && S.team.indexOf(c) > 0) { const lb = el('button', { cls: 'btn small' }, '⭐ Make leader'); lb.onclick = () => { S.team.splice(S.team.indexOf(c), 1); S.team.unshift(c); save(); openCritter(c); toast(cName(c) + ' now leads (and follows you around)!'); }; acts.appendChild(lb); }
    if (inTeam && S.team.length > 1) { const mb = el('button', { cls: 'btn small teal' }, '⬇ Move to pen'); mb.onclick = () => { S.team.splice(S.team.indexOf(c), 1); S.box.unshift(c); save(); openTeam(); }; acts.appendChild(mb); }
    if (!inTeam) {
      const tb = el('button', { cls: 'btn small green' }, S.team.length < 3 ? '⬆ Add to team' : '🔄 Swap into team');
      tb.onclick = () => {
        if (S.team.length < 3) { S.box.splice(S.box.indexOf(c), 1); S.team.push(c); save(); openTeam(); return; }
        openModal('Swap with…', (bb) => {
          const l = el('div', { cls: 'list' });
          S.team.forEach((t, i) => l.appendChild(critterCard(t, () => { S.box.splice(S.box.indexOf(c), 1, t); S.team[i] = c; save(); openTeam(); })));
          bb.appendChild(l);
        });
      };
      acts.appendChild(tb);
      const rb = el('button', { cls: 'btn small red' }, 'Release');
      rb.onclick = () => { if (!confirm(`Release ${cName(c)} back into the wild? You get 1 Spark Cell as thanks.`)) return; S.box.splice(S.box.indexOf(c), 1); S.cells++; save(); openTeam(); toast('👋 Bye bye, ' + cName(c) + '!'); };
      acts.appendChild(rb);
    }
    const back = el('button', { cls: 'btn small teal' }, '← Back'); back.onclick = openTeam; acts.appendChild(back);
    b.appendChild(acts);
  });
}
function openDex() {
  const caught = Object.keys(S.caught).length, seen = Object.keys(S.seen).length;
  openModal(`Critter Dex (${caught}/${SPECIES_ORDER.length})`, (b) => {
    b.appendChild(el('div', { cls: 'sub', style: 'margin-bottom:8px' }, `Seen ${seen} · Caught ${caught}`));
    const g = el('div', { cls: 'grid' });
    for (const k of SPECIES_ORDER) {
      const sp = SPECIES[k];
      const cell = el('div', { cls: 'dexcell' });
      if (S.seen[k]) {
        cell.appendChild(critterThumb(k, 1, 80));
        cell.appendChild(el('div', null, sp.name));
        if (S.caught[k]) cell.appendChild(el('div', { cls: 'mark' }, '🟢'));
        cell.onclick = () => openModal(sp.name, (bb) => {
          const r = el('div', { cls: 'row', style: 'justify-content:center;gap:4px' });
          r.appendChild(critterThumb(k, 1, 130));
          if (sp.evo) r.appendChild(critterThumb(k, 2, 130));
          bb.appendChild(r);
          bb.appendChild(el('div', { style: 'text-align:center;margin:6px 0' }, `${elTag(sp.el)} ${sp.evo ? `→ evolves into <b>${sp.evoName}</b> (Lv ${sp.evo.lv}, Power ${sp.evo.pw})` : ''}`));
          bb.appendChild(el('div', { cls: 'note' }, sp.dex));
          const where = ZONES.filter(z => z.pool.includes(k)).map(z => z.name).join(', ');
          bb.appendChild(el('div', { cls: 'sub' }, where ? 'Found in: ' + where : (sp.legend ? 'Only the Arena Champion can earn this one.' : 'Starter critter')));
          const back = el('button', { cls: 'btn small teal', style: 'margin-top:10px' }, '← Back'); back.onclick = openDex; bb.appendChild(back);
        });
      } else {
        cell.appendChild(el('div', { cls: 'q' }, '?'));
        cell.appendChild(el('div', null, '???'));
      }
      g.appendChild(cell);
    }
    b.appendChild(g);
  });
}
function openBag() {
  openModal('Bag', (b) => {
    b.appendChild(el('div', { cls: 'statgrid' }, `<div class="stat"><b>${S.coins}</b><span>🪙 Coins</span></div><div class="stat"><b>${S.orbs}</b><span>🟢 Orbs</span></div><div class="stat"><b>${S.cells}</b><span>⚡ Cells</span></div><div class="stat"><b>${S.wins}</b><span>🏆 Wins</span></div>`));
    b.appendChild(el('div', { cls: 'sect' }, 'Crops'));
    b.appendChild(el('div', { cls: 'row', style: 'flex-wrap:wrap;gap:6px' }, CROP_ORDER.map(k => `<span class="pill">${CROPS[k].icon} ${CROPS[k].name}: ${S.crops[k] || 0}</span>`).join('')));
    b.appendChild(el('div', { cls: 'sect' }, 'Seeds'));
    b.appendChild(el('div', { cls: 'row', style: 'flex-wrap:wrap;gap:6px' }, CROP_ORDER.map(k => `<span class="pill">${CROPS[k].icon} ${S.seeds[k] || 0}</span>`).join('')));
    b.appendChild(el('div', { cls: 'note', style: 'margin-top:12px' }, '🪙 Coins come from battles, tasks and selling crops. 🟢 Snare Orbs catch critters. ⚡ Spark Cells power the Charge Lab: win them in battles or buy them at the Supply Stall.'));
  });
}
function openMenu() {
  openModal('Menu', (b) => {
    const s = el('button', { cls: 'btn teal', style: 'width:100%;margin-bottom:8px' }, S.sound ? '🔊 Sound: on' : '🔇 Sound: off');
    s.onclick = () => { S.sound = !S.sound; save(); openMenu(); };
    b.appendChild(s);
    const h = el('button', { cls: 'btn teal', style: 'width:100%;margin-bottom:8px' }, '❓ How to play');
    h.onclick = () => openModal('How to play', `<div class="list"><div class="card"><div>🌱 <b>Farm.</b> Plant seeds in plots. Crops grow in real time, even when the game is closed.</div></div><div class="card"><div>🌿 <b>Catch.</b> Tap a wild critter in the grove at the top of camp. Weaken it, then throw a Snare Orb. Lower health = better chance.</div></div><div class="card"><div>⚡ <b>Charge.</b> In the yellow camper lab, spend a Spark Cell and two crops, then stop the meter in the green zone to raise power. Matching crops make the green zone bigger.</div></div><div class="card"><div>🧬 <b>Evolve.</b> When a critter reaches the right level and power, evolve it in the lab.</div></div><div class="card"><div>🏆 <b>Arena.</b> Beat rivals to rank up, unlock new lands at the Lookout Tower and new seeds. Beat the Champion for a legendary surprise.</div></div><div class="card"><div>🔥 <b>Elements.</b> Leaf beats Tide &amp; Stone. Tide beats Ember &amp; Stone. Ember beats Leaf &amp; Shade. Spark beats Tide &amp; Shade. Stone beats Ember &amp; Spark. Shade beats Leaf &amp; Stone.</div></div></div>`);
    b.appendChild(h);
    b.appendChild(el('div', { cls: 'sect' }, '🔑 Cheat code'));
    const cr = el('div', { cls: 'row' });
    const inp = el('input', { type: 'text', placeholder: 'Type a code', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', style: 'flex:1;min-width:0;font:inherit;font-size:16px;padding:10px 12px;border-radius:12px;border:2px solid #d8ccb0;background:#fff;text-transform:uppercase;user-select:text;-webkit-user-select:text' });
    const go = el('button', { cls: 'btn teal' }, 'Enter');
    const tryCode = () => {
      const msg = applyCheat(inp.value);
      inp.value = '';
      toast(msg, 3000);
      if (!msg.startsWith('❌')) { save(); updateHud(); }
    };
    go.onclick = tryCode;
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryCode(); });
    cr.appendChild(inp); cr.appendChild(go);
    b.appendChild(cr);
    b.appendChild(el('div', { style: 'height:14px' }));
    const r = el('button', { cls: 'btn red', style: 'width:100%' }, '🗑️ Start over');
    r.onclick = () => { if (confirm('Erase your camp and start over?')) { localStorage.removeItem(SAVE_KEY); location.reload(); } };
    b.appendChild(r);
  });
}

// ---------- cheat codes ----------
const CHEATS = {
  RICHRANGER: () => { S.coins += 5000; S.orbs += 30; S.cells += 20; return '💰 +5000 coins, +30 orbs, +20 Spark Cells!'; },
  GREENTHUMB: () => {
    for (const k of CROP_ORDER) { S.seeds[k] = (S.seeds[k] || 0) + 20; S.crops[k] = (S.crops[k] || 0) + 20; }
    for (const p of S.plots) if (p.crop) p.at = 0;
    S.upg.farm = UPGRADES.farm.max;
    return '🌱 All plots unlocked, crops ripe, +20 of every seed and crop!';
  },
  POWERUP: () => {
    S.upg.lab = UPGRADES.lab.max;
    for (const c of allCritters()) { addXp(c, 0); while (c.lv < 30) { c.xp = xpNeed(c.lv); addXp(c, 0); } c.pw = maxPower(); c.hp = stats(c).hp; }
    return '⚡ Every critter is level 30+ with max power!';
  },
  CATCHEMALL: () => {
    for (const k of SPECIES_ORDER) {
      S.seen[k] = 1;
      if (!S.caught[k]) { S.caught[k] = 1; S.box.push(mkCritter(k, 10, 2, 1)); }
    }
    return '📖 Every critter added to your pen and Dex!';
  },
  CHAMPION: () => { S.wins = RIVALS.length - 1; S.flags.arena = 1; return '🏆 Arena unlocked up to the Champion, plus every land and seed!'; },
};
function applyCheat(raw) {
  const code = String(raw || '').toUpperCase().replace(/[^A-Z]/g, '');
  if (!CHEATS[code]) return '❌ That code does nothing…';
  sfx('evolve');
  return CHEATS[code]();
}

// ---------- battles (glue) ----------
function startWildBattle(w) {
  const foe = mkCritter(w.sp, w.lv, Math.floor(w.lv / 4), w.stage);
  S.seen[w.sp] = 1;
  Battle.start({ kind: 'wild', foes: [foe], zone: ZONES.find(z => z.id === S.zone) }, (res) => {
    if (res.caught || res.won) {
      World.wild.splice(World.wild.indexOf(w), 1);
      setTimeout(() => World.wild.push(World.makeWild(ZONES.find(z => z.id === S.zone))), 4000);
    }
    afterBattle(res);
  });
}
function startRivalBattle(i) {
  const r = RIVALS[i];
  const foes = r.team.map(([sp, lv, pw, st]) => { S.seen[sp] = 1; return mkCritter(sp, lv, pw, st || 1); });
  const zone = ZONES[Math.min(ZONES.length - 1, Math.floor(i / 2))];
  Battle.start({ kind: 'rival', rival: r, idx: i, foes, zone }, (res) => {
    if (res.won) {
      const first = i === S.wins;
      const coins = first ? r.coins : Math.round(r.coins * 0.3);
      S.coins += coins; S.cells += first ? 2 : 1;
      if (first) {
        S.wins++;
        setTimeout(() => {
          const z = ZONES.find(z => z.need === S.wins);
          const cr = CROP_ORDER.find(k => CROPS[k].unlock === S.wins);
          openModal('Victory!', (b) => {
            b.appendChild(el('div', { style: 'text-align:center;font-size:54px' }, '🏆'));
            b.appendChild(el('div', { style: 'text-align:center' }, `<div class="nm" style="font-size:22px">You beat ${r.name}!</div><div class="sub">New rank: <b>${RANKS[Math.min(S.wins, RANKS.length - 1)]}</b></div><p>+🪙 ${coins} · +⚡ 2</p>${z ? `<div class="note">🔭 New land unlocked at the Lookout Tower: <b>${z.name}</b></div>` : ''}${cr ? `<div class="note">🌱 New seeds at the Supply Stall: <b>${CROPS[cr].name}</b></div>` : ''}`));
            if (i === RIVALS.length - 1) {
              const leg = mkCritter('aurorath', 30, 10, 1);
              S.seen.aurorath = S.caught.aurorath = 1;
              if (S.team.length < 3) S.team.push(leg); else S.box.unshift(leg);
              b.appendChild(el('div', { style: 'display:flex;justify-content:center' })).appendChild(critterThumb('aurorath', 1, 150));
              b.appendChild(el('div', { cls: 'note' }, '✨ A starlit stag steps out of the forest and joins you: <b>Aurorath</b>! You are the Wildkin Champion!'));
            }
            const ok = el('button', { cls: 'btn', style: 'width:100%;margin-top:8px' }, 'Awesome!'); ok.onclick = closeModal; b.appendChild(ok);
          });
          save();
        }, 300);
      } else toast(`🏆 Rematch won! +🪙 ${coins}`);
    }
    afterBattle(res);
  });
}
function afterBattle(res) {
  if (res.lost) {
    const lostCoins = Math.floor(S.coins * 0.1);
    S.coins -= lostCoins;
    healAll();
    World.player.x = World.player.tx = 7; World.player.y = World.player.ty = 14.6;
    World.pet.x = 6.6; World.pet.y = 15;
    toast(`😵 You rushed back to the tent. Dropped 🪙 ${lostCoins}.`, 3200);
  }
  save(); updateHud();
}

// ---------- title / starter ----------
function titleScreen() {
  let run = true;
  const btns = $('titleBtns');
  const saved = load();
  const stop = () => { run = false; };
  if (saved) {
    const c = el('button', { cls: 'btn', style: 'font-size:20px;padding:14px 34px' }, '▶ Continue');
    c.onclick = () => { stop(); S = saved; migrate(); begin(); };
    btns.appendChild(c);
    const n = el('button', { cls: 'btn teal small', style: 'display:block;margin:14px auto 0' }, 'New camp');
    n.onclick = () => { if (confirm('Start a new camp? Your old camp will be erased.')) { btns.innerHTML = ''; pickStarter(stop); } };
    btns.appendChild(n);
  } else {
    const p = el('button', { cls: 'btn', style: 'font-size:20px;padding:14px 34px' }, '▶ Play');
    p.onclick = () => { btns.innerHTML = ''; pickStarter(stop); };
    btns.appendChild(p);
  }
}
function pickStarter(stop) {
  $('titleText').textContent = 'Welcome, Ranger! Pick your first critter partner:';
  const wrap = el('div', { id: 'starters' });
  let sel = null;
  for (const k of STARTERS) {
    const sp = SPECIES[k];
    const card = el('div', { cls: 'starter' });
    card.appendChild(critterThumb(k, 1, 110));
    card.appendChild(el('div', { cls: 'nm' }, sp.name));
    card.appendChild(el('div', null, elTag(sp.el)));
    card.onclick = () => { sel = k; [...wrap.children].forEach(x => x.classList.remove('sel')); card.classList.add('sel'); go.disabled = false; go.textContent = `Choose ${sp.name}!`; };
    wrap.appendChild(card);
  }
  const go = el('button', { cls: 'btn', style: 'font-size:18px;padding:12px 28px' }, 'Pick one');
  go.disabled = true;
  go.onclick = () => { stop(); S = newState(sel); save(); begin(true); };
  $('titleBtns').appendChild(wrap);
  $('titleBtns').appendChild(go);
}
function migrate() {
  S.flags = S.flags || {}; S.stats = S.stats || { caught: 0, wins: 0, harvested: 0, charged: 0 };
  S.plots = S.plots || [{}, {}, {}, {}, {}, {}];
  while (S.plots.length < 6) S.plots.push({});
}

let last = 0, saveT = 0, regenT = 0;
function begin(fresh) {
  $('title').classList.add('hide');
  ['hud', 'bar', 'goal'].forEach(id => $(id).classList.remove('hide'));
  World.init();
  World.spawnWild(ZONES.find(z => z.id === S.zone));
  World.camLock = true;
  updateHud();
  if (fresh) setTimeout(() => toast(`🎉 ${cName(S.team[0])} joined your camp!`, 3000), 400);
  last = performance.now();
  requestAnimationFrame(loop);
}
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!Battle.active) {
    World.update(dt);
    const Z = World.zoom = Math.max(0.62, Math.min(1, Math.min(W, H) / 640));
    ctx.setTransform(DPR * Z, 0, 0, DPR * Z, 0, 0);
    World.draw(ctx, W / Z, H / Z, S);
    // passive regen with upgraded tent
    regenT += dt;
    if (regenT > 1) {
      regenT = 0;
      if (S.upg.tent >= 2) for (const c of allCritters()) { const m = stats(c).hp; if (c.hp < m) c.hp = Math.min(m, c.hp + m * (S.upg.tent === 2 ? 0.01 : 0.03)); }
    }
  } else Battle.frame(dt);
  saveT += dt;
  if (saveT > 6) { saveT = 0; save(); updateHud(); }
  requestAnimationFrame(loop);
}

// ---------- wire up ----------
$('sheetClose').onclick = closeModal;
$('modal').addEventListener('pointerdown', (e) => { if (e.target.id === 'modal') closeModal(); });
$('bTeam').onclick = openTeam;
$('bDex').onclick = openDex;
$('bBag').onclick = openBag;
$('bQuest').onclick = openQuests;
$('bMenu').onclick = openMenu;
try {
  const App = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (App) App.addListener('backButton', () => {
    if (!$('modal').classList.contains('hide')) closeModal();
    else if (Battle.active) { /* stay in battle */ }
    else { save(); App.minimizeApp(); }
  });
} catch (e) { }
document.addEventListener('visibilitychange', () => { if (document.hidden && S) save(); });
resize();
titleScreen();
