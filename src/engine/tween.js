// Interpolaciones con curvas de animación (anticipación, rebote, desaceleración).
export const Ease = {
  linear: t => t,
  inQuad: t => t * t, outQuad: t => 1 - (1 - t) * (1 - t), inOutQuad: t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2,
  outCubic: t => 1 - (1 - t) ** 3, inCubic: t => t ** 3, inOutCubic: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2,
  outExpo: t => t === 1 ? 1 : 1 - 2 ** (-10 * t),
  outBack: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2; },
  inBack: t => { const c1 = 1.70158; return (c1 + 1) * t ** 3 - c1 * t * t; },
  outElastic: t => t === 0 || t === 1 ? t : 2 ** (-10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI / 3)) + 1,
};

export class Tweens {
  constructor() { this.list = []; }
  to(obj, props, dur, ease = Ease.outCubic, delay = 0) {
    return new Promise(res => {
      const from = {};
      for (const k in props) from[k] = obj[k];
      this.list.push({ obj, props, from, dur, ease, t: -delay, res });
    });
  }
  wait(sec) { return new Promise(res => this.list.push({ obj: {}, props: {}, from: {}, dur: sec, ease: Ease.linear, t: 0, res })); }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const tw = this.list[i];
      tw.t += dt;
      if (tw.t < 0) continue;
      const k = Math.min(1, tw.t / tw.dur || 1);
      const e = tw.ease(k);
      for (const p in tw.props) tw.obj[p] = tw.from[p] + (tw.props[p] - tw.from[p]) * e;
      if (k >= 1) { this.list.splice(i, 1); tw.res(); }
    }
  }
  clear() { this.list.length = 0; }
}

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
