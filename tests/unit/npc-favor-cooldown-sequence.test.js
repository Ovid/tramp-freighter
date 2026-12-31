import { beforeEach, describe, expect, it } from 'vitest';

import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';

import { createRealGame, placeAtNPC } from '../test-utils.js';

const LENDER = 'kowalski_alpha_centauri';
const REP = REPUTATION_BOUNDS.TRUSTED_MIN;

let game;

beforeEach(() => {
  game = createRealGame({ seed: 'favors' });
  placeAtNPC(game, LENDER);
  game.setNpcRep(LENDER, REP);
});

const coolingDown = (days) => ({
  available: false,
  reasonKey: 'game.npc.favorCooldown',
  daysRemaining: days,
});

describe('the 30-day wait between favors from one NPC', () => {
  it('pays for one loan a visit, however often it is repaid', () => {
    const credits = game.state.player.credits;
    expect(game.requestLoan(LENDER).success).toBe(true);
    expect(game.repayLoan(LENDER).success).toBe(true);

    for (let again = 0; again < 4; again++) {
      expect(game.requestLoan(LENDER)).toMatchObject({
        success: false,
        reasonKey: 'game.npc.favorCooldown',
      });
      expect(game.repayLoan(LENDER).success).toBe(false);
    }

    expect(game.getNPCRep(LENDER)).toBe(REP + 5);
    expect(game.state.player.credits).toBe(credits);
  });

  it('runs its full length after the loan is repaid, for either favor', () => {
    game.requestLoan(LENDER);
    game.updateTime(10);
    expect(game.repayLoan(LENDER).success).toBe(true);

    for (const [day, left] of [
      [10, 20],
      [29, 1],
    ]) {
      game.updateTime(day);
      for (const favor of ['loan', 'storage']) {
        expect(game.canRequestFavor(LENDER, favor)).toMatchObject(
          coolingDown(left)
        );
      }
    }

    game.updateTime(30);
    expect(game.canRequestFavor(LENDER, 'storage').available).toBe(true);
    expect(game.requestLoan(LENDER).success).toBe(true);
    expect(game.getNPCRep(LENDER)).toBe(REP + 10);
  });

  it('outlasts taking stored cargo back', () => {
    const selection = [{ stackIndex: 0, qty: 1 }];
    expect(game.storeCargo(LENDER, selection).success).toBe(true);
    expect(game.retrieveCargo(LENDER, selection).success).toBe(true);

    expect(game.canRequestFavor(LENDER, 'loan')).toMatchObject(coolingDown(30));
  });
});
