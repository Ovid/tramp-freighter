import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { npcTips } from '../../src/game/utils/npc-text.js';
import fc from 'fast-check';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { NPC_BENEFITS_CONFIG } from '../../src/game/constants/npcs.js';
import { createRealGame } from '../test-utils.js';

/**
 * Property-based tests for tip availability rules
 *
 * Feature: npc-benefits, Property 2: Tip Availability Rules
 * Validates: Requirements 2.1, 2.3, 2.5, 2.6
 */

describe('Tip Availability Rules Property Tests', () => {
  beforeEach(() => {
    // Mock localStorage with Vitest
    const localStorageMock = {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
      key: vi.fn(),
      length: 0,
    };
    vi.stubGlobal('localStorage', localStorageMock);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // Generator for valid NPC IDs from the game data
  const arbNPCId = () => fc.constantFrom(...ALL_NPCS.map((npc) => npc.id));

  // Generator for reputation values
  const arbReputation = () => fc.integer({ min: -100, max: 100 });

  // Generator for day values
  const arbDay = () => fc.integer({ min: 0, max: 1000 });

  it('should return available=true only when all conditions are met', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbReputation(),
        arbDay(),
        (npcId, reputation, currentDay) => {
          // Create a fresh GameCoordinator for this test iteration
          const testGameCoordinator = createRealGame();
          // Set current day
          testGameCoordinator.updateTime(currentDay);

          // Get NPC data and state
          const npcData = ALL_NPCS.find((npc) => npc.id === npcId);
          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);

          // Set reputation
          npcState.rep = reputation;

          // Test case 1: No previous tip (lastTipDay = null)
          npcState.lastTipDay = null;

          const result1 = testGameCoordinator.canGetTip(npcId);

          // Should be available if and only if:
          // 1. Reputation >= 10 (Warm tier)
          // 2. NPC has non-empty tips array
          const hasWarmRep = reputation >= 10;
          const hasTips = !!(
            npcTips(npcData.id) && npcTips(npcData.id).length > 0
          );
          const expectedAvailable1 = hasWarmRep && hasTips;

          expect(result1.available).toBe(expectedAvailable1);

          if (!expectedAvailable1) {
            expect(result1.reason).toBeTruthy();
            expect(typeof result1.reason).toBe('string');
            // Verify the reason matches the specific failure
            if (!hasWarmRep) {
              expect(result1.reason).toContain('Warm relationship');
            } else if (!hasTips) {
              expect(result1.reason).toContain('no tips available');
            }
          } else {
            expect(result1.reason).toBeNull();
          }

          // Test case 2: Previous tip within cooldown period (only test if other conditions are met)
          if (
            currentDay >= NPC_BENEFITS_CONFIG.TIP_COOLDOWN_DAYS &&
            hasWarmRep &&
            hasTips
          ) {
            const recentTipDay =
              currentDay - NPC_BENEFITS_CONFIG.TIP_COOLDOWN_DAYS + 1;
            npcState.lastTipDay = recentTipDay;

            const result2 = testGameCoordinator.canGetTip(npcId);

            // Should not be available due to cooldown when other conditions are met
            expect(result2.available).toBe(false);
            expect(result2.reason).toBeTruthy();
            expect(result2.reason).toContain('cooldown');
          }

          // Test case 3: Previous tip outside cooldown period (only test if other conditions are met)
          if (
            currentDay >= NPC_BENEFITS_CONFIG.TIP_COOLDOWN_DAYS &&
            hasWarmRep &&
            hasTips
          ) {
            const oldTipDay =
              currentDay - NPC_BENEFITS_CONFIG.TIP_COOLDOWN_DAYS;
            npcState.lastTipDay = oldTipDay;

            const result3 = testGameCoordinator.canGetTip(npcId);

            // Should follow same rules as case 1 (cooldown has passed)
            const expectedAvailable3 = hasWarmRep && hasTips;
            expect(result3.available).toBe(expectedAvailable3);

            if (!expectedAvailable3) {
              expect(result3.reason).toBeTruthy();
              expect(typeof result3.reason).toBe('string');
            } else {
              expect(result3.reason).toBeNull();
            }
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should require Warm tier reputation (rep >= 10)', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        fc.integer({ min: -100, max: 9 }),
        (npcId, lowReputation) => {
          // Create a fresh GameCoordinator for this test iteration
          const testGameCoordinator = createRealGame();
          // Get NPC data to check if it has tips
          const npcData = ALL_NPCS.find((npc) => npc.id === npcId);

          // Only test NPCs that have tips (otherwise they'd fail for different reason)
          if (npcTips(npcData.id) && npcTips(npcData.id).length > 0) {
            const npcState =
              testGameCoordinator.npcManager.ensureNPCState(npcId);
            npcState.rep = lowReputation;
            npcState.lastTipDay = null; // No cooldown

            const result = testGameCoordinator.canGetTip(npcId);

            expect(result.available).toBe(false);
            expect(result.reason).toBeTruthy();
            expect(result.reason).toContain('Warm relationship');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should require non-empty tips array', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        fc.integer({ min: 10, max: 100 }),
        (npcId, highReputation) => {
          // Create a fresh GameCoordinator for this test iteration
          const testGameCoordinator = createRealGame();
          // Get NPC data to check if it has tips
          const npcData = ALL_NPCS.find((npc) => npc.id === npcId);

          // Only test NPCs that don't have tips
          if (!npcTips(npcData.id) || npcTips(npcData.id).length === 0) {
            const npcState =
              testGameCoordinator.npcManager.ensureNPCState(npcId);
            npcState.rep = highReputation; // High enough reputation
            npcState.lastTipDay = null; // No cooldown

            const result = testGameCoordinator.canGetTip(npcId);

            expect(result.available).toBe(false);
            expect(result.reason).toBeTruthy();
            expect(result.reason).toContain('no tips available');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should enforce tip cooldown period', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        fc.integer({ min: 10, max: 1000 }),
        fc.integer({ min: 1, max: NPC_BENEFITS_CONFIG.TIP_COOLDOWN_DAYS - 1 }),
        (npcId, currentDay, daysSinceLastTip) => {
          // Create a fresh GameCoordinator for this test iteration
          const testGameCoordinator = createRealGame();
          // Get NPC data to check if it has tips
          const npcData = ALL_NPCS.find((npc) => npc.id === npcId);

          // Only test NPCs that have tips
          if (npcTips(npcData.id) && npcTips(npcData.id).length > 0) {
            testGameCoordinator.updateTime(currentDay);

            const npcState =
              testGameCoordinator.npcManager.ensureNPCState(npcId);
            npcState.rep = 50; // High enough reputation
            npcState.lastTipDay = currentDay - daysSinceLastTip;

            const result = testGameCoordinator.canGetTip(npcId);

            // Should not be available due to cooldown
            expect(result.available).toBe(false);
            expect(result.reason).toBeTruthy();
            expect(result.reason).toContain('cooldown');

            // Should show correct days remaining
            const expectedDaysRemaining =
              NPC_BENEFITS_CONFIG.TIP_COOLDOWN_DAYS - daysSinceLastTip;
            expect(result.reason).toContain(expectedDaysRemaining.toString());
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
