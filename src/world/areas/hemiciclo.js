// EL HEMICICLO DE LAS FORMAS — Desafío I. La catedral donde los Escribas aprendían a dar forma a las cosas.
// Miguel, el último Examinador, la custodia. Seis sellos, uno por bloque del temario; el Tribunal juzga el examen entero.
import { lantern, chest, note, enemy, barrier, drawGate, npc } from '../common.js';
import { glow, W, H } from '../../engine/renderer.js';
import { blit } from '../paint.js';
import { el } from '../../ui/dom.js';
import { sleep } from '../../engine/scenes.js';
import { T, SELLOS, hasSello, sellos, grantSello, basicPuzzle, forgeStep, stepDone, pizarra, informe } from '../../trials/desafio1.js';

const G0 = 246;
const base = (o) => ({ painter: 'hemiciclo', music: 'archive', ground: G0, vignette: 0.7, ambient: { dust: 2 }, ...o });
const ARCH = [288, 16, 32, 64];

// ── piezas del Hemiciclo ──
function hDoor(id, x, to, toX, name, isOpen, lockedText) {
  return {
    type: 'door', id, x, label: (S) => isOpen(S) ? name : 'Sellada', promptH: 92,
    interact: async (scene) => {
      const S = scene.G.state;
      if (!isOpen(S)) { scene.G.audio.play('lock', { vol: 0.5 }); await scene.say(lockedText); return; }
      scene.G.audio.play('door', { vol: 0.6 });
      scene.leaving = true; scene.locked++;
      scene.G.game.goto(to, toX, { face: 1 });
    },
    draw: (c, scene, e, cam) => {
      const x = Math.round(e.x - cam), g = scene.area.ground, open = isOpen(scene.G.state);
      blit(c, 'env.church.tiles', ARCH, x - 20, g - 80, { scale: 1.25 });
      c.fillStyle = open ? 'rgba(10,8,20,.85)' : 'rgba(30,10,14,.9)'; c.fillRect(x - 10, g - 56, 20, 56);
      if (open) glow(c, x, g - 30, 26, 'rgba(190,170,255,ALPHA)', 0.18 + Math.sin(scene.t * 2 + e.x) * 0.05);
      else { c.fillStyle = '#5a1f22'; c.fillRect(x - 11, g - 34, 22, 3); c.fillRect(x - 11, g - 22, 22, 3); }
    },
  };
}
function altar(id, x, label, run, isDone, color = 'rgba(190,170,255,ALPHA)') {
  return {
    type: 'altar', id, x, label: (S) => isDone(S) ? 'Resuelto' : label, promptH: 60,
    interact: async (scene) => {
      if (isDone(scene.G.state)) { await scene.say(['La inscripción brilla tranquila. Ya respondiste.']); return; }
      await run(scene);
    },
    draw: (c, scene, e, cam) => {
      const x = Math.round(e.x - cam), g = scene.area.ground, ok = isDone(scene.G.state);
      c.fillStyle = '#2a2440'; c.fillRect(x - 12, g - 36, 24, 36); c.fillStyle = '#3b3358'; c.fillRect(x - 16, g - 41, 32, 6);
      c.fillStyle = ok ? '#d8f5ff' : '#9d8fd0'; c.fillRect(x - 5, g - 30, 10, 2); c.fillRect(x - 3, g - 26, 6, 2); c.fillRect(x - 5, g - 22, 10, 2);
      glow(c, x, g - 28, 34, ok ? 'rgba(127,214,232,ALPHA)' : color, ok ? 0.35 : 0.2 + Math.sin(scene.t * 2.4) * 0.07);
    },
  };
}
function gate(id, x, isOpen) {
  return barrier(id, x, isOpen, (c, scene, e, cam) => drawGate(c, scene, e, cam, isOpen(scene.G.state) ? 1 : 0));
}
// Trampa: hiere mientras el mecanismo no se desactive
function trap(id, x1, x2, isOff, name, hint) {
  return {
    type: 'trap', id, x: (x1 + x2) / 2, x1, x2, cd: 0,
    tick: (scene, e) => {
      const S = scene.G.state, p = scene.player;
      if (isOff(S) || p.x < e.x1 || p.x > e.x2) return;
      const now = performance.now();
      if (now - (e.last || 0) < 1100) return;
      e.last = now;
      S.player.hp = Math.max(1, S.player.hp - 6);
      scene.G.audio.play('hit', { vol: 0.5, rate: 1.3 }); scene.G.renderer.shake(3, 0.2); scene.G.renderer.flash('#c0463f', 0.1);
      scene.G.particles.emit('spark', p.x, scene.area.ground - 4, 10);
      if (!e.warned) { e.warned = true; scene.G.ui.toast(name, hint, { life: 4 }); }
      scene.refreshHud();
    },
    draw: (c, scene, e, cam) => {
      const off = isOff(scene.G.state), g = scene.area.ground;
      for (let xx = e.x1; xx < e.x2; xx += 16) {
        const x = Math.round(xx - cam); if (x < -20 || x > W + 20) continue;
        const up = off ? 0 : (Math.sin(scene.t * 4 + xx * 0.1) > 0.2 ? 7 : 2);
        c.fillStyle = off ? '#3a3350' : '#b9b0d6';
        c.beginPath(); c.moveTo(x, g); c.lineTo(x + 3, g - up); c.lineTo(x + 6, g); c.fill();
        if (!off) glow(c, x + 3, g - 3, 8, 'rgba(255,120,120,ALPHA)', 0.12);
      }
    },
  };
}
function yunque(idx, x, opts = {}) {
  return {
    type: 'yunque', id: 'yunque_' + idx, x, label: (S) => stepDone(S, idx) ? 'Forjado' : (opts.label || 'Forjar'), promptH: 54,
    interact: async (scene) => {
      const S = scene.G.state;
      if (stepDone(S, idx)) {
        const [r] = await scene.say([{ who: null, text: 'El yunque guarda la forma que forjaste.', choices: [{ label: 'Rehacer este paso', value: 'redo', note: 'Vuelve a resolverlo para practicar (lo ya forjado se conserva).' }, { label: 'Dejarlo', value: 'no' }] }]);
        if (r !== 'redo') return;
      } else if (opts.before && !(await opts.before(scene))) return;
      const res = await forgeStep(scene, idx);
      if (res.ok && opts.after) await opts.after(scene);
    },
    draw: (c, scene, e, cam) => {
      const x = Math.round(e.x - cam), g = scene.area.ground, ok = stepDone(scene.G.state, idx);
      c.fillStyle = '#1c1a24'; c.fillRect(x - 6, g - 14, 12, 14);
      c.fillStyle = '#34304a'; c.fillRect(x - 16, g - 22, 32, 8); c.fillRect(x + 16, g - 20, 6, 4);
      c.fillStyle = ok ? '#f0d898' : '#7f78a8'; c.font = '7px monospace'; c.textAlign = 'center'; c.fillText(String(idx + 1), x, g - 25);
      glow(c, x, g - 20, 30, ok ? 'rgba(240,216,152,ALPHA)' : 'rgba(255,150,80,ALPHA)', ok ? 0.25 : 0.18 + Math.sin(scene.t * 5) * 0.06);
      if (!ok && Math.random() < 0.05) scene.G.particles.emit('ember', e.x, g - 22, 1, { vx: [-10, 10], vy: [-30, -10] });
    },
  };
}
function atajo(id, x, isOpen) {
  return hDoor(id, x, 'hemi_atrio', 600, 'Atajo al Atrio', isOpen, ['Una puerta lisa, sin cerradura por este lado. Se abrirá cuando el sello de esta sala sea tuyo.']);
}
function selloAlert(scene, id) { return grantSello(scene, id); }

