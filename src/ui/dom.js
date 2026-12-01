// Utilidades de interfaz DOM: creación de elementos, avisos, títulos de zona.
export function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}
import { icon } from './icons.js';
const TOAST_ICON = { 'Obtenido': 'backpack', 'Códice': 'spellbook', 'Fragmento': 'scroll', 'Ecos': 'ecos', 'Ecos recuperados': 'ecos', 'Equipo': 'gauntlet', 'Equipado': 'gauntlet', 'Reliquia': 'hourglass', 'Arma': 'sword', 'Farol encendido': 'lantern', 'Farol del Índice': 'lantern', 'Misión': 'quill', 'Nueva técnica': 'sparkles', 'Técnica inscrita': 'sparkles', 'Folio': 'lantern', 'Sin tónicos': 'potion' };
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export class UI {
  constructor(root) {
    this.root = root;
    this.toasts = el('div', 'toast-area passive');
    root.appendChild(this.toasts);
  }
  add(node) { this.root.appendChild(node); return node; }
  clear(keepToasts = true) {
    for (const c of [...this.root.children]) if (!(keepToasts && c === this.toasts)) c.remove();
    if (!this.toasts.isConnected) this.root.appendChild(this.toasts);
  }
  toast(kicker, text, opts = {}) {
    const ic = opts.icon || (opts.cyan ? 'sparkles' : TOAST_ICON[kicker] || 'runestone');
    const t = el('div', 'toast2' + (opts.cyan ? ' cyan' : ''), `<span class="gem">${icon(ic)}</span><span class="tx"><span class="k">${esc(kicker)}</span><span class="v">${text}</span></span>`);
    t.style.setProperty('--life', (opts.life || 3.2) + 's');
    this.toasts.appendChild(t);
    setTimeout(() => t.remove(), ((opts.life || 3.2) + 0.6) * 1000);
  }
  areaTitle(name, sub) {
    const a = el('div', 'area2 passive', `<div class="k">◆ &nbsp;tierra descubierta&nbsp; ◆</div><div class="name">${esc(name)}</div><div class="np-div"></div><div class="sub">${esc(sub || '')}</div>`);
    this.root.appendChild(a);
    setTimeout(() => a.remove(), 4600);
  }
}
