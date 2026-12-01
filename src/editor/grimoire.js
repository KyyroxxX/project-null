// El Grimorio: el editor de código del juego.
// Resaltado, números de línea, autocompletado, indentación inteligente, cierre de pares, comentarios con Ctrl+/,
// ejecución con Ctrl+Enter, traza animada de las líneas ejecutadas, error en la línea exacta y pistas progresivas.
import { el, esc } from '../ui/dom.js';
import { highlight } from './highlight.js';
import { runPHP } from '../lang/php/interpreter.js';
import { BUILTINS } from '../lang/php/builtins.js';
import { KEYWORDS } from '../lang/php/lexer.js';
import { formatValue } from './format.js';
import { icon } from '../ui/icons.js';

const CSS = `
.grim-wrap { position:absolute; inset:0; z-index:20; display:grid; place-items:center; background: radial-gradient(ellipse at 55% 45%, rgba(8,8,12,.6), rgba(3,3,6,.9)); animation: npShow .22s; }
.grim-wrap.combat { place-items: end center; background: linear-gradient(180deg, rgba(3,3,6,0) 0%, rgba(3,3,6,.35) 30%, rgba(3,3,6,.85) 46%); padding-bottom: calc(var(--u)*4); }
.grim { position:relative; width: calc(var(--u)*478); height: calc(var(--u)*262); display:grid; grid-template-columns: calc(var(--u)*150) 1fr; grid-template-rows: calc(var(--u)*18) 1fr calc(var(--u)*56); animation: grimUp .32s var(--e-out); }
.grim-wrap.combat .grim { height: calc(var(--u)*172); grid-template-rows: calc(var(--u)*16) 1fr calc(var(--u)*44); }
@keyframes grimUp { from { transform: translateY(calc(var(--u)*10)); opacity:0; } }
.grim .top { grid-column: 1 / span 2; display:flex; align-items:center; gap: calc(var(--u)*4); padding: 0 calc(var(--u)*5); background: linear-gradient(180deg, rgba(201,164,92,.1), rgba(201,164,92,0)); box-shadow: inset 0 -1px 0 rgba(201,164,92,.3); position:relative; }
.grim .top > .ico { font-size: calc(var(--u)*8); color: var(--gold); }
.grim .top .kick { font-family: var(--sc); letter-spacing:.24em; font-size: calc(var(--u)*4); color: var(--bronze); }
.grim .top h3 { margin:0; font-family: 'Cinzel', serif; font-weight:700; letter-spacing:.1em; font-size: calc(var(--u)*6.4); color: var(--gold-hi); line-height:1.1; }
.grim .top .sp { flex:1; }
.grim .top .keys { display:flex; gap: calc(var(--u)*4); font-family: var(--sc); font-size: calc(var(--u)*3.8); color: #8b826f; }
.grim .top .keys span { display:inline-flex; gap: calc(var(--u)*1); align-items:center; }
.grim .timer { position:absolute; left: calc(var(--u)*3); right: calc(var(--u)*3); bottom: -1px; height: calc(var(--u)*1.4); background: rgba(0,0,0,.6); z-index:3; }
.grim .timer i { position:absolute; inset:0; background: linear-gradient(90deg, var(--blood), var(--amber) 70%, #fff3cf); transform-origin: left; }
.grim .timer.low i { background: var(--blood-hi); animation: pulse .4s infinite; }
@keyframes pulse { 50% { opacity:.4; } }
.grim .brief { grid-row: 2 / span 2; margin: calc(var(--u)*3) 0 calc(var(--u)*2) calc(var(--u)*1); padding: calc(var(--u)*5) calc(var(--u)*6); overflow:auto; display:flex; flex-direction:column; border-width: calc(var(--u)*4) !important; }
.grim .brief .task { font-size: calc(var(--u)*5.6); line-height:1.5; color: var(--ink); }
.grim .brief .task em, .grim .brief .task strong { color: var(--rubric); }
.grim .brief .task code, .grim .hints code { font-family: var(--mono); font-size: .84em; color: #1f5866; background: rgba(40,90,110,.12); padding: 0 calc(var(--u)*1); }
.grim .brief .task pre { font-family: var(--mono); font-size: calc(var(--u)*4.5); background: #13121a; border-left: 2px solid var(--rubric); padding: calc(var(--u)*2.5) calc(var(--u)*3.5); color: #d9d2c0; white-space: pre-wrap; margin: calc(var(--u)*2) 0; }
.grim .brief .task .ref-k { margin-top: calc(var(--u)*4); font-family: var(--sc); font-size: calc(var(--u)*3.4); letter-spacing: .14em; color: #7a5a3a; text-transform: uppercase; }
.grim .brief .task pre.ref { border-left-style: dashed; opacity: .82; margin-top: calc(var(--u)*1); }
.grim .brief .task b { color: var(--ink); }
.grim .vars { margin-top: calc(var(--u)*3); padding: calc(var(--u)*2.5) calc(var(--u)*3.5); font-family: var(--mono); font-size: calc(var(--u)*4.2); color: #2a1d12; background: rgba(90,60,30,.12); box-shadow: inset 2px 0 0 rgba(90,60,30,.5); }
.grim .vars span { color: #8e2c1f; }
.grim .hints { margin-top: auto; padding-top: calc(var(--u)*4); }
.grim .hint { font-size: calc(var(--u)*5); line-height:1.4; color: var(--ink); padding: calc(var(--u)*1.5) 0 calc(var(--u)*1.5) calc(var(--u)*4); margin-top: calc(var(--u)*2); box-shadow: inset 2px 0 0 var(--rubric); font-style: italic; animation: hintIn .35s var(--e-out); }
.grim .hint b { font-family: var(--sc); font-style: normal; letter-spacing:.2em; font-weight:500; font-size: calc(var(--u)*3.8); color: var(--rubric); display:block; }
.grim .hint code { white-space: pre-wrap; display:inline-block; font-style: normal; }
@keyframes hintIn { from { opacity:0; transform: translateX(calc(var(--u)*-3)); } }
.grim .code { position:relative; display:flex; margin: calc(var(--u)*3) calc(var(--u)*1) 0 calc(var(--u)*4); background: linear-gradient(180deg, #0c0c12, #08080d); box-shadow: inset 0 0 0 1px rgba(201,164,92,.22), inset 0 0 calc(var(--u)*10) #000; overflow:hidden; }
.grim .gutter { flex: 0 0 calc(var(--u)*16); padding: calc(var(--u)*5) calc(var(--u)*2.5) 0 0; text-align:right; font-family: var(--mono); font-size: calc(var(--u)*5); line-height: calc(var(--u)*7.6); color: #6a5e48; user-select:none; background: linear-gradient(90deg, #121118, #0e0d13); box-shadow: inset -1px 0 0 rgba(201,164,92,.18); overflow:hidden; }
.grim .gutter div.err { color: var(--blood-hi); }
.grim .gutter div.exec { color: var(--cyan); }
.grim .scroller { position:relative; flex:1; overflow:auto; }
.grim .layer { position:absolute; inset:0; padding: calc(var(--u)*5) calc(var(--u)*5) calc(var(--u)*20); margin:0; font-family: var(--mono); font-size: calc(var(--u)*5); line-height: calc(var(--u)*7.6); white-space: pre; tab-size: 4; min-width: 100%; min-height: 100%; width: max-content; }
.grim pre.layer { color: #d4cebd; pointer-events:none; }
.grim textarea.layer { background: transparent; color: transparent; caret-color: var(--gold-hi); border:0; outline:0; resize:none; overflow:hidden; width:100%; height:100%; }
.grim textarea.layer::selection { background: rgba(216,166,87,.25); color: transparent; }
.grim .linehl { position:absolute; left:0; right:0; height: calc(var(--u)*7.6); pointer-events:none; transition: top .06s linear; }
.grim .linehl.err { background: linear-gradient(90deg, rgba(163,51,43,.32), rgba(163,51,43,.04)); box-shadow: inset 2px 0 0 var(--blood-hi); }
.grim .linehl.exec { background: linear-gradient(90deg, rgba(127,214,232,.18), rgba(127,214,232,0)); box-shadow: inset 2px 0 0 var(--cyan); }
.grim .linehl.cur { background: rgba(255,240,210,.03); }
.grim .ac { position:absolute; z-index:5; min-width: calc(var(--u)*80); background: #121118; box-shadow: inset 0 0 0 1px var(--gold-dim), 0 calc(var(--u)*2) calc(var(--u)*6) rgba(0,0,0,.7); font-family: var(--mono); font-size: calc(var(--u)*4.4); }
.grim .ac div { padding: calc(var(--u)*1) calc(var(--u)*3.5); color: #b5ac98; display:flex; justify-content:space-between; gap: calc(var(--u)*4); }
.grim .ac div.sel { background: linear-gradient(90deg, rgba(201,164,92,.22), rgba(201,164,92,.05)); color: var(--gold-hi); }
.grim .ac small { color: #6f6758; font-family: var(--sc); }
.grim .bottom { display:grid; grid-template-columns: 1fr auto; margin: calc(var(--u)*3) calc(var(--u)*1) calc(var(--u)*2) calc(var(--u)*4); min-height:0; gap: calc(var(--u)*4); }
.grim .out { position:relative; padding: calc(var(--u)*3) calc(var(--u)*5) calc(var(--u)*3) calc(var(--u)*16); overflow:auto; font-size: calc(var(--u)*5); line-height:1.4; min-height:0; background: linear-gradient(180deg, #121118, #0c0b10); box-shadow: inset 0 0 0 1px rgba(201,164,92,.18); }
.grim .out .seal { position:absolute; left: calc(var(--u)*3); top: calc(var(--u)*3); width: calc(var(--u)*10); height: calc(var(--u)*10); display:grid; place-items:center; color: #6f6758; transition: color .2s; }
.grim .out .seal .ico { font-size: calc(var(--u)*9); }
.grim .out .htmlview { margin-top: calc(var(--u)*2); padding: calc(var(--u)*2) calc(var(--u)*3); background: #ece6d6; color: #1b1814; font-family: Georgia, serif; font-size: calc(var(--u)*4.4); line-height:1.35; box-shadow: inset 0 0 0 1px rgba(0,0,0,.3); max-height: calc(var(--u)*60); overflow:auto; }
.grim .out .htmlview .hv-lab { font-family: var(--sc); letter-spacing:.14em; font-size: calc(var(--u)*3.2); color: #6b604c; margin-bottom: calc(var(--u)*1); }
.grim .out .htmlview h1, .grim .out .htmlview h2, .grim .out .htmlview h3 { margin: calc(var(--u)*1) 0; font-size: 1.3em; }
.grim .out .htmlview pre { font-family: var(--mono); font-size: .85em; margin: 0; white-space: pre; }
.grim .out .htmlview table { border-collapse: collapse; } .grim .out .htmlview td, .grim .out .htmlview th { border: 1px solid #9a8f7c; padding: 0 calc(var(--u)*1.5); }
.grim .out.ok .seal { color: var(--sage); filter: drop-shadow(0 0 calc(var(--u)*2) rgba(143,179,138,.6)); }
.grim .out.no .seal { color: var(--blood-hi); }
.grim .out .lab { font-family: var(--sc); letter-spacing:.24em; font-size: calc(var(--u)*3.8); color: var(--bronze); }
.grim .out .res { font-family: var(--mono); font-size: calc(var(--u)*4.8); color: var(--ivory); white-space: pre-wrap; margin-top: calc(var(--u)*1); }
.grim .out .phperr { font-family: var(--mono); font-size: calc(var(--u)*4.4); color: #ea8f84; margin-top: calc(var(--u)*1); }
.grim .out .why { color: var(--ivory); margin-top: calc(var(--u)*1); }
.grim .out .verdict { font-family: 'Cinzel', serif; font-weight:700; letter-spacing:.08em; font-size: calc(var(--u)*5.2); margin-top: calc(var(--u)*1.5); }
.grim .out .verdict.ok { color: var(--sage); } .grim .out .verdict.no { color: var(--blood-hi); }
.grim .out .warn { font-family: var(--mono); font-size: calc(var(--u)*4); color: var(--amber); }
.grim .out code { font-family: var(--mono); color: var(--cyan); }
.grim .actions { display:flex; flex-direction:column; gap: calc(var(--u)*2); justify-content:center; }
.grim .actions .np-btn { justify-content:flex-start; min-width: calc(var(--u)*58); }
.grim .actions .np-btn.run { --c: var(--coal); background: linear-gradient(180deg, #bff1fb, var(--cyan) 55%, #3f97ab); }
.grim .actions .np-btn.run:hover { background: linear-gradient(180deg, #fff, #bff1fb); }
.grim.shake { animation: gshake .35s; }
@keyframes gshake { 20% { transform: translateX(calc(var(--u)*-3)); } 40% { transform: translateX(calc(var(--u)*3)); } 60% { transform: translateX(calc(var(--u)*-2)); } 80% { transform: translateX(calc(var(--u)*1)); } }
.grim.success { box-shadow: 0 0 0 1px var(--sage), 0 0 calc(var(--u)*24) rgba(143,179,138,.35); transition: box-shadow .3s; }
`;
let cssDone = false;
function injectCss() { if (cssDone) return; cssDone = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }

const PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
const SNIPPETS = {
  foreach: 'foreach ($lista as $valor) {\n    \n}', if: 'if () {\n    \n}', for: 'for ($i = 0; $i < 10; $i++) {\n    \n}',
  while: 'while () {\n    \n}', function: 'function nombre() {\n    \n}', class: 'class Nombre {\n    public function __construct() {\n        \n    }\n}',
};

/**
 * Abre el Grimorio.
 * task: { kicker, title, prompt(html), starter, check(result, code) → {ok, msg}, hints[], vars, functions,
 *         timeLimit?, concepts[], showVars?, combat?, runLabel?, allowClose?, onTick? }
 * Devuelve una promesa: { ok, code, result, time, hintsUsed, runs, closed, timeout }
 */
// Vista del HTML que imprime el código del jugador: solo etiquetas de texto, sin atributos ni scripts
const HTML_TAG = /<(h[1-6]|p|br|b|i|em|strong|pre|table|tr|td|th|ul|ol|li|div|span|hr)\b[^>]*>/i;
const ALLOWED = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'P', 'BR', 'B', 'I', 'EM', 'STRONG', 'PRE', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH', 'UL', 'OL', 'LI', 'DIV', 'SPAN', 'HR']);
function safeHtml(src) {
  const doc = new DOMParser().parseFromString(`<body>${src}</body>`, 'text/html');
  const out = document.createElement('div');
  (function copy(from, to) {
    for (const n of from.childNodes) {
      if (n.nodeType === 3) to.appendChild(document.createTextNode(n.textContent));
      else if (n.nodeType === 1) {
        if (n.tagName === 'SCRIPT' || n.tagName === 'STYLE') continue;
        if (ALLOWED.has(n.tagName)) { const e = document.createElement(n.tagName); copy(n, e); to.appendChild(e); }
        else copy(n, to);
      }
    }
  })(doc.body, out);
  return out.innerHTML;
}

