import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import * as economyConstants from '../../src/game/constants/economy.js';
import * as shipConstants from '../../src/game/constants/ship.js';
import * as navigationConstants from '../../src/game/constants/navigation.js';
import * as missionsConstants from '../../src/game/constants/missions.js';
import * as npcsConstants from '../../src/game/constants/npcs.js';
import * as dangerConstants from '../../src/game/constants/danger.js';
import * as narrativeConstants from '../../src/game/constants/narrative.js';
import * as gameConstants from '../../src/game/constants/game.js';
import * as renderConfig from '../../src/game/render-config.js';
import { STAR_KINDS, starKind } from '../../src/game/utils/star-systems.js';
import * as saveFormat from '../../src/game/save-format.js';
import { EVENT_NAMES } from '../../src/game/event-names.js';
import * as uiConfig from '../../src/components/ui-config.js';
import * as i18nConfig from '../../src/i18n/i18n-config.js';
import { ECONOMIC_EVENTS } from '../../src/game/data/economic-events.js';
import { EconomicEventsSystem } from '../../src/game/game-events.js';
import { getConditionClass } from '../../src/components/condition-class.js';
import enMissions from '../../src/i18n/locales/en/missions.js';

// Frozen copy of every exported constant: one that moves to another module
// must keep its name and value.
const frozen = JSON.parse(
  readFileSync(
    new URL('../fixtures/game-constants/constants.json', import.meta.url),
    'utf8'
  )
);

// Every value that left its frozen place, put back where it was frozen. A
// moved value missing from this map, or one added without being listed,
// fails the comparison with the frozen copy.
function reassembleFrozenShape() {
  const all = JSON.parse(
    JSON.stringify({
      ...economyConstants,
      ...shipConstants,
      ...navigationConstants,
      ...missionsConstants,
      ...npcsConstants,
      ...dangerConstants,
      ...narrativeConstants,
      ...gameConstants,
      ...renderConfig,
      // Star kinds are in the English catalog; the table keeps their ids
      STAR_KINDS: Object.fromEntries(
        Object.keys(STAR_KINDS).map((letter) => [letter, starKind(letter)])
      ),
      ...saveFormat,
      EVENT_NAMES,
      ...uiConfig,
      ...i18nConfig,
    })
  );
  const take = (key) => {
    const value = all[key];
    delete all[key];
    return value;
  };

  all.ECONOMY_CONFIG.EVENT_DURATION_DAYS = Object.fromEntries(
    Object.entries(ECONOMIC_EVENTS).map(([key, event]) => [key, event.duration])
  );
  all.SHIP_CONFIG.UI_CONDITION_DISPLAY_THRESHOLDS = take(
    'CONDITION_DISPLAY_THRESHOLDS'
  );
  all.COMBAT_CONFIG.DISPLAY_THRESHOLDS = take('COMBAT_DISPLAY_THRESHOLDS');
  all.KARMA_CONFIG.DISPLAY_THRESHOLDS = take('KARMA_DISPLAY_THRESHOLDS');
  all.ACHIEVEMENTS_CONFIG.TOAST_DURATION = take('ACHIEVEMENT_TOAST_DURATION');
  const repairAmounts = all.REPAIR_CONFIG.REPAIR_AMOUNTS;
  delete all.REPAIR_CONFIG.REPAIR_AMOUNTS;
  all.UI_CONFIG = {
    REPAIR_AMOUNTS: repairAmounts,
    MARK_DIRTY_DEBOUNCE_MS: take('MARK_DIRTY_DEBOUNCE_MS'),
    UNEXPECTED_ERROR_NOTICE_COOLDOWN_MS: take(
      'UNEXPECTED_ERROR_NOTICE_COOLDOWN_MS'
    ),
    MOBILE_BREAKPOINT_PX: take('MOBILE_BREAKPOINT_PX'),
  };
  // Passenger lines are in the English catalog; the config keeps their count
  for (const [type, config] of Object.entries(all.PASSENGER_CONFIG.TYPES)) {
    config.dialogue = Array.from(
      { length: config.lineCount },
      (_, i) => enMissions[`passenger.${type}.line.${i}`]
    );
    delete config.lineCount;
  }
  // Passenger names are in the catalogs too; the config keeps their ids
  const { FIRST_NAMES, LAST_NAMES } = all.PASSENGER_CONFIG;
  all.PASSENGER_CONFIG.FIRST_NAMES = FIRST_NAMES.map(
    (id) => enMissions[`passenger.firstName.${id}`]
  );
  all.PASSENGER_CONFIG.LAST_NAMES = LAST_NAMES.map(
    (id) => enMissions[`passenger.lastName.${id}`]
  );
  return all;
}

describe('Game constant values', () => {
  it('every exported constant keeps its name and value', () => {
    expect(reassembleFrozenShape()).toEqual(frozen);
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
        chance: 0.025,
        targetSystems: 'mining',
        duration: frozen.ECONOMY_CONFIG.EVENT_DURATION_DAYS.mining_strike,
      },
      medical_emergency: {
        modifiers: { medicine: 2.0 },
        chance: 0.01,
        targetSystems: 'any',
        duration: frozen.ECONOMY_CONFIG.EVENT_DURATION_DAYS.medical_emergency,
      },
      festival: {
        modifiers: { electronics: 1.75, grain: 1.2 },
        chance: 0.02,
        targetSystems: 'core',
        duration: frozen.ECONOMY_CONFIG.EVENT_DURATION_DAYS.festival,
      },
    });
  });

  it.each([
    [100, 'good'],
    [75, 'good'],
    // Shown as 75%, so it takes the colour of 75%
    [74.6, 'good'],
    [74.4, 'fair'],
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
