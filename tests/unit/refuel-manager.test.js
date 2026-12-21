import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createTestGame } from '../test-utils.js';
import { FUEL_PRICING_CONFIG } from '@game/constants/economy.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';

describe('RefuelManager', () => {
  let gsm;

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    gsm = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('getFuelPrice', () => {
    it('returns core system price for Sol (id 0)', () => {
      const price = gsm.getFuelPrice(0);
      expect(price).toBe(FUEL_PRICING_CONFIG.CORE_SYSTEMS.PRICE_PER_UNIT);
      expect(price).toBe(20);
    });

    it('returns core system price for Alpha Centauri (id 1)', () => {
      const price = gsm.getFuelPrice(1);
      expect(price).toBe(FUEL_PRICING_CONFIG.CORE_SYSTEMS.PRICE_PER_UNIT);
      expect(price).toBe(20);
    });

    it('returns mid-range price for Barnards Star (~5.9 LY from Sol)', () => {
      const price = gsm.getFuelPrice(4);
      expect(price).toBe(FUEL_PRICING_CONFIG.MID_RANGE_SYSTEMS.PRICE_PER_UNIT);
      expect(price).toBe(30);
    });

    it('returns outer system price for Epsilon Eridani (~10.5 LY from Sol)', () => {
      const price = gsm.getFuelPrice(13);
      expect(price).toBe(FUEL_PRICING_CONFIG.OUTER_SYSTEMS.PRICE_PER_UNIT);
      expect(price).toBe(50);
    });

    it('returns inner system price as fallback for unknown system ID', () => {
      const price = gsm.getFuelPrice(9999);
      expect(price).toBe(FUEL_PRICING_CONFIG.INNER_SYSTEMS.PRICE_PER_UNIT);
      expect(price).toBe(30);
    });
  });

  describe('validateRefuel', () => {
    // Sets the fuel, credits and price validateRefuel reads, then checks
    function check(fuel, amount, credits, price) {
      gsm.state.ship.fuel = fuel;
      gsm.state.player.credits = credits;
      vi.spyOn(gsm.refuelManager, 'getFuelPrice').mockReturnValue(price);
      return gsm.validateRefuel(amount);
    }

    it('returns valid with correct cost for a normal refuel', () => {
      const result = check(50, 20, 1000, 3);
      expect(result).toEqual({
        valid: true,
        reason: null,
        cost: 60,
        fullCost: 60,
      });
    });

    it('rejects zero amount', () => {
      const result = check(50, 0, 1000, 3);
      expect(result.valid).toBe(false);
      expect(result.reason).toMatch(/positive/i);
    });

    it('rejects negative amount', () => {
      const result = check(50, -10, 1000, 3);
      expect(result.valid).toBe(false);
      expect(result.reason).toMatch(/positive/i);
    });

    it('rejects refuel that exceeds capacity', () => {
      const result = check(90, 20, 1000, 3);
      expect(result.valid).toBe(false);
      expect(result.reason).toMatch(/capacity/i);
    });

    it('accepts refuel that exactly fills the tank', () => {
      const result = check(99, 1, 1000, 3);
      expect(result.valid).toBe(true);
      expect(result.reason).toBeNull();
      expect(result.cost).toBe(3);
    });

    it('rejects a fractional overage of capacity', () => {
      const result = check(99.5, 1, 1000, 3);
      expect(result.valid).toBe(false);
      expect(result.reason).toMatch(/capacity/i);
    });

    it('rejects refuelling one unit past capacity', () => {
      gsm.state.ship.fuel = SHIP_CONFIG.FUEL_CAPACITY;
      gsm.state.player.credits = 100000;
      const result = gsm.refuel(1);
      expect(result.success).toBe(false);
      expect(result.reason).toBe(
        `Cannot refuel beyond ${SHIP_CONFIG.FUEL_CAPACITY} fuel capacity`
      );
    });

    it('rejects refuel when credits are insufficient', () => {
      const result = check(50, 20, 10, 3);
      expect(result.valid).toBe(false);
      expect(result.reason).toMatch(/insufficient credits/i);
      expect(result.cost).toBe(60);
    });

    it('calculates cost correctly as amount times price per unit', () => {
      const result = check(0, 40, 5000, 5);
      expect(result.cost).toBe(200);
      expect(result.valid).toBe(true);
    });

    it('rejects when cost exactly exceeds credits by 1', () => {
      // 10 * 5 = 50 cost, but only 49 credits
      const result = check(50, 10, 49, 5);
      expect(result.valid).toBe(false);
      expect(result.reason).toMatch(/insufficient credits/i);
    });

    it('accepts when cost exactly equals credits', () => {
      // 10 * 5 = 50 cost, exactly 50 credits
      const result = check(50, 10, 50, 5);
      expect(result.valid).toBe(true);
      expect(result.cost).toBe(50);
    });
  });

  describe('getMaxRefuel', () => {
    // The largest amount validateRefuel accepts, so the slider's Max refuels
    function maxAndNext(fuel, credits, price, discount) {
      gsm.state.ship.fuel = fuel;
      gsm.state.player.credits = credits;
      vi.spyOn(gsm.refuelManager, 'getFuelPrice').mockReturnValue(price);
      vi.spyOn(gsm, 'getBestServiceDiscount').mockReturnValue({
        discount,
        npcName: discount > 0 ? 'Test NPC' : null,
      });
      const max = gsm.getMaxRefuel();
      return [max, gsm.validateRefuel(max), gsm.validateRefuel(max + 1)];
    }

    it.each([
      // fuel, credits, price, discount
      [20, 800, 20, 0.2], // credits limit, discounted
      [20, 900, 1.1, 0.1], // float price
      [99.5, 1000, 2, 0], // tank limit, partial unit left
    ])('fuel %s, credits %s, price %s, discount %s', (...args) => {
      const [max, atMax, pastMax] = maxAndNext(...args);
      expect(max).toBeGreaterThanOrEqual(0);
      if (max > 0) expect(atMax.valid).toBe(true);
      expect(pastMax.valid).toBe(false);
    });
  });

  describe('refuel', () => {
    it('deducts credits and increases fuel on successful refuel', () => {
      // Start at Sol (id 0), price = 20 credits/unit
      const state = gsm.state;
      state.ship.fuel = 50;
      state.player.credits = 5000;
      state.player.currentSystem = 0;

      const result = gsm.refuel(20);

      expect(result.success).toBe(true);
      expect(result.reason).toBeNull();
      expect(state.ship.fuel).toBe(70);
      // Cost: 20 * 20 = 400
      expect(state.player.credits).toBe(4600);
    });

    it('leaves fuel and credits unchanged when refuel would exceed capacity', () => {
      const state = gsm.state;
      state.ship.fuel = SHIP_CONFIG.FUEL_CAPACITY;
      state.player.credits = 500;
      state.player.currentSystem = 0;

      const result = gsm.refuel(1);

      expect(result.success).toBe(false);
      expect(state.ship.fuel).toBe(SHIP_CONFIG.FUEL_CAPACITY);
      expect(state.player.credits).toBe(500);
    });

    it('returns success:false when validation fails', () => {
      const state = gsm.state;
      state.ship.fuel = 50;
      state.player.credits = 1;
      state.player.currentSystem = 0;

      const result = gsm.refuel(20);

      expect(result.success).toBe(false);
      expect(result.reason).toBeTruthy();
      // Credits and fuel should be unchanged
      expect(state.player.credits).toBe(1);
      expect(state.ship.fuel).toBe(50);
    });

    it('marks state dirty after successful refuel', () => {
      const state = gsm.state;
      state.ship.fuel = 50;
      state.player.credits = 500;
      state.player.currentSystem = 0;

      const markDirtySpy = vi.spyOn(gsm, 'markDirty');

      gsm.refuel(10);

      expect(markDirtySpy).toHaveBeenCalled();
    });

    it('does not mark dirty on failed refuel', () => {
      const state = gsm.state;
      state.ship.fuel = 50;
      state.player.credits = 0;
      state.player.currentSystem = 0;

      const markDirtySpy = vi.spyOn(gsm, 'markDirty');

      gsm.refuel(10);

      expect(markDirtySpy).not.toHaveBeenCalled();
    });

    it('uses fuel price based on current system', () => {
      const state = gsm.state;
      state.ship.fuel = 50;
      state.player.credits = 10000;
      // Epsilon Eridani, outer system, price = 50
      state.player.currentSystem = 13;

      gsm.refuel(10);

      // Cost: 10 * 50 = 500
      expect(state.player.credits).toBe(9500);
    });

    it('throws Error if refuel would somehow reduce fuel (safety check)', () => {
      // This tests the safety check for a non-reproducible bug.
      // We need to make newFuel < currentFuel, which requires manipulating
      // the clamping logic. Since Math.min(currentFuel + amount, maxFuel)
      // would only be less than currentFuel if maxFuel < currentFuel,
      // we can simulate this by setting fuel above capacity.
      const state = gsm.state;
      state.ship.fuel = 150;
      state.player.credits = 1000;
      state.player.currentSystem = 0;

      // 150 + 1 > 100, so validation will reject. We need to bypass validation.
      // Instead, directly test refuelManager with a scenario where
      // maxFuel < currentFuel by temporarily altering fuel capacity.
      vi.spyOn(gsm, 'getFuelCapacity').mockReturnValue(50);

      // With maxFuel=50, fuel=150, amount=1:
      // validation: 150 + 1 > 50, so rejected
      // We need to also mock validateRefuel to force it through
      vi.spyOn(gsm.refuelManager, 'validateRefuel').mockReturnValue({
        valid: true,
        reason: null,
        cost: 2,
      });

      // Now newFuel = Math.min(150 + 1, 50) = 50, which is < 150
      expect(() => gsm.refuel(1)).toThrow(/CRITICAL BUG/);

      gsm.getFuelCapacity.mockRestore();
    });
  });
});
