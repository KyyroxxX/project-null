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
  // Capítulo II: el sol por fin se pone. Noche azul y estrellas; los faroles brillan más.
  if (area.night) {
    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#3a4a8c'; c.fillRect(0, 0, W, H); c.restore();
    c.fillStyle = 'rgba(6,10,30,.18)'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { const sx = ((i * 89 + 13) % W + W - (camX * 0.02) % W) % W, sy = (i * 37 + (i % 3) * 11) % 120; const a = 0.45 + 0.4 * Math.sin(t * 1.3 + i * 1.7); c.fillStyle = `rgba(232,236,255,${a})`; c.fillRect(Math.round(sx), sy, i % 9 ? 1 : 2, i % 9 ? 1 : 2); }
    for (const l of area.lights || []) glow(c, l.x - camX, l.y, (l.r || 46) * 1.3, 'rgba(255,190,110,ALPHA)', 0.35 * flicker(t, l.x));
  }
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

// ── Capítulo II ──
// Un engranaje dibujado a mano (siluetas de la maquinaria del reloj)
function gear(c, x, y, r, teeth, ang, fill, rim) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.fillStyle = fill; c.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const a0 = (i / (teeth * 2)) * Math.PI * 2, rr = i % 2 ? r : r + Math.max(3, r * 0.16);
    const a1 = ((i + 1) / (teeth * 2)) * Math.PI * 2;
    c.lineTo(Math.cos(a0) * rr, Math.sin(a0) * rr); c.lineTo(Math.cos(a1) * rr, Math.sin(a1) * rr);
  }
  c.closePath(); c.fill();
  c.globalCompositeOperation = 'destination-out';
  c.beginPath(); c.arc(0, 0, r * 0.28, 0, Math.PI * 2); c.fill();
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; c.beginPath(); c.arc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.17, 0, Math.PI * 2); c.fill(); }
  c.restore();
  if (rim) { c.save(); c.strokeStyle = rim; c.lineWidth = 1; c.beginPath(); c.arc(x, y, r * 0.28, 0, Math.PI * 2); c.stroke(); c.restore(); }
}
// La Torre del Reloj: el castillo por dentro, con la maquinaria parada que tiembla sin poder girar
export function paintTorre(c, camX, t, area) {
  c.fillStyle = '#0a0806'; c.fillRect(0, 0, W, H);
  const running = area.running && area.running();
  for (const gdef of area.gears || []) {
    const x = gdef.x - camX * (gdef.f ?? 0.35);
    if (x < -gdef.r * 2 || x > W + gdef.r * 2) continue;
    // parado: tiembla a un lado y a otro sin completar el giro; en marcha: gira
    const ang = running ? t * 0.4 * gdef.dir * (40 / gdef.r) : Math.sin(t * 7 + gdef.x) * 0.025;
    gear(c, x, gdef.y, gdef.r, gdef.teeth || 10, ang, gdef.c || 'rgba(70,52,34,.85)', 'rgba(216,166,87,.25)');
  }
  for (const m of area.modules || []) {
    const box = CUT.castle[m.k];
    const sc = m.s || 1.6;
    const x = m.x - camX * (m.f ?? 0.6);
    if (x > W + 40 || x + box[2] * sc < -40) continue;
    blit(c, 'env.castle.bg', box, x, area.ground - box[3] * sc + (m.dy || 0), { scale: sc, flip: m.flip });
  }
  c.fillStyle = 'rgba(30,16,4,.32)'; c.fillRect(0, 0, W, H);
  // polvo dorado en los haces que entran por la esfera del reloj
  for (const lx of area.shafts || []) {
    const sx = lx - camX * 0.5;
    c.save(); c.globalCompositeOperation = 'lighter';
    const gr = c.createLinearGradient(sx, 0, sx + 60, area.ground);
    gr.addColorStop(0, 'rgba(255,200,120,.08)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
    c.fillStyle = gr; c.beginPath(); c.moveTo(sx - 8, 0); c.lineTo(sx + 30, 0); c.lineTo(sx + 100, area.ground); c.lineTo(sx + 40, area.ground); c.fill();
    c.restore();
  }
  tileRow(c, 'env.keep.tiles', CUT.keepFloor, area.ground - 2, camX, 1, 50);
  c.fillStyle = '#050302'; c.fillRect(0, area.ground + 40, W, H);
  for (const l of area.lights || []) glow(c, l.x - camX, l.y, l.r || 60, l.c || 'rgba(255,170,90,ALPHA)', (l.a || 0.3) * flicker(t, l.x));
}
// Vigilia a las 18:50: la misma calle, iteración tras iteración. Cada vuelta, un poco más gastada.
export function paintBucle(c, camX, t, area) {
  const it = area.iter ? area.iter() : 0, broken = area.broken && area.broken();
  const sc = H / 176;
  drawParallax(c, img('env.horror.clouds'), camX + t * (broken ? 8 : 2), 0.05, 0, { scale: sc });
  // el reloj enorme de la ciudad, siempre a las siete menos diez
  const cx = 300 - camX * 0.06, cy = 62;
  glow(c, cx, cy, 70, broken ? 'rgba(191,241,251,ALPHA)' : 'rgba(255,170,90,ALPHA)', 0.22);
  c.fillStyle = 'rgba(232,224,204,.16)'; c.beginPath(); c.arc(cx, cy, 30, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(232,224,204,.35)'; c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, 30, 0, Math.PI * 2); c.stroke();
  for (let h = 0; h < 12; h++) { const a = h / 12 * Math.PI * 2; c.fillStyle = 'rgba(232,224,204,.4)'; c.fillRect(Math.round(cx + Math.sin(a) * 26) - 1, Math.round(cy - Math.cos(a) * 26) - 1, 2, 2); }
  const mins = broken ? 0 : 50 + Math.sin(t * 6) * 0.15, hrs = broken ? 7 : 6 + 50 / 60;
  const hand = (len, a, w) => { c.strokeStyle = 'rgba(232,224,204,.7)'; c.lineWidth = w; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(a) * len, cy - Math.cos(a) * len); c.stroke(); };
  hand(24, mins / 60 * Math.PI * 2, 1); hand(16, hrs / 12 * Math.PI * 2, 2);
  drawParallax(c, img('env.horror.town'), camX, 0.18, 0, { scale: sc });
  c.fillStyle = `rgba(${broken ? '20,30,60' : '50,24,70'},${Math.min(0.5, 0.22 + it * 0.035)})`; c.fillRect(0, 0, W, H);
  for (const p of area.props || []) prop(c, p.k, p.x, area.ground + (p.dy || 0), camX, 1, { flip: p.flip });
  // la calle: la de Vigilia, pero más fría
  c.fillStyle = '#1d1726'; c.fillRect(0, area.ground, W, H - area.ground);
  c.fillStyle = '#342a40'; c.fillRect(0, area.ground, W, 2);
  for (let x = -((camX) % 12); x < W; x += 12) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(Math.round(x), area.ground + 6 + ((Math.round(x + camX) / 12) % 2) * 6, 8, 1); }
  // desgaste: cada iteración deja más «grano» en la imagen
  if (!broken && it > 1) { c.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < it * 10; i++) c.fillRect((i * 97 + Math.floor(t * 12) * 31) % W, (i * 53) % H, 1, 1); }
  for (const l of area.lights || []) glow(c, l.x - camX, l.y, l.r || 46, broken ? 'rgba(191,241,251,ALPHA)' : 'rgba(255,190,110,ALPHA)', (l.a || 0.3) * flicker(t, l.x));
}

