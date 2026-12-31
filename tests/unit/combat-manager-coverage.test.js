import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { CombatManager } from '../../src/game/state/managers/combat.js';
import {
  COMBAT_CONFIG,
  KARMA_CONFIG,
} from '../../src/game/constants/danger.js';
import { SHIP_CONFIG } from '../../src/game/constants/ship.js';
import { outcomeText } from '../test-utils.js';

describe('CombatManager coverage', () => {
  let manager;
  let capabilities;

  const makeGameState = (overrides = {}) => ({
    player: {
      daysElapsed: 10,
      currentSystem: 0,
      karma: 0,
      credits: 5000,
      ...overrides.player,
    },
    ship: {
      quirks: [],
      upgrades: [],
      cargo: [{ good: 'grain', qty: 10, buyPrice: 100 }],
      ...overrides.ship,
    },
  });

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const state = makeGameState();
    capabilities = {
      getDaysElapsed: () => state.player.daysElapsed,
      getGameSeed: () => '',
      getCurrentSystem: () => state.player.currentSystem,
      getShipQuirks: () => state.ship.quirks,
      getShipUpgrades: () => state.ship.upgrades,
      getShipEngine: () => state.ship.engine,
      getKarma: () => state.player.karma,
      getShipCargo: () => state.ship.cargo,
      incrementDangerFlag: vi.fn(),
      emit: vi.fn(),
      markDirty: vi.fn(),
    };
    manager = new CombatManager(capabilities);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('validateCombatChoice', () => {
    it('refuses Dump Cargo with nothing in the hold', () => {
      manager = new CombatManager({ ...capabilities, getShipCargo: () => [] });
      expect(manager.validateCombatChoice('dump_cargo')).toEqual({
        valid: false,
        reason: 'Nothing in the hold to jettison',
        reasonKey: 'game.combat.nothingToJettison',
        reasonParams: {},
      });
      expect(
        manager.resolveCombatChoice({ threatLevel: 'moderate' }, 'dump_cargo')
      ).toEqual({
        refused: true,
        reason: 'Nothing in the hold to jettison',
        reasonKey: 'game.combat.nothingToJettison',
        reasonParams: {},
      });
      expect(capabilities.incrementDangerFlag).not.toHaveBeenCalled();
    });

    it('refuses Dump Cargo when the dump would take nothing', () => {
      // Half of a single unit rounds down to nothing jettisoned
      manager = new CombatManager({
        ...capabilities,
        getShipCargo: () => [{ good: 'grain', qty: 1, buyPrice: 100 }],
      });
      expect(manager.validateCombatChoice('dump_cargo').valid).toBe(false);
    });

    it('allows Dump Cargo with cargo aboard', () => {
      expect(manager.validateCombatChoice('dump_cargo')).toEqual({
        valid: true,
        reason: null,
      });
    });
  });

  describe('resolveDumpCargo', () => {
    it('always succeeds', () => {
      const result = manager.resolveDumpCargo();
      expect(result.success).toBe(true);
    });

    it('returns correct cargo and fuel costs', () => {
      const result = manager.resolveDumpCargo();
      expect(result.costs.cargoPercent).toBe(
        COMBAT_CONFIG.DUMP_CARGO.CARGO_LOSS_PERCENT
      );
      expect(result.costs.fuel).toBe(COMBAT_CONFIG.DUMP_CARGO.FUEL_COST);
    });

    it('returns empty rewards', () => {
      const result = manager.resolveDumpCargo();
      expect(result.rewards).toEqual({});
    });

    it('jettisons job cargo too', () => {
      expect(manager.resolveDumpCargo().costs.includeJobCargo).toBe(true);
    });
  });

  describe('resolveEvasiveManeuvers', () => {
    const encounter = { threatLevel: 'moderate' };

    it('succeeds with low rng', () => {
      const gameState = makeGameState();
      const result = manager.resolveEvasiveManeuvers(encounter, gameState, 0.1);
      expect(result.success).toBe(true);
      expect(result.costs.fuel).toBe(COMBAT_CONFIG.EVASIVE.SUCCESS_FUEL_COST);
      expect(result.costs.engine).toBe(
        COMBAT_CONFIG.EVASIVE.SUCCESS_ENGINE_COST
      );
    });

    it('fails with high rng', () => {
      const gameState = makeGameState();
      const result = manager.resolveEvasiveManeuvers(
        encounter,
        gameState,
        0.99
      );
      expect(result.success).toBe(false);
      expect(result.costs.hull).toBe(20);
    });

    it('applies hot_thruster bonus', () => {
      const gameState = makeGameState({
        ship: { quirks: ['hot_thruster'], upgrades: [] },
      });
      // With hot_thruster: base 0.7 + 0.1 = 0.8
      const result = manager.resolveEvasiveManeuvers(
        encounter,
        gameState,
        0.75
      );
      expect(result.success).toBe(true);
    });

    it('applies efficient_drive penalty', () => {
      const gameState = makeGameState({
        ship: { quirks: [], upgrades: ['efficient_drive'] },
      });
      // With efficient_drive: base 0.7 - 0.1 = 0.6
      const result = manager.resolveEvasiveManeuvers(
        encounter,
        gameState,
        0.65
      );
      expect(result.success).toBe(false);
    });

    it('applies the crew threat tier', () => {
      const gameState = makeGameState();
      // Base 0.7 - 0.2 for a dangerous crew = 0.5
      const result = manager.resolveEvasiveManeuvers(
        { threatLevel: 'dangerous' },
        gameState,
        0.55
      );
      expect(result.success).toBe(false);
    });
  });

  describe('resolveReturnFire', () => {
    const encounter = { threatLevel: 'moderate' };

    it('succeeds with low rng', () => {
      const gameState = makeGameState();
      const result = manager.resolveReturnFire(encounter, gameState, 0.1);
      expect(result.success).toBe(true);
      expect(result.costs.hull).toBe(10);
      expect(result.rewards.factionRep.outlaws).toBe(
        COMBAT_CONFIG.RETURN_FIRE.SUCCESS_OUTLAW_REP
      );
    });

    it('fails with high rng', () => {
      const gameState = makeGameState();
      const result = manager.resolveReturnFire(encounter, gameState, 0.99);
      expect(result.success).toBe(false);
      expect(result.costs.hull).toBe(30);
      expect(result.costs.credits).toBe(
        COMBAT_CONFIG.RETURN_FIRE.FAILURE_CREDITS_LOSS
      );
      expect(result.costs.cargoLoss).toBe(true);
    });

    it('failure hull damage is higher than success hull damage', () => {
      const gameState = makeGameState();
      const success = manager.resolveReturnFire(encounter, gameState, 0.1);
      const failure = manager.resolveReturnFire(encounter, gameState, 0.99);
      expect(failure.costs.hull).toBeGreaterThan(success.costs.hull);
    });
  });

  describe('resolveDistressCall', () => {
    const encounter = { threatLevel: 'moderate' };

    it('succeeds with low rng', () => {
      const gameState = makeGameState();
      const result = manager.resolveDistressCall(encounter, gameState, 0.1);
      expect(result.success).toBe(true);
      expect(result.rewards.factionRep.authorities).toBe(
        COMBAT_CONFIG.DISTRESS_CALL.SUCCESS_REP_GAIN
      );
    });

    it('fails with high rng', () => {
      const gameState = makeGameState();
      const result = manager.resolveDistressCall(encounter, gameState, 0.99);
      expect(result.success).toBe(false);
      expect(result.costs.hull).toBe(25);
    });

    it('applies sensitive_sensors bonus', () => {
      const gameState = makeGameState({
        ship: { quirks: ['sensitive_sensors'], upgrades: [] },
      });
      // Base 0.3 + 0.05 = 0.35
      const result = manager.resolveDistressCall(encounter, gameState, 0.32);
      expect(result.success).toBe(true);
    });
  });

  // The panels show getCombatHullDamage(); each resolver works out its own
  it.each([
    ['a plain ship', [], []],
    ['leaky seals', ['leaky_seals'], []],
    ['a reinforced hull', [], ['reinforced_hull']],
  ])(
    'charges the hull damage the panels show, with %s',
    (_, quirks, upgrades) => {
      const view = makeGameState({ ship: { quirks, upgrades } });
      manager = new CombatManager({
        ...capabilities,
        getShipQuirks: () => quirks,
        getShipUpgrades: () => upgrades,
      });
      const encounter = { threatLevel: 'moderate' };
      const hull = (method, roll) =>
        manager[method](encounter, view, roll).costs.hull;

      expect({
        evasive: { failure: hull('resolveEvasiveManeuvers', 0.99) },
        returnFire: {
          success: hull('resolveReturnFire', 0),
          failure: hull('resolveReturnFire', 0.99),
        },
        distressCall: { failure: hull('resolveDistressCall', 0.99) },
      }).toEqual(manager.getCombatHullDamage());
    }
  );

  describe('checkLuckyShipNegate', () => {
    it('returns false without lucky_ship quirk', () => {
      const gameState = makeGameState();
      expect(manager.checkLuckyShipNegate(gameState, 0.01)).toBe(false);
    });

    it('returns true with lucky_ship and low rng', () => {
      const gameState = makeGameState({
        ship: { quirks: ['lucky_ship'], upgrades: [] },
      });
      // Base chance is 0.05, so rng 0.01 should trigger
      expect(manager.checkLuckyShipNegate(gameState, 0.01)).toBe(true);
    });

    it('returns false with lucky_ship but high rng', () => {
      const gameState = makeGameState({
        ship: { quirks: ['lucky_ship'], upgrades: [] },
      });
      expect(manager.checkLuckyShipNegate(gameState, 0.99)).toBe(false);
    });

    it('karma increases lucky ship chance', () => {
      const gameState = makeGameState({
        player: { karma: 100 },
        ship: { quirks: ['lucky_ship'], upgrades: [] },
      });
      const baseChance = SHIP_CONFIG.QUIRKS.lucky_ship.effects.luckyNegate;
      const karmaBonus = 100 * KARMA_CONFIG.LUCKY_SHIP_KARMA_SCALE;
      const totalChance = baseChance + karmaBonus;
      expect(manager.checkLuckyShipNegate(gameState, totalChance - 0.001)).toBe(
        true
      );
    });
  });

  describe('applyHullDamageModifiers', () => {
    it('returns base damage with no modifiers', () => {
      const gameState = makeGameState();
      const damage = manager.applyHullDamageModifiers(20, gameState);
      expect(damage).toBe(20);
    });

    it('reduces damage with reinforced_hull', () => {
      const gameState = makeGameState({
        ship: { quirks: [], upgrades: ['reinforced_hull'] },
      });
      const damage = manager.applyHullDamageModifiers(20, gameState);
      const expected = Math.max(
        1,
        Math.round(
          20 * SHIP_CONFIG.UPGRADES.reinforced_hull.effects.combatHullDamage
        )
      );
      expect(damage).toBe(expected);
    });

    it('increases damage with leaky_seals', () => {
      const gameState = makeGameState({
        ship: { quirks: ['leaky_seals'], upgrades: [] },
      });
      const damage = manager.applyHullDamageModifiers(20, gameState);
      const expected = Math.max(
        1,
        Math.round(20 * SHIP_CONFIG.QUIRKS.leaky_seals.effects.combatHullDamage)
      );
      expect(damage).toBe(expected);
    });

    it('applies both reinforced_hull and leaky_seals', () => {
      const gameState = makeGameState({
        ship: { quirks: ['leaky_seals'], upgrades: ['reinforced_hull'] },
      });
      const damage = manager.applyHullDamageModifiers(20, gameState);
      let expected =
        20 * SHIP_CONFIG.UPGRADES.reinforced_hull.effects.combatHullDamage;
      expected *= SHIP_CONFIG.QUIRKS.leaky_seals.effects.combatHullDamage;
      expect(damage).toBe(Math.max(1, Math.round(expected)));
    });

    it('clamps minimum damage to 1', () => {
      const gameState = makeGameState({
        ship: { quirks: [], upgrades: ['reinforced_hull'] },
      });
      const damage = manager.applyHullDamageModifiers(1, gameState);
      expect(damage).toBeGreaterThanOrEqual(1);
    });
  });

  describe('resolveCombatChoice', () => {
    it('marks an outcome that damaged the hull as combat', () => {
      vi.spyOn(manager, 'resolveReturnFire').mockReturnValue({
        success: true,
        costs: { hull: 10 },
        rewards: {},
      });
      const result = manager.resolveCombatChoice(
        { threatLevel: 'moderate' },
        'return_fire'
      );
      expect(result.combat).toBe(true);
    });

    it('does not mark dumping cargo as combat', () => {
      const result = manager.resolveCombatChoice(
        { threatLevel: 'moderate' },
        'dump_cargo'
      );
      expect(result.combat).toBeUndefined();
    });

    it('throws for unknown choice', () => {
      expect(() =>
        manager.resolveCombatChoice({ threatLevel: 'moderate' }, 'bribe')
      ).toThrow('Unknown combat choice: bribe');
    });

    it('increments piratesFought flag', () => {
      manager.resolveCombatChoice({ threatLevel: 'moderate' }, 'dump_cargo');
      expect(capabilities.incrementDangerFlag).toHaveBeenCalledWith(
        'piratesFought'
      );
    });

    it.each([
      ['evasive', 'game.combat.evasive.'],
      ['return_fire', 'game.combat.returnFire.'],
      ['distress_call', 'game.combat.distressCall.'],
      ['dump_cargo', 'game.combat.dumpCargo'],
    ])('resolves %s as itself', (choice, keyPrefix) => {
      const result = manager.resolveCombatChoice(
        { threatLevel: 'moderate' },
        choice
      );
      expect(result.descriptionKey.startsWith(keyPrefix)).toBe(true);
    });
  });

  describe('successive rolls in one encounter', () => {
    const managerOnDay = (day, quirks = []) =>
      new CombatManager({
        ...capabilities,
        getDaysElapsed: () => day,
        getGameSeed: () => '',
        getShipQuirks: () => quirks,
      });

    // A failed flee proves the roll was at or above the evasive chance, the
    // highest of any option that rolls, so reusing it would fail every follow-up
    // that rolls
    it('return fire can succeed after a failed flee', () => {
      let followUpSuccesses = 0;
      for (let day = 0; day < 200; day++) {
        const m = managerOnDay(day);
        const flee = m.resolveCombatChoice(
          { threatLevel: 'moderate' },
          'evasive',
          'initial'
        );
        if (flee.success) continue;
        if (
          m.resolveCombatChoice(
            { threatLevel: 'moderate' },
            'return_fire',
            'combat'
          ).success
        )
          followUpSuccesses++;
      }
      expect(followUpSuccesses).toBeGreaterThan(0);
    });

    // The lucky check needs a roll below 5%, but it only runs after Return
    // Fire's roll came out at 45% or more, so it must draw its own number
    it('lucky_ship can rescue a failed roll', () => {
      let rescues = 0;
      for (let day = 0; day < 500; day++) {
        const result = managerOnDay(day, ['lucky_ship']).resolveCombatChoice(
          { threatLevel: 'moderate' },
          'return_fire'
        );
        if (outcomeText(result).startsWith('Lucky')) rescues++;
      }
      expect(rescues).toBeGreaterThan(0);
    });
  });

  describe('lucky_ship negation in combat', () => {
    // 0.99 fails every option's roll; 0.01 passes the separate luck roll
    it('can negate evasive failure', () => {
      const gameState = makeGameState({
        ship: { quirks: ['lucky_ship'], upgrades: [] },
      });
      const result = manager.resolveEvasiveManeuvers(
        { threatLevel: 'moderate' },
        gameState,
        0.99,
        0.01
      );
      expect(result.success).toBe(true);
    });

    it('can negate return fire failure', () => {
      const gameState = makeGameState({
        ship: { quirks: ['lucky_ship'], upgrades: [] },
      });
      const result = manager.resolveReturnFire(
        { threatLevel: 'moderate' },
        gameState,
        0.99,
        0.01
      );
      expect(result.success).toBe(true);
    });

    it('can negate distress call failure', () => {
      const gameState = makeGameState({
        ship: { quirks: ['lucky_ship'], upgrades: [] },
      });
      const result = manager.resolveDistressCall(
        { threatLevel: 'moderate' },
        gameState,
        0.99,
        0.01
      );
      expect(result.success).toBe(true);
    });
  });
});
