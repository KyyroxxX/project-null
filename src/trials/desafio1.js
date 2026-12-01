// Desafío I · El Hemiciclo de las Formas — lógica del modo: sellos, yunques (el examen construido por capas),
// la Pizarra de Miguel (diagnóstico, práctica dirigida, simulacro puntuado) y el informe de puntos débiles.
import { solve } from '../narrative/puzzles.js';
import { BASICS, EXTRA, buildSteps, stepTask, referenceSteps, THEMES, TOPIC_INFO, CONCEPT_OF_TOPIC } from './bank.js';
import { makeChallenge, seeded } from '../learning/challenges.js';
import { rec, level, record } from '../learning/mastery.js';
import { el, esc } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { CONCEPTS } from '../learning/concepts.js';

// Al superar un reto del temario, su entrada del Códice queda escrita
function unlockCodex(G, concepts) { for (const c of concepts || []) if (CONCEPTS[c]) G.game.codex(c, CONCEPTS[c].name); }

export const SELLOS = [
  { id: 'galeria', name: 'Sello de la Palabra', zone: 'Galería de los Ecos', topics: ['T1', 'T2', 'T3', 'T4', 'T5'], icon: 'quill' },
  { id: 'matrices', name: 'Sello del Índice', zone: 'Las Matrices', topics: ['T6', 'T7', 'T8'], icon: 'runestone' },
  { id: 'claustro', name: 'Sello del Control', zone: 'El Claustro del Control', topics: ['T9', 'T10', 'T11'], icon: 'scales' },
  { id: 'forja', name: 'Sello de la Forma', zone: 'La Forja de Formas', topics: ['T12', 'T13', 'T14', 'T17', 'T20'], icon: 'gauntlet' },
  { id: 'registro', name: 'Sello del Registro', zone: 'El Registro', topics: ['T15', 'T16', 'T18'], icon: 'book' },
  { id: 'tribunal', name: 'Sello del Veredicto', zone: 'El Tribunal', topics: ['T19'], icon: 'crown' },
];
export const EXAM_CONCEPTS = ['echo', 'constantes', 'comillas', 'tipos', 'arrays', 'multidim', 'condicionales', 'switch', 'bucles', 'clases', 'setter', 'composicion', 'array_objetos', 'comparar_objetos', 'tipado'];

export function T(S) {
  const t = S.trial = S.trial || {};
  t.sellos ??= []; t.simulacros ??= []; t.codeAt ??= []; t.draft ??= {}; t.seeds ??= {}; t.topics ??= {}; t.step ??= 0;
  return t;
}
export const hasSello = (S, id) => (S.trial?.sellos || []).includes(id);
export const sellos = (S) => (S.trial?.sellos || []).length;

export async function grantSello(scene, id) {
  const G = scene.G, S = G.state, tr = T(S);
  if (tr.sellos.includes(id)) return;
  tr.sellos.push(id);
  const s = SELLOS.find(x => x.id === id);
  for (const t of s.topics) tr.topics[t] = true;
  G.audio.play('gem', { vol: 0.8 }); G.audio.play('magic', { vol: 0.6, delay: 0.25 });
  G.renderer.flash('#f0d898', 0.25);
  G.particles.emit('ember', scene.player.x, scene.area.ground - 30, 40, { vx: [-40, 40], vy: [-80, -20] });
  G.ui.toast('Sello obtenido', `${s.name} · ${sellos(S)}/6`, { cyan: true, life: 5, icon: s.icon });
  G.game.autosave();
}

// Puzle de fundamentos con semilla estable por partida
export async function basicPuzzle(scene, key, gen, opts = {}) {
  const S = scene.G.state, tr = T(S);
  tr.seeds = tr.seeds || {};
  const seed = tr.seeds[key] ??= Math.floor(Math.random() * 1e6) + 1;
  const task = (BASICS[gen] || EXTRA[gen])(seeded(seed));
  const res = await solve(scene, { ...task, kicker: opts.kicker || TOPIC_INFO[task.topic] });
  if (res.ok) { S.flags['hp_' + key] = true; tr.topics[task.topic] = true; unlockCodex(scene.G, task.concepts); }
  return res;
}

