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
 * Validates: Requirements 7.2
 */
describe('Property 20: HUD fuel updates', () => {
  it('should update fuel display when fuel changes', async () => {
    await fc.assert(
      fc.asyncProperty(fc.integer({ min: 0, max: 100 }), async (newFuel) => {
        cleanup();

        const game = createRealGame();

        render(
          <GameProvider game={game}>
            <ShipStatus />
          </GameProvider>
        );

        await waitFor(() => {
          const fuelBar = document.querySelector('.fuel-bar-container');
          expect(fuelBar).toBeTruthy();
          expect(fuelBar.textContent).toContain('100 / 100');
        });

        game.updateFuel(newFuel);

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
