// Puzles del Capítulo V · La Declaración. La síntesis: parámetros tipados, devolver el objeto (no su nombre),
// identidad con === frente a ==, contar coincidencias con un foreach y, al final, la clase de Vey.
// Cada comprobación añade un ARNÉS que crea otros objetos con tu código.
import { runPHP } from '../lang/php/interpreter.js';

const MARK = '§§';
const err = (r) => ({ ok: false, msg: r.error.code === 'timeout' ? 'El código no termina nunca.' : (r.error.phpMessage || r.error.message || 'Error al ejecutar.') });
const harness = (code, h) => {
  const r = runPHP(code + `\necho "${MARK}";\n` + h, { maxSteps: 40000 });
  if (r.error) return { error: r.error };
  const i = r.output.indexOf(MARK);
  return { out: i < 0 ? '' : r.output.slice(i + MARK.length) };
};
const lines = (s) => String(s).split(/<br\s*\/?>|\n/i).map(x => x.trim()).filter(Boolean);
const returns = (code, name) => {
  const m = new RegExp('function\\s+' + name + '\\s*\\(').exec(code);
  if (!m) return false;
  const body = code.slice(m.index, code.indexOf('}', code.indexOf('{', m.index)) + 1);
  return /\breturn\b/.test(body);
};
function classic(code) {
  if (/\$this->\$\w+/.test(code)) return '<code>$this->$nombre</code>: sobra el segundo <code>$</code>. La propiedad se escribe <code>$this->nombre</code>.';
  if (/function\s+_construct\b/.test(code)) return 'El constructor lleva <em>dos</em> guiones bajos: <code>__construct</code>.';
  if (/foreach\s*\(\s*\$\w+\s+in\s/.test(code)) return '<code>foreach ($a in $b)</code> no existe en PHP: es <code>foreach ($lista as $elemento)</code>.';
  return null;
}
const RECUERDO = 'class Recuerdo {\n    public $texto;\n    public $capitulo;\n    public function __construct($texto, $capitulo) {\n        $this->texto = $texto;\n        $this->capitulo = $capitulo;\n    }\n}\n';

export const TASKS = {
  // 1 · Guardar los recuerdos: un array de objetos con parámetro tipado
  recuerdos: {
    kicker: 'El camino · Los recuerdos', title: 'Lo que has vivido', concepts: ['array_objetos', 'tipado'], expectedTime: 150,
    prompt: `En el camino al Silencio, tus recuerdos se te caen de los bolsillos. Guárdalos.<br>Completa <code>Viajero</code>: <code>recordar(Recuerdo $r)</code> añade el recuerdo al array y <code>cuantos()</code> <em>devuelve</em> cuántos hay.<br><code>Recuerdo $r</code> obliga a que lo que llegue sea un Recuerdo.`,
    starter: RECUERDO + 'class Viajero {\n    public $recuerdos = [];\n    public function recordar(Recuerdo $r) {\n        █\n    }\n    public function cuantos() {\n        \n    }\n}\n$v = new Viajero();\n$v->recordar(new Recuerdo("Hola, mundo", 1));\n$v->recordar(new Recuerdo("Las siete en punto", 2));\necho $v->cuantos();',
    check: (res, code) => {
      const c = classic(code); if (c) return { ok: false, msg: c };
      if (res.error) return err(res);
      if (!/function\s+recordar\s*\(\s*Recuerdo\s+\$\w+/.test(code)) return { ok: false, msg: 'Mantén el tipo en el parámetro: <code>recordar(Recuerdo $r)</code>.' };
      if (!returns(code, 'cuantos')) return { ok: false, msg: 'cuantos() tiene que <em>devolver</em> el número con <code>return</code>.' };
      const h = harness(code, '$w = new Viajero();\n$w->recordar(new Recuerdo("a", 1));\n$w->recordar(new Recuerdo("b", 2));\n$w->recordar(new Recuerdo("c", 3));\necho $w->cuantos() . "|" . $w->recuerdos[2]->texto;');
      if (h.error) return err(h);
      return h.out === '3|c' ? { ok: true, msg: 'Ya no se te caen.' } : { ok: false, msg: `Con tres recuerdos sale «${h.out}»; debería salir «3|c» (el tercero, en la posición 2).` };
    },
    hints: ['Añadir al final del array de la clase: <code>$this->recuerdos[] = $r;</code>', 'Contar: <code>return count($this->recuerdos);</code>', '<code>' + RECUERDO.replace(/->/g, '-&gt;') + 'class Viajero {\n    public $recuerdos = [];\n    public function recordar(Recuerdo $r) {\n        $this-&gt;recuerdos[] = $r;\n    }\n    public function cuantos() {\n        return count($this-&gt;recuerdos);\n    }\n}\n$v = new Viajero();\n$v-&gt;recordar(new Recuerdo("Hola, mundo", 1));\n$v-&gt;recordar(new Recuerdo("Las siete en punto", 2));\necho $v-&gt;cuantos();</code>'],
  },
  // 2 · Devolver el objeto, no su nombre
  primero: {
    kicker: 'El camino · El recuerdo más antiguo', title: 'Devuelve el objeto entero', concepts: ['comparar_objetos'], expectedTime: 170,
    prompt: `Completa <code>masAntiguo()</code>: recorre los recuerdos y <em>devuelve el objeto</em> Recuerdo con el <code>$capitulo</code> más bajo. No su texto: el objeto entero, para que quien lo reciba pueda seguir usándolo (<code>->texto</code>, <code>->capitulo</code>…).`,
    starter: RECUERDO + 'class Viajero {\n    public $recuerdos = [];\n    public function recordar(Recuerdo $r) {\n        $this->recuerdos[] = $r;\n    }\n    public function masAntiguo() {\n        $antiguo = $this->recuerdos[0];\n        foreach ($this->recuerdos as $r) {\n            █\n        }\n        return $antiguo;\n    }\n}\n$v = new Viajero();\n$v->recordar(new Recuerdo("Las siete en punto", 2));\n$v->recordar(new Recuerdo("Hola, mundo", 1));\necho $v->masAntiguo()->texto;',
    check: (res, code) => {
      const c = classic(code); if (c) return { ok: false, msg: c };
      if (/return\s+\$\w+->texto\s*;/.test(code)) return { ok: false, msg: 'Devuelves el texto, no el objeto. Devuelve <code>$antiguo</code> entero: luego ya se le pide <code>->texto</code>.' };
      if (res.error) return err(res);
      const h = harness(code, '$w = new Viajero();\n$w->recordar(new Recuerdo("c", 3));\n$w->recordar(new Recuerdo("a", 1));\n$w->recordar(new Recuerdo("b", 2));\n$x = $w->masAntiguo();\necho $x->texto . "|" . $x->capitulo . "|" . ($x === $w->recuerdos[1] ? "mismo" : "otro");');
      if (h.error) return err(h);
      if (h.out === 'a|1|mismo') return { ok: true, msg: 'El primero de todos: «Hola, mundo».' };
      if (h.out.startsWith('c|3')) return { ok: false, msg: 'Sale el primero del array, no el más antiguo: dentro del foreach, compara <code>$r->capitulo</code> con <code>$antiguo->capitulo</code> y quédate con el menor.' };
      return { ok: false, msg: `Con capítulos 3, 1 y 2 sale «${h.out}»; debería devolver el del capítulo 1.` };
    },
    hints: ['Si <code>$r->capitulo</code> es menor que <code>$antiguo->capitulo</code>, ese pasa a ser el antiguo.', '<code>if ($r->capitulo &lt; $antiguo->capitulo) { $antiguo = $r; }</code>', '<code>' + RECUERDO.replace(/->/g, '-&gt;') + 'class Viajero {\n    public $recuerdos = [];\n    public function recordar(Recuerdo $r) {\n        $this-&gt;recuerdos[] = $r;\n    }\n    public function masAntiguo() {\n        $antiguo = $this-&gt;recuerdos[0];\n        foreach ($this-&gt;recuerdos as $r) {\n            if ($r-&gt;capitulo &lt; $antiguo-&gt;capitulo) {\n                $antiguo = $r;\n            }\n        }\n        return $antiguo;\n    }\n}\n$v = new Viajero();\n$v-&gt;recordar(new Recuerdo("Las siete en punto", 2));\n$v-&gt;recordar(new Recuerdo("Hola, mundo", 1));\necho $v-&gt;masAntiguo()-&gt;texto;</code>'],
  },
  // 3 · El doble: === frente a ==
  doble: {
    kicker: 'El Templo · El espejo', title: 'El mismo, no uno igual', concepts: ['tipado', 'comparar_objetos'], expectedTime: 120,
    prompt: `En la entrada del Templo hay un espejo que fabrica copias perfectas. El Compilador quiere sustituirte por una: mismo nombre, mismos datos.<br>Completa <code>esElMismo($a, $b)</code> para que <em>devuelva</em> <code>true</code> solo si <code>$a</code> y <code>$b</code> son <em>el mismo objeto</em>, no dos iguales.`,
    starter: 'class Persona {\n    public $nombre;\n    public function __construct($nombre) {\n        $this->nombre = $nombre;\n    }\n}\nfunction esElMismo($a, $b) {\n    █\n}\n$vey = new Persona("Vey");\n$copia = new Persona("Vey");\necho esElMismo($vey, $copia) ? "es Vey" : "es una copia";',
    check: (res, code) => {
      if (res.error) return err(res);
      if (/\$a\s*==\s*\$b/.test(code) && !/===/.test(code)) return { ok: false, msg: '<code>==</code> solo mira si tienen los mismos datos: la copia pasaría por ti. Para «el mismo objeto» se usa <code>===</code>.' };
      if (/->nombre/.test(code.slice(code.indexOf('function esElMismo')))) return { ok: false, msg: 'Comparar nombres no basta: la copia también se llama Vey. Compara los objetos con <code>===</code>.' };
      const h = harness(code, '$p = new Persona("X");\n$q = new Persona("X");\n$r = $p;\necho (esElMismo($p, $q) ? "s" : "n") . (esElMismo($p, $r) ? "s" : "n") . (esElMismo($p, $p) ? "s" : "n");');
      if (h.error) return err(h);
      return h.out === 'nss' ? { ok: true, msg: 'El espejo no te engaña.' } : { ok: false, msg: `Con dos iguales, el mismo y una referencia al mismo sale «${h.out}»; debería salir «nss».` };
    },
    hints: ['<code>==</code> compara propiedades; <code>===</code> comprueba que sea el mismo objeto.', '<code>return $a === $b;</code>', '<code>class Persona {\n    public $nombre;\n    public function __construct($nombre) {\n        $this-&gt;nombre = $nombre;\n    }\n}\nfunction esElMismo($a, $b) {\n    return $a === $b;\n}\n$vey = new Persona("Vey");\n$copia = new Persona("Vey");\necho esElMismo($vey, $copia) ? "es Vey" : "es una copia";</code>'],
  },
  // 4 · Contar coincidencias con ===
  borrados: {
    kicker: 'El Templo · El libro de correcciones', title: 'Cuántas veces', concepts: ['tipado', 'array_objetos'], expectedTime: 170,
    prompt: `El Compilador apunta cada corrección: a quién borró. Completa <code>contarBorrados(Persona $p)</code>: recorre <code>$this->borrados</code> y <em>devuelve</em> cuántas veces aparece <em>esa</em> persona (el mismo objeto, con <code>===</code>).`,
    starter: 'class Persona {\n    public $nombre;\n    public function __construct($nombre) {\n        $this->nombre = $nombre;\n    }\n}\nclass Libro {\n    public $borrados = [];\n    public function anotar(Persona $p) {\n        $this->borrados[] = $p;\n    }\n    public function contarBorrados(Persona $p) {\n        $n = 0;\n        █\n        return $n;\n    }\n}\n$sareth = new Persona("Sareth");\n$alidara = new Persona("Alidara");\n$libro = new Libro();\n$libro->anotar($sareth);\n$libro->anotar($alidara);\n$libro->anotar($sareth);\necho $libro->contarBorrados($sareth);',
    check: (res, code) => {
      const c = classic(code); if (c) return { ok: false, msg: c };
      if (res.error) return err(res);
      const h = harness(code, '$a = new Persona("Mismo");\n$b = new Persona("Mismo");\n$l = new Libro();\n$l->anotar($a);\n$l->anotar($b);\n$l->anotar($a);\n$l->anotar($a);\necho $l->contarBorrados($a) . "|" . $l->contarBorrados($b) . "|" . $l->contarBorrados(new Persona("Nadie"));');
      if (h.error) return err(h);
      if (h.out === '3|1|0') return { ok: true, msg: 'Sareth: dos veces. El Compilador lo borró dos veces.' };
      if (h.out === '4|4|0') return { ok: false, msg: 'Estás contando por nombre (o con ==): dos personas distintas pueden llamarse igual. Compara con <code>===</code>.' };
      return { ok: false, msg: `Con dos personas que se llaman igual sale «${h.out}»; debería salir «3|1|0».` };
    },
    hints: ['Un foreach por <code>$this->borrados</code> y un if que compare cada uno con <code>$p</code> usando <code>===</code>.', 'Si coincide, <code>$n++;</code>', '<code>class Persona {\n    public $nombre;\n    public function __construct($nombre) {\n        $this-&gt;nombre = $nombre;\n    }\n}\nclass Libro {\n    public $borrados = [];\n    public function anotar(Persona $p) {\n        $this-&gt;borrados[] = $p;\n    }\n    public function contarBorrados(Persona $p) {\n        $n = 0;\n        foreach ($this-&gt;borrados as $b) {\n            if ($b === $p) {\n                $n++;\n            }\n        }\n        return $n;\n    }\n}\n$sareth = new Persona("Sareth");\n$alidara = new Persona("Alidara");\n$libro = new Libro();\n$libro-&gt;anotar($sareth);\n$libro-&gt;anotar($alidara);\n$libro-&gt;anotar($sareth);\necho $libro-&gt;contarBorrados($sareth);</code>'],
  },
  // 5 · La clase de Sareth: un setter que no deja borrar
  sareth: {
    kicker: 'El Templo · La clase de Sareth', title: 'Algo que no se pueda borrar', concepts: ['setter', 'clases'], expectedTime: 170,
    prompt: `Sareth te deja reescribir su clase. Solo pide una cosa: que su memoria no se pueda vaciar.<br>Completa <code>setMemoria($nueva)</code>: si <code>$nueva</code> es un texto vacío (<code>""</code>), no la cambia y muestra <em>No se borra.</em>; si no, la guarda y muestra <em>Recuerda: TEXTO</em>.`,
    starter: 'class Sareth {\n    public $memoria;\n    public function __construct($memoria) {\n        $this->memoria = $memoria;\n    }\n    public function setMemoria($nueva) {\n        █\n    }\n}\n$s = new Sareth("Su primera clase");\n$s->setMemoria("");',
    check: (res, code) => {
      const c = classic(code); if (c) return { ok: false, msg: c };
      if (res.error) return err(res);
      const h = harness(code, '$t = new Sareth("A");\n$t->setMemoria("");\necho "|" . $t->memoria . "|";\n$t->setMemoria("B");\necho "|" . $t->memoria;');
      if (h.error) return err(h);
      const exp = 'No se borra.|A|Recuerda: B|B';
      if (h.out === exp) return { ok: true, msg: 'Sareth lee su clase dos veces. No dice nada. Asiente.' };
      if (h.out.includes('||')) return { ok: false, msg: 'La memoria se ha vaciado: comprueba antes de asignar, y asigna solo si no está vacía.' };
      return { ok: false, msg: `Probando "" y "B" sale «${h.out}». Se esperaba «${exp}».` };
    },
    hints: ['La condición: <code>if ($nueva == "")</code> (o <code>if ($nueva === "")</code>).', 'En el else: <code>$this->memoria = $nueva;</code> y el echo con la nueva memoria.', '<code>class Sareth {\n    public $memoria;\n    public function __construct($memoria) {\n        $this-&gt;memoria = $memoria;\n    }\n    public function setMemoria($nueva) {\n        if ($nueva === "") {\n            echo "No se borra.";\n        } else {\n            $this-&gt;memoria = $nueva;\n            echo "Recuerda: " . $nueva;\n        }\n    }\n}\n$s = new Sareth("Su primera clase");\n$s-&gt;setMemoria("");</code>'],
  },
  // 6 · La Declaración: la clase de Vey
  declaracion: {
    kicker: 'El Silencio · La primera página', title: 'class Vey', concepts: ['clases', 'array_objetos'], expectedTime: 240,
    prompt: `La primera página del Registro espera desde el principio: <code>$nombre = null; // pendiente de declarar</code>.<br>Escribe tu clase entera. <code>class Vey</code> con:<pre>public $nombre;  public $recuerdos = [];
__construct($nombre)    → guarda el nombre
recordar($texto)        → añade el texto a $recuerdos
declarar()              → devuelve «Me llamo NOMBRE y recuerdo N cosas.»</pre>Después crea <code>$yo</code> con tu nombre, dale dos recuerdos y muestra <code>$yo->declarar()</code>.`,
    starter: 'class Vey {\n    █\n}\n',
    check: (res, code) => {
      const c = classic(code); if (c) return { ok: false, msg: c };
      if (res.error) return err(res);
      if (!/class\s+Vey\b/.test(code)) return { ok: false, msg: 'La clase tiene que llamarse Vey.' };
      if (!/new\s+Vey\s*\(/.test(code)) return { ok: false, msg: 'Falta crearte: <code>$yo = new Vey("Vey");</code>' };
      if (!returns(code, 'declarar')) return { ok: false, msg: 'declarar() tiene que <em>devolver</em> la frase con <code>return</code>.' };
      if (!/Me llamo .+ y recuerdo \d+ cosas\./.test(res.output)) return { ok: false, msg: `Tu programa muestra «${res.output.trim()}». Tiene que mostrar «Me llamo … y recuerdo 2 cosas.»` };
      const h = harness(code, '$z = new Vey("Ordo");\n$z->recordar("a");\n$z->recordar("b");\n$z->recordar("c");\necho $z->declarar() . "|" . count($z->recuerdos) . "|" . $z->recuerdos[0];');
      if (h.error) return err(h);
      return h.out === 'Me llamo Ordo y recuerdo 3 cosas.|3|a' ? { ok: true, msg: 'Declarado.' } : { ok: false, msg: `Con otro Vey («Ordo», tres recuerdos) sale «${h.out}»; debería salir «Me llamo Ordo y recuerdo 3 cosas.|3|a». Usa $this y count.` };
    },
    hints: ['Dos propiedades, un constructor y dos métodos: es el mismo esquema de todo el viaje.', 'declarar(): <code>return "Me llamo " . $this->nombre . " y recuerdo " . count($this->recuerdos) . " cosas.";</code>', '<code>class Vey {\n    public $nombre;\n    public $recuerdos = [];\n    public function __construct($nombre) {\n        $this-&gt;nombre = $nombre;\n    }\n    public function recordar($texto) {\n        $this-&gt;recuerdos[] = $texto;\n    }\n    public function declarar() {\n        return "Me llamo " . $this-&gt;nombre . " y recuerdo " . count($this-&gt;recuerdos) . " cosas.";\n    }\n}\n$yo = new Vey("Vey");\n$yo-&gt;recordar("Hola, mundo");\n$yo-&gt;recordar("Las siete en punto");\necho $yo-&gt;declarar();</code>'],
  },
};
