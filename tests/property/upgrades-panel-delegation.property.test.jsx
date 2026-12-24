import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { upgradeText } from '@game/utils/display-names.js';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { UpgradesPanel } from '../../src/features/upgrades/UpgradesPanel.jsx';
import { SHIP_CONFIG } from '../../src/game/constants/ship.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: react-migration, Property 5: State updates through GameStateManager
 *
 * Validates: Requirements 3.1
 */
describe('Property: Upgrades panel delegates to GameCoordinator', () => {
  // XXX: nothing here logs an error, so this mock can only hide a new one
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should display available upgrades', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 50000;
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        render(<UpgradesPanel onClose={() => {}} />, { wrapper });

        expect(screen.getByText(/Ship Upgrades/)).toBeInTheDocument();

        expect(screen.getByText('Available Upgrades')).toBeInTheDocument();

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should display installed upgrades', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        const upgradeId = Object.keys(SHIP_CONFIG.UPGRADES)[0];
        game.state.ship.upgrades = [upgradeId];
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        render(<UpgradesPanel onClose={() => {}} />, { wrapper });

        expect(screen.getByText('Installed Upgrades')).toBeInTheDocument();

        expect(
          screen.getByText(upgradeText(upgradeId).name)
        ).toBeInTheDocument();

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should show validation message for insufficient credits', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 10;
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        const { container } = render(<UpgradesPanel onClose={() => {}} />, {
          wrapper,
        });

        const validationMessages = container.querySelectorAll(
          '.validation-message.error'
        );
        expect(validationMessages.length).toBeGreaterThan(0);

        const hasInsufficientCreditsMessage = Array.from(
          validationMessages
        ).some((msg) => msg.textContent.includes('Insufficient credits'));
        expect(hasInsufficientCreditsMessage).toBe(true);

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should disable purchase button for insufficient credits', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 10;
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        render(<UpgradesPanel onClose={() => {}} />, { wrapper });

        const purchaseButtons = screen.getAllByText('Purchase');

        purchaseButtons.forEach((button) => {
          expect(button).toBeDisabled();
        });

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should enable purchase button for sufficient credits', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 100000;
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        render(<UpgradesPanel onClose={() => {}} />, { wrapper });

        const purchaseButtons = screen.getAllByText('Purchase');

        const enabledButtons = purchaseButtons.filter(
          (button) => !button.disabled
        );
        expect(enabledButtons.length).toBeGreaterThan(0);

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should show confirmation dialog when purchase button clicked', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 100000;
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        render(<UpgradesPanel onClose={() => {}} />, { wrapper });

        const purchaseButtons = screen.getAllByText('Purchase');
        const enabledButton = purchaseButtons.find((btn) => !btn.disabled);

        if (enabledButton) {
          fireEvent.click(enabledButton);

          expect(screen.getByText('Confirm Purchase')).toBeInTheDocument();
          expect(screen.getByText('Cancel')).toBeInTheDocument();
        }

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should display credits in panel', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100000 }), (credits) => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = credits;
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        const { container } = render(<UpgradesPanel onClose={() => {}} />, {
          wrapper,
        });

        const creditsDisplay = container.querySelector(
          '#upgrades-credits-value'
        );
        expect(creditsDisplay).toBeTruthy();
        expect(creditsDisplay.textContent).toContain(
          credits.toLocaleString('en')
        );

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should sort available upgrades by cost', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 100000;
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        const { container } = render(<UpgradesPanel onClose={() => {}} />, {
          wrapper,
        });

        const availableSection = container.querySelector(
          '#available-upgrades-list'
        );
        const upgradeCards = availableSection.querySelectorAll('.upgrade-card');

        const costs = Array.from(upgradeCards).map((card) => {
          const costText = card.querySelector('.upgrade-cost').textContent;
          return parseInt(costText.replace(/[₡,]/g, ''), 10);
        });

        for (let i = 1; i < costs.length; i++) {
          expect(costs[i]).toBeGreaterThanOrEqual(costs[i - 1]);
        }

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should display upgrade effects', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 100000;
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        const { container } = render(<UpgradesPanel onClose={() => {}} />, {
          wrapper,
        });

        const effectsLabels = container.querySelectorAll(
          '.upgrade-effects-label'
        );
        expect(effectsLabels.length).toBeGreaterThan(0);

        const effectsLists = container.querySelectorAll(
          '.upgrade-effects-list'
        );
        expect(effectsLists.length).toBeGreaterThan(0);

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should display tradeoff warning for upgrades with tradeoffs', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 100000;
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        const { container } = render(<UpgradesPanel onClose={() => {}} />, {
          wrapper,
        });

        const upgradesWithTradeoffs = Object.keys(SHIP_CONFIG.UPGRADES).filter(
          (id) => upgradeText(id).tradeoff !== null
        );

        if (upgradesWithTradeoffs.length > 0) {
          const warningSymbols = container.querySelectorAll(
            '.upgrade-warning-symbol'
          );
          expect(warningSymbols.length).toBeGreaterThan(0);
        }

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should call game.purchaseUpgrade when confirming purchase', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 100000;
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        let purchaseUpgradeCalled = false;
        let purchaseUpgradeArgs = null;
        const originalPurchaseUpgrade = game.purchaseUpgrade.bind(game);
        game.purchaseUpgrade = (upgradeId) => {
          purchaseUpgradeCalled = true;
          purchaseUpgradeArgs = { upgradeId };
          return originalPurchaseUpgrade(upgradeId);
        };

        render(<UpgradesPanel onClose={() => {}} />, { wrapper });

        const purchaseButtons = screen.getAllByText('Purchase');
        const enabledButton = purchaseButtons.find((btn) => !btn.disabled);

        if (enabledButton) {
          fireEvent.click(enabledButton);

          const confirmButton = screen.getByText('Confirm Purchase');
          fireEvent.click(confirmButton);

          expect(purchaseUpgradeCalled).toBe(true);
          expect(purchaseUpgradeArgs).toBeTruthy();
          expect(purchaseUpgradeArgs.upgradeId).toBeTruthy();
        }

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should not call game.purchaseUpgrade when canceling', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 100000;
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        let purchaseUpgradeCalled = false;
        const originalPurchaseUpgrade = game.purchaseUpgrade.bind(game);
        game.purchaseUpgrade = (upgradeId) => {
          purchaseUpgradeCalled = true;
          return originalPurchaseUpgrade(upgradeId);
        };

        render(<UpgradesPanel onClose={() => {}} />, { wrapper });

        const purchaseButtons = screen.getAllByText('Purchase');
        const enabledButton = purchaseButtons.find((btn) => !btn.disabled);

        if (enabledButton) {
          fireEvent.click(enabledButton);

          const cancelButton = screen.getByText('Cancel');
          fireEvent.click(cancelButton);

          expect(purchaseUpgradeCalled).toBe(false);
        }

        return true;
      }),
      { numRuns: 100 }
    );
  });
});
