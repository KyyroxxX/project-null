// Final del Capítulo III: las voces vuelven, Aldric duda y alguien firma «C. S.» en la sal.
import { el } from '../ui/dom.js';
import { sleep } from '../engine/scenes.js';
import { END_CSS } from './chapter1.js';

export async function chapter3End(scene) {
  const G = scene.G, S = G.state;
  G.audio.music('choir', { fade: 2 });
  await scene.wait(0.8);
  await scene.say([
    'Los cristales del cepillo se rompen todos a la vez. El aire de la Capilla se llena de voces que buscan a su dueño: un nombre, una canción a medias, una tos, una risa.',
    'Desde la puerta llega una voz ronca, desafinada, enorme:',
    'Oriol: ¡SE VENDE SAL! ¡LLEGA LA MAREA! ¡Y UN VIAJERO QUE NO FIGURA EN NINGÚN REGISTRO NOS HA DEVUELTO LA VOZ!',
    'Ordo: Cuarenta años sin pregonar y lo primero que hace es publicidad. Me cae bien.',
    'Aldric: …Vey.',
    'Aldric se toca la garganta, sorprendido de oírse.',
    'Aldric: Yo le pedí esto. Le pedí no equivocarme. Y ella me quitó lo único con lo que podía pedir perdón.',
    'Aldric: Si el Compilador quería esto… entonces el Compilador se ha equivocado. *(Se le quiebra la voz.)* Nunca pensé que diría esa frase en voz alta. Nunca pensé que podría.',
  ]);
  G.audio.play('shade', { vol: 0.6, rate: 0.6 });
  G.renderer.flash('#000', 0.4);
  await scene.say([
    'Cuando la última voz encuentra a su dueño, la sal del altar se mueve sola. Unas letras aparecen despacio, como escritas por un dedo que no está:',
    '`// TODO: retirar a Vey del programa. — C. S.`',
    'Ordo: …C. S.',
    'Aldric: El Compilador Silencioso. Firma así sus correcciones. Yo las leía en voz alta cada mañana.',
    { who: 'Vey', text: 'Me ha puesto en su lista de tareas.' },
    'Ordo: Felicidades. Nadie había llegado tan arriba. Primero Sareth, ahora el dios de Aldric. Coleccionas enemigos con mucho criterio.',
    'Detrás del altar, donde antes había sal compacta, se ha abierto una grieta. Al otro lado se ven luces de ciudad.',
  ]);
  S.flags.ch3_done = true;
  G.game.addItem('baculo_archivo'); G.game.addItem('anillo_calavera');
  G.game.addItem('tonico', 2); G.game.addItem('eter', 1);
  G.game.autosave();
  const st = document.createElement('style'); st.textContent = END_CSS; G.ui.add(st);
  const known = ['cadenas', 'explode', 'switch', 'funciones'].filter(c => S.codex.includes(c)).length;
  const card = G.ui.add(el('div', 'ch-end', `<div><div class="k">Fin del</div><h1>Capítulo III</h1><div class="s">«Las Salinas Mudas»</div>
    <div class="next">Conceptos del capítulo: <b>${known}/4</b> · Conceptos totales: <b>${S.codex.length}</b> · Retos resueltos: <b>${S.stats.challenges}</b><br>
    Las Salinas vuelven a sonar.<br>
    <i>Capítulo IV — Los Moldes</i>: cruza la grieta detrás del altar.</div>
    <div class="hint">Pulsa Enter para seguir explorando</div></div>`));
  requestAnimationFrame(() => card.classList.add('on'));
  await sleep(2500);
  await new Promise(res => { const off = G.input.onKey((e) => { if (e.code === 'Enter' || e.code === 'Space') { off(); res(); } }); });
  card.remove();
  G.audio.music('archive', { fade: 2 });
}
