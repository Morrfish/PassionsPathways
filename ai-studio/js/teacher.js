// Teacher dashboard: spending, students, download approvals, activity, and limits.
import { api, stream, requireSession, signOut, esc, fmtCredits, when, toast, footer } from './api.js';
import { makeFrame, show } from './preview.js';
import { makeZip } from './zip.js';

const S = requireSession('teacher');
const $ = id => document.getElementById(id);
const money = credits => '$' + ((credits || 0) / 100).toFixed(2);
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
let tab = 'overview';
let ov = null;
let reqFilter = 'pending';
let actFilter = '';

if (S) {
  $('foot').innerHTML = footer();
  $('who').textContent = S.name;
  $('signout').onclick = signOut;
  $('vclose').onclick = () => $('vdlg').close();
  document.querySelectorAll('.ttabs button').forEach(b => b.onclick = () => { location.hash = b.dataset.tab; });
  window.addEventListener('hashchange', route);
  $('pauseBtn').onclick = togglePause;
  route();
}

function route() {
  const h = location.hash.slice(1);
  tab = ['overview', 'approvals', 'bonus', 'connections', 'apps', 'showcase', 'activity', 'settings'].includes(h) ? h : 'overview';
  document.querySelectorAll('.ttabs button').forEach(b => { b.classList.toggle('on', b.dataset.tab === tab); b.setAttribute('aria-selected', b.dataset.tab === tab); });
  ({ overview, approvals, bonus, connections, apps, showcase, activity, settings })[tab]().catch(e => { $('view').innerHTML = `<p class="err">${esc(e.message)}</p>`; });
}

async function loadOverview() {
  ov = await api('/api/admin/overview');
  const n = $('pendingN');
  n.hidden = !ov.pending; n.textContent = ov.pending;
  const cn = $('connN');
  cn.hidden = !ov.conn_pending; cn.textContent = ov.conn_pending;
  const bn = $('bonusN');
  bn.hidden = !ov.bonus_pending; bn.textContent = ov.bonus_pending;
  $('pauseBtn').textContent = ov.settings.paused ? 'Resume students' : 'Pause students';
  $('pauseBtn').className = 'btn sm ' + (ov.settings.paused ? 'go' : 'warn');
  const b = $('banner');
  const msgs = [];
  if (ov.mock) msgs.push('Test mode is on: builds return a sample app and cost nothing.');
  if (ov.settings.paused) msgs.push('Students are paused. They can view and edit apps but cannot use credits.');
  b.hidden = !msgs.length; b.textContent = msgs.join(' ');
  b.className = 'banner' + (ov.settings.paused ? '' : ' info');
  return ov;
}

async function togglePause() {
  const d = ov || await loadOverview();
  await api('/api/admin/settings', { method: 'PUT', json: { ...d.settings, paused: !d.settings.paused } });
  toast(d.settings.paused ? 'Students can build again' : 'Students are paused');
  route();
}

// ---------- overview ----------
async function overview() {
  const d = await loadOverview();
  const t = d.totals;
  const students = d.students.filter(s => s.role === 'student');
  const maxDay = Math.max(1, ...d.days.map(x => x.credits));
  const waiting = d.students.filter(s => s.status === 'pending').length;
  $('view').innerHTML = `
    <div class="card" style="margin-bottom:16px">
      <label for="annText">Message for students <span class="hint">(shows at the top of every student's studio; leave empty to hide it)</span></label>
      <div class="row" style="flex-wrap:nowrap;align-items:flex-start">
        <textarea id="annText" rows="2" maxlength="500" style="flex:1;min-height:44px" placeholder="Today's challenge: …">${esc(d.settings.announcement || '')}</textarea>
        <button class="btn go sm" id="annSave">Post</button>
      </div>
    </div>
    <div class="card" style="margin-bottom:16px;display:flex;gap:18px;align-items:center;flex-wrap:wrap">
      <div><div class="small muted"><b>Class code</b> (students type this the first time)</div>
      <div id="classCode" style="font-family:var(--font-head);font-size:2rem;font-weight:700;letter-spacing:.06em;color:var(--navy-800)">${esc(d.settings.join_code || 'Not set')}</div></div>
      <div class="small muted" style="flex:1;min-width:220px">Students choose <b>I'm new</b>, type the code, their first name and last initial, and a PIN. Change the code in <a href="#settings">Limits and settings</a> to stop new sign-ups.${waiting ? `<br><b style="color:var(--amber-d)">${waiting} new student${waiting === 1 ? ' is' : 's are'} waiting for you to let them in.</b>` : ''}</div>
    </div>
    <div class="tiles">
      <div class="tile"><div class="k">Spent today</div><div class="v num">${money(t.today)}</div><div class="s">${fmtCredits(t.today)} credits · ${t.builds_today} builds</div></div>
      <div class="tile"><div class="k">Spent this week</div><div class="v num">${money(t.week)}</div><div class="s">${fmtCredits(t.week)} credits</div></div>
      <div class="tile"><div class="k">Last 30 days</div><div class="v num">${money(t.month)}</div><div class="s">Set a hard cap in the Claude Console too</div></div>
      <div class="tile"><div class="k">Students</div><div class="v num">${students.length}</div><div class="s">${students.filter(s => s.today > 0).length} active today</div></div>
      <div class="tile"><div class="k">Waiting for you</div><div class="v num">${d.pending + (d.bonus_pending || 0)}</div><div class="s"><a href="#approvals">${d.pending} download</a> · <a href="#bonus">${d.bonus_pending || 0} credit</a></div></div>
    </div>
    <div class="card" style="margin-bottom:16px">
      <h3>Daily spending, last 14 days</h3>
      ${d.days.length ? `<div class="chart">${d.days.map(x => `<div class="b" style="height:${Math.max(2, (x.credits / maxDay) * 100)}%" title="${x.day}: ${money(x.credits)}, ${x.builds} builds"></div>`).join('')}</div>
      <div class="chartx">${d.days.map(x => `<span>${x.day.slice(5)}</span>`).join('')}</div>` : '<p class="muted small">No spending yet.</p>'}
    </div>
    <div class="row" style="justify-content:space-between;margin-bottom:8px">
      <h2 style="margin:0">Students</h2>
      <button class="btn alt sm" id="csv">Download usage (CSV)</button>
    </div>
    <div class="tablewrap"><table>
      <thead><tr><th>Name</th><th class="n">Today</th><th class="n">This week</th><th class="n">All time</th><th class="n">Builds</th><th class="n">Apps</th><th>Last seen</th><th>Daily limit</th><th>Access</th><th></th></tr></thead>
      <tbody>${d.students.map(s => {
        const daily = s.daily_override ?? d.settings.daily_credits;
        const pct = daily ? Math.min(100, (s.today / daily) * 100) : 100;
        return `<tr>
          <td><b>${esc(s.name)}</b>${s.role === 'teacher' ? ' <span class="chip ai">teacher</span>' : ''}<br>${s.email.startsWith('s:') || s.email === 'teacher' ? '' : `<span class="small muted">${esc(s.email)}</span>`}${s.status === 'pending' ? ' <span class="chip wait">waiting</span>' : ''}</td>
          <td class="n">${fmtCredits(s.today)}<span class="ubar ${pct >= 100 ? 'full' : ''}"><i style="width:${pct}%"></i></span></td>
          <td class="n">${fmtCredits(s.week)}</td>
          <td class="n">${money(s.total)}</td>
          <td class="n">${s.builds}</td>
          <td class="n">${s.projects}</td>
          <td class="small">${s.last_seen ? when(s.last_seen) : ''}</td>
          <td><input type="number" min="0" step="1" style="width:84px" data-limit="${esc(s.email)}" value="${s.daily_override ?? ''}" placeholder="${d.settings.daily_credits}" aria-label="Daily credit limit for ${esc(s.name)}"></td>
          <td><div class="row" style="flex-wrap:nowrap">${s.role === 'teacher' ? '' : s.status === 'pending'
            ? `<button class="btn sm go" data-block="${esc(s.email)}" data-to="active">Let in</button>`
            : `<button class="btn sm ${s.status === 'blocked' ? 'go' : 'bad'}" data-block="${esc(s.email)}" data-to="${s.status === 'blocked' ? 'active' : 'blocked'}">${s.status === 'blocked' ? 'Unpause' : 'Pause'}</button>`}
            ${s.role === 'teacher' ? '' : `<button class="btn ghost sm" data-reset="${esc(s.email)}" data-name="${esc(s.name)}">Reset PIN</button>`}</div></td>
          <td><div class="row" style="flex-wrap:nowrap">${s.role === 'teacher' ? '' : `<button class="btn alt sm" data-msg="${esc(s.email)}" data-name="${esc(s.name)}">Message</button><button class="btn alt sm" data-give="${esc(s.email)}" data-name="${esc(s.name)}">Give credits</button>`}<button class="btn ghost sm" data-act="${esc(s.email)}">Activity</button></div></td>
        </tr>`;
      }).join('') || '<tr><td colspan="10" class="muted">No one has signed in yet. Post the studio link in Google Classroom and put the class code on the board.</td></tr>'}</tbody>
    </table></div>
    <p class="small muted">Credits: 1 credit = $0.01 of Claude API cost. Leave a daily limit blank to use the class limit (${d.settings.daily_credits}); type a number to give one student more or less.</p>`;

  $('csv').onclick = downloadCsv;
  $('annSave').onclick = async () => {
    try {
      await api('/api/admin/settings', { method: 'PUT', json: { ...d.settings, announcement: $('annText').value } });
      d.settings.announcement = $('annText').value.trim();
      toast(d.settings.announcement ? 'Posted for students' : 'Message removed');
    } catch (e) { toast(e.message, true); }
  };
  document.querySelectorAll('[data-limit]').forEach(i => i.onchange = async () => {
    try { await api('/api/admin/students', { json: { email: i.dataset.limit, daily_override: i.value } }); toast('Limit saved'); } catch (e) { toast(e.message, true); }
  });
  document.querySelectorAll('[data-block]').forEach(b => b.onclick = async () => {
    try { await api('/api/admin/students', { json: { email: b.dataset.block, status: b.dataset.to } }); overview(); } catch (e) { toast(e.message, true); }
  });
  document.querySelectorAll('[data-reset]').forEach(b => b.onclick = async () => {
    if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Click again to reset'; return; }
    try { await api('/api/admin/students', { json: { email: b.dataset.reset, reset_pin: true } }); toast(`${b.dataset.name} can now choose "I'm new" to pick a new PIN`); overview(); } catch (e) { toast(e.message, true); }
  });
  document.querySelectorAll('[data-act]').forEach(b => b.onclick = () => { actFilter = b.dataset.act; location.hash = 'activity'; });
  document.querySelectorAll('[data-msg]').forEach(b => b.onclick = () => messageStudent(b.dataset.msg, b.dataset.name));
  document.querySelectorAll('[data-give]').forEach(b => b.onclick = () => giveCredits(b.dataset.give, b.dataset.name));
}

