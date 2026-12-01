// Lista de menú con cursor rombo: teclado y ratón, sonidos, opciones deshabilitadas con nota.
import { el, esc } from './dom.js';

export class MenuList {
  // items: [{ label, note?, disabled?, value?, action? }]
  constructor(G, items, opts = {}) {
    this.G = G; this.items = items; this.opts = opts;
    this.sel = Math.max(0, items.findIndex(i => !i.disabled));
    this.el = el('ul', (opts.list || 'menu-list') + (opts.cls ? ' ' + opts.cls : ''));
    this.active = true;
    this.render();
  }
  render() {
    this.el.innerHTML = '';
    this.items.forEach((it, i) => {
      const li = el('li', (i === this.sel ? 'sel ' : '') + (it.disabled ? 'disabled dim' : ''), (it.labelHtml ?? esc(it.label)) + (it.note ? `<span class="note">${esc(it.note)}</span>` : ''));
      li.style.setProperty('--i', i);
      li.addEventListener('mouseenter', () => { if (this.active && this.sel !== i) { this.sel = i; this.G.audio.play('ui_move', { vol: 0.4 }); this.refresh(); } });
      li.addEventListener('click', () => { if (this.active) { this.sel = i; this.refresh(); this.choose(); } });
      this.el.appendChild(li);
    });
  }
  refresh() { [...this.el.children].forEach((li, i) => li.classList.toggle('sel', i === this.sel)); this.opts.onMove && this.opts.onMove(this.items[this.sel], this.sel); }
  move(d) {
    const n = this.items.length;
    this.sel = (this.sel + d + n) % n;
    this.G.audio.play('ui_move', { vol: 0.45 });
    this.refresh();
  }
  choose() {
    const it = this.items[this.sel];
    if (it.disabled) { this.G.audio.play('ui_deny', { vol: 0.5 }); this.opts.onDenied && this.opts.onDenied(it); return; }
    this.G.audio.play('ui_ok', { vol: 0.6 });
    if (it.action) it.action(it);
    else this.opts.onSelect && this.opts.onSelect(it, this.sel);
  }
  update() {
    if (!this.active) return;
    const inp = this.G.input;
    const h = this.opts.horizontal;
    if (inp.pressed('up') || (h && inp.pressed('left'))) this.move(-1);
    else if (inp.pressed('down') || (h && inp.pressed('right'))) this.move(1);
    else if (inp.pressed('confirm')) this.choose();
    else if (inp.pressed('cancel') && this.opts.onCancel) { this.G.audio.play('ui_back', { vol: 0.5 }); this.opts.onCancel(); }
  }
}
