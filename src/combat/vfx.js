// Biblioteca de efectos de combate. Cada efecto: { t, life, update(dt), draw(c) }.
// Se combinan según arma y elementos para que cada técnica tenga una firma visual reconocible.
import { glow } from '../engine/renderer.js';

const R = (a, b) => a + Math.random() * (b - a);

export class VFX {
  constructor(G) { this.G = G; this.list = []; }
  add(e) { e.t = 0; this.list.push(e); return e; }
  update(dt) { for (let i = this.list.length - 1; i >= 0; i--) { const e = this.list[i]; e.t += dt; e.update && e.update(dt); if (e.t >= e.life) this.list.splice(i, 1); } }
  draw(c, layer = 'front') { for (const e of this.list) if ((e.layer || 'front') === layer) { c.save(); e.draw(c); c.restore(); } }
  clear() { this.list.length = 0; }

  // ── Estela de arma: un arco que barre. width/arc según familia; color según elemento ──
  slash(x, y, opts = {}) {
    const { color = '#e8e0cc', width = 3, arc = 1, dir = 1, heavy = false, element } = opts;
    const r = 26 * arc, a0 = -1.3, a1 = 1.0;
    this.add({ life: heavy ? 0.34 : 0.22, draw(c) {
      const k = Math.min(1, this.t / (this.life * 0.45)), fade = 1 - Math.max(0, (this.t - this.life * 0.45) / (this.life * 0.55));
      const end = a0 + (a1 - a0) * k;
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {
        c.strokeStyle = color; c.globalAlpha = fade * (0.9 - i * 0.28); c.lineWidth = width * (1 - i * 0.3);
        c.beginPath(); c.ellipse(x, y, r + i * 3, r * 0.55 + i * 2, dir < 0 ? Math.PI : 0, a0 + i * 0.05, end); c.stroke();
      }
      if (element) { c.globalAlpha = fade * 0.6; glow(c, x + Math.cos(end) * r * dir, y + Math.sin(end) * r * 0.55, 18, hexA(color), 0.6); }
    } });
    if (element === 'fuego') for (let i = 0; i < 18; i++) this.G.particles.emit('ember', x + R(-24, 24), y + R(-14, 14), 1, { world: false, vx: [-40, 40], vy: [-70, -20] });
    if (element === 'hielo') this.shards(x, y, 8, '#d8f5ff');
    if (element === 'rayo') for (let i = 0; i < 3; i++) this.bolt(x - 20, y + R(-10, 10), x + 22, y + R(-14, 14), '#f3e66b', 0.12);
    if (element === 'veneno') for (let i = 0; i < 10; i++) this.G.particles.emit('heal', x + R(-16, 16), y + R(-10, 10), 1, { world: false, color: '#9be06b', vy: [-30, -8] });
    if (element === 'sombra') this.G.particles.emit('null', x, y, 14, { world: false, spread: 18, color: '#a585d6' });
    if (element === 'luz') { this.flare(x, y, '#ffe9a8', 26); }
  }
  // Rayo: polilínea quebrada que se recalcula cada fotograma
  bolt(x1, y1, x2, y2, color = '#f3e66b', life = 0.26) {
    this.add({ life, draw(c) {
      const n = 8, a = 1 - this.t / this.life;
      c.globalCompositeOperation = 'lighter';
      for (let pass = 0; pass < 2; pass++) {
        c.strokeStyle = pass ? '#ffffff' : color; c.lineWidth = pass ? 1 : 3; c.globalAlpha = a * (pass ? 1 : 0.6);
        c.beginPath(); c.moveTo(x1, y1);
        for (let i = 1; i < n; i++) { const k = i / n; c.lineTo(x1 + (x2 - x1) * k + R(-6, 6), y1 + (y2 - y1) * k + R(-9, 9)); }
        c.lineTo(x2, y2); c.stroke();
      }
    } });
  }
  // Esquirlas de hielo / fractura
  shards(x, y, n = 12, color = '#d8f5ff', big = false) {
    const ps = Array.from({ length: n }, () => ({ x, y, vx: R(-90, 90) * (big ? 1.5 : 1), vy: R(-120, 20), a: R(0, 6), va: R(-12, 12), s: R(2, big ? 7 : 4) }));
    this.add({ life: 0.7, update(dt) { for (const p of ps) { p.vy += 300 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; } }, draw(c) {
      c.globalAlpha = 1 - this.t / this.life; c.fillStyle = color;
      for (const p of ps) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.beginPath(); c.moveTo(0, -p.s); c.lineTo(p.s * 0.5, p.s); c.lineTo(-p.s * 0.5, p.s); c.closePath(); c.fill(); c.restore(); }
    } });
  }
  // Onda expansiva a ras de suelo
  shockwave(x, y, color = '#f0d898', max = 90) {
    this.add({ life: 0.5, layer: 'back', draw(c) {
      const k = this.t / this.life; c.globalCompositeOperation = 'lighter';
      c.strokeStyle = color; c.globalAlpha = (1 - k) * 0.9; c.lineWidth = 3 * (1 - k) + 1;
      c.beginPath(); c.ellipse(x, y, max * k + 6, (max * k + 6) * 0.22, 0, 0, Math.PI * 2); c.stroke();
    } });
  }
  // Explosión: destello, anillo y brasas
  explosion(x, y, color = '#ffb36b', size = 40) {
    this.flare(x, y, color, size);
    this.add({ life: 0.45, draw(c) {
      const k = this.t / this.life; c.globalCompositeOperation = 'lighter';
      c.strokeStyle = color; c.globalAlpha = 1 - k; c.lineWidth = 4 * (1 - k) + 1;
      c.beginPath(); c.arc(x, y, size * (0.3 + k), 0, Math.PI * 2); c.stroke();
    } });
    for (let i = 0; i < 26; i++) this.G.particles.emit('spark', x, y, 1, { world: false, color });
  }
  flare(x, y, color, size = 30) {
    this.add({ life: 0.3, draw(c) { glow(c, x, y, size * (1 + this.t * 2), hexA(color), 0.9 * (1 - this.t / this.life)); } });
  }
  // Destello de impacto: estrella de líneas
  impact(x, y, color = '#fff6d8', crit = false) {
    const rays = crit ? 10 : 6, len = crit ? 30 : 18;
    this.add({ life: crit ? 0.22 : 0.14, draw(c) {
      const k = this.t / this.life; c.globalCompositeOperation = 'lighter'; c.strokeStyle = color; c.lineWidth = crit ? 2 : 1.4; c.globalAlpha = 1 - k;
      for (let i = 0; i < rays; i++) { const a = i / rays * Math.PI * 2 + (crit ? 0.2 : 0); const r1 = len * k * 0.4, r2 = len * (0.5 + k * 0.6); c.beginPath(); c.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); c.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2); c.stroke(); }
    } });
  }
  // Proyectil que viaja y llama a onHit al llegar
  projectile(x1, y1, x2, y2, color, onHit, dur = 0.32) {
    this.add({ life: dur, update() { const k = this.t / this.life; this.x = x1 + (x2 - x1) * k; this.y = y1 + (y2 - y1) * k - Math.sin(k * Math.PI) * 18; if (k >= 0.98 && !this.done) { this.done = true; onHit && onHit(); } }, draw(c) {
      if (this.x === undefined) return;
      glow(c, this.x, this.y, 16, hexA(color), 0.9); c.fillStyle = '#fff'; c.fillRect(this.x - 1.5, this.y - 1.5, 3, 3);
    } });
    return new Promise(res => setTimeout(res, dur * 1000));
  }
  // Imagen residual del héroe (esquiva de sombra)
  afterimage(draw, x, y, color = 'rgba(165,133,214,1)') {
    this.add({ life: 0.45, layer: 'back', draw(c) { c.globalAlpha = 0.5 * (1 - this.t / this.life); draw(c, x, y, color); } });
  }
  // Anillo de parada perfecta
  parryRing(x, y) {
    this.add({ life: 0.35, draw(c) { const k = this.t / this.life; c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#fff3cf'; c.globalAlpha = 1 - k; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 8 + k * 34, 0, Math.PI * 2); c.stroke(); c.strokeStyle = '#7fd6e8'; c.beginPath(); c.arc(x, y, 4 + k * 22, 0, Math.PI * 2); c.stroke(); } });
    this.flare(x, y, '#fff3cf', 24);
  }
  // Aura del arma mientras se ejecuta una técnica elemental
  aura(getPos, color, life = 0.6) {
    this.add({ life, draw(c) { const p = getPos(); glow(c, p.x, p.y, 22, hexA(color), 0.55 * (1 - this.t / this.life)); } });
  }
}

export function hexA(hex) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},ALPHA)`;
}
