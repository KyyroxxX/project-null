// CAPÍTULO III — LAS SALINAS MUDAS.
// Al norte de Vigilia, la gente perdió la voz: NULL no la borró, la Santa de Sal se la llevó «para que nadie se equivoque».
// Las Salinas (funciones de texto, explode) y la Capilla de Sal (switch, explode + implode, una función que devuelve la voz).
import { lantern, chest, note, enemy, barrier, drawGate, npc } from '../common.js';
import { solve } from '../../narrative/puzzles.js';
import { glow } from '../../engine/renderer.js';
import { TASKS } from '../../narrative/ch3tasks.js';

// Una losa de sal con texto grabado: brilla cuando la resuelves
function slab(id, x, label, runFn, isDone) {
  return {
    type: 'slab', id, x, label: (S) => isDone(S) ? 'Leída' : label, promptH: 56,
    interact: async (scene) => {
      if (isDone(scene.G.state)) { await scene.say(['La losa está limpia. Las letras se leen claras.']); return; }
      await runFn(scene);
    },
    draw: (c, scene, e, cam) => {
      const x = Math.round(e.x - cam), g = scene.area.ground, ok = isDone(scene.G.state);
      c.fillStyle = ok ? '#eef1f7' : '#b9bcc8'; c.fillRect(x - 11, g - 34, 22, 34);
      c.fillStyle = ok ? '#dfe3ee' : '#9fa3b2'; c.fillRect(x - 13, g - 37, 26, 4);
      c.fillStyle = ok ? '#7fd6e8' : '#6d7183';
      for (let i = 0; i < 4; i++) c.fillRect(x - 7 + (i % 2) * 2, g - 29 + i * 6, 12 - (i % 2) * 4, 2);
      glow(c, x, g - 22, 32, ok ? 'rgba(127,214,232,ALPHA)' : 'rgba(235,240,255,ALPHA)', ok ? 0.3 : 0.16 + Math.sin(scene.t * 2.2 + x) * 0.06);
    },
  };
}
const gate = (id, x, isOpen) => barrier(id, x, isOpen, (c, scene, e, cam) => drawGate(c, scene, e, cam, isOpen(scene.G.state) ? 1 : 0));
const writes = (who, text) => ({ who, text: `*(escribe en su pizarra de sal)* «${text}»` });

