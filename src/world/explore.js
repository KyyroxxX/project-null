// Escena de exploración lateral: movimiento, cámara, entidades, interacción, guiones y transición a combate.
import { W, H, drawVignette, glow } from '../engine/renderer.js';
import { Anim, drawFrame } from '../engine/assets.js';
import { damp, clamp } from '../engine/tween.js';
import { el, esc } from '../ui/dom.js';
import { Dialogue } from '../ui/dialogue.js';
import { PlayerHud } from '../ui/hud.js';
import { ITEMS } from '../combat/items.js';
import { PAINTERS, paintFront, blit, CUT } from './paint.js';
import { AREAS } from './areas.js';
import { ENEMIES } from '../combat/enemies.js';
import { sleep } from '../engine/scenes.js';
import { teach } from '../narrative/tutorials.js';
import { EQUIPMENT } from '../combat/gear.js';
const EQUIPMENT_EL = (id) => EQUIPMENT[id]?.element || null;

const SPEED = 92, INTERACT_R = 30;
// correr (mantener) e impulso: un tramo corto, muy rápido, que atraviesa enemigos sin iniciar combate
const SPRINT = 1.7, DASH_V = 340, DASH_T = 0.17, DASH_CD = 0.55;
const EL_COLOR = { fuego: '#ff8a4c', hielo: '#9fe3ff', rayo: '#f3e66b', veneno: '#9be06b', sombra: '#a585d6', luz: '#ffe9a8' };

export class ExploreScene {
  constructor(areaId, x, opts = {}) { this.areaId = areaId; this.startX = x; this.opts = opts; }

  async enter(G) {
    this.G = G; const S = G.state;
    this.area = AREAS[this.areaId];
    S.area = this.areaId; S.areaName = this.area.name;
    this.t = 0;
    this.dialogue = new Dialogue(G, { top: true });
    this.player = { x: this.startX ?? this.area.spawn, y: this.area.ground, vx: 0, face: this.opts.face ?? 1, state: 'free', anim: new Anim('hero.idle'), hurtT: 0 };
    this.cam = clamp(this.player.x - W / 2, 0, this.area.width - W);
    this.ordo = { x: this.player.x - 20, y: this.area.ground - 58, on: !!S.flags.ordo_met };
    this.grace = 1.5;   // segundos sin encuentros al entrar
    this.locked = 0;    // contador de bloqueos (diálogos, guiones)
    this.overlay = null; // editor / menú abierto
    this.entities = this.area.entities.map(e => this.spawn(e)).filter(Boolean);
    if (S.lostEcos && S.lostEcos.area === this.areaId) this.entities.push(this.lostEcosEntity(S.lostEcos));
    // HUD
    this.hud = new PlayerHud(G, { mode: 'explore' });
    this.idleT = 0;
    this.promptEl = null;
    this.refreshHud();
    G.audio.music(this.area.music, { fade: 2 });
    if (!this.opts.silent) G.ui.areaTitle(this.area.name, this.area.sub);
    G.game.autosave();
    if (this.area.onEnter) setTimeout(() => this.runScript(() => this.area.onEnter(this)), 50);
    if (this.opts.after) setTimeout(() => this.runScript(() => this.opts.after(this)), 60);
  }

  spawn(def) {
    const S = this.G.state;
    const e = { ...def, alive: true, t: Math.random() * 10 };
    if (def.showIf && !def.showIf(S)) return null;
    if (def.type === 'enemy') {
      const key = this.areaId + ':' + def.id;
      if (S.defeated[key]) return null;
      const en = ENEMIES[def.enemy];
      e.anim = new Anim(en.fieldAnim || en.anim); e.home = def.x; e.dir = -1; e.key = key; e.en = en;
      e.y = this.area.ground - (en.fly ? 14 : 0);
    }
    if (def.type === 'npc') { e.anim = new Anim(def.anim); e.face = def.face ?? -1; }
    if (def.type === 'lostEcos') return null;
    return e;
  }

