// Retos rápidos del Capítulo III · Las Salinas Mudas: funciones de texto, explode/implode y switch.
// Misma convención que challenges.js: la última pista contiene la solución completa.
import { runPHP } from '../lang/php/interpreter.js';

const pick = (rng, a) => a[Math.floor(rng() * a.length)];
const ok = (m) => ({ ok: true, msg: m }), no = (m) => ({ ok: false, msg: m });
const emsg = (r) => r.error.code === 'timeout' ? 'El bucle no termina nunca.' : (r.error.phpMessage || r.error.message || 'Error');
const VOCES = ['oriol', 'nadia', 'bruno', 'salma', 'teo', 'irene'];
const SAL = ['salmuera', 'cristal', 'silencio', 'marea', 'costra'];

export const STRINGS = {
  cadenas: [
    (rng, ctx) => { const v = pick(rng, VOCES); return {
      title: 'Devuélvele la voz', prompt: `${ctx.flavor} Muestra <code>$nombre</code> (ahora «${v}») en mayúsculas, seguido de un espacio y su número de letras entre paréntesis. Ejemplo: <em>ORIOL (5)</em>.`,
      vars: { nombre: v }, showVars: true, starter: 'echo █;',
      check: (r, code) => {
        if (r.error) return no(emsg(r));
        if (!/strtoupper/.test(code) || !/strlen/.test(code)) return no('Usa strtoupper y strlen.');
        const exp = `${v.toUpperCase()} (${v.length})`;
        if (r.output.trim() !== exp) return no(`Sale «${r.output.trim()}»; debería salir «${exp}».`);
        const o = runPHP(code, { vars: { nombre: 'sal' } });
        return o.output.trim() === 'SAL (3)' ? ok('La voz suena entera.') : no('Con otro nombre no funciona: usa la variable, no el texto.');
      },
      hints: ['Une con el punto: <code>strtoupper($nombre) . " (" . ...</code>', '<code>echo strtoupper($nombre) . " (" . strlen($nombre) . ")";</code>'], expectedTime: 30 }; },
    (rng, ctx) => { const w = pick(rng, SAL); const roto = w.replace(/a/g, '*'); return {
      title: 'Quita la sal', prompt: `${ctx.flavor} La sal ha tapado todas las <em>a</em> de <code>$palabra</code> («${roto}») con asteriscos. Muéstrala limpia con <code>str_replace</code>.`,
      vars: { palabra: roto }, showVars: true, starter: 'echo str_replace(█);',
      check: (r, code) => {
        if (r.error) return no(emsg(r));
        if (!/str_replace/.test(code)) return no('Usa str_replace.');
        return r.output.trim() === w ? ok('La palabra respira.') : no(`Sale «${r.output.trim()}»; debería salir «${w}». El orden es: buscar, poner, texto.`);
      },
      hints: ['<code>str_replace("*", "a", $palabra)</code>: primero lo que buscas, luego lo que pones.', '<code>echo str_replace("*", "a", $palabra);</code>'], expectedTime: 25 }; },
  ],
  explode: [
    (rng, ctx) => { const xs = [pick(rng, VOCES), pick(rng, SAL), pick(rng, VOCES.slice().reverse())]; return {
      title: 'Parte el pregón', prompt: `${ctx.flavor} <code>$pregon</code> («${xs.join('|')}») separa sus palabras con <code>|</code>. Pártelo con <code>explode</code> y únelo con <code>implode</code> usando un espacio.`,
      vars: { pregon: xs.join('|') }, showVars: true, starter: '$partes = explode(█);\necho implode( );',
      check: (r, code) => {
        if (r.error) return no(emsg(r));
        if (!/explode/.test(code) || !/implode/.test(code)) return no('Usa explode y luego implode.');
        return r.output.trim() === xs.join(' ') ? ok('El pregón se oye claro.') : no(`Sale «${r.output.trim()}»; debería salir «${xs.join(' ')}».`);
      },
      hints: ['<code>explode("|", $pregon)</code> devuelve un array.', '<code>$partes = explode("|", $pregon);\necho implode(" ", $partes);</code>'], expectedTime: 28 }; },
    (rng, ctx) => { const n = 2 + Math.floor(rng() * 4); const f = Array.from({ length: n }, (_, i) => SAL[(i + Math.floor(rng() * 5)) % SAL.length]).join(' '); return {
      title: 'Cuenta las palabras', prompt: `${ctx.flavor} ¿Cuántas palabras tiene <code>$frase</code>? Pártela por los espacios y muestra cuántas partes salen con <code>count</code>.`,
      vars: { frase: f }, showVars: true, starter: 'echo count(█);',
      check: (r, code) => {
        if (r.error) return no(emsg(r));
        if (!/explode/.test(code)) return no('Parte la frase con explode.');
        if (r.output.trim() !== String(n)) return no(`Sale «${r.output.trim()}»; debería salir ${n}.`);
        const o = runPHP(code, { vars: { frase: 'una dos' } });
        return o.output.trim() === '2' ? ok('Contadas.') : no('Con otra frase no funciona: usa $frase.');
      },
      hints: ['<code>explode(" ", $frase)</code> parte por los espacios.', '<code>echo count(explode(" ", $frase));</code>'], expectedTime: 22 }; },
  ],
  switch: [
    (rng, ctx) => { const e = pick(rng, ['cristal', 'salmuera', 'velo']); const MAP = { cristal: 'golpe', salmuera: 'rayo', velo: 'luz' }; return {
      title: 'Según su estado', prompt: `${ctx.flavor} Con un <code>switch</code> sobre <code>$estado</code> (ahora «${e}»): <em>cristal</em> → muestra <em>golpe</em>; <em>salmuera</em> → <em>rayo</em>; <em>velo</em> → <em>luz</em>; cualquier otro → <em>esperar</em>.`,
      vars: { estado: e }, showVars: true, starter: 'switch ($estado) {\n    case "cristal":\n        echo "golpe";\n        break;\n    █\n}',
      check: (r, code) => {
        if (r.error) return no(emsg(r));
        if (!/switch/.test(code)) return no('Usa switch.');
        for (const [k, v] of Object.entries({ ...MAP, niebla: 'esperar' })) {
          const o = runPHP(code, { vars: { estado: k } });
          if (o.output.trim() !== v) return no(`Con $estado = "${k}" sale «${o.output.trim()}»; debería salir «${v}». ¿Falta un break o el default?`);
        }
        return ok('Cada estado, su respuesta.');
      },
      hints: ['Cada <code>case</code> termina con <code>break;</code>. Lo demás va en <code>default:</code>.', '<code>switch ($estado) {\n    case "cristal":\n        echo "golpe";\n        break;\n    case "salmuera":\n        echo "rayo";\n        break;\n    case "velo":\n        echo "luz";\n        break;\n    default:\n        echo "esperar";\n}</code>'], expectedTime: 40 }; },
  ],
};
