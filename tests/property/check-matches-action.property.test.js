/**
 * Property: a panel's "can I do this?" check agrees with the action
 *
 * Panels turn buttons on and off with the game's check, so the action must
 * succeed exactly when its check says yes. If not, a button is on for a
 * click the game refuses, or off for one it would allow.
 *
 * Feature: single-source action checks, Property: check matches action
 */
import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { COMMODITY_TYPES } from '../../src/game/constants.js';
import { createTestGame } from '../test-utils.js';

const SYSTEMS = ['hull', 'engine', 'lifeSupport'];
const arbCondition = fc.integer({ min: 0, max: 100 });
const arbShip = fc.record({
  hull: arbCondition,
  engine: arbCondition,
  lifeSupport: arbCondition,
  credits: fc.integer({ min: 0, max: 3000 }),
  discount: fc.constantFrom(0, 0.1, 0.15),
});

function gameWith({ hull, engine, lifeSupport, credits }) {
  const game = createTestGame();
  Object.assign(game.state.ship, { hull, engine, lifeSupport });
  game.state.player.credits = credits;
  return game;
}

// Actions differ in what reason they give on success, so only a refusal's
// reason is compared
function expectAgreement(check, result) {
  expect(result.success).toBe(check.valid);
  if (!check.valid) expect(result.reason).toBe(check.reason);
}

describe('Property: check matches action', () => {
  it('validateRepair agrees with repairShipSystem', () => {
    fc.assert(
      fc.property(
        arbShip,
        fc.constantFrom(...SYSTEMS),
        fc.integer({ min: -5, max: 105 }),
        (ship, system, amount) => {
          const game = gameWith(ship);
          const check = game.validateRepair(system, amount, ship.discount);
          const result = game.repairShipSystem(system, amount, ship.discount);
          expectAgreement(check, result);
        }
      ),
      { numRuns: 300 }
    );
  });

  it('validateRepairAll agrees with repairAll', () => {
    fc.assert(
      fc.property(arbShip, (ship) => {
        const game = gameWith(ship);
        const check = game.validateRepairAll(ship.discount);
        const result = game.repairAll(ship.discount);
        expectAgreement(check, result);
      }),
      { numRuns: 300 }
    );
  });

  it('validateEmergencyPatch agrees with applyEmergencyPatch', () => {
    fc.assert(
      fc.property(arbShip, fc.constantFrom(...SYSTEMS), (ship, system) => {
        const game = gameWith(ship);
        const check = game.validateEmergencyPatch(system, ship.discount);
        const result = game.applyEmergencyPatch(system, ship.discount);
        expectAgreement(check, result);
      }),
      { numRuns: 300 }
    );
  });

  it('validateCannibalize agrees with cannibalizeSystem', () => {
    fc.assert(
      fc.property(
        arbShip,
        fc.constantFrom(...SYSTEMS),
        fc.array(
          fc.record({
            system: fc.constantFrom(...SYSTEMS),
            amount: fc.integer({ min: -5, max: 80 }),
          }),
          { maxLength: 3 }
        ),
        (ship, target, donations) => {
          const game = gameWith(ship);
          const check = game.validateCannibalize(target, donations);
          const result = game.cannibalizeSystem(target, donations);
          expectAgreement(check, result);
        }
      ),
      { numRuns: 300 }
    );
  });

  it('a cannibalize plan is accepted at its limits and refused below them', () => {
    fc.assert(
      fc.property(arbShip, fc.constantFrom(...SYSTEMS), (ship, target) => {
        const game = gameWith(ship);
        const plan = game.getCannibalizePlan(target);
        fc.pre(plan !== null);
        const all = plan.donors
          .filter(({ max }) => max > 0)
          .map(({ system, max }) => ({ system, amount: max }));
        expect(game.validateCannibalize(target, all).valid).toBe(true);

        const short = plan.donors.map(({ system }) => ({ system, amount: 0 }));
        short[0].amount = plan.required - 1;
        expect(
          game.validateCannibalize(
            target,
            short.filter((d) => d.amount > 0)
          ).valid
        ).toBe(false);
      }),
      { numRuns: 300 }
    );
  });

  const arbHold = fc.record({
    credits: fc.integer({ min: 0, max: 3000 }),
    cargo: fc.array(
      fc.record({
        good: fc.constantFrom(...COMMODITY_TYPES),
        qty: fc.integer({ min: 1, max: 30 }),
        mission: fc.boolean(),
      }),
      { maxLength: 3 }
    ),
    hidden: fc.array(
      fc.record({
        good: fc.constantFrom(...COMMODITY_TYPES),
        qty: fc.integer({ min: 1, max: 8 }),
      }),
      { maxLength: 2 }
    ),
    smugglerPanels: fc.boolean(),
  });

  function gameWithHold({ credits, cargo, hidden, smugglerPanels }) {
    const game = createTestGame();
    game.state.player.credits = credits;
    const stack = ({ good, qty, mission }) => ({
      good,
      qty,
      buyPrice: 10,
      ...(mission ? { missionId: 'm1' } : {}),
    });
    game.state.ship.cargo = cargo.map(stack);
    game.state.ship.hiddenCargo = hidden.map(stack);
    if (smugglerPanels) game.state.ship.upgrades.push('smuggler_panels');
    return game;
  }

  const arbQty = fc.integer({ min: -2, max: 60 });
  const arbIndex = fc.integer({ min: -1, max: 3 });

  it('validateBuy agrees with buyGood', () => {
    fc.assert(
      fc.property(
        arbHold,
        fc.constantFrom(...COMMODITY_TYPES),
        arbQty,
        (hold, good, qty) => {
          const game = gameWithHold(hold);
          expectAgreement(game.validateBuy(good, qty), game.buyGood(good, qty));
        }
      ),
      { numRuns: 300 }
    );
  });

  it('getMaxBuyQuantity is the largest quantity validateBuy accepts', () => {
    fc.assert(
      fc.property(
        arbHold,
        fc.constantFrom(...COMMODITY_TYPES),
        (hold, good) => {
          const game = gameWithHold(hold);
          const max = game.getMaxBuyQuantity(good);
          if (max > 0) expect(game.validateBuy(good, max).valid).toBe(true);
          expect(game.validateBuy(good, max + 1).valid).toBe(false);
        }
      ),
      { numRuns: 300 }
    );
  });

  it('validateSell agrees with sellGood', () => {
    fc.assert(
      fc.property(arbHold, arbIndex, arbQty, (hold, index, qty) => {
        const game = gameWithHold(hold);
        expectAgreement(
          game.validateSell(index, qty),
          game.sellGood(index, qty)
        );
      }),
      { numRuns: 300 }
    );
  });

  it('validateMoveToHidden agrees with moveToHiddenCargo', () => {
    fc.assert(
      fc.property(arbHold, arbIndex, arbQty, (hold, index, qty) => {
        const game = gameWithHold(hold);
        expectAgreement(
          game.validateMoveToHidden(index, qty),
          game.moveToHiddenCargo(index, qty)
        );
      }),
      { numRuns: 300 }
    );
  });

  it('validateMoveToRegular agrees with moveToRegularCargo', () => {
    fc.assert(
      fc.property(arbHold, arbIndex, arbQty, (hold, index, qty) => {
        const game = gameWithHold(hold);
        expectAgreement(
          game.validateMoveToRegular(index, qty),
          game.moveToRegularCargo(index, qty)
        );
      }),
      { numRuns: 300 }
    );
  });
});