export function openGrimoire(G, task) {
  injectCss();
  // Escribir desde cero: las plantillas con huecos (█) no se rellenan. Si la plantilla tiene varias líneas,
  // se muestra como estructura de referencia para escribirla a mano. El código a corregir o el que ya
  // escribió el jugador (Desafío I) sí se queda en el editor.
  // en combate (con reloj) una plantilla larga se queda: rellenar una línea dentro de una clase entera es justo; reescribirla en 20 s, no
  const longTpl = (task.starter || '').split('\n').filter(l => l.trim()).length > 3;
  const scratch = G.settings.fromScratch !== false && !task.keepStarter && !(task.timeLimit && longTpl);
  let starter = task.starter || '', ref = null;
  if (scratch && task.scratchStarter !== undefined) { starter = task.scratchStarter; ref = task.reference || null; }
  else if (scratch && starter.includes('█')) {
    const at = starter.indexOf('█'), before = starter.slice(0, at);
    const ls = before.lastIndexOf('\n') + 1, le = starter.indexOf('\n', at);
    const line = starter.slice(ls, le < 0 ? undefined : le);
    const depth = (before.match(/\{/g) || []).length - (before.match(/\}/g) || []).length;
    if (line.trim() === '█' && depth === 0) {
      // el hueco está solo, fuera de cualquier bloque: lo de antes son datos del enunciado y se quedan
      starter = (before.slice(0, ls) + (le < 0 ? '' : starter.slice(le + 1))).replace(/\s+$/, '') + '\n';
    } else {
      if (starter.split('\n').filter(l => l.trim()).length > 1) ref = starter.replace('█', '…');
      starter = '';
    }
  }
  task = { ...task, starter };
  return new Promise((resolve) => {
    const wrap = el('div', 'grim-wrap' + (task.combat ? ' combat' : ''));
    const box = el('div', 'grim np-stone');
    wrap.appendChild(box);
    box.innerHTML = `
      <div class="top">${icon(task.combat ? 'lightning' : 'quill')}<div><div class="kick">${esc(task.kicker || 'Inscripción')}</div><h3>${esc(task.title || '')}</h3></div><div class="sp"></div>
        <div class="keys"><span><span class="np-key">Ctrl</span><span class="np-key">⏎</span> ejecutar</span><span><span class="np-key">Ctrl</span><span class="np-key">H</span> pista</span>${task.allowClose === false ? '' : '<span><span class="np-key">Esc</span> cerrar</span>'}</div>
        ${task.timeLimit ? '<div class="timer"><i></i></div>' : ''}</div>
      <div class="brief np-parch">
        <div class="task">${task.prompt || ''}${ref ? `<div class="ref-k">Estructura · escríbela tú</div><pre class="ref">${esc(ref)}</pre>` : ''}</div>
        ${task.showVars ? '<div class="vars"></div>' : ''}
        <div class="hints"></div>
      </div>
      <div class="code">
        <div class="gutter"></div>
        <div class="scroller">
          <div class="linehl cur"></div><div class="linehl exec" style="display:none"></div><div class="linehl err" style="display:none"></div>
          <pre class="layer"></pre>
          <textarea class="layer" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea>
        </div>
      </div>
      <div class="bottom">
        <div class="out"><span class="seal">${icon('wax')}</span><div class="lab">Resonancia</div><div class="res" style="color:#8b826f;font-family:var(--serif);font-style:italic">Escribe y ejecuta. El Códice te devolverá lo que digas.</div></div>
        <div class="actions">
          <button class="np-btn run">${icon('runestone')}${esc(task.runLabel || 'Ejecutar')}</button>
          <button class="np-btn hintb">${icon('feather')}Pista</button>
          ${task.allowClose === false ? '' : `<button class="np-btn ghost close">${icon('returnarrow')}Cerrar</button>`}
        </div>
      </div>`;
    G.ui.add(wrap);
    const ta = box.querySelector('textarea.layer'), pre = box.querySelector('pre.layer'), gutter = box.querySelector('.gutter');
    const scroller = box.querySelector('.scroller'), out = box.querySelector('.out');
    const hlCur = box.querySelector('.linehl.cur'), hlExec = box.querySelector('.linehl.exec'), hlErr = box.querySelector('.linehl.err');
    const hintsEl = box.querySelector('.hints');
    const timerEl = box.querySelector('.timer');
    const varsEl = box.querySelector('.vars');
    ta.value = task.starter || '';
    let hintsUsed = 0, runs = 0, closed = false, errLine = 0;
    const t0 = performance.now();
    let ac = null;

    const lineH = () => parseFloat(getComputedStyle(pre).lineHeight);
    const padTop = () => parseFloat(getComputedStyle(pre).paddingTop);
    function render() {
      pre.innerHTML = highlight(ta.value);
      const n = ta.value.split('\n').length;
      gutter.innerHTML = Array.from({ length: n }, (_, i) => `<div class="${i + 1 === errLine ? 'err' : ''}">${i + 1}</div>`).join('');
      // ajustar tamaño del textarea al contenido para que el scroll sea del contenedor
      ta.style.width = Math.max(scroller.clientWidth, pre.scrollWidth) + 'px';
      ta.style.height = Math.max(scroller.clientHeight, pre.scrollHeight) + 'px';
      placeCur();
    }
    function curLine() { return ta.value.slice(0, ta.selectionStart).split('\n').length; }
    function placeCur() { hlCur.style.top = (padTop() + (curLine() - 1) * lineH()) + 'px'; }
    scroller.addEventListener('scroll', () => { gutter.scrollTop = scroller.scrollTop; });
    function setLineHl(elm, line) {
      if (!line) { elm.style.display = 'none'; return; }
      elm.style.display = ''; elm.style.top = (padTop() + (line - 1) * lineH()) + 'px';
    }
    if (varsEl) varsEl.innerHTML = Object.entries(task.vars || {}).map(([k, v]) => `$${esc(k)} = <span>${esc(formatValue(v))}</span>`).join('<br>');

    // ── edición ──
    function insert(text, selectOffset) {
      const s = ta.selectionStart, e = ta.selectionEnd;
      ta.setRangeText(text, s, e, 'end');
      if (selectOffset !== undefined) ta.selectionStart = ta.selectionEnd = s + selectOffset;
      render();
    }
    ta.addEventListener('input', () => { errLine = 0; setLineHl(hlErr, 0); render(); updateAc(); if (Math.random() < 0.6) G.audio.blip('key'); });
    ta.addEventListener('click', () => { placeCur(); closeAc(); });
    ta.addEventListener('keyup', (e) => { if (e.key.startsWith('Arrow')) placeCur(); });
    ta.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (ac && ac.items.length) {
        if (e.key === 'ArrowDown') { e.preventDefault(); ac.sel = (ac.sel + 1) % ac.items.length; drawAc(); return; }
        if (e.key === 'ArrowUp') { e.preventDefault(); ac.sel = (ac.sel - 1 + ac.items.length) % ac.items.length; drawAc(); return; }
        if (e.key === 'Tab' || (e.key === 'Enter' && !e.ctrlKey)) { e.preventDefault(); acceptAc(); return; }
        if (e.key === 'Escape') { e.preventDefault(); closeAc(); return; }
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); return; }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'h' || e.key === 'H')) { e.preventDefault(); hint(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key === '/') { e.preventDefault(); toggleComment(); return; }
      if (e.key === 'Escape') { e.preventDefault(); if (task.allowClose !== false) close(); return; }
      const s = ta.selectionStart, v = ta.value;
      if (e.key === 'Tab') {
        e.preventDefault();
        if (e.shiftKey) { // quitar sangría de la línea
          const ls = v.lastIndexOf('\n', s - 1) + 1;
          const m = /^ {1,4}/.exec(v.slice(ls));
          if (m) { ta.setRangeText('', ls, ls + m[0].length, 'preserve'); ta.selectionStart = ta.selectionEnd = Math.max(ls, s - m[0].length); render(); }
        } else {
          // expandir fragmento si la palabra anterior es una plantilla
          const before = v.slice(0, s); const wm = /(\w+)$/.exec(before);
          if (wm && SNIPPETS[wm[1]] && ta.selectionStart === ta.selectionEnd) {
            const indent = currentIndent(v, s);
            const snip = SNIPPETS[wm[1]].replace(/\n/g, '\n' + indent);
            ta.setRangeText(snip, s - wm[1].length, s, 'end');
            const caret = (s - wm[1].length) + snip.indexOf('\n' + indent + '    \n') ;
            const p = snip.indexOf('()') >= 0 && wm[1] !== 'function' ? snip.indexOf('()') + 1 : snip.indexOf('    \n') + 4;
            ta.selectionStart = ta.selectionEnd = (s - wm[1].length) + (p > 0 ? p : snip.length);
            void caret;
            render(); return;
          }
          insert('    ');
        }
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        const indent = currentIndent(v, s);
        const prevCh = v[s - 1], nextCh = v[s];
        if (prevCh === '{' && nextCh === '}') { insert('\n' + indent + '    \n' + indent, 1 + indent.length + 4); return; }
        const extra = /[{(\[]\s*$/.test(v.slice(0, s)) ? '    ' : '';
        insert('\n' + indent + extra);
        return;
      }
      if (e.key === '}' && /^\s*$/.test(lineBefore(v, s)) && currentIndent(v, s).length >= 4 && ta.selectionStart === ta.selectionEnd) {
        e.preventDefault();
        const ls = v.lastIndexOf('\n', s - 1) + 1;
        ta.setRangeText('', ls, ls + 4, 'preserve'); ta.selectionStart = ta.selectionEnd = s - 4;
        insert('}'); return;
      }
      if (PAIRS[e.key] && ta.selectionStart === ta.selectionEnd) {
        const nextCh = v[s];
        if ((e.key === '"' || e.key === "'") && nextCh === e.key) { e.preventDefault(); ta.selectionStart = ta.selectionEnd = s + 1; return; }
        if ((e.key === '"' || e.key === "'") && /\w/.test(v[s - 1] || '')) return;
        if (!nextCh || /[\s;),\]}]/.test(nextCh)) { e.preventDefault(); insert(e.key + PAIRS[e.key], 1); return; }
      }
      if ([')', ']', '}'].includes(e.key) && v[s] === e.key && ta.selectionStart === ta.selectionEnd) { e.preventDefault(); ta.selectionStart = ta.selectionEnd = s + 1; return; }
      if (e.key === 'Backspace' && ta.selectionStart === ta.selectionEnd && PAIRS[v[s - 1]] === v[s] && v[s]) { e.preventDefault(); ta.setRangeText('', s - 1, s + 1, 'end'); render(); return; }
    });
    function currentIndent(v, s) { const ls = v.lastIndexOf('\n', s - 1) + 1; return /^\s*/.exec(v.slice(ls))[0].replace(/\n.*/s, ''); }
    function lineBefore(v, s) { const ls = v.lastIndexOf('\n', s - 1) + 1; return v.slice(ls, s); }
    function toggleComment() {
      const v = ta.value, s = ta.selectionStart;
      const ls = v.lastIndexOf('\n', s - 1) + 1; let le = v.indexOf('\n', s); if (le < 0) le = v.length;
      const line = v.slice(ls, le);
      const m = /^(\s*)\/\/ ?/.exec(line);
      const nl = m ? line.replace(/^(\s*)\/\/ ?/, '$1') : line.replace(/^(\s*)/, '$1// ');
      ta.setRangeText(nl, ls, le, 'end'); render();
    }

    // ── autocompletado ──
    const acBox = el('div', 'ac'); acBox.style.display = 'none'; scroller.appendChild(acBox);
    function candidates(prefix, isVar) {
      if (isVar) {
        const vars = new Set(Object.keys(task.vars || {}));
        for (const m of ta.value.matchAll(/\$([A-Za-z_]\w*)/g)) vars.add(m[1]);
        vars.add('this');
        return [...vars].filter(v => v.startsWith(prefix) && v !== prefix).sort().map(v => ({ text: '$' + v, label: '$' + v, kind: 'variable' }));
      }
      const out = [];
      for (const [k, f] of Object.entries(task.functions || {})) if (k.startsWith(prefix.toLowerCase())) out.push({ text: k + '()', label: k + '()', kind: f.doc || 'ley del mundo', paren: true });
      for (const m of ta.value.matchAll(/function\s+(\w+)/g)) if (m[1].toLowerCase().startsWith(prefix.toLowerCase())) out.push({ text: m[1] + '()', label: m[1] + '()', kind: 'tuya', paren: true });
      for (const kw of ['echo', 'print', 'if', 'else', 'elseif', 'foreach', 'for', 'while', 'function', 'return', 'class', 'public', 'private', 'protected', 'new', 'true', 'false', 'null', 'const', 'switch', 'case', 'break', 'default', 'array', 'static', 'extends', 'match'])
        if (kw.startsWith(prefix.toLowerCase())) out.push({ text: kw, label: kw, kind: SNIPPETS[kw] ? 'Tab: plantilla' : 'palabra' });
      const common = ['count', 'strlen', 'strtoupper', 'strtolower', 'implode', 'explode', 'array_push', 'print_r', 'var_dump', 'in_array', 'array_sum', 'str_repeat', 'ucfirst', 'round', 'max', 'min', 'rand', 'is_numeric', 'array_keys', 'sort', 'usort', 'array_map', 'array_filter', 'str_contains', 'substr', 'number_format', 'sprintf'];
      for (const f of common) if (BUILTINS[f] && f.startsWith(prefix.toLowerCase())) out.push({ text: f + '()', label: f + '()', kind: 'nativa', paren: true });
      for (const m of ta.value.matchAll(/class\s+(\w+)/g)) if (m[1].startsWith(prefix)) out.push({ text: m[1], label: m[1], kind: 'clase' });
      const seen = new Set();
      return out.filter(o => o.text.toLowerCase() !== prefix.toLowerCase() && !seen.has(o.text) && seen.add(o.text)).slice(0, 8);
    }
    function updateAc() {
      const s = ta.selectionStart, before = ta.value.slice(0, s);
      if (inString(before)) return closeAc();
      const m = /(\$?)([A-Za-z_]\w*)$/.exec(before) || /(\$)()$/.exec(before);
      if (!m || (!m[1] && m[2].length < 2)) return closeAc();
      const items = candidates(m[2], !!m[1]);
      if (!items.length) return closeAc();
      ac = { items, sel: 0, start: s - m[0].length };
      drawAc();
    }
    function inString(before) { let q = null; for (let i = 0; i < before.length; i++) { const c = before[i]; if (q) { if (c === '\\') i++; else if (c === q) q = null; } else if (c === '"' || c === "'") q = c; else if (c === '/' && before[i + 1] === '/') { const nl = before.indexOf('\n', i); if (nl < 0) return true; i = nl; } } return !!q; }
    function drawAc() {
      acBox.innerHTML = ac.items.map((it, i) => `<div class="${i === ac.sel ? 'sel' : ''}">${esc(it.label)}<small>${esc(it.kind)}</small></div>`).join('');
      [...acBox.children].forEach((d, i) => d.addEventListener('mousedown', (ev) => { ev.preventDefault(); ac.sel = i; acceptAc(); }));
      const line = curLine();
      const col = ta.value.slice(0, ta.selectionStart).split('\n').pop().length;
      const cw = parseFloat(getComputedStyle(pre).fontSize) * 0.6;
      acBox.style.display = '';
      acBox.style.top = (padTop() + line * lineH()) + 'px';
      acBox.style.left = (parseFloat(getComputedStyle(pre).paddingLeft) + col * cw) + 'px';
    }
    function acceptAc() {
      const it = ac.items[ac.sel];
      ta.setRangeText(it.text, ac.start, ta.selectionStart, 'end');
      if (it.paren) ta.selectionStart = ta.selectionEnd = ta.selectionStart - 1;
      closeAc(); render();
    }
    function closeAc() { ac = null; acBox.style.display = 'none'; }

    // ── ejecución ──
    let animTimer = null;
    async function run() {
      closeAc();
      runs++;
      G.audio.blip('run');
      const code = ta.value;
      if (task.onBeforeRun) task.onBeforeRun();
      // prelude: código invisible que se ejecuta antes (p. ej. la clase base Tecnica de la Forja)
      const pl = task.prelude ? task.prelude.split('\n').length : 0;
      const result = runPHP(task.prelude ? task.prelude + '\n' + code : code, { vars: task.vars, functions: task.functions, maxSteps: task.maxSteps || 200000, seed: task.seed });
      if (pl && result.error) { result.error.line = Math.max(1, result.error.line - pl); }
      if (pl) result.trace = result.trace.filter(t => t.line > pl).map(t => ({ ...t, line: t.line - pl }));
      // Con un error de PHP el reto no se supera, pero si el puzle reconoce el fallo (un diagnóstico con nombre propio), se muestra también
      let verdict;
      if (result.error) {
        let hint = null;
        try { const v = task.check && task.check(result, code); if (v && !v.ok && v.msg && v.msg !== result.error.phpMessage && !String(v.msg).includes(result.error.phpMessage)) hint = v.msg; } catch { hint = null; }
        verdict = { ok: false, hint };
      } else verdict = task.check ? task.check(result, code) : { ok: true };
      showResult(result, verdict);
      await animateTrace(result);
      if (task.onRun) task.onRun(result, verdict);
      if (verdict.ok) succeed(code, result);
      else {
        box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
        G.audio.blip('err');
        if (task.onFail) task.onFail(result, verdict);
      }
    }
    function showResult(result, verdict) {
      const outText = result.output;
      let html = `<span class="seal">${icon('wax')}</span><div class="lab">Resonancia</div>`;
      out.classList.toggle('ok', !result.error && verdict.ok); out.classList.toggle('no', !!result.error || !verdict.ok);
      if (outText) html += `<div class="res">${esc(outText.length > 1500 ? outText.slice(0, 1500) + '…' : outText)}</div>`;
      if (outText && HTML_TAG.test(outText)) html += `<div class="htmlview"><div class="hv-lab">Así lo vería el navegador</div>${safeHtml(outText.slice(0, 4000))}</div>`;
      if (!outText && !result.error) html += `<div class="res dim">(sin salida)</div>`;
      if (result.error) {
        errLine = result.error.line;
        html += `<div class="phperr">${esc(result.error.phpMessage)}</div>`;
        const why = result.error.explanation;
        if (why) html += `<div class="why">${esc(why)}</div>`;
      }
      for (const w of result.warnings.slice(0, 2)) html += `<div class="warn">${esc(w.phpMessage)}${w.explanation ? ' — ' + esc(w.explanation) : ''}</div>`;
      if (!result.error && verdict.msg) html += `<div class="verdict ${verdict.ok ? 'ok' : 'no'}">${verdict.ok ? "◆ " : "◇ "}${esc(verdict.msg).replace(/&lt;(\/?)(code|em|i|b)&gt;/g, '<$1$2>')}</div>`;
      else if (!result.error && verdict.ok) html += `<div class="verdict ok">◆ La ley responde.</div>`;
      if (result.error && verdict.hint) html += `<div class="verdict no">◇ ${esc(verdict.hint).replace(/&lt;(\/?)(code|em|i|b)&gt;/g, '<$1$2>')}</div>`;
      out.innerHTML = html;
      render();
      setLineHl(hlErr, result.error ? result.error.line : 0);
    }
    function animateTrace(result) {
      return new Promise(res => {
        const lines = result.trace.map(t => t.line).filter((l, i, a) => i === 0 || l !== a[i - 1]).slice(0, 40);
        if (!lines.length || task.combat) { res(); return; }
        let i = 0;
        clearInterval(animTimer);
        animTimer = setInterval(() => {
          if (i >= lines.length || closed) { clearInterval(animTimer); setLineHl(hlExec, 0); res(); return; }
          setLineHl(hlExec, lines[i]);
          gutter.querySelectorAll('div').forEach((d, j) => d.classList.toggle('exec', j + 1 === lines[i]));
          i++;
        }, Math.max(30, Math.min(110, 900 / lines.length)));
      });
    }
    function succeed(code, result) {
      box.classList.add('success');
      G.audio.blip('ok');
      const time = (performance.now() - t0) / 1000;
      setTimeout(() => finish({ ok: true, code, result, time, hintsUsed, runs }), task.successDelay ?? 900);
    }
    function hint() {
      const hs = task.hints || [];
      if (hintsUsed >= hs.length) { G.audio.play('ui_deny', { vol: 0.5 }); return; }
      if (task.onHint && task.onHint(hintsUsed) === false) return;
      const h = hs[hintsUsed++];
      const levels = ['Orientación', 'El concepto', 'El problema', 'El enfoque', 'En detalle', 'La solución'];
      hintsEl.appendChild(el('div', 'hint', `<b>${levels[Math.min(hintsUsed - 1, 5)]}</b>${h}`));
      hintsEl.lastChild.scrollIntoView({ block: 'nearest' });
      G.audio.play('ui_page', { vol: 0.4 });
    }
    function close() { finish({ ok: false, closed: true, code: ta.value, hintsUsed, runs }); }
    function finish(r) {
      if (closed) return; closed = true;
      clearInterval(animTimer); cancelAnimationFrame(raf);
      wrap.remove();
      G.input.clear();
      resolve(r);
    }
    box.querySelector('.run').addEventListener('click', run);
    box.querySelector('.hintb').addEventListener('click', hint);
    box.querySelector('.close')?.addEventListener('click', close);

    // ── temporizador (ventanas de reacción) ──
    let raf = 0;
    if (task.timeLimit) {
      const limit = task.timeLimit * 1000;
      const tick = () => {
        if (closed) return;
        const left = limit - (performance.now() - t0);
        const k = Math.max(0, left / limit);
        timerEl.querySelector('i').style.transform = `scaleX(${k})`;
        timerEl.classList.toggle('low', k < 0.25);
        if (task.onTick) task.onTick(k);
        if (left <= 0) { finish({ ok: false, timeout: true, code: ta.value, hintsUsed, runs }); return; }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }

    render();
    setTimeout(() => {
      ta.focus();
      const caret = task.caret ?? (task.starter || '').indexOf('█');
      if (caret >= 0 && (task.starter || '').includes('█')) { ta.value = ta.value.replace('█', ''); render(); ta.selectionStart = ta.selectionEnd = caret; }
      else ta.selectionStart = ta.selectionEnd = ta.value.length;
      placeCur();
    }, 60);
  });
}
