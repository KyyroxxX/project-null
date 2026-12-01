// PROJECT: NULL — Lexer de PHP (subconjunto amplio de PHP 8).
// Produce tokens con línea/columna para errores precisos y resaltado.
import { PhpError } from './errors.js';

export const KEYWORDS = new Set([
  'echo', 'print', 'if', 'else', 'elseif', 'while', 'do', 'for', 'foreach', 'as', 'break', 'continue',
  'function', 'return', 'true', 'false', 'null', 'and', 'or', 'xor', 'switch', 'case', 'default',
  'class', 'new', 'extends', 'public', 'private', 'protected', 'static', 'const', 'self', 'parent',
  'instanceof', 'abstract', 'interface', 'implements', 'match', 'fn', 'global', 'readonly', 'final',
  'array', 'isset', 'unset', 'empty', 'clone', 'throw', 'try', 'catch', 'finally',
]);

const PUNCT = [
  '<=>', '**=', '...', '??=', '===', '!==', '<<=', '>>=',
  '==', '!=', '<>', '<=', '>=', '&&', '||', '++', '--', '+=', '-=', '*=', '/=', '.=', '%=', '->', '=>', '::', '??', '**', '?->', '<<', '>>',
  '+', '-', '*', '/', '%', '=', '<', '>', '!', '.', ',', ';', '(', ')', '[', ']', '{', '}', '?', ':', '&', '|', '^', '~', '@',
].sort((a, b) => b.length - a.length);

