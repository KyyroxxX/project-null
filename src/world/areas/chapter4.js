// CAPÍTULO IV — LOS MOLDES.
// Al este de la Capilla, una ciudad cuyos vecinos salieron de moldes (clases) que el Compilador mandó borrar.
// Siguen existiendo, pero no saben qué son: instancias sin clase. Darío, el último Moldeador, enseña a escribir moldes.
// La Ciudad (clase y propiedad, constructor y $this, métodos) y la Fundición (setter, composición, arrays de objetos).
import { lantern, chest, note, enemy, barrier, drawGate, npc } from '../common.js';
import { solve } from '../../narrative/puzzles.js';
import { glow } from '../../engine/renderer.js';
import { TASKS } from '../../narrative/ch4tasks.js';

// Un molde de bronce clavado en el suelo: brilla en naranja cuando ya tiene clase
function mold(id, x, label, runFn, isDone) {
  return {
    type: 'mold', id, x, label: (S) => isDone(S) ? 'Fundido' : label, promptH: 60,
    interact: async (scene) => {
      if (isDone(scene.G.state)) { await scene.say(['El molde está lleno y frío. Lo que salga de él sabrá lo que es.']); return; }
      await runFn(scene);
    },
    draw: (c, scene, e, cam) => {
      const x = Math.round(e.x - cam), g = scene.area.ground, ok = isDone(scene.G.state);
      c.fillStyle = '#4a3423'; c.fillRect(x - 14, g - 40, 28, 40);
      c.fillStyle = ok ? '#e3a35a' : '#20160f'; c.fillRect(x - 9, g - 34, 18, 28);
      c.fillStyle = '#6b4a2e'; c.fillRect(x - 16, g - 43, 32, 4); c.fillRect(x - 16, g - 4, 32, 4);
      if (!ok) { c.fillStyle = '#8a6a44'; c.fillRect(x - 5, g - 24, 10, 2); c.fillRect(x - 2, g - 30, 4, 14); }
      glow(c, x, g - 22, 34, ok ? 'rgba(255,170,90,ALPHA)' : 'rgba(255,214,140,ALPHA)', ok ? 0.38 : 0.14 + Math.sin(scene.t * 2.2 + x) * 0.05);
    },
  };
}
const gate = (id, x, isOpen) => barrier(id, x, isOpen, (c, scene, e, cam) => drawGate(c, scene, e, cam, isOpen(scene.G.state) ? 1 : 0));

