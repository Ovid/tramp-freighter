import { describe, it, expect, vi } from 'vitest';
import { addStateDefaults } from '@game/state/state-validators.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { SHIP_CONFIG } from '@game/constants.js';
import { createRealGame } from '../test-utils.js';

/**
 * Pins what the load-time repairs do to the data, so a change to how they
 * are reported cannot change what they repair.
 *
 * Feature: save-load
 */

// Not Sol (0), so a filled-in system cannot pass by being a hardcoded 0
const HERE = STAR_DATA.find((s) => s.id !== 0);

function savedState() {
  const state = JSON.parse(JSON.stringify(createRealGame().state));
  state.player.currentSystem = HERE.id;
  return state;
}

describe('Load-time repair outcomes', () => {
  // Only dropping a save's data is logged; filling in absent details is not
  const muteDropWarning = () =>
    vi.spyOn(console, 'warn').mockImplementation(() => {});

  it('drops unknown quirk IDs and keeps known ones', () => {
    muteDropWarning();
    const known = Object.keys(SHIP_CONFIG.QUIRKS)[0];
    const state = savedState();
    state.ship.quirks = [known, 'no_such_quirk'];

    const result = addStateDefaults(state, STAR_DATA);

    expect(result.ship.quirks).toEqual([known]);
  });

  it('drops unknown upgrade IDs', () => {
    muteDropWarning();
    const state = savedState();
    state.ship.upgrades = ['no_such_upgrade'];

    const result = addStateDefaults(state, STAR_DATA);

    expect(result.ship.upgrades).toEqual([]);
  });

  // Validation lets these fields be absent in every hold, so every hold
  // gets them filled
  const holds = {
    'hidden-cargo': (state, stack) => (state.ship.hiddenCargo = [stack]),
    'NPC-stored': (state, stack) =>
      (state.npcs.test_npc = {
        rep: 0,
        lastInteraction: 0,
        flags: [],
        interactions: 0,
        storedCargo: [stack],
      }),
  };
  const readBack = {
    'hidden-cargo': (state) => state.ship.hiddenCargo[0],
    'NPC-stored': (state) => state.npcs.test_npc.storedCargo[0],
  };

  for (const [hold, put] of Object.entries(holds)) {
    it(`fills a ${hold} stack's missing purchase details`, () => {
      const state = savedState();
      put(state, { good: 'grain', qty: 2, buyPrice: 9 });

      const stack = readBack[hold](addStateDefaults(state, STAR_DATA));

      expect(stack.buySystem).toBe(HERE.id);
      expect(stack.buySystemName).toBe(HERE.name);
      expect(stack.buyDate).toBe(0);
    });
  }
});
