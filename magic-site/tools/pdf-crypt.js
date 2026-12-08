/* Mr. Morris' Magic Site: PDF password engine (part of the PDF tools).
 * Standard security handler: reads RC4 40/128-bit, AES-128 and AES-256 files,
 * writes AES-256 (V5/R6). Small MD5, RC4 and AES are written here so nothing leaves the browser. */
(function () {
  'use strict';
  const P = window.MMPDF = window.MMPDF || {};
  if (P.crypt) return;

  /* ---------------- byte helpers ---------------- */
  const concat = arrs => { let n = 0; for (const a of arrs) n += a.length; const o = new Uint8Array(n); let p = 0; for (const a of arrs) { o.set(a, p); p += a.length; } return o; };
  const eq = (a, b) => { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
  const rand = n => crypto.getRandomValues(new Uint8Array(n));
  const toHex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  const le32 = v => { v >>>= 0; return new Uint8Array([v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]); };

  /* ---------------- MD5 ---------------- */
  const MD5K = new Int32Array(64), MD5S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  for (let i = 0; i < 64; i++) MD5K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) | 0;
  function md5(data) {
    const n = data.length, len = Math.ceil((n + 9) / 64) * 64;
    const buf = new Uint8Array(len); buf.set(data); buf[n] = 0x80;
    const dv = new DataView(buf.buffer);
    dv.setUint32(len - 8, (n * 8) >>> 0, true); dv.setUint32(len - 4, Math.floor(n / 536870912), true);
    let a0 = 0x67452301, b0 = 0xefcdab89 | 0, c0 = 0x98badcfe | 0, d0 = 0x10325476;
    const M = new Int32Array(16);
    for (let off = 0; off < len; off += 64) {
      for (let i = 0; i < 16; i++) M[i] = dv.getInt32(off + i * 4, true);
      let A = a0, B = b0, C = c0, D = d0;
      for (let i = 0; i < 64; i++) {
        let F, g;
        if (i < 16) { F = (B & C) | (~B & D); g = i; }
        else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) & 15; }
        else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) & 15; }
        else { F = C ^ (B | ~D); g = (7 * i) & 15; }
        F = (F + A + MD5K[i] + M[g]) | 0;
        const s = MD5S[(i >> 4) * 4 + (i & 3)];
        A = D; D = C; C = B;
        B = (B + ((F << s) | (F >>> (32 - s)))) | 0;
      }
      a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
    }
    return concat([le32(a0), le32(b0), le32(c0), le32(d0)]);
  }

  /* ---------------- RC4 ---------------- */
  function rc4(key, data) {
    const s = new Uint8Array(256); for (let i = 0; i < 256; i++) s[i] = i;
    for (let i = 0, j = 0; i < 256; i++) { j = (j + s[i] + key[i % key.length]) & 255; const t = s[i]; s[i] = s[j]; s[j] = t; }
    const out = new Uint8Array(data.length);
    for (let k = 0, i = 0, j = 0; k < data.length; k++) {
      i = (i + 1) & 255; j = (j + s[i]) & 255; const t = s[i]; s[i] = s[j]; s[j] = t;
      out[k] = data[k] ^ s[(s[i] + s[j]) & 255];
    }
    return out;
  }

  /* ---------------- AES (table based, 128 and 256 bit keys) ---------------- */
  const ENC = [0, 1, 2, 3].map(() => new Uint32Array(256)), DEC = [0, 1, 2, 3].map(() => new Uint32Array(256));
  const SBOX = new Uint8Array(256), SINV = new Uint8Array(256);
  (() => {
    const d = new Uint8Array(256), th = new Uint8Array(256);
    for (let i = 0; i < 256; i++) { d[i] = (i << 1) ^ ((i >> 7) * 283); th[d[i] ^ i] = i; }
    let x = 0, xi = 0;
    while (!SBOX[x]) {
      let s = xi ^ (xi << 1) ^ (xi << 2) ^ (xi << 3) ^ (xi << 4);
      s = (s >> 8) ^ (s & 255) ^ 99;
      SBOX[x] = s; SINV[s] = x;
      const x2 = d[x], x4 = d[x2], x8 = d[x4];
      let tDec = (x8 * 0x1010101) ^ (x4 * 0x10001) ^ (x2 * 0x101) ^ (x * 0x1010100);
      let tEnc = (d[s] * 0x101) ^ (s * 0x1010100);
      for (let i = 0; i < 4; i++) {
        ENC[i][x] = tEnc = (tEnc << 24) ^ (tEnc >>> 8);
        DEC[i][s] = tDec = (tDec << 24) ^ (tDec >>> 8);
      }
      x ^= x2 || 1; xi = th[xi] || 1;
    }
  })();
  function aesKey(bytes) {
    const kl = bytes.length / 4, ek = [];
    for (let i = 0; i < kl; i++) ek.push((bytes[4 * i] << 24) | (bytes[4 * i + 1] << 16) | (bytes[4 * i + 2] << 8) | bytes[4 * i + 3]);
    let rcon = 1, i;
    for (i = kl; i < 4 * kl + 28; i++) {
      let t = ek[i - 1];
      if (i % kl === 0 || (kl === 8 && i % kl === 4)) {
        t = (SBOX[t >>> 24] << 24) ^ (SBOX[(t >> 16) & 255] << 16) ^ (SBOX[(t >> 8) & 255] << 8) ^ SBOX[t & 255];
        if (i % kl === 0) { t = (t << 8) ^ (t >>> 24) ^ (rcon << 24); rcon = (rcon << 1) ^ ((rcon >> 7) * 283); }
      }
      ek[i] = ek[i - kl] ^ t;
    }
    const dk = [];
    for (let j = 0; i; j++, i--) {
      const t = ek[j & 3 ? i : i - 4];
      dk[j] = (i <= 4 || j < 4) ? t : DEC[0][SBOX[t >>> 24]] ^ DEC[1][SBOX[(t >> 16) & 255]] ^ DEC[2][SBOX[(t >> 8) & 255]] ^ DEC[3][SBOX[t & 255]];
    }
    return [Int32Array.from(ek), Int32Array.from(dk)];
  }
  function aesBlock(keys, dir, inp, out) {
    const key = keys[dir], T = dir ? DEC : ENC, sb = dir ? SINV : SBOX;
    const T0 = T[0], T1 = T[1], T2 = T[2], T3 = T[3];
    let a = inp[0] ^ key[0], b = inp[dir ? 3 : 1] ^ key[1], c = inp[2] ^ key[2], d = inp[dir ? 1 : 3] ^ key[3];
    const n = key.length / 4 - 2; let k = 4;
    for (let i = 0; i < n; i++) {
      const a2 = T0[a >>> 24] ^ T1[(b >> 16) & 255] ^ T2[(c >> 8) & 255] ^ T3[d & 255] ^ key[k];
      const b2 = T0[b >>> 24] ^ T1[(c >> 16) & 255] ^ T2[(d >> 8) & 255] ^ T3[a & 255] ^ key[k + 1];
      const c2 = T0[c >>> 24] ^ T1[(d >> 16) & 255] ^ T2[(a >> 8) & 255] ^ T3[b & 255] ^ key[k + 2];
      d = T0[d >>> 24] ^ T1[(a >> 16) & 255] ^ T2[(b >> 8) & 255] ^ T3[c & 255] ^ key[k + 3];
      k += 4; a = a2; b = b2; c = c2;
    }
    for (let i = 0; i < 4; i++) {
      out[dir ? 3 & -i : i] = (sb[a >>> 24] << 24) ^ (sb[(b >> 16) & 255] << 16) ^ (sb[(c >> 8) & 255] << 8) ^ sb[d & 255] ^ key[k++];
      const t = a; a = b; b = c; c = d; d = t;
    }
  }
  const rdW = (b, o) => (b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3];
  const wrW = (b, o, v) => { b[o] = v >>> 24; b[o + 1] = (v >>> 16) & 255; b[o + 2] = (v >>> 8) & 255; b[o + 3] = v & 255; };
  function cbcEncrypt(key, iv, data, pad = true) {
    const keys = aesKey(key);
    const padN = pad ? 16 - (data.length % 16) : 0;
    if (!pad && data.length % 16) throw new Error('AES data must be a multiple of 16 bytes');
    const src = padN ? concat([data, new Uint8Array(padN).fill(padN)]) : data;
    const out = new Uint8Array(src.length);
    const prev = [rdW(iv, 0), rdW(iv, 4), rdW(iv, 8), rdW(iv, 12)], blk = [0, 0, 0, 0];
    for (let o = 0; o < src.length; o += 16) {
      for (let i = 0; i < 4; i++) blk[i] = rdW(src, o + 4 * i) ^ prev[i];
      aesBlock(keys, 0, blk, prev);
      for (let i = 0; i < 4; i++) wrW(out, o + 4 * i, prev[i]);
    }
    return out;
  }
  function cbcDecrypt(key, iv, data, unpad = true) {
    const keys = aesKey(key);
    const n = data.length - (data.length % 16);
    const out = new Uint8Array(n);
    let prev = [rdW(iv, 0), rdW(iv, 4), rdW(iv, 8), rdW(iv, 12)];
    const blk = [0, 0, 0, 0], res = [0, 0, 0, 0];
    for (let o = 0; o < n; o += 16) {
      for (let i = 0; i < 4; i++) blk[i] = rdW(data, o + 4 * i);
      aesBlock(keys, 1, blk, res);
      for (let i = 0; i < 4; i++) wrW(out, o + 4 * i, res[i] ^ prev[i]);
      prev = blk.slice();
    }
    if (unpad && n) {
      const p = out[n - 1];
      if (p >= 1 && p <= 16) { let ok = true; for (let i = n - p; i < n; i++) if (out[i] !== p) { ok = false; break; } if (ok) return out.subarray(0, n - p); }
    }
    return out;
  }

  /* ---------------- SHA (browser built-in) ---------------- */
  const sha = async (alg, bytes) => new Uint8Array(await crypto.subtle.digest(alg, bytes));

  /* ---------------- PDF key algorithms ---------------- */
  const PAD = new Uint8Array([0x28, 0xBF, 0x4E, 0x5E, 0x4E, 0x75, 0x8A, 0x41, 0x64, 0x00, 0x4E, 0x56, 0xFF, 0xFA, 0x01, 0x08, 0x2E, 0x2E, 0x00, 0xB6, 0xD0, 0x68, 0x3E, 0x80, 0x2F, 0x0C, 0xA9, 0xFE, 0x64, 0x53, 0x69, 0x7A]);
  const padPw = pw => { const o = new Uint8Array(32), n = Math.min(32, pw.length); o.set(pw.subarray(0, n)); o.set(PAD.subarray(0, 32 - n), n); return o; };
  const latin1 = s => Uint8Array.from([...s], ch => { const c = ch.codePointAt(0); return c < 256 ? c : 63; });
  const utf8pw = s => new TextEncoder().encode(s.normalize('NFKC')).subarray(0, 127);

  function legacyFileKey(pw, E) {
    const parts = [padPw(pw), E.O.subarray(0, 32), le32(E.P), E.id0];
    if (E.R >= 4 && !E.encMeta) parts.push(new Uint8Array([255, 255, 255, 255]));
    let hsh = md5(concat(parts));
    if (E.R >= 3) for (let i = 0; i < 50; i++) hsh = md5(hsh.subarray(0, E.len));
    return hsh.slice(0, E.len);
  }
  function legacyUserOk(key, E) {
    if (E.R === 2) return eq(rc4(key, PAD), E.U.subarray(0, 32));
    let x = rc4(key, md5(concat([PAD, E.id0])));
    for (let i = 1; i <= 19; i++) x = rc4(key.map(b => b ^ i), x);
    return eq(x.subarray(0, 16), E.U.subarray(0, 16));
  }
  function legacyOwnerToUser(pw, E) {
    let hsh = md5(padPw(pw));
    if (E.R >= 3) for (let i = 0; i < 50; i++) hsh = md5(hsh);
    const key = hsh.slice(0, E.len);
    let x = E.O.slice(0, 32);
    if (E.R === 2) x = rc4(key, x); else for (let i = 19; i >= 0; i--) x = rc4(key.map(b => b ^ i), x);
    return x;
  }
  async function hash2B(pw, salt, udata, R) {
    let K = await sha('SHA-256', concat([pw, salt, udata]));
    if (R === 5) return K;
    let i = 0;
    for (;;) {
      const unit = concat([pw, K, udata]), K1 = new Uint8Array(unit.length * 64);
      for (let j = 0; j < 64; j++) K1.set(unit, j * unit.length);
      const E = cbcEncrypt(K.subarray(0, 16), K.subarray(16, 32), K1, false);
      let s = 0; for (let j = 0; j < 16; j++) s += E[j];
      K = await sha(['SHA-256', 'SHA-384', 'SHA-512'][s % 3], E);
      i++;
      if (i >= 64 && E[E.length - 1] <= i - 32) break;
    }
    return K.subarray(0, 32);
  }

  /* read the /Encrypt dictionary into a plain object */
  function readEncrypt(L, ctx) {
    const encRef = ctx.trailerInfo.Encrypt;
    const enc = encRef && ctx.lookup(encRef);
    if (!enc || !(enc instanceof L.PDFDict)) return null;
    const N = n => L.PDFName.of(n);
    const num = (d, k, def) => { const v = d.lookup(N(k)); return v instanceof L.PDFNumber ? v.asNumber() : def; };
    const name = (d, k) => { const v = d.lookup(N(k)); return v instanceof L.PDFName ? v.decodeText() : null; };
    const bytes = (d, k) => { const v = d.lookup(N(k)); return v && v.asBytes ? v.asBytes() : new Uint8Array(0); };
    const filter = name(enc, 'Filter');
    if (filter && filter !== 'Standard') throw new Error(`This PDF uses the “${filter}” security handler (certificate or DRM based). Only password-protected PDFs can be opened here.`);
    const V = num(enc, 'V', 0), R = num(enc, 'R', 2);
    const emv = enc.lookup(N('EncryptMetadata'));
    const E = {
      ref: encRef instanceof L.PDFRef ? encRef : null, V, R, P: num(enc, 'P', -1) | 0,
      O: bytes(enc, 'O'), U: bytes(enc, 'U'), OE: bytes(enc, 'OE'), UE: bytes(enc, 'UE'),
      encMeta: !(emv instanceof L.PDFBool) || emv.asBoolean(),
      len: 5, stm: 'rc4', str: 'rc4',
    };
    const idArr = ctx.trailerInfo.ID ? ctx.lookup(ctx.trailerInfo.ID) : null;
    E.id0 = idArr instanceof L.PDFArray && idArr.size() ? idArr.lookup(0).asBytes() : new Uint8Array(0);
    const method = cfName => {
      if (!cfName || cfName === 'Identity') return 'none';
      const cf = enc.lookup(N('CF')); const f = cf instanceof L.PDFDict ? cf.lookup(N(cfName)) : null;
      const cfm = f instanceof L.PDFDict ? name(f, 'CFM') : null;
      if (cfm === 'AESV2') return 'aes128'; if (cfm === 'AESV3') return 'aes256'; if (cfm === 'None') return 'none';
      return 'rc4';
    };
    if (V === 1) E.len = 5;
    else if (V === 2 || V === 3) E.len = Math.round(num(enc, 'Length', 40) / 8);
    else if (V === 4) { E.len = 16; E.stm = method(name(enc, 'StmF') || 'Identity'); E.str = method(name(enc, 'StrF') || 'Identity'); }
    else if (V === 5) { E.len = 32; E.stm = method(name(enc, 'StmF') || 'Identity'); E.str = method(name(enc, 'StrF') || 'Identity'); if (E.stm === 'rc4') E.stm = 'aes256'; if (E.str === 'rc4') E.str = 'aes256'; }
    else throw new Error('This PDF uses an encryption version (V' + V + ') I do not know.');
    if (E.len < 5 || E.len > 32) E.len = 16;
    E.label = V === 5 ? 'AES-256' : E.stm === 'aes128' ? 'AES-128' : `RC4 ${E.len * 8}-bit`;
    return E;
  }

  /* find the file key for a password. Returns {key, owner} or null */
  async function fileKeyFor(E, password) {
    if (E.R >= 5) {
      const pw = utf8pw(password);
      const U48 = E.U.subarray(0, 48);
      if (eq((await hash2B(pw, E.O.subarray(32, 40), U48, E.R)).subarray(0, 32), E.O.subarray(0, 32))) {
        const k = await hash2B(pw, E.O.subarray(40, 48), U48, E.R);
        return { key: cbcDecrypt(k, new Uint8Array(16), E.OE.subarray(0, 32), false), owner: true };
      }
      if (eq((await hash2B(pw, E.U.subarray(32, 40), new Uint8Array(0), E.R)).subarray(0, 32), E.U.subarray(0, 32))) {
        const k = await hash2B(pw, E.U.subarray(40, 48), new Uint8Array(0), E.R);
        return { key: cbcDecrypt(k, new Uint8Array(16), E.UE.subarray(0, 32), false), owner: false };
      }
      return null;
    }
    const pw = latin1(password);
    const userPadded = legacyOwnerToUser(pw, E);
    let key = legacyFileKey(userPadded, E);
    if (legacyUserOk(key, E)) return { key, owner: true };
    key = legacyFileKey(pw, E);
    if (legacyUserOk(key, E)) return { key, owner: false };
    return null;
  }

  function makeCipher(E, fileKey) {
    const objKey = (ref, aes) => {
      if (E.V === 5) return fileKey;
      const n = ref.objectNumber, g = ref.generationNumber;
      const b = concat([fileKey, new Uint8Array([n & 255, (n >> 8) & 255, (n >> 16) & 255, g & 255, (g >> 8) & 255]), aes ? new Uint8Array([0x73, 0x41, 0x6C, 0x54]) : new Uint8Array(0)]);
      return md5(b).slice(0, Math.min(fileKey.length + 5, 16));
    };
    const run = (method, ref, data) => {
      if (method === 'none') return data;
      if (method === 'rc4') return rc4(objKey(ref, false), data);
      if (data.length < 16) return new Uint8Array(0);
      return cbcDecrypt(objKey(ref, true), data.subarray(0, 16), data.subarray(16), true);
    };
    return { stream: (ref, d) => run(E.stm, ref, d), string: (ref, d) => run(E.str, ref, d) };
  }

  /* Load an encrypted PDF with pdf-lib, patching its parser so encrypted object streams are decrypted first. */
  async function loadPatched(L, bytes, onObjStm) {
    const PP = L.PDFParser.prototype, OSP = L.PDFObjectStreamParser;
    const oldHeader = PP.parseIndirectObjectHeader, oldFor = OSP.forStream;
    let lastRef = null;
    PP.parseIndirectObjectHeader = function () { lastRef = oldHeader.call(this); return lastRef; };
    OSP.forStream = function (stream, tick) { return onObjStm(stream, lastRef, tick, oldFor); };
    try { return await L.PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false, throwOnInvalidObject: false }); }
    finally { PP.parseIndirectObjectHeader = oldHeader; OSP.forStream = oldFor; }
  }

  const isEncrypted = async bytes => {
    const L = await P.lib();
    const doc = await L.PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
    return doc.isEncrypted;
  };

  /** Inspect encryption without a password. */
  async function info(bytes) {
    const L = await P.lib();
    const doc = await loadPatched(L, bytes, () => ({ parseIntoContext: async () => {} }));
    const E = readEncrypt(L, doc.context);
    if (!E) return null;
    const needsPassword = !(await fileKeyFor(E, ''));
    return { ...E, needsPassword, perms: permsFromP(E.P) };
  }

  /** Decrypt with a password. Returns { doc (pdf-lib, decrypted), enc, owner }. Throws {code:'PASSWORD'} on a wrong password. */
  async function decrypt(bytes, password = '') {
    const L = await P.lib();
    const probe = await loadPatched(L, bytes, () => ({ parseIntoContext: async () => {} }));
    const E = readEncrypt(L, probe.context);
    if (!E) { const doc = await L.PDFDocument.load(bytes, { updateMetadata: false }); return { doc, enc: null, owner: true }; }
    const found = await fileKeyFor(E, password);
    if (!found) { const err = new Error(password ? 'That password is not right for this PDF.' : 'This PDF needs a password to open.'); err.code = 'PASSWORD'; throw err; }
    const C = makeCipher(E, found.key);
    const inObjStm = new Set();
    const doc = await loadPatched(L, bytes, (stream, ref, tick, oldFor) => {
      const plain = ref ? C.stream(ref, stream.contents) : stream.contents;
      const parser = oldFor.call(L.PDFObjectStreamParser, L.PDFRawStream.of(stream.dict, plain), tick);
      const ctx = stream.dict.context;
      const orig = parser.parseIntoContext.bind(parser);
      parser.parseIntoContext = async () => {
        const before = new Set(ctx.enumerateIndirectObjects().map(([r]) => r.tag));
        await orig();
        for (const [r] of ctx.enumerateIndirectObjects()) if (!before.has(r.tag)) inObjStm.add(r.tag);
      };
      return parser;
    });
    const ctx = doc.context;
    const N = n => L.PDFName.of(n);
    const isStr = v => v instanceof L.PDFString || v instanceof L.PDFHexString;
    const decStr = (ref, v) => L.PDFHexString.of(toHex(C.string(ref, v.asBytes())));
    const walk = (ref, o) => {
      if (o instanceof L.PDFDict) {
        for (const [k, v] of o.entries()) { if (isStr(v)) o.set(k, decStr(ref, v)); else if (v instanceof L.PDFDict || v instanceof L.PDFArray) walk(ref, v); }
      } else if (o instanceof L.PDFArray) {
        for (let i = 0; i < o.size(); i++) { const v = o.get(i); if (isStr(v)) o.set(i, decStr(ref, v)); else if (v instanceof L.PDFDict || v instanceof L.PDFArray) walk(ref, v); }
      }
    };
    for (const [ref, obj] of ctx.enumerateIndirectObjects()) {
      if (E.ref && ref.objectNumber === E.ref.objectNumber) continue;
      if (inObjStm.has(ref.tag)) continue;
      if (obj instanceof L.PDFRawStream) {
        const type = obj.dict.lookup(N('Type'));
        if (type === N('XRef')) continue;
        if (!(type === N('Metadata') && !E.encMeta)) obj.contents = C.stream(ref, obj.contents);
        walk(ref, obj.dict);
      } else if (isStr(obj)) ctx.assign(ref, decStr(ref, obj));
      else walk(ref, obj);
    }
    if (E.ref) ctx.delete(E.ref);
    ctx.trailerInfo.Encrypt = undefined;
    return { doc, enc: E, owner: found.owner };
  }

  /* permission bits (PDF spec table 22) */
  const PERMS = [
    ['print', 3, 'Print'], ['printHigh', 12, 'Print in high quality'], ['modify', 4, 'Edit the document'],
    ['copy', 5, 'Copy text and images'], ['annotate', 6, 'Add comments and annotations'], ['fill', 9, 'Fill in form fields'],
    ['accessibility', 10, 'Screen readers / accessibility'], ['assemble', 11, 'Insert, rotate or delete pages'],
  ];
  function permsFromP(p) { const o = {}; for (const [k, bit] of PERMS) o[k] = !!(p & (1 << (bit - 1))); return o; }
  function pFromPerms(perms) {
    let p = 0xFFFFF0C0 | 0; // reserved bits set, all permissions off
    for (const [k, bit] of PERMS) if (perms[k] !== false) p |= 1 << (bit - 1);
    return p | 0;
  }

  /** Encrypt an unencrypted PDF (bytes) with AES-256. opts: {userPassword, ownerPassword, perms} → Uint8Array */
  async function encrypt(bytes, opts = {}) {
    const L = await P.lib();
    const doc = await L.PDFDocument.load(bytes, { updateMetadata: false });
    const ctx = doc.context;
    const user = utf8pw(opts.userPassword || '');
    const owner = utf8pw(opts.ownerPassword || opts.userPassword || toHex(rand(16)));
    const p = pFromPerms(opts.perms || {});
    const FK = rand(32), zero = new Uint8Array(16);
    const uvs = rand(8), uks = rand(8);
    const U = concat([await hash2B(user, uvs, new Uint8Array(0), 6), uvs, uks]);
    const UE = cbcEncrypt(await hash2B(user, uks, new Uint8Array(0), 6), zero, FK, false);
    const ovs = rand(8), oks = rand(8);
    const O = concat([await hash2B(owner, ovs, U, 6), ovs, oks]);
    const OE = cbcEncrypt(await hash2B(owner, oks, U, 6), zero, FK, false);
    const permsBlock = concat([le32(p), new Uint8Array([255, 255, 255, 255, 0x54, 0x61, 0x64, 0x62]), rand(4)]);
    const Perms = cbcEncrypt(FK, zero, permsBlock, false);
    const enc = d => { const iv = rand(16); return concat([iv, cbcEncrypt(FK, iv, d, true)]); };
    const isStr = v => v instanceof L.PDFString || v instanceof L.PDFHexString;
    const encStr = v => L.PDFHexString.of(toHex(enc(v.asBytes())));
    const walk = o => {
      if (o instanceof L.PDFDict) { for (const [k, v] of o.entries()) { if (isStr(v)) o.set(k, encStr(v)); else if (v instanceof L.PDFDict || v instanceof L.PDFArray) walk(v); } }
      else if (o instanceof L.PDFArray) { for (let i = 0; i < o.size(); i++) { const v = o.get(i); if (isStr(v)) o.set(i, encStr(v)); else if (v instanceof L.PDFDict || v instanceof L.PDFArray) walk(v); } }
    };
    for (const [ref, obj] of ctx.enumerateIndirectObjects()) {
      if (obj instanceof L.PDFStream) {
        const contents = obj instanceof L.PDFRawStream ? obj.contents : obj.getContents();
        walk(obj.dict);
        ctx.assign(ref, L.PDFRawStream.of(obj.dict, enc(contents)));
      } else if (isStr(obj)) ctx.assign(ref, encStr(obj));
      else walk(obj);
    }
    if (!ctx.trailerInfo.ID) { const id = toHex(rand(16)); ctx.trailerInfo.ID = ctx.obj([L.PDFHexString.of(id), L.PDFHexString.of(id)]); }
    const H = b => L.PDFHexString.of(toHex(b));
    const encDict = ctx.obj({
      Filter: 'Standard', V: 5, R: 6, Length: 256,
      CF: { StdCF: { AuthEvent: 'DocOpen', CFM: 'AESV3', Length: 32 } }, StmF: 'StdCF', StrF: 'StdCF',
      O: H(O), U: H(U), OE: H(OE), UE: H(UE), Perms: H(Perms), P: p, EncryptMetadata: true,
    });
    ctx.trailerInfo.Encrypt = ctx.register(encDict);
    return await doc.save({ useObjectStreams: false, addDefaultPage: false, updateFieldAppearances: false });
  }

  P.crypt = { info, decrypt, encrypt, isEncrypted, PERMS, permsFromP, pFromPerms, _t: { md5, rc4, cbcEncrypt, cbcDecrypt, hash2B } };
})();
