import { describe, it, expect } from 'vitest';
import { formatChoiceCosts } from '../../src/features/narrative/narrativeUtils.js';

describe('formatChoiceCosts', () => {
  it('shows credits', () => {
    expect(formatChoiceCosts({ credits: 10 })).toBe('₡10');
  });
  it('shows fuel', () => {
    expect(formatChoiceCosts({ fuel: 2 })).toBe('2% fuel');
  });
  it('shows days, singular for one', () => {
    expect(formatChoiceCosts({ days: 2 })).toBe('2 days');
    expect(formatChoiceCosts({ days: 1 })).toBe('1 day');
  });
  it('joins several costs', () => {
    expect(formatChoiceCosts({ credits: 20, days: 1 })).toBe('₡20 · 1 day');
  });
  it('is empty for no costs or satisfaction-only costs', () => {
    expect(formatChoiceCosts(undefined)).toBe('');
    expect(formatChoiceCosts({})).toBe('');
    expect(formatChoiceCosts({ passengerSatisfaction: 5 })).toBe('');
  });
});
