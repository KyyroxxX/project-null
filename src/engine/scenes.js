// Gestor de escenas con transiciones de fundido.
export class Scenes {
  constructor(G) { this.G = G; this.current = null; this.busy = false; this.fadeEl = document.getElementById('fade'); }
  async change(scene, opts = {}) {
    // si hay otra transición en curso, esperar a que termine (nunca descartar: dejaría al jugador bloqueado)
    while (this.busy && !opts.force) await sleep(30);
    this.busy = true;
    const fade = opts.fade !== false;
    if (fade && this.current) {
      this.fadeEl.classList.toggle('white', !!opts.white);
      this.fadeEl.style.transitionDuration = (opts.out ?? 0.35) + 's';
      this.fadeEl.classList.add('on');
      await sleep((opts.out ?? 0.35) * 1000 + 30);
    }
    if (this.current && this.current.exit) this.current.exit();
    this.G.ui.clear();
    this.G.particles.clear();
    this.G.tweens.clear();
    this.current = scene;
    if (scene.enter) await scene.enter(this.G);
    if (fade) {
      this.fadeEl.style.transitionDuration = (opts.in ?? 0.5) + 's';
      this.fadeEl.classList.remove('on');
    }
    this.busy = false;
  }
  update(dt) { if (this.current && this.current.update) this.current.update(dt); }
  draw(c) { if (this.current && this.current.draw) this.current.draw(c); }
}
export const sleep = (ms) => new Promise(r => setTimeout(r, ms));
