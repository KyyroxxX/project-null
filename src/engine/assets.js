// Carga de imágenes y definición de animaciones a partir de las hojas de sprites curadas.
const IMG = new Map();
const ANIMS = new Map();

const A = 'assets/art/';
// [clave, ruta]
const IMAGES = {
  // Héroe
  'hero.idle': 'hero/gothic-hero-idle.png', 'hero.run': 'hero/gothic-hero-run.png', 'hero.attack': 'hero/gothic-hero-attack.png',
  'hero.hurt': 'hero/gothic-hero-hurt.png', 'hero.crouch': 'hero/gothic-hero-crouch.png', 'hero.jump': 'hero/gothic-hero-jump.png',
  'hero.jumpattack': 'hero/gothic-hero-jump-attack.png',
  // Habitantes de Vigilia
  'npc.bearded.idle': 'npc/bearded-idle.png', 'npc.bearded.walk': 'npc/bearded-walk.png',
  'npc.hatman.idle': 'npc/hat-man-idle.png', 'npc.hatman.walk': 'npc/hat-man-walk.png',
  'npc.oldman.idle': 'npc/oldman-idle.png', 'npc.oldman.walk': 'npc/oldman-walk.png',
  'npc.woman.idle': 'npc/woman-idle.png', 'npc.woman.walk': 'npc/woman-walk.png',
  // Enemigos
  'en.ghost.idle': 'enemies/ghost-idle.png', 'en.ghost.shriek': 'enemies/ghost-shriek.png', 'en.ghost.appear': 'enemies/ghost-appears.png', 'en.ghost.vanish': 'enemies/ghost-vanish.png',
  'en.skull': 'enemies/fire-skull.png', 'en.hound.idle': 'enemies/hell-hound-idle.png', 'en.hound.walk': 'enemies/hell-hound-walk.png', 'en.hound.jump': 'enemies/hell-hound-jump.png',
  'en.ghoul': 'enemies/burning-ghoul.png', 'en.skull.salt': 'enemies/fire-skull-no-fire.png', 'en.wolf': 'enemies/wolf-run.png', 'en.wizard': 'enemies/wizard.png',
  // Jefes
  'boss.demon.idle': 'bosses/demon-idle.png', 'boss.demon.attack': 'bosses/demon-attack.png', 'boss.demon.breath': 'bosses/breath-fire.png',
  'boss.nightmare.idle': 'bosses/nightmare-idle.png', 'boss.nightmare.gallop': 'bosses/nightmare-galloping.png', 'boss.beast.idle': 'bosses/hell-beast-idle.png', 'boss.beast.breath': 'bosses/hell-beast-breath.png',
  // Efectos
  'fx.death': 'fx/enemy-death.png', 'fx.fireball': 'fx/fireball.png',
  // Escenarios
  'env.castle.bg': 'env/castle/gothic-castle-background.png', 'env.castle.tiles': 'env/castle/gothic-castle-tileset.png',
  'env.keep.bg': 'env/keep/old-dark-castle-interior-background.png', 'env.keep.tiles': 'env/keep/old-dark-castle-interior-tileset.png',
  'env.town.bg': 'env/town/bg.png', 'env.town.mid': 'env/town/mid.png', 'env.town.tiles': 'env/town/tileset.png',
  'env.town.houseA': 'env/town/house-a.png', 'env.town.houseB': 'env/town/house-b.png', 'env.town.houseC': 'env/town/house-c.png',
  'env.town.lamp': 'env/town/street-lamp.png', 'env.town.well': 'env/town/well.png', 'env.town.wagon': 'env/town/wagon.png',
  'env.town.crate': 'env/town/crate.png', 'env.town.crates': 'env/town/crate-stack.png', 'env.town.barrel': 'env/town/barrel.png', 'env.town.sign': 'env/town/sign.png',
  'env.swamp.bg': 'env/swamp/background.png', 'env.swamp.mid1': 'env/swamp/mid-layer-01.png', 'env.swamp.mid2': 'env/swamp/mid-layer-02.png',
  'env.swamp.trees': 'env/swamp/trees.png', 'env.swamp.tiles': 'env/swamp/tileset.png', 'env.swamp.props': 'env/swamp/props.png',
  'env.cem.moon': 'env/cemetery/bg-moon.png', 'env.cem.mountains': 'env/cemetery/bg-mountains.png', 'env.cem.graveyard': 'env/cemetery/bg-graveyard.png', 'env.cem.tiles': 'env/cemetery/tileset.png',
  'env.cem.statue': 'env/cemetery/statue.png', 'env.cem.tree3': 'env/cemetery/tree-3.png', 'env.cem.tree1': 'env/cemetery/tree-1.png', 'env.cem.tree2': 'env/cemetery/tree-2.png', 'env.cem.stone1': 'env/cemetery/stone-1.png', 'env.cem.stone2': 'env/cemetery/stone-2.png', 'env.cem.stone3': 'env/cemetery/stone-3.png', 'env.cem.stone4': 'env/cemetery/stone-4.png', 'env.cem.bushL': 'env/cemetery/bush-large.png',
  'env.church.bgs': 'env/church/backgrounds.png', 'env.church.column': 'env/church/column.png', 'env.church.tiles': 'env/church/tileset.png',
  'env.nt.sky': 'env/nighttown/sky.png', 'env.nt.clouds': 'env/nighttown/clouds.png', 'env.nt.mountains': 'env/nighttown/mountains.png', 'env.nt.lights': 'env/nighttown/mountains-lights.png', 'env.nt.forest': 'env/nighttown/forest.png', 'env.nt.far': 'env/nighttown/far-buildings.png', 'env.nt.town': 'env/nighttown/town.png',
  'env.horror.clouds': 'env/horror/clouds.png', 'env.horror.town': 'env/horror/town.png',
  'env.dusk.bg': 'env/dusk/parallax-mountain-bg.png', 'env.dusk.far': 'env/dusk/parallax-mountain-montain-far.png', 'env.dusk.mountains': 'env/dusk/parallax-mountain-mountains.png',
  'env.dusk.trees': 'env/dusk/parallax-mountain-trees.png', 'env.dusk.fg': 'env/dusk/parallax-mountain-foreground-trees.png',
};
// Secuencias de fotogramas sueltos: [clave, carpeta, prefijo, n, sufijo]
const FRAME_SEQ = [
  ['en.skeleton', 'enemies/skeleton/skeleton-', 8], ['en.skeleton.rise', 'enemies/skeleton-rise-clothed/skeleton-rise-clothed-', 6],
  ['en.skeletonC', 'enemies/skeleton-clothed/skeleton-clothed-', 8],
  ['en.spider', 'enemies/spider/spider', 4], ['en.thing', 'enemies/thing/thing', 4], ['en.wisp', 'enemies/wisp/Ghost', 4],
  ['en.gato', 'enemies/hell-gato/hell-gato-', 4], ['en.angel', 'enemies/angel/idle-', 8], ['en.angel.atk', 'enemies/angel/attack-', 3], ['en.halo', 'enemies/ghost-halo/ghost-halo-', 4],
  ['hm.idle', 'heroes/monje/idle', 4], ['hm.walk', 'heroes/monje/walk', 6], ['hm.punch', 'heroes/monje/punch', 6], ['hm.hurt', 'heroes/monje/hurt', 2], ['hm.crouch', 'heroes/monje/crouch', 2],
  ['he.idle', 'heroes/espadachin/idle', 4], ['he.run', 'heroes/espadachin/run', 6], ['he.attack', 'heroes/espadachin/attack', 5], ['he.hurt', 'heroes/espadachin/hurt', 1], ['he.crouch', 'heroes/espadachin/crouch', 1],
  ['hc.idle', 'heroes/cazador/idle', 6], ['hc.run', 'heroes/cazador/run', 14], ['hc.shoot', 'heroes/cazador/shoot', 3], ['hc.hurt', 'heroes/cazador/hurt', 2], ['hc.crouch', 'heroes/cazador/crouch', 3],
  ['fx.darkbolt', 'fx/DarkBolt/Dark-Bolt', 12], ['fx.firebomb', 'fx/FireBomb/Fire-bomb', 15], ['fx.lightning', 'fx/Lightning/Lightning', 11], ['fx.spark', 'fx/spark/spark', 8],
];

