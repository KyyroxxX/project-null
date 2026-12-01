// Equipo: diez ranuras, cuatro rarezas, un conjunto y efectos que cambian el combate de verdad.
// Cada pieza tiene icono propio (it_<id>, game-icons.net), trasfondo, estadísticas y, a veces, un precio.
//
// Estadísticas que el combate entiende (se suman entre piezas):
//   atk, def, hp, foco             atributos (hp y foco suben el máximo al equipar)
//   time                           duración extra de las ventanas de código (0.1 = +10%)
//   crit                           probabilidad de crítico en cada golpe de cadena
//   perfectFoco                    foco al esquivar o parar perfecto
//   focoCost                       coste de las técnicas escritas (negativo = más baratas)
//   weakBonus                      daño extra al golpear una debilidad
//   postureBonus                   daño extra a la postura
//   startShield                    Égida al empezar cada combate
//   riposte                        daño de contraataque al parar
//   codeStrike                     daño al enemigo que lanzó una ventana de código superada
//   codeHeal                       vida recuperada (fracción) al superar una ventana de código
//   winHeal                        vida recuperada (fracción) al ganar un combate
//   ecosBonus, xpBonus             recompensas extra
//   resist: { elemento: mult }     daño recibido de ese elemento (0.5 = la mitad)
//   hintFree, freeAnalyze          pistas sin coste · Analizar sin gastar turno

export const SLOTS = ['weapon', 'shield', 'head', 'chest', 'hands', 'feet', 'ring', 'amulet', 'relic', 'seal'];
export const SLOT_NAME = { weapon: 'Arma', shield: 'Escudo', head: 'Cabeza', chest: 'Torso', hands: 'Manos', feet: 'Pies', ring: 'Anillo', amulet: 'Amuleto', relic: 'Reliquia', seal: 'Sello' };
export const SLOT_GROUP = { weapon: 'armas', shield: 'armadura', head: 'armadura', chest: 'armadura', hands: 'armadura', feet: 'armadura', ring: 'accesorios', amulet: 'accesorios', relic: 'accesorios', seal: 'accesorios' };
export const RARITY = {
  comun: { name: 'Común', color: 'var(--r-common)', rank: 0 },
  forjado: { name: 'Forjado', color: 'var(--r-rare)', rank: 1 },
  reliquia: { name: 'Reliquia', color: 'var(--r-relic)', rank: 2 },
  legendario: { name: 'Legendario', color: 'var(--r-legend)', rank: 3 },
};

export const SETS = {
  vigia: {
    name: 'Vigilia del Farolero', pieces: ['yelmo_vigia', 'coraza_vigia', 'brazales_vigia', 'grebas_vigia'],
    bonus: [
      { n: 2, text: '+2 de defensa', stats: { def: 2 } },
      { n: 4, text: 'Las ventanas de código duran un 15% más y cada perfecta restaura 2 de foco', stats: { time: 0.15, perfectFoco: 2 } },
    ],
    lore: 'Los faroleros de Vigilia hacían la ronda de noche cuando todavía había noche. Su armadura se hizo para ver venir las cosas, no para aguantarlas.',
  },
};

