// Objetos y equipo. Cada pieza cambia algo concreto de la forma de jugar.
export const ITEMS = {
  tonico: { name: 'Tónico de Ámbar', kind: 'use', desc: 'Restaura 30 de vida. Sabe a miel quemada.', heal: 30 },
  eter: { name: 'Tinta Viva', kind: 'use', desc: 'Restaura 15 de foco. Todavía se mueve en el frasco.', foco: 15 },
  pluma_rota: { name: 'Pluma rota', kind: 'key', desc: 'De la mesa de una copista. Tiene restos de tinta que no se seca.' },
  llave_nave: { name: 'Llave de la Nave', kind: 'key', desc: 'Abre la puerta norte del Archivo. Está fría como si nunca la hubiera tocado nadie.' },
  llave_relojero: { name: 'Llave de Relojero', kind: 'key', desc: '«Para quien sepa terminar las cosas. — I. y T.» Aún huele a aceite de engranaje.' },
  llave_armeria: { name: 'Llave de la Armería', kind: 'key', desc: 'Hierro negro, etiqueta de los Registradores: «Armería · Fortaleza del Umbral». Pesa más de lo que debería.' },
  campanilla: { name: 'Campanilla de Maren', kind: 'key', desc: 'La hija de Maren la llevaba en la muñeca. Nadie recuerda su nombre.' },
};

// El equipo (diez ranuras, rarezas, conjuntos y efectos) vive en gear.js
export { EQUIPMENT } from './gear.js';

