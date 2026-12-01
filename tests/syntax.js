// Comprueba que todos los módulos del juego se pueden analizar (evita que un error de sintaxis rompa una escena entera).
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.js')) files.push(p); } })('src');
let bad = 0;
for (const f of files) {
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
  catch (e) { bad++; console.log('✗', f, String(e.stderr).split('\n').slice(0, 3).join(' ')); }
}
console.log(bad ? `sintaxis: ${bad} fallos` : `sintaxis: ${files.length} módulos correctos`);
if (bad) process.exit(1);
