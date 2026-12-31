import { describe, it, expect } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { TitleScreen } from '../../src/features/title-screen/TitleScreen';
import { createWrapper } from '../react-test-utils.jsx';
import { arbProgress, createRealGame, saveProgress } from '../test-utils.js';

function menuButtons(game) {
  cleanup();
  const { container } = render(<TitleScreen onStartGame={() => {}} />, {
    wrapper: createWrapper(game),
  });
  return Array.from(
    container.querySelectorAll('.menu-btn'),
    (button) => button.textContent
  );
}

/**
 * Feature: react-migration, Property 52: Continue button visibility
 * Validates: Requirements 47.2, 47.3
 */
describe('Property: Continue button visibility', () => {
  it('offers Continue once there is a save, however far the game got', () => {
    fc.assert(
      fc.property(arbProgress, (progress) => {
        localStorage.clear();
        const game = createRealGame();
        expect(menuButtons(game)).toEqual(['New Game']);

        saveProgress(game, progress);

        expect(menuButtons(game)).toEqual(['Continue Game', 'New Game']);
      }),
      { numRuns: 100 }
    );
  });
});
