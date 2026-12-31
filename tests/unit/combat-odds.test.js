import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  COMBAT_CONFIG,
  NEGOTIATION_CONFIG,
} from '../../src/game/constants/danger.js';
import { SHIP_CONFIG } from '../../src/game/constants/ship.js';
import { escalateEncounter } from '@game/utils/pirate-rules.js';
import { createRealGame } from '../test-utils.js';

/**
 * The odds a player is shown and the odds the resolver rolls against come
 * from one calculation, so they cannot drift apart.
 */
describe('Combat odds', () => {
  let game;

  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createRealGame();
    const state = game.state;
    state.ship.engine = 100;
    state.ship.quirks = [];
    state.ship.upgrades = [];
    state.player.karma = 0;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each([
    ['weak', 0.1, 'bonus', 'Weak Crew'],
    ['strong', -0.1, 'penalty', 'Strong Crew'],
    ['dangerous', -0.2, 'penalty', 'Dangerous Crew'],
  ])(
    'a %s crew shifts every combat chance',
    (threatLevel, shift, type, name) => {
      const odds = game.getCombatOdds({ threatLevel });

      expect(odds.evasive.finalChance).toBeCloseTo(
        COMBAT_CONFIG.EVASIVE.BASE_CHANCE + shift
      );
      expect(odds.returnFire.finalChance).toBeCloseTo(
        COMBAT_CONFIG.RETURN_FIRE.BASE_CHANCE + shift
      );
      expect(odds.distressCall.finalChance).toBeCloseTo(
        COMBAT_CONFIG.DISTRESS_CALL.BASE_CHANCE + shift
      );
      expect(odds.evasive.modifiers).toContainEqual({
        name,
        value: expect.closeTo(shift),
        type,
      });
    }
  );

  it('a moderate crew adds no line to the odds', () => {
    const odds = game.getCombatOdds({ threatLevel: 'moderate' });

    expect(odds.evasive.modifiers.some((m) => m.name.endsWith('Crew'))).toBe(
      false
    );
  });

  it('a worn engine lowers the evasive chance the resolver rolls against', () => {
    game.state.ship.engine = COMBAT_CONFIG.ENGINE_PENALTY_THRESHOLD - 1;
    const healthyChance = COMBAT_CONFIG.EVASIVE.BASE_CHANCE;
    const wornChance = healthyChance + COMBAT_CONFIG.ENGINE_PENALTY_VALUE;
    const rollBetween = (healthyChance + wornChance) / 2;

    const result = game.combatManager.resolveEvasiveManeuvers(
      { threatLevel: 'moderate' },
      { player: { karma: 0 }, ship: { quirks: [], upgrades: [], engine: 40 } },
      rollBetween
    );

    expect(result.success).toBe(false);
  });

  it('reports the worn-engine penalty in the combat odds', () => {
    game.state.ship.engine = COMBAT_CONFIG.ENGINE_PENALTY_THRESHOLD - 1;

    const odds = game.getCombatOdds({ threatLevel: 'moderate' });

    expect(odds.evasive.finalChance).toBeCloseTo(
      COMBAT_CONFIG.EVASIVE.BASE_CHANCE + COMBAT_CONFIG.ENGINE_PENALTY_VALUE
    );
    expect(odds.evasive.modifiers).toContainEqual({
      name: 'Poor Engine Condition',
      value: COMBAT_CONFIG.ENGINE_PENALTY_VALUE,
      type: 'penalty',
    });
  });

  it('escalating from moderate to strong costs 10 points', () => {
    const before = game.getCombatOdds({ threatLevel: 'moderate' });
    const after = game.getCombatOdds(
      escalateEncounter({ threatLevel: 'moderate' })
    );

    expect(before.evasive.finalChance - after.evasive.finalChance).toBeCloseTo(
      0.1
    );
  });

  it('includes the sensitive_sensors bonus in the distress call chance', () => {
    game.state.ship.quirks = ['sensitive_sensors'];

    const odds = game.getCombatOdds({ threatLevel: 'moderate' });

    expect(odds.distressCall.finalChance).toBeCloseTo(
      COMBAT_CONFIG.DISTRESS_CALL.BASE_CHANCE +
        SHIP_CONFIG.QUIRKS.sensitive_sensors.effects.distressChance
    );
  });

  it('every shown combat chance is the threshold the resolver rolls against', () => {
    const state = game.state;
    state.ship.engine = 30;
    state.ship.quirks = ['hot_thruster', 'sensitive_sensors'];
    state.ship.upgrades = ['efficient_drive'];
    state.player.karma = -120;
    const encounter = { threatLevel: 'strong' };
    const odds = game.getCombatOdds(encounter);
    const view = {
      player: { karma: state.player.karma },
      ship: {
        quirks: state.ship.quirks,
        upgrades: state.ship.upgrades,
        engine: state.ship.engine,
      },
    };
    const eps = 1e-6;
    const cases = [
      ['resolveEvasiveManeuvers', odds.evasive.finalChance],
      ['resolveReturnFire', odds.returnFire.finalChance],
      ['resolveDistressCall', odds.distressCall.finalChance],
    ];

    for (const [method, chance] of cases) {
      const cm = game.combatManager;
      expect(cm[method](encounter, view, chance - eps).success).toBe(true);
      expect(cm[method](encounter, view, chance + eps).success).toBe(false);
    }
  });

  it('negotiation odds match the negotiation resolver', () => {
    game.state.player.karma = 200;

    const odds = game.getNegotiationOdds();

    expect(odds.counterProposal.finalChance).toBeCloseTo(
      NEGOTIATION_CONFIG.COUNTER_PROPOSAL.BASE_CHANCE + 0.1
    );
    expect(odds.medicineClaim.finalChance).toBeCloseTo(
      NEGOTIATION_CONFIG.MEDICINE_CLAIM.SYMPATHY_CHANCE + 0.1
    );
    expect(odds.counterProposal.modifiers).toEqual([
      { name: 'Good Karma', value: expect.closeTo(0.1), type: 'bonus' },
    ]);
  });

  it.each([-100, 0, 100])(
    'every shown negotiation chance is the threshold rolled against, at karma %i',
    (karma) => {
      const state = game.state;
      state.player.karma = karma;
      state.ship.cargo = [{ good: 'medicine', qty: 10, buyPrice: 10 }];
      const odds = game.getNegotiationOdds();

      for (const [method, chance] of [
        ['resolveCounterProposal', odds.counterProposal.finalChance],
        ['resolveMedicineClaim', odds.medicineClaim.finalChance],
      ]) {
        const nm = game.negotiationManager;
        expect(nm[method]({}, state, chance - 1e-6).success).toBe(true);
        expect(nm[method]({}, state, chance + 1e-6).success).toBe(false);
      }
    }
  );

  it('negotiation odds list no karma modifier too small to see', () => {
    game.state.player.karma = 1;

    const odds = game.getNegotiationOdds();

    expect(odds.counterProposal.modifiers).toEqual([]);
    expect(odds.medicineClaim.modifiers).toEqual([]);
  });
});
