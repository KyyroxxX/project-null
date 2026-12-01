// EL CASTILLO INFINITO · La Espiral — el modo roguelike.
// Una sola sala que se reescribe en cada piso: lo que hay dentro, las puertas al siguiente y el aspecto
// del tramo (Archivo, Torre, Salinas, Moldes, Cumbre) salen de la semilla de la ascensión.
// Vey entra con lo que sabe (nivel, técnicas y Códice de la historia); todo lo demás se gana subiendo y se pierde al caer.
import { el, esc } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { glow } from '../engine/renderer.js';
import { hasSave, loadGame, saveGame } from '../engine/save.js';
import { AREAS } from '../world/areas.js';
import { ENEMIES } from '../combat/enemies.js';
import { solve } from '../narrative/puzzles.js';
import { makeChallenge, GENERATORS } from '../learning/challenges.js';
import { pickConcept } from '../learning/mastery.js';
import { teach } from '../narrative/tutorials.js';
import { EQUIPMENT, lootPool, RARITY as GRAR } from '../combat/gear.js';

// Botín de la Espiral: una pieza que aún no tienes, del rango que permite el piso (minRank sube la calidad mínima)
export function rollGear(S, rng, minRank = 0) {
  const own = (id) => S.inventory[id] || Object.values(S.equipment).includes(id);
  let pool = lootPool(S.run.floor).filter(id => !own(id) && (GRAR[EQUIPMENT[id].rarity]?.rank ?? 0) >= minRank);
  if (!pool.length) pool = lootPool(S.run.floor).filter(id => !own(id));
  return pool.length ? pool[Math.floor(rng() * pool.length)] : null;
}
import { newState } from '../world/state.js';
import { ROOMS, LAWS, bandOf, lapOf, scaleFor, encounterFor, doorsFor, offerLaws, grantLaw, hasLaw, newRun, advance, recordDeath, shopFor, rngFor, SAFE_GUARDIANS } from './spiralRun.js';

const W0 = 1000, ROOM_X = 470, DOOR_X = [720, 820, 920];
const MODE = 'spiral';
let CUR = null;   // estado de la partida en curso (la sala lo consulta para dibujarse)

// Los campos de aspecto de cada tramo se copian de la región original
const LOOK = ['painter', 'music', 'ground', 'vignette', 'veil', 'fog', 'ambient', 'modules', 'shafts', 'gears', 'props', 'panels', 'rails'];
function lookOf(floor) {
  const src = AREAS[bandOf(floor).src] || AREAS.archive;
  const o = {};
  for (const k of LOOK) if (src[k] !== undefined) o[k] = src[k];
  o.lights = (src.lights || []).filter(l => l.x < W0);
  return o;
}

export const ESPIRAL = {
  width: W0, spawn: 60,
  get name() { return CUR ? `Piso ${CUR.run.floor} · ${bandOf(CUR.run.floor).name}` : 'La Espiral'; },
  get sub() { return CUR ? `${ROOMS[CUR.run.room].name}${lapOf(CUR.run.floor) > 1 ? ` · vuelta ${lapOf(CUR.run.floor)}` : ''}` : ''; },
  get entities() { return CUR ? floorEntities(CUR) : []; },
  async onEnter(scene) {
    const S = scene.G.state;
    setTimeout(() => teach(scene.G, 'espiral'), 3000);
    if (S.run.floor === 1 && !S.run.intro) {
      S.run.intro = true;
      await scene.wait(0.8);
      await scene.say([
        'Una escalera de caracol que sube por dentro de un castillo que no termina. Cada piso es un recuerdo de algo que ya has vivido, escrito otra vez y peor.',
        'Ordo: La Espiral. Aquí nada se guarda. Si caes, vuelves al primer escalón y solo queda apuntado hasta dónde llegaste.',
        'Ordo: Lo que sabes sí sube contigo. Tu PHP es lo único que la Espiral no puede borrar.',
      ]);
    }
  },
};
for (const k of ['painter', 'music', 'ground', 'vignette', 'veil', 'fog', 'ambient', 'modules', 'shafts', 'gears', 'props', 'panels', 'rails', 'lights'])
  Object.defineProperty(ESPIRAL, k, { get: () => (CUR ? lookOf(CUR.run.floor) : lookOf(1))[k], enumerable: true });
