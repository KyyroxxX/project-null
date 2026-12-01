// Jefes: cada uno es un acontecimiento con su propia mecánica, no un enemigo con más vida.
import { el, esc } from '../ui/dom.js';
import { sleep } from '../engine/scenes.js';
import { glow, W, H } from '../engine/renderer.js';
import { makeChallenge, GENERATORS } from '../learning/challenges.js';
import { has } from './elements.js';
import { runPHP } from '../lang/php/interpreter.js';
import { Dialogue } from '../ui/dialogue.js';

async function say(b, lines) { const d = new Dialogue(b.G, { top: true }); b.dlg = d; await d.play(lines); b.dlg = null; }

export const BOSSES = {
  // ── EL ÚLTIMO ARCHIVERO · jefe opcional de la Cripta: catalogar ──
  archivero: {
    async intro(b) {
      await say(b, [
        'Un monje con la capucha llena de polvo coloca un libro en una estantería que ya no existe. Se gira despacio.',
        'Archivero: Fuera de sitio. Estás fuera de sitio. Todo lo que está fuera de sitio se cataloga… o se retira.',
        'Ordo: Era el archivero de la Cripta. Cuando cataloga, te pregunta por listas: índices, recuentos, recorridos. Contesta bien y no te archivará.',
      ]);
      await b.banner('El Último Archivero', 'Cada catalogación es un array: ordénalo a tiempo', 'red');
    },
    challenge(b, e, m, flavor) {
      if (m.id !== 'catalogar') return null;
      const pool = ['arrays', 'multidim', 'bucles', 'for', 'concat', 'variables'].filter(c => b.G.state.codex.includes(c) && GENERATORS[c]);
      return makeChallenge(pool.length ? pool[Math.floor(Math.random() * Math.min(3, pool.length))] : 'variables', Math.random, { flavor });
    },
    async outro(b) { await say(b, ['El monje se sienta en el suelo, entre libros caídos. Empieza a ordenarlos por tamaño.', 'Archivero: …Ya está. Ya está todo en su sitio. Hasta tú.']); },
  },
  // ── LA MADRE DEL MUSGO · jefe opcional del Claro Hundido: si no arde, se cura ──
  madre_musgo: {
    async intro(b) {
      await say(b, [
        'El claro entero respira. Lo que parecía un montículo de musgo se levanta: tiene brazos donde no tocan, y bocas donde deberían ir los ojos.',
        'Ordo: La madre de todos los engendros. Mientras no arda, se cerrará cada herida. Fuego, Vey. Y paciencia.',
      ]);
      await b.banner('La Madre del Musgo', 'Se regenera cada ronda salvo que esté ardiendo', 'red');
    },
    challenge(b, e, m, flavor) {
      if (m.id !== 'savia') return null;
      const pool = ['condicionales', 'booleanos', 'switch'].filter(c => b.G.state.codex.includes(c) && GENERATORS[c]);
      return makeChallenge(pool.length ? pool[Math.floor(Math.random() * pool.length)] : 'variables', Math.random, { flavor });
    },
    async onRound(b) {
      const e = b.enemies.find(x => x.id === 'madre_musgo' && x.hp > 0); if (!e) return;
      if (has(e, 'quemadura')) { b.popup(e.x, b.head(e) - 20, 'Arde: no se cura', 'status'); return; }
      const h = Math.min(e.max - e.hp, Math.round(e.max * 0.07)); if (h <= 0) return;
      e.hp += h; b.popup(e.x, b.head(e) - 20, '+' + h, 'heal'); b.refresh(); await sleep(400);
    },
    async outro(b) { await say(b, ['El musgo se seca de golpe, como una página que se quema por los bordes.', 'Ordo: Durante un tiempo, el bosque no intentará escribir nada. Le vendrá bien descansar.']); },
  },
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

  // ═════════ CAPÍTULO II · EL BUCLE DE VIGILIA ═════════
  // El Péndulo Roto · miniboss: oscila entre par e impar
  pendulo: {
    async intro(b) {
      await say(b, [
        'El contrapeso del reloj baja de la oscuridad ardiendo. Va a la izquierda. A la derecha. A la izquierda. No mueve nada, y lo sabe.',
        'Ordo: Tic, tac. Cuando pregunte «¿tic o tac?», contéstale en PHP: par o impar, el resto de dividir entre dos. Y cuando cargue el contrapeso, no pares: esquiva.',
      ]);
      await b.banner('El Péndulo Roto', 'Par o impar: el resto decide', 'red');
    },
    challenge(b, e, m, flavor) {
      if (m.id === 'par_impar') return makeChallenge(Math.random() < 0.6 ? 'condicionales' : 'for', Math.random, { flavor });
      return null;
    },
    async outro(b) { await say(b, ['El péndulo se detiene en el centro. Por primera vez en cuarenta años, no está ni a un lado ni al otro.', 'Ordo: Equilibrio. O agotamiento. Desde aquí se parecen mucho.']); },
  },

  // La Hora Detenida · jefe del Capítulo II: cada ronda es una iteración más fuerte, hasta que escribes break
  hora_detenida: {
    async intro(b) {
      const G = b.G;
      b.phase = 1; b.iter = 0;
      G.audio.music(null, { fade: 0.3 });
      b.introDark = 0.9;
      await sleep(500);
      G.audio.play('giant', { vol: 0.9, rate: 0.55 }); G.renderer.shake(5, 1.4);
      await sleep(800);
      G.renderer.flash('#d8a657', 0.35);
      b.introDark = 0.35;
      await say(b, [
        'Imelda: No… No era esto. Yo solo quería un minuto más. Un minuto, y luego otro, y luego otro…',
        'Ordo: Cuarenta años de «otro minuto» se han hecho carne. Es el bucle, Vey. Cada vuelta que da lo hace más fuerte.',
        'Ordo: Escucha: cuando te lance una iteración, *escribe*. Cada reto que resuelvas a tiempo es un break: le corta el bucle y lo devuelve a cero.',
      ]);
      b.introDark = 0;
      G.audio.music('boss', { fade: 0.2, restart: true });
      const cut = G.ui.add(el('div', 'cutin', `<div class="tx">La Hora Detenida<small>while ($hora == "18:50") { … }</small></div>`));
      G.audio.play('roar', { vol: 0.9 }); await sleep(1200); cut.remove();
    },
    moves(b, e) {
      const k = 1 + 0.08 * (b.iter || 0);
      const ms = e.def.moves.filter(m => b.phase === 1 ? m.id !== 'detener' : true);
      return ms.map(m => m.dmg ? { ...m, dmg: Math.round(m.dmg * k) } : m);
    },
    challenge(b, e, m, flavor) {
      const pool = b.phase === 1 ? ['bucles', 'for', 'condicionales'] : ['funciones', 'for', 'bucles', 'funciones'];
      return makeChallenge(pool[Math.floor(Math.random() * pool.length)], Math.random, { flavor: flavor + ` <i>Iteración ${b.iter || 0}.</i>` });
    },
    onDamage(b, e) {
      if (b.phase === 1 && e.hp / e.max <= 0.5 && e.hp > 0) { b.phase = 2; b.phasePending = 2; }
    },
    async onRound(b) {
      const G = b.G, e = b.enemies[0];
      if (b.phasePending === 2) {
        b.phasePending = 0;
        G.renderer.flash('#000', 0.5);
        G.audio.music('boss2', { fade: 0.6, restart: true });
        await say(b, [
          'Voz: Qué empeño en terminar las cosas.',
          'Sareth: Yo le di ese bucle a la relojera, ¿sabes? Ella quería que su marido no muriera a las siete. Le enseñé a no dejar que llegaran las siete. Fue un regalo.',
          { who: 'Vey', text: 'Fue una jaula.' },
          'Sareth: Todas las vidas lo son. La diferencia es que esta no tenía final. Veamos si sabes escribir uno.',
          'Ordo: Ahora sus iteraciones piden *funciones*: algo que reciba, decida y devuelva. Y cuando detenga el tiempo, prepárate para esquivar la campanada.',
        ]);
        await b.banner('Segunda vuelta', 'return rompe lo que echo no puede', 'cyan');
        e.queue = []; b.chooseIntents();
        return;
      }
      if (e && e.hp > 0) {
        b.iter = Math.min(10, (b.iter || 0) + 1);
        if (b.iter > 1) b.popup(e.x, e.y - 150, `Iteración ${b.iter}`, 'status', `daño ×${(1 + 0.08 * b.iter).toFixed(2)}`);
      }
    },
    async afterEnemyAttack(b, e, m, outcome) {
      // cualquier ventana de código resuelta a tiempo (iteración o aliento corrupto) es un break
      if (!['reaction', 'corrupt'].includes(m.kind) || !b.lastReactionOk || e.hp <= 0) return;
      b.lastReactionOk = false;
      const G = b.G;
      await sleep(250);
      const cut = G.ui.add(el('div', 'cutin', `<div class="tx">break;<small>iteración ${b.iter || 0} → 0</small></div>`));
      G.audio.play('unsheathe', { vol: 0.9 }); await sleep(1000); cut.remove();
      b.iter = 0;
      G.renderer.flash('#bff1fb', 0.35);
      b.fx('fx.lightning', e.x, e.y + 4);
      e.posture -= e.postureMax * 0.3;
      b.hitEnemy(e, null, { flat: Math.round(e.max * 0.1), label: 'break' });
    },
    async outro(b) {
      const G = b.G;
      G.audio.music('choir', { fade: 1 });
      await say(b, [
        'La bestia se queda quieta, con la boca abierta, como quien espera una campanada que no llega.',
        'Y entonces llega. *Una.* Lejos, arriba, en la Torre.',
        'Ordo: Las siete. Vey… son las siete.',
      ]);
    },
    drawBack(b, c) {
      const k = 0.14 + Math.min(10, b.iter || 0) * 0.025;
      glow(c, 380, 140, 230, b.phase === 2 ? 'rgba(127,214,232,ALPHA)' : 'rgba(216,166,87,ALPHA)', k + Math.sin(b.t * 2) * 0.04);
    },
    drawFront(b, c) { if (b.introDark) { c.fillStyle = `rgba(0,0,0,${b.introDark})`; c.fillRect(0, 0, W, H); } },
  },

  // ═════════ CAPÍTULO III · LAS SALINAS MUDAS ═════════
  loba_blanca: {
    async intro(b) {
      await say(b, [
        'La loba es enorme y blanca como la costra de las salinas. Abre la boca para aullar y lo que sale son palabras secas que caen al suelo como granizo.',
        'Ordo: Cuando aúlle, lee lo que escupe: texto roto que hay que arreglar o partir. Cuando se agazape, no pares: esquiva.',
      ]);
      await b.banner('La Loba Blanca', 'Sus aullidos son texto: arréglalo', 'red');
    },
    challenge(b, e, m, flavor) {
      if (m.id === 'aullido') return makeChallenge(Math.random() < 0.5 ? 'cadenas' : 'explode', Math.random, { flavor });
      return null;
    },
    async outro(b) { await say(b, ['La loba se tumba sobre la sal. Por un momento, muy bajito, se le oye un gemido. Un sonido de verdad.', 'Ordo: Le ha vuelto un poco de voz. Solo un poco. Pero ha vuelto.']); },
  },

  // La Santa de Sal · jefe del Capítulo III: un switch con alas. Cada ronda cambia de estado y de debilidad.
  santa_sal: {
    async intro(b) {
      const G = b.G;
      b.phase = 1;
      G.audio.music(null, { fade: 0.3 });
      b.introDark = 0.85;
      await sleep(500);
      G.renderer.flash('#e8ecff', 0.4);
      await sleep(700);
      b.introDark = 0.3;
      await say(b, [
        'Santa: Shhh.',
        'Santa: Cada palabra es un error esperando a ocurrir. El Compilador lo vio. Yo solo recojo lo que sobra.',
        'Ordo: Cambia de estado como un switch: *cristal*, *salmuera* o *velo*. Cada estado tiene su caso: golpes contra el cristal, rayo contra la salmuera, luz contra el velo. Mira qué case anuncia cada ronda.',
        'Ordo: Y cuando intente cristalizarte la voz, *escribe*. Cada vez que hablas en PHP, le devuelves una voz que robó.',
      ]);
      b.introDark = 0;
      G.audio.music('boss', { fade: 0.2, restart: true });
      const cut = G.ui.add(el('div', 'cutin', `<div class="tx">La Santa de Sal<small>switch ($estado) { … }</small></div>`));
      G.audio.play('roar', { vol: 0.6, rate: 1.4 }); await sleep(1200); cut.remove();
      santaEstado(b, true);
    },
    moves(b, e) { return e.def.moves.filter(m => b.phase === 1 ? m.id !== 'voto' : true); },
    challenge(b, e, m, flavor) {
      const pool = b.phase === 1 ? ['cadenas', 'explode', 'switch'] : ['funciones', 'cadenas', 'explode', 'switch'];
      return makeChallenge(pool[Math.floor(Math.random() * pool.length)], Math.random, { flavor: flavor + ` <i>case '${b.estado}':</i>` });
    },
    modifyDamage(b, e, dmg, el0) {
      if (!el0) return dmg;
      const W = { cristal: 'fisico', salmuera: 'rayo', velo: 'luz' }[b.estado];
      if (el0 === W) return Math.round(dmg * 1.6);
      if (b.estado === 'salmuera' && el0 === 'hielo') return Math.round(dmg * 1.2);
      return Math.round(dmg * 0.6);
    },
    onDamage(b, e) { if (b.phase === 1 && e.hp / e.max <= 0.5 && e.hp > 0) { b.phase = 2; b.phasePending = 2; } },
    async onRound(b) {
      const G = b.G, e = b.enemies[0];
      if (b.phasePending === 2) {
        b.phasePending = 0;
        G.renderer.flash('#fff', 0.5);
        G.audio.music('boss2', { fade: 0.6, restart: true });
        await say(b, [
          'Santa: ¿Por qué insistes? Hablar duele. Equivocarse duele. Yo os quito el dolor.',
          { who: 'Vey', text: 'Y la voz con él.' },
          'Oriol: *(desde la entrada, con una voz rota que hacía años que no usaba)* …¡NO!',
          'Ordo: ¡Ha hablado! Cada voz que le devuelves la debilita. Ahora sus cristales piden *funciones*. Y cuando haga el voto de silencio, esquiva la sentencia.',
        ]);
        await b.banner('Segundo coro', 'Cada estado, su caso', 'cyan');
        e.queue = []; b.chooseIntents();
      }
      if (e && e.hp > 0) santaEstado(b);
    },
    async afterEnemyAttack(b, e, m, outcome) {
      if (!['reaction', 'corrupt'].includes(m.kind) || !b.lastReactionOk || e.hp <= 0) return;
      b.lastReactionOk = false;
      const G = b.G;
      await sleep(250);
      const cut = G.ui.add(el('div', 'cutin', `<div class="tx">echo $voz;<small>una voz devuelta</small></div>`));
      G.audio.play('unsheathe', { vol: 0.9 }); await sleep(1000); cut.remove();
      G.renderer.flash('#fff3cf', 0.35);
      b.fx('fx.spark', e.x, e.y - 40);
      e.posture -= e.postureMax * 0.25;
      b.hitEnemy(e, null, { flat: Math.round(e.max * 0.1), label: 'Voz devuelta' });
    },
    async outro(b) {
      const G = b.G;
      G.audio.music('choir', { fade: 1 });
      await say(b, [
        'La Santa se quiebra como una costra de sal pisada. De dentro salen voces: cientos, todas a la vez, desordenadas, riéndose, llorando, diciendo nombres.',
        'Ordo: Eso, Vey, es el ruido más bonito que he oído en cuatrocientos años.',
      ]);
    },
    drawBack(b, c) {
      const col = { cristal: 'rgba(230,236,255,ALPHA)', salmuera: 'rgba(127,214,232,ALPHA)', velo: 'rgba(243,213,142,ALPHA)' }[b.estado] || 'rgba(230,236,255,ALPHA)';
      glow(c, 380, 130, 230, col, 0.2 + Math.sin(b.t * 2) * 0.05);
    },
    drawFront(b, c) { if (b.introDark) { c.fillStyle = `rgba(0,0,0,${b.introDark})`; c.fillRect(0, 0, W, H); } },
  },

  // ═════════ CAPÍTULO IV · LOS MOLDES ═════════
  gato_sin_clase: {
    async intro(b) {
      await say(b, [
        'El gato del Moldeador salta desde un tejado. Tiene siete colas, luego cinco, luego nueve: se inventa propiedades mientras te mira.',
        'Darío: ¡Es un objeto sin clase! Lo que le preguntes, lo improvisa. Cuando se invente una propiedad, escríbele un molde de verdad.',
      ]);
      await b.banner('El Gato sin Clase', 'Dale un molde a lo que improvisa', 'red');
    },
    challenge(b, e, m, flavor) {
      if (m.id === 'propiedad') return makeChallenge(Math.random() < 0.6 ? 'clases' : 'setter', Math.random, { flavor });
      return null;
    },
    async outro(b) { await say(b, ['El gato se sienta y se lame una pata. Una cola. Una sola. Parece aliviado.', 'Darío: Bien, Mostaza. Ya eres un gato. Con eso basta.']); },
  },

  // El Corcel sin Molde · jefe del Capítulo IV: su armadura es una propiedad; cada reto resuelto es un setter que la baja.
  corcel_sin_molde: {
    async intro(b) {
      const G = b.G;
      b.phase = 1; b.armadura = 3; b.rounds = 0;
      G.audio.music(null, { fade: 0.3 });
      b.introDark = 0.85;
      await sleep(500);
      G.audio.play('giant', { vol: 0.8, rate: 0.9 }); G.renderer.shake(5, 1.2); G.renderer.flash('#ff9a4a', 0.35);
      await sleep(700);
      b.introDark = 0.3;
      await say(b, [
        'Darío: El primer objeto de la Fundición. Su clase decía: «la armadura nunca pasa de 3». La borraron… y la armadura no ha dejado de crecer.',
        'Ordo: Mira su armadura como una *propiedad*: `$this->armadura`. Con 3, tus golpes rebotan. Cada vez que resuelvas su molde roto, es un setter que se la baja.',
        'Darío: Y no le des tiempo: cada pocas vueltas se refunde y la sube otra vez.',
      ]);
      b.introDark = 0;
      G.audio.music('boss', { fade: 0.2, restart: true });
      const cut = G.ui.add(el('div', 'cutin', `<div class="tx">El Corcel sin Molde<small>$this->armadura = 3;</small></div>`));
      G.audio.play('roar', { vol: 0.8, rate: 0.8 }); await sleep(1200); cut.remove();
    },
    moves(b, e) {
      if (b.phase === 1) return e.def.moves.filter(m => m.id !== 'encabritarse');
      return e.def.moves.map(m => m.id === 'instanciar' ? { ...m, w: 1 } : m);
    },
    challenge(b, e, m, flavor) {
      const pool = b.phase === 1 ? ['clases', 'setter', 'clases'] : ['composicion', 'array_objetos', 'setter', 'comparar_objetos'];
      return makeChallenge(pool[Math.floor(Math.random() * pool.length)], Math.random, { flavor: flavor + ` <i>$this->armadura = ${b.armadura};</i>` });
    },
    modifyDamage(b, e, dmg, el0) {
      if (!el0) return dmg;
      return Math.round(dmg * [1.3, 1.0, 0.75, 0.5][b.armadura ?? 3]);
    },
    onDamage(b, e) { if (b.phase === 1 && e.hp / e.max <= 0.5 && e.hp > 0) { b.phase = 2; b.phasePending = 2; } },
    async onRound(b) {
      const G = b.G, e = b.enemies[0];
      if (b.phasePending === 2) {
        b.phasePending = 0;
        G.renderer.flash('#000', 0.5);
        G.audio.music('boss2', { fade: 0.6, restart: true });
        await say(b, [
          'El corcel relincha y de su humo salen siluetas: instancias, copias vacías, sin clase.',
          'Darío: ¡Está haciendo new sin molde! Ahora sus moldes rotos piden *objetos dentro de objetos* y *arrays de objetos*.',
          'Ordo: Y cuando se encabrite, ni se te ocurra parar. Esquiva.',
        ]);
        await b.banner('Segunda forja', 'Objetos que guardan objetos', 'cyan');
        e.queue = [e.def.moves.find(m => m.id === 'instanciar')]; b.chooseIntents();
        return;
      }
      if (!e || e.hp <= 0) return;
      b.rounds = (b.rounds || 0) + 1;
      if (b.rounds % 3 === 0 && b.armadura < 3) {
        b.armadura++;
        b.popup(e.x - 60, e.y - 120, `$this->armadura = ${b.armadura};`, 'status', 'Se refunde');
        G.audio.play('heavy', { vol: 0.5, rate: 1.3 });
      }
    },
    async afterEnemyAttack(b, e, m, outcome) {
      if (!['reaction', 'corrupt'].includes(m.kind) || !b.lastReactionOk || e.hp <= 0) return;
      b.lastReactionOk = false;
      const G = b.G;
      await sleep(250);
      const prev = b.armadura;
      b.armadura = Math.max(0, b.armadura - 1);
      const cut = G.ui.add(el('div', 'cutin', `<div class="tx">setArmadura(${b.armadura});<small>${prev} → ${b.armadura}</small></div>`));
      G.audio.play('unsheathe', { vol: 0.9 }); await sleep(1000); cut.remove();
      G.renderer.flash('#ffd9a0', 0.35);
      b.fx('fx.spark', e.x, e.y - 30);
      b.rounds = 0;
      e.posture -= e.postureMax * 0.25;
      b.hitEnemy(e, null, { flat: Math.round(e.max * 0.08), label: 'Setter' });
    },
    async outro(b) {
      const G = b.G;
      G.audio.music('choir', { fade: 1 });
      await say(b, [
        'La armadura de bronce se abre como un molde al enfriarse. Dentro hay un caballo. Solo un caballo, cansado, que agacha la cabeza y deja que Darío le toque el cuello.',
        'Darío: Ya está. Ya tienes clase otra vez. Ya puedes parar de crecer.',
      ]);
    },
    drawBack(b, c) {
      const k = 0.12 + (b.armadura ?? 3) * 0.05;
      glow(c, 380, 140, 230, b.phase === 2 ? 'rgba(127,214,232,ALPHA)' : 'rgba(255,150,80,ALPHA)', k + Math.sin(b.t * 2) * 0.04);
    },
    drawFront(b, c) { if (b.introDark) { c.fillStyle = `rgba(0,0,0,${b.introDark})`; c.fillRect(0, 0, W, H); } },
  },

  // ═════════ CAPÍTULO V · LA DECLARACIÓN ═════════
  sareth: {
    async intro(b) {
      await say(b, [
        'Sareth: Has llegado. Con tu molde a medio escribir y tus recuerdos en los bolsillos.',
        'Sareth: Te voy a hacer la pregunta que el Compilador me hizo a mí: ¿eres *tú*, o solo alguien *igual* a ti? Si no sabes la diferencia, no hay nada que defender.',
        'Ordo: Cuando pregunte, contesta en PHP. Igual no es lo mismo: `==` mira los datos, `===` mira si es el mismo objeto. Y cuando recolecte… esquiva. Ese unset no se para.',
      ]);
      await b.banner('Sareth, el Recolector', '¿Igual, o el mismo?', 'red');
    },
    challenge(b, e, m, flavor) {
      if (m.id === 'igual_no_mismo') return makeChallenge(['tipado', 'comparar_objetos', 'array_objetos'][Math.floor(Math.random() * 3)], Math.random, { flavor });
      return null;
    },
    async outro(b) {
      await say(b, [
        'Sareth se apoya en la espada. No sangra: se le caen letras, como a una página vieja.',
        'Sareth: …Sabes la diferencia. Bien. Yo la olvidé el día que me borraron.',
      ]);
    },
  },

  // El Compilador Silencioso · jefe final del Libro I: lee, corrige y retira. Solo una Declaración lo detiene.
  compilador: {
    async intro(b) {
      const G = b.G;
      b.phase = 1;
      G.audio.music(null, { fade: 0.5 });
      b.introDark = 1;
      await sleep(900);
      G.renderer.flash('#f3ead2', 0.5);
      b.introDark = 0.5;
      await say(b, [
        'No hay música. No hay viento. No hay nada que hacer ruido.',
        'En el centro del Templo flota una figura enorme y encapuchada. Donde debería tener cara hay una luz fría. Lee un libro sin abrirlo. No tiene boca.',
        'Ordo: …C. S. El Compilador Silencioso. El primer autor del Códice. Dicen que un día dejó de escribir y solo siguió corrigiendo.',
        'Sareth: *(a tu lado, con la espada baja)* Lee tu código antes de que lo escribas. Corrige antes de que te equivoques. Y lo que no tiene clase… lo retira.',
        'Ordo: Tres partes, Vey. Primero *lee*: te pedirá clases. Luego *corrige*: comparar, devolver objetos. Y al final… al final querrá retirarte. Para eso solo hay una respuesta.',
      ]);
      b.introDark = 0;
      G.audio.music('boss2', { fade: 0.4, restart: true });
      const cut = G.ui.add(el('div', 'cutin', `<div class="tx">El Compilador Silencioso<small>// C. S.</small></div>`));
      G.audio.play('magic', { vol: 0.6, rate: 0.7 }); await sleep(1400); cut.remove();
    },
    moves(b, e) {
      if (b.phase === 3) return e.def.moves.map(m => m.id === 'lectura' ? { ...m, w: 3 } : m);
      return e.def.moves;
    },
    challenge(b, e, m, flavor) {
      if (m.id === 'retirar') return declaracionFinal(flavor);
      const pool = b.phase === 1 ? ['clases', 'setter', 'clases'] : ['comparar_objetos', 'tipado', 'array_objetos', 'composicion'];
      return makeChallenge(pool[Math.floor(Math.random() * pool.length)], Math.random, { flavor: flavor + ` <i>${b.phase === 1 ? 'Lee.' : b.phase === 2 ? 'Corrige.' : 'Silencio.'}</i>` });
    },
    modifyDamage(b, e, dmg, el0) {
      if (b.phase === 3 && el0) return Math.round(dmg * (b.lastWasCode ? 1.2 : 0.45));
      return dmg;
    },
    onDamage(b, e) {
      const k = e.hp / e.max;
      if (b.phase === 1 && k <= 0.66 && e.hp > 0) { b.phase = 2; b.phasePending = 2; }
      else if (b.phase === 2 && k <= 0.33 && e.hp > 0) { b.phase = 3; b.phasePending = 3; }
      if (e.hp <= 1 && !b.declared && e.hp > 0) e.hp = 1;
    },
    async onRound(b) {
      const G = b.G, e = b.enemies[0];
      if (b.phasePending === 2) {
        b.phasePending = 0;
        G.renderer.flash('#f3ead2', 0.4);
        await say(b, [
          'El Compilador pasa una página que no existe. En el aire aparecen tachones.',
          'Sareth: Ahora corrige. Te dirá que eres una copia, que devuelves nombres en vez de objetos, que comparas mal. Demuéstrale que no.',
          'Sareth: …Y esta vez no estás solo. *(Levanta la espada.)*',
        ]);
        await b.banner('Segunda parte', 'Corrige', '');
        e.queue = []; b.chooseIntents();
        return;
      }
      if (b.phasePending === 3) {
        b.phasePending = 0;
        G.renderer.flash('#000', 0.6);
        G.audio.music(null, { fade: 0.6 });
        await say(b, [
          'Silencio total. Tus pasos no suenan. Tu espada no suena. El acero apenas le roza.',
          'Ordo: Ahora solo le llega lo que *escribes*. Y va a intentar retirarte. Cuando lo haga, declárate. Es la única línea que no puede corregir.',
        ]);
        await b.banner('Silencio', 'Solo el código suena', 'cyan');
        e.queue = [e.def.moves.find(m => m.id === 'silenciar')]; b.chooseIntents();
        return;
      }
      // Sareth lucha a tu lado desde la segunda parte
      if (b.phase >= 2 && e && e.hp > 2 && !b.declared) {
        const d = Math.max(1, Math.min(e.hp - 2, Math.round(e.max * 0.03)));
        e.hp -= d; b.popup(e.x - 40, e.y - 110, '-' + d, 'status', 'Sareth'); b.refresh();
      }
    },
    async afterEnemyAttack(b, e, m, outcome) {
      const G = b.G;
      if (m.id === 'retirar') {
        if (b.lastReactionOk) {
          b.lastReactionOk = false; b.declared = true;
          await sleep(300);
          const cut = G.ui.add(el('div', 'cutin', `<div class="tx">echo $yo->declarar();<small>Me llamo Vey.</small></div>`));
          G.audio.play('unsheathe', { vol: 1 }); G.audio.music('choir', { fade: 0.4, restart: true }); await sleep(1600); cut.remove();
          G.renderer.flash('#ffffff', 0.7); G.renderer.shake(8, 1);
          b.fx('fx.lightning', e.x - 30, e.y); b.fx('fx.lightning', e.x + 30, e.y); b.fx('fx.spark', e.x, e.y - 60);
          b.hitEnemy(e, null, { flat: e.hp, label: 'Declaración' });
        } else {
          await say(b, ['Ordo: ¡No pasa nada! Sigue aquí. Volverá a intentarlo, y volverás a escribir. Esta vez, despacio.']);
          e.queue = [e.def.moves.find(x => x.id === 'silenciar')]; b.chooseIntents();
        }
        return;
      }
      if (!['reaction', 'corrupt'].includes(m.kind) || !b.lastReactionOk || e.hp <= 2) return;
      b.lastReactionOk = false;
      await sleep(200);
      G.renderer.flash('#fff3cf', 0.3);
      b.fx('fx.spark', e.x, e.y - 50);
      e.posture -= e.postureMax * 0.2;
      b.hitEnemy(e, null, { flat: Math.min(e.hp - 1, Math.round(e.max * 0.08)), label: b.phase === 1 ? 'Leído' : 'Corregido' });
    },
    async outro(b) {
      const G = b.G;
      await say(b, [
        'El Compilador cierra el libro que nunca abrió. Por primera vez en siglos, inclina la cabeza: el gesto de un autor que lee una línea que no habría sabido escribir.',
      ]);
    },
    drawBack(b, c) { glow(c, 380, 120, 260, 'rgba(243,234,210,ALPHA)', (b.phase === 3 ? 0.12 : 0.22) + Math.sin(b.t * 1.5) * 0.04); },
    drawFront(b, c) {
      if (b.introDark) { c.fillStyle = `rgba(0,0,0,${b.introDark})`; c.fillRect(0, 0, W, H); }
      if (b.phase === 3 && !b.declared) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, 0, W, H); }
    },
  },

  // ═════════ EL HEMICICLO DE LAS FORMAS (Desafío I) ═════════
  desbordado: {
    async intro(b) {
      await say(b, [
        'El gato infernal escupe índices: cero, uno, catorce, «Titulares», cero otra vez. Un array de tres niveles le sale por la boca en el orden equivocado.',
        'Ordo: Cuando ataque con la matriz, tendrás que leerla bien: clave, clave, índice. Y cuando se agazape… no pares. Esquiva.',
      ]);
      await b.banner('El Índice Desbordado', 'Sus conjuros son arrays: recórrelos', 'red');
    },
    challenge(b, e, m, flavor) {
      if (m.id === 'matriz') return makeChallenge(Math.random() < 0.5 ? 'multidim' : 'arrays', Math.random, { flavor });
      return null;
    },
    async outro(b) { await say(b, ['El gato se enrosca y se duerme. Los índices, por fin, caen en orden.', 'Ordo: Cero, uno, dos. Qué alivio.']); },
  },
  centinela_caso: {
    async intro(b) {
      await say(b, [
        'Centinela: LUNES. MARTES. MIÉRCOLES. JUEVES. VIERNES. SÁBADO. DOMINGO. TODOS. A LA VEZ.',
        'Ordo: Le quitaron los break. Ejecuta todos sus casos seguidos. Sus barridos azules se paran; su guardia («default») se rompe con golpes pesados.',
      ]);
      await b.banner('El Centinela del Caso', 'Cada caso necesita su break', 'red');
    },
    challenge(b, e, m, flavor) {
      if (m.id === 'caso_final') return makeChallenge(['switch', 'bucles', 'condicionales'][Math.floor(Math.random() * 3)], Math.random, { flavor });
      return null;
    },
    async outro(b) { await say(b, ['Centinela: …break.', 'El esqueleto se detiene en mitad de un paso. Por primera vez en siglos, solo es un día.']); },
  },
  montura: {
    async intro(b) {
      await say(b, [
        'La yegua relincha. Tiene crin de fuego, cascos, velocidad… y ninguna clase que diga qué es.',
        'Miguel: Una instancia que sobrevivió a su molde. Mírala bien: así acaba todo objeto cuyo constructor no guardó nada en $this.',
        'Ordo: Sus ventanas te pedirán formas: clases, constructores, $this. Cuando piafe, prepárate para esquivar.',
      ]);
      await b.banner('La Montura sin Jinete', 'Devuélvele su forma', 'red');
    },
    challenge(b, e, m, flavor) {
      if (m.id === 'sin_this') return makeChallenge(['clases', 'setter', 'composicion'][Math.floor(Math.random() * 3)], Math.random, { flavor });
      return null;
    },
    async outro(b) {
      await say(b, ['La yegua se queda quieta. Sus llamas se vuelven tinta y la tinta escribe, despacio, en el suelo: _class Corcel { … }_', 'Miguel: Ya tiene molde. Ya puede descansar.']);
    },
  },
  tribunal: {
    async intro(b) {
      const G = b.G;
      b.phase = 1;
      G.audio.music(null, { fade: 0.3 });
      b.introDark = 0.9;
      await sleep(500);
      G.audio.play('giant', { vol: 0.9, rate: 0.6 }); G.renderer.shake(5, 1.2);
      await sleep(700);
      b.introDark = 0.35;
      await say(b, [
        'Miguel: Lo construí después de Sareth. Cuatro partes, como mi examen. Y una ampliación, porque el mundo siempre pide una más.',
        'Miguel: No le interesa lo que recuerdas. Te pedirá que construyas. Si tus formas se sostienen con cualquier objeto que les des, caerá.',
        'Miguel: Y cuando delibere, no te asustes. Escribe. Es lo único que sabes hacer que él no puede borrar.',
      ]);
      b.introDark = 0;
      G.audio.music('boss', { fade: 0.2, restart: true });
      const cut = G.ui.add(el('div', 'cutin', `<div class="tx">El Tribunal de las Formas<small>class Tribunal extends Prueba</small></div>`));
      G.audio.play('roar', { vol: 0.9 }); await sleep(1200); cut.remove();
    },
    moves(b, e) {
      const ms = e.def.moves;
      if (b.phase === 1) return ms.filter(m => ['parte1', 'garra_t', 'barrido_t'].includes(m.id));
      if (b.phase === 2) return ms.filter(m => ['parte1', 'garra_t', 'barrido_t', 'aplastar'].includes(m.id));
      return ms.map(m => m.id === 'deliberar' ? { ...m, w: 2 } : m).filter(m => m.id !== 'veredicto');
    },
    challenge(b, e, m, flavor) {
      if (m.id === 'veredicto') return veredicto(flavor);
      const pool = b.phase === 1 ? ['clases', 'composicion'] : b.phase === 2 ? ['setter', 'comparar_objetos', 'array_objetos'] : ['tipado', 'array_objetos', 'comparar_objetos'];
      return makeChallenge(pool[Math.floor(Math.random() * pool.length)], Math.random, { flavor: flavor + ` <i>Parte ${b.phase === 1 ? 'I' : b.phase === 2 ? 'II' : 'III–IV'}.</i>` });
    },
    modifyDamage(b, e, dmg) {
      if (b.phase === 3) return Math.round(dmg * (b.lastWasCode ? 1.4 : 0.6));
      return dmg;
    },
    onDamage(b, e) {
      const k = e.hp / e.max;
      if (b.phase === 1 && k <= 0.7 && e.hp > 0) { b.phase = 2; b.phasePending = 2; }
      else if (b.phase === 2 && k <= 0.35 && e.hp > 0) { b.phase = 3; b.phasePending = 3; }
    },
    async onRound(b) {
      const G = b.G;
      if (b.phasePending === 2) {
        b.phasePending = 0;
        G.audio.play('roar', { vol: 0.9 }); G.renderer.shake(6, 0.8); G.renderer.flash('#c9a45c', 0.3);
        await say(b, ['Miguel: Segunda parte. Ya no basta con que exista: ahora tiene que decidir. Setters, comparaciones… y devolver el objeto, no su nombre.']);
        await b.banner('Parte II', 'Métodos que deciden', '');
        b.enemies[0].queue = []; b.chooseIntents();
      } else if (b.phasePending === 3) {
        b.phasePending = 0;
        G.renderer.flash('#000', 0.5);
        G.audio.music('boss2', { fade: 0.6, restart: true });
        await say(b, ['Miguel: Partes tres y cuatro. Ahora solo le hiere de verdad lo que escribes: tus golpes rebotan en la toga, tu código no.', 'Ordo: ¡Va a deliberar! Cuando dicte el Veredicto, cuenta bien. Si aciertas, el Veredicto será el suyo.']);
        await b.banner('Partes III y IV', 'Tu código hiere más que tu acero', 'cyan');
        const e = b.enemies[0];
        e.queue = [e.def.moves.find(m => m.id === 'deliberar')]; b.chooseIntents();
      }
    },
    async afterEnemyAttack(b, e, m, outcome) {
      if (m.id === 'veredicto' && (outcome === 'dodge' || outcome === 'perfect') && e.hp > 0) {
        const G = b.G;
        await sleep(300);
        const cut = G.ui.add(el('div', 'cutin', `<div class="tx">Veredicto invertido<small>return $aprobadas;</small></div>`));
        G.audio.play('unsheathe', { vol: 0.9 }); await sleep(1100); cut.remove();
        G.renderer.flash('#f3d58e', 0.4);
        b.fx('fx.lightning', e.x - 30, e.y + 4); b.fx('fx.lightning', e.x + 30, e.y + 4);
        b.hitEnemy(e, null, { flat: Math.round(e.max * 0.28), label: 'Veredicto' });
      }
    },
    async outro(b) {
      const G = b.G;
      G.audio.music('choir', { fade: 1 });
      await say(b, [
        'El Tribunal se arrodilla. Sus cuatro partes se separan como las hojas de un examen corregido, y todas llevan la misma nota escrita al margen.',
        'Miguel: …Se sostiene.',
      ]);
    },
    drawBack(b, c) {
      const k = b.phase === 3 ? 0.32 : 0.18;
      glow(c, 380, 140, 230, b.phase === 3 ? 'rgba(127,214,232,ALPHA)' : 'rgba(201,164,92,ALPHA)', k + Math.sin(b.t * 2) * 0.05);
    },
    drawFront(b, c) { if (b.introDark) { c.fillStyle = `rgba(0,0,0,${b.introDark})`; c.fillRect(0, 0, W, H); } },
  },
};

