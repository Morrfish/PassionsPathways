// Caleb's Power Quest - screens, menus, the heads-up display and the main loop.
'use strict';

let state = 'load', backTo = 'title', acc = 0, lastT = 0, rush = null, banner = 0, wasPlaying = false;
let storyQ = null, storyI = 0, storyCb = null, getGear = -1;
const STEP = 1 / 60;
const OV = { load: 'oLoad', title: 'oTitle', how: 'oHow', custom: 'oCustom', map: 'oMap', shop: 'oShop', gear: 'oGear', story: 'oStory', pause: 'oPause', get: 'oGet', done: 'oDone' };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const heroName = () => (save.name || 'Caleb');
const fmt = t => { const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); };
const lvName = i => (Math.floor(i / 3) + 1) + '-' + (i % 3 + 1);

function setState(s) {
  state = s;
  { const t = $('toast'); if (t) t.classList.remove('show'); }
  document.querySelectorAll('.ov').forEach(o => o.classList.remove('show'));
  if (OV[s]) { const o = $(OV[s]); o.classList.add('show'); o.scrollTop = 0; }
  document.body.classList.toggle('playing', s === 'play');
  if (s === 'play') { readInput(); inp.pick = -1; for (const k in tc) tc[k] = false; document.querySelectorAll('.tb.on,.dk.on').forEach(b => b.classList.remove('on')); music(L.bossOn && !L.bossDone ? 'boss' : L.world); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }
  if (s !== 'play' && s !== 'load' && padUsed) setTimeout(() => padFocus(null), 0);
  else if (s === 'title' || s === 'map' || s === 'shop' || s === 'gear' || s === 'custom' || s === 'how' || s === 'done') music('menu');
}
function fixLayout() { layout(); document.body.style.setProperty('--stage-h', $('stage').style.height); }
window.addEventListener('resize', fixLayout); window.addEventListener('orientationchange', () => setTimeout(fixLayout, 250));

/* ---------------- story ---------------- */
const storyPre = {};                                   // wide story pictures fetched ahead, so a scene never pops in late
function preStory(n) { if (n && !storyPre[n]) { const im = new Image(); im.decoding = 'async'; im.src = 'sprites/' + n + '.webp'; storyPre[n] = im; } }
function playStory(key, cb) { storyQ = STORY[key]; storyI = 0; storyCb = cb; storyQ.forEach(q => preStory(q[3])); setState('story'); music('menu'); showStory(); }
function showStory() {
  const s = storyQ[storyI], im = $('stPic'), wd = $('stWide'), o = $('oStory');
  const face = () => { o.classList.remove('wide'); im.style.visibility = 'hidden'; im.onload = () => { im.style.visibility = 'visible'; }; im.onerror = () => { im.style.visibility = 'hidden'; }; im.src = 'sprites/' + s[1] + '.webp'; };
  if (s[3]) {
    o.classList.add('wide'); wd.classList.remove('in');
    wd.onload = () => wd.classList.add('in'); wd.onerror = () => { if (storyQ && storyQ[storyI] === s) face(); };
    wd.src = 'sprites/' + s[3] + '.webp'; if (wd.complete && wd.naturalWidth) wd.classList.add('in');
    wd.alt = s[2].replace(/\{N\}/g, heroName());
  } else face();
  $('stWho').textContent = s[0].replace('{N}', heroName());
  $('stText').textContent = s[2].replace(/\{N\}/g, heroName());
  $('nextTxt').textContent = storyI === storyQ.length - 1 ? 'OK!' : 'Next';
  o.scrollTop = 0;
}
function endStory() { const cb = storyCb; storyQ = null; storyCb = null; if (cb) cb(); }

