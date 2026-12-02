// PROJECT: NULL — arranque y bucle principal.
import { Renderer, W, H } from './engine/renderer.js';
import { Input } from './engine/input.js';
import { resolveBindings } from './engine/bindings.js';
import { installPaperdoll, lookOf } from './engine/paperdoll.js';
import { EQUIPMENT } from './combat/gear.js';
import { Audio } from './engine/audio.js';
import { loadAll } from './engine/assets.js';
import { Tweens } from './engine/tween.js';
import { Particles } from './engine/particles.js';
import { Scenes } from './engine/scenes.js';
import { loadSettings, saveSettings } from './engine/save.js';
import { UI } from './ui/dom.js';
import { TitleScene } from './scenes/title.js';
import { installTheme } from './ui/theme.js';

const G = {};
window.__G = G; // acceso de depuración

async function boot() {
  installTheme();
  const canvas = document.getElementById('game');
  G.renderer = new Renderer(canvas, document.getElementById('stage'), document.getElementById('ui'));
  G.ctx = G.renderer.ctx;
  G.input = new Input();
  G.settings = loadSettings();
  G.saveSettings = () => saveSettings(G.settings);
  G.applyBindings = () => G.input.setBindings(resolveBindings(G.settings.keys || {}));
  G.applyBindings();
  // el equipo se ve en Vey (arma por familia, ropa, yelmo, escudo…)
  installPaperdoll(() => G.state && G.state.equipment ? lookOf(G.state, EQUIPMENT) : { family: 'espada', rarity: 'comun' });
  G.audio = new Audio(G.settings);
  G.tweens = new Tweens();
  G.particles = new Particles();
  G.ui = new UI(document.getElementById('ui'));
  G.scenes = new Scenes(G);
  G.time = 0;

  // Desbloqueo de audio: cada gesto lo intenta hasta que el navegador deja sonar
  // (algunos navegadores ignoran el primero o vuelven a suspender el audio en un dominio nuevo)
  const unlock = () => { G.audio.unlock(); G.audio.wake(); };
  for (const ev of ['keydown', 'pointerdown', 'pointerup', 'click', 'touchend']) addEventListener(ev, unlock, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) G.audio.wake(); });

  // Pantalla de carga con personalidad: el Códice se lee a sí mismo
  let progress = 0;
  const loading = { draw: (c) => drawLoading(c, progress) };
  G.scenes.current = loading;
  requestAnimationFrame(frame);
  await Promise.all([loadAll(p => progress = p), document.fonts.ready]);
  await G.scenes.change(new TitleScene(), { out: 0.4, in: 1.2 });
}

const LORE = [
  'El Códice no recuerda quién lo escribió.',
  'Lo que NULL toca no muere. Deja de haber existido.',
  'Los faroles del Índice siguen ardiendo. Nadie sabe quién los enciende.',
  'En Vigilia el sol lleva cuarenta años poniéndose.',
];
const loreLine = LORE[Math.floor(Math.random() * LORE.length)];
function drawLoading(c, p) {
  c.fillStyle = '#05060b'; c.fillRect(0, 0, W, H);
  const cx = W / 2, cy = H / 2 - 10;
  const t = performance.now() / 1000;
  // rombo que gira lento
  c.save(); c.translate(cx, cy); c.rotate(Math.PI / 4 + t * 0.4);
  c.strokeStyle = '#d8a657'; c.lineWidth = 1; c.strokeRect(-7, -7, 14, 14);
  c.rotate(-t * 0.8); c.strokeStyle = 'rgba(127,214,232,.6)'; c.strokeRect(-4, -4, 8, 8);
  c.restore();
  // línea de progreso
  c.fillStyle = 'rgba(216,166,87,.18)'; c.fillRect(cx - 80, cy + 26, 160, 1);
  c.fillStyle = '#d8a657'; c.fillRect(cx - 80, cy + 26, Math.round(160 * p), 1);
  c.font = 'italic 9px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(232,224,204,.55)';
  c.fillText(loreLine, cx, cy + 44);
}

let last = performance.now();
function frame(now) {
  let dt = Math.min(1 / 30, (now - last) / 1000);
  last = now;
  G.time += dt;
  const r = G.renderer;
  r.update(dt, G.settings.reduceFx);
  if (r.hitstop > 0) { r.hitstop -= dt; dt = 0; }
  G.tweens.update(dt);
  G.particles.update(dt);
  if (!G.scenes.busy || G.scenes.current?.updateDuringFade) G.scenes.update(dt);
  r.begin();
  G.scenes.draw(G.ctx);
  r.end();
  G.input.endFrame();
  requestAnimationFrame(frame);
}

boot().catch(e => { console.error(e); document.getElementById('ui').innerHTML = `<div style="padding:20px;color:#c0463f;font-family:monospace">Error al iniciar: ${e.message}</div>`; });
export { G };
