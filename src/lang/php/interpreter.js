// PROJECT: NULL — Intérprete de PHP en sandbox.
// Árbol sintáctico → evaluación directa. Sin acceso a red, disco ni DOM.
// Límite de pasos para detener bucles infinitos sin colgar el juego.
import { parse } from './parser.js';
import { PhpError } from './errors.js';
import { PArray, PObject, PClosure, copyVal, typeName, formatFloat, isNumericStr, leadingNumeric, toBool, normKey } from './values.js';
import { BUILTINS, CONSTANTS, toStr as _toStr } from './builtins.js';

class BreakSig { constructor(n) { this.n = n; } }
class ContinueSig { constructor(n) { this.n = n; } }
class ReturnSig { constructor(v) { this.v = v; } }
class ThrowSig { constructor(obj, line) { this.obj = obj; this.line = line; } }

const PRELUDE = `
class Exception {
  protected $message = ''; protected $code = 0; protected $line = 0;
  public function __construct($message = '', $code = 0) { $this->message = $message; $this->code = $code; }
  public function getMessage() { return $this->message; }
  public function getCode() { return $this->code; }
  public function getLine() { return $this->line; }
}
class Error extends Exception {}
class ErrorException extends Exception {}
class TypeError extends Error {}
class ValueError extends Error {}
class ArithmeticError extends Error {}
class DivisionByZeroError extends ArithmeticError {}
class RuntimeException extends Exception {}
class LogicException extends Exception {}
class InvalidArgumentException extends LogicException {}
class LengthException extends LogicException {}
class OutOfRangeException extends LogicException {}
class UnexpectedValueException extends RuntimeException {}
class OverflowException extends RuntimeException {}
class UnderflowException extends RuntimeException {}
class stdClass {}
interface Countable { public function count(); }
interface Stringable { public function __toString(); }
interface JsonSerializable { public function jsonSerialize(); }
`;
let preludeAst = null;

export class Runtime {
  constructor(opts = {}) {
    this.maxSteps = opts.maxSteps ?? 250000;
    this.maxOutput = opts.maxOutput ?? 20000;
    this.extraFns = opts.functions || {};     // API del mundo: { nombre: { fn(args, rt), min, max, doc } }
    this.presetVars = opts.vars || {};
    this.seed = opts.seed ?? 1337;
    this.traceLimit = opts.traceLimit ?? 4000;
  }

  run(src) {
    this.out = '';
    this.warnings = [];
    this.trace = [];
    this.steps = 0;
    this.functions = new Map();
    this.classes = new Map();
    this.constants = new Map(Object.entries(CONSTANTS));
    this.globals = new Map();
    this.frame = { vars: this.globals, thisObj: null, cls: null, staticCls: null, fn: null };
    this.callDepth = 0;
    this.events = [];       // llamadas a la API del mundo, en orden
    this.calledFns = new Set();
    this.usedNodes = new Set();
    this.rngState = this.seed >>> 0;
    const result = { output: '', error: null, warnings: [], trace: [], vars: {}, steps: 0, events: [], ast: null, features: null };
    try {
      if (!preludeAst) preludeAst = parse(PRELUDE);
      this.hoist(preludeAst.body, true);
      const ast = parse(src);
      result.ast = ast;
      result.features = collectFeatures(ast);
      for (const [k, v] of Object.entries(this.presetVars)) this.globals.set(k, fromJS(v));
      this.hoist(ast.body);
      this.execBlock(ast.body);
    } catch (e) {
      if (e instanceof PhpError) result.error = e;
      else if (e instanceof ThrowSig) {
        const msg = e.obj.props.get('message');
        result.error = new PhpError('fatal', `Uncaught ${e.obj.cls.name}: ${_toStr(msg)}`, e.line, 'uncaught');
      } else if (e instanceof ReturnSig) { /* return en ámbito global: fin del script */ }
      else if (e instanceof BreakSig || e instanceof ContinueSig) result.error = new PhpError('fatal', "'break' not in the 'loop' or 'switch' context", 0, 'break_outside');
      else if (e instanceof RangeError) result.error = new PhpError('fatal', 'Maximum function nesting level reached', this.lastLine || 0, 'timeout');
      else { result.error = new PhpError('fatal', 'Error interno: ' + e.message, this.lastLine || 0, 'internal'); console.error(e); }
    }
    result.output = this.out;
    result.warnings = this.warnings;
    result.trace = this.trace;
    result.steps = this.steps;
    result.events = this.events;
    result.calledFns = this.calledFns;
    for (const [k, v] of this.globals) result.vars[k] = v;
    return result;
  }

  // ───────────── utilidades ─────────────
  step(line) {
    if (++this.steps > this.maxSteps) throw new PhpError('timeout', 'Maximum execution time exceeded', line, 'timeout');
    this.lastLine = line;
  }
  write(s) {
    this.out += s;
    if (this.out.length > this.maxOutput) throw new PhpError('timeout', 'Output limit exceeded', this.lastLine, 'timeout');
  }
  warn(msg, line, code, data) { if (this.warnings.length < 50) this.warnings.push(new PhpError('warning', msg, line, code, data)); }
  rand() { // xorshift32 determinista para que los retos sean reproducibles
    let x = this.rngState; x ^= x << 13; x ^= x >>> 17; x ^= x << 5; this.rngState = x >>> 0; return this.rngState / 4294967296;
  }
  toStr(v, line) {
    if (v instanceof PObject) {
      const m = this.findMethod(v.cls, '__tostring');
      if (m) return this.toStr(this.callMethod(v, m, [], line), line);
      throw this.fatal(`Object of class ${v.cls.name} could not be converted to string`, line, 'type_error');
    }
    if (v instanceof PArray) { this.warn('Array to string conversion', line, 'array_to_string'); return 'Array'; }
    return _toStr(v);
  }
  fatal(msg, line, code, data) { return new PhpError('fatal', msg, line, code, data); }
  throwObj(clsName, message, line) {
    const obj = this.instantiate(this.classes.get(clsName.toLowerCase()), [message], line);
    obj.props.set('line', line);
    return new ThrowSig(obj, line);
  }

