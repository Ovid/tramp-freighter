import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('Button focus ring styling', () => {
  it('rings a button the keyboard reached, in the emphasis color', () => {
    const css = readFileSync(resolve('css/base.css'), 'utf-8');
    const [, rule] = css.match(/^button:focus-visible \{([^}]*)\}/m);
    expect(rule).toMatch(/outline:\s*2px solid var\(--border-emphasis\);/);
  });
});
