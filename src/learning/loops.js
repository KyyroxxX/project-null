// Retos rápidos del Capítulo II · El Bucle de Vigilia: módulo, while con contador, for y funciones.
// Misma convención que challenges.js: la última pista contiene la solución completa.
import { runPHP } from '../lang/php/interpreter.js';

const pick = (rng, a) => a[Math.floor(rng() * a.length)];
const int = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const ok = (m) => ({ ok: true, msg: m }), no = (m) => ({ ok: false, msg: m });
const words = (s) => String(s).trim().split(/\s+/).filter(Boolean);
const VECINOS = ['Maren', 'Tobin', 'Hollis', 'Aldric', 'Imelda', 'Brisa'];

// Ejecuta el código del jugador seguido de un arnés propio (llamadas nuevas que el jugador no ha visto)
const emsg = (r) => r.error.code === 'timeout' ? 'El bucle no termina nunca.' : (r.error.phpMessage || r.error.message || 'Error');
const withHarness = (code, harness) => runPHP(code + '\n' + harness, { maxSteps: 20000 });

export const LOOPS = {
  condicionales: [
    (rng, ctx) => { const s = int(rng, 1, 59); return {
      title: 'Tic o tac', prompt: `${ctx.flavor} Si <code>$segundo</code> (ahora ${s}) es par muestra <em>tic</em>; si es impar, <em>tac</em>. Un número es par si <code>$segundo % 2 == 0</code>.<br>Se comprobará con otros valores.`,
      vars: { segundo: s }, showVars: true, starter: 'if (█) {\n    \n} else {\n    \n}',
      check: (r, code) => {
        for (const t of [0, 1, 2, 7, 58]) {
          const o = runPHP(code, { vars: { segundo: t } }).output.trim();
          const exp = t % 2 === 0 ? 'tic' : 'tac';
          if (o !== exp) return no(`Con $segundo = ${t} sale «${o}»; debería salir «${exp}».`);
        }
        return /%/.test(code) ? ok('El péndulo vuelve a oscilar.') : no('Usa el operador % (resto de la división).');
      },
      hints: ['<code>%</code> da el resto: <code>7 % 2</code> es 1.', '<code>if ($segundo % 2 == 0) {\n    echo "tic";\n} else {\n    echo "tac";\n}</code>'], expectedTime: 30 }; },
  ],
  bucles: [
    (rng, ctx) => { const n = int(rng, 4, 9); const exp = Array.from({ length: n }, (_, i) => i + 1).join(' '); return {
      title: 'Cuenta las vueltas', prompt: `${ctx.flavor} Con un <code>while</code>, muestra los números del 1 al <code>$vueltas</code> (ahora ${n}) separados por un espacio.`,
      vars: { vueltas: n }, showVars: true, starter: '$i = 1;\nwhile (█) {\n    echo $i . " ";\n    \n}',
      check: (r, code) => {
        if (!/while/.test(code)) return no('Usa while.');
        if (r.error) return no(emsg(r));
        if (words(r.output).join(' ') !== exp) return no(`Salida «${r.output.trim()}»; debería ser «${exp}». ¿Avanza $i en cada vuelta?`);
        const o2 = runPHP(code, { vars: { vueltas: 3 }, maxSteps: 20000 });
        return words(o2.output).join(' ') === '1 2 3' ? ok('Cada vuelta, contada.') : no('Con $vueltas = 3 no sale «1 2 3»: usa la variable como límite.');
      },
      hints: ['La condición: <code>$i &lt;= $vueltas</code>. Y no olvides <code>$i++</code>.', '<code>$i = 1;\nwhile ($i &lt;= $vueltas) {\n    echo $i . " ";\n    $i++;\n}</code>'], expectedTime: 30 }; },
  ],
  for: [
    (rng, ctx) => { const h = int(rng, 3, 9); return {
      title: 'Las campanadas', prompt: `${ctx.flavor} Con un <code>for</code>, haz sonar <em>¡Dong!</em> tantas veces como indica <code>$hora</code> (ahora ${h}), separadas por un espacio.`,
      vars: { hora: h }, showVars: true, starter: 'for (█) {\n    echo "¡Dong! ";\n}',
      check: (r, code) => {
        if (!/for\s*\(/.test(code)) return no('Usa un bucle for.');
        if (r.error) return no(emsg(r));
        const n = (r.output.match(/¡Dong!/g) || []).length;
        if (n !== h) return no(`Han sonado ${n} campanadas; deberían ser ${h}. ¿Empiezas en 1 y llegas con <=?`);
        const o2 = runPHP(code, { vars: { hora: 2 }, maxSteps: 20000 });
        return (o2.output.match(/¡Dong!/g) || []).length === 2 ? ok('La torre da la hora.') : no('Con $hora = 2 no suenan 2: usa la variable como límite.');
      },
      hints: ['Tres partes separadas por <code>;</code>: inicio, condición y paso.', '<code>for ($i = 1; $i &lt;= $hora; $i++) {\n    echo "¡Dong! ";\n}</code>'], expectedTime: 28 }; },
    (rng, ctx) => { const a = int(rng, 2, 5), b = a + int(rng, 3, 5); let sum = 0; for (let i = a; i <= b; i++) sum += i; return {
      title: 'Suma de minutos', prompt: `${ctx.flavor} Con un <code>for</code>, suma en <code>$total</code> todos los números desde ${a} hasta ${b} (ambos incluidos) y muestra el total.`,
      starter: '$total = 0;\nfor (█) {\n    \n}\necho $total;',
      check: (r, code) => /for\s*\(/.test(code) && r.output.trim() === String(sum) ? ok('El reloj cuadra sus cuentas.') : no(r.error ? emsg(r) : `Salida «${r.output.trim()}»; debería ser ${sum}.`),
      hints: ['Dentro del bucle: <code>$total = $total + $i;</code> (o <code>$total += $i;</code>).', `<code>$total = 0;\nfor ($i = ${a}; $i &lt;= ${b}; $i++) {\n    $total += $i;\n}\necho $total;</code>`], expectedTime: 32 }; },
  ],
  funciones: [
    (rng, ctx) => { const k = int(rng, 2, 4); return {
      title: 'Devuelve, no muestres', prompt: `${ctx.flavor} Escribe la función <code>multiplicar($n)</code> que <em>devuelva</em> <code>$n</code> multiplicado por ${k}. Se llamará con otros números.`,
      starter: 'function multiplicar($n) {\n    █\n}',
      check: (r, code) => {
        if (r.error) return no(emsg(r));
        if (!/return/.test(code)) return no('Una función devuelve con return; echo solo muestra.');
        const o = withHarness(code, 'echo multiplicar(3) . "|" . multiplicar(10);');
        if (o.error) return no(emsg(o));
        return o.output === `${3 * k}|${10 * k}` ? ok('Lo que entra, sale transformado.') : no(`multiplicar(3) y multiplicar(10) dan «${o.output}»; deberían dar ${3 * k} y ${10 * k}.`);
      },
      hints: ['<code>return $n * ...;</code>', `<code>function multiplicar($n) {\n    return $n * ${k};\n}</code>`], expectedTime: 25 }; },
    (rng, ctx) => { const v = pick(rng, VECINOS); return {
      title: 'Una función que decide', prompt: `${ctx.flavor} Completa <code>avanzar($minuto)</code>: devuelve el minuto siguiente, pero si <code>$minuto</code> es 59, devuelve 0. Después muestra <code>avanzar(59)</code>.`,
      starter: 'function avanzar($minuto) {\n    █\n}\necho avanzar(59);',
      check: (r, code) => {
        if (r.error) return no(emsg(r));
        const o = withHarness(code.replace(/echo\s+avanzar\(59\);?/, ''), 'echo avanzar(10) . "|" . avanzar(58) . "|" . avanzar(59);');
        if (o.error) return no(emsg(o));
        return o.output === '11|59|0' ? ok(`${v} oye pasar un minuto.`) : no(`avanzar(10), avanzar(58) y avanzar(59) dan «${o.output}»; deberían dar 11, 59 y 0.`);
      },
      hints: ['Primero el caso especial con un if; después el return normal.', '<code>function avanzar($minuto) {\n    if ($minuto == 59) {\n        return 0;\n    }\n    return $minuto + 1;\n}\necho avanzar(59);</code>'], expectedTime: 35 }; },
  ],
};
