// Objetivo visible: la primera condición que se cumple en orden. El jugador nunca se pregunta qué hacer.
const F = (k) => (S) => !S.flags[k];
export const OBJECTIVES = [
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
  { when: () => true, text: 'Fin del Capítulo I' },
];
