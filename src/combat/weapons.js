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
};

// Armas concretas (equipables) → familia, ataque y afinidad elemental innata
export const WEAPONS = {
  hoja_ceniza: { family: 'espada', atk: 0 },
  hoja_copista: { family: 'espada', atk: 2, focoCost: -1 },
  hoja_umbral: { family: 'espada', atk: 5, weakBonus: 0.25 },
  daga_raiz: { family: 'daga', atk: 1, element: 'veneno' },
  espadon_campana: { family: 'espadon', atk: 4 },
};

export function weaponOf(S) {
  const id = S.equipment.weapon || 'hoja_ceniza';
  const w = WEAPONS[id] || WEAPONS.hoja_ceniza;
  return { id, ...w, fam: FAMILIES[w.family] };
}

export function findFinisher(fam, seq) {
  return fam.finishers.find(f => f.seq === seq) || null;
}
