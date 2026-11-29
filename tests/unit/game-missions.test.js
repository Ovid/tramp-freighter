import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRealGame } from '../test-utils.js';

vi.mock('../../src/game/utils/dev-logger.js', () => ({
  devLog: (...args) => console.log(...args),
  devWarn: (...args) => console.warn(...args),
}));

describe('checkMissionDeadlines persistence', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('calls markDirty when missions expire', () => {
    const gsm = createRealGame();
    const state = gsm.state;
    state.missions.active.push({
      id: 'test-mission-1',
      title: 'Expired Test Mission',
      deadlineDay: 0,
      destination: null,
      missionCargo: null,
      penalties: {},
    });
    state.player.daysElapsed = 5;

    const markDirty = vi.spyOn(gsm, 'markDirty');
    gsm.checkMissionDeadlines();

    expect(markDirty).toHaveBeenCalled();
  });
});

describe('Mission board determinism', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('refreshMissionBoard produces the same board for the same day and system', () => {
    const gsm1 = createRealGame();
    const gsm2 = createRealGame();

    const board1 = gsm1.refreshMissionBoard();
    const board2 = gsm2.refreshMissionBoard();

    expect(board1.length).toBe(board2.length);
    board1.forEach((m, i) => {
      expect(m.type).toBe(board2[i].type);
      expect(m.destination?.id).toBe(board2[i].destination?.id);
      expect(m.good).toBe(board2[i].good);
    });
  });
});