// ── Capítulo III ──
// Las Salinas Mudas: el cementerio gótico blanqueado por la sal. Luna pálida, lápidas encostradas y el suelo como un espejo seco.
const SALT = 'grayscale(1) brightness(2.6) contrast(0.7)';
export function paintSalinas(c, camX, t, area) {
  const sc = H / 224;
  c.fillStyle = '#c9ccd6'; c.fillRect(0, 0, W, H);
  c.save(); c.filter = SALT;
  drawParallax(c, img('env.cem.moon'), camX, 0.02, 0, { scale: sc });
  drawParallax(c, img('env.cem.mountains'), camX, 0.12, 0, { scale: sc });
  drawParallax(c, img('env.cem.graveyard'), camX, 0.3, 12, { scale: sc });
  c.restore();
  c.fillStyle = 'rgba(214,222,238,.28)'; c.fillRect(0, 0, W, area.ground);
  // bruma blanca sobre el horizonte
  const g = c.createLinearGradient(0, area.ground - 90, 0, area.ground);
  g.addColorStop(0, 'rgba(235,238,245,0)'); g.addColorStop(1, 'rgba(235,238,245,.55)');
  c.fillStyle = g; c.fillRect(0, area.ground - 90, W, 90);
  // lápidas, árboles secos y estatuas, también encostrados de sal
  c.save(); c.filter = 'grayscale(0.85) brightness(2.1) contrast(0.85)';
  for (const p of area.props || []) prop(c, p.k, p.x, area.ground + 4 + (p.dy || 0), camX, p.f ?? 1, { flip: p.flip });
  c.restore();
  // el suelo: costra de sal con grietas hexagonales y destellos
  c.fillStyle = '#dfe2ea'; c.fillRect(0, area.ground, W, H - area.ground);
  c.fillStyle = '#f4f5f9'; c.fillRect(0, area.ground, W, 2);
  c.strokeStyle = 'rgba(120,128,150,.35)'; c.lineWidth = 1; c.beginPath();
  for (let k = Math.floor(camX / 26) - 1; k < Math.floor(camX / 26) + W / 26 + 2; k++) {
    const x = Math.round(k * 26 - camX), y0 = area.ground + 6 + (k % 2) * 7;
    c.moveTo(x, y0); c.lineTo(x + 13, y0 + 4); c.lineTo(x + 26, y0); c.moveTo(x + 13, y0 + 4); c.lineTo(x + 13, y0 + 16);
  }
  c.stroke();
  for (let i = 0; i < 26; i++) {
    const wx = ((i * 173) % 1400) + Math.floor(camX / 1400) * 1400, sx = Math.round(wx - camX);
    const a = Math.max(0, Math.sin(t * 2 + i * 1.9)) * 0.9;
    if (sx < -4 || sx > W + 4 || a < 0.2) continue;
    c.fillStyle = `rgba(255,255,255,${a})`; c.fillRect(sx, area.ground + 4 + (i * 7) % 28, 1, 1);
  }
  // charcos de salmuera que reflejan el cielo
  for (const px of area.pools || []) {
    const x = Math.round(px - camX);
    if (x < -80 || x > W + 80) continue;
    c.fillStyle = 'rgba(150,170,200,.35)'; c.beginPath(); c.ellipse(x, area.ground + 14, 46, 5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - 20, area.ground + 12, 14, 1);
  }
  for (const l of area.lights || []) glow(c, l.x - camX, l.y, l.r || 50, l.c || 'rgba(200,220,255,ALPHA)', (l.a || 0.25) * flicker(t, l.x));
}

