// Elementos, estados y reacciones. Funciones puras sobre combatientes: { hp, max, posture, postureMax, status: {} }.
// Devuelven "efectos" que la escena convierte en números, VFX y sonido.

export const ELEMENTS = {
  fisico: { name: 'Físico', color: '#e8e0cc', icon: 'sword' },
  fuego: { name: 'Fuego', color: '#ff8a4c', icon: 'flame', status: 'quemadura' },
  hielo: { name: 'Hielo', color: '#9fe3ff', icon: 'aura', status: 'escarcha' },
  rayo: { name: 'Rayo', color: '#f3e66b', icon: 'lightning', status: 'carga' },
  veneno: { name: 'Veneno', color: '#9be06b', icon: 'vial', status: 'toxina' },
  sombra: { name: 'Sombra', color: '#a585d6', icon: 'hood', status: 'marca' },
  luz: { name: 'Luz', color: '#ffe9a8', icon: 'sparkles', status: 'revelacion' },
  null: { name: 'NULL', color: '#8f6bb8', icon: 'vortex', status: 'corrupcion' },
};

// Estados: máximo de cargas, duración por defecto e icono
export const STATUSES = {
  quemadura: { name: 'Quemadura', max: 3, dur: 3, icon: 'flame', color: '#ff8a4c', desc: 'Daño al inicio de cada turno.' },
  escarcha: { name: 'Escarcha', max: 3, dur: 3, icon: 'aura', color: '#9fe3ff', desc: 'A 3 cargas, se congela.' },
  congelado: { name: 'Congelado', max: 1, dur: 1, icon: 'aura', color: '#d8f5ff', desc: 'Pierde el turno. Un golpe pesado lo fractura.' },
  carga: { name: 'Carga', max: 3, dur: 3, icon: 'lightning', color: '#f3e66b', desc: 'A 3 cargas, descarga sobre los demás.' },
  toxina: { name: 'Toxina', max: 5, dur: 4, icon: 'vial', color: '#9be06b', desc: 'Daño creciente que se acumula.' },
  marca: { name: 'Marca', max: 1, dur: 2, icon: 'hood', color: '#a585d6', desc: 'El siguiente golpe ligero es crítico.' },
  revelacion: { name: 'Revelación', max: 1, dur: 2, icon: 'eye', color: '#ffe9a8', desc: 'Debilidades a la vista.' },
  aturdido: { name: 'Aturdido', max: 1, dur: 1, icon: 'brain', color: '#e8e0cc', desc: 'Pierde el turno.' },
  quiebre: { name: 'Quiebre', max: 1, dur: 1, icon: 'skull', color: '#f0d898', desc: 'Postura rota: recibe remates críticos.' },
  humedo: { name: 'Húmedo', max: 1, dur: 99, icon: 'vial', color: '#6fa8d6', desc: 'El rayo se propaga a todos.' },
  corrupcion: { name: 'Corrupción', max: 1, dur: 2, icon: 'vortex', color: '#8f6bb8', desc: 'Tu código llega alterado.' },
  ruptura: { name: 'Ruptura', max: 1, dur: 2, icon: 'shield', color: '#e0675a', desc: 'Defensa rota: recibe más daño.' },
};

export const REACTIONS = {
  vapor: { name: 'Vapor', color: '#ffd2a8', desc: 'Fuego sobre escarcha: estalla y aturde.' },
  fractura: { name: 'Fractura', color: '#d8f5ff', desc: 'Golpe pesado sobre congelado: daño enorme.' },
  miasma: { name: 'Miasma eléctrica', color: '#c4f06b', desc: 'Rayo sobre toxina: la toxina se propaga.' },
  combustion: { name: 'Combustión', color: '#ffb36b', desc: 'Fuego sobre toxina: la detona.' },
  choque: { name: 'Choque térmico', color: '#bfe8ff', desc: 'Hielo sobre quemadura: rompe la postura.' },
  ejecucion: { name: 'Ejecución', color: '#a585d6', desc: 'Sombra sobre aturdido: crítico doble.' },
  descarga: { name: 'Descarga', color: '#f3e66b', desc: 'Tres cargas: el rayo salta a los demás.' },
};

