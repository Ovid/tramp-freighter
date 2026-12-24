import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';
import { createRealGame } from '../test-utils.js';

// A job taken from the board, or from Cole's offer, keeps the terms it was
// listed with: the same pay, penalties, and requirements, with its deadline
// counted from the day it was taken.

/** @param {{id: string}} listed */
function activeCopyOf(game, listed) {
  return game.getActiveMissions().find((m) => m.id === listed.id);
}

/** The listing as plain data, without the fields acceptance adds */
function terms(mission) {
  const {
    acceptedDay: _acceptedDay,
    deadlineDay: _deadlineDay,
    mandatory: _mandatory,
    ...rest
  } = JSON.parse(JSON.stringify(mission));
  return rest;
}

describe('an accepted job', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('keeps the terms the board listed', () => {
    const game = createRealGame();
    game.refreshMissionBoard();
    const [listed] = game.getState().missions.board;
    const day = game.getPlayer().daysElapsed;

    expect(game.acceptMission(listed.id).success).toBe(true);

    const active = activeCopyOf(game, listed);
    expect(terms(active)).toEqual(terms(listed));
    expect(active.acceptedDay).toBe(day);
    expect(active.deadlineDay).toBe(day + listed.requirements.deadline);
    expect(game.getState().missions.board.some((m) => m.id === listed.id)).toBe(
      false
    );
  });

  it("keeps the terms Cole's offer listed, marked mandatory when it is", () => {
    const game = createRealGame();
    const finance = game.debtManager.getFinance();
    finance.heat = COLE_DEBT_CONFIG.HEAT_TIER_HIGH_MAX + 1;
    game.state.player.daysElapsed = finance.nextCheckpoint;
    game.debtManager.checkCheckpoint();
    const offered = JSON.parse(JSON.stringify(finance.pendingFavor));
    const day = game.getPlayer().daysElapsed;

    expect(game.debtManager.acceptFavor().success).toBe(true);

    const active = activeCopyOf(game, offered.mission);
    expect(terms(active)).toEqual(terms(offered.mission));
    expect(active.mandatory).toBe(offered.mandatory);
    expect(active.acceptedDay).toBe(day);
    expect(active.deadlineDay).toBe(
      day + offered.mission.requirements.deadline
    );
  });
});