async function downloadCsv() {
  try {
    const res = await api('/api/admin/export.csv', { raw: true });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(await res.blob());
    a.download = 'ai-studio-usage.csv';
    document.body.appendChild(a); a.click(); a.remove();
  } catch (e) { toast(e.message, true); }
}

// ---------- approvals ----------
async function approvals() {
  await loadOverview();
  const { requests } = await api('/api/admin/requests?status=' + reqFilter);
  $('view').innerHTML = `
    <div class="row" style="margin-bottom:12px">
      ${['pending', 'approved', 'denied', 'all'].map(s => `<button class="btn sm ${s === reqFilter ? '' : 'alt'}" data-f="${s}">${s[0].toUpperCase() + s.slice(1)}</button>`).join('')}
    </div>
    <div id="reqs">${requests.length ? '' : `<p class="muted">No ${reqFilter === 'all' ? '' : reqFilter + ' '}requests.</p>`}</div>`;
  document.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { reqFilter = b.dataset.f; approvals(); });
  const box = $('reqs');
  for (const r of requests) {
    const el = document.createElement('div');
    el.className = 'req card';
    el.innerHTML = `
      <div>
        <h3 style="margin-bottom:2px">${esc(r.title)}</h3>
        <div class="small muted">${esc(r.name || r.email)} · asked ${when(r.created_at)} ${r.status !== 'pending' ? `· <span class="chip ${r.status === 'approved' ? 'ok' : 'bad'}">${r.status}</span>` : ''}</div>
        <p class="small" style="margin:10px 0 0"><b>Reflection</b></p>
        <blockquote>${esc(r.reflection) || '<i>No reflection</i>'}</blockquote>
        <div class="field"><label for="note_${r.id}">Note to the student (optional)</label><input type="text" id="note_${r.id}" value="${esc(r.teacher_note)}" placeholder="Great work on the scoring!"></div>
        <div class="row">
          <button class="btn go sm" data-dec="approved">Approve download</button>
          <button class="btn bad sm" data-dec="denied">Not yet</button>
          <button class="btn ghost sm" data-hist>See all versions</button>
        </div>
      </div>
      <div class="frame"></div>`;
    box.appendChild(el);
    const f = makeFrame('Preview of ' + r.title);
    el.querySelector('.frame').appendChild(f);
    api('/api/admin/versions/' + r.version_id).then(d => show(f, d.version.html, d.version.net)).catch(() => {});
    el.querySelectorAll('[data-dec]').forEach(b => b.onclick = async () => {
      try {
        await api('/api/admin/requests/' + r.id, { json: { status: b.dataset.dec, note: $('note_' + r.id).value } });
        toast(b.dataset.dec === 'approved' ? 'Approved' : 'Sent back');
        approvals();
      } catch (e) { toast(e.message, true); }
    });
    el.querySelector('[data-hist]').onclick = () => { actFilter = r.email; location.hash = 'activity'; };
  }
}

