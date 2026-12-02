// Paperdoll del Espadachín Violeta: el equipo se ve en el personaje.
// El sprite original trae la espada pintada. Aquí se borra (por fotograma, a lo largo de la hoja) y se compone de nuevo:
//   escudo a la espalda → cuerpo (con la ropa teñida según torso, manos y pies) → yelmo → arma de su familia.
// El arma sigue a la mano en cada fotograma y cada familia tiene su propio movimiento al atacar.
// Todo se dibuja con píxeles del mismo tamaño que el sprite, para que encaje con el arte original.
import { img, setHeroCompositor } from './assets.js';

// Mano (empuñadura) y punta de la hoja original en cada fotograma (medidos sobre los PNG de 100×59)
const BLADE = {
  'he.idle': [[[36, 38], [10, 58]], [[37, 38], [11, 58]], [[37, 39], [12, 58]], [[37, 38], [11, 58]]],
  'he.run': [[[32, 37], [9, 56]], [[34, 34], [11, 53]], [[31, 36], [9, 54]], [[32, 35], [8, 54]], [[31, 34], [7, 53]], [[33, 37], [10, 56]]],
  'he.attack': [[[57, 30], [26, 31]], [[51, 33], [84, 34]], [[62, 31], [96, 33]], [[62, 31], [97, 34]], [[62, 31], [96, 33]]],
  'he.hurt': [[[18, 31], [12, 59]]],
  'he.crouch': [[[33, 30], [9, 51]]],
};
// Dónde va el escudo en cada fotograma: [x, y] en la mano libre (delante del cuerpo) o null = a la espalda (detrás).
// Medido sobre los fotogramas: en reposo, al agacharse y al recibir el golpe la mano libre se ve; al correr, el escudo
// va en el antebrazo delantero; al atacar el brazo libre queda atrás y el escudo se cuelga a la espalda.
const SHIELD_AT = {
  'he.idle': [[64, 40], [64, 40], [64, 41], [64, 40]],
  'he.run': [[62, 32], [62, 31], [62, 32], [66, 33], [62, 31], [62, 32]],
  'he.attack': [null, null, null, null, null],
  'he.hurt': [[63, 24]],
  'he.crouch': [[55, 38]],
};
const HILT = new Set(['225,146,77', '187,110,62', '152,62,29']);
const LIGHT = new Set(['213,182,162', '255,217,185', '138,121,112']);
const BODY = ['58,27,99', '43,20,113', '96,33,128', '58,47,155', '140,36,139'];   // tela
const SASH = ['156,5,101', '213,9,100'];                                            // fajín
const SKIN = ['187,110,62', '225,146,77', '152,62,29'];
const HAIR = new Set(['255,217,185', '213,182,162']);

const PAD_X = 34, PAD_Y = 24, CW = 100 + PAD_X * 2, CH = 59 + PAD_Y * 2;
const base = new Map();      // 'he.idle#0' → { canvas (sin espada), hilt, ang, head, torso, feetY }
const cache = new Map();     // firma → canvas compuesto

function rgb(d, p) { return d[p + 3] < 10 ? null : d[p] + ',' + d[p + 1] + ',' + d[p + 2]; }

