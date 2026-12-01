// Las Pruebas de Miguel: tablero de las tres estructuras de evaluación.
import { el, esc } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { hasSave, loadGame } from '../engine/save.js';

export const TRIALS = [
  { id: 'trial1', name: 'La Primera Prueba', sub: 'El Hemiciclo de las Formas', desc: 'echo, arrays, control, clases, objetos y las estructuras que los unen. Seis salas, seis sellos y el Tribunal.', state: 'open', icon: 'scales' },
  { id: 'trial2', name: 'La Segunda Prueba', sub: 'Aún sin nombre', desc: 'La segunda estructura duerme. Miguel no ha revelado su ley.', state: 'dormant', icon: 'padlock' },
  { id: 'trial3', name: 'La Prueba Definitiva', sub: 'Aún sin nombre', desc: 'Nadie ha visto su puerta.', state: 'dormant', icon: 'padlock' },
];

// onStart(mode, fresh) arranca la prueba elegida
export function showTrialsBoard(G, onClose, onStart) {
  const ov = el('div', 'doc-ovl');
  const save = loadGame('trial1');
  const prog = save ? `${(save.trial?.sellos || []).length}/6 sellos${save.flags?.trial1_done ? ' · superada' : ''}` : '';
  ov.innerHTML = `<div class="panel np-stone"><div class="np-h1">Las Pruebas de Miguel</div><div class="np-kick">«no me interesa lo que recuerdas. me interesa lo que entiendes»</div><div class="np-div"></div>
    ${TRIALS.map(t => `<div class="trial np-iron ${t.state}" data-id="${t.id}"><div class="seal">${icon(t.icon)}</div><div><div class="s">${esc(t.sub)}${t.id === 'trial1' && prog ? ' · ' + esc(prog) : ''}</div><div class="t">${esc(t.name)}</div><p>${esc(t.desc)} ${t.state === 'dormant' ? '<i>Dormida.</i>' : ''}</p></div></div>`).join('')}
    <div class="tr-acts"></div>
    <div class="np-hints hint"><span><span class="np-key">←</span><span class="np-key">→</span> Elegir</span><span><span class="np-key">Enter</span> Entrar</span><span><span class="np-key">Esc</span> Volver</span></div></div>`;
  G.ui.add(ov);
  const acts = [];
  if (hasSave('trial1')) acts.push({ label: 'Continuar la Primera Prueba', fresh: false });
  acts.push({ label: hasSave('trial1') ? 'Empezar de nuevo' : 'Entrar en el Hemiciclo', fresh: true });
  let sel = 0, confirmNew = false;
  const host = ov.querySelector('.tr-acts');
  host.style.cssText = 'display:flex;gap:calc(var(--u)*4);justify-content:center;margin-top:calc(var(--u)*6)';
  const render = () => {
    host.innerHTML = acts.map((a, i) => `<button class="np-btn ${i === sel ? 'sel' : ''}" data-i="${i}">${esc(confirmNew && a.fresh && hasSave('trial1') ? '¿Borrar el progreso? Enter para confirmar' : a.label)}</button>`).join('');
    host.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { sel = +b.dataset.i; choose(); }));
  };
  const choose = () => {
    const a = acts[sel];
    if (a.fresh && hasSave('trial1') && !confirmNew) { confirmNew = true; G.audio.play('ui_deny', { vol: 0.5 }); render(); return; }
    off(); ov.remove(); G.audio.play('ui_ok', { vol: 0.6 }); G.input.clear();
    onStart && onStart('trial1', a.fresh);
  };
  render();
  const off = G.input.onKey((e) => {
    if (['Escape', 'Backspace', 'KeyX'].includes(e.code)) close();
    else if (['ArrowLeft', 'KeyA'].includes(e.code)) { sel = (sel - 1 + acts.length) % acts.length; confirmNew = false; G.audio.play('ui_move', { vol: 0.4 }); render(); }
    else if (['ArrowRight', 'KeyD'].includes(e.code)) { sel = (sel + 1) % acts.length; confirmNew = false; G.audio.play('ui_move', { vol: 0.4 }); render(); }
    else if (['Enter', 'Space'].includes(e.code)) choose();
  });
  ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
  function close() { off(); ov.remove(); G.audio.play('ui_back', { vol: 0.5 }); G.input.clear(); onClose && onClose(); }
  void save;
}