// Yunque: un paso del examen construido sobre el código que ya aceptó la Forja
export async function forgeStep(scene, idx, opts = {}) {
  const S = scene.G.state, tr = T(S);
  tr.codeAt = tr.codeAt || []; tr.draft = tr.draft || {};
  const steps = buildSteps('automata');
  const st = steps[idx];
  const prev = idx > 0 ? (tr.codeAt[idx - 1] || referenceSteps('automata')[idx - 1]) : '';
  const task = stepTask(st, prev, { kicker: opts.kicker || `Yunque ${idx + 1} · ${TOPIC_INFO[st.topic]}`, extra: '<br><br><i>Tu código de los yunques anteriores sigue aquí: cada pieza se apoya en la anterior, como en el examen.</i>' });
  if (tr.draft[idx]) task.starter = tr.draft[idx];
  const res = await solve(scene, task);
  if (!res.ok) { if (res.code && res.code.trim()) tr.draft[idx] = res.code; return res; }
  tr.codeAt[idx] = res.code; delete tr.draft[idx];
  unlockCodex(scene.G, st.concepts);
  tr.step = Math.max(tr.step || 0, idx + 1);
  tr.topics[st.topic] = true;
  if (st.id === 'coleccion') tr.topics.T16 = true;
  if (st.id === 'composicion') tr.topics.T20 = true;
  S.flags['yunque_' + idx] = true;
  return res;
}
export const stepDone = (S, idx) => !!S.flags['yunque_' + idx];

// ═════════ LA PIZARRA DE MIGUEL ═════════
export async function pizarra(scene) {
  const S = scene.G.state, tr = T(S);
  while (true) {
    const best = (tr.simulacros || []).reduce((a, s) => Math.max(a, s.nota), 0);
    const [pick] = await scene.say([{ who: 'Miguel', text: 'La pizarra está limpia. ¿Qué quieres que escriba en ella?', choices: [
      { label: 'Diagnóstico', value: 'diag', note: 'Un reto rápido por cada contenido del examen. Te dirá dónde fallas.' },
      { label: 'Práctica dirigida', value: 'prac', note: 'Ejercicios completos sobre tus puntos más débiles.' },
      { label: 'Simulacro de examen', value: 'sim', note: `Cuatro partes y ampliación, con otro enunciado. Nota sobre 10.${best ? ` Tu mejor nota: ${best.toFixed(1)}` : ''}` },
      { label: 'Ver mis puntos débiles', value: 'rep', note: 'El informe de Miguel: cada contenido del temario y cómo lo llevas.' },
      { label: 'Nada por ahora', value: 'out' },
    ] }]);
    if (pick === 'out' || !pick) return;
    if (pick === 'diag') await diagnostico(scene);
    if (pick === 'prac') await practica(scene);
    if (pick === 'sim') await simulacro(scene);
    if (pick === 'rep') await informe(scene);
  }
}

async function diagnostico(scene) {
  const S = scene.G.state, tr = T(S);
  await scene.say([{ who: 'Miguel', text: 'Quince preguntas cortas. No te ayudaré. Si no sabes una, ciérrala (Esc) y pasa a la siguiente: un hueco honesto me sirve más que un acierto copiado.' }]);
  const results = {};
  for (const c of EXAM_CONCEPTS) {
    const ch = makeChallenge(c, Math.random, { flavor: '' });
    const res = await solve(scene, { ...ch, kicker: `Diagnóstico · ${Object.keys(results).length + 1}/${EXAM_CONCEPTS.length}`, hints: ch.hints.slice(0, 1) });
    results[c] = res.ok ? (res.hintsUsed ? 'pista' : 'ok') : 'no';
    // cerrar una pregunta del diagnóstico es decir «no lo sé»: cuenta como hueco
    if (res.closed) record(S, ch.concepts, { ok: false, expectedTime: ch.expectedTime });
    if (res.closed && Object.values(results).filter(v => v === 'no').length >= 6) {
      const [go] = await scene.say([{ who: 'Miguel', text: 'Llevas seis huecos. ¿Seguimos o lo dejamos aquí y miramos el informe?', choices: [{ label: 'Seguir', value: 'y' }, { label: 'Ver el informe', value: 'n' }] }]);
      if (go === 'n') break;
    }
  }
  tr.diag = { when: Date.now(), results };
  scene.G.game.autosave();
  await informe(scene);
}

