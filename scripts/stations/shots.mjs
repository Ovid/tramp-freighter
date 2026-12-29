/** @fileoverview Takes the five pictures of each station. usage: node shots.mjs ROUND [id ...]  Pictures go to shots/ROUND/ */
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { open } from './cdp.mjs';
const [round, ...some] = process.argv.slice(2),
  ids = some.length ? some : [0, 7, 32, 5],
  dir = `${import.meta.dirname}/shots/${round}`;
if (!round) {
  console.error('usage: node shots.mjs ROUND [id ...]');
  process.exit(2);
}
mkdirSync(dir, { recursive: true });
const p = await open({ query: `?id=${ids[0]}&t=0`, scale: 1.5 });
for (const id of ids) {
  const shot = async (name, o) => {
    await p.ev(
      `viewer.set(${JSON.stringify({ id: String(id), frame: 'desktop', t: 3, ...o })}).then(() => 1)`
    );
    await p.wait(250);
    await p.snap(`${dir}/${id}-${name}.png`);
  };
  await shot('opening', {});
  await shot('half', { turn: 180 });
  // Turn sideways in small steps until the sun's middle is inside the old square and nothing hides it
  const at = await p.ev(
      `(() => { const [az] = viewer.st.sun; const side = 12; return az > 0 ? az - 180 + side : az + 180 - side; })()`
    ),
    turn = await p.ev(`viewer.st.sunTurn ?? ${at}`);
  await shot('sun', { turn });
  console.log(id, 'sun in view after a sideways turn of', turn, 'degrees');
  await shot('black', { black: true });
  await p.ev('viewer.black(false)');
  await shot('phone', { frame: 'phone' });
  execFileSync('magick', [
    `${dir}/${id}-phone.png`,
    '-gravity',
    'north',
    '-crop',
    '630x560+0+0',
    '+repage',
    `${dir}/${id}-phone.png`,
  ]);
  execFileSync('magick', [
    'montage',
    ...['opening', 'half', 'sun', 'black'].map((n) => `${dir}/${id}-${n}.png`),
    '-tile',
    '2x2',
    '-geometry',
    '1000x+4+4',
    '-background',
    '#444',
    `${dir}/${id}-sheet.png`,
  ]);
}
console.log('console errors:', p.errors.length ? p.errors.slice(0, 6) : 'none');
await p.close();
process.exit(p.errors.length ? 1 : 0);
