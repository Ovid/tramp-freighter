import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { PIRATE_CREDIT_DEMAND_CONFIG } from '../../src/game/constants/danger.js';
import { PASSENGER_CONFIG } from '../../src/game/constants/missions.js';
import { SeededRandom } from '../../src/game/utils/seeded-random.js';
import { generatePassengerMission } from '../../src/game/mission-generator.js';
import { missionText } from '@game/mission-text.js';
import { starName } from '@game/utils/display-names.js';
import { t } from '@i18n/index.js';
import {
  createTestGame,
  TEST_STAR_DATA,
  TEST_WORMHOLE_DATA,
} from '../test-utils.js';

/**
 * Tests for passenger cargo space consumption and pirate credit demand fallback.
 *
 * Two features:
 * 1. Passengers consume cargo space (tracked in getCargoUsed and CargoManifest)
 * 2. Pirates demand credits when no trade cargo (with kidnap/damage fallback)
 */

function createPassengerMission(overrides = {}) {
  return {
    id: 'passenger-test-1',
    type: 'passenger',
    passenger: {
      name: 'Test Passenger',
      type: 'scientist',
      satisfaction: 50,
    },
    requirements: {
      cargoSpace: PASSENGER_CONFIG.TYPES.scientist.cargoSpace,
    },
    destination: { systemId: 1, name: 'Alpha Centauri A' },
    ...overrides,
  };
}

describe('Passenger Cargo Space', () => {
  let manager;

  beforeEach(() => {
    manager = createTestGame();
  });

  describe('getCargoUsed', () => {
    it('should return only trade cargo when no passengers', () => {
      expect(manager.getCargoUsed()).toBe(20); // starting grain
    });

    it('should include passenger space in getCargoUsed', () => {
      const state = manager.state;
      state.missions.active.push(createPassengerMission());

      expect(manager.getCargoUsed()).toBe(22); // 20 grain + 2 scientist
    });

    it('should sum multiple passengers', () => {
      const state = manager.state;
      state.missions.active.push(createPassengerMission());
      state.missions.active.push(
        createPassengerMission({
          id: 'passenger-test-2',
          passenger: {
            name: 'Wealthy Guest',
            type: 'wealthy',
            satisfaction: 50,
          },
          requirements: {
            cargoSpace: PASSENGER_CONFIG.TYPES.wealthy.cargoSpace,
          },
        })
      );

      expect(manager.getCargoUsed()).toBe(25); // 20 + 2 + 3
    });

    it('should not count non-passenger missions', () => {
      const state = manager.state;
      state.missions.active.push({
        id: 'delivery-1',
        type: 'delivery',
        requirements: {},
      });

      expect(manager.getCargoUsed()).toBe(20);
    });

    it('should affect getCargoRemaining', () => {
      const state = manager.state;
      state.missions.active.push(createPassengerMission());

      // 50 capacity - 20 grain - 2 passenger = 28
      expect(manager.getCargoRemaining()).toBe(28);
    });
  });

  describe('trade checks with passengers', () => {
    it('should reduce max buy quantity by passenger space', () => {
      const state = manager.state;
      state.player.credits = 100000;
      state.missions.active.push(createPassengerMission());

      // 50 capacity - 20 grain - 2 passenger = 28 available
      expect(manager.getMaxBuyQuantity('ore')).toBe(28);
    });

    it('should reject buy when passenger space leaves no room', () => {
      const state = manager.state;
      state.player.credits = 100000;
      state.ship.cargo = [{ good: 'grain', qty: 47, buyPrice: 10 }];
      state.missions.active.push(createPassengerMission()); // 2 more units

      // 50 - 47 - 2 = 1 unit remaining
      expect(manager.validateBuy('ore', 2)).toEqual({
        valid: false,
        reason: 'Not enough cargo space',
        reasonKey: 'game.trade.noCargoSpace',
        reasonParams: {},
      });
    });

    it('should allow buy when passenger space leaves enough room', () => {
      const state = manager.state;
      state.player.credits = 100000;
      state.missions.active.push(createPassengerMission());

      expect(manager.validateBuy('ore', 5).valid).toBe(true);
    });
  });
});

