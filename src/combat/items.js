// Objetos y equipo. Cada pieza cambia algo concreto de la forma de jugar.
export const ITEMS = {
  tonico: { name: 'Tónico de Ámbar', kind: 'use', desc: 'Restaura 30 de vida. Sabe a miel quemada.', heal: 30 },
  eter: { name: 'Tinta Viva', kind: 'use', desc: 'Restaura 15 de foco. Todavía se mueve en el frasco.', foco: 15 },
  pluma_rota: { name: 'Pluma rota', kind: 'key', desc: 'De la mesa de una copista. Tiene restos de tinta que no se seca.' },
  llave_nave: { name: 'Llave de la Nave', kind: 'key', desc: 'Abre la puerta norte del Archivo. Está fría como si nunca la hubiera tocado nadie.' },
  campanilla: { name: 'Campanilla de Maren', kind: 'key', desc: 'La hija de Maren la llevaba en la muñeca. Nadie recuerda su nombre.' },
};

export const EQUIPMENT = {
  hoja_ceniza: { slot: 'weapon', name: 'Hoja de Ceniza', desc: 'Una espada sin filo de origen. Corta lo suficiente.', atk: 0 },
  hoja_copista: { slot: 'weapon', name: 'Cálamo del Copista', desc: 'Las técnicas escritas cuestan 1 de foco menos.', atk: 2, focoCost: -1 },
  hoja_umbral: { slot: 'weapon', name: 'Filo del Umbral', desc: 'Golpear una debilidad inflige un 25% más.', atk: 5, weakBonus: 0.25 },
  reliquia_reloj: { slot: 'relic', name: 'Reloj de Arena Hueco', desc: 'Las ventanas de reacción duran un 20% más.', time: 0.2 },
  reliquia_ojo: { slot: 'relic', name: 'Ojo de Ordo', desc: 'Analizar no consume el turno.', freeAnalyze: true },
  sello_hierro: { slot: 'seal', name: 'Sello de Hierro', desc: '+3 de defensa. Pesa como una promesa.', def: 3 },
  sello_eco: { slot: 'seal', name: 'Sello del Eco', desc: 'Cada ejecución perfecta restaura 3 de foco.', perfectFoco: 3 },
};
