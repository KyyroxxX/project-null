// Final del Capítulo II: las siete en punto, Imelda y Tomás, y Sareth contando bucles.
import { el } from '../ui/dom.js';
import { sleep } from '../engine/scenes.js';
import { END_CSS } from './chapter1.js';

export async function chapter2End(scene) {
  const G = scene.G, S = G.state;
  G.audio.music('choir', { fade: 2 });
  await scene.wait(0.8);
  await scene.say([
    'Al final de la calle hay un banco, y en el banco un hombre mayor con una tiza en la mano. Ha llenado el suelo de palitos.',
    'Tomás: Mil cuatrocientas sesenta… y una. *(Levanta la vista.)* Ah. Ya son las siete.',
    'Imelda: Tomás. Lo siento. Lo siento tanto. Yo solo quería…',
    'Tomás: Un minuto más. Lo sé. Me los has dado todos, cariño. Catorce mil seiscientos minutos más. Y en todos estabas tú.',
    'Tomás: Pero un minuto que no termina no es un minuto. Es una pared. Yo quería *verte envejecer*, Imelda. Era lo único que quería.',
    'Imelda se sienta a su lado. Por primera vez desde que la conoces, no se le transparentan las manos.',
  ]);
  G.audio.play('heavy', { vol: 0.8, rate: 0.7 });
  G.renderer.flash('#0a1030', 0.6);
  await scene.say([
    'La campana de la Torre da las siete. Siete campanadas enteras.',
    'El sol de Vigilia, que llevaba cuarenta años clavado en el horizonte, se hunde por fin. Detrás viene la noche, y con la noche, estrellas que nadie en la ciudad había visto nunca.',
    'Cuando vuelves a mirar el banco, solo queda la tiza. Y, a su lado, una llave de relojero con una etiqueta: _«Para quien sepa terminar las cosas. — I. y T.»_',
    'Ordo: …Se han ido juntos. A las siete. Como debía ser.',
  ]);
  G.audio.play('shade', { vol: 0.6, rate: 0.8 });
  await scene.say([
    'Sareth: Un bucle menos.',
    { who: 'Vey', text: 'Le diste ese código a una mujer desesperada.' },
    'Sareth: Le di lo que pidió. Igual que tú: ella pidió un minuto más y tú le has dado el final. ¿Quién de los dos ha sido más amable?',
    'Sareth: Hay muchos bucles en el Códice, viajero sin declarar. Ciudades enteras dando vueltas a una condición que nadie se atreve a cambiar. Yo los cierro *liberando* la memoria. Tú… bueno. Tú escribes break. Ya veremos cuál de los dos métodos escala mejor.',
    'Ordo: Odio cuando habla como un ingeniero.',
  ]);
  S.flags.ch2_done = true;
  G.game.addItem('vara_lunar');
  S.inventory.llave_relojero = 1;
  G.game.addItem('tonico', 2);
  G.game.autosave();
  const st = document.createElement('style'); st.textContent = END_CSS; G.ui.add(st);
  const known = ['condicionales', 'bucles', 'for', 'arrays', 'funciones'].filter(c => S.codex.includes(c)).length;
  const card = G.ui.add(el('div', 'ch-end', `<div><div class="k">Fin del</div><h1>Capítulo II</h1><div class="s">«El Bucle de Vigilia»</div>
    <div class="next">Conceptos del capítulo: <b>${known}/5</b> · Conceptos totales: <b>${S.codex.length}</b> · Retos resueltos: <b>${S.stats.challenges}</b><br>
    En Vigilia, por fin, es de noche.<br>
    <i>Capítulo III — Las Salinas Mudas</i>: toma el camino del norte desde Vigilia.</div>
    <div class="hint">Pulsa Enter para seguir explorando</div></div>`));
  requestAnimationFrame(() => card.classList.add('on'));
  await sleep(2500);
  await new Promise(res => { const off = G.input.onKey((e) => { if (e.code === 'Enter' || e.code === 'Space') { off(); res(); } }); });
  card.remove();
  G.audio.music('town', { fade: 2 });
}
