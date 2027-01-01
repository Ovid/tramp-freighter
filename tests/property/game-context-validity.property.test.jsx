import { describe, it, expect, vi } from 'vitest';
import { render, renderHook, screen } from '@testing-library/react';
import { GameProvider, useGame } from '../../src/context/GameContext.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: react-migration, Property 7: GameContext provides valid instance
 * Validates: Requirements 5.1, 13.5
 */
describe('Property: GameContext provides valid instance', () => {
  it('gives every component the game it was given', () => {
    const game = createRealGame();
    const wrapper = ({ children }) => (
      <GameProvider game={game}>{children}</GameProvider>
    );
    expect(renderHook(() => useGame(), { wrapper }).result.current).toBe(game);
  });

  it('should throw error when useGame is used outside GameProvider', () => {
    // React reports the error it rethrows
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useGame())).toThrow(
      'useGame must be used within GameProvider'
    );
    vi.restoreAllMocks();
  });

  it('should show loading state when game is null', () => {
    render(
      <GameProvider game={null}>
        <p>the game</p>
      </GameProvider>
    );
    expect(screen.getByText('Loading game...')).toBeInTheDocument();
    expect(screen.queryByText('the game')).toBeNull();
  });
});
