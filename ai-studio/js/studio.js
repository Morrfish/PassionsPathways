// Student studio: pick a template, build with Claude, preview, edit, ask to download.
import { CONFIG } from './config.js';
import { api, stream, requireSession, signOut, esc, fmtCredits, when, toast, ApiError } from './api.js';
import { TEMPLATES, FREE, findTemplate } from './templates.js';
import { makeFrame, show } from './preview.js';

const S = requireSession();
const $ = id => document.getElementById(id);
// Prices in credits per million tokens [reading, writing] (1 credit = $0.01). Keep in step with worker/src/ai.js.
const PRICE = { haiku: [10, 50], sonnet: [200, 1000], opus: [400, 2000] };
const FAMILY = { haiku: 'claude-haiku', sonnet: 'claude-sonnet', opus: 'claude-opus' };

const st = {
  me: null, projects: [], cur: null, // cur: { project, versions, requests, viewId, html, cache }
  busy: false, tab: 'preview', explain: '', coach: '', model: null,
  pics: [], // reference pictures for the next build: { media_type, data, url }
  device: 'computer', // preview size: computer | tablet | phone
  appError: null,     // last error the app hit in the preview: { msg, line }
};

if (S) init();

async function init() {
  $('signout').onclick = signOut;
  $('newBtn').onclick = () => openHome();
  try {
    await refreshMe();
    loadMessages();
    await loadProjects();
  } catch (e) { toast(e.message, true); }
  const want = location.hash.slice(1);
  if (want && st.projects.some(p => p.id === want)) openProject(want); else openHome();
  window.addEventListener('hashchange', () => {
    const h = location.hash.slice(1);
    if (st.busy && st.cur && h !== st.cur.project.id) { history.replaceState(null, '', '#' + st.cur.project.id); busyBlock(); return; }
    if (!h) openHome(); else if (!st.cur || st.cur.project.id !== h) openProject(h);
  });
}

// ---------- top bar ----------
async function refreshMe() {
  st.me = await api('/api/me');
  const { user, limits, spent, settings } = st.me;
  $('who').textContent = user.name;
  $('teacherLink').hidden = user.role !== 'teacher';
  if (!st.model || !settings.models.some(m => m.id === st.model)) st.model = settings.default_model;
  paintMeter(spent);
  const msgs = [];
  const ann = $('announce');
  ann.hidden = !settings.announcement;
  ann.innerHTML = settings.announcement ? `<b>Message from ${esc(CONFIG.TEACHER_NAME)}:</b> ${esc(settings.announcement)}` : '';
  if (st.me.mock) msgs.push(['info', 'Test mode: builds use a sample app, not the real Claude. No real cost.']);
  if (user.status === 'blocked') msgs.push(['', 'Your access to AI Studio is paused. Talk to your teacher.']);
  else if (user.status === 'pending') msgs.push(['', 'Welcome! Your teacher needs to let you in before you can build. You can look at the templates until then.']);
  else if (settings.paused && user.role !== 'teacher') msgs.push(['', 'Your teacher has paused AI Studio. You can still look at and edit your apps.']);
  else if (!settings.open && user.role !== 'teacher') msgs.push(['', `AI Studio builds are open ${settings.hours.start} to ${settings.hours.end} on school days.`]);
  const b = $('banner');
  b.hidden = !msgs.length;
  if (msgs.length) { b.className = 'banner ' + msgs[0][0]; b.textContent = msgs.map(m => m[1]).join(' '); }
  $('app').classList.toggle('with-banner', !!msgs.length);
}

function paintMeter(spent) {
  if (spent) st.me.spent = spent;
  const { limits } = st.me;
  const sp = st.me.spent;
  const leftDay = Math.max(0, limits.daily - sp.today);
  const leftWeek = Math.max(0, limits.weekly - sp.week);
  const left = Math.min(leftDay, leftWeek);
  const b = st.me.bonus;
  const bonusLeft = b ? b.left : 0;
  const pct = limits.daily ? Math.max(0, Math.min(100, (leftDay / limits.daily) * 100)) : 0;
  $('meterText').textContent = st.me.user.role === 'teacher' ? `${fmtCredits(sp.today)} credits used today`
    : `${fmtCredits(left)} credits left` + (bonusLeft > 0 ? ` + ${fmtCredits(bonusLeft)} bonus` : '');
  $('meterBar').style.width = pct + '%';
  $('meter').className = 'meter' + (left <= 0 && bonusLeft <= 0 ? ' out' : pct < 25 ? ' low' : '');
  $('meter').title = `Today: ${fmtCredits(sp.today)} of ${limits.daily} used. This week: ${fmtCredits(sp.week)} of ${limits.weekly} used. 1 credit = 1 cent of AI cost.`
    + (b ? ` Bonus this month: ${fmtCredits(b.left)} left, ${b.requests_left} request${b.requests_left === 1 ? '' : 's'} left.` : '');
  // Offer bonus credits when a student is running low.
  $('bonusWait').hidden = !(b && b.pending);
  $('bonusBtn').hidden = !(b && !b.pending && b.requests_left > 0 && left + bonusLeft < 10);
  $('bonusBtn').onclick = askBonus;
}

function askBonus() {
  const b = st.me.bonus;
  const d = $('bonusDlg');
  $('bonusInfo').innerHTML = `Your teacher can give you <b>${b.amount} more credits</b>. You can ask ${b.requests_left === 1 ? '<b>1 more time</b>' : `<b>${b.requests_left} times</b>`} this month.`;
  $('bonusErr').textContent = '';
  $('bonusReason').value = '';
  d.showModal();
  d.onclose = async () => {
    if (d.returnValue !== 'send') return;
    try {
      const r = await api('/api/bonus', { json: { reason: $('bonusReason').value } });
      st.me.bonus = r.bonus;
      paintMeter();
      toast('Sent to your teacher');
    } catch (e) { $('bonusErr').textContent = e.message; d.showModal(); }
  };
}

