// LA FORTALEZA DEL UMBRAL — donde se guarda la primera página del Registro.
// Muros de castillo gótico. Enemigos más duros. El Copista Ciego (miniboss) y el Devoranombres (jefe).
import { lantern, chest, note, enemy, barrier } from '../common.js';
import { glow } from '../../engine/renderer.js';

export const KEEP = {
  name: 'La Fortaleza del Umbral', sub: 'Aquí se decidía quién existía',
  painter: 'keep', music: 'keep', width: 2100, ground: 250, spawn: 40, vignette: 0.8,
  ambient: { dust: 4, ember: 1 },
  modules: [
    { k: 'arch', x: 0 }, { k: 'torches', x: 90 }, { k: 'window', x: 240 }, { k: 'gargoyle', x: 380 }, { k: 'pillarA', x: 520 },
    { k: 'chandelier', x: 560 }, { k: 'torches', x: 820 }, { k: 'gate', x: 960 }, { k: 'stairs', x: 1050 }, { k: 'window', x: 1180 },
    { k: 'rubble', x: 1320 }, { k: 'gargoyle', x: 1520 }, { k: 'torches', x: 1660 }, { k: 'window', x: 1800 }, { k: 'arch', x: 1950 },
  ],
  front: [{ type: 'pillar', x: 600 }, { type: 'pillar', x: 1500 }],
  lights: [{ x: 160, y: 150 }, { x: 900, y: 150 }, { x: 1730, y: 150 }],
  exits: [{ side: 'left', to: 'forest', toX: 1960 }, { side: 'right', to: null, requires: () => false, blockedText: ['Más allá solo hay vacío. Literalmente.'] }],

  async onEnter(scene) {
    const S = scene.G.state;
    if (S.flags.keep_arrived) return;
    S.flags.keep_arrived = true;
    await scene.wait(1);
    await scene.say([
      'Ordo: La Fortaleza del Umbral. Aquí venían los recién nacidos para que los Registradores anotaran su nombre. Era una fiesta, dicen.',
      { who: 'Vey', text: 'No parece una fiesta.' },
      'Ordo: Nada lo parece después de cuatrocientos años sin limpiar.',
    ]);
  },

  entities: [
    lantern('keep_1', 140),
    enemy('skel1', 420, 'esqueleto', { range: 50 }),
    note('lore_umbral', 620, 'Inscripción del Umbral', [
      'Grabado en la piedra: _«Solo cruza el Umbral quien figura en el Registro.»_',
      'Debajo, arañado con algo que no es una herramienta: _«¿Y quien no figura?»_',
    ]),
    enemy('ghoul1', 760, 'necrofago', { range: 50 }),
    enemy('skull1', 900, 'calavera', { group: ['calavera', 'espectroMenor'], range: 30 }),

    // ── El Copista Ciego ──
    note('lore_copista', 1080, 'La mesa del Copista', [
      'Una mesa enorme cubierta de copias del mismo libro. Cada una tiene más errores que la anterior.',
      'En la última, solo queda una palabra repetida hasta el final de la página: _«otra vez»_.',
      'Ordo: Está cerca. Lo oigo pasar páginas.',
    ]),
    lantern('keep_2', 1150),
    enemy('copista', 1300, 'copista', { range: 20, unique: true, boss: true, music: 'boss',
      onWin: async (scene) => {
        const S = scene.G.state;
        S.flags.copista_down = true;
        S.inventory.hoja_copista = 1;
        scene.G.ui.toast('Arma', 'Cálamo del Copista · las técnicas escritas cuestan menos foco', { life: 4.5 });
      } }),
    barrier('copista_gate', 1380, (S) => S.flags.copista_down),

    chest('keep_c1', 1460, { items: { tonico: 2, eter: 2 }, gear: ['capucha_verdugo', 'anillo_hierro', 'botas_camino', 'reliquia_ojo'] }),
    lantern('keep_3', 1600, { after: async (scene) => {
      const S = scene.G.state;
      if (S.flags.boss_warned) return;
      S.flags.boss_warned = true;
      await scene.say([
        'Ordo: Detrás de esa puerta está la primera página. Y lo que la guarda.',
        'Ordo: Escúchame bien, que no lo voy a repetir. Bueno, sí lo voy a repetir, pero escúchame: *analiza*, *esquiva* y, cuando llegue el momento, *escribe*. No hay debilidades fáciles en él.',
        'Ordo: Y si caes, despertarás aquí. Eso no es un consuelo. Es información.',
      ]);
    } }),

    // ── El Devoranombres ──
    {
      type: 'trigger', id: 'boss_trigger', x: 1820,
      draw: (c, scene, e, cam) => { if (scene.G.state.flags.ch1_done) return; glow(c, e.x + 60 - cam, scene.area.ground - 70, 90, 'rgba(192,70,63,ALPHA)', 0.18 + Math.sin(scene.t * 1.5) * 0.06); },
      tick: async (scene) => {
        const S = scene.G.state;
        if (S.flags.ch1_done || scene.player.x < 1800 || scene.battling) return;
        scene.battling = true;
        scene.G.game.battle({
          enemies: ['devoranombres'], advantage: 'none', areaId: 'keep', x: 1760, face: 1, boss: true,
          onWin: async () => { S.flags.ch1_done = true; S.defeated['keep:devoranombres'] = 'forever'; },
          afterWin: async (sc) => {
            const { chapterEnd } = await import('../../narrative/chapter1.js');
            await chapterEnd(sc);
          },
        });
      },
    },
  ],
};
