// Ajustes: categorías, raíles grabados con engaste, conmutadores de sello. Se usa en el título y dentro del Folio.
import { el, esc } from './dom.js';
import { icon } from './icons.js';
import { DIFFICULTIES } from '../world/difficulty.js';

const CSS = `
.set { display:grid; grid-template-columns: calc(var(--u)*86) 1fr; gap: calc(var(--u)*8); height:100%; min-height:0; }
.set .cats { display:flex; flex-direction:column; gap: calc(var(--u)*1); }
.set .rows { overflow:auto; padding-right: calc(var(--u)*4); min-height:0; }
.set .grp { font-family: var(--sc); letter-spacing:.24em; font-size: calc(var(--u)*4.6); color: var(--bronze); margin: calc(var(--u)*2) 0 calc(var(--u)*1); }
.srow { display:grid; grid-template-columns: 1fr calc(var(--u)*120); align-items:center; gap: calc(var(--u)*6); padding: calc(var(--u)*3) calc(var(--u)*4); border-bottom: 1px solid rgba(201,164,92,.09); cursor: var(--cursor-active); transition: background .15s; }
.srow.sel { background: linear-gradient(90deg, rgba(201,164,92,.14), transparent); box-shadow: inset 2px 0 0 var(--gold); }
.srow .l { font-family: 'Cinzel', serif; font-weight:600; letter-spacing:.1em; font-size: calc(var(--u)*5.2); color: var(--ivory); }
.srow .l small { display:block; font-family: var(--serif); letter-spacing:0; font-weight:400; font-style: italic; font-size: calc(var(--u)*4.6); color: #8f8672; margin-top: calc(var(--u)*.6); line-height:1.3; }
.srow .ctl { display:flex; align-items:center; gap: calc(var(--u)*3); justify-content:flex-end; }
.rail { position:relative; flex:1; height: calc(var(--u)*2.4); background: linear-gradient(180deg, #050506, #1b1a1e); box-shadow: inset 0 0 0 1px rgba(0,0,0,.9), 0 1px 0 rgba(255,255,255,.05); }
.rail i { position:absolute; left:0; top:0; bottom:0; background: linear-gradient(90deg, var(--bronze), var(--gold-hi)); }
.rail b { position:absolute; top:50%; width: calc(var(--u)*5); height: calc(var(--u)*5); transform: translate(-50%,-50%) rotate(45deg); background: radial-gradient(circle at 35% 35%, #fff3cf, var(--gold) 55%, #6e5530); box-shadow: 0 0 0 1px #000, 0 0 calc(var(--u)*3) rgba(240,216,152,.5); }
.srow .val { min-width: calc(var(--u)*20); text-align:right; font-family: 'Cinzel', serif; font-weight:700; font-size: calc(var(--u)*4.6); color: var(--gold-hi); }
.seal { display:inline-flex; gap: calc(var(--u)*1); }
.seal span { padding: calc(var(--u)*1) calc(var(--u)*3.4); font-family: var(--sc); font-size: calc(var(--u)*4.2); letter-spacing:.1em; color: #6f685c; box-shadow: inset 0 0 0 1px rgba(201,164,92,.25); }
.seal span.on { color: var(--coal); background: linear-gradient(180deg, var(--gold-hi), var(--gold)); box-shadow: none; }
.chooser { display:inline-flex; align-items:center; gap: calc(var(--u)*3); font-family: 'Cinzel', serif; font-weight:600; font-size: calc(var(--u)*4.8); color: var(--gold-hi); letter-spacing:.08em; }
.chooser .ico { font-size: calc(var(--u)*4); color: var(--bronze); }
.keys-tbl { display:grid; grid-template-columns: auto 1fr; gap: calc(var(--u)*2.4) calc(var(--u)*6); align-items:center; font-size: calc(var(--u)*5.2); color: var(--ivory-2); padding: calc(var(--u)*2) calc(var(--u)*4); }
.keys-tbl .ks { display:flex; gap: calc(var(--u)*1.5); justify-content:flex-end; }
.set-ovl { position:absolute; inset:0; z-index: 30; display:grid; place-items:center; background: radial-gradient(ellipse, rgba(5,5,8,.7), rgba(5,5,8,.94)); animation: npShow .25s; }
.set-ovl .panel { width: calc(var(--u)*380); height: calc(var(--u)*232); display:grid; grid-template-rows: auto 1fr auto; padding: calc(var(--u)*6) calc(var(--u)*10); animation: npUnfold .35s var(--e-out); }
.set-ovl .hd { display:flex; align-items:baseline; gap: calc(var(--u)*6); }
.set-ovl .hd .np-h1 { font-size: calc(var(--u)*13); }
.set-ovl .ft { display:flex; justify-content:flex-end; margin-top: calc(var(--u)*3); }
`;
let cssDone = false;
function css() { if (cssDone) return; cssDone = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }

