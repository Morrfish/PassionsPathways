// Wildkin Outpost: turn-based battles with catching
'use strict';

const Battle = {
  active: false,
  resize() {
    const c = document.getElementById('bcv');
    if (!c) return;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.W = window.innerWidth; this.H = window.innerHeight;
    c.width = this.W * this.dpr; c.height = this.H * this.dpr;
  },

  start(cfg, done) {
    this.cfg = cfg; this.done = done;
    this.active = true; this.busy = true; this.t = 0;
    this.foes = cfg.foes; this.fi = 0;
    this.mi = S.team.findIndex(c => c.hp > 0);
    this.used = new Set([S.team[this.mi].id]);
    this.fx = [];       // floating texts, particles
    this.st = new Map(); // per-critter battle status {atk, def, burn, stun}
    this.view = {};     // per side visual: {dx, dy, flash, shake, scale, hpShown, alpha}
    this.view.me = this.freshView(S.team[this.mi]);
    this.view.foe = this.freshView(this.foes[0]);
    this.view.me.dx = -400; this.view.foe.dx = 400;
    this.orb = null;
    document.getElementById('battle').classList.remove('hide');
    this.resize();
    this.ctx = document.getElementById('bcv').getContext('2d');
    this.bindUI();
    this.renderButtons();
    (async () => {
      const foe = this.foes[0];
      if (cfg.kind === 'wild') this.msg(`A wild ${cName(foe)} (Lv ${foe.lv}) appears!`);
      else this.msg(`${cfg.rival.title} ${cfg.rival.name} wants to battle!`);
      await this.tween(this.view.me, 'dx', 0, 0.45);
      await this.tween(this.view.foe, 'dx', 0, 0.35);
      await this.sleep(700);
      if (cfg.kind === 'rival') { this.msg(`${cfg.rival.name} sends out ${cName(foe)}!`); await this.sleep(700); }
      this.msg(`Go, ${cName(this.me)}! What will you do?`);
      this.busy = false; this.renderButtons();
    })();
  },
  freshView(c) { return { dx: 0, dy: 0, flash: 0, shake: 0, scale: 1, alpha: 1, hpShown: c.hp }; },
  get me() { return S.team[this.mi]; },
  get foe() { return this.foes[this.fi]; },
  status(c) { if (!this.st.has(c.id)) this.st.set(c.id, { atk: 0, def: 0, burn: 0, stun: 0 }); return this.st.get(c.id); },

  end(res) {
    this.active = false;
    document.getElementById('battle').classList.add('hide');
    this.done && this.done(res);
  },

  sleep(ms) { return new Promise(r => setTimeout(r, ms)); },
  tween(obj, key, to, dur) {
    return new Promise(res => {
      const from = obj[key], t0 = performance.now();
      const step = () => {
        const k = Math.min(1, (performance.now() - t0) / 1000 / dur);
        const e = 1 - Math.pow(1 - k, 3);
        obj[key] = from + (to - from) * e;
        if (k < 1) requestAnimationFrame(step); else res();
      };
      step();
    });
  },
  msg(t) { document.getElementById('bmsg').textContent = t; },

  bindUI() {
    document.getElementById('bSwap').onclick = () => this.chooseSwap(false);
    document.getElementById('bOrb').onclick = () => this.throwOrb();
    document.getElementById('bRun').onclick = () => this.run();
  },
  renderButtons() {
    const box = document.getElementById('bmoves');
    box.innerHTML = '';
    const me = this.me;
    for (const m of movesOf(me)) {
      const M = MOVES[m];
      const mult = M.pow ? typeMult(M.el, SPECIES[this.foe.sp].el) : 1;
      const hint = mult > 1 ? ' · 💥 Strong!' : mult < 1 ? ' · weak' : '';
      const b = document.createElement('button');
      b.className = 'mvb';
      b.style.background = `linear-gradient(${tint(ELEMENTS[M.el].col, 0.15)},${tint(ELEMENTS[M.el].col, -0.25)})`;
      b.innerHTML = `${M.name}<small>${ELEMENTS[M.el].icon} ${M.pow ? 'Power ' + M.pow : M.desc}${hint}</small>`;
      b.disabled = this.busy;
      b.onclick = () => this.turn({ type: 'move', move: m });
      box.appendChild(b);
    }
    const wild = this.cfg.kind === 'wild';
    const orb = document.getElementById('bOrb');
    orb.textContent = `🟢 Snare (${S.orbs})`;
    orb.disabled = this.busy || !wild || S.orbs < 1;
    orb.style.display = wild ? '' : 'none';
    document.getElementById('bSwap').disabled = this.busy || S.team.filter(c => c.hp > 0).length < 2;
    const run = document.getElementById('bRun');
    run.textContent = wild ? '🏃 Run' : '🏳️ Give up';
    run.disabled = this.busy;
  },

  // ----- core turn -----
  async turn(myAction) {
    if (this.busy) return;
    this.busy = true; this.renderButtons();
    const me = this.me, foe = this.foe;
    const foeAction = { type: 'move', move: this.aiPick(foe, me) };
    // swaps / orbs happen first
    let order;
    if (myAction.type !== 'move') order = [['me', myAction], ['foe', foeAction]];
    else {
      const ms = stats(me).spd * (0.9 + Math.random() * 0.2), fs = stats(foe).spd * (0.9 + Math.random() * 0.2);
      order = ms >= fs ? [['me', myAction], ['foe', foeAction]] : [['foe', foeAction], ['me', myAction]];
    }
    for (const [side, act] of order) {
      const actor = side === 'me' ? this.me : this.foe;
      const target = side === 'me' ? this.foe : this.me;
      if (actor.hp <= 0 || target.hp <= 0) continue;
      if (act.type === 'move') {
        const s = this.status(actor);
        if (s.stun > 0) { s.stun = 0; this.msg(`${cName(actor)} is stunned and can't move!`); await this.sleep(900); continue; }
        await this.doMove(side, actor, target, act.move);
      } else if (act.type === 'swap') {
        await this.doSwap(act.to);
      }
      if (await this.checkFaints()) return;
    }
    // end of round: burns
    for (const [side, c] of [['me', this.me], ['foe', this.foe]]) {
      const s = this.status(c);
      if (s.burn > 0 && c.hp > 0) {
        s.burn--;
        const d = Math.max(1, Math.round(stats(c).hp * 0.07));
        c.hp = Math.max(0, c.hp - d);
        this.floatText(side, '-' + d + ' 🔥', '#ff8a3a');
        this.msg(`${cName(c)} is hurt by its burn!`);
        await this.sleep(800);
      }
    }
    if (await this.checkFaints()) return;
    this.msg(`What will ${cName(this.me)} do?`);
    this.busy = false; this.renderButtons();
  },

  aiPick(foe, me) {
    const moves = movesOf(foe);
    const fs = stats(foe);
    let best = moves[0], bestScore = -1;
    for (const m of moves) {
      const M = MOVES[m];
      let sc;
      if (M.fx === 'heal') sc = foe.hp / fs.hp < 0.4 ? 120 : 0;
      else if (!M.pow) sc = Math.random() < 0.25 ? 45 : 5;
      else sc = M.pow * typeMult(M.el, SPECIES[me.sp].el) * (M.el === SPECIES[foe.sp].el ? 1.2 : 1) * (M.acc / 100);
      sc *= 0.75 + Math.random() * 0.5;
      if (sc > bestScore) { bestScore = sc; best = m; }
    }
    return best;
  },

  stageMult(n) { return n >= 0 ? 1 + n * 0.25 : 1 / (1 - n * 0.25); },

  async doMove(side, actor, target, mk) {
    const M = MOVES[mk];
    const tside = side === 'me' ? 'foe' : 'me';
    const v = this.view[side];
    this.msg(`${cName(actor)} used ${M.name}!`);
    // lunge
    const dir = side === 'me' ? 1 : -1;
    await this.tween(v, 'dx', 40 * dir, 0.12);
    this.tween(v, 'dx', 0, 0.25);
    if (Math.random() * 100 > M.acc) { await this.sleep(400); this.floatText(tside, 'Miss!', '#fff'); this.msg(`${cName(actor)} missed!`); await this.sleep(800); return; }
    const as = this.status(actor), ts = this.status(target);
    if (!M.pow) {
      this.sparkle(side === 'me' ? this.pos('me') : this.pos('foe'), ELEMENTS[M.el].col);
      if (M.fx === 'heal') {
        const mh = stats(actor).hp, amt = Math.round(mh * 0.35);
        actor.hp = Math.min(mh, actor.hp + amt);
        this.floatText(side, '+' + amt, '#7aff8a');
        this.msg(`${cName(actor)} feels refreshed!`);
      } else if (M.fx === 'buff') { as.atk = Math.min(3, as.atk + 1); this.floatText(side, 'ATK ▲', '#ffcf3a'); this.msg(`${cName(actor)}'s attack rose!`); }
      else if (M.fx === 'guard') { as.def = Math.min(3, as.def + 1); this.floatText(side, 'DEF ▲', '#8ad8ff'); this.msg(`${cName(actor)}'s defense rose!`); }
      else if (M.fx === 'weaken') { ts.def = Math.max(-3, ts.def - 1); this.floatText(tside, 'DEF ▼', '#c89aff'); this.msg(`${cName(target)}'s defense fell!`); }
      sfx('open');
      await this.sleep(900);
      return;
    }
    // projectile
    await this.projectile(side, M.el);
    const A = stats(actor).atk * this.stageMult(as.atk), D = stats(target).def * this.stageMult(ts.def);
    const tm = typeMult(M.el, SPECIES[target.sp].el);
    const stab = M.el === SPECIES[actor.sp].el ? 1.2 : 1;
    const crit = Math.random() < 0.06 ? 1.5 : 1;
    let dmg = (M.pow * (A / D) * 0.45 + 3) * tm * stab * crit * (0.88 + Math.random() * 0.12);
    dmg = Math.max(1, Math.round(dmg));
    target.hp = Math.max(0, target.hp - dmg);
    const tv = this.view[tside];
    tv.flash = 1; tv.shake = 1;
    this.shake = tm > 1 ? 10 : 5;
    sfx('hit');
    this.floatText(tside, '-' + dmg + (crit > 1 ? '!' : ''), tm > 1 ? '#ffe14a' : '#fff', tm > 1 ? 34 : 26);
    await this.sleep(450);
    if (crit > 1) { this.msg('A critical hit!'); await this.sleep(650); }
    if (tm > 1) { this.msg("It's super effective!"); await this.sleep(750); }
    else if (tm < 1) { this.msg("It's not very effective…"); await this.sleep(750); }
    if (M.fx === 'drain' && actor.hp > 0) {
      const h = Math.round(dmg * 0.5); actor.hp = Math.min(stats(actor).hp, actor.hp + h);
      this.floatText(side, '+' + h, '#7aff8a'); await this.sleep(500);
    }
    if (M.fx === 'burn' && target.hp > 0 && Math.random() < 0.35 && !ts.burn) { ts.burn = 3; this.msg(`${cName(target)} was burned!`); await this.sleep(800); }
    if (M.fx === 'stun' && target.hp > 0 && Math.random() < 0.3) { ts.stun = 1; this.msg(`${cName(target)} is stunned!`); await this.sleep(800); }
    await this.sleep(250);
  },

  async checkFaints() {
    if (this.foe.hp <= 0) {
      const foe = this.foe;
      this.msg(`${this.cfg.kind === 'wild' ? 'The wild ' : ''}${cName(foe)} fainted!`);
      await this.tween(this.view.foe, 'alpha', 0, 0.5);
      await this.sleep(300);
      await this.giveXp(foe);
      if (this.fi < this.foes.length - 1) {
        this.fi++;
        this.view.foe = this.freshView(this.foe);
        this.view.foe.dx = 400;
        this.msg(`${this.cfg.rival.name} sends out ${cName(this.foe)}!`);
        await this.tween(this.view.foe, 'dx', 0, 0.35);
        await this.sleep(500);
        this.msg(`What will ${cName(this.me)} do?`);
        this.busy = false; this.renderButtons();
        return true;
      }
      // victory
      const lvSum = this.foes.reduce((a, c) => a + c.lv, 0);
      let reward = '';
      if (this.cfg.kind === 'wild') {
        const coins = 6 + lvSum * 3; S.coins += coins;
        reward = `+🪙 ${coins}`;
        if (Math.random() < 0.3) { S.cells++; reward += ' · +⚡ 1 Spark Cell'; }
      }
      bump('wins');
      this.msg(`You won! ${reward}`);
      sfx('coin');
      await this.sleep(1400);
      this.end({ won: true });
      return true;
    }
    if (this.me.hp <= 0) {
      this.msg(`${cName(this.me)} fainted!`);
      await this.tween(this.view.me, 'alpha', 0, 0.5);
      await this.sleep(500);
      if (S.team.some(c => c.hp > 0)) {
        this.chooseSwap(true);
        return true;
      }
      this.msg('All your critters are worn out…');
      await this.sleep(1500);
      this.end({ lost: true });
      return true;
    }
    return false;
  },

  async giveXp(foe) {
    let base = Math.round(foe.lv * 9 * (foe.stage === 2 ? 1.3 : 1) * (this.cfg.kind === 'rival' ? 1.5 : 1) * (S.upg.tent >= 3 ? 1.15 : 1));
    for (const c of S.team) {
      if (c.hp <= 0 || c.id === foe.id) continue;
      const full = this.used.has(c.id);
      const gain = full ? base : Math.round(base * 0.5);
      const ups = addXp(c, gain);
      if (c === this.me) { this.msg(`${cName(c)} gained ${gain} XP!`); await this.sleep(800); }
      for (const u of ups) {
        sfx('level');
        this.floatText('me', 'LEVEL UP!', '#ffe14a', 30);
        this.msg(`${cName(c)} grew to level ${u.lv}!`);
        await this.sleep(1000);
        for (const m of u.learned) { this.msg(`${cName(c)} learned ${MOVES[m].name}!`); await this.sleep(1000); }
      }
    }
  },

  chooseSwap(forced) {
    if (!forced && this.busy) return;
    const ov = document.createElement('div');
    ov.style.cssText = 'position:absolute;inset:0;background:rgba(0,20,20,.6);display:flex;align-items:flex-end;justify-content:center;z-index:5';
    const sh = document.createElement('div');
    sh.style.cssText = 'background:#fff8ea;color:#2a2a2a;border-radius:20px 20px 0 0;padding:14px;width:min(100%,560px);padding-bottom:calc(env(safe-area-inset-bottom) + 14px)';
    sh.innerHTML = `<div class="nm" style="margin-bottom:8px">${forced ? 'Choose your next critter' : 'Swap to…'}</div>`;
    const list = document.createElement('div'); list.className = 'list';
    S.team.forEach((c, i) => {
      if (i === this.mi || c.hp <= 0) return;
      const card = critterCard(c, async () => {
        ov.remove();
        if (forced) { await this.doSwap(i); this.msg(`What will ${cName(this.me)} do?`); this.busy = false; this.renderButtons(); }
        else this.turn({ type: 'swap', to: i });
      });
      list.appendChild(card);
    });
    sh.appendChild(list);
    if (!forced) { const x = document.createElement('button'); x.className = 'btn teal small'; x.style.marginTop = '10px'; x.textContent = 'Cancel'; x.onclick = () => ov.remove(); sh.appendChild(x); }
    ov.appendChild(sh);
    document.getElementById('battle').appendChild(ov);
  },
  async doSwap(i) {
    if (this.me.hp > 0) { this.msg(`Come back, ${cName(this.me)}!`); await this.tween(this.view.me, 'dx', -400, 0.3); }
    this.mi = i; this.used.add(this.me.id);
    this.view.me = this.freshView(this.me); this.view.me.dx = -400;
    this.msg(`Go, ${cName(this.me)}!`);
    await this.tween(this.view.me, 'dx', 0, 0.35);
    await this.sleep(400);
  },

  async run() {
    if (this.busy) return;
    if (this.cfg.kind === 'rival') {
      if (!confirm('Give up this arena battle?')) return;
      this.end({ fled: true });
      return;
    }
    this.busy = true; this.renderButtons();
    this.msg('You got away safely!');
    await this.tween(this.view.me, 'dx', -400, 0.4);
    this.end({ fled: true });
  },

  async throwOrb() {
    if (this.busy || S.orbs < 1 || this.cfg.kind !== 'wild') return;
    this.busy = true; this.renderButtons();
    S.orbs--;
    const foe = this.foe;
    const st = stats(foe);
    const hpFrac = foe.hp / st.hp;
    const s = this.status(foe);
    let chance = (0.25 + (1 - hpFrac) * 0.6) * (foe.stage === 2 ? 0.7 : 1) * (s.stun ? 1.25 : 1) * (s.burn ? 1.1 : 1);
    chance = Math.min(0.95, chance);
    this.msg('You threw a Snare Orb!');
    const from = this.pos('me'), to = this.pos('foe');
    this.orb = { x: from[0], y: from[1] - 60, wob: 0, open: 0 };
    await new Promise(res => {
      const t0 = performance.now();
      const step = () => {
        const k = Math.min(1, (performance.now() - t0) / 600);
        this.orb.x = from[0] + (to[0] - from[0]) * k;
        this.orb.y = (from[1] - 60) + (to[1] - 50 - from[1] + 60) * k - Math.sin(k * Math.PI) * 160;
        if (k < 1) requestAnimationFrame(step); else res();
      };
      step();
    });
    this.orb.open = 1;
    this.sparkle(to, '#7aff8a');
    await this.tween(this.view.foe, 'scale', 0.05, 0.35);
    this.view.foe.alpha = 0;
    this.orb.open = 0;
    await this.tween(this.orb, 'y', to[1] - 16, 0.3);
    let ok = true;
    const per = Math.pow(chance, 1 / 3);
    for (let i = 0; i < 3; i++) {
      await this.sleep(350);
      this.orb.wob = 1;
      sfx('open');
      await this.sleep(350);
      this.orb.wob = 0;
      if (Math.random() > per) { ok = false; break; }
    }
    if (ok) {
      this.orb.done = true;
      sfx('catch');
      this.sparkle([this.orb.x, this.orb.y], '#ffe14a', 30);
      this.msg(`Gotcha! ${cName(foe)} was caught!`);
      const isNew = !S.caught[foe.sp];
      S.caught[foe.sp] = 1; S.seen[foe.sp] = 1;
      S.flags.caught = 1;
      bump('caught');
      foe.hp = stats(foe).hp;
      this.st.delete(foe.id);
      let where;
      if (S.team.length < 3) { S.team.push(foe); where = 'joined your team'; } else { S.box.unshift(foe); where = 'was sent to the critter pen'; }
      await this.sleep(1300);
      this.msg(`${cName(foe)} ${where}!${isNew ? ' 📖 New Dex entry!' : ''}`);
      await this.giveXp(foe);
      await this.sleep(700);
      this.orb = null;
      this.end({ caught: true });
      return;
    }
    // break free
    this.orb = null;
    this.view.foe.alpha = 1;
    sfx('fail');
    this.sparkle(to, '#ffffff');
    await this.tween(this.view.foe, 'scale', 1, 0.25);
    this.msg(['Oh no! It broke free!', 'Argh! Almost had it!', 'So close!'][Math.floor(Math.random() * 3)]);
    await this.sleep(900);
    // foe gets a free attack
    await this.doMove('foe', foe, this.me, this.aiPick(foe, this.me));
    if (await this.checkFaints()) return;
    this.msg(`What will ${cName(this.me)} do?`);
    this.busy = false; this.renderButtons();
  },

  // ----- visuals -----
  pos(side) {
    const W = this.W, H = this.H;
    const land = W > H;
    if (side === 'me') return [land ? W * 0.28 : W * 0.3, land ? H * 0.68 : H * 0.6];
    return [land ? W * 0.7 : W * 0.7, land ? H * 0.46 : H * 0.38];
  },
  floatText(side, text, col, size) {
    const [x, y] = this.pos(side);
    this.fx.push({ kind: 'text', x: x + (Math.random() - 0.5) * 30, y: y - 120, text, col, size: size || 24, t: 0, life: 1.1 });
  },
  sparkle(p, col, n) {
    for (let i = 0; i < (n || 16); i++) {
      const a = Math.random() * Math.PI * 2, s = 60 + Math.random() * 160;
      this.fx.push({ kind: 'p', x: p[0], y: p[1] - 50, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, col, r: 3 + Math.random() * 4, t: 0, life: 0.6 + Math.random() * 0.4 });
    }
  },
  projectile(side, el) {
    const from = this.pos(side), to = this.pos(side === 'me' ? 'foe' : 'me');
    const col = ELEMENTS[el].col;
    return new Promise(res => {
      const p = { kind: 'proj', x: from[0], y: from[1] - 50, el, col, t: 0, life: 99 };
      this.fx.push(p);
      const t0 = performance.now();
      const step = () => {
        const k = Math.min(1, (performance.now() - t0) / 380);
        p.x = from[0] + (to[0] - from[0]) * k;
        p.y = from[1] - 50 + (to[1] - from[1]) * k - Math.sin(k * Math.PI) * 50;
        if (Math.random() < 0.9) this.fx.push({ kind: 'p', x: p.x, y: p.y, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60, col, r: 3 + Math.random() * 4, t: 0, life: 0.4 });
        if (k < 1) requestAnimationFrame(step);
        else { p.life = 0; this.sparkle([to[0], to[1] + 10], col, 22); res(); }
      };
      step();
    });
  },

  frame(dt) {
    this.t += dt;
    const ctx = this.ctx, W = this.W, H = this.H;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const z = this.cfg.zone;
    let sx = 0, sy = 0;
    if (this.shake > 0) { sx = (Math.random() - 0.5) * this.shake; sy = (Math.random() - 0.5) * this.shake; this.shake *= 0.85; if (this.shake < 0.3) this.shake = 0; }
    ctx.save();
    ctx.translate(sx, sy);
    // backdrop
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, z.sky[0]); g.addColorStop(0.55, z.sky[1]); g.addColorStop(0.56, tint(z.ground, 0.15)); g.addColorStop(1, tint(z.ground, -0.25));
    ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
    // distant hills / trees
    ctx.fillStyle = rgba(z.accent, 0.35);
    for (let i = 0; i < 9; i++) {
      const x = (i / 8) * W, r = 60 + (i * 37 % 50);
      ctx.beginPath(); ctx.arc(x, H * 0.56, r, Math.PI, 0); ctx.fill();
    }
    ctx.fillStyle = rgba(tint(z.ground, -0.3), 0.5);
    for (let i = 0; i < 14; i++) {
      const x = ((i * 97) % 100) / 100 * W, h = 60 + (i * 53 % 70);
      ctx.beginPath(); ctx.moveTo(x - 18, H * 0.56); ctx.lineTo(x, H * 0.56 - h); ctx.lineTo(x + 18, H * 0.56); ctx.fill();
    }
    if (this.cfg.kind === 'rival') { // arena stands
      ctx.fillStyle = 'rgba(120,40,30,.55)'; ctx.fillRect(0, H * 0.5, W, H * 0.06);
      for (let i = 0; i < 40; i++) { ctx.fillStyle = ['#ffcf3a', '#ff6a4a', '#4ab0ff', '#fff'][i % 4]; ctx.beginPath(); ctx.arc((i + 0.5) * W / 40, H * 0.515 + Math.sin(this.t * 6 + i) * 2, 5, 0, 7); ctx.fill(); }
    }
    // light rays
    const lg = ctx.createLinearGradient(W, 0, W * 0.3, H * 0.6);
    lg.addColorStop(0, 'rgba(255,255,230,.3)'); lg.addColorStop(1, 'rgba(255,255,230,0)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);

    const scaleBase = Math.min(W / 420, H / 640) * 1.15;
    // platforms
    for (const side of ['foe', 'me']) {
      const [x, y] = this.pos(side);
      const r = (side === 'me' ? 120 : 95) * scaleBase;
      const pg = ctx.createRadialGradient(x, y, 5, x, y, r);
      pg.addColorStop(0, rgba(tint(z.ground, 0.3), 0.9)); pg.addColorStop(1, rgba(tint(z.ground, -0.1), 0.0));
      ctx.fillStyle = pg; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, 7); ctx.fill();
    }
    // critters
    const drawSide = (side) => {
      const c = side === 'me' ? this.me : this.foe;
      const v = this.view[side];
      if (!c || v.alpha <= 0.01) return;
      let [x, y] = this.pos(side);
      x += v.dx; y += v.dy;
      if (v.shake > 0) { x += Math.sin(this.t * 80) * 6 * v.shake; v.shake = Math.max(0, v.shake - dt * 3); }
      const s = (side === 'me' ? 1.25 : 1.0) * scaleBase * v.scale;
      drawCritter(ctx, c.sp, x, y, { s, flip: side === 'foe', t: this.t + (side === 'me' ? 0 : 1.3), stage: c.stage, flash: v.flash, alpha: v.alpha });
      v.flash = Math.max(0, v.flash - dt * 4);
    };
    drawSide('foe'); drawSide('me');
    // orb
    if (this.orb) this.drawOrb(ctx, this.orb);
    // fx
    for (const f of this.fx) {
      f.t += dt;
      if (f.kind === 'p') {
        f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 200 * dt;
        ctx.globalAlpha = Math.max(0, 1 - f.t / f.life);
        ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill();
      } else if (f.kind === 'proj') {
        ctx.save(); ctx.shadowColor = f.col; ctx.shadowBlur = 20;
        ball(ctx, f.x, f.y, 14, 14, f.col);
        ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(ELEMENTS[f.el].icon, f.x, f.y + 6);
        ctx.restore();
      } else if (f.kind === 'text') {
        const k = f.t / f.life;
        ctx.globalAlpha = Math.max(0, 1 - k * k);
        ctx.font = `700 ${f.size}px Fredoka, sans-serif`; ctx.textAlign = 'center';
        ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.55)';
        ctx.strokeText(f.text, f.x, f.y - k * 50);
        ctx.fillStyle = f.col; ctx.fillText(f.text, f.x, f.y - k * 50);
      }
      ctx.globalAlpha = 1;
    }
    this.fx = this.fx.filter(f => f.t < f.life);
    ctx.restore();
    // HP cards
    this.hpCard(ctx, 'foe');
    this.hpCard(ctx, 'me');
    // rival badge
    if (this.cfg.kind === 'rival') {
      const left = this.foes.length - this.fi;
      ctx.fillStyle = 'rgba(0,0,0,.35)'; roundRect(ctx, W - 118, 12 + this.safeTop(), 106, 26, 13); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '600 13px Fredoka, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`${this.cfg.rival.name}: ${'●'.repeat(left)}${'○'.repeat(this.fi)}`, W - 65, 30 + this.safeTop());
    }
  },
  safeTop() { return 6; },
  hpCard(ctx, side) {
    const c = side === 'me' ? this.me : this.foe;
    const v = this.view[side];
    if (!c) return;
    const mh = stats(c).hp;
    v.hpShown += (c.hp - v.hpShown) * 0.12;
    const W = this.W;
    const w = Math.min(230, W * 0.56), h = 58;
    const land = this.W > this.H;
    let x, y;
    if (side === 'foe') { x = 12; y = 14 + this.safeTop() + (this.cfg.kind === 'rival' && !land ? 30 : 0); }
    else { x = W - w - 12; const bui = document.getElementById('bui'); y = this.H - bui.offsetHeight - h - 10; }
    ctx.save();
    ctx.globalAlpha = v.alpha > 0.05 ? 1 : 0.5;
    ctx.fillStyle = 'rgba(255,248,234,.95)'; roundRect(ctx, x, y, w, h, 14); ctx.fill();
    ctx.fillStyle = ELEMENTS[SPECIES[c.sp].el].col; roundRect(ctx, x, y, 8, h, 4); ctx.fill();
    ctx.fillStyle = '#1f3a40'; ctx.font = '700 15px Fredoka, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(cName(c), x + 16, y + 21);
    ctx.textAlign = 'right'; ctx.font = '600 13px Fredoka, sans-serif';
    ctx.fillText(`${ELEMENTS[SPECIES[c.sp].el].icon} Lv ${c.lv}`, x + w - 10, y + 21);
    const s = this.status(c);
    let tags = '';
    if (s.burn) tags += '🔥'; if (s.stun) tags += '💫'; if (s.atk > 0) tags += '⚔️'; if (s.def > 0) tags += '🛡️'; if (s.def < 0) tags += '💔';
    if (c.pw) tags += ` ⚡${c.pw}`;
    ctx.textAlign = 'left'; ctx.font = '12px Fredoka, sans-serif'; ctx.fillStyle = '#4a6a70';
    ctx.fillText(tags, x + 16, y + 51);
    const bx = x + 16, by = y + 29, bw = w - 28;
    ctx.fillStyle = '#e0d6c4'; roundRect(ctx, bx, by, bw, 9, 4.5); ctx.fill();
    const f = Math.max(0, v.hpShown / mh);
    ctx.fillStyle = f > 0.5 ? '#4ad86a' : f > 0.22 ? '#ffc23a' : '#ff5a4a';
    if (f > 0) { roundRect(ctx, bx, by, Math.max(9, bw * f), 9, 4.5); ctx.fill(); }
    if (side === 'me') {
      ctx.textAlign = 'right'; ctx.fillStyle = '#4a6a70'; ctx.font = '600 12px Fredoka, sans-serif';
      ctx.fillText(`${Math.ceil(c.hp)}/${mh}`, x + w - 10, y + 51);
    }
    ctx.restore();
  },
  drawOrb(ctx, o) {
    if (o.done) { ctx.save(); ctx.shadowColor = '#ffe14a'; ctx.shadowBlur = 30; }
    const wob = o.wob ? Math.sin(performance.now() / 50) * 0.4 : 0;
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(wob);
    ball(ctx, 0, 0, 16, 16, '#4ad86a');
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#1a3a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
    if (o.done) ctx.restore();
    if (o.open) {
      ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#aaffc0';
      ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x - 50, o.y - 90); ctx.lineTo(o.x + 50, o.y - 90); ctx.fill(); ctx.restore();
    }
  },
};