// Quita la espada pintada y mide cabeza, torso y pies
function prepare(key, i) {
  const id = key + '#' + i; if (base.has(id)) return base.get(id);
  const src = img(key)?.[i]; const anchor = BLADE[key]?.[i];
  if (!src || !anchor) return null;
  const c = document.createElement('canvas'); c.width = 100; c.height = 59;
  const x = c.getContext('2d'); x.drawImage(src, 0, 0);
  const im = x.getImageData(0, 0, 100, 59), d = im.data, P = (a, b) => (b * 100 + a) * 4;
  const [hilt, tip] = anchor, vx = tip[0] - hilt[0], vy = tip[1] - hilt[1], L = Math.hypot(vx, vy);
  const bodyNear = (a, b) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const aa = a + dx, bb = b + dy; if (aa < 0 || bb < 0 || aa >= 100 || bb >= 59) continue; const k = rgb(d, P(aa, bb)); if (k && (BODY.includes(k) || SASH.includes(k))) return true; } return false; };
  const kill = [];
  for (let y = 0; y < 59; y++) for (let a = 0; a < 100; a++) {
    const k = rgb(d, P(a, y)); if (!k) continue;
    const t = ((a - hilt[0]) * vx + (y - hilt[1]) * vy) / (L * L); if (t < 0.06 || t > 1.1) continue;
    const dist = Math.abs((a - hilt[0]) * vy - (y - hilt[1]) * vx) / L; if (dist > 4.2) continue;
    if (LIGHT.has(k) || HILT.has(k) || !bodyNear(a, y)) kill.push(P(a, y));
  }
  for (const p of kill) d[p + 3] = 0;
  // restos sueltos de la hoja: píxeles cerca de la línea con menos de dos vecinos
  for (let pass = 0; pass < 2; pass++) for (let y = 1; y < 58; y++) for (let a = 1; a < 99; a++) {
    const p = P(a, y); if (d[p + 3] < 10) continue;
    const t = ((a - hilt[0]) * vx + (y - hilt[1]) * vy) / (L * L); if (t < -0.15 || t > 1.15) continue;
    const dist = Math.abs((a - hilt[0]) * vy - (y - hilt[1]) * vx) / L; if (dist > 7) continue;
    let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && d[P(a + dx, y + dy) + 3] > 10) n++;
    if (n < 2) d[p + 3] = 0;
  }
  x.putImageData(im, 0, 0);
  // medidas del cuerpo ya sin espada
  let top = 59, bottom = 0;
  for (let y = 0; y < 59; y++) for (let a = 0; a < 100; a++) if (d[P(a, y) + 3] > 10) { if (y < top) top = y; if (y > bottom) bottom = y; }
  let hx0 = 99, hx1 = 0, hy0 = 59, hy1 = 0, tx = 0, ty = 0, tn = 0;
  for (let y = top; y <= Math.min(58, top + 13); y++) for (let a = 0; a < 100; a++) { const k = rgb(d, P(a, y)); if (k && HAIR.has(k)) { hx0 = Math.min(hx0, a); hx1 = Math.max(hx1, a); hy0 = Math.min(hy0, y); hy1 = Math.max(hy1, y); } }
  for (let y = top + 12; y <= Math.min(58, top + 30); y++) for (let a = 0; a < 100; a++) { const k = rgb(d, P(a, y)); if (k && BODY.includes(k)) { tx += a; ty += y; tn++; } }
  let free = null, fd = -1;
  for (let y = 0; y < 59; y++) for (let a = 0; a < 100; a++) {
    const k = rgb(d, P(a, y)); if (!k || !SKIN.includes(k)) continue;
    if (hy1 >= hy0 && y <= hy1 + 4 && a >= hx0 - 3) continue;           // la cara
    const dd = (a - hilt[0]) ** 2 + (y - hilt[1]) ** 2; if (dd > fd) { fd = dd; free = [a, y]; }
  }
  const sh = SHIELD_AT[key]?.[i];
  const res = { canvas: c, data: im, hilt, free, shieldAt: sh === undefined ? (free ? [free[0] + 1, free[1] - 3] : null) : sh, ang: Math.atan2(vy, vx), head: hx1 >= hx0 ? { x0: hx0, x1: hx1, y0: hy0, y1: hy1 } : null, torso: tn ? [Math.round(tx / tn), Math.round(ty / tn)] : [48, 36], feetY: bottom - 4, top };
  base.set(id, res);
  return res;
}

