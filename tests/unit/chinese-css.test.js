import { expect, it } from 'vitest';
import { readFileSync } from 'fs';

// Chinese star names end in a Bayer letter, and capitals turn δ into Δ
it('buttons keep the case of a star name in Chinese', () => {
  const css = readFileSync('css/base.css', 'utf-8');
  expect(css).toMatch(/:lang\(zh\) button \{\s*text-transform:\s*none;/);
});
