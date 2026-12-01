// Pintores de escenarios: componen los módulos del arte curado en escenas con parallax y luz.
import { W, H, drawParallax, glow } from '../engine/renderer.js';
import { img } from '../engine/assets.js';

// Recortes de los módulos (cajas medidas sobre las imágenes originales)
export const CUT = {
  castle: {
    chandelier: [16, 0, 160, 160], window: [192, 0, 80, 160], gargoyle: [288, 0, 80, 160], torches: [384, 0, 80, 160],
    rubble: [16, 176, 128, 128], stairs: [160, 176, 64, 128], pillarA: [240, 176, 16, 128], pillarB: [272, 176, 16, 128],
    gate: [304, 176, 48, 128], arch: [368, 176, 48, 128],
  },
  church: { window: [0, 0, 160, 192], column: [176, 0, 128, 192], altar: [320, 0, 128, 192], gargoyle: [464, 0, 80, 192], torch: [560, 0, 64, 192] },
  swampGround: [[32, 5, 80, 59], [128, 4, 80, 60], [224, 2, 80, 62]],
  swampPlants: [[27, 72, 38, 34], [165, 76, 45, 32], [89, 86, 55, 21]],
  keepFloor: [320, 152, 32, 72],
  keepDoor: [656, 48, 48, 64],
};

export function blit(c, key, box, x, y, opts = {}) {
  const im = img(key); if (!im) return;
  const [sx, sy, sw, sh] = box;
  const s = opts.scale || 1;
  if (opts.alpha !== undefined) { c.save(); c.globalAlpha = opts.alpha; }
  if (opts.flip) { c.save(); c.translate(Math.round(x) + sw * s, Math.round(y)); c.scale(-1, 1); c.drawImage(im, sx, sy, sw, sh, 0, 0, sw * s, sh * s); c.restore(); }
  else c.drawImage(im, sx, sy, sw, sh, Math.round(x), Math.round(y), sw * s, sh * s);
  if (opts.alpha !== undefined) c.restore();
}
// Imagen completa anclada por abajo en coordenadas del mundo
export function prop(c, key, x, groundY, camX, factor = 1, opts = {}) {
  const im = img(key); if (!im) return;
  const s = opts.scale || 1;
  const sx = Math.round(x - camX * factor);
  if (sx > W + 50 || sx + im.width * s < -50) return;
  if (opts.flip) { c.save(); c.translate(sx + im.width * s, groundY - im.height * s); c.scale(-1, 1); c.drawImage(im, 0, 0, im.width * s, im.height * s); c.restore(); }
  else c.drawImage(im, sx, Math.round(groundY - im.height * s), im.width * s, im.height * s);
}
export function tileRow(c, key, box, y, camX, factor = 1, height) {
  const im = img(key); if (!im) return;
  const [sx, sy, sw, sh] = box;
  const h = height || sh;
  let x = -((camX * factor) % sw); if (x > 0) x -= sw;
  for (; x < W; x += sw) c.drawImage(im, sx, sy, sw, h, Math.round(x), y, sw, h);
}
export function flicker(t, seed = 0) { return 0.85 + Math.sin(t * 9 + seed) * 0.06 + Math.sin(t * 23 + seed * 3) * 0.05; }

// ── Pintores por bioma ──