// ═══════════════════ LA CIUDAD DE LOS MOLDES ═══════════════════
export const MOLDES = {
  name: 'La Ciudad de los Moldes', sub: 'Aquí todo salió de algún molde',
  painter: 'moldes', music: 'town', width: 2000, ground: 252, spawn: 40, vignette: 0.6,
  ambient: { firefly: 3, dust: 2 },
  props: [
    { k: 'env.town.lamp', x: 230 }, { k: 'env.town.barrel', x: 520 }, { k: 'env.town.lamp', x: 760 }, { k: 'env.town.crates', x: 1040 },
    { k: 'env.town.lamp', x: 1290 }, { k: 'env.town.wagon', x: 1560 }, { k: 'env.town.lamp', x: 1840 },
  ],
  lights: [{ x: 247, y: 152 }, { x: 777, y: 152 }, { x: 1307, y: 152 }, { x: 1857, y: 152 }],
  exits: [
    { side: 'left', to: 'capilla', toX: 1740 },
    { side: 'right', to: 'fundicion', toX: 60, requires: (S) => S.flags.gato_down, blockedText: ['La calle de la Fundición está cortada por un gato enorme que ocupa toda la calzada. Y te mira.'] },
  ],

  async onEnter(scene) {
    const S = scene.G.state;
    if (S.flags.mol_in) return;
    S.flags.mol_in = true;
    await scene.wait(1);
    await scene.say([
      'Una ciudad de noche, con farolas encendidas y ventanas con luz. Por la calle pasan vecinos… o lo que queda de ellos: siluetas translúcidas que se paran, dudan y siguen.',
      'Ordo: Mira cómo caminan. Saben que tienen nombre, oficio, edad… pero no saben *qué son*. Son instancias sin clase. Alguien borró los moldes de los que salieron.',
      { who: 'Vey', text: '«Retirar del programa.» Lo mismo que quiere hacerme a mí.' },
      'Ordo: Exacto. El Compilador no borra a la gente: borra sus moldes y deja que se desdibujen solos. Es más limpio. Y más cruel.',
    ]);
    scene.G.game.autosave();
  },

  entities: [
    lantern('mol_1', 120),
    note('lore_moldes', 290, 'Edicto en la plaza', [
      'Un edicto clavado en un poste, con un sello de cera sin dibujo:',
      '_«Por orden del Compilador Silencioso, quedan retiradas todas las clases de la ciudad. Los objetos existentes podrán seguir existiendo hasta nuevo aviso.» — C. S._',
      'Ordo: «Hasta nuevo aviso.» Hasta que se les olvide qué eran, quiere decir.',
    ]),

    // ── Darío, el último Moldeador ──
    npc('dario', 450, 'hero@ceniza.idle', async (scene) => {
      const G = scene.G, S = G.state;
      if (S.flags.ch4_done) { await scene.say(['Darío: Vuelvo a tener encargos. Un molde de panadera, dos de herrero y uno de gato, por si acaso. ¿Y tú, Vey? ¿Has empezado a escribir el tuyo?']); return; }
      if (!S.flags.dario_met) {
        S.flags.dario_met = true;
        await scene.say([
          'Un hombre con armadura gastada y un mandil de cuero encima, cargado con un molde de bronce vacío. Es el único que no se transparenta.',
          'Darío: ¿Tú también eres sólido? Vaya. Pensaba que era el último. Me llamo Darío. Era el Moldeador de la ciudad: yo fundía los moldes de los que salía cada vecino.',
          'Darío: Una *clase* es eso: un molde. Dice qué propiedades tendrá lo que salga de él y qué sabrá hacer. Y cada vecino es un *objeto*: una copia hecha con ese molde.',
          'Darío: El Compilador mandó retirar las clases. Los vecinos siguen aquí, pero sin molde se van desdibujando. Si me ayudas a volver a escribirlos…',
          'Darío: Empecemos por algo sencillo. Este molde de farol está vacío. Dale una propiedad.',
        ]);
      }
      if (!S.flags.mol_farol) {
        const r = await solve(scene, TASKS.farol);
        if (!r.ok) { await scene.say(['Darío: Tranquilo. El primer molde siempre sale torcido.']); return; }
        S.flags.mol_farol = true;
        G.game.codex('clases', 'Clases y objetos');
        await scene.say([
          'Del molde sale un farol azul. Las farolas de la calle parpadean, como si se reconocieran.',
          'Darío: Una clase, una propiedad, un objeto. Ahora lo de verdad: el molde de los vecinos está más adelante. Los vecinos necesitan un *constructor*.',
        ]);
        G.game.autosave();
        return;
      }
      await scene.say(['Darío: El molde de los vecinos está junto a la reja. Recuerda: dentro de la clase, el objeto que se está construyendo se llama $this.']);
    }, { face: -1, showIf: (S) => !S.flags.fun_in || S.flags.ch4_done }),

    // ── Una vecina sin molde ──
    npc('brisa', 600, 'en.halo', async (scene) => {
      const S = scene.G.state;
      if (S.flags.mol_vecino) { await scene.say(['Brisa: ¡Soy Brisa! Panadera. Lo sé porque lo dice mi molde, y mi molde lo has escrito tú. Gracias. Huele a pan otra vez, ¿lo notas?']); return; }
      await scene.say(['Vecina: Tengo $nombre… y $oficio… lo noto, como quien nota que lleva algo en el bolsillo. Pero no sé qué pone. ¿Tú sabes de qué clase soy?']);
    }, { face: 1 }),

    mold('mol_vecino', 700, 'El molde de los vecinos', async (scene) => {
      const G = scene.G, S = G.state;
      if (!S.flags.mol_farol) { await scene.say(['Un molde enorme con forma de persona. Ordo: Habla antes con el hombre sólido del mandil.']); return; }
      await scene.say(['Un molde con forma de persona, con dos huecos grabados: _$nombre_ y _$oficio_. Dentro hay un constructor a medio escribir.']);
      const r = await solve(scene, TASKS.vecino);
      if (!r.ok) return;
      S.flags.mol_vecino = true;
      G.audio.play('heavy', { vol: 0.6 }); G.renderer.flash('#ffd9a0', 0.3);
      await scene.say([
        'El molde se llena de bronce. En la calle, una de las siluetas se vuelve sólida de golpe, se mira las manos y se echa a reír.',
        'Darío: ¡Brisa! Era la panadera. El constructor recibe los datos y los guarda en $this: en *ese* objeto, no en otro. Por eso cada vecino es distinto aunque salgan del mismo molde.',
      ]);
      G.game.autosave();
    }, (S) => S.flags.mol_vecino),
    gate('mol_reja', 820, (S) => S.flags.mol_vecino),

    enemy('instancias1', 960, 'instancia', { group: ['instancia', 'instancia'], range: 40, battle: { concepts: ['clases'] } }),

    mold('mol_presentarse', 1150, 'La voz del molde', async (scene) => {
      const G = scene.G, S = G.state;
      await scene.say(['Un molde con una boca de bronce. Darío: Los vecinos ya tienen datos. Ahora necesitan saber decir quién son. Eso es un *método*: algo que el objeto sabe hacer.']);
      const r = await solve(scene, TASKS.presentarse);
      if (!r.ok) return;
      S.flags.mol_presentarse = true;
      G.game.addItem('eter', 2);
      await scene.say(['Por toda la calle, voces: «Soy Brisa, panadera.» «Soy Teo, herrero.» «Soy Nil, farolero.» Las siluetas se van llenando de color, una a una.', 'Ordo: Cuando un objeto sabe presentarse, ya no se le olvida quién es. Bonita teoría. Ojalá funcionara con los índices.']);
      G.game.autosave();
    }, (S) => S.flags.mol_presentarse),

    enemy('instancias2', 1360, 'instancia', { group: ['instancia', 'indice_roto', 'indice_roto'], range: 40, battle: { concepts: ['clases', 'setter'] } }),
    lantern('mol_2', 1500),
    enemy('gato', 1700, 'gato_sin_clase', { range: 30, unique: true, boss: true, music: 'boss', battle: { concepts: ['clases', 'setter'] },
      onWin: async (scene) => {
        const S = scene.G.state;
        S.flags.gato_down = true;
        S.inventory.sello_moldeador = 1;
        scene.G.ui.toast('Sello', 'Sello del Moldeador · equípalo desde el Folio (Tab)', { life: 4.5 });
      } }),
    gate('mol_paso', 1800, (S) => S.flags.gato_down),
    chest('mol_c1', 1880, { items: { tonico: 2, eter: 1 }, ecos: 180, gear: ['guanteletes_fundidor', 'brazales_vigia', 'colgante_gema'] }),
  ],
};