  hoist(body, builtin = false) {
    for (const st of body) {
      if (st.type === 'FuncDecl') this.declareFunction(st);
      if (st.type === 'ClassDecl') this.declareClass(st, builtin);
    }
  }
  declareFunction(st) {
    const key = st.name.toLowerCase();
    if (this.functions.has(key) || BUILTINS[key] || this.extraFns[key]) throw this.fatal(`Cannot redeclare ${st.name}()`, st.line, 'cannot_redeclare', { name: st.name });
    this.functions.set(key, { name: st.name, params: st.params, body: st.body, line: st.line });
  }
  declareClass(st, builtin) {
    const key = st.name.toLowerCase();
    if (this.classes.has(key)) {
      if (st._declared) return;
      throw this.fatal(`Cannot declare class ${st.name}, because the name is already in use`, st.line, 'cannot_redeclare', { name: st.name });
    }
    let parent = null;
    if (st.parent) {
      parent = this.classes.get(st.parent.toLowerCase());
      if (!parent) {
        // la clase padre puede declararse más abajo: diferimos
        const later = this.pendingClasses || (this.pendingClasses = []);
        later.push(st);
        return;
      }
    }
    const cls = { name: st.name, parent, interfaces: st.interfaces.map(i => i.toLowerCase()), abstract: st.abstract, isInterface: st.isInterface, consts: new Map(), constDefs: st.consts, props: st.props, methods: new Map(), statics: new Map(), builtin, line: st.line, staticsReady: false };
    for (const m of st.methods) cls.methods.set(m.name.toLowerCase(), { ...m, cls });
    this.classes.set(key, cls);
    st._declared = true;
    // reintentar clases que esperaban a este padre
    if (this.pendingClasses) {
      const pend = this.pendingClasses; this.pendingClasses = [];
      for (const p of pend) this.declareClass(p, builtin);
    }
  }
  ensureStatics(cls) {
    if (cls.staticsReady) return;
    cls.staticsReady = true;
    if (cls.parent) this.ensureStatics(cls.parent);
    const saved = this.frame;
    this.frame = { vars: new Map(), thisObj: null, cls, staticCls: cls, fn: null };
    try {
      for (const c of cls.constDefs) cls.consts.set(c.name, this.eval(c.value));
      for (const p of cls.props) if (p.isStatic) cls.statics.set(p.name, p.def ? this.eval(p.def) : null);
    } finally { this.frame = saved; }
  }

  // ───────────── sentencias ─────────────
  execBlock(body) {
    for (const st of body) this.exec(st);
  }

  exec(st) {
    this.step(st.line);
    if (this.trace.length < this.traceLimit && st.type !== 'FuncDecl' && st.type !== 'ClassDecl') this.trace.push({ line: st.line, out: this.out.length });
    switch (st.type) {
      case 'Echo':
        for (const a of st.args) this.write(this.toStr(this.eval(a), st.line));
        return;
      case 'ExprStmt': this.eval(st.expr); return;
      case 'Empty': case 'FuncDecl': return;
      case 'ClassDecl':
        if (!this.classes.has(st.name.toLowerCase())) this.declareClass(st);
        return;
      case 'Block': this.execBlock(st.body); return;
      case 'If': {
        if (toBool(this.eval(st.cond))) return this.execBlock(st.then);
        for (const e of st.elifs) { this.step(e.line); if (toBool(this.eval(e.cond))) return this.execBlock(e.body); }
        if (st.else) this.execBlock(st.else);
        return;
      }
      case 'While':
        while (toBool(this.eval(st.cond))) {
          this.step(st.line);
          const r = this.loopBody(st.body); if (r === 'break') break; if (r && r !== 'continue') throw r;
        }
        return;
      case 'DoWhile':
        do {
          this.step(st.line);
          const r = this.loopBody(st.body); if (r === 'break') break; if (r && r !== 'continue') throw r;
        } while (toBool(this.eval(st.cond)));
        return;
      case 'For': {
        for (const e of st.init) this.eval(e);
        while (true) {
          let ok = true;
          for (const c of st.cond) ok = toBool(this.eval(c));
          if (!ok) break;
          this.step(st.line);
          const r = this.loopBody(st.body); if (r === 'break') break; if (r && r !== 'continue') throw r;
          for (const e of st.step) this.eval(e);
        }
        return;
      }
      case 'Foreach': {
        const subj = this.eval(st.subject);
        let entries;
        if (subj instanceof PArray) entries = subj.entries();
        else if (subj instanceof PObject) entries = [...subj.props.entries()].filter(([k]) => this.canAccessProp(subj.cls, k));
        else { this.warn(`foreach() argument must be of type array|object, ${typeName(subj)} given`, st.line, 'not_array'); return; }
        for (const [k, v] of entries) {
          this.step(st.line);
          if (st.key) this.assign(st.key, k, st.line);
          this.assign(st.value, copyVal(v), st.line);
          const r = this.loopBody(st.body);
          if (st.byRef && subj instanceof PArray) {
            // escritura de vuelta para foreach por referencia
            const nv = this.eval(st.value);
            const target = this.resolveRef(st.subject);
            if (target instanceof PArray) target.set(k, copyVal(nv));
          }
          if (r === 'break') break; if (r && r !== 'continue') throw r;
        }
        return;
      }
      case 'Switch': {
        const v = this.eval(st.subject);
        let matched = false;
        try {
          for (const c of st.cases) {
            if (!matched && (c.test === null ? false : looseEq(v, this.eval(c.test)))) matched = true;
            if (matched) this.execBlock(c.body);
          }
          if (!matched) {
            const di = st.cases.findIndex(c => c.test === null);
            if (di >= 0) for (let i = di; i < st.cases.length; i++) this.execBlock(st.cases[i].body);
          }
        } catch (e) {
          if (e instanceof BreakSig) { if (e.n > 1) throw new BreakSig(e.n - 1); return; }
          if (e instanceof ContinueSig) { if (e.n > 1) throw new ContinueSig(e.n - 1); return; }
          throw e;
        }
        return;
      }
      case 'Break': throw new BreakSig(st.levels);
      case 'Continue': throw new ContinueSig(st.levels);
      case 'Return': throw new ReturnSig(st.arg ? this.eval(st.arg) : null);
      case 'Global':
        for (const n of st.names) {
          if (!this.globals.has(n)) this.globals.set(n, null);
          this.frame.globalRefs = this.frame.globalRefs || new Set();
          this.frame.globalRefs.add(n);
          this.frame.vars.set(n, this.globals.get(n));
        }
        return;
      case 'Unset':
        for (const t of st.targets) this.unset(t);
        return;
      case 'Throw': {
        const v = this.eval(st.arg);
        if (!(v instanceof PObject)) throw this.fatal('Can only throw objects', st.line, 'type_error');
        throw new ThrowSig(v, st.line);
      }
      case 'Try': return this.execTry(st);
      case 'ConstDecl': this.constants.set(st.name, this.eval(st.value)); return;
      default:
        throw this.fatal('Sentencia no soportada: ' + st.type, st.line, 'internal');
    }
  }

  execTry(st) {
    try {
      this.execBlock(st.body);
    } catch (e) {
      if (!(e instanceof ThrowSig)) throw e;
      const handler = st.catches.find(c => c.types.some(t => this.isInstanceOf(e.obj.cls, t)));
      if (!handler) throw e;
      if (handler.var) this.setVar(handler.var, e.obj);
      this.execBlock(handler.body);
    } finally {
      if (st.finally) this.execBlock(st.finally);
    }
  }

  loopBody(body) {
    try { this.execBlock(body); }
    catch (e) {
      if (e instanceof BreakSig) { if (e.n > 1) throw new BreakSig(e.n - 1); return 'break'; }
      if (e instanceof ContinueSig) { if (e.n > 1) throw new ContinueSig(e.n - 1); return 'continue'; }
      throw e;
    }
    return null;
  }