// ═══════════════════ LAS SALINAS MUDAS ═══════════════════
export const SALINAS = {
  name: 'Las Salinas Mudas', sub: 'Aquí las palabras se secan',
  painter: 'salinas', music: 'forest', width: 2300, ground: 252, spawn: 40, vignette: 0.45,
  ambient: { dust: 5 },
  props: [
    { k: 'env.cem.tree1', x: 60 }, { k: 'env.cem.stone1', x: 260 }, { k: 'env.cem.stone3', x: 300 }, { k: 'env.cem.bushL', x: 380 },
    { k: 'env.cem.statue', x: 620 }, { k: 'env.cem.stone2', x: 760 }, { k: 'env.cem.tree3', x: 860 }, { k: 'env.cem.stone4', x: 1080 },
    { k: 'env.cem.tree2', x: 1220, flip: true }, { k: 'env.cem.stone1', x: 1440 }, { k: 'env.cem.stone2', x: 1470 }, { k: 'env.cem.statue', x: 1620, flip: true },
    { k: 'env.cem.tree1', x: 1780, flip: true }, { k: 'env.cem.stone3', x: 2050 }, { k: 'env.cem.tree3', x: 2160, flip: true },
  ],
  pools: [520, 1000, 1500, 2000],
  lights: [{ x: 140, y: 200 }, { x: 1720, y: 200 }],
  exits: [
    { side: 'left', to: 'town', toX: 600 },
    { side: 'right', to: 'capilla', toX: 60, requires: (S) => S.flags.loba_down, blockedText: ['Una manada de lobos blancos vigila el camino a la Capilla. Ordo: Mientras su loba guíe a la manada, por aquí no pasa nadie con voz.'] },
  ],

  async onEnter(scene) {
    const S = scene.G.state;
    if (S.flags.sal_in) return;
    S.flags.sal_in = true;
    await scene.wait(1);
    await scene.say([
      'Una llanura blanca hasta donde alcanza la vista. Lápidas encostradas de sal, árboles secos, charcos quietos como espejos. Y silencio. Un silencio que pesa.',
      { who: 'Vey', text: 'No se oye nada. Ni el viento.' },
      'Ordo: Mira el suelo. Esos cristales no son sal. Son *palabras*. Secas. Alguien les quitó la voz a las palabras y las dejó aquí, como quien tiende la ropa.',
      'Ordo: Funciones de texto, Vey. Aquí vas a tener que limpiar, partir y volver a juntar palabras. La Lengua tiene herramientas para eso.',
    ]);
    scene.G.game.autosave();
  },

  entities: [
    lantern('sal_1', 120),
    note('lore_salinas', 300, 'Las eras de sal', [
      'Eras rectangulares donde antes se secaba el agua del mar. Ahora se secan otras cosas: en cada era hay cristales con forma de letra.',
      'En una se lee, a trozos: _«b..nos d..s»_. En otra, entera y perfecta: _«shhh»_.',
      'Ordo: La única palabra que la sal no ha tocado. Qué casualidad.',
    ]),

    // ── Oriol, el pregonero que perdió la voz ──
    npc('oriol', 470, 'hero@monje.idle', async (scene) => {
      const G = scene.G, S = G.state;
      if (S.flags.ch3_done) { await scene.say(['Oriol: ¡SE VENDE SAL! ¡LLEGA LA MAREA! ¡Y MAÑANA LLOVERÁ, O NO, PERO LO DIRÉ IGUAL! *(Se ríe hasta toser.)* Perdona. Es que tengo cuarenta años de pregones atrasados.']); return; }
      if (!S.flags.oriol_met) {
        S.flags.oriol_met = true;
        await scene.say([
          'Un hombre con hábito de monje y una campana de pregonero colgada del cinto. Al verte abre la boca, grita con todas sus fuerzas… y no sale nada. Solo un poco de polvo blanco.',
          'Saca una pizarra de sal y escribe deprisa.',
          writes('Oriol', 'Soy Oriol. Pregonero de las Salinas. Era. Ahora no pregono nada.'),
          writes('Oriol', 'Vino una Santa. Alas de sal. Dijo que las palabras hacen daño, que quien no habla no se equivoca. Y nos quitó la voz. A todos. Por nuestro bien.'),
          'Ordo: _Alas de sal y una moral muy cómoda. Me suena a los amigos de Aldric._',
          writes('Oriol', 'Mira. Ni escribir puedo bien: la sal se come las letras.'),
        ]);
      }
      if (!S.flags.sal_mensaje) {
        const r = await solve(scene, TASKS.mensaje);
        if (!r.ok) { await scene.say([writes('Oriol', 'Da igual. Tengo toda la eternidad para no decir nada.')]); return; }
        S.flags.sal_mensaje = true;
        G.game.codex('cadenas', 'Funciones de texto');
        await scene.say([
          'Oriol lee su propia frase, limpia, y se queda mirándola mucho rato.',
          writes('Oriol', 'La sal se llevó nuestras voces. Sí. Eso quería decir. Hacía mucho que nadie entendía lo que escribo.'),
          writes('Oriol', 'Las lápidas de ahí delante tienen los nombres de los que callaron primero. La sal los ha revuelto. Si los arreglas, la reja se abre: así de tontas son las rejas aquí.'),
        ]);
        G.game.autosave();
        return;
      }
      if (!S.flags.loba_down) { await scene.say([writes('Oriol', 'Mi último pregón está grabado más adelante. Y la loba blanca guarda el camino de la Capilla. Cuidado: muerde en silencio.')]); return; }
      await scene.say([writes('Oriol', 'La Capilla. Allí está ella. Si le devuelves la voz a alguien… que sea a mí el primero, ¿vale? Es broma. No lo es.')]);
    }, { face: -1 }),

    slab('sal_lapidas', 700, 'Las lápidas', async (scene) => {
      const G = scene.G, S = G.state;
      if (!S.flags.sal_mensaje) { await scene.say(['Lápidas con nombres escritos de cualquier manera: «sAlMA», «ORIOL», «teo». Ordo: Antes habla con el monje. Bueno, «habla».']); return; }
      const r = await solve(scene, TASKS.lapida);
      if (!r.ok) return;
      S.flags.sal_lapida = true;
      G.audio.play('lock', { vol: 0.6 });
      await scene.say(['Los nombres se ordenan solos sobre la piedra. La reja de sal se agrieta y cae en polvo.', 'Ordo: Primero minúsculas, luego la primera en mayúscula. Las funciones se encadenan: la de dentro va primero.']);
    }, (S) => S.flags.sal_lapida),
    gate('sal_reja', 800, (S) => S.flags.sal_lapida),

    enemy('lobos1', 960, 'lobo_sal', { group: ['lobo_sal', 'lobo_sal'], range: 50, battle: { concepts: ['cadenas', 'explode'] } }),
    enemy('craneo1', 1160, 'craneo_sal', { range: 40, battle: { concepts: ['cadenas', 'switch'] } }),

    slab('sal_pregon', 1340, 'El último pregón', async (scene) => {
      const G = scene.G, S = G.state;
      await scene.say(['Una losa alta con un solo texto largo, sin espacios entre noticia y noticia: solo barras.', 'Ordo: El último pregón de Oriol. Lo grabó el día que se quedó mudo. Para leerlo hay que *partirlo*: `explode` corta un texto por cada separador y te da un array.']);
      const r = await solve(scene, TASKS.pregon);
      if (!r.ok) return;
      S.flags.sal_pregon = true;
      G.game.codex('explode', 'explode e implode');
      G.game.addItem('eter', 2);
      await scene.say(['«1. Llega la marea. 2. Se vende sal. 3. Nadie habla.»', 'Ordo: La tercera noticia la grabó con la letra temblando. Fue la última que pudo dar.']);
      G.game.autosave();
    }, (S) => S.flags.sal_pregon),

    enemy('lobos2', 1540, 'lobo_sal', { group: ['lobo_sal', 'lobo_sal', 'lobo_sal'], range: 50, battle: { concepts: ['explode', 'cadenas'] } }),
    lantern('sal_2', 1720),
    enemy('loba', 1920, 'loba_blanca', { range: 30, unique: true, boss: true, music: 'boss', battle: { concepts: ['cadenas', 'explode'] },
      onWin: async (scene) => {
        const S = scene.G.state;
        S.flags.loba_down = true;
        S.inventory.pizarra_sal = 1;
        scene.G.ui.toast('Reliquia', 'Pizarra de Sal · las ventanas de código duran más', { life: 4.5 });
      } }),
    gate('sal_paso', 2020, (S) => S.flags.loba_down),
    chest('sal_c1', 2120, { items: { tonico: 2 }, ecos: 150, gear: ['sable_salino', 'cota_sal', 'anillo_escarcha'] }),
    note('lore_capilla', 2220, 'Camino de la Capilla', [
      'Un poste con una flecha de madera. Alguien ha tachado el nombre y escrito encima, en sal: _«Capilla del Silencio. Se ruega no hablar.»_',
      'Ordo: Se ruega. Qué educada es la tiranía cuando quiere.',
    ]),
  ],
};

