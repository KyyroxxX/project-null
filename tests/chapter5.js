// Capítulo V: cada puzle acepta su solución (la última pista) y rechaza los errores típicos con un mensaje útil.
import { TASKS } from '../src/narrative/ch5tasks.js';
import { runPHP } from '../src/lang/php/interpreter.js';

let ok = 0, bad = 0;
const t = (name, cond, extra = '') => { if (cond) ok++; else { bad++; console.log('✗', name, extra); } };
const dec = (h) => h.replace(/<br>/g, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const judge = (task, code) => task.check(runPHP(code, { vars: task.vars, maxSteps: 40000 }), code);
const sol = (id) => dec(TASKS[id].hints[TASKS[id].hints.length - 1]);

for (const id of Object.keys(TASKS)) { const v = judge(TASKS[id], sol(id)); t('solución ' + id, v.ok, v.msg + ' :: ' + JSON.stringify(sol(id))); }
let v;
v = judge(TASKS.recuerdos, sol('recuerdos').replace('return count($this->recuerdos);', 'echo count($this->recuerdos);'));
t('recuerdos: cuantos sin return', !v.ok && /return/.test(v.msg), v.msg);
v = judge(TASKS.recuerdos, sol('recuerdos').replace('recordar(Recuerdo $r)', 'recordar($r)'));
t('recuerdos: sin tipo', !v.ok && /tipo/.test(v.msg), v.msg);
v = judge(TASKS.recuerdos, sol('recuerdos').replace('$this->recuerdos[] = $r;', '$this->recuerdos = [$r];'));
t('recuerdos: sobrescribe', !v.ok, v.msg);

v = judge(TASKS.primero, sol('primero').replace('if ($r->capitulo < $antiguo->capitulo) {\n                $antiguo = $r;\n            }', ''));
t('primero: sin comparar', !v.ok && /compara/.test(v.msg), v.msg);
v = judge(TASKS.primero, sol('primero').replace('return $antiguo;', 'return $antiguo->texto;'));
t('primero: devuelve el texto', !v.ok && /objeto/.test(v.msg), v.msg);
v = judge(TASKS.primero, sol('primero').replace('$r->capitulo < $antiguo->capitulo', '$r->capitulo > $antiguo->capitulo'));
t('primero: al revés', !v.ok, v.msg);

v = judge(TASKS.doble, sol('doble').replace('return $a === $b;', 'return $a == $b;'));
t('doble: == en vez de ===', !v.ok && /===/.test(v.msg), v.msg);
v = judge(TASKS.doble, sol('doble').replace('return $a === $b;', 'return $a->nombre === $b->nombre;'));
t('doble: compara nombres', !v.ok && /nombres/.test(v.msg), v.msg);

v = judge(TASKS.borrados, sol('borrados').replace('if ($b === $p)', 'if ($b->nombre == $p->nombre)'));
t('borrados: por nombre', !v.ok && /nombre/.test(v.msg), v.msg);
v = judge(TASKS.borrados, sol('borrados').replace('if ($b === $p)', 'if ($b == $p)'));
t('borrados: con ==', !v.ok && /===/.test(v.msg), v.msg);
v = judge(TASKS.borrados, sol('borrados').replace('foreach ($this->borrados as $b)', 'foreach ($b in $this->borrados)'));
t('borrados: foreach in', !v.ok && /no existe/.test(v.msg), v.msg);

v = judge(TASKS.sareth, sol('sareth').replace('if ($nueva === "") {\n            echo "No se borra.";\n        } else {\n            $this->memoria = $nueva;', '$this->memoria = $nueva;\n        if ($nueva === "") {\n            echo "No se borra.";\n        } else {'));
t('sareth: asigna antes de comprobar', !v.ok, v.msg);

v = judge(TASKS.declaracion, sol('declaracion').replace('return "Me llamo "', 'echo "Me llamo "'));
t('declaración: echo en vez de return', !v.ok && /return/.test(v.msg), v.msg);
v = judge(TASKS.declaracion, sol('declaracion').replace('count($this->recuerdos)', '2'));
t('declaración: número a mano', !v.ok && /count/.test(v.msg), v.msg);
v = judge(TASKS.declaracion, sol('declaracion').replace('$this->nombre = $nombre;', '$this->$nombre = $nombre;'));
t('declaración: $this->$', !v.ok && /sobra/.test(v.msg), v.msg);
v = judge(TASKS.declaracion, 'echo "Me llamo Vey y recuerdo 2 cosas.";');
t('declaración: texto a mano', !v.ok, v.msg);

console.log(`capítulo V: ${ok} ok, ${bad} fallos`);
if (bad) process.exit(1);
