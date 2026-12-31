import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fc from 'fast-check';

import { GAME_MODES } from '@game/constants/game.js';
import { play, start, step } from '../random-play.js';
import { keptBySave, reloaded } from '../test-utils.js';

/**
 * Validates: docs/plans/2026-02-24-restore-state-design.md#a-reloaded-game-plays-on-exactly-as-the-game-that-was-saved
 */

/**
 * The story that loading the game queued, or null. Only one that was due and
 * held back may be, so any other is an error.
 */
function storyQueuedByLoad(game, twin) {
  const before = game.state.world.narrativeEvents.pending;
  const after = twin.state.world.narrativeEvents.pending;
  if (after.length !== before.length + 1) return null;
  const id = after[after.length - 1];
  expect(['time', 'condition']).toContain(twin.getEventById(id).type);
  return id;
}

const onScreen = (game) =>
  JSON.parse(JSON.stringify(game.getCurrentNarrative()));

/**
 * Whether loading took a story back to its first step. Only the news broadcast
 * may, as its later steps are not saved and cost nothing, so any other
 * difference in what is on screen is an error.
 */
function storyRestartedByLoad(game, twin) {
  const kept = onScreen(game);
  const loaded = onScreen(twin);
  if (JSON.stringify(kept) === JSON.stringify(loaded)) return false;
  expect(loaded?.id).toBe('time_news_broadcast');
  const later = [];
  for (let next = loaded; next; ) {
    next = next.content.choices.find((choice) => choice.nextEvent)?.nextEvent;
    if (next) later.push(next);
  }
  expect(later).toContainEqual(kept);
  return true;
}

/** What the runs came across, so that a run proving nothing fails */
function note(seen, game) {
  const { player, ship, missions, world } = game.state;
  if (player.pendingArrival) seen.add('unpaid arrival');
  if (Object.keys(missions.boardBans).length > 0) seen.add('ban');
  if (missions.completionHistory.length > 0) seen.add('finished job');
  if (missions.active.length > 0) seen.add('job aboard');
  if (Object.keys(world.narrativeEvents.cooldowns).length > 0) {
    seen.add('resting story');
  }
  if (world.narrativeEvents.pending.length > 0) seen.add('waiting story');
  if (ship.upgrades.length > 0) seen.add('upgrade');
  if (world.openEncounter) seen.add(world.openEncounter.encounter.type);
}

describe('a game saved and loaded after every action', () => {
  beforeEach(() => {
    // The save a change schedules would otherwise outlive the test
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('equals the game that was never reloaded, and stays equal after the next action', async () => {
    const seen = new Set();

    await fc.assert(
      fc.asyncProperty(
        fc.nat(),
        fc.constantFrom(...GAME_MODES),
        fc.boolean(),
        fc.array(step, { minLength: 20, maxLength: 60 }),
        async (seed, mode, established, steps) => {
          const game = start(seed, mode, established);

          for (const next of steps) {
            const twin = reloaded(game);
            const kept = keptBySave(game);
            const loaded = keptBySave(twin);
            const early = storyQueuedByLoad(game, twin);
            if (early) loaded.world.narrativeEvents.pending.pop();
            expect(loaded).toEqual(kept);
            const differs = early !== null || storyRestartedByLoad(game, twin);
            note(seen, game);

            const result = await play(game, next);
            // With another story on screen the twin has something else to
            // answer, so only the comparison above applies
            if (!differs) {
              expect(await play(twin, next)).toBe(result);
              expect(keptBySave(twin)).toEqual(keptBySave(game));
            }
            // A captain who died has no save to load
            if (game.getShipLoss() && !game.getShipLoss().rescue) return;
          }
        }
      ),
      { numRuns: 100 }
    );

    // Each comes up in at least one game in six
    expect([...seen]).toEqual(
      expect.arrayContaining([
        'unpaid arrival',
        'ban',
        'finished job',
        'job aboard',
        'resting story',
        'waiting story',
        'upgrade',
        'pirate',
        'inspection',
      ])
    );
  }, 120000);
});
