import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import * as constants from '../../src/game/constants.js';
import { EconomicEventsSystem } from '../../src/game/game-events.js';
import { getConditionClass } from '../../src/game/utils/string-utils.js';

// Frozen copy of every exported constant, taken before the constants were
// reorganised; a value that moves module must keep its name and value.
const frozen = JSON.parse(
  readFileSync(
    new URL('../fixtures/game-constants/constants.json', import.meta.url),
    'utf8'
  )
);

describe('Game constant values', () => {
  it('every exported constant keeps its name and value', () => {
    expect(JSON.parse(JSON.stringify({ ...constants }))).toEqual(frozen);
  });

  it('economic events keep their price modifiers and daily chances', () => {
    const summary = Object.fromEntries(
      Object.entries(EconomicEventsSystem.EVENT_TYPES).map(([key, type]) => [
        key,
        {
          modifiers: type.modifiers,
          chance: type.chance,
          targetSystems: type.targetSystems,
          duration: type.duration,
        },
      ])
    );

    expect(summary).toEqual({
      mining_strike: {
        modifiers: { ore: 1.5, tritium: 1.3 },
        chance: 0.05,
        targetSystems: 'mining',
        duration: frozen.ECONOMY_CONFIG.EVENT_DURATION_DAYS.mining_strike,
      },
      medical_emergency: {
        modifiers: { medicine: 2.0 },
        chance: 0.03,
        targetSystems: 'any',
        duration: frozen.ECONOMY_CONFIG.EVENT_DURATION_DAYS.medical_emergency,
      },
      festival: {
        modifiers: { electronics: 1.75, grain: 1.2 },
        chance: 0.04,
        targetSystems: 'core',
        duration: frozen.ECONOMY_CONFIG.EVENT_DURATION_DAYS.festival,
      },
    });
  });

  it.each([
    [100, 'good'],
    [75, 'good'],
    [74, 'fair'],
    [50, 'fair'],
    [49, 'poor'],
    [25, 'poor'],
    [24, 'critical'],
    [0, 'critical'],
  ])('a condition of %i%% is shown as %s', (condition, expected) => {
    expect(getConditionClass(condition)).toBe(expected);
  });
});