// ── Armaduras de verdad: materiales con su textura, ajustados a la silueta de cada fotograma ──
// Cada píxel de tela conserva su luz original (de 0 = sombra a 4 = brillo) y se pinta con la rampa del material,
// así la armadura sigue los pliegues y el volumen del cuerpo. Encima van costuras, remaches, cinturón y piezas sueltas.
const RANK = { '43,20,113': 0, '58,27,99': 1, '96,33,128': 2, '140,36,139': 3, '58,47,155': 3, '156,5,101': 2, '213,9,100': 3 };
const MAT = {
  steel: ['#1c1f2b', '#3a404f', '#626a7e', '#9aa2b6', '#d8dee9'],
  crimson: ['#2a0a10', '#561420', '#8a2232', '#c04450', '#f08a86'],
  mail: ['#3e3e48', '#6e6e7c', '#9a9aa8', '#c8c8d4', '#f0f0f6'],
  leather: ['#22150c', '#432a1a', '#67442a', '#8e623c', '#b4885a'],
  cloth_brown: ['#1e140e', '#35241a', '#4e3626', '#6a4a34', '#86603e'],
  cloth_steel: ['#14161e', '#262a36', '#3a3f4e', '#525a6c', '#6e7688'],
  cloth_pale: ['#30303a', '#4a4a58', '#6a6a7a', '#8a8a9a', '#a8a8b8'],
  cloth_crimson: ['#1e0a10', '#38101a', '#521824', '#6e2230', '#8c3040'],
  ash: ['#1c1c22', '#33333c', '#50505c', '#72727e', '#9a9aa6'],
  gold: ['#4a3410', '#7a5a20', '#a8823a', '#d8b060', '#fff0b8'],
};
// torso (pecho y brazos hasta la cintura), piernas (tela de abajo), cinturón y adornos
const ARMOR = {
  jubon_cuero: { torso: 'leather', legs: 'cloth_brown', belt: 'leather', buckle: 'gold', strap: true },
  coraza_vigia: { torso: 'steel', legs: 'cloth_steel', belt: 'gold', buckle: 'gold', seams: 4, rivets: true, trim: 'gold', pauldron: 'vigia', tassets: 'steel' },
  cota_sal: { torso: 'mail', legs: 'cloth_pale', belt: 'leather', buckle: 'steel', mail: true },
  coraza_corazon: { torso: 'crimson', legs: 'cloth_crimson', belt: 'gold', buckle: 'gold', seams: 5, seamCol: 'gold', gem: true, pauldron: 'corazon', tassets: 'crimson' },
};
const BOOTS = { botas_camino: { mat: 'leather' }, grebas_vigia: { mat: 'steel', knee: true }, botas_ceniza: { mat: 'ash', cuff: true } };
const GLOVES = { guantes_copista: 'leather', brazales_vigia: 'steel', guanteletes_fundidor: 'ash' };
const PAULDRON = {
  vigia: { pal: { o: '#121018', d: '#3a404f', a: '#7c8294', l: '#b4bccc', t: '#c9a45c' }, rows: ['.oooo.', 'olllao', 'oaaado', 'ttttto', '.oddo.'] },
  corazon: { pal: { o: '#120408', d: '#561420', a: '#8a2232', l: '#d06060', t: '#e0b860', s: '#e8e0d0' }, rows: ['.s..s.', '.oooo.', 'olllao', 'oaaado', 'ttttto', '.oddo.'] },
};
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

