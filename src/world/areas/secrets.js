// ZONAS OPCIONALES Y SECRETOS: el mundo deja de ser un pasillo.
// Muros que suenan huecos, puertas que se abren con llaves de otra región, atajos que solo se abren desde dentro,
// jefes que nadie te obliga a buscar y recompensas que no están en ningún otro sitio.
import { lantern, chest, note, enemy, npc } from '../common.js';
import { glow } from '../../engine/renderer.js';
import { blit, CUT } from '../paint.js';
import { teach } from '../../narrative/tutorials.js';

// ── Lista de secretos (para el mapa y el diario de descubrimientos) ──
export const SECRETS = [
  { id: 'cripta', region: 'archive', name: 'La Cripta del Índice', hint: 'Ordo: En el Archivo hay un muro que suena hueco cerca del cofre del fondo.' },
  { id: 'cripta_atajo', region: 'archive', name: 'La escalera de la Cripta', hint: 'Ordo: La Cripta debería tener otra salida. Los archiveros no subían por un agujero.' },
  { id: 'tejados', region: 'town', name: 'Los Tejados de Vigilia', hint: 'Ordo: En Vigilia hay una escalera de mano apoyada en una fachada. Nadie sube nunca.' },
  { id: 'tomas', region: 'town', name: 'La voz de la chimenea', hint: 'Ordo: Desde los tejados se oye a alguien. O algo.' },
  { id: 'claro', region: 'forest', name: 'El Claro Hundido', hint: 'Ordo: Las raíces del Bosque forman un muro… y una de ellas está podrida.' },
  { id: 'armeria', region: 'keep', name: 'La Armería Sellada', hint: 'Ordo: En la Fortaleza hay una puerta con una cerradura antigua. La llave no estará en la Fortaleza.' },
];
export const found = (S, id) => !!S.flags['secret_' + id];
function discover(scene, id) {
  const S = scene.G.state; if (found(S, id)) return;
  S.flags['secret_' + id] = true;
  const sc = SECRETS.find(s => s.id === id);
  scene.G.audio.play('gem', { vol: 0.6 });
  scene.G.ui.toast('Secreto descubierto', `${sc ? sc.name : id} · ${SECRETS.filter(s => found(S, s.id)).length}/${SECRETS.length}`, { icon: 'eye', cyan: true, life: 4 });
}

// ── Muro agrietado: se rompe con el golpe de iniciativa y deja un paso a otra zona ──
export function crackedWall(id, x, to, toX, opts = {}) {
  const flag = 'wall_' + id;
  return {
    type: 'door', id, x, promptH: 70, breakable: true,
    label: (S) => S.flags[flag] ? (opts.label || 'Entrar') : null,
    hidden: (S) => !S.flags[flag],
    // al acercarse, Ordo lo nota una vez (sin bloquear al jugador)
    tick: (scene, e) => {
      const S = scene.G.state;
      if (S.flags[flag] || S.flags['hinted_' + id] || Math.abs(scene.player.x - e.x) > 70) return;
      S.flags['hinted_' + id] = true;
      scene.G.ui.toast('Ordo', opts.hint || 'Ese muro suena hueco. Golpéalo.', { icon: 'eye', life: 4 });
      teach(scene.G, 'secretos');
    },
    onBreak: (scene, e) => {
      const S = scene.G.state; if (S.flags[flag]) return;
      S.flags[flag] = true;
      scene.G.audio.play('heavy', { vol: 0.8 }); scene.G.renderer.shake(5, 0.4);
      scene.G.particles.emit('dust', e.x, scene.area.ground - 30, 40, { spread: 16 });
      discover(scene, opts.secret || id);
      scene.G.game.autosave();
    },
    interact: async (scene) => {
      scene.G.audio.play('cloth', { vol: 0.5 });
      scene.leaving = true; scene.locked++;
      scene.G.game.goto(to, toX, { face: 1 });
    },
    draw: (c, scene, e, cam) => {
      const S = scene.G.state, x = Math.round(e.x - cam), g = scene.area.ground, open = S.flags[flag];
      if (open) {
        // un hueco oscuro con los bordes rotos
        c.fillStyle = '#050407'; c.beginPath(); c.moveTo(x - 15, g); c.lineTo(x - 17, g - 40); c.lineTo(x - 9, g - 58); c.lineTo(x + 6, g - 62); c.lineTo(x + 16, g - 44); c.lineTo(x + 15, g); c.fill();
        glow(c, x, g - 30, 28, opts.glow || 'rgba(127,214,232,ALPHA)', 0.12 + Math.sin(scene.t * 2) * 0.04);
        return;
      }
      c.fillStyle = opts.wall || '#2a2530'; c.fillRect(x - 16, g - 64, 32, 64);
      c.strokeStyle = opts.crack || '#6d6295'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(x - 3, g - 56); c.lineTo(x + 4, g - 42); c.lineTo(x - 4, g - 30); c.lineTo(x + 3, g - 16); c.lineTo(x - 1, g - 4); c.moveTo(x + 4, g - 42); c.lineTo(x + 11, g - 38); c.stroke();
      // polvo que cae: la pista visual
      if (Math.random() < 0.04) scene.G.particles.emit('dust', e.x + (Math.random() * 20 - 10), g - 60, 1, { spread: 2 });
    },
  };
}