// El Archivo Hundido: sala antigua verde y oro, ventanas de luz, motas de polvo
export function paintArchive(c, camX, t, area) {
  c.fillStyle = '#0c1a1f'; c.fillRect(0, 0, W, H);
  // pared lejana: fondo del castillo antiguo repetido con parallax suave
  drawParallax(c, img('env.keep.bg'), camX, 0.55, -10);
  c.fillStyle = 'rgba(8,16,22,.35)'; c.fillRect(0, 0, W, H);
  // módulos del castillo gótico como arquitectura media
  for (const m of area.modules || []) {
    const box = CUT.castle[m.k];
    const x = m.x - camX * (m.f ?? 0.85);
    if (x > W + 40 || x + box[2] * (m.s || 1) < -40) continue;
    blit(c, 'env.castle.bg', box, x, area.ground - box[3] * (m.s || 1) + (m.dy || 0), { scale: m.s || 1, flip: m.flip });
  }
  // rayos de luz desde las ventanas altas
  for (const lx of area.shafts || []) {
    const x = lx - camX * 0.55;
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(x, 0, x + 60, H);
    g.addColorStop(0, 'rgba(230,240,200,.055)'); g.addColorStop(1, 'rgba(230,240,200,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x - 6, 20); c.lineTo(x + 22, 20); c.lineTo(x + 90, area.ground); c.lineTo(x + 40, area.ground); c.fill();
    c.restore();
  }
  // suelo
  tileRow(c, 'env.keep.tiles', CUT.keepFloor, area.ground - 2, camX, 1, 50);
  c.fillStyle = '#05090c'; c.fillRect(0, area.ground + 40, W, H);
  for (const l of area.lights || []) glow(c, l.x - camX, l.y, l.r || 50, l.c || 'rgba(255,190,110,ALPHA)', (l.a || 0.3) * flicker(t, l.x));
}

// Vigilia: atardecer eterno, ciudad lejana, casas y faroles
export function paintTown(c, camX, t, area) {
  drawParallax(c, img('env.town.bg'), camX, 0.05, 0);
  glow(c, 260 - camX * 0.05, 120, 180, 'rgba(255,150,100,ALPHA)', 0.18);
  drawParallax(c, img('env.town.mid'), camX, 0.25, 0);
  drawParallax(c, img('env.town.mid'), camX + 190, 0.4, 24);
  c.fillStyle = 'rgba(40,24,48,.25)'; c.fillRect(0, 0, W, H);
  for (const p of area.props || []) prop(c, p.k, p.x, area.ground + (p.dy || 0), camX, 1, { flip: p.flip });
  // calle empedrada
  c.fillStyle = '#2a1d2c'; c.fillRect(0, area.ground, W, H - area.ground);
  c.fillStyle = '#3d2a35'; c.fillRect(0, area.ground, W, 2);
  for (let x = -((camX) % 12); x < W; x += 12) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(Math.round(x), area.ground + 6 + ((Math.round(x + camX) / 12) % 2) * 6, 8, 1); }
  for (const l of area.lights || []) glow(c, l.x - camX, l.y, l.r || 46, 'rgba(255,190,110,ALPHA)', (l.a || 0.35) * flicker(t, l.x));
}

// Bosque de las Raíces: cielo verde podrido, capas de árboles, raíces y calaveras en el suelo
export function paintForest(c, camX, t, area) {
  drawParallax(c, img('env.swamp.bg'), camX, 0.02, 0, { scale: 1.2 });
  drawParallax(c, img('env.swamp.mid1'), camX, 0.15, 0, { scale: 1.2 });
  drawParallax(c, img('env.swamp.mid2'), camX, 0.3, 0, { scale: 1.2 });
  c.fillStyle = 'rgba(10,20,14,.25)'; c.fillRect(0, 0, W, H);
  // los árboles forman un techo de copas continuo: la capa se repite en parallax
  const trees = img('env.swamp.trees');
  if (trees) drawParallax(c, trees, camX, 0.7, area.ground + 6 - trees.height);
  // suelo por trozos (raíces, calaveras, musgo)
  const im = img('env.swamp.tiles');
  if (im) {
    const pieces = CUT.swampGround;
    const start = Math.floor(camX / 80) - 1;
    for (let i = start; i < start + W / 80 + 3; i++) {
      const b = pieces[((i % 3) + 3) % 3];
      c.drawImage(im, b[0], b[1], b[2], b[3], Math.round(i * 80 - camX), area.ground - 8, b[2], b[3]);
    }
  }
  c.fillStyle = '#0c120c'; c.fillRect(0, area.ground + 50, W, H);
  for (const l of area.lights || []) glow(c, l.x - camX, l.y, l.r || 40, l.c || 'rgba(180,240,140,ALPHA)', (l.a || 0.2) * flicker(t, l.x));
}

// La Fortaleza del Umbral: castillo gótico, muros altos, antorchas
export function paintKeep(c, camX, t, area) {
  c.fillStyle = '#060a0c'; c.fillRect(0, 0, W, H);
  for (const m of area.modules || []) {
    const box = CUT.castle[m.k];
    const s = m.s || 1.6;
    const x = m.x - camX * (m.f ?? 0.6);
    if (x > W + 40 || x + box[2] * s < -40) continue;
    blit(c, 'env.castle.bg', box, x, area.ground - box[3] * s + (m.dy || 0), { scale: s, flip: m.flip });
  }
  c.fillStyle = 'rgba(10,6,14,.35)'; c.fillRect(0, 0, W, H);
  tileRow(c, 'env.keep.tiles', CUT.keepFloor, area.ground - 2, camX, 1, 50);
  c.fillStyle = '#030506'; c.fillRect(0, area.ground + 40, W, H);
  for (const l of area.lights || []) glow(c, l.x - camX, l.y, l.r || 60, l.c || 'rgba(255,150,80,ALPHA)', (l.a || 0.32) * flicker(t, l.x));
}