// ---------- activity ----------
async function activity() {
  await loadOverview();
  const { activity: rows } = await api('/api/admin/activity?email=' + encodeURIComponent(actFilter));
  const people = ov.students;
  const kindName = { build: 'Build', coach: 'Prompt check', explain: 'Explain code' };
  $('view').innerHTML = `
    <div class="row" style="margin-bottom:12px">
      <label for="who2" style="margin:0">Show</label>
      <select id="who2" style="max-width:320px"><option value="">Everyone</option>${people.map(p => `<option value="${esc(p.email)}" ${p.email === actFilter ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
      <span class="small muted">Newest first, last 300 requests. Click a build to see the app.</span>
    </div>
    <div class="tablewrap"><table>
      <thead><tr><th>When</th><th>Student</th><th>What</th><th>Prompt</th><th>Model</th><th class="n">Credits</th><th>Result</th></tr></thead>
      <tbody>${rows.map(r => `<tr>
        <td class="small">${when(r.created_at)}</td>
        <td>${esc(r.name || r.email)}</td>
        <td>${kindName[r.kind] || r.kind}${r.title ? `<br><span class="small muted">${esc(r.title)}</span>` : ''}</td>
        <td class="prompt small">${esc(r.prompt.length > 400 ? r.prompt.slice(0, 400) + '…' : r.prompt)}${r.images ? `<br><button class="btn alt sm" style="margin-top:4px" data-pics="${r.id}" data-n="${r.images}" data-who="${esc(r.name || r.email)}">${r.images} picture${r.images === 1 ? '' : 's'}</button>` : ''}</td>
        <td class="small">${esc(r.model.replace('claude-', ''))}</td>
        <td class="n">${fmtCredits(r.credits)}</td>
        <td>${r.version_id ? `<button class="btn alt sm" data-v="${r.version_id}">View app</button>` : `<span class="chip ${r.status === 'done' || r.status === 'rerun' || r.status === 'continued' ? 'ok' : r.status === 'running' ? 'wait' : 'bad'}">${r.status === 'rerun' ? 'ran again' : r.status}</span>`}
          ${r.too_big ? `<div class="small muted" style="margin-top:4px;max-width:180px">Too big for one build. Raise Longest answer, or ask for a smaller version.</div>` : ''}
          ${r.saved_chars ? `<div class="small muted" style="margin-top:4px;max-width:180px">Cut off after ${Math.round(r.saved_chars / 1000)}k characters (saved).</div><button class="btn go sm" style="margin-top:4px" data-cont="${r.id}" data-who="${esc(r.name || r.email)}">Continue</button>` : ''}
          ${r.kind === 'build' && (r.status === 'stopped' || r.status === 'error') && r.project_id && !r.too_big ? `<button class="btn warn sm" style="margin-top:4px" data-rerun="${r.id}" data-who="${esc(r.name || r.email)}">Run again</button>` : ''}</td>
      </tr>`).join('') || '<tr><td colspan="7" class="muted">Nothing yet.</td></tr>'}</tbody>
    </table></div>`;
  $('who2').onchange = e => { actFilter = e.target.value; activity(); };
  document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => openVersion(b.dataset.v));
  document.querySelectorAll('[data-rerun]').forEach(b => b.onclick = () => {
    if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Click again (charged to you)'; return; }
    rerunBuild(b.dataset.rerun, b.dataset.who);
  });
  document.querySelectorAll('[data-cont]').forEach(b => b.onclick = () => {
    if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Click again (charged to you)'; return; }
    rerunBuild(b.dataset.cont, b.dataset.who, true);
  });
  document.querySelectorAll('[data-pics]').forEach(b => b.onclick = () => openPics(b.dataset.pics, Number(b.dataset.n), b.dataset.who));
}

async function openVersion(vid) {
  try {
    const { version: v } = await api('/api/admin/versions/' + vid);
    $('vtitle').textContent = v.title;
    $('vmeta').textContent = `${v.name || v.email} · ${when(v.created_at)} · ${v.kind === 'ai' ? 'Asked: ' + v.prompt : 'Hand edit'}`;
    const box = $('vframe');
    let code = false;
    const paint = () => {
      box.innerHTML = '';
      if (code) {
        const ta = document.createElement('textarea');
        ta.className = 'code'; ta.readOnly = true; ta.value = v.html; ta.setAttribute('aria-label', 'App code');
        box.appendChild(ta);
      } else {
        const f = makeFrame('Preview of ' + v.title);
        box.appendChild(f); show(f, v.html, v.net);
      }
      $('vcode').textContent = code ? 'Show app' : 'Show code';
    };
    $('vcode').onclick = () => { code = !code; paint(); };
    $('vdl').hidden = false;
    $('vdl').onclick = () => saveFile(fileName(v.name || v.email, v.title, v.created_at) + '.html', new Blob([v.html], { type: 'text/html' }));
    paint();
    $('vdlg').showModal();
  } catch (e) { toast(e.message, true); }
}

// ---------- settings ----------
async function settings() {
  await loadOverview();
  const { settings: s, models } = await api('/api/admin/settings');
  $('view').innerHTML = `
  <form id="sform">
    <div class="setgrid">
      <div class="card">
        <h3>Credits</h3>
        <div class="field"><label for="daily">Credits per student per day</label><input type="number" id="daily" min="0" value="${s.daily_credits}"><span class="hint">1 credit = $0.01. A Haiku build is about 1 credit; Sonnet about 8.</span></div>
        <div class="field"><label for="weekly">Credits per student per week</label><input type="number" id="weekly" min="0" value="${s.weekly_credits}"></div>
        <div class="row" style="gap:12px;align-items:flex-end">
          <div class="field" style="flex:1;min-width:120px"><label for="bonusAmt">Bonus credits per request</label><input type="number" id="bonusAmt" min="0" value="${s.bonus_amount ?? 20}"></div>
          <div class="field" style="flex:1;min-width:120px"><label for="bonusPer">Bonus requests per month</label><input type="number" id="bonusPer" min="0" max="20" value="${s.bonus_per_month ?? 2}"></div>
        </div>
        <div class="field"><label for="classcap">Whole-class cap per day</label><input type="number" id="classcap" min="0" value="${s.class_daily_credits || 0}"><span class="hint">Builds stop for everyone once the class uses this many credits in a day. 0 = no cap.</span></div>
        <p class="small muted" id="estimate"></p>
      </div>
      <div class="card">
        <h3>Models students can use</h3>
        ${Object.entries(models).map(([k, m]) => `<label class="check"><input type="checkbox" data-model="${k}" ${s.models[k] ? 'checked' : ''}> ${esc(m.label)} <span class="hint">(${esc(m.id)})</span></label>`).join('')}
        <div class="field" style="margin-top:10px"><label for="defm">Starting choice</label><select id="defm">${Object.entries(models).map(([k, m]) => `<option value="${k}" ${k === s.default_model ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}</select></div>
        <div class="field"><label for="maxout">Longest answer (output tokens)</label><input type="number" id="maxout" min="2000" max="128000" step="1000" value="${s.max_output_tokens}"><span class="hint">Caps the cost of one build (on Sonnet, about 1 credit per 1,000). Too low and big apps get cut off. 32,000 fits most apps; up to 128,000.</span></div>
      </div>
      <div class="card">
        <h3>Prompting</h3>
        <label class="check"><input type="checkbox" id="free" ${s.free_prompt ? 'checked' : ''}> Students can start from their own idea (off = templates only)</label>
        <div class="field" style="margin-top:10px"><label for="maxp">Longest prompt (characters)</label><input type="number" id="maxp" min="100" max="6000" value="${s.max_prompt_chars}"></div>
        <label class="check"><input type="checkbox" id="refl" ${s.require_reflection ? 'checked' : ''}> Require a reflection before a download request</label>
        <label class="check" style="margin-top:6px"><input type="checkbox" id="exportsOn" ${s.exports_enabled !== false ? 'checked' : ''}> Approved apps can also be exported as Windows and Android apps</label>
        <label class="check" style="margin-top:6px"><input type="checkbox" id="mapsOn" ${s.maps_enabled !== false ? 'checked' : ''}> Apps can show maps (Google Maps and OpenStreetMap)</label>
        <div class="field" style="margin-top:10px"><label for="rules">Extra rules for Claude</label><textarea id="rules" rows="4" placeholder="Example: Every app must include an About section that explains which AI concept it shows.">${esc(s.extra_rules)}</textarea><span class="hint">Added to the instructions Claude gets for every student build.</span></div>
      </div>
      <div class="card">
        <h3>Access</h3>
        <label class="check"><input type="checkbox" id="hours" ${s.hours.enabled ? 'checked' : ''}> Only allow builds during these hours</label>
        <div class="row" style="margin:8px 0"><input type="time" id="hstart" value="${s.hours.start}" style="width:auto" aria-label="Start time"> to <input type="time" id="hend" value="${s.hours.end}" style="width:auto" aria-label="End time"></div>
        <div class="row" style="margin-bottom:10px">${DAYS.map((d, i) => `<label class="check" style="margin:0"><input type="checkbox" data-day="${i}" ${s.hours.days.includes(i) ? 'checked' : ''}> ${d}</label>`).join('')}</div>
        <div class="field"><label for="tz">Time zone</label><input type="text" id="tz" value="${esc(s.timezone)}"><span class="hint">Daily credits reset at midnight here.</span></div>
        <div class="field"><label for="join">Class code</label><input type="text" id="join" value="${esc(s.join_code)}"><span class="hint">New students type this to make an account. Change it to stop new sign-ups; leave it blank to get a new random code.</span></div>
        <label class="check"><input type="checkbox" id="approve" ${s.require_approval ? 'checked' : ''}> New students wait for me to let them in before they can build</label>
        <label class="check"><input type="checkbox" id="paused" ${s.paused ? 'checked' : ''}> Pause all students now</label>
      </div>
    </div>
    <div class="row" style="margin-top:16px"><button class="btn go" type="submit">Save settings</button><span class="small muted">Changes apply right away.</span></div>
  </form>`;

  const est = () => {
    const n = Math.max(1, ov.students.filter(x => x.role === 'student').length);
    const w = Number($('weekly').value) || 0;
    $('estimate').textContent = `Most you could spend: ${n} student${n === 1 ? '' : 's'} × ${w} credits = ${money(n * w)} per week. Most weeks will be far less.`;
  };
  $('weekly').oninput = est; est();
  $('sform').onsubmit = async e => {
    e.preventDefault();
    const models = {};
    document.querySelectorAll('[data-model]').forEach(c => { models[c.dataset.model] = c.checked; });
    if (!Object.values(models).some(Boolean)) { toast('Turn on at least one model.', true); return; }
    const next = {
      daily_credits: Number($('daily').value), weekly_credits: Number($('weekly').value),
      models, default_model: $('defm').value, max_output_tokens: Number($('maxout').value),
      free_prompt: $('free').checked, max_prompt_chars: Number($('maxp').value), require_reflection: $('refl').checked,
      extra_rules: $('rules').value,
      hours: { enabled: $('hours').checked, start: $('hstart').value, end: $('hend').value, days: [...document.querySelectorAll('[data-day]')].filter(c => c.checked).map(c => Number(c.dataset.day)) },
      timezone: $('tz').value.trim(), join_code: $('join').value.trim(), paused: $('paused').checked,
      require_approval: $('approve').checked, class_daily_credits: Number($('classcap').value),
      exports_enabled: $('exportsOn').checked, maps_enabled: $('mapsOn').checked,
      bonus_amount: Number($('bonusAmt').value), bonus_per_month: Number($('bonusPer').value),
    };
    try { await api('/api/admin/settings', { method: 'PUT', json: next }); toast('Settings saved'); settings(); } catch (er) { toast(er.message, true); }
  };
}

// Reference pictures a student attached to a build.
async function openPics(usageId, n, who) {
  $('vtitle').textContent = 'Reference pictures';
  $('vmeta').textContent = `Sent by ${who}. Pictures are kept for 90 days.`;
  $('vcode').hidden = true;
  $('vdl').hidden = true;
  const box = $('vframe');
  box.innerHTML = '<div class="row" style="padding:10px;gap:10px;align-items:flex-start;overflow:auto;height:100%" id="picrow"></div>';
  $('vdlg').showModal();
  $('vdlg').addEventListener('close', () => { $('vcode').hidden = false; }, { once: true });
  for (let i = 0; i < n; i++) {
    try {
      const res = await api(`/api/admin/usage/${usageId}/images/${i}`, { raw: true });
      const img = document.createElement('img');
      img.src = URL.createObjectURL(await res.blob());
      img.alt = `Reference picture ${i + 1}`;
      img.style.cssText = 'max-width:min(100%,480px);max-height:100%;border-radius:8px;border:1px solid var(--line)';
      $('picrow').appendChild(img);
    } catch (e) {
      const p = document.createElement('p'); p.className = 'muted'; p.textContent = e.message; $('picrow').appendChild(p);
    }
  }
}

// ---------- bonus credit requests ----------
let bonusFilter = 'pending';
async function bonus() {
  await loadOverview();
  const { requests } = await api('/api/admin/bonus?status=' + bonusFilter);
  $('view').innerHTML = `
    <p class="small muted">Students can ask for ${ov.settings.bonus_amount} bonus credits up to ${ov.settings.bonus_per_month} times a month. Bonus credits are used after their regular credits run out and expire at the end of the month. Change these numbers in <a href="#settings">Limits and settings</a>.</p>
    <div class="row" style="margin-bottom:12px">
      ${['pending', 'approved', 'denied', 'all'].map(f => `<button class="btn sm ${f === bonusFilter ? '' : 'alt'}" data-bf="${f}">${f[0].toUpperCase() + f.slice(1)}</button>`).join('')}
    </div>
    <div id="bonusList">${requests.length ? '' : `<p class="muted">No ${bonusFilter === 'all' ? '' : bonusFilter + ' '}credit requests.</p>`}</div>`;
  document.querySelectorAll('[data-bf]').forEach(b => b.onclick = () => { bonusFilter = b.dataset.bf; bonus(); });
  const box = $('bonusList');
  for (const r of requests) {
    const el = document.createElement('div');
    el.className = 'card';
    el.style.marginBottom = '12px';
    const lim = r.limits || { daily: ov.settings.daily_credits };
    el.innerHTML = `
      <div class="row" style="justify-content:space-between">
        <h3 style="margin:0">${r.from_teacher ? `You gave ${esc(r.name || r.email)} ${fmtCredits(r.amount)} credits` : `${esc(r.name || r.email)} asks for ${fmtCredits(r.amount)} credits`}</h3>
        <span class="small muted">${when(r.created_at)}${r.status !== 'pending' ? ` · <span class="chip ${r.status === 'approved' ? 'ok' : 'bad'}">${r.status}</span>` : ''}</span>
      </div>
      <blockquote style="margin:8px 0;padding:8px 12px;background:var(--paper);border-left:4px solid var(--amber);border-radius:0 8px 8px 0;white-space:pre-wrap">${esc(r.reason)}</blockquote>
      <p class="small muted" style="margin:0 0 8px">Today: ${fmtCredits(r.spent.today)} of ${lim.daily} used · Bonus left this month: ${fmtCredits(r.bonus.left)} · Requests left this month: ${r.bonus.requests_left}</p>
      ${r.status === 'pending' ? `
      <div class="field"><label for="bn_${r.id}">Note to the student (optional)</label><input type="text" id="bn_${r.id}" placeholder="Use these to finish your scoring."></div>
      <div class="row">
        <button class="btn go sm" data-bd="approved">Approve ${fmtCredits(r.amount)} credits</button>
        <button class="btn bad sm" data-bd="denied">Deny</button>
        <button class="btn ghost sm" data-ba>See their activity</button>
      </div>` : (r.teacher_note ? `<p class="small" style="margin:0"><b>Your note:</b> ${esc(r.teacher_note)}</p>` : '')}`;
    box.appendChild(el);
    el.querySelectorAll('[data-bd]').forEach(b => b.onclick = async () => {
      try {
        await api('/api/admin/bonus/' + r.id, { json: { status: b.dataset.bd, note: $('bn_' + r.id).value } });
        toast(b.dataset.bd === 'approved' ? `Approved ${fmtCredits(r.amount)} credits` : 'Request denied');
        bonus();
      } catch (e) { toast(e.message, true); }
    });
    const ba = el.querySelector('[data-ba]');
    if (ba) ba.onclick = () => { actFilter = r.email; location.hash = 'activity'; };
  }
}

// ---------- student apps: browse and download ----------
let appsCache = [];
let appsFilter = '';
let showDeleted = false;

function saveFile(name, blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
const clean = t => String(t || '').replace(/[^\p{L}\p{N} ._-]+/gu, '').trim().replace(/\s+/g, '-').slice(0, 50) || 'app';
function fileName(student, title, ts) {
  const d = ts ? new Date(ts).toISOString().slice(0, 10) : '';
  return [clean(student), clean(title), d].filter(Boolean).join('_');
}

async function apps() {
  await loadOverview();
  appsCache = (await api('/api/admin/apps')).apps;
  paintApps();
}

function paintApps() {
  const q = appsFilter.toLowerCase();
  const list = appsCache.filter(a => (showDeleted || !a.deleted) && a.versions > 0 &&
    (!q || (a.name || '').toLowerCase().includes(q) || a.title.toLowerCase().includes(q)));
  $('view').innerHTML = `
    <div class="row" style="margin-bottom:12px;justify-content:space-between">
      <div class="row">
        <input type="text" id="appq" placeholder="Search by student or app name" value="${esc(appsFilter)}" style="width:280px" aria-label="Search student apps">
        <label class="check" style="margin:0"><input type="checkbox" id="appdel" ${showDeleted ? 'checked' : ''}> Include apps students deleted</label>
      </div>
      <button class="btn go sm" id="zipAll" ${list.length ? '' : 'disabled'}>Download all ${list.length} (.zip)</button>
    </div>
    <p class="small muted" id="zipMsg">The .zip has one folder per student with the latest version of each app. Each app is a single .html file that opens in any browser.</p>
    <div class="tablewrap"><table>
      <thead><tr><th>Student</th><th>App</th><th class="n">Versions</th><th>Last changed</th><th></th></tr></thead>
      <tbody>${list.map(a => `<tr>
        <td>${esc(a.name || a.email)}</td>
        <td><b>${esc(a.title)}</b>${a.approved ? ' <span class="chip ok">approved</span>' : ''}${a.deleted ? ' <span class="chip bad">deleted</span>' : ''}</td>
        <td class="n">${a.versions}</td>
        <td class="small">${when(a.updated_at)}</td>
        <td><div class="row" style="flex-wrap:nowrap">
          <button class="btn alt sm" data-view="${a.latest_id}">View</button>
          <button class="btn go sm" data-dl="${a.id}">Download</button>
          <button class="btn ghost sm" data-hist="${a.id}">All versions</button>
          <button class="btn ghost sm" data-addto="${a.id}">Add to a prompt</button>
        </div></td>
      </tr><tr id="hist_${a.id}" hidden><td colspan="5"></td></tr>`).join('') || '<tr><td colspan="5" class="muted">No student apps yet.</td></tr>'}</tbody>
    </table></div>`;
  const qi = $('appq');
  qi.oninput = () => { appsFilter = qi.value; const pos = qi.selectionStart; paintApps(); $('appq').focus(); $('appq').setSelectionRange(pos, pos); };
  $('appdel').onchange = e => { showDeleted = e.target.checked; paintApps(); };
  document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => openVersion(b.dataset.view));
  document.querySelectorAll('[data-dl]').forEach(b => b.onclick = async () => {
    const a = appsCache.find(x => x.id === b.dataset.dl);
    try {
      const { version: v } = await api('/api/admin/versions/' + a.latest_id);
      saveFile(fileName(a.name || a.email, a.title, v.created_at) + '.html', new Blob([v.html], { type: 'text/html' }));
    } catch (e) { toast(e.message, true); }
  });
  document.querySelectorAll('[data-hist]').forEach(b => b.onclick = () => toggleHistory(b.dataset.hist));
  document.querySelectorAll('[data-addto]').forEach(b => b.onclick = () => addToPrompt(b.dataset.addto));
  $('zipAll').onclick = () => zipAll(list);
}

async function toggleHistory(pid) {
  const row = $('hist_' + pid);
  if (!row.hidden) { row.hidden = true; return; }
  row.hidden = false;
  const cell = row.firstElementChild;
  cell.innerHTML = '<span class="muted small">Loading…</span>';
  try {
    const { versions } = await api('/api/admin/projects/' + pid);
    const a = appsCache.find(x => x.id === pid);
    cell.innerHTML = '<div style="display:grid;gap:4px">' + versions.slice().reverse().map((v, i) => `
      <div class="row small" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:4px 0">
        <span><b>Version ${versions.length - i}</b> · ${when(v.created_at)} · ${v.kind === 'ai' ? esc(v.prompt.slice(0, 120)) : '<i>hand edit</i>'}</span>
        <span class="row" style="flex-wrap:nowrap"><button class="btn alt sm" data-vv="${v.id}">View</button><button class="btn go sm" data-vd="${v.id}" data-n="${versions.length - i}">Download</button></span>
      </div>`).join('') + '</div>';
    cell.querySelectorAll('[data-vv]').forEach(b => b.onclick = () => openVersion(b.dataset.vv));
    cell.querySelectorAll('[data-vd]').forEach(b => b.onclick = async () => {
      try {
        const { version: v } = await api('/api/admin/versions/' + b.dataset.vd);
        saveFile(fileName(a.name || a.email, a.title + '-v' + b.dataset.n, v.created_at) + '.html', new Blob([v.html], { type: 'text/html' }));
      } catch (e) { toast(e.message, true); }
    });
  } catch (e) { cell.innerHTML = `<span class="err">${esc(e.message)}</span>`; }
}

async function zipAll(list) {
  const btn = $('zipAll');
  btn.disabled = true;
  const files = [];
  const used = new Set();
  try {
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      btn.textContent = `Gathering ${i + 1} of ${list.length}…`;
      const { version: v } = await api('/api/admin/versions/' + a.latest_id);
      let name = `${clean(a.name || a.email)}/${clean(a.title)}.html`;
      for (let n = 2; used.has(name); n++) name = `${clean(a.name || a.email)}/${clean(a.title)}-${n}.html`;
      used.add(name);
      files.push({ name, text: v.html });
    }
    saveFile(`student-apps_${new Date().toISOString().slice(0, 10)}.zip`, makeZip(files));
    toast(`Downloaded ${files.length} apps`);
  } catch (e) { toast(e.message, true); }
  btn.disabled = false;
  btn.textContent = `Download all ${list.length} (.zip)`;
}

// ---------- Run again: redo a student's build that stopped, charged to the teacher ----------
// cont = true: Continue a build that was cut off, from where it stopped.
async function rerunBuild(usageId, who, cont = false) {
  $('vtitle').textContent = cont ? `Finishing ${who}'s cut-off build` : `Running ${who}'s request again`;
  $('vmeta').textContent = 'Keep this window open until it finishes (usually under 2 minutes). The cost is charged to you, not the student.';
  $('vcode').hidden = true; $('vdl').hidden = true;
  const box = $('vframe');
  box.innerHTML = '<div class="blank"><div><div class="pulse" style="margin:0 auto 10px"></div><b id="rrMsg">Starting…</b></div></div>';
  $('vdlg').showModal();
  $('vdlg').addEventListener('close', () => { $('vcode').hidden = false; activity(); }, { once: true });
  let chars = 0;
  const msg = t => { const m = document.getElementById('rrMsg'); if (m) m.textContent = t; };
  try {
    await stream((cont ? '/api/admin/continue/' : '/api/admin/rerun/') + usageId, {}, {
      start: d => { if (d.continuing) msg('Claude is picking up where it stopped…'); },
      thinking: () => msg('Claude is planning…'),
      text: d => { chars += d.t.length; msg(`Claude is writing… ${Math.round(chars / 1000)}k characters`); },
      done: d => {
        $('vmeta').textContent = `Done. Saved as a new version in ${who}'s app (${fmtCredits(d.version.credits)} credits, charged to you). They'll see it next time they open the app.`;
        box.innerHTML = '';
        const f = makeFrame('Result'); box.appendChild(f); show(f, d.html);
      },
      fail: d => { throw new Error(d.error); },
    });
  } catch (e) {
    $('vmeta').textContent = 'It did not finish: ' + e.message + (e.cutOff ? ' What Claude wrote is saved: in about a minute, use Continue in Activity.' : '');
    box.innerHTML = '';
  }
}

// ---------- message one student ----------
async function messageStudent(email, nm) {
  const box = $('pickBody');
  box.innerHTML = `<div class="row"><h2 style="margin:0">Message ${esc(nm)}</h2><span style="flex:1"></span><button class="btn alt sm" id="pkClose">Close</button></div>
    <p class="small muted" style="margin:0">Only ${esc(nm)} sees this, at the top of their studio, until they click Got it.</p>
    <div class="field"><label for="msgText">Message</label><textarea id="msgText" rows="3" maxlength="1000" placeholder="Great job on your game! Try adding a high score next."></textarea></div>
    <div class="row"><button class="btn go" id="msgSend">Send</button></div>
    <h3 style="margin-top:8px">Earlier messages</h3><div id="msgList" class="small muted">Loading…</div>`;
  $('pkClose').onclick = () => $('pickDlg').close();
  $('pickDlg').showModal();
  const load = async () => {
    const { messages } = await api('/api/admin/messages?email=' + encodeURIComponent(email));
    $('msgList').innerHTML = messages.length ? messages.map(m => `<div style="border-bottom:1px solid var(--line);padding:6px 0"><span style="color:var(--ink)">${esc(m.text)}</span><br>${when(m.created_at)} · ${m.read_at ? 'read ' + when(m.read_at) : '<b style="color:var(--amber-d)">not read yet</b>'}</div>`).join('') : 'None yet.';
  };
  load().catch(() => {});
  $('msgSend').onclick = async () => {
    try {
      await api('/api/admin/messages', { json: { email, text: $('msgText').value } });
      $('msgText').value = '';
      toast(`Sent to ${nm}`);
      load();
    } catch (e) { toast(e.message, true); }
  };
}

// ---------- showcase: prompts, the apps in each, and votes ----------
const GALLERY_URL = () => new URL('gallery.html', location.href).href;
const statusName = { draft: 'Getting ready', voting: 'Voting', closed: 'Closed' };

async function showcase() {
  await loadOverview();
  const { challenges, gallery_code } = await api('/api/admin/showcase');
  const link = `${GALLERY_URL()}?code=${encodeURIComponent(gallery_code)}`;
  const next = Math.max(0, ...challenges.map(c => c.number)) + 1;
  $('view').innerHTML = `
    <div class="card" style="margin-bottom:16px">
      <h3>Gallery for testers</h3>
      <p class="small" style="margin:0 0 8px">Anyone with this link (or the code) can try the apps in prompts set to <b>Voting</b> or <b>Closed</b> and vote, one vote per prompt. No account needed.</p>
      <div class="row"><input type="text" readonly value="${esc(link)}" id="glink" style="flex:1;min-width:260px" aria-label="Gallery link">
        <button class="btn go sm" id="gcopy">Copy link</button><a class="btn alt sm" href="${esc(link)}" target="_blank" rel="noopener">Open it</a></div>
      <p class="small muted" style="margin:6px 0 0">Code: <b>${esc(gallery_code)}</b> · <button class="btn ghost sm" id="gnew">Make a new code</button> (the old link stops working)</p>
    </div>
    <div class="card" style="margin-bottom:16px">
      <h3>Add a prompt</h3>
      <form id="cform" class="row" style="align-items:flex-end;gap:10px">
        <div class="field" style="width:90px;margin:0"><label for="cnum">Number</label><input type="number" id="cnum" min="0" value="${next}"></div>
        <div class="field" style="width:180px;margin:0"><label for="ccat">Category</label><input type="text" id="ccat" maxlength="60" placeholder="Games" list="cats"></div>
        <div class="field" style="flex:1;min-width:240px;margin:0"><label for="cprompt">Prompt</label><input type="text" id="cprompt" maxlength="2000" placeholder="The prompt you gave the class"></div>
        <button class="btn go" type="submit">Add prompt</button>
      </form>
      <datalist id="cats">${[...new Set(challenges.map(c => c.category).filter(Boolean))].map(c => `<option value="${esc(c)}">`).join('')}</datalist>
    </div>
    <div class="tablewrap"><table>
      <thead><tr><th>#</th><th>Category</th><th>Prompt</th><th>Status</th><th class="n">Apps</th><th class="n">Votes</th><th></th></tr></thead>
      <tbody>${challenges.map(c => `<tr>
        <td class="num"><b>${c.number || ''}</b></td><td>${esc(c.category)}</td><td class="prompt small">${esc(c.prompt.length > 160 ? c.prompt.slice(0, 160) + '…' : c.prompt)}</td>
        <td><span class="chip ${c.status === 'voting' ? 'ok' : c.status === 'closed' ? '' : 'wait'}">${statusName[c.status]}</span>${c.winner_entry_id ? ' 🏆' : ''}</td>
        <td class="n">${c.apps}</td><td class="n">${c.votes}</td>
        <td><button class="btn go sm" data-open="${c.id}">Open</button></td></tr>`).join('') || '<tr><td colspan="7" class="muted">No prompts yet. Add your first one above.</td></tr>'}</tbody>
    </table></div>`;
  $('gcopy').onclick = () => { navigator.clipboard.writeText(link).then(() => toast('Link copied'), () => { $('glink').select(); toast('Press Ctrl+C to copy'); }); };
  $('gnew').onclick = async () => { await api('/api/admin/showcase/new-code', { json: {} }); toast('New code made'); showcase(); };
  $('cform').onsubmit = async e => {
    e.preventDefault();
    try {
      const { id: cid } = await api('/api/admin/challenges', { json: { number: $('cnum').value, category: $('ccat').value, prompt: $('cprompt').value } });
      toast('Prompt added. Now add the apps.');
      openChallenge(cid);
    } catch (er) { toast(er.message, true); }
  };
  document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => openChallenge(b.dataset.open));
}

async function openChallenge(cid) {
  const { challenge: c, entries, voters } = await api('/api/admin/challenges/' + cid);
  const top = Math.max(0, ...entries.map(e => e.votes));
  $('view').innerHTML = `
    <p><button class="btn alt sm" id="cback">← All prompts</button></p>
    <div class="card" style="margin-bottom:16px">
      <form id="cedit" class="row" style="align-items:flex-end;gap:10px">
        <div class="field" style="width:90px;margin:0"><label for="enum">Number</label><input type="number" id="enum" min="0" value="${c.number}"></div>
        <div class="field" style="width:180px;margin:0"><label for="ecat">Category</label><input type="text" id="ecat" maxlength="60" value="${esc(c.category)}"></div>
        <div class="field" style="flex:1;min-width:240px;margin:0"><label for="eprompt">Prompt</label><input type="text" id="eprompt" maxlength="2000" value="${esc(c.prompt)}"></div>
        <button class="btn alt" type="submit">Save</button>
      </form>
      <div class="row" style="margin-top:12px;gap:14px">
        <span class="small"><b>Status:</b></span>
        ${['draft', 'voting', 'closed'].map(st => `<button class="btn sm ${c.status === st ? '' : 'alt'}" data-st="${st}">${statusName[st]}</button>`).join('')}
        <label class="check" style="margin:0"><input type="checkbox" id="anon" ${c.anonymous ? 'checked' : ''}> Hide student names from testers (show "App 1, App 2…")</label>
      </div>
      <p class="small muted" style="margin:8px 0 0">Getting ready: hidden from testers. Voting: testers can try the apps and vote. Closed: voting stops and the winner shows with a trophy.</p>
    </div>
    <div class="row" style="justify-content:space-between;margin-bottom:8px">
      <h2 style="margin:0">Apps in this prompt (${entries.length})</h2>
      <div class="row"><button class="btn go sm" id="addApps">+ Add apps</button><button class="btn warn sm" id="buildFor">Build for a student</button><button class="btn ghost sm" id="cdel">Delete prompt</button></div>
    </div>
    <div class="tablewrap"><table>
      <thead><tr><th>Student</th><th>App</th><th>Testers see</th><th class="n">Votes</th><th></th></tr></thead>
      <tbody>${entries.map((e, i) => `<tr>
        <td>${esc(e.name || e.email)}</td><td><b>${esc(e.title || '')}</b>${e.latest_id !== e.version_id ? ' <span class="chip wait" title="The student has a newer version">newer version</span>' : ''}</td>
        <td class="small">${c.anonymous ? 'App ' + (i + 1) : esc((e.name || '') + ': ' + (e.title || ''))}</td>
        <td class="n">${e.votes}${e.votes && e.votes === top ? ' ⭐' : ''}</td>
        <td><div class="row" style="flex-wrap:nowrap">
          <button class="btn alt sm" data-v="${e.version_id}">View</button>
          ${e.latest_id !== e.version_id ? `<button class="btn ghost sm" data-latest="${e.project_id}">Use newest</button>` : ''}
          <button class="btn sm ${c.winner_entry_id === e.id ? 'warn' : 'alt'}" data-win="${e.id}">${c.winner_entry_id === e.id ? '🏆 Winner' : 'Pick as winner'}</button>
          <button class="btn ghost sm" data-rm="${e.id}">Remove</button>
        </div></td></tr>`).join('') || '<tr><td colspan="5" class="muted">No apps yet. Click + Add apps.</td></tr>'}</tbody>
    </table></div>
    ${voters.length ? `<h3 style="margin-top:16px">Who voted (${voters.length})</h3><p class="small">${voters.map(v => esc(v.judge_name)).join(', ')}</p>` : ''}`;
  const patch = async (b, msg) => { try { await api('/api/admin/challenges/' + c.id, { method: 'PATCH', json: b }); if (msg) toast(msg); openChallenge(c.id); } catch (e) { toast(e.message, true); } };
  $('cback').onclick = showcase;
  $('cedit').onsubmit = e => { e.preventDefault(); patch({ number: $('enum').value, category: $('ecat').value, prompt: $('eprompt').value }, 'Saved'); };
  document.querySelectorAll('[data-st]').forEach(b => b.onclick = () => patch({ status: b.dataset.st }, statusName[b.dataset.st]));
  $('anon').onchange = e => patch({ anonymous: e.target.checked });
  document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => openVersion(b.dataset.v));
  document.querySelectorAll('[data-win]').forEach(b => b.onclick = () => patch({ winner_entry_id: c.winner_entry_id === b.dataset.win ? null : b.dataset.win }, c.winner_entry_id === b.dataset.win ? 'Winner removed' : 'Winner picked'));
  document.querySelectorAll('[data-latest]').forEach(b => b.onclick = async () => { await api(`/api/admin/challenges/${c.id}/apps`, { json: { project_ids: [b.dataset.latest] } }); toast('Now showing the newest version'); openChallenge(c.id); });
  document.querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => {
    if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Click again to remove'; return; }
    await api('/api/admin/entries/' + b.dataset.rm, { method: 'DELETE' }); toast('Removed'); openChallenge(c.id);
  });
  $('cdel').onclick = async () => {
    if ($('cdel').dataset.armed !== '1') { $('cdel').dataset.armed = '1'; $('cdel').textContent = 'Click again to delete the prompt and its votes'; return; }
    await api('/api/admin/challenges/' + c.id, { method: 'DELETE' }); toast('Prompt deleted'); showcase();
  };
  $('addApps').onclick = () => pickApps(c, entries);
  $('buildFor').onclick = () => buildForStudent(c);
}

