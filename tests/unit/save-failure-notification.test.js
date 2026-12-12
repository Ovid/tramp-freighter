import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { EVENT_NAMES } from '../../src/game/event-names.js';
import { MARK_DIRTY_DEBOUNCE_MS } from '../../src/game/save-format.js';

describe('SaveLoadManager emits SAVE_FAILED on save failure', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(),
      setItem: vi.fn(() => {
        throw new Error('QuotaExceededError');
      }),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('emits SAVE_FAILED when _forceSave catches a localStorage error', async () => {
    const { SaveLoadManager } =
      await import('../../src/game/state/managers/save-load.js');

    const emitSpy = vi.fn();
    const mockState = {
      meta: { version: '5.0.0' },
      player: {},
      ship: {},
      world: {},
    };
    const mockCaps = {
      getState: () => mockState,
      restoreState: vi.fn(),
      emit: emitSpy,
    };
    const manager = new SaveLoadManager(mockCaps);

    // Suppress expected console.error from the error() call
    vi.spyOn(console, 'error').mockImplementation(() => {});

    manager.markDirty();
    vi.advanceTimersByTime(MARK_DIRTY_DEBOUNCE_MS + 100);

    expect(emitSpy).toHaveBeenCalledWith(
      EVENT_NAMES.SAVE_FAILED,
      expect.objectContaining({ message: expect.any(String) })
    );
  });
});
