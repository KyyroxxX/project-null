// CAPÍTULO II — EL BUCLE DE VIGILIA.
// La Torre del Reloj (if y %, while, for) y la Vigilia de las 18:50, una calle que se repite
// hasta que alguien escribe la condición de salida (arrays y foreach, funciones, el bucle que termina).
// Imelda, la relojera, paró el tiempo para que su marido no muriera a las siete. Sareth le dio el código.
import { lantern, chest, note, enemy, barrier, drawGate, npc } from '../common.js';
import { solve } from '../../narrative/puzzles.js';
import { glow } from '../../engine/renderer.js';
import { TASKS } from '../../narrative/ch2tasks.js';


// Un mecanismo del reloj: engranaje de latón que se pone a girar cuando lo resuelves
function mechanism(id, x, label, runFn, isDone) {
  return {
    type: 'mechanism', id, x, label: (S) => isDone(S) ? 'En marcha' : label, promptH: 62,
    interact: async (scene) => {
      if (isDone(scene.G.state)) { await scene.say(['El mecanismo gira con un tictac limpio.']); return; }
      await runFn(scene);
    },
    draw: (c, scene, e, cam) => {
      const x = Math.round(e.x - cam), g = scene.area.ground, ok = isDone(scene.G.state);
      c.fillStyle = '#2b2116'; c.fillRect(x - 3, g - 30, 6, 30);
      const a = ok ? scene.t * 2 : Math.sin(scene.t * 9) * 0.05;
      c.save(); c.translate(x, g - 34); c.rotate(a);
      c.fillStyle = ok ? '#d8a657' : '#7a5a34';
      for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.fillRect(-2, -14, 4, 5); }
      c.beginPath(); c.arc(0, 0, 10, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1a130c'; c.beginPath(); c.arc(0, 0, 3, 0, Math.PI * 2); c.fill();
      c.restore();
      glow(c, x, g - 34, 30, ok ? 'rgba(191,241,251,ALPHA)' : 'rgba(216,166,87,ALPHA)', ok ? 0.3 : 0.16 + Math.sin(scene.t * 2.4) * 0.06);
    },
  };
}
const gate = (id, x, isOpen) => barrier(id, x, isOpen, (c, scene, e, cam) => drawGate(c, scene, e, cam, isOpen(scene.G.state) ? 1 : 0));
const ch2 = (S) => (S.ch2 = S.ch2 || { iter: 1 });