// ── Capítulo IV ──
// La Ciudad de los Moldes: ciudad nocturna verdosa (GothicVania Patreon, night town) con farolas y adoquines.
export function paintMoldes(c, camX, t, area) {
  const sc = H / 224;
  drawParallax(c, img('env.nt.sky'), camX, 0.0, 0, { scale: sc });
  drawParallax(c, img('env.nt.clouds'), camX + t * 4, 0.04, 0, { scale: sc });
  drawParallax(c, img('env.nt.mountains'), camX, 0.08, 0, { scale: sc });
  // luces de la montaña: parpadean como si alguien todavía viviera allí arriba
  c.save(); c.globalAlpha = 0.6 + Math.sin(t * 1.7) * 0.25; drawParallax(c, img('env.nt.lights'), camX, 0.08, 0, { scale: sc }); c.restore();
  const far = img('env.nt.far'), forest = img('env.nt.forest'), town = img('env.nt.town');
  if (forest) drawParallax(c, forest, camX, 0.2, area.ground - forest.height * 1.6 + 6, { scale: 1.6 });
  if (far) drawParallax(c, far, camX, 0.3, area.ground - far.height * 1.5, { scale: 1.5 });
  if (town) drawParallax(c, town, camX, 0.5, area.ground - town.height * 1.45 + 4, { scale: 1.45 });
  c.fillStyle = 'rgba(8,20,22,.18)'; c.fillRect(0, 0, W, H);
  for (const p of area.props || []) prop(c, p.k, p.x, area.ground + (p.dy || 0), camX, 1, { flip: p.flip });
  // adoquines verdosos
  c.fillStyle = '#16201f'; c.fillRect(0, area.ground, W, H - area.ground);
  c.fillStyle = '#2c3d38'; c.fillRect(0, area.ground, W, 2);
  for (let x = -((camX) % 14); x < W; x += 14) { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(Math.round(x), area.ground + 6 + ((Math.round(x + camX) / 14) % 2) * 6, 10, 1); }
  for (const l of area.lights || []) glow(c, l.x - camX, l.y, l.r || 46, l.c || 'rgba(255,214,140,ALPHA)', (l.a || 0.35) * flicker(t, l.x));
}

