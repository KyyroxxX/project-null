// Controles: cada acción tiene nombre, contexto y teclas (también botones del ratón: Mouse0 izquierdo, Mouse2 derecho).
// Las teclas se pueden reasignar en Ajustes → Controles y se guardan con los ajustes.
// Un conflicto solo existe dentro del mismo contexto: F puede ser «golpe en el mapa» y «parar» en combate a la vez.

export const CONTEXTS = { explore: 'Exploración', menus: 'Accesos directos', chain: 'Combate · ataque', defense: 'Combate · defensa' };

export const ACTIONS = [
  { id: 'left', ctx: 'explore', label: 'Moverse a la izquierda', def: ['KeyA', 'ArrowLeft'] },
  { id: 'right', ctx: 'explore', label: 'Moverse a la derecha', def: ['KeyD', 'ArrowRight'] },
  { id: 'sprint', ctx: 'explore', label: 'Correr (mantener)', def: ['ShiftLeft', 'ShiftRight'] },
  { id: 'dash', ctx: 'explore', label: 'Impulso', note: 'Un tramo corto muy rápido; atraviesa a los enemigos sin empezar el combate', def: ['Space', 'Mouse2'] },
  { id: 'interact', ctx: 'explore', label: 'Interactuar · hablar · leer', def: ['KeyE', 'Enter'] },
  { id: 'attack', ctx: 'explore', label: 'Golpe de iniciativa', note: 'Golpear primero al enemigo da ventaja en el combate', def: ['KeyF', 'Mouse0'] },
  { id: 'potion', ctx: 'explore', label: 'Beber un tónico', def: ['Digit1', 'KeyR'] },
  { id: 'ether', ctx: 'explore', label: 'Beber tinta viva', def: ['Digit2'] },
  { id: 'pause', ctx: 'menus', label: 'Pausa · Folio', def: ['Escape', 'Tab'] },
  { id: 'inventory', ctx: 'menus', label: 'Inventario', def: ['KeyI'] },
  { id: 'character', ctx: 'menus', label: 'Personaje y equipo', def: ['KeyC'] },
  { id: 'skills', ctx: 'menus', label: 'Constelación (lo que dominas)', def: ['KeyK'] },
  { id: 'map', ctx: 'menus', label: 'Mapa', def: ['KeyM'] },
  { id: 'journal', ctx: 'menus', label: 'Diario de misiones', def: ['KeyJ'] },
  { id: 'light', ctx: 'chain', label: 'Golpe ligero', def: ['KeyJ', 'Mouse0'] },
  { id: 'heavy', ctx: 'chain', label: 'Golpe pesado', def: ['KeyK', 'Mouse2'] },
  { id: 'dodge', ctx: 'defense', label: 'Esquivar', def: ['Space', 'Mouse0'] },
  { id: 'parry', ctx: 'defense', label: 'Parar', def: ['KeyF', 'Mouse2'] },
];
export const BY_ID = Object.fromEntries(ACTIONS.map(a => [a.id, a]));
// los menús de exploración y los movimientos conviven en el mapa: no pueden compartir tecla
const SAME_SCOPE = { explore: ['explore', 'menus'], menus: ['explore', 'menus'], chain: ['chain'], defense: ['defense'] };

// Teclas fijas de navegación (no se reasignan: son las de cualquier menú)
export const FIXED = {
  up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
  confirm: ['Enter', 'Space', 'KeyZ'], cancel: ['Escape', 'Backspace', 'KeyX'],
};
// Teclas que no se pueden asignar (Esc siempre cancela una reasignación)
export const RESERVED = ['Escape'];

export function resolveBindings(custom = {}) {
  const out = { ...FIXED };
  for (const a of ACTIONS) out[a.id] = (custom[a.id] || a.def).filter(Boolean);
  return out;
}

// Conflictos: [{ code, a, b }] para acciones del mismo ámbito que comparten tecla
export function conflicts(binds) {
  const out = [];
  for (let i = 0; i < ACTIONS.length; i++) for (let j = i + 1; j < ACTIONS.length; j++) {
    const A = ACTIONS[i], B = ACTIONS[j];
    if (!SAME_SCOPE[A.ctx].includes(B.ctx)) continue;
    for (const code of binds[A.id] || []) if ((binds[B.id] || []).includes(code)) out.push({ code, a: A.id, b: B.id });
  }
  return out;
}

// Asigna `code` a la ranura `slot` de `action`. Si otra acción del mismo ámbito lo usaba, se le da la tecla vieja (intercambio).
export function assign(custom, action, slot, code) {
  const binds = resolveBindings(custom);
  const A = BY_ID[action];
  const cur = binds[action].slice();
  const old = cur[slot] || null;
  cur[slot] = code;
  const next = { ...custom, [action]: dedupe(cur) };
  let swapped = null;
  for (const B of ACTIONS) {
    if (B.id === action || !SAME_SCOPE[A.ctx].includes(B.ctx)) continue;
    const bk = resolveBindings(next)[B.id];
    const k = bk.indexOf(code);
    if (k < 0) continue;
    const nb = bk.slice();
    if (old && !nb.includes(old)) nb[k] = old; else nb.splice(k, 1);
    next[B.id] = dedupe(nb);
    swapped = { with: B.id, gave: old };
  }
  return { custom: next, swapped };
}
export function clearSlot(custom, action, slot) {
  const cur = resolveBindings(custom)[action].slice();
  if (cur.length <= 1) return custom;   // una acción nunca se queda sin tecla
  cur.splice(slot, 1);
  return { ...custom, [action]: cur };
}
const dedupe = (a) => a.filter((x, i) => x && a.indexOf(x) === i);

const NAMES = {
  Space: 'Espacio', Enter: 'Enter', Escape: 'Esc', Tab: 'Tab', Backspace: 'Retroceso', ShiftLeft: 'Mayús', ShiftRight: 'Mayús der.',
  ControlLeft: 'Ctrl', ControlRight: 'Ctrl der.', AltLeft: 'Alt', AltRight: 'Alt Gr', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓',
  Mouse0: 'Clic izq.', Mouse1: 'Clic central', Mouse2: 'Clic der.', Semicolon: 'Ñ', Quote: '´', BracketLeft: '`', BracketRight: '+', Backslash: 'Ç',
  Comma: ',', Period: '.', Slash: '-', Minus: "'", Equal: '¡', Backquote: 'º', IntlBackslash: '<', Delete: 'Supr', Insert: 'Insert', Home: 'Inicio', End: 'Fin', PageUp: 'RePág', PageDown: 'AvPág',
};
export function keyLabel(code) {
  if (!code) return '—';
  if (NAMES[code]) return NAMES[code];
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return 'Num ' + code.slice(6);
  return code;
}
// HTML de las teclas de una acción, para los avisos en pantalla
export function keysHtml(binds, action, max = 2) {
  return (binds[action] || []).slice(0, max).map(c => `<span class="np-key">${keyLabel(c)}</span>`).join('');
}
