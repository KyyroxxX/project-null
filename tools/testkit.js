// Utilidades de prueba para recorrer el juego desde la consola: await import('/tools/testkit.js')
const G = window.__G;
const sl = (ms) => new Promise(r => setTimeout(r, ms));
const s = () => G.scenes.current;
const H = {
  sl, s,
  async load() {
    const { loadGame } = await import('/src/engine/save.js');
    const { startFromSave } = await import('/src/world/game.js');
    G.audio.unlock(); startFromSave(G, loadGame()); await sl(2200); return H.st();
  },
  async adv(n = 60) {
    let idle = 0;
    for (let i = 0; i < n; i++) {
      const c = s(); const d = c.dialogue?.active ? c.dialogue : c.dlg;
      if (!d || !d.active) { await sl(150); if (++idle > 6) return 'idle'; continue; }
      idle = 0;
      if (d.choiceMenu) return 'choice';
      d.advance(); d.advance(); await sl(80);
    }
    return 'done';
  },
  async choose(i) { const c = s(); const d = c.dialogue?.active ? c.dialogue : c.dlg; d.choiceMenu.sel = i; d.choiceMenu.choose(); await sl(200); },
  tp(x) { const c = s(); c.player.x = x; c.cam = Math.max(0, x - 256); },
  async interact(x) { H.tp(x); await sl(120); const c = s(); const n = c.nearest(); if (!n) return 'nada cerca de ' + x; c.interact(n); await sl(250); return n.id; },
  async code(txt) {
    for (let i = 0; i < 40 && !document.querySelector('.grim textarea.layer'); i++) await sl(100);
    const ta = document.querySelector('.grim textarea.layer'); if (!ta) return 'sin editor';
    ta.value = txt; ta.dispatchEvent(new Event('input'));
    document.querySelector('.grim .run').click(); await sl(350);
    return document.querySelector('.grim .out')?.innerText || 'cerrado';
  },
  async walkOut(dir) { const c = s(); c.player.x = dir > 0 ? c.area.width - 10 : 10; const k = dir > 0 ? 'ArrowRight' : 'ArrowLeft'; G.input.held.add(k); await sl(700); G.input.held.delete(k); await sl(2800); return H.st(); },
  // Resuelve el Grimorio abierto usando la última pista (que contiene la solución)
  async solveOpen() {
    const box = document.querySelector('.grim'); if (!box) return false;
    for (let i = 0; i < 6; i++) { box.querySelector('.hintb').click(); await sl(60); }
    const hs = box.querySelectorAll('.hint code'); if (!hs.length) return false;
    const sol = hs[hs.length - 1].innerText;
    await H.code(sol); await sl(900);
    return true;
  },
  async win() {
    const b = s();
    for (let i = 0; i < 60 && !b.menu; i++) { if (b.waitingConfirm) b.waitingConfirm(); if (s().dlg) await H.adv(); await sl(150); }
    b.enemies.forEach(e => { e.hp = Math.min(e.hp, 1); }); b.refresh();
    while (!b.won()) {
      for (let i = 0; i < 80 && !b.menu; i++) { if (document.querySelector('.grim')) await H.solveOpen(); await sl(150); }
      if (!b.menu) break;
      b.menu.sel = b.menu.items.findIndex(x => x.value === 'atk'); b.menu.choose(); await sl(300);
      if (b.targeting) b.targeting('confirm');
      for (let k = 0; k < 30 && !b.won(); k++) { await sl(120); if (b.keyHandler) b.keyHandler({ code: 'KeyJ' }); if (b.menu) break; }
      await sl(1200);
    }
    for (let i = 0; i < 80 && !b.waitingConfirm; i++) { await sl(150); if (s().dlg) await H.adv(); if (document.querySelector('.grim')) await H.solveOpen(); }
    b.waitingConfirm && b.waitingConfirm(); await sl(2800);
    return H.st();
  },
  // pulsa una tecla en la señal de tiempo activa (combate)
  key(code) { const b = s(); if (b.keyHandler) { b.keyHandler({ code }); return true; } return false; },
  // abre el puzle de la entidad en x, devuelve su título y lo cierra (o lo resuelve con code)
  async probe(x, code) {
    await H.interact(x);
    for (let i = 0; i < 40 && !document.querySelector('.grim'); i++) { const c = s(); if (c.dialogue?.active && !c.dialogue.choiceMenu) c.dialogue.advance(); await sl(120); }
    const g = document.querySelector('.grim'); if (!g) return 'sin grimorio';
    const title = g.querySelector('.ttl, .title, h2')?.innerText || g.innerText.slice(0, 60);
    let out = null;
    if (code) { out = await H.code(code); await sl(1500); }
    else { g.querySelector('.close')?.click(); await sl(400); }
    await H.adv();
    return { title: title.replace(/\s+/g, ' ').slice(0, 80), out };
  },
  async resume() { const { startTrial } = await import('/src/world/game.js'); G.audio.unlock(); await startTrial(G, 'trial1', false); await sl(3000); return H.st(); },
  st() { const S = G.state; return JSON.stringify({ scene: s().constructor.name, area: S.area, hp: S.player.hp, lv: S.player.level, ecos: S.player.ecos, flags: Object.keys(S.flags).filter(k => S.flags[k]).length, codex: S.codex, inv: S.inventory }); },
};
window.H = H;
export default H;
