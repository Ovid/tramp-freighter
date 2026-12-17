/**
 * Property-Based Tests for Hidden Cargo Separation
 *
 * Feature: danger-system, Property 14: Hidden Cargo Separation
 * Validates: Requirements 11.4, 11.5, 11.6, 11.7
 */
import { describe, it, expect } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import fc from 'fast-check';
import { InspectionPanel } from '@features/danger/InspectionPanel.jsx';
import { COMMODITY_TYPES } from '@game/constants.js';
import { goodName } from '@game/utils/display-names.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// Few prices and systems, so some moves join an existing stack
const arbStack = fc.record({
  good: fc.constantFrom(...COMMODITY_TYPES),
  qty: fc.integer({ min: 1, max: 10 }),
  buyPrice: fc.integer({ min: 1, max: 2 }),
  buySystem: fc.integer({ min: 0, max: 1 }),
});
const arbHold = fc.array(arbStack, { minLength: 1, maxLength: 4 });
const arbQty = fc.integer({ min: 1, max: 10 });

function gameWithCargo(cargo) {
  const game = createRealGame({ navigation: true });
  game.state.ship.upgrades.push('smuggler_panels');
  game.updateCargo(cargo);
  return game;
}

const lotOf = ({ good, buyPrice, buySystem }) =>
  `${good}@${buyPrice}@${buySystem}`;

/** Units of each lot in a hold, however they are split into stacks */
function unitsByLot(hold) {
  const units = {};
  for (const stack of hold) {
    units[lotOf(stack)] = (units[lotOf(stack)] ?? 0) + stack.qty;
  }
  return units;
}

function addUnits(units, lot, qty) {
  const total = (units[lot] ?? 0) + qty;
  if (total === 0) delete units[lot];
  else units[lot] = total;
}

describe('Hidden Cargo Separation Property Tests', () => {
  it('moves exactly the chosen units between the holds and touches nothing else', () => {
    const moved = { hide: 0, unhide: 0 };

    fc.assert(
      fc.property(
        arbHold,
        fc.array(
          fc.record({
            // Hiding first is the only way to have something to unhide
            direction: fc.constantFrom('hide', 'hide', 'unhide'),
            index: fc.nat({ max: 3 }),
            qty: arbQty,
          }),
          { minLength: 1, maxLength: 10 }
        ),
        (cargo, moves) => {
          const game = gameWithCargo(cargo);
          const { ship } = game.state;
          const regular = unitsByLot(cargo);
          const hidden = {};

          for (const { direction, index, qty } of moves) {
            const hiding = direction === 'hide';
            const stack = (hiding ? ship.cargo : ship.hiddenCargo)[index];
            const lot = stack && lotOf(stack);
            const { success } = hiding
              ? game.moveToHiddenCargo(index, qty)
              : game.moveToRegularCargo(index, qty);

            if (success) {
              moved[direction]++;
              addUnits(regular, lot, hiding ? -qty : qty);
              addUnits(hidden, lot, hiding ? qty : -qty);
            }
            expect(unitsByLot(ship.cargo)).toEqual(regular);
            expect(unitsByLot(ship.hiddenCargo)).toEqual(hidden);
          }
        }
      ),
      { numRuns: 200 }
    );

    // A game that refused every move would pass the checks above
    expect(moved.hide).toBeGreaterThan(0);
    expect(moved.unhide).toBeGreaterThan(0);
  });

  it('leaves hidden units off the manifest a customs inspection shows', () => {
    fc.assert(
      fc.property(arbHold, arbQty, (cargo, wanted) => {
        const game = gameWithCargo(cargo);
        const [first, ...rest] = cargo;
        const qty = Math.min(wanted, first.qty);
        expect(game.moveToHiddenCargo(0, qty).success).toBe(true);

        try {
          render(
            <InspectionPanel
              inspection={{ severity: 'routine' }}
              onChoice={() => {}}
            />,
            { wrapper: createWrapper(game) }
          );

          const declared = screen.getByText('Declared Cargo').parentElement;
          const shown = [...declared.querySelectorAll('.item-info')].map(
            (row) => row.textContent
          );
          const left = { ...first, qty: first.qty - qty };
          expect(shown).toEqual(
            [left, ...rest]
              .filter((stack) => stack.qty > 0)
              .map(
                (stack) =>
                  `${goodName(stack.good)}${stack.qty} ${stack.qty === 1 ? 'unit' : 'units'}`
              )
          );
        } finally {
          cleanup();
        }
      }),
      { numRuns: 100 }
    );
  });
});
