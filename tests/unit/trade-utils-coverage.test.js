import { describe, it, expect } from 'vitest';
import {
  calculateProfit,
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
    expect(text).toBe('Sell at: ₡25/unit | Profit: +\u2060₡25/unit');
  });

  it('shows a loss under half a percent as 0%, not -0%', () => {
    const text = formatProfitText(352, calculateProfit({ buyPrice: 353 }, 352));
    expect(text).toBe('Sell at: ₡352/unit | Loss: -\u2060₡1/unit (0%)');
  });
});