const W = (o) => ({ slot: 'weapon', ...o });
export const EQUIPMENT = {
  // ═══ ARMAS ═══
  // Espadas: equilibrio
  hoja_ceniza: W({ name: 'Hoja de Ceniza', rarity: 'comun', family: 'espada', atk: 0, desc: 'Una espada sin filo de origen. Corta lo suficiente.', lore: 'Estaba a tu lado cuando despertaste en el Archivo. No recuerdas haberla cogido.' }),
  hoja_copista: W({ name: 'Cálamo del Copista', rarity: 'forjado', family: 'espada', atk: 2, focoCost: -1, desc: 'Las técnicas escritas cuestan 1 de foco menos.', lore: 'La pluma del Copista Ciego, endurecida por siglos de tinta. Escribe tan bien como corta.' }),
  hoja_umbral: W({ name: 'Filo del Umbral', rarity: 'reliquia', family: 'espada', atk: 5, weakBonus: 0.25, desc: 'Golpear una debilidad inflige un 25% más.', lore: 'Arrancada del Devoranombres. Todavía distingue lo que le sobra a cada cosa.' }),
  espada_vigia: W({ name: 'Espada del Farolero', rarity: 'forjado', family: 'espada', atk: 3, def: 1, desc: 'Sólida y fiable. +1 de defensa.', lore: 'Los faroleros la llevaban colgada del cinto, por si la luz no bastaba.' }),
  sable_salino: W({ name: 'Sable de Sal', rarity: 'reliquia', family: 'espada', atk: 4, element: 'hielo', crit: 0.1, desc: 'Golpes de hielo. +10% de crítico.', lore: 'Forjado con sal de las Salinas Mudas. Cuando corta, cruje como la costra al pisarla.' }),
  espada_declarada: W({ name: 'La Declarada', rarity: 'legendario', family: 'espada', atk: 8, crit: 0.12, codeStrike: 14, desc: '+12% de crítico. Cada ventana de código superada golpea al que la lanzó.', lore: 'No la forjó nadie. Apareció en el Templo cuando escribiste tu clase entera, como si el mundo te debiera un arma.' }),
  // Dagas: rapidez y estados
  daga_raiz: W({ name: 'Daga de Raíz', rarity: 'forjado', family: 'daga', atk: 1, element: 'veneno', desc: 'Cadenas de 5 golpes rápidos que envenenan. Apenas rompe posturas.', lore: 'Una raíz del Bosque que se negó a dejar de crecer. Alguien le sacó punta.' }),
  cuchilla_indice: W({ name: 'Cuchilla del Índice', rarity: 'forjado', family: 'daga', atk: 2, element: 'sombra', crit: 0.05, desc: 'Golpes de sombra que dejan marca. +5% de crítico.', lore: 'Los Registradores la usaban para raspar nombres del Registro. Sigue buscando renglones.' }),
  daga_ultimo: W({ name: 'Daga del Último Copista', rarity: 'reliquia', family: 'daga', atk: 4, element: 'fuego', def: -1, crit: 0.08, desc: 'Golpes de fuego, +8% de crítico. A cambio, −1 de defensa.', lore: 'El último copista la usaba para lacrar. La cera ardía tanto que acabó prendiendo la hoja.' }),
  // Espadones: postura
  espadon_campana: W({ name: 'Espadón de la Campana', rarity: 'forjado', family: 'espadon', atk: 4, desc: 'Dos golpes por cadena que rompen cualquier postura y fracturan lo congelado.', lore: 'Fundido con el bronce de una campana rajada. Cuando golpea, suena.' }),
  mandoble_hueco: W({ name: 'Mandoble del Centinela', rarity: 'reliquia', family: 'espadon', atk: 7, postureBonus: 0.2, time: -0.05, desc: '+20% a la postura. Pesa: las ventanas de código duran un 5% menos.', lore: 'El Centinela Hueco juró no soltarlo nunca. NULL le quitó el aliento, no la promesa: hubo que romperle los dedos de hueso.' }),
  // Hachas: daño bruto y crítico
  hacha_vigilia: W({ name: 'Hacha de Vigilia', rarity: 'comun', family: 'hacha', atk: 2, desc: 'Un hacha de leñador. Golpes pesados que hacen sangrar la postura.', lore: 'Partía la leña de las chimeneas de Vigilia. Desde que es siempre las siete menos diez, nadie tiene frío.' }),
  hacha_bruma: W({ name: 'Hacha de la Bruma', rarity: 'forjado', family: 'hacha', atk: 4, element: 'veneno', desc: 'Golpes que envenenan.', lore: 'Se oxidó en el Bosque del Musgo. El óxido es verde, y no es óxido.' }),
  segur_verdugo: W({ name: 'Segur del Verdugo', rarity: 'legendario', family: 'hacha', atk: 9, crit: 0.15, time: -0.1, desc: '+15% de crítico. Exige calma: las ventanas de código duran un 10% menos.', lore: 'Los Registradores ejecutaban con ella los borrados que no admitían apelación. Nunca falló un renglón.' }),
  // Lanzas: alcance y precisión
  lanza_farolero: W({ name: 'Lanza del Farolero', rarity: 'forjado', family: 'lanza', atk: 3, element: 'luz', desc: 'Golpes de luz que revelan debilidades.', lore: 'Con ella se encendían los faroles altos. En la punta aún queda un poco de llama.' }),
  pica_escarcha: W({ name: 'Pica de Escarcha', rarity: 'reliquia', family: 'lanza', atk: 5, element: 'hielo', postureBonus: 0.1, desc: 'Golpes de hielo. +10% a la postura.', lore: 'Encontrada clavada en la nieve de la Cumbre. Nadie sabe quién la dejó, pero la dejó apuntando al Templo.' }),
  guja_tribunal: W({ name: 'Guja del Tribunal', rarity: 'legendario', family: 'lanza', atk: 7, def: 1, weakBonus: 0.3, desc: '+30% de daño a debilidades y +1 de defensa.', lore: 'El Tribunal de las Formas juzgaba con ella. Cada muesca del asta es una sentencia.' }),
  // Bastones: código y elementos
  baculo_creciente: W({ name: 'Báculo Creciente', rarity: 'forjado', family: 'baston', atk: 1, focoCost: -1, time: 0.1, desc: 'Técnicas 1 de foco más baratas y ventanas un 10% más largas. Poco daño físico.', lore: 'Un báculo de aprendiz del Hemiciclo. Está hecho para pensar, no para pegar.' }),
  vara_lunar: W({ name: 'Vara de la Luna Quieta', rarity: 'reliquia', family: 'baston', atk: 2, element: 'rayo', codeStrike: 10, desc: 'Golpes de rayo. Cada ventana de código superada golpea al que la lanzó.', lore: 'Tallada la última noche antes de que el reloj de Vigilia se parara. La luna que lleva grabada tampoco se mueve.' }),
  baculo_archivo: W({ name: 'Báculo del Archivo', rarity: 'legendario', family: 'baston', atk: 3, element: 'sombra', focoCost: -2, codeHeal: 0.08, desc: 'Técnicas 2 de foco más baratas. Cada ventana de código superada te cura un 8%.', lore: 'Ordo dice que era el bastón del archivero mayor. Ordo dice muchas cosas, pero esta la dice en voz baja.' }),

  // ═══ ESCUDOS ═══
  escudo_redondo: { slot: 'shield', name: 'Escudo de Tablas', rarity: 'comun', def: 2, desc: '+2 de defensa.', lore: 'Tres tablas de una puerta del Archivo y un aro de hierro. Ha parado peores cosas que tú.' },
  escudo_campana: { slot: 'shield', name: 'Escudo de la Campana', rarity: 'forjado', def: 3, riposte: 8, desc: 'Al parar, devuelve 8 de daño.', lore: 'El badajo sigue dentro. Cada parada lo hace sonar, y el sonido duele.' },
  escudo_votivo: { slot: 'shield', name: 'Escudo Votivo', rarity: 'reliquia', def: 3, resist: { fuego: 0.5 }, time: -0.05, desc: 'Recibes la mitad del daño de fuego. Pesa: −5% de tiempo de código.', lore: 'Una calavera votiva aplastada contra un escudo. Su llama ya no quema a quien la lleva.' },
  egida_grifo: { slot: 'shield', name: 'Égida del Grifo', rarity: 'legendario', def: 4, startShield: 15, desc: 'Empiezas cada combate con 15 de Égida.', lore: 'Los Escribas la colgaban sobre la puerta del Registro. Ningún borrado la ha atravesado.' },

  // ═══ CABEZA ═══
  capucha_verdugo: { slot: 'head', name: 'Capucha del Verdugo', rarity: 'comun', def: 1, crit: 0.05, desc: '+5% de crítico.', lore: 'Tapa la cara. Los que no se ven la cara golpean con menos dudas.' },
  yelmo_vigia: { slot: 'head', name: 'Yelmo del Farolero', rarity: 'forjado', def: 2, set: 'vigia', desc: '+2 de defensa.', lore: 'Tiene una rendija ancha: para ver venir la luz, no para esconderse de ella.' },
  yelmo_astado: { slot: 'head', name: 'Yelmo Astado', rarity: 'reliquia', def: 3, atk: 1, time: -0.05, desc: '+3 de defensa y +1 de ataque. Distrae: −5% de tiempo de código.', lore: 'De un caballero que juró no quitárselo hasta vencer. Por los cuernos, venció poco.' },
  mascara_registrador: { slot: 'head', name: 'Máscara del Registrador', rarity: 'reliquia', def: 1, freeAnalyze: true, resist: { null: 0.6 }, desc: 'Analizar no gasta el turno. La corrupción te hace menos daño.', lore: 'Los Registradores la llevaban para que NULL no les reconociera. A veces funcionaba.' },
  corona_compilador: { slot: 'head', name: 'Corona del Compilador', rarity: 'legendario', def: 1, time: 0.2, hintFree: true, desc: 'Las ventanas de código duran un 20% más y las pistas no cuestan foco.', lore: 'Espinas de hierro que se clavan en quien la lleva. El Compilador la llevó cuatrocientos años sin quejarse.' },

  // ═══ TORSO ═══
  jubon_cuero: { slot: 'chest', name: 'Jubón de Cuero Viejo', rarity: 'comun', def: 2, desc: '+2 de defensa.', lore: 'Huele a biblioteca mojada. Abriga.' },
  coraza_vigia: { slot: 'chest', name: 'Coraza del Farolero', rarity: 'forjado', def: 4, set: 'vigia', desc: '+4 de defensa.', lore: 'Lleva grabada la hora de cada ronda. La última dice 18:50.' },
  cota_sal: { slot: 'chest', name: 'Cota de Sal', rarity: 'reliquia', def: 4, hp: 10, resist: { fuego: 0.6 }, desc: '+10 de vida máxima. El fuego te hace menos daño.', lore: 'Anillas de hierro bañadas en salmuera hasta que la sal se volvió parte del metal.' },
  coraza_corazon: { slot: 'chest', name: 'Coraza del Corazón Encendido', rarity: 'legendario', def: 6, hp: 25, winHeal: 0.1, desc: '+25 de vida máxima. Cada victoria te cura un 10%.', lore: 'Late. Nadie sabe de quién era el corazón, pero sigue de tu parte.' },

  // ═══ MANOS ═══
  guantes_copista: { slot: 'hands', name: 'Guantes del Copista', rarity: 'comun', time: 0.05, desc: 'Las ventanas de código duran un 5% más.', lore: 'Manchados de tinta hasta las muñecas. Escribir con ellos es más fácil, no sabes por qué.' },
  brazales_vigia: { slot: 'hands', name: 'Brazales del Farolero', rarity: 'forjado', def: 1, crit: 0.05, set: 'vigia', desc: '+1 de defensa y +5% de crítico.', lore: 'Para levantar la pértiga del farol mil veces cada noche sin que tiemble el pulso.' },
  guanteletes_fundidor: { slot: 'hands', name: 'Guanteletes del Fundidor', rarity: 'reliquia', atk: 2, postureBonus: 0.25, desc: '+2 de ataque y +25% de daño a la postura.', lore: 'Darío los usaba para sacar moldes del horno al rojo. Para él eran guantes. Para ti son mazas.' },

  // ═══ PIES ═══
  botas_camino: { slot: 'feet', name: 'Botas del Camino', rarity: 'comun', def: 1, perfectFoco: 1, desc: 'Cada esquiva o parada perfecta restaura 1 de foco.', lore: 'Han subido la escalera del Silencio más veces que nadie. Saben cuándo apartarse.' },
  grebas_vigia: { slot: 'feet', name: 'Grebas del Farolero', rarity: 'forjado', def: 2, set: 'vigia', desc: '+2 de defensa.', lore: 'Protegen las espinillas de los peldaños rotos de la Torre.' },
  botas_ceniza: { slot: 'feet', name: 'Botas de Ceniza', rarity: 'reliquia', def: 2, startShield: 8, desc: 'Empiezas cada combate con 8 de Égida.', lore: 'Dejan huellas grises. Lo que pisan tarda en recordar que lo han pisado.' },

  // ═══ ANILLOS ═══
  anillo_hierro: { slot: 'ring', name: 'Anillo de Hierro Viejo', rarity: 'comun', atk: 1, desc: '+1 de ataque.', lore: 'Sin inscripción. Quien lo llevaba no necesitaba que nadie supiera quién era.' },
  anillo_brasa: { slot: 'ring', name: 'Anillo de Brasa', rarity: 'forjado', atk: 3, def: -1, desc: '+3 de ataque y −1 de defensa.', lore: 'Arde un poco. Lo justo para que no se te olvide que lo llevas.' },
  anillo_escarcha: { slot: 'ring', name: 'Anillo de Escarcha', rarity: 'reliquia', resist: { hielo: 0.5 }, perfectFoco: 1, desc: 'Recibes la mitad del daño de hielo. Cada perfecta restaura 1 de foco.', lore: 'Se encontró dentro de un carámbano de la Cumbre. El dedo que lo llevaba no.' },
  anillo_calavera: { slot: 'ring', name: 'Anillo del Osario', rarity: 'reliquia', codeHeal: 0.06, xpBonus: 0.15, desc: 'Cada ventana superada te cura un 6%. +15% de experiencia.', lore: 'Los muertos de la Capilla de Sal aprenden despacio, pero no olvidan nada.' },
  anillo_diamante: { slot: 'ring', name: 'Sello del Mercader', rarity: 'legendario', ecosBonus: 0.3, crit: 0.05, desc: '+30% de ecos y +5% de crítico.', lore: 'El diamante es falso. El mercader que lo llevaba, también. Los ecos que atrae, no.' },

  // ═══ AMULETOS ═══
  collar_plumas: { slot: 'amulet', name: 'Collar de Plumas', rarity: 'comun', perfectFoco: 1, desc: 'Cada esquiva o parada perfecta restaura 1 de foco.', lore: 'Plumas de los cuervos del Bosque. Se mueven solas cuando algo va a atacar.' },
  colgante_gema: { slot: 'amulet', name: 'Colgante de Gema', rarity: 'forjado', foco: 6, desc: '+6 de foco máximo.', lore: 'Una gema que guarda luz. Cuando te concentras, la devuelve.' },
  colgante_llave: { slot: 'amulet', name: 'Llave de la Primera Página', rarity: 'reliquia', time: 0.15, desc: 'Las ventanas de código duran un 15% más.', lore: 'Ordo jura que no sabe qué abre. Cada vez que lo dice, mira hacia otro lado.' },
  collar_intrincado: { slot: 'amulet', name: 'Gargantilla de los Escribas', rarity: 'legendario', hp: 15, codeStrike: 8, codeHeal: 0.05, desc: '+15 de vida. Cada ventana superada golpea al que la lanzó y te cura un 5%.', lore: 'Cada eslabón es una palabra en la Lengua de los Fundadores. Junta, dicen «sigue escribiendo».' },

  // ═══ RELIQUIAS ═══
  reliquia_reloj: { slot: 'relic', name: 'Reloj de Arena Hueco', rarity: 'forjado', time: 0.2, desc: 'Las ventanas de reacción duran un 20% más.', lore: 'Sin arena. El tiempo que mide es el tuyo.' },
  reliquia_ojo: { slot: 'relic', name: 'Ojo de Ordo', rarity: 'reliquia', freeAnalyze: true, desc: 'Analizar no consume el turno.', lore: 'Ordo no tiene ojos. Este es un préstamo, y Ordo lleva la cuenta.' },
  reliquia_apuntes: { slot: 'relic', name: 'Apuntes de Ida', rarity: 'reliquia', hintFree: true, time: 0.1, desc: 'Las pistas en combate no cuestan foco y las ventanas duran un 10% más.', lore: 'Letra pequeña, flechas por todas partes y una nota al margen: «no lo memorices, entiéndelo».' },
  pizarra_sal: { slot: 'relic', name: 'Pizarra de Sal', rarity: 'reliquia', time: 0.15, desc: 'La pizarra de la Loba Blanca. Las ventanas de código duran un 15% más.', lore: 'Lo que escribes en ella se queda escrito aunque la Loba aúlle.' },
  memoria_sareth: { slot: 'relic', name: 'Memoria de Sareth', rarity: 'legendario', hintFree: true, time: 0.15, desc: 'Las pistas en combate no cuestan foco y las ventanas de código duran un 15% más.', lore: 'Lo único que Sareth guardó de su primera clase. Te la dio sin decir nada.' },

  // ═══ SELLOS ═══
  sello_hierro: { slot: 'seal', name: 'Sello de Hierro', rarity: 'forjado', def: 3, desc: '+3 de defensa. Pesa como una promesa.', lore: 'Se usaba para sellar puertas que no debían abrirse. Ahora sella tu guardia.' },
  sello_eco: { slot: 'seal', name: 'Sello del Eco', rarity: 'forjado', perfectFoco: 3, desc: 'Cada ejecución perfecta restaura 3 de foco.', lore: 'Repite tu mejor golpe dentro de ti, una y otra vez.' },
  sello_examinador: { slot: 'seal', name: 'Sello del Examinador', rarity: 'reliquia', time: 0.15, perfectFoco: 2, def: 1, desc: 'Las ventanas de código duran un 15% más y cada perfecta restaura 2 de foco.', lore: 'Miguel lo usaba para sellar los exámenes aprobados. No lo usó mucho.' },
  contrapeso: { slot: 'seal', name: 'Contrapeso del Péndulo', rarity: 'reliquia', def: 2, perfectFoco: 1, desc: '+2 de defensa; cada esquiva o parada perfecta restaura 1 de foco.', lore: 'Cuarenta años yendo de un lado a otro. Ahora se queda quieto en tu pecho.' },
  sello_moldeador: { slot: 'seal', name: 'Sello del Moldeador', rarity: 'reliquia', def: 1, time: 0.1, perfectFoco: 1, desc: '+1 de defensa, ventanas un 10% más largas y cada perfecta restaura 1 de foco.', lore: 'El sello de Darío. Marca lo que tiene molde. Te lo dio a ti, que no tenías.' },
};