  lostEcosEntity(L) {
    return {
      type: 'pickup', id: 'lost_ecos', x: L.x, alive: true, t: 0, label: 'Recuperar ecos', promptH: 34,
      interact: async (scene, e) => {
        const G = scene.G;
        G.game.gainEcos(L.amount); G.state.lostEcos = null; e.alive = false;
        G.audio.play('gem', { vol: 0.7 }); G.particles.emit('ember', e.x, scene.area.ground - 10, 30, { vx: [-30, 30], vy: [-60, -20] });
        G.ui.toast('Ecos recuperados', `+${L.amount}`);
      },
      draw: (c, scene, e, cam) => {
        const x = Math.round(e.x - cam), g = scene.area.ground;
        glow(c, x, g - 10, 26, 'rgba(216,166,87,ALPHA)', 0.45 + Math.sin(scene.t * 4) * 0.1);
        c.fillStyle = '#f3d58e'; c.save(); c.translate(x, g - 10 + Math.sin(scene.t * 2) * 2); c.rotate(Math.PI / 4); c.fillRect(-3, -3, 6, 6); c.restore();
      },
    };
  }

  refreshHud() {
    this.hud.update();
    this.hud.objective(this.G.game.currentObjective());
  }

  // ── Guiones ──
  async runScript(fn) {
    this.locked++;
    try { await fn(); } catch (e) { console.error(e); }
    this.locked = Math.max(0, this.locked - 1);
    this.G.input.clear();
    this.refreshHud();
    if (!this.battling && this.G.scenes.current === this) this.G.game.autosave();
  }
  say(lines) { return this.dialogue.play(lines); }
  wait(s) { return sleep(s * 1000); }
  async walkTo(x, speed = 70) {
    const p = this.player;
    p.face = x > p.x ? 1 : -1;
    p.anim.set('hero.run');
    while (Math.abs(p.x - x) > 2) { await sleep(16); p.x += p.face * speed / 60; }
    p.x = x; p.anim.set('hero.idle');
  }
  entity(id) { return this.entities.find(e => e.id === id); }
  flag(k, v) { if (v === undefined) return this.G.state.flags[k]; this.G.state.flags[k] = v; }