  // ───────────── variables ─────────────
  getVar(name, line) {
    if (name === 'this') {
      if (!this.frame.thisObj) throw this.fatal('Using $this when not in object context', line, 'this_outside');
      return this.frame.thisObj;
    }
    const vars = this.frame.vars;
    if (this.frame.globalRefs && this.frame.globalRefs.has(name)) return this.globals.get(name);
    if (!vars.has(name)) {
      if (name === 'GLOBALS') return PArray.fromEntries([...this.globals.entries()]);
      this.warn(`Undefined variable $${name}`, line, 'undefined_var', { name });
      return null;
    }
    return vars.get(name);
  }
  setVar(name, v) {
    if (name === 'this') throw this.fatal('Cannot re-assign $this', this.lastLine, 'this_outside');
    this.frame.vars.set(name, v);
    if (this.frame.globalRefs && this.frame.globalRefs.has(name)) this.globals.set(name, v);
  }

  // Devuelve el contenedor real (para escribir dentro), creando arrays si hace falta.
  resolveRef(node) {
    if (node.type === 'Var') {
      if (node.name === 'this') return this.getVar('this', node.line);
      let v = this.frame.globalRefs && this.frame.globalRefs.has(node.name) ? this.globals.get(node.name) : this.frame.vars.get(node.name);
      if (v === null || v === undefined || v === '') { v = new PArray(); this.setVar(node.name, v); }
      return v;
    }
    if (node.type === 'Index') {
      const parent = this.resolveRef(node.object);
      if (parent instanceof PObject) return this.offsetObj(parent, node, true);
      if (!(parent instanceof PArray)) throw this.fatal(`Cannot use a scalar value as an array`, node.line, 'not_array');
      if (node.index === null) { const a = new PArray(); parent.push(a); return a; }
      const k = this.eval(node.index);
      let child = parent.get(k);
      if (child === null || child === undefined) { child = new PArray(); parent.set(k, child); }
      return child;
    }
    if (node.type === 'Prop') {
      const obj = this.eval(node.object);
      const name = this.propName(node);
      if (!(obj instanceof PObject)) throw this.fatal(`Attempt to assign property "${name}" on ${typeName(obj)}`, node.line, 'not_object');
      let child = obj.props.get(name);
      if (child === null || child === undefined) { child = new PArray(); obj.props.set(name, child); }
      return child;
    }
    if (node.type === 'StaticProp') {
      const cls = this.resolveClass(node.cls, node.line);
      const owner = this.findStaticOwner(cls, node.name, node.line);
      let child = owner.statics.get(node.name);
      if (child === null || child === undefined) { child = new PArray(); owner.statics.set(node.name, child); }
      return child;
    }
    return this.eval(node);
  }
  offsetObj(obj, node) { return this.eval(node); }

  assign(target, value, line) {
    switch (target.type) {
      case 'Var': this.setVar(target.name, value); return value;
      case 'Index': {
        const container = this.resolveContainerForIndex(target);
        if (typeof container === 'string') throw this.fatal('Cannot assign to string offset in this context', line, 'string_offset');
        if (target.index === null) container.push(value);
        else container.set(this.eval(target.index), value);
        return value;
      }
      case 'Prop': {
        const obj = this.eval(target.object);
        const name = this.propName(target);
        if (!(obj instanceof PObject)) throw this.fatal(`Attempt to assign property "${name}" on ${typeName(obj)}`, line, 'not_object');
        this.checkPropAccess(obj.cls, name, line);
        obj.props.set(name, value);
        return value;
      }
      case 'StaticProp': {
        const cls = this.resolveClass(target.cls, line);
        const owner = this.findStaticOwner(cls, target.name, line);
        owner.statics.set(target.name, value);
        return value;
      }
      case 'ArrayLit': case 'ListLit': {
        // desestructuración [$a, $b] = $arr;
        if (!(value instanceof PArray)) return value;
        let i = 0;
        for (const it of target.items) {
          if (it === null) { i++; continue; }
          const k = it.key ? this.eval(it.key) : i++;
          this.assign(it.value, copyVal(value.get(k) ?? null), line);
        }
        return value;
      }
    }
    throw this.fatal('Cannot assign to this expression', line, 'unexpected');
  }
  resolveContainerForIndex(target) {
    // El objeto de un Index puede ser Var, Index, Prop...
    if (target.object.type === 'Var') {
      const name = target.object.name;
      let v = name === 'this' ? this.getVar('this') : (this.frame.globalRefs && this.frame.globalRefs.has(name) ? this.globals.get(name) : this.frame.vars.get(name));
      if (v === null || v === undefined) { v = new PArray(); this.setVar(name, v); }
      if (typeof v === 'string') return v;
      if (!(v instanceof PArray)) throw this.fatal('Cannot use a scalar value as an array', target.line, 'not_array');
      return v;
    }
    const c = this.resolveRef(target.object);
    if (!(c instanceof PArray)) throw this.fatal('Cannot use a scalar value as an array', target.line, 'not_array');
    return c;
  }
  unset(t) {
    if (t.type === 'Var') { this.frame.vars.delete(t.name); return; }
    if (t.type === 'Index') {
      const c = this.eval(t.object);
      if (c instanceof PArray) { const real = this.resolveRef(t.object); real.delete(this.eval(t.index)); }
      return;
    }
    if (t.type === 'Prop') { const o = this.eval(t.object); if (o instanceof PObject) o.props.delete(this.propName(t)); }
  }

