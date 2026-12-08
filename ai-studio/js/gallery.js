// Showcase for testers: no account, just the gallery code. Try each app and vote for a favorite per prompt.
import { CONFIG } from './config.js';
import { esc, toast, footer } from './api.js';
import { makeFrame, show } from './preview.js';

const $ = id => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem('aistudio.gallery.' + k) || ''; } catch { return ''; } },
  set(k, v) { try { localStorage.setItem('aistudio.gallery.' + k, v); } catch { /* fine */ } },
};
const params = new URLSearchParams(location.search);
let code = (params.get('code') || store.get('code')).toUpperCase();
if (params.get('code')) store.set('code', code);
let name = store.get('name');
let judge = store.get('judge');
if (!judge) {
  const b = new Uint8Array(16); crypto.getRandomValues(b);
  judge = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  store.set('judge', judge);
}
$('foot').innerHTML = footer();
$('bigClose').onclick = () => $('big').close();
$('big').addEventListener('close', () => { $('bigFrame').innerHTML = ''; });

async function get(path) {
  const r = await fetch(CONFIG.API_BASE + path);
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || "Can't load the showcase right now."), { status: r.status });
  return d;
}

function paintWho() {
  $('who').innerHTML = name ? `Voting as <b>${esc(name)}</b> <button class="btn ghost sm" id="rename" style="color:#fff">Change</button>` : '';
  if ($('rename')) $('rename').onclick = () => { name = ''; store.set('name', ''); askName(); };
}

function askCode(msg) {
  $('g').innerHTML = `<div class="signin" style="margin:40px auto">
    <div class="eyebrow">AI Studio Showcase</div>
    <h1>Try the apps and pick a winner</h1>
    <p>Students built these apps with Claude, one set for each prompt. Play each app, then vote for your favorite.</p>
    <form class="card" id="cform"><div class="field"><label for="code">Gallery code</label>
      <input type="text" id="code" autocomplete="off" autocapitalize="characters" placeholder="From the teacher, like ROBOT-123"></div>
      <button class="btn go" type="submit">Open the showcase</button><p class="err" role="alert">${esc(msg || '')}</p></form></div>`;
  $('cform').onsubmit = e => { e.preventDefault(); code = $('code').value.trim().toUpperCase(); store.set('code', code); home(); };
  $('code').focus();
}

function askName(after) {
  const d = document.createElement('dialog');
  d.innerHTML = `<form method="dialog"><div class="dbody"><h2>What's your name?</h2>
    <p class="small muted" style="margin:0">It's shown to the teacher with your votes. Each person gets one vote per prompt and can change it while voting is open.</p>
    <div class="field"><label for="nm">Your name</label><input type="text" id="nm" maxlength="40" value="${esc(name)}"></div></div>
    <div class="dfoot"><button class="btn alt" value="cancel" formnovalidate>Cancel</button><button class="btn go" value="ok">Save</button></div></form>`;
  document.body.appendChild(d);
  d.showModal();
  d.onclose = () => {
    const v = d.querySelector('#nm').value.trim();
    d.remove();
    if (d.returnValue === 'ok' && v.length >= 2) { name = v; store.set('name', v); paintWho(); if (after) after(); }
  };
}

async function home() {
  if (!code) return askCode();
  let d;
  try { d = await get('/api/gallery?code=' + encodeURIComponent(code)); } catch (e) { return askCode(e.status === 403 ? e.message : e.message); }
  paintWho();
  history.replaceState(null, '', location.pathname);
  if (!d.challenges.length) { $('g').innerHTML = '<div class="gintro"><h1>Showcase</h1><p class="muted">No prompts are ready yet. Check back soon.</p></div>'; return; }
  const groups = {};
  for (const c of d.challenges) (groups[c.category || 'Prompts'] ||= []).push(c);
  $('g').innerHTML = `<div class="gintro"><h1>Showcase</h1><p class="muted">Pick a prompt, try every app, and vote for the one you like best. You get one vote per prompt.</p></div>` +
    Object.entries(groups).map(([cat, list]) => `<div class="gcat">${esc(cat)}</div><div class="plist2">${list.map(c => `
      <button class="pcard" data-c="${c.id}">
        <span class="row" style="justify-content:space-between"><span class="num">${c.number ? 'Prompt ' + c.number : 'Prompt'}</span>
          <span class="chip ${c.status === 'voting' ? 'ok' : ''}">${c.status === 'voting' ? 'Voting open' : 'Winner picked'}</span></span>
        <p>${esc(c.prompt)}</p>
        <span class="small muted">${c.apps} app${c.apps === 1 ? '' : 's'}</span>
      </button>`).join('')}</div>`).join('');
  document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => openPrompt(b.dataset.c));
}

