import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { createRealGame } from '../test-utils.js';

/**
 * Every hold's stacks are checked when a save is restored, and a bad one is
 * refused with a reason naming it.
 *
 * Feature: save-load
 */

const STACK = {
  good: 'grain',
  qty: 3,
  buyPrice: 10,
  buySystem: 0,
  buySystemName: 'Sol',
  buyDate: 0,
};

function savedState() {
  return JSON.parse(JSON.stringify(createRealGame().state));
}

function npcWith(storedCargo) {
  return {
    rep: 0,
    lastInteraction: 0,
    flags: [],
    interactions: 0,
    storedCargo,
  };
}

function restore(state) {
  return new GameCoordinator(STAR_DATA, WORMHOLE_DATA).restoreState(state);
}

const REFUSAL = 'Save data failed structure validation: ';

describe('Save stack checks on restore', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it('refuses a null main-hold element by name', () => {
    const state = savedState();
    state.ship.cargo = [null];

    expect(restore(state)).toEqual({
      success: false,
      reason: `${REFUSAL}ship.cargo[0] is not an object`,
    });
  });

  it('refuses a hidden-hold stack whose qty is not a number', () => {
    const state = savedState();
    state.ship.hiddenCargo = [{ ...STACK, qty: '5' }];

    expect(restore(state)).toEqual({
      success: false,
      reason: `${REFUSAL}ship.hiddenCargo[0].qty is not a number`,
    });
  });

  it('refuses NPC storage that is not a list', () => {
    const state = savedState();
    state.npcs = { test_npc: npcWith({}) };

    expect(restore(state)).toEqual({
      success: false,
      reason: `${REFUSAL}npcs.test_npc.storedCargo is not an array`,
    });
  });

  it('refuses a stored stack with no price, naming it', () => {
    const state = savedState();
    const { buyPrice: _omitted, ...unpriced } = STACK;
    state.npcs = { test_npc: npcWith([STACK, unpriced]) };

    expect(restore(state)).toEqual({
      success: false,
      reason: `${REFUSAL}npcs.test_npc.storedCargo[1] has no numeric buyPrice`,
    });
  });

  it('keeps the price of a hidden-hold stack saved under purchasePrice', () => {
    const state = savedState();
    const { buyPrice: _renamed, ...rest } = STACK;
    state.ship.hiddenCargo = [{ ...rest, purchasePrice: 12 }];

    const result = restore(state);

    expect(result.success).toBe(true);
    expect(result.state.ship.hiddenCargo).toEqual([{ ...STACK, buyPrice: 12 }]);
  });

  it('keeps the price of a stored stack saved under purchasePrice', () => {
    const state = savedState();
    const { buyPrice: _renamed, ...rest } = STACK;
    state.npcs = { test_npc: npcWith([{ ...rest, purchasePrice: 12 }]) };

    const result = restore(state);

    expect(result.success).toBe(true);
    expect(result.state.npcs.test_npc.storedCargo).toEqual([
      { ...STACK, buyPrice: 12 },
    ]);
  });

  it('refuses a 4.0.0 save with a null NPC record by name', () => {
    const state = savedState();
    state.meta.version = '4.0.0';
    state.npcs = { test_npc: null };

    expect(restore(state)).toEqual({
      success: false,
      reason: `${REFUSAL}npcs.test_npc is missing`,
    });
  });

  it('refuses a 5.0.0 save whose holds or job lists are not lists, by name', () => {
    const cases = {
      'ship.cargo is not an array': (s) => (s.ship.cargo = {}),
      'ship.hiddenCargo is not an array': (s) => (s.ship.hiddenCargo = {}),
      'missions is malformed': (s) => (s.missions.active = {}),
      'missions is malformed ': (s) => (s.missions.board = 5),
    };
    for (const [reason, breakIt] of Object.entries(cases)) {
      const state = savedState();
      state.meta.version = '5.0.0';
      breakIt(state);

      expect(restore(state), reason).toEqual({
        success: false,
        reason: `${REFUSAL}${reason.trim()}`,
      });
    }
  });
});