/* ---------------- the map ---------------- */
function toMap() {
  L = null; boss = null; rush = null;
  $('mapTitle').textContent = heroName() + "'s Power Quest";
  { const mh = $('mapHero'); if (mh) mh.src = heroPic(); }
  $('mapStars').textContent = '★ ' + save.stars + ' Power Stars' + (save.hard ? '  ·  HARD MODE' : '');
  let h = '';
  for (let w = 0; w < 5; w++) {
    const W = WORLDS[w];
    h += '<div class="world" style="background:' + W.sky[0] + '"><h3>World ' + (w + 1) + ': ' + W.name + '</h3><div class="lvls">';
    for (let k = 0; k < 3; k++) {
      const i = w * 3 + k, sv = lvSave(i), open = i < save.unlocked || DEBUG, nb = sv.badges.filter(Boolean).length;
      h += '<button class="lv' + (sv.done ? ' done' : '') + (open ? '' : ' locked') + '" data-lv="' + i + '"' + (open ? '' : ' aria-disabled="true" data-note="Level ' + lvName(i) + ' is locked. Beat level ' + lvName(i - 1) + ' first."') + '><b>' + lvName(i) + '</b>' + (open ? esc(LEVELS[i].name) + '<small>' + '◆'.repeat(nb) + '◇'.repeat(3 - nb) + (sv.best ? ' · ' + fmt(sv.best) : '') + '</small>' : 'Locked<small>Beat ' + lvName(i - 1) + '</small>') + '</button>';
    }
    h += '</div></div>';
  }
  $('worlds').innerHTML = h;
  { const open = Array.from($('worlds').querySelectorAll('.lv:not([disabled])')), nxt = open.find(b => !b.classList.contains('done')) || open[open.length - 1]; if (nxt) nxt.setAttribute('data-padfirst', '1'); }
  let x = '';
  if (save.finished || DEBUG) {
    x += '<button class="gold" id="bRush">Boss Rush' + (save.rush ? ' (best ' + fmt(save.rush) + ')' : '') + '</button>';
    x += '<button id="bHard" aria-pressed="' + (save.hard ? 'true' : 'false') + '">Hard Mode: ' + (save.hard ? 'ON' : 'off') + '</button>';
  }
  $('extras').innerHTML = x;
  setState('map');
}
async function startLevel(i, opts) {
  opts = opts || {};
  $('loadMsg').textContent = 'Level ' + lvName(i) + ': ' + LEVELS[i].name; $('barIn').style.width = '0';
  setState('load'); music(null);
  await loadImgs(levelList(i), f => { $('barIn').style.width = Math.round(f * 100) + '%'; });
  L = buildLevel(i, opts); boss = null; hshots = []; hzones = []; pshots = []; bossPlats = []; parts = []; floats = []; lastPower = -1;
  newPlayer(2 * T, L.floorY - 58);
  cam.x = 0; cam.y = LEVEL_H - VIEW_H; banner = 3; acc = 0;
  setState('play');
}
function startRush() { rush = { time: 0 }; startLevel(0, { rush: true }); }
function levelComplete() {
  const i = L.idx;
  if (L.rush) {
    rush.time += L.time;
    if (i < 14) { startLevel(i + 1, { rush: true }); return; }
    const best = !save.rush || rush.time < save.rush; if (best) save.rush = rush.time; store();
    $('doneTitle').textContent = 'Boss Rush complete!';
    $('doneBody').innerHTML = '<div class="donepics"><img src="' + heroPic() + '" alt=""><img src="sprites/gm/thumb.webp" alt="Uncle Courtnee gives a thumbs up"></div><div class="donetxt"><p><b>All fifteen bosses in ' + fmt(rush.time) + '</b></p>' + (best ? '<p>New best time!</p>' : '<p>Best: ' + fmt(save.rush) + '</p>') + '<p class="gmsay">Uncle Courtnee: "Fifteen in a row. Amazing, ' + esc(heroName()) + '!"</p></div>';
    $('bDoneNext').style.display = 'none'; $('bDoneMap').setAttribute('data-padfirst', '1'); setState('done'); return;
  }
  const sv = lvSave(i), t = L.time, best = !sv.best || t < sv.best, first = !sv.done;
  sv.done = true; if (best) sv.best = t;
  save.unlocked = Math.max(save.unlocked, Math.min(15, i + 2));
  const gi = BOSS_GEAR[i]; let got = -1;
  if (gi >= 0 && save.gear.indexOf(gi) < 0) { save.gear.push(gi); got = gi; }
  if (i === 14) save.finished = true;
  store();
  const nb = sv.badges.filter(Boolean).length;
  let h = '<div class="donepics"><img src="' + heroPic() + '" alt=""><img src="sprites/gm/' + (got >= 0 ? 'chest' : 'thumb') + '.webp" alt="Uncle Courtnee"></div><p><b>' + esc(BOSSES[i].name) + ' is beaten!</b></p><p>Time: ' + fmt(t) + (best ? ' (new best!)' : ' · best ' + fmt(sv.best)) + '</p><p>Power Stars this level: ★ ' + L.starsGot + '</p><p>Hero Badges: ' + '◆'.repeat(nb) + '◇'.repeat(3 - nb) + (nb < 3 ? ' (some are still hiding)' : ' All found!') + '</p>';
  if (got >= 0) h += '<p class="gmsay">Uncle Courtnee: "I kept this safe for you, ' + esc(heroName()) + '!"</p><div class="item"><img src="sprites/gear/' + got + '.webp" alt=""><div class="grow"><b>New gear: ' + esc(GEAR[got].name) + '</b><small>' + esc(GEAR[got].how) + '</small></div><button id="bWearDone">Wear it</button></div>';
  else h += '<p class="gmsay">Uncle Courtnee: "' + ['Great job, ', 'Way to go, ', 'That is how it is done, '][i % 3] + esc(heroName()) + '!"</p>';
  if (first && i % 3 === 2) { const ns = SUITS.findIndex(q => q.need === Math.floor(i / 3)); if (ns > 0) h += '<div class="item"><img src="sprites/suit/' + ns + '.webp" alt=""><div class="grow"><b>New suit: ' + esc(SUITS[ns].name) + '</b><small>Put it on in Make your hero.</small></div></div>'; }
  h = h.replace('</div><p><b>', '</div><div class="donetxt"><p><b>') + '</div>';
  getGear = got;
  $('doneTitle').textContent = 'Level ' + lvName(i) + ' complete!'; $('doneBody').innerHTML = h;
  $('bDoneNext').style.display = i < 14 ? '' : 'none'; if (i < 14) $('bDoneMap').removeAttribute('data-padfirst'); else $('bDoneMap').setAttribute('data-padfirst', '1');
  const key = i % 3 === 2 ? 'w' + (Math.floor(i / 3) + 1) : null;
  if (key && !save.seen[key]) { save.seen[key] = 1; store(); playStory(key, () => setState('done')); } else setState('done');
}