// Choose student apps to put in a prompt.
async function pickApps(c, entries) {
  const all = (await api('/api/admin/apps')).apps.filter(a => !a.deleted && a.versions > 0);
  const inIt = new Set(entries.map(e => e.project_id));
  const box = $('pickBody');
  box.innerHTML = `<div class="row"><h2 style="margin:0">Add apps to ${c.number ? 'Prompt ' + c.number : 'this prompt'}</h2><span style="flex:1"></span><button class="btn alt sm" id="pkClose">Close</button></div>
    <div class="row"><input type="text" id="pkq" placeholder="Search by student or app name" style="width:280px" aria-label="Search apps"><span class="small muted">Each app is added at its newest version.</span></div>
    <div class="tablewrap" style="max-height:55vh;overflow:auto"><table><thead><tr><th></th><th>Student</th><th>App</th><th>Last changed</th><th></th></tr></thead><tbody id="pkRows"></tbody></table></div>
    <div class="row"><button class="btn go" id="pkAdd">Add selected</button><span class="small muted" id="pkCount"></span></div>`;
  const chosen = new Set();
  const paint = () => {
    const q = $('pkq').value.toLowerCase();
    $('pkRows').innerHTML = all.filter(a => !q || (a.name || '').toLowerCase().includes(q) || a.title.toLowerCase().includes(q)).map(a => `<tr>
      <td>${inIt.has(a.id) ? '<span class="chip ok">added</span>' : `<input type="checkbox" data-pick="${a.id}" ${chosen.has(a.id) ? 'checked' : ''} aria-label="Add ${esc(a.title)}">`}</td>
      <td>${esc(a.name || a.email)}</td><td><b>${esc(a.title)}</b></td><td class="small">${when(a.updated_at)}</td>
      <td><button class="btn ghost sm" data-pv="${a.latest_id}">View</button></td></tr>`).join('');
    document.querySelectorAll('[data-pick]').forEach(cb => cb.onchange = () => { cb.checked ? chosen.add(cb.dataset.pick) : chosen.delete(cb.dataset.pick); $('pkCount').textContent = chosen.size ? `${chosen.size} selected` : ''; });
    document.querySelectorAll('[data-pv]').forEach(b => b.onclick = () => { $('pickDlg').close(); openVersion(b.dataset.pv); $('vdlg').addEventListener('close', () => $('pickDlg').showModal(), { once: true }); });
  };
  $('pkq').oninput = paint;
  $('pkClose').onclick = () => $('pickDlg').close();
  $('pkAdd').onclick = async () => {
    if (!chosen.size) { toast('Tick the apps to add first.', true); return; }
    const { added } = await api(`/api/admin/challenges/${c.id}/apps`, { json: { project_ids: [...chosen] } });
    $('pickDlg').close();
    toast(`Added ${added} app${added === 1 ? '' : 's'}`);
    openChallenge(c.id);
  };
  paint();
  $('pickDlg').showModal();
}

