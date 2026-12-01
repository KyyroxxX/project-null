# Desafío I — La Primera Prueba · Análisis del material

Fuente: 9 documentos aportados (Ejercicios 1–7, Práctica 1 y Ejercicio Pre-Examen). El **Pre-Examen** define el formato del examen: 4 partes (3 + 3 + 2 + 2 puntos) sobre clases que se relacionan entre sí.

## Formato del examen (según el Pre-Examen)
1. **Parte 1 (3 p)**: clases con propiedades y constructores; crear objetos y mostrarlos con `echo`.
2. **Parte 2 (3 p)**: métodos con lógica: un *setter* condicional (solo cambia si es mayor y muestra mensajes distintos), un cálculo comparando propiedades de dos objetos y añadir un objeto a un array propiedad.
3. **Parte 3 (2 p)**: métodos para mostrar: uno que muestra un objeto y otro que recorre un array de objetos llamando al anterior.
4. **Parte 4 (2 p)**: método con parámetro tipado (`Coche $coche`) que cuenta coincidencias recorriendo el array.
5. **Ampliación**: nueva clase (`Circuito`) que se compone dentro de otra, un método que recibe un objeto como parámetro y devuelve un cálculo, y la modificación de métodos existentes para usarlo.

## Temario extraído

| # | Contenido | Origen | Tipo |
|---|---|---|---|
| T1 | `echo`, etiquetas `<?php ?>` dentro de HTML, `<br>` en la salida | Ej 1, 2, 3 | Obligatorio |
| T2 | Constantes con `const` y su uso en `echo` | Ej 2, 3 | Obligatorio |
| T3 | Variables, concatenación con `.` y `echo` con varios argumentos separados por coma | Ej 3, 4 | Obligatorio |
| T4 | Comillas simples y dobles: interpolación, escape `\$` y `\'` | Ej 4 | Obligatorio |
| T5 | Tipos de datos: enteros, decimales, cadenas y booleanos | Ej 4 | Obligatorio |
| T6 | Arrays indexados (`array()` y `[]`) y `foreach ($a as $i => $v)` | Ej 5 | Obligatorio |
| T7 | Arrays asociativos y multidimensionales; `foreach` anidado | Ej 5, 6 | Obligatorio |
| T8 | Matrices anidadas de 3 niveles (equipo → titulares/suplentes → dorsal ⇒ nombre); `print_r` dentro de `<pre>` | Ej 6 | Obligatorio |
| T9 | `if / elseif / else`, operadores de comparación y lógicos (`\|\|`, `&&`) | Ej 7 | Obligatorio |
| T10 | `switch` con varios `case` agrupados, `break` y `default` | Ej 7 | Obligatorio |
| T11 | `while` y `do…while` con contador e índice; recorrer un string carácter a carácter (`$s[$i]`, `strlen`, `strtoupper`, `strtolower`) | Ej 7 | Obligatorio |
| T12 | Clases: propiedades `public`, `__construct`, `$this->`, `new` | Práctica 1, Pre-Examen | **Núcleo del examen** |
| T13 | Métodos con lógica condicional que modifican propiedades (setter con validación) | Pre-Examen P2, Práctica 1 (`cambiarDorsal`) | **Núcleo del examen** |
| T14 | Objetos dentro de objetos (composición): un objeto guarda otros objetos como propiedades | Pre-Examen P1 y Ampliación | **Núcleo del examen** |
| T15 | Arrays de objetos como propiedad: empieza vacío (`[]`) y se añade con `$this->lista[] = $obj` | Pre-Examen P2, Práctica 1 | **Núcleo del examen** |
| T16 | Recorrer arrays de objetos con `foreach` y llamar a métodos de cada objeto | Pre-Examen P3, Práctica 1 | **Núcleo del examen** |
| T17 | Comparar propiedades de dos objetos y devolver el objeto ganador (`return $this->coche1`) | Pre-Examen P2 | **Núcleo del examen** |
| T18 | Parámetros tipados con una clase (`function f(Coche $c)`), comparar objetos (`===`) y contadores | Pre-Examen P4 | **Núcleo del examen** |
| T19 | Métodos que reciben un objeto y devuelven un cálculo (`calcularVelocidadEnCircuito(Circuito $c)`) | Ampliación | **Núcleo del examen** |
| T20 | Interpolación de propiedades en cadenas: `"{$obj->prop}"` | Práctica 1 | Obligatorio |
| T21 | `rand()`, `count()`, puntos (+3 victoria, +1 empate) con `if/elseif/else` | Práctica 1 (`jugar`, `asignarPuntos`) | Complementario |
| T22 | `usort` con función anónima para ordenar objetos; tabla HTML | Práctica 1 (`mostrarClasificacion`) | Complementario |
| T23 | Algoritmo de calendario por rotación (`array_pop`, `array_splice`) | Práctica 1 (`generarCalendario`) | Complementario (avanzado) |