/* ---------------- Corbin's shack ---------------- */
const CORBIN = ['Bring me Power Stars and I will make your powers stronger!', 'Nice jacket. Want it to hit harder?', 'I built this shack out of game cartridges. Do not tell Mom.', 'Every upgrade is tested by me. Mostly.', 'Bosses getting tough? More hearts never hurt.'];
function toShop() {
  $('shopHead').style.backgroundImage = IMG['bg/shop'] ? 'url(sprites/bg/shop.webp)' : 'none';
  $('shopSay').textContent = CORBIN[Math.floor(Math.random() * CORBIN.length)];
  drawShop(); setState('shop');
}
function drawShop() {
  $('shopStars').textContent = '★ ' + save.stars + ' Power Stars';
  let h = '';
  POWERS.forEach((p, i) => {
    const lv = save.up.p[i], have = save.powers[i];
    h += '<div class="item"><img src="sprites/orb/' + i + '.webp" alt=""><div class="grow"><b>' + esc(p.name) + '</b> ';
    if (!have) { const at = LEVELS.findIndex(l => l.orb === i); h += '<small>Not found yet. Its orb is hiding in level ' + lvName(at) + '.</small></div>'; }
    else {
      h += '<span class="pips">' + '●'.repeat(lv) + '○'.repeat(5 - lv) + '</span><small>' + (lv < 5 ? 'Next: ' + esc(p.ups[lv]) : 'All the way up!') + '</small></div>';
      h += lv < 5 ? '<button data-up="' + i + '"' + (save.stars < UP_COST[lv] ? ' disabled' : '') + '>★ ' + UP_COST[lv] + '</button>' : '<button disabled>MAX</button>';
    }
    h += '</div>';
  });
  EXTRA_UPS.forEach(u => {
    const lv = save.up[u.id];
    h += '<div class="item"><img src="sprites/item/' + (u.id === 'health' ? 'heart' : 'spring') + '.webp" alt=""><div class="grow"><b>' + esc(u.name) + '</b> <span class="pips">' + '●'.repeat(lv) + '○'.repeat(u.max - lv) + '</span><small>' + esc(u.how) + '</small></div>';
    h += lv < u.max ? '<button data-xup="' + u.id + '"' + (save.stars < u.cost[lv] ? ' disabled' : '') + '>★ ' + u.cost[lv] + '</button>' : '<button disabled>MAX</button>';
    h += '</div>';
  });
  $('shopList').innerHTML = h;
}
function buy(cost, fn) { if (save.stars < cost) { sfx('no'); return; } save.stars -= cost; fn(); store(); sfx('buy'); $('shopSay').textContent = 'Upgraded! Go try it out.'; drawShop(); }

/* ---------------- gear ---------------- */
function whereGear(gi) { let i = CHEST_GEAR.indexOf(gi); if (i >= 0) return 'In a treasure chest in level ' + lvName(i) + '.'; i = BOSS_GEAR.indexOf(gi); return i >= 0 ? 'Beat ' + BOSSES[i].name + ' in level ' + lvName(i) + '.' : 'Hidden somewhere.'; }
function drawGear(sel) {
  let h = '';
  SLOTS.forEach(s => {
    h += '<h3>' + s[0].toUpperCase() + s.slice(1) + '</h3><div class="gslot">';
    GEAR.forEach((g, gi) => {
      if (g.slot !== s) return; const own = save.gear.indexOf(gi) >= 0, on = save.equip[s] === gi;
      h += '<button class="g' + (on ? ' on' : '') + (own ? '' : ' no') + '" data-g="' + gi + '" aria-pressed="' + on + '">' + (own ? '<img src="sprites/gear/' + gi + '.webp" alt="">' + esc(g.name) : '<b style="font-size:26px">?</b>Not found') + '</button>';
    });
    h += '</div>';
  });
  $('gearList').innerHTML = h;
  if (sel !== undefined) { const g = GEAR[sel], own = save.gear.indexOf(sel) >= 0; $('gearInfo').innerHTML = own ? '<b>' + esc(g.name) + '</b> (' + g.slot + ')<br>' + esc(g.how) + (save.equip[g.slot] === sel ? '<br><b>You are wearing it.</b>' : '') : '<b>Not found yet.</b><br>' + esc(whereGear(sel)); }
}
function wear(gi) { save.equip[GEAR[gi].slot] = gi; store(); calcMods(); sfx('power'); }