  // ───────────── expresiones ─────────────
  eval(n) {
    switch (n.type) {
      case 'Num': return n.value;
      case 'Str': return n.value;
      case 'Bool': return n.value;
      case 'Null': return null;
      case 'Paren': return this.eval(n.expr);
      case 'Interp': {
        let s = '';
        for (const p of n.parts) {
          if (typeof p === 'string') s += p;
          else if (p.kind === 'var') {
            let v = this.getVar(p.name, p.line ?? n.line);
            if (p.index) {
              const k = p.index.kind === 'var' ? this.getVar(p.index.name, n.line) : p.index.value;
              v = this.readIndex(v, k, n.line);
            } else if (p.prop) {
              v = this.readProp(v, p.prop, n.line);
            }
            s += this.toStr(v, n.line);
          } else s += this.toStr(this.eval(p.node), n.line);
        }
        return s;
      }
      case 'Var': return this.getVar(n.name, n.line);
      case 'ArrayLit': {
        const a = new PArray();
        for (const it of n.items) {
          if (it === null) continue;
          if (it.spread) { const v = this.eval(it.value); if (v instanceof PArray) for (const [k, x] of v.entries()) { if (typeof k === 'number') a.push(copyVal(x)); else a.set(k, copyVal(x)); } continue; }
          const v = copyVal(this.eval(it.value));
          if (it.key) a.set(this.keyOf(this.eval(it.key), n.line), v); else a.push(v);
        }
        return a;
      }
      case 'Index': {
        const base = this.eval(n.object);
        if (n.index === null) throw this.fatal('Cannot use [] for reading', n.line, 'unexpected');
        return this.readIndex(base, this.eval(n.index), n.line);
      }
      case 'Prop': {
        const obj = this.eval(n.object);
        if (n.nullsafe && obj === null) return null;
        return this.readProp(obj, this.propName(n), n.line);
      }
      case 'StaticProp': {
        const cls = this.resolveClass(n.cls, n.line);
        const owner = this.findStaticOwner(cls, n.name, n.line);
        return owner.statics.get(n.name);
      }
      case 'ClassConst': {
        if (n.name === 'class') return this.resolveClass(n.cls, n.line).name;
        const cls = this.resolveClass(n.cls, n.line);
        for (let c = cls; c; c = c.parent) {
          this.ensureStatics(c);
          if (c.consts.has(n.name)) return c.consts.get(n.name);
        }
        for (const iname of this.allInterfaces(cls)) {
          const ic = this.classes.get(iname); if (ic) { this.ensureStatics(ic); if (ic.consts.has(n.name)) return ic.consts.get(n.name); }
        }
        throw this.fatal(`Undefined constant ${cls.name}::${n.name}`, n.line, 'undefined_prop', { name: n.name });
      }
      case 'Const': {
        const name = n.name;
        if (this.constants.has(name)) return this.constants.get(name);
        const up = name.toUpperCase();
        if (up === 'PHP_EOL') return '\n';
        throw this.fatal(`Undefined constant "${name}"`, n.line, 'undefined_const', { name });
      }
      case 'Assign': return this.evalAssign(n);
      case 'Inc': {
        const old = this.eval(n.target);
        let nv;
        if (old === null) nv = n.op === '++' ? 1 : null;
        else if (typeof old === 'string' && !isNumericStr(old)) nv = n.op === '++' ? strInc(old) : old;
        else nv = this.toNum(old, n.line) + (n.op === '++' ? 1 : -1);
        this.assign(n.target, nv, n.line);
        return n.prefix ? nv : old;
      }
      case 'Unary': {
        const v = this.eval(n.arg);
        switch (n.op) {
          case '!': return !toBool(v);
          case '-': return -this.toNum(v, n.line, '*') || (this.toNum(v, n.line) === 0 ? 0 : -this.toNum(v, n.line));
          case '+': return this.toNum(v, n.line);
          case '~': return ~this.toNum(v, n.line);
        }
        break;
      }
      case 'Binary': return this.evalBinary(n);
      case 'Ternary': {
        const c = this.eval(n.cond);
        if (n.then === null) return toBool(c) ? c : this.eval(n.else);
        return toBool(c) ? this.eval(n.then) : this.eval(n.else);
      }
      case 'Cast': {
        const v = this.eval(n.arg);
        switch (n.to) {
          case 'int': case 'integer': return toInt(v);
          case 'float': case 'double': return v instanceof PArray ? (v.size ? 1 : 0) : (typeof v === 'string' ? (leadingNumeric(v) ?? 0) : Number(toBool(v) && typeof v !== 'number' ? 1 : v ?? 0));
          case 'string': return this.toStr(v, n.line);
          case 'bool': case 'boolean': return toBool(v);
          case 'array': if (v instanceof PArray) return v; if (v === null) return new PArray(); if (v instanceof PObject) return PArray.fromEntries([...v.props.entries()]); return PArray.from([v]);
          case 'object': { const o = new PObject(this.classes.get('stdclass')); if (v instanceof PArray) for (const [k, x] of v.entries()) o.props.set(String(k), x); return o; }
        }
        break;
      }
      case 'Print': this.write(this.toStr(this.eval(n.arg), n.line)); return 1;
      case 'Isset': return n.args.every(a => this.isset(a));
      case 'Empty': { const v = this.isset(n.arg) ? this.quietEval(n.arg) : null; return !toBool(v); }
      case 'Call': return this.callNamed(n);
      case 'CallExpr': {
        const callee = this.eval(n.callee);
        return this.callValue(callee, this.evalArgs(n.args), n.line);
      }
      case 'MethodCall': {
        const obj = this.eval(n.object);
        if (n.nullsafe && obj === null) return null;
        const name = typeof n.name === 'string' ? n.name : this.toStr(this.eval(n.name), n.line);
        if (obj instanceof PClosure && name.toLowerCase() === 'call') return this.callValue(obj, this.evalArgs(n.args), n.line);
        if (!(obj instanceof PObject)) throw this.fatal(`Call to a member function ${name}() on ${typeName(obj)}`, n.line, 'not_object');
        const m = this.findMethod(obj.cls, name.toLowerCase());
        if (!m) {
          const prop = obj.props.get(name);
          if (prop instanceof PClosure) return this.callValue(prop, this.evalArgs(n.args), n.line);
          throw this.fatal(`Call to undefined method ${obj.cls.name}::${name}()`, n.line, 'undefined_method', { name });
        }
        this.checkMethodAccess(m, n.line);
        return this.callMethod(obj, m, this.evalArgs(n.args), n.line);
      }
      case 'StaticCall': {
        const cls = this.resolveClass(n.cls, n.line);
        const m = this.findMethod(cls, n.name.toLowerCase());
        if (!m) throw this.fatal(`Call to undefined method ${cls.name}::${n.name}()`, n.line, 'undefined_method', { name: n.name });
        this.checkMethodAccess(m, n.line);
        const isParentish = n.cls.type === 'Name' && ['parent', 'self', 'static'].includes(n.cls.name.toLowerCase());
        const thisObj = (!m.isStatic && this.frame.thisObj && (isParentish || this.isInstanceOf(this.frame.thisObj.cls, cls.name))) ? this.frame.thisObj : null;
        return this.invoke(m, this.evalArgs(n.args), n.line, thisObj, m.cls, thisObj ? thisObj.cls : cls);
      }
      case 'New': {
        let cls;
        if (n.cls.type === 'Var') { const v = this.eval(n.cls); cls = v instanceof PObject ? v.cls : this.lookupClass(this.toStr(v), n.line); }
        else cls = this.resolveClass(n.cls, n.line);
        return this.instantiate(cls, this.evalArgs(n.args), n.line);
      }
      case 'Clone': {
        const v = this.eval(n.arg);
        if (!(v instanceof PObject)) throw this.fatal('__clone method called on non-object', n.line, 'not_object');
        const o = new PObject(v.cls);
        for (const [k, x] of v.props) o.props.set(k, copyVal(x));
        const m = this.findMethod(o.cls, '__clone'); if (m) this.callMethod(o, m, [], n.line);
        return o;
      }
      case 'Instanceof': {
        const v = this.eval(n.left);
        if (!(v instanceof PObject)) return false;
        const name = n.cls.type === 'Name' ? this.resolveClass(n.cls, n.line, true)?.name ?? n.cls.name : this.toStr(this.eval(n.cls));
        return this.isInstanceOf(v.cls, name);
      }
      case 'Closure': {
        const captured = new Map();
        for (const u of n.uses) captured.set(u, copyVal(this.frame.vars.get(u) ?? null));
        return new PClosure({ params: n.params, body: n.body, captured, thisObj: this.frame.thisObj, cls: this.frame.cls, name: '{closure}', line: n.line });
      }
      case 'ArrowFn':
        return new PClosure({ params: n.params, expr: n.expr, parentVars: this.frame.vars, thisObj: this.frame.thisObj, cls: this.frame.cls, name: '{closure}', line: n.line });
      case 'Match': {
        const v = this.eval(n.subject);
        for (const arm of n.arms) {
          if (arm.conds === null) continue;
          for (const c of arm.conds) if (strictEq(v, this.eval(c))) return this.eval(arm.expr);
        }
        const def = n.arms.find(a => a.conds === null);
        if (def) return this.eval(def.expr);
        throw this.throwObj('Error', `Unhandled match case ${this.debugRepr(v)}`, n.line);
      }
      case 'ThrowExpr': { const v = this.eval(n.arg); throw new ThrowSig(v, n.line); }
      case 'Spread': return this.eval(n.arg);
    }
    throw this.fatal('Expresión no soportada: ' + n.type, n.line, 'internal');
  }

