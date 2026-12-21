import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { EVENT_NAMES } from '../../src/game/event-names.js';
import { SAVE_FAILED_NOTICE_COOLDOWN_MS } from '../../src/game/constants/game.js';
import { MARK_DIRTY_DEBOUNCE_MS } from '../../src/game/save-format.js';
import { createTestGame } from '../test-utils.js';

// A full storage fails every debounced write; the player needs one notice
// per window, not one per write
describe('the save-failed notice', () => {
  let game;
  let notices;

  function failAWrite() {
    game.markDirty();
    vi.advanceTimersByTime(MARK_DIRTY_DEBOUNCE_MS + 1);
  }

  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createTestGame();
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(),
      setItem: vi.fn(() => {
        throw new Error('QuotaExceededError');
      }),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    notices = vi.fn();
    game.subscribe(EVENT_NAMES.SAVE_FAILED, notices);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('is raised at most once per cooldown', () => {
    failAWrite();
    failAWrite();
    expect(notices).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(SAVE_FAILED_NOTICE_COOLDOWN_MS);
    failAWrite();
    expect(notices).toHaveBeenCalledTimes(2);
  });
});