/* ---------------- make your hero ---------------- */
const HUES = [0, 40, 130, 200, 235, 285, 320], AURAS = ['#ffc928', '#3da5ff', '#ff5252', '#58e05a', '#c77dff', '#ffffff'], TRAILS = ['#3da5ff', '#ffc928', '#ff5252', '#58e05a', '#c77dff', '#ffffff'];
function drawCustom() {
  const mk = (id, list, cur, col, key) => { $(id).innerHTML = list.map((v, i) => '<button class="sw' + (v === cur ? ' sel' : '') + '" style="background:' + col(v) + '" data-' + key + '="' + i + '" aria-label="colour ' + (i + 1) + '" aria-pressed="' + (v === cur) + '"></button>').join(''); };
  const cs = curSuit();
  $('swSuit').innerHTML = SUITS.map((q, i) => { const open = suitOpen(i); return '<button class="suitb' + (i === cs ? ' sel' : '') + (open ? '' : ' locked') + '" data-suit="' + i + '"' + (open ? '' : ' aria-disabled="true" data-note="The ' + esc(q.name) + ' is locked. Beat World ' + (q.need + 1) + ' to unlock it."') + ' aria-pressed="' + (i === cs) + '"><img src="' + (i === 0 && cs === 0 ? heroPic() : 'sprites/suit/' + i + '.webp') + '" alt="">' + esc(q.name) + (open ? '' : '<small>Beat World ' + (q.need + 1) + '</small>') + '</button>'; }).join('');
  $('jacketWrap').style.display = cs === 0 ? '' : 'none';
  $('suitNote').textContent = cs === 0 ? '' : 'In the levels your hero wears the ' + SUITS[cs].name + ' colours.';
  mk('swJacket', HUES, save.colors.jacket, h => 'hsl(' + ((348 + h) % 360) + ',86%,39%)', 'j');
  mk('swAura', AURAS, save.colors.aura, c => c, 'a'); mk('swTrail', TRAILS, save.colors.trail, c => c, 't');
  const c = $('prev'), x = c.getContext('2d'), im = (cs > 0 && IMG['suit/' + cs]) || PIMG.idle; x.clearRect(0, 0, 300, 340);
  x.globalAlpha = 0.45; x.fillStyle = save.colors.aura; x.beginPath(); x.arc(150, 170, 120, 0, 6.3); x.fill();
  x.globalAlpha = 0.8; x.fillStyle = save.colors.trail; for (let i = 0; i < 5; i++) x.fillRect(14 + i * 14, 250 - i * 22, 60 - i * 8, 10);
  x.globalAlpha = 1;
  if (im) { const h = 300, w = h * (im.naturalWidth || im.width) / (im.naturalHeight || im.height); x.drawImage(im, 150 - w / 2, 24, w, h); }
}

/* ---------------- a new power or piece of gear ---------------- */
function showGet(kind, idx) {
  if (kind === 'power') { const p = POWERS[idx]; $('getKind').textContent = 'New power!'; $('getPic').src = 'sprites/orb/' + idx + '.webp'; $('getName').textContent = p.name; $('getHow').textContent = p.how.replace('the power button', padUsed ? 'X' : 'the power button') + (padUsed ? ' Press X or RT to use it. Y changes powers.' : ' Press POWER to use it. SWAP changes powers.'); $('bGetWear').style.display = 'none'; getGear = -1; }
  else { const g = GEAR[idx]; $('getKind').textContent = 'You found gear!'; $('getPic').src = 'sprites/gear/' + idx + '.webp'; $('getName').textContent = g.name; $('getHow').textContent = g.how; $('bGetWear').style.display = ''; getGear = idx; }
  setState('get');
}
function pauseGame() {
  if (state !== 'play') return;
  $('pauseTip').textContent = L.bossOn && !L.bossDone ? 'Boss tip: ' + BOSSES[L.idx].tip : P.mode >= 0 ? (P.mode === 6 ? 'Frost: freeze enemies into ice blocks you can stand on.' : POWERS[P.mode].name + ': ' + POWERS[P.mode].how) : 'Run right, jump on enemies, and look for the glowing Power Orb.';
  setState('pause'); music(null);
}

let toastT = 0;
function toast(msg) { const t = $('toast'); if (!t) return; t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }

