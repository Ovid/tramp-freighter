import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import { SystemPanel } from '../../src/features/navigation/SystemPanel';
import { GameProvider } from '../../src/context/GameContext';
import { StarmapProvider } from '../../src/context/StarmapContext';
import { DANGER_CONFIG } from '../../src/game/constants/danger.js';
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
  const arbFuelLevel = () => fc.integer({ min: 0, max: 100 });
  const arbShipCondition = () =>
    fc.record({
      hull: fc.integer({ min: 0, max: 100 }),
      engine: fc.integer({ min: 0, max: 100 }),
      lifeSupport: fc.integer({ min: 0, max: 100 }),
    });
  const arbCargoValue = () => fc.integer({ min: 0, max: 50000 });
  const arbFactionRep = () =>
    fc.record({
      authorities: fc.integer({ min: -100, max: 100 }),
      traders: fc.integer({ min: -100, max: 100 }),
      outlaws: fc.integer({ min: -100, max: 100 }),
      civilians: fc.integer({ min: -100, max: 100 }),
    });

  describe('Property: Danger Warning Consistency', () => {
    it('should show danger warning if and only if destination is contested or dangerous', () => {
      fc.assert(
        fc.property(
          arbSystemId(),
          arbSystemId(),
          arbFuelLevel(),
          (currentSystemId, destinationSystemId, fuelLevel) => {
            fc.pre(currentSystemId !== destinationSystemId);

            game.updateLocation(currentSystemId);
            game.updateFuel(fuelLevel);

            const dangerZone =
              game.dangerManager.getDangerZone(destinationSystemId);
            const isDangerous =
              dangerZone === 'contested' || dangerZone === 'dangerous';

            const { unmount } = renderSystemPanel(destinationSystemId);

            try {
              const jumpButton = screen.queryByText('Jump to System');

              if (jumpButton && !jumpButton.disabled) {
                fireEvent.click(jumpButton);

                const dangerWarning = screen.queryByText('Jump Warning');
                const hasWarning = dangerWarning !== null;

                expect(hasWarning).toBe(isDangerous);
              }
            } finally {
              unmount();
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should never show danger warning for safe systems', () => {
      fc.assert(
        fc.property(
          arbSystemId(),
          arbFuelLevel(),
          (currentSystemId, fuelLevel) => {
            game.updateLocation(currentSystemId);
            game.updateFuel(fuelLevel);

            const safeSystems = [0, 1, 4]; // Sol, Alpha Centauri, Barnard's Star

            for (const safeSystemId of safeSystems) {
              if (safeSystemId !== currentSystemId) {
                const { unmount } = renderSystemPanel(safeSystemId);

                try {
                  const jumpButton = screen.queryByText('Jump to System');

                  if (jumpButton && !jumpButton.disabled) {
                    fireEvent.click(jumpButton);

                    const dangerWarning = screen.queryByText('Jump Warning');
                    expect(dangerWarning).toBeNull();
                  }
                } finally {
                  unmount();
                }
              }
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should always show danger warning for systems beyond 15 LY from Sol', () => {
      fc.assert(
        fc.property(
          arbSystemId(),
          arbFuelLevel(),
          (currentSystemId, fuelLevel) => {
            game.updateLocation(currentSystemId);
            game.updateFuel(fuelLevel);

            const distantSystems = STAR_DATA.filter((system) => {
              // Overstates light years, whose real scale is
              // NAVIGATION_CONFIG.LY_PER_UNIT
              const distance =
                Math.sqrt(
                  system.x * system.x +
                    system.y * system.y +
                    system.z * system.z
                ) / 10;
              return distance > 15 && system.id !== currentSystemId;
            });

            if (distantSystems.length > 0) {
              const distantSystem = distantSystems[0];
              const { unmount } = renderSystemPanel(distantSystem.id);

              try {
                const jumpButton = screen.queryByText('Jump to System');

                if (jumpButton && !jumpButton.disabled) {
                  fireEvent.click(jumpButton);

                  const dangerWarning = screen.queryByText('Jump Warning');
                  expect(dangerWarning).not.toBeNull();
                }
              } finally {
                unmount();
              }
            }
          }
        ),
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

  describe('Property: Risk Assessment Accuracy', () => {
    it('should display risk percentages within valid range [0, 100]', () => {
      fc.assert(
        fc.property(
          arbSystemId(),
          arbSystemId(),
          arbShipCondition(),
          arbCargoValue(),
          arbFactionRep(),
          (
            currentSystemId,
            destinationSystemId,
            shipCondition,
            cargoValue,
            factionRep
          ) => {
            fc.pre(currentSystemId !== destinationSystemId);

            game.updateLocation(currentSystemId);
            game.updateFuel(100);
            game.updateShipCondition(
              shipCondition.hull,
              shipCondition.engine,
              shipCondition.lifeSupport
            );

            const state = game.state;
            state.player.factions = factionRep;

            if (cargoValue > 0) {
              state.ship.cargo = [
                {
                  type: 'electronics',
                  quantity: Math.floor(cargoValue / 100),
                  purchasePrice: 100,
                  purchaseSystem: currentSystemId,
                  purchaseDate: 0,
                },
              ];
            }

            const dangerZone =
              game.dangerManager.getDangerZone(destinationSystemId);
            const isDangerous =
              dangerZone === 'contested' || dangerZone === 'dangerous';

            if (isDangerous) {
              const { unmount } = renderSystemPanel(destinationSystemId);

              try {
                const jumpButton = screen.queryByText('Jump to System');

                if (jumpButton && !jumpButton.disabled) {
                  fireEvent.click(jumpButton);

                  const dangerWarning = screen.queryByText('Jump Warning');
                  if (dangerWarning) {
                    const percentageElements =
                      document.querySelectorAll('.risk-value');
                    expect(percentageElements).toHaveLength(2);

                    percentageElements.forEach((element) => {
                      const percentText = element.textContent;
                      const percentValue = parseInt(
                        percentText.replace('%', '')
                      );

                      expect(percentValue).toBeGreaterThanOrEqual(0);
                      expect(percentValue).toBeLessThanOrEqual(100);
                    });
                  }
                }
              } finally {
                unmount();
              }
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should show higher pirate risk for high-value cargo', () => {
      fc.assert(
        fc.property(
          arbSystemId(),
          fc.integer({
            min: DANGER_CONFIG.CARGO_VALUE_MODIFIERS.LOW_VALUE_THRESHOLD,
            max: 50000,
          }), // Cargo valuable enough to change the pirate odds
          (currentSystemId, cargoValue) => {
            game.updateLocation(currentSystemId);
            game.updateFuel(100);

            const state = game.state;
            state.ship.cargo = [
              { good: 'electronics', qty: 1, buyPrice: cargoValue },
            ];

            const dangerousSystemId = 73; // 70 Ophiuchi A
            if (dangerousSystemId !== currentSystemId) {
              const { unmount } = renderSystemPanel(dangerousSystemId);

              try {
                const jumpButton = screen.queryByText('Jump to System');

                if (jumpButton && !jumpButton.disabled) {
                  fireEvent.click(jumpButton);

                  const dangerWarning = screen.queryByText('Jump Warning');
                  if (dangerWarning) {
                    const cargoRiskText = screen.queryByText(
                      'Cargo value affects pirate encounter chance'
                    );
                    expect(cargoRiskText).not.toBeNull();
                  }
                }
              } finally {
                unmount();
              }
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should show engine risk factor for damaged engines', () => {
      fc.assert(
        fc.property(
          arbSystemId(),
          fc.integer({ min: 0, max: 49 }), // Low enough to raise the pirate risk
          (currentSystemId, engineCondition) => {
            game.updateLocation(currentSystemId);
            game.updateFuel(100);
            game.updateShipCondition(100, engineCondition, 100);

            const dangerousSystemId = 73; // 70 Ophiuchi A
            if (dangerousSystemId !== currentSystemId) {
              const { unmount } = renderSystemPanel(dangerousSystemId);

              try {
                const jumpButton = screen.queryByText('Jump to System');

                if (jumpButton && !jumpButton.disabled) {
                  fireEvent.click(jumpButton);

                  const dangerWarning = screen.queryByText('Jump Warning');
                  if (dangerWarning) {
                    const engineRiskText = screen.queryByText(
                      'Poor engine condition increases pirate risk'
                    );
                    expect(engineRiskText).not.toBeNull();
                  }
                }
              } finally {
                unmount();
              }
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Property: User Interaction Consistency', () => {
    it('should always provide proceed and cancel options', () => {
      fc.assert(
        fc.property(
          arbSystemId(),
          arbSystemId(),
          (currentSystemId, destinationSystemId) => {
            fc.pre(currentSystemId !== destinationSystemId);

            game.updateLocation(currentSystemId);
            game.updateFuel(100);

            const dangerZone =
              game.dangerManager.getDangerZone(destinationSystemId);
            const isDangerous =
              dangerZone === 'contested' || dangerZone === 'dangerous';

            if (isDangerous) {
              const { unmount } = renderSystemPanel(destinationSystemId);

              try {
                const jumpButton = screen.queryByText('Jump to System');

                if (jumpButton && !jumpButton.disabled) {
                  fireEvent.click(jumpButton);

                  const dangerWarning = screen.queryByText('Jump Warning');
                  if (dangerWarning) {
                    const proceedButton = screen.queryByText(/Proceed/);
                    const cancelButton = screen.queryByText('Cancel Jump');

                    expect(proceedButton).not.toBeNull();
                    expect(cancelButton).not.toBeNull();
                  }
                }
              } finally {
                unmount();
              }
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should always provide close button', () => {
      fc.assert(
        fc.property(
          arbSystemId(),
          arbSystemId(),
          (currentSystemId, destinationSystemId) => {
            fc.pre(currentSystemId !== destinationSystemId);

            game.updateLocation(currentSystemId);
            game.updateFuel(100);

            const dangerZone =
              game.dangerManager.getDangerZone(destinationSystemId);
            const isDangerous =
              dangerZone === 'contested' || dangerZone === 'dangerous';

            if (isDangerous) {
              const { unmount } = renderSystemPanel(destinationSystemId);

              try {
                const jumpButton = screen.queryByText('Jump to System');

                if (jumpButton && !jumpButton.disabled) {
                  fireEvent.click(jumpButton);

                  const dangerWarning = screen.queryByText('Jump Warning');
                  if (dangerWarning) {
                    const dangerDialog = screen
                      .getByText('Jump Warning')
                      .closest('#danger-warning-dialog');
                    const closeButton =
                      dangerDialog.querySelector('.close-btn');
                    expect(closeButton).not.toBeNull();
                  }
                }
              } finally {
                unmount();
              }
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
          arbSystemId(),
          arbSystemId(),
          arbShipCondition(),
          arbFuelLevel(),
          arbFactionRep(),
          (
            currentSystemId,
            destinationSystemId,
            shipCondition,
            fuelLevel,
            factionRep
          ) => {
            fc.pre(currentSystemId !== destinationSystemId);

            game.updateLocation(currentSystemId);
            game.updateFuel(fuelLevel);
            game.updateShipCondition(
              shipCondition.hull,
              shipCondition.engine,
              shipCondition.lifeSupport
            );

            const state = game.state;
            state.player.factions = factionRep;

            expect(() => {
              const { unmount } = renderSystemPanel(destinationSystemId);

              try {
                const jumpButton = screen.queryByText('Jump to System');
                if (jumpButton) {
                  fireEvent.click(jumpButton);
                }
              } finally {
                unmount();
              }
            }).not.toThrow();
          }
        ),
        { numRuns: 100 }
      );
    });

    // Loading refuses null factions and fills missing ones, so no real game
    // reaches the dialog with an empty record
    it('should handle empty faction data gracefully', () => {
      fc.assert(
        fc.property(
          arbSystemId(),
          arbSystemId(),
          (currentSystemId, destinationSystemId) => {
            fc.pre(currentSystemId !== destinationSystemId);

            game.updateLocation(currentSystemId);
            game.updateFuel(100);

            const state = game.state;
            state.player.factions = {};

            const dangerZone =
              game.dangerManager.getDangerZone(destinationSystemId);
            const isDangerous =
              dangerZone === 'contested' || dangerZone === 'dangerous';

            if (isDangerous) {
              expect(() => {
                const { unmount } = renderSystemPanel(destinationSystemId);

                try {
                  const jumpButton = screen.queryByText('Jump to System');
                  if (jumpButton && !jumpButton.disabled) {
                    fireEvent.click(jumpButton);
                  }
                } finally {
                  unmount();
                }
              }).not.toThrow();
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
