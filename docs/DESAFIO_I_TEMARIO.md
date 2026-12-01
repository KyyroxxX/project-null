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
(Se completará al diseñar la mazmorra. Cada contenido tendrá: explicación de Miguel u Ordo, ejercicio de aprendizaje, uso en exploración, uso en combate, reto de dominio y presencia en la evaluación final.)