AREAS.espiral = ESPIRAL;

export const bindSpiral = (S) => { CUR = S; };

// ═══════════════ Entidades de un piso ═══════════════
function floorEntities(S) {
  const run = S.run, f = run.floor, type = run.room;
  const out = [];
  out.push(sign(S));
  if (ROOMS[type].fight) out.push(fightEntity(S, f, type));
  else if (type === 'tesoro') out.push(treasure(f));
  else if (type === 'fuente') out.push(fountain(f));
  else if (type === 'inscripcion') out.push(inscription(f));
  else if (type === 'mercader') out.push(merchant(f));
  doorsFor(run, f).forEach((t, i, all) => out.push(door(t, all.length === 1 ? DOOR_X[1] : DOOR_X[i + (all.length === 2 ? 1 : 0)], f)));
  return out;
}

function sign(S) {
  return {
    type: 'note', id: 'sp_sign', x: 150, label: 'Leyes de la ascensión', promptH: 44,
    interact: async (scene) => {
      const st = scene.G.state, laws = st.run.laws;
      const counts = {}; for (const l of laws) counts[l] = (counts[l] || 0) + 1;
      await scene.say([
        `Piso ${st.run.floor}. Récord: piso ${st.meta.best || 0}. Ascensiones: ${st.meta.runs || 0}.`,
        laws.length ? 'Tus Leyes: ' + Object.entries(counts).map(([id, n]) => `*${LAWS[id].name}*${n > 1 ? ' ×' + n : ''}`).join(', ') + '.' : 'Todavía no llevas ninguna Ley. Las dan las élites, los guardianes y las inscripciones.',
      ]);
    },
    draw: (c, scene, e, cam) => {
      const x = Math.round(e.x - cam), g = scene.area.ground;
      c.fillStyle = '#2a2430'; c.fillRect(x - 2, g - 26, 4, 26);
      c.fillStyle = '#3c3446'; c.fillRect(x - 12, g - 34, 24, 12);
      c.fillStyle = '#f3d58e'; c.font = '8px serif'; c.textAlign = 'center'; c.fillText(String(scene.G.state.run.floor), x, g - 25);
    },
  };
}

function fightEntity(S, f, type) {
  const group = encounterFor(S.run, f, type);
  const sc = scaleFor(f, type);
  const guardian = type === 'guardian';
  return {
    type: 'enemy', id: `sp_${f}`, x: ROOM_X, enemy: group[0], group, range: guardian ? 34 : 48,
    battle: {
      scale: sc, music: guardian ? 'boss' : 'battle', spiral: true,
      borrowChallenge: guardian && SAFE_GUARDIANS.includes(group[0]),
      loseText: `La ascensión termina en el piso ${f}. Las Leyes y los ecos se pierden; tu récord se queda`,
      rewardMul: (b) => ({ ecos: hasLaw(b.G.state, 'codicia') ? 1.35 : 1, xp: hasLaw(b.G.state, 'erudito') ? 1.3 : 1 }),
      onCodeOk: (b, e) => onCodeOk(b, e),
      lastStand: (b) => { const st = b.G.state; if (!hasLaw(st, 'segunda') || st.run.secondUsed) return false; st.run.secondUsed = true; b.popup(b.player.x, b.player.y - 80, 'Segunda Línea', 'crit'); return true; },
      afterWin: async (scene) => afterFight(scene, type),
    },
    onWin: (scene) => { const st = scene.G.state; st.run.cleared = true; st.run.stats.wins++; },
  };
}

async function onCodeOk(b, e) {
  const S = b.G.state;
  S.run.stats.codeOk++;
  if (hasLaw(S, 'eco_sangre')) { const h = Math.ceil(S.player.hpMax * 0.06); S.player.hp = Math.min(S.player.hpMax, S.player.hp + h); b.popup(b.player.x, b.player.y - 60, '+' + h, 'heal'); }
  if (hasLaw(S, 'compilado') && e && e.hp > 0) b.hitEnemy(e, null, { flat: 8 + S.run.floor * 2, label: 'Ley Compilada' });
}