function recolor(b, look) {
  const A = ARMOR[look.chest], B = BOOTS[look.feet], Gv = GLOVES[look.hands];
  if (!A && !B && !Gv) return b.canvas;
  const c = document.createElement('canvas'); c.width = 100; c.height = 59;
  const x = c.getContext('2d'), im = new ImageData(new Uint8ClampedArray(b.data.data), 100, 59), d = im.data;
  const P = (a, y) => (y * 100 + a) * 4;
  // bandas del cuerpo en este fotograma: la cintura es el fajín
  let waist = -1, sx0 = 99, sx1 = 0;
  for (let y = 0; y < 59; y++) for (let a = 0; a < 100; a++) { const p = P(a, y); if (d[p + 3] < 10) continue; const k = d[p] + ',' + d[p + 1] + ',' + d[p + 2]; if (SASH.includes(k)) { waist = Math.max(waist, y); sx0 = Math.min(sx0, a); sx1 = Math.max(sx1, a); } }
  const chestTop = b.head ? b.head.y1 + 1 : b.top + 10;
  if (waist < 0) waist = b.torso[1] + 7;
  const paint = (p, col) => { const [r, g, bb] = hex(col); d[p] = r; d[p + 1] = g; d[p + 2] = bb; };
  for (let y = 0; y < 59; y++) for (let a = 0; a < 100; a++) {
    const p = P(a, y); if (d[p + 3] < 10) continue;
    const k = d[p] + ',' + d[p + 1] + ',' + d[p + 2];
    if (RANK[k] === undefined) continue;                 // piel, pelo y contorno se quedan
    const r = RANK[k];
    if (B && y >= b.feetY) { const m = MAT[B.mat]; paint(p, m[Math.min(4, r + 1)]); if (B.knee && y === b.feetY) paint(p, m[4]); if (B.cuff && y === b.feetY) paint(p, MAT.ash[0]); continue; }
    if (Gv && Math.hypot(a - b.hilt[0], y - b.hilt[1]) < 4.5) { paint(p, MAT[Gv][Math.min(4, r + 2)]); continue; }
    if (!A) continue;
    if (SASH.includes(k) && y >= waist - 2) {            // cinturón con hebilla en el centro
      const mid = Math.round((sx0 + sx1) / 2);
      paint(p, Math.abs(a - mid) <= 1 ? MAT[A.buckle][a === mid ? 4 : 3] : MAT[A.belt][Math.min(4, r + 1)]); continue;
    }
    if (y >= chestTop && y < waist - 1) {               // torso: la armadura
      let col = MAT[A.torso][Math.min(4, r + 1)];
      if (A.mail) col = MAT.mail[Math.min(4, r + ((a + y) % 2 ? 2 : 0))];
      if (A.seams && (y - chestTop) % A.seams === A.seams - 1) col = A.seamCol ? MAT.gold[2] : MAT[A.torso][0];
      if (A.seams && (y - chestTop) % A.seams === 0 && r >= 1) col = MAT[A.torso][Math.min(4, r + 2)];   // borde de la placa: un tono más de luz
      if (A.trim && y === chestTop) col = MAT[A.trim][3];
      if (A.strap) { const dd = (a - b.torso[0]) + (y - b.torso[1]) * 0.9; if (Math.abs(dd) < 1.2) col = MAT.leather[0]; else if (Math.abs(dd) < 1.8 && (y % 2)) col = MAT.leather[4]; }
      paint(p, col); continue;
    }
    if (A.tassets && y >= waist && y <= waist + 4 && Math.abs(a - b.torso[0]) < 8) { paint(p, MAT[A.tassets][(y - waist) % 2 ? 1 : 3]); continue; }
    paint(p, MAT[A.legs][r]);                            // piernas y faldón de tela
  }
  x.putImageData(im, 0, 0);
  // remaches en las costuras, gema del corazón, pauldrón en el hombro delantero
  if (A?.rivets) for (let y = chestTop + A.seams - 1; y < waist - 1; y += A.seams) for (const a of [b.torso[0] - 3, b.torso[0] + 3]) if (d[P(a, y) + 3] > 10) px(x, a, y, '#e8ecf4');
  if (A?.gem) { const gx = b.torso[0] + 2, gy = chestTop + 4; px(x, gx, gy, '#ff3048'); px(x, gx + 1, gy, '#ff3048'); px(x, gx, gy + 1, '#a01020'); px(x, gx + 1, gy + 1, '#ff8890'); }
  if (A?.pauldron) {
    // hombro delantero: el píxel de tela (no piel ni pelo) más a la derecha en las dos filas bajo el cuello
    const od = b.data.data; let sx = -1, sy = chestTop + 2;
    for (const yy of [chestTop + 1, chestTop + 2, chestTop + 3]) for (let a = 99; a >= 0; a--) { const q = P(a, yy); if (od[q + 3] < 10) continue; const k = od[q] + ',' + od[q + 1] + ',' + od[q + 2]; if (RANK[k] !== undefined) { if (a > sx) { sx = a; sy = yy; } break; } }
    if (sx > 0) bitmap(x, sx - 3, sy - 2, PAULDRON[A.pauldron]);
  }
  // guanteletes: una pieza de metal sobre la mano del arma
  if (Gv) { const m = MAT[Gv]; const [hx, hy] = b.hilt; x.fillStyle = '#121018'; x.fillRect(hx - 2, hy - 2, 4, 4); x.fillStyle = m[2]; x.fillRect(hx - 1, hy - 1, 2, 2); px(x, hx - 1, hy - 1, m[4]); }
  return c;
}

