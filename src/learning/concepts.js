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
};

export const CONCEPT_ORDER = ['echo', 'variables', 'tipos', 'aritmetica', 'concat', 'comillas', 'constantes', 'booleanos', 'depurar', 'condicionales'];