// ---------- project list ----------
async function loadProjects() {
  st.projects = (await api('/api/projects')).projects;
  paintList();
}

function statusChip(s) {
  if (s === 'approved') return 'Approved to download';
  if (s === 'pending') return 'Waiting for teacher';
  if (s === 'denied') return 'Download not approved';
  return '';
}

function paintList() {
  const el = $('plist');
  if (!st.projects.length) { el.innerHTML = '<div class="empty">No apps yet. Pick a template to start.</div>'; return; }
  el.innerHTML = st.projects.map(p => `
    <button data-id="${p.id}" class="${st.cur && st.cur.project.id === p.id ? 'on' : ''}">
      <span class="t">${esc(p.title)}</span>
      <span class="s">${p.versions} version${p.versions === 1 ? '' : 's'}${p.request_status ? ' · ' + statusChip(p.request_status) : ''}</span>
    </button>`).join('');
  el.querySelectorAll('button').forEach(b => b.onclick = () => { if (busyBlock()) return; location.hash = b.dataset.id; });
}

// ---------- home: template gallery ----------
function openHome() {
  st.cur = null;
  if (location.hash) history.replaceState(null, '', location.pathname);
  paintList();
  const free = st.me && st.me.settings.free_prompt;
  $('stage').innerHTML = `
    <div class="home">
      <h1>Start a new app</h1>
      <p class="muted">Pick a template and fill in the blanks, or describe your own idea. You can keep changing it after the first build.</p>
      <div class="howto">
        <div><b>1. Describe it</b>Be specific: who it's for, what's on the screen, what the buttons do.</div>
        <div><b>2. Build and test</b>Claude writes the code. Try it in the preview. Look for bugs.</div>
        <div><b>3. Improve it</b>Ask for changes, or edit the code yourself. Every version is saved.</div>
        <div><b>4. Share it</b>Write a short reflection and ask your teacher to approve a download.</div>
      </div>
      <div class="tgrid">
        ${TEMPLATES.map(t => `<button class="tcard" data-t="${t.id}"><span class="lvl">${esc(t.level)}</span><b>${esc(t.name)}</b><p>${esc(t.blurb)}</p></button>`).join('')}
        ${free ? `<button class="tcard free" data-t="free"><span class="lvl">${esc(FREE.level)}</span><b>${esc(FREE.name)}</b><p>${esc(FREE.blurb)}</p></button>` : ''}
      </div>
      <p class="small muted" style="margin-top:18px">Credits: 1 credit is 1 cent of AI cost. Fast models use less than 1 credit per build; stronger models use more. Changes are cheaper than first builds: Claude only rewrites the parts that change.</p>
    </div>`;
  $('stage').querySelectorAll('.tcard').forEach(b => b.onclick = () => { if (!busyBlock()) newProject(b.dataset.t); });
}

async function newProject(templateId) {
  try {
    const { project } = await api('/api/projects', { json: { template_id: templateId } });
    await loadProjects();
    location.hash = project.id;
  } catch (e) { toast(e.message, true); }
}

// ---------- workspace ----------
async function openProject(pid) {
  try {
    const d = await api('/api/projects/' + pid);
    const last = d.versions[d.versions.length - 1];
    st.cur = { project: d.project, versions: d.versions, requests: d.requests, viewId: last ? last.id : null, html: d.html, cache: {}, stopped: d.stopped, connections: d.connections || [], net: d.net || { maps: false, hosts: [] } };
    if (last) st.cur.cache[last.id] = d.html;
    st.cur.assets = await loadAssets(pid);
    st.explain = ''; st.coach = ''; st.pics = [];
    st.tab = 'preview';
    paintList();
    paintWork();
  } catch (e) {
    toast(e.message, true);
    openHome();
  }
}

function viewed() { return st.cur.versions.find(v => v.id === st.cur.viewId) || null; }

function requestFor(vid) {
  const rs = st.cur.requests.filter(r => r.version_id === vid);
  return rs[rs.length - 1] || null;
}