// ── Capítulo V ──
// El Camino del Silencio: las montañas del atardecer (las del título), un sendero de piedra que sube hacia el Templo.
export function paintCumbre(c, camX, t, area) {
  const y0 = area.ground - 300;
  drawParallax(c, img('env.dusk.bg'), camX, 0.02, y0, { scale: 2 });
  glow(c, 360 - camX * 0.02, area.ground - 140, 130, 'rgba(255,170,90,ALPHA)', 0.28);
  drawParallax(c, img('env.dusk.far'), camX, 0.08, y0, { scale: 2 });
  drawParallax(c, img('env.dusk.mountains'), camX, 0.18, y0, { scale: 2 });
  drawParallax(c, img('env.dusk.trees'), camX, 0.35, y0 + 6, { scale: 2 });
  const g = c.createLinearGradient(0, 100, 0, area.ground);
  g.addColorStop(0, 'rgba(40,20,40,0)'); g.addColorStop(1, 'rgba(12,8,20,.5)');
  c.fillStyle = g; c.fillRect(0, 0, W, area.ground);
  // sendero de piedra
  c.fillStyle = '#120c16'; c.fillRect(0, area.ground, W, H - area.ground);
  c.fillStyle = '#2b1f2e'; c.fillRect(0, area.ground, W, 2);
  for (let k = Math.floor(camX / 18) - 1; k < Math.floor(camX / 18) + W / 18 + 2; k++) {
    const x = Math.round(k * 18 - camX), h = 3 + ((k * 7) % 4);
    c.fillStyle = 'rgba(90,70,90,.35)'; c.fillRect(x, area.ground + 4 + ((k * 5) % 9), 8 + (k % 3) * 3, h);
  }
  for (const l of area.lights || []) glow(c, l.x - camX, l.y, l.r || 50, l.c || 'rgba(255,190,120,ALPHA)', (l.a || 0.3) * flicker(t, l.x));
}

