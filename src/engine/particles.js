// Partículas ligeras: brasas, polvo, motas de código, chispas, ceniza de NULL.
const PRESETS = {
  ember: { life: [1.8, 3.6], vx: [-6, 6], vy: [-22, -8], size: [1, 2], color: ['#f3d58e', '#d8a657', '#ffb86b'], g: -2, fade: true, glow: true },
  dust: { life: [3, 6], vx: [-4, 4], vy: [-3, 3], size: [1, 1], color: ['#e8e0cc'], alpha: 0.35, fade: true },
  code: { life: [0.6, 1.2], vx: [-40, 40], vy: [-60, -10], size: [1, 2], color: ['#7fd6e8', '#bff1fb', '#e8e0cc'], g: 60, fade: true, glow: true },
  spark: { life: [0.2, 0.5], vx: [-120, 120], vy: [-120, 40], size: [1, 2], color: ['#fff6d8', '#f3d58e'], g: 260, fade: true, glow: true },
  blood: { life: [0.4, 0.8], vx: [-70, 70], vy: [-110, -20], size: [1, 2], color: ['#c0463f', '#7a1f1c'], g: 300, fade: false },
  null: { life: [0.8, 1.6], vx: [-14, 14], vy: [-24, -4], size: [1, 3], color: ['#8f6bb8', '#3b2a55', '#c9b3ea'], g: -4, fade: true, square: true },
  heal: { life: [0.8, 1.4], vx: [-10, 10], vy: [-40, -20], size: [1, 2], color: ['#9ccf8a', '#e8ffd8'], g: -10, fade: true, glow: true },
  rain: { life: [0.5, 0.8], vx: [-30, -24], vy: [260, 300], size: [1, 1], color: ['#9fb3d1'], alpha: 0.45, streak: true },
  leaf: { life: [4, 7], vx: [-12, -4], vy: [6, 14], size: [1, 2], color: ['#5d6b3a', '#8a7a3a', '#3e4a2a'], wobble: true, fade: true },
  firefly: { life: [3, 6], vx: [-6, 6], vy: [-6, 6], size: [1, 1], color: ['#d9f28a', '#f3d58e'], glow: true, blink: true },
};
const r = (a) => Array.isArray(a) ? a[0] + Math.random() * (a[1] - a[0]) : a;
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export class Particles {
  constructor(max = 900) { this.p = []; this.max = max; }
  emit(type, x, y, n = 1, o = {}) {
    const pr = PRESETS[type];
    for (let i = 0; i < n; i++) {
      if (this.p.length >= this.max) this.p.shift();
      const life = r(o.life || pr.life);
      this.p.push({
        type, x: x + (o.spread ? (Math.random() * 2 - 1) * o.spread : 0), y: y + (o.spreadY ? (Math.random() * 2 - 1) * o.spreadY : 0),
        vx: r(o.vx || pr.vx), vy: r(o.vy || pr.vy), g: o.g ?? pr.g ?? 0, life, max: life, size: Math.round(r(pr.size)),
        color: o.color || pick(pr.color), alpha: pr.alpha ?? 1, glow: pr.glow, fade: pr.fade, square: pr.square, streak: pr.streak,
        wobble: pr.wobble, blink: pr.blink, seed: Math.random() * 10, world: o.world ?? true,
      });
    }
  }
  update(dt) {
    for (let i = this.p.length - 1; i >= 0; i--) {
      const q = this.p[i];
      q.life -= dt;
      if (q.life <= 0) { this.p.splice(i, 1); continue; }
      q.vy += q.g * dt;
      q.x += (q.vx + (q.wobble ? Math.sin((q.max - q.life) * 2 + q.seed) * 10 : 0)) * dt;
      q.y += q.vy * dt;
    }
  }
  draw(c, camX = 0, camY = 0) {
    c.save();
    for (const q of this.p) {
      const k = q.life / q.max;
      let a = q.alpha * (q.fade ? Math.min(1, k * 2) : 1);
      if (q.blink) a *= 0.5 + 0.5 * Math.sin((q.max - q.life) * 4 + q.seed);
      const x = Math.round(q.x - (q.world ? camX : 0)), y = Math.round(q.y - (q.world ? camY : 0));
      c.globalAlpha = a;
      if (q.glow) {
        c.globalCompositeOperation = 'lighter';
        c.fillStyle = q.color; c.globalAlpha = a * 0.25;
        c.fillRect(x - 1, y - 1, q.size + 2, q.size + 2);
        c.globalAlpha = a;
      } else c.globalCompositeOperation = 'source-over';
      c.fillStyle = q.color;
      if (q.streak) c.fillRect(x, y, 1, 4);
      else c.fillRect(x, y, q.size, q.size);
    }
    c.restore();
  }
  clear() { this.p.length = 0; }
}
