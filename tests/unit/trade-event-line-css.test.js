import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Without a gap the event line sits flush against the Market Goods box
describe('Trade panel event line CSS', () => {
  const css = readFileSync(resolve('css/panel/trade.css'), 'utf-8');

  it('separates the event line from the market section', () => {
    expect(css).toMatch(
      /#trade-panel \.trade-event\s*\{[^}]*margin-bottom:\s*var\(--section-gap\)/
    );
  });
});