// ═══════════════════ LA CAPILLA DE SAL ═══════════════════
export const CAPILLA = {
  name: 'La Capilla de Sal', sub: 'Se ruega no hablar',
  painter: 'hemiciclo', music: 'archive', width: 1800, ground: 246, spawn: 40, vignette: 0.6,
  veil: 'rgba(225,230,242,.30)', panels: ['window', 'column', 'altar', 'column', 'window', 'gargoyle'],
  shafts: [200, 700, 1250], rails: [480, 1060],
  ambient: { dust: 4 },
  lights: [{ x: 300, y: 150, c: 'rgba(220,235,255,ALPHA)' }, { x: 1000, y: 150, c: 'rgba(220,235,255,ALPHA)' }, { x: 1500, y: 140, r: 80, c: 'rgba(230,236,255,ALPHA)', a: 0.35 }],
  exits: [
    { side: 'left', to: 'salinas', toX: 2240 },
    { side: 'right', to: 'moldes', toX: 60, requires: (S) => S.flags.ch3_done, blockedText: ['Detrás del altar solo hay sal, compacta como roca.'] },
  ],

  async onEnter(scene) {
    const S = scene.G.state;
    if (S.flags.cap_in) return;
    S.flags.cap_in = true;
    await scene.wait(1);
    await scene.say([
      'Una capilla entera de sal: columnas, bancos, vidrieras. La luz entra blanca y no hace sombra.',
      'Ordo: Huele a incienso y a mar. Y a alguien que conozco.',
    ]);
    scene.G.game.autosave();
  },

  entities: [
    lantern('cap_1', 110),

    // ── Aldric, mudo en la casa de su propio dios ──
    npc('aldric_cap', 380, 'npc.bearded.idle', async (scene) => {
      const S = scene.G.state;
      if (!S.flags.aldric_cap) {
        S.flags.aldric_cap = true;
        await scene.say([
          'El Hermano Aldric está de rodillas en un banco. Te ve, se levanta, abre la boca… y no sale nada.',
          'Se señala la garganta. Luego el altar. Luego, despacio, escribe con el dedo en el polvo de sal del banco.',
          writes('Aldric', 'Vine a dar gracias. La Santa es enviada del Compilador. Le pedí que me hiciera digno de Él.'),
          writes('Aldric', 'Me hizo digno. Ya no me equivoco. Ya no digo nada.'),
          { who: 'Vey', text: '¿Y eso es lo que querías?' },
          'Aldric tarda mucho en escribir la respuesta. Al final solo pone: _«No lo sé.»_',
          'Ordo: _Es la primera frase sincera que le oigo. Bueno, que le leo._',
        ]);
        return;
      }
      await scene.say(['Aldric señala el cepillo de ofrendas y después tu mano, como diciendo: «tú sabes escribir; yo ya no me atrevo».']);
    }, { face: -1, showIf: (S) => !S.flags.ch3_done }),

    slab('cap_ofrendas', 560, 'El cepillo de ofrendas', async (scene) => {
      const G = scene.G, S = G.state;
      await scene.say(['Un cepillo de ofrendas de sal maciza, con una cerradura que pregunta qué le das. Debajo, grabado: _«switch ($ofrenda)»_.', 'Ordo: Un switch compara un valor con varios casos. Si dos casos hacen lo mismo, se ponen seguidos y comparten el bloque. Y cada bloque termina en `break`.']);
      const r = await solve(scene, TASKS.ofrendas);
      if (!r.ok) return;
      S.flags.cap_ofrendas = true;
      G.game.codex('switch', 'switch');
      G.audio.play('lock', { vol: 0.7 });
      await scene.say(['El cepillo se abre. Dentro no hay monedas: hay cientos de cristalitos, cada uno con una voz dentro. Zumban.', 'La reja del coro se levanta.']);
      G.game.autosave();
    }, (S) => S.flags.cap_ofrendas),
    gate('cap_reja', 680, (S) => S.flags.cap_ofrendas),

    enemy('craneos', 820, 'craneo_sal', { group: ['craneo_sal', 'craneo_sal'], range: 40, battle: { concepts: ['switch', 'cadenas'] } }),
    enemy('lobos3', 1000, 'lobo_sal', { group: ['lobo_sal', 'lobo_sal'], range: 50, battle: { concepts: ['explode', 'switch'] } }),

    slab('cap_voces', 1140, 'El registro de voces', async (scene) => {
      const G = scene.G, S = G.state;
      await scene.say(['Un libro de sal abierto sobre un facistol: todas las voces que la Santa se llevó, apuntadas en una sola línea, en mayúsculas y minúsculas al azar.']);
      const r = await solve(scene, TASKS.voces);
      if (!r.ok) return;
      S.flags.cap_voces = true;
      await scene.say(['«Oriol, Nadia, Bruno.» Al leerlos bien escritos, tres cristales del cepillo se encienden a la vez.', 'Ordo: Partir, arreglar cada pieza y volver a juntar. Eso es casi todo lo que se hace con texto, Vey. En este mundo y en el otro.']);
    }, (S) => S.flags.cap_voces),
    lantern('cap_2', 1250),

    slab('cap_atril', 1380, 'El atril de la Santa', async (scene) => {
      const G = scene.G, S = G.state;
      if (!S.flags.cap_voces) { await scene.say(['Un atril vacío frente al altar. Ordo: Antes, el registro de voces. Necesitamos saber qué se ha llevado.']); return; }
      await scene.say([
        'El atril tiene grabada una función a medio escribir: _function pronunciar($voz)_. Debajo, todas las voces cristalizadas, con sal entre letra y letra.',
        'Ordo: Si escribes esa función, cualquier voz cristalizada podrá volver a decirse. Y la Santa lo va a notar.',
      ]);
      const r = await solve(scene, TASKS.pronunciar);
      if (!r.ok) return;
      S.flags.cap_atril = true;
      G.audio.music(null, { fade: 1 });
      G.renderer.flash('#ffffff', 0.5); G.renderer.shake(5, 1.4);
      await scene.wait(1);
      await scene.say([
        'El atril brilla. En el cepillo, cientos de cristales empiezan a zumbar a la vez, como un enjambre.',
        'Sobre el altar, la sal se levanta. Primero un ala. Luego otra.',
        'Santa: Shhh. ¿Quién está haciendo tanto ruido en mi casa?',
      ]);
      G.game.autosave();
    }, (S) => S.flags.cap_atril),

    // ── La Santa de Sal ──
    {
      type: 'trigger', id: 'santa_trigger', x: 1540,
      draw: (c, scene, e, cam) => { const S = scene.G.state; if (!S.flags.cap_atril || S.flags.santa_down) return; glow(c, e.x + 30 - cam, scene.area.ground - 90, 100, 'rgba(235,240,255,ALPHA)', 0.25 + Math.sin(scene.t * 1.5) * 0.07); },
      tick: async (scene) => {
        const S = scene.G.state;
        if (!S.flags.cap_atril || S.flags.santa_down || scene.player.x < 1520 || scene.battling) return;
        scene.battling = true;
        scene.G.game.battle({
          enemies: ['santa_sal'], advantage: 'none', areaId: 'capilla', x: 1500, face: 1, boss: true,
          onWin: async () => { S.flags.santa_down = true; S.defeated['capilla:santa_sal'] = 'forever'; },
          afterWin: async (sc) => {
            const { chapter3End } = await import('../../narrative/chapter3.js');
            await chapter3End(sc);
          },
        });
      },
    },
  ],
};
