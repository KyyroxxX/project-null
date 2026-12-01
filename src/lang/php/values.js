// Representación de valores PHP en JS.
//  null → null · bool → boolean · int/float → number · string → string
//  array → PArray (mapa ordenado con semántica de copia) · object → PObject · Closure → PClosure

export class PArray {
  constructor() { this.map = new Map(); this.nextIndex = 0; }
  static from(list) { const a = new PArray(); for (const v of list) a.push(v); return a; }
  static fromEntries(entries) { const a = new PArray(); for (const [k, v] of entries) a.set(k, v); return a; }
  get size() { return this.map.size; }
  normKey(k) { return normKey(k); }
  get(k) { return this.map.get(normKey(k)); }
  has(k) { return this.map.has(normKey(k)); }
  set(k, v) {
    k = normKey(k);
    this.map.set(k, v);
    if (typeof k === 'number' && k >= this.nextIndex) this.nextIndex = k + 1;
  }
  push(v) { const k = this.nextIndex; this.map.set(k, v); this.nextIndex = k + 1; return k; }
  delete(k) { this.map.delete(normKey(k)); }
  keys() { return [...this.map.keys()]; }
  values() { return [...this.map.values()]; }
  entries() { return [...this.map.entries()]; }
  isList() { let i = 0; for (const k of this.map.keys()) { if (k !== i++) return false; } return true; }
  copy() {
    const a = new PArray();
    for (const [k, v] of this.map) a.map.set(k, v instanceof PArray ? v.copy() : v);
    a.nextIndex = this.nextIndex;
    return a;
  }
  reindex() { const vals = this.values(); this.map.clear(); this.nextIndex = 0; for (const v of vals) this.push(v); }
}

export function normKey(k) {
  if (typeof k === 'number') return Math.trunc(k);
  if (typeof k === 'boolean') return k ? 1 : 0;
  if (k === null || k === undefined) return '';
  if (typeof k === 'string' && /^(0|-?[1-9][0-9]*)$/.test(k) && Math.abs(Number(k)) < 2 ** 53) return Number(k);
  return k;
}

let objectIds = 0;
export class PObject {
  constructor(cls) { this.cls = cls; this.props = new Map(); this.id = ++objectIds; }
}

export class PClosure {
  constructor(def) { Object.assign(this, def); }
}

export function copyVal(v) { return v instanceof PArray ? v.copy() : v; }

export function typeName(v) {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'boolean') return 'bool';
  if (typeof v === 'number') return Number.isInteger(v) ? 'int' : 'float';
  if (typeof v === 'string') return 'string';
  if (v instanceof PArray) return 'array';
  if (v instanceof PClosure) return 'Closure';
  if (v instanceof PObject) return v.cls.name;
  return 'mixed';
}

export function formatFloat(x) {
  if (Number.isNaN(x)) return 'NAN';
  if (!Number.isFinite(x)) return x > 0 ? 'INF' : '-INF';
  if (Object.is(x, -0)) return '-0';
  if (Number.isInteger(x) && Math.abs(x) < 1e15) return String(x);
  let s = Number(x.toPrecision(14)).toString();
  if (s.includes('e')) {
    let [m, e] = s.split('e');
    if (!m.includes('.')) m += '.0';
    const sign = e[0] === '-' ? '-' : '+';
    e = e.replace(/^[+-]/, '');
    s = `${m}E${sign}${e}`;
  }
  return s;
}

export function isNumericStr(s) {
  return typeof s === 'string' && /^\s*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?\s*$/.test(s);
}
export function leadingNumeric(s) {
  const m = /^\s*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(s);
  return m ? Number(m[0]) : null;
}

export function toBool(v) {
  if (v === null || v === undefined) return false;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0 && !Number.isNaN(v) ? true : false;
  if (typeof v === 'string') return v !== '' && v !== '0';
  if (v instanceof PArray) return v.size > 0;
  return true;
}
