/* Robot Code Arcade opening page: sign in, save/load progress files, teacher area. */
(function () {
  'use strict';
  const { Accounts, Session, readSave, mergeIn, download, isTeacher } = window.RAAccounts;
  const RACert = window.RACert;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const box = $('#acct'), modal = $('#modal'), mbox = $('#modal .box'), fileIn = $('#fileIn');
  const CHEAT_HASH = 'b0f5c85c6966fa70'; // the teacher's code, scrambled
  const TOTAL_PRIZES = (window.PRIZES || []).length || 40, CRANE_MISSIONS = 15, ROVER_MISSIONS = 22;
  let view = 'pick', picked = null, teacherOpen = false;
  const next = new URLSearchParams(location.search).get('next');

  /* ---------- little helpers ---------- */
  let tt = 0;
  function toast(msg) { const t = $('#toast'); t.innerHTML = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2800); }
  let onClose = null; // runs once when the current pop-up is closed, however it is closed
  function openModal(html, wide) { onClose = null; mbox.className = 'box' + (wide ? ' wide' : ''); mbox.innerHTML = html; modal.classList.add('on'); const f = mbox.querySelector('input,button'); if (f) f.focus(); return mbox; }
  function closeModal() { const f = onClose; onClose = null; modal.classList.remove('on'); if (f) f(); }
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  // ask for one line of text in a pop-up; cb(value) on OK
  function ask(o, cb) {
    const b = openModal(`<h2>${o.title}</h2><p style="color:var(--dim)">${o.text || ''}</p>
      <form id="askF" style="display:flex;flex-direction:column;gap:10px;text-align:left"><input id="askV" type="${o.type || 'text'}" maxlength="${o.max || 30}" value="${esc(o.value || '')}" autocomplete="off" aria-label="${esc(o.label || o.title)}" style="background:#0a0c18;border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-size:16px">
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
      <div class="stats"><span>🏆 ${s.prizes} / ${TOTAL_PRIZES} prizes</span><span>🏗️ ${s.craneStars} crane stars (${s.craneDone} / ${CRANE_MISSIONS} jobs)</span><span>🚀 ${s.roverStars} rover stars (${s.roverDone} / ${ROVER_MISSIONS} missions)</span><span title="Collect all golden prizes in Code Claw to earn it. It skips one Crane Crew or Rover Run level.">🏴‍☠️ Pirate Token: ${s.pirate === 'used' ? 'used on ' + esc(s.pirateUsed.title) : s.pirate === 'ready' ? 'ready to use!' : s.goldHave + ' / ' + s.goldNeed + ' golden prizes'}</span></div>
      <div class="row"><button class="run" type="button" id="saveF">💾 Save my progress</button><button type="button" id="loadF">📂 Load a progress file</button><button type="button" id="chPw">🔑 Change password</button><button type="button" id="out">Sign out</button></div>
      ${certBox(me)}
      <p class="save">💡 <b>Save your progress at the end of every class.</b> It downloads a small file. Keep it in your Google Drive or school folder. Next time, if anything is missing (or you're on a different computer), choose <b>Load a progress file</b> and pick it.</p>`;
    $('#certB').onclick = () => certificate(me);
    if ($('#secretB')) $('#secretB').onclick = secretAsk;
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
  /* ---------- completion certificate ---------- */
  function certBox(me) {
    const st = RACert.status(Accounts.summary(me));
    const row = (ok, emo, name, txt) => `<li class="${ok ? 'ok' : ''}"><span>${ok ? '✅' : '⬜'}</span><b>${emo} ${name}</b> ${txt}</li>`;
    return `<div class="cert${st.all ? ' done' : ''}">
      <h3>🎓 Robot Arcade certificate <small>${st.count} / 3 games finished</small></h3>
      <ul>
        ${row(st.claw.done, '🕹️', 'Code Claw', `collect all ${st.claw.need} prizes (${Math.min(st.claw.have, st.claw.need)} / ${st.claw.need})`)}
        ${row(st.crane.done, '🏗️', 'Crane Crew', `finish all ${st.crane.need} jobs (${st.crane.have} / ${st.crane.need})`)}
        ${row(st.rover.done, '🚀', 'Rover Run', `finish all ${st.rover.need} missions (${st.rover.have} / ${st.rover.need})`)}
      </ul>
      <button type="button" id="certB" class="${st.all ? 'run' : ''}" ${st.all ? '' : 'disabled'}>${st.all ? '🎓 Get my certificate' : '🔒 Finish all three games to unlock'}</button>
      ${st.all ? '<button type="button" id="secretB" style="background:#2a1b4a;color:#e3d4ff;border:1px solid #b45bff">🔬 Secret Challenge</button>' : ''}
    </div>`;
  }
  function certificate(id, fromTeacher) {
    const s = Accounts.summary(id);
    if (!RACert.status(s).all) return toast('Finish all three games first.');
    const p = Accounts.get(id);
    ask({ title: '🎓 Name on the certificate', text: 'Type the name to print on the certificate (your real first and last name is best).', value: p.name, max: 40, ok: 'Make my certificate' }, name => {
      name = name.trim() || p.name;
      const date = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
      const cv = RACert.draw(name, s, date);
      const file = 'robot-arcade-certificate-' + id + '.png';
      const b = openModal(`<h2>🎉 Congratulations, ${esc(name)}!</h2><p style="color:var(--dim)">You finished the Robot Code Arcade.</p>
        ${fromTeacher ? '' : '<p style="background:#13361f;border:1px solid #3ddc84;border-radius:10px;padding:10px 12px;margin-top:10px">📤 <b>Download your certificate</b>, then <b>upload it to the assignment in Google Classroom</b>.</p>'}
        <img src="${cv.toDataURL('image/png')}" alt="Robot Code Arcade certificate for ${esc(name)}" style="width:100%;border-radius:10px;margin-top:10px">
        <div class="acts"><button class="run" id="cDl">⬇️ Download certificate</button><button id="cPr">🖨️ Print</button><button id="cX">${fromTeacher ? 'Back' : 'Close'}</button></div>`, true);
      b.querySelector('#cDl').onclick = () => { RACert.download(cv, file); toast('🎓 Saved! Look for <b>' + esc(file) + '</b> in your Downloads.'); };
      b.querySelector('#cPr').onclick = () => printImage(cv.toDataURL('image/png'));
      // closing the certificate any way (Close, Escape, clicking outside) asks the secret question
      if (!fromTeacher) onClose = () => setTimeout(secretAsk, 150);
      b.querySelector('#cX').onclick = () => fromTeacher ? teacherPanel() : closeModal();
      if (!fromTeacher) RA_confetti();
    });
  }
  // only shown to a student who has the certificate, after they close it
  function secretAsk() {
    const b = openModal(`<div style="font-size:72px;line-height:1.1">🔬</div>
      <h2>Are you ready to take on Mr. Morris' Impossible Challenge?</h2>
      <p style="color:var(--dim)">Only the best robot coders ever see this message.</p>
      <div class="acts"><button class="run" id="sYes">Yes! Let's go</button><button id="sNo">Not yet</button></div>`);
    b.querySelector('#sYes').onclick = () => { location.href = 'impossible.html'; };
    b.querySelector('#sNo').onclick = closeModal;
  }
  function printImage(src) {
    const f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
    document.body.appendChild(f);
    const d = f.contentDocument;
    d.open(); d.write('<!doctype html><title>Certificate</title><style>@page{size:landscape;margin:0}html,body{margin:0}img{width:100%;display:block}</style><img src="' + src + '">'); d.close();
    f.contentWindow.onafterprint = () => setTimeout(() => f.remove(), 500);
    setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); }, 300);
  }
  function RA_confetti() {
    const em = ['🎉', '⭐', '🤖', '🎓', '✨'];
    for (let i = 0; i < 40; i++) {
      const e = document.createElement('div');
      e.textContent = em[i % em.length];
      e.style.cssText = `position:fixed;z-index:70;top:-40px;left:${Math.random() * 100}vw;font-size:${22 + Math.random() * 18}px;pointer-events:none;transition:transform ${1.8 + Math.random()}s ease-in, opacity 2.6s`;
      document.body.appendChild(e);
      requestAnimationFrame(() => requestAnimationFrame(() => { e.style.transform = `translateY(${105 + Math.random() * 10}vh) rotate(${Math.random() * 360}deg)`; e.style.opacity = '0'; }));
      setTimeout(() => e.remove(), 3200);
    }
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
      teacherOpen = true; try { sessionStorage.setItem('ra.teacherOK', '1'); } catch (e) { /* blocked */ } teacherPanel();
    });
  };
  function teacherPanel() {
    const list = Accounts.list();
    const rows = list.map(p => {
      const s = Accounts.summary(p.id);
      const st = RACert.status(s);
      return `<tr><td><b>${esc(p.name)}</b></td><td>${s.prizes} prizes · ${s.craneStars + s.roverStars} stars</td><td>${st.all ? `<button data-cert="${esc(p.id)}">🎓 Certificate</button>` : st.count + ' / 3 games'}</td><td>${new Date(p.last || p.created).toLocaleDateString()}</td>
        <td class="acts"><button data-reset="${esc(p.id)}">Reset password</button> <button data-save="${esc(p.id)}">💾 File</button> <button class="danger" data-del="${esc(p.id)}">Delete</button></td></tr>`;
    }).join('');
    const b = openModal(`<h2>🍎 Teacher area</h2>
      <p>Players on <b>this computer</b> (each computer keeps its own list).</p>
      ${list.length ? `<table class="ttable"><tr><th>Player</th><th>Progress</th><th>Certificate</th><th>Last played</th><th></th></tr>${rows}</table>` : '<p style="color:var(--dim)">No players on this computer yet.</p>'}
      <p style="font-size:14px;color:var(--dim);margin-top:12px">Resetting a password keeps the player's prizes, stars and code. A student who forgot their password and only has their progress file: use <b>Load a student's file</b>. It needs no password, and you can give them a new one.</p>
      <div class="acts" style="justify-content:flex-start"><button id="tLoad">📂 Load a student's file</button><button id="tLock">🔒 Lock teacher area</button><button data-close id="tClose">Close</button></div>
      <form id="tCode" style="display:flex;gap:8px;margin-top:14px;align-items:center"><label for="tCodeV" style="font-size:14px;color:var(--dim)">🔑 Code</label><input id="tCodeV" type="password" maxlength="30" autocomplete="off" style="background:#0a0c18;border:1px solid var(--line);border-radius:10px;padding:8px 10px;font-size:15px;width:180px"><button type="submit">Enter</button></form>`, true);
    b.querySelector('#tCode').onsubmit = e => {
      e.preventDefault();
      const v = b.querySelector('#tCodeV').value.trim().toUpperCase().replace(/\s+/g, '');
      if (window.RAAccounts.scramble('code|' + v) !== CHEAT_HASH) { toast('That code does nothing.'); b.querySelector('#tCodeV').value = ''; return; }
      if (!Session.get()) { toast('Sign in as a player first (make one for yourself), then open the teacher area and enter the code again.'); return; }
      try { sessionStorage.setItem('ra.teacherOK', '1'); } catch (err) { /* blocked */ }
      location.href = 'impossible.html';
    };
    b.querySelector('#tClose').onclick = closeModal;
    b.querySelector('#tLock').onclick = () => { teacherOpen = false; try { sessionStorage.removeItem('ra.teacherOK'); } catch (e) { /* blocked */ } closeModal(); toast('Teacher area locked.'); };
    b.querySelector('#tLoad').onclick = () => pickFile('teacher');
    b.querySelectorAll('[data-reset]').forEach(x => x.onclick = () => {
      const p = Accounts.get(x.dataset.reset);
      ask({ title: 'New password for ' + esc(p.name), text: 'Tell them this new password. They can change it themselves after they sign in.', ok: 'Set password' }, pw => {
        toast(Accounts.setPassword(x.dataset.reset, pw) ? esc(p.name) + ' can now sign in with the new password.' : 'Too short. Use at least 3 characters.');
        teacherPanel();
      });
    });
    b.querySelectorAll('[data-cert]').forEach(x => x.onclick = () => certificate(x.dataset.cert, true));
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
