import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Shared module rules have zero specificity and load before base.css, so an
// unlayered `*` reset would tie with them and win on source order.
describe('universal reset', () => {
  it('sits in the base layer', () => {
    expect(readFileSync('css/base.css', 'utf8')).toMatch(
      /@layer base\s*\{\s*\*\s*\{/
    );
  });
});
