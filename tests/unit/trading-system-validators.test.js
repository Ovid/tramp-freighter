import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { TradingSystem } from '../../src/game/game-trading.js';

describe('TradingSystem static validators', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('validatePurchase', () => {
    it('returns valid when credits and cargo space are sufficient', () => {
      const result = TradingSystem.validatePurchase(1000, 10, 5, 100);
      expect(result).toEqual({ valid: true });
    });

    it('returns invalid with reason when totalCost exceeds credits', () => {
      const result = TradingSystem.validatePurchase(400, 10, 5, 100);
      expect(result).toEqual({
        valid: false,
        reason: 'Insufficient credits',
        reasonKey: 'game.trade.insufficientCredits',
        reasonParams: {},
      });
    });

    it('returns invalid with reason when quantity exceeds cargo space', () => {
      const result = TradingSystem.validatePurchase(10000, 3, 5, 100);
      expect(result).toEqual({
        valid: false,
        reason: 'Not enough cargo space',
        reasonKey: 'game.trade.noCargoSpace',
        reasonParams: {},
      });
    });

    it('is valid at exact credit boundary (totalCost === credits)', () => {
      const result = TradingSystem.validatePurchase(500, 10, 5, 100);
      expect(result).toEqual({ valid: true });
    });

    it('is valid at exact cargo space boundary (quantity === cargoSpace)', () => {
      const result = TradingSystem.validatePurchase(10000, 5, 5, 100);
      expect(result).toEqual({ valid: true });
    });
  });

  describe('validateSale', () => {
    it('returns valid for valid stack index and sufficient quantity', () => {
      const cargo = [{ qty: 10, good: 'metals' }];
      const result = TradingSystem.validateSale(cargo, 0, 5);
      expect(result).toEqual({ valid: true });
    });

    it('returns invalid for negative stackIndex', () => {
      const cargo = [{ qty: 10, good: 'metals' }];
      const result = TradingSystem.validateSale(cargo, -1, 5);
      expect(result).toEqual({
        valid: false,
        reason: 'Invalid cargo stack',
        reasonKey: 'game.trade.invalidStack',
        reasonParams: {},
      });
    });

    it('returns invalid for stackIndex >= cargo.length', () => {
      const cargo = [{ qty: 10, good: 'metals' }];
      const result = TradingSystem.validateSale(cargo, 1, 5);
      expect(result).toEqual({
        valid: false,
        reason: 'Invalid cargo stack',
        reasonKey: 'game.trade.invalidStack',
        reasonParams: {},
      });
    });

    it('returns invalid for non-array cargo', () => {
      const result = TradingSystem.validateSale(null, 0, 5);
      expect(result).toEqual({
        valid: false,
        reason: 'Invalid cargo stack',
        reasonKey: 'game.trade.invalidStack',
        reasonParams: {},
      });
    });

    it('returns invalid when quantity exceeds stack quantity', () => {
      const cargo = [{ qty: 3, good: 'metals' }];
      const result = TradingSystem.validateSale(cargo, 0, 5);
      expect(result).toEqual({
        valid: false,
        reason: 'Not enough quantity in stack',
        reasonKey: 'game.trade.notEnoughInStack',
        reasonParams: {},
      });
    });

    it('is valid at exact quantity boundary (quantity === stack.qty)', () => {
      const cargo = [{ qty: 5, good: 'metals' }];
      const result = TradingSystem.validateSale(cargo, 0, 5);
      expect(result).toEqual({ valid: true });
    });
  });
});
