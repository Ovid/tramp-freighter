import { describe, it, expect } from 'vitest';
import { quirkText, upgradeText } from '@game/utils/display-names.js';
import { act, render, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { ShipStatusPanel } from '../../src/features/ship-status/ShipStatusPanel.jsx';
import { SHIP_CONFIG } from '../../src/game/constants/ship.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const percent = fc.integer({ min: 0, max: 100 });
const conditionArb = fc.record({
  hull: percent,
  engine: percent,
  lifeSupport: percent,
});
const nameArb = fc.stringMatching(/^[A-Z][a-z]{2,17}$/);
const upgradesArb = fc.subarray(Object.keys(SHIP_CONFIG.UPGRADES));
const quirksArb = fc.subarray(Object.keys(SHIP_CONFIG.QUIRKS));

function renderPanel(setUp = () => {}) {
  cleanup();
  const game = createRealGame();
  setUp(game);
  const { container } = render(<ShipStatusPanel onClose={() => {}} />, {
    wrapper: createWrapper(game),
  });
  return { game, container };
}

/** What each labelled bar shows: its figure, width, and own HUD bar class */
function shownConditions(container) {
  return Array.from(
    container.querySelectorAll('.ship-status-condition-item'),
    (item) => {
      const fill = item.querySelector('.condition-fill');
      return {
        label: item.querySelector('.info-label').textContent,
        text: item.querySelector('.condition-value').textContent,
        width: fill.style.width,
        bar: Array.from(fill.classList).find((c) => c.endsWith('-bar')),
      };
    }
  );
}

const asShown = ({ hull, engine, lifeSupport }) =>
  [
    ['Hull', hull, 'hull-bar'],
    ['Engine', engine, 'engine-bar'],
    ['Life Support', lifeSupport, 'life-support-bar'],
  ].map(([label, value, bar]) => ({
    label,
    text: `${value}%`,
    width: `${value}%`,
    bar,
  }));

const section = (container, title) =>
  Array.from(container.querySelectorAll('.ship-status-section')).find(
    (el) => el.querySelector('h3').textContent === title
  );

const listedNames = (container, title) =>
  Array.from(
    section(container, title).querySelectorAll('.quirk-item .quirk-name'),
    (el) => el.textContent
  );

/**
 * Feature: react-migration, Property 23: Panels rendered as React components
 * Validates: Requirements 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7
 */
describe('ShipStatusPanel Property Tests', () => {
  it('shows the ship name in its header, and follows a new one', () => {
    fc.assert(
      fc.property(nameArb, nameArb, (first, second) => {
        const { game, container } = renderPanel((g) => g.updateShipName(first));
        const header = container.querySelector('#ship-status-panel h2');
        expect(header.textContent).toContain(first);
        expect(header.textContent).toContain('SHIP STATUS');

        act(() => {
          game.updateShipName(second);
        });

        expect(header.textContent).toContain(second);
      }),
      { numRuns: 100 }
    );
  });

  it('shows each condition beside its own label, and follows a change', () => {
    fc.assert(
      fc.property(conditionArb, conditionArb, (before, after) => {
        const update = (g, c) =>
          g.updateShipCondition(c.hull, c.engine, c.lifeSupport);
        const { game, container } = renderPanel((g) => update(g, before));
        expect(shownConditions(container)).toEqual(asShown(before));

        act(() => update(game, after));

        expect(shownConditions(container)).toEqual(asShown(after));
      }),
      { numRuns: 100 }
    );
  });

  it('lists every quirk with its details, and skips one it does not know', () => {
    fc.assert(
      fc.property(quirksArb, fc.boolean(), (quirks, withUnknown) => {
        const { container } = renderPanel((g) => {
          g.state.ship.quirks = withUnknown
            ? [...quirks, 'invalid_quirk_id']
            : quirks;
        });
        expect(listedNames(container, 'Ship Quirks')).toEqual(
          quirks.map((id) => quirkText(id).name)
        );
        const { textContent } = section(container, 'Ship Quirks');
        for (const id of quirks) {
          expect(textContent).toContain(quirkText(id).description);
          expect(textContent).toContain(quirkText(id).flavor);
        }
        expect(textContent.includes('No quirks')).toBe(
          quirks.length === 0 && !withUnknown
        );
      }),
      { numRuns: 100 }
    );
  });

  it('lists every upgrade with its details, and skips one it does not know', () => {
    fc.assert(
      fc.property(upgradesArb, fc.boolean(), (upgrades, withUnknown) => {
        const { container } = renderPanel((g) => {
          g.state.ship.upgrades = withUnknown
            ? [...upgrades, 'invalid_upgrade_id']
            : upgrades;
        });
        expect(listedNames(container, 'Upgrades')).toEqual(
          upgrades.map((id) => upgradeText(id).name)
        );
        const { textContent } = section(container, 'Upgrades');
        for (const id of upgrades) {
          expect(textContent).toContain(upgradeText(id).description);
        }
        expect(textContent.includes('No upgrades installed')).toBe(
          upgrades.length === 0 && !withUnknown
        );
      }),
      { numRuns: 100 }
    );
  });

  it('lists an upgrade bought while it is open', () => {
    fc.assert(
      fc.property(fc.constantFrom(...purchasable()), (upgradeId) => {
        const { game, container } = renderPanel((g) => g.updateCredits(1e6));
        expect(listedNames(container, 'Upgrades')).toEqual([]);

        act(() => {
          expect(game.purchaseUpgrade(upgradeId).success).toBe(true);
        });

        expect(listedNames(container, 'Upgrades')).toEqual([
          upgradeText(upgradeId).name,
        ]);
      }),
      { numRuns: 100 }
    );
  });
});

/** The upgrades a rich captain can buy at Sol on the first day */
function purchasable() {
  const game = createRealGame();
  game.updateCredits(1e6);
  return Object.keys(SHIP_CONFIG.UPGRADES).filter(
    (id) => game.validateUpgradePurchase(id).valid
  );
}
