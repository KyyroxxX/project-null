# PROJECT: NULL — The Fallen Realm

RPG 2D de fantasía oscura donde programar es la magia. PHP real, ejecutado en un intérprete propio y aislado en el navegador.

## Jugar

```
node server.js
```
Abre http://localhost:5173. No hay dependencias que instalar.

**Modos**: *Nueva partida / Continuar* (Historia: Capítulo I «Hola, mundo» Capítulo II «El Bucle de Vigilia», que enseña if y %, while, for, arrays con foreach y funciones, Capítulo III «Las Salinas Mudas», que enseña funciones de texto, explode/implode y switch, Capítulo IV «Los Moldes», que enseña clases, constructor y $this, métodos, setters, composición y arrays de objetos, y Capítulo V «La Declaración», el final del Libro I: parámetros tipados, devolver objetos, === frente a == y la clase de Vey) · *Las Pruebas de Miguel* → **Desafío I: El Hemiciclo de las Formas** (todo el temario del primer examen de PHP, con su propio guardado). · **El Castillo Infinito** (La Espiral): modo roguelike. Pisos generados con semilla, puertas a elegir (combate, élite, tesoro, fuente, inscripción de código, mercader), un guardián cada cinco pisos y Leyes que mejoran a Vey hasta que cae. La muerte termina la ascensión; quedan el récord y la maestría practicada. Vey entra con el nivel, las técnicas y el Códice de la historia.

**Controles** (reasignables en Ajustes → Controles): A/D o ←/→ moverse · Mayús correr · Espacio o clic derecho impulso · E interactuar · F o clic izquierdo golpe de iniciativa · 1 tónico · 2 tinta viva · Esc/Tab Folio · I inventario · C personaje · K Constelación · M mapa · J diario.
**En combate**: Atacar abre una cadena: J o clic izquierdo ligero / K o clic derecho pesado cuando el rombo se cierra (algunas secuencias son remates) · Espacio o clic izquierdo esquivar · F o clic derecho parar (rojo: solo esquivar; azul: solo parar).
**En el Grimorio**: Ctrl+Enter ejecutar · Ctrl+H pista · Tab sangría o plantilla (`if`, `foreach`, `function`…) · Ctrl+/ comentar.
**Forja de Leyes**: en cualquier farol, una vez conoces un elemento. Escribe una clase PHP que herede de `Tecnica` y se convierte en una técnica de combate.

## Pruebas

```
npm test                  # todo lo siguiente
node tests/syntax.js      # todos los módulos se analizan
node tests/run.js         # intérprete PHP (68 casos)
node tests/challenges.js  # retos de reacción contra sus soluciones (210)
node tests/depurar.js     # retos de depuración
node tests/forge.js       # Forja de Leyes
node tests/bank.js        # banco del Desafío I: soluciones y errores típicos (446)
node tests/chapter2.js    # puzles del Capítulo II: soluciones y errores típicos
node tests/chapter3.js    # puzles del Capítulo III: soluciones y errores típicos
node tests/chapter4.js    # puzles del Capítulo IV (clases): soluciones y errores típicos
node tests/chapter5.js    # puzles del Capítulo V: soluciones y errores típicos
node tests/spiral.js      # El Castillo Infinito: generación, puertas, escalado, Leyes y récord
node tests/controls.js    # controles: valores por defecto sin conflictos, intercambio al reasignar
```

## Estructura

Ver `docs/DESIGN.md` (biblia de diseño), `docs/COMBATE.md` (sistema de combate), `docs/DESAFIO_I_TEMARIO.md` (análisis del examen y matriz de cobertura) y `CREDITS.md` (procedencia y licencias de todos los recursos).