async function afterFight(scene, type) {
  const G = scene.G, S = G.state;
  if (hasLaw(S, 'vigor')) { S.player.hp = Math.min(S.player.hpMax, S.player.hp + Math.ceil(S.player.hpMax * 0.15)); }
  if (type === 'guardian' || (type === 'elite' && rngFor(S.run, S.run.floor, 7)() < 0.45)) {
    const id = rollGear(S, rngFor(S.run, S.run.floor, 8), type === 'guardian' ? 1 : 0);
    if (id) G.game.addItem(id);
  }
  if (type === 'elite' || type === 'guardian') await chooseLaw(scene, type === 'guardian' ? 'El guardián deja caer tres Leyes. Solo puedes llevarte una.' : 'Del enemigo quedan tres Leyes escritas en el aire. Elige una.');
  if (type === 'guardian') { S.player.hp = S.player.hpMax; S.player.foco = S.player.focoMax; G.ui.toast('Tramo superado', 'Vida y foco restaurados'); }
  scene.refreshHud();
  G.game.autosave();
}

export async function chooseLaw(scene, text) {
  const G = scene.G, S = G.state;
  const ids = offerLaws(S, rngFor(S.run, S.run.floor, 3 + S.run.laws.length));
  if (!ids.length) return;
  const [id] = await scene.say([{ who: null, text, choices: ids.map(i => ({ label: LAWS[i].name, value: i, note: LAWS[i].desc })) }]);
  const pickId = ids.includes(id) ? id : ids[0];
  grantLaw(S, pickId);
  G.audio.play('magic', { vol: 0.6 });
  G.ui.toast('Ley de la Espiral', LAWS[pickId].name, { cyan: true, life: 4 });
}

function treasure(f) {
  return {
    type: 'chest', id: 'sp_tesoro', x: ROOM_X, label: (S) => S.run.taken.tesoro ? 'Vacío' : 'Abrir', promptH: 34,
    interact: async (scene) => {
      const G = scene.G, S = G.state;
      if (S.run.taken.tesoro) return;
      S.run.taken.tesoro = true;
      const rng = rngFor(S.run, f, 4);
      G.audio.play('lock', { vol: 0.6 });
      const ecos = 40 + f * 12;
      G.game.gainEcos(ecos); S.run.stats.ecos += ecos; G.ui.toast('Ecos', '+' + ecos);
      G.game.addItem(rng() < 0.5 ? 'tonico' : 'eter', 1);
      if (rng() < 0.6) { const id = rollGear(S, rng); if (id) G.game.addItem(id); }
      if (rng() < 0.25) await chooseLaw(scene, 'En el fondo del cofre hay tres Leyes enrolladas.');
      scene.refreshHud();
    },
    draw: (c, scene, e, cam) => {
      const x = Math.round(e.x - cam), g = scene.area.ground, open = scene.G.state.run.taken.tesoro;
      c.fillStyle = '#2b1d12'; c.fillRect(x - 11, g - 14, 22, 14);
      c.fillStyle = open ? '#1a120a' : '#5a3a22'; c.fillRect(x - 11, g - (open ? 18 : 17), 22, open ? 3 : 5);
      c.fillStyle = '#d8a657'; c.fillRect(x - 1, g - 12, 2, 3); c.fillRect(x - 11, g - 14, 22, 1);
      if (!open) glow(c, x, g - 8, 22, 'rgba(243,213,142,ALPHA)', 0.2 + Math.sin(scene.t * 3) * 0.06);
    },
  };
}

