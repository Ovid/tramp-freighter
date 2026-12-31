import { describe, expect, it } from 'vitest';

import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';

import { createRealGame } from '../test-utils.js';

const COLE = COLE_DEBT_CONFIG.COLE_NPC_ID;

const newGame = () => createRealGame({ seed: 'check-ins' });

const standing = (game) => ({
  heat: game.getDebtInfo().heat,
  rep: game.getNPCRep(COLE),
  paid: game.getDebtInfo().paidSinceCheckpoint,
  next: game.getDebtInfo().nextCheckpoint,
});

describe("Cole's check-ins, one after another", () => {
  it('counts a payment for the next check-in only', () => {
    const game = newGame();
    const { rep } = standing(game);
    expect(game.makeDebtPayment(1000).success).toBe(true);
    expect(standing(game)).toEqual({ heat: 0, rep, paid: true, next: 30 });

    game.updateTime(30);
    expect(standing(game)).toEqual({ heat: 0, rep, paid: false, next: 60 });

    game.updateTime(60);
    expect(standing(game)).toEqual({
      heat: 10,
      rep: rep - 3,
      paid: false,
      next: 90,
    });
  });

  it('counts a payment made after a missed check-in for the one that follows', () => {
    const game = newGame();
    const { rep } = standing(game);
    game.updateTime(30);
    expect(standing(game)).toMatchObject({ heat: 10, rep: rep - 3 });

    expect(game.makeDebtPayment(1000).success).toBe(true);
    game.updateTime(60);
    // A month with no loan cools heat by 1
    expect(standing(game)).toEqual({
      heat: 9,
      rep: rep - 3,
      paid: false,
      next: 90,
    });
  });

  // Not what should happen: only a payment on the present debt should count
  // (F4 in paad/test-roadmap/test-roadmap-findings.md)
  it.each([0, 100])(
    'excuses the first check-in of a loan taken on day %i, after the old debt was paid off on day 0',
    (day) => {
      const game = newGame();
      game.setCredits(200_000);
      expect(game.makeDebtPayment(game.getDebtInfo().debt).success).toBe(true);
      expect(game.getDebtInfo().debt).toBe(0);
      if (day > 0) game.updateTime(day);
      expect(game.borrowFromCole(5000).success).toBe(true);
      const { rep } = standing(game);
      expect(standing(game)).toEqual({
        heat: 10,
        rep,
        paid: true,
        next: day + 7,
      });

      game.updateTime(day + 7);
      expect(standing(game)).toEqual({
        heat: 10,
        rep,
        paid: false,
        next: day + 37,
      });

      game.updateTime(day + 37);
      expect(standing(game)).toMatchObject({ heat: 20, rep: rep - 3 });
    }
  );
});
