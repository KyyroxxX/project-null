// La Forja de Leyes: el jugador escribe una clase PHP que hereda de Tecnica.
// El código se ejecuta SOLO en el intérprete aislado (sin acceso a nada, con límite de pasos).
// De él se extrae una definición declarativa y validada; el motor nunca ejecuta código fuera del sandbox.
import { runPHP, toJS } from '../lang/php/interpreter.js';
import { PObject, PArray } from '../lang/php/values.js';
import { ELEMENTS } from './elements.js';

export const BASES = {
  tajo: { name: 'Tajo', cost: 1, power: 1.0, posture: 8, desc: 'Un corte con el arma. Sin sorpresas.', icon: 'sword' },
  estocada: { name: 'Estocada', cost: 2, power: 1.25, posture: 6, pierce: true, desc: 'Atraviesa: ignora la defensa y aprovecha la Ruptura.', icon: 'crossbow' },
  golpe_pesado: { name: 'Golpe pesado', cost: 3, power: 1.6, posture: 22, heavy: true, desc: 'Lento y brutal. Fractura lo congelado y rompe posturas.', icon: 'gauntlet' },
  proyectil: { name: 'Proyectil', cost: 2, power: 0.8, posture: 4, ranged: true, desc: 'Un orbe que viaja. Barato para golpear a todos.', icon: 'orb' },
  guardia: { name: 'Guardia', cost: 2, power: 0.9, posture: 0, guard: true, desc: 'Un escudo que absorbe daño y devuelve su elemento al que golpea.', icon: 'shield' },
};
export const RESPUESTAS = {
  aplicar: 'aplica los elementos (y sus reacciones)',
  detonar: 'solo provoca reacciones, sin dejar estados nuevos',
  potenciar: 'deja el doble de cargas del elemento (cuesta 1 de foco extra)',
  nada: 'golpe sin elemento',
};

const PRELUDE = `
abstract class Tecnica {
    public $nombre = "Técnica sin nombre";
    public $base = "tajo";
    public $elementos = [];
    public $impactos = 1;
    public $objetivos = 1;
    public function alImpactar($objetivo, $impacto) {
        return "aplicar";
    }
}
`;

export const FORGE_TEMPLATE = `class CorteIgneo extends Tecnica {
    public $nombre = "Corte Ígneo";
    public $base = "tajo";
    public $elementos = ["fuego"];
    public $impactos = 2;
    public $objetivos = 1;

    // Se ejecuta en cada impacto con los datos del objetivo.
    // Devuelve "aplicar", "detonar", "potenciar" o "nada".
    public function alImpactar($objetivo, $impacto) {
        if (in_array("escarcha", $objetivo["estados"])) {
            return "detonar";
        }
        return "aplicar";
    }
}`;

function className(code) {
  const m = /class\s+([A-Za-z_]\w*)\s+extends\s+Tecnica\b/i.exec(code);
  return m ? m[1] : null;
}

/**
 * Compila y valida. unlocked = { bases:[], elements:[], maxHits }
 * → { ok, def?, errors:[{msg, hint}], phpError? }
 */
