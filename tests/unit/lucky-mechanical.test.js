import { describe, expect, it, vi } from 'vitest';

import { FAILURE_CONFIG } from '@game/constants/danger.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { MechanicalFailureManager } from '@game/state/managers/mechanical-failure.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';

import { createRealGame } from '../test-utils.js';

// The failure check's generator: its first draw picks the failure, its
// second is the luck roll
function rolls(day) {
  const rng = new SeededRandom(buildEncounterSeed(day, 0, 'check_mechanical'));
  return [rng.next(), rng.next()];
}

// A day whose failure check breaches a weak hull and whose luck roll passes
function luckyBreachDay() {
  const luck = SHIP_CONFIG.QUIRKS.lucky_ship.effects.luckyNegate;
  for (let d = 0; d < 20000; d++) {
    const [failure, luckRoll] = rolls(d);
    if (failure < FAILURE_CONFIG.HULL_BREACH.CHANCE && luckRoll < luck) {
      return d;
    }
  }
  throw new Error('No lucky breach day in range');
}

function manager(day, quirks) {
  return new MechanicalFailureManager({
    getDaysElapsed: () => day,
    getGameSeed: () => '',
    getCurrentSystem: () => 0,
    getShipCondition: () => ({ hull: 10, engine: 100, lifeSupport: 100 }),
    getCredits: () => 0,
    getShipQuirks: () => quirks,
    getShipUpgrades: () => [],
    getKarma: () => 0,
    emit: vi.fn(),
    markDirty: vi.fn(),
  });
}

describe('Lucky Ship and mechanical failures', () => {
  const day = luckyBreachDay();

  it('marks a failure it undoes', () => {
    expect(manager(day, ['lucky_ship']).checkMechanicalFailure()).toEqual({
      type: 'hull_breach',
      severity: 10,
      luckyNegated: true,
    });
  });

  it('leaves the failure alone without Lucky Ship', () => {
    expect(manager(day, []).checkMechanicalFailure()).toEqual({
      type: 'hull_breach',
      severity: 10,
    });
  });

  it('resolves a failure luck undid with no cost', () => {
    const result = manager(day, ['lucky_ship']).resolveMechanicalFailure(
      'hull_breach',
      'lucky',
      true
    );
    expect(result).toEqual({
      success: true,
      costs: {},
      rewards: {},
      descriptionKey: 'danger.failure.luckyDescription',
      descriptionParams: {},
    });
  });

  it.each(['hull_breach', 'engine_failure', 'life_support'])(
    'refuses lucky for a %s that luck did not undo',
    (type) => {
      const result = manager(day, ['lucky_ship']).resolveMechanicalFailure(
        type,
        'lucky',
        false
      );
      expect(result).toEqual({
        refused: true,
        reason: expect.any(String),
        reasonKey: 'game.ship.failure.luckDidNotUndo',
        reasonParams: {},
      });
    }
  );

  it('generateEncounter carries luckyNegated to the panel', () => {
    const game = createRealGame({ seed: 'lucky' });
    const data = game.encounterTriggerManager.generateEncounter(
      { encounter: { generator: 'mechanical_failure' } },
      {
        system: 0,
        mechanicalResult: {
          type: 'hull_breach',
          severity: 10,
          luckyNegated: true,
        },
      }
    );
    expect(data.encounter.luckyNegated).toBe(true);
  });

  // A save made before an update keeps its failure, while the same day may
  // roll another one in the new version
  it.each([
    [true, 'resolved'],
    [false, undefined],
  ])(
    'goes by the open failure, not by a new roll: undone %s',
    (luckyNegated, kind) => {
      const game = createRealGame({ seed: 'lucky' });
      expect(game.mechanicalFailureManager.checkMechanicalFailure()).toBeNull();
      game.startEncounter({
        type: 'mechanical_failure',
        encounter: {
          id: 'f',
          type: 'engine_failure',
          systemId: 0,
          severity: 20,
          luckyNegated,
        },
      });
      const result = game.chooseEncounterOption('lucky');
      expect(result.kind).toBe(kind);
      expect(Boolean(result.refused)).toBe(!luckyNegated);
      expect(game.getOpenEncounter() === null).toBe(luckyNegated);
    }
  );
});