// ── Pasaje: escalera, trampilla o puerta a otra zona; puede pedir llave o abrirse solo desde un lado ──
export function passage(id, x, to, toX, opts = {}) {
  return {
    type: 'door', id, x, promptH: opts.promptH || 74,
    label: (S) => passOpen(S, opts) ? opts.label : (opts.lockedLabel || 'Cerrado'),
    showIf: opts.showIf,
    interact: async (scene) => {
      const S = scene.G.state;
      if (!passOpen(S, opts)) {
        if (opts.key && S.inventory[opts.key]) {
          S.flags['open_' + id] = true; delete S.inventory[opts.key];
          scene.G.audio.play('lock', { vol: 0.7 });
          await scene.say(opts.unlockText || ['La llave gira con un chasquido que suena a siglos.']);
          if (opts.secret) discover(scene, opts.secret);
        } else { scene.G.audio.play('ui_deny', { vol: 0.5 }); await scene.say(opts.lockedText || ['Está cerrado.']); return; }
      }
      if (opts.onUse) await opts.onUse(scene);
      scene.G.audio.play(opts.sfx || 'door', { vol: 0.6 });
      scene.leaving = true; scene.locked++;
      scene.G.game.goto(to, toX, { face: opts.face || 1 });
    },
    draw: (c, scene, e, cam) => {
      const S = scene.G.state, x = Math.round(e.x - cam), g = scene.area.ground, open = passOpen(S, opts);
      if (opts.style === 'ladder') {
        c.strokeStyle = '#5a4630'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(x - 7, g); c.lineTo(x - 5, g - 120); c.moveTo(x + 7, g); c.lineTo(x + 9, g - 120); c.stroke();
        c.lineWidth = 1.5; for (let y = g - 8; y > g - 118; y -= 12) { c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 8, y - 1); c.stroke(); }
      } else if (opts.style === 'hatch') {
        c.fillStyle = '#1b140d'; c.fillRect(x - 14, g - 3, 28, 4); c.fillStyle = '#3d2b18'; c.fillRect(x - 12, g - 2, 24, 2);
      } else {
        blit(c, 'env.keep.tiles', CUT.keepDoor, x - 24, g - 64, {});
        if (!open) { c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x - 18, g - 56, 36, 56); c.fillStyle = '#8a6a3a'; c.fillRect(x - 3, g - 34, 6, 8); }
      }
      if (open) glow(c, x, g - 30, 30, opts.glow || 'rgba(216,166,87,ALPHA)', 0.12 + Math.sin(scene.t * 2) * 0.04);
    },
  };
}
const passOpen = (S, o) => (o.oneWayFlag ? !!S.flags[o.oneWayFlag] : true) && (!o.key || !!S.flags['open_' + o.id]) && (!o.requires || o.requires(S));

