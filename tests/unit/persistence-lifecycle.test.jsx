import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { registerPersistenceLifecycle } from '../../src/persistence-lifecycle.js';
import { SAVE_KEY } from '../../src/game/save-format.js';

describe('registerPersistenceLifecycle', () => {
  let game;
  let unregister;

  beforeEach(() => {
    game = { flushSave: vi.fn(), suspendSaves: vi.fn() };
    unregister = registerPersistenceLifecycle(game, window);
  });

  afterEach(() => {
    unregister();
    vi.restoreAllMocks();
  });

  it('flushes the pending save when the page is hidden for unload', () => {
    window.dispatchEvent(new Event('pagehide'));
    expect(game.flushSave).toHaveBeenCalledTimes(1);
  });

  it('flushes when the page becomes hidden, but not when it becomes visible', () => {
    const visibility = vi.spyOn(document, 'visibilityState', 'get');

    visibility.mockReturnValue('visible');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(game.flushSave).not.toHaveBeenCalled();

    visibility.mockReturnValue('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(game.flushSave).toHaveBeenCalledTimes(1);

    visibility.mockRestore();
  });

  it('suspends saving when another tab writes, removes or clears the save', () => {
    window.dispatchEvent(new StorageEvent('storage', { key: 'unrelated' }));
    expect(game.suspendSaves).not.toHaveBeenCalled();

    window.dispatchEvent(new StorageEvent('storage', { key: SAVE_KEY }));
    expect(game.suspendSaves).toHaveBeenCalledTimes(1);

    // clear() in another tab reports a null key
    window.dispatchEvent(new StorageEvent('storage', { key: null }));
    expect(game.suspendSaves).toHaveBeenCalledTimes(2);
  });

  // A page in the back/forward cache misses the storage events sent meanwhile
  describe('returning from the back/forward cache', () => {
    const pageshow = (persisted) =>
      Object.assign(new Event('pageshow'), { persisted });

    afterEach(() => localStorage.clear());

    it('suspends saving if the save changed while the page was away', () => {
      localStorage.setItem(SAVE_KEY, 'mine');
      window.dispatchEvent(new Event('pagehide'));
      localStorage.setItem(SAVE_KEY, 'other tab');

      window.dispatchEvent(pageshow(true));

      expect(game.suspendSaves).toHaveBeenCalledTimes(1);
    });

    it('keeps saving if the save is unchanged, or the page was not cached', () => {
      localStorage.setItem(SAVE_KEY, 'mine');
      window.dispatchEvent(new Event('pagehide'));
      window.dispatchEvent(pageshow(true));

      localStorage.setItem(SAVE_KEY, 'other tab');
      window.dispatchEvent(pageshow(false));

      expect(game.suspendSaves).not.toHaveBeenCalled();
    });

    it('raises no error when storage is unreadable', () => {
      vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
        throw new Error('denied');
      });

      // A listener's throw is reported as a window error, not rethrown
      const onError = vi.fn((event) => event.preventDefault());
      window.addEventListener('error', onError);
      try {
        window.dispatchEvent(new Event('pagehide'));
        window.dispatchEvent(pageshow(true));
      } finally {
        window.removeEventListener('error', onError);
      }
      expect(onError).not.toHaveBeenCalled();
      expect(game.flushSave).toHaveBeenCalledTimes(1);
    });
  });
});
