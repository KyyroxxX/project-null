// Conceptos de la Lengua de los Fundadores (PHP). Cada uno tiene su entrada en el Códice.
// La explicación es breve y en el tono del mundo; el ejemplo es PHP real que puede ejecutarse.
export const CONCEPTS = {
  echo: {
    name: 'echo: la Palabra', lang: 'php', tier: 1,
    codex: `Todo programa PHP es una lista de <em>instrucciones</em> que se ejecutan de arriba abajo. La más simple es <code>echo</code>: muestra algo.
El texto va entre comillas y cada instrucción termina con <code>;</code>, el punto final de la frase.`,
    example: `<?php\necho "Hola, mundo";\necho "Segunda línea";`,
    pitfalls: ['Olvidar el <code>;</code> al final.', 'Usar comillas tipográficas (“ ”) en vez de rectas (").', 'Escribir <code>Echo</code> o <code>ECHO</code> funciona, pero lo habitual es en minúsculas.'],
  },
  variables: {
    name: 'Variables: los Valores', lang: 'php', tier: 1,
    codex: `Una variable es un nombre que guarda un valor. En PHP empieza siempre por <code>$</code>. Con <code>=</code> le das un valor, y puedes cambiarlo después.
El nombre distingue mayúsculas: <code>$vida</code> y <code>$Vida</code> son variables distintas.`,
    example: `$vida = 60;\n$nombre = "Vey";\necho $nombre;\n$vida = $vida - 10;\necho $vida; // 50`,
    pitfalls: ['Olvidar el <code>$</code>.', 'Usar una variable antes de darle valor (Warning: Undefined variable).', '<code>=</code> asigna; <code>==</code> compara.'],
  },
  tipos: {
    name: 'Tipos de datos', lang: 'php', tier: 1,
    codex: `Cada valor tiene un tipo: <code>int</code> (enteros: 82), <code>float</code> (decimales: 25.4), <code>string</code> (texto: "Vey") y <code>bool</code> (verdad: true / false).
Los decimales se escriben con <em>punto</em>, no con coma. <code>var_dump()</code> te dice el tipo exacto de un valor.`,
    example: `$puntos = 82;\n$velocidad = 25.4;\n$piloto = "Vey";\n$activo = true;\nvar_dump($velocidad);`,
    pitfalls: ['<code>25,4</code> no es un decimal: es un error. Se escribe <code>25.4</code>.', 'Al hacer echo de <code>true</code> sale "1"; de <code>false</code>, nada.'],
  },
  aritmetica: {
    name: 'Aritmética', lang: 'php', tier: 1,
    codex: `Los operadores <code>+ - * /</code> calculan, y <code>%</code> da el resto de una división. Se respeta la precedencia: primero <code>*</code> y <code>/</code>, después <code>+</code> y <code>-</code>. Los paréntesis mandan.`,
    example: `$golpes = 3;\n$fuerza = 4;\necho $golpes * $fuerza;  // 12\necho 10 % 3;            // 1\necho (2 + 3) * 4;       // 20`,
    pitfalls: ['<code>2 + 3 * 4</code> es 14, no 20.', 'Dividir entre cero detiene el programa.'],
  },
  concat: {
    name: 'Concatenar: unir texto', lang: 'php', tier: 1,
    codex: `El operador <code>.</code> une textos: <code>"Ho" . "la"</code> es <code>"Hola"</code>. También puedes dar a <code>echo</code> varios valores separados por comas.
<code>.=</code> añade al final de una variable.`,
    example: `$nombre = "Vey";\necho "Hola, " . $nombre . "!";\necho "Nivel: ", 3;\n$runa = "AL";\n$runa .= "BA";  // "ALBA"`,
    pitfalls: ['En PHP se une con <code>.</code>, no con <code>+</code>.', 'Olvidar los espacios: <code>"Hola" . $n</code> da "HolaVey".'],
  },
  comillas: {
    name: 'Comillas simples y dobles', lang: 'php', tier: 1,
    codex: `Con comillas <em>dobles</em>, PHP sustituye las variables por su valor: <code>"Hola $nombre"</code>. Con comillas <em>simples</em>, el texto se muestra tal cual: <code>'Hola $nombre'</code>.
Para mostrar un <code>$</code> literal dentro de comillas dobles se escapa: <code>"\\$puntos"</code>. Para una comilla simple dentro de simples: <code>'Kart\\'s'</code>.
Las propiedades de objetos dentro de dobles van entre llaves: <code>"{$coche->nombre}"</code>.`,
    example: `$puntos = 82;\necho "Tienes $puntos puntos<br>";\necho 'Tienes $puntos puntos<br>';\necho "La variable \\$puntos vale $puntos";\necho 'Mario Kart\\'s scores';`,
    pitfalls: ['Esperar que <code>\'$x\'</code> muestre el valor de $x.', 'Olvidar escapar la comilla en <code>\'Kart\\\'s\'</code>.'],
  },
  constantes: {
    name: 'Constantes', lang: 'php', tier: 1,
    codex: `Una constante es un valor que no puede cambiar. Se declara con <code>const</code>, sin <code>$</code>, y por convención en MAYÚSCULAS.`,
    example: `const SALUDO = 'Hola mi nombre es ';\n$nombre = 'Vey';\necho SALUDO, $nombre, '<br>';`,
    pitfalls: ['Ponerle <code>$</code> a una constante.', 'Intentar reasignarla.'],
  },
  booleanos: {
    name: 'Verdad y comparación', lang: 'php', tier: 1,
    codex: `Las comparaciones devuelven <code>true</code> o <code>false</code>: <code>==</code> (igual valor), <code>===</code> (igual valor y tipo), <code>!=</code>, <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code>, <code>&gt;=</code>.
Se combinan con <code>&&</code> (y), <code>||</code> (o) y <code>!</code> (no).`,
    example: `$vida = 30;\n$enPeligro = $vida < 40;      // true\n$esVocal = $l == "a" || $l == "e";\nvar_dump(5 == "5", 5 === "5");`,
    pitfalls: ['<code>=</code> en lugar de <code>==</code> dentro de una comparación.', '<code>5 == "5"</code> es true; <code>5 === "5"</code> es false.'],
  },
  depurar: {
    name: 'Depurar: leer el error', lang: 'php', tier: 1,
    codex: `Todo programador pasa más tiempo leyendo errores que escribiendo código. El mensaje de PHP dice <em>qué</em> esperaba y <em>en qué línea</em>. Lee el error, ve a esa línea (o a la anterior) y busca el detalle: un <code>;</code>, un <code>$</code>, una comilla, un <code>=</code> que debería ser <code>==</code>.`,
    example: `// Parse error: syntax error, unexpected token "echo" on line 2
$vida = 50   // ← aquí falta el ;
echo $vida;`,
    pitfalls: ['El error de un <code>;</code> olvidado suele señalar la línea siguiente.', 'Cambiar muchas cosas a la vez: corrige una, ejecuta, vuelve a mirar.'],
  },
  condicionales: {
    name: 'if / elseif / else', lang: 'php', tier: 2,
    codex: `<code>if</code> ejecuta un bloque solo si la condición es verdadera. <code>elseif</code> prueba otra condición y <code>else</code> recoge el resto. Solo se ejecuta <em>un</em> bloque.`,
    example: `if ($vida < 20) {\n    echo "Huye";\n} elseif ($vida < 50) {\n    echo "Cúrate";\n} else {\n    echo "Ataca";\n}`,
    pitfalls: ['Poner <code>;</code> justo después del <code>if (...)</code>.', 'Olvidar las llaves cuando el bloque tiene varias líneas.'],
  },
  // ── Desafío I · El Hemiciclo de las Formas ──
  arrays: {
    name: 'Arrays y foreach', lang: 'php', tier: 2,
    codex: `Un array guarda varios valores en orden. Cada uno tiene un <em>índice</em> que empieza en 0. <code>foreach</code> lo recorre entero: con <code>$i =&gt; $v</code> obtienes índice y valor a la vez. <code>$a[] = x</code> añade al final y <code>count($a)</code> dice cuántos hay.`,
    example: `$monturas = array("Lobo Gris", "Grifo Mudo");\n$monturas[] = "Mula Sabia";\nforeach ($monturas as $indice => $valor) {\n    echo $indice . " --> " . $valor . "<br>";\n}\necho count($monturas); // 3`,
    pitfalls: ['Los índices empiezan en 0, no en 1.', '<code>foreach ($a in $b)</code> no existe: es <code>foreach ($b as $a)</code>.'],
  },
  multidim: {
    name: 'Arrays asociativos y anidados', lang: 'php', tier: 2,
    codex: `Un array asociativo usa <em>claves</em> con nombre: <code>["MARIO" =&gt; ...]</code>. Si el valor es otro array, tienes un array anidado: se accede con varios corchetes, <code>$m["CASA"]["Titulares"][7]</code>, y se recorre con un <code>foreach</code> dentro de otro. <code>print_r</code> dentro de <code>&lt;pre&gt;</code> lo muestra entero, con su estructura.`,
    example: `$escuadras = [\n    'ALBA' => [\n        'Titulares' => [1 => 'Ilse', 9 => 'Osric'],\n        'Suplentes' => [12 => 'Brena'],\n    ],\n];\necho $escuadras['ALBA']['Suplentes'][12];\necho "<pre>"; print_r($escuadras); echo "</pre>";`,
    pitfalls: ['Olvidar las comillas de las claves de texto.', 'Confundir el orden de los corchetes.', 'Un solo foreach no basta para recorrer dos niveles.'],
  },
  switch: {
    name: 'switch', lang: 'php', tier: 2,
    codex: `<code>switch</code> compara un valor con varios <code>case</code>. Se ejecuta desde el case que coincide <em>hasta el primer</em> <code>break</code>. Por eso se pueden agrupar casos poniendo varios <code>case</code> seguidos, y por eso olvidar un break mezcla resultados. <code>default</code> recoge lo demás.`,
    example: `switch ($dia) {\n    case 6:\n    case 7:\n        echo "Descanso";\n        break;\n    default:\n        echo "Prueba";\n}`,
    pitfalls: ['Olvidar <code>break</code>.', 'Poner <code>;</code> en vez de <code>:</code> tras el case.'],
  },
  bucles: {
    name: 'while y do…while', lang: 'php', tier: 2,
    codex: `<code>while (condición)</code> repite mientras la condición sea cierta; <code>do { } while (condición);</code> ejecuta una vez <em>antes</em> de comprobarla. Para recorrer un texto: un contador <code>$i</code>, <code>strlen($s)</code> como límite y <code>$s[$i]</code> para la letra. <code>strtoupper</code> y <code>strtolower</code> cambian mayúsculas.`,
    example: `$s = "Forma";\n$i = 0;\nwhile ($i < strlen($s)) {\n    echo strtoupper($s[$i]);\n    $i++;\n}`,
    pitfalls: ['Olvidar <code>$i++</code>: el bucle no termina.', 'Usar <code>&lt;=</code> con strlen: te sales del texto.', 'El <code>do…while</code> termina en <code>;</code>.'],
  },
  for: {
    name: 'Bucle for', lang: 'php', tier: 2,
    codex: `<code>for (inicio; condición; paso)</code> junta en una línea las tres partes de un bucle con contador: dónde empieza, hasta cuándo sigue y cómo avanza. Es el bucle natural cuando sabes <em>cuántas veces</em> quieres repetir algo.`,
    example: `for ($i = 1; $i <= 7; $i++) {
    echo "¡Dong! ";
}`,
    pitfalls: ['Separar las tres partes con comas en vez de <code>;</code>.', '<code>&lt;</code> o <code>&lt;=</code>: decide si el último número cuenta.', 'Un bucle sin paso (<code>$i++</code>) no termina nunca.'],
  },
  funciones: {
    name: 'Funciones y return', lang: 'php', tier: 2,
    codex: `Una función es un trozo de código con nombre que puedes llamar muchas veces. Recibe <em>parámetros</em> y con <code>return</code> devuelve un resultado a quien la llamó (y termina en ese momento). <code>echo</code> muestra; <code>return</code> entrega: no son lo mismo.`,
    example: `function avanzar($minuto) {
    if ($minuto == 59) {
        return 0;
    }
    return $minuto + 1;
}
echo avanzar(50); // 51`,
    pitfalls: ['Usar <code>echo</code> dentro de la función cuando te piden devolver.', 'Olvidar el <code>return</code>: la función devuelve null.', 'Las variables de fuera no existen dentro: pásalas como parámetro.'],
  },
  cadenas: {
    name: 'Funciones de texto', lang: 'php', tier: 2,
    codex: `PHP trae funciones para trabajar con texto: <code>strlen</code> cuenta letras, <code>strtoupper</code> y <code>strtolower</code> cambian mayúsculas, <code>ucfirst</code> pone en mayúscula la primera, <code>str_replace(buscar, poner, texto)</code> sustituye y <code>substr(texto, inicio, largo)</code> recorta. Ninguna cambia la variable original: <em>devuelven</em> un texto nuevo.`,
    example: `$voz = "oriol";
echo strtoupper($voz);            // ORIOL
echo strlen($voz);                // 5
echo ucfirst($voz);               // Oriol
echo str_replace("o", "0", $voz); // 0ri0l`,
    pitfalls: ['Llamar a la función y no guardar ni mostrar el resultado: <code>strtoupper($s);</code> solo no hace nada visible.', 'El orden de <code>str_replace</code>: primero lo que buscas, luego lo que pones, luego el texto.'],
  },
  explode: {
    name: 'explode e implode', lang: 'php', tier: 2,
    codex: `<code>explode(separador, texto)</code> parte un texto en un array por cada separador. <code>implode(pegamento, array)</code> hace lo contrario: une los elementos de un array en un solo texto. Entre los dos puedes recorrer, limpiar y volver a juntar.`,
    example: `$pregon = "sal|agua|voz";
$partes = explode("|", $pregon);  // ["sal", "agua", "voz"]
echo count($partes);               // 3
echo implode(", ", $partes);       // sal, agua, voz`,
    pitfalls: ['Invertir los parámetros: el separador va primero en los dos.', 'Olvidar que explode devuelve un array: no se puede hacer echo directamente.'],
  },
  clases: {
    name: 'Clases y objetos', lang: 'php', tier: 3,
    codex: `Una <em>clase</em> es un molde; un <em>objeto</em> es lo que sale del molde con <code>new</code>. Las propiedades guardan sus datos y los métodos son lo que sabe hacer. El <code>__construct</code> se ejecuta al crear el objeto. Dentro de la clase, el objeto se llama <code>$this</code>: su nombre es <code>$this-&gt;nombre</code>.`,
    example: `class Automata {\n    public $nombre;\n    public $fuerza;\n    public function __construct($nombre, $fuerza) {\n        $this->nombre = $nombre;\n        $this->fuerza = $fuerza;\n    }\n}\n$a = new Automata("Custodio", 120);\necho $a->nombre;`,
    pitfalls: ['Olvidar <code>$this-&gt;</code> dentro de un método.', '<code>$this-&gt;$nombre</code> (sobra el segundo $).', '<code>echo $objeto</code>: un objeto no es texto; muestra una propiedad.'],
  },
  setter: {
    name: 'Métodos que deciden', lang: 'php', tier: 3,
    codex: `Un <em>setter</em> cambia una propiedad, pero puede negarse: compara el valor nuevo con <code>$this-&gt;propiedad</code> y solo lo asigna si cumple la regla. Así el objeto protege sus propios datos.`,
    example: `public function setFuerza($nueva) {\n    if ($nueva > $this->fuerza) {\n        $this->fuerza = $nueva;\n        echo "Fuerza actualizada a $nueva";\n    } else {\n        echo "Debe ser mayor que {$this->fuerza}";\n    }\n}`,
    pitfalls: ['Comparar con el parámetro en vez de con la propiedad.', 'Cambiar el valor antes de comprobar.'],
  },
  composicion: {
    name: 'Objetos dentro de objetos', lang: 'php', tier: 3,
    codex: `Una propiedad puede guardar <em>otro objeto</em>: un Duelo guarda dos Autómatas. Se encadenan flechas: <code>$duelo-&gt;automata1-&gt;nombre</code>. Dentro de comillas dobles, con más de una flecha hay que usar llaves: <code>"{$duelo-&gt;automata1-&gt;nombre}"</code>. Un método puede recibir un objeto y calcular con sus datos.`,
    example: `class Duelo {\n    public $a1; public $a2;\n    public function __construct(Automata $a1, Automata $a2) {\n        $this->a1 = $a1;\n        $this->a2 = $a2;\n    }\n}\n$d = new Duelo($custodio, $bastion);\necho "{$d->a1->nombre} contra {$d->a2->nombre}";`,
    pitfalls: ['Interpolar sin llaves: <code>"$d-&gt;a1-&gt;nombre"</code>.', 'Olvidar pasar el objeto nuevo al ampliar el constructor.'],
  },
  array_objetos: {
    name: 'Arrays de objetos', lang: 'php', tier: 3,
    codex: `Una propiedad puede ser un array de objetos: empieza vacía (<code>public $duelos = [];</code>) y se llena con <code>$this-&gt;duelos[] = $duelo;</code>. Para mostrarlos, un <code>foreach</code> recorre el array y llama a un método por cada objeto: <code>$this-&gt;mostrarDuelo($d);</code>.`,
    example: `public function agregarDuelo(Duelo $d) {\n    $this->duelos[] = $d;\n}\npublic function mostrarDuelos() {\n    foreach ($this->duelos as $d) {\n        $this->mostrarDuelo($d);\n    }\n}`,
    pitfalls: ['No inicializar el array con <code>= []</code>.', 'Llamar al método sin <code>$this-&gt;</code>.'],
  },
  comparar_objetos: {
    name: 'Devolver un objeto', lang: 'php', tier: 3,
    codex: `Un método puede devolver un objeto entero: <code>return $this-&gt;automata1;</code>. Así quien lo llama puede seguir usándolo: <code>$duelo-&gt;calcularGanador()-&gt;nombre</code>. Si devolvieras solo el nombre, perderías el objeto (y más adelante no podrías compararlo).`,
    example: `public function calcularGanador() {\n    if ($this->a1->fuerza >= $this->a2->fuerza) {\n        return $this->a1;\n    }\n    return $this->a2;\n}`,
    pitfalls: ['Devolver <code>-&gt;nombre</code> en vez del objeto.', '<code>&gt;</code> en lugar de <code>&gt;=</code> cuando el empate cuenta.'],
  },
  tipado: {
    name: 'Parámetros tipados e identidad', lang: 'php', tier: 3,
    codex: `Puedes exigir que un parámetro sea de una clase: <code>function contarVictorias(Automata $a)</code>. Para saber si dos variables son <em>el mismo objeto</em> se usa <code>===</code>; <code>==</code> solo mira si sus propiedades son iguales. Contar coincidencias: un contador a 0, un foreach y <code>$n++</code>.`,
    example: `public function contarVictorias(Automata $a) {\n    $n = 0;\n    foreach ($this->duelos as $d) {\n        if ($d->calcularGanador() === $a) {\n            $n++;\n        }\n    }\n    return $n;\n}`,
    pitfalls: ['Comparar por nombre: dos autómatas distintos pueden llamarse igual.', 'Olvidar el <code>return</code>.'],
  },
};

export const CONCEPT_ORDER = ['echo', 'variables', 'tipos', 'aritmetica', 'concat', 'comillas', 'constantes', 'booleanos', 'depurar', 'condicionales', 'arrays', 'multidim', 'switch', 'bucles', 'for', 'funciones', 'cadenas', 'explode', 'clases', 'setter', 'composicion', 'array_objetos', 'comparar_objetos', 'tipado'];
