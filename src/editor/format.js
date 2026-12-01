// Representación legible (estilo PHP) de valores JS que el mundo inyecta como variables.
export function formatValue(v) {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'string') return `"${v}"`;
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (Array.isArray(v)) return '[' + v.map(formatValue).join(', ') + ']';
  if (typeof v === 'object') return '[' + Object.entries(v).map(([k, x]) => `"${k}" => ${formatValue(x)}`).join(', ') + ']';
  return String(v);
}