const NUM = ['atk', 'def', 'hp', 'foco', 'time', 'crit', 'perfectFoco', 'focoCost', 'weakBonus', 'postureBonus', 'startShield', 'riposte', 'codeStrike', 'codeHeal', 'winHeal', 'ecosBonus', 'xpBonus'];
const BOOL = ['hintFree', 'freeAnalyze'];

export function equippedIds(S) { return SLOTS.map(s => S.equipment[s]).filter(id => id && EQUIPMENT[id]); }

export function setCount(S, setId) { return SETS[setId].pieces.filter(id => equippedIds(S).includes(id)).length; }

// Suma de todo lo equipado + bonificaciones de conjunto + Leyes de la Espiral que tocan estas estadísticas
export function gearStats(S) {
  const g = { resist: {} };
  for (const k of NUM) g[k] = 0;
  const add = (o) => {
    for (const k of NUM) if (o[k]) g[k] += o[k];
    for (const k of BOOL) if (o[k]) g[k] = true;
    if (o.resist) for (const [el, m] of Object.entries(o.resist)) g.resist[el] = (g.resist[el] ?? 1) * m;
  };
  for (const id of equippedIds(S)) add(EQUIPMENT[id]);
  for (const [sid, set] of Object.entries(SETS)) { const n = setCount(S, sid); for (const b of set.bonus) if (n >= b.n) add(b.stats); }
  if (S.run?.perfectFoco) g.perfectFoco += S.run.perfectFoco;
  return g;
}

