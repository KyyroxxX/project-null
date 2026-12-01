// Puzles del Capítulo IV · Los Moldes: clases, constructor y $this, métodos, setter con regla,
// objetos dentro de objetos y arrays de objetos. Es el mismo camino que el examen, contado como historia.
// Cada comprobación añade un ARNÉS: código nuevo que crea otros objetos con tu clase. Imprimir el texto a mano no basta.
import { runPHP } from '../lang/php/interpreter.js';

const MARK = '§§';
const err = (r) => ({ ok: false, msg: r.error.code === 'timeout' ? 'El código no termina nunca.' : (r.error.phpMessage || r.error.message || 'Error al ejecutar.') });
// Ejecuta tu código y, detrás, el arnés. Devuelve solo lo que imprime el arnés.
const harness = (code, h) => {
  const r = runPHP(code + `\necho "${MARK}";\n` + h, { maxSteps: 40000 });
  if (r.error) return { error: r.error };
  const i = r.output.indexOf(MARK);
  return { out: i < 0 ? '' : r.output.slice(i + MARK.length) };
};
const lines = (s) => String(s).split(/<br\s*\/?>|\n/i).map(x => x.trim()).filter(Boolean);
// ¿El método NOMBRE tiene un return en su cuerpo?
const returns = (code, name) => {
  const m = new RegExp('function\\s+' + name + '\\s*\\(').exec(code);
  if (!m) return false;
  const body = code.slice(m.index, code.indexOf('}', code.indexOf('{', m.index)) + 1);
  return /\breturn\b/.test(body);
};
// Errores clásicos con nombre propio
function classic(code) {
  if (/\$this->\$\w+/.test(code)) return '<code>$this->$nombre</code>: sobra el segundo <code>$</code>. La propiedad se escribe <code>$this->nombre</code>.';
  if (/function\s+__construct[^{]*\{[^}]*^\s*\$(\w+)\s*=\s*\$\1\s*;/m.test(code)) return 'Dentro del constructor, <code>$nombre = $nombre;</code> no guarda nada en el objeto: hace falta <code>$this-></code>.';
  if (/function\s+_construct\b/.test(code)) return 'El constructor lleva <em>dos</em> guiones bajos: <code>__construct</code>.';
  return null;
}

export const TASKS = {
  // 1 · El primer molde: una clase con una propiedad
  farol: {
    kicker: 'Moldes · El primer molde', title: 'Una clase, un objeto', concepts: ['clases'], expectedTime: 90,
    prompt: `Un molde de farol, vacío. Una <em>clase</em> es el molde; un <em>objeto</em> es lo que sale de él con <code>new</code>.<br>Dentro de la clase <code>Farol</code>, declara la propiedad pública <code>$color</code>. El resto ya está escrito.`,
    starter: 'class Farol {\n    █\n}\n$f = new Farol();\n$f->color = "azul";\necho $f->color;',
    check: (res, code) => {
      if (res.error) return err(res);
      if (!/class\s+Farol/.test(code)) return { ok: false, msg: 'Falta la clase Farol.' };
      if (!/public\s+\$color\s*[;=]/.test(code)) return { ok: false, msg: 'Declara la propiedad dentro de la clase: <code>public $color;</code>' };
      if (res.output.trim() !== 'azul') return { ok: false, msg: `Sale «${res.output.trim()}»; debería salir «azul».` };
      const h = harness(code, '$g = new Farol();\n$g->color = "rojo";\necho $g->color;');
      if (h.error) return err(h);
      return h.out === 'rojo' ? { ok: true, msg: 'Del molde sale un farol. Y otro. Y otro.' } : { ok: false, msg: 'Un segundo farol no guarda su propio color.' };
    },
    hints: ['Las propiedades se declaran con <code>public</code> y el nombre con <code>$</code>, terminado en <code>;</code>.', '<code>class Farol {\n    public $color;\n}\n$f = new Farol();\n$f-&gt;color = "azul";\necho $f-&gt;color;</code>'],
  },
  // 2 · El constructor y $this
  vecino: {
    kicker: 'Moldes · El molde de los vecinos', title: 'El constructor', concepts: ['clases'], expectedTime: 130,
    prompt: `Cada vecino de la ciudad tiene <em>nombre</em> y <em>oficio</em>. El <code>__construct</code> se ejecuta al hacer <code>new</code> y recibe los datos.<br>Completa el constructor para que guarde los dos parámetros <em>en el objeto</em>: dentro de la clase, el objeto se llama <code>$this</code>.<br>Se crearán otros vecinos para comprobarlo.`,
    starter: 'class Vecino {\n    public $nombre;\n    public $oficio;\n    public function __construct($nombre, $oficio) {\n        █\n    }\n}\n$d = new Vecino("Darío", "moldeador");\necho $d->nombre . " (" . $d->oficio . ")";',
    check: (res, code) => {
      const c = classic(code); if (c) return { ok: false, msg: c };
      if (res.error) return err(res);
      if (res.output.trim() !== 'Darío (moldeador)') return { ok: false, msg: `Sale «${res.output.trim()}»; debería salir «Darío (moldeador)». ¿Usas <code>$this-></code> en el constructor?` };
      const h = harness(code, '$x = new Vecino("Ida", "alumna");\n$y = new Vecino("Teo", "herrero");\necho $x->nombre . "|" . $x->oficio . "|" . $y->nombre;');
      if (h.error) return err(h);
      return h.out === 'Ida|alumna|Teo' ? { ok: true, msg: 'Cada vecino guarda lo suyo.' } : { ok: false, msg: `Con otros vecinos sale «${h.out}»: no escribas los datos a mano, usa los parámetros.` };
    },
    hints: ['<code>$this->nombre</code> es la propiedad del objeto; <code>$nombre</code> es el parámetro que llega.', 'Una línea por propiedad: <code>$this->nombre = $nombre;</code>', '<code>class Vecino {\n    public $nombre;\n    public $oficio;\n    public function __construct($nombre, $oficio) {\n        $this-&gt;nombre = $nombre;\n        $this-&gt;oficio = $oficio;\n    }\n}\n$d = new Vecino("Darío", "moldeador");\necho $d-&gt;nombre . " (" . $d-&gt;oficio . ")";</code>'],
  },
  // 3 · Un método que devuelve
  presentarse: {
    kicker: 'Moldes · La voz del molde', title: 'Un método', concepts: ['clases', 'funciones'], expectedTime: 120,
    prompt: `Un método es una función que vive dentro de la clase y puede usar <code>$this</code>.<br>Escribe <code>presentarse()</code>: debe <em>devolver</em> (no mostrar) el texto <em>Soy NOMBRE, OFICIO.</em> con los datos del objeto. Ejemplo: <em>Soy Darío, moldeador.</em>`,
    starter: 'class Vecino {\n    public $nombre;\n    public $oficio;\n    public function __construct($nombre, $oficio) {\n        $this->nombre = $nombre;\n        $this->oficio = $oficio;\n    }\n    public function presentarse() {\n        █\n    }\n}\n$d = new Vecino("Darío", "moldeador");\necho $d->presentarse();',
    check: (res, code) => {
      const c = classic(code); if (c) return { ok: false, msg: c };
      if (res.error) return err(res);
      if (!/return/.test(code.slice(code.indexOf('presentarse')))) return { ok: false, msg: 'El método tiene que devolver el texto con <code>return</code>; el echo ya lo hace quien lo llama.' };
      const h = harness(code, '$t = new Vecino("Teo", "herrero");\necho $t->presentarse();');
      if (h.error) return err(h);
      return h.out === 'Soy Teo, herrero.' ? { ok: true, msg: 'El vecino sabe decir quién es.' } : { ok: false, msg: `Para un vecino «Teo, herrero» devuelve «${h.out}»; debería devolver «Soy Teo, herrero.» (con la coma y el punto).` };
    },
    hints: ['Dentro de comillas dobles: <code>"Soy {$this->nombre}, ..."</code>, o concatena con el punto.', 'No olvides el punto final.', '<code>class Vecino {\n    public $nombre;\n    public $oficio;\n    public function __construct($nombre, $oficio) {\n        $this-&gt;nombre = $nombre;\n        $this-&gt;oficio = $oficio;\n    }\n    public function presentarse() {\n        return "Soy " . $this-&gt;nombre . ", " . $this-&gt;oficio . ".";\n    }\n}\n$d = new Vecino("Darío", "moldeador");\necho $d-&gt;presentarse();</code>'],
  },
  // 4 · Un setter que decide
  setter: {
    kicker: 'Fundición · La regla del yunque', title: 'Un setter con regla', concepts: ['setter'], expectedTime: 150,
    prompt: `Un <em>setter</em> cambia una propiedad, pero puede negarse. En la Fundición, la temperatura de un molde solo puede <em>subir</em>.<br>Completa <code>setTemperatura($nueva)</code>:<pre>si $nueva es mayor que la actual → la guarda y muestra «Temperatura: N»
si no                             → muestra «No puede bajar de N» (N = la actual)</pre>`,
    starter: 'class Molde {\n    public $temperatura = 100;\n    public function setTemperatura($nueva) {\n        █\n    }\n}\n$m = new Molde();\n$m->setTemperatura(80);',
    check: (res, code) => {
      const c = classic(code); if (c) return { ok: false, msg: c };
      if (res.error) return err(res);
      const h = harness(code, '$a = new Molde();\n$a->setTemperatura(50);\necho "|";\n$a->setTemperatura(300);\necho "|" . $a->temperatura . "|";\n$a->setTemperatura(200);\necho "|" . $a->temperatura;');
      if (h.error) return err(h);
      const exp = 'No puede bajar de 100|Temperatura: 300|300|No puede bajar de 300|300';
      if (h.out === exp) return { ok: true, msg: 'El molde protege sus propios datos.' };
      if (/Temperatura: 300\|300\|No puede bajar de 200/.test(h.out)) return { ok: false, msg: 'En el mensaje de error muestra la temperatura <em>actual</em> (<code>$this->temperatura</code>), no la nueva.' };
      if (/\|50\|/.test(h.out) || h.out.endsWith('|200')) return { ok: false, msg: 'La temperatura ha bajado: compara antes de asignar, y compara con <code>$this->temperatura</code>.' };
      return { ok: false, msg: `Probando 50, 300 y 200 sale «${h.out}». Se esperaba «${exp}».` };
    },
    hints: ['Compara el parámetro con la propiedad: <code>if ($nueva > $this->temperatura)</code>.', 'Asigna solo dentro del if; el else solo avisa.', '<code>class Molde {\n    public $temperatura = 100;\n    public function setTemperatura($nueva) {\n        if ($nueva &gt; $this-&gt;temperatura) {\n            $this-&gt;temperatura = $nueva;\n            echo "Temperatura: " . $nueva;\n        } else {\n            echo "No puede bajar de " . $this-&gt;temperatura;\n        }\n    }\n}\n$m = new Molde();\n$m-&gt;setTemperatura(80);</code>'],
  },
  // 5 · Objetos dentro de objetos
  taller: {
    kicker: 'Fundición · El taller', title: 'Objetos dentro de objetos', concepts: ['composicion'], expectedTime: 160,
    prompt: `Un <code>Taller</code> guarda dos <em>objetos</em> <code>Vecino</code>: el maestro y el aprendiz.<br>Completa el constructor (guarda los dos objetos) y el método <code>describir()</code>, que <em>devuelve</em> <em>MAESTRO enseña a APRENDIZ</em> usando sus nombres.<br>Con dos flechas dentro de comillas, usa llaves: <code>"{$this->maestro->nombre}"</code>.`,
    starter: 'class Vecino {\n    public $nombre;\n    public function __construct($nombre) {\n        $this->nombre = $nombre;\n    }\n}\nclass Taller {\n    public $maestro;\n    public $aprendiz;\n    public function __construct(Vecino $maestro, Vecino $aprendiz) {\n        █\n    }\n    public function describir() {\n        \n    }\n}\n$t = new Taller(new Vecino("Darío"), new Vecino("Vey"));\necho $t->describir();',
    check: (res, code) => {
      const c = classic(code); if (c) return { ok: false, msg: c };
      if (/"[^"]*\$this->\w+->\w+[^"]*"/.test(code) && !/\{\$this->\w+->\w+\}/.test(code)) return { ok: false, msg: 'Dentro de comillas dobles, con dos flechas hacen falta llaves: <code>"{$this->maestro->nombre}"</code>.' };
      if (res.error) return err(res);
      if (!returns(code, 'describir')) return { ok: false, msg: 'describir() tiene que <em>devolver</em> el texto con <code>return</code>.' };
      const h = harness(code, '$x = new Taller(new Vecino("Ana"), new Vecino("Bo"));\necho $x->describir() . "|" . $x->aprendiz->nombre;');
      if (h.error) return err(h);
      if (h.out === 'Ana enseña a Bo|Bo') return { ok: true, msg: 'El taller sostiene a los dos.' };
      if (h.out === '|Bo' || h.out.startsWith('|')) return { ok: false, msg: 'describir() no devuelve nada: falta <code>return</code>.' };
      return { ok: false, msg: `Con «Ana» y «Bo» sale «${h.out.split('|')[0]}»; debería salir «Ana enseña a Bo».` };
    },
    hints: ['En el constructor: <code>$this->maestro = $maestro;</code> y lo mismo con el aprendiz.', 'Para llegar al nombre se encadenan flechas: <code>$this->maestro->nombre</code>.', '<code>class Vecino {\n    public $nombre;\n    public function __construct($nombre) {\n        $this-&gt;nombre = $nombre;\n    }\n}\nclass Taller {\n    public $maestro;\n    public $aprendiz;\n    public function __construct(Vecino $maestro, Vecino $aprendiz) {\n        $this-&gt;maestro = $maestro;\n        $this-&gt;aprendiz = $aprendiz;\n    }\n    public function describir() {\n        return "{$this-&gt;maestro-&gt;nombre} enseña a {$this-&gt;aprendiz-&gt;nombre}";\n    }\n}\n$t = new Taller(new Vecino("Darío"), new Vecino("Vey"));\necho $t-&gt;describir();</code>'],
  },
  // 6 · Un array de objetos
  ciudad: {
    kicker: 'Fundición · El censo de la ciudad', title: 'Un array de objetos', concepts: ['array_objetos'], expectedTime: 170,
    prompt: `La <code>Ciudad</code> guarda a sus vecinos en un array de objetos que empieza vacío.<br>Completa los tres métodos:<pre>agregar(Vecino $v) → lo añade al final del array
listar()           → muestra el nombre de cada vecino seguido de &lt;br&gt;
contar()           → devuelve cuántos vecinos hay</pre>`,
    starter: 'class Vecino {\n    public $nombre;\n    public function __construct($nombre) {\n        $this->nombre = $nombre;\n    }\n}\nclass Ciudad {\n    public $vecinos = [];\n    public function agregar(Vecino $v) {\n        █\n    }\n    public function listar() {\n        \n    }\n    public function contar() {\n        \n    }\n}\n$c = new Ciudad();\n$c->agregar(new Vecino("Maren"));\n$c->agregar(new Vecino("Tobin"));\n$c->listar();\necho "Total: " . $c->contar();',
    check: (res, code) => {
      const c = classic(code); if (c) return { ok: false, msg: c };
      if (/foreach\s*\(\s*\$\w+\s+in\s/.test(code)) return { ok: false, msg: '<code>foreach ($a in $b)</code> no existe en PHP: es <code>foreach ($this->vecinos as $v)</code>.' };
      if (res.error) return err(res);
      if (!returns(code, 'contar')) return { ok: false, msg: 'contar() tiene que <em>devolver</em> el número: <code>return count($this->vecinos);</code>' };
      const h = harness(code, '$z = new Ciudad();\n$z->agregar(new Vecino("Ana"));\n$z->agregar(new Vecino("Bo"));\n$z->agregar(new Vecino("Cira"));\n$z->listar();\necho "|" . $z->contar();');
      if (h.error) return err(h);
      const [list, n] = h.out.split('|');
      if (lines(list).join(',') !== 'Ana,Bo,Cira') return { ok: false, msg: `Con tres vecinos, listar() muestra «${lines(list).join(' / ')}»; debería mostrar Ana, Bo y Cira, uno por línea.` };
      if (n !== '3') return { ok: false, msg: `contar() devuelve «${n}»; debería devolver 3. ¿Usas <code>return count($this->vecinos)</code>?` };
      return { ok: true, msg: 'El censo vuelve a tener nombres.' };
    },
    hints: ['Añadir al final: <code>$this->vecinos[] = $v;</code>', 'listar() recorre <code>$this->vecinos</code> con foreach y muestra <code>$v->nombre</code>; contar() hace <code>return count(...)</code>.', '<code>class Vecino {\n    public $nombre;\n    public function __construct($nombre) {\n        $this-&gt;nombre = $nombre;\n    }\n}\nclass Ciudad {\n    public $vecinos = [];\n    public function agregar(Vecino $v) {\n        $this-&gt;vecinos[] = $v;\n    }\n    public function listar() {\n        foreach ($this-&gt;vecinos as $v) {\n            echo $v-&gt;nombre . "&lt;br&gt;";\n        }\n    }\n    public function contar() {\n        return count($this-&gt;vecinos);\n    }\n}\n$c = new Ciudad();\n$c-&gt;agregar(new Vecino("Maren"));\n$c-&gt;agregar(new Vecino("Tobin"));\n$c-&gt;listar();\necho "Total: " . $c-&gt;contar();</code>'],
  },
};
