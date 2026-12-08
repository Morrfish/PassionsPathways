/* Mr. Morris' Magic Site: passphrase protection for private keys (loaded by tools/security.js on demand).
 * - OpenSSH "openssh-key-v1" encryption: bcrypt_pbkdf (own Blowfish/bcrypt code, following the OpenBSD
 *   design) + aes256-ctr via SubtleCrypto.
 * - PKCS#8 "ENCRYPTED PRIVATE KEY": PBES2 with PBKDF2-HMAC-SHA256 and AES-256-CBC via SubtleCrypto. */
(function () {
  'use strict';
  const S = window.MMSec = window.MMSec || {};
  const subtle = crypto.subtle, te = new TextEncoder();
  const concat = (...arrs) => { const n = arrs.reduce((a, b) => a + b.length, 0); const o = new Uint8Array(n); let p = 0; for (const a of arrs) { o.set(a, p); p += a.length; } return o; };
  const u32be = n => { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n); return b; };
  const rand = n => crypto.getRandomValues(new Uint8Array(n));
  const sha512 = async b => new Uint8Array(await subtle.digest('SHA-512', b));

  /* ---------- Blowfish initial state: the hex digits of pi ---------- */
  const PI_B64 = 'JD9qiIWjCNMTGYouA3BzRKQJOCIpnzHQCC76mOxObIlFKCHmONATd75UZs806QxswKwpt8l8UN0/hNW1tUcJF5IW1dmJefsb0TELppjftawv/XLb0Brft7jhr+1qJn6WunyQRfEsf5kkoZlHs5Fs9wgB8uKFjvwWY2kg2HFXTmmkWP6j9JM9fg2VdI9yjrZYcYvNWIIVSu57VKQdwlpZtZww1Tkq8mATxdGwIyhghfDKQXkYuNs474553LBgOhgObJ4Oi7Aeij7XFXfBvTFLJ3ivL9pVYFxg5lUl86pVq5RXSJhiY+gUQFXKOWoqqxC2tMxcNBFB6M6hVIavfHLpk7PuFBFjb7wqK6nFXXQYMfbOXD4Wm4eTHq/WujNsJM9cejJTgSiVhnc7j0iYa0u5r8S/6BtmKCGTYdgJzPshqZFIfKxgXeyAMu+EXV3phXWx3CYjAutlG4gjiT6B05asxQ9tb/OD9EI5LgtEgqSEIARpyPBKnh+bXiHGaEL26WyaZwycYavTiPBqUaDS2FQvaJYPpyirUTOjbu8LbBN6O+S6O/BQfvsqmKHxZR05rwF2ZspZPoJDDoiM7oYZRW+ftH2EpcM7i16+4G912IXBIHNAGkSfVsFqpk7TqmI2P3cGG/7fckKbAj030Nck0AoSSNsP6tNJ8cCbB1NyyYCZG3sl1HnY9uje9+P+UBq2eUw7l2zgvQTABrrBqU+2QJ9gxF5cnsIZaiRjaPtvrz5sU7UTObLrO1Lsb238UR+bMJUszIFFRK9evQm+49AE3jNK/WYPKAcZLkuzwMuoV0XIdA/SC185udP721V5wL0aYDIK1qEAxkAscnlnnyX++x+jzI6l6fjbMiL4PHUW3/1haxUvUB7IrQVSqzI9tfr9I4dgUzF7SD4A34KeXFe7ym+MoBqHVi7fF2nb1UKo9ih+/8OsZzLGjE9Vc2lbJ7C7yljI4f+jXbjwEaAQ+j2Y/SGDuEr8tWwt0dNbmlPkebb4RWXSjkm8S/uXkOHd8tqky34zYvsTQc7kxujvIMraNndMAdB+nv4r8R+0ldvaTa6QkZjqrY5xa5PVoNCO0dCvxyXgjjxbL451lLeP9uL78hIrZIiIuBKQDfAcT61eoGiPwxzRz/GRs6jBrS8vIhi+Dhd36nUt/osCH6HloMwPtW906Bis89bOieKZtKhP4P0T4Ld8xDuB0q2o2RZfomaAlXcFk8xzFCEaFHfmrSBld7X6hsdUQvX7nTXP682vDHs+iaDWQRvTrh5+SQAlDi0gcbNeImgAu1e44K8kZDab8Am5HlVjkR1Z36aqeMFDidlaU38gfVuiAuW5xYMmA3Zilc+pEcgZaE5zSkGzRy3KexSpShtRAFKaUykV1g9XP7ybxuQrYKR2geZ0AAi6b7VXG+kf8pbsayoN2RW2Y2Uh57n5tv80BS7FhVZkU7AtXamfj6EIukeZboUHakt6cOm1sylE23UJLsQZJiOtbqawSafffZzuYLiP7bJm7KqMcWmaF/9WZFJswrGe4Rk2AqV1CUwpoFkTQOQYOj4/VJiaW0KdZWuP5NaZ9z/WodKcB+/oMPVNLTjm8CVdwUzdIIaEcOsmY4LpxgIezF4JaGs/PrrvyTyXGBRranChaH81hFKg4oa3nFMFqlAHNz4HhBx/3q5cjn1E7FcW8riwOto38FAMDfAcHwQCALP/rgz1Gjy1dLIlg3pY3AkhvdGRE/l8qS/2lDJHcyL1RwE65eWBN8La3Mi1djSa892nqURhRg/QAw7syMc+pHUeQeI4zZk76g4vMoC7oRg+szFOVIs4T225CG9CDQP2CgS/LLgSkCSXfHlWebByvK+Jr96adx/ZkwgQs4uuEtzPPy5VEnIfLmtxJFAa3eafhM2HelhHGHQI2he8n5q86Ut9jOx67DrbhR36YwlDZsRkw9LvHBhHMhXZCN1DOzckwroWEqFNQyplxFFQlAACEzrk3XHf+J4QMU5Vgax31l8RGZsENVbx16PHazwRGDtZJKUJ8o/m7Zfx+/qeur8sHhU8bobjRXDq6W+xhg5eClo+KrN3H+ccTj0G+ill3LmZ5x0PgD6J1lJmyCUuTMl4nBCzasYVDrqU4up4pfw8Ux4KLfTy906nNh0rPRk5Jg8ZwnlgUiOnCPcTErbrrf5u6sMfZuO8RZWme8iDsX830QGM/yjDMt3vvmxapWVYIYVoq5gC7s6lD9svlTsq732tW24vhBUhtigpB2Fw7N1HdWGfFRATzKgw62G9lgM0/h6qA2PPtXNckExwojnVnp4Ly6reFO7MhrxgYiynnKtcq7LzhG5kix6vGb3wyqAjabllWrtQQGhaMjwqtLMxnunVwCG495tUCxmHX6CZlfeZfmI9faj4N4ial+MtdxHtk18WaBKBDjWIKcfmH9aW3t+heFi6mVf1hKUbInJjm4PD/xrCRpbNswrrUy4wVI/ZSORtvDEoWOvy7zTG/+r+KO1h7nw8c11KFNnoZLfjQhBdFCA+E+BF7uK2o6qr6ttsTxX6y0/Qx0L0Qu9qu7VlTzsdQc0hBdgeeZ6GhU3H5EtHaj2BYlDPYqHyW40mRvyIg6DBx7ajfxUkw2nLdJJHhIoLVpKyhQlbvwCtGUidFGKxdCOCDgBYQo0qDFX16h2t9D4jP3BhM3Lwko2TfkHWX+zxbCI723zeN1nL7nRgQIXyp853Mm6mB4CEGfhQnujv2FVh2Zc1qWmnqsUMBsJaBKv8gAvK3J5Eei7DRTSE/dVnBQ4ensnbc9vTEFWIzWdf2nnjZ0NAxcQ0ZXE+ONg9KPie8W3/IBU+IeePsD1K5uOfK9uDrffpPVpolIFA9/ZMJhyUaSk0QRUg93YC1Pe89Gsu1KIAaNQIJHEzIPRqQ7fUt1AAYa8eOfYulyRFRhQhT3S/i4hATZX8HZa1ka9w9N3TZqAvRb+8CewDvZeFf6xt0DHLhQSW6yezVf05QdolR+arygqaKFB4JVMEKfQKLIba6bZt+2jcFGLXSGkAaA7ApCehje5PP/6i6IetjLWM4AZ69Na2qs4efNM3X+zOeKOZQGsqQiD+njXZ84W57jnXqzsSTosdyfr3S20YViajZjHq45eyOm76dN1bQzJoQef3yngg+/sK9U7Y/rOXRUBWrLpIlSdVUzo6IIONh/5rqbfQlpVLVahnvKEVmljMqSljmeHbM6YqSlY/MSX5XvR+HJApMXz9+OgCBCcvcIC7FVwFKCzjlcEVSOTGbSJIwRM/xw+G3Af5ye5BBB8PQEd5pF2IbhcyX1Hr1ZvA0fK8wY9BETVkJXt4NGAqnGDf+OijH2NsGw4StMIC4TKer2ZP0crRgRVrI5XgMz6S4TskC2LuvrkihbKiDua6DZnecgyMLaL3KNASeEWVt5T9ZH0IYufM9fBUSaNvh31I+sOd/SfzPo0eCkdjQZku/3Q6b26r9Pj9N6gS3GCh6934mRvhTNtuaw3Ge1UQbWcsNydl1Dvc0OgE8SkNx8wA/6O1OQ+SaQ/tC2Z7n/vO232coJHPC9kVXqO7Ey+IUVutJHuUeb92O9brNzkus8wRWXmAJuKX9C4xLWhCrafGais7EnVMzHgu8RxqEkI3t5JR5wahu+ZL+2NQGmsQGBHK7fo9Jb3Y4uHDyURCFlkKEhOG2QzsbtWr6ipkr2dO2oaoX76/6Yhk5MP+nbyAV/D3wIZgeHv4YANgTdH9g0b2OB+wd0WuBNc2/MyDQmsz8B6rcbCAQYc8AF5fd6BXvr3oriRVRkKZv1guYU5Y9I/y3f2i9HTvOIeJvcJTZvnDyLOOdLR18lVG/Nm5eusmYYsd34SEag55kV+V4kZuWY4gtFdwjNVVkckC3ky5C6zhu4IF0BGoYkh1dKmet38ZtuCp3AlmLQmhxDJGM+haHwIJ8L6MSpmgJR1u/hAauT0dC6Wk36GG8g8oaPFp3Lfag1c5Bv6h4s6bT81/UlARXgGnBoP6oAK1xA3m0Cea+Iwndz+GQcNgTAZhqAa18Bd6KMD1huAAYFiqMNx9YhHmntcjOOpjU8LdlMLCFjS7y+5WkLy23uv8faHOWR12bwXkCUt8AYg5cgo9fJJ8JIbjcl9yTZ25GsFbtNOeuPztVFV4CPyltdg9fNNNrQ/EHlDvXrFh5viihRTZbFETPG/Vx+dW4U7ENiq/zt3GyDfXmjI0kmOCEmcO+o5AYADgOjnON9P69c+rwnc3WsUtG1ywZ55PozdC04InQJm8m77VEY6dvw9zFdYtHH7HAMR7t4wbayGhkEWybrG+ajZutFdIqy+8lG55xqN20mVJwshTD/juRo3efdVzCh1M0E3GKTm726m6RlCslSbovl7jBKH61fBqLVGaY++M4pqG7iLAicK4QyQu9qUeA6qc8tCkg8Bhupvpak2P5RVQumRb1igmovmnOjrhS6mVhu9VYunHL+/T91L32j8Eb2l3+gpZgOSpFYewhgGbCeatOz7lk+mQ/VqeNNeXLPC32QIri1GW1aw6AX2mfdHPPtZ8fS0oH58lz63yuJta1rRyWoj1TOAprHHgGaXmR7Cs/e2T+pvo08SNKDtXzPjVZil5Ey4oeF8Bke11YFX3lg5E49NejBUFbdSI9G26A6FhJQVk8L3D654VPJBXopcnGuypOgcqGz9tmx5jIfX1nGb7JtzzGXUz2SixVf31A1Y0goq6PLsoUXcRwgrZ+KvMUWfMrZJfTegXUTgw3I43nVhikyD5kep6kML7PnvOUSHOZHdPvjKotuN+wyk9RkjeU2lkE+aAoq4IEN1tsiRphS39CQchZrOaRgpkRcDdWGzezxwgyK5bvvfdG1iNQMzSAX9rtOO73aJqfjpZ/0U+NQpEvLTN1XLqzqj6ZIS7jWYSrr88b0fSm+RjVC9dnq7Cdxv2TmNwdA4NjedbE1f4chZxr1N9XUBAywhOtOLMNNJGagEVr4ThsAQolZg6HQa4n7TObqBIbz87gjUgq4IBGh1LJ3In+GEVYLHnkz/cuzp5KzRFJb2giDnhUc55Sy8yybegH7rJ4BzIfrzH0fbPARHDoeiqxxqQh0nUT72a0Nrey9UK2jgDOcMqxpE2Z435MXzgsStP955Zt0P1uzry1Rn/J9lFnL+XIiwV5vwqD5H8cZuUFSX65ZNhzrac68KoZFkSuqjRtsEHXuMFagwQ0lBlywOkQuDsbg4WmNs7TJigvjJ46WSfH5Uy4NOS39OgNCuJcfIeGwp0QUujNIzFvnEgw3Yy2N81n42bmS8u5gtvRw/j8R3lTNpUHtrYkc5iec/NPn5vFhixZv0sHQWEj9LF9vsimfUj81emMnYjk6g1MVbMzQKs8IFiWnXrtW4WNpeI0nPM3pZikoG5SdBMUJAbccZWFObGx70yehQKReHQBsPye5rJqlP9YqgPALslv+I1vdL2cRJpBbIEAiK2y898zXacK1MRPsAWQOPTOKu9YCVHrfC6OCCc90bOdnevocUgdWBghcv+Torojdh6qvmwTPmqfhlIwlwC+4qMAcNq5Nbr4fmQ1PhpplzeoD8JJS3CCOaft05hMs534ltXj9/jOsNy5g==';
  let INIT = null;
  const initWords = () => {
    if (!INIT) { const bin = atob(PI_B64); INIT = new Uint32Array(1042); for (let i = 0; i < 1042; i++) INIT[i] = ((bin.charCodeAt(i * 4) << 24) | (bin.charCodeAt(i * 4 + 1) << 16) | (bin.charCodeAt(i * 4 + 2) << 8) | bin.charCodeAt(i * 4 + 3)) >>> 0; }
    return INIT;
  };

  /* state: P (18 words) followed by the four S-boxes (4 x 256 words) in one Uint32Array */
  function encipher(st, lr) {
    let l = lr[0], r = lr[1];
    l ^= st[0];
    for (let i = 1; i <= 16; i += 2) {
      r ^= ((((st[18 + (l >>> 24)] + st[274 + ((l >>> 16) & 255)]) ^ st[530 + ((l >>> 8) & 255)]) + st[786 + (l & 255)]) ^ st[i]);
      l ^= ((((st[18 + (r >>> 24)] + st[274 + ((r >>> 16) & 255)]) ^ st[530 + ((r >>> 8) & 255)]) + st[786 + (r & 255)]) ^ st[i + 1]);
    }
    lr[0] = (r ^ st[17]) >>> 0; lr[1] = l >>> 0;
  }
  // cyclic big-endian word reader over a byte array (Blowfish_stream2word)
  const stream = data => { let j = 0; const n = data.length; return () => { let w = 0; for (let k = 0; k < 4; k++) { w = (w << 8) | data[j]; j = (j + 1) % n; } return w >>> 0; }; };
  function expand(st, data, key) { // Blowfish_expandstate; data may be null (expand0state)
    const kw = stream(key); for (let i = 0; i < 18; i++) st[i] ^= kw();
    const dw = data ? stream(data) : null, lr = new Uint32Array(2);
    for (let i = 0; i < 1042; i += 2) {
      if (dw) { lr[0] ^= dw(); lr[1] ^= dw(); }
      encipher(st, lr); st[i] = lr[0]; st[i + 1] = lr[1];
    }
  }
  const MAGIC = te.encode('OxychromaticBlowfishSwatDynamite');
  function bcryptHash(sha2pass, sha2salt) {
    const st = initWords().slice();
    expand(st, sha2salt, sha2pass);
    for (let i = 0; i < 64; i++) { expand(st, null, sha2salt); expand(st, null, sha2pass); }
    const cdata = new Uint32Array(8), rd = stream(MAGIC); for (let i = 0; i < 8; i++) cdata[i] = rd();
    const lr = new Uint32Array(2);
    for (let i = 0; i < 64; i++) for (let j = 0; j < 8; j += 2) { lr[0] = cdata[j]; lr[1] = cdata[j + 1]; encipher(st, lr); cdata[j] = lr[0]; cdata[j + 1] = lr[1]; }
    const out = new Uint8Array(32);
    for (let i = 0; i < 8; i++) { const w = cdata[i]; out[4 * i] = w & 255; out[4 * i + 1] = (w >>> 8) & 255; out[4 * i + 2] = (w >>> 16) & 255; out[4 * i + 3] = w >>> 24; }
    return out;
  }
  /** bcrypt_pbkdf as used by OpenSSH (byte-for-byte the same output). */
  async function bcryptPbkdf(pass, salt, keylen, rounds) {
    const stride = Math.ceil(keylen / 32), amt = Math.ceil(keylen / stride), key = new Uint8Array(keylen);
    const sha2pass = await sha512(pass);
    for (let count = 1, left = keylen; left > 0; count++) {
      let tmp = bcryptHash(sha2pass, await sha512(concat(salt, u32be(count))));
      const out = tmp.slice();
      for (let r = 1; r < rounds; r++) { tmp = bcryptHash(sha2pass, await sha512(tmp)); for (let j = 0; j < 32; j++) out[j] ^= tmp[j]; }
      let i = 0;
      for (; i < Math.min(amt, left); i++) { const dest = i * stride + (count - 1); if (dest >= keylen) break; key[dest] = out[i]; }
      left -= i;
    }
    return key;
  }

  /** Encrypt the private section of an openssh-key-v1 file. Returns the full blob pieces. */
  async function opensshEncrypt(pubBlob, privSection, passphrase, rounds = 16) {
    const sshString = b => concat(u32be(b.length), b);
    const salt = rand(16), kdf = await bcryptPbkdf(te.encode(passphrase), salt, 48, rounds);
    const key = await subtle.importKey('raw', kdf.slice(0, 32), 'AES-CTR', false, ['encrypt']);
    const enc = new Uint8Array(await subtle.encrypt({ name: 'AES-CTR', counter: kdf.slice(32, 48), length: 128 }, key, privSection));
    const kdfopts = concat(sshString(salt), u32be(rounds));
    return concat(te.encode('openssh-key-v1\0'), sshString(te.encode('aes256-ctr')), sshString(te.encode('bcrypt')), sshString(kdfopts), u32be(1), sshString(pubBlob), sshString(enc));
  }

  /* ---------- tiny DER writer ---------- */
  const derLen = n => n < 128 ? [n] : n < 256 ? [0x81, n] : n < 65536 ? [0x82, n >> 8, n & 255] : [0x83, n >> 16, (n >> 8) & 255, n & 255];
  const der = (tag, ...kids) => { const body = concat(...kids); return concat(new Uint8Array([tag, ...derLen(body.length)]), body); };
  const oid = s => { const p = s.split('.').map(Number), out = [40 * p[0] + p[1]]; for (const v of p.slice(2)) { const t = []; let x = v; do { t.unshift(x & 127); x >>>= 7; } while (x); for (let i = 0; i < t.length - 1; i++) t[i] |= 128; out.push(...t); } return der(6, new Uint8Array(out)); };
  const int = n => { const b = []; do { b.unshift(n & 255); n = Math.floor(n / 256); } while (n); if (b[0] & 128) b.unshift(0); return der(2, new Uint8Array(b)); };
  const seq = (...k) => der(0x30, ...k), octet = b => der(4, b);

  /** PKCS#8 DER -> EncryptedPrivateKeyInfo DER (PBES2, PBKDF2-HMAC-SHA256, AES-256-CBC). */
  async function pkcs8Encrypt(p8, passphrase, iterations = 600000) {
    const salt = rand(16), iv = rand(16);
    const base = await subtle.importKey('raw', te.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
    const key = await subtle.deriveKey({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, base, { name: 'AES-CBC', length: 256 }, false, ['encrypt']);
    const enc = new Uint8Array(await subtle.encrypt({ name: 'AES-CBC', iv }, key, p8));
    const alg = seq(oid('1.2.840.113549.1.5.13'), seq(
      seq(oid('1.2.840.113549.1.5.12'), seq(octet(salt), int(iterations), seq(oid('1.2.840.113549.2.9'), new Uint8Array([5, 0])))),
      seq(oid('2.16.840.1.101.3.4.1.42'), octet(iv))));
    return seq(alg, octet(enc));
  }

  S.keys = { bcryptPbkdf, opensshEncrypt, pkcs8Encrypt };
})();