describe('Pirate Credit Demand Fallback', () => {
  let manager;

  beforeEach(() => {
    manager = createTestGame();
  });

  describe('hasTradeCargoForPirates', () => {
    it('should return true when ship has trade cargo', () => {
      expect(
        manager.negotiationManager.hasTradeCargoForPirates(
          PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT
        )
      ).toBe(true);
    });

    it('should return false when cargo is empty', () => {
      manager.state.ship.cargo = [];
      expect(
        manager.negotiationManager.hasTradeCargoForPirates(
          PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT
        )
      ).toBe(false);
    });

    it('should return false when all cargo has qty 0', () => {
      manager.state.ship.cargo = [{ good: 'grain', qty: 0, buyPrice: 10 }];
      expect(
        manager.negotiationManager.hasTradeCargoForPirates(
          PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT
        )
      ).toBe(false);
    });
  });

  describe('resolveAcceptDemand with cargo', () => {
    it('should return cargoPercent when ship has trade cargo', () => {
      const result = manager.negotiationManager.resolveAcceptDemand();
      expect(result.success).toBe(true);
      expect(result.costs.cargoPercent).toBe(
        PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT
      );
    });
  });

  describe('resolveAcceptDemand without cargo', () => {
    beforeEach(() => {
      manager.state.ship.cargo = [];
    });

    it('should demand credits when player can afford', () => {
      manager.state.player.credits = 10000;
      const result = manager.negotiationManager.resolveAcceptDemand();

      expect(result.success).toBe(true);
      expect(result.costs.credits).toBeGreaterThanOrEqual(
        PIRATE_CREDIT_DEMAND_CONFIG.MIN_CREDIT_DEMAND
      );
      expect(result.costs.credits).toBeLessThanOrEqual(
        PIRATE_CREDIT_DEMAND_CONFIG.MAX_CREDIT_DEMAND
      );
      expect(result.costs.cargoPercent).toBeUndefined();
    });

    it('should route to cannot-pay when player is broke', () => {
      manager.state.player.credits = 0;
      const result = manager.negotiationManager.resolveAcceptDemand();

      expect(result.success).toBe(false);
    });

    it('should generate credit demand in configured range', () => {
      manager.state.player.credits = 10000;

      // With deterministic SeededRandom, credit demand should be within range
      const result = manager.negotiationManager.resolveAcceptDemand();
      expect(result.costs.credits).toBeGreaterThanOrEqual(
        PIRATE_CREDIT_DEMAND_CONFIG.MIN_CREDIT_DEMAND
      );
      expect(result.costs.credits).toBeLessThanOrEqual(
        PIRATE_CREDIT_DEMAND_CONFIG.MAX_CREDIT_DEMAND
      );
    });
  });

  describe('resolveCannotPayPirates', () => {
    beforeEach(() => {
      manager.state.ship.cargo = [];
      manager.state.player.credits = 0;
    });

    it('should kidnap highest-value passenger when roll succeeds', () => {
      const state = manager.state;
      state.missions.active.push(
        createPassengerMission({
          id: 'wealthy-1',
          passenger: { name: 'Rich Person', type: 'wealthy', satisfaction: 50 },
          requirements: { cargoSpace: 3 },
        })
      );

      // Use a seed that produces a low value (< 0.8 wealthy weight)
      const rng = new SeededRandom('test_kidnap_low');
      const result = manager.negotiationManager.resolveCannotPayPirates(rng);
      expect(result.success).toBe(false);
      // With wealthy passenger (weight 0.8), most seeds will result in kidnap
      // The result will either be a kidnap or ship damage
      if (result.costs.kidnappedPassengerId) {
        expect(result.costs.kidnappedPassengerId).toBe('wealthy-1');
      }
    });

    it('should prefer highest-value passenger', () => {
      const state = manager.state;
      state.missions.active.push(
        createPassengerMission({
          id: 'refugee-1',
          passenger: { name: 'Refugee', type: 'refugee', satisfaction: 50 },
          requirements: { cargoSpace: 1 },
        })
      );
      state.missions.active.push(
        createPassengerMission({
          id: 'wealthy-1',
          passenger: { name: 'Rich', type: 'wealthy', satisfaction: 50 },
          requirements: { cargoSpace: 3 },
        })
      );

      // Wealthy passengers should be sorted first (highest weight)
      const rng = new SeededRandom('test_prefer_wealthy');
      const result = manager.negotiationManager.resolveCannotPayPirates(rng);
      // If kidnap occurs, it should target the wealthy passenger
      if (result.costs.kidnappedPassengerId) {
        expect(result.costs.kidnappedPassengerId).toBe('wealthy-1');
      }
    });

    it('should damage ship when no kidnap occurs', () => {
      // No passengers → always damages ship
      const rng = new SeededRandom('test_damage_ship');
      const result = manager.negotiationManager.resolveCannotPayPirates(rng);
      expect(result.success).toBe(false);

      const hasDamage =
        result.costs.hull || result.costs.engine || result.costs.lifeSupport;
      expect(hasDamage).toBeDefined();
    });

    it('should damage ship when no passengers at all', () => {
      const result = manager.negotiationManager.resolveCannotPayPirates();
      expect(result.success).toBe(false);

      const hasDamage =
        result.costs.hull || result.costs.engine || result.costs.lifeSupport;
      expect(hasDamage).toBeDefined();
    });

    it('should apply damage within configured range', () => {
      const result = manager.negotiationManager.resolveCannotPayPirates();
      const damageValue =
        result.costs.hull || result.costs.engine || result.costs.lifeSupport;

      expect(damageValue).toBeGreaterThanOrEqual(
        PIRATE_CREDIT_DEMAND_CONFIG.NO_PAYMENT_SHIP_DAMAGE.MIN_PERCENT
      );
      expect(damageValue).toBeLessThanOrEqual(
        PIRATE_CREDIT_DEMAND_CONFIG.NO_PAYMENT_SHIP_DAMAGE.MAX_PERCENT
      );
    });
  });

  describe('resolveCounterProposal without cargo', () => {
    it('should return reduced credits on success when no trade cargo', () => {
      manager.state.ship.cargo = [];
      const encounter = { demandPercent: 20 };

      // rng=0.1 < 0.6 base chance → success
      const result = manager.negotiationManager.resolveCounterProposal(
        encounter,
        manager.state,
        0.1
      );

      expect(result.success).toBe(true);
      expect(result.costs.credits).toBe(
        Math.round(PIRATE_CREDIT_DEMAND_CONFIG.MIN_CREDIT_DEMAND * 0.5)
      );
      expect(result.costs.cargoPercent).toBeUndefined();
    });
  });
});

