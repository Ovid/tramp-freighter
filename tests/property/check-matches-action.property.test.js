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

function expectAgreement(check, result) {
  expect(result).toMatchObject({
    success: check.valid,
    reason: check.valid ? null : check.reason,
  });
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
});
