# PROJECT: NULL — Créditos y licencias de recursos

Registro central de todos los recursos de terceros. **Cada recurso nuevo se añade aquí antes de integrarse.**
Los paquetes originales (sin modificar) se guardan en `assets_src/raw/` para conservar la procedencia.

Leyenda de licencias:
- **CC0**: dominio público. No exige atribución (la damos igualmente por respeto).
- **CC-BY 3.0 / 4.0**: uso libre, incluido comercial, **con atribución obligatoria** (autor, título, licencia y enlace).
- **OFL 1.1**: SIL Open Font License. Uso y empaquetado libres; no se vende la fuente por separado.

---

## Arte — Ansimuz (Luis Zuno) · CC0

Toda la dirección visual del juego parte de la familia *GothicVania* de un mismo artista, para que el mundo sea coherente en escala, paleta y estilo de pixel art.

| Recurso | Fuente | Licencia | Uso en el juego | Ubicación |
|---|---|---|---|---|
| GothicVania Patreon's Collection (héroe gótico, demonio, pesadilla, bestia infernal, fantasma, calavera de fuego, sabueso infernal, castillo gótico, castillo antiguo, horror gótico, lobo, ciudad nocturna) | https://opengameart.org/content/gothicvania-patreons-collection | CC0 | Protagonista (Vey), jefe del Cap. 1, enemigos, Archivo Hundido, Fortaleza, lobos de sal (Cap. III), Ciudad de los Moldes y Corcel sin Molde (Cap. IV) | `assets/art/hero`, `assets/art/bosses`, `assets/art/enemies`, `assets/art/env/castle`, `assets/art/env/keep`, `assets/art/env/horror`, `assets/art/env/nighttown` |
| GothicVania Town | https://opengameart.org/content/gothicvania-town | CC0 | Ciudad de Vigilia y sus habitantes | `assets/art/env/town`, `assets/art/npc` |
| GothicVania Church Pack | https://opengameart.org/content/gothicvania-church-pack | CC0 | Protagonista «Monje del Cian», catedral, ángel, mago, necrófago ardiente, efectos | `assets/art/env/church`, `assets/art/enemies`, `assets/art/fx` |
| GothicVania Cemetery Pack | https://opengameart.org/content/gothicvania-cemetery-pack | CC0 | Protagonista «Espadachín Violeta», cementerio, esqueletos, gato infernal | `assets/art/env/cemetery`, `assets/art/enemies` |
| GothicVania Swamp | https://opengameart.org/content/gotthicvania-swamp | CC0 | Protagonista «Cazador Encapuchado», Bosque de las Raíces, araña, criatura, espectro | `assets/art/env/swamp`, `assets/art/enemies` |
| Magic Pack 9 | https://opengameart.org/content/gothicvania-magic-pack-9 | CC0 | Efectos de conjuros (rayo oscuro, bomba de fuego, relámpago, chispa) | `assets/art/fx` |
| Mountain at Dusk Background | https://opengameart.org/content/mountain-at-dusk-background | CC0 | Paisaje del menú principal y viajes | `assets/art/env/dusk` |

Los protagonistas alternativos están en `assets/art/heroes/` (copias sin modificar de los fotogramas originales).

Descartado tras evaluarlo: *Knight Hero Platformer Animation Pack* (PixiVan, CC0), porque su escala y su estilo no encajaban con el resto. Sigue en `assets_src/raw/` como referencia.

Modificaciones: recorte en tiras de animación, escalado entero, tintes y luces en tiempo de ejecución. Los archivos originales no se han alterado.

## Música

