// Maestría: registra cómo resuelve el jugador cada concepto y decide qué necesita practicar.
// Puntuación 0–100 con media exponencial: los aciertos rápidos y sin pistas pesan más; los fallos bajan.

export function rec(S, concept) {
  if (!S.mastery[concept]) S.mastery[concept] = { score: 0, attempts: 0, correct: 0, hints: 0, fails: 0, best: null, avgTime: null, errors: {}, last: 0, seen: 0 };
  return S.mastery[concept];
}

// result: { ok, time, hintsUsed, errorCode, expectedTime }
export function record(S, concepts, result) {
  const changes = [];
  for (const c of [].concat(concepts)) {
    const m = rec(S, c);
    const before = m.score;
    m.attempts++; m.last = Date.now(); m.seen++;
    if (result.hintsUsed) m.hints += result.hintsUsed;
    if (result.errorCode) m.errors[result.errorCode] = (m.errors[result.errorCode] || 0) + 1;
    let target;
    if (result.ok) {
      m.correct++;
      const exp = result.expectedTime || 30;
      const speed = result.time ? Math.max(0, Math.min(1, (exp * 1.6 - result.time) / exp)) : 0.5;
      target = 70 + 30 * speed - Math.min(40, (result.hintsUsed || 0) * 14);
      if (result.time) { m.best = m.best === null ? result.time : Math.min(m.best, result.time); m.avgTime = m.avgTime === null ? result.time : m.avgTime * 0.7 + result.time * 0.3; }
    } else { m.fails++; target = Math.max(0, m.score - 25); }
    const k = m.attempts < 3 ? 0.5 : 0.3;
    m.score = Math.round(Math.max(0, Math.min(100, m.score + (target - m.score) * k)));
    changes.push({ concept: c, before, after: m.score });
  }
  return changes;
}

export const level = (score) => score >= 85 ? 'Dominado' : score >= 60 ? 'Firme' : score >= 30 ? 'En práctica' : 'Nuevo';

// Elige el concepto a practicar entre los conocidos: más peso a los débiles y a los que hace tiempo que no se ven.
export function pickConcept(S, known, rng = Math.random) {
  if (!known.length) return null;
  const now = Date.now();
  const weights = known.map(c => {
    const m = S.mastery[c];
    if (!m) return 3;
    const weak = (100 - m.score) / 100;
    const stale = Math.min(1, (now - m.last) / (1000 * 60 * 10));
    return 0.3 + weak * 2.2 + stale * 0.8;
  });
  let r = rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < known.length; i++) { r -= weights[i]; if (r <= 0) return known[i]; }
  return known[known.length - 1];
}

export function weakest(S, known, n = 3) {
  return known.map(c => [c, S.mastery[c]?.score ?? 0]).sort((a, b) => a[1] - b[1]).slice(0, n);
}