// ── Zonas opcionales: cada una con su propia arquitectura ──
// Estanterías procedurales: lomos de libros de colores apagados, estables entre fotogramas (semilla por estante)
function shelves(c, camX, f, ground, t, tint) {
  const span = 150, off = camX * f;
  const first = Math.floor(off / span) - 1;
  for (let i = first; i < first + W / span + 3; i++) {
    const x = Math.round(i * span - off);
    c.fillStyle = '#120d0b'; c.fillRect(x, ground - 170, 120, 170);
    c.fillStyle = '#2a1d14'; c.fillRect(x - 4, ground - 174, 128, 6); c.fillRect(x - 4, ground - 4, 128, 4);
    for (let r = 0; r < 5; r++) {
      const y = ground - 168 + r * 33;
      c.fillStyle = '#2a1d14'; c.fillRect(x, y + 28, 120, 4);
      let bx = x + 3, k = (i * 31 + r * 7) >>> 0;
      while (bx < x + 116) {
        k = (k * 1103515245 + 12345) >>> 0;
        const w = 4 + (k % 7), h = 18 + ((k >> 4) % 10), hue = (k >> 8) % 4;
        if ((k >> 12) % 9 === 0) { bx += w + 3; continue; }   // huecos: libros que faltan
        c.fillStyle = tint[hue]; c.fillRect(bx, y + 28 - h, w, h);
        c.fillStyle = 'rgba(255,230,180,.08)'; c.fillRect(bx, y + 28 - h + 3, w, 1);
        bx += w + 1;
      }
    }
  }
}
export function paintCripta(c, camX, t, area) {
  c.fillStyle = '#050608'; c.fillRect(0, 0, W, H);
  shelves(c, camX, 0.35, area.ground - 30, t, ['#2b2340', '#3a2a22', '#1f2e33', '#3b1f24']);
  c.fillStyle = 'rgba(4,6,10,.55)'; c.fillRect(0, 0, W, H);
  shelves(c, camX, 0.7, area.ground, t, ['#463a5e', '#5a4030', '#2c4650', '#5c2c34']);
  // cadenas colgando del techo
  c.strokeStyle = 'rgba(120,110,100,.45)'; c.lineWidth = 1;
  for (let i = 0; i < 9; i++) { const x = ((i * 173 - camX * 0.85) % (W + 200) + W + 200) % (W + 200) - 100; const len = 40 + (i * 37) % 70; c.beginPath(); for (let y = 0; y < len; y += 4) { c.moveTo(x + Math.sin(t + i) * 0.6, y); c.lineTo(x + Math.sin(t + i) * 0.6, y + 2); } c.stroke(); }
  tileRow(c, 'env.keep.tiles', CUT.keepFloor, area.ground - 2, camX, 1, 50);
  c.fillStyle = '#020304'; c.fillRect(0, area.ground + 40, W, H);
  // velas sobre los estantes
  for (const l of area.lights || []) { glow(c, l.x - camX, l.y, l.r || 36, l.c || 'rgba(255,190,110,ALPHA)', (l.a || 0.34) * flicker(t, l.x)); c.fillStyle = '#e8d8b0'; c.fillRect(Math.round(l.x - camX) - 1, l.y + 4, 2, 6); }
  const g = c.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, W * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
}
export function paintArmeria(c, camX, t, area) {
  paintKeep(c, camX, t, area);
  // soportes de armas y armaduras en fila, a contraluz
  const span = 110, off = camX * 0.85, first = Math.floor(off / span) - 1, gy = area.ground;
  for (let i = first; i < first + W / span + 3; i++) {
    const x = Math.round(i * span - off) + 20;
    c.fillStyle = '#16141a'; c.fillRect(x, gy - 6, 40, 6); c.fillRect(x + 18, gy - 64, 4, 58);
    c.fillStyle = '#25232b'; c.fillRect(x + 10, gy - 62, 20, 26); c.fillRect(x + 12, gy - 74, 16, 12);   // peto y yelmo
    c.fillStyle = '#0c0b10'; c.fillRect(x + 16, gy - 70, 8, 2);                                           // rendija
    c.strokeStyle = '#3a3640'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 2, gy - 4); c.lineTo(x + 6, gy - 70); c.moveTo(x + 38, gy - 4); c.lineTo(x + 34, gy - 70); c.stroke();
    if (i % 3 === 0) glow(c, x + 20, gy - 66, 14, 'rgba(160,170,195,ALPHA)', 0.06 + Math.sin(t * 1.3 + i) * 0.03);
  }
}
export function paintClaro(c, camX, t, area) {
  paintForest(c, camX, t, area);
  // neblina verde y musgo colgante que respira
  c.fillStyle = 'rgba(40,80,30,.22)'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) {
    const x = ((i * 97 - camX * 0.9) % (W + 120) + W + 120) % (W + 120) - 60, len = 30 + (i * 53) % 60 + Math.sin(t * 0.8 + i) * 4;
    c.fillStyle = 'rgba(70,110,50,.55)'; c.fillRect(Math.round(x), 0, 3, len); c.fillRect(Math.round(x) - 2, len - 6, 7, 6);
  }
  const g = c.createLinearGradient(0, area.ground - 60, 0, area.ground + 10); g.addColorStop(0, 'rgba(120,180,90,0)'); g.addColorStop(1, 'rgba(120,180,90,.18)'); c.fillStyle = g; c.fillRect(0, area.ground - 60, W, 70);
}

