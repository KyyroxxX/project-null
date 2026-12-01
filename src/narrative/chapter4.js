// Final del Capítulo IV: la ciudad recupera sus moldes, Vey descubre que no tiene clase y Sareth aparece.
import { el } from '../ui/dom.js';
import { sleep } from '../engine/scenes.js';
import { END_CSS } from './chapter1.js';

export async function chapter4End(scene) {
  const G = scene.G, S = G.state;
  G.audio.music('choir', { fade: 2 });
  await scene.wait(0.8);
  await scene.say([
    'Los hornos de la Fundición se calman. Por las ventanas altas llegan ruidos de ciudad: puertas, risas, alguien que llama a otro por su nombre.',
    'Darío: Trescientos doce vecinos con clase. Y un caballo. Y un gato. Buena noche de trabajo.',
    'Darío: Ahora lo tuyo. No saliste de ningún molde, Vey. No es un defecto: es que nadie te escribió. El Registro no sabe apuntar algo que no tiene clase.',
    { who: 'Vey', text: 'Entonces, ¿qué soy?' },
    'Darío: Un objeto que existe sin que nadie lo haya planeado. En PHP se llama `stdClass`. En la Fundición lo llamábamos *milagro*, y también *error*, según el día.',
    'Ordo: La primera página decía «pendiente de declarar». No era una amenaza. Era una tarea.',
    'Darío: Si alguien escribiera tu clase… *class Vey*… el Registro te encontraría. Y el Compilador ya no podría «retirarte» sin borrar el molde entero. Y los moldes, ya lo has visto, se pueden volver a escribir.',
  ]);
  G.audio.play('shade', { vol: 0.7, rate: 0.7 });
  G.renderer.flash('#000', 0.5);
  await scene.say([
    'Una figura en la puerta de la Fundición. Por primera vez no es solo una voz: tiene capa, botas y una sonrisa cansada.',
    'Sareth: Así que vas a escribirte a ti mismo. Qué arrogancia tan bonita.',
    'Sareth: Yo también lo intenté, ¿sabes? Hace mucho. Escribí mi clase con todo el cuidado del mundo. Y el Compilador la borró en una línea.',
    'Sareth: Desde entonces libero memoria. Es más honesto que fingir que lo que escribimos va a durar.',
    { who: 'Vey', text: 'Entonces ayúdame a que esta vez dure.' },
    'Sareth: *(Se ríe, sin maldad.)* Nos veremos en el Silencio, viajero sin declarar. Lleva tu molde terminado. Si no, no tendrás nada que defender.',
    'Y se va, sin hacer ruido, como alguien que ya ha perdido demasiadas veces como para tener prisa.',
    'Detrás de los hornos, donde antes solo había roca, el calor ha abierto una escalera que sube a la montaña.',
  ]);
  S.flags.ch4_done = true;
  G.game.addItem('egida_grifo');
  G.game.addItem('tonico', 2); G.game.addItem('eter', 2);
  G.game.autosave();
  const st = document.createElement('style'); st.textContent = END_CSS; G.ui.add(st);
  const known = ['clases', 'setter', 'composicion', 'array_objetos'].filter(c => S.codex.includes(c)).length;
  const card = G.ui.add(el('div', 'ch-end', `<div><div class="k">Fin del</div><h1>Capítulo IV</h1><div class="s">«Los Moldes»</div>
    <div class="next">Conceptos del capítulo: <b>${known}/4</b> · Conceptos totales: <b>${S.codex.length}</b> · Retos resueltos: <b>${S.stats.challenges}</b><br>
    La ciudad vuelve a tener moldes. Tú todavía no.<br>
    <i>Capítulo V — La Declaración</i>: tras los hornos, una escalera sube a la montaña.</div>
    <div class="hint">Pulsa Enter para seguir explorando</div></div>`));
  requestAnimationFrame(() => card.classList.add('on'));
  await sleep(2500);
  await new Promise(res => { const off = G.input.onKey((e) => { if (e.code === 'Enter' || e.code === 'Space') { off(); res(); } }); });
  card.remove();
  G.audio.music('keep', { fade: 2 });
}
