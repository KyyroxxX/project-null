// Funciones nativas de PHP disponibles en el sandbox.
import { PArray, PObject, PClosure, copyVal, typeName, formatFloat, isNumericStr, leadingNumeric, toBool } from './values.js';
import { PhpError } from './errors.js';

export function toStr(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'boolean') return v ? '1' : '';
  if (typeof v === 'number') return formatFloat(v);
  if (typeof v === 'string') return v;
  if (v instanceof PArray) return 'Array';
  if (v instanceof PClosure) return 'Closure';
  if (v instanceof PObject) return v.cls.name;
  return String(v);
}
const num = (v) => typeof v === 'number' ? v : typeof v === 'boolean' ? +v : v === null ? 0 : typeof v === 'string' ? (leadingNumeric(v) ?? 0) : 0;
const int = (v) => Math.trunc(num(v));
const arr = (v, name, line) => {
  if (!(v instanceof PArray)) throw new PhpError('fatal', `${name}(): Argument #1 ($array) must be of type array, ${typeName(v)} given`, line, 'type_error', { hint: `${name}() necesita un array como primer argumento.` });
  return v;
};
const str = (v) => toStr(v);

export const CONSTANTS = {
  PHP_EOL: '\n', PHP_INT_MAX: Number.MAX_SAFE_INTEGER, PHP_INT_MIN: Number.MIN_SAFE_INTEGER, PHP_FLOAT_EPSILON: Number.EPSILON,
  M_PI: Math.PI, M_E: Math.E, PHP_VERSION: '8.3.0-null', SORT_REGULAR: 0, SORT_NUMERIC: 1, SORT_STRING: 2,
  JSON_PRETTY_PRINT: 128, JSON_UNESCAPED_UNICODE: 256, JSON_UNESCAPED_SLASHES: 64, COUNT_RECURSIVE: 1, ARRAY_FILTER_USE_KEY: 2, ARRAY_FILTER_USE_BOTH: 1,
  STR_PAD_RIGHT: 1, STR_PAD_LEFT: 0, STR_PAD_BOTH: 2, E_ALL: 32767, PHP_ROUND_HALF_UP: 1,
};

function call(rt, cb, args, line) { return rt.callValue(cb, args, line); }

function cmpForSort(a, b, rt) {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'string' && typeof b === 'string' && !(isNumericStr(a) && isNumericStr(b))) return a < b ? -1 : a > b ? 1 : 0;
  return num(a) - num(b);
}

