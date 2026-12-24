import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Station sub-panels open on top of the station menu, so a translucent
// --bg-panel would let that menu, including its x, show through.
describe('Panel background', () => {
  const css = readFileSync(resolve('css/variables.css'), 'utf-8');

  it('is fully opaque so stacked panels never show through', () => {
    const value = css.match(/--bg-panel:\s*([^;]+);/)[1].trim();
    // A hex colour with no alpha digits
    expect(value).toMatch(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  });
});
