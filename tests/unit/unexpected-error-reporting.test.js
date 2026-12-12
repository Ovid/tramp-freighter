import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { EVENT_NAMES } from '../../src/game/event-names.js';
import { UNEXPECTED_ERROR_NOTICE_COOLDOWN_MS } from '../../src/game/constants.js';
import { registerErrorReporting } from '../../src/error-reporting.js';
import { createTestGame } from '../test-utils.js';

// Faults the game contains (a throwing subscriber, a failed trigger check)
// still tell the player, through one notice shared with uncaught errors.
describe('unexpected error notice', () => {
  let game;
  let notices;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    game = createTestGame();
    notices = vi.fn();
    game.subscribe(EVENT_NAMES.UNEXPECTED_ERROR, notices);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('is raised at most once per cooldown', () => {
    game.reportUnexpectedError();
    game.reportUnexpectedError();
    expect(notices).toHaveBeenCalledTimes(1);
    expect(notices.mock.calls[0][0].message).toMatch(/went wrong/i);

    vi.advanceTimersByTime(UNEXPECTED_ERROR_NOTICE_COOLDOWN_MS);
    game.reportUnexpectedError();
    expect(notices).toHaveBeenCalledTimes(2);
  });

  it('is raised again after the system clock steps backwards', () => {
    const start = new Date('2026-06-01T12:00:00Z').getTime();
    vi.setSystemTime(start);
    game.reportUnexpectedError();

    vi.setSystemTime(start - UNEXPECTED_ERROR_NOTICE_COOLDOWN_MS * 10);
    game.reportUnexpectedError();

    expect(notices).toHaveBeenCalledTimes(2);
  });

  it('is raised when an event subscriber throws, and the others still run', () => {
    const after = vi.fn();
    game.subscribe(EVENT_NAMES.CREDITS_CHANGED, () => {
      throw new Error('boom');
    });
    game.subscribe(EVENT_NAMES.CREDITS_CHANGED, after);

    game.emit(EVENT_NAMES.CREDITS_CHANGED, 5);

    expect(after).toHaveBeenCalledWith(5);
    expect(notices).toHaveBeenCalledTimes(1);
    expect(console.error).toHaveBeenCalled();
  });

  it('is raised when a guarded trigger check throws', () => {
    const result = game.encounterTriggerManager.guarded('check failed:', () => {
      throw new Error('boom');
    });

    expect(result).toBeNull();
    expect(notices).toHaveBeenCalledTimes(1);
  });

  it('is raised once when the notice subscriber itself throws', () => {
    game.subscribe(EVENT_NAMES.UNEXPECTED_ERROR, () => {
      throw new Error('toast failed');
    });

    game.reportUnexpectedError();

    expect(notices).toHaveBeenCalledTimes(1);
  });

  it('shares its cooldown with uncaught errors in the page', () => {
    const page = new EventTarget();
    const unregister = registerErrorReporting(game, page);
    try {
      game.reportUnexpectedError();
      page.dispatchEvent(new Event('unhandledrejection'));
    } finally {
      unregister();
    }

    expect(notices).toHaveBeenCalledTimes(1);
  });
});
