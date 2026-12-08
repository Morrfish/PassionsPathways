/* Developer tools, part "ref": reference data and inspector tools (HTTP status, headers, MIME, git, ASCII, gitignore, regex library, UA, browser, keyboard). */
(function () {
  'use strict';
  const D = window.MMDev, h0 = MM.h, el = h0.el;
  const rows = (s, n) => s.trim().split('\n').map(l => { const p = l.split('|'); while (p.length < n) p.push(''); return p.map(x => x.trim()); });

  /* searchable list helper */
  const searchUI = (root, h, { items, text, render, placeholder, filters, empty }) => {
    const q = h.input({ type: 'search', placeholder: placeholder || 'Search…', class: 'mm-input' });
    const chips = filters ? D.seg(filters, filters[0][0], () => draw()) : null;
    const count = el('p', { class: 'mm-muted' }), list = el('div', { class: 'dv-list' });
    const draw = () => {
      const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
      const f = chips ? chips.value : null;
      const hits = items.filter(it => (!f || f === 'all' || it._cat === f) && words.every(w => text(it).toLowerCase().includes(w)));
      list.innerHTML = ''; count.textContent = `${hits.length} of ${items.length}`;
      if (!hits.length) list.append(h.note(empty || 'Nothing matches. Try another word.', 'warn'));
      hits.slice(0, 400).forEach(it => list.append(render(it)));
    };
    q.oninput = h.debounce(draw, 100);
    root.append(h.card(q, chips ? el('div', { style: 'margin-top:8px' }, chips) : null), count, list);
    draw(); setTimeout(() => q.focus(), 50);
    return { q, draw };
  };

  /* ================================================================== HTTP STATUS */
  const STATUS = rows(`
100|Continue|The server got the request headers; the client may send the body.|Large uploads sent with "Expect: 100-continue".
101|Switching Protocols|The server agrees to change protocol, as the client asked with an Upgrade header.|Opening a WebSocket connection.
102|Processing|WebDAV: the request was received and is still being worked on.|Long WebDAV operations (rarely used today).
103|Early Hints|Preliminary headers (often Link preload hints) sent before the final response.|Letting the browser preload CSS/fonts while the server is still thinking.
200|OK|The request worked. The body holds the result.|Any successful GET, or a POST/PUT that returns data.
201|Created|A new resource was created. The Location header usually points to it.|After a POST that creates a record.
202|Accepted|The request was accepted but the work is not finished yet.|Queued background jobs, emails to send later.
203|Non-Authoritative Information|The response was changed by a proxy and is not exactly what the origin sent.|Transforming proxies (rare).
204|No Content|It worked, and there is nothing to send back.|DELETE requests, or saving settings with no reply.
205|Reset Content|It worked; the client should reset its form or view.|Clearing a form after submission (rare).
206|Partial Content|Only part of the resource is sent, as asked with a Range header.|Video streaming and resumable downloads.
207|Multi-Status|WebDAV: several status codes for several resources, in an XML body.|Batch WebDAV operations.
208|Already Reported|WebDAV: members already listed earlier in this response.|Avoiding repeats in WebDAV bindings.
226|IM Used|The server applied instance manipulations (delta encoding) to the response.|Delta updates (very rare).
300|Multiple Choices|There are several possible responses; the client should choose.|Content negotiation with several formats (rare).
301|Moved Permanently|The resource has a new permanent URL (in Location). Search engines update links.|Changing a page's address forever. Clients may turn POST into GET.
302|Found|Temporary redirect to the URL in Location.|Short-term redirects, e.g. after login. Clients may turn POST into GET.
303|See Other|Go GET the result at another URL.|Post/Redirect/Get: after a form POST, send the browser to a results page.
304|Not Modified|The cached copy is still good; no body is sent.|Answering If-None-Match / If-Modified-Since.
305|Use Proxy|Deprecated: the resource must be accessed through a proxy.|Do not use; browsers ignore it.
307|Temporary Redirect|Temporary redirect that keeps the same method and body.|Redirecting a POST without it becoming a GET.
308|Permanent Redirect|Permanent redirect that keeps the same method and body.|Moving an API endpoint for good.
400|Bad Request|The server cannot understand the request (bad syntax, invalid JSON, missing fields).|Validation errors in the request.
401|Unauthorized|You need to log in (authenticate) first, or your credentials are wrong.|Missing or expired token. Send WWW-Authenticate.
402|Payment Required|Reserved for payments; some APIs use it when a plan limit or payment is needed.|Subscription or quota problems (non-standard use).
403|Forbidden|The server knows who you are, but you are not allowed to do this.|A student trying to open the teacher-only page.
404|Not Found|Nothing exists at this URL (or the server hides that it does).|Typos in URLs, deleted pages.
405|Method Not Allowed|The URL exists but does not accept this HTTP method. Allow lists the ones it does.|Sending DELETE to a read-only endpoint.
406|Not Acceptable|The server cannot produce a format listed in the Accept header.|Asking for XML from a JSON-only API.
407|Proxy Authentication Required|Like 401, but the proxy wants you to log in.|Corporate proxies.
408|Request Timeout|The client took too long to send the request.|Very slow or idle connections.
409|Conflict|The request conflicts with the current state of the resource.|Editing a record someone else just changed; duplicate usernames.
410|Gone|The resource used to exist and is permanently gone.|Removed content you want search engines to drop.
411|Length Required|The server needs a Content-Length header.|Uploads without a length.
412|Precondition Failed|A condition in If-Match / If-Unmodified-Since was false.|Optimistic locking with ETags.
413|Content Too Large|The request body is bigger than the server allows.|Uploading a file that is too big.
414|URI Too Long|The URL is longer than the server will read.|Huge query strings; use POST instead.
415|Unsupported Media Type|The server does not accept the body's Content-Type.|Sending form data to a JSON-only endpoint.
416|Range Not Satisfiable|The requested Range is outside the file.|Asking for bytes past the end of a file.
417|Expectation Failed|The server cannot meet the Expect header.|Servers that refuse "Expect: 100-continue".
418|I'm a teapot|An April Fools' joke from 1998 (HTCPCP). Some APIs use it for fun.|Easter eggs. Not for real errors.
421|Misdirected Request|The request went to a server that cannot answer for this host.|HTTP/2 connection reuse across domains.
422|Unprocessable Content|The syntax is fine but the data is invalid.|Form validation errors in many APIs (Rails, Laravel, FastAPI).
423|Locked|WebDAV: the resource is locked.|Files being edited by someone else.
424|Failed Dependency|WebDAV: this failed because an earlier request failed.|Batch operations.
425|Too Early|The server will not risk processing a request that might be replayed (TLS early data).|TLS 1.3 0-RTT protection.
426|Upgrade Required|Switch to another protocol (given in Upgrade) to continue.|Forcing a newer TLS or HTTP version.
428|Precondition Required|The server requires a conditional request (If-Match) to avoid lost updates.|APIs that demand ETags on updates.
429|Too Many Requests|You sent too many requests in a given time (rate limiting). Retry-After may say when to try again.|API rate limits, brute-force protection.
431|Request Header Fields Too Large|Headers (often cookies) are too big.|Too many or huge cookies.
451|Unavailable For Legal Reasons|Blocked for legal reasons, such as a court order or censorship.|Geo-blocked or legally removed content.
500|Internal Server Error|Something broke on the server and it has no more specific code.|Unhandled exceptions, bugs.
501|Not Implemented|The server does not support the feature needed (often the method).|Unknown HTTP methods.
502|Bad Gateway|A gateway or proxy got a bad answer from the server behind it.|Your app crashed behind Nginx or a load balancer.
503|Service Unavailable|The server is overloaded or down for maintenance. Retry-After may say when.|Maintenance windows, overloaded servers.
504|Gateway Timeout|A gateway or proxy did not get an answer in time from the server behind it.|Slow backends behind a proxy.
505|HTTP Version Not Supported|The server does not support the HTTP version used.|Very old or very new protocol versions.
506|Variant Also Negotiates|Content negotiation is misconfigured into a loop.|Server misconfiguration (rare).
507|Insufficient Storage|WebDAV: the server is out of space to finish the request.|Full disks.
508|Loop Detected|WebDAV: the server found an infinite loop.|Circular WebDAV bindings.
510|Not Extended|More extensions are required for the server to fulfil the request.|Obsolete (RFC 2774).
511|Network Authentication Required|You must log in to the network first (captive portal).|Hotel and café Wi-Fi sign-in pages.`, 4);
  D.httpStatus = (root, h) => {
    const CLS = { 1: ['ℹ️ 1xx Info', 'var(--soft)'], 2: ['✅ 2xx Success', '#c9f7ef'], 3: ['↪️ 3xx Redirect', '#dbeafe'], 4: ['⚠️ 4xx Client error', '#fff1b8'], 5: ['💥 5xx Server error', '#ffd6d2'] };
    const items = STATUS.map(([c, n, d, u]) => ({ c, n, d, u, _cat: c[0] }));
    searchUI(root, h, {
      items, placeholder: 'Search by code or word, e.g. 404, redirect, rate limit…', filters: [['all', 'All'], ...Object.entries(CLS).map(([k, v]) => [k, v[0]])],
      text: it => `${it.c} ${it.n} ${it.d} ${it.u}`,
      render: it => el('div', { class: 'dv-item', style: `border-left:10px solid ${CLS[it._cat][1]}` }, el('h4', null, el('span', { class: 'mm-mono' }, it.c), ' ', it.n, ' ', h.btn('Copy', () => h.copy(`${it.c} ${it.n}`), 'small')), el('div', null, it.d), el('small', { class: 'mm-muted' }, '💡 ' + it.u)),
    });
  };

  /* ================================================================== HTTP HEADERS */
  const HEADERS = rows(`
Accept|Request|Which content types the client can handle, with optional weights.|Accept: application/json, text/html;q=0.9
Accept-Encoding|Request|Which compressions the client understands.|Accept-Encoding: gzip, deflate, br, zstd
Accept-Language|Request|Preferred human languages, best first.|Accept-Language: en-US, es;q=0.8
Authorization|Request|Credentials for the server: Basic, Bearer token and others.|Authorization: Bearer eyJhbGciOi…
Cache-Control|Both|Caching rules: how long, who may cache, and when to revalidate.|Cache-Control: public, max-age=3600
Connection|Both|Whether to keep the connection open (HTTP/1.1 only).|Connection: keep-alive
Content-Disposition|Response|Show inline or download as a file, and with what name.|Content-Disposition: attachment; filename="report.pdf"
Content-Encoding|Both|Compression applied to the body.|Content-Encoding: gzip
Content-Language|Response|Language of the content.|Content-Language: en
Content-Length|Both|Size of the body in bytes.|Content-Length: 348
Content-Range|Response|Which part of the file a 206 response contains.|Content-Range: bytes 0-1023/146515
Content-Security-Policy|Response|Lists which sources of scripts, styles, images and more the page may load. A strong defense against XSS.|Content-Security-Policy: default-src 'self'; img-src *
Content-Type|Both|Media type (and charset) of the body.|Content-Type: application/json; charset=utf-8
Cookie|Request|Cookies the browser stored for this site.|Cookie: session=abc123; theme=dark
Date|Both|When the message was created.|Date: Tue, 08 Dec 2026 14:30:00 GMT
ETag|Response|A version fingerprint of the resource, for caching and safe updates.|ETag: "33a64df5"
Expect|Request|Expectations the server must meet, usually 100-continue.|Expect: 100-continue
Expires|Response|Old-style date after which the response is stale (Cache-Control wins).|Expires: Wed, 09 Dec 2026 00:00:00 GMT
Forwarded|Request|Standard way for proxies to pass the original client details.|Forwarded: for=192.0.2.60;proto=https
From|Request|Email of the person controlling the user agent (bots).|From: webmaster@example.com
Host|Request|The domain (and port) being requested. Required in HTTP/1.1.|Host: www.example.com
If-Match|Request|Only proceed if the ETag matches (safe updates).|If-Match: "33a64df5"
If-Modified-Since|Request|Send the body only if it changed since this date, else 304.|If-Modified-Since: Mon, 07 Dec 2026 10:00:00 GMT
If-None-Match|Request|Send the body only if the ETag is different, else 304.|If-None-Match: "33a64df5"
If-Unmodified-Since|Request|Only proceed if unchanged since this date.|If-Unmodified-Since: Mon, 07 Dec 2026 10:00:00 GMT
Keep-Alive|Both|Timeout and max requests for a persistent connection.|Keep-Alive: timeout=5, max=100
Last-Modified|Response|When the resource last changed.|Last-Modified: Mon, 07 Dec 2026 10:00:00 GMT
Link|Response|Related resources: preload hints, pagination, canonical URL.|Link: </style.css>; rel=preload; as=style
Location|Response|Where to go for a redirect (3xx) or the new resource (201).|Location: /students/42
Origin|Request|The site that started the request (used for CORS and CSRF checks).|Origin: https://app.example.com
Pragma|Request|Old HTTP/1.0 cache control; use Cache-Control instead.|Pragma: no-cache
Range|Request|Ask for only part of a file.|Range: bytes=0-1023
Referer|Request|The page the request came from (spelled wrong on purpose, since 1996).|Referer: https://example.com/page
Referrer-Policy|Response|How much referrer info the browser may send.|Referrer-Policy: strict-origin-when-cross-origin
Retry-After|Response|How long to wait before trying again (429, 503, 301).|Retry-After: 120
Server|Response|Software running on the server.|Server: nginx/1.27
Set-Cookie|Response|Store a cookie. Attributes: Expires, Max-Age, Path, Domain, Secure, HttpOnly, SameSite.|Set-Cookie: id=a3fW; Secure; HttpOnly; SameSite=Lax
Strict-Transport-Security|Response|HSTS: always use HTTPS for this site for a while.|Strict-Transport-Security: max-age=31536000; includeSubDomains
TE|Request|Transfer encodings the client accepts (usually trailers).|TE: trailers
Trailer|Both|Header fields that will come after a chunked body.|Trailer: Expires
Transfer-Encoding|Both|How the body is sent, e.g. chunked (HTTP/1.1).|Transfer-Encoding: chunked
Upgrade|Both|Ask to switch protocol, e.g. to WebSocket.|Upgrade: websocket
User-Agent|Request|Identifies the browser or client software.|User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) …
Vary|Response|Which request headers change the response (important for caches).|Vary: Accept-Encoding, Accept-Language
Via|Both|Proxies the message went through.|Via: 1.1 varnish
WWW-Authenticate|Response|How to authenticate, sent with 401.|WWW-Authenticate: Bearer realm="api"
Access-Control-Allow-Origin|Response|CORS: which origin may read the response.|Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Methods|Response|CORS preflight: allowed methods.|Access-Control-Allow-Methods: GET, POST, PUT
Access-Control-Allow-Headers|Response|CORS preflight: allowed request headers.|Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Allow-Credentials|Response|CORS: whether cookies/credentials are allowed.|Access-Control-Allow-Credentials: true
Access-Control-Expose-Headers|Response|CORS: which response headers JavaScript may read.|Access-Control-Expose-Headers: X-Total-Count
Access-Control-Max-Age|Response|CORS: how long the preflight result can be cached (seconds).|Access-Control-Max-Age: 600
Access-Control-Request-Method|Request|CORS preflight: the method the real request will use.|Access-Control-Request-Method: DELETE
Access-Control-Request-Headers|Request|CORS preflight: the headers the real request will send.|Access-Control-Request-Headers: Content-Type
X-Content-Type-Options|Response|nosniff stops browsers from guessing the content type.|X-Content-Type-Options: nosniff
X-Frame-Options|Response|Whether the page may be shown in a frame (clickjacking defense).|X-Frame-Options: DENY
Permissions-Policy|Response|Turns browser features (camera, geolocation…) on or off for the page.|Permissions-Policy: camera=(), geolocation=(self)
Cross-Origin-Opener-Policy|Response|Isolates the page from cross-origin popups.|Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy|Response|Only load cross-origin resources that opt in (needed for SharedArrayBuffer).|Cross-Origin-Embedder-Policy: require-corp
Cross-Origin-Resource-Policy|Response|Which sites may embed this resource.|Cross-Origin-Resource-Policy: same-site
Content-Security-Policy-Report-Only|Response|Test a CSP: report violations without blocking.|Content-Security-Policy-Report-Only: default-src 'self'
X-Forwarded-For|Request|Original client IP, added by proxies (non-standard but everywhere).|X-Forwarded-For: 203.0.113.7, 70.41.3.18
X-Forwarded-Proto|Request|Original protocol (http/https) seen by the proxy.|X-Forwarded-Proto: https
X-Forwarded-Host|Request|Original Host the client asked for.|X-Forwarded-Host: www.example.com
X-Requested-With|Request|Often XMLHttpRequest; marks AJAX requests in older frameworks.|X-Requested-With: XMLHttpRequest
X-Robots-Tag|Response|Search engine rules for non-HTML files.|X-Robots-Tag: noindex, nofollow
X-RateLimit-Limit|Response|Common (non-standard) rate limit: requests allowed per window.|X-RateLimit-Limit: 100
X-RateLimit-Remaining|Response|Requests left in this window.|X-RateLimit-Remaining: 42
RateLimit|Response|Standard-track rate limit info.|RateLimit: limit=100, remaining=42, reset=30
Sec-Fetch-Site|Request|Browser-set: same-origin, same-site, cross-site or none.|Sec-Fetch-Site: cross-site
Sec-Fetch-Mode|Request|Browser-set: cors, navigate, no-cors, same-origin, websocket.|Sec-Fetch-Mode: cors
Sec-Fetch-Dest|Request|Browser-set: what the response will be used for (document, image, script…).|Sec-Fetch-Dest: image
Sec-CH-UA|Request|Client hint: browser brand and version.|Sec-CH-UA: "Chromium";v="142", "Google Chrome";v="142"
Sec-CH-UA-Mobile|Request|Client hint: is it a mobile device?|Sec-CH-UA-Mobile: ?0
Sec-CH-UA-Platform|Request|Client hint: operating system.|Sec-CH-UA-Platform: "Windows"
Sec-WebSocket-Key|Request|WebSocket handshake key.|Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==
Sec-WebSocket-Accept|Response|WebSocket handshake answer.|Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=
Accept-Ranges|Response|Says the server supports Range requests.|Accept-Ranges: bytes
Age|Response|Seconds the response has been in a cache.|Age: 24
Allow|Response|Methods the resource supports (sent with 405).|Allow: GET, HEAD, POST
Alt-Svc|Response|The same service is also available elsewhere (e.g. HTTP/3).|Alt-Svc: h3=":443"; ma=86400
Clear-Site-Data|Response|Tell the browser to wipe cookies, storage or cache for the site (logout).|Clear-Site-Data: "cookies", "storage"
DNT|Request|Do Not Track preference (mostly retired).|DNT: 1
Priority|Request|Hints how urgent a resource is (HTTP/2 and 3).|Priority: u=1, i
Server-Timing|Response|Backend timing info shown in DevTools.|Server-Timing: db;dur=53, app;dur=47.2
Timing-Allow-Origin|Response|Which origins may see detailed resource timing.|Timing-Allow-Origin: *
Upgrade-Insecure-Requests|Request|The browser prefers HTTPS versions of links.|Upgrade-Insecure-Requests: 1`, 4);
  D.headersRef = (root, h) => {
    const items = HEADERS.map(([n, t, d, e]) => ({ n, t, d, e, _cat: /^(Access-Control|Origin)/.test(n) ? 'cors' : /Security|Policy|Options|Strict|Frame|Cross-Origin|Permissions|Referrer-Policy|Clear-Site/.test(n) ? 'sec' : /Cache|ETag|If-|Expires|Age|Last-Modified|Vary|Pragma/.test(n) ? 'cache' : t === 'Request' ? 'req' : 'res' }));
    searchUI(root, h, {
      items, placeholder: 'Search headers, e.g. cache, cookie, cors…', filters: [['all', 'All'], ['req', '📤 Request'], ['res', '📥 Response'], ['cache', '🗄️ Caching'], ['cors', '🌐 CORS'], ['sec', '🛡️ Security']],
      text: it => `${it.n} ${it.t} ${it.d} ${it.e}`,
      render: it => el('div', { class: 'dv-item' }, el('h4', null, el('span', { class: 'mm-mono' }, it.n), ' ', D.pill(it.t)), el('div', null, it.d), el('div', { style: 'margin-top:6px;display:flex;gap:8px;align-items:center;flex-wrap:wrap' }, el('code', null, it.e), h.btn('Copy', () => h.copy(it.e), 'small'))),
    });
  };

  /* ================================================================== MIME */
  const MIME_RAW = `aac audio/aac|abw application/x-abiword|apk application/vnd.android.package-archive|apng image/apng|arc application/x-freearc|avif image/avif|avi video/x-msvideo|azw application/vnd.amazon.ebook|bin application/octet-stream|bmp image/bmp|bz application/x-bzip|bz2 application/x-bzip2|c text/x-c|cda application/x-cdf|cjs text/javascript|class application/java-vm|cpp text/x-c++|cs text/x-csharp|csh application/x-csh|css text/css|csv text/csv|deb application/vnd.debian.binary-package|dmg application/x-apple-diskimage|doc application/msword|docm application/vnd.ms-word.document.macroEnabled.12|docx application/vnd.openxmlformats-officedocument.wordprocessingml.document|dot application/msword|dotx application/vnd.openxmlformats-officedocument.wordprocessingml.template|eot application/vnd.ms-fontobject|eml message/rfc822|epub application/epub+zip|exe application/vnd.microsoft.portable-executable|flac audio/flac|flv video/x-flv|gif image/gif|glb model/gltf-binary|gltf model/gltf+json|go text/x-go|gz application/gzip|h text/x-c|heic image/heic|heif image/heif|htm text/html|html text/html|ico image/vnd.microsoft.icon|ics text/calendar|ini text/plain|ipynb application/x-ipynb+json|iso application/x-iso9660-image|jar application/java-archive|java text/x-java-source|jpeg image/jpeg|jpg image/jpeg|jfif image/jpeg|js text/javascript|json application/json|jsonld application/ld+json|jsx text/javascript|jxl image/jxl|key application/vnd.apple.keynote|kml application/vnd.google-earth.kml+xml|kmz application/vnd.google-earth.kmz|less text/x-less|log text/plain|m3u audio/x-mpegurl|m3u8 application/vnd.apple.mpegurl|m4a audio/mp4|m4v video/x-m4v|manifest text/cache-manifest|map application/json|md text/markdown|markdown text/markdown|mid audio/midi|midi audio/midi|mjs text/javascript|mkv video/x-matroska|mobi application/x-mobipocket-ebook|mov video/quicktime|mp3 audio/mpeg|mp4 video/mp4|mpeg video/mpeg|mpg video/mpeg|mpkg application/vnd.apple.installer+xml|msi application/x-msdownload|ndjson application/x-ndjson|numbers application/vnd.apple.numbers|odp application/vnd.oasis.opendocument.presentation|ods application/vnd.oasis.opendocument.spreadsheet|odt application/vnd.oasis.opendocument.text|oga audio/ogg|ogg audio/ogg|ogv video/ogg|ogx application/ogg|opus audio/ogg|otf font/otf|pages application/vnd.apple.pages|pdf application/pdf|php application/x-httpd-php|pkg application/octet-stream|png image/png|ppt application/vnd.ms-powerpoint|pptm application/vnd.ms-powerpoint.presentation.macroEnabled.12|pptx application/vnd.openxmlformats-officedocument.presentationml.presentation|ps application/postscript|psd image/vnd.adobe.photoshop|py text/x-python|rar application/vnd.rar|rb text/x-ruby|rs text/x-rust|rss application/rss+xml|atom application/atom+xml|rtf application/rtf|sass text/x-sass|scss text/x-scss|sh application/x-sh|sql application/sql|sqlite application/vnd.sqlite3|srt application/x-subrip|stl model/stl|svg image/svg+xml|svgz image/svg+xml|swf application/x-shockwave-flash|swift text/x-swift|tar application/x-tar|tgz application/gzip|tif image/tiff|tiff image/tiff|toml application/toml|ts video/mp2t|tsv text/tab-separated-values|tsx text/tsx|ttf font/ttf|txt text/plain|vcf text/vcard|vsd application/vnd.visio|vtt text/vtt|vue text/x-vue|wasm application/wasm|wav audio/wav|weba audio/webm|webm video/webm|webmanifest application/manifest+json|webp image/webp|woff font/woff|woff2 font/woff2|xhtml application/xhtml+xml|xls application/vnd.ms-excel|xlsm application/vnd.ms-excel.sheet.macroEnabled.12|xlsx application/vnd.openxmlformats-officedocument.spreadsheetml.sheet|xml application/xml|xsd application/xml|xsl application/xslt+xml|xul application/vnd.mozilla.xul+xml|yaml application/yaml|yml application/yaml|zip application/zip|7z application/x-7z-compressed|3gp video/3gpp|3g2 video/3gpp2|aif audio/aiff|aiff audio/aiff|ai application/postscript|eps application/postscript|cr2 image/x-canon-cr2|nef image/x-nikon-nef|dng image/x-adobe-dng|raw image/x-raw|wmv video/x-ms-wmv|wma audio/x-ms-wma|xps application/vnd.ms-xpsdocument|ttc font/collection|sfnt font/sfnt|gpx application/gpx+xml|geojson application/geo+json|pem application/x-pem-file|crt application/x-x509-ca-cert|cer application/pkix-cert|der application/x-x509-ca-cert|p12 application/x-pkcs12|pfx application/x-pkcs12|asc application/pgp-signature|gpg application/pgp-encrypted|ics text/calendar|vcard text/vcard|torrent application/x-bittorrent|xz application/x-xz|zst application/zstd|lz application/x-lzip|cab application/vnd.ms-cab-compressed|dll application/x-msdownload|bat application/x-msdownload|cmd text/plain|ps1 text/plain|psm1 text/plain|lua text/x-lua|pl text/x-perl|r text/x-r|kt text/x-kotlin|dart application/vnd.dart|scala text/x-scala|hs text/x-haskell|ex text/x-elixir|elm text/x-elm|graphql application/graphql|gql application/graphql|proto text/plain|env text/plain|conf text/plain|cfg text/plain|properties text/plain|dockerfile text/plain|makefile text/plain|gradle text/plain|lock text/plain|patch text/x-diff|diff text/x-diff|tex application/x-tex|bib application/x-bibtex|odg application/vnd.oasis.opendocument.graphics|odf application/vnd.oasis.opendocument.formula|sb3 application/x.scratch.sb3|blend application/x-blender|obj model/obj|fbx application/octet-stream|usdz model/vnd.usdz+zip|3mf model/3mf|ply application/ply|dwg image/vnd.dwg|dxf image/vnd.dxf|mxl application/vnd.recordare.musicxml|musicxml application/vnd.recordare.musicxml+xml|ogm video/ogg|caf audio/x-caf|amr audio/amr|weba audio/webm|mka audio/x-matroska|mts video/mp2t|m2ts video/mp2t|vob video/dvd|jpe image/jpeg|pjpeg image/pjpeg|tga image/x-tga|xcf image/x-xcf|exr image/x-exr|hdr image/vnd.radiance|ktx2 image/ktx2|cur image/x-icon|jp2 image/jp2|cbz application/vnd.comicbook+zip|cbr application/vnd.comicbook-rar|azw3 application/vnd.amazon.mobi8-ebook|fb2 application/x-fictionbook+xml|djvu image/vnd.djvu|chm application/vnd.ms-htmlhelp|one application/onenote|msg application/vnd.ms-outlook|pst application/vnd.ms-outlook|mdb application/x-msaccess|accdb application/msaccess|db application/vnd.sqlite3|parquet application/vnd.apache.parquet|avro application/avro|arrow application/vnd.apache.arrow.file|feather application/vnd.apache.arrow.file|h5 application/x-hdf5|npy application/octet-stream|pkl application/octet-stream|onnx application/octet-stream|safetensors application/octet-stream`;
  const MIME = []; const seen = new Set();
  MIME_RAW.split('|').forEach(p => { const [e, m] = p.split(' '); if (!seen.has(e)) { seen.add(e); MIME.push([e, m]); } });
  D.MIME = MIME;
  D.mimeLookup = (root, h) => {
    const q = h.input({ type: 'search', value: '', placeholder: 'Type an extension (png, .docx) or a MIME type (image/, json)…', class: 'mm-input' });
    const out = el('div'), fileOut = el('div');
    const draw = () => {
      const s = q.value.trim().toLowerCase().replace(/^\*?\./, ''); out.innerHTML = '';
      const hits = !s ? MIME : MIME.filter(([e, m]) => e === s || e.startsWith(s) || m.includes(s));
      const exact = MIME.find(([e]) => e === s);
      if (exact) out.append(h.stats([['Extension', '.' + exact[0]], ['MIME type', exact[1]], ['Same type also used by', MIME.filter(x => x[1] === exact[1] && x[0] !== exact[0]).map(x => '.' + x[0]).join(' ') || '—']]));
      out.append(el('p', { class: 'mm-muted' }, `${hits.length} of ${MIME.length} types`), h.table(['Extension', 'MIME type', ''], hits.slice(0, 500).map(([e, m]) => ['.' + e, el('code', { class: 'dv-inline' }, m), h.btn('Copy', () => h.copy(m), 'small')])));
    };
    q.oninput = h.debounce(draw, 100);
    const drop = h.drop({ label: 'Or drop files to detect their type', multiple: true, onFiles: async files => {
      fileOut.innerHTML = '';
      const r = [];
      for (const f of files) { const b = new Uint8Array(await f.slice(0, 4096).arrayBuffer()); const sn = D.sniff(b); const byExt = (MIME.find(([e]) => e === h.ext(f.name)) || [])[1]; r.push([f.name, f.type || '(none)', byExt || '(unknown)', sn ? sn[0] : D.isText(b) ? 'text' : '(unknown)', sn && byExt && sn[0] !== byExt && !(sn[0].split('/')[0] === byExt.split('/')[0]) ? D.pill('⚠️ mismatch', 'warn') : D.pill('ok', 'ok')]); }
      fileOut.append(h.table(['File', 'Browser says', 'By extension', 'By content (magic bytes)', ''], r));
    } });
    root.append(h.field('Search', q), drop, fileOut, out); draw();
  };

  /* ================================================================== GIT COMMANDS */
  const GIT = rows(`
Setup|git config --global user.name "Your Name"|Set the name that goes on your commits.
Setup|git config --global user.email "you@example.com"|Set the email that goes on your commits.
Setup|git config --global init.defaultBranch main|New repositories start on a branch called main.
Setup|git config --global core.editor "code --wait"|Use VS Code to write commit messages.
Setup|git config --list --show-origin|See every setting and where it came from.
Setup|git config --global alias.lg "log --oneline --graph --decorate --all"|Create a shortcut: git lg.
Start|git init|Turn the current folder into a git repository.
Start|git clone <url>|Copy a remote repository to your computer.
Start|git clone --depth 1 <url>|Clone only the latest snapshot (faster, no history).
Start|git clone -b <branch> <url>|Clone and check out a specific branch.
Everyday|git status|What changed, what is staged, which branch you are on.
Everyday|git status -sb|Short status with branch info.
Everyday|git add <file>|Stage a file for the next commit.
Everyday|git add .|Stage every change in this folder and below.
Everyday|git add -p|Pick which pieces (hunks) of changes to stage, one by one.
Everyday|git commit -m "message"|Save the staged changes as a commit.
Everyday|git commit -am "message"|Stage all tracked files and commit in one step (new files are not included).
Everyday|git diff|Changes not yet staged.
Everyday|git diff --staged|Changes that are staged and will go in the next commit.
Everyday|git diff main...feature|What a branch changed since it split from main.
Everyday|git mv old new|Rename or move a file and stage it.
Everyday|git rm <file>|Delete a file and stage the deletion.
Everyday|git rm --cached <file>|Stop tracking a file but keep it on disk (then add it to .gitignore).
Everyday|git restore <file>|Throw away unstaged changes in a file.
Everyday|git restore --staged <file>|Unstage a file but keep the changes.
Branches|git branch|List local branches.
Branches|git branch -a|List local and remote branches.
Branches|git switch <branch>|Move to another branch.
Branches|git switch -c <branch>|Create a new branch and move to it.
Branches|git checkout -b <branch>|Older way to create and switch to a branch.
Branches|git branch -d <branch>|Delete a branch that is already merged.
Branches|git branch -D <branch>|Force-delete a branch, even if unmerged.
Branches|git branch -m <new-name>|Rename the current branch.
Branches|git merge <branch>|Merge another branch into the current one.
Branches|git merge --no-ff <branch>|Merge and always create a merge commit.
Branches|git merge --abort|Give up on a merge that has conflicts.
Branches|git rebase main|Replay your branch's commits on top of main.
Branches|git rebase -i HEAD~3|Edit, squash, reorder or reword the last 3 commits.
Branches|git rebase --abort|Cancel a rebase in progress.
Branches|git cherry-pick <commit>|Copy one commit onto the current branch.
Remote|git remote -v|Show the remotes and their URLs.
Remote|git remote add origin <url>|Connect your repo to a remote called origin.
Remote|git remote set-url origin <url>|Change the remote's URL.
Remote|git fetch|Download new commits from the remote without merging.
Remote|git fetch --prune|Fetch and forget remote branches that were deleted.
Remote|git pull|Fetch and merge the remote branch into yours.
Remote|git pull --rebase|Fetch and rebase your commits on top (cleaner history).
Remote|git push|Upload your commits.
Remote|git push -u origin <branch>|Push a new branch and remember where it goes.
Remote|git push --force-with-lease|Overwrite the remote branch, but only if nobody else pushed meanwhile.
Remote|git push origin --delete <branch>|Delete a branch on the remote.
History|git log|Full commit history.
History|git log --oneline --graph --all|Compact history with a branch graph.
History|git log -p <file>|History of one file, with the changes.
History|git log --author="Ada"|Commits by one person.
History|git log -S "text"|Find commits that added or removed some text.
History|git show <commit>|Show what one commit changed.
History|git blame <file>|Who last changed each line, and when.
History|git shortlog -sn|Commit counts per author.
History|git reflog|Every place HEAD has been. Your safety net for recovering "lost" commits.
History|git bisect start|Binary-search history to find the commit that introduced a bug.
Stash|git stash|Put uncommitted changes aside for later.
Stash|git stash -u|Stash including untracked files.
Stash|git stash list|See your stashes.
Stash|git stash pop|Bring back the latest stash and remove it from the list.
Stash|git stash apply stash@{1}|Bring back a specific stash but keep it in the list.
Stash|git stash drop|Delete the latest stash.
Tags|git tag|List tags.
Tags|git tag -a v1.0.0 -m "First release"|Create an annotated tag.
Tags|git push --tags|Upload tags to the remote.
Tags|git tag -d v1.0.0|Delete a local tag.
Clean|git clean -n|Preview which untracked files would be deleted.
Clean|git clean -fd|Delete untracked files and folders (careful!).
Clean|git gc|Tidy up and compress the repository.
Advanced|git worktree add ../hotfix hotfix|Check out another branch in a second folder at the same time.
Advanced|git submodule update --init --recursive|Download submodules after cloning.
Advanced|git sparse-checkout set <folder>|Only check out some folders of a huge repo.
Advanced|git archive -o latest.zip HEAD|Export the current snapshot as a ZIP.
Advanced|git describe --tags|Name the current commit relative to the nearest tag.`, 3);
  const UNDO = rows(`
I want to change my last commit message|git commit --amend -m "Better message"|Only if you have not pushed yet. After pushing you would need --force-with-lease.
I forgot to add a file to my last commit|git add forgotten.txt && git commit --amend --no-edit|Adds the file into the previous commit.
Undo my last commit but keep the changes|git reset --soft HEAD~1|The changes stay staged, ready to commit again.
Undo my last commit and unstage the changes|git reset HEAD~1|Changes stay in your files, unstaged.
Throw away my last commit completely|git reset --hard HEAD~1|⚠️ Deletes the work. Recover with git reflog if you regret it.
Undo a commit that is already pushed|git revert <commit>|Makes a new commit that cancels the old one. Safe for shared branches.
Discard all local changes|git restore . && git clean -fd|⚠️ Resets tracked files and deletes untracked ones.
Unstage everything|git restore --staged .|Keeps your edits, just unstages them.
I committed to the wrong branch|git switch correct-branch && git cherry-pick <commit> && git switch - && git reset --hard HEAD~1|Moves the commit to the right branch and removes it from the wrong one.
I deleted a branch by accident|git reflog  then  git branch <name> <commit>|Find the last commit of the branch in reflog and recreate it.
Get a deleted file back|git restore --source=HEAD~1 <file>|Or use the commit before the one that deleted it.
Undo a merge that has not been pushed|git reset --hard ORIG_HEAD|ORIG_HEAD points to where you were before the merge.
Undo a pushed merge|git revert -m 1 <merge-commit>|-m 1 keeps the main line's side.
Stop tracking a file that is now in .gitignore|git rm --cached <file> && git commit -m "Stop tracking file"|The file stays on your disk.
Make my branch match the remote exactly|git fetch origin && git reset --hard origin/<branch>|⚠️ Throws away local commits and changes.
Squash my last 3 commits into one|git reset --soft HEAD~3 && git commit -m "One combined commit"|Simple alternative to interactive rebase.
I pushed a secret (password, key)|Rotate the secret first! Then rewrite history with git filter-repo or BFG.|Deleting it in a new commit does not remove it from history.`, 3);
  D.gitRef = (root, h) => {
    const cats = [...new Set(GIT.map(x => x[0]))];
    const items = [...GIT.map(([c, cmd, d]) => ({ c, cmd, d, _cat: c })), ...UNDO.map(([p, cmd, n]) => ({ c: 'Undo', p, cmd, d: n, _cat: 'Undo' }))];
    searchUI(root, h, {
      items, placeholder: 'Search, e.g. undo commit, branch, stash…', filters: [['all', 'All'], ['Undo', '⏪ Undo recipes'], ...cats.map(c => [c, c])],
      text: it => `${it.c} ${it.cmd} ${it.d} ${it.p || ''}`,
      render: it => el('div', { class: 'dv-item' }, it.p ? el('h4', null, '⏪ ' + it.p) : null, el('div', { style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap' }, el('code', { style: 'font-size:14px' }, it.cmd), h.btn('Copy', () => h.copy(it.cmd.replace(/  then  /, '\n')), 'small'), it.p ? null : D.pill(it.c)), el('div', { class: it.p ? 'mm-muted' : '' }, it.d)),
    });
  };

  /* ================================================================== ASCII TABLE */
  const CTRL = rows(`NUL|Null|^@|\\0
SOH|Start of Heading|^A|
STX|Start of Text|^B|
ETX|End of Text|^C|
EOT|End of Transmission|^D|
ENQ|Enquiry|^E|
ACK|Acknowledge|^F|
BEL|Bell (beep)|^G|\\a
BS|Backspace|^H|\\b
HT|Horizontal Tab|^I|\\t
LF|Line Feed (new line)|^J|\\n
VT|Vertical Tab|^K|\\v
FF|Form Feed (new page)|^L|\\f
CR|Carriage Return|^M|\\r
SO|Shift Out|^N|
SI|Shift In|^O|
DLE|Data Link Escape|^P|
DC1|Device Control 1 (XON)|^Q|
DC2|Device Control 2|^R|
DC3|Device Control 3 (XOFF)|^S|
DC4|Device Control 4|^T|
NAK|Negative Acknowledge|^U|
SYN|Synchronous Idle|^V|
ETB|End of Transmission Block|^W|
CAN|Cancel|^X|
EM|End of Medium|^Y|
SUB|Substitute|^Z|
ESC|Escape|^[|\\e
FS|File Separator|^\\|
GS|Group Separator|^]|
RS|Record Separator|^^|
US|Unit Separator|^_|`, 4);
  const PRINT_NAMES = { 32: 'Space', 33: 'Exclamation mark', 34: 'Double quote', 35: 'Number sign / hash', 36: 'Dollar sign', 37: 'Percent', 38: 'Ampersand', 39: 'Apostrophe', 40: 'Left parenthesis', 41: 'Right parenthesis', 42: 'Asterisk', 43: 'Plus', 44: 'Comma', 45: 'Hyphen / minus', 46: 'Period', 47: 'Slash', 58: 'Colon', 59: 'Semicolon', 60: 'Less-than', 61: 'Equals', 62: 'Greater-than', 63: 'Question mark', 64: 'At sign', 91: 'Left bracket', 92: 'Backslash', 93: 'Right bracket', 94: 'Caret', 95: 'Underscore', 96: 'Backtick', 123: 'Left brace', 124: 'Vertical bar / pipe', 125: 'Right brace', 126: 'Tilde', 127: 'Delete' };
  D.asciiTable = (root, h) => {
    const items = Array.from({ length: 128 }, (_, i) => {
      const c = i < 32 ? CTRL[i] : null;
      const ch = i < 32 ? c[0] : i === 127 ? 'DEL' : i === 32 ? 'SP' : String.fromCharCode(i);
      const name = i < 32 ? c[1] + (c[2] ? ` · ${c[2]}` : '') + (c[3] ? ` · ${c[3]}` : '') : PRINT_NAMES[i] || (i >= 48 && i <= 57 ? 'Digit ' + (i - 48) : i >= 65 && i <= 90 ? 'Capital ' + ch : 'Small ' + ch);
      return { i, ch, name, _cat: i < 32 || i === 127 ? 'ctrl' : /[0-9]/.test(ch) ? 'digit' : /[A-Za-z]/.test(ch) ? 'letter' : 'symbol' };
    });
    const q = h.input({ type: 'search', placeholder: 'Search: 65, 0x41, A, tab, bracket…', class: 'mm-input' });
    const f = D.seg([['all', 'All 128'], ['ctrl', 'Control'], ['digit', 'Digits'], ['letter', 'Letters'], ['symbol', 'Symbols']], 'all', () => draw());
    const out = el('div');
    const draw = () => {
      const s = q.value.trim().toLowerCase();
      const hits = items.filter(it => (f.value === 'all' || it._cat === f.value) && (!s || String(it.i) === s || '0x' + it.i.toString(16) === s || it.i.toString(16) === s.replace(/^0x/, '') && /^0x/.test(s) || it.ch.toLowerCase() === s || it.name.toLowerCase().includes(s)));
      out.innerHTML = '';
      out.append(h.table(['Char', 'Dec', 'Hex', 'Oct', 'Binary', 'HTML', 'Description'], hits.map(it => [el('b', { class: 'mm-mono', style: 'font-size:17px' }, it.ch), it.i, it.i.toString(16).toUpperCase().padStart(2, '0'), it.i.toString(8).padStart(3, '0'), it.i.toString(2).padStart(8, '0'), `&#${it.i};`, it.name])));
    };
    q.oninput = h.debounce(draw, 100);
    root.append(h.card(q, el('div', { style: 'margin-top:8px' }, f)), out, h.note('Tip: uppercase and lowercase letters differ by exactly 32 (one bit): A = 65 = 01000001, a = 97 = 01100001.'));
    draw();
  };

  /* ================================================================== GITIGNORE */
  const GI = {
    'Node': `# Dependencies\nnode_modules/\n.pnp\n.pnp.*\n.yarn/*\n!.yarn/patches\n!.yarn/releases\n\n# Logs\nlogs\n*.log\nnpm-debug.log*\nyarn-debug.log*\nyarn-error.log*\npnpm-debug.log*\n\n# Builds and caches\ndist/\nbuild/\ncoverage/\n.nyc_output/\n.cache/\n.parcel-cache/\n.eslintcache\n.turbo/\n*.tsbuildinfo\n\n# Environment\n.env\n.env.*\n!.env.example`,
    'Next.js': `.next/\nout/\nnext-env.d.ts\n.vercel/\n*.pem`,
    'React / Vite': `dist/\ndist-ssr/\n*.local\n.vite/`,
    'Vue / Nuxt': `.nuxt/\n.output/\n.data/\n.nitro/\ndist/`,
    'Svelte / SvelteKit': `.svelte-kit/\n/build\n/package\n.vercel/\n.netlify/`,
    'Angular': `/dist\n/tmp\n/out-tsc\n/bazel-out\n.angular/cache\n/.sass-cache\n/connect.lock\n/libpeerconnection.log\ntestem.log\n/typings`,
    'Python': `# Byte code\n__pycache__/\n*.py[cod]\n*$py.class\n\n# Packaging\nbuild/\ndist/\n*.egg-info/\n.eggs/\nwheels/\n\n# Virtual environments\n.venv/\nvenv/\nenv/\nENV/\n\n# Tools\n.pytest_cache/\n.mypy_cache/\n.ruff_cache/\n.tox/\n.coverage\nhtmlcov/\n.ipynb_checkpoints/\n\n# Environment\n.env`,
    'Django': `*.log\nlocal_settings.py\ndb.sqlite3\ndb.sqlite3-journal\nmedia/\nstaticfiles/`,
    'Jupyter': `.ipynb_checkpoints/\n*/.ipynb_checkpoints/*\nprofile_default/\nipython_config.py`,
    'Go': `# Binaries\n*.exe\n*.exe~\n*.dll\n*.so\n*.dylib\n/bin/\n\n# Test output\n*.test\n*.out\ncoverage.*\n\n# Workspace\ngo.work\ngo.work.sum\n\n# Vendor (uncomment if you do not commit it)\n# vendor/`,
    'Rust': `/target/\n**/*.rs.bk\n*.pdb\n# Libraries usually ignore the lock file; apps commit it\n# Cargo.lock`,
    'Java': `*.class\n*.jar\n*.war\n*.ear\n*.nar\nhs_err_pid*\nreplay_pid*\n\n# Maven\ntarget/\n\n# Gradle\n.gradle/\nbuild/\n!gradle/wrapper/gradle-wrapper.jar`,
    'Kotlin / Gradle': `.gradle/\nbuild/\n.kotlin/\nlocal.properties\n*.hprof`,
    'Android': `*.apk\n*.aab\n*.ap_\n*.dex\nbin/\ngen/\nout/\n.gradle/\nbuild/\nlocal.properties\ncaptures/\n.externalNativeBuild/\n.cxx/\n*.jks\n*.keystore\ngoogle-services.json`,
    'Swift / Xcode': `xcuserdata/\n*.xcscmblueprint\n*.xccheckout\nDerivedData/\nbuild/\n*.moved-aside\n*.hmap\n*.ipa\n*.dSYM.zip\n*.dSYM\n.build/\nPods/\nCarthage/Build/\nfastlane/report.xml\nfastlane/Preview.html\nfastlane/screenshots/**/*.png`,
    'Flutter / Dart': `.dart_tool/\n.packages\n.pub-cache/\n.pub/\nbuild/\n.flutter-plugins\n.flutter-plugins-dependencies\n*.iml\n**/ios/Pods/\n**/android/.gradle`,
    'C / C++': `# Objects\n*.o\n*.obj\n*.ko\n*.elf\n\n# Precompiled headers\n*.gch\n*.pch\n\n# Libraries\n*.lib\n*.a\n*.la\n*.lo\n*.dll\n*.so\n*.so.*\n*.dylib\n\n# Executables\n*.exe\n*.out\n*.app\n\n# Build systems\nbuild/\ncmake-build-*/\nCMakeFiles/\nCMakeCache.txt\ncmake_install.cmake\nMakefile\ncompile_commands.json`,
    'C# / .NET': `bin/\nobj/\n*.user\n*.suo\n*.userprefs\n.vs/\n*.nupkg\npackages/\nTestResults/\n[Dd]ebug/\n[Rr]elease/\nx64/\nx86/\n*.pdb\nappsettings.Development.json`,
    'Ruby / Rails': `*.gem\n*.rbc\n.bundle/\nvendor/bundle/\nlog/*\ntmp/*\n!log/.keep\n!tmp/.keep\ncoverage/\nstorage/*\npublic/assets\n.byebug_history\nconfig/master.key\n.env`,
    'PHP / Laravel': `/vendor/\n/node_modules/\n/public/build\n/public/hot\n/public/storage\n/storage/*.key\n.env\n.env.backup\n.phpunit.result.cache\nHomestead.json\nHomestead.yaml\nnpm-debug.log\n.phpactor.json`,
    'Unity': `/[Ll]ibrary/\n/[Tt]emp/\n/[Oo]bj/\n/[Bb]uild/\n/[Bb]uilds/\n/[Ll]ogs/\n/[Uu]ser[Ss]ettings/\n/[Mm]emoryCaptures/\n*.csproj\n*.unityproj\n*.sln\n*.suo\n*.tmp\n*.user\n*.userprefs\n*.pidb\n*.booproj\n*.svd\n*.pdb\n*.mdb\n*.opendb\n*.VC.db\n*.apk\n*.aab\n*.unitypackage\ncrashlytics-build.properties\n.vsconfig`,
    'Godot': `.godot/\n.import/\nexport.cfg\nexport_presets.cfg\n*.translation\nmono_crash.*.json\n.mono/\ndata_*/`,
    'Terraform': `**/.terraform/*\n*.tfstate\n*.tfstate.*\ncrash.log\ncrash.*.log\n*.tfvars\n*.tfvars.json\noverride.tf\noverride.tf.json\n*_override.tf\n*_override.tf.json\n.terraformrc\nterraform.rc`,
    'Docker': `# Keep secrets out of images and repos\n.env\n*.env\ndocker-compose.override.yml\n.docker/`,
    'R': `.Rproj.user/\n.Rhistory\n.RData\n.Ruserdata\n*.Rproj\n.Renviron\n/*.tar.gz\n/*.Rcheck/\nvignettes/*.html\nvignettes/*.pdf\nrsconnect/`,
    'Jekyll / Hugo': `_site/\n.sass-cache/\n.jekyll-cache/\n.jekyll-metadata\n/public/\n/resources/_gen/\n.hugo_build.lock`,
    'LaTeX': `*.aux\n*.lof\n*.log\n*.lot\n*.fls\n*.out\n*.toc\n*.fmt\n*.fot\n*.cb\n*.cb2\n*.bbl\n*.bcf\n*.blg\n*-blx.aux\n*-blx.bib\n*.run.xml\n*.fdb_latexmk\n*.synctex\n*.synctex.gz\n*.pdfsync`,
    'VS Code': `.vscode/*\n!.vscode/settings.json\n!.vscode/tasks.json\n!.vscode/launch.json\n!.vscode/extensions.json\n*.code-workspace\n.history/`,
    'JetBrains (IntelliJ, PyCharm, WebStorm)': `.idea/\n*.iml\n*.iws\n*.ipr\nout/\n.idea_modules/`,
    'Vim / Neovim': `[._]*.s[a-v][a-z]\n[._]*.sw[a-p]\n[._]s[a-rt-v][a-z]\n[._]ss[a-gi-z]\n[._]sw[a-p]\nSession.vim\nSessionx.vim\n.netrwhist\n*~\ntags\n[._]*.un~`,
    'Emacs': `*~\n\\#*\\#\n/.emacs.desktop\n/.emacs.desktop.lock\n*.elc\nauto-save-list\ntramp\n.\\#*\n.projectile\n.dir-locals.el`,
    'Sublime Text': `*.tmlanguage.cache\n*.tmPreferences.cache\n*.stTheme.cache\n*.sublime-workspace\nsftp-config.json`,
    'macOS': `.DS_Store\n.AppleDouble\n.LSOverride\nIcon\\r\n._*\n.DocumentRevisions-V100\n.fseventsd\n.Spotlight-V100\n.TemporaryItems\n.Trashes\n.VolumeIcon.icns\n.com.apple.timemachine.donotpresent\n.AppleDB\n.AppleDesktop\nNetwork Trash Folder\nTemporary Items\n.apdisk`,
    'Windows': `Thumbs.db\nThumbs.db:encryptable\nehthumbs.db\nehthumbs_vista.db\n*.stackdump\n[Dd]esktop.ini\n$RECYCLE.BIN/\n*.cab\n*.msi\n*.msix\n*.msm\n*.msp\n*.lnk`,
    'Linux': `*~\n.fuse_hidden*\n.directory\n.Trash-*\n.nfs*`,
    'Secrets & keys': `# Never commit these\n.env\n.env.*\n!.env.example\n*.pem\n*.key\n*.p12\n*.pfx\nid_rsa\nid_ed25519\n*.kdbx\nsecrets.json\ncredentials.json\nservice-account*.json`,
  };
  D.gitignoreTool = (root, h) => {
    const picked = new Set(['Node', 'macOS', 'Windows', 'VS Code']);
    const q = h.input({ type: 'search', placeholder: 'Filter templates…', class: 'mm-input' });
    const box = el('div', { class: 'dv-seg' }), out = h.textarea({ rows: 18, readOnly: false }), stats = h.stats([]);
    const dedupe = h.check('Remove duplicate lines', true), heads = h.check('Section headings', true);
    const extra = h.textarea({ rows: 3, placeholder: 'Your own extra rules, e.g.\n/uploads/\n*.bak' });
    const build = () => {
      const seenL = new Set(); const parts = [];
      for (const name of Object.keys(GI)) {
        if (!picked.has(name)) continue;
        let lines = GI[name].split('\n');
        if (dedupe.input.checked) lines = lines.filter(l => { if (!l.trim() || l.startsWith('#')) return true; if (seenL.has(l)) return false; seenL.add(l); return true; });
        parts.push((heads.input.checked ? `### ${name} ###\n` : '') + lines.join('\n').replace(/\n{3,}/g, '\n\n'));
      }
      if (extra.value.trim()) parts.push((heads.input.checked ? '### Custom ###\n' : '') + extra.value.trim());
      out.value = parts.join('\n\n') + (parts.length ? '\n' : '');
      stats.set([['Templates', picked.size], ['Rules', out.value.split('\n').filter(l => l.trim() && !l.startsWith('#')).length]]);
    };
    const drawBtns = () => {
      box.innerHTML = ''; const s = q.value.toLowerCase();
      Object.keys(GI).filter(n => !s || n.toLowerCase().includes(s)).forEach(n => { const b = h.btn((picked.has(n) ? '✓ ' : '+ ') + n, () => { picked.has(n) ? picked.delete(n) : picked.add(n); drawBtns(); build(); }, 'small'); if (picked.has(n)) b.classList.add('on'); box.append(b); });
    };
    q.oninput = drawBtns; dedupe.input.onchange = heads.input.onchange = build; extra.oninput = h.debounce(build, 200);
    /* Chromium's File System Access save dialog can keep the leading dot; other browsers fall back to a download */
    const canPick = typeof window.showSaveFilePicker === 'function' && window.isSecureContext && window.self === window.top;
    const saved = el('div');
    const saveBtn = h.btn('💾 Save .gitignore…', async () => {
      saved.innerHTML = '';
      let fh;
      try { fh = await window.showSaveFilePicker({ suggestedName: '.gitignore', types: [{ description: 'Git ignore rules', accept: { 'text/plain': ['.gitignore'] } }] }); }
      catch (e) { if (e && e.name === 'AbortError') return; saved.append(h.note('The save dialog is not available here (' + (e.message || e) + '), so the file was downloaded instead. Rename it to .gitignore if the dot is missing.', 'warn')); h.download(out.value, '.gitignore', 'application/octet-stream'); return; }
      try { const w = await fh.createWritable(); await w.write(new Blob([out.value], { type: 'text/plain' })); await w.close(); }
      catch (e) { h.toast('Could not write the file: ' + (e.message || e), 'err'); return; }
      saved.append(fh.name === '.gitignore' ? h.note('✅ Saved as .gitignore', 'ok') : h.note(`Saved as "${fh.name}". Rename it to .gitignore so git finds it.`, 'warn'));
    }, 'primary');
    root.append(h.card(q, el('div', { style: 'margin-top:10px' }, box), h.row(dedupe, heads, h.btn('Clear all', () => { picked.clear(); drawBtns(); build(); }, 'small'))), h.field('Extra rules', extra), stats,
      h.row(h.copyBtn(() => out.value, '📋 Copy'), canPick ? saveBtn : null, h.downloadBtn(() => out.value, '.gitignore', canPick ? '⬇️ Download instead' : '💾 Download .gitignore', 'application/octet-stream')), saved, h.field('.gitignore', out),
      h.note((canPick ? '“Save .gitignore” lets you pick the folder (your project root) and keeps the leading dot. ' : '') + 'A normal download may arrive as "gitignore" (browsers drop the leading dot); just rename it to .gitignore. Files git already tracks are not affected by .gitignore. Run git rm --cached <file> to stop tracking them.'));
    drawBtns(); build();
  };

  /* ================================================================== REGEX LIBRARY */
  const REGEX = [
    ['Email address', 'Web', '^[\\w.+-]+@[A-Za-z0-9-]+(\\.[A-Za-z0-9-]+)*\\.[A-Za-z]{2,}$', '', 'A practical email check (not the full RFC, which nobody uses).', 'ada@example.com', 'ada@example'],
    ['URL (http/https)', 'Web', '^https?:\\/\\/[^\\s/$.?#].[^\\s]*$', 'i', 'A web address starting with http:// or https://.', 'https://example.com/a?b=1', 'example.com'],
    ['Domain name', 'Web', '^(?=.{1,253}$)(?:(?!-)[A-Za-z0-9-]{1,63}(?<!-)\\.)+[A-Za-z]{2,63}$', '', 'Like example.co.uk (no protocol).', 'sub.example.co.uk', '-bad.com'],
    ['Slug', 'Web', '^[a-z0-9]+(?:-[a-z0-9]+)*$', '', 'URL-friendly lowercase words joined by hyphens.', 'my-first-post', 'My Post'],
    ['Hashtag', 'Web', '#[\\p{L}\\p{N}_]+', 'gu', 'Find #hashtags (any language).', 'Love #coding and #café', 'no tags here'],
    ['@mention', 'Web', '(?<![\\w@])@[A-Za-z0-9_]{1,30}', 'g', 'Find @usernames.', 'thanks @mrmorris!', 'email@example.com'],
    ['Hex color', 'Web', '^#(?:[0-9a-fA-F]{3,4}){1,2}$', '', '#rgb, #rgba, #rrggbb or #rrggbbaa.', '#7c3aed', '#12345'],
    ['HTML tag', 'Web', '<\\/?([a-zA-Z][\\w-]*)\\b[^>]*>', 'g', 'Opening or closing tags (for quick searches, not real HTML parsing).', '<p class="x">hi</p>', 'a < b'],
    ['IPv4 address', 'Network', '^(?:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)$', '', 'Four numbers 0–255.', '192.168.1.10', '256.1.1.1'],
    ['IPv6 address (simple)', 'Network', '^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$|^(?:[0-9a-fA-F]{1,4}:)*:(?::[0-9a-fA-F]{1,4})*$', '', 'Full or :: compressed forms (use a parser for full checks).', '2001:db8::1', '2001:db8:::1'],
    ['MAC address', 'Network', '^(?:[0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}$', '', 'Six pairs of hex digits.', '00:1A:2b:3C:4d:5E', '00:1A:2B:3C:4D'],
    ['Port number', 'Network', '^(?:[1-9]\\d{0,3}|[1-5]\\d{4}|6[0-4]\\d{3}|65[0-4]\\d{2}|655[0-2]\\d|6553[0-5])$', '', '1–65535.', '8080', '70000'],
    ['US phone number', 'Contact', '^(?:\\+1[ .-]?)?\\(?\\d{3}\\)?[ .-]?\\d{3}[ .-]?\\d{4}$', '', '(555) 123-4567, 555.123.4567, +1 555 123 4567.', '(555) 123-4567', '123-45-678'],
    ['International phone (E.164)', 'Contact', '^\\+[1-9]\\d{6,14}$', '', 'Plus sign and up to 15 digits, no spaces.', '+442071838750', '0044 20 7183'],
    ['US ZIP code', 'Contact', '^\\d{5}(?:-\\d{4})?$', '', '12345 or 12345-6789.', '43004-1234', '4300'],
    ['UK postcode', 'Contact', '^[A-Z]{1,2}\\d[A-Z\\d]? ?\\d[A-Z]{2}$', 'i', 'Like SW1A 1AA.', 'SW1A 1AA', 'SW1A1'],
    ['Canadian postal code', 'Contact', '^[ABCEGHJ-NPRSTVXY]\\d[ABCEGHJ-NPRSTV-Z] ?\\d[ABCEGHJ-NPRSTV-Z]\\d$', 'i', 'Like K1A 0B1.', 'K1A 0B1', 'D1A 0B1'],
    ['Date YYYY-MM-DD', 'Date & time', '^\\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])$', '', 'ISO date (does not check month lengths).', '2026-12-08', '2026-13-01'],
    ['Date MM/DD/YYYY', 'Date & time', '^(0?[1-9]|1[0-2])\\/(0?[1-9]|[12]\\d|3[01])\\/\\d{4}$', '', 'US style date.', '12/08/2026', '13/08/2026'],
    ['Date DD/MM/YYYY', 'Date & time', '^(0?[1-9]|[12]\\d|3[01])\\/(0?[1-9]|1[0-2])\\/\\d{4}$', '', 'Day-first date.', '08/12/2026', '32/12/2026'],
    ['Time 24-hour', 'Date & time', '^([01]\\d|2[0-3]):[0-5]\\d(:[0-5]\\d)?$', '', 'HH:MM or HH:MM:SS.', '23:59', '24:00'],
    ['Time 12-hour', 'Date & time', '^(0?[1-9]|1[0-2]):[0-5]\\d\\s?(AM|PM)$', 'i', '3:30 PM style.', '3:30 PM', '13:30 PM'],
    ['ISO 8601 date-time', 'Date & time', '^\\d{4}-\\d\\d-\\d\\dT\\d\\d:\\d\\d(:\\d\\d(\\.\\d+)?)?(Z|[+-]\\d\\d:?\\d\\d)?$', '', 'Timestamps like 2026-12-08T14:30:00Z.', '2026-12-08T14:30:00Z', '2026-12-08 14:30'],
    ['Whole number', 'Numbers', '^-?\\d+$', '', 'Integers, optional minus sign.', '-42', '4.2'],
    ['Decimal number', 'Numbers', '^-?\\d*\\.?\\d+(?:[eE][-+]?\\d+)?$', '', 'Decimals and scientific notation.', '3.14e-2', '3.1.4'],
    ['Number with thousands commas', 'Numbers', '^-?\\d{1,3}(,\\d{3})*(\\.\\d+)?$', '', 'Like 1,234,567.89.', '1,234,567.89', '1234,567'],
    ['Price (US dollars)', 'Numbers', '^\\$?\\d{1,3}(,?\\d{3})*(\\.\\d{2})?$', '', '$1,299.99, 15, 4.50.', '$1,299.99', '$12.5'],
    ['Percentage', 'Numbers', '^-?\\d+(\\.\\d+)?%$', '', 'Like 12.5%.', '12.5%', '12.5'],
    ['Strong password', 'Security', '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^\\w\\s]).{12,}$', '', '12+ characters with lowercase, uppercase, a digit and a symbol.', 'Magic!Wand42x', 'password123'],
    ['Username', 'Security', '^[a-zA-Z][a-zA-Z0-9_.]{2,19}$', '', '3–20 chars, starts with a letter.', 'ada_lovelace', '1ada'],
    ['UUID', 'Security', '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$', 'i', 'RFC 9562 UUID, versions 1–8.', '550e8400-e29b-41d4-a716-446655440000', '550e8400e29b41d4'],
    ['JWT', 'Security', '^[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]*$', '', 'Three Base64url parts separated by dots.', 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.abc', 'not.a'],
    ['Credit card (format only)', 'Security', '^(?:4\\d{12}(?:\\d{3})?|5[1-5]\\d{14}|3[47]\\d{13}|6(?:011|5\\d{2})\\d{12})$', '', 'Visa, Mastercard, Amex, Discover shapes (no spaces). Use the Luhn check too.', '4111111111111111', '1234567812345678'],
    ['US Social Security number', 'Security', '^(?!000|666|9\\d\\d)\\d{3}-(?!00)\\d{2}-(?!0000)\\d{4}$', '', 'Format only. Never store real ones in plain text!', '123-45-6789', '000-12-3456'],
    ['Semantic version', 'Code', '^(0|[1-9]\\d*)\\.(0|[1-9]\\d*)\\.(0|[1-9]\\d*)(?:-[\\da-zA-Z-]+(?:\\.[\\da-zA-Z-]+)*)?(?:\\+[\\da-zA-Z-]+(?:\\.[\\da-zA-Z-]+)*)?$', '', 'MAJOR.MINOR.PATCH with optional -pre and +build.', '1.4.2-beta.1', '1.4'],
    ['Variable name', 'Code', '^[A-Za-z_$][A-Za-z0-9_$]*$', '', 'A valid JavaScript identifier (ASCII).', 'myVar_2', '2fast'],
    ['camelCase', 'Code', '^[a-z]+(?:[A-Z][a-z0-9]*)*$', '', 'Words joined, each new word capitalized.', 'myFirstVariable', 'MyVariable'],
    ['snake_case', 'Code', '^[a-z]+(?:_[a-z0-9]+)*$', '', 'Lowercase words joined by underscores.', 'my_first_var', 'my__var'],
    ['Git commit hash', 'Code', '^[0-9a-f]{7,40}$', 'i', 'Short (7+) or full SHA-1 hash.', 'a1b2c3d', 'xyz1234'],
    ['File extension', 'Files', '\\.([A-Za-z0-9]+)$', '', 'Captures the extension of a file name.', 'photo.final.JPG', 'README'],
    ['Windows path', 'Files', '^[A-Za-z]:\\\\(?:[^\\\\/:*?"<>|\\r\\n]+\\\\)*[^\\\\/:*?"<>|\\r\\n]*$', '', 'Like C:\\Users\\Ada\\notes.txt', 'C:\\Users\\Ada\\notes.txt', 'C:/Users'],
    ['Unix path', 'Files', '^(\\/[^\\/\\0]+)+\\/?$|^\\/$', '', 'Absolute paths like /home/ada/file.txt.', '/home/ada/file.txt', 'home/ada'],
    ['Image file name', 'Files', '\\.(jpe?g|png|gif|webp|avif|svg|bmp|heic)$', 'i', 'Ends in an image extension.', 'cat.WEBP', 'cat.pdf'],
    ['Duplicate words', 'Text', '\\b(\\w+)\\s+\\1\\b', 'gi', 'Catch "the the" typos.', 'This is the the end', 'This is the end'],
    ['Extra spaces', 'Text', ' {2,}', 'g', 'Two or more spaces in a row.', 'too  many   spaces', 'one space'],
    ['Leading/trailing spaces', 'Text', '^\\s+|\\s+$', 'gm', 'Whitespace at the start or end of lines.', '  hello  ', 'hello'],
    ['Blank lines', 'Text', '^\\s*$\\n', 'gm', 'Empty or whitespace-only lines.', 'a\n\nb', 'a\nb'],
    ['Words', 'Text', '\\p{L}+(?:[\'’]\\p{L}+)*', 'gu', 'Words in any language, with apostrophes.', "Don't stop, señor!", '123 456'],
    ['Sentences', 'Text', '[^.!?\\s][^.!?]*(?:[.!?](?![\'"]?\\s|$)[^.!?]*)*[.!?]?[\'"]?(?=\\s|$)', 'g', 'Split text into sentences (rough).', 'Hi there. How are you? Great!', ''],
    ['Emoji', 'Text', '\\p{Extended_Pictographic}', 'gu', 'Find emoji characters.', 'Magic ✨ and 🦄', 'plain text'],
    ['Non-ASCII characters', 'Text', '[^\\x00-\\x7F]', 'g', 'Anything outside basic ASCII.', 'café', 'cafe'],
    ['Quoted strings', 'Text', '"(?:[^"\\\\]|\\\\.)*"|\'(?:[^\'\\\\]|\\\\.)*\'', 'g', 'Single or double quoted, with escapes.', 'say "hi \\"you\\"" now', 'no quotes'],
  ];
  D.regexLibrary = async (root, h) => {
    await D.part('core');
    const items = REGEX.map(([n, c, p, f, d, ok, bad]) => ({ n, c, p, f, d, ok, bad, _cat: c }));
    const cats = [...new Set(items.map(i => i.c))];
    searchUI(root, h, {
      items, placeholder: 'Search patterns: email, date, phone, password…', filters: [['all', 'All'], ...cats.map(c => [c, c])],
      text: it => `${it.n} ${it.c} ${it.d} ${it.p}`,
      render: it => {
        const test = h.input({ value: it.ok, class: 'mm-input mm-mono' }); const res = el('span');
        const run = () => { let re; try { re = new RegExp(it.p, it.f); } catch (e) { res.innerHTML = ''; res.append(D.pill('not supported here', 'warn')); return; } const ms = D.allMatches(re, test.value, 50); res.innerHTML = ''; res.append(D.pill(ms.length ? (it.f.includes('g') ? `✓ ${ms.length} match${ms.length > 1 ? 'es' : ''}` : '✓ matches') : '✗ no match', ms.length ? 'ok' : 'bad')); };
        test.oninput = run; run();
        const lit = `/${it.p.replace(/\//g, '\\/')}/${it.f}`;
        return el('div', { class: 'dv-item' }, el('h4', null, it.n, ' ', D.pill(it.c)), el('div', { class: 'mm-muted' }, it.d),
          el('div', { style: 'margin:6px 0;display:flex;gap:6px;flex-wrap:wrap;align-items:center' }, el('code', { style: 'font-size:13px' }, lit), h.btn('Copy /…/', () => h.copy(lit), 'small'), h.btn('Copy pattern', () => h.copy(it.p), 'small'), h.btn('Open in tester', () => { sessionStorage.setItem('dv-regex', JSON.stringify([it.p, it.f, it.ok + '\n' + it.bad])); location.hash = '#/t/regex-tester'; }, 'small')),
          el('div', { style: 'display:flex;gap:8px;align-items:center' }, el('span', { class: 'mm-label' }, 'Try:'), test, res),
          it.bad ? el('small', { class: 'mm-muted' }, 'Should not match: ', el('code', null, it.bad)) : null);
      },
    });
  };

  /* ================================================================== USER AGENT */
  D.parseUA = ua => {
    const r = { browser: '', bver: '', engine: '', ever: '', os: '', over: '', device: 'Desktop', vendor: '', model: '', bot: false };
    let m;
    const bots = /(googlebot|bingbot|duckduckbot|baiduspider|yandex(?:bot)?|slurp|facebookexternalhit|twitterbot|linkedinbot|applebot|discordbot|slackbot|telegrambot|whatsapp|petalbot|ahrefsbot|semrushbot|gptbot|claudebot|perplexitybot|ccbot|bytespider|curl|wget|python-requests|python-urllib|httpie|go-http-client|okhttp|axios|node-fetch|postmanruntime|insomnia|java\/|libwww-perl|headlesschrome|lighthouse|pingdom|uptimerobot)[\/ ]?([\d.]*)/i;
    if ((m = ua.match(bots))) { r.bot = true; r.browser = m[1]; r.bver = m[2]; r.device = /headlesschrome|lighthouse/i.test(m[1]) ? 'Headless browser' : /curl|wget|python|httpie|go-http|okhttp|axios|node-fetch|postman|insomnia|java|libwww/i.test(m[1]) ? 'Command-line / library' : 'Bot / crawler'; }
    const B = [[/Edg(?:e|A|iOS)?\/([\d.]+)/, 'Microsoft Edge'], [/OPR\/([\d.]+)|Opera\/.*Version\/([\d.]+)/, 'Opera'], [/OPT\/([\d.]+)/, 'Opera Touch'], [/Vivaldi\/([\d.]+)/, 'Vivaldi'], [/YaBrowser\/([\d.]+)/, 'Yandex Browser'], [/SamsungBrowser\/([\d.]+)/, 'Samsung Internet'], [/UCBrowser\/([\d.]+)/, 'UC Browser'], [/Brave\/([\d.]+)/, 'Brave'], [/DuckDuckGo\/([\d.]+)/, 'DuckDuckGo'], [/FxiOS\/([\d.]+)/, 'Firefox (iOS)'], [/CriOS\/([\d.]+)/, 'Chrome (iOS)'], [/Firefox\/([\d.]+)/, 'Firefox'], [/(?:MSIE |Trident\/.*rv:)([\d.]+)/, 'Internet Explorer'], [/Chrome\/([\d.]+)/, 'Chrome'], [/Version\/([\d.]+).*Safari\//, 'Safari'], [/Safari\/([\d.]+)/, 'Safari']];
    if (!r.bot) for (const [re, name] of B) { if ((m = ua.match(re))) { r.browser = name; r.bver = m[1] || m[2] || ''; break; } }
    if (/Chrome\/[\d.]+ Mobile.*wv\)|; wv\)/.test(ua)) r.browser += ' (Android WebView)';
    if ((m = ua.match(/AppleWebKit\/([\d.]+)/))) { r.engine = /Chrome|Chromium|Edg|OPR|SamsungBrowser/.test(ua) && !/CriOS|EdgiOS|FxiOS/.test(ua) ? 'Blink' : 'WebKit'; r.ever = m[1]; }
    if ((m = ua.match(/Gecko\/(\d+).*Firefox|rv:([\d.]+)\) Gecko/)) && /Firefox/.test(ua) && !/like Gecko/.test(ua.split('Firefox')[0].slice(-12))) { r.engine = 'Gecko'; r.ever = (ua.match(/rv:([\d.]+)/) || [])[1] || ''; }
    if (/Trident\/([\d.]+)/.test(ua)) { r.engine = 'Trident'; r.ever = ua.match(/Trident\/([\d.]+)/)[1]; }
    if (/Edge\/([\d.]+)/.test(ua)) { r.engine = 'EdgeHTML'; r.ever = ua.match(/Edge\/([\d.]+)/)[1]; }
    const WIN = { '10.0': '10 / 11', '6.3': '8.1', '6.2': '8', '6.1': '7', '6.0': 'Vista', '5.1': 'XP', '5.2': 'XP x64' };
    if ((m = ua.match(/Windows NT ([\d.]+)/))) { r.os = 'Windows'; r.over = WIN[m[1]] || m[1]; }
    else if ((m = ua.match(/Windows Phone(?: OS)? ([\d.]+)/))) { r.os = 'Windows Phone'; r.over = m[1]; r.device = 'Mobile'; }
    else if ((m = ua.match(/(iPhone|iPad|iPod).*?OS ([\d_]+)/))) { r.os = m[1] === 'iPad' ? 'iPadOS' : 'iOS'; r.over = m[2].replace(/_/g, '.'); r.device = m[1] === 'iPad' ? 'Tablet' : 'Mobile'; r.vendor = 'Apple'; r.model = m[1]; }
    else if ((m = ua.match(/Mac OS X ([\d_.]+)/))) { r.os = 'macOS'; r.over = m[1].replace(/_/g, '.'); r.vendor = 'Apple'; }
    else if ((m = ua.match(/Android ([\d.]+)/)) || /Android/.test(ua)) { r.os = 'Android'; r.over = m ? m[1] : ''; r.device = /Mobile/.test(ua) ? 'Mobile' : 'Tablet'; const mm = ua.match(/Android [\d.]+; (?:[a-z]{2}[-_][a-z]{2}; )?([^;)]+?)(?: Build\/[^;)]*)?\)/i); if (mm && !/^K$/.test(mm[1])) r.model = mm[1]; }
    else if ((m = ua.match(/CrOS \S+ ([\d.]+)/))) { r.os = 'ChromeOS'; r.over = m[1]; }
    else if (/Linux/.test(ua)) { r.os = /Ubuntu/.test(ua) ? 'Ubuntu Linux' : /Fedora/.test(ua) ? 'Fedora Linux' : 'Linux'; }
    if (/SmartTV|SMART-TV|Tizen.*TV|Web0S|webOS.*TV|AppleTV|GoogleTV|BRAVIA|HbbTV|AFT[A-Z]/i.test(ua)) r.device = 'Smart TV';
    if (/PlayStation|Xbox|Nintendo/i.test(ua)) r.device = 'Game console';
    if (/Tablet|Kindle|Silk|PlayBook/i.test(ua) && r.device !== 'Mobile') r.device = 'Tablet';
    if (/SM-[A-Z0-9]+|GT-|Galaxy/.test(ua)) r.vendor = 'Samsung'; else if (/Pixel/.test(ua)) r.vendor = 'Google'; else if (/Mi |Redmi|POCO/i.test(ua)) r.vendor = 'Xiaomi'; else if (/HUAWEI|HONOR/i.test(ua)) r.vendor = 'Huawei'; else if (/OnePlus/i.test(ua)) r.vendor = 'OnePlus'; else if (/moto/i.test(ua)) r.vendor = 'Motorola';
    return r;
  };
  const UA_SAMPLES = [['Chrome on Windows', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'], ['Safari on iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'], ['Firefox on Linux', 'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:145.0) Gecko/20100101 Firefox/145.0'], ['Samsung on Android', 'Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36'], ['Edge on Mac', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0'], ['iPad Safari', 'Mozilla/5.0 (iPad; CPU OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1'], ['Googlebot', 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'], ['curl', 'curl/8.11.1'], ['Chromebook', 'Mozilla/5.0 (X11; CrOS x86_64 16181.61.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'], ['Internet Explorer 11', 'Mozilla/5.0 (Windows NT 6.1; Trident/7.0; rv:11.0) like Gecko']];
  D.uaTool = async (root, h) => {
    const ta = h.textarea({ rows: 3, class: 'mm-input mm-ta mm-mono' }); ta.value = navigator.userAgent;
    const out = el('div'), hints = el('div');
    const draw = () => {
      out.innerHTML = ''; const ua = ta.value.trim(); if (!ua) return;
      const r = D.parseUA(ua);
      const icon = { Desktop: '🖥️', Mobile: '📱', Tablet: '📲', 'Smart TV': '📺', 'Game console': '🎮', 'Bot / crawler': '🤖', 'Command-line / library': '⌨️', 'Headless browser': '👻' }[r.device] || '❔';
      out.append(Object.assign(h.stats([['Browser', (r.browser || 'Unknown') + (r.bver ? ' ' + r.bver.split('.').slice(0, 2).join('.') : '')], ['Operating system', (r.os || 'Unknown') + (r.over ? ' ' + r.over : '')], ['Device', icon + ' ' + r.device], ['Engine', (r.engine || 'Unknown') + (r.ever ? ' ' + r.ever : '')]]), { className: 'mm-stats dv-wstats' }),
        h.card(D.kv([['Browser', r.browser], ['Browser version', r.bver], ['Engine', r.engine], ['Engine version', r.ever], ['OS', r.os], ['OS version', r.over], ['Device type', r.device], ['Vendor', r.vendor], ['Model', r.model], ['Bot?', r.bot ? 'Yes' : 'No']], false)));
      if (/Windows NT 10\.0/.test(ua)) out.append(h.note('Windows 10 and 11 send the same "Windows NT 10.0" text, so a user-agent cannot tell them apart. Client hints (below) can.'));
      if (/Mac OS X 10_15_7/.test(ua)) out.append(h.note('Browsers freeze macOS at 10.15.7 in the user-agent for privacy, so the real macOS version may be newer.'));
    };
    ta.oninput = h.debounce(draw, 150);
    if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
      try { const v = await navigator.userAgentData.getHighEntropyValues(['platform', 'platformVersion', 'architecture', 'model', 'bitness', 'fullVersionList']);
        hints.append(h.section('🧩 Client hints from this browser', D.kv([['Brands', (v.fullVersionList || v.brands || []).map(b => `${b.brand} ${b.version}`).join(', ')], ['Platform', v.platform], ['Platform version', v.platformVersion + (v.platform === 'Windows' ? (parseInt(v.platformVersion) >= 13 ? '  (= Windows 11)' : '  (= Windows 10)') : '')], ['Architecture', v.architecture + (v.bitness ? ` (${v.bitness}-bit)` : '')], ['Mobile', String(v.mobile)], ['Model', v.model]], false)));
      } catch { }
    }
    root.append(h.field('User-agent string (yours is filled in)', ta), h.row(h.btn('↺ Use mine', () => { ta.value = navigator.userAgent; draw(); }, 'small'), ...UA_SAMPLES.map(([l, u]) => h.btn(l, () => { ta.value = u; draw(); }, 'small'))), out, hints);
    draw();
  };

  /* ================================================================== BROWSER INFO */
  D.browserInfo = async (root, h) => {
    const box = el('div', { class: 'mm-toolbody' }); const data = {};
    const yes = v => v ? '✅ Yes' : '❌ No';
    const sec = (title, pairs) => { data[title] = Object.fromEntries(pairs.map(([k, v]) => [k, String(v)])); return h.section(title, h.table(null, pairs.map(([k, v]) => [el('b', null, k), v]))); };
    const gl = (() => { try { const c = document.createElement('canvas'); const g = c.getContext('webgl2') || c.getContext('webgl'); if (!g) return null; const e = g.getExtension('WEBGL_debug_renderer_info'); return { v: g instanceof WebGL2RenderingContext ? 'WebGL 2' : 'WebGL 1', r: e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER), vendor: e ? g.getParameter(e.UNMASKED_VENDOR_WEBGL) : g.getParameter(g.VENDOR), max: g.getParameter(g.MAX_TEXTURE_SIZE) }; } catch { return null; } })();
    let storage = null; try { storage = await navigator.storage?.estimate(); } catch { }
    let gpu = null; try { if (navigator.gpu) { const a = await navigator.gpu.requestAdapter(); gpu = a ? (a.info ? `${a.info.vendor} ${a.info.architecture}`.trim() || 'available' : 'available') : 'no adapter'; } } catch { }
    const mq = q => matchMedia(q).matches;
    const viewport = el('span');
    const upd = () => { viewport.textContent = `${innerWidth} × ${innerHeight}`; };
    window.addEventListener('resize', upd); upd();
    const ua = D.parseUA ? D.parseUA(navigator.userAgent) : {};
    const intl = Intl.DateTimeFormat().resolvedOptions();
    box.append(
      Object.assign(h.stats([['Browser', `${ua.browser || '?'} ${(ua.bver || '').split('.')[0]}`], ['System', `${ua.os || navigator.platform} ${ua.over || ''}`], ['Screen', `${screen.width} × ${screen.height}`], ['Pixel ratio', devicePixelRatio], ['CPU threads', navigator.hardwareConcurrency || '?'], ['Language', navigator.language]]), { className: 'mm-stats dv-wstats' }),
      sec('🌐 Browser', [['User agent', navigator.userAgent], ['Languages', (navigator.languages || []).join(', ')], ['Cookies enabled', yes(navigator.cookieEnabled)], ['Online', yes(navigator.onLine)], ['Do Not Track', navigator.doNotTrack === '1' ? 'On' : 'Off'], ['Global Privacy Control', navigator.globalPrivacyControl ? 'On' : 'Off'], ['PDF viewer built in', yes(navigator.pdfViewerEnabled)], ['Time zone', intl.timeZone], ['Locale', intl.locale], ['Calendar / numbering', `${intl.calendar} / ${intl.numberingSystem}`], ['Secure context (HTTPS)', yes(isSecureContext)], ['Cross-origin isolated', yes(window.crossOriginIsolated)]]),
      sec('🖥️ Screen & display', [['Screen size', `${screen.width} × ${screen.height}`], ['Available (minus taskbar)', `${screen.availWidth} × ${screen.availHeight}`], ['Window viewport', viewport], ['Device pixel ratio', devicePixelRatio], ['Color depth', screen.colorDepth + '-bit'], ['Orientation', screen.orientation ? screen.orientation.type : '-'], ['Color scheme', mq('(prefers-color-scheme: dark)') ? 'Dark' : 'Light'], ['Reduced motion', mq('(prefers-reduced-motion: reduce)') ? 'Yes' : 'No'], ['High contrast', mq('(prefers-contrast: more)') ? 'Yes' : 'No'], ['Wide color (P3)', yes(mq('(color-gamut: p3)'))], ['HDR', yes(mq('(dynamic-range: high)'))], ['Pointer', mq('(pointer: coarse)') ? 'Touch (coarse)' : mq('(pointer: fine)') ? 'Mouse / trackpad (fine)' : 'None'], ['Hover', yes(mq('(hover: hover)'))], ['Touch points', navigator.maxTouchPoints]]),
      sec('⚙️ Hardware', [['CPU threads', navigator.hardwareConcurrency || '?'], ['Memory (rounded)', navigator.deviceMemory ? navigator.deviceMemory + ' GB or more' : 'not shared by this browser'], ['Graphics (WebGL)', gl ? `${gl.v}: ${gl.r}` : 'Not available'], ['GPU vendor', gl ? gl.vendor : '-'], ['Max texture size', gl ? gl.max + ' px' : '-'], ['WebGPU', gpu || 'Not available'], ['Storage quota', storage ? `${h.fmtBytes(storage.usage)} used of ${h.fmtBytes(storage.quota)}` : '-'], ['Network', navigator.connection ? `${navigator.connection.effectiveType || '?'}, ~${navigator.connection.downlink ?? '?'} Mb/s, ${navigator.connection.rtt ?? '?'} ms` : 'not shared by this browser']]),
      sec('🧪 Features', [['WebAssembly', yes(typeof WebAssembly === 'object')], ['Service workers', yes('serviceWorker' in navigator)], ['Web Workers', yes(typeof Worker !== 'undefined')], ['SharedArrayBuffer', yes(typeof SharedArrayBuffer !== 'undefined')], ['OffscreenCanvas', yes(typeof OffscreenCanvas !== 'undefined')], ['WebCodecs', yes(typeof VideoEncoder !== 'undefined')], ['MediaRecorder', yes(typeof MediaRecorder !== 'undefined')], ['Web Audio', yes(typeof AudioContext !== 'undefined')], ['WebRTC', yes(typeof RTCPeerConnection !== 'undefined')], ['Camera / mic API', yes(!!navigator.mediaDevices?.getUserMedia)], ['Screen capture', yes(!!navigator.mediaDevices?.getDisplayMedia)], ['Speech synthesis', yes('speechSynthesis' in window)], ['Speech recognition', yes('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)], ['Geolocation', yes('geolocation' in navigator)], ['Notifications', yes('Notification' in window)], ['Clipboard (async)', yes(!!navigator.clipboard)], ['Web Share', yes(!!navigator.share)], ['Bluetooth', yes(!!navigator.bluetooth)], ['USB', yes(!!navigator.usb)], ['Serial', yes(!!navigator.serial)], ['HID', yes(!!navigator.hid)], ['MIDI', yes(!!navigator.requestMIDIAccess)], ['Gamepad', yes(!!navigator.getGamepads)], ['Vibration', yes(!!navigator.vibrate)], ['File System Access', yes('showOpenFilePicker' in window)], ['IndexedDB', yes(!!window.indexedDB)], ['Compression Streams', yes(typeof CompressionStream !== 'undefined')], ['Intl.Segmenter', yes(!!Intl.Segmenter)], ['View Transitions', yes(!!document.startViewTransition)], ['CSS :has()', yes(CSS.supports('selector(:has(a))'))], ['CSS container queries', yes(CSS.supports('container-type: inline-size'))], ['CSS nesting', yes(CSS.supports('selector(&)'))], ['WebXR (VR/AR)', yes(!!navigator.xr)]]));
    root.append(h.row(h.copyBtn(() => JSON.stringify(data, null, 2), '📋 Copy as JSON'), h.downloadBtn(() => JSON.stringify(data, null, 2), 'browser-info.json', '💾 Download report', 'application/json')), box,
      h.note('Everything here is read by this page on your own device and is never sent anywhere. It is handy to paste into a bug report.'));
    return () => window.removeEventListener('resize', upd);
  };

  /* ================================================================== KEYBOARD */
  const KB = [
    [['Escape', 'Esc', 1.2], ['F1'], ['F2'], ['F3'], ['F4'], ['F5'], ['F6'], ['F7'], ['F8'], ['F9'], ['F10'], ['F11'], ['F12']],
    [['Backquote', '`'], ['Digit1', '1'], ['Digit2', '2'], ['Digit3', '3'], ['Digit4', '4'], ['Digit5', '5'], ['Digit6', '6'], ['Digit7', '7'], ['Digit8', '8'], ['Digit9', '9'], ['Digit0', '0'], ['Minus', '-'], ['Equal', '='], ['Backspace', '⌫ Back', 2]],
    [['Tab', 'Tab', 1.5], ...'QWERTYUIOP'.split('').map(c => ['Key' + c, c]), ['BracketLeft', '['], ['BracketRight', ']'], ['Backslash', '\\', 1.5]],
    [['CapsLock', 'Caps', 1.8], ...'ASDFGHJKL'.split('').map(c => ['Key' + c, c]), ['Semicolon', ';'], ['Quote', "'"], ['Enter', 'Enter ⏎', 2.2]],
    [['ShiftLeft', 'Shift', 2.4], ...'ZXCVBNM'.split('').map(c => ['Key' + c, c]), ['Comma', ','], ['Period', '.'], ['Slash', '/'], ['ShiftRight', 'Shift', 2.6]],
    [['ControlLeft', 'Ctrl', 1.4], ['MetaLeft', 'Win/⌘', 1.4], ['AltLeft', 'Alt', 1.4], ['Space', 'Space', 6.4], ['AltRight', 'Alt', 1.4], ['MetaRight', 'Win/⌘', 1.4], ['ContextMenu', 'Menu', 1.2], ['ControlRight', 'Ctrl', 1.4]],
  ];
  const NAV = [[['Insert', 'Ins'], ['Home'], ['PageUp', 'PgUp']], [['Delete', 'Del'], ['End'], ['PageDown', 'PgDn']], [[null], ['ArrowUp', '↑'], [null]], [['ArrowLeft', '←'], ['ArrowDown', '↓'], ['ArrowRight', '→']]];
  const SHORTCUTS = rows(`
Everywhere|Copy|Ctrl+C|⌘C
Everywhere|Cut|Ctrl+X|⌘X
Everywhere|Paste|Ctrl+V|⌘V
Everywhere|Paste without formatting|Ctrl+Shift+V|⌘⌥⇧V
Everywhere|Undo|Ctrl+Z|⌘Z
Everywhere|Redo|Ctrl+Y or Ctrl+Shift+Z|⌘⇧Z
Everywhere|Select all|Ctrl+A|⌘A
Everywhere|Find|Ctrl+F|⌘F
Everywhere|Save|Ctrl+S|⌘S
Everywhere|Print|Ctrl+P|⌘P
Text editing|Jump one word|Ctrl+← / →|⌥← / →
Text editing|Select one word at a time|Ctrl+Shift+← / →|⌥⇧← / →
Text editing|Start / end of line|Home / End|⌘← / →
Text editing|Start / end of document|Ctrl+Home / End|⌘↑ / ↓
Text editing|Delete previous word|Ctrl+Backspace|⌥⌫
Text editing|Bold / italic / underline|Ctrl+B / I / U|⌘B / I / U
Text editing|Emoji picker|Win+.|⌃⌘Space
Browser|New tab|Ctrl+T|⌘T
Browser|Reopen closed tab|Ctrl+Shift+T|⌘⇧T
Browser|Close tab|Ctrl+W|⌘W
Browser|Next / previous tab|Ctrl+Tab / Ctrl+Shift+Tab|⌃Tab / ⌃⇧Tab
Browser|Go to tab 1–8 / last|Ctrl+1…8 / Ctrl+9|⌘1…8 / ⌘9
Browser|Address bar|Ctrl+L or Alt+D|⌘L
Browser|Reload / hard reload|F5 / Ctrl+Shift+R|⌘R / ⌘⇧R
Browser|Developer tools|F12 or Ctrl+Shift+I|⌘⌥I
Browser|JavaScript console|Ctrl+Shift+J|⌘⌥J
Browser|Private window|Ctrl+Shift+N (Firefox: P)|⌘⇧N (Firefox: P)
Browser|Zoom in / out / reset|Ctrl + / - / 0|⌘ + / - / 0
Browser|Bookmark page|Ctrl+D|⌘D
Browser|History|Ctrl+H|⌘Y
Browser|Downloads|Ctrl+J|⌘⇧J
Browser|Full screen|F11|⌃⌘F
VS Code|Command palette|Ctrl+Shift+P|⌘⇧P
VS Code|Quick open file|Ctrl+P|⌘P
VS Code|Toggle terminal|Ctrl+\`|⌃\`
VS Code|Toggle sidebar|Ctrl+B|⌘B
VS Code|Comment line|Ctrl+/|⌘/
VS Code|Move line up / down|Alt+↑ / ↓|⌥↑ / ↓
VS Code|Copy line up / down|Shift+Alt+↑ / ↓|⇧⌥↑ / ↓
VS Code|Delete line|Ctrl+Shift+K|⌘⇧K
VS Code|Add next match to selection|Ctrl+D|⌘D
VS Code|Add cursor above / below|Ctrl+Alt+↑ / ↓|⌥⌘↑ / ↓
VS Code|Select all matches|Ctrl+Shift+L|⌘⇧L
VS Code|Go to definition|F12|F12
VS Code|Rename symbol|F2|F2
VS Code|Format document|Shift+Alt+F|⇧⌥F
VS Code|Find in all files|Ctrl+Shift+F|⌘⇧F
VS Code|Go to line|Ctrl+G|⌃G
VS Code|Split editor|Ctrl+\\|⌘\\
VS Code|Zen mode|Ctrl+K Z|⌘K Z
Windows|Start menu / search|Win|—
Windows|File Explorer|Win+E|—
Windows|Lock screen|Win+L|—
Windows|Show desktop|Win+D|—
Windows|Screenshot (snip)|Win+Shift+S|—
Windows|Clipboard history|Win+V|—
Windows|Snap window left / right|Win+← / →|—
Windows|Switch apps|Alt+Tab|—
Windows|Task Manager|Ctrl+Shift+Esc|—
Windows|Settings|Win+I|—
Windows|Virtual desktops|Win+Ctrl+← / →|—
Windows|Close app|Alt+F4|—
macOS|Spotlight search|—|⌘Space
macOS|Switch apps|—|⌘Tab
macOS|Quit app|—|⌘Q
macOS|Force quit|—|⌘⌥Esc
macOS|Screenshot area / screen / tools|—|⌘⇧4 / ⌘⇧3 / ⌘⇧5
macOS|Lock screen|—|⌃⌘Q
macOS|Hide app|—|⌘H
macOS|Mission Control|—|⌃↑
macOS|New Finder window|—|⌘N
macOS|Show hidden files in Finder|—|⌘⇧.
Google Docs|Keyboard shortcut list|Ctrl+/|⌘/
Google Docs|Insert link|Ctrl+K|⌘K
Google Docs|Word count|Ctrl+Shift+C|⌘⇧C
Google Docs|Heading 1–6|Ctrl+Alt+1…6|⌘⌥1…6
Google Docs|Strikethrough|Alt+Shift+5|⌘⇧X
Google Docs|Bulleted list|Ctrl+Shift+8|⌘⇧8
Google Docs|Voice typing|Ctrl+Shift+S|⌘⇧S
Terminal|Stop running command|Ctrl+C|⌃C
Terminal|Clear screen|Ctrl+L|⌃L or ⌘K
Terminal|Search command history|Ctrl+R|⌃R
Terminal|Start / end of line|Ctrl+A / Ctrl+E|⌃A / ⌃E
Terminal|Autocomplete|Tab|Tab
Terminal|End input / exit|Ctrl+D|⌃D`, 4);
  D.keyboardTool = (root, h) => {
    const big = el('div', { class: 'mm-big', style: 'min-height:64px' }, 'Press any key…');
    const info = el('div'), log = el('div', { class: 'dv-console', style: 'max-height:200px' });
    const keys = {}; const kb = el('div', { class: 'dv-keys' });
    const mkRow = r => el('div', { class: 'r' }, r.map(([code, label, w]) => { if (!code) return el('div', { style: 'width:38px' }); const k = el('div', { class: 'key', style: `width:${Math.round((w || 1) * 38)}px` }, label || code); keys[code] = k; return k; }));
    KB.forEach(r => kb.append(mkRow(r)));
    const nav = el('div', { class: 'dv-keys', style: 'margin-top:8px' }); NAV.forEach(r => nav.append(mkRow(r)));
    const block = h.check('Stop the browser from acting on keys (Tab, F5, Backspace…) while testing', true);
    const pressedCount = el('span', { class: 'mm-muted' }); const seenSet = new Set();
    const isTyping = e => e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target !== document.body;
    const down = e => {
      if (isTyping(e)) return;
      if (block.input.checked && !(e.ctrlKey && /^(KeyR|KeyW|KeyT|KeyN|Tab)$/.test(e.code)) && !(e.metaKey)) e.preventDefault();
      const k = keys[e.code]; if (k) { k.classList.add('down', 'seen'); }
      seenSet.add(e.code); pressedCount.textContent = `${seenSet.size} different keys tested`;
      big.textContent = e.key === ' ' ? 'Space' : e.key.length === 1 ? e.key : e.key;
      const mods = ['ctrlKey', 'shiftKey', 'altKey', 'metaKey'].filter(m => e[m]).map(m => m.replace('Key', '')).join(' + ') || 'none';
      info.innerHTML = '';
      info.append(D.kv([['event.key', JSON.stringify(e.key)], ['event.code', e.code], ['keyCode (old)', e.keyCode], ['which (old)', e.which], ['location', ['standard', 'left', 'right', 'numpad'][e.location] || e.location], ['Modifiers', mods], ['Repeat (held down)', e.repeat ? 'yes' : 'no'], ['Shortcut as text', [e.ctrlKey && 'Ctrl', e.metaKey && 'Meta', e.altKey && 'Alt', e.shiftKey && 'Shift', !/^(Control|Shift|Alt|Meta)$/.test(e.key) && (e.key.length === 1 ? e.key.toUpperCase() : e.key)].filter(Boolean).join('+')], ['JS check', `if (event.code === ${JSON.stringify(e.code)}) { … }`]]));
      log.prepend(el('div', null, `keydown  key=${JSON.stringify(e.key)}  code=${e.code}${e.repeat ? '  (repeat)' : ''}`)); while (log.children.length > 60) log.lastChild.remove();
    };
    const up = e => { if (isTyping(e)) return; const k = keys[e.code]; if (k) k.classList.remove('down'); };
    const blur = () => Object.values(keys).forEach(k => k.classList.remove('down'));
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', blur);
    const sc = el('div');
    root.append(h.card(big, info), h.section('⌨️ Keyboard', h.row(block, pressedCount, h.btn('Reset', () => { seenSet.clear(); pressedCount.textContent = ''; Object.values(keys).forEach(k => k.classList.remove('seen', 'down')); }, 'small')), kb, nav), h.section('📜 Event log', log), h.section('🗂️ Handy shortcuts', sc),
      h.note('Some combinations (like Ctrl+W, Alt+Tab or the Windows key) are handled by the operating system or browser before any web page sees them.'));
    const items = SHORTCUTS.map(([app, act, win, mac]) => ({ app, act, win, mac, _cat: app }));
    const apps = [...new Set(items.map(i => i.app))];
    const sq = h.input({ type: 'search', placeholder: 'Search shortcuts, e.g. screenshot, new tab, comment…', class: 'mm-input' }); const tb = el('div');
    const f = D.seg([['all', 'All'], ...apps.map(a => [a, a])], 'all', () => drawS());
    const kbd = s => el('span', null, s.split(/( \/ | or |…)/).map(p => /^( \/ | or |…)$/.test(p) ? p : p === '—' ? '—' : el('span', { class: 'dv-kbd' }, p)));
    const drawS = () => { const w = sq.value.toLowerCase().split(/\s+/).filter(Boolean); const hit = items.filter(i => (f.value === 'all' || i.app === f.value) && w.every(x => `${i.app} ${i.act} ${i.win} ${i.mac}`.toLowerCase().includes(x))); tb.innerHTML = ''; tb.append(h.table(['Where', 'Action', 'Windows / Linux / ChromeOS', 'Mac'], hit.map(i => [i.app, i.act, kbd(i.win), kbd(i.mac)]))); };
    sq.oninput = h.debounce(drawS, 100);
    sc.append(sq, el('div', { style: 'margin:8px 0' }, f), tb); drawS();
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur); };
  };
})();
