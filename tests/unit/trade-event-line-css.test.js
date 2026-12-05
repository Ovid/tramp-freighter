import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Without a gap the event line sits flush against the Market Goods box
describe('Trade panel event line CSS', () => {
  const css = readFileSync(
    resolve('src/features/trade/TradePanel.module.css'),
    'utf-8'
  );

  it('separates the event line from the market section', () => {
    expect(css).toMatch(
      /\.trade-event\s*\{[^}]*margin-bottom:\s*var\(--section-gap\)/
    );
  });
});
