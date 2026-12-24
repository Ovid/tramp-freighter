import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createTestGame, acceptJob } from '../test-utils.js';

// Failing is the only way an abandoned or expired job leaves the list, so an
// unknown name in a stale save's failure penalty is skipped rather than stopping
// the failure partway.
describe('failing a job whose penalty names an unknown NPC or faction', () => {
  let game;

  /** @param {string} id */
  const acceptStaleJob = (id) =>
    acceptJob(game, {
      id,
      type: 'delivery',
      title: `Job ${id}`,
      giverSystem: 0,
      requirements: {
        cargo: 'grain',
        quantity: 10,
        destination: 0,
        deadline: 10,
      },
      rewards: { credits: 200 },
      penalties: {
        failure: {
          rep: { nobody_here: -5 },
          faction: { pirates_of_old: -2, traders: -2 },
        },
      },
    });

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('abandons cleanly, applying the penalties and ban it can', () => {
    acceptStaleJob('stale_job');
    const traders = game.getFactionRep('traders');

    expect(game.abandonMission('stale_job').success).toBe(true);

    const missions = game.state.missions;
    expect(missions.active.map((m) => m.id)).not.toContain('stale_job');
    expect(missions.failed).toContain('stale_job');
    expect(game.getFactionRep('traders')).toBe(traders - 2);
    expect(missions.boardBans[0]).toBeGreaterThan(0);
  });

  it('fails every expired job in a deadline batch, with a notice for each', () => {
    acceptStaleJob('stale_a');
    acceptStaleJob('stale_b');

    game.updateTime(game.state.player.daysElapsed + 20);

    const missions = game.state.missions;
    expect(missions.failed).toEqual(
      expect.arrayContaining(['stale_a', 'stale_b'])
    );
    expect(missions.pendingFailureNotices.map((n) => n.id)).toEqual([
      'stale_a',
      'stale_b',
    ]);
  });
});
