/* Developer tools, part "net": HTTP request model, code generators, cURL parser, HTTP client, SQL generators, mock data. */
(function () {
  'use strict';
  const D = window.MMDev, h0 = MM.h, el = h0.el, enc = D.enc;
  const sq = D.shellQuote;
  const jsStr = s => JSON.stringify(String(s));
  const indent = (s, n) => s.split('\n').map((l, i) => i ? ' '.repeat(n) + l : l).join('\n');

  /* ================================================================== REQUEST MODEL */
  const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];
  const parsePairs = text => text.split('\n').map(l => l.replace(/\r$/, '')).filter(l => l.trim()).map(l => { const i = l.indexOf('='); return i < 0 ? [l.trim(), ''] : [l.slice(0, i).trim(), l.slice(i + 1)]; });
  const parseHeaders = text => text.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const i = l.indexOf(':'); return i < 0 ? [l, ''] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });
  const getH = (hs, name) => { const f = hs.find(x => x[0].toLowerCase() === name.toLowerCase()); return f ? f[1] : null; };
  /* normalize a request: adds auth / content-type headers, parses body */
  const prep = (r, o = {}) => {
    const headers = r.headers.map(x => [...x]);
    let method = (r.method || 'GET').toUpperCase();
    if (r.auth && r.auth.type === 'bearer' && r.auth.token && !getH(headers, 'authorization')) headers.push(['Authorization', 'Bearer ' + r.auth.token]);
    const basic = r.auth && r.auth.type === 'basic' && (r.auth.user || r.auth.pass) ? [r.auth.user || '', r.auth.pass || ''] : null;
    if (basic && o.basicHeader && !getH(headers, 'authorization')) headers.push(['Authorization', 'Basic ' + D.bytesToB64(enc.encode(basic.join(':')))]);
    const body = { type: r.bodyType || 'none', raw: r.body || '', json: undefined, pairs: [], fields: [] };
    if (body.type === 'json') { try { body.json = JSON.parse(body.raw); } catch { body.json = undefined; } if (!getH(headers, 'content-type')) headers.push(['Content-Type', 'application/json']); }
    if (body.type === 'form') { body.pairs = r.formPairs || parsePairs(body.raw); if (!getH(headers, 'content-type') && !o.skipFormCT) headers.push(['Content-Type', 'application/x-www-form-urlencoded']); body.raw = body.pairs.map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(v)).join('&'); }
    if (body.type === 'multipart') { body.fields = (r.formPairs || parsePairs(body.raw)).map(([k, v]) => v.startsWith('@') ? [k, v.slice(1), true] : [k, v, false]); const ci = headers.findIndex(x => x[0].toLowerCase() === 'content-type'); if (ci >= 0 && /multipart/i.test(headers[ci][1])) headers.splice(ci, 1); }
    if (body.type === 'text' && !getH(headers, 'content-type') && !o.noTextCT) headers.push(['Content-Type', 'text/plain']);
    if (body.type === 'none' || method === 'GET' || method === 'HEAD') { if (body.type !== 'none' && (method === 'GET' || method === 'HEAD')) body.ignoredForGet = true; }
    return { method, url: r.url || 'https://example.com', headers, basic, body, insecure: r.insecure, follow: r.follow };
  };
  D.prepReq = prep;

  /* JSON → language literals */
  const pyLit = (v, d = 0) => {
    const pad = '    '.repeat(d + 1), end = '    '.repeat(d);
    if (v === null) return 'None'; if (v === true) return 'True'; if (v === false) return 'False';
    if (typeof v === 'number') return String(v); if (typeof v === 'string') return JSON.stringify(v);
    if (Array.isArray(v)) return v.length ? '[\n' + v.map(x => pad + pyLit(x, d + 1)).join(',\n') + '\n' + end + ']' : '[]';
    const ks = Object.keys(v); return ks.length ? '{\n' + ks.map(k => pad + JSON.stringify(k) + ': ' + pyLit(v[k], d + 1)).join(',\n') + '\n' + end + '}' : '{}';
  };
  const jsLit = (v, d = 0) => {
    const pad = '  '.repeat(d + 1), end = '  '.repeat(d);
    if (v === null || typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return v.length ? '[\n' + v.map(x => pad + jsLit(x, d + 1)).join(',\n') + '\n' + end + ']' : '[]';
    const ks = Object.keys(v); return ks.length ? '{\n' + ks.map(k => pad + (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ': ' + jsLit(v[k], d + 1)).join(',\n') + '\n' + end + '}' : '{}';
  };
  const phpStr = s => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
  const psStr = s => "'" + String(s).replace(/'/g, "''") + "'";
  const goStr = s => /`/.test(s) ? JSON.stringify(s) : '`' + s + '`';
  const hdrObj = (hs, ind = 2, quoteKeys = true) => hs.length ? '{\n' + hs.map(([k, v]) => ' '.repeat(ind + 2) + (quoteKeys ? JSON.stringify(k) : k) + ': ' + JSON.stringify(v)).join(',\n') + '\n' + ' '.repeat(ind) + '}' : '{}';

  const GEN = {
    curl(r, o = {}) {
      const p = prep(r); const L = o.long; const parts = ['curl'];
      const hasBody = p.body.type !== 'none' && !p.body.ignoredForGet;
      if (p.method === 'HEAD') parts.push(L ? '--head' : '-I');
      else if (!(p.method === 'GET' && !hasBody) && !(p.method === 'POST' && hasBody)) parts.push((L ? '--request ' : '-X ') + p.method);
      parts.push(sq(p.url));
      if (p.follow) parts.push(L ? '--location' : '-L'); if (p.insecure) parts.push(L ? '--insecure' : '-k');
      for (const [k, v] of p.headers) parts.push((L ? '--header ' : '-H ') + sq(`${k}: ${v}`));
      if (p.basic) parts.push((L ? '--user ' : '-u ') + sq(p.basic.join(':')));
      if (hasBody) {
        if (p.body.type === 'multipart') p.body.fields.forEach(([k, v, f]) => parts.push((L ? '--form ' : '-F ') + sq(`${k}=${f ? '@' : ''}${v}`)));
        else if (p.body.type === 'form') p.body.pairs.forEach(([k, v]) => parts.push('--data-urlencode ' + sq(`${k}=${v}`)));
        else parts.push('--data-raw ' + sq(p.body.type === 'json' && p.body.json !== undefined && o.compactJson !== false ? JSON.stringify(p.body.json) : p.body.raw));
      }
      return o.oneLine ? parts.join(' ') : parts.join(' \\\n  ');
    },
    fetch(r, o = {}) {
      const p = prep(r, { basicHeader: true, skipFormCT: true });
      const hs = p.body.type === 'multipart' ? p.headers.filter(x => x[0].toLowerCase() !== 'content-type') : p.headers;
      let pre = '', body = null; const hasBody = p.body.type !== 'none' && !p.body.ignoredForGet;
      if (hasBody) {
        if (p.body.type === 'json') body = p.body.json !== undefined ? 'JSON.stringify(' + indent(jsLit(p.body.json), 2) + ')' : jsStr(p.body.raw);
        else if (p.body.type === 'form') body = 'new URLSearchParams(' + indent(jsLit(Object.fromEntries(p.body.pairs)), 2) + ')';
        else if (p.body.type === 'multipart') { pre = 'const form = new FormData();\n' + p.body.fields.map(([k, v, f]) => f ? `form.append(${jsStr(k)}, fileInput.files[0]); // ${v}` : `form.append(${jsStr(k)}, ${jsStr(v)});`).join('\n') + '\n\n'; body = 'form'; }
        else body = jsStr(p.body.raw);
      }
      const opts = [];
      if (p.method !== 'GET') opts.push(`  method: ${jsStr(p.method)}`);
      if (hs.length) opts.push('  headers: ' + hdrObj(hs, 2));
      if (body) opts.push('  body: ' + body);
      const call = `fetch(${jsStr(p.url)}${opts.length ? ', {\n' + opts.join(',\n') + '\n}' : ''})`;
      const json = /json/i.test(getH(p.headers, 'accept') || '') || p.body.type === 'json' || /\/api\/|\.json/.test(p.url);
      if (o.style === 'then') return pre + `${call}\n  .then(res => {\n    if (!res.ok) throw new Error("HTTP " + res.status);\n    return res.${json ? 'json' : 'text'}();\n  })\n  .then(data => console.log(data))\n  .catch(err => console.error(err));`;
      return pre + `const res = await ${call};\nif (!res.ok) throw new Error("HTTP " + res.status);\nconst data = await res.${json ? 'json' : 'text'}();\nconsole.log(data);`;
    },
    axios(r) {
      const p = prep(r, { skipFormCT: true });
      const hs = p.body.type === 'multipart' ? p.headers.filter(x => x[0].toLowerCase() !== 'content-type') : p.headers;
      let pre = ''; const lines = [`  method: ${jsStr(p.method.toLowerCase())}`, `  url: ${jsStr(p.url)}`];
      if (hs.length) lines.push('  headers: ' + hdrObj(hs, 2));
      if (p.basic) lines.push(`  auth: { username: ${jsStr(p.basic[0])}, password: ${jsStr(p.basic[1])} }`);
      if (p.body.type !== 'none' && !p.body.ignoredForGet) {
        if (p.body.type === 'json') lines.push('  data: ' + (p.body.json !== undefined ? indent(jsLit(p.body.json), 2) : jsStr(p.body.raw)));
        else if (p.body.type === 'form') lines.push('  data: new URLSearchParams(' + indent(jsLit(Object.fromEntries(p.body.pairs)), 2) + ')');
        else if (p.body.type === 'multipart') { pre = 'const form = new FormData();\n' + p.body.fields.map(([k, v, f]) => f ? `form.append(${jsStr(k)}, fileInput.files[0]); // ${v}` : `form.append(${jsStr(k)}, ${jsStr(v)});`).join('\n') + '\n\n'; lines.push('  data: form'); }
        else lines.push('  data: ' + jsStr(p.body.raw));
      }
      if (p.insecure) lines.push('  // note: axios in Node can skip TLS checks with an https.Agent({ rejectUnauthorized: false })');
      return `import axios from "axios";\n\n${pre}try {\n  const response = await axios({\n${indent(lines.join(',\n'), 2)}\n  });\n  console.log(response.status, response.data);\n} catch (err) {\n  console.error(err.response?.status, err.message);\n}`;
    },
    python(r) {
      const p = prep(r, { skipFormCT: true });
      const out = ['import requests', '', `url = ${JSON.stringify(p.url)}`];
      const args = ['url'];
      const hs = p.headers.filter(x => !(p.body.type === 'form' && /^content-type$/i.test(x[0])));
      if (hs.length) { out.push('headers = ' + pyLit(Object.fromEntries(hs))); args.push('headers=headers'); }
      if (p.body.type !== 'none' && !p.body.ignoredForGet) {
        if (p.body.type === 'json' && p.body.json !== undefined) { out.push('payload = ' + pyLit(p.body.json)); args.push('json=payload'); const i = hs.findIndex(x => /^content-type$/i.test(x[0]) && /application\/json/i.test(x[1])); if (i >= 0 && hs.length === 1) { out.splice(out.findIndex(l => l.startsWith('headers =')), 1); args.splice(args.indexOf('headers=headers'), 1); } }
        else if (p.body.type === 'form') { out.push('data = ' + pyLit(Object.fromEntries(p.body.pairs))); args.push('data=data'); }
        else if (p.body.type === 'multipart') { const files = p.body.fields.filter(f => f[2]), data = p.body.fields.filter(f => !f[2]); if (data.length) { out.push('data = ' + pyLit(Object.fromEntries(data.map(f => [f[0], f[1]])))); args.push('data=data'); } if (files.length) { out.push('files = {\n' + files.map(f => `    ${JSON.stringify(f[0])}: open(${JSON.stringify(f[1])}, "rb")`).join(',\n') + '\n}'); args.push('files=files'); } }
        else { out.push('data = ' + JSON.stringify(p.body.raw)); args.push('data=data'); }
      }
      if (p.basic) args.push(`auth=(${JSON.stringify(p.basic[0])}, ${JSON.stringify(p.basic[1])})`);
      if (p.insecure) args.push('verify=False');
      if (p.follow === false) args.push('allow_redirects=False');
      args.push('timeout=30');
      const m = p.method.toLowerCase();
      const call = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options'].includes(m) ? `requests.${m}(${args.join(', ')})` : `requests.request(${JSON.stringify(p.method)}, ${args.join(', ')})`;
      out.push('', `response = ${call}`, 'response.raise_for_status()', 'print(response.status_code)', /json/i.test(getH(p.headers, 'accept') || '') || p.body.type === 'json' ? 'print(response.json())' : 'print(response.text)');
      return out.join('\n');
    },
    go(r) {
      const p = prep(r, { basicHeader: false });
      const imports = new Set(['fmt', 'io', 'net/http']); const pre = []; let bodyVar = 'nil';
      if (p.body.type !== 'none' && !p.body.ignoredForGet) {
        if (p.body.type === 'multipart') {
          imports.add('bytes'); imports.add('mime/multipart'); if (p.body.fields.some(f => f[2])) imports.add('os');
          pre.push('\tbody := &bytes.Buffer{}', '\tw := multipart.NewWriter(body)');
          p.body.fields.forEach(([k, v, f]) => { if (f) pre.push(`\tfile, err := os.Open(${JSON.stringify(v)})`, '\tif err != nil {\n\t\tpanic(err)\n\t}', '\tdefer file.Close()', `\tpart, _ := w.CreateFormFile(${JSON.stringify(k)}, ${JSON.stringify(v.split('/').pop())})`, '\tio.Copy(part, file)'); else pre.push(`\tw.WriteField(${JSON.stringify(k)}, ${JSON.stringify(v)})`); });
          pre.push('\tw.Close()'); bodyVar = 'body'; p.headers.push(['Content-Type', '__MULTI__']);
        } else { imports.add('strings'); pre.push(`\tbody := strings.NewReader(${goStr(p.body.type === 'json' && p.body.json !== undefined ? JSON.stringify(p.body.json, null, 2) : p.body.raw)})`); bodyVar = 'body'; }
      }
      const lines = ['package main', '', 'import (', ...[...imports].sort().map(i => `\t"${i}"`), ')', '', 'func main() {', ...pre,
        `\treq, err := http.NewRequest(${JSON.stringify(p.method)}, ${JSON.stringify(p.url)}, ${bodyVar})`, '\tif err != nil {\n\t\tpanic(err)\n\t}',
        ...p.headers.map(([k, v]) => v === '__MULTI__' ? '\treq.Header.Set("Content-Type", w.FormDataContentType())' : `\treq.Header.Set(${JSON.stringify(k)}, ${JSON.stringify(v)})`),
        ...(p.basic ? [`\treq.SetBasicAuth(${JSON.stringify(p.basic[0])}, ${JSON.stringify(p.basic[1])})`] : []),
        '', '\tresp, err := http.DefaultClient.Do(req)', '\tif err != nil {\n\t\tpanic(err)\n\t}', '\tdefer resp.Body.Close()', '', '\tdata, err := io.ReadAll(resp.Body)', '\tif err != nil {\n\t\tpanic(err)\n\t}', '\tfmt.Println(resp.Status)', '\tfmt.Println(string(data))', '}'];
      return lines.join('\n');
    },
    php(r) {
      const p = prep(r, { skipFormCT: true });
      const opts = [`CURLOPT_URL => ${phpStr(p.url)}`, 'CURLOPT_RETURNTRANSFER => true'];
      if (p.method !== 'GET') opts.push(p.method === 'POST' ? 'CURLOPT_POST => true' : p.method === 'HEAD' ? 'CURLOPT_NOBODY => true' : `CURLOPT_CUSTOMREQUEST => ${phpStr(p.method)}`);
      if (p.follow) opts.push('CURLOPT_FOLLOWLOCATION => true'); if (p.insecure) opts.push('CURLOPT_SSL_VERIFYPEER => false');
      const hs = p.headers.filter(x => !(p.body.type === 'multipart' && /^content-type$/i.test(x[0])));
      if (hs.length) opts.push('CURLOPT_HTTPHEADER => [\n' + hs.map(([k, v]) => '        ' + phpStr(`${k}: ${v}`) + ',').join('\n') + '\n    ]');
      if (p.basic) opts.push(`CURLOPT_USERPWD => ${phpStr(p.basic.join(':'))}`);
      if (p.body.type !== 'none' && !p.body.ignoredForGet) {
        if (p.body.type === 'form') opts.push('CURLOPT_POSTFIELDS => http_build_query([\n' + p.body.pairs.map(([k, v]) => `        ${phpStr(k)} => ${phpStr(v)},`).join('\n') + '\n    ])');
        else if (p.body.type === 'multipart') opts.push('CURLOPT_POSTFIELDS => [\n' + p.body.fields.map(([k, v, f]) => `        ${phpStr(k)} => ${f ? `new CURLFile(${phpStr(v)})` : phpStr(v)},`).join('\n') + '\n    ]');
        else if (p.body.type === 'json' && p.body.json !== undefined) opts.push('CURLOPT_POSTFIELDS => json_encode(' + phpArr(p.body.json, 1) + ')');
        else opts.push(`CURLOPT_POSTFIELDS => ${phpStr(p.body.raw)}`);
      }
      return `<?php\n$ch = curl_init();\ncurl_setopt_array($ch, [\n${opts.map(o => '    ' + o + ',').join('\n')}\n]);\n\n$response = curl_exec($ch);\nif ($response === false) {\n    echo 'Error: ' . curl_error($ch);\n} else {\n    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);\n    echo \"HTTP $status\\n\" . $response;\n}\ncurl_close($ch);`;
    },
    httpie(r, o = {}) {
      const p = prep(r, { noTextCT: true, skipFormCT: true });
      const parts = ['http'];
      if (p.body.type === 'form') parts.push('--form'); if (p.body.type === 'multipart') parts.push('--multipart');
      if (p.follow) parts.push('--follow'); if (p.insecure) parts.push('--verify=no');
      if (p.basic) parts.push('-a ' + sq(p.basic.join(':')));
      let headers = p.headers;
      const auth = getH(headers, 'authorization');
      if (auth && /^Bearer /i.test(auth) && !p.basic) { parts.push('-A bearer -a ' + sq(auth.replace(/^Bearer /i, ''))); headers = headers.filter(x => x[0].toLowerCase() !== 'authorization'); }
      parts.push(p.method, sq(p.url));
      const items = []; let stdin = null;
      headers.forEach(([k, v]) => { if (p.body.type === 'json' && /^content-type$/i.test(k) && /^application\/json$/i.test(v)) return; items.push(sq(`${k}:${v}`)); });
      if (p.body.type !== 'none' && !p.body.ignoredForGet) {
        if (p.body.type === 'json' && p.body.json && typeof p.body.json === 'object' && !Array.isArray(p.body.json)) for (const [k, v] of Object.entries(p.body.json)) items.push(typeof v === 'string' ? sq(`${k}=${v}`) : sq(`${k}:=${JSON.stringify(v)}`));
        else if (p.body.type === 'form') p.body.pairs.forEach(([k, v]) => items.push(sq(`${k}=${v}`)));
        else if (p.body.type === 'multipart') p.body.fields.forEach(([k, v, f]) => items.push(sq(f ? `${k}@${v}` : `${k}=${v}`)));
        else stdin = p.body.type === 'json' && p.body.json !== undefined ? JSON.stringify(p.body.json) : p.body.raw;
      }
      const cmd = parts.concat(items);
      if (stdin != null) return `echo ${sq(stdin)} | ` + (o.oneLine ? cmd.join(' ') : cmd.join(' \\\n  '));
      return o.oneLine ? cmd.join(' ') : cmd.join(' \\\n  ');
    },
    powershell(r) {
      const p = prep(r, { basicHeader: true, skipFormCT: true });
      const out = []; const args = [`-Uri ${psStr(p.url)}`, `-Method ${p.method[0] + p.method.slice(1).toLowerCase()}`];
      const hs = p.headers.filter(x => !/^content-type$/i.test(x[0]));
      const ct = getH(p.headers, 'content-type');
      if (hs.length) { out.push('$headers = @{\n' + hs.map(([k, v]) => `    ${psStr(k)} = ${psStr(v)}`).join('\n') + '\n}'); args.push('-Headers $headers'); }
      if (p.body.type !== 'none' && !p.body.ignoredForGet) {
        if (p.body.type === 'form') { out.push('$body = @{\n' + p.body.pairs.map(([k, v]) => `    ${psStr(k)} = ${psStr(v)}`).join('\n') + '\n}'); args.push('-Body $body'); }
        else if (p.body.type === 'multipart') { out.push('$form = @{\n' + p.body.fields.map(([k, v, f]) => `    ${psStr(k)} = ${f ? `Get-Item -Path ${psStr(v)}` : psStr(v)}`).join('\n') + '\n}'); args.push('-Form $form'); }
        else { out.push("$body = @'\n" + (p.body.type === 'json' && p.body.json !== undefined ? JSON.stringify(p.body.json, null, 2) : p.body.raw) + "\n'@"); args.push('-Body $body'); if (ct) args.push(`-ContentType ${psStr(ct)}`); }
      }
      if (p.insecure) args.push('-SkipCertificateCheck');
      out.push('', `$response = Invoke-RestMethod ${args.join(' `\n    ')}`, '$response | ConvertTo-Json -Depth 10');
      return out.join('\n').replace(/^\n/, '');
    },
  };
  const phpArr = (v, d) => {
    const pad = '    '.repeat(d + 1), end = '    '.repeat(d);
    if (v === null) return 'null'; if (typeof v === 'boolean') return String(v); if (typeof v === 'number') return String(v); if (typeof v === 'string') return phpStr(v);
    if (Array.isArray(v)) return v.length ? '[\n' + v.map(x => pad + phpArr(x, d + 1) + ',').join('\n') + '\n' + end + ']' : '[]';
    const ks = Object.keys(v); return ks.length ? '[\n' + ks.map(k => pad + phpStr(k) + ' => ' + phpArr(v[k], d + 1) + ',').join('\n') + '\n' + end + ']' : '(object)[]';
  };
  D.GEN = GEN;
  const TARGETS = [['curl', 'cURL', 'sh'], ['fetch', 'JavaScript fetch()', 'js'], ['axios', 'Axios', 'js'], ['python', 'Python requests', 'py'], ['httpie', 'HTTPie', 'sh'], ['go', 'Go net/http', 'plain'], ['php', 'PHP cURL', 'plain'], ['powershell', 'PowerShell', 'plain']];

  /* ================================================================== cURL PARSER */
  D.shellSplit = s => {
    if (/\^"/.test(s) && !/'/.test(s)) s = s.replace(/\^\r?\n/g, ' ').replace(/\^(.)/g, '$1');
    s = s.replace(/\\\r?\n/g, ' ').replace(/`\r?\n/g, ' ');
    const out = []; let cur = '', has = false, i = 0; const n = s.length;
    while (i < n) {
      const c = s[i];
      if (/\s/.test(c)) { if (has) { out.push(cur); cur = ''; has = false; } i++; continue; }
      has = true;
      if (c === "'") { const e = s.indexOf("'", i + 1); cur += s.slice(i + 1, e < 0 ? n : e); i = e < 0 ? n : e + 1; continue; }
      if (c === '$' && s[i + 1] === "'") {
        i += 2; while (i < n && s[i] !== "'") { if (s[i] === '\\') { const x = s[i + 1]; const m = { n: '\n', t: '\t', r: '\r', '\\': '\\', "'": "'", '"': '"', a: '\x07', b: '\b', e: '\x1b', f: '\f', v: '\v', 0: '\0' }; if (x === 'x') { cur += String.fromCharCode(parseInt(s.substr(i + 2, 2), 16)); i += 4; continue; } if (x === 'u') { cur += String.fromCharCode(parseInt(s.substr(i + 2, 4), 16)); i += 6; continue; } cur += m[x] ?? x; i += 2; continue; } cur += s[i++]; }
        i++; continue;
      }
      if (c === '"') { i++; while (i < n && s[i] !== '"') { if (s[i] === '\\' && /["\\$`\n]/.test(s[i + 1])) { cur += s[i + 1]; i += 2; continue; } cur += s[i++]; } i++; continue; }
      if (c === '\\') { cur += s[i + 1] ?? ''; i += 2; continue; }
      cur += c; i++;
    }
    if (has) out.push(cur);
    return out;
  };
  const ARG_SHORT = new Set('XHduAebFowmxTErcCyYzKQ'.split(''));
  const ARG_LONG = new Set(['request', 'header', 'data', 'data-raw', 'data-binary', 'data-ascii', 'data-urlencode', 'json', 'form', 'form-string', 'user', 'user-agent', 'referer', 'cookie', 'url', 'output', 'write-out', 'max-time', 'connect-timeout', 'proxy', 'upload-file', 'cert', 'cacert', 'range', 'retry', 'cookie-jar', 'config', 'continue-at', 'time-cond', 'resolve', 'interface', 'oauth2-bearer', 'request-target', 'max-redirs', 'proxy-user', 'aws-sigv4', 'key', 'pass', 'limit-rate', 'retry-delay', 'retry-max-time', 'dns-servers', 'local-port', 'unix-socket', 'connect-to']);
  D.parseCurl = text => {
    const t = D.shellSplit(text.trim());
    const notes = [];
    let start = t.findIndex(x => /(^|[\\/])curl(\.exe)?$/i.test(x)); if (start < 0) { if (/^-|^https?:/.test(t[0] || '')) start = -1; else throw new Error('That does not look like a curl command (it should start with "curl").'); }
    const r = { method: null, url: '', headers: [], data: [], form: [], auth: null, get: false, head: false, follow: false, insecure: false, json: false };
    const args = t.slice(start + 1);
    const handle = (name, val) => {
      switch (name) {
        case 'X': case 'request': r.method = val.toUpperCase(); break;
        case 'H': case 'header': { const i = val.indexOf(':'); if (i > 0) r.headers.push([val.slice(0, i).trim(), val.slice(i + 1).trim()]); else if (val.endsWith(';')) r.headers.push([val.slice(0, -1).trim(), '']); break; }
        case 'd': case 'data': case 'data-ascii': case 'data-binary': if (val.startsWith('@')) notes.push(`The body comes from the file ${val.slice(1)}; generated code uses a placeholder.`); r.data.push(name === 'data-binary' ? val : val.replace(/\r?\n/g, '')); break;
        case 'data-raw': r.data.push(val); break;
        case 'data-urlencode': { const i = val.indexOf('='); if (i < 0) r.data.push(encodeURIComponent(val)); else r.data.push((i ? val.slice(0, i) + '=' : '') + encodeURIComponent(val.slice(i + 1))); break; }
        case 'json': r.data.push(val); r.json = true; break;
        case 'F': case 'form': case 'form-string': { const i = val.indexOf('='); r.form.push([val.slice(0, i), val.slice(i + 1).replace(/;type=[^;]*$/, '')]); break; }
        case 'u': case 'user': { const i = val.indexOf(':'); r.auth = { type: 'basic', user: i < 0 ? val : val.slice(0, i), pass: i < 0 ? '' : val.slice(i + 1) }; break; }
        case 'oauth2-bearer': r.auth = { type: 'bearer', token: val }; break;
        case 'A': case 'user-agent': r.headers.push(['User-Agent', val]); break;
        case 'e': case 'referer': r.headers.push(['Referer', val]); break;
        case 'b': case 'cookie': if (val.includes('=')) r.headers.push(['Cookie', val]); else notes.push('Cookies from a file (' + val + ') were skipped.'); break;
        case 'url': r.url = val; break;
        case 'T': case 'upload-file': r.method = r.method || 'PUT'; r.data.push('@' + val); notes.push('Uploading a file (' + val + ') is shown as a placeholder body.'); break;
        case 'G': case 'get': r.get = true; break;
        case 'I': case 'head': r.head = true; break;
        case 'L': case 'location': r.follow = true; break;
        case 'k': case 'insecure': r.insecure = true; break;
        case 'compressed': if (!r.headers.some(x => /^accept-encoding$/i.test(x[0]))) notes.push('--compressed: most HTTP libraries already accept compressed responses.'); break;
        case 'x': case 'proxy': notes.push('Proxy settings were skipped.'); break;
        case 'o': case 'output': case 'w': case 'write-out': case 'm': case 'max-time': case 'connect-timeout': break;
        default: break;
      }
    };
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a.startsWith('--')) { let [name, v] = a.slice(2).split(/=(.*)/s); if (ARG_LONG.has(name)) { if (v === undefined) v = args[++i] ?? ''; handle(name, v); } else handle(name, ''); continue; }
      if (a.startsWith('-') && a.length > 1) {
        for (let k = 1; k < a.length; k++) { const f = a[k]; if (ARG_SHORT.has(f)) { const v = a.slice(k + 1) || args[++i] || ''; handle(f, v); break; } handle(f, ''); }
        continue;
      }
      if (!r.url) r.url = a;
    }
    if (!r.url) throw new Error('No URL found in that curl command.');
    if (!/^[a-z]+:\/\//i.test(r.url)) r.url = 'http://' + r.url;
    let body = r.data.join('&');
    if (r.get && body) { r.url += (r.url.includes('?') ? '&' : '?') + body; body = ''; }
    if (r.json) { if (!r.headers.some(x => /^content-type$/i.test(x[0]))) r.headers.push(['Content-Type', 'application/json']); if (!r.headers.some(x => /^accept$/i.test(x[0]))) r.headers.push(['Accept', 'application/json']); }
    const ct = (getH(r.headers, 'content-type') || '').toLowerCase();
    let bodyType = 'none', formPairs = null;
    if (r.form.length) { bodyType = 'multipart'; formPairs = r.form; }
    else if (body) {
      let isJson = false; try { const v = JSON.parse(body); isJson = typeof v === 'object' && v !== null; } catch { }
      if (/json/.test(ct) || (isJson && !ct)) bodyType = 'json';
      else if (/x-www-form-urlencoded/.test(ct) || (!ct && /^[^=&\s]+=[^&]*(&[^=&\s]+=[^&]*)*$/.test(body))) { bodyType = 'form'; formPairs = [...new URLSearchParams(body)]; r.headers = r.headers.filter(x => !/^content-type$/i.test(x[0]) || !/x-www-form-urlencoded/i.test(x[1])); }
      else bodyType = 'text';
    }
    const method = r.head ? 'HEAD' : r.method || (body || r.form.length ? 'POST' : 'GET');
    return { req: { method, url: r.url, headers: r.headers, body, bodyType, formPairs, auth: r.auth, follow: r.follow, insecure: r.insecure }, notes };
  };

  /* ================================================================== REQUEST FORM UI */
  const requestForm = (h, init = {}) => {
    const method = h.select(METHODS, init.method || 'GET');
    const url = h.input({ value: init.url || 'https://jsonplaceholder.typicode.com/posts', class: 'mm-input mm-mono' });
    const headers = h.textarea({ rows: 4, placeholder: 'One per line:\nAccept: application/json\nX-Api-Key: abc123' }); headers.value = init.headers || 'Accept: application/json';
    const authType = h.select([['none', 'No auth'], ['bearer', 'Bearer token'], ['basic', 'Basic (user + password)']], 'none');
    const token = h.input({ placeholder: 'token' }), user = h.input({ placeholder: 'username' }), pass = h.input({ placeholder: 'password' });
    const tokF = h.field('Token', token), userF = h.field('Username', user), passF = h.field('Password', pass);
    const bodyType = h.select([['none', 'No body'], ['json', 'JSON'], ['form', 'Form (urlencoded)'], ['multipart', 'Multipart (files)'], ['text', 'Raw text']], init.bodyType || 'none');
    const body = D.editor({ rows: 6 }); body.value = init.body || '';
    const bodyHint = el('small', { class: 'mm-muted' });
    const sync = () => {
      tokF.hidden = authType.value !== 'bearer'; userF.hidden = passF.hidden = authType.value !== 'basic';
      bodyF.hidden = bodyType.value === 'none';
      bodyHint.textContent = bodyType.value === 'json' ? 'A JSON object or array.' : bodyType.value === 'form' ? 'One field per line: name=value' : bodyType.value === 'multipart' ? 'One field per line: name=value, or file=@photo.jpg for a file' : '';
    };
    const bodyF = el('div', { class: 'mm-field' }, el('span', { class: 'mm-label' }, 'Body'), body, bodyHint);
    bodyType.addEventListener('change', () => {
      if (bodyType.value === 'json' && !body.value.trim()) body.value = '{\n  "title": "Hello",\n  "body": "From the Magic Site",\n  "userId": 1\n}';
      if ((bodyType.value === 'form' || bodyType.value === 'multipart') && (!body.value.trim() || body.value.trim().startsWith('{'))) body.value = bodyType.value === 'form' ? 'name=Ada Lovelace\nemail=ada@example.com' : 'name=Ada\navatar=@photo.jpg';
      if (['POST', 'PUT', 'PATCH'].includes(method.value) === false && bodyType.value !== 'none' && method.value === 'GET') method.value = 'POST';
      sync();
    });
    authType.addEventListener('change', sync);
    const box = h.card(h.row(h.field('Method', method), el('div', { style: 'flex:6 1 300px' }, h.field('URL', url))), h.field('Headers', headers), h.row(h.field('Auth', authType), tokF, userF, passF), h.row(h.field('Body type', bodyType)), bodyF);
    sync();
    box.get = () => ({ method: method.value, url: url.value.trim(), headers: parseHeaders(headers.value), bodyType: bodyType.value, body: body.value, auth: { type: authType.value, token: token.value, user: user.value, pass: pass.value } });
    box.set = r => {
      method.value = METHODS.includes(r.method) ? r.method : 'GET'; url.value = r.url || '';
      headers.value = (r.headers || []).map(([k, v]) => `${k}: ${v}`).join('\n');
      bodyType.value = r.bodyType || 'none';
      body.value = r.bodyType === 'json' ? (() => { try { return JSON.stringify(JSON.parse(r.body), null, 2); } catch { return r.body; } })() : r.formPairs ? r.formPairs.map(([k, v]) => `${k}=${v}`).join('\n') : (r.body || '');
      authType.value = r.auth ? r.auth.type : 'none'; token.value = r.auth?.token || ''; user.value = r.auth?.user || ''; pass.value = r.auth?.pass || '';
      sync();
    };
    return box;
  };

  D.reqGenerator = (root, h, opts) => {
    const form = requestForm(h, { method: 'POST', url: 'https://jsonplaceholder.typicode.com/posts', bodyType: 'json', body: '{\n  "title": "Hello",\n  "body": "From the Magic Site",\n  "userId": 1\n}', headers: 'Accept: application/json' });
    const target = D.seg(TARGETS.map(t => [t[0], t[1]]), opts.target, () => upd());
    const longF = h.check('Long flag names (--header)', false), one = h.check('One line', false), thenS = h.check('Use .then() instead of await', false);
    const out = el('pre', { class: 'mm-out dv-code dv-hl' }); let code = '';
    const imp = h.textarea({ rows: 3, placeholder: 'Paste a curl command here to fill the form…' });
    const upd = () => {
      const t = TARGETS.find(x => x[0] === target.value);
      longF.hidden = one.hidden = !['curl', 'httpie'].includes(t[0]); thenS.hidden = t[0] !== 'fetch';
      try { code = GEN[t[0]](form.get(), { long: longF.input.checked, oneLine: one.input.checked, style: thenS.input.checked ? 'then' : 'await' }); out.innerHTML = t[2] === 'plain' ? h.esc(code) : D.highlight ? D.highlight(code, t[2]) : h.esc(code); }
      catch (e) { code = ''; out.textContent = '⚠️ ' + e.message; }
    };
    const ensureHl = async () => { if (!D.highlight) { await D.part('fmt'); upd(); } };
    root.addEventListener('input', h.debounce(upd, 120)); root.addEventListener('change', upd);
    imp.addEventListener('input', h.debounce(() => { if (!imp.value.trim()) return; try { const r = D.parseCurl(imp.value); form.set(r.req); upd(); h.toast('Filled from curl ✨'); } catch (e) { h.toast(e.message, 'err'); } }, 400));
    root.append(form, h.card(h.row(el('b', null, 'Generate'), target), h.row(longF, one, thenS)), out,
      h.row(h.copyBtn(() => code, '📋 Copy code')), el('details', { class: 'dv-help' }, el('summary', null, '📥 Start from a curl command'), imp));
    upd(); ensureHl();
  };
  D.curlConverter = async (root, h) => {
    await D.part('fmt');
    const target = D.seg(TARGETS.filter(t => t[0] !== 'curl').map(t => [t[0], t[1]]), 'fetch', () => st.update());
    const st = D.tio(root, h, {
      top: h.card(h.row(el('b', null, 'Convert to'), target)), inLabel: 'curl command', outLabel: 'Code', html: true, rows: 12,
      sample: "curl -X POST 'https://api.example.com/v1/students?school=magic' \\\n  -H 'Authorization: Bearer abc123' \\\n  -H 'Content-Type: application/json' \\\n  --data-raw '{\"name\":\"Ada\",\"grade\":10,\"clubs\":[\"robotics\",\"chess\"],\"active\":true}'",
      run: t => {
        if (!t.trim()) return '';
        const { req, notes } = D.parseCurl(t);
        const tg = TARGETS.find(x => x[0] === target.value);
        const out = GEN[tg[0]](req, {});
        const summary = h.card(D.kv([['Method', req.method], ['URL', req.url], ['Headers', req.headers.length ? req.headers.map(x => x[0]).join(', ') : ''], ['Body', req.bodyType !== 'none' ? req.bodyType : ''], ['Auth', req.auth ? req.auth.type : '']], false));
        return { out, html: tg[2] === 'plain' ? h.esc(out) : D.highlight(out, tg[2]), note: notes.length ? notes.map(n => [n, 'warn']) : null, extra: summary };
      },
    });
    root.append(h.note('Paste a command from your browser\'s DevTools ("Copy as cURL"), API docs or a terminal. Bash, Windows cmd (^) and PowerShell line breaks all work.'));
  };

  /* ================================================================== HTTP CLIENT */
  D.httpClient = async (root, h) => {
    await D.part('fmt');
    const form = requestForm(h, { method: 'GET', url: 'https://jsonplaceholder.typicode.com/todos/1' });
    const timeout = h.num({ value: 30, min: 1, max: 300, style: 'max-width:90px' });
    const mode = h.select([['cors', 'cors (normal)'], ['no-cors', 'no-cors (opaque)']], 'cors');
    const res = el('div', { class: 'mm-toolbody' }), hist = el('div');
    let ctrl = null; let lastBlob = null, lastName = 'response.txt';
    const HKEY = 'mm-dev-http-history';
    const history = () => { try { return JSON.parse(localStorage.getItem(HKEY)) || []; } catch { return []; } };
    const drawHist = () => {
      hist.innerHTML = ''; const hs = history(); if (!hs.length) { hist.append(el('p', { class: 'mm-muted' }, 'Requests you send will show up here.')); return; }
      hist.append(el('div', { class: 'dv-list' }, hs.map(x => el('div', { class: 'dv-item', style: 'cursor:pointer;padding:6px 10px', onclick: () => { form.set({ ...x.req, headers: x.req.headers }); h.toast('Loaded'); } }, el('b', { class: 'mm-mono' }, x.req.method + ' '), el('span', { class: 'mm-mono', style: 'word-break:break-all' }, x.req.url), ' ', D.pill(String(x.status), x.status >= 200 && x.status < 400 ? 'ok' : 'bad')))));
    };
    const send = async btn => {
      const r = form.get(); res.innerHTML = '';
      if (!/^https?:\/\//i.test(r.url)) { h.toast('The URL must start with http:// or https://', 'err'); return; }
      const p = prep(r, { basicHeader: true });
      const init = { method: p.method, headers: {}, mode: mode.value, redirect: 'follow', referrerPolicy: 'no-referrer' };
      p.headers.forEach(([k, v]) => { try { new Headers({ [k]: v }); init.headers[k] = v; } catch { } });
      if (p.body.type !== 'none' && !['GET', 'HEAD'].includes(p.method)) {
        if (p.body.type === 'multipart') { const fd = new FormData(); p.body.fields.forEach(([k, v, f]) => fd.append(k, f ? new Blob([`(placeholder for ${v})`]) : v, f ? v : undefined)); init.body = fd; }
        else init.body = p.body.type === 'json' && p.body.json !== undefined ? JSON.stringify(p.body.json) : p.body.raw;
      }
      ctrl = new AbortController(); init.signal = ctrl.signal; const timer = setTimeout(() => ctrl.abort(new DOMException('Timed out', 'TimeoutError')), (+timeout.value || 30) * 1000);
      const t0 = performance.now();
      try {
        const resp = await fetch(r.url, init);
        const blob = await resp.blob(); const ms = performance.now() - t0; lastBlob = blob;
        const type = resp.headers.get('content-type') || blob.type || '';
        const ext = /json/.test(type) ? 'json' : /html/.test(type) ? 'html' : /xml/.test(type) ? 'xml' : /image\/(\w+)/.test(type) ? type.match(/image\/(\w+)/)[1].replace('jpeg', 'jpg').replace('svg+xml', 'svg') : /csv/.test(type) ? 'csv' : 'txt';
        lastName = 'response.' + ext;
        const hs = history(); hs.unshift({ req: r, status: resp.status }); try { localStorage.setItem(HKEY, JSON.stringify(hs.slice(0, 12))); } catch { } drawHist();
        if (resp.type === 'opaque') { res.append(h.note('The request was sent in no-cors mode, so the browser hides the response (status 0, empty body). That at least shows the server was reachable.', 'warn')); return; }
        res.append(h.stats([['Status', `${resp.status} ${resp.statusText || ''}`.trim()], ['Time', Math.round(ms) + ' ms'], ['Size', h.fmtBytes(blob.size)], ['Type', type.split(';')[0] || '-']]));
        let bodyView;
        if (/^image\//.test(type)) bodyView = el('img', { class: 'mm-preview', src: URL.createObjectURL(blob), style: 'max-height:360px' });
        else {
          let text = await blob.text(); let html = null;
          if (/json/.test(type) || /^\s*[{[]/.test(text)) { try { text = JSON.stringify(JSON.parse(text), null, 2); html = D.highlight(text, 'json'); } catch { } }
          else if (/html|xml/.test(type)) html = D.highlight(text.slice(0, 300000), 'html');
          bodyView = el('pre', { class: 'mm-out dv-code dv-hl', style: 'max-height:520px' }); if (html) bodyView.innerHTML = html; else bodyView.textContent = text.slice(0, 500000);
          res.append(h.row(h.copyBtn(() => text, '📋 Copy body'), h.btn('💾 Download body', () => h.download(lastBlob, lastName), 'primary')));
        }
        const hrows = [...resp.headers]; res.append(h.field('Body', bodyView), h.section(`📨 Response headers (${hrows.length})`, hrows.length ? h.table(['Header', 'Value'], hrows) : el('p', { class: 'mm-muted' }, 'None visible.'), el('small', { class: 'mm-muted' }, 'Browsers only show headers the server allows with Access-Control-Expose-Headers.')));
        resp.status >= 400 && res.prepend(h.note(`The server answered with an error: ${resp.status}.`, 'warn'));
      } catch (e) {
        const ms = Math.round(performance.now() - t0);
        if (e.name === 'AbortError' || e.name === 'TimeoutError') res.append(h.note(`⏹ Request stopped after ${ms} ms${e.name === 'TimeoutError' ? ' (timeout)' : ''}.`, 'warn'));
        else res.append(h.note(`⛔ The browser could not complete the request (${e.message}). The most common reason is CORS: the server does not allow web pages from other sites to read its responses. Other causes: the server is down, the address is wrong, or an http:// URL was blocked on this https:// page.`, 'err'),
          h.note('Tip: copy the request as cURL below and run it in a terminal, where CORS does not apply.'));
      } finally { clearTimeout(timer); ctrl = null; }
    };
    const sendBtn = h.btn('🚀 Send request', () => h.busy(sendBtn, () => send(sendBtn)), 'primary');
    root.append(form, h.row(sendBtn, h.btn('⏹ Cancel', () => ctrl && ctrl.abort()), h.field('Timeout (s)', timeout), h.field('Mode', mode), h.copyBtn(() => GEN.curl(form.get()), '📋 Copy as cURL'), h.copyBtn(() => GEN.fetch(form.get()), '📋 Copy as fetch')),
      h.note('This really sends the request from your browser, straight to the server you typed; nothing goes through this site. Browsers enforce CORS, so many APIs only work if they allow requests from web pages. Public test APIs like jsonplaceholder.typicode.com and httpbin.org do.'),
      res, h.section('🕘 History (this browser only)', hist, h.row(h.btn('Clear history', () => { localStorage.removeItem(HKEY); drawHist(); }, 'small'))));
    drawHist();
    return () => ctrl && ctrl.abort();
  };

  /* ================================================================== SQL FROM DATA */
  const SQL_RESERVED = new Set('select from where insert update delete into values table create drop alter index view order group by having limit offset join inner outer left right full cross on as and or not null is in like between exists case when then else end distinct union all primary key foreign references default check unique user date time timestamp key order desc asc set column range rows grant to with'.split(' '));
  const DIAL = {
    postgres: { q: s => '"' + s.replace(/"/g, '""') + '"', T: { int: 'INTEGER', big: 'BIGINT', num: 'NUMERIC', bool: 'BOOLEAN', date: 'DATE', ts: 'TIMESTAMP', str: n => n <= 255 ? `VARCHAR(${n})` : 'TEXT', json: 'JSONB' }, t: 'TRUE', f: 'FALSE', esc: s => s.replace(/'/g, "''"), max: 1e9, name: 'PostgreSQL' },
    mysql: { q: s => '`' + s.replace(/`/g, '``') + '`', T: { int: 'INT', big: 'BIGINT', num: 'DECIMAL(18,6)', bool: 'BOOLEAN', date: 'DATE', ts: 'DATETIME', str: n => n <= 255 ? `VARCHAR(${n})` : 'TEXT', json: 'JSON' }, t: 'TRUE', f: 'FALSE', esc: s => s.replace(/\\/g, '\\\\').replace(/'/g, "''"), max: 1e9, name: 'MySQL' },
    sqlite: { q: s => '"' + s.replace(/"/g, '""') + '"', T: { int: 'INTEGER', big: 'INTEGER', num: 'REAL', bool: 'INTEGER', date: 'TEXT', ts: 'TEXT', str: () => 'TEXT', json: 'TEXT' }, t: '1', f: '0', esc: s => s.replace(/'/g, "''"), max: 500, name: 'SQLite' },
    sqlserver: { q: s => '[' + s.replace(/]/g, ']]') + ']', T: { int: 'INT', big: 'BIGINT', num: 'DECIMAL(18,6)', bool: 'BIT', date: 'DATE', ts: 'DATETIME2', str: n => n <= 4000 ? `NVARCHAR(${n})` : 'NVARCHAR(MAX)', json: 'NVARCHAR(MAX)' }, t: '1', f: '0', esc: s => s.replace(/'/g, "''"), nPrefix: true, max: 1000, name: 'SQL Server' },
    oracle: { q: s => '"' + s.replace(/"/g, '""') + '"', T: { int: 'NUMBER(10)', big: 'NUMBER(19)', num: 'NUMBER', bool: 'NUMBER(1)', date: 'DATE', ts: 'TIMESTAMP', str: n => n <= 4000 ? `VARCHAR2(${n})` : 'CLOB', json: 'CLOB' }, t: '1', f: '0', esc: s => s.replace(/'/g, "''"), max: 1, name: 'Oracle' },
  };
  const inferCol = vals => {
    const ne = vals.filter(v => v !== null && v !== undefined && v !== '');
    if (!ne.length) return { k: 'str', len: 50 };
    if (ne.some(v => typeof v === 'object')) return { k: 'json' };
    if (ne.every(v => typeof v === 'boolean' || /^(true|false)$/i.test(String(v)))) return { k: 'bool' };
    if (ne.every(v => typeof v === 'number' ? Number.isInteger(v) : /^-?(0|[1-9]\d*)$/.test(v))) return { k: ne.some(v => Math.abs(Number(v)) > 2147483647) ? 'big' : 'int' };
    if (ne.every(v => typeof v === 'number' || /^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(v))) return { k: 'num' };
    if (ne.every(v => /^\d{4}-\d{2}-\d{2}$/.test(v))) return { k: 'date' };
    if (ne.every(v => /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/.test(v))) return { k: 'ts' };
    const len = Math.max(...ne.map(v => String(v).length));
    return { k: 'str', len: len <= 20 ? 50 : len <= 90 ? 100 : len <= 230 ? 255 : len };
  };
  D.buildSql = (cols, rows, o) => {
    const d = DIAL[o.dialect] || DIAL.postgres;
    const qi = s => o.quote === 'always' || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(s) || SQL_RESERVED.has(s.toLowerCase()) ? d.q(s) : s;
    const types = cols.map((c, i) => inferCol(rows.map(r => r[i])));
    const table = o.table.split('.').map(p => qi(p.trim() || 'my_table')).join('.');
    const lit = (v, t) => {
      if (v === null || v === undefined || (v === '' && o.emptyNull)) return 'NULL';
      if (t.k === 'bool') return /^true$/i.test(String(v)) || v === true ? d.t : d.f;
      if ((t.k === 'int' || t.k === 'big' || t.k === 'num') && v !== '') return String(v);
      if (typeof v === 'object') v = JSON.stringify(v);
      const s = String(v); return (d.nPrefix && /[^\x00-\x7f]/.test(s) ? 'N' : '') + "'" + d.esc(s) + "'";
    };
    const out = [];
    if (o.drop) out.push(`DROP TABLE IF EXISTS ${table};`);
    if (o.create) {
      const defs = cols.map((c, i) => { const t = types[i]; const T = t.k === 'str' ? d.T.str(t.len) : d.T[t.k]; return `  ${qi(c)} ${T}${o.pk === c ? ' PRIMARY KEY' : ''}`; });
      out.push(`CREATE TABLE ${o.dialect === 'oracle' ? '' : 'IF NOT EXISTS '}${table} (\n${defs.join(',\n')}\n);`, '');
    }
    if (o.tx) out.push(o.dialect === 'sqlserver' ? 'BEGIN TRANSACTION;' : o.dialect === 'oracle' ? '' : 'BEGIN;');
    const batch = Math.max(1, Math.min(+o.batch || 1, d.max));
    const colList = cols.map(qi).join(', ');
    const ign = o.ignore ? { postgres: ['INSERT INTO', ' ON CONFLICT DO NOTHING'], mysql: ['INSERT IGNORE INTO', ''], sqlite: ['INSERT OR IGNORE INTO', ''], sqlserver: ['INSERT INTO', ''], oracle: ['INSERT INTO', ''] }[o.dialect] : ['INSERT INTO', ''];
    for (let i = 0; i < rows.length; i += batch) {
      const chunk = rows.slice(i, i + batch).map(r => '(' + cols.map((_, j) => lit(r[j], types[j])).join(', ') + ')');
      if (o.dialect === 'oracle' && batch > 1) out.push('INSERT ALL\n' + chunk.map(v => `  INTO ${table} (${colList}) VALUES ${v}`).join('\n') + '\nSELECT 1 FROM DUAL;');
      else out.push(`${ign[0]} ${table} (${colList}) VALUES${chunk.length > 1 ? '\n  ' + chunk.join(',\n  ') : ' ' + chunk[0]}${ign[1]};`);
    }
    if (o.tx) out.push('COMMIT;');
    return { sql: out.filter(x => x !== '' || true).join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n', types };
  };
  const rowsFromInput = async (text, kind, header, delim) => {
    const t = text.trim(); if (!t) throw new Error('Paste some data first.');
    const isJson = kind === 'json' || (kind === 'any' && /^[[{]/.test(t));
    if (isJson) {
      let v = D.parseJSON(t, true); if (!Array.isArray(v)) v = v && typeof v === 'object' ? (Object.values(v).find(Array.isArray) || [v]) : [v];
      if (!v.length) throw new Error('The JSON array is empty.');
      if (v.some(x => !x || typeof x !== 'object' || Array.isArray(x))) { if (v.every(Array.isArray)) { const cols = v[0].map(String); return { cols, rows: v.slice(1), from: 'JSON rows' }; } throw new Error('Expected an array of objects like [{"id":1,"name":"Ada"}].'); }
      const cols = []; v.forEach(o => Object.keys(o).forEach(k => { if (!cols.includes(k)) cols.push(k); }));
      return { cols, rows: v.map(o => cols.map(c => o[c] === undefined ? null : o[c])), from: 'JSON' };
    }
    const Papa = await h0.vendor('papaparse');
    const r = Papa.parse(t, { delimiter: delim === 'auto' ? '' : delim === 'tab' ? '\t' : delim, skipEmptyLines: true });
    if (!r.data.length) throw new Error('No rows found.');
    let cols, rows;
    if (header) { cols = r.data[0].map((c, i) => String(c).trim() || 'col_' + (i + 1)); rows = r.data.slice(1); }
    else { cols = r.data[0].map((_, i) => 'col_' + (i + 1)); rows = r.data; }
    return { cols, rows: rows.map(rw => cols.map((_, i) => rw[i] ?? null)), from: 'CSV (' + (r.meta.delimiter === '\t' ? 'tab' : r.meta.delimiter) + ' separated)' };
  };
  const SAMPLE_CSV = 'id,name,grade,gpa,active,joined\n1,Ada Lovelace,10,3.9,true,2025-08-20\n2,Grace Hopper,11,3.7,true,2024-08-21\n3,"O\'Brien, Pat",9,,false,2026-01-05\n4,Zoë Ünal,12,4.0,true,2023-08-22';
  const SAMPLE_JSON_ROWS = '[\n  { "id": 1, "name": "Ada Lovelace", "grade": 10, "active": true, "tags": ["math", "code"] },\n  { "id": 2, "name": "Grace Hopper", "grade": 11, "active": true },\n  { "id": 3, "name": "Pat O\'Brien", "grade": 9, "active": false, "email": "pat@example.com" }\n]';
  D.toSqlTool = async (root, h, opts) => {
    await D.part('fmt');
    const table = h.input({ value: opts.src === 'json' ? 'students' : opts.src === 'csv' ? 'students' : 'students', style: 'max-width:180px' });
    const dialect = h.select(Object.entries(DIAL).map(([k, v]) => [k, v.name]), 'postgres');
    const batch = h.num({ value: opts.src === 'any' ? 100 : 1, min: 1, max: 5000, style: 'max-width:100px' });
    const create = h.check('CREATE TABLE', true), drop = h.check('DROP TABLE first', false), tx = h.check('Wrap in a transaction', opts.src === 'any'), en = h.check('Empty → NULL', true), ign = h.check('Skip duplicates', false);
    const quote = h.select([['auto', 'Quote names only when needed'], ['always', 'Always quote names']], 'auto');
    const header = h.check('First row is a header', true), delim = h.select([['auto', 'Auto'], [',', 'Comma'], [';', 'Semicolon'], ['tab', 'Tab'], ['|', 'Pipe']], 'auto');
    const pk = h.select([['', '(no primary key)']], '');
    const csvOpts = [header, h.field('Delimiter', delim)];
    if (opts.src === 'json') csvOpts.forEach(x => (x.hidden = true));
    if (opts.src !== 'any') ign.hidden = true;
    const st = D.tio(root, h, {
      controls: [h.field('Table name', table), h.field('Database', dialect), h.field('Rows per INSERT', batch, '1 = one statement per row'), h.field('Primary key', pk), h.field('Identifiers', quote), ...csvOpts, create, drop, tx, en, ign],
      inLabel: opts.src === 'json' ? 'JSON array of objects' : opts.src === 'csv' ? 'CSV (or paste from a spreadsheet)' : 'CSV, TSV or JSON', outLabel: 'SQL', html: true, file: () => (table.value || 'data') + '.sql', accept: '.csv,.tsv,.txt,.json', rows: 12,
      sample: opts.src === 'json' ? SAMPLE_JSON_ROWS : SAMPLE_CSV,
      run: async t => {
        const { cols, rows, from } = await rowsFromInput(t, opts.src, header.input.checked, delim.value);
        const cur = pk.value; pk.innerHTML = ''; [['', '(no primary key)'], ...cols.map(c => [c, c])].forEach(([v, l]) => pk.append(el('option', { value: v }, l))); pk.value = cols.includes(cur) ? cur : (cur === '' && pk.dataset.touched ? '' : (cols.find(c => /^id$/i.test(c)) || ''));
        const r = D.buildSql(cols, rows, { table: table.value || 'my_table', dialect: dialect.value, batch: +batch.value, create: create.input.checked, drop: drop.input.checked, tx: tx.input.checked, emptyNull: en.input.checked, quote: quote.value, pk: pk.value, ignore: ign.input.checked });
        const typeNames = { int: 'integer', big: 'big integer', num: 'decimal', bool: 'true/false', date: 'date', ts: 'date-time', str: 'text', json: 'JSON' };
        return { out: r.sql, html: D.highlight(r.sql, 'sql'), stats: [['Read as', from], ['Columns', cols.length], ['Rows', rows.length]], extra: h.section('🧩 Column types (guessed from your data)', h.table(['Column', 'Type'], cols.map((c, i) => [c, typeNames[r.types[i].k]]))) };
      },
    });
    pk.addEventListener('change', () => (pk.dataset.touched = '1'));
    if (dialect.value === 'oracle') batch.value = 1;
  };
  D.inClauseTool = (root, h) => {
    const col = h.input({ placeholder: 'optional, e.g. user_id', style: 'max-width:160px' });
    const qm = h.select([['auto', 'Auto (numbers stay bare)'], ['str', 'Always quote'], ['num', 'Never quote']], 'auto');
    const split = h.select([['auto', 'New lines, commas or tabs'], ['line', 'New lines only'], ['comma', 'Commas only'], ['space', 'Any whitespace']], 'auto');
    const dedupe = h.check('Remove duplicates', true), sortc = h.check('Sort', false), not = h.check('NOT IN', false), nchar = h.check("N'unicode' strings (SQL Server)", false);
    const chunk = h.num({ value: 0, min: 0, style: 'max-width:100px' }), perLine = h.num({ value: 10, min: 0, style: 'max-width:90px' });
    D.tio(root, h, {
      controls: [h.field('Column', col), h.field('Quoting', qm), h.field('Split on', split), h.field('Max items per IN (0 = no limit)', chunk, 'Oracle allows 1000'), h.field('Values per line', perLine), dedupe, sortc, not, nchar],
      inLabel: 'Your list of values', outLabel: 'IN clause', sample: '1042\n1077\n1103\n1042\nO\'Brien\n2001',
      run: t => {
        const re = { auto: /[\n,\t;]+/, line: /\r?\n/, comma: /,/, space: /\s+/ }[split.value];
        let vals = t.split(re).map(s => s.trim().replace(/^(['"])(.*)\1$/, '$2')).filter(s => s !== '');
        const total = vals.length;
        if (dedupe.input.checked) vals = [...new Set(vals)];
        const allNum = vals.every(v => /^-?\d+(\.\d+)?$/.test(v));
        if (sortc.input.checked) vals.sort((a, b) => allNum ? a - b : a.localeCompare(b));
        const quoteIt = qm.value === 'str' || (qm.value === 'auto' && !allNum);
        const fmt = v => quoteIt ? (nchar.input.checked ? 'N' : '') + "'" + v.replace(/'/g, "''") + "'" : v;
        const lit = vals.map(fmt);
        const size = +chunk.value > 0 ? +chunk.value : lit.length || 1;
        const groups = []; for (let i = 0; i < lit.length; i += size) groups.push(lit.slice(i, i + size));
        const pl = +perLine.value || 0;
        const body = g => pl ? g.reduce((acc, v, i) => acc + (i ? ',' + (i % pl === 0 ? '\n  ' : ' ') : '') + v, '') : g.join(', ');
        const kw = not.input.checked ? 'NOT IN' : 'IN', c = col.value.trim();
        const parts = groups.map(g => `${c ? c + ' ' : ''}${kw} (${pl && g.length > pl ? '\n  ' + body(g) + '\n' : body(g)})`);
        const out = groups.length > 1 ? (c ? 'WHERE (\n  ' : '(\n  ') + parts.join(not.input.checked ? '\n  AND ' : '\n  OR ') + '\n)' : (c ? 'WHERE ' : '') + (parts[0] || `${kw} ()`);
        return { out, stats: [['Values', total], ['Unique used', vals.length], ['Groups', groups.length], ['Type', quoteIt ? 'text' : 'numbers']] };
      },
    });
  };

  /* ================================================================== MOCK DATA */
  const L = s => s.split('|');
  /* Names grouped by culture so first and last names in one row match. Spellings are common Latin-alphabet forms. */
  const CULTURES = {
    english: ['Olivia|Emma|Amelia|Charlotte|Sophia|Harper|Evelyn|Abigail|Emily|Ella|Grace|Chloe|Lily|Hannah|Zoe|Nora|Ruby|Alice|Isla|Freya|Liam|Noah|Oliver|James|William|Henry|Jack|Benjamin|Lucas|Mason|Ethan|Logan|Owen|Samuel|Jacob|Daniel|Matthew|Leo|Harry|George|Charlie|Thomas|Ada|Grace|Alan|Katherine|Margaret|Tim|Dennis|Joan',
      'Smith|Johnson|Williams|Brown|Jones|Miller|Davis|Wilson|Anderson|Taylor|Thomas|Moore|Martin|Jackson|Thompson|White|Harris|Clark|Lewis|Walker|Hall|Young|King|Wright|Scott|Green|Baker|Adams|Nelson|Carter|Mitchell|Roberts|Turner|Phillips|Campbell|Parker|Evans|Edwards|Collins|Stewart|Morris|Murphy|Cook|Rogers|Bennett|Hughes|Price|Wood|Barnes|Fisher|Lovelace|Hopper|Turing'],
    irish_scottish: ['Aoife|Siobhan|Niamh|Ciara|Saoirse|Orla|Roisin|Eilidh|Isla|Mairead|Sean|Liam|Cian|Oisin|Darragh|Padraig|Eoin|Callum|Ewan|Fergus',
      "O'Brien|O'Connor|Murphy|Kelly|Walsh|Byrne|Ryan|Doyle|McCarthy|Gallagher|Kennedy|Quinn|Fitzgerald|MacDonald|Campbell|Fraser|MacLeod|Robertson|Stewart|Douglas"],
    hispanic: ['Sofia|Valentina|Isabella|Camila|Lucia|Martina|Ximena|Mariana|Gabriela|Daniela|Paula|Elena|Carmen|Rosa|Ana|Guadalupe|Alejandra|Fernanda|Renata|Natalia|Mateo|Santiago|Sebastian|Diego|Alejandro|Javier|Carlos|Miguel|Jose|Luis|Juan|Pablo|Andres|Emilio|Joaquin|Rafael|Hugo|Tomas|Adrian|Ignacio',
      'Garcia|Rodriguez|Martinez|Hernandez|Lopez|Gonzalez|Perez|Sanchez|Ramirez|Torres|Flores|Rivera|Gomez|Diaz|Reyes|Morales|Cruz|Ortiz|Gutierrez|Chavez|Ramos|Ruiz|Alvarez|Mendoza|Castillo|Jimenez|Moreno|Romero|Herrera|Medina|Aguilar|Vargas|Castro|Fernandez|Navarro|Dominguez|Vega|Soto|Delgado|Rojas'],
    portuguese: ['Beatriz|Mariana|Ines|Leonor|Matilde|Larissa|Juliana|Leticia|Fernanda|Bruna|Joao|Rodrigo|Tiago|Goncalo|Rafael|Thiago|Gustavo|Felipe|Vinicius|Caio',
      'Silva|Santos|Ferreira|Pereira|Oliveira|Costa|Rodrigues|Martins|Jesus|Sousa|Fernandes|Goncalves|Gomes|Lopes|Marques|Almeida|Ribeiro|Carvalho|Araujo|Barbosa'],
    french: ['Camille|Lea|Manon|Chloe|Ines|Louise|Jade|Juliette|Margaux|Celine|Amelie|Elodie|Lucas|Hugo|Louis|Gabriel|Arthur|Jules|Raphael|Antoine|Mathis|Theo|Clement|Baptiste|Etienne',
      'Martin|Bernard|Dubois|Thomas|Robert|Richard|Petit|Durand|Leroy|Moreau|Simon|Laurent|Lefebvre|Michel|Garnier|Faure|Rousseau|Blanc|Guerin|Muller|Fontaine|Chevalier|Lambert|Bonnet|Mercier'],
    german: ['Mia|Emma|Hannah|Lena|Lea|Anna|Leonie|Marie|Johanna|Greta|Frieda|Clara|Ben|Paul|Jonas|Felix|Leon|Lukas|Maximilian|Elias|Finn|Moritz|Jan|Niklas|Tobias',
      'Muller|Schmidt|Schneider|Fischer|Weber|Meyer|Wagner|Becker|Schulz|Hoffmann|Koch|Richter|Klein|Wolf|Schroder|Neumann|Schwarz|Zimmermann|Braun|Hartmann|Krause|Lange|Werner|Lehmann|Kaiser'],
    italian: ['Giulia|Sofia|Aurora|Alice|Ginevra|Emma|Giorgia|Beatrice|Francesca|Chiara|Martina|Elisa|Leonardo|Francesco|Alessandro|Lorenzo|Mattia|Andrea|Gabriele|Riccardo|Tommaso|Matteo|Marco|Luca|Giuseppe',
      'Rossi|Russo|Ferrari|Esposito|Bianchi|Romano|Colombo|Ricci|Marino|Greco|Bruno|Gallo|Conti|De Luca|Mancini|Costa|Giordano|Rizzo|Lombardi|Moretti|Barbieri|Fontana|Santoro|Mariani|Rinaldi'],
    nordic: ['Astrid|Ingrid|Freja|Saga|Elsa|Maja|Sigrid|Liv|Nora|Ebba|Linnea|Sanna|Erik|Lars|Magnus|Oskar|Nils|Henrik|Anders|Bjorn|Sven|Aksel|Emil|Mikkel|Johan',
      'Andersson|Johansson|Karlsson|Nilsson|Eriksson|Larsson|Olsen|Hansen|Jensen|Nielsen|Pedersen|Berg|Lindqvist|Lund|Dahl|Holm|Bakken|Virtanen|Korhonen|Nieminen|Haugen|Strand|Sorensen|Lindberg|Magnusson'],
    dutch: ['Emma|Julia|Sanne|Fleur|Anouk|Lotte|Femke|Noor|Daan|Sem|Bram|Lars|Thijs|Ruben|Jesse|Stijn',
      'de Jong|Jansen|de Vries|van den Berg|van Dijk|Bakker|Janssen|Visser|Smit|Meijer|de Boer|Mulder|de Groot|Bos|Vos|Peters'],
    slavic: ['Anastasia|Daria|Olga|Natalia|Katarina|Milena|Ivana|Zofia|Agnieszka|Petra|Lucie|Tereza|Ana|Jelena|Dmitri|Ivan|Nikolai|Alexei|Mikhail|Pavel|Tomasz|Piotr|Jakub|Marek|Ondrej|Luka|Nikola|Stefan|Bogdan|Vuk',
      'Ivanov|Petrov|Sokolov|Volkov|Popov|Kuznetsov|Novak|Kowalski|Nowak|Wisniewski|Wojcik|Kaminski|Lewandowski|Dvorak|Svoboda|Novotny|Horvat|Kovacevic|Babic|Jovanovic|Petrovic|Nikolic|Shevchenko|Bondarenko|Kovalenko|Popescu|Ionescu|Dimitrov|Georgiev|Kovacs'],
    greek: ['Maria|Eleni|Katerina|Sofia|Ioanna|Dimitra|Georgia|Anna|Giorgos|Dimitris|Kostas|Nikos|Yannis|Panagiotis|Christos|Alexandros',
      'Papadopoulos|Pappas|Georgiou|Nikolaidis|Konstantinou|Dimitriou|Ioannou|Vlachos|Angelopoulos|Karagiannis|Oikonomou|Makris|Alexiou|Christodoulou'],
    arabic: ['Fatima|Aisha|Mariam|Layla|Noor|Zainab|Huda|Amira|Yasmin|Salma|Rania|Hala|Lina|Dalia|Mona|Muhammad|Ahmed|Omar|Ali|Youssef|Khalid|Hassan|Ibrahim|Tariq|Karim|Samir|Bilal|Hamza|Rami|Faris',
      'Haddad|Khalil|Hassan|Ibrahim|Mansour|Nasser|Saleh|Aziz|Farah|Hamdan|Qasim|Rahman|Abboud|Sabbagh|Darwish|Jaber|Khoury|Najjar|Suleiman|Al-Amin|El-Sayed|Mahmoud|Mostafa|Barakat|Shalaby'],
    persian: ['Shirin|Parisa|Leila|Maryam|Nasrin|Roya|Yasaman|Darya|Arash|Dariush|Kian|Reza|Babak|Kaveh|Farhad|Omid',
      'Hosseini|Ahmadi|Mohammadi|Karimi|Rahimi|Moradi|Jafari|Rezaei|Tehrani|Sadeghi|Kazemi|Ebrahimi|Nazari|Farahani'],
    turkish: ['Zeynep|Elif|Defne|Ayse|Ecrin|Esra|Merve|Selin|Yusuf|Emir|Mustafa|Mehmet|Ahmet|Can|Burak|Emre|Kerem|Deniz',
      'Yilmaz|Kaya|Demir|Sahin|Celik|Yildiz|Yildirim|Ozturk|Aydin|Ozdemir|Arslan|Dogan|Kilic|Aslan|Cetin|Kara|Koc|Kurt'],
    hebrew: ['Noa|Tamar|Yael|Maya|Shira|Avigail|Talia|Michal|Ariel|Itai|Noam|Yonatan|Eitan|Omri|Lior|Amit|Daniel|David',
      'Cohen|Levi|Mizrahi|Peretz|Biton|Friedman|Avraham|Katz|Azoulay|Ben-David|Shapiro|Goldberg|Rosen|Weiss|Klein|Friedmann'],
    south_asian: ['Priya|Ananya|Aditi|Diya|Isha|Kavya|Meera|Nisha|Pooja|Riya|Saanvi|Shreya|Lakshmi|Divya|Anjali|Fatima|Ayesha|Sana|Arjun|Aarav|Vihaan|Rohan|Rahul|Vikram|Aditya|Karan|Sanjay|Ravi|Kiran|Amit|Nikhil|Siddharth|Imran|Bilal|Faisal|Hamza|Arnav|Dev|Rajesh|Suresh',
      'Patel|Sharma|Singh|Kumar|Gupta|Shah|Mehta|Reddy|Nair|Iyer|Rao|Das|Bose|Chatterjee|Banerjee|Mukherjee|Joshi|Desai|Kapoor|Malhotra|Verma|Agarwal|Pillai|Menon|Krishnan|Subramanian|Chowdhury|Rahman|Hossain|Khan|Qureshi|Siddiqui|Ahmed|Perera|Fernando|Jayasinghe|Thapa|Gurung|Shrestha|Bhattarai'],
    chinese: ['Wei|Fang|Li|Na|Jing|Min|Yan|Xiu|Ying|Hui|Mei|Lan|Xin|Yu|Jie|Ming|Hao|Jun|Lei|Tao|Qiang|Bo|Chen|Zihan|Yichen|Haoran|Yuxuan|Zhiwei|Xiaoming|Jiayi',
      'Wang|Li|Zhang|Liu|Chen|Yang|Huang|Zhao|Wu|Zhou|Xu|Sun|Ma|Zhu|Hu|Guo|He|Lin|Gao|Luo|Zheng|Liang|Xie|Song|Tang|Han|Feng|Deng|Cao|Peng|Chan|Wong|Leung|Lau|Cheung|Ng|Tan|Lim|Lee|Goh'],
    japanese: ['Yui|Aoi|Hina|Sakura|Yuna|Mio|Rin|Mei|Haruka|Akari|Yuki|Emi|Naomi|Ayaka|Haruto|Sota|Yuto|Riku|Hiroshi|Kenji|Takumi|Daiki|Kaito|Ren|Shota|Yuma|Kenta|Ryo|Taro|Kazuki',
      'Sato|Suzuki|Takahashi|Tanaka|Watanabe|Ito|Yamamoto|Nakamura|Kobayashi|Kato|Yoshida|Yamada|Sasaki|Yamaguchi|Matsumoto|Inoue|Kimura|Hayashi|Shimizu|Yamazaki|Mori|Abe|Ikeda|Hashimoto|Ishikawa|Ogawa|Okada|Fujita|Goto|Hasegawa'],
    korean: ['Seo-yeon|Ji-woo|Ha-eun|Min-seo|Soo-ah|Ji-min|Yuna|Eun-ji|Hye-jin|Da-eun|Min-jun|Seo-jun|Do-yun|Ji-ho|Ha-jun|Joon-ho|Hyun-woo|Sung-min|Tae-yang|Jae-won',
      'Kim|Lee|Park|Choi|Jung|Kang|Cho|Yoon|Jang|Lim|Han|Oh|Seo|Shin|Kwon|Hwang|Ahn|Song|Yoo|Hong'],
    vietnamese: ['Linh|Mai|Lan|Huong|Thao|Trang|Ngoc|Anh|Hoa|Thu|Minh|Duc|Huy|Khoa|Long|Nam|Quang|Tuan|Phuc|Bao',
      'Nguyen|Tran|Le|Pham|Hoang|Phan|Vu|Vo|Dang|Bui|Do|Ho|Ngo|Duong|Ly'],
    thai_lao: ['Ploy|Nok|Fah|Malee|Siriporn|Kanya|Somsri|Chanya|Arthit|Somchai|Niran|Prasert|Kittisak|Anan|Chaiya|Thanawat',
      'Saetang|Wongsa|Srisuk|Chaiyaporn|Rattanakorn|Boonmee|Suwannarat|Thongchai|Phromma|Kaewkla|Inthavong|Phommachanh'],
    filipino: ['Maria|Angel|Princess|Andrea|Kristine|Jasmine|Bea|Trisha|Mark|John|Paolo|Miguel|Rafael|Jericho|Joshua|Carlo',
      'Santos|Reyes|Cruz|Bautista|Ocampo|Garcia|Mendoza|Torres|Tomas|Andrada|Castillo|Flores|Villanueva|Ramos|Aquino|Dela Cruz|Mercado|Manalo'],
    indonesian_malay: ['Siti|Putri|Dewi|Ayu|Nur|Aisyah|Intan|Sari|Rizky|Budi|Agus|Dimas|Fajar|Hafiz|Arif|Irfan',
      'Wijaya|Santoso|Hidayat|Saputra|Pratama|Kusuma|Setiawan|Nugroho|Halim|Rahman|Abdullah|Ismail|Hamzah|Yusof|Ibrahim|Tan'],
    west_african: ['Adaeze|Chiamaka|Ngozi|Amaka|Ifeoma|Folake|Funmilayo|Yetunde|Aisha|Zainab|Ama|Akosua|Abena|Efua|Chinedu|Emeka|Obinna|Tunde|Femi|Segun|Olumide|Musa|Ibrahim|Kwame|Kofi|Kwabena|Yaw|Mamadou|Moussa|Cheikh',
      'Okafor|Okonkwo|Eze|Nwosu|Obi|Adeyemi|Adebayo|Oladipo|Balogun|Ogunleye|Bello|Abubakar|Usman|Mensah|Owusu|Boateng|Asante|Osei|Addo|Diallo|Traore|Keita|Ba|Ndiaye|Diop|Sow|Toure|Coulibaly|Sesay|Kamara'],
    east_african: ['Amani|Neema|Zawadi|Wanjiru|Nyambura|Achieng|Atieno|Halima|Hiwot|Selam|Tigist|Meron|Baraka|Juma|Jabari|Otieno|Kamau|Mwangi|Kipchoge|Tesfaye|Dawit|Abebe|Yonas|Abdi',
      'Mwangi|Kamau|Otieno|Odhiambo|Kariuki|Njoroge|Wanjiku|Mutua|Kiprop|Chebet|Mohamed|Hassan|Ali|Warsame|Tesfaye|Bekele|Gebre|Haile|Tadesse|Mengistu|Okello|Mugisha|Nkurunziza|Habimana'],
    southern_african: ['Thandiwe|Nomvula|Lerato|Palesa|Zanele|Naledi|Busisiwe|Kagiso|Sipho|Thabo|Themba|Bongani|Lwazi|Mandla|Tshepo|Tendai',
      'Dlamini|Nkosi|Ndlovu|Khumalo|Mokoena|Mahlangu|Zulu|Mabaso|Mthembu|Sithole|Moyo|Ncube|Banda|Phiri|van der Merwe|Botha'],
    polynesian: ['Aroha|Kiri|Mere|Ataahua|Leilani|Malia|Moana|Kailani|Nalani|Tane|Wiremu|Rangi|Nikau|Keoni|Makoa|Kai|Ikaika|Sione',
      'Ngata|Parata|Tipene|Walker|Kahale|Kealoha|Akana|Kahananui|Fonoti|Tuilagi|Faleolo|Tupou|Fifita|Taufa|Kamakau|Palakiko'],
  };
  const CUL_KEYS = Object.keys(CULTURES);
  const NAMES = {}; for (const k of CUL_KEYS) NAMES[k] = { first: L(CULTURES[k][0]), last: L(CULTURES[k][1]) };
  const ALL_FIRST = [...new Set(CUL_KEYS.flatMap(k => NAMES[k].first))], ALL_LAST = [...new Set(CUL_KEYS.flatMap(k => NAMES[k].last))];
  /* [country, ISO code, [cities]] */
  const GEO = [
    ['United States', 'US', 'Columbus|Cleveland|Cincinnati|Dayton|Toledo|Akron|New York|Los Angeles|Chicago|Houston|Phoenix|Philadelphia|San Antonio|San Diego|Dallas|Austin|Denver|Seattle|Portland|Boston|Atlanta|Nashville|Miami|Detroit|Pittsburgh|Minneapolis|Kansas City|Salt Lake City|Albuquerque|New Orleans|Honolulu|Anchorage|Raleigh|Indianapolis|Milwaukee|Omaha|Boise|Louisville|Richmond|Tucson'],
    ['Canada', 'CA', 'Toronto|Vancouver|Montreal|Calgary|Ottawa|Edmonton|Winnipeg|Halifax|Quebec City|Victoria|Saskatoon|Regina'], ['Mexico', 'MX', 'Mexico City|Guadalajara|Monterrey|Puebla|Merida|Oaxaca|Tijuana|Cancun|Leon'],
    ['Guatemala', 'GT', 'Guatemala City|Antigua|Quetzaltenango'], ['Costa Rica', 'CR', 'San Jose|Alajuela|Liberia'], ['Panama', 'PA', 'Panama City|Colon|David'], ['Cuba', 'CU', 'Havana|Santiago de Cuba|Camaguey'],
    ['Dominican Republic', 'DO', 'Santo Domingo|Santiago|Puerto Plata'], ['Jamaica', 'JM', 'Kingston|Montego Bay|Ocho Rios'], ['Puerto Rico', 'PR', 'San Juan|Ponce|Mayaguez'],
    ['Colombia', 'CO', 'Bogota|Medellin|Cali|Barranquilla|Cartagena'], ['Venezuela', 'VE', 'Caracas|Maracaibo|Valencia'], ['Ecuador', 'EC', 'Quito|Guayaquil|Cuenca'], ['Peru', 'PE', 'Lima|Arequipa|Cusco|Trujillo'],
    ['Bolivia', 'BO', 'La Paz|Santa Cruz|Cochabamba|Sucre'], ['Chile', 'CL', 'Santiago|Valparaiso|Concepcion|Antofagasta'], ['Argentina', 'AR', 'Buenos Aires|Cordoba|Rosario|Mendoza|Mar del Plata'],
    ['Uruguay', 'UY', 'Montevideo|Punta del Este|Salto'], ['Paraguay', 'PY', 'Asuncion|Ciudad del Este|Encarnacion'], ['Brazil', 'BR', 'Sao Paulo|Rio de Janeiro|Brasilia|Salvador|Fortaleza|Belo Horizonte|Manaus|Curitiba|Recife|Porto Alegre'],
    ['United Kingdom', 'GB', 'London|Manchester|Birmingham|Glasgow|Edinburgh|Liverpool|Bristol|Leeds|Cardiff|Belfast|Newcastle|Oxford|Cambridge'], ['Ireland', 'IE', 'Dublin|Cork|Galway|Limerick|Waterford'],
    ['France', 'FR', 'Paris|Lyon|Marseille|Toulouse|Nice|Nantes|Bordeaux|Lille|Strasbourg|Montpellier'], ['Belgium', 'BE', 'Brussels|Antwerp|Ghent|Bruges|Liege'], ['Netherlands', 'NL', 'Amsterdam|Rotterdam|Utrecht|The Hague|Eindhoven|Groningen'],
    ['Luxembourg', 'LU', 'Luxembourg|Esch-sur-Alzette'], ['Germany', 'DE', 'Berlin|Hamburg|Munich|Cologne|Frankfurt|Stuttgart|Dusseldorf|Leipzig|Dresden|Bremen|Nuremberg|Hanover'], ['Switzerland', 'CH', 'Zurich|Geneva|Basel|Bern|Lausanne|Lucerne'],
    ['Austria', 'AT', 'Vienna|Graz|Linz|Salzburg|Innsbruck'], ['Spain', 'ES', 'Madrid|Barcelona|Valencia|Seville|Bilbao|Malaga|Zaragoza|Granada|Palma'], ['Portugal', 'PT', 'Lisbon|Porto|Braga|Coimbra|Faro'],
    ['Italy', 'IT', 'Rome|Milan|Naples|Turin|Florence|Bologna|Venice|Palermo|Genoa|Verona'], ['Greece', 'GR', 'Athens|Thessaloniki|Patras|Heraklion'], ['Malta', 'MT', 'Valletta|Sliema|Birkirkara'],
    ['Denmark', 'DK', 'Copenhagen|Aarhus|Odense|Aalborg'], ['Norway', 'NO', 'Oslo|Bergen|Trondheim|Stavanger|Tromso'], ['Sweden', 'SE', 'Stockholm|Gothenburg|Malmo|Uppsala|Vasteras'], ['Finland', 'FI', 'Helsinki|Espoo|Tampere|Turku|Oulu'],
    ['Iceland', 'IS', 'Reykjavik|Akureyri'], ['Estonia', 'EE', 'Tallinn|Tartu'], ['Latvia', 'LV', 'Riga|Daugavpils'], ['Lithuania', 'LT', 'Vilnius|Kaunas|Klaipeda'], ['Poland', 'PL', 'Warsaw|Krakow|Lodz|Wroclaw|Poznan|Gdansk'],
    ['Czechia', 'CZ', 'Prague|Brno|Ostrava|Plzen'], ['Slovakia', 'SK', 'Bratislava|Kosice'], ['Hungary', 'HU', 'Budapest|Debrecen|Szeged'], ['Slovenia', 'SI', 'Ljubljana|Maribor'], ['Croatia', 'HR', 'Zagreb|Split|Rijeka|Dubrovnik'],
    ['Serbia', 'RS', 'Belgrade|Novi Sad|Nis'], ['Bosnia and Herzegovina', 'BA', 'Sarajevo|Mostar|Banja Luka'], ['Romania', 'RO', 'Bucharest|Cluj-Napoca|Timisoara|Iasi'], ['Bulgaria', 'BG', 'Sofia|Plovdiv|Varna'],
    ['Ukraine', 'UA', 'Kyiv|Kharkiv|Odesa|Lviv|Dnipro'], ['Moldova', 'MD', 'Chisinau|Balti'], ['Georgia', 'GE', 'Tbilisi|Batumi|Kutaisi'], ['Armenia', 'AM', 'Yerevan|Gyumri'], ['Turkey', 'TR', 'Istanbul|Ankara|Izmir|Bursa|Antalya'],
    ['Israel', 'IL', 'Jerusalem|Tel Aviv|Haifa|Beersheba'], ['Jordan', 'JO', 'Amman|Irbid|Aqaba'], ['Lebanon', 'LB', 'Beirut|Tripoli|Sidon'], ['Egypt', 'EG', 'Cairo|Alexandria|Giza|Luxor|Aswan'],
    ['Saudi Arabia', 'SA', 'Riyadh|Jeddah|Mecca|Medina|Dammam'], ['United Arab Emirates', 'AE', 'Dubai|Abu Dhabi|Sharjah'], ['Qatar', 'QA', 'Doha|Al Rayyan'], ['Oman', 'OM', 'Muscat|Salalah'], ['Iran', 'IR', 'Tehran|Isfahan|Shiraz|Tabriz|Mashhad'],
    ['Morocco', 'MA', 'Casablanca|Rabat|Marrakesh|Fes|Tangier'], ['Tunisia', 'TN', 'Tunis|Sfax|Sousse'], ['Algeria', 'DZ', 'Algiers|Oran|Constantine'], ['Senegal', 'SN', 'Dakar|Touba|Saint-Louis'],
    ['Ghana', 'GH', 'Accra|Kumasi|Tamale|Cape Coast'], ['Nigeria', 'NG', 'Lagos|Abuja|Kano|Ibadan|Port Harcourt|Enugu'], ['Cameroon', 'CM', 'Douala|Yaounde|Bamenda'], ['Ethiopia', 'ET', 'Addis Ababa|Dire Dawa|Gondar|Bahir Dar'],
    ['Kenya', 'KE', 'Nairobi|Mombasa|Kisumu|Nakuru|Eldoret'], ['Uganda', 'UG', 'Kampala|Entebbe|Gulu'], ['Tanzania', 'TZ', 'Dar es Salaam|Dodoma|Arusha|Zanzibar City'], ['Rwanda', 'RW', 'Kigali|Butare'],
    ['South Africa', 'ZA', 'Johannesburg|Cape Town|Durban|Pretoria|Port Elizabeth|Bloemfontein'], ['Botswana', 'BW', 'Gaborone|Francistown'], ['Zimbabwe', 'ZW', 'Harare|Bulawayo'], ['Zambia', 'ZM', 'Lusaka|Ndola'], ['Namibia', 'NA', 'Windhoek|Walvis Bay'],
    ['Madagascar', 'MG', 'Antananarivo|Toamasina'], ['India', 'IN', 'Mumbai|Delhi|Bengaluru|Hyderabad|Chennai|Kolkata|Pune|Ahmedabad|Jaipur|Kochi|Lucknow|Chandigarh'], ['Pakistan', 'PK', 'Karachi|Lahore|Islamabad|Faisalabad|Peshawar'],
    ['Bangladesh', 'BD', 'Dhaka|Chittagong|Khulna|Sylhet'], ['Sri Lanka', 'LK', 'Colombo|Kandy|Galle|Jaffna'], ['Nepal', 'NP', 'Kathmandu|Pokhara|Lalitpur'], ['China', 'CN', 'Beijing|Shanghai|Guangzhou|Shenzhen|Chengdu|Hangzhou|Wuhan|Xian|Nanjing|Chongqing|Suzhou|Kunming'],
    ['Hong Kong', 'HK', 'Hong Kong|Kowloon'], ['Taiwan', 'TW', 'Taipei|Kaohsiung|Taichung|Tainan'], ['Japan', 'JP', 'Tokyo|Osaka|Kyoto|Yokohama|Nagoya|Sapporo|Fukuoka|Kobe|Hiroshima|Sendai|Nara'], ['South Korea', 'KR', 'Seoul|Busan|Incheon|Daegu|Daejeon|Gwangju'],
    ['Mongolia', 'MN', 'Ulaanbaatar|Erdenet'], ['Kazakhstan', 'KZ', 'Almaty|Astana|Shymkent'], ['Uzbekistan', 'UZ', 'Tashkent|Samarkand|Bukhara'], ['Vietnam', 'VN', 'Hanoi|Ho Chi Minh City|Da Nang|Hue|Hai Phong'], ['Thailand', 'TH', 'Bangkok|Chiang Mai|Phuket|Pattaya|Khon Kaen'],
    ['Laos', 'LA', 'Vientiane|Luang Prabang'], ['Cambodia', 'KH', 'Phnom Penh|Siem Reap|Battambang'], ['Malaysia', 'MY', 'Kuala Lumpur|George Town|Johor Bahru|Kota Kinabalu|Ipoh'], ['Singapore', 'SG', 'Singapore'],
    ['Indonesia', 'ID', 'Jakarta|Surabaya|Bandung|Medan|Yogyakarta|Denpasar|Makassar'], ['Philippines', 'PH', 'Manila|Quezon City|Cebu City|Davao City|Baguio|Iloilo'], ['Australia', 'AU', 'Sydney|Melbourne|Brisbane|Perth|Adelaide|Canberra|Hobart|Darwin|Gold Coast'],
    ['New Zealand', 'NZ', 'Auckland|Wellington|Christchurch|Hamilton|Dunedin|Rotorua'], ['Fiji', 'FJ', 'Suva|Nadi|Lautoka'], ['Samoa', 'WS', 'Apia'], ['Tonga', 'TO', "Nuku'alofa"], ['Papua New Guinea', 'PG', 'Port Moresby|Lae'],
  ].map(([c, cc, cities]) => ({ c, cc, cities: L(cities) }));
  const ALL_CITIES = GEO.flatMap(g => g.cities.map(city => [city, g]));
  const W = {
    state: L('AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|DC'),
    street: L('Maple|Oak|Pine|Cedar|Elm|Main|High|Park|Lake|Hill|River|Sunset|Washington|Lincoln|Church|Mill|Spring|Meadow|Forest|Willow|Broad|Market|Center|Union|Ridge|Birch|Aspen|Chestnut|Walnut|Hickory|Magnolia|Dogwood|Juniper|Spruce|Sycamore|Poplar|Laurel|Holly|Ivy|Rose|Lilac|Orchard|Valley|Canyon|Prairie|Harbor|Bay|Beach|Ocean|Bridge|Station|College|School|Academy|Library|Garden|Grove|Highland|Lakeview|Riverside|Hillcrest|Fairview|Glenwood|Brookside|Woodland|Kingston|Franklin|Jefferson|Madison|Monroe|Adams|Jackson|Grant|Roosevelt|Kennedy|King|Queen|Victoria|Albert|Oxford|Cambridge|York|Windsor|Chelsea|Clifton|Ashford|Hamilton|Wellington|Lafayette|Liberty|Independence|Pioneer|Frontier|Summit|Vista|Sierra|Rainbow|Starlight|Moonlight|Sunrise|Cherry|Peach|Apple'),
    suffix: L('St|Ave|Rd|Blvd|Ln|Dr|Ct|Way|Pl|Terrace|Circle|Trail|Pkwy|Loop|Row|Square|Close|Crescent|Path|Run'),
    co1: L('Blue|Bright|Silver|Golden|Swift|Clever|Happy|Rapid|Green|North|Star|Pixel|Cloud|Quantum|Purple|Iron|Maple|Summit|Crystal|Lucky|Red|Orange|Coral|Teal|Indigo|Amber|Ruby|Jade|Onyx|Cobalt|South|East|West|Polar|Solar|Lunar|Stellar|Atomic|Cosmic|Nimble|Bold|Brave|Wise|Kind|Little|Big|Grand|Prime|Apex|Vertex|Nova|Orbit|Rocket|Comet|Falcon|Eagle|Fox|Otter|Panda|Tiger|Lion|Bear|Wolf|Owl|Hummingbird|Oak|Cedar|Willow|River|Ocean|Harbor|Canyon|Prairie|Mountain|Valley|Meadow|Spark|Bolt|Echo|Zen|Fresh|Urban|Rustic|Modern|Smart|Open|True|Clear|Pure|Wild'),
    co2: L('Labs|Works|Systems|Studio|Digital|Foods|Logistics|Learning|Robotics|Media|Health|Energy|Designs|Analytics|Games|Outfitters|Ventures|Bakery|Motors|Tech|Solutions|Partners|Group|Holdings|Industries|Interactive|Software|Networks|Dynamics|Innovations|Supply|Trading|Consulting|Bank|Insurance|Pharma|Biotech|Farms|Kitchen|Coffee|Cafe|Books|Press|Records|Pictures|Apparel|Footwear|Furniture|Hardware|Electric|Solar|Water|Air|Travel|Tours|Airlines|Rail|Freight|Builders|Construction|Architects|Realty|Properties|Clinic|Dental|Vision|Fitness|Sports|Toys|Crafts|Pets|Garden|Florist|Brewing|Creamery|Chocolates|Academy|Institute|Foundation|Collective|Cooperative|Exchange|Market|Mart|Depot|Wholesale|Imports|Exports|Shipping|Aerospace|Marine|Mining|Textiles|Ceramics'),
    coEnd: L(' Inc.| LLC| Co.| Ltd.| GmbH| S.A.| PLC| Pty Ltd| & Co.| Group'),
    job: L('Software Engineer|Teacher|Data Analyst|Product Manager|Designer|Nurse|Accountant|Sales Associate|Marketing Specialist|Electrician|Chef|Librarian|Mechanic|Pharmacist|Web Developer|IT Technician|Project Manager|HR Specialist|Graphic Designer|Customer Support Rep|Lab Technician|Photographer|Architect|Counselor|Welder|Barista|Video Editor|Security Analyst|Plumber|Writer|Frontend Developer|Backend Developer|Full-Stack Developer|Mobile Developer|DevOps Engineer|Site Reliability Engineer|Cloud Architect|Database Administrator|Network Engineer|Systems Administrator|Machine Learning Engineer|Data Scientist|Data Engineer|QA Engineer|UX Researcher|UX Designer|UI Designer|Technical Writer|Scrum Master|Engineering Manager|CTO|CEO|CFO|COO|Operations Manager|Office Manager|Executive Assistant|Receptionist|Recruiter|Payroll Specialist|Financial Analyst|Auditor|Bookkeeper|Tax Advisor|Investment Banker|Loan Officer|Insurance Agent|Real Estate Agent|Lawyer|Paralegal|Judge|Police Officer|Firefighter|Paramedic|Doctor|Surgeon|Dentist|Dental Hygienist|Veterinarian|Vet Tech|Physical Therapist|Occupational Therapist|Speech Therapist|Psychologist|Social Worker|Dietitian|Optometrist|Radiologist|Midwife|Caregiver|Principal|School Counselor|Teaching Assistant|Professor|Tutor|Coach|Personal Trainer|Musician|Actor|Animator|Illustrator|Game Designer|Game Developer|Journalist|Editor|Translator|Interpreter|Copywriter|Social Media Manager|Content Creator|Event Planner|Travel Agent|Pilot|Flight Attendant|Truck Driver|Delivery Driver|Warehouse Associate|Forklift Operator|Carpenter|Mason|Roofer|HVAC Technician|Landscaper|Farmer|Florist|Baker|Butcher|Line Cook|Server|Bartender|Cashier|Store Manager|Buyer|Merchandiser|Tailor|Hairstylist|Barber|Makeup Artist|Fashion Designer|Interior Designer|Civil Engineer|Mechanical Engineer|Electrical Engineer|Chemical Engineer|Biomedical Engineer|Environmental Scientist|Geologist|Biologist|Chemist|Physicist|Astronomer|Statistician|Economist|Urban Planner|Surveyor|Drafter|Machinist|Robotics Technician|Solar Installer|Wind Turbine Technician|Lineworker|Cybersecurity Analyst|Penetration Tester|Help Desk Technician'),
    jobLevel: L('Junior |Senior |Lead |Principal |Assistant |Associate |Chief |Head |'),
    dept: L('Engineering|Sales|Marketing|Support|Finance|HR|Operations|Design|Legal|Research|IT|Facilities|Product|Customer Success|Data|Security|Procurement|Logistics|Quality|Communications|Partnerships|Training|Compliance|Administration'),
    industry: L('Education|Retail|Health Care|Software|Food & Beverage|Manufacturing|Media|Finance|Insurance|Real Estate|Construction|Transportation|Energy|Agriculture|Tourism|Telecommunications|Automotive|Aerospace|Biotech|Entertainment|Fashion|Gaming|Logistics|Nonprofit|Government|Sports|Legal Services|Consulting|Hospitality|Mining'),
    adj: L('Ergonomic|Rustic|Sleek|Handmade|Smart|Cozy|Mighty|Tiny|Glowing|Vintage|Magic|Turbo|Eco|Deluxe|Classic|Portable|Wireless|Super|Silent|Bouncy|Fluffy|Shiny|Waterproof|Foldable|Electric|Compact|Heavy-Duty|Lightweight|Adjustable|Rechargeable|Modular|Solar|Retro|Modern|Minimal|Premium|Organic|Recycled|Pocket|Giant|Mini|Ultra|Pro|Travel|Kids|Outdoor|Indoor|Smart-Home|Noise-Cancelling|Heated|Insulated|Anti-Slip|Magnetic|Collapsible|Stackable|Reusable|Biodegradable|Hand-Painted|Artisan|Limited Edition'),
    mat: L('Wooden|Steel|Cotton|Bamboo|Plastic|Glass|Leather|Ceramic|Wool|Granite|Rubber|Paper|Carbon|Silk|Copper|Aluminum|Titanium|Linen|Denim|Marble|Oak|Walnut|Cork|Felt|Velvet|Silicone|Brass|Concrete|Acrylic|Recycled Plastic'),
    noun: L('Chair|Lamp|Backpack|Notebook|Keyboard|Mug|Headphones|Water Bottle|Sneakers|Hoodie|Desk|Pencil Case|Calculator|Speaker|Blanket|Clock|Skateboard|Telescope|Puzzle|Robot Kit|Drone|Guitar|Camera|Bicycle|Plant Pot|Table|Sofa|Bookshelf|Pillow|Rug|Mirror|Vase|Candle|Frame|Bowl|Plate|Spoon|Knife|Pan|Kettle|Toaster|Blender|Fan|Heater|Monitor|Mouse|Laptop Stand|Tablet Case|Phone Case|Charger|Cable|Power Bank|Router|Smartwatch|Fitness Tracker|Earbuds|Microphone|Webcam|Printer|Stapler|Ruler|Marker Set|Paint Set|Easel|Sketchbook|Journal|Planner|Calendar|Globe|Map|Compass|Tent|Sleeping Bag|Lantern|Hammock|Cooler|Thermos|Lunch Box|Umbrella|Raincoat|Scarf|Gloves|Hat|Socks|T-Shirt|Jacket|Sweater|Jeans|Shorts|Dress|Boots|Sandals|Watch|Bracelet|Necklace|Sunglasses|Wallet|Tote Bag|Suitcase|Yoga Mat|Dumbbell|Jump Rope|Soccer Ball|Basketball|Tennis Racket|Helmet|Kite|Board Game|Chess Set|Yo-Yo|Teddy Bear|Building Blocks'),
    color: L('red|orange|yellow|green|teal|blue|indigo|purple|pink|brown|black|white|gray|gold|silver|navy|maroon|olive|lime|coral|crimson|scarlet|tomato|salmon|peach|apricot|amber|mustard|lemon|cream|ivory|beige|tan|khaki|chocolate|caramel|copper|rust|bronze|mint|sage|emerald|jade|forest green|sea green|turquoise|aqua|cyan|sky blue|cobalt|sapphire|royal blue|periwinkle|lavender|lilac|violet|plum|magenta|fuchsia|rose|blush|charcoal|slate|ash|pearl|sand|stone'),
    lorem: L('lorem|ipsum|dolor|sit|amet|consectetur|adipiscing|elit|sed|do|eiusmod|tempor|incididunt|ut|labore|et|dolore|magna|aliqua|enim|ad|minim|veniam|quis|nostrud|exercitation|ullamco|laboris|nisi|aliquip|ex|ea|commodo|consequat|duis|aute|irure|in|reprehenderit|voluptate|velit|esse|cillum|fugiat|nulla|pariatur|excepteur|sint|occaecat|cupidatat|non|proident|sunt|culpa|qui|officia|deserunt|mollit|anim|id|est|laborum|vivamus|porta|lacus|nunc|felis|tortor|varius|quam|massa|mattis|rhoncus|vitae|ornare|semper|turpis|aenean|cursus|libero|purus|risus|viverra|sapien|metus|dictum|lectus|nibh|pharetra|blandit|feugiat|gravida|habitant|morbi|tristique|senectus|netus|malesuada|fames|egestas|integer|eget|aliquet|nec|ultrices|mauris|augue|neque|sodales|placerat|vestibulum|rutrum|tellus|pellentesque|suscipit|volutpat|facilisis|luctus|accumsan|lobortis|pulvinar|iaculis|congue|convallis|tincidunt|molestie|elementum|fermentum|praesent|curabitur|vulputate|sollicitudin|scelerisque|dapibus|euismod|hendrerit|interdum|ligula|maecenas|nullam|phasellus|posuere|primis|proin|quisque|sagittis|suspendisse|ullamcorper|venenatis|condimentum|cras|donec|erat|etiam|fringilla|imperdiet|justo|lacinia|leo|odio|orci|pretium|sem|tempus|ultricies|urna|vel|vehicula|vel|arcu|bibendum|commodo|diam|eros|faucibus|gravida'),
    domain: L('example.com|example.org|example.net|mail.example.com|school.example.edu|test.example|demo.example.org|inbox.example.net'),
    tld: L('com|org|net|io|dev|app|edu|co|info|example'),
    currency: L('USD|EUR|GBP|JPY|CAD|AUD|INR|MXN|BRL|CNY|KRW|CHF|SEK|NOK|DKK|PLN|ZAR|NGN|KES|EGP|TRY|AED|SAR|SGD|HKD|NZD|THB|IDR|PHP|VND|ARS|CLP|COP|PEN'),
    language: L('English|Spanish|Mandarin|Hindi|Arabic|Bengali|Portuguese|Russian|Japanese|Punjabi|German|Javanese|Korean|French|Telugu|Marathi|Turkish|Tamil|Vietnamese|Urdu|Italian|Thai|Gujarati|Persian|Polish|Ukrainian|Malay|Swahili|Yoruba|Hausa|Amharic|Somali|Zulu|Dutch|Greek|Hebrew|Swedish|Czech|Romanian|Hungarian|Tagalog|Maori|Hawaiian'),
    tz: L('America/New_York|America/Chicago|America/Denver|America/Los_Angeles|America/Anchorage|Pacific/Honolulu|America/Toronto|America/Mexico_City|America/Sao_Paulo|America/Buenos_Aires|America/Bogota|Europe/London|Europe/Dublin|Europe/Paris|Europe/Berlin|Europe/Madrid|Europe/Rome|Europe/Stockholm|Europe/Warsaw|Europe/Athens|Europe/Istanbul|Europe/Kyiv|Africa/Cairo|Africa/Lagos|Africa/Nairobi|Africa/Johannesburg|Asia/Dubai|Asia/Tehran|Asia/Karachi|Asia/Kolkata|Asia/Dhaka|Asia/Bangkok|Asia/Jakarta|Asia/Singapore|Asia/Shanghai|Asia/Hong_Kong|Asia/Seoul|Asia/Tokyo|Australia/Perth|Australia/Sydney|Pacific/Auckland|UTC'),
    fileExt: L('pdf|docx|xlsx|pptx|png|jpg|gif|svg|mp3|mp4|txt|csv|json|zip|html|css|js|py|md'),
    fileWord: L('report|notes|summary|photo|scan|invoice|budget|essay|project|homework|slides|draft|final|backup|data|chart|poster|resume|letter|recipe|schedule|roster|syllabus|worksheet|quiz'),
  };
  const mulberry = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rint = (R, lo, hi) => Math.floor(lo + R() * (hi - lo + 1));
  const digits = (R, n) => Array.from({ length: n }, () => rint(R, 0, 9)).join('');
  const luhn = body => { let s = 0; [...body].reverse().forEach((d, i) => { let v = +d; if (i % 2 === 0) { v *= 2; if (v > 9) v -= 9; } s += v; }); return (10 - s % 10) % 10; };
  const gs1ck = body => { let s = 0; [...body].reverse().forEach((d, i) => (s += +d * (i % 2 ? 1 : 3))); return (10 - s % 10) % 10; };
  /* ISO 13616 test IBANs: random bank/account parts, correct mod-97 check digits (they are NOT real accounts) */
  const IBAN_FMT = { DE: 'n8n10', GB: 'a4n6n8', FR: 'n5n5c11n2', ES: 'n4n4n2n10', IT: 'a1n5n5c12', NL: 'a4n10', BE: 'n3n7n2', AT: 'n5n11', CH: 'n5c12', IE: 'a4n6n8', PT: 'n4n4n11n2', PL: 'n8n16', SE: 'n3n17', NO: 'n4n6n1', DK: 'n4n10', FI: 'n6n8' };
  const ibanCheck = (cc, bban) => { const s = (bban + cc + '00').toUpperCase().replace(/[A-Z]/g, ch => String(ch.charCodeAt(0) - 55)); let r = 0; for (const ch of s) r = (r * 10 + +ch) % 97; return String(98 - r).padStart(2, '0'); };
  const makeIban = (R, cc) => {
    cc = (cc && IBAN_FMT[cc.toUpperCase()]) ? cc.toUpperCase() : pick(R, Object.keys(IBAN_FMT));
    const bban = IBAN_FMT[cc].match(/[nac]\d+/g).map(p => { const n = +p.slice(1); return Array.from({ length: n }, () => p[0] === 'n' ? rint(R, 0, 9) : p[0] === 'a' ? String.fromCharCode(65 + rint(R, 0, 25)) : (R() < 0.5 ? rint(R, 0, 9) : String.fromCharCode(65 + rint(R, 0, 25)))).join(''); }).join('');
    return cc + ibanCheck(cc, bban) + bban;
  };
  const culture = (R, row, a) => {
    const want = (a && a[0] || '').toLowerCase().replace(/[\s-]+/g, '_');
    if (want && want !== 'any' && want !== 'mixed') { const k = CUL_KEYS.find(c => c === want || c.startsWith(want)); if (k) return (row.__cul = k); }
    return row.__cul || (row.__cul = pick(R, CUL_KEYS));
  };
  const geo = (R, row, a) => {
    if (row.__geo) return row.__geo;
    const want = (a && a[0] || '').toLowerCase();
    const g = want ? GEO.find(x => x.cc.toLowerCase() === want || x.c.toLowerCase() === want) : null;
    if (g) return (row.__geo = [pick(R, g.cities), g]);
    return (row.__geo = pick(R, ALL_CITIES));
  };
  /* enum(a, b, c) or weighted enum(a:5, b:2, c:1) */
  const enumPick = (R, a) => {
    if (!a.length) return '';
    const parts = a.map(x => { const m = /^(.*?)\s*:\s*(\d+(?:\.\d+)?)$/.exec(x); return m ? [m[1], +m[2]] : [x, 1]; });
    const tot = parts.reduce((s, p) => s + p[1], 0); let r = R() * tot;
    for (const [v, w] of parts) { if ((r -= w) < 0) return v; }
    return parts[parts.length - 1][0];
  };
  const FIELD_TYPES = {
    id: { h: 'id(start)', f: (R, a, row, i) => (parseInt(a[0]) || 1) + i },
    uuid: { h: 'uuid', f: R => { const b = Array.from({ length: 16 }, () => Math.floor(R() * 256)); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128; const x = b.map(v => v.toString(16).padStart(2, '0')).join(''); return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}`; } },
    int: { h: 'int(min,max)', f: (R, a) => { const lo = +(a[0] ?? 0), hi = +(a[1] ?? 100); return Math.floor(lo + R() * (hi - lo + 1)); } },
    float: { h: 'float(min,max,decimals)', f: (R, a) => { const lo = +(a[0] ?? 0), hi = +(a[1] ?? 1), d = +(a[2] ?? 2); return +(lo + R() * (hi - lo)).toFixed(d); } },
    price: { h: 'price(min,max)', f: (R, a) => { const lo = +(a[0] ?? 1), hi = +(a[1] ?? 100); return +(Math.floor(lo + R() * (hi - lo)) + [0.99, 0.49, 0.0, 0.95, 0.25][Math.floor(R() * 5)]).toFixed(2); } },
    bool: { h: 'bool(chanceTrue)', f: (R, a) => R() < +(a[0] ?? 0.5) },
    /* a firstName / lastName after a fullName in the same row reuses that person's names once */
    firstName: { h: 'firstName(culture)', f: (R, a, row) => { if (row.__fullF) { row.__fullF = false; return row.__first; } return (row.__first = pick(R, NAMES[culture(R, row, a)].first)); } },
    lastName: { h: 'lastName(culture)', f: (R, a, row) => { if (row.__fullL) { row.__fullL = false; return row.__last; } return (row.__last = pick(R, NAMES[culture(R, row, a)].last)); } },
    fullName: { h: 'fullName(culture)', f: (R, a, row) => { const k = culture(R, row, a); if (!row.__first) { row.__first = pick(R, NAMES[k].first); row.__fullF = true; } if (!row.__last) { row.__last = pick(R, NAMES[k].last); row.__fullL = true; } return row.__first + ' ' + row.__last; } },
    email: { h: 'email', f: (R, a, row) => { const k = culture(R, row, a); const f = row.__first || pick(R, NAMES[k].first), l = row.__last || pick(R, NAMES[k].last); return `${slug(f)}${pick(R, ['.', '.', '_', ''])}${slug(l)}${R() < 0.3 ? Math.floor(R() * 99) : ''}@${pick(R, W.domain)}`; } },
    username: { h: 'username', f: (R, a, row) => `${slug(row.__first || pick(R, ALL_FIRST))}${['_', '.', ''][Math.floor(R() * 3)]}${slug(pick(R, [...W.color, ...W.street])).slice(0, 6)}${Math.floor(R() * 100)}` },
    password: { h: 'password(length)', f: (R, a) => { const n = Math.max(4, Math.min(64, +(a[0] ?? 12) || 12)); const sets = ['abcdefghijkmnopqrstuvwxyz', 'ABCDEFGHJKLMNPQRSTUVWXYZ', '23456789', '!@#$%&*?-_']; const c = Array.from({ length: n }, (_, i) => pick(R, [...sets[i < 4 ? i : rint(R, 0, 3)]])); for (let i = c.length - 1; i > 0; i--) { const j = rint(R, 0, i); [c[i], c[j]] = [c[j], c[i]]; } return c.join(''); } },
    phone: { h: 'phone', f: R => `(${200 + Math.floor(R() * 799)}) 555-01${String(Math.floor(R() * 100)).padStart(2, '0')}` },
    age: { h: 'age', f: R => 13 + Math.floor(R() * 68) },
    date: { h: 'date(from,to)', f: (R, a) => isoDate(R, a[0] || '2020-01-01', a[1] || '2026-12-31') },
    birthdate: { h: 'birthdate(minAge,maxAge)', f: (R, a) => { const now = Date.UTC(2026, 0, 1), lo = +(a[0] ?? 18), hi = +(a[1] ?? 80); return new Date(now - (lo + R() * (hi - lo)) * 365.25 * 864e5).toISOString().slice(0, 10); } },
    datetime: { h: 'datetime(from,to)', f: (R, a) => isoDate(R, a[0] || '2024-01-01', a[1] || '2026-12-31', true) },
    past: { h: 'past (last year)', f: R => new Date(today() - Math.floor(R() * 365 * 864e5)).toISOString().replace(/\.\d+Z$/, 'Z') },
    future: { h: 'future (next year)', f: R => new Date(today() + Math.floor(R() * 365 * 864e5)).toISOString().replace(/\.\d+Z$/, 'Z') },
    time: { h: 'time', f: R => `${String(Math.floor(R() * 24)).padStart(2, '0')}:${String(Math.floor(R() * 60)).padStart(2, '0')}` },
    street: { h: 'street', f: R => `${1 + Math.floor(R() * 9899)} ${pick(R, W.street)} ${pick(R, W.suffix)}` },
    city: { h: 'city(countryCode)', f: (R, a, row) => geo(R, row, a)[0] },
    state: { h: 'state (US)', f: R => pick(R, W.state) },
    zip: { h: 'zip', f: R => String(10000 + Math.floor(R() * 89999)) },
    country: { h: 'country', f: (R, a, row) => geo(R, row, a)[1].c },
    countryCode: { h: 'countryCode', f: (R, a, row) => geo(R, row, a)[1].cc },
    address: { h: 'address', f: (R, a, row) => `${1 + Math.floor(R() * 9899)} ${pick(R, W.street)} ${pick(R, W.suffix)}, ${geo(R, row, a)[0]}` },
    timezone: { h: 'timezone', f: R => pick(R, W.tz) },
    language: { h: 'language', f: R => pick(R, W.language) },
    lat: { h: 'lat', f: R => +(R() * 170 - 85).toFixed(5) },
    lng: { h: 'lng', f: R => +(R() * 360 - 180).toFixed(5) },
    company: { h: 'company', f: R => { const r = R(); const base = r < 0.15 ? `${pick(R, ALL_LAST)} & ${pick(R, ALL_LAST)}` : r < 0.3 ? `${pick(R, ALL_LAST)} ${pick(R, W.co2)}` : `${pick(R, W.co1)} ${pick(R, W.co2)}`; return base + (R() < 0.3 ? pick(R, W.coEnd) : ''); } },
    jobTitle: { h: 'jobTitle', f: R => (R() < 0.35 ? pick(R, W.jobLevel) : '') + pick(R, W.job) },
    department: { h: 'department', f: R => pick(R, W.dept) },
    industry: { h: 'industry', f: R => pick(R, W.industry) },
    product: { h: 'product', f: R => `${pick(R, W.adj)} ${pick(R, W.mat)} ${pick(R, W.noun)}` },
    isbn: { h: 'isbn (ISBN-13)', f: R => { const b = pick(R, ['978', '978', '979']) + digits(R, 9); const ck = gs1ck(b); return `${b.slice(0, 3)}-${b.slice(3, 4)}-${b.slice(4, 8)}-${b.slice(8)}-${ck}`; } },
    isbn10: { h: 'isbn10', f: R => { const b = digits(R, 9); const s = [...b].reduce((t, d, i) => t + (10 - i) * +d, 0); const c = (11 - s % 11) % 11; return `${b.slice(0, 1)}-${b.slice(1, 5)}-${b.slice(5)}-${c === 10 ? 'X' : c}`; } },
    ean13: { h: 'ean13 (barcode number)', f: R => { const b = digits(R, 12); return b + gs1ck(b); } },
    iban: { h: 'iban(countryCode) test', f: (R, a) => makeIban(R, a[0]) },
    cardNumber: { h: 'cardNumber (test, Luhn-valid)', f: R => { const b = pick(R, ['4000', '4242', '5555', '5105', '3782']) + digits(R, 11); return b + luhn(b); } },
    sku: { h: 'sku', f: R => `${String.fromCharCode(65 + Math.floor(R() * 26), 65 + Math.floor(R() * 26))}-${1000 + Math.floor(R() * 8999)}` },
    color: { h: 'color', f: R => pick(R, W.color) },
    hexColor: { h: 'hexColor', f: R => '#' + Math.floor(R() * 0xffffff).toString(16).padStart(6, '0') },
    rgb: { h: 'rgb', f: R => `rgb(${rint(R, 0, 255)}, ${rint(R, 0, 255)}, ${rint(R, 0, 255)})` },
    hsl: { h: 'hsl', f: R => `hsl(${rint(R, 0, 359)}, ${rint(R, 20, 100)}%, ${rint(R, 15, 85)}%)` },
    url: { h: 'url', f: R => `https://www.${slug(pick(R, W.co1))}${slug(pick(R, W.co2))}.example.${pick(R, ['com', 'org', 'net'])}` },
    ipv4: { h: 'ipv4(private|test|any)', f: (R, a) => { const k = (a[0] || 'private').toLowerCase(); if (k === 'test' || k === 'doc') return `${pick(R, ['192.0.2', '198.51.100', '203.0.113'])}.${rint(R, 1, 254)}`; if (k === 'any' || k === 'public') return [rint(R, 1, 223), rint(R, 0, 255), rint(R, 0, 255), rint(R, 1, 254)].join('.'); const r = R(); return r < 0.5 ? `10.${rint(R, 0, 255)}.${rint(R, 0, 255)}.${rint(R, 1, 254)}` : r < 0.8 ? `192.168.${rint(R, 0, 255)}.${rint(R, 1, 254)}` : `172.${rint(R, 16, 31)}.${rint(R, 0, 255)}.${rint(R, 1, 254)}`; } },
    domain: { h: 'domain', f: R => `${slug(pick(R, W.co1))}${slug(pick(R, W.co2))}.${pick(R, W.tld)}` },
    fileName: { h: 'fileName', f: R => `${pick(R, W.fileWord)}${pick(R, ['-', '_', ''])}${pick(R, ['', 'v2', 'final', String(rint(R, 1, 99)), '2026'])}.${pick(R, W.fileExt)}`.replace(/[-_]\./, '.') },
    ipv6: { h: 'ipv6', f: R => '2001:db8:' + Array.from({ length: 6 }, () => Math.floor(R() * 65536).toString(16)).join(':') },
    mac: { h: 'mac', f: R => Array.from({ length: 6 }, (_, i) => (i === 0 ? (Math.floor(R() * 256) & 0xfe) | 2 : Math.floor(R() * 256)).toString(16).padStart(2, '0')).join(':') },
    word: { h: 'word', f: R => pick(R, W.lorem) },
    words: { h: 'words(count)', f: (R, a) => Array.from({ length: +(a[0] ?? 3) }, () => pick(R, W.lorem)).join(' ') },
    sentence: { h: 'sentence', f: R => sentence(R) },
    paragraph: { h: 'paragraph', f: R => Array.from({ length: 3 + Math.floor(R() * 3) }, () => sentence(R)).join(' ') },
    enum: { h: 'enum(a,b,c) or enum(a:5,b:1)', f: (R, a) => enumPick(R, a) },
    weighted: { h: 'weighted(yes:9,no:1)', f: (R, a) => enumPick(R, a) },
    rating: { h: 'rating (1–5)', f: R => 1 + Math.floor(Math.pow(R(), 0.6) * 5) },
    currency: { h: 'currency', f: R => pick(R, W.currency) },
    const: { h: 'const(value)', f: (R, a) => a.join(',') },
    null: { h: 'null', f: () => null },
  };
  const pick = (R, a) => a[Math.floor(R() * a.length)];
  const today = () => { const d = new Date(); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
  const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const sentence = R => { const n = 6 + Math.floor(R() * 9); const w = Array.from({ length: n }, () => pick(R, W.lorem)); w[0] = w[0][0].toUpperCase() + w[0].slice(1); return w.join(' ') + '.'; };
  const isoDate = (R, a, b, withTime) => { const t0 = Date.parse(a), t1 = Date.parse(b); const t = new Date((isNaN(t0) ? 0 : t0) + R() * ((isNaN(t1) ? Date.now() : t1) - (isNaN(t0) ? 0 : t0))); return withTime ? t.toISOString().replace(/\.\d+Z$/, 'Z') : t.toISOString().slice(0, 10); };
  const PRESETS = {
    users: ['users', 'id: id\nfirstName: firstName\nlastName: lastName\nemail: email\nusername: username\nage: int(13, 80)\ncity: city\ncountry: country\nisActive: bool(0.8)\ncreatedAt: past'],
    students: ['students', 'id: id(1001)\nfirstName: firstName\nlastName: lastName\ngrade: int(9, 12)\ngpa: float(1.8, 4.0, 2)\nhomeroom: enum(101, 102, 103, 204, 205)\nclub: enum(Robotics, Art, Chess, Drama, Band, None)\nemail: email'],
    orders: ['orders', 'orderId: id(5001)\ncustomer: fullName\nemail: email\nproduct: product\nquantity: int(1, 5)\nprice: price(5, 200)\nstatus: enum(delivered:6, shipped:3, paid:2, pending:2, cancelled:1)\norderedAt: datetime(2026-01-01, 2026-12-01)'],
    products: ['products', 'id: id\nsku: sku\nname: product\ncategory: enum(Books, Toys, Electronics, Clothing, Garden, Sports)\nprice: price(2, 500)\ninStock: bool(0.75)\nrating: rating\ncolor: color'],
    employees: ['employees', 'id: id\nname: fullName\njobTitle: jobTitle\ndepartment: department\nemail: email\nphone: phone\nsalary: int(32000, 160000)\nhireDate: date(2012-01-01, 2026-11-30)\nremote: bool(0.4)'],
    companies: ['companies', 'id: id\nname: company\nindustry: enum(Education, Retail, Health, Software, Food, Manufacturing, Media)\ncity: city\ncountry: country\nemployees: int(5, 5000)\nwebsite: url\nfounded: int(1950, 2025)'],
    transactions: ['transactions', 'id: uuid\naccount: int(100000, 999999)\namount: float(-500, 2500, 2)\ncurrency: currency\nmerchant: company\ncategory: enum(Groceries, Rent, Travel, Dining, Salary, Utilities, Fun)\ntimestamp: datetime(2026-01-01, 2026-12-01)'],
    posts: ['posts', 'id: id\ntitle: sentence\nauthor: fullName\nbody: paragraph\ntags: words(3)\nviews: int(0, 100000)\npublished: bool(0.85)\npublishedAt: past'],
    library: ['books', 'id: id\nisbn: isbn\ntitle: sentence\nauthor: fullName\npublisher: company\nlanguage: language\npages: int(48, 900)\nprice: price(5, 60)\navailable: weighted(yes:8, no:2)'],
    bank: ['accounts', 'id: uuid\nholder: fullName\niban: iban\ncountry: country\ncurrency: currency\nbalance: float(0, 25000, 2)\ncard: cardNumber\nopened: date(2010-01-01, 2026-11-30)'],
    network: ['devices', 'id: id\nhost: domain\nip: ipv4\nipv6: ipv6\nmac: mac\nowner: fullName\nlocation: city\ntimezone: timezone\nstatus: enum(online:7, offline:2, maintenance:1)'],
    world: ['people', 'id: id\nname: fullName\nbirthdate: birthdate(16, 70)\ncity: city\ncountry: country\ncountryCode: countryCode\nlanguage: language\njob: jobTitle\nfavoriteColor: color'],
    nested: ['people', 'id: id\nname: fullName\ncontact.email: email\ncontact.phone: phone\naddress.street: street\naddress.city: city\naddress.country: country\nlocation.lat: lat\nlocation.lng: lng'],
  };
  const parseSchema = text => text.split('\n').map(l => l.replace(/#.*$/, '').trim()).filter(Boolean).map(l => {
    const m = l.match(/^([^:]+):\s*([A-Za-z][A-Za-z0-9]*)\s*(?:\((.*)\))?\s*$/);
    if (!m) throw new Error(`Can't read "${l}". Write it as  name: type  or  name: type(args)`);
    const type = Object.keys(FIELD_TYPES).find(k => k.toLowerCase() === m[2].toLowerCase());
    if (!type) throw new Error(`Unknown type "${m[2]}" (in "${l}"). See the list of types below.`);
    return { name: m[1].trim(), type, args: m[3] ? m[3].split(',').map(s => s.trim()) : [] };
  });
  D.mockRows = (schema, n, seed) => {
    const R = mulberry(seed); const rows = [];
    for (let i = 0; i < n; i++) { const row = {}; const out = {}; for (const f of schema) out[f.name] = FIELD_TYPES[f.type].f(R, f.args, row, i); rows.push(out); }
    return rows;
  };
  D.mockTool = async (root, h, opts) => {
    await D.part('fmt');
    const presetSel = h.select(Object.keys(PRESETS).map(k => [k, k[0].toUpperCase() + k.slice(1)]), opts.mode === 'csv' ? 'students' : 'users');
    const schema = D.editor({ rows: 10 }); schema.value = PRESETS[presetSel.value][1];
    const count = h.num({ value: opts.mode === 'any' ? 10 : 25, min: 1, max: 100000, style: 'max-width:110px' });
    const fmts = opts.mode === 'json' ? [['json', 'JSON (pretty)'], ['jsonc', 'JSON (compact)'], ['ndjson', 'NDJSON (one per line)']] : opts.mode === 'csv' ? [['csv', 'CSV (comma)'], ['tsv', 'TSV (tab)'], ['csvsemi', 'CSV (semicolon)']] : [['json', 'JSON'], ['csv', 'CSV'], ['sql', 'SQL INSERT'], ['ts', 'TypeScript'], ['ndjson', 'NDJSON'], ['tsv', 'TSV']];
    const fmt = h.select(fmts, fmts[0][0]);
    const seed = h.input({ placeholder: 'random', style: 'max-width:120px' });
    const table = h.input({ value: PRESETS[presetSel.value][0], style: 'max-width:150px' });
    const out = el('pre', { class: 'mm-out dv-code dv-hl' }); const msg = el('div'); let text = '', ext = 'json';
    const gen = () => {
      msg.innerHTML = '';
      try {
        const sch = parseSchema(schema.value); if (!sch.length) throw new Error('Add at least one field.');
        const n = Math.max(1, Math.min(100000, +count.value || 1));
        const s = seed.value.trim() ? [...seed.value].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7) : (Math.random() * 2 ** 31) | 0;
        const rows = D.mockRows(sch, n, s);
        const f = fmt.value; let lang = 'json';
        const flatRows = () => rows.map(r => Object.values(r));
        const cols = sch.map(x => x.name);
        const csvCell = (v, d) => { const t = v === null ? '' : String(v); return t.includes(d) || /["\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
        if (f === 'json' || f === 'jsonc' || f === 'ndjson' || f === 'ts') {
          const nested = rows.map(r => D.unflatten(r, '.', false));
          if (f === 'ndjson') text = nested.map(r => JSON.stringify(r)).join('\n');
          else if (f === 'ts') { const name = D.pascal(table.value.replace(/s$/, '') || 'Item'); text = D.jsonToTs(nested, { root: name, export: true }).replace(new RegExp(`export type ${name}Type = ${name}\\[\\];\\n*|export type \\w+ = ${name}\\[\\];\\n*`), '') + `\n\nexport const ${table.value.replace(/\W/g, '') || 'items'}: ${name}[] = ${JSON.stringify(nested, null, 2)};\n`; lang = 'ts'; }
          else text = JSON.stringify(nested, null, f === 'jsonc' ? 0 : 2);
          ext = f === 'ts' ? 'ts' : f === 'ndjson' ? 'ndjson' : 'json';
        } else if (f === 'sql') {
          const r = D.buildSql(cols, flatRows(), { table: table.value || 'mock_data', dialect: 'postgres', batch: 100, create: true, emptyNull: true, quote: 'auto', pk: cols.find(c => /^(id|orderId)$/i.test(c)) || '' });
          text = r.sql; lang = 'sql'; ext = 'sql';
        } else { const d = f === 'tsv' ? '\t' : f === 'csvsemi' ? ';' : ','; text = [cols.map(c => csvCell(c, d)).join(d), ...flatRows().map(r => r.map(v => csvCell(v, d)).join(d))].join('\n'); lang = 'plain'; ext = f === 'tsv' ? 'tsv' : 'csv'; }
        if (text.length > 400000) out.textContent = text.slice(0, 400000) + '\n… (preview cut; Copy or Download gets everything)';
        else out.innerHTML = lang === 'plain' ? h.esc(text) : D.highlight(text, lang);
        msg.append(h.stats([['Rows', n.toLocaleString()], ['Fields', sch.length], ['Size', h.fmtBytes(enc.encode(text).length)], ['Seed', seed.value.trim() || 'random']]));
      } catch (e) { text = ''; out.textContent = ''; msg.append(h.note('⚠️ ' + e.message, 'err')); }
    };
    presetSel.onchange = () => { schema.value = PRESETS[presetSel.value][1]; table.value = PRESETS[presetSel.value][0]; gen(); };
    schema.oninput = h.debounce(gen, 300); [count, seed, table].forEach(x => (x.oninput = h.debounce(gen, 250))); fmt.onchange = gen;
    const typesHelp = el('details', { class: 'dv-help' }, el('summary', null, '🧰 Field types you can use'), el('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;margin-top:8px' }, Object.values(FIELD_TYPES).map(t => el('code', { class: 'dv-inline' }, t.h))),
      el('p', { class: 'mm-muted' }, 'One field per line as  name: type  — e.g.  score: int(0, 100)  or  status: enum(open, closed). Add weights with enum(open:3, closed:1). Use dots like address.city to nest objects in JSON. A city, country and countryCode in one row always match.'),
      el('p', { class: 'mm-muted' }, 'Names come from ' + CUL_KEYS.length + ' name traditions; first and last names in a row match. Pick one with firstName(japanese), fullName(west_african) and so on: ' + CUL_KEYS.join(', ') + '. IBAN, card and ISBN numbers have valid check digits but are made up: use them for testing only.'));
    root.append(h.card(h.row(h.field('Start from', presetSel), h.field('How many rows', count), h.field('Format', fmt), h.field(opts.mode === 'any' ? 'Table / type name' : 'Name', table), h.field('Seed (same seed = same data)', seed))),
      h.grid(el('div', { class: 'mm-toolbody' }, h.field('Schema', schema), typesHelp), el('div', { class: 'mm-toolbody' }, h.row(h.btn('🎲 Generate again', gen, 'primary'), h.copyBtn(() => text, '📋 Copy'), h.downloadBtn(() => text || null, () => (table.value || 'mock-data') + '.' + ext, '💾 Download')), msg, out)),
      h.note('All data is made up on your device from built-in word lists: names, emails (@example.com), phone numbers (555-01xx) and addresses are fictional.'));
    if (opts.mode === 'json' || opts.mode === 'csv') table.parentNode.hidden = opts.mode === 'json' ? false : true;
    gen();
  };
})();