// Qué ejercicio completo practica cada concepto
const PRACTICE = {
  echo: ['basic', 'html'], constantes: ['basic', 'constantes'], comillas: ['basic', 'comillas'], tipos: ['basic', 'tipos'], concat: ['basic', 'constantes'],
  arrays: ['basic', 'arrays'], multidim: ['basic', 'tresniveles'], condicionales: ['basic', 'condicional'], switch: ['basic', 'switch'], bucles: ['basic', 'bucles'],
  clases: ['step', 0], setter: ['step', 1], composicion: ['step', 2], comparar_objetos: ['step', 3], array_objetos: ['step', 4], tipado: ['step', 5],
};
function weakList(S) {
  return EXAM_CONCEPTS.map(c => ({ c, m: S.mastery[c] })).sort((a, b) => (a.m ? a.m.score : -1) - (b.m ? b.m.score : -1));
}
async function practica(scene) {
  const S = scene.G.state;
  const weak = weakList(S).slice(0, 5);
  const [c] = await scene.say([{ who: 'Miguel', text: 'Estos son tus puntos más flojos ahora mismo. Elige uno: te pondré un ejercicio entero, con otro disfraz.', choices: weak.map(w => ({ label: `${conceptName(w.c)}`, value: w.c, note: w.m ? `${level(w.m.score)} · ${w.m.score}/100 · ${w.m.correct}/${w.m.attempts} aciertos` : 'Sin datos todavía' })).concat([{ label: 'Volver', value: null }]) }]);
  if (!c) return;
  const [kind, which] = PRACTICE[c];
  const rng = Math.random;
  if (kind === 'basic') {
    const task = (BASICS[which])(rng);
    await solve(scene, { ...task, kicker: `Práctica · ${TOPIC_INFO[task.topic]}` });
  } else {
    const theme = ['jinete', 'barco', 'coche', 'cocinero'][Math.floor(rng() * 4)];
    const steps = buildSteps(theme), refs = referenceSteps(theme);
    const st = steps[which];
    await solve(scene, stepTask(st, which > 0 ? refs[which - 1] : '', { kicker: `Práctica · ${TOPIC_INFO[st.topic]}`, extra: `<br><br><i>Enunciado con ${THEMES[theme].As}: el mismo examen con otro disfraz. El código de las partes anteriores ya está escrito.</i>` }));
  }
  scene.G.game.autosave();
}

// Simulacro: el examen completo, en un tema que no es el de la Forja. Puntúa como el Pre-Examen.
const POINTS = [
  { step: 0, part: 'Parte 1', pts: 1.5, what: 'Clase y constructor' },
  { step: 2, part: 'Parte 1', pts: 1.5, what: 'Clase compuesta y creación de objetos' },
  { step: 1, part: 'Parte 2', pts: 1, what: 'Setter condicional' },
  { step: 3, part: 'Parte 2', pts: 1, what: 'Comparar y devolver el objeto' },
  { step: 4, part: 'Parte 2 · 3', pts: 3, what: 'Añadir al array, mostrar uno y mostrar todos' },
  { step: 5, part: 'Parte 4', pts: 2, what: 'Parámetro tipado y contar con ===' },
  { step: 6, part: 'Ampliación', pts: 0, what: 'Nueva clase compuesta y cálculo con un objeto' },
];
async function simulacro(scene) {
  const G = scene.G, S = G.state, tr = T(S);
  const ROT = ['coche', 'jinete', 'barco', 'cocinero'];
  const theme = ROT[(tr.simulacros || []).length % ROT.length];
  const Th = THEMES[theme];
  const [go] = await scene.say([{ who: 'Miguel', text: `Simulacro. Esta vez no hay autómatas: ${Th.As}, ${Th.Bs} y un ${Th.c}. La misma estructura que mi examen. Cada parte se apoya en la anterior. Las pistas te costarán décimas. ¿Empezamos?`, choices: [{ label: 'Empezar', value: 'y', note: 'Unos 25–40 minutos. Puedes abandonar en cualquier parte.' }, { label: 'Todavía no', value: 'n' }] }]);
  if (go !== 'y') return;
  const steps = buildSteps(theme), refs = referenceSteps(theme);
  const order = [0, 1, 2, 3, 4, 5, 6];
  let code = '', nota = 0, extra = false;
  const detail = [];
  const t0 = Date.now();
  for (const i of order) {
    const st = steps[i];
    const P = POINTS.find(p => p.step === i);
    const task = stepTask(st, code, { kicker: `Simulacro · ${P.part}${P.pts ? ` · ${P.pts} p` : ''}` });
    const res = await solve(scene, task);
    let got = 0;
    if (res.ok) { got = Math.max(0, P.pts * (1 - 0.25 * (res.hintsUsed || 0))); code = res.code; if (i === 6) extra = true; }
    else {
      const [what] = await scene.say([{ who: 'Miguel', text: `${P.what}: sin resolver. En el examen, la siguiente parte depende de esta. ¿Quieres que te dé mi solución para seguir? (Esta parte puntuará 0.)`, choices: [{ label: 'Dame tu solución y sigo', value: 'ref' }, { label: 'Abandonar el simulacro', value: 'stop' }] }]);
      if (what === 'stop') { detail.push({ ...P, got: 0, ok: false }); break; }
      code = refs[i];
    }
    nota += got;
    detail.push({ ...P, got, ok: res.ok, hints: res.hintsUsed || 0, time: res.time });
  }
  nota = Math.round(nota * 10) / 10;
  const rec0 = { when: Date.now(), theme, nota, extra, mins: Math.round((Date.now() - t0) / 60000), detail: detail.map(d => ({ step: d.step, got: d.got, ok: d.ok })) };
  tr.simulacros = (tr.simulacros || []).concat([rec0]);
  G.game.autosave();
  await showSimResult(G, rec0, detail);
  const verdict = nota >= 9 ? 'Sobresaliente. No lo digo a menudo.' : nota >= 7 ? 'Notable. Revisa lo que te costó décimas.' : nota >= 5 ? 'Aprobado. Raspado no es aprobado para mí: repite las partes que fallaste.' : 'Suspenso. Bien: ahora sabemos exactamente qué estudiar.';
  await scene.say([{ who: 'Miguel', text: `${nota.toFixed(1)} sobre 10. ${verdict}` }]);
}

