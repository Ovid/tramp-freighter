import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { COLE_DEBT_CONFIG, NPC_BENEFITS_CONFIG } from '@game/constants/npcs.js';
import { createRealGame } from '../test-utils.js';

describe("Cole's interest discount", () => {
  let game;

  const accrue = () => {
    game.state.player.debt = 1000;
    game.state.player.finance.lastInterestDay = 0;
    game.state.player.daysElapsed = COLE_DEBT_CONFIG.INTEREST_PERIOD_DAYS;
    const rate = game.debtManager.getInterestRate();
    game.debtManager.applyInterest();
    return { interest: game.getPlayer().debt - 1000, rate };
  };

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'cole-interest' });
  });

  afterEach(() => vi.restoreAllMocks());

  it('charges full interest without goodwill', () => {
    game.npcManager.ensureNPCState('cole_sol').rep = 0;
    const { interest, rate } = accrue();
    expect(interest).toBe(Math.ceil(1000 * rate));
  });

  it('reduces interest by Cole’s tier discount', () => {
    game.npcManager.ensureNPCState('cole_sol').rep = 30; // Friendly
    const { interest, rate } = accrue();
    expect(interest).toBe(
      Math.ceil(1000 * rate * (1 - NPC_BENEFITS_CONFIG.TIER_DISCOUNTS.friendly))
    );
  });

  it('reports the discount in getDebtInfo', () => {
    game.npcManager.ensureNPCState('cole_sol').rep = 30;
    expect(game.getDebtInfo().interestDiscount).toBe(
      NPC_BENEFITS_CONFIG.TIER_DISCOUNTS.friendly
    );
  });
});
