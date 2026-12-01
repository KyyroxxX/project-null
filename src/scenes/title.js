// Pantalla de título: el atardecer que no termina, un sigilo que gira y alguien en el borde del mundo.
import { W, H, drawParallax, drawVignette, glow } from '../engine/renderer.js';
import { img, Anim, setHero } from '../engine/assets.js';
import { el, esc } from '../ui/dom.js';
import { MenuList } from '../ui/menu.js';
import { icon } from '../ui/icons.js';
import { sigilSVG, svgURL } from '../ui/theme.js';
import { hasSave, loadGame } from '../engine/save.js';

const CSS = `
.ttl { position:absolute; inset:0; pointer-events:none; }
.ttl .sigil { position:absolute; left: calc(var(--u)*20); top: calc(var(--u)*-6); width: calc(var(--u)*210); height: calc(var(--u)*210); background: ${svgURL(sigilSVG('#c9a45c'))} center/contain no-repeat; opacity:0; animation: sigilIn 3s var(--e-out) .3s forwards, spin 240s linear infinite; }
.ttl .sigil.b { width: calc(var(--u)*140); height: calc(var(--u)*140); left: calc(var(--u)*55); top: calc(var(--u)*29); animation: sigilIn2 3s var(--e-out) .8s forwards, spin 160s linear infinite reverse; }
@keyframes sigilIn { to { opacity: .16; } } @keyframes sigilIn2 { to { opacity: .1; } }
@keyframes spin { to { rotate: 360deg; } }
.ttl .logo { position:absolute; left: calc(var(--u)*34); top: calc(var(--u)*46); }
.ttl .logo .pre { font-family: 'Cinzel', serif; font-weight:600; letter-spacing: .9em; font-size: calc(var(--u)*6.2); color: var(--ivory-2); opacity:0; animation: preIn 1.6s var(--e-out) .5s forwards; text-shadow: 0 1px 0 #000; }
@keyframes preIn { from { letter-spacing: 1.6em; opacity:0; } to { letter-spacing:.9em; opacity:1; } }
.ttl .logo .main { position:relative; font-family: var(--deco); font-weight:900; font-size: calc(var(--u)*38); line-height: .95; letter-spacing: .04em; margin-left: calc(var(--u)*-1.5);
  background: linear-gradient(180deg, #fbefc8 0%, #e2c27c 38%, #a7803f 62%, #e9cf8e 80%, #8a6a3a 100%); -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 calc(var(--u)*1) 0 #1a1208) drop-shadow(0 0 calc(var(--u)*8) rgba(0,0,0,.9)); opacity:0; animation: mainIn 2.2s var(--e-out) .9s forwards; }
@keyframes mainIn { from { opacity:0; transform: translateY(calc(var(--u)*4)) scale(1.04); filter: blur(calc(var(--u)*3)); } to { opacity:1; transform:none; } }
.ttl .logo .main .void { position:relative; display:inline-block; }
.ttl .logo .main .void::after { content:''; position:absolute; left:-6%; right:-6%; top: 52%; height: calc(var(--u)*.8); background: linear-gradient(90deg, transparent, #05050a 20%, #05050a 80%, transparent); transform: rotate(-4deg); }
.ttl .logo .main .glitch { position:absolute; inset:0; color: var(--cyan); -webkit-text-fill-color: var(--cyan); opacity:0; clip-path: inset(46% 0 40% 0); animation: gl 9s steps(1) 4s infinite; }
@keyframes gl { 0%,93%,100% { opacity:0; transform:none; } 94% { opacity:.6; transform: translateX(calc(var(--u)*2)); } 95% { opacity:.4; transform: translateX(calc(var(--u)*-1.5)); clip-path: inset(12% 0 74% 0); } 96% { opacity:0; } }
.ttl .logo .sub { display:flex; align-items:center; gap: calc(var(--u)*4); margin-top: calc(var(--u)*3); font-style: italic; font-size: calc(var(--u)*8.4); color: var(--gold); text-shadow: 0 1px 0 #000, 0 0 calc(var(--u)*5) #000; opacity:0; animation: npShow 1.6s var(--e-out) 1.8s forwards; }
.ttl .logo .sub i { flex:none; width: calc(var(--u)*24); height: calc(var(--u)*5); background: var(--divider) center/100% 100% no-repeat; }
.ttl .menu { position:absolute; left: calc(var(--u)*34); top: calc(var(--u)*120); pointer-events:auto; }
.ttl-list { list-style:none; margin:0; padding:0; }
.ttl-list li { position:relative; display:flex; align-items:center; gap: calc(var(--u)*4); height: calc(var(--u)*11.5); padding-left: calc(var(--u)*10); font-family: 'Cinzel', serif; font-weight:600; letter-spacing:.16em; text-transform:uppercase; font-size: calc(var(--u)*6.4); color: #b5aa92; cursor: var(--cursor-active);
  opacity:0; animation: itemIn .5s var(--e-out) forwards; animation-delay: calc(.08s * var(--i)); text-shadow: 0 1px 0 #000, 0 0 calc(var(--u)*4) #000; transition: color .15s; }
@keyframes itemIn { from { opacity:0; transform: translateX(calc(var(--u)*-6)); } to { opacity:1; transform:none; } }
.ttl-list li .rn { width: calc(var(--u)*11); font-family: 'Cinzel', serif; font-size: calc(var(--u)*4); letter-spacing:.1em; color: var(--gold-dim); text-align:right; }
.ttl-list li .ico { font-size: calc(var(--u)*7); color: var(--bronze); transition: color .15s, transform .25s var(--e-back); }
.ttl-list li::before { content:''; position:absolute; left: calc(var(--u)*1); top: 50%; width: calc(var(--u)*3.4); height: calc(var(--u)*3.4); background: var(--gold-hi); transform: translateY(-50%) rotate(45deg) scale(0); transition: transform .2s var(--e-back); box-shadow: 0 0 calc(var(--u)*3) var(--gold); }
.ttl-list li::after { content:''; position:absolute; left: calc(var(--u)*10); right: calc(var(--u)*-30); bottom: calc(var(--u)*1.2); height:1px; background: linear-gradient(90deg, var(--gold), transparent); transform-origin: left; transform: scaleX(0); transition: transform .35s var(--e-out); }
.ttl-list li.sel { color: var(--gold-hi); }
.ttl-list li.sel::before { transform: translateY(-50%) rotate(45deg) scale(1); }
.ttl-list li.sel::after { transform: scaleX(1); }
.ttl-list li.sel .ico { color: var(--gold-hi); transform: scale(1.12); }
.ttl-list li.dim { color: #5e584e; } .ttl-list li.dim .ico { color: #4a453d; }
.ttl-list li .note { display:none; }
.ttl .desc { position:absolute; left: calc(var(--u)*30); top: calc(var(--u)*208); width: calc(var(--u)*165); padding: calc(var(--u)*6) calc(var(--u)*8); pointer-events:none; opacity:0; animation: npShow .8s var(--e-out) 1s forwards; }
.ttl .desc .np-kick { display:flex; gap: calc(var(--u)*2); align-items:center; }
.ttl .desc .t { font-family: 'Cinzel', serif; font-weight:700; letter-spacing:.14em; font-size: calc(var(--u)*7); color: var(--gold-hi); margin-top: calc(var(--u)*1); }
.ttl .desc p { margin: calc(var(--u)*2) 0 0; font-size: calc(var(--u)*5.6); line-height:1.4; color: var(--ivory); }
.ttl .desc .body.swap { animation: descSwap .3s var(--e-out); } @keyframes descSwap { from { opacity:.2; transform: translateY(calc(var(--u)*2)); } }
.ttl .hints { position:absolute; right: calc(var(--u)*12); bottom: calc(var(--u)*14); opacity:0; animation: npShow 1s 1.2s forwards; }
.ttl .foot { position:absolute; right: calc(var(--u)*10); bottom: calc(var(--u)*6); font-family: var(--sc); letter-spacing:.14em; font-size: calc(var(--u)*3.8); color: #6d665a; }
.ttl .press { position:absolute; left:0; right:0; bottom: calc(var(--u)*34); text-align:center; font-family: 'Cinzel', serif; letter-spacing: .5em; font-size: calc(var(--u)*5.4); color: var(--ivory-2); animation: breathe 2.6s ease-in-out infinite; }
.ttl .press::before, .ttl .press::after { content:'◆'; color: var(--gold); margin: 0 calc(var(--u)*4); font-size: .7em; }
`;

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