function showSimResult(G, r, detail) {
  return new Promise((resolve) => {
    const ov = el('div', 'doc-ovl');
    ov.innerHTML = `<div class="panel np-stone" style="max-width:calc(var(--u)*300)"><div class="np-h1">Simulacro · ${esc(THEMES[r.theme].As)}</div><div class="np-kick">${r.mins} min</div><div class="np-div"></div>
      <table class="pz-tab">${detail.map(d => `<tr class="${d.ok ? 'ok' : 'no'}"><td>${esc(d.part)}</td><td>${esc(d.what)}</td><td>${d.ok ? (d.hints ? `${d.hints} pista${d.hints > 1 ? 's' : ''}` : 'limpio') : '—'}</td><td class="n">${d.pts ? d.got.toFixed(2) + ' / ' + d.pts : (d.ok ? 'superada' : '—')}</td></tr>`).join('')}</table>
      <div class="pz-nota">${r.nota.toFixed(1)}<small>/ 10</small></div>
      <div class="np-hints hint"><span><span class="np-key">Enter</span> Continuar</span></div></div>`;
    injectCss(); G.ui.add(ov);
    const off = G.input.onKey((e) => { if (['Escape', 'Enter', 'Space'].includes(e.code)) { off(); ov.remove(); G.input.clear(); resolve(); } });
  });
}

const conceptName = (c) => ({ echo: 'echo y HTML', constantes: 'Constantes', comillas: 'Comillas', tipos: 'Tipos', concat: 'Concatenar', arrays: 'Arrays y foreach', multidim: 'Arrays anidados', condicionales: 'if / elseif', switch: 'switch', bucles: 'while / do-while', clases: 'Clases y constructor', setter: 'Setter condicional', composicion: 'Composición', array_objetos: 'Arrays de objetos', comparar_objetos: 'Devolver el objeto', tipado: 'Tipado y ===' })[c] || c;