export function tokenize(src) {
  const tokens = [];
  let i = 0, line = 1, col = 1;
  // Prefijo y sufijo de PHP opcionales
  const open = src.match(/^\s*<\?php\b/);
  if (open) { advance(open[0].length); }

  function advance(n) {
    for (let k = 0; k < n; k++) {
      if (src[i] === '\n') { line++; col = 1; } else col++;
      i++;
    }
  }
  function push(type, value, start, sl, sc, extra) {
    tokens.push({ type, value, start, end: i, line: sl, col: sc, ...extra });
  }

  while (i < src.length) {
    const c = src[i];
    const sl = line, sc = col, start = i;
    if (c === ' ' || c === '\t' || c === '\r' || c === '\n') { advance(1); continue; }
    if (src.startsWith('?>', i)) { advance(2); // fin de PHP: ignoramos el resto salvo espacios
      continue; }
    // Comentarios
    if (c === '#' || src.startsWith('//', i)) {
      while (i < src.length && src[i] !== '\n') advance(1);
      push('comment', src.slice(start, i), start, sl, sc);
      continue;
    }
    if (src.startsWith('/*', i)) {
      const endIdx = src.indexOf('*/', i + 2);
      if (endIdx < 0) throw new PhpError('parse', 'Unterminated comment starting line ' + sl, sl, 'unterminated_comment');
      advance(endIdx + 2 - i);
      push('comment', src.slice(start, i), start, sl, sc);
      continue;
    }
    // Variables
    if (c === '$') {
      const m = /^\$([A-Za-z_\x80-￿][A-Za-z0-9_\x80-￿]*)/.exec(src.slice(i));
      if (!m) throw new PhpError('parse', "syntax error, unexpected token \"$\"", sl, 'bad_dollar');
      advance(m[0].length);
      push('var', m[1], start, sl, sc);
      continue;
    }
    // Números
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      const m = /^(0x[0-9a-fA-F_]+|0b[01_]+|(?:[0-9][0-9_]*)?\.?[0-9_]*(?:[eE][+-]?[0-9]+)?)/.exec(src.slice(i));
      let raw = m[0];
      advance(raw.length);
      const clean = raw.replace(/_/g, '');
      let value, isFloat = false;
      if (/^0x/i.test(clean)) value = parseInt(clean, 16);
      else if (/^0b/i.test(clean)) value = parseInt(clean.slice(2), 2);
      else { value = Number(clean); isFloat = /[.eE]/.test(clean); }
      push('num', value, start, sl, sc, { isFloat, raw });
      continue;
    }
    // Identificadores y palabras clave
    if (/[A-Za-z_\x80-￿]/.test(c)) {
      const m = /^[A-Za-z_\x80-￿][A-Za-z0-9_\x80-￿]*/.exec(src.slice(i));
      advance(m[0].length);
      const lower = m[0].toLowerCase();
      if (KEYWORDS.has(lower)) push('kw', lower, start, sl, sc, { raw: m[0] });
      else push('id', m[0], start, sl, sc);
      continue;
    }
    // Cadenas con comillas simples
    if (c === "'") {
      advance(1);
      let out = '';
      while (true) {
        if (i >= src.length) throw new PhpError('parse', 'syntax error, unexpected end of file (cadena sin cerrar)', sl, 'unterminated_string');
        const ch = src[i];
        if (ch === '\\' && (src[i + 1] === "'" || src[i + 1] === '\\')) { out += src[i + 1]; advance(2); continue; }
        if (ch === "'") { advance(1); break; }
        out += ch; advance(1);
      }
      push('str', out, start, sl, sc);
      continue;
    }
    // Cadenas con comillas dobles (con interpolación)
    if (c === '"') {
      advance(1);
      const parts = []; let buf = '';
      const flush = () => { if (buf) { parts.push(buf); buf = ''; } };
      while (true) {
        if (i >= src.length) throw new PhpError('parse', 'syntax error, unexpected end of file (cadena sin cerrar)', sl, 'unterminated_string');
        const ch = src[i];
        if (ch === '"') { advance(1); break; }
        if (ch === '\\') {
          const n = src[i + 1];
          const map = { n: '\n', t: '\t', r: '\r', '\\': '\\', '"': '"', $: '$', '0': '\0', e: '\x1b', v: '\v', f: '\f' };
          if (n in map) { buf += map[n]; advance(2); continue; }
          buf += ch; advance(1); continue;
        }
        if (ch === '$' && /[A-Za-z_]/.test(src[i + 1] || '')) {
          flush();
          const m = /^\$([A-Za-z_][A-Za-z0-9_]*)/.exec(src.slice(i));
          advance(m[0].length);
          let part = { kind: 'var', name: m[1], line };
          // $arr[0] / $arr[clave] / $obj->prop simples
          if (src[i] === '[') {
            const mm = /^\[(-?[0-9]+|[A-Za-z_][A-Za-z0-9_]*|\$[A-Za-z_][A-Za-z0-9_]*|'[^']*')\]/.exec(src.slice(i));
            if (mm) {
              advance(mm[0].length);
              let k = mm[1];
              if (/^-?[0-9]+$/.test(k)) part.index = { kind: 'num', value: Number(k) };
              else if (k[0] === '$') part.index = { kind: 'var', name: k.slice(1) };
              else if (k[0] === "'") part.index = { kind: 'str', value: k.slice(1, -1) };
              else part.index = { kind: 'str', value: k };
            }
          } else if (src.startsWith('->', i) && /[A-Za-z_]/.test(src[i + 2] || '')) {
            const mm = /^->([A-Za-z_][A-Za-z0-9_]*)/.exec(src.slice(i));
            advance(mm[0].length);
            part.prop = mm[1];
          }
          parts.push(part);
          continue;
        }
        if (ch === '{' && src[i + 1] === '$') {
          flush();
          // {$expr} — buscamos la llave de cierre emparejada
          let depth = 0, j = i;
          for (; j < src.length; j++) {
            if (src[j] === '{') depth++;
            else if (src[j] === '}') { depth--; if (depth === 0) break; }
          }
          const inner = src.slice(i + 1, j);
          const innerLine = line;
          advance(j + 1 - i);
          parts.push({ kind: 'expr', code: inner, line: innerLine });
          continue;
        }
        buf += ch; advance(1);
      }
      flush();
      push('istr', parts, start, sl, sc);
      continue;
    }
    // Heredoc / nowdoc (básico)
    if (src.startsWith('<<<', i)) {
      const m = /^<<<\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\1\r?\n/.exec(src.slice(i));
      if (m) {
        const label = m[2]; const nowdoc = m[1] === "'";
        advance(m[0].length);
        const re = new RegExp('^([ \\t]*)' + label + '\\b', 'm');
        const rest = src.slice(i);
        const em = re.exec(rest);
        if (!em) throw new PhpError('parse', 'syntax error, heredoc sin cerrar', sl, 'unterminated_string');
        let body = rest.slice(0, em.index).replace(/\r?\n$/, '');
        const indent = em[1];
        if (indent) body = body.split('\n').map(l => l.startsWith(indent) ? l.slice(indent.length) : l).join('\n');
        advance(em.index + em[0].length);
        if (nowdoc) push('str', body, start, sl, sc);
        else {
          // Reutilizamos el lexer de comillas dobles
          const sub = tokenize('"' + body.replace(/"/g, '\\"') + '"');
          push('istr', sub[0].value, start, sl, sc);
        }
        continue;
      }
    }
    // Puntuación
    let matched = null;
    for (const p of PUNCT) if (src.startsWith(p, i)) { matched = p; break; }
    if (matched) {
      // Casts: (int) (string) ...
      if (matched === '(') {
        const cm = /^\(\s*(int|integer|float|double|string|bool|boolean|array|object)\s*\)/i.exec(src.slice(i));
        if (cm) { advance(cm[0].length); push('cast', cm[1].toLowerCase(), start, sl, sc); continue; }
      }
      advance(matched.length);
      push('p', matched, start, sl, sc);
      continue;
    }
    throw new PhpError('parse', `syntax error, unexpected character "${c}"`, sl, 'bad_char', { char: c });
  }
  tokens.push({ type: 'eof', value: null, start: i, end: i, line, col });
  return tokens;
}
