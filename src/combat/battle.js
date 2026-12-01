// La Liturgia: combate por turnos con ventanas de reacción en tiempo real y código que altera el combate.
import { W, H, drawVignette, glow } from '../engine/renderer.js';
import { Anim, drawFrame, HEROES, heroId } from '../engine/assets.js';
import { Ease } from '../engine/tween.js';
import { sleep } from '../engine/scenes.js';
import { el, esc } from '../ui/dom.js';
import { MenuList } from '../ui/menu.js';
import { PAINTERS } from '../world/paint.js';
import { AREAS } from '../world/areas.js';
import { ENEMIES, ELEMENTS } from './enemies.js';
import { TECHNIQUES, combatApi, INSCRIBE_AT } from './techniques.js';
import { ITEMS, EQUIPMENT } from './items.js';
import { OATHS } from './oaths.js';
import { BOSSES } from './bosses.js';
import { BATTLE_CSS } from './battle.css.js';
import { openGrimoire } from '../editor/grimoire.js';
import { runPHP } from '../lang/php/interpreter.js';
import { makeChallenge, GENERATORS } from '../learning/challenges.js';
import { record, pickConcept } from '../learning/mastery.js';
import { diff } from '../world/difficulty.js';
import { formatValue } from '../editor/format.js';

const GROUND = 204, PX = 128;

export class BattleScene {
  constructor(cfg) { this.cfg = cfg; }

  async enter(G) {
    this.G = G; const S = G.state;
    this.t = 0; this.round = 1;
    this.area = AREAS[this.cfg.areaId];
    this.cam = Math.max(0, Math.min(this.area.width - W, (this.cfg.x || 200) - W / 2));
    const st = document.createElement('style'); st.textContent = BATTLE_CSS; G.ui.add(st);
    this.d = diff(G);
    this.oath = OATHS[S.player.oath]?.mods || {};
    this.weapon = EQUIPMENT[S.equipment.weapon] || {};
    this.relic = EQUIPMENT[S.equipment.relic] || {};
    this.seal = EQUIPMENT[S.equipment.seal] || {};
    S.techProgress = S.techProgress || {};
    this.player = { x: PX, y: GROUND, ox: 0, oy: 0, anim: new Anim('hero.idle'), flash: 0, shield: 0, guard: false, status: {}, alpha: 1 };
    const n = this.cfg.enemies.length;
    const xs = n === 1 ? [370] : n === 2 ? [340, 430] : [318, 392, 462];
    this.enemies = this.cfg.enemies.map((id, i) => {
      const def = ENEMIES[id];
      const hpMul = def.boss || def.miniboss ? 1 : (this.d.ai >= 2 ? 1.15 : 1);
      return { id, def, hp: Math.round(def.hp * hpMul), max: Math.round(def.hp * hpMul), x: this.cfg.boss ? 380 : xs[i], y: GROUND - (def.fly ? 18 : 0), ox: 0, oy: 0,
        anim: new Anim(def.anim), flash: 0, intent: null, queue: [], status: {}, alpha: 1, i };
    });
    for (const e of this.enemies) { const b = S.bestiary[e.id] = S.bestiary[e.id] || { seen: 0, defeated: 0, weaknessKnown: false }; b.seen++; }
    this.boss = this.cfg.boss ? BOSSES[this.cfg.enemies[0]] : null;
    this.compas = 0;
    this.pendingEvents = [];
    this.log = { perfects: 0, dodges: 0, hits: 0, reactions: 0, reactionsOk: 0, code: 0, weak: 0 };
    this.buildUi();
    G.audio.music(this.cfg.music || (this.boss ? 'boss' : 'battle'), { fade: 0.8, restart: true });
    S.stats.battles++;
    this.run().catch(e => console.error(e));
  }

  // ───────────── UI ─────────────
  buildUi() {
    const G = this.G;
    this.topEl = G.ui.add(el('div', 'b-top'));
    this.playerEl = G.ui.add(el('div', 'b-player folio'));
    this.cmdEl = G.ui.add(el('div', 'b-cmd'));
    this.descEl = G.ui.add(el('div', 'b-desc'));
    this.intentEls = [];
    this.refresh();
  }
  refresh() {
    const S = this.G.state, p = S.player;
    this.topEl.innerHTML = this.enemies.map(e => `<div class="b-enemy ${e.hp <= 0 ? 'dead' : ''}">
      <div class="nm ${e.def.boss ? 'boss' : ''}">${esc(e.def.name)}</div>
      <div class="gauge hp" style="width:calc(var(--u)*${e.def.boss ? 180 : 80})"><b style="transform:scaleX(${e.hp / e.max})"></b><i style="transform:scaleX(${Math.max(0, e.hp) / e.max})"></i></div>
      <div class="st">${Object.keys(e.status).filter(k => e.status[k] > 0).join(' · ')}</div></div>`).join('');
    const st = this.player.status;
    const statusTxt = [this.player.shield ? `Égida ${this.player.shield}` : '', this.player.guard ? 'En guardia' : '', st.corrupt ? `Corrupción (${st.corrupt})` : ''].filter(Boolean).join(' · ');
    this.playerEl.innerHTML = `<div class="nm">${esc(p.name)}<small>${p.oath ? OATHS[p.oath].name : 'Sin juramento'} · Nv ${p.level}</small></div>
      <div class="row"><span>VIDA</span><div class="gauge hp" style="width:100%"><b style="transform:scaleX(${p.hp / p.hpMax})"></b><i style="transform:scaleX(${Math.max(0, p.hp) / p.hpMax})"></i></div><b>${Math.max(0, p.hp)}/${p.hpMax}</b></div>
      <div class="row"><span>FOCO</span><div class="gauge fo" style="width:100%"><i style="transform:scaleX(${p.foco / p.focoMax})"></i></div><b>${p.foco}/${p.focoMax}</b></div>
      <div class="row"><span>COMPÁS</span><div class="compas ${this.compas >= 5 ? 'full' : ''}">${[0, 1, 2, 3, 4].map(i => `<i class="${i < this.compas ? 'on' : ''}"></i>`).join('')}</div><b></b></div>
      <div class="b-status">${esc(statusTxt)}</div>`;
    this.drawIntents();
  }
  drawIntents() {
    for (const x of this.intentEls) x.remove();
    this.intentEls = [];
    const s = this.G.renderer.scale;
    const foresight = this.oath.foresight || 0;
    for (const e of this.enemies) {
      if (e.hp <= 0 || !e.intent) continue;
      const m = e.intent;
      const label = m.kind === 'charge' ? `${m.id}();` : `${m.id}(${m.dmg ?? ''});`;
      const extra = foresight && e.queue[0] ? `<small>→ ${esc(e.queue[0].id)}</small>` : '';
      const ie = this.G.ui.add(el('div', 'intent ' + m.kind, `<span class="k"></span>${esc(label)}${extra}`));
      ie.style.left = (e.x * s) + 'px';
      ie.style.top = ((e.y - (e.def.fieldH || 60) * (e.def.boss ? 0.9 : 1) - 6) * s) + 'px';
      ie.title = m.name;
      this.intentEls.push(ie);
    }
  }
  popup(x, y, text, cls = '', sub = '') {
    const s = this.G.renderer.scale;
    const d = this.G.ui.add(el('div', 'dmg ' + cls, esc(String(text)) + (sub ? `<small>${esc(sub)}</small>` : '')));
    d.style.left = (x * s) + 'px'; d.style.top = (y * s) + 'px';
    setTimeout(() => d.remove(), 1200);
  }
  banner(text, sub = '', cls = '') {
    const b = this.G.ui.add(el('div', 'banner ' + cls, `<div><div class="tx">${esc(text)}</div>${sub ? `<div class="sub">${esc(sub)}</div>` : ''}</div>`));
    setTimeout(() => b.remove(), 1300);
    return sleep(950);
  }
  desc(text) { this.descEl.innerHTML = text || ''; }

