import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { liveFields } from '@game/state/live-fields.js';
import { TradingManager } from '@game/state/managers/trading.js';

describe('Trading – mission cargo sell block', () => {
  let manager;
  let state;

  beforeEach(() => {
    state = {
      player: { credits: 500, currentSystem: 0 },
      ship: {
        cargo: [
          { good: 'ore', qty: 10, buyPrice: 15 },
          {
            good: 'registered_freight',
            qty: 8,
            buyPrice: 0,
            missionId: 'cargo_run_123',
          },
        ],
      },
      world: { marketConditions: {}, currentSystemPrices: { ore: 20 } },
    };

    const capabilities = {
      // As the game wires it, so the manager's writes land in state
      getOwnState: () =>
        liveFields(() => state, {
          marketConditions: 'world.marketConditions',
          currentSystemPrices: 'world.currentSystemPrices',
        }),
      getCredits: () => state.player.credits,
      getCurrentSystem: () => state.player.currentSystem,
      getShipCargo: () => state.ship.cargo,
      getCargoRemaining: () => 30,
      getDaysElapsed: () => 0,
      getStats: () => ({}),
      getActiveEvents: () => [],
      updateCredits: vi.fn(),
      updateCargo: vi.fn(),
      applyTradeWithholding: vi.fn(() => ({ withheld: 0 })),
      checkAchievements: vi.fn(),
      updateStats: vi.fn(),
      markDirty: vi.fn(),
      emit: vi.fn(),
      starData: [{ id: 0, name: 'Sol' }],
    };

    manager = new TradingManager(capabilities);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should block selling cargo with a missionId', () => {
    const result = manager.sellGood(1, 5); // stack index 1 = mission cargo

    expect(result.success).toBe(false);
    expect(result.reason).toMatch(/job cargo/i);
  });

  // Regression (issue #57): saves with mission cargo stripped of missionId
  // have unpriced goods; selling at an undefined price set credits to NaN.
  it.each([undefined, NaN, Infinity])(
    'should reject a sale at a non-finite price (%s)',
    (price) => {
      state.world.currentSystemPrices.ore = price;
      const result = manager.sellGood(0, 5);

      expect(result.success).toBe(false);
      expect(state.ship.cargo[0].qty).toBe(10);
    }
  );

  it('should allow selling regular cargo', () => {
    const result = manager.sellGood(0, 5); // stack index 0 = regular ore

    expect(result.success).toBe(true);
  });
});
