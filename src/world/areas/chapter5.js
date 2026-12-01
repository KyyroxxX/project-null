// CAPÍTULO V — LA DECLARACIÓN. El final del Libro I.
// Tras los hornos de la Fundición, una escalera sube a la montaña: el Camino del Silencio y el Templo del Compilador.
// Síntesis de todo lo aprendido con objetos: parámetros tipados, devolver el objeto, === frente a ==,
// contar coincidencias y, al final, la clase de Vey.
import { lantern, chest, note, enemy, barrier, drawGate, npc } from '../common.js';
import { solve } from '../../narrative/puzzles.js';
import { glow } from '../../engine/renderer.js';
import { TASKS } from '../../narrative/ch5tasks.js';

// Un atril de piedra con una página encima
function lectern(id, x, label, runFn, isDone, color = 'rgba(243,234,210,ALPHA)') {
  return {
    type: 'lectern', id, x, label: (S) => isDone(S) ? 'Escrito' : label, promptH: 56,
    interact: async (scene) => {
      if (isDone(scene.G.state)) { await scene.say(['La página está escrita. La tinta todavía brilla.']); return; }
      await runFn(scene);
    },
    draw: (c, scene, e, cam) => {
      const x = Math.round(e.x - cam), g = scene.area.ground, ok = isDone(scene.G.state);
      c.fillStyle = '#2a2430'; c.fillRect(x - 4, g - 30, 8, 30); c.fillRect(x - 10, g - 4, 20, 4);
      c.fillStyle = '#3a3242'; c.beginPath(); c.moveTo(x - 14, g - 30); c.lineTo(x + 14, g - 34); c.lineTo(x + 14, g - 28); c.lineTo(x - 14, g - 24); c.fill();
      c.fillStyle = ok ? '#f3ead2' : '#9a8f86'; c.fillRect(x - 11, g - 34, 10, 7); c.fillRect(x + 1, g - 35, 10, 7);
      glow(c, x, g - 32, 34, ok ? 'rgba(127,214,232,ALPHA)' : color, ok ? 0.32 : 0.16 + Math.sin(scene.t * 2 + x) * 0.06);
    },
  };
}
const gate = (id, x, isOpen) => barrier(id, x, isOpen, (c, scene, e, cam) => drawGate(c, scene, e, cam, isOpen(scene.G.state) ? 1 : 0));

