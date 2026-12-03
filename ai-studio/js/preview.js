// Runs a student's app in a locked-down frame: its own blank origin (it can't see
// this site or the sign-in token) and no network access at all.
const CSP = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; form-action 'none'; base-uri 'none'";

// Tells the studio when the app hits a JavaScript error, so it can offer a "Fix it" button.
// Kept on one line so the app's own line numbers stay the same.
const CATCH = '<script>(function(){function s(m,l){try{parent.postMessage({aiStudioError:String(m).slice(0,300),line:l||0},"*")}catch(e){}}'
  + 'addEventListener("error",function(e){s(e.message,e.lineno)});addEventListener("unhandledrejection",function(e){s(e.reason&&e.reason.message||e.reason,0)})})()</script>';

export function lockDown(html) {
  const meta = `<meta http-equiv="Content-Security-Policy" content="${CSP}">` + CATCH;
  const src = String(html || '');
  if (/<head[^>]*>/i.test(src)) return src.replace(/<head[^>]*>/i, m => m + meta);
  if (/<html[^>]*>/i.test(src)) return src.replace(/<html[^>]*>/i, m => m + '<head>' + meta + '</head>');
  return '<!doctype html><html><head>' + meta + '</head><body>' + src + '</body></html>';
}

export function makeFrame(title) {
  const f = document.createElement('iframe');
  f.setAttribute('sandbox', 'allow-scripts allow-modals allow-forms allow-pointer-lock');
  f.setAttribute('title', title || 'App preview');
  f.setAttribute('referrerpolicy', 'no-referrer');
  return f;
}

export function show(frame, html) {
  frame.srcdoc = lockDown(html);
}
