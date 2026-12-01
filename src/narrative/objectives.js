// Objetivo visible: la primera condición que se cumple en orden. El jugador nunca se pregunta qué hacer.
const F = (k) => (S) => !S.flags[k];
const TR = (S) => S.mode === 'trial1';
const has = (S, id) => (S.trial?.sellos || []).includes(id);
const Y = (S, i) => !!S.flags['yunque_' + i];
export const OBJECTIVES = [
  // ── Desafío I · El Hemiciclo de las Formas ──
  { when: (S) => TR(S) && !S.flags.miguel_intro, text: 'Habla con Miguel' },
  { when: (S) => TR(S) && !has(S, 'galeria'), text: 'Galería de los Ecos: placa, puerta, espejo y altar de los tipos' },
  { when: (S) => TR(S) && !has(S, 'matrices'), text: 'Las Matrices: establo, jaulas, estandarte y el Índice Desbordado' },
  { when: (S) => TR(S) && !has(S, 'claustro'), text: 'El Claustro: veredicto, calendario, runa y el Centinela del Caso' },
  { when: (S) => TR(S) && !has(S, 'forja'), text: 'La Forja: los cuatro yunques y la Montura sin Jinete' },
  { when: (S) => TR(S) && !has(S, 'registro'), text: 'El Registro: yunques 5 y 6' },
  { when: (S) => TR(S) && !Y(S, 6), text: 'Cruza la Gran Puerta del Atrio: la ampliación te espera' },
  { when: (S) => TR(S) && !S.flags.t_boss, text: 'Derrota al Tribunal de las Formas' },
  { when: (S) => TR(S) && !S.flags.trial1_done, text: 'Recoge el sexto sello' },
  { when: (S) => TR(S), text: 'Practica en la pizarra del Atrio: haz un simulacro' },
  { when: F('ordo_met'), text: '' },
  { when: F('archive_echo'), text: 'Haz hablar a la Puerta Muda' },
  { when: F('archive_bridge'), text: 'Reconstruye el Puente de los Valores' },
  { when: F('archive_ghost'), text: 'Atraviesa la Sala de Lectura' },
  { when: F('oath'), text: 'Descansa en el farol y presta tu Juramento' },
  { when: F('archive_scale'), text: 'Equilibra la Balanza del Umbral' },
  { when: F('town_arrived'), text: 'Sal del Archivo Hundido' },
  { when: F('met_maren'), text: 'Busca refugio en Vigilia' },
  { when: F('met_tobin'), text: 'Pregunta por el Registro en Vigilia' },
  { when: F('forest_shrine'), text: 'Cruza el Bosque de las Raíces' },
  { when: F('copista_down'), text: 'Entra en la Fortaleza del Umbral' },
  { when: F('ch1_done'), text: 'Enfréntate a lo que espera en el Umbral' },
  // ── Capítulo II · El Bucle de Vigilia ──
  { when: F('ch2_arrived'), text: 'Vuelve a Vigilia' },
  { when: F('torre_in'), text: 'Entra en la Torre del Reloj' },
  { when: F('torre_pendulo'), text: 'Pon en marcha el péndulo pequeño' },
  { when: F('torre_engranajes'), text: 'Ayuda a la relojera con el tambor' },
  { when: F('torre_campanadas'), text: 'Haz sonar las campanas' },
  { when: F('pendulo_down'), text: 'Detén el Péndulo Roto' },
  { when: F('bucle_in'), text: 'Cruza la esfera del reloj' },
  { when: F('bucle_rutinas'), text: 'Lee el tablón de rutinas' },
  { when: F('bucle_roto'), text: 'Reescribe el bucle en la esfera' },
  { when: F('hora_down'), text: 'Derrota a la Hora Detenida' },
  // ── Capítulo III · Las Salinas Mudas ──
  { when: F('sal_in'), text: 'Toma el camino del norte, junto al cartel de Vigilia' },
  { when: F('sal_mensaje'), text: 'Entiende lo que escribe el pregonero' },
  { when: F('sal_lapida'), text: 'Ordena los nombres de las lápidas' },
  { when: F('sal_pregon'), text: 'Lee el último pregón' },
  { when: F('loba_down'), text: 'Vence a la Loba Blanca' },
  { when: F('cap_in'), text: 'Entra en la Capilla de Sal' },
  { when: F('cap_ofrendas'), text: 'Abre el cepillo de ofrendas' },
  { when: F('cap_voces'), text: 'Lee el registro de voces' },
  { when: F('cap_atril'), text: 'Escribe en el atril de la Santa' },
  { when: F('santa_down'), text: 'Derrota a la Santa de Sal' },
  { when: () => true, text: 'Fin del Capítulo III' },
];