// Definición de animaciones: clave → { img, fw, fh, n, fps, loop, ox, oy } (ox/oy = ancla en el fotograma, pies del personaje)
const ANIM_DEFS = {
  'hero@ceniza.idle': { img: 'hero.idle', fw: 38, fh: 48, n: 4, fps: 6, ox: 19, oy: 48 },
  'hero@ceniza.run': { img: 'hero.run', fw: 66, fh: 48, n: 12, fps: 16, ox: 33, oy: 48 },
  'hero@ceniza.attack': { img: 'hero.attack', fw: 96, fh: 48, n: 6, fps: 16, loop: false, ox: 36, oy: 48 },
  'hero@ceniza.hurt': { img: 'hero.hurt', fw: 48, fh: 48, n: 3, fps: 10, loop: false, ox: 24, oy: 48 },
  'hero@ceniza.crouch': { img: 'hero.crouch', fw: 48, fh: 48, n: 3, fps: 12, loop: false, ox: 24, oy: 48 },
  'hero.jump': { img: 'hero.jump', fw: 61, fh: 77, n: 5, fps: 10, loop: false, ox: 30, oy: 77 },
  'hero.jumpattack': { img: 'hero.jumpattack', fw: 84, fh: 80, n: 6, fps: 14, loop: false, ox: 40, oy: 80 },
  'hero@monje.idle': { frames: 'hm.idle', fw: 82, fh: 60, n: 4, fps: 6, ox: 40, oy: 60 },
  'hero@monje.run': { frames: 'hm.walk', fw: 82, fh: 60, n: 6, fps: 12, ox: 40, oy: 60 },
  'hero@monje.attack': { frames: 'hm.punch', fw: 82, fh: 60, n: 6, fps: 16, loop: false, ox: 40, oy: 60 },
  'hero@monje.hurt': { frames: 'hm.hurt', fw: 82, fh: 60, n: 2, fps: 8, loop: false, ox: 40, oy: 60 },
  'hero@monje.crouch': { frames: 'hm.crouch', fw: 82, fh: 60, n: 2, fps: 10, loop: false, ox: 40, oy: 60 },
  'hero@espadachin.idle': { frames: 'he.idle', fw: 100, fh: 59, n: 4, fps: 6, ox: 36, oy: 59 },
  'hero@espadachin.run': { frames: 'he.run', fw: 100, fh: 59, n: 6, fps: 12, ox: 36, oy: 59 },
  'hero@espadachin.attack': { frames: 'he.attack', fw: 100, fh: 59, n: 5, fps: 14, loop: false, ox: 36, oy: 59 },
  'hero@espadachin.hurt': { frames: 'he.hurt', fw: 100, fh: 59, n: 1, fps: 4, loop: false, ox: 36, oy: 59 },
  'hero@espadachin.crouch': { frames: 'he.crouch', fw: 100, fh: 59, n: 1, fps: 4, loop: false, ox: 36, oy: 59 },
  'hero@cazador.idle': { frames: 'hc.idle', fw: 62, fh: 54, n: 6, fps: 7, ox: 31, oy: 54 },
  'hero@cazador.run': { frames: 'hc.run', fw: 62, fh: 54, n: 14, fps: 18, ox: 31, oy: 54 },
  'hero@cazador.attack': { frames: 'hc.shoot', fw: 62, fh: 54, n: 3, fps: 10, loop: false, ox: 31, oy: 54 },
  'hero@cazador.hurt': { frames: 'hc.hurt', fw: 62, fh: 54, n: 2, fps: 8, loop: false, ox: 31, oy: 54 },
  'hero@cazador.crouch': { frames: 'hc.crouch', fw: 62, fh: 54, n: 3, fps: 10, loop: false, ox: 31, oy: 54 },
  'npc.bearded.idle': { img: 'npc.bearded.idle', fw: 40, fh: 47, n: 5, fps: 5, ox: 20, oy: 47 },
  'npc.bearded.walk': { img: 'npc.bearded.walk', fw: 40, fh: 47, n: 6, fps: 8, ox: 20, oy: 47 },
  'npc.hatman.idle': { img: 'npc.hatman.idle', fw: 39, fh: 52, n: 4, fps: 5, ox: 19, oy: 52 },
  'npc.hatman.walk': { img: 'npc.hatman.walk', fw: 39, fh: 52, n: 6, fps: 8, ox: 19, oy: 52 },
  'npc.oldman.idle': { img: 'npc.oldman.idle', fw: 34, fh: 42, n: 8, fps: 6, ox: 17, oy: 42 },
  'npc.oldman.walk': { img: 'npc.oldman.walk', fw: 34, fh: 42, n: 12, fps: 9, ox: 17, oy: 42 },
  'npc.woman.idle': { img: 'npc.woman.idle', fw: 37, fh: 46, n: 7, fps: 6, ox: 18, oy: 46 },
  'npc.woman.walk': { img: 'npc.woman.walk', fw: 37, fh: 46, n: 6, fps: 8, ox: 18, oy: 46 },
  'en.ghost.idle': { img: 'en.ghost.idle', fw: 64, fh: 80, n: 7, fps: 8, ox: 32, oy: 72 },
  'en.ghost.shriek': { img: 'en.ghost.shriek', fw: 64, fh: 80, n: 4, fps: 8, ox: 32, oy: 72 },
  'en.ghost.appear': { img: 'en.ghost.appear', fw: 64, fh: 48, n: 6, fps: 10, loop: false, ox: 32, oy: 44 },
  'en.ghost.vanish': { img: 'en.ghost.vanish', fw: 64, fh: 64, n: 7, fps: 10, loop: false, ox: 32, oy: 60 },
  'en.skull': { img: 'en.skull', fw: 96, fh: 112, n: 8, fps: 10, ox: 48, oy: 96 },
  'en.hound.idle': { img: 'en.hound.idle', fw: 64, fh: 32, n: 6, fps: 8, ox: 32, oy: 32 },
  'en.hound.walk': { img: 'en.hound.walk', fw: 64, fh: 32, n: 12, fps: 12, ox: 32, oy: 32 },
  'en.hound.jump': { img: 'en.hound.jump', fw: 65, fh: 48, n: 6, fps: 12, loop: false, ox: 32, oy: 48 },
  'en.ghoul': { img: 'en.ghoul', fw: 57, fh: 60, n: 8, fps: 10, ox: 28, oy: 60 },
  'en.wizard.idle': { img: 'en.wizard', fw: 81, fh: 66, n: 6, fps: 7, ox: 40, oy: 66 },
  'en.wizard.cast': { img: 'en.wizard', fw: 81, fh: 66, n: 9, start: 6, fps: 12, loop: false, ox: 40, oy: 66 },
  'en.skeleton': { frames: 'en.skeleton', fw: 44, fh: 52, n: 8, fps: 10, ox: 22, oy: 52 },
  'en.skeleton.rise': { frames: 'en.skeleton.rise', fw: 44, fh: 52, n: 6, fps: 10, loop: false, ox: 22, oy: 52 },
  'en.skeletonC': { frames: 'en.skeletonC', fw: 44, fh: 52, n: 8, fps: 10, ox: 22, oy: 52 },
  'en.spider': { frames: 'en.spider', fw: 32, fh: 21, n: 4, fps: 10, ox: 16, oy: 21 },
  'en.thing': { frames: 'en.thing', fw: 33, fh: 45, n: 4, fps: 7, ox: 16, oy: 45 },
  'en.wisp': { frames: 'en.wisp', fw: 31, fh: 44, n: 4, fps: 8, ox: 15, oy: 40 },
  'en.gato': { frames: 'en.gato', fw: 96, fh: 53, n: 4, fps: 8, ox: 48, oy: 53 },
  'en.halo': { frames: 'en.halo', fw: 37, fh: 65, n: 4, fps: 7, ox: 18, oy: 60 },
  'en.skull.salt': { img: 'en.skull.salt', fw: 54, fh: 70, n: 4, fps: 6, ox: 27, oy: 66 },
  'en.wolf': { img: 'en.wolf', fw: 56, fh: 32, n: 4, fps: 10, ox: 28, oy: 32 },
  'en.angel': { frames: 'en.angel', fw: 122, fh: 117, n: 8, fps: 8, ox: 61, oy: 108 },
  'en.angel.atk': { frames: 'en.angel.atk', fw: 122, fh: 117, n: 3, fps: 8, loop: false, ox: 61, oy: 108 },
  'boss.demon.idle': { img: 'boss.demon.idle', fw: 160, fh: 144, n: 6, fps: 7, ox: 80, oy: 140 },
  'boss.demon.attack': { img: 'boss.demon.attack', fw: 240, fh: 192, n: 11, fps: 12, loop: false, ox: 128, oy: 188 },
  'boss.nightmare.gallop': { img: 'boss.nightmare.gallop', fw: 144, fh: 96, n: 4, fps: 10, loop: false, ox: 72, oy: 92 },
  'boss.nightmare.idle': { img: 'boss.nightmare.idle', fw: 128, fh: 96, n: 4, fps: 7, ox: 64, oy: 92 },
  'boss.beast.idle': { img: 'boss.beast.idle', fw: 55, fh: 67, n: 6, fps: 8, ox: 27, oy: 67 },
  'boss.beast.breath': { img: 'boss.beast.breath', fw: 64, fh: 64, n: 4, fps: 8, loop: false, ox: 30, oy: 64 },
  'fx.death': { img: 'fx.death', fw: 81, fh: 66, n: 9, fps: 18, loop: false, ox: 40, oy: 50 },
  'fx.fireball': { img: 'fx.fireball', fw: 26, fh: 26, n: 3, fps: 14, ox: 13, oy: 13 },
  'fx.darkbolt': { frames: 'fx.darkbolt', fw: 64, fh: 88, n: 12, fps: 20, loop: false, ox: 32, oy: 80 },
  'fx.firebomb': { frames: 'fx.firebomb', fw: 64, fh: 64, n: 15, fps: 24, loop: false, ox: 32, oy: 48 },
  'fx.lightning': { frames: 'fx.lightning', fw: 64, fh: 128, n: 11, fps: 22, loop: false, ox: 32, oy: 120 },
  'fx.spark': { frames: 'fx.spark', fw: 32, fh: 32, n: 8, fps: 24, loop: false, ox: 16, oy: 16 },
};

