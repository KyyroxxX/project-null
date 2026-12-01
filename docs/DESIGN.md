# PROJECT: NULL — The Fallen Realm · Biblia de diseño

> La programación es el medio. El videojuego es la experiencia. El mundo es el motivo por el que te quedas.

## 1. Visión

RPG 2D de fantasía oscura y desplazamiento lateral. La realidad es un programa antiguo —**el Códice**— escrito por civilizaciones desaparecidas en las **Lenguas Primeras**. Algo llamado **NULL** está borrando definiciones del mundo: los objetos, los lugares y las personas se quedan sin valor. Programar es la magia: quien entiende las leyes puede reescribirlas.

Pilares:
1. **Exploración con curiosidad** (Souls): mundo conectado, lore ambiental, faroles de descanso, atajos, secretos.
2. **Combate con espectáculo y tensión** (Metaphor): turnos con ventanas en tiempo real, debilidades, brechas, presentación cinematográfica.
3. **Programar es poder**: el código que escribe el jugador se ejecuta de verdad (PHP real en sandbox) y altera el combate y el mundo.
4. **Aprender sin sentirse en clase**: el sistema de maestría detecta lo que dominas y lo que no, y lo reintroduce en situaciones nuevas.

## 2. Mundo y narrativa

### Mitología
- **El Códice**: la realidad es un programa en ejecución. Cada ley natural es una función; cada ser, un valor.
- **Los Escribas**: la civilización que escribió el Códice. Desaparecieron. Sus catedrales siguen ejecutándose.
- **Las Lenguas Primeras**: PHP (*la Lengua de los Fundadores*: estructura, datos, lógica), Python (*la Lengua Serpentina*: adaptación, automatización), Bash (*la Lengua del Umbral*: procesos y entorno), JavaScript, SQL… Cada una es una escuela de magia con su filosofía.
- **NULL**: no es un ser. Es la ausencia de valor. Lo que NULL toca deja de estar definido: olvidas nombres, las puertas no llevan a ningún sitio, los soles dejan de avanzar.
- **El Registro**: el libro donde los Escribas anotaron cada existencia. Hoy lo custodian los **Registradores**, una orden que *borra* lo corrupto para salvar el resto.

### Protagonista — Vey, el Indocumentado
Despierta en el Archivo Hundido sin recuerdos. Su nombre no figura en el Registro: técnicamente, no existe. Por eso NULL no puede borrarlo. Quiere saber qué es, y si su ausencia es la causa o la cura de la caída. Arco: de *no ser nadie* a *declararse a sí mismo* (`$nombre = "Vey";`).

### Personajes
- **Ordo**: el último índice del Archivo, una llama azul que flota. Seco, sarcástico, pedante, habla como un compilador cansado. Tutor y conciencia. Esconde que fue él quien desactivó el Registro.
- **Maren** (Vigilia): posadera. Cálida, práctica, sin paciencia para la autocompasión. Hay una silla vacía en su posada: no recuerda el nombre de su hija.
- **Hollis** (Vigilia): mercader de reliquias. Cínico, gracioso, avaro con método. Vende lo que el NULL deja atrás.
- **Hermano Aldric** (Vigilia): sacerdote del Compilador Silencioso. Cree que NULL es un juicio divino. Amable y peligroso a la vez.
- **Tobin el Viejo** (Vigilia): antiguo Registrador. Vive el mismo día una y otra vez y lo sabe. Habla en acertijos.
- **Sareth, el Recolector**: antagonista. Antiguo Escriba que cree que el mundo es una fuga de memoria y que liberarlo todo es misericordia. «Nada es el único estado sin errores.»
- **Miguel, el Guardián de las Tres Pruebas**: custodio de las tres grandes estructuras de evaluación de la Lengua de los Fundadores (ver §7).

### Regiones (Cap. 1)
| Región | Emoción | Arte | Música |
|---|---|---|---|
| El Archivo Hundido | Silencio, asombro, soledad | Castillo gótico (verde y oro) | Forgotten Place |
| Vigilia, la ciudad del último atardecer | Calidez, nostalgia, algo va mal | GothicVania Town | Lament for a Warrior's Soul |
| El Bosque de las Raíces | Belleza inquietante | Swamp | Dark Forest Theme |
| La Fortaleza del Umbral | Peligro, grandeza | Castillo antiguo | Dark Descent → jefe |

Vigilia lleva cuarenta años en el mismo atardecer: su variable de tiempo dejó de incrementarse. Es un bucle que nunca se actualiza (gancho del Cap. 2: bucles).

## 3. Combate — «La Liturgia»

Por turnos, con ventanas de reacción en tiempo real.

- **Recursos**: Vida, **Foco** (habilidades y código), **Compás** (se llena con ejecuciones perfectas y habilita las *Sentencias*, los ataques definitivos).
- **Acciones**:
  - **Golpe**: ataque básico con timing (pulsar en el destello = golpe crítico).
  - **Técnicas**: funciones aprendidas. Las dominadas se ejecutan al instante (*Inscritas*); las que aún no dominas hay que escribirlas rápido.
  - **Escribir**: abre el Grimorio con la API del combate (`atacar()`, `curar()`, `$enemigos`…). Un programa completo puede pegar a todos con un bucle o elegir el objetivo débil con un condicional. Cada llamada cuesta Foco.
  - **Analizar**: muestra el código del enemigo (`print_r($enemigo)`): debilidades, patrones.
  - **Guardia** y **Objetos**.
