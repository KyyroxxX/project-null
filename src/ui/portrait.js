// Retratos para medallones: recorta el torso y la cabeza de un sprite animado y lo pinta en un lienzo.
import { animDef, img, heroComposite } from '../engine/assets.js';
import { glow } from '../engine/renderer.js';

// Personajes con nombre → animación de su sprite (Ordo se dibuja aparte)
export const SPEAKER_ANIM = { Vey: 'hero.idle', Maren: 'npc.woman.idle', Hollis: 'npc.hatman.idle', Aldric: 'npc.bearded.idle', Tobin: 'npc.oldman.idle', Copista: 'en.wizard.idle', Miguel: 'hero@cazador.idle', Ida: 'en.halo', Imelda: 'en.halo', Oriol: 'hero@monje.idle', 'Darío': 'hero@ceniza.idle', Brisa: 'en.halo', Santa: 'en.angel', Centinela: 'en.skeleton', '???': 'boss.demon.idle' };

function frameSource(def, frame) {
  if (def.frames) return { src: img(def.frames)?.[frame], sx: 0 };
  return { src: img(def.img), sx: ((def.start || 0) + frame) * def.fw };
}
// Caja del contenido opaco del primer fotograma (cacheada): para centrar bien sprites con mucho aire
const bboxCache = new Map();
function bbox(def) {
  if (bboxCache.has(def.key)) return bboxCache.get(def.key);
  const { src, sx } = frameSource(def, 0);
  if (!src) return null;
  const c = document.createElement('canvas'); c.width = def.fw; c.height = def.fh;
  const x = c.getContext('2d'); x.drawImage(src, sx, 0, def.fw, def.fh, 0, 0, def.fw, def.fh);
  const d = x.getImageData(0, 0, def.fw, def.fh).data;
  let x0 = def.fw, x1 = 0, y0 = def.fh, y1 = 0;
  for (let y = 0; y < def.fh; y++) for (let i = 0; i < def.fw; i++) if (d[(y * def.fw + i) * 4 + 3] > 30) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const b = { x0, x1, y0, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  bboxCache.set(def.key, b);
  return b;
}

/** Pinta un retrato en ctx (w×h). key: animación; t: tiempo; mode: 'bust' (busto) o 'full' (cuerpo entero) */
export function drawPortrait(ctx, key, t, w, h, opts = {}) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, w, h);
  if (key === 'ordo') { drawOrdoPortrait(ctx, t, w, h); return; }
  const def = animDef(key); if (!def) return;
  const b = bbox(def); if (!b) return;
  const f = Math.floor(t * def.fps) % def.n;
  let { src, sx } = frameSource(def, f);
  if (!src) return;
  // el héroe con su equipo (paperdoll): mismo encuadre, desplazado por el margen de la imagen compuesta
  const comp = heroComposite(def, f);
  let fw = def.fw, fh = def.fh, pxo = 0, pyo = 0;
  if (comp) { src = comp.canvas; sx = 0; fw = comp.fw; fh = comp.fh; pxo = comp.px; pyo = comp.py; }
  const mode = opts.mode || 'bust';
  // busto: la mitad superior del contenido; cuerpo: todo
  const ch = mode === 'bust' ? Math.max(20, b.h * 0.58) : b.h;
  const cw = Math.max(b.w, ch * (w / h));
  const s = Math.max(1, Math.floor(Math.min(w / cw, h / ch) * (opts.zoom || 1)));
  const cx = b.x0 + b.w / 2 + pxo, cy = b.y0 + ch / 2 + pyo;
  ctx.save();
  if (opts.flip) { ctx.translate(w, 0); ctx.scale(-1, 1); }
  ctx.drawImage(src, sx, 0, fw, fh, Math.round(w / 2 - cx * s), Math.round(h / 2 - cy * s + (mode === 'bust' ? s * 2 : 0)), fw * s, fh * s);
  ctx.restore();
}
function drawOrdoPortrait(c, t, w, h) {
  const x = w / 2, y = h / 2;
  glow(c, x, y, w * 0.55, 'rgba(127,214,232,ALPHA)', 0.55);
  c.save(); c.translate(x, y); c.rotate(Math.PI / 4 + Math.sin(t * 1.3) * 0.2);
  const s = w * 0.16;
  c.fillStyle = '#bff1fb'; c.fillRect(-s, -s, s * 2, s * 2);
  c.strokeStyle = 'rgba(127,214,232,.9)'; c.lineWidth = Math.max(1, w * 0.03); c.strokeRect(-s * 1.8, -s * 1.8, s * 3.6, s * 3.6);
  c.restore();
  c.fillStyle = '#fff'; c.fillRect(Math.round(x - 1), Math.round(y - 1), 2, 2);
}

// Medallón vivo: un <canvas> que se repinta solo mientras está en el documento
export function livePortrait(key, size, opts = {}) {
  const cv = document.createElement('canvas');
  cv.width = size; cv.height = size;
  cv.className = 'np-portrait';
  const ctx = cv.getContext('2d');
  const t0 = performance.now();
  const loop = () => {
    if (!cv.isConnected && cv.dataset.started) return;
    cv.dataset.started = '1';
    drawPortrait(ctx, typeof key === 'function' ? key() : key, (performance.now() - t0) / 1000, size, size, opts);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  return cv;
}
