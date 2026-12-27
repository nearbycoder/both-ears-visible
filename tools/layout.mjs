// @repr(C) has no padding between consecutive doubles. Derive the JS view
// from Blood at build time and fail if another field type slips in.
import { readFileSync, writeFileSync } from 'node:fs';
const source = readFileSync(new URL('../engine/booth.blood', import.meta.url), 'utf8');
const game = source
  .match(/pub struct Game \{([^}]+)\}/)[1]
  .trim()
  .split('\n');
const names = game.map(line => {
  const match = line.trim().match(/^(\w+): f64 = 0\.0$/);
  if (!match) throw new Error('Unexpected Game field: ' + line);
  return match[1];
});
const result =
  '// Generated from engine/booth.blood by tools/layout.mjs\n' +
  "export const FIELDS = '" +
  names.join(' ') +
  "'.split(' ');\n";
writeFileSync(new URL('../public/play/layout.js', import.meta.url), result);
