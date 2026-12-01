// Objetos y equipo. Cada pieza cambia algo concreto de la forma de jugar.
export const ITEMS = {
  tonico: { name: 'Tónico de Ámbar', kind: 'use', desc: 'Restaura 30 de vida. Sabe a miel quemada.', heal: 30 },
  eter: { name: 'Tinta Viva', kind: 'use', desc: 'Restaura 15 de foco. Todavía se mueve en el frasco.', foco: 15 },
  pluma_rota: { name: 'Pluma rota', kind: 'key', desc: 'De la mesa de una copista. Tiene restos de tinta que no se seca.' },
  llave_nave: { name: 'Llave de la Nave', kind: 'key', desc: 'Abre la puerta norte del Archivo. Está fría como si nunca la hubiera tocado nadie.' },
  llave_relojero: { name: 'Llave de Relojero', kind: 'key', desc: '«Para quien sepa terminar las cosas. — I. y T.» Aún huele a aceite de engranaje.' },
  campanilla: { name: 'Campanilla de Maren', kind: 'key', desc: 'La hija de Maren la llevaba en la muñeca. Nadie recuerda su nombre.' },
};

export const EQUIPMENT = {
  hoja_ceniza: { slot: 'weapon', name: 'Hoja de Ceniza', desc: 'Una espada sin filo de origen. Corta lo suficiente.', atk: 0 },
  hoja_copista: { slot: 'weapon', name: 'Cálamo del Copista', desc: 'Las técnicas escritas cuestan 1 de foco menos.', atk: 2, focoCost: -1 },
  hoja_umbral: { slot: 'weapon', name: 'Filo del Umbral', desc: 'Golpear una debilidad inflige un 25% más.', atk: 5, weakBonus: 0.25 },
  reliquia_reloj: { slot: 'relic', name: 'Reloj de Arena Hueco', desc: 'Las ventanas de reacción duran un 20% más.', time: 0.2 },
  reliquia_ojo: { slot: 'relic', name: 'Ojo de Ordo', desc: 'Analizar no consume el turno.', freeAnalyze: true },
  sello_hierro: { slot: 'seal', name: 'Sello de Hierro', desc: '+3 de defensa. Pesa como una promesa.', def: 3 },
  // Desafío I
  daga_raiz: { slot: 'weapon', name: 'Daga de Raíz', desc: 'Familia Daga: cadenas de 5 golpes rápidos que envenenan. Apenas rompe posturas.', atk: 1 },
  espadon_campana: { slot: 'weapon', name: 'Espadón de la Campana', desc: 'Familia Espadón: dos golpes por cadena que rompen cualquier postura y fracturan lo congelado.', atk: 4 },
  sello_examinador: { slot: 'seal', name: 'Sello del Examinador', desc: 'Las ventanas de código duran un 15% más y cada ejecución perfecta restaura 2 de foco.', time: 0.15, perfectFoco: 2, def: 1 },
  contrapeso: { slot: 'seal', name: 'Contrapeso del Péndulo', desc: '+2 de defensa; cada esquiva o parada perfecta restaura 1 de foco.', def: 2, perfectFoco: 1 },
  pizarra_sal: { slot: 'relic', name: 'Pizarra de Sal', desc: 'La pizarra de la Loba Blanca. Las ventanas de código duran un 15% más.', time: 0.15 },
  sello_moldeador: { slot: 'seal', name: 'Sello del Moldeador', desc: 'El sello de Darío. +1 de defensa, las ventanas de código duran un 10% más y cada esquiva o parada perfecta restaura 1 de foco.', def: 1, time: 0.1, perfectFoco: 1 },
  memoria_sareth: { slot: 'relic', name: 'Memoria de Sareth', desc: 'Lo único que Sareth guardó de su primera clase. Las pistas en combate no cuestan foco y las ventanas de código duran un 15% más.', hintFree: true, time: 0.15 },
  reliquia_apuntes: { slot: 'relic', name: 'Apuntes de Ida', desc: 'Las pistas en combate no cuestan foco y las ventanas duran un 10% más.', hintFree: true, time: 0.1 },
  sello_eco: { slot: 'seal', name: 'Sello del Eco', desc: 'Cada ejecución perfecta restaura 3 de foco.', perfectFoco: 3 },
};