// ── Atajo de un solo lado: una palanca que, accionada desde dentro, abre el paso en ambos sentidos ──
function lever(id, x, secretId, text) {
  const flag = 'secret_' + secretId;
  return {
    type: 'lever', id, x, promptH: 40, label: (S) => S.flags[flag] ? 'Accionada' : 'Accionar la palanca',
    interact: async (scene) => {
      const S = scene.G.state; if (S.flags[flag]) return;
      scene.G.audio.play('chain', { vol: 0.7 }); scene.G.renderer.shake(3, 0.3);
      discover(scene, secretId);
      await scene.say(text);
    },
    draw: (c, scene, e, cam) => {
      const on = scene.G.state.flags[flag], x = Math.round(e.x - cam), g = scene.area.ground;
      c.fillStyle = '#2a2430'; c.fillRect(x - 5, g - 14, 10, 14);
      c.strokeStyle = '#b9925a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, g - 12); c.lineTo(x + (on ? 10 : -10), g - 28); c.stroke();
      if (!on) glow(c, x, g - 20, 18, 'rgba(216,166,87,ALPHA)', 0.18 + Math.sin(scene.t * 3) * 0.06);
    },
  };
}

// ═══════════════ LA CRIPTA DEL ÍNDICE (bajo el Archivo) ═══════════════
export const CRIPTA = {
  name: 'La Cripta del Índice', sub: 'Donde se guardaba lo que no debía leerse',
  painter: 'cripta', music: 'ambDungeon', width: 1500, ground: 250, spawn: 60, vignette: 0.8,
  ambient: { dust: 4 },
  lights: [{ x: 210, y: 104 }, { x: 540, y: 140 }, { x: 860, y: 104 }, { x: 1180, y: 140, c: 'rgba(127,214,232,ALPHA)' }, { x: 1400, y: 104 }],
  exits: [{ side: 'left', to: 'archive', toX: 1290 }],
  async onEnter(scene) {
    const S = scene.G.state; if (S.flags.cripta_in) return;
    S.flags.cripta_in = true;
    await scene.wait(0.6);
    await scene.say(['Detrás del muro, una escalera baja a una sala que no figura en ningún plano. Huele a papel que nadie ha abierto en siglos.', 'Ordo: La Cripta del Índice. Aquí guardaban lo que los Escribas preferían que no se leyera. Yo tenía prohibido indexarla. Por eso no la recordaba.']);
  },
  entities: [
    note('lore_cripta1', 240, 'Ficha del catálogo prohibido', [
      'Una ficha de catálogo, escrita con letra pequeña: _«Registro de borrados. Copia única. No consultar.»_',
      'Debajo, una lista de nombres tachados con la misma tinta: cientos. Al final, una línea sin tachar: _«Sareth — pendiente de segundo borrado»_.',
      'Ordo: …Lo borraron dos veces. Aquí lo apuntaron antes de hacerlo.',
    ]),
    enemy('cr_e1', 420, 'espectro', { group: ['espectro', 'espectroMenor', 'espectroMenor'], range: 50 }),
    lantern('cr_l1', 640),
    enemy('cr_e2', 820, 'calavera', { group: ['calavera', 'espectro'], range: 40 }),
    chest('cr_c1', 960, { items: { tonico: 2, llave_armeria: 1 }, ecos: 120, gear: ['collar_intrincado'] }, { say: ['Bajo el polvo, una llave de hierro con una etiqueta: _«Armería · Fortaleza del Umbral»_.', 'Ordo: La Armería Sellada. La Fortaleza tiene una puerta que nunca hemos podido abrir. Ahora sí.'] }),
    enemy('archivero', 1180, 'archivero', { range: 24, unique: true, boss: true, music: 'boss',
      onWin: (scene) => { const S = scene.G.state; S.flags.archivero_down = true; S.inventory.mandoble_hueco = 1; scene.G.ui.toast('Reliquia', 'Mandoble del Centinela', { icon: 'it_mandoble_hueco', life: 4.5 }); } }),
    lever('cr_palanca', 1320, 'cripta_atajo', ['Al bajar la palanca, algo se desliza muy arriba. Por el hueco de la escalera entra luz del Archivo.', 'Ordo: Un atajo. Ya no hace falta romper muros para volver.']),
    passage('cr_escalera', 1420, 'archive', 70, { label: 'Subir al Archivo', lockedLabel: 'Escalera bloqueada', oneWayFlag: 'secret_cripta_atajo', lockedText: ['La escalera sube a oscuras y termina en una losa. Desde aquí no se mueve. Tiene que haber un mecanismo.'] }),
  ],
};

