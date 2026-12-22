import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Station sub-panels (trade, dialogue, mission board…) open on top of the
// station menu. A translucent --bg-panel let that menu, including its ×,
// show through as a ghost layer behind the panel's own heading and ×.
describe('Panel background', () => {
  const css = readFileSync(resolve('css/variables.css'), 'utf-8');

  it('is fully opaque so stacked panels never show through', () => {
    const value = css.match(/--bg-panel:\s*([^;]+);/)[1].trim();
    // A hex colour with no alpha digits
    expect(value).toMatch(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  });
});
