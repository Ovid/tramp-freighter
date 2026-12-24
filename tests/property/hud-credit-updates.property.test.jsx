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
 * Validates: Requirements 7.1
 */
describe('Property 19: HUD credit updates', () => {
  it('should update credits display when credits change', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 6000, max: 1000000 }),
        async (newCredits) => {
          cleanup();

          const game = createRealGame();

          render(
            <GameProvider game={game}>
              <ResourceBar />
            </GameProvider>
          );

          await waitFor(() => {
            expect(screen.getByText(creditText(5000))).toBeInTheDocument();
          });

          game.updateCredits(newCredits);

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
