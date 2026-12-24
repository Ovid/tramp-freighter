import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// A fixed pixel min-width lets flex shrink a "Pay All" button below its
// longest word, so the label spills past the border on mobile; min-content
// makes the row wrap instead.
const css = readFileSync(
  resolve('src/features/finance/FinancePanel.module.css'),
  'utf-8'
);

describe('finance buttons never shrink below their label', () => {
  it('uses min-content as the flex minimum', () => {
    const rule = css.match(/\.finance-btn\s*\{([^}]*)\}/);
    expect(rule).not.toBeNull();
    expect(rule[1]).toMatch(/min-width:\s*min-content;/);
  });
});