// ═══════════════════ LA FUNDICIÓN ═══════════════════
export const FUNDICION = {
  name: 'La Fundición', sub: 'Donde se vertían los moldes',
  painter: 'torre', music: 'keep', width: 1900, ground: 250, spawn: 40, vignette: 0.75,
  ambient: { ember: 5, dust: 2 },
  running: () => true,
  gears: [
    { x: 160, y: 80, r: 52, dir: 1, c: 'rgba(90,40,20,.85)' }, { x: 460, y: 40, r: 76, dir: -1, teeth: 14, f: 0.25, c: 'rgba(90,40,20,.85)' },
    { x: 900, y: 100, r: 40, dir: 1, c: 'rgba(90,40,20,.85)' }, { x: 1250, y: 60, r: 88, dir: -1, teeth: 16, f: 0.25, c: 'rgba(90,40,20,.85)' },
    { x: 1700, y: 90, r: 50, dir: 1, c: 'rgba(90,40,20,.85)' },
  ],
  modules: [
    { k: 'arch', x: 0 }, { k: 'torches', x: 120 }, { k: 'gate', x: 330 }, { k: 'torches', x: 560 }, { k: 'pillarA', x: 760 },
    { k: 'torches', x: 920 }, { k: 'rubble', x: 1100 }, { k: 'torches', x: 1340 }, { k: 'gate', x: 1520 }, { k: 'arch', x: 1760 },
  ],
  shafts: [380, 1150],
  lights: [{ x: 200, y: 200, r: 70, c: 'rgba(255,120,50,ALPHA)', a: 0.35 }, { x: 900, y: 200, r: 70, c: 'rgba(255,120,50,ALPHA)', a: 0.35 }, { x: 1600, y: 200, r: 90, c: 'rgba(255,120,50,ALPHA)', a: 0.4 }],
  exits: [
    { side: 'left', to: 'moldes', toX: 1940 },
    { side: 'right', to: 'camino', toX: 60, requires: (S) => S.flags.ch4_done, blockedText: ['Más allá de los hornos solo hay roca y calor.'] },
  ],

  async onEnter(scene) {
    const S = scene.G.state;
    if (S.flags.fun_in) return;
    S.flags.fun_in = true;
    await scene.wait(1);
    await scene.say([
      'Calor. Hornos que todavía arden, canales de bronce fundido y, al fondo, algo enorme que respira.',
      'Darío: *(te ha seguido)* Aquí se fundían los moldes. Si arreglamos los yunques de la Fundición, podré volver a hacer clases enteras, no solo parchear vecinos.',
      'Darío: Y al fondo… el Corcel. El primer objeto que salió de aquí. Desde que le borraron la clase no para de crecer.',
    ]);
    scene.G.game.autosave();
  },

  entities: [
    lantern('fun_1', 120),
    npc('dario_fun', 260, 'hero@ceniza.idle', async (scene) => {
      const S = scene.G.state;
      await scene.say([S.flags.fun_censo ? 'Darío: El censo está completo. Ahora… ahora ya podemos con él.' : 'Darío: Los moldes de verdad no solo guardan datos: deciden, guardan otros objetos y llevan la cuenta. Tres yunques, tres lecciones.']);
    }, { face: 1, showIf: (S) => !S.flags.ch4_done }),

    mold('fun_setter', 450, 'El yunque de la regla', async (scene) => {
      const G = scene.G, S = G.state;
      await scene.say(['Darío: Un molde puede negarse a que le cambien los datos de cualquier manera. Eso es un *setter*: un método que comprueba antes de asignar. Aquí, la temperatura solo puede subir.']);
      const r = await solve(scene, TASKS.setter);
      if (!r.ok) return;
      S.flags.fun_setter = true;
      G.game.codex('setter', 'Métodos que deciden');
      G.audio.play('heavy', { vol: 0.7 }); G.renderer.shake(3, 0.6);
      await scene.say(['El horno ruge y la reja de los canales se abre.', 'Darío: Compara con *$this*, nunca con lo que te pasan. Y asigna solo si cumple la regla.']);
      G.game.autosave();
    }, (S) => S.flags.fun_setter),
    gate('fun_reja', 560, (S) => S.flags.fun_setter),

    enemy('calaveras', 720, 'calavera', { group: ['calavera', 'instancia'], range: 40, battle: { concepts: ['setter', 'clases'] } }),

    mold('fun_taller', 900, 'El yunque del taller', async (scene) => {
      const G = scene.G, S = G.state;
      await scene.say(['Darío: Un taller no es una persona: es un maestro *y* un aprendiz. Una propiedad puede guardar otro objeto entero. Hazme el molde de un taller… con nosotros dos dentro, si quieres.']);
      const r = await solve(scene, TASKS.taller);
      if (!r.ok) return;
      S.flags.fun_taller = true;
      G.game.codex('composicion', 'Objetos dentro de objetos');
      await scene.say(['Del molde sale una placa: «Darío enseña a Vey». Darío la mira un rato y se la guarda en el mandil sin decir nada.']);
      G.game.autosave();
    }, (S) => S.flags.fun_taller),

    enemy('instancias3', 1080, 'instancia', { group: ['instancia', 'instancia', 'indice_roto'], range: 40, battle: { concepts: ['composicion', 'setter'] } }),
    lantern('fun_2', 1230),

    mold('fun_censo', 1400, 'El censo de la ciudad', async (scene) => {
      const G = scene.G, S = G.state;
      if (!S.flags.fun_taller) { await scene.say(['Un libro de bronce enorme, vacío. Darío: Primero el taller.']); return; }
      await scene.say(['Darío: El último molde: la ciudad. Una ciudad guarda a todos sus vecinos en un array de objetos. Si el censo funciona, la ciudad vuelve a saber cuánta gente tiene.']);
      const r = await solve(scene, TASKS.ciudad);
      if (!r.ok) return;
      S.flags.fun_censo = true;
      G.game.codex('array_objetos', 'Arrays de objetos');
      G.audio.music(null, { fade: 1 });
      G.renderer.flash('#ffb070', 0.4); G.renderer.shake(5, 1.3); G.audio.play('giant', { vol: 0.8, rate: 0.8 });
      await scene.wait(1);
      await scene.say([
        'Darío: …Total: 312. Trescientos doce vecinos. Todos con clase otra vez.',
        'Darío lee el censo entero, nombre a nombre. Cuando llega al final, frunce el ceño y lo vuelve a leer.',
        'Darío: Vey… tú no estás. No es que te hayan borrado: es que no saliste de *ningún* molde. Eres un objeto sin clase. Un `stdClass`. Por eso el Registro no te encuentra: el Registro solo apunta instancias de clases conocidas.',
        'Ordo: …Pendiente de declarar.',
        'Al fondo de la Fundición, algo de bronce relincha. El suelo tiembla.',
        'Darío: Ahora no. Luego lo hablamos. ¡El Corcel!',
      ]);
      G.game.autosave();
    }, (S) => S.flags.fun_censo),

    // ── El Corcel sin Molde ──
    {
      type: 'trigger', id: 'corcel_trigger', x: 1600,
      draw: (c, scene, e, cam) => { const S = scene.G.state; if (!S.flags.fun_censo || S.flags.corcel_down) return; glow(c, e.x + 40 - cam, scene.area.ground - 70, 100, 'rgba(255,150,80,ALPHA)', 0.25 + Math.sin(scene.t * 1.5) * 0.07); },
      tick: async (scene) => {
        const S = scene.G.state;
        if (!S.flags.fun_censo || S.flags.corcel_down || scene.player.x < 1580 || scene.battling) return;
        scene.battling = true;
        scene.G.game.battle({
          enemies: ['corcel_sin_molde'], advantage: 'none', areaId: 'fundicion', x: 1560, face: 1, boss: true,
          onWin: async () => { S.flags.corcel_down = true; S.defeated['fundicion:corcel_sin_molde'] = 'forever'; },
          afterWin: async (sc) => {
            const { chapter4End } = await import('../../narrative/chapter4.js');
            await chapter4End(sc);
          },
        });
      },
    },
  ],
};