const CATS = [
  { id: 'audio', name: 'Audio', icon: 'sound' },
  { id: 'access', name: 'Accesibilidad', icon: 'eye' },
  { id: 'game', name: 'Juego', icon: 'scales' },
  { id: 'keys', name: 'Controles', icon: 'keyboard' },
];

function rowsFor(cat, s) {
  const diffKeys = Object.keys(DIFFICULTIES);
  if (cat === 'audio') return [
    { grp: 'Volumen' },
    { k: 'master', label: 'General', type: 'vol' }, { k: 'music', label: 'Música', type: 'vol', note: 'Bandas sonoras de las regiones y los jefes' }, { k: 'sfx', label: 'Efectos', type: 'vol', note: 'Golpes, hechizos, interfaz y ejecución de código' },
  ];
  if (cat === 'access') return [
    { grp: 'Lectura' },
    { k: 'textSpeed', label: 'Velocidad del texto', type: 'num', min: 0.5, max: 3, step: 0.25, fmt: v => '×' + v, note: 'Lo rápido que se escriben los diálogos' },
    { grp: 'Movimiento' },
    { k: 'reduceFx', label: 'Reducir sacudidas y destellos', type: 'bool', note: 'Atenúa la cámara, los destellos y las vibraciones' },
  ];
  if (cat === 'game') return [
    { grp: 'Grimorio' },
    { k: 'fromScratch', label: 'Escribir desde cero', type: 'bool', note: 'El editor empieza vacío y escribes todo tú. Si lo desactivas, trae una plantilla con huecos' },
    { grp: 'Senda de dificultad' },
    { k: 'difficulty', label: 'Senda', type: 'enum', opts: diffKeys, fmt: v => DIFFICULTIES[v].name, note: DIFFICULTIES[s.difficulty].desc },
    ...(s.difficulty === 'personalizado' ? [
      { grp: 'Leyes personalizadas' },
      { k: 'custom.time', label: 'Tiempo de reacción', type: 'num', min: 0.5, max: 2.5, step: 0.1, fmt: v => '×' + v.toFixed(1), note: 'Duración de las ventanas de código en combate' },
      { k: 'custom.damage', label: 'Daño recibido', type: 'num', min: 0.25, max: 2, step: 0.25, fmt: v => '×' + v },
      { k: 'custom.hints', label: 'Pistas', type: 'num', min: 0, max: 2, step: 1, fmt: v => ['Ninguna gratis', 'Normales', 'Generosas'][v] },
      { k: 'custom.penalty', label: 'Castigo por error', type: 'num', min: 0, max: 2, step: 0.5, fmt: v => '×' + v },
    ] : []),
  ];
  return [];
}

const KEYS = [
  [['←', '→'], 'Moverse (también A / D)'], [['E'], 'Interactuar · hablar · leer'], [['J'], 'Atacar en el mapa (golpe de iniciativa)'], [['R'], 'Beber un tónico'],
  [['Tab'], 'Abrir el Folio'], [['Q', 'E'], 'Cambiar de sección en el Folio'], [['Espacio'], 'Esquivar · golpe preciso en combate'], [['Enter'], 'Confirmar'], [['Esc'], 'Volver'],
  [['Ctrl', '⏎'], 'Ejecutar código en el Grimorio'], [['Ctrl', 'H'], 'Pedir una pista'], [['Tab'], 'Sangría o plantilla (if, foreach, function…) en el Grimorio'],
];

