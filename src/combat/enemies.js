// Bestiario del Capítulo I. Cada criatura tiene postura, patrones legibles y una forma propia de castigar.
// Tipos de movimiento:
//   normal   → se puede esquivar (Espacio) o parar (F)
//   letal    → SOLO esquivar (rombo rojo). Parar es inútil.
//   barrido  → SOLO parar (rombo azul). Esquivar no sirve.
//   reaction → ventana de código
//   corrupt  → ventana de código que además corrompe
//   charge   → prepara el siguiente golpe (aviso)
//   guard    → adopta guardia: resiste y recupera postura
//   summon   → invoca aliados
//   double   → dos golpes seguidos (dos señales)
export const ENEMIES = {
  espectro: {
    name: 'Espectro del Índice', anim: 'en.ghost.idle', attackAnim: 'en.ghost.shriek', hp: 34, atk: 8, def: 1, posture: 30,
    ecos: 14, xp: 16, weak: ['luz', 'fuego'], resist: ['fisico'], fly: true, fieldH: 70, role: 'Etéreo',
    lore: 'Un lector que se quedó leyendo hasta que el libro empezó a leerlo a él.',
    moves: [
      { id: 'zarpa', name: 'Zarpa fría', dmg: 9, kind: 'normal', w: 3, el: 'hielo' },
      { id: 'lamento', name: 'Lamento del Índice', dmg: 13, kind: 'reaction', w: 2 },
    ],
  },
  espectroMenor: {
    name: 'Eco Errante', anim: 'en.wisp', hp: 18, atk: 6, def: 0, posture: 14, ecos: 8, xp: 9, weak: ['luz'], resist: [], fly: true, fieldH: 44, role: 'Enjambre',
    lore: 'Lo que queda de una palabra que nadie volvió a pronunciar.',
    moves: [{ id: 'roce', name: 'Roce', dmg: 6, kind: 'normal', w: 3 }, { id: 'susurro', name: 'Susurro', dmg: 9, kind: 'reaction', w: 1 }],
  },
  calavera: {
    name: 'Calavera Votiva', anim: 'en.skull', hp: 46, atk: 11, def: 3, posture: 40, ecos: 22, xp: 24, weak: ['hielo'], resist: ['fuego'], fly: true, fieldH: 90, fieldScale: 0.7, battleScale: 0.7, role: 'Defensiva',
    aura: 'rgba(255,140,60,ALPHA)', defensive: true,
    lore: 'Las encendían en las bibliotecas para que nadie leyera a oscuras. Siguen encendidas. Siguen vigilando. Cuando se cierran sobre sí mismas, nada las atraviesa salvo romper su postura.',
    moves: [
      { id: 'llama', name: 'Llama votiva', dmg: 12, kind: 'normal', w: 2, el: 'fuego' },
      { id: 'cerrarse', name: 'Se cierra sobre sí misma', kind: 'guard', w: 2 },
      { id: 'carga', name: 'Acumula calor', kind: 'charge', w: 1, next: 'estallido' },
      { id: 'estallido', name: 'Estallido', dmg: 22, kind: 'letal', w: 0, el: 'fuego' },
    ],
  },
  arana: {
    name: 'Tejedora', anim: 'en.spider', hp: 16, atk: 6, def: 0, posture: 10, ecos: 6, xp: 7, weak: ['fuego'], resist: [], fieldH: 22, swarm: true, role: 'Rápida',
    lore: 'Tejen sus redes con hilos de texto olvidado. Nunca vienen solas, y su veneno se acumula.',
    moves: [{ id: 'mordisco', name: 'Mordisco', dmg: 6, kind: 'normal', w: 3, el: 'veneno' }, { id: 'red', name: 'Red pegajosa', dmg: 4, kind: 'barrido', w: 1 }],
  },
  engendro: {
    name: 'Engendro del Musgo', anim: 'en.thing', hp: 40, atk: 10, def: 2, posture: 36, ecos: 18, xp: 20, weak: ['fuego', 'rayo'], resist: ['veneno'], fieldH: 46, wet: true, role: 'Reactivo',
    lore: 'El bosque intentó escribir un animal y se quedó a medias. Siempre está húmedo: el rayo lo recorre y salta a los que tiene cerca.',
    moves: [{ id: 'azote', name: 'Azote', dmg: 11, kind: 'normal', w: 3 }, { id: 'esporas', name: 'Esporas de NULL', kind: 'corrupt', dmg: 5, w: 1 }, { id: 'raices', name: 'Raíces', dmg: 13, kind: 'barrido', w: 1 }],
  },
  sabueso: {
    name: 'Sabueso de Ceniza', anim: 'en.hound.idle', fieldAnim: 'en.hound.walk', hp: 34, atk: 10, def: 1, posture: 22, ecos: 18, xp: 20, weak: ['hielo'], resist: ['fuego'], fieldH: 34, chase: 70, aggro: 140, role: 'Rápido',
    lore: 'Los Registradores los criaban para rastrear lo que no figura en el Registro. Muerden dos veces antes de que puedas pensar.',
    moves: [{ id: 'dentellada', name: 'Doble dentellada', dmg: 7, kind: 'double', w: 3 }, { id: 'acoso', name: 'Acoso', dmg: 16, kind: 'reaction', w: 1 }],
  },
  esqueleto: {
    name: 'Centinela Hueco', anim: 'en.skeleton', hp: 52, atk: 12, def: 4, posture: 50, ecos: 20, xp: 22, weak: ['luz'], resist: ['veneno'], fieldH: 52, role: 'Pesado',
    lore: 'Juraron proteger la Fortaleza hasta su último aliento. NULL se llevó el aliento y dejó el juramento. Sus mandobles no se pueden parar.',
    moves: [{ id: 'espadazo', name: 'Espadazo', dmg: 12, kind: 'normal', w: 3 }, { id: 'guardia', name: 'Guardia de hueso', kind: 'charge', w: 1, next: 'embestida' }, { id: 'embestida', name: 'Mandoble', dmg: 22, kind: 'letal', w: 0 }],
  },
  necrofago: {
    name: 'Necrófago Ardiente', anim: 'en.ghoul', hp: 54, atk: 13, def: 3, posture: 44, ecos: 26, xp: 28, weak: ['hielo'], resist: ['fuego'], fieldH: 60, role: 'Pesado',
    lore: 'Arde sin consumirse. Es lo único que recuerda hacer. El hielo lo apaga, y apagado se rompe.',
    moves: [{ id: 'garra', name: 'Garra ígnea', dmg: 13, kind: 'normal', w: 3, el: 'fuego' }, { id: 'ceniza', name: 'Nube de ceniza', kind: 'corrupt', dmg: 6, w: 1 }, { id: 'abrazo', name: 'Abrazo ardiente', dmg: 18, kind: 'letal', w: 1, el: 'fuego' }],
  },
  copista: {
    name: 'El Copista Ciego', anim: 'en.wizard.idle', attackAnim: 'en.wizard.cast', hp: 130, atk: 13, def: 4, posture: 90, ecos: 90, xp: 80, weak: ['fisico'], resist: ['fuego', 'luz'], fieldH: 66, unique: true, miniboss: true, role: 'Imitador',
    lore: 'Copiaba libros para los Escribas. Cuando NULL le borró los ojos, siguió copiando. De memoria. Mal. Si le enseñas una técnica, la copiará y te la devolverá.',
    moves: [
      { id: 'fuego_copiado', name: 'Fuego copiado', dmg: 14, kind: 'normal', w: 2, el: 'fuego' },
      { id: 'errata', name: 'Errata', kind: 'corrupt', dmg: 8, w: 2 },
      { id: 'dictado', name: 'Dictado', dmg: 20, kind: 'reaction', w: 2 },
      { id: 'convocar', name: 'Convoca ecos', kind: 'summon', w: 1, summon: 'espectroMenor' },
    ],
  },
  devoranombres: {
    name: 'El Devoranombres', anim: 'boss.demon.idle', attackAnim: 'boss.demon.attack', hp: 300, atk: 15, def: 5, posture: 160, ecos: 400, xp: 300, weak: [], resist: [], fieldH: 140, unique: true, boss: true, role: 'Señor del Umbral',
    lore: 'Antes guardaba el Umbral del Registro y decidía quién podía entrar. NULL le dejó el hambre y le quitó el criterio. Si repites una técnica, la devora.',
    moves: [
      { id: 'zarpa_umbral', name: 'Zarpa del Umbral', dmg: 16, kind: 'normal', w: 3 },
      { id: 'barrido_cola', name: 'Barrido de cola', dmg: 14, kind: 'barrido', w: 2 },
      { id: 'devorar', name: 'Devorar nombre', kind: 'reaction', dmg: 24, w: 2 },
      { id: 'aliento', name: 'Aliento de NULL', kind: 'corrupt', dmg: 12, w: 2 },
      { id: 'pisoton', name: 'Pisotón', dmg: 20, kind: 'letal', w: 2 },
      { id: 'inhalar', name: 'Inhala', kind: 'charge', w: 1, next: 'aliento_total' },
      { id: 'aliento_total', name: 'Aliento del Vacío', dmg: 34, kind: 'reaction', w: 0 },
    ],
  },
  // ── El Hemiciclo de las Formas (Desafío I) ──
  instancia: {
    name: 'Instancia Huérfana', anim: 'en.halo', hp: 64, atk: 9, def: 1, posture: 28, ecos: 16, xp: 18, weak: ['luz'], resist: ['sombra'], fly: true, fieldH: 62, role: 'Sin clase',
    lore: 'Un objeto cuya clase se borró. Conserva sus propiedades, pero ya no sabe para qué servían. Repite el último método que le llamaron.',
    moves: [
      { id: 'repetir', name: 'Método repetido', dmg: 10, kind: 'double', w: 2 },
      { id: 'olvido', name: 'Llamada sin clase', dmg: 13, kind: 'reaction', w: 2 },
      { id: 'roce_h', name: 'Roce helado', dmg: 9, kind: 'normal', w: 2, el: 'hielo' },
    ],
  },
  indice_roto: {
    name: 'Índice Roto', anim: 'en.wisp', hp: 30, atk: 7, def: 0, posture: 14, ecos: 8, xp: 9, weak: ['luz', 'fuego'], resist: [], fly: true, fieldH: 44, swarm: true, role: 'Enjambre',
    lore: 'Posiciones de un array que alguien vació sin cuidado. Vuelan en grupo buscando el valor que les quitaron.',
    moves: [{ id: 'fuera_rango', name: 'Fuera de rango', dmg: 7, kind: 'normal', w: 3 }, { id: 'offset', name: 'Desplazamiento', dmg: 9, kind: 'barrido', w: 1 }, { id: 'indefinido', name: 'Índice indefinido', dmg: 10, kind: 'reaction', w: 1 }],
  },
  desbordado: {
    name: 'El Índice Desbordado', anim: 'en.gato', hp: 250, atk: 13, def: 3, posture: 90, ecos: 140, xp: 120, weak: ['hielo'], resist: ['fuego'], fieldH: 52, unique: true, miniboss: true, role: 'Guardián de las Matrices',
    lore: 'Un gato infernal que se comió un array de tres niveles y ahora lo vomita en el orden equivocado. Salta dos veces; cuando se agacha, su zarpazo no se puede parar.',
    moves: [
      { id: 'doble_salto', name: 'Doble salto', dmg: 11, kind: 'double', w: 3 },
      { id: 'agazapa', name: 'Se agazapa', kind: 'charge', w: 1, next: 'zarpazo' },
      { id: 'zarpazo', name: 'Zarpazo desbordado', dmg: 24, kind: 'letal', w: 0, el: 'fuego' },
      { id: 'matriz', name: 'Matriz desordenada', dmg: 18, kind: 'reaction', w: 2 },
      { id: 'cola', name: 'Coletazo', dmg: 12, kind: 'barrido', w: 1 },
    ],
  },
  centinela_caso: {
    name: 'El Centinela del Caso', anim: 'en.skeleton', hp: 280, atk: 14, def: 5, posture: 120, ecos: 150, xp: 130, weak: ['luz'], resist: ['veneno', 'sombra'], fieldH: 52, unique: true, miniboss: true, role: 'Guardián del Claustro',
    lore: 'Vigilaba el calendario del Hemiciclo: cada día, una puerta. NULL le quitó los break y ahora atraviesa todos los casos a la vez.',
    moves: [
      { id: 'caso', name: 'Caída entre casos', dmg: 13, kind: 'normal', w: 3 },
      { id: 'sin_break', name: 'Sin break', dmg: 11, kind: 'double', w: 2 },
      { id: 'guardia_c', name: 'Default', kind: 'guard', w: 1 },
      { id: 'barrido_c', name: 'Barrido del calendario', dmg: 15, kind: 'barrido', w: 2 },
      { id: 'caso_final', name: 'Evaluar el caso', dmg: 20, kind: 'reaction', w: 2 },
    ],
  },
  montura: {
    name: 'La Montura sin Jinete', anim: 'boss.nightmare.idle', hp: 300, atk: 15, def: 4, posture: 130, ecos: 180, xp: 160, weak: ['sombra', 'hielo'], resist: ['fuego'], fieldH: 86, unique: true, miniboss: true, role: 'Instancia sin clase', fieldScale: 0.8, battleScale: 0.9,
    lore: 'Una instancia de la Forma «Corcel» que sobrevivió a su clase. Tiene cascos, crin de fuego y velocidad, pero nadie sabe ya qué es. Galopa en círculos buscando un constructor.',
    moves: [
      { id: 'coz', name: 'Coz', dmg: 14, kind: 'normal', w: 3, el: 'fuego' },
      { id: 'piafa', name: 'Piafa', kind: 'charge', w: 1, next: 'galope' },
      { id: 'galope', name: 'Galope sin constructor', dmg: 26, kind: 'letal', w: 0 },
      { id: 'sin_this', name: 'Propiedad sin $this', dmg: 20, kind: 'reaction', w: 3 },
      { id: 'relincho', name: 'Relincho', kind: 'summon', w: 1, summon: 'instancia' },
    ],
  },
  tribunal: {
    name: 'El Tribunal de las Formas', anim: 'boss.beast.idle', attackAnim: 'boss.beast.breath', hp: 640, atk: 16, def: 5, posture: 200, ecos: 600, xp: 450, weak: [], resist: [], fieldH: 64, unique: true, boss: true, role: 'La Prueba Primera', fieldScale: 2, battleScale: 2.3,
    lore: 'Miguel lo construyó con las cuatro partes de su examen. No juzga lo que sabes decir: juzga lo que sabes construir. Si tus formas no se sostienen, te devuelve tus propios errores.',
    moves: [
      { id: 'parte1', name: 'Exige una Forma', dmg: 22, kind: 'reaction', w: 3 },
      { id: 'garra_t', name: 'Garra del Juicio', dmg: 17, kind: 'normal', w: 3, el: 'fuego' },
      { id: 'barrido_t', name: 'Barrido de toga', dmg: 16, kind: 'barrido', w: 2 },
      { id: 'aplastar', name: 'Aplastar la instancia', dmg: 26, kind: 'letal', w: 2 },
      { id: 'deliberar', name: 'Delibera', kind: 'charge', w: 0, next: 'veredicto' },
      { id: 'veredicto', name: 'El Veredicto', dmg: 40, kind: 'reaction', w: 0 },
    ],
  },
  // ═════════ Capítulo II · El Bucle de Vigilia ═════════
  segundo_perdido: {
    name: 'Segundo Perdido', anim: 'en.wisp', hp: 22, atk: 7, def: 0, posture: 14, ecos: 10, xp: 11, weak: ['luz'], resist: ['hielo'], fly: true, fieldH: 44, swarm: true, role: 'Enjambre',
    lore: 'Un segundo que se cayó del reloj cuando se paró y no encontró dónde volver. Hace lo mismo una y otra vez, porque no sabe hacer otra cosa.',
    moves: [{ id: 'tic_roce', name: 'Roce', dmg: 7, kind: 'normal', w: 3 }, { id: 'otra_vez', name: 'Otra vez', dmg: 5, kind: 'double', w: 2 }, { id: 'sin_fin', name: 'Bucle sin fin', dmg: 10, kind: 'reaction', w: 1 }],
  },
  campanero: {
    name: 'Campanero Hueco', anim: 'en.skeletonC', hp: 60, atk: 12, def: 3, posture: 48, ecos: 26, xp: 28, weak: ['rayo'], resist: ['veneno'], fieldH: 52, battleScale: 1.15, role: 'Pesado',
    lore: 'Tocaba las campanas de la Torre. Desde que el reloj se paró, sube y baja la escalera esperando la hora de tocar. Nunca llega.',
    moves: [
      { id: 'campanazo', name: 'Campanazo', dmg: 12, kind: 'normal', w: 3 },
      { id: 'cuerda', name: 'Latigazo de cuerda', dmg: 13, kind: 'barrido', w: 2 },
      { id: 'tensar', name: 'Tensa la cuerda', kind: 'charge', w: 1, next: 'tanido' },
      { id: 'tanido', name: 'Tañido', dmg: 22, kind: 'letal', w: 0 },
    ],
  },
  pendulo: {
    name: 'El Péndulo Roto', anim: 'en.skull', hp: 210, atk: 13, def: 4, posture: 120, ecos: 140, xp: 120, weak: ['hielo'], resist: ['fuego'], fly: true, fieldH: 90, fieldScale: 1, battleScale: 1.35, unique: true, miniboss: true, role: 'Oscilante',
    aura: 'rgba(255,170,80,ALPHA)',
    lore: 'El contrapeso del gran reloj. Cuando el tiempo se paró, siguió oscilando solo, a izquierda y derecha, ardiendo de rabia por no mover nada.',
    moves: [
      { id: 'oscilar', name: 'Oscilación', dmg: 14, kind: 'normal', w: 3, el: 'fuego' },
      { id: 'vaiven', name: 'Vaivén', dmg: 15, kind: 'barrido', w: 2 },
      { id: 'par_impar', name: 'Tic… ¿o tac?', dmg: 20, kind: 'reaction', w: 2 },
      { id: 'contrapeso', name: 'Contrapeso', dmg: 24, kind: 'letal', w: 1 },
    ],
  },
  hora_detenida: {
    name: 'La Hora Detenida', anim: 'boss.beast.idle', attackAnim: 'boss.beast.breath', hp: 460, atk: 15, def: 5, posture: 180, ecos: 500, xp: 380, weak: ['hielo'], resist: ['fuego'], fieldH: 64, battleScale: 2.2, unique: true, boss: true, role: 'El minuto que no termina',
    lore: 'Las siete menos diez, con dientes. Nació de un while sin final y se alimenta de cada vuelta que da la ciudad. Cuanto más dura el combate, más fuerte golpea… hasta que alguien escribe break.',
    moves: [
      { id: 'zarpa_minuto', name: 'Zarpa del minutero', dmg: 15, kind: 'normal', w: 3 },
      { id: 'barrido_horario', name: 'Barrido horario', dmg: 14, kind: 'barrido', w: 2 },
      { id: 'iteracion', name: 'Otra iteración', dmg: 20, kind: 'reaction', w: 2 },
      { id: 'aliento_ocaso', name: 'Aliento del ocaso', dmg: 13, kind: 'corrupt', w: 1, el: 'fuego' },
      { id: 'detener', name: 'Detiene el tiempo', kind: 'charge', w: 1, next: 'campanada_eterna' },
      { id: 'campanada_eterna', name: 'Campanada eterna', dmg: 34, kind: 'letal', w: 0 },
    ],
  },
  // ═════════ Capítulo III · Las Salinas Mudas ═════════
  lobo_sal: {
    name: 'Lobo de Sal', anim: 'en.wolf', hp: 32, atk: 9, def: 1, posture: 22, ecos: 16, xp: 18, weak: ['fuego'], resist: ['hielo'], fieldH: 30, fieldScale: 1.1, battleScale: 1.3, chase: 80, aggro: 150, swarm: true, faceRight: true, role: 'Rápido',
    lore: 'Corren por las salinas sin hacer ruido. Aúllan, pero el aullido les sale como polvo blanco. Cazan en manada lo que todavía suena.',
    moves: [{ id: 'mordida', name: 'Mordida doble', dmg: 6, kind: 'double', w: 3 }, { id: 'aullido_mudo', name: 'Aullido mudo', dmg: 12, kind: 'reaction', w: 1 }, { id: 'embate', name: 'Embate', dmg: 10, kind: 'barrido', w: 1 }],
  },
  craneo_sal: {
    name: 'Cráneo de Sal', anim: 'en.skull.salt', hp: 52, atk: 11, def: 3, posture: 42, ecos: 24, xp: 26, weak: ['fuego', 'rayo'], resist: ['hielo'], fly: true, fieldH: 70, role: 'Defensivo', defensive: true,
    lore: 'Calaveras votivas que se apagaron. La sal llenó el hueco donde ardía la llama. Ahora solo saben cerrarse y escupir cristales.',
    moves: [
      { id: 'cristales', name: 'Escupe cristales', dmg: 11, kind: 'normal', w: 3 },
      { id: 'costra', name: 'Se encostra', kind: 'guard', w: 2 },
      { id: 'salazon', name: 'Salazón', dmg: 9, kind: 'corrupt', w: 1 },
    ],
  },
  loba_blanca: {
    name: 'La Loba Blanca', anim: 'en.wolf', hp: 240, atk: 14, def: 4, posture: 130, ecos: 160, xp: 140, weak: ['fuego'], resist: ['hielo'], fieldH: 44, fieldScale: 1.7, battleScale: 2.4, faceRight: true, unique: true, miniboss: true, role: 'Alfa',
    aura: 'rgba(230,236,255,ALPHA)',
    lore: 'La primera en quedarse muda. Guía a la manada por las salinas y no deja pasar a nadie que todavía tenga voz. Cuando aúlla, el aire se llena de palabras secas.',
    moves: [
      { id: 'dentellada_b', name: 'Dentellada', dmg: 8, kind: 'double', w: 3 },
      { id: 'barrido_b', name: 'Coletazo de sal', dmg: 15, kind: 'barrido', w: 2 },
      { id: 'aullido', name: 'Aullido de palabras secas', dmg: 20, kind: 'reaction', w: 2 },
      { id: 'agazapa', name: 'Se agazapa', kind: 'charge', w: 1, next: 'salto' },
      { id: 'salto', name: 'Salto a la garganta', dmg: 26, kind: 'letal', w: 0 },
    ],
  },
  santa_sal: {
    name: 'La Santa de Sal', anim: 'en.angel', attackAnim: 'en.angel.atk', hp: 520, atk: 16, def: 5, posture: 190, ecos: 600, xp: 450, weak: [], resist: [], fly: true, fieldH: 96, battleScale: 1.7, unique: true, boss: true, role: 'Heraldo del Compilador Silencioso',
    lore: 'Un ángel de sal enviado por el Compilador Silencioso. Cree que quien no habla no se equivoca, y por eso se lleva las voces. Cambia de estado como quien cambia de caso: cristal, salmuera o velo.',
    moves: [
      { id: 'ala_cristal', name: 'Ala de cristal', dmg: 15, kind: 'normal', w: 3 },
      { id: 'marea', name: 'Marea salada', dmg: 14, kind: 'barrido', w: 2 },
      { id: 'cristalizar', name: 'Cristaliza tu voz', dmg: 22, kind: 'reaction', w: 2 },
      { id: 'velo_mudo', name: 'Velo mudo', dmg: 12, kind: 'corrupt', w: 1 },
      { id: 'voto', name: 'Voto de silencio', kind: 'charge', w: 1, next: 'sentencia_muda' },
      { id: 'sentencia_muda', name: 'Sentencia muda', dmg: 34, kind: 'letal', w: 0 },
    ],
  },
  // ═════════ Capítulo IV · Los Moldes ═════════
  gato_sin_clase: {
    name: 'El Gato sin Clase', anim: 'en.gato', hp: 260, atk: 15, def: 4, posture: 140, ecos: 180, xp: 160, weak: ['hielo'], resist: ['fuego'], fieldH: 50, battleScale: 1.5, unique: true, miniboss: true, role: 'stdClass',
    aura: 'rgba(255,150,80,ALPHA)',
    lore: 'El gato del Moldeador. Cuando NULL borró las clases de la ciudad, él siguió existiendo sin molde: un objeto genérico que se inventa propiedades sobre la marcha. Hoy tiene siete colas. Mañana, quién sabe.',
    moves: [
      { id: 'zarpazo_g', name: 'Zarpazo', dmg: 8, kind: 'double', w: 3, el: 'fuego' },
      { id: 'propiedad', name: 'Se inventa una propiedad', dmg: 21, kind: 'reaction', w: 2 },
      { id: 'cola', name: 'Coletazo', dmg: 15, kind: 'barrido', w: 2 },
      { id: 'instanciar_g', name: 'new Instancia()', kind: 'summon', w: 1, summon: 'instancia' },
      { id: 'erizar', name: 'Se eriza', kind: 'charge', w: 1, next: 'abalanzarse' },
      { id: 'abalanzarse', name: 'Se abalanza', dmg: 27, kind: 'letal', w: 0, el: 'fuego' },
    ],
  },
  corcel_sin_molde: {
    name: 'El Corcel sin Molde', anim: 'boss.nightmare.idle', attackAnim: 'boss.nightmare.gallop', hp: 580, atk: 17, def: 6, posture: 200, ecos: 700, xp: 520, weak: [], resist: [], fieldH: 86, battleScale: 1.15, unique: true, boss: true, role: 'La primera instancia',
    lore: 'El primer objeto que salió de la Fundición, antes incluso que los vecinos. Cuando borraron su clase, su armadura de bronce siguió creciendo sin regla. Solo un setter con criterio puede bajársela.',
    moves: [
      { id: 'coz', name: 'Coz de bronce', dmg: 16, kind: 'normal', w: 3 },
      { id: 'galope', name: 'Galope', dmg: 15, kind: 'barrido', w: 2 },
      { id: 'molde_roto', name: 'Molde roto', dmg: 23, kind: 'reaction', w: 2 },
      { id: 'humo', name: 'Humo de fundición', dmg: 12, kind: 'corrupt', w: 1, el: 'fuego' },
      { id: 'instanciar', name: 'new Instancia()', kind: 'summon', w: 0, summon: 'instancia' },
      { id: 'encabritarse', name: 'Se encabrita', kind: 'charge', w: 1, next: 'arrollar' },
      { id: 'arrollar', name: 'Arrollar', dmg: 36, kind: 'letal', w: 0 },
    ],
  },
  // ═════════ Capítulo V · La Declaración ═════════
  sareth: {
    name: 'Sareth, el Recolector', anim: 'hero@ceniza.idle', attackAnim: 'hero@ceniza.attack', hp: 380, atk: 17, def: 6, posture: 170, ecos: 300, xp: 300, weak: ['luz'], resist: ['sombra'], fieldH: 48, battleScale: 1.6, faceRight: true, unique: true, miniboss: true, role: 'El que libera memoria',
    aura: 'rgba(143,107,184,ALPHA)',
    lore: 'Escribió su propia clase hace mucho, con todo el cuidado del mundo. El Compilador la borró en una línea. Desde entonces cree que lo único honesto es liberar la memoria antes de que alguien la borre por ti.',
    moves: [
      { id: 'tajo_s', name: 'Tajo de ceniza', dmg: 15, kind: 'normal', w: 3 },
      { id: 'doble_s', name: 'Doble referencia', dmg: 8, kind: 'double', w: 2 },
      { id: 'barrido_s', name: 'Barrido del Recolector', dmg: 16, kind: 'barrido', w: 2 },
      { id: 'igual_no_mismo', name: '¿Igual o el mismo?', dmg: 22, kind: 'reaction', w: 2 },
      { id: 'recolectar', name: 'Recolecta', kind: 'charge', w: 1, next: 'unset' },
      { id: 'unset', name: 'unset($vey)', dmg: 32, kind: 'letal', w: 0 },
    ],
  },
  compilador: {
    name: 'El Compilador Silencioso', anim: 'en.ghost.idle', attackAnim: 'en.ghost.shriek', hp: 760, atk: 18, def: 6, posture: 240, ecos: 1000, xp: 800, weak: [], resist: [], fly: true, fieldH: 76, battleScale: 2.4, unique: true, boss: true, role: 'El autor que dejó de escribir',
    aura: 'rgba(240,230,200,ALPHA)',
    lore: 'El primer autor del Códice. Un día dejó de escribir y empezó solo a corregir: borrar lo que sobraba, retirar lo que no tenía clase. Hace siglos que no dice una palabra. Firma C. S.',
    moves: [
      { id: 'tachon', name: 'Tachón', dmg: 16, kind: 'normal', w: 3 },
      { id: 'margen', name: 'Corrección al margen', dmg: 15, kind: 'barrido', w: 2 },
      { id: 'lectura', name: 'Lectura en silencio', dmg: 24, kind: 'reaction', w: 2 },
      { id: 'errata_c', name: 'Fe de erratas', dmg: 12, kind: 'corrupt', w: 1 },
      { id: 'silenciar', name: 'Prepara el silencio', kind: 'charge', w: 0, next: 'retirar' },
      { id: 'retirar', name: 'Retirar del programa', dmg: 30, kind: 'reaction', w: 0 },
    ],
  },
  // ── Zonas opcionales (Cripta, Claro Hundido, Armería Sellada) ──
  archivero: {
    name: 'El Último Archivero', anim: 'hero@monje.idle', attackAnim: 'hero@monje.attack', hp: 230, atk: 13, def: 4, posture: 120, ecos: 170, xp: 150,
    weak: ['fuego', 'luz'], resist: ['sombra'], fieldH: 54, battleScale: 1.45, unique: true, miniboss: true, role: 'Guardián del catálogo',
    tint: 'rgba(120,200,190,1)', tintA: 0.22, aura: 'rgba(127,214,232,ALPHA)',
    lore: 'Se quedó en la Cripta cuando los Escribas se fueron, para que el catálogo no se desordenara. Lleva cuatrocientos años poniendo cada libro en su sitio. Cada intruso es un libro mal colocado.',
    moves: [
      { id: 'tomo', name: 'Golpe de tomo', dmg: 12, kind: 'normal', w: 3 },
      { id: 'catalogar', name: 'Catalogar', dmg: 18, kind: 'reaction', w: 2 },
      { id: 'estanteria', name: 'Derrumbe de estantería', dmg: 14, kind: 'barrido', w: 1 },
      { id: 'silencio', name: '¡Silencio en la sala!', kind: 'charge', w: 1, next: 'grito' },
      { id: 'grito', name: 'Grito de sala', dmg: 22, kind: 'letal', w: 0 },
      { id: 'lectores', name: 'Llama a los lectores', kind: 'summon', w: 1, summon: 'espectroMenor' },
    ],
  },
  madre_musgo: {
    name: 'La Madre del Musgo', anim: 'en.thing', hp: 270, atk: 13, def: 3, posture: 130, ecos: 180, xp: 160,
    weak: ['fuego', 'rayo'], resist: ['veneno'], fieldH: 70, fieldScale: 1.6, battleScale: 2.2, wet: true, unique: true, miniboss: true, role: 'Lo que el bosque no terminó',
    aura: 'rgba(120,200,90,ALPHA)',
    lore: 'Todos los engendros del Bosque salen de ella. El bosque intentó escribir un animal mil veces y la dejó a ella para seguir intentándolo. Mientras no arda, se cura.',
    moves: [
      { id: 'latigazo', name: 'Latigazo de raíz', dmg: 12, kind: 'barrido', w: 2 },
      { id: 'savia', name: 'Pregunta de savia', dmg: 16, kind: 'reaction', w: 2 },
      { id: 'esporas_m', name: 'Esporas madre', dmg: 8, kind: 'corrupt', w: 1 },
      { id: 'abrazo_m', name: 'Abrazo del musgo', dmg: 20, kind: 'letal', w: 1, el: 'veneno' },
      { id: 'brote', name: 'Brota', kind: 'summon', w: 1, summon: 'arana' },
    ],
  },
  armadura_vacia: {
    name: 'Armadura Vacía', anim: 'en.skeleton', hp: 95, atk: 14, def: 8, posture: 70, ecos: 60, xp: 60,
    weak: ['rayo', 'hielo'], resist: ['fisico'], fieldH: 52, defensive: true, role: 'Élite',
    tint: 'rgba(160,170,195,1)', tintA: 0.5,
    lore: 'Armaduras que los Registradores dejaron montando guardia. Dentro no hay nadie: el acero apenas siente las espadas. El rayo y la escarcha, sí.',
    moves: [
      { id: 'tajo_v', name: 'Tajo hueco', dmg: 14, kind: 'normal', w: 3 },
      { id: 'guardia_v', name: 'Guardia de acero', kind: 'guard', w: 2 },
      { id: 'carga_v', name: 'Alza el mandoble', kind: 'charge', w: 1, next: 'golpe_v' },
      { id: 'golpe_v', name: 'Mandoble vacío', dmg: 24, kind: 'letal', w: 0 },
    ],
  },
  muneco: {
    name: 'Muñeco de la Forja', anim: 'en.skeleton', hp: 9999, atk: 0, def: 0, posture: 60, ecos: 0, xp: 0, weak: [], resist: [], fieldH: 52, role: 'Banco de pruebas', dummy: true,
    lore: 'Un centinela vacío que los Escribas usaban para probar leyes nuevas.',
    moves: [{ id: 'nada', name: 'Espera', kind: 'guard', w: 1 }],
  },
};