// ═══════════════════ LA TORRE DEL RELOJ ═══════════════════
export const TORRE = {
  name: 'La Torre del Reloj', sub: 'Cuarenta años a las siete menos diez',
  painter: 'torre', music: 'keep', width: 2100, ground: 250, spawn: 40, vignette: 0.75,
  ambient: { dust: 4 },
  running: () => false,
  gears: [
    { x: 180, y: 70, r: 46, dir: 1 }, { x: 255, y: 120, r: 26, dir: -1, teeth: 8 }, { x: 520, y: 40, r: 70, dir: -1, teeth: 14, f: 0.25 },
    { x: 860, y: 96, r: 38, dir: 1 }, { x: 1180, y: 50, r: 84, dir: 1, teeth: 16, f: 0.25 }, { x: 1300, y: 140, r: 30, dir: -1, teeth: 9 },
    { x: 1620, y: 70, r: 54, dir: -1, teeth: 12 }, { x: 1980, y: 110, r: 40, dir: 1 },
  ],
  modules: [
    { k: 'arch', x: 0 }, { k: 'torches', x: 110 }, { k: 'stairs', x: 300 }, { k: 'window', x: 560 }, { k: 'pillarA', x: 760 },
    { k: 'torches', x: 900 }, { k: 'stairs', x: 1080 }, { k: 'window', x: 1320 }, { k: 'pillarB', x: 1480 }, { k: 'torches', x: 1640 },
    { k: 'stairs', x: 1800 }, { k: 'arch', x: 2000 },
  ],
  shafts: [420, 1100, 1700],
  lights: [{ x: 180, y: 150 }, { x: 980, y: 150 }, { x: 1720, y: 150 }],
  exits: [
    { side: 'left', to: 'town', toX: 1300 },
    { side: 'right', to: 'bucle', toX: 40, requires: (S) => S.flags.pendulo_down, blockedText: ['Una plancha de bronce, inmóvil, cierra la escalera. Ordo: Algo arriba sigue oscilando. Mientras ese péndulo no pare, esto no se abre.'] },
  ],

  async onEnter(scene) {
    const S = scene.G.state;
    if (S.flags.torre_in) return;
    S.flags.torre_in = true;
    await scene.wait(0.8);
    await scene.say([
      'Dentro de la Torre todo está quieto y, sin embargo, todo tiembla: cada engranaje empuja al siguiente un pelo, y el siguiente le devuelve el empujón.',
      'Ordo: Una máquina entera esforzándose por no avanzar. Nunca había visto algo tan cansado.',
      { who: 'Vey', text: 'Alguien la paró a propósito.' },
      'Ordo: Alguien la *escribió* así. Mira los ejes: tienen código grabado. Vamos a leerlo.',
    ]);
    scene.G.game.autosave();
  },

  entities: [
    lantern('torre_1', 130),
    note('lore_gremio', 300, 'Placa del Gremio', [
      'Una placa de latón atornillada a la pared: _«Gremio de Relojeros de Vigilia. Maestra: Imelda Ossel.»_',
      'Debajo, más pequeño, grabado a mano: _«Un reloj solo hace dos cosas: comprobar y avanzar. Si deja de hacer una, deja de ser reloj.»_',
    ]),

    // ── El péndulo pequeño: if / else y el resto de la división ──
    mechanism('torre_pendulo', 500, 'El péndulo pequeño', async (scene) => {
      const G = scene.G, S = G.state;
      if (!S.flags.torre_pendulo_intro) {
        S.flags.torre_pendulo_intro = true;
        await scene.say([
          'Un péndulo de muestra, del tamaño de una mano, colgado frente a una puerta de rejas. Está quieto a mitad de camino.',
          'Ordo: Los relojeros lo usaban para enseñar a los aprendices. Un péndulo solo sabe una cosa: si el segundo es *par*, va a un lado; si es *impar*, al otro.',
          'Ordo: El operador `%` da el resto de una división. `7 % 2` es 1; `8 % 2` es 0. Si el resto entre dos es cero, el número es par.',
        ]);
      }
      const r = await solve(scene, TASKS.pendulo);
      if (!r.ok) return;
      S.flags.torre_pendulo = true;
      G.game.codex('condicionales', 'if / elseif / else');
      G.audio.play('lock', { vol: 0.7 }); G.renderer.shake(2, 0.4);
      await scene.say(['El péndulo pequeño empieza a oscilar. Tic. Tac. La reja se levanta con un chirrido de cuarenta años.', 'Ordo: Primera regla del reloj: *comprobar*. Ya va una.']);
    }, (S) => S.flags.torre_pendulo),
    gate('torre_reja', 640, (S) => S.flags.torre_pendulo),

    enemy('campanero1', 800, 'campanero', { range: 50 }),
    enemy('segundos1', 980, 'segundo_perdido', { group: ['segundo_perdido', 'segundo_perdido', 'segundo_perdido'], range: 40 }),

    // ── Imelda, la relojera ──
    npc('imelda', 1160, 'en.halo', async (scene) => {
      const G = scene.G, S = G.state;
      if (!S.flags.imelda_met) {
        S.flags.imelda_met = true;
        await scene.say([
          'Una mujer translúcida, con un delantal de cuero lleno de herramientas, intenta apretar un tornillo. La llave le atraviesa la mano.',
          'Imelda: Ah. Otro. ¿Te manda el Gremio? Diles que el reloj funciona perfectamente. Hace *exactamente* lo que le pedí.',
          { who: 'Vey', text: '¿Y qué le pediste?' },
          'Imelda: Que no llegaran las siete.',
          'Ordo: _Es ella. Ella paró Vigilia._',
          'Imelda: Mi marido, Tomás, se ponía enfermo una tarde de otoño. El médico dijo «no pasará de las siete». Así que hice que las siete no pasaran. Un hombre amable me enseñó cómo. Me dio el código entero; yo solo tuve que grabarlo.',
          'Imelda: Funcionó. Cuarenta años a su lado. Él no envejece, yo no envejezco… aunque yo me estoy… *(se mira la mano, que deja ver el engranaje de detrás)* …gastando un poco.',
          'Imelda: Si quieres subir, tendrás que ayudarme con los engranajes del tambor. Se me escapan las cuentas. Las vueltas, ¿sabes? Ya no sé cuántas llevo.',
        ]);
      }
      if (!S.flags.torre_engranajes) {
        const r = await solve(scene, TASKS.tambor);
        if (!r.ok) { await scene.say(['Imelda: No te preocupes. Tengo tiempo. Es lo único que tengo.']); return; }
        S.flags.torre_engranajes = true;
        G.game.codex('bucles', 'while y do…while');
        G.audio.play('heavy', { vol: 0.6 }); G.renderer.shake(2, 0.5);
        await scene.say([
          'Imelda: Cuatro, una, seis… las cuentas salen. Hacía mucho que nadie me ayudaba a contar.',
          'Imelda: ¿Ves? Un `while` es solo eso: preguntar y avanzar. Preguntar y avanzar. Si olvidas avanzar, preguntas lo mismo para siempre.',
          'Ordo: _Lo dice sin oírse._',
          'Imelda: Las campanas están más arriba. Y el péndulo grande… ten cuidado con él. Desde que el reloj se paró, está enfadado.',
        ]);
        G.game.autosave();
        return;
      }
      if (!S.flags.pendulo_down) { await scene.say(['Imelda: Las campanas y el péndulo grande, más arriba. Si los despiertas, el reloj protestará. Yo no puedo impedirlo… ni quiero, creo.']); return; }
      await scene.say(['Imelda: Has parado al péndulo. Arriba está la esfera, y detrás de la esfera… la tarde. Mi tarde. Ve. Yo te sigo.']);
    }, { face: -1, showIf: (S) => !S.flags.bucle_in }),

    // ── Las campanas: for ──
    mechanism('torre_campanas', 1330, 'Las campanas', async (scene) => {
      const G = scene.G, S = G.state;
      if (!S.flags.torre_engranajes) { await scene.say(['Siete campanas colgadas de una viga, mudas. Ordo: Primero el tambor. Habla con la relojera.']); return; }
      await scene.say([
        'Siete campanas cuelgan de una viga. Sus cuerdas bajan hasta un teclado de latón con una sola palanca.',
        'Ordo: Cuando sabes *cuántas veces* quieres repetir algo, hay un bucle hecho a medida: `for`. Inicio, condición y paso, todo en una línea.',
      ]);
      const r = await solve(scene, TASKS.campanas);
      if (!r.ok) return;
      S.flags.torre_campanadas = true;
      G.game.codex('for', 'Bucle for');
      for (let i = 0; i < 6; i++) G.audio.play('heavy', { vol: 0.5, delay: i * 0.45, rate: 1.4 });
      G.renderer.shake(3, 2.6);
      await scene.wait(2.8);
      await scene.say([
        'Seis campanadas. Abajo, en la ciudad, se oye un murmullo: cuarenta años sin oír las campanas.',
        'Arriba, algo enorme se despierta y empieza a oscilar más deprisa.',
        'Ordo: …Y eso ha sido el péndulo grande enfadándose. Bien hecho. Supongo.',
      ]);
      G.game.learn('centella', 'Centella · centella($objetivo)');
      await scene.say(['Ordo: Por cierto: la palanca de las campanas te ha dejado chispas en los dedos. Electricidad de relojero. Úsala: *Centella* carga a los enemigos y salta a los que están mojados.']);
      G.game.autosave();
    }, (S) => S.flags.torre_campanadas),

    lantern('torre_2', 1460),
    enemy('pendulo', 1640, 'pendulo', { range: 30, unique: true, boss: true, music: 'boss', battle: { concepts: ['condicionales', 'for', 'bucles'] },
      onWin: async (scene) => {
        const S = scene.G.state;
        S.flags.pendulo_down = true;
        S.inventory.contrapeso = 1;
        scene.G.ui.toast('Sello', 'Contrapeso del Péndulo · equípalo desde el Folio (Tab)', { life: 4.5 });
      } }),
    gate('torre_bronce', 1760, (S) => S.flags.pendulo_down),
    chest('torre_c1', 1860, { items: { tonico: 2, eter: 1 }, ecos: 120, gear: ['espada_vigia', 'yelmo_vigia'] }),
    note('lore_esfera', 1980, 'La esfera por dentro', [
      'Detrás de la esfera del reloj, el código del gran mecanismo está grabado en el bronce:',
      '`$hora = "18:50";`\n`while ($hora == "18:50") {`\n`    vivir();`\n`}`',
      'Ordo: Ahí lo tienes. Pregunta, pero nunca avanza. Dentro del bucle no hay nada que cambie $hora.',
      'Ordo: Y lo peor: la ciudad entera está *dentro* de ese while. Para arreglarlo vamos a tener que entrar.',
    ]),
  ],
};

