// Audio: tres buses (maestro, música, efectos), fundidos entre pistas y efectos con variación.
// El contexto se desbloquea con el primer gesto del jugador (política de autoplay del navegador).

export const MUSIC = {
  title: { src: 'assets/music/title_soliloquy.mp3', vol: 0.8 },
  archive: { src: 'assets/music/archive_forgotten_place.ogg', vol: 0.75 },
  town: { src: 'assets/music/town_lament.mp3', vol: 0.65 },
  forest: { src: 'assets/music/forest_dark.mp3', vol: 0.7 },
  keep: { src: 'assets/music/nave_dark_descent.mp3', vol: 0.75 },
  battle: { src: 'assets/music/battle_a.mp3', vol: 0.6 },
  boss: { src: 'assets/music/boss_arcanos.mp3', vol: 0.75 },
  boss2: { src: 'assets/music/boss_colossus.mp3', vol: 0.72 },
  defeat: { src: 'assets/music/defeat_death_path.ogg', vol: 0.75, loop: false },
  ambDungeon: { src: 'assets/music/amb_dungeon.ogg', vol: 0.6 },
  choir: { src: 'assets/music/choir_revelation.mp3', vol: 0.7 },
};

export const SFX = {
  ui_move: ['ui1.wav'], ui_ok: ['ui2.wav'], ui_back: ['ui3.wav'], ui_open: ['ui4.wav', 'book_01.ogg'], ui_deny: ['ui5.wav'], ui_page: ['book_02.ogg', 'book_03.ogg'],
  slash: ['swing1.wav', 'swing2.wav', 'swing3.wav'], blade: ['blade_01.ogg', 'blade_02.ogg', 'blade_03.ogg'], unsheathe: ['unsheathe.wav'],
  hit: ['metal_01.ogg', 'metal_02.ogg'], crit: ['metal_ring.wav'], heavy: ['stones_01.ogg'],
  spell: ['spell_01.ogg', 'spell_02.ogg'], magic: ['magic1.wav', 'spell.wav'], fire: ['spell_fire_01.ogg', 'spell_fire_03.ogg'],
  gem: ['item_gem_01.ogg', 'item_gem_02.ogg'], coins: ['item_coins_01.ogg'], item: ['item_misc_01.ogg'], lock: ['lock_01.ogg'], door: ['door.wav'], chain: ['chain_01.ogg'], cloth: ['cloth.wav'],
  enemy_hurt: ['creature_hurt_01.ogg', 'creature_hurt_02.ogg'], enemy_die: ['creature_die_01.ogg'], roar: ['creature_roar_01.ogg', 'creature_roar_02.ogg'], monster: ['creature_monster_01.ogg', 'creature_misc_03.ogg'],
  shade: ['shade1.wav', 'shade4.wav', 'shade7.wav', 'shade10.wav'], giant: ['giant1.wav', 'giant3.wav'],
};