export class TitleScene {
  async enter(G) {
    this.G = G;
    this.t = 0; this.cam = 0; this.ready = false;
    this.save = hasSave() ? loadGame() : null;
    setHero();
    this.hero = new Anim('hero.idle');
    this.corrupt = !!(this.save && this.save.flags && this.save.flags.ch1_done);
    const st = document.createElement('style'); st.textContent = CSS; G.ui.add(st);
    const root = G.ui.add(el('div', 'ttl'));
    root.innerHTML = `<div class="sigil"></div><div class="sigil b"></div>
      <div class="logo"><div class="pre">PROJECT</div><div class="main">N<span class="void">U</span>LL<span class="glitch">NULL</span></div><div class="sub"><i></i>The Fallen Realm<i></i></div></div>
      <div class="menu"></div>
      <div class="foot">v0.2 · Capítulo I</div>`;
    this.root = root;
    this.press = root.appendChild(el('div', 'press', 'Pulsa cualquier tecla'));
    if (G.audio.unlocked) setTimeout(() => this.awaken(), 300);
  }

  awaken() {
    if (this.ready) return;
    this.ready = true;
    const G = this.G;
    G.audio.unlock();
    G.audio.music('title', { fade: 3 });
    this.press.remove();
    const S = this.save;
    const items = [];
    const add = (label, ic, desc, action, opts = {}) => items.push({ label, labelHtml: `<span class="rn">${ROMAN[items.length]}</span>${icon(opts.locked ? 'padlock' : ic)}<span>${esc(label)}</span>`, desc, ic, action, disabled: !!opts.locked, kick: opts.kick });
    if (S) add('Continuar', 'lantern', describeSave(S), () => this.continueGame(), { kick: 'El farol sigue encendido' });
    add('Nueva partida', 'quill', S ? 'Empezar de nuevo. El viaje guardado se perderá.' : 'Despertar en el Archivo Hundido, sin nombre en ningún registro.', () => this.newGame(), { kick: 'Historia' });
    add('Las Pruebas de Miguel', 'scales', 'Tres estructuras antiguas que evalúan la Lengua de los Fundadores. Cada una es una mazmorra completa.', () => this.trials(), { kick: 'Desafíos I · II · Final' });
    const sp = loadGame('spiral');
    add('El Castillo Infinito', 'vortex', `Roguelike: una escalera sin fin, pisos generados y Leyes que se pierden al caer. Vey entra con lo que ha aprendido en la historia. Récord: piso ${sp?.meta?.best || 0}.`, () => this.spiral(), { kick: 'Modo Infinito · La Espiral' });
    add('Ajustes', 'settings', 'Audio, pantalla, accesibilidad y la Senda de dificultad.', () => this.settings(), { kick: 'El Códice se adapta' });
    add('Créditos', 'feather', 'Los artistas que hicieron posible este reino.', () => this.credits(), { kick: 'Gratitud' });
    this.desc = this.root.appendChild(el('div', 'desc np-iron', '<div class="body"></div>'));
    this.root.appendChild(el('div', 'hints np-hints', `<span><span class="np-key">↑↓</span> Elegir</span><span><span class="np-key">Enter</span> Confirmar</span>`));
    this.menu = new MenuList(G, items, { list: 'ttl-list', onMove: (it) => this.describe(it) });
    this.root.querySelector('.menu').appendChild(this.menu.el);
    this.describe(items[0]);
  }
  describe(it) {
    const b = this.desc.querySelector('.body');
    b.innerHTML = `<div class="np-kick">${icon(it.ic)} ${esc(it.kick || '')}</div><div class="t">${esc(it.label)}</div><div class="np-div"></div><p>${esc(it.desc)}</p>`;
    b.classList.remove('swap'); void b.offsetWidth; b.classList.add('swap');
  }

