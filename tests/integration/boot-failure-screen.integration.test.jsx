import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { SAVE_KEY } from '@game/save-format.js';
import FR from '@i18n/locales/fr/index.js';

/**
 * Pins the screen main.jsx shows when the game cannot start, so changes to
 * its buttons cannot lose the message, the Retry path, or the player's save.
 *
 * Feature: save-load
 */

describe('Boot failure screen', () => {
  const originalLocation = window.location;
  let reload;

  beforeEach(async () => {
    vi.resetModules();
    // Import after the reset so the spy lands on the copy main.jsx will load
    const { GameCoordinator } = await import('@game/state/game-coordinator');
    vi.spyOn(GameCoordinator.prototype, 'loadGame').mockImplementation(() => {
      throw new Error('boot exploded');
    });
    document.body.innerHTML = '<div id="root"></div>';
    localStorage.clear();
    reload = vi.fn();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...originalLocation, reload },
    });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    // No .dev file, so main.jsx's real dev-mode check leaves dev mode off.
    vi.stubGlobal('fetch', () => Promise.reject(new Error('no .dev file')));
  });

  afterEach(() => {
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: originalLocation,
    });
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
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

  it('is in the stored language', async () => {
    localStorage.setItem('trampFreighterLocale', 'fr');
    await import('@/main.jsx');

    expect(await screen.findByText(FR['app.boot.title'])).toBeTruthy();
  });

  // A save cannot reach this screen (loadGame catches every save fault), so
  // offering to delete it could only destroy a good save
  it('offers Retry as its only action', async () => {
    await import('@/main.jsx');

    await screen.findByText('Failed to Load Game');
    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual(['Retry']);
  });

  it('does not blame the save for the failure', async () => {
    await import('@/main.jsx');

    await screen.findByText('Failed to Load Game');
    expect(document.body.textContent).not.toMatch(/save/i);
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