  quietEval(n) { const w = this.warnings.length; const v = this.eval(n); this.warnings.length = w; return v; }
  isset(a) {
    try {
      const w = this.warnings.length;
      let v;
      if (a.type === 'Var') v = a.name === 'this' ? this.frame.thisObj : (this.frame.vars.has(a.name) ? this.frame.vars.get(a.name) : null);
      else if (a.type === 'Index') {
        if (!this.isset(a.object)) return false;
        const base = this.quietEval(a.object);
        const k = this.eval(a.index);
        if (base instanceof PArray) v = base.has(k) ? base.get(k) : null;
        else if (typeof base === 'string') v = toInt(k) < base.length ? 'x' : null;
        else v = null;
      } else if (a.type === 'Prop') {
        const o = this.quietEval(a.object);
        v = o instanceof PObject ? (o.props.get(this.propName(a)) ?? null) : null;
      } else v = this.eval(a);
      this.warnings.length = w;
      return v !== null && v !== undefined;
    } catch (e) { if (e instanceof PhpError) return false; throw e; }
  }

  keyOf(k, line) {
    if (k instanceof PArray || k instanceof PObject) throw this.fatal('Illegal offset type', line, 'type_error');
    return k;
  }

  readIndex(base, k, line) {
    if (base instanceof PArray) {
      if (!base.has(k)) {
        this.warn(`Undefined array key ${typeof normKey(k) === 'string' ? `"${k}"` : normKey(k)}`, line, 'undefined_key', { key: typeof normKey(k) === 'string' ? `"${k}"` : normKey(k) });
        return null;
      }
      return base.get(k);
    }
    if (typeof base === 'string') {
      let i = toInt(k);
      if (i < 0) i += base.length;
      if (i < 0 || i >= base.length) { this.warn(`Uninitialized string offset ${toInt(k)}`, line, 'string_offset'); return ''; }
      return base[i];
    }
    if (base === null) { this.warn('Trying to access array offset on value of type null', line, 'not_array'); return null; }
    if (base instanceof PObject) {
      const m = this.findMethod(base.cls, 'offsetget');
      if (m) return this.callMethod(base, m, [k], line);
    }
    this.warn(`Trying to access array offset on value of type ${typeName(base)}`, line, 'not_array');
    return null;
  }

  propName(n) { return typeof n.name === 'string' ? n.name : this.toStr(this.eval(n.name)); }
  readProp(obj, name, line) {
    if (!(obj instanceof PObject)) {
      this.warn(`Attempt to read property "${name}" on ${typeName(obj)}`, line, 'not_object');
      return null;
    }
    this.checkPropAccess(obj.cls, name, line);
    if (!obj.props.has(name)) {
      const g = this.findMethod(obj.cls, '__get');
      if (g) return this.callMethod(obj, g, [name], line);
      this.warn(`Undefined property: ${obj.cls.name}::$${name}`, line, 'undefined_prop', { name });
      return null;
    }
    return obj.props.get(name);
  }

  evalAssign(n) {
    const { op, target } = n;
    if (op === '=') {
      const v = copyVal(this.eval(n.value));
      return this.assign(target, v, n.line);
    }
    if (op === '??=') {
      if (this.isset(target)) return this.eval(target);
      return this.assign(target, copyVal(this.eval(n.value)), n.line);
    }
    const cur = this.eval(target);
    const rhs = this.eval(n.value);
    const bop = op.slice(0, -1);
    const v = this.binop(bop, cur, rhs, n.line);
    return this.assign(target, v, n.line);
  }

  evalBinary(n) {
    const op = n.op;
    if (op === '&&' || op === 'and') return toBool(this.eval(n.left)) && toBool(this.eval(n.right));
    if (op === '||' || op === 'or') return toBool(this.eval(n.left)) || toBool(this.eval(n.right));
    if (op === 'xor') return toBool(this.eval(n.left)) !== toBool(this.eval(n.right));
    if (op === '??') {
      if (this.isset(n.left)) { const v = this.quietEval(n.left); if (v !== null) return v; }
      return this.eval(n.right);
    }
    return this.binop(op, this.eval(n.left), this.eval(n.right), n.line);
  }

  binop(op, a, b, line) {
    switch (op) {
      case '.': return this.toStr(a, line) + this.toStr(b, line);
      case '+':
        if (a instanceof PArray && b instanceof PArray) { const r = a.copy(); for (const [k, v] of b.entries()) if (!r.has(k)) r.set(k, copyVal(v)); return r; }
        return this.arith(a, b, line, '+', (x, y) => x + y);
      case '-': return this.arith(a, b, line, '-', (x, y) => x - y);
      case '*': return this.arith(a, b, line, '*', (x, y) => x * y);
      case '/': {
        const y = this.toNum(b, line, '/');
        if (y === 0) throw this.throwObj('DivisionByZeroError', 'Division by zero', line);
        return this.toNum(a, line, '/') / y;
      }
      case '%': {
        const y = toInt(this.toNum(b, line, '%'));
        if (y === 0) throw this.throwObj('DivisionByZeroError', 'Modulo by zero', line);
        const r = toInt(this.toNum(a, line, '%')) % y;
        return r === 0 ? 0 : r;
      }
      case '**': return this.arith(a, b, line, '**', (x, y) => x ** y);
      case '==': return looseEq(a, b);
      case '!=': return !looseEq(a, b);
      case '===': return strictEq(a, b);
      case '!==': return !strictEq(a, b);
      case '<': return compare(a, b) < 0;
      case '<=': return compare(a, b) <= 0;
      case '>': return compare(a, b) > 0;
      case '>=': return compare(a, b) >= 0;
      case '<=>': return compare(a, b);
      case '&': return toInt(a) & toInt(b);
      case '|': return toInt(a) | toInt(b);
      case '^': return toInt(a) ^ toInt(b);
      case '<<': return toInt(a) << toInt(b);
      case '>>': return toInt(a) >> toInt(b);
    }
    throw this.fatal('Operador no soportado ' + op, line, 'internal');
  }
  arith(a, b, line, op, f) {
    if (a instanceof PArray || b instanceof PArray) throw this.fatal(`Unsupported operand types: ${typeName(a)} ${op} ${typeName(b)}`, line, 'unsupported_operand');
    const r = f(this.toNum(a, line, op, b), this.toNum(b, line, op, a));
    return Object.is(r, -0) ? 0 : r;
  }
  toNum(v, line, op, other) {
    if (typeof v === 'number') return v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    if (v === null || v === undefined) return 0;
    if (typeof v === 'string') {
      if (isNumericStr(v)) return Number(v);
      const lead = leadingNumeric(v);
      if (lead !== null) { this.warn('A non-numeric value encountered', line, 'non_numeric', { value: v }); return lead; }
      if (op) throw this.fatal(`Unsupported operand types: string ${op} ${typeName(other)}`, line, 'non_numeric', { value: v });
      return 0;
    }
    if (v instanceof PArray) throw this.fatal('Unsupported operand types: array', line, 'unsupported_operand');
    throw this.fatal(`Unsupported operand types: ${typeName(v)}`, line, 'unsupported_operand');
  }

