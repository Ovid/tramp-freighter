import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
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
 * Feature: react-migration, Property 52: Continue button visibility
 * Validates: Requirements 47.2, 47.3
 */
describe('Property: Continue button visibility', () => {
  it('should display Continue Game button when saved game exists', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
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

        const buttons = Array.from(container.querySelectorAll('.menu-btn')).map(
          (btn) => btn.textContent
        );

        const hasContinueButton = buttons.includes('Continue Game');
        if (!hasContinueButton) {
          console.error(
            'Continue Game button not found when save exists. Buttons:',
            buttons
          );
        }

        const hasNewGameButton = buttons.includes('New Game');
        if (!hasNewGameButton) {
          console.error(
            'New Game button not found when save exists. Buttons:',
            buttons
          );
        }

        localStorage.removeItem(SAVE_KEY);

        return hasContinueButton && hasNewGameButton;
      }),
      { numRuns: 100 }
    );
  });

  it('should NOT display Continue Game button when no saved game exists', () => {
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

        const buttons = Array.from(container.querySelectorAll('.menu-btn')).map(
          (btn) => btn.textContent
        );

        const hasContinueButton = buttons.includes('Continue Game');
        if (hasContinueButton) {
          console.error(
            'Continue Game button found when no save exists. Buttons:',
            buttons
          );
        }

        const hasNewGameButton = buttons.includes('New Game');
        if (!hasNewGameButton) {
          console.error(
            'New Game button not found when no save exists. Buttons:',
            buttons
          );
        }

        return !hasContinueButton && hasNewGameButton;
      }),
      { numRuns: 100 }
    );
  });

  it('should update Continue Game button visibility when save state changes', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        localStorage.removeItem(SAVE_KEY);

        const game = createRealGame();

        expect(game.hasSavedGame()).toBe(false);

        const wrapper = createWrapper(game);

        const onStartGame = vi.fn();

        const { container: container1, unmount: unmount1 } = render(
          <TitleScreen onStartGame={onStartGame} />,
          { wrapper }
        );

        const buttons1 = Array.from(
          container1.querySelectorAll('.menu-btn')
        ).map((btn) => btn.textContent);
        const hasContinueButton1 = buttons1.includes('Continue Game');

        if (hasContinueButton1) {
          console.error(
            'Continue Game button found when no save exists (initial render). Buttons:',
            buttons1
          );
        }

        unmount1();
        cleanup();

        game.saveGame();
        expect(game.hasSavedGame()).toBe(true);

        const { container: container2 } = render(
          <TitleScreen onStartGame={onStartGame} />,
          { wrapper }
        );

        const buttons2 = Array.from(
          container2.querySelectorAll('.menu-btn')
        ).map((btn) => btn.textContent);
        const hasContinueButton2 = buttons2.includes('Continue Game');

        if (!hasContinueButton2) {
          console.error(
            'Continue Game button not found when save exists (second render). Buttons:',
            buttons2
          );
        }

        localStorage.removeItem(SAVE_KEY);

        return !hasContinueButton1 && hasContinueButton2;
      }),
      { numRuns: 100 }
    );
  });
});
