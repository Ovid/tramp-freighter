import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Production hashes CSS Module class names and Vitest doesn't, so a class
// lookup passes every test and breaks in the build.
// ponytail: only string literals; a selector held in a constant slips past
const CALL =
  /\b(?:querySelector|querySelectorAll|closest|matches)\(\s*(['"`])((?:(?!\1)[\s\S])*)\1/g;
// Takes a bare class name, so any call is a class lookup
const BY_CLASS = /\bgetElementsByClassName\(\s*(['"`]?)([^)'"`]*)\1/g;

/** @param {string} source */
export function classSelectorsIn(source) {
  return [
    ...[...source.matchAll(CALL)]
      .map((m) => m[2])
      .filter((selector) =>
        /\.[A-Za-z_-]/.test(selector.replace(/\[[^\]]*\]/g, ''))
      ),
    ...[...source.matchAll(BY_CLASS)].map((m) => m[2]),
  ];
}

describe('classSelectorsIn', () => {
  it('flags class selectors', () => {
    expect(classSelectorsIn("el.closest('#a .b')")).toEqual(['#a .b']);
  });
  it('flags matches() selectors', () => {
    expect(classSelectorsIn("el.matches('.b')")).toEqual(['.b']);
  });
  it('flags every getElementsByClassName call', () => {
    expect(classSelectorsIn("document.getElementsByClassName('b')")).toEqual([
      'b',
    ]);
  });
  it('ignores ids, attributes and dots inside attribute values', () => {
    expect(
      classSelectorsIn(`document.querySelector('[data-x="a.b"], #c')`)
    ).toEqual([]);
  });
});

describe('no class selectors in src', () => {
  const files = readdirSync('src', { recursive: true })
    .map((f) => join('src', String(f)))
    .filter((f) => /\.jsx?$/.test(f));

  it.each(files)('%s', (file) => {
    expect(classSelectorsIn(readFileSync(file, 'utf8'))).toEqual([]);
  });
});