  // ───────────── funciones ─────────────
  evalArgs(argNodes) {
    const out = [];
    for (const a of argNodes) {
      if (a.type === 'Spread') { const v = this.eval(a.arg); if (v instanceof PArray) out.push(...v.values()); }
      else out.push(this.eval(a));
    }
    out.nodes = argNodes;
    return out;
  }

  callNamed(n) {
    const key = n.name.toLowerCase();
    this.calledFns.add(key);
    const user = this.functions.get(key);
    if (user) return this.invoke(user, this.evalArgs(n.args), n.line, null, null, null, n.args);
    const extra = this.extraFns[key];
    if (extra) {
      const args = this.evalArgs(n.args);
      checkArity(n.name, extra, args.length, n.line);
      return fromJS(extra.fn(args.map(a => a), this, n.line));
    }
    const b = BUILTINS[key];
    if (b) {
      const args = this.evalArgs(n.args);
      checkArity(n.name, b, args.length, n.line);
      // funciones que modifican su argumento por referencia (sort, array_push...)
      if (b.byRef !== undefined) {
        const refNode = n.args[b.byRef];
        if (refNode && refNode.type !== 'Spread') {
          const target = this.resolveRef(refNode);
          args[b.byRef] = target;
        }
      }
      return b.fn(args, this, n.line);
    }
    const all = [...this.functions.keys(), ...Object.keys(this.extraFns), ...Object.keys(BUILTINS)];
    const suggest = closest(key, all);
    throw this.fatal(`Call to undefined function ${n.name}()`, n.line, 'undefined_function', { name: n.name, suggest });
  }

  callValue(callee, args, line) {
    if (callee instanceof PClosure) {
      if (callee.expr) {
        // función flecha: captura por valor del ámbito padre
        const vars = new Map(callee.parentVars);
        return this.invoke({ name: '{closure}', params: callee.params, arrow: callee.expr, line: callee.line }, args, line, callee.thisObj, callee.cls, null, null, vars);
      }
      return this.invoke({ name: '{closure}', params: callee.params, body: callee.body, line: callee.line }, args, line, callee.thisObj, callee.cls, null, null, new Map(callee.captured));
    }
    if (typeof callee === 'string') {
      if (callee.includes('::')) {
        const [c, m] = callee.split('::');
        return this.eval({ type: 'StaticCall', cls: { type: 'Name', name: c }, name: m, args: args.map(v => ({ type: 'Lit', v })), line });
      }
      return this.callByName(callee, args, line);
    }
    if (callee instanceof PArray && callee.size === 2) {
      const [o, m] = callee.values();
      if (o instanceof PObject) {
        const meth = this.findMethod(o.cls, String(m).toLowerCase());
        if (!meth) throw this.fatal(`Call to undefined method ${o.cls.name}::${m}()`, line, 'undefined_method', { name: m });
        return this.callMethod(o, meth, args, line);
      }
    }
    if (callee instanceof PObject) {
      const inv = this.findMethod(callee.cls, '__invoke');
      if (inv) return this.callMethod(callee, inv, args, line);
    }
    throw this.fatal('Value not callable', line, 'not_callable');
  }

  callByName(name, args, line) {
    const key = name.toLowerCase();
    const user = this.functions.get(key);
    if (user) return this.invoke(user, args, line);
    const extra = this.extraFns[key];
    if (extra) return fromJS(extra.fn(args, this, line));
    const b = BUILTINS[key];
    if (b) return b.fn(args, this, line);
    throw this.fatal(`Call to undefined function ${name}()`, line, 'undefined_function', { name });
  }

  invoke(fn, args, line, thisObj = null, cls = null, staticCls = null, argNodes = null, vars = null) {
    this.step(line);
    if (++this.callDepth > 400) throw this.fatal('Maximum function nesting level of 400 reached', line, 'timeout');
    const frameVars = vars || new Map();
    const saved = this.frame;
    const frame = { vars: frameVars, thisObj, cls: cls ?? fn.cls ?? null, staticCls: staticCls ?? cls ?? null, fn };
    // enlazar parámetros
    const params = fn.params;
    const required = params.filter(p => p.def === null && !p.variadic).length;
    if (args.length < required) {
      this.callDepth--;
      const nm = fn.cls ? `${fn.cls.name}::${fn.name}` : fn.name;
      throw this.throwObj('ArgumentCountError' in {} ? 'Error' : 'Error', `Too few arguments to function ${nm}(), ${args.length} passed and ${params.length > required ? 'at least ' : 'exactly '}${required} expected`, line);
    }
    const byRefWrites = [];
    for (let i = 0; i < params.length; i++) {
      const p = params[i];
      if (p.variadic) { frameVars.set(p.name, PArray.from(args.slice(i).map(copyVal))); break; }
      let v;
      if (i < args.length) v = copyVal(args[i]);
      else { this.frame = frame; v = this.eval(p.def); this.frame = saved; }
      if (p.type) v = this.coerceParam(p, v, fn, i, line);
      frameVars.set(p.name, v);
      if (p.byRef && argNodes && argNodes[i]) byRefWrites.push([argNodes[i], p.name]);
      if (p.promote && thisObj) thisObj.props.set(p.name, v);
    }
    this.frame = frame;
    let ret = null;
    try {
      if (fn.native) ret = fn.native(args, this, line, thisObj);
      else if (fn.arrow) ret = this.eval(fn.arrow);
      else this.execBlock(fn.body);
    } catch (e) {
      if (e instanceof ReturnSig) ret = e.v;
      else { this.frame = saved; this.callDepth--; throw e; }
    }
    this.frame = saved;
    this.callDepth--;
    for (const [node, name] of byRefWrites) this.assign(node, frameVars.get(name), line);
    return ret;
  }