// ── Píxeles ──
function px(c, x, y, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); }
// Segmento grueso rasterizado: ancho por tramo y color por lado (borde de luz, centro, sombra)
function seg(c, hx, hy, ang, from, to, width, cols) {
  const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
  for (let s = from; s <= to; s += 0.5) {
    const t = (s - from) / Math.max(1, to - from), w = typeof width === 'function' ? width(t) : width;
    const cx = hx + ux * s, cy = hy + uy * s;
    for (let o = -w; o <= w + 0.01; o += 0.5) {
      const side = o < -w * 0.35 ? 0 : o > w * 0.35 ? 2 : 1;
      px(c, cx + nx * o, cy + ny * o, Array.isArray(cols) ? cols[side] : cols(t, side));
    }
  }
}
const EL = { fuego: '255,138,76', hielo: '159,227,255', rayo: '243,230,107', veneno: '155,224,107', sombra: '165,133,214', luz: '255,233,168' };
const STEEL = {
  comun: ['#b4aca2', '#8a847c', '#55525a'], forjado: ['#eef0f4', '#b8c0cc', '#666e7c'],
  reliquia: ['#e6dcf6', '#a896c8', '#5a4a78'], legendario: ['#fff1c8', '#e0b860', '#8a6420'],
};
const WOOD = ['#8a6440', '#6a4a2c', '#3e2a18'];

// Ángulo y desplazamiento de la mano según familia y fotograma (el «moveset» visible)
function pose(fam, kind, i, b) {
  let ang = b.ang, hx = b.hilt[0], hy = b.hilt[1], cast = false;
  if (kind === 'attack') {
    if (fam === 'hacha' || fam === 'espadon') ang = [-2.25, -0.95, 0.28, 0.42, 0.3][i];               // arriba y abajo en arco
    else if (fam === 'baston') { ang = [-1.7, -0.6, -0.08, -0.08, -0.08][i]; cast = i >= 2; }          // alza y apunta
    else if (fam === 'lanza' && i >= 2) { hx += 5; }                                                    // la estocada se alarga
  } else if (fam === 'baston') ang = -1.78;                                                            // el báculo va erguido
  else if (fam === 'lanza') ang = b.ang - 0.25;                                                        // la lanza, más horizontal
  return { ang, hx, hy, cast };
}

