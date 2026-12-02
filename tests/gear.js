// Equipo: cada pieza tiene icono propio, datos completos y forma de conseguirse; las estadísticas se suman bien.
import { readFileSync, readdirSync } from 'node:fs';
import { EQUIPMENT, SLOTS, RARITY, SETS, gearStats, equip, unequip, lootPool } from '../src/combat/gear.js';
import { FAMILIES } from '../src/combat/weapons.js';
import { ITEM_ICONS } from '../src/ui/itemIcons.js';
import { ITEMS } from '../src/combat/items.js';

let ok = 0, bad = 0;
const t = (name, cond, extra = '') => { if (cond) ok++; else { bad++; console.log('✗', name, extra); } };

const ids = Object.keys(EQUIPMENT);
t('hay al menos 50 piezas', ids.length >= 50, ids.length);
for (const id of ids) {
  const E = EQUIPMENT[id];
  t(`${id}: ranura válida`, SLOTS.includes(E.slot));
  t(`${id}: rareza válida`, !!RARITY[E.rarity]);
  t(`${id}: icono propio`, !!ITEM_ICONS['it_' + id]);
  t(`${id}: nombre, efecto y trasfondo`, E.name && E.desc && E.lore);
  if (E.slot === 'weapon') t(`${id}: familia existe`, !!FAMILIES[E.family]);
}
// ningún icono repetido entre objetos distintos
const map = readFileSync(new URL('../tools/item-icons.txt', import.meta.url), 'utf8').trim().split(/\r?\n/).map(l => l.trim().split(/\s+/)[1]);
t('ningún objeto comparte icono', new Set(map).size === map.length);
t('los consumibles tienen icono propio', !!ITEM_ICONS.it_tonico && !!ITEM_ICONS.it_eter);
t('cada rareza tiene piezas', Object.keys(RARITY).every(r => ids.some(id => EQUIPMENT[id].rarity === r)));
t('las diez ranuras tienen piezas', SLOTS.every(s => ids.some(id => EQUIPMENT[id].slot === s)));
t('seis familias de arma con piezas', ['espada', 'daga', 'espadon', 'hacha', 'lanza', 'baston'].every(f => ids.some(id => EQUIPMENT[id].family === f)));
for (const [sid, set] of Object.entries(SETS)) t(`conjunto ${sid}: piezas existen`, set.pieces.every(p => EQUIPMENT[p]?.set === sid));

// cada pieza se puede conseguir: cofre/recompensa en el código o botín de la Espiral
const src = (dir) => readdirSync(new URL(dir, import.meta.url)).filter(f => f.endsWith('.js')).map(f => readFileSync(new URL(dir + f, import.meta.url), 'utf8')).join('\n');
const all = src('../src/world/areas/') + src('../src/narrative/') + src('../src/world/');
const deep = lootPool(99);
for (const id of ids) {
  if (id === 'hoja_ceniza') continue;
  t(`${id}: se puede conseguir`, all.includes(`'${id}'`) || all.includes(`.${id} = 1`) || deep.includes(id));
}

// estadísticas
const S = { player: { hp: 50, hpMax: 60, foco: 10, focoMax: 20 }, equipment: { weapon: 'hoja_ceniza' }, inventory: {} };
equip(S, 'coraza_corazon');
t('equipar sube la vida máxima', S.player.hpMax === 85 && S.player.hp === 75, `${S.player.hp}/${S.player.hpMax}`);
equip(S, 'jubon_cuero');
t('cambiar de torso resta la vida de la anterior', S.player.hpMax === 60 && S.player.hp <= 60);
equip(S, 'colgante_gema');
t('foco máximo', S.player.focoMax === 26);
unequip(S, 'amulet');
t('quitar devuelve el foco', S.player.focoMax === 20 && !S.equipment.amulet);
t('el arma no se puede quitar', unequip(S, 'weapon') === false && S.equipment.weapon === 'hoja_ceniza');
for (const id of ['yelmo_vigia', 'coraza_vigia']) equip(S, id);
let g = gearStats(S);
t('dos piezas del conjunto: +2 defensa', g.def === 2 + 4 + 2, g.def);
for (const id of ['brazales_vigia', 'grebas_vigia']) equip(S, id);
g = gearStats(S);
t('cuatro piezas: tiempo y foco por perfecta', Math.abs(g.time - 0.15) < 1e-9 && g.perfectFoco === 2, JSON.stringify(g));
equip(S, 'escudo_votivo'); equip(S, 'cota_sal');
g = gearStats(S);
t('las resistencias se multiplican', Math.abs(g.resist.fuego - 0.3) < 1e-9, g.resist.fuego);
t('cambiar una pieza del conjunto pierde el bonus de 4 y el inconveniente resta', Math.abs(g.time - (-0.05)) < 1e-9, g.time);
const before = gearStats(S).perfectFoco;
S.run = { perfectFoco: 2 };
t('las Leyes de la Espiral se suman', gearStats(S).perfectFoco === before + 2);
t('la Espiral no da legendarios en el piso 1', lootPool(1).every(id => EQUIPMENT[id].rarity === 'comun'));
t('la Espiral nunca da piezas de la historia final', !lootPool(99).includes('espada_declarada'));
t('consumibles siguen existiendo', ITEMS.tonico && ITEMS.eter);

// equipar y quitar al azar 500 veces no deja rastro en la vida ni el foco máximos
{
  const T = { player: { hp: 60, hpMax: 60, foco: 20, focoMax: 20 }, equipment: { weapon: 'hoja_ceniza' }, inventory: {} };
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let k = 0; k < 500; k++) { const id = ids[Math.floor(rnd() * ids.length)]; if (rnd() < 0.2) unequip(T, EQUIPMENT[id].slot); else equip(T, id); }
  for (const s of SLOTS) unequip(T, s);
  t('500 cambios de equipo no desvían la vida ni el foco máximos', T.player.hpMax === 60 && T.player.focoMax === 20, `${T.player.hpMax}/${T.player.focoMax}`);
  t('la vida nunca supera el máximo', T.player.hp <= T.player.hpMax && T.player.foco <= T.player.focoMax);
}
console.log(`equipo: ${ok} ok, ${bad} fallos`);
if (bad) process.exit(1);