// La Santa de Sal cambia de estado cada ronda (como los case de un switch) y lo anuncia
const SANTA_ESTADOS = { cristal: 'Débil a los golpes', salmuera: 'Débil al rayo', velo: 'Débil a la luz' };
function santaEstado(b, first) {
  const ks = Object.keys(SANTA_ESTADOS).filter(k => first || k !== b.estado);
  b.estado = ks[Math.floor(Math.random() * ks.length)];
  const e = b.enemies[0];
  if (e) b.popup(e.x - 70, e.y - 110, `case '${b.estado}':`, 'status', SANTA_ESTADOS[b.estado]);
}

// La Declaración final: la clase de Vey ya está escrita (la escribiste en el atril); falta crearte y decirlo
function declaracionFinal(flavor) {
  const CLS = 'class Vey {\n    public $nombre;\n    public $recuerdos = [];\n    public function __construct($nombre) {\n        $this->nombre = $nombre;\n    }\n    public function recordar($texto) {\n        $this->recuerdos[] = $texto;\n    }\n    public function declarar() {\n        return "Me llamo " . $this->nombre . " y recuerdo " . count($this->recuerdos) . " cosas.";\n    }\n}\n';
  return {
    concepts: ['clases'], title: 'Declárate', expectedTime: 45,
    prompt: `${flavor} El Compilador va a retirarte del programa. Tu clase ya existe. Créate (<code>$yo</code>, con tu nombre), dale <em>dos</em> recuerdos y muestra <code>$yo->declarar()</code>.`,
    starter: CLS + '█',
    check: (r, code) => {
      if (r.error) return { ok: false, msg: r.error.phpMessage };
      if (!/new\s+Vey\s*\(/.test(code)) return { ok: false, msg: 'Créate: <code>$yo = new Vey("Vey");</code>' };
      if (!/->declarar\s*\(/.test(code)) return { ok: false, msg: 'Llama a declarar(): <code>echo $yo->declarar();</code>' };
      return /Me llamo .+ y recuerdo 2 cosas\./.test(r.output) ? { ok: true, msg: 'Declarado.' } : { ok: false, msg: `Sale «${r.output.trim()}». Dale exactamente dos recuerdos con recordar().` };
    },
    hints: ['Cuatro líneas: new, dos recordar y echo.', CLS.replace(/->/g, '-&gt;').replace(/^/, '<code>') + '$yo = new Vey("Vey");\n$yo-&gt;recordar("Hola, mundo");\n$yo-&gt;recordar("Las siete en punto");\necho $yo-&gt;declarar();</code>'],
  };
}

// El Veredicto: la Parte IV del examen, dentro del combate
function veredicto(flavor) {
  const notas = Array.from({ length: 5 }, () => Math.floor(Math.random() * 10) + 1);
  return {
    concepts: ['tipado', 'array_objetos'], title: 'El Veredicto', expectedTime: 55,
    prompt: `${flavor}<br>El Tribunal guarda objetos <code>Prueba</code> en <code>$pruebas</code>. Completa <code>contarAprobadas()</code>: recorre el array y <em>devuelve</em> cuántas tienen <code>nota &gt;= 5</code>. Se probará también con otras notas.`,
    starter: `class Prueba {\n    public $nota;\n    public function __construct($nota) { $this->nota = $nota; }\n}\nclass Tribunal {\n    public $pruebas = [];\n    public function agregar(Prueba $p) { $this->pruebas[] = $p; }\n    public function contarAprobadas() {\n        █\n    }\n}\n$t = new Tribunal();\n${notas.map(n => `$t->agregar(new Prueba(${n}));`).join('\n')}\necho $t->contarAprobadas();`,
    check: (r, code) => {
      if (r.error) return { ok: false, msg: r.error.message };
      const exp = notas.filter(n => n >= 5).length;
      if (r.output.trim() !== String(exp)) return { ok: false, msg: `Devuelve ${r.output.trim() || 'nada'}; hay ${exp} aprobadas.` };
      const alt = code.replace(/\$t->agregar\(new Prueba\(\d+\)\);/g, '').replace(/echo \$t->contarAprobadas\(\);/, '$t->agregar(new Prueba(5)); $t->agregar(new Prueba(4)); $t->agregar(new Prueba(10)); echo $t->contarAprobadas();');
      const r2 = runPHP(alt);
      if (r2.error || r2.output.trim() !== '2') return { ok: false, msg: 'Con otras notas (5, 4, 10) no devuelve 2: ¿usas >= 5 y return?' };
      return { ok: true, msg: 'El veredicto es tuyo.' };
    },
    hints: ['Un contador a 0, un foreach por <code>$this-&gt;pruebas</code> y <code>return</code> al final.', '<code>$n = 0;\nforeach ($this-&gt;pruebas as $p) {\n    if ($p-&gt;nota &gt;= 5) {\n        $n++;\n    }\n}\nreturn $n;</code>'],
  };
}
