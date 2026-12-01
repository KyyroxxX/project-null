// HUD del jugador: medallón con retrato, frasco de vida, cadena de foco, ecos, consumible rápido y objetivo contextual.
// Se reutiliza en exploración y en combate (variante 'battle' con Compás y estados).
import { el, esc } from './dom.js';
import { icon } from './icons.js';
import { livePortrait } from './portrait.js';
import { svgURL } from './theme.js';
import { OATHS } from '../combat/oaths.js';
import { XP_CURVE } from '../world/state.js';
import { ITEMS } from '../combat/items.js';
import { keyLabel } from '../engine/bindings.js';

const RING = svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs><radialGradient id="r" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#f0d898"/><stop offset=".6" stop-color="#c9a45c"/><stop offset="1" stop-color="#6e5530"/></radialGradient></defs>
  <circle cx="50" cy="50" r="46" fill="none" stroke="url(#r)" stroke-width="5"/>
  <circle cx="50" cy="50" r="49" fill="none" stroke="#2a2216" stroke-width="1"/>
  <circle cx="50" cy="50" r="42.5" fill="none" stroke="#2a2216" stroke-width="1.2"/>
  ${Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; const r1 = i % 6 === 0 ? 43.5 : 45, r2 = 48; return `<line x1="${50 + Math.cos(a) * r1}" y1="${50 + Math.sin(a) * r1}" x2="${50 + Math.cos(a) * r2}" y2="${50 + Math.sin(a) * r2}" stroke="#2a2216" stroke-width="${i % 6 === 0 ? 1.6 : .7}"/>`; }).join('')}
  <path d="M50 1.5 l3 3 l-3 3 l-3 -3z" fill="#f0d898"/></svg>`);

const CSS = `
.hud2 { position:absolute; left: calc(var(--u)*7); top: calc(var(--u)*6); display:flex; align-items:center; gap: calc(var(--u)*2); pointer-events:none; transition: opacity .35s var(--e-out), transform .35s var(--e-out); }
.hud2::before { content:''; position:absolute; left: calc(var(--u)*-12); top: calc(var(--u)*-10); right: calc(var(--u)*-30); bottom: calc(var(--u)*-12); background: radial-gradient(ellipse at 30% 45%, rgba(6,6,9,.72), rgba(6,6,9,0) 70%); z-index:-1; }
.hud2.hide { opacity:0; transform: translateY(calc(var(--u)*-4)); }
.hud2 .medal { position:relative; width: calc(var(--u)*36); height: calc(var(--u)*36); flex:none; }
.hud2 .medal .bg { position:absolute; inset: calc(var(--u)*3); border-radius:50%; background: radial-gradient(circle at 50% 35%, #3b3426, #15130f 70%); box-shadow: inset 0 0 calc(var(--u)*5) #000; overflow:hidden; }
.hud2 .medal canvas { position:absolute; inset:0; width:100%; height:100%; image-rendering: pixelated; }
.hud2 .medal .ring { position:absolute; inset:0; background: ${RING} center/100% 100% no-repeat; filter: drop-shadow(0 calc(var(--u)*1) calc(var(--u)*2) rgba(0,0,0,.8)); }
.hud2 .medal .lv { position:absolute; left:50%; bottom: calc(var(--u)*-2.5); transform: translateX(-50%); min-width: calc(var(--u)*11); padding: calc(var(--u)*.6) calc(var(--u)*2); text-align:center; font-family: 'Cinzel', serif; font-weight:700; font-size: calc(var(--u)*5); color: var(--coal);
  background: linear-gradient(180deg, var(--gold-hi), var(--gold) 60%, var(--bronze)); clip-path: polygon(15% 0, 85% 0, 100% 50%, 85% 100%, 15% 100%, 0 50%); }
.hud2 .medal .cps { position:absolute; left:50%; bottom: calc(var(--u)*-9); transform: translateX(-50%); display:flex; gap: calc(var(--u)*1.2); }
.hud2 .medal .cps i { width: calc(var(--u)*3.2); height: calc(var(--u)*3.2); transform: rotate(45deg); background: #121216; box-shadow: inset 0 0 0 1px var(--gold-dim); transition: background .2s, box-shadow .2s; }
.hud2 .medal .cps i.on { background: var(--gold-hi); box-shadow: 0 0 calc(var(--u)*3) var(--gold); }
.hud2 .medal .cps.full i { animation: cpsPulse 1s infinite; }
@keyframes cpsPulse { 50% { box-shadow: 0 0 calc(var(--u)*6) var(--gold-hi); } }
.hud2 .bars { display:flex; flex-direction:column; gap: calc(var(--u)*1.5); }
.hud2 .who { display:flex; align-items:baseline; gap: calc(var(--u)*3); font-family: 'Cinzel', serif; font-weight:700; letter-spacing:.2em; font-size: calc(var(--u)*5); color: var(--ivory); text-shadow: 0 1px 0 #000, 0 0 calc(var(--u)*3) #000; }
.hud2 .who small { font-family: var(--sc); font-weight:500; letter-spacing:.12em; font-size: calc(var(--u)*4); color: var(--gold); }
.hud2 .row { display:flex; align-items:center; gap: calc(var(--u)*2); }
.hud2 .row .ico { font-size: calc(var(--u)*5.4); filter: drop-shadow(0 1px 0 #000); }
.hud2 .row.hp .ico { color: var(--blood-hi); } .hud2 .row.fo .ico { color: var(--cyan); }
.hud2 .row .v { font-family: 'Cinzel', serif; font-weight:700; font-size: calc(var(--u)*4); color: var(--ivory); text-shadow: 0 1px 0 #000; min-width: calc(var(--u)*18); }
.hud2 .np-bar.hp { height: calc(var(--u)*5.2); }
.hud2 .np-bar.fo { height: calc(var(--u)*3.4); }
.hud2 .xp { width: calc(var(--u)*60); margin-left: calc(var(--u)*7.5); opacity:.8; }
.hud2 .status { display:flex; gap: calc(var(--u)*2); margin-left: calc(var(--u)*7.5); min-height: calc(var(--u)*5); }
.hud2 .status span { display:inline-flex; align-items:center; gap: calc(var(--u)*1); font-family: var(--sc); font-size: calc(var(--u)*3.8); color: var(--ivory-2); padding: 0 calc(var(--u)*2); background: rgba(10,10,14,.8); box-shadow: inset 0 0 0 1px rgba(201,164,92,.3); }
.hud2 .status span.null { color: #c9b3ea; box-shadow: inset 0 0 0 1px var(--null); }
.hud2 .status span.cyan { color: var(--cyan); }
.hud2 .hit { animation: hitShake .3s; } @keyframes hitShake { 25% { transform: translateX(calc(var(--u)*-2)); } 75% { transform: translateX(calc(var(--u)*2)); } }

.hud-ecos { position:absolute; right: calc(var(--u)*9); bottom: calc(var(--u)*8); display:flex; align-items:center; gap: calc(var(--u)*3); pointer-events:none; padding: calc(var(--u)*2) calc(var(--u)*5) calc(var(--u)*2) calc(var(--u)*3);
  background: linear-gradient(90deg, rgba(8,8,11,0), rgba(8,8,11,.85) 30%); transition: opacity .4s; }
.hud-ecos .ico { font-size: calc(var(--u)*9); color: var(--amber); filter: drop-shadow(0 0 calc(var(--u)*3) rgba(232,176,74,.5)); }
.hud-ecos .n { font-family: 'Cinzel', serif; font-weight:700; font-size: calc(var(--u)*8); color: var(--ivory); letter-spacing:.06em; text-shadow: 0 1px 0 #000; }
.hud-ecos .g { position:absolute; right: calc(var(--u)*5); top: calc(var(--u)*-6); font-family: 'Cinzel', serif; font-weight:700; font-size: calc(var(--u)*5); color: var(--amber); animation: npRise .3s var(--e-out), npFade .6s ease-in 1.2s reverse forwards; }
.hud-ecos.dim { opacity:.55; }

.hud-quick { position:absolute; left: calc(var(--u)*9); bottom: calc(var(--u)*8); display:flex; gap: calc(var(--u)*4); pointer-events:none; transition: opacity .4s; }
.hud-quick .slot { position:relative; width: calc(var(--u)*20); height: calc(var(--u)*20); display:grid; place-items:center; }
.hud-quick .slot::before { content:''; position:absolute; inset: calc(var(--u)*2.5); transform: rotate(45deg); background: var(--grain), linear-gradient(135deg, #2c2a26, #111014); box-shadow: inset 0 0 0 1px var(--gold-dim), 0 0 0 1px #000, 0 calc(var(--u)*1) calc(var(--u)*4) rgba(0,0,0,.7); }
.hud-quick .slot .ico { position:relative; font-size: calc(var(--u)*9); color: var(--ivory-2); }
.hud-quick .slot.potion .ico { color: var(--sage); }
.hud-quick .slot .c { position:absolute; right: calc(var(--u)*1); bottom: calc(var(--u)*1); font-family: 'Cinzel', serif; font-weight:700; font-size: calc(var(--u)*4.4); color: var(--ivory); text-shadow: 0 1px 0 #000, 0 0 2px #000; }
.hud-quick .slot .k { position:absolute; left:50%; top: calc(var(--u)*-3.5); transform: translateX(-50%); }
.hud-quick .slot.empty .ico { opacity:.25; }
.hud-quick .slot.used { animation: slotUse .35s var(--e-out); } @keyframes slotUse { 40% { transform: scale(1.15); filter: brightness(1.8); } }

.hud-obj { position:absolute; right: calc(var(--u)*8); top: calc(var(--u)*8); max-width: calc(var(--u)*150); text-align:right; pointer-events:none; opacity:0; transform: translateX(calc(var(--u)*6)); transition: opacity .45s var(--e-out), transform .45s var(--e-out); }
.hud-obj.show { opacity:1; transform:none; }
.hud-obj .k { display:inline-flex; gap: calc(var(--u)*2); align-items:center; font-family: var(--sc); letter-spacing:.2em; font-size: calc(var(--u)*4.2); color: var(--gold); }
.hud-obj .v { margin-top: calc(var(--u)*1); font-size: calc(var(--u)*6.4); color: var(--ivory); font-style: italic; text-shadow: 0 1px 0 #000, 0 0 calc(var(--u)*4) #000; }
.hud-obj .line { height: 1px; margin-top: calc(var(--u)*2); background: linear-gradient(90deg, transparent, var(--gold)); }
.hud-obj.fresh .v { animation: objNew 1.4s var(--e-out); } @keyframes objNew { 0% { color: var(--gold-hi); letter-spacing:.06em; } 100% { letter-spacing: 0; } }
`;
let cssDone = false;
function css() { if (cssDone) return; cssDone = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }

export class PlayerHud {
  constructor(G, opts = {}) {
    css();
    this.G = G; this.mode = opts.mode || 'explore';
    const root = this.root = el('div', 'hud2');
    root.innerHTML = `<div class="medal"><div class="bg"></div><div class="ring"></div><div class="lv"></div>${this.mode === 'battle' ? '<div class="cps"><i></i><i></i><i></i><i></i><i></i></div>' : ''}</div>
      <div class="bars"><div class="who"><span class="nm"></span><small class="oath"></small></div>
      <div class="row hp">${icon('heart')}<div class="np-bar hp"><div class="lag"></div><div class="fill"></div></div><span class="v hpv"></span></div>
      <div class="row fo">${icon('foco')}<div class="np-bar fo"><div class="fill"></div><div class="ticks"></div></div><span class="v fov"></span></div>
      ${this.mode === 'explore' ? '<div class="np-bar xp"><div class="fill"></div></div>' : '<div class="status"></div>'}</div>`;
    const bg = root.querySelector('.medal .bg');
    bg.appendChild(livePortrait('hero.idle', 64, { mode: 'bust' }));
    G.ui.add(root);
    if (this.mode === 'explore') {
      this.ecos = G.ui.add(el('div', 'hud-ecos', `${icon('ecos')}<span class="n"></span>`));
      const kl = (a) => keyLabel(G.input.codes(a)[0]);
      this.quick = G.ui.add(el('div', 'hud-quick', `<div class="slot potion" data-it="tonico"><span class="k np-key">${kl('potion')}</span>${icon('potion')}<span class="c"></span></div><div class="slot ether" data-it="eter"><span class="k np-key">${kl('ether')}</span>${icon('vial')}<span class="c"></span></div>`));
      this.obj = G.ui.add(el('div', 'hud-obj', `<div class="k">${icon('compass')} Objetivo</div><div class="v"></div><div class="line"></div>`));
    }
    this.last = {};
    this.update(true);
  }
  setVisible(v) {
    this.root.classList.toggle('hide', !v);
    for (const e of [this.ecos, this.quick]) if (e) e.style.opacity = v ? '' : '0';
    if (!v && this.obj) this.obj.classList.remove('show');
  }
  update(force, extra = {}) {
    const S = this.G.state, p = S.player, r = this.root;
    const set = (k, v, fn) => { if (force || this.last[k] !== v) { this.last[k] = v; fn(v); } };
    set('name', p.name, v => r.querySelector('.nm').textContent = v);
    set('oath', p.oath, v => r.querySelector('.oath').textContent = v ? OATHS[v].name : '');
    set('lv', p.level, v => r.querySelector('.lv').textContent = v);
    const wHp = 64 + Math.min(80, p.hpMax * 0.45), wFo = 44 + Math.min(60, p.focoMax * 0.9);
    set('hpw', wHp, v => r.querySelector('.np-bar.hp').style.width = `calc(var(--u)*${v})`);
    set('fow', wFo, v => { const b = r.querySelector('.np-bar.fo'); b.style.width = `calc(var(--u)*${v})`; b.style.setProperty('--seg', `calc(var(--u)*${(v * 5 / p.focoMax).toFixed(2)})`); });
    set('hp', p.hp + '/' + p.hpMax, () => {
      const k = Math.max(0, p.hp) / p.hpMax;
      const prev = this.lastHpK ?? k;
      r.querySelector('.np-bar.hp .fill').style.transform = `scaleX(${k})`;
      r.querySelector('.np-bar.hp .lag').style.transform = `scaleX(${k})`;
      if (k < prev) { r.querySelector('.np-bar.hp .lag').style.transform = `scaleX(${prev})`; requestAnimationFrame(() => r.querySelector('.np-bar.hp .lag').style.transform = `scaleX(${k})`); r.classList.remove('hit'); void r.offsetWidth; r.classList.add('hit'); }
      this.lastHpK = k;
      r.querySelector('.np-bar.hp').classList.toggle('low', k < 0.3);
      r.querySelector('.hpv').textContent = `${Math.max(0, p.hp)}`;
    });
    set('fo', p.foco + '/' + p.focoMax, () => { r.querySelector('.np-bar.fo .fill').style.transform = `scaleX(${p.foco / p.focoMax})`; r.querySelector('.fov').textContent = p.foco; });
    if (this.mode === 'explore') {
      set('xp', p.xp + '/' + p.level, () => r.querySelector('.np-bar.xp .fill').style.transform = `scaleX(${Math.min(1, p.xp / XP_CURVE(p.level))})`);
      set('ecos', p.ecos, (v) => {
        const prev = this.shownEcos ?? v; this.shownEcos = v;
        this.ecos.querySelector('.n').textContent = v;
        if (v > prev && !force) { const g = el('span', 'g', '+' + (v - prev)); this.ecos.appendChild(g); setTimeout(() => g.remove(), 2000); }
      });
      const n = S.inventory.tonico || 0;
      set('tonico', n, v => { const s = this.quick.querySelector('[data-it=tonico]'); s.querySelector('.c').textContent = v; s.classList.toggle('empty', !v); });
      const ne = this.G.state.inventory.eter || 0;
      set('eter', ne, v => { const s = this.quick.querySelector('[data-it=eter]'); s.querySelector('.c').textContent = v; s.classList.toggle('empty', !v); });
    } else {
      const cps = r.querySelector('.cps');
      if (cps && extra.compas !== undefined) set('cps', extra.compas, v => { [...cps.children].forEach((i, j) => i.classList.toggle('on', j < v)); cps.classList.toggle('full', v >= 5); });
      if (extra.status !== undefined) set('status', JSON.stringify(extra.status), () => { r.querySelector('.status').innerHTML = extra.status.map(s => `<span class="${s.cls || ''}">${icon(s.icon)} ${esc(s.text)}</span>`).join(''); });
    }
  }
  usedQuick(it = 'tonico') { const s = this.quick?.querySelector(`[data-it=${it}]`); if (!s) return; s.classList.remove('used'); void s.offsetWidth; s.classList.add('used'); }
  objective(text, fresh) {
    if (!this.obj) return;
    if (text !== this.objText) { this.objText = text; this.obj.querySelector('.v').textContent = text || ''; if (fresh !== false && text) this.flashObjective(true); }
  }
  flashObjective(isNew) {
    if (!this.obj || !this.objText) return;
    this.obj.classList.add('show'); if (isNew) { this.obj.classList.remove('fresh'); void this.obj.offsetWidth; this.obj.classList.add('fresh'); }
    clearTimeout(this.objT); this.objT = setTimeout(() => this.obj && this.obj.classList.remove('show'), isNew ? 7000 : 4000);
  }
  showObjective(v) { if (!this.obj || !this.objText) return; if (v) { this.obj.classList.add('show'); clearTimeout(this.objT); } else if (!this.objT || true) { this.objT = setTimeout(() => this.obj && this.obj.classList.remove('show'), 900); } }
  remove() { this.root.remove(); this.ecos?.remove(); this.quick?.remove(); this.obj?.remove(); }
}
