import { describe, it, expect } from 'vitest';
import { formatCredits } from '@game/utils/string-utils.js';

describe('formatCredits', () => {
  it('prefixes ₡ and groups thousands', () => {
    // Any single-character separator: grouping follows the browser's locale
    expect(formatCredits(1234567)).toMatch(/^₡1.234.567$/);
  });

  it('leaves amounts under a thousand ungrouped', () => {
    expect(formatCredits(500)).toBe('₡500');
  });
});
