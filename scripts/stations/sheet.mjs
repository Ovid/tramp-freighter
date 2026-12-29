/** @fileoverview One sheet: each model beside its painting and a portrait. usage: node sheet.mjs [id ...] */
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { open } from './cdp.mjs';
import { BUILT, LIST, picked } from './ids.mjs';
const D = import.meta.dirname,
  b = `${D}/build/`,
  ids = picked(),
  p = await open({
    width: 1500,
    height: 1010,
    scale: 1.5,
    query: `?id=${ids[0]}&t=3&bare=1`,
  }),
  args = [];
for (const id of ids) {
  const npc = LIST.find((s) => s.id === id).who?.[0] ?? 'tanaka_barnards';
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
  '6x',
  '-resize',
  '640x640',
  '-geometry',
  '640x640+5+5',
  '-background',
  '#0a0e0b',
  `${D}/shots/contact-sheet${ids !== BUILT ? `-${ids.join('-').slice(0, 60)}` : ''}.png`,
]);
await p.close();
if (p.errors.length) console.log('console errors:', p.errors);
process.exit(p.errors.length ? 1 : 0);
