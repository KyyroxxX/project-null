// Las Pruebas de Miguel: tablero de las tres estructuras de evaluación.
import { el, esc } from '../ui/dom.js';
import { icon } from '../ui/icons.js';

export const TRIALS = [
  { id: 'trial1', name: 'La Primera Prueba', sub: 'El Hemiciclo de las Formas', desc: 'Clases, objetos y las estructuras que los unen.', state: 'sealed', icon: 'scales' },
  { id: 'trial2', name: 'La Segunda Prueba', sub: 'Aún sin nombre', desc: 'La segunda estructura duerme. Miguel no ha revelado su ley.', state: 'dormant', icon: 'padlock' },
  { id: 'trial3', name: 'La Prueba Definitiva', sub: 'Aún sin nombre', desc: 'Nadie ha visto su puerta.', state: 'dormant', icon: 'padlock' },
];

export function showTrialsBoard(G, onClose) {
  const ov = el('div', 'doc-ovl');
  ov.innerHTML = `<div class="panel np-stone"><div class="np-h1">Las Pruebas de Miguel</div><div class="np-kick">«no me interesa lo que recuerdas. me interesa lo que entiendes»</div><div class="np-div"></div>
    ${TRIALS.map(t => `<div class="trial np-iron ${t.state}"><div class="seal">${icon(t.icon)}</div><div><div class="s">${esc(t.sub)}</div><div class="t">${esc(t.name)}</div><p>${esc(t.desc)} <i>${t.state === 'sealed' ? 'La puerta está sellada: Miguel aún no ha llegado.' : 'Dormida.'}</i></p></div></div>`).join('')}
    <div class="np-hints hint"><span><span class="np-key">Esc</span> Volver</span></div></div>`;
  G.ui.add(ov);
  const off = G.input.onKey((e) => { if (['Escape', 'Backspace', 'KeyX', 'Enter'].includes(e.code)) close(); });
  ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
  function close() { off(); ov.remove(); G.audio.play('ui_back', { vol: 0.5 }); G.input.clear(); onClose && onClose(); }
}
