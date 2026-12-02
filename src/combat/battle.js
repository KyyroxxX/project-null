// La Liturgia: combate por turnos con cadenas en tiempo real, defensa activa (esquivar / parar),
// postura, elementos con reacciones y técnicas —conocidas o forjadas en PHP— ejecutadas por un único motor.
import { W, H, drawVignette, glow } from '../engine/renderer.js';
import { Anim } from '../engine/assets.js';
import { Ease } from '../engine/tween.js';
import { sleep } from '../engine/scenes.js';
import { el, esc } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { MenuList } from '../ui/menu.js';
import { PlayerHud } from '../ui/hud.js';
import { PAINTERS } from '../world/paint.js';
import { AREAS } from '../world/areas.js';
import { ENEMIES } from './enemies.js';
import { ELEMENTS, STATUSES, REACTIONS, has, addStatus, clearStatus, statusList, applyElement, tickStatuses, skipsTurn } from './elements.js';
import { weaponOf, findFinisher } from './weapons.js';
import { BASES, evalOnImpact, registerUse, tierBonus, tierName } from './forge.js';
import { VFX } from './vfx.js';
import { TECHNIQUES, combatApi, INSCRIBE_AT, syncUnlocks } from './techniques.js';
import { ITEMS, EQUIPMENT } from './items.js';
import { OATHS } from './oaths.js';
import { BOSSES } from './bosses.js';
import { BATTLE_CSS } from './battle.css.js';
import { openGrimoire } from '../editor/grimoire.js';
import { makeChallenge, GENERATORS } from '../learning/challenges.js';
import { record, pickConcept } from '../learning/mastery.js';
import { diff } from '../world/difficulty.js';
import { keysHtml } from '../engine/bindings.js';
import { gearStats } from './gear.js';
import { teach, learnTip } from '../narrative/tutorials.js';

const GROUND = 204, PX = 128;
// El Sello: NULL corrompe a las criaturas con código. Mientras están selladas, el acero (y todo lo que no se escribe)
// apenas les hace daño; hay que descifrar el sello programando. Comunes: un sello compartido por combate.
// Élites y minijefes se vuelven a sellar a las 3 rondas; los jefes, a las 2.
const SEAL_RESEAL = { boss: 2, miniboss: 3 };
// Dureza: los combates duraban demasiado poco. Más vida, golpes más fuertes y furia al final.
const TOUGH = { hp: { comun: 1.7, miniboss: 1.35, boss: 1.25 }, dmg: 1.2, furyAt: 0.4, fury: 1.25 };
const KIND_LABEL = {
  normal: ['Ataque', 'esquiva o para'], letal: ['Letal', 'solo esquivar'], barrido: ['Barrido', 'solo parar'],
  reaction: ['Conjuro', 'ventana de código'], corrupt: ['Corrupción', 'ventana de código'], charge: ['Prepara', 'algo se acerca'],
  guard: ['Guardia', 'rompe su postura'], summon: ['Invoca', 'llegan refuerzos'], double: ['Doble', 'dos golpes'],
};
const KIND_ICON = { normal: 'sword', letal: 'skull', barrido: 'shield', reaction: 'spellbook', corrupt: 'vortex', charge: 'hourglass', guard: 'shield', summon: 'ghost', double: 'sword' };

export class BattleScene {
  constructor(cfg) { this.cfg = cfg; }

  async enter(G) {
    this.G = G; const S = G.state;
    this.t = 0; this.round = 1;
    this.area = AREAS[this.cfg.areaId];
    this.cam = Math.max(0, Math.min(this.area.width - W, (this.cfg.x || 200) - W / 2));
    const st = document.createElement('style'); st.textContent = BATTLE_CSS; G.ui.add(st);
    this.d = diff(G);
    syncUnlocks(S);
    this.oath = OATHS[S.player.oath]?.mods || {};
    this.weapon = weaponOf(S);
    this.weaponEq = EQUIPMENT[this.weapon.id] || {};
    // todo lo equipado (diez ranuras + conjuntos + Leyes de la Espiral) sumado en un solo objeto
    this.gear = gearStats(S);
    this.relic = this.gear; this.seal = this.gear;
    this.dmgScale = (this.cfg.scale?.dmg || 1) * TOUGH.dmg;
    S.techProgress = S.techProgress || {};
    S.forged = S.forged || [];
    this.vfx = new VFX(G);
    this.player = { x: PX, y: GROUND, ox: 0, oy: 0, anim: new Anim('hero.idle'), flash: 0, shield: this.gear.startShield || 0, guard: false, status: {}, alpha: 1, hp: 1, max: 1 };
    this.enemies = [];
    const n = this.cfg.enemies.length;
    const xs = n === 1 ? [370] : n === 2 ? [340, 430] : [318, 392, 462];
    this.cfg.enemies.forEach((id, i) => this.spawn(id, this.cfg.boss ? 380 : xs[i]));
    this.boss = this.cfg.boss ? BOSSES[this.cfg.enemies[0]] : null;
    this.compas = 0;
    this.pendingEvents = [];
    this.log = { perfects: 0, dodges: 0, parries: 0, hits: 0, reactions: 0, reactionsOk: 0, code: 0, weak: 0, reactionsEl: 0, finishers: 0, breaks: 0 };
    this.buildUi();
    G.audio.music(this.cfg.music || (this.boss ? 'boss' : 'battle'), { fade: 0.8, restart: true });
    S.stats.battles++;
    this.offKey = G.input.onKey((e) => this.keyHandler && this.keyHandler(e));
    this.run().catch(e => console.error(e));
  }

  spawn(id, x) {
    const S = this.G.state, def = ENEMIES[id];
    const sc = this.cfg.scale?.hp || 1;
    const hpMul = (def.boss || def.miniboss ? 1 : (this.d.ai >= 2 ? 1.15 : 1)) * sc * (def.dummy ? 1 : TOUGH.hp[def.boss ? 'boss' : def.miniboss ? 'miniboss' : 'comun']);
    const e = { id, def, hp: Math.round(def.hp * hpMul), max: Math.round(def.hp * hpMul), posture: Math.round((def.posture || 30) * (1 + (sc - 1) * 0.5)), postureMax: Math.round((def.posture || 30) * (1 + (sc - 1) * 0.5)),
      x, y: GROUND - (def.fly ? 18 : 0), ox: 0, oy: 0, anim: new Anim(def.anim), flash: 0, intent: null, queue: [], status: {}, alpha: 1, i: this.enemies.length, guarding: false };
    if (def.wet) addStatus(e, 'humedo', 1, 99);
    e.sealed = !def.dummy && !this.cfg.noSeal && this.knownConcepts().length > 0;
    e.sealKind = def.boss ? 'boss' : def.miniboss ? 'miniboss' : 'comun';
    // los invocados a mitad de combate se suman al sello del grupo (si ya está roto, llegan sin sello)
    if (e.sealKind === 'comun' && this.enemies.some(x => x !== e && x.sealKind === 'comun' && x.hp > 0 && !x.sealed)) e.sealed = false;
    this.enemies.push(e);
    const b = S.bestiary[id] = S.bestiary[id] || { seen: 0, defeated: 0, weaknessKnown: false }; b.seen++;
    if (this.plateHost) this.buildPlates();
    return e;
  }

  // ───────────── interfaz ─────────────
  buildUi() {
    const G = this.G;
    this.hud = new PlayerHud(G, { mode: 'battle' });
    this.plateHost = G.ui.add(el('div', 'b-plates'));
    this.cmdEl = G.ui.add(el('div', 'cmdrow'));
    this.descEl = G.ui.add(el('div', 'bdesc'));
    this.chainEl = G.ui.add(el('div', 'chain'));
    this.intentEls = [];
    this.buildPlates();
    this.refresh();
  }
  buildPlates() {
    this.plateHost.innerHTML = '';
    for (const e of this.enemies) {
      if (e.def.boss) {
        e.plate = this.plateHost.appendChild(el('div', 'bossbar', `<div class="role">${esc(e.def.role || '')}</div><div class="nm">${esc(e.def.name)}</div>
          <div class="np-bar hp"><div class="lag"></div><div class="fill"></div></div><div class="np-bar po"><div class="fill"></div></div><div class="ph"><i></i><i></i><i></i></div><div class="st"></div>`));
      } else {
        e.plate = this.plateHost.appendChild(el('div', 'plate', `<div class="nm">${esc(e.def.name)}<small></small></div>
          <div class="np-bar hp"><div class="lag"></div><div class="fill"></div></div><div class="np-bar po"><div class="fill"></div></div><div class="st"></div>`));
      }
    }
  }
  refresh() {
    const s = this.G.renderer.scale;
    for (const e of this.enemies) {
      const P = e.plate; if (!P) continue;
      const k = Math.max(0, e.hp) / e.max;
      P.querySelector('.hp .fill').style.transform = `scaleX(${k})`;
      const lag = P.querySelector('.hp .lag'); if (lag) setTimeout(() => lag.style.transform = `scaleX(${k})`, 380);
      P.querySelector('.po .fill').style.transform = `scaleX(${Math.max(0, e.posture) / e.postureMax})`;
      P.querySelector('.po').classList.toggle('broken', has(e, 'quiebre'));
      P.querySelector('.st').innerHTML = (e.sealed ? `<span class="s" style="--sc-c:#7fd6e8" title="Sellado${e.resealIn ? '' : ''}">${icon('padlock')}</span>` : (e.resealIn ? `<span class="s" style="--sc-c:#8b826f" title="Se vuelve a sellar en ${e.resealIn}">${icon('padlock')}<b>${e.resealIn}</b></span>` : '')) + statusList(e).filter(x => x.id !== 'humedo' || this.knows(e)).map(x => `<span class="s" style="--sc-c:${x.color}" title="${esc(x.name)}">${icon(x.icon)}${x.n > 1 ? `<b>${x.n}</b>` : ''}</span>`).join('');
      P.classList.toggle('dead', e.hp <= 0);
      P.classList.toggle('guard', !!e.guarding);
      if (!e.def.boss) {
        const sm = P.querySelector('.nm small'); if (sm) sm.textContent = e.guarding ? 'en guardia' : '';
        P.style.left = (e.x * s) + 'px';
        P.style.top = ((e.y - (e.def.fieldH || 50) * (e.def.battleScale || 1) - 10) * s) + 'px';
      } else {
        const ph = P.querySelectorAll('.ph i'); ph.forEach((x, j) => x.classList.toggle('on', j < (this.phase || 1)));
      }
    }
    const pst = statusList(this.player).map(x => ({ icon: x.icon, text: x.name + (x.n > 1 ? ' ' + x.n : ''), cls: x.id === 'corrupcion' ? 'null' : '' }));
    if (this.player.shield) pst.unshift({ icon: 'shield', text: 'Égida ' + this.player.shield, cls: 'cyan' });
    if (this.player.guard) pst.unshift({ icon: 'shield', text: 'En guardia' });
    this.hud.update(false, { compas: this.compas, status: pst });
    this.drawIntents();
  }
  drawIntents() {
    for (const x of this.intentEls) x.remove();
    this.intentEls = [];
    if (this.hideIntents) return;
    const s = this.G.renderer.scale;
    const foresight = (this.oath.foresight || 0) + (this.foresee ? 1 : 0);
    for (const e of this.enemies) {
      if (e.hp <= 0 || !e.intent) continue;
      const m = e.intent;
      const [lab, sub] = KIND_LABEL[m.kind] || ['', ''];
      const elName = m.el && ELEMENTS[m.el] ? ' · ' + ELEMENTS[m.el].name : '';
      const nx = foresight && e.queue[0] ? `<span class="nx">luego: ${esc(e.queue[0].name)}</span>` : '';
      const dmg = m.dmg ? ` <b>${m.kind === 'double' ? m.dmg + '×2' : m.dmg}</b>` : '';
      const ie = this.G.ui.add(el('div', 'intent2 ' + m.kind, `<span class="gm">${icon(KIND_ICON[m.kind] || 'sword')}</span><span class="tx"><small>${lab} · ${sub}${elName}</small>${esc(m.name)}${dmg}</span>${nx}`));
      const top = e.def.boss ? 92 : (e.y - (e.def.fieldH || 60) * (e.def.battleScale || 1) - 34);
      ie.style.left = (e.x * s) + 'px';
      ie.style.top = (top * s) + 'px';
      this.intentEls.push(ie);
    }
  }
  popup(x, y, text, cls = '', sub = '') {
    const s = this.G.renderer.scale;
    const d = this.G.ui.add(el('div', 'dmg ' + cls, esc(String(text)) + (sub ? `<small>${esc(sub)}</small>` : '')));
    d.style.left = (x * s) + 'px'; d.style.top = (y * s) + 'px';
    setTimeout(() => d.remove(), 1200);
  }
  reactTag(x, y, id) {
    const R = REACTIONS[id]; if (!R) return;
    const s = this.G.renderer.scale;
    const d = this.G.ui.add(el('div', 'react-tag', `${esc(R.name)}<small>${esc(R.desc)}</small>`));
    d.style.setProperty('--rc', R.color); d.style.left = (x * s) + 'px'; d.style.top = (y * s) + 'px';
    setTimeout(() => d.remove(), 1300);
  }
  banner(text, sub = '', cls = '') {
    const b = this.G.ui.add(el('div', 'banner ' + cls, `<div><div class="tx">${esc(text)}</div>${sub ? `<div class="sub">${esc(sub)}</div>` : ''}</div>`));
    setTimeout(() => b.remove(), 1300);
    return sleep(950);
  }
  async cutin(text, sub, cls = '') {
    const c = this.G.ui.add(el('div', 'cutin ' + cls, `<div class="tx">${esc(text)}<small>${esc(sub || '')}</small></div>`));
    this.G.audio.duck(0.35, 1.2);
    await sleep(1050); c.remove();
  }
  desc(text) { this.descEl.innerHTML = text || ''; }
  head(e) { return e.y - (e.def.fieldH || 50) * (e.def.battleScale || 1) * 0.6; }
  knows(e) { return this.G.state.bestiary[e.id]?.weaknessKnown; }