// ═════════ MIGUEL ═════════
const MIGUEL = 'hero@cazador.idle';
async function miguelTalk(scene) {
  const S = scene.G.state, tr = T(S), n = sellos(S);
  if (!S.flags.miguel_intro) return miguelIntro(scene);
  if (S.flags.trial1_done) {
    await scene.say(['Miguel: El Tribunal ya no me necesita. Tú tampoco, aunque ninguno de los dos lo admitiremos.', 'Miguel: La pizarra sigue ahí. Un simulacro más no te hará daño.']);
    return;
  }
  const lines = [
    'Miguel: La Galería primero. Echo, constantes, comillas, tipos. Lo que crees que ya sabes. Precisamente por eso.',
    'Miguel: Las Matrices. Arrays dentro de arrays. Cuenta desde cero y no te fíes de nadie que cuente desde uno.',
    'Miguel: El Claustro. Decisiones: if, switch, bucles. Lo único que no puedo enseñarte es a decidir. Solo a decidir bien.',
    'Miguel: La Forja. Ahí empieza mi examen de verdad. Clases. Objetos. Cada pieza encima de la anterior.',
    'Miguel: El Registro. Arrays de objetos, recorrerlos, contarlos. La Parte IV. La que suspendió Ida.',
    'Miguel: Cinco sellos. El Tribunal te espera detrás de la puerta grande. Descansa antes. Haz un simulacro antes. Luego, entra.',
  ];
  const tip = tr.diag ? '' : ' Y si no sabes por dónde flojeas, pregúntale a la pizarra.';
  await scene.say([`Miguel: ${lines[Math.min(n, 5)].replace(/^Miguel: /, '')}${tip}`]);
}
async function miguelIntro(scene) {
  const S = scene.G.state;
  S.flags.miguel_intro = true;
  await scene.say([
    'Una figura encapuchada corrige algo en una pizarra. No se vuelve.',
    'Miguel: Llegas tarde. Todos llegan tarde. Los que llegan pronto suelen ser los que han memorizado el camino.',
    'Ordo: Es el Examinador. El último. Los Escribas no podían escribir una sola ley sin pasar antes por su Hemiciclo.',
    'Miguel: Ya no hay Escribas. Hay un Hemiciclo, un examen y tú. Me llamo Miguel. Tú eres… una variable sin declarar, por lo que veo.',
    { who: 'Vey', text: '…', choices: [{ label: 'Me llamo Vey.', value: 'nombre' }, { label: 'He venido a aprender.', value: 'aprender' }, { label: '¿Qué examen?', value: 'examen' }] },
  ]).then(async ([c]) => {
    S.flags.miguel_first = c;
    if (c === 'nombre') await scene.say(['Miguel: Eso dice tu boca. El Registro no dice nada. Veremos qué dice tu código.']);
    if (c === 'aprender') await scene.say(['Miguel: Eso dicen todos. Algunos hasta lo hacen.']);
    if (c === 'examen') await scene.say(['Miguel: El único que importa. Clases, objetos, estructuras que se sostienen solas. Lo demás es el camino hasta él.']);
  });
  await scene.say([
    'Miguel: Seis salas, seis sellos. Cada sala guarda un bloque de lo que tienes que dominar. El último es el Tribunal: mi examen, entero, con dientes.',
    'Miguel: Una regla. *No me interesa lo que recuerdas. Me interesa lo que entiendes.* Mis comprobaciones prueban tu código con objetos que no has visto. Si solo imprimes lo que te pido, no pasarás.',
    'Miguel: La pizarra está para encontrar tus puntos débiles. Lo que no sabes no es una vergüenza. Lo que no sabes que no sabes, sí.',
    'Ordo: Es simpático. A su manera. Muy a su manera.',
  ]);
  scene.G.ui.toast('Las Pruebas de Miguel', 'Consigue los seis sellos del Hemiciclo', { cyan: true, life: 5, icon: 'scales' });
}