function printR(v, indent = 0) {
  if (v instanceof PArray || v instanceof PObject) {
    const pad = ' '.repeat(indent);
    const head = v instanceof PArray ? 'Array' : `${v.cls.name} Object`;
    const entries = v instanceof PArray ? v.entries() : [...v.props.entries()];
    let s = `${head}\n${pad}(\n`;
    for (const [k, x] of entries) s += `${pad}    [${k}] => ${printR(x, indent + 8)}\n`;
    s += `${pad})\n`;
    return s;
  }
  return toStr(v);
}
function varDump(v, indent = 0) {
  const pad = ' '.repeat(indent);
  if (v === null || v === undefined) return pad + 'NULL\n';
  if (typeof v === 'boolean') return `${pad}bool(${v})\n`;
  if (typeof v === 'number') return Number.isInteger(v) ? `${pad}int(${v})\n` : `${pad}float(${formatFloat(v)})\n`;
  if (typeof v === 'string') return `${pad}string(${new TextEncoder().encode(v).length}) "${v}"\n`;
  if (v instanceof PArray) {
    let s = `${pad}array(${v.size}) {\n`;
    for (const [k, x] of v.entries()) s += `${pad}  [${typeof k === 'string' ? `"${k}"` : k}]=>\n${varDump(x, indent + 2)}`;
    return s + `${pad}}\n`;
  }
  if (v instanceof PObject) {
    let s = `${pad}object(${v.cls.name})#${v.id} (${v.props.size}) {\n`;
    for (const [k, x] of v.props) s += `${pad}  ["${k}"]=>\n${varDump(x, indent + 2)}`;
    return s + `${pad}}\n`;
  }
  return pad + 'object(Closure)\n';
}
function varExport(v, indent = 0) {
  const pad = ' '.repeat(indent);
  if (v === null) return 'NULL';
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (typeof v === 'number') return formatFloat(v);
  if (typeof v === 'string') return `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  if (v instanceof PArray) {
    let s = 'array (\n';
    for (const [k, x] of v.entries()) s += `${pad}  ${typeof k === 'string' ? `'${k}'` : k} => ${x instanceof PArray ? '\n' + pad + '  ' : ''}${varExport(x, indent + 2)},\n`;
    return s + pad + ')';
  }
  return '\\' + v.cls.name + '::__set_state(array())';
}
function jsonEncode(v, pretty, depth = 0) {
  const ind = (d) => pretty ? '\n' + '    '.repeat(d) : '';
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (typeof v === 'number') return Number.isFinite(v) ? (Number.isInteger(v) ? String(v) : String(v)) : '0';
  if (typeof v === 'string') return JSON.stringify(v).replace(/\//g, '\\/');
  if (v instanceof PArray) {
    if (v.isList()) {
      if (!v.size) return '[]';
      return '[' + v.values().map(x => ind(depth + 1) + jsonEncode(x, pretty, depth + 1)).join(',') + ind(depth) + ']';
    }
    return '{' + v.entries().map(([k, x]) => ind(depth + 1) + JSON.stringify(String(k)) + (pretty ? ': ' : ':') + jsonEncode(x, pretty, depth + 1)).join(',') + ind(depth) + '}';
  }
  if (v instanceof PObject) {
    if (!v.props.size) return '{}';
    return '{' + [...v.props.entries()].map(([k, x]) => ind(depth + 1) + JSON.stringify(k) + (pretty ? ': ' : ':') + jsonEncode(x, pretty, depth + 1)).join(',') + ind(depth) + '}';
  }
  return 'null';
}
function jsonToPhp(x, assoc, rt) {
  if (Array.isArray(x)) return PArray.from(x.map(e => jsonToPhp(e, assoc, rt)));
  if (x && typeof x === 'object') {
    if (assoc) return PArray.fromEntries(Object.entries(x).map(([k, e]) => [k, jsonToPhp(e, assoc, rt)]));
    const o = new PObject(rt.classes.get('stdclass'));
    for (const [k, e] of Object.entries(x)) o.props.set(k, jsonToPhp(e, assoc, rt));
    return o;
  }
  return x;
}
function sprintf(fmt, args) {
  let i = 0;
  return fmt.replace(/%(?:(\d+)\$)?((?:[-+ 0]|'.)*)([1-9]\d*)?(?:\.(\d+))?([bcdeEfFgGosuxX%])/g, (m, argnum, flagsStr, width, prec, conv) => {
    if (conv === '%') return '%';
    const left = flagsStr.includes('-');
    const plus = flagsStr.includes('+');
    let padChar = ' ';
    const pc = /'(.)/.exec(flagsStr); if (pc) padChar = pc[1]; else if (flagsStr.includes('0')) padChar = '0';
    const v = argnum ? args[Number(argnum) - 1] : args[i++];
    let s;
    switch (conv) {
      case 'd': case 'u': { const n = int(v); s = (plus && n >= 0 ? '+' : '') + String(n); break; }
      case 'f': case 'F': s = num(v).toFixed(prec === undefined ? 6 : Number(prec)); if (plus && num(v) >= 0) s = '+' + s; break;
      case 'e': case 'E': s = num(v).toExponential(prec === undefined ? 6 : Number(prec)).replace('e', conv === 'E' ? 'E' : 'e'); break;
      case 'g': case 'G': s = String(Number(num(v).toPrecision(prec ? Number(prec) : 6))); break;
      case 's': s = toStr(v); if (prec !== undefined) s = s.slice(0, Number(prec)); break;
      case 'x': s = int(v).toString(16); break;
      case 'X': s = int(v).toString(16).toUpperCase(); break;
      case 'o': s = int(v).toString(8); break;
      case 'b': s = int(v).toString(2); break;
      case 'c': s = String.fromCharCode(int(v)); break;
    }
    if (width && s.length < Number(width)) {
      const fill = padChar.repeat(Number(width) - s.length);
      s = left ? s + (padChar === '0' ? ' '.repeat(fill.length) : fill) : (padChar === '0' && /^[+-]/.test(s) ? s[0] + fill + s.slice(1) : fill + s);
    }
    return s;
  });
}
function ucwords(s, delims = ' \t\r\n\f\v') {
  let out = '', up = true;
  for (const ch of s) { out += up ? ch.toUpperCase() : ch; up = delims.includes(ch); }
  return out;
}
function mkFn(min, max, fn, extra = {}) { return { min, max, fn, ...extra }; }

export const BUILTINS = {
  // ── salida y depuración
  print_r: mkFn(1, 2, ([v, ret], rt) => { const s = printR(v); if (toBool(ret)) return s; rt.write(s); return true; }),
  var_dump: mkFn(1, Infinity, (args, rt) => { for (const v of args) rt.write(varDump(v)); return null; }),
  var_export: mkFn(1, 2, ([v, ret], rt) => { const s = varExport(v); if (toBool(ret)) return s; rt.write(s); return null; }),
  printf: mkFn(1, Infinity, ([f, ...a], rt) => { const s = sprintf(str(f), a); rt.write(s); return s.length; }),
  sprintf: mkFn(1, Infinity, ([f, ...a]) => sprintf(str(f), a)),
  number_format: mkFn(1, 4, ([n, d = 0, dp = '.', ts = ',']) => {
    const fixed = Math.abs(num(n)).toFixed(int(d));
    let [ip, fp] = fixed.split('.');
    ip = ip.replace(/\B(?=(\d{3})+(?!\d))/g, str(ts));
    return (num(n) < 0 && Number(fixed) !== 0 ? '-' : '') + ip + (fp ? str(dp) + fp : '');
  }),
  // ── tipos
  gettype: mkFn(1, 1, ([v]) => { const t = typeName(v); return { int: 'integer', float: 'double', bool: 'boolean', null: 'NULL', string: 'string', array: 'array' }[t] || 'object'; }),
  get_debug_type: mkFn(1, 1, ([v]) => typeName(v)),
  is_int: mkFn(1, 1, ([v]) => typeof v === 'number' && Number.isInteger(v)),
  is_integer: mkFn(1, 1, ([v]) => typeof v === 'number' && Number.isInteger(v)),
  is_float: mkFn(1, 1, ([v]) => typeof v === 'number' && !Number.isInteger(v)),
  is_string: mkFn(1, 1, ([v]) => typeof v === 'string'),
  is_bool: mkFn(1, 1, ([v]) => typeof v === 'boolean'),
  is_array: mkFn(1, 1, ([v]) => v instanceof PArray),
  is_null: mkFn(1, 1, ([v]) => v === null || v === undefined),
  is_numeric: mkFn(1, 1, ([v]) => typeof v === 'number' || isNumericStr(v)),
  is_object: mkFn(1, 1, ([v]) => v instanceof PObject || v instanceof PClosure),
  is_callable: mkFn(1, 1, ([v], rt) => v instanceof PClosure || (typeof v === 'string' && (rt.functions.has(v.toLowerCase()) || !!BUILTINS[v.toLowerCase()]))),
  intval: mkFn(1, 2, ([v, base]) => base && typeof v === 'string' ? (parseInt(v, int(base)) || 0) : int(v)),
  floatval: mkFn(1, 1, ([v]) => num(v)),
  strval: mkFn(1, 1, ([v], rt, line) => rt.toStr(v, line)),
  boolval: mkFn(1, 1, ([v]) => toBool(v)),
  settype: mkFn(2, 2, () => true),
  // ── matemáticas
  abs: mkFn(1, 1, ([v]) => Math.abs(num(v))),
  max: mkFn(1, Infinity, (a) => { const l = a.length === 1 && a[0] instanceof PArray ? a[0].values() : a; return l.reduce((m, x) => cmpForSort(x, m) > 0 ? x : m); }),
  min: mkFn(1, Infinity, (a) => { const l = a.length === 1 && a[0] instanceof PArray ? a[0].values() : a; return l.reduce((m, x) => cmpForSort(x, m) < 0 ? x : m); }),
  round: mkFn(1, 2, ([v, p = 0]) => { const f = 10 ** int(p); const x = num(v) * f; return Math.sign(x) * Math.round(Math.abs(x) + 1e-9) / f; }),
  floor: mkFn(1, 1, ([v]) => Math.floor(num(v))),
  ceil: mkFn(1, 1, ([v]) => Math.ceil(num(v))),
  sqrt: mkFn(1, 1, ([v]) => Math.sqrt(num(v))),
  pow: mkFn(2, 2, ([a, b]) => num(a) ** num(b)),
  intdiv: mkFn(2, 2, ([a, b], rt, line) => { if (int(b) === 0) throw rt.throwObj('DivisionByZeroError', 'Division by zero', line); return Math.trunc(int(a) / int(b)); }),
  fmod: mkFn(2, 2, ([a, b]) => num(a) % num(b)),
  pi: mkFn(0, 0, () => Math.PI),
  rand: mkFn(0, 2, ([a, b], rt) => { const lo = a === undefined ? 0 : int(a), hi = b === undefined ? 2147483647 : int(b); return lo + Math.floor(rt.rand() * (hi - lo + 1)); }),
  mt_rand: mkFn(0, 2, ([a, b], rt) => { const lo = a === undefined ? 0 : int(a), hi = b === undefined ? 2147483647 : int(b); return lo + Math.floor(rt.rand() * (hi - lo + 1)); }),
  random_int: mkFn(2, 2, ([a, b], rt) => int(a) + Math.floor(rt.rand() * (int(b) - int(a) + 1))),
  sin: mkFn(1, 1, ([v]) => Math.sin(num(v))), cos: mkFn(1, 1, ([v]) => Math.cos(num(v))), log: mkFn(1, 2, ([v, b]) => b === undefined ? Math.log(num(v)) : Math.log(num(v)) / Math.log(num(b))),
  array_sum: mkFn(1, 1, ([a], rt, l) => arr(a, 'array_sum', l).values().reduce((s, x) => s + num(x), 0)),
  array_product: mkFn(1, 1, ([a], rt, l) => arr(a, 'array_product', l).values().reduce((s, x) => s * num(x), 1)),
  // ── cadenas
  strlen: mkFn(1, 1, ([s]) => new TextEncoder().encode(str(s)).length),
  mb_strlen: mkFn(1, 2, ([s]) => [...str(s)].length),
  strtoupper: mkFn(1, 1, ([s]) => str(s).toUpperCase()),
  strtolower: mkFn(1, 1, ([s]) => str(s).toLowerCase()),
  mb_strtoupper: mkFn(1, 2, ([s]) => str(s).toUpperCase()),
  mb_strtolower: mkFn(1, 2, ([s]) => str(s).toLowerCase()),
  ucfirst: mkFn(1, 1, ([s]) => { s = str(s); return s.charAt(0).toUpperCase() + s.slice(1); }),
  lcfirst: mkFn(1, 1, ([s]) => { s = str(s); return s.charAt(0).toLowerCase() + s.slice(1); }),
  ucwords: mkFn(1, 2, ([s, d]) => ucwords(str(s), d === undefined ? undefined : str(d))),
  str_repeat: mkFn(2, 2, ([s, n], rt, line) => { if (int(n) < 0) throw rt.throwObj('ValueError', 'str_repeat(): Argument #2 ($times) must be greater than or equal to 0', line); return str(s).repeat(int(n)); }),
  strrev: mkFn(1, 1, ([s]) => str(s).split('').reverse().join('')),
  trim: mkFn(1, 2, ([s, c]) => c === undefined ? str(s).replace(/^[\s\0\x0B]+|[\s\0\x0B]+$/g, '') : trimChars(str(s), str(c), 3)),
  ltrim: mkFn(1, 2, ([s, c]) => c === undefined ? str(s).replace(/^[\s\0\x0B]+/, '') : trimChars(str(s), str(c), 1)),
  rtrim: mkFn(1, 2, ([s, c]) => c === undefined ? str(s).replace(/[\s\0\x0B]+$/, '') : trimChars(str(s), str(c), 2)),
  str_pad: mkFn(2, 4, ([s, len, p = ' ', type = 1]) => {
    s = str(s); len = int(len); p = str(p); const n = len - s.length; if (n <= 0 || !p) return s;
    const mk = (k) => p.repeat(Math.ceil(k / p.length)).slice(0, k);
    if (int(type) === 0) return mk(n) + s; if (int(type) === 2) return mk(Math.floor(n / 2)) + s + mk(Math.ceil(n / 2)); return s + mk(n);
  }),
  substr: mkFn(2, 3, ([s, start, len]) => {
    s = str(s); let st = int(start); if (st < 0) st = Math.max(0, s.length + st);
    if (len === undefined || len === null) return s.slice(st);
    let l = int(len); if (l < 0) return s.slice(st, Math.max(st, s.length + l)); return s.substr(st, l);
  }),
  mb_substr: mkFn(2, 4, ([s, start, len]) => { const c = [...str(s)]; let st = int(start); if (st < 0) st = Math.max(0, c.length + st); const e = len === undefined || len === null ? c.length : (int(len) < 0 ? c.length + int(len) : st + int(len)); return c.slice(st, e).join(''); }),
  strpos: mkFn(2, 3, ([h, n, o = 0]) => { const i = str(h).indexOf(str(n), int(o)); return i < 0 ? false : i; }),
  stripos: mkFn(2, 3, ([h, n, o = 0]) => { const i = str(h).toLowerCase().indexOf(str(n).toLowerCase(), int(o)); return i < 0 ? false : i; }),
  strrpos: mkFn(2, 2, ([h, n]) => { const i = str(h).lastIndexOf(str(n)); return i < 0 ? false : i; }),
  str_contains: mkFn(2, 2, ([h, n]) => str(h).includes(str(n))),
  str_starts_with: mkFn(2, 2, ([h, n]) => str(h).startsWith(str(n))),
  str_ends_with: mkFn(2, 2, ([h, n]) => str(h).endsWith(str(n))),
  str_replace: mkFn(3, 3, ([se, re, sub]) => {
    const searches = se instanceof PArray ? se.values().map(str) : [str(se)];
    const reps = re instanceof PArray ? re.values().map(str) : null;
    const apply = (s) => { searches.forEach((x, i) => { if (x !== '') s = s.split(x).join(reps ? (reps[i] ?? '') : str(re)); }); return s; };
    if (sub instanceof PArray) return PArray.fromEntries(sub.entries().map(([k, v]) => [k, apply(str(v))]));
    return apply(str(sub));
  }),
  str_ireplace: mkFn(3, 3, ([se, re, sub]) => str(sub).replace(new RegExp(str(se).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), str(re))),
  substr_count: mkFn(2, 2, ([h, n]) => str(n) === '' ? 0 : str(h).split(str(n)).length - 1),
  str_split: mkFn(1, 2, ([s, n = 1]) => { s = str(s); const out = []; for (let i = 0; i < s.length; i += int(n)) out.push(s.slice(i, i + int(n))); return PArray.from(out.length ? out : ['']); }),
  str_word_count: mkFn(1, 1, ([s]) => (str(s).match(/[A-Za-zÀ-ÿ'-]+/g) || []).length),
  wordwrap: mkFn(1, 4, ([s, w = 75, br = '\n', cut = false]) => { const words = str(s).split(' '); const lines = []; let cur = ''; for (const wd of words) { if ((cur + (cur ? ' ' : '') + wd).length > int(w) && cur) { lines.push(cur); cur = wd; } else cur += (cur ? ' ' : '') + wd; } lines.push(cur); return lines.join(str(br)); }),
  nl2br: mkFn(1, 1, ([s]) => str(s).replace(/\n/g, '<br />\n')),
  htmlspecialchars: mkFn(1, 4, ([s]) => str(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;')),
  strip_tags: mkFn(1, 2, ([s]) => str(s).replace(/<[^>]*>/g, '')),
  addslashes: mkFn(1, 1, ([s]) => str(s).replace(/([\\'"])/g, '\\$1')),
  strcmp: mkFn(2, 2, ([a, b]) => { a = str(a); b = str(b); return a < b ? -1 : a > b ? 1 : 0; }),
  strcasecmp: mkFn(2, 2, ([a, b]) => { a = str(a).toLowerCase(); b = str(b).toLowerCase(); return a < b ? -1 : a > b ? 1 : 0; }),
  strncmp: mkFn(3, 3, ([a, b, n]) => { a = str(a).slice(0, int(n)); b = str(b).slice(0, int(n)); return a < b ? -1 : a > b ? 1 : 0; }),
  str_word: mkFn(0, 0, () => null),
  ord: mkFn(1, 1, ([s]) => str(s).charCodeAt(0) || 0),
  chr: mkFn(1, 1, ([n]) => String.fromCharCode(((int(n) % 256) + 256) % 256)),
  implode: mkFn(1, 2, ([a, b], rt, line) => { let sep = a, list = b; if (a instanceof PArray) { list = a; sep = b ?? ''; } return arr(list, 'implode', line).values().map(v => rt.toStr(v, line)).join(str(sep)); }),
  join: mkFn(1, 2, (args, rt, line) => BUILTINS.implode.fn(args, rt, line)),
  explode: mkFn(2, 3, ([d, s, lim], rt, line) => {
    d = str(d); s = str(s);
    if (d === '') throw rt.throwObj('ValueError', 'explode(): Argument #1 ($separator) cannot be empty', line);
    let parts = s.split(d);
    if (lim !== undefined) { const l = int(lim); if (l > 0 && parts.length > l) parts = [...parts.slice(0, l - 1), parts.slice(l - 1).join(d)]; else if (l < 0) parts = parts.slice(0, l); }
    return PArray.from(parts);
  }),
  md5: mkFn(1, 1, ([s]) => fakeHash(str(s), 32)),
  sha1: mkFn(1, 1, ([s]) => fakeHash(str(s), 40)),
  password_hash: mkFn(2, 3, ([s]) => '$2y$10$' + fakeHash(str(s), 53)),
  password_verify: mkFn(2, 2, ([s, h]) => '$2y$10$' + fakeHash(str(s), 53) === str(h)),
  hash: mkFn(2, 2, ([a, s]) => fakeHash(str(a) + ':' + str(s), 64)),
  preg_match: mkFn(2, 3, ([p, s, m], rt) => { const re = pregToJs(str(p)); const r = re.exec(str(s)); if (r && m instanceof PArray) { m.map.clear(); m.nextIndex = 0; r.forEach(x => m.push(x ?? '')); } return r ? 1 : 0; }, { byRef: 2 }),
  preg_match_all: mkFn(2, 3, ([p, s]) => { const re = pregToJs(str(p), 'g'); return (str(s).match(re) || []).length; }),
  preg_replace: mkFn(3, 3, ([p, r, s]) => str(s).replace(pregToJs(str(p), 'g'), str(r).replace(/\$(\d)/g, '$$$1').replace(/\\(\d)/g, '$$$1'))),
  preg_split: mkFn(2, 3, ([p, s]) => PArray.from(str(s).split(pregToJs(str(p))))),
  preg_quote: mkFn(1, 2, ([s]) => str(s).replace(/[.\\+*?[^\]$(){}=!<>|:\-#/]/g, '\\$&')),
  json_encode: mkFn(1, 3, ([v, f = 0]) => jsonEncode(v, (int(f) & 128) !== 0)),
  json_decode: mkFn(1, 4, ([s, assoc = false], rt) => { try { return jsonToPhp(JSON.parse(str(s)), toBool(assoc), rt); } catch { return null; } }),
  // ── arrays
  count: mkFn(1, 2, ([a], rt, line) => { if (a instanceof PObject) { const m = rt.findMethod(a.cls, 'count'); if (m) return rt.callMethod(a, m, [], line); } return arr(a, 'count', line).size; }),
  sizeof: mkFn(1, 1, ([a], rt, line) => arr(a, 'sizeof', line).size),
  array_push: mkFn(1, Infinity, ([a, ...vs], rt, line) => { arr(a, 'array_push', line); for (const v of vs) a.push(copyVal(v)); return a.size; }, { byRef: 0 }),
  array_pop: mkFn(1, 1, ([a], rt, line) => { arr(a, 'array_pop', line); const ks = a.keys(); if (!ks.length) return null; const k = ks[ks.length - 1]; const v = a.get(k); a.delete(k); a.nextIndex = 0; for (const kk of a.keys()) if (typeof kk === 'number' && kk >= a.nextIndex) a.nextIndex = kk + 1; return v; }, { byRef: 0 }),
  array_shift: mkFn(1, 1, ([a], rt, line) => { arr(a, 'array_shift', line); const ks = a.keys(); if (!ks.length) return null; const v = a.get(ks[0]); a.delete(ks[0]); const ents = a.entries(); a.map.clear(); a.nextIndex = 0; for (const [k, x] of ents) { if (typeof k === 'number') a.push(x); else a.set(k, x); } return v; }, { byRef: 0 }),
  array_unshift: mkFn(2, Infinity, ([a, ...vs], rt, line) => { arr(a, 'array_unshift', line); const ents = a.entries(); a.map.clear(); a.nextIndex = 0; for (const v of vs) a.push(v); for (const [k, x] of ents) { if (typeof k === 'number') a.push(x); else a.set(k, x); } return a.size; }, { byRef: 0 }),
  array_keys: mkFn(1, 2, ([a, search], rt, line) => PArray.from(arr(a, 'array_keys', line).entries().filter(([, v]) => search === undefined || v === search).map(([k]) => k))),
  array_values: mkFn(1, 1, ([a], rt, line) => PArray.from(arr(a, 'array_values', line).values().map(copyVal))),
  array_merge: mkFn(0, Infinity, (as, rt, line) => { const r = new PArray(); for (const a of as) { arr(a, 'array_merge', line); for (const [k, v] of a.entries()) { if (typeof k === 'number') r.push(copyVal(v)); else r.set(k, copyVal(v)); } } return r; }),
  array_combine: mkFn(2, 2, ([k, v]) => { const ks = k.values(), vs = v.values(); return PArray.fromEntries(ks.map((x, i) => [x, vs[i]])); }),
  array_flip: mkFn(1, 1, ([a]) => PArray.fromEntries(a.entries().map(([k, v]) => [v, k]))),
  array_reverse: mkFn(1, 2, ([a, pk = false]) => { const r = new PArray(); for (const [k, v] of a.entries().reverse()) { if (typeof k === 'number' && !toBool(pk)) r.push(copyVal(v)); else r.set(k, copyVal(v)); } return r; }),
  array_slice: mkFn(2, 4, ([a, off, len, pk = false], rt, line) => {
    const ents = arr(a, 'array_slice', line).entries(); let o = int(off); if (o < 0) o = Math.max(0, ents.length + o);
    let e = len === undefined || len === null ? ents.length : (int(len) < 0 ? ents.length + int(len) : o + int(len));
    const r = new PArray(); for (const [k, v] of ents.slice(o, e)) { if (typeof k === 'number' && !toBool(pk)) r.push(copyVal(v)); else r.set(k, copyVal(v)); } return r;
  }),
  array_splice: mkFn(2, 4, ([a, off, len, rep], rt, line) => {
    arr(a, 'array_splice', line); const vals = a.entries(); let o = int(off); if (o < 0) o = Math.max(0, vals.length + o);
    const l = len === undefined || len === null ? vals.length - o : (int(len) < 0 ? vals.length + int(len) - o : int(len));
    const removed = vals.splice(o, l, ...(rep === undefined ? [] : (rep instanceof PArray ? rep.values() : [rep]).map(v => [0, v])));
    a.map.clear(); a.nextIndex = 0; for (const [k, v] of vals) { if (typeof k === 'number') a.push(v); else a.set(k, v); }
    return PArray.from(removed.map(([, v]) => v));
  }, { byRef: 0 }),
  in_array: mkFn(2, 3, ([n, a, strict = false], rt, line) => arr(a, 'in_array', line, 2).values().some(v => toBool(strict) ? v === n : looseEqLite(v, n))),
  array_search: mkFn(2, 3, ([n, a, strict = false]) => { for (const [k, v] of a.entries()) if (toBool(strict) ? v === n : looseEqLite(v, n)) return k; return false; }),
  array_key_exists: mkFn(2, 2, ([k, a]) => a instanceof PArray ? a.has(k) : false),
  key_exists: mkFn(2, 2, ([k, a]) => a.has(k)),
  array_key_first: mkFn(1, 1, ([a]) => a.size ? a.keys()[0] : null),
  array_key_last: mkFn(1, 1, ([a]) => a.size ? a.keys()[a.size - 1] : null),
  array_unique: mkFn(1, 2, ([a]) => { const seen = []; const r = new PArray(); for (const [k, v] of a.entries()) { if (!seen.some(s => toStr(s) === toStr(v))) { seen.push(v); r.set(k, v); } } return r; }),
  array_count_values: mkFn(1, 1, ([a]) => { const r = new PArray(); for (const v of a.values()) r.set(v, (r.get(v) ?? 0) + 1); return r; }),
  array_fill: mkFn(3, 3, ([s, n, v]) => { const r = new PArray(); for (let i = 0; i < int(n); i++) r.set(int(s) + i, copyVal(v)); return r; }),
  array_fill_keys: mkFn(2, 2, ([ks, v]) => PArray.fromEntries(ks.values().map(k => [k, copyVal(v)]))),
  array_pad: mkFn(3, 3, ([a, n, v]) => { const r = a.copy(); while (r.size < Math.abs(int(n))) r.push(v); return r; }),
  range: mkFn(2, 3, ([a, b, s = 1]) => {
    const r = new PArray();
    if (typeof a === 'string' && typeof b === 'string' && a.length === 1 && b.length === 1 && !isNumericStr(a)) {
      const x = a.charCodeAt(0), y = b.charCodeAt(0), st = Math.abs(int(s)) || 1;
      if (x <= y) for (let i = x; i <= y; i += st) r.push(String.fromCharCode(i)); else for (let i = x; i >= y; i -= st) r.push(String.fromCharCode(i));
      return r;
    }
    const x = num(a), y = num(b), st = Math.abs(num(s)) || 1;
    if (Math.abs(y - x) / st > 100000) return r;
    if (x <= y) for (let i = x; i <= y + 1e-9; i += st) r.push(i); else for (let i = x; i >= y - 1e-9; i -= st) r.push(i);
    return r;
  }),
  array_map: mkFn(2, Infinity, ([cb, a, ...more], rt, line) => {
    arr(a, 'array_map', line);
    if (cb === null) return a.copy();
    if (more.length) { const vs = a.values(); return PArray.from(vs.map((v, i) => call(rt, cb, [v, ...more.map(m => m.values()[i] ?? null)], line))); }
    const r = new PArray(); const list = a.isList();
    for (const [k, v] of a.entries()) { const x = call(rt, cb, [v], line); if (list) r.push(x); else r.set(k, x); }
    return r;
  }),
  array_filter: mkFn(1, 3, ([a, cb, mode = 0], rt, line) => {
    arr(a, 'array_filter', line); const r = new PArray();
    for (const [k, v] of a.entries()) {
      const keep = cb === undefined || cb === null ? toBool(v) : toBool(call(rt, cb, int(mode) === 2 ? [k] : int(mode) === 1 ? [v, k] : [v], line));
      if (keep) r.set(k, v);
    }
    return r;
  }),
  array_reduce: mkFn(2, 3, ([a, cb, init = null], rt, line) => arr(a, 'array_reduce', line).values().reduce((acc, v) => call(rt, cb, [acc, v], line), init)),
  array_walk: mkFn(2, 3, ([a, cb, extra], rt, line) => { for (const [k, v] of a.entries()) call(rt, cb, extra === undefined ? [v, k] : [v, k, extra], line); return true; }),
  array_column: mkFn(2, 3, ([a, col, idx]) => { const r = new PArray(); for (const row of a.values()) { const g = (x) => row instanceof PArray ? row.get(x) : row instanceof PObject ? row.props.get(str(x)) : null; const v = col === null ? row : g(col); if (v === undefined) continue; if (idx !== undefined && idx !== null) r.set(g(idx), v); else r.push(v); } return r; }),
  array_chunk: mkFn(2, 3, ([a, n]) => { const vs = a.values(); const r = new PArray(); for (let i = 0; i < vs.length; i += Math.max(1, int(n))) r.push(PArray.from(vs.slice(i, i + Math.max(1, int(n))))); return r; }),
  array_diff: mkFn(2, Infinity, ([a, ...o]) => { const others = o.flatMap(x => x.values().map(toStr)); return PArray.fromEntries(a.entries().filter(([, v]) => !others.includes(toStr(v)))); }),
  array_intersect: mkFn(2, Infinity, ([a, ...o]) => PArray.fromEntries(a.entries().filter(([, v]) => o.every(x => x.values().map(toStr).includes(toStr(v)))))),
  array_diff_key: mkFn(2, Infinity, ([a, ...o]) => PArray.fromEntries(a.entries().filter(([k]) => !o.some(x => x.has(k))))),
  array_intersect_key: mkFn(2, Infinity, ([a, ...o]) => PArray.fromEntries(a.entries().filter(([k]) => o.every(x => x.has(k))))),
  array_rand: mkFn(1, 2, ([a], rt) => { const ks = a.keys(); return ks[Math.floor(rt.rand() * ks.length)]; }),
  shuffle: mkFn(1, 1, ([a], rt) => { const vs = a.values(); for (let i = vs.length - 1; i > 0; i--) { const j = Math.floor(rt.rand() * (i + 1)); [vs[i], vs[j]] = [vs[j], vs[i]]; } a.map.clear(); a.nextIndex = 0; vs.forEach(v => a.push(v)); return true; }, { byRef: 0 }),
  array_is_list: mkFn(1, 1, ([a]) => a.isList()),
  compact: mkFn(1, Infinity, (names, rt) => { const r = new PArray(); for (const n of names.flatMap(x => x instanceof PArray ? x.values() : [x])) if (rt.frame.vars.has(str(n))) r.set(str(n), copyVal(rt.frame.vars.get(str(n)))); return r; }),
  extract: mkFn(1, 1, ([a], rt) => { for (const [k, v] of a.entries()) rt.frame.vars.set(str(k), copyVal(v)); return a.size; }),
  sort: mkFn(1, 2, ([a]) => sortImpl(a, (x, y) => cmpForSort(x, y), false), { byRef: 0 }),
  rsort: mkFn(1, 2, ([a]) => sortImpl(a, (x, y) => cmpForSort(y, x), false), { byRef: 0 }),
  usort: mkFn(2, 2, ([a, cb], rt, line) => sortImpl(a, (x, y) => int(call(rt, cb, [x, y], line)), false), { byRef: 0 }),
  asort: mkFn(1, 2, ([a]) => sortImpl(a, (x, y) => cmpForSort(x, y), true), { byRef: 0 }),
  arsort: mkFn(1, 2, ([a]) => sortImpl(a, (x, y) => cmpForSort(y, x), true), { byRef: 0 }),
  uasort: mkFn(2, 2, ([a, cb], rt, line) => sortImpl(a, (x, y) => int(call(rt, cb, [x, y], line)), true), { byRef: 0 }),
  ksort: mkFn(1, 2, ([a]) => { const e = a.entries().sort(([x], [y]) => cmpForSort(x, y)); a.map.clear(); e.forEach(([k, v]) => a.map.set(k, v)); return true; }, { byRef: 0 }),
  krsort: mkFn(1, 2, ([a]) => { const e = a.entries().sort(([x], [y]) => cmpForSort(y, x)); a.map.clear(); e.forEach(([k, v]) => a.map.set(k, v)); return true; }, { byRef: 0 }),
  uksort: mkFn(2, 2, ([a, cb], rt, line) => { const e = a.entries().sort(([x], [y]) => int(call(rt, cb, [x, y], line))); a.map.clear(); e.forEach(([k, v]) => a.map.set(k, v)); return true; }, { byRef: 0 }),
  current: mkFn(1, 1, ([a]) => a.size ? a.values()[0] : false),
  reset: mkFn(1, 1, ([a]) => a.size ? a.values()[0] : false),
  end: mkFn(1, 1, ([a]) => a.size ? a.values()[a.size - 1] : false, { byRef: 0 }),
  key: mkFn(1, 1, ([a]) => a.size ? a.keys()[0] : null),
  // ── funciones
  function_exists: mkFn(1, 1, ([n], rt) => rt.functions.has(str(n).toLowerCase()) || !!BUILTINS[str(n).toLowerCase()] || !!rt.extraFns[str(n).toLowerCase()]),
  call_user_func: mkFn(1, Infinity, ([cb, ...a], rt, line) => call(rt, cb, a, line)),
  call_user_func_array: mkFn(2, 2, ([cb, a], rt, line) => call(rt, cb, a.values(), line)),
  func_get_args: mkFn(0, 0, (_, rt) => PArray.from([...rt.frame.vars.values()])),
  // ── objetos
  get_class: mkFn(0, 1, ([o], rt) => o instanceof PObject ? o.cls.name : (rt.frame.cls ? rt.frame.cls.name : false)),
  get_parent_class: mkFn(0, 1, ([o]) => o instanceof PObject && o.cls.parent ? o.cls.parent.name : false),
  method_exists: mkFn(2, 2, ([o, m], rt) => { const cls = o instanceof PObject ? o.cls : rt.classes.get(str(o).toLowerCase()); return !!(cls && rt.findMethod(cls, str(m).toLowerCase())); }),
  property_exists: mkFn(2, 2, ([o, p], rt) => { if (o instanceof PObject && o.props.has(str(p))) return true; const cls = o instanceof PObject ? o.cls : rt.classes.get(str(o).toLowerCase()); return !!(cls && rt.propDecl(cls, str(p))); }),
  class_exists: mkFn(1, 2, ([n], rt) => rt.classes.has(str(n).toLowerCase())),
  get_object_vars: mkFn(1, 1, ([o]) => PArray.fromEntries([...o.props.entries()])),
  spl_object_id: mkFn(1, 1, ([o]) => o.id),
  // ── tiempo (determinista en el sandbox)
  time: mkFn(0, 0, () => 1764547200),
  microtime: mkFn(0, 1, () => 1764547200.5),
  date: mkFn(1, 2, ([f]) => str(f).replace(/Y/g, '2026').replace(/m/g, '12').replace(/d/g, '01').replace(/H/g, '00').replace(/i/g, '00').replace(/s/g, '00')),
  usleep: mkFn(1, 1, () => null), sleep: mkFn(1, 1, () => 0),
  error_reporting: mkFn(0, 1, () => 32767), ini_set: mkFn(2, 2, () => false), set_error_handler: mkFn(1, 2, () => null),
};

function looseEqLite(a, b) {
  if (typeof a === typeof b) return a === b;
  if (typeof a === 'number' && typeof b === 'string') return isNumericStr(b) ? a === Number(b) : toStr(a) === b;
  if (typeof b === 'number' && typeof a === 'string') return looseEqLite(b, a);
  if (typeof a === 'boolean' || typeof b === 'boolean') return toBool(a) === toBool(b);
  if (a === null || b === null) return !toBool(a) && !toBool(b);
  return false;
}
function sortImpl(a, cmp, keepKeys) {
  if (!(a instanceof PArray)) return false;
  const e = a.entries().sort(([, x], [, y]) => cmp(x, y));
  a.map.clear(); a.nextIndex = 0;
  for (const [k, v] of e) { if (keepKeys) a.set(k, v); else a.push(v); }
  return true;
}
function trimChars(s, chars, mode) {
  const set = new Set(expandRange(chars));
  let a = 0, b = s.length;
  if (mode & 1) while (a < b && set.has(s[a])) a++;
  if (mode & 2) while (b > a && set.has(s[b - 1])) b--;
  return s.slice(a, b);
}
function expandRange(c) {
  const out = [];
  for (let i = 0; i < c.length; i++) {
    if (c[i + 1] === '.' && c[i + 2] === '.' && c[i + 3]) { for (let x = c.charCodeAt(i); x <= c.charCodeAt(i + 3); x++) out.push(String.fromCharCode(x)); i += 3; }
    else out.push(c[i]);
  }
  return out;
}
function pregToJs(p, extra = '') {
  const delim = p[0];
  const end = p.lastIndexOf(delim);
  const body = p.slice(1, end);
  let flags = p.slice(end + 1).replace(/[^imsu]/g, '');
  return new RegExp(body, flags + extra);
}
function fakeHash(s, len) {
  // Hash determinista no criptográfico: suficiente para los retos del juego
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57, out = '';
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  while (out.length < len) {
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    out += (h1 >>> 0).toString(16).padStart(8, '0');
  }
  return out.slice(0, len);
}
