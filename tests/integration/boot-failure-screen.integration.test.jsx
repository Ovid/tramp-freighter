import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { SAVE_KEY } from '@game/constants.js';

/**
 * Pins the screen main.jsx shows when the game cannot start, so changes to
 * its buttons cannot lose the message, the Retry path, or the player's save.
 *
 * Feature: save-load
 */

vi.mock('@game/state/game-coordinator', () => ({
  GameCoordinator: vi.fn(() => {
    throw new Error('boot exploded');
  }),
}));
vi.mock('@game/utils/dev-mode.js', () => ({
  DEV_MODE: false,
  initDevMode: vi.fn(async () => false),
}));

describe('Boot failure screen', () => {
  const originalLocation = window.location;
  let reload;

  beforeEach(() => {
    vi.resetModules();
    document.body.innerHTML = '<div id="root"></div>';
    localStorage.clear();
    reload = vi.fn();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...originalLocation, reload },
    });
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: originalLocation,
    });
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows the failure heading and the error message', async () => {
    await import('@/main.jsx');

    expect(await screen.findByText('Failed to Load Game')).toBeTruthy();
    expect(screen.getByText('boot exploded')).toBeTruthy();
    expect(console.error).toHaveBeenCalledWith(
      'Failed to initialize game:',
      expect.any(Error)
    );
  });

  it('Retry reloads the page and leaves the stored save alone', async () => {
    localStorage.setItem(SAVE_KEY, '{"kept":true}');
    localStorage.setItem('another-app', 'theirs');
    await import('@/main.jsx');

    fireEvent.click(await screen.findByRole('button', { name: 'Retry' }));

    expect(reload).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem(SAVE_KEY)).toBe('{"kept":true}');
    expect(localStorage.getItem('another-app')).toBe('theirs');
  });
});
