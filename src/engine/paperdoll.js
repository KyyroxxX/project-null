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
  x.putImageData(im, 0, 0);
  // medidas del cuerpo ya sin espada
  let top = 59, bottom = 0;
  for (let y = 0; y < 59; y++) for (let a = 0; a < 100; a++) if (d[P(a, y) + 3] > 10) { if (y < top) top = y; if (y > bottom) bottom = y; }
  let hx0 = 99, hx1 = 0, hy0 = 59, hy1 = 0, tx = 0, ty = 0, tn = 0;
  for (let y = top; y <= Math.min(58, top + 13); y++) for (let a = 0; a < 100; a++) { const k = rgb(d, P(a, y)); if (k && HAIR.has(k)) { hx0 = Math.min(hx0, a); hx1 = Math.max(hx1, a); hy0 = Math.min(hy0, y); hy1 = Math.max(hy1, y); } }
  for (let y = top + 12; y <= Math.min(58, top + 30); y++) for (let a = 0; a < 100; a++) { const k = rgb(d, P(a, y)); if (k && BODY.includes(k)) { tx += a; ty += y; tn++; } }
  const res = { canvas: c, data: im, hilt, ang: Math.atan2(vy, vx), head: hx1 >= hx0 ? { x0: hx0, x1: hx1, y0: hy0, y1: hy1 } : null, torso: tn ? [Math.round(tx / tn), Math.round(ty / tn)] : [48, 36], feetY: bottom - 4, top };
  base.set(id, res);
  return res;
}

// ── Paletas: la ropa cambia con el torso; manos y pies con guantes y botas ──
const CLOTH = {
  // [tela ×5 (oscuro→claro), fajín ×2]
  default: null,
  jubon_cuero: ['92,58,38', '70,44,30', '120,80,50', '150,108,66', '134,92,58', '150,108,40', '200,150,60'],
  coraza_vigia: ['70,78,96', '52,58,74', '104,112,130', '150,160,180', '126,134,152', '170,128,40', '226,186,84'],
  cota_sal: ['150,150,162', '118,118,134', '186,186,198', '222,222,232', '204,204,214', '104,136,170', '160,192,226'],
  coraza_corazon: ['112,24,36', '80,16,28', '152,40,50', '196,74,72', '174,52,62', '182,132,40', '244,194,92'],
};
const FEET = { botas_camino: '96,64,40', grebas_vigia: '128,138,158', botas_ceniza: '96,96,104' };
const HANDS = { guantes_copista: '58,44,40', brazales_vigia: '128,138,158', guanteletes_fundidor: '70,70,78' };

function recolor(b, look) {
  const cloth = CLOTH[look.chest] || null, foot = FEET[look.feet], hand = HANDS[look.hands];
  if (!cloth && !foot && !hand) return b.canvas;
  const c = document.createElement('canvas'); c.width = 100; c.height = 59;
  const x = c.getContext('2d'), im = new ImageData(new Uint8ClampedArray(b.data.data), 100, 59), d = im.data;
  const map = {}; if (cloth) { BODY.forEach((k, i) => { map[k] = cloth[i]; }); SASH.forEach((k, i) => { map[k] = cloth[5 + i]; }); }
  for (let y = 0; y < 59; y++) for (let a = 0; a < 100; a++) {
    const p = (y * 100 + a) * 4; if (d[p + 3] < 10) continue;
    const k = d[p] + ',' + d[p + 1] + ',' + d[p + 2];
    let to = null;
    if (foot && y >= b.feetY && (BODY.includes(k) || k === '26,24,52')) to = k === '26,24,52' ? null : foot;
    else if (hand && SKIN.includes(k) && Math.hypot(a - b.hilt[0], y - b.hilt[1]) < 5) to = hand;
    else if (map[k]) to = map[k];
    if (to) { const [r, g, bb] = to.split(',').map(Number); const sh = k === BODY[1] ? 0.85 : 1; d[p] = r * sh; d[p + 1] = g * sh; d[p + 2] = bb * sh; }
  }
  x.putImageData(im, 0, 0);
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
  const cx = b.torso[0] - 10, cy = b.torso[1] - 3, r = 6.5;
  for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) {
    const d = Math.hypot(x, y); if (d > r) continue;
    let col;
    if (d > r - 0.9) col = '#121018';
    else if (d > r - 2) col = S.rim;
    else col = (x + y) < -4 ? S.face[2] : (x + y) > 3 ? S.face[0] : S.face[1];
    px(c, cx + x, cy + y, col);
  }
  for (const [x, y] of [[0, -4], [4, 0], [0, 4], [-4, 0]]) px(c, cx + x, cy + y, '#d8d0c0');            // remaches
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
  drawShield(x, look, b);
  x.drawImage(recolor(b, look), 0, 0);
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