  // ── Interacción ──
  nearest() {
    const p = this.player;
    let best = null, bd = INTERACT_R;
    for (const e of this.entities) {
      if (!e.alive || !e.interact) continue;
      if (e.hidden && e.hidden(this.G.state)) continue;
      const d = Math.abs(e.x - p.x);
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }
  showPrompt(e) {
    if (!e) { if (this.promptEl) { this.promptEl.remove(); this.promptEl = null; this.promptFor = null; } return; }
    if (this.promptFor === e) { this.placePrompt(e); return; }
    if (this.promptEl) this.promptEl.remove();
    const label = typeof e.label === 'function' ? e.label(this.G.state) : e.label;
    this.promptEl = this.G.ui.add(el('div', 'prompt', `<span class="key">E</span>${esc(label || 'Examinar')}`));
    this.promptFor = e;
    this.placePrompt(e);
  }
  placePrompt(e) {
    const s = this.G.renderer.scale;
    this.promptEl.style.left = ((e.x - this.cam) * s) + 'px';
    this.promptEl.style.top = ((this.area.ground - (e.promptH || 62)) * s) + 'px';
  }

  async interact(e) {
    this.showPrompt(null);
    this.player.anim.set('hero.idle');
    if (e.type === 'npc') e.face = this.player.x < e.x ? -1 : 1;
    await this.runScript(() => e.interact(this, e));
  }

  // ── Combate ──
  async startBattle(e, advantage) {
    if (this.battling) return;
    this.battling = true;
    this.locked++;
    const G = this.G;
    G.audio.play(advantage === 'player' ? 'blade' : 'roar', { vol: 0.7 });
    G.renderer.flash(advantage === 'player' ? '#f3d58e' : '#c0463f', 0.18);
    G.renderer.shake(3, 0.2);
    G.renderer.freeze(0.12);
    await sleep(220);
    const group = e.group || [e.enemy];
    G.game.battle({
      enemies: group, advantage, areaId: this.areaId, x: this.player.x, face: this.player.face,
      boss: !!e.boss, bossIntro: e.bossIntro, music: e.music, concepts: this.area.reactionConcepts, ...(e.battle || {}),
      onWin: (scene) => { G.state.defeated[e.key] = e.unique ? 'forever' : true; if (e.onWin) return e.onWin(scene); },
    });
  }

  update(dt) {
    const G = this.G, S = G.state, p = this.player, inp = G.input;
    this.t += dt;
    S.playtime += dt;
    if (this.grace > 0) this.grace -= dt;
    // consejos: solo cuando el jugador puede moverse (nunca encima de un diálogo)
    if (!this.locked && !this.overlay && this.t > 2.5 && S.flags.ordo_met && !this.tipDone) { this.tipDone = true; teach(G, 'mover'); if (Object.keys(S.bestiary).length || S.area !== 'archive') teach(G, 'mapa'); if (S.stats.battles >= 3) teach(G, 'controles'); }
    if (this.dialogue.active) this.dialogue.update(dt);
    if (this.overlay) { this.overlay.update && this.overlay.update(dt); }

    const free = !this.locked && !this.overlay && !this.battling && p.state === 'free';
    // movimiento
    if (this.dashCd > 0) this.dashCd -= dt;
    if (this.ghost > 0) this.ghost -= dt;
    if (free) {
      const ax = inp.axisX();
      const running = ax && inp.down('sprint');
      p.vx = ax * SPEED * (running ? SPRINT : 1);
      if (ax) p.face = ax;
      p.anim.set(ax ? 'hero.run' : 'hero.idle');
      p.anim.speed = running ? 1.55 : 1;
      if (running && Math.random() < dt * 10) G.particles.emit('dust', p.x - p.face * 6, this.area.ground - 2, 1, { spread: 3 });
      if (inp.pressed('dash') && !(this.dashCd > 0)) {
        p.dashT = DASH_T; this.ghost = DASH_T + 0.15; p.dashDir = ax || p.face; p.face = p.dashDir; this.dashCd = DASH_CD; this.trail = [];
        G.audio.play('cloth', { vol: 0.55, rate: 1.3 }); G.particles.emit('dust', p.x, this.area.ground - 2, 8, { spread: 6 });
        teach(G, 'impulso');
      }
      if (p.dashT > 0) { p.dashT -= dt; p.vx = p.dashDir * DASH_V; (this.trail = this.trail || []).push({ x: p.x, f: p.anim.frame, k: p.anim.key, face: p.face, life: 0.22 }); }
      const sec = inp.pressed('inventory') ? 'inv' : inp.pressed('character') ? 'char' : inp.pressed('skills') ? 'cons' : inp.pressed('map') ? 'map' : inp.pressed('journal') ? 'journal' : null;
      if (sec) this.openMenu(sec);
      else if (inp.pressed('pause')) this.openMenu();
      else if (inp.pressed('interact')) { const n = this.nearest(); if (n) this.interact(n); }
      // con el ratón, un clic junto a algo con lo que hablar interactúa; si no, golpea
      else if (inp.pressed('attack')) { const n = inp.key('Mouse0') ? this.nearest() : null; if (n) this.interact(n); else this.fieldAttack(); }
    } else if (p.state === 'free' && !this.scripted) { p.vx = 0; if (p.anim.key === 'hero.run' && !this.walking) p.anim.set('hero.idle'); }
    const prevX = p.x;
    p.x = clamp(p.x + p.vx * dt, 14, this.area.width - 14);
    // barreras sólidas (puertas cerradas, huecos)
    for (const e of this.entities) {
      if (!e.solid || !e.solid(S)) continue;
      if (prevX <= e.x - 10 && p.x > e.x - 10) p.x = e.x - 10;
      else if (prevX >= e.x + 10 && p.x < e.x + 10) p.x = e.x + 10;
    }
    p.anim.update(dt);
    if (this.trail) { for (const g of this.trail) g.life -= dt; this.trail = this.trail.filter(g => g.life > 0); }
    if (free) for (const e of this.entities) if (e.tick) e.tick(this, e);

    // salidas por los bordes
    if (free && this.area.exits) for (const ex of this.area.exits) {
      if ((ex.side === 'left' && p.x <= 16 && inp.down('left')) || (ex.side === 'right' && p.x >= this.area.width - 16 && inp.down('right'))) {
        if (ex.requires && !ex.requires(S)) { if (!this.blockedMsg) { this.blockedMsg = true; this.runScript(async () => { await this.say(ex.blockedText); this.blockedMsg = false; }); } }
        else if (!this.leaving) { this.leaving = true; this.locked++; G.game.goto(ex.to, ex.toX, { face: ex.side === 'left' ? -1 : 1 }); }
        break;
      }
    }

    // cámara con anticipación hacia donde mira el jugador
    const target = clamp(p.x - W / 2 + p.face * 40, 0, Math.max(0, this.area.width - W));
    this.cam = damp(this.cam, target, 4, dt);

    // Ordo flota detrás del jugador
    if (S.flags.ordo_met) {
      const ox = p.x - p.face * 22, oy = this.area.ground - 60 + Math.sin(this.t * 2) * 4;
      this.ordo.x = damp(this.ordo.x, ox, 3, dt); this.ordo.y = damp(this.ordo.y, oy, 3, dt);
      if (Math.random() < dt * 10) G.particles.emit('code', this.ordo.x, this.ordo.y, 1, { vx: [-6, 6], vy: [-14, -4], g: -6, life: [0.5, 0.9] });
    }

    // entidades
    for (const e of this.entities) {
      e.t += dt;
      if (e.anim) e.anim.update(dt);
      if (e.type === 'enemy' && e.alive && !this.battling) this.updateEnemy(e, dt, free);
      if (e.type === 'npc' && e.anim) { /* respiración */ }
    }

    // ambiente
    const amb = this.area.ambient;
    if (amb) for (const [type, rate] of Object.entries(amb)) {
      if (Math.random() < dt * rate) {
        if (type === 'rain') G.particles.emit('rain', this.cam + Math.random() * (W + 80), -6, 1);
        else if (type === 'ember') G.particles.emit('ember', this.cam + Math.random() * W, this.area.ground + 4, 1);
        else if (type === 'leaf') G.particles.emit('leaf', this.cam + Math.random() * (W + 60), -4, 1);
        else G.particles.emit(type, this.cam + Math.random() * W, 30 + Math.random() * (this.area.ground - 40), 1);
      }
    }

    // indicación de interacción
    if (free) this.showPrompt(this.nearest()); else this.showPrompt(null);
    // HUD contextual: se retira en diálogos, puzles y menús; el objetivo aparece si te detienes
    this.hud.setVisible(!this.dialogue.active && !this.overlay);
    if (free && !p.vx) { this.idleT += dt; if (this.idleT > 2.5 && !this.objShown) { this.objShown = true; this.hud.showObjective(true); } }
    else { this.idleT = 0; if (this.objShown) { this.objShown = false; this.hud.showObjective(false); } }
    if (free && inp.pressed('potion')) this.quickPotion();
    else if (free && inp.pressed('ether')) this.quickEther();
    if (Math.floor(this.t * 4) !== this.hudTick) { this.hudTick = Math.floor(this.t * 4); this.hud.update(); }
  }

  updateEnemy(e, dt, free) {
    const p = this.player;
    const dx = p.x - e.x, dist = Math.abs(dx);
    const en = e.en;
    if (free && dist < (e.aggro || en.aggro || 110)) {
      teach(this.G, 'iniciativa');
      e.dir = Math.sign(dx);
      e.x += e.dir * (en.chase || 42) * dt;
      e.alert = Math.min(1, (e.alert || 0) + dt * 3);
    } else {
      e.alert = Math.max(0, (e.alert || 0) - dt);
      e.x += e.dir * (en.patrol || 16) * dt;
      if (Math.abs(e.x - e.home) > (e.range || 50)) e.dir = Math.sign(e.home - e.x) || 1;
    }
    if (en.fly) e.y = this.area.ground - 14 + Math.sin(e.t * 2.4) * 5;
    // durante el impulso se atraviesa a los enemigos (y un instante después, para no chocar al frenar)
    if (this.ghost > 0) return;
    if (free && dist < 18 && this.grace <= 0) {
      // si te alcanza por la espalda, emboscada
      const ambush = Math.sign(dx) === p.face;
      this.startBattle(e, ambush ? 'enemy' : 'none');
    }
  }

  fieldAttack() {
    const p = this.player, G = this.G;
    p.state = 'attack'; p.vx = 0;
    G.audio.play('slash', { vol: 0.6 });
    p.anim.set('hero.attack', { restart: true, onEnd: () => { p.state = 'free'; p.anim.set('hero.idle'); } });
    setTimeout(() => {
      for (const e of this.entities) {
        if (e.type !== 'enemy' || !e.alive) continue;
        const dx = (e.x - p.x) * p.face;
        if (dx > -6 && dx < 58) { e.alive = true; this.startBattle(e, 'player'); return; }
      }
      // golpear objetos rompibles
      for (const e of this.entities) if (e.breakable && Math.abs(e.x - (p.x + p.face * 30)) < 24 && !e.broken) e.onBreak(this, e);
    }, 140);
  }

  quickPotion() {
    const G = this.G, S = G.state, p = S.player;
    if (!S.inventory.tonico) { G.audio.play('ui_deny', { vol: 0.5 }); G.ui.toast('Sin tónicos', 'Hollis vende más en Vigilia'); return; }
    if (p.hp >= p.hpMax) { G.audio.play('ui_deny', { vol: 0.4 }); return; }
    S.inventory.tonico--; p.hp = Math.min(p.hpMax, p.hp + ITEMS.tonico.heal);
    G.audio.play('item', { vol: 0.6 }); G.audio.play('magic', { vol: 0.4, delay: 0.1 });
    G.particles.emit('heal', this.player.x, this.area.ground - 24, 18, { spread: 10 });
    this.hud.usedQuick(); this.hud.update();
  }

  quickEther() {
    const G = this.G, S = G.state, p = S.player;
    if (!S.inventory.eter) { G.audio.play('ui_deny', { vol: 0.5 }); G.ui.toast('Sin tinta viva', 'Se encuentra en cofres y la venden los mercaderes'); return; }
    if (p.foco >= p.focoMax) { G.audio.play('ui_deny', { vol: 0.4 }); return; }
    S.inventory.eter--; p.foco = Math.min(p.focoMax, p.foco + ITEMS.eter.foco);
    G.audio.play('item', { vol: 0.6 }); G.audio.play('magic', { vol: 0.4, delay: 0.1 });
    G.particles.emit('code', this.player.x, this.area.ground - 24, 14, { spread: 10 });
    this.hud.usedQuick('eter'); this.hud.update();
  }

  async openMenu(section) {
    if (this.overlay) return;
    const { openFolio } = await import('../ui/folio.js');
    this.overlay = openFolio(this.G, () => { this.overlay = null; this.player.anim = new Anim('hero.idle'); this.refreshHud(); }, section || 0);
  }

  // ── Dibujo ──
  draw(c) {
    const cam = Math.round(this.cam), A = this.area, t = this.t, S = this.G.state;
    PAINTERS[A.painter](c, cam, t, A);
    // entidades de fondo
    for (const e of this.entities) if (e.layer === 'back' && e.draw) e.draw(c, this, e, cam);
    for (const e of this.entities) this.drawEntity(c, e, cam);
    // jugador
    const p = this.player;
    c.save();
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(Math.round(p.x - cam), A.ground + 1, 12, 2.5, 0, 0, Math.PI * 2); c.fill();
    c.restore();
    // estela del impulso: copias del héroe que se desvanecen, del color del elemento del arma
    if (this.trail && this.trail.length) {
      const w = this.G.state.equipment?.weapon, el = w && EQUIPMENT_EL(w), col = EL_COLOR[el] || '#a585d6';
      for (const g of this.trail) drawFrame(c, g.k, g.f, Math.round(g.x - cam), Math.round(p.y), { flip: g.face < 0, tint: col, alpha: g.life * 2.2 });
    }
    p.anim.draw(c, Math.round(p.x - cam), Math.round(p.y), { flip: p.face < 0 });
    // Ordo
    if (S.flags.ordo_met) drawOrdo(c, this.ordo.x - cam, this.ordo.y, t);
    this.G.particles.draw(c, cam);
    for (const e of this.entities) if (e.layer === 'front' && e.draw) e.draw(c, this, e, cam);
    paintFront(c, cam, t, A);
    if (A.tint) { c.fillStyle = A.tint; c.fillRect(0, 0, W, H); }
    drawVignette(c, A.vignette ?? 0.6);
  }

  drawEntity(c, e, cam) {
    if (!e.alive || e.layer) return;
    if (e.hidden && e.hidden(this.G.state)) return;
    const x = Math.round(e.x - cam);
    if (x < -120 || x > W + 120) return;
    if (e.draw) return e.draw(c, this, e, cam);
    const g = this.area.ground;
    switch (e.type) {
      case 'npc':
        c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x, g + 1, 10, 2.2, 0, 0, Math.PI * 2); c.fill();
        e.anim.draw(c, x, g, { flip: e.face < 0 });
        break;
      case 'enemy': {
        const en = e.en;
        if (e.alert > 0.2) { // marca de alerta: rombo carmesí
          c.save(); c.globalAlpha = e.alert; c.fillStyle = '#c0463f';
          c.translate(x, e.y - (en.fieldH || 50) - 8); c.rotate(Math.PI / 4); c.fillRect(-2, -2, 4, 4); c.restore();
        }
        e.anim.draw(c, x, Math.round(e.y), { flip: en.faceRight ? e.dir < 0 : e.dir > 0, scale: en.fieldScale || 1 });
        if (en.aura) glow(c, x, e.y - 20, 30, en.aura, 0.25);
        break;
      }
      case 'lantern': drawLantern(c, x, g, this.t, this.G.state.lantern.area === this.areaId && Math.abs(this.G.state.lantern.x - e.x) < 2); break;
    }
  }

