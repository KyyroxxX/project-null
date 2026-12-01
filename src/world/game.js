// Controlador de partida: transiciones, guardado, recompensas, descanso, muerte y misiones.
import { newState, XP_CURVE } from './state.js';
import { saveGame } from '../engine/save.js';
import { OBJECTIVES } from '../narrative/objectives.js';
import { ITEMS } from '../combat/items.js';
import { setHero } from '../engine/assets.js';

export async function startNewGame(G, look = 'espadachin') {
  G.state = newState(G.settings.difficulty);
  G.state.player.look = look;
  setHero(look);
  G.game = new Game(G);
  const { IntroScene } = await import('../scenes/intro.js');
  G.scenes.change(new IntroScene(() => G.game.goto('archive', 60, { face: 1, silent: true })), { out: 0.8, in: 1.5 });
}
export function startFromSave(G, save) {
  G.state = save;
  setHero();
  G.game = new Game(G);
  G.game.goto(save.area, save.x, { face: 1 });
}

export class Game {
  constructor(G) { this.G = G; }
  get S() { return this.G.state; }

  async goto(area, x, opts = {}) {
    const { ExploreScene } = await import('./explore.js');
    this.S.x = x;
    await this.G.scenes.change(new ExploreScene(area, x, opts), { out: opts.out ?? 0.45, in: 0.6 });
  }
  autosave() {
    const s = this.G.scenes.current;
    if (s && s.player) this.S.x = Math.round(s.player.x);
    saveGame(this.S);
  }
  currentObjective() {
    for (const o of OBJECTIVES) if (o.when(this.S)) return o.text;
    return null;
  }

  // ── Recompensas ──
  gainEcos(n) { this.S.player.ecos += n; }
  gainXp(n) {
    const p = this.S.player;
    p.xp += n;
    const ups = [];
    while (p.xp >= XP_CURVE(p.level)) {
      p.xp -= XP_CURVE(p.level); p.level++;
      p.hpMax += 8; p.focoMax += 3; p.atk += 2; p.def += 1;
      p.hp = p.hpMax; p.foco = p.focoMax;
      ups.push(p.level);
    }
    return ups;
  }
  addItem(id, n = 1) { this.S.inventory[id] = (this.S.inventory[id] || 0) + n; this.G.ui.toast('Obtenido', `${ITEMS[id]?.name || id}${n > 1 ? ' ×' + n : ''}`); this.G.audio.play('gem', { vol: 0.6 }); }
  learn(tech, name) {
    if (this.S.techniques.includes(tech)) return;
    this.S.techniques.push(tech);
    this.G.ui.toast('Nueva técnica', name, { cyan: true, life: 4 });
    this.G.audio.play('magic', { vol: 0.6 });
  }
  codex(id, title) {
    if (this.S.codex.includes(id)) return;
    this.S.codex.push(id);
    this.G.ui.toast('Códice', title, { cyan: true });
  }
  lore(id, title) {
    if (this.S.lore.includes(id)) return;
    this.S.lore.push(id);
    this.G.ui.toast('Fragmento', title);
  }

  // ── Farol del Índice ──
  rest(scene, lantern) {
    const S = this.S;
    S.player.hp = S.player.hpMax; S.player.foco = S.player.focoMax;
    S.lantern = { area: scene.areaId, x: lantern.x };
    // los enemigos comunes vuelven (los únicos no)
    for (const k of Object.keys(S.defeated)) if (S.defeated[k] !== 'forever') delete S.defeated[k];
    this.autosave();
  }

  // ── Combate ──
  async battle(cfg) {
    const { BattleScene } = await import('../combat/battle.js');
    this.S.x = Math.round(cfg.x);
    await this.G.scenes.change(new BattleScene(cfg), { out: 0.25, in: 0.35, white: cfg.advantage === 'player' });
  }
  async afterBattle(cfg, result) {
    const S = this.S;
    if (result === 'win') {
      await this.goto(cfg.areaId, cfg.x, { face: cfg.face, silent: true, after: cfg.afterWin });
    } else if (result === 'flee') {
      await this.goto(cfg.areaId, cfg.x - cfg.face * 50, { face: cfg.face, silent: true });
    } else {
      // muerte: los ecos quedan donde caíste; despiertas en el último farol
      S.stats.deaths++;
      if (S.player.ecos > 0) S.lostEcos = { area: cfg.areaId, x: cfg.x, amount: S.player.ecos };
      S.player.ecos = 0;
      S.player.hp = S.player.hpMax; S.player.foco = S.player.focoMax;
      for (const k of Object.keys(S.defeated)) if (S.defeated[k] !== 'forever') delete S.defeated[k];
      await this.goto(S.lantern.area, S.lantern.x, { face: 1, silent: true });
    }
  }
}
