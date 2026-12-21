import { describe, it, expect } from 'vitest';
import { determineThreatLevel } from '@game/utils/pirate-rules.js';
import { BASE_PRICES } from '@game/constants/economy.js';
import { NEW_GAME_DEFAULTS } from '@game/constants/game.js';

// Credit values are scaled together. Scaling prices without cash, or cargo
// value without the thresholds that read it, would change balance even though
// every constant-reading test still passes.
describe('credit scale keeps balance ratios', () => {
  it('starting credits buy 50 units of the cheapest good', () => {
    const cheapest = Math.min(...Object.values(BASE_PRICES));
    expect(Math.floor(NEW_GAME_DEFAULTS.STARTING_CREDITS / cheapest)).toBe(50);
  });

  /** @param {number} qty */
  const tritiumHold = (qty) => ({
    ship: {
      cargo: [
        {
          good: 'tritium',
          qty,
          buyPrice: BASE_PRICES.tritium,
          buySystem: 0,
          buyDate: 0,
        },
      ],
      hull: 100,
    },
    player: { factions: { outlaws: 0 } },
    missions: { active: [] },
  });

  it.each([
    [7, 'weak'],
    [8, 'moderate'],
    [29, 'moderate'],
    [30, 'strong'],
    [39, 'strong'],
    [40, 'dangerous'],
  ])('a hold of %i tritium at base price is %s', (qty, tier) => {
    expect(determineThreatLevel(tritiumHold(qty))).toBe(tier);
  });
});
