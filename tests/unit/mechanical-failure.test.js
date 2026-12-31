import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { MechanicalFailureManager } from '../../src/game/state/managers/mechanical-failure.js';
import { FAILURE_CONFIG } from '../../src/game/constants/danger.js';
import { SHIP_CONFIG } from '../../src/game/constants/ship.js';
import { outcomeText } from '../test-utils.js';

describe('MechanicalFailureManager', () => {
  let manager;
  let mockState;
  let capabilities;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});

    mockState = {
      player: { daysElapsed: 10, currentSystem: 0, credits: 10000 },
      ship: { hull: 100, engine: 100, lifeSupport: 100 },
    };

    capabilities = {
      getDaysElapsed: () => mockState.player.daysElapsed,
      getGameSeed: () => '',
      getCurrentSystem: () => mockState.player.currentSystem,
      getShipCondition: () => ({
        hull: mockState.ship.hull,
        engine: mockState.ship.engine,
        lifeSupport: mockState.ship.lifeSupport,
      }),
      getCredits: () => mockState.player.credits,
      getShipQuirks: () => [],
      getShipUpgrades: () => [],
      getKarma: () => 0,
      emit: vi.fn(),
      markDirty: vi.fn(),
    };

    manager = new MechanicalFailureManager(capabilities);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('checkMechanicalFailure', () => {
    it('returns null when all conditions are above thresholds', () => {
      const result = manager.checkMechanicalFailure();
      expect(result).toBe(null);
    });

    // Rolls are seeded by day, so this range holds days that break any system
    it.each([
      ['hull', 'hull_breach', FAILURE_CONFIG.HULL_BREACH],
      ['engine', 'engine_failure', FAILURE_CONFIG.ENGINE_FAILURE],
      ['lifeSupport', 'life_support', FAILURE_CONFIG.LIFE_SUPPORT],
    ])(
      '%s can break down below its safe threshold, never at it',
      (system, type, { CONDITION_THRESHOLD }) => {
        const failuresAt = (condition) => {
          mockState.ship[system] = condition;
          const failures = [];
          for (let day = 0; day < 200; day++) {
            mockState.player.daysElapsed = day;
            const failure = manager.checkMechanicalFailure();
            if (failure) failures.push(failure);
          }
          return failures;
        };

        expect(failuresAt(CONDITION_THRESHOLD)).toEqual([]);

        const severity = CONDITION_THRESHOLD - 1;
        const failures = failuresAt(severity);
        expect(failures.length).toBeGreaterThan(0);
        for (const failure of failures) {
          expect(failure).toEqual({ type, severity });
        }
      }
    );
  });

  describe('resolveMechanicalFailure', () => {
    it('dispatches hull_breach to resolveHullBreach', () => {
      const result = manager.resolveMechanicalFailure('hull_breach', null);
      expect(result.costs.hull).toBe(FAILURE_CONFIG.HULL_BREACH.HULL_DAMAGE);
      expect(result.costs.cargoLoss).toBe(true);
    });

    it('dispatches engine_failure to resolveEngineFailure', () => {
      const result = manager.resolveMechanicalFailure(
        'engine_failure',
        'call_for_help'
      );
      expect(result.costs.credits).toBe(
        FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP.CREDITS_COST
      );
    });

    it('dispatches life_support to resolveLifeSupportEmergency', () => {
      const result = manager.resolveMechanicalFailure('life_support', null);
      expect(result.costs.lifeSupport).toBe(
        FAILURE_CONFIG.LIFE_SUPPORT.EMERGENCY_COST
      );
    });

    it('throws on unknown failure type', () => {
      expect(() =>
        manager.resolveMechanicalFailure('warp_core_breach', null)
      ).toThrow('Unknown failure type: warp_core_breach');
    });
  });

  describe('resolveHullBreach', () => {
    it('returns hull damage and cargo loss', () => {
      const result = manager.resolveHullBreach();
      expect(result).toEqual({
        success: false,
        costs: {
          hull: FAILURE_CONFIG.HULL_BREACH.HULL_DAMAGE,
          cargoLoss: true,
          survivable: true,
        },
        rewards: {},
        descriptionKey: 'game.ship.failure.hullBreach',
        descriptionParams: {},
      });
    });

    // cargoLoss empties the hold, so the text must not promise a partial
    // loss; but the hold may be empty and a hidden compartment survives, so
    // it must not claim "all cargo" either
    it('says the hold was lost, not all cargo', () => {
      const description = outcomeText(manager.resolveHullBreach());
      expect(description).toMatch(/hold vented to space/);
      expect(description).not.toMatch(/all cargo/);
    });
  });

  describe('resolveEngineFailure', () => {
    it('emergency_restart succeeds when rng is below threshold', () => {
      const rng = FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART.CHANCE - 0.01;
      const result = manager.resolveEmergencyRestart(rng);
      expect(result.success).toBe(true);
      expect(result.costs.engine).toBe(
        FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART.ENGINE_COST
      );
    });

    it('emergency_restart fails when rng is at or above threshold', () => {
      const rng = FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART.CHANCE;
      const result = manager.resolveEmergencyRestart(rng);
      expect(result.success).toBe(false);
      expect(result.costs.engine).toBe(
        FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART.ENGINE_COST
      );
    });

    it('call_for_help returns credits cost and days delay', () => {
      const result = manager.resolveCallForHelp();
      expect(result).toEqual({
        success: true,
        costs: {
          credits: FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP.CREDITS_COST,
          days: FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP.DAYS_DELAY,
          survivable: true,
        },
        rewards: { engineMinimum: SHIP_CONFIG.CONDITION_BOUNDS.MAX },
        descriptionKey: 'game.ship.failure.callForHelp',
        descriptionParams: {},
      });
    });

    it('jury_rig succeeds when rng is below threshold', () => {
      const rng = FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.CHANCE - 0.01;
      const result = manager.resolveJuryRig(rng);
      expect(result.success).toBe(true);
      expect(result.costs.engine).toBe(
        FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.ENGINE_COST
      );
    });

    it('jury_rig fails when rng is at or above threshold', () => {
      const rng = FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.CHANCE;
      const result = manager.resolveJuryRig(rng);
      expect(result.success).toBe(false);
      expect(result.costs.engine).toBe(
        FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.ENGINE_COST
      );
    });

    it('throws on unknown engine repair choice', () => {
      expect(() =>
        manager.resolveEngineFailure('percussive_maintenance', 0.5)
      ).toThrow('Unknown engine failure repair choice: percussive_maintenance');
    });
  });

  describe('resolveLifeSupportEmergency', () => {
    it('returns life support damage', () => {
      const result = manager.resolveLifeSupportEmergency();
      expect(result).toEqual({
        success: false,
        costs: {
          lifeSupport: FAILURE_CONFIG.LIFE_SUPPORT.EMERGENCY_COST,
          survivable: true,
        },
        rewards: {},
        descriptionKey: 'game.ship.failure.lifeSupport',
        descriptionParams: {},
      });
    });
  });
});
