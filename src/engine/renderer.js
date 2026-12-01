// Renderizador: lienzo lógico 512×288 escalado al vecino más próximo + capa de UI en alta resolución.
export const W = 512, H = 288;

export class Renderer {
  constructor(canvas, stage, ui) {
    this.canvas = canvas; this.stage = stage; this.ui = ui;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.ctx.imageSmoothingEnabled = false;
    this.scale = 1;
    this.shakeT = 0; this.shakeMag = 0; this.shakeX = 0; this.shakeY = 0;
    this.flashT = 0; this.flashDur = 0; this.flashColor = '#fff';
    this.hitstop = 0;
    this.resize();
    addEventListener('resize', () => this.resize());
  }
  resize() {
    const s = Math.min(innerWidth / W, innerHeight / H);
    this.scale = s;
    this.stage.style.width = Math.floor(W * s) + 'px';
    this.stage.style.height = Math.floor(H * s) + 'px';
    document.documentElement.style.setProperty('--u', s + 'px');
  }
  shake(mag = 3, dur = 0.25) { if (mag >= this.shakeMag * (this.shakeT > 0 ? 1 : 0)) { this.shakeMag = mag; this.shakeT = dur; this.shakeDur = dur; } }
  flash(color = '#fff', dur = 0.12) { this.flashColor = color; this.flashT = dur; this.flashDur = dur; }
  freeze(t = 0.06) { this.hitstop = Math.max(this.hitstop, t); }
  update(dt, reduceFx) {
    if (this.shakeT > 0) {
      this.shakeT -= dt;
      const k = Math.max(0, this.shakeT / this.shakeDur) * (reduceFx ? 0.3 : 1);
      this.shakeX = Math.round((Math.random() * 2 - 1) * this.shakeMag * k);
      this.shakeY = Math.round((Math.random() * 2 - 1) * this.shakeMag * k * 0.6);
    } else { this.shakeX = this.shakeY = 0; }
    if (this.flashT > 0) this.flashT -= dt;
  }
  begin() {
    const c = this.ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#05060b'; c.fillRect(0, 0, W, H);
    c.setTransform(1, 0, 0, 1, this.shakeX, this.shakeY);
  }
  end() {
    const c = this.ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (this.flashT > 0) {
      c.globalAlpha = Math.max(0, this.flashT / this.flashDur) * 0.85;
      c.fillStyle = this.flashColor; c.fillRect(0, 0, W, H);
      c.globalAlpha = 1;
    }
  }
}

// ── Utilidades de dibujo ──
export function drawVignette(c, strength = 0.65, color = '0,0,0') {
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, W * 0.62);
  g.addColorStop(0, `rgba(${color},0)`);
  g.addColorStop(1, `rgba(${color},${strength})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
export function glow(c, x, y, r, color, alpha = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color.replace('ALPHA', alpha));
  g.addColorStop(1, color.replace('ALPHA', 0));
  const prev = c.globalCompositeOperation;
  c.globalCompositeOperation = 'lighter';
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  c.globalCompositeOperation = prev;
}
// Dibuja una capa repetida horizontalmente con parallax
export function drawParallax(c, img, camX, factor, y = 0, opts = {}) {
  if (!img) return;
  const w = img.width * (opts.scale || 1), h = img.height * (opts.scale || 1);
  let x = -((camX * factor) % w);
  if (x > 0) x -= w;
  for (; x < W; x += w) c.drawImage(img, Math.round(x), Math.round(y), w, h);
}
