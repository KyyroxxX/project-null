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
  muneco: {
    name: 'Muñeco de la Forja', anim: 'en.skeleton', hp: 9999, atk: 0, def: 0, posture: 60, ecos: 0, xp: 0, weak: [], resist: [], fieldH: 52, role: 'Banco de pruebas', dummy: true,
    lore: 'Un centinela vacío que los Escribas usaban para probar leyes nuevas.',
    moves: [{ id: 'nada', name: 'Espera', kind: 'guard', w: 1 }],
  },
};
