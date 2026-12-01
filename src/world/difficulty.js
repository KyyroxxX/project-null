// Juramentos de dificultad: no solo multiplican el daño; cambian tiempos, pistas, castigos y la inteligencia enemiga.
export const DIFFICULTIES = {
  peregrino: { name: 'Peregrino', desc: 'Para quien viene a aprender y a escuchar la historia. Más tiempo, pistas generosas, errores sin castigo.', time: 1.8, damage: 0.6, hints: 2, penalty: 0, ai: 0 },
  errante: { name: 'Errante', desc: 'El equilibrio entre aprender y sobrevivir. Patrones completos y recursos limitados.', time: 1.2, damage: 1, hints: 1, penalty: 1, ai: 1 },
  veterano: { name: 'Veterano', desc: 'Menos tiempo, menos pistas. Los enemigos leen tus hábitos.', time: 0.9, damage: 1.3, hints: 1, penalty: 1.5, ai: 2 },
  pesadilla: { name: 'Pesadilla', desc: 'Ventanas implacables, código complejo y ninguna pista gratis. El Códice no perdona.', time: 0.65, damage: 1.6, hints: 0, penalty: 2, ai: 3 },
  personalizado: { name: 'Personalizado', desc: 'Ajusta cada ley a tu medida.', custom: true, ai: 1 },
};

export function diff(G) {
  const s = G.settings;
  const d = DIFFICULTIES[s.difficulty] || DIFFICULTIES.errante;
  if (d.custom) return { ...d, ...s.custom };
  return d;
}