// Informe: cada contenido del temario con su dominio, si se superó en la mazmorra y qué hacer
export function informe(scene) {
  const G = scene.G, S = G.state, tr = T(S);
  return new Promise((resolve) => {
    const rows = Object.entries(TOPIC_INFO).filter(([t]) => t !== 'T23').map(([t, name]) => {
      const c = CONCEPT_OF_TOPIC[t]; const m = c ? S.mastery[c] : null;
      const sc = m ? m.score : null;
      const done = !!tr.topics?.[t];
      const diag = tr.diag?.results?.[c];
      const st = sc === null ? 'sin' : sc >= 60 ? 'firme' : sc >= 30 ? 'flojo' : 'debil';
      return { t, name, c, sc, done, diag, st };
    });
    const weak = rows.filter(r => r.st === 'debil' || r.st === 'flojo' || r.diag === 'no').map(r => r.name);
    const best = (tr.simulacros || []).reduce((a, s) => Math.max(a, s.nota), 0);
    const ov = el('div', 'doc-ovl');
    ov.innerHTML = `<div class="panel np-stone" style="max-width:calc(var(--u)*340)"><div class="np-h1">Informe del Examinador</div><div class="np-kick">${sellos(S)}/6 sellos · ${best ? 'mejor simulacro ' + best.toFixed(1) : 'sin simulacros'}</div><div class="np-div"></div>
      <div class="pz-scroll"><table class="pz-tab">${rows.map(r => `<tr class="${r.st}"><td>${r.t}</td><td>${esc(r.name)}</td><td>${r.done ? icon('sparkles', 'pz-done') : ''}</td><td>${r.diag ? (r.diag === 'ok' ? 'acierto' : r.diag === 'pista' ? 'con pista' : 'fallo') : ''}</td><td class="n"><span class="pz-bar"><i style="width:${r.sc ?? 0}%"></i></span>${r.sc === null ? '—' : r.sc}</td></tr>`).join('')}</table></div>
      <p class="pz-note">${weak.length ? `<b>Miguel:</b> Repasa ${weak.slice(0, 4).map(esc).join(', ')}${weak.length > 4 ? '…' : '.'} La Práctica dirigida empieza por ahí.` : rows.filter(r => r.st === 'sin').length > 4 ? '<b>Miguel:</b> Todavía no sé casi nada de ti. Haz el diagnóstico: quince preguntas y sabremos dónde mirar.' : '<b>Miguel:</b> No veo agujeros. Haz un simulacro: es lo único que se parece de verdad al examen.'}</p>
      <div class="np-hints hint"><span><span class="np-key">Enter</span> Cerrar</span></div></div>`;
    injectCss(); G.ui.add(ov);
    const off = G.input.onKey((e) => { if (['Escape', 'Enter', 'Space'].includes(e.code)) { off(); ov.remove(); G.input.clear(); resolve(); } });
  });
}

let css = false;
function injectCss() {
  if (css) return; css = true;
  const st = document.createElement('style');
  st.textContent = `
  .pz-scroll { max-height: calc(var(--u)*150); overflow:auto; }
  .pz-tab { width:100%; border-collapse: collapse; font-size: calc(var(--u)*4.6); color: var(--ivory-2); }
  .pz-tab td { padding: calc(var(--u)*1.2) calc(var(--u)*2); border-bottom: 1px solid rgba(201,164,92,.14); }
  .pz-tab td:first-child { font-family: 'Cinzel', serif; color: var(--bronze); white-space:nowrap; }
  .pz-tab td.n { text-align:right; font-family: var(--mono); white-space:nowrap; }
  .pz-tab tr.debil td:nth-child(2) { color: #ff9a8a; } .pz-tab tr.flojo td:nth-child(2) { color: #f0d898; } .pz-tab tr.firme td:nth-child(2) { color: var(--sage); }
  .pz-tab tr.no td, .pz-tab tr.sin td:nth-child(2) { color: #9a8f7c; } .pz-tab tr.ok td.n { color: var(--gold-hi); }
  .pz-bar { display:inline-block; vertical-align: middle; width: calc(var(--u)*24); height: calc(var(--u)*1.6); margin-right: calc(var(--u)*2); background: rgba(0,0,0,.5); box-shadow: inset 0 0 0 1px rgba(201,164,92,.25); }
  .pz-bar i { display:block; height:100%; background: linear-gradient(90deg, var(--bronze), var(--gold-hi)); }
  .pz-done { color: var(--sage); }
  .pz-note { font-size: calc(var(--u)*5); color: var(--ivory); line-height:1.4; margin-top: calc(var(--u)*3); }
  .pz-nota { text-align:center; font-family: var(--deco); font-weight:700; font-size: calc(var(--u)*20); color: var(--gold-hi); margin-top: calc(var(--u)*3); }
  .pz-nota small { font-size: .35em; color: var(--bronze); margin-left: calc(var(--u)*2); }`;
  document.head.appendChild(st);
}
