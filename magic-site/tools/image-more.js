/* Image tools, "more" part: metadata, palettes, layouts (split/combine/contact/sprites), icons,
 * placeholders, Base64, ASCII art and color-blindness preview. Loaded on demand by image.js. */
(function () {
  'use strict';
  const I = window.MMIMG, h = I.h, el = h.el, clamp = I.clamp;

  /* ================= EXIF / metadata parsing ================= */
  const TAGS = { 0x010E: 'Description', 0x010F: 'Camera make', 0x0110: 'Camera model', 0x0112: 'Orientation', 0x011A: 'X resolution', 0x011B: 'Y resolution', 0x0128: 'Resolution unit', 0x0131: 'Software', 0x0132: 'Modified', 0x013B: 'Artist', 0x8298: 'Copyright',
    0x829A: 'Exposure time', 0x829D: 'F-number', 0x8822: 'Exposure program', 0x8827: 'ISO', 0x9000: 'EXIF version', 0x9003: 'Date taken', 0x9004: 'Date digitized', 0x9010: 'Time zone', 0x9011: 'Time zone (taken)', 0x9201: 'Shutter speed (APEX)', 0x9202: 'Aperture (APEX)', 0x9204: 'Exposure bias', 0x9205: 'Max aperture', 0x9207: 'Metering mode', 0x9209: 'Flash', 0x920A: 'Focal length', 0x9286: 'User comment', 0x927C: 'Maker note',
    0xA001: 'Color space', 0xA002: 'Pixel width', 0xA003: 'Pixel height', 0xA402: 'Exposure mode', 0xA403: 'White balance', 0xA404: 'Digital zoom', 0xA405: 'Focal length (35mm)', 0xA406: 'Scene type', 0xA420: 'Unique image ID', 0xA430: 'Owner name', 0xA431: 'Body serial number', 0xA432: 'Lens info', 0xA433: 'Lens make', 0xA434: 'Lens model', 0xA435: 'Lens serial number', 0x9290: 'Subsec time', 0x9291: 'Subsec (taken)' };
  const GTAGS = { 0: 'GPS version', 1: 'Latitude ref', 2: 'Latitude', 3: 'Longitude ref', 4: 'Longitude', 5: 'Altitude ref', 6: 'Altitude', 7: 'GPS time (UTC)', 12: 'Speed unit', 13: 'Speed', 16: 'Direction ref', 17: 'Direction', 18: 'Map datum', 29: 'GPS date' };
  const TSIZE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8 };
  const parseTIFF = (u, start) => {
    const v = new DataView(u.buffer, u.byteOffset, u.byteLength);
    const le = v.getUint16(start) === 0x4949;
    const u16 = o => v.getUint16(start + o, le), u32 = o => v.getUint32(start + o, le), i32 = o => v.getInt32(start + o, le);
    const out = { ifd0: {}, exif: {}, gps: {}, thumb: null };
    const val = (type, cnt, off) => {
      if (start + off + (TSIZE[type] || 1) * cnt > u.length) return null;
      if (type === 2) { let s = ''; for (let i = 0; i < cnt; i++) { const c = u[start + off + i]; if (!c) break; s += String.fromCharCode(c); } return s.trim(); }
      const arr = [];
      for (let i = 0; i < Math.min(cnt, 64); i++) {
        const o = off + i * (TSIZE[type] || 1);
        if (type === 3) arr.push(u16(o)); else if (type === 4) arr.push(u32(o)); else if (type === 9) arr.push(i32(o));
        else if (type === 5) { const d = u32(o + 4); arr.push(d ? u32(o) / d : 0); } else if (type === 10) { const d = i32(o + 4); arr.push(d ? i32(o) / d : 0); }
        else arr.push(u[start + o]);
      }
      if (type === 7 && cnt <= 64) { const s = arr.map(c => c >= 32 && c < 127 ? String.fromCharCode(c) : '').join('').trim(); return s || arr; }
      if (type === 7) return `(${cnt} bytes)`;
      return arr.length === 1 ? arr[0] : arr;
    };
    const ifd = (off, dict, bag, depth = 0) => {
      if (!off || start + off + 2 > u.length || depth > 3) return 0;
      const n = u16(off);
      for (let i = 0; i < n && i < 400; i++) {
        const e = off + 2 + i * 12; if (start + e + 12 > u.length) break;
        const tag = u16(e), type = u16(e + 2), cnt = u32(e + 4), size = (TSIZE[type] || 1) * cnt, vo = size > 4 ? u32(e + 8) : e + 8;
        if (tag === 0x8769 && dict === TAGS) { ifd(u32(e + 8), TAGS, out.exif, depth + 1); continue; }
        if (tag === 0x8825 && dict === TAGS) { ifd(u32(e + 8), GTAGS, out.gps, depth + 1); continue; }
        if (tag === 0xA005) continue;
        const name = dict[tag] || ('Tag 0x' + tag.toString(16).padStart(4, '0'));
        try { const x = val(type, cnt, vo); if (x != null) bag[name] = x; } catch { }
      }
      return start + off + 2 + n * 12 + 4 <= u.length ? u32(off + 2 + n * 12) : 0;
    };
    const next = ifd(u32(4), TAGS, out.ifd0);
    if (next) { const t = {}; ifd(next, { 0x0201: 'off', 0x0202: 'len' }, t); if (t.off && t.len && start + t.off + t.len <= u.length) out.thumb = u.slice(start + t.off, start + t.off + t.len); }
    return out;
  };
  /** scan a file's bytes for every kind of metadata we know */
  I.scanMeta = async (file) => {
    const u = new Uint8Array(await file.arrayBuffer()), R = { kind: '?', exif: null, xmp: null, iptc: false, icc: false, text: {}, comment: null, dpi: null, jfif: false };
    const str = (a, b) => String.fromCharCode(...u.subarray(a, b));
    if (u[0] === 0xFF && u[1] === 0xD8) {
      R.kind = 'JPEG'; let i = 2;
      while (i + 4 < u.length) {
        if (u[i] !== 0xFF) break; const m = u[i + 1]; if (m === 0xFF) { i++; continue; }
        if (m === 0xDA || m === 0xD9) break; if (m >= 0xD0 && m <= 0xD7) { i += 2; continue; }
        const len = (u[i + 2] << 8) | u[i + 3], s = i + 4;
        if (m === 0xE0 && str(s, s + 4) === 'JFIF') { R.jfif = true; const unit = u[s + 7], xd = (u[s + 8] << 8) | u[s + 9]; if (unit === 1) R.dpi = xd; else if (unit === 2) R.dpi = Math.round(xd * 2.54); }
        if (m === 0xE1 && str(s, s + 4) === 'Exif') { try { R.exif = parseTIFF(u, s + 6); } catch { } }
        if (m === 0xE1 && str(s, s + 28) === 'http://ns.adobe.com/xap/1.0/') R.xmp = new TextDecoder().decode(u.subarray(s + 29, s + len - 2));
        if (m === 0xED) R.iptc = true; if (m === 0xE2 && str(s, s + 11) === 'ICC_PROFILE') R.icc = true;
        if (m === 0xFE) R.comment = new TextDecoder().decode(u.subarray(s, s + len - 2));
        i += 2 + len;
      }
    } else if (u[0] === 0x89 && str(1, 4) === 'PNG') {
      R.kind = 'PNG'; let i = 8; const v = new DataView(u.buffer);
      while (i + 8 <= u.length) {
        const len = v.getUint32(i), t = str(i + 4, i + 8), d = u.subarray(i + 8, i + 8 + len);
        if (t === 'eXIf') { try { R.exif = parseTIFF(d, 0); } catch { } }
        if (t === 'iCCP') R.icc = true;
        if (t === 'pHYs' && d[8] === 1) R.dpi = Math.round(new DataView(d.buffer, d.byteOffset).getUint32(0) * 0.0254);
        if (t === 'tEXt') { const z = d.indexOf(0); R.text[new TextDecoder('latin1').decode(d.subarray(0, z))] = new TextDecoder('latin1').decode(d.subarray(z + 1)); }
        if (t === 'iTXt') { const z = d.indexOf(0), key = new TextDecoder().decode(d.subarray(0, z)), comp = d[z + 1]; let p = z + 3; p = d.indexOf(0, p) + 1; p = d.indexOf(0, p) + 1; const body = d.subarray(p); if (!comp) { const txt = new TextDecoder().decode(body); if (key === 'XML:com.adobe.xmp') R.xmp = txt; else R.text[key] = txt; } else R.text[key] = '(compressed text)'; }
        if (t === 'zTXt') { const z = d.indexOf(0), key = new TextDecoder('latin1').decode(d.subarray(0, z)); try { const ds = new Blob([d.subarray(z + 2)]).stream().pipeThrough(new DecompressionStream('deflate')); R.text[key] = await new Response(ds).text(); } catch { R.text[key] = '(compressed text)'; } }
        if (t === 'IEND') break; i += 12 + len;
      }
    } else if (str(0, 4) === 'RIFF' && str(8, 12) === 'WEBP') {
      R.kind = 'WebP'; let i = 12; const v = new DataView(u.buffer);
      while (i + 8 <= u.length) {
        const t = str(i, i + 4), len = v.getUint32(i + 4, true), d = u.subarray(i + 8, i + 8 + len);
        if (t === 'EXIF') { const off = str(i + 8, i + 12) === 'Exif' ? 6 : 0; try { R.exif = parseTIFF(d, off); } catch { } }
        if (t === 'XMP ') R.xmp = new TextDecoder().decode(d); if (t === 'ICCP') R.icc = true;
        i += 8 + len + (len & 1);
      }
    } else if (str(0, 3) === 'GIF') R.kind = 'GIF';
    else if (str(4, 8) === 'ftyp') { R.kind = /avif/.test(str(8, 12)) ? 'AVIF' : 'HEIC'; const at = findExifInBox(u); if (at > 0) { try { R.exif = parseTIFF(u, at); } catch { } } }
    else if (str(0, 2) === 'BM') R.kind = 'BMP';
    return R;
  };
  // HEIC/AVIF: find the "Exif\0\0" header then the TIFF start (best effort)
  const findExifInBox = u => { for (let i = 0; i < Math.min(u.length - 10, 4e6); i++) if (u[i] === 0x45 && u[i + 1] === 0x78 && u[i + 2] === 0x69 && u[i + 3] === 0x66 && u[i + 4] === 0 && u[i + 5] === 0 && (u[i + 6] === 0x4D || u[i + 6] === 0x49)) return i + 6; return -1; };
  const dms = (v, ref) => { if (!Array.isArray(v)) return null; const d = v[0] + v[1] / 60 + (v[2] || 0) / 3600; return /[SW]/.test(ref || '') ? -d : d; };
  I.gpsOf = R => { const g = R.exif && R.exif.gps; if (!g || !g.Latitude) return null; const lat = dms(g.Latitude, g['Latitude ref']), lon = dms(g.Longitude, g['Longitude ref']); if (lat == null || lon == null || (!lat && !lon)) return null; return { lat, lon, alt: typeof g.Altitude === 'number' ? g.Altitude * (g['Altitude ref'] === 1 ? -1 : 1) : null }; };
  const ORIENT = ['', 'Normal', 'Mirrored', 'Rotated 180°', 'Flipped vertically', 'Mirrored + rotated 90° left', 'Rotated 90° right', 'Mirrored + rotated 90° right', 'Rotated 90° left'];
  const fmtExp = t => typeof t !== 'number' ? t : t >= 1 ? t + ' s' : '1/' + Math.round(1 / t) + ' s';

  I.def('image-metadata', root => {
    const out = el('div', { class: 'mmi-col' });
    const drop = h.drop({ accept: 'image/*,.heic,.heif', multiple: true, label: 'Drop photos to inspect', onFiles: fs => h.busy(null, async () => { out.innerHTML = ''; for (const f of fs) out.append(await inspect(f)); }) });
    const inspect = async f => {
      const R = await I.scanMeta(f); let dims = '-', thumb = null, mp = '-', ratio = '-';
      try { const s = await I.load(f); dims = `${s.w} × ${s.h}`; mp = (s.w * s.h / 1e6).toFixed(2) + ' MP'; ratio = I.ratio(s.w, s.h); thumb = I.fit(s.canvas, 260); } catch { }
      const E = R.exif ? Object.assign({}, R.exif.ifd0, R.exif.exif) : {}, gps = I.gpsOf(R);
      const nice = [];
      const add = (k, v) => { if (v != null && v !== '' && !(Array.isArray(v) && !v.length)) nice.push([k, v]); };
      add('Camera', [E['Camera make'], E['Camera model']].filter(Boolean).join(' ')); add('Lens', E['Lens model']); add('Date taken', E['Date taken'] || E['Modified']);
      add('Exposure', E['Exposure time'] != null ? fmtExp(E['Exposure time']) : null); add('Aperture', E['F-number'] ? 'f/' + (+E['F-number']).toFixed(1) : null); add('ISO', E.ISO);
      add('Focal length', E['Focal length'] ? (+E['Focal length']).toFixed(1) + ' mm' + (E['Focal length (35mm)'] ? ` (${E['Focal length (35mm)']} mm equiv.)` : '') : null);
      add('Flash', E.Flash != null ? ((E.Flash & 1) ? 'Fired' : 'Did not fire') : null); add('Orientation', E.Orientation ? ORIENT[E.Orientation] || E.Orientation : null);
      add('Software', E.Software); add('Artist', E.Artist); add('Copyright', E.Copyright); add('Owner', E['Owner name']); add('Serial number', E['Body serial number']);
      const gpsNode = gps ? el('span', null, `${gps.lat.toFixed(6)}, ${gps.lon.toFixed(6)}${gps.alt != null ? ` · ${Math.round(gps.alt)} m` : ''} `, el('a', { href: `https://www.openstreetmap.org/?mlat=${gps.lat.toFixed(6)}&mlon=${gps.lon.toFixed(6)}#map=16/${gps.lat.toFixed(5)}/${gps.lon.toFixed(5)}`, target: '_blank', rel: 'noopener' }, 'open map ↗')) : null;
      const warn = gps ? h.note('📍 This photo contains GPS location. Anyone you send it to can see where it was taken. Use Remove Metadata before sharing.', 'warn')
        : (R.exif || R.xmp || R.iptc) ? h.note('ℹ️ This image carries hidden metadata (no GPS found).') : h.note('✅ No EXIF, XMP or IPTC metadata found.', 'ok');
      const raw = [];
      if (R.exif) for (const [grp, bag] of [['Image', R.exif.ifd0], ['EXIF', R.exif.exif], ['GPS', R.exif.gps]]) for (const [k, v] of Object.entries(bag)) raw.push([grp, k, Array.isArray(v) ? v.map(x => typeof x === 'number' ? +x.toFixed(4) : x).join(', ') : typeof v === 'number' ? +v.toFixed(6) : String(v).slice(0, 300)]);
      for (const [k, v] of Object.entries(R.text)) raw.push(['PNG text', k, String(v).slice(0, 500)]);
      if (R.comment) raw.push(['Comment', 'JPEG comment', R.comment.slice(0, 500)]);
      const report = () => [`File: ${f.name}`, `Type: ${R.kind} · ${h.fmtBytes(f.size)} · ${dims} · ${mp}`, ...nice.map(([k, v]) => `${k}: ${v}`), gps ? `GPS: ${gps.lat.toFixed(6)}, ${gps.lon.toFixed(6)}` : '', ...raw.map(r => `[${r[0]}] ${r[1]}: ${r[2]}`)].filter(Boolean).join('\n');
      return h.card(
        el('div', { style: 'display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start' }, thumb ? el('div', { style: 'flex:none' }, thumb) : null,
          el('div', { style: 'flex:1;min-width:240px' }, el('h3', { class: 'mm-h3' }, f.name), h.stats([['Dimensions', dims], ['Megapixels', mp], ['Aspect', ratio], ['File size', h.fmtBytes(f.size)], ['Format', R.kind], ['DPI', R.dpi || '-']]))),
        el('div', { style: 'height:10px' }), warn, el('div', { style: 'height:10px' }),
        nice.length || gps ? h.table(null, [...nice.map(([k, v]) => [el('b', null, k), String(v)]), ...(gps ? [[el('b', null, '📍 GPS'), gpsNode]] : [])]) : null,
        el('div', { class: 'mm-muted', style: 'margin:8px 0' }, [R.xmp ? '✔ XMP block' : '', R.iptc ? '✔ IPTC block' : '', R.icc ? '✔ Color profile (ICC)' : '', R.exif && R.exif.thumb ? '✔ Embedded preview thumbnail' : ''].filter(Boolean).join(' · ')),
        raw.length ? el('details', null, el('summary', { style: 'cursor:pointer;font-weight:700' }, `All ${raw.length} tags`), h.table(['Group', 'Tag', 'Value'], raw)) : null,
        R.xmp ? el('details', null, el('summary', { style: 'cursor:pointer;font-weight:700' }, 'XMP data'), h.out({ text: R.xmp.slice(0, 20000) })) : null,
        el('div', { class: 'mmi-btns', style: 'margin-top:10px' }, h.copyBtn(report, '📋 Copy report')));
    };
    root.append(drop, out);
  });

  /* ================= Remove Metadata (lossless) ================= */
  const be16 = (u, i) => (u[i] << 8) | u[i + 1];
  const orientOf = (u, s) => { try { const t = parseTIFF(u, s); return t.ifd0.Orientation || 1; } catch { return 1; } };
  const exifOrientSeg = o => new Uint8Array([0xFF, 0xE1, 0, 34, 0x45, 0x78, 0x69, 0x66, 0, 0, 0x4D, 0x4D, 0, 0x2A, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, o, 0, 0, 0, 0, 0, 0]);
  const cat = parts => { const n = parts.reduce((a, p) => a + p.length, 0), o = new Uint8Array(n); let i = 0; for (const p of parts) { o.set(p, i); i += p.length; } return o; };
  I.stripJPEG = (u, keepICC, keepOrient) => {
    const parts = [u.subarray(0, 2)], found = new Set(); let i = 2, orient = 1, afterApp0 = 1;
    while (i + 4 <= u.length) {
      if (u[i] !== 0xFF) throw new Error('This JPEG looks damaged');
      const m = u[i + 1]; if (m === 0xFF) { i++; continue; }
      if (m === 0xDA) { parts.push(u.subarray(i)); i = u.length; break; }
      if ((m >= 0xD0 && m <= 0xD7) || m === 0x01) { parts.push(u.subarray(i, i + 2)); i += 2; continue; }
      const len = be16(u, i + 2), seg = u.subarray(i, i + 2 + len), s = i + 4;
      const tag = String.fromCharCode(...u.subarray(s, s + 4));
      let drop = false;
      if (m === 0xE1) { drop = true; if (tag === 'Exif') { found.add('EXIF'); orient = orientOf(u, s + 6); try { if (I.gpsOf({ exif: parseTIFF(u, s + 6) })) found.add('GPS'); } catch { } } else found.add('XMP'); }
      else if (m === 0xED) { drop = true; found.add('IPTC'); }
      else if (m === 0xFE) { drop = true; found.add('Comment'); }
      else if (m === 0xE2) { if (!(keepICC && tag === 'ICC_')) { drop = true; found.add(tag === 'ICC_' ? 'Color profile' : 'APP2 data'); } }
      else if (m >= 0xE3 && m <= 0xEF && m !== 0xEE) { drop = true; found.add('Maker data'); }
      if (!drop) { parts.push(seg); if (m === 0xE0) afterApp0 = parts.length; }
      i += 2 + len;
    }
    if (keepOrient && orient > 1 && orient <= 8) parts.splice(afterApp0, 0, exifOrientSeg(orient));
    return { data: cat(parts), found, orient };
  };
  const crcTable = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  void crcTable;
  I.stripPNG = (u, keepICC) => {
    const v = new DataView(u.buffer, u.byteOffset, u.byteLength), parts = [u.subarray(0, 8)], found = new Set(); let i = 8;
    while (i + 12 <= u.length) {
      const len = v.getUint32(i), t = String.fromCharCode(...u.subarray(i + 4, i + 8)), end = i + 12 + len;
      const drop = { tEXt: 'Text', zTXt: 'Text', iTXt: 'Text/XMP', eXIf: 'EXIF', tIME: 'Timestamp' }[t] || (t === 'iCCP' && !keepICC ? 'Color profile' : null);
      if (drop) found.add(drop); else parts.push(u.subarray(i, end));
      if (t === 'IEND') break; i = end;
    }
    return { data: cat(parts), found };
  };
  I.stripWebP = (u, keepICC) => {
    const v = new DataView(u.buffer, u.byteOffset, u.byteLength), parts = [], found = new Set(); let i = 12, vp8x = null;
    while (i + 8 <= u.length) {
      const t = String.fromCharCode(...u.subarray(i, i + 4)), len = v.getUint32(i + 4, true), end = Math.min(u.length, i + 8 + len + (len & 1));
      const drop = t === 'EXIF' ? 'EXIF' : t === 'XMP ' ? 'XMP' : (t === 'ICCP' && !keepICC) ? 'Color profile' : null;
      if (drop) found.add(drop); else { const c = u.slice(i, end); if (t === 'VP8X') vp8x = c; parts.push(c); }
      i = end;
    }
    if (vp8x) { vp8x[8] &= ~(0x08 | 0x04 | (keepICC ? 0 : 0x20)); }
    const body = cat(parts), head = new Uint8Array(12); head.set([82, 73, 70, 70]); new DataView(head.buffer).setUint32(4, body.length + 4, true); head.set([87, 69, 66, 80], 8);
    return { data: cat([head, body]), found };
  };
  I.def('remove-metadata', root => {
    const S = { icc: true, orient: true };
    const form = I.form([{ t: 'check', k: 'icc', l: 'Keep the color profile (keeps colors accurate; holds no personal data)' }, { t: 'check', k: 'orient', l: 'Keep the rotation flag so photos stay upright' }], S);
    const res = el('div'); let outs = [];
    const dl = h.btn('📦 Download cleaned files', () => h.saveAll(outs, 'cleaned-images.zip'), 'primary'); dl.hidden = true;
    const run = async fs => {
      outs = []; const rows = [];
      for (const f of fs) {
        try {
          const u = new Uint8Array(await f.arrayBuffer()); let r, how = 'Lossless (no re-encoding)';
          if (u[0] === 0xFF && u[1] === 0xD8) r = I.stripJPEG(u, S.icc, S.orient);
          else if (u[0] === 0x89 && u[1] === 0x50) r = I.stripPNG(u, S.icc);
          else if (u[8] === 0x57 && u[9] === 0x45 && u[10] === 0x42 && u[11] === 0x50) r = I.stripWebP(u, S.icc);
          else if (u[0] === 0x47 && u[1] === 0x49 && u[2] === 0x46) { r = { data: u, found: new Set() }; how = 'GIF has no EXIF; copied as is'; }
          else { const s = await I.load(f); const b = await I.encode(s.canvas, 'png'); r = { data: new Uint8Array(await b.arrayBuffer()), found: new Set(['All (re-saved as PNG)']), ext: 'png' }; how = 'Re-saved as PNG'; }
          const name = (r.ext ? h.baseName(f.name) + '.' + r.ext : f.name).replace(/(\.[^.]+)$/, '-clean$1');
          outs.push({ name, data: new Blob([r.data], { type: f.type || 'application/octet-stream' }) });
          rows.push([f.name, r.found.size ? [...r.found].join(', ') : 'Nothing found', h.fmtBytes(f.size) + ' → ' + h.fmtBytes(r.data.length), how]);
        } catch (e) { rows.push([f.name, 'Error', '-', e.message]); }
      }
      res.replaceChildren(h.table(['File', 'Removed', 'Size', 'How'], rows)); dl.hidden = !outs.length;
      if (outs.length) h.toast('Cleaned ' + outs.length + ' file' + (outs.length > 1 ? 's' : '') + ' ✨');
    };
    root.append(h.note('JPG, PNG and WebP are cleaned byte-by-byte: the picture data is untouched, so there is zero quality loss. Removes EXIF (camera, date, GPS), XMP, IPTC, comments and text chunks.'), h.card(form),
      h.drop({ accept: 'image/*,.heic,.heif', multiple: true, label: 'Drop photos to clean', onFiles: fs => h.busy(null, () => run(fs)) }), h.card(dl, el('div', { style: 'height:10px' }), res));
  });

  /* ================= Image Dimensions ================= */
  I.def('image-dimensions', root => {
    let rows = [];
    const out = el('div');
    const paint = () => out.replaceChildren(rows.length ? el('div', { class: 'mmi-col' }, rows.length === 1 ? h.stats([['Width', rows[0][1] + ' px'], ['Height', rows[0][2] + ' px'], ['Aspect ratio', rows[0][3]], ['Megapixels', rows[0][4]], ['Orientation', rows[0][5]], ['File size', rows[0][6]]]) : null,
      h.table(['File', 'Width', 'Height', 'Ratio', 'MP', 'Shape', 'Size'], rows), el('div', { class: 'mmi-btns' }, h.copyBtn(() => ['file,width,height,ratio,megapixels,orientation,size', ...rows.map(r => r.map(c => /,/.test(c) ? `"${c}"` : c).join(','))].join('\n'), '📋 Copy as CSV'), h.btn('Clear', () => { rows = []; paint(); }, 'small'))) : '');
    root.append(h.drop({ accept: 'image/*,.heic,.heif', multiple: true, label: 'Drop images to measure', onFiles: fs => h.busy(null, async () => { for (const f of fs) { try { const s = await I.load(f); rows.push([f.name, s.w, s.h, I.ratio(s.w, s.h), (s.w * s.h / 1e6).toFixed(2), s.w > s.h ? 'Landscape' : s.w < s.h ? 'Portrait' : 'Square', h.fmtBytes(f.size)]); } catch (e) { h.toast(e.message, 'err'); } } paint(); }) }), out);
  });

  /* ================= palettes ================= */
  const rgb2hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let hh = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh *= 60; } return [Math.round(hh), Math.round(s * 100), Math.round(l * 100)]; };
  I.rgb2hsl = rgb2hsl;
  /** median-cut quantizer → [{r,g,b,count,hex}] sorted by count */
  I.quantize = (canvas, n, opt = {}) => {
    const c = I.fit(canvas, 300), d = I.getData(c).data, px = [];
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 128) continue; const r = d[i], g = d[i + 1], b = d[i + 2];
      if (opt.skipExtremes) { const L = I.lum(r, g, b); if (L > 245 || L < 12) continue; }
      px.push([r, g, b]);
    }
    if (!px.length) return [];
    let boxes = [px];
    const range = b => { let mn = [255, 255, 255], mx = [0, 0, 0]; for (const p of b) for (let k = 0; k < 3; k++) { if (p[k] < mn[k]) mn[k] = p[k]; if (p[k] > mx[k]) mx[k] = p[k]; } return mx.map((v, k) => v - mn[k]); };
    while (boxes.length < n) {
      let bi = -1, best = 0, bestCh = 0;
      boxes.forEach((b, i) => { if (b.length < 2) return; const rg = range(b), ch = rg.indexOf(Math.max(...rg)), sc = rg[ch] * Math.sqrt(b.length); if (sc > best) { best = sc; bi = i; bestCh = ch; } });
      if (bi < 0) break;
      const b = boxes[bi].sort((p, q) => p[bestCh] - q[bestCh]), mid = b.length >> 1;
      boxes.splice(bi, 1, b.slice(0, mid), b.slice(mid));
    }
    const total = px.length;
    const merged = new Map();
    for (const c of boxes.map(b => { const s = [0, 0, 0]; for (const p of b) { s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; } const r = s[0] / b.length, g = s[1] / b.length, bb = s[2] / b.length; return { r, g, b: bb, count: b.length, hex: I.rgb2hex(r, g, bb) }; })) {
      const k = I.rgb2hex(Math.round(c.r / 6) * 6, Math.round(c.g / 6) * 6, Math.round(c.b / 6) * 6), m = merged.get(k);
      if (m) { const t = m.count + c.count; m.r = (m.r * m.count + c.r * c.count) / t; m.g = (m.g * m.count + c.g * c.count) / t; m.b = (m.b * m.count + c.b * c.count) / t; m.count = t; m.hex = I.rgb2hex(m.r, m.g, m.b); } else merged.set(k, c);
    }
    return [...merged.values()].map(c => Object.assign(c, { pct: c.count / total * 100 })).sort((a, b) => b.count - a.count);
  };
  const swatch = (c, extra) => { const [hh, s, l] = rgb2hsl(c.r, c.g, c.b); return el('div', { class: 'mmi-sw', title: 'Click to copy ' + c.hex, onclick: () => h.copy(c.hex) }, el('div', { style: `background:${c.hex}` }), el('p', null, c.hex.toUpperCase(), el('small', null, `rgb(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)})`), el('small', null, `hsl(${hh}, ${s}%, ${l}%)`), extra ? el('small', null, extra) : null)); };
  const paletteTool = (id, isPalette) => I.def(id, root => {
    let src = null, cols = [], picked = [];
    const S = { n: isPalette ? 6 : 8, skip: false, sort: 'count', name: 'brand', fmt: 'css' };
    const preview = el('div', { class: 'mmi-stage', style: 'min-height:160px' });
    const sw = el('div', { class: 'mmi-swatches' }), pickBox = el('div', { class: 'mmi-swatches' }), code = h.out();
    const sorted = () => { const a = cols.slice(); if (S.sort === 'hue') a.sort((p, q) => rgb2hsl(p.r, p.g, p.b)[0] - rgb2hsl(q.r, q.g, q.b)[0]); if (S.sort === 'light') a.sort((p, q) => I.lum(q.r, q.g, q.b) - I.lum(p.r, p.g, p.b)); return a; };
    const codeText = () => {
      const a = sorted(), nm = (S.name || 'color').trim().replace(/\s+/g, '-').toLowerCase();
      switch (S.fmt) {
        case 'css': return ':root {\n' + a.map((c, i) => `  --${nm}-${i + 1}: ${c.hex};`).join('\n') + '\n}';
        case 'scss': return a.map((c, i) => `$${nm}-${i + 1}: ${c.hex};`).join('\n');
        case 'tailwind': return `// tailwind.config.js → theme.extend.colors\n${nm}: {\n` + a.map((c, i) => `  ${(i + 1) * 100}: '${c.hex}',`).join('\n') + '\n}';
        case 'json': return JSON.stringify(a.map(c => ({ hex: c.hex, rgb: [c.r, c.g, c.b].map(Math.round), share: +c.pct.toFixed(1) })), null, 2);
        case 'gpl': return `GIMP Palette\nName: ${nm}\nColumns: ${a.length}\n#\n` + a.map((c, i) => `${[c.r, c.g, c.b].map(v => String(Math.round(v)).padStart(3)).join(' ')}\t${nm}-${i + 1}`).join('\n');
        default: return a.map(c => c.hex).join('\n');
      }
    };
    const paint = () => { sw.replaceChildren(...sorted().map(c => swatch(c, c.pct.toFixed(1) + '% of image'))); code.textContent = codeText(); };
    const run = () => { if (!src) return; cols = I.quantize(src.canvas, S.n, { skipExtremes: S.skip }); paint(); };
    const form = I.form([{ t: 'range', k: 'n', l: 'Number of colors', min: 2, max: 16 }, { t: 'check', k: 'skip', l: 'Ignore near-white and near-black (good for logos)' }, { t: 'seg', k: 'sort', l: 'Order', o: [['count', 'Most used'], ['hue', 'Rainbow'], ['light', 'Light → dark']] },
      ...(isPalette ? [{ t: 'text', k: 'name', l: 'Variable name' }, { t: 'select', k: 'fmt', l: 'Code format', o: [['css', 'CSS variables'], ['scss', 'SCSS variables'], ['tailwind', 'Tailwind colors'], ['json', 'JSON'], ['gpl', 'GIMP / Inkscape palette (.gpl)'], ['hex', 'Plain HEX list']] }] : [])], S, k => (k === 'n' || k === 'skip') ? run() : paint());
    const pngBtn = h.btn('🖼️ Palette image', () => { const a = sorted(), c = I.mk(a.length * 160, 220), x = c.getContext('2d'); a.forEach((p, i) => { x.fillStyle = p.hex; x.fillRect(i * 160, 0, 160, 160); x.fillStyle = '#fff'; x.fillRect(i * 160, 160, 160, 60); x.fillStyle = '#1f0341'; x.font = '600 22px monospace'; x.textAlign = 'center'; x.fillText(p.hex.toUpperCase(), i * 160 + 80, 198); }); h.toBlob(c).then(b => h.download(b, 'palette.png')); }, 'small');
    const fileBtn = h.btn('⬇️ Download code', () => h.download(codeText(), 'palette.' + ({ css: 'css', scss: 'scss', tailwind: 'js', json: 'json', gpl: 'gpl', hex: 'txt' }[S.fmt]), 'text/plain'), 'primary');
    const work = el('div', { class: 'mmi-col', hidden: true },
      el('div', { class: 'mmi-work' }, el('div', { class: 'mm-card mmi-col' }, form, isPalette ? null : el('small', { class: 'mm-muted' }, '🎯 Click anywhere on the picture to pick that exact pixel.')), el('div', { class: 'mm-card mmi-col' }, preview, sw)),
      isPalette ? h.card(el('div', { class: 'mmi-btns', style: 'margin-bottom:10px' }, h.copyBtn(codeText, '📋 Copy code'), fileBtn, pngBtn), code) : h.card(el('h3', { class: 'mm-h3' }, '🎯 Picked colors'), pickBox, el('div', { class: 'mmi-btns', style: 'margin-top:10px' }, h.copyBtn(() => sorted().map(c => c.hex).join(', '), '📋 Copy all HEX'), pngBtn)));
    root.append(h.drop({ accept: 'image/*,.heic,.heif', label: 'Drop a picture', onFiles: fs => h.busy(null, async () => {
      src = await I.load(fs[0]); const pv = I.fit(src.canvas, 900); pv.style.cursor = isPalette ? 'default' : 'crosshair';
      if (!isPalette) pv.onclick = e => { const r = pv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * src.w), y = Math.floor((e.clientY - r.top) / r.height * src.h); const d = I.ctx(src.canvas).getImageData(clamp(x, 0, src.w - 1), clamp(y, 0, src.h - 1), 1, 1).data; const c = { r: d[0], g: d[1], b: d[2], hex: I.rgb2hex(d[0], d[1], d[2]) }; picked.unshift(c); picked = picked.slice(0, 12); pickBox.replaceChildren(...picked.map(p => swatch(p, `at ${x}, ${y}`))); h.copy(c.hex); };
      preview.replaceChildren(pv); work.hidden = false; run();
    }) }), work);
  });
  paletteTool('color-extractor', false);
  paletteTool('image-palette', true);

  /* ================= Image Splitter ================= */
  I.def('image-split', root => I.processor(root, {
    multiple: false, suffix: 'grid', out: { fmt: 'same', choices: ['same', 'png', 'jpeg', 'webp', 'avif'] },
    state: { mode: 'grid', rows: 3, cols: 3, tw: 512, th: 512, lines: true },
    note: 'The preview shows where the cuts go. Download gives a ZIP of tiles named row-column, ready for an Instagram grid or a puzzle.',
    controls: cx => [{ t: 'seg', k: 'mode', l: 'Split by', o: [['grid', 'Rows × columns'], ['size', 'Tile size (px)'], ['carousel', 'Carousel (side by side)']] },
      { t: 'row', show: s => s.mode === 'grid', items: [{ t: 'num', k: 'rows', l: 'Rows', min: 1, max: 50 }, { t: 'num', k: 'cols', l: 'Columns', min: 1, max: 50 }] },
      { t: 'range', k: 'cols', l: 'Slides', min: 2, max: 10, show: s => s.mode === 'carousel' },
      { t: 'row', show: s => s.mode === 'size', items: [{ t: 'num', k: 'tw', l: 'Tile width', min: 8 }, { t: 'num', k: 'th', l: 'Tile height', min: 8 }] },
      { t: 'html', node: el('div', { class: 'mmi-btns' }, h.btn('⬇️ Download tiles (ZIP)', e => h.busy(e.currentTarget, () => cx.tiles()), 'teal')) }],
    process: (c, S, info) => {
      const g = grid(info.src.w, info.src.h, S); const o = I.clone(c), x = o.getContext('2d'), k = info.scale;
      if (!info.preview) return c;
      x.strokeStyle = '#fcc005'; x.lineWidth = Math.max(2, o.width / 300); x.setLineDash([10, 6]);
      g.xs.slice(1, -1).forEach(v => { x.beginPath(); x.moveTo(v * k, 0); x.lineTo(v * k, o.height); x.stroke(); });
      g.ys.slice(1, -1).forEach(v => { x.beginPath(); x.moveTo(0, v * k); x.lineTo(o.width, v * k); x.stroke(); });
      x.setLineDash([]); x.font = `700 ${Math.max(12, o.width / 40)}px system-ui`; x.fillStyle = '#fff'; x.strokeStyle = '#1f0341'; x.lineWidth = 4;
      if (g.ys.length * g.xs.length < 400) for (let r = 0; r < g.ys.length - 1; r++) for (let cc = 0; cc < g.xs.length - 1; cc++) { const t = `${r + 1}-${cc + 1}`; x.strokeText(t, g.xs[cc] * k + 8, g.ys[r] * k + Math.max(16, o.width / 32)); x.fillText(t, g.xs[cc] * k + 8, g.ys[r] * k + Math.max(16, o.width / 32)); }
      return o;
    },
    afterRender: cx => {
      cx.tiles = async () => {
        const s = cx.src(); if (!s) return; const g = grid(s.w, s.h, cx.S), fmt = cx.fmtOf(), files = [];
        for (let r = 0; r < g.ys.length - 1; r++) for (let c = 0; c < g.xs.length - 1; c++) files.push({ name: `${s.base}-${String(r + 1).padStart(2, '0')}-${String(c + 1).padStart(2, '0')}.${I.FMT[fmt].ext}`, data: await I.encode(I.crop(s.canvas, g.xs[c], g.ys[r], g.xs[c + 1] - g.xs[c], g.ys[r + 1] - g.ys[r]), fmt, cx.S._q, cx.S._bg) });
        h.download(await h.zip(files), `${s.base}-tiles.zip`); h.toast(files.length + ' tiles saved ✨');
      };
    },
  }));
  const grid = (W, H, S) => {
    let xs = [], ys = [];
    if (S.mode === 'size') { for (let x = 0; x < W; x += Math.max(8, S.tw)) xs.push(x); for (let y = 0; y < H; y += Math.max(8, S.th)) ys.push(y); }
    else { const cols = Math.max(1, Math.round(S.cols)), rows = S.mode === 'carousel' ? 1 : Math.max(1, Math.round(S.rows)); for (let i = 0; i < cols; i++) xs.push(Math.round(W * i / cols)); for (let i = 0; i < rows; i++) ys.push(Math.round(H * i / rows)); }
    xs.push(W); ys.push(H); return { xs, ys };
  };

  /* ================= list-of-images helper (reorderable) ================= */
  const imageList = (opts) => {
    let items = [];
    const list = el('div', { class: 'mmi-list' });
    const paint = () => {
      list.innerHTML = '';
      items.forEach((it, i) => list.append(el('div', { class: 'mmi-li' }, I.fit(it.canvas, 80), el('span', null, `${i + 1}. ${it.name}`),
        h.btn('▲', () => { if (i) { [items[i - 1], items[i]] = [items[i], items[i - 1]]; paint(); opts.onChange(); } }, 'small'),
        h.btn('▼', () => { if (i < items.length - 1) { [items[i + 1], items[i]] = [items[i], items[i + 1]]; paint(); opts.onChange(); } }, 'small'),
        h.btn('✕', () => { items.splice(i, 1); paint(); opts.onChange(); }, 'small'))));
      if (items.length > 1) list.append(el('div', { class: 'mmi-btns' }, h.btn('A→Z by name', () => { items.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })); paint(); opts.onChange(); }, 'small'), h.btn('Reverse', () => { items.reverse(); paint(); opts.onChange(); }, 'small'), h.btn('Clear', () => { items = []; paint(); opts.onChange(); }, 'small')));
    };
    const drop = h.drop({ accept: 'image/*,.heic,.heif', multiple: true, label: opts.label || 'Drop images (add as many as you like)', onFiles: fs => h.busy(null, async () => { const got = await I.loadAll(fs.filter(I.isImageFile)); items.push(...got.map(g => ({ canvas: opts.max ? I.fit(g.canvas, opts.max) : g.canvas, name: g.name, w: g.w, h: g.h }))); drop.classList.add('mmi-drop-sm'); paint(); opts.onChange(); }) });
    return { drop, list, get: () => items };
  };
  /** generic "many images → one canvas" tool shell */
  const multiTool = (root, o) => {
    const S = Object.assign({ _fmt: 'png', _q: 0.9, _bg: '#ffffff' }, o.state);
    const stage = el('div', { class: 'mmi-stage' }), info = el('div', { class: 'mmi-info mm-muted' });
    let last = null;
    const render = h.debounce(async () => {
      const items = L.get(); if (!items.length) { stage.replaceChildren(); work.hidden = true; return; }
      work.hidden = false;
      try { last = await o.render(items, S, true); const pv = I.fit(last, 1400); stage.replaceChildren(pv); info.replaceChildren(el('span', null, '📐 ', el('b', null, `${last.width}×${last.height}`)), el('span', null, `🖼️ ${items.length} image${items.length > 1 ? 's' : ''}`)); }
      catch (e) { stage.replaceChildren(h.note(e.message, 'err')); }
    }, 120);
    const L = imageList({ onChange: render, label: o.label, max: o.max });
    const form = I.form(o.controls(S), S, () => render());
    const outF = I.form([{ t: 'select', k: '_fmt', l: 'Save as', o: ['png', 'jpeg', 'webp', 'avif'].filter(I.canEncode).map(f => [f, I.FMT[f].label]) }, { t: 'range', k: '_q', l: 'Quality', min: 0.3, max: 1, step: 0.01, fmt: v => Math.round(v * 100) + '%', show: s => I.FMT[s._fmt].lossy }], S);
    const dl = h.btn('⬇️ Download', () => h.busy(dl, async () => { const c = await o.render(L.get(), S, false); if (c.width * c.height > 268e6) throw new Error('That is too big for a browser canvas; use smaller images or fewer columns.'); h.download(await I.encode(c, S._fmt, S._q, S._bg), `${o.name}.${I.FMT[S._fmt].ext}`); }), 'primary');
    const extra = o.extra ? o.extra(S, L) : null;
    const work = el('div', { class: 'mmi-work', hidden: true }, el('div', { class: 'mm-card mmi-col' }, form, outF, el('div', { class: 'mmi-btns' }, dl, extra), el('h3', { class: 'mm-h3', style: 'margin-top:6px' }, 'Order'), L.list), el('div', { class: 'mm-card' }, stage, info));
    root.append(...[o.note ? h.note(o.note) : null, L.drop, work].filter(Boolean));
  };

  /* ================= Combine / stitch ================= */
  const combine = (items, S) => {
    const dir = S.dir, gap = S.gap, pad = S.pad;
    let sized = items.map(it => it.canvas);
    if (S.match === 'height' || (S.match === 'auto' && dir === 'h')) { const t = S.matchTo === 'smallest' ? Math.min(...sized.map(c => c.height)) : Math.max(...sized.map(c => c.height)); sized = sized.map(c => c.height === t ? c : I.resize(c, c.width * t / c.height, t)); }
    else if (S.match === 'width' || (S.match === 'auto' && dir === 'v')) { const t = S.matchTo === 'smallest' ? Math.min(...sized.map(c => c.width)) : Math.max(...sized.map(c => c.width)); sized = sized.map(c => c.width === t ? c : I.resize(c, t, c.height * t / c.width)); }
    let W, H, place = [];
    if (dir === 'grid') {
      const cols = Math.max(1, S.cols), cw = Math.max(...sized.map(c => c.width)), ch = Math.max(...sized.map(c => c.height)), rows = Math.ceil(sized.length / cols);
      W = cols * cw + (cols - 1) * gap + pad * 2; H = rows * ch + (rows - 1) * gap + pad * 2;
      sized.forEach((c, i) => { const col = i % cols, row = Math.floor(i / cols); place.push([c, pad + col * (cw + gap) + (cw - c.width) / 2, pad + row * (ch + gap) + (ch - c.height) / 2]); });
    } else if (dir === 'h') {
      W = sized.reduce((a, c) => a + c.width, 0) + gap * (sized.length - 1) + pad * 2; H = Math.max(...sized.map(c => c.height)) + pad * 2; let x = pad;
      sized.forEach(c => { const y = S.align === 'start' ? pad : S.align === 'end' ? H - pad - c.height : (H - c.height) / 2; place.push([c, x, y]); x += c.width + gap; });
    } else {
      H = sized.reduce((a, c) => a + c.height, 0) + gap * (sized.length - 1) + pad * 2; W = Math.max(...sized.map(c => c.width)) + pad * 2; let y = pad;
      sized.forEach(c => { const x = S.align === 'start' ? pad : S.align === 'end' ? W - pad - c.width : (W - c.width) / 2; place.push([c, x, y]); y += c.height + gap; });
    }
    const out = I.mk(W, H), x = out.getContext('2d');
    if (S.bgOn) { x.fillStyle = S.bg; x.fillRect(0, 0, W, H); }
    for (const [c, px, py] of place) { if (S.radius) { x.save(); I.round(x, px, py, c.width, c.height, Math.min(c.width, c.height) * S.radius / 100); x.clip(); x.drawImage(c, px, py); x.restore(); } else x.drawImage(c, px, py); }
    return out;
  };
  const combineTool = (id, dir, name, note) => I.def(id, root => multiTool(root, {
    name, note, label: 'Drop the images to join (in order)',
    state: { dir, match: 'auto', matchTo: 'largest', gap: 0, pad: 0, align: 'center', bgOn: dir !== 'v' || true, bg: '#ffffff', cols: 2, radius: 0 },
    controls: () => [{ t: 'seg', k: 'dir', l: 'Layout', o: [['h', '➡ Side by side'], ['v', '⬇ Stacked'], ['grid', '▦ Grid']] }, { t: 'num', k: 'cols', l: 'Columns', min: 1, max: 20, show: s => s.dir === 'grid' },
      { t: 'select', k: 'match', l: 'Make sizes match', o: [['auto', 'Automatic (same height / width)'], ['height', 'Same height'], ['width', 'Same width'], ['none', 'Keep original sizes']] },
      { t: 'seg', k: 'matchTo', l: 'Match to', o: [['largest', 'Largest'], ['smallest', 'Smallest']], show: s => s.match !== 'none' },
      { t: 'seg', k: 'align', l: 'Align', o: [['start', 'Start'], ['center', 'Center'], ['end', 'End']], show: s => s.dir !== 'grid' },
      { t: 'range', k: 'gap', l: 'Gap', min: 0, max: 100, unit: 'px' }, { t: 'range', k: 'pad', l: 'Outer padding', min: 0, max: 150, unit: 'px' }, { t: 'range', k: 'radius', l: 'Round corners', min: 0, max: 30, unit: '%' },
      { t: 'check', k: 'bgOn', l: 'Fill the background' }, { t: 'color', k: 'bg', l: 'Background', show: s => s.bgOn }],
    render: (items, S) => combine(items, S),
  }));
  combineTool('image-combine', 'h', 'combined', null);
  combineTool('screenshot-stitch-vertical', 'v', 'stitched-long', 'Screenshots are stacked top to bottom and matched to the same width, for one long scrolling capture.');
  combineTool('screenshot-stitch-horizontal', 'h', 'stitched-side-by-side', 'Images are joined left to right and matched to the same height.');

  /* ================= Contact sheet ================= */
  I.def('contact-sheet', root => multiTool(root, {
    name: 'contact-sheet', label: 'Drop the photos for the sheet', max: 900,
    state: { cols: 4, thumb: 260, gap: 18, cap: 'name', title: 'Contact sheet', fit: 'contain', bg: '#ffffff', fg: '#1f0341', frame: true, size: 14 },
    controls: () => [{ t: 'text', k: 'title', l: 'Title (optional)' }, { t: 'range', k: 'cols', l: 'Columns', min: 1, max: 12 }, { t: 'range', k: 'thumb', l: 'Thumbnail size', min: 80, max: 600, step: 10, unit: 'px' },
      { t: 'seg', k: 'fit', l: 'Thumbnails', o: [['contain', 'Whole picture'], ['cover', 'Square crop']] },
      { t: 'select', k: 'cap', l: 'Captions', o: [['name', 'File name'], ['num', 'Number + name'], ['dims', 'Name + size'], ['none', 'No captions']] }, { t: 'range', k: 'size', l: 'Caption size', min: 9, max: 28, unit: 'px', show: s => s.cap !== 'none' },
      { t: 'range', k: 'gap', l: 'Spacing', min: 0, max: 60, unit: 'px' }, { t: 'check', k: 'frame', l: 'Thin frame around each photo' },
      { t: 'row', items: [{ t: 'color', k: 'bg', l: 'Page' }, { t: 'color', k: 'fg', l: 'Text' }] }],
    render: async (items, S) => {
      await I.loadFont('600 20px Fredoka');
      const cols = Math.min(S.cols, items.length), rows = Math.ceil(items.length / cols), T = S.thumb, capH = S.cap === 'none' ? 0 : S.size * 1.6 + 6, titleH = S.title.trim() ? 70 : 0, g = S.gap;
      const W = cols * T + (cols + 1) * g, H = titleH + rows * (T + capH) + (rows + 1) * g;
      const c = I.mk(W, H), x = c.getContext('2d'); x.fillStyle = S.bg; x.fillRect(0, 0, W, H);
      if (titleH) { x.fillStyle = S.fg; x.font = `600 34px ${I.fontStack('Fredoka')}`; x.textBaseline = 'middle'; x.fillText(S.title, g, titleH / 2 + g / 2); x.font = `400 14px ${I.fontStack('Nunito')}`; x.textAlign = 'right'; x.fillText(`${items.length} images · ${new Date().toLocaleDateString()}`, W - g, titleH / 2 + g / 2); x.textAlign = 'left'; }
      items.forEach((it, i) => {
        const col = i % cols, row = Math.floor(i / cols), px = g + col * (T + g), py = titleH + g + row * (T + capH + g);
        if (S.fit === 'cover') { const s = Math.min(it.canvas.width, it.canvas.height); x.drawImage(it.canvas, (it.canvas.width - s) / 2, (it.canvas.height - s) / 2, s, s, px, py, T, T); if (S.frame) { x.strokeStyle = S.fg; x.globalAlpha = .25; x.strokeRect(px + .5, py + .5, T - 1, T - 1); x.globalAlpha = 1; } }
        else { const [w, hh] = I.fitDims(it.canvas.width, it.canvas.height, T, T); x.drawImage(it.canvas, px + (T - w) / 2, py + (T - hh) / 2, w, hh); if (S.frame) { x.strokeStyle = S.fg; x.globalAlpha = .25; x.strokeRect(px + (T - w) / 2 + .5, py + (T - hh) / 2 + .5, w - 1, hh - 1); x.globalAlpha = 1; } }
        if (capH) {
          let t = S.cap === 'num' ? `${i + 1}. ${it.name}` : S.cap === 'dims' ? `${it.name} · ${it.w}×${it.h}` : it.name;
          x.font = `600 ${S.size}px ${I.fontStack('Nunito')}`; x.fillStyle = S.fg; x.textAlign = 'center'; x.textBaseline = 'middle';
          while (t.length > 4 && x.measureText(t).width > T) t = t.slice(0, -4) + '…';
          x.fillText(t, px + T / 2, py + T + capH / 2 + 2); x.textAlign = 'left';
        }
      });
      return c;
    },
  }));

  /* ================= Sprite sheet ================= */
  I.def('sprite-sheet-generator', root => {
    let lastMap = null;
    const slug = s => h.baseName(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'sprite';
    const layout = (items, S) => {
      let cs = items.map(it => S.same ? I.square(it.canvas, S.size) : it.canvas);
      const pad = S.pad; let W = 0, H = 0; const pos = [];
      if (S.layout === 'row') { let x = 0; cs.forEach(c => { pos.push([x, 0]); x += c.width + pad; H = Math.max(H, c.height); }); W = x - pad; }
      else if (S.layout === 'col') { let y = 0; cs.forEach(c => { pos.push([0, y]); y += c.height + pad; W = Math.max(W, c.width); }); H = y - pad; }
      else if (S.layout === 'grid') { const cols = S.cols || Math.ceil(Math.sqrt(cs.length)), cw = Math.max(...cs.map(c => c.width)), ch = Math.max(...cs.map(c => c.height)); cs.forEach((c, i) => pos.push([(i % cols) * (cw + pad), Math.floor(i / cols) * (ch + pad)])); W = Math.min(cs.length, cols) * (cw + pad) - pad; H = Math.ceil(cs.length / cols) * (ch + pad) - pad; }
      else { // shelf packing, tallest first
        const order = cs.map((c, i) => i).sort((a, b) => cs[b].height - cs[a].height), area = cs.reduce((a, c) => a + (c.width + pad) * (c.height + pad), 0), maxW = Math.max(Math.ceil(Math.sqrt(area) * 1.1), ...cs.map(c => c.width));
        let x = 0, y = 0, shelf = 0; order.forEach(i => { const c = cs[i]; if (x + c.width > maxW) { x = 0; y += shelf + pad; shelf = 0; } pos[i] = [x, y]; x += c.width + pad; shelf = Math.max(shelf, c.height); W = Math.max(W, x - pad); }); H = y + shelf;
      }
      const out = I.mk(Math.max(1, W), Math.max(1, H)), x = out.getContext('2d'), used = {};
      const map = cs.map((c, i) => { x.drawImage(c, pos[i][0], pos[i][1]); let n = slug(items[i].name); if (used[n]) n += '-' + (++used[n]); else used[n] = 1; return { name: n, x: pos[i][0], y: pos[i][1], w: c.width, h: c.height }; });
      return { out, map };
    };
    const S0 = {};
    const css = (S) => { const f = (S.file || 'sprite') + '.png'; return `.${S.prefix} {\n  background-image: url('${f}');\n  background-repeat: no-repeat;\n  display: inline-block;\n}\n` + lastMap.map(m => `.${S.prefix}-${m.name} { width: ${m.w}px; height: ${m.h}px; background-position: ${-m.x}px ${-m.y}px; }`).join('\n'); };
    const json = (S, c) => JSON.stringify({ frames: Object.fromEntries(lastMap.map(m => [m.name, { frame: { x: m.x, y: m.y, w: m.w, h: m.h }, sourceSize: { w: m.w, h: m.h } }])), meta: { image: (S.file || 'sprite') + '.png', size: { w: c.width, h: c.height }, scale: 1 } }, null, 2);
    multiTool(root, {
      name: 'sprite', label: 'Drop icons or animation frames',
      state: Object.assign(S0, { layout: 'grid', cols: 0, pad: 2, same: false, size: 64, prefix: 'sprite', file: 'sprite' }),
      controls: () => [{ t: 'seg', k: 'layout', l: 'Layout', o: [['grid', '▦ Grid'], ['row', '➡ Row'], ['col', '⬇ Column'], ['packed', '🧩 Packed']] }, { t: 'num', k: 'cols', l: 'Columns (0 = auto)', min: 0, show: s => s.layout === 'grid' },
        { t: 'range', k: 'pad', l: 'Padding between', min: 0, max: 32, unit: 'px' }, { t: 'check', k: 'same', l: 'Resize every image to the same square size' }, { t: 'num', k: 'size', l: 'Size (px)', min: 4, show: s => s.same },
        { t: 'row', items: [{ t: 'text', k: 'prefix', l: 'CSS class prefix' }, { t: 'text', k: 'file', l: 'File name' }] }],
      render: (items, S) => { const r = layout(items, S); lastMap = r.map; return r.out; },
      extra: (S, L) => el('div', { class: 'mmi-btns' },
        h.btn('📋 Copy CSS', () => { if (lastMap) h.copy(css(S)); }, 'small'),
        h.btn('📦 PNG + CSS + JSON', e => h.busy(e.currentTarget, async () => { const r = layout(L.get(), S); lastMap = r.map; const f = S.file || 'sprite'; h.download(await h.zip([{ name: f + '.png', data: await h.toBlob(r.out) }, { name: f + '.css', data: css(S) }, { name: f + '.json', data: json(S, r.out) }, { name: 'demo.html', data: `<!doctype html><link rel="stylesheet" href="${f}.css"><body style="font-family:sans-serif">` + lastMap.map(m => `<div style="margin:8px"><i class="${S.prefix} ${S.prefix}-${m.name}"></i> ${m.name}</div>`).join('') }]), f + '-sheet.zip'); }), 'teal')),
    });
  });

  /* ================= Placeholder image ================= */
  I.def('placeholder-image', root => {
    const S = { w: 1200, h: 630, bg: '#c4b3e6', fg: '#481194', text: '', font: 'Fredoka', fmt: 'png', size: 0, grid: false };
    const stage = el('div', { class: 'mmi-stage' }), svgOut = h.out();
    const label = () => (S.text.trim() || `${S.w} × ${S.h}`).replace(/\{w\}/g, S.w).replace(/\{h\}/g, S.h);
    const fsz = () => S.size || Math.max(10, Math.min(S.w / Math.max(4, label().length * 0.62), S.h / 3.2));
    const svg = () => `<svg xmlns="http://www.w3.org/2000/svg" width="${S.w}" height="${S.h}" viewBox="0 0 ${S.w} ${S.h}"><rect width="100%" height="100%" fill="${S.bg}"/>${S.grid ? `<path d="M0 0L${S.w} ${S.h}M${S.w} 0L0 ${S.h}" stroke="${S.fg}" stroke-opacity=".25" stroke-width="2"/>` : ''}<text x="50%" y="50%" fill="${S.fg}" font-family="${S.font}, sans-serif" font-weight="600" font-size="${Math.round(fsz())}" text-anchor="middle" dominant-baseline="central">${h.esc(label())}</text></svg>`;
    const draw = async () => {
      const w = clamp(Math.round(S.w) || 1, 1, 8000), hh = clamp(Math.round(S.h) || 1, 1, 8000);
      await I.loadFont(`600 20px ${I.fontStack(S.font)}`);
      const c = I.mk(w, hh), x = c.getContext('2d'); x.fillStyle = S.bg; x.fillRect(0, 0, w, hh);
      if (S.grid) { x.strokeStyle = S.fg; x.globalAlpha = .25; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, hh); x.moveTo(w, 0); x.lineTo(0, hh); x.stroke(); x.globalAlpha = 1; }
      I.text(x, label(), { x: w / 2, y: hh / 2, size: fsz(), font: S.font, weight: 600, color: S.fg });
      return c;
    };
    const paint = h.debounce(async () => { const c = await draw(); c.style.maxHeight = '420px'; stage.replaceChildren(c); svgOut.textContent = svg(); }, 80);
    const presets = el('div', { class: 'mmi-seg' }, ...[[1920, 1080], [1280, 720], [1200, 630], [1080, 1080], [1080, 1920], [800, 600], [600, 400], [300, 250], [728, 90], [150, 150]].map(([w, hh]) => el('button', { class: 'mm-chip', type: 'button', onclick: () => { S.w = w; S.h = hh; form.pull(); paint(); } }, `${w}×${hh}`)));
    const form = I.form([{ t: 'html', node: h.field('Quick sizes', presets) }, { t: 'row', items: [{ t: 'num', k: 'w', l: 'Width', min: 1, max: 8000 }, { t: 'num', k: 'h', l: 'Height', min: 1, max: 8000 }] },
      { t: 'text', k: 'text', l: 'Text', ph: 'Leave empty for "W × H" ({w} and {h} work too)' }, { t: 'row', items: [{ t: 'color', k: 'bg', l: 'Background' }, { t: 'color', k: 'fg', l: 'Text color' }] },
      { t: 'select', k: 'font', l: 'Font', o: I.FONTS }, { t: 'num', k: 'size', l: 'Font size (0 = auto)', min: 0 }, { t: 'check', k: 'grid', l: 'Draw an X (classic wireframe placeholder)' },
      { t: 'seg', k: 'fmt', l: 'Format', o: [['png', 'PNG'], ['jpeg', 'JPG'], ['webp', 'WebP'], ['avif', 'AVIF'], ['svg', 'SVG']] }], S, () => paint());
    const name = () => `placeholder-${S.w}x${S.h}.${S.fmt === 'jpeg' ? 'jpg' : S.fmt}`;
    const dl = h.btn('⬇️ Download', () => h.busy(dl, async () => S.fmt === 'svg' ? h.download(svg(), name(), 'image/svg+xml') : h.download(await I.encode(await draw(), S.fmt, 0.92), name())), 'primary');
    const uri = h.btn('📋 Copy data URI', async () => { if (S.fmt === 'svg') return h.copy('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg())); const c = await draw(); h.copy(S.fmt === 'avif' ? await h.readDataURL(await I.encode(c, 'avif', 0.9)) : c.toDataURL(I.FMT[S.fmt].mime, 0.9)); }, 'small');
    root.append(el('div', { class: 'mmi-work' }, el('div', { class: 'mm-card mmi-col' }, form, el('div', { class: 'mmi-btns' }, dl, uri)), el('div', { class: 'mmi-col' }, el('div', { class: 'mm-card' }, stage), h.card(el('h3', { class: 'mm-h3' }, 'SVG code'), svgOut, el('div', { style: 'height:8px' }), h.copyBtn(() => svg(), '📋 Copy SVG')))));
    paint();
  });

  /* ================= Image ⇄ Base64 ================= */
  I.def('image-to-base64', root => {
    const out = el('div', { class: 'mmi-col' });
    const block = (title, text) => el('div', { class: 'mm-field' }, el('span', { class: 'mm-label mmi-lab' }, el('span', null, title), h.btn('Copy', () => h.copy(text), 'small')), h.textarea({ value: text, rows: 3, readOnly: true, style: 'min-height:64px' }));
    const show = async f => {
      const uri = await h.readDataURL(f); const s = await I.load(f).catch(() => null);
      const b64 = uri.split(',')[1] || '', alt = h.baseName(f.name);
      out.append(h.card(el('div', { style: 'display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin-bottom:10px' }, s ? I.fit(s.canvas, 120) : null, el('div', null, el('b', null, f.name), el('div', { class: 'mm-muted' }, `${s ? s.w + '×' + s.h + ' · ' : ''}${h.fmtBytes(f.size)} → ${h.fmtBytes(uri.length)} as text (+${Math.round((uri.length / f.size - 1) * 100)}%)`))),
        el('div', { class: 'mmi-col' }, block('Data URI', uri), block('HTML <img>', `<img src="${uri}" alt="${h.esc(alt)}">`), block('CSS background', `background-image: url("${uri}");`), block('Markdown', `![${alt}](${uri})`), block('Base64 only', b64)),
        uri.length > 100000 ? h.note('Heads up: this is over 100 KB of text. Data URIs are best for small icons; big photos are better as normal files.', 'warn') : null));
    };
    const back = h.textarea({ rows: 4, placeholder: 'Paste a data:image/... URI or raw Base64 here to turn it back into a file', style: 'min-height:80px' });
    const backPrev = el('div', { class: 'mmi-stage', style: 'min-height:80px', hidden: true });
    let backBlob = null;
    const decode = async () => {
      const t = back.value.trim().replace(/\s+/g, ''); backBlob = null; backPrev.hidden = true; if (!t) return;
      try {
        let mime = 'image/png', b = t; const m = t.match(/^data:([^;,]+)(;base64)?,(.*)$/);
        if (m) { mime = m[1]; b = m[3]; if (!m[2]) { backBlob = new Blob([decodeURIComponent(b)], { type: mime }); } }
        if (!backBlob) { const bin = atob(b), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); if (!m) { if (u[0] === 0xFF) mime = 'image/jpeg'; else if (u[0] === 0x47) mime = 'image/gif'; else if (u[0] === 0x52) mime = 'image/webp'; else if (u[0] === 0x3C) mime = 'image/svg+xml'; } backBlob = new Blob([u], { type: mime }); }
        const im = await h.loadImage(backBlob); im.style.maxHeight = '240px'; backPrev.replaceChildren(im); backPrev.hidden = false;
      } catch { backBlob = null; h.toast('That text is not a valid Base64 image', 'err'); }
    };
    back.oninput = h.debounce(decode, 300);
    root.append(h.drop({ accept: 'image/*,.svg,.ico', multiple: true, label: 'Drop images to encode', onFiles: fs => h.busy(null, async () => { out.innerHTML = ''; for (const f of fs) await show(f); }) }), out,
      h.section('↩️ Base64 to image', back, el('div', { style: 'height:10px' }), backPrev, el('div', { style: 'height:10px' }), h.btn('⬇️ Download image', () => { if (!backBlob) return h.toast('Paste a valid Base64 image first', 'err'); h.download(backBlob, 'decoded.' + (backBlob.type.split('/')[1] || 'png').replace('jpeg', 'jpg').replace('svg+xml', 'svg')); }, 'primary')));
  });

  /* ================= Image → ASCII ================= */
  I.def('image-to-ascii', root => {
    let src = null, html = '', text = '';
    const SETS = { standard: ' .:-=+*#%@', detailed: " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$", blocks: ' ░▒▓█', simple: ' .oO@', binary: ' 01', dots: ' ·•●' };
    const S = { cols: 100, set: 'standard', invert: false, color: false, contrast: 0, bright: 0, fsize: 8, dark: true };
    const pre = el('pre', { class: 'mm-out', style: 'font-size:8px;line-height:1;white-space:pre;overflow:auto;max-height:70vh;letter-spacing:0' });
    const run = h.debounce(() => {
      if (!src) return;
      const cols = clamp(Math.round(S.cols), 10, 400), rows = Math.max(1, Math.round(src.h / src.w * cols * 0.5)), c = I.resize(src.canvas, cols, rows), d = I.getData(c).data;
      const chars = SETS[S.set], n = chars.length - 1, cf = 1 + S.contrast / 50;
      let t = '', hs = '';
      for (let y = 0; y < rows; y++) {
        let line = '', hl = '';
        for (let x = 0; x < cols; x++) {
          const o = (y * cols + x) * 4, a = d[o + 3] / 255; let L = I.lum(d[o], d[o + 1], d[o + 2]) * a + 255 * (1 - a);
          L = clamp((L - 128) * cf + 128 + S.bright * 1.5, 0, 255);
          let v = L / 255; if (!S.invert) v = 1 - v;
          const ch = chars[Math.round(v * n)]; line += ch;
          hl += S.color ? `<span style="color:rgb(${d[o]},${d[o + 1]},${d[o + 2]})">${h.esc(ch)}</span>` : h.esc(ch);
        }
        t += line.replace(/\s+$/, '') + '\n'; hs += hl + '\n';
      }
      text = t; html = hs;
      pre.style.fontSize = S.fsize + 'px';
      pre.style.background = S.dark ? '#111' : '#fff'; pre.style.color = S.dark ? '#eee' : '#111';
      if (S.color) pre.innerHTML = hs; else pre.textContent = t;
    }, 60);
    const form = I.form([{ t: 'range', k: 'cols', l: 'Width (characters)', min: 20, max: 300 }, { t: 'select', k: 'set', l: 'Characters', o: [['standard', 'Standard  .:-=+*#%@'], ['detailed', 'Detailed (70 shades)'], ['blocks', 'Unicode blocks ░▒▓█'], ['simple', 'Simple  .oO@'], ['dots', 'Dots ·•●'], ['binary', 'Binary 0 1']] },
      { t: 'range', k: 'contrast', l: 'Contrast', min: -50, max: 100 }, { t: 'range', k: 'bright', l: 'Brightness', min: -60, max: 60 },
      { t: 'check', k: 'dark', l: 'Light text on dark background' }, { t: 'check', k: 'invert', l: 'Invert shading' }, { t: 'check', k: 'color', l: '🌈 Colored (HTML output)' }, { t: 'range', k: 'fsize', l: 'Preview font size', min: 3, max: 16, unit: 'px' }], S, () => run());
    const htmlDoc = () => `<!doctype html><meta charset="utf-8"><title>ASCII art</title><body style="margin:0;background:${S.dark ? '#111' : '#fff'};color:${S.dark ? '#eee' : '#111'}"><pre style="font:${S.fsize}px/1 monospace;letter-spacing:0">${S.color ? html : h.esc(text)}</pre></body>`;
    const work = el('div', { class: 'mmi-work', hidden: true }, el('div', { class: 'mm-card mmi-col' }, form, el('div', { class: 'mmi-btns' }, h.copyBtn(() => text, '📋 Copy text'), h.btn('⬇️ .txt', () => h.download(text, (src?.base || 'ascii') + '-ascii.txt', 'text/plain'), 'primary'), h.btn('⬇️ .html', () => h.download(htmlDoc(), (src?.base || 'ascii') + '-ascii.html', 'text/html'), 'small'))), el('div', { class: 'mm-card' }, pre));
    root.append(h.drop({ accept: 'image/*,.heic,.heif', label: 'Drop a picture to turn into text art', onFiles: fs => h.busy(null, async () => { src = await I.load(fs[0]); work.hidden = false; run(); }) }), work);
  });

  /* ================= icons: favicon / ico / app icons ================= */
  /** draw an icon design at size px. S: {mode:'image'|'text', text, font, weight, fg, bg, bgOn, shape, pad, img} */
  const iconDesign = (S, size) => {
    const c = I.mk(size, size), x = c.getContext('2d');
    const r = S.shape === 'circle' ? size / 2 : S.shape === 'rounded' ? size * 0.22 : S.shape === 'squircle' ? size * 0.32 : 0;
    if (S.bgOn) { x.fillStyle = S.bgType === 'gradient' ? (() => { const g = x.createLinearGradient(0, 0, size, size); g.addColorStop(0, S.bg); g.addColorStop(1, S.bg2); return g; })() : S.bg; I.round(x, 0, 0, size, size, r); x.fill(); }
    const inner = size * (1 - 2 * S.pad / 100);
    if (S.mode === 'image' && S.img) {
      x.save(); if (S.bgOn && r) { I.round(x, 0, 0, size, size, r); x.clip(); }
      const [w, hh] = I.fitDims(S.img.width, S.img.height, inner, inner); const im = S.img.width > w * 2 ? I.resize(S.img, w, hh) : S.img;
      x.imageSmoothingQuality = 'high'; x.drawImage(im, (size - w) / 2, (size - hh) / 2, w, hh); x.restore();
    } else {
      const t = S.text || '?'; let fs = inner; x.font = `${S.weight} ${fs}px ${I.fontStack(S.font)}`;
      const m = x.measureText(t), mw = m.width, mh = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) || fs * 0.75;
      fs = fs * Math.min(inner / mw, inner / mh) * 0.98; x.font = `${S.weight} ${fs}px ${I.fontStack(S.font)}`;
      const m2 = x.measureText(t); x.fillStyle = S.fg; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
      x.fillText(t, size / 2 + (m2.actualBoundingBoxLeft - m2.actualBoundingBoxRight) / 2, size / 2 + (m2.actualBoundingBoxAscent - m2.actualBoundingBoxDescent) / 2);
    }
    return c;
  };
  const iconForm = (S, onChange, opts = {}) => I.form([
    opts.noMode ? null : { t: 'seg', k: 'mode', l: 'Make it from', o: [['text', '🔤 Letters / emoji'], ['image', '🖼️ An image']] },
    { t: 'html', node: opts.drop, show: s => s.mode === 'image' },
    { t: 'text', k: 'text', l: 'Letters or emoji (1–3 work best)', show: s => s.mode === 'text' },
    { t: 'row', show: s => s.mode === 'text', items: [{ t: 'select', k: 'font', l: 'Font', o: I.FONTS }, { t: 'select', k: 'weight', l: 'Weight', num: true, o: [[400, 'Regular'], [700, 'Bold'], [900, 'Black']] }] },
    { t: 'color', k: 'fg', l: 'Letter color', show: s => s.mode === 'text' },
    { t: 'check', k: 'bgOn', l: 'Background shape' },
    { t: 'seg', k: 'shape', l: 'Shape', o: [['square', 'Square'], ['rounded', 'Rounded'], ['squircle', 'Squircle'], ['circle', 'Circle']], show: s => s.bgOn },
    { t: 'seg', k: 'bgType', l: 'Fill', o: [['solid', 'Solid'], ['gradient', 'Gradient']], show: s => s.bgOn },
    { t: 'row', show: s => s.bgOn, items: [{ t: 'color', k: 'bg', l: 'Color' }, { t: 'color', k: 'bg2', l: 'Second', show: s => s.bgType === 'gradient' }] },
    { t: 'range', k: 'pad', l: 'Padding', min: 0, max: 35, unit: '%' },
  ].filter(Boolean), S, onChange);
  const iconDefaults = (mode) => ({ mode, text: 'M', font: 'Fredoka', weight: 700, fg: '#fcc005', bgOn: true, shape: 'rounded', bgType: 'solid', bg: '#481194', bg2: '#7a3fd6', pad: 12, img: null });
  const sizesRow = (S, sizes) => el('div', { class: 'mmi-btns', style: 'align-items:flex-end;gap:14px' }, ...sizes.map(s => { const c = iconDesign(S, s); c.style.cssText = `width:${Math.max(s, 16)}px;height:${Math.max(s, 16)}px;image-rendering:${s < 48 ? 'pixelated' : 'auto'}`; return el('div', { style: 'text-align:center;font-size:12px' }, c, el('div', { class: 'mm-muted' }, s + 'px')); }));
  const iconShell = (root, o) => {
    const S = Object.assign(iconDefaults(o.mode), o.state || {});
    const prev = el('div', { class: 'mmi-col' });
    const imgDrop = h.drop({ accept: 'image/*,.svg', label: 'Drop a logo (square PNG or SVG is best)', onFiles: fs => h.busy(null, async () => { const s = await I.load(fs[0]); S.img = s.canvas; S.mode = 'image'; S.name = s.base; form.pull(); paint(); }) });
    const paint = h.debounce(async () => { await I.loadFont(`${S.weight} 40px ${I.fontStack(S.font)}`); const big = iconDesign(S, 256); big.style.cssText = 'width:192px;height:192px;border-radius:12px;background:repeating-conic-gradient(var(--soft) 0 25%,var(--field) 0 50%) 0 0/16px 16px'; prev.replaceChildren(big, sizesRow(S, o.previewSizes || [16, 32, 48, 64]), o.after ? o.after(S) : ''); }, 60);
    const form = iconForm(S, () => paint(), { drop: imgDrop, noMode: o.noMode });
    root.append(...[o.note ? h.note(o.note) : null, el('div', { class: 'mmi-work' }, el('div', { class: 'mm-card mmi-col' }, form, o.controls ? o.controls(S, paint) : null, el('div', { class: 'mmi-btns' }, ...o.buttons(S))), el('div', { class: 'mm-card' }, prev))].filter(Boolean));
    paint();
    return S;
  };
  const ensure = S => { if (S.mode === 'image' && !S.img) throw new Error('Drop an image first (or switch to letters)'); };
  const pngOf = async (S, s) => await h.toBlob(iconDesign(S, s), 'image/png');
  const faviconPack = async (S, name) => {
    ensure(S); await I.loadFont(`${S.weight} 40px ${I.fontStack(S.font)}`);
    const ico = await I.encodeICO([16, 32, 48].map(s => iconDesign(S, s)));
    const opaque = Object.assign({}, S, { bgOn: true, shape: 'square', bg: S.bgOn ? S.bg : '#ffffff', bgType: S.bgOn ? S.bgType : 'solid' });
    const files = [{ name: 'favicon.ico', data: ico }, { name: 'favicon-16x16.png', data: await pngOf(S, 16) }, { name: 'favicon-32x32.png', data: await pngOf(S, 32) }, { name: 'favicon-48x48.png', data: await pngOf(S, 48) },
      { name: 'apple-touch-icon.png', data: await pngOf(opaque, 180) }, { name: 'android-chrome-192x192.png', data: await pngOf(S, 192) }, { name: 'android-chrome-512x512.png', data: await pngOf(S, 512) },
      { name: 'site.webmanifest', data: JSON.stringify({ name: name || 'My site', short_name: name || 'Site', icons: [{ src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' }, { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' }], theme_color: S.bgOn ? S.bg : '#ffffff', background_color: '#ffffff', display: 'standalone' }, null, 2) },
      { name: 'snippet.html', data: SNIP }];
    return files;
  };
  const SNIP = `<link rel="icon" href="/favicon.ico" sizes="any">\n<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">\n<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">\n<link rel="manifest" href="/site.webmanifest">`;
  const favTool = (id, mode) => I.def(id, root => {
    const meta = { name: 'My site' };
    const S = iconShell(root, {
      mode, note: mode === 'text' ? 'Type a letter, initials or paste an emoji 🎈. Everything is drawn on your device.' : null,
      controls: () => I.form([{ t: 'text', k: 'name', l: 'Site name (for the web manifest)' }], meta),
      previewSizes: [16, 32, 48, 180],
      after: () => el('div', { class: 'mmi-col', style: 'margin-top:12px' }, el('b', null, 'Paste into your <head>:'), h.out({ text: SNIP }), h.copyBtn(SNIP, '📋 Copy HTML')),
      buttons: S => [
        h.btn('📦 Download favicon pack', e => h.busy(e.currentTarget, async () => h.download(await h.zip(await faviconPack(S, meta.name)), 'favicon-pack.zip')), 'primary'),
        h.btn('favicon.ico', e => h.busy(e.currentTarget, async () => { ensure(S); h.download(await I.encodeICO([16, 32, 48].map(s => iconDesign(S, s))), 'favicon.ico'); }), 'small'),
        h.btn('512 PNG', e => h.busy(e.currentTarget, async () => { ensure(S); h.download(await pngOf(S, 512), 'icon-512.png'); }), 'small'),
        h.btn('SVG', () => { ensure(S); if (S.mode === 'image') { const c = iconDesign(S, 256); h.download(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><image href="${c.toDataURL()}" width="256" height="256"/></svg>`, 'favicon.svg', 'image/svg+xml'); return; } const r = S.shape === 'circle' ? 50 : S.shape === 'rounded' ? 22 : S.shape === 'squircle' ? 32 : 0; h.download(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${S.bgOn ? `<rect width="100" height="100" rx="${r}" fill="${S.bg}"/>` : ''}<text x="50" y="50" text-anchor="middle" dominant-baseline="central" font-family="${S.font}, sans-serif" font-weight="${S.weight}" font-size="${Math.round(76 * (1 - S.pad / 50)) / Math.max(1, [...S.text].length * 0.62)}" fill="${S.fg}">${h.esc(S.text)}</text></svg>`, 'favicon.svg', 'image/svg+xml'); }, 'small')],
    });
    void S;
  });
  favTool('favicon-generator', 'image');
  favTool('text-favicon', 'text');
  I.def('image-to-ico', root => {
    const sel = { s16: true, s24: true, s32: true, s48: true, s64: true, s128: true, s256: true };
    const S = iconShell(root, {
      mode: 'image', noMode: true, note: 'Makes a real multi-size Windows .ico file (PNG-compressed entries, supported by Windows Vista and newer and by every browser).',
      controls: () => I.form([el('b', null, 'Sizes inside the .ico'), { t: 'row', items: [16, 24, 32, 48, 64, 128, 256].map(s => ({ t: 'check', k: 's' + s, l: s + '' })) }], sel),
      previewSizes: [16, 32, 48, 64],
      state: { bgOn: false, pad: 0 },
      buttons: S => [h.btn('⬇️ Download .ico', e => h.busy(e.currentTarget, async () => { ensure(S); const sizes = [16, 24, 32, 48, 64, 128, 256].filter(s => sel['s' + s]); if (!sizes.length) throw new Error('Pick at least one size'); h.download(await I.encodeICO(sizes.map(s => iconDesign(S, s))), (S.name || 'icon') + '.ico'); }), 'primary')],
    });
    void S;
  });
  I.def('app-icon-generator', root => {
    const IOS = [[20, 2], [20, 3], [29, 2], [29, 3], [38, 2], [38, 3], [40, 2], [40, 3], [60, 2], [60, 3], [64, 2], [64, 3], [68, 2], [76, 2], [83.5, 2], [1024, 1]];
    const AND = [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]];
    const opt = { ios: true, android: true, round: true, web: true };
    const S = iconShell(root, {
      mode: 'image', note: 'One square image (1024×1024 is ideal) becomes every launcher icon size. iOS icons get a solid background because Apple does not allow transparency.',
      state: { bgOn: false, bg: '#ffffff', shape: 'square', pad: 0 },
      controls: () => I.form([{ t: 'check', k: 'ios', l: 'iOS / iPadOS (AppIcon.appiconset + Contents.json)' }, { t: 'check', k: 'android', l: 'Android mipmap folders' }, { t: 'check', k: 'round', l: 'Android round icons too', show: s => s.android }, { t: 'check', k: 'web', l: 'Web / PWA icons (192, 512, maskable)' }], opt),
      previewSizes: [29, 48, 60, 120],
      buttons: S => [h.btn('📦 Download all icons (ZIP)', e => h.busy(e.currentTarget, async () => {
        ensure(S); const files = [];
        if (opt.ios) {
          const iosS = Object.assign({}, S, { bgOn: true, shape: 'square', bg: S.bgOn ? S.bg : '#ffffff' }), images = [], done = {};
          for (const [pt, sc] of IOS) { const px = Math.round(pt * sc), fn = `icon-${px}.png`; if (!done[px]) { done[px] = 1; files.push({ name: `ios/AppIcon.appiconset/${fn}`, data: await pngOf(iosS, px) }); } images.push({ size: `${pt}x${pt}`, idiom: pt === 1024 ? 'ios-marketing' : 'universal', filename: fn, scale: sc + 'x', platform: 'ios' }); }
          files.push({ name: 'ios/AppIcon.appiconset/Contents.json', data: JSON.stringify({ images, info: { version: 1, author: 'magic-site' } }, null, 2) });
        }
        if (opt.android) for (const [d, px] of AND) { files.push({ name: `android/mipmap-${d}/ic_launcher.png`, data: await pngOf(S, px) }); if (opt.round) files.push({ name: `android/mipmap-${d}/ic_launcher_round.png`, data: await pngOf(Object.assign({}, S, { shape: 'circle', bgOn: true, bg: S.bgOn ? S.bg : '#ffffff' }), px) }); }
        if (opt.android) files.push({ name: 'android/playstore-icon-512.png', data: await pngOf(S, 512) });
        if (opt.web) { files.push({ name: 'web/icon-192.png', data: await pngOf(S, 192) }, { name: 'web/icon-512.png', data: await pngOf(S, 512) }, { name: 'web/maskable-512.png', data: await pngOf(Object.assign({}, S, { bgOn: true, shape: 'square', pad: Math.max(S.pad, 12), bg: S.bgOn ? S.bg : '#ffffff' }), 512) }); }
        if (!files.length) throw new Error('Tick at least one platform');
        h.download(await h.zip(files), 'app-icons.zip'); h.toast(files.length + ' icons saved ✨');
      }), 'primary')],
    });
    void S;
  });

  /* ================= Color blindness preview ================= */
  const CB = {
    protan: ['Protanopia (red-blind)', [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998]],
    deutan: ['Deuteranopia (green-blind)', [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.011820, 0.042940, 0.968881]],
    tritan: ['Tritanopia (blue-blind)', [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.303900]],
    achroma: ['Achromatopsia (no color)', null],
  };
  const toLin = new Float32Array(256); for (let i = 0; i < 256; i++) { const v = i / 255; toLin[i] = v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  const toS = v => { v = clamp(v, 0, 1); return 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); };
  I.simulateCB = (src, type, sev = 1) => I.px(src, d => {
    const M = CB[type][1];
    for (let i = 0; i < d.length; i += 4) {
      const r = toLin[d[i]], g = toLin[d[i + 1]], b = toLin[d[i + 2]]; let R, G, B;
      if (!M) { R = G = B = 0.2126 * r + 0.7152 * g + 0.0722 * b; } else { R = M[0] * r + M[1] * g + M[2] * b; G = M[3] * r + M[4] * g + M[5] * b; B = M[6] * r + M[7] * g + M[8] * b; }
      d[i] = toS(r + (R - r) * sev); d[i + 1] = toS(g + (G - g) * sev); d[i + 2] = toS(b + (B - b) * sev);
    }
  });
  I.def('image-color-blindness', root => {
    let src = null, sims = {};
    const S = { sev: 100 };
    const grid = el('div', { class: 'mmi-grid4' });
    const run = h.debounce(() => {
      if (!src) return; const base = I.fit(src.canvas, 900); grid.innerHTML = '';
      grid.append(el('figure', { class: 'mmi-fig' }, I.clone(base), el('figcaption', null, 'Original (typical vision)')));
      for (const k of Object.keys(CB)) { sims[k] = I.simulateCB(base, k, S.sev / 100); grid.append(el('figure', { class: 'mmi-fig' }, sims[k], el('figcaption', null, CB[k][0]), h.btn('⬇️', e => h.busy(e.currentTarget, async () => h.download(await h.toBlob(I.simulateCB(src.canvas, k, S.sev / 100)), `${src.base}-${k}.png`)), 'small'))); }
    }, 120);
    const sheet = async () => { const base = I.fit(src.canvas, 1000), w = base.width, hh = base.height, pad = 20, cap = 40; const c = I.mk(w * 2 + pad * 3, (hh + cap) * 3 + pad * 4), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); await I.loadFont('600 20px Fredoka'); const all = [['Original', base], ...Object.keys(CB).map(k => [CB[k][0], I.simulateCB(base, k, S.sev / 100)])]; all.forEach(([t, im], i) => { const col = i % 2, row = Math.floor(i / 2), px = pad + col * (w + pad), py = pad + row * (hh + cap + pad); x.drawImage(im, px, py); x.fillStyle = '#1f0341'; x.font = `600 22px ${I.fontStack('Fredoka')}`; x.fillText(t, px, py + hh + 28); }); h.download(await h.toBlob(c), `${src.base}-color-vision.png`); };
    const form = I.form([{ t: 'range', k: 'sev', l: 'Severity', min: 10, max: 100, unit: '%', hint: '100% is full color blindness; lower values show milder "anomalous" vision.' }], S, () => run());
    const work = el('div', { class: 'mmi-col', hidden: true }, h.card(form, el('div', { class: 'mmi-btns', style: 'margin-top:10px' }, h.btn('⬇️ Download comparison sheet', e => h.busy(e.currentTarget, sheet), 'primary'))), grid);
    root.append(h.note('About 1 in 12 boys and 1 in 200 girls see color differently. Check that charts, maps and slides still make sense: use labels and patterns, not just red vs green.'),
      h.drop({ accept: 'image/*,.heic,.heif', label: 'Drop a chart, slide or screenshot', onFiles: fs => h.busy(null, async () => { src = await I.load(fs[0]); work.hidden = false; run(); }) }), work);
  });
})();
