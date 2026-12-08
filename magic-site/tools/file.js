/* Mr. Morris' Magic Site: file tools (archives, hex, hashing, renaming, folder overviews). Everything stays in the browser. */
(function () {
  'use strict';
  let h = MM.h; const el = (...a) => h.el(...a);
  const T = (id, fn) => MM.tool(id, (root, hh) => { h = hh; return fn(root, hh); });

  if (!document.getElementById('mmf-css')) document.head.append(h.el('style', { id: 'mmf-css', html: `
.mmf-tree{font-size:14px;max-height:520px;overflow:auto;border:2.5px solid var(--line);border-radius:11px;background:var(--field)}
.mmf-row{display:flex;align-items:center;gap:8px;padding:4px 10px;border-bottom:1px solid color-mix(in srgb,var(--line) 15%,transparent)}
.mmf-row:hover{background:var(--soft)}
.mmf-row .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer}
.mmf-row .sz{color:var(--muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.mmf-row.dir .nm{font-weight:700}
.mmf-row.on{background:color-mix(in srgb,var(--gold) 35%,transparent)}
.mmf-hex{font:13px/20px var(--mono);height:62vh;overflow:auto;position:relative;border:2.5px solid var(--line);border-radius:11px;background:var(--field);outline:none}
.mmf-hex .rows{position:sticky;top:0;padding:0 10px}
.mmf-hex .r{display:flex;gap:16px;white-space:pre;height:20px}
.mmf-hex .o{color:var(--muted);user-select:none}
.mmf-hex .b span,.mmf-hex .a span{cursor:pointer;border-radius:3px}
.mmf-hex .b span{padding:0 1px}
.mmf-hex span.sel{background:var(--gold);color:var(--plum)}
.mmf-hex span.hit{background:color-mix(in srgb,var(--teal) 55%,transparent)}
.mmf-hex span.z{color:color-mix(in srgb,var(--muted) 60%,transparent)}
.mmf-hex .a{color:var(--purple-l)}
.mmf-insp td:first-child{white-space:nowrap}.mmf-insp td:last-child{word-break:break-all}
[data-theme="dark"] .mmf-hex .a{color:var(--teal)}
.mmf-bars div{display:grid;grid-template-columns:minmax(120px,240px) 1fr 120px;gap:8px;align-items:center;margin:3px 0;font-size:14px}
.mmf-bars i{display:block;height:14px;border-radius:7px;background:var(--teal);min-width:2px}
.mmf-bars span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mmf-bars b{text-align:right;font-variant-numeric:tabular-nums}
.mmf-bars a{cursor:pointer}
.mmf-diff{font:13px/1.5 var(--mono);white-space:pre-wrap;max-height:480px;overflow:auto;border:2.5px solid var(--line);border-radius:11px;background:var(--field);padding:8px}
.mmf-diff .add{background:color-mix(in srgb,var(--teal) 30%,transparent)}
.mmf-diff .del{background:color-mix(in srgb,var(--coral) 30%,transparent);text-decoration:line-through}
.mmf-ok{color:#0f8a5f;font-weight:800}.mmf-bad{color:var(--coral);font-weight:800}
` }));

  /* ============================ shared helpers ============================ */
  const hex2 = b => b.toString(16).padStart(2, '0').toUpperCase();
  const toHex = (bytes, sep = '') => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join(sep);
  const fmtDate = d => d ? d.toLocaleString([], { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-';
  const pathOf = f => f.webkitRelativePath || f.relPath || f.name;

  /* CRC32 + MD5 (small, in-house) */
  const CRC = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[i] = c >>> 0; }
  const crc32 = (bytes, crc = 0) => { crc = ~crc >>> 0; for (let i = 0; i < bytes.length; i++) crc = CRC[(crc ^ bytes[i]) & 255] ^ (crc >>> 8); return (~crc >>> 0); };
  const MD5K = new Int32Array(64), MD5S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  for (let i = 0; i < 64; i++) MD5K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) | 0;
  function md5(data) {
    const n = data.length, len = Math.ceil((n + 9) / 64) * 64; const buf = new Uint8Array(len); buf.set(data); buf[n] = 0x80;
    const dv = new DataView(buf.buffer); dv.setUint32(len - 8, (n * 8) >>> 0, true); dv.setUint32(len - 4, Math.floor(n / 536870912), true);
    let a0 = 0x67452301, b0 = 0xefcdab89 | 0, c0 = 0x98badcfe | 0, d0 = 0x10325476; const M = new Int32Array(16);
    for (let off = 0; off < len; off += 64) {
      for (let i = 0; i < 16; i++) M[i] = dv.getInt32(off + i * 4, true);
      let A = a0, B = b0, C = c0, D = d0;
      for (let i = 0; i < 64; i++) {
        let F, g; if (i < 16) { F = (B & C) | (~B & D); g = i; } else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) & 15; } else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) & 15; } else { F = C ^ (B | ~D); g = (7 * i) & 15; }
        F = (F + A + MD5K[i] + M[g]) | 0; const s = MD5S[(i >> 4) * 4 + (i & 3)]; A = D; D = C; C = B; B = (B + ((F << s) | (F >>> (32 - s)))) | 0;
      }
      a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
    }
    const out = new Uint8Array(16), ov = new DataView(out.buffer); [a0, b0, c0, d0].forEach((v, i) => ov.setInt32(i * 4, v, true)); return out;
  }
  const sha = async (alg, buf) => toHex(new Uint8Array(await crypto.subtle.digest(alg, buf)));

  /* ---------------- file type detection by magic bytes ---------------- */
  const CATS = { image: '🖼️ Images', video: '🎬 Video', audio: '🎵 Audio', doc: '📄 Documents', archive: '🗜️ Archives', code: '💻 Code & text', data: '📊 Data', font: '🔤 Fonts', exe: '⚙️ Programs', other: '📦 Other' };
  const MAGIC = [
    [0, '89504E470D0A1A0A', 'PNG image', 'image/png', 'png', 'image'], [0, 'FFD8FF', 'JPEG image', 'image/jpeg', 'jpg jpeg', 'image'], [0, '474946383761', 'GIF image', 'image/gif', 'gif', 'image'], [0, '474946383961', 'GIF image', 'image/gif', 'gif', 'image'],
    [0, '52494646........57454250', 'WebP image', 'image/webp', 'webp', 'image'], [0, '424D', 'BMP image', 'image/bmp', 'bmp', 'image'], [0, '00000100', 'Windows icon', 'image/x-icon', 'ico', 'image'], [0, '00000200', 'Windows cursor', 'image/x-icon', 'cur', 'image'],
    [0, '49492A00', 'TIFF image', 'image/tiff', 'tif tiff dng nef cr2 arw', 'image'], [0, '4D4D002A', 'TIFF image', 'image/tiff', 'tif tiff', 'image'], [0, '38425053', 'Photoshop document', 'image/vnd.adobe.photoshop', 'psd', 'image'],
    [0, 'FF0A', 'JPEG XL image', 'image/jxl', 'jxl', 'image'], [0, '0000000C4A584C200D0A870A', 'JPEG XL image', 'image/jxl', 'jxl', 'image'], [0, '0000000C6A5020200D0A870A', 'JPEG 2000 image', 'image/jp2', 'jp2', 'image'], [0, '762F3101', 'OpenEXR image', 'image/x-exr', 'exr', 'image'], [0, '49492BBC', 'JPEG XR image', 'image/jxr', 'jxr', 'image'],
    [4, '667479706865', 'HEIC image', 'image/heic', 'heic heif', 'image'], [4, '667479706D696631', 'HEIF image', 'image/heif', 'heif heic', 'image'], [4, '6674797061766966', 'AVIF image', 'image/avif', 'avif', 'image'], [4, '667479706D736631', 'HEIF image sequence', 'image/heif-sequence', 'heifs', 'image'],
    [4, '6674797071742020', 'QuickTime movie', 'video/quicktime', 'mov', 'video'], [4, '667479704D344120', 'M4A audio', 'audio/mp4', 'm4a', 'audio'], [4, '667479704D344220', 'M4B audiobook', 'audio/mp4', 'm4b', 'audio'], [4, '667479703367', '3GP video', 'video/3gpp', '3gp', 'video'], [4, '66747970', 'MP4 video', 'video/mp4', 'mp4 m4v', 'video'],
    [0, '1A45DFA3', 'Matroska / WebM video', 'video/x-matroska', 'mkv webm', 'video'], [0, '52494646........41564920', 'AVI video', 'video/x-msvideo', 'avi', 'video'], [0, '464C5601', 'Flash video', 'video/x-flv', 'flv', 'video'], [0, '3026B2758E66CF11', 'Windows Media', 'video/x-ms-asf', 'wmv wma asf', 'video'], [0, '000001BA', 'MPEG video', 'video/mpeg', 'mpg mpeg vob', 'video'], [0, '000001B3', 'MPEG video', 'video/mpeg', 'mpg mpeg', 'video'],
    [0, '494433', 'MP3 audio', 'audio/mpeg', 'mp3', 'audio'], [0, 'FFFB', 'MP3 audio', 'audio/mpeg', 'mp3', 'audio'], [0, 'FFF3', 'MP3 audio', 'audio/mpeg', 'mp3', 'audio'], [0, 'FFF2', 'MP3 audio', 'audio/mpeg', 'mp3', 'audio'], [0, 'FFF1', 'AAC audio', 'audio/aac', 'aac', 'audio'], [0, 'FFF9', 'AAC audio', 'audio/aac', 'aac', 'audio'],
    [0, '664C6143', 'FLAC audio', 'audio/flac', 'flac', 'audio'], [0, '4F676753', 'Ogg media', 'audio/ogg', 'ogg oga ogv opus', 'audio'], [0, '52494646........57415645', 'WAV audio', 'audio/wav', 'wav', 'audio'], [0, '464F524D........41494646', 'AIFF audio', 'audio/aiff', 'aif aiff', 'audio'], [0, '4D546864', 'MIDI music', 'audio/midi', 'mid midi', 'audio'], [0, '2321414D52', 'AMR audio', 'audio/amr', 'amr', 'audio'],
    [0, '25504446', 'PDF document', 'application/pdf', 'pdf', 'doc'], [0, '252150532D', 'PostScript', 'application/postscript', 'ps eps', 'doc'], [0, '7B5C727466', 'Rich Text document', 'application/rtf', 'rtf', 'doc'], [0, 'D0CF11E0A1B11AE1', 'Old Microsoft Office file (doc/xls/ppt/msg)', 'application/x-ole-storage', 'doc xls ppt msg', 'doc'], [0, '41542654464F524D', 'DjVu document', 'image/vnd.djvu', 'djvu', 'doc'],
    [0, '504B0304', 'ZIP archive', 'application/zip', 'zip', 'archive'], [0, '504B0506', 'ZIP archive (empty)', 'application/zip', 'zip', 'archive'], [0, '504B0708', 'ZIP archive (spanned)', 'application/zip', 'zip', 'archive'], [0, '526172211A0701', 'RAR 5 archive', 'application/vnd.rar', 'rar', 'archive'], [0, '526172211A07', 'RAR archive', 'application/vnd.rar', 'rar', 'archive'],
    [0, '377ABCAF271C', '7-Zip archive', 'application/x-7z-compressed', '7z', 'archive'], [0, '1F8B', 'GZIP compressed', 'application/gzip', 'gz tgz', 'archive'], [0, '425A68', 'BZIP2 compressed', 'application/x-bzip2', 'bz2', 'archive'], [0, 'FD377A585A00', 'XZ compressed', 'application/x-xz', 'xz', 'archive'], [0, '28B52FFD', 'Zstandard compressed', 'application/zstd', 'zst', 'archive'], [0, '04224D18', 'LZ4 compressed', 'application/x-lz4', 'lz4', 'archive'], [0, '4D534346', 'Windows cabinet', 'application/vnd.ms-cab-compressed', 'cab', 'archive'], [257, '7573746172', 'TAR archive', 'application/x-tar', 'tar', 'archive'], [0, '78617221', 'XAR archive', 'application/x-xar', 'xar pkg', 'archive'], [0, '213C617263683E', 'Unix archive / .deb', 'application/x-archive', 'a deb', 'archive'], [0, 'EDABEEDB', 'RPM package', 'application/x-rpm', 'rpm', 'archive'],
    [0, '4D5A', 'Windows program (EXE/DLL)', 'application/vnd.microsoft.portable-executable', 'exe dll sys scr', 'exe'], [0, '7F454C46', 'Linux program (ELF)', 'application/x-elf', 'elf so o', 'exe'], [0, 'CFFAEDFE', 'macOS program (Mach-O)', 'application/x-mach-binary', 'dylib', 'exe'], [0, 'CEFAEDFE', 'macOS program (Mach-O)', 'application/x-mach-binary', '', 'exe'], [0, 'FEEDFACF', 'macOS program (Mach-O)', 'application/x-mach-binary', '', 'exe'], [0, '0061736D', 'WebAssembly module', 'application/wasm', 'wasm', 'exe'], [0, '6465780A', 'Android DEX', 'application/x-dex', 'dex', 'exe'], [0, 'CAFEBABE', 'Java class / Mach-O universal', 'application/java-vm', 'class', 'exe'], [0, '2321', 'Script with #! line', 'text/x-shellscript', 'sh py pl rb', 'code'],
    [0, '53514C69746520666F726D6174203300', 'SQLite database', 'application/vnd.sqlite3', 'sqlite db sqlite3', 'data'], [0, '50415231', 'Parquet data', 'application/vnd.apache.parquet', 'parquet', 'data'], [0, '4F626A01', 'Avro data', 'application/avro', 'avro', 'data'], [0, 'D4C3B2A1', 'Network capture (pcap)', 'application/vnd.tcpdump.pcap', 'pcap', 'data'], [0, 'A1B2C3D4', 'Network capture (pcap)', 'application/vnd.tcpdump.pcap', 'pcap', 'data'], [0, '0A0D0D0A', 'Network capture (pcapng)', 'application/x-pcapng', 'pcapng', 'data'], [128, '4449434D', 'DICOM medical image', 'application/dicom', 'dcm', 'image'], [0, '424C454E444552', 'Blender file', 'application/x-blender', 'blend', 'data'], [0, '7265676600', 'Windows registry hive', 'application/octet-stream', 'dat', 'data'], [0, '4B444D56', 'VMware disk', 'application/x-vmdk', 'vmdk', 'data'], [0, '64383A616E6E6F756E6365', 'BitTorrent file', 'application/x-bittorrent', 'torrent', 'data'],
    [0, '0001000000', 'TrueType font', 'font/ttf', 'ttf', 'font'], [0, '4F54544F', 'OpenType font', 'font/otf', 'otf', 'font'], [0, '774F4646', 'WOFF web font', 'font/woff', 'woff', 'font'], [0, '774F4632', 'WOFF2 web font', 'font/woff2', 'woff2', 'font'], [0, '74746366', 'TrueType collection', 'font/collection', 'ttc', 'font'],
    [0, '465753', 'Flash SWF', 'application/x-shockwave-flash', 'swf', 'other'], [0, '435753', 'Flash SWF (compressed)', 'application/x-shockwave-flash', 'swf', 'other'], [0, '4C0000000114020000000000C000000000000046', 'Windows shortcut', 'application/x-ms-shortcut', 'lnk', 'other'], [0, '2D2D2D2D2D424547494E', 'PEM key / certificate', 'application/x-pem-file', 'pem crt key cer', 'data'], [0, '424547494E3A5643415244', 'Contact card (vCard)', 'text/vcard', 'vcf', 'data'], [0, '424547494E3A5643414C454E444152', 'Calendar (iCal)', 'text/calendar', 'ics', 'data'],
  ];
  const MAGIC_C = MAGIC.map(([o, hx, ...rest]) => [o, hx.match(/../g).map(x => x === '..' ? -1 : parseInt(x, 16)), ...rest]);
  const EXT_CAT = { image: 'jpg jpeg png gif webp bmp svg ico tif tiff heic heif avif psd raw dng cr2 nef arw jxl', video: 'mp4 mov m4v mkv webm avi wmv flv mpg mpeg 3gp ts mts', audio: 'mp3 wav flac ogg oga opus m4a aac wma aif aiff mid midi amr', doc: 'pdf doc docx odt rtf txt md pages xls xlsx ods ppt pptx odp key epub mobi csv tex', archive: 'zip rar 7z gz tgz bz2 xz tar zst cab iso dmg jar apk', code: 'js mjs ts jsx tsx html htm css scss json xml yaml yml py rb php java c h cpp cs go rs swift kt sh bat ps1 sql vue svelte ipynb lua r pl ini toml cfg conf log', data: 'sqlite db parquet avro pcap vcf ics pem key crt', font: 'ttf otf woff woff2 ttc eot', exe: 'exe dll msi app so dylib wasm class bin' };
  const extCat = {}; for (const c in EXT_CAT) for (const e of EXT_CAT[c].split(' ')) extCat[e] = c;
  const catOfName = name => extCat[h.ext(name)] || 'other';

  const isUtf8 = b => { try { new TextDecoder('utf-8', { fatal: true }).decode(b.length > 4 ? b.subarray(0, b.length - 4) : b); return true; } catch { return false; } };
  /** detect(bytes(head, ideally 64KB), name, zipNames?) → {type, mime, exts, cat, note} */
  const detect = (b, name = '', zipNames = null) => {
    for (const [o, sig, type, mime, exts, cat] of MAGIC_C) {
      if (b.length < o + sig.length) continue;
      let ok = true; for (let i = 0; i < sig.length; i++) if (sig[i] >= 0 && b[o + i] !== sig[i]) { ok = false; break; }
      if (!ok) continue;
      if (type === 'ZIP archive' && zipNames) {
        const has = p => zipNames.some(n => n === p || n.startsWith(p));
        if (has('word/')) return { type: 'Word document (DOCX)', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', exts: 'docx', cat: 'doc' };
        if (has('xl/')) return { type: 'Excel workbook (XLSX)', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', exts: 'xlsx', cat: 'doc' };
        if (has('ppt/')) return { type: 'PowerPoint (PPTX)', mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', exts: 'pptx', cat: 'doc' };
        if (has('AndroidManifest.xml')) return { type: 'Android app (APK)', mime: 'application/vnd.android.package-archive', exts: 'apk', cat: 'exe' };
        if (has('META-INF/MANIFEST.MF')) return { type: 'Java archive (JAR)', mime: 'application/java-archive', exts: 'jar', cat: 'exe' };
        if (has('mimetype')) { const t = new TextDecoder().decode(b.subarray(38, 120)); if (t.includes('epub')) return { type: 'EPUB e-book', mime: 'application/epub+zip', exts: 'epub', cat: 'doc' }; if (t.includes('opendocument.text')) return { type: 'OpenDocument text', mime: 'application/vnd.oasis.opendocument.text', exts: 'odt', cat: 'doc' }; if (t.includes('opendocument.spreadsheet')) return { type: 'OpenDocument spreadsheet', mime: 'application/vnd.oasis.opendocument.spreadsheet', exts: 'ods', cat: 'doc' }; if (t.includes('opendocument.presentation')) return { type: 'OpenDocument presentation', mime: 'application/vnd.oasis.opendocument.presentation', exts: 'odp', cat: 'doc' }; }
        if (has('manifest.json') && /\.(xpi|crx)$/i.test(name)) return { type: 'Browser extension', mime: 'application/zip', exts: 'xpi', cat: 'archive' };
      }
      if (type === 'MP4 video') { const brand = new TextDecoder('latin1').decode(b.subarray(8, 12)); if (/^M4A/.test(brand)) return { type: 'M4A audio', mime: 'audio/mp4', exts: 'm4a', cat: 'audio' }; }
      if (type.startsWith('Matroska')) { const t = new TextDecoder('latin1').decode(b.subarray(0, 64)); return t.includes('webm') ? { type: 'WebM video', mime: 'video/webm', exts: 'webm', cat: 'video' } : { type: 'Matroska video', mime: 'video/x-matroska', exts: 'mkv mka', cat: 'video' }; }
      if (type === 'Java class / Mach-O universal') { const major = (b[6] << 8) | b[7]; return major >= 45 && major < 100 ? { type: 'Java class file', mime: 'application/java-vm', exts: 'class', cat: 'exe' } : { type: 'macOS universal program', mime: 'application/x-mach-binary', exts: '', cat: 'exe' }; }
      return { type, mime, exts, cat };
    }
    if (b.length > 32774) { const t = new TextDecoder('latin1').decode(b.subarray(32769, 32774)); if (t === 'CD001') return { type: 'Disc image (ISO)', mime: 'application/x-iso9660-image', exts: 'iso', cat: 'archive' }; }
    if (b.length >= 376 && b[0] === 0x47 && b[188] === 0x47) return { type: 'MPEG transport stream', mime: 'video/mp2t', exts: 'ts mts m2ts', cat: 'video' };
    /* text-based formats */
    if (!b.length) return { type: 'Empty file', mime: 'application/x-empty', exts: '', cat: 'other' };
    let enc = null, start = 0;
    if (b[0] === 0xEF && b[1] === 0xBB && b[2] === 0xBF) { enc = 'UTF-8 with BOM'; start = 3; } else if (b[0] === 0xFF && b[1] === 0xFE) enc = 'UTF-16 LE'; else if (b[0] === 0xFE && b[1] === 0xFF) enc = 'UTF-16 BE';
    const sample = b.subarray(0, Math.min(b.length, 65536));
    let nul = 0; for (let i = 0; i < sample.length; i++) if (sample[i] === 0) nul++;
    if (!enc && nul > 0) return { type: 'Binary data', mime: 'application/octet-stream', exts: '', cat: 'other', note: 'no known signature' };
    const text = enc && enc.startsWith('UTF-16') ? new TextDecoder(enc === 'UTF-16 LE' ? 'utf-16le' : 'utf-16be').decode(sample) : new TextDecoder('utf-8').decode(sample.subarray(start));
    const t = text.trimStart().slice(0, 2000), tl = t.toLowerCase();
    const encName = enc || (isUtf8(sample) ? ([...sample].every(c => c < 128) ? 'ASCII' : 'UTF-8') : 'Windows-1252 / Latin-1');
    const T2 = (type, mime, exts, cat) => ({ type, mime, exts, cat, note: encName + ' text' });
    if (/^<!doctype html|^<html[\s>]/.test(tl)) return T2('HTML web page', 'text/html', 'html htm', 'code');
    if (/^<\?xml/.test(tl) || /^<svg[\s>]/.test(tl)) { if (tl.includes('<svg')) return T2('SVG vector image', 'image/svg+xml', 'svg', 'image'); if (tl.includes('<rss') || tl.includes('<feed')) return T2('RSS / Atom feed', 'application/rss+xml', 'rss xml', 'data'); if (tl.includes('<gpx')) return T2('GPS track (GPX)', 'application/gpx+xml', 'gpx', 'data'); if (tl.includes('<kml')) return T2('Map file (KML)', 'application/vnd.google-earth.kml+xml', 'kml', 'data'); return T2('XML document', 'application/xml', 'xml', 'code'); }
    if (/^[{[]/.test(t)) { try { JSON.parse(text.length < 65536 ? text : ''); return T2('JSON data', 'application/json', 'json', 'code'); } catch { if (b.length >= 65536) return T2('JSON data (probably)', 'application/json', 'json', 'code'); } }
    if (/^%!ps/i.test(t)) return T2('PostScript', 'application/postscript', 'ps eps', 'doc');
    if (/^@echo off|^rem /i.test(t)) return T2('Windows batch script', 'application/x-bat', 'bat cmd', 'code');
    if (/^\{\\rtf/.test(t)) return T2('Rich Text document', 'application/rtf', 'rtf', 'doc');
    if (/^(import |from \S+ import |def |class \w+[:(])/m.test(t)) return T2('Python source (probably)', 'text/x-python', 'py', 'code');
    if (/^(const|let|var|function|import|export) /m.test(t)) return T2('JavaScript source (probably)', 'text/javascript', 'js mjs', 'code');
    if (/^#{1,6} \S/m.test(t) && /\n/.test(t)) return T2('Markdown text (probably)', 'text/markdown', 'md', 'doc');
    const lines = t.split(/\r?\n/).slice(0, 6).filter(Boolean);
    if (lines.length >= 2 && [',', ';', '\t'].some(d => { const c = lines.map(l => l.split(d).length); return c[0] > 1 && c.every(x => x === c[0]); })) return T2('CSV / table data', 'text/csv', 'csv tsv', 'data');
    return T2('Plain text', 'text/plain', 'txt', 'code');
  };

  /* ---------------- archives: ZIP (own directory reader + fflate), TAR, TAR.GZ, GZ ---------------- */
  const decodeName = (bytes, utf8) => { if (utf8) return new TextDecoder().decode(bytes); try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { return new TextDecoder('windows-1252').decode(bytes); } };
  const dosDate = (d, t) => { if (!d) return null; const y = ((d >> 9) & 127) + 1980, mo = ((d >> 5) & 15) - 1, da = d & 31, hh = (t >> 11) & 31, mi = (t >> 5) & 63, s = (t & 31) * 2; return new Date(y, mo, da, hh, mi, s); };
  const METHOD = { 0: 'Stored', 8: 'Deflate', 9: 'Deflate64', 12: 'BZIP2', 14: 'LZMA', 93: 'Zstandard', 95: 'XZ', 98: 'PPMd', 99: 'AES encrypted' };
  async function readZip(file) {
    const size = file.size; const tailLen = Math.min(size, 65557 + 22);
    const tail = new Uint8Array(await file.slice(size - tailLen).arrayBuffer()); const tv = new DataView(tail.buffer);
    let eo = -1; for (let i = tail.length - 22; i >= 0; i--) if (tv.getUint32(i, true) === 0x06054b50) { eo = i; break; }
    if (eo < 0) throw new Error('This ZIP file is damaged or incomplete (no directory at the end).');
    let count = tv.getUint16(eo + 10, true), cdSize = tv.getUint32(eo + 12, true), cdOff = tv.getUint32(eo + 16, true);
    const comment = new TextDecoder().decode(tail.subarray(eo + 22, eo + 22 + tv.getUint16(eo + 20, true)));
    if ((cdOff === 0xFFFFFFFF || count === 0xFFFF) && eo >= 20 && tv.getUint32(eo - 20, true) === 0x07064b50) {
      const z64 = Number(tv.getBigUint64(eo - 12, true)); const zb = new DataView(await file.slice(z64, z64 + 56).arrayBuffer());
      if (zb.getUint32(0, true) === 0x06064b50) { count = Number(zb.getBigUint64(32, true)); cdSize = Number(zb.getBigUint64(40, true)); cdOff = Number(zb.getBigUint64(48, true)); }
    }
    const cd = new Uint8Array(await file.slice(cdOff, cdOff + cdSize).arrayBuffer()); const dv = new DataView(cd.buffer);
    const entries = []; let p = 0;
    const ff = await h.vendor('fflate');
    for (let i = 0; i < count && p + 46 <= cd.length; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const flags = dv.getUint16(p + 8, true), method = dv.getUint16(p + 10, true), time = dv.getUint16(p + 12, true), date = dv.getUint16(p + 14, true), crc = dv.getUint32(p + 16, true);
      let csize = dv.getUint32(p + 20, true), usize = dv.getUint32(p + 24, true); const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true);
      const ext = dv.getUint32(p + 38, true); let off = dv.getUint32(p + 42, true);
      const name = decodeName(cd.subarray(p + 46, p + 46 + nl), flags & 0x800);
      let xp = p + 46 + nl; const xe = xp + xl;
      while (xp + 4 <= xe) { const id = dv.getUint16(xp, true), sz = dv.getUint16(xp + 2, true); if (id === 1) { let q = xp + 4; if (usize === 0xFFFFFFFF) { usize = Number(dv.getBigUint64(q, true)); q += 8; } if (csize === 0xFFFFFFFF) { csize = Number(dv.getBigUint64(q, true)); q += 8; } if (off === 0xFFFFFFFF) { off = Number(dv.getBigUint64(q, true)); } } xp += 4 + sz; }
      const dir = name.endsWith('/') || ((ext >>> 16) & 0o170000) === 0o040000;
      const ent = {
        name, dir, size: usize, csize, method, methodName: METHOD[method] || 'method ' + method, date: dosDate(date, time), crc, encrypted: !!(flags & 1),
        get: async () => {
          if (ent.encrypted) throw new Error(`“${name}” is password-protected; this tool can’t open encrypted ZIP entries.`);
          const lh = new DataView(await file.slice(off, off + 30).arrayBuffer()); if (lh.getUint32(0, true) !== 0x04034b50) throw new Error('Damaged entry: ' + name);
          const start = off + 30 + lh.getUint16(26, true) + lh.getUint16(28, true); const raw = new Uint8Array(await file.slice(start, start + csize).arrayBuffer());
          if (method === 0) return raw; if (method === 8) return ff.inflateSync(raw, { out: new Uint8Array(usize) });
          throw new Error(`“${name}” uses ${ent.methodName} compression, which browsers can’t unpack.`);
        },
      };
      entries.push(ent); p = xe + cl;
    }
    return { kind: 'ZIP', entries, comment };
  }
  function readTar(bytes) {
    const entries = []; let p = 0, longName = null, pax = {};
    const str = (o, n) => { let e = o; while (e < o + n && bytes[e]) e++; return new TextDecoder().decode(bytes.subarray(o, e)); };
    const oct = (o, n) => parseInt(str(o, n).trim() || '0', 8) || 0;
    while (p + 512 <= bytes.length) {
      if (bytes.subarray(p, p + 512).every(x => x === 0)) break;
      const type = String.fromCharCode(bytes[p + 156] || 48); let size = oct(p + 124, 12);
      if (bytes[p + 124] & 0x80) { size = 0; for (let i = 1; i < 12; i++) size = size * 256 + bytes[p + 124 + i]; }
      const data = bytes.subarray(p + 512, p + 512 + size);
      let name = str(p, 100); const prefix = str(p + 345, 155); if (bytes[p + 257] === 0x75 && prefix) name = prefix + '/' + name;
      if (type === 'L') { longName = new TextDecoder().decode(data).replace(/\0+$/, ''); }
      else if (type === 'x' || type === 'g') { const t = new TextDecoder().decode(data); for (const m of t.matchAll(/\d+ ([^=]+)=([^\n]*)\n/g)) pax[m[1]] = m[2]; }
      else {
        if (longName) name = longName; if (pax.path) name = pax.path; if (pax.size) size = +pax.size;
        const d = new Uint8Array(data);
        entries.push({ name: name + (type === '5' && !name.endsWith('/') ? '/' : ''), dir: type === '5', size, csize: size, methodName: type === '2' ? 'Symlink' : 'Stored', date: new Date(oct(p + 136, 12) * 1000), get: async () => d });
        longName = null; pax = {};
      }
      p += 512 + Math.ceil(size / 512) * 512;
    }
    return entries;
  }
  async function readArchive(file) {
    const head = new Uint8Array(await file.slice(0, 512).arrayBuffer());
    if (head[0] === 0x50 && head[1] === 0x4B) return readZip(file);
    const ff = await h.vendor('fflate');
    if (head[0] === 0x1F && head[1] === 0x8B) {
      const out = ff.gunzipSync(new Uint8Array(await file.arrayBuffer()));
      if (out.length > 262 && new TextDecoder().decode(out.subarray(257, 262)) === 'ustar') return { kind: 'TAR.GZ', entries: readTar(out) };
      let name = file.name.replace(/\.gz$/i, '') || 'file'; if (head[3] & 8) { let e = 10; if (head[3] & 4) e += 2 + head[10] + (head[11] << 8); let s = e; while (head[e]) e++; name = new TextDecoder().decode(head.subarray(s, e)) || name; }
      return { kind: 'GZIP', entries: [{ name, dir: false, size: out.length, csize: file.size, methodName: 'Deflate', date: new Date(file.lastModified), get: async () => out }] };
    }
    if (head.length >= 262 && new TextDecoder().decode(head.subarray(257, 262)) === 'ustar' || /\.tar$/i.test(file.name)) return { kind: 'TAR', entries: readTar(new Uint8Array(await file.arrayBuffer())) };
    const d = detect(head, file.name);
    throw new Error(d.cat === 'archive' ? `${d.type} files can’t be opened here. ZIP, TAR, TAR.GZ and GZ work.` : 'This is not an archive I can open (try ZIP, TAR, TAR.GZ or GZ).');
  }

  /* build a nested tree from flat paths */
  const buildTree = entries => {
    const root = { name: '', path: '', dirs: new Map(), files: [], size: 0, csize: 0, count: 0 };
    for (const e of entries) {
      const parts = e.name.replace(/\/+$/, '').split('/').filter(Boolean); let node = root;
      for (let i = 0; i < parts.length - (e.dir ? 0 : 1); i++) { const k = parts[i]; if (!node.dirs.has(k)) node.dirs.set(k, { name: k, path: parts.slice(0, i + 1).join('/') + '/', dirs: new Map(), files: [], size: 0, csize: 0, count: 0 }); node = node.dirs.get(k); }
      if (!e.dir) { node.files.push(e); let n = root; n.size += e.size; n.csize += e.csize || 0; n.count++; for (let i = 0; i < parts.length - 1; i++) { n = n.dirs.get(parts[i]); n.size += e.size; n.csize += e.csize || 0; n.count++; } }
    }
    return root;
  };
  const preview = async (name, bytes, box) => {
    box.innerHTML = '';
    const d = detect(bytes.subarray(0, 65536), name);
    box.append(h.note(`${name} · ${h.fmtBytes(bytes.length)} · ${d.type}`));
    if (d.cat === 'image' && /png|jpeg|gif|webp|bmp|svg|avif|icon/.test(d.mime)) { const url = URL.createObjectURL(new Blob([bytes], { type: d.mime })); box.append(el('img', { class: 'mm-preview', src: url, alt: name })); return; }
    if (d.cat === 'audio' || d.cat === 'video') { const url = URL.createObjectURL(new Blob([bytes], { type: d.mime })); box.append(el(d.cat === 'audio' ? 'audio' : 'video', { src: url, controls: true, style: 'max-width:100%' })); return; }
    if (d.note && /text/.test(d.note)) { const t = new TextDecoder().decode(bytes.subarray(0, 200000)); box.append(h.out({ text: t + (bytes.length > 200000 ? '\n…(first 200 KB shown)' : '') })); return; }
    const rows = []; for (let i = 0; i < Math.min(bytes.length, 512); i += 16) { const s = bytes.subarray(i, i + 16); rows.push(i.toString(16).padStart(8, '0') + '  ' + toHex(s, ' ').padEnd(47) + '  ' + Array.from(s, c => c >= 32 && c < 127 ? String.fromCharCode(c) : '.').join('')); }
    box.append(h.out({ text: rows.join('\n') + (bytes.length > 512 ? '\n…' : '') }));
  };

  /* ---------------- archive browser / extractor engine ---------------- */
  const archiveTool = (root, mode) => {
    let arc = null, file = null, tree = null; const selected = new Set(); const open = new Set(['']);
    const filter = h.input({ type: 'search', placeholder: 'Filter files…', style: 'max-width:260px' });
    const treeBox = el('div', { class: 'mmf-tree' }); const pv = el('div', { class: 'mm-toolbody' }); const stats = h.stats(); const info = el('div');
    const keepPaths = h.check('Keep folder structure', true);
    const toolbar = el('div', { class: 'mmp-bar', style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center' });
    const files = () => arc.entries.filter(e => !e.dir);
    const fileName = e => keepPaths.input.checked ? e.name : e.name.split('/').pop();
    const getAll = async list => { const out = []; let skipped = 0; for (const e of list) { try { out.push({ name: fileName(e), data: await e.get() }); } catch (er) { skipped++; h.toast(er.message, 'err'); } } return { out, skipped }; };
    const draw = () => {
      treeBox.innerHTML = ''; const q = filter.value.trim().toLowerCase();
      const fileRow = (e, depth) => {
        const cb = el('input', { type: 'checkbox', checked: selected.has(e), onchange: () => { cb.checked ? selected.add(e) : selected.delete(e); upd(); } });
        return el('div', { class: 'mmf-row', style: `padding-left:${10 + depth * 18}px` }, mode === 'extract' ? cb : null, el('span', null, iconFor(e.name)),
          el('span', { class: 'nm', title: e.name, onclick: async () => { try { await preview(e.name, await e.get(), pv); pv.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (er) { h.toast(er.message, 'err'); } } }, e.name.split('/').pop()),
          e.encrypted ? el('span', { title: 'Encrypted' }, '🔒') : null,
          el('span', { class: 'sz' }, h.fmtBytes(e.size) + (mode === 'browse' && e.csize && e.size ? ` · ${Math.max(0, Math.round((1 - e.csize / e.size) * 100))}%` : '')),
          mode === 'browse' ? el('span', { class: 'sz' }, e.date ? e.date.toLocaleDateString() : '') : null,
          h.btn('⬇', async () => { try { h.download(await e.get(), e.name.split('/').pop()); } catch (er) { h.toast(er.message, 'err'); } }, 'small'));
      };
      if (q) { files().filter(e => e.name.toLowerCase().includes(q)).slice(0, 2000).forEach(e => treeBox.append(fileRow(e, 0))); if (!treeBox.children.length) treeBox.append(el('div', { class: 'mmf-row' }, 'No matches.')); return; }
      const walk = (node, depth) => {
        for (const d of [...node.dirs.values()].sort((a, b) => a.name.localeCompare(b.name))) {
          const isOpen = open.has(d.path); const inDir = files().filter(e => e.name.startsWith(d.path));
          const cb = el('input', { type: 'checkbox', checked: inDir.length && inDir.every(e => selected.has(e)), onchange: () => { inDir.forEach(e => cb.checked ? selected.add(e) : selected.delete(e)); upd(); draw(); } });
          treeBox.append(el('div', { class: 'mmf-row dir', style: `padding-left:${10 + depth * 18}px` }, mode === 'extract' ? cb : null, el('span', null, isOpen ? '📂' : '📁'),
            el('span', { class: 'nm', onclick: () => { isOpen ? open.delete(d.path) : open.add(d.path); draw(); } }, d.name + '/'), el('span', { class: 'sz' }, `${d.count} file${d.count === 1 ? '' : 's'} · ${h.fmtBytes(d.size)}`)));
          if (isOpen) walk(d, depth + 1);
        }
        for (const e of node.files.sort((a, b) => a.name.localeCompare(b.name))) treeBox.append(fileRow(e, depth));
      };
      walk(tree, 0);
    };
    const upd = () => { const s = [...selected]; selCount.textContent = `${s.length} selected (${h.fmtBytes(s.reduce((a, e) => a + e.size, 0))})`; };
    const selCount = el('span', { class: 'mm-muted' });
    filter.oninput = h.debounce(draw, 150);
    const extractSel = h.btn('📦 Extract selected', () => h.busy(extractSel, async () => { const list = [...selected]; if (!list.length) throw new Error('Tick some files first (or use “Extract all”).'); const { out } = await getAll(list); await h.saveAll(out, h.baseName(file.name) + '-selected.zip'); }), 'primary');
    const extractAll = h.btn('📦 Extract all', () => h.busy(extractAll, async () => { const { out } = await getAll(files()); await h.saveAll(out, h.baseName(file.name) + '-files.zip'); }));
    const toFolder = 'showDirectoryPicker' in window ? h.btn('📁 Save into a folder…', () => h.busy(toFolder, async () => {
      const list = selected.size ? [...selected] : files(); const dir = await window.showDirectoryPicker({ mode: 'readwrite' }); let n = 0;
      for (const e of list) { const parts = fileName(e).split('/').filter(p => p && p !== '..' && p !== '.'); let d = dir; for (const p of parts.slice(0, -1)) d = await d.getDirectoryHandle(p, { create: true }); const fh = await d.getFileHandle(parts[parts.length - 1], { create: true }); const w = await fh.createWritable(); await w.write(await e.get()); await w.close(); n++; }
      h.toast(`Saved ${n} file${n === 1 ? '' : 's'} ✨`);
    }), 'teal') : null;
    const shell = el('div', { class: 'mm-toolbody' }); shell.hidden = true;
    if (mode === 'extract') toolbar.append(h.btn('Select all', () => { files().forEach(e => selected.add(e)); upd(); draw(); }, 'small'), h.btn('None', () => { selected.clear(); upd(); draw(); }, 'small'), selCount, el('span', { style: 'flex:1' }), keepPaths, extractSel, extractAll, toFolder);
    else toolbar.append(h.btn('Expand all', () => { const add = n => { for (const d of n.dirs.values()) { open.add(d.path); add(d); } }; add(tree); draw(); }, 'small'), h.btn('Collapse', () => { open.clear(); open.add(''); draw(); }, 'small'), el('span', { style: 'flex:1' }), h.copyBtn(() => files().map(e => `${e.name}\t${e.size}`).join('\n'), '📋 Copy file list'));
    shell.append(stats, info, h.card(el('div', { class: 'mm-toolbody' }, h.row(filter), toolbar, treeBox, el('div', { class: 'mm-muted' }, 'Click a file name to preview it.'))), h.section('Preview', pv));
    root.append(h.drop({
      accept: '.zip,.tar,.tgz,.gz,.tar.gz,.jar,.apk,.epub,.docx,.xlsx,.pptx,.odt,application/zip,application/gzip,application/x-tar', label: 'Drop a ZIP, TAR or GZ archive', onFiles: ([f]) => h.busy(null, async () => {
        file = f; arc = await readArchive(f); tree = buildTree(arc.entries); selected.clear(); open.clear(); open.add('');
        if (tree.dirs.size === 1 && !tree.files.length) open.add([...tree.dirs.values()][0].path);
        const fl = files(); const dirs = new Set(); fl.forEach(e => { const parts = e.name.split('/'); for (let i = 1; i < parts.length; i++) dirs.add(parts.slice(0, i).join('/')); });
        const total = fl.reduce((s, e) => s + e.size, 0), comp = fl.reduce((s, e) => s + (e.csize || 0), 0);
        const big = fl.reduce((a, e) => (!a || e.size > a.size ? e : a), null); const newest = fl.reduce((a, e) => (e.date && (!a || e.date > a) ? e.date : a), null);
        stats.set([['Files', fl.length], ['Folders', dirs.size], ['Unpacked size', h.fmtBytes(total)], ['Archive size', h.fmtBytes(f.size)], ...(arc.kind === 'ZIP' && total ? [['Space saved', Math.max(0, Math.round((1 - comp / total) * 100)) + '%']] : []), ['Type', arc.kind]]);
        info.innerHTML = '';
        if (mode === 'browse') {
          const types = {}; fl.forEach(e => { const k = h.ext(e.name) || '(none)'; types[k] = (types[k] || 0) + 1; });
          info.append(h.table(['Largest file', 'Newest change', 'Encrypted entries', 'Common types'], [[big ? `${big.name} (${h.fmtBytes(big.size)})` : '-', newest ? fmtDate(newest) : '-', fl.filter(e => e.encrypted).length, Object.entries(types).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `.${k} ×${v}`).join(', ')]]));
          if (arc.comment) info.append(h.note('Archive comment: ' + arc.comment));
        }
        const bomb = total > 50 * f.size && total > 200e6; if (bomb) info.append(h.note(`⚠️ This archive unpacks to ${h.fmtBytes(total)}, which is much bigger than the file itself. Extract only what you need.`, 'warn'));
        if (fl.some(e => /(^|\/)\.\.(\/|$)/.test(e.name) || e.name.startsWith('/'))) info.append(h.note('⚠️ Some entries have unusual paths (“..” or starting with /). They are shown, but be careful where you unpack them.', 'warn'));
        pv.innerHTML = ''; pv.append(el('div', { class: 'mm-muted' }, 'Pick a file to see what’s inside.'));
        upd(); draw(); shell.hidden = false;
      }),
    }), shell);
  };
  const ICONS = { image: '🖼️', video: '🎬', audio: '🎵', doc: '📄', archive: '🗜️', code: '📝', data: '📊', font: '🔤', exe: '⚙️', other: '📦' };
  const iconFor = name => ICONS[catOfName(name)];
  T('zip-tool', root => archiveTool(root, 'extract'));
  T('zip-browser', root => archiveTool(root, 'browse'));

  /* ---------------- ZIP creator ---------------- */
  T('zip-create', root => {
    const items = []; const list = el('div', { class: 'mmf-tree' }); const name = h.input({ value: 'my-files.zip' });
    const level = h.select([['0', 'No compression (fastest)'], ['3', 'Fast'], ['6', 'Normal'], ['9', 'Maximum (slowest)']], '6');
    const stats = h.stats();
    const STORED = /\.(jpe?g|png|gif|webp|avif|heic|mp4|mov|mkv|webm|mp3|m4a|aac|ogg|opus|flac|zip|gz|7z|rar|xz|bz2|zst|docx|xlsx|pptx|epub|jar|apk|woff2?)$/i;
    const draw = () => {
      list.innerHTML = '';
      if (!items.length) list.append(el('div', { class: 'mmf-row mm-muted' }, 'Nothing added yet. Drop files or a folder above.'));
      items.forEach((it, i) => { const inp = h.input({ value: it.path, style: 'flex:1;padding:3px 8px;font-size:14px' }); inp.oninput = () => { it.path = inp.value.replace(/^\/+/, ''); }; list.append(el('div', { class: 'mmf-row' }, el('span', null, iconFor(it.path)), inp, el('span', { class: 'sz' }, h.fmtBytes(it.file.size)), h.btn('✕', () => { items.splice(i, 1); draw(); }, 'small'))); });
      stats.set([['Files', items.length], ['Total size', h.fmtBytes(items.reduce((s, i) => s + i.file.size, 0))]]);
    };
    const add = files => { for (const f of files) items.push({ file: f, path: pathOf(f) }); if (items.length && name.value === 'my-files.zip' && files[0] && files[0].webkitRelativePath) name.value = files[0].webkitRelativePath.split('/')[0] + '.zip'; draw(); };
    const result = el('div');
    const go = h.btn('🗜️ Create ZIP', () => h.busy(go, async () => {
      if (!items.length) throw new Error('Add some files first.');
      const ff = await h.vendor('fflate'); const obj = {}; const lv = +level.value; let skip = 0;
      for (const it of items) { let p = it.path.replace(/\\/g, '/').replace(/^\/+/, '') || it.file.name; let k = p, n = 1; while (obj[k]) k = p.replace(/(\.[^./]+)?$/, `-${++n}$1`); obj[k] = [new Uint8Array(await it.file.arrayBuffer()), { level: STORED.test(k) ? 0 : lv, mtime: new Date(it.file.lastModified || Date.now()) }]; if (STORED.test(k)) skip++; }
      const zipped = ff.zipSync(obj); let nm = name.value.trim() || 'files.zip'; if (!/\.zip$/i.test(nm)) nm += '.zip';
      const total = items.reduce((s, i) => s + i.file.size, 0);
      result.innerHTML = ''; result.append(h.note(`✅ ${nm}: ${h.fmtBytes(zipped.length)} (from ${h.fmtBytes(total)})${skip ? ` · ${skip} already-compressed file(s) stored as-is` : ''}`, 'ok'));
      h.download(new Blob([zipped], { type: 'application/zip' }), nm);
    }), 'primary');
    const folderIn = el('input', { type: 'file', hidden: true, webkitdirectory: true, multiple: true }); folderIn.onchange = () => { add([...folderIn.files]); folderIn.value = ''; };
    root.append(h.drop({ multiple: true, label: 'Drop files to put in the ZIP', onFiles: add }),
      h.card(el('div', { class: 'mm-toolbody' }, h.row(h.btn('📁 Add a whole folder', () => folderIn.click(), 'teal'), h.btn('Clear', () => { items.length = 0; draw(); }, 'small'), folderIn), stats,
        el('div', { class: 'mm-muted' }, 'You can edit each path, e.g. “photos/trip/beach.jpg” puts the file inside folders.'), list,
        h.row(h.field('ZIP name', name), h.field('Compression', level)), h.row(go))), result);
    draw();
  });

  /* ---------------- File type detector ---------------- */
  const sniff = async f => {
    const head = new Uint8Array(await f.slice(0, Math.min(f.size, 40000)).arrayBuffer());
    let names = null; if (head[0] === 0x50 && head[1] === 0x4B) { try { names = (await readZip(f)).entries.slice(0, 400).map(e => e.name); } catch { } }
    return { head, d: detect(head, f.name, names) };
  };
  T('file-type-detector', root => {
    const out = el('div', { class: 'mm-toolbody' });
    root.append(h.drop({ multiple: true, label: 'Drop any files to identify them', onFiles: files => h.busy(null, async () => {
      const rows = []; let mism = 0;
      for (const f of files) {
        const { head, d } = await sniff(f); const ext = h.ext(f.name); const exts = (d.exts || '').split(' ').filter(Boolean);
        const ok = !exts.length ? null : exts.includes(ext) || (ext === 'jpeg' && exts.includes('jpg')) || (d.cat === 'code' && /text/.test(d.note || '') && ext && extCat[ext] === 'code');
        if (ok === false) mism++;
        rows.push([f.name, el('b', null, d.type), d.mime, exts.length ? '.' + exts.join(' .') : '-', el('span', { class: ok === false ? 'mmf-bad' : ok ? 'mmf-ok' : '' }, ok === false ? `⚠️ named .${ext || '(none)'}` : ok ? '✅ matches' : '❓'), el('span', { class: 'mm-mono', style: 'font-size:12px' }, toHex(head.subarray(0, 8), ' ').toUpperCase()), d.note || '']);
      }
      out.innerHTML = '';
      out.append(h.stats([['Files', files.length], ['Name doesn’t match', mism]]), mism ? h.note('Some files are not what their name says. That can be harmless (a renamed file) or a sign of a disguised file, so open them with care.', 'warn') : h.note('Every file’s contents match its name. 👍', 'ok'),
        h.table(['File', 'Really is', 'MIME type', 'Usual extension', 'Name check', 'First bytes', 'Note'], rows));
    }) }), out, h.note('Files are identified by the “magic bytes” at their start (and, for ZIP-based formats like DOCX and EPUB, by what’s inside), not by their name.'));
  });

  /* ---------------- File inspector ---------------- */
  T('file-inspector', root => {
    const out = el('div', { class: 'mm-toolbody' });
    root.append(h.drop({ label: 'Drop any file to inspect it', onFiles: ([f]) => h.busy(null, async () => {
      out.innerHTML = ''; out.append(el('div', { class: 'mm-loading' }, '🔍 Reading…'));
      const { head, d } = await sniff(f); const ext = h.ext(f.name);
      const buf = f.size <= 1024 * 1024 * 1024 ? await f.arrayBuffer() : null; const bytes = buf ? new Uint8Array(buf) : head;
      const rows = [['Name', f.name], ['Size', `${h.fmtBytes(f.size)} (${f.size.toLocaleString()} bytes)`], ['Last modified', f.lastModified ? fmtDate(new Date(f.lastModified)) : '-'], ['Browser says', f.type || '(unknown)'], ['Contents say', `${d.type} · ${d.mime}`], ['Extension', ext ? '.' + ext : '(none)'], ['Category', CATS[d.cat] || '-']];
      const exts = (d.exts || '').split(' ').filter(Boolean); if (exts.length && ext && !exts.includes(ext)) rows.push(['⚠️ Mismatch', `The name ends in .${ext} but the contents look like .${exts[0]}`]);
      if (d.note) rows.push(['Text encoding', d.note]);
      /* entropy */
      const sample = bytes.subarray(0, Math.min(bytes.length, 4 * 1024 * 1024)); const freq = new Uint32Array(256); for (let i = 0; i < sample.length; i++) freq[sample[i]]++;
      let ent = 0; for (const c of freq) if (c) { const p = c / sample.length; ent -= p * Math.log2(p); }
      rows.push(['Entropy', `${ent.toFixed(2)} bits per byte · ${ent > 7.5 ? 'looks compressed or encrypted' : ent > 6 ? 'mixed / binary' : ent > 3.5 ? 'typical of text or simple data' : 'very repetitive'}`]);
      if (d.note && /text/.test(d.note) && buf) { const t = new TextDecoder().decode(bytes.subarray(0, 20e6)); const crlf = (t.match(/\r\n/g) || []).length, lf = (t.match(/\n/g) || []).length - crlf; rows.push(['Lines', (lf + crlf + 1).toLocaleString()], ['Line endings', crlf && lf ? 'mixed' : crlf ? 'Windows (CRLF)' : lf ? 'Unix (LF)' : '-'], ['Words', (t.match(/\S+/g) || []).length.toLocaleString()]); }
      const extra = el('div');
      if (d.cat === 'image') { try { const im = await h.loadImage(f); rows.push(['Dimensions', `${im.naturalWidth} × ${im.naturalHeight} px (${((im.naturalWidth * im.naturalHeight) / 1e6).toFixed(1)} MP)`]); URL.revokeObjectURL(im.src); } catch { } if (head[0] === 0xFF && head[1] === 0xD8) { const s = new TextDecoder('latin1').decode(head); rows.push(['EXIF data', s.includes('Exif') ? 'yes' + (/GPS/.test(s) ? ' (may include GPS location!)' : '') : 'none found']); } }
      if (d.cat === 'audio' || d.cat === 'video') { const url = URL.createObjectURL(f); const m = el(d.cat === 'audio' ? 'audio' : 'video', { preload: 'metadata', src: url }); await new Promise(r => { m.onloadedmetadata = r; m.onerror = r; setTimeout(r, 4000); }); if (isFinite(m.duration)) rows.push(['Duration', new Date(m.duration * 1000).toISOString().slice(11, 19)]); if (m.videoWidth) rows.push(['Video size', `${m.videoWidth} × ${m.videoHeight}`]); URL.revokeObjectURL(url); }
      if (d.mime === 'application/pdf' && buf) { const t = new TextDecoder('latin1').decode(bytes); rows.push(['PDF version', (t.match(/%PDF-(\d\.\d)/) || [])[1] || '?'], ['Pages (estimate)', (t.match(/\/Type\s*\/Page[^s]/g) || []).length || 'compressed, use PDF tools'], ['Encrypted', /\/Encrypt\s/.test(t) ? 'yes' : 'no']); }
      if (d.cat === 'archive' || d.mime.includes('zip') || /docx|xlsx|pptx|epub|jar|apk/.test(d.exts || '')) { try { const a = await readArchive(f); rows.push(['Archive entries', `${a.entries.filter(e => !e.dir).length} files (${a.kind})`]); } catch { } }
      const hashes = h.table(['Hash', 'Value'], [['CRC32', '…'], ['MD5', '…'], ['SHA-1', '…'], ['SHA-256', '…']]);
      const hexRows = []; for (let i = 0; i < Math.min(head.length, 256); i += 16) { const s = head.subarray(i, i + 16); hexRows.push(i.toString(16).padStart(8, '0') + '  ' + toHex(s, ' ').padEnd(47) + '  ' + Array.from(s, c => c >= 32 && c < 127 ? String.fromCharCode(c) : '.').join('')); }
      out.innerHTML = '';
      out.append(h.grid(h.section('About this file', h.table(null, rows)), h.section('Fingerprints', hashes, el('div', { class: 'mm-muted' }, buf ? 'Hashes let you check a download is exactly right.' : 'File too large to hash in the browser.'))), extra, h.section('First bytes', h.out({ text: hexRows.join('\n') })));
      if (buf) {
        const vals = [crc32(bytes).toString(16).padStart(8, '0'), bytes.length <= 512e6 ? toHex(md5(bytes)) : '(too large)', await sha('SHA-1', buf), await sha('SHA-256', buf)];
        const tds = hashes.querySelectorAll('tbody tr td:nth-child(2)'); vals.forEach((v, i) => { tds[i].textContent = v; tds[i].classList.add('mm-mono'); tds[i].style.wordBreak = 'break-all'; tds[i].append(' ', h.btn('Copy', () => h.copy(v), 'small')); });
      }
    }) }), out);
  });

  /* ---------------- Hex viewer (virtual scrolling) ---------------- */
  T('hex-viewer', root => {
    let file = null, data = null, size = 0, sel = -1, hits = [], hitIdx = -1, hitLen = 0;
    const cache = new Map(); const CH = 1 << 20;
    const getChunk = async ci => { if (data) return data.subarray(ci * CH, (ci + 1) * CH); if (cache.has(ci)) return cache.get(ci); const b = new Uint8Array(await file.slice(ci * CH, (ci + 1) * CH).arrayBuffer()); cache.set(ci, b); if (cache.size > 48) cache.delete(cache.keys().next().value); return b; };
    const read = async (off, len) => { const out = new Uint8Array(Math.max(0, Math.min(len, size - off))); let p = 0; while (p < out.length) { const ci = Math.floor((off + p) / CH), co = (off + p) % CH; const c = await getChunk(ci); const n = Math.min(out.length - p, c.length - co); out.set(c.subarray(co, co + n), p); p += n; if (n <= 0) break; } return out; };
    const perRow = 16, rowH = 20;
    const box = el('div', { class: 'mmf-hex', tabindex: 0 }); const spacer = el('div'); const rowsEl = el('div', { class: 'rows' }); box.append(rowsEl, spacer);
    const insp = el('div'); const status = el('span', { class: 'mm-muted' });
    const gotoIn = h.input({ placeholder: 'Offset (e.g. 0x1F0 or 496)', style: 'max-width:200px' });
    const q = h.input({ type: 'search', placeholder: 'Find text or hex (e.g. 50 4B 03 04)', style: 'max-width:260px' }); const qMode = h.select([['auto', 'Auto'], ['text', 'Text'], ['hex', 'Hex bytes']], 'auto'); qMode.style.cssText = 'width:auto;flex:0 0 auto'; gotoIn.style.flex = q.style.flex = '0 1 240px'; const qInfo = el('span', { class: 'mm-muted' });
    const MAXH = 8e6;
    const rows = () => Math.ceil(size / perRow) || 1;
    const visRows = () => Math.ceil(box.clientHeight / rowH) + 1;
    const firstRow = () => { const total = rows() * rowH; if (total <= MAXH) return Math.floor(box.scrollTop / rowH); const max = spacer.offsetHeight - box.clientHeight; return Math.floor(box.scrollTop / Math.max(1, max) * Math.max(0, rows() - visRows() + 1)); };
    const scrollToRow = r => { const total = rows() * rowH; if (total <= MAXH) box.scrollTop = r * rowH - box.clientHeight / 3; else { const max = spacer.offsetHeight - box.clientHeight; box.scrollTop = r / Math.max(1, rows() - visRows() + 1) * max; } };
    let paintToken = 0;
    const paint = async () => {
      const my = ++paintToken; const fr = Math.max(0, Math.min(firstRow(), rows() - 1)); const n = visRows();
      const bytes = await read(fr * perRow, n * perRow); if (my !== paintToken) return;
      const hitSet = new Set(); if (hits.length) for (const s of hits.slice(Math.max(0, hitIdx - 200), hitIdx + 400)) for (let k = 0; k < hitLen; k++) hitSet.add(s + k);
      const frag = document.createDocumentFragment(); const owide = Math.max(8, size.toString(16).length);
      for (let r = 0; r < n; r++) {
        const base = (fr + r) * perRow; if (base >= size && r) break;
        const bspan = el('span', { class: 'b' }), aspan = el('span', { class: 'a' });
        for (let k = 0; k < perRow; k++) {
          const i = r * perRow + k, off = base + k;
          if (off >= size) { bspan.append('   '); continue; }
          const v = bytes[i]; const cls = (off === sel ? 'sel' : hitSet.has(off) ? 'hit' : v === 0 ? 'z' : '');
          const b = el('span', { class: cls, 'data-o': off }, hex2(v)); bspan.append(b, k === 7 ? '  ' : ' ');
          aspan.append(el('span', { class: off === sel ? 'sel' : hitSet.has(off) ? 'hit' : '', 'data-o': off }, v >= 32 && v < 127 ? String.fromCharCode(v) : '·'));
        }
        frag.append(el('div', { class: 'r' }, el('span', { class: 'o' }, base.toString(16).toUpperCase().padStart(owide, '0')), bspan, aspan));
      }
      rowsEl.innerHTML = ''; rowsEl.append(frag);
      status.textContent = `${h.fmtBytes(size)} · showing 0x${(fr * perRow).toString(16).toUpperCase()}${sel >= 0 ? ` · selected 0x${sel.toString(16).toUpperCase()} (${sel})` : ''}`;
    };
    box.addEventListener('scroll', () => requestAnimationFrame(paint));
    box.addEventListener('click', e => { const o = e.target.dataset && e.target.dataset.o; if (o != null) { sel = +o; paint(); inspect(); } });
    box.addEventListener('keydown', e => { if (sel < 0) return; const mv = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: perRow, ArrowUp: -perRow, PageDown: perRow * 16, PageUp: -perRow * 16 }[e.key]; if (mv) { e.preventDefault(); sel = Math.max(0, Math.min(size - 1, sel + mv)); const r = Math.floor(sel / perRow), fr = firstRow(); if (r < fr || r >= fr + visRows() - 2) scrollToRow(r); paint(); inspect(); } });
    const inspect = async () => {
      insp.innerHTML = ''; if (sel < 0) return;
      const b = await read(sel, 8); const pad = new Uint8Array(8); pad.set(b); const dv = new DataView(pad.buffer); const has = n => b.length >= n;
      const rowsI = [['Offset', `0x${sel.toString(16).toUpperCase()} (${sel})`], ['Binary', b[0].toString(2).padStart(8, '0')], ['Char', b[0] >= 32 && b[0] < 127 ? `'${String.fromCharCode(b[0])}'` : '(not printable)'], ['int8 / uint8', `${dv.getInt8(0)} / ${dv.getUint8(0)}`]];
      if (has(2)) rowsI.push(['int16 LE / BE', `${dv.getInt16(0, true)} / ${dv.getInt16(0)}`], ['uint16 LE / BE', `${dv.getUint16(0, true)} / ${dv.getUint16(0)}`]);
      if (has(4)) rowsI.push(['int32 LE / BE', `${dv.getInt32(0, true)} / ${dv.getInt32(0)}`], ['uint32 LE / BE', `${dv.getUint32(0, true)} / ${dv.getUint32(0)}`], ['float32 LE / BE', `${+dv.getFloat32(0, true).toPrecision(7)} / ${+dv.getFloat32(0).toPrecision(7)}`], ['Unix time (LE)', (() => { const t = dv.getUint32(0, true); return t > 0 && t < 4102444800 ? new Date(t * 1000).toISOString().replace('T', ' ').slice(0, 19) + ' UTC' : '-'; })()]);
      if (has(8)) rowsI.push(['int64 LE', dv.getBigInt64(0, true).toString()], ['uint64 LE', dv.getBigUint64(0, true).toString()], ['float64 LE / BE', `${+dv.getFloat64(0, true).toPrecision(12)} / ${+dv.getFloat64(0).toPrecision(12)}`]);
      let u = ''; try { u = new TextDecoder('utf-8', { fatal: true }).decode(b.subarray(0, (b[0] & 0x80) === 0 ? 1 : (b[0] & 0xE0) === 0xC0 ? 2 : (b[0] & 0xF0) === 0xE0 ? 3 : 4)); } catch { u = '-'; } rowsI.push(['UTF-8 char', u]);
      const tb = h.table(null, rowsI); tb.classList.add('mmf-insp'); insp.append(tb);
    };
    const parseOff = s => { s = s.trim(); if (!s) return NaN; return /^0x/i.test(s) || /[a-f]/i.test(s) ? parseInt(s.replace(/^0x/i, ''), 16) : parseInt(s, 10); };
    const go = () => { const o = parseOff(gotoIn.value); if (!(o >= 0 && o < size)) return h.toast('That offset is outside the file', 'err'); sel = o; scrollToRow(Math.floor(o / perRow)); paint(); inspect(); };
    gotoIn.onkeydown = e => { if (e.key === 'Enter') go(); };
    const needle = () => {
      const s = q.value; if (!s) return null; const asHex = qMode.value === 'hex' || (qMode.value === 'auto' && /^([0-9a-f]{2}\s*)+$/i.test(s.trim()) && s.trim().length >= 2 && /\s|^[0-9a-f]{2,}$/i.test(s.trim()) && s.replace(/\s/g, '').length % 2 === 0 && /[0-9]/.test(s));
      return asHex ? Uint8Array.from(s.replace(/\s/g, '').match(/../g), x => parseInt(x, 16)) : new TextEncoder().encode(s);
    };
    const doFind = () => h.busy(null, async () => {
      const nd = needle(); if (!nd || !nd.length) return; hits = []; hitLen = nd.length; const first = nd[0];
      const step = 8 << 20; for (let off = 0; off < size && hits.length < 100000; off += step) {
        const chunk = await read(off, step + nd.length - 1);
        for (let i = chunk.indexOf(first); i >= 0 && i <= chunk.length - nd.length; i = chunk.indexOf(first, i + 1)) { let ok = true; for (let k = 1; k < nd.length; k++) if (chunk[i + k] !== nd[k]) { ok = false; break; } if (ok && (i < step)) hits.push(off + i); }
      }
      hitIdx = -1; qInfo.textContent = hits.length ? `${hits.length >= 100000 ? '100000+' : hits.length} found` : 'not found'; if (hits.length) step2(1); else paint();
    });
    const step2 = d => { if (!hits.length) return; hitIdx = (hitIdx + d + hits.length) % hits.length; sel = hits[hitIdx]; qInfo.textContent = `${hitIdx + 1} of ${hits.length}`; scrollToRow(Math.floor(sel / perRow)); paint(); inspect(); };
    q.onkeydown = e => { if (e.key === 'Enter') { if (hitIdx < 0 || !hits.length) doFind(); else step2(e.shiftKey ? -1 : 1); } };
    q.oninput = () => { hits = []; hitIdx = -1; qInfo.textContent = ''; };
    const shell = el('div', { class: 'mm-toolbody' }); shell.hidden = true;
    const exportBtn = h.btn('📋 Copy 256 bytes as hex', async () => { const o = Math.max(0, sel); h.copy(toHex(await read(o, 256), ' ')); }, 'small');
    shell.append(h.card(el('div', { class: 'mm-toolbody' }, el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center' }, gotoIn, h.btn('Go', go, 'small'), el('span', { style: 'flex:1' }), q, qMode, h.btn('Find', () => { hitIdx = -1; doFind(); }, 'small'), h.btn('↑', () => step2(-1), 'small'), h.btn('↓', () => step2(1), 'small'), qInfo), status)),
      el('div', { class: 'mmpe-wrap', style: 'display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:14px;align-items:start' }, box, h.section('Inspector', el('div', { class: 'mm-muted' }, 'Click a byte to see what it could mean.'), insp, h.row(exportBtn))));
    root.append(h.drop({ label: 'Drop any file to see its bytes (any size)', onFiles: ([f]) => h.busy(null, async () => {
      file = f; size = f.size; cache.clear(); data = size <= 64 * 1024 * 1024 ? new Uint8Array(await f.arrayBuffer()) : null; sel = size ? 0 : -1; hits = []; hitIdx = -1; qInfo.textContent = '';
      spacer.style.height = Math.min(rows() * rowH, MAXH) + 'px'; rowsEl.style.marginBottom = -(box.clientHeight || 400) + 'px'; shell.hidden = false; box.scrollTop = 0; await paint(); inspect(); box.focus();
    }) }), shell);
    const ro = new ResizeObserver(() => { if (file) { rowsEl.style.marginBottom = -box.clientHeight + 'px'; paint(); } }); ro.observe(box);
    return () => ro.disconnect();
  });

  /* ---------------- folder helpers ---------------- */
  /** a folder picker: <input webkitdirectory> plus showDirectoryPicker when available. onFiles(files, emptyDirs) */
  const folderPicker = (root, onFiles, label = 'Drop a folder here, or choose one') => {
    const z = h.drop({ directory: true, label, onFiles: files => onFiles(files, null) });
    const dropZone = z; dropZone.addEventListener('drop', async e => {
      const items = [...(e.dataTransfer.items || [])].map(i => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean);
      if (!items.some(x => x.isDirectory)) return;
      e.preventDefault(); e.stopImmediatePropagation(); z.classList.remove('over'); const files = []; let empty = 0;
      const walk = ent => new Promise(res => {
        if (ent.isFile) ent.file(f => { try { Object.defineProperty(f, 'relPath', { value: ent.fullPath.replace(/^\//, '') }); } catch { } files.push(f); res(); }, () => res());
        else { const r = ent.createReader(); const all = []; const next = () => r.readEntries(async es => { if (!es.length) { if (!all.length) empty++; for (const x of all) await walk(x); res(); } else { all.push(...es); next(); } }, () => res()); next(); }
      });
      for (const it of items) await walk(it);
      onFiles(files, empty);
    }, true);
    const btn = 'showDirectoryPicker' in window ? h.btn('📂 Pick a folder (counts empty folders too)', async () => {
      try {
        const dir = await window.showDirectoryPicker(); const files = []; let empty = 0;
        const walk = async (d, prefix) => { let n = 0; for await (const [name, hd] of d.entries()) { n++; if (hd.kind === 'file') { const f = await hd.getFile(); try { Object.defineProperty(f, 'relPath', { value: prefix + name }); } catch { } files.push(f); } else await walk(hd, prefix + name + '/'); } if (!n) empty++; };
        await walk(dir, dir.name + '/'); onFiles(files, empty);
      } catch (e) { if (e.name !== 'AbortError') h.toast(e.message, 'err'); }
    }, 'teal') : null;
    root.append(z, btn ? h.row(btn, el('span', { class: 'mm-muted' }, 'Nothing is uploaded: the browser only reads names and sizes.')) : el('div', { class: 'mm-muted' }, 'Nothing is uploaded: the browser only reads names and sizes.'));
  };
  const bars = (pairs, fmt = h.fmtBytes, onClick) => { const max = Math.max(1, ...pairs.map(p => p[1])); return el('div', { class: 'mmf-bars' }, pairs.map(([k, v, extra]) => el('div', null, onClick ? el('a', { onclick: () => onClick(k), title: 'Open' }, k) : el('span', { title: k }, k), el('i', { style: { width: Math.max(0.5, v / max * 100) + '%' } }), el('b', null, fmt(v) + (extra ? ' · ' + extra : ''))))); };

  /* ---------------- File size analyzer ---------------- */
  T('file-size-analyzer', root => {
    const out = el('div', { class: 'mm-toolbody' }); let all = [], cwd = '';
    const render = () => {
      out.innerHTML = '';
      const inDir = all.filter(f => pathOf(f).startsWith(cwd)); const total = inDir.reduce((s, f) => s + f.size, 0);
      const groups = {}; for (const f of inDir) { const rest = pathOf(f).slice(cwd.length); const i = rest.indexOf('/'); const k = i < 0 ? '(files here)' : rest.slice(0, i + 1); const g = groups[k] = groups[k] || [0, 0]; g[0] += f.size; g[1]++; }
      const crumbs = el('div', { class: 'mm-crumbs' }); const parts = cwd.split('/').filter(Boolean);
      crumbs.append(el('a', { href: '#', onclick: e => { e.preventDefault(); cwd = ''; render(); } }, '🏠 All')); parts.forEach((p, i) => { crumbs.append(' › ', el('a', { href: '#', onclick: e => { e.preventDefault(); cwd = parts.slice(0, i + 1).join('/') + '/'; render(); } }, p)); });
      const byExt = {}; for (const f of inDir) { const e = h.ext(f.name) || '(none)'; byExt[e] = (byExt[e] || 0) + f.size; }
      const biggest = [...inDir].sort((a, b) => b.size - a.size).slice(0, 25);
      out.append(crumbs, h.stats([['Total size', h.fmtBytes(total)], ['Files', inDir.length.toLocaleString()], ['Average file', h.fmtBytes(total / Math.max(1, inDir.length))], ['Largest file', biggest[0] ? h.fmtBytes(biggest[0].size) : '-']]),
        h.grid(h.section('By folder (click to open)', bars(Object.entries(groups).sort((a, b) => b[1][0] - a[1][0]).slice(0, 40).map(([k, [s, n]]) => [k, s, `${Math.round(s / Math.max(1, total) * 100)}% · ${n} files`]), h.fmtBytes, k => { if (k !== '(files here)') { cwd += k; render(); } })),
          h.section('By file type', bars(Object.entries(byExt).sort((a, b) => b[1] - a[1]).slice(0, 20).map(([k, v]) => ['.' + k, v, Math.round(v / Math.max(1, total) * 100) + '%'])))),
        h.section('Biggest files', h.table(['File', 'Size', 'Share', 'Modified'], biggest.map(f => [pathOf(f), h.fmtBytes(f.size), (f.size / Math.max(1, total) * 100).toFixed(1) + '%', f.lastModified ? new Date(f.lastModified).toLocaleDateString() : '']))),
        h.row(h.downloadBtn(() => 'path,bytes\n' + inDir.map(f => `"${pathOf(f).replace(/"/g, '""')}",${f.size}`).join('\n'), 'file-sizes.csv', '⬇ Download list (CSV)', 'text/csv')));
    };
    folderPicker(root, files => { if (!files.length) return h.toast('That folder looks empty', 'err'); all = files; const first = pathOf(files[0]).split('/'); cwd = files.every(f => pathOf(f).startsWith(first[0] + '/')) && first.length > 1 ? first[0] + '/' : ''; render(); }, 'Drop a folder to see what takes up space');
    root.append(out);
  });

  /* ---------------- Folder overview ---------------- */
  T('folder-inspector', root => {
    const out = el('div', { class: 'mm-toolbody' });
    folderPicker(root, (files, empty) => {
      if (!files.length) return h.toast('No files found in that folder', 'err');
      const byCat = {}, byExt = {}; let total = 0, depth = 0, longest = '', hidden = 0, zero = 0, newest = null, oldest = null; const names = {}; const folders = new Set();
      for (const f of files) {
        const p = pathOf(f); total += f.size; const c = catOfName(f.name); const e = h.ext(f.name) || '(none)';
        (byCat[c] = byCat[c] || [0, 0]); byCat[c][0]++; byCat[c][1] += f.size; (byExt[e] = byExt[e] || [0, 0]); byExt[e][0]++; byExt[e][1] += f.size;
        const parts = p.split('/'); depth = Math.max(depth, parts.length - 1); for (let i = 1; i < parts.length; i++) folders.add(parts.slice(0, i).join('/'));
        if (p.length > longest.length) longest = p; if (parts.some(x => x.startsWith('.'))) hidden++; if (!f.size) zero++;
        if (f.lastModified) { if (!newest || f.lastModified > newest.lastModified) newest = f; if (!oldest || f.lastModified < oldest.lastModified) oldest = f; }
        names[f.name] = (names[f.name] || 0) + 1;
      }
      const dupNames = Object.values(names).filter(n => n > 1).length;
      out.innerHTML = '';
      out.append(h.stats([['Files', files.length.toLocaleString()], ['Folders', folders.size.toLocaleString()], ['Total size', h.fmtBytes(total)], ['Deepest level', depth], ['Hidden files', hidden], ['Empty files', zero], ...(empty != null ? [['Empty folders', empty]] : []), ['Repeated names', dupNames]]),
        h.grid(h.section('By kind', bars(Object.entries(byCat).sort((a, b) => b[1][0] - a[1][0]).map(([k, [n, s]]) => [CATS[k], n, h.fmtBytes(s)]), n => n.toLocaleString() + ' files')),
          h.section('By extension', h.table(['Extension', 'Files', 'Size'], Object.entries(byExt).sort((a, b) => b[1][0] - a[1][0]).slice(0, 60).map(([k, [n, s]]) => ['.' + k, n, h.fmtBytes(s)])))),
        h.section('Highlights', h.table(null, [['Newest file', newest ? `${pathOf(newest)} (${fmtDate(new Date(newest.lastModified))})` : '-'], ['Oldest file', oldest ? `${pathOf(oldest)} (${fmtDate(new Date(oldest.lastModified))})` : '-'], ['Longest path', `${longest} (${longest.length} characters)`]])),
        h.row(h.downloadBtn(() => 'path,kind,extension,bytes,modified\n' + files.map(f => `"${pathOf(f).replace(/"/g, '""')}",${catOfName(f.name)},${h.ext(f.name)},${f.size},${f.lastModified ? new Date(f.lastModified).toISOString() : ''}`).join('\n'), 'folder-overview.csv', '⬇ Download full list (CSV)', 'text/csv')));
    }, 'Drop a folder to count what’s inside');
    root.append(out);
  });

  /* ---------------- Duplicate finder ---------------- */
  T('duplicate-files', root => {
    const out = el('div', { class: 'mm-toolbody' }); let pool = [];
    const run = files => h.busy(null, async () => {
      pool = files; out.innerHTML = ''; const prog = el('div', { class: 'mm-loading' }); out.append(prog);
      const bySize = new Map(); for (const f of files) { if (!f.size) continue; (bySize.get(f.size) || bySize.set(f.size, []).get(f.size)).push(f); }
      const cands = [...bySize.values()].filter(g => g.length > 1); const totalC = cands.reduce((s, g) => s + g.length, 0); let done = 0;
      const byHash = new Map();
      for (const g of cands) for (const f of g) { prog.textContent = `🔍 Fingerprinting ${++done} of ${totalC} possible duplicates…`; const hsh = await sha('SHA-256', await f.arrayBuffer()); const k = f.size + ':' + hsh; (byHash.get(k) || byHash.set(k, []).get(k)).push(f); }
      const groups = [...byHash.entries()].filter(([, g]) => g.length > 1).sort((a, b) => b[1][0].size * (b[1].length - 1) - a[1][0].size * (a[1].length - 1));
      const wasted = groups.reduce((s, [, g]) => s + g[0].size * (g.length - 1), 0);
      out.innerHTML = '';
      out.append(h.stats([['Files checked', files.length], ['Duplicate groups', groups.length], ['Extra copies', groups.reduce((s, [, g]) => s + g.length - 1, 0)], ['Wasted space', h.fmtBytes(wasted)]]));
      if (!groups.length) { out.append(h.note('No duplicates found. Every file is unique. 🎉', 'ok')); return; }
      const dupSet = new Set(groups.flatMap(([, g]) => g.slice(1)));
      out.append(h.row(h.btn('⬇ ZIP of unique files only', () => h.busy(null, async () => { const keep = files.filter(f => !dupSet.has(f)); await h.saveAll(await Promise.all(keep.map(async f => ({ name: pathOf(f), data: f }))), 'unique-files.zip'); }), 'primary'),
        h.downloadBtn(() => 'group,sha256,bytes,path,keep\n' + groups.map(([k, g], i) => g.map((f, j) => `${i + 1},${k.split(':')[1]},${f.size},"${pathOf(f).replace(/"/g, '""')}",${j === 0 ? 'yes' : 'duplicate'}`).join('\n')).join('\n'), 'duplicates.csv', '⬇ Report (CSV)', 'text/csv')),
        el('div', { class: 'mm-muted' }, 'The first file in each group is treated as the one to keep. Browsers can’t delete files, so use the report to tidy up.'));
      groups.slice(0, 300).forEach(([k, g], i) => out.append(h.section(`Group ${i + 1}: ${g.length} identical files · ${h.fmtBytes(g[0].size)} each`, h.table(['', 'File', 'Modified'], g.map((f, j) => [j === 0 ? '⭐ keep' : '🗑️ extra', pathOf(f), f.lastModified ? fmtDate(new Date(f.lastModified)) : ''])), el('div', { class: 'mm-muted mm-mono', style: 'font-size:12px' }, 'SHA-256 ' + k.split(':')[1]))));
    });
    root.append(h.drop({ multiple: true, label: 'Drop many files to check for copies', onFiles: run }));
    folderPicker(root, files => run(files), 'Or drop a whole folder');
    root.append(out, h.note('Files are compared by their SHA-256 fingerprint, so names don’t matter: two files only match if every byte is the same.'));
  });

  /* ---------------- File compare ---------------- */
  const lineDiff = (a, b) => {
    const A = a.split('\n'), B = b.split('\n'); const n = A.length, m = B.length;
    if (n * m > 6e6) return null;
    const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const out = []; let i = 0, j = 0; while (i < n && j < m) { if (A[i] === B[j]) { out.push([' ', A[i]]); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) out.push(['-', A[i++]]); else out.push(['+', B[j++]]); }
    while (i < n) out.push(['-', A[i++]]); while (j < m) out.push(['+', B[j++]]); return out;
  };
  T('file-compare', root => {
    let A = null, B = null; const out = el('div', { class: 'mm-toolbody' });
    const la = el('div', { class: 'mm-muted', style: 'font-weight:700' }, 'File A: none'), lb = el('div', { class: 'mm-muted', style: 'font-weight:700' }, 'File B: none');
    const compare = () => h.busy(null, async () => {
      if (!A || !B) return; out.innerHTML = '';
      const [ba, bb] = await Promise.all([A.arrayBuffer(), B.arrayBuffer()]); const a = new Uint8Array(ba), b = new Uint8Array(bb);
      const [ha, hb] = await Promise.all([sha('SHA-256', ba), sha('SHA-256', bb)]); const same = ha === hb && a.length === b.length;
      let diffs = 0, first = -1; const list = []; const n = Math.min(a.length, b.length);
      for (let i = 0; i < n; i++) if (a[i] !== b[i]) { diffs++; if (first < 0) first = i; if (list.length < 200) list.push(i); }
      diffs += Math.abs(a.length - b.length);
      out.append(el('div', { class: 'mm-big', style: 'font-size:30px' }, same ? '✅ Identical' : '❌ Different'),
        h.table(['', 'File A', 'File B'], [['Name', A.name, B.name], ['Size', `${h.fmtBytes(a.length)} (${a.length.toLocaleString()} B)`, `${h.fmtBytes(b.length)} (${b.length.toLocaleString()} B)`], ['SHA-256', ha, hb], ['Modified', A.lastModified ? fmtDate(new Date(A.lastModified)) : '-', B.lastModified ? fmtDate(new Date(B.lastModified)) : '-']]));
      if (same) { out.append(h.note('Every byte matches. The names or dates may differ, but the contents are exactly the same.', 'ok')); return; }
      out.append(h.stats([['Bytes that differ', diffs.toLocaleString()], ['First difference at', first >= 0 ? '0x' + first.toString(16).toUpperCase() : 'end of shorter file'], ['Size difference', h.fmtBytes(Math.abs(a.length - b.length))], ['Match', (n ? (1 - Math.min(diffs, Math.max(a.length, b.length)) / Math.max(a.length, b.length)) * 100 : 0).toFixed(2) + '%']]));
      const around = first >= 0 ? first : n; const start = Math.max(0, Math.floor(around / 8) * 8 - 16);
      const dump = (x, y) => { const lines = []; for (let o = start; o < start + 64 && o < Math.max(x.length, y.length); o += 8) { let s = o.toString(16).padStart(8, '0') + '  '; for (let k = 0; k < 8; k++) { const i = o + k; s += i < x.length ? (x[i] !== y[i] ? '[' + hex2(x[i]) + ']' : ' ' + hex2(x[i]) + ' ') : '    '; } lines.push(s); } return lines.join('\n'); };
      out.append(h.grid(h.section('File A around the first difference', h.out({ text: dump(a, b) })), h.section('File B around the first difference', h.out({ text: dump(b, a) }))), el('div', { class: 'mm-muted' }, 'Bytes in [brackets] differ.'));
      if (list.length) out.append(h.section('First differences', h.table(['Offset', 'A', 'B'], list.slice(0, 60).map(i => ['0x' + i.toString(16).toUpperCase(), hex2(a[i]), hex2(b[i])]))));
      if (a.length < 2e6 && b.length < 2e6 && isUtf8(a) && isUtf8(b) && !a.includes(0) && !b.includes(0)) {
        const d = lineDiff(new TextDecoder().decode(a), new TextDecoder().decode(b));
        if (d) { const changed = d.filter(x => x[0] !== ' ').length; const box = el('div', { class: 'mmf-diff' }); d.forEach(([k, t], i) => { if (k === ' ' && !d.slice(Math.max(0, i - 2), i + 3).some(x => x[0] !== ' ')) return; box.append(el('div', { class: k === '+' ? 'add' : k === '-' ? 'del' : '' }, (k === ' ' ? '  ' : k + ' ') + t)); }); out.append(h.section(`Text differences (${changed} line${changed === 1 ? '' : 's'})`, box)); }
      }
    });
    const load = (f, w) => { if (w === 'a') { A = f; la.textContent = `File A: ${f.name} (${h.fmtBytes(f.size)})`; } else { B = f; lb.textContent = `File B: ${f.name} (${h.fmtBytes(f.size)})`; } compare(); };
    root.append(h.grid(h.drop({ label: 'File A', onFiles: ([f]) => load(f, 'a') }), h.drop({ label: 'File B', onFiles: ([f]) => load(f, 'b') })), h.row(la, lb), out);
  });

  /* ---------------- Batch rename ---------------- */
  T('batch-rename', root => {
    let files = [];
    const pattern = h.input({ value: '{name}', placeholder: '{name}-{n}' });
    const find = h.input({ placeholder: 'text to find' }), repl = h.input({ placeholder: 'replace with' }), rx = h.check('Regular expression', false);
    const caseSel = h.select([['keep', 'Keep case'], ['lower', 'lowercase'], ['upper', 'UPPERCASE'], ['title', 'Title Case'], ['kebab', 'kebab-case'], ['snake', 'snake_case']], 'keep');
    const spaces = h.select([['keep', 'Keep spaces'], ['-', 'Spaces → -'], ['_', 'Spaces → _'], ['', 'Remove spaces']], 'keep');
    const start = h.num({ value: 1 }), pad = h.num({ value: 2, min: 1, max: 8 }), extCase = h.select([['keep', 'Keep extension'], ['lower', 'lowercase extension'], ['new', 'Change extension…']], 'keep'); const newExt = h.input({ placeholder: 'jpg', style: 'max-width:90px' });
    const sort = h.select([['added', 'Order added'], ['name', 'By name'], ['date', 'By date modified'], ['size', 'By size']], 'added');
    const preview = el('div'); const stats = el('div', { class: 'mm-muted' });
    const script = h.select([['ps', 'Windows PowerShell'], ['sh', 'Mac / Linux terminal']], 'ps');
    const plan = () => {
      const list = [...files]; if (sort.value === 'name') list.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })); if (sort.value === 'date') list.sort((a, b) => a.lastModified - b.lastModified); if (sort.value === 'size') list.sort((a, b) => a.size - b.size);
      const used = new Map(); let bad = null;
      const out = list.map((f, i) => {
        const base = h.baseName(f.name), ext0 = f.name.includes('.') ? f.name.slice(f.name.lastIndexOf('.') + 1) : '';
        const d = new Date(f.lastModified || Date.now()); const iso = d.toISOString().slice(0, 10);
        let s = pattern.value.replace(/\{n(?::(\d+))?\}/g, (_, p) => String((+start.value || 0) + i).padStart(p ? +p : +pad.value || 1, '0'))
          .replace(/\{name\}/g, base).replace(/\{ext\}/g, ext0).replace(/\{date\}/g, iso).replace(/\{time\}/g, d.toTimeString().slice(0, 8).replace(/:/g, '-')).replace(/\{today\}/g, new Date().toISOString().slice(0, 10)).replace(/\{folder\}/g, (pathOf(f).split('/').slice(-2, -1)[0] || '')).replace(/\{size\}/g, h.fmtBytes(f.size).replace(' ', ''));
        if (find.value) { try { s = rx.input.checked ? s.replace(new RegExp(find.value, 'g'), repl.value) : s.split(find.value).join(repl.value); } catch (e) { bad = 'Regular expression error: ' + e.message; } }
        if (spaces.value !== 'keep') s = s.replace(/\s+/g, spaces.value);
        const words = s.split(/[\s_\-]+|(?<=[a-z])(?=[A-Z])/).filter(Boolean);
        if (caseSel.value === 'lower') s = s.toLowerCase(); else if (caseSel.value === 'upper') s = s.toUpperCase(); else if (caseSel.value === 'title') s = s.replace(/\b\p{L}/gu, c => c.toUpperCase()); else if (caseSel.value === 'kebab') s = words.join('-').toLowerCase(); else if (caseSel.value === 'snake') s = words.join('_').toLowerCase();
        s = s.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').trim() || 'file';
        let ext = extCase.value === 'new' ? newExt.value.replace(/^\./, '') : extCase.value === 'lower' ? ext0.toLowerCase() : ext0;
        let full = ext ? `${s}.${ext}` : s; const key = full.toLowerCase();
        let conflict = false; if (used.has(key)) { conflict = true; let k = 2; while (used.has(`${s}-${k}.${ext}`.toLowerCase())) k++; full = ext ? `${s}-${k}.${ext}` : `${s}-${k}`; }
        used.set(full.toLowerCase(), 1);
        return { f, name: full, conflict };
      });
      return { out, bad };
    };
    const draw = () => {
      preview.innerHTML = ''; if (!files.length) { preview.append(h.note('Add some files to see the new names.')); return; }
      const { out, bad } = plan(); if (bad) preview.append(h.note(bad, 'err'));
      const changed = out.filter(o => o.name !== o.f.name).length, conf = out.filter(o => o.conflict).length;
      stats.textContent = `${changed} of ${out.length} names change${conf ? ` · ${conf} clash(es) got a -2, -3… ending` : ''}`;
      preview.append(h.table(['#', 'Old name', '→ New name'], out.slice(0, 500).map((o, i) => [i + 1, o.f.name, el('b', { style: o.conflict ? 'color:var(--coral)' : '' }, o.name)])));
    };
    root.addEventListener('input', h.debounce(draw, 120)); root.addEventListener('change', h.debounce(draw, 120));
    const go = h.btn('📦 Download renamed (ZIP)', () => h.busy(go, async () => { if (!files.length) throw new Error('Add some files first.'); const { out, bad } = plan(); if (bad) throw new Error(bad); h.download(await h.zip(out.map(o => ({ name: o.name, data: o.f }))), 'renamed-files.zip'); }), 'primary');
    const copyScript = h.btn('📋 Copy rename commands', () => { const { out } = plan(); const q = s => script.value === 'ps' ? `'${s.replace(/'/g, "''")}'` : `'${s.replace(/'/g, `'\\''`)}'`; h.copy(out.filter(o => o.name !== o.f.name).map(o => script.value === 'ps' ? `Rename-Item -LiteralPath ${q(o.f.name)} -NewName ${q(o.name)}` : `mv -n -- ${q(o.f.name)} ${q(o.name)}`).join('\n')); });
    root.append(h.drop({ multiple: true, label: 'Drop the files you want to rename', onFiles: fl => { files = files.concat(fl); draw(); } }),
      h.card(el('div', { class: 'mm-toolbody' }, h.row(h.field('New name pattern', pattern, 'Tokens: {name} {n} {n:3} {date} {time} {today} {folder} {ext} {size}'), h.field('Order', sort)),
        h.row(h.field('Find', find), h.field('Replace with', repl), rx), h.row(h.field('Letter case', caseSel), h.field('Spaces', spaces), h.field('Start number', start), h.field('Digits for {n}', pad)),
        h.row(h.field('Extension', extCase), newExt, h.btn('Clear files', () => { files = []; draw(); }, 'small')), stats, preview,
        h.row(go, script, copyScript), el('div', { class: 'mm-muted' }, 'Browsers can’t rename files on your disk, so you get a ZIP with the new names. Or copy the commands and run them in that folder to rename the originals.'))));
    draw();
  });

  /* ---------------- Batch image processor ---------------- */
  T('batch-images', root => {
    let files = [];
    const resize = h.select([['none', 'Keep size'], ['fit', 'Fit inside a box'], ['width', 'Set width'], ['pct', 'Scale by %']], 'fit');
    const bw = h.num({ value: 1600, min: 1 }), bh = h.num({ value: 1600, min: 1 }), pct = h.num({ value: 50, min: 1, max: 400 });
    const fmt = h.select([['image/jpeg', 'JPG'], ['image/webp', 'WebP'], ['image/png', 'PNG'], ['same', 'Same as original']], 'image/jpeg');
    const q = h.range({ min: 30, max: 100, value: 82 }); const qv = el('span', { class: 'mm-muted' }, '82%'); q.oninput = () => { qv.textContent = q.value + '%'; };
    const enlarge = h.check('Allow making small images bigger', false); const naming = h.input({ value: '{name}' });
    const bg = h.color('#ffffff');
    const fBox = h.field('Box (w × h)', el('div', { style: 'display:flex;gap:6px' }, bw, bh)), fPct = h.field('Percent', pct);
    const sync = () => { fBox.hidden = !['fit', 'width'].includes(resize.value); bh.hidden = resize.value === 'width'; fPct.hidden = resize.value !== 'pct'; };
    resize.onchange = sync; sync();
    const list = el('div', { class: 'mm-muted' }); const out = el('div', { class: 'mm-toolbody' });
    const go = h.btn('✨ Process all', () => h.busy(go, async () => {
      if (!files.length) throw new Error('Add some images first.');
      const res = []; const rows = []; let i = 0; let fellBack = false;
      for (const f of files) {
        i++; go.textContent = `✨ ${i} of ${files.length}…`;
        try {
          let src = f; if (/heic|heif/i.test(f.type) || /\.(heic|heif)$/i.test(f.name)) { const c = await h.vendor('heic2any'); src = await c({ blob: f, toType: 'image/png' }); if (Array.isArray(src)) src = src[0]; }
          const img = await h.loadImage(src); let w = img.naturalWidth, hh = img.naturalHeight; let k = 1;
          if (resize.value === 'fit') k = Math.min(+bw.value / w, +bh.value / hh); else if (resize.value === 'width') k = +bw.value / w; else if (resize.value === 'pct') k = +pct.value / 100;
          if (!enlarge.input.checked) k = Math.min(1, k); const nw = Math.max(1, Math.round(w * k)), nh = Math.max(1, Math.round(hh * k));
          let type = fmt.value === 'same' ? (['image/png', 'image/jpeg', 'image/webp'].includes(f.type) ? f.type : 'image/png') : fmt.value;
          const { c, ctx } = h.canvas(nw, nh); if (type === 'image/jpeg') { ctx.fillStyle = bg.value; ctx.fillRect(0, 0, nw, nh); }
          ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, 0, 0, nw, nh); URL.revokeObjectURL(img.src);
          let blob = await h.toBlob(c, type, type === 'image/png' ? undefined : +q.value / 100); if (blob.type !== type) { fellBack = true; type = blob.type; }
          const ext = { 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/png': 'png' }[type] || 'png';
          const name = naming.value.replace(/\{name\}/g, h.baseName(f.name)).replace(/\{n\}/g, String(i).padStart(String(files.length).length, '0')).replace(/\{w\}/g, nw).replace(/\{h\}/g, nh) + '.' + ext;
          res.push({ name, data: blob }); rows.push([f.name, `${w}×${hh}`, h.fmtBytes(f.size), '→', name, `${nw}×${nh}`, h.fmtBytes(blob.size), (blob.size < f.size ? '−' : '+') + Math.abs(Math.round((1 - blob.size / f.size) * 100)) + '%']);
        } catch (e) { rows.push([f.name, '-', h.fmtBytes(f.size), '✕', 'could not read this image', '', '', '']); }
      }
      const before = files.reduce((s, f) => s + f.size, 0), after = res.reduce((s, r) => s + r.data.size, 0);
      out.innerHTML = ''; out.append(h.stats([['Images', res.length], ['Before', h.fmtBytes(before)], ['After', h.fmtBytes(after)], ['Saved', Math.max(0, Math.round((1 - after / Math.max(1, before)) * 100)) + '%']]), fellBack ? h.note('This browser can’t write WebP, so PNG was used.', 'warn') : '', h.table(['Original', 'Size', 'Bytes', '', 'New file', 'Size', 'Bytes', 'Change'], rows), h.row(h.btn('⬇ Download again', () => h.saveAll(res, 'processed-images.zip'), 'primary')));
      await h.saveAll(res, 'processed-images.zip');
    }), 'primary');
    root.append(h.drop({ accept: 'image/*,.heic,.heif', multiple: true, label: 'Drop lots of images', onFiles: fl => { files = files.concat(fl.filter(f => /^image\//.test(f.type) || /\.(heic|heif|jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name))); list.textContent = `${files.length} image${files.length === 1 ? '' : 's'} ready (${h.fmtBytes(files.reduce((s, f) => s + f.size, 0))})`; } }),
      h.card(el('div', { class: 'mm-toolbody' }, list, h.row(h.field('Resize', resize), fBox, fPct, enlarge), h.row(h.field('Format', fmt), h.field('Quality', el('div', null, q, qv)), h.field('JPG background', bg)),
        h.row(h.field('File names', naming, 'Tokens: {name} {n} {w} {h}'), h.btn('Clear', () => { files = []; list.textContent = ''; }, 'small')), h.row(go),
        el('div', { class: 'mm-muted' }, 'Photos are re-drawn, which also strips hidden camera data (EXIF, GPS). Phone photos are turned the right way up.'))), out);
  });
})();
