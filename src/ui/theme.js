// PROJECT: NULL — Sistema visual de la interfaz.
// Tres materiales: HIERRO (HUD, combate), PIEDRA (menús), PERGAMINO (diario, mapa, códice).
// Ornamentos vectoriales generados aquí: nítidos a cualquier escala, coherentes entre pantallas.

const enc = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

// Marco de 9 cortes con esquinas de filigrana. slice = 30
function frameSVG(c1, c2, fill = 'none') {
  const corner = `
    <path d="M3 30 V3 H30" fill="none" stroke="${c1}" stroke-width="1.6"/>
    <path d="M7 30 V7 H30" fill="none" stroke="${c2}" stroke-width="0.7"/>
    <path d="M11 11 l5 -5 l5 5 l-5 5 z" fill="${c1}"/>
    <path d="M14 11 l2 -2 l2 2 l-2 2 z" fill="${fill === 'none' ? '#0b0b10' : fill}"/>
    <path d="M22 4.5 q6 0 6 6" fill="none" stroke="${c1}" stroke-width="0.8"/>
    <path d="M4.5 22 q0 6 6 6" fill="none" stroke="${c1}" stroke-width="0.8"/>
    <circle cx="27" cy="11.5" r="0.9" fill="${c1}"/><circle cx="11.5" cy="27" r="0.9" fill="${c1}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    <g>${corner}</g>
    <g transform="translate(96 0) scale(-1 1)">${corner}</g>
    <g transform="translate(0 96) scale(1 -1)">${corner}</g>
    <g transform="translate(96 96) scale(-1 -1)">${corner}</g>
    <path d="M30 3 H66 M30 93 H66 M3 30 V66 M93 30 V66" stroke="${c1}" stroke-width="1.6"/>
    <path d="M30 7 H66 M30 89 H66 M7 30 V66 M89 30 V66" stroke="${c2}" stroke-width="0.7"/>
  </svg>`;
}
// Marco ligero (líneas finas con remaches) para elementos pequeños
function thinFrameSVG(c1) {
  const corner = `<path d="M1.5 12 V1.5 H12" fill="none" stroke="${c1}" stroke-width="1.2"/><rect x="3.5" y="3.5" width="2.4" height="2.4" fill="${c1}" transform="rotate(45 4.7 4.7)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">
    <g>${corner}</g><g transform="translate(36 0) scale(-1 1)">${corner}</g>
    <g transform="translate(0 36) scale(1 -1)">${corner}</g><g transform="translate(36 36) scale(-1 -1)">${corner}</g>
    <path d="M12 1.5 H24 M12 34.5 H24 M1.5 12 V24 M34.5 12 V24" stroke="${c1}" stroke-width="0.8" opacity=".55"/></svg>`;
}
// Separador ornamental: líneas que se afinan y un rombo con punto central
function dividerSVG(c) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="14" viewBox="0 0 400 14" preserveAspectRatio="none">
    <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>
    <rect x="0" y="6.5" width="400" height="1" fill="url(#g)"/>
    <path d="M200 1 L206 7 L200 13 L194 7 Z" fill="none" stroke="${c}" stroke-width="1"/>
    <path d="M200 4.5 L202.5 7 L200 9.5 L197.5 7 Z" fill="${c}"/>
    <path d="M182 7 h8 M210 7 h8" stroke="${c}" stroke-width="1"/></svg>`;
}
// Sigilo ritual para el título: círculos concéntricos, marcas, glifos de código
export function sigilSVG(c = '#c9a45c') {
  const glyphs = ['$', ';', '{', '}', '=>', '->', '::', '//', '[', ']', '<?', '?>', '&&', '||', '!=', '=='];
  const ring = glyphs.map((g, i) => {
    const a = (i / glyphs.length) * Math.PI * 2 - Math.PI / 2;
    const x = 200 + Math.cos(a) * 158, y = 200 + Math.sin(a) * 158;
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" fill="${c}" font-family="JBMono, monospace" font-size="13" text-anchor="middle" dominant-baseline="middle" transform="rotate(${(a * 180 / Math.PI + 90).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})">${g.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</text>`;
  }).join('');
  const ticks = Array.from({ length: 72 }, (_, i) => { const a = i / 72 * Math.PI * 2; const r1 = i % 6 === 0 ? 176 : 180, r2 = 186; return `<line x1="${(200 + Math.cos(a) * r1).toFixed(1)}" y1="${(200 + Math.sin(a) * r1).toFixed(1)}" x2="${(200 + Math.cos(a) * r2).toFixed(1)}" y2="${(200 + Math.sin(a) * r2).toFixed(1)}" stroke="${c}" stroke-width="${i % 6 === 0 ? 1.4 : .6}"/>`; }).join('');
  const tri = (r, rot) => { const p = [0, 1, 2].map(k => { const a = rot + k * Math.PI * 2 / 3; return `${(200 + Math.cos(a) * r).toFixed(1)},${(200 + Math.sin(a) * r).toFixed(1)}`; }).join(' '); return `<polygon points="${p}" fill="none" stroke="${c}" stroke-width=".8"/>`; };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
    <circle cx="200" cy="200" r="192" fill="none" stroke="${c}" stroke-width="1.2"/>
    <circle cx="200" cy="200" r="172" fill="none" stroke="${c}" stroke-width=".6"/>
    <circle cx="200" cy="200" r="142" fill="none" stroke="${c}" stroke-width="1"/>
    <circle cx="200" cy="200" r="96" fill="none" stroke="${c}" stroke-width=".6" stroke-dasharray="2 6"/>
    ${ticks}${ring}${tri(142, -Math.PI / 2)}${tri(142, Math.PI / 2)}
    <circle cx="200" cy="200" r="40" fill="none" stroke="${c}" stroke-width=".8"/>
    <path d="M200 160 L240 200 L200 240 L160 200 Z" fill="none" stroke="${c}" stroke-width="1"/></svg>`;
}

// Grano (ruido) generado una vez: textura sutil de piedra y papel
function grainURL(alpha = 22, size = 128) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'); const d = x.createImageData(size, size);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.random() * alpha; }
  x.putImageData(d, 0, 0);
  return `url(${c.toDataURL()})`;
}
// Fibras de pergamino: manchas suaves y vetas
function parchURL() {
  const s = 256, c = document.createElement('canvas'); c.width = c.height = s;
  const x = c.getContext('2d');
  for (let i = 0; i < 40; i++) { const cx = Math.random() * s, cy = Math.random() * s; const g = x.createRadialGradient(cx, cy, 0, cx, cy, 20 + Math.random() * 60); g.addColorStop(0, 'rgba(120,85,40,.08)'); g.addColorStop(1, 'rgba(120,85,40,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); }
  x.strokeStyle = 'rgba(90,60,30,.06)';
  for (let i = 0; i < 120; i++) { x.beginPath(); const y = Math.random() * s; x.moveTo(0, y); x.bezierCurveTo(s / 3, y + Math.random() * 6 - 3, s * 2 / 3, y + Math.random() * 6 - 3, s, y + Math.random() * 4 - 2); x.stroke(); }
  return `url(${c.toDataURL()})`;
}

const CSS = (v) => `
@font-face { font-family: 'Alegreya'; src: url('assets/fonts/Alegreya.ttf') format('truetype'); font-weight: 400 900; font-display: block; }
@font-face { font-family: 'Alegreya'; src: url('assets/fonts/Alegreya-Italic.ttf') format('truetype'); font-weight: 400 900; font-style: italic; font-display: block; }
@font-face { font-family: 'AlegreyaSC'; src: url('assets/fonts/AlegreyaSC.ttf') format('truetype'); font-weight: 500; font-display: block; }
@font-face { font-family: 'CinzelDeco'; src: url('assets/fonts/CinzelDecorative.ttf') format('truetype'); font-weight: 700; font-display: block; }
@font-face { font-family: 'CinzelDeco'; src: url('assets/fonts/CinzelDecorative-Black.ttf') format('truetype'); font-weight: 900; font-display: block; }
:root {
  --serif: 'Alegreya', 'Palatino Linotype', Georgia, serif;
  --sc: 'AlegreyaSC', 'Alegreya', serif;
  --deco: 'CinzelDeco', 'Cinzel', serif;
  /* paleta */
  --coal: #0b0b0f; --stone-1: #1a1917; --stone-2: #26241f; --stone-3: #34312a;
  --iron-1: #121217; --iron-2: #1d1d24; --iron-3: #2c2c35;
  --ivory: #e9dfc6; --ivory-2: #cfc2a0; --ink: #2a1d12; --ink-2: #5a4128; --rubric: #8e2c1f;
  --gold: #c9a45c; --gold-hi: #f0d898; --gold-dim: #7a6236; --bronze: #8a6a3a; --silver: #a9a9b3;
  --blood: #a3332b; --blood-hi: #e0675a; --cyan: #7fd6e8; --amber: #e8b04a; --sage: #8fb38a; --null: #8f6bb8;
  --r-common: #8d8a82; --r-rare: #5e8fc4; --r-relic: #a585d6; --r-legend: #e0a83a; --r-key: #6fb8a6;
  --grain: ${v.grain}; --grain-hi: ${v.grainHi}; --parch: ${v.parch};
  --frame-gold: ${v.frameGold}; --frame-iron: ${v.frameIron}; --frame-ink: ${v.frameInk}; --thin-gold: ${v.thinGold}; --thin-ink: ${v.thinInk};
  --divider: ${v.divider}; --divider-ink: ${v.dividerInk};
  --e-out: cubic-bezier(.16,.84,.32,1); --e-snap: cubic-bezier(.7,0,.2,1); --e-back: cubic-bezier(.34,1.56,.64,1);
}
body { font-family: var(--serif); }

