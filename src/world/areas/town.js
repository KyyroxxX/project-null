// VIGILIA — la ciudad del último atardecer. El sol lleva cuarenta años a punto de ponerse.
// Enseña: concatenación, comillas, constantes. Personajes: Maren, Hollis, Aldric, Tobin.
import { lantern, chest, note, npc } from '../common.js';
import { blit, CUT } from '../paint.js';
import { glow } from '../../engine/renderer.js';
import { solve } from '../../narrative/puzzles.js';
import { ITEMS, EQUIPMENT } from '../../combat/items.js';

export const TOWN = {
  name: 'Vigilia', sub: 'La ciudad del último atardecer',
  painter: 'town', music: 'town', width: 1700, ground: 252, spawn: 40, vignette: 0.5,
  ambient: { ember: 3, dust: 2 },
  props: [
    { k: 'env.town.houseA', x: 60 }, { k: 'env.town.barrel', x: 236 }, { k: 'env.town.lamp', x: 270 },
    { k: 'env.town.houseB', x: 330 }, { k: 'env.town.sign', x: 552 }, { k: 'env.town.wagon', x: 600 },
    { k: 'env.town.houseC', x: 720 }, { k: 'env.town.well', x: 980 }, { k: 'env.town.lamp', x: 1070 },
    { k: 'env.town.crates', x: 1120 }, { k: 'env.town.houseA', x: 1220, flip: true }, { k: 'env.town.crate', x: 1420 },
    { k: 'env.town.lamp', x: 1500 }, { k: 'env.town.houseB', x: 1540, flip: true },
  ],
  lights: [{ x: 287, y: 152 }, { x: 1087, y: 152 }, { x: 1517, y: 152 }, { x: 430, y: 200, r: 30, a: 0.25 }],
  exits: [
    { side: 'left', to: 'archive', toX: 1530 },
    { side: 'right', to: 'forest', toX: 40, requires: (S) => S.flags.met_tobin, blockedText: ['Ordo: El camino del bosque. Antes de meternos ahí, alguien en esta ciudad sabe algo del Registro. Lo huelo. Bueno, no huelo. Lo intuyo.'] },
  ],

  async onEnter(scene) {
    const S = scene.G.state;
    // tras el Capítulo II, por fin anochece en Vigilia
    scene.area.night = !!S.flags.ch2_done;
    if (S.flags.ch1_done && !S.flags.ch2_arrived) {
      S.flags.ch2_arrived = true;
      await scene.wait(1);
      scene.G.audio.play('heavy', { vol: 0.8, rate: 0.7 }); scene.G.renderer.shake(3, 1.2);
      await scene.wait(1.4);
      await scene.say([
        'Al pisar la calle, la campana de la Torre del Reloj suena. Una sola vez. Después, nada.',
        'La gente de Vigilia se queda quieta en mitad de un gesto, como quien oye su nombre en una habitación vacía.',
        'Ordo: ¿Lo has oído? Cuarenta años muda, y suena justo cuando volvemos de leer la primera página.',
        'Ordo: Los relojes se pararon a las siete menos diez. La primera página esperaba un valor que nadie declaró. No creo en las casualidades, Vey: creo en los bugs.',
        'Ordo: La puerta de la Torre está abierta. Antes no lo estaba.',
      ]);
      scene.G.ui.toast('Capítulo II', 'El Bucle de Vigilia', { life: 4 });
      scene.G.game.autosave();
      return;
    }
    if (S.flags.ch2_done && !S.flags.ch3_hook) {
      S.flags.ch3_hook = true;
      await scene.wait(1.2);
      await scene.say([
        'Por la calle pasa un hombre con el hábito lleno de polvo blanco. Intenta saludar a Maren; mueve la boca, pero no sale nada. Se marcha por el camino del norte, junto al cartel.',
        'Ordo: ¿Has visto eso? Ni un sonido. Al norte están las Salinas. Dicen que allí la gente dejó de hablar, y no por timidez.',
        'Ordo: Y, por cierto: Aldric no está en su sitio. Hacía cuarenta años que no se movía de esa esquina.',
      ]);
      scene.G.game.autosave();
      return;
    }
    if (S.flags.town_arrived) return;
    S.flags.town_arrived = true;
    await scene.wait(1.2);
    await scene.say([
      { who: 'Vey', text: 'El sol… no se mueve.' },
      'Ordo: Cuarenta años así. Los relojes de Vigilia se pararon una tarde y nadie supo volver a ponerlos en marcha. La gente sigue con su vida. Repite su vida, más bien.',
      'Ordo: La posada está a la derecha. Maren no hace preguntas. Bueno, sí hace, pero no espera las respuestas.',
    ]);
    scene.G.game.autosave();
  },

  entities: [
    lantern('town_1', 150),
    note('lore_reloj', 520, 'El reloj parado', [
      'Un reloj de pared en el escaparate de una relojería. Las agujas marcan las siete menos diez.',
      'Debajo, alguien ha escrito con tiza: _«$hora = $hora + 1; — lo olvidamos»_.',
      'Ordo: Una variable que nunca se actualiza. Así se detiene una ciudad entera.',
    ]),

    // ── Maren: la posadera ──
    npc('maren', 430, 'npc.woman.idle', async (scene) => {
      const G = scene.G, S = G.state;
      if (!S.flags.met_maren) {
        S.flags.met_maren = true;
        await scene.say([
          'Maren: Un forastero. Hacía… bueno, aquí todo hace cuarenta años. Siéntate. No, en esa silla no.',
          { who: 'Vey', text: '¿Por qué no?' },
          'Maren: Porque es de mi hija. Creo. Hay una silla, una taza y una campanilla, y yo sé que son de alguien. Pero cuando intento acordarme de su nombre, se me queda la boca vacía.',
          'Ordo: _NULL. Le borró el nombre a la niña y dejó las cosas._',
          'Maren: Dicen que los nombres se escriben en el Registro. Si encuentras la forma de volver a escribirlo… La campanilla todavía suena. Es lo único que queda de ella que hace ruido.',
        ]);
        G.game.addItem('campanilla');
        S.quests.maren = { stage: 1 };
        return;
      }
      if (S.quests.maren && S.quests.maren.stage === 1 && S.flags.has_name_fragments) {
        await scene.say(['Maren: ¿Has encontrado algo? Lo que sea.']);
        const r = await solve(scene, {
          kicker: 'La silla vacía', title: 'Escribir un nombre', concepts: ['concat', 'variables'], expectedTime: 90,
          prompt: `En los bordes de la campanilla hay tres fragmentos grabados, cada uno en una variable:<pre>$a = "Ali";\n$b = "da";\n$c = "ra";</pre>Guarda en <code>$nombre</code> los tres unidos en ese orden con el operador <code>.</code>, y muéstralo con <code>echo</code>.`,
          vars: { a: 'Ali', b: 'da', c: 'ra' }, showVars: true, starter: '$nombre = █;\necho $nombre;',
          check: (res, code) => {
            if (res.vars.nombre !== 'Alidara') return { ok: false, msg: `$nombre vale «${res.vars.nombre ?? ''}». Los fragmentos no encajan aún.` };
            if (!/\$a\s*\.\s*\$b\s*\.\s*\$c/.test(code)) return { ok: false, msg: 'Únelos usando las variables y el punto.' };
            if (res.output.trim() !== 'Alidara') return { ok: false, msg: 'Falta pronunciarlo con echo.' };
            return { ok: true, msg: 'La campanilla suena sola.' };
          },
          hints: ['El punto <code>.</code> une textos.', 'Puedes encadenar varios: <code>$x . $y . $z</code>.', '<code>$nombre = $a . $b . $c;</code>'],
        });
        if (!r.ok) return;
        S.quests.maren.stage = 2; S.flags.maren_done = true;
        G.audio.play('gem', { vol: 0.8 }); G.audio.music('choir', { fade: 1.5 });
        await scene.say([
          'Maren: Alidara. *Alidara.* ¿Cómo he podido…? Tenía los ojos de su padre y la paciencia de nadie.',
          'Maren: No vuelve. Ya lo sé. Pero ahora tiene nombre otra vez, y eso significa que existió. Gracias, forastero.',
          'Maren: Toma. Era de su padre. Él decía que hacía que el tiempo pesara menos.',
        ]);
        S.inventory.reliquia_reloj = 1; G.ui.toast('Reliquia', 'Reloj de Arena Hueco · las ventanas de reacción duran más', { life: 4.5 });
        G.game.codex('concat', 'Concatenar: unir texto');
        G.audio.music('town', { fade: 2 });
        return;
      }
      if (S.flags.ch2_done) { await scene.say(['Maren: Ha anochecido. ¿Te das cuenta? He servido la cena *a las siete*. Se me ha quemado el pan. Es lo mejor que me ha pasado en cuarenta años.']); return; }
      await scene.say([S.flags.maren_done ? 'Maren: Alidara. Lo digo en voz alta varias veces al día. Por si acaso.' : 'Maren: La campanilla. Si encuentras algo de su nombre, ven. Dicen que los ecos de los nombres borrados se esconden en el bosque, entre las raíces.']);
    }, { face: 1 }),

    // ── Hollis: mercader de reliquias ──
    npc('hollis', 640, 'npc.hatman.idle', async (scene) => {
      const G = scene.G, S = G.state;
      if (!S.flags.met_hollis) {
        S.flags.met_hollis = true;
        await scene.say([
          'Hollis: ¡Un cliente con las botas llenas de polvo de Archivo! Eso son buenas noticias. Para mí.',
          'Hollis: Compro y vendo lo que NULL deja atrás. Lo que se queda sin dueño, en definitiva. Y en esta ciudad hay mucho sin dueño.',
          { who: 'Vey', text: '¿No te parece macabro?' },
          'Hollis: Me parece un mercado. Lo macabro es dejar que se pudra. ¿Quieres ver el género o vas a seguir juzgándome con esa cara tan bonita?',
        ]);
      }
      const stock = [
        { id: 'tonico', price: 25 }, { id: 'eter', price: 35 },
        ...(S.inventory.sello_hierro ? [] : [{ id: 'sello_hierro', price: 120, equip: true }]),
        ...(S.inventory.sello_eco ? [] : [{ id: 'sello_eco', price: 180, equip: true }]),
      ];
      const pick = await scene.say([{ who: 'Hollis', text: `Tienes ${S.player.ecos} ecos. Elige con la cabeza, no con el corazón.`, choices: [...stock.map(s => ({ label: `${(s.equip ? EQUIPMENT : ITEMS)[s.id].name} · ${s.price} ecos`, note: (s.equip ? EQUIPMENT : ITEMS)[s.id].desc, value: s.id })), { label: 'Nada, gracias', value: null }] }]);
      const id = pick[0];
      if (!id) { await scene.say(['Hollis: Vuelve cuando tengas más ecos o menos escrúpulos.']); return; }
      const s = stock.find(x => x.id === id);
      if (S.player.ecos < s.price) { await scene.say(['Hollis: Con eso no me pagas ni la sonrisa. Vuelve con más ecos.']); return; }
      S.player.ecos -= s.price; G.audio.play('coins', { vol: 0.7 });
      if (s.equip) { S.inventory[id] = 1; G.ui.toast('Equipo', EQUIPMENT[id].name + ' · equípalo desde el Folio (Tab)'); }
      else G.game.addItem(id);
      scene.refreshHud();
      await scene.say(['Hollis: Un placer hacer negocios con alguien que no existe. Literalmente.']);
    }),

    // ── Hermano Aldric: el sacerdote del Compilador Silencioso ──
    npc('aldric', 890, 'npc.bearded.idle', async (scene) => {
      const G = scene.G, S = G.state;
      if (S.flags.ch3_done) { await scene.say(['Aldric: He vuelto a mi esquina. Ya no rezo al Compilador. Ahora solo… hablo. Con quien pase. Es asombroso lo poco que me equivoco cuando escucho antes.']); return; }
      if (!S.flags.met_aldric) {
        S.flags.met_aldric = true;
        await scene.say([
          'Aldric: Paz, viajero. ¿Vienes a rezar o a preguntar? Aquí se hacen las dos cosas, pero solo una tiene respuesta.',
          'Aldric: Servimos al Compilador Silencioso. Él leyó el mundo entero y encontró errores. NULL no es una plaga, hijo. Es una *corrección*.',
          { who: 'Vey', text: '¿Y la hija de Maren era un error?' },
          'Aldric: …Eso no me corresponde a mí juzgarlo. Pero el Compilador no se equivoca. Si alguien desaparece, es que su línea sobraba.',
          'Ordo: _Encantador. Me cae fatal._',
        ]);
      }
      if (!S.flags.aldric_trial) {
        await scene.say(['Aldric: Los fieles practicamos la *Ley Inmutable*: lo que se declara constante, ya no cambia. ¿Quieres probarla? El Compilador recompensa a los que entienden.']);
        const r = await solve(scene, {
          kicker: 'La Ley Inmutable', title: 'Declarar lo que no cambia', concepts: ['constantes', 'concat'], expectedTime: 90,
          prompt: `Los fieles empiezan cada plegaria con el mismo saludo. Declara la constante <code>SALUDO</code> con el texto <em>Paz, </em> (con la coma y el espacio) y después muestra <em>Paz, Vey</em> usando la constante y la variable <code>$nombre</code>.<pre>const NOMBRE = 'valor';</pre>Las constantes no llevan <code>$</code>.`,
          vars: { nombre: 'Vey' }, showVars: true, starter: '',
          check: (res, code) => {
            if (!/const\s+SALUDO/.test(code)) return { ok: false, msg: 'Declara SALUDO con const.' };
            if (res.output !== 'Paz, Vey') return { ok: false, msg: `Salida «${res.output}». Se esperaba «Paz, Vey».` };
            if (!/SALUDO/.test(code.replace(/const\s+SALUDO/, '')) || !/\$nombre/.test(code)) return { ok: false, msg: 'Usa la constante y la variable para mostrarlo.' };
            return { ok: true, msg: 'Una ley que no cambia.' };
          },
          hints: ['Primero <code>const SALUDO = "Paz, ";</code>', 'Luego une la constante y la variable con <code>.</code> o sepáralas con coma en el echo.', '<code>const SALUDO = "Paz, ";\necho SALUDO . $nombre;</code>'],
        });
        if (!r.ok) return;
        S.flags.aldric_trial = true;
        G.game.codex('constantes', 'Constantes');
        G.game.addItem('tonico', 2);
        await scene.say(['Aldric: Bien. Lo inmutable es sagrado. Recuérdalo cuando NULL venga a por lo que amas: no podrás cambiarlo.', 'Ordo: _O sí. Las constantes solo son constantes hasta que alguien reescribe el programa._']);
        return;
      }
      await scene.say(['Aldric: El Compilador te observa, viajero sin nombre. Eso debería tranquilizarte.']);
    }, { showIf: (S) => !(S.flags.ch2_done && !S.flags.ch3_done) }),

    // ── Tobin el Viejo: antiguo Registrador ──
    npc('tobin', 1180, 'npc.oldman.idle', async (scene) => {
      const G = scene.G, S = G.state;
      if (!S.flags.met_tobin) {
        await scene.say([
          'Tobin: ¿Otra vez tú? No, tú no. Tú eres nuevo. Los nuevos ya no vienen.',
          'Tobin: Fui Registrador, ¿sabes? Cuarenta años anotando nombres en el Libro. Y una tarde, el Libro empezó a borrarse solo. Empezando por el final.',
          { who: 'Vey', text: 'Busco mi nombre. No está en el Registro.' },
          'Tobin: *(Se queda quieto mucho rato.)* No. No estaría. Hay un sitio en el Libro, al principio de todo, donde debería haber un nombre. Siempre estuvo en blanco. Nos enseñaron a no mirarlo.',
          'Tobin: Si quieres respuestas, ve al Umbral. La Fortaleza, al otro lado del bosque. Allí se guarda la primera página. Y algo la guarda a ella.',
          'Tobin: Pero antes, dime una cosa, a ver si eres de los que escuchan. Los Registradores usábamos una prueba para los aprendices…',
        ]);
        const r = await solve(scene, {
          kicker: 'La prueba del aprendiz', title: 'Comillas que dicen la verdad', concepts: ['comillas'], expectedTime: 100,
          prompt: `Los Registradores escribían dos clases de texto. Con <em>comillas dobles</em>, el Libro sustituye las variables por su valor. Con <em>comillas simples</em>, lo copia tal cual.<br><br><code>$pagina</code> vale 1. Muestra exactamente:<pre>La pagina $pagina esta en blanco. Es la 1.</pre>El primer <code>$pagina</code> tal cual; el último número, sacado de la variable.`,
          vars: { pagina: 1 }, showVars: true, starter: '',
          check: (res, code) => {
            if (res.output === 'La pagina 1 esta en blanco. Es la 1.') return { ok: false, msg: 'El primer $pagina se ha sustituido por su valor. Debe aparecer tal cual: escápalo con \$ o usa comillas simples para esa parte.' };
            if (res.output !== 'La pagina $pagina esta en blanco. Es la 1.') return { ok: false, msg: `Salida «${res.output}». Revisa espacios y puntos.` };
            if (!/\$pagina/.test(code.replace(/\\\$pagina|'[^']*\$pagina[^']*'/g, ''))) return { ok: false, msg: 'El número final tiene que salir de la variable.' };
            return { ok: true, msg: 'Así escribían los Registradores.' };
          },
          hints: ['Puedes combinar: un texto con comillas simples y otro con dobles, unidos con <code>.</code>.', 'Dentro de comillas dobles, <code>\\$</code> muestra un dólar literal.', `<code>echo 'La pagina $pagina esta en blanco. ' . "Es la $pagina.";</code>`],
        });
        if (!r.ok) { await scene.say(['Tobin: No pasa nada. Yo tardé un año. Vuelve cuando quieras: tengo todo el tiempo del mundo. Literalmente.']); return; }
        S.flags.met_tobin = true;
        G.game.codex('comillas', 'Comillas simples y dobles');
        G.game.learn('eco', 'Eco · eco($texto)');
        await scene.say([
          'Tobin: Bien. Muy bien. Toma esto: la palabra que los Registradores usaban para cerrar los libros. Pronúnciala en combate y golpeará a todo lo que te rodee.',
          'Tobin: Y recuerda: el bosque come nombres. Si oyes a alguien llamarte, no contestes.',
        ]);
        G.game.autosave();
        return;
      }
      if (S.flags.ch2_done) { await scene.say(['Tobin: Las siete y cinco. Las siete y seis. *(Se ríe, ronco.)* Había olvidado que los minutos se pueden contar hacia delante.']); return; }
      if (S.flags.ch1_done) { await scene.say(['Tobin: La Torre. Imelda Ossel tenía el taller arriba. La mejor relojera del gremio… hasta la tarde en que dejó de bajar. Si alguien paró el tiempo, fue con sus manos.']); return; }
      await scene.say(['Tobin: La primera página. En blanco. Siempre me pregunté quién debía estar ahí. Ahora te miro y creo que ya lo sé.']);
    }),

    chest('town_c1', 1460, { ecos: 60, items: { eter: 1 }, gear: ['hacha_vigilia', 'guantes_copista'] }),

    // ── El camino del norte, hacia las Salinas (Capítulo III) ──
    {
      type: 'door', id: 'camino_norte', x: 560, label: 'Camino de las Salinas', promptH: 56, showIf: (S) => S.flags.ch2_done,
      interact: async (scene) => {
        scene.G.audio.play('cloth', { vol: 0.5 });
        scene.leaving = true; scene.locked++;
        scene.G.game.goto('salinas', 60, { face: 1 });
      },
    },

    // ── La puerta de la Torre del Reloj (Capítulo II) ──
    {
      type: 'door', id: 'torre_puerta', x: 1300, label: 'Torre del Reloj', promptH: 70, showIf: (S) => S.flags.ch1_done,
      interact: async (scene) => {
        scene.G.audio.play('door', { vol: 0.6 });
        scene.leaving = true; scene.locked++;
        scene.G.game.goto('torre', 60, { face: 1 });
      },
      draw: (c, scene, e, cam) => {
        const x = Math.round(e.x - cam), g = scene.area.ground;
        blit(c, 'env.keep.tiles', CUT.keepDoor, x - 24, g - 64, {});
        glow(c, x, g - 30, 30, 'rgba(216,166,87,ALPHA)', 0.16 + Math.sin(scene.t * 2) * 0.05);
      },
    },
  ],
};
