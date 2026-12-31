import { describe, it, expect, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import { TitleScreen } from '../../src/features/title-screen/TitleScreen';
import { SAVE_KEY } from '@game/save-format.js';
import { createWrapper } from '../react-test-utils.jsx';
import { arbProgress, createRealGame, saveProgress } from '../test-utils.js';

const dialog = () => screen.queryByRole('dialog');

/** Presses New Game on the title screen */
function pressNewGame(game) {
  cleanup();
  const onStartGame = vi.fn();
  render(<TitleScreen onStartGame={onStartGame} />, {
    wrapper: createWrapper(game),
  });
  expect(dialog()).toBeNull();
  fireEvent.click(screen.getByText('New Game'));
  return onStartGame;
}

const answers = {
  accept: () => fireEvent.click(document.querySelector('.modal-confirm')),
  cancel: () => fireEvent.click(document.querySelector('.modal-cancel')),
  escape: () => fireEvent.keyDown(document, { key: 'Escape' }),
};

/**
 * Feature: react-migration, Property 53: New game confirmation
 * Validates: Requirements 47.5
 */
describe('Property: New game confirmation', () => {
  it('asks before it replaces a saved game, and starts one only on a yes', () => {
    fc.assert(
      fc.property(
        arbProgress,
        fc.constantFrom(...Object.keys(answers)),
        (progress, answer) => {
          const game = createRealGame();
          saveProgress(game, progress);
          const saved = localStorage.getItem(SAVE_KEY);

          const onStartGame = pressNewGame(game);
          expect(dialog()).toHaveTextContent(/overwrite.*save/);
          expect(onStartGame).not.toHaveBeenCalled();

          answers[answer]();

          expect(dialog()).toBeNull();
          expect(onStartGame.mock.calls).toEqual(
            answer === 'accept' ? [[true]] : []
          );
          expect(localStorage.getItem(SAVE_KEY)).toBe(saved);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('starts at once when there is no saved game', () => {
    const onStartGame = pressNewGame(createRealGame());
    expect(dialog()).toBeNull();
    expect(onStartGame.mock.calls).toEqual([[true]]);
  });
});
