// EL CASTILLO INFINITO · La Espiral — lógica pura del roguelike (sin DOM: se prueba en Node).
// Cada ascensión tiene una semilla. Cada piso se genera a partir de ella: qué hay en la sala, qué puertas
// se abren después y qué enemigos esperan. La muerte termina la ascensión; solo queda el récord.
import { seeded } from '../learning/challenges.js';

const pick = (rng, a) => a[Math.floor(rng() * a.length)];

// ── Salas ──
export const ROOMS = {
  combate: { name: 'Combate', desc: 'Criaturas del piso. Ecos y experiencia.', color: 'rgba(216,166,87,ALPHA)', fight: true },
  elite: { name: 'Élite', desc: 'Un enemigo endurecido. Si lo vences, eliges una Ley.', color: 'rgba(192,70,63,ALPHA)', fight: true },
  tesoro: { name: 'Tesoro', desc: 'Un cofre olvidado en la escalera.', color: 'rgba(243,213,142,ALPHA)' },
  fuente: { name: 'Fuente', desc: 'Agua quieta. Cura parte de tu vida y todo tu foco.', color: 'rgba(127,214,232,ALPHA)' },
  inscripcion: { name: 'Inscripción', desc: 'Un reto de código. Si lo resuelves, eliges una Ley.', color: 'rgba(165,133,214,ALPHA)' },
  mercader: { name: 'Mercader', desc: 'Alguien vende cosas a cambio de ecos.', color: 'rgba(160,200,120,ALPHA)' },
  guardian: { name: 'Guardián', desc: 'El guardián del tramo. Hay que vencerlo para seguir subiendo.', color: 'rgba(255,90,70,ALPHA)', fight: true },
};

// ── Tramos: cada cinco pisos la Espiral atraviesa un recuerdo del mundo ──
export const BANDS = [
  { id: 'archivo', name: 'El Archivo', src: 'archive', pool: ['espectro', 'espectroMenor', 'arana', 'calavera', 'engendro'], elite: ['calavera', 'engendro', 'necrofago'], guardian: 'copista' },
  { id: 'torre', name: 'La Torre', src: 'torre', pool: ['segundo_perdido', 'campanero', 'sabueso', 'esqueleto'], elite: ['campanero', 'esqueleto'], guardian: 'pendulo' },
  { id: 'salinas', name: 'Las Salinas', src: 'salinas', pool: ['lobo_sal', 'craneo_sal', 'necrofago', 'arana'], elite: ['craneo_sal', 'necrofago'], guardian: 'loba_blanca' },
  { id: 'moldes', name: 'Los Moldes', src: 'moldes', pool: ['instancia', 'indice_roto', 'esqueleto', 'sabueso'], elite: ['instancia', 'campanero'], guardian: 'gato_sin_clase' },
  { id: 'cumbre', name: 'La Cumbre', src: 'camino', pool: ['instancia', 'craneo_sal', 'campanero', 'necrofago', 'lobo_sal'], elite: ['necrofago', 'craneo_sal', 'campanero'], guardian: ['desbordado', 'centinela_caso', 'montura'] },
];
// guardianes cuyo «challenge» no depende del guion de la historia: se pueden reutilizar tal cual
export const SAFE_GUARDIANS = ['copista', 'pendulo', 'loba_blanca', 'gato_sin_clase', 'desbordado', 'centinela_caso', 'montura'];

export const bandOf = (floor) => BANDS[Math.floor((floor - 1) / 5) % BANDS.length];
export const lapOf = (floor) => Math.floor((floor - 1) / 25) + 1;   // vuelta completa a la Espiral
export const isGuardianFloor = (floor) => floor % 5 === 0;

// Escalado: la Espiral no tiene techo.
export function scaleFor(floor, type) {
  const f = floor - 1;
  const hp = (1 + 0.09 * f + 0.003 * f * f) * (type === 'elite' ? 1.55 : 1);
  const dmg = (1 + 0.055 * f) * (type === 'elite' ? 1.15 : 1);
  const reward = (1 + 0.09 * f) * (type === 'elite' ? 1.6 : type === 'guardian' ? 1.2 : 1);
  return { hp: +hp.toFixed(3), dmg: +dmg.toFixed(3), reward: +reward.toFixed(3) };
}

export const rngFor = (run, floor, salt = 0) => seeded((run.seed + floor * 7919 + salt * 104729) >>> 0);

// Enemigos de una sala de combate (determinista por semilla y piso)
export function encounterFor(run, floor, type) {
  const rng = rngFor(run, floor, 1);
  const band = bandOf(floor);
  if (type === 'guardian') return [Array.isArray(band.guardian) ? band.guardian[(lapOf(floor) - 1 + Math.floor(rng() * 3)) % band.guardian.length] : band.guardian];
  if (type === 'elite') return floor >= 12 && rng() < 0.4 ? [pick(rng, band.elite), pick(rng, band.pool)] : [pick(rng, band.elite)];
  let n = 1;
  if (rng() < Math.min(0.75, 0.25 + floor * 0.05)) n++;
  if (floor >= 6 && rng() < Math.min(0.6, 0.15 + floor * 0.025)) n++;
  return Array.from({ length: n }, () => pick(rng, band.pool));
}

