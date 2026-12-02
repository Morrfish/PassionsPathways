// Direct YouTube upload with the YouTube Data API v3 (resumable upload) and
// Google sign-in (Google Identity Services token flow). See YOUTUBE_SETUP.md.
import { YT_CLIENT_ID } from './config.js';

const SCOPES = 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly';
const LS_KEY = 'ff-yt-client-id';
let token = null, tokenExp = 0, gisPromise = null;

export function clientId() {
  try { return localStorage.getItem(LS_KEY) || YT_CLIENT_ID || ''; } catch (e) { return YT_CLIENT_ID || ''; }
}
export function setClientId(id) { try { if (id) localStorage.setItem(LS_KEY, id.trim()); else localStorage.removeItem(LS_KEY); } catch (e) { /* ignore */ } token = null; }

// Google only signs people in on web addresses registered with the Client ID (https).
export function canUploadHere() { return location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1'; }
export function looksLikeClientId(id) { return /^[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com$/i.test((id || '').trim()); }

function loadGis() {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (gisPromise) return gisPromise;
  gisPromise = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
    s.onload = () => res(); s.onerror = () => { gisPromise = null; rej(new Error('Could not reach Google sign-in. Check the internet connection.')); };
    document.head.appendChild(s);
  });
  return gisPromise;
}

export function signedIn() { return !!token && Date.now() < tokenExp - 60_000; }

export async function signIn(forcePrompt) {
  if (signedIn() && !forcePrompt) return token;
  const id = clientId();
  if (!id) throw new Error('No YouTube Client ID yet — see “Set up YouTube”.');
  await loadGis();
  return new Promise((res, rej) => {
    const tc = window.google.accounts.oauth2.initTokenClient({
      client_id: id, scope: SCOPES,
      callback: (r) => {
        if (r.error) return rej(new Error(r.error_description || r.error));
        if (!window.google.accounts.oauth2.hasGrantedAllScopes(r, 'https://www.googleapis.com/auth/youtube.upload')) return rej(new Error('Permission to upload videos was not given.'));
        token = r.access_token; tokenExp = Date.now() + (r.expires_in || 3600) * 1000; res(token);
      },
      error_callback: (e) => rej(new Error(e?.type === 'popup_closed' ? 'The Google sign-in window was closed.' : (e?.message || 'Google sign-in failed.'))),
    });
    tc.requestAccessToken({ prompt: forcePrompt ? 'select_account consent' : '' });
  });
}

export function signOut() {
  if (token && window.google?.accounts?.oauth2) window.google.accounts.oauth2.revoke(token, () => {});
  token = null; tokenExp = 0;
}

async function api(url, opts = {}) {
  const r = await fetch(url, { ...opts, headers: { Authorization: 'Bearer ' + token, ...(opts.headers || {}) } });
  if (!r.ok) {
    let msg = r.status + ' ' + r.statusText;
    try { const j = await r.json(); msg = j.error?.message || msg; if (j.error?.errors?.[0]?.reason) msg += ` (${j.error.errors[0].reason})`; } catch (e) { /* ignore */ }
    throw new Error(friendly(msg, r.status));
  }
  return r;
}
function friendly(msg, status) {
  if (/youtubeSignupRequired/.test(msg)) return 'This Google account has no YouTube channel yet. Open youtube.com, create a channel, then try again.';
  if (/quotaExceeded|uploadLimitExceeded/.test(msg)) return 'YouTube’s daily upload limit for this app was reached. Try again tomorrow (or upload from YouTube’s website).';
  if (status === 401) { token = null; return 'Google sign-in expired. Press the button again to sign in.'; }
  if (status === 403) return 'YouTube said no: ' + msg + '. Make sure this Google account is added as a test user (see YOUTUBE_SETUP.md).';
  return msg;
}

export async function myChannel() {
  const r = await api('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true');
  const j = await r.json();
  const c = j.items?.[0];
  return c ? { id: c.id, title: c.snippet.title, thumb: c.snippet.thumbnails?.default?.url } : null;
}

// meta: {title, description, tags[], privacy, madeForKids}; onProgress(0..1)
export async function uploadVideo(blob, meta, onProgress) {
  const body = {
    snippet: { title: meta.title.slice(0, 100), description: meta.description.slice(0, 5000), tags: meta.tags, categoryId: '1' },
    status: { privacyStatus: meta.privacy, selfDeclaredMadeForKids: !!meta.madeForKids, embeddable: true },
  };
  const start = await api('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': blob.type || 'video/mp4', 'X-Upload-Content-Length': String(blob.size) },
    body: JSON.stringify(body),
  });
  const uploadUrl = start.headers.get('Location');
  if (!uploadUrl) throw new Error('YouTube did not return an upload address.');
  const video = await new Promise((res, rej) => {
    const x = new XMLHttpRequest();
    x.open('PUT', uploadUrl);
    x.setRequestHeader('Authorization', 'Bearer ' + token);
    x.setRequestHeader('Content-Type', blob.type || 'video/mp4');
    x.upload.onprogress = e => { if (e.lengthComputable) onProgress && onProgress(e.loaded / e.total); };
    x.onload = () => {
      if (x.status >= 200 && x.status < 300) { try { res(JSON.parse(x.responseText)); } catch (e) { rej(new Error('Upload finished but the reply was unreadable.')); } }
      else { let m = x.status + ''; try { m = JSON.parse(x.responseText).error.message; } catch (e) { /* ignore */ } rej(new Error(friendly(m, x.status))); }
    };
    x.onerror = () => rej(new Error('The upload was interrupted. Check the internet connection and try again.'));
    x.send(blob);
  });
  return { id: video.id, url: 'https://youtu.be/' + video.id, studio: `https://studio.youtube.com/video/${video.id}/edit`, privacy: video.status?.privacyStatus };
}
