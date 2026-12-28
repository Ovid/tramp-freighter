import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  MARK_DIRTY_DEBOUNCE_MS,
  REJECTED_SAVE_KEY,
  SAVE_KEY,
} from '@game/save-format.js';

import { createRealGame } from '../test-utils.js';

describe('ending a career', () => {
  let game;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    localStorage.clear();
    game = createRealGame();
    game.saveGame();
    expect(game.hasSavedGame()).toBe(true);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  const tryEveryWrite = () => {
    vi.advanceTimersByTime(MARK_DIRTY_DEBOUNCE_MS * 2);
    game.flushSave();
    game.markDirty();
    vi.advanceTimersByTime(MARK_DIRTY_DEBOUNCE_MS * 2);
    game.saveGame();
  };

  it('deletes the save, and no later write brings it back', () => {
    game.markDirty();

    game.saveLoadManager.endCareer();
    tryEveryWrite();

    expect(game.hasSavedGame()).toBe(false);
  });

  it('does not claim that another tab has the save', () => {
    const announced = vi.fn();
    game.subscribe('savesSuspended', announced);

    game.saveLoadManager.endCareer();
    tryEveryWrite();

    expect(announced).not.toHaveBeenCalled();
  });

  it('keeps the copy of a rejected save', () => {
    localStorage.setItem(REJECTED_SAVE_KEY, 'old save');

    game.saveLoadManager.endCareer();

    expect(game.getRejectedSave()).toBe('old save');
  });

  it("leaves another tab's save alone", () => {
    game.suspendSaves();
    localStorage.setItem(SAVE_KEY, 'the other tab');

    game.saveLoadManager.endCareer();

    expect(localStorage.getItem(SAVE_KEY)).toBe('the other tab');
  });

  it('lets a new game save again', () => {
    game.saveLoadManager.endCareer();

    game.initNewGame();

    expect(game.saveGame()).toBe(true);
    expect(game.hasSavedGame()).toBe(true);
  });

  it('lets a loaded game save again', () => {
    const saved = localStorage.getItem(SAVE_KEY);
    game.saveLoadManager.endCareer();
    localStorage.setItem(SAVE_KEY, saved);

    expect(game.loadGame()).not.toBeNull();

    expect(game.saveGame()).toBe(true);
  });

  it('leaves a suspended tab suspended after a new game', () => {
    game.suspendSaves();
    game.saveLoadManager.endCareer();

    game.initNewGame();

    expect(game.saveGame()).toBe(false);
  });

  it('still blocks writes when the browser refuses the delete', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(localStorage, 'removeItem').mockImplementation(() => {
      throw new Error('storage is blocked');
    });
    const write = vi.spyOn(localStorage, 'setItem');

    expect(() => game.saveLoadManager.endCareer()).not.toThrow();
    tryEveryWrite();

    expect(write).not.toHaveBeenCalled();
  });
});