/** Monta los ajustes en `host`. Devuelve { key(e) } para la navegación. */
export function mountSettings(G, host) {
  css();
  const s = G.settings;
  let cat = 0, sel = 0, focus = 'rows';
  host.innerHTML = `<div class="set"><div class="cats"><ul class="np-list"></ul></div><div class="rows"></div></div>`;
  const catsEl = host.querySelector('.cats ul'), rowsEl = host.querySelector('.rows');
  const get = (k) => k.split('.').reduce((o, p) => o[p], s);
  const set = (k, v) => { const ps = k.split('.'); const last = ps.pop(); ps.reduce((o, p) => o[p], s)[last] = v; };
  const rows = () => rowsFor(CATS[cat].id, s).filter(r => !r.grp);
  function render() {
    catsEl.innerHTML = CATS.map((c, i) => `<li class="${i === cat ? 'sel' : ''}" data-i="${i}">${icon(c.icon)}${c.name}</li>`).join('');
    catsEl.querySelectorAll('li').forEach(li => li.addEventListener('click', () => { cat = +li.dataset.i; sel = 0; G.audio.play('ui_move', { vol: 0.4 }); render(); }));
    if (CATS[cat].id === 'keys') {
      rowsEl.innerHTML = `<div class="grp">Teclado</div><div class="keys-tbl">${KEYS.map(([ks, d]) => `<div class="ks">${ks.map(k => `<span class="np-key">${k}</span>`).join('')}</div><div>${esc(d)}</div>`).join('')}</div>`;
      return;
    }
    let i = 0;
    rowsEl.innerHTML = rowsFor(CATS[cat].id, s).map(r => {
      if (r.grp) return `<div class="grp">${esc(r.grp)}</div>`;
      const v = get(r.k), idx = i++;
      let ctl;
      if (r.type === 'vol') ctl = `<div class="rail"><i style="width:${v * 100}%"></i><b style="left:${v * 100}%"></b></div><span class="val">${Math.round(v * 100)}</span>`;
      else if (r.type === 'bool') ctl = `<div class="seal"><span class="${!v ? 'on' : ''}">No</span><span class="${v ? 'on' : ''}">Sí</span></div>`;
      else if (r.type === 'num' && r.max - r.min <= 3 && r.step >= 0.25 && r.type !== 'enum') ctl = `<div class="rail"><i style="width:${(v - r.min) / (r.max - r.min) * 100}%"></i><b style="left:${(v - r.min) / (r.max - r.min) * 100}%"></b></div><span class="val">${esc(r.fmt(v))}</span>`;
      else ctl = `<span class="chooser">${icon('returnarrow')}<span>${esc(r.fmt(v))}</span>${icon('returnarrow', 'flip')}</span>`;
      return `<div class="srow ${idx === sel && focus === 'rows' ? 'sel' : ''}" data-i="${idx}"><div class="l">${esc(r.label)}${r.note ? `<small>${esc(r.note)}</small>` : ''}</div><div class="ctl">${ctl}</div></div>`;
    }).join('');
    rowsEl.querySelectorAll('.srow').forEach(rw => {
      rw.addEventListener('mouseenter', () => { sel = +rw.dataset.i; render(); });
      rw.addEventListener('click', (e) => { sel = +rw.dataset.i; const b = rw.querySelector('.ctl').getBoundingClientRect(); adjust(e.clientX > b.left + b.width / 2 ? 1 : -1); });
    });
    rowsEl.querySelectorAll('.chooser .flip').forEach(x => x.style.transform = 'scaleX(-1)');
  }
  function adjust(d) {
    const r = rows()[sel]; if (!r) return;
    let v = get(r.k);
    if (r.type === 'vol') v = Math.round(Math.min(1, Math.max(0, v + d * 0.05)) * 100) / 100;
    else if (r.type === 'bool') v = !v;
    else if (r.type === 'enum') { const i = r.opts.indexOf(v); v = r.opts[(i + d + r.opts.length) % r.opts.length]; }
    else v = Math.round(Math.min(r.max, Math.max(r.min, v + d * r.step)) * 100) / 100;
    set(r.k, v);
    G.audio.applyVolumes(); G.audio.play('ui_move', { vol: 0.5 }); G.saveSettings();
    render();
  }
  render();
  return {
    key(e) {
      const n = rows().length;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { if (n) { sel = (sel - 1 + n) % n; G.audio.play('ui_move', { vol: 0.35 }); render(); } return true; }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { if (n) { sel = (sel + 1) % n; G.audio.play('ui_move', { vol: 0.35 }); render(); } return true; }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { adjust(-1); return true; }
      if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Enter' || e.code === 'Space') { adjust(1); return true; }
      if (e.code === 'PageDown' || e.code === 'BracketRight') { cat = (cat + 1) % CATS.length; sel = 0; render(); return true; }
      if (e.code === 'PageUp' || e.code === 'BracketLeft') { cat = (cat - 1 + CATS.length) % CATS.length; sel = 0; render(); return true; }
      return false;
    },
    nextCat(d) { cat = (cat + d + CATS.length) % CATS.length; sel = 0; G.audio.play('ui_page', { vol: 0.3 }); render(); },
  };
}

// Ventana independiente (desde el título)
export function openSettings(G, onClose) {
  css();
  const ov = el('div', 'set-ovl');
  ov.innerHTML = `<div class="panel np-stone"><div class="hd"><div class="np-h1">Ajustes</div><div class="np-kick">el Códice se adapta a quien lo lee</div></div><div class="host" style="min-height:0;margin-top:calc(var(--u)*4)"></div>
    <div class="ft np-hints"><span><span class="np-key">↑↓</span> Elegir</span><span><span class="np-key">←→</span> Ajustar</span><span><span class="np-key">[ ]</span> Categoría</span><span><span class="np-key">Esc</span> Volver</span></div></div>`;
  G.ui.add(ov);
  const ctl = mountSettings(G, ov.querySelector('.host'));
  const off = G.input.onKey((e) => {
    if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyX') return close();
    if (e.code === 'KeyQ') return ctl.nextCat(-1);
    if (e.code === 'KeyE' || e.code === 'Tab') { e.preventDefault?.(); return ctl.nextCat(1); }
    ctl.key(e);
  });
  function close() { off(); ov.remove(); G.audio.play('ui_back', { vol: 0.5 }); G.input.clear(); onClose && onClose(); }
}
export function injectOverlayCss() { css(); }
