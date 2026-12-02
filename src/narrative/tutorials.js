// Consejos contextuales: cada sistema se explica la primera vez que el jugador lo necesita, nunca antes.
// No bloquean: aparecen a un lado, se cierran solos o con un clic, y quedan en el Códice → Consejos para releerlos.
// Las teclas se leen de los controles actuales (si el jugador las cambia, los consejos cambian con ellas).
import { el } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { keysHtml } from '../engine/bindings.js';

const K = (G, a) => keysHtml(G.input.binds, a);

export const TUTORIALS = [
  { id: 'mover', title: 'Moverse y mirar', icon: 'footprint', body: (G) => `${K(G, 'left')} ${K(G, 'right')} para caminar; ${K(G, 'sprint')} para correr y ${K(G, 'dash')} para un impulso. ${K(G, 'interact')} habla, lee y abre lo que tengas al lado: verás la tecla encima cuando algo se pueda usar.` },
  { id: 'impulso', title: 'Correr e impulso', icon: 'footprint', body: (G) => `Mantén ${K(G, 'sprint')} para correr. ${K(G, 'dash')} da un impulso corto: atraviesa a un enemigo sin que empiece el combate. Úsalo para escapar… o para colocarte a su espalda y golpear primero.` },
  { id: 'iniciativa', title: 'Golpear primero', icon: 'sword', body: (G) => `Los enemigos se ven antes de luchar. Si les golpeas con ${K(G, 'attack')} antes de que te toquen, el combate empieza con ventaja. Si te alcanzan por la espalda, la ventaja es suya.` },
  { id: 'combate', title: 'La Liturgia: atacar', icon: 'sword', body: (G) => `Atacar abre una cadena: cuando el rombo se cierre, ${K(G, 'light')} golpe ligero o ${K(G, 'heavy')} pesado. Algunas secuencias son remates. Golpear en el momento exacto es crítico.` },
  { id: 'defensa', title: 'La Liturgia: defenderse', icon: 'shield', body: (G) => `Cuando te ataquen, ${K(G, 'dodge')} esquiva y ${K(G, 'parry')} para, justo cuando el rombo se cierra. Rombo rojo: solo esquivar. Azul: solo parar. Una defensa perfecta te da un contraataque.` },
  { id: 'sello', title: 'El Sello', icon: 'padlock', body: () => 'Las criaturas de NULL llegan selladas: el acero y lo que no escribes apenas les hace daño. Elige <b>Descifrar</b> y resuelve el reto en PHP para romper el sello. Lo que escribes (técnicas a mano, Escribir, leyes de la Forja) golpea con toda su fuerza aunque esté sellado. Los comunes comparten un sello; élites y jefes se vuelven a sellar.' },
  { id: 'codigo', title: 'Ventanas de código', icon: 'spellbook', body: () => 'Algunos ataques se detienen con PHP. Escribe, ejecuta con <span class="np-key">Ctrl</span><span class="np-key">⏎</span> y el Códice te responde. Si te atascas, <span class="np-key">Ctrl</span><span class="np-key">H</span> da una pista; la última pista es la solución. Resolverlo rápido es una esquiva perfecta.' },
  { id: 'recursos', title: 'Vida, foco y tónicos', icon: 'heart', body: (G) => `La vida no vuelve sola. ${K(G, 'potion')} bebe un tónico y ${K(G, 'ether')} tinta viva (foco, para las técnicas). Los faroles lo restauran todo.` },
  { id: 'farol', title: 'Faroles del Índice', icon: 'lantern', body: () => 'Pasar junto a un farol lo enciende: si caes, despiertas ahí. Descansar guarda la partida y lo cura todo, pero los enemigos comunes vuelven. Si mueres, tus ecos se quedan donde caíste: vuelve a por ellos.' },
  { id: 'equipo', title: 'Equipo', icon: 'gauntlet', body: (G) => `Has encontrado equipo. ${K(G, 'inventory')} abre el inventario: elige una pieza y verás cómo cambia respecto a lo que llevas (▲ mejor, ▼ peor). Enter o doble clic para equipar. Hay diez ranuras y cada rareza tiene su color.` },
  { id: 'nivel', title: 'Subir de nivel', icon: 'sparkles', body: (G) => `Cada nivel sube la vida, el foco, el ataque y la defensa. ${K(G, 'character')} muestra tu ficha y lo que te da cada pieza de equipo.` },
  { id: 'tecnicas', title: 'Técnicas', icon: 'lightning', body: () => 'Las técnicas cuestan foco y llevan elementos. Úsalas desde el menú de combate. Si escribes su código a mano varias veces, quedan inscritas y se lanzan al instante.' },
  { id: 'elementos', title: 'Debilidades y elementos', icon: 'flame', body: () => 'Analizar revela debilidades y resistencias. Golpear una debilidad abre una Brecha y te da otro turno. Los elementos dejan estados que se combinan: fuego sobre escarcha es Vapor, rayo sobre algo húmedo se propaga.' },
  { id: 'postura', title: 'Postura', icon: 'skull', body: () => 'La barra fina bajo la vida es la postura. Los golpes pesados y las paradas perfectas la vacían. Un enemigo quebrado pierde el turno y recibe remates críticos.' },
  { id: 'mapa', title: 'Mapa y diario', icon: 'compass', body: (G) => `${K(G, 'map')} abre el mapa: cada región dice qué cofres, fragmentos y secretos te faltan. ${K(G, 'journal')} es el diario de misiones. Si no sabes qué hacer, para un momento: el objetivo aparece arriba a la derecha.` },
  { id: 'secretos', title: 'Secretos', icon: 'eye', body: (G) => `Algunos muros suenan huecos y dejan caer polvo. Golpéalos con ${K(G, 'attack')}. Detrás hay zonas que no salen en ningún camino: el mapa las añade cuando las encuentras.` },
  { id: 'forja', title: 'La Forja de Leyes', icon: 'cog', body: () => 'En los faroles arde un yunque: la Forja. Escribe una clase PHP que herede de <code>Tecnica</code> y se convierte en una técnica de combate tuya, con tu daño, tu elemento y tu coste.' },
  { id: 'muerte', title: 'Caer', icon: 'tombstone', body: () => 'Caer no borra nada de lo aprendido. Despiertas en el último farol; tus ecos esperan donde caíste. Si un combate se te hace cuesta arriba, en Ajustes → Juego puedes cambiar de Senda y tener más tiempo para escribir.' },
  { id: 'espiral', title: 'La Espiral', icon: 'vortex', body: () => 'Cada piso se genera al subir. Elige puerta: combate, élite, tesoro, fuente, inscripción o mercader. Las Leyes mejoran a Vey hasta que cae; al caer, solo quedan tu récord y lo que has practicado.' },
  { id: 'controles', title: 'Controles a tu gusto', icon: 'keyboard', body: (G) => `Todas las teclas se pueden cambiar en Ajustes → Controles (${K(G, 'pause')}). El ratón también vale: clic izquierdo golpea y esquiva; derecho, golpe pesado y parada.` },
];
const BY = Object.fromEntries(TUTORIALS.map(t => [t.id, t]));

