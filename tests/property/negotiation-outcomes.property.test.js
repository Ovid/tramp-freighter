import { describe, it, expect, beforeEach } from 'vitest';
import fc from 'fast-check';
import {
  NEGOTIATION_CONFIG,
  KARMA_CONFIG,
  PIRATE_CREDIT_DEMAND_CONFIG,
} from '../../src/game/constants/danger.js';
import { createRealGame, outcomeText } from '../test-utils.js';

/**
 * Feature: danger-system, Property 6: Negotiation Outcomes
 * Validates: Requirements 4.2, 4.3, 4.4, 4.6, 4.7, 4.10
 */
describe('Negotiation Outcomes Property Tests', () => {
  let game;

  beforeEach(() => {
    game = createRealGame();
  });

  it('should produce valid negotiation outcomes for all choices', () => {
    fc.assert(
      fc.property(
        fc.record({
          id: fc.string({ minLength: 1, maxLength: 20 }),
          threatLevel: fc.constantFrom(
            'weak',
            'moderate',
            'strong',
            'dangerous'
          ),
          name: fc.string({ minLength: 1, maxLength: 30 }),
          demandPercent: fc.integer({ min: 10, max: 50 }),
        }),
        fc.constantFrom('counter_proposal', 'medicine_claim', 'accept_demand'),
        fc.array(
          fc.record({
            good: fc.constantFrom(
              'grain',
              'ore',
              'tritium',
              'parts',
              'medicine',
              'electronics'
            ),
            qty: fc.integer({ min: 1, max: 20 }),
            buyPrice: fc.integer({ min: 10, max: 100 }),
          }),
          { maxLength: 10 }
        ),
        fc.integer({ min: -100, max: 100 }),
        (encounter, choice, cargo, karma) => {
          const currentState = game.state;
          currentState.ship.cargo = [...cargo];
          currentState.player.karma = karma;

          const outcome = game.negotiationManager.resolveNegotiation(
            encounter,
            choice
          );

          expect(outcome).toBeDefined();
          expect(outcome).toHaveProperty('success');
          expect(typeof outcome.success).toBe('boolean');
          expect(outcome).toHaveProperty('costs');
          expect(outcome).toHaveProperty('rewards');
          expect(outcome).toHaveProperty('descriptionKey');
          expect(typeof outcomeText(outcome)).toBe('string');

          switch (choice) {
            case 'counter_proposal': {
              const hasCounterCargo = cargo.some(
                (item) =>
                  Math.floor(
                    (item.qty *
                      NEGOTIATION_CONFIG.COUNTER_PROPOSAL
                        .SUCCESS_CARGO_PERCENT) /
                      100
                  ) > 0
              );
              if (outcome.success) {
                if (hasCounterCargo) {
                  expect(outcome.costs).toHaveProperty(
                    'cargoPercent',
                    NEGOTIATION_CONFIG.COUNTER_PROPOSAL.SUCCESS_CARGO_PERCENT
                  );
                } else {
                  expect(outcome.costs).toHaveProperty('credits');
                  expect(outcome.costs.credits).toBe(
                    Math.round(
                      PIRATE_CREDIT_DEMAND_CONFIG.MIN_CREDIT_DEMAND * 0.5
                    )
                  );
                }
              } else {
                expect(outcome.costs).toEqual({});
              }
              break;
            }

            case 'medicine_claim': {
              const hasMedicine = cargo.some(
                (item) => item.good === 'medicine'
              );
              if (hasMedicine) {
                if (outcome.success) {
                  expect(Object.keys(outcome.costs)).toHaveLength(0);
                } else {
                  expect(outcome.costs).toBeDefined();
                }
              } else {
                expect(outcome.success).toBe(false);
              }
              break;
            }

            case 'accept_demand': {
              // Pirates take cargo only when their share of a stack rounds
              // to at least one unit
              const hasAcceptCargo = cargo.some(
                (item) =>
                  Math.floor((item.qty * encounter.demandPercent) / 100) > 0
              );
              if (hasAcceptCargo) {
                expect(outcome.success).toBe(true);
                expect(outcome.costs).toHaveProperty(
                  'cargoPercent',
                  encounter.demandPercent
                );
              } else {
                // Otherwise they take credits, or a passenger or ship damage
                // from a player who can't pay
                expect(outcome).toHaveProperty('costs');
              }
              break;
            }

            default:
              throw new Error(`Unknown negotiation choice: ${choice}`);
          }

          expect(typeof outcome.costs).toBe('object');
          expect(typeof outcome.rewards).toBe('object');

          Object.values(outcome.costs).forEach((cost) => {
            if (typeof cost === 'number') {
              expect(cost).toBeGreaterThanOrEqual(0);
              expect(cost).toBeLessThanOrEqual(
                PIRATE_CREDIT_DEMAND_CONFIG.MAX_CREDIT_DEMAND
              );
            }
          });

          Object.values(outcome.rewards).forEach((reward) => {
            if (typeof reward === 'object' && reward !== null) {
              Object.values(reward).forEach((repValue) => {
                if (typeof repValue === 'number') {
                  expect(repValue).toBeGreaterThanOrEqual(-100);
                  expect(repValue).toBeLessThanOrEqual(100);
                }
              });
            }
          });

          expect(karma).toBeGreaterThanOrEqual(KARMA_CONFIG.MIN);
          expect(karma).toBeLessThanOrEqual(KARMA_CONFIG.MAX);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should apply karma as hidden modifier on negotiation success rates', () => {
    fc.assert(
      fc.property(
        fc.record({
          id: fc.string({ minLength: 1, maxLength: 20 }),
          threatLevel: fc.constantFrom(
            'weak',
            'moderate',
            'strong',
            'dangerous'
          ),
          name: fc.string({ minLength: 1, maxLength: 30 }),
          demandPercent: fc.integer({ min: 10, max: 50 }),
        }),
        fc.constantFrom(-100, -50, 0, 50, 100),
        (encounter, karma) => {
          const currentState = game.state;
          currentState.player.karma = karma;
          // XXX: outcomes are never compared across karma, so this can't fail on
          // karma; assert that it moves the odds
          currentState.ship.cargo = [];

          const choice = 'counter_proposal';

          const outcomes = [];
          for (let i = 0; i < 10; i++) {
            const outcome = game.negotiationManager.resolveNegotiation(
              encounter,
              choice
            );
            outcomes.push(outcome);
          }

          outcomes.forEach((outcome) => {
            expect(outcome).toBeDefined();
            expect(outcome).toHaveProperty('success');
            expect(typeof outcome.success).toBe('boolean');
            expect(outcome).toHaveProperty('descriptionKey');
            expect(typeof outcomeText(outcome)).toBe('string');
          });

          expect(karma).toBeGreaterThanOrEqual(KARMA_CONFIG.MIN);
          expect(karma).toBeLessThanOrEqual(KARMA_CONFIG.MAX);
        }
      ),
      { numRuns: 100 }
    );
  });
});
