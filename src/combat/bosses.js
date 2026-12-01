// Jefes: cada uno es un acontecimiento con su propia mecánica, no un enemigo con más vida.
import { el, esc } from '../ui/dom.js';
import { sleep } from '../engine/scenes.js';
import { glow, W, H } from '../engine/renderer.js';
import { makeChallenge } from '../learning/challenges.js';
import { runPHP } from '../lang/php/interpreter.js';
import { Dialogue } from '../ui/dialogue.js';

async function say(b, lines) { const d = new Dialogue(b.G, { top: true }); b.dlg = d; await d.play(lines); b.dlg = null; }

export const BOSSES = {
  // ── EL COPISTA CIEGO · miniboss: depuración bajo presión ──
  copista: {
    async intro(b) {
      b.G.game.codex('depurar', 'Depurar: leer el error');
      await say(b, [
        'Copista: …otra vez… otra vez… la línea doce estaba mal. O la trece. Ya no veo las líneas. Las *recuerdo*.',
        'Copista: ¿Eres un lector? Lee esto. Dime dónde está el error. *Dímelo.*',
        'Ordo: Copia de memoria y se equivoca en cada copia. Sus hechizos salen con errores… y te los lanza. Si los corriges antes de que te alcancen, no te harán nada.',
      ]);
      await b.banner('El Copista Ciego', 'Cada dictado es código roto: corrígelo a tiempo', 'red');
    },
    challenge(b, e, m, flavor) {
      if (m.id === 'dictado') return makeChallenge('depurar', Math.random, { flavor });
      return null;
    },
    async outro(b) {
      await say(b, ['Copista: …la línea doce… estaba bien. Siempre estuvo bien. Era yo el que…', 'Ordo: Descansa, copista. Has terminado tu última copia.']);
    },
  },

  // ── EL DEVORANOMBRES · jefe del Capítulo I ──
  devoranombres: {
    async intro(b) {
      const G = b.G;
      b.phase = 1;
      G.audio.music(null, { fade: 0.3 });
      b.enemies[0].alpha = 0; b.introDark = 1;
      await sleep(600);
      G.audio.play('giant', { vol: 0.9, rate: 0.7 });
      G.renderer.shake(6, 1.2);
      await sleep(900);
      G.renderer.flash('#c0463f', 0.4);
      b.introDark = 0.4;
      await say(b, [
        '???: NOMBRE.',
        '???: …NO. NO HAY NADA. NO HAY NOMBRE QUE COMER EN TI.',
        'Ordo: El Guardián del Umbral. Decidía quién entraba en el Registro. NULL le dejó el hambre y le quitó el criterio. Se come los nombres de todo lo que cruza.',
        'Ordo: Contigo no sabe qué hacer. Eso es bueno. O muy, muy malo.',
        '???: LO QUE NO TIENE NOMBRE… NO EXISTE. LO QUE NO EXISTE… NO PUEDE QUEDARSE.',
      ]);
      b.introDark = 0;
      G.audio.music('boss', { fade: 0.2, restart: true });
      const cut = G.ui.add(el('div', 'cutin', `<div class="tx">El Devoranombres<small>guardian_del_umbral(): ?string</small></div>`));
      G.audio.play('roar', { vol: 0.9 });
      await sleep(1200); cut.remove();
    },
    moves(b, e) {
      const ms = e.def.moves;
      if (b.phase === 1) return ms.filter(m => ['zarpa_umbral', 'devorar'].includes(m.id));
      if (b.phase === 2) return ms.filter(m => m.id !== 'inhalar').map(m => m.id === 'aliento' ? { ...m, w: 4 } : m);
      return ms.map(m => m.id === 'inhalar' ? { ...m, w: 3 } : m);
    },
    challenge(b, e, m, flavor) {
      if (m.id === 'devorar') {
        return {
          concepts: ['variables', 'echo'], title: 'Te devora el nombre', expectedTime: 22,
          prompt: `${flavor}<br>Tu <code>$nombre</code> acaba de ser devorado: ahora vale <code>null</code>.<br>Devuélvele su valor, <em>"Vey"</em>, y pronúncialo con <code>echo</code>.`,
          vars: { nombre: null }, showVars: true, starter: '$nombre = █;\necho $nombre;',
          check: (r) => r.vars.nombre === 'Vey' && r.output.trim() === 'Vey' ? { ok: true, msg: 'Tu nombre vuelve a ti.' } : { ok: false, msg: r.vars.nombre !== 'Vey' ? '$nombre no vale "Vey".' : 'Pronúncialo con echo.' },
          hints: ['Un texto va entre comillas.', '<code>$nombre = "Vey";</code>'],
        };
      }
      if (m.id === 'aliento_total') {
        return {
          concepts: ['variables', 'booleanos', 'concat'], title: 'Declárate', expectedTime: 50,
          prompt: `${flavor}<br>El Vacío lo traga todo. Solo sobrevive lo que se declara a sí mismo.<br><br>1. Guarda <em>"Vey"</em> en <code>$nombre</code>.<br>2. Guarda en <code>$existo</code> si <code>$nombre</code> no es <code>null</code> (usa <code>!==</code>).<br>3. Si <code>$existo</code> es verdadero, muestra <em>Soy Vey</em> uniendo "Soy " con <code>$nombre</code>.`,
          starter: '$nombre = █;\n$existo = ;\nif ($existo) {\n    echo ;\n}',
          check: (r, code) => {
            if (r.vars.nombre !== 'Vey') return { ok: false, msg: '$nombre debe ser "Vey".' };
            if (r.vars.existo !== true || !/!==/.test(code)) return { ok: false, msg: '$existo debe calcularse con $nombre !== null.' };
            if (r.output.trim() !== 'Soy Vey') return { ok: false, msg: `Salida «${r.output}».` };
            const t = runPHP(code.replace(/\$nombre\s*=\s*"Vey"\s*;/, '$nombre = null;'));
            if (t.output.trim() !== '') return { ok: false, msg: 'Si $nombre fuera null no debería mostrarse nada: usa la condición.' };
            return { ok: true, msg: 'EXISTES.' };
          },
          hints: ['<code>$existo = $nombre !== null;</code>', 'Dentro del if: <code>echo "Soy " . $nombre;</code>'],
        };
      }
      if (b.phase >= 2) {
        // el Hambre: los retos de reacción llegan corrompidos
        const c = makeChallenge(['variables', 'concat', 'comillas', 'aritmetica', 'depurar'][Math.floor(Math.random() * 5)], Math.random, { flavor });
        return c;
      }
      return null;
    },
    modifyDamage(b, e, dmg, element) {
      if (b.phase === 3 && b.lastWasCode) return Math.round(dmg * 1.5);
      return dmg;
    },
    async onDamage(b, e) {
      const G = b.G;
      const k = e.hp / e.max;
      if (b.phase === 1 && k <= 0.6 && e.hp > 0) {
        b.phase = 2; b.phasePending = 2;
      } else if (b.phase === 2 && k <= 0.25 && e.hp > 0) {
        b.phase = 3; b.phasePending = 3;
      }
    },
    async onRound(b) {
      const G = b.G;
      if (b.phasePending === 2) {
        b.phasePending = 0;
        G.audio.play('roar', { vol: 0.9 }); G.renderer.shake(7, 1); G.renderer.flash('#8f6bb8', 0.4);
        await say(b, ['???: TIENES… UN HUECO. UN HUECO CON FORMA DE NOMBRE. LO QUIERO.', 'Ordo: ¡Está cambiando! Su aliento corrompe el código: lo que escribas llegará con errores. Léelo antes de ejecutarlo.']);
        G.audio.music('boss2', { fade: 0.6, restart: true });
        await b.banner('El Hambre', 'Segunda fase · la Corrupción alcanza tu código', 'null');
        b.enemies[0].queue = [];
        b.chooseIntents();
      } else if (b.phasePending === 3) {
        b.phasePending = 0;
        G.renderer.flash('#000', 0.6);
        await say(b, ['???: NO ERES NADA. NO ESTÁS ESCRITO. NO PUEDES…', 'Ordo: ¡Ahora! Va a inhalar todo lo que queda. Cuando lance el Aliento del Vacío, *declárate*. Escribe que existes.', 'Ordo: Y lo que escribas en el Grimorio le hará más daño. Ya no sabe defenderse del código.']);
        await b.banner('Declaración', 'Fase final · tu código hiere el doble', 'cyan');
        const e = b.enemies[0];
        e.queue = [e.def.moves.find(m => m.id === 'inhalar')];
        b.chooseIntents();
      }
    },
    async afterEnemyAttack(b, e, m, outcome) {
      if (m.id === 'aliento_total' && (outcome === 'dodge' || outcome === 'perfect') && e.hp > 0) {
        const G = b.G;
        await sleep(300);
        const cut = G.ui.add(el('div', 'cutin', `<div class="tx">Declaración<small>$existo = true;</small></div>`));
        G.audio.play('unsheathe', { vol: 0.9 }); await sleep(1100); cut.remove();
        G.renderer.flash('#f3d58e', 0.4);
        b.fx('fx.lightning', e.x, e.y + 4); b.fx('fx.lightning', e.x - 30, e.y + 4); b.fx('fx.lightning', e.x + 30, e.y + 4);
        b.hitEnemy(e, null, { flat: Math.round(e.max * 0.3) });
      }
    },
    async outro(b) {
      const G = b.G;
      G.audio.music('choir', { fade: 1 });
      // los nombres devorados vuelven a volar: páginas que se dispersan
      const e = b.enemies[0];
      b.pagesTimer = setInterval(() => { for (let i = 0; i < 4; i++) G.particles.emit('heal', e.x + (Math.random() - 0.5) * 80, e.y - 40 - Math.random() * 60, 1, { color: Math.random() < 0.8 ? '#e8e0cc' : '#f3d58e', world: false, vx: [-30, 30], vy: [-50, -15], life: [1.6, 2.6] }); }, 60);
      await say(b, [
        '???: …un nombre… que no estaba… escrito… y se escribió… solo…',
        'El Devoranombres se deshace en páginas. Cientos. Miles. Nombres que se había comido vuelven a volar, buscando a quién pertenecían.',
        'Ordo: Mira. *Alidara.* *Tomás.* *Ilse.* Nombres de Vigilia. Vuelven a casa.',
      ]);
      clearInterval(b.pagesTimer);
    },
    drawBack(b, c) {
      if (b.phase >= 2) { c.fillStyle = b.phase === 2 ? 'rgba(60,30,90,.28)' : 'rgba(20,10,30,.4)'; c.fillRect(0, 0, W, H); }
      const k = b.phase === 3 ? 0.35 : b.phase === 2 ? 0.3 : 0.15;
      glow(c, 380, 150, 220, b.phase === 2 ? 'rgba(143,107,184,ALPHA)' : 'rgba(192,70,63,ALPHA)', k + Math.sin(b.t * 2) * 0.05);
      if (Math.random() < (b.phase >= 2 ? 0.6 : 0.2)) b.G.particles.emit('null', 260 + Math.random() * 250, 60 + Math.random() * 180, 1, { world: false });
    },
    drawFront(b, c) {
      if (b.introDark) { c.fillStyle = `rgba(0,0,0,${b.introDark})`; c.fillRect(0, 0, W, H); }
    },
  },
};
