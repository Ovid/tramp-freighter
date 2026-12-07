import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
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

function savedState() {
  const state = JSON.parse(JSON.stringify(createRealGame().state));
  state.player.currentSystem = 0;
  return state;
}

describe('Load-time repair outcomes', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it('drops unknown quirk IDs and keeps known ones', () => {
    const known = Object.keys(SHIP_CONFIG.QUIRKS)[0];
    const state = savedState();
    state.ship.quirks = [known, 'no_such_quirk'];

    const result = addStateDefaults(state, STAR_DATA);

    expect(result.ship.quirks).toEqual([known]);
  });

  it('drops unknown upgrade IDs', () => {
    const state = savedState();
    state.ship.upgrades = ['no_such_upgrade'];

    const result = addStateDefaults(state, STAR_DATA);

    expect(result.ship.upgrades).toEqual([]);
  });

  it('gives a hidden-cargo stack with no buyPrice a price of 0', () => {
    const state = savedState();
    state.ship.hiddenCargo = [{ good: 'grain', qty: 2, buySystem: 0 }];

    const result = addStateDefaults(state, STAR_DATA);

    expect(result.ship.hiddenCargo[0].buyPrice).toBe(0);
  });

  it('gives a hidden-cargo stack with no buySystem the current system', () => {
    const state = savedState();
    state.ship.hiddenCargo = [{ good: 'grain', qty: 2, buyPrice: 9 }];

    const result = addStateDefaults(state, STAR_DATA);

    expect(result.ship.hiddenCargo[0].buySystem).toBe(0);
    expect(result.ship.hiddenCargo[0].buySystemName).toBe(STAR_DATA[0].name);
  });

  it('deletes a hidden-cargo missionId that is not a string', () => {
    const state = savedState();
    state.ship.hiddenCargo = [
      { good: 'grain', qty: 2, buyPrice: 9, buySystem: 0, missionId: 7 },
    ];

    const result = addStateDefaults(state, STAR_DATA);

    expect(result.ship.hiddenCargo[0]).not.toHaveProperty('missionId');
  });
});
