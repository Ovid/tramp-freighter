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
 * Feature: react-migration, Property 53: New game confirmation
 * Validates: Requirements 47.5
 */
describe('Property: New game confirmation', () => {
  it('should display confirmation modal when New Game clicked with existing save', async () => {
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

        const initialModal = document.querySelector('.modal-overlay');
        expect(initialModal).toBeFalsy();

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

        const modalMessage = document.querySelector('.modal-message');
        expect(modalMessage).toBeTruthy();

        const messageText = modalMessage.textContent;
        expect(messageText).toContain('overwrite');
        expect(messageText).toContain('save');

        const confirmButton = document.querySelector('.modal-confirm');
        const cancelButton = document.querySelector('.modal-cancel');

        expect(confirmButton).toBeTruthy();
        expect(cancelButton).toBeTruthy();

        expect(onStartGame.mock.calls.length).toBe(0);

        localStorage.removeItem(SAVE_KEY);
      }),
      { numRuns: 100 }
    );
  });

  it('should NOT display confirmation modal when New Game clicked without save', () => {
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

        // The modal is portaled, so it would be in the document, not the container
        const modal = document.querySelector('.modal-overlay');
        expect(modal).toBeFalsy();

        expect(onStartGame.mock.calls.length).toBe(1);
        expect(onStartGame.mock.calls[0][0]).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('should call onStartGame with true when confirmation is accepted', async () => {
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

        expect(onStartGame.mock.calls.length).toBe(1);
        expect(onStartGame.mock.calls[0][0]).toBe(true);

        localStorage.removeItem(SAVE_KEY);
      }),
      { numRuns: 100 }
    );
  });

  it('should NOT call onStartGame when confirmation is cancelled', async () => {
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

        await waitFor(() => {
          const modalAfterCancel = document.querySelector('.modal-overlay');
          expect(modalAfterCancel).toBeFalsy();
        });

        localStorage.removeItem(SAVE_KEY);
      }),
      { numRuns: 100 }
    );
  });

  it('should close modal when Escape key is pressed', async () => {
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

        fireEvent.keyDown(document, { key: 'Escape' });

        expect(onStartGame.mock.calls.length).toBe(0);

        await waitFor(() => {
          const modalAfterEscape = document.querySelector('.modal-overlay');
          expect(modalAfterEscape).toBeFalsy();
        });

        localStorage.removeItem(SAVE_KEY);
      }),
      { numRuns: 100 }
    );
  });
});