// ═══════════════════ VIGILIA, 18:50 (el bucle) ═══════════════════
// Al llegar al final de la calle vuelves al principio: es la siguiente iteración. Cada vuelta, la ciudad se gasta un poco más.
const ECOS_LINES = {
  maren: ['Maren: Son las siete menos diez. La cena estará a las siete. Siéntate, siéntate.', 'Maren: Son las siete menos diez. La cena estará a las siete. Siéntate… ¿no te lo había dicho ya?', 'Maren: Son las siete menos… ¿Cuántas veces he puesto esta mesa? Tengo las manos cansadas de una cena que nunca se sirve.'],
  hollis: ['Hollis: Cierro a las siete, así que date prisa. ¿Compras o miras?', 'Hollis: Cierro a las siete, así que… Oye. ¿Tú no acabas de pasar por aquí?', 'Hollis: Llevo cuarenta años cerrando a las siete y no he cerrado ni una vez. Esto, amigo mío, es un pésimo negocio.'],
  tobin: ['Tobin: Las siete menos diez. A las siete abriré el Libro, como cada día.', 'Tobin: Las siete menos diez… Hay una página que se me resiste. Siempre la misma.', 'Tobin: *(Te mira fijamente.)* Tú sí cambias. Cada vuelta llegas un poco distinto. Eres lo único en esta calle que no se repite.'],
};
const ecoLine = (S, who) => { const it = ch2(S).iter; const L = ECOS_LINES[who]; return L[Math.min(L.length - 1, Math.floor((it - 1) / 1))]; };

