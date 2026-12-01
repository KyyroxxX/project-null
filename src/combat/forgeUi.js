// La Forja de Leyes en el mundo: junto a un farol, el jugador escribe una clase PHP que hereda de Tecnica.
// Se compila en el intérprete aislado; si es válida se convierte en una técnica real del combate (y evoluciona con el uso).
import { solve } from '../narrative/puzzles.js';
import { compileTechnique, forgeUnlocks, BASES, RESPUESTAS, FORGE_TEMPLATE, FORGE_PRELUDE, tierName } from './forge.js';
import { ELEMENTS, STATUSES } from './elements.js';
import { syncUnlocks } from './techniques.js';
import { esc } from '../ui/dom.js';

const MAX_LAWS = 4;

export function forgeAvailable(S) {
  syncUnlocks(S);
  return (S.elements || []).length > 0;
}

function templateFor(U) {
  const el = U.elements.includes('fuego') ? 'fuego' : (U.elements[0] || 'fuego');
  let t = FORGE_TEMPLATE.replace('["fuego"]', `["${el}"]`);
  if (!U.bases.includes('tajo')) t = t.replace('"tajo"', `"${U.bases[0]}"`);
  return t;
}

export async function openForge(scene) {
  const G = scene.G, S = G.state;
  syncUnlocks(S);
  S.forged = S.forged || [];
  if (!S.flags.forge_intro) {
    S.flags.forge_intro = true;
    await scene.say([
      'Ordo: La Forja de Leyes. Aquí los Escribas no aprendían técnicas: las *escribían*.',
      'Ordo: Una técnica es una clase que hereda de `Tecnica`. Le das un nombre, una base (cómo golpea), elementos, impactos y objetivos. Y si quieres, un método `alImpactar` que decide qué hace cada golpe según el estado del enemigo.',
      'Ordo: El Códice la compila en un lugar seguro. Si se sostiene, será tuya en combate. Y cuanto más la uses, más crecerá.',
    ]);
  }
  while (true) {
    const choices = [{ label: 'Forjar una ley nueva', value: 'new', note: S.forged.length >= MAX_LAWS ? `Máximo ${MAX_LAWS}: reforja una existente` : `${S.forged.length}/${MAX_LAWS} leyes forjadas` }];
    for (const f of S.forged) choices.push({ label: `Reforjar · ${tierName(f)}`, value: 'edit:' + f.id, note: `${BASES[f.base]?.name} · ${f.elements.map(e => ELEMENTS[e].name).join(' + ') || 'sin elemento'} · ${f.hits} impacto${f.hits > 1 ? 's' : ''} · ${f.cost} foco · ${f.uses || 0} usos` });
    if (S.forged.length) choices.push({ label: 'Probar mis leyes', value: 'test', note: 'Un combate contra el Muñeco de la Forja (puedes huir cuando quieras).' });
    choices.push({ label: 'Salir de la Forja', value: 'out' });
    const [c] = await scene.say([{ who: 'Ordo', text: 'La Forja arde. ¿Qué escribimos?', choices }]);
    if (!c || c === 'out') return;
    if (c === 'test') { G.game.battle({ areaId: scene.areaId, x: scene.player.x, face: scene.player.face, enemies: ['muneco'], music: 'battle' }); return; }
    if (c === 'new' && S.forged.length >= MAX_LAWS) { await scene.say(['Ordo: Ya llevas cuatro leyes. Reforja una de ellas: el Códice no soporta más tensión.']); continue; }
    const editing = c.startsWith('edit:') ? S.forged.find(f => f.id === c.slice(5)) : null;
    await forgeLaw(scene, editing);
  }
}