export function paintTejados(c, camX, t, area) {
  const sc = H / 224;
  drawParallax(c, img('env.nt.sky'), camX, 0.0, 0, { scale: sc });
  drawParallax(c, img('env.nt.clouds'), camX + t * 4, 0.04, 0, { scale: sc });
  drawParallax(c, img('env.nt.mountains'), camX, 0.08, 0, { scale: sc });
  c.save(); c.globalAlpha = 0.6 + Math.sin(t * 1.7) * 0.25; drawParallax(c, img('env.nt.lights'), camX, 0.08, 0, { scale: sc }); c.restore();
  // la ciudad queda por debajo: solo asoman sus tejados detrás de la cumbrera
  const town = img('env.nt.town'), far = img('env.nt.far');
  if (far) drawParallax(c, far, camX, 0.2, area.ground - far.height * 1.2 + 70, { scale: 1.2 });
  if (town) drawParallax(c, town, camX, 0.4, area.ground - town.height * 1.3 + 90, { scale: 1.3 });
  c.fillStyle = 'rgba(8,14,24,.35)'; c.fillRect(0, 0, W, H);
  // chimeneas con humo
  for (let i = 0; i < 8; i++) {
    const x = Math.round(((i * 211 + 90 - camX) % (W + 260) + W + 260) % (W + 260) - 130), h = 26 + (i * 13) % 20;
    c.fillStyle = '#2b2026'; c.fillRect(x, area.ground - h, 14, h); c.fillStyle = '#3c2c30'; c.fillRect(x - 2, area.ground - h - 3, 18, 4);
    for (let k = 0; k < 3; k++) { const ph = (t * 0.35 + k / 3 + i * 0.13) % 1; c.fillStyle = `rgba(160,160,175,${0.18 * (1 - ph)})`; c.beginPath(); c.arc(x + 7 + Math.sin(ph * 6 + i) * 6, area.ground - h - 6 - ph * 40, 3 + ph * 6, 0, 7); c.fill(); }
  }
  // cumbrera y tejas en escamas hasta el borde inferior
  c.fillStyle = '#1d1418'; c.fillRect(0, area.ground, W, H - area.ground);
  for (let row = 0; row < 7; row++) {
    const y = area.ground + 2 + row * 7, ox = ((row % 2) * 7 - camX) % 14;
    c.fillStyle = row === 0 ? '#5a3a34' : row % 2 ? '#3e2a2a' : '#4a3030';
    for (let x = ox - 14; x < W + 14; x += 14) { c.beginPath(); c.arc(x + 7, y, 7, 0, Math.PI); c.fill(); }
  }
  c.fillStyle = '#6b4a3e'; c.fillRect(0, area.ground - 1, W, 3);
  for (const l of area.lights || []) glow(c, l.x - camX, l.y, l.r || 46, l.c || 'rgba(255,214,140,ALPHA)', (l.a || 0.3) * flicker(t, l.x));
}

export const PAINTERS = { cripta: paintCripta, tejados: paintTejados, armeria: paintArmeria, claro: paintClaro, archive: paintArchive, town: paintTown, forest: paintForest, keep: paintKeep, hemiciclo: paintHemiciclo, torre: paintTorre, bucle: paintBucle, salinas: paintSalinas, moldes: paintMoldes, cumbre: paintCumbre };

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
