// EL BOSQUE DE LAS RAÍCES — belleza inquietante. El bosque intentó escribir animales y se quedó a medias.
// Enseña: tipos de datos, booleanos y comparaciones. Enemigos en grupo.
import { lantern, chest, note, enemy, barrier } from '../common.js';
import { solve } from '../../narrative/puzzles.js';
import { glow } from '../../engine/renderer.js';
import { runPHP } from '../../lang/php/interpreter.js';

export const FOREST = {
  name: 'El Bosque de las Raíces', sub: 'Aquí el Códice dejó frases a medio escribir',
  painter: 'forest', music: 'forest', width: 2000, ground: 246, spawn: 40, vignette: 0.75, fog: 'rgba(120,160,110,1)',
  ambient: { firefly: 4, leaf: 2 },
  trees: [{ x: 40, f: 0.7 }, { x: 420, f: 0.7, flip: true }, { x: 900, f: 0.7 }, { x: 1400, f: 0.7, flip: true }, { x: 1800, f: 0.7 }],
  front: [{ type: 'tree', x: 700 }, { type: 'tree', x: 1600, flip: true }],
  lights: [{ x: 1040, y: 210, r: 50, c: 'rgba(160,240,190,ALPHA)', a: 0.3 }],
  exits: [
    { side: 'left', to: 'town', toX: 1660 },
    { side: 'right', to: 'keep', toX: 40, requires: (S) => S.flags.forest_shrine, blockedText: ['Las raíces se cierran en un muro vivo. Ordo: El santuario. El bosque no deja pasar a quien no sabe distinguir lo verdadero de lo falso.'] },
  ],

  async onEnter(scene) {
    const S = scene.G.state;
    if (S.flags.forest_arrived) return;
    S.flags.forest_arrived = true;
    await scene.wait(1);
    await scene.say([
      'Ordo: Mira las raíces. Algunas son texto. Frases a medio escribir que el bosque usó para crecer.',
      'Ordo: Las Tejedoras cazan en grupo. Cuando tengas varios enemigos delante, recuerda que *Escribir* te deja golpear a más de uno en el mismo turno.',
    ]);
  },

  entities: [
    lantern('forest_1', 120),
    enemy('spiders1', 420, 'arana', { group: ['arana', 'arana', 'arana'], range: 30 }),
    note('lore_raiz', 560, 'Raíz escrita', [
      'Una raíz gruesa con letras talladas desde dentro: _«$animal = "cier"»_. El resto nunca se escribió.',
      'Ordo: El bosque quería un ciervo. Se le acabó la tinta en la segunda sílaba. Lo que salió de ahí lo has visto ya.',
    ]),
    enemy('thing1', 760, 'engendro', { range: 50 }),
    enemy('hound1', 980, 'sabueso', { range: 60 }),

    // ── El Santuario de las Raíces: booleanos ──
    {
      type: 'shrine', id: 'shrine', x: 1150, label: (S) => S.flags.forest_shrine ? 'Santuario' : 'Inscribir', promptH: 64,
      draw: (c, scene, e, cam) => {
        const x = Math.round(e.x - cam), g = scene.area.ground, ok = scene.G.state.flags.forest_shrine;
        c.fillStyle = '#2a3326'; c.fillRect(x - 14, g - 40, 28, 40); c.fillStyle = '#3a4734'; c.fillRect(x - 18, g - 46, 36, 7);
        c.fillStyle = ok ? '#bff1fb' : '#7a8a6a'; c.fillRect(x - 3, g - 32, 6, 10);
        glow(c, x, g - 28, 40, ok ? 'rgba(127,214,232,ALPHA)' : 'rgba(160,240,140,ALPHA)', ok ? 0.45 : 0.18 + Math.sin(scene.t * 2) * 0.06);
      },
      interact: async (scene) => {
        const G = scene.G, S = G.state;
        if (S.flags.forest_shrine) { await scene.say(['El santuario zumba en voz baja. Las raíces del este están abiertas.']); return; }
        if (!S.flags.shrine_intro) {
          S.flags.shrine_intro = true;
          await scene.say([
            'Ordo: El Santuario de las Raíces. Los Escribas lo usaban para enseñar a los aprendices la diferencia entre *verdadero* y *falso*.',
            'Ordo: Una comparación —`<`, `>`, `==`, `===`— no es una orden: es una pregunta. Y su respuesta es un valor: `true` o `false`. Ese valor también se puede guardar en una variable.',
          ]);
        }
        const r1 = await solve(scene, {
          kicker: 'Santuario · Primera raíz', title: 'Los tipos del mundo', concepts: ['tipos'], expectedTime: 80,
          prompt: `La primera raíz pide cuatro ofrendas, una de cada tipo:<pre>$edad     → un entero: 40
$velocidad → un decimal: 25,4
$piloto   → un texto: Vey
$activo   → un booleano: verdadero</pre>Recuerda: los decimales llevan punto y los booleanos no llevan comillas.`,
          starter: '$edad = █;\n$velocidad = ;\n$piloto = ;\n$activo = ;',
          check: (res) => {
            const v = res.vars;
            if (v.edad !== 40) return { ok: false, msg: '$edad debe ser el entero 40.' };
            if (v.velocidad !== 25.4) return { ok: false, msg: typeof v.velocidad === 'string' ? '$velocidad es un texto: quítale las comillas.' : '$velocidad debe ser el decimal 25.4 (con punto).' };
            if (v.piloto !== 'Vey') return { ok: false, msg: '$piloto debe ser el texto "Vey", con comillas.' };
            if (v.activo !== true) return { ok: false, msg: v.activo === 'true' ? '"true" entre comillas es un texto. El booleano va sin comillas.' : '$activo debe ser true.' };
            return { ok: true, msg: 'Cuatro tipos, cuatro ofrendas.' };
          },
          hints: ['Cada línea es una asignación y termina en <code>;</code>.', 'Decimal con punto: <code>25.4</code>. Texto con comillas: <code>"Vey"</code>. Booleano sin comillas: <code>true</code>.'],
        });
        if (!r1.ok) return;
        G.game.codex('tipos', 'Tipos de datos');
        const r2 = await solve(scene, {
          kicker: 'Santuario · Segunda raíz', title: 'Verdadero o falso', concepts: ['booleanos'], expectedTime: 90,
          prompt: `La segunda raíz solo se abre si hay luz suficiente <em>y</em> el viajero no está corrupto.<br><code>$luz</code> y <code>$corrupcion</code> ya existen.<br>Guarda en <code>$abrir</code> la condición: <code>$luz</code> mayor o igual que 3 <em>y</em> <code>$corrupcion</code> igual a 0.<br>Se comprobará con varios valores.`,
          vars: { luz: 4, corrupcion: 0 }, showVars: true, starter: '$abrir = █;',
          check: (res, code) => {
            const cases = [[4, 0, true], [3, 0, true], [2, 0, false], [5, 1, false], [1, 2, false]];
            for (const [l, c, exp] of cases) {
              const out = runPHP(code, { vars: { luz: l, corrupcion: c } });
              if (out.error) return { ok: false, msg: out.error.phpMessage };
              if (out.vars.abrir !== exp) return { ok: false, msg: `Con $luz = ${l} y $corrupcion = ${c}, $abrir vale ${JSON.stringify(out.vars.abrir)}; debería ser ${exp}.` };
            }
            return { ok: true, msg: 'Las raíces se apartan.' };
          },
          hints: ['Necesitas dos comparaciones unidas con <code>&&</code> (y).', '<code>$luz >= 3</code> y <code>$corrupcion == 0</code>.', '<code>$abrir = $luz >= 3 && $corrupcion == 0;</code>'],
        });
        if (!r2.ok) return;
        S.flags.forest_shrine = true;
        G.game.codex('booleanos', 'Verdad y comparación');
        G.audio.play('heavy', { vol: 0.7 }); G.audio.play('magic', { vol: 0.6, delay: 0.3 }); G.renderer.shake(3, 0.8);
        await scene.say(['Ordo: Verdadero y falso. Parece poco. Todo lo que decide algo en este mundo empieza así.', 'Ordo: El camino del este está libre. La Fortaleza del Umbral nos espera. Y algo dentro de ella, también.']);
        G.game.autosave();
      },
    },
    barrier('roots_gate', 1880, (S) => S.flags.forest_shrine, (c, scene, e, cam) => {
      if (scene.G.state.flags.forest_shrine) return;
      const x = Math.round(e.x - cam), g = scene.area.ground;
      c.fillStyle = '#1e2a18';
      for (let i = 0; i < 7; i++) { c.fillRect(x - 10 + Math.sin(i * 2.1) * 6, g - 120 + i * 17, 20, 18); }
      glow(c, x, g - 60, 40, 'rgba(160,240,140,ALPHA)', 0.12);
    }),

    // ── Fragmentos del nombre (misión de Maren) ──
    {
      type: 'fragment', id: 'name_frag', x: 1520, label: 'Escuchar', promptH: 40, hidden: (S) => S.flags.has_name_fragments || !S.quests.maren,
      draw: (c, scene, e, cam) => {
        if (scene.G.state.flags.has_name_fragments || !scene.G.state.quests.maren) return;
        const x = Math.round(e.x - cam), g = scene.area.ground;
        glow(c, x, g - 20, 30, 'rgba(232,224,204,ALPHA)', 0.25 + Math.sin(scene.t * 3) * 0.1);
        if (Math.random() < 0.08) scene.G.particles.emit('dust', e.x, g - 20, 1);
      },
      interact: async (scene) => {
        const G = scene.G, S = G.state;
        await scene.say([
          'Entre las raíces, algo suena como una campanilla muy lejana. La campanilla de Maren responde en tu bolsillo.',
          '_«…Ali… …da… …ra…»_',
          'Ordo: Fragmentos de un nombre. NULL no lo borró del todo: lo partió en trozos y los dejó aquí. Llévaselos a Maren. Ella sabrá qué hacer con ellos. O tú.',
        ]);
        S.flags.has_name_fragments = true;
        G.audio.play('gem', { vol: 0.7 });
        G.ui.toast('Misión', 'Fragmentos del nombre: vuelve con Maren');
      },
    },
    enemy('wisps1', 1650, 'espectroMenor', { group: ['espectroMenor', 'espectroMenor'], range: 40 }),
    chest('forest_c1', 1760, { items: { tonico: 1 }, ecos: 80, gear: ['hacha_bruma', 'collar_plumas'] }),
  ],
};