// ── Ida, la alumna que no terminó ──
const APUNTES = {
  apunte_1: { title: 'Apuntes de Ida · I', lines: [
    '_Apuntes de Ida, página arrugada:_',
    '«`$this->nombre`, NO `$this->$nombre`. El segundo $ sobra. Me costó un punto.»',
    '«Un objeto no se puede hacer echo. `echo $coche` revienta. `echo $coche->nombre`.»',
    '«Decimales con PUNTO. 25.4. Con coma es otra cosa (un error).»',
  ] },
  apunte_2: { title: 'Apuntes de Ida · II', lines: [
    '_Apuntes de Ida, con tinta corrida:_',
    '«Inicializar el array: `public $carreras = [];` Si no, el primer `[] =` falla en mi cabeza aunque PHP lo perdone.»',
    '«`foreach ($this->carreras as $c)`. Nunca `foreach ($c in ...)`. Eso es OTRO idioma.»',
    '«Interpolar dos flechas necesita llaves: `"{$this->coche1->nombre}"`.»',
  ] },
  apunte_3: { title: 'Apuntes de Ida · III', lines: [
    '_Apuntes de Ida, la última página:_',
    '«calcularGanador() DEVUELVE EL OBJETO. `return $this->coche1;` Si devuelves el nombre, la Parte IV no puede comparar con ===.»',
    '«Empate → `>=`, no `>`. Leer el enunciado DOS veces.»',
    '«Métodos de cálculo: sin `return` no hay resultado. Otra vez: sin return no hay resultado.»',
    '_Debajo, más pequeño: «Si alguien encuentra esto: entrégalo por mí.»_',
  ] },
};
function apunte(id, x) {
  const A = APUNTES[id];
  return note(id, x, A.title, A.lines, { label: 'Recoger apunte', after: (scene) => scene.G.game.lore(id, A.title) });
}
async function idaTalk(scene) {
  const S = scene.G.state;
  const got = Object.keys(APUNTES).filter(k => S.lore.includes(k)).length;
  if (!S.flags.ida_met) {
    S.flags.ida_met = true;
    const [c] = await scene.say([
      'Una alumna translúcida mira la puerta del Registro sin atreverse a cruzarla.',
      'Ida: Me quedé en la Parte III. Llevo… no sé cuánto. Mucho. En la Parte III.',
      'Ida: Perdí mis apuntes. Tres páginas. Estaban todos mis errores: los que cometí y los que estuve a punto de cometer.',
      { who: 'Ida', text: 'Si los encuentras… ¿me los traerías? Quiero entregar, aunque sea tarde.', choices: [{ label: 'Te los traeré.', value: 'si' }, { label: '¿Por qué no te rindes?', value: 'rendir' }] },
    ]);
    S.flags.ida_choice = c;
    if (c === 'rendir') await scene.say(['Ida: Porque rendirse es la única forma segura de suspender. Lo dice Miguel. Lo odio cuando tiene razón.']);
    else await scene.say(['Ida: Gracias. Están por la Galería, las Matrices y la Forja. Donde más me costó.']);
    return;
  }
  if (S.flags.ida_done) { await scene.say(['El sitio de Ida está vacío. En el suelo, a tiza: _Entregado._']); return; }
  if (got < 3) { await scene.say([`Ida: Llevas ${got} de 3. Léelos, ¿vale? No son para mí. Son para quien venga después.`]); return; }
  S.flags.ida_done = true;
  await scene.say([
    'Ida: Mis apuntes… Todos. Mira: aquí me equivoqué con el `>=`. Y aquí, con el return. Qué tonta.',
    'Ida: No. Tonta no. Estaba aprendiendo. Miguel también dice eso, aunque con menos palabras.',
    'Ida se desvanece despacio, apretando las tres páginas. Donde estaba queda un objeto pequeño.',
  ]);
  S.inventory.reliquia_apuntes = 1;
  scene.G.ui.toast('Reliquia', 'Apuntes de Ida: las pistas no cuestan foco', { life: 5, icon: 'scroll' });
  scene.G.audio.play('choir', { vol: 0.3 });
}

// ═════════ EL ATRIO ═════════
const sealNeeded = (id) => (S) => hasSello(S, id);
export const HEMI_ATRIO = base({
  name: 'El Atrio del Hemiciclo', sub: 'Primera Prueba de Miguel', width: 1180, spawn: 80, music: 'ambDungeon',
  panels: ['window', 'torch', 'altar', 'torch', 'window', 'column'], shafts: [120, 520, 900], rails: [260, 470], columns: [40, 760],
  lights: [{ x: 200, y: 200, r: 40 }, { x: 640, y: 190, r: 46 }, { x: 1120, y: 180, r: 70, c: 'rgba(190,170,255,ALPHA)', a: 0.25 }],
  reactionConcepts: ['echo', 'comillas'],
  exits: [{ side: 'right', to: 'hemi_tribunal', toX: 40, requires: (S) => sellos(S) >= 5, blockedText: ['La Gran Puerta tiene seis cerraduras con forma de sello. Hacen falta cinco para que ceda la primera hoja.'] }],
  async onEnter(scene) {
    const S = scene.G.state;
    if (!S.flags.miguel_intro) { await scene.wait(0.8); await scene.walkTo(300); await miguelIntro(scene); }
    else if (sellos(S) >= 5 && !S.flags.atrio_five) {
      S.flags.atrio_five = true;
      await scene.say(['La Gran Puerta cruje. Cinco sellos encendidos; el sexto espera al otro lado.', 'Miguel: Ya está. Detrás de esa puerta, el Tribunal. Haz un simulacro antes si quieres saber de verdad cómo vas.']);
    }
  },
  entities: [
    lantern('atrio_1', 200),
    npc('miguel', 340, MIGUEL, (scene) => miguelTalk(scene), { label: 'Hablar con Miguel', face: -1 }),
    {
      type: 'pizarra', id: 'pizarra', x: 430, label: 'Pizarra de Miguel', promptH: 70,
      interact: async (scene) => { await pizarra(scene); },
      draw: (c, scene, e, cam) => {
        const x = Math.round(e.x - cam), g = scene.area.ground;
        c.fillStyle = '#3a2a1a'; c.fillRect(x - 26, g - 62, 52, 40); c.fillRect(x - 22, g - 22, 3, 22); c.fillRect(x + 19, g - 22, 3, 22);
        c.fillStyle = '#18221c'; c.fillRect(x - 23, g - 59, 46, 34);
        c.fillStyle = 'rgba(230,230,220,.75)';
        const lines = ['class Duelo {', ' $this->', ' return $a;', '}'];
        c.font = '5px monospace'; c.textAlign = 'left';
        lines.forEach((l, i) => c.fillText(l, x - 20, g - 51 + i * 7));
        glow(c, x, g - 42, 36, 'rgba(220,230,200,ALPHA)', 0.08);
      },
    },
    npc('ida', 540, 'en.halo', (scene) => idaTalk(scene), { label: 'Ida', face: 1, showIf: (S) => hasSello(S, 'galeria') && !S.flags.ida_done }),
    hDoor('d_galeria', 640, 'hemi_galeria', 40, 'Galería de los Ecos', () => true, []),
    hDoor('d_matrices', 730, 'hemi_matrices', 40, 'Las Matrices', sealNeeded('galeria'), ['La puerta de las Matrices tiene grabado un índice: [0]. Miguel: Primero, la Galería.']),
    hDoor('d_claustro', 820, 'hemi_claustro', 40, 'El Claustro del Control', sealNeeded('matrices'), ['Un candado con forma de interrogación. Miguel: Primero, las Matrices.']),
    hDoor('d_forja', 910, 'hemi_forja', 40, 'La Forja de Formas', sealNeeded('claustro'), ['Huele a metal caliente. Miguel: Primero, el Claustro. Una clase sin decisiones es un cajón.']),
    hDoor('d_registro', 1000, 'hemi_registro', 40, 'El Registro', sealNeeded('forja'), ['Detrás se oye pasar páginas. Miguel: Primero, la Forja.']),
    {
      type: 'granpuerta', id: 'granpuerta', x: 1120, layer: 'back',
      draw: (c, scene, e, cam) => {
        const x = Math.round(e.x - cam), g = scene.area.ground, S = scene.G.state;
        c.fillStyle = '#120f1e'; c.fillRect(x - 34, g - 150, 68, 150);
        c.fillStyle = '#2a2440'; c.fillRect(x - 38, g - 154, 76, 6); c.fillRect(x - 38, g - 150, 5, 150); c.fillRect(x + 33, g - 150, 5, 150);
        c.fillStyle = '#1b1730'; c.fillRect(x - 1, g - 148, 2, 148);
        SELLOS.forEach((s, i) => {
          const on = hasSello(S, s.id), yy = g - 132 + i * 20;
          c.save(); c.translate(x, yy); c.rotate(Math.PI / 4); c.fillStyle = on ? '#f0d898' : '#3b3358'; c.fillRect(-4, -4, 8, 8); c.restore();
          if (on) glow(c, x, yy, 16, 'rgba(240,216,152,ALPHA)', 0.35 + Math.sin(scene.t * 3 + i) * 0.08);
        });
      },
    },
    note('lore_hemiciclo', 120, 'Inscripción del Atrio', [
      'Sobre el arco de entrada, en letras gastadas:',
      '_«Aquí se aprende a dar forma. Quien solo sepa repetir, que repita en otra parte.»_',
      'Ordo: Los Escribas eran un poco insoportables. Pero escribían bien.',
    ]),
  ],
});