  async newGame() {
    const { OathScene } = await import('./oath.js');
    this.G.scenes.change(new OathScene(), { out: 0.6 });
  }
  async continueGame() {
    const { startFromSave } = await import('../world/game.js');
    startFromSave(this.G, this.save);
  }
  async trials() {
    const { showTrialsBoard } = await import('../modes/trials.js');
    this.menu.active = false;
    showTrialsBoard(this.G, () => { this.menu.active = true; }, async (mode, fresh) => {
      const { startTrial } = await import('../world/game.js');
      this.G.audio.unlock();
      startTrial(this.G, mode, fresh);
    });
  }
  async spiral() {
    const { showSpiralBoard, startSpiral } = await import('../modes/spiral.js');
    this.menu.active = false;
    showSpiralBoard(this.G, () => { this.menu.active = true; }, (fresh) => { this.G.audio.unlock(); startSpiral(this.G, fresh); });
  }
  async settings() {
    const { openSettings } = await import('../ui/settings.js');
    this.menu.active = false;
    openSettings(this.G, () => { this.menu.active = true; });
  }
  async credits() {
    const { openCredits } = await import('../ui/credits.js');
    this.menu.active = false;
    openCredits(this.G, () => { this.menu.active = true; });
  }

  update(dt) {
    const G = this.G;
    this.t += dt;
    this.cam += dt * 6;
    this.hero.update(dt);
    if (!this.ready && ((G.input.anyHit && this.t > 0.6) || (G.audio.unlocked && this.t > 1.2))) this.awaken();
    if (this.menu) this.menu.update();
    if (Math.random() < dt * 9) G.particles.emit('ember', Math.random() * W, H + 4, 1, { world: false });
    if (Math.random() < dt * (this.corrupt ? 3 : 0.8)) G.particles.emit('null', Math.random() * W, H * 0.4 + Math.random() * H * 0.6, 1, { world: false });
  }

