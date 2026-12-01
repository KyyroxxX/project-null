// Capítulo IV: cada puzle acepta su solución (la última pista) y rechaza los errores típicos de clases con un mensaje útil.
import { TASKS } from '../src/narrative/ch4tasks.js';
import { runPHP } from '../src/lang/php/interpreter.js';

let ok = 0, bad = 0;
const t = (name, cond, extra = '') => { if (cond) ok++; else { bad++; console.log('✗', name, extra); } };
const dec = (h) => h.replace(/<br>/g, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const judge = (task, code) => task.check(runPHP(code, { vars: task.vars, maxSteps: 40000 }), code);
const sol = (id) => dec(TASKS[id].hints[TASKS[id].hints.length - 1]);

for (const id of Object.keys(TASKS)) { const v = judge(TASKS[id], sol(id)); t('solución ' + id, v.ok, v.msg + ' :: ' + JSON.stringify(sol(id))); }
let v;
v = judge(TASKS.farol, 'class Farol {\n}\n$f = new Farol();\n$f->color = "azul";\necho $f->color;');
t('farol: sin declarar la propiedad', !v.ok && /public \$color/.test(v.msg), v.msg);

v = judge(TASKS.vecino, sol('vecino').replace('$this->nombre = $nombre;', '$this->$nombre = $nombre;'));
t('vecino: $this->$nombre', !v.ok && /sobra el segundo/.test(v.msg), v.msg);
v = judge(TASKS.vecino, sol('vecino').replace('$this->nombre = $nombre;\n        $this->oficio = $oficio;', '$nombre = $nombre;\n        $oficio = $oficio;'));
t('vecino: sin $this', !v.ok && /\$this->/.test(v.msg), v.msg);
v = judge(TASKS.vecino, sol('vecino').replace('$this->nombre = $nombre;', '$this->nombre = "Darío";').replace('$this->oficio = $oficio;', '$this->oficio = "moldeador";'));
t('vecino: datos a mano', !v.ok && /parámetros/.test(v.msg), v.msg);
v = judge(TASKS.vecino, sol('vecino').replace('__construct', '_construct'));
t('vecino: un solo guion bajo', !v.ok, v.msg);

v = judge(TASKS.presentarse, sol('presentarse').replace('return "Soy "', 'echo "Soy "'));
t('presentarse: echo en vez de return', !v.ok && /return/.test(v.msg), v.msg);
v = judge(TASKS.presentarse, sol('presentarse').replace(' . ".";', ';'));
t('presentarse: falta el punto', !v.ok, v.msg);

v = judge(TASKS.setter, sol('setter').replace('if ($nueva > $this->temperatura) {\n            $this->temperatura = $nueva;', '$this->temperatura = $nueva;\n        if ($nueva > $this->temperatura) {'));
t('setter: asigna antes de comprobar', !v.ok, v.msg);
v = judge(TASKS.setter, sol('setter').replace('echo "No puede bajar de " . $this->temperatura;', 'echo "No puede bajar de " . $nueva;'));
t('setter: muestra la nueva en el error', !v.ok && /actual/.test(v.msg), v.msg);

v = judge(TASKS.taller, sol('taller').replace('return "{$this->maestro->nombre} enseña a {$this->aprendiz->nombre}";', 'return "$this->maestro->nombre enseña a $this->aprendiz->nombre";'));
t('taller: interpolación sin llaves', !v.ok && /llaves/.test(v.msg), v.msg);
v = judge(TASKS.taller, sol('taller').replace('return "{$this', 'echo "{$this'));
t('taller: sin return', !v.ok, v.msg);

v = judge(TASKS.ciudad, sol('ciudad').replace('return count($this->vecinos);', 'echo count($this->vecinos);'));
t('ciudad: contar sin return', !v.ok && /contar/.test(v.msg), v.msg);
v = judge(TASKS.ciudad, sol('ciudad').replace('foreach ($this->vecinos as $v)', 'foreach ($v in $this->vecinos)'));
t('ciudad: foreach in', !v.ok && /no existe/.test(v.msg), v.msg);
v = judge(TASKS.ciudad, sol('ciudad').replace('$this->vecinos[] = $v;', '$this->vecinos = [$v];'));
t('ciudad: sobrescribe el array', !v.ok, v.msg);

console.log(`capítulo IV: ${ok} ok, ${bad} fallos`);
if (bad) process.exit(1);