// ═════════ LA GALERÍA DE LOS ECOS (T1–T5) ═════════
export const HEMI_GALERIA = base({
  name: 'La Galería de los Ecos', sub: 'echo · constantes · comillas · tipos', width: 1520, spawn: 40,
  panels: ['window', 'torch', 'gargoyle', 'torch', 'window', 'column'], shafts: [200, 700, 1200], rails: [380, 980], columns: [520, 1100],
  lights: [{ x: 300, y: 200 }, { x: 760, y: 196 }, { x: 1300, y: 200 }],
  reactionConcepts: ['echo', 'constantes', 'comillas', 'tipos', 'concat'],
  exits: [{ side: 'left', to: 'hemi_atrio', toX: 610 }],
  async onEnter(scene) {
    const S = scene.G.state;
    if (S.flags.galeria_in) return; S.flags.galeria_in = true;
    await scene.wait(0.6);
    await scene.say(['Las paredes repiten tus pasos con un segundo de retraso. Y a veces repiten cosas que no has dicho.', 'Ordo: La Galería de los Ecos. Aquí los aprendices practicaban la Palabra: lo que se escribe es lo que sale. Exactamente.']);
  },
  entities: [
    lantern('galeria_1', 120),
    altar('placa', 300, 'Leer la placa', async (scene) => {
      await scene.say(['Una placa de bronce, en blanco. Debajo: _«Escribe lo que la piedra debe mostrar. Con su HTML.»_']);
      await basicPuzzle(scene, 'g_html', 'html');
    }, (S) => S.flags.hp_g_html),
    gate('g_gate1', 360, (S) => S.flags.hp_g_html),
    enemy('g_inst', 500, 'instancia', { range: 50 }),
    apunte('apunte_1', 640),
    altar('puerta_const', 760, 'Puerta de lo inmutable', async (scene) => {
      await scene.say(['Una puerta que no cambia de forma por mucho que la empujes. Miguel ha tallado: _«Lo que no cambia se declara con const.»_']);
      await basicPuzzle(scene, 'g_const', 'constantes');
    }, (S) => S.flags.hp_g_const),
    gate('g_gate2', 820, (S) => S.flags.hp_g_const),
    enemy('g_swarm', 940, 'indice_roto', { group: ['indice_roto', 'indice_roto', 'instancia'], range: 40 }),
    altar('espejo', 1060, 'El espejo de las comillas', async (scene) => {
      await scene.say(['Un espejo que te devuelve el texto… pero no siempre igual. Con comillas dobles, los nombres se convierten en valores. Con simples, se quedan como están.']);
      await basicPuzzle(scene, 'g_comillas', 'comillas');
    }, (S) => S.flags.hp_g_comillas),
    gate('g_gate3', 1120, (S) => S.flags.hp_g_comillas),
    // secreto: un muro agrietado tras el espejo (golpéalo con J)
    {
      type: 'grieta', id: 'g_grieta', x: 1180, breakable: true, broken: false,
      onBreak: (scene, e) => {
        const S = scene.G.state; if (S.flags.g_grieta) return;
        S.flags.g_grieta = true; scene.G.audio.play('heavy', { vol: 0.7 }); scene.G.renderer.shake(4, 0.4);
        scene.G.particles.emit('dust', e.x, scene.area.ground - 30, 30, { spread: 14 });
        scene.G.ui.toast('Secreto', 'El muro agrietado cede', { icon: 'eye' });
      },
      draw: (c, scene, e, cam) => {
        if (scene.G.state.flags.g_grieta) return;
        const x = Math.round(e.x - cam), g = scene.area.ground;
        c.fillStyle = '#2d2744'; c.fillRect(x - 8, g - 60, 16, 60);
        c.strokeStyle = '#6d6295'; c.beginPath(); c.moveTo(x - 2, g - 50); c.lineTo(x + 3, g - 38); c.lineTo(x - 3, g - 26); c.lineTo(x + 2, g - 12); c.stroke();
      },
    },
    chest('g_secreto', 1215, { equip: 'daga_raiz', equipName: 'Daga de Raíz (familia Daga · veneno)', ecos: 60 }, { hidden: (S) => !S.flags.g_grieta, say: ['Ordo: Una daga. Cinco golpes por cadena y veneno en cada uno. Equípala desde el Folio si quieres probar otro ritmo.'] }),
    altar('sello_galeria', 1330, 'Altar de los tipos', async (scene) => {
      await scene.say(['El altar exige cuatro ofrendas: un entero, un decimal, un texto y un booleano. Alguien ya intentó dejarlas… mal.']);
      const r = await basicPuzzle(scene, 'g_tipos', 'tipos');
      if (r.ok) {
        await selloAlert(scene, 'galeria');
        await scene.say(['Miguel aparece en el umbral, como si hubiera estado ahí todo el tiempo.', 'Miguel: La Palabra. Lo básico. Sareth lo hacía en la mitad de tiempo.', 'Ordo: …¿Sareth? ¿El Recolector?', 'Miguel: Otro día. El atajo de ahí te devuelve al Atrio. Las Matrices te esperan.']);
      }
    }, (S) => hasSello(S, 'galeria'), 'rgba(240,216,152,ALPHA)'),
    atajo('g_atajo', 1450, sealNeeded('galeria')),
  ],
});