/* ---------------- buttons ---------------- */
function bindUi() {
  document.addEventListener('click', e => {
    const b = e.target.closest('button, a.btn'); if (!b) return;
    audioStart(); if (!b.classList.contains('tb')) sfx('click');
    const d = b.dataset;
    if (b.getAttribute('aria-disabled') === 'true') { sfx('no'); toast(d.note || 'Locked.'); return; }
    if (d.go === 'back') { if (backTo === 'map') toMap(); else setState('title'); }
    else if (d.go === 'map') toMap();
    else if (d.lv !== undefined) startLevel(+d.lv);
    else if (d.up !== undefined) { const i = +d.up; buy(UP_COST[save.up.p[i]], () => save.up.p[i]++); }
    else if (d.xup) { const u = EXTRA_UPS.find(q => q.id === d.xup); buy(u.cost[save.up[u.id]], () => save.up[u.id]++); }
    else if (d.g !== undefined) { const gi = +d.g, g = GEAR[gi]; if (save.gear.indexOf(gi) >= 0) { if (save.equip[g.slot] === gi) save.equip[g.slot] = -1; else { save.equip[g.slot] = gi; sfx('power'); } store(); calcMods(); } drawGear(gi); }
    else if (d.suit !== undefined) { if (suitOpen(+d.suit)) { save.suit = +d.suit; store(); tintPlayer(); sfx('power'); } drawCustom(); }
    else if (d.j !== undefined) { save.colors.jacket = HUES[+d.j]; store(); tintPlayer(); drawCustom(); }
    else if (d.a !== undefined) { save.colors.aura = AURAS[+d.a]; store(); drawCustom(); }
    else if (d.t !== undefined) { save.colors.trail = TRAILS[+d.t]; store(); drawCustom(); }
    else switch (b.id) {
      case 'bPlay': if (!save.seen.intro) { save.seen.intro = 1; store(); playStory('intro', toMap); } else toMap(); break;
      case 'bCustom': backTo = 'title'; $('iName').value = heroName(); drawCustom(); setState('custom'); break;
      case 'bMapCustom': backTo = 'map'; $('iName').value = heroName(); drawCustom(); setState('custom'); break;
      case 'bName': { const N = ['Caleb', 'Captain C', 'Blur Kid', 'Turbo', 'Scarlet Ace', 'Hero C', 'Comet', 'Buckeye Bolt']; save.name = N[(N.indexOf(save.name) + 1) % N.length]; $('iName').value = save.name; store(); break; }
      case 'bHow': backTo = 'title'; setState('how'); break;
      case 'bMute': case 'bMute2': toggleMute(); break;
      case 'bShop': case 'bDoneShop': toShop(); break;
      case 'bGear': drawGear(); setState('gear'); break;
      case 'bToTitle': setState('title'); break;
      case 'bRush': startRush(); break;
      case 'bHard': save.hard = !save.hard; store(); toMap(); break;
      case 'bNext': if (storyI < storyQ.length - 1) { storyI++; showStory(); } else endStory(); break;
      case 'bSkip': endStory(); break;
      case 'bPause': pauseGame(); break;
      case 'bResume': setState('play'); break;
      case 'bRetry': if (P.state !== 'win') respawn(); setState('play'); break;
      case 'bQuit': case 'bDoneMap': toMap(); break;
      case 'bGetOk': setState('play'); break;
      case 'bGetWear': if (getGear >= 0) wear(getGear); if (P) { P.maxHp = maxHearts(); } setState('play'); break;
      case 'bWearDone': if (getGear >= 0) { wear(getGear); b.textContent = 'Wearing!'; b.disabled = true; } break;
      case 'bDoneNext': startLevel(L.idx + 1); break;
    }
  });
  window.addEventListener('pointerdown', () => { if (!padUsed) document.querySelectorAll('.padfocus').forEach(e => e.classList.remove('padfocus')); }, true);
  $('iName').addEventListener('input', e => { save.name = e.target.value.replace(/[<>{}]/g, '').trim().slice(0, 12) || 'Caleb'; store(); });
  cv.addEventListener('pointerdown', e => {
    if (state !== 'play') return; audioStart();
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / SCALE, y = (e.clientY - r.top) / SCALE, ml = modeList();
    ml.forEach((m, i) => { if (Math.hypot(x - (30 + i * 46), y - 104) < 25) inp.pick = m; });
  });
  window.addEventListener('keydown', e => {
    if (e.target && e.target.tagName === 'INPUT') { if (e.code === 'Enter') e.target.blur(); return; }
    // arrow keys walk the gold ring round the menus, the same way the d-pad does; Enter or Space presses
    if (state !== 'play' && state !== 'load' && /^Arrow/.test(e.code)) { e.preventDefault(); padHop({ ArrowUp: 0, ArrowDown: 1, ArrowLeft: 2, ArrowRight: 3 }[e.code]); return; }
    if (DEBUG && state === 'play') {
      if (e.code === 'KeyB') { P.x = L.arenaX - 3 * T; P.y = L.floorY - 58; P.vx = P.vy = 0; cam.x = P.x - 200; }
      if (e.code === 'KeyN' && boss && !boss.dead) { boss.hp = 0; bossDie(); }
      if (e.code === 'KeyO') { save.powers = [true, true, true, true, true, true]; P.mode = 0; }
      if (e.code === 'KeyG') window.GOD = !window.GOD;
      if (e.code === 'KeyU') save.stars += 500;
    }
    if (e.code === 'Escape' || e.code === 'KeyP') { if (state === 'pause') { setState('play'); } return; }
    if (e.code === 'Enter' && state !== 'play') {
      const a = document.activeElement; if (a && (a.tagName === 'BUTTON' || a.tagName === 'A')) return;
      const o = OV[state] && $(OV[state]), b = o && o.querySelector('button.primary'); if (b && b.offsetParent !== null) b.click();
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
}


/* ---------------- game controller in the menus ---------------- */
// d-pad or stick moves a bright ring from button to button, A presses, B goes back, Start pauses or carries on.
let navPrev = {}, navDir = -1, navT = 0;
function navList() { const o = OV[state] && $(OV[state]); if (!o) return []; return Array.from(o.querySelectorAll('button:not([disabled]), a.btn')).filter(e => e.offsetParent !== null); }
function padFocus(el) {
  const list = navList(); if (!list.length) return;
  if (!el || list.indexOf(el) < 0) { const o = $(OV[state]); el = o.querySelector('[data-padfirst]') || o.querySelector('button.primary:not([disabled])'); if (!el || el.offsetParent === null) el = list[0]; }
  document.querySelectorAll('.padfocus').forEach(e => e.classList.remove('padfocus'));
  el.classList.add('padfocus'); try { el.focus({ preventScroll: true }); } catch (e) {} el.scrollIntoView({ block: 'nearest' });
}
function padHop(d) {
  const list = navList(), cur = document.querySelector('.padfocus');
  if (!cur || list.indexOf(cur) < 0) { padFocus(null); return; }
  const vx = d === 2 ? -1 : d === 3 ? 1 : 0, vy = d === 0 ? -1 : d === 1 ? 1 : 0, c = cur.getBoundingClientRect(), cx = c.left + c.width / 2, cy = c.top + c.height / 2;
  let best = null, bs = 1e9;
  for (const el of list) { if (el === cur) continue; const r = el.getBoundingClientRect(), dx = r.left + r.width / 2 - cx, dy = r.top + r.height / 2 - cy, along = dx * vx + dy * vy, across = Math.abs(dx * vy) + Math.abs(dy * vx); if (along < 6) continue; const sc = along + across * 2.2; if (sc < bs) { bs = sc; best = el; } }
  if (best) { padFocus(best); sfx('swap'); }
}
function padBack() {
  const click = id => { const b = $(id); if (b) b.click(); };
  if (state === 'how' || state === 'custom') { const b = $(OV[state]).querySelector('[data-go]'); if (b) b.click(); }
  else if (state === 'map') click('bToTitle'); else if (state === 'shop' || state === 'gear') toMap();
  else if (state === 'pause') click('bResume'); else if (state === 'get') click('bGetOk'); else if (state === 'story') click('bSkip'); else if (state === 'done') click('bDoneMap');
  else if (state === 'title') { const a = $('oTitle').querySelector('a.btn'); padFocus(a); }
}
function padMenus(dt) {
  const pads = navigator.getGamepads ? navigator.getGamepads() : []; let g = null; for (const p of pads) if (p && p.connected !== false && p.buttons && p.buttons.length) { g = p; break; }
  if (!g) { navPrev = {}; return; }
  const b = i => !!(g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > 0.5)), ax = g.axes[0] || 0, ay = g.axes[1] || 0;
  const now = { a: b(0), b: b(1), start: b(9), d: b(12) || ay < -0.55 ? 0 : b(13) || ay > 0.55 ? 1 : b(14) || ax < -0.55 ? 2 : b(15) || ax > 0.55 ? 3 : -1 };
  if (state !== 'play' && state !== 'load') {
    if (now.a || now.b || now.start || now.d >= 0) { if (!padUsed) { setPadUsed(true); padFocus(document.querySelector('.padfocus')); navDir = now.d; navT = 0.4; navPrev = now; return; } audioStart(); }
    if (now.d < 0) navDir = -1; else if (now.d !== navDir) { navDir = now.d; navT = 0.36; padHop(now.d); } else { navT -= dt; if (navT <= 0) { navT = 0.15; padHop(now.d); } }
    if (now.a && !navPrev.a) { const el = document.querySelector('.padfocus'), was = state; let key = null; if (el && navList().indexOf(el) >= 0) { key = el.id ? '#' + el.id : Object.keys(el.dataset).map(k => '[data-' + k + '="' + el.dataset[k] + '"]').join(''); el.click(); } else padFocus(null); if (state !== 'play' && state !== 'load') setTimeout(() => { const f = document.querySelector('.padfocus'); if (!f || navList().indexOf(f) < 0) { let again = null; if (key && state === was) { try { again = $(OV[state]).querySelector(key); } catch (e) {} } padFocus(again); } }, 0); }
    else if (now.b && !navPrev.b) padBack();
    else if (now.start && !navPrev.start) { if (state === 'pause') $('bResume').click(); else { const o = $(OV[state]), p = o && o.querySelector('button.primary:not([disabled])'); if (p && p.offsetParent !== null) p.click(); } }
  }
  navPrev = now;
}

/* ---------------- one step of the game ---------------- */
function gameStep(dt) {
  if (banner > 0) banner -= dt;
  updPlayer(dt); updWorld(dt); updEnemies(dt); updShots(dt); updHostile(dt); updBoss(dt); updFx(dt);
  let tx = P.x + P.w / 2 - VW * 0.42 + P.face * VW * 0.05, lo = 0, hi = L.w * T - VW;
  if (L.bossOn) { const aw = L.w * T - L.arenaX; if (VW >= aw) lo = hi = L.arenaX - (VW - aw) / 2; else lo = L.arenaX; }
  tx = clamp(tx, lo, Math.max(lo, hi));
  cam.x = lerp(cam.x, tx, 1 - Math.pow(0.0008, dt));
  const ty = clamp(P.y + P.h / 2 - VIEW_H * 0.58, 0, LEVEL_H - VIEW_H);
  cam.y = lerp(cam.y, ty, 1 - Math.pow(0.004, dt));
}
function wrapText(s, x, y, maxW, size, col, lh) {
  ctx.font = '900 ' + size + 'px "Trebuchet MS", system-ui, sans-serif';
  const lines = []; let cur = '';
  for (const w of s.split(' ')) { if (cur && ctx.measureText(cur + ' ' + w).width > maxW) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; }
  lines.push(cur); lines.forEach((l, i) => txt(l, x, y + i * (lh || size * 1.25), size, col, 'center'));
  return lines.length;
}
const TIPS = [[0, 700, 'Hold RIGHT to run. Tap JUMP to jump. Tap it again in the air!', 'Push the stick RIGHT to run. Press A to jump. Press it again in the air!'], [700, 1500, 'Jump on top of enemies to bop them.'], [1500, 2400, 'Grab the glowing Power Orb for your first power!'], [2400, 3300, 'Press DOWN while you run to slide.', 'Push DOWN while you run to slide.'], [3300, 4600, 'POWER uses your power. SWAP changes it.', 'X or RT uses your power. Y changes it.']];
function drawHud() {
  const p = P;
  for (let i = 0; i < p.maxHp; i++) spr('item/heart', 24 + i * 30, 38, 27, { alpha: i < p.hp ? 1 : 0.22, color: '#e53935', aspect: 1 });
  spr('item/star', 22, 68, 24, { color: '#ffd84a', aspect: 1 }); txt(String(save.stars), 40, 57, 20, '#ffe66b');
  if (!L.rush) { const bd = lvSave(L.idx).badges; for (let i = 0; i < 3; i++) spr('item/badge', 122 + i * 26, 68, 24, { alpha: bd[i] ? 1 : 0.25, color: '#cfd8dc', aspect: 1 }); }
  const ml = modeList();
  ml.forEach((m, i) => {
    const x = 30 + i * 46, y = 104, k = m === 6 ? 3 : m, sel = m === p.mode;
    ctx.fillStyle = sel ? '#fff' : 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.arc(x, y, sel ? 22 : 19, 0, 6.3); ctx.fill();
    spr('orb/' + k, x, y + 17, 34, { color: POWERS[k].color, aspect: 1, alpha: sel ? 1 : 0.75 });
    if (m === 6) { ctx.fillStyle = 'rgba(120,220,255,.55)'; ctx.beginPath(); ctx.arc(x, y, 16, 0, 6.3); ctx.fill(); txt('❄', x, y + 1, 18, '#fff', 'center'); }
    const cd = m === 5 ? p.cd[5] / 18 : m === 0 ? p.cd[0] / 0.9 : 0;
    if (cd > 0) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 19, -1.57, -1.57 + 6.283 * Math.min(1, cd)); ctx.fill(); }
    if (sel) { ctx.strokeStyle = '#ffc928'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 22, 0, 6.3); ctx.stroke(); }
  });
  if (p.megaT > 0) { ctx.fillStyle = 'rgba(0,0,0,.5)'; rr(VW / 2 - 90, VIEW_H - 26, 180, 12, 6); ctx.fill(); ctx.fillStyle = '#c79bff'; rr(VW / 2 - 88, VIEW_H - 24, 176 * Math.min(1, p.megaT / 8), 8, 4); ctx.fill(); }
  const tr = VW - 78;                                    // leave room for the pause button
  if (boss && !boss.dead) {
    const w = Math.min(VW * 0.46, 380), x = Math.min(VW / 2 - w / 2, tr - w), y = 14;
    txt(boss.def.name, x + w / 2, y + 4, 16, '#fff', 'center');
    ctx.fillStyle = '#14101e'; rr(x - 3, y + 15, w + 6, 20, 8); ctx.fill();
    ctx.fillStyle = '#5a1020'; rr(x, y + 18, w, 14, 6); ctx.fill();
    if (boss.hp > 0) { ctx.fillStyle = boss.inv > 0 ? '#fff' : '#ff3b4f'; rr(x, y + 18, Math.max(8, w * boss.hp / boss.max), 14, 6); ctx.fill(); }
    if (boss.shield > 0) for (let i = 0; i < boss.shield; i++) { ctx.fillStyle = '#ffd84a'; ctx.strokeStyle = '#14101e'; ctx.lineWidth = 2; rr(x + i * 20, y + 40, 15, 15, 4); ctx.fill(); ctx.stroke(); }
    if (!boss.hidden && (boss.x < cam.x - 10 || boss.x > cam.x + VW + 10)) { const left = boss.x < cam.x, ax = left ? 26 : VW - 26, ay = clamp(boss.y - boss.h / 2 - cam.y, 150, VIEW_H - 60); ctx.fillStyle = '#ff3b4f'; ctx.strokeStyle = '#14101e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ax + (left ? -16 : 16), ay); ctx.lineTo(ax + (left ? 10 : -10), ay - 18); ctx.lineTo(ax + (left ? 10 : -10), ay + 18); ctx.closePath(); ctx.fill(); ctx.stroke(); txt('BOSS', ax + (left ? 34 : -34), ay, 13, '#fff', 'center'); }
    if (boss.intro > 0) {
      ctx.fillStyle = 'rgba(12,8,22,.72)'; ctx.fillRect(0, VIEW_H * 0.3, VW, 150);
      txt('BOSS ' + (boss.idx + 1) + ' OF 15', VW / 2, VIEW_H * 0.3 + 24, 16, '#ffc928', 'center');
      txt(boss.def.name.toUpperCase(), VW / 2, VIEW_H * 0.3 + 56, Math.min(36, VW / (boss.def.name.length * 0.62)), '#fff', 'center', '#ba0c2f');
      wrapText(boss.def.tip, VW / 2, VIEW_H * 0.3 + 92, VW - 50, 15, '#fff', 19);
    } else if (boss.msgT > 0) txt(boss.msg, VW / 2, 150, Math.min(22, VW / (boss.msg.length * 0.55)), boss.msgCol, 'center');
  } else {
    txt(fmt(L.time), tr, 24, 16, '#fff', 'right');
    if (L.hard) txt('HARD', tr, 44, 12, '#ff8a80', 'right');
  }
  if (padUsed) { const gl = [['A', '#5fd35f', 'Jump'], ['X', '#4aa3ff', 'Power'], ['Y', '#ffc928', 'Swap']]; let gx = VW - 14; for (let i = gl.length - 1; i >= 0; i--) { const g = gl[i]; ctx.font = '900 13px "Trebuchet MS", system-ui, sans-serif'; const tw = ctx.measureText(g[2]).width; gx -= tw; txt(g[2], gx, VIEW_H - 18, 13, '#fff'); gx -= 16; ctx.fillStyle = g[1]; ctx.strokeStyle = '#14101e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(gx, VIEW_H - 18, 11, 0, 6.3); ctx.fill(); ctx.stroke(); txt(g[0], gx, VIEW_H - 17, 13, '#14101e', 'center', false); gx -= 26; } }
  if (banner > 0 && !L.bossOn) { ctx.globalAlpha = clamp(banner, 0, 1); txt(L.rush ? 'BOSS RUSH ' + (L.idx + 1) + ' / 15' : 'LEVEL ' + lvName(L.idx), VW / 2, VIEW_H * 0.34, 18, '#ffc928', 'center'); txt(L.rush ? BOSSES[L.idx].name : L.def.name, VW / 2, VIEW_H * 0.34 + 34, Math.min(34, VW / 14), '#fff', 'center', '#ba0c2f'); ctx.globalAlpha = 1; }
  else if (L.idx === 0 && !L.rush && !lvSave(0).done && !L.bossOn) { const t = TIPS.find(q => p.x >= q[0] && p.x < q[1]); if (t) { ctx.fillStyle = 'rgba(12,8,22,.6)'; rr(VW / 2 - Math.min(VW - 20, 460) / 2, 136, Math.min(VW - 20, 460), 54, 12); ctx.fill(); wrapText(padUsed && t[3] ? t[3] : t[2], VW / 2, 153, Math.min(VW - 40, 440), 15, '#fff', 19); } }
}
function draw() {
  ctx.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, 0, 0);
  if (!L || !P) { ctx.fillStyle = '#14101e'; ctx.fillRect(0, 0, VW, VIEW_H); return; }
  drawBackground();
  ctx.save();
  ctx.translate(-Math.round(cam.x) + (shake ? rnd(-shake, shake) : 0), -Math.round(cam.y) + (shake ? rnd(-shake, shake) * 0.6 : 0));
  drawTiles(); drawThings();
  for (const z of hzones) drawZone(z);
  drawBoss(); drawPlayer();
  for (const s of hshots) drawShot(s);
  drawShots(); drawFx(); drawHint();
  ctx.restore();
  drawHud();
  if (flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.7, flash) + ')'; ctx.fillRect(0, 0, VW, VIEW_H); }
}
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (t - lastT) / 1000 || 0); lastT = t;
  musicTick(); padMenus(dt);
  if (state === 'play') {
    acc += dt;
    if (acc >= STEP) {
      readInput();
      if (inp.pauseP) { pauseGame(); acc = 0; }
      else { let n = 0; while (acc >= STEP && n < 5 && state === 'play') { gameStep(STEP); acc -= STEP; n++; inp.jumpP = inp.powerP = inp.swapP = inp.powerR = false; } if (n === 5) acc = 0; }
    }
  }
  if (state === 'play' || state === 'pause' || state === 'get' || state === 'done' || state === 'story') draw();
}

/* ---------------- start up ---------------- */
(async function boot() {
  fixLayout(); bindTouch(); bindUi();
  if (muted) { muted = false; toggleMute(); }
  $('logo').onerror = function () { const d = document.createElement('div'); d.className = 'logotxt'; d.textContent = "Caleb's Power Quest"; this.replaceWith(d); };
  await loadImgs(baseList().concat(save.seen.intro ? [] : ['story/1']), f => { $('barIn').style.width = Math.round(f * 100) + '%'; });
  ['blue-p', 'gold-p', 'gray-p', 'red-p', 'ring', 'ic-mute'].forEach(n => preStory('ui/' + n));   // pressed plates and the ring, ready before the first press
  if (!save.seen.intro) { preStory('story/1'); preStory('story/2'); }
  tintPlayer(); calcMods();
  if (!IMG['family/corbin']) $('shopCorbin').style.display = 'none';
  setState('title');
  requestAnimationFrame(frame);
})();
