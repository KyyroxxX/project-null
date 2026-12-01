import { GENERATORS, seeded } from '../src/learning/challenges.js';
import { runPHP } from '../src/lang/php/interpreter.js';
let ok = 0, bad = 0;
const dec = (h) => h.replace(/<br>/g, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
for (const [c, gens] of Object.entries(GENERATORS)) if (c !== "depurar") gens.forEach((g, i) => { // depurar se valida en tests/depurar.js
  for (let s = 1; s <= 5; s++) {
    const t = g(seeded(s * 97 + i), { flavor: '' });
    let sol = dec(t.hints[t.hints.length - 1]);
    sol = sol.split(/\(o /)[0].trim();
    if (sol.includes(' y en la siguiente línea ')) sol = sol.replace(' y en la siguiente línea ', '\n');
    const r = runPHP(sol, { vars: t.vars });
    const v = r.error ? { ok: false, msg: r.error.phpMessage } : t.check(r, sol);
    if (v.ok) ok++; else { bad++; console.log('✗', c, i, JSON.stringify(sol), v.msg); }
  }
});
console.log(ok, 'ok', bad, 'fallos');
