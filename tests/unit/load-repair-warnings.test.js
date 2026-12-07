import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { addStateDefaults } from '@game/state/state-validators.js';
import { DEV_MODE } from '@game/utils/dev-mode.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { createRealGame } from '../test-utils.js';

/**
 * A load-time repair changes the player's data, so it is logged in
 * production builds too, not only when DEV_MODE is on.
 *
 * Feature: save-load
 */

function savedState() {
  const state = JSON.parse(JSON.stringify(createRealGame().state));
  state.player.currentSystem = 0;
  return state;
}

/** @type {Record<string, [(s: any) => void, string]>} */
const repairs = {
  'an unknown quirk': [
    (s) => (s.ship.quirks = ['no_such_quirk']),
    'no_such_quirk',
  ],
  'an unknown upgrade': [
    (s) => (s.ship.upgrades = ['no_such_upgrade']),
    'no_such_upgrade',
  ],
  'an invalid stack': [
    (s) => (s.ship.hiddenCargo = [{ good: 'grain', qty: 'x' }]),
    'Invalid Hidden cargo stack',
  ],
  'a missing buyPrice': [
    (s) => (s.ship.hiddenCargo = [{ good: 'grain', qty: 2, buySystem: 0 }]),
    'missing buyPrice',
  ],
  'a missing buySystem': [
    (s) => (s.ship.hiddenCargo = [{ good: 'grain', qty: 2, buyPrice: 9 }]),
    'missing buySystem',
  ],
  'a malformed missionId': [
    (s) =>
      (s.ship.hiddenCargo = [
        { good: 'grain', qty: 2, buyPrice: 9, buySystem: 0, missionId: 7 },
      ]),
    'invalid missionId',
  ],
};

describe('Load-time repairs warn outside dev mode', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it('runs with DEV_MODE off', () => {
    expect(DEV_MODE).toBe(false);
  });

  for (const [label, [breakIt, text]] of Object.entries(repairs)) {
    it(`warns when repairing ${label}`, () => {
      const state = savedState();
      breakIt(state);

      addStateDefaults(state, STAR_DATA);

      const messages = vi.mocked(console.warn).mock.calls.map((c) => c[0]);
      expect(messages.some((m) => String(m).includes(text))).toBe(true);
    });
  }
});
