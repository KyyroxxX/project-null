// Créditos: los artistas cuyo trabajo sostiene este mundo.
import { el } from './dom.js';
import { icon } from './icons.js';

export function openCredits(G, onClose) {
  const ov = el('div', 'doc-ovl');
  ov.innerHTML = `<div class="panel np-stone">
    <div class="np-h1">Créditos</div><div class="np-kick">este reino está hecho con el trabajo de artistas que decidieron compartirlo</div><div class="np-div"></div>
    <h3>${icon('castle')} Arte</h3>
    <p><b>Ansimuz (Luis Zuno)</b>: GothicVania Patreon's Collection, Town, Church, Cemetery, Swamp, Magic Pack 9, Mountain at Dusk. CC0.</p>
    <h3>${icon('runestone')} Iconografía</h3>
    <p><b>game-icons.net</b>: Lorc, Delapouite, Carl Olsen, Skoll y sbed. CC-BY 3.0.</p>
    <h3>${icon('sound')} Música</h3>
    <p><b>Matthew Pablo</b> (matthewpablo.com): <i>Soliloquy</i>, <i>Dark Descent</i>, <i>Colossal Boss Battle Theme</i>. CC-BY 3.0.</p>
    <p><b>Alexandr Zhelanov</b>: <i>Forgotten Place</i>. CC-BY 3.0 · <b>ProjectHelmet</b>: <i>Boss Theme — Arcanos</i>. CC-BY 4.0 · <b>Otto Halmén</b>: <i>Death Is Just Another Path</i>. CC-BY 3.0.</p>
    <p><b>RandomMind</b>: <i>Lament for a Warrior's Soul</i> · <b>cynicmusic</b>: <i>Dark Forest Theme</i>, <i>Battle Theme A</i> · <b>yd</b>: <i>Dungeon Ambience</i> · <b>cesisco</b>: <i>Fantasy Choir 1</i>. CC0.</p>
    <h3>${icon('bell')} Sonido</h3>
    <p><b>rubberduck</b>: 80 CC0 RPG SFX · <b>artisticdude</b>: RPG Sound Pack. CC0.</p>
    <h3>${icon('quill')} Tipografía</h3>
    <p><b>Cinzel</b> y <b>Cinzel Decorative</b> (Natanael Gama), <b>Alegreya</b> (Juan Pablo del Peral, Huerta Tipográfica), <b>JetBrains Mono</b> (JetBrains). SIL OFL 1.1.</p>
    <p style="margin-top:calc(var(--u)*5)">Procedencia, enlaces y licencias completas en <b>CREDITS.md</b>.</p>
    <div class="np-hints hint"><span><span class="np-key">Esc</span> Volver</span></div></div>`;
  G.ui.add(ov);
  const off = G.input.onKey((e) => { if (['Escape', 'Backspace', 'KeyX', 'Enter'].includes(e.code)) close(); });
  ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
  function close() { off(); ov.remove(); G.audio.play('ui_back', { vol: 0.5 }); G.input.clear(); onClose && onClose(); }
}