// Puertas hacia el piso siguiente
const DOOR_WEIGHTS = [['combate', 4], ['elite', 2, 3], ['inscripcion', 2.2], ['tesoro', 1.1], ['fuente', 1.2, 2], ['mercader', 1, 4]];
export function doorsFor(run, floor) {
  const next = floor + 1;
  if (isGuardianFloor(next)) return ['guardian'];
  const rng = rngFor(run, floor, 2);
  const n = rng() < 0.45 ? 3 : 2;
  const out = [];
  let guard = 0;
  while (out.length < n && guard++ < 50) {
    const opts = DOOR_WEIGHTS.filter(([t, , min]) => !out.includes(t) && next >= (min || 0));
    let r = rng() * opts.reduce((a, o) => a + o[1], 0);
    for (const [t, w] of opts) { r -= w; if (r <= 0) { out.push(t); break; } }
  }
  // siempre hay al menos una pelea: la Espiral no deja descansar dos veces seguidas gratis
  if (!out.some(t => ROOMS[t].fight)) out[0] = 'combate';
  return out;
}

// ── Leyes de la Espiral: mejoras de la ascensión. Se pierden al morir. ──
export const LAWS = {
  filo: { name: 'Ley del Filo', desc: '+3 de ataque.', stack: true, apply: (S) => { S.player.atk += 3; } },
  muralla: { name: 'Ley de la Muralla', desc: '+2 de defensa.', stack: true, apply: (S) => { S.player.def += 2; } },
  savia: { name: 'Ley de la Savia', desc: '+20 de vida máxima (y te cura esos 20).', stack: true, apply: (S) => { S.player.hpMax += 20; S.player.hp = Math.min(S.player.hpMax, S.player.hp + 20); } },
  tinta: { name: 'Ley de la Tinta', desc: '+6 de foco máximo.', stack: true, apply: (S) => { S.player.focoMax += 6; S.player.foco = Math.min(S.player.focoMax, S.player.foco + 6); } },
  reloj: { name: 'Ley del Reloj', desc: 'Las ventanas de código duran un 15% más.', stack: true, apply: (S) => { S.run.time = +((S.run.time || 0) + 0.15).toFixed(2); } },
  pulso: { name: 'Ley del Pulso', desc: 'Cada esquiva o parada perfecta restaura 2 de foco.', stack: true, apply: (S) => { S.run.perfectFoco = (S.run.perfectFoco || 0) + 2; } },
  eco_sangre: { name: 'Ley de la Savia Escrita', desc: 'Cada ventana de código superada te cura un 6% de la vida.' },
  compilado: { name: 'Ley Compilada', desc: 'Cada ventana de código superada golpea al que la lanzó.' },
  codicia: { name: 'Ley de la Codicia', desc: '+35% de ecos en cada victoria.' },
  erudito: { name: 'Ley del Erudito', desc: '+30% de experiencia en cada victoria.' },
  vigor: { name: 'Ley del Vigor', desc: 'Tras cada victoria recuperas un 15% de la vida.' },
  segunda: { name: 'Ley de la Segunda Línea', desc: 'Una vez por ascensión, un golpe mortal te deja a 1 de vida.' },
};
export const hasLaw = (S, id) => !!S.run?.laws?.includes(id);

export function offerLaws(S, rng, n = 3) {
  const avail = Object.keys(LAWS).filter(id => LAWS[id].stack || !hasLaw(S, id));
  const out = [];
  while (out.length < n && avail.length) out.push(avail.splice(Math.floor(rng() * avail.length), 1)[0]);
  return out;
}
export function grantLaw(S, id) {
  S.run.laws.push(id);
  if (LAWS[id].apply) LAWS[id].apply(S);
}

// ── Ascensión ──
export function newRun(seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0) {
  return { seed, floor: 1, room: 'combate', cleared: false, laws: [], time: 0, perfectFoco: 0, secondUsed: false, taken: {},
    stats: { wins: 0, code: 0, codeOk: 0, ecos: 0 }, started: Date.now() };
}
export function advance(run, type) {
  run.floor++; run.room = type; run.cleared = !ROOMS[type].fight; run.taken = {}; run.offer = null;
}

// Récord: lo único que sobrevive a la muerte
export function recordDeath(meta, run, cause) {
  meta.runs = (meta.runs || 0) + 1;
  const isBest = run.floor > (meta.best || 0);
  if (isBest) meta.best = run.floor;
  meta.totalFloors = (meta.totalFloors || 0) + run.floor;
  meta.last = { floor: run.floor, laws: run.laws.slice(), stats: { ...run.stats }, cause, when: Date.now(), best: isBest };
  return isBest;
}

// Precios del mercader (suben con el piso)
export const shopFor = (floor) => [
  { id: 'tonico', label: 'Tónico de Ámbar', price: 35 + floor * 3 },
  { id: 'eter', label: 'Tinta Viva', price: 35 + floor * 3 },
  { id: 'cura', label: 'Remiendo (cura el 40% de la vida)', price: 50 + floor * 4 },
  { id: 'ley', label: 'Una Ley al azar', price: 140 + floor * 12 },
];
