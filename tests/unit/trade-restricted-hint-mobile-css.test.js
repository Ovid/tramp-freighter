import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// On a phone the Buy buttons squeezed the restriction explanation into a
// column about 160px wide, a word or two per line
describe('Trade panel restricted hint on mobile', () => {
  const css = readFileSync(
    resolve('src/features/trade/TradePanel.module.css'),
    'utf-8'
  );
  const mobile = css.slice(css.indexOf('@media (max-width: 600px)'));

  it('gives a good with the hint a full line, so its buttons wrap below', () => {
    expect(mobile).toMatch(
      /\.good-info:has\(\.restricted-hint\)\s*\{[^}]*flex-basis:\s*100%/
    );
  });
});