export const BUCLE = {
  name: 'Vigilia, 18:50', sub: 'La misma tarde, otra vez',
  painter: 'bucle', music: 'town', width: 1620, ground: 252, spawn: 40, vignette: 0.7,
  ambient: { ember: 2, dust: 3 },
  props: [
    { k: 'env.town.houseA', x: 60 }, { k: 'env.town.lamp', x: 250 }, { k: 'env.town.houseC', x: 310 }, { k: 'env.town.barrel', x: 540 },
    { k: 'env.town.houseB', x: 640 }, { k: 'env.town.well', x: 900 }, { k: 'env.town.lamp', x: 990 }, { k: 'env.town.houseA', x: 1060, flip: true },
    { k: 'env.town.wagon', x: 1280 }, { k: 'env.town.lamp', x: 1420 }, { k: 'env.town.houseC', x: 1460, flip: true },
  ],
  lights: [{ x: 267, y: 152 }, { x: 1007, y: 152 }, { x: 1437, y: 152 }],
  iter: () => 1,
  broken: () => false,
  exits: [
    { side: 'left', to: 'torre', toX: 2040 },
    { side: 'right', to: 'town', toX: 1300, requires: (S) => S.flags.ch2_done, blockedText: ['La calle termina en una niebla dorada.'] },
  ],

  async onEnter(scene) {
    const G = scene.G, S = G.state;
    ch2(S);
    // el pintor lee la iteración y si el bucle está roto
    scene.area.iter = () => ch2(S).iter;
    scene.area.broken = () => !!S.flags.bucle_roto;
    if (S.flags.bucle_in) return;
    S.flags.bucle_in = true;
    await scene.wait(1);
    await scene.say([
      'Detrás de la esfera no hay maquinaria. Hay una calle. *La* calle: Vigilia, con su pozo y sus faroles, bajo un cielo que no es el de antes.',
      'Ordo: Estamos dentro del while. Esto es Vigilia tal y como la ejecuta el reloj: una vuelta tras otra.',
      'Imelda: *(a tu espalda)* No deberías haber entrado. Aquí todo se repite. Tú también, si te quedas.',
      { who: 'Vey', text: '¿Y Tomás?' },
      'Imelda: Al final de la calle. Donde siempre. Durmiendo, a las siete menos diez.',
    ]);
    G.game.autosave();
  },

  entities: [
    lantern('bucle_1', 120),
    note('lore_fuente', 230, 'El pozo', [
      'Alguien ha grabado en el brocal del pozo, con letra apretada, una lista de palitos. Cientos. Miles.',
      'Al final de la lista: _«He contado cada tarde. Nadie más se da cuenta. — T.»_',
      'Ordo: T. ¿Tobin? ¿Tomás? Alguien en esta calle sabe que está en un bucle.',
    ]),
    npc('eco_maren', 420, 'npc.woman.idle', async (scene) => { await scene.say([ecoLine(scene.G.state, 'maren')]); }, { face: 1, showIf: (S) => !S.flags.ch2_done }),

    // ── El tablón de rutinas: arrays asociativos y foreach ──
    mechanism('bucle_rutinas', 580, 'Tablón de rutinas', async (scene) => {
      const G = scene.G, S = G.state;
      await scene.say([
        'Un tablón en la plaza con las rutinas de cada vecino. Imelda las anotó todas cuando escribió el bucle: lo que cada uno hace a las siete menos diez.',
        'Ordo: Es un array asociativo: cada nombre es una *clave* y su rutina, el *valor*. `foreach` lo recorre entero. Si alguien rompe la rutina, el bucle tiene una grieta.',
      ]);
      const r = await solve(scene, TASKS.rutinas);
      if (!r.ok) return;
      S.flags.bucle_rutinas = true;
      G.game.codex('arrays', 'Arrays y foreach');
      await scene.say([
        'Ordo: «Tomás: cuenta las tardes». No «duerme». *Cuenta.*',
        'Imelda: …Eso no lo escribí yo.',
        'Ordo: Él lo sabe, Imelda. Lleva cuarenta años contando vueltas en el pozo. La esfera del reloj está al final de la calle. Ahí es donde se puede reescribir la condición.',
      ]);
      G.game.autosave();
    }, (S) => S.flags.bucle_rutinas),

    npc('eco_hollis', 760, 'npc.hatman.idle', async (scene) => { await scene.say([ecoLine(scene.G.state, 'hollis')]); }, { face: 1, showIf: (S) => !S.flags.ch2_done }),
    enemy('segundos2', 860, 'segundo_perdido', { group: ['segundo_perdido', 'segundo_perdido'], range: 40, battle: { concepts: ['for', 'bucles', 'condicionales'] } }),
    npc('eco_tobin', 1000, 'npc.oldman.idle', async (scene) => { await scene.say([ecoLine(scene.G.state, 'tobin')]); }, { face: -1, showIf: (S) => !S.flags.ch2_done }),
    enemy('campanero2', 1120, 'campanero', { range: 50, battle: { concepts: ['for', 'bucles', 'funciones'] } }),

    // ── La esfera del bucle: funciones y el while que por fin termina ──
    mechanism('bucle_esfera', 1290, 'La esfera del bucle', async (scene) => {
      const G = scene.G, S = G.state;
      if (!S.flags.bucle_rutinas) { await scene.say(['Una esfera de reloj del tamaño de una puerta, clavada en el suelo. Las agujas no se mueven.', 'Ordo: Antes de tocar nada, entendamos qué hace cada uno en este bucle. El tablón de la plaza.']); return; }
      if (!S.flags.bucle_avanzar) {
        await scene.say([
          'La esfera tiene dos ranuras. En la primera pone _function avanzar($minuto)_ y, debajo, nada.',
          'Ordo: El reloj necesita saber qué viene después de cada minuto. Una *función* recibe algo, decide y devuelve el resultado con `return`. No lo muestra: lo *entrega*.',
        ]);
        const r = await solve(scene, TASKS.avanzar);
        if (!r.ok) return;
        S.flags.bucle_avanzar = true;
        G.game.codex('funciones', 'Funciones y return');
        G.audio.play('lock', { vol: 0.7 });
        await scene.say(['La primera ranura se ilumina. Las agujas tiemblan, como si recordaran que se pueden mover.']);
      }
      await scene.say([
        'La segunda ranura es el bucle mismo. Imelda se acerca y pone la mano encima, sin tocarlo.',
        'Imelda: Si lo cambias, llegarán las siete.',
        { who: 'Vey', text: 'Ya llegaron, Imelda. Hace cuarenta años. Solo que nadie pudo verlas.' },
        'Imelda: *(Un silencio muy largo.)* …Escríbelo tú. Yo no sabría.',
      ]);
      const r2 = await solve(scene, TASKS.bucle);
      if (!r2.ok) return;
      S.flags.bucle_roto = true;
      G.audio.music(null, { fade: 1 });
      G.renderer.flash('#bff1fb', 0.5); G.renderer.shake(6, 1.6); G.audio.play('giant', { vol: 0.8, rate: 0.6 });
      await scene.wait(1.2);
      await scene.say([
        'Las agujas se mueven. 18:51. La calle entera contiene la respiración.',
        '18:52. Y la tarde, que llevaba cuarenta años sin terminar, se da cuenta de que va a terminar. Y no quiere.',
        'Ordo: Vey. Al final de la calle. Algo se ha levantado. Algo con forma de *minuto*.',
      ]);
      G.game.autosave();
    }, (S) => S.flags.bucle_roto),

    // ── La Hora Detenida ──
    {
      type: 'trigger', id: 'hora_trigger', x: 1470,
      draw: (c, scene, e, cam) => { const S = scene.G.state; if (!S.flags.bucle_roto || S.flags.hora_down) return; glow(c, e.x + 40 - cam, scene.area.ground - 70, 90, 'rgba(216,166,87,ALPHA)', 0.2 + Math.sin(scene.t * 1.5) * 0.06); },
      tick: async (scene) => {
        const S = scene.G.state;
        if (!S.flags.bucle_roto || S.flags.hora_down || scene.player.x < 1450 || scene.battling) return;
        scene.battling = true;
        scene.G.game.battle({
          enemies: ['hora_detenida'], advantage: 'none', areaId: 'bucle', x: 1420, face: 1, boss: true,
          onWin: async () => { S.flags.hora_down = true; S.defeated['bucle:hora_detenida'] = 'forever'; },
          afterWin: async (sc) => {
            const { chapter2End } = await import('../../narrative/chapter2.js');
            await chapter2End(sc);
          },
        });
      },
    },
    // ── El final de la calle: si el bucle no está roto, vuelves al principio ──
    {
      type: 'trigger', id: 'bucle_wrap', x: 1560,
      tick: (scene) => {
        const G = scene.G, S = G.state;
        if (S.flags.bucle_roto || scene.player.x < 1560 || scene.battling || scene.locked) return;
        const c = ch2(S);
        c.iter++;
        scene.player.x = 60; scene.cam = 0;
        G.renderer.flash('#d8a657', 0.35); G.audio.play('heavy', { vol: 0.5, rate: 1.5 });
        G.ui.toast(`Iteración ${c.iter}`, c.iter === 2 ? 'La calle vuelve a empezar' : c.iter < 5 ? 'Otra vez las siete menos diez' : 'El bucle no tiene salida: hay que reescribirlo', { life: 3 });
        if (c.iter === 2 && !S.flags.bucle_wrap_seen) {
          S.flags.bucle_wrap_seen = true;
          scene.runScript(async () => {
            await scene.say(['Ordo: …Hemos vuelto al principio. Claro. Es un while: al llegar al final del cuerpo, vuelve a comprobar la condición. Y la condición sigue siendo cierta.', 'Ordo: Andar no nos va a sacar. Hay que cambiar el código.']);
          });
        }
      },
    },
    chest('bucle_c1', 1380, { items: { eter: 2 }, ecos: 140, gear: ['coraza_vigia', 'lanza_farolero', 'baculo_creciente'] }),
  ],
};