// ═══════════════════ EL CAMINO DEL SILENCIO ═══════════════════
export const CAMINO = {
  name: 'El Camino del Silencio', sub: 'Todo lo que has vivido sube contigo',
  painter: 'cumbre', music: 'title', width: 2100, ground: 250, spawn: 40, vignette: 0.55,
  ambient: { ember: 2, leaf: 1 },
  lights: [{ x: 150, y: 200 }, { x: 1420, y: 200 }],
  exits: [
    { side: 'left', to: 'fundicion', toX: 1840 },
    { side: 'right', to: 'silencio', toX: 60, requires: (S) => S.flags.sareth_down, blockedText: ['Sareth bloquea el último tramo de escalera. No parece tener prisa.'] },
  ],

  async onEnter(scene) {
    const S = scene.G.state;
    if (S.flags.cam_in) return;
    S.flags.cam_in = true;
    await scene.wait(1);
    await scene.say([
      'La escalera de la Fundición sale a la ladera de una montaña. Atardece. Desde aquí se ve todo el camino: el Archivo, Vigilia de noche, las Salinas blancas, las luces de la Ciudad de los Moldes.',
      'Ordo: Mira cuánto has andado. Para alguien que no existía, no está mal.',
      { who: 'Vey', text: 'Arriba está el Templo.' },
      'Ordo: El Silencio. Donde el Compilador corrige. Nadie que haya subido ha bajado con su clase entera. Pero nadie había subido sin clase, así que… técnicamente tenemos ventaja.',
    ]);
    scene.G.game.autosave();
  },

  entities: [
    lantern('cam_1', 120),
    note('lore_camino', 300, 'Huellas en la piedra', [
      'Cientos de huellas talladas en la roca, subiendo. Ninguna bajando.',
      'Al lado de una, alguien grabó con un clavo: _«Subo a que me corrijan. Ojalá quede algo.»_',
      'Ordo: Gente que subió a pedir que le quitaran los errores. Como Aldric. Como Imelda, en el fondo.',
    ]),

    lectern('cam_recuerdos', 520, 'Tus recuerdos', async (scene) => {
      const G = scene.G, S = G.state;
      await scene.say([
        'Al pararte a respirar, notas que se te caen cosas de los bolsillos. Una campanilla. Una tiza. Un cristal de sal. Un molde pequeño de farol.',
        'Ordo: Tus recuerdos. El Compilador los está soltando de ti, uno a uno, para que llegues vacío. Guárdalos en algo que no se pueda vaciar tan fácil.',
      ]);
      const r = await solve(scene, TASKS.recuerdos);
      if (!r.ok) return;
      S.flags.cam_recuerdos = true;
      G.game.codex('tipado', 'Parámetros tipados e identidad');
      await scene.say(['Los recuerdos dejan de caerse. Pesan, pero es un peso bueno.', 'Ordo: `Recuerdo $r`: el parámetro solo acepta recuerdos. Si el Compilador intenta colarte otra cosa, PHP se queja. Por una vez, la queja juega a tu favor.']);
      G.game.autosave();
    }, (S) => S.flags.cam_recuerdos),
    gate('cam_reja', 640, (S) => S.flags.cam_recuerdos),

    enemy('ecos1', 820, 'lobo_sal', { group: ['lobo_sal', 'segundo_perdido', 'segundo_perdido'], range: 50, battle: { concepts: ['array_objetos', 'tipado'] } }),
    enemy('ecos2', 1060, 'craneo_sal', { group: ['craneo_sal', 'instancia'], range: 40, battle: { concepts: ['comparar_objetos', 'clases'] } }),

    lectern('cam_primero', 1240, 'El recuerdo más antiguo', async (scene) => {
      const G = scene.G, S = G.state;
      if (!S.flags.cam_recuerdos) { await scene.say(['Ordo: Primero guarda tus recuerdos.']); return; }
      await scene.say(['Ordo: El Compilador va a preguntarte quién eras al principio. Busca tu recuerdo más antiguo. Y devuélvelo entero: no solo lo que dice, también de cuándo es.']);
      const r = await solve(scene, TASKS.primero);
      if (!r.ok) return;
      S.flags.cam_primero = true;
      G.game.codex('comparar_objetos', 'Devolver un objeto');
      await scene.say(['«Hola, mundo». Capítulo 1. Lo primero que dijiste en el Archivo Hundido, delante de una puerta muda.', 'Ordo: Lo recuerdo. Te temblaba la voz.', { who: 'Vey', text: 'Tú no tienes ojos, Ordo.' }, 'Ordo: Tengo índice. Y está todo anotado.']);
      G.game.autosave();
    }, (S) => S.flags.cam_primero),

    lantern('cam_2', 1420),
    chest('cam_c1', 1520, { items: { tonico: 3, eter: 2 }, ecos: 250, gear: ['pica_escarcha', 'grebas_vigia', 'botas_ceniza', 'colgante_llave'] }),
    enemy('sareth', 1720, 'sareth', { range: 30, unique: true, boss: true, music: 'boss',
      battle: {
        concepts: ['tipado', 'comparar_objetos'],
        // de vuelta en el camino (la escena de exploración sabe hablar; la de combate, no)
        afterWin: async (scene) => {
          await scene.say([
            'Sareth: Sube. Te sigo.',
            { who: 'Vey', text: '¿Por qué?' },
            'Sareth: Porque si de verdad sabes escribir algo que no se borre… quiero verlo. Y porque, si te equivocas, alguien tendrá que liberar lo que quede de ti. Mejor yo que él.',
          ]);
        },
      },
      onWin: (scene) => { scene.G.state.flags.sareth_down = true; } }),
    gate('cam_paso', 1820, (S) => S.flags.sareth_down),
  ],
};