  // ───────────── bucle principal ─────────────
  async run() {
    await sleep(350);
    if (this.boss && this.boss.intro) await this.boss.intro(this);
    else {
      const adv = this.cfg.advantage;
      await this.banner(adv === 'player' ? 'Iniciativa' : adv === 'enemy' ? 'Emboscada' : 'Liturgia', adv === 'player' ? 'Golpeaste primero' : adv === 'enemy' ? 'Te alcanzaron por la espalda' : this.enemies.map(e => e.def.name).join(' · '), adv === 'enemy' ? 'red' : '');
    }
    if (!this.G.state.flags.tut_combate2) { this.G.state.flags.tut_combate2 = true; await this.tutorial(); }
    learnTip(this.G, 'combate'); learnTip(this.G, 'defensa');
    if (this.enemies.some(e => e.sealed)) teach(this.G, 'sello');
    this.chooseIntents();
    if (this.cfg.advantage === 'enemy') { await this.enemyPhase(); if (this.lost()) return this.lose(); if (this.won()) return this.win(); this.round++; this.chooseIntents(); }
    while (true) {
      await this.playerPhase();
      if (this.fled) return;
      if (this.lost()) return this.lose();
      if (this.won()) return this.win();
      await this.enemyPhase();
      if (this.lost()) return this.lose();
      if (this.won()) return this.win();
      this.round++;
      await this.resealTick();
      this.chooseIntents();
      if (this.boss && this.boss.onRound) await this.boss.onRound(this);
      if (this.won()) return this.win();
    }
  }
  async tutorial() {
    const box = this.G.ui.add(el('div', 'analysis np-iron', `<div style="font-family:var(--sc);letter-spacing:.2em;color:var(--gold)">LA LITURGIA</div>
      <div class="lore" style="font-style:normal">
      · Las criaturas de NULL llegan <b style="color:#7fd6e8">selladas</b>: <b>Descifrar</b> rompe el sello escribiendo PHP. Sin descifrar, el acero apenas les hace daño.<br>
      · <b>Atacar</b> abre una <b>cadena</b>: cuando el rombo se cierre pulsa ${this.kh('light')} (ligero) o ${this.kh('heavy')} (pesado). El orden importa: algunas secuencias son <b>remates</b>.<br>
      · Cuando te ataquen: ${this.kh('dodge')} esquiva, ${this.kh('parry')} para. Los ataques <span style="color:#e0675a">letales</span> solo se esquivan; los <span style="color:#6fa8d6">barridos</span> solo se paran.<br>
      · Vaciar la <b>postura</b> de un enemigo lo deja <b>quebrado</b>: pierde el turno y recibe remates.<br>
      · Los elementos dejan estados y se combinan en <b>reacciones</b> (fuego sobre escarcha = Vapor…).</div>
      <div class="hint" style="margin-top:calc(var(--u)*3)">Enter para continuar</div>`));
    await this.waitConfirm(30);
    box.remove();
  }
  alive() { return this.enemies.filter(e => e.hp > 0); }
  won() { return this.alive().length === 0; }
  lost() { return this.G.state.player.hp <= 0; }

  chooseIntents() {
    for (const e of this.alive()) {
      if (skipsTurn(e)) { e.intent = { id: 'aturdido', name: has(e, 'congelado') ? 'Congelado' : has(e, 'quiebre') ? 'Quebrado' : 'Aturdido', kind: 'guard', skip: true }; continue; }
      if (e.queue.length < 3) for (let k = 0; k < 3; k++) e.queue.push(this.pickMove(e, e.queue[e.queue.length - 1]));
      e.intent = e.queue.shift();
      if (e.intent.kind === 'charge' && e.intent.next) {
        const nm = e.def.moves.find(m => m.id === e.intent.next);
        if (nm) e.queue.unshift(nm);
      }
    }
    this.refresh();
  }
  pickMove(e, prev) {
    let moves = (this.boss && this.boss.moves ? this.boss.moves(this, e) : e.def.moves).filter(m => (m.w ?? 1) > 0);
    if (!moves.length) moves = e.def.moves;
    // invocadores: no invocan si el campo ya está lleno
    if (this.alive().length >= 3) moves = moves.filter(m => m.kind !== 'summon');
    let pool = moves;
    if (this.d.ai >= 2 && prev) { const f = moves.filter(m => m.id !== prev.id); if (f.length) pool = f; }
    // comportamiento adaptativo: si el jugador para mucho, la IA alta prefiere letales; si esquiva mucho, barridos
    if (this.d.ai >= 2 && this.log.parries + this.log.dodges >= 3) {
      const pref = this.log.parries > this.log.dodges ? 'letal' : 'barrido';
      const p = pool.find(m => m.kind === pref); if (p && Math.random() < 0.35) return p;
    }
    const total = pool.reduce((a, m) => a + (m.w ?? 1), 0);
    let r = Math.random() * total;
    for (const m of pool) { r -= (m.w ?? 1); if (r <= 0) return m; }
    return pool[0];
  }

