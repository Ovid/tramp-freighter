import { globSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

const TOKENS = 'css/variables.css';
const sheets = globSync('{src,css}/**/*.css');

// Each token named --x-rgb holds one shared color's red, green, and blue
const shared = [
  ...readFileSync(TOKENS, 'utf8').matchAll(
    /--([\w-]+)-rgb:\s*(\d+), (\d+), (\d+);/g
  ),
].map(([, name, ...parts]) => ({
  name,
  hex: '#' + parts.map((n) => Number(n).toString(16).padStart(2, '0')).join(''),
  tint: `(${parts.join(', ')}`,
}));

// Written out, a color stays behind when its token changes
describe('a color that has a shared token', () => {
  it.each(shared)('is written out nowhere else: $name', ({ hex, tint }) => {
    const written = sheets.flatMap((file) =>
      readFileSync(file, 'utf8')
        .split('\n')
        .map((line, i) => `${file}:${i + 1}: ${line.trim().toLowerCase()}`)
        .filter((line) => line.includes(hex) || line.includes(tint))
    );
    expect(written).toEqual([]);
  });

  it('covers every severity', () => {
    expect(shared.map(({ name }) => name)).toEqual(
      expect.arrayContaining([
        'info',
        'secondary',
        'warning',
        'danger',
        'serious',
        'critical',
      ])
    );
  });
});
