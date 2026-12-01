// EL ARCHIVO HUNDIDO — donde los libros siguen leyéndose solos.
// Enseña: echo, variables, aritmética. Primer combate. Elección de Juramento.
import { lantern, chest, note, barrier, drawGate, enemy } from '../common.js';
import { solve } from '../../narrative/puzzles.js';
import { OATHS } from '../../combat/oaths.js';
import { glow } from '../../engine/renderer.js';
import { keyLabel } from '../../engine/bindings.js';
const K = (G, a) => G.input.codes(a).slice(0, 2).map(keyLabel).join(' o ');

const BRIDGE_A = 690, BRIDGE_B = 774, PLANKS = 6;

export const ARCHIVE = {
  name: 'El Archivo Hundido', sub: 'Donde los libros siguen leyéndose solos',
  painter: 'archive', music: 'archive', width: 1560, ground: 250, spawn: 60, vignette: 0.7,
  ambient: { dust: 6 },
  shafts: [160, 520, 860, 1240],
  modules: [
    { k: 'stairs', x: 30, f: 0.85 }, { k: 'gargoyle', x: 330, f: 0.85 }, { k: 'torches', x: 860, f: 0.85 },
    { k: 'chandelier', x: 1000, f: 0.85 }, { k: 'rubble', x: 1180, f: 0.85 }, { k: 'arch', x: 1470, f: 1 },
  ],
  lights: [{ x: 194, y: 200, r: 40 }, { x: 1048, y: 196, r: 46 }, { x: 1300, y: 205, r: 40 }],
  exits: [
    { side: 'left', to: null, requires: () => false, blockedText: ['Ordo: Por ahí solo hay piedra y siglos. Te lo digo yo, que los he contado.'] },
    { side: 'right', to: 'town', toX: 40, requires: (S) => S.flags.archive_scale, blockedText: ['Ordo: La Balanza sigue torcida. El Umbral no deja salir a nadie que no sepa contar.'] },
  ],

  async onEnter(scene) {
    const S = scene.G.state;
    if (S.flags.ordo_met) return;
    const p = scene.player, G = scene.G;
    p.anim.set('hero.crouch');
    await scene.wait(1.4);
    p.anim.set('hero.idle');
    await scene.wait(0.6);
    G.audio.play('magic', { vol: 0.5 });
    S.flags.ordo_met = true;
    G.game.autosave();
    scene.ordo.x = p.x + 60; scene.ordo.y = scene.area.ground - 70;
    G.particles.emit('code', scene.ordo.x, scene.ordo.y, 30);
    await scene.say([
      'Ordo: Ah. Estás vivo. O algo que se le parece bastante.',
      'Ordo: No te molestes en buscar tu nombre: ya lo he buscado yo. Dos veces. No figuras en el Registro. En *ninguna* página.',
      { who: 'Vey', text: '…¿Dónde estoy?' },
      'Ordo: En el Archivo Hundido. El último lugar del mundo donde los libros todavía se leen solos. Yo soy Ordo. Era el índice de todo esto.',
      'Ordo: Ahora soy el índice de casi nada. Pero índice, al fin y al cabo.',
      { who: 'Vey', text: 'No recuerdo nada.' },
      'Ordo: Mejor. Los que recuerdan suelen tener prisa por irse, y luego NULL los alcanza en el pasillo.',
      'Ordo: Pero algo habrá que llamarte. No pienso pasarme el viaje diciendo «eh, tú».',
      'Ordo: Los Escribas marcaban en el margen lo que aún no tenía valor: tres letras, *V. E. Y.* «Variable En Espera». Eres exactamente eso.',
      { who: 'Vey', text: '…Vey.', onShow: () => { S.player.name = 'Vey'; S.flags.vey_nombrado = true; scene.refreshHud(); } },
      'Ordo: Provisional. Hasta que tengas uno de verdad. Un nombre que nadie te ha dado no se puede borrar… pero tampoco se puede guardar.',
      `Ordo: Camina. _(${K(G, 'left')} / ${K(G, 'right')} para moverte, ${K(G, 'interact')} para interactuar, ${K(G, 'attack')} para golpear, ${K(G, 'pause')} para el Folio; ${K(G, 'inventory')} inventario, ${K(G, 'map')} mapa.)_ La salida está al este. Detrás de tres cosas que no se van a abrir solas.`,
    ]);
    G.game.autosave();
  },

  entities: [
    note('lore_escriba', 150, 'Página suelta', [
      '_«…y escribimos el río para que corriera, y el río corrió. Escribimos la piedra para que pesara, y la piedra pesó.»_',
      '_«Lo que nadie escribió fue qué hacer si un día dejábamos de escribir.»_',
      'Ordo: Una página de los Escribas. Hay miles por el suelo. Nadie las recoge: dan frío.',
    ]),
    lantern('archive_1', 230),

    // ── La Puerta Muda: echo ──
    {
      type: 'lectern', id: 'lectern_echo', x: 410, label: (S) => S.flags.archive_echo ? 'Atril' : 'Inscribir', promptH: 50,
      draw: (c, scene, e, cam) => {
        const x = Math.round(e.x - cam), g = scene.area.ground;
        c.fillStyle = '#1c2a2a'; c.fillRect(x - 2, g - 26, 4, 26); c.fillRect(x - 8, g - 2, 16, 2);
        c.fillStyle = '#2d4040'; c.fillRect(x - 10, g - 32, 20, 7);
        c.fillStyle = scene.G.state.flags.archive_echo ? '#7fd6e8' : '#d9d0b8'; c.fillRect(x - 7, g - 31, 14, 3);
        glow(c, x, g - 30, 22, 'rgba(127,214,232,ALPHA)', scene.G.state.flags.archive_echo ? 0.3 : 0.12);
      },
      interact: async (scene) => {
        const S = scene.G.state;
        if (S.flags.archive_echo) { await scene.say(['Ordo: La puerta ya te ha oído. Es más de lo que la mayoría consigue de una puerta.']); return; }
        if (!S.flags.echo_intro) {
          S.flags.echo_intro = true;
          await scene.say([
            'Ordo: La Puerta Muda. No tiene cerradura: tiene oídos. Solo se abre si alguien le *dice* algo en la Lengua de los Fundadores.',
            'Ordo: La gente de ahora la llama PHP. Los Escribas la llamaban simplemente «la Lengua», que es lo que pasa cuando eres el único que habla.',
            'Ordo: La primera palabra que aprende cualquiera es `echo`. Hace que algo exista en voz alta. Lo que quieras decir va entre comillas, y la frase termina con `;`.',
            'Ordo: Pídele que se abra. Educadamente, si puede ser. Es una puerta muy antigua.',
          ]);
        }
        const r = await solve(scene, {
          kicker: 'La Puerta Muda', title: 'La primera palabra', concepts: ['echo'], expectedTime: 60,
          prompt: `La puerta escucha. Haz que el Códice pronuncie <em>Ábrete</em>.<pre>echo "Hola";</pre>muestra <code>Hola</code>. Cambia el texto entre las comillas.`,
          starter: 'echo "█";',
          check: (res) => {
            const o = res.output.trim();
            if (o === 'Ábrete' || o === 'Abrete' || o.toLowerCase() === 'ábrete' || o.toLowerCase() === 'abrete') return { ok: true, msg: 'La piedra se estremece.' };
            if (!o) return { ok: false, msg: 'La puerta no ha oído nada. ¿Está el texto dentro de las comillas?' };
            return { ok: false, msg: `La puerta ha oído «${o}». No es lo que espera.` };
          },
          hints: ['Lo que va entre las comillas es lo que se dice.', 'Escribe la palabra Ábrete entre las comillas y termina con <code>;</code>.', '<code>echo "Ábrete";</code>'],
        });
        if (!r.ok) { await scene.say(['Ordo: La puerta sigue esperando. Tiene tiempo: lleva siglos sin hacer otra cosa.']); return; }
        S.flags.archive_echo = true;
        scene.G.audio.play('heavy', { vol: 0.8 }); scene.G.audio.play('chain', { vol: 0.6, delay: 0.2 });
        scene.G.renderer.shake(2, 0.6);
        scene.G.game.codex('echo', 'echo: la Palabra');
        const gate = scene.entity('gate_muda');
        for (let i = 0; i <= 30; i++) { gate.open = i / 30; await scene.wait(0.03); }
        await scene.say([
          'Ordo: Mira eso. Has hablado y el mundo ha escuchado. Así funciona todo aquí: el Códice ejecuta lo que se le escribe, de arriba abajo, una instrucción tras otra.',
          'Ordo: Cada `;` es un punto final. Si lo olvidas, el Códice no entiende dónde termina tu frase. Lo descubrirás pronto, y de mala manera.',
          'Ordo: Y algo más: las palabras dichas en la Lengua dejan rastro. La puerta te ha devuelto una. Se llama *Luz*, y los que viven a oscuras la detestan.',
        ]);
        scene.G.game.learn('luz', 'Luz · luz($objetivo)');
        scene.G.game.autosave();
      },
    },
    { ...barrier('gate_muda', 470, (S) => S.flags.archive_echo), draw: (c, scene, e, cam) => drawGate(c, scene, e, cam, e.open ?? (scene.G.state.flags.archive_echo ? 1 : 0)) },

    note('lore_lector', 560, 'Lector petrificado', [
      'Un hombre sentado ante un atril, cubierto de polvo. Tiene los ojos abiertos. El libro que sostiene pasa las páginas solo.',
      'Ordo: Se llamaba… No. Ya no se llamaba nada. NULL le quitó el nombre y el cuerpo no se ha enterado.',
    ], { label: 'Examinar', promptH: 46, always: true, draw: (c, scene, e, cam) => {
      const x = Math.round(e.x - cam), g = scene.area.ground;
      c.fillStyle = '#1b2626'; c.fillRect(x - 6, g - 22, 12, 22); c.fillStyle = '#263636'; c.fillRect(x - 4, g - 30, 8, 8);
      c.fillStyle = '#5b6b5f'; c.fillRect(x + 6, g - 18, 9, 3);
      if (Math.sin(scene.t * 1.7) > 0.96) scene.G.particles.emit('dust', e.x + 10, g - 18, 1);
    } }),

    // ── El Puente de los Valores: variables ──
    {
      type: 'lever', id: 'bridge_mech', x: 640, label: (S) => S.flags.archive_bridge ? 'Mecanismo' : 'Inscribir', promptH: 50,
      draw: (c, scene, e, cam) => {
        const x = Math.round(e.x - cam), g = scene.area.ground;
        c.fillStyle = '#22302f'; c.fillRect(x - 7, g - 20, 14, 20);
        c.fillStyle = '#d8a657'; c.fillRect(x - 5, g - 18, 10, 2);
        c.font = '6px monospace'; c.fillStyle = '#7fd6e8'; c.textAlign = 'center';
        c.fillText('$tablones', x, g - 24);
      },
      interact: async (scene) => {
        const G = scene.G, S = G.state;
        if (S.flags.archive_bridge) { await scene.say(['Ordo: Seis tablones. Ni uno más. Los Escribas eran tacaños con la madera.']); return; }
        if (!S.flags.var_intro) {
          S.flags.var_intro = true;
          await scene.say([
            'Ordo: El Puente de los Valores. El mecanismo lee una *variable* llamada `$tablones` y coloca tantos tablones como diga.',
            'Ordo: Una variable es un nombre que guarda un valor. Siempre empieza por `$`. Se le da valor con `=`: `$tablones = 3;`',
            'Ordo: Cuenta el hueco antes de escribir. Si pones pocos, el puente se queda corto. Si pones demasiados, los Escribas te persiguen desde el más allá por despilfarro.',
          ]);
        }
        const gap = BRIDGE_B - BRIDGE_A;
        const r = await solve(scene, {
          kicker: 'El Puente de los Valores', title: 'Dar valor a un nombre', concepts: ['variables'], expectedTime: 60,
          prompt: `El hueco mide <em>${gap}</em> pasos y cada tablón cubre <em>${gap / PLANKS}</em>.<br>El mecanismo lee la variable <code>$tablones</code>. Dale el número exacto de tablones que hacen falta.<pre>$nombre = valor;</pre>`,
          starter: '$tablones = █;',
          onRun: (res) => {
            const n = res.vars.tablones;
            if (typeof n === 'number' && !res.error) S.flags.bridge_planks = Math.max(0, Math.min(10, Math.floor(n)));
          },
          check: (res) => {
            const n = res.vars.tablones;
            if (n === undefined) return { ok: false, msg: 'El mecanismo no encuentra $tablones. ¿Lleva el $?' };
            if (typeof n === 'string') return { ok: false, msg: 'Has guardado un texto. El mecanismo quiere un número, sin comillas.' };
            if (n < PLANKS) return { ok: false, msg: `${n} tablones: el puente se queda corto.` };
            if (n > PLANKS) return { ok: false, msg: `${n} tablones: sobran. Los Escribas desaprueban.` };
            return { ok: true, msg: 'Seis tablones encajan en su sitio.' };
          },
          hints: ['Divide el hueco entre lo que cubre cada tablón.', `${gap} entre ${gap / PLANKS} son 6.`, '<code>$tablones = 6;</code>'],
        });
        if (!r.ok) { S.flags.bridge_planks = 0; return; }
        S.flags.archive_bridge = true;
        G.game.codex('variables', 'Variables: los Valores');
        S.flags.bridge_planks = 0;
        for (let i = 1; i <= PLANKS; i++) { S.flags.bridge_planks = i; G.audio.play('heavy', { vol: 0.35, rate: 1.4 }); G.particles.emit('dust', BRIDGE_A + (i - 0.5) * (gap / PLANKS), scene.area.ground, 6); await scene.wait(0.18); }
        await scene.say(['Ordo: Una variable con su valor y un mecanismo que la lee. Acabas de entender la mitad del mundo. La otra mitad intentará matarte en la sala de al lado.']);
        G.game.autosave();
      },
    },
    {
      type: 'bridge', id: 'bridge', x: BRIDGE_A, layer: 'back',
      draw: (c, scene, e, cam) => {
        const g = scene.area.ground, x0 = Math.round(BRIDGE_A - cam), w = BRIDGE_B - BRIDGE_A;
        c.fillStyle = '#020405'; c.fillRect(x0, g - 2, w, 60);
        const grad = c.createLinearGradient(0, g, 0, g + 40); grad.addColorStop(0, 'rgba(127,214,232,.08)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = grad; c.fillRect(x0, g, w, 40);
        const n = scene.G.state.flags.archive_bridge ? PLANKS : (scene.G.state.flags.bridge_planks || 0);
        const pw = w / PLANKS;
        for (let i = 0; i < n; i++) {
          const px = Math.round(x0 + i * pw);
          c.fillStyle = '#4a3324'; c.fillRect(px + 1, g - 2, Math.ceil(pw) - 1, 5);
          c.fillStyle = '#6b4a30'; c.fillRect(px + 1, g - 2, Math.ceil(pw) - 1, 1);
          c.fillStyle = '#2a1c12'; c.fillRect(px + 1, g + 3, Math.ceil(pw) - 1, 1);
        }
        c.fillStyle = '#3a2a1c'; c.fillRect(x0 - 1, g - 10, 2, 12); c.fillRect(x0 + w - 1, g - 10, 2, 12);
      },
    },
    barrier('bridge_block', BRIDGE_A - 6, (S) => S.flags.archive_bridge),

    // ── La Sala de Lectura: primer combate ──
    {
      type: 'trigger', id: 'ghost_warn', x: 800,
      tick: async (scene) => {
        const S = scene.G.state;
        if (S.flags.ghost_warned || scene.player.x < 800) return;
        S.flags.ghost_warned = true;
        await scene.runScript(() => scene.say([
          'Ordo: Quieto. ¿Lo ves? Un Espectro del Índice. Antes era un lector. Leyó tanto tiempo que el libro empezó a leerlo a él.',
          `Ordo: No puedes razonar con él. Puedes golpearlo primero, eso sí: si le das con la espada antes de que te toque (${K(scene.G, 'attack')}), empiezas con ventaja.`,
          'Ordo: Y si te alcanza por la espalda, la ventaja es suya. Elige.',
        ]));
      },
    },
    enemy('ghost1', 1000, 'espectro', { range: 30, aggro: 70, unique: true, onWin: async (scene) => {
      scene.G.state.flags.archive_ghost = true;
    } }),

    lantern('archive_2', 1090, { after: async (scene) => {
      const G = scene.G, S = G.state;
      if (S.flags.oath || !S.flags.archive_ghost) return;
      await scene.say([
        'Ordo: Descansa. Los faroles del Índice siguen ardiendo aunque nadie sabe quién los enciende. Si caes, despertarás junto al último que hayas tocado.',
        'Ordo: Y si caes, tus ecos se quedarán donde caíste. Vuelve a por ellos. Nadie más los quiere, pero son tuyos.',
        'Ordo: Ahora, una formalidad. Los que caminan por el Códice prestan un Juramento: una forma de entender la Lengua. No es para siempre, pero casi.',
      ]);
      const pick = await scene.say([{
        who: 'Ordo', text: 'Elige cómo quieres reescribir el mundo.',
        choices: Object.entries(OATHS).map(([k, o]) => ({ label: o.name, note: o.desc, value: k })),
      }]);
      const k = pick[0];
      S.player.oath = k; S.flags.oath = true;
      const o = OATHS[k];
      if (o.mods.def) S.player.def += o.mods.def;
      G.game.learn(o.tech, o.techName);
      G.audio.play('magic', { vol: 0.7 });
      G.particles.emit('code', scene.player.x, scene.area.ground - 30, 50);
      G.renderer.flash('#7fd6e8', 0.2);
      const lines = {
        compilador: 'Ordo: Compilador. Impaciente. Quieres que el código sea un arma antes de entender por qué funciona. Me gusta. No me hagas arrepentirme.',
        centinela: 'Ordo: Centinela. Prudente. Prefieres entender el golpe antes de devolverlo. Vivirás más que la mayoría. No es mucho decir, pero algo es.',
        oraculo: 'Ordo: Oráculo. Quieres ver lo que viene antes de que llegue. Cuidado: los que ven demasiado lejos se tropiezan con lo que tienen delante.',
      };
      await scene.say([lines[k], 'Ordo: Pulsa Tab cuando quieras revisar tu Juramento, tus técnicas y todo lo que has aprendido. Lo apunto todo. Es lo único que sé hacer.']);
      G.game.autosave();
    } }),
    chest('archive_c1', 1170, { items: { tonico: 2, eter: 1 }, gear: ['escudo_redondo', 'jubon_cuero'] }, { say: ['Ordo: Un escudo de tablas y un jubón. Póntelos en el Folio (I): todo lo que llevas encima cuenta en combate.'] }),

    // ── La Balanza del Umbral: aritmética ──
    {
      type: 'scale', id: 'scale', x: 1330, label: (S) => S.flags.archive_scale ? 'Balanza' : 'Inscribir', promptH: 62,
      draw: (c, scene, e, cam) => {
        const x = Math.round(e.x - cam), g = scene.area.ground, ok = scene.G.state.flags.archive_scale;
        const tilt = ok ? 0 : Math.sin(scene.t * 1.2) * 1.5 + 6;
        c.fillStyle = '#3a2f1c'; c.fillRect(x - 2, g - 44, 4, 44); c.fillRect(x - 10, g - 3, 20, 3);
        c.save(); c.translate(x, g - 44); c.rotate(tilt * Math.PI / 180);
        c.fillStyle = '#d8a657'; c.fillRect(-26, -1, 52, 2);
        c.fillRect(-27, 1, 1, 10); c.fillRect(26, 1, 1, 10); c.fillRect(-32, 11, 12, 2); c.fillRect(20, 11, 12, 2);
        c.restore();
        glow(c, x, g - 44, 30, 'rgba(216,166,87,ALPHA)', ok ? 0.35 : 0.12);
      },
      interact: async (scene) => {
        const G = scene.G, S = G.state;
        if (S.flags.archive_scale) { await scene.say(['La Balanza está quieta. Por primera vez en mucho tiempo, algo en este lugar está en equilibrio.']); return; }
        if (!S.flags.scale_intro) {
          S.flags.scale_intro = true;
          await scene.say([
            'Ordo: La Balanza del Umbral. En un platillo hay tres pesas de doce. En el otro, nada. El Umbral solo se abre cuando pesan lo mismo.',
            'Ordo: Las variables también guardan el resultado de una cuenta. `+`, `-`, `*` y `/`. No hace falta que hagas la cuenta tú: que la haga el Códice, que para eso está.',
          ]);
        }
        const r = await solve(scene, {
          kicker: 'La Balanza del Umbral', title: 'Que el Códice cuente', concepts: ['aritmetica', 'variables'], expectedTime: 70,
          prompt: `En el platillo izquierdo hay <em>3 pesas de 12</em>.<br>Guarda en <code>$peso</code> el contrapeso calculándolo con una multiplicación (<code>*</code>). Después muéstralo con <code>echo</code>.`,
          starter: '$peso = █;\necho $peso;',
          check: (res, code) => {
            if (res.vars.peso !== 36) return { ok: false, msg: res.vars.peso === undefined ? 'No hay $peso.' : `$peso vale ${res.vars.peso}. La Balanza no se mueve.` };
            if (!/\*/.test(code)) return { ok: false, msg: 'El resultado es correcto, pero el Umbral quiere ver la cuenta: usa *.' };
            if (res.output.trim() !== '36') return { ok: false, msg: 'Falta mostrar $peso con echo.' };
            return { ok: true, msg: 'Treinta y seis. Los platillos se nivelan.' };
          },
          hints: ['Tres pesas de doce: tres por doce.', 'La multiplicación se escribe con <code>*</code>.', '<code>$peso = 3 * 12;</code>'],
        });
        if (!r.ok) return;
        S.flags.archive_scale = true;
        G.game.codex('aritmetica', 'Aritmética');
        G.audio.play('crit', { vol: 0.6 });
        G.audio.play('door', { vol: 0.7, delay: 0.4 });
        G.renderer.shake(2, 0.5);
        await scene.say([
          'Ordo: Equilibrio. El Umbral está abierto.',
          'Ordo: Ahí fuera está Vigilia, la ciudad del último atardecer. Lleva cuarenta años con el sol a punto de ponerse.',
          { who: 'Vey', text: '¿Cuarenta años?' },
          'Ordo: Algo se rompió en su reloj. Nadie allí envejece, ni avanza, ni se va. Te caerán bien. Son casi tan raros como tú.',
        ]);
        G.game.autosave();
      },
    },
    barrier('scale_gate', 1420, (S) => S.flags.archive_scale),
    { type: 'deco', id: 'exit_arch', x: 1500, layer: 'back', draw: (c, scene, e, cam) => { const ok = scene.G.state.flags.archive_scale; glow(c, e.x - cam, scene.area.ground - 50, 60, ok ? 'rgba(255,170,110,ALPHA)' : 'rgba(127,214,232,ALPHA)', ok ? 0.35 : 0.1); } },
    enemy('wisp1', 1250, 'espectroMenor', { range: 30 }),
  ],
};
