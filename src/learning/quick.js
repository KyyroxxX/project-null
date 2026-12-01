// Retos rápidos del Desafío I para las ventanas de reacción en combate (10–35 s).
// Misma convención que challenges.js: la última pista contiene la solución completa.
const pick = (rng, a) => a[Math.floor(rng() * a.length)];
const int = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const NAMES = ['Custodio', 'Bastión', 'Cerrojo', 'Atalaya', 'Yunque', 'Heraldo'];
const ITEMS = ['Lanza', 'Escudo', 'Yelmo', 'Antorcha', 'Cadena', 'Sello'];
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ok = (m) => ({ ok: true, msg: m }), no = (m) => ({ ok: false, msg: m });
const lines = (s) => s.replace(/<br\s*\/?>/gi, '\n').split('\n').map(x => x.trim()).filter(Boolean);

export const QUICK = {
  arrays: [
    (rng, ctx) => { const xs = [pick(rng, ITEMS), pick(rng, ITEMS.slice().reverse())].filter((x, i, a) => a.indexOf(x) === i); const exp = xs.map((x, i) => `${i}: ${x}`); return {
      title: 'Índice y valor', prompt: `${ctx.flavor} <code>$armas</code> ya existe. Recórrelo con <code>foreach</code> mostrando <code>indice: valor</code> en cada línea (con <code>&lt;br&gt;</code>).`,
      vars: { armas: xs }, showVars: true, starter: 'foreach ($armas as █) {\n    \n}',
      check: (r, code) => /foreach/.test(code) && lines(r.output).join('|') === exp.join('|') ? ok('Cada arma en su sitio.') : no(`Salida «${lines(r.output).join(' / ')}»; se esperaba «${exp.join(' / ')}».`),
      hints: ['<code>foreach ($armas as $i =&gt; $a)</code>', '<code>foreach ($armas as $i =&gt; $a) {\n    echo $i . ": " . $a . "&lt;br&gt;";\n}</code>'], expectedTime: 25 }; },
    (rng, ctx) => { const it = pick(rng, ITEMS); return {
      title: 'Añade al final', prompt: `${ctx.flavor} Añade <em>"${it}"</em> al final del array <code>$botin</code> sin escribir su índice y muestra cuántos elementos tiene con <code>count</code>.`,
      vars: { botin: ['Moneda', 'Pluma'] }, showVars: true, starter: '$botin█;\n',
      check: (r, code) => code.includes(it) && /\[\s*\]\s*=/.test(code) && r.output.trim() === '3' ? ok('El botín crece.') : no(!/\[\s*\]\s*=/.test(code) ? 'Usa $botin[] = ...' : `Salida «${r.output}»; debería ser 3.`),
      hints: ['<code>$array[] = valor;</code> añade al final.', `<code>$botin[] = "${it}";\necho count($botin);</code>`], expectedTime: 22 }; },
  ],
  multidim: [
    (rng, ctx) => { const n = pick(rng, NAMES), it = pick(rng, ITEMS); return {
      title: 'Dos corchetes', prompt: `${ctx.flavor} <code>$arsenal</code> es asociativo: cada nombre guarda un array de objetos. Muestra el <em>segundo</em> elemento del arsenal de <em>${n}</em>.`,
      vars: { arsenal: { [n]: ['Moneda', it], Otro: ['Nada'] } }, showVars: true, starter: 'echo $arsenal█;',
      check: (r, code) => r.output.trim() === it && /\$arsenal\s*\[/.test(code) ? ok('Encontrado.') : no(`Salida «${r.output}»; se esperaba «${it}». Recuerda que se empieza a contar en 0.`),
      hints: ['Primero la clave, después el índice.', `<code>echo $arsenal["${n}"][1];</code>`], expectedTime: 18 }; },
  ],
  switch: [
    (rng, ctx) => { const d = int(rng, 1, 3); const exp = ['Fuego', 'Hielo', 'Rayo'][d - 1]; return {
      title: 'Falta un break', prompt: `${ctx.flavor} Este switch muestra demasiado. Arréglalo para que con <code>$runa = ${d}</code> salga solo <em>${exp}</em>.`,
      vars: { runa: d }, showVars: true, starter: 'switch ($runa) {\n    case 1:\n        echo "Fuego";\n    case 2:\n        echo "Hielo";\n    case 3:\n        echo "Rayo";\n}',
      check: (r) => r.output.trim() === exp ? ok('Una sola runa.') : no(`Salida «${r.output}»; debería ser «${exp}».`),
      hints: ['Sin <code>break</code>, la ejecución «cae» al siguiente case.', '<code>switch ($runa) {\n    case 1:\n        echo "Fuego";\n        break;\n    case 2:\n        echo "Hielo";\n        break;\n    case 3:\n        echo "Rayo";\n        break;\n}</code>'], expectedTime: 28 }; },
  ],
  bucles: [
    (rng, ctx) => { const w = pick(rng, ['forma', 'clase', 'objeto', 'molde']); return {
      title: 'Letra a letra', prompt: `${ctx.flavor} Muestra <code>$palabra</code> en mayúsculas letra a letra con un <code>while</code>, usando <code>strlen</code> y <code>strtoupper</code>.`,
      vars: { palabra: w }, showVars: true, starter: '$i = 0;\nwhile ($i < █) {\n    \n    $i++;\n}',
      check: (r, code) => r.output.trim() === w.toUpperCase() && /while/.test(code) && /strlen/.test(code) ? ok('La palabra se alza.') : no(`Salida «${r.output}»; debería ser «${w.toUpperCase()}» (usa while y strlen).`),
      hints: ['<code>$palabra[$i]</code> es la letra en la posición $i.', '<code>$i = 0;\nwhile ($i &lt; strlen($palabra)) {\n    echo strtoupper($palabra[$i]);\n    $i++;\n}</code>'], expectedTime: 30 }; },
  ],
  clases: [
    (rng, ctx) => { const n = pick(rng, NAMES), f = int(rng, 10, 99); return {
      title: 'Da forma', prompt: `${ctx.flavor} La clase ya existe. Crea <code>$g</code>, un <em>Automata</em> llamado <em>"${n}"</em> con fuerza ${f}, y muestra su nombre.`,
      starter: `class Automata {\n    public $nombre;\n    public $fuerza;\n    public function __construct($nombre, $fuerza) {\n        $this->nombre = $nombre;\n        $this->fuerza = $fuerza;\n    }\n}\n$g = █;\n`,
      check: (r, code) => r.output.trim() === n && /new\s+Automata\s*\(/.test(code) ? ok('Una forma nueva respira.') : no(!/new\s+Automata/.test(code) ? 'Los objetos se crean con new Automata(...).' : `Salida «${r.output}»; debería ser «${n}».`),
      hints: ['<code>new Clase(argumentos)</code>', `<code>class Automata {\n    public $nombre;\n    public $fuerza;\n    public function __construct($nombre, $fuerza) {\n        $this-&gt;nombre = $nombre;\n        $this-&gt;fuerza = $fuerza;\n    }\n}\n$g = new Automata("${n}", ${f});\necho $g-&gt;nombre;</code>`], expectedTime: 30 }; },
    (rng, ctx) => { const n = pick(rng, NAMES); return {
      title: 'El constructor olvida', prompt: `${ctx.flavor} El constructor no guarda nada. Corrígelo para que se muestre <em>${n}</em>.`,
      starter: `class Automata {\n    public $nombre;\n    public function __construct($nombre) {\n        $nombre = $nombre;\n    }\n}\n$g = new Automata("${n}");\necho $g->nombre;`,
      check: (r) => r.output.trim() === n ? ok('Ahora recuerda.') : no(`Salida «${r.output}». Dentro de un método, la propiedad del objeto es $this->nombre.`),
      hints: ['Falta <code>$this-&gt;</code>.', `<code>class Automata {\n    public $nombre;\n    public function __construct($nombre) {\n        $this-&gt;nombre = $nombre;\n    }\n}\n$g = new Automata("${n}");\necho $g-&gt;nombre;</code>`], expectedTime: 25 }; },
  ],
  setter: [
    (rng, ctx) => { const f = int(rng, 30, 60); return {
      title: 'Solo si es mayor', prompt: `${ctx.flavor} Completa la condición del setter: solo cambia la fuerza si la nueva es <em>mayor</em>. Con fuerza ${f}, <code>setFuerza(${f - 5})</code> no debe cambiarla y <code>setFuerza(${f + 5})</code> sí.`,
      starter: `class Automata {\n    public $fuerza = ${f};\n    public function setFuerza($n) {\n        if (█) {\n            $this->fuerza = $n;\n        }\n    }\n}\n$g = new Automata();\n$g->setFuerza(${f - 5});\necho $g->fuerza . " ";\n$g->setFuerza(${f + 5});\necho $g->fuerza;`,
      check: (r) => r.output.trim() === `${f} ${f + 5}` ? ok('El setter protege.') : no(`Salida «${r.output}»; debería ser «${f} ${f + 5}».`),
      hints: ['Compara con la fuerza actual del objeto.', `<code>class Automata {\n    public $fuerza = ${f};\n    public function setFuerza($n) {\n        if ($n &gt; $this-&gt;fuerza) {\n            $this-&gt;fuerza = $n;\n        }\n    }\n}\n$g = new Automata();\n$g-&gt;setFuerza(${f - 5});\necho $g-&gt;fuerza . " ";\n$g-&gt;setFuerza(${f + 5});\necho $g-&gt;fuerza;</code>`], expectedTime: 30 }; },
  ],
  composicion: [
    (rng, ctx) => { const a = pick(rng, NAMES), b = pick(rng, NAMES.filter(x => x !== a)); return {
      title: 'Llaves para dos flechas', prompt: `${ctx.flavor} Muestra <em>${a} contra ${b}</em> usando interpolación dentro de comillas dobles: <code>"{$d-&gt;a1-&gt;nombre}"</code>.`,
      starter: `class G { public $nombre; function __construct($n) { $this->nombre = $n; } }\nclass D { public $a1; public $a2; function __construct($a, $b) { $this->a1 = $a; $this->a2 = $b; } }\n$d = new D(new G("${a}"), new G("${b}"));\necho "█";`,
      check: (r, code) => r.output.trim() === `${a} contra ${b}` && /\{\$d->a1->nombre\}/.test(code) ? ok('Las llaves sostienen la frase.') : no(!/\{\$d->a1->nombre\}/.test(code) ? 'Usa la forma {$d->a1->nombre} dentro de las comillas.' : `Salida «${r.output}».`),
      hints: ['Sin llaves PHP solo entiende una flecha.', `<code>class G { public $nombre; function __construct($n) { $this-&gt;nombre = $n; } }\nclass D { public $a1; public $a2; function __construct($a, $b) { $this-&gt;a1 = $a; $this-&gt;a2 = $b; } }\n$d = new D(new G("${a}"), new G("${b}"));\necho "{$d-&gt;a1-&gt;nombre} contra {$d-&gt;a2-&gt;nombre}";</code>`], expectedTime: 30 }; },
  ],
  array_objetos: [
    (rng, ctx) => { const n = int(rng, 2, 4); return {
      title: 'Al registro', prompt: `${ctx.flavor} Completa <code>agregar()</code> para que añada el objeto al array <code>$lista</code>. Se añaden ${n} y se muestra el total.`,
      starter: `class Registro {\n    public $lista = [];\n    public function agregar($x) {\n        █\n    }\n}\n$r = new Registro();\nfor ($i = 0; $i < ${n}; $i++) { $r->agregar($i); }\necho count($r->lista);`,
      check: (r) => r.output.trim() === String(n) ? ok('Registrado.') : no(`Salida «${r.output}»; debería ser ${n}.`),
      hints: ['<code>$this-&gt;lista[] = ...</code>', `<code>class Registro {\n    public $lista = [];\n    public function agregar($x) {\n        $this-&gt;lista[] = $x;\n    }\n}\n$r = new Registro();\nfor ($i = 0; $i &lt; ${n}; $i++) { $r-&gt;agregar($i); }\necho count($r-&gt;lista);</code>`], expectedTime: 25 }; },
  ],
  comparar_objetos: [
    (rng, ctx) => { const a = pick(rng, NAMES), b = pick(rng, NAMES.filter(x => x !== a)); return {
      title: 'Devuelve el objeto', prompt: `${ctx.flavor} <code>mayor()</code> debe <em>devolver el objeto</em> con más fuerza (no su nombre). Arréglalo.`,
      starter: `class G { public $nombre; public $fuerza; function __construct($n, $f) { $this->nombre = $n; $this->fuerza = $f; } }\nfunction mayor($x, $y) {\n    if ($x->fuerza >= $y->fuerza) {\n        return $x->nombre;\n    }\n    return $y->nombre;\n}\necho mayor(new G("${a}", 9), new G("${b}", 4))->nombre;`,
      check: (r) => r.output.trim() === a ? ok('Devuelve la forma entera.') : no(r.error ? r.error.message : `Salida «${r.output}».`),
      hints: ['Si devuelves el nombre (un texto), luego no puedes hacer ->nombre.', `<code>class G { public $nombre; public $fuerza; function __construct($n, $f) { $this-&gt;nombre = $n; $this-&gt;fuerza = $f; } }\nfunction mayor($x, $y) {\n    if ($x-&gt;fuerza &gt;= $y-&gt;fuerza) {\n        return $x;\n    }\n    return $y;\n}\necho mayor(new G("${a}", 9), new G("${b}", 4))-&gt;nombre;</code>`], expectedTime: 30 }; },
  ],
  tipado: [
    (rng, ctx) => { const n = pick(rng, NAMES); return {
      title: 'El mismo, no uno igual', prompt: `${ctx.flavor} Hay dos objetos idénticos por dentro. Haz que la comparación solo sea verdadera si es <em>el mismo objeto</em>, para que se muestre <em>no</em>.`,
      starter: `class G { public $nombre; function __construct($n) { $this->nombre = $n; } }\n$a = new G("${n}");\n$b = new G("${n}");\necho ($a █ $b) ? "si" : "no";`,
      check: (r, code) => r.output.trim() === 'no' && /===/.test(code) ? ok('Identidad, no parecido.') : no('Compara con === (mismo objeto).'),
      hints: ['<code>==</code> compara propiedades; <code>===</code> comprueba que sea el mismo objeto.', `<code>class G { public $nombre; function __construct($n) { $this-&gt;nombre = $n; } }\n$a = new G("${n}");\n$b = new G("${n}");\necho ($a === $b) ? "si" : "no";</code>`], expectedTime: 20 }; },
  ],
};
void e;