function paintWork() {
  const c = st.cur;
  const t = findTemplate(c.project.template_id) || FREE;
  const first = !c.versions.length;
  const models = st.me.settings.models;
  const cap = st.me.user.role === 'teacher' ? 6000 : st.me.settings.max_prompt_chars;

  $('stage').innerHTML = `
  <div class="work">
    <div class="whead">
      <label class="titlewrap" title="Click to rename your app"><input class="title" id="title" value="${esc(c.project.title)}" aria-label="App name (click to rename)" maxlength="80"><span aria-hidden="true">✎</span></label>
      <span class="chip">${esc(t.name)}</span>
      <span class="spacer"></span>
      <span id="dlArea" class="row"></span>
      <button class="btn ghost sm" id="copyBtn" title="Start a new app from this version">Make a copy</button>
      <button class="btn ghost sm" id="delBtn" title="Delete this app">Delete</button>
    </div>
    <div class="wbody">
      <section class="panel" aria-label="Build">
        <div class="card">
          <h3>${first ? 'Build your app' : 'Ask for a change'}</h3>
          ${first && t.id !== 'free' ? t.fields.map(f => `
            <div class="field"><label for="f_${f.id}">${esc(f.label)}</label>
            <input type="text" id="f_${f.id}" data-field="${f.id}" placeholder="${esc(f.placeholder)}" maxlength="300"></div>`).join('') : ''}
          <div class="field">
            <label for="prompt">${first ? (t.id === 'free' ? 'Describe your app' : 'Anything else? (optional)') : 'What should change?'}</label>
            ${!first ? `<span class="hint">Changes start from the version you're looking at${c.viewId !== c.versions[c.versions.length - 1].id ? ' (an older version)' : ''}.</span>` : ''}
            <textarea id="prompt" rows="${first && t.id === 'free' ? 6 : 4}" maxlength="${cap}" placeholder="${first ? (t.id === 'free' ? 'A study timer for 10th graders with a 25-minute work mode, a 5-minute break mode, and a big start button...' : 'Make the buttons bigger and use a space theme') : 'Add a timer for each question, and make the correct answer flash green'}"></textarea>
            <span class="hint" id="pcount"></span>
            <span class="hint">Tip: describe the look too: art style (cartoon, pixel, cozy), colors, and what characters wear or hold.${st.me.settings.maps ? ' <b>Maps are on:</b> ask for a Google Map of a place, or a map with your own pins.' : ''}</span>
          </div>
          <div class="field">
            <label>Pictures <span class="hint">(optional, up to 4)</span></label>
            <span class="hint"><b>Guide</b>: Claude looks at it for layout, colors or style. <b>In my app</b>: the picture itself goes into your app, as buttons, icons, characters, a logo or a background. Say how to use it, like "use my picture as the Start button". Click the label under a picture to switch. You can also paste a picture into the box above. <b>Pictures are free:</b> your teacher covers them.</span>
            <div class="pics" id="pics">
              ${st.pics.map((p, i) => `<div class="picbox"><div class="pic"><img src="${p.url}" alt="Picture ${i + 1}"><button type="button" class="picx" data-rm="${i}" aria-label="Remove picture ${i + 1}">×</button></div><button type="button" class="picuse ${p.use ? 'on' : ''}" data-use="${i}" aria-pressed="${!!p.use}">${p.use ? 'In my app' : 'Guide'}</button></div>`).join('')}
              ${st.pics.length < 4 ? '<button type="button" class="picadd" id="picAdd">+ Add</button>' : ''}
            </div>
            <input type="file" id="picInput" accept="image/*" multiple hidden>
            ${(c.assets || []).length ? `<div class="mypics"><span class="hint">Your pictures in this app. Ask for changes like "make ${c.assets[0].name} the background":</span>
              <div class="pics">${c.assets.map(a => `<div class="picbox"><div class="pic"><img src="data:${a.media_type};base64,${a.data}" alt="${a.name}"></div><span class="picname">${a.name}</span></div>`).join('')}</div></div>` : ''}
          </div>
          <div class="field">
            <label for="model">Model</label>
            <select id="model">${models.map(m => `<option value="${m.id}" ${m.id === st.model ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}</select>
            <span class="cost" id="costHint"></span>
          </div>
          <div class="row">
            <button class="btn go" id="buildBtn">${first ? 'Build it' : 'Make the change'}</button>
            <button class="btn alt sm" id="coachBtn" title="Claude gives tips on your prompt (uses a little credit)">Check my prompt</button>
          </div>
          <p class="err" id="buildErr" role="alert"></p>
          ${c.stopped ? (c.stopped.saved_chars
            ? `<div class="coach" style="margin-top:8px"><b>Your last build was cut off after ${Math.round(c.stopped.saved_chars / 1000)}k characters.</b> Everything Claude wrote is saved. Continue asks Claude to finish it from where it stopped (it only costs the new part). <div class="row" style="margin-top:6px"><button type="button" class="btn go sm" id="contBtn">Continue building</button><button type="button" class="btn alt sm" id="restoreBtn">Put my request back</button></div></div>`
            : `<div class="coach" style="margin-top:8px"><b>Your last build stopped before it finished.</b> This happens if the page is closed or the build runs too long. It didn't cost you anything. <button type="button" class="btn alt sm" id="restoreBtn" style="margin-top:6px">Put my request back</button></div>`) : ''}
          ${st.coach ? `<div class="coach" style="margin-top:8px"><b>Prompt tips</b>\n${esc(st.coach)}</div>` : ''}
        </div>
        ${st.explain ? `<div class="explain"><b>About this code</b>\n${esc(st.explain)}</div>` : ''}
        <div class="card">
          <h3>Online connections</h3>
          <p class="small muted" style="margin:0 0 6px">Apps can't use the internet unless your teacher approves a website or service${st.me.settings.maps ? ' (maps are already allowed)' : ''}.</p>
          ${c.connections.length ? `<div style="display:grid;gap:4px;margin-bottom:8px">${c.connections.map(n => `<div class="row small" style="justify-content:space-between;flex-wrap:nowrap"><span style="overflow-wrap:anywhere"><b>${esc(n.host)}</b></span><span class="chip ${n.status === 'approved' ? 'ok' : n.status === 'pending' ? 'wait' : 'bad'}" title="${esc(n.teacher_note)}">${n.status === 'approved' ? 'approved' : n.status === 'pending' ? 'waiting' : 'not approved'}</span></div>`).join('')}</div>` : ''}
          <button type="button" class="btn alt sm" id="connBtn">Ask to connect to a website</button>
        </div>
        <div>
          <h3>Versions</h3>
          ${c.viewId && c.versions.length && c.viewId !== c.versions[c.versions.length - 1].id ? `<div class="coach" style="margin-bottom:8px">You're looking at <b>version ${c.versions.findIndex(v => v.id === c.viewId) + 1}</b>, an older one. <button type="button" class="btn go sm" id="restoreVer" style="margin-top:6px">Restore this version</button><br><span class="small">It becomes your newest version. Nothing is deleted, and it's free.</span></div>` : ''}
          <div class="history" id="history">${c.versions.length ? '' : '<p class="small muted">Your builds and edits will show up here.</p>'}</div>
        </div>
      </section>
      <section class="viewer" id="viewer" aria-label="Your app">
        <div class="tabs" role="tablist">
          <button class="tab" role="tab" data-tab="preview">Preview</button>
          <button class="tab" role="tab" data-tab="code">Code</button>
          <span class="spacer"></span>
          <span class="sizes" role="group" aria-label="Preview size">${['computer', 'tablet', 'phone'].map(d => `<button class="${st.device === d ? 'on' : ''}" data-dev="${d}">${d[0].toUpperCase() + d.slice(1)}</button>`).join('')}</span>
          <button class="btn ghost sm" id="reloadBtn">Restart app</button>
          <button class="btn ghost sm" id="fullBtn">Full screen</button>
          <button class="btn alt sm" id="explainBtn">Explain this code</button>
        </div>
        <div class="apperr" id="appErr" hidden role="alert"></div>
        <div class="pane" id="pane"></div>
      </section>
    </div>
  </div>`;

  // wire up
  $('title').onchange = async e => {
    const title = e.target.value.trim();
    if (!title) { e.target.value = c.project.title; return; }
    try { await api('/api/projects/' + c.project.id, { method: 'PATCH', json: { title } }); c.project.title = title; loadProjects(); } catch (er) { toast(er.message, true); }
  };
  $('delBtn').onclick = () => confirmDelete();
  $('copyBtn').onclick = makeCopy;
  if ($('restoreVer')) $('restoreVer').onclick = restoreVersion;
  $('connBtn').onclick = askConnection;
  if ($('contBtn')) $('contBtn').onclick = () => { const u = c.stopped.id; c.stopped = null; runBuild(`/api/projects/${c.project.id}/continue`, { usage_id: u }); };
  if ($('restoreBtn')) $('restoreBtn').onclick = () => { $('prompt').value = c.stopped.prompt; c.stopped = null; repaintKeepingInput(); $('prompt').focus(); paintCost(); };
  $('copyBtn').hidden = !c.viewId;
  document.querySelectorAll('[data-dev]').forEach(b => b.onclick = () => { st.device = b.dataset.dev; paintWork(); });
  const pr = $('prompt');
  pr.oninput = () => { $('pcount').textContent = pr.value.length > cap * 0.8 ? `${pr.value.length} of ${cap} characters` : ''; paintCost(); saveDraft(); };
  if (!pr.value) pr.value = loadDraft();
  pr.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('buildBtn').click(); } });
  document.querySelectorAll('[data-field]').forEach(i => i.addEventListener('input', paintCost));
  $('model').onchange = e => { st.model = e.target.value; paintCost(); };
  $('picInput').onchange = e => { addPics([...e.target.files]); e.target.value = ''; };
  if ($('picAdd')) $('picAdd').onclick = () => $('picInput').click();
  pr.addEventListener('paste', e => {
    const files = [...(e.clipboardData && e.clipboardData.files || [])].filter(f => f.type.startsWith('image/'));
    if (files.length) { e.preventDefault(); addPics(files); }
  });
  document.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { st.pics.splice(Number(b.dataset.rm), 1); repaintKeepingInput(); });
  document.querySelectorAll('[data-use]').forEach(b => b.onclick = () => { const p = st.pics[Number(b.dataset.use)]; p.use = !p.use; repaintKeepingInput(); });
  paintCost();
  $('buildBtn').onclick = build;
  $('coachBtn').onclick = coach;
  $('explainBtn').onclick = explain;
  $('reloadBtn').onclick = () => paintPane();
  $('fullBtn').onclick = () => { const v = $('viewer'); (v.requestFullscreen ? v.requestFullscreen() : Promise.reject()).catch(() => toast('Full screen is not available here.', true)); };
  document.querySelectorAll('.tab').forEach(b => b.onclick = () => { st.tab = b.dataset.tab; paintPane(); });
  paintHistory();
  paintDownload();
  paintPane();
  lockControls();
}

// Live estimate of the next build's cost. Uses what this project's recent builds on the same
// model really cost when there are some; otherwise works it out from the size of the app.
function estimate() {
  const c = st.cur;
  const first = !c.versions.length;
  const [pin, pout] = PRICE[st.model] || PRICE.sonnet;
  const ai = c.versions.filter(v => v.kind === 'ai' && v.model && v.model.startsWith(FAMILY[st.model]));
  const same = (first ? ai.slice(0, 1) : ai.slice(1)).slice(-3).map(v => v.credits).filter(n => n > 0);
  const promptLen = ($('prompt') ? $('prompt').value.length : 0) + Object.values(gatherFields()).join(' ').length;
  const appTokens = first ? 0 : (c.html || '').length / 3.5;
  const inTokens = 1500 + promptLen / 4 + appTokens; // pictures are free for students (the teacher covers them)
  // Writing: a first build is a whole app; a change is usually a few edit blocks, more for big apps.
  const outTokens = first ? 7000 : Math.min(appTokens + 2000, 2500 + appTokens * 0.25);
  const fromSize = (inTokens * pin + outTokens * pout) / 1e6;
  if (same.length) {
    const avg = same.reduce((a, b) => a + b, 0) / same.length;
    return { credits: avg, basis: `your last ${same.length === 1 ? (first ? 'build' : 'change') : same.length + ' changes'} on this model` };
  }
  return { credits: fromSize, basis: first ? 'a typical first build' : 'the size of your app' };
}

function creditText(n) {
  if (n < 1) return 'less than 1 credit';
  if (n < 10) return `about ${Math.round(n)} credit${Math.round(n) === 1 ? '' : 's'}`;
  return `about ${Math.round(n / 5) * 5} credits`;
}

function paintCost() {
  const el = $('costHint');
  if (!el) return;
  const e = estimate();
  const left = st.me.user.role === 'teacher' ? Infinity
    : Math.min(st.me.limits.daily - st.me.spent.today, st.me.limits.weekly - st.me.spent.week) + (st.me.bonus ? st.me.bonus.left : 0);
  el.innerHTML = `Estimate: <b>${creditText(e.credits)}</b>, based on ${e.basis}. The real cost depends on how much code Claude writes.`
    + (e.credits > left && left > 0 ? ` <span class="err">That's more than you have left (${fmtCredits(left)}), but your build will still finish and be saved.</span>` : '');
}

function paintHistory() {
  const c = st.cur;
  const el = $('history');
  if (!c.versions.length) return;
  el.innerHTML = c.versions.slice().reverse().map((v, i) => {
    const n = c.versions.length - i;
    const r = requestFor(v.id);
    return `<button class="vitem ${v.id === c.viewId ? 'on' : ''}" data-v="${v.id}">
      <span class="p">${v.kind === 'edit' ? '<i>' + esc(v.note) + '</i>' : esc(v.prompt)}</span>
      <span class="m"><b>Version ${n}</b><span>${when(v.created_at)}</span>${v.kind === 'ai' ? `<span class="chip ai">${fmtCredits(v.credits)} cr</span>` : '<span class="chip">hand edit</span>'}${r ? `<span class="chip ${r.status === 'approved' ? 'ok' : r.status === 'pending' ? 'wait' : 'bad'}">${statusChip(r.status)}</span>` : ''}</span>
      ${v.kind === 'ai' && v.note && v.id === c.viewId ? `<span class="small muted">${esc(v.note)}</span>` : ''}
    </button>`;
  }).join('');
  el.querySelectorAll('.vitem').forEach(b => b.onclick = () => viewVersion(b.dataset.v));
}

async function viewVersion(vid) {
  const c = st.cur;
  if (st.busy) return;
  try {
    if (!(vid in c.cache)) c.cache[vid] = (await api('/api/versions/' + vid)).version.html;
    c.viewId = vid; c.html = c.cache[vid];
    paintWork();
  } catch (e) { toast(e.message, true); }
}

function paintPane() {
  const c = st.cur;
  document.querySelectorAll('.tab').forEach(b => { b.classList.toggle('on', b.dataset.tab === st.tab); b.setAttribute('aria-selected', b.dataset.tab === st.tab); });
  const pane = $('pane');
  pane.innerHTML = '';
  if (st.tab === 'preview') {
    if (!c.html) {
      pane.innerHTML = `<div class="blank"><div><h3>Your app will appear here</h3><p>Fill in the form and press <b>Build it</b>.</p></div></div>`;
      return;
    }
    const f = makeFrame(c.project.title + ' preview');
    st.appError = null; paintAppError();
    if (st.device === 'computer') pane.appendChild(f);
    else {
      const box = document.createElement('div');
      box.className = 'device ' + st.device;
      box.appendChild(f);
      pane.appendChild(box);
    }
    st.frame = f;
    show(f, withAssets(c.html), c.net);
  } else {
    pane.innerHTML = `<textarea class="code" id="code" spellcheck="false" aria-label="App code"></textarea>
      <div class="codebar"><button class="btn alt sm" id="runEdit">Run my edit</button><button class="btn go sm" id="saveEdit">Save as new version</button></div>`;
    const ta = $('code');
    ta.value = c.html || '';
    ta.addEventListener('keydown', e => {
      if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey) { e.preventDefault(); ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end'); }
    });
    $('runEdit').onclick = () => { c.html = ta.value; st.tab = 'preview'; paintPane(); };
    $('saveEdit').onclick = saveEdit;
    if (!c.html) { $('runEdit').disabled = true; $('saveEdit').disabled = true; }
  }
}

function lockControls() {
  const s = st.me.settings, u = st.me.user;
  const closed = u.role !== 'teacher' && (s.paused || !s.open || u.status === 'blocked' || u.status === 'pending');
  for (const id of ['buildBtn', 'coachBtn', 'explainBtn']) { const b = $(id); if (b) b.disabled = st.busy || closed || (id === 'explainBtn' && !st.cur.viewId); }
  const nb = $('newBtn'); if (nb) nb.disabled = st.busy;
}

// ---------- build ----------
function gatherFields() {
  const out = {};
  document.querySelectorAll('[data-field]').forEach(i => { out[i.dataset.field] = i.value.trim(); });
  return out;
}

async function build() {
  const c = st.cur;
  const first = !c.versions.length;
  const prompt = $('prompt').value.trim();
  const t = findTemplate(c.project.template_id);
  $('buildErr').textContent = '';
  if ((!first || t.id === 'free') && prompt.length < 5) { $('buildErr').textContent = first ? 'Describe your app first.' : 'Say what you want to change.'; $('prompt').focus(); return; }

  const body = { project_id: c.project.id, model: st.model, prompt, base_version_id: c.viewId || undefined,
    images: st.pics.map(p => ({ media_type: p.media_type, data: p.data, use: !!p.use })) };
  if (first && t.id !== 'free') { body.template_id = t.id; body.fields = gatherFields(); }
  return runBuild('/api/generate', body);
}

// Streams a build (or a Continue) into the code tab, then shows the app.
async function runBuild(path, body) {
  const c = st.cur;
  st.busy = true; lockControls();
  keepAwake(true);
  st.tab = 'code'; paintPane();
  const ta = $('code');
  ta.readOnly = true; ta.value = '';
  document.querySelector('.codebar').hidden = true;
  const pane = $('pane');
  const over = document.createElement('div');
  over.className = 'busy';
  over.innerHTML = '<div class="box"><div class="pulse"></div><b id="busyMsg">Sending to Claude…</b><span class="small muted" id="busySub"></span></div>';
  pane.appendChild(over);
  let text = '';
  let shown = false;
  let lastAt = Date.now(), cut = false, wait = 0;
  const busyMsg = t => { const m = document.getElementById('busyMsg'); if (m) m.textContent = t; };

  try {
    await stream(path, body, {
      ping: () => { lastAt = Date.now(); },
      start: d => { lastAt = Date.now(); busyMsg(d.continuing ? 'Claude is picking up where it stopped…' : 'Claude is reading your request…'); },
      thinking: () => busyMsg('Claude is planning your app…'),
      retry: d => { text = ''; ta.value = ''; toast(d.message); },
      text: d => {
        lastAt = Date.now();
        text += d.t;
        if (!shown && text.length > 40) { shown = true; over.remove(); }
        ta.value = text;
        ta.scrollTop = ta.scrollHeight;
      },
      done: d => {
        c.versions.push(d.version);
        c.cache[d.version.id] = d.html;
        if (d.project_title) c.project.title = d.project_title;
        clearDraft();
        c.viewId = d.version.id; c.html = d.html;
        paintMeter(d.spent);
        st.tab = 'preview'; st.explain = '';
        toast(`Built with ${fmtCredits(d.version.credits)} credits`);
        if (d.truncated) toast('Claude ran out of room and the app may be cut off. Ask it to make the app shorter.', true);
        $('prompt').value = '';
        if (st.pics.some(p => p.use)) c.reloadAssets = true;
        st.pics = [];
      },
      fail: d => { throw new ApiError(400, d); },
    });
  } catch (e) {
    cut = !!(e.cutOff || (e.data && e.data.can_continue));
    // Cut off by the server: wait until it notices the heartbeat stopped. Out of room: it's saved already.
    wait = e.cutOff ? Math.max(1000, 75_000 - (Date.now() - lastAt)) : 300;
    toast(e.cutOff ? 'The build was cut off. Everything Claude wrote is saved: a Continue button will appear in a moment.' : e.message, true);
    st.tab = 'preview';
  } finally {
    st.busy = false;
    keepAwake(false);
    if (c.reloadAssets) { c.reloadAssets = false; c.assets = await loadAssets(c.project.id); }
    await refreshMe().catch(() => {});
    loadProjects();
    paintWork();
  }
  // A cut-off build: once the server sees its heartbeat has stopped (about 75 seconds), offer Continue.
  if (cut) {
    const pid = c.project.id;
    setTimeout(() => { if (st.cur && st.cur.project.id === pid && !st.busy) openProject(pid); }, wait);
  }
}

async function saveEdit() {
  const c = st.cur;
  const html = $('code').value;
  try {
    const { version } = await api(`/api/projects/${c.project.id}/versions`, { json: { html } });
    c.versions.push(version); c.cache[version.id] = html; c.viewId = version.id; c.html = html;
    toast('Saved as a new version');
    loadProjects();
    st.tab = 'preview';
    paintWork();
  } catch (e) { toast(e.message, true); }
}

async function coach() {
  const c = st.cur;
  const t = findTemplate(c.project.template_id);
  let text = $('prompt').value.trim();
  if (!c.versions.length && t.id !== 'free') {
    const f = gatherFields();
    text = t.fields.map(x => `${x.label} ${f[x.id] || '(blank)'}`).join('\n') + (text ? `\nAlso: ${text}` : '');
  }
  if (text.length < 5) { $('buildErr').textContent = 'Write your prompt first, then check it.'; return; }
  $('coachBtn').disabled = true;
  try {
    const r = await api('/api/coach', { json: { prompt: text } });
    st.coach = r.text; paintMeter(r.spent);
    const keep = { prompt: $('prompt').value, fields: gatherFields() };
    paintWork();
    $('prompt').value = keep.prompt;
    for (const [k, v] of Object.entries(keep.fields)) { const i = document.querySelector(`[data-field="${k}"]`); if (i) i.value = v; }
  } catch (e) { toast(e.message, true); $('coachBtn').disabled = false; }
}

async function explain() {
  if (!st.cur.viewId) return;
  $('explainBtn').disabled = true;
  try {
    const r = await api('/api/explain', { json: { version_id: st.cur.viewId } });
    st.explain = r.text; paintMeter(r.spent);
    paintWork();
  } catch (e) { toast(e.message, true); $('explainBtn').disabled = false; }
}

// ---------- download ----------
function paintDownload() {
  const c = st.cur;
  const el = $('dlArea');
  if (!c.viewId) { el.innerHTML = ''; return; }
  const r = requestFor(c.viewId);
  const teacher = st.me.user.role === 'teacher';
  if (teacher || (r && r.status === 'approved')) {
    el.innerHTML = `${r && r.teacher_note ? `<span class="small muted" title="Teacher note">${esc(r.teacher_note)}</span>` : ''}<button class="btn go sm" id="dlBtn">Export</button>`;
    $('dlBtn').onclick = openExport;
  } else if (r && r.status === 'pending') {
    el.innerHTML = '<span class="chip wait">Waiting for teacher</span>';
  } else {
    el.innerHTML = `${r && r.status === 'denied' ? `<span class="chip bad" title="${esc(r.teacher_note)}">Not approved${r.teacher_note ? ': ' + esc(r.teacher_note) : ''}</span>` : ''}<button class="btn alt sm" id="askBtn">Ask to export</button>`;
    $('askBtn').onclick = askDownload;
  }
}

function askDownload() {
  const d = $('dlg');
  const need = st.me.settings.require_reflection;
  $('dlgErr').textContent = '';
  $('reflection').value = '';
  $('reflCount').textContent = need ? 'At least a few sentences (40+ characters).' : 'Optional.';
  d.showModal();
  d.onclose = async () => {
    if (d.returnValue !== 'send') return;
    try {
      const { request } = await api(`/api/projects/${st.cur.project.id}/requests`, { json: { version_id: st.cur.viewId, reflection: $('reflection').value } });
      st.cur.requests.push({ ...request, teacher_note: '', created_at: Date.now() });
      toast('Sent to your teacher');
      loadProjects(); paintDownload(); paintHistory();
    } catch (e) {
      $('dlgErr').textContent = e.message;
      d.showModal();
    }
  };
}

async function download() {
  try {
    const res = await api(`/api/projects/${st.cur.project.id}/download?version=${st.cur.viewId}`, { raw: true });
    const blob = await res.blob();
    const name = (res.headers.get('Content-Disposition') || '').match(/filename="(.+?)"/);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name ? name[1] : 'my-app.html';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  } catch (e) { toast(e.message, true); }
}

// ---------- delete ----------
function confirmDelete() {
  const d = $('confirmDlg');
  $('confirmTitle').textContent = 'Delete this app?';
  $('confirmText').textContent = `"${st.cur.project.title}" and all its versions will be removed from your list.`;
  $('confirmNo').onclick = () => d.close();
  $('confirmYes').onclick = async () => {
    d.close();
    try { await api('/api/projects/' + st.cur.project.id, { method: 'DELETE' }); await loadProjects(); openHome(); toast('App deleted'); } catch (e) { toast(e.message, true); }
  };
  d.showModal();
}

// ---------- export: web page, Windows app, Android app ----------
const PLATFORMS = [
  { id: 'html', name: 'Web page', ext: '.html', note: 'Opens in any browser. Ready right away.' },
  { id: 'windows', name: 'Windows app', ext: '.exe', note: 'A small app for Windows 10 and 11. Takes about 2 minutes to build.' },
  { id: 'android', name: 'Android app', ext: '.apk', note: 'Installs on Android phones and tablets. Takes about 5 minutes to build.' },
];
let exportPoll = null;

async function openExport() {
  const d = $('exportDlg');
  const c = st.cur;
  const n = c.versions.findIndex(v => v.id === c.viewId) + 1;
  $('exportWhich').textContent = `Exports version ${n} of "${c.project.title}".`;
  $('exportErr').textContent = '';
  $('exportClose').onclick = () => d.close();
  d.onclose = () => { clearTimeout(exportPoll); exportPoll = null; };
  d.showModal();
  await paintExports();
}

async function paintExports() {
  clearTimeout(exportPoll);
  const c = st.cur;
  const d = $('exportDlg');
  if (!d.open || !c) return;
  let data;
  try { data = await api(`/api/projects/${c.project.id}/exports`); } catch (e) { $('exportErr').textContent = e.message; return; }
  const mine = data.exports.filter(x => x.version_id === c.viewId);
  let active = false;
  $('exportList').innerHTML = PLATFORMS.map(p => {
    let right;
    if (p.id === 'html') right = `<button class="btn go sm" data-dl-html>Download</button>`;
    else if (!data.enabled) right = `<span class="small muted">Not turned on</span>`;
    else {
      const j = mine.find(x => x.platform === p.id);
      if (j && (j.status === 'queued' || j.status === 'building')) {
        active = true;
        const mins = Math.max(0, Math.round((Date.now() - j.created_at) / 60000));
        right = `<span class="chip wait">${j.status === 'queued' ? 'Starting…' : 'Building…'} ${mins ? mins + ' min' : ''}</span>`;
      } else if (j && j.status === 'ready') {
        right = `<span class="small muted">${(j.size / 1048576).toFixed(1)} MB</span><button class="btn go sm" data-dl-job="${j.id}" data-name="${esc(j.file_name)}">Download</button>`;
      } else {
        right = `${j && j.status === 'failed' ? `<span class="chip bad" title="${esc(j.error)}">Build failed</span>` : ''}<button class="btn alt sm" data-build="${p.id}">${j ? 'Try again' : 'Build'}</button>`;
      }
    }
    return `<div class="exrow"><div><b>${p.name}</b> <span class="muted small">${p.ext}</span><div class="small muted">${p.note}</div></div><div class="row">${right}</div></div>`;
  }).join('');
  $('exportList').querySelector('[data-dl-html]').onclick = download;
  $('exportList').querySelectorAll('[data-build]').forEach(b => b.onclick = async () => {
    b.disabled = true;
    $('exportErr').textContent = '';
    try { await api(`/api/projects/${c.project.id}/exports`, { json: { version_id: c.viewId, platform: b.dataset.build } }); } catch (e) { $('exportErr').textContent = e.message; }
    paintExports();
  });
  $('exportList').querySelectorAll('[data-dl-job]').forEach(b => b.onclick = () => downloadExport(b.dataset.dlJob, b.dataset.name));
  if (active) exportPoll = setTimeout(paintExports, 10000);
}

async function downloadExport(jobId, name) {
  try {
    const res = await api(`/api/exports/${jobId}/download`, { raw: true });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(await res.blob());
    a.download = name || 'app';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  } catch (e) { $('exportErr').textContent = e.message; }
}

// ---------- reference pictures ----------
// Shrinks each picture in the browser (longest side 1024 px, JPEG) so uploads stay small and cheap.
function shrink(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      // PNG, WebP and GIF keep their see-through parts (as PNG, up to 768 px); photos become JPEG (up to 1024 px).
      const keepAlpha = /png|webp|gif/.test(file.type);
      const scale = Math.min(1, (keepAlpha ? 768 : 1024) / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * scale));
      c.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const g = c.getContext('2d');
      if (!keepAlpha) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
      g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      const type = keepAlpha ? 'image/png' : 'image/jpeg';
      const dataUrl = c.toDataURL(type, 0.82);
      resolve({ media_type: type, data: dataUrl.split(',')[1], url: dataUrl, use: false });
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("That file isn't a picture this browser can open.")); };
    img.src = url;
  });
}

