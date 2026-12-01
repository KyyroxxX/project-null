// Técnicas conocidas. Mismo formato que las forjadas: { base, elements, hits, targets, cost } → un único motor las ejecuta.
// Mientras no está inscrita, una técnica hay que escribirla (su invocación PHP) a tiempo; tras 3 invocaciones perfectas, se inscribe.
export const INSCRIBE_AT = 3;

export const TECHNIQUES = {
  luz: { name: 'Luz', sig: 'luz($objetivo)', example: 'luz(0);', base: 'proyectil', elements: ['luz'], hits: 1, targets: 'one', cost: 3, desc: 'Un destello de oro. Revela debilidades y los espectros lo odian.', grants: 'luz' },
  chispa: { name: 'Chispa', sig: 'chispa($objetivo)', example: 'chispa(0);', base: 'proyectil', elements: ['fuego'], hits: 1, targets: 'one', cost: 3, desc: 'Fuego que deja Quemadura. Sobre la escarcha, provoca Vapor.', grants: 'fuego' },
  escarcha: { name: 'Escarcha', sig: 'escarcha($objetivo)', example: 'escarcha(0);', base: 'proyectil', elements: ['hielo'], hits: 1, targets: 'one', cost: 3, desc: 'Deja Escarcha. Tres cargas congelan; un golpe pesado fractura.', grants: 'hielo' },
  centella: { name: 'Centella', sig: 'centella($objetivo)', example: 'centella(0);', base: 'proyectil', elements: ['rayo'], hits: 1, targets: 'one', cost: 3, desc: 'Deja Carga. Tres cargas descargan sobre los demás; los húmedos lo propagan.', grants: 'rayo' },
  umbra: { name: 'Umbra', sig: 'umbra($objetivo)', example: 'umbra(0);', base: 'estocada', elements: ['sombra'], hits: 1, targets: 'one', cost: 3, desc: 'Deja Marca. Sobre un aturdido, ejecuta.', grants: 'sombra' },
  eco: { name: 'Eco', sig: 'eco($texto)', example: 'eco("fin");', base: 'proyectil', elements: [], hits: 1, targets: 'all', cost: 3, word: true, desc: 'Una palabra que golpea a todos. Cuanto más larga, más fuerte (máx. 12 letras).' },
  egida: { name: 'Égida', sig: 'egida($fuerza)', example: 'egida(12);', base: 'guardia', elements: [], hits: 1, targets: 'self', cost: 4, desc: 'Un escudo que absorbe daño.' },
  revelar: { name: 'Revelar', sig: 'revelar($objetivo)', example: 'revelar(0);', base: 'proyectil', elements: ['luz'], hits: 1, targets: 'one', cost: 2, reveal: true, desc: 'Lee al enemigo: debilidades, resistencias y sus dos próximas intenciones.' },
  // técnicas de los Juramentos
  ruptura: { name: 'Ruptura', sig: 'ruptura($objetivo)', example: 'ruptura(0);', base: 'estocada', elements: [], hits: 1, targets: 'one', cost: 3, status: 'ruptura', desc: 'Estocada que rompe la defensa: el objetivo recibe más daño.' },
};

// Elementos y bases de forja que concede cada técnica o hito
export function syncUnlocks(S) {
  S.elements = S.elements || [];
  for (const t of S.techniques) { const g = TECHNIQUES[t]?.grants; if (g && !S.elements.includes(g)) S.elements.push(g); }
  S.forgeBases = S.forgeBases || ['tajo', 'proyectil'];
  if (S.techniques.includes('egida') && !S.forgeBases.includes('guardia')) S.forgeBases.push('guardia');
  if ((S.techniques.includes('ruptura') || S.techniques.includes('umbra')) && !S.forgeBases.includes('estocada')) S.forgeBases.push('estocada');
  if ((S.flags.copista_down || S.inventory.espadon_campana) && !S.forgeBases.includes('golpe_pesado')) S.forgeBases.push('golpe_pesado');
}

// API del modo Escribir: lo que un programa puede hacer en combate (cada llamada se convierte en un evento seguro)
export function combatApi(battle) {
  const ev = { push: (x) => battle.pendingEvents.push(x) };
  const S = battle.G.state;
  const idx = (args) => { const i = Number(args[0] ?? 0); return Number.isFinite(i) ? Math.trunc(i) : 0; };
  const api = {
    atacar: { min: 0, max: 1, doc: 'golpe con el arma (2 foco)', fn: (a) => { ev.push({ type: 'tech', def: { name: 'Golpe escrito', base: 'tajo', elements: battle.weapon.element ? [battle.weapon.element] : [], hits: 1, targets: 'one', cost: 2 }, target: idx(a) }); return true; } },
    curar: { min: 1, max: 1, doc: 'restaura vida (1 foco por cada 2)', fn: (a) => { const n = Math.max(0, Math.min(40, Math.trunc(Number(a[0]) || 0))); ev.push({ type: 'heal', amount: n, cost: Math.ceil(n / 2) }); return n; } },
    analizar: { min: 0, max: 1, doc: 'devuelve el registro de un enemigo', fn: (a) => { const e = battle.alive()[idx(a)]; return e ? { nombre: e.def.name, vida: e.hp, postura: Math.round(e.posture), estados: Object.keys(e.status), debilidad: battle.knownWeak(e) } : null; } },
  };
  for (const t of S.techniques) {
    const T = TECHNIQUES[t]; if (!T) continue;
    api[t] = { min: 0, max: 1, doc: `${T.name} (${T.cost} foco)`, fn: (a) => { ev.push({ type: 'tech', def: { ...T, id: t }, target: T.targets === 'all' ? 'all' : idx(a), word: T.word ? String(a[0] ?? '') : null, shield: t === 'egida' ? Math.max(0, Math.min(20, Math.trunc(Number(a[0]) || 0))) : null }); return true; } };
  }
  for (const f of S.forged || []) {
    const fn = f.cls.toLowerCase();
    api[fn] = { min: 0, max: 1, doc: `${f.name} (forjada, ${f.cost} foco)`, fn: (a) => { ev.push({ type: 'tech', def: f, target: f.targets === 'all' ? 'all' : idx(a) }); return true; } };
  }
  return api;
}