const CSS = `
.tip-card { position:absolute; right: calc(var(--u)*8); top: 32%; width: calc(var(--u)*120); z-index: 45; padding: calc(var(--u)*4) calc(var(--u)*5); pointer-events:auto; cursor: var(--cursor-active);
  animation: tipSlide .45s var(--e-out); transition: opacity .35s, transform .35s; }
.tip-card.out { opacity:0; transform: translateX(calc(var(--u)*10)); }
.tip-card .k { font-family: var(--sc); letter-spacing:.2em; font-size: calc(var(--u)*3.6); color: var(--cyan); display:flex; align-items:center; gap: calc(var(--u)*2); }
.tip-card .t { font-family: 'Cinzel', serif; font-weight:700; font-size: calc(var(--u)*5.6); color: var(--ivory); margin: calc(var(--u)*1) 0 calc(var(--u)*2); }
.tip-card .b { font-size: calc(var(--u)*4.7); line-height:1.45; color: var(--ivory-2); }
.tip-card .b code { font-family: var(--mono); color: var(--cyan); }
.tip-card .bar { height: 2px; margin-top: calc(var(--u)*3); background: linear-gradient(90deg, var(--cyan), transparent); transform-origin:left; animation: tipBar var(--life) linear forwards; }
@keyframes tipSlide { from { opacity:0; transform: translateX(calc(var(--u)*14)); } }
@keyframes tipBar { to { transform: scaleX(0); } }
`;
let cssDone = false, queue = [], showing = false;

export const seenTip = (S, id) => !!(S.tutorials || []).includes(id);

// Enseña un consejo una sola vez por partida. Se registra aunque los consejos estén desactivados (para el Códice).
export function teach(G, id) {
  const S = G.state; if (!S || !BY[id]) return;
  S.tutorials = S.tutorials || [];
  if (S.tutorials.includes(id)) return;
  S.tutorials.push(id);
  if (G.settings.tips === false) return;
  queue.push(id); pump(G);
}
// Solo registra (el consejo ya se mostró de otra forma, como el tutorial de la Liturgia)
export function learnTip(G, id) { const S = G.state; S.tutorials = S.tutorials || []; if (!S.tutorials.includes(id)) S.tutorials.push(id); }

function pump(G) {
  if (showing || !queue.length) return;
  if (!cssDone) { cssDone = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
  const t = BY[queue.shift()]; showing = true;
  const life = 9 + Math.min(6, t.body(G).length / 60);
  const card = G.ui.add(el('div', 'tip-card np-iron', `<div class="k">${icon(t.icon)} consejo</div><div class="t">${t.title}</div><div class="b">${t.body(G)}</div><div class="bar" style="--life:${life}s"></div>`));
  G.audio.play('ui_page', { vol: 0.35 });
  let done = false;
  const close = () => { if (done) return; done = true; card.classList.add('out'); setTimeout(() => { card.remove(); showing = false; setTimeout(() => pump(G), 400); }, 350); };
  card.addEventListener('click', close);
  setTimeout(close, life * 1000);
}

// Para el Códice: los consejos ya vistos, en el orden en que se descubren en el juego
export function tipsFor(S) { return TUTORIALS.filter(t => seenTip(S, t.id)); }
