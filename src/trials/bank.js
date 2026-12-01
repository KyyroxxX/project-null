// Banco de ejercicios del Desafío I. Cubre el temario completo (T1–T23, ver docs/DESAFIO_I_TEMARIO.md).
// Cada generador devuelve una tarea del Grimorio: { id, topic, title, concepts, expectedTime, prompt, starter, check, hints }.
// Las comprobaciones ejecutan el código del jugador en el intérprete aislado y, para las clases,
// le añaden un arnés de pruebas con objetos nuevos: no basta con imprimir el texto esperado, tiene que funcionar.
import { runPHP } from '../lang/php/interpreter.js';
import { esc } from '../ui/dom.js';

const pick = (rng, a) => a[Math.floor(rng() * a.length)];
const int = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const shuffle = (rng, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pre = (s) => `<pre>${esc(s)}</pre>`;
const MARK = '@@ARNES@@';

// Quita las etiquetas de PHP para poder añadir pruebas detrás
export function stripTags(code) { return code.replace(/^\s*<\?php/, '').replace(/\?>\s*$/, ''); }
// Ejecuta el código del jugador + un arnés. Devuelve { user, harness, error, r }
export function runWith(code, harness, opts = {}) {
  const src = stripTags(code) + `\necho "${MARK}";\n` + harness;
  const r = runPHP(src, { maxSteps: 60000, seed: 7, ...opts });
  const [user, h = ''] = r.output.split(MARK);
  return { user, harness: h, error: r.error, r, reachedHarness: r.output.includes(MARK) };
}
const norm = (s) => String(s).replace(/<br\s*\/?>/gi, '\n').replace(/\r/g, '').split('\n').map(l => l.trim()).filter(Boolean).join('\n');
const errMsg = (e) => ({ ok: false, msg: e.message + (e.explanation ? ' — ' + e.explanation : '') });

// ── Temas: misma estructura del examen, distinto disfraz. Entrenan la transferencia, no la memoria. ──
export const THEMES = {
  automata: { A: 'Automata', a: 'automata', As: 'autómatas', B: 'Duelo', b: 'duelo', Bs: 'duelos', C: 'Torneo', c: 'torneo', D: 'Arena', d: 'arena', prop: 'fuerza', propD: 'desgaste', unit: 'de fuerza', un: 'Un', primer: 'Primer', segundo: 'Segundo',
    names: ['Custodio', 'Bastión', 'Cerrojo', 'Atalaya', 'Yunque', 'Heraldo'], places: ['Arena de Sal', 'Foso Gris', 'Patio de Bronce'] },
  jinete: { A: 'Jinete', a: 'jinete', As: 'jinetes', B: 'Justa', b: 'justa', Bs: 'justas', C: 'Torneo', c: 'torneo', D: 'Pista', d: 'pista', prop: 'velocidad', propD: 'barro', unit: 'leguas por hora', un: 'Una', primer: 'Primera', segundo: 'Segunda',
    names: ['Aldric', 'Maren', 'Ilse', 'Tomás', 'Brena', 'Osric'], places: ['Pista del Alba', 'Lodazal', 'Camino Real'] },
  barco: { A: 'Barco', a: 'barco', As: 'barcos', B: 'Regata', b: 'regata', Bs: 'regatas', C: 'Liga', c: 'liga', D: 'Corriente', d: 'corriente', prop: 'nudos', propD: 'oleaje', unit: 'nudos', un: 'Una', primer: 'Primera', segundo: 'Segunda',
    names: ['Gaviota', 'Ancla Negra', 'Marea', 'Sirena', 'Albatros', 'Bruma'], places: ['Estrecho', 'Bahía Muerta', 'Cabo Norte'] },
  coche: { A: 'Coche', a: 'coche', As: 'coches', B: 'Carrera', b: 'carrera', Bs: 'carreras', C: 'Campeonato', c: 'campeonato', D: 'Circuito', d: 'circuito', prop: 'velocidad', propD: 'curvas', unit: 'km/h', un: 'Una', primer: 'Primera', segundo: 'Segunda',
    names: ['Rayo', 'Trueno', 'Centella', 'Cometa', 'Relámpago', 'Bólido'], places: ['Monza', 'Montmeló', 'Mónaco'] },
  cocinero: { A: 'Cocinero', a: 'cocinero', As: 'cocineros', B: 'Duelo', b: 'duelo', Bs: 'duelos', C: 'Certamen', c: 'certamen', D: 'Cocina', d: 'cocina', prop: 'puntuacion', propD: 'dificultad', unit: 'puntos', un: 'Un', primer: 'Primer', segundo: 'Segundo',
    names: ['Ana', 'Bruno', 'Carla', 'Dario', 'Elena', 'Fermín'], places: ['Cocina Vieja', 'Fogón Real', 'Horno Negro'] },
};
export const themeOf = (id) => THEMES[id] || THEMES.automata;

// ═════════════════ FUNDAMENTOS (T1–T11) ═════════════════
export const BASICS = {
  // T1 · echo dentro de HTML
  html(rng) {
    const n = pick(rng, ['Vey', 'Ordo', 'Maren', 'Miguel']), t = pick(rng, ['El Hemiciclo', 'Galería de los Ecos', 'La Primera Prueba']);
    return {
      id: 'html', topic: 'T1', concepts: ['echo'], title: 'Palabras en la piedra', expectedTime: 70,
      prompt: `La placa muestra lo que tu <code>echo</code> escriba, <em>con etiquetas HTML</em>.<br>Ya existe <code>$nombre = "${n}"</code>.<br>Muestra un título <code>&lt;h2&gt;${t}&lt;/h2&gt;</code> y, debajo, un párrafo <code>&lt;p&gt;</code> que diga <em>Bienvenido, ${n}</em> usando la variable. Separa las dos líneas con <code>&lt;br&gt;</code>.`,
      vars: { nombre: n }, showVars: true, starter: `echo "<h2>█</h2>";\n`,
      check: (res, code) => {
        if (res.error) return errMsg(res.error);
        const o = res.output.replace(/\s+/g, ' ');
        if (!o.includes(`<h2>${t}</h2>`)) return { ok: false, msg: `Falta el título exacto <h2>${t}</h2>.` };
        if (!/<br\s*\/?>/i.test(o)) return { ok: false, msg: 'Separa las líneas con <br>.' };
        if (!o.includes(`<p>Bienvenido, ${n}</p>`)) return { ok: false, msg: `Falta el párrafo <p>Bienvenido, ${n}</p>.` };
        const r2 = runPHP(code, { vars: { nombre: 'Zed' } });
        if (!r2.output.includes('Bienvenido, Zed')) return { ok: false, msg: 'Has escrito el nombre a mano: usa la variable $nombre.' };
        return { ok: true, msg: 'La placa se ilumina.' };
      },
      hints: ['El HTML va dentro de las comillas, como cualquier texto.', `Une con punto: <code>"&lt;p&gt;Bienvenido, " . $nombre . "&lt;/p&gt;"</code>`, `<code>echo "&lt;h2&gt;${t}&lt;/h2&gt;&lt;br&gt;";\necho "&lt;p&gt;Bienvenido, " . $nombre . "&lt;/p&gt;";</code>`],
    };
  },
  // T2 + T3 · const y echo con comas
  constantes(rng) {
    const P = pick(rng, ['Norte', 'Sur', 'del Alba', 'Sellada']), L = int(rng, 3, 9);
    return {
      id: 'constantes', topic: 'T2', concepts: ['constantes', 'concat'], title: 'Lo que no cambia', expectedTime: 70,
      prompt: `Declara dos constantes con <code>const</code>: <code>PUERTA</code> con el texto <em>"${P}"</em> y <code>NIVEL</code> con el número <em>${L}</em>.<br>Después muéstralas con <em>un solo</em> <code>echo</code> que reciba varios valores <em>separados por comas</em>, para que salga:<pre>Puerta ${P}, nivel ${L}</pre>`,
      starter: 'const PUERTA = █;\n',
      check: (res, code) => {
        if (res.error) return errMsg(res.error);
        if (!/const\s+PUERTA\s*=/.test(code) || !/const\s+NIVEL\s*=/.test(code)) return { ok: false, msg: 'Declara PUERTA y NIVEL con const.' };
        if (res.vars.PUERTA !== undefined) return { ok: false, msg: 'Las constantes no llevan $.' };
        if (!/echo\s+[^;]*,[^;]*;/.test(code)) return { ok: false, msg: 'Usa un echo con valores separados por comas: echo "a", B, "c";' };
        if (res.output.trim() !== `Puerta ${P}, nivel ${L}`) return { ok: false, msg: `La salida es «${res.output}». Debe ser «Puerta ${P}, nivel ${L}».` };
        if (!/echo[^;]*PUERTA[^;]*NIVEL/.test(code)) return { ok: false, msg: 'Usa las constantes dentro del echo, no el texto escrito a mano.' };
        return { ok: true, msg: 'Lo que no cambia, sostiene.' };
      },
      hints: ['Una constante: <code>const NOMBRE = valor;</code> (sin $).', 'echo con comas: <code>echo "Puerta ", PUERTA, ", nivel ", NIVEL;</code>'],
    };
  },
  // T4 · comillas simples y dobles, escapes
  comillas(rng) {
    const v = int(rng, 20, 99), who = pick(rng, ["D'Arcy", "O'Brien", "L'Ombre"]);
    const whoEsc = who.replace("'", "\\'");
    return {
      id: 'comillas', topic: 'T4', concepts: ['comillas'], title: 'El espejo de las comillas', expectedTime: 90,
      prompt: `Existe <code>$puntos = ${v}</code>. El espejo pide tres líneas (sepáralas con <code>&lt;br&gt;</code>):<pre>La variable $puntos vale ${v}\nSir ${who}\n"Hemiciclo"</pre>1. La primera muestra el nombre <code>$puntos</code> literal y después su valor real.<br>2. La segunda, con <em>comillas simples</em> (tendrás que escapar el apóstrofo).<br>3. La tercera incluye las comillas dobles.`,
      vars: { puntos: v }, showVars: true, starter: `echo 'La variable $puntos vale ' . $puntos . "<br>";\n█`,
      check: (res, code) => {
        if (res.error) return errMsg(res.error);
        const lines = norm(res.output).split('\n');
        if (lines[0] !== `La variable $puntos vale ${v}`) return { ok: false, msg: `Primera línea: «${lines[0] || ''}».` };
        if (lines[1] !== `Sir ${who}`) return { ok: false, msg: `Segunda línea: «${lines[1] || ''}». Debe ser «Sir ${who}».` };
        if (!code.includes(`'Sir ${whoEsc}'`)) return { ok: false, msg: `La segunda línea va con comillas simples: 'Sir ${whoEsc}'.` };
        if (lines[2] !== '"Hemiciclo"') return { ok: false, msg: `Tercera línea: «${lines[2] || ''}». Debe mostrar "Hemiciclo" con sus comillas.` };
        const r2 = runPHP(code, { vars: { puntos: 7 } });
        if (!norm(r2.output).startsWith('La variable $puntos vale 7')) return { ok: false, msg: 'El valor debe salir de $puntos, no escrito a mano.' };
        return { ok: true, msg: 'El espejo devuelve tu reflejo exacto.' };
      },
      hints: [`Entre comillas simples, <code>\\'</code> es un apóstrofo: <code>'Sir ${esc(whoEsc)}'</code>.`, 'Para mostrar comillas dobles, enciérralas en simples: <code>\'"Hemiciclo"\'</code> o escápalas: <code>"\\"Hemiciclo\\""</code>.', `<code>echo 'Sir ${esc(whoEsc)}' . "&lt;br&gt;";\necho '"Hemiciclo"';</code>`],
    };
  },
  // T5 · tipos (y el error de la coma decimal)
  tipos(rng) {
    const e = int(rng, 20, 90), d = (int(rng, 10, 39) * 10 + int(rng, 1, 9)) / 10;
    const dc = String(d).replace('.', ',');
    return {
      id: 'tipos', topic: 'T5', concepts: ['tipos', 'depurar'], title: 'Cuatro tipos, un error', expectedTime: 80,
      prompt: `Este código del Examinador no arranca. Arréglalo sin cambiar los valores y muestra el tipo del decimal con <code>var_dump</code>.<br><br>Debe quedar: un entero <em>${e}</em>, un decimal <em>${dc}</em> (¡en PHP!), un texto <em>"Hemiciclo"</em> y un booleano verdadero.`,
      starter: `$edad = ${e};\n$velocidad = ${dc};\n$sala = "Hemiciclo";\n$abierta = "true";\nvar_dump($velocidad);`,
      check: (res) => {
        if (res.error) return errMsg(res.error);
        const v = res.vars;
        if (v.edad !== e) return { ok: false, msg: `$edad debe ser el entero ${e}.` };
        if (v.velocidad !== d) return { ok: false, msg: `$velocidad debe ser el decimal ${d} (con punto).` };
        if (v.sala !== 'Hemiciclo') return { ok: false, msg: '$sala debe ser "Hemiciclo".' };
        if (v.abierta !== true) return { ok: false, msg: '"true" con comillas es un texto. El booleano va sin comillas.' };
        if (!/float\(/.test(res.output)) return { ok: false, msg: 'Falta var_dump($velocidad).' };
        return { ok: true, msg: 'Cada valor en su tipo.' };
      },
      hints: ['Los decimales en PHP se escriben con punto.', '<code>$abierta = true;</code> sin comillas.'],
    };
  },
  // T6 · arrays indexados y foreach con índice
  arrays(rng) {
    const pool = ['Corcel de Ceniza', 'Lobo Gris', 'Carro de Hueso', 'Grifo Mudo', 'Mula Sabia', 'Ciervo de Bruma', 'Draco Viejo'];
    const items = shuffle(rng, pool).slice(0, int(rng, 3, 4));
    const name = pick(rng, ['$monturas', '$establo', '$cuadra']);
    const exp = items.map((x, i) => `${i} --> ${x}`).join('\n');
    return {
      id: 'arrays', topic: 'T6', concepts: ['arrays'], title: 'El establo numerado', expectedTime: 90,
      prompt: `Crea el array <code>${name}</code> con estos valores, en orden: ${items.map(x => `<em>"${x}"</em>`).join(', ')}.<br>Recórrelo con <code>foreach</code> mostrando el <em>índice</em> y el <em>valor</em> así, una línea por elemento (con <code>&lt;br&gt;</code>):${pre(exp)}`,
      starter: `${name} = array(█);\nforeach (${name} as $indice => $valor) {\n    \n}`,
      check: (res, code) => {
        if (res.error) return errMsg(res.error);
        if (!/foreach\s*\(/.test(code)) return { ok: false, msg: 'Recorre el array con foreach.' };
        if (!/=>\s*\$/.test(code.split('foreach')[1] || '')) return { ok: false, msg: 'Usa la forma foreach ($array as $indice => $valor).' };
        if (norm(res.output) !== exp) return { ok: false, msg: `La salida no coincide:${pre(norm(res.output))}` };
        if (code.includes(`"0 --> `) || code.includes(`'0 --> `)) return { ok: false, msg: 'No escribas los índices a mano: salen de $indice.' };
        return { ok: true, msg: 'Cada montura en su establo.' };
      },
      hints: ['<code>array("a", "b")</code> y <code>["a", "b"]</code> son lo mismo.', 'Dentro del foreach: <code>echo $indice . " --&gt; " . $valor . "&lt;br&gt;";</code>'],
    };
  },
  // T7 · asociativos y multidimensionales: foreach anidado
  multidim(rng) {
    const riders = shuffle(rng, ['ALDRIC', 'MAREN', 'TOBIN', 'ILSE', 'HOLLIS']).slice(0, 2);
    const pool = shuffle(rng, ['Lobo Gris', 'Carro de Hueso', 'Grifo Mudo', 'Mula Sabia', 'Ciervo de Bruma', 'Corcel de Ceniza']);
    const data = { [riders[0]]: pool.slice(0, 2), [riders[1]]: pool.slice(2, 4) };
    const exp = Object.entries(data).flatMap(([k, v]) => v.map((x, i) => `${k} --> ${i} --> ${x}`)).join('\n');
    return {
      id: 'multidim', topic: 'T7', concepts: ['multidim'], title: 'Monturas desbloqueadas', expectedTime: 120,
      prompt: `Crea <code>$desbloqueadas</code>: un array <em>asociativo</em> cuya clave es el nombre del jinete y cuyo valor es un array con sus monturas:<pre>${Object.entries(data).map(([k, v]) => `"${k}" => ${v.map(x => `"${x}"`).join(', ')}`).join('\n')}</pre>Recórrelo con dos <code>foreach</code> anidados para mostrar:${pre(exp)}`,
      starter: `$desbloqueadas = [\n    "${riders[0]}" => [█],\n];\n`,
      check: (res, code) => {
        if (res.error) return errMsg(res.error);
        if ((code.match(/foreach\s*\(/g) || []).length < 2) return { ok: false, msg: 'Necesitas un foreach dentro de otro.' };
        if (norm(res.output) !== exp) return { ok: false, msg: `La salida no coincide:${pre(norm(res.output))}` };
        return { ok: true, msg: 'Las monturas responden a sus dueños.' };
      },
      hints: ['El foreach de fuera da <code>$jinete =&gt; $monturas</code>; el de dentro recorre <code>$monturas as $i =&gt; $montura</code>.', '<code>foreach ($desbloqueadas as $jinete =&gt; $monturas) {\n  foreach ($monturas as $i =&gt; $m) {\n    echo $jinete . " --&gt; " . $i . " --&gt; " . $m . "&lt;br&gt;";\n  }\n}</code>'],
    };
  },
  // T8 · tres niveles + print_r dentro de <pre>
  tresniveles(rng) {
    const [A, Bn] = shuffle(rng, ['CASA DEL ALBA', 'CASA DEL OCASO', 'GUARDIA GRIS', 'ORDEN DEL FARO']).slice(0, 2);
    const names = shuffle(rng, ['Ilse', 'Osric', 'Brena', 'Tomás', 'Aldric', 'Maren', 'Hollis', 'Nadia']);
    const d = (i) => int(rng, 1, 30) + i * 31;
    const m = { [A]: { Titulares: { [d(0)]: names[0], [d(1)]: names[1] }, Suplentes: { [d(2)]: names[2] } }, [Bn]: { Titulares: { [d(0)]: names[3], [d(1)]: names[4] }, Suplentes: { [d(2)]: names[5] } } };
    const php = `$escuadras = [\n${Object.entries(m).map(([k, v]) => `    '${k}' => [\n${Object.entries(v).map(([g, ps]) => `        '${g}' => [${Object.entries(ps).map(([n, p]) => `${n} => '${p}'`).join(', ')}]`).join(',\n')}\n    ]`).join(',\n')}\n];`;
    const ref = runPHP(php + '\necho "<pre>"; print_r($escuadras); echo "</pre>";').output;
    const sup = Object.entries(m[Bn].Suplentes)[0];
    return {
      id: 'tresniveles', topic: 'T8', concepts: ['multidim'], title: 'Las escuadras del Hemiciclo', expectedTime: 150,
      prompt: `Construye <code>$escuadras</code>, un array de <em>tres niveles</em>: escuadra → (<em>Titulares</em> / <em>Suplentes</em>) → dorsal ⇒ nombre.<pre>${esc(Object.entries(m).map(([k, v]) => `${k}\n  Titulares: ${Object.entries(v.Titulares).map(([n, p]) => `${n} ${p}`).join(', ')}\n  Suplentes: ${Object.entries(v.Suplentes).map(([n, p]) => `${n} ${p}`).join(', ')}`).join('\n'))}</pre>Muéstralo con <code>print_r</code> dentro de <code>&lt;pre&gt;</code>. Después muestra solo al suplente de <em>${Bn}</em> accediendo con tres corchetes.`,
      starter: `$escuadras = [\n    '${A}' => [\n        'Titulares' => [█],\n    ],\n];\n`,
      check: (res, code) => {
        if (res.error) return errMsg(res.error);
        if (!/print_r\s*\(\s*\$escuadras/.test(code)) return { ok: false, msg: 'Muestra el array con print_r($escuadras).' };
        if (!res.output.replace(/\s+/g, '').includes(ref.replace(/\s+/g, ''))) return { ok: false, msg: 'La estructura no coincide con la pedida. Revisa claves, dorsales y nombres (¿está print_r entre <pre> y </pre>?).' };
        if (!new RegExp(`\\$escuadras\\s*\\[\\s*['"]${Bn}['"]\\s*\\]\\s*\\[\\s*['"]Suplentes['"]\\s*\\]\\s*\\[\\s*${sup[0]}\\s*\\]`).test(code)) return { ok: false, msg: `Accede al suplente con $escuadras['${Bn}']['Suplentes'][${sup[0]}].` };
        if (!res.output.split('</pre>').pop().includes(sup[1])) return { ok: false, msg: `Después del <pre> debe aparecer ${sup[1]}.` };
        return { ok: true, msg: 'Tres niveles, un solo orden.' };
      },
      hints: ['Cada nivel es un array dentro de otro: <code>[\'Titulares\' =&gt; [7 =&gt; \'Ilse\']]</code>.', '<code>echo "&lt;pre&gt;"; print_r($escuadras); echo "&lt;/pre&gt;";</code>', `<code>echo $escuadras['${esc(Bn)}']['Suplentes'][${sup[0]}];</code>`, `<code>${esc(php)}</code>`],
    };
  },
  // T9 · if / elseif / else
  condicional(rng) {
    const cuts = [5, 7, 9];
    const cases = [3, 5, 6.5, 7, 8, 9, 10, 0];
    const exp = (n) => n < 5 ? 'Suspenso' : n < 7 ? 'Aprobado' : n < 9 ? 'Notable' : 'Sobresaliente';
    const v = pick(rng, [4, 6, 8, 9.5]);
    return {
      id: 'condicional', topic: 'T9', concepts: ['condicionales'], title: 'El veredicto', expectedTime: 100,
      prompt: `Miguel califica con <code>$nota</code> (de 0 a 10). Muestra:<br>· <em>Suspenso</em> si es menor que 5<br>· <em>Aprobado</em> si es menor que 7<br>· <em>Notable</em> si es menor que 9<br>· <em>Sobresaliente</em> en otro caso.<br>Usa <code>if / elseif / else</code>. Se probará con muchas notas.`,
      vars: { nota: v }, showVars: true, starter: 'if ($nota < 5) {\n    echo "Suspenso";\n} █',
      check: (res, code) => {
        if (res.error) return errMsg(res.error);
        if (!/elseif|else\s+if/.test(code)) return { ok: false, msg: 'Usa elseif para encadenar las condiciones.' };
        for (const n of cases) {
          const r = runPHP(code, { vars: { nota: n } });
          if (r.error) return errMsg(r.error);
          if (r.output.trim() !== exp(n)) return { ok: false, msg: `Con $nota = ${n} sale «${r.output.trim()}»; debería ser «${exp(n)}».` };
        }
        void cuts;
        return { ok: true, msg: 'El veredicto es justo en todos los casos.' };
      },
      hints: ['El orden importa: la primera condición verdadera gana.', '<code>} elseif ($nota &lt; 7) {\n    echo "Aprobado";\n} elseif ($nota &lt; 9) {\n    echo "Notable";\n} else {\n    echo "Sobresaliente";\n}</code>'],
    };
  },
  // T10 · switch con casos agrupados
  switch(rng) {
    const v = int(rng, 1, 7);
    const exp = (d) => d >= 1 && d <= 5 ? 'Día de prueba' : d === 6 || d === 7 ? 'Día de descanso' : 'Día no válido';
    return {
      id: 'switch', topic: 'T10', concepts: ['switch'], title: 'El calendario del Hemiciclo', expectedTime: 110,
      prompt: `Con <code>switch ($dia)</code>:<br>· del 1 al 5 → <em>Día de prueba</em><br>· 6 y 7 → <em>Día de descanso</em><br>· cualquier otro → <em>Día no válido</em><br>Agrupa los <code>case</code> que comparten resultado y no olvides los <code>break</code>.`,
      vars: { dia: v }, showVars: true, starter: 'switch ($dia) {\n    case 1:\n    █\n}',
      check: (res, code) => {
        if (res.error) return errMsg(res.error);
        if (!/switch\s*\(/.test(code)) return { ok: false, msg: 'Usa switch.' };
        if (!/default\s*:/.test(code)) return { ok: false, msg: 'Falta el default.' };
        for (const d of [1, 3, 5, 6, 7, 0, 9]) {
          const r = runPHP(code, { vars: { dia: d } });
          if (r.error) return errMsg(r.error);
          if (r.output.trim() !== exp(d)) return { ok: false, msg: `Con $dia = ${d} sale «${r.output.trim()}»; debería ser «${exp(d)}».${r.output.length > exp(d).length + 2 ? ' ¿Falta algún break?' : ''}` };
        }
        return { ok: true, msg: 'Cada día en su lugar.' };
      },
      hints: ['Casos agrupados: <code>case 1:\ncase 2:\ncase 3:</code> sin nada entre ellos.', '<code>case 6:\ncase 7:\n    echo "Día de descanso";\n    break;\ndefault:\n    echo "Día no válido";</code>'],
    };
  },
  // T11 · while / do-while recorriendo una cadena
  bucles(rng) {
    const w = pick(rng, ['HEMICICLO', 'Examen', 'formas', 'Miguel']);
    const exp = (s) => [...s].map((ch, i) => i % 2 === 0 ? ch.toUpperCase() : ch.toLowerCase()).join('');
    const useDo = rng() < 0.5;
    return {
      id: 'bucles', topic: 'T11', concepts: ['bucles'], title: 'La runa alternante', expectedTime: 130,
      prompt: `Recorre <code>$palabra</code> letra a letra con un bucle <code>${useDo ? 'do…while' : 'while'}</code> y un contador <code>$i</code>. Muestra las letras en posición par en <em>mayúscula</em> y las impares en <em>minúscula</em>.<br>Con <em>"${w}"</em> debe salir <code>${exp(w)}</code>.<br>Usa <code>strlen</code>, <code>$palabra[$i]</code>, <code>strtoupper</code> y <code>strtolower</code>.`,
      vars: { palabra: w }, showVars: true, starter: useDo ? '$i = 0;\ndo {\n    █\n    $i++;\n} while ($i < strlen($palabra));' : '$i = 0;\nwhile ($i < strlen($palabra)) {\n    █\n    $i++;\n}',
      check: (res, code) => {
        if (res.error) return errMsg(res.error);
        if (useDo ? !/do\s*\{/.test(code) : !/while\s*\(/.test(code)) return { ok: false, msg: `Usa ${useDo ? 'do…while' : 'while'}.` };
        for (const s of [w, 'abcde', 'ZyXw']) {
          const r = runPHP(code, { vars: { palabra: s } });
          if (r.error) return errMsg(r.error);
          if (r.output.trim() !== exp(s)) return { ok: false, msg: `Con "${s}" sale «${r.output.trim()}»; debería ser «${exp(s)}».` };
        }
        return { ok: true, msg: 'La runa alterna como debe.' };
      },
      hints: ['Una posición es par si <code>$i % 2 == 0</code>.', '<code>if ($i % 2 == 0) {\n    echo strtoupper($palabra[$i]);\n} else {\n    echo strtolower($palabra[$i]);\n}</code>'],
    };
  },
};

// ═════════════════ CLASES Y OBJETOS (T12–T20) · se construyen paso a paso, como en el examen ═════════════════
// Cada paso recibe el código acumulado y añade una pieza. El arnés crea objetos NUEVOS para comprobar que funciona de verdad.
export function buildSteps(themeId = 'automata') {
  const T = themeOf(themeId);
  const { A, B, C, D, prop, propD } = T;
  const a = T.a, b = T.b;
  const P = prop[0].toUpperCase() + prop.slice(1);
  const n0 = T.names[0], n1 = T.names[1], n2 = T.names[2];
  const steps = [];

  // 1 · Clase con constructor (T12) — Parte 1
  steps.push({
    id: 'clase', topic: 'T12', part: 1, concepts: ['clases'], title: `La forma de un ${a}`, expectedTime: 180,
    prompt: `Declara la clase <code>${A}</code> con dos propiedades públicas, <code>$nombre</code> y <code>$${prop}</code>, y un constructor que reciba ambos valores y los guarde con <code>$this-&gt;</code>.<br>Crea <code>$${a}1</code> (<em>"${n0}"</em>, 120) y <code>$${a}2</code> (<em>"${n1}"</em>, 95) y muestra:<pre>${n0} tiene 120 ${T.unit}\n${n1} tiene 95 ${T.unit}</pre>`,
    starter: () => `class ${A} {\n    public $nombre;\n    █\n\n    public function __construct($nombre, $${prop}) {\n        \n    }\n}\n\n$${a}1 = new ${A}("${n0}", 120);\n`,
    harness: `$__x = new ${A}("Prueba", 7);\necho $__x->nombre . "|" . $__x->${prop};`,
    verify: (u, h) => {
      if (h.trim() !== 'Prueba|7') return `El constructor no guarda los valores: con new ${A}("Prueba", 7) las propiedades quedan como «${h.trim()}». ¿Usas $this->nombre = $nombre?`;
      const lines = norm(u).split('\n');
      if (!lines.includes(`${n0} tiene 120 ${T.unit}`) || !lines.includes(`${n1} tiene 95 ${T.unit}`)) return `La salida debe tener las dos líneas pedidas. Ahora es:${pre(norm(u))}`;
      return null;
    },
    hints: ['Dentro del constructor: <code>$this-&gt;nombre = $nombre;</code>', `Para mostrar: <code>echo $${a}1-&gt;nombre . " tiene " . $${a}1-&gt;${prop} . " ${T.unit}&lt;br&gt;";</code>`, `Error frecuente: <code>$this-&gt;$nombre</code> (sobra el segundo $).`],
  });

  // 2 · Setter condicional (T13) — Parte 2a
  steps.push({
    id: 'setter', topic: 'T13', part: 2, concepts: ['setter'], title: 'Solo si es mayor', expectedTime: 200,
    prompt: `Añade a <code>${A}</code> el método <code>set${P}($nuevo)</code>:<br>· si <code>$nuevo</code> es <em>mayor</em> que el valor actual, lo cambia y muestra <code>${P} de {nombre} actualizada a {nuevo}</code><br>· si no, no cambia nada y muestra <code>La nueva ${prop} debe ser mayor que {actual}</code><br>Pruébalo con <code>$${a}1</code>: primero con 100 y luego con 150.`,
    starter: (code) => code.replace(/(\n\s*public function __construct[\s\S]*?\n    \}\n)/, `$1\n    public function set${P}($nuevo) {\n        █\n    }\n`),
    harness: `$__x = new ${A}("Prueba", 50);\n$__x->set${P}(40); echo "#" . $__x->${prop} . "#";\n$__x->set${P}(60); echo "#" . $__x->${prop} . "#";\n$__x->set${P}(60); echo "#" . $__x->${prop};`,
    verify: (u, h) => {
      const parts = h.split('#');
      // parts: [msg1, 50, msg2, 60, msg3, 60]
      if (parts[1] !== '50') return `Con un valor menor, la ${prop} no debe cambiar (quedó en ${parts[1]}).`;
      if (parts[3] !== '60') return `Con un valor mayor, la ${prop} debe cambiar (quedó en ${parts[3]}).`;
      if (parts[5] !== '60') return `Con un valor igual, tampoco debe cambiar.`;
      if (!parts[0].includes(`La nueva ${prop} debe ser mayor que 50`)) return `Mensaje al rechazar: «${parts[0].trim()}». Debe ser «La nueva ${prop} debe ser mayor que 50».`;
      if (!parts[2].includes(`${P} de Prueba actualizada a 60`)) return `Mensaje al aceptar: «${parts[2].trim()}». Debe ser «${P} de Prueba actualizada a 60».`;
      return null;
    },
    hints: [`Compara con la propiedad del objeto: <code>if ($nuevo &gt; $this-&gt;${prop})</code>`, `<code>if ($nuevo &gt; $this-&gt;${prop}) {\n    $this-&gt;${prop} = $nuevo;\n    echo "${P} de " . $this-&gt;nombre . " actualizada a " . $nuevo . "&lt;br&gt;";\n} else {\n    echo "La nueva ${prop} debe ser mayor que " . $this-&gt;${prop} . "&lt;br&gt;";\n}</code>`],
  });

  // 3 · Composición (T14) — Parte 1/2: una clase que guarda dos objetos
  steps.push({
    id: 'composicion', topic: 'T14', part: 1, concepts: ['composicion'], title: `${T.un} ${b} entre dos`, expectedTime: 200,
    prompt: `Declara la clase <code>${B}</code> con <code>$nombre</code>, <code>$${a}1</code> y <code>$${a}2</code> (dos <em>objetos</em> ${A}). Su constructor recibe los tres: <code>__construct($nombre, ${A} $${a}1, ${A} $${a}2)</code>.<br>Crea <code>$${b}1 = new ${B}("${T.primer} ${b}", $${a}1, $${a}2);</code> y muestra con <em>interpolación</em> <code>"{$${b}1-&gt;${a}1-&gt;nombre}"</code>:<pre>${T.primer} ${b}: ${n0} contra ${n1}</pre>`,
    starter: (code) => code + `\nclass ${B} {\n    public $nombre;\n    public $${a}1;\n    public $${a}2;\n\n    public function __construct($nombre, ${A} $${a}1, ${A} $${a}2) {\n        █\n    }\n}\n`,
    harness: `$__a = new ${A}("Uno", 10); $__b = new ${A}("Dos", 20);\n$__d = new ${B}("D", $__a, $__b);\necho ($__d->${a}1 === $__a ? "ok" : "no") . ($__d->${a}2 === $__b ? "ok" : "no") . $__d->nombre;`,
    verify: (u, h, code) => {
      if (h.trim() !== 'okokD') return `El constructor de ${B} debe guardar el nombre y los dos objetos tal cual ($this->${a}1 = $${a}1;).`;
      if (!/"[^"]*\{\$[a-z_0-9]+->[a-z_0-9]+->nombre\}[^"]*"/i.test(code)) return `Muestra la línea con interpolación: "{$${b}1->${a}1->nombre}".`;
      if (!norm(u).split('\n').includes(`${T.primer} ${b}: ${n0} contra ${n1}`)) return `Falta la línea «${T.primer} ${b}: ${n0} contra ${n1}».`;
      return null;
    },
    hints: [`Un objeto se guarda igual que un número: <code>$this-&gt;${a}1 = $${a}1;</code>`, `Interpolación de propiedades encadenadas: <code>echo "{$${b}1-&gt;nombre}: {$${b}1-&gt;${a}1-&gt;nombre} contra {$${b}1-&gt;${a}2-&gt;nombre}&lt;br&gt;";</code>`, `Error frecuente: <code>"$${b}1-&gt;${a}1-&gt;nombre"</code> sin llaves no funciona con dos flechas.`],
  });

  // 4 · Comparar y devolver el OBJETO ganador (T17) — Parte 2b
  steps.push({
    id: 'ganador', topic: 'T17', part: 2, concepts: ['comparar_objetos'], title: 'El que prevalece', expectedTime: 200,
    prompt: `Añade a <code>${B}</code> el método <code>calcularGanador()</code>: compara la <code>${prop}</code> de los dos ${T.As} y <em>devuelve el objeto</em> ganador (no su nombre). En caso de empate gana <code>$${a}1</code>.<br>Muestra: <pre>Gana ${n0}</pre>usando <code>$${b}1-&gt;calcularGanador()-&gt;nombre</code>.`,
    starter: (code) => code.replace(new RegExp(`(class ${B} \\{[\\s\\S]*?public function __construct[\\s\\S]*?\\n    \\}\\n)`), `$1\n    public function calcularGanador() {\n        █\n    }\n`),
    harness: `$__a = new ${A}("Uno", 10); $__b = new ${A}("Dos", 20); $__c = new ${A}("Tres", 10);\n$__d1 = new ${B}("D", $__a, $__b); $__d2 = new ${B}("E", $__b, $__a); $__d3 = new ${B}("F", $__a, $__c);\n$__g = $__d1->calcularGanador();\necho ($__g === $__b ? "1" : "0") . ($__d2->calcularGanador() === $__b ? "1" : "0") . ($__d3->calcularGanador() === $__a ? "1" : "0") . (is_object($__g) && is_object($__d2->calcularGanador()) && is_object($__d3->calcularGanador()) ? "o" : "x");`,
    verify: (u, h) => {
      const r = h.trim();
      if (r.endsWith('x')) return 'calcularGanador() debe devolver el objeto ($this->' + a + '1), no su nombre ni su ' + prop + '.';
      if (r[0] !== '1' || r[1] !== '1') return `No siempre gana el de más ${prop}.`;
      if (r[2] !== '1') return `En empate debe ganar $${a}1 (usa >=).`;
      if (!norm(u).split('\n').includes(`Gana ${n0}`)) return `Falta la línea «Gana ${n0}».`;
      return null;
    },
    hints: ['Devolver un objeto: <code>return $this-&gt;' + a + '1;</code>', `<code>if ($this-&gt;${a}1-&gt;${prop} &gt;= $this-&gt;${a}2-&gt;${prop}) {\n    return $this-&gt;${a}1;\n}\nreturn $this-&gt;${a}2;</code>`, 'Error frecuente: <code>&gt;</code> en vez de <code>&gt;=</code> en el empate.'],
  });

  // 5 · Array de objetos como propiedad (T15) + mostrar y recorrer (T16) — Partes 2c y 3
  steps.push({
    id: 'coleccion', topic: 'T15', part: 3, concepts: ['array_objetos'], title: `El registro del ${T.c}`, expectedTime: 260,
    prompt: `Declara <code>${C}</code> con <code>$nombre</code> y <code>$${T.Bs} = []</code> (empieza vacío). Métodos:<br>· <code>agregar${B}(${B} $${b})</code> → lo añade con <code>$this-&gt;${T.Bs}[] = $${b};</code><br>· <code>mostrar${B}(${B} $${b})</code> → muestra <code>{nombre del ${b}}: {${a}1} vs {${a}2} · gana {ganador}</code><br>· <code>mostrar${T.Bs[0].toUpperCase() + T.Bs.slice(1)}()</code> → recorre el array con <code>foreach</code> llamando a <code>mostrar${B}</code>.<br>Crea un ${T.c}, añade <code>$${b}1</code> y un segundo ${b} (<em>${n2}</em>, 140 contra <code>$${a}2</code>) y muéstralos todos.`,
    starter: (code) => code + `\nclass ${C} {\n    public $nombre;\n    public $${T.Bs} = [];\n\n    public function __construct($nombre) {\n        $this->nombre = $nombre;\n    }\n\n    █\n}\n`,
    harness: `$__a = new ${A}("Uno", 10); $__b = new ${A}("Dos", 20);\n$__t = new ${C}("T");\necho count($__t->${T.Bs});\n$__t->agregar${B}(new ${B}("D1", $__a, $__b)); $__t->agregar${B}(new ${B}("D2", $__b, $__a));\necho count($__t->${T.Bs}) . "#";\n$__t->mostrar${T.Bs[0].toUpperCase() + T.Bs.slice(1)}();`,
    verify: (u, h) => {
      const [cnt, rest = ''] = h.split('#');
      if (cnt.trim() !== '02') return `$${T.Bs} debe empezar vacío y agregar${B}() debe añadir al array (count pasó de ${cnt[0]} a ${cnt.slice(1)}).`;
      const ls = norm(rest).split('\n');
      if (ls.length < 2 || !ls[0].includes('D1: Uno vs Dos · gana Dos') || !ls[1].includes('D2: Dos vs Uno · gana Dos')) return `mostrar${T.Bs[0].toUpperCase() + T.Bs.slice(1)}() debe mostrar cada ${b} con el formato pedido. Con ${b}s de prueba salió:${pre(norm(rest))}`;
      if (!norm(u).includes(`${T.primer} ${b}: ${n0} vs ${n1} · gana ${n0}`) || !norm(u).includes(`${n2}`)) return `Tu ${T.c} debe mostrar sus dos ${T.Bs}.`;
      return null;
    },
    hints: [`Llamar a otro método del mismo objeto: <code>$this-&gt;mostrar${B}($${b});</code>`, `<code>public function mostrar${B}(${B} $${b}) {\n    echo "{$${b}-&gt;nombre}: {$${b}-&gt;${a}1-&gt;nombre} vs {$${b}-&gt;${a}2-&gt;nombre} · gana {$${b}-&gt;calcularGanador()-&gt;nombre}&lt;br&gt;";\n}</code>`, `<code>foreach ($this-&gt;${T.Bs} as $${b}) {\n    $this-&gt;mostrar${B}($${b});\n}</code>`, 'Error frecuente: olvidar <code>= []</code> o escribir <code>$this-&gt;$' + T.Bs + '</code>.'],
  });

  // 6 · Parámetro tipado y contar coincidencias con === (T18) — Parte 4
  steps.push({
    id: 'tipado', topic: 'T18', part: 4, concepts: ['tipado'], title: 'Cuenta las victorias', expectedTime: 220,
    prompt: `Añade a <code>${C}</code> el método <code>contarVictorias(${A} $${a})</code>: recorre <code>$${T.Bs}</code> y cuenta en cuántos el ganador <em>es exactamente</em> ese objeto (<code>===</code>). Devuelve el número.<br>Muestra: <code>${n0} ha ganado X ${T.Bs}</code>.`,
    starter: (code) => code.replace(new RegExp(`(class ${C} \\{[\\s\\S]*?public function __construct[\\s\\S]*?\\n    \\}\\n)`), `$1\n    public function contarVictorias(${A} $${a}) {\n        █\n    }\n`),
    harness: `$__a = new ${A}("Uno", 30); $__b = new ${A}("Dos", 20); $__c = new ${A}("Uno", 30);\n$__t = new ${C}("T");\n$__t->agregar${B}(new ${B}("1", $__a, $__b)); $__t->agregar${B}(new ${B}("2", $__b, $__a)); $__t->agregar${B}(new ${B}("3", $__b, $__c));\necho $__t->contarVictorias($__a) . "|" . $__t->contarVictorias($__b) . "|" . $__t->contarVictorias($__c);`,
    verify: (u, h, code) => {
      const r = h.trim();
      if (r === '|' || r.startsWith('|')) return 'contarVictorias() debe devolver el número con return.';
      if (r !== '2|0|1') return `Cuenta mal: con ${T.As} de prueba devolvió ${r.split('|').join(', ')} (esperado 2, 0, 1). ¿Comparas objetos con === y no por nombre?`;
      if (!new RegExp(`contarVictorias\\s*\\(\\s*${A}\\s+\\$`).test(code)) return `El parámetro debe ir tipado: contarVictorias(${A} $${a}).`;
      if (!new RegExp(`${n0} ha ganado \\d+ ${T.Bs}`).test(norm(u))) return `Falta la línea «${n0} ha ganado X ${T.Bs}».`;
      return null;
    },
    hints: ['Un contador empieza en 0 antes del foreach y suma con <code>$n++;</code>', `<code>$n = 0;\nforeach ($this-&gt;${T.Bs} as $${b}) {\n    if ($${b}-&gt;calcularGanador() === $${a}) {\n        $n++;\n    }\n}\nreturn $n;</code>`, 'Dos objetos con el mismo nombre NO son el mismo objeto: por eso <code>===</code>.'],
  });

  // 7 · Ampliación: nueva clase compuesta y método que recibe un objeto y calcula (T19)
  steps.push({
    id: 'ampliacion', topic: 'T19', part: 5, concepts: ['composicion', 'tipado'], title: `La ${D.toLowerCase()} lo cambia todo`, expectedTime: 300,
    prompt: `<em>Ampliación.</em> Declara <code>${D}</code> con <code>$nombre</code> y <code>$${propD}</code>. Añade a <code>${A}</code> el método <code>calcular${P}En${D}(${D} $${T.d})</code> que <em>devuelve</em> <code>$this-&gt;${prop} - $${T.d}-&gt;${propD} * 2</code>.<br>Modifica <code>${B}</code>: guarda también una <code>${D}</code> (cuarto parámetro del constructor) y haz que <code>calcularGanador()</code> compare usando <code>calcular${P}En${D}</code>.`,
    starter: (code) => code + `\nclass ${D} {\n    █\n}\n`,
    harness: `$__p = new ${D}("P", 10);\n$__a = new ${A}("Uno", 50); $__b = new ${A}("Dos", 45);\necho $__a->calcular${P}En${D}($__p) . "|";\n$__d = new ${B}("D", $__a, $__b, $__p);\necho ($__d->calcularGanador() === $__a ? "a" : "b");\n$__a2 = new ${A}("Tres", 30); $__q = new ${D}("Q", 0);\n$__d2 = new ${B}("E", $__a2, $__b, $__q);\necho ($__d2->calcularGanador() === $__b ? "b" : "a");`,
    verify: (u, h, code) => {
      const r = h.trim();
      if (!r.startsWith('30|')) return `calcular${P}En${D}() debe devolver ${prop} - ${propD} * 2 (con ${prop} 50 y ${propD} 10 debería ser 30; devolvió «${r.split('|')[0]}»).`;
      if (r !== '30|ab') return `${B} debe recibir la ${D.toLowerCase()} como cuarto parámetro y calcularGanador() debe usar calcular${P}En${D}.`;
      if (!new RegExp(`calcular${P}En${D}\\s*\\(\\s*${D}\\s+\\$`).test(code)) return `Tipa el parámetro: calcular${P}En${D}(${D} $${T.d}).`;
      return null;
    },
    hints: [`<code>public function calcular${P}En${D}(${D} $${T.d}) {\n    return $this-&gt;${prop} - $${T.d}-&gt;${propD} * 2;\n}</code>`, `En ${B}: <code>public $${T.d};</code> y en el constructor <code>, ${D} $${T.d}</code> → <code>$this-&gt;${T.d} = $${T.d};</code>`, `En calcularGanador: <code>$this-&gt;${a}1-&gt;calcular${P}En${D}($this-&gt;${T.d}) &gt;= $this-&gt;${a}2-&gt;calcular${P}En${D}($this-&gt;${T.d})</code>`, `Recuerda actualizar los <code>new ${B}(...)</code> que ya tenías con el cuarto argumento.`],
  });

  return steps.map((s, i) => ({ ...s, index: i, theme: themeId }));
}

// Convierte un paso en tarea del Grimorio sobre el código acumulado
export function stepTask(step, prevCode, opts = {}) {
  const starter = typeof step.starter === 'function' ? step.starter(prevCode || '') : step.starter;
  // desde cero: se conserva el código del jugador y lo nuevo se escribe a mano (la parte añadida sirve de referencia)
  let scratchStarter, reference;
  if (typeof step.starter === 'function') {
    scratchStarter = prevCode || '';
    if (starter.startsWith(scratchStarter)) reference = starter.slice(scratchStarter.length).replace('█', '…').trim() || null;
  }
  return {
    scratchStarter, reference,
    kicker: opts.kicker || `Parte ${step.part === 5 ? 'Ampliación' : step.part}`, title: step.title, concepts: step.concepts, expectedTime: step.expectedTime,
    prompt: step.prompt + (opts.extra || ''), starter, hints: step.hints, maxSteps: 60000,
    check: (res, code) => {
      // errores clásicos del examen, con nombre propio
      const dollar = /\$this->\$(\w+)/.exec(code);
      if (dollar) return { ok: false, msg: `Escribes $this->$${dollar[1]}: sobra el segundo $. Es $this->${dollar[1]}.` };
      if (/foreach\s*\(\s*\$\w+\s+in\s+/.test(code)) return { ok: false, msg: 'En PHP se escribe foreach ($array as $elemento), no "in".' };
      const w = runWith(code, step.harness);
      if (w.error && !w.reachedHarness) return errMsg(w.error);
      if (w.error) return { ok: false, msg: 'Tu código funciona solo, pero falla con otros objetos: ' + w.error.message + (w.error.explanation ? ' — ' + w.error.explanation : '') };
      const bad = step.verify(w.user, w.harness, code);
      if (bad) return { ok: false, msg: bad };
      return { ok: true, msg: opts.okMsg || 'La forma se sostiene con cualquier objeto que le des.' };
    },
  };
}

// ── Complementarios (T21–T23): Práctica 1 ──
export const EXTRA = {
  puntos(rng) {
    void rng;
    return {
      id: 'puntos', topic: 'T21', concepts: ['condicionales', 'clases'], title: 'Puntos de la liga', expectedTime: 200,
      prompt: 'La clase <code>Casa</code> tiene <code>$nombre</code> y <code>$puntos = 0</code>. Escribe <code>asignarPuntos($propios, $ajenos)</code>: +3 si gana, +1 si empata, nada si pierde.',
      starter: 'class Casa {\n    public $nombre;\n    public $puntos = 0;\n    public function __construct($nombre) {\n        $this->nombre = $nombre;\n    }\n    public function asignarPuntos($propios, $ajenos) {\n        █\n    }\n}',
      check: (res, code) => {
        const w = runWith(code, '$c = new Casa("X"); $c->asignarPuntos(2,1); echo $c->puntos; $c->asignarPuntos(1,1); echo "|" . $c->puntos; $c->asignarPuntos(0,3); echo "|" . $c->puntos;');
        if (w.error) return errMsg(w.error);
        if (w.harness.trim() !== '3|4|4') return { ok: false, msg: `Con victoria, empate y derrota los puntos quedaron ${w.harness.trim().split('|').join(', ')} (esperado 3, 4, 4).` };
        return { ok: true, msg: 'La tabla cuadra.' };
      },
      hints: ['<code>if ($propios &gt; $ajenos) { $this-&gt;puntos += 3; } elseif ($propios == $ajenos) { $this-&gt;puntos += 1; }</code>'],
    };
  },
  usort(rng) {
    void rng;
    return {
      id: 'usort', topic: 'T22', concepts: ['array_objetos'], title: 'La clasificación', expectedTime: 200,
      prompt: 'Tienes <code>$casas</code>, un array de objetos con <code>$nombre</code> y <code>$puntos</code>. Ordénalo de más a menos puntos con <code>usort</code> y una función anónima, y muestra <code>nombre: puntos</code> por línea.',
      starter: 'class Casa { public $nombre; public $puntos; public function __construct($n, $p) { $this->nombre = $n; $this->puntos = $p; } }\n$casas = [new Casa("Alba", 4), new Casa("Ocaso", 9), new Casa("Faro", 6)];\nusort($casas, function ($a, $b) {\n    █\n});\n',
      check: (res) => {
        if (res.error) return errMsg(res.error);
        if (norm(res.output) !== 'Ocaso: 9\nFaro: 6\nAlba: 4') return { ok: false, msg: `La salida es:${pre(norm(res.output))}` };
        return { ok: true, msg: 'Cada casa en su puesto.' };
      },
      hints: ['La función devuelve un número: negativo si $a va antes.', '<code>return $b-&gt;puntos - $a-&gt;puntos;</code> y luego un foreach con echo.'],
    };
  },
};

// T23 · calendario por rotación (Práctica 1, generarCalendario): se añade al objeto EXTRA
EXTRA.calendario = (rng) => {
  const pool = ['Alba', 'Ocaso', 'Faro', 'Bruma', 'Ceniza', 'Hierro'];
  const eq = [...pool].sort(() => rng() - 0.5).slice(0, 4);
  const fijo = eq[0];
  let resto = eq.slice(1);
  const exp = [];
  for (let j = 1; j <= 3; j++) {
    exp.push(`Jornada ${j}: ${fijo}-${resto[0]}, ${resto[1]}-${resto[2]}`);
    resto = [resto[2], resto[0], resto[1]];
  }
  const starter = `$fijo = "${fijo}";\n$resto = [${eq.slice(1).map(x => `"${x}"`).join(', ')}];\nfor ($j = 1; $j <= 3; $j++) {\n    echo "Jornada $j: " . $fijo . "-" . $resto[0] . ", " . $resto[1] . "-" . $resto[2] . "<br>";\n    // rota: el último equipo pasa al principio\n    █\n}`;
  return {
    id: 'calendario', topic: 'T23', concepts: ['arrays', 'bucles'], title: 'El calendario del torneo', expectedTime: 200,
    prompt: `Para que todos se enfrenten con todos, un equipo se queda fijo y los demás <em>rotan</em> cada jornada: el último del array pasa a ser el primero.<br>Completa la rotación con <code>array_pop</code> (saca el último) y <code>array_splice</code> (lo inserta en la posición 0). Debe salir:<pre>${exp.join('\n')}</pre>`,
    starter,
    check: (res, code) => {
      if (res.error) return errMsg(res.error);
      if (!/array_pop\s*\(/.test(code) || !/array_splice\s*\(/.test(code)) return { ok: false, msg: 'Usa array_pop y array_splice para rotar.' };
      if (norm(res.output) !== exp.join('\n')) return { ok: false, msg: `La salida no coincide:${pre(norm(res.output))}` };
      return { ok: true, msg: 'Todos se cruzan con todos.' };
    },
    hints: ['<code>$ultimo = array_pop($resto);</code> saca el último y lo guarda.', '<code>array_splice($array, 0, 0, [$valor]);</code> inserta en la posición 0 sin borrar nada.', '<code>$ultimo = array_pop($resto);\narray_splice($resto, 0, 0, [$ultimo]);</code>'],
  };
};

// Lista plana de todos los temas para la Pizarra (diagnóstico)
export const TOPIC_INFO = {
  T1: 'echo y HTML', T2: 'Constantes', T3: 'Concatenar y echo con comas', T4: 'Comillas y escapes', T5: 'Tipos de datos', T6: 'Arrays y foreach', T7: 'Arrays asociativos y anidados',
  T8: 'Tres niveles y print_r', T9: 'if / elseif / else', T10: 'switch', T11: 'while / do-while con cadenas', T12: 'Clases y constructor', T13: 'Setter condicional',
  T14: 'Composición de objetos', T15: 'Array de objetos', T16: 'Recorrer objetos', T17: 'Devolver el objeto ganador', T18: 'Parámetro tipado y ===', T19: 'Ampliación: objeto como parámetro',
  T20: 'Interpolación {$obj->prop}', T21: 'Puntos (+3/+1)', T22: 'usort', T23: 'Calendario',
};
export const CONCEPT_OF_TOPIC = { T1: 'echo', T2: 'constantes', T3: 'concat', T4: 'comillas', T5: 'tipos', T6: 'arrays', T7: 'multidim', T8: 'multidim', T9: 'condicionales', T10: 'switch', T11: 'bucles', T12: 'clases', T13: 'setter', T14: 'composicion', T15: 'array_objetos', T16: 'array_objetos', T17: 'comparar_objetos', T18: 'tipado', T19: 'composicion', T20: 'composicion', T21: 'condicionales', T22: 'array_objetos' };

// Soluciones de referencia de cada paso (para continuar un simulacro si una parte se atasca, y para los tests)
export function referenceSteps(themeId) {
  const T = themeOf(themeId), { A, B, C, D, prop, propD, a, b, d } = T, P = prop[0].toUpperCase() + prop.slice(1);
  const Bs = T.Bs, BsU = Bs[0].toUpperCase() + Bs.slice(1), [n0, n1, n2] = T.names;
  const s = [];
  let classA = `class ${A} {\n    public $nombre;\n    public $${prop};\n    public function __construct($nombre, $${prop}) {\n        $this->nombre = $nombre;\n        $this->${prop} = $${prop};\n    }\n}\n`;
  const setter = `    public function set${P}($nuevo) {\n        if ($nuevo > $this->${prop}) {\n            $this->${prop} = $nuevo;\n            echo "${P} de " . $this->nombre . " actualizada a " . $nuevo . "<br>";\n        } else {\n            echo "La nueva ${prop} debe ser mayor que " . $this->${prop} . "<br>";\n        }\n    }\n`;
  const main1 = `$${a}1 = new ${A}("${n0}", 120);\n$${a}2 = new ${A}("${n1}", 95);\necho $${a}1->nombre . " tiene " . $${a}1->${prop} . " ${T.unit}<br>";\necho $${a}2->nombre . " tiene " . $${a}2->${prop} . " ${T.unit}<br>";\n`;
  s.push(classA + main1);
  const classA2 = classA.replace(/\n}\n$/, '\n' + setter + '}\n');
  const main2 = main1 + `$${a}1->set${P}(100);\n$${a}1->set${P}(150);\n`;
  s.push(classA2 + main2);
  let classB = `class ${B} {\n    public $nombre;\n    public $${a}1;\n    public $${a}2;\n    public function __construct($nombre, ${A} $${a}1, ${A} $${a}2) {\n        $this->nombre = $nombre;\n        $this->${a}1 = $${a}1;\n        $this->${a}2 = $${a}2;\n    }\n}\n`;
  const main3 = main2 + `$${b}1 = new ${B}("${T.primer} ${b}", $${a}1, $${a}2);\necho "{$${b}1->nombre}: {$${b}1->${a}1->nombre} contra {$${b}1->${a}2->nombre}<br>";\n`;
  s.push(classA2 + classB + main3);
  const gan = `    public function calcularGanador() {\n        if ($this->${a}1->${prop} >= $this->${a}2->${prop}) {\n            return $this->${a}1;\n        }\n        return $this->${a}2;\n    }\n`;
  const classB2 = classB.replace(/\n}\n$/, '\n' + gan + '}\n');
  const main4 = main3 + `echo "Gana " . $${b}1->calcularGanador()->nombre . "<br>";\n`;
  s.push(classA2 + classB2 + main4);
  const classC = `class ${C} {\n    public $nombre;\n    public $${Bs} = [];\n    public function __construct($nombre) {\n        $this->nombre = $nombre;\n    }\n    public function agregar${B}(${B} $${b}) {\n        $this->${Bs}[] = $${b};\n    }\n    public function mostrar${B}(${B} $${b}) {\n        echo "{$${b}->nombre}: {$${b}->${a}1->nombre} vs {$${b}->${a}2->nombre} · gana {$${b}->calcularGanador()->nombre}<br>";\n    }\n    public function mostrar${BsU}() {\n        foreach ($this->${Bs} as $${b}) {\n            $this->mostrar${B}($${b});\n        }\n    }\n}\n`;
  const main5 = main4 + `$${T.c} = new ${C}("Gran ${T.c}");\n$${T.c}->agregar${B}($${b}1);\n$${a}3 = new ${A}("${n2}", 140);\n$${T.c}->agregar${B}(new ${B}("${T.segundo} ${b}", $${a}3, $${a}2));\n$${T.c}->mostrar${BsU}();\n`;
  s.push(classA2 + classB2 + classC + main5);
  const cnt = `    public function contarVictorias(${A} $${a}) {\n        $n = 0;\n        foreach ($this->${Bs} as $${b}) {\n            if ($${b}->calcularGanador() === $${a}) {\n                $n++;\n            }\n        }\n        return $n;\n    }\n`;
  const classC2 = classC.replace(/\n}\n$/, '\n' + cnt + '}\n');
  const main6 = main5 + `echo "${n0} ha ganado " . $${T.c}->contarVictorias($${a}1) . " ${Bs}<br>";\n`;
  s.push(classA2 + classB2 + classC2 + main6);
  const classD = `class ${D} {\n    public $nombre;\n    public $${propD};\n    public function __construct($nombre, $${propD}) {\n        $this->nombre = $nombre;\n        $this->${propD} = $${propD};\n    }\n}\n`;
  const calc = `    public function calcular${P}En${D}(${D} $${d}) {\n        return $this->${prop} - $${d}->${propD} * 2;\n    }\n`;
  const classA3 = classA2.replace(/\n}\n$/, '\n' + calc + '}\n');
  const classB3 = classB2.replace(`, ${A} $${a}2) {`, `, ${A} $${a}2, ${D} $${d}) {\n        $this->${d} = $${d};`).replace(`public $${a}2;`, `public $${a}2;\n    public $${d};`)
    .replace(`$this->${a}1->${prop} >= $this->${a}2->${prop}`, `$this->${a}1->calcular${P}En${D}($this->${d}) >= $this->${a}2->calcular${P}En${D}($this->${d})`);
  const main7 = main6.replace(/new (\w+)\("(Primera?|Segunda?|Primer|Segundo) ([^"]+)", ([^)]+)\)/g, `new $1("$2 $3", $4, $${d}1)`);
  s.push(classD + classA3 + classB3 + classC2 + `$${d}1 = new ${D}("${T.places[0]}", 5);\n` + main7);
  return s;
}

