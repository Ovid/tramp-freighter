import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { registerErrorReporting } from '../../src/error-reporting.js';
import { EVENT_NAMES, UI_CONFIG } from '../../src/game/constants.js';

describe('registerErrorReporting', () => {
  let game;
  let unregister;

  beforeEach(() => {
    vi.useFakeTimers();
    game = { emit: vi.fn() };
    unregister = registerErrorReporting(game, window);
  });

  afterEach(() => {
    unregister();
    vi.useRealTimers();
  });

  const notices = () =>
    game.emit.mock.calls.filter(
      ([name]) => name === EVENT_NAMES.UNEXPECTED_ERROR
    );

  it('tells the player about an uncaught error', () => {
    window.dispatchEvent(new ErrorEvent('error', { message: 'boom' }));
    expect(notices()).toHaveLength(1);
    expect(notices()[0][1].message).toMatch(/went wrong/i);
  });

  it('tells the player about an unhandled rejection, at most once per cooldown', () => {
    const reject = () => window.dispatchEvent(new Event('unhandledrejection'));

    reject();
    reject();
    expect(notices()).toHaveLength(1);

    vi.advanceTimersByTime(UI_CONFIG.UNEXPECTED_ERROR_NOTICE_COOLDOWN_MS);
    reject();
    expect(notices()).toHaveLength(2);
  });
});