  // ───────────── bucle principal ─────────────
  async run() {
    const G = this.G;
    await sleep(350);
    if (this.boss && this.boss.intro) await this.boss.intro(this);
    else {
      const adv = this.cfg.advantage;
      await this.banner(adv === 'player' ? 'Iniciativa' : adv === 'enemy' ? 'Emboscada' : 'Liturgia', adv === 'player' ? 'Golpeaste primero' : adv === 'enemy' ? 'Te alcanzaron por la espalda' : this.enemies.map(e => e.def.name).join(' · '), adv === 'enemy' ? 'red' : '');
    }
    this.chooseIntents();
    if (this.cfg.advantage === 'enemy') { await this.enemyPhase(); if (this.lost()) return this.lose(); if (this.won()) return this.win(); this.chooseIntents(); }
    while (true) {
      await this.playerPhase();
      if (this.fled) return;
      if (this.won()) return this.win();
      await this.enemyPhase();
      if (this.lost()) return this.lose();
      if (this.won()) return this.win();
      this.round++;
      this.tickStatus();
      this.chooseIntents();
      if (this.boss && this.boss.onRound) await this.boss.onRound(this);
    }
  }
  alive() { return this.enemies.filter(e => e.hp > 0); }
  won() { return this.alive().length === 0; }
  lost() { return this.G.state.player.hp <= 0; }

  chooseIntents() {
    for (const e of this.alive()) {
      if (e.queue.length < 3) for (let k = 0; k < 3; k++) e.queue.push(this.pickMove(e, e.queue[e.queue.length - 1]));
      e.intent = e.queue.shift();
      if (e.intent.kind === 'charge' && e.intent.next) {
        const nm = e.def.moves.find(m => m.id === e.intent.next);
        e.queue.unshift(nm);
      }
    }
    this.refresh();
  }
  pickMove(e, prev) {
    const moves = (this.boss && this.boss.moves ? this.boss.moves(this, e) : e.def.moves).filter(m => (m.w ?? 1) > 0);
    // la IA de dificultad alta evita repetir y castiga la falta de guardia
    let pool = moves;
    if (this.d.ai >= 2 && prev) pool = moves.filter(m => m.id !== prev.id) || moves;
    const total = pool.reduce((a, m) => a + (m.w ?? 1), 0);
    let r = Math.random() * total;
    for (const m of pool) { r -= (m.w ?? 1); if (r <= 0) return m; }
    return pool[0];
  }
  tickStatus() {
    const st = this.player.status;
    for (const k of Object.keys(st)) if (st[k] > 0) st[k]--;
    this.player.guard = false;
    for (const e of this.enemies) for (const k of Object.keys(e.status)) if (e.status[k] > 0) e.status[k]--;
  }

  // ───────────── turno del jugador ─────────────
  async playerPhase() {
    let actions = 1 + (this.cfg.advantage === 'player' && this.round === 1 ? 1 : 0);
    let brechaUsed = false;
    while (actions > 0) {
      actions--;
      const res = await this.chooseAction();
      if (this.fled) return;
      if (this.won()) return;
      if (res && res.weakHit && !brechaUsed) {
        brechaUsed = true; actions++;
        this.G.audio.play('crit', { vol: 0.6 });
        await this.banner('Brecha', 'Debilidad expuesta: actúa de nuevo', 'cyan');
      }
    }
  }

  chooseAction() {
    return new Promise((resolve) => {
      const S = this.G.state, p = S.player;
      const items = [];
      if (this.compas >= 5) items.push({ label: 'Sentencia', value: 'sentencia', note: 'Compás completo' });
      items.push({ label: 'Golpe', value: 'golpe' });
      items.push({ label: 'Técnicas', value: 'tech' });
      items.push({ label: 'Escribir', value: 'code' });
      items.push({ label: 'Analizar', value: 'analyze' });
      items.push({ label: 'Guardia', value: 'guard' });
      items.push({ label: 'Objetos', value: 'items', disabled: !Object.entries(S.inventory).some(([k, n]) => n > 0 && ITEMS[k]?.kind === 'use') });
      if (!this.boss) items.push({ label: 'Huir', value: 'flee' });
      const descs = {
        sentencia: 'El Compás está lleno. Pronuncia una Sentencia que golpea a todos los enemigos.',
        golpe: 'Un tajo con la Hoja. Pulsa Espacio cuando el rombo se cierre para un golpe crítico.',
        tech: 'Invoca una técnica del Códice. Las no inscritas hay que escribirlas a tiempo.',
        code: 'Abre el Grimorio y escribe un programa con las leyes del combate. Lo que escribas, ocurre.',
        analyze: 'Lee el código del enemigo: vida, debilidades y resistencias.' + (this.oath.freeAnalyze || this.relic.freeAnalyze ? ' (No gasta turno.)' : ''),
        guard: 'Reduce a la mitad el próximo golpe y recupera 3 de foco.' + (this.oath.guardCounter ? ' Devuelves parte del daño.' : ''),
        items: 'Usa un objeto.', flee: 'Intenta escapar.',
      };
      this.cmdEl.innerHTML = '<div class="title">Turno ' + this.round + '</div>';
      const menu = new MenuList(this.G, items, {
        horizontal: true,
        onMove: (it) => this.desc(descs[it.value]),
        onSelect: async (it) => {
          menu.active = false; this.menu = null;
          this.cmdEl.innerHTML = ''; this.desc('');
          const r = await this.doAction(it.value);
          if (r === 'back') { this.cmdEl.innerHTML = ''; resolve(await this.chooseAction()); return; }
          this.cmdEl.innerHTML = ''; this.desc('');
          resolve(r);
        },
      });
      this.cmdEl.appendChild(menu.el);
      this.menu = menu;
      this.desc(descs[items[menu.sel].value]);
    });
  }

