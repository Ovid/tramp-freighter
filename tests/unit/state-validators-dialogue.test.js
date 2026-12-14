import { describe, it, expect, beforeEach, vi } from 'vitest';
import { validateStateStructure } from '../../src/game/state/state-validators.js';

describe('validateStateStructure NPC validation', () => {
  let validState;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});

    validState = {
      meta: { version: '5.0', timestamp: Date.now() },
      player: {
        currentSystem: 0,
        credits: 1000,
        daysElapsed: 10,
        karma: 0,
        debt: 0,
        factions: { traders: 0, civilians: 0, outlaws: 0, authorities: 0 },
      },
      ship: {
        name: 'Test',
        fuel: 100,
        hull: 100,
        engine: 100,
        lifeSupport: 100,
        cargoCapacity: 50,
        fuelCapacity: 100,
        cargo: [],
        quirks: [],
        upgrades: [],
      },
      world: {
        visitedSystems: [0],
      },
      missions: {
        active: [],
        completed: [],
        failed: [],
        board: [],
      },
    };
  });

  it('rejects NPC state with non-number rep', () => {
    validState.npcs = {
      chen: { rep: 'high', lastInteraction: 0, flags: [], interactions: 0 },
    };
    expect(validateStateStructure(validState)).toBe(false);
  });

  it('rejects NPC state with non-array flags', () => {
    validState.npcs = {
      chen: { rep: 10, lastInteraction: 0, flags: 'none', interactions: 0 },
    };
    expect(validateStateStructure(validState)).toBe(false);
  });

  it('accepts valid NPC state', () => {
    validState.npcs = {
      chen: { rep: 10, lastInteraction: 0, flags: [], interactions: 5 },
    };
    expect(validateStateStructure(validState)).toBe(true);
  });
});