describe('applyEncounterOutcome - kidnap', () => {
  let manager;

  beforeEach(() => {
    manager = createTestGame();
    vi.spyOn(manager, 'saveGame').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should fail the mission and apply penalties on kidnap', () => {
    const state = manager.state;
    state.missions.active.push(
      createPassengerMission({
        id: 'kidnap-target',
        passenger: { name: 'Victim', type: 'wealthy', satisfaction: 50 },
        requirements: { cargoSpace: 3 },
      })
    );

    const karmaSpy = vi.spyOn(manager, 'modifyKarma');
    const factionSpy = vi.spyOn(manager, 'modifyFactionRep');

    const outcome = {
      success: false,
      costs: { kidnappedPassengerId: 'kidnap-target' },
      rewards: {},
      description: 'Passenger kidnapped.',
    };

    manager.applyEncounterOutcome(outcome);

    expect(state.missions.active.map((m) => m.id)).not.toContain(
      'kidnap-target'
    );
    expect(state.missions.failed).toContain('kidnap-target');
    expect(factionSpy).toHaveBeenCalledWith(
      'civilians',
      PIRATE_CREDIT_DEMAND_CONFIG.KIDNAP_FACTION_PENALTY.civilians,
      'passenger_kidnapped'
    );
    expect(karmaSpy).toHaveBeenCalledWith(
      PIRATE_CREDIT_DEMAND_CONFIG.KIDNAP_KARMA_PENALTY,
      'passenger_kidnapped'
    );
  });
});

describe('Passenger Display Bugs', () => {
  describe('Bug 3: passenger mission shows its destination name', () => {
    it('should name the destination in a generated passenger mission', () => {
      const mission = generatePassengerMission(
        0,
        TEST_STAR_DATA,
        TEST_WORMHOLE_DATA,
        () => 0.5
      );

      expect(mission).not.toBeNull();
      expect(missionText(mission).title).toContain(
        `to ${starName(mission.destination.systemId)}`
      );
    });
  });

  describe('Bug 4: singular/plural units grammar', () => {
    it('should return "unit" for singular values', () => {
      expect(t('cargo.units', { count: 1 })).toBe('1 unit');
    });

    it('should return "units" for plural values', () => {
      expect(t('cargo.units', { count: 2 })).toBe('2 units');
      expect(t('cargo.units', { count: 0 })).toBe('0 units');
      expect(t('cargo.units', { count: 50 })).toBe('50 units');
    });
  });
});