async function addPics(files) {
  const room = 4 - st.pics.length;
  if (!room) { toast('You can attach up to 4 pictures.', true); return; }
  const pick = files.filter(f => f.type.startsWith('image/')).slice(0, room);
  if (files.length > room) toast('Only the first ' + room + ' picture' + (room === 1 ? '' : 's') + ' were added (4 max).', true);
  for (const f of pick) {
    if (f.size > 20 * 1024 * 1024) { toast(f.name + ' is too large (20 MB max).', true); continue; }
    try { st.pics.push(await shrink(f)); } catch (e) { toast(e.message, true); }
  }
  repaintKeepingInput();
}

// Redraws the workspace without losing what the student typed.
function repaintKeepingInput() {
  const keep = { prompt: $('prompt') ? $('prompt').value : '', fields: gatherFields() };
  paintWork();
  $('prompt').value = keep.prompt;
  for (const [k, v] of Object.entries(keep.fields)) { const i = document.querySelector(`[data-field="${k}"]`); if (i) i.value = v; }
}

// ---------- app errors: show them and offer a fix ----------
window.addEventListener('message', e => {
  if (!st.frame || e.source !== st.frame.contentWindow || !e.data || !e.data.aiStudioError) return;
  if (st.appError) return; // show the first error only
  st.appError = { msg: e.data.aiStudioError, line: e.data.line };
  paintAppError();
});

