import { globSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

const tokens = readFileSync('css/variables.css', 'utf8');
const files = globSync('src/features/danger/*.{js,jsx,css}');

// A color written out here drifts from the design tokens, and an inline one
// silently beats a rule of the same name in the panel's own stylesheet
describe('the danger panels’ colors', () => {
  it('are design tokens, never written out', () => {
    expect(files.length).toBeGreaterThan(5);
    // Black and white only shade what is under them
    const written = files.flatMap((file) =>
      (
        readFileSync(file, 'utf8').match(
          /#[0-9a-f]{3,8}\b|rgba?\((?!0, 0, 0|255, 255, 255)\d[^)]*\)/gi
        ) ?? []
      ).map((color) => `${file}: ${color}`)
    );
    expect(written).toEqual([]);
  });

  it('name tokens that exist', () => {
    for (const file of files) {
      for (const [, name] of readFileSync(file, 'utf8').matchAll(
        /var\((--[\w-]+)\)/g
      )) {
        expect(tokens, `${file} uses ${name}`).toContain(`${name}:`);
      }
    }
  });
});
