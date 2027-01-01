import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../../src/App.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: react-migration, Property 55: Ship naming after new game
 * Validates: Requirements 47.6
 */
describe('Property: Ship naming after new game', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    // jsdom has no WebGL, and the errors it logs are expected
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => vi.restoreAllMocks());

  it.each([
    ['no saved game', false, 'Serenity', 'Serenity'],
    ['a saved game', true, "  Ma'at 2 ", "Ma'at 2"],
    ['the longest name allowed', false, 'abcdefghijklmnopqr', null],
    ['no name given', true, '', 'Rocinante'],
  ])(
    'with %s, a new game asks for a name and gives it to the ship',
    async (_case, saved, typed, expected) => {
      const game = createRealGame();
      if (saved) game.saveGame();
      render(<App />, { wrapper: createWrapper(game) });

      fireEvent.click(screen.getByText('New Game'));
      if (saved) fireEvent.click(screen.getByText('OK'));
      fireEvent.change(await screen.findByLabelText("Your ship's name"), {
        target: { value: typed },
      });
      fireEvent.click(screen.getByText('Confirm'));

      expect(game.getState().ship.name).toBe(expected ?? typed);
      expect(document.querySelector('#hud-ship-name')).toHaveTextContent(
        expected ?? typed
      );
    }
  );
});