export class Audio {
  constructor(settings) {
    this.settings = settings;
    this.ctx = null; this.unlocked = false;
    this.buffers = new Map();
    this.tracks = new Map();   // nombre → { el, gain }
    this.current = null; this.pending = null;
    this.lastPlay = new Map();
  }
  unlock() {
    if (this.unlocked) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.musicBus = this.ctx.createGain();
    this.sfxBus = this.ctx.createGain();
    // Compresor suave en el maestro para que los golpes no saturen
    this.comp = this.ctx.createDynamicsCompressor();
    this.comp.threshold.value = -14; this.comp.ratio.value = 3; this.comp.attack.value = 0.004; this.comp.release.value = 0.2;
    this.musicBus.connect(this.master); this.sfxBus.connect(this.master);
    this.master.connect(this.comp); this.comp.connect(this.ctx.destination);
    this.applyVolumes();
    this.unlocked = true;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.preloadSfx();
    if (this.pending) { const p = this.pending; this.pending = null; this.music(p.name, p.opts); }
  }
  // Reanuda el audio si el navegador lo dejó suspendido y relanza la música que debería sonar
  wake() {
    if (!this.ctx) return;
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    if (this.current && this.current.el.paused) this.current.el.play().catch(() => {});
  }
  applyVolumes() {
    if (!this.ctx) return;
    const s = this.settings;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(s.master, t, 0.05);
    this.musicBus.gain.setTargetAtTime(s.music, t, 0.05);
    this.sfxBus.gain.setTargetAtTime(s.sfx, t, 0.05);
  }
  async preloadSfx() {
    const files = new Set(Object.values(SFX).flat());
    await Promise.all([...files].map(async (f) => {
      try {
        const res = await fetch('assets/sfx/' + f);
        const buf = await this.ctx.decodeAudioData(await res.arrayBuffer());
        this.buffers.set(f, buf);
      } catch (e) { console.warn('SFX no cargado', f, e); }
    }));
  }
  play(name, opts = {}) {
    if (!this.unlocked) return;
    const list = SFX[name];
    if (!list) return;
    const now = this.ctx.currentTime;
    // evita apilar el mismo sonido en el mismo instante
    if ((this.lastPlay.get(name) || 0) > now - 0.03) return;
    this.lastPlay.set(name, now);
    const file = list[Math.floor(Math.random() * list.length)];
    const buf = this.buffers.get(file);
    if (!buf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const variance = opts.variance ?? 0.06;
    src.playbackRate.value = (opts.rate ?? 1) * (1 + (Math.random() * 2 - 1) * variance);
    const g = this.ctx.createGain();
    g.gain.value = opts.vol ?? 0.8;
    let node = g;
    if (opts.pan !== undefined && this.ctx.createStereoPanner) { const p = this.ctx.createStereoPanner(); p.pan.value = opts.pan; g.connect(p); node = p; }
    src.connect(g); node.connect(this.sfxBus);
    src.start(now + (opts.delay || 0));
  }
  // Tono sintético breve para feedback de código (teclas, ejecución, error)
  blip(type = 'ok') {
    if (!this.unlocked) return;
    const c = this.ctx, t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    const presets = {
      key: [1800, 1400, 0.018, 0.03, 'triangle'],
      ok: [660, 990, 0.12, 0.09, 'sine'],
      run: [220, 880, 0.18, 0.08, 'sawtooth'],
      err: [180, 90, 0.25, 0.12, 'square'],
      tick: [1200, 1200, 0.03, 0.05, 'square'],
      perfect: [880, 1760, 0.3, 0.1, 'sine'],
    };
    const [f0, f1, dur, vol, wave] = presets[type] || presets.ok;
    o.type = wave; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = type === 'err' ? 900 : 5000;
    o.connect(f); f.connect(g); g.connect(this.sfxBus);
    o.start(t); o.stop(t + dur + 0.02);
  }
  track(name) {
    if (this.tracks.has(name)) return this.tracks.get(name);
    const def = MUSIC[name];
    const el = new window.Audio(def.src);
    el.loop = def.loop !== false; el.preload = 'auto'; el.crossOrigin = 'anonymous';
    const src = this.ctx.createMediaElementSource(el);
    const gain = this.ctx.createGain(); gain.gain.value = 0;
    src.connect(gain); gain.connect(this.musicBus);
    const t = { el, gain, def, name };
    this.tracks.set(name, t);
    return t;
  }
  music(name, opts = {}) {
    if (!this.unlocked) { this.pending = { name, opts }; return; }
    if (this.current && this.current.name === name && !opts.restart) return;
    const fade = opts.fade ?? 1.6;
    const now = this.ctx.currentTime;
    const old = this.current;
    if (old) {
      old.gain.gain.cancelScheduledValues(now);
      old.gain.gain.setValueAtTime(old.gain.gain.value, now);
      old.gain.gain.linearRampToValueAtTime(0, now + fade);
      const el = old.el;
      setTimeout(() => { if (this.current !== old) el.pause(); }, fade * 1000 + 50);
    }
    if (!name) { this.current = null; return; }
    const t = this.track(name);
    if (opts.restart || t.el.paused) { try { t.el.currentTime = opts.at || 0; } catch {} }
    t.el.play().catch(() => {});
    t.gain.gain.cancelScheduledValues(now);
    t.gain.gain.setValueAtTime(t.gain.gain.value, now);
    t.gain.gain.linearRampToValueAtTime(t.def.vol * (opts.vol ?? 1), now + fade);
    this.current = t;
  }
  duck(amount = 0.35, dur = 0.6) {
    if (!this.current || !this.unlocked) return;
    const g = this.current.gain.gain, now = this.ctx.currentTime, base = this.current.def.vol;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(base * amount, now + 0.08);
    g.linearRampToValueAtTime(base, now + dur);
  }
  // Filtro "bajo el agua" para momentos de tensión (ventanas de reacción)
  muffle(on) {
    if (!this.unlocked) return;
    if (!this.lp) {
      this.lp = this.ctx.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 20000;
      this.musicBus.disconnect(); this.musicBus.connect(this.lp); this.lp.connect(this.master);
    }
    this.lp.frequency.setTargetAtTime(on ? 700 : 20000, this.ctx.currentTime, 0.12);
  }
}
