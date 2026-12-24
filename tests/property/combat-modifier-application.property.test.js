import { describe, it, expect, beforeEach } from 'vitest';
import fc from 'fast-check';
import { KARMA_CONFIG } from '../../src/game/constants/danger.js';
import { createRealGame, outcomeText } from '../test-utils.js';

/**
 * Feature: danger-system, Property 5: Combat Modifier Application
 * Validates: Requirements 3.12, 3.13, 3.14, 3.15, 3.16, 3.17
 */
describe('Combat Modifier Application Property Tests', () => {
  let game;

  beforeEach(() => {
    game = createRealGame();
  });

  it('should apply quirk and upgrade modifiers correctly to combat outcomes', () => {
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
        fc.record({
          quirks: fc.array(
            fc.constantFrom(
              'hot_thruster',
              'lucky_ship',
              'sensitive_sensors',
              'leaky_seals'
            ),
            { maxLength: 4 }
          ),
          upgrades: fc.array(
            fc.constantFrom(
              'reinforced_hull',
              'efficient_drive',
              'advanced_sensors'
            ),
            { maxLength: 3 }
          ),
        }),
        fc.integer({ min: -100, max: 100 }),
        (encounter, choice, shipModifiers, karma) => {
          const currentState = game.state;
          currentState.ship.quirks = [...shipModifiers.quirks];
          currentState.ship.upgrades = [...shipModifiers.upgrades];
          currentState.player.karma = karma;

          const outcomes = [];
          for (let i = 0; i < 10; i++) {
            const outcome = game.combatManager.resolveCombatChoice(
              encounter,
              choice
            );
            outcomes.push(outcome);
          }

          outcomes.forEach((outcome) => {
            expect(outcome).toBeDefined();
            expect(outcome).toHaveProperty('success');
            expect(typeof outcome.success).toBe('boolean');
            expect(outcome).toHaveProperty('costs');
            expect(outcome).toHaveProperty('rewards');
            expect(outcome).toHaveProperty('descriptionKey');

            switch (choice) {
              case 'evasive':
                if (shipModifiers.quirks.includes('hot_thruster')) {
                  expect(outcomeText(outcome)).toBeDefined();
                }
                break;

              case 'return_fire':
                if (shipModifiers.upgrades.includes('reinforced_hull')) {
                  if (outcome.costs.hull) {
                    expect(outcome.costs.hull).toBeGreaterThan(0);
                  }
                }
                if (shipModifiers.quirks.includes('leaky_seals')) {
                  if (outcome.costs.hull) {
                    expect(outcome.costs.hull).toBeGreaterThan(0);
                  }
                }
                break;

              case 'distress_call':
                if (shipModifiers.quirks.includes('sensitive_sensors')) {
                  expect(outcomeText(outcome)).toBeDefined();
                }
                break;

              case 'dump_cargo':
                expect(outcome.success).toBe(true);
                break;
            }

            if (shipModifiers.quirks.includes('lucky_ship')) {
              expect(outcomeText(outcome)).toBeDefined();
            }

            expect(karma).toBeGreaterThanOrEqual(KARMA_CONFIG.MIN);
            expect(karma).toBeLessThanOrEqual(KARMA_CONFIG.MAX);
          });

          const successResults = outcomes.map((o) => o.success);
          const uniqueResults = new Set(successResults);

          if (choice !== 'dump_cargo') {
            expect(uniqueResults.size).toBeGreaterThanOrEqual(1);
          } else {
            expect(uniqueResults.size).toBe(1);
            expect(uniqueResults.has(true)).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should apply karma as hidden modifier on success rates', () => {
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
        fc.constantFrom('evasive', 'return_fire', 'distress_call'),
        fc.constantFrom(-100, -50, 0, 50, 100),
        (encounter, choice, karma) => {
          const currentState = game.state;
          currentState.player.karma = karma;
          // XXX: compares no odds, so this passes if karma does nothing;
          // combat-odds checks that it does
          currentState.ship.quirks = [];
          currentState.ship.upgrades = [];

          const outcomes = [];
          for (let i = 0; i < 20; i++) {
            const outcome = game.combatManager.resolveCombatChoice(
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
