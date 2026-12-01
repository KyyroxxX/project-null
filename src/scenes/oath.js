// Elección de Senda (dificultad) antes del despertar. Se presenta como una vela frente a cinco caminos.
import { W, H, drawVignette, glow } from '../engine/renderer.js';
import { el } from '../ui/dom.js';
import { MenuList } from '../ui/menu.js';
import { DIFFICULTIES } from '../world/difficulty.js';
import { icon } from '../ui/icons.js';

const CSS = `
.senda { position:absolute; inset:0; display:grid; grid-template-columns: 1fr calc(var(--u)*190); align-items:center; padding: 0 calc(var(--u)*30); gap: calc(var(--u)*16); }
.senda h1 { font-family: var(--deco); font-weight:700; letter-spacing:.05em; font-size: calc(var(--u)*17); color: var(--gold-hi); margin:0; text-shadow: 0 0 calc(var(--u)*6) #000; }
.senda .lead { font-style: italic; font-size: calc(var(--u)*6); color: var(--ivory-2); margin: calc(var(--u)*2) 0 calc(var(--u)*8); line-height:1.45; }
.senda .np-list li { font-family: 'Cinzel', serif; font-weight:600; letter-spacing:.12em; text-transform: uppercase; font-size: calc(var(--u)*6.2); padding-top: calc(var(--u)*2.6); padding-bottom: calc(var(--u)*2.6); }
.senda .desc { padding: calc(var(--u)*8) calc(var(--u)*10); }
.senda .desc .np-kick { display:flex; gap: calc(var(--u)*2); align-items:center; }
.senda .desc .n { font-family: 'Cinzel', serif; font-weight:700; letter-spacing:.16em; color: var(--gold-hi); font-size: calc(var(--u)*9); }
.senda .desc p { font-size: calc(var(--u)*6); line-height:1.45; color: var(--ivory); margin: calc(var(--u)*3) 0; }
.senda .stats { display:grid; grid-template-columns: auto 1fr auto; gap: calc(var(--u)*2) calc(var(--u)*3); align-items:center; font-size: calc(var(--u)*5); color: var(--ivory-2); margin-top: calc(var(--u)*4); }
.senda .stats .ico { font-size: calc(var(--u)*6); color: var(--bronze); }
.senda .stats b { font-family: 'Cinzel', serif; font-weight: 700; color: var(--gold-hi); text-align:right; }
.senda .foot { font-size: calc(var(--u)*4.8); color: var(--bronze); margin-top: calc(var(--u)*5); font-style: italic; }
.senda .np-hints { margin-top: calc(var(--u)*10); }
`;

export class OathScene {
  async enter(G) {
    this.G = G; this.t = 0;
    const s = document.createElement('style'); s.textContent = CSS; G.ui.add(s);
    const root = el('div', 'senda');
    root.innerHTML = `<div><h1>La Senda</h1><div class="lead">Antes de despertar, el Códice pregunta cómo deseas ser puesto a prueba.<br>Podrás cambiarlo más adelante, en los Ajustes.</div><div class="list"></div><div class="np-hints"><span><span class="np-key">↑↓</span> Elegir</span><span><span class="np-key">Enter</span> Despertar</span><span><span class="np-key">Esc</span> Volver</span></div></div><div class="desc np-stone"></div>`;
    G.ui.add(root);
    const keys = Object.keys(DIFFICULTIES).filter(k => k !== 'personalizado');
    this.desc = root.querySelector('.desc');
    const IC = { peregrino: 'candle', errante: 'lantern', veterano: 'sword', pesadilla: 'skull' };
    this.menu = new MenuList(G, keys.map(k => ({ label: DIFFICULTIES[k].name, labelHtml: icon(IC[k]) + DIFFICULTIES[k].name, value: k })), { list: 'np-list',
      onMove: (it) => this.show(it.value),
      onSelect: (it) => this.pick(it.value),
      onCancel: async () => { const { TitleScene } = await import('./title.js'); G.scenes.change(new TitleScene()); },
    });
    this.menu.sel = 1; this.menu.refresh();
    root.querySelector('.list').appendChild(this.menu.el);
    this.show('errante');
    G.audio.music('archive', { fade: 2.5, vol: 0.6 });
  }
  show(k) {
    const d = DIFFICULTIES[k];
    const hints = ['Ninguna gratis', 'Normales', 'Generosas'][d.hints];
    this.desc.innerHTML = `<div class="np-kick">${icon('scales')} senda de dificultad</div><div class="n">${d.name}</div><div class="np-div"></div><p>${d.desc}</p>
      <div class="stats">${icon('hourglass')}<span>Tiempo para reaccionar</span><b>×${d.time}</b>${icon('heart')}<span>Daño recibido</span><b>×${d.damage}</b>${icon('feather')}<span>Pistas</span><b>${hints}</b>${icon('skull')}<span>Castigo por error</span><b>×${d.penalty}</b></div>
      <div class="foot">${k === 'peregrino' ? 'Ideal si nunca has programado.' : k === 'pesadilla' ? 'Solo para quien ya domina la Lengua.' : ''}</div>`;
  }
  async pick(k) {
    const G = this.G;
    G.settings.difficulty = k; G.saveSettings();
    this.menu.active = false;
    const { startNewGame } = await import('../world/game.js');
    startNewGame(G);
  }
  update(dt) { this.t += dt; this.menu.update(); if (Math.random() < dt * 4) this.G.particles.emit('ember', W * 0.25 + (Math.random() - .5) * 40, H * 0.86, 1, { world: false }); }
  draw(c) {
    c.fillStyle = '#07080f'; c.fillRect(0, 0, W, H);
    // una sola vela que da calor a la escena
    const fl = 0.85 + Math.sin(this.t * 7) * 0.05 + Math.sin(this.t * 13) * 0.04;
    glow(c, W * 0.25, H * 0.8, 160 * fl, 'rgba(255,170,90,ALPHA)', 0.22);
    this.G.particles.draw(c);
    drawVignette(c, 0.8);
  }
}