  coerceParam(p, v, fn, i, line) {
    const t = p.type.toLowerCase();
    const nm = fn.cls ? `${fn.cls.name}::${fn.name}` : fn.name;
    const fail = () => { throw this.throwObj('TypeError', `${nm}(): Argument #${i + 1} ($${p.name}) must be of type ${p.type}, ${typeName(v)} given`, line); };
    if (v === null && p.def && p.def.type === 'Null') return v;
    switch (t) {
      case 'int': if (typeof v === 'number' && Number.isInteger(v)) return v; if (typeof v === 'boolean') return v ? 1 : 0; if (isNumericStr(v) && Number.isInteger(Number(v))) return Number(v); if (typeof v === 'number') return fail(); return fail();
      case 'float': if (typeof v === 'number') return v; if (isNumericStr(v)) return Number(v); if (typeof v === 'boolean') return v ? 1 : 0; return fail();
      case 'string': if (typeof v === 'string') return v; if (typeof v === 'number' || typeof v === 'boolean') return _toStr(v); return fail();
      case 'bool': if (typeof v === 'boolean') return v; if (typeof v === 'number' || typeof v === 'string') return toBool(v); return fail();
      case 'array': if (v instanceof PArray) return v; return fail();
      case 'mixed': case 'callable': case 'iterable': case 'object': case 'self': case 'static': return v;
      default:
        if (v instanceof PObject && this.isInstanceOf(v.cls, p.type)) return v;
        if (v instanceof PClosure && t === 'closure') return v;
        if (this.classes.has(t)) return fail();
        return v;
    }
  }

  // ───────────── clases ─────────────
  lookupClass(name, line) {
    const c = this.classes.get(name.toLowerCase());
    if (!c) throw this.fatal(`Class "${name}" not found`, line, 'undefined_class', { name });
    return c;
  }
  resolveClass(node, line, soft = false) {
    if (node.type === 'Name' || node.type === 'Const') {
      const nm = node.name.toLowerCase();
      if (nm === 'self') { if (!this.frame.cls) throw this.fatal('Cannot use "self" when no class scope is active', line, 'this_outside'); return this.frame.cls; }
      if (nm === 'static') return this.frame.staticCls || this.frame.cls;
      if (nm === 'parent') { const p = this.frame.cls && this.frame.cls.parent; if (!p) throw this.fatal('Cannot use "parent" when current class scope has no parent', line, 'undefined_class', { name: 'parent' }); return p; }
      if (soft) return this.classes.get(nm) || null;
      return this.lookupClass(node.name, line);
    }
    const v = this.eval(node);
    if (v instanceof PObject) return v.cls;
    return this.lookupClass(this.toStr(v), line);
  }
  findMethod(cls, lname) {
    for (let c = cls; c; c = c.parent) if (c.methods.has(lname)) return c.methods.get(lname);
    return null;
  }
  findStaticOwner(cls, name, line) {
    for (let c = cls; c; c = c.parent) { this.ensureStatics(c); if (c.statics.has(name)) return c; }
    throw this.fatal(`Access to undeclared static property ${cls.name}::$${name}`, line, 'undefined_prop', { name });
  }
  allInterfaces(cls) {
    const out = new Set();
    const visit = (names) => { for (const n of names) { if (out.has(n)) continue; out.add(n); const ic = this.classes.get(n); if (ic) visit(ic.interfaces); } };
    for (let c = cls; c; c = c.parent) visit(c.interfaces);
    return out;
  }
  isInstanceOf(cls, name) {
    const ln = name.toLowerCase();
    for (let c = cls; c; c = c.parent) if (c.name.toLowerCase() === ln) return true;
    return this.allInterfaces(cls).has(ln);
  }
  instantiate(cls, args, line) {
    if (cls.abstract || cls.isInterface) throw this.fatal(`Cannot instantiate ${cls.isInterface ? 'interface' : 'abstract class'} ${cls.name}`, line, 'abstract_instance');
    this.checkInterfaces(cls, line);
    const obj = new PObject(cls);
    const chain = []; for (let c = cls; c; c = c.parent) chain.unshift(c);
    const saved = this.frame;
    for (const c of chain) {
      this.ensureStatics(c);
      this.frame = { vars: new Map(), thisObj: null, cls: c, staticCls: cls, fn: null };
      for (const p of c.props) if (!p.isStatic) obj.props.set(p.name, p.def ? copyVal(this.eval(p.def)) : null);
    }
    this.frame = saved;
    const ctor = this.findMethod(cls, '__construct');
    if (ctor) { this.checkMethodAccess(ctor, line); this.invoke(ctor, args, line, obj, ctor.cls, cls); }
    return obj;
  }
  checkInterfaces(cls, line) {
    if (cls._checked) return;
    for (const iname of this.allInterfaces(cls)) {
      const ic = this.classes.get(iname);
      if (!ic) throw this.fatal(`Interface "${iname}" not found`, line, 'undefined_class', { name: iname });
      for (const [mn] of ic.methods) {
        const m = this.findMethod(cls, mn);
        if (!m || m.isAbstract) throw this.fatal(`Class ${cls.name} contains abstract method ${ic.name}::${ic.methods.get(mn).name}`, cls.line, 'interface_missing', { iface: ic.name, method: ic.methods.get(mn).name });
      }
    }
    for (let c = cls; c; c = c.parent) for (const [, m] of c.methods) {
      if (m.isAbstract && this.findMethod(cls, m.name.toLowerCase()).isAbstract) throw this.fatal(`Class ${cls.name} contains abstract method ${c.name}::${m.name}`, cls.line, 'interface_missing', { iface: c.name, method: m.name });
    }
    cls._checked = true;
  }
  callMethod(obj, m, args, line) { return this.invoke(m, args, line, m.isStatic ? null : obj, m.cls, obj.cls); }
  propDecl(cls, name) {
    for (let c = cls; c; c = c.parent) { const p = c.props.find(p => p.name === name && !p.isStatic); if (p) return { decl: p, owner: c }; }
    // propiedades promovidas en constructor
    for (let c = cls; c; c = c.parent) { const ctor = c.methods.get('__construct'); if (ctor) { const p = ctor.params.find(p => p.promote && p.name === name); if (p) return { decl: { vis: p.promote }, owner: c }; } }
    return null;
  }
  canAccessProp(cls, name) {
    const d = this.propDecl(cls, name);
    if (!d || d.decl.vis === 'public') return true;
    const ctx = this.frame.cls;
    if (!ctx) return false;
    if (d.decl.vis === 'private') return ctx === d.owner;
    return this.isInstanceOf(ctx, d.owner.name) || this.isInstanceOf(d.owner, ctx.name);
  }
  checkPropAccess(cls, name, line) {
    if (!this.canAccessProp(cls, name)) {
      const d = this.propDecl(cls, name);
      throw this.fatal(`Cannot access ${d.decl.vis} property ${cls.name}::$${name}`, line, 'private_access', { name: '$' + name, vis: d.decl.vis });
    }
  }
  checkMethodAccess(m, line) {
    if (m.vis === 'public') return;
    const ctx = this.frame.cls;
    const ok = ctx && (m.vis === 'private' ? ctx === m.cls : (this.isInstanceOf(ctx, m.cls.name) || this.isInstanceOf(m.cls, ctx.name)));
    if (!ok) throw this.fatal(`Call to ${m.vis} method ${m.cls.name}::${m.name}() from ${ctx ? 'scope ' + ctx.name : 'global scope'}`, line, 'private_access', { name: m.name + '()', vis: m.vis });
  }

  debugRepr(v) { return typeof v === 'string' ? `'${v}'` : this.toStr(v); }
}

