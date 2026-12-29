/** @fileoverview Takes the five pictures of each station. usage: node shots.mjs ROUND [id ...]  Pictures go to shots/ROUND/ */
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { open } from './cdp.mjs';
import { LIST, picked } from './ids.mjs';
const round = process.argv[2];
// An id here means that the round was forgotten
if (!round || LIST.some((s) => String(s.id) === round)) {
  console.error('usage: node shots.mjs ROUND [id ...]');
  process.exit(2);
}
const ids = picked(1),
  dir = `${import.meta.dirname}/shots/${round}`;
mkdirSync(dir, { recursive: true });
const p = await open({ query: `?id=${ids[0]}&t=0`, scale: 1.5 });
for (const id of ids) {
  const shot = async (name, o) => {
    await p.ev(
      `viewer.set(${JSON.stringify({ id: String(id), frame: 'desktop', t: 3, ...o })}).then(() => 1)`
    );
    await p.wait(250);
    // of the phone, only the frame itself
    const box =
      name === 'phone' &&
      (await p.ev(
        '(() => { const r = document.getElementById("stage").getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; })()'
      ));
    await p.snap(`${dir}/${id}-${name}.webp`, box || undefined);
  };
  await shot('opening', {});
  await shot('half', { turn: 180 });
  // Toward the sun, and 12 degrees to one side so that the station is less likely to hide it. check.mjs tests that it can be seen
  const turn = await p.ev(
    `(() => { const [az] = viewer.st.sun; const side = 12; return az > 0 ? az - 180 + side : az + 180 - side; })()`
  );
  await shot('sun', { turn });
  // Less than was asked for where rock is in the way
  const got = await p.ev('viewer.orbit.getAzimuthalAngle() * 180 / Math.PI');
  console.log(id, 'turned', Math.round(got), 'degrees toward the sun');
  await shot('black', { black: true });
  await p.ev('viewer.black(false)');
  await shot('phone', { frame: 'phone' });
  execFileSync('magick', [
    'montage',
    ...['opening', 'half', 'sun', 'black', 'phone'].flatMap((n) => [
      '(',
      `${dir}/${id}-${n}.webp`,
      // the picture without the panels, at 1.5 pixels to a CSS pixel
      ...(n === 'phone' ? [] : ['-crop', '1260x1050+480+110', '+repage']),
      ')',
    ]),
    '-tile',
    '3x2',
    '-geometry',
    '680x567+4+4',
    '-background',
    '#444',
    `${dir}/${id}-sheet.png`,
  ]);
}
console.log('console errors:', p.errors.length ? p.errors.slice(0, 6) : 'none');
await p.close();
process.exit(p.errors.length ? 1 : 0);
