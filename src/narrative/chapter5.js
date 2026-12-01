// Final del Libro I: la primera página declarada, la última línea del Compilador y lo que queda del mundo.
import { el } from '../ui/dom.js';
import { sleep } from '../engine/scenes.js';
import { END_CSS } from './chapter1.js';

const CSS = `
.ch-end .credits { margin-top: calc(var(--u)*8); font-size: calc(var(--u)*4.4); color: var(--ash); line-height: 1.7; }
.ch-end .credits b { color: var(--bone-dim); font-weight: 400; }
`;

export async function chapter5End(scene) {
  const G = scene.G, S = G.state;
  G.audio.music('choir', { fade: 2 });
  await scene.wait(0.8);
  await scene.say([
    'El Compilador no cae. Se sienta. En el suelo del Templo, como un viejo cansado, con el libro cerrado en las rodillas.',
    'Por primera vez en siglos mueve la mano para *escribir* en vez de tachar. Las letras aparecen en el aire, temblorosas:',
    '`// No sabía terminar el mundo. Por eso solo lo corregía.`',
    '`// Dejé una línea sin declarar por si alguien sabía hacer lo que yo ya no.`',
    '`// gracias`',
    'Y se apaga, despacio, como una página que por fin se puede pasar.',
  ]);
  await scene.say([
    'Ordo: …Él firmó la orden. Me hizo reservar tu página. Llevaba cuatrocientos años esperando a que alguien se escribiera solo.',
    { who: 'Vey', text: '¿Y ahora quién corrige el mundo?' },
    'Sareth: Nadie. Ahora cada uno escribe lo suyo, y se equivoca, y lo arregla. *(Se ríe, sin amargura.)* Va a ser un caos precioso.',
    'Sareth: Bajaré a la Ciudad de los Moldes. Darío necesitará a alguien que sepa lo que es perder una clase.',
  ]);
  G.renderer.flash('#ffffff', 0.4);
  await scene.say([
    'Más tarde, en todas partes a la vez:',
    'En Vigilia, Maren pone la mesa para dos y no le parece triste.',
    'En las Salinas, Oriol pregona el precio de la sal con una voz que ya nadie le quitará.',
    'En la Capilla, Aldric habla con quien entra. Escucha más de lo que habla. Se equivoca a menudo y pide perdón en voz alta.',
    'En la Ciudad de los Moldes, Darío funde un molde que nadie le ha encargado. En la placa pone: _class Vey_.',
    'Y en la primera página del Registro, donde antes había un hueco, ahora pone:',
    '`$nombre = "Vey"; // declarado`',
  ]);
  S.flags.ch5_done = true; S.flags.libro1_done = true;
  G.game.addItem('espada_declarada'); G.game.addItem('corona_compilador');
  G.game.autosave();
  const st = document.createElement('style'); st.textContent = END_CSS + CSS; G.ui.add(st);
  const m = Object.values(S.mastery || {});
  const avg = m.length ? Math.round(m.reduce((a, x) => a + x.score, 0) / m.length) : 0;
  const card = G.ui.add(el('div', 'ch-end', `<div><div class="k">Fin del</div><h1>Libro I</h1><div class="s">«La Declaración»</div>
    <div class="next">Conceptos aprendidos: <b>${S.codex.length}</b> · Maestría media: <b>${avg}</b> · Retos resueltos: <b>${S.stats.challenges}</b><br>
    Cinco capítulos. Un nombre declarado.<br>
    La Espiral (<b>El Castillo Infinito</b>) ya está abierta en el menú principal.</div>
    <div class="credits">Arte: <b>ansimuz (GothicVania, CC0)</b> y los packs registrados en CREDITS.md · Música y sonido: autores y licencias en CREDITS.md<br>Gracias por jugar.</div>
    <div class="hint">Pulsa Enter para seguir explorando</div></div>`));
  requestAnimationFrame(() => card.classList.add('on'));
  await sleep(3000);
  await new Promise(res => { const off = G.input.onKey((e) => { if (e.code === 'Enter' || e.code === 'Space') { off(); res(); } }); });
  card.remove();
  G.audio.music('title', { fade: 2 });
}