function drawWeapon(c, look, kind, i, b) {
  const fam = look.family, st = STEEL[look.rarity] || STEEL.comun, el = look.element ? EL[look.element] : null;
  const { ang, hx, hy, cast } = pose(fam, kind, i, b);
  const blade = (t, side) => { if (el && side === 0 && t > 0.15) return `rgb(${el})`; return st[side]; };
  const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
  if (fam === 'daga') {
    seg(c, hx, hy, ang, -2, 0, 0.5, WOOD);
    seg(c, hx, hy, ang + Math.PI / 2, -1.5, 1.5, 0.5, ['#c9a45c', '#a07c3c', '#5a4420']);
    seg(c, hx, hy, ang, 1, 13, (t) => 1 - t * 0.6, blade);
  } else if (fam === 'espadon') {
    seg(c, hx, hy, ang, -6, 0, 0.6, WOOD);
    seg(c, hx + ux, hy + uy, ang + Math.PI / 2, -4, 4, 0.6, ['#c9a45c', '#a07c3c', '#5a4420']);
    seg(c, hx, hy, ang, 2, 38, (t) => t > 0.9 ? (1 - t) * 18 : 2, blade);
  } else if (fam === 'hacha') {
    seg(c, hx, hy, ang, -5, 22, 0.6, WOOD);
    // cabeza en media luna, hacia el lado del filo
    for (let s = 15; s <= 23; s += 0.5) {
      const t = (s - 15) / 8, reach = 2 + Math.sin(t * Math.PI) * 6;
      for (let o = 1; o <= reach; o += 0.5) px(c, hx + ux * s + nx * o, hy + uy * s + ny * o, o > reach - 1 ? (el ? `rgb(${el})` : st[0]) : o < 2 ? st[2] : st[1]);
    }
  } else if (fam === 'lanza') {
    seg(c, hx, hy, ang, -12, 33, 0.5, WOOD);
    seg(c, hx, hy, ang, 33, 41, (t) => 1.6 * (1 - t) + 0.3, blade);
    seg(c, hx + ux * 33, hy + uy * 33, ang + Math.PI / 2, -2, 2, 0.4, st);
  } else if (fam === 'baston') {
    seg(c, hx, hy, ang, -12, 26, 0.6, WOOD);
    const ox = hx + ux * 29, oy = hy + uy * 29, glow = el || '191,233,255';
    c.fillStyle = `rgba(${glow},${cast ? 0.35 : 0.18})`; c.beginPath(); c.arc(ox, oy, cast ? 7 : 5, 0, 7); c.fill();
    for (let a = 0; a < 6.3; a += 0.4) px(c, ox + Math.cos(a) * 2.5, oy + Math.sin(a) * 2.5, look.rarity === 'legendario' ? '#e0b860' : '#a07c3c');
    c.fillStyle = `rgb(${glow})`; c.fillRect(Math.round(ox) - 1, Math.round(oy) - 1, 3, 3);
    c.fillStyle = '#ffffff'; c.fillRect(Math.round(ox), Math.round(oy) - 1, 1, 1);
  } else { // espada
    seg(c, hx, hy, ang, -3, 0, 0.5, WOOD);
    seg(c, hx + ux * 0.5, hy + uy * 0.5, ang + Math.PI / 2, -2.5, 2.5, 0.5, ['#c9a45c', '#a07c3c', '#5a4420']);
    seg(c, hx, hy, ang, 1, 29, (t) => t > 0.88 ? (1 - t) * 10 : 1.2, blade);
  }
  // runas en armas reliquia y legendarias
  if (look.rarity === 'reliquia' || look.rarity === 'legendario') {
    const n = fam === 'baston' || fam === 'lanza' ? 0 : 3, len = fam === 'espadon' ? 34 : fam === 'daga' ? 10 : 24;
    for (let k = 1; k <= n; k++) px(c, hx + ux * (len * k / (n + 1)), hy + uy * (len * k / (n + 1)), look.rarity === 'legendario' ? '#fff3cf' : '#d6c8ff');
  }
}

// ── Yelmos: dibujos a mano en píxeles (mirando a la derecha), anclados a la cabeza de cada fotograma ──
// o contorno · d sombra · a base · l luz · h brillo · t ribete dorado · e rendija · w cuerno · '.' vacío
const HELMS = {
  yelmo_vigia: { dx: -2, dy: -3, pal: { o: '#16141c', d: '#4a4e5c', a: '#7c8294', l: '#aeb4c4', h: '#e4e8f0', t: '#c9a45c' }, rows: [
    '....oooo....',
    '..oohhlloo..',
    '.ohhllaaado.',
    '.olllaaaaado',
    'oottttttttto',
    '.oaaaaaaado.',
    '.oad....ado.',
    '.oad.....o..'] },
  yelmo_astado: { dx: -2, dy: -5, pal: { o: '#121018', d: '#363844', a: '#5c5f6c', l: '#8a8e9c', h: '#c4c8d4', w: '#e8dcc0', W: '#a89c80' }, rows: [
    'w..........w',
    'wW........Ww',
    '.wW.oooo.Ww.',
    '..woohhloow.',
    '..ohllaaado.',
    '.olllaaaaado',
    'oodddddddddo',
    '.oaaaaaaado.',
    '.oad.....o..'] },
  capucha_verdugo: { dx: -2, dy: -3, pal: { o: '#0c0a10', d: '#16121c', a: '#2a2230', l: '#463a52' }, rows: [
    '...ooooo....',
    '..oaallaoo..',
    '.oaallaaado.',
    '.oaalaaaa.o.',
    'oaaala......',
    'oaaaad......',
    'oaaad.......',
    '.oaad.......',
    '..oad.......',
    '..ood.......'] },
  corona_compilador: { dx: -1, dy: -4, pal: { o: '#100e14', a: '#4a4450', l: '#7a7280', t: '#8a7a6a' }, rows: [
    '.o..o..o..o.',
    '.l..a..l..a.',
    'oaolaoalaoao',
    'otttttttttto'] },
};
const MASK = { pal: { o: '#121018', d: '#2e3038', a: '#4a4d58', l: '#7a7e8a', h: '#b4b8c4', e: '#050508' }, rows: [
  '.oooo',
  'ohhlo',
  'olaeo',
  'olaao',
  '.odao',
  '..oo.'] };
