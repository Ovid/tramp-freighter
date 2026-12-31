import { describe, it, expect } from 'vitest';
import { upgradeText } from '@game/utils/display-names.js';
import {
  render,
  screen,
  fireEvent,
  cleanup,
  within,
} from '@testing-library/react';
import * as fc from 'fast-check';
import { UpgradesPanel } from '../../src/features/upgrades/UpgradesPanel.jsx';
import { SHIP_CONFIG } from '../../src/game/constants/ship.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const UPGRADE_IDS = Object.keys(SHIP_CONFIG.UPGRADES);
const costOf = (id) => SHIP_CONFIG.UPGRADES[id].cost;
const money = (credits) => credits.toLocaleString('en');

const arbInstalled = fc.subarray(UPGRADE_IDS);
// Prices, and a credit either side of each, are where the answer changes
const arbCredits = fc.oneof(
  fc.integer({ min: 0, max: 100000 }),
  fc
    .tuple(fc.constantFrom(...UPGRADE_IDS), fc.constantFrom(-1, 0, 1))
    .map(([id, off]) => costOf(id) + off)
);

function renderUpgrades(credits, installed) {
  cleanup();
  const game = createRealGame();
  game.updateCredits(credits);
  game.state.ship.upgrades = [...installed];
  const { container } = render(<UpgradesPanel onClose={() => {}} />, {
    wrapper: createWrapper(game),
  });
  const cards = (list) =>
    Array.from(container.querySelectorAll(`#${list} .upgrade-card`));
  return { game, container, cards };
}

const nameOn = (card) => card.querySelector('.upgrade-name').textContent;

/**
 * Feature: react-migration, Property 5: State updates through GameStateManager
 *
 * Validates: Requirements 3.1
 */
describe('Property: Upgrades panel delegates to GameCoordinator', () => {
  it('offers what is not installed, cheapest first, to whoever can pay', () => {
    fc.assert(
      fc.property(arbCredits, arbInstalled, (credits, installed) => {
        const { container, cards } = renderUpgrades(credits, installed);

        expect(
          container.querySelector('#upgrades-credits-value')
        ).toHaveTextContent(money(credits));
        expect(cards('installed-upgrades-list').map(nameOn).sort()).toEqual(
          installed.map((id) => upgradeText(id).name).sort()
        );

        const offered = UPGRADE_IDS.filter(
          (id) => !installed.includes(id)
        ).sort((a, b) => costOf(a) - costOf(b));
        const available = cards('available-upgrades-list');
        expect(available.map(nameOn)).toEqual(
          offered.map((id) => upgradeText(id).name)
        );

        offered.forEach((id, i) => {
          const card = available[i];
          const affordable = credits >= costOf(id);
          expect(within(card).getByText('Purchase').disabled).toBe(!affordable);
          expect(
            card.querySelector('.validation-message.error')?.textContent
          ).toBe(affordable ? undefined : 'Insufficient credits');
          expect(card.querySelector('.upgrade-cost')).toHaveTextContent(
            money(costOf(id))
          );
          expect(card.querySelector('.upgrade-effects-list')).not.toBeNull();
          expect(card.querySelector('.upgrade-warning-symbol') !== null).toBe(
            upgradeText(id).tradeoff !== null
          );
        });
      }),
      { numRuns: 100 }
    );
  });

  it('buys the chosen upgrade at its price, and only once confirmed', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...UPGRADE_IDS),
        fc.integer({ min: 0, max: 100000 }),
        fc.boolean(),
        (id, spare, confirmed) => {
          const credits = costOf(id) + spare;
          const { game, cards } = renderUpgrades(credits, []);
          const card = cards('available-upgrades-list').find(
            (c) => nameOn(c) === upgradeText(id).name
          );
          fireEvent.click(within(card).getByText('Purchase'));

          const dialog = screen.getByRole('dialog');
          expect(dialog).toHaveTextContent(upgradeText(id).name);
          expect(dialog.querySelector('.total-row')).toHaveTextContent(
            money(spare)
          );
          expect(game.state.ship.upgrades).toEqual([]);

          fireEvent.click(
            screen.getByText(confirmed ? 'Confirm Purchase' : 'Cancel')
          );

          expect(screen.queryByRole('dialog')).toBeNull();
          expect(game.state.ship.upgrades).toEqual(confirmed ? [id] : []);
          expect(game.state.player.credits).toBe(confirmed ? spare : credits);
        }
      ),
      { numRuns: 100 }
    );
  });
});
