// Runs a student's app in a locked-down frame: its own blank origin (it can't see this
// site or the sign-in token) and no network access, except maps (if the teacher has them
// on) and the websites the teacher approved for that app.

import { CONFIG } from './config.js';

// Map sources allowed when maps are on (must match MAPS_RULES in worker/src/ai.js).
const MAP_SOURCES = {
  script: ['https://unpkg.com/leaflet@1.9.4/'],
  style: ['https://unpkg.com/leaflet@1.9.4/'],
  img: [new URL(CONFIG.API_BASE).origin, 'https://unpkg.com/leaflet@1.9.4/'],
  frame: ['https://maps.google.com', 'https://www.google.com'],
};

// net: { maps: true/false, hosts: ['api.example.com', ...] }
function csp(net = {}) {
  const hosts = (net.hosts || []).filter(h => /^[a-z0-9.-]+$/.test(h)).map(h => 'https://' + h);
  const maps = net.maps ? MAP_SOURCES : { script: [], style: [], img: [], frame: [] };
  const list = (...parts) => parts.flat().join(' ');
  return [
    "default-src 'none'",
    `script-src 'unsafe-inline' 'unsafe-eval' ${list(maps.script, hosts)}`,
    `style-src 'unsafe-inline' ${list(maps.style, hosts)}`,
    `img-src data: blob: ${list(maps.img, hosts)}`,
    `font-src data: ${list(hosts)}`,
    `media-src data: blob: ${list(hosts)}`,
    `connect-src ${hosts.length ? list(hosts) : "'none'"}`,
    `frame-src ${maps.frame.length || hosts.length ? list(maps.frame, hosts) : "'none'"}`,
    "form-action 'none'",
    "base-uri 'none'",
  ].join('; ');
}

// Tells the studio when the app hits a JavaScript error, so it can offer a "Fix it" button.
// Kept on one line so the app's own line numbers stay the same.
const CATCH = '<script>(function(){function s(m,l){try{parent.postMessage({aiStudioError:String(m).slice(0,300),line:l||0},"*")}catch(e){}}'
  + 'addEventListener("error",function(e){s(e.message,e.lineno)});addEventListener("unhandledrejection",function(e){s(e.reason&&e.reason.message||e.reason,0)})})()</script>';

// Map tiles come through the AI Studio server (/api/tiles), because OpenStreetMap and CARTO
// refuse requests from the sealed preview. Keep in step with fixTiles in worker/src/index.js.
export function fixTiles(html, base = CONFIG.API_BASE) {
  const tiles = `${base}/api/tiles/{z}/{x}/{y}.png`;
  return String(html || '')
    .replace(/https:\/\/(?:\{s\}\.|[abc]\.)?tile\.openstreetmap\.org\/\{z\}\/\{x\}\/\{y\}\.png/g, tiles)
    .replace(/https:\/\/(?:\{s\}|[a-d])\.basemaps\.cartocdn\.com\/[\w/]+?\/\{z\}\/\{x\}\/\{y\}(?:\{r\}|@2x)?\.png/g, tiles)
    .replace(/(OpenStreetMap contributors)\s*©\s*CARTO/g, '$1');
}

export function lockDown(html, net) {
  const meta = `<meta http-equiv="Content-Security-Policy" content="${csp(net)}">` + CATCH;
  const src = net && net.maps ? fixTiles(html) : String(html || '');
  if (/<head[^>]*>/i.test(src)) return src.replace(/<head[^>]*>/i, m => m + meta);
  if (/<html[^>]*>/i.test(src)) return src.replace(/<html[^>]*>/i, m => m + '<head>' + meta + '</head>');
  return '<!doctype html><html><head>' + meta + '</head><body>' + src + '</body></html>';
}

export function makeFrame(title) {
  const f = document.createElement('iframe');
  // allow-popups(-to-escape-sandbox): links like "Open in Google Maps" open normally in a new tab.
  f.setAttribute('sandbox', 'allow-scripts allow-modals allow-forms allow-pointer-lock allow-popups allow-popups-to-escape-sandbox');
  f.setAttribute('title', title || 'App preview');
  f.setAttribute('referrerpolicy', 'no-referrer');
  return f;
}

export function show(frame, html, net) {
  frame.srcdoc = lockDown(html, net);
}