function bitmap(c, ox, oy, def) {
  def.rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const col = def.pal[r[x]]; if (col) px(c, ox + x, oy + y, col); } });
}
function drawHelm(c, look, b) {
  const h = b.head; if (!h || !look.head) return;
  if (look.head === 'mascara_registrador') { bitmap(c, h.x1 - 2, h.y0 + 2, MASK); return; }
  const H = HELMS[look.head]; if (!H) return;
  bitmap(c, h.x0 + H.dx, h.y0 + H.dy, H);
}

// ── Escudos a la espalda: borde, cara con luz arriba a la izquierda, umbo, remaches y emblema ──
const SHIELD = {
  escudo_redondo: { rim: '#4e3420', face: ['#5e4028', '#7a5636', '#a07850'], boss: '#8a8a94', emblem: null },
  escudo_campana: { rim: '#6e5420', face: ['#8a6a2c', '#b08a40', '#e0c070'], boss: '#f0d898', emblem: 'campana' },
  escudo_votivo: { rim: '#7a7060', face: ['#a49a86', '#cfc6b0', '#f0e8d4'], boss: '#ff9a50', emblem: 'calavera' },
  egida_grifo: { rim: '#a08040', face: ['#b8b0a0', '#d8d0c0', '#fff6dc'], boss: '#e0b860', emblem: 'grifo' },
};
function drawShield(c, look, b) {
  const S = SHIELD[look.shield]; if (!S) return;
  // embrazado en la mano libre (visto casi de canto) o colgado a la espalda durante el ataque
  const back = !b.shieldAt;
  const cx = back ? b.torso[0] - 7 : b.shieldAt[0], cy = back ? b.torso[1] - 4 : b.shieldAt[1], r = 6.5;
  for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) {
    const d = Math.hypot(x * 1.25, y); if (d > r) continue;
    let col;
    if (d > r - 0.9) col = '#121018';
    else if (d > r - 2) col = S.rim;
    else col = (x + y) < -4 ? S.face[2] : (x + y) > 3 ? S.face[0] : S.face[1];
    px(c, cx + x, cy + y, col);
  }
  for (const [x, y] of [[0, -4], [3, 0], [0, 4], [-3, 0]]) px(c, cx + x, cy + y, '#d8d0c0');            // remaches
  if (S.emblem === 'campana') for (const [x, y] of [[0, -2], [-1, -1], [1, -1], [-1, 0], [1, 0], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1]]) px(c, cx + x, cy + y, '#6e5420');
  else if (S.emblem === 'calavera') { for (const [x, y] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [0, 1]]) px(c, cx + x, cy + y, '#3a3036'); px(c, cx, cy, S.boss); }
  else if (S.emblem === 'grifo') for (const [x, y] of [[0, -3], [-1, -2], [1, -2], [0, -1], [-2, 0], [-1, 0], [1, 0], [2, 0], [0, 1], [-1, 2], [1, 2]]) px(c, cx + x, cy + y, '#c99a3c');
  else { px(c, cx, cy, S.boss); px(c, cx - 1, cy - 1, '#c8c8d0'); }
}