  async doAction(kind) {
    switch (kind) {
      case 'golpe': { const t = await this.pickTarget(); if (t === null) return 'back'; return this.basicAttack(t); }
      case 'tech': return this.techMenu();
      case 'code': return this.writeCode();
      case 'analyze': return this.analyze();
      case 'guard': return this.guard();
      case 'items': return this.itemMenu();
      case 'flee': return this.flee();
      case 'sentencia': return this.sentencia();
    }
  }

  pickTarget(all = false) {
    const alive = this.alive();
    if (alive.length === 1 || all) return Promise.resolve(alive[0]);
    return new Promise((resolve) => {
      let i = 0;
      const s = this.G.renderer.scale;
      const mark = this.G.ui.add(el('div', 'target-mark', 'Objetivo'));
      const place = () => { const e = alive[i]; mark.style.left = (e.x * s) + 'px'; mark.style.top = ((e.y - (e.def.fieldH || 60) - 18) * s) + 'px'; this.desc(`<b>${esc(e.def.name)}</b> · vida ${e.hp}/${e.max}`); };
      place();
      this.targeting = (key) => {
        if (key === 'left') { i = (i - 1 + alive.length) % alive.length; this.G.audio.play('ui_move', { vol: 0.4 }); place(); }
        if (key === 'right') { i = (i + 1) % alive.length; this.G.audio.play('ui_move', { vol: 0.4 }); place(); }
        if (key === 'confirm') { this.targeting = null; mark.remove(); this.G.audio.play('ui_ok', { vol: 0.5 }); resolve(alive[i]); }
        if (key === 'cancel') { this.targeting = null; mark.remove(); resolve(null); }
      };
    });
  }

  // Golpe con timing: un rombo se cierra sobre el enemigo
  async basicAttack(target) {
    const G = this.G;
    this.lastWasCode = false;
    const quality = await this.timingCue(target.x, target.y - (target.def.fieldH || 50) / 2, 0.55, 'Espacio');
    await this.lunge(target);
    const r = this.hitEnemy(target, 'tajo', { crit: quality === 'perfect' });
    if (quality === 'perfect') { this.gainCompas(1); this.log.perfects++; }
    await this.returnHome();
    return r;
  }

  // ── técnicas ──
  techMenu() {
    return new Promise((resolve) => {
      const S = this.G.state, p = S.player;
      const list = S.techniques.filter(t => TECHNIQUES[t]);
      this.cmdEl.innerHTML = '<div class="title">Técnicas</div>';
      const items = list.map(t => {
        const T = TECHNIQUES[t];
        const ins = S.inscribed.includes(t) || T.builtin;
        const prog = S.techProgress[t] || 0;
        return { label: T.name, value: t, html: true, note: `${T.sig} · ${T.cost ? T.cost + ' foco' : (t === 'egida' ? 'foco variable' : 'sin coste')}${ins ? ' · Inscrita' : ` · ${prog}/${INSCRIBE_AT} para inscribir`}`, disabled: T.cost > p.foco };
      });
      const menu = new MenuList(this.G, items, {
        horizontal: true,
        onMove: (it) => this.desc(`<b>${esc(TECHNIQUES[it.value].sig)}</b> · ${esc(it.note)}<br>${esc(TECHNIQUES[it.value].desc)}`),
        onCancel: () => { this.menu = null; resolve('back'); },
        onSelect: async (it) => { menu.active = false; this.menu = null; this.cmdEl.innerHTML = ''; resolve(await this.castTechnique(it.value)); },
      });
      this.cmdEl.appendChild(menu.el); this.menu = menu;
      menu.opts.onMove(items[0]);
    });
  }

  async castTechnique(tech) {
    const G = this.G, S = G.state, T = TECHNIQUES[tech];
    const inscribed = S.inscribed.includes(tech) || T.builtin;
    const corrupted = this.player.status.corrupt > 0;
    let events;
    if (inscribed && !corrupted) {
      const target = T.target === 'one' ? await this.pickTarget() : this.alive()[0];
      if (target === null) return 'back';
      const ti = this.alive().indexOf(target);
      if (tech === 'chispa') events = [{ type: 'hit', tech, target: ti, intensity: Math.min(3, Math.floor(S.player.foco / 2)), cost: 2 * Math.min(3, Math.floor(S.player.foco / 2)) }];
      else if (tech === 'egida') events = [{ type: 'shield', amount: Math.min(20, S.player.foco * 2), cost: Math.min(10, S.player.foco) }];
      else if (tech === 'eco') events = [{ type: 'hit', tech, target: 'all', word: 'inscripción', cost: 3 }];
      else if (tech === 'tajo') return this.basicAttack(target);
      else events = [{ type: tech === 'revelar' ? 'reveal' : 'hit', tech, target: ti, cost: T.cost }];
    } else {
      // invocación escrita: hay que escribir la llamada a tiempo
      const limit = Math.max(8, 14 * this.timeMult());
      const ex = corrupted ? corruptCode(T.example) : '';
      this.pendingEvents = [];
      const enemiesTxt = this.alive().map((e, i) => `${i} → ${esc(e.def.name)}`).join('<br>');
      const res = await openGrimoire(G, {
        kicker: 'Invocación', title: T.name, combat: true, timeLimit: limit,
        prompt: `Escribe la invocación de <em>${esc(T.name)}</em>:<pre>${esc(T.sig)}</pre>${T.desc}<br><br>Objetivos:<br>${enemiesTxt}${corrupted ? '<br><br><span class="crimson">La Corrupción ha alterado tu memoria de la técnica. Corrige lo que veas.</span>' : ''}`,
        starter: corrupted ? ex : '', functions: combatApi(this), onBeforeRun: () => { this.pendingEvents = []; },
        check: (r) => this.pendingEvents.some(e => (e.tech === tech) || (tech === 'egida' && e.type === 'shield') || (tech === 'revelar' && e.type === 'reveal'))
          ? { ok: true, msg: 'La técnica responde.' } : { ok: false, msg: `No se ha invocado ${T.name}. Llama a la función ${tech}().` },
        onRun: () => {}, hints: [`La firma es <code>${esc(T.sig)}</code>.`, `Por ejemplo: <code>${esc(T.example)}</code>`],
        successDelay: 350,
      });
      events = res.ok ? this.pendingEvents.filter(e => e.tech === tech || e.type === 'shield' || e.type === 'reveal').slice(0, 1) : null;
      this.pendingEvents = [];
      if (!res.ok) {
        if (res.closed) return 'back';
        this.popup(this.player.x, this.player.y - 60, 'Fallida', 'miss');
        G.audio.blip('err');
        await sleep(500);
        return {};
      }
      if (corrupted) { this.player.status.corrupt = 0; this.popup(this.player.x, this.player.y - 70, 'Depurado', 'miss'); }
      const perfect = res.time < limit * 0.5 && res.runs === 1;
      if (perfect) {
        S.techProgress[tech] = (S.techProgress[tech] || 0) + 1; this.log.perfects++;
        this.gainCompas(1);
        if (S.techProgress[tech] >= INSCRIBE_AT && !S.inscribed.includes(tech)) {
          S.inscribed.push(tech);
          G.ui.toast('Técnica inscrita', `${T.name} se lanza ahora sin escribirla`, { cyan: true, life: 4 });
        }
      }
    }
    return this.applyEvents(events, { fromCode: !inscribed });
  }