| Pista | Autor | Fuente | Licencia | Uso |
|---|---|---|---|---|
| Soliloquy | Matthew Pablo (www.matthewpablo.com) | https://opengameart.org/content/soliloquy | CC-BY 3.0 | Menú principal |
| Forgotten Place | Alexandr Zhelanov (soundcloud.com/alexandr-zhelanov) | https://opengameart.org/content/forgotten-place | CC-BY 3.0 | El Archivo Hundido |
| Lament for a Warrior's Soul | RandomMind | https://opengameart.org/content/fantasy-lament-for-a-warriors-soul | CC0 | Vigilia |
| Dark Forest Theme | cynicmusic | https://opengameart.org/content/dark-forest-theme | CC0 | Bosque de las Raíces |
| Dark Descent | Matthew Pablo (www.matthewpablo.com) | https://opengameart.org/content/dark-descent | CC-BY 3.0 | Fortaleza / mazmorras |
| Battle Theme A | cynicmusic | https://opengameart.org/content/battle-theme-a | CC0 | Combate normal |
| Boss Theme — Arcanos, Sorcerer of the Old Banished Woods | ProjectHelmet | https://opengameart.org/content/dark-souls-type-boss-theme | CC-BY 4.0 | Jefe (fase 1) |
| Colossal Boss Battle Theme (Blackmoor Colossus) | Matthew Pablo (www.matthewpablo.com) | https://opengameart.org/content/colossal-boss-battle-theme | CC-BY 3.0 | Jefe (fase final) |
| Death Is Just Another Path | Otto Halmén | https://opengameart.org/content/death-is-just-another-path | CC-BY 3.0 | Derrota |
| Dungeon Ambience | yd | https://opengameart.org/content/dungeon-ambience | CC0 | Ambiente de mazmorra |
| Fantasy Choir 1 | cesisco | https://opengameart.org/content/fantasy-choir-3-orchestral-pieces | CC0 | Revelaciones y descubrimientos |

## Efectos de sonido

| Paquete | Autor | Fuente | Licencia | Uso |
|---|---|---|---|---|
| 80 CC0 RPG SFX | rubberduck | https://opengameart.org/content/80-cc0-rpg-sfx | CC0 | Golpes, hechizos, criaturas, objetos, libros, cerraduras |
| RPG Sound Pack | artisticdude | https://opengameart.org/content/rpg-sound-pack | CC0 | Interfaz, espadas, magia, sombras, gigante, puerta |

## Iconografía · game-icons.net · CC-BY 3.0 (atribución obligatoria)

Iconos de la interfaz (HUD, Folio, inventario, avisos, menús). Fuente: https://game-icons.net · repositorio https://github.com/game-icons/icons · licencia https://creativecommons.org/licenses/by/3.0/
Autores de los iconos usados: **Lorc**, **Delapouite**, **Carl Olsen**, **Skoll**, **sbed** y **Willdabeast**.
Iconos de objetos (62, uno por pieza de equipo, consumible y objeto clave): originales en `assets/icons/items/`, lista objeto → icono en `tools/item-icons.txt`, módulo generado con `node tools/build-item-icons.mjs` en `src/ui/itemIcons.js`. Descargados el 2026-12-02 de https://github.com/game-icons/icons (rama master).
Modificaciones: se elimina el fondo negro de cada SVG y se pintan con el color del contexto (`currentColor`). Originales en `assets/icons/`; módulo generado en `src/ui/icons.js`.

## Tipografía · SIL Open Font License 1.1

| Fuente | Autor | Fuente | Uso |
|---|---|---|---|
| Cinzel | Natanael Gama | https://github.com/google/fonts/tree/main/ofl/cinzel | Títulos, placas, números |
| Cinzel Decorative | Natanael Gama | https://github.com/google/fonts/tree/main/ofl/cinzeldecorative | Logotipo y grandes títulos |
| Alegreya / Alegreya SC | Juan Pablo del Peral (Huerta Tipográfica) | https://github.com/google/fonts/tree/main/ofl/alegreya | Texto de lectura, diálogos y versalitas |
| Cormorant Garamond | Christian Thalmann (Catharsis Fonts) | https://github.com/google/fonts/tree/main/ofl/cormorantgaramond | (reserva; sustituida por Alegreya) |
| JetBrains Mono | JetBrains | https://github.com/google/fonts/tree/main/ofl/jetbrainsmono | Editor de código (el Grimorio) |

## Código propio

Motor, intérprete de PHP, sistema de combate, editor, narrativa y diseño: originales de PROJECT: NULL, sin dependencias de terceros.