// ── Amuleto al cuello y anillo en la mano del arma ──
const AMULET = { collar_plumas: ['#e8e0d0', '#8a7a6a'], colgante_gema: ['#7fd6e8', '#c9a45c'], colgante_llave: ['#e0b860', '#c9a45c'], collar_intrincado: ['#a585d6', '#e0b860'] };
const RING = { anillo_hierro: '#9a9aa4', anillo_brasa: '#ff8a4c', anillo_escarcha: '#9fe3ff', anillo_calavera: '#e8dcc0', anillo_diamante: '#ffffff' };
function drawTrinkets(c, look, b) {
  const A = AMULET[look.amulet];
  if (A && b.head) {
    const nx = b.head.x1 - 1, ny = b.head.y1 + 2;
    px(c, nx - 1, ny, A[1]); px(c, nx, ny + 1, A[1]); px(c, nx + 1, ny, A[1]);            // cadena
    px(c, nx, ny + 2, A[0]); px(c, nx, ny + 3, A[0]); px(c, nx + 1, ny + 2, '#ffffff');     // colgante con brillo
  }
  const R = RING[look.ring];
  if (R) { px(c, b.hilt[0], b.hilt[1] - 1, R); px(c, b.hilt[0] + 1, b.hilt[1] - 2, 'rgba(255,255,255,.8)'); }
}

// Firma del aspecto: si no cambia, se reutiliza la imagen compuesta. `over` sustituye ranuras (vista previa del inventario).
export function lookOf(S, EQUIPMENT, over = {}) {
  const q = (s) => (s in over ? over[s] : S.equipment?.[s]) || null;
  const w = EQUIPMENT[q('weapon')] || EQUIPMENT.hoja_ceniza;
  const ids = ['weapon', 'shield', 'head', 'chest', 'hands', 'feet', 'ring', 'amulet', 'relic', 'seal'].map(q);
  const legend = ids.some(id => EQUIPMENT[id]?.rarity === 'legendario');
  return { family: w.family || 'espada', element: w.element || null, rarity: w.rarity || 'comun', chest: q('chest'), head: q('head'), hands: q('hands'), feet: q('feet'), shield: q('shield'), ring: q('ring'), amulet: q('amulet'), legend };
}
const sig = (l) => [l.family, l.element, l.rarity, l.chest, l.head, l.hands, l.feet, l.shield, l.ring, l.amulet, l.legend].join('|');

export function composeHero(key, i, look) {
  const k = key + '#' + i + '#' + sig(look);
  if (cache.has(k)) return cache.get(k);
  const b = prepare(key, i); if (!b) return null;
  const kind = key.split('.')[1];
  const c = document.createElement('canvas'); c.width = CW; c.height = CH;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  x.translate(PAD_X, PAD_Y);
  if (!b.shieldAt) drawShield(x, look, b);
  x.drawImage(recolor(b, look), 0, 0);
  if (b.shieldAt) drawShield(x, look, b);
  drawHelm(x, look, b);
  drawTrinkets(x, look, b);
  drawWeapon(x, look, kind, i, b);
  // aura legendaria: un borde dorado muy tenue alrededor de la silueta
  if (look.legend) {
    const g = x.getImageData(0, 0, CW, CH); x.globalCompositeOperation = 'destination-over'; x.fillStyle = 'rgba(224,168,58,.22)';
    for (let y = 1; y < CH - 1; y++) for (let a = 1; a < CW - 1; a++) { const p = (y * CW + a) * 4 + 3; if (g.data[p] > 10) continue; if (g.data[p - 4] > 10 || g.data[p + 4] > 10 || g.data[p - CW * 4] > 10 || g.data[p + CW * 4] > 10) x.fillRect(a - PAD_X, y - PAD_Y, 1, 1); }
    x.globalCompositeOperation = 'source-over';
  }
  if (cache.size > 300) cache.clear();
  const res = { canvas: c, fw: CW, fh: CH, px: PAD_X, py: PAD_Y };
  cache.set(k, res);
  return res;
}

// Se instala una vez: a partir de aquí, todo dibujo del héroe (mapa, combate, retrato, título) lleva el equipo
export function installPaperdoll(getLook) {
  setHeroCompositor((d, frame) => {
    if (!d.frames || !BLADE[d.frames]) return null;
    const look = getLook(); if (!look) return null;
    return composeHero(d.frames, frame, look);
  });
}