function loadImage(src) {
  return new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => rej(new Error('No se pudo cargar ' + src));
    i.src = src;
  });
}

// Hojas cuyo fondo es un color plano: se recorta al cargar para poder superponer los módulos.
const KEY_COLOR = { 'env.castle.bg': [7, 7, 7] };
function keyOut(img, [r, g, b]) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < d.data.length; i += 4) if (d.data[i] === r && d.data[i + 1] === g && d.data[i + 2] === b) d.data[i + 3] = 0;
  x.putImageData(d, 0, 0);
  return c;
}

export async function loadAll(onProgress) {
  const jobs = [];
  for (const [k, p] of Object.entries(IMAGES)) jobs.push(['img', k, A + p]);
  for (const [k, prefix, n] of FRAME_SEQ) for (let i = 1; i <= n; i++) jobs.push(['frame', k, A + prefix + i + '.png', i - 1]);
  let done = 0;
  const frames = new Map();
  await Promise.all(jobs.map(async ([type, k, src, idx]) => {
    try {
      const img = await loadImage(src);
      if (type === 'img') IMG.set(k, KEY_COLOR[k] ? keyOut(img, KEY_COLOR[k]) : img);
      else { if (!frames.has(k)) frames.set(k, []); frames.get(k)[idx] = img; }
    } catch (e) { console.warn(e.message); }
    onProgress && onProgress(++done / jobs.length);
  }));
  for (const [k, list] of frames) IMG.set(k, list);
  for (const [k, d] of Object.entries(ANIM_DEFS)) ANIMS.set(k, { key: k, loop: true, start: 0, ...d });
  setHero('espadachin');
}

