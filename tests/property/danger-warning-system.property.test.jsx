import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import { SystemPanel } from '../../src/features/navigation/SystemPanel';
import { GameProvider } from '../../src/context/GameContext';
import { StarmapProvider } from '../../src/context/StarmapContext';
import { STAR_DATA } from '../../src/game/data/star-data';
import { createRealGame } from '../test-utils.js';

/**
 * Property: Danger Warning Consistency
 * Validates: docs/plans/2026-03-02-settings-panel-redesign-design.md#when-the-jump-warning-shows
 */
describe('Danger Warning System Properties', () => {
  let game;
  let mockStarmapContext;

  beforeEach(() => {
    game = createRealGame();

    mockStarmapContext = {
      selectStarById: vi.fn(),
    };

    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const renderSystemPanel = (viewingSystemId, props = {}) => {
    return render(
      <GameProvider game={game}>
        <StarmapProvider value={mockStarmapContext}>
          <SystemPanel
            viewingSystemId={viewingSystemId}
            onClose={vi.fn()}
            onJumpStart={vi.fn()}
            onJumpComplete={vi.fn()}
            {...props}
          />
        </StarmapProvider>
      </GameProvider>
    );
  };

  const arbSystemId = () => fc.integer({ min: 0, max: 116 });

  // Drawn from the wormholes themselves: two random systems are almost never
  // connected, and without a route there is no jump to warn about
  const arbJump = () =>
    fc.constantFrom(
      ...STAR_DATA.flatMap(({ id: from }) =>
        game.getConnectedSystems(from).map((to) => ({ from, to }))
      )
    );

  describe('Property: Danger Warning Consistency', () => {
    it('should show danger warning if and only if destination is contested or dangerous', () => {
      fc.assert(
        fc.property(arbJump(), ({ from, to }) => {
          game.updateLocation(from);
          game.updateFuel(100);
          const { unmount } = renderSystemPanel(to);
          try {
            fireEvent.click(screen.getByText('Jump to System'));
            const warned = screen.queryByText('Jump Warning') !== null;
            expect(warned).toBe(game.getDangerZone(to) !== 'safe');
          } finally {
            unmount();
            game = createRealGame();
          }
        }),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Validates: docs/superpowers/specs/2026-12-28-ship-loss-design.md#before-a-jump
   */
  describe('Property: A Worn Ship Always Asks', () => {
    it('asks when warnings cover the zone, or a system is critical or doomed', () => {
      fc.assert(
        fc.property(
          arbSystemId(),
          arbSystemId(),
          fc.record({
            hull: fc.integer({ min: 1, max: 60 }),
            engine: fc.integer({ min: 1, max: 60 }),
            lifeSupport: fc.integer({ min: 1, max: 60 }),
          }),
          fc.boolean(),
          (from, pick, condition, warnings) => {
            game.updateLocation(from);
            const targets = game.getConnectedSystems(from);
            fc.pre(targets.length > 0);
            const to = targets[pick % targets.length];
            game.updateFuel(100);
            game.updateShipCondition(
              condition.hull,
              condition.engine,
              condition.lifeSupport
            );
            game.setPreference('jumpWarningsEnabled', warnings);
            const { valid, forecast } = game.previewJump(to);
            fc.pre(valid);

            const onClose = vi.fn();
            const { unmount } = renderSystemPanel(to, { onClose });
            try {
              fireEvent.click(screen.getByText('Jump to System'));
              const asks =
                (warnings && game.dangerManager.getDangerZone(to) !== 'safe') ||
                Math.min(...Object.values(condition)) <= 20 ||
                forecast.fatal !== null;
              expect(screen.queryByText('Jump Warning') !== null).toBe(asks);
            } finally {
              unmount();
              game = createRealGame();
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Property: Component Stability', () => {
    it('should never crash with any valid game state', () => {
      fc.assert(
        fc.property(
          arbJump(),
          fc.record({
            hull: fc.integer({ min: 0, max: 100 }),
            engine: fc.integer({ min: 0, max: 100 }),
            lifeSupport: fc.integer({ min: 0, max: 100 }),
          }),
          fc.integer({ min: 0, max: 100 }),
          fc.record({
            authorities: fc.integer({ min: -100, max: 100 }),
            traders: fc.integer({ min: -100, max: 100 }),
            outlaws: fc.integer({ min: -100, max: 100 }),
            civilians: fc.integer({ min: -100, max: 100 }),
          }),
          ({ from, to }, condition, fuel, factions) => {
            game.updateLocation(from);
            game.updateFuel(fuel);
            game.updateShipCondition(
              condition.hull,
              condition.engine,
              condition.lifeSupport
            );
            game.state.player.factions = factions;

            expect(() => {
              const { unmount } = renderSystemPanel(to);
              try {
                fireEvent.click(screen.getByText('Jump to System'));
              } finally {
                unmount();
              }
            }).not.toThrow();
            game = createRealGame();
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