function paintAppError() {
  const el = $('appErr');
  if (!el) return;
  const er = st.appError;
  el.hidden = !er;
  if (!er) return;
  el.innerHTML = `<span><b>Your app hit an error:</b> ${esc(er.msg)}${er.line ? ` (line ${er.line})` : ''}</span>
    <span class="row" style="flex-wrap:nowrap"><button class="btn warn sm" id="fixBtn">Fix it</button><button class="btn ghost sm" id="errX">Dismiss</button></span>`;
  $('fixBtn').onclick = () => {
    $('prompt').value = `Fix this error in my app: "${er.msg}"${er.line ? ` on line ${er.line}` : ''}. Keep everything else the same.`;
    $('prompt').focus();
    paintCost();
    toast('Check the request, then press the build button.');
  };
  $('errX').onclick = () => { el.hidden = true; };
}

// ---------- make a copy ----------
async function makeCopy() {
  try {
    const { project } = await api(`/api/projects/${st.cur.project.id}/copy`, { json: { version_id: st.cur.viewId } });
    await loadProjects();
    location.hash = project.id;
    toast('Copy made. Changes here won\'t touch the original.');
  } catch (e) { toast(e.message, true); }
}

// ---------- prompt drafts (kept in this browser only) ----------
const draftKey = () => 'aistudio.draft.' + (st.cur ? st.cur.project.id : '');
function saveDraft() { try { const v = $('prompt').value; if (v) localStorage.setItem(draftKey(), v); else localStorage.removeItem(draftKey()); } catch {} }
function loadDraft() { try { return localStorage.getItem(draftKey()) || ''; } catch { return ''; } }
function clearDraft() { try { localStorage.removeItem(draftKey()); } catch {} }