// Protagonistas elegibles. Las animaciones 'hero.*' apuntan al elegido.
export const HEROES = {
  ceniza: { name: 'El Caballero de Ceniza', desc: 'Capa roja y espada. Un superviviente de una orden que ya nadie recuerda.', credit: 'ansimuz · GothicVania Patreon Collection' },
  monje: { name: 'El Monje del Cian', desc: 'Pelea con puños y patadas, y su energía tiene el color del código.', credit: 'ansimuz · GothicVania Church Pack' },
  espadachin: { name: 'El Espadachín Violeta', desc: 'Capa violeta y hoja larga. Ataca con estocadas, casi sin ruido.', credit: 'ansimuz · GothicVania Cemetery Pack' },
  cazador: { name: 'El Cazador Encapuchado', desc: 'Capucha, capa azul y ballesta. Nadie le ha visto la cara.', credit: 'ansimuz · GothicVania Swamp', ranged: true },
};
let currentHero = 'espadachin';
// Protagonista único: el Espadachín Violeta. El resto de sprites quedan registrados pero no se usan.
export const PROTAGONIST = 'espadachin';
export function setHero(id = PROTAGONIST) {
  id = PROTAGONIST;
  currentHero = id;
  for (const kind of ['idle', 'run', 'attack', 'hurt', 'crouch']) {
    const d = ANIMS.get(`hero@${id}.${kind}`);
    if (d) ANIMS.set('hero.' + kind, { ...d, key: 'hero.' + kind });
  }
}
export const heroId = () => currentHero;
// Compositor del héroe (paperdoll): devuelve { canvas, fw, fh, px, py } con el equipo pintado, o null
let heroCompositor = null;
export function setHeroCompositor(fn) { heroCompositor = fn; }
export function heroComposite(def, frame) { return heroCompositor && def && def.frames ? heroCompositor(def, frame) : null; }