// El Hemiciclo de las Formas: catedral violeta de los Escribas (GothicVania Church Pack).
// Paneles de fondo en parallax, columnas en primer plano, suelo de losas y balaustradas.
const CHURCH_FLOOR = [[0, 168, 48, 40], [64, 167, 48, 41], [128, 167, 48, 41]];
const CHURCH_RAIL = [192, 92, 80, 52];
export function paintHemiciclo(c, camX, t, area) {
  c.fillStyle = '#16142a'; c.fillRect(0, 0, W, H);
  // bóveda: degradado hacia la oscuridad
  const g = c.createLinearGradient(0, 0, 0, area.ground);
  g.addColorStop(0, '#07060d'); g.addColorStop(0.55, '#1a1730'); g.addColorStop(1, '#221d3a');
  c.fillStyle = g; c.fillRect(0, 0, W, area.ground);
  // paneles lejanos (ventana, columna, altar, gárgola, antorcha) repetidos según el patrón del área
  const pat = area.panels || ['window', 'torch', 'column', 'torch', 'gargoyle', 'window', 'altar', 'torch'];
  const f = 0.55, s = 1.05;
  let x = 0, i = 0;
  const widths = pat.map(k => CUT.church[k][2] * s);
  const total = widths.reduce((a, b) => a + b, 0);
  let off = -((camX * f) % total); if (off > 0) off -= total;
  for (x = off; x < W; i++) {
    const k = pat[i % pat.length], box = CUT.church[k];
    blit(c, 'env.church.bgs', box, x, area.ground - box[3] * s + 6, { scale: s });
    x += box[2] * s;
  }
  // velo de profundidad
  c.fillStyle = area.veil || 'rgba(14,10,30,.38)'; c.fillRect(0, 0, W, H);
  // rayos de luz violeta desde las ventanas
  for (const lx of area.shafts || []) {
    const sx = lx - camX * f;
    c.save(); c.globalCompositeOperation = 'lighter';
    const gr = c.createLinearGradient(sx, 0, sx + 60, area.ground);
    gr.addColorStop(0, 'rgba(190,170,255,.07)'); gr.addColorStop(1, 'rgba(190,170,255,0)');
    c.fillStyle = gr; c.beginPath(); c.moveTo(sx - 6, 30); c.lineTo(sx + 26, 30); c.lineTo(sx + 96, area.ground); c.lineTo(sx + 40, area.ground); c.fill();
    c.restore();
  }
  // balaustradas a media distancia
  for (const r of area.rails || []) blit(c, 'env.church.tiles', CHURCH_RAIL, r - camX * 0.9, area.ground - CHURCH_RAIL[3] + 2, {});
  // suelo de losas
  const im = img('env.church.tiles');
  if (im) {
    const start = Math.floor(camX / 48) - 1;
    for (let k = start; k < start + W / 48 + 3; k++) {
      const b = CHURCH_FLOOR[((k % 3) + 3) % 3];
      c.drawImage(im, b[0], b[1], b[2], b[3], Math.round(k * 48 - camX), area.ground - 4, b[2], b[3]);
    }
  }
  c.fillStyle = '#0a0814'; c.fillRect(0, area.ground + 36, W, H);
  for (const l of area.lights || []) glow(c, l.x - camX, l.y, l.r || 50, l.c || 'rgba(255,170,90,ALPHA)', (l.a || 0.3) * flicker(t, l.x));
}
// Columnas en primer plano (se pintan delante del jugador)
export function paintHemicicloFront(c, camX, t, area) {
  const col = img('env.church.column');
  if (!col) return;
  for (const cx of area.columns || []) {
    const x = Math.round(cx - camX * 1.25);
    if (x > W + 20 || x + col.width < -20) continue;
    c.save(); c.globalAlpha = 0.92; c.drawImage(col, x, area.ground + 40 - col.height * 1.35, col.width * 1.35, col.height * 1.35);
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(4,3,10,.55)'; c.fillRect(x, 0, col.width * 1.35, H); c.restore();
  }
}

export const PAINTERS = { archive: paintArchive, town: paintTown, forest: paintForest, keep: paintKeep, hemiciclo: paintHemiciclo };

// Capa delantera opcional (niebla, viñeta, primer plano)
export function paintFront(c, camX, t, area) {
  if (area.fog) {
    c.save(); c.globalAlpha = 0.18;
    const g = c.createLinearGradient(0, area.ground - 40, 0, area.ground + 20);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, area.fog);
    c.fillStyle = g; c.fillRect(0, area.ground - 40, W, 70);
    c.restore();
  }
  for (const f of area.front || []) {
    if (f.type === 'pillar') blit(c, 'env.castle.bg', CUT.castle.pillarA, f.x - camX * 1.25, area.ground - 256, { scale: 2 });
    if (f.type === 'tree') prop(c, 'env.swamp.trees', f.x, area.ground + 40, camX, 1.3, { flip: f.flip });
  }
}
