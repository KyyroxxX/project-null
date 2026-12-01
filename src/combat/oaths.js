// Juramentos: arquetipos que cambian cómo se juega, no solo los números.
export const OATHS = {
  compilador: {
    name: 'Compilador', motto: 'Transforma el código en poder puro.',
    desc: 'Tus técnicas escritas golpean un 30% más fuerte, pero las ventanas de reacción son un 15% más cortas. Empiezas con la técnica Chispa.',
    mods: { codeDmg: 0.3, time: -0.15 }, tech: 'chispa', techName: 'Chispa',
  },
  centinela: {
    name: 'Centinela', motto: 'Analiza, bloquea, neutraliza.',
    desc: 'Las ventanas de reacción duran un 30% más y tu Guardia devuelve parte del golpe. Empiezas con la técnica Égida.',
    mods: { time: 0.3, guardCounter: 0.5, def: 2 }, tech: 'egida', techName: 'Égida',
  },
  oraculo: {
    name: 'Oráculo', motto: 'Anticipa patrones y posibilidades.',
    desc: 'Ves dos intenciones enemigas por adelantado, Analizar no gasta turno y las pistas cuestan la mitad. Empiezas con la técnica Revelar.',
    mods: { foresight: 2, freeAnalyze: true, hintCost: 0.5 }, tech: 'revelar', techName: 'Revelar',
  },
};