  // ── escribir: programa libre con la API del combate ──
  async writeCode() {
    const G = this.G, S = G.state, p = S.player;
    const api = combatApi(this);
    const alive = this.alive();
    const vars = {
      vida: p.hp, vidaMax: p.hpMax, foco: p.foco,
      enemigos: alive.map(e => ({ nombre: e.def.name, vida: e.hp, debilidad: this.knownWeak(e) })),
    };
    const names = Object.keys(api);
    const starter = `// Leyes disponibles: ${names.map(n => n + '()').join(', ')}\n// $enemigos[0]["vida"] · $vida · $foco\n${this.player.status.corrupt ? corruptCode('atacar(0);') : 'atacar(0);'}\n`;
    this.pendingEvents = [];
    const res = await openGrimoire(G, {
      kicker: 'Escribir', title: 'Reescribe el combate', combat: true,
      timeLimit: this.d.ai >= 2 ? Math.round(80 * this.timeMult()) : null,
      prompt: `Lo que escribas ocurrirá en este orden. Cada ley consume foco: si se acaba, el resto se pierde.<br><br>
        <code>atacar($i)</code> tajo (2) · ${api.luz ? '<code>luz($i)</code> (4) · ' : ''}${api.chispa ? '<code>chispa($i, $n)</code> (2 por punto) · ' : ''}<code>curar($n)</code> (1 por cada 2) ${api.egida ? '· <code>egida($n)</code>' : ''} ${api.eco ? '· <code>eco($texto)</code> (3)' : ''}<br><br>
        <code>analizar($i)</code> devuelve el registro de un enemigo (gratis).<br>Foco disponible: <em>${p.foco}</em>.`,
      starter, vars, showVars: true, functions: api, runLabel: 'Ejecutar', onBeforeRun: () => { this.pendingEvents = []; },
      check: (r) => this.pendingEvents.length ? { ok: true, msg: `${this.pendingEvents.length} ley(es) en cola.` } : { ok: false, msg: 'El programa no invoca ninguna ley del combate.' },
      onRun: () => {}, hints: ['Cada llamada es una instrucción: termina en <code>;</code>.', 'Puedes llamar varias veces: <code>atacar(0);\natacar(0);</code>'], successDelay: 400,
    });
    let events = res.ok ? this.pendingEvents.slice(0, 8) : null;
    this.pendingEvents = [];
    if (!res.ok) return 'back';
    // el código ejecutado se vuelve a ejecutar para obtener el orden exacto (ya validado)
    this.log.code++;
    S.stats.codeRuns++;
    if (this.player.status.corrupt) this.player.status.corrupt = 0;
    return this.applyEvents(events, { fromCode: true });
  }

  async applyEvents(events, opts = {}) {
    const G = this.G, S = G.state, p = S.player;
    let weakHit = false;
    this.lastWasCode = !!opts.fromCode;
    const alive0 = this.alive();
    for (const ev of events) {
      if (this.won()) break;
      const cost = Math.max(0, (ev.cost || 0) + (this.weapon.focoCost && ev.cost ? this.weapon.focoCost : 0));
      if (cost > p.foco) { this.popup(this.player.x, this.player.y - 60, 'Sin foco', 'miss'); G.audio.play('ui_deny'); await sleep(500); break; }
      p.foco -= cost; this.refresh();
      if (ev.type === 'hit') {
        const T = TECHNIQUES[ev.tech];
        const targets = ev.target === 'all' ? this.alive() : [alive0[ev.target] && alive0[ev.target].hp > 0 ? alive0[ev.target] : this.alive()[0]].filter(Boolean);
        if (!targets.length) continue;
        if (ev.tech === 'tajo') await this.lunge(targets[0]);
        else { this.player.anim.set('hero.attack', { restart: true }); G.audio.play(ev.tech === 'chispa' ? 'fire' : 'spell', { vol: 0.6 }); await sleep(220); }
        for (const t of targets) {
          let power = T.power;
          if (ev.tech === 'chispa') power = T.power * (ev.intensity || 1);
          if (ev.tech === 'eco') power = T.power * Math.min(12, Math.max(1, (ev.word || '').length));
          if (T.fx && T.fx.startsWith('fx.')) this.fx(T.fx, t.x, t.y - 4);
          const r = this.hitEnemy(t, T.element, { power, code: opts.fromCode });
          if (r.weakHit) weakHit = true;
          await sleep(160);
        }
        if (ev.tech === 'tajo') await this.returnHome(); else this.player.anim.set('hero.idle');
      } else if (ev.type === 'heal') {
        const n = Math.min(ev.amount, p.hpMax - p.hp);
        p.hp += n; G.audio.play('magic', { vol: 0.5 }); G.particles.emit('heal', this.player.x, this.player.y - 20, 18, { spread: 10 });
        this.popup(this.player.x, this.player.y - 50, '+' + n, 'heal');
      } else if (ev.type === 'shield') {
        this.player.shield = Math.max(this.player.shield, ev.amount); G.audio.play('magic', { vol: 0.5, rate: 0.8 });
        G.particles.emit('code', this.player.x, this.player.y - 24, 24, { spread: 12 });
        this.popup(this.player.x, this.player.y - 56, 'Égida ' + ev.amount, 'miss');
      } else if (ev.type === 'reveal') {
        const t = alive0[ev.target] || this.alive()[0];
        if (t) { S.bestiary[t.id].weaknessKnown = true; this.popup(t.x, t.y - 60, 'Revelado', 'miss'); G.audio.play('gem', { vol: 0.5 }); this.foresee = 2; }
      }
      this.refresh();
      await sleep(260);
    }
    return { weakHit };
  }

