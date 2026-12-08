/* Developer tools, part "fmt": syntax highlighter, SQL / XML / HTML / CSS formatters and minifiers, playgrounds, code-to-image. */
(function () {
  'use strict';
  const D = window.MMDev, h0 = MM.h, el = h0.el, enc = D.enc;
  const esc = h0.esc;

  /* ================================================================== HIGHLIGHTER */
  const words = s => new Set(s.split(/\s+/).filter(Boolean));
  const JS_KW = words('break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof let new return super switch throw try typeof var void while with yield async await of static get set from as');
  const TS_KW = words('interface type enum implements namespace declare abstract private protected public readonly keyof infer is satisfies module');
  const JS_LIT = words('true false null undefined this NaN Infinity');
  const TS_TYPES = words('string number boolean any unknown never void object bigint symbol');
  const PY_KW = words('and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case');
  const PY_LIT = words('True False None self cls');
  const PY_BI = words('print len range int str float list dict set tuple open input enumerate zip map filter sorted sum min max abs isinstance type super round any all reversed');
  const SH_KW = words('if then else elif fi for in do done while until case esac function return export local readonly declare unset shift exit break continue select time');
  const SH_BI = words('echo cd ls cat grep sed awk mkdir rm cp mv chmod chown sudo apt npm npx yarn pnpm git curl wget pip python python3 node docker kubectl source alias read printf test touch find xargs tar ssh');
  const SQL_KW = words('SELECT FROM WHERE AND OR NOT IN IS NULL LIKE ILIKE BETWEEN EXISTS AS ON JOIN INNER LEFT RIGHT FULL OUTER CROSS NATURAL USING GROUP BY ORDER HAVING LIMIT OFFSET FETCH FIRST NEXT ROWS ROW ONLY UNION ALL INTERSECT EXCEPT MINUS DISTINCT INSERT INTO VALUES UPDATE SET DELETE MERGE MATCHED CREATE ALTER DROP TRUNCATE TABLE VIEW INDEX UNIQUE PRIMARY FOREIGN KEY REFERENCES CONSTRAINT CHECK DEFAULT CASCADE RESTRICT IF REPLACE TEMPORARY TEMP DATABASE SCHEMA SEQUENCE TRIGGER PROCEDURE FUNCTION RETURNS RETURN BEGIN END DECLARE CASE WHEN THEN ELSE WITH RECURSIVE OVER PARTITION WINDOW RANGE PRECEDING FOLLOWING UNBOUNDED CURRENT ASC DESC NULLS LAST GRANT REVOKE COMMIT ROLLBACK TRANSACTION SAVEPOINT EXPLAIN ANALYZE RETURNING CONFLICT DO NOTHING DUPLICATE IGNORE TOP PERCENT AUTO_INCREMENT AUTOINCREMENT IDENTITY SERIAL BIGSERIAL INT INTEGER SMALLINT BIGINT TINYINT DECIMAL NUMERIC REAL FLOAT DOUBLE PRECISION BOOLEAN BOOL CHAR VARCHAR NVARCHAR TEXT BLOB BYTEA JSON JSONB UUID TIMESTAMP TIMESTAMPTZ DATETIME INTERVAL TRUE FALSE COLLATE ESCAPE LATERAL APPLY PIVOT UNPIVOT QUALIFY FILTER WITHIN SOME ANY CAST TRY_CAST CONVERT EXTRACT ADD COLUMN RENAME TO MODIFY CHANGE ENGINE CHARSET UNSIGNED ZEROFILL OUTPUT INSERTED DELETED GO EXEC EXECUTE PRAGMA VACUUM ATTACH DETACH SHOW DESCRIBE USE LOCK UNLOCK FOR SHARE NOWAIT SKIP LOCKED');
  const SQL_FN = words('COUNT SUM AVG MIN MAX COALESCE NULLIF IFNULL ISNULL NVL CONCAT CONCAT_WS SUBSTRING SUBSTR LENGTH LEN CHAR_LENGTH UPPER LOWER TRIM LTRIM RTRIM ROUND FLOOR CEIL CEILING ABS NOW CURRENT_DATE CURRENT_TIMESTAMP DATE_TRUNC DATE_PART DATEADD DATEDIFF DATE_FORMAT TO_CHAR TO_DATE STRFTIME ROW_NUMBER RANK DENSE_RANK NTILE LAG LEAD FIRST_VALUE LAST_VALUE STRING_AGG GROUP_CONCAT ARRAY_AGG JSON_AGG JSON_EXTRACT JSON_OBJECT REPLACE POSITION GREATEST LEAST RANDOM RAND MOD POWER SQRT IIF LISTAGG REGEXP_REPLACE SPLIT_PART');
  const CSS_AT = /^@[\w-]+/;

  const RULES = {
    js: [[/\/\/[^\n]*/y, 'c'], [/\/\*[\s\S]*?(?:\*\/|$)/y, 'c'], [/"(?:\\[\s\S]|[^"\\\n])*"?/y, 's'], [/'(?:\\[\s\S]|[^'\\\n])*'?/y, 's'], [/`(?:\\[\s\S]|[^`\\])*`?/y, 's'],
      [/(?:0[xX][\da-fA-F_]+|0[oO][0-7_]+|0[bB][01_]+|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?)n?/y, 'n'], [/#?[A-Za-z_$\u00C0-\uFFFF][\w$\u00C0-\uFFFF]*/y, 'id'], [/@[\w.]+/y, 'a'],
      [/=>|\?\.|\?\?=?|\.\.\.|[+\-*/%=&|^!<>?:~]+/y, 'o'], [/[{}()[\];,.]/y, 'p'], [/\s+/y, null]],
    py: [[/#[^\n]*/y, 'c'], [/[rRbBuUfF]{0,2}("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$))/y, 's'], [/[rRbBuUfF]{0,2}("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)/y, 's'], [/@[\w.]+/y, 'a'],
      [/(?:0[xXoObB][\da-fA-F_]+|(?:\d[\d_]*\.?[\d_]*|\.\d+)(?:[eE][+-]?\d+)?j?)/y, 'n'], [/[A-Za-z_\u00C0-\uFFFF][\w\u00C0-\uFFFF]*/y, 'id'], [/[+\-*/%=&|^!<>~:@]+|->/y, 'o'], [/[{}()[\];,.]/y, 'p'], [/\s+/y, null]],
    sh: [[/#[^\n]*/y, 'c'], [/"(?:\\.|[^"\\])*"?/y, 's'], [/'[^']*'?/y, 's'], [/\$\{[^}]*\}?|\$\(|\$[\w@#?$!*-]/y, 'v'], [/(?<=\s|^)--?[\w-]+=?/y, 'a'], [/\d+(?:\.\d+)?\b/y, 'n'], [/[A-Za-z_][\w.-]*/y, 'id'], [/[|&;<>()=!]+/y, 'o'], [/[{}[\],]/y, 'p'], [/\\\n|\s+/y, null], [/[^\s]/y, null]],
    json: [[/"(?:\\.|[^"\\\n])*"?(?=\s*:)/y, 'a'], [/"(?:\\.|[^"\\\n])*"?/y, 's'], [/-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y, 'n'], [/true|false|null/y, 'b'], [/\/\/[^\n]*|\/\*[\s\S]*?\*\//y, 'c'], [/[{}[\]:,]/y, 'p'], [/\s+/y, null]],
    sql: [[/--[^\n]*|#[^\n]*/y, 'c'], [/\/\*[\s\S]*?(?:\*\/|$)/y, 'c'], [/[nNeE]?'(?:''|\\.|[^'\\])*'?/y, 's'], [/\$(\w*)\$[\s\S]*?\$\1\$/y, 's'], [/"(?:""|[^"])*"?|`[^`]*`?|\[[^\]\n]*\]/y, 'v'],
      [/(?:0x[\da-fA-F]+|\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+)/y, 'n'], [/[@:$?][\w]*/y, 'v'], [/[A-Za-z_\u00C0-\uFFFF][\w$\u00C0-\uFFFF]*/y, 'id'], [/::|->>?|[<>!=]=|<>|\|\||[+\-*/%=<>&|^~!]/y, 'o'], [/[(),;.]/y, 'p'], [/\s+/y, null]],
  };
  const lexWith = (code, rules, classify) => {
    const out = []; let i = 0; const n = code.length;
    const push = (t, v) => { const last = out[out.length - 1]; if (last && last.t === t && t === null) last.v += v; else out.push({ t, v }); };
    while (i < n) {
      let hit = false;
      for (const [re, t] of rules) {
        re.lastIndex = i; const m = re.exec(code);
        if (m && m[0].length) { push(t === 'id' ? classify(m[0], code, re.lastIndex, out) : t, m[0]); i = re.lastIndex; hit = true; break; }
      }
      if (!hit) { push(null, code[i]); i++; }
    }
    return out;
  };
  const nextNonWs = (code, i) => { while (i < code.length && /\s/.test(code[i])) i++; return code[i]; };
  const prevSig = out => { for (let k = out.length - 1; k >= 0; k--) if (out[k].t !== null || out[k].v.trim()) return out[k]; return null; };
  const LEX = {
    js(code, ts) {
      const rules = RULES.js.slice();
      return lexWith(code, rules, (w, src, end, out) => {
        if (JS_KW.has(w) || (ts && TS_KW.has(w))) return 'k';
        if (JS_LIT.has(w)) return 'b';
        if (ts && TS_TYPES.has(w)) return 't';
        const p = prevSig(out);
        if (p && p.v === '.' && nextNonWs(src, end) !== '(') return 'a';
        if (nextNonWs(src, end) === '(') return 'f';
        if (/^[A-Z]/.test(w)) return 't';
        return null;
      });
    },
    ts(code) { return LEX.js(code, true); },
    py(code) { return lexWith(code, RULES.py, (w, src, end, out) => { if (PY_KW.has(w)) return 'k'; if (PY_LIT.has(w)) return 'b'; if (PY_BI.has(w)) return 'f'; const p = prevSig(out); if (p && (p.v === 'def' || p.v === 'class')) return p.v === 'class' ? 't' : 'f'; if (nextNonWs(src, end) === '(') return 'f'; if (/^[A-Z]/.test(w)) return 't'; return null; }); },
    sh(code) { return lexWith(code, RULES.sh, (w, src, end, out) => { if (SH_KW.has(w)) return 'k'; const p = prevSig(out); const first = !p || /^[|&;]+$|^\n/.test(p.v) || (p.t === null && /\n/.test(out[out.length - 1]?.v || '')); if (SH_BI.has(w) && (first || !p)) return 'f'; if (first) return 'f'; return null; }); },
    json(code) { return lexWith(code, RULES.json, () => null); },
    sql(code) { return lexWith(code, RULES.sql, (w, src, end) => { const u = w.toUpperCase(); if (SQL_FN.has(u) && nextNonWs(src, end) === '(') return 'f'; if (u === 'TRUE' || u === 'FALSE' || u === 'NULL') return 'b'; if (SQL_KW.has(u)) return 'k'; if (nextNonWs(src, end) === '(') return 'f'; return null; }); },
    css(code) {
      const out = []; let i = 0, depth = 0, inVal = false; const n = code.length;
      const re = { c: /\/\*[\s\S]*?(?:\*\/|$)/y, s: /"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?/y, at: /@[\w-]+/y, num: /-?(?:\d+\.?\d*|\.\d+)(?:%|[a-zA-Z]+)?/y, hex: /#[\da-fA-F]{3,8}\b/y, id: /-?[A-Za-z_\u00C0-\uFFFF][\w-\u00C0-\uFFFF]*/y, sel: /[.#][\w-]+|::?[\w-]+/y, ws: /\s+/y, p: /[{}();:,>+~*[\]=]/y };
      const take = (k, t) => { re[k].lastIndex = i; const m = re[k].exec(code); if (m && m[0].length) { out.push({ t, v: m[0] }); i = re[k].lastIndex; return m[0]; } return null; };
      while (i < n) {
        if (take('c', 'c') || take('s', 's') || take('ws', null)) continue;
        if (take('at', 'k')) continue;
        const ch = code[i];
        if (ch === '{') { depth++; inVal = false; out.push({ t: 'p', v: ch }); i++; continue; }
        if (ch === '}') { depth = Math.max(0, depth - 1); inVal = false; out.push({ t: 'p', v: ch }); i++; continue; }
        if (ch === ';') { inVal = false; out.push({ t: 'p', v: ch }); i++; continue; }
        const inDecl = depth > 0 && (() => { let j = i; while (j < n && !/[;{}]/.test(code[j])) j++; return code[j] !== '{'; })();
        if (inDecl) {
          if (ch === ':' && !inVal) { inVal = true; out.push({ t: 'p', v: ch }); i++; continue; }
          if (!inVal) { if (take('id', 'a')) continue; }
          else { if (take('hex', 'n') || take('num', 'n')) continue; const w = take('id', null); if (w) { if (code[i] === '(') out[out.length - 1].t = 'f'; else if (w === '!important' || /^(inherit|initial|unset|none|auto)$/.test(w)) out[out.length - 1].t = 'b'; continue; } if (code[i] === '!' && code.startsWith('!important', i)) { out.push({ t: 'k', v: '!important' }); i += 10; continue; } }
        } else {
          if (take('sel', 't')) continue; if (take('id', 't')) continue;
          if (take('num', 'n')) continue;
        }
        if (take('p', 'p')) continue;
        out.push({ t: null, v: ch }); i++;
      }
      return out;
    },
    html(code) {
      const out = []; let i = 0; const n = code.length;
      while (i < n) {
        if (code.startsWith('<!--', i)) { const e = code.indexOf('-->', i + 4); const j = e < 0 ? n : e + 3; out.push({ t: 'c', v: code.slice(i, j) }); i = j; continue; }
        if (/^<![A-Za-z]/.test(code.slice(i, i + 3))) { const e = code.indexOf('>', i); const j = e < 0 ? n : e + 1; out.push({ t: 'k', v: code.slice(i, j) }); i = j; continue; }
        const m = /^<\/?([A-Za-z][\w:-]*)/.exec(code.slice(i, i + 64));
        if (m) {
          out.push({ t: 'p', v: m[0].startsWith('</') ? '</' : '<' }, { t: 't', v: m[1] }); i += m[0].length;
          const ar = /\s+|([^\s"'>\/=]+)|(=)|("[^"]*"?|'[^']*'?)|(\/?>)|([^\s])/y;
          while (i < n) {
            ar.lastIndex = i; const a = ar.exec(code); if (!a) break; i = ar.lastIndex;
            if (a[1]) out.push({ t: 'a', v: a[1] }); else if (a[2]) out.push({ t: 'o', v: '=' }); else if (a[3]) out.push({ t: 's', v: a[3] }); else if (a[4]) { out.push({ t: 'p', v: a[4] }); break; } else out.push({ t: null, v: a[0] });
          }
          const tag = m[1].toLowerCase();
          if (!m[0].startsWith('</') && (tag === 'script' || tag === 'style')) {
            const end = code.toLowerCase().indexOf('</' + tag, i); const j = end < 0 ? n : end;
            out.push(...(tag === 'style' ? LEX.css(code.slice(i, j)) : LEX.js(code.slice(i, j)))); i = j;
          }
          continue;
        }
        const ent = /^&(#\d+|#x[\da-f]+|\w+);/i.exec(code.slice(i, i + 40));
        if (ent) { out.push({ t: 'n', v: ent[0] }); i += ent[0].length; continue; }
        let j = i + 1; while (j < n && code[j] !== '<' && code[j] !== '&') j++;
        out.push({ t: null, v: code.slice(i, j) }); i = j;
      }
      return out;
    },
  };
  LEX.javascript = LEX.js; LEX.typescript = LEX.ts; LEX.python = LEX.py; LEX.bash = LEX.sh; LEX.xml = LEX.html;
  D.lex = (code, lang) => (LEX[lang] || LEX.js)(code);
  D.highlight = (code, lang) => D.lex(code, lang).map(t => t.t ? `<span class="${t.t}">${esc(t.v)}</span>` : esc(t.v)).join('');
  D.detectLang = code => {
    const s = code.trim();
    if (/^</.test(s)) return 'html';
    if (/^[{[]/.test(s)) { try { JSON.parse(s); return 'json'; } catch { } }
    if (/^\s*(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|WITH)\b/i.test(s) && /\b(FROM|INTO|TABLE|SET|AS)\b/i.test(s)) return 'sql';
    if (/^\s*(def |class \w+(\(.*\))?:|import \w+$|from \w+ import|print\(|elif |if __name__)/m.test(s)) return 'py';
    if (/^#!.*\b(ba|z)?sh|^\s*(sudo |apt |npm |npx |git |cd |echo |export \w+=|mkdir |curl )/m.test(s)) return 'sh';
    if (/^[\w.#:\-[\]="'\s>,*@()]+\{[\s\S]*?:\s*[^;]+;/m.test(s) && !/\b(function|const|let|var|=>|return)\b/.test(s)) return 'css';
    if (/\b(interface \w+|type \w+ =|: (string|number|boolean)\b|<\w+>\(|as const|enum \w+)/.test(s)) return 'ts';
    return 'js';
  };

  /* ================================================================== SQL */
  const sqlLex = (src, dialect) => {
    const toks = []; let i = 0; const n = src.length;
    const rx = (re) => { re.lastIndex = i; const m = re.exec(src); return m && m[0].length ? m[0] : null; };
    while (i < n) {
      let m, t;
      if ((m = rx(/\s+/y))) t = 'ws';
      else if ((m = rx(/--[^\n]*/y)) || (dialect === 'mysql' && (m = rx(/#[^\n]*/y)))) t = 'lcomment';
      else if ((m = rx(/\/\*[\s\S]*?(?:\*\/|$)/y))) t = 'comment';
      else if ((m = rx(dialect === 'mysql' ? /[nNbBxX]?'(?:''|\\.|[^'\\])*'?/y : /(?:[nN]|[eE](?=')|[uU]&|[bBxX](?='))?'(?:''|[^'])*'?/y))) t = 'string';
      else if (dialect === 'postgres' && (m = rx(/\$([A-Za-z_]\w*)?\$[\s\S]*?\$\1\$/y))) t = 'string';
      else if ((m = rx(dialect === 'mysql' ? /"(?:""|\\.|[^"\\])*"?/y : /"(?:""|[^"])*"?/y))) t = dialect === 'mysql' ? 'string' : 'ident';
      else if ((m = rx(/`(?:``|[^`])*`?/y))) t = 'ident';
      else if (dialect === 'sqlserver' && (m = rx(/\[[^\]\n]*\]?/y))) t = 'ident';
      else if ((m = rx(/(?:0[xX][\da-fA-F]+|\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)/y))) t = 'number';
      else if ((m = rx(/(?:\?\d*|\$\d+|:[A-Za-z_]\w*|@@?[A-Za-z_][\w$]*)/y))) t = 'param';
      else if ((m = rx(/[A-Za-z_\u00C0-\uFFFF][\w$#\u00C0-\uFFFF]*/y))) t = 'word';
      else if ((m = rx(/::|->>|->|#>>|#>|<=>|<>|!=|<=|>=|\|\||&&|:=|[+\-*/%=<>&|^~!@]/y))) t = 'op';
      else { m = src[i]; t = /[(),;.]/.test(m) ? 'punc' : 'op'; }
      toks.push({ type: t, v: m, up: t === 'word' ? m.toUpperCase() : '' }); i += m.length;
    }
    return toks;
  };
  D.sqlLex = sqlLex;
  const PHRASES = ['LEFT OUTER JOIN', 'RIGHT OUTER JOIN', 'FULL OUTER JOIN', 'LEFT SEMI JOIN', 'LEFT ANTI JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN', 'INNER JOIN', 'CROSS JOIN', 'NATURAL JOIN', 'CROSS APPLY', 'OUTER APPLY', 'GROUP BY', 'ORDER BY', 'PARTITION BY', 'UNION ALL', 'UNION DISTINCT', 'INSERT INTO', 'INSERT IGNORE INTO', 'REPLACE INTO', 'DELETE FROM', 'SELECT DISTINCT', 'ON CONFLICT', 'ON DUPLICATE KEY UPDATE', 'WITH RECURSIVE', 'MERGE INTO', 'WHEN NOT MATCHED', 'WHEN MATCHED', 'CREATE TABLE', 'CREATE TEMPORARY TABLE', 'CREATE OR REPLACE VIEW', 'CREATE VIEW', 'IF NOT EXISTS', 'IF EXISTS', 'PRIMARY KEY', 'FOREIGN KEY', 'IS NOT', 'NOT NULL', 'ALTER TABLE', 'DROP TABLE', 'FETCH FIRST', 'FETCH NEXT'].map(p => p.split(' ')).sort((a, b) => b.length - a.length);
  const mergePhrases = toks => {
    const out = [];
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (t.type === 'word') {
        let done = false;
        for (const ph of PHRASES) {
          if (ph[0] !== t.up) continue;
          let ok = true; for (let k = 1; k < ph.length; k++) { const x = toks[i + k]; if (!x || x.type !== 'word' || x.up !== ph[k]) { ok = false; break; } }
          if (ok) { const parts = toks.slice(i, i + ph.length); out.push({ type: 'word', v: parts.map(p => p.v).join(' '), up: ph.join(' '), phrase: true }); i += ph.length - 1; done = true; break; }
        }
        if (done) continue;
      }
      out.push(t);
    }
    return out;
  };
  const BLOCK = new Set(['SELECT', 'SELECT DISTINCT', 'FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'SET', 'VALUES', 'RETURNING', 'WINDOW', 'QUALIFY']);
  const INLINE = new Set(['LIMIT', 'OFFSET', 'FETCH FIRST', 'FETCH NEXT', 'INSERT INTO', 'INSERT IGNORE INTO', 'REPLACE INTO', 'UPDATE', 'DELETE FROM', 'WITH', 'WITH RECURSIVE', 'ON CONFLICT', 'ON DUPLICATE KEY UPDATE', 'MERGE INTO', 'WHEN MATCHED', 'WHEN NOT MATCHED', 'CREATE TABLE', 'CREATE TEMPORARY TABLE', 'CREATE VIEW', 'CREATE OR REPLACE VIEW', 'ALTER TABLE', 'DROP TABLE', 'DELETE', 'TRUNCATE']);
  const SETOPS = new Set(['UNION', 'UNION ALL', 'UNION DISTINCT', 'INTERSECT', 'EXCEPT', 'MINUS']);
  const JOINS = /^(LEFT |RIGHT |FULL |INNER |CROSS |NATURAL |LEFT SEMI |LEFT ANTI )?(OUTER )?JOIN$|^(CROSS|OUTER) APPLY$/;
  const COMMA_BREAK = new Set(['SELECT', 'SELECT DISTINCT', 'FROM', 'GROUP BY', 'ORDER BY', 'SET', 'VALUES', 'RETURNING', 'WINDOW', 'ON DUPLICATE KEY UPDATE']);
  D.formatSql = (src, o = {}) => {
    const toks = mergePhrases(sqlLex(src, o.dialect).filter(t => t.type !== 'ws'));
    const IND = o.indent === 'tab' ? '\t' : ' '.repeat(+o.indent || 2);
    const kcase = s => o.case === 'upper' ? s.toUpperCase() : o.case === 'lower' ? s.toLowerCase() : s;
    let out = '', level = 0, line = 0, clause = '', noSpace = true, prev = null, between = false, ddlPending = false;
    const stack = [];
    const nl = n => { out = out.replace(/[ \t]+$/, ''); if (out && !out.endsWith('\n')) out += '\n'; out += IND.repeat(Math.max(0, n)); line = Math.max(0, n); noSpace = true; };
    const w = (s, space = true) => { if (!noSpace && space) out += ' '; out += s; noSpace = false; };
    const top = () => stack[stack.length - 1];
    const inParen = () => top() && top().k === 'paren';
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i], next = toks[i + 1];
      const up = t.up || '';
      const isKw = t.type === 'word' && (SQL_KW.has(up) || t.phrase || SQL_FN.has(up));
      const text = isKw ? kcase(t.v) : t.v;
      if (t.type === 'lcomment') { w(t.v); nl(line); continue; }
      if (t.type === 'comment') { if (/\n/.test(t.v)) { nl(line); out += t.v; nl(line); } else w(t.v); continue; }
      if (t.v === ';') { out = out.replace(/\s+$/, '') + ';'; stack.length = 0; level = 0; clause = ''; between = false; out += '\n\n'; line = 0; noSpace = true; prev = null; continue; }
      if (t.v === '(') {
        const nu = next && next.type === 'word' ? next.up : '';
        if (nu === 'SELECT' || nu === 'SELECT DISTINCT' || nu === 'WITH') { w('('); stack.push({ k: 'sub', saveLevel: level, saveClause: clause, base: line }); level = line + 1; clause = ''; prev = t; continue; }
        if (ddlPending) { ddlPending = false; w('('); stack.push({ k: 'ddl', saveLevel: level, saveClause: clause, base: line }); nl(line + 1); clause = 'ddl'; prev = t; continue; }
        const fn = prev && ((prev.type === 'word' && (SQL_FN.has(prev.up) || (!SQL_KW.has(prev.up) && !prev.phrase && !/^(INSERT|INSERT INTO|INSERT IGNORE INTO|REPLACE INTO|CREATE TABLE)$/.test(clause)))) || prev.type === 'ident' && clause !== 'INSERT INTO');
        w('(', !fn); noSpace = true; stack.push({ k: 'paren', saveClause: clause }); prev = t; continue;
      }
      if (t.v === ')') {
        const s = stack.pop();
        if (!s) { w(')', false); prev = t; continue; }
        if (s.k === 'case') { stack.push(s); w(')', false); prev = t; continue; }
        if (s.k === 'sub' || s.k === 'ddl') { level = s.saveLevel; clause = s.saveClause; nl(s.base); out += ')'; noSpace = false; prev = t; continue; }
        clause = s.saveClause; w(')', false); prev = t; continue;
      }
      if (t.v === ',') {
        out += ','; noSpace = false; prev = t;
        const tp = top();
        if (tp && tp.k === 'ddl') { nl(tp.base + 1); continue; }
        if (inParen() || (tp && tp.k === 'case')) continue;
        if (COMMA_BREAK.has(clause)) { nl(level + 1); continue; }
        if (clause === 'WITH' || clause === 'WITH RECURSIVE') { nl(level); continue; }
        continue;
      }
      if (t.v === '.' || t.v === '::') { out = out.replace(/ $/, ''); out += t.v; noSpace = true; prev = t; continue; }
      if (t.type === 'word') {
        if (up === 'CASE') { w(text); stack.push({ k: 'case', base: line }); prev = t; continue; }
        const tp = top();
        if (tp && tp.k === 'case' && (up === 'WHEN' || up === 'ELSE')) { nl(tp.base + 1); w(text); prev = t; continue; }
        if (tp && tp.k === 'case' && up === 'END') { stack.pop(); nl(tp.base); w(text); prev = t; continue; }
        if (!inParen() && !(tp && tp.k === 'case')) {
          if (BLOCK.has(up)) { nl(level); w(text); clause = up; nl(level + 1); prev = t; continue; }
          if (INLINE.has(up)) { nl(level); w(text); clause = up; if (/^CREATE( TEMPORARY)? TABLE$/.test(up)) ddlPending = true; prev = t; continue; }
          if (SETOPS.has(up)) { nl(level); out += '\n' + IND.repeat(level); w(text); nl(level); out += '\n' + IND.repeat(level); clause = ''; prev = t; continue; }
          if (JOINS.test(up)) { nl(level + 1); w(text); clause = 'FROM'; prev = t; continue; }
          if ((up === 'AND' || up === 'OR') && /^(WHERE|HAVING|FROM|QUALIFY|ON CONFLICT|WHEN MATCHED|WHEN NOT MATCHED)$/.test(clause)) {
            if (between && up === 'AND') { between = false; w(text); prev = t; continue; }
            nl(level + 1); w(text); prev = t; continue;
          }
        }
        if (up === 'BETWEEN') between = true;
      }
      if ((t.v === '-' || t.v === '+') && (!prev || prev.type === 'op' || prev.v === '(' || prev.v === ',' || (prev.type === 'word' && SQL_KW.has(prev.up)))) { w(t.v); noSpace = true; prev = t; continue; }
      w(text); prev = t;
    }
    return out.replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  };
  D.minifySql = (src, o = {}) => {
    const toks = sqlLex(src, o.dialect);
    let out = '', pendingSpace = false;
    for (const t of toks) {
      if (t.type === 'ws') { pendingSpace = true; continue; }
      if (t.type === 'lcomment' || (t.type === 'comment' && !/^\/\*[!+]/.test(t.v) && !o.keepComments)) { pendingSpace = true; if (o.keepComments && t.type === 'lcomment') { out += ' /*' + t.v.replace(/^(--|#)\s?/, ' ').replace(/\*\//g, '* /') + ' */'; } continue; }
      if (pendingSpace && out) { const a = out[out.length - 1], b = t.v[0]; if (!/[(),;]/.test(a) && !/[(),;]/.test(b)) out += ' '; }
      if (t.v === ';' && o.oneLine === false) { out += ';\n'; pendingSpace = false; continue; }
      out += t.v; pendingSpace = false;
    }
    return out.trim();
  };
  const DIALECTS = [['standard', 'Standard SQL'], ['postgres', 'PostgreSQL'], ['mysql', 'MySQL / MariaDB'], ['sqlite', 'SQLite'], ['sqlserver', 'SQL Server (T-SQL)'], ['oracle', 'Oracle (PL/SQL)'], ['bigquery', 'BigQuery'], ['snowflake', 'Snowflake']];
  const SQL_SAMPLE = "-- top students per class\nwith ranked as (select s.id, s.name, c.title, g.score, row_number() over (partition by c.id order by g.score desc) as rn from students s inner join grades g on g.student_id = s.id left join classes c on c.id = g.class_id where g.term = '2026-fall' and g.score between 70 and 100 and s.active = true) select title, name, score, case when score >= 90 then 'A' when score >= 80 then 'B' else 'C' end as letter from ranked where rn <= 3 order by title, score desc limit 50;\nupdate students set active = false, updated_at = now() where id in (select student_id from withdrawals);";
  D.sqlFormatTool = (root, h) => {
    const dialect = h.select(DIALECTS, 'postgres'), kc = h.select([['upper', 'UPPERCASE keywords'], ['lower', 'lowercase keywords'], ['keep', 'Keep as typed']], 'upper'), ind = h.select([['2', '2 spaces'], ['4', '4 spaces'], ['tab', 'Tabs']], '2');
    D.tio(root, h, {
      inLabel: 'SQL', outLabel: 'Formatted SQL', sample: SQL_SAMPLE, controls: [h.field('Dialect', dialect), h.field('Keywords', kc), h.field('Indent', ind)], html: true, file: 'formatted.sql', mime: 'text/plain', accept: '.sql,text/*', rows: 14,
      run: t => { if (!t.trim()) return ''; const out = D.formatSql(t, { dialect: dialect.value, case: kc.value, indent: ind.value }); return { out, html: D.highlight(out, 'sql'), stats: [['Statements', (out.match(/;\s*(\n|$)/g) || []).length || 1], ['Lines', out.trim().split('\n').length]] }; },
    });
  };
  D.sqlMinifyTool = (root, h) => {
    const dialect = h.select(DIALECTS, 'standard'), keep = h.check('Keep comments (as /* */)', false), one = h.check('Everything on one line', true);
    D.tio(root, h, {
      inLabel: 'SQL', outLabel: 'Minified SQL', sample: SQL_SAMPLE, controls: [h.field('Dialect', dialect), keep, one], file: 'minified.sql', accept: '.sql,text/*',
      run: t => { const out = D.minifySql(t, { dialect: dialect.value, keepComments: keep.input.checked, oneLine: one.input.checked }); const a = enc.encode(t).length, b = enc.encode(out).length; return { out, stats: [['Before', h.fmtBytes(a)], ['After', h.fmtBytes(b)], ['Saved', a ? Math.round((1 - b / a) * 100) + '%' : '0%']] }; },
    });
    root.append(h.note('Strings, quoted names and /*! hints */ are left exactly as they were. Only spaces and comments are removed.'));
  };

  /* ================================================================== XML */
  class XmlError extends Error { constructor(msg, pos) { super(msg); this.pos = pos; } }
  const NAME = /[A-Za-z_:\u00C0-\u02FF\u0370-\u1FFF\u200C-\uFFFD][\w.\-:\u00B7\u00C0-\u02FF\u0300-\u036F\u0370-\u1FFF\u203F\u2040\u200C-\uFFFD]*/y;
  D.parseXml = (src, strict = true) => {
    let i = 0; const n = src.length; const root = { kids: [] }; const stack = [root]; let rootEls = 0, hasDoctype = false; const stats = { elements: 0, attributes: 0, depth: 0, comments: 0, text: 0 };
    const err = (m, p = i) => { throw new XmlError(m, p); };
    const checkRefs = (s, base) => { const re = /&([^;&\s<]*)(;?)/g; let m; while ((m = re.exec(s))) { if (!m[2] || !/^(#\d+|#x[\da-fA-F]+|[A-Za-z_:][\w.\-:]*)$/.test(m[1])) err('A bare "&" must be written as &amp;', base + m.index); if (!hasDoctype && /^[A-Za-z]/.test(m[1]) && !/^(amp|lt|gt|quot|apos)$/.test(m[1])) err(`Unknown entity &${m[1]}; (XML only knows &amp; &lt; &gt; &quot; &apos; unless a DTD defines more)`, base + m.index); } };
    const add = node => { stack[stack.length - 1].kids.push(node); };
    if (src.charCodeAt(0) === 0xfeff) i = 1;
    while (i < n) {
      if (src[i] !== '<') {
        let j = src.indexOf('<', i); if (j < 0) j = n;
        const txt = src.slice(i, j);
        if (stack.length === 1 && txt.trim()) err('Text is not allowed outside the root element.', i + txt.search(/\S/));
        if (strict) { checkRefs(txt, i); const b = txt.indexOf(']]>'); if (b >= 0) err('"]]>" is not allowed in text.', i + b); }
        if (stack.length > 1) { add({ t: 'text', v: txt }); if (txt.trim()) stats.text++; }
        i = j; continue;
      }
      if (src.startsWith('<!--', i)) { const e = src.indexOf('-->', i + 4); if (e < 0) err('A comment is never closed (missing -->).'); const body = src.slice(i + 4, e); if (strict && body.includes('--')) err('"--" is not allowed inside a comment.', i + 4 + body.indexOf('--')); add({ t: 'comment', v: body }); stats.comments++; i = e + 3; continue; }
      if (src.startsWith('<![CDATA[', i)) { if (stack.length === 1) err('CDATA is only allowed inside an element.'); const e = src.indexOf(']]>', i); if (e < 0) err('A CDATA section is never closed (missing ]]>).'); add({ t: 'cdata', v: src.slice(i + 9, e) }); i = e + 3; continue; }
      if (src.startsWith('<!DOCTYPE', i) || src.startsWith('<!doctype', i)) {
        if (rootEls) err('The DOCTYPE must come before the root element.');
        let j = i + 9, depth = 0; for (; j < n; j++) { if (src[j] === '[') depth++; else if (src[j] === ']') depth--; else if (src[j] === '>' && depth <= 0) break; }
        if (j >= n) err('The DOCTYPE is never closed.'); add({ t: 'doctype', v: src.slice(i, j + 1) }); hasDoctype = true; i = j + 1; continue;
      }
      if (src.startsWith('<?', i)) {
        const e = src.indexOf('?>', i); if (e < 0) err('A processing instruction is never closed (missing ?>).');
        const body = src.slice(i + 2, e); if (/^xml\b/i.test(body) && (src.slice(0, i).replace(/^\uFEFF/, '').length)) err('The <?xml …?> declaration must be the very first thing in the file.');
        add({ t: /^xml\b/i.test(body) ? 'decl' : 'pi', v: body }); i = e + 2; continue;
      }
      if (src[i + 1] === '/') {
        NAME.lastIndex = i + 2; const m = NAME.exec(src); if (!m) err('Expected a tag name after "</".');
        let j = NAME.lastIndex; while (/\s/.test(src[j] || '')) j++; if (src[j] !== '>') err(`Expected ">" to close </${m[0]}.`, j);
        const open = stack[stack.length - 1];
        if (stack.length === 1) err(`Closing tag </${m[0]}> has no matching opening tag.`);
        if (open.name !== m[0]) err(`Expected </${open.name}> (opened on line ${lc(src, open.pos)[0]}) but found </${m[0]}>.`);
        stack.pop(); i = j + 1; continue;
      }
      NAME.lastIndex = i + 1; const m = NAME.exec(src);
      if (!m) err(src[i + 1] === ' ' ? 'A "<" must be followed by a tag name (write &lt; for a less-than sign).' : `"${src[i + 1] || ''}" cannot start a tag name.`, i + 1);
      if (stack.length === 1 && rootEls) err('There can only be one root element; found a second one: <' + m[0] + '>.');
      const node = { t: 'el', name: m[0], attrs: [], kids: [], pos: i };
      let j = NAME.lastIndex; const seen = new Set();
      while (true) {
        const ws0 = j; while (/\s/.test(src[j] || '')) j++;
        if (j >= n) err(`Tag <${m[0]}> is never closed.`, i);
        if (src[j] === '>' || src.startsWith('/>', j)) break;
        if (j === ws0) err('Attributes must be separated by spaces.', j);
        NAME.lastIndex = j; const an = NAME.exec(src); if (!an) err(`Unexpected "${src[j]}" inside <${m[0]}>.`, j);
        j = NAME.lastIndex; while (/\s/.test(src[j] || '')) j++;
        if (src[j] !== '=') err(`Attribute "${an[0]}" needs a value, like ${an[0]}="…".`, j);
        j++; while (/\s/.test(src[j] || '')) j++;
        const q = src[j]; if (q !== '"' && q !== "'") err(`The value of "${an[0]}" must be in quotes.`, j);
        const e = src.indexOf(q, j + 1); if (e < 0) err(`The value of "${an[0]}" is never closed.`, j);
        const val = src.slice(j + 1, e);
        if (strict) { const lt = val.indexOf('<'); if (lt >= 0) err('"<" is not allowed in an attribute value (use &lt;).', j + 1 + lt); checkRefs(val, j + 1); }
        if (seen.has(an[0])) err(`Attribute "${an[0]}" appears twice.`, j); seen.add(an[0]);
        node.attrs.push([an[0], val, q]); stats.attributes++; j = e + 1;
      }
      stats.elements++; if (stack.length === 1) rootEls++;
      add(node);
      if (src[j] === '/') { node.self = true; i = j + 2; }
      else { stack.push(node); stats.depth = Math.max(stats.depth, stack.length - 1); i = j + 1; }
    }
    if (stack.length > 1) { const o = stack[stack.length - 1]; err(`<${o.name}> (line ${lc(src, o.pos)[0]}) is never closed.`, n); }
    if (!rootEls && strict) err('There is no root element.', n);
    return { kids: root.kids, stats };
  };
  const lc = (src, pos) => { const b = src.slice(0, pos); const L = b.split('\n').length; return [L, pos - b.lastIndexOf('\n')]; };
  D.lineCol = lc;
  const attrStr = (attrs, sep = ' ') => attrs.map(([k, v, q]) => v == null ? k : `${k}=${q === "'" || (q !== '"' && v.includes('"')) ? `'${v}'` : `"${v}"`}`).join(sep);
  D.printXml = (nodes, o = {}) => {
    const IND = o.indent === 'tab' ? '\t' : ' '.repeat(o.indent ?? 2);
    const lines = [];
    const inlineSer = nd => nd.t === 'text' ? nd.v : nd.t === 'cdata' ? `<![CDATA[${nd.v}]]>` : nd.t === 'comment' ? `<!--${nd.v}-->` : nd.t === 'el' ? `<${nd.name}${nd.attrs.length ? ' ' + attrStr(nd.attrs) : ''}${!nd.kids.length && (nd.self || o.selfClose) ? '/>' : '>' + nd.kids.map(inlineSer).join('') + `</${nd.name}>`}` : '';
    const open = (nd, d) => { const a = nd.attrs; if (o.attrLines && a.length > 1) return `<${nd.name}\n${a.map(x => IND.repeat(d + 1) + attrStr([x])).join('\n')}`; return `<${nd.name}${a.length ? ' ' + attrStr(a) : ''}`; };
    const walk = (list, d) => {
      for (const nd of list) {
        const pad = IND.repeat(d);
        if (nd.t === 'text') { const s = nd.v.trim(); if (s) lines.push(pad + (o.collapse ? s.replace(/\s+/g, ' ') : s)); continue; }
        if (nd.t === 'comment') { if (!o.dropComments) lines.push(pad + `<!--${nd.v}-->`); continue; }
        if (nd.t === 'cdata') { lines.push(pad + `<![CDATA[${nd.v}]]>`); continue; }
        if (nd.t === 'decl') { lines.push(`<?${nd.v}?>`); continue; }
        if (nd.t === 'pi') { lines.push(pad + `<?${nd.v}?>`); continue; }
        if (nd.t === 'doctype') { lines.push(nd.v); continue; }
        const kids = nd.kids.filter(k => !(k.t === 'text' && !k.v.trim()) && !(k.t === 'comment' && o.dropComments));
        if (!kids.length) { lines.push(pad + open(nd, d) + (nd.self || o.selfClose || !nd.kids.length && o.selfClose ? '/>' : `></${nd.name}>`)); continue; }
        const textOnly = kids.every(k => k.t === 'text' || k.t === 'cdata');
        const mixed = !textOnly && kids.some(k => k.t === 'text');
        if (textOnly || mixed) { const inner = nd.kids.map(inlineSer).join(''); const body = textOnly && !/\n/.test(inner.trim()) ? inner.trim() : inner; lines.push(pad + open(nd, d) + '>' + body + `</${nd.name}>`); continue; }
        lines.push(pad + open(nd, d) + '>'); walk(kids, d + 1); lines.push(pad + `</${nd.name}>`);
      }
    };
    walk(nodes, 0);
    return lines.join('\n') + '\n';
  };
  D.minifyXml = (nodes, o = {}) => {
    const ser = nd => {
      if (nd.t === 'text') return nd.v.trim() ? (o.collapse ? nd.v.replace(/\s+/g, ' ') : nd.v) : '';
      if (nd.t === 'comment') return o.keepComments ? `<!--${nd.v}-->` : '';
      if (nd.t === 'cdata') return `<![CDATA[${nd.v}]]>`;
      if (nd.t === 'decl' || nd.t === 'pi') return `<?${nd.v}?>`;
      if (nd.t === 'doctype') return nd.v.replace(/\s+/g, ' ');
      const kids = nd.kids.map(ser).join('');
      return `<${nd.name}${nd.attrs.length ? ' ' + attrStr(nd.attrs) : ''}${kids ? '>' + kids + `</${nd.name}>` : '/>'}`;
    };
    return nodes.map(ser).join('');
  };
  const xmlErrNote = (h, e, src) => {
    if (!(e instanceof XmlError)) return h.note('⚠️ ' + e.message, 'err');
    const [L, C] = lc(src, e.pos); const line = src.split('\n')[L - 1] || '';
    return el('div', { class: 'mm-note err', style: 'white-space:pre-wrap;font-weight:500' }, el('b', null, `❌ Line ${L}, column ${C}: ${e.message}`), '\n', el('code', { class: 'mm-mono' }, line.replace(/\t/g, ' ') + '\n' + ' '.repeat(Math.max(0, C - 1)) + '^'));
  };
  const XML_SAMPLE = '<?xml version="1.0" encoding="UTF-8"?>\n<!-- class catalog --><catalog school="Magic High"><course id="cs101" level="intro"><title>Intro to Coding</title><teacher>Mr. Morris</teacher><seats>28</seats><tags><tag>python</tag><tag>games</tag></tags><blurb>Learn to <b>code</b> &amp; build games.</blurb></course><course id="web201"><title>Web Design</title><teacher>Mr. Morris</teacher><seats>24</seats><notes><![CDATA[Bring a <USB> drive]]></notes><empty/></course></catalog>';
  D.xmlFormatTool = (root, h) => {
    const mode = D.seg([['pretty', '✨ Pretty-print'], ['min', '🗜️ Minify']], 'pretty', () => st.update());
    const ind = h.select([['2', '2 spaces'], ['4', '4 spaces'], ['tab', 'Tabs']], '2'), attrL = h.check('Each attribute on its own line', false), selfC = h.check('Self-close empty elements', true), drop = h.check('Remove comments', false);
    const st = D.tio(root, h, {
      top: h.row(mode), controls: [h.field('Indent', ind), attrL, selfC, drop], inLabel: 'XML', outLabel: 'Result', sample: XML_SAMPLE, html: true, file: 'formatted.xml', mime: 'application/xml', accept: '.xml,.svg,.xsd,.xsl,.rss,.atom,.plist,.config,.csproj,text/*', rows: 14,
      run: t => {
        if (!t.trim()) return '';
        let doc; try { doc = D.parseXml(t, true); } catch (e) { const ex = xmlErrNote(h, e, t); throw Object.assign(new Error(ex.textContent), { node: ex }); }
        const out = mode.value === 'min' ? D.minifyXml(doc.kids, { keepComments: !drop.input.checked }) : D.printXml(doc.kids, { indent: ind.value === 'tab' ? 'tab' : +ind.value, attrLines: attrL.input.checked, selfClose: selfC.input.checked, dropComments: drop.input.checked });
        return { out, html: D.highlight(out, 'html'), note: ['✅ Well-formed XML', 'ok'], stats: [['Elements', doc.stats.elements], ['Attributes', doc.stats.attributes], ['Max depth', doc.stats.depth], ['Size', h.fmtBytes(enc.encode(out).length)]] };
      },
    });
  };
  D.xmlValidateTool = (root, h) => {
    const ta = D.editor({ rows: 14, wrap: 'soft' }); ta.value = XML_SAMPLE.replace('</seats><tags>', '</seats><tags>').replace('<title>Web Design</title>', '<title>Web Design</titel>');
    const res = el('div'), stats = h.stats([]);
    const run = () => {
      res.innerHTML = ''; stats.hidden = true;
      const t = ta.value; if (!t.trim()) { res.append(h.note('Paste some XML to check.')); return; }
      try {
        const d = D.parseXml(t, true);
        res.append(h.note('✅ This XML is well-formed.', 'ok'));
        const rootEl = d.kids.find(k => k.t === 'el');
        stats.set([['Root element', '<' + rootEl.name + '>'], ['Elements', d.stats.elements], ['Attributes', d.stats.attributes], ['Max depth', d.stats.depth], ['Comments', d.stats.comments]]); stats.hidden = false;
        const ns = (rootEl.attrs.filter(a => /^xmlns/.test(a[0]))); if (ns.length) res.append(h.table(['Namespace prefix', 'URI'], ns.map(a => [a[0].replace(/^xmlns:?/, '') || '(default)', a[1]])));
        const doc = new DOMParser().parseFromString(t, 'application/xml'); const pe = doc.querySelector('parsererror');
        if (pe) res.append(h.note('Note: the browser\'s own XML parser also reports: ' + pe.textContent.slice(0, 300), 'warn'));
      } catch (e) { res.append(xmlErrNote(h, e, t)); }
    };
    ta.oninput = h.debounce(run, 250);
    root.append(h.field('XML to check', ta), h.row(D.openBtn(ta, '.xml,.svg,.xsd,.rss,.atom,.plist,text/*'), h.btn('✔ Check now', run, 'primary')), res, stats,
      h.note('Checks well-formedness: matched tags, one root, quoted attributes, no duplicate attributes, valid & entities and comments. It does not check against a DTD or XSD schema.'));
    run();
  };

  /* ================================================================== HTML */
  const VOID = new Set('area base br col embed hr img input link meta param source track wbr keygen command'.split(' '));
  const RAWTXT = new Set(['script', 'style', 'textarea', 'title', 'xmp', 'iframe', 'noscript', 'noembed', 'plaintext']);
  const INLINE_EL = new Set('a abbr acronym b bdi bdo big br button cite code data dfn em font i img input kbd label mark meter output progress q s samp select small span strike strong sub sup svg time tt u var wbr del ins math picture'.split(' '));
  const P_CLOSE = new Set('address article aside blockquote details dialog div dl fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hgroup hr main menu nav ol p pre section table ul'.split(' '));
  D.parseHtml = src => {
    const root = { t: 'root', kids: [] }; const stack = [root]; let i = 0; const n = src.length;
    const cur = () => stack[stack.length - 1];
    const closeTo = (names, stopAt) => { for (let k = stack.length - 1; k > 0; k--) { const nm = stack[k].name; if (stopAt && stopAt.includes(nm)) return; if (names.includes(nm)) { stack.length = k; return; } } };
    while (i < n) {
      if (src.startsWith('<!--', i)) { const e = src.indexOf('-->', i + 4); const j = e < 0 ? n : e + 3; cur().kids.push({ t: 'comment', v: src.slice(i + 4, e < 0 ? n : e) }); i = j; continue; }
      if (/^<![A-Za-z]/.test(src.slice(i, i + 3))) { const e = src.indexOf('>', i); const j = e < 0 ? n : e + 1; cur().kids.push({ t: 'doctype', v: src.slice(i, j) }); i = j; continue; }
      if (src.startsWith('<?', i)) { const e = src.indexOf('>', i); const j = e < 0 ? n : e + 1; cur().kids.push({ t: 'doctype', v: src.slice(i, j) }); i = j; continue; }
      const end = /^<\/([A-Za-z][\w:-]*)\s*>/.exec(src.slice(i, i + 80));
      if (end) { const nm = end[1].toLowerCase(); for (let k = stack.length - 1; k > 0; k--) if (stack[k].name === nm) { stack.length = k; break; } i += end[0].length; continue; }
      const st = /^<([A-Za-z][\w:-]*)/.exec(src.slice(i, i + 80));
      if (st) {
        const nm = st[1].toLowerCase(); let j = i + st[0].length; const attrs = []; let self = false;
        const ar = /\s*(?:([^\s"'>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?|(\/))/y;
        while (j < n && src[j] !== '>') { ar.lastIndex = j; const a = ar.exec(src); if (!a || ar.lastIndex === j) { j++; continue; } j = ar.lastIndex; if (a[5]) { self = true; continue; } if (a[1]) attrs.push([a[1], a[2] ?? a[3] ?? a[4] ?? null, a[2] != null ? '"' : a[3] != null ? "'" : '']); }
        j++;
        if (nm === 'li') closeTo(['li'], ['ul', 'ol', 'menu']);
        else if (nm === 'dt' || nm === 'dd') closeTo(['dt', 'dd'], ['dl']);
        else if (nm === 'tr') closeTo(['tr', 'td', 'th'], ['table', 'tbody', 'thead', 'tfoot']);
        else if (nm === 'td' || nm === 'th') closeTo(['td', 'th'], ['tr', 'table']);
        else if (nm === 'option') closeTo(['option'], ['select', 'datalist']);
        else if (nm === 'thead' || nm === 'tbody' || nm === 'tfoot') closeTo(['thead', 'tbody', 'tfoot'], ['table']);
        if (P_CLOSE.has(nm)) closeTo(['p'], ['div', 'section', 'article', 'body', 'td', 'li', 'blockquote', 'button']);
        const node = { t: 'el', name: nm, raw: st[1], attrs, kids: [], self };
        cur().kids.push(node);
        if (RAWTXT.has(nm) && !self) { const e = src.toLowerCase().indexOf('</' + nm, j); const k = e < 0 ? n : e; node.text = src.slice(j, k); const ce = e < 0 ? n : src.indexOf('>', e) + 1 || n; i = ce; continue; }
        if (!VOID.has(nm) && !self) stack.push(node);
        i = j; continue;
      }
      let j = src.indexOf('<', i + 1); while (j >= 0 && !/^<[A-Za-z!\/?]/.test(src.slice(j, j + 2))) j = src.indexOf('<', j + 1); if (j < 0) j = n;
      cur().kids.push({ t: 'text', v: src.slice(i, j) }); i = j;
    }
    return root;
  };
  const hAttrs = (attrs, o = {}) => attrs.map(([k, v, q]) => {
    if (v == null) return k;
    if (o.minify && v === '' && /^(allowfullscreen|async|autofocus|autoplay|checked|controls|default|defer|disabled|formnovalidate|hidden|inert|ismap|itemscope|loop|multiple|muted|nomodule|novalidate|open|playsinline|readonly|required|reversed|selected)$/i.test(k)) return k;
    if (o.minify && o.unquote && /^[^\s"'=<>`]+$/.test(v)) return `${k}=${v}`;
    return `${k}=${(q === "'" || v.includes('"')) && !v.includes("'") ? `'${v}'` : `"${v.replace(/"/g, '&quot;')}"`}`;
  }).join(' ');
  const isInlineNode = nd => nd.t === 'text' || (nd.t === 'el' && INLINE_EL.has(nd.name) && (nd.kids || []).every(isInlineNode) && !nd.text?.includes('\n'));
  const openTag = (nd, o) => `<${nd.raw && o.keepCase ? nd.raw : nd.name}${nd.attrs.length ? ' ' + hAttrs(nd.attrs, o) : ''}${nd.self && !VOID.has(nd.name) ? ' /' : ''}>`;
  const inlineHtml = (nd, o) => {
    if (nd.t === 'text') return nd.v.replace(/\s+/g, ' ');
    if (nd.t === 'comment') return `<!--${nd.v}-->`;
    if (VOID.has(nd.name) || nd.self) return openTag(nd, o);
    return openTag(nd, o) + (nd.text ?? nd.kids.map(k => inlineHtml(k, o)).join('')) + `</${nd.name}>`;
  };
  D.formatHtml = (src, o = {}) => {
    const IND = o.indent === 'tab' ? '\t' : ' '.repeat(+o.indent || 2); const wrap = o.wrap || 100;
    const tree = D.parseHtml(src); const lines = [];
    const reindent = (text, d) => { const ls = text.replace(/^\s*\n|\s+$/g, '').split('\n'); const min = Math.min(...ls.filter(l => l.trim()).map(l => l.match(/^\s*/)[0].replace(/\t/g, '  ').length)); return ls.map(l => l.trim() ? IND.repeat(d) + l.replace(/\t/g, '  ').slice(isFinite(min) ? min : 0) : '').join('\n'); };
    const walk = (kids, d) => {
      let run = [];
      const flush = () => { const s = run.map(k => inlineHtml(k, o)).join('').replace(/\s+/g, ' ').trim(); if (s) lines.push(IND.repeat(d) + s); run = []; };
      for (const nd of kids) {
        if (isInlineNode(nd)) { run.push(nd); continue; }
        flush();
        const pad = IND.repeat(d);
        if (nd.t === 'comment') { lines.push(pad + `<!--${nd.v}-->`); continue; }
        if (nd.t === 'doctype') { lines.push(pad + nd.v.replace(/^<!doctype/i, '<!DOCTYPE')); continue; }
        if (VOID.has(nd.name)) { lines.push(pad + openTag(nd, o)); continue; }
        if (nd.text != null) {
          const t = nd.text;
          if (!t.trim()) { lines.push(pad + openTag(nd, o) + `</${nd.name}>`); continue; }
          if (nd.name === 'style' && o.css !== false) { let css; try { css = D.formatCss(t, { indent: o.indent }); } catch { css = t; } lines.push(pad + openTag(nd, o), reindent(css, d + 1), pad + `</${nd.name}>`); continue; }
          if (nd.name === 'script' && !/json|template|text\/(x-)?/.test(nd.attrs.map(a => a[1]).join(' '))) { lines.push(pad + openTag(nd, o), reindent(t, d + 1), pad + `</${nd.name}>`); continue; }
          if (nd.name === 'textarea' || /\n/.test(t)) { lines.push(pad + openTag(nd, o) + t + `</${nd.name}>`); continue; }
          lines.push(pad + openTag(nd, o) + t.trim() + `</${nd.name}>`); continue;
        }
        if (nd.name === 'pre') { lines.push(pad + inlineHtml(nd, o).replace(/^/, '')); lines[lines.length - 1] = pad + openTag(nd, o) + nd.kids.map(k => k.t === 'text' ? k.v : inlineHtml(k, o)).join('') + '</pre>'; continue; }
        const allInline = nd.kids.every(isInlineNode);
        if (allInline) { const inner = nd.kids.map(k => inlineHtml(k, o)).join('').replace(/\s+/g, ' ').trim(); const one = pad + openTag(nd, o) + inner + `</${nd.name}>`; if (one.length <= wrap || !inner) { lines.push(one); continue; } }
        lines.push(pad + openTag(nd, o));
        walk(nd.kids, d + 1);
        lines.push(pad + `</${nd.name}>`);
      }
      flush();
    };
    walk(tree.kids, 0);
    return lines.join('\n') + '\n';
  };
  D.minifyHtml = (src, o = {}) => {
    const tree = D.parseHtml(src);
    const block = nd => nd && nd.t === 'el' && !INLINE_EL.has(nd.name) || nd && (nd.t === 'doctype');
    const ser = (kids, parentBlock) => kids.map((nd, k) => {
      if (nd.t === 'comment') return o.keepComments || /^\[if|^!/.test(nd.v) ? `<!--${nd.v}-->` : '';
      if (nd.t === 'doctype') return nd.v.replace(/\s+/g, ' ').replace(/^<!doctype html>$/i, '<!doctype html>');
      if (nd.t === 'text') {
        let s = nd.v.replace(/\s+/g, ' ');
        const prev = kids.slice(0, k).reverse().find(x => x.t !== 'comment'), next = kids.slice(k + 1).find(x => x.t !== 'comment');
        if ((!prev && parentBlock) || block(prev)) s = s.replace(/^ /, '');
        if ((!next && parentBlock) || block(next)) s = s.replace(/ $/, '');
        return s;
      }
      const open = openTag(nd, { minify: true, unquote: o.unquote });
      if (VOID.has(nd.name)) return open.replace(/ \/>$/, '>');
      if (nd.text != null) {
        let t = nd.text;
        if (nd.name === 'style') { try { t = D.minifyCss(t); } catch { } }
        else if (nd.name === 'script') t = t.trim();
        return open + t + `</${nd.name}>`;
      }
      if (nd.name === 'pre') return open + nd.kids.map(x => x.t === 'text' ? x.v : inlineHtml(x, { minify: true })).join('') + '</pre>';
      return open + ser(nd.kids, !INLINE_EL.has(nd.name)) + `</${nd.name}>`;
    }).join('');
    return ser(tree.kids, true).trim();
  };
  const HTML_SAMPLE = '<!doctype html><html><head><meta charset="utf-8"><title>Magic Page</title>\n<style>body{font-family:system-ui;margin:0}.card{padding:12px;border:2px solid purple}</style></head>\n<body>\n<!-- main area -->\n<div class="card"><h1>Hello, <b>class</b>!</h1><p>Welcome to the <a href="/tools">tools page</a>. Pick one below.<ul><li>Regex tester<li>JSON path<li>Code to image</ul>\n<img src="logo.png" alt="logo"><br>\n<button type="button" disabled="">Start</button></div>\n<script>\n  document.querySelector("button").onclick = () => alert("hi");\n</script>\n</body></html>';
  D.htmlFormatTool = (root, h) => {
    const ind = h.select([['2', '2 spaces'], ['4', '4 spaces'], ['tab', 'Tabs']], '2'), wrap = h.select([['80', '80'], ['100', '100'], ['120', '120'], ['9999', 'Never']], '100'), css = h.check('Also format <style> CSS', true);
    D.tio(root, h, {
      controls: [h.field('Indent', ind), h.field('Join short elements up to', wrap), css], inLabel: 'HTML', outLabel: 'Formatted HTML', sample: HTML_SAMPLE, html: true, file: 'formatted.html', mime: 'text/html', accept: '.html,.htm,.xhtml,.vue,.svelte,text/*', rows: 14,
      run: t => { if (!t.trim()) return ''; const out = D.formatHtml(t, { indent: ind.value, wrap: +wrap.value, css: css.input.checked }); return { out, html: D.highlight(out, 'html'), stats: [['Lines', out.trim().split('\n').length]] }; },
    });
    root.append(h.note('Unclosed <p>, <li>, <td> and friends are closed the way a browser would close them. Contents of <pre> and <textarea> are left exactly as written.'));
  };
  D.htmlMinifyTool = (root, h) => {
    const keep = h.check('Keep comments', false), unq = h.check('Remove attribute quotes where safe', false);
    D.tio(root, h, {
      controls: [keep, unq], inLabel: 'HTML', outLabel: 'Minified HTML', sample: HTML_SAMPLE, file: 'minified.html', mime: 'text/html', accept: '.html,.htm,text/*',
      run: t => { const out = D.minifyHtml(t, { keepComments: keep.input.checked, unquote: unq.input.checked }); const a = enc.encode(t).length, b = enc.encode(out).length; return { out, stats: [['Before', h.fmtBytes(a)], ['After', h.fmtBytes(b)], ['Saved', a ? Math.round((1 - b / a) * 100) + '%' : '0%']] }; },
    });
    root.append(h.note('Whitespace inside <pre>, <textarea> and <script> is kept. Inline <style> blocks are minified too. Conditional comments (<!--[if …]-->) are always kept.'));
  };

  /* ================================================================== CSS */
  const cssTokens = s => {
    const out = []; let i = 0; const n = s.length;
    const R = [[/\/\*[\s\S]*?(?:\*\/|$)/y, 'com'], [/"(?:\\[\s\S]|[^"\\])*"?|'(?:\\[\s\S]|[^'\\])*'?/y, 'str'], [/url\(\s*(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^)"']*)\s*\)/iy, 'str'], [/\s+/y, 'ws'], [/[{};:,()[\]]/y, 'p'], [/[^\s{};:,()[\]"'/]+|\//y, 'w']];
    while (i < n) { for (const [re, t] of R) { re.lastIndex = i; const m = re.exec(s); if (m && m[0].length) { out.push({ t, v: m[0] }); i = re.lastIndex; break; } } }
    return out;
  };
  const chunks = toks => {
    const res = []; let buf = [], par = 0;
    for (const t of toks) {
      if (t.t === 'com' && !buf.some(x => x.t !== 'ws')) { res.push({ k: 'com', v: t.v }); continue; }
      if (t.t === 'p' && (t.v === '(' || t.v === '[')) par++;
      if (t.t === 'p' && (t.v === ')' || t.v === ']')) par = Math.max(0, par - 1);
      if (t.t === 'p' && par === 0 && (t.v === '{' || t.v === ';' || t.v === '}')) { res.push({ k: t.v, toks: buf }); buf = []; continue; }
      buf.push(t);
    }
    if (buf.some(x => x.t !== 'ws')) res.push({ k: 'end', toks: buf });
    return res;
  };
  const joinToks = (toks, mode) => {
    let s = '', par = 0;
    for (const t of toks) {
      if (t.t === 'ws') { if (s && !s.endsWith(' ') && !s.endsWith('(')) s += ' '; continue; }
      if (t.t === 'com') { if (mode === 'min') continue; s += t.v; continue; }
      if (t.t === 'p') {
        if (t.v === '(' || t.v === '[') par++; if (t.v === ')' || t.v === ']') par--;
        if (t.v === ',') { s = s.replace(/ $/, '') + (mode === 'min' ? ',' : ', '); continue; }
        if (t.v === ')' || t.v === ']') { s = s.replace(/ $/, '') + t.v; continue; }
      }
      s += t.v;
    }
    return s.trim();
  };
  const fmtSelector = (sel, mode, IND) => {
    if (sel.startsWith('@')) { let s = sel.replace(/\s+/g, ' '); if (mode === 'min') return s.replace(/\s*([(),:])\s*/g, (m, c) => c === '(' ? (/\S/.test(m[0]) ? '(' : ' (') : c).replace(/\band\(/g, 'and (').replace(/ \(/g, ' ('); return s.replace(/\(\s*([\w-]+)\s*:\s*/g, '($1: ').replace(/\s*\)/g, ')'); }
    let out = '', depth = 0, q = null; const parts = [];
    for (let i = 0; i < sel.length; i++) {
      const c = sel[i];
      if (q) { out += c; if (c === '\\') out += sel[++i] ?? ''; else if (c === q) q = null; continue; }
      if (c === '"' || c === "'") { q = c; out += c; continue; }
      if (c === '(' || c === '[') depth++; if (c === ')' || c === ']') depth--;
      if (depth === 0 && c === ',') { parts.push(out.trim()); out = ''; continue; }
      if (depth === 0 && /[>+~]/.test(c) && sel[i + 1] !== '=') { out = out.replace(/\s+$/, '') + (mode === 'min' ? c : ' ' + c + ' '); while (/\s/.test(sel[i + 1] || '')) i++; continue; }
      if (/\s/.test(c)) { if (!/\s$/.test(out) && out) out += ' '; continue; }
      out += c;
    }
    parts.push(out.trim());
    return parts.filter(Boolean).join(mode === 'min' ? ',' : ',\n' + IND);
  };
  const shortHex = v => v.replace(/#([\da-fA-F])\1([\da-fA-F])\2([\da-fA-F])\3\b(?![\da-fA-F])/g, '#$1$2$3');
  D.formatCss = (src, o = {}) => {
    const IND = o.indent === 'tab' ? '\t' : ' '.repeat(+o.indent || 2);
    const ch = chunks(cssTokens(src)); const lines = []; let d = 0;
    const p = () => IND.repeat(d);
    for (const c of ch) {
      if (c.k === 'com') { lines.push(p() + c.v); continue; }
      const txt = joinToks(c.toks, 'fmt');
      if (c.k === '{') { lines.push(p() + fmtSelector(txt, 'fmt', p()) + ' {'); d++; continue; }
      if (txt) {
        const ci = txt.search(/:(?!:)/);
        let decl = txt;
        if (!txt.startsWith('@') && ci > 0 && d > 0) { decl = txt.slice(0, ci).trim() + ': ' + txt.slice(ci + 1).trim(); if (o.lowerHex) decl = decl.replace(/#[\da-fA-F]{3,8}\b/g, x => x.toLowerCase()); }
        lines.push(p() + decl + ';');
      }
      if (c.k === '}') { d = Math.max(0, d - 1); lines.push(p() + '}'); if (d === 0) lines.push(''); }
    }
    return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  };
  D.minifyCss = (src, o = {}) => {
    const toks = cssTokens(src).filter(t => !(t.t === 'com' && !(o.keepBang !== false && t.v.startsWith('/*!'))));
    const ch = chunks(toks); let out = ''; const open = [];
    for (const c of ch) {
      if (c.k === 'com') { out += c.v; continue; }
      const txt = joinToks(c.toks, 'min');
      if (c.k === '{') { open.push(out.length); out += fmtSelector(txt, 'min') + '{'; continue; }
      if (txt) {
        let decl = txt; const ci = txt.search(/:(?!:)/);
        if (!txt.startsWith('@') && ci > 0) {
          let v = txt.slice(ci + 1).trim();
          v = v.replace(/\s*!\s*important/i, '!important');
          const parts = v.split(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\([^)]*\))/);
          v = parts.map((x, k) => k % 2 ? x : shortHex(x).replace(/(^|[\s,(:/])0+\.(\d)/g, '$1.$2').replace(/(^|[\s,])-0\.(\d)/g, '$1-.$2').replace(/(^|[\s,])0(?:px|em|rem|pt|pc|cm|mm|in|ex|ch|vw|vh|vmin|vmax)(?=$|[\s,!])/g, '$10').replace(/\s*\/\s*/g, '/')).join('');
          decl = txt.slice(0, ci).trim() + ':' + v;
        }
        out += decl + ';';
      }
      if (c.k === '}') { out = out.replace(/;$/, '') + '}'; const st = open.pop(); if (st != null && /\{\}$/.test(out) && !/@font-face|@page/.test(out.slice(st))) { const body = out.slice(st); if (/^[^{}]*\{\}$/.test(body)) out = out.slice(0, st); } }
    }
    return out.trim();
  };
  const CSS_SAMPLE = '/* Magic theme */\n:root{--gold:#FFCC00;--plum:#1f0341}\nbody,html{margin:0px;padding:0;font-family:"Fredoka",system-ui,sans-serif}\n.card>h2 , .card+.note{color:#aabbcc;padding:0.5em 1em !important;transition:all .3s ease-in-out}\n.empty{}\n@media screen and (max-width:600px){.card{padding:8px;background:url("img/stars.png") no-repeat , linear-gradient(90deg,#fff 0%,#eee 100%)}a:hover::after{content:"→ ;{}"}}\nli:nth-child(2n + 1){width:calc(100% - 2*10px)}';
  D.cssFormatTool = (root, h) => {
    const ind = h.select([['2', '2 spaces'], ['4', '4 spaces'], ['tab', 'Tabs']], '2'), lowerHex = h.check('Lowercase hex colors', false);
    D.tio(root, h, {
      controls: [h.field('Indent', ind), lowerHex], inLabel: 'CSS', outLabel: 'Formatted CSS', sample: CSS_SAMPLE, html: true, file: 'formatted.css', mime: 'text/css', accept: '.css,.scss,.less,text/*', rows: 14,
      run: t => { if (!t.trim()) return ''; const out = D.formatCss(t, { indent: ind.value, lowerHex: lowerHex.input.checked }); const rules = (out.match(/\{\s*$/gm) || []).length; return { out, html: D.highlight(out, 'css'), stats: [['Rules / blocks', rules], ['Lines', out.trim().split('\n').length]] }; },
    });
  };
  D.cssMinifyTool = (root, h) => {
    const bang = h.check('Keep /*! license */ comments', true);
    D.tio(root, h, {
      controls: [bang], inLabel: 'CSS', outLabel: 'Minified CSS', sample: CSS_SAMPLE, file: 'styles.min.css', mime: 'text/css', accept: '.css,text/*',
      run: t => { const out = D.minifyCss(t, { keepBang: bang.input.checked }); const a = enc.encode(t).length, b = enc.encode(out).length; return { out, stats: [['Before', h.fmtBytes(a)], ['After', h.fmtBytes(b)], ['Saved', a ? Math.round((1 - b / a) * 100) + '%' : '0%']] }; },
    });
    root.append(h.note('Strings, url(…) and calc() spacing are left intact. Also shortens #aabbcc → #abc, 0.5 → .5, 0px → 0 and drops empty rules.'));
  };

  /* ================================================================== PLAYGROUNDS */
  const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:";
  const captureScript = token => `(function(){var T=${JSON.stringify(token)};var P=function(type,args){try{parent.postMessage({__mm:T,type:type,args:args},'*')}catch(e){}};
function ser(v,d,seen){d=d||0;seen=seen||[];var t=typeof v;if(v===null)return'null';if(t==='undefined')return'undefined';if(t==='string')return d?JSON.stringify(v):v;if(t==='number'||t==='boolean')return String(v);if(t==='bigint')return v+'n';if(t==='symbol')return v.toString();if(t==='function')return'ƒ '+(v.name||'anonymous')+'()';
if(v instanceof Error)return(v.name||'Error')+': '+v.message;if(v instanceof Date)return'Date('+(isNaN(v)?'Invalid':v.toISOString())+')';if(v instanceof RegExp)return String(v);if(typeof Node!=='undefined'&&v instanceof Node){if(v.nodeType===1){var s='<'+v.tagName.toLowerCase();if(v.id)s+=' id="'+v.id+'"';if(v.className&&typeof v.className==='string')s+=' class="'+v.className+'"';return s+'>'}return v.nodeName}
if(seen.indexOf(v)>=0)return'[Circular]';if(d>3)return Array.isArray(v)?'[…]':'{…}';seen=seen.concat([v]);
if(v instanceof Map)return'Map('+v.size+') {'+Array.from(v).slice(0,50).map(function(e){return ser(e[0],d+1,seen)+' => '+ser(e[1],d+1,seen)}).join(', ')+'}';if(v instanceof Set)return'Set('+v.size+') {'+Array.from(v).slice(0,50).map(function(e){return ser(e,d+1,seen)}).join(', ')+'}';
if(Array.isArray(v))return'['+v.slice(0,100).map(function(e){return ser(e,d+1,seen)}).join(', ')+(v.length>100?', …':'')+']';var ks=Object.keys(v);var nm=v.constructor&&v.constructor!==Object&&v.constructor.name?v.constructor.name+' ':'';return nm+'{'+ks.slice(0,50).map(function(k){return(/^[A-Za-z_$][\\w$]*$/.test(k)?k:JSON.stringify(k))+': '+ser(v[k],d+1,seen)}).join(', ')+(ks.length>50?', …':'')+'}'}
['log','info','warn','error','debug'].forEach(function(m){var o=console[m];console[m]=function(){var a=[].slice.call(arguments);P(m,a.map(function(x){return ser(x,0)}));if(o)o.apply(console,arguments)}});
console.table=function(d){try{P('log',[JSON.stringify(d,null,2)])}catch(e){P('log',[ser(d,0)])}};console.clear=function(){P('clear',[])};
var counts={};console.count=function(l){l=l||'default';counts[l]=(counts[l]||0)+1;P('log',[l+': '+counts[l]])};var timers={};console.time=function(l){timers[l||'default']=performance.now()};console.timeEnd=function(l){l=l||'default';P('log',[l+': '+(performance.now()-(timers[l]||0)).toFixed(2)+' ms'])};
console.assert=function(c){if(!c)P('error',['Assertion failed: '+[].slice.call(arguments,1).map(function(x){return ser(x,0)}).join(' ')])};
var gl={};window.__mmG=function(id){var n=Date.now(),s=gl[id];if(!s||n-s.l>60){s=gl[id]={s:n,l:n}}s.l=n;if(n-s.s>3000){gl[id]=null;throw new RangeError('A loop ran for more than 3 seconds, so it was stopped to keep the page from freezing.')}};
addEventListener('error',function(e){P('error',[(e.message||'Error')+(e.lineno&&e.lineno-(window.__mmOff||0)>0&&!/A loop ran/.test(e.message)?' (line '+(e.lineno-(window.__mmOff||0))+')':'')])});addEventListener('unhandledrejection',function(e){P('error',['Uncaught (in promise) '+ser(e.reason,0)])});})();`;
  /* inject a time guard into loops with braces: for(…){ while(…){ do{ */
  D.guardLoops = code => {
    let toks; try { toks = LEX.js(code); } catch { return code; }
    let out = '', id = 0;
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i]; out += t.v;
      if (t.t === 'k' && (t.v === 'for' || t.v === 'while' || t.v === 'do')) {
        let j = i + 1; const sig = () => { while (j < toks.length && toks[j].t === null && !toks[j].v.trim()) j++; return toks[j]; };
        if (t.v !== 'do') {
          let s = sig(); if (s && s.v === 'await') { j++; s = sig(); }
          if (!s || s.v !== '(') continue;
          let depth = 0; for (; j < toks.length; j++) { if (toks[j].v === '(') depth++; else if (toks[j].v === ')') { depth--; if (depth === 0) break; } }
          j++;
        }
        const b = sig();
        if (b && b.v === '{') { for (let k = i + 1; k <= j; k++) out += toks[k].v; out += `__mmG(${id++});`; i = j; }
      }
    }
    return out;
  };
  const buildDoc = (html, css, js, token, opts = {}) => {
    const guarded = opts.guard === false ? js : D.guardLoops(js);
    const head = `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${CSP}"><meta name="viewport" content="width=device-width,initial-scale=1"><script>${captureScript(token)}<\/script>${css ? `<style>${css}</style>` : ''}`;
    let doc;
    if (/<html[\s>]/i.test(html) || /<!doctype/i.test(html)) {
      doc = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, m => m + head) : html.replace(/<html[^>]*>/i, m => m + '<head>' + head + '</head>');
      if (!/<head/i.test(doc)) doc = head + doc;
    } else doc = `<!doctype html><html><head>${head}</head><body>${html}`;
    const scriptOpen = `<script${opts.module ? ' type="module"' : ''}>`;
    const hasBody = /<\/body>/i.test(doc);
    const insertAt = hasBody ? doc.search(/<\/body>/i) : doc.length;
    let pre = doc.slice(0, insertAt) + '\n' + scriptOpen + 'window.__mmOff=@@;\n';
    const off = pre.split('\n').length - 1; pre = pre.replace('window.__mmOff=@@;', 'window.__mmOff=' + off + ';');
    return pre + guarded.replace(/<\/script/gi, '<\\/script') + '\n<\/script>' + doc.slice(insertAt) + (hasBody ? '' : '</body></html>');
  };
  const consoleView = h => {
    const box = el('div', { class: 'dv-console' });
    box.add = (type, args) => { if (type === 'clear') { box.innerHTML = ''; return; } const icon = { warn: '⚠️ ', error: '⛔ ', info: 'ℹ️ ', sys: '' }[type] || '› '; box.append(el('div', { class: type }, icon + (args || []).join(' '))); box.scrollTop = box.scrollHeight; };
    return box;
  };
  const EXAMPLES = {
    full: [['Starter page', '<h1>Hello, class! 👋</h1>\n<p>Click the button to roll a die.</p>\n<button id="roll">🎲 Roll</button>\n<p id="out"></p>', 'body { font-family: system-ui, sans-serif; padding: 20px; background: #fffbe8; color: #1f0341; }\nh1 { color: #481194; }\nbutton { font-size: 18px; padding: 8px 16px; border-radius: 10px; border: 3px solid #1f0341; background: #fcc005; cursor: pointer; }\n#out { font-size: 40px; }', 'const out = document.querySelector("#out");\ndocument.querySelector("#roll").onclick = () => {\n  const n = Math.floor(Math.random() * 6) + 1;\n  out.textContent = "⚀⚁⚂⚃⚄⚅"[n - 1] + " " + n;\n  console.log("Rolled", n);\n};'],
      ['Bouncing ball (canvas)', '<canvas id="c" width="400" height="260"></canvas>', 'body { margin: 0; display: grid; place-items: center; height: 100vh; background: #1f0341; }\ncanvas { background: #24093f; border-radius: 12px; }', 'const c = document.getElementById("c"), ctx = c.getContext("2d");\nlet x = 60, y = 60, dx = 3, dy = 2.4;\nfunction frame() {\n  ctx.clearRect(0, 0, c.width, c.height);\n  ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2);\n  ctx.fillStyle = "#fcc005"; ctx.fill();\n  if (x < 20 || x > c.width - 20) dx = -dx;\n  if (y < 20 || y > c.height - 20) dy = -dy;\n  x += dx; y += dy;\n  requestAnimationFrame(frame);\n}\nframe();'],
      ['To-do list', '<h2>📝 To-do</h2>\n<form id="f"><input id="t" placeholder="New task"> <button>Add</button></form>\n<ul id="list"></ul>', 'body { font-family: system-ui; padding: 16px; }\nli { cursor: pointer; padding: 4px 0; }\nli.done { text-decoration: line-through; opacity: .5; }', 'const list = document.getElementById("list");\ndocument.getElementById("f").onsubmit = e => {\n  e.preventDefault();\n  const t = document.getElementById("t");\n  if (!t.value.trim()) return;\n  const li = document.createElement("li");\n  li.textContent = t.value;\n  li.onclick = () => li.classList.toggle("done");\n  list.append(li);\n  t.value = "";\n};']],
    css: [['Flexbox cards', '<div class="row">\n  <div class="card">One</div>\n  <div class="card">Two</div>\n  <div class="card">Three</div>\n</div>', '.row {\n  display: flex;\n  gap: 16px;\n  justify-content: center;\n  padding: 24px;\n}\n.card {\n  width: 120px;\n  height: 90px;\n  display: grid;\n  place-items: center;\n  border-radius: 14px;\n  background: linear-gradient(135deg, #7a3fd6, #02bbb0);\n  color: white;\n  font: 700 20px system-ui;\n  box-shadow: 4px 4px 0 #1f0341;\n  transition: transform .2s;\n}\n.card:hover { transform: translateY(-6px) rotate(-2deg); }'],
      ['Grid layout', '<div class="grid">\n  <header>Header</header>\n  <nav>Menu</nav>\n  <main>Main content</main>\n  <footer>Footer</footer>\n</div>', '.grid {\n  display: grid;\n  grid-template: "head head" 60px "nav main" 1fr "foot foot" 50px / 140px 1fr;\n  gap: 8px;\n  height: 90vh;\n  font: 600 18px system-ui;\n}\n.grid > * { border-radius: 10px; padding: 12px; background: #f3ecff; }\nheader { grid-area: head; background: #fcc005; }\nnav { grid-area: nav; }\nmain { grid-area: main; }\nfooter { grid-area: foot; background: #02bbb0; }'],
      ['Animation', '<div class="star">⭐</div>', 'body { display: grid; place-items: center; height: 90vh; background: #1f0341; }\n.star {\n  font-size: 80px;\n  animation: spin 2s ease-in-out infinite alternate;\n}\n@keyframes spin {\n  from { transform: rotate(0) scale(1); }\n  to { transform: rotate(360deg) scale(1.4); filter: drop-shadow(0 0 20px gold); }\n}']],
  };
  D.playground = (root, h, opts) => {
    const css = opts.mode === 'css'; const KEY = 'mm-dev-play-' + opts.mode;
    const ed = { html: D.editor({ rows: 14 }), css: D.editor({ rows: 14 }), js: D.editor({ rows: 14 }) };
    const ex = EXAMPLES[css ? 'css' : 'full'];
    let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { }
    const load = e => { ed.html.value = e[1]; ed.css.value = e[2]; ed.js.value = e[3] || ''; };
    if (saved) { ed.html.value = saved.html; ed.css.value = saved.css; ed.js.value = saved.js || ''; } else load(ex[0]);
    const tabs = D.seg(css ? [['css', '🎨 CSS'], ['html', '📄 HTML']] : [['html', '📄 HTML'], ['css', '🎨 CSS'], ['js', '⚙️ JavaScript']], css ? 'css' : 'html', v => show(v));
    const wrapBox = el('div');
    const show = v => { wrapBox.innerHTML = ''; wrapBox.append(ed[v]); };
    const frameBox = el('div'); let frame = null; const con = consoleView(h);
    const auto = h.check('Run as I type', true);
    let token = '';
    const onMsg = e => { if (!frame || e.source !== frame.contentWindow || !e.data || e.data.__mm !== token) return; con.add(e.data.type, e.data.args); };
    window.addEventListener('message', onMsg);
    const run = () => {
      token = Math.random().toString(36).slice(2); con.innerHTML = '';
      frame = el('iframe', { class: 'dv-frame', sandbox: 'allow-scripts allow-modals', title: 'Preview', referrerpolicy: 'no-referrer' });
      frame.srcdoc = buildDoc(ed.html.value, ed.css.value, css ? '' : ed.js.value, token);
      frameBox.innerHTML = ''; frameBox.append(frame);
      try { localStorage.setItem(KEY, JSON.stringify({ html: ed.html.value, css: ed.css.value, js: ed.js.value })); } catch { }
    };
    const deb = h.debounce(() => { if (auto.input.checked) run(); }, 700);
    Object.values(ed).forEach(t => { t.addEventListener('input', deb); t.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } }); });
    const exSel = h.select(ex.map((e, i) => [String(i), e[0]]), ''); exSel.prepend(el('option', { value: '', selected: true }, '📚 Load an example…')); exSel.value = '';
    exSel.onchange = () => { if (exSel.value === '') return; load(ex[+exSel.value]); exSel.value = ''; run(); };
    const full = () => buildDoc(ed.html.value, ed.css.value, css ? '' : ed.js.value, 'export', { guard: false }).replace(/<script>\(function\(\)\{var T="export"[\s\S]*?<\/script>/, '').replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '').replace(/window\.__mmOff=\d+;\n/, '');
    root.append(h.row(tabs, exSel), h.grid(el('div', { class: 'mm-toolbody' }, wrapBox, h.row(h.btn('▶ Run', run, 'primary'), auto, h.btn('🧹 Reset', () => { if (confirm('Replace your code with the starter example?')) { load(ex[0]); run(); } }), h.downloadBtn(() => full(), 'playground.html', '💾 Download .html', 'text/html'))),
      el('div', { class: 'mm-toolbody' }, frameBox, css ? null : h.field('Console', con))),
      h.note('🔒 Your code runs in a locked sandbox with no network access, so it cannot load outside files or send data anywhere. Your work is saved in this browser. Ctrl+Enter runs it.'));
    show(tabs.value); run();
    return () => window.removeEventListener('message', onMsg);
  };
  const JS_EXAMPLES = [['Hello', '// Try some JavaScript! Output appears in the console.\nconst name = "class";\nconsole.log(`Hello, ${name}!`);\n\nconst scores = [88, 92, 75, 100, 64];\nconst avg = scores.reduce((a, b) => a + b, 0) / scores.length;\nconsole.log("Average:", avg.toFixed(1));\nconsole.log({ highest: Math.max(...scores), sorted: [...scores].sort((a, b) => b - a) });\nconsole.warn("This is a warning");\nconsole.info("Top-level await works too:");\nawait new Promise(r => setTimeout(r, 300));\nconsole.log("…done waiting ✅");'],
    ['FizzBuzz', 'for (let i = 1; i <= 20; i++) {\n  let s = "";\n  if (i % 3 === 0) s += "Fizz";\n  if (i % 5 === 0) s += "Buzz";\n  console.log(s || i);\n}'],
    ['Classes', 'class Pet {\n  constructor(name, sound) { this.name = name; this.sound = sound; }\n  speak() { return `${this.name} says ${this.sound}!`; }\n}\nconst pets = [new Pet("Rex", "woof"), new Pet("Tom", "meow")];\npets.forEach(p => console.log(p.speak()));\nconsole.log(pets);'],
    ['Error handling', 'function divide(a, b) {\n  if (b === 0) throw new Error("Cannot divide by zero");\n  return a / b;\n}\ntry {\n  console.log(divide(10, 2));\n  console.log(divide(1, 0));\n} catch (e) {\n  console.error(e);\n}\nundefinedFunction(); // an uncaught error shows with its line'],
    ['Infinite loop (safe!)', '// This loop never ends, but the playground stops it after 3 seconds.\nlet n = 0;\nwhile (true) {\n  n++;\n}']];
  D.jsPlayground = (root, h) => {
    const KEY = 'mm-dev-play-js'; const ed = D.editor({ rows: 18 });
    ed.value = localStorage.getItem(KEY) || JS_EXAMPLES[0][1];
    const con = consoleView(h); let frame = null, token = '';
    const showPage = h.check('Show the page (document.body)', false); const frameBox = el('div', { hidden: true });
    showPage.input.onchange = () => (frameBox.hidden = !showPage.input.checked);
    const onMsg = e => { if (!frame || e.source !== frame.contentWindow || !e.data || e.data.__mm !== token) return; con.add(e.data.type, e.data.args); if (e.data.type === 'error') stat.textContent = '⛔ Error'; };
    window.addEventListener('message', onMsg);
    const stat = el('span', { class: 'mm-muted' });
    const run = () => {
      token = Math.random().toString(36).slice(2); con.innerHTML = ''; stat.textContent = '▶ Running…';
      frame = el('iframe', { class: 'dv-frame', style: 'height:220px', sandbox: 'allow-scripts allow-modals', title: 'Sandbox' });
      frame.srcdoc = buildDoc('', 'body{font-family:system-ui;padding:8px}', ed.value, token, { module: true });
      frameBox.innerHTML = ''; frameBox.append(frame);
      frame.onload = () => setTimeout(() => { if (stat.textContent === '▶ Running…') stat.textContent = '✅ Finished'; }, 50);
      try { localStorage.setItem(KEY, ed.value); } catch { }
    };
    const stop = () => { frameBox.innerHTML = ''; frame = null; con.add('sys', ['⏹ Stopped.']); stat.textContent = ''; };
    ed.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } });
    const exSel = h.select(JS_EXAMPLES.map((e, i) => [String(i), e[0]]), ''); exSel.prepend(el('option', { value: '', selected: true }, '📚 Examples…')); exSel.value = '';
    exSel.onchange = () => { if (exSel.value === '') return; ed.value = JS_EXAMPLES[+exSel.value][1]; exSel.value = ''; run(); };
    root.append(h.row(h.btn('▶ Run (Ctrl+Enter)', run, 'primary'), h.btn('⏹ Stop', stop), h.btn('🧹 Clear console', () => (con.innerHTML = '')), exSel, stat),
      h.grid(h.field('JavaScript', ed), h.field('Console', con)), showPage, frameBox,
      h.note('🔒 Runs in a sandboxed frame with no network access (fetch and imports from the web are blocked). Top-level await works. Loops that run longer than 3 seconds are stopped automatically.'));
    run();
    return () => window.removeEventListener('message', onMsg);
  };

  /* ================================================================== CODE TO IMAGE */
  const THEMES = {
    'Midnight Purple': { bg: '#1e1433', fg: '#f1eaff', k: '#c792ea', s: '#addb67', n: '#f78c6c', c: '#7f6f9f', f: '#82aaff', t: '#ff5370', a: '#ffcb6b', p: '#d6c8f5', o: '#89ddff', b: '#ff9cac', v: '#f07178', ln: '#5f4f80', bar: '#2a1d45' },
    'Gold Chalk': { bg: '#1f0341', fg: '#fffbe8', k: '#fcc005', s: '#5fe3d8', n: '#fb8a80', c: '#9c88c4', f: '#ffd76a', t: '#fcc005', a: '#7fe0d8', p: '#e9dcff', o: '#fcc005', b: '#fb8a80', v: '#c9a0ff', ln: '#6b4f99', bar: '#2c0a55' },
    'Vampire Night': { bg: '#282a36', fg: '#f8f8f2', k: '#ff79c6', s: '#f1fa8c', n: '#bd93f9', c: '#6272a4', f: '#50fa7b', t: '#8be9fd', a: '#50fa7b', p: '#f8f8f2', o: '#ff79c6', b: '#bd93f9', v: '#ffb86c', ln: '#5a5d74', bar: '#21222c' },
    'Atom Dusk': { bg: '#282c34', fg: '#abb2bf', k: '#c678dd', s: '#98c379', n: '#d19a66', c: '#5c6370', f: '#61afef', t: '#e5c07b', a: '#e06c75', p: '#abb2bf', o: '#56b6c2', b: '#d19a66', v: '#e06c75', ln: '#4b5263', bar: '#21252b' },
    'Mono Pro': { bg: '#272822', fg: '#f8f8f2', k: '#f92672', s: '#e6db74', n: '#ae81ff', c: '#75715e', f: '#a6e22e', t: '#66d9ef', a: '#a6e22e', p: '#f8f8f2', o: '#f92672', b: '#ae81ff', v: '#fd971f', ln: '#5c5d55', bar: '#1e1f1a' },
    'Paper': { bg: '#ffffff', fg: '#24292f', k: '#cf222e', s: '#0a3069', n: '#0550ae', c: '#6e7781', f: '#8250df', t: '#953800', a: '#116329', p: '#24292f', o: '#cf222e', b: '#0550ae', v: '#953800', ln: '#a0a8b0', bar: '#f0f2f4' },
    'Sunny Solar': { bg: '#fdf6e3', fg: '#586e75', k: '#859900', s: '#2aa198', n: '#d33682', c: '#93a1a1', f: '#268bd2', t: '#b58900', a: '#cb4b16', p: '#657b83', o: '#859900', b: '#6c71c4', v: '#b58900', ln: '#b9b39c', bar: '#eee8d5' },
  };
  const BGS = { 'Magic': ['#481194', '#02bbb0'], 'Sunset': ['#fb695f', '#fcc005'], 'Ocean': ['#2563eb', '#06b6d4'], 'Candy': ['#ec4899', '#8b5cf6'], 'Mint': ['#10b981', '#a7f3d0'], 'Night': ['#0f172a', '#334155'], 'Paper gray': ['#e5e7eb', '#9ca3af'], 'Solid gold': ['#fcc005', '#fcc005'], 'Transparent': null };
  const CODE_SAMPLE = '// 🪄 Make some magic\nfunction castSpell(name, power = 3) {\n  const sparkles = "✨".repeat(power);\n  return `${sparkles} ${name.toUpperCase()}! ${sparkles}`;\n}\n\nconst spells = ["lumos", "accio", "wingardium"];\nfor (const s of spells) {\n  console.log(castSpell(s, 2));\n}';
  D.codeImageTool = (root, h) => {
    const code = D.editor({ rows: 12 }); code.value = CODE_SAMPLE;
    const lang = h.select([['auto', 'Auto-detect'], ['js', 'JavaScript'], ['ts', 'TypeScript'], ['py', 'Python'], ['html', 'HTML / XML'], ['css', 'CSS'], ['json', 'JSON'], ['sql', 'SQL'], ['sh', 'Bash / shell'], ['plain', 'Plain text']], 'auto');
    const theme = h.select(Object.keys(THEMES), 'Midnight Purple'), bg = h.select(Object.keys(BGS), 'Magic');
    const chrome = h.select([['mac', 'macOS dots'], ['win', 'Windows'], ['none', 'No title bar']], 'mac');
    const title = h.input({ value: 'magic.js', placeholder: 'file name or title' });
    const size = h.range({ min: 11, max: 28, value: 17 }), pad = h.range({ min: 0, max: 120, value: 48 });
    const nums = h.check('Line numbers', true), shadow = h.check('Drop shadow', true);
    const scale = h.select([['1', '1×'], ['2', '2× (sharp)'], ['3', '3× (extra sharp)']], '2');
    const canvas = el('canvas', { style: 'max-width:100%;height:auto;display:block;margin:0 auto;border-radius:8px;background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/18px 18px' });
    const FONT = "ui-monospace, 'SF Mono', 'Cascadia Code', Menlo, Consolas, 'Liberation Mono', 'DejaVu Sans Mono', monospace";
    const draw = () => {
      const T = THEMES[theme.value]; const fs = +size.value; const S = +scale.value; const P = +pad.value;
      const L = lang.value === 'auto' ? D.detectLang(code.value) : lang.value;
      const src = code.value.replace(/\t/g, '  ').replace(/\s+$/, '') || ' ';
      const toks = L === 'plain' ? [{ t: null, v: src }] : D.lex(src, L);
      const lines = [[]];
      for (const t of toks) { const parts = t.v.split('\n'); parts.forEach((p, i) => { if (i) lines.push([]); if (p) lines[lines.length - 1].push({ t: t.t, v: p }); }); }
      const ctx = canvas.getContext('2d'); ctx.font = `${fs}px ${FONT}`;
      const lh = Math.round(fs * 1.6); const inner = Math.round(fs * 1.4);
      const widths = lines.map(l => ctx.measureText(l.map(x => x.v).join('')).width);
      const gut = nums.input.checked ? ctx.measureText(String(lines.length)).width + fs * 1.4 : 0;
      const barH = chrome.value === 'none' ? 0 : Math.round(fs * 2.4);
      const winW = Math.ceil(Math.max(gut + Math.max(...widths) + inner * 2, fs * 16, title.value ? ctx.measureText(title.value).width + fs * 10 : 0));
      const winH = Math.ceil(barH + lines.length * lh + inner * 2 - (barH ? inner * 0.4 : 0));
      const W = winW + P * 2, H = winH + P * 2;
      canvas.width = W * S; canvas.height = H * S;
      ctx.setTransform(S, 0, 0, S, 0, 0); ctx.clearRect(0, 0, W, H);
      const g = BGS[bg.value];
      if (g) { const gr = ctx.createLinearGradient(0, 0, W, H); gr.addColorStop(0, g[0]); gr.addColorStop(1, g[1]); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); }
      const r = Math.round(fs * 0.7);
      const rr = (x, y, w, hh, rad) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, hh, rad); else { ctx.moveTo(x + rad, y); ctx.arcTo(x + w, y, x + w, y + hh, rad); ctx.arcTo(x + w, y + hh, x, y + hh, rad); ctx.arcTo(x, y + hh, x, y, rad); ctx.arcTo(x, y, x + w, y, rad); ctx.closePath(); } };
      ctx.save();
      if (shadow.input.checked && P > 0) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = fs * 2.2; ctx.shadowOffsetY = fs * 0.8; }
      rr(P, P, winW, winH, r); ctx.fillStyle = T.bg; ctx.fill(); ctx.restore();
      if (barH) {
        ctx.save(); rr(P, P, winW, winH, r); ctx.clip(); ctx.fillStyle = T.bar; ctx.fillRect(P, P, winW, barH); ctx.restore();
        ctx.font = `600 ${Math.round(fs * 0.82)}px system-ui, -apple-system, 'Segoe UI', sans-serif`; ctx.fillStyle = T.c; ctx.textBaseline = 'middle';
        if (chrome.value === 'mac') {
          ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { ctx.beginPath(); ctx.arc(P + fs * 1.3 + i * fs * 1.15, P + barH / 2, fs * 0.38, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); });
          ctx.fillStyle = T.c; ctx.textAlign = 'center'; ctx.fillText(title.value, P + winW / 2, P + barH / 2);
        } else {
          ctx.textAlign = 'left'; ctx.fillText(title.value, P + fs * 0.9, P + barH / 2);
          ctx.strokeStyle = T.c; ctx.lineWidth = Math.max(1, fs / 14); const y = P + barH / 2, s = fs * 0.36; let x = P + winW - fs * 1.2;
          ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s); ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.stroke();
          x -= fs * 2.2; ctx.strokeRect(x - s, y - s, s * 2, s * 2); x -= fs * 2.2; ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x + s, y); ctx.stroke();
        }
      }
      ctx.font = `${fs}px ${FONT}`; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      const y0 = P + barH + (barH ? inner * 0.6 : inner) + lh * 0.72;
      lines.forEach((l, i) => {
        const y = y0 + i * lh;
        if (gut) { ctx.fillStyle = T.ln; ctx.textAlign = 'right'; ctx.fillText(String(i + 1), P + inner + gut - fs * 1.1, y); ctx.textAlign = 'left'; }
        let x = P + inner + gut;
        for (const t of l) { ctx.fillStyle = (t.t && T[t.t]) || T.fg; ctx.fillText(t.v, x, y); x += ctx.measureText(t.v).width; }
      });
      info.textContent = `${W * S} × ${H * S} px · ${({ js: 'JavaScript', ts: 'TypeScript', py: 'Python', html: 'HTML', css: 'CSS', json: 'JSON', sql: 'SQL', sh: 'Shell', plain: 'Plain text' })[L] || L}`;
    };
    const info = el('div', { class: 'mm-muted', style: 'text-align:center' });
    const deb = h.debounce(draw, 120);
    root.addEventListener('input', deb); root.addEventListener('change', deb);
    const fname = () => (title.value.trim().replace(/\.[\w]+$/, '').replace(/[^\w-]+/g, '-') || 'code') + '.png';
    root.append(h.grid(h.field('Your code', code), el('div', { class: 'mm-toolbody' },
      h.row(h.field('Language', lang), h.field('Theme', theme), h.field('Background', bg)), h.row(h.field('Window', chrome), h.field('Title', title)),
      h.row(h.field('Font size', size), h.field('Padding', pad)), h.row(nums, shadow, h.field('Export size', scale)))),
      h.row(h.downloadBtn(async () => { draw(); return h.toBlob(canvas); }, fname, '💾 Download PNG'), h.btn('📋 Copy image', async () => { try { draw(); const b = await h.toBlob(canvas); await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); h.toast('Image copied ✨'); } catch { h.toast('Your browser blocked image copying. Use Download instead.', 'err'); } })),
      h.card(canvas, info));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    draw();
  };
})();
