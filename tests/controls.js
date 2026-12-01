// Controles: los valores por defecto no chocan, reasignar intercambia en vez de duplicar y ninguna acción se queda sin tecla.
import { ACTIONS, resolveBindings, conflicts, assign, clearSlot, keyLabel } from '../src/engine/bindings.js';

let ok = 0, bad = 0;
const t = (name, cond, extra = '') => { if (cond) ok++; else { bad++; console.log('✗', name, extra); } };

const def = resolveBindings();
t('los controles por defecto no tienen conflictos', conflicts(def).length === 0, JSON.stringify(conflicts(def)));
t('WASD: A y D mueven', def.left.includes('KeyA') && def.right.includes('KeyD'));
t('E interactúa', def.interact[0] === 'KeyE');
t('I, C, K, M, J abren secciones', ['inventory', 'character', 'skills', 'map', 'journal'].every((a, i) => def[a][0] === ['KeyI', 'KeyC', 'KeyK', 'KeyM', 'KeyJ'][i]));
t('Esc abre la pausa', def.pause.includes('Escape'));
t('1 y 2 son consumibles rápidos', def.potion[0] === 'Digit1' && def.ether[0] === 'Digit2');
t('ratón: izquierdo ligero, derecho pesado', def.light.includes('Mouse0') && def.heavy.includes('Mouse2'));
t('ratón: izquierdo esquiva, derecho para', def.dodge.includes('Mouse0') && def.parry.includes('Mouse2'));
t('todas las acciones tienen tecla', ACTIONS.every(a => def[a.id].length >= 1));
t('las teclas fijas de menú existen', def.confirm.includes('Enter') && def.cancel.includes('Escape'));

// F es golpe en el mapa y parada en combate: contextos distintos, no es conflicto
t('F en mapa y en combate no choca', def.attack.includes('KeyF') && def.parry.includes('KeyF'));

// reasignar a una tecla ocupada en el mismo ámbito intercambia
let r = assign({}, 'interact', 0, 'KeyI');
let b = resolveBindings(r.custom);
t('interactuar pasa a I', b.interact[0] === 'KeyI');
t('inventario recibe la E vieja', b.inventory.includes('KeyE'), JSON.stringify(b.inventory));
t('sin conflictos tras el intercambio', conflicts(b).length === 0, JSON.stringify(conflicts(b)));
t('se informa del intercambio', r.swapped && r.swapped.with === 'inventory' && r.swapped.gave === 'KeyE');

// en otro ámbito no se toca nada
r = assign({}, 'light', 0, 'KeyE');
b = resolveBindings(r.custom);
t('E como golpe ligero no quita E a interactuar', b.light[0] === 'KeyE' && b.interact[0] === 'KeyE' && !r.swapped);

// ranura vacía + tecla ocupada: la otra acción la pierde pero conserva otra
r = assign({}, 'ether', 1, 'KeyR');
b = resolveBindings(r.custom);
t('R pasa a tinta viva', b.ether.includes('KeyR'));
t('el tónico pierde R pero sigue con 1', !b.potion.includes('KeyR') && b.potion.includes('Digit1'));

// borrar
let c = clearSlot({}, 'potion', 1);
t('se puede borrar la segunda tecla', resolveBindings(c).potion.join() === 'Digit1');
c = clearSlot(c, 'potion', 0);
t('la última tecla no se borra', resolveBindings(c).potion.join() === 'Digit1');

t('etiquetas legibles', keyLabel('Space') === 'Espacio' && keyLabel('KeyQ') === 'Q' && keyLabel('Digit3') === '3' && keyLabel('Mouse2') === 'Clic der.');

console.log(`controles: ${ok} ok, ${bad} fallos`);
if (bad) process.exit(1);
