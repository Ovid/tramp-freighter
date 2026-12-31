import { describe, it, expect, vi } from 'vitest';
import {
  act,
  render,
  screen,
  fireEvent,
  cleanup,
  within,
} from '@testing-library/react';
import * as fc from 'fast-check';
import { formatCredits } from '@game/utils/string-utils.js';
import { RepairPanel } from '../../src/features/repair/RepairPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const LABELS = {
  hull: 'Hull Integrity',
  engine: 'Engine',
  lifeSupport: 'Life Support',
};
const SYSTEMS = Object.keys(LABELS);

// Room above for a +10% repair
const damaged = fc.integer({ min: 25, max: 89 });
const conditionArb = fc.record({
  hull: damaged,
  engine: damaged,
  lifeSupport: damaged,
});

function renderPanel(condition, credits) {
  cleanup();
  const game = createRealGame();
  game.updateShipCondition(
    condition.hull,
    condition.engine,
    condition.lifeSupport
  );
  game.updateCredits(credits);
  const { container } = render(<RepairPanel onClose={() => {}} />, {
    wrapper: createWrapper(game),
  });
  return { game, container };
}

/** The condition shown beside each system's name */
function shownConditions(container) {
  const shown = Array.from(
    container.querySelectorAll('.condition-item'),
    (item) => [
      item.querySelector('.condition-label').textContent.replace(':', ''),
      item.querySelector('.condition-value').textContent,
    ]
  );
  return Object.fromEntries(shown);
}

const asShown = (condition) =>
  Object.fromEntries(SYSTEMS.map((s) => [LABELS[s], `${condition[s]}%`]));

const repairButton = (system, name) =>
  within(
    screen.getByText(LABELS[system], { selector: 'h4' }).parentElement
  ).getByText(name);

/**
 * Feature: react-migration, Property 5: State updates through GameStateManager
 *
 * Validates: Requirements 3.1
 */
describe('Property: Repair panel delegates to GameCoordinator', () => {
  it('repairs the system whose button was pressed, and shows the result', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...SYSTEMS),
        conditionArb,
        (system, condition) => {
          const { game, container } = renderPanel(condition, 100000);

          fireEvent.click(repairButton(system, /^\+10%/));

          const repaired = { ...condition, [system]: condition[system] + 10 };
          expect(game.getShipCondition()).toEqual(repaired);
          expect(shownConditions(container)).toEqual(asShown(repaired));
        }
      ),
      { numRuns: 100 }
    );
  });

  it('follows a condition that changes while it is open', () => {
    fc.assert(
      fc.property(conditionArb, conditionArb, (before, after) => {
        const { game, container } = renderPanel(before, 10000);
        expect(shownConditions(container)).toEqual(asShown(before));

        act(() => {
          game.updateShipCondition(after.hull, after.engine, after.lifeSupport);
        });

        expect(shownConditions(container)).toEqual(asShown(after));
      }),
      { numRuns: 100 }
    );
  });

  it('prices each repair as the game does, and follows the credits to pay for it', () => {
    fc.assert(
      fc.property(
        conditionArb,
        fc.integer({ min: 0, max: 5000 }),
        fc.integer({ min: 0, max: 5000 }),
        (condition, before, after) => {
          const { game } = renderPanel(condition, before);
          const expectOffersFor = (credits) => {
            for (const system of SYSTEMS) {
              const cost = game.getRepairCost(system, 10, condition[system]);
              const button = repairButton(system, /^\+10%/);
              expect(button.textContent).toContain(formatCredits(cost));
              expect(button.disabled).toBe(cost > credits);
            }
          };
          expectOffersFor(before);

          act(() => {
            game.updateCredits(after);
          });

          expectOffersFor(after);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('buys Repair All as one purchase, not one per system', () => {
    fc.assert(
      fc.property(conditionArb, (condition) => {
        const { game, container } = renderPanel(condition, 100000);
        const repairAll = vi.spyOn(game, 'repairAll');
        const cost = game.getRepairAllCost();

        fireEvent.click(screen.getByText(/Repair All to Full/));

        expect(repairAll).toHaveBeenCalledTimes(1);
        expect(game.getState().player.credits).toBe(100000 - cost);
        expect(shownConditions(container)).toEqual(
          asShown({ hull: 100, engine: 100, lifeSupport: 100 })
        );
      }),
      { numRuns: 100 }
    );
  });
});
