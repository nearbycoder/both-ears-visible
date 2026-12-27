import { copyFile, mkdir } from 'node:fs/promises';
await mkdir('public/fonts', { recursive: true });
for (const [family, weight, variable] of [
  ['lilita-one', 400],
  ['barlow-condensed', 700],
  ['dm-sans', 'wght', true],
  ['space-mono', 700],
]) {
  const dir = 'node_modules/@fontsource' + (variable ? '-variable' : '') + '/' + family;
  await copyFile(dir + '/LICENSE', 'public/fonts/' + family + '-OFL.txt');
  await copyFile(
    dir + '/files/' + family + '-latin-' + weight + '-normal.woff2',
    'public/fonts/' + family + '.woff2'
  );
}
