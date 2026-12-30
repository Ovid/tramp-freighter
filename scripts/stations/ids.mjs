/** @fileoverview The ids and spin rates in the style guide's tables, for the other scripts. Run it to compare the ids with the build scripts, the models, and the viewer's list. */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
const D = import.meta.dirname,
  guide = readFileSync(`${D}/../../docs/stations/STYLE-GUIDE.md`, 'utf8'),
  rows = guide
    .split('\n')
    .map((l) => l.split('|').map((c) => c.trim()))
    .filter((c) => /^\d+$/.test(c[1]));
const files = (dir) => (existsSync(dir) ? readdirSync(dir) : []), // build.sh deletes the models before it makes them
  MODELS = `${D}/../../public/stations`,
  MADE = files(MODELS);
/** Every station the viewer lists, in id order. */
export const LIST = JSON.parse(
  readFileSync(`${D}/viewer/stations.json`, 'utf8')
);
/** Those that have been built, so that work in progress can be checked. */
export const BUILT = LIST.map((s) => s.id).filter((id) =>
  MADE.includes(`station_${id}.bin`)
);
/** The ids named on the command line after the first `skip` words, or BUILT itself if there are none. */
export const picked = (skip = 0) => {
  const some = process.argv.slice(2 + skip).filter((a) => !a.startsWith('--'));
  for (const a of some)
    if (!LIST.some((s) => String(s.id) === a))
      throw new Error(
        `"${a}" is not a station id. Put a space between ids: 12 14`
      );
  if (!some.length && !BUILT.length)
    throw new Error('No station is built yet: run bash build.sh');
  return some.length ? some.map(Number) : BUILT;
};
/** Turns a minute, by id. */
export const SPIN = Object.fromEntries(
  rows
    .filter((c) => c.length === 8 && /^[\d.]+$/.test(c[3]))
    .map((c) => [c[1], +c[3]])
);
if (process.argv[1] === import.meta.filename) {
  const want = rows.filter((c) => /^\[/.test(c[2])).map((c) => +c[1]);
  const found = (dir, re) =>
    files(dir)
      .map((f) => re.exec(f)?.[1])
      .filter(Boolean)
      .map(Number);
  let bad = 0;
  console.log(`The style guide's table has ${want.length} stations.`);
  for (const [what, have] of [
    ['build scripts', found(D, /^station_(\d+)\.py$/)],
    ['models', found(MODELS, /^station_(\d+)\.bin$/)],
    ['textures', found(MODELS, /^station_(\d+)\.webp$/)],
    ["stations in the viewer's list", LIST.map((s) => s.id)],
  ]) {
    const missing = want.filter((i) => !have.includes(i)),
      extra = have.filter((i) => !want.includes(i));
    bad += missing.length + extra.length;
    console.log(
      `${have.length} ${what}. Missing: ${missing.join(', ') || 'none'}. Extra: ${extra.join(', ') || 'none'}.`
    );
  }
  process.exit(bad ? 1 : 0);
}
