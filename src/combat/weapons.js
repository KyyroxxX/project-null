import { EQUIPMENT } from './gear.js';
// Familias de armas: cambian el ritmo de la cadena, la ventana de precisión, la postura y los remates.
// La cadena es una secuencia de golpes L (ligero, J) y P (pesado, K) que el jugador decide en tiempo real.
export const FAMILIES = {
  espada: {
    name: 'Espada', icon: 'sword', maxChain: 3, cue: 0.55, light: 0.55, heavy: 0.9, postureL: 8, postureH: 18,
    trail: { width: 3, arc: 1.0, color: '#e8e0cc' }, sfx: 'slash',
    desc: 'Equilibrio entre daño, ritmo y postura.',
    finishers: [
      { seq: 'LLP', name: 'Tajo del Umbral', mul: 1.5, posture: 20, desc: 'Ligero, ligero, pesado: el último golpe abre una grieta.' },
      { seq: 'PLL', name: 'Contrafilo', mul: 1.2, status: 'ruptura', desc: 'Pesado y dos ligeros: rompe la defensa.' },
    ],
  },
  daga: {
    name: 'Daga', icon: 'feather', maxChain: 5, cue: 0.4, light: 0.32, heavy: 0.55, postureL: 3, postureH: 8, stacksPerHit: 2,
    trail: { width: 1.5, arc: 0.6, color: '#d6d0ff' }, sfx: 'slash',
    desc: 'Golpes rapidísimos. Acumula estados como nadie, pero apenas rompe la postura.',
    finishers: [
      { seq: 'LLLLL', name: 'Danza de Mil Cortes', mul: 1.4, status: 'marca', desc: 'Cinco ligeros perfectos: deja marca de sombra.' },
      { seq: 'LLP', name: 'Estocada al Pulmón', mul: 1.3, status: 'aturdido', desc: 'Tras dos fintas, una estocada que deja sin aliento.' },
    ],
  },
  espadon: {
    name: 'Espadón', icon: 'gauntlet', maxChain: 2, cue: 0.75, light: 0.85, heavy: 1.3, postureL: 16, postureH: 34, heavyShatter: true,
    trail: { width: 6, arc: 1.4, color: '#f0d898' }, sfx: 'heavy',
    desc: 'Lento y devastador. Rompe posturas y fractura lo congelado.',
    finishers: [
      { seq: 'PP', name: 'Juicio de Piedra', mul: 1.4, posture: 30, shock: true, desc: 'Dos pesados: onda expansiva que golpea a todos.' },
    ],
  },
  hacha: {
    name: 'Hacha', icon: 'it_hacha_vigilia', maxChain: 3, cue: 0.62, light: 0.7, heavy: 1.15, postureL: 9, postureH: 24,
    guardBreak: true, trail: { width: 5, arc: 1.2, color: '#e8b98a' }, sfx: 'heavy',
    desc: 'Golpes pesados brutales. El pesado rompe la guardia: lo que se cubre, recibe.',
    finishers: [
      { seq: 'PLP', name: 'Tala', mul: 1.55, status: 'ruptura', desc: 'Pesado, ligero, pesado: abre la defensa de cuajo.' },
      { seq: 'LLP', name: 'Leñazo', mul: 1.3, posture: 22, desc: 'Dos tanteos y el golpe de verdad.' },
    ],
  },
  lanza: {
    name: 'Lanza', icon: 'it_lanza_farolero', maxChain: 4, cue: 0.5, light: 0.55, heavy: 0.85, postureL: 6, postureH: 15, firstBonus: 0.3,
    trail: { width: 2, arc: 0.4, color: '#dfe8ff' }, sfx: 'slash',
    desc: 'Alcance: el primer golpe de cada cadena hace un 30% más. Cadenas largas y precisas.',
    finishers: [
      { seq: 'LLLP', name: 'Estocada del Faro', mul: 1.6, pierce: true, desc: 'Tres tanteos y una estocada que atraviesa la guardia.' },
      { seq: 'PL', name: 'Barrido de Asta', mul: 1.1, status: 'aturdido', desc: 'Pesado y un ligero con el asta: aturde.' },
    ],
  },
  baston: {
    name: 'Báculo', icon: 'it_baculo_creciente', maxChain: 3, cue: 0.55, light: 0.45, heavy: 0.7, postureL: 4, postureH: 10, elementalHeavy: true,
    trail: { width: 2, arc: 0.9, color: '#bfe9ff' }, sfx: 'slash',
    desc: 'Poco daño físico, pero cada golpe pesado aplica el elemento del arma dos veces. Es un arma para quien escribe.',
    finishers: [
      { seq: 'LPL', name: 'Glifo', mul: 1.35, status: 'revelacion', desc: 'Ligero, pesado, ligero: traza un glifo que revela debilidades.' },
    ],
  },
};

// Armas concretas: salen del equipo (gear.js). El ataque y los efectos se suman en gearStats.

export function weaponOf(S) {
  const id = EQUIPMENT[S.equipment.weapon]?.slot === 'weapon' ? S.equipment.weapon : 'hoja_ceniza';
  const w = EQUIPMENT[id];
  return { id, family: w.family, element: w.element || null, fam: FAMILIES[w.family] || FAMILIES.espada };
}

export function findFinisher(fam, seq) {
  return fam.finishers.find(f => f.seq === seq) || null;
}