- **Turno enemigo**: cada intención se muestra como una línea de código. Los ataques normales se esquivan por timing; los **ataques firma** abren una **ventana de reacción**, un reto corto adaptado a tus conceptos débiles. Resolverlo es esquivar; hacerlo rápido es un contragolpe.
- **Debilidades y Brecha**: acertar una debilidad da un turno extra.
- **Estados**: *Corrupción* (NULL altera caracteres de tu código y hay que depurarlo), *Silencio*, *Bucle*.

## 4. Progresión

- **Ecos**: moneda y experiencia (se pierden al morir y se recuperan en la mancha, estilo Souls).
- **Maestría por concepto** (0–100): crece con soluciones correctas, rápidas y sin pistas. Desbloquea nodos de la **Constelación** (árbol de técnicas) y la inscripción de técnicas.
- **Juramentos** (arquetipos) que cambian la forma de jugar:
  - **Compilador**: el código hace más daño; las ventanas de reacción son más cortas.
  - **Centinela**: las ventanas son más largas; la Guardia contraataca.
  - **Oráculo**: ve más intenciones por adelantado; las pistas cuestan menos; analiza gratis.
- **Equipo**: Arma (Hoja/Pluma), Reliquia y Sello. Modifican tiempo, daño, Foco y pistas.
- **Builds por lenguaje** (Historia e Infinito): árbol propio por lenguaje, pasivas combinables y builds híbridas.

## 5. Dificultad (Juramento de dificultad)

| Modo | Tiempo de reacción | Pistas | Errores | Enemigos |
|---|---|---|---|---|
| Peregrino | ×1.8 | Generosas | Sin daño extra | Patrones simples |
| Errante | ×1.2 | Normales | Daño moderado | Patrones completos |
| Veterano | ×0.9 | Escasas | Castigo alto | Inteligentes |
| Pesadilla | ×0.65 | Ninguna gratuita | Castigo máximo | Patrones avanzados, Foco limitado |
| Personalizado | Ajustable | Ajustable | Ajustable | Ajustable |

## 6. Modos de juego

1. **Historia**: la aventura, multilenguaje.
2. **Desafío I — La Primera Prueba** (PHP, examen 1).
3. **Desafío II — La Segunda Prueba** (PHP, temario pendiente del material).
4. **Desafío Final — La Prueba Definitiva** (PHP, temario pendiente del material).
5. **Infinito**: expediciones procedurales, boss rush, contratos, desafíos diarios.

Las pruebas comparten motor de combate, editor, maestría y guardado con la Historia, pero tienen progresión de dominio propia. Sus recompensas son cosméticas o de identidad, o equipo con techo de poder, para no romper el equilibrio de la Historia.

## 7. Miguel y las Tres Pruebas

Miguel es un Escriba menor que eligió no desaparecer: se ató a las tres estructuras de evaluación para que alguien, algún día, comprendiera las leyes en lugar de memorizarlas. No regala respuestas. Su relación con Vey evoluciona: escepticismo (I), respeto (II), confianza y revelación (Final). Temario del Desafío I: ver `docs/DESAFIO_I_TEMARIO.md`.

## 8. Dirección artística

- **Estilo**: pixel art lateral de alta calidad (familia GothicVania, un solo artista para que todo sea coherente), con iluminación y partículas en tiempo real encima.
- **Resolución interna**: 512×288 (16:9), escalada al vecino más próximo.
- **Paleta**: el oro ámbar de las leyes (#d8a657), el cian del código (#7fd6e8), el carmesí del héroe (#b23a3a), el violeta apagado de NULL (#6b4a8a), el azul noche (#0d0f1a) y el hueso (#e8e0cc). NULL se usa poco: es más inquietante cuando aparece.
- **Tipografía**: Cinzel (inscripciones y títulos), Cormorant Garamond (narrativa) y JetBrains Mono (código). El texto se pinta en alta resolución sobre el mundo en píxeles.
- **Interfaz**: sin tarjetas ni paneles de aplicación. Marcos de pergamino oscuro con filetes dorados, cortes en diagonal, rombos como cursor y animaciones breves con anticipación.
- **Corrupción NULL**: desplazamientos de color, líneas de escaneo y caracteres que faltan, siempre en dosis pequeñas.

## 9. Audio

Música curada (ver `CREDITS.md`) con fundidos entre escenas y capas dinámicas de combate. Efectos con variación de tono para no repetir. Tres buses: maestro, música y efectos.

## 10. Arquitectura

```
src/
  engine/     bucle, render, entrada, audio, assets, guardado, tweens, partículas, escenas
  lang/       registro de lenguajes; php/ (lexer, parser, intérprete, nativas, errores)
  editor/     el Grimorio (editor de código)
  learning/   conceptos, maestría, generadores de retos, lecciones
  combat/     reglas de combate, API de combate, enemigos, técnicas
  world/      escenas del mundo, entidades, interacción
  narrative/  diálogos, misiones, flags
  modes/      historia, desafíos, infinito
  ui/         menús, diálogo, HUD, folio (diario, códice, constelación…)
  data/       contenido (regiones, enemigos, objetos, lecciones)
```
Sin dependencias externas. Servidor estático: `node server.js`.
