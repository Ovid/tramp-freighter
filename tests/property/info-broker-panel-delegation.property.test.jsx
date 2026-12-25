import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { rumorText } from '@game/game-information-broker.js';
import { starName } from '@game/utils/display-names.js';
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor,
} from '@testing-library/react';
import * as fc from 'fast-check';
import { InfoBrokerPanel } from '../../src/features/info-broker/InfoBrokerPanel.jsx';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// Suppress React act() warnings for property tests
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

/**
 * Feature: react-migration, Property 5: State updates through GameStateManager
 * Validates: Requirements 3.1
 */
describe('Property: Info broker panel delegates to GameCoordinator', () => {
  it('should call game.purchaseIntelligence when purchasing intelligence', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 10000;

        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        let purchaseIntelligenceCalled = false;
        let purchaseIntelligenceArgs = null;
        const originalPurchaseIntelligence =
          game.purchaseIntelligence.bind(game);
        game.purchaseIntelligence = (systemId) => {
          purchaseIntelligenceCalled = true;
          purchaseIntelligenceArgs = { systemId };
          return originalPurchaseIntelligence(systemId);
        };

        render(<InfoBrokerPanel onClose={() => {}} />, { wrapper });

        const purchaseButtons = screen.queryAllByText('Purchase');

        if (purchaseButtons.length > 0) {
          fireEvent.click(purchaseButtons[0]);

          expect(purchaseIntelligenceCalled).toBe(true);
          expect(purchaseIntelligenceArgs).toBeTruthy();
          expect(typeof purchaseIntelligenceArgs.systemId).toBe('number');
        }

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should buy the rumor through game.purchaseRumor', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();
        game.state.player.credits = 10000;
        game.state.player.currentSystem = 0; // Sol
        const purchaseRumor = vi.spyOn(game, 'purchaseRumor');

        render(<InfoBrokerPanel onClose={() => {}} />, {
          wrapper: createWrapper(game),
        });
        fireEvent.click(screen.getByText(/Buy Rumor/));

        expect(purchaseRumor).toHaveBeenCalledTimes(1);
        expect(game.state.player.credits).toBe(10000 - game.getRumorCost());
        expect(
          screen.getByText(rumorText(purchaseRumor.mock.results[0].value.rumor))
        ).toBeInTheDocument();

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should subscribe to creditsChanged event', async () => {
    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 10000;
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        render(<InfoBrokerPanel onClose={() => {}} />, {
          wrapper,
        });

        const buyRumorButton = screen.getByText(/Buy Rumor/);
        expect(buyRumorButton).not.toBeDisabled();

        game.updateCredits(1);

        await waitFor(() => {
          expect(buyRumorButton).toBeDisabled();
        });

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should subscribe to locationChanged event', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 0, max: STAR_DATA.length - 1 }),
        async (newSystemId) => {
          cleanup();

          const game = createRealGame();

          game.state.player.credits = 10000;
          game.state.player.currentSystem = 0; // Sol

          const wrapper = createWrapper(game);

          const { container } = render(<InfoBrokerPanel onClose={() => {}} />, {
            wrapper,
          });

          const initialSystemName = starName(0);
          expect(container.textContent).toContain(initialSystemName);

          game.updateLocation(newSystemId);

          const newSystemName = starName(newSystemId);
          await waitFor(() => {
            expect(container.textContent).toContain(newSystemName);
          });

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should subscribe to priceKnowledgeChanged event', async () => {
    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 10000;
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        const { container } = render(<InfoBrokerPanel onClose={() => {}} />, {
          wrapper,
        });

        game.state.world.priceKnowledge = {};
        game.emit('priceKnowledgeChanged', {});

        const marketDataTab = screen.getByText('Market Data');
        fireEvent.click(marketDataTab);

        await waitFor(() => {
          expect(container.textContent).toContain('No market data available');
        });

        game.state.world.priceKnowledge = {
          0: {
            lastVisit: 0,
            prices: {
              grain: 50,
              electronics: 100,
              medicine: 150,
              machinery: 200,
            },
          },
        };
        game.emit('priceKnowledgeChanged', game.state.world.priceKnowledge);

        await waitFor(() => {
          expect(container.textContent).not.toContain(
            'No market data available'
          );
        });

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should not duplicate intelligence logic in component', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 1;
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        render(<InfoBrokerPanel onClose={() => {}} />, {
          wrapper,
        });

        const purchaseButtons = screen.queryAllByText('Purchase');

        if (purchaseButtons.length > 0) {
          // The game's purchase check refuses, so every button is off
          purchaseButtons.forEach((button) => {
            expect(button.disabled).toBe(true);
          });
        }

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should display validation messages for insufficient credits', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 10; // Less than a rumor costs
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        render(<InfoBrokerPanel onClose={() => {}} />, {
          wrapper,
        });

        const buyRumorButton = screen.getByText(/Buy Rumor/);

        expect(buyRumorButton).toBeDisabled();

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should switch between tabs correctly', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 10000;
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        const { container } = render(<InfoBrokerPanel onClose={() => {}} />, {
          wrapper,
        });

        expect(container.textContent).toContain('Market Rumors');
        expect(container.textContent).toContain('System Intelligence');

        const marketDataTab = screen.getByText('Market Data');
        fireEvent.click(marketDataTab);

        expect(container.textContent).toContain(
          "Today's Prices in Known Systems"
        );
        expect(container.textContent).not.toContain('Market Rumors');

        const purchaseTab = screen.getByText('Purchase Intelligence');
        fireEvent.click(purchaseTab);

        expect(container.textContent).toContain('Market Rumors');
        expect(container.textContent).toContain('System Intelligence');

        return true;
      }),
      { numRuns: 100 }
    );
  });
});