export const img = (k) => IMG.get(k);
export const animDef = (k) => ANIMS.get(k);

// Instancia de animación reproducible
export class Anim {
  constructor(key, opts = {}) { this.set(key, opts); }
  set(key, opts = {}) {
    if (this.key === key && !opts.restart) return this;
    this.key = key; this.def = ANIMS.get(key);
    if (!this.def) console.warn('Animación desconocida', key);
    this.t = 0; this.done = false; this.speed = opts.speed || 1; this.onEnd = opts.onEnd || null;
    return this;
  }
  get frame() {
    const d = this.def; if (!d) return 0;
    const f = Math.floor(this.t * d.fps);
    if (d.loop) return f % d.n;
    return Math.min(f, d.n - 1);
  }
  update(dt) {
    const d = this.def; if (!d) return;
    this.t += dt * this.speed;
    if (!d.loop && !this.done && this.t * d.fps >= d.n) { this.done = true; const cb = this.onEnd; this.onEnd = null; cb && cb(); }
  }
  draw(c, x, y, opts = {}) { drawFrame(c, this.def || this.key, this.frame, x, y, opts); }
}

// Dibuja un fotograma con ancla en los pies. opts: flip, alpha, scale, tint ('rgba') , silhouette
const tintCanvas = document.createElement('canvas');
const tctx = tintCanvas.getContext('2d');
export function drawFrame(c, key, frame, x, y, opts = {}) {
  let d = typeof key === 'string' ? ANIMS.get(key) : key; if (!d) return;
  const s = opts.scale || 1;
  let src, sx = 0, sy = 0;
  if (d.frames) { src = IMG.get(d.frames)?.[frame]; }
  else { src = IMG.get(d.img); sx = (d.start + frame) * d.fw; }
  if (!src) return;
  if (heroCompositor && d.frames) { const r = heroCompositor(d, frame); if (r) { src = r.canvas; sx = 0; sy = 0; d = { ...d, fw: r.fw, fh: r.fh, ox: d.ox + r.px, oy: d.oy + r.py }; } }
  const dw = d.fw * s, dh = d.fh * s;
  const dx = Math.round(x - (opts.flip ? (d.fw - d.ox) : d.ox) * s);
  const dy = Math.round(y - d.oy * s);
  c.save();
  if (opts.alpha !== undefined) c.globalAlpha *= opts.alpha;
  let source = src, ssx = sx, ssy = sy;
  if (opts.tint) {
    // tinte plano (destellos de golpe, siluetas)
    tintCanvas.width = d.fw; tintCanvas.height = d.fh;
    tctx.clearRect(0, 0, d.fw, d.fh);
    tctx.globalCompositeOperation = 'source-over';
    tctx.drawImage(src, sx, sy, d.fw, d.fh, 0, 0, d.fw, d.fh);
    tctx.globalCompositeOperation = 'source-atop';
    tctx.fillStyle = opts.tint; tctx.fillRect(0, 0, d.fw, d.fh);
    source = tintCanvas; ssx = 0; ssy = 0;
  }
  if (opts.flip) { c.translate(dx + dw, dy); c.scale(-1, 1); c.drawImage(source, ssx, ssy, d.fw, d.fh, 0, 0, dw, dh); }
  else c.drawImage(source, ssx, ssy, d.fw, d.fh, dx, dy, dw, dh);
  c.restore();
}
