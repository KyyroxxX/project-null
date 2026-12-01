// Entidades reutilizables del mundo: faroles, cofres, fragmentos de lore, puertas selladas.
import { glow } from '../engine/renderer.js';
import { drawFrame } from '../engine/assets.js';
import { blit, CUT } from './paint.js';
import { EQUIPMENT } from '../combat/items.js';
import { teach } from '../narrative/tutorials.js';

export function lantern(id, x, opts = {}) {
  return {
    type: 'lantern', id, x, label: 'Descansar', promptH: 70,
    // pasar junto a un farol lo enciende: será tu punto de regreso si caes
    tick: (scene, e) => {
      const S = scene.G.state;
      if (Math.abs(scene.player.x - e.x) > 24) return;
      if (S.lantern.area === scene.areaId && Math.abs(S.lantern.x - e.x) < 2) return;
      S.lantern = { area: scene.areaId, x: e.x };
      scene.G.audio.play('fire', { vol: 0.3 });
      scene.G.particles.emit('ember', e.x, scene.area.ground - 52, 10, { vx: [-15, 15], vy: [-30, -10] });
      scene.G.ui.toast('Farol encendido', 'Si caes, despertarás aquí');
      setTimeout(() => teach(scene.G, 'farol'), 1500);
    },
    interact: async (scene, e) => {
      const G = scene.G;
      G.audio.play('fire', { vol: 0.4 });
      G.particles.emit('ember', e.x, scene.area.ground - 52, 24, { vx: [-20, 20], vy: [-40, -10] });
      G.game.rest(scene, e);
      scene.refreshHud();
      G.ui.toast('Farol del Índice', 'Vida y foco restaurados. Partida guardada.');
      if (opts.after) await opts.after(scene, e);
      // la Forja de Leyes arde en cada farol en cuanto conoces un elemento
      const { forgeAvailable, openForge } = await import('../combat/forgeUi.js');
      if (forgeAvailable(G.state)) {
        teach(G, 'forja');
        const [c] = await scene.say([{ who: null, text: 'El farol arde tranquilo. En su llama se adivina un yunque.', choices: [{ label: 'Seguir mi camino', value: 'no' }, { label: 'Forja de Leyes', value: 'forja', note: 'Escribe tus propias técnicas en PHP' }] }]);
        if (c === 'forja') await openForge(scene);
      }
    },
  };
}

export function chest(id, x, contents, opts = {}) {
  return {
    type: 'chest', id, x, label: (S) => S.flags['chest_' + id] ? 'Vacío' : 'Abrir', promptH: 34,
    hidden: opts.hidden,
    interact: async (scene) => {
      const G = scene.G, S = G.state;
      if (S.flags['chest_' + id]) return;
      S.flags['chest_' + id] = true;
      G.audio.play('lock', { vol: 0.6 }); G.audio.play('item', { vol: 0.5, delay: 0.25 });
      for (const [item, n] of Object.entries(contents.items || {})) G.game.addItem(item, n);
      if (contents.ecos) { G.game.gainEcos(contents.ecos); G.ui.toast('Ecos', `+${contents.ecos}`); }
      if (contents.equip) { S.inventory[contents.equip] = 1; G.ui.toast('Equipo', contents.equipName, { life: 4 }); }
      if ((contents.gear || []).length || contents.equip) setTimeout(() => teach(G, 'equipo'), 1500);
      for (const id of contents.gear || []) { if (!S.inventory[id] && !Object.values(S.equipment).includes(id)) { S.inventory[id] = 1; G.ui.toast('Equipo', EQUIPMENT[id].name, { life: 4, icon: 'it_' + id }); G.audio.play('gem', { vol: 0.5 }); } }
      if (opts.say) await scene.say(opts.say);
      scene.refreshHud();
    },
    draw: (c, scene, e, cam) => {
      const x = Math.round(e.x - cam), g = scene.area.ground;
      const open = scene.G.state.flags['chest_' + id];
      c.fillStyle = '#2b1d12'; c.fillRect(x - 9, g - 12, 18, 12);
      c.fillStyle = open ? '#1a120a' : '#4a3220'; c.fillRect(x - 9, g - (open ? 16 : 15), 18, open ? 3 : 5);
      c.fillStyle = '#d8a657'; c.fillRect(x - 1, g - 10, 2, 3); c.fillRect(x - 9, g - 12, 18, 1);
      if (!open) glow(c, x, g - 8, 18, 'rgba(216,166,87,ALPHA)', 0.15 + Math.sin(scene.t * 3) * 0.05);
    },
  };
}

// Un fragmento de texto encontrado en el mundo (lore ambiental)
export function note(id, x, title, lines, opts = {}) {
  return {
    type: 'note', id, x, label: opts.label || 'Leer', promptH: opts.promptH || 30,
    interact: async (scene) => {
      scene.G.audio.play('ui_page', { vol: 0.5 });
      await scene.say(lines.map(t => ({ who: opts.who || null, text: t })));
      scene.G.game.lore(id, title);
    },
    draw: opts.draw || ((c, scene, e, cam) => {
      if (scene.G.state.lore.includes(id) && !opts.always) return;
      const x = Math.round(e.x - cam), g = scene.area.ground;
      c.fillStyle = '#d9d0b8'; c.fillRect(x - 3, g - 3, 7, 3);
      glow(c, x, g - 3, 14, 'rgba(232,224,204,ALPHA)', 0.18 + Math.sin(scene.t * 2.5 + x) * 0.08);
    }),
  };
}

// Barrera que impide el paso hasta que se cumple una condición
export function barrier(id, x, isOpen, drawFn) {
  return { type: 'barrier', id, x, solid: (S) => !isOpen(S), draw: drawFn, layer: null };
}

// Puerta de piedra del Archivo (módulo de verja del castillo)
export function drawGate(c, scene, e, cam, open01) {
  const x = Math.round(e.x - cam), g = scene.area.ground;
  const box = CUT.castle.gate;
  const rise = Math.round((open01 || 0) * 100);
  c.save();
  c.beginPath(); c.rect(x - 30, g - 200, 60, 200); c.clip();
  blit(c, 'env.castle.bg', box, x - 24, g - box[3] - rise, {});
  c.restore();
  if (!open01) glow(c, x, g - 70, 30, 'rgba(127,214,232,ALPHA)', 0.12 + Math.sin(scene.t * 2) * 0.05);
}

export function enemy(id, x, kind, opts = {}) { return { type: 'enemy', id, x, enemy: kind, range: opts.range || 50, ...opts }; }
export function npc(id, x, anim, interact, opts = {}) { return { type: 'npc', id, x, anim, interact, label: opts.label || 'Hablar', promptH: opts.promptH || 66, face: opts.face ?? -1, showIf: opts.showIf }; }
export { drawFrame };