## Errores frecuentes previstos
- Olvidar `$this->` dentro de un método (usar `$nombre` en lugar de `$this->nombre`).
- Escribir `$this->$nombre` (con `$` de más).
- Olvidar `new` o los paréntesis del constructor.
- Confundir `=` con `==` en los `if`.
- No inicializar el array propiedad (`= []`) antes de añadir.
- Mostrar un objeto con `echo $coche` (no se puede convertir a cadena) en vez de `echo $coche->nombre`.
- Interpolar mal: `"$this->coche1->nombre"` no funciona; hay que usar `"{$this->coche1->nombre}"`.
- Devolver el nombre en lugar del objeto en `calcularCocheGanador()`, lo que rompe la Parte 4.
- Usar `<` en vez de `<=` en el caso de «menor o igual».
- Olvidar `return` en un método de cálculo.
- `foreach` mal escrito (`foreach ($this->carreras as $c)` frente a `foreach ($c in $this->carreras)`).

## Matriz contenido → experiencia en la mazmorra
Estado: **implementado y probado** salvo donde se indica. «Banco» = `src/trials/bank.js` (ejercicio completo con arnés de pruebas); «Rápido» = `src/learning/quick.js` (ventana de combate de 10–35 s); «Códice» = entrada en `src/learning/concepts.js`.