  hitEnemy(e, element, o = {}) {
    const G = this.G, S = G.state, p = S.player;
    let base = (p.atk + (this.weapon.atk || 0)) * (o.power || 1);
    if (o.code) base *= 1 + (this.oath.codeDmg || 0);
    if (o.crit) base *= 1.6;
    if (o.flat) base = o.flat;
    let mult = 1, tag = '', cls = '';
    const weak = element && e.def.weak.includes(element), resist = element && e.def.resist.includes(element);
    if (weak) { mult = 1.5 + (this.weapon.weakBonus || 0); tag = 'Debilidad'; cls = 'weak'; S.bestiary[e.id].weaknessKnown = true; this.log.weak++; }
    if (resist) { mult = 0.5; tag = 'Resiste'; cls = 'resist'; }
    let dmg = Math.max(1, Math.round(base * mult - e.def.def * 0.6));
    if (this.boss && this.boss.modifyDamage) dmg = this.boss.modifyDamage(this, e, dmg, element);
    e.hp = Math.max(0, e.hp - dmg);
    e.flash = 0.18;
    this.log.hits++;
    G.audio.play(o.crit ? 'crit' : 'hit', { vol: 0.7 });
    if (e.hp > 0) G.audio.play('enemy_hurt', { vol: 0.35, delay: 0.05 });
    G.renderer.shake(o.crit ? 5 : weak ? 4 : 2, 0.2);
    if (o.crit || weak) G.renderer.freeze(o.crit ? 0.09 : 0.06);
    G.particles.emit('spark', e.x, e.y - (e.def.fieldH || 50) / 2, o.crit ? 22 : 12);
    this.popup(e.x + (Math.random() * 16 - 8), e.y - (e.def.fieldH || 50) * 0.7, dmg, (o.crit ? 'crit ' : '') + cls, o.crit ? 'Crítico' : tag);
    if (e.hp <= 0) this.kill(e);
    this.refresh();
    if (this.boss && this.boss.onDamage) this.boss.onDamage(this, e);
    return { dmg, weakHit: weak };
  }
  kill(e) {
    const G = this.G;
    G.audio.play('enemy_die', { vol: 0.6 });
    this.fx('fx.death', e.x, e.y - 4);
    G.particles.emit('null', e.x, e.y - 30, 30, { spread: 14, spreadY: 20 });
    e.intent = null;
    G.state.bestiary[e.id].defeated++;
  }

  async analyze() {
    const G = this.G, S = G.state;
    const t = await this.pickTarget(); if (t === null) return 'back';
    S.bestiary[t.id].weaknessKnown = true;
    G.audio.play('ui_open', { vol: 0.5 });
    const d = t.def;
    const arr = (a) => a.length ? `[${a.map(x => `<span class="s">"${x}"</span>`).join(', ')}]` : '[]';
    const panel = G.ui.add(el('div', 'analysis folio', `<span class="c">// print_r($enemigo)</span><br>[<br>
      &nbsp;&nbsp;<span class="k">"nombre"</span> => <span class="s">"${esc(d.name)}"</span>,<br>
      &nbsp;&nbsp;<span class="k">"vida"</span> => <span class="n">${t.hp}</span>,<br>
      &nbsp;&nbsp;<span class="k">"ataque"</span> => <span class="n">${d.atk}</span>,<br>
      &nbsp;&nbsp;<span class="k">"debil"</span> => ${arr(d.weak)},<br>
      &nbsp;&nbsp;<span class="k">"resiste"</span> => ${arr(d.resist)},<br>
      &nbsp;&nbsp;<span class="k">"patron"</span> => [${d.moves.filter(m => m.w).map(m => `<span class="s">"${m.id}"</span>`).join(', ')}]<br>]
      <div class="lore">${esc(d.lore)}</div>`));
    await this.waitConfirm(2.2);
    panel.remove();
    if (this.oath.freeAnalyze || this.relic.freeAnalyze) return 'back';
    return {};
  }
  waitConfirm(maxT = 99) {
    return new Promise(res => { const t0 = this.t; this.waitingConfirm = () => { this.waitingConfirm = null; res(); }; setTimeout(() => { if (this.waitingConfirm) { this.waitingConfirm = null; res(); } }, maxT * 1000); void t0; });
  }

  async guard() {
    const G = this.G, p = G.state.player;
    this.player.guard = true;
    p.foco = Math.min(p.focoMax, p.foco + 3);
    G.audio.play('unsheathe', { vol: 0.5 });
    this.player.anim.set('hero.crouch', { restart: true });
    this.popup(this.player.x, this.player.y - 56, 'Guardia', 'miss');
    this.refresh();
    await sleep(500);
    return {};
  }

  itemMenu() {
    return new Promise((resolve) => {
      const S = this.G.state;
      const list = Object.entries(S.inventory).filter(([k, n]) => n > 0 && ITEMS[k]?.kind === 'use');
      this.cmdEl.innerHTML = '<div class="title">Objetos</div>';
      const menu = new MenuList(this.G, list.map(([k, n]) => ({ label: `${ITEMS[k].name} ×${n}`, value: k })), {
        horizontal: true,
        onMove: (it) => this.desc(ITEMS[it.value].desc),
        onCancel: () => { this.menu = null; resolve('back'); },
        onSelect: async (it) => {
          menu.active = false; this.menu = null; this.cmdEl.innerHTML = '';
          const I = ITEMS[it.value], p = S.player;
          S.inventory[it.value]--;
          this.G.audio.play('item', { vol: 0.6 });
          if (I.heal) { const n = Math.min(I.heal, p.hpMax - p.hp); p.hp += n; this.popup(this.player.x, this.player.y - 50, '+' + n, 'heal'); this.G.particles.emit('heal', this.player.x, this.player.y - 20, 18, { spread: 10 }); }
          if (I.foco) { p.foco = Math.min(p.focoMax, p.foco + I.foco); this.popup(this.player.x, this.player.y - 50, '+' + I.foco + ' foco', 'miss'); }
          this.refresh(); await sleep(500); resolve({});
        },
      });
      this.cmdEl.appendChild(menu.el); this.menu = menu;
      if (list[0]) this.desc(ITEMS[list[0][0]].desc);
    });
  }

  async flee() {
    if (Math.random() < 0.65) {
      this.fled = true;
      this.G.audio.play('cloth', { vol: 0.6 });
      await this.banner('Huida', '', '');
      this.G.game.afterBattle(this.cfg, 'flee');
      return {};
    }
    this.popup(this.player.x, this.player.y - 56, 'No hay salida', 'miss');
    await sleep(600);
    return {};
  }

