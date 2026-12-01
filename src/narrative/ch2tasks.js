// Puzles del Capítulo II, separados del mundo para poder probarlos sin navegador (tests/chapter2.js).
import { runPHP } from '../lang/php/interpreter.js';

const run = (code, vars) => runPHP(code, { vars, maxSteps: 30000 });
const words = (s) => String(s).trim().split(/\s+/).filter(Boolean).join(' ');
const err = (r) => ({ ok: false, msg: r.error.code === 'timeout' ? 'El bucle no termina nunca: algo dentro tiene que cambiar la condición (¿falta $i++?).' : (r.error.phpMessage || r.error.message || 'Error al ejecutar.') });

export const TASKS = {
  pendulo: {
    kicker: 'Torre · El péndulo pequeño', title: 'Tic o tac', concepts: ['condicionales'], expectedTime: 80,
    prompt: `El eje del péndulo tiene grabado <code>$segundo</code>. Si es <em>par</em>, muestra <em>tic</em>; si es <em>impar</em>, muestra <em>tac</em>.<br>Se comprobará con varios segundos.`,
    vars: { segundo: 50 }, showVars: true, starter: 'if (█) {\n    echo "tic";\n} else {\n    echo "tac";\n}',
    check: (res, code) => {
      if (res.error) return err(res);
      if (!/%/.test(code)) return { ok: false, msg: 'Usa el operador % para saber si es par.' };
      for (const s of [50, 51, 0, 7, 58]) {
        const o = run(code, { segundo: s });
        if (o.error) return err(o);
        const exp = s % 2 === 0 ? 'tic' : 'tac';
        if (o.output.trim() !== exp) return { ok: false, msg: `Con $segundo = ${s} sale «${o.output.trim()}»; debería salir «${exp}».` };
      }
      return { ok: true, msg: 'Tic, tac, tic.' };
    },
    hints: ['La condición pregunta si el resto de dividir entre 2 es cero.', '<code>$segundo % 2 == 0</code> es verdadero cuando es par.', '<code>if ($segundo % 2 == 0) {\n    echo "tic";\n} else {\n    echo "tac";\n}</code>'],
  },
  tambor: {
    kicker: 'Torre · El tambor', title: 'Contar las vueltas', concepts: ['bucles'], expectedTime: 100,
    prompt: `El tambor del reloj tiene que dar <code>$vueltas</code> vueltas, ni una más ni una menos.<br>Con un <code>while</code>, muestra <em>Vuelta 1</em>, <em>Vuelta 2</em>… hasta <code>$vueltas</code>, cada una en su línea con <code>&lt;br&gt;</code>.<br>Se comprobará con distintos números de vueltas.`,
    vars: { vueltas: 4 }, showVars: true, starter: '$i = 1;\nwhile (█) {\n    echo "Vuelta $i<br>";\n    \n}',
    check: (res, code) => {
      if (res.error) return err(res);
      if (!/while\s*\(/.test(code)) return { ok: false, msg: 'Usa un while.' };
      for (const n of [4, 1, 6]) {
        const o = run(code, { vueltas: n });
        if (o.error) return err(o);
        const exp = Array.from({ length: n }, (_, i) => `Vuelta ${i + 1}`).join('|');
        const got = o.output.split(/<br\s*\/?>/i).map(x => x.trim()).filter(Boolean).join('|');
        if (got !== exp) return { ok: false, msg: `Con $vueltas = ${n} sale «${got.replace(/\|/g, ' / ')}». Deberían ser ${n} vueltas.` };
      }
      return { ok: true, msg: 'El tambor cuenta bien.' };
    },
    hints: ['La condición: mientras <code>$i</code> no pase de <code>$vueltas</code>.', 'Dentro, después del echo, <code>$i++;</code> o el bucle no terminará nunca.', '<code>$i = 1;\nwhile ($i &lt;= $vueltas) {\n    echo "Vuelta $i&lt;br&gt;";\n    $i++;\n}</code>'],
  },
  campanas: {
    kicker: 'Torre · Las campanas', title: 'Dar la hora', concepts: ['for'], expectedTime: 90,
    prompt: `Las campanas deben sonar tantas veces como <code>$hora</code>. Con un <code>for</code>, muestra <em>¡Dong!</em> <code>$hora</code> veces, separadas por un espacio.<pre>for (inicio; condición; paso) { … }</pre>`,
    vars: { hora: 6 }, showVars: true, starter: 'for (█) {\n    echo "¡Dong! ";\n}',
    check: (res, code) => {
      if (res.error) return err(res);
      if (!/for\s*\(/.test(code)) return { ok: false, msg: 'Usa un bucle for.' };
      for (const h of [6, 1, 9]) {
        const o = run(code, { hora: h });
        if (o.error) return err(o);
        const n = (o.output.match(/¡Dong!/g) || []).length;
        if (n !== h) return { ok: false, msg: `Con $hora = ${h} suenan ${n} campanadas. ¿Empiezas en 1 y terminas con <=?` };
      }
      return { ok: true, msg: 'Las campanas dan la hora.' };
    },
    hints: ['Las tres partes: <code>$i = 1</code>; <code>$i &lt;= $hora</code>; <code>$i++</code>.', 'Se separan con punto y coma, no con comas.', '<code>for ($i = 1; $i &lt;= $hora; $i++) {\n    echo "¡Dong! ";\n}</code>'],
  },
  rutinas: {
    kicker: 'Vigilia, 18:50 · Rutinas', title: 'Lo que hace cada uno', concepts: ['arrays'], expectedTime: 100,
    prompt: `<code>$rutinas</code> guarda lo que hace cada vecino. Recórrelo con <code>foreach</code> y muestra cada uno así, en su línea:<pre>Maren: pone la mesa<br></pre>Usa la clave y el valor.`,
    vars: { rutinas: { Maren: 'pone la mesa', Hollis: 'cuenta monedas', Tobin: 'abre el Libro', Tomas: 'cuenta las tardes' } }, showVars: true,
    starter: 'foreach ($rutinas as █) {\n    \n}',
    check: (res, code) => {
      if (res.error) return err(res);
      if (!/foreach/.test(code)) return { ok: false, msg: 'Usa foreach.' };
      const got = res.output.split(/<br\s*\/?>/i).map(x => x.trim()).filter(Boolean);
      const exp = ['Maren: pone la mesa', 'Hollis: cuenta monedas', 'Tobin: abre el Libro', 'Tomas: cuenta las tardes'];
      if (got.join('|') !== exp.join('|')) return { ok: false, msg: `Sale «${got.join(' / ')}». Cada línea debe ser «Nombre: rutina».` };
      const o2 = run(code, { rutinas: { Ana: 'duerme' } });
      if (words(o2.output.replace(/<br\s*\/?>/gi, ' ')) !== 'Ana: duerme') return { ok: false, msg: 'Usa la clave y el valor del foreach, no escribas los nombres a mano.' };
      return { ok: true, msg: 'El tablón entero, leído.' };
    },
    hints: ['<code>foreach ($rutinas as $nombre =&gt; $rutina)</code> te da la clave y el valor.', 'Dentro: <code>echo $nombre . ": " . $rutina . "&lt;br&gt;";</code>', '<code>foreach ($rutinas as $nombre =&gt; $rutina) {\n    echo $nombre . ": " . $rutina . "&lt;br&gt;";\n}</code>'],
  },
  avanzar: {
    kicker: 'Vigilia, 18:50 · La esfera', title: 'El minuto siguiente', concepts: ['funciones'], expectedTime: 120,
    prompt: `Completa <code>avanzar($minuto)</code>: debe <em>devolver</em> el minuto siguiente. Pero después del 59 no viene el 60: viene el <em>0</em>.<br>Se comprobará llamándola con varios minutos.`,
    starter: 'function avanzar($minuto) {\n    █\n}',
    check: (res, code) => {
      if (res.error) return err(res);
      if (!/function\s+avanzar\s*\(/.test(code)) return { ok: false, msg: 'La función tiene que llamarse avanzar.' };
      if (!/return/.test(code)) return { ok: false, msg: 'Falta return. echo muestra; return devuelve el valor a quien llama.' };
      const o = run(code + '\necho avanzar(10) . "|" . avanzar(50) . "|" . avanzar(58) . "|" . avanzar(59);');
      if (o.error) return err(o);
      const pre = o.output.split('|').length === 4 ? '' : 'Dentro de la función no debe haber echo. ';
      return o.output === '11|51|59|0' ? { ok: true, msg: 'Después del 59, el 0.' } : { ok: false, msg: `${pre}avanzar(10), (50), (58) y (59) dan «${o.output}»; deberían dar 11, 51, 59 y 0.` };
    },
    hints: ['Primero el caso especial: <code>if ($minuto == 59) { return 0; }</code>', 'Si no es 59, devuelve <code>$minuto + 1</code>.', '<code>function avanzar($minuto) {\n    if ($minuto == 59) {\n        return 0;\n    }\n    return $minuto + 1;\n}</code>'],
  },
  bucle: {
    kicker: 'Vigilia, 18:50 · La esfera', title: 'Un bucle que termina', concepts: ['bucles', 'funciones'], expectedTime: 150,
    prompt: `El bucle del reloj nunca cambia nada. Complétalo: en cada vuelta, el minuto debe <em>avanzar</em> usando tu función; y cuando vuelva a 0, la hora pasa a ser 19.<br>Debe salir <em>18:50 18:51 … 18:59 19:00</em>.`,
    starter: 'function avanzar($minuto) {\n    if ($minuto == 59) {\n        return 0;\n    }\n    return $minuto + 1;\n}\n$hora = 18;\n$minuto = 50;\nwhile ($hora == 18) {\n    echo "18:$minuto ";\n    █\n}\necho "19:00";',
    check: (res, code) => {
      if (res.error) return res.error.code === 'timeout' ? { ok: false, msg: 'Otra vez el bucle infinito: algo dentro del while tiene que cambiar $hora (o salir con break).' } : err(res);
      const exp = ['18:50', '18:51', '18:52', '18:53', '18:54', '18:55', '18:56', '18:57', '18:58', '18:59', '19:00'].join(' ');
      if (words(res.output) !== exp) return { ok: false, msg: `Sale «${words(res.output)}». Debería salir «${exp}».` };
      const body = code.slice(code.indexOf('while'));
      if (!/avanzar\s*\(\s*\$minuto\s*\)/.test(body)) return { ok: false, msg: 'Usa tu función: $minuto = avanzar($minuto);' };
      return { ok: true, msg: 'El bucle termina.' };
    },
    hints: ['Dentro del while: <code>$minuto = avanzar($minuto);</code>', 'Después, si <code>$minuto == 0</code>, cambia <code>$hora</code> a 19 (o sal con <code>break</code>).', '<code>function avanzar($minuto) {\n    if ($minuto == 59) {\n        return 0;\n    }\n    return $minuto + 1;\n}\n$hora = 18;\n$minuto = 50;\nwhile ($hora == 18) {\n    echo "18:$minuto ";\n    $minuto = avanzar($minuto);\n    if ($minuto == 0) {\n        $hora = 19;\n    }\n}\necho "19:00";</code>'],
  },
};
