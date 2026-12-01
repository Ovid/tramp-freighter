import { describe, it, expect } from 'vitest';
import { TradingSystem } from '../../src/game/game-trading.js';

describe('TradingSystem.removeFromCargoStack', () => {
  describe('partial decrement', () => {
    it('decrements quantity from the targeted stack', () => {
      const cargo = [{ good: 'ore', qty: 10, buyPrice: 100 }];
      const result = TradingSystem.removeFromCargoStack(cargo, 0, 3);

      expect(result).toHaveLength(1);
      expect(result[0].qty).toBe(7);
    });

    it('targets the correct stack by index', () => {
      const cargo = [
        { good: 'ore', qty: 10, buyPrice: 100 },
        { good: 'fuel', qty: 8, buyPrice: 50 },
        { good: 'food', qty: 6, buyPrice: 30 },
      ];
      const result = TradingSystem.removeFromCargoStack(cargo, 1, 2);

      expect(result).toHaveLength(3);
      expect(result[0].qty).toBe(10); // untouched
      expect(result[1].qty).toBe(6); // decremented
      expect(result[2].qty).toBe(6); // untouched
    });
  });

  describe('full removal (qty reaches zero)', () => {
    it('removes stack entirely when quantity hits exactly zero', () => {
      const cargo = [
        { good: 'ore', qty: 5, buyPrice: 100 },
        { good: 'fuel', qty: 3, buyPrice: 50 },
      ];
      const result = TradingSystem.removeFromCargoStack(cargo, 0, 5);

      expect(result).toHaveLength(1);
      expect(result[0].good).toBe('fuel');
    });

    it('removes stack when quantity goes below zero (over-removal)', () => {
      const cargo = [
        { good: 'ore', qty: 2, buyPrice: 100 },
        { good: 'fuel', qty: 3, buyPrice: 50 },
      ];
      const result = TradingSystem.removeFromCargoStack(cargo, 0, 10);

      expect(result).toHaveLength(1);
      expect(result[0].good).toBe('fuel');
    });
  });

  describe('immutability', () => {
    it('does not mutate the original cargo array', () => {
      const cargo = [
        { good: 'ore', qty: 10, buyPrice: 100 },
        { good: 'fuel', qty: 5, buyPrice: 50 },
      ];
      const originalLength = cargo.length;

      TradingSystem.removeFromCargoStack(cargo, 0, 10);

      expect(cargo).toHaveLength(originalLength);
    });

    it('does not change the stack it decrements', () => {
      const cargo = [{ good: 'ore', qty: 10, buyPrice: 100 }];

      TradingSystem.removeFromCargoStack(cargo, 0, 3);

      expect(cargo[0].qty).toBe(10);
    });
  });
});