// ═════════ LAS MATRICES (T6–T8) ═════════
export const HEMI_MATRICES = base({
  name: 'Las Matrices', sub: 'arrays · foreach · asociativos · tres niveles', width: 1620, spawn: 40, music: 'keep',
  panels: ['column', 'torch', 'window', 'column', 'gargoyle', 'torch'], shafts: [300, 1000], rails: [600, 1250], columns: [420, 980, 1460],
  lights: [{ x: 250, y: 200 }, { x: 820, y: 196 }, { x: 1300, y: 190, r: 60, c: 'rgba(255,120,80,ALPHA)' }],
  reactionConcepts: ['arrays', 'multidim', 'concat'],
  exits: [{ side: 'left', to: 'hemi_atrio', toX: 700 }],
  async onEnter(scene) {
    const S = scene.G.state;
    if (S.flags.matrices_in) return; S.flags.matrices_in = true;
    await scene.wait(0.5);
    await scene.say(['Hileras de nichos numerados del 0 en adelante. En algunos falta algo. En otros sobra.', 'Ordo: Las Matrices. Cada cosa en su índice. Y cuidado con las losas: si no sabes dónde pisas, te recordarán que el 0 también cuenta.']);
  },
  entities: [
    lantern('matrices_1', 110),
    altar('establo', 260, 'El establo numerado', async (scene) => {
      await scene.say(['Cuatro nichos vacíos con una inscripción: _«Pon cada montura en su sitio y dime dónde está cada una.»_']);
      await basicPuzzle(scene, 'm_arrays', 'arrays');
    }, (S) => S.flags.hp_m_arrays),
    gate('m_gate1', 330, (S) => S.flags.hp_m_arrays),
    altar('jaulas', 400, 'Las jaulas de los jinetes', async (scene) => {
      await scene.say(['Jaulas con nombres en mayúsculas y monturas dentro. Una palanca: _«Recórrelas todas, jinete a jinete, montura a montura, y las losas se calmarán.»_']);
      await basicPuzzle(scene, 'm_multi', 'multidim');
    }, (S) => S.flags.hp_m_multi),
    trap('m_losas', 460, 600, (S) => S.flags.hp_m_multi, 'Losas del índice', 'Resuelve las jaulas para desactivarlas'),
    enemy('m_grupo', 720, 'indice_roto', { group: ['indice_roto', 'sabueso', 'indice_roto'], range: 50 }),
    chest('m_c1', 840, { items: { tonico: 2 }, ecos: 90, gear: ['escudo_campana'] }),
    apunte('apunte_2', 920),
    altar('estandarte', 1060, 'El estandarte de las escuadras', async (scene) => {
      await scene.say(['Dos estandartes cuelgan rotos: escuadra, titulares, suplentes, dorsales. Miguel lo llamaba «el ejercicio de los tres corchetes».']);
      await basicPuzzle(scene, 'm_tres', 'tresniveles');
    }, (S) => S.flags.hp_m_tres),
    gate('m_gate2', 1140, (S) => S.flags.hp_m_tres),
    enemy('m_boss', 1320, 'desbordado', { boss: true, unique: true, range: 60, onWin: async (scene) => { scene.G.state.flags.m_boss = true; } }),
    altar('sello_matrices', 1420, 'Recoger el sello', async (scene) => {
      await selloAlert(scene, 'matrices');
      await scene.say(['Miguel: Un array es una promesa de orden. Tú la has cumplido. Por ahora.', 'Miguel: Ida estuvo aquí hace mucho. Si la ves en el Atrio, no le digas que suspendió. Ya lo sabe.']);
    }, (S) => hasSello(S, 'matrices'), 'rgba(240,216,152,ALPHA)'),
    barrier('m_wall', 1400, (S) => S.flags.m_boss, () => {}),
    atajo('m_atajo', 1560, sealNeeded('matrices')),
  ],
});

