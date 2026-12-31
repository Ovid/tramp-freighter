import { describe, it, expect, vi } from 'vitest';
import { rumorText } from '@game/game-information-broker.js';
import { starName } from '@game/utils/display-names.js';
import {
  act,
  render,
  screen,
  fireEvent,
  cleanup,
  within,
} from '@testing-library/react';
import * as fc from 'fast-check';
import { InfoBrokerPanel } from '../../src/features/info-broker/InfoBrokerPanel.jsx';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

function renderBroker(credits) {
  cleanup();
  const game = createRealGame();
  game.updateCredits(credits);
  const { container } = render(<InfoBrokerPanel onClose={() => {}} />, {
    wrapper: createWrapper(game),
  });
  return { game, container };
}

const rowFor = (container, systemId) =>
  Array.from(container.querySelectorAll('.intelligence-item')).find(
    (row) =>
      row.querySelector('.intelligence-system-name').textContent ===
      starName(systemId)
  );

/**
 * Feature: react-migration, Property 5: State updates through GameStateManager
 * Validates: Requirements 3.1
 */
describe('Property: Info broker panel delegates to GameCoordinator', () => {
  it('sells what the player can pay for, before and after credits change', () => {
    const arbCredits = fc.integer({ min: 0, max: 1500 });
    fc.assert(
      fc.property(arbCredits, arbCredits, (first, second) => {
        const { game, container } = renderBroker(first);

        const expectOffers = (credits) => {
          expect(screen.getByText(/Buy Rumor/).disabled).toBe(
            credits < game.getRumorCost()
          );
          const listed = game.listAvailableIntelligence();
          expect(listed.length).toBeGreaterThan(1);
          for (const { systemId, lastVisit } of listed) {
            const cost = game.getIntelligenceCost(systemId);
            const row = rowFor(container, systemId);
            expect(row).toHaveTextContent(cost.toLocaleString('en'));
            expect(within(row).getByRole('button').disabled).toBe(
              lastVisit === 0 || credits < cost
            );
          }
        };
        expectOffers(first);
        act(() => game.updateCredits(second));
        expectOffers(second);
      }),
      { numRuns: 100 }
    );
  });

  it('sells the prices of the system whose button was pressed', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1000, max: 50000 }),
        fc.nat(),
        (credits, pick) => {
          const { game, container } = renderBroker(credits);
          const forSale = game
            .listAvailableIntelligence()
            .filter(({ lastVisit }) => lastVisit !== 0);
          const { systemId } = forSale[pick % forSale.length];
          const cost = game.getIntelligenceCost(systemId);
          const known = Object.keys(game.state.world.priceKnowledge);

          fireEvent.click(
            within(rowFor(container, systemId)).getByRole('button')
          );

          expect(game.state.player.credits).toBe(credits - cost);
          expect(Object.keys(game.state.world.priceKnowledge).sort()).toEqual(
            [...new Set([...known, String(systemId)])].sort()
          );
          fireEvent.click(screen.getByText('Market Data'));
          expect(
            Array.from(
              container.querySelectorAll('.market-data-system-name'),
              (el) => el.textContent
            )
          ).toContain(starName(systemId));
        }
      ),
      { numRuns: 100 }
    );
  });

  it('charges for the rumor it shows', () => {
    fc.assert(
      fc.property(fc.integer({ min: 250, max: 50000 }), (credits) => {
        const { game } = renderBroker(credits);
        const cost = game.getRumorCost();
        const purchaseRumor = vi.spyOn(game, 'purchaseRumor');
        fireEvent.click(screen.getByText(/Buy Rumor/));

        expect(game.state.player.credits).toBe(credits - cost);
        const { rumor } = purchaseRumor.mock.results[0].value;
        expect(screen.getByText(rumorText(rumor))).toBeInTheDocument();
      }),
      { numRuns: 100 }
    );
  });

  it('names the system the ship is in', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: STAR_DATA.length - 1 }),
        (newSystemId) => {
          const { game, container } = renderBroker(10000);
          expect(container).toHaveTextContent(starName(0));
          act(() => game.updateLocation(newSystemId));
          expect(container).toHaveTextContent(starName(newSystemId));
        }
      ),
      { numRuns: 100 }
    );
  });

  it('switches between the purchase and market data tabs', () => {
    const { game, container } = renderBroker(10000);
    expect(container).toHaveTextContent('Market Rumors');
    expect(container).toHaveTextContent('System Intelligence');

    fireEvent.click(screen.getByText('Market Data'));
    expect(container).toHaveTextContent("Today's Prices in Known Systems");
    expect(container).not.toHaveTextContent('Market Rumors');

    act(() => {
      game.state.world.priceKnowledge = {};
      game.emit('priceKnowledgeChanged', {});
    });
    expect(container).toHaveTextContent('No market data available');

    fireEvent.click(screen.getByText('Purchase Intelligence'));
    expect(container).toHaveTextContent('Market Rumors');
  });
});
