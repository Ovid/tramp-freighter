import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, waitFor } from '@testing-library/react';
import * as fc from 'fast-check';
import { TitleScreen } from '../../src/features/title-screen/TitleScreen';
import { SAVE_KEY } from '@game/save-format.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

/**
 * Feature: react-migration, Property 55: Ship naming after new game
 * Validates: Requirements 47.6
 */
describe('Property: Ship naming after new game', () => {
  it('should call onStartGame with true when new game is confirmed', async () => {
    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        cleanup();

        localStorage.removeItem(SAVE_KEY);

        const game = createRealGame();

        game.saveGame();

        expect(game.hasSavedGame()).toBe(true);

        const wrapper = createWrapper(game);

        const onStartGame = vi.fn();

        const { container } = render(
          <TitleScreen onStartGame={onStartGame} />,
          { wrapper }
        );

        const buttons = Array.from(container.querySelectorAll('.menu-btn'));
        const newGameButton = buttons.find(
          (btn) => btn.textContent === 'New Game'
        );

        expect(newGameButton).toBeTruthy();

        fireEvent.click(newGameButton);

        await waitFor(() => {
          const modal = document.querySelector('.modal-overlay');
          expect(modal).toBeTruthy();
        });

        const confirmButton = document.querySelector('.modal-confirm');
        expect(confirmButton).toBeTruthy();

        fireEvent.click(confirmButton);

        // true means a new game, which App sends to the ship naming dialog
        expect(onStartGame.mock.calls.length).toBe(1);
        expect(onStartGame.mock.calls[0][0]).toBe(true);

        localStorage.removeItem(SAVE_KEY);
      }),
      { numRuns: 100 }
    );
  });

  it('should call onStartGame with true when new game is started without existing save', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        localStorage.removeItem(SAVE_KEY);

        const game = createRealGame();

        expect(game.hasSavedGame()).toBe(false);

        const wrapper = createWrapper(game);

        const onStartGame = vi.fn();

        const { container } = render(
          <TitleScreen onStartGame={onStartGame} />,
          { wrapper }
        );

        const buttons = Array.from(container.querySelectorAll('.menu-btn'));
        const newGameButton = buttons.find(
          (btn) => btn.textContent === 'New Game'
        );

        expect(newGameButton).toBeTruthy();

        fireEvent.click(newGameButton);

        expect(onStartGame.mock.calls.length).toBe(1);
        expect(onStartGame.mock.calls[0][0]).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('should NOT call onStartGame when new game is cancelled', async () => {
    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        cleanup();

        localStorage.removeItem(SAVE_KEY);

        const game = createRealGame();

        game.saveGame();

        expect(game.hasSavedGame()).toBe(true);

        const wrapper = createWrapper(game);

        const onStartGame = vi.fn();

        const { container } = render(
          <TitleScreen onStartGame={onStartGame} />,
          { wrapper }
        );

        const buttons = Array.from(container.querySelectorAll('.menu-btn'));
        const newGameButton = buttons.find(
          (btn) => btn.textContent === 'New Game'
        );

        expect(newGameButton).toBeTruthy();

        fireEvent.click(newGameButton);

        await waitFor(() => {
          const modal = document.querySelector('.modal-overlay');
          expect(modal).toBeTruthy();
        });

        const cancelButton = document.querySelector('.modal-cancel');
        expect(cancelButton).toBeTruthy();

        fireEvent.click(cancelButton);

        expect(onStartGame.mock.calls.length).toBe(0);

        localStorage.removeItem(SAVE_KEY);
      }),
      { numRuns: 100 }
    );
  });
});