// ---------- the student's own pictures inside the app ----------
async function loadAssets(pid) {
  try { return (await api(`/api/projects/${pid}/assets`)).assets; } catch { return []; }
}
// The app refers to its pictures as asset:photo1; swap in the real picture for the preview.
function withAssets(html) {
  const list = (st.cur && st.cur.assets) || [];
  if (!list.length || !html.includes('asset:')) return html;
  const map = Object.fromEntries(list.map(a => [a.name, `data:${a.media_type};base64,${a.data}`]));
  return html.replace(/asset:(photo\d+)/g, (m, n) => map[n] || m);
}

// ---------- keep a build alive ----------
// Leaving the page mid-build stops it, so warn before leaving, block switching apps, and keep the screen awake.
function busyBlock() {
  if (!st.busy) return false;
  toast('Claude is still building. Wait for it to finish first.', true);
  return true;
}
window.addEventListener('beforeunload', e => { if (st.busy) { e.preventDefault(); e.returnValue = ''; } });
let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && navigator.wakeLock && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); }
    if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch { /* not allowed here; the warning still works */ }
}

// ---------- personal messages from the teacher ----------
async function loadMessages() {
  let list = [];
  try { list = (await api('/api/messages')).messages; } catch { return; }
  const box = $('msgs');
  box.innerHTML = list.map(m => `<div class="dm" data-m="${m.id}"><span><b>Message from ${esc(CONFIG.TEACHER_NAME)} (just for you):</b> ${esc(m.text)}</span><button class="btn go sm" data-got="${m.id}">Got it</button></div>`).join('');
  box.querySelectorAll('[data-got]').forEach(b => b.onclick = async () => {
    try { await api(`/api/messages/${b.dataset.got}/read`, { json: {} }); } catch { /* try again next time */ }
    b.closest('.dm').remove();
  });
}

