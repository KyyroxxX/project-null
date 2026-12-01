// Entrada: acciones abstractas sobre teclado. Se ignora mientras se escribe en el Grimorio.
const BINDS = {
  left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
  confirm: ['Enter', 'Space', 'KeyZ'], cancel: ['Escape', 'Backspace', 'KeyX'],
  interact: ['KeyE', 'Enter'], attack: ['KeyJ', 'KeyF'], dodge: ['Space', 'ShiftLeft', 'ShiftRight'],
  menu: ['Tab', 'KeyM', 'Escape'], journal: ['KeyJ'], editor: ['KeyG'],
};

export class Input {
  constructor() {
    this.held = new Set(); this.hit = new Set(); this.anyHit = false; this.listeners = [];
    addEventListener('keydown', (e) => {
      if (this.isTyping(e)) return;
      if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace'].includes(e.code)) e.preventDefault();
      if (!e.repeat) { this.hit.add(e.code); this.anyHit = true; }
      this.held.add(e.code);
      for (const l of this.listeners) l(e);
    });
    addEventListener('keyup', (e) => this.held.delete(e.code));
    addEventListener('blur', () => this.held.clear());
    addEventListener('pointerdown', () => { this.anyHit = true; });
  }
  isTyping(e) {
    const t = e.target;
    return t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.isContentEditable);
  }
  down(action) { return BINDS[action].some(k => this.held.has(k)); }
  pressed(action) { return BINDS[action].some(k => this.hit.has(k)); }
  key(code) { return this.hit.has(code); }
  axisX() { return (this.down('right') ? 1 : 0) - (this.down('left') ? 1 : 0); }
  endFrame() { this.hit.clear(); this.anyHit = false; }
  clear() { this.hit.clear(); this.held.clear(); }
  onKey(fn) { this.listeners.push(fn); return () => { this.listeners = this.listeners.filter(x => x !== fn); }; }
}
