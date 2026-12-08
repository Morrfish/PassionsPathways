/* LaTeX editor: a small TeX-math-to-MathML renderer plus a document-style converter. Loaded by tools/text.js. */
(function () {
  'use strict';
  const T = window.MMText;
  const esc = T.esc;

  /* ---------------- symbol tables ---------------- */
  const GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ϵ', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', omicron: 'ο', pi: 'π', varpi: 'ϖ', rho: 'ρ', varrho: 'ϱ', sigma: 'σ', varsigma: 'ς', tau: 'τ', upsilon: 'υ', phi: 'ϕ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω' };
  const GREEK_UP = { Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Upsilon: 'Υ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω' };
  const MI_SYM = { infty: '∞', partial: '∂', nabla: '∇', emptyset: '∅', varnothing: '∅', hbar: 'ℏ', ell: 'ℓ', Re: 'ℜ', Im: 'ℑ', aleph: 'ℵ', wp: '℘', top: '⊤', bot: '⊥', angle: '∠', measuredangle: '∡', triangle: '△', square: '□', Box: '□', diamond: '◇', clubsuit: '♣', heartsuit: '♡', spadesuit: '♠', diamondsuit: '♢', degree: '°', imath: 'ı', jmath: 'ȷ', flat: '♭', sharp: '♯', natural: '♮', checkmark: '✓', dagger: '†', ddagger: '‡', S: '§', P: '¶', copyright: '©', pounds: '£', euro: '€', cent: '¢', yen: '¥' };
  const MO_SYM = {
    pm: '±', mp: '∓', times: '×', div: '÷', cdot: '⋅', ast: '∗', star: '⋆', circ: '∘', bullet: '∙', oplus: '⊕', ominus: '⊖', otimes: '⊗', oslash: '⊘', odot: '⊙', cup: '∪', cap: '∩', uplus: '⊎', sqcup: '⊔', sqcap: '⊓', wedge: '∧', land: '∧', vee: '∨', lor: '∨', neg: '¬', lnot: '¬', setminus: '∖', backslash: '\\', wr: '≀', amalg: '⨿',
    leq: '≤', le: '≤', geq: '≥', ge: '≥', neq: '≠', ne: '≠', leqslant: '⩽', geqslant: '⩾', approx: '≈', equiv: '≡', sim: '∼', simeq: '≃', cong: '≅', propto: '∝', ll: '≪', gg: '≫', in: '∈', ni: '∋', notin: '∉', subset: '⊂', supset: '⊃', subseteq: '⊆', supseteq: '⊇', subsetneq: '⊊', supsetneq: '⊋', perp: '⊥', parallel: '∥', mid: '∣', nmid: '∤', models: '⊨', vdash: '⊢', dashv: '⊣', prec: '≺', succ: '≻', preceq: '⪯', succeq: '⪰', doteq: '≐', asymp: '≍', bowtie: '⋈', lessgtr: '≶', approxeq: '≊', triangleq: '≜', coloneqq: '≔',
    to: '→', rightarrow: '→', leftarrow: '←', gets: '←', Rightarrow: '⇒', Leftarrow: '⇐', leftrightarrow: '↔', Leftrightarrow: '⇔', iff: '⟺', implies: '⟹', impliedby: '⟸', mapsto: '↦', uparrow: '↑', downarrow: '↓', updownarrow: '↕', Uparrow: '⇑', Downarrow: '⇓', longrightarrow: '⟶', longleftarrow: '⟵', Longrightarrow: '⟹', Longleftarrow: '⟸', longleftrightarrow: '⟷', Longleftrightarrow: '⟺', longmapsto: '⟼', hookrightarrow: '↪', hookleftarrow: '↩', nearrow: '↗', searrow: '↘', swarrow: '↙', nwarrow: '↖', rightleftharpoons: '⇌', leftrightharpoons: '⇋', rightharpoonup: '⇀', leftharpoonup: '↼',
    forall: '∀', exists: '∃', nexists: '∄', therefore: '∴', because: '∵', ldots: '…', dots: '…', cdots: '⋯', vdots: '⋮', ddots: '⋱', colon: ':', vert: '|', Vert: '‖', lvert: '|', rvert: '|', lVert: '‖', rVert: '‖', langle: '⟨', rangle: '⟩', lceil: '⌈', rceil: '⌉', lfloor: '⌊', rfloor: '⌋', lbrace: '{', rbrace: '}', prime: '′', surd: '√', smile: '⌣', frown: '⌢', lhd: '⊲', rhd: '⊳', unlhd: '⊴', unrhd: '⊵',
  };
  const LARGE = { sum: '∑', prod: '∏', coprod: '∐', bigcup: '⋃', bigcap: '⋂', bigvee: '⋁', bigwedge: '⋀', bigoplus: '⨁', bigotimes: '⨂', bigodot: '⨀', biguplus: '⨄', bigsqcup: '⨆' };
  const INTS = { int: '∫', iint: '∬', iiint: '∭', oint: '∮', oiint: '∯' };
  const FUNCS = 'sin cos tan cot sec csc arcsin arccos arctan sinh cosh tanh coth log ln lg exp det dim gcd hom ker deg arg min max sup inf lim liminf limsup Pr mod'.split(' ');
  const LIMLIKE = new Set('lim liminf limsup max min sup inf det gcd Pr'.split(' '));
  const ACCENTS = { hat: '^', widehat: '^', bar: '¯', overline: '‾', vec: '→', overrightarrow: '→', overleftarrow: '←', dot: '˙', ddot: '¨', tilde: '~', widetilde: '~', check: 'ˇ', breve: '˘', acute: '´', grave: '`', mathring: '˚', overbrace: '⏞' };
  const UNDER = { underline: '_', underbrace: '⏟', underrightarrow: '→', underleftarrow: '←' };
  const STRETCH_ACC = new Set(['widehat', 'widetilde', 'overline', 'overrightarrow', 'overleftarrow', 'overbrace', 'underline', 'underbrace', 'underrightarrow', 'underleftarrow']);
  const FONTS = { mathbf: 'bold', mathit: 'italic', mathbb: 'double', mathcal: 'script', mathscr: 'script', mathfrak: 'fraktur', mathsf: 'sans', mathtt: 'mono', boldsymbol: 'bolditalic', bm: 'bolditalic', mathrm: 'normal', mathnormal: null, rm: 'normal', bf: 'bold', it: 'italic' };
  const SPACES = { ',': '0.1667em', ':': '0.2222em', '>': '0.2222em', ';': '0.2778em', '!': '-0.1667em', ' ': '0.25em', quad: '1em', qquad: '2em', thinspace: '0.1667em', medspace: '0.2222em', thickspace: '0.2778em', enspace: '0.5em', negthinspace: '-0.1667em' };
  const DELIMS = { '(': '(', ')': ')', '[': '[', ']': ']', '\\{': '{', '\\}': '}', '{': '{', '}': '}', '|': '|', '\\|': '‖', '/': '/', '.': '', '<': '⟨', '>': '⟩', '\\langle': '⟨', '\\rangle': '⟩', '\\lfloor': '⌊', '\\rfloor': '⌋', '\\lceil': '⌈', '\\rceil': '⌉', '\\vert': '|', '\\Vert': '‖', '\\lvert': '|', '\\rvert': '|', '\\lVert': '‖', '\\rVert': '‖', '\\lbrace': '{', '\\rbrace': '}', '\\backslash': '\\', '\\uparrow': '↑', '\\downarrow': '↓' };
  const NOT = { '=': '≠', '<': '≮', '>': '≯', in: '∉', subset: '⊄', supset: '⊅', subseteq: '⊈', supseteq: '⊉', equiv: '≢', sim: '≁', approx: '≉', cong: '≇', leq: '≰', geq: '≱', parallel: '∦', mid: '∤', exists: '∄' };
  const ENV_FENCE = { matrix: ['', ''], pmatrix: ['(', ')'], bmatrix: ['[', ']'], Bmatrix: ['{', '}'], vmatrix: ['|', '|'], Vmatrix: ['‖', '‖'], smallmatrix: ['', ''], cases: ['{', ''], rcases: ['', '}'], dcases: ['{', ''] };

  const styleChar = (font, s) => { const st = T.STYLES.find(x => x.id === font); return st ? T.applyStyle(s, st) : s; };

  /* ---------------- parser ---------------- */
  class TexParser {
    constructor(src, display) { this.s = src; this.i = 0; this.display = display; this.font = null; this.errors = []; }
    ws() { while (this.i < this.s.length && /\s/.test(this.s[this.i])) this.i++; }
    peek() { const j = this.i; const t = this.tok(); this.i = j; return t; }
    tok() {
      this.ws();
      if (this.i >= this.s.length) return { t: 'eof' };
      const c = this.s[this.i];
      if (c === '\\') {
        const m = this.s.slice(this.i).match(/^\\([a-zA-Z]+|.)/s);
        if (!m) { this.i++; return { t: 'char', v: '\\' }; }
        this.i += m[0].length;
        return { t: 'cmd', v: m[1] };
      }
      if (/[0-9.]/.test(c)) {
        const m = this.s.slice(this.i).match(/^(?:\d+(?:\.\d+)?|\.\d+)/);
        if (m) { this.i += m[0].length; return { t: 'num', v: m[0] }; }
      }
      this.i++;
      return { t: 'char', v: c };
    }
    isStop(t, o) {
      if (t.t === 'eof') return true;
      if (t.t === 'char' && t.v === '}') return true;
      if (t.t === 'cmd' && (t.v === 'right' || t.v === 'end' || t.v === 'middle')) return true;
      if (o.table && ((t.t === 'char' && t.v === '&') || (t.t === 'cmd' && (t.v === '\\' || t.v === 'cr')))) return true;
      return false;
    }
    expr(o = {}) {
      let out = '';
      for (;;) {
        const t = this.peek();
        if (this.isStop(t, o)) break;
        if (t.t === 'cmd' && (t.v === 'displaystyle' || t.v === 'textstyle')) { this.tok(); const rest = this.expr(o); out += `<mstyle displaystyle="${t.v === 'displaystyle'}">${rest}</mstyle>`; break; }
        if (t.t === 'cmd' && /^(over|atop|choose)$/.test(t.v)) { this.tok(); const den = this.expr(o); out = t.v === 'choose' ? `<mrow><mo>(</mo><mfrac linethickness="0"><mrow>${out}</mrow><mrow>${den}</mrow></mfrac><mo>)</mo></mrow>` : `<mfrac${t.v === 'atop' ? ' linethickness="0"' : ''}><mrow>${out}</mrow><mrow>${den}</mrow></mfrac>`; break; }
        if (t.t === 'char' && t.v === '&' || (t.t === 'cmd' && t.v === '\\')) { this.tok(); out += t.v === '&' ? '' : '<mspace width="1em"/>'; continue; }
        if (t.t === 'char' && (t.v === '-' || t.v === '+') && (!out || /<\/mo>$/.test(out))) { this.tok(); out += `<mo form="prefix" lspace="0" rspace="0">${t.v === '-' ? '−' : '+'}</mo>`; continue; }
        out += this.scripted();
      }
      return out;
    }
    group() { // after '{' consumed
      const inner = this.expr();
      const t = this.peek();
      if (t.t === 'char' && t.v === '}') this.tok(); else this.err('Missing }');
      return inner;
    }
    err(msg) { this.errors.push(msg); }
    arg() {
      this.ws();
      const c = this.s[this.i];
      if (c === undefined) { this.err('Missing argument'); return '<mrow></mrow>'; }
      if (c === '{') { this.i++; return '<mrow>' + this.group() + '</mrow>'; }
      if (/[0-9]/.test(c)) { this.i++; return this.mn(c); }
      if (c === '\\') { const a = this.atom(); return a ? a.m : '<mrow></mrow>'; }
      this.i++;
      return this.charNode(c).m;
    }
    rawArg() { // returns raw text in {...}
      this.ws();
      if (this.s[this.i] !== '{') { const c = this.s[this.i] || ''; this.i++; return c; }
      let d = 0, j = this.i;
      for (; j < this.s.length; j++) { const c = this.s[j]; if (c === '\\') { j++; continue; } if (c === '{') d++; else if (c === '}') { d--; if (!d) break; } }
      const r = this.s.slice(this.i + 1, j); this.i = j + 1; return r;
    }
    optArg() { this.ws(); if (this.s[this.i] !== '[') return null; let d = 0, j = this.i; for (; j < this.s.length; j++) { if (this.s[j] === '[') d++; else if (this.s[j] === ']') { d--; if (!d) break; } } const r = this.s.slice(this.i + 1, j); this.i = j + 1; return r; }
    mn(v) { return this.font && this.font !== 'normal' && this.font !== 'italic' ? `<mn>${esc(styleChar(this.font, v))}</mn>` : `<mn>${v}</mn>`; }
    mi(v) {
      if (this.font === 'normal') return `<mi mathvariant="normal">${esc(v)}</mi>`;
      if (this.font) return `<mi>${esc(styleChar(this.font, v))}</mi>`;
      return `<mi>${esc(v)}</mi>`;
    }
    charNode(c) {
      if (/\p{L}/u.test(c)) return { m: this.mi(c) };
      const MO = { '-': '−', '*': '∗', "'": '′' };
      if ('()[]|'.includes(c)) return { m: `<mo stretchy="false">${esc(c)}</mo>` };
      if (c === '~') return { m: '<mspace width="0.25em"/>' };
      return { m: `<mo>${esc(MO[c] || c)}</mo>` };
    }
    scripted() {
      const base = this.atom();
      if (!base) return '';
      let sub = null, sup = null, primes = '';
      for (;;) {
        this.ws();
        const c = this.s[this.i];
        if (c === "'") { this.i++; primes += '′'; continue; }
        if (c === '^' && sup === null) { this.i++; sup = this.arg(); continue; }
        if (c === '_' && sub === null) { this.i++; sub = this.arg(); continue; }
        if (c === '^' || c === '_') { this.i++; this.err('Double ' + c); this.arg(); continue; }
        break;
      }
      if (primes) sup = sup ? `<mrow><mo>${primes}</mo>${sup}</mrow>` : `<mo>${primes}</mo>`;
      if (sub === null && sup === null) return base.m;
      const under = (base.lim && this.display && !base.nolimits) || base.under;
      const b = base.m;
      if (under) return sub !== null && sup !== null ? `<munderover>${b}${sub}${sup}</munderover>` : sub !== null ? `<munder>${b}${sub}</munder>` : `<mover>${b}${sup}</mover>`;
      return sub !== null && sup !== null ? `<msubsup>${b}${sub}${sup}</msubsup>` : sub !== null ? `<msub>${b}${sub}</msub>` : `<msup>${b}${sup}</msup>`;
    }
    delim() {
      const t = this.tok();
      if (t.t === 'eof') return '';
      const key = t.t === 'cmd' ? '\\' + t.v : t.v;
      if (key in DELIMS) return DELIMS[key];
      this.err('Unknown delimiter ' + key); return '';
    }
    atom() {
      const t = this.tok();
      if (t.t === 'eof') return null;
      if (t.t === 'num') return { m: this.mn(t.v) };
      if (t.t === 'char') {
        if (t.v === '{') return { m: '<mrow>' + this.group() + '</mrow>' };
        if (t.v === '}') { this.err('Unexpected }'); return { m: '' }; }
        if (t.v === '^' || t.v === '_') { const a = this.arg(); return { m: t.v === '^' ? `<msup><mrow></mrow>${a}</msup>` : `<msub><mrow></mrow>${a}</msub>` }; }
        return this.charNode(t.v);
      }
      return this.command(t.v);
    }
    command(c) {
      if (c in GREEK) return { m: this.font === 'bolditalic' || this.font === 'bold' ? `<mi mathvariant="bold">${GREEK[c]}</mi>` : `<mi>${GREEK[c]}</mi>` };
      if (c in GREEK_UP) return { m: `<mi mathvariant="normal">${GREEK_UP[c]}</mi>` };
      if (c in MI_SYM) return { m: `<mi mathvariant="normal">${esc(MI_SYM[c])}</mi>` };
      if (c in MO_SYM) { const v = MO_SYM[c]; return { m: /^(langle|rangle|lceil|rceil|lfloor|rfloor|vert|Vert|lvert|rvert|lVert|rVert|lbrace|rbrace)$/.test(c) ? `<mo stretchy="false">${esc(v)}</mo>` : `<mo>${esc(v)}</mo>` }; }
      if (c in LARGE) return { m: `<mo largeop="true" movablelimits="true">${LARGE[c]}</mo>`, lim: true, ...this.limits() };
      if (c in INTS) { this.limits(); return { m: `<mo largeop="true">${INTS[c]}</mo>` }; }
      if (FUNCS.includes(c)) {
        const m = c === 'mod' ? '<mspace width="0.5em"/><mi mathvariant="normal">mod</mi><mspace width="0.3em"/>' : `<mi${c.length === 1 ? ' mathvariant="normal"' : ''}>${c}</mi><mo>&#x2061;</mo>`;
        if (LIMLIKE.has(c)) { const r = { m: `<mi>${c}</mi>`, lim: true, ...this.limits() }; return r; }
        return { m };
      }
      if (c in SPACES) return { m: `<mspace width="${SPACES[c]}"/>` };
      if (c in ACCENTS) {
        const a = this.arg();
        const stretchy = STRETCH_ACC.has(c);
        return { m: `<mover accent="true"><mrow>${a}</mrow><mo stretchy="${stretchy}">${esc(ACCENTS[c])}</mo></mover>`, under: c === 'overbrace' };
      }
      if (c in UNDER) { const a = this.arg(); return { m: `<munder accentunder="true"><mrow>${a}</mrow><mo stretchy="true">${esc(UNDER[c])}</mo></munder>`, under: c === 'underbrace' }; }
      if (c in FONTS) {
        const old = this.font; this.font = FONTS[c];
        if (c === 'rm' || c === 'bf' || c === 'it') { const rest = this.expr(); this.font = old; return { m: rest }; }
        const a = this.arg(); this.font = old; return { m: a };
      }
      switch (c) {
        case 'frac': case 'dfrac': case 'tfrac': case 'cfrac': {
          const a = this.arg(), b = this.arg();
          const f = `<mfrac>${a}${b}</mfrac>`;
          return { m: c === 'dfrac' || c === 'cfrac' ? `<mstyle displaystyle="true">${f}</mstyle>` : c === 'tfrac' ? `<mstyle displaystyle="false">${f}</mstyle>` : f };
        }
        case 'binom': case 'dbinom': case 'tbinom': { const a = this.arg(), b = this.arg(); return { m: `<mrow><mo>(</mo><mfrac linethickness="0">${a}${b}</mfrac><mo>)</mo></mrow>` }; }
        case 'sqrt': { const n = this.optArg(); const a = this.arg(); if (n != null) { const p = new TexParser(n, false); return { m: `<mroot><mrow>${a}</mrow><mrow>${p.expr()}</mrow></mroot>` }; } return { m: `<msqrt>${a}</msqrt>` }; }
        case 'left': {
          const L = this.delim();
          let inner = this.expr();
          let t = this.peek();
          while (t.t === 'cmd' && t.v === 'middle') { this.tok(); const M = this.delim(); inner += `<mo stretchy="true" fence="true">${esc(M)}</mo>` + this.expr(); t = this.peek(); }
          let R = '';
          if (t.t === 'cmd' && t.v === 'right') { this.tok(); R = this.delim(); } else this.err('\\left without \\right');
          return { m: `<mrow>${L ? `<mo fence="true" stretchy="true">${esc(L)}</mo>` : ''}${inner}${R ? `<mo fence="true" stretchy="true">${esc(R)}</mo>` : ''}</mrow>` };
        }
        case 'right': case 'middle': this.err('\\' + c + ' without \\left'); return { m: '' };
        case 'big': case 'Big': case 'bigg': case 'Bigg': case 'bigl': case 'bigr': case 'Bigl': case 'Bigr': case 'biggl': case 'biggr': case 'Biggl': case 'Biggr': case 'bigm': case 'Bigm': {
          const size = { big: '1.2em', Big: '1.8em', bigg: '2.4em', Bigg: '3em' }[c.replace(/[lrm]$/, '')];
          const d = this.delim();
          return { m: `<mo minsize="${size}" maxsize="${size}" stretchy="true" symmetric="true">${esc(d)}</mo>` };
        }
        case 'text': case 'textbf': case 'textrm': case 'mbox': case 'textit': case 'textsf': case 'texttt': case 'textnormal': case 'hbox': case 'textup': case 'emph': {
          const raw = this.rawArg().replace(/\\([{}$&%#_ ])/g, '$1').replace(/~/g, '\u00a0');
          let txt = raw.replace(/^ | $/g, '\u00a0');
          const parts = txt.split(/\$([^$]*)\$/);
          return { m: parts.map((p, k) => k % 2 ? new TexParser(p, false).expr() : p ? `<mtext${c === 'textit' || c === 'emph' ? ' style="font-style:italic"' : c === 'textbf' ? ' style="font-weight:bold"' : ''}>${esc(p)}</mtext>` : '').join('') };
        }
        case 'operatorname': { let lim = false; if (this.s[this.i] === '*') { this.i++; lim = true; } const n = this.rawArg(); return { m: `<mi>${esc(n.replace(/\\/g, ''))}</mi>` + (lim ? '' : '<mo>&#x2061;</mo>'), lim, ...this.limits() }; }
        case 'not': {
          const t = this.tok();
          const k = t.t === 'cmd' ? t.v : t.v;
          if (k in NOT) return { m: `<mo>${NOT[k]}</mo>` };
          const v = t.t === 'cmd' ? (MO_SYM[k] || k) : k;
          return { m: `<mo>${esc(v)}\u0338</mo>` };
        }
        case 'begin': {
          const name = this.rawArg().trim();
          return { m: this.env(name) };
        }
        case 'end': this.rawArg(); this.err('Unexpected \\end'); return { m: '' };
        case 'color': case 'textcolor': {
          const col = this.rawArg().trim(); const safe = /^#?[a-zA-Z0-9]+$/.test(col) ? col : 'inherit';
          if (c === 'textcolor') { const a = this.arg(); return { m: `<mrow mathcolor="${safe}">${a}</mrow>` }; }
          const rest = this.expr(); return { m: `<mrow mathcolor="${safe}">${rest}</mrow>` };
        }
        case 'boxed': case 'fbox': { const a = this.arg(); return { m: `<mrow style="border:1px solid currentColor;padding:2px 4px">${a}</mrow>` }; }
        case 'cancel': case 'bcancel': case 'xcancel': case 'sout': { const a = this.arg(); return { m: `<mrow style="text-decoration:line-through">${a}</mrow>` }; }
        case 'phantom': case 'hphantom': case 'vphantom': { const a = this.arg(); return { m: `<mrow style="visibility:hidden">${a}</mrow>` }; }
        case 'stackrel': case 'overset': { const top = this.arg(), b = this.arg(); return { m: `<mover><mrow>${b}</mrow><mrow>${top}</mrow></mover>` }; }
        case 'underset': { const bot = this.arg(), b = this.arg(); return { m: `<munder><mrow>${b}</mrow><mrow>${bot}</mrow></munder>` }; }
        case 'xrightarrow': case 'xleftarrow': { const o = this.optArg(); const a = this.arg(); const arr = c === 'xrightarrow' ? '→' : '←'; return { m: o != null ? `<munderover><mo stretchy="true" minsize="2em">${arr}</mo>${new TexParser(o, false).expr() || '<mrow></mrow>'}${a}</munderover>` : `<mover><mo stretchy="true" minsize="2em">${arr}</mo>${a}</mover>` }; }
        case 'pmod': { const a = this.arg(); return { m: `<mspace width="0.5em"/><mo>(</mo><mi mathvariant="normal">mod</mi><mspace width="0.3em"/>${a}<mo>)</mo>` }; }
        case 'bmod': return { m: '<mo>mod</mo>' };
        case 'hspace': case 'hspace*': { const w = this.rawArg(); return { m: /^-?[\d.]+(em|ex|pt|px|mm|cm)$/.test(w.trim()) ? `<mspace width="${w.trim()}"/>` : '' }; }
        case 'label': case 'tag': case 'vspace': this.rawArg(); return { m: '' };
        case 'nonumber': case 'notag': case 'limits': case 'nolimits': case 'hline': case 'left.': case 'scriptstyle': case 'scriptscriptstyle': case 'mathstrut': case 'strut': case 'nobreak': case 'allowbreak': return { m: '' };
        case '{': case '}': return { m: `<mo stretchy="false">${c}</mo>` };
        case '|': return { m: '<mo stretchy="false">‖</mo>' };
        case '%': case '$': case '#': case '&': case '_': return { m: `<mo>${esc(c)}</mo>` };
        case '\\': return { m: '' };
        default:
          this.err('Unknown command \\' + c);
          return { m: `<merror><mtext>\\${esc(c)}</mtext></merror>` };
      }
    }
    limits() { this.ws(); const m = this.s.slice(this.i).match(/^\\(limits|nolimits)\b/); if (m) { this.i += m[0].length; return { nolimits: m[1] === 'nolimits', under: m[1] === 'limits' }; } return {}; }
    table(stopEnv) {
      const rows = []; let row = [];
      for (;;) {
        row.push(this.expr({ table: true }));
        const t = this.peek();
        if (t.t === 'char' && t.v === '&') { this.tok(); continue; }
        if (t.t === 'cmd' && (t.v === '\\' || t.v === 'cr')) { this.tok(); this.optArg(); rows.push(row); row = []; continue; }
        if (t.t === 'cmd' && t.v === 'end') { this.tok(); const n = this.rawArg().trim(); if (stopEnv && n !== stopEnv) this.err(`\\begin{${stopEnv}} ended by \\end{${n}}`); rows.push(row); break; }
        if (t.t === 'eof') { if (stopEnv) this.err(`Missing \\end{${stopEnv}}`); rows.push(row); break; }
        if (t.t === 'char' && t.v === '}') { this.tok(); this.err('Unexpected }'); continue; }
        if (t.t === 'cmd' && (t.v === 'right' || t.v === 'middle')) { this.tok(); this.err('Unexpected \\' + t.v); continue; }
        rows.push(row); break;
      }
      while (rows.length > 1 && rows[rows.length - 1].length === 1 && !rows[rows.length - 1][0]) rows.pop();
      return rows;
    }
    mtable(rows, aligns, opts = {}) {
      const cols = Math.max(...rows.map(r => r.length));
      const al = i => aligns ? aligns[i % aligns.length] || 'center' : 'center';
      const colAttr = Array.from({ length: cols }, (_, i) => al(i)).join(' ');
      const pad = opts.align ? '0.25em 0' : '0.2em 0.5em';
      return `<mtable columnalign="${colAttr}"${opts.display ? ' displaystyle="true"' : ''}>` + rows.map(r => '<mtr>' + Array.from({ length: cols }, (_, i) => `<mtd style="text-align:${al(i)};padding:${pad}" columnalign="${al(i)}"><mrow>${r[i] || ''}</mrow></mtd>`).join('') + '</mtr>').join('') + '</mtable>';
    }
    env(name) {
      const base = name.replace(/\*$/, '');
      if (base === 'array' || base === 'tabular') {
        const spec = this.rawArg().replace(/[|@{}\s]/g, '').replace(/p\{[^}]*\}/g, 'l');
        const aligns = [...spec].filter(c => 'lcr'.includes(c)).map(c => ({ l: 'left', c: 'center', r: 'right' }[c]));
        return this.mtable(this.table(name), aligns.length ? aligns : null);
      }
      if (base in ENV_FENCE) {
        const [L, R] = ENV_FENCE[base];
        const isCases = /cases/.test(base);
        const rows = this.table(name);
        const tbl = this.mtable(rows, isCases ? ['left', 'left'] : null, { display: base === 'dcases' });
        const inner = base === 'smallmatrix' ? `<mstyle scriptlevel="1">${tbl}</mstyle>` : tbl;
        return `<mrow>${L ? `<mo fence="true" stretchy="true">${esc(L)}</mo>` : ''}${inner}${R ? `<mo fence="true" stretchy="true">${esc(R)}</mo>` : ''}</mrow>`;
      }
      if (/^(aligned|align|alignat|alignedat|split|eqnarray|flalign)$/.test(base)) {
        if (/alignat/.test(base)) this.rawArg();
        return this.mtable(this.table(name), ['right', 'left'], { align: true, display: true });
      }
      if (/^(gathered|gather|multline|equation|displaymath|math)$/.test(base)) return this.mtable(this.table(name), null, { display: true });
      this.err('Unknown environment ' + name);
      return this.mtable(this.table(name), null);
    }
  }

  /** Convert TeX math to a MathML string. opts.align: treat & and \\ as an align block */
  T.texToMathML = (src, display, opts = {}) => {
    const p = new TexParser(src, display);
    let body;
    const hasRows = /\\\\|(^|[^\\])&/.test(src);
    if (display && (hasRows || opts.align)) {
      const rows = p.table(null);
      const multiCol = rows.some(r => r.length > 1);
      body = rows.length === 1 && rows[0].length === 1 ? rows[0][0] : p.mtable(rows, multiCol ? ['right', 'left'] : null, { align: multiCol, display: true });
    } else {
      body = p.expr();
      while (p.i < p.s.length) { const t = p.tok(); if (t.t === 'eof') break; p.err('Unexpected ' + (t.t === 'cmd' ? '\\' + t.v : t.v)); body += p.expr(); }
    }
    const alt = esc(src.trim()).replace(/\n/g, ' ');
    const m = `<math xmlns="http://www.w3.org/1998/Math/MathML"${display ? ' display="block"' : ''} alttext="${alt}"><mrow>${body}</mrow></math>`;
    return { html: m, errors: p.errors };
  };

  /* ---------------- document converter ---------------- */
  function readGroup(s, i) {
    while (i < s.length && /[ \t]/.test(s[i])) i++;
    if (s[i] !== '{') { if (s[i] === '\\') { const m = s.slice(i).match(/^\\([a-zA-Z]+|.)/); return [m[0], i + m[0].length]; } return [s[i] || '', i + 1]; }
    let d = 0, j = i;
    for (; j < s.length; j++) { const c = s[j]; if (c === '\\') { j++; continue; } if (c === '{') d++; else if (c === '}') { d--; if (!d) break; } }
    return [s.slice(i + 1, j), j + 1];
  }
  function readOpt(s, i) {
    let k = i; while (k < s.length && /\s/.test(s[k]) && s[k] !== '\n') k++;
    if (s[k] !== '[') return [null, i];
    let d = 0, j = k; for (; j < s.length; j++) { if (s[j] === '[') d++; else if (s[j] === ']') { d--; if (!d) break; } }
    return [s.slice(k + 1, j), j + 1];
  }
  function findEnd(s, name, from) {
    const re = new RegExp('\\\\(begin|end)\\{' + T.reEsc(name) + '\\}', 'g'); re.lastIndex = from; let d = 1, m;
    while ((m = re.exec(s))) { if (m[1] === 'begin') d++; else if (--d === 0) return [m.index, m.index + m[0].length]; }
    return [s.length, s.length];
  }
  function splitTop(s, sepRe) { // split on sepRe at brace depth 0 and environment depth 0
    const parts = []; let d = 0, env = 0, last = 0;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '\\') {
        const rest = s.slice(i);
        if (/^\\begin\{/.test(rest)) env++; else if (/^\\end\{/.test(rest)) env--;
        else if (!d && !env) { const m = rest.match(sepRe); if (m && m.index === 0) { parts.push(s.slice(last, i)); i += m[0].length - 1; last = i + 1; continue; } }
        i++; continue;
      }
      if (c === '{') d++; else if (c === '}') d--;
      else if (!d && !env && sepRe.source === '&' && c === '&') { parts.push(s.slice(last, i)); last = i + 1; }
    }
    parts.push(s.slice(last));
    return parts;
  }

  /* KaTeX path: returns HTML or null when KaTeX rejects the input (then the MathML renderer is used). */
  const stripEnvs = t => { let prev; do { prev = t; t = t.replace(/\\begin\{([a-zA-Z*]+)\}(?:(?!\\begin\{)[\s\S])*?\\end\{\1\}/g, ' '); } while (t !== prev); return t.replace(/\{[^{}]*\}/g, ' '); };
  function katexRender(kx, tex, display, align, mode, macros) {
    let t = tex.replace(/\\label\s*\{[^}]*\}|\\nonumber\b|\\notag\b/g, '');
    if (display) {
      const top = stripEnvs(t);
      if (align || /(^|[^\\])&/.test(top)) t = '\\begin{aligned}' + t + '\\end{aligned}';
      else if (/\\\\/.test(top)) t = '\\begin{gathered}' + t + '\\end{gathered}';
    }
    try { return kx.renderToString(t, { displayMode: display, throwOnError: true, strict: 'ignore', trust: false, output: mode === 'mathml' ? 'mathml' : 'htmlAndMathml', macros, globalGroup: true, maxExpand: 2000 }); }
    catch (e) { return null; }
  }

  /** opts.katex: 'html' (KaTeX with its fonts), 'mathml' (KaTeX to plain MathML, for saved files), or off */
  T.latexToHtml = (src, opts = {}) => {
    const kx = opts.katex && window.katex ? window.katex : null, macros = {};
    const st = { math: [], errors: [], eq: 0, sec: [0, 0, 0], foot: [], title: null, author: null, date: null, katex: 0, fallback: 0 };
    const keep = html => '\u0001' + (st.math.push(html) - 1) + '\u0002';
    let s = src.replace(/\r\n?/g, '\n');
    // verbatim first
    s = s.replace(/\\begin\{(verbatim|lstlisting|minted)\}(?:\[[^\]]*\]|\{[^}]*\})*\n?([\s\S]*?)\\end\{\1\}/g, (m, n, body) => keep('<pre>' + esc(body.replace(/\n$/, '')) + '</pre>'));
    s = s.replace(/\\verb([^a-zA-Z\s])(.*?)\1/g, (m, d, body) => keep('<code>' + esc(body) + '</code>'));
    s = s.replace(/\\\$/g, '\u0003');
    // strip comments
    s = s.replace(/(^|[^\\])%.*$/gm, '$1');
    // preamble
    const grab = cmd => { const re = new RegExp('\\\\' + cmd + '\\s*(?:\\[[^\\]]*\\])?\\s*\\{'); const m = s.match(re); if (!m) return null; const [g] = readGroup(s, m.index + m[0].length - 1); return g; };
    st.title = grab('title'); st.author = grab('author'); st.date = grab('date');
    // \newcommand macros (preamble or body) become KaTeX macros
    if (kx) s.replace(/\\(?:re)?newcommand\s*\{?\s*(\\[a-zA-Z]+)\s*\}?\s*(?:\[(\d)\])?\s*\{/g, (m, name, n, off) => { const [body] = readGroup(s, off + m.length - 1); macros[name] = body; return m; });
    const bd = s.match(/\\begin\{document\}([\s\S]*?)(?:\\end\{document\}|$)/);
    if (bd) s = bd[1];
    else s = s.replace(/\\(documentclass|usepackage)(\[[^\]]*\])?\{[^}]*\}/g, '').replace(/\\(title|author|date)\s*\{[^}]*\}/g, '');
    const renderMath = (tex, display, numbered, align) => {
      const tag = (tex.match(/\\tag\*?\s*\{([^}]*)\}/) || [])[1];
      if (tag != null) tex = tex.replace(/\\tag\*?\s*\{[^}]*\}/g, '');
      let out = kx ? katexRender(kx, tex, display, align, opts.katex, macros) : null;
      if (out) st.katex++;
      else {
        if (kx) st.fallback++;
        const r = T.texToMathML(tex, display, { align });
        r.errors.forEach(e => st.errors.push(e + ' in: ' + tex.trim().slice(0, 40)));
        out = r.html;
      }
      if (!display) return keep(out);
      const num = tag != null ? `<span class="tex-eqno" style="float:right">(${esc(tag)})</span>` : numbered ? `<span class="tex-eqno" style="float:right">(${++st.eq})</span>` : '';
      return keep(`<div class="tex-disp${kx ? ' kx' : ''}">${num}${out}</div>`);
    };
    s = s.replace(/\\begin\{(equation|align|gather|multline|eqnarray|displaymath|flalign|alignat)(\*?)\}([\s\S]*?)\\end\{\1\2\}/g, (m, n, star, body) =>
      renderMath(n === 'alignat' ? body.replace(/^\s*\{[^}]*\}/, '') : body, true, !star && n !== 'displaymath' && !/\\nonumber|\\notag/.test(body), /align|eqnarray/.test(n)));
    s = s.replace(/\\\[([\s\S]*?)\\\]/g, (m, b) => renderMath(b, true));
    s = s.replace(/\$\$([\s\S]*?)\$\$/g, (m, b) => renderMath(b, true));
    s = s.replace(/\\\(([\s\S]*?)\\\)/g, (m, b) => renderMath(b, false));
    s = s.replace(/\$((?:[^$\\]|\\[\s\S])+?)\$/g, (m, b) => renderMath(b, false));
    s = s.replace(/\u0003/g, '$');
    const body = blocks(s, st);
    let foot = '';
    if (st.foot.length) foot = '<hr><ol style="font-size:.85em">' + st.foot.map((f, i) => `<li id="fn${i + 1}">${f}</li>`).join('') + '</ol>';
    const html = (body + foot).replace(/\u0001(\d+)\u0002/g, (m, n) => st.math[+n]).replace(/\u0001(\d+)\u0002/g, (m, n) => st.math[+n]);
    return { html, errors: st.errors, katex: st.katex, fallback: st.fallback };
  };

  function blocks(s, st) {
    let out = '', i = 0;
    const re = /\\begin\{([a-zA-Z*]+)\}/g;
    let m;
    while ((m = re.exec(s))) {
      out += paras(s.slice(i, m.index), st);
      const name = m[1];
      const [eStart, eEnd] = findEnd(s, name, re.lastIndex);
      let content = s.slice(re.lastIndex, eStart);
      out += env(name, content, st);
      i = eEnd; re.lastIndex = eEnd;
    }
    return out + paras(s.slice(i), st);
  }
  function env(name, c, st) {
    const base = name.replace(/\*$/, '');
    if (/^(itemize|enumerate|description)$/.test(base)) {
      const [, ci] = readOpt(c, 0); c = c.slice(ci);
      const items = splitTop(c, /^\\item\b/).slice(1);
      const tag = base === 'enumerate' ? 'ol' : base === 'description' ? 'dl' : 'ul';
      const li = items.map(it => {
        const [lab, k] = readOpt(it, 0);
        let body = blocks(it.slice(k), st).trim().replace(/^<div class="tex-p">([\s\S]*?)<\/div>$/, '$1');
        if (tag === 'dl') return `<dt><b>${inline(lab || '', st)}</b></dt><dd>${body}</dd>`;
        return lab != null ? `<li style="list-style:none"><b>${inline(lab, st)}</b> ${body}</li>` : `<li>${body}</li>`;
      }).join('');
      return `<${tag}>${li}</${tag}>`;
    }
    if (/^(quote|quotation|verse)$/.test(base)) return `<blockquote>${blocks(c, st)}</blockquote>`;
    if (base === 'center') return `<div style="text-align:center">${blocks(c, st)}</div>`;
    if (base === 'flushright') return `<div style="text-align:right">${blocks(c, st)}</div>`;
    if (base === 'flushleft') return `<div style="text-align:left">${blocks(c, st)}</div>`;
    if (base === 'abstract') return `<div class="tex-abs"><p style="text-align:center"><b>Abstract</b></p>${blocks(c, st)}</div>`;
    if (base === 'tabular' || base === 'tabularx' || base === 'array') {
      let i = 0; if (base === 'tabularx') i = readGroup(c, 0)[1];
      const [spec, j] = readGroup(c, i);
      const aligns = [...spec.replace(/p\{[^}]*\}|X/g, 'l').replace(/[^lcr|]/g, '')];
      const cols = []; let border = []; aligns.forEach((ch, k) => { if (ch === '|') border[cols.length] = true; else cols.push({ l: 'left', c: 'center', r: 'right' }[ch]); });
      const rowsRaw = splitTop(c.slice(j), /^\\\\(\[[^\]]*\])?/);
      let rowsHtml = '', lineAbove = false;
      for (let r of rowsRaw) {
        let hl = false; r = r.replace(/\\(hline|toprule|midrule|bottomrule|cline\{[^}]*\})/g, () => { hl = true; return ''; });
        if (!r.trim()) { if (hl) lineAbove = true; continue; }
        const cells = splitTop(r, /&/);
        rowsHtml += `<tr${hl || lineAbove ? ' style="border-top:1.5px solid currentColor"' : ''}>` + cells.map((cc, k) => `<td style="text-align:${cols[k] || 'left'}${border[k + 1] ? ';border-right:1px solid currentColor' : ''}${k === 0 && border[0] ? ';border-left:1px solid currentColor' : ''}">${inline(cc.trim(), st)}</td>`).join('') + '</tr>';
        lineAbove = false;
      }
      return `<table class="tex-tab">${rowsHtml}</table>`;
    }
    if (/^(figure|table|minipage|document|small|footnotesize|large|Large)$/.test(base)) {
      c = c.replace(/^\s*\[[^\]]*\]/, '').replace(/^\s*\{[^}]*\}/, base === 'minipage' ? '' : '$&');
      return `<div style="margin:1em 0;text-align:center">${blocks(c, st)}</div>`;
    }
    if (base === 'thebibliography') { const items = splitTop(c.replace(/^\s*\{[^}]*\}/, ''), /^\\bibitem\b/).slice(1); return '<h2>References</h2><ol>' + items.map(it => '<li>' + inline(it.replace(/^\s*(\[[^\]]*\])?\{[^}]*\}/, ''), st) + '</li>').join('') + '</ol>'; }
    st.errors.push('Unknown environment ' + name + ' (shown as plain text)');
    return blocks(c, st);
  }
  function paras(s, st) {
    // section commands become their own blocks
    s = s.replace(/\\(chapter|section|subsection|subsubsection|paragraph)(\*?)\s*(?:\[[^\]]*\])?\s*\{/g, (m, cmd, star, off, all) => '\n\n\u0004' + cmd + star + '\u0005{');
    let out = '';
    for (let p of s.split(/\n[ \t]*\n|\\par\b/)) {
      p = p.trim(); if (!p) continue;
      const hm = p.match(/^\u0004(\w+)(\*?)\u0005/);
      if (hm) {
        const [title, j] = readGroup(p, hm[0].length);
        const lvl = { chapter: 0, section: 0, subsection: 1, subsubsection: 2, paragraph: 3 }[hm[1]];
        let num = '';
        if (!hm[2] && lvl < 3) { st.sec[lvl]++; for (let k = lvl + 1; k < 3; k++) st.sec[k] = 0; num = st.sec.slice(0, lvl + 1).join('.') + '\u2003'; }
        out += lvl === 3 ? `<p><b>${inline(title, st)}</b> ` + inline(p.slice(j).trim(), st) + '</p>' : `<h${lvl + 2}>${num}${inline(title, st)}</h${lvl + 2}>`;
        const rest = p.slice(j).trim();
        if (rest && lvl < 3) out += paras(rest, st);
        continue;
      }
      const html = inline(p, st).trim();
      if (!html) continue;
      out += /^\u0001\d+\u0002$/.test(html) || /^<(div|h\d|hr|pre|table)/.test(html) && !/^<div class="tex-title">[\s\S]*<\/div>.+/.test(html) ? html : `<div class="tex-p">${html}</div>`;
    }
    return out;
  }
  const today = () => new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  function titleBlock(st) {
    if (!st.title && !st.author) return '';
    const date = st.date == null ? today() : st.date.trim();
    return `<div class="tex-title">${st.title ? `<h1>${inline(st.title, st)}</h1>` : ''}${st.author ? `<div>${inline(st.author.replace(/\\and/g, ', '), st)}</div>` : ''}${date ? `<div>${inline(date, st)}</div>` : ''}</div>`;
  }
  const SIMPLE = { LaTeX: 'L<span style="font-size:.75em;vertical-align:.25em;margin-left:-.3em;margin-right:-.15em">A</span>T<span style="vertical-align:-.25em;margin-left:-.15em;margin-right:-.1em">E</span>X', TeX: 'T<span style="vertical-align:-.25em;margin-left:-.15em;margin-right:-.1em">E</span>X', ldots: '…', dots: '…', textbackslash: '\\', textasciitilde: '~', textasciicircum: '^', textbar: '|', textless: '&lt;', textgreater: '&gt;', textendash: '–', textemdash: '—', textquoteleft: '‘', textquoteright: '’', textbullet: '•', copyright: '©', textregistered: '®', texttrademark: '™', S: '§', P: '¶', dag: '†', ddag: '‡', pounds: '£', euro: '€', degree: '°', textdegree: '°', quad: '\u2003', qquad: '\u2003\u2003', newline: '<br>', linebreak: '<br>', noindent: '', indent: '\u2003', centering: '', raggedright: '', raggedleft: '', small: '', large: '', Large: '', LARGE: '', huge: '', Huge: '', normalsize: '', footnotesize: '', scriptsize: '', tiny: '', bigskip: '<br>', medskip: '<br>', smallskip: '', hfill: ' ', vfill: '', maketitle: '\u0006', tableofcontents: '', newpage: '<hr style="border:0;border-top:1px dashed #aaa;margin:2em 0">', clearpage: '<hr style="border:0;border-top:1px dashed #aaa;margin:2em 0">', pagebreak: '', today: '', '&': '&amp;', '%': '%', '#': '#', '_': '_', '{': '{', '}': '}', ' ': ' ', ',': '\u2009', ';': ' ', '@': '', '/': '', '-': '\u00ad', item: '• ', hline: '', protect: '', relax: '', 'ss': 'ß', 'ae': 'æ', 'AE': 'Æ', 'oe': 'œ', 'OE': 'Œ', 'o': 'ø', 'O': 'Ø', 'aa': 'å', 'AA': 'Å', 'l': 'ł', 'L': 'Ł', 'i': 'ı', 'j': 'ȷ' };
  const ACC_TEXT = { "'": '\u0301', '`': '\u0300', '^': '\u0302', '"': '\u0308', '~': '\u0303', '=': '\u0304', '.': '\u0307', c: '\u0327', v: '\u030c', u: '\u0306', H: '\u030b', r: '\u030a' };
  const WRAP = { textbf: ['<b>', '</b>'], bf: ['<b>', '</b>'], textit: ['<i>', '</i>'], emph: ['<em>', '</em>'], textsl: ['<i>', '</i>'], underline: ['<u>', '</u>'], uline: ['<u>', '</u>'], texttt: ['<code>', '</code>'], textsc: ['<span style="font-variant:small-caps">', '</span>'], textsf: ['<span style="font-family:sans-serif">', '</span>'], textrm: ['', ''], textnormal: ['', ''], textup: ['', ''], mbox: ['', ''], text: ['', ''], textsuperscript: ['<sup>', '</sup>'], textsubscript: ['<sub>', '</sub>'], sout: ['<s>', '</s>'], caption: ['<div style="font-style:italic;margin:.4em 0">', '</div>'], fbox: ['<span style="border:1px solid;padding:0 4px">', '</span>'], hl: ['<mark>', '</mark>'] };
  function inline(s, st) {
    s = s.replace(/---/g, '—').replace(/--/g, '–').replace(/``/g, '“').replace(/''/g, '”').replace(/`/g, '‘').replace(/(^|[^\\])'/g, '$1’').replace(/!`/g, '¡').replace(/\?`/g, '¿');
    let o = '';
    for (let i = 0; i < s.length;) {
      const c = s[i];
      if (c === '\u0001') { const j = s.indexOf('\u0002', i); o += s.slice(i, j + 1); i = j + 1; continue; }
      if (c === '\\') {
        const m = s.slice(i).match(/^\\([a-zA-Z]+\*?|.)/s);
        if (!m) { i++; continue; }
        let name = m[1]; i += m[0].length;
        if (/^[a-zA-Z]/.test(name)) while (s[i] === ' ' && !/^(LaTeX|TeX|ldots|dots|today|S|P|copyright)$/.test(name)) { i++; break; }
        const nm = name.replace(/\*$/, '');
        if (nm === '\\') { o += '<br>'; const [, k] = readOpt(s, i); i = k; continue; }
        if (name in ACC_TEXT && name.length === 1 || (name in ACC_TEXT && /^[cvuHr]$/.test(name))) { const [g, k] = readGroup(s, i); i = k; o += esc(g.replace(/^\\/, '') + ACC_TEXT[name]).normalize('NFC'); continue; }
        if (nm in WRAP) { const [g, k] = readGroup(s, i); i = k; o += WRAP[nm][0] + inline(g, st) + WRAP[nm][1]; continue; }
        if (nm === 'today') { o += today(); continue; }
        if (nm in SIMPLE) { o += SIMPLE[nm]; continue; }
        if (nm === 'url') { const [g, k] = readGroup(s, i); i = k; o += /^https?:/i.test(g) ? `<a href="${esc(g)}" target="_blank" rel="noopener">${esc(g)}</a>` : esc(g); continue; }
        if (nm === 'href') { const [u, k] = readGroup(s, i); const [t, k2] = readGroup(s, k); i = k2; o += /^(https?:|mailto:)/i.test(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener">${inline(t, st)}</a>` : inline(t, st); continue; }
        if (nm === 'footnote') { const [g, k] = readGroup(s, i); i = k; st.foot.push(inline(g, st)); o += `<sup><a href="#fn${st.foot.length}">${st.foot.length}</a></sup>`; continue; }
        if (nm === 'includegraphics') { const [, k0] = readOpt(s, i); const [g, k] = readGroup(s, k0); i = k; o += `<span style="display:inline-block;border:2px dashed #999;padding:20px 30px;color:#666;font-family:sans-serif;font-size:.85em">🖼 ${esc(g)}</span>`; continue; }
        if (nm === 'cite') { const [, k0] = readOpt(s, i); const [g, k] = readGroup(s, k0); i = k; o += '[' + esc(g) + ']'; continue; }
        if (nm === 'ref' || nm === 'eqref' || nm === 'pageref') { const [g, k] = readGroup(s, i); i = k; o += '<span title="' + esc(g) + '">??</span>'; continue; }
        if (/^(label|vspace|hspace|setlength|addtocounter|setcounter|pagestyle|thispagestyle|bibliographystyle|bibliography|newcommand|renewcommand|geometry|hypersetup|graphicspath)$/.test(nm)) {
          let k = i; const [, k0] = readOpt(s, k); k = k0; const [, k1] = readGroup(s, k); k = k1;
          if (/^(setlength|addtocounter|setcounter)$/.test(nm)) k = readGroup(s, k)[1];
          if (/^(newcommand|renewcommand)$/.test(nm)) { k = readOpt(s, k)[1]; k = readGroup(s, k)[1]; }
          i = k; continue;
        }
        if (nm === 'textcolor' || nm === 'color') { const [col, k] = readGroup(s, i); const safe = /^#?[a-zA-Z0-9]+$/.test(col) ? col : 'inherit'; if (nm === 'textcolor') { const [g, k2] = readGroup(s, k); i = k2; o += `<span style="color:${safe}">${inline(g, st)}</span>`; } else { i = k; } continue; }
        if (/^[a-zA-Z]+$/.test(nm)) {
          if (s[i] === '{') { const [g, k] = readGroup(s, i); i = k; o += inline(g, st); }
          st.errors.push('Unknown command \\' + nm + ' (ignored)');
          continue;
        }
        o += esc(nm); continue;
      }
      if (c === '{' || c === '}') { i++; continue; }
      if (c === '~') { o += '\u00a0'; i++; continue; }
      o += esc(c); i++;
    }
    return o.replace(/\u0006/g, () => titleBlock(st));
  }

  /* ---------------- editor UI ---------------- */
  const TEMPLATES = {
    article: `\\documentclass{article}
\\title{The Pythagorean Theorem}
\\author{Room 204}
\\date{\\today}

\\begin{document}
\\maketitle

\\section{Introduction}
In a right triangle with legs $a$ and $b$ and hypotenuse $c$, we have
\\begin{equation}
  a^2 + b^2 = c^2
\\end{equation}
This idea is over 2{,}500 years old!

\\section{More formulas}
The quadratic formula solves $ax^2 + bx + c = 0$:
\\[
  x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}
\\]
A famous sum and an integral:
$$\\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6} \\qquad \\int_0^1 x^2\\,dx = \\frac{1}{3}$$

\\subsection{A matrix}
\\[
  A = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}, \\quad \\det(A) = -2
\\]

\\begin{itemize}
  \\item \\textbf{Bold} and \\emph{emphasized} text
  \\item Greek letters: $\\alpha, \\beta, \\gamma, \\Omega$
  \\item A limit: $\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$
\\end{itemize}
\\end{document}
`,
    homework: `\\documentclass{article}
\\title{Math Homework 5}
\\author{Your Name}
\\begin{document}
\\maketitle

\\section*{Problem 1}
Solve for $x$: $3x + 7 = 22$.

\\begin{align*}
  3x + 7 &= 22 \\\\
  3x &= 15 \\\\
  x &= 5
\\end{align*}

\\section*{Problem 2}
Simplify $\\left(\\frac{2}{3}\\right)^2 \\cdot \\frac{9}{4}$.
\\[ \\left(\\frac{2}{3}\\right)^2 \\cdot \\frac{9}{4} = \\frac{4}{9} \\cdot \\frac{9}{4} = 1 \\]

\\section*{Problem 3}
The piecewise function
\\[ f(x) = \\begin{cases} x^2 & \\text{if } x \\ge 0 \\\\ -x & \\text{if } x < 0 \\end{cases} \\]
is never negative.
\\end{document}
`,
    formulas: `\\section*{Formula Sheet}
\\begin{tabular}{|l|c|}
\\hline
\\textbf{Shape} & \\textbf{Area} \\\\
\\hline
Circle & $\\pi r^2$ \\\\
Triangle & $\\frac{1}{2}bh$ \\\\
Trapezoid & $\\frac{1}{2}(b_1+b_2)h$ \\\\
\\hline
\\end{tabular}

\\subsection*{Physics}
$F = ma$, \\quad $E = mc^2$, \\quad $v = v_0 + at$

\\subsection*{Chemistry}
$\\mathrm{H_2O}$, \\quad $\\mathrm{CO_2}$, \\quad $6\\mathrm{CO_2} + 6\\mathrm{H_2O} \\rightarrow \\mathrm{C_6H_{12}O_6} + 6\\mathrm{O_2}$
`,
    blank: '',
  };
  const SNIPPETS = [['a/b', '\\frac{a}{b}'], ['√', '\\sqrt{x}'], ['xⁿ', 'x^{n}'], ['xₙ', 'x_{n}'], ['∑', '\\sum_{i=1}^{n}'], ['∫', '\\int_{a}^{b}'], ['lim', '\\lim_{x \\to 0}'], ['( )', '\\left( \\right)'], ['matrix', '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}'], ['cases', '\\begin{cases} 1 & x > 0 \\\\ 0 & \\text{else} \\end{cases}'], ['α', '\\alpha'], ['β', '\\beta'], ['θ', '\\theta'], ['π', '\\pi'], ['Δ', '\\Delta'], ['±', '\\pm'], ['×', '\\times'], ['÷', '\\div'], ['≤', '\\leq'], ['≥', '\\geq'], ['≠', '\\neq'], ['≈', '\\approx'], ['∞', '\\infty'], ['→', '\\rightarrow'], ['°', '^\\circ']];

  T.latexEditor = async (root, h) => {
    T.css();
    const kx = await T.loadKatex(h);
    const KEY = 'mm-text-latex';
    const ta = h.textarea({ class: 'mm-input mm-ta tx-pane', style: 'resize:none' });
    let saved = null; try { saved = localStorage.getItem(KEY); } catch {}
    ta.value = saved ?? TEMPLATES.article;
    const prev = h.el('div', { class: 'tx-doc tx-pane' });
    const errs = h.el('div');
    let html = '';
    const run = () => {
      let r;
      try { r = T.latexToHtml(ta.value, { katex: kx ? 'html' : null }); } catch (e) { console.error(e); r = { html: '<p class="tex-err">' + esc(e.message) + '</p>', errors: [e.message] }; }
      html = r.html; prev.innerHTML = html || '<p style="color:#888">Start typing LaTeX on the left.</p>';
      errs.innerHTML = '';
      const uniq = [...new Set(r.errors)];
      if (uniq.length) errs.append(h.note('⚠️ ' + uniq.slice(0, 5).join(' · ') + (uniq.length > 5 ? ` (+${uniq.length - 5} more)` : ''), 'warn'));
      else if (r.fallback) errs.append(h.note(`ℹ️ ${r.fallback} formula${r.fallback > 1 ? 's use' : ' uses'} commands KaTeX doesn’t know, so ${r.fallback > 1 ? 'they were' : 'it was'} drawn with the simpler built-in renderer.`));
      try { localStorage.setItem(KEY, ta.value); } catch {}
    };
    ta.addEventListener('input', h.debounce(run, 250));
    ta.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end'); } });
    ta.addEventListener('scroll', () => { const r = ta.scrollTop / Math.max(1, ta.scrollHeight - ta.clientHeight); prev.scrollTop = r * (prev.scrollHeight - prev.clientHeight); });
    const tpl = h.select([['', 'Start from a template…'], ['article', 'Article with equations'], ['homework', 'Math homework'], ['formulas', 'Formula sheet'], ['blank', 'Blank page']], '');
    tpl.onchange = () => { const v = tpl.value; tpl.value = ''; if (!v) return; if (ta.value.trim() && !confirm('Replace your current document with this template?')) return; ta.value = TEMPLATES[v]; run(); };
    const ins = s => { ta.setRangeText(s, ta.selectionStart, ta.selectionEnd, 'end'); ta.focus(); run(); };
    const bar = h.el('div', { class: 'tx-toolbar' }, SNIPPETS.map(([l, s]) => { const b = h.btn(l, () => ins(s), 'small'); b.title = s; return b; }),
      h.btn('$ inline $', () => { const s = ta.selectionStart, e = ta.selectionEnd; const sel = ta.value.slice(s, e) || 'x^2'; ta.setRangeText('$' + sel + '$', s, e, 'end'); ta.focus(); run(); }, 'small'),
      h.btn('\\[ display \\]', () => ins('\n\\[\n  \n\\]\n'), 'small'), h.btn('\\section', () => ins('\\section{Title}\n'), 'small'), h.btn('list', () => ins('\\begin{itemize}\n  \\item First\n  \\item Second\n\\end{itemize}\n'), 'small'));
    const name = () => (T.slugify((ta.value.match(/\\title\{([^}]*)\}/) || [])[1] || '') || 'document');
    const page = (body, head = '') => `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(name())}</title>\n<style>\nbody{max-width:780px;margin:40px auto;padding:0 24px;font:17px/1.6 'Latin Modern Roman','Cambria','Georgia',serif;color:#111}\n.tex-title{text-align:center;margin-bottom:1.6em}.tex-title h1{font-size:1.8em;margin:0 0 .3em}\n.tex-disp{display:block;margin:.8em 0;text-align:center;overflow-x:auto}\ntable.tex-tab{border-collapse:collapse;margin:.6em auto}table.tex-tab td{padding:3px 10px}\n.tex-p{margin:0 0 .8em}\n.tex-abs{margin:1em 3em;font-size:.95em}math{font-size:1.08em}\n.tex-disp.kx{position:relative;padding:0 3.2em}.tex-disp.kx .tex-eqno{position:absolute;right:0;top:50%;transform:translateY(-50%);float:none!important}.tex-disp.kx .katex-display{overflow-x:auto;overflow-y:hidden}.katex{font-size:1.12em}\n@media print{body{margin:0}}\n</style>\n${head}</head>\n<body>\n${body}\n</body>\n</html>\n`;
    // saved .html: KaTeX's MathML output, so the file works on its own without the font files
    const docHtml = () => page(kx ? T.latexToHtml(ta.value, { katex: 'mathml' }).html : html);
    const print = () => {
      const w = window.open('', '_blank'); if (!w) return h.toast('Allow pop-ups to print or save as PDF', 'err');
      w.document.write(kx ? page(html, `<link rel="stylesheet" href="${T.katexUrl()}">\n`) : docHtml()); w.document.close();
      const go = () => { w.focus(); w.print(); };
      if (kx && w.document.fonts) w.document.fonts.ready.then(() => setTimeout(go, 300)); else setTimeout(go, 400);
    };
    root.append(h.card(h.el('div', { class: 'mm-row', style: 'margin-bottom:10px' }, h.field('Template', tpl), T.openBtn(h, t => { ta.value = t; run(); }, '.tex,.txt,text/*', '📂 Open .tex'),
      h.downloadBtn(() => ta.value, () => name() + '.tex', '💾 Save .tex', 'text/x-tex'), h.downloadBtn(docHtml, () => name() + '.html', '🌐 Save .html', 'text/html'), h.btn('🖨 Print / Save as PDF', print, 'teal')),
    bar, h.el('div', { class: 'tx-split' }, ta, prev), errs),
    h.note(`ℹ️ This editor understands the everyday parts of LaTeX: sections, lists, bold/italic, tables, and math with fractions, roots, sums, integrals, matrices and Greek letters. ${kx ? 'Math is typeset with KaTeX (the built-in MathML renderer steps in for anything KaTeX rejects); a saved .html file uses MathML so it needs no extra files.' : 'Math is drawn with your browser’s MathML (KaTeX couldn’t load here).'} It is not a full TeX engine, so custom packages are skipped (simple \\newcommand macros work in math). Use “Print / Save as PDF” to make a PDF.`));
    run();
  };
})();
