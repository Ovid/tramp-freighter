import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import fc from 'fast-check';
import { DateDisplay } from '../../src/features/hud/DateDisplay';
import { GameProvider } from '../../src/context/GameContext';
import { gameDayToDate } from '../../src/game/utils/date-utils.js';
import { createRealGame } from '../test-utils.js';

// Suppress React act() warnings in property-based tests
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

/**
 * Feature: react-migration, Property 21: HUD updates on time changes
 * Validates: Requirements 7.3
 */
describe('Property 21: HUD time updates', () => {
  it('should update time display when time changes', async () => {
    await fc.assert(
      fc.asyncProperty(fc.integer({ min: 1, max: 1000 }), async (newDays) => {
        cleanup();

        const game = createRealGame();

        render(
          <GameProvider game={game}>
            <DateDisplay />
          </GameProvider>
        );

        await waitFor(() => {
          expect(screen.getByText(gameDayToDate(0))).toBeInTheDocument();
        });

        game.updateTime(newDays);

        await waitFor(() => {
          expect(screen.getByText(gameDayToDate(newDays))).toBeInTheDocument();
        });

        return true;
      }),
      { numRuns: 100 }
    );
  });
});