// ═══════════════ LOS TEJADOS DE VIGILIA (sobre la ciudad) ═══════════════
export const TEJADOS = {
  name: 'Los Tejados de Vigilia', sub: 'Aquí arriba siguen siendo las siete menos diez',
  painter: 'tejados', music: 'town', width: 1600, ground: 240, spawn: 60, vignette: 0.6,
  ambient: { ember: 2 },
  lights: [{ x: 300, y: 150 }, { x: 900, y: 140 }, { x: 1400, y: 150 }],
  exits: [
    { side: 'left', to: 'town', toX: 760 },
    { side: 'right', to: 'torre', toX: 60, requires: (S) => S.flags.ch1_done, blockedText: ['Los tejados terminan junto a la Torre del Reloj. Una trampilla cerrada por dentro: todavía no es momento.'] },
  ],
  async onEnter(scene) {
    const S = scene.G.state; if (S.flags.tejados_in) return;
    S.flags.tejados_in = true; discover(scene, 'tejados');
    await scene.wait(0.6);
    await scene.say(['La escalera de mano sube a un mar de tejas. Desde aquí se ve toda Vigilia, quieta, con el sol clavado en el mismo sitio.', 'Ordo: Nadie sube aquí. Lo cual, en mi experiencia, significa que alguien vive aquí.']);
  },
  entities: [
    enemy('tj_e1', 380, 'segundo_perdido', { group: ['segundo_perdido', 'segundo_perdido'], range: 60 }),
    chest('tj_c1', 620, { ecos: 140, gear: ['escudo_votivo'] }),
    lantern('tj_l1', 760),
    npc('tomas', 1000, 'npc.oldman.idle', async (scene) => {
      const S = scene.G.state;
      if (!S.flags.tomas_met) {
        S.flags.tomas_met = true; discover(scene, 'tomas');
        await scene.say([
          'Un viejo sentado junto a una chimenea, con un reloj de bolsillo abierto en la mano. Las agujas no se mueven.',
          'Tomás: ¿Te manda Imelda? No, claro que no. Imelda no manda a nadie. Imelda espera.',
          'Tomás: Yo hacía los relojes con ella. «I. y T.», ¿lo has visto grabado en alguna parte? Cuando el reloj se paró, me subí aquí para no ver cómo ella esperaba.',
          { who: 'Vey', text: 'Ella sigue esperando.' },
          'Tomás: Ya lo sé. Por eso sigo aquí arriba. Ten, esto pagaba las piezas que nunca compramos. A ti te servirá más que a mí.',
        ]);
        scene.G.game.addItem('anillo_diamante');
        if (S.flags.ch2_done) await scene.say(['Tomás: …¿El reloj vuelve a andar? Entonces quizá baje. Mañana. O pasado. Cuando sea la hora.']);
      } else await scene.say([S.flags.ch2_done ? 'Tomás: El reloj anda. Lo oigo desde aquí. Bajaré cuando termine de darle cuerda a este, que ya no la necesita.' : 'Tomás: Las siete menos diez. Siempre las siete menos diez. Es una hora bonita, si no tienes que esperar a nadie.']);
    }, { label: 'Hablar', promptH: 66 }),
    enemy('tj_e2', 1250, 'campanero', { range: 40 }),
    note('lore_tejados', 1420, 'Una teja suelta', ['Debajo de una teja suelta, alguien ha escrito con tiza: _«18:50 — la hora en que dejamos de discutir»_.', 'Ordo: No sé de quién es. Pero alguien lo dejó aquí para no tener que decirlo en voz alta.']),
  ],
};

// ═══════════════ EL CLARO HUNDIDO (en el Bosque) ═══════════════
export const CLARO = {
  name: 'El Claro Hundido', sub: 'El bosque todavía está intentando',
  painter: 'claro', music: 'forest', width: 1200, ground: 246, spawn: 60, vignette: 0.85,
  ambient: { leaf: 3 },
  exits: [{ side: 'left', to: 'forest', toX: 1280 }],
  async onEnter(scene) {
    const S = scene.G.state; if (S.flags.claro_in) return;
    S.flags.claro_in = true;
    await scene.wait(0.6);
    await scene.say(['Al otro lado de la raíz podrida, el suelo baja hacia un claro hundido. Todo está cubierto de un musgo que se mueve sin viento.', 'Ordo: Si los engendros salen de algún sitio, es de aquí. Tráete fuego. Mucho fuego.']);
  },
  entities: [
    enemy('cl_e1', 330, 'arana', { group: ['arana', 'arana', 'engendro'], range: 50 }),
    lantern('cl_l1', 520),
    note('lore_claro', 640, 'Raíces escritas', ['Las raíces forman letras si las miras de lado: _«$animal = new Animal(); // pendiente»_.', 'Ordo: El bosque intentaba programar un animal y nunca cerró la clase. Lo que hay aquí abajo es lo que salió.']),
    enemy('madre_musgo', 900, 'madre_musgo', { range: 26, unique: true, boss: true, music: 'boss',
      onWin: (scene) => { const S = scene.G.state; S.flags.madre_down = true; S.inventory.daga_ultimo = 1; scene.G.ui.toast('Reliquia', 'Daga del Último Copista', { icon: 'it_daga_ultimo', life: 4.5 }); } }),
    chest('cl_c1', 1080, { items: { tonico: 2, eter: 1 }, ecos: 160 }, { hidden: (S) => !S.flags.madre_down }),
  ],
};

