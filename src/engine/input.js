// Entrada: acciones con nombre sobre teclado y ratón. Se ignora mientras se escribe en el Grimorio.
// Los botones del ratón se tratan como teclas (Mouse0 izquierdo, Mouse2 derecho) solo cuando se pulsa sobre la escena,
// nunca sobre un botón, una lista o un panel: un clic en la interfaz hace lo que dice la interfaz.
import { resolveBindings } from './bindings.js';

const UI_TARGETS = 'button, a, input, textarea, select, li, label, [data-i], [data-id], .np-btn, .cell, .tab, .srow, .grim-wrap, .doc-ovl, .fol2, .set-ovl, .dlg, .result, .cmdrow, .ttl .menu, .ttl .desc, .chooser, .np-tip';

export class Input {
  constructor() {
    this.held = new Set(); this.hit = new Set(); this.anyHit = false; this.listeners = [];
    this.binds = resolveBindings();
    addEventListener('keydown', (e) => {
      if (this.isTyping(e)) return;
      if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace'].includes(e.code)) e.preventDefault();
      if (!e.repeat) { this.hit.add(e.code); this.anyHit = true; }
      this.held.add(e.code);
      for (const l of this.listeners.slice()) l(e);
    });
    addEventListener('keyup', (e) => this.held.delete(e.code));
    addEventListener('blur', () => this.held.clear());
    addEventListener('pointerdown', () => { this.anyHit = true; });
    addEventListener('mousedown', (e) => {
      if (!this.onSurface(e.target)) return;
      const code = 'Mouse' + e.button;
      this.hit.add(code); this.held.add(code);
      const ev = { code, key: code, repeat: false, mouse: true, target: e.target, preventDefault() { e.preventDefault(); } };
      for (const l of this.listeners.slice()) l(ev);
    });
    addEventListener('mouseup', (e) => this.held.delete('Mouse' + e.button));
    // el clic derecho es una acción del juego, no el menú del navegador
    addEventListener('contextmenu', (e) => { if (this.onSurface(e.target)) e.preventDefault(); });
  }
  setBindings(binds) { this.binds = binds; }
  onSurface(t) { return !(t && t.closest && t.closest(UI_TARGETS)); }
  isTyping(e) {
    const t = e.target;
    return t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.isContentEditable);
  }
  codes(action) { return this.binds[action] || []; }
  is(action, code) { return this.codes(action).includes(code); }
  down(action) { return this.codes(action).some(k => this.held.has(k)); }
  pressed(action) { return this.codes(action).some(k => this.hit.has(k)); }
  key(code) { return this.hit.has(code); }
  axisX() { return (this.down('right') ? 1 : 0) - (this.down('left') ? 1 : 0); }
  endFrame() { this.hit.clear(); this.anyHit = false; }
  clear() { this.hit.clear(); this.held.clear(); }
  onKey(fn) { this.listeners.push(fn); return () => { this.listeners = this.listeners.filter(x => x !== fn); }; }
}
