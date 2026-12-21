import { describe, it, expect } from 'vitest';
import { addStateDefaults } from '../../src/game/state/save-repairs.js';
import { validateStateStructure } from '../../src/game/state/save-structure.js';
import { STAR_DATA } from '../../src/game/data/star-data';
import { createTestGame } from '../test-utils.js';

/**
 * Feature: open encounter, save round-trip
 */
const PIRATE = {
  type: 'pirate',
  encounter: { id: 'p1', type: 'pirate', systemId: 0, threatLevel: 'moderate' },
};

function savedWith(openEncounter) {
  const state = JSON.parse(JSON.stringify(createTestGame().getState()));
  state.world.openEncounter = openEncounter;
  return state;
}

describe('open encounter in the save', () => {
  it('a new game has no open encounter', () => {
    expect(createTestGame().getState().world.openEncounter).toBeNull();
  });

  it('a save without openEncounter loads with null', () => {
    const state = savedWith(undefined);
    delete state.world.openEncounter;
    expect(addStateDefaults(state, STAR_DATA).world.openEncounter).toBeNull();
  });

  it('accepts a well-formed open encounter', () => {
    expect(
      validateStateStructure(
        savedWith({ encounter: PIRATE, phase: 'combat', escalated: false })
      )
    ).toBe(true);
  });

  it.each([
    ['a non-object', 'pirate'],
    [
      'an unknown type',
      {
        encounter: { ...PIRATE, type: 'ghost' },
        phase: 'initial',
        escalated: false,
      },
    ],
    [
      'an unknown phase',
      { encounter: PIRATE, phase: 'escalated_combat', escalated: false },
    ],
    [
      'a non-object encounter',
      {
        encounter: { type: 'pirate', encounter: null },
        phase: 'initial',
        escalated: false,
      },
    ],
    [
      'a non-boolean escalated',
      { encounter: PIRATE, phase: 'initial', escalated: 'yes' },
    ],
    [
      'a failed flee without its damage',
      {
        encounter: PIRATE,
        phase: 'combat',
        escalated: false,
        fleeFailed: {},
      },
    ],
  ])('rejects %s', (_label, value) => {
    expect(validateStateStructure(savedWith(value))).toBe(false);
  });

  it.each([
    { encounter: PIRATE, phase: 'negotiation', escalated: true },
    {
      encounter: PIRATE,
      phase: 'combat',
      escalated: false,
      fleeFailed: { hullDamage: 20 },
    },
  ])('a saved open encounter survives a reload', (open) => {
    const game = createTestGame();
    const result = game.restoreState(savedWith(open));
    expect(result.success).toBe(true);
    expect(game.getState().world.openEncounter).toEqual(open);
  });
});