function fountain() {
  return {
    type: 'fountain', id: 'sp_fuente', x: ROOM_X, label: (S) => S.run.taken.fuente ? 'Agua quieta' : 'Beber', promptH: 40,
    interact: async (scene) => {
      const G = scene.G, S = G.state;
      if (S.run.taken.fuente) { await scene.say(['El agua ya no refleja nada.']); return; }
      S.run.taken.fuente = true;
      const h = Math.ceil(S.player.hpMax * 0.4);
      S.player.hp = Math.min(S.player.hpMax, S.player.hp + h); S.player.foco = S.player.focoMax;
      G.audio.play('magic', { vol: 0.5 });
      G.particles.emit('ember', ROOM_X, scene.area.ground - 20, 20, { vx: [-15, 15], vy: [-40, -10] });
      G.ui.toast('Fuente', `+${h} de vida · foco lleno`);
      scene.refreshHud();
    },
    draw: (c, scene, e, cam) => {
      const x = Math.round(e.x - cam), g = scene.area.ground, used = scene.G.state.run.taken.fuente;
      c.fillStyle = '#2e2a36'; c.fillRect(x - 18, g - 10, 36, 10); c.fillRect(x - 4, g - 26, 8, 16);
      c.fillStyle = used ? '#2a3a40' : '#7fd6e8'; c.fillRect(x - 15, g - 9, 30, 3);
      if (!used) glow(c, x, g - 12, 30, 'rgba(127,214,232,ALPHA)', 0.25 + Math.sin(scene.t * 2) * 0.06);
    },
  };
}

function inscription(f) {
  return {
    type: 'lectern', id: 'sp_inscripcion', x: ROOM_X, label: (S) => S.run.taken.inscripcion ? 'Inscripción gastada' : 'Leer la inscripción', promptH: 50,
    interact: async (scene) => {
      const G = scene.G, S = G.state;
      if (S.run.taken.inscripcion) { await scene.say(['La inscripción ya se ha borrado.']); return; }
      const known = S.codex.filter(c => GENERATORS[c]);
      const concept = pickConcept(S, known) || 'echo';
      const ch = makeChallenge(concept, rngFor(S.run, f, 5), { flavor: 'Una inscripción en la pared de la Espiral, a medio borrar.' });
      await scene.say(['Ordo: Una sola oportunidad. Si la tinta no cuadra, la inscripción se borra y te quema un poco los dedos.']);
      S.run.taken.inscripcion = true;
      S.run.stats.code++;
      const r = await solve(scene, { kicker: `Inscripción · piso ${f}`, ...ch });
      if (r.ok) { S.run.stats.codeOk++; await chooseLaw(scene, 'La inscripción se completa y se separa de la pared en tres Leyes.'); }
      else { const d = Math.ceil(S.player.hpMax * 0.1); S.player.hp = Math.max(1, S.player.hp - d); G.audio.play('heavy', { vol: 0.5 }); G.ui.toast('La tinta quema', `-${d} de vida`); }
      scene.refreshHud(); G.game.autosave();
    },
    draw: (c, scene, e, cam) => {
      const x = Math.round(e.x - cam), g = scene.area.ground, used = scene.G.state.run.taken.inscripcion;
      c.fillStyle = '#2a2430'; c.fillRect(x - 4, g - 30, 8, 30); c.fillRect(x - 10, g - 4, 20, 4);
      c.fillStyle = used ? '#4a4450' : '#cdb8f0'; c.fillRect(x - 12, g - 36, 24, 8);
      if (!used) glow(c, x, g - 32, 34, 'rgba(165,133,214,ALPHA)', 0.25 + Math.sin(scene.t * 2 + 1) * 0.07);
    },
  };
}