  draw(c) {
    const cam = this.cam;
    const y0 = H - 320;
    drawParallax(c, img('env.dusk.bg'), cam, 0.02, y0, { scale: 2 });
    glow(c, 360, 150, 130, 'rgba(255,170,90,ALPHA)', 0.3);
    drawParallax(c, img('env.dusk.far'), cam, 0.08, y0, { scale: 2 });
    drawParallax(c, img('env.dusk.mountains'), cam, 0.18, y0, { scale: 2 });
    drawParallax(c, img('env.dusk.trees'), cam, 0.35, y0, { scale: 2 });
    const g = c.createLinearGradient(0, 120, 0, H);
    g.addColorStop(0, 'rgba(40,20,40,0)'); g.addColorStop(1, 'rgba(12,8,20,.55)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    drawParallax(c, img('env.dusk.fg'), cam, 0.6, y0 + 10, { scale: 2 });
    c.fillStyle = '#07060c';
    c.beginPath();
    c.moveTo(338, H); c.lineTo(352, 236); c.lineTo(372, 226); c.lineTo(420, 224); c.lineTo(446, 232); c.lineTo(468, 252); c.lineTo(480, H); c.closePath(); c.fill();
    const hx = 406, hy = 226;
    glow(c, hx, hy - 44, 60, 'rgba(255,200,150,ALPHA)', 0.16);
    c.save(); c.globalAlpha = 0.55; this.hero.draw(c, hx - 1, hy - 1, { scale: 2, tint: 'rgba(240,226,206,1)' }); c.restore();
    this.hero.draw(c, hx, hy, { scale: 2 });
    this.hero.draw(c, hx, hy, { scale: 2, tint: 'rgb(10,8,18)', alpha: 0.74 });
    this.G.particles.draw(c);
    const lg = c.createLinearGradient(0, 0, W * 0.62, 0);
    lg.addColorStop(0, 'rgba(5,6,11,.86)'); lg.addColorStop(0.55, 'rgba(5,6,11,.5)'); lg.addColorStop(1, 'rgba(5,6,11,0)');
    c.fillStyle = lg; c.fillRect(0, 0, W, H);
    drawVignette(c, 0.7);
  }
}

function describeSave(s) {
  const mins = Math.floor((s.playtime || 0) / 60);
  const where = s.areaName || 'Desconocido';
  return `${where} · Nivel ${s.player?.level || 1} · ${Math.floor(mins / 60)} h ${mins % 60} min de viaje.`;
}
