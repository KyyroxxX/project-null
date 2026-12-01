// Puzles del Capítulo III · Las Salinas Mudas. Separados del mundo para probarlos sin navegador (tests/chapter3.js).
// Cada comprobación vuelve a ejecutar el código con otros datos: escribir la salida a mano no basta.
import { runPHP } from '../lang/php/interpreter.js';

const run = (code, vars) => runPHP(code, { vars, maxSteps: 30000 });
const err = (r) => ({ ok: false, msg: r.error.code === 'timeout' ? 'El bucle no termina nunca.' : (r.error.phpMessage || r.error.message || 'Error al ejecutar.') });
const lines = (s) => String(s).split(/<br\s*\/?>|\n/i).map(x => x.trim()).filter(Boolean);
const fixName = (s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

export const TASKS = {
  // Oriol escribe en su pizarra de sal: la sal ha tapado letras
  mensaje: {
    kicker: 'Salinas · La pizarra de Oriol', title: 'Quitar la sal', concepts: ['cadenas'], expectedTime: 100,
    prompt: `Oriol no puede hablar; escribe. Pero la sal se mete en todo: ha cambiado cada <em>a</em> por <code>*</code> y cada <em>e</em> por <code>#</code>.<br>Muestra <code>$mensaje</code> limpio usando <code>str_replace</code>. Se comprobará con otros mensajes.`,
    vars: { mensaje: 'L* s*l s# ll#vó nu#str*s voc#s' }, showVars: true, starter: '$limpio = str_replace(█);\necho $limpio;',
    check: (res, code) => {
      if (res.error) return err(res);
      if (!/str_replace/.test(code)) return { ok: false, msg: 'Usa str_replace.' };
      for (const [m, exp] of [['L* s*l s# ll#vó nu#str*s voc#s', 'La sal se llevó nuestras voces'], ['#scrib# *quí', 'escribe aquí'], ['n*d*', 'nada']]) {
        const o = run(code, { mensaje: m });
        if (o.error) return err(o);
        if (o.output.trim() !== exp) return { ok: false, msg: `Con «${m}» sale «${o.output.trim()}»; debería salir «${exp}». ¿Has quitado las dos marcas?` };
      }
      return { ok: true, msg: 'Oriol asiente, muy deprisa.' };
    },
    hints: ['str_replace(buscar, poner, texto). Necesitas dos sustituciones: puedes anidarlas o hacerlas en dos pasos.', 'También acepta arrays: <code>str_replace(["*", "#"], ["a", "e"], $mensaje)</code>.', '<code>$limpio = str_replace(["*", "#"], ["a", "e"], $mensaje);\necho $limpio;</code>'],
  },
  // Las lápidas: los nombres están escritos de cualquier manera
  lapida: {
    kicker: 'Salinas · Las lápidas', title: 'Nombres bien escritos', concepts: ['cadenas'], expectedTime: 90,
    prompt: `Cada lápida guarda un nombre que la sal ha desordenado: mayúsculas y minúsculas al azar. Muestra <code>$nombre</code> con la <em>primera letra en mayúscula y el resto en minúscula</em>.<br>Se comprobará con varias lápidas.`,
    vars: { nombre: 'sAlMA' }, showVars: true, starter: 'echo █;',
    check: (res, code) => {
      if (res.error) return err(res);
      for (const n of ['sAlMA', 'ORIOL', 'teo', 'nAdIa']) {
        const o = run(code, { nombre: n });
        if (o.error) return err(o);
        if (o.output.trim() !== fixName(n)) return { ok: false, msg: `Con «${n}» sale «${o.output.trim()}»; debería salir «${fixName(n)}».${/ucfirst/.test(code) && !/strtolower/.test(code) ? ' ucfirst solo toca la primera: el resto sigue igual.' : ''}` };
      }
      return { ok: true, msg: 'Las lápidas se ordenan.' };
    },
    hints: ['Primero todo a minúsculas con <code>strtolower</code>; después la primera a mayúscula con <code>ucfirst</code>.', 'Las funciones se pueden anidar: la de dentro se ejecuta primero.', '<code>echo ucfirst(strtolower($nombre));</code>'],
  },
  // El último pregón de Oriol, partido por la sal
  pregon: {
    kicker: 'Salinas · El último pregón', title: 'Partir y numerar', concepts: ['explode', 'arrays'], expectedTime: 110,
    prompt: `El último pregón de Oriol quedó escrito en un solo texto, con las noticias separadas por <code>|</code>.<br>Pártelo con <code>explode</code> y muestra cada noticia numerada desde 1, en su línea:<pre>1. Llega la marea<br>2. ...</pre>`,
    vars: { pregon: 'Llega la marea|Se vende sal|Nadie habla' }, showVars: true, starter: '$noticias = explode(█);\nforeach ($noticias as $i => $n) {\n    \n}',
    check: (res, code) => {
      if (res.error) return err(res);
      if (!/explode/.test(code)) return { ok: false, msg: 'Parte el texto con explode.' };
      for (const p of ['Llega la marea|Se vende sal|Nadie habla', 'Uno|Dos']) {
        const o = run(code, { pregon: p });
        if (o.error) return err(o);
        const exp = p.split('|').map((x, i) => `${i + 1}. ${x}`);
        const got = lines(o.output);
        if (got.join('|') !== exp.join('|')) return { ok: false, msg: `Sale «${got.join(' / ')}». Debería salir «${exp.join(' / ')}». Recuerda que el índice empieza en 0.` };
      }
      return { ok: true, msg: 'Se lee el pregón entero.' };
    },
    hints: ['<code>explode("|", $pregon)</code> devuelve un array; el foreach te da el índice <code>$i</code>, que empieza en 0.', 'Muestra <code>($i + 1)</code>, un punto, un espacio y la noticia, y termina con <code>&lt;br&gt;</code>.', '<code>$noticias = explode("|", $pregon);\nforeach ($noticias as $i =&gt; $n) {\n    echo ($i + 1) . ". " . $n . "&lt;br&gt;";\n}</code>'],
  },
  // El cepillo de ofrendas de la Capilla: switch con casos agrupados
  ofrendas: {
    kicker: 'Capilla · El cepillo de ofrendas', title: 'Lo que la Santa acepta', concepts: ['switch'], expectedTime: 120,
    prompt: `El cepillo de la Capilla solo se abre con la ofrenda correcta. Con un <code>switch</code> sobre <code>$ofrenda</code>:<pre>"silencio" o "sal"  → aceptada
"palabra"            → rechazada
cualquier otra cosa  → desconocida</pre>Agrupa los dos primeros casos sin repetir el echo.`,
    vars: { ofrenda: 'sal' }, showVars: true, starter: 'switch ($ofrenda) {\n    █\n}',
    check: (res, code) => {
      if (res.error) return err(res);
      if (!/switch/.test(code)) return { ok: false, msg: 'Usa switch.' };
      if ((code.match(/aceptada/g) || []).length > 1) return { ok: false, msg: 'Agrupa los casos: dos case seguidos comparten el mismo bloque.' };
      for (const [k, v] of [['silencio', 'aceptada'], ['sal', 'aceptada'], ['palabra', 'rechazada'], ['pan', 'desconocida']]) {
        const o = run(code, { ofrenda: k });
        if (o.error) return err(o);
        if (o.output.trim() !== v) return { ok: false, msg: `Con "${k}" sale «${o.output.trim()}»; debería salir «${v}».${o.output.trim().startsWith(v) ? ' Falta un break.' : ''}` };
      }
      return { ok: true, msg: 'El cepillo se abre.' };
    },
    hints: ['Dos <code>case</code> seguidos sin nada entre ellos ejecutan el mismo bloque.', 'Cada bloque termina en <code>break;</code> y el resto va en <code>default:</code>.', '<code>switch ($ofrenda) {\n    case "silencio":\n    case "sal":\n        echo "aceptada";\n        break;\n    case "palabra":\n        echo "rechazada";\n        break;\n    default:\n        echo "desconocida";\n}</code>'],
  },
  // El registro de voces: explode, arreglar cada nombre e implode
  voces: {
    kicker: 'Capilla · El registro de voces', title: 'Devolver los nombres', concepts: ['explode', 'cadenas'], expectedTime: 150,
    prompt: `La Santa guarda las voces que se llevó en una sola línea, separadas por comas y mal escritas.<br>Parte <code>$lista</code>, arregla cada nombre (primera en mayúscula, resto en minúscula), guárdalos en <code>$bien</code> y muéstralos unidos con <code>", "</code> usando <code>implode</code>.`,
    vars: { lista: 'ORIOL,nadia,BrUnO' }, showVars: true, starter: '$bien = [];\nforeach (explode(█) as $n) {\n    \n}\necho implode(", ", $bien);',
    check: (res, code) => {
      if (res.error) return err(res);
      if (!/explode/.test(code) || !/implode/.test(code)) return { ok: false, msg: 'Usa explode para partir e implode para unir.' };
      for (const l of ['ORIOL,nadia,BrUnO', 'teo,SALMA']) {
        const o = run(code, { lista: l });
        if (o.error) return err(o);
        const exp = l.split(',').map(fixName).join(', ');
        if (o.output.trim() !== exp) return { ok: false, msg: `Con «${l}» sale «${o.output.trim()}»; debería salir «${exp}».` };
      }
      return { ok: true, msg: 'Tres nombres, tres voces.' };
    },
    hints: ['<code>explode(",", $lista)</code>; dentro del foreach, añade al array con <code>$bien[] = ...;</code>', 'El nombre arreglado: <code>ucfirst(strtolower($n))</code>.', '<code>$bien = [];\nforeach (explode(",", $lista) as $n) {\n    $bien[] = ucfirst(strtolower($n));\n}\necho implode(", ", $bien);</code>'],
  },
  // El atril de la Santa: una función que devuelve la voz
  pronunciar: {
    kicker: 'Capilla · El atril de la Santa', title: 'Una función que devuelve la voz', concepts: ['funciones', 'cadenas'], expectedTime: 150,
    prompt: `La Santa cristaliza las voces metiendo sal entre las letras: <em>O*R*I*O*L</em>.<br>Escribe la función <code>pronunciar($voz)</code> que <em>devuelva</em> la voz limpia: sin asteriscos, con la primera en mayúscula y el resto en minúscula (<em>Oriol</em>).<br>Se llamará con muchas voces.`,
    starter: 'function pronunciar($voz) {\n    █\n}',
    check: (res, code) => {
      if (res.error) return err(res);
      if (!/function\s+pronunciar\s*\(/.test(code)) return { ok: false, msg: 'La función tiene que llamarse pronunciar.' };
      if (!/return/.test(code)) return { ok: false, msg: 'Falta return: la Santa necesita que la voz se devuelva, no que se muestre.' };
      const o = run(code + '\necho pronunciar("O*R*I*O*L") . "|" . pronunciar("n*A*d*I*a") . "|" . pronunciar("TEO");');
      if (o.error) return err(o);
      return o.output === 'Oriol|Nadia|Teo' ? { ok: true, msg: 'Las voces vuelven a sonar.' } : { ok: false, msg: `pronunciar devuelve «${o.output.replace(/\|/g, '», «')}»; debería devolver «Oriol», «Nadia» y «Teo».` };
    },
    hints: ['Tres pasos: quitar los <code>*</code> con str_replace, pasar a minúsculas y poner la primera en mayúscula.', 'Puedes anidarlo todo en el return.', '<code>function pronunciar($voz) {\n    return ucfirst(strtolower(str_replace("*", "", $voz)));\n}</code>'],
  },
};