// From the Student apps tab: put one app into a prompt.
async function addToPrompt(pid) {
  const { challenges } = await api('/api/admin/showcase');
  const box = $('pickBody');
  box.innerHTML = `<div class="row"><h2 style="margin:0">Add to a prompt</h2><span style="flex:1"></span><button class="btn alt sm" id="pkClose">Close</button></div>
    ${challenges.length ? `<div style="display:grid;gap:6px">${challenges.map(c => `<button class="btn alt" style="justify-content:flex-start;white-space:normal;text-align:left" data-into="${c.id}"><b>${c.number ? 'Prompt ' + c.number : 'Prompt'}</b>&nbsp;${c.category ? '· ' + esc(c.category) + ' ·' : '·'}&nbsp;<span style="font-weight:400">${esc(c.prompt.slice(0, 90))}</span></button>`).join('')}</div>`
      : '<p>No prompts yet. Make one in the <a href="#showcase">Showcase</a> tab first.</p>'}`;
  $('pkClose').onclick = () => $('pickDlg').close();
  document.querySelectorAll('[data-into]').forEach(b => b.onclick = async () => {
    await api(`/api/admin/challenges/${b.dataset.into}/apps`, { json: { project_ids: [pid] } });
    $('pickDlg').close();
    toast('Added to the prompt');
  });
  $('pickDlg').showModal();
}