export function compileTechnique(code, unlocked) {
  const errors = [];
  const cls = className(code);
  if (!cls) return { ok: false, errors: [{ msg: 'No encuentro ninguna clase que herede de Tecnica.', hint: 'Declara: class MiTecnica extends Tecnica { ... }' }] };
  const src = PRELUDE + '\n' + code + `\n$__t = new ${cls}();`;
  const r = runPHP(src, { maxSteps: 20000 });
  if (r.error) {
    const line = Math.max(1, r.error.line - PRELUDE.split('\n').length);
    return { ok: false, phpError: r.error, errors: [{ msg: r.error.message + ` (línea ${line})`, hint: r.error.explanation }] };
  }
  const t = r.vars.__t;
  if (!(t instanceof PObject)) return { ok: false, errors: [{ msg: 'No se pudo crear la técnica.' }] };
  const P = (k) => t.props.get(k);
  const nombre = P('nombre'), base = P('base'), impactos = P('impactos'), objetivos = P('objetivos');
  let elementos = P('elementos');
  // ── validación con explicaciones ──
  if (typeof nombre !== 'string' || nombre.trim().length < 3 || nombre.length > 26) errors.push({ msg: '$nombre debe ser un texto de 3 a 26 letras.', hint: 'public $nombre = "Corte Ígneo";' });
  if (!BASES[base]) errors.push({ msg: `La base "${base}" no existe.`, hint: `Bases: ${Object.keys(BASES).join(', ')}.` });
  else if (!unlocked.bases.includes(base)) errors.push({ msg: `Aún no dominas la base "${base}".`, hint: `Tus bases: ${unlocked.bases.join(', ')}.` });
  if (!(elementos instanceof PArray)) { errors.push({ msg: '$elementos debe ser un array.', hint: 'public $elementos = ["fuego"];' }); elementos = []; }
  else elementos = elementos.values();
  if (elementos.length > 2) errors.push({ msg: 'Una técnica admite como máximo 2 elementos.', hint: 'El Códice no soporta más tensión en una sola ley.' });
  const seen = new Set();
  for (const e of elementos) {
    if (typeof e !== 'string' || !ELEMENTS[e] || e === 'null' || e === 'fisico') { errors.push({ msg: `"${e}" no es un elemento válido.`, hint: `Elementos: ${unlocked.elements.join(', ') || 'ninguno todavía'}.` }); continue; }
    if (!unlocked.elements.includes(e)) errors.push({ msg: `Aún no dominas el elemento "${e}".`, hint: `Tus elementos: ${unlocked.elements.join(', ') || 'ninguno todavía'}.` });
    if (seen.has(e)) errors.push({ msg: `El elemento "${e}" está repetido.` });
    seen.add(e);
  }
  if (typeof impactos !== 'number' || !Number.isInteger(impactos) || impactos < 1 || impactos > unlocked.maxHits) errors.push({ msg: `$impactos debe ser un entero entre 1 y ${unlocked.maxHits}.`, hint: 'Es cuántas veces se repite el golpe: un bucle con límite.' });
  if (!(objetivos === 1 || objetivos === 'todos')) errors.push({ msg: '$objetivos debe ser 1 o "todos".', hint: 'public $objetivos = "todos";' });
  // ¿redefine alImpactar?
  const custom = /function\s+alImpactar\s*\(/i.test(code);
  // ensayo del método con objetivos de prueba: debe devolver una respuesta válida
  if (custom && !errors.length) {
    for (const sample of SAMPLES) {
      const v = evalOnImpact({ code, cls }, sample, 1);
      if (v.error) { errors.push({ msg: 'alImpactar() falla: ' + v.error.message, hint: v.error.explanation }); break; }
      if (!RESPUESTAS[v.value]) { errors.push({ msg: `alImpactar() devolvió ${JSON.stringify(v.value)}.`, hint: `Debe devolver uno de: ${Object.keys(RESPUESTAS).map(x => '"' + x + '"').join(', ')}.` }); break; }
    }
  }
  if (errors.length) return { ok: false, errors };
  const B = BASES[base];
  const cost = Math.max(1, B.cost + 2 * elementos.length + 2 * (impactos - 1) + (objetivos === 'todos' ? (B.ranged ? 2 : 3) : 0) + (custom ? 1 : 0));
  return { ok: true, def: { id: 'forja_' + cls.toLowerCase(), cls, code, name: nombre.trim(), base, elements: elementos, hits: impactos, targets: objetivos === 'todos' ? 'all' : 'one', cost, custom, forged: true, uses: 0, tier: 1 } };
}

const SAMPLES = [
  { nombre: 'Muñeco', vida: 50, vidaMax: 50, postura: 20, estados: [], debilidades: [] },
  { nombre: 'Muñeco', vida: 10, vidaMax: 50, postura: 0, estados: ['escarcha', 'quemadura'], debilidades: ['fuego'] },
];

/** Ejecuta alImpactar en el sandbox. objetivo: objeto JS; devuelve { value } o { error } */
export function evalOnImpact(def, objetivo, impacto) {
  const src = PRELUDE + '\n' + def.code + `\n$__t = new ${def.cls}();\n$__r = $__t->alImpactar($__o, ${impacto | 0});`;
  const r = runPHP(src, { vars: { __o: objetivo }, maxSteps: 20000 });
  if (r.error) return { error: r.error };
  return { value: toJS(r.vars.__r) };
}

// Evolución: a los 6 usos se convierte en II; a los 15, en su forma final.
const EPITHET = { fuego: 'Ruptura del Sol', hielo: 'Invierno Callado', rayo: 'Tormenta Encadenada', veneno: 'Flor Negra', sombra: 'Eclipse', luz: 'Alba Partida' };
export function tierName(def) {
  if (def.tier >= 3) return EPITHET[def.elements[0]] || (def.name + ' III');
  if (def.tier === 2) return def.name + ' II';
  return def.name;
}
export function registerUse(def) {
  def.uses = (def.uses || 0) + 1;
  if (def.tier === 1 && def.uses >= 6) { def.tier = 2; return 2; }
  if (def.tier === 2 && def.uses >= 15) { def.tier = 3; return 3; }
  return 0;
}
// Bonificaciones de evolución
export const tierBonus = (def) => ({ power: def.tier >= 2 ? 1.2 : 1, extraHit: def.tier >= 2 ? 1 : 0, extraStacks: def.tier >= 3 ? 1 : 0 });

// Lo que el jugador tiene desbloqueado para forjar
export function forgeUnlocks(S) {
  const els = S.elements || [];
  return { bases: S.forgeBases || ['tajo', 'proyectil'], elements: els, maxHits: 3 };
}
export { PRELUDE as FORGE_PRELUDE };