// Equipar: aplica la diferencia de vida y foco máximos (el resto se lee en combate)
export function equip(S, id) {
  const E = EQUIPMENT[id]; if (!E) return false;
  const old = S.equipment[E.slot] ? EQUIPMENT[S.equipment[E.slot]] : null;
  if (S.equipment[E.slot] === id) return false;
  applyMax(S, old, -1);
  S.equipment[E.slot] = id;
  applyMax(S, E, 1);
  return true;
}
export function unequip(S, slot) {
  if (slot === 'weapon' || !S.equipment[slot]) return false;   // siempre se lleva un arma
  applyMax(S, EQUIPMENT[S.equipment[slot]], -1);
  S.equipment[slot] = null;
  return true;
}
function applyMax(S, E, sign) {
  if (!E) return;
  const p = S.player;
  if (E.hp) { p.hpMax += sign * E.hp; p.hp = Math.max(1, Math.min(p.hpMax, p.hp + (sign > 0 ? E.hp : 0))); }
  if (E.foco) { p.focoMax += sign * E.foco; p.foco = Math.max(0, Math.min(p.focoMax, p.foco + (sign > 0 ? E.foco : 0))); }
}

// Texto de cada estadística (para el inventario y la comparación)
const ELN = { fuego: 'fuego', hielo: 'hielo', rayo: 'rayo', veneno: 'veneno', sombra: 'sombra', luz: 'luz', null: 'corrupción', fisico: 'físico' };
export const STAT_ROWS = [
  ['atk', 'Ataque', (v) => v], ['def', 'Defensa', (v) => v], ['hp', 'Vida máxima', (v) => v], ['foco', 'Foco máximo', (v) => v],
  ['time', 'Tiempo de código', (v) => Math.round(v * 100), '%'], ['crit', 'Crítico', (v) => Math.round(v * 100), '%'],
  ['perfectFoco', 'Foco por perfecta', (v) => v], ['focoCost', 'Coste de técnicas', (v) => v, '', true],
  ['weakBonus', 'Daño a debilidades', (v) => Math.round(v * 100), '%'], ['postureBonus', 'Daño a la postura', (v) => Math.round(v * 100), '%'],
  ['startShield', 'Égida inicial', (v) => v], ['riposte', 'Contraataque al parar', (v) => v], ['codeStrike', 'Golpe al superar código', (v) => v],
  ['codeHeal', 'Cura al superar código', (v) => Math.round(v * 100), '%'], ['winHeal', 'Cura al ganar', (v) => Math.round(v * 100), '%'],
  ['ecosBonus', 'Ecos', (v) => Math.round(v * 100), '%'], ['xpBonus', 'Experiencia', (v) => Math.round(v * 100), '%'],
];
export function resistText(r) { return Object.entries(r || {}).map(([el, m]) => `${ELN[el] || el} −${Math.round((1 - m) * 100)}%`).join(', '); }

// Rareza de cualquier objeto (los consumibles y llaves tienen la suya)
export function rarityOf(id, ITEMS) {
  if (EQUIPMENT[id]) return EQUIPMENT[id].rarity || 'comun';
  return ITEMS?.[id]?.kind === 'key' ? 'clave' : 'comun';
}

// Piezas que puede soltar la Espiral según el piso (más rareza cuanto más alto)
export function lootPool(floor) {
  const max = floor >= 20 ? 3 : floor >= 10 ? 2 : floor >= 4 ? 1 : 0;
  return Object.keys(EQUIPMENT).filter(id => (RARITY[EQUIPMENT[id].rarity]?.rank ?? 0) <= max && !['hoja_ceniza', 'espada_declarada', 'memoria_sareth', 'corona_compilador'].includes(id));
}