// ───────────── comparaciones (semántica PHP 8) ─────────────
export function looseEq(a, b) {
  if (a === null && b === null) return true;
  if (typeof a === 'boolean' || typeof b === 'boolean') return toBool(a) === toBool(b);
  if (a === null) return !toBool(b) && !(typeof b === 'string' && b !== '') ? (b instanceof PArray ? b.size === 0 : (typeof b === 'string' ? b === '' : !toBool(b))) : false;
  if (b === null) return looseEq(b, a);
  if (typeof a === 'number' && typeof b === 'number') return a === b;
  if (typeof a === 'number' && typeof b === 'string') return isNumericStr(b) ? a === Number(b) : _toStr(a) === b;
  if (typeof a === 'string' && typeof b === 'number') return looseEq(b, a);
  if (typeof a === 'string' && typeof b === 'string') {
    if (isNumericStr(a) && isNumericStr(b)) return Number(a) === Number(b);
    return a === b;
  }
  if (a instanceof PArray && b instanceof PArray) {
    if (a.size !== b.size) return false;
    for (const [k, v] of a.entries()) { if (!b.has(k) || !looseEq(v, b.get(k))) return false; }
    return true;
  }
  if (a instanceof PObject && b instanceof PObject) {
    if (a === b) return true;
    if (a.cls !== b.cls) return false;
    for (const [k, v] of a.props) if (!looseEq(v, b.props.get(k))) return false;
    return true;
  }
  return a === b;
}
export function strictEq(a, b) {
  if (a instanceof PArray && b instanceof PArray) {
    if (a.size !== b.size) return false;
    const ea = a.entries(), eb = b.entries();
    for (let i = 0; i < ea.length; i++) { if (ea[i][0] !== eb[i][0] || !strictEq(ea[i][1], eb[i][1])) return false; }
    return true;
  }
  if (typeof a === 'number' && typeof b === 'number') return a === b && Number.isInteger(a) === Number.isInteger(b);
  return a === b;
}
export function compare(a, b) {
  if (typeof a === 'string' && typeof b === 'string' && !(isNumericStr(a) && isNumericStr(b))) return a < b ? -1 : a > b ? 1 : 0;
  if (typeof a === 'boolean' || typeof b === 'boolean' || a === null || b === null) {
    if (typeof a === 'string' && b === null) return a === '' ? 0 : 1;
    if (typeof b === 'string' && a === null) return b === '' ? 0 : -1;
    const x = toBool(a), y = toBool(b); return x === y ? 0 : x ? 1 : -1;
  }
  if (a instanceof PArray && b instanceof PArray) {
    if (a.size !== b.size) return a.size < b.size ? -1 : 1;
    for (const [k, v] of a.entries()) { if (!b.has(k)) return 1; const c = compare(v, b.get(k)); if (c) return c; }
    return 0;
  }
  if (typeof a === 'number' && typeof b === 'string' && !isNumericStr(b)) { const s = _toStr(a); return s < b ? -1 : s > b ? 1 : 0; }
  if (typeof b === 'number' && typeof a === 'string' && !isNumericStr(a)) { const s = _toStr(b); return a < s ? -1 : a > s ? 1 : 0; }
  const x = Number(a), y = Number(b);
  return x < y ? -1 : x > y ? 1 : 0;
}
export function toInt(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? Math.trunc(v) : 0;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (typeof v === 'string') { const n = leadingNumeric(v); return n === null ? 0 : Math.trunc(n); }
  if (v instanceof PArray) return v.size ? 1 : 0;
  if (v === null) return 0;
  return 1;
}
function strInc(s) {
  if (s === '') return '1';
  const chars = s.split('');
  let i = chars.length - 1;
  while (i >= 0) {
    const c = chars[i];
    if (c === 'z') { chars[i] = 'a'; i--; }
    else if (c === 'Z') { chars[i] = 'A'; i--; }
    else if (c === '9') { chars[i] = '0'; i--; }
    else if (/[a-yA-Y0-8]/.test(c)) { chars[i] = String.fromCharCode(c.charCodeAt(0) + 1); return chars.join(''); }
    else return chars.join('');
  }
  const f = s[0];
  return (f >= '0' && f <= '9' ? '1' : f >= 'a' && f <= 'z' ? 'a' : 'A') + chars.join('');
}
function checkArity(name, def, got, line) {
  const min = def.min ?? 0, max = def.max ?? Infinity;
  if (got < min || got > max) {
    const exp = min === max ? `exactly ${min}` : got < min ? `at least ${min}` : `at most ${max}`;
    throw new PhpError('fatal', `${name}() expects ${exp} argument${(got < min ? min : max) === 1 ? '' : 's'}, ${got} given`, line, 'arg_count', { name, expected: min === max ? min : (got < min ? `al menos ${min}` : `como máximo ${max}`), got });
  }
}
function closest(name, list) {
  let best = null, bestD = 3;
  for (const c of list) {
    const d = lev(name, c);
    if (d < bestD) { bestD = d; best = c; }
  }
  return best;
}
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 3) return 99;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

// Conversión de valores JS del mundo del juego a valores PHP
export function fromJS(v) {
  if (v === undefined) return null;
  if (Array.isArray(v)) return PArray.from(v.map(fromJS));
  if (v && typeof v === 'object' && !(v instanceof PArray) && !(v instanceof PObject) && !(v instanceof PClosure)) return PArray.fromEntries(Object.entries(v).map(([k, x]) => [k, fromJS(x)]));
  return v;
}
export function toJS(v) {
  if (v instanceof PArray) return v.isList() ? v.values().map(toJS) : Object.fromEntries(v.entries().map(([k, x]) => [k, toJS(x)]));
  if (v instanceof PObject) return Object.fromEntries([...v.props.entries()].map(([k, x]) => [k, toJS(x)]));
  return v;
}

// Analiza qué construcciones usa el código (para evaluar soluciones y el aprendizaje)
export function collectFeatures(ast) {
  const f = { nodes: {}, binops: {}, calls: {}, funcDecls: 0, classDecls: 0, maxLoopDepth: 0, lines: 0 };
  const walk = (n, loopDepth) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach(x => walk(x, loopDepth)); return; }
    if (n.type) {
      f.nodes[n.type] = (f.nodes[n.type] || 0) + 1;
      if (n.type === 'Binary') f.binops[n.op] = (f.binops[n.op] || 0) + 1;
      if (n.type === 'Call') f.calls[n.name.toLowerCase()] = (f.calls[n.name.toLowerCase()] || 0) + 1;
      if (n.type === 'FuncDecl') f.funcDecls++;
      if (n.type === 'ClassDecl') f.classDecls++;
      if (['While', 'For', 'Foreach', 'DoWhile'].includes(n.type)) { loopDepth++; f.maxLoopDepth = Math.max(f.maxLoopDepth, loopDepth); }
    }
    for (const k in n) if (k !== 'line' && k !== 'type') walk(n[k], loopDepth);
  };
  walk(ast.body, 0);
  return f;
}

export function runPHP(src, opts) { return new Runtime(opts).run(src); }
