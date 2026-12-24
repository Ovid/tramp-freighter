import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  render,
  screen,
  waitFor,
  fireEvent,
  act,
} from '@testing-library/react';
import App from '../../src/App';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data';
import { GameProvider } from '../../src/context/GameContext';
import { holdJump } from '../test-utils.js';

describe('Panel Animation Hide Integration', () => {
  let game;
  let consoleErrorSpy;

  beforeEach(() => {
    localStorage.clear();

    // jsdom has no WebGL, and the errors it logs are expected
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    // An animation that finishes at once
    game.setJumpAnimator(vi.fn().mockResolvedValue(undefined));
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('should handle jump animation without errors', async () => {
    render(
      <GameProvider game={game}>
        <App />
      </GameProvider>
    );

    const newGameButton = screen.getByText('New Game');
    fireEvent.click(newGameButton);

    const shipNameInput =
      await screen.findByPlaceholderText(/enter ship name/i);
    fireEvent.change(shipNameInput, { target: { value: 'Test Ship' } });

    const confirmButton = screen.getByText('Confirm');
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(screen.getAllByText(/Sol/i).length).toBeGreaterThan(0);
    });

    let result;
    await act(async () => {
      game.updateFuel(100);
      result = await game.executeJump(1); // Alpha Centauri
    });

    expect(result.success).toBe(true);
  });

  it('should maintain app state during animation', async () => {
    const { container } = render(
      <GameProvider game={game}>
        <App />
      </GameProvider>
    );

    expect(screen.getByText('New Game')).toBeInTheDocument();

    const newGameButton = screen.getByText('New Game');
    fireEvent.click(newGameButton);

    const shipNameInput =
      await screen.findByPlaceholderText(/enter ship name/i);
    fireEvent.change(shipNameInput, { target: { value: 'Test Ship' } });

    const confirmButton = screen.getByText('Confirm');
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(screen.getAllByText(/Sol/i).length).toBeGreaterThan(0);
    });

    await act(async () => {
      game.updateFuel(100);
      await game.executeJump(1); // Alpha Centauri
    });

    expect(container.querySelector('#game-hud')).toBeInTheDocument();
  });

  it('should work correctly when no animation system is provided', async () => {
    render(
      <GameProvider game={game}>
        <App />
      </GameProvider>
    );

    const newGameButton = screen.getByText('New Game');
    fireEvent.click(newGameButton);

    const shipNameInput =
      await screen.findByPlaceholderText(/enter ship name/i);
    fireEvent.change(shipNameInput, { target: { value: 'Test Ship' } });

    const confirmButton = screen.getByText('Confirm');
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(screen.getAllByText(/Sol/i).length).toBeGreaterThan(0);
    });

    let result;
    await act(async () => {
      game.updateFuel(100);
      game.setJumpAnimator(null);
      result = await game.executeJump(1); // Alpha Centauri
    });

    expect(result.success).toBe(true);
  });

  it('should handle animation state transitions', async () => {
    render(
      <GameProvider game={game}>
        <App />
      </GameProvider>
    );

    const newGameButton = screen.getByText('New Game');
    fireEvent.click(newGameButton);

    const shipNameInput =
      await screen.findByPlaceholderText(/enter ship name/i);
    fireEvent.change(shipNameInput, { target: { value: 'Test Ship' } });

    const confirmButton = screen.getByText('Confirm');
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(screen.getAllByText(/Sol/i).length).toBeGreaterThan(0);
    });

    /** @type {() => Promise<unknown>} */
    let finish = async () => {};
    act(() => {
      finish = holdJump(game);
    });
    expect(game.isJumping()).toBe(true);

    await act(finish);
    expect(game.isJumping()).toBe(false);
  });

  it('should handle multiple jumps in sequence', async () => {
    render(
      <GameProvider game={game}>
        <App />
      </GameProvider>
    );

    const newGameButton = screen.getByText('New Game');
    fireEvent.click(newGameButton);

    const shipNameInput =
      await screen.findByPlaceholderText(/enter ship name/i);
    fireEvent.change(shipNameInput, { target: { value: 'Test Ship' } });

    const confirmButton = screen.getByText('Confirm');
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(screen.getAllByText(/Sol/i).length).toBeGreaterThan(0);
    });

    // New Game seeds the encounters from the clock; an encounter at the
    // first stop would refuse the second jump
    game.state.meta.seed = '';

    let result1;
    await act(async () => {
      game.updateFuel(100);
      result1 = await game.executeJump(1); // Alpha Centauri
    });

    expect(result1.success).toBe(true);

    let result2;
    await act(async () => {
      game.updateFuel(100);
      result2 = await game.executeJump(0); // Sol
    });

    expect(result2.success).toBe(true);
  });

  it('should handle failed jumps gracefully', async () => {
    render(
      <GameProvider game={game}>
        <App />
      </GameProvider>
    );

    const newGameButton = screen.getByText('New Game');
    fireEvent.click(newGameButton);

    const shipNameInput =
      await screen.findByPlaceholderText(/enter ship name/i);
    fireEvent.change(shipNameInput, { target: { value: 'Test Ship' } });

    const confirmButton = screen.getByText('Confirm');
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(screen.getAllByText(/Sol/i).length).toBeGreaterThan(0);
    });

    let result;
    await act(async () => {
      result = await game.executeJump(999); // No such system
    });

    expect(result.success).toBe(false);
  });

  it('should maintain HUD visibility during jumps', async () => {
    render(
      <GameProvider game={game}>
        <App />
      </GameProvider>
    );

    const newGameButton = screen.getByText('New Game');
    fireEvent.click(newGameButton);

    const shipNameInput =
      await screen.findByPlaceholderText(/enter ship name/i);
    fireEvent.change(shipNameInput, { target: { value: 'Test Ship' } });

    const confirmButton = screen.getByText('Confirm');
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(screen.getAllByText(/Sol/i).length).toBeGreaterThan(0);
    });

    await act(async () => {
      game.updateFuel(100);
      await game.executeJump(1); // Alpha Centauri
    });

    await waitFor(() => {
      expect(screen.getAllByText(/Alpha Centauri/i).length).toBeGreaterThan(0);
    });
  });
});