  async sentencia() {
    const G = this.G, S = G.state;
    this.compas = 0; this.refresh();
    const cut = G.ui.add(el('div', 'cutin', `<div class="tx">Sentencia<small>ejecutar(todo);</small></div>`));
    G.audio.play('unsheathe', { vol: 0.8 }); G.audio.duck(0.3, 1.4);
    await sleep(1100);
    cut.remove();
    G.renderer.flash('#f3d58e', 0.3);
    for (const e of this.alive()) {
      this.fx('fx.lightning', e.x, e.y + 4);
      G.audio.play('crit', { vol: 0.8 });
      this.hitEnemy(e, null, { flat: Math.round((S.player.atk + (this.weapon.atk || 0)) * 2.6 + 10) });
      await sleep(200);
    }
    return {};
  }

  gainCompas(n) { this.compas = Math.min(5, this.compas + n); if (this.compas >= 5) this.G.audio.play('gem', { vol: 0.5 }); this.refresh(); }

  // ───────────── turno enemigo ─────────────
  async enemyPhase() {
    for (const e of this.alive()) {
      if (this.lost() || this.won()) return;
      if (e.hp <= 0) continue;
      const m = e.intent;
      if (!m) continue;
      await sleep(250);
      if (m.kind === 'charge') {
        this.popup(e.x, e.y - (e.def.fieldH || 50) - 4, m.name, 'miss');
        this.G.audio.play('roar', { vol: 0.5, rate: 0.8 });
        e.status.carga = 2;
        await sleep(700);
        continue;
      }
      await this.enemyAttack(e, m);
    }
    this.player.shield = 0;
    this.refresh();
  }

  async enemyAttack(e, m) {
    const G = this.G;
    this.desc(`<b>${esc(e.def.name)}</b> · ${esc(m.name)}`);
    let outcome = 'hit';
    if (m.kind === 'timing' || (m.kind === 'corrupt' && !this.knownConcepts().length)) {
      // anticipación del enemigo y señal de esquiva
      this.windup(e);
      outcome = await this.timingCue(this.player.x, this.player.y - 24, 0.3 * this.timeMult(), 'Espacio', true, 0.45 + Math.random() * 0.6);
      outcome = outcome === 'perfect' ? 'perfect' : outcome === 'good' ? 'dodge' : 'hit';
    } else if (m.kind === 'reaction' || m.kind === 'corrupt') {
      this.windup(e, true);
      outcome = await this.reactionWindow(e, m);
    }
    await this.strike(e, m, outcome);
    this.desc('');
  }

  windup(e, slow) {
    const G = this.G;
    if (e.def.attackAnim) e.anim.set(e.def.attackAnim, { restart: true, onEnd: () => e.anim.set(e.def.anim) });
    G.tweens.to(e, { ox: 10 }, slow ? 0.5 : 0.3, Ease.outCubic);
    G.audio.play(e.def.boss ? 'giant' : 'monster', { vol: 0.45 });
  }

  async strike(e, m, outcome) {
    const G = this.G, S = G.state, p = S.player;
    await G.tweens.to(e, { ox: -60 }, 0.14, Ease.inCubic);
    if (outcome === 'dodge' || outcome === 'perfect') {
      this.log.dodges++;
      G.audio.play('cloth', { vol: 0.6 });
      G.tweens.to(this.player, { ox: -26 }, 0.12, Ease.outCubic).then(() => G.tweens.to(this.player, { ox: 0 }, 0.3, Ease.outCubic));
      this.popup(this.player.x, this.player.y - 56, outcome === 'perfect' ? 'Perfecto' : 'Esquiva', 'miss');
      if (outcome === 'perfect') {
        this.log.perfects++; S.stats.perfects++;
        this.gainCompas(1);
        if (this.seal.perfectFoco) p.foco = Math.min(p.focoMax, p.foco + this.seal.perfectFoco);
        G.renderer.flash('#7fd6e8', 0.1);
        await sleep(160);
        // contragolpe
        this.player.anim.set('hero.attack', { restart: true, onEnd: () => this.player.anim.set('hero.idle') });
        G.audio.play('slash', { vol: 0.7 });
        await sleep(120);
        if (e.hp > 0) this.hitEnemy(e, 'tajo', { power: 0.6 });
      }
    } else {
      let dmg = Math.round((m.dmg || e.def.atk) * this.d.damage * (outcome === 'fail' ? 1 + 0.15 * this.d.penalty : 1));
      dmg = Math.max(1, dmg - Math.round((p.def + (this.seal.def || 0)) * 0.5));
      if (this.player.guard) dmg = Math.ceil(dmg / 2);
      if (this.player.shield) { const ab = Math.min(this.player.shield, dmg); this.player.shield -= ab; dmg -= ab; if (ab) this.popup(this.player.x - 14, this.player.y - 66, '-' + ab, 'miss', 'Égida'); }
      p.hp = Math.max(0, p.hp - dmg);
      this.player.flash = 0.2;
      this.player.anim.set('hero.hurt', { restart: true, onEnd: () => this.player.anim.set('hero.idle') });
      G.audio.play('hit', { vol: 0.8, rate: 0.8 });
      G.renderer.shake(dmg > 15 ? 6 : 4, 0.25);
      G.renderer.flash('#c0463f', 0.12);
      G.particles.emit('blood', this.player.x, this.player.y - 24, 10);
      if (dmg) this.popup(this.player.x, this.player.y - 50, dmg, 'player');
      if (m.kind === 'corrupt') { this.player.status.corrupt = 2; this.popup(this.player.x + 18, this.player.y - 70, 'Corrupción', 'miss'); G.particles.emit('null', this.player.x, this.player.y - 30, 30, { spread: 14 }); }
      if (this.player.guard && this.oath.guardCounter && e.hp > 0) { await sleep(200); this.hitEnemy(e, 'tajo', { flat: Math.round((m.dmg || 10) * this.oath.guardCounter) }); }
    }
    this.refresh();
    await G.tweens.to(e, { ox: 0 }, 0.35, Ease.outCubic);
    if (this.boss && this.boss.afterEnemyAttack) await this.boss.afterEnemyAttack(this, e, m, outcome);
  }

  knownConcepts() { return this.G.state.codex.filter(c => GENERATORS[c]); }
  timeMult() { return this.d.time * (1 + (this.oath.time || 0) + (this.relic.time || 0)); }