// ═════════ EL CLAUSTRO DEL CONTROL (T9–T11) ═════════
export const HEMI_CLAUSTRO = base({
  name: 'El Claustro del Control', sub: 'if · switch · while · do-while', width: 1620, spawn: 40,
  panels: ['window', 'column', 'torch', 'altar', 'torch', 'column'], shafts: [150, 650, 1150], rails: [300, 900, 1400], columns: [600, 1250],
  lights: [{ x: 220, y: 200 }, { x: 900, y: 200 }, { x: 1380, y: 196 }],
  reactionConcepts: ['condicionales', 'switch', 'bucles'],
  exits: [{ side: 'left', to: 'hemi_atrio', toX: 790 }],
  async onEnter(scene) {
    const S = scene.G.state;
    if (S.flags.claustro_in) return; S.flags.claustro_in = true;
    await scene.wait(0.5);
    await scene.say(['Un claustro cuadrado: cada arco es una pregunta y cada pasillo, una respuesta posible.', 'Ordo: Aquí todo decide. Las estatuas juzgan, el calendario abre puertas según el día y las runas solo se leen letra a letra.']);
  },
  entities: [
    lantern('claustro_1', 110),
    altar('veredicto', 260, 'La estatua del veredicto', async (scene) => {
      await scene.say(['Una estatua con una balanza. A sus pies, un montón de exámenes sin calificar.']);
      await basicPuzzle(scene, 'c_if', 'condicional');
    }, (S) => S.flags.hp_c_if),
    gate('c_gate1', 330, (S) => S.flags.hp_c_if),
    enemy('c_esq', 470, 'esqueleto', { range: 50 }),
    altar('calendario', 560, 'El calendario', async (scene) => {
      await scene.say(['Siete ruedas, una por día. Las cuchillas del pasillo giran todos los días a la vez porque alguien quitó los break.']);
      await basicPuzzle(scene, 'c_switch', 'switch');
    }, (S) => S.flags.hp_c_switch),
    trap('c_cuchillas', 620, 780, (S) => S.flags.hp_c_switch, 'Pasillo de cuchillas', 'El calendario las controla'),
    enemy('c_grupo', 900, 'calavera', { group: ['calavera', 'instancia'], range: 50 }),
    altar('runa', 1030, 'La runa alternante', async (scene) => {
      await scene.say(['Una runa que cambia de mayúscula a minúscula según la miras. Para leerla hay que recorrerla letra a letra.']);
      await basicPuzzle(scene, 'c_bucles', 'bucles');
    }, (S) => S.flags.hp_c_bucles),
    gate('c_gate2', 1100, (S) => S.flags.hp_c_bucles),
    chest('c_c1', 1180, { equip: 'espadon_campana', equipName: 'Espadón de la Campana (familia Espadón)', items: { eter: 1 } }, { say: ['Ordo: Un espadón. Dos golpes por cadena, pero rompe cualquier postura. Contra el Centinela… quizá.'] }),
    enemy('c_boss', 1320, 'centinela_caso', { boss: true, unique: true, range: 60, onWin: async (scene) => { scene.G.state.flags.c_boss = true; } }),
    altar('sello_claustro', 1420, 'Recoger el sello', async (scene) => {
      await selloAlert(scene, 'claustro');
      await scene.say(['Miguel: Decidir. Lo único que no puedo enseñarte. Solo puedo enseñarte a decidir con if, y eso ya lo sabes.', 'Miguel: La Forja es otra cosa. Allí no se decide: se construye.']);
    }, (S) => hasSello(S, 'claustro'), 'rgba(240,216,152,ALPHA)'),
    barrier('c_wall', 1400, (S) => S.flags.c_boss, () => {}),
    atajo('c_atajo', 1560, sealNeeded('claustro')),
  ],
});

// ═════════ LA FORJA DE FORMAS (T12, T13, T14, T17, T20) ═════════
export const HEMI_FORJA = base({
  name: 'La Forja de Formas', sub: 'clases · constructor · setter · composición · devolver objetos', width: 1720, spawn: 40, music: 'keep',
  panels: ['altar', 'torch', 'column', 'torch', 'gargoyle', 'torch'], shafts: [400, 1300], rails: [900], columns: [330, 860, 1420],
  veil: 'rgba(30,10,10,.32)',
  lights: [{ x: 260, y: 220, r: 50, c: 'rgba(255,140,60,ALPHA)', a: 0.4 }, { x: 420, y: 220, r: 50, c: 'rgba(255,140,60,ALPHA)', a: 0.4 }, { x: 700, y: 220, r: 50, c: 'rgba(255,140,60,ALPHA)', a: 0.4 }, { x: 1150, y: 220, r: 50, c: 'rgba(255,140,60,ALPHA)', a: 0.4 }],
  reactionConcepts: ['clases', 'setter', 'composicion', 'comparar_objetos'],
  exits: [{ side: 'left', to: 'hemi_atrio', toX: 880 }],
  async onEnter(scene) {
    const S = scene.G.state;
    if (S.flags.forja_in) return; S.flags.forja_in = true;
    await scene.wait(0.6);
    await scene.say([
      'Yunques en fila. Sobre cada uno, una forma a medio hacer: un molde, un mecanismo, una balanza.',
      'Miguel: Aquí empieza mi examen. No son ejercicios sueltos: es *un solo programa* que crece. Lo que forjes en el primer yunque lo tendrás en el segundo, y en el tercero, y en el Tribunal.',
      'Miguel: Autómatas con nombre y fuerza. Duelos entre dos autómatas. Si el primer yunque queda mal, todo lo demás se tuerce. Como en el examen.',
      'Miguel: Mis comprobaciones crean autómatas que tú no has visto y prueban tu código con ellos. No intentes engañarlas imprimiendo el texto: no funciona.',
    ]);
  },
  entities: [
    lantern('forja_1', 110),
    yunque(0, 260),
    yunque(1, 420, { before: async (scene) => { if (!stepDone(scene.G.state, 0)) { await scene.say(['El segundo yunque necesita la forma del primero.']); return false; } return true; } }),
    gate('f_gate1', 480, (S) => stepDone(S, 1)),
    enemy('f_inst', 580, 'instancia', { group: ['instancia', 'instancia'], range: 50 }),
    yunque(2, 700, { before: async (scene) => { if (!stepDone(scene.G.state, 1)) { await scene.say(['Falta el yunque anterior.']); return false; } return true; } }),
    apunte('apunte_3', 790),
    gate('f_gate2', 860, (S) => stepDone(S, 2)),
    enemy('f_boss', 1000, 'montura', { boss: true, unique: true, range: 70, onWin: async (scene) => { scene.G.state.flags.f_boss = true; } }),
    barrier('f_wall', 1080, (S) => S.flags.f_boss, () => {}),
    yunque(3, 1150, { after: async (scene) => {
      await selloAlert(scene, 'forja');
      await scene.say(['Miguel: Devuelve el objeto. No su nombre. El objeto. Eso que acabas de hacer es la mitad de la Parte II y toda la Parte IV, aunque aún no lo sepas.', 'Miguel: Tu código se queda aquí, en la Forja. El Registro lo continuará.']);
    } }),
    chest('f_c1', 1260, { items: { tonico: 2, eter: 1 }, ecos: 120, gear: ['anillo_brasa', 'yelmo_astado'] }),
    note('f_lore', 1350, 'Molde agrietado', ['Un molde de piedra partido en dos. Por dentro, grabado: _class Escriba { public $nombre; }_', 'Ordo: Una clase con una sola propiedad. Los Escribas se definían por su nombre. Por eso NULL empezó por ahí.']),
    atajo('f_atajo', 1650, sealNeeded('forja')),
  ],
});