// ---------- build an app for a student (e.g. one who missed a prompt), charged to the teacher ----------
async function buildForStudent(c) {
  const d = ov || await loadOverview();
  const kids = d.students.filter(x => x.role === 'student').sort((a, b) => a.name.localeCompare(b.name));
  const box = $('pickBody');
  box.innerHTML = `<div class="row"><h2 style="margin:0">Build an app for a student</h2><span style="flex:1"></span><button class="btn alt sm" id="pkClose">Close</button></div>
    <p class="small muted" style="margin:0">Claude builds it now and saves it as a new app in the student's account. It's charged to you, not the student.</p>
    <div class="row" style="gap:12px;align-items:flex-end">
      <div class="field" style="min-width:220px;margin:0"><label for="bfWho">Student</label><select id="bfWho"><option value="">Choose…</option>${kids.map(k => `<option value="${esc(k.email)}">${esc(k.name)}</option>`).join('')}</select></div>
      <div class="field" style="min-width:200px;margin:0"><label for="bfModel">Model</label><select id="bfModel"><option value="haiku">Haiku (fast, cheapest)</option><option value="sonnet" selected>Sonnet (better apps)</option><option value="opus">Opus (best, most credits)</option></select></div>
    </div>
    <div class="field"><label for="bfPrompt">Prompt</label><textarea id="bfPrompt" rows="5" maxlength="6000">${esc(c.prompt)}</textarea></div>
    <label class="check"><input type="checkbox" id="bfAdd" checked> Add it to ${c.number ? 'Prompt ' + c.number : 'this prompt'} in the Showcase when it's done</label>
    <div class="row"><button class="btn go" id="bfGo">Build</button><span class="small muted" id="bfMsg"></span></div>
    <div class="frame" id="bfFrame" style="height:380px;display:none"></div>`;
  $('pkClose').onclick = () => $('pickDlg').close();
  $('pickDlg').showModal();
  $('pickDlg').addEventListener('close', () => openChallenge(c.id), { once: true });
  $('bfGo').onclick = async () => {
    const email = $('bfWho').value;
    if (!email) { toast('Choose the student first.', true); return; }
    const who = $('bfWho').selectedOptions[0].textContent;
    $('bfGo').disabled = true; $('pkClose').disabled = true;
    const msg = t => { $('bfMsg').textContent = t; };
    msg('Starting… keep this window open until it says Done.');
    let pid = null, chars = 0;
    try {
      await stream('/api/admin/build-for', { email, prompt: $('bfPrompt').value, model: $('bfModel').value }, {
        start: d2 => { pid = d2.project_id; },
        thinking: () => msg('Claude is planning… keep this window open.'),
        text: d2 => { chars += d2.t.length; msg(`Claude is writing… ${Math.round(chars / 1000)}k characters. Keep this window open.`); },
        done: async d2 => {
          if ($('bfAdd').checked && pid) await api(`/api/admin/challenges/${c.id}/apps`, { json: { project_ids: [pid] } }).catch(() => {});
          msg(`Done: saved in ${who}'s apps${$('bfAdd').checked ? ' and added to this prompt' : ''} (${fmtCredits(d2.version.credits)} credits, charged to you).`);
          const fr = $('bfFrame'); fr.style.display = 'block'; fr.innerHTML = '';
          const f = makeFrame('New app'); fr.appendChild(f); show(f, d2.html);
        },
        fail: d2 => { throw new Error(d2.error); },
      });
    } catch (e) { msg('It did not finish: ' + e.message + (e.cutOff || /Continue/.test(e.message) ? ' What Claude wrote is saved: use Continue in Activity to finish it.' : '')); $('bfGo').disabled = false; }
    $('pkClose').disabled = false;
  };
}