  async reactionWindow(e, m) {
    const G = this.G, S = G.state;
    const known = this.knownConcepts();
    const flavor = `<b>${esc(e.def.name)}</b> prepara <em>${esc(m.name)}</em>.`;
    let ch;
    if (this.boss && this.boss.challenge) ch = this.boss.challenge(this, e, m, flavor);
    if (!ch) { const concept = pickConcept(S, known) || 'echo'; ch = makeChallenge(concept, Math.random, { flavor }); }
    if (this.player.status.corrupt > 0 && ch.starter) ch.starter = corruptCode(ch.starter);
    const limit = Math.max(8, Math.round((ch.expectedTime || 15) * 1.6 * this.timeMult()));
    G.audio.muffle(true);
    this.log.reactions++;
    await this.banner('Ventana de reacción', m.name, 'cyan');
    const hintCost = Math.ceil(2 * (this.oath.hintCost ?? 1));
    const res = await openGrimoire(G, {
      kicker: 'Reacción', title: ch.title, combat: true, timeLimit: limit, prompt: ch.prompt + (ch.vars && !ch.showVars ? '' : ''),
      starter: ch.starter, vars: ch.vars, showVars: ch.showVars, check: ch.check, hints: ch.hints, allowClose: false, successDelay: 250,
      onHint: () => { const p = S.player; if (this.d.hints >= 2) return true; if (p.foco < hintCost) { G.audio.play('ui_deny'); return false; } p.foco -= hintCost; this.refresh(); return true; },
    });
    G.audio.muffle(false);
    const errorCode = res.result?.error?.code;
    record(S, ch.concepts, { ok: res.ok, time: res.time, hintsUsed: res.hintsUsed, errorCode, expectedTime: ch.expectedTime });
    S.stats.challenges++;
    if (res.ok) {
      this.log.reactionsOk++;
      return res.time < limit * 0.45 && res.runs <= 1 ? 'perfect' : 'dodge';
    }
    S.stats.codeErrors++;
    return res.timeout ? 'fail' : 'hit';
  }

