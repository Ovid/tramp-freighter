import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DISTRESS_CONFIG } from '@game/constants/danger.js';
import { systemLostTo, takenCosts } from '@game/utils/taken-costs.js';

import { createRealGame } from '../test-utils.js';

const have = (condition) => ({
  fuel: 100,
  credits: 1000,
  hull: 100,
  engine: 100,
  lifeSupport: 100,
  ...condition,
});

describe('damage the ship survives', () => {
  it('stops at 1%', () => {
    expect(
      takenCosts({ hull: 20, survivable: true }, have({ hull: 12 })).hull
    ).toBe(11);
  });

  it('never raises a system already below 1%', () => {
    expect(
      takenCosts({ hull: 20, survivable: true }, have({ hull: 0.6 })).hull
    ).toBe(0);
  });

  it('still takes all the fuel and credits there are', () => {
    expect(
      takenCosts({ fuel: 200, credits: 5000, survivable: true }, have())
    ).toMatchObject({ fuel: 100, credits: 1000 });
  });

  it('leaves other damage able to take everything', () => {
    expect(takenCosts({ hull: 20 }, have({ hull: 12 })).hull).toBe(12);
  });
});

describe('systemLostTo', () => {
  it('names a system left at a rounded 0%', () => {
    expect(systemLostTo({ hull: 20 }, have({ hull: 20.4 }))).toBe('hull');
    expect(systemLostTo({ hull: 20 }, have({ hull: 20.5 }))).toBeNull();
  });

  it('ignores a failed system the costs did not hit', () => {
    expect(
      systemLostTo({ engine: 5 }, have({ hull: 0, engine: 50 }))
    ).toBeNull();
  });

  it('names nothing for survivable costs', () => {
    expect(
      systemLostTo({ hull: 20, survivable: true }, have({ hull: 1 }))
    ).toBeNull();
  });
});

describe('encounters that cannot destroy the ship', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const conditionAfter = (encounter, ...choices) => {
    game.startEncounter(encounter);
    for (const choice of choices) game.chooseEncounterOption(choice);
    expect(game.getOpenEncounter()).toBeNull();
    const { hull, engine, lifeSupport } = game.getShip();
    return { hull, engine, lifeSupport };
  };

  it.each([
    ['a surrender', ['surrender']],
    ['an accepted demand', ['negotiate', 'accept_demand']],
  ])('%s that cannot be paid leaves the system at 1%%', (_name, choices) => {
    game.updateCredits(0);
    game.updateCargo([]);
    game.updateShipCondition(5, 5, 5);

    const after = conditionAfter(
      {
        type: 'pirate',
        encounter: {
          id: 'p',
          type: 'pirate',
          systemId: 0,
          threatLevel: 'moderate',
        },
      },
      ...choices
    );

    expect(Object.values(after).sort()).toEqual([1, 5, 5]);
  });

  it.each([
    ['hull_breach', null],
    ['life_support', null],
    ['engine_failure', 'emergency_restart'],
    ['engine_failure', 'call_for_help'],
    ['engine_failure', 'jury_rig'],
  ])(
    'a %s handled by %s leaves every system at 1%% or more',
    (type, choice) => {
      game.updateCredits(50000);
      game.updateShipCondition(3, 3, 3);

      const after = conditionAfter(
        { type: 'mechanical_failure', encounter: { type, severity: 3 } },
        choice
      );

      expect(Math.min(...Object.values(after))).toBeGreaterThanOrEqual(1);
    }
  );
});

describe('answering a distress call on failing life support', () => {
  const { LIFE_SUPPORT_COST } = DISTRESS_CONFIG.RESPOND;

  it.each([
    [LIFE_SUPPORT_COST, false],
    [LIFE_SUPPORT_COST + 0.4, false],
    [LIFE_SUPPORT_COST + 0.5, true],
  ])('at %s%% is allowed: %s', (lifeSupport, allowed) => {
    const game = createRealGame();
    game.updateShipCondition(100, 100, lifeSupport);

    const check = game.validateDistressChoice('respond');

    expect(check.valid).toBe(allowed);
    if (!allowed) expect(check.reasonKey).toBe('game.distress.noLifeSupport');
  });
});
