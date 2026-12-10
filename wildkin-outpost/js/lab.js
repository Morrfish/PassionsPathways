// Wildkin Outpost: the Charge Lab (power-up pod minigame + evolution)
'use strict';

const Lab = {
  sel: null, raf: 0, mode: 'idle', needle: 0, nDir: 1, zone: null, t: 0, flash: 0, evo: 0,

  open() {
    const all = allCritters();
    if (!this.sel || !all.includes(this.sel)) this.sel = all[0];
    this.mode = 'idle';
    openModal('Charge Lab', (b) => this.build(b), () => this.stop());
  },
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; },

  build(b) {
    const c = this.sel, sp = SPECIES[c.sp];
    const chips = el('div', { cls: 'chips' });
    for (const k of allCritters()) {
      const ch = el('div', { cls: 'cchip' + (k === c ? ' sel' : '') });
      ch.appendChild(critterThumb(k.sp, k.stage, 64));
      ch.appendChild(el('div', null, `⚡${k.pw} · Lv${k.lv}`));
      ch.onclick = () => { if (this.mode === 'charging' || this.mode === 'evolving') return; this.sel = k; this.stop(); this.build(this.clear(b)); };
      chips.appendChild(ch);
    }
    b.appendChild(chips);
    const cv = el('canvas', { style: 'width:100%;border-radius:16px;display:block' });
    b.appendChild(cv);
    this.cv = cv;
    requestAnimationFrame(() => {
      const w = cv.clientWidth || 340, h = Math.round(w * 0.78);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px';
      this.cw = w; this.ch = h; this.dpr = dpr;
      this.stop(); this.loop();
    });
    cv.onclick = () => { if (this.mode === 'charging') this.stopNeedle(); };

    const info = el('div', { style: 'margin-top:10px' });
    const mp = maxPower();
    info.innerHTML = `<div class="row"><div class="grow"><div class="nm">${cName(c)} ${elTag(sp.el)}</div><div class="sub">Level ${c.lv} · Power ${c.pw}/${mp}</div></div></div><div class="hpbar pw"><i style="width:${c.pw / mp * 100}%"></i></div>`;
    b.appendChild(info);
    this.msgEl = el('div', { cls: 'note' }, 'Spend 1 ⚡ Spark Cell and 2 crops to charge. Tap STOP when the needle is in the green zone. Crops that match the critter\'s element make the green zone bigger.');
    b.appendChild(this.msgEl);

    const row = el('div', { cls: 'row', style: 'flex-wrap:wrap;gap:8px' });
    const crops = this.pickCrops(c);
    const canCharge = S.cells >= 1 && crops && c.pw < mp;
    const chargeBtn = el('button', { cls: 'btn green', style: 'flex:1' }, c.pw >= mp ? '⚡ Max power (upgrade lab)' : `⚡ Charge${crops ? ` (⚡1 + ${crops.map(k => CROPS[k].icon).join('')})` : ''}`);
    chargeBtn.disabled = !canCharge;
    chargeBtn.onclick = () => this.beginCharge(chargeBtn);
    row.appendChild(chargeBtn);
    this.stopBtn = el('button', { cls: 'btn red hide', style: 'flex:1;font-size:20px' }, 'STOP!');
    this.stopBtn.onclick = () => this.stopNeedle();
    row.appendChild(this.stopBtn);
    b.appendChild(row);
    if (!crops) b.appendChild(el('div', { cls: 'sub', style: 'margin-top:6px' }, 'You need 2 crops. Harvest your farm plots!'));
    else if (S.cells < 1) b.appendChild(el('div', { cls: 'sub', style: 'margin-top:6px' }, 'You need a Spark Cell. Win battles or buy one at the Supply Stall.'));

    // evolution
    if (sp.evo && c.stage === 1) {
      const ready = c.lv >= sp.evo.lv && c.pw >= sp.evo.pw;
      const ev = el('div', { cls: 'card', style: 'margin-top:12px' });
      const th = critterThumb(c.sp, 2, 70);
      if (!ready) th.style.filter = 'brightness(0) opacity(.35)';
      ev.appendChild(th);
      ev.appendChild(el('div', { cls: 'grow' }, `<div class="nm">🧬 Evolve into ${ready ? sp.evoName : '???'}</div><div class="sub">Needs level ${sp.evo.lv} ${c.lv >= sp.evo.lv ? '✅' : `(now ${c.lv})`} · power ${sp.evo.pw} ${c.pw >= sp.evo.pw ? '✅' : `(now ${c.pw})`}</div>`));
      const eb = el('button', { cls: 'btn small' }, 'Evolve!');
      eb.disabled = !ready;
      eb.onclick = () => this.evolve();
      ev.appendChild(eb);
      b.appendChild(ev);
    }
    // upgrade
    const L = S.upg.lab;
    if (L < UPGRADES.lab.max) {
      const cost = UPGRADES.lab.cost[L];
      const up = el('button', { cls: 'btn teal', style: 'width:100%;margin-top:12px' }, `🔧 Upgrade lab to level ${L + 1}: max power ${mp} → ${mp + 3} (🪙 ${cost})`);
      up.disabled = S.coins < cost;
      up.onclick = () => { S.coins -= cost; S.upg.lab++; save(); sfx('coin'); toast('🔧 Lab upgraded!'); this.stop(); this.build(this.clear(b)); updateHud(); };
      b.appendChild(up);
    } else b.appendChild(el('div', { cls: 'sub', style: 'margin-top:10px' }, 'Lab is fully upgraded.'));
  },
  clear(b) { b.innerHTML = ''; return b; },

  pickCrops(c) {
    const el0 = SPECIES[c.sp].el;
    const avail = [];
    const match = CROP_ORDER.filter(k => CROPS[k].el === el0);
    for (const k of match.concat(CROP_ORDER.filter(k => !match.includes(k)))) {
      for (let i = 0; i < (S.crops[k] || 0) && avail.length < 2; i++) avail.push(k);
    }
    return avail.length >= 2 ? avail : null;
  },

  beginCharge(btn) {
    const c = this.sel;
    const crops = this.pickCrops(c);
    if (!crops || S.cells < 1) return;
    S.cells--;
    for (const k of crops) S.crops[k]--;
    const matches = crops.filter(k => CROPS[k].el === SPECIES[c.sp].el).length;
    const gw = 0.1 + matches * 0.05;          // green half-width (fraction of meter)
    const center = 0.3 + Math.random() * 0.4;
    this.zone = { c: center, g: gw, y: gw + 0.1 };
    this.needle = 0; this.nDir = 1;
    this.speed = 1.1 + c.pw * 0.08;
    this.mode = 'charging';
    btn.classList.add('hide');
    this.stopBtn.classList.remove('hide');
    this.msgEl.textContent = matches ? `⭐ ${matches === 2 ? 'Both crops match' : 'One crop matches'}: bigger green zone! Tap STOP!` : 'Tap STOP when the needle is in the green!';
    sfx('charge');
    updateHud();
    save();
  },
  async stopNeedle() {
    if (this.mode !== 'charging') return;
    this.mode = 'result';
    this.stopBtn.disabled = true;
    const d = Math.abs(this.needle - this.zone.c);
    const c = this.sel;
    let gain = 0, txt;
    if (d <= this.zone.g * 0.35) { gain = 3; txt = '💥 PERFECT! +3 power!'; }
    else if (d <= this.zone.g) { gain = 2; txt = '✅ Great charge! +2 power!'; }
    else if (d <= this.zone.y) { gain = 1; txt = '👍 Okay charge. +1 power.'; }
    else { gain = 0; txt = '💨 Fizzle… no power this time. (The crops still gave a little XP.)'; addXp(c, 10); }
    gain = Math.min(gain, maxPower() - c.pw);
    const oldMax = stats(c).hp;
    c.pw += gain;
    if (gain) c.hp = Math.min(stats(c).hp, c.hp + stats(c).hp - oldMax);
    S.flags.charged = 1;
    bump('charged');
    this.flash = gain ? 1 : 0.3;
    this.result = { gain, t: 0 };
    sfx(gain ? 'level' : 'fail');
    this.msgEl.textContent = txt;
    save();
    await new Promise(r => setTimeout(r, 1700));
    if (this.cv && document.body.contains(this.cv)) { this.mode = 'idle'; this.stop(); this.build(this.clear(document.getElementById('sheetBody'))); }
  },

  async evolve() {
    const c = this.sel, sp = SPECIES[c.sp];
    this.mode = 'evolving'; this.evo = 0;
    this.msgEl.textContent = `What? ${sp.name} is evolving!`;
    sfx('evolve');
    const t0 = performance.now();
    await new Promise(res => {
      const step = () => {
        this.evo = Math.min(1, (performance.now() - t0) / 3200);
        if (this.evo < 1) requestAnimationFrame(step); else res();
      };
      step();
    });
    const oldMax = stats(c).hp;
    c.stage = 2;
    c.hp += stats(c).hp - oldMax;
    S.flags.evolved = 1;
    S.seen[c.sp] = 1;
    this.flash = 1;
    this.evo = 0;
    this.mode = 'evolved';
    sfx('catch');
    this.msgEl.innerHTML = `🎉 Congratulations! Your ${sp.name} evolved into <b>${sp.evoName}</b>!`;
    save();
    await new Promise(r => setTimeout(r, 2200));
    if (this.cv && document.body.contains(this.cv)) { this.mode = 'idle'; this.stop(); this.build(this.clear(document.getElementById('sheetBody'))); }
  },

  loop() {
    this.raf = requestAnimationFrame(() => this.loop());
    if (!this.cv || !document.body.contains(this.cv)) { this.stop(); return; }
    const dt = 1 / 60;
    this.t += dt;
    if (this.mode === 'charging') {
      this.needle += this.nDir * this.speed * dt;
      if (this.needle > 1) { this.needle = 1; this.nDir = -1; }
      if (this.needle < 0) { this.needle = 0; this.nDir = 1; }
    }
    this.draw();
  },

  draw() {
    const ctx = this.cv.getContext('2d');
    const W = this.cw, H = this.ch, t = this.t;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    // lab wall
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0f3a3a'); g.addColorStop(1, '#0a2226');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // wall panels
    ctx.strokeStyle = 'rgba(80,220,190,.12)'; ctx.lineWidth = 2;
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(i * W / 6, 0); ctx.lineTo(i * W / 6, H); ctx.stroke(); }
    // pod
    const px = W * 0.5, pw = W * 0.42, py = H * 0.08, ph = H * 0.82;
    // pod base & top
    ctx.fillStyle = '#7a3a5a'; roundRect(ctx, px - pw / 2 - 10, py + ph - 24, pw + 20, 34, 10); ctx.fill();
    ctx.fillStyle = '#9a4a72'; roundRect(ctx, px - pw / 2 - 10, py - 8, pw + 20, 30, 10); ctx.fill();
    // ceiling light
    const lg = ctx.createRadialGradient(px, py + 22, 4, px, py + 22, pw * 0.5);
    lg.addColorStop(0, 'rgba(255,255,255,.95)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(px, py + 26, pw * 0.42, 12, 0, 0, 7); ctx.fill();
    // glass interior
    const charging = this.mode === 'charging';
    const glow = charging ? 0.55 + 0.25 * Math.sin(t * 14) : 0.35;
    const ig = ctx.createLinearGradient(px - pw / 2, 0, px + pw / 2, 0);
    ig.addColorStop(0, `rgba(40,190,170,${glow})`); ig.addColorStop(0.5, `rgba(120,240,220,${glow * 0.6})`); ig.addColorStop(1, `rgba(30,150,140,${glow})`);
    ctx.fillStyle = ig; ctx.fillRect(px - pw / 2, py + 22, pw, ph - 46);
    // cables
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2;
    for (const k of [-0.25, 0.1]) { ctx.beginPath(); ctx.moveTo(px + pw * k, py + 22); ctx.quadraticCurveTo(px + pw * (k + 0.1), py + ph * 0.45, px + pw * (k + 0.25), py + 24); ctx.stroke(); }
    ctx.strokeStyle = '#c84a6a'; ctx.beginPath(); ctx.moveTo(px + pw * 0.3, py + 22); ctx.quadraticCurveTo(px + pw * 0.2, py + ph * 0.5, px + pw * 0.05, py + ph - 30); ctx.stroke();
    // critter inside
    const c = this.sel;
    if (c) {
      const fy = py + ph - 26;
      const s = Math.min(pw / 150, ph / 190) * 1.05;
      if (this.mode === 'evolving') {
        const e = this.evo;
        const swap = Math.sin(e * e * 40) > 0;
        drawCritter(ctx, c.sp, px, fy, { s, t, stage: swap && e > 0.3 ? 2 : 1, flash: 0.6 + e * 0.4 });
        ctx.fillStyle = `rgba(255,255,255,${e * 0.9})`; ctx.fillRect(px - pw / 2, py + 22, pw, ph - 46);
      } else {
        drawCritter(ctx, c.sp, px, fy, { s, t, stage: c.stage, flash: this.flash });
      }
      // power sparks while charging
      if (charging) {
        ctx.save(); ctx.strokeStyle = '#d8fff4'; ctx.shadowColor = '#2ad8a8'; ctx.shadowBlur = 12; ctx.lineWidth = 2.5;
        for (let i = 0; i < 3; i++) {
          if (Math.random() < 0.5) continue;
          let x = px + (Math.random() - 0.5) * pw * 0.8, y = py + 30;
          ctx.beginPath(); ctx.moveTo(x, y);
          for (let k = 0; k < 5; k++) { x += (Math.random() - 0.5) * 30; y += (ph - 80) / 6; ctx.lineTo(x, y); }
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    this.flash = Math.max(0, this.flash - 0.02);
    // glass frame + reflection
    ctx.strokeStyle = '#d86a9a'; ctx.lineWidth = 5;
    ctx.strokeRect(px - pw / 2, py + 22, pw, ph - 46);
    ctx.fillStyle = 'rgba(255,255,255,.1)';
    ctx.beginPath(); ctx.moveTo(px - pw * 0.4, py + 26); ctx.lineTo(px - pw * 0.28, py + 26); ctx.lineTo(px - pw * 0.42, py + ph - 26); ctx.lineTo(px - pw * 0.48, py + ph - 26); ctx.fill();

    // power readout panel (top-left)
    const bx = 10, by = 12, bw = W * 0.22, bh = H * 0.3;
    ctx.save(); ctx.shadowColor = '#3aff9a'; ctx.shadowBlur = 10;
    ctx.strokeStyle = '#3aff9a'; ctx.lineWidth = 3; roundRect(ctx, bx, by, bw, bh, 8); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(20,80,50,.5)'; roundRect(ctx, bx, by, bw, bh, 8); ctx.fill();
    ctx.fillStyle = '#9affc8'; ctx.font = `700 ${Math.round(bh * 0.16)}px Fredoka, sans-serif`; ctx.textAlign = 'left';
    ctx.fillText('POWER', bx + 8, by + bh * 0.24);
    ctx.fillStyle = '#eafff2'; ctx.font = `700 ${Math.round(bh * 0.6)}px Fredoka, sans-serif`;
    ctx.save(); ctx.shadowColor = '#3aff9a'; ctx.shadowBlur = 14;
    ctx.fillText(String(c ? c.pw : 0), bx + 8, by + bh * 0.86);
    ctx.restore();
    if (this.result && this.result.gain) {
      this.result.t += 1 / 60;
      const k = this.result.t;
      if (k < 1.6) { ctx.fillStyle = `rgba(255,240,120,${1 - k / 1.6})`; ctx.font = `700 ${Math.round(bh * 0.3)}px Fredoka, sans-serif`; ctx.fillText('+' + this.result.gain, bx + bw * 0.55, by + bh * 0.6 - k * 20); }
    }

    // meter (right side) like the green bars
    const mx = W - 44, my = H * 0.12, mh = H * 0.76, mw = 22;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; roundRect(ctx, mx - 6, my - 6, mw + 12, mh + 12, 8); ctx.fill();
    const segs = 18;
    for (let i = 0; i < segs; i++) {
      const f = 1 - (i + 0.5) / segs;
      let col = 'rgba(60,255,150,.18)';
      if (this.zone && (this.mode === 'charging' || this.mode === 'result')) {
        const d = Math.abs(f - this.zone.c);
        col = d <= this.zone.g ? (d <= this.zone.g * 0.35 ? '#eaffc0' : '#3aff8a') : d <= this.zone.y ? '#ffd23a' : 'rgba(255,90,90,.45)';
      } else if (c) {
        col = f <= c.pw / maxPower() ? '#3aff8a' : 'rgba(60,255,150,.18)';
      }
      ctx.fillStyle = col;
      ctx.fillRect(mx, my + i * mh / segs + 2, mw, mh / segs - 4);
    }
    if (this.mode === 'charging' || this.mode === 'result') {
      const ny = my + (1 - this.needle) * mh;
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.moveTo(mx - 14, ny - 8); ctx.lineTo(mx - 2, ny); ctx.lineTo(mx - 14, ny + 8); ctx.fill();
      ctx.fillRect(mx - 2, ny - 1.5, mw + 4, 3);
    }
    if (this.mode === 'charging') {
      ctx.fillStyle = '#fff'; ctx.font = '700 15px Fredoka, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('TAP TO STOP!', px, H - 6);
    }
  },
};