export const has = (t, s) => (t.status[s]?.n || 0) > 0;
export function addStatus(t, s, n = 1, dur) {
  const def = STATUSES[s]; if (!def) return 0;
  const cur = t.status[s] || { n: 0, d: 0 };
  cur.n = Math.min(def.max, cur.n + n);
  cur.d = Math.max(cur.d, dur ?? def.dur);
  t.status[s] = cur;
  return cur.n;
}
export function clearStatus(t, s) { delete t.status[s]; }
export function statusList(t) { return Object.entries(t.status).filter(([, v]) => v.n > 0).map(([k, v]) => ({ id: k, n: v.n, ...STATUSES[k] })); }

/**
 * Aplica un elemento a un objetivo tras un impacto. Resuelve reacciones antes de dejar el estado.
 * ctx: { heavy, stacks, allEnemies, detonate }  →  devuelve [{type:'reaction'|'status'|'spread', ...}]
 */
export function applyElement(t, el, ctx = {}) {
  const out = [];
  if (!el || el === 'fisico') {
    if (ctx.heavy && has(t, 'congelado')) { clearStatus(t, 'congelado'); clearStatus(t, 'escarcha'); out.push({ type: 'reaction', id: 'fractura', target: t, dmgMul: 2.4, posture: 40 }); }
    return out;
  }
  // reacciones primero
  if (el === 'fuego' && (has(t, 'escarcha') || has(t, 'congelado'))) {
    const n = (t.status.escarcha?.n || 0) + (has(t, 'congelado') ? 3 : 0);
    clearStatus(t, 'escarcha'); clearStatus(t, 'congelado');
    addStatus(t, 'aturdido', 1, 1);
    out.push({ type: 'reaction', id: 'vapor', target: t, flat: 6 + n * 5 });
    return out;
  }
  if (el === 'fuego' && has(t, 'toxina')) {
    const n = t.status.toxina.n; clearStatus(t, 'toxina');
    out.push({ type: 'reaction', id: 'combustion', target: t, flat: n * 7 });
    return out;
  }
  if (el === 'hielo' && has(t, 'quemadura')) {
    clearStatus(t, 'quemadura');
    out.push({ type: 'reaction', id: 'choque', target: t, posture: 999 });
    return out;
  }
  if (el === 'rayo' && has(t, 'toxina') && ctx.allEnemies) {
    const n = t.status.toxina.n;
    for (const o of ctx.allEnemies) if (o !== t && o.hp > 0) addStatus(o, 'toxina', n);
    out.push({ type: 'reaction', id: 'miasma', target: t, spread: true });
  }
  if (el === 'sombra' && has(t, 'aturdido')) {
    out.push({ type: 'reaction', id: 'ejecucion', target: t, dmgMul: 2 });
  }
  if (ctx.detonate) return out;
  // estado propio del elemento
  const s = ELEMENTS[el].status;
  if (s) {
    const n = addStatus(t, s, ctx.stacks || 1);
    out.push({ type: 'status', id: s, n, target: t });
    if (s === 'escarcha' && n >= 3) { clearStatus(t, 'escarcha'); addStatus(t, 'congelado', 1, 1); out.push({ type: 'status', id: 'congelado', n: 1, target: t }); }
    if (s === 'carga' && n >= 3 && ctx.allEnemies) {
      clearStatus(t, 'carga');
      const others = ctx.allEnemies.filter(o => o !== t && o.hp > 0);
      out.push({ type: 'reaction', id: 'descarga', target: t, chain: others, flat: 8 });
    }
    if (s === 'carga' && has(t, 'humedo') && ctx.allEnemies) {
      out.push({ type: 'reaction', id: 'descarga', target: t, chain: ctx.allEnemies.filter(o => o !== t && o.hp > 0), flat: 5 });
    }
  }
  return out;
}

// Efectos al inicio del turno del afectado: daño de estados y paso del tiempo
export function tickStatuses(t) {
  const out = [];
  if (has(t, 'quemadura')) out.push({ type: 'dot', id: 'quemadura', dmg: 3 * t.status.quemadura.n });
  if (has(t, 'toxina')) out.push({ type: 'dot', id: 'toxina', dmg: 2 + 2 * t.status.toxina.n });
  for (const k of Object.keys(t.status)) {
    const s = t.status[k];
    s.d -= 1;
    if (s.d <= 0) delete t.status[k];
  }
  return out;
}
export const skipsTurn = (t) => has(t, 'congelado') || has(t, 'aturdido') || has(t, 'quiebre');
