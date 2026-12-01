/* Robot Code Arcade opening page: sign in, save/load progress files, teacher area. */
(function () {
  'use strict';
  const { Accounts, Session, readSave, mergeIn, download, isTeacher } = window.RAAccounts;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const box = $('#acct'), modal = $('#modal'), mbox = $('#modal .box'), fileIn = $('#fileIn');
  const TOTAL_PRIZES = 40, CRANE_MISSIONS = 9, ROVER_MISSIONS = 12;
  let view = 'pick', picked = null, teacherOpen = false;
  const next = new URLSearchParams(location.search).get('next');

  /* ---------- little helpers ---------- */
  let tt = 0;
  function toast(msg) { const t = $('#toast'); t.innerHTML = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2800); }
  function openModal(html, wide) { mbox.className = 'box' + (wide ? ' wide' : ''); mbox.innerHTML = html; modal.classList.add('on'); const f = mbox.querySelector('input,button'); if (f) f.focus(); return mbox; }
  function closeModal() { modal.classList.remove('on'); }
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  // ask for one line of text in a pop-up; cb(value) on OK
  function ask(o, cb) {
    const b = openModal(`<h2>${o.title}</h2><p style="color:var(--dim)">${o.text || ''}</p>
      <form id="askF" style="display:flex;flex-direction:column;gap:10px;text-align:left"><input id="askV" type="${o.type || 'text'}" maxlength="30" autocomplete="off" aria-label="${esc(o.label || o.title)}" style="background:#0a0c18;border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-size:16px">
      <div class="acts"><button class="acc" type="submit">${o.ok || 'OK'}</button><button type="button" id="askX">Cancel</button></div></form>`);
    b.querySelector('#askV').focus();
    b.querySelector('#askX').onclick = closeModal;
    b.querySelector('#askF').onsubmit = e => { e.preventDefault(); const v = b.querySelector('#askV').value; closeModal(); cb(v); };
  }

  /* ---------- the sign-in box ---------- */
  function render() {
    const me = Session.get();
    document.body.classList.toggle('locked', !me);
    if (me) return renderMe(me);
    const list = Accounts.list();
    if (view === 'new' || !list.length && view !== 'pw') {
      box.innerHTML = `<h2>${list.length ? 'New player' : '👋 Welcome! Make your player'}</h2>
        <p>Your name and password keep your prizes, stars and code safe.</p>
        <form id="newF">
          <label>Pick a name<input id="nName" maxlength="16" autocomplete="off" placeholder="Like RoboRosa7"></label>
          <label>Make a password<input id="nPw" type="password" maxlength="30" autocomplete="off"></label>
          <label>Type it again<input id="nPw2" type="password" maxlength="30" autocomplete="off"></label>
          <div class="msg" id="msg" role="alert"></div>
          <div class="row" style="margin-top:0"><button class="run" type="submit">Create player ▶</button>${list.length ? '<button type="button" id="back">← Back</button>' : ''}<button type="button" id="loadF">📂 Load my progress file</button></div>
        </form>
        <p class="note">Use a password just for this game, not one you use anywhere else. Forgot it later? Your teacher can reset it.</p>`;
      $('#nName').focus();
      if ($('#back')) $('#back').onclick = () => { view = 'pick'; render(); };
      $('#loadF').onclick = () => pickFile('student');
      $('#newF').onsubmit = e => {
        e.preventDefault();
        const pw = $('#nPw').value;
        if (pw !== $('#nPw2').value) { $('#msg').textContent = 'The two passwords do not match.'; return; }
        const r = Accounts.create($('#nName').value, pw);
        if (!Accounts.get(r)) { $('#msg').textContent = r; return; }
        signIn(r, true);
      };
      return;
    }
    if (view === 'pw' && picked && Accounts.get(picked)) {
      const p = Accounts.get(picked);
      box.innerHTML = `<h2>Hi, ${esc(p.name)}!</h2>
        <form id="pwF"><label>Password<input id="pw" type="password" maxlength="30" autocomplete="off"></label>
          <div class="msg" id="msg" role="alert"></div>
          <div class="row" style="margin-top:0"><button class="run" type="submit">Let's code ▶</button><button type="button" id="back">← Not me</button></div></form>
        <p class="note">Forgot your password? Ask your teacher to reset it. Your progress is safe.</p>`;
      $('#pw').focus();
      $('#back').onclick = () => { view = 'pick'; render(); };
      $('#pwF').onsubmit = e => {
        e.preventDefault();
        if (Accounts.check(picked, $('#pw').value)) signIn(picked);
        else { $('#msg').textContent = 'That is not the right password. Try again.'; $('#pw').value = ''; $('#pw').focus(); }
      };
      return;
    }
    box.innerHTML = `<h2>Who's playing?</h2><p>Sign in to save your prizes, stars and code.</p>
      <div class="players">${list.map(p => `<button type="button" data-id="${esc(p.id)}">👤 ${esc(p.name)}</button>`).join('')}</div>
      <div class="row"><button class="acc" type="button" id="newP">➕ New player</button><button type="button" id="loadF">📂 Load my progress file</button></div>
      <p class="note">New computer, or your progress is missing? Load the progress file you saved last time.</p>`;
    box.querySelectorAll('[data-id]').forEach(b => b.onclick = () => { picked = b.dataset.id; view = 'pw'; render(); });
    $('#newP').onclick = () => { view = 'new'; render(); };
    $('#loadF').onclick = () => pickFile('student');
  }
  function renderMe(me) {
    const p = Accounts.get(me), s = Accounts.summary(me);
    box.innerHTML = `<h2>👋 Hi, ${esc(p.name)}!</h2><p>Pick a game below. Your progress saves on this computer as you play.</p>
      <div class="stats"><span>🏆 ${s.prizes} / ${TOTAL_PRIZES} prizes</span><span>🏗️ ${s.craneStars} crane stars (${s.craneDone} / ${CRANE_MISSIONS} jobs)</span><span>🚀 ${s.roverStars} rover stars (${s.roverDone} / ${ROVER_MISSIONS} missions)</span></div>
      <div class="row"><button class="run" type="button" id="saveF">💾 Save my progress</button><button type="button" id="loadF">📂 Load a progress file</button><button type="button" id="chPw">🔑 Change password</button><button type="button" id="out">Sign out</button></div>
      <p class="save">💡 <b>Save your progress at the end of every class.</b> It downloads a small file. Keep it in your Google Drive or school folder. Next time, if anything is missing (or you're on a different computer), choose <b>Load a progress file</b> and pick it.</p>`;
    $('#saveF').onclick = () => { download(me); toast('💾 Saved! Look for <b>robot-arcade-' + esc(me) + '.txt</b> in your Downloads.'); };
    $('#loadF').onclick = () => pickFile('student');
    $('#out').onclick = () => { Session.clear(); view = 'pick'; render(); toast('Signed out. See you next time!'); };
    $('#chPw').onclick = () => ask({ title: 'Change my password', text: 'First, type your password now.', type: 'password', ok: 'Next' }, old => {
      if (!Accounts.check(me, old)) return toast('That is not your password.');
      ask({ title: 'New password', text: 'At least 3 characters.', type: 'password', ok: 'Change it' }, pw => {
        toast(Accounts.setPassword(me, pw) ? 'Password changed. Save your progress again so your file has the new one.' : 'Too short. Password not changed.');
      });
    });
  }
  function signIn(id, isNew) {
    Session.set(id); view = 'pick';
    if (next && /^(claw|crane|rover)\.html$/.test(next)) { location.href = next; return; }
    render();
    toast(isNew ? '🎉 Player made! Pick a game.' : '👋 Welcome back, ' + esc(Accounts.get(id).name) + '!');
  }
  // games are locked until someone signs in
  $('#games').addEventListener('click', e => {
    if (Session.get()) return;
    if (!e.target.closest('a.card')) return;
    e.preventDefault();
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast('Sign in first, so your progress is saved.');
  });

  /* ---------- progress files ---------- */
  let fileMode = 'student';
  function pickFile(mode) { fileMode = mode; fileIn.value = ''; fileIn.click(); }
  fileIn.addEventListener('change', () => {
    const f = fileIn.files && fileIn.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const o = readSave(r.result);
      if (!o) return toast('That is not a Robot Code Arcade progress file.');
      if (o.broken) return toast('This file was changed after it was saved, so it can\'t be loaded.');
      if (fileMode === 'teacher') return teacherImport(o);
      ask({ title: 'Load ' + esc(o.name) + '\'s progress', text: 'Type the password for <b>' + esc(o.name) + '</b>, the one you had when you saved this file. Nothing already on this computer gets erased; you keep the best of both.', type: 'password', ok: 'Load progress' }, pw => {
        if (window.RAAccounts.scramble(o.salt + '|' + pw) !== o.hash) return toast('That is not the right password for this file. Ask your teacher if you forgot it.');
        const id = mergeIn(o);
        Session.set(id); view = 'pick'; render();
        const s = Accounts.summary(id);
        toast('📂 Progress loaded: ' + s.prizes + ' prizes, ' + (s.craneStars + s.roverStars) + ' stars.');
      });
    };
    r.readAsText(f);
  });

  /* ---------- teacher area ---------- */
  $('#teacherBtn').onclick = () => {
    if (teacherOpen) return teacherPanel();
    ask({ title: '🍎 Teacher sign-in', text: 'Reset a forgotten password, load a student\'s file, or remove a player.', type: 'password', label: 'Teacher password', ok: 'Unlock' }, pw => {
      if (!isTeacher(pw)) return toast('That is not the teacher password.');
      teacherOpen = true; teacherPanel();
    });
  };
  function teacherPanel() {
    const list = Accounts.list();
    const rows = list.map(p => {
      const s = Accounts.summary(p.id);
      return `<tr><td><b>${esc(p.name)}</b></td><td>${s.prizes} prizes · ${s.craneStars + s.roverStars} stars</td><td>${new Date(p.last || p.created).toLocaleDateString()}</td>
        <td class="acts"><button data-reset="${esc(p.id)}">Reset password</button> <button data-save="${esc(p.id)}">💾 File</button> <button class="danger" data-del="${esc(p.id)}">Delete</button></td></tr>`;
    }).join('');
    const b = openModal(`<h2>🍎 Teacher area</h2>
      <p>Players on <b>this computer</b> (each computer keeps its own list).</p>
      ${list.length ? `<table class="ttable"><tr><th>Player</th><th>Progress</th><th>Last played</th><th></th></tr>${rows}</table>` : '<p style="color:var(--dim)">No players on this computer yet.</p>'}
      <p style="font-size:14px;color:var(--dim);margin-top:12px">Resetting a password keeps the player's prizes, stars and code. A student who forgot their password and only has their progress file: use <b>Load a student's file</b>. It needs no password, and you can give them a new one.</p>
      <div class="acts" style="justify-content:flex-start"><button id="tLoad">📂 Load a student's file</button><button id="tLock">🔒 Lock teacher area</button><button data-close id="tClose">Close</button></div>`, true);
    b.querySelector('#tClose').onclick = closeModal;
    b.querySelector('#tLock').onclick = () => { teacherOpen = false; closeModal(); toast('Teacher area locked.'); };
    b.querySelector('#tLoad').onclick = () => pickFile('teacher');
    b.querySelectorAll('[data-reset]').forEach(x => x.onclick = () => {
      const p = Accounts.get(x.dataset.reset);
      ask({ title: 'New password for ' + esc(p.name), text: 'Tell them this new password. They can change it themselves after they sign in.', ok: 'Set password' }, pw => {
        toast(Accounts.setPassword(x.dataset.reset, pw) ? esc(p.name) + ' can now sign in with the new password.' : 'Too short. Use at least 3 characters.');
        teacherPanel();
      });
    });
    b.querySelectorAll('[data-save]').forEach(x => x.onclick = () => { download(x.dataset.save); toast('Progress file downloaded.'); });
    b.querySelectorAll('[data-del]').forEach(x => x.onclick = () => {
      const p = Accounts.get(x.dataset.del);
      if (!confirm('Delete ' + p.name + ' and all of their progress on this computer? This cannot be undone.')) return;
      if (Session.get() === x.dataset.del) Session.clear();
      Accounts.remove(x.dataset.del); render(); teacherPanel();
    });
  }
  function teacherImport(o) {
    const id = mergeIn(o);
    render();
    ask({ title: 'Loaded ' + esc(o.name), text: 'Their progress is on this computer now. To give them a new password, type it here. Leave it empty to keep the password from their file.', ok: 'Done' }, pw => {
      if (pw.trim()) toast(Accounts.setPassword(id, pw) ? esc(o.name) + ' can now sign in with the new password.' : 'Too short. Password not changed.');
      teacherPanel();
    });
  }

  if (next && !Session.get()) toast('Sign in first, so your progress is saved.');
  render();
})();
