import { describe, it, expect, beforeEach } from 'vitest';
import fc from 'fast-check';
import { DISTRESS_CONFIG } from '../../src/game/constants/danger.js';
import { createRealGame, outcomeText } from '../test-utils.js';

/**
 * Feature: danger-system, Property 11: Distress Call Outcomes
 * Validates: Requirements 7.7, 7.8, 7.9, 7.10
 */
describe('Distress Call Outcomes Property Tests', () => {
  let game;

  beforeEach(() => {
    game = createRealGame();
  });

  it('should produce valid distress call outcomes for all choices', () => {
    fc.assert(
      fc.property(
        // Every choice the game offers
        fc.constantFrom('respond', 'ignore', 'loot'),
        (choice) => {
          // resolveDistressCallEncounter reads only the choice
          const distressCall = {
            id: 'test_distress',
            type: 'civilian_distress',
            description: 'Test distress call',
          };

          const outcome = game.distressManager.resolveDistressCallEncounter(
            distressCall,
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
            case 'respond':
              expect(outcome.success).toBe(true);
              expect(outcome.costs).toHaveProperty(
                'days',
                DISTRESS_CONFIG.RESPOND.DAYS_COST
              );
              expect(outcome.costs).toHaveProperty(
                'fuel',
                DISTRESS_CONFIG.RESPOND.FUEL_COST
              );
              expect(outcome.costs).toHaveProperty(
                'lifeSupport',
                DISTRESS_CONFIG.RESPOND.LIFE_SUPPORT_COST
              );
              expect(outcome.rewards).toHaveProperty(
                'credits',
                DISTRESS_CONFIG.RESPOND.CREDITS_REWARD
              );
              expect(outcome.rewards).toHaveProperty('factionRep');
              expect(outcome.rewards.factionRep).toHaveProperty(
                'civilians',
                DISTRESS_CONFIG.RESPOND.REP_REWARD
              );
              expect(outcome.rewards).toHaveProperty(
                'karma',
                DISTRESS_CONFIG.RESPOND.KARMA_REWARD
              );
              break;

            case 'ignore':
              expect(outcome.success).toBe(false);
              expect(outcome.rewards).toHaveProperty(
                'karma',
                DISTRESS_CONFIG.IGNORE.KARMA_PENALTY
              );
              break;

            case 'loot':
              expect(outcome.success).toBe(true);
              expect(outcome.costs).toHaveProperty(
                'days',
                DISTRESS_CONFIG.LOOT.DAYS_COST
              );
              expect(outcome.rewards).toHaveProperty(
                'karma',
                DISTRESS_CONFIG.LOOT.KARMA_PENALTY
              );
              expect(outcome.rewards).toHaveProperty('factionRep');
              expect(outcome.rewards.factionRep).toHaveProperty(
                'civilians',
                DISTRESS_CONFIG.LOOT.REP_PENALTY
              );
              expect(outcome.rewards.factionRep).toHaveProperty(
                'outlaws',
                DISTRESS_CONFIG.LOOT.OUTLAW_REP_GAIN
              );
              expect(outcome.rewards).toHaveProperty('cargo');
              outcome.rewards.cargo.forEach((item) => {
                expect(item).toHaveProperty('good');
                expect(item).toHaveProperty('qty');
                expect(item).toHaveProperty('buyPrice');
                expect(item).not.toHaveProperty('buySystemName');
                expect(item).not.toHaveProperty('type');
                expect(item).not.toHaveProperty('quantity');
                expect(item).not.toHaveProperty('purchasePrice');
              });
              break;

            default:
              throw new Error(`Unknown distress call choice: ${choice}`);
          }

          expect(typeof outcome.costs).toBe('object');
          expect(typeof outcome.rewards).toBe('object');

          Object.values(outcome.costs).forEach((cost) => {
            if (typeof cost === 'number') {
              expect(cost).toBeGreaterThanOrEqual(0);
              expect(cost).toBeLessThanOrEqual(1000);
            }
          });

          if (outcome.rewards.karma !== undefined) {
            expect(outcome.rewards.karma).toBeGreaterThanOrEqual(-10);
            expect(outcome.rewards.karma).toBeLessThanOrEqual(10);
          }

          if (outcome.rewards.factionRep) {
            Object.values(outcome.rewards.factionRep).forEach((rep) => {
              if (typeof rep === 'number') {
                expect(rep).toBeGreaterThanOrEqual(-100);
                expect(rep).toBeLessThanOrEqual(100);
              }
            });
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