// ═════════ EL REGISTRO (T15, T16, T18) ═════════
export const HEMI_REGISTRO = base({
  name: 'El Registro', sub: 'arrays de objetos · recorrer · tipado · ===', width: 1500, spawn: 40,
  panels: ['window', 'torch', 'window', 'column', 'torch', 'altar'], shafts: [100, 600, 1100], rails: [400, 1000], columns: [520, 1200],
  lights: [{ x: 300, y: 200 }, { x: 760, y: 198 }, { x: 1250, y: 200 }],
  reactionConcepts: ['array_objetos', 'tipado', 'comparar_objetos'],
  exits: [{ side: 'left', to: 'hemi_atrio', toX: 970 }],
  async onEnter(scene) {
    const S = scene.G.state;
    if (S.flags.registro_in) return; S.flags.registro_in = true;
    await scene.wait(0.6);
    const [c] = await scene.say([
      'Estanterías hasta el techo. Cada libro es un alumno; cada página, un examen.',
      'Miguel: Aquí guardo a todos los que pasaron por el Hemiciclo. Busca la S, si quieres.',
      'Miguel: Sareth. Mi mejor alumno. La nota más alta que el Hemiciclo ha visto. Memorizó cada ejercicio, cada enunciado, cada solución.',
      'Miguel: Nunca entendió uno solo. Lo supe tarde. Cuando NULL le ofreció recordarlo *todo*, aceptó sin pensar. Ahora recolecta nombres para él.',
      { who: 'Miguel', text: 'Por eso ya no me interesa lo que recuerdas.', choices: [{ label: 'No soy Sareth.', value: 'nosoy' }, { label: '¿Por qué me lo cuentas?', value: 'porque' }, { label: 'Silencio.', value: 'silencio' }] },
    ]);
    S.flags.miguel_sareth = c;
    if (c === 'nosoy') await scene.say(['Miguel: No. Todavía no eres nada. Eso es una ventaja: puedes elegir qué ser.']);
    if (c === 'porque') await scene.say(['Miguel: Porque el Tribunal me lo preguntará a mí, no a ti. Si fallas, es que volví a enseñar mal.']);
    if (c === 'silencio') await scene.say(['Miguel asiente, como si el silencio fuera una respuesta correcta.']);
    await scene.say(['Miguel: Tu código de la Forja sigue en los yunques. Aquí le darás un registro: un torneo que guarda duelos, los muestra y los cuenta.']);
  },
  entities: [
    lantern('registro_1', 110),
    yunque(4, 300, { before: async (scene) => { if (!stepDone(scene.G.state, 3)) { await scene.say(['Este yunque espera el código de la Forja.']); return false; } return true; } }),
    gate('r_gate1', 380, (S) => stepDone(S, 4)),
    enemy('r_grupo', 520, 'instancia', { group: ['instancia', 'calavera', 'indice_roto'], range: 50 }),
    yunque(5, 700, { after: async (scene) => {
      await selloAlert(scene, 'registro');
      await scene.say(['Miguel: ===. El mismo objeto, no uno parecido. Ida confundió eso. Sareth nunca lo confundió… y aun así no lo entendía.', 'Miguel: Cinco sellos. Vuelve al Atrio. La Gran Puerta ya te reconoce.']);
    } }),
    note('r_sareth', 840, 'Registro de alumnos · S', [
      'Un libro grueso, con la letra pulcra de Miguel:',
      '_«Sareth. Parte I: 3/3. Parte II: 3/3. Parte III: 2/2. Parte IV: 2/2. Nota: 10.»_',
      '_Al margen, otra tinta, mucho después: «No supo explicarme por qué devolvía el objeto. Lo devolvía porque así estaba en mis apuntes.»_',
    ]),
    chest('r_c1', 960, { items: { tonico: 2 }, ecos: 150, gear: ['mascara_registrador', 'cuchilla_indice'] }),
    // ── Práctica 1 (complementario): la liga, la clasificación y el calendario ──
    altar('r_liga', 1020, 'El tablón de la liga', async (scene) => {
      await scene.say(['Un tablón con resultados de un torneo antiguo. Miguel lo usaba en sus prácticas: «+3 por victoria, +1 por empate. Y luego ordena la tabla.»']);
      const r1 = await basicPuzzle(scene, 'r_puntos', 'puntos', { kicker: 'Complementario · Puntos' });
      if (!r1.ok) return;
      const r2 = await basicPuzzle(scene, 'r_usort', 'usort', { kicker: 'Complementario · Clasificación' });
      if (r2.ok) { scene.G.game.gainEcos(120); scene.G.ui.toast('Práctica 1', 'Liga y clasificación · +120 ecos', { icon: 'scroll' }); }
    }, (S) => S.flags.hp_r_puntos && S.flags.hp_r_usort),
    altar('r_calendario', 1180, 'El calendario del torneo', async (scene) => {
      await scene.say(['Ruedas con nombres de equipos. Una se queda quieta; las demás giran. _«Que todos se crucen con todos.»_']);
      const r = await basicPuzzle(scene, 'r_cal', 'calendario', { kicker: 'Complementario · Calendario' });
      if (r.ok) { scene.G.game.addItem('eter', 2); }
    }, (S) => S.flags.hp_r_cal),
    enemy('r_hounds', 1290, 'sabueso', { group: ['sabueso', 'sabueso'], range: 60 }),
    note('r_ida', 1360, 'Registro de alumnos · I', ['_«Ida. Parte I: 3/3. Parte II: 2/3. Parte III: —. No entregó.»_', 'Ordo: «No entregó». No dice suspendió. Dice que no entregó.']),
    atajo('r_atajo', 1430, sealNeeded('registro')),
  ],
});