async function openPrompt(cid) {
  let d;
  try { d = await get(`/api/gallery/${cid}?code=${encodeURIComponent(code)}&judge=${judge}`); } catch (e) { toast(e.message, true); return; }
  const c = d.challenge;
  let mine = d.my_vote;
  const voting = c.status === 'voting';
  $('g').innerHTML = `
    <p><button class="btn alt sm" id="back">← All prompts</button></p>
    <div class="gintro">
      <div class="eyebrow" style="font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;color:var(--cyan-d);font-weight:700">${esc(c.category || 'Prompt')}</div>
      <h1>${c.number ? 'Prompt ' + c.number : 'Prompt'}</h1>
      <div class="prompttext">${esc(c.prompt)}</div>
      <p class="small muted" id="vstate"></p>
    </div>
    <div class="apps">${d.apps.map(a => `
      <div class="acard ${a.winner ? 'win' : ''}" data-a="${a.id}">
        <div class="ah"><b title="${esc(a.label)}">${a.winner ? '🏆 ' : ''}${esc(a.label)}</b>${a.votes !== undefined ? `<span class="chip">${a.votes} vote${a.votes === 1 ? '' : 's'}</span>` : ''}</div>
        <div class="stage2"><div class="play"><button class="btn go" data-play="${a.id}">Play this app</button></div></div>
        <div class="af"><button class="btn alt sm" data-big="${a.id}">Full screen</button>${voting ? `<button class="btn sm" data-vote="${a.id}">Vote for this app</button>` : ''}</div>
      </div>`).join('') || '<p class="muted">No apps in this prompt yet.</p>'}</div>`;
  $('back').onclick = home;
  const byId = Object.fromEntries(d.apps.map(a => [a.id, a]));
  const paintVote = () => {
    document.querySelectorAll('.acard').forEach(el => el.classList.toggle('mine', el.dataset.a === mine));
    document.querySelectorAll('[data-vote]').forEach(b => { b.textContent = b.dataset.vote === mine ? '✓ Your vote' : 'Vote for this app'; b.className = 'btn sm ' + (b.dataset.vote === mine ? 'go' : ''); });
    $('vstate').textContent = voting
      ? (mine ? `You voted for ${byId[mine] ? byId[mine].label : 'an app'}. You can change your vote while voting is open.` : 'Try the apps, then vote for your favorite.')
      : 'Voting is closed for this prompt.';
  };
  paintVote();
  document.querySelectorAll('[data-play]').forEach(b => b.onclick = () => {
    const box = b.closest('.stage2');
    box.innerHTML = '';
    const f = makeFrame(byId[b.dataset.play].label);
    box.appendChild(f);
    show(f, byId[b.dataset.play].html, byId[b.dataset.play].net);
  });
  document.querySelectorAll('[data-big]').forEach(b => b.onclick = () => {
    const a = byId[b.dataset.big];
    $('bigTitle').textContent = a.label;
    const f = makeFrame(a.label);
    $('bigFrame').innerHTML = '';
    $('bigFrame').appendChild(f);
    show(f, a.html, a.net);
    $('big').showModal();
  });
  document.querySelectorAll('[data-vote]').forEach(b => b.onclick = () => {
    const go = async () => {
      try {
        const r = await fetch(`${CONFIG.API_BASE}/api/gallery/${c.id}/vote`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, judge, name, entry_id: b.dataset.vote }) });
        const res = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(res.error || 'Your vote did not go through. Try again.');
        mine = res.my_vote;
        paintVote();
        toast('Vote saved');
      } catch (e) { toast(e.message, true); }
    };
    if (!name) askName(go); else go();
  });
}

home();