// ---------- give a student credits directly ----------
function giveCredits(email, nm) {
  const box = $('pickBody');
  box.innerHTML = `<div class="row"><h2 style="margin:0">Give ${esc(nm)} credits</h2><span style="flex:1"></span><button class="btn alt sm" id="pkClose">Close</button></div>
    <p class="small muted" style="margin:0">They work like bonus credits: used after ${esc(nm)}'s daily credits run out, and they last until the end of the month. They don't use up ${esc(nm)}'s bonus requests. ${esc(nm)} gets a message saying you gave them.</p>
    <div class="row" style="gap:12px;align-items:flex-end">
      <div class="field" style="width:140px;margin:0"><label for="gAmt">Credits</label><input type="number" id="gAmt" min="1" max="1000" value="20"></div>
      <div class="field" style="flex:1;min-width:240px;margin:0"><label for="gNote">Note (optional)</label><input type="text" id="gNote" maxlength="300" placeholder="For finishing your Prompt 5 game."></div>
      <button class="btn go" id="gGo">Give credits</button>
    </div>
    <p class="small muted" id="gMsg" style="margin:0"></p>`;
  $('pkClose').onclick = () => $('pickDlg').close();
  $('gGo').onclick = async () => {
    try {
      const r = await api('/api/admin/give-credits', { json: { email, amount: Number($('gAmt').value), note: $('gNote').value } });
      $('gMsg').textContent = `Done. ${nm} now has ${fmtCredits(r.bonus.left)} bonus credits for this month.`;
      toast(`Gave ${nm} ${$('gAmt').value} credits`);
    } catch (e) { toast(e.message, true); }
  };
  $('pickDlg').showModal();
}