/* ── Materiales ── */
.np-stone { position:relative; background: var(--grain), radial-gradient(120% 90% at 50% 0%, var(--stone-3) 0%, var(--stone-1) 60%, #121110 100%);
  border: calc(var(--u)*7) solid transparent; border-image: var(--frame-gold) 30 / calc(var(--u)*10) round;
  box-shadow: 0 calc(var(--u)*4) calc(var(--u)*16) rgba(0,0,0,.75), inset 0 0 calc(var(--u)*20) rgba(0,0,0,.6); }
.np-iron { position:relative; background: var(--grain), linear-gradient(180deg, var(--iron-3) 0%, var(--iron-2) 14%, var(--iron-1) 100%);
  border: calc(var(--u)*4) solid transparent; border-image: var(--frame-iron) 30 / calc(var(--u)*7) round;
  box-shadow: 0 calc(var(--u)*2) calc(var(--u)*8) rgba(0,0,0,.7), inset 0 1px 0 rgba(255,255,255,.05); }
.np-parch { position:relative; color: var(--ink); background: var(--parch), var(--grain-hi), radial-gradient(130% 120% at 30% 20%, #efe5cb 0%, #ddcfac 55%, #bfae84 100%);
  border: calc(var(--u)*6) solid transparent; border-image: var(--frame-ink) 30 / calc(var(--u)*9) round;
  box-shadow: 0 calc(var(--u)*4) calc(var(--u)*14) rgba(0,0,0,.7), inset 0 0 calc(var(--u)*24) rgba(100,70,30,.35); }
.np-parch em { color: var(--rubric); font-style: italic; }
.np-thin { border: calc(var(--u)*2) solid transparent; border-image: var(--thin-gold) 12 / calc(var(--u)*4) round; }

/* ── Tipografía ── */
.np-h1 { font-family: var(--deco); font-weight: 700; letter-spacing: .08em; color: var(--gold-hi); text-shadow: 0 1px 0 #000, 0 0 calc(var(--u)*6) rgba(0,0,0,.8); line-height:1.05; }
.np-h2 { font-family: 'Cinzel', serif; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; color: var(--gold); }
.np-kick { font-family: var(--sc); letter-spacing: .22em; text-transform: lowercase; font-size: calc(var(--u)*4.6); color: var(--bronze); }
.np-parch .np-h1 { color: var(--ink); text-shadow: none; }
.np-parch .np-h2 { color: var(--rubric); }
.np-parch .np-kick { color: var(--ink-2); }
.np-num { font-family: 'Cinzel', serif; font-weight: 700; font-variant-numeric: tabular-nums; }
.np-div { height: calc(var(--u)*5); background: var(--divider) center / 100% 100% no-repeat; margin: calc(var(--u)*3) 0; opacity:.9; }
.np-parch .np-div { background-image: var(--divider-ink); }

/* ── Iconos ── */
.ico { width: 1em; height: 1em; fill: currentColor; display:inline-block; vertical-align: -0.14em; flex: none; }

/* ── Placas (botones) ── */
.np-btn { --c: var(--ivory-2); position:relative; display:inline-flex; align-items:center; gap: calc(var(--u)*2.4); font-family: 'Cinzel', serif; font-weight: 600; letter-spacing:.14em; text-transform: uppercase; font-size: calc(var(--u)*4.6);
  color: var(--c); background: var(--grain), linear-gradient(180deg, #2a2924, #17161a); border: 0; padding: calc(var(--u)*2.2) calc(var(--u)*6);
  clip-path: polygon(calc(var(--u)*3) 0, calc(100% - var(--u)*3) 0, 100% 50%, calc(100% - var(--u)*3) 100%, calc(var(--u)*3) 100%, 0 50%);
  box-shadow: inset 0 0 0 1px rgba(201,164,92,.35), inset 0 1px 0 rgba(255,255,255,.08); transition: color .15s, background .15s, transform .12s var(--e-out); cursor: var(--cursor-active); }
.np-btn:hover, .np-btn.sel, .np-btn:focus-visible { --c: var(--coal); background: linear-gradient(180deg, var(--gold-hi), var(--gold) 55%, var(--bronze)); outline: none; }
.np-btn:active { transform: translateY(1px) scale(.98); }
.np-btn:disabled, .np-btn.off { --c: #57524a; background: linear-gradient(180deg, #1c1b1a, #121214); box-shadow: inset 0 0 0 1px rgba(255,255,255,.06); cursor: var(--cursor); }
.np-btn .ico { font-size: 1.25em; }
.np-btn.ghost { background: transparent; box-shadow: inset 0 0 0 1px rgba(201,164,92,.25); }
.np-parch .np-btn { --c: var(--ivory); background: linear-gradient(180deg, #4a3622, #2e2114); box-shadow: inset 0 0 0 1px rgba(255,230,180,.25); }
.np-parch .np-btn:hover, .np-parch .np-btn.sel { --c: var(--ivory); background: linear-gradient(180deg, #a6402c, var(--rubric)); }

/* ── Teclas ── */
.np-key { display:inline-grid; place-items:center; min-width: calc(var(--u)*7); height: calc(var(--u)*7); padding: 0 calc(var(--u)*1.6); font-family: var(--mono); font-size: calc(var(--u)*3.8); color: var(--gold-hi);
  background: linear-gradient(180deg, #2b2a31, #141419); box-shadow: inset 0 0 0 1px rgba(201,164,92,.55), inset 0 -2px 0 rgba(0,0,0,.6); border-radius: 1px; }
.np-hints { display:flex; gap: calc(var(--u)*6); align-items:center; font-family: var(--sc); font-size: calc(var(--u)*4.4); letter-spacing:.08em; color: var(--ivory-2); }
.np-hints span { display:inline-flex; gap: calc(var(--u)*2); align-items:center; }

/* ── Barras ── */
.np-bar { position:relative; height: calc(var(--u)*4); background: linear-gradient(180deg, #08080a, #17161b); box-shadow: inset 0 0 0 1px rgba(0,0,0,.9), 0 0 0 1px rgba(201,164,92,.45);
  clip-path: polygon(calc(var(--u)*2) 0, 100% 0, calc(100% - var(--u)*2) 100%, 0 100%); }
.np-bar > .lag, .np-bar > .fill { position:absolute; inset: 1px; transform-origin: left; }
.np-bar > .lag { background: #e9dfc6; transition: transform .7s ease-in .35s; }
.np-bar > .fill { transition: transform .28s var(--e-out); }
.np-bar > .fill::after { content:''; position:absolute; inset:0; background: linear-gradient(180deg, rgba(255,255,255,.32), rgba(255,255,255,0) 45%, rgba(0,0,0,.25)); }
.np-bar > .fill::before { content:''; position:absolute; top:0; bottom:0; width: 30%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.22), transparent); animation: sheen 3.6s linear infinite; }
@keyframes sheen { from { left: -30%; } to { left: 130%; } }
.np-bar.hp > .fill { background: linear-gradient(90deg, #5e1612, var(--blood) 40%, var(--blood-hi)); }
.np-bar.fo > .fill { background: linear-gradient(90deg, #1d4f5c, #3f97ab 50%, var(--cyan)); }
.np-bar.fo > .ticks { position:absolute; inset:0; background: repeating-linear-gradient(90deg, transparent 0 calc(var(--seg) - 1px), rgba(0,0,0,.6) calc(var(--seg) - 1px) var(--seg)); pointer-events:none; }
.np-bar.boss > .fill { background: linear-gradient(90deg, #4a0f0c, #8e231d 50%, #c4463a); }
.np-bar.xp { height: calc(var(--u)*1.6); }
.np-bar.xp > .fill { background: linear-gradient(90deg, var(--bronze), var(--gold-hi)); }
.np-bar.low > .fill { animation: lowpulse .9s ease-in-out infinite; }
@keyframes lowpulse { 50% { filter: brightness(1.6); } }

/* ── Listas seleccionables ── */
.np-list { list-style:none; margin:0; padding:0; }
.np-list li { position:relative; display:flex; align-items:center; gap: calc(var(--u)*3); padding: calc(var(--u)*2) calc(var(--u)*4) calc(var(--u)*2) calc(var(--u)*8); font-family: var(--serif); font-size: calc(var(--u)*5.8); color: var(--ivory-2); cursor: var(--cursor-active); transition: color .12s, background .15s, padding .18s var(--e-out); }
.np-list li .ico { color: var(--bronze); font-size: 1.15em; }
.np-list li::before { content:''; position:absolute; left: calc(var(--u)*2.4); top:50%; width: calc(var(--u)*2.6); height: calc(var(--u)*2.6); background: var(--gold); transform: translateY(-50%) rotate(45deg) scale(0); transition: transform .16s var(--e-back); }
.np-list li.sel { color: var(--gold-hi); background: linear-gradient(90deg, rgba(201,164,92,.16), rgba(201,164,92,0) 85%); padding-left: calc(var(--u)*10); }
.np-list li.sel::before { transform: translateY(-50%) rotate(45deg) scale(1); }
.np-list li.sel .ico { color: var(--gold-hi); }
.np-list li.dim { color: #5d584f; } .np-list li.dim .ico { color: #4a463f; }
.np-list li small { margin-left:auto; font-family: var(--mono); font-size: .72em; color: var(--bronze); }
.np-parch .np-list li { color: var(--ink-2); } .np-parch .np-list li .ico { color: var(--ink-2); }
.np-parch .np-list li.sel { color: var(--rubric); background: linear-gradient(90deg, rgba(142,44,31,.12), transparent 85%); }
.np-parch .np-list li::before { background: var(--rubric); }

/* ── Tooltip / aviso ── */
.np-tip { position:absolute; z-index: 40; max-width: calc(var(--u)*130); padding: calc(var(--u)*3) calc(var(--u)*5); font-size: calc(var(--u)*4.8); color: var(--ivory); pointer-events:none; animation: tipIn .15s var(--e-out); }
@keyframes tipIn { from { opacity:0; transform: translateY(calc(var(--u)*2)); } }

/* ── Animaciones de entrada compartidas ── */
@keyframes npRise { from { opacity:0; transform: translateY(calc(var(--u)*6)); } }
@keyframes npFade { from { opacity:0; } }
@keyframes npShow { from { opacity:0; } to { opacity:1; } }
@keyframes npUnfold { from { opacity:0; transform: scaleY(.92); filter: brightness(1.6); } }
.np-rise { animation: npRise .38s var(--e-out) both; }

/* ── Resaltado de código (global) ── */
.hl-kw { color: #d58ad8; } .hl-var { color: #f0c37a; } .hl-ivar { color: #ffd99a; font-weight:600; } .hl-str { color: #9ccf8a; } .hl-num { color: #f39a6b; }
.hl-fn { color: #7fd6e8; } .hl-com { color: #6a7088; font-style: italic; } .hl-op { color: #b8aea0; } .hl-tag { color: #7a819d; } .hl-const { color: #f39a6b; } .hl-cls { color: #e9d48b; }
/* ── Ventanas de documento (créditos, pruebas) ── */
.doc-ovl { position:absolute; inset:0; z-index:30; display:grid; place-items:center; background: radial-gradient(ellipse, rgba(5,5,8,.72), rgba(5,5,8,.95)); animation: npShow .25s; }
.doc-ovl .panel { width: calc(var(--u)*330); max-height: calc(var(--u)*250); overflow:auto; padding: calc(var(--u)*8) calc(var(--u)*12); animation: npUnfold .35s var(--e-out); }
.doc-ovl .np-h1 { font-size: calc(var(--u)*13); }
.doc-ovl h3 { display:flex; gap: calc(var(--u)*3); align-items:center; font-family: 'Cinzel', serif; font-weight:700; letter-spacing:.16em; font-size: calc(var(--u)*5.2); color: var(--gold); margin: calc(var(--u)*6) 0 calc(var(--u)*2); }
.doc-ovl p { font-size: calc(var(--u)*5.4); line-height:1.5; margin: calc(var(--u)*1.5) 0; color: var(--ivory-2); }
.doc-ovl p b { color: var(--ivory); }
.doc-ovl .hint { margin-top: calc(var(--u)*6); }
.trial { display:grid; grid-template-columns: auto 1fr; gap: calc(var(--u)*6); align-items:center; padding: calc(var(--u)*5) calc(var(--u)*6); margin-top: calc(var(--u)*4); }
.trial .seal { width: calc(var(--u)*24); height: calc(var(--u)*24); display:grid; place-items:center; border-radius:50%; box-shadow: inset 0 0 0 1px var(--gold-dim); background: radial-gradient(circle, rgba(201,164,92,.18), transparent 70%); }
.trial .seal .ico { font-size: calc(var(--u)*13); color: var(--gold); }
.trial.dormant .seal .ico { color: #4f4a42; } .trial.dormant { opacity:.7; }
.trial .t { font-family: 'Cinzel', serif; font-weight:700; letter-spacing:.1em; font-size: calc(var(--u)*6.4); color: var(--gold-hi); }
.trial .s { font-family: var(--sc); letter-spacing:.16em; font-size: calc(var(--u)*4.2); color: var(--bronze); }
.trial p { margin: calc(var(--u)*1.5) 0 0 !important; }
/* ── Avisos ── */
.toast-area { top: calc(var(--u)*30) !important; right: calc(var(--u)*8) !important; gap: calc(var(--u)*2.5) !important; }
.toast2 { display:flex; align-items:center; gap: calc(var(--u)*3.5); min-width: calc(var(--u)*110); max-width: calc(var(--u)*170); padding: calc(var(--u)*2.4) calc(var(--u)*6) calc(var(--u)*2.4) calc(var(--u)*3);
  background: var(--grain), linear-gradient(90deg, rgba(18,17,21,.2), rgba(18,17,21,.95) 22%); box-shadow: inset -2px 0 0 var(--gold), inset 0 1px 0 rgba(201,164,92,.25), inset 0 -1px 0 rgba(201,164,92,.25);
  animation: toastIn2 .4s var(--e-out), toastOut2 .5s ease-in forwards; animation-delay: 0s, var(--life, 3.2s); }
.toast2 .gem { position:relative; width: calc(var(--u)*13); height: calc(var(--u)*13); flex:none; display:grid; place-items:center; }
.toast2 .gem::before { content:''; position:absolute; inset: calc(var(--u)*1.8); transform: rotate(45deg); background: linear-gradient(135deg, #2f2a1f, #121114); box-shadow: inset 0 0 0 1px var(--gold); }
.toast2 .gem .ico { position:relative; font-size: calc(var(--u)*7); color: var(--gold-hi); }
.toast2 .k { display:block; font-family: var(--sc); letter-spacing:.2em; font-size: calc(var(--u)*3.8); color: var(--gold); }
.toast2 .v { display:block; font-size: calc(var(--u)*5.4); color: var(--ivory); line-height:1.25; }
.toast2.cyan { box-shadow: inset -2px 0 0 var(--cyan), inset 0 1px 0 rgba(127,214,232,.25), inset 0 -1px 0 rgba(127,214,232,.25); }
.toast2.cyan .gem::before { box-shadow: inset 0 0 0 1px var(--cyan); } .toast2.cyan .gem .ico, .toast2.cyan .k { color: var(--cyan); }
@keyframes toastIn2 { from { opacity:0; transform: translateX(calc(var(--u)*14)); } }
@keyframes toastOut2 { to { opacity:0; transform: translateX(calc(var(--u)*8)); } }
/* ── Título de zona ── */
.area2 { position:absolute; left:0; right:0; top: 30%; text-align:center; pointer-events:none; animation: areaLife 4.6s var(--e-out) forwards; }
.area2 .k { font-family: var(--sc); letter-spacing:.3em; font-size: calc(var(--u)*4.4); color: var(--bronze); }
.area2 .name { font-family: var(--deco); font-weight:700; font-size: calc(var(--u)*18); color: var(--ivory); letter-spacing:.05em; text-shadow: 0 1px 0 #000, 0 0 calc(var(--u)*10) rgba(0,0,0,.9); animation: areaName 4.6s var(--e-out) forwards; }
.area2 .np-div { width: calc(var(--u)*170); margin: calc(var(--u)*2) auto; }
.area2 .sub { font-style: italic; font-size: calc(var(--u)*7); color: var(--gold); text-shadow: 0 0 calc(var(--u)*5) #000; }
@keyframes areaLife { 0% { opacity:0; } 14% { opacity:1; } 78% { opacity:1; } 100% { opacity:0; } }
@keyframes areaName { from { letter-spacing: .3em; filter: blur(calc(var(--u)*2)); } 25% { letter-spacing: .05em; filter: none; } }
/* ── Indicación de interacción ── */
.prompt { font-family: var(--sc) !important; letter-spacing: .12em !important; font-size: calc(var(--u)*5) !important; color: var(--ivory) !important; padding: calc(var(--u)*1.2) calc(var(--u)*4) calc(var(--u)*1.2) calc(var(--u)*1.5);
  background: linear-gradient(90deg, rgba(10,10,13,.92), rgba(10,10,13,.6)); box-shadow: inset 0 0 0 1px rgba(201,164,92,.3); }
.prompt .key { border: 0 !important; background: linear-gradient(180deg, #2b2a31, #141419) !important; box-shadow: inset 0 0 0 1px var(--gold); }

`;

let installed = false;
export function installTheme() {
  if (installed) return; installed = true;
  const v = {
    grain: grainURL(26), grainHi: grainURL(34), parch: parchURL(),
    frameGold: enc(frameSVG('#c9a45c', '#7a6236')), frameIron: enc(frameSVG('#8a6a3a', '#4a4236')), frameInk: enc(frameSVG('#5a4128', '#8a6a48', '#d9ccaa')),
    thinGold: enc(thinFrameSVG('#c9a45c')), thinInk: enc(thinFrameSVG('#5a4128')),
    divider: enc(dividerSVG('#c9a45c')), dividerInk: enc(dividerSVG('#6a4a2a')),
  };
  const s = document.createElement('style'); s.id = 'np-theme'; s.textContent = CSS(v);
  document.head.appendChild(s);
}
export const svgURL = enc;
