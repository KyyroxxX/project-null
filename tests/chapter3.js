// Capítulo III: cada puzle acepta su solución (la última pista) y rechaza los errores típicos con un mensaje útil.
import { TASKS } from '../src/narrative/ch3tasks.js';
import { runPHP } from '../src/lang/php/interpreter.js';

let ok = 0, bad = 0;
const t = (name, cond, extra = '') => { if (cond) ok++; else { bad++; console.log('✗', name, extra); } };
const dec = (h) => h.replace(/<br>/g, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const judge = (task, code) => task.check(runPHP(code, { vars: task.vars, maxSteps: 30000 }), code);
const fill = (task, s) => task.starter.replace('█', s);

for (const [id, task] of Object.entries(TASKS)) {
  const sol = dec(task.hints[task.hints.length - 1]);
  const v = judge(task, sol);
  t('solución ' + id, v.ok, v.msg + ' :: ' + JSON.stringify(sol));
}
let v;
v = judge(TASKS.mensaje, fill(TASKS.mensaje, '"*", "a", $mensaje'));
t('mensaje: solo una marca falla', !v.ok && /dos marcas/.test(v.msg), v.msg);
v = judge(TASKS.mensaje, fill(TASKS.mensaje, '"#", "e", str_replace("*", "a", $mensaje)'));
t('mensaje: anidado vale', v.ok, v.msg);
v = judge(TASKS.mensaje, 'echo "La sal se llevó nuestras voces";');
t('mensaje: texto a mano falla', !v.ok, v.msg);

v = judge(TASKS.lapida, fill(TASKS.lapida, 'ucfirst($nombre)'));
t('lápida: solo ucfirst avisa', !v.ok && /resto/.test(v.msg), v.msg);
v = judge(TASKS.lapida, fill(TASKS.lapida, 'strtoupper($nombre)'));
t('lápida: todo mayúsculas falla', !v.ok, v.msg);

v = judge(TASKS.pregon, fill(TASKS.pregon, '"|", $pregon').replace('    \n}', '    echo $i . ". " . $n . "<br>";\n}'));
t('pregón: empezar en 0 avisa', !v.ok && /empieza en 0/.test(v.msg), v.msg);
v = judge(TASKS.pregon, fill(TASKS.pregon, '$pregon, "|"'));
t('pregón: parámetros al revés falla', !v.ok, v.msg);

v = judge(TASKS.ofrendas, fill(TASKS.ofrendas, 'case "silencio":\n        echo "aceptada";\n        break;\n    case "sal":\n        echo "aceptada";\n        break;\n    case "palabra":\n        echo "rechazada";\n        break;\n    default:\n        echo "desconocida";'));
t('ofrendas: echo repetido pide agrupar', !v.ok && /Agrupa/.test(v.msg), v.msg);
v = judge(TASKS.ofrendas, fill(TASKS.ofrendas, 'case "silencio":\n    case "sal":\n        echo "aceptada";\n    case "palabra":\n        echo "rechazada";\n        break;\n    default:\n        echo "desconocida";'));
t('ofrendas: sin break lo dice', !v.ok && /break/.test(v.msg), v.msg);

v = judge(TASKS.voces, fill(TASKS.voces, '",", $lista').replace('    \n}', '    $bien[] = $n;\n}'));
t('voces: sin arreglar falla', !v.ok, v.msg);
v = judge(TASKS.voces, 'echo "Oriol, Nadia, Bruno"; // explode implode');
t('voces: texto a mano falla', !v.ok, v.msg);

v = judge(TASKS.pronunciar, 'function pronunciar($voz) {\n    echo ucfirst(strtolower(str_replace("*", "", $voz)));\n}');
t('pronunciar: echo en vez de return falla', !v.ok && /return/.test(v.msg), v.msg);
v = judge(TASKS.pronunciar, 'function pronunciar($voz) {\n    return str_replace("*", "", $voz);\n}');
t('pronunciar: sin arreglar mayúsculas falla', !v.ok, v.msg);

console.log(`capítulo III: ${ok} ok, ${bad} fallos`);
if (bad) process.exit(1);