// ---------- ask the teacher to let this app connect to a website ----------
function askConnection() {
  const d = document.createElement('dialog');
  d.innerHTML = `<form method="dialog"><div class="dbody"><h2>Ask to connect to a website</h2>
    <p class="small muted" style="margin:0">For example a weather service (api.open-meteo.com) or a free data site. Your teacher decides. If it's approved, ask Claude to use it in your next change.</p>
    <div class="field"><label for="cAddr">Website address</label><input type="text" id="cAddr" placeholder="api.open-meteo.com" autocomplete="off"></div>
    <div class="field"><label for="cWhy">What does your app need it for?</label><textarea id="cWhy" rows="3" maxlength="500" placeholder="My app shows today's weather for our town."></textarea></div>
    <p class="err" id="cErr" role="alert"></p></div>
    <div class="dfoot"><button class="btn alt" value="cancel" formnovalidate>Cancel</button><button class="btn go" value="send">Send to teacher</button></div></form>`;
  document.body.appendChild(d);
  d.showModal();
  d.addEventListener('close', async () => {
    if (d.returnValue !== 'send') { d.remove(); return; }
    try {
      const r = await api(`/api/projects/${st.cur.project.id}/connections`, { json: { address: d.querySelector('#cAddr').value, reason: d.querySelector('#cWhy').value } });
      st.cur.connections.push({ host: r.host, status: 'pending', teacher_note: '' });
      d.remove();
      toast('Sent to your teacher');
      repaintKeepingInput();
    } catch (e) { d.querySelector('#cErr').textContent = e.message; d.returnValue = ''; d.showModal(); }
  });
}

// ---------- restore an older version: copy it to the top as the newest version (no AI, free) ----------
async function restoreVersion() {
  const c = st.cur;
  const n = c.versions.findIndex(v => v.id === c.viewId) + 1;
  try {
    if (!(c.viewId in c.cache)) c.cache[c.viewId] = (await api('/api/versions/' + c.viewId)).version.html;
    const html = c.cache[c.viewId];
    const note = `Restored version ${n}`;
    const { version } = await api(`/api/projects/${c.project.id}/versions`, { json: { html, note } });
    version.note = note;
    c.versions.push(version); c.cache[version.id] = html; c.viewId = version.id; c.html = html;
    toast(`Version ${n} is now your newest version`);
    loadProjects();
    st.tab = 'preview';
    paintWork();
  } catch (e) { toast(e.message, true); }
}
