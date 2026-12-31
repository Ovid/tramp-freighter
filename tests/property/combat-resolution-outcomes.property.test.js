import { describe, it, expect, beforeEach } from 'vitest';
import fc from 'fast-check';
import { COMBAT_CONFIG } from '../../src/game/constants/danger.js';
import { getShipEffect } from '../../src/game/utils/ship-effects.js';
import { createRealGame, outcomeText } from '../test-utils.js';

/**
 * Feature: danger-system, Property 4: Combat Resolution Outcomes
 * Validates: Requirements 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.10, 3.11
 */
describe('Combat Resolution Outcomes Property Tests', () => {
  let game;

  beforeEach(() => {
    game = createRealGame();
  });

  it('should produce valid combat outcomes for all choices', () => {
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
        fc.constantFrom(
          'evasive',
          'return_fire',
          'dump_cargo',
          'distress_call'
        ),
        // The day picks the roll, so both results of each choice come up
        fc.nat({ max: 1000 }),
        (encounter, choice, day) => {
          game.state.player.daysElapsed = day;
          const hullDamage = game.combatManager.getCombatHullDamage();
          const outcome = game.combatManager.resolveCombatChoice(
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
            case 'evasive':
              if (outcome.success) {
                expect(outcome.costs).toHaveProperty(
                  'fuel',
                  COMBAT_CONFIG.EVASIVE.SUCCESS_FUEL_COST
                );
                expect(outcome.costs).toHaveProperty(
                  'engine',
                  COMBAT_CONFIG.EVASIVE.SUCCESS_ENGINE_COST
                );
              } else {
                expect(outcome.costs.hull).toBe(hullDamage.evasive.failure);
              }
              break;

            case 'return_fire':
              if (outcome.success) {
                expect(outcome.costs.hull).toBe(hullDamage.returnFire.success);
                expect(outcome.rewards).toHaveProperty('factionRep');
                expect(outcome.rewards.factionRep).toHaveProperty(
                  'outlaws',
                  COMBAT_CONFIG.RETURN_FIRE.SUCCESS_OUTLAW_REP
                );
              } else {
                expect(outcome.costs.hull).toBe(hullDamage.returnFire.failure);
                expect(outcome.costs).toHaveProperty(
                  'credits',
                  COMBAT_CONFIG.RETURN_FIRE.FAILURE_CREDITS_LOSS
                );
                expect(outcome.costs).toHaveProperty('cargoLoss', true);
              }
              break;

            case 'dump_cargo':
              expect(outcome.success).toBe(true);
              expect(outcome.costs).toHaveProperty(
                'cargoPercent',
                COMBAT_CONFIG.DUMP_CARGO.CARGO_LOSS_PERCENT
              );
              // The new game's random quirks may include Sticky Cargo Seal
              expect(outcome.costs).toHaveProperty(
                'fuel',
                COMBAT_CONFIG.DUMP_CARGO.FUEL_COST +
                  getShipEffect(
                    'dumpCargoFuel',
                    game.state.ship.quirks,
                    game.state.ship.upgrades
                  )
              );
              break;

            case 'distress_call':
              if (outcome.success) {
                expect(outcome.rewards).toHaveProperty('factionRep');
                expect(outcome.rewards.factionRep).toHaveProperty(
                  'authorities',
                  COMBAT_CONFIG.DISTRESS_CALL.SUCCESS_REP_GAIN
                );
              } else {
                expect(outcome.costs.hull).toBe(
                  hullDamage.distressCall.failure
                );
              }
              break;

            default:
              throw new Error(`Unknown combat choice: ${choice}`);
          }

          expect(typeof outcome.costs).toBe('object');
          expect(typeof outcome.rewards).toBe('object');

          Object.values(outcome.costs).forEach((cost) => {
            if (typeof cost === 'number') {
              expect(cost).toBeGreaterThanOrEqual(0);
              expect(cost).toBeLessThanOrEqual(10000);
            }
          });

          Object.values(outcome.rewards).forEach((reward) => {
            if (typeof reward === 'number') {
              expect(reward).toBeGreaterThanOrEqual(-100);
              expect(reward).toBeLessThanOrEqual(100);
            }
          });
        }
      ),
      { numRuns: 100 }
    );
  });
});