async function forgeLaw(scene, editing) {
  const G = scene.G, S = G.state;
  const U = forgeUnlocks(S);
  const basesTxt = U.bases.map(b => `<code>"${b}"</code> ${esc(BASES[b].desc)} <i>(coste ${BASES[b].cost})</i>`).join('<br>');
  const elsTxt = U.elements.map(e => `<code>"${e}"</code> → ${esc(STATUSES[ELEMENTS[e].status]?.name || '')}`).join(' · ') || '<i>ninguno todavía</i>';
  const lockedB = Object.keys(BASES).filter(b => !U.bases.includes(b));
  const res = await solve(scene, {
    kicker: 'Forja de Leyes', title: editing ? `Reforjar · ${editing.name}` : 'Una ley nueva', concepts: ['clases'], expectedTime: 240, maxSteps: 30000,
    prompt: `Escribe una clase que herede de <code>Tecnica</code>. Propiedades:<br>
      · <code>$nombre</code>: de 3 a 26 letras.<br>
      · <code>$base</code>:<br>${basesTxt}${lockedB.length ? `<br><i>Aún sellada${lockedB.length > 1 ? 's' : ''}: ${lockedB.join(', ')}.</i>` : ''}<br>
      · <code>$elementos</code>: array con 0, 1 o 2 de tus elementos: ${elsTxt}.<br>
      · <code>$impactos</code>: de 1 a ${U.maxHits} (cada uno repite el golpe). <code>$objetivos</code>: <code>1</code> o <code>"todos"</code>.<br>
      · Opcional: <code>alImpactar($objetivo, $impacto)</code> se ejecuta en <em>cada</em> golpe con <code>$objetivo["vida"]</code>, <code>["estados"]</code>, <code>["postura"]</code>… y devuelve ${Object.entries(RESPUESTAS).map(([k, v]) => `<code>"${k}"</code> (${esc(v)})`).join(', ')}.<br><br>
      <i>Coste en foco: base + 2 por elemento + 2 por impacto extra + objetivos «todos» + 1 si decides con alImpactar.</i>`,
    starter: editing ? editing.code : templateFor(U), prelude: FORGE_PRELUDE,
    check: (r, code) => {
      if (r.error) return { ok: false, msg: r.error.message + (r.error.explanation ? ' — ' + r.error.explanation : '') };
      const c = compileTechnique(code, U);
      if (!c.ok) return { ok: false, msg: c.errors.map(e => e.msg + (e.hint ? ` (${e.hint})` : '')).join(' · ') };
      const d = c.def;
      return { ok: true, msg: `«${d.name}» se sostiene: ${BASES[d.base].name}${d.elements.length ? ' de ' + d.elements.map(e => ELEMENTS[e].name).join(' y ') : ''}, ${d.hits} impacto${d.hits > 1 ? 's' : ''}, ${d.targets === 'all' ? 'a todos' : 'a un objetivo'}, ${d.cost} de foco${d.custom ? ', decide en cada golpe' : ''}.` };
    },
    hints: ['Empieza cambiando solo el nombre y los elementos de la plantilla.', 'Dentro de alImpactar puedes preguntar <code>in_array("escarcha", $objetivo["estados"])</code> y devolver <code>"detonar"</code>.', 'Si el combate es contra varios, <code>public $objetivos = "todos";</code> con base <code>"proyectil"</code> sale más barato.'],
  });
  if (!res.ok) return;
  const c = compileTechnique(res.code, U);
  if (!c.ok) return;
  const def = c.def;
  const prev = editing || S.forged.find(f => f.id === def.id);
  if (prev && prev.id === def.id && prev.base === def.base && JSON.stringify(prev.elements) === JSON.stringify(def.elements)) { def.uses = prev.uses || 0; def.tier = prev.tier || 1; }
  S.forged = S.forged.filter(f => f !== editing && f.id !== def.id).concat([def]);
  G.audio.play('magic', { vol: 0.7 }); G.audio.play('unsheathe', { vol: 0.5, delay: 0.2 });
  G.renderer.flash(def.elements.length ? ELEMENTS[def.elements[0]].color : '#f0d898', 0.25);
  G.ui.toast('Ley forjada', `${def.name} · ${def.cost} de foco · en Técnicas`, { cyan: true, life: 5, icon: 'cog' });
  G.game.autosave();
  await scene.say([`Ordo: «${def.name}». En combate la encontrarás entre tus Técnicas, y también puedes llamarla desde Escribir: \`${def.cls.toLowerCase()}($i);\`.`]);
}
