import { describe, it, expect } from 'vitest';
import { calculateProfit } from '../../src/features/trade/tradeUtils.js';

describe('tradeUtils coverage', () => {
  describe('calculateProfit edge cases', () => {
    it('returns neutral for null stack', () => {
      const result = calculateProfit(null, 100);
      expect(result.direction).toBe('neutral');
      expect(result.margin).toBe(0);
    });

    it('returns neutral for stack without buyPrice', () => {
      const result = calculateProfit({ good: 'ore' }, 100);
      expect(result.direction).toBe('neutral');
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
