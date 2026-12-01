// Genera src/ui/itemIcons.js a partir de los SVG de assets/icons/items (game-icons.net, CC-BY 3.0).
// Quita el fondo negro de cada icono y une sus trazos en un solo path que se pinta con currentColor.
// Uso: node tools/build-item-icons.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const dir = new URL('../assets/icons/items/', import.meta.url);
const map = readFileSync(new URL('./item-icons.txt', import.meta.url), 'utf8').trim().split(/\r?\n/).map(l => l.trim().split(/\s+/));
const out = {};
for (const [id, path] of map) {
  const file = path.split('/').pop() + '.svg';
  const svg = readFileSync(new URL(file, dir), 'utf8');
  const ds = [...svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map(m => m[1]).filter(d => d !== 'M0 0h512v512H0z');
  if (!ds.length) throw new Error('sin trazos: ' + file);
  out['it_' + id] = ds.join(' ');
}
writeFileSync(new URL('../src/ui/itemIcons.js', import.meta.url),
  '// Generado por tools/build-item-icons.mjs. Iconos de objetos de game-icons.net (CC-BY 3.0). Ver CREDITS.md.\n' +
  'export const ITEM_ICONS = ' + JSON.stringify(out) + ';\n');
console.log(Object.keys(out).length + ' iconos de objeto');
void readdirSync;
