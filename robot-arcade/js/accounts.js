/* Robot Code Arcade - players, passwords, progress files and the teacher area.
   Everything stays in this browser (localStorage). A progress file carries a player
   to another computer, or brings back progress that went missing. */
(function () {
  'use strict';
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* storage blocked */ } }
  };
  // one-way scramble for passwords (same idea as Bot Assembly Shop); not bank-grade, fine for a classroom
  function scramble(str) {
    let a = 0xdeadbeef ^ str.length, b = 0x41c6ce57 ^ str.length;
    for (let r = 0; r < 600; r++) for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i) + r; a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677);
      a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    }
    return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0');
  }
  const TEACHER_HASH = '4af40c36b01d7aaf';
  // the game keys that belong to a player
  const KEYS = ['code.claw', 'code.crane', 'code.rover', 'claw.shelf', 'crane.progress', 'crane.mission', 'rover.progress', 'rover.mission', 'pirate.used', 'code.impossible', 'impossible.progress', 'impossible.mission', 'claw.teleports'];
  const idOf = name => String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const newSalt = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

  const Accounts = {
    all() { return LS.get('ra.accounts', {}); },
    save(a) { LS.set('ra.accounts', a); },
    list() { const a = this.all(); return Object.keys(a).map(id => Object.assign({ id }, a[id])).sort((x, y) => x.name.localeCompare(y.name)); },
    get(id) { return this.all()[id] || null; },
    create(name, pw) {
      name = String(name).trim().replace(/\s+/g, ' ');
      const id = idOf(name);
      if (name.length < 2 || !id) return 'Pick a name with at least 2 letters or numbers.';
      if (String(pw).length < 3) return 'Your password needs at least 3 characters.';
      const a = this.all();
      if (a[id]) return 'Someone on this computer already has that name. Pick another, or sign in.';
      const salt = newSalt();
      const first = !Object.keys(a).length;
      a[id] = { name, salt, hash: scramble(salt + '|' + pw), created: Date.now(), last: Date.now() };
      this.save(a);
      if (first) { // progress made before sign-in existed moves into the first player
        KEYS.forEach(k => { const v = LS.get('ra.' + k, null); if (v != null) { LS.set(dataKey(id, k), v); LS.del('ra.' + k); } });
      }
      return id;
    },
    check(id, pw) { const p = this.get(id); return !!p && scramble(p.salt + '|' + pw) === p.hash; },
    setPassword(id, pw) {
      if (String(pw).length < 3) return false;
      const a = this.all(); if (!a[id]) return false;
      a[id].salt = newSalt(); a[id].hash = scramble(a[id].salt + '|' + pw); this.save(a); return true;
    },
    touch(id) { const a = this.all(); if (a[id]) { a[id].last = Date.now(); this.save(a); } },
    remove(id) { const a = this.all(); delete a[id]; this.save(a); KEYS.forEach(k => LS.del(dataKey(id, k))); },
    data(id) { const d = {}; KEYS.forEach(k => { const v = LS.get(dataKey(id, k), null); if (v != null) d[k] = v; }); return d; },
    summary(id) {
      const d = this.data(id);
      const sum = o => Object.values(o || {}).reduce((s, v) => s + (Number(v) || 0), 0);
      const golden = (window.PRIZES || []).filter(p => p.rarity === 'golden').map(p => p.name);
      const goldHave = golden.filter(n => (d['claw.shelf'] || {})[n]).length;
      return {
        goldHave, goldNeed: golden.length,
        pirate: d['pirate.used'] ? 'used' : golden.length && goldHave >= golden.length ? 'ready' : 'locked',
        pirateUsed: d['pirate.used'] || null,
        // only prizes still in the prize list count
        prizes: Object.keys(d['claw.shelf'] || {}).filter(n => !window.PRIZES || window.PRIZES.some(p => p.name === n)).length,
        craneStars: sum(d['crane.progress']), craneDone: Object.keys(d['crane.progress'] || {}).length,
        roverStars: sum(d['rover.progress']), roverDone: Object.keys(d['rover.progress'] || {}).length
      };
    }
  };
  function dataKey(id, k) { return 'ra.u.' + id + '.' + k; }

  /* ---- who is signed in (this tab, until sign out or the browser closes) ---- */
  const Session = {
    get() { try { const id = sessionStorage.getItem('ra.user'); return id && Accounts.get(id) ? id : null; } catch (e) { return null; } },
    set(id) { try { sessionStorage.setItem('ra.user', id); } catch (e) { /* blocked */ } Accounts.touch(id); },
    clear() { try { sessionStorage.removeItem('ra.user'); } catch (e) { /* blocked */ } }
  };

  /* ---- progress files ---- */
  const MAGIC = 'RCA1.';
  const b64 = s => btoa(unescape(encodeURIComponent(s)));
  const unb64 = s => decodeURIComponent(escape(atob(s)));
  function packSave(id) {
    const p = Accounts.get(id);
    const body = { v: 1, name: p.name, salt: p.salt, hash: p.hash, savedAt: Date.now(), data: Accounts.data(id) };
    body.sig = scramble('rca|' + p.name + '|' + JSON.stringify(body.data));
    return MAGIC + b64(JSON.stringify(body));
  }
  function fileText(id) {
    const p = Accounts.get(id);
    return 'Robot Code Arcade progress file\r\nPlayer: ' + p.name + '\r\nSaved: ' + new Date().toLocaleString() +
      '\r\n\r\nTo use it: open the Robot Code Arcade, choose "Load my progress file" and pick this file. You will need this player\'s password.\r\n\r\n' +
      packSave(id) + '\r\n';
  }
  function readSave(text) {
    const m = String(text).match(/RCA1\.([A-Za-z0-9+/=]+)/);
    if (!m) return null;
    try {
      const o = JSON.parse(unb64(m[1]));
      if (!o || o.v !== 1 || !o.name || !o.salt || !o.hash || typeof o.data !== 'object') return null;
      if (o.sig !== scramble('rca|' + o.name + '|' + JSON.stringify(o.data))) return { broken: true };
      return o;
    } catch (e) { return null; }
  }
  // bring a file's progress in: nothing already here is lost, the best of both is kept
  function mergeIn(o, opts) {
    opts = opts || {};
    const id = idOf(o.name);
    const a = Accounts.all();
    if (!a[id]) a[id] = { name: o.name, salt: o.salt, hash: o.hash, created: Date.now(), last: Date.now() };
    else if (opts.takePassword) { a[id].salt = o.salt; a[id].hash = o.hash; }
    Accounts.save(a);
    const d = o.data || {};
    const maxMerge = (k) => {
      const here = LS.get(dataKey(id, k), {}) || {}, there = d[k] || {};
      Object.keys(there).forEach(n => { here[n] = Math.max(Number(here[n]) || 0, Number(there[n]) || 0); });
      LS.set(dataKey(id, k), here);
    };
    ['claw.shelf', 'crane.progress', 'rover.progress', 'impossible.progress'].forEach(k => { if (d[k]) maxMerge(k); });
    ['crane.mission', 'rover.mission', 'impossible.mission', 'claw.teleports'].forEach(k => {
      if (d[k] == null) return;
      const here = LS.get(dataKey(id, k), null);
      LS.set(dataKey(id, k), here == null ? d[k] : Math.max(here, d[k]));
    });
    // a Pirate Token that was used stays used
    if (d['pirate.used'] && !LS.get(dataKey(id, 'pirate.used'), null)) LS.set(dataKey(id, 'pirate.used'), d['pirate.used']);
    ['code.claw', 'code.crane', 'code.rover', 'code.impossible'].forEach(k => {
      if (d[k] == null) return;
      const here = LS.get(dataKey(id, k), null);
      if (here == null || !String(here).trim()) LS.set(dataKey(id, k), d[k]);
    });
    return id;
  }
  function download(id) {
    const p = Accounts.get(id);
    const blob = new Blob([fileText(id)], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'robot-arcade-' + idOf(p.name) + '.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  window.RAAccounts = {
    Accounts, Session, KEYS, dataKey, scramble, readSave, mergeIn, download, fileText,
    isTeacher: pw => scramble('teacher|' + String(pw).trim()) === TEACHER_HASH,
    // game pages call this: no player signed in -> back to the arcade to sign in
    requireUser() {
      const id = Session.get();
      if (!id) { location.replace('index.html?next=' + encodeURIComponent(location.pathname.split('/').pop() || '')); return null; }
      return id;
    }
  };
})();
