// RENAGADE: menus (PLAY / SAVE / LOAD FILE), pause, game over, dialogue,
// the early-2000s HUD, toasts, and the ending.
'use strict';
const UI = (() => {
  const U = {};
  const $ = id => document.getElementById(id);
  let menu = null, sel = 0, dlg = null, toastT = 0, regionT = 0, introLen = 0;

  const MENUS = {
    title: () => [
      ['PLAY', () => { if (G.session && !F.ended) { G.state = 'play'; U.hideAll(); U.hud(true); INPUT.lock(); hideTitleZombies(); } else newGame(); }],
      ['SAVE', () => { if (G.session && !F.ended) { saveGame(); U.note('title', 'Game saved.'); } else U.note('title', 'Nothing to save yet. Press PLAY first.'); }],
      ['LOAD FILE', () => { if (!loadGame()) U.note('title', 'No save file found.'); else hideTitleZombies(); }],
    ],
    titleSmall: () => [['CONTROLS', () => U.panel('controls', 'title')], ['ABOUT THE XBOX', () => U.panel('about', 'title')], ['SETTINGS', () => U.panel('settings', 'title')]],
    pause: () => [
      ['RESUME', () => resumeGame()],
      ['SAVE', () => { if (saveGame()) U.note('pause', 'Game saved.'); else U.note('pause', 'Could not save.'); }],
      ['LOAD FILE', () => { if (!loadGame()) U.note('pause', 'No save file found.'); }],
      ['CONTROLS', () => U.panel('controls', 'pause')],
      ['ABOUT THE XBOX', () => U.panel('about', 'pause')],
      ['SETTINGS', () => U.panel('settings', 'pause')],
      ['QUIT TO TITLE', () => quitToTitle()],
    ],
    dead: () => [
      ['RESTART FROM CHECKPOINT', () => respawn()],
      ['LOAD FILE', () => { if (!loadGame()) U.note('dead', 'No save file found.'); }],
      ['MAIN MENU', () => { quitToTitle(); showTitleZombies(); U.hide('dead'); }],
    ],
  };

  function buildMenu(name) {
    const box = $(name + 'Menu'); if (!box) return;
    box.innerHTML = '';
    MENUS[name]().forEach(([label, fn], i) => {
      const b = document.createElement('button'); b.className = 'mi'; b.textContent = label;
      if (name === 'title' && label === 'PLAY' && G.session && !F.ended) b.textContent = 'CONTINUE';
      b.onmouseenter = () => { sel = i; mark(); };
      b.onclick = () => { AUDIO.init(); AUDIO.play('menuSelect'); fn(); };
      box.appendChild(b);
    });
    if (name === 'title') {
      const sm = $('titleSmall'); sm.innerHTML = '';
      MENUS.titleSmall().forEach(([label, fn]) => { const b = document.createElement('button'); b.className = 'ms'; b.textContent = label; b.onclick = () => { AUDIO.play('menuSelect'); fn(); }; sm.appendChild(b); });
      const save = readSave();
      $('saveInfo').textContent = save ? 'Save file: ' + save.region + '  ·  ' + new Date(save.time).toLocaleString() : 'No save file yet';
    }
    menu = name; sel = 0; mark();
  }
  function mark() {
    const box = menu && $(menu + 'Menu'); if (!box) return;
    [...box.children].forEach((b, i) => b.classList.toggle('sel', i === sel));
  }
  U.note = (name, text) => { const n = $(name + 'Note'); if (n) { n.textContent = text; n.style.opacity = 1; clearTimeout(n._t); n._t = setTimeout(() => (n.style.opacity = 0), 2500); } };

  U.init = () => {
    addEventListener('keydown', e => { if (G.state === 'boot' && $('boot').style.display === 'flex') $('boot').onclick(); });
    $('screen').addEventListener('click', () => { if (G.state === 'play' && !INPUT.locked && !dlg) INPUT.lock(); });
    $('boot').onclick = () => {
      AUDIO.init(); AUDIO.setMood('menu');
      $('boot').style.display = 'none';
      G.state = 'title'; U.show('title');
    };
    document.querySelectorAll('[data-close]').forEach(b => (b.onclick = () => { AUDIO.play('menuMove'); closePanel(); }));
    // settings
    const bind = (id, key, fmt, parse) => {
      const el = $(id); el.value = SETTINGS[key]; const out = $(id + 'V'); if (out) out.textContent = fmt(SETTINGS[key]);
      el.oninput = () => { SETTINGS[key] = parse(el.value); if (out) out.textContent = fmt(SETTINGS[key]); saveSettings(); };
    };
    bind('setMusic', 'music', v => Math.round(v * 100) + '%', parseFloat);
    bind('setSfx', 'sfx', v => Math.round(v * 100) + '%', parseFloat);
    bind('setSens', 'sens', v => (+v).toFixed(1) + 'x', parseFloat);
    $('setInv').checked = SETTINGS.invertY; $('setInv').onchange = () => { SETTINGS.invertY = $('setInv').checked; saveSettings(); };
    document.querySelectorAll('input[name=disp]').forEach(r => { r.checked = r.value === SETTINGS.display; r.onchange = () => { SETTINGS.display = r.value; saveSettings(); }; });
    // about screen facts
    $('facts').innerHTML = STORY.facts.map(f => '<li>' + f + '</li>').join('');
    $('dlg').onclick = () => U.dialogNext();
    $('endBox').onclick = () => U.finishEnding();
  };
  let panelBack = null;
  U.panel = (name, back) => { panelBack = back; U.hide(back); U.show(name); menu = null; };
  function closePanel() { for (const n of ['controls', 'about', 'settings']) U.hide(n); if (panelBack) U.show(panelBack); }

  U.show = name => {
    const el = $(name); if (!el) return;
    el.style.display = 'flex';
    if (MENUS[name]) buildMenu(name);
  };
  U.hide = name => { const el = $(name); if (el) el.style.display = 'none'; if (menu === name) menu = null; };
  U.hideAll = () => { for (const n of ['title', 'pause', 'dead', 'controls', 'about', 'settings', 'intro', 'ending']) U.hide(n); };
  U.hud = on => { $('hud').style.display = on ? 'block' : 'none'; document.body.classList.toggle('notplaying', !on); };

  U.input = s => {
    if (G.state === 'boot' && $('boot').style.display === 'flex' && (s.confirm || s.firePressed)) { $('boot').onclick(); return; }
    // menu navigation with keys / gamepad
    if (['controls', 'about', 'settings'].some(n => $(n).style.display === 'flex')) { if (s.back) closePanel(); return; }
    if (!menu) return;
    const box = $(menu + 'Menu'); if (!box || $(menu).style.display !== 'flex') return;
    const n = box.children.length;
    if (s.up) { sel = (sel + n - 1) % n; mark(); AUDIO.play('menuMove'); }
    if (s.down) { sel = (sel + 1) % n; mark(); AUDIO.play('menuMove'); }
    if (s.confirm && G.state !== 'play') { box.children[sel].click(); }
    if (s.back && menu === 'pause') resumeGame();
  };

  // ---------- dialogue ----------
  U.dialog = (name, lines, after) => {
    dlg = { name, lines, i: 0, after };
    $('dlg').style.display = 'block'; $('dlgName').textContent = name; $('dlgText').textContent = lines[0];
    $('dlgHint').textContent = INPUT.usingPad ? 'X / A  continue' : INPUT.touch ? 'tap to continue' : 'E / click  continue';
  };
  U.dialogOpen = () => !!dlg;
  U.dialogNext = () => {
    if (!dlg) return;
    dlg.i++;
    if (dlg.i >= dlg.lines.length) { const a = dlg.after; dlg = null; $('dlg').style.display = 'none'; if (a) a(); return; }
    $('dlgText').textContent = dlg.lines[dlg.i];
    AUDIO.play('menuMove');
  };

  // ---------- toasts, region names, hit markers ----------
  U.toast = (text, secs = 2.5) => { const t = $('toast'); t.textContent = text; t.style.opacity = 1; toastT = secs; };
  U.region = name => { const r = $('region'); r.textContent = name; r.style.opacity = 1; regionT = 3.5; };
  U.hitmark = head => { const h = $('hitmark'); h.classList.toggle('head', !!head); h.style.opacity = 1; h._t = 0.15; };
  U.hitDir = a => { const h = $('hitdir'); h.style.transform = `translate(-50%,-50%) rotate(${-a}rad)`; h.style.opacity = 1; h._t = 0.8; };
  U.bossCard = () => { const b = $('bossCard'); b.style.opacity = 1; setTimeout(() => (b.style.opacity = 0), 3500); };

  // ---------- intro + ending ----------
  U.introText = lines => {
    const box = $('introLines'); box.innerHTML = '';
    lines.forEach((l, i) => { const p = document.createElement('p'); p.textContent = l; p.style.animationDelay = (i * 2.4) + 's'; box.appendChild(p); });
    const t = document.createElement('h1'); t.className = 'introTitle'; t.textContent = 'RENAGADE'; t.style.animationDelay = (lines.length * 2.4 + 0.5) + 's'; box.appendChild(t);
    introLen = lines.length * 2.4 + 4;
  };
  U.introLength = () => introLen;
  U.subtitle = t => { const s = $('subtitle'); s.textContent = t; s.style.opacity = t ? 1 : 0; };
  U.ending = text => {
    $('endText').textContent = text;
    $('endStats').textContent = 'Zombies defeated: ' + (G.kills || 0) + '   ·   Time: ' + Math.floor((G.playTime || 0) / 60) + ' min';
    U.show('ending');
  };
  U.finishEnding = () => {
    if (G.state !== 'ending') return;
    U.hide('ending'); U.subtitle(''); cleanupEnding();
    G.session = false;
    quitToTitle(); showTitleZombies();
  };

  // ---------- HUD ----------
  const proj = new THREE.Vector3();
  function waypoint(obj) {
    const w = obj[1];
    if (!w) return null;
    if (Array.isArray(w)) return { x: w[0], y: 1.5, z: w[1] };
    if (w === 'boss') return boss && boss.alive ? { x: boss.x, y: 6, z: boss.z } : null;
    if (w.startsWith('npc:')) { const n = npcs[w.slice(4)]; return n ? { x: n.root.position.x, y: 2.2, z: n.root.position.z } : null; }
    const it = items.find(i => i.id === w); return it && it.mesh.visible ? { x: it.x, y: it.baseY + 0.6, z: it.z } : null;
  }
  U.updateHUD = dt => {
    const hp = Math.max(0, Math.round(P.health));
    $('hpNum').textContent = hp;
    $('hpBar').style.width = hp + '%';
    $('hpBar').style.background = hp > 50 ? 'linear-gradient(#7dff7a,#2fb43a)' : hp > 25 ? 'linear-gradient(#ffe36a,#c9a12a)' : 'linear-gradient(#ff6a5a,#b02020)';
    $('stBar').style.width = P.stamina + '%';
    $('stBar').style.background = P.winded ? '#b04a2a' : 'linear-gradient(#7dff7a,#2fb43a)';
    $('stamina').style.opacity = P.stamina < 99 ? 1 : 0.35;
    const g = GUNS[P.cur];
    $('ammo').style.display = g && !P.vehicle ? 'block' : 'none';
    if (g) { $('ammoNum').textContent = P.mag[P.cur] + ' / ' + P.reserve[P.cur]; $('gunName').textContent = g.name + (P.reloading > 0 ? '  RELOADING' : ''); $('ammoNum').classList.toggle('low', P.mag[P.cur] <= Math.ceil(g.mag / 4)); }
    $('med').textContent = '+ ' + P.medkits;
    $('med').style.opacity = P.medkits ? 1 : 0.4;
    $('lightIcon').style.opacity = P.flashlight ? 1 : 0.3;
    // crosshair spreads out when moving or firing, disappears when aiming
    const sp = P.cur ? 6 + (P.moving ? 6 : 0) + P.recoil * 300 + (GUNS[P.cur].spread * 200) : 6;
    $('cross').style.setProperty('--s', (sp * (1 - P.aimT)) + 'px');
    $('cross').style.opacity = P.vehicle || !P.cur ? 0 : 1 - P.aimT * 0.85;
    $('vignette').style.opacity = Math.min(1, P.hurtT * 1.1 + (P.health < 30 ? 0.35 + Math.sin(G.t * 4) * 0.1 : 0));
    // prompt
    const it = G.interact;
    $('prompt').style.display = it ? 'block' : 'none';
    if (it) $('prompt').innerHTML = `<b>${INPUT.usingPad ? 'X' : INPUT.touch ? 'USE' : 'E'}</b> ${it.label}`;
    // vehicle speed
    $('speedo').style.display = P.vehicle ? 'block' : 'none';
    if (P.vehicle) $('speedo').textContent = Math.round(Math.abs(P.vehicle.speed) * 2.237) + ' MPH  ·  ' + P.vehicle.spec.name.toUpperCase();
    // objective + waypoint
    const obj = STORY.objective(F, P);
    $('objective').textContent = obj[0];
    const wp = waypoint(obj), m = $('waypoint');
    if (wp) {
      proj.set(wp.x, wp.y, wp.z);
      const d = Math.hypot(wp.x - P.x, wp.z - P.z);
      proj.project(camera);
      const behind = proj.z > 1;
      let x = proj.x, y = proj.y;
      if (behind) { x = -x; y = -y; }
      const edge = behind || Math.abs(x) > 0.92 || Math.abs(y) > 0.88;
      if (edge) { const k = 0.9 / Math.max(Math.abs(x), Math.abs(y), 0.0001); x *= k; y *= k; if (behind) y = Math.min(y, -0.6); }
      m.style.display = d > 3 ? 'block' : 'none';
      m.style.left = ((x + 1) / 2 * 100) + '%'; m.style.top = ((1 - y) / 2 * 100) + '%';
      $('wpDist').textContent = Math.round(d) + 'm';
    } else m.style.display = 'none';
    // boss bar
    const bb = $('bossBar');
    bb.style.display = boss && (boss.alive || boss.state === 'dying') ? 'block' : 'none';
    if (boss) $('bossFill').style.width = (boss.hp / boss.hpMax * 100) + '%';
    // timers
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').style.opacity = 0; }
    if (regionT > 0) { regionT -= dt; if (regionT <= 0) $('region').style.opacity = 0; }
    for (const id of ['hitmark', 'hitdir']) { const h = $(id); if (h._t > 0) { h._t -= dt; if (h._t <= 0) h.style.opacity = 0; } }
  };
  return U;
})();
