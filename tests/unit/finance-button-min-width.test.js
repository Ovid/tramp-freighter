import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// A fixed pixel min-width let flex shrink "Pay All (₡2,116)" below its
// longest word, so the label spilled past the button border on mobile.
// min-content makes the row wrap instead.
const css = readFileSync(resolve('css/panel/finance.css'), 'utf-8');

describe('finance buttons never shrink below their label', () => {
  it('uses min-content as the flex minimum', () => {
    const rule = css.match(/\.finance-buttons \.station-btn\s*\{([^}]*)\}/);
    expect(rule).not.toBeNull();
    expect(rule[1]).toMatch(/min-width:\s*min-content;/);
  });
});
