import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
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
 * Feature: react-migration, Property 22: HUD updates on condition changes
 * Validates: Requirements 7.4
 */
describe('Property 22: HUD condition updates', () => {
  it('should update condition bars when ship condition changes', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.float({ min: 0, max: 99, noNaN: true }),
        fc.float({ min: 0, max: 99, noNaN: true }),
        fc.float({ min: 0, max: 99, noNaN: true }),
        async (newHull, newEngine, newLifeSupport) => {
          cleanup();

          const game = createRealGame();

          const { container } = render(
            <GameProvider game={game}>
              <ShipStatus />
            </GameProvider>
          );

          await waitFor(() => {
            const texts = screen.getAllByText('100%');
            expect(texts.length).toBeGreaterThanOrEqual(3);
          });

          game.state.ship.hull = newHull;
          game.state.ship.engine = newEngine;
          game.state.ship.lifeSupport = newLifeSupport;
          game.emit('shipConditionChanged', {
            hull: newHull,
            engine: newEngine,
            lifeSupport: newLifeSupport,
          });

          await waitFor(
            () => {
              const shown = Array.from(
                container.querySelectorAll('.condition-text'),
                (el) => el.textContent
              );
              // In the order the HUD lists them, after the fuel
              expect(shown.slice(1)).toEqual([
                `${Math.round(newHull)}%`,
                `${Math.round(newEngine)}%`,
                `${Math.round(newLifeSupport)}%`,
              ]);
            },
            { timeout: 1000 }
          );

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