// ---------- connection requests: websites a student's app wants to use ----------
let connFilter = 'pending';
async function connections() {
  await loadOverview();
  const { connections: rows } = await api('/api/admin/connections?status=' + connFilter);
  $('view').innerHTML = `
    <p class="small muted">Student apps can't use the internet unless you approve a website here${ov.settings.maps_enabled !== false ? ' (maps are already allowed in Limits and settings)' : ''}. An approval applies to that one app. The student gets a message either way.</p>
    <div class="row" style="margin-bottom:12px">${['pending', 'approved', 'denied', 'all'].map(f => `<button class="btn sm ${f === connFilter ? '' : 'alt'}" data-cf="${f}">${f[0].toUpperCase() + f.slice(1)}</button>`).join('')}</div>
    <div id="connList">${rows.length ? '' : `<p class="muted">No ${connFilter === 'all' ? '' : connFilter + ' '}connection requests.</p>`}</div>`;
  document.querySelectorAll('[data-cf]').forEach(b => b.onclick = () => { connFilter = b.dataset.cf; connections(); });
  for (const r of rows) {
    const el = document.createElement('div');
    el.className = 'card';
    el.style.marginBottom = '12px';
    el.innerHTML = `
      <div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(r.name || r.email)} wants "${esc(r.title || 'an app')}" to connect to <span style="font-family:var(--font-code)">${esc(r.host)}</span></h3>
        <span class="small muted">${when(r.created_at)}${r.status !== 'pending' ? ` · <span class="chip ${r.status === 'approved' ? 'ok' : 'bad'}">${r.status}</span>` : ''}</span></div>
      <blockquote style="margin:8px 0;padding:8px 12px;background:var(--paper);border-left:4px solid var(--amber);border-radius:0 8px 8px 0;white-space:pre-wrap">${esc(r.reason)}</blockquote>
      <p class="small muted" style="margin:0 0 8px">Check it's a site you trust: <a href="https://${esc(r.host)}" target="_blank" rel="noopener">https://${esc(r.host)}</a>. Approving lets this app load pages, pictures, scripts and data from that address.</p>
      ${r.status === 'pending' ? `<div class="field"><label for="cn_${r.id}">Note to the student (optional)</label><input type="text" id="cn_${r.id}"></div>
      <div class="row"><button class="btn go sm" data-cd="approved">Approve</button><button class="btn bad sm" data-cd="denied">Deny</button></div>` : (r.teacher_note ? `<p class="small" style="margin:0"><b>Your note:</b> ${esc(r.teacher_note)}</p>` : '')}`;
    $('connList').appendChild(el);
    el.querySelectorAll('[data-cd]').forEach(b => b.onclick = async () => {
      try { await api('/api/admin/connections/' + r.id, { json: { status: b.dataset.cd, note: $('cn_' + r.id).value } }); toast(b.dataset.cd === 'approved' ? 'Approved' : 'Denied'); connections(); }
      catch (e) { toast(e.message, true); }
    });
  }
}
