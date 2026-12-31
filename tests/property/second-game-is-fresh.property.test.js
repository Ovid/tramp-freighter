import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fc from 'fast-check';

import { GAME_MODES } from '@game/constants/game.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { SAVE_KEY } from '@game/save-format.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { play, start, step } from '../random-play.js';
import { keptBySave, showNarrative } from '../test-utils.js';

/**
 * Validates: docs/plans/2026-02-24-restore-state-design.md#a-second-game-in-the-same-page-inherits-nothing-from-the-first
 */

const freshPage = () => new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

/** Everything the player can see or that later play reads */
const whole = (game) =>
  JSON.parse(
    JSON.stringify({
      state: keptBySave(game),
      dialogue: game.getDialogueState(),
      narrative: game.getCurrentNarrative(),
      encounter: game.getOpenEncounter(),
      loss: game.getShipLoss(),
      loadError: game.getLoadError(),
      loadRepairs: game.getLoadRepairs(),
    })
  );

const isDead = (game) =>
  Boolean(game.getShipLoss()) && !game.getShipLoss().rescue;

const steps = (minLength, maxLength) =>
  fc.array(step, { minLength, maxLength });

const career = fc.record({
  seed: fc.nat(),
  mode: fc.constantFrom(...GAME_MODES),
  established: fc.boolean(),
  steps: steps(20, 60),
});

/** Plays a game some way in, or until the captain dies */
async function playedGame({ seed, mode, established, steps: taken }) {
  const game = start(seed, mode, established);
  for (const next of taken) {
    await play(game, next);
    if (isDead(game)) break;
  }
  return game;
}

/**
 * How the first game stands when the second starts. Random play seldom loses a
 * ship or stops in an encounter or a story.
 */
const ENDINGS = {
  asPlayed: () => {},
  shipLost: loseShip,
  inEncounter: (game) => {
    if (game.getOpenEncounter() || isDead(game)) return;
    game.startEncounter(game.buildEncounter('pirate'));
  },
  storyOnScreen: (game) => {
    if (game.getCurrentNarrative() || isDead(game)) return;
    showNarrative(game, game.getEventById('dock_sol_first'));
  },
};

/** Jumps in a ship too worn to arrive, because a loss also ends the career */
async function loseShip(game) {
  if (game.getShipLoss()) return;
  if (game.getOpenEncounter()) game.abandonEncounter();
  game.updateShipCondition(1, 1, 1);
  game.setFuel(game.getFuelCapacity());
  const [next] = game.getConnectedSystems(game.getCurrentSystem().id);
  expect(await game.executeJump(next)).toMatchObject({ shipLost: true });
}

/** What the first games left behind, so that a run proving nothing fails */
function note(seen, game) {
  if (isDead(game) && !game.hasSavedGame()) seen.add('dead captain');
  if (game.getCurrentNarrative()) seen.add('story on screen');
  if (game.getOpenEncounter()) seen.add('open encounter');
  if (game.getActiveMissions().length > 0) seen.add('job aboard');
}

/** Runs the same steps in both pages, comparing after each */
async function expectSamePlay(page, fresh, further) {
  for (const next of further) {
    expect(await play(page, next)).toBe(await play(fresh, next));
    expect(whole(page)).toEqual(whole(fresh));
    if (isDead(fresh)) return;
  }
}

describe('a second game in the same page', () => {
  beforeEach(() => {
    // The save a change schedules would otherwise outlive the test
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('plays as a new game in a fresh page does', async () => {
    const seen = new Set();

    await fc.assert(
      fc.asyncProperty(
        career,
        fc.constantFrom(...Object.values(ENDINGS)),
        fc.string({ minLength: 1 }),
        fc.constantFrom(...GAME_MODES),
        steps(10, 25),
        async (first, end, seed, mode, further) => {
          const page = await playedGame(first);
          await end(page);
          note(seen, page);

          const fresh = freshPage();
          for (const game of [page, fresh]) {
            game.initNewGame(seed);
            game.chooseGameMode(mode);
          }

          expect(whole(page)).toEqual(whole(fresh));
          expect(page.saveGame()).toBe(true);
          await expectSamePlay(page, fresh, further);
        }
      ),
      { numRuns: 100 }
    );

    expect([...seen]).toEqual(
      expect.arrayContaining([
        'dead captain',
        'story on screen',
        'open encounter',
        'job aboard',
      ])
    );
  }, 120000);

  it('plays as a save loaded in a fresh page does', async () => {
    let loads = 0;

    await fc.assert(
      fc.asyncProperty(
        career,
        career,
        steps(10, 25),
        async (first, saved, further) => {
          const page = await playedGame(first);
          // Loading writes a pending change first, which would replace the save
          page.flushSave();
          const other = await playedGame(saved);
          // A captain who died has no save to load
          if (isDead(other)) return;
          expect(other.saveGame()).toBe(true);
          const save = localStorage.getItem(SAVE_KEY);
          loads++;

          const fresh = freshPage();
          for (const game of [page, fresh]) {
            localStorage.setItem(SAVE_KEY, save);
            expect(game.loadGame()).not.toBeNull();
          }

          expect(whole(page)).toEqual(whole(fresh));
          expect(page.saveGame()).toBe(true);
          await expectSamePlay(page, fresh, further);
        }
      ),
      { numRuns: 100 }
    );

    expect(loads).toBeGreaterThan(50);
  }, 120000);
});
