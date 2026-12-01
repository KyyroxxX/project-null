// Valida el banco del Desafío I: cada ejercicio acepta una solución correcta y rechaza errores típicos.
import { BASICS, buildSteps, stepTask, EXTRA, themeOf, referenceSteps as refSteps } from '../src/trials/bank.js';
import { runPHP } from '../src/lang/php/interpreter.js';
import { seeded } from '../src/learning/challenges.js';

let ok = 0, fail = 0;
const t = (name, cond, extra = '') => { if (cond) ok++; else { fail++; console.log('FALLO', name, extra); } };
const judge = (task, code) => { const r = runPHP(code, { vars: task.vars || {}, maxSteps: 60000 }); return task.check(r, code); };

const SOL = {
  html: (k) => `echo "<h2>${k.t}</h2><br>";\necho "<p>Bienvenido, " . $nombre . "</p>";`,
  constantes: (k) => `const PUERTA = "${k.P}";\nconst NIVEL = ${k.L};\necho "Puerta ", PUERTA, ", nivel ", NIVEL;`,
  comillas: (k) => `echo 'La variable $puntos vale ' . $puntos . "<br>";\necho 'Sir ${k.whoEsc}' . "<br>";\necho '"Hemiciclo"';`,
};
// Las soluciones de los fundamentos se extraen del propio enunciado para no duplicar la lógica
for (let seed = 1; seed <= 25; seed++) {
  for (const [id, gen] of Object.entries(BASICS)) {
    const task = gen(seeded(seed));
    const hs = task.hints.map(h => h.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'));
    let code = null;
    if (id === 'html') { const t2 = /&lt;h2&gt;(.*?)&lt;\/h2&gt;/.exec(task.prompt)[1]; code = `echo "<h2>${t2}</h2><br>";\necho "<p>Bienvenido, " . $nombre . "</p>";`; }
    if (id === 'constantes') { const P = /"(.*?)"<\/em> y/.exec(task.prompt)[1]; const L = /<em>(\d+)<\/em>/.exec(task.prompt)[1]; code = `const PUERTA = "${P}";\nconst NIVEL = ${L};\necho "Puerta ", PUERTA, ", nivel ", NIVEL;`; }
    if (id === 'comillas') { const who = /Sir (.*?)\n/.exec(task.prompt)[1].replace(/&#39;|&apos;/g, "'"); code = `echo 'La variable $puntos vale ' . $puntos . "<br>";\necho 'Sir ${who.replace("'", "\\'")}' . "<br>";\necho '"Hemiciclo"';`; }
    if (id === 'tipos') code = task.starter.replace(/(\d+),(\d+)/, '$1.$2').replace('"true"', 'true');
    if (id === 'arrays') { const name = /<code>(\$\w+)<\/code>/.exec(task.prompt)[1]; const items = [...task.prompt.matchAll(/<em>"(.*?)"<\/em>/g)].map(m => m[1]); code = `${name} = array(${items.map(x => `"${x}"`).join(', ')});\nforeach (${name} as $indice => $valor) {\n    echo $indice . " --> " . $valor . "<br>";\n}`; }
    if (id === 'multidim') { const rows = [...task.prompt.matchAll(/"([A-Z]+)" => (.*?)(?=\n|<\/pre>)/g)]; code = `$desbloqueadas = [${rows.map(r => `"${r[1]}" => [${r[2].replace(/&quot;/g, '"')}]`).join(', ')}];\n` + hs[1]; }
    if (id === 'tresniveles') code = hs[hs.length - 1] + `\necho "<pre>"; print_r($escuadras); echo "</pre>";\n` + hs[2];
    if (id === 'condicional') code = 'if ($nota < 5) {\n    echo "Suspenso";\n' + hs[1];
    if (id === 'switch') code = 'switch ($dia) {\n    case 1:\n    case 2:\n    case 3:\n    case 4:\n    case 5:\n        echo "Día de prueba";\n        break;\n    ' + hs[1] + '\n}';
    if (id === 'bucles') code = task.starter.replace('█', hs[1]);
    const v = judge(task, code);
    t(`${id}#${seed} correcto`, v.ok, v.msg + '\n' + code);
    // errores típicos que deben rechazarse
    if (id === 'tipos') t(`${id}#${seed} coma`, !judge(task, task.starter).ok);
    if (id === 'condicional') t(`${id}#${seed} sin elseif`, !judge(task, 'if ($nota < 5) { echo "Suspenso"; } else { echo "Aprobado"; }').ok);
    if (id === 'switch') t(`${id}#${seed} sin break`, !judge(task, code.replace(/break;/g, '')).ok);
    if (id === 'arrays') t(`${id}#${seed} a mano`, !judge(task, `echo "0 --> x";`).ok);
  }
}

// ── Pasos de clases: solución de referencia por tema ──

for (const th of ['automata', 'jinete', 'barco', 'coche', 'cocinero']) {
  const steps = buildSteps(th), refs = refSteps(th);
  let prev = '';
  steps.forEach((st, i) => {
    const task = stepTask(st, prev);
    t(`${th} paso ${i} starter`, typeof task.starter === 'string' && task.starter.includes('█'), task.starter);
    const v = task.check(runPHP(refs[i], { maxSteps: 60000 }), refs[i]);
    t(`${th} paso ${i} (${st.id}) correcto`, v.ok, v.msg + '\n' + refs[i]);
    prev = refs[i];
  });
  // errores típicos
  const s0 = stepTask(steps[0], '');
  const bad0 = refs[0].replace('$this->nombre = $nombre;', '$nombre = $nombre;');
  t(`${th} olvida $this`, !s0.check(runPHP(bad0), bad0).ok);
  const s3 = stepTask(steps[3], refs[2]);
  const bad3 = refs[3].replace(`return $this->${themeOf(th).a}1;`, `return $this->${themeOf(th).a}1->nombre;`);
  t(`${th} devuelve nombre`, !s3.check(runPHP(bad3), bad3).ok);
  const bad3b = refs[3].replace('>=', '>');
  t(`${th} empate con >`, !s3.check(runPHP(bad3b), bad3b).ok);
  const s5 = stepTask(steps[5], refs[4]);
  const bad5 = refs[5].replace('=== $', '== $');
  // == entre objetos compara propiedades: con dos objetos iguales cuenta de más → debe fallar
  t(`${th} compara con ==`, !s5.check(runPHP(bad5), bad5).ok);
}

{
  const st = buildSteps('coche'), refs = refSteps('coche');
  const t0 = stepTask(st[0], '');
  const bad = refs[0].replace('$this->nombre = $nombre;', '$this->$nombre = $nombre;');
  t('diagnóstico $this->$', /sobra el segundo \$/.test(t0.check({}, bad).msg), t0.check({}, bad).msg);
  const t4 = stepTask(st[4], refs[3]);
  const bad4 = refs[4].replace(/foreach \(\$this->carreras as \$carrera\)/, 'foreach ($carrera in $this->carreras)');
  t('diagnóstico foreach in', /no "in"/.test(t4.check({}, bad4).msg), t4.check({}, bad4).msg);
}
for (const [id, gen] of Object.entries(EXTRA)) {
  const task = gen(seeded(1));
  if (id === 'calendario') { const sol = task.starter.replace('█', '$ultimo = array_pop($resto);\n    array_splice($resto, 0, 0, [$ultimo]);'); t('extra calendario', judge(task, sol).ok, judge(task, sol).msg); t('calendario sin rotar falla', !judge(task, task.starter.replace('█', '')).ok); continue; }
  const sol = id === 'puntos' ? task.starter.replace('█', 'if ($propios > $ajenos) { $this->puntos += 3; } elseif ($propios == $ajenos) { $this->puntos += 1; }')
    : task.starter.replace('█', 'return $b->puntos - $a->puntos;') + 'foreach ($casas as $c) { echo $c->nombre . ": " . $c->puntos . "<br>"; }';
  t(`extra ${id}`, judge(task, sol).ok, judge(task, sol).msg);
}
console.log(`banco: ${ok} ok, ${fail} fallos`);
if (fail) process.exit(1);
