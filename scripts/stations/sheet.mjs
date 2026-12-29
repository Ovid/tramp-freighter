/** @fileoverview One sheet: each model beside its painting and a portrait. usage: node sheet.mjs */
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { open } from './cdp.mjs';
const D = import.meta.dirname,
  b = `${D}/build/`,
  p = await open({
    width: 1500,
    height: 1010,
    scale: 1.5,
    query: '?id=0&t=3&bare=1',
  }),
  args = [];
for (const [id, npc] of [
  [0, 'cole_sol'],
  [7, 'whisper_sirius'],
  [32, 'tanaka_barnards'],
  [5, 'liu_wolf359'],
]) {
  await p.ev(
    `viewer.set({ id: '${id}', frame: 'desktop', t: 3 }).then(() => 1)`
  );
  await p.wait(300);
  const s = await p.ev(
    '(() => { const r = document.getElementById("stage").getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; })()'
  );
  await p.snap(`${b}m${id}.png`, s);
  args.push(
    `${b}m${id}.png`,
    `${D}/../../public/portraits/scene/station_${id}.webp`,
    `${D}/../../public/portraits/npc/${npc}.webp`
  );
}
mkdirSync(`${D}/shots`, { recursive: true });
execFileSync('magick', [
  'montage',
  ...args,
  '-tile',
  '6x2',
  '-resize',
  '640x640',
  '-geometry',
  '640x640+5+5',
  '-background',
  '#0a0e0b',
  `${D}/shots/contact-sheet.png`,
]);
await p.close();
if (p.errors.length) console.log('console errors:', p.errors);
process.exit(p.errors.length ? 1 : 0);
