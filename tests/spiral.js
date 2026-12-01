// El Castillo Infinito: generación determinista, puertas, escalado, Leyes y récord.
import { ROOMS, BANDS, LAWS, SAFE_GUARDIANS, bandOf, scaleFor, encounterFor, doorsFor, isGuardianFloor, offerLaws, grantLaw, newRun, advance, recordDeath, shopFor, rngFor } from '../src/modes/spiralRun.js';
import { ENEMIES } from '../src/combat/enemies.js';
import { readFileSync } from 'node:fs';
// bosses.js necesita el DOM: se comprueba su texto
const BOSS_SRC = readFileSync(new URL('../src/combat/bosses.js', import.meta.url), 'utf8');
const hasChallenge = (id) => { const i = BOSS_SRC.indexOf(`\n  ${id}: {`); if (i < 0) return false; const j = BOSS_SRC.indexOf('\n  },', i); return BOSS_SRC.slice(i, j).includes('challenge('); };

let ok = 0, bad = 0;
const t = (name, cond, extra = '') => { if (cond) ok++; else { bad++; console.log('✗', name, extra); } };

// enemigos y guardianes existen
for (const b of BANDS) {
  for (const id of [...b.pool, ...b.elite, ...[].concat(b.guardian)]) t(`enemigo ${id} existe`, !!ENEMIES[id]);
  for (const g of [].concat(b.guardian)) t(`guardián ${g} tiene reto propio`, SAFE_GUARDIANS.includes(g) && hasChallenge(g));
}

// determinismo: misma semilla, mismos pisos
const a = newRun(12345), b = newRun(12345), c = newRun(999);
let same = true, diff = false;
for (let f = 1; f <= 40; f++) {
  if (JSON.stringify(doorsFor(a, f)) !== JSON.stringify(doorsFor(b, f)) || JSON.stringify(encounterFor(a, f, 'combate')) !== JSON.stringify(encounterFor(b, f, 'combate'))) same = false;
  if (JSON.stringify(doorsFor(a, f)) !== JSON.stringify(doorsFor(c, f))) diff = true;
}
t('misma semilla → mismos pisos', same);
t('otra semilla → otras puertas', diff);

// puertas: siempre una pelea; guardián cada cinco pisos y como única puerta
let allFight = true, guardOk = true, sizes = true, noEarlyMerchant = true;
for (let seed = 1; seed <= 60; seed++) {
  const r = newRun(seed * 7777);
  for (let f = 1; f <= 30; f++) {
    const d = doorsFor(r, f);
    if (!d.some(x => ROOMS[x].fight)) allFight = false;
    if (isGuardianFloor(f + 1) !== (d.length === 1 && d[0] === 'guardian')) guardOk = false;
    if (d.length < 1 || d.length > 3 || new Set(d).size !== d.length) sizes = false;
    if (f + 1 < 4 && d.includes('mercader')) noEarlyMerchant = false;
  }
}
t('toda elección incluye una pelea', allFight);
t('guardián en los pisos 5, 10, 15…', guardOk);
t('de 1 a 3 puertas distintas', sizes);
t('sin mercader antes del piso 4', noEarlyMerchant);

// encuentros
const r0 = newRun(4242);
t('piso 1: entre 1 y 2 enemigos', [1, 2].includes(encounterFor(r0, 1, 'combate').length));
let maxN = 0; for (let f = 1; f <= 30; f++) maxN = Math.max(maxN, encounterFor(r0, f, 'combate').length);
t('pisos altos llegan a 3 enemigos', maxN === 3, maxN);
t('guardián del piso 5 es el Copista', encounterFor(r0, 5, 'guardian')[0] === 'copista');
t('tramo del piso 7 es la Torre', bandOf(7).id === 'torre');
t('la Espiral da la vuelta tras el piso 25', bandOf(26).id === 'archivo');

// escalado sin techo y monótono
let mono = true; for (let f = 2; f <= 80; f++) { const p = scaleFor(f - 1, 'combate'), q = scaleFor(f, 'combate'); if (!(q.hp > p.hp && q.dmg > p.dmg && q.reward > p.reward)) mono = false; }
t('escalado crece en cada piso', mono);
t('piso 1 sin escalar', scaleFor(1, 'combate').hp === 1 && scaleFor(1, 'combate').dmg === 1);
t('la élite es más dura', scaleFor(8, 'elite').hp > scaleFor(8, 'combate').hp);

// Leyes
const S = { player: { atk: 10, def: 5, hp: 50, hpMax: 60, foco: 10, focoMax: 20 }, run: newRun(1) };
grantLaw(S, 'filo'); grantLaw(S, 'savia'); grantLaw(S, 'reloj'); grantLaw(S, 'reloj'); grantLaw(S, 'pulso');
t('filo: +3 ataque', S.player.atk === 13);
t('savia: +20 vida máxima y cura', S.player.hpMax === 80 && S.player.hp === 70);
t('reloj se acumula', S.run.time === 0.3, S.run.time);
t('pulso: +2 foco por perfecta', S.run.perfectFoco === 2);
grantLaw(S, 'segunda');
let neverRepeat = true; for (let i = 0; i < 50; i++) if (offerLaws(S, rngFor(S.run, i, 3)).includes('segunda')) neverRepeat = false;
t('una Ley única no se vuelve a ofrecer', neverRepeat);
t('se ofrecen tres Leyes distintas', new Set(offerLaws(S, rngFor(S.run, 1, 3))).size === 3);
t('toda Ley tiene nombre y descripción', Object.values(LAWS).every(l => l.name && l.desc));

// avanzar y morir
const run = newRun(5);
advance(run, 'fuente');
t('avanzar sube de piso', run.floor === 2 && run.room === 'fuente');
t('una sala sin pelea empieza despejada', run.cleared === true);
advance(run, 'elite');
t('una sala con pelea empieza cerrada', run.cleared === false);
const meta = { best: 2, runs: 0 };
t('récord nuevo', recordDeath(meta, run, 'X') === true && meta.best === 3 && meta.runs === 1);
run.floor = 1;
t('sin récord nuevo', recordDeath(meta, run, 'Y') === false && meta.best === 3 && meta.runs === 2 && meta.last.cause === 'Y');
t('el mercader sube precios', shopFor(10)[0].price > shopFor(1)[0].price);

console.log(`spiral: ${ok} ok, ${bad} fallos`);
if (bad) process.exit(1);
