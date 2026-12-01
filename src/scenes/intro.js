// Prólogo: seis láminas. Breve, sin explicarlo todo. Cualquier tecla avanza; Esc lo salta.
import { W, H, drawVignette, glow, drawParallax } from '../engine/renderer.js';
import { img } from '../engine/assets.js';
import { el } from '../ui/dom.js';

const CSS = `
.intro-text { position:absolute; left:12%; right:12%; bottom: 18%; text-align:center; font-size: calc(var(--u)*10); line-height:1.4; color: var(--bone); text-shadow: 0 0 calc(var(--u)*6) #000, 0 0 calc(var(--u)*2) #000; font-style: italic; opacity:0; transition: opacity 1.1s var(--ease-out), transform 1.6s var(--ease-out); transform: translateY(calc(var(--u)*2)); }
.intro-text.on { opacity:1; transform:none; }
.intro-text em { color: var(--gold-hi); }
.intro-text .null { color: var(--null); font-style: normal; font-family: var(--title); letter-spacing: .3em; }
.intro-skip { position:absolute; right: calc(var(--u)*8); bottom: calc(var(--u)*6); font-size: calc(var(--u)*4.2); color: var(--ash); letter-spacing:.12em; }
`;

const CARDS = [
  { scene: 'window', text: 'Antes, el mundo estaba <em>escrito</em>.' },
  { scene: 'castle', text: 'Cada piedra tenía un valor. Cada río, una función.<br>Cada nombre, un lugar en el Registro.' },
  { scene: 'castle2', text: 'Los Escribas que lo escribieron se marcharon.<br>El Códice siguió ejecutándose solo, durante siglos.' },
  { scene: 'horror', text: 'Hasta que algo empezó a <span class="null">borrar</span>.' },
  { scene: 'null', text: 'No mata. No destruye.<br>Lo que toca, simplemente, <em>deja de haber existido</em>.' },
  { scene: 'keep', text: 'En el fondo del Archivo Hundido, alguien que no figura en ningún registro<br>abre los ojos.' },
];

export class IntroScene {
  constructor(onDone) { this.onDone = onDone; }
  async enter(G) {
    this.G = G; this.t = 0; this.i = -1; this.cardT = 0;
    const s = document.createElement('style'); s.textContent = CSS; G.ui.add(s);
    this.text = G.ui.add(el('div', 'intro-text passive'));
    G.ui.add(el('div', 'intro-skip passive', 'Cualquier tecla: avanzar · Esc: saltar'));
    G.audio.music('choir', { fade: 2 });
    this.nextCard();
  }
  nextCard() {
    this.i++;
    if (this.i >= CARDS.length) return this.finish();
    this.cardT = 0;
    this.text.classList.remove('on');
    setTimeout(() => { if (this.text) { this.text.innerHTML = CARDS[this.i].text; this.text.classList.add('on'); } }, 450);
    if (CARDS[this.i].scene === 'horror') { this.G.audio.play('shade', { vol: 0.5 }); this.G.renderer.flash('#8f6bb8', 0.25); }
  }
  finish() {
    if (this.done) return; this.done = true;
    this.G.settings.seenIntro = true; this.G.saveSettings();
    this.onDone();
  }
  update(dt) {
    const G = this.G;
    this.t += dt; this.cardT += dt;
    if (G.input.key('Escape')) return this.finish();
    if ((G.input.anyHit && this.cardT > 0.8) || this.cardT > 6.5) this.nextCard();
    const sc = CARDS[this.i]?.scene;
    if (sc === 'null' && Math.random() < dt * 30) G.particles.emit('null', Math.random() * W, Math.random() * H, 1, { world: false });
    if ((sc === 'window' || sc === 'keep') && Math.random() < dt * 6) G.particles.emit('dust', Math.random() * W, Math.random() * H, 1, { world: false });
  }
  draw(c) {
    const sc = CARDS[Math.max(0, this.i)]?.scene;
    const k = this.cardT;
    c.fillStyle = '#05060b'; c.fillRect(0, 0, W, H);
    const fadeIn = Math.min(1, k / 1.2);
    c.globalAlpha = fadeIn;
    if (sc === 'window') {
      // la ventana de la catedral con sus velas, muy de cerca
      const im = img('env.church.bgs');
      c.drawImage(im, 0, 0, 160, 192, W / 2 - 160 - k * 4, -20, 320, 384);
      glow(c, W / 2 - 20, 110, 120, 'rgba(216,166,87,ALPHA)', 0.25);
    } else if (sc === 'castle' || sc === 'castle2') {
      const im = img('env.castle.bg');
      const off = sc === 'castle' ? 0 : 200;
      c.drawImage(im, off + k * 6, 0, 360, 202, 0, 0, W, H);
      glow(c, W / 2, H * 0.3, 200, 'rgba(216,166,87,ALPHA)', 0.12);
    } else if (sc === 'horror') {
      drawParallax(c, img('env.horror.clouds'), this.t * 30, 1, 0, { scale: 288 / 176 });
      drawParallax(c, img('env.horror.town'), this.t * 6, 1, 0, { scale: 288 / 176 });
      c.fillStyle = 'rgba(60,30,80,.35)'; c.fillRect(0, 0, W, H);
    } else if (sc === 'keep') {
      const im = img('env.keep.bg');
      c.drawImage(im, 300 + k * 3, 0, 400, 225, 0, 0, W, H);
      c.fillStyle = 'rgba(5,6,11,.45)'; c.fillRect(0, 0, W, H);
    }
    c.globalAlpha = 1;
    this.G.particles.draw(c);
    drawVignette(c, 0.85);
  }
  exit() { this.text = null; }
}