function merchant(f) {
  return {
    type: 'npc', id: 'sp_mercader', x: ROOM_X, anim: 'en.wizard.idle', face: -1, label: 'Comerciar', promptH: 70,
    interact: async (scene) => {
      const G = scene.G, S = G.state;
      await scene.say(['Mercader: Ecos por cosas. Las cosas no suben contigo si caes. Los ecos tampoco. Así que gástalos.']);
      for (;;) {
        const piece = S.run.taken.pieza ? null : (S.run.offer = S.run.offer || rollGear(S, rngFor(S.run, f, 9), 1));
        const shop = [...shopFor(f).filter(o => !(o.id === 'ley' && S.run.taken.ley)), ...(piece && EQUIPMENT[piece] ? [{ id: 'pieza', label: EQUIPMENT[piece].name, price: 90 + f * 8 + (GRAR[EQUIPMENT[piece].rarity].rank) * 70 }] : [])];
        const [v] = await scene.say([{ who: null, text: `Tienes ${S.player.ecos} ecos.`, choices: [...shop.map(o => ({ label: `${o.label} · ${o.price}`, value: o.id, note: S.player.ecos < o.price ? 'No te llega' : '' })), { label: 'Nada más', value: 'no' }] }]);
        const o = shop.find(x => x.id === v);
        if (!o) break;
        if (S.player.ecos < o.price) { G.audio.play('ui_deny'); await scene.say(['Mercader: Con eso no me llega ni para mirar.']); continue; }
        S.player.ecos -= o.price; G.audio.play('coins', { vol: 0.6 });
        if (o.id === 'tonico' || o.id === 'eter') G.game.addItem(o.id, 1);
        else if (o.id === 'cura') { S.player.hp = Math.min(S.player.hpMax, S.player.hp + Math.ceil(S.player.hpMax * 0.4)); G.ui.toast('Remiendo', 'Vida restaurada'); }
        else if (o.id === 'pieza') { S.run.taken.pieza = true; G.game.addItem(S.run.offer); }
        else if (o.id === 'ley') { S.run.taken.ley = true; const ids = offerLaws(S, rngFor(S.run, f, 6), 1); if (ids[0]) { grantLaw(S, ids[0]); G.ui.toast('Ley de la Espiral', LAWS[ids[0]].name, { cyan: true, life: 4 }); } }
        scene.refreshHud();
      }
    },
  };
}

function door(type, x, f) {
  const R = ROOMS[type];
  return {
    type: 'door', id: 'sp_door_' + type, x, promptH: 74,
    label: `Piso ${f + 1} · ${R.name}`,
    hidden: (S) => !S.run.cleared,
    interact: async (scene) => {
      const G = scene.G, S = G.state;
      const [v] = await scene.say([{ who: null, text: `${R.name}: ${R.desc}`, choices: [{ label: `Subir al piso ${f + 1}`, value: 'si' }, { label: 'Todavía no', value: 'no' }] }]);
      if (v !== 'si') return;
      advance(S.run, type);
      S.defeated = {};
      G.audio.play('door', { vol: 0.6 });
      await G.game.goto('espiral', 60, { face: 1 });
    },
    draw: (c, scene, e, cam) => {
      const S = scene.G.state, x = Math.round(e.x - cam), g = scene.area.ground, open = S.run.cleared;
      c.fillStyle = '#0b0910'; c.beginPath(); c.moveTo(x - 16, g); c.lineTo(x - 16, g - 44); c.arc(x, g - 44, 16, Math.PI, 0); c.lineTo(x + 16, g); c.fill();
      c.strokeStyle = open ? R.color.replace('ALPHA', '0.9') : '#2a2430'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x - 16, g); c.lineTo(x - 16, g - 44); c.arc(x, g - 44, 16, Math.PI, 0); c.lineTo(x + 16, g); c.stroke();
      if (open) {
        glow(c, x, g - 34, 30, R.color, 0.28 + Math.sin(scene.t * 2.4 + x) * 0.08);
        c.fillStyle = R.color.replace('ALPHA', '0.95'); c.font = '7px serif'; c.textAlign = 'center'; c.fillText(R.name.toUpperCase(), x, g - 64);
      }
    },
  };
}

