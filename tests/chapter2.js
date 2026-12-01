// Capítulo II: cada puzle acepta su solución (la última pista) y rechaza los errores típicos con un mensaje útil.
import { TASKS } from '../src/narrative/ch2tasks.js';
import { runPHP } from '../src/lang/php/interpreter.js';

let ok = 0, bad = 0;
const t = (name, cond, extra = '') => { if (cond) ok++; else { bad++; console.log('✗', name, extra); } };
const dec = (h) => h.replace(/<br>/g, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const judge = (task, code) => {
  const r = runPHP(code, { vars: task.vars, maxSteps: 30000 });
  return task.check(r, code);
};

// 1. Todas las soluciones de referencia pasan
for (const [id, task] of Object.entries(TASKS)) {
  const sol = dec(task.hints[task.hints.length - 1]);
  const v = judge(task, sol);
  t('solución ' + id, v.ok, v.msg + ' :: ' + JSON.stringify(sol));
}

// 2. Errores típicos
const fill = (task, s) => task.starter.replace('█', s);
let v;
v = judge(TASKS.pendulo, fill(TASKS.pendulo, '$segundo == 50'));
t('péndulo: valor a mano falla', !v.ok && /%/.test(v.msg), v.msg);
v = judge(TASKS.pendulo, fill(TASKS.pendulo, '$segundo % 2 == 1'));
t('péndulo: al revés falla', !v.ok, v.msg);

v = judge(TASKS.tambor, fill(TASKS.tambor, '$i <= $vueltas'));
t('tambor: sin $i++ avisa de bucle infinito', !v.ok && /no termina/.test(v.msg), v.msg);
v = judge(TASKS.tambor, fill(TASKS.tambor, '$i < $vueltas').replace('    \n}', '    $i++;\n}'));
t('tambor: < en vez de <= falla', !v.ok, v.msg);
v = judge(TASKS.tambor, fill(TASKS.tambor, '$i <= 4').replace('    \n}', '    $i++;\n}'));
t('tambor: límite fijo falla', !v.ok, v.msg);

v = judge(TASKS.campanas, fill(TASKS.campanas, '$i = 1; $i < $hora; $i++'));
t('campanas: < en vez de <= falla', !v.ok, v.msg);
v = judge(TASKS.campanas, 'echo "¡Dong! ¡Dong! ¡Dong! ¡Dong! ¡Dong! ¡Dong! ";');
t('campanas: sin for falla', !v.ok && /for/.test(v.msg), v.msg);
v = judge(TASKS.campanas, fill(TASKS.campanas, '$i = 0; $i <= $hora; $i++'));
t('campanas: una de más falla', !v.ok, v.msg);

v = judge(TASKS.rutinas, 'foreach ($rutinas as $r) { }\necho "Maren: pone la mesa<br>Hollis: cuenta monedas<br>Tobin: abre el Libro<br>Tomas: cuenta las tardes<br>";');
t('rutinas: texto a mano falla', !v.ok, v.msg);
v = judge(TASKS.rutinas, 'foreach ($rutinas as $rutina) {\n    echo $rutina . "<br>";\n}');
t('rutinas: sin clave falla', !v.ok, v.msg);

v = judge(TASKS.avanzar, 'function avanzar($minuto) {\n    echo $minuto + 1;\n}');
t('avanzar: echo en vez de return falla', !v.ok && /return/.test(v.msg), v.msg);
v = judge(TASKS.avanzar, 'function avanzar($minuto) {\n    return $minuto + 1;\n}');
t('avanzar: sin el caso 59 falla', !v.ok && /0/.test(v.msg), v.msg);
v = judge(TASKS.avanzar, 'function avanzar($minuto) {\n    return ($minuto + 1) % 60;\n}');
t('avanzar: con % 60 también vale', v.ok, v.msg);

v = judge(TASKS.bucle, fill(TASKS.bucle, ''));
t('bucle: vacío avisa de bucle infinito', !v.ok && /infinito/.test(v.msg), v.msg);
v = judge(TASKS.bucle, fill(TASKS.bucle, '$minuto = avanzar($minuto);\n    if ($minuto == 0) {\n        break;\n    }'));
t('bucle: con break también vale', v.ok, v.msg);
v = judge(TASKS.bucle, fill(TASKS.bucle, '$minuto++;\n    if ($minuto == 60) {\n        $hora = 19;\n    }'));
t('bucle: sin usar la función falla', !v.ok && /avanzar/.test(v.msg), v.msg);

console.log(`capítulo II: ${ok} ok, ${bad} fallos`);
if (bad) process.exit(1);