// ═════════ EL TRIBUNAL (T19 + examen completo) ═════════
export const HEMI_TRIBUNAL = base({
  name: 'El Tribunal', sub: 'Ampliación · la Prueba Primera entera', width: 1100, spawn: 40, music: 'ambDungeon',
  panels: ['altar', 'column', 'gargoyle', 'column', 'altar', 'window'], shafts: [500], rails: [250, 650], columns: [380, 900],
  veil: 'rgba(20,10,30,.45)',
  lights: [{ x: 820, y: 170, r: 90, c: 'rgba(190,170,255,ALPHA)', a: 0.28 }],
  reactionConcepts: ['clases', 'array_objetos', 'tipado', 'setter', 'comparar_objetos', 'composicion'],
  exits: [{ side: 'left', to: 'hemi_atrio', toX: 1080 }],
  async onEnter(scene) {
    const S = scene.G.state;
    if (S.flags.tribunal_in) return; S.flags.tribunal_in = true;
    await scene.wait(0.6);
    await scene.say([
      'Una sala redonda. En el centro, una bestia con toga de piedra dormita sobre un estrado. Huele a tiza y a ceniza.',
      'Miguel: Antes de despertarlo, la ampliación. Siempre hay una ampliación. Una clase nueva que se mete dentro de las que ya tienes y lo cambia todo.',
      'Miguel: El yunque de ahí tiene tu código entero. Termínalo. Después, el Tribunal.',
    ]);
  },
  entities: [
    lantern('tribunal_1', 110),
    yunque(6, 420, { label: 'Ampliación', before: async (scene) => { if (!stepDone(scene.G.state, 5)) { await scene.say(['El yunque espera tu código del Registro.']); return false; } return true; }, after: async (scene) => {
      await scene.say(['Miguel: Una clase nueva, compuesta, y un método que recibe un objeto y calcula. Si has llegado aquí, has escrito mi examen entero.', 'Miguel: Ahora defiéndelo.']);
    } }),
    gate('t_gate', 520, (S) => stepDone(S, 6)),
    enemy('t_boss', 800, 'tribunal', { boss: true, unique: true, range: 80, battle: { loseText: 'Despertarás en el Atrio. Revisa tus puntos débiles en la pizarra antes de volver.' }, onWin: async (scene) => { scene.G.state.flags.t_boss = true; } }),
    {
      type: 'final', id: 't_final', x: 880, label: 'El sexto sello', promptH: 60, hidden: (S) => !S.flags.t_boss || S.flags.trial1_done,
      interact: async (scene) => conclusion(scene),
      draw: (c, scene, e, cam) => {
        const S = scene.G.state; if (!S.flags.t_boss || S.flags.trial1_done) return;
        const x = Math.round(e.x - cam), g = scene.area.ground;
        c.save(); c.translate(x, g - 30 + Math.sin(scene.t * 2) * 3); c.rotate(Math.PI / 4); c.fillStyle = '#f0d898'; c.fillRect(-5, -5, 10, 10); c.restore();
        glow(c, x, g - 30, 30, 'rgba(240,216,152,ALPHA)', 0.45);
      },
    },
  ],
});

async function conclusion(scene) {
  const G = scene.G, S = G.state, tr = T(S);
  await grantSello(scene, 'tribunal');
  G.audio.music('choir', { fade: 1 });
  const first = S.flags.miguel_first, sar = S.flags.miguel_sareth;
  await scene.say([
    'Miguel cruza la sala y recoge el sexto sello del suelo. Lo sostiene un momento, como si pesara más de lo que parece.',
    'Miguel: Seis. El Tribunal ha probado tus formas con objetos que no habías visto, y se han sostenido. No las recordabas: las construiste.',
    sar === 'nosoy' ? 'Miguel: Dijiste que no eras Sareth. Lo has demostrado. No es lo mismo decirlo que compilarlo.' : 'Miguel: Sareth habría sacado mejor nota. Y habría entendido menos. Prefiero tu nota.',
    first === 'nombre' ? 'Miguel: Al llegar me dijiste tu nombre. No te creí. Ahora el Registro tiene una página nueva.' : 'Miguel: El Registro tiene una página nueva. Tiene tu nombre.',
    'Miguel: Vey.',
    'Ordo: Te ha llamado por tu nombre. En siglos no le he oído hacer eso.',
    'Miguel: No te acostumbres. La Segunda Prueba duerme todavía; cuando despierte, te buscaré. Hasta entonces, la pizarra sigue aquí. Úsala. Un examen se aprueba la semana anterior, no la mañana del examen.',
  ]);
  S.inventory.sello_examinador = 1;
  if (!S.inventory.guja_tribunal) { S.inventory.guja_tribunal = 1; G.ui.toast('Legendario', 'Guja del Tribunal', { icon: 'it_guja_tribunal', life: 5, cyan: true }); }
  G.ui.toast('Sello del Examinador', 'Ventanas de código +15% y cada perfecto devuelve foco', { life: 6, icon: 'crown' });
  S.flags.trial1_done = true;
  tr.done = Date.now();
  G.game.autosave();
  await endCard(G, S);
}
function endCard(G, S) {
  return new Promise((resolve) => {
    const tr = T(S), best = (tr.simulacros || []).reduce((a, s) => Math.max(a, s.nota), 0);
    const ov = el('div', 'doc-ovl');
    ov.innerHTML = `<div class="panel np-stone" style="text-align:center"><div class="np-kick">Las Pruebas de Miguel</div><div class="np-h1">Primera Prueba superada</div><div class="np-div"></div>
      <p style="font-size:calc(var(--u)*5.4);color:var(--ivory-2);line-height:1.5">El Hemiciclo de las Formas te reconoce.<br>Seis sellos · ${S.stats.challenges} retos resueltos · ${S.stats.deaths} caídas${best ? ` · mejor simulacro ${best.toFixed(1)}` : ''}</p>
      <p style="font-size:calc(var(--u)*5);color:var(--bronze)">Puedes seguir practicando en la pizarra del Atrio: diagnóstico, práctica dirigida y simulacros nuevos.</p>
      <div class="np-hints hint"><span><span class="np-key">Enter</span> Continuar</span></div></div>`;
    G.ui.add(ov);
    const off = G.input.onKey((e) => { if (['Enter', 'Escape', 'Space'].includes(e.code)) { off(); ov.remove(); G.input.clear(); resolve(); } });
  });
}
void H; void sleep; void informe;