// ═══════════════ Arranque, muerte y tablero ═══════════════
// Lo que Vey trae de la historia: nivel, atributos, técnicas, Códice y maestría. El equipo y los objetos no.
function baseFromStory() {
  const st = loadGame();
  const S = newState('errante');
  if (st) {
    for (const k of ['level', 'hpMax', 'focoMax', 'atk', 'def', 'oath']) S.player[k] = st.player[k];
    for (const k of Object.keys(st.flags || {})) if (k.startsWith('tut')) S.flags[k] = st.flags[k];
    S.techniques = st.techniques.slice(); S.inscribed = (st.inscribed || []).slice();
    S.codex = st.codex.slice(); S.mastery = JSON.parse(JSON.stringify(st.mastery || {}));
    S.forged = JSON.parse(JSON.stringify(st.forged || [])); S.techProgress = JSON.parse(JSON.stringify(st.techProgress || {}));
    S.equipment.weapon = st.equipment?.weapon === 'hoja_ceniza' || !st.equipment?.weapon ? 'hoja_ceniza' : st.equipment.weapon;
    if (S.equipment.weapon !== 'hoja_ceniza') S.inventory[S.equipment.weapon] = 1;
  }
  if (!st || !st.flags?.ch1_done) {
    for (const c of ['echo', 'variables', 'tipos', 'aritmetica', 'concat', 'comillas', 'constantes', 'booleanos', 'condicionales']) if (!S.codex.includes(c)) S.codex.push(c);
    for (const t of ['tajo', 'luz', 'eco']) if (!S.techniques.includes(t)) S.techniques.push(t);
    if (S.player.level < 3) Object.assign(S.player, { level: 3, hpMax: 76, focoMax: 26, atk: 12, def: 5 });
  }
  return S;
}

export function freshAscension(G, meta) {
  const S = baseFromStory();
  S.difficulty = G.settings.difficulty;
  S.mode = MODE;
  S.player.name = 'Vey'; S.flags.vey_nombrado = true;
  S.flags.ordo_met = true;
  S.player.hp = S.player.hpMax; S.player.foco = S.player.focoMax; S.player.ecos = 0;
  S.inventory = { ...S.inventory, tonico: 2, eter: 1 };
  S.meta = meta || { best: 0, runs: 0, totalFloors: 0 };
  S.run = newRun();
  S.area = 'espiral'; S.x = 60; S.areaName = 'La Espiral';
  S.lantern = { area: 'espiral', x: 60 };
  return S;
}

export async function startSpiral(G, fresh) {
  const saved = loadGame(MODE);
  let S;
  if (saved && saved.run && !fresh) S = saved;
  else S = freshAscension(G, saved?.meta);
  G.state = S; bindSpiral(S);
  const { setHero } = await import('../engine/assets.js');
  const { Game } = await import('../world/game.js');
  setHero();
  G.game = new Game(G);
  saveGame(S);
  G.game.goto('espiral', S.run.floor === 1 && !S.run.cleared ? 60 : (S.x || 60), { face: 1 });
}

// Muerte: la ascensión se cierra, se apunta el récord y empieza otra desde el primer escalón
export async function spiralDeath(G, cfg) {
  const old = G.state;
  old.stats.deaths++;
  const isBest = recordDeath(old.meta, old.run, [...new Set(cfg.enemies.map(id => ENEMIES[id]?.name || id))].join(', '));
  const last = old.meta.last;
  const S = freshAscension(G, old.meta);
  S.playtime = old.playtime; S.stats = old.stats;
  // la maestría que ganaste practicando en la Espiral sí se queda
  S.mastery = old.mastery;
  S.run.intro = true;   // Ordo ya lo explicó: el resumen ocupa su lugar
  G.state = S; bindSpiral(S);
  saveGame(S);
  await G.game.goto('espiral', 60, { face: 1, silent: true, after: (scene) => showSummary(scene, last, isBest) });
}

async function showSummary(scene, last, isBest) {
  const G = scene.G;
  const counts = {}; for (const l of last.laws) counts[l] = (counts[l] || 0) + 1;
  const card = G.ui.add(el('div', 'doc-ovl', `<div class="panel np-stone" style="text-align:center">
    <div class="np-kick">La ascensión termina</div><div class="np-h1">Piso ${last.floor}</div>
    ${isBest ? '<div class="np-kick" style="color:var(--gold-hi)">Nuevo récord</div>' : ''}<div class="np-div"></div>
    <p>Victorias: <b>${last.stats.wins}</b> · Ventanas de código superadas: <b>${last.stats.codeOk}</b><br>
    Leyes: ${last.laws.length ? Object.entries(counts).map(([id, n]) => esc(LAWS[id].name) + (n > 1 ? ' ×' + n : '')).join(', ') : 'ninguna'}<br>
    Caíste ante: ${esc(last.cause)}</p>
    <p class="hint">Pulsa <span class="np-key">Enter</span> para volver al primer escalón</p></div>`));
  await new Promise(res => { const off = G.input.onKey((e) => { if (e.code === 'Enter' || e.code === 'Space') { off(); res(); } }); });
  card.remove();
  await scene.say(['Ordo: Otra vez desde abajo. La escalera es la misma; las puertas, no.']);
}

