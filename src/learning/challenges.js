// Generadores de retos cortos para las ventanas de reacción y la práctica adaptativa.
// Cada reto es PHP real y se valida ejecutándolo (a veces varias veces, con otros valores, para comprobar la lógica).
import { runPHP } from '../lang/php/interpreter.js';
import { LOOPS } from './loops.js';
import { STRINGS } from './strings.js';
import { QUICK } from './quick.js';
import { PArray } from '../lang/php/values.js';

const pick = (rng, a) => a[Math.floor(rng() * a.length)];
const int = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const v = (r, name) => r.vars[name];
const isNum = (x) => typeof x === 'number';
const has = (code, s) => code.replace(/\/\/.*$/gm, '').includes(s);

const WORDS = ['ruina', 'ceniza', 'alba', 'umbral', 'vigilia', 'eco', 'brasa', 'raíz', 'sello', 'índice'];

export const GENERATORS = {
  echo: [
    (rng, ctx) => { const w = pick(rng, WORDS); return {
      title: 'Devuelve el eco', prompt: `${ctx.flavor} Su grito se deshace si lo repites exacto.<br>Muestra con <code>echo</code> la palabra <em>${w}</em>.`,
      starter: 'echo "█";', check: (r) => r.output.trim() === w ? { ok: true, msg: 'El eco se anula.' } : { ok: false, msg: `Salida «${r.output}»; se esperaba «${w}».` },
      hints: ['La palabra va entre comillas, dentro del echo.', `<code>echo "${w}";</code>`], expectedTime: 10 }; },
    (rng, ctx) => { const a = pick(rng, WORDS), b = pick(rng, WORDS.filter(x => x !== a)); return {
      title: 'Doble palabra', prompt: `${ctx.flavor} Pronuncia dos palabras, una tras otra y sin espacio: <em>${a}</em> y <em>${b}</em>. Usa dos <code>echo</code>.`,
      starter: '', check: (r, code) => r.output === a + b ? ((code.match(/echo/g) || []).length >= 2 ? { ok: true, msg: 'Dos palabras, un escudo.' } : { ok: false, msg: 'Usa dos instrucciones echo.' }) : { ok: false, msg: `Salida «${r.output}»; se esperaba «${a + b}».` },
      hints: ['Cada instrucción termina en <code>;</code>.', `<code>echo "${a}";</code> y en la siguiente línea <code>echo "${b}";</code>`], expectedTime: 18 }; },
  ],
  variables: [
    (rng, ctx) => { const n = int(rng, 8, 24); return {
      title: 'Alza el escudo', prompt: `${ctx.flavor} El golpe tiene una fuerza de <em>${n}</em>.<br>Crea la variable <code>$escudo</code> con un valor de al menos ${n}.`,
      starter: '$escudo = █;', check: (r) => isNum(v(r, 'escudo')) && v(r, 'escudo') >= n ? { ok: true, msg: `Escudo de ${v(r, 'escudo')}.` } : { ok: false, msg: v(r, 'escudo') === undefined ? 'No existe $escudo.' : `$escudo vale ${v(r, 'escudo')}: no basta.` },
      hints: ['Una variable empieza por <code>$</code> y recibe su valor con <code>=</code>.', `<code>$escudo = ${n};</code>`], expectedTime: 12 }; },
    (rng, ctx) => { const x = int(rng, 20, 40), d = int(rng, 3, 9); return {
      title: 'Rebaja el golpe', prompt: `${ctx.flavor} La variable <code>$golpe</code> ya vale <em>${x}</em>.<br>Réstale ${d} y guarda el resultado en la propia <code>$golpe</code>.`,
      vars: { golpe: x }, showVars: true, starter: '$golpe = █', check: (r, code) => v(r, 'golpe') === x - d ? (/\$golpe\s*(-=|=\s*\$golpe\s*-)/.test(code) ? { ok: true, msg: `Golpe reducido a ${x - d}.` } : { ok: false, msg: 'Usa la propia $golpe en la operación, no escribas el número final.' }) : { ok: false, msg: `$golpe vale ${v(r, 'golpe')}; debería valer ${x - d}.` },
      hints: ['Puedes usar una variable en el lado derecho de su propia asignación.', `<code>$golpe = $golpe - ${d};</code> (o <code>$golpe -= ${d};</code>)`], expectedTime: 18 }; },
    (rng, ctx) => { const w = pick(rng, WORDS); return {
      title: 'Nombra el sello', prompt: `${ctx.flavor} Guarda la palabra <em>${w}</em> en <code>$sello</code> y muéstrala con echo usando la variable.`,
      starter: '', check: (r, code) => v(r, 'sello') === w && r.output.trim() === w && /echo\s+\$sello/.test(code) ? { ok: true, msg: 'Sello nombrado.' } : { ok: false, msg: v(r, 'sello') !== w ? `$sello debería valer "${w}".` : 'Haz echo de la variable, no del texto.' },
      hints: ['Primero asigna, después muestra.', `<code>$sello = "${w}";</code><br><code>echo $sello;</code>`], expectedTime: 20 }; },
  ],
  tipos: [
    (rng, ctx) => { const n = int(rng, 10, 90) + int(rng, 1, 9) / 10; return {
      title: 'El número exacto', prompt: `${ctx.flavor} Guarda en <code>$velocidad</code> el decimal <em>${String(n).replace('.', ',')}</em> (en PHP los decimales llevan punto).`,
      starter: '$velocidad = █;', check: (r) => v(r, 'velocidad') === n ? { ok: true, msg: 'Float exacto.' } : { ok: false, msg: `$velocidad vale ${v(r, 'velocidad')}.` },
      hints: ['En PHP el separador decimal es el punto.', `<code>$velocidad = ${n};</code>`], expectedTime: 12 }; },
    (rng, ctx) => ({
      title: 'Verdad o mentira', prompt: `${ctx.flavor} Crea <code>$activo</code> con el valor booleano verdadero (no el texto "true").`,
      starter: '$activo = █;', check: (r) => v(r, 'activo') === true ? { ok: true, msg: 'bool(true).' } : { ok: false, msg: typeof v(r, 'activo') === 'string' ? 'Eso es un texto entre comillas, no un booleano.' : 'Debe ser true.' },
      hints: ['Los booleanos se escriben sin comillas.', '<code>$activo = true;</code>'], expectedTime: 10 }),
  ],
  aritmetica: [
    (rng, ctx) => { const n = int(rng, 3, 5), d = int(rng, 4, 9); return {
      title: 'Cuenta los golpes', prompt: `${ctx.flavor} Llegan <em>${n}</em> zarpazos de <em>${d}</em> cada uno.<br>Guarda en <code>$total</code> el daño total usando <code>*</code>.`,
      starter: '$total = █;', check: (r, code) => v(r, 'total') === n * d ? (has(code, '*') ? { ok: true, msg: `Total: ${n * d}.` } : { ok: false, msg: 'Calcúlalo con *, no escribas el resultado.' }) : { ok: false, msg: `$total vale ${v(r, 'total')}.` },
      hints: ['La multiplicación es <code>*</code>.', `<code>$total = ${n} * ${d};</code>`], expectedTime: 14 }; },
    (rng, ctx) => { const a = int(rng, 13, 29), b = int(rng, 3, 6); return {
      title: 'Lo que sobra', prompt: `${ctx.flavor} Reparte <em>${a}</em> brasas entre <em>${b}</em> faroles.<br>Guarda en <code>$resto</code> las que sobran (operador <code>%</code>).`,
      starter: '$resto = █;', check: (r, code) => v(r, 'resto') === a % b ? (has(code, '%') ? { ok: true, msg: `Sobran ${a % b}.` } : { ok: false, msg: 'Usa el operador %.' }) : { ok: false, msg: `$resto vale ${v(r, 'resto')}; se esperaba ${a % b}.` },
      hints: ['<code>%</code> devuelve el resto de una división entera.', `<code>$resto = ${a} % ${b};</code>`], expectedTime: 16 }; },
    (rng, ctx) => { const a = int(rng, 2, 6), b = int(rng, 2, 5), c = int(rng, 2, 9); return {
      title: 'Orden de las leyes', prompt: `${ctx.flavor} Las variables <code>$base</code> (${a}), <code>$mult</code> (${b}) y <code>$extra</code> (${c}) ya existen.<br>Guarda en <code>$golpe</code>: base por mult, más extra.`,
      vars: { base: a, mult: b, extra: c }, showVars: true, starter: '$golpe = █;', check: (r, code) => v(r, 'golpe') === a * b + c && /\$base/.test(code) ? { ok: true, msg: `Golpe de ${a * b + c}.` } : { ok: false, msg: `$golpe vale ${v(r, 'golpe')}. Usa las variables.` },
      hints: ['El * se calcula antes que el +.', '<code>$golpe = $base * $mult + $extra;</code>'], expectedTime: 18 }; },
  ],
  concat: [
    (rng, ctx) => { const w = pick(rng, ['ALBA', 'ECO', 'RAÍZ', 'SELLO']); const cut = Math.ceil(w.length / 2); const a = w.slice(0, cut), b = w.slice(cut); return {
      title: 'Une la runa', prompt: `${ctx.flavor} <code>$a</code> vale "${a}" y <code>$b</code> vale "${b}".<br>Guarda en <code>$runa</code> las dos partes unidas.`,
      vars: { a, b }, showVars: true, starter: '$runa = █;', check: (r, code) => v(r, 'runa') === w ? (/\$a\s*\.\s*\$b/.test(code) ? { ok: true, msg: `Runa ${w}.` } : { ok: false, msg: 'Únelas con el operador . usando las variables.' }) : { ok: false, msg: `$runa vale ${JSON.stringify(v(r, 'runa'))}.` },
      hints: ['En PHP se une texto con el punto <code>.</code>', '<code>$runa = $a . $b;</code>'], expectedTime: 14 }; },
    (rng, ctx) => ({
      title: 'Preséntate', prompt: `${ctx.flavor} <code>$nombre</code> vale "Vey".<br>Muestra exactamente <em>Soy Vey</em> uniendo el texto "Soy " con la variable.`,
      vars: { nombre: 'Vey' }, showVars: true, starter: 'echo █;', check: (r, code) => r.output === 'Soy Vey' ? (has(code, '$nombre') ? { ok: true, msg: 'Te reconoce.' } : { ok: false, msg: 'Usa la variable $nombre.' }) : { ok: false, msg: `Salida «${r.output}».` },
      hints: ['Ojo con el espacio después de "Soy".', '<code>echo "Soy " . $nombre;</code>'], expectedTime: 16 }),
  ],
  comillas: [
    (rng, ctx) => { const n = int(rng, 10, 99); return {
      title: 'El símbolo literal', prompt: `${ctx.flavor} <code>$puntos</code> vale ${n}. Muestra exactamente:<pre>La variable $puntos vale ${n}</pre>El primer <code>$puntos</code> debe aparecer como texto; el segundo, como valor.`,
      vars: { puntos: n }, showVars: true, starter: 'echo "█";', check: (r) => r.output === `La variable $puntos vale ${n}` ? { ok: true, msg: 'Escapado con precisión.' } : { ok: false, msg: `Salida «${r.output}».` },
      hints: ['Dentro de comillas dobles, <code>\\$</code> muestra un dólar literal.', `<code>echo "La variable \\$puntos vale $puntos";</code>`], expectedTime: 25 }; },
    (rng, ctx) => { const n = int(rng, 2, 9); return {
      title: 'Interpolación', prompt: `${ctx.flavor} <code>$velas</code> vale ${n}. Muestra <em>Quedan ${n} velas</em> metiendo la variable dentro de unas comillas dobles, sin usar el punto.`,
      vars: { velas: n }, showVars: true, starter: 'echo █;', check: (r, code) => r.output === `Quedan ${n} velas` ? (!/["']\s*\./.test(code) && !/\.\s*["$]/.test(code) ? { ok: true, msg: 'Interpolado.' } : { ok: false, msg: 'Hazlo sin el operador punto: dentro de las comillas dobles.' }) : { ok: false, msg: `Salida «${r.output}».` },
      hints: ['Con comillas dobles, PHP sustituye <code>$velas</code> por su valor.', '<code>echo "Quedan $velas velas";</code>'], expectedTime: 16 }; },
    (rng, ctx) => ({
      title: 'La comilla rebelde', prompt: `${ctx.flavor} Muestra exactamente <em>Mario Kart's scores</em> usando comillas <strong>simples</strong> para el texto.`,
      starter: "echo '█';", check: (r, code) => r.output === "Mario Kart's scores" ? (/echo\s*'/.test(code) ? { ok: true, msg: 'Comilla escapada.' } : { ok: false, msg: 'Usa comillas simples para el texto.' }) : { ok: false, msg: `Salida «${r.output}».` },
      hints: ['Una comilla simple dentro de comillas simples se escapa con <code>\\</code>.', "<code>echo 'Mario Kart\\'s scores';</code>"], expectedTime: 18 }),
  ],
  constantes: [
    (rng, ctx) => { const n = int(rng, 2, 9); return {
      title: 'La ley inmutable', prompt: `${ctx.flavor} Declara la constante <code>LIMITE</code> con el valor ${n} y muéstrala con echo.`,
      starter: '', check: (r, code) => r.output.trim() === String(n) && /const\s+LIMITE/.test(code) ? { ok: true, msg: 'Ley fijada.' } : { ok: false, msg: /const\s+LIMITE/.test(code) ? `Salida «${r.output}».` : 'Declárala con const, sin $.' },
      hints: ['Las constantes no llevan <code>$</code>.', `<code>const LIMITE = ${n};</code><br><code>echo LIMITE;</code>`], expectedTime: 18 }; },
  ],
  booleanos: [
    (rng, ctx) => { const hp = int(rng, 10, 60), lim = 30; return {
      title: '¿Estás en peligro?', prompt: `${ctx.flavor} <code>$vida</code> vale ${hp}. Guarda en <code>$peligro</code> el resultado de comprobar si <code>$vida</code> es menor que ${lim}.`,
      vars: { vida: hp }, showVars: true, starter: '$peligro = █;', check: (r, code) => v(r, 'peligro') === (hp < lim) && /\$vida\s*</.test(code) ? { ok: true, msg: `Comparación: ${hp < lim}.` } : { ok: false, msg: 'Compara $vida con < y guarda el resultado.' },
      hints: ['Una comparación ya es un valor true o false.', `<code>$peligro = $vida &lt; ${lim};</code>`], expectedTime: 16 }; },
    (rng, ctx) => ({
      title: 'Idénticos', prompt: `${ctx.flavor} <code>$a</code> vale el número 5 y <code>$b</code> el texto "5". Guarda en <code>$iguales</code> si son <em>idénticos</em> (mismo valor y mismo tipo).`,
      vars: { a: 5, b: '5' }, showVars: true, starter: '$iguales = █;', check: (r, code) => v(r, 'iguales') === false && has(code, '===') ? { ok: true, msg: 'No lo son: distinto tipo.' } : { ok: false, msg: 'Usa el operador de identidad ===.' },
      hints: ['<code>==</code> compara el valor; <code>===</code>, valor y tipo.', '<code>$iguales = $a === $b;</code>'], expectedTime: 16 }),
  ],
  condicionales: [
    (rng, ctx) => { const hp = int(rng, 10, 70); return {
      title: 'Decide', prompt: `${ctx.flavor} Según <code>$vida</code> (ahora ${hp}): si es menor que 40 muestra <em>curar</em>; si no, muestra <em>atacar</em>.<br>Se comprobará con otros valores.`,
      vars: { vida: hp }, showVars: true, starter: 'if (█) {\n    \n} else {\n    \n}',
      check: (r, code) => {
        for (const test of [5, 39, 40, 80]) {
          const o = runPHP(code, { vars: { vida: test } }).output.trim();
          const exp = test < 40 ? 'curar' : 'atacar';
          if (o !== exp) return { ok: false, msg: `Con $vida = ${test} sale «${o}»; debería salir «${exp}».` };
        }
        return { ok: true, msg: 'Decide bien en todos los casos.' };
      },
      hints: ['La condición va entre paréntesis: <code>$vida &lt; 40</code>.', 'Dentro de cada bloque, un <code>echo</code>.', '<code>if ($vida &lt; 40) {\n    echo "curar";\n} else {\n    echo "atacar";\n}</code>'], expectedTime: 35 }; },
  ],
};


// Depurar: código copiado con errores que hay que corregir. Se valida por la salida.
const BROKEN = [
  { code: '$vida = 50\necho $vida;', out: '50', why: 'Falta un <code>;</code> al final de la primera línea.' },
  { code: 'vida = 30;\necho $vida;', out: '30', why: 'A la variable de la primera línea le falta el <code>$</code>.' },
  { code: 'echo "Hola;', out: 'Hola', why: 'La comilla de cierre está mal colocada.' },
  { code: '$a = 5;\n$b = 3;\necho $a + $b', out: '8', why: 'La última instrucción no tiene <code>;</code>.' },
  { code: "$nombre = 'Vey';\necho 'Soy $nombre';", out: 'Soy Vey', why: 'Con comillas simples la variable no se sustituye: usa dobles o concatena.' },
  { code: '$x = 10;\nif ($x = 5) {\n    echo "cinco";\n} else {\n    echo "otro";\n}', out: 'otro', why: 'Dentro del if hay una asignación (<code>=</code>) en vez de una comparación (<code>==</code>).' },
  { code: '$total = "3" . "4";\necho $total * 2;', out: '14', why: 'El punto concatena ("34"); para sumar hace falta <code>+</code>.' },
  { code: '$runa = "AL"\n$runa .= "BA";\necho $runa;', out: 'ALBA', why: 'A la primera línea le falta el <code>;</code>.' },
];
GENERATORS.depurar = [
  (rng, ctx) => { const b = BROKEN[Math.floor(rng() * BROKEN.length)]; return {
    title: 'Corrige la copia', prompt: `${ctx.flavor} Este código está mal copiado. Corrígelo para que muestre exactamente <em>${b.out}</em>.`,
    starter: b.code, check: (r) => r.output.trim() === b.out ? { ok: true, msg: 'Copia corregida.' } : { ok: false, msg: `Salida «${r.output}»; debería ser «${b.out}».` },
    hints: ['Ejecuta primero: el mensaje de error te dice la línea.', b.why], expectedTime: 25 }; },
];

// Retos rápidos del Desafío I (arrays, clases, objetos…)
Object.assign(GENERATORS, QUICK);
// Retos del Capítulo II (módulo, while con contador, for, funciones): se suman a los que ya hay
for (const pack of [LOOPS, STRINGS]) for (const [k, gens] of Object.entries(pack)) GENERATORS[k] = [...(GENERATORS[k] || []), ...gens];

export function makeChallenge(concept, rng = Math.random, ctx = {}) {
  const gens = GENERATORS[concept] || GENERATORS.echo;
  const g = gens[Math.floor(rng() * gens.length)];
  const t = g(rng, { flavor: ctx.flavor || '' });
  return { concepts: [concept], ...t };
}

export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
}
export { PArray };
