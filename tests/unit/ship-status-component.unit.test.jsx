import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, cleanup, act } from '@testing-library/react';
import { ShipStatus } from '../../src/features/hud/ShipStatus.jsx';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { createRealGame, acceptJob } from '../test-utils.js';

/**
 * Unit tests for ShipStatus React component
 *
 * Tests the React ShipStatus component functionality including:
 * - Displaying ship name, fuel, condition bars, and cargo
 * - Updating display when ship condition changes
 * - Correct percentage formatting
 * - Bar width reflects condition percentage
 */
describe('ShipStatus Component', () => {
  let game;

  beforeEach(() => {
    cleanup();
    game = createRealGame();
  });

  it('should display ship name', () => {
    render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    const state = game.getState();
    expect(screen.getByText(state.ship.name)).toBeInTheDocument();
  });

  it('should display fuel as units of capacity', () => {
    render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    const state = game.getState();
    const fuelBar = document.querySelector(
      '.fuel-bar-container .condition-text'
    );
    expect(fuelBar.textContent).toBe(
      `${state.ship.fuel} / ${state.ship.fuelCapacity}`
    );
  });

  it('should display hull condition percentage', () => {
    render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    const state = game.getState();
    const hullBar = document.querySelector(
      '.hull-bar-container .condition-text'
    );
    expect(hullBar.textContent).toBe(`${Math.round(state.ship.hull)}%`);
  });

  it('should display engine condition percentage', () => {
    render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    const state = game.getState();
    const engineBar = document.querySelector(
      '.engine-bar-container .condition-text'
    );
    expect(engineBar.textContent).toBe(`${Math.round(state.ship.engine)}%`);
  });

  it('should display life support condition percentage', () => {
    render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    const state = game.getState();
    const lifeSupportBar = document.querySelector(
      '.life-support-bar-container .condition-text'
    );
    expect(lifeSupportBar.textContent).toBe(
      `${Math.round(state.ship.lifeSupport)}%`
    );
  });

  it('should update hull bar width when condition changes', () => {
    const { rerender } = render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    // Update hull condition to 90%
    act(() => {
      game.updateShipCondition(90, 100, 100);
    });

    // Force re-render to pick up condition change
    rerender(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    const hullBar = document.querySelector('.hull-bar');
    expect(hullBar.style.width).toBe('90%');
    expect(screen.getByText('90%')).toBeInTheDocument();
  });

  it('should update engine bar width when condition changes', () => {
    const { rerender } = render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    // Update engine condition to 95%
    act(() => {
      game.updateShipCondition(100, 95, 100);
    });

    // Force re-render to pick up condition change
    rerender(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    const engineBar = document.querySelector('.engine-bar');
    expect(engineBar.style.width).toBe('95%');
    expect(screen.getByText('95%')).toBeInTheDocument();
  });

  it('should update life support bar width when condition changes', () => {
    const { rerender } = render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    // Update life support condition to 89%
    act(() => {
      game.updateShipCondition(100, 100, 89);
    });

    // Force re-render to pick up condition change
    rerender(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    const lifeSupportBar = document.querySelector('.life-support-bar');
    expect(lifeSupportBar.style.width).toBe('89%');
    expect(screen.getByText('89%')).toBeInTheDocument();
  });

  it('should update all condition bars reactively', () => {
    const { rerender } = render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    // Update all conditions
    act(() => {
      game.updateShipCondition(75, 82, 68);
    });

    // Force re-render to pick up condition changes
    rerender(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    const hullBar = document.querySelector('.hull-bar');
    const engineBar = document.querySelector('.engine-bar');
    const lifeSupportBar = document.querySelector('.life-support-bar');

    expect(hullBar.style.width).toBe('75%');
    expect(engineBar.style.width).toBe('82%');
    expect(lifeSupportBar.style.width).toBe('68%');

    expect(screen.getByText('75%')).toBeInTheDocument();
    expect(screen.getByText('82%')).toBeInTheDocument();
    expect(screen.getByText('68%')).toBeInTheDocument();
  });

  it('should handle zero percent condition', () => {
    const { rerender } = render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    // Update engine to 0%
    act(() => {
      game.updateShipCondition(100, 0, 100);
    });

    // Force re-render
    rerender(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    const engineBar = document.querySelector('.engine-bar');
    expect(engineBar.style.width).toBe('0%');
    expect(screen.getByText('0%')).toBeInTheDocument();
  });

  it('should handle 100 percent condition', () => {
    render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    // Initial state should be 100%
    const lifeSupportBar = document.querySelector('.life-support-bar');
    const lifeSupportText = document.querySelector(
      '.life-support-bar-container .condition-text'
    );
    expect(lifeSupportBar.style.width).toBe('100%');
    expect(lifeSupportText.textContent).toBe('100%');
  });

  it('should display cargo capacity', () => {
    render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    const state = game.getState();
    const ship = game.getShip();
    const cargoUsed = state.ship.cargo.reduce(
      (sum, stack) => sum + stack.qty,
      0
    );
    const cargoText = `${cargoUsed}/${ship.cargoCapacity}`;

    expect(screen.getByText(cargoText)).toBeInTheDocument();
  });

  it('should update cargo display when cargo changes', () => {
    const { rerender } = render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    // Buy some goods to change cargo
    const state = game.getState();
    const currentSystem = STAR_DATA.find(
      (s) => s.id === state.player.currentSystem
    );

    if (currentSystem && currentSystem.st > 0) {
      act(() => {
        game.buyGood('electronics', 10);
      });

      // Force re-render
      rerender(
        <GameProvider game={game}>
          <ShipStatus />
        </GameProvider>
      );

      const ship = game.getShip();
      const newState = game.getState();
      const cargoUsed = newState.ship.cargo.reduce(
        (sum, stack) => sum + stack.qty,
        0
      );
      const cargoText = `${cargoUsed}/${ship.cargoCapacity}`;

      expect(screen.getByText(cargoText)).toBeInTheDocument();
    }
  });

  it('should display fuel bar with correct width', () => {
    render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    const state = game.getState();
    const fuelBar = document.querySelector('.fuel-bar');
    expect(fuelBar.style.width).toBe(`${state.ship.fuel}%`);
  });

  // Boarding a passenger changes missions, not cargo, so only the missions
  // event can refresh the hold count.
  it('counts a newly accepted passenger in the HUD cargo total', () => {
    render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );
    const before = game.getCargoUsed();

    act(() => {
      acceptJob(game, {
        id: 'hud_passenger',
        type: 'passenger',
        passenger: { name: 'P', type: 'scientist', satisfaction: 50 },
        requirements: { cargoSpace: 2, destination: 1, deadline: 10 },
        rewards: { credits: 100 },
        penalties: { failure: {} },
      });
    });

    expect(game.getCargoUsed()).toBe(before + 2);
    expect(document.getElementById('hud-cargo').textContent).toBe(
      `${before + 2}/${game.getShip().cargoCapacity}`
    );
  });

  it('shows fuel as units of capacity with the Extended Fuel Tank', () => {
    game.state.player.credits = 1000000;
    act(() => {
      game.purchaseUpgrade('extended_tank');
      game.updateFuel(120);
    });
    render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    const meter = screen.getByRole('meter', { name: 'Fuel' });
    expect(meter.querySelector('.condition-text').textContent).toBe(
      '120 / 150'
    );
    expect(meter).toHaveAttribute('aria-valuenow', '120');
    expect(meter).toHaveAttribute('aria-valuemax', '150');
    expect(meter).toHaveAttribute('aria-valuetext', '120 of 150 fuel');
  });

  // Amber already means warning, so a healthy gauge is drawn in the text
  // colour and only a worn one takes a warning colour
  it.each([
    [100, 'good'],
    [60, 'fair'],
    [30, 'poor'],
    [10, 'critical'],
  ])('a hull at %i%% is drawn as %s', (hull, level) => {
    act(() => {
      game.updateShipCondition(hull, 100, 100);
    });
    render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    expect([...document.querySelector('.hull-bar').classList]).toContain(level);
    expect([...document.querySelector('.engine-bar').classList]).toContain(
      'good'
    );
  });

  it('puts each number beside its bar, not inside it', () => {
    render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    for (const meter of screen.getAllByRole('meter')) {
      const text = meter.querySelector('.condition-text');
      expect(text).not.toBeNull();
      expect(meter.querySelector('.gauge-track').contains(text)).toBe(false);
    }
  });
});
