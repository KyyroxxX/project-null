// Ajustes: categorías, raíles grabados con engaste, conmutadores de sello. Se usa en el título y dentro del Folio.
import { el, esc } from './dom.js';
import { icon } from './icons.js';
import { DIFFICULTIES } from '../world/difficulty.js';
import { ACTIONS, CONTEXTS, RESERVED, resolveBindings, conflicts, assign, clearSlot, keyLabel } from '../engine/bindings.js';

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
.srow.kb { grid-template-columns: 1fr auto; }
.kslot { display:inline-block; min-width: calc(var(--u)*30); text-align:center; padding: calc(var(--u)*1.4) calc(var(--u)*3); font-family: var(--sc); font-size: calc(var(--u)*4.4); letter-spacing:.06em; color: var(--ivory-2); box-shadow: inset 0 0 0 1px rgba(201,164,92,.3); background: rgba(0,0,0,.35); transition: box-shadow .15s, background .15s; }
.kslot + .kslot { margin-left: calc(var(--u)*2); }
.srow.sel .kslot.on { box-shadow: inset 0 0 0 1px var(--gold-hi), 0 0 calc(var(--u)*3) rgba(240,216,152,.35); color: var(--gold-hi); }
.kslot.cap { background: rgba(127,214,232,.12); color: var(--cyan); box-shadow: inset 0 0 0 1px var(--cyan); animation: breathe 1.2s infinite; }
.kslot.bad { color: #ff8a7a; box-shadow: inset 0 0 0 1px #c0463f; }
.kb-warn { color: #ff8a7a; font-size: calc(var(--u)*4.4); font-style: italic; padding: 0 calc(var(--u)*4); }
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
    { k: 'tips', label: 'Consejos', type: 'bool', note: 'Explicaciones breves la primera vez que aparece cada sistema. Siempre se pueden releer en el Códice' },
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

// Teclas fijas (las de cualquier menú y las del editor de código)
const KEYS = [
  [['W', 'S', '↑', '↓'], 'Moverse por los menús'], [['Enter', 'Espacio'], 'Confirmar'], [['Esc'], 'Volver · cerrar'], [['Q', 'E'], 'Cambiar de sección en el Folio'],
  [['Ctrl', '⏎'], 'Ejecutar código en el Grimorio'], [['Ctrl', 'H'], 'Pedir una pista'], [['Tab'], 'Sangría o plantilla (if, foreach, function…) en el Grimorio'],
];

/** Monta los ajustes en `host`. Devuelve { key(e) } para la navegación. */
export function mountSettings(G, host) {
  css();
  const s = G.settings;
  let cat = 0, sel = 0, focus = 'rows', slot = 0, capturing = false, capOff = null;
  const custom = () => s.keys || {};
  const commit = (next, msg) => { s.keys = next; G.saveSettings(); G.applyBindings(); if (msg) G.ui.toast('Controles', msg); };
  host.innerHTML = `<div class="set"><div class="cats"><ul class="np-list"></ul></div><div class="rows"></div></div>`;
  const catsEl = host.querySelector('.cats ul'), rowsEl = host.querySelector('.rows');
  const get = (k) => k.split('.').reduce((o, p) => o[p], s);
  const set = (k, v) => { const ps = k.split('.'); const last = ps.pop(); ps.reduce((o, p) => o[p], s)[last] = v; };
  const rows = () => rowsFor(CATS[cat].id, s).filter(r => !r.grp);
  function render() {
    catsEl.innerHTML = CATS.map((c, i) => `<li class="${i === cat ? 'sel' : ''}" data-i="${i}">${icon(c.icon)}${c.name}</li>`).join('');
    catsEl.querySelectorAll('li').forEach(li => li.addEventListener('click', () => { cat = +li.dataset.i; sel = 0; G.audio.play('ui_move', { vol: 0.4 }); render(); }));
    if (CATS[cat].id === 'keys') { renderKeys(); return; }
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
      rw.addEventListener('mouseenter', () => { sel = +rw.dataset.i; rowsEl.querySelectorAll('.srow').forEach(x => x.classList.toggle('sel', +x.dataset.i === sel)); });
      rw.addEventListener('click', (e) => { sel = +rw.dataset.i; const b = rw.querySelector('.ctl').getBoundingClientRect(); adjust(e.clientX > b.left + b.width / 2 ? 1 : -1); });
    });
    rowsEl.querySelectorAll('.chooser .flip').forEach(x => x.style.transform = 'scaleX(-1)');
  }
  // ── Controles: reasignar teclas ──
  function renderKeys() {
    const binds = resolveBindings(custom()), cf = conflicts(binds);
    let html = '', last = null;
    ACTIONS.forEach((a, i) => {
      if (a.ctx !== last) { html += `<div class="grp">${esc(CONTEXTS[a.ctx])}</div>`; last = a.ctx; }
      const ks = [0, 1].map(j => {
        const c = binds[a.id][j], cap = capturing && sel === i && slot === j;
        const bad = c && cf.some(x => x.code === c && (x.a === a.id || x.b === a.id));
        return `<span class="kslot ${sel === i && slot === j ? 'on' : ''} ${cap ? 'cap' : ''} ${bad ? 'bad' : ''}" data-s="${j}">${cap ? 'Pulsa una tecla…' : esc(c ? keyLabel(c) : '—')}</span>`;
      }).join('');
      html += `<div class="srow kb ${sel === i ? 'sel' : ''}" data-i="${i}"><div class="l">${esc(a.label)}${a.note ? `<small>${esc(a.note)}</small>` : ''}</div><div class="ctl">${ks}</div></div>`;
    });
    if (cf.length) html += `<div class="kb-warn">Conflicto: ${cf.map(x => `${esc(keyLabel(x.code))} está en «${esc(ACTIONS.find(a => a.id === x.a).label)}» y «${esc(ACTIONS.find(a => a.id === x.b).label)}»`).join(' · ')}</div>`;
    html += `<div class="srow kb ${sel === ACTIONS.length ? 'sel' : ''}" data-i="${ACTIONS.length}"><div class="l">Restaurar los controles por defecto<small>WASD, E, F, I, C, K, M, J, Esc… y el ratón</small></div><div class="ctl"><span class="kslot ${sel === ACTIONS.length ? 'on' : ''}">Restaurar</span></div></div>`;
    html += `<div class="grp">Fijas</div><div class="keys-tbl">${KEYS.map(([ks, d]) => `<div class="ks">${ks.map(k => `<span class="np-key">${k}</span>`).join('')}</div><div>${esc(d)}</div>`).join('')}</div>`;
    html += `<div class="l" style="padding:calc(var(--u)*2) calc(var(--u)*4);color:#8f8672;font-style:italic;font-size:calc(var(--u)*4.4)">Elige con ↑↓ y ←→ (primera o segunda tecla) y pulsa Enter para cambiarla; Supr la borra. También vale hacer clic en una tecla. Un clic izquierdo o derecho también se puede asignar.</div>`;
    rowsEl.innerHTML = html;
    rowsEl.querySelectorAll('.srow.kb').forEach(rw => {
      // pasar el ratón solo mueve el resalte: redibujar la lista cambiaría el elemento bajo el cursor y se perdería el clic
      rw.addEventListener('mouseenter', () => { if (capturing || sel === +rw.dataset.i) return; sel = +rw.dataset.i; rowsEl.querySelectorAll('.srow.kb').forEach(x => { const on = +x.dataset.i === sel; x.classList.toggle('sel', on); x.querySelectorAll('.kslot').forEach(k => k.classList.toggle('on', on && (k.dataset.s === undefined || +k.dataset.s === slot))); }); });
      rw.addEventListener('click', (e) => {
        if (capturing) return;
        sel = +rw.dataset.i;
        const k = e.target.closest('.kslot'); if (k && k.dataset.s) slot = +k.dataset.s;
        if (sel === ACTIONS.length) return restore();
        startCapture();
      });
    });
    rowsEl.querySelector('.srow.kb.sel')?.scrollIntoView({ block: 'nearest' });
  }
  function restore() { commit({}, 'Controles por defecto restaurados'); G.audio.play('ui_ok', { vol: 0.5 }); renderKeys(); }
  function startCapture() {
    capturing = true; G.audio.play('ui_open', { vol: 0.4 }); renderKeys();
    const finish = (code) => {
      capOff && capOff(); capOff = null; capturing = false;
      if (code && !RESERVED.includes(code)) {
        const a = ACTIONS[sel];
        const { custom: next, swapped } = assign(custom(), a.id, slot, code);
        commit(next, swapped ? `${keyLabel(code)} pasa a «${a.label}»; «${ACTIONS.find(x => x.id === swapped.with).label}» ${swapped.gave ? 'se queda con ' + keyLabel(swapped.gave) : 'pierde esa tecla'}` : null);
        G.audio.play('ui_ok', { vol: 0.5 });
      } else G.audio.play('ui_back', { vol: 0.4 });
      renderKeys();
    };
    const onKey = (e) => { e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; finish(e.code === 'Escape' ? null : e.code); };
    const onMouse = (e) => { if (e.button !== 0 && e.button !== 2) return; e.preventDefault(); e.stopImmediatePropagation(); finish('Mouse' + e.button); };
    const noMenu = (e) => e.preventDefault();
    // se registra ya: el clic que abrió la captura ya terminó (click llega tras mouseup) y la tecla Enter ya pasó por la fase de captura
    addEventListener('keydown', onKey, true); addEventListener('mousedown', onMouse, true); addEventListener('contextmenu', noMenu, true);
    capOff = () => { removeEventListener('keydown', onKey, true); removeEventListener('mousedown', onMouse, true); setTimeout(() => removeEventListener('contextmenu', noMenu, true), 300); };
  }
  function keysNav(e) {
    if (capturing) return true;
    const n = ACTIONS.length + 1;
    if (e.code === 'ArrowUp' || e.code === 'KeyW') { sel = (sel - 1 + n) % n; G.audio.play('ui_move', { vol: 0.35 }); renderKeys(); return true; }
    if (e.code === 'ArrowDown' || e.code === 'KeyS') { sel = (sel + 1) % n; G.audio.play('ui_move', { vol: 0.35 }); renderKeys(); return true; }
    if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'ArrowRight' || e.code === 'KeyD') { slot = slot ? 0 : 1; G.audio.play('ui_move', { vol: 0.35 }); renderKeys(); return true; }
    if (e.code === 'Enter' || e.code === 'Space') { if (sel === ACTIONS.length) restore(); else startCapture(); return true; }
    if (e.code === 'Delete') { if (sel < ACTIONS.length) { commit(clearSlot(custom(), ACTIONS[sel].id, slot)); G.audio.play('ui_back', { vol: 0.4 }); renderKeys(); } return true; }
    return false;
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
      if (CATS[cat].id === 'keys' && !e.code.startsWith('Page') && !e.code.startsWith('Bracket') && keysNav(e)) return true;
      const n = rows().length;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { if (n) { sel = (sel - 1 + n) % n; G.audio.play('ui_move', { vol: 0.35 }); render(); } return true; }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { if (n) { sel = (sel + 1) % n; G.audio.play('ui_move', { vol: 0.35 }); render(); } return true; }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { adjust(-1); return true; }
      if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Enter' || e.code === 'Space') { adjust(1); return true; }
      if (e.code === 'PageDown' || e.code === 'BracketRight') { cat = (cat + 1) % CATS.length; sel = 0; render(); return true; }
      if (e.code === 'PageUp' || e.code === 'BracketLeft') { cat = (cat - 1 + CATS.length) % CATS.length; sel = 0; render(); return true; }
      return false;
    },
    capturing: () => capturing,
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