  // ───────────── turno del jugador ─────────────
  async playerPhase() {
    const p = this.G.state.player;
    // estados del jugador
    const dots = tickStatuses(this.player);
    for (const d of dots) { p.hp = Math.max(1, p.hp - d.dmg); this.popup(this.player.x, this.player.y - 50, d.dmg, 'player', STATUSES[d.id].name); await sleep(300); }
    this.player.guard = false;
    this.refresh();
    let actions = 1 + (this.cfg.advantage === 'player' && this.round === 1 ? 1 : 0);
    let brechaUsed = false;
    while (actions > 0) {
      actions--;
      const res = await this.chooseAction();
      if (this.fled || this.won() || this.lost()) return;
      if (res && res.clean) { actions++; await this.banner('Código limpio', 'El sello cede al instante: actúa de nuevo', 'cyan'); continue; }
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
      if (this.compas >= 5) items.push({ label: 'Sentencia', value: 'sentencia', icon: 'crown' });
      if (this.alive().some(e => e.sealed)) items.push({ label: 'Descifrar', value: 'decode', icon: 'padlock' });
      items.push({ label: 'Atacar', value: 'atk', icon: this.weapon.fam.icon });
      items.push({ label: 'Técnicas', value: 'tech', icon: 'spellbook' });
      items.push({ label: 'Escribir', value: 'code', icon: 'quill' });
      items.push({ label: 'Analizar', value: 'analyze', icon: 'eye' });
      items.push({ label: 'Guardia', value: 'guard', icon: 'shield' });
      items.push({ label: 'Objetos', value: 'items', icon: 'potion', disabled: !Object.entries(S.inventory).some(([k, n]) => n > 0 && ITEMS[k]?.kind === 'use') });
      if (!this.boss) items.push({ label: 'Huir', value: 'flee', icon: 'returnarrow' });
      const fam = this.weapon.fam;
      const descs = {
        sentencia: 'El <b>Compás</b> está lleno. Una Sentencia golpea a todos los enemigos e ignora su guardia.',
        decode: 'Descifra el <b>Sello</b> de NULL escribiendo PHP. Roto el sello, tu acero golpea con toda su fuerza. Si lo resuelves rápido y sin pistas, actúas otra vez.',
        atk: `${this.alive().some(e => e.sealed) ? '<span class="crimson">El Sello absorbe el ' + Math.round((1 - this.sealMult()) * 100) + '% del acero: descífralo antes.</span><br>' : ''}<b>${esc(this.weaponEq.name || fam.name)}</b> · ${esc(fam.desc)} Cadena de hasta ${fam.maxChain} golpes. Remates: ${fam.finishers.map(f => `<b>${f.seq}</b> ${esc(f.name)}`).join(' · ')}.`,
        tech: 'Invoca una técnica del Códice o una ley que hayas forjado. Las no inscritas hay que escribirlas a tiempo.',
        code: 'Abre el Grimorio y escribe un programa con las leyes del combate. Lo que escribas, ocurre.',
        analyze: 'Lee el registro del enemigo: debilidades, resistencias, postura y patrón.' + (this.oath.freeAnalyze || this.relic.freeAnalyze ? ' (No gasta turno.)' : ''),
        guard: 'Reduce a la mitad los golpes de esta ronda y recupera 4 de foco.' + (this.oath.guardCounter ? ' Devuelves parte del daño.' : ''),
        items: 'Usa un objeto.', flee: 'Intenta escapar.',
      };
      this.cmdEl.innerHTML = `<div class="title">Turno ${this.round}</div>`;
      const menu = new MenuList(this.G, items.map(it => ({ ...it, labelHtml: `${icon(it.icon)}${esc(it.label)}` })), {
        horizontal: true, list: 'cmdlist',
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
      case 'decode': return this.decode();
      case 'atk': { const t = await this.pickTarget(); if (t === null) return 'back'; return this.chainAttack(t); }
      case 'tech': return this.techMenu();
      case 'code': return this.writeCode();
      case 'analyze': return this.analyze();
      case 'guard': return this.guard();
      case 'items': return this.itemMenu();
      case 'flee': return this.flee();
      case 'sentencia': return this.sentencia();
    }
  }

  pickTarget() {
    const alive = this.alive();
    if (alive.length === 1) return Promise.resolve(alive[0]);
    return new Promise((resolve) => {
      let i = 0;
      const s = this.G.renderer.scale;
      const mark = this.G.ui.add(el('div', 'target-mark', 'Objetivo'));
      const place = () => { const e = alive[i]; mark.style.left = (e.x * s) + 'px'; mark.style.top = ((e.y - (e.def.fieldH || 60) * (e.def.battleScale || 1) - 44) * s) + 'px'; this.desc(`<b>${esc(e.def.name)}</b> · vida ${e.hp}/${e.max} · postura ${Math.round(e.posture)}/${e.postureMax}`); };
      place();
      this.targeting = (key) => {
        if (key === 'left') { i = (i - 1 + alive.length) % alive.length; this.G.audio.play('ui_move', { vol: 0.4 }); place(); }
        if (key === 'right') { i = (i + 1) % alive.length; this.G.audio.play('ui_move', { vol: 0.4 }); place(); }
        if (key === 'confirm') { this.targeting = null; mark.remove(); this.G.audio.play('ui_ok', { vol: 0.5 }); resolve(alive[i]); }
        if (key === 'cancel') { this.targeting = null; mark.remove(); this.desc(''); resolve(null); }
      };
    });
  }

  // ── Señal de tiempo: un rombo que se cierra. keys: {code: valor}. Devuelve {v, k} o null (tiempo agotado). ──
  cue(x, y, dur, keys, cls = 'atk', labels = '', delay = 0, earlyLock = 0) {
    const G = this.G, s = G.renderer.scale;
    return new Promise((resolve) => {
      let done = false, shownAt = 0, cueEl = null, keysEl = null, locked = false;
      const end = (r) => { if (done) return; done = true; this.keyHandler = null; cueEl && cueEl.remove(); keysEl && keysEl.remove(); resolve(r); };
      const show = () => {
        shownAt = performance.now();
        cueEl = G.ui.add(el('div', 'cue2 ' + cls)); cueEl.style.left = (x * s) + 'px'; cueEl.style.top = (y * s) + 'px'; cueEl.style.animationDuration = dur + 's';
        if (labels) { keysEl = G.ui.add(el('div', 'cuekeys', labels)); keysEl.style.left = (x * s) + 'px'; keysEl.style.top = ((y + 20) * s) + 'px'; }
        G.audio.blip('tick');
        const tick = () => { if (done) return; if (performance.now() - shownAt > dur * 1000 + 90) end(null); else requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      };
      this.keyHandler = (e) => {
        if (e.repeat || !(e.code in keys)) return;
        if (!shownAt) { if (earlyLock) { locked = true; this.popup(this.player.x, this.player.y - 70, 'Precipitado', 'miss'); } return; }
        if (locked) return;
        const k = (performance.now() - shownAt) / (dur * 1000);
        if (earlyLock && k < earlyLock) { locked = true; this.popup(this.player.x, this.player.y - 70, 'Precipitado', 'miss'); G.audio.play('ui_deny', { vol: 0.4 }); return; }
        end({ v: keys[e.code], k: Math.min(1, k) });
      };
      if (delay) setTimeout(show, delay * 1000); else show();
    });
  }

  // ── Cadena de armas ──
  async chainAttack(target) {
    const G = this.G, fam = this.weapon.fam;
    this.lastWasCode = false;
    const seq = [];
    const dur = fam.cue * (this.d.time > 1 ? 1.15 : 1);
    this.chainEl.innerHTML = '';
    let weakHit = false;
    await this.lunge(target);
    for (let i = 0; i < fam.maxChain; i++) {
      if (target.hp <= 0) { target = this.alive()[0]; if (!target) break; }
      this.renderChain(seq, fam);
      const r = await this.cue(target.x, this.head(target), dur, this.cueKeys({ light: 'L', heavy: 'P' }), 'atk', `<span>${this.kh('light')} ligero</span><span>${this.kh('heavy')} pesado</span>`, i === 0 ? 0.12 : 0.05);
      if (!r) { if (i === 0) seq.push({ v: 'L', q: 'torpe' }); else break; }
      else seq.push({ v: r.v, q: r.k >= 0.62 ? 'perfect' : r.k >= 0.3 ? 'good' : 'torpe' });
      const h = seq[seq.length - 1];
      this.renderChain(seq, fam);
      const res = this.weaponHit(target, h.v === 'P', h.q, i);
      if (res.weakHit) weakHit = true;
      if (h.q === 'perfect') { this.log.perfects++; if (i === seq.length - 1 && seq.filter(x => x.q === 'perfect').length >= 2) this.gainCompas(1); }
      await sleep(h.v === 'P' ? 260 : 170);
      if (!this.alive().length) break;
    }
    // remate
    const str = seq.map(x => x.v).join('');
    const fin = findFinisher(fam, str);
    if (fin && this.alive().length) {
      this.log.finishers++;
      target = target.hp > 0 ? target : this.alive()[0];
      this.chainEl.insertAdjacentHTML('beforeend', `<span class="fin">Remate · <b>${esc(fin.name)}</b></span>`);
      G.audio.play('unsheathe', { vol: 0.7 });
      G.renderer.freeze(0.08);
      await sleep(180);
      const targets = fin.shock ? this.alive() : [target];
      if (fin.shock) this.vfx.shockwave(target.x, GROUND, '#f0d898', 160);
      for (const t of targets) {
        this.vfx.slash(t.x, this.head(t), { ...fam.trail, color: '#fff3cf', heavy: true, width: fam.trail.width + 2, arc: fam.trail.arc * 1.3 });
        this.hitEnemy(t, this.weapon.element || null, { power: fam.heavy * fin.mul, posture: fin.posture || 10, crit: true, pierceGuard: !!fin.pierce, label: fin.name });
        if (fin.status && t.hp > 0) { addStatus(t, fin.status, 1); this.popup(t.x, this.head(t) - 18, STATUSES[fin.status].name, 'status'); }
      }
      this.gainCompas(1);
      await sleep(350);
    }
    await sleep(200);
    this.chainEl.innerHTML = '';
    await this.returnHome();
    return { weakHit };
  }
  renderChain(seq, fam) {
    const cells = [];
    for (let i = 0; i < fam.maxChain; i++) {
      const h = seq[i];
      cells.push(`<span class="k ${h ? h.v : ''} ${h?.q === 'perfect' ? 'perfect' : ''}"><span>${h ? h.v : '·'}</span></span>`);
    }
    const str = seq.map(x => x.v).join('');
    const next = fam.finishers.filter(f => f.seq.startsWith(str) && f.seq !== str).map(f => `${f.seq} <b>${esc(f.name)}</b>`).join(' · ');
    this.chainEl.innerHTML = cells.join('') + (next ? `<span class="fin">${next}</span>` : '');
  }
  weaponHit(t, heavy, q, i) {
    const G = this.G, fam = this.weapon.fam;
    this.player.anim.set('hero.attack', { restart: true });
    G.audio.play(heavy ? (fam.sfx === 'heavy' ? 'heavy' : 'blade') : 'slash', { vol: 0.7, rate: heavy ? 0.85 : 1 + i * 0.05 });
    const color = this.weapon.element ? ELEMENTS[this.weapon.element].color : fam.trail.color;
    this.vfx.slash(t.x - 6, this.head(t), { ...fam.trail, color, heavy, dir: i % 2 ? -1 : 1, element: this.weapon.element, width: fam.trail.width * (heavy ? 1.6 : 1) });
    const qm = q === 'perfect' ? 1.2 : q === 'torpe' ? 0.7 : 1;
    const marked = !heavy && has(t, 'marca');
    if (marked) clearStatus(t, 'marca');
    const reach = i === 0 && fam.firstBonus ? 1 + fam.firstBonus : 1;
    const luck = Math.random() < (this.gear.crit || 0);
    return this.hitEnemy(t, this.weapon.element || null, {
      power: (heavy ? fam.heavy : fam.light) * qm * reach, posture: heavy ? fam.postureH : fam.postureL, heavy: heavy && (fam.heavyShatter || true),
      pierceGuard: heavy && !!fam.guardBreak, crit: q === 'perfect' || marked || luck, stacks: heavy && fam.elementalHeavy ? 2 : (fam.stacksPerHit || 1), label: q === 'torpe' ? 'Torpe' : '',
    });
  }

  // ── Daño, postura, elementos ──
  hitEnemy(e, element, o = {}) {
    const G = this.G, S = G.state, p = S.player;
    if (e.hp <= 0) return { dmg: 0 };
    const el0 = o.flat ? element : (element || 'fisico');
    let base = (p.atk + (this.gear.atk || 0)) * (o.power || 1);
    if (o.code) base *= 1 + (this.oath.codeDmg || 0);
    if (o.crit) base *= 1.3;
    if (o.flat) base = o.flat;
    let mult = 1, tag = o.label || '', cls = '';
    const weak = el0 && e.def.weak.includes(el0), resist = el0 && e.def.resist.includes(el0);
    if (weak && !o.flat) { teach(this.G, 'elementos'); mult = 1.5 + (this.gear.weakBonus || 0); tag = tag || 'Debilidad'; cls = 'weak'; S.bestiary[e.id].weaknessKnown = true; this.log.weak++; }
    if (resist && !o.flat) { mult = 0.5; tag = 'Resiste'; cls = 'resist'; }
    if (has(e, 'quiebre')) { mult *= 1.5; tag = 'Remate'; cls = 'crit'; }
    if (has(e, 'ruptura')) mult *= 1.3;
    const sealHit = e.sealed && !o.code && !o.flat;
    if (sealHit) { mult *= this.sealMult(); tag = 'Sellado'; cls = 'resist'; }
    if (e.guarding && !o.pierceGuard) mult *= has(e, 'quiebre') ? 1 : (e.def.defensive ? 0.25 : 0.5);
    const def = o.pierce || has(e, 'ruptura') ? 0 : e.def.def * 0.6;
    let dmg = Math.max(1, Math.round(base * mult - (o.flat ? 0 : def)));
    if (this.boss && this.boss.modifyDamage) dmg = this.boss.modifyDamage(this, e, dmg, el0);
    if (e.def.dummy) e.hp = e.max; else e.hp = Math.max(0, e.hp - dmg);
    if (!e.enraged && e.hp > 0 && e.hp < e.max * TOUGH.furyAt && !e.def.dummy) { e.enraged = true; setTimeout(() => { this.popup(e.x, this.head(e) - 34, 'Furia', 'crit', 'golpea más fuerte'); G.audio.play('roar', { vol: 0.5 }); G.renderer.shake(3, 0.25); }, 250); }
    e.flash = 0.18;
    this.log.hits++;
    if (!o.silent) {
      G.audio.play(o.crit ? 'crit' : 'hit', { vol: 0.65 });
      if (e.hp > 0) G.audio.play('enemy_hurt', { vol: 0.3, delay: 0.05 });
    }
    G.renderer.shake(o.crit ? 5 : weak ? 4 : 2, 0.2);
    if (o.crit || weak) G.renderer.freeze(o.crit ? 0.08 : 0.05);
    this.vfx.impact(e.x, this.head(e), el0 && ELEMENTS[el0] ? ELEMENTS[el0].color : '#fff6d8', o.crit);
    G.particles.emit('spark', e.x, this.head(e), o.crit ? 18 : 9, { world: false });
    G.tweens.to(e, { ox: 6 }, 0.05).then(() => G.tweens.to(e, { ox: 0 }, 0.18, Ease.outCubic));
    this.popup(e.x + (Math.random() * 16 - 8), this.head(e) - 8, dmg, (o.crit ? 'crit ' : '') + cls, o.crit && !tag ? 'Crítico' : tag);
    // postura
    if (o.posture && e.hp > 0 && !has(e, 'quiebre')) {
      const pm = (e.guarding ? (e.def.defensive ? 1.5 : 1.2) : 1) * (o.heavy ? 1.2 : 1);
      e.posture -= o.posture * pm * (1 + (this.gear.postureBonus || 0)) * (e.sealed && !o.code ? 0.3 : 1);
      if (e.posture <= 0) this.breakPosture(e);
    }
    // elemento
    if (element && element !== 'fisico' && e.hp > 0 && !o.noElement) this.resolveElement(e, element, { heavy: o.heavy, stacks: o.stacks, detonate: o.detonate });
    else if (o.heavy && e.hp > 0) this.resolveElement(e, null, { heavy: true });
    if (e.hp <= 0) this.kill(e);
    this.refresh();
    if (this.boss && this.boss.onDamage) this.boss.onDamage(this, e);
    return { dmg, weakHit: weak && !o.flat };
  }
  breakPosture(e) {
    teach(this.G, 'postura');
    const G = this.G;
    e.posture = 0; e.guarding = false;
    addStatus(e, 'quiebre', 1, 1);
    this.log.breaks++;
    G.audio.play('crit', { vol: 0.8, rate: 0.7 }); G.renderer.flash('#f0d898', 0.15); G.renderer.freeze(0.12);
    this.vfx.shards(e.x, this.head(e), 16, '#f0d898', true);
    this.popup(e.x, this.head(e) - 28, 'Quiebre', 'crit', 'postura rota');
    this.gainCompas(1);
    if (e.intent && !e.def.boss) e.intent = { id: 'aturdido', name: 'Quebrado', kind: 'guard', skip: true };
  }
  resolveElement(e, element, ctx) {
    const G = this.G;
    const fx = applyElement(e, element, { ...ctx, allEnemies: this.alive() });
    for (const f of fx) {
      if (f.type === 'status') {
        const S = STATUSES[f.id];
        this.popup(e.x + 14, this.head(e) - 24, S.name + (f.n > 1 ? ' ×' + f.n : ''), 'status');
        if (f.id === 'congelado') { this.vfx.shards(e.x, this.head(e), 14, '#d8f5ff'); G.audio.play('crit', { vol: 0.4, rate: 1.4 }); }
      } else if (f.type === 'reaction') {
        this.log.reactionsEl++;
        const R = REACTIONS[f.id];
        this.reactTag(e.x, this.head(e) - 40, f.id);
        G.renderer.flash(R.color, 0.12); G.renderer.freeze(0.07);
        if (f.id === 'vapor') { this.vfx.explosion(e.x, this.head(e), '#ffd2a8', 34); G.audio.play('fire', { vol: 0.7, rate: 0.8 }); }
        if (f.id === 'fractura') { this.vfx.shards(e.x, this.head(e), 24, '#d8f5ff', true); G.audio.play('crit', { vol: 0.9, rate: 0.6 }); }
        if (f.id === 'combustion') { this.vfx.explosion(e.x, this.head(e), '#ffb36b', 46); G.audio.play('fire', { vol: 0.8 }); }
        if (f.id === 'choque') { this.vfx.shockwave(e.x, GROUND, '#bfe8ff', 80); }
        if (f.id === 'ejecucion') { this.vfx.flare(e.x, this.head(e), '#a585d6', 40); }
        if (f.id === 'miasma') { for (const o of this.alive()) if (o !== e) this.vfx.bolt(e.x, this.head(e), o.x, this.head(o), '#c4f06b'); }
        if (f.flat) this.hitEnemy(e, null, { flat: f.flat, silent: true, label: R.name, noElement: true });
        if (f.dmgMul && e.hp > 0) this.hitEnemy(e, null, { flat: Math.round((this.G.state.player.atk + (this.gear.atk || 0)) * (f.dmgMul - 1) + 4), silent: true, label: R.name, noElement: true });
        if (f.posture && e.hp > 0) { e.posture -= f.posture; if (e.posture <= 0 && !has(e, 'quiebre')) this.breakPosture(e); }
        if (f.chain) for (const o of f.chain) { if (o.hp <= 0) continue; this.vfx.bolt(e.x, this.head(e), o.x, this.head(o), '#f3e66b'); this.hitEnemy(o, null, { flat: f.flat || 6, silent: true, label: 'Descarga', noElement: true }); }
      }
    }
  }
  kill(e) {
    const G = this.G;
    G.audio.play('enemy_die', { vol: 0.6 });
    this.fx('fx.death', e.x, e.y - 4);
    G.particles.emit('null', e.x, e.y - 30, 30, { spread: 14, spreadY: 20, world: false });
    e.intent = null;
    G.state.bestiary[e.id].defeated++;
  }

  // ── técnicas ──
  techList() {
    const S = this.G.state;
    const out = S.techniques.filter(t => TECHNIQUES[t]).map(t => ({ id: t, def: { ...TECHNIQUES[t], id: t }, inscribed: S.inscribed.includes(t) }));
    for (const f of S.forged || []) out.push({ id: f.id, def: f, inscribed: true, forged: true });
    return out;
  }
  techCost(def) { return Math.max(1, (def.cost || 0) + (this.gear.focoCost || 0) + (def.potenciar ? 1 : 0)); }
  techMenu() {
    return new Promise((resolve) => {
      const S = this.G.state, p = S.player;
      const list = this.techList();
      if (!list.length) { this.desc('Aún no conoces ninguna técnica.'); setTimeout(() => resolve('back'), 900); return; }
      this.cmdEl.innerHTML = '<div class="title">Técnicas · Esc para volver</div>';
      const items = list.map(x => {
        const d = x.def, cost = this.techCost(d);
        const els = (d.elements || []).map(e => ELEMENTS[e]?.name).join('+');
        return { value: x.id, x, disabled: cost > p.foco, labelHtml: `${icon(x.forged ? 'cog' : (ELEMENTS[d.elements?.[0]]?.icon || 'spellbook'))}${esc(x.forged ? tierName(d) : d.name)} <span class="cost">${cost}</span>`, note: els };
      });
      const describe = (it) => {
        const x = it.x, d = x.def;
        const prog = S.techProgress[x.id] || 0;
        const B = BASES[d.base];
        const meta = `${B ? B.name : ''}${d.elements?.length ? ' · ' + d.elements.map(e => ELEMENTS[e].name).join(' + ') : ''} · ${d.hits > 1 ? d.hits + ' impactos · ' : ''}${d.targets === 'all' ? 'a todos' : d.targets === 'self' ? 'propia' : 'un objetivo'}`;
        const ins = x.forged ? `Forjada · ${d.uses || 0} usos${d.tier < 3 ? ` (evoluciona a ${d.tier === 1 ? 6 : 15})` : ' · forma final'}` : x.inscribed ? 'Inscrita' : `Escrita · ${prog}/${INSCRIBE_AT} para inscribir`;
        this.desc(`<b>${esc(x.forged ? tierName(d) : d.name)}</b> · <code>${esc(x.forged ? d.cls.toLowerCase() + '($i)' : d.sig)}</code> · ${esc(meta)}<br>${esc(d.desc || (x.forged ? 'Una ley escrita por ti.' : ''))} <i>${esc(ins)}</i>`);
      };
      const menu = new MenuList(this.G, items, {
        horizontal: true, list: 'cmdlist',
        onMove: describe,
        onCancel: () => { this.menu = null; resolve('back'); },
        onSelect: async (it) => { menu.active = false; this.menu = null; this.cmdEl.innerHTML = ''; resolve(await this.castTechnique(it.x)); },
      });
      this.cmdEl.appendChild(menu.el); this.menu = menu;
      describe(items[menu.sel]);
    });
  }

  async castTechnique(x) {
    const G = this.G, S = G.state, T = x.def;
    const corrupted = has(this.player, 'corrupcion');
    if (x.inscribed && !corrupted) {
      let target = 0;
      if (T.targets === 'one') { const t = await this.pickTarget(); if (t === null) return 'back'; target = this.alive().indexOf(t); }
      const ev = { type: 'tech', def: T, target: T.targets === 'all' ? 'all' : target, word: T.word ? 'inscripción' : null, shield: x.id === 'egida' ? 14 : null };
      return this.applyEvents([ev], { fromCode: !!x.forged });
    }
    // invocación escrita: hay que escribir la llamada a tiempo
    const limit = Math.max(8, 14 * this.timeMult());
    const call = x.forged ? `${T.cls.toLowerCase()}(0);` : T.example;
    const enemiesTxt = this.alive().map((e, i) => `${i} → ${esc(e.def.name)}`).join('<br>');
    this.pendingEvents = [];
    const res = await openGrimoire(G, {
      kicker: 'Invocación', title: T.name, combat: true, timeLimit: limit,
      prompt: `Escribe la invocación de <em>${esc(T.name)}</em>:<pre>${esc(x.forged ? T.cls.toLowerCase() + '($objetivo)' : T.sig)}</pre>${esc(T.desc || '')}<br><br>Objetivos:<br>${enemiesTxt}${corrupted ? '<br><br><span class="crimson">La Corrupción ha alterado tu memoria de la técnica. Corrige lo que veas.</span>' : ''}`,
      starter: corrupted ? corruptCode(call) : '', functions: combatApi(this), onBeforeRun: () => { this.pendingEvents = []; },
      check: () => this.pendingEvents.some(e => e.def && (e.def.id === T.id || e.def === T)) ? { ok: true, msg: 'La técnica responde.' } : { ok: false, msg: `No se ha invocado ${T.name}.` },
      hints: [`La firma es <code>${esc(T.sig || call)}</code>.`, `Por ejemplo: <code>${esc(call)}</code>`], successDelay: 350,
    });
    const events = res.ok ? this.pendingEvents.filter(e => e.def && (e.def.id === T.id || e.def === T)).slice(0, 1) : null;
    this.pendingEvents = [];
    if (!res.ok) {
      if (res.closed) return 'back';
      this.popup(this.player.x, this.player.y - 60, 'Fallida', 'miss');
      G.audio.blip('err'); await sleep(500);
      return {};
    }
    if (corrupted) { clearStatus(this.player, 'corrupcion'); this.popup(this.player.x, this.player.y - 70, 'Depurado', 'miss'); }
    if (res.time < limit * 0.5 && res.runs === 1 && !x.forged) {
      S.techProgress[x.id] = (S.techProgress[x.id] || 0) + 1; this.log.perfects++;
      this.gainCompas(1);
      if (S.techProgress[x.id] >= INSCRIBE_AT && !S.inscribed.includes(x.id)) {
        S.inscribed.push(x.id);
        G.ui.toast('Técnica inscrita', `${T.name} se lanza ahora sin escribirla`, { cyan: true, life: 4, icon: 'spellbook' });
      }
    }
    return this.applyEvents(events, { fromCode: true });
  }

  // ── Escribir: programa libre con la API del combate ──
  async writeCode() {
    const G = this.G, S = G.state, p = S.player;
    const api = combatApi(this);
    const alive = this.alive();
    const vars = {
      vida: p.hp, vidaMax: p.hpMax, foco: p.foco,
      enemigos: alive.map(e => ({ nombre: e.def.name, vida: e.hp, postura: Math.round(e.posture), estados: Object.keys(e.status), debilidad: this.knownWeak(e) })),
    };
    const names = Object.keys(api);
    const corrupted = has(this.player, 'corrupcion');
    const starter = `// Leyes: ${names.map(n => n + '()').join(', ')}\n// $enemigos[0]["vida"] · $vida · $foco\n${corrupted ? corruptCode('atacar(0);') : 'atacar(0);'}\n`;
    this.pendingEvents = [];
    const res = await openGrimoire(G, {
      kicker: 'Escribir', title: 'Reescribe el combate', combat: true,
      timeLimit: this.d.ai >= 2 ? Math.round(80 * this.timeMult()) : null,
      prompt: `Lo que escribas ocurrirá en este orden. Cada ley consume foco: si se acaba, el resto se pierde.<br><br>
        ${names.filter(n => n !== 'analizar').map(n => `<code>${esc(n)}()</code> ${esc(api[n].doc)}`).join(' · ')}<br><br>
        <code>analizar($i)</code> devuelve el registro de un enemigo (gratis). Puedes usar <code>if</code>, <code>foreach</code>… Foco disponible: <em>${p.foco}</em>.`,
      starter, vars, showVars: true, functions: api, runLabel: 'Ejecutar', onBeforeRun: () => { this.pendingEvents = []; },
      check: () => this.pendingEvents.length ? { ok: true, msg: `${this.pendingEvents.length} ley(es) en cola.` } : { ok: false, msg: 'El programa no invoca ninguna ley del combate.' },
      hints: ['Cada llamada es una instrucción: termina en <code>;</code>.', 'Puedes recorrer enemigos: <code>foreach ($enemigos as $i => $e) {\n  if ($e["vida"] < 20) atacar($i);\n}</code>'], successDelay: 400,
    });
    const events = res.ok ? this.pendingEvents.slice(0, 8) : null;
    this.pendingEvents = [];
    if (!res.ok) return 'back';
    this.log.code++;
    S.stats.codeRuns++;
    if (corrupted) clearStatus(this.player, 'corrupcion');
    return this.applyEvents(events, { fromCode: true });
  }

  async applyEvents(events, opts = {}) {
    const G = this.G, S = G.state, p = S.player;
    let weakHit = false;
    this.lastWasCode = !!opts.fromCode;
    const alive0 = this.alive();
    for (const ev of events) {
      if (this.won()) break;
      const cost = ev.type === 'heal' ? ev.cost : this.techCost(ev.def);
      if (cost > p.foco) { this.popup(this.player.x, this.player.y - 60, 'Sin foco', 'miss'); G.audio.play('ui_deny'); await sleep(500); break; }
      p.foco -= cost; this.refresh();
      if (ev.type === 'heal') {
        const n = Math.min(ev.amount, p.hpMax - p.hp);
        p.hp += n; G.audio.play('magic', { vol: 0.5 }); G.particles.emit('heal', this.player.x, this.player.y - 20, 18, { spread: 10, world: false });
        this.popup(this.player.x, this.player.y - 50, '+' + n, 'heal');
      } else if (ev.type === 'tech') {
        const r = await this.execTech(ev.def, ev, alive0, opts);
        if (r.weakHit) weakHit = true;
      }
      this.refresh();
      await sleep(240);
    }
    return { weakHit };
  }

  // Motor único de técnicas: base + elementos + impactos + objetivos (+ alImpactar si es forjada)
  async execTech(def, ev, alive0, opts) {
    const G = this.G, S = G.state;
    const B = BASES[def.base] || BASES.proyectil;
    const tb = def.forged ? tierBonus(def) : { power: 1, extraHit: 0, extraStacks: 0 };
    const name = def.forged ? tierName(def) : def.name;
    const color = def.elements?.length ? ELEMENTS[def.elements[0]].color : '#e8e0cc';
    let weakHit = false;
    // guardia: escudo propio
    if (B.guard || def.targets === 'self') {
      const amount = ev.shield ?? (8 + 5 * (def.elements?.length || 0)) * tb.power;
      this.player.shield = Math.max(this.player.shield, Math.round(amount));
      this.player.shieldEl = def.elements?.[0] || null;
      G.audio.play('magic', { vol: 0.5, rate: 0.8 });
      this.vfx.aura(() => ({ x: this.player.x, y: this.player.y - 24 }), def.elements?.length ? color : '#7fd6e8', 0.9);
      G.particles.emit('code', this.player.x, this.player.y - 24, 24, { spread: 12, world: false });
      this.popup(this.player.x, this.player.y - 56, (name || 'Égida') + ' ' + this.player.shield, 'miss');
      this.afterTechUse(def);
      return { weakHit };
    }
    let targets = ev.target === 'all' ? this.alive() : [alive0[ev.target] && alive0[ev.target].hp > 0 ? alive0[ev.target] : this.alive()[0]].filter(Boolean);
    if (!targets.length) return { weakHit };
    if (def.forged || def.hits > 1 || def.elements?.length > 1) await this.cutin(name, def.forged ? `class ${def.cls} extends Tecnica` : '', def.elements?.[0] === 'fuego' ? 'fire' : def.elements?.[0] === 'hielo' ? 'ice' : def.elements?.[0] === 'rayo' ? 'bolt' : def.elements?.[0] === 'sombra' ? 'shadow' : '');
    const hits = (def.hits || 1) + tb.extraHit;
    // las técnicas cuestan foco: pegan más que un golpe de la cadena
    let power = B.power * tb.power * 1.8;
    if (def.word) power *= Math.min(12, Math.max(1, (ev.word || '').length)) / 4;
    const melee = !B.ranged;
    if (melee) await this.lunge(targets[0]);
    else { this.player.anim.set('hero.attack', { restart: true, onEnd: () => this.player.anim.set('hero.idle') }); await sleep(120); }
    for (let h = 1; h <= hits; h++) {
      targets = targets.filter(t => t.hp > 0);
      if (!targets.length) break;
      for (const t of targets) {
        // la ley del jugador decide qué hace cada impacto
        let resp = 'aplicar';
        if (def.custom) {
          const v = evalOnImpact(def, { nombre: t.def.name, vida: t.hp, vidaMax: t.max, postura: Math.round(t.posture), estados: Object.keys(t.status), debilidades: this.knows(t) ? t.def.weak : [] }, h);
          if (v.error) { this.popup(this.player.x, this.player.y - 70, 'Error en alImpactar', 'miss'); resp = 'nada'; } else resp = v.value;
          if (h === 1 || resp !== 'aplicar') this.popup(t.x - 20, this.head(t) - 44, `→ ${resp}`, 'status');
        }
        const sfx = def.elements?.includes('fuego') ? 'fire' : melee ? 'slash' : 'spell';
        G.audio.play(sfx, { vol: 0.55, rate: 1 + h * 0.06 });
        if (melee) this.vfx.slash(t.x - 4, this.head(t), { color, width: B.heavy ? 6 : 3, arc: B.heavy ? 1.4 : 1, heavy: B.heavy, dir: h % 2 ? 1 : -1, element: def.elements?.[0] });
        else await this.vfx.projectile(this.player.x + 14, this.player.y - 30, t.x, this.head(t), color, null, 0.26);
        const els = resp === 'nada' ? [] : (def.elements || []);
        const r = this.hitEnemy(t, els[0] || null, { power, posture: B.posture, heavy: B.heavy, pierce: B.pierce, code: opts.fromCode, stacks: (resp === 'potenciar' ? 2 : 1) + tb.extraStacks, detonate: resp === 'detonar' });
        for (const e2 of els.slice(1)) if (t.hp > 0) this.resolveElement(t, e2, { heavy: B.heavy, stacks: (resp === 'potenciar' ? 2 : 1) + tb.extraStacks, detonate: resp === 'detonar' });
        if (r.weakHit) weakHit = true;
        if (def.status && t.hp > 0) { addStatus(t, def.status, 1); this.popup(t.x, this.head(t) - 30, STATUSES[def.status].name, 'status'); }
        if (def.reveal) { S.bestiary[t.id].weaknessKnown = true; addStatus(t, 'revelacion', 1); this.foresee = 2; G.audio.play('gem', { vol: 0.5 }); }
        await sleep(110);
      }
      await sleep(hits > 1 ? 120 : 60);
    }
    if (melee) await this.returnHome(); else this.player.anim.set('hero.idle');
    this.afterTechUse(def);
    return { weakHit };
  }
  afterTechUse(def) {
    if (!def.forged) return;
    const S = this.G.state;
    const real = (S.forged || []).find(f => f.id === def.id) || def;
    const up = registerUse(real);
    if (up) this.evolved = real;
  }

  async analyze() {
    const G = this.G, S = G.state;
    const t = await this.pickTarget(); if (t === null) return 'back';
    S.bestiary[t.id].weaknessKnown = true;
    addStatus(t, 'revelacion', 1);
    G.audio.play('ui_open', { vol: 0.5 });
    const d = t.def;
    const arr = (a) => a.length ? `[${a.map(x => `<span class="s">"${x}"</span>`).join(', ')}]` : '[]';
    const kinds = [...new Set(d.moves.filter(m => m.w).map(m => m.kind))].map(k => KIND_LABEL[k]?.[0]).filter(Boolean);
    const panel = G.ui.add(el('div', 'analysis np-iron', `<span class="c">// print_r($enemigo)</span><br>[<br>
      &nbsp;&nbsp;<span class="k">"nombre"</span> => <span class="s">"${esc(d.name)}"</span>,<br>
      &nbsp;&nbsp;<span class="k">"rol"</span> => <span class="s">"${esc(d.role || '')}"</span>,<br>
      &nbsp;&nbsp;<span class="k">"vida"</span> => <span class="n">${t.hp}</span>,<br>
      &nbsp;&nbsp;<span class="k">"postura"</span> => <span class="n">${Math.round(t.posture)}</span>,<br>
      &nbsp;&nbsp;<span class="k">"debil"</span> => ${arr(d.weak)},<br>
      &nbsp;&nbsp;<span class="k">"resiste"</span> => ${arr(d.resist)},<br>
      &nbsp;&nbsp;<span class="k">"patron"</span> => ${arr(kinds)}<br>]
      <div class="lore">${esc(d.lore)}</div>`));
    this.refresh();
    await this.waitConfirm(6);
    panel.remove();
    if (this.oath.freeAnalyze || this.relic.freeAnalyze) return 'back';
    return {};
  }
  waitConfirm(maxT = 99) {
    return new Promise(res => { let done = false; this.waitingConfirm = () => { if (done) return; done = true; this.waitingConfirm = null; res(); }; setTimeout(() => { if (!done) { done = true; this.waitingConfirm = null; res(); } }, maxT * 1000); });
  }

  async guard() {
    const G = this.G, p = G.state.player;
    this.player.guard = true;
    p.foco = Math.min(p.focoMax, p.foco + 4);
    G.audio.play('unsheathe', { vol: 0.5 });
    this.player.anim.set('hero.crouch', { restart: true });
    this.vfx.aura(() => ({ x: this.player.x, y: this.player.y - 24 }), '#f0d898', 0.8);
    this.popup(this.player.x, this.player.y - 56, 'Guardia', 'miss', '+4 foco');
    this.refresh();
    await sleep(500);
    return {};
  }

  itemMenu() {
    return new Promise((resolve) => {
      const S = this.G.state;
      const list = Object.entries(S.inventory).filter(([k, n]) => n > 0 && ITEMS[k]?.kind === 'use');
      this.cmdEl.innerHTML = '<div class="title">Objetos · Esc para volver</div>';
      const menu = new MenuList(this.G, list.map(([k, n]) => ({ value: k, labelHtml: `${icon(ITEMS[k].heal ? 'potion' : 'vial')}${esc(ITEMS[k].name)} ×${n}` })), {
        horizontal: true, list: 'cmdlist',
        onMove: (it) => this.desc(esc(ITEMS[it.value].desc)),
        onCancel: () => { this.menu = null; resolve('back'); },
        onSelect: async (it) => {
          menu.active = false; this.menu = null; this.cmdEl.innerHTML = '';
          const I = ITEMS[it.value], p = S.player;
          S.inventory[it.value]--;
          this.G.audio.play('item', { vol: 0.6 });
          if (I.heal) { const n = Math.min(I.heal, p.hpMax - p.hp); p.hp += n; this.popup(this.player.x, this.player.y - 50, '+' + n, 'heal'); this.G.particles.emit('heal', this.player.x, this.player.y - 20, 18, { spread: 10, world: false }); }
          if (I.foco) { p.foco = Math.min(p.focoMax, p.foco + I.foco); this.popup(this.player.x, this.player.y - 50, '+' + I.foco + ' foco', 'miss'); }
          if (I.cure) { for (const s of ['quemadura', 'toxina', 'corrupcion']) clearStatus(this.player, s); }
          this.refresh(); await sleep(500); resolve({});
        },
      });
      this.cmdEl.appendChild(menu.el); this.menu = menu;
      if (list[0]) this.desc(esc(ITEMS[list[0][0]].desc));
    });
  }

  async flee() {
    if (Math.random() < 0.65 || this.enemies.every(e => e.def.dummy)) {
      this.fled = true;
      this.G.audio.play('cloth', { vol: 0.6 });
      await this.banner('Huida', '', '');
      this.cleanup();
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
    G.audio.play('unsheathe', { vol: 0.8 });
    await this.cutin('Sentencia', 'ejecutar($todo);');
    G.renderer.flash('#f3d58e', 0.3);
    for (const e of this.alive()) {
      this.fx('fx.lightning', e.x, e.y + 4);
      this.vfx.shockwave(e.x, GROUND, '#f3d58e', 70);
      G.audio.play('crit', { vol: 0.8 });
      this.hitEnemy(e, null, { flat: Math.round((S.player.atk + (this.gear.atk || 0)) * 2.6 + 10), posture: 30, pierceGuard: true, label: 'Sentencia' });
      await sleep(200);
    }
    return {};
  }

  gainCompas(n) { const was = this.compas; this.compas = Math.min(5, this.compas + n); if (this.compas >= 5 && was < 5) this.G.audio.play('gem', { vol: 0.5 }); this.refresh(); }

  // ───────────── turno enemigo ─────────────
  async enemyPhase() {
    for (const e of [...this.alive()]) {
      if (this.lost() || this.won()) break;
      if (e.hp <= 0) continue;
      await sleep(220);
      // estados al inicio de su turno
      const skip = skipsTurn(e);
      const wasBroken = has(e, 'quiebre');
      e.guarding = false;
      const dots = tickStatuses(e);
      for (const d of dots) { if (e.hp <= 0) break; this.hitEnemy(e, null, { flat: d.dmg, silent: true, label: STATUSES[d.id].name, noElement: true }); await sleep(260); }
      if (wasBroken && !has(e, 'quiebre')) e.posture = e.postureMax;
      if (e.hp <= 0) continue;
      if (skip) { this.popup(e.x, this.head(e) - 30, wasBroken ? 'Recupera la postura' : 'Pierde el turno', 'miss'); this.refresh(); await sleep(500); continue; }
      const m = e.intent;
      if (!m || m.skip) continue;
      this.desc(`<b>${esc(e.def.name)}</b> · ${esc(m.name)}`);
      if (m.kind === 'charge') {
        this.popup(e.x, this.head(e) - 30, m.name, 'miss');
        this.G.audio.play('roar', { vol: 0.5, rate: 0.8 });
        this.vfx.aura(() => ({ x: e.x, y: this.head(e) }), '#e0675a', 0.9);
        await sleep(700);
      } else if (m.kind === 'guard') {
        e.guarding = true; e.posture = Math.min(e.postureMax, e.posture + e.postureMax * 0.35);
        this.G.audio.play('unsheathe', { vol: 0.4, rate: 0.7 });
        this.vfx.aura(() => ({ x: e.x, y: this.head(e) }), '#f0d898', 0.9);
        this.popup(e.x, this.head(e) - 30, 'Guardia', 'miss', 'recupera postura');
        await sleep(600);
      } else if (m.kind === 'summon') {
        const id = m.summon || 'espectroMenor';
        const free = [300, 470, 330, 450].find(x => !this.alive().some(o => Math.abs(o.x - x) < 40));
        if (free && this.alive().length < 3) {
          const ne = this.spawn(id, free);
          ne.alpha = 0; this.G.tweens.to(ne, { alpha: 1 }, 0.5);
          this.vfx.flare(free, this.head(ne), '#8f6bb8', 40);
          this.G.audio.play('shade', { vol: 0.6 });
          this.popup(free, this.head(ne) - 30, 'Invocado', 'miss');
          ne.intent = null;
        }
        await sleep(600);
      } else if (m.kind === 'double') {
        await this.enemyAttack(e, { ...m, kind: 'normal' });
        if (!this.lost()) { await sleep(120); await this.enemyAttack(e, { ...m, kind: 'normal', name: m.name + ' (2)' }); }
      } else {
        await this.enemyAttack(e, m);
      }
      this.desc('');
      this.refresh();
    }
    this.player.shield = 0; this.player.shieldEl = null;
    this.foresee = Math.max(0, (this.foresee || 0) - 1);
    this.refresh();
  }

  async enemyAttack(e, m) {
    let outcome = 'hit';
    if (m.kind === 'reaction' || (m.kind === 'corrupt' && this.knownConcepts().length)) {
      this.windup(e, true);
      outcome = await this.reactionWindow(e, m);
    } else {
      outcome = await this.defend(e, m);
    }
    await this.strike(e, m, outcome);
  }

  // Defensa activa: Espacio esquiva, F para. letal → solo esquiva; barrido → solo para.
  async defend(e, m) {
    this.windup(e);
    const kind = m.kind === 'corrupt' ? 'normal' : m.kind;
    const dur = 0.62 * this.timeMult() * (kind === 'letal' ? 0.9 : 1);
    const D = this.kh('dodge'), P = this.kh('parry');
    const lbl = kind === 'letal' ? `<span class="warn">${D} esquivar</span><span class="no">parar no sirve</span>`
      : kind === 'barrido' ? `<span class="no">esquivar no sirve</span><span class="warn b">${P} parar</span>`
      : `<span>${D} esquivar</span><span>${P} parar</span>`;
    const r = await this.cue(this.player.x, this.player.y - 26, dur, this.cueKeys({ dodge: 'dodge', parry: 'parry' }), kind === 'letal' ? 'letal' : kind === 'barrido' ? 'barrido' : '', lbl, 0.35 + Math.random() * 0.55, 0.3);
    if (!r) return 'hit';
    if (r.v === 'dodge') {
      if (kind === 'barrido') return 'wrongdodge';
      return r.k >= 0.72 ? 'perfect' : 'dodge';
    }
    if (kind === 'letal') return 'wrongparry';
    if (r.k >= 0.84) return 'pparry';
    if (r.k >= 0.6) return 'parry';
    return 'hit';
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
    const counter = async (power, label) => {
      if (e.hp <= 0) return;
      this.player.anim.set('hero.attack', { restart: true, onEnd: () => this.player.anim.set('hero.idle') });
      G.audio.play('slash', { vol: 0.7 });
      this.vfx.slash(e.x - 10, this.head(e), { color: '#fff3cf', width: 3 });
      await sleep(110);
      this.hitEnemy(e, this.weapon.element || null, { power, posture: 10, label });
    };
    if (outcome === 'dodge' || outcome === 'perfect') {
      this.log.dodges++;
      G.audio.play('cloth', { vol: 0.6 });
      this.vfx.afterimage((c, x, y) => this.player.anim.draw(c, x, y, { alpha: 0.5, tint: '#a585d6' }), this.player.x, this.player.y);
      G.tweens.to(this.player, { ox: -26 }, 0.12, Ease.outCubic).then(() => G.tweens.to(this.player, { ox: 0 }, 0.3, Ease.outCubic));
      this.popup(this.player.x, this.player.y - 56, outcome === 'perfect' ? 'Esquiva perfecta' : 'Esquiva', 'miss');
      if (outcome === 'perfect') {
        this.log.perfects++; S.stats.perfects++;
        this.gainCompas(1);
        if (this.seal.perfectFoco) p.foco = Math.min(p.focoMax, p.foco + this.seal.perfectFoco);
        G.renderer.flash('#7fd6e8', 0.1);
        await sleep(160);
        await counter(0.6, 'Contraataque');
      }
    } else if (outcome === 'parry' || outcome === 'pparry') {
      if (this.gear.riposte && e.hp > 0) setTimeout(() => { if (e.hp > 0) { this.hitEnemy(e, null, { flat: this.gear.riposte, label: 'Contraataque' }); this.refresh(); } }, 220);
      this.log.parries++;
      const perfect = outcome === 'pparry';
      G.audio.play('crit', { vol: 0.8, rate: perfect ? 1.2 : 1 });
      this.vfx.parryRing(this.player.x + 12, this.player.y - 28);
      G.renderer.freeze(perfect ? 0.12 : 0.06);
      this.popup(this.player.x, this.player.y - 56, perfect ? 'Parada perfecta' : 'Parada', 'miss');
      if (!perfect) this.takeHit(e, m, Math.round((m.dmg || e.def.atk) * this.dmgScale * (e.enraged ? TOUGH.fury : 1) * 0.3), false);
      const big = e.def.boss || e.def.miniboss;
      e.posture -= e.postureMax * (perfect ? (big ? 0.24 : 0.4) : (big ? 0.08 : 0.15));
      if (e.posture <= 0 && !has(e, 'quiebre') && e.hp > 0) this.breakPosture(e);
      if (perfect) { this.log.perfects++; S.stats.perfects++; this.gainCompas(1); if (this.seal.perfectFoco) p.foco = Math.min(p.focoMax, p.foco + this.seal.perfectFoco); await sleep(140); await counter(0.9, 'Contragolpe'); }
    } else {
      if (outcome === 'wrongparry') this.popup(this.player.x + 10, this.player.y - 76, 'Imparable', 'miss', 'esquívalo');
      if (outcome === 'wrongdodge') this.popup(this.player.x + 10, this.player.y - 76, 'Barrido', 'miss', 'páralo');
      let dmg = Math.round((m.dmg || e.def.atk) * this.dmgScale * (e.enraged ? TOUGH.fury : 1) * this.d.damage * (outcome === 'fail' ? 1 + 0.15 * this.d.penalty : 1));
      this.takeHit(e, m, dmg, true);
      if (this.player.guard && this.oath.guardCounter && e.hp > 0) { await sleep(200); this.hitEnemy(e, null, { flat: Math.round((m.dmg || 10) * this.oath.guardCounter), label: 'Represalia' }); }
    }
    this.refresh();
    await G.tweens.to(e, { ox: 0 }, 0.35, Ease.outCubic);
    if (this.boss && this.boss.afterEnemyAttack) await this.boss.afterEnemyAttack(this, e, m, outcome === 'pparry' ? 'perfect' : outcome === 'parry' ? 'dodge' : outcome);
  }
  takeHit(e, m, dmg, full) {
    const G = this.G, S = G.state, p = S.player;
    const el = m && (m.el || (m.kind === 'corrupt' ? 'null' : null));
    if (el && this.gear.resist[el]) dmg = Math.round(dmg * this.gear.resist[el]);
    dmg = Math.max(1, dmg - Math.round((p.def + (this.seal.def || 0) + (this.oath.def || 0)) * 0.5));
    if (this.player.guard) dmg = Math.ceil(dmg / 2);
    if (this.player.shield) {
      const ab = Math.min(this.player.shield, dmg); this.player.shield -= ab; dmg -= ab;
      if (ab) this.popup(this.player.x - 14, this.player.y - 66, '-' + ab, 'miss', 'Égida');
      if (ab && this.player.shieldEl && e.hp > 0) this.resolveElement(e, this.player.shieldEl, {});
    }
    p.hp = Math.max(0, p.hp - dmg);
    if (p.hp <= 0 && this.cfg.lastStand && this.cfg.lastStand(this)) p.hp = 1;
    this.player.flash = 0.2;
    this.player.anim.set('hero.hurt', { restart: true, onEnd: () => this.player.anim.set('hero.idle') });
    G.audio.play('hit', { vol: 0.8, rate: 0.8 });
    G.renderer.shake(dmg > 15 ? 6 : 4, 0.25);
    G.renderer.flash('#c0463f', 0.12);
    G.particles.emit('blood', this.player.x, this.player.y - 24, 10, { world: false });
    if (dmg) this.popup(this.player.x, this.player.y - 50, dmg, 'player');
    if (full && m.el && m.el !== 'fisico' && ELEMENTS[m.el]?.status && Math.random() < 0.5) {
      const s = ELEMENTS[m.el].status;
      if (['quemadura', 'toxina', 'escarcha'].includes(s)) { addStatus(this.player, s, 1, 2); this.popup(this.player.x + 18, this.player.y - 70, STATUSES[s].name, 'status'); }
    }
    if (full && m.kind === 'corrupt') { addStatus(this.player, 'corrupcion', 1, 2); this.popup(this.player.x + 18, this.player.y - 70, 'Corrupción', 'miss'); G.particles.emit('null', this.player.x, this.player.y - 30, 30, { spread: 14, world: false }); }
  }

  // teclas reales de una acción (las que haya en Ajustes → Controles)
  kh(action) { return keysHtml(this.G.input.binds, action); }
  cueKeys(map) { const out = {}; for (const [action, v] of Object.entries(map)) for (const c of this.G.input.codes(action)) out[c] = v; return out; }

  sealMult() { return this.d.time >= 1.6 ? 0.4 : 0.25; }
  // Rompe el sello: los comunes comparten uno; élites y jefes, cada uno el suyo (y se vuelven a sellar)
  unseal(target, why) {
    const group = target.sealKind === 'comun' ? this.alive().filter(x => x.sealKind === 'comun') : [target];
    for (const e of group) {
      if (!e.sealed) continue;
      e.sealed = false;
      if (SEAL_RESEAL[e.sealKind]) e.resealIn = SEAL_RESEAL[e.sealKind];
      this.popup(e.x, this.head(e) - 24, 'Sello roto', 'crit', why || '');
      this.G.particles.emit('code', e.x, this.head(e), 26, { spread: 16, world: false });
    }
    this.G.audio.play('crit', { vol: 0.6, rate: 1.2 });
    this.refresh();
  }
  async resealTick() {
    for (const e of this.alive()) {
      if (e.sealed || !e.resealIn) continue;
      if (--e.resealIn <= 0) { e.sealed = true; e.resealIn = 0; this.popup(e.x, this.head(e) - 24, 'Se vuelve a sellar', 'miss'); this.G.audio.play('shade', { vol: 0.4 }); await sleep(350); }
    }
    this.refresh();
  }
  // Descifrar: un reto de PHP de la zona (con más peso lo que peor dominas). Resuelto, el sello cae.
  async decode() {
    const G = this.G, S = G.state;
    const sealed = this.alive().filter(e => e.sealed);
    if (!sealed.length) return 'back';
    let target = sealed[0];
    if (sealed.some(e => e.sealKind !== 'comun') && sealed.length > 1) { const t = await this.pickTarget(); if (t === null) return 'back'; if (!t.sealed) return 'back'; target = t; }
    teach(G, 'sello');
    const known = this.knownConcepts();
    const zone = (this.cfg.concepts || []).filter(c => GENERATORS[c] && S.codex.includes(c));
    const concept = pickConcept(S, zone.length && Math.random() < 0.6 ? zone : known) || 'echo';
    const flavor = `<b>El Sello de ${esc(target.def.name)}</b> está escrito en la Lengua. Descífralo:`;
    const ch = makeChallenge(concept, Math.random, { flavor });
    const limit = Math.max(14, Math.round((ch.expectedTime || 15) * 2.2 * this.timeMult()));
    G.audio.muffle(true);
    const res = await openGrimoire(G, {
      kicker: 'Descifrar', title: ch.title, combat: true, timeLimit: limit, prompt: ch.prompt,
      starter: ch.starter, vars: ch.vars, showVars: ch.showVars, check: ch.check, hints: ch.hints, allowClose: true, successDelay: 250, functions: ch.functions,
    });
    G.audio.muffle(false);
    if (res.closed) return 'back';
    record(S, ch.concepts, { ok: res.ok, time: res.time, hintsUsed: res.hintsUsed, errorCode: res.result?.error?.code, expectedTime: ch.expectedTime });
    S.stats.codeRuns += res.runs || 0;
    if (!res.ok) { this.popup(target.x, this.head(target) - 24, 'El sello resiste', 'miss'); G.audio.play('ui_deny', { vol: 0.5 }); S.stats.codeErrors++; return {}; }
    S.stats.challenges++; this.log.code++;
    this.unseal(target);
    const clean = res.time < limit * 0.45 && !res.hintsUsed && (res.runs || 1) <= 1;
    if (clean) this.gainCompas(1);
    return { clean };
  }

  knownConcepts() { return this.G.state.codex.filter(c => GENERATORS[c]); }
  timeMult() { return this.d.time * (1 + (this.oath.time || 0) + (this.gear.time || 0) + (this.G.state.run?.time || 0)); }

  async reactionWindow(e, m) {
    const G = this.G, S = G.state;
    const known = this.knownConcepts();
    const flavor = `<b>${esc(e.def.name)}</b> prepara <em>${esc(m.name)}</em>.`;
    let ch;
    if (this.boss && this.boss.challenge) ch = this.boss.challenge(this, e, m, flavor);
    if (!ch && this.cfg.challenge) ch = this.cfg.challenge(this, e, m, flavor);
    if (!ch && this.cfg.borrowChallenge && BOSSES[e.id]?.challenge) ch = BOSSES[e.id].challenge(this, e, m, flavor);
    if (!ch) {
      // en las mazmorras, dos de cada tres ventanas usan los conceptos de la zona
      const zone = (this.cfg.concepts || []).filter(c => GENERATORS[c]);
      const pool = zone.length && Math.random() < 0.67 ? zone : known;
      const concept = pickConcept(S, pool) || 'echo';
      ch = makeChallenge(concept, Math.random, { flavor });
    }
    if (has(this.player, 'corrupcion') && ch.starter) ch.starter = corruptCode(ch.starter);
    // escribir desde cero lleva más tiempo que rellenar un hueco
    const shortTpl = (ch.starter || '').includes('█') && (ch.starter || '').split('\n').filter(l => l.trim()).length <= 3;
    const scratchMul = G.settings.fromScratch !== false && shortTpl ? 1.25 : 1;
    const limit = Math.max(8, Math.round((ch.expectedTime || 15) * 1.6 * this.timeMult() * scratchMul));
    G.audio.muffle(true);
    this.log.reactions++;
    this.hideIntents = true; this.drawIntents();
    teach(G, 'codigo');
    await this.banner('Ventana de reacción', m.name, 'cyan');
    const hintCost = Math.ceil(2 * (this.oath.hintCost ?? 1));
    const res = await openGrimoire(G, {
      kicker: 'Reacción', title: ch.title, combat: true, timeLimit: limit, prompt: ch.prompt,
      starter: ch.starter, vars: ch.vars, showVars: ch.showVars, check: ch.check, hints: ch.hints, allowClose: false, successDelay: 250, functions: ch.functions,
      onHint: () => { const p = S.player; if (this.d.hints >= 2 || this.relic.hintFree) return true; if (p.foco < hintCost) { G.audio.play('ui_deny'); return false; } p.foco -= hintCost; this.refresh(); return true; },
    });
    G.audio.muffle(false);
    this.hideIntents = false;
    const errorCode = res.result?.error?.code;
    record(S, ch.concepts, { ok: res.ok, time: res.time, hintsUsed: res.hintsUsed, errorCode, expectedTime: ch.expectedTime });
    S.stats.challenges++;
    if (this.cfg.onReaction) this.cfg.onReaction(ch, res);
    this.lastReactionOk = !!res.ok;
    if (res.ok && e && e.sealed) this.unseal(e, 'Tu código lo ha agrietado');
    if (this.cfg.spiral && S.run) S.run.stats.code++;
    if (res.ok && this.cfg.onCodeOk) await this.cfg.onCodeOk(this, e);
    if (res.ok && this.gear.codeHeal) { const h = Math.ceil(S.player.hpMax * this.gear.codeHeal); S.player.hp = Math.min(S.player.hpMax, S.player.hp + h); this.popup(this.player.x, this.player.y - 60, '+' + h, 'heal'); }
    if (res.ok && this.gear.codeStrike && e && e.hp > 0) this.hitEnemy(e, null, { flat: this.gear.codeStrike, label: 'Código' });
    if (res.ok) {
      this.log.reactionsOk++;
      return res.time < limit * 0.45 && res.runs <= 1 ? 'perfect' : 'dodge';
    }
    S.stats.codeErrors++;
    return res.timeout ? 'fail' : 'hit';
  }

  async lunge(target) {
    const G = this.G;
    this.player.anim.set('hero.run');
    const to = target ? Math.max(40, target.x - this.player.x - (target.def.boss ? 130 : 58 * (target.def.battleScale || 1))) : 150;
    await G.tweens.to(this.player, { ox: to }, 0.2, Ease.inQuad);
    this.player.anim.set('hero.attack', { restart: true });
    await sleep(90);
  }
  async returnHome() {
    await sleep(120);
    this.player.anim.set('hero.run');
    await this.G.tweens.to(this.player, { ox: 0 }, 0.26, Ease.outCubic);
    this.player.anim.set('hero.idle');
  }
  fx(key, x, y) { (this.fxList = this.fxList || []).push({ anim: new Anim(key, { restart: true }), x, y }); }
  knownWeak(e) { return this.knows(e) ? (e.def.weak.join(', ') || 'ninguna') : '?'; }

  // ───────────── final ─────────────
  cleanup() {
    this.menu = null; this.keyHandler = null;
    for (const x of this.intentEls) x.remove();
    this.intentEls = [];
    this.plateHost.innerHTML = '';
  }
  async win() {
    const G = this.G, S = G.state;
    this.menu = null;
    for (const x of this.intentEls) x.remove(); this.intentEls = [];
    await sleep(600);
    if (this.boss && this.boss.outro) await this.boss.outro(this);
    S.stats.wins++;
    let ecos = 0, xp = 0;
    for (const e of this.enemies) { ecos += e.def.ecos; xp += e.def.xp; }
    const bonus = 1 + this.log.perfects * 0.05;
    const rm = this.cfg.rewardMul ? this.cfg.rewardMul(this) : { ecos: 1, xp: 1 }, rs = this.cfg.scale?.reward || 1;
    ecos = Math.round(ecos * bonus * rs * rm.ecos * (1 + (this.gear.ecosBonus || 0))); xp = Math.round(xp * rs * rm.xp * (1 + (this.gear.xpBonus || 0)));
    if (this.gear.winHeal) S.player.hp = Math.min(S.player.hpMax, S.player.hp + Math.ceil(S.player.hpMax * this.gear.winHeal));
    if (S.run) S.run.stats.ecos += ecos;
    G.game.gainEcos(ecos);
    const ups = G.game.gainXp(xp);
    S.history.unshift({ when: Date.now(), enemies: this.cfg.enemies, result: 'win', rounds: this.round, perfects: this.log.perfects, reactions: `${this.log.reactionsOk}/${this.log.reactions}` });
    S.history = S.history.slice(0, 30);
    G.audio.music(null, { fade: 0.5 });
    G.audio.play('gem', { vol: 0.7 });
    if (this.evolved) {
      const f = this.evolved;
      await this.cutin(tierName(f), f.tier >= 3 ? 'forma final' : 'la ley evoluciona', 'shadow');
      G.ui.toast('Técnica evolucionada', `${tierName(f)}: ${f.tier >= 3 ? '+1 carga elemental por impacto' : '+20% de poder y un impacto más'}`, { cyan: true, life: 5, icon: 'cog' });
    }
    const rank = this.rank();
    const r = G.ui.add(el('div', 'result', `<div class="panel np-stone">
      <h1>Victoria</h1><div class="sub">${esc(rank.text)}</div><div class="rank">${rank.r}</div>
      <div class="rows">
        ${icon('ecos')}<span>Ecos</span><b>+${ecos}</b>
        ${icon('sparkles')}<span>Experiencia</span><b>+${xp}</b>
        ${icon('target')}<span>Ejecuciones perfectas</span><b>${this.log.perfects}</b>
        ${icon('shield')}<span>Paradas · esquivas</span><b>${this.log.parries} · ${this.log.dodges}</b>
        ${icon('flame')}<span>Reacciones elementales</span><b>${this.log.reactionsEl}</b>
        ${icon('spellbook')}<span>Ventanas de código superadas</span><b>${this.log.reactionsOk}/${this.log.reactions}</b>
      </div>
      ${ups.length ? `<div class="lvl">Nivel ${ups[ups.length - 1]} · Vida, foco y fuerza aumentan</div>` : ''}
      <div class="hint">Pulsa <span class="np-key">Enter</span> para continuar</div></div>`));
    await this.waitConfirm(60);
    r.remove();
    this.cleanup();
    const after = this.cfg.onWin ? this.cfg.onWin(this) : null;
    if (after && after.then) await after;
    G.game.afterBattle(this.cfg, 'win');
  }
  rank() {
    const score = this.log.perfects * 2 + this.log.reactionsOk * 2 + this.log.weak + this.log.reactionsEl + this.log.finishers * 2 + this.log.breaks - (this.round - 1);
    if (score >= 12) return { r: 'S', text: 'El Códice se inclina ante ti.' };
    if (score >= 7) return { r: 'A', text: 'Limpio. Preciso.' };
    if (score >= 3) return { r: 'B', text: 'Sobrevives. Es un comienzo.' };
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
    if (this.cfg.onLose) { const r = this.cfg.onLose(this); if (r && r.then) await r; }
    const tips = this.defeatTips();
    const r = G.ui.add(el('div', 'result', `<div class="panel np-stone">
      <h1 class="lose">Borrado</h1><div class="sub">Tu valor ha dejado de existir… por ahora.</div>
      <div class="tips">${tips}</div>
      <div class="hint">${this.cfg.loseText || 'Despertarás junto al último farol. Tus ecos se quedan aquí: vuelve a por ellos.'} · <span class="np-key">Enter</span></div></div>`));
    await this.waitConfirm(60);
    r.remove();
    this.cleanup();
    G.game.afterBattle(this.cfg, 'lose');
  }
  defeatTips() {
    if (this.enemies.some(e => e.sealed)) return 'El enemigo seguía sellado. Usa <b>Descifrar</b> antes de atacar: con el sello roto, tu arma hace cuatro veces más daño.';
    if (this.log.reactions && this.log.reactionsOk < this.log.reactions) return 'Las ventanas de código te superaron. Practicar los conceptos del Códice hace que se resuelvan más rápido; en Ajustes puedes cambiar de Senda para tener más tiempo.';
    if (!this.log.parries && !this.log.dodges) return `Defiéndete: ${this.kh('dodge')} esquiva y ${this.kh('parry')} para justo cuando el rombo se cierra. Rojo: solo esquivar. Azul: solo parar.`;
    if (!this.log.weak) return 'Usa Analizar: cada criatura tiene una debilidad. Golpearla abre una Brecha y te da otro turno.';
    return `Rompe su postura con golpes pesados (${this.kh('heavy')}) y paradas perfectas: un enemigo quebrado pierde el turno.`;
  }

  // ───────────── frame ─────────────
  update(dt) {
    const G = this.G, inp = G.input;
    this.t += dt;
    this.player.anim.update(dt);
    for (const e of this.enemies) { e.anim.update(dt); if (e.flash > 0) e.flash -= dt; }
    if (this.player.flash > 0) this.player.flash -= dt;
    this.vfx.update(dt);
    if (this.fxList) for (let i = this.fxList.length - 1; i >= 0; i--) { this.fxList[i].anim.update(dt); if (this.fxList[i].anim.done) this.fxList.splice(i, 1); }
    if (this.waitingConfirm && !this.dlg && inp.pressed('confirm')) this.waitingConfirm();
    if (this.targeting) {
      if (inp.pressed('left') || inp.pressed('up')) this.targeting('left');
      else if (inp.pressed('right') || inp.pressed('down')) this.targeting('right');
      else if (inp.pressed('confirm')) this.targeting('confirm');
      else if (inp.pressed('cancel')) this.targeting('cancel');
    } else if (this.menu) this.menu.update();
    if (this.dlg) this.dlg.update(dt);
    if (this.boss && this.boss.update) this.boss.update(this, dt);
    // las placas siguen a los enemigos que flotan
    if (this.enemies.some(e => e.def.fly) && Math.floor(this.t * 10) !== Math.floor((this.t - dt) * 10)) this.refreshPlatesPos();
  }
  refreshPlatesPos() {
    const s = this.G.renderer.scale;
    for (const e of this.enemies) if (e.plate && !e.def.boss) e.plate.style.left = ((e.x + e.ox) * s) + 'px';
  }

  draw(c) {
    const A = this.area;
    PAINTERS[A.painter](c, this.cam, this.t, { ...A, ground: GROUND + 12 });
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(5,6,11,.45)'); g.addColorStop(0.6, 'rgba(5,6,11,.08)'); g.addColorStop(1, 'rgba(5,6,11,.55)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const band = c.createLinearGradient(0, GROUND + 14, 0, GROUND + 40);
    band.addColorStop(0, 'rgba(5,6,11,0)'); band.addColorStop(1, 'rgba(5,6,11,.92)');
    c.fillStyle = band; c.fillRect(0, GROUND + 14, W, H - GROUND);
    if (this.boss && this.boss.drawBack) this.boss.drawBack(this, c);
    this.vfx.draw(c, 'back');
    for (const e of this.enemies) {
      if (e.hp <= 0 && !e.fading) { e.fading = 1; }
      if (e.fading) { e.fading -= 0.03; if (e.fading <= 0) continue; }
      const broken = has(e, 'quiebre'), frozen = has(e, 'congelado');
      const wob = broken ? Math.sin(this.t * 18) * 1.5 : 0;
      const x = Math.round(e.x + e.ox + wob), y = Math.round(e.y + e.oy + (e.def.fly && !frozen ? Math.sin(this.t * 2 + e.i) * 3 : 0));
      c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(e.x + e.ox, GROUND + 2, e.def.boss ? 50 : 16, 3, 0, 0, Math.PI * 2); c.fill();
      if (e.def.aura) glow(c, x, y - 30, 50, e.def.aura, 0.25);
      if (e.enraged && e.hp > 0) glow(c, x, y - (e.def.fieldH || 40) * 0.5, 34, 'rgba(255,70,50,ALPHA)', 0.14 + Math.sin(this.t * 6) * 0.06);
      // el Sello: un anillo de runas que gira alrededor de la criatura
      if (e.sealed && e.hp > 0) {
        const cy = y - (e.def.fieldH || 40) * (e.def.battleScale || 1) * 0.5, rr = 16 + (e.def.fieldH || 40) * (e.def.battleScale || 1) * 0.35;
        glow(c, x, cy, rr + 10, 'rgba(127,214,232,ALPHA)', 0.08 + Math.sin(this.t * 3) * 0.03);
        c.save(); c.fillStyle = 'rgba(160,230,245,.75)';
        for (let k = 0; k < 10; k++) { const a = this.t * 0.8 + k * Math.PI / 5, rx = x + Math.cos(a) * rr, ry = cy + Math.sin(a) * rr * 0.45; c.fillRect(Math.round(rx) - 1, Math.round(ry) - 1, k % 2 ? 2 : 3, k % 2 ? 3 : 2); }
        c.restore();
      }
      if (e.guarding) glow(c, x, y - 28, 40, 'rgba(240,216,152,ALPHA)', 0.25 + Math.sin(this.t * 5) * 0.08);
      const flip = !!e.def.faceRight;
      const alpha = (e.fading ? Math.max(0, e.fading) : 1) * (e.alpha ?? 1);
      const sc = e.def.battleScale || 1;
      e.anim.draw(c, x, y, { flip, alpha, scale: sc });
      if (e.def.tint) e.anim.draw(c, x, y, { flip, tint: e.def.tint, alpha: (e.def.tintA ?? 0.4) * alpha, scale: sc });
      if (frozen) e.anim.draw(c, x, y, { flip, tint: '#bfe8ff', alpha: 0.55 * alpha, scale: sc });
      else if (has(e, 'quemadura') && Math.random() < 0.35) this.G.particles.emit('ember', x + (Math.random() - 0.5) * 20, this.head(e) + 10, 1, { world: false });
      if (has(e, 'toxina') && Math.random() < 0.25) this.G.particles.emit('heal', x + (Math.random() - 0.5) * 18, this.head(e) + 10, 1, { world: false, color: '#9be06b', vy: [-20, -6] });
      if (has(e, 'carga') && Math.random() < 0.08) this.vfx.bolt(x - 10, this.head(e) - 8, x + 10, this.head(e) + 12, '#f3e66b', 0.1);
      if (e.flash > 0) e.anim.draw(c, x, y, { flip, tint: '#ffffff', alpha: Math.min(1, e.flash * 6), scale: sc });
    }
    const p = this.player;
    c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(p.x + p.ox, GROUND + 2, 13, 3, 0, 0, Math.PI * 2); c.fill();
    if (p.shield) glow(c, p.x + p.ox, p.y - 24, 34, 'rgba(127,214,232,ALPHA)', 0.35);
    if (p.guard) glow(c, p.x + p.ox, p.y - 24, 28, 'rgba(240,216,152,ALPHA)', 0.25);
    p.anim.draw(c, Math.round(p.x + p.ox), Math.round(p.y + p.oy), {});
    if (p.flash > 0) p.anim.draw(c, Math.round(p.x + p.ox), Math.round(p.y + p.oy), { tint: '#ff6a5a', alpha: Math.min(1, p.flash * 5) });
    if (has(p, 'corrupcion') && Math.random() < 0.3) this.G.particles.emit('null', p.x, p.y - 30, 1, { world: false, spread: 10 });
    if (this.fxList) for (const f of this.fxList) f.anim.draw(c, Math.round(f.x), Math.round(f.y));
    this.vfx.draw(c, 'front');
    this.G.particles.draw(c, 0);
    if (this.boss && this.boss.drawFront) this.boss.drawFront(this, c);
    drawVignette(c, 0.7);
  }
  exit() { this.menu = null; this.keyHandler = null; this.offKey && this.offKey(); this.hud && this.hud.remove(); }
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
