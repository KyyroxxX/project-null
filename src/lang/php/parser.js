// PROJECT: NULL — Parser de PHP (descenso recursivo + Pratt para expresiones).
import { tokenize } from './lexer.js';
import { PhpError } from './errors.js';

const BINARY = {
  'or': [1, 'L'], 'xor': [2, 'L'], 'and': [3, 'L'],
  '??': [6, 'R'], '||': [7, 'L'], '&&': [8, 'L'],
  '|': [9, 'L'], '^': [10, 'L'], '&': [11, 'L'],
  '==': [12, 'N'], '!=': [12, 'N'], '<>': [12, 'N'], '===': [12, 'N'], '!==': [12, 'N'], '<=>': [12, 'N'],
  '<': [13, 'N'], '<=': [13, 'N'], '>': [13, 'N'], '>=': [13, 'N'],
  '.': [14, 'L'], '<<': [14, 'L'], '>>': [14, 'L'],
  '+': [15, 'L'], '-': [15, 'L'],
  '*': [16, 'L'], '/': [16, 'L'], '%': [16, 'L'],
  'instanceof': [17, 'N'],
  '**': [19, 'R'],
};
const ASSIGN = new Set(['=', '+=', '-=', '*=', '/=', '.=', '%=', '**=', '??=']);
const TERNARY_BP = 5, ASSIGN_BP = 4, PREFIX_BP = 18;

