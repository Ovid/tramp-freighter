import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, waitFor, cleanup } from '@testing-library/react';
import fc from 'fast-check';
import { ShipStatus } from '../../src/features/hud/ShipStatus';
import { GameProvider } from '../../src/context/GameContext';
import { createRealGame } from '../test-utils.js';

// Suppress React act() warnings in property-based tests
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

/**
 * Feature: react-migration, Property 20: HUD updates on fuel changes
 *
 * For any change to ship fuel, the HUD fuel display should update
 * to reflect the new value.
 *
 * Validates: Requirements 7.2
 */
describe('Property 20: HUD fuel updates', () => {
  it('should update fuel display when fuel changes', async () => {
    await fc.assert(
      fc.asyncProperty(fc.integer({ min: 0, max: 100 }), async (newFuel) => {
        cleanup();

        // Create game state manager
        const game = createRealGame();

        // Render ShipStatus (which contains fuel display)
        render(
          <GameProvider game={game}>
            <ShipStatus />
          </GameProvider>
        );

        // Verify initial fuel display (new game starts with a full tank)
        await waitFor(() => {
          const fuelBar = document.querySelector('.fuel-bar-container');
          expect(fuelBar).toBeTruthy();
          expect(fuelBar.textContent).toContain('100 / 100');
        });

        // Update fuel
        game.updateFuel(newFuel);

        // Verify fuel display updated
        await waitFor(() => {
          const fuelBar = document.querySelector('.fuel-bar-container');
          expect(fuelBar).toBeTruthy();
          expect(fuelBar.textContent).toContain(`${newFuel} / 100`);
        });

        return true;
      }),
      { numRuns: 100 }
    );
  });
});