// ═══════════════════ EL TEMPLO DEL SILENCIO ═══════════════════
export const SILENCIO = {
  name: 'El Templo del Silencio', sub: 'Aquí se corrige',
  painter: 'hemiciclo', music: 'ambDungeon', width: 1800, ground: 246, spawn: 40, vignette: 0.75,
  veil: 'rgba(4,3,8,.52)', panels: ['window', 'column', 'altar', 'column', 'window', 'torch'],
  shafts: [260, 900, 1500], rails: [560, 1180],
  ambient: { dust: 3 },
  lights: [{ x: 300, y: 150, c: 'rgba(243,234,210,ALPHA)', a: 0.22 }, { x: 1100, y: 150, c: 'rgba(243,234,210,ALPHA)', a: 0.22 }, { x: 1560, y: 130, r: 100, c: 'rgba(243,234,210,ALPHA)', a: 0.3 }],
  exits: [
    { side: 'left', to: 'camino', toX: 2040 },
    { side: 'right', to: null, requires: () => false, blockedText: ['Detrás del Compilador no hay nada. Ni siquiera pared.'] },
  ],

  async onEnter(scene) {
    const S = scene.G.state;
    if (S.flags.sil_in) return;
    S.flags.sil_in = true;
    await scene.wait(1);
    await scene.say([
      'Dentro del Templo no suena nada. Ni tus pasos, ni tu respiración, ni la llama de Ordo. Es como caminar dentro de una página en blanco.',
      'Sareth: *(en voz baja, aunque aquí no hace falta)* Todo lo que se corrigió en el Códice pasó por esta sala. Mi clase también.',
    ]);
    scene.G.game.autosave();
  },

  entities: [
    lantern('sil_1', 100),
    npc('sareth_sil', 240, 'hero@ceniza.idle', async (scene) => {
      const S = scene.G.state;
      await scene.say([S.flags.sil_sareth ? 'Sareth: Mi memoria no se borra. Hacía siglos que no tenía nada que no se pudiera perder. Es… incómodo. Me gusta.' : 'Sareth: El espejo, el libro, la página. Él te esperará al final. No corras: aquí lo que cuenta es escribir bien.']);
    }, { face: 1, showIf: (S) => !S.flags.ch5_done }),

    lectern('sil_doble', 420, 'El espejo', async (scene) => {
      const G = scene.G, S = G.state;
      await scene.say(['Un espejo de cuerpo entero. Tu reflejo te mira… y sale del espejo. Mismo pelo, misma capa, misma cara.', 'Ordo: Una copia. El Compilador sustituye a los que no le gustan por copias que se portan mejor. Demuestra que sabes cuál de los dos eres.']);
      const r = await solve(scene, TASKS.doble);
      if (!r.ok) return;
      S.flags.sil_doble = true;
      G.audio.play('crit', { vol: 0.7, rate: 1.4 }); G.renderer.flash('#ffffff', 0.25);
      await scene.say(['La copia se encoge de hombros, se da la vuelta y vuelve a entrar en el espejo. El espejo se agrieta.', 'Sareth: `===`. Ojalá me lo hubiera enseñado alguien antes.']);
      G.game.autosave();
    }, (S) => S.flags.sil_doble),
    gate('sil_reja', 540, (S) => S.flags.sil_doble),

    lectern('sil_libro', 760, 'El libro de correcciones', async (scene) => {
      const G = scene.G, S = G.state;
      await scene.say(['Un libro enorme abierto sobre un atril: el libro de correcciones del Compilador. Cada línea es alguien a quien borró.', 'Sareth: Mira cuántas veces aparezco. Quiero saberlo. Y cuéntalo bien: hubo otros que se llamaban como yo.']);
      const r = await solve(scene, TASKS.borrados);
      if (!r.ok) return;
      S.flags.sil_libro = true;
      await scene.say(['Dos veces. Sareth fue borrado dos veces: la primera, su clase; la segunda, el recuerdo de haberla escrito.', 'Sareth: …Dos. Creía que había sido una. La segunda no la recordaba, claro. Para eso sirve.']);
      G.game.autosave();
    }, (S) => S.flags.sil_libro),

    lectern('sil_sareth', 980, 'La clase de Sareth', async (scene) => {
      const G = scene.G, S = G.state;
      if (!S.flags.sil_libro) { await scene.say(['Una página en blanco con un nombre arriba: Sareth. Sareth: Antes, el libro.']); return; }
      await scene.say(['Sareth: Si vas a reescribirme… solo una cosa. Que mi memoria no se pueda vaciar. Lo demás me da igual.']);
      const r = await solve(scene, TASKS.sareth);
      if (!r.ok) return;
      S.flags.sil_sareth = true;
      S.inventory.memoria_sareth = 1;
      G.ui.toast('Reliquia', 'Memoria de Sareth · las pistas no cuestan foco y las ventanas duran más', { life: 4.5 });
      await scene.say(['Sareth toca la página. Las letras que se le caían dejan de caerse.', 'Sareth: Toma. *(Te da una tira de pergamino.)* Era lo único que había guardado de mi primera clase. Ya no lo necesito: ahora la tengo entera.']);
      G.game.autosave();
    }, (S) => S.flags.sil_sareth),

    lantern('sil_2', 1140),

    lectern('sil_pagina', 1320, 'La primera página', async (scene) => {
      const G = scene.G, S = G.state;
      if (!S.flags.sil_sareth) { await scene.say(['Un atril vacío esperando una página. Ordo: Todavía no. Primero, lo de Sareth.']); return; }
      await scene.say([
        'Sobre el último atril está la primera página del Registro. La misma que viste en la Fortaleza del Umbral, con la misma línea:',
        '`$nombre = null; // pendiente de declarar`',
        'Ordo: Yo escribí esa línea. Me ordenaron reservarla para alguien que tendría que declararse a sí mismo. Ahora sé quién firmó la orden.',
        'Ordo: C. S. Él dejó la línea sin terminar. Escríbela tú. Entera.',
      ]);
      const r = await solve(scene, TASKS.declaracion);
      if (!r.ok) return;
      S.flags.sil_pagina = true;
      G.audio.music(null, { fade: 1 });
      G.renderer.flash('#f3ead2', 0.5); G.renderer.shake(4, 1.6);
      await scene.wait(1);
      await scene.say([
        'La página absorbe la tinta. Durante un segundo, todo el Templo suena: tus pasos, tu respiración, la llama de Ordo, la espada de Sareth al rozar el suelo.',
        'Y luego, al fondo, algo enorme y encapuchado levanta la cabeza para leer lo que has escrito.',
        'Sareth: Ya viene. Ahora no te va a corregir. Te va a *retirar*.',
      ]);
      G.game.autosave();
    }, (S) => S.flags.sil_pagina),

    // ── El Compilador Silencioso ──
    {
      type: 'trigger', id: 'compilador_trigger', x: 1500,
      draw: (c, scene, e, cam) => { const S = scene.G.state; if (!S.flags.sil_pagina || S.flags.compilador_down) return; glow(c, e.x + 40 - cam, scene.area.ground - 90, 120, 'rgba(243,234,210,ALPHA)', 0.25 + Math.sin(scene.t * 1.2) * 0.07); },
      tick: async (scene) => {
        const S = scene.G.state;
        if (!S.flags.sil_pagina || S.flags.compilador_down || scene.player.x < 1480 || scene.battling) return;
        scene.battling = true;
        scene.G.game.battle({
          enemies: ['compilador'], advantage: 'none', areaId: 'silencio', x: 1440, face: 1, boss: true,
          onWin: async () => { S.flags.compilador_down = true; S.defeated['silencio:compilador'] = 'forever'; },
          afterWin: async (sc) => {
            const { chapter5End } = await import('../../narrative/chapter5.js');
            await chapter5End(sc);
          },
        });
      },
    },
  ],
};
