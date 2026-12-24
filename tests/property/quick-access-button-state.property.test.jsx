import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import fc from 'fast-check';
import { QuickAccessButtons } from '../../src/features/hud/QuickAccessButtons';
import { STAR_DATA } from '../../src/game/data/star-data';
import { GameProvider } from '../../src/context/GameContext';
import { createRealGame } from '../test-utils.js';

// Suppress React act() warnings in property-based tests
beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

/**
 * Feature: react-migration, Property 48: Quick access button state updates
 *
 * Validates: Requirements 46.2
 */
describe('Property 48: Quick access button state updates', () => {
  it('should enable dock button when at system with station', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 0, max: STAR_DATA.length - 1 }).filter((id) => {
          const system = STAR_DATA.find((s) => s.id === id);
          return system && system.st > 0;
        }),
        async (systemIdWithStation) => {
          cleanup();

          const game = createRealGame();

          // Start away from the target system
          const systemWithoutStation = STAR_DATA.find((s) => s.st === 0);
          if (systemWithoutStation) {
            game.updateLocation(systemWithoutStation.id);
          }

          render(
            <GameProvider game={game}>
              <QuickAccessButtons onDock={() => {}} />
            </GameProvider>
          );

          game.updateLocation(systemIdWithStation);

          await waitFor(() => {
            const dockButton = screen.getByText('Dock');
            expect(dockButton).not.toBeDisabled();
          });

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should disable dock button when at system without station', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 0, max: STAR_DATA.length - 1 }).filter((id) => {
          const system = STAR_DATA.find((s) => s.id === id);
          return system && system.st === 0;
        }),
        async (systemIdWithoutStation) => {
          cleanup();

          const game = createRealGame();

          render(
            <GameProvider game={game}>
              <QuickAccessButtons onDock={() => {}} />
            </GameProvider>
          );

          game.updateLocation(systemIdWithoutStation);

          await waitFor(() => {
            const dockButton = screen.getByText('Dock');
            expect(dockButton).toBeDisabled();
          });

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