| # | Exploración (sala · objeto) | Combate | Banco / Rápido | Códice | Pizarra (diag · práctica · simulacro) | Estado |
|---|---|---|---|---|---|---|
| T1 echo + HTML | Galería · Placa de bronce | ventanas `echo` | html / — | echo | ✔ · ✔ · — | Probado |
| T2 const | Galería · Puerta de lo inmutable | ventanas `constantes` | constantes / (generadores previos) | constantes | ✔ · ✔ · — | Test automático; en partida solo abierto |
| T3 concatenar, echo con comas | Galería · Puerta (echo con comas obligatorio) | ventanas `concat` | constantes / — | concat | — · ✔ · — | Test automático; en partida solo abierto |
| T4 comillas y escapes | Galería · Espejo | ventanas `comillas` | comillas / — | comillas | ✔ · ✔ · — | Test automático; en partida solo abierto |
| T5 tipos (y `25,4`) | Galería · Altar de los tipos (sello) | ventanas `tipos` | tipos / — | tipos | ✔ · ✔ · — | Probado |
| T6 arrays + foreach índice | Matrices · Establo numerado | Índice Roto, ventanas `arrays` | arrays / arrays ×2 | arrays | ✔ · ✔ · — | Probado |
| T7 asociativos + foreach anidado | Matrices · Jaulas (desactivan la trampa) | ventanas `multidim` | multidim / multidim | multidim | ✔ · ✔ · — | Probado |
| T8 tres niveles + print_r en `<pre>` | Matrices · Estandarte (abre al minijefe) | Índice Desbordado («Matriz desordenada») | tresniveles / — | multidim | — · ✔ · — | Probado |
| T9 if / elseif / else | Claustro · Estatua del veredicto | ventanas `condicionales` | condicional / (previos) | condicionales | ✔ · ✔ · — | Probado |
| T10 switch agrupado | Claustro · Calendario (desactiva las cuchillas) | Centinela del Caso | switch / switch (falta un break) | switch | ✔ · ✔ · — | Probado |
| T11 while / do-while con cadenas | Claustro · Runa alternante | ventanas `bucles` | bucles / bucles | bucles | ✔ · ✔ · — | Probado |
| T12 clase + constructor + new | Forja · Yunque 1 | Montura sin Jinete, Tribunal fase I | paso `clase` / clases ×2 | clases | ✔ · ✔ · ✔ (1,5 p) | Probado |
| T13 setter condicional | Forja · Yunque 2 | Tribunal fase II | paso `setter` / setter | setter | ✔ · ✔ · ✔ (1 p) | Probado |
| T14 composición | Forja · Yunque 3 | Montura, Tribunal fase I | paso `composicion` / composicion | composicion | ✔ · ✔ · ✔ (1,5 p) | Probado |
| T15 array de objetos (`[] =`) | Registro · Yunque 5 | Tribunal fase II–III, Veredicto | paso `coleccion` / array_objetos | array_objetos | ✔ · ✔ · ✔ (3 p con T16) | Probado |
| T16 recorrer y llamar métodos | Registro · Yunque 5 | Tribunal | paso `coleccion` | array_objetos | ✔ · ✔ · ✔ | Probado |
| T17 devolver el objeto ganador | Forja · Yunque 4 (sello) | Tribunal fase II | paso `ganador` / comparar_objetos | comparar_objetos | ✔ · ✔ · ✔ (1 p) | Probado |
| T18 tipado + `===` + contador | Registro · Yunque 6 (sello) | Tribunal fase III, **El Veredicto** (contarAprobadas) | paso `tipado` / tipado | tipado | ✔ · ✔ · ✔ (2 p) | Probado |
| T19 ampliación (objeto como parámetro) | Tribunal · Yunque 7 (abre al jefe) | — | paso `ampliacion` | composicion | — · — · ✔ (superada / no) | Probado |
| T20 interpolación `{$obj->a->b}` | Forja · Yunque 3 (obligatoria) | ventanas `composicion` | paso `composicion` / composicion | composicion | ✔ · ✔ · ✔ | Probado |
| T21 puntos +3/+1 | Registro · Tablón de la liga (opcional) | — | EXTRA.puntos | condicionales | — · — · — | Probado (altar opcional) |
| T22 usort | Registro · Tablón de la liga (opcional) | — | EXTRA.usort | array_objetos | — · — · — | Probado (altar opcional) |
| T23 calendario (array_pop/array_splice) | Registro · Calendario del torneo (opcional) | — | EXTRA.calendario | arrays | — · — · — | Probado (altar opcional) |

### Cómo comprueba Miguel
- Los fundamentos se ejecutan varias veces con otros valores (`$nota`, `$dia`, `$palabra`, `$puntos`…): imprimir el resultado a mano no pasa.
- Las clases se comprueban con un **arnés**: tras el código del jugador se crean objetos nuevos («Prueba», «Uno», «Dos»…) y se verifica el comportamiento (constructor, setter en sus tres casos, identidad `===`, empates con `>=`, array que empieza vacío, `return` del objeto).
- Errores clásicos con mensaje propio: `$this->$nombre`, `foreach ($x in …)`, `echo $objeto`, devolver el nombre en vez del objeto, `==` en vez de `===`, `>` en el empate, array sin inicializar, olvidar actualizar los `new` al ampliar un constructor.
- `tests/bank.js` valida 444 casos: cada ejercicio acepta la solución de referencia y rechaza los errores típicos, en cinco temas (autómatas, jinetes, barcos, coches/carreras/circuitos —el dominio del Pre-Examen— y cocineros). El simulacro rota entre coches, jinetes, barcos y cocineros.
