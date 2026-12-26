import { describe, it, expect, vi, afterEach } from 'vitest';

import { createRealGame } from '../test-utils.js';

describe('what an outcome actually takes', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reports the fuel and condition taken, short of the cost when there was less', () => {
    const game = createRealGame();
    game.updateFuel(8);
    game.updateShipCondition(4, 50, 3);

    const applied = game.applyEncounterOutcome({
      costs: { fuel: 15, hull: 10, engine: 5, lifeSupport: 7 },
    });

    expect(applied.resourcesTaken).toEqual({
      fuel: 8,
      hull: 4,
      engine: 5,
      lifeSupport: 3,
    });
  });

  it('remembers the hull a failed flee took, not the damage it dealt', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame();
    game.updateShipCondition(10, 100, 100);
    game.startEncounter({
      type: 'pirate',
      encounter: {
        id: 'p1',
        type: 'pirate',
        systemId: 0,
        threatLevel: 'moderate',
      },
    });
    vi.spyOn(game.combatManager, 'resolveCombatChoice').mockReturnValueOnce({
      success: false,
      description: 'Hit.',
      costs: { hull: 20 },
      rewards: {},
    });

    game.chooseEncounterOption('flee');

    expect(game.getOpenEncounter()?.fleeFailed).toEqual({ hullDamage: 10 });
  });

  it('previews what a cost would take without taking it', () => {
    const game = createRealGame();
    game.updateFuel(8);
    game.updateCredits(1200);

    expect(
      game.previewTakenCosts({ fuel: 15, credits: 5000, hull: 10 })
    ).toEqual({ fuel: 8, credits: 1200, hull: 10, engine: 0, lifeSupport: 0 });
    expect(game.getShip().fuel).toBe(8);
    expect(game.getPlayer().credits).toBe(1200);
  });

  it('previews whole numbers from a worn ship, as the HUD shows them', () => {
    const game = createRealGame();
    game.updateShipCondition(18.4, 12.6, 100);

    expect(game.previewTakenCosts({ hull: 20, engine: 15 })).toMatchObject({
      hull: 18,
      engine: 13,
    });
  });

  it('reports from a worn ship what the preview promised, and takes it all', () => {
    const game = createRealGame();
    // Taking a rounded 18 would leave 0.4
    game.updateShipCondition(18.4, 100, 100);
    const costs = { hull: 20 };
    const preview = game.previewTakenCosts(costs);

    const applied = game.applyEncounterOutcome({ costs });

    expect(preview.hull).toBe(18);
    expect(applied.resourcesTaken.hull).toBe(18);
    expect(game.getShip().hull).toBe(0);
  });
});
