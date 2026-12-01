import { describe, it, expect } from 'vitest';
import {
  calculateProfit,
  eventTimeLeft,
  formatProfitText,
} from '../../src/features/trade/tradeUtils.js';

describe('tradeUtils coverage', () => {
  describe('calculateProfit edge cases', () => {
    it('returns neutral for null stack', () => {
      const result = calculateProfit(null, 100);
      expect(result.direction).toBe('neutral');
      expect(result.margin).toBe(0);
    });

    it('counts a missing or zero buyPrice as 0, so the whole price is profit', () => {
      for (const stack of [{ good: 'parts' }, { good: 'parts', buyPrice: 0 }]) {
        const result = calculateProfit(stack, 25);
        expect(result.direction).toBe('positive');
        expect(result.margin).toBe(25);
        expect(result.percentage).toBeNull();
      }
    });

    it('returns neutral for zero currentPrice', () => {
      const result = calculateProfit({ buyPrice: 100 }, 0);
      expect(result.direction).toBe('neutral');
    });

    it('returns neutral for undefined currentPrice', () => {
      const result = calculateProfit({ buyPrice: 100 }, undefined);
      expect(result.direction).toBe('neutral');
    });

    it('returns positive for profitable sale', () => {
      const result = calculateProfit({ buyPrice: 100 }, 150);
      expect(result.direction).toBe('positive');
      expect(result.margin).toBe(50);
      expect(result.percentage).toBe(50);
    });

    it('returns negative for loss sale', () => {
      const result = calculateProfit({ buyPrice: 100 }, 80);
      expect(result.direction).toBe('negative');
      expect(result.margin).toBe(-20);
      expect(result.percentage).toBe(-20);
    });

    it('returns neutral for break-even', () => {
      const result = calculateProfit({ buyPrice: 100 }, 100);
      expect(result.direction).toBe('neutral');
      expect(result.margin).toBe(0);
      expect(result.percentage).toBe(0);
    });
  });
});

describe('formatProfitText', () => {
  it('shows salvage profit without a percentage of a zero cost', () => {
    const text = formatProfitText(25, calculateProfit({ buyPrice: 0 }, 25));
    expect(text).toBe('Sell at: 25 ₡/unit | Profit: +25 ₡/unit');
  });
});

describe('eventTimeLeft', () => {
  it('counts the days an economic event has left', () => {
    expect(eventTimeLeft({ endDay: 12 }, 10)).toBe('2 days remaining');
    expect(eventTimeLeft({ endDay: 11 }, 10)).toBe('1 day remaining');
    expect(eventTimeLeft({ endDay: 10 }, 10)).toBe('Final day');
  });

  it('gives nothing for an event that has ended or is absent', () => {
    expect(eventTimeLeft({ endDay: 9 }, 10)).toBeNull();
    expect(eventTimeLeft(null, 10)).toBeNull();
  });
});