export function showSpiralBoard(G, onClose, onStart) {
  const saved = loadGame(MODE);
  const meta = saved?.meta || {};
  const active = saved?.run;
  const ov = el('div', 'doc-ovl');
  ov.innerHTML = `<div class="panel np-stone"><div class="np-h1">El Castillo Infinito</div><div class="np-kick">La Espiral · roguelike</div><div class="np-div"></div>
    <p>Una escalera que no termina. Cada piso se genera al subir: eliges puerta (combate, élite, tesoro, fuente, inscripción de código, mercader) y cada cinco pisos espera un guardián.
    Las <b>Leyes</b> que ganas mejoran a Vey hasta que cae. Al caer, todo se pierde menos tu récord y lo que has practicado.</p>
    <p>Vey entra con su nivel, sus técnicas y su Códice de la historia. Los retos salen de los conceptos que conoces, con más peso los que dominas peor.</p>
    <p>Récord: <b>piso ${meta.best || 0}</b> · Ascensiones: <b>${meta.runs || 0}</b>${active ? ` · En curso: <b>piso ${active.floor}</b>` : ''}</p>
    <div class="tr-acts"></div>
    <div class="np-hints hint"><span><span class="np-key">←</span><span class="np-key">→</span> Elegir</span><span><span class="np-key">Enter</span> Entrar</span><span><span class="np-key">Esc</span> Volver</span></div></div>`;
  G.ui.add(ov);
  const acts = [];
  if (active) acts.push({ label: `Seguir subiendo (piso ${active.floor})`, fresh: false });
  acts.push({ label: active ? 'Abandonar y empezar otra' : 'Empezar la ascensión', fresh: true });
  let sel = 0, confirm = false;
  const host = ov.querySelector('.tr-acts');
  host.style.cssText = 'display:flex;gap:calc(var(--u)*4);justify-content:center;margin-top:calc(var(--u)*6)';
  const render = () => {
    host.innerHTML = acts.map((a, i) => `<button class="np-btn ${i === sel ? 'sel' : ''}" data-i="${i}">${icon(a.fresh ? 'vortex' : 'lantern')} ${esc(confirm && a.fresh && active ? '¿Abandonar la ascensión? Enter' : a.label)}</button>`).join('');
    host.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { sel = +b.dataset.i; choose(); }));
  };
  const choose = () => {
    const a = acts[sel];
    if (a.fresh && active && !confirm) { confirm = true; G.audio.play('ui_deny', { vol: 0.5 }); render(); return; }
    // abandonar cuenta como una ascensión terminada
    if (a.fresh && active) { recordDeath(saved.meta = saved.meta || {}, saved.run, 'abandono'); saved.run = null; saveGame(saved); }
    off(); ov.remove(); G.audio.play('ui_ok', { vol: 0.6 }); G.input.clear();
    onStart && onStart(a.fresh);
  };
  render();
  const off = G.input.onKey((e) => {
    if (['Escape', 'Backspace', 'KeyX'].includes(e.code)) close();
    else if (['ArrowLeft', 'KeyA'].includes(e.code)) { sel = (sel - 1 + acts.length) % acts.length; confirm = false; render(); }
    else if (['ArrowRight', 'KeyD'].includes(e.code)) { sel = (sel + 1) % acts.length; confirm = false; render(); }
    else if (['Enter', 'Space'].includes(e.code)) choose();
  });
  function close() { off(); ov.remove(); G.audio.play('ui_back', { vol: 0.5 }); G.input.clear(); onClose && onClose(); }
  void hasSave;
}
