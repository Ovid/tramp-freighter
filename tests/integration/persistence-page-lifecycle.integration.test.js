// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { EVENT_NAMES } from '@game/event-names.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { MARK_DIRTY_DEBOUNCE_MS, SAVE_KEY } from '@game/save-format.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { registerPersistenceLifecycle } from '../../src/persistence-lifecycle.js';
import { createRealGame } from '../test-utils.js';

/** A saved game whose tab listens to the page, as main.jsx sets it up */
function openTab() {
  const game = createRealGame({ seed: 'page-life' });
  expect(game.saveGame()).toBe(true);
  unregister = registerPersistenceLifecycle(game, window);
  return game;
}

/** A second tab showing the title screen, which loads the save as it opens */
function openTitleScreen() {
  const other = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
  expect(other.loadGame()).not.toBeNull();
  return other;
}

const stored = () => JSON.parse(localStorage.getItem(SAVE_KEY));
const letSavesLand = () => vi.advanceTimersByTime(MARK_DIRTY_DEBOUNCE_MS + 1);

const leavePage = () => window.dispatchEvent(new Event('pagehide'));
const comeBack = () =>
  window.dispatchEvent(
    Object.assign(new Event('pageshow'), { persisted: true })
  );

let unregister;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  unregister();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('leaving the page with a change not yet saved, then coming back', () => {
  it('writes the change, and goes on saving', () => {
    const game = openTab();
    const suspended = vi.fn();
    game.subscribe(EVENT_NAMES.SAVES_SUSPENDED, suspended);
    game.updateShipName('Left In A Hurry');

    leavePage();
    expect(stored().ship.name).toBe('Left In A Hurry');
    comeBack();

    expect(suspended).not.toHaveBeenCalled();
    game.updateShipName('Back Again');
    letSavesLand();
    expect(stored().ship.name).toBe('Back Again');
  });

  it("stops saving if another tab saved meanwhile, and keeps that tab's save", () => {
    const game = openTab();
    game.updateShipName('Left In A Hurry');
    leavePage();
    const other = openTitleScreen();
    other.updateShipName('Other Tab');
    expect(other.saveGame()).toBe(true);

    comeBack();

    expect(game.saveGame()).toBe(false);
    expect(stored().ship.name).toBe('Other Tab');
  });
});

describe('opening the title screen in a second tab', () => {
  /**
   * Opens it and lets time pass. The browser tells the first tab about a write
   * that changed the save; jsdom has one window, so the test does.
   */
  function openSecondTab() {
    const before = localStorage.getItem(SAVE_KEY);
    openTitleScreen();
    letSavesLand();
    const changed = localStorage.getItem(SAVE_KEY) !== before;
    if (changed) {
      window.dispatchEvent(new StorageEvent('storage', { key: SAVE_KEY }));
    }
    return changed;
  }

  it('leaves the save alone when no story is due', () => {
    const game = openTab();

    expect(openSecondTab()).toBe(false);

    game.updateShipName('First Tab');
    letSavesLand();
    expect(stored().ship.name).toBe('First Tab');
  });

  it('leaves the save alone when a story is due, and the first tab goes on saving', () => {
    const game = openTab();
    game.setFuel(5);
    expect(game.getCurrentNarrative()).toBeNull();
    expect(game.saveGame()).toBe(true);

    expect(openSecondTab()).toBe(false);

    game.updateShipName('First Tab');
    letSavesLand();
    expect(stored().ship.name).toBe('First Tab');
  });

  it('leaves the save alone when a debt-free save holds old due dates', () => {
    const game = openTab();
    Object.assign(game.state.player, { debt: 0, daysElapsed: 100 });
    Object.assign(game.state.player.finance, {
      lastInterestDay: 0,
      nextCheckpoint: 7,
    });
    // With no debt this story is due, and queuing it marks the game as changed
    game.state.world.narrativeEvents.fired.push('cond_debt_free');
    expect(game.saveGame()).toBe(true);

    expect(openSecondTab()).toBe(false);
  });

  it('keeps the due story, and saves it once the player continues', () => {
    const game = openTab();
    game.setFuel(5);
    expect(game.saveGame()).toBe(true);
    const other = openTitleScreen();

    other.resumeGame();
    letSavesLand();

    expect(other.getCurrentNarrative()?.id).toBe('cond_low_fuel');
    expect(stored().world.narrativeEvents.pending).toEqual(['cond_low_fuel']);
  });

  it('leaves a save it cannot load alone', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    openTab();
    localStorage.setItem(SAVE_KEY, 'not a save');
    const other = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    expect(other.loadGame()).toBeNull();

    // As main.jsx does when a load fails
    other.initNewGame();
    letSavesLand();

    expect(localStorage.getItem(SAVE_KEY)).toBe('not a save');
  });
});
