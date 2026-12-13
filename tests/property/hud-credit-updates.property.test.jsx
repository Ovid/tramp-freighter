import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { creditText } from '../credit-text.js';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import fc from 'fast-check';
import { ResourceBar } from '../../src/features/hud/ResourceBar';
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
 * Feature: react-migration, Property 19: HUD updates on credit changes
 *
 * For any change to player credits, the HUD credits display should update
 * to reflect the new value.
 *
 * Validates: Requirements 7.1
 */
describe('Property 19: HUD credit updates', () => {
  it('should update credits display when credits change', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 6000, max: 1000000 }),
        async (newCredits) => {
          cleanup();

          // Create game state manager
          const game = createRealGame();

          // Render ResourceBar
          render(
            <GameProvider game={game}>
              <ResourceBar />
            </GameProvider>
          );

          // Verify initial credits display (new game starts with 5000)
          await waitFor(() => {
            expect(screen.getByText(creditText(5000))).toBeInTheDocument();
          });

          // Update credits
          game.updateCredits(newCredits);

          // Verify credits display updated
          await waitFor(() => {
            expect(
              screen.getByText(creditText(newCredits))
            ).toBeInTheDocument();
          });

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