// ═══════════════ LA ARMERÍA SELLADA (en la Fortaleza) ═══════════════
export const ARMERIA = {
  name: 'La Armería Sellada', sub: 'Los Registradores no tiraban nada',
  painter: 'armeria', music: 'keep', width: 1200, ground: 250, spawn: 60, vignette: 0.85,
  modules: [{ k: 'window', x: 200, s: 1.6, f: 0.4 }, { k: 'pillarA', x: 520, s: 1.6, f: 0.4 }, { k: 'window', x: 760, s: 1.6, f: 0.4 }],
  lights: [{ x: 300, y: 170 }, { x: 880, y: 170 }],
  exits: [{ side: 'left', to: 'keep', toX: 530 }],
  async onEnter(scene) {
    const S = scene.G.state; if (S.flags.armeria_in) return;
    S.flags.armeria_in = true;
    await scene.wait(0.6);
    await scene.say(['Filas de armaduras en sus soportes, todas mirando a la puerta. Algunas giran la cabeza cuando entras.', 'Ordo: Armaduras Vacías. El acero no siente las espadas. Si tienes fuego no te sirve; rayo o escarcha, sí. O escribe algo que les duela.']);
  },
  entities: [
    enemy('ar_e1', 360, 'armadura_vacia', { range: 30 }),
    note('lore_armeria', 520, 'Inventario de los Registradores', ['Un registro de préstamos: cada arma, a quién se dio y qué borró con ella. La última línea dice: _«Segur del Verdugo — devuelta. Sin usar. El borrado se canceló.»_', 'Ordo: Un borrado cancelado. Alguien se arrepintió a tiempo. No sabía que eso pasara.']),
    enemy('ar_e2', 700, 'armadura_vacia', { group: ['armadura_vacia', 'armadura_vacia'], range: 30 }),
    lantern('ar_l1', 880),
    chest('ar_c1', 1060, { ecos: 200, gear: ['segur_verdugo', 'coraza_corazon'] }, { say: ['En el último soporte, envuelta en tela, el hacha que nadie llegó a usar. Al lado, una coraza que late.'] }),
  ],
};

// ── Entradas en las regiones de la historia (se añaden sin tocar sus archivos) ──
export function installSecrets(AREAS) {
  const add = (area, ...ents) => AREAS[area].entities.push(...ents);
  add('archive', crackedWall('cripta', 1290, 'cripta', 60, { secret: 'cripta', hint: 'Ordo: Ese muro suena hueco. Golpéalo (golpe de iniciativa).' }));
  add('town', passage('tj_escalera', 760, 'tejados', 60, { label: 'Subir a los tejados', style: 'ladder', promptH: 64, sfx: 'cloth' }));
  add('forest', crackedWall('claro', 1280, 'claro', 60, { secret: 'claro', label: 'Bajar al claro', wall: '#1f2a1a', crack: '#5f7a45', glow: 'rgba(140,210,110,ALPHA)', hint: 'Ordo: Esa raíz está podrida. Un buen golpe y cede.' }));
  add('keep', passage('ar_puerta', 530, 'armeria', 60, { id: 'ar_puerta', key: 'llave_armeria', label: 'La Armería', lockedLabel: 'Puerta sellada', secret: 'armeria',
    lockedText: ['Una puerta de hierro con una cerradura antigua y un rótulo: _«Armería»_. No cede.', 'Ordo: La llave no estará aquí. Los Registradores guardaban las llaves donde guardaban todo lo demás: en el Índice.'] }));
}
