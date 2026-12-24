import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// .station-btn has a fixed height, and "Pay All" with its amount wraps to two
// lines in a quarter-width finance button, so it would spill out.
describe('finance payment buttons', () => {
  it('grow to fit a wrapped label', () => {
    const css = readFileSync(
      resolve('src/features/finance/FinancePanel.module.css'),
      'utf-8'
    );
    const rule = css.match(/\.finance-btn\s*\{([^}]*)\}/);
    expect(rule).not.toBeNull();
    expect(rule[1]).toMatch(/height:\s*auto/);
    expect(rule[1]).toMatch(/min-height:\s*40px/);
  });
});