  exit() { this.showPrompt(null); this.hud && this.hud.remove(); }
}

// Ordo: el último índice del Archivo. Una llama azul que piensa demasiado.
export function drawOrdo(c, x, y, t) {
  x = Math.round(x); y = Math.round(y);
  glow(c, x, y, 26, 'rgba(127,214,232,ALPHA)', 0.35 + Math.sin(t * 3) * 0.05);
  c.save();
  c.translate(x, y); c.rotate(Math.PI / 4 + Math.sin(t * 1.3) * 0.2);
  c.fillStyle = '#bff1fb'; c.fillRect(-3, -3, 6, 6);
  c.strokeStyle = 'rgba(127,214,232,.8)'; c.lineWidth = 1; c.strokeRect(-5.5, -5.5, 11, 11);
  c.restore();
  c.fillStyle = '#ffffff'; c.fillRect(x - 1, y - 1, 2, 2);
}

// Farol del Índice: punto de descanso y guardado
export function drawLantern(c, x, g, t, active) {
  c.fillStyle = '#1a1712'; c.fillRect(x - 1, g - 46, 3, 46);
  c.fillRect(x - 6, g - 3, 13, 3);
  c.fillStyle = '#2b251c'; c.fillRect(x - 5, g - 58, 11, 13);
  c.fillStyle = active ? '#f3d58e' : '#9a7a44';
  c.fillRect(x - 3, g - 56, 7, 9);
  c.fillStyle = '#1a1712'; c.fillRect(x - 6, g - 60, 13, 2);
  const a = active ? 0.55 : 0.3;
  glow(c, x + 0.5, g - 52, 46, 'rgba(255,200,120,ALPHA)', a * (0.9 + Math.sin(t * 6) * 0.06));
}
