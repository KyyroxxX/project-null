# La Liturgia — Sistema de combate de PROJECT: NULL

## 1. Auditoría del sistema anterior
- Un único ataque (Golpe) con un rombo de precisión. Sin combos ni diferencias entre armas.
- Elementos como simple multiplicador de daño. Un solo estado (Corrupción).
- Defensa: una esquiva genérica y retos de código. Sin parry, sin postura, sin castigo por defender mal.
- Técnicas fijas; el código solo invocaba funciones. No se podían crear técnicas nuevas.

## 2. Pilares
1. **Ritmo**: combate por turnos con acciones en tiempo real (cadenas de golpes, esquivas, parrys). Cada turno es una pequeña coreografía.
2. **Lectura**: cada ataque enemigo se anuncia con su intención y su *tipo* (esquivable, parable, letal). Defender bien abre contraataques.
3. **Química**: los elementos dejan estados, y los estados reaccionan entre sí. La gracia está en preparar y detonar.
4. **Autoría**: el jugador **programa sus propias técnicas en PHP** (clases, condiciones, bucles) en la Forja de Leyes. El motor las traduce a definiciones seguras y deterministas.

## 3. Recursos (solo los necesarios)
| Recurso | Quién | Para qué |
|---|---|---|
| Vida | ambos | Sobrevivir |
| Foco | jugador | Técnicas y fusiones; se recupera con paradas perfectas, guardia y cadenas limpias |
| Compás | jugador | 5 marcas; se llena con ejecuciones perfectas y habilita las **Sentencias** (definitivas) |
| Postura | ambos | Se rompe con golpes pesados, parrys y reacciones. Postura rota = **Quiebre**: el enemigo pierde el turno y recibe Remates críticos |

## 4. Armas (familias)
Cada familia cambia el ritmo de la cadena, la ventana de precisión, el daño a postura y su afinidad elemental.

| Familia | Cadena | Precisión | Postura | Identidad |
|---|---|---|---|---|
| Espada | 3 golpes · L L P | normal | media | Equilibrio. Remate «Tajo del Umbral» si la cadena es perfecta |
| Daga | 5 golpes · L L L L L | rápida | baja | Acumula estados muy rápido (2 cargas por golpe con elemento) |
| Espadón | 2 golpes · P P | lenta y amplia | muy alta | Rompe postura y **quiebra la escarcha** (Fractura) |

L = ligero (J), P = pesado (K). El jugador elige el orden: la secuencia exacta dispara remates distintos.

## 5. Elementos, estados y reacciones
| Elemento | Estado que deja | Comportamiento |
|---|---|---|
| Fuego | Quemadura (1–3) | Daño al inicio de cada turno enemigo |
| Hielo | Escarcha (1–3) | Ralentiza; a 3 cargas → **Congelado** (pierde turno) |
| Rayo | Carga (1–3) | A 3 cargas → **Descarga**: salta al resto de enemigos |
| Veneno | Toxina (1–5) | Daño creciente que se acumula |
| Sombra | Marca | El siguiente golpe ligero es crítico |
| Luz | Revelación | Muestra debilidades y anula la evasión |
| NULL | Corrupción | Altera el código del jugador (enemigos) |

**Reacciones** (al aplicar un elemento sobre un estado):
- Fuego sobre Escarcha → **Vapor**: consume la escarcha, daño explosivo y Aturdimiento.
- Golpe pesado sobre Congelado → **Fractura**: daño enorme a vida y postura.
- Rayo sobre Toxina → **Miasma eléctrica**: la toxina se propaga a todos.
- Fuego sobre Toxina → **Combustión**: detona toda la toxina de golpe.
- Hielo sobre Quemadura → **Choque térmico**: rompe la postura.
- Sombra sobre Aturdido → **Ejecución**: crítico garantizado ×2.

## 6. Defensa
- **Esquivar** (Espacio): ventana amplia. Perfecta = contragolpe.
- **Parar** (F): ventana estrecha. Parada perfecta = 0 daño, daño a la postura enemiga, +2 de foco y contragolpe. Parada tardía = daño reducido. Fallar = daño completo.
- **Ataques letales** (rombo rojo «¡!»): no se pueden parar, solo esquivar.
- **Barridos** (rombo azul): no se pueden esquivar, solo parar.
- **Ventanas de reacción** (código): ciertos ataques firma exigen escribir código bajo presión (se mantiene del sistema anterior).

## 7. La Forja de Leyes (programar técnicas)
En los faroles, el jugador escribe una **clase PHP** que hereda de `Tecnica`:

```php
class CorteIgneo extends Tecnica {
    public $nombre = "Corte Ígneo";
    public $base = "tajo";          // tajo · estocada · golpe_pesado · proyectil · guardia
    public $elementos = ["fuego"];  // los que tengas desbloqueados (máx. 2)
    public $impactos = 2;           // 1–3 (el bucle de golpes)
    public $objetivos = 1;          // 1 · todos

    // Se ejecuta en cada impacto, con datos reales del objetivo
    public function alImpactar($objetivo, $impacto) {
        if (in_array("escarcha", $objetivo["estados"])) {
            return "detonar";       // provoca la reacción ahora
        }
        return "aplicar";
    }
}
```

- El motor **ejecuta el código en el intérprete aislado** (sin acceso a nada; límite de pasos) para obtener la definición y, en combate, para decidir en cada impacto.
- **Validación**: componentes desbloqueados, rangos, tipos y nombre. Errores explicados.
- **Coste** calculado: base + elementos + impactos + objetivos + reglas condicionales. Nada es gratis.
- **Banco de pruebas**: se prueba contra un muñeco antes de guardar, con números y efectos.
- **Evolución**: cada técnica forjada gana dominio con el uso. A 6 usos se convierte en «II» (+1 impacto máximo o un efecto secundario, según sus elementos).

Las Pruebas de Miguel usan la Forja solo con PHP. En Historia e Infinito, la arquitectura (`combat/forge.js`) admite otros lenguajes con APIs propias.

## 8. Enemigos (comportamientos)
- **Rápidos** (Sabueso): ataques dobles y presión.
- **Pesados** (Centinela Hueco, Necrófago): golpes letales, mucha postura.
- **Defensivos** (Calavera Votiva): adopta guardia y resiste hasta que se le rompe la postura.
- **Invocadores** (Copista): llama Ecos Errantes.
- **Reactivos** (Engendro del Musgo): húmedo, propaga el rayo.
- **Adaptativos** (jefes): el Devoranombres **devora** la técnica que más repites durante 2 turnos. El Copista **copia** tu última técnica forjada y la usa contra ti.

## 9. Arquitectura
```
combat/elements.js   elementos, estados, reacciones
combat/weapons.js    familias de armas, cadenas y remates
combat/damage.js     cálculo de daño y postura
combat/forge.js      compilación segura de técnicas PHP → definiciones
combat/skills.js     ejecución de definiciones (técnicas base y forjadas)
combat/vfx.js        biblioteca de efectos (estelas, arcos, esquirlas, ondas)
combat/ai.js         patrones, letales/barridos, adaptación
combat/battle.js     orquestación del turno e interfaz
```