export function parse(src) {
  const all = tokenize(src);
  const toks = all.filter(t => t.type !== 'comment');
  let pos = 0;

  const peek = (o = 0) => toks[Math.min(pos + o, toks.length - 1)];
  const next = () => toks[pos++];
  const is = (type, value, o = 0) => { const t = peek(o); return t.type === type && (value === undefined || t.value === value); };
  const isP = (v, o) => is('p', v, o);
  const isK = (v, o) => is('kw', v, o);
  const prev = () => toks[Math.max(0, pos - 1)];

  function tokText(t) {
    if (t.type === 'eof') return 'eof';
    if (t.type === 'var') return '$' + t.value;
    if (t.type === 'str' || t.type === 'istr') return 'cadena';
    return String(t.raw ?? t.value);
  }
  function unexpected(t, expected) {
    const found = tokText(t);
    const shown = found === 'eof' ? 'end of file' : `token "${found}"`;
    const pv = toks[Math.max(0, toks.indexOf(t) - 1)];
    const afterNumber = pv && pv.type === 'num' && pv.line === t.line;
    return new PhpError('parse', `syntax error, unexpected ${shown}` + (expected ? `, expecting "${expected}"` : ''), t.line, 'unexpected', { found, expected, afterNumber });
  }
  function expectP(v) {
    const t = peek();
    if (t.type === 'p' && t.value === v) return next();
    if (v === ';') {
      // Heurística clave para principiantes: el ";" olvidado al final de la línea anterior
      const p = prev();
      if (t.type === 'p' && t.value === ',' && p && p.type === 'num') throw unexpected(t, v);
      if (p && t.line > p.line) throw new PhpError('parse', `syntax error, unexpected ${t.type === 'eof' ? 'end of file' : `token "${tokText(t)}"`}, expecting ";"`, p.line, 'missing_semicolon');
      if (t.type === 'eof') throw new PhpError('parse', 'syntax error, unexpected end of file, expecting ";"', p ? p.line : t.line, 'missing_semicolon');
    }
    throw unexpected(t, v);
  }
  function expectK(v) { if (isK(v)) return next(); throw unexpected(peek(), v); }
  function ident() {
    const t = peek();
    if (t.type === 'id') return next().value;
    // Muchas palabras clave son válidas como nombres de métodos/propiedades
    if (t.type === 'kw') return next().raw || t.value;
    throw unexpected(t, 'identificador');
  }

  // ───────────── Sentencias ─────────────
  function program() {
    const body = [];
    while (!is('eof')) body.push(statement());
    return { type: 'Program', body };
  }

  function block() {
    if (isP('{')) {
      next();
      const body = [];
      while (!isP('}')) {
        if (is('eof')) throw new PhpError('parse', 'syntax error, unexpected end of file', peek().line, 'unexpected', { found: 'eof', expected: '}' });
        body.push(statement());
      }
      next();
      return body;
    }
    if (isP(':')) {
      // Sintaxis alternativa: if (...): ... endif; — soportada parcialmente
      throw new PhpError('parse', 'syntax error, la sintaxis alternativa con ":" no está soportada; usa llaves { }', peek().line, 'unexpected', { found: ':' });
    }
    return [statement()];
  }

  function statement() {
    const t = peek();
    const line = t.line;
    if (t.type === 'p' && t.value === '{') return { type: 'Block', body: block(), line };
    if (t.type === 'p' && t.value === ';') { next(); return { type: 'Empty', line }; }
    if (t.type === 'kw') {
      switch (t.value) {
        case 'echo': {
          next();
          const args = [expr()];
          while (isP(',')) { next(); args.push(expr()); }
          expectP(';');
          return { type: 'Echo', args, line };
        }
        case 'if': return ifStmt();
        case 'while': {
          next(); expectP('('); const cond = expr(); expectP(')');
          return { type: 'While', cond, body: block(), line };
        }
        case 'do': {
          next(); const body = block(); expectK('while'); expectP('('); const cond = expr(); expectP(')'); expectP(';');
          return { type: 'DoWhile', cond, body, line };
        }
        case 'for': {
          next(); expectP('(');
          const list = (end) => { const out = []; if (!isP(end)) { out.push(expr()); while (isP(',')) { next(); out.push(expr()); } } expectP(end); return out; };
          const init = list(';'), cond = list(';'), step = list(')');
          return { type: 'For', init, cond, step, body: block(), line };
        }
        case 'foreach': {
          next(); expectP('('); const subject = expr(); expectK('as');
          let key = null, byRef = false, value;
          if (isP('&')) { next(); byRef = true; }
          value = expr(true);
          if (isP('=>')) { next(); key = value; if (isP('&')) { next(); byRef = true; } value = expr(true); }
          expectP(')');
          return { type: 'Foreach', subject, key, value, byRef, body: block(), line };
        }
        case 'switch': {
          next(); expectP('('); const subject = expr(); expectP(')'); expectP('{');
          const cases = [];
          while (!isP('}')) {
            let test = null;
            if (isK('case')) { next(); test = expr(); }
            else if (isK('default')) next();
            else throw unexpected(peek(), 'case');
            if (isP(':') || isP(';')) next(); else throw unexpected(peek(), ':');
            const body = [];
            while (!isK('case') && !isK('default') && !isP('}')) body.push(statement());
            cases.push({ test, body });
          }
          next();
          return { type: 'Switch', subject, cases, line };
        }
        case 'break': case 'continue': {
          next(); let levels = 1;
          if (is('num')) levels = next().value;
          expectP(';');
          return { type: t.value === 'break' ? 'Break' : 'Continue', levels, line };
        }
        case 'return': {
          next(); let arg = null;
          if (!isP(';')) arg = expr();
          expectP(';');
          return { type: 'Return', arg, line };
        }
        case 'function':
          if (peek(1).type === 'id' || (peek(1).type === 'p' && peek(1).value === '&' && peek(2).type === 'id')) return funcDecl();
          break;
        case 'abstract': case 'final': case 'readonly':
          if (isK('class', 1) || isK('abstract', 1) || isK('final', 1)) {
            const mods = [];
            while (isK('abstract') || isK('final') || isK('readonly')) mods.push(next().value);
            return classDecl(mods);
          }
          break;
        case 'class': return classDecl([]);
        case 'interface': return interfaceDecl();
        case 'global': {
          next(); const names = [];
          do { const v = next(); if (v.type !== 'var') throw unexpected(v, 'variable'); names.push(v.value); } while (isP(',') && next());
          expectP(';');
          return { type: 'Global', names, line };
        }
        case 'unset': {
          next(); expectP('('); const targets = [expr()]; while (isP(',')) { next(); targets.push(expr()); } expectP(')'); expectP(';');
          return { type: 'Unset', targets, line };
        }
        case 'throw': {
          next(); const arg = expr(); expectP(';');
          return { type: 'Throw', arg, line };
        }
        case 'try': {
          next(); const body = block(); const catches = []; let fin = null;
          while (isK('catch')) {
            next(); expectP('(');
            const types = [ident()]; while (isP('|')) { next(); types.push(ident()); }
            let v = null; if (is('var')) v = next().value;
            expectP(')');
            catches.push({ types, var: v, body: block() });
          }
          if (isK('finally')) { next(); fin = block(); }
          return { type: 'Try', body, catches, finally: fin, line };
        }
        case 'const': {
          next(); const name = ident(); expectP('='); const value = expr(); expectP(';');
          return { type: 'ConstDecl', name, value, line };
        }
      }
    }
    if (t.type === 'id' && t.value.toLowerCase() === 'declare') {
      // declare(strict_types=1); — se acepta y se ignora
      next(); expectP('('); while (!isP(')')) next(); next(); expectP(';');
      return { type: 'Empty', line };
    }
    const e = expr();
    expectP(';');
    return { type: 'ExprStmt', expr: e, line };
  }

  function ifStmt() {
    const line = peek().line;
    next(); expectP('('); const cond = expr(); expectP(')');
    const then = block();
    const elifs = []; let otherwise = null;
    while (true) {
      if (isK('elseif')) { const l = peek().line; next(); expectP('('); const c = expr(); expectP(')'); elifs.push({ cond: c, body: block(), line: l }); continue; }
      if (isK('else') && isK('if', 1)) { next(); const l = peek().line; next(); expectP('('); const c = expr(); expectP(')'); elifs.push({ cond: c, body: block(), line: l }); continue; }
      if (isK('else')) { next(); otherwise = block(); }
      break;
    }
    return { type: 'If', cond, then, elifs, else: otherwise, line };
  }

  function params() {
    expectP('(');
    const ps = [];
    while (!isP(')')) {
      const p = { name: null, def: null, byRef: false, variadic: false, type: null, promote: null };
      // modificadores de promoción en constructor
      while (isK('public') || isK('private') || isK('protected') || isK('readonly')) {
        const m = next().value; if (m !== 'readonly') p.promote = m;
      }
      if (isP('?')) next();
      if (is('id') || isK('array') || isK('self') || isK('static')) { p.type = next().value; while (isP('|')) { next(); next(); } }
      if (isP('&')) { next(); p.byRef = true; }
      if (isP('...')) { next(); p.variadic = true; }
      const v = next();
      if (v.type !== 'var') throw unexpected(v, 'variable');
      p.name = v.value;
      if (isP('=')) { next(); p.def = expr(); }
      ps.push(p);
      if (!isP(')')) expectP(',');
    }
    next();
    // tipo de retorno
    if (isP(':')) { next(); if (isP('?')) next(); next(); while (isP('|')) { next(); next(); } }
    return ps;
  }

  function funcDecl() {
    const line = peek().line;
    next(); if (isP('&')) next();
    const name = ident();
    const ps = params();
    const body = block();
    return { type: 'FuncDecl', name, params: ps, body, line };
  }

  function classDecl(mods) {
    const line = peek().line;
    expectK('class');
    const name = ident();
    let parent = null, interfaces = [];
    if (isK('extends')) { next(); parent = ident(); }
    if (isK('implements')) { next(); interfaces.push(ident()); while (isP(',')) { next(); interfaces.push(ident()); } }
    expectP('{');
    const cls = { type: 'ClassDecl', name, parent, interfaces, abstract: mods.includes('abstract'), isInterface: false, consts: [], props: [], methods: [], line };
    classBody(cls);
    return cls;
  }
  function interfaceDecl() {
    const line = peek().line;
    expectK('interface');
    const name = ident();
    const parents = [];
    if (isK('extends')) { next(); parents.push(ident()); while (isP(',')) { next(); parents.push(ident()); } }
    expectP('{');
    const cls = { type: 'ClassDecl', name, parent: null, interfaces: parents, abstract: true, isInterface: true, consts: [], props: [], methods: [], line };
    classBody(cls);
    return cls;
  }
  function classBody(cls) {
    while (!isP('}')) {
      if (is('eof')) throw unexpected(peek(), '}');
      const line = peek().line;
      let vis = 'public', isStatic = false, isAbstract = false;
      while (isK('public') || isK('private') || isK('protected') || isK('static') || isK('abstract') || isK('final') || isK('readonly')) {
        const m = next().value;
        if (m === 'static') isStatic = true; else if (m === 'abstract') isAbstract = true; else if (m === 'final' || m === 'readonly') { /* ignorado */ } else vis = m;
      }
      if (isK('const')) {
        next();
        do { const n = ident(); expectP('='); cls.consts.push({ name: n, value: expr(), line }); } while (isP(',') && next());
        expectP(';');
        continue;
      }
      if (isK('function')) {
        next(); if (isP('&')) next();
        const mname = ident();
        const ps = params();
        let body = null;
        if (isP(';')) { next(); isAbstract = true; } else body = block();
        cls.methods.push({ name: mname, params: ps, body, vis, isStatic, isAbstract: isAbstract || cls.isInterface, line });
        continue;
      }
      // propiedad tipada opcional
      if (isP('?')) next();
      if (is('id') || isK('array')) next();
      if (is('var')) {
        do {
          const v = next();
          if (v.type !== 'var') throw unexpected(v, 'variable');
          let def = null;
          if (isP('=')) { next(); def = expr(); }
          cls.props.push({ name: v.value, def, vis, isStatic, line });
        } while (isP(',') && next());
        expectP(';');
        continue;
      }
      throw unexpected(peek(), 'function');
    }
    next();
  }

  // ───────────── Expresiones ─────────────
  function expr(noAssignLeft = false, minBP = 0) { return parseExpr(minBP); }

  function parseExpr(minBP) {
    let left = prefix();
    while (true) {
      const t = peek();
      let op = null;
      if (t.type === 'p') op = t.value;
      else if (t.type === 'kw' && (t.value === 'and' || t.value === 'or' || t.value === 'xor' || t.value === 'instanceof')) op = t.value;
      if (!op) break;

      if (ASSIGN.has(op)) {
        if (ASSIGN_BP < minBP && !isLvalue(left)) break;
        if (!isLvalue(left)) throw new PhpError('parse', `syntax error, unexpected token "${op}"`, t.line, 'unexpected', { found: op });
        next();
        if (op === '=' && isP('&')) next(); // asignación por referencia: tratada como copia
        const value = parseExpr(ASSIGN_BP);
        left = { type: 'Assign', op, target: left, value, line: t.line };
        continue;
      }
      if (op === '?') {
        if (TERNARY_BP < minBP) break;
        next();
        let then = null;
        if (isP(':')) next();
        else { then = parseExpr(0); expectP(':'); }
        const otherwise = parseExpr(TERNARY_BP + 1);
        left = { type: 'Ternary', cond: left, then, else: otherwise, line: t.line };
        continue;
      }
      if (op === '++' || op === '--') {
        next();
        left = { type: 'Inc', op, prefix: false, target: left, line: t.line };
        continue;
      }
      const info = BINARY[op];
      if (!info) break;
      const [bp, assoc] = info;
      if (bp < minBP) break;
      next();
      if (op === 'instanceof') {
        const cls = isP('(') ? parseExpr(bp + 1) : { type: 'Name', name: ident(), line: t.line };
        left = { type: 'Instanceof', left, cls, line: t.line };
        continue;
      }
      const right = parseExpr(assoc === 'R' ? bp : bp + 1);
      left = { type: 'Binary', op: op === '<>' ? '!=' : op, left, right, line: t.line };
    }
    return left;
  }

  function isLvalue(n) {
    return n && (n.type === 'Var' || n.type === 'Index' || n.type === 'Prop' || n.type === 'StaticProp' || n.type === 'ListLit' || (n.type === 'ArrayLit' && n.short));
  }

  function args() {
    expectP('(');
    const out = [];
    while (!isP(')')) {
      if (isP('...')) { next(); out.push({ type: 'Spread', arg: parseExpr(0) }); }
      else if ((is('id') || is('kw')) && isP(':', 1) && !isP('::', 1)) {
        // argumentos con nombre: se aceptan, se aplican por posición
        next(); next(); out.push(parseExpr(0));
      }
      else out.push(parseExpr(0));
      if (!isP(')')) {
        if (!isP(',')) throw unexpected(peek(), ')');
        next();
      }
    }
    next();
    return out;
  }

  function arrayItems(close) {
    const items = [];
    while (!isP(close)) {
      if (isP(',')) { next(); items.push(null); continue; }
      if (isP('...')) { next(); items.push({ key: null, value: parseExpr(0), spread: true }); }
      else {
        let value = parseExpr(0), key = null;
        if (isP('=>')) { next(); key = value; value = parseExpr(0); }
        items.push({ key, value });
      }
      if (!isP(close)) { if (!isP(',')) throw unexpected(peek(), close); next(); }
    }
    next();
    return items;
  }

  function prefix() {
    const t = next();
    const line = t.line;
    let node;
    switch (t.type) {
      case 'num': node = { type: 'Num', value: t.value, isFloat: t.isFloat, line }; break;
      case 'str': node = { type: 'Str', value: t.value, line }; break;
      case 'istr': node = { type: 'Interp', parts: t.value.map(p => (p && p.kind === 'expr') ? { kind: 'expr', node: parseSub(p.code, p.line) } : p), line }; break;
      case 'var': node = { type: 'Var', name: t.value, line }; break;
      case 'cast': node = { type: 'Cast', to: t.value, arg: parseExpr(PREFIX_BP), line }; return node;
      case 'kw':
        switch (t.value) {
          case 'true': node = { type: 'Bool', value: true, line }; break;
          case 'false': node = { type: 'Bool', value: false, line }; break;
          case 'null': node = { type: 'Null', line }; break;
          case 'print': return { type: 'Print', arg: parseExpr(ASSIGN_BP), line };
          case 'new': {
            let cls;
            if (is('var')) cls = { type: 'Var', name: next().value, line };
            else if (isK('class')) throw new PhpError('parse', 'las clases anónimas no están soportadas', line, 'unexpected', { found: 'class' });
            else cls = { type: 'Name', name: ident(), line };
            const a = isP('(') ? args() : [];
            node = { type: 'New', cls, args: a, line };
            break;
          }
          case 'clone': return { type: 'Clone', arg: parseExpr(PREFIX_BP), line };
          case 'array': {
            if (!isP('(')) throw unexpected(peek(), '(');
            next();
            node = { type: 'ArrayLit', items: arrayItems(')'), line };
            break;
          }
          case 'isset': { const a = args(); node = { type: 'Isset', args: a, line }; break; }
          case 'empty': { expectP('('); const a = parseExpr(0); expectP(')'); node = { type: 'Empty', arg: a, line }; break; }
          case 'function': case 'fn': {
            const isArrow = t.value === 'fn';
            if (isP('&')) next();
            const ps = params();
            if (isArrow) { expectP('=>'); return { type: 'ArrowFn', params: ps, expr: parseExpr(ASSIGN_BP), line }; }
            let uses = [];
            if (isK('use') || (is('id') && peek().value.toLowerCase() === 'use')) {
              next(); expectP('(');
              while (!isP(')')) { if (isP('&')) next(); const v = next(); uses.push(v.value); if (!isP(')')) expectP(','); }
              next();
            }
            return { type: 'Closure', params: ps, uses, body: block(), line };
          }
          case 'match': {
            expectP('('); const subject = parseExpr(0); expectP(')'); expectP('{');
            const arms = [];
            while (!isP('}')) {
              let conds = null;
              if (isK('default')) next();
              else { conds = [parseExpr(0)]; while (isP(',')) { next(); if (isP('=>')) break; conds.push(parseExpr(0)); } }
              expectP('=>');
              arms.push({ conds, expr: parseExpr(0) });
              if (!isP('}')) expectP(',');
            }
            next();
            node = { type: 'Match', subject, arms, line };
            break;
          }
          case 'self': case 'parent': case 'static':
            node = { type: 'Name', name: t.value, line }; break;
          case 'throw': return { type: 'ThrowExpr', arg: parseExpr(0), line };
          default:
            throw unexpected(t);
        }
        break;
      case 'id':
        node = { type: 'Name', name: t.value, line };
        break;
      case 'p':
        switch (t.value) {
          case '(': { const e = parseExpr(0); expectP(')'); node = { type: 'Paren', expr: e, line }; break; }
          case '[': node = { type: 'ArrayLit', items: arrayItems(']'), short: true, line }; break;
          case '-': return { type: 'Unary', op: '-', arg: parseExpr(PREFIX_BP), line };
          case '+': return { type: 'Unary', op: '+', arg: parseExpr(PREFIX_BP), line };
          case '!': return { type: 'Unary', op: '!', arg: parseExpr(PREFIX_BP), line };
          case '~': return { type: 'Unary', op: '~', arg: parseExpr(PREFIX_BP), line };
          case '@': return parseExpr(PREFIX_BP);
          case '++': case '--': return { type: 'Inc', op: t.value, prefix: true, target: parseExpr(PREFIX_BP), line };
          case '&': return parseExpr(PREFIX_BP);
          default: throw unexpected(t);
        }
        break;
      case 'eof':
        throw unexpected(t);
      default:
        throw unexpected(t);
    }
    return postfix(node);
  }

  function postfix(node) {
    while (true) {
      const t = peek();
      if (t.type !== 'p') break;
      if (t.value === '[') {
        next();
        if (isP(']')) { next(); node = { type: 'Index', object: node, index: null, line: t.line }; continue; }
        const index = parseExpr(0); expectP(']');
        node = { type: 'Index', object: node, index, line: t.line };
        continue;
      }
      if (t.value === '{' && node.type === 'Var' && false) break;
      if (t.value === '->' || t.value === '?->') {
        next();
        let name;
        if (is('var')) name = { type: 'Var', name: next().value };
        else name = ident();
        if (isP('(')) node = { type: 'MethodCall', object: node, name, args: args(), nullsafe: t.value === '?->', line: t.line };
        else node = { type: 'Prop', object: node, name, nullsafe: t.value === '?->', line: t.line };
        continue;
      }
      if (t.value === '::') {
        next();
        if (is('var')) { const n = next().value; node = { type: 'StaticProp', cls: node, name: n, line: t.line }; continue; }
        const n = isK('class') ? (next(), 'class') : ident();
        if (isP('(')) node = { type: 'StaticCall', cls: node, name: n, args: args(), line: t.line };
        else node = { type: 'ClassConst', cls: node, name: n, line: t.line };
        continue;
      }
      if (t.value === '(') {
        if (node.type === 'Name') node = { type: 'Call', name: node.name, args: args(), line: node.line };
        else node = { type: 'CallExpr', callee: node, args: args(), line: t.line };
        continue;
      }
      break;
    }
    if (node.type === 'Name') node = { type: 'Const', name: node.name, line: node.line };
    return node;
  }

  function parseSub(code, line) {
    const sub = parse(code + ';');
    const st = sub.body[0];
    const fix = (n) => { if (n && typeof n === 'object') { if ('line' in n) n.line += line - 1; for (const k in n) if (k !== 'line') fix(n[k]); } };
    fix(st.expr);
    return st.expr;
  }

  return program();
}
