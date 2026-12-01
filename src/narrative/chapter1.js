// Final del Capítulo I: la primera página, una voz que no debería estar ahí, y un gancho.
import { el, esc } from '../ui/dom.js';
import { sleep } from '../engine/scenes.js';

export const END_CSS = `
.ch-end { position:absolute; inset:0; background:#05060b; display:grid; place-items:center; text-align:center; opacity:0; transition: opacity 2s; }
.ch-end.on { opacity:1; }
.ch-end .k { font-family: var(--title); letter-spacing:.5em; font-size: calc(var(--u)*5); color: var(--ash); }
.ch-end h1 { font-family: var(--title); font-weight:400; letter-spacing:.35em; font-size: calc(var(--u)*16); color: var(--bone); margin: calc(var(--u)*3) 0; }
.ch-end .s { font-style: italic; font-size: calc(var(--u)*7); color: var(--gold); }
.ch-end .next { margin-top: calc(var(--u)*16); font-size: calc(var(--u)*5.6); color: var(--bone-dim); line-height:1.6; }
.ch-end .next b { color: var(--cyan); font-weight:400; font-family: var(--title); letter-spacing:.2em; }
.ch-end .hint { margin-top: calc(var(--u)*10); font-size: calc(var(--u)*4.4); color: var(--ash); animation: breathe 2.4s infinite; }
`;

export async function chapterEnd(scene) {
  const G = scene.G, S = G.state;
  G.audio.music('choir', { fade: 2 });
  await scene.wait(0.8);
  await scene.say([
    'En el centro de la sala hay un atril de piedra. Sobre él, un libro enorme abierto por la primera página.',
    'La página está en blanco. Salvo por una línea, escrita a mano, con tinta que todavía brilla:',
    '`$nombre = null; // pendiente de declarar`',
    'Ordo: …',
    { who: 'Vey', text: '¿Ordo?' },
    'Ordo: Esa letra es mía. Yo escribí esa línea. Hace cuatrocientos años.',
    'Ordo: Me ordenaron reservar la primera página para alguien que todavía no existía. Alguien que tendría que declararse a sí mismo. No sabía para quién era.',
    'Ordo: Ahora lo sé.',
  ]);
  G.audio.play('shade', { vol: 0.7, rate: 0.7 });
  G.renderer.flash('#8f6bb8', 0.5);
  await scene.say([
    'Voz: Interesante.',
    'Voz: Un valor sin declarar que se declara solo. El Códice ha cometido un error precioso.',
    { who: 'Vey', text: '¿Quién eres?' },
    'Sareth: Me llaman el Recolector. Yo me llamo a mí mismo *el que limpia*. Este mundo es una fuga de memoria, viajero. Cada nombre que salvas es una línea más que se pudrirá.',
    'Sareth: Nada es el único estado sin errores. Tarde o temprano, lo entenderás. O te entenderé yo a ti.',
    'La voz se apaga. Las antorchas tiemblan durante mucho rato después.',
    'Ordo: Bueno. Eso ha sido inquietante. Vamos a fingir que no ha pasado y a buscar a alguien que nos explique qué demonios eres.',
  ]);
  S.flags.ch1_done = true;
  G.game.addItem('hoja_umbral');
  G.game.autosave();
  // lámina final
  const st = document.createElement('style'); st.textContent = END_CSS; G.ui.add(st);
  const m = Object.values(S.mastery);
  const avg = m.length ? Math.round(m.reduce((a, x) => a + x.score, 0) / m.length) : 0;
  const card = G.ui.add(el('div', 'ch-end', `<div><div class="k">Fin del</div><h1>Capítulo I</h1><div class="s">«Hola, mundo»</div>
    <div class="next">Conceptos aprendidos: <b>${S.codex.length}</b> · Maestría media: <b>${avg}</b> · Retos resueltos: <b>${S.stats.challenges}</b><br>
    La Espiral (<b>El Castillo Infinito</b>) ya está abierta en el menú principal.<br>
    <i>Capítulo II — El Bucle de Vigilia</i>: vuelve a Vigilia. El reloj de la ciudad sigue parado.</div>
    <div class="hint">Pulsa Enter para seguir explorando</div></div>`));
  requestAnimationFrame(() => card.classList.add('on'));
  await sleep(2500);
  await new Promise(res => { const off = G.input.onKey((e) => { if (e.code === 'Enter' || e.code === 'Space') { off(); res(); } }); });
  card.remove();
  G.audio.music('keep', { fade: 2 });
}
