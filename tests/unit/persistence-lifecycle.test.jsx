import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { registerPersistenceLifecycle } from '../../src/persistence-lifecycle.js';
import { SAVE_KEY } from '../../src/game/constants.js';

describe('registerPersistenceLifecycle', () => {
  let game;
  let unregister;

  beforeEach(() => {
    game = { flushSave: vi.fn(), suspendSaves: vi.fn() };
    unregister = registerPersistenceLifecycle(game, window);
  });

  afterEach(() => {
    unregister();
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
});