  // Señal de timing: rombo que se cierra; pulsar en el momento justo
  timingCue(x, y, windowSec, keyLabel, isDefense = false, delay = 0) {
    const G = this.G;
    return new Promise((resolve) => {
      const s = G.renderer.scale;
      let state = 'wait', shownAt = 0, early = false, cue = null, label = null;
      const start = performance.now();
      const total = windowSec * 1000;
      const show = () => {
        state = 'open'; shownAt = performance.now();
        cue = G.ui.add(el('div', 'cue')); cue.style.left = (x * s) + 'px'; cue.style.top = (y * s) + 'px';
        cue.style.animationDuration = windowSec + 's';
        label = G.ui.add(el('div', 'cue-key', keyLabel)); label.style.left = (x * s) + 'px'; label.style.top = ((y + 22) * s) + 'px';
        G.audio.blip('tick');
      };
      const end = (q) => { if (state === 'done') return; state = 'done'; this.cueHandler = null; cue && cue.remove(); label && label.remove(); resolve(q); };
      this.cueHandler = () => {
        const now = performance.now();
        if (state === 'wait') { early = true; if (isDefense) { this.popup(this.player.x, this.player.y - 70, 'Precipitado', 'miss'); } return; }
        if (state === 'open' && !early) {
          const k = (now - shownAt) / total;
          if (isDefense) end(k < 0.55 ? 'perfect' : 'good');
          else end(k > 0.6 ? 'perfect' : 'good');
        }
      };
      setTimeout(show, (isDefense ? delay : 0.15) * 1000);
      const tick = () => {
        if (state === 'done') return;
        const now = performance.now();
        if (state === 'open' && now - shownAt > total + (isDefense ? 0 : 120)) end(isDefense ? 'miss' : 'good');
        else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      void start;
    });
  }

  async lunge(target) {
    const G = this.G;
    this.player.anim.set('hero.run');
    const ranged = HEROES[heroId()]?.ranged;
    const to = ranged ? 24 : target ? Math.max(40, target.x - this.player.x - (target.def.boss ? 90 : 44)) : 150;
    await G.tweens.to(this.player, { ox: to }, 0.2, Ease.inQuad);
    G.audio.play('slash', { vol: 0.7 });
    this.player.anim.set('hero.attack', { restart: true });
    await sleep(160);
  }
  async returnHome() {
    await sleep(150);
    this.player.anim.set('hero.run');
    await this.G.tweens.to(this.player, { ox: 0 }, 0.26, Ease.outCubic);
    this.player.anim.set('hero.idle');
  }
  fx(key, x, y) { (this.fxList = this.fxList || []).push({ anim: new Anim(key, { restart: true }), x, y }); }
  knownWeak(e) { return this.G.state.bestiary[e.id]?.weaknessKnown ? (e.def.weak.join(', ') || 'ninguna') : '?'; }

  // ───────────── final ─────────────
  async win() {
    const G = this.G, S = G.state;
    this.menu = null;
    await sleep(600);
    if (this.boss && this.boss.outro) await this.boss.outro(this);
    S.stats.wins++;
    let ecos = 0, xp = 0;
    for (const e of this.enemies) { ecos += e.def.ecos; xp += e.def.xp; }
    const bonus = 1 + this.log.perfects * 0.05;
    ecos = Math.round(ecos * bonus);
    G.game.gainEcos(ecos);
    const ups = G.game.gainXp(xp);
    S.history.unshift({ when: Date.now(), enemies: this.cfg.enemies, result: 'win', rounds: this.round, perfects: this.log.perfects, reactions: `${this.log.reactionsOk}/${this.log.reactions}` });
    S.history = S.history.slice(0, 30);
    G.audio.music(null, { fade: 0.5 });
    G.audio.play('gem', { vol: 0.7 });
    const rank = this.rank();
    const r = G.ui.add(el('div', 'result', `<div class="panel folio">
      <h1>Victoria</h1><div class="sub">${esc(rank.text)}</div><div class="rule"></div>
      <div class="rows"><span>Ecos</span><b>+${ecos}</b><span>Experiencia</span><b>+${xp}</b>
      <span>Ejecuciones perfectas</span><b>${this.log.perfects}</b><span>Ventanas de reacción superadas</span><b>${this.log.reactionsOk}/${this.log.reactions}</b><span>Rango</span><b>${rank.r}</b></div>
      ${ups.length ? `<div class="lvl">Nivel ${ups[ups.length - 1]} · Vida, foco y fuerza aumentan</div>` : ''}
      <div class="hint">Pulsa Enter para continuar</div></div>`));
    await this.waitConfirm(60);
    r.remove();
    const after = this.cfg.onWin ? this.cfg.onWin(this) : null;
    if (after && after.then) await after;
    G.game.afterBattle(this.cfg, 'win');
  }
  rank() {
    const score = this.log.perfects * 2 + this.log.reactionsOk * 2 + this.log.weak - (this.round - 1);
    if (score >= 8) return { r: 'S', text: 'El Códice se inclina ante ti.' };
    if (score >= 5) return { r: 'A', text: 'Limpio. Preciso.' };
    if (score >= 2) return { r: 'B', text: 'Sobrevives. Es un comienzo.' };
    return { r: 'C', text: 'Ganaste. No preguntes cómo.' };
  }
  async lose() {
    const G = this.G, S = G.state;
    this.menu = null;
    this.player.anim.set('hero.hurt');
    G.audio.music('defeat', { fade: 1 });
    G.renderer.flash('#000', 0.5);
    await sleep(900);
    S.history.unshift({ when: Date.now(), enemies: this.cfg.enemies, result: 'lose', rounds: this.round });
    const tips = this.defeatTips();
    const r = G.ui.add(el('div', 'result', `<div class="panel folio">
      <h1 class="lose">Borrado</h1><div class="sub">Tu valor ha dejado de existir… por ahora.</div><div class="rule"></div>
      <div class="rows" style="grid-template-columns:1fr"><span>${tips}</span></div>
      <div class="hint">Despertarás junto al último farol. Tus ecos se quedan aquí: vuelve a por ellos.<br>Pulsa Enter</div></div>`));
    await this.waitConfirm(60);
    r.remove();
    G.game.afterBattle(this.cfg, 'lose');
  }
  defeatTips() {
    if (this.log.reactions && this.log.reactionsOk < this.log.reactions) return 'Las ventanas de reacción te superaron. Practicar los conceptos del Códice (Tab) hace que se resuelvan más rápido. En los Ajustes puedes cambiar de Senda para tener más tiempo.';
    if (!this.log.weak) return 'Usa Analizar: cada criatura tiene una debilidad. Golpearla abre una Brecha y te da otro turno.';
    return 'Esquiva con Espacio justo cuando el rombo se cierre sobre ti. Un esquive perfecto devuelve el golpe.';
  }

  // ───────────── frame ─────────────
  update(dt) {
    const G = this.G, inp = G.input;
    this.t += dt;
    this.player.anim.update(dt);
    for (const e of this.enemies) { e.anim.update(dt); if (e.flash > 0) e.flash -= dt; }
    if (this.player.flash > 0) this.player.flash -= dt;
    if (this.fxList) for (let i = this.fxList.length - 1; i >= 0; i--) { this.fxList[i].anim.update(dt); if (this.fxList[i].anim.done) this.fxList.splice(i, 1); }
    if (this.waitingConfirm && !this.dlg && (inp.pressed('confirm'))) this.waitingConfirm();
    if (this.cueHandler && (inp.pressed('dodge') || inp.pressed('confirm'))) this.cueHandler();
    if (this.targeting) {
      if (inp.pressed('left') || inp.pressed('up')) this.targeting('left');
      else if (inp.pressed('right') || inp.pressed('down')) this.targeting('right');
      else if (inp.pressed('confirm')) this.targeting('confirm');
      else if (inp.pressed('cancel')) this.targeting('cancel');
    } else if (this.menu) this.menu.update();
    if (this.dlg) this.dlg.update(dt);
    if (this.boss && this.boss.update) this.boss.update(this, dt);
  }

  draw(c) {
    const A = this.area;
    PAINTERS[A.painter](c, this.cam, this.t, { ...A, ground: GROUND + 12 });
    // velo de combate
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(5,6,11,.45)'); g.addColorStop(0.6, 'rgba(5,6,11,.08)'); g.addColorStop(1, 'rgba(5,6,11,.55)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // franja inferior para la interfaz: el suelo se funde en sombra
    const band = c.createLinearGradient(0, GROUND + 14, 0, GROUND + 40);
    band.addColorStop(0, 'rgba(5,6,11,0)'); band.addColorStop(1, 'rgba(5,6,11,.92)');
    c.fillStyle = band; c.fillRect(0, GROUND + 14, W, H - GROUND);
    if (this.boss && this.boss.drawBack) this.boss.drawBack(this, c);
    // enemigos
    for (const e of this.enemies) {
      if (e.hp <= 0 && !e.fading) { e.fading = 1; }
      if (e.fading) { e.fading -= 0.03; if (e.fading <= 0) continue; }
      const x = Math.round(e.x + e.ox), y = Math.round(e.y + e.oy + (e.def.fly ? Math.sin(this.t * 2 + e.i) * 3 : 0));
      c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(e.x + e.ox, GROUND + 2, e.def.boss ? 50 : 16, 3, 0, 0, Math.PI * 2); c.fill();
      if (e.def.aura) glow(c, x, y - 30, 50, e.def.aura, 0.25);
      const flip = !!e.def.faceRight;
      const alpha = e.fading ? Math.max(0, e.fading) : 1;
      e.anim.draw(c, x, y, { flip, alpha, scale: e.def.battleScale || 1 });
      if (e.flash > 0) e.anim.draw(c, x, y, { flip, tint: '#ffffff', alpha: Math.min(1, e.flash * 6), scale: e.def.battleScale || 1 });
    }
    // jugador
    const p = this.player;
    c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(p.x + p.ox, GROUND + 2, 13, 3, 0, 0, Math.PI * 2); c.fill();
    if (p.shield) glow(c, p.x + p.ox, p.y - 24, 34, 'rgba(127,214,232,ALPHA)', 0.35);
    p.anim.draw(c, Math.round(p.x + p.ox), Math.round(p.y + p.oy), {});
    if (p.flash > 0) p.anim.draw(c, Math.round(p.x + p.ox), Math.round(p.y + p.oy), { tint: '#ff6a5a', alpha: Math.min(1, p.flash * 5) });
    if (p.status.corrupt) { if (Math.random() < 0.3) this.G.particles.emit('null', p.x, p.y - 30, 1, { world: false, spread: 10 }); }
    if (this.fxList) for (const f of this.fxList) f.anim.draw(c, Math.round(f.x), Math.round(f.y));
    this.G.particles.draw(c, 0);
    if (this.boss && this.boss.drawFront) this.boss.drawFront(this, c);
    drawVignette(c, 0.7);
  }
  exit() { this.menu = null; }
}

// La Corrupción altera un carácter significativo del código: el jugador debe depurarlo.
export function corruptCode(code) {
  const ops = [
    (s) => s.replace(/;(?=[^;]*$)/, ''),
    (s) => s.replace(/\$(\w)/, 'S$1'),
    (s) => s.replace(/"/, '“'),
    (s) => s.replace(/\(/, '['),
    (s) => s.replace(/=/, ':'),
  ];
  for (let i = 0; i < 6; i++) {
    const op = ops[Math.floor(Math.random() * ops.length)];
    const out = op(code);
    if (out !== code) return out;
  }
  return code + ' ;;';
}
