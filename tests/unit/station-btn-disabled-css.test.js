import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Finance disables payments it can't make; a disabled station button that
// looks live makes the click seem to do nothing.
describe('Station button disabled styling', () => {
  const css = readFileSync(
    resolve('src/components/styles/button.module.css'),
    'utf-8'
  );

  it('dims a disabled station button and shows a not-allowed cursor', () => {
    const block = css.match(/:where\(\.station-btn\):disabled\s*\{([^}]*)\}/);
    expect(block?.[1]).toMatch(/opacity/);
    expect(block?.[1]).toMatch(/cursor:\s*not-allowed/);
  });
});
