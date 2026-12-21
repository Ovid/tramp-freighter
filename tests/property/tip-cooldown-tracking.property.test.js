import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';
import { NPC_BENEFITS_CONFIG } from '../../src/game/constants/npcs.js';
import { createRealGame } from '../test-utils.js';

/**
 * Property-based tests for tip cooldown tracking
 *
 * Feature: npc-benefits, Property 3: Tip Cooldown Tracking
 * Validates: Requirements 2.2, 2.6
 */

describe('Tip Cooldown Tracking Property Tests', () => {
  let game;
  let originalValidateAndGetNPCData;

  // Test-specific NPC data without modifying global state
  const testNPCs = [
    {
      id: 'chen_barnards',
      system: 0,
      personality: { trust: 0.5, greed: 0.5, loyalty: 0.5, morality: 0.5 },
      speechStyle: { greeting: 'casual', vocabulary: 'simple', quirk: 'none' },
      initialRep: 0,
    },
    {
      id: 'cole_sol',
      system: 1,
      personality: { trust: 0.5, greed: 0.5, loyalty: 0.5, morality: 0.5 },
      speechStyle: { greeting: 'casual', vocabulary: 'simple', quirk: 'none' },
      initialRep: 0,
    },
  ];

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

    game = createRealGame();

    // Mock the validation method to use test NPCs
    originalValidateAndGetNPCData = game.npcManager.validateAndGetNPCData;
    game.npcManager.validateAndGetNPCData = (npcId) => {
      // First check test NPCs
      const testNPC = testNPCs.find((npc) => npc.id === npcId);
      if (testNPC) {
        return testNPC;
      }
      // Fall back to original method for other NPCs
      return originalValidateAndGetNPCData.call(game.npcManager, npcId);
    };
  });

  afterEach(() => {
    // Restore original method
    if (originalValidateAndGetNPCData) {
      game.npcManager.validateAndGetNPCData = originalValidateAndGetNPCData;
    }
  });

  // Generator for test NPCs that have tips
  const arbNPCWithTips = () => {
    return fc.constantFrom('chen_barnards', 'cole_sol');
  };

  // Generator for day values
  const arbDay = () => fc.integer({ min: 0, max: 1000 });

  it('should set lastTipDay to current game day after takeTip returns non-null', () => {
    fc.assert(
      fc.property(arbNPCWithTips(), arbDay(), (npcId, currentDay) => {
        // Create a fresh GameCoordinator for this test iteration
        const testGameCoordinator = createRealGame();

        // Mock the validation method for this test instance
        testGameCoordinator.npcManager.validateAndGetNPCData = (npcId) => {
          const testNPC = testNPCs.find((npc) => npc.id === npcId);
          if (testNPC) {
            return testNPC;
          }
          return originalValidateAndGetNPCData.call(
            testGameCoordinator.npcManager,
            npcId
          );
        };

        // Set current day
        testGameCoordinator.updateTime(currentDay);

        // Set up NPC state for successful tip
        const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
        npcState.rep = 50; // High enough reputation (Warm tier)
        npcState.lastTipDay = null; // No previous tip

        // Verify tip is available
        const availability = testGameCoordinator.canGetTip(npcId);
        expect(availability.available).toBe(true);

        // Get tip
        const tip = testGameCoordinator.takeTip(npcId);

        // Verify tip was returned
        expect(tip).not.toBeNull();
        expect(Number.isInteger(tip)).toBe(true);

        // Verify lastTipDay was set to current game day
        const updatedNpcState =
          testGameCoordinator.npcManager.ensureNPCState(npcId);
        expect(updatedNpcState.lastTipDay).toBe(currentDay);
      }),
      { numRuns: 100 }
    );
  });

  it('should prevent subsequent tips until cooldown passes', () => {
    fc.assert(
      fc.property(
        arbNPCWithTips(),
        arbDay(),
        fc.integer({ min: 1, max: NPC_BENEFITS_CONFIG.TIP_COOLDOWN_DAYS - 1 }),
        (npcId, initialDay, daysAdvanced) => {
          // Create a fresh GameCoordinator for this test iteration
          const testGameCoordinator = createRealGame();

          // Mock the validation method for this test instance
          testGameCoordinator.npcManager.validateAndGetNPCData = (npcId) => {
            const testNPC = testNPCs.find((npc) => npc.id === npcId);
            if (testNPC) {
              return testNPC;
            }
            return originalValidateAndGetNPCData.call(
              testGameCoordinator.npcManager,
              npcId
            );
          };

          // Set initial day
          testGameCoordinator.updateTime(initialDay);

          // Set up NPC state for successful tip
          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = 50; // High enough reputation
          npcState.lastTipDay = null; // No previous tip

          // Get first tip
          const firstTip = testGameCoordinator.takeTip(npcId);
          expect(firstTip).not.toBeNull();

          // Advance time but not enough to clear cooldown
          const newDay = initialDay + daysAdvanced;
          testGameCoordinator.updateTime(newDay);

          // Verify tip is not available due to cooldown
          const availability = testGameCoordinator.canGetTip(npcId);
          expect(availability.available).toBe(false);
          expect(availability.reason).toContain('cooldown');

          // Verify takeTip returns null
          const secondTip = testGameCoordinator.takeTip(npcId);
          expect(secondTip).toBeNull();

          // Verify lastTipDay was not updated
          const updatedNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);
          expect(updatedNpcState.lastTipDay).toBe(initialDay);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should allow tips again after cooldown period passes', () => {
    fc.assert(
      fc.property(
        arbNPCWithTips(),
        arbDay(),
        fc.integer({
          min: NPC_BENEFITS_CONFIG.TIP_COOLDOWN_DAYS,
          max: NPC_BENEFITS_CONFIG.TIP_COOLDOWN_DAYS + 100,
        }),
        (npcId, initialDay, daysAdvanced) => {
          // Create a fresh GameCoordinator for this test iteration
          const testGameCoordinator = createRealGame();

          // Mock the validation method for this test instance
          testGameCoordinator.npcManager.validateAndGetNPCData = (npcId) => {
            const testNPC = testNPCs.find((npc) => npc.id === npcId);
            if (testNPC) {
              return testNPC;
            }
            return originalValidateAndGetNPCData.call(
              testGameCoordinator.npcManager,
              npcId
            );
          };

          // Set initial day
          testGameCoordinator.updateTime(initialDay);

          // Set up NPC state for successful tip
          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = 50; // High enough reputation
          npcState.lastTipDay = null; // No previous tip

          // Get first tip
          const firstTip = testGameCoordinator.takeTip(npcId);
          expect(firstTip).not.toBeNull();

          // Advance time enough to clear cooldown
          const newDay = initialDay + daysAdvanced;
          testGameCoordinator.updateTime(newDay);

          // Verify tip is available again
          const availability = testGameCoordinator.canGetTip(npcId);
          expect(availability.available).toBe(true);
          expect(availability.reason).toBeNull();

          // Get second tip
          const secondTip = testGameCoordinator.takeTip(npcId);
          expect(secondTip).not.toBeNull();
          expect(Number.isInteger(secondTip)).toBe(true);

          // Verify lastTipDay was updated to new day
          const updatedNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);
          expect(updatedNpcState.lastTipDay).toBe(newDay);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should track cooldown independently for different NPCs', () => {
    fc.assert(
      fc.property(arbDay(), (currentDay) => {
        // Create a fresh GameCoordinator for this test iteration
        const testGameCoordinator = createRealGame();

        // Mock the validation method for this test instance
        testGameCoordinator.npcManager.validateAndGetNPCData = (npcId) => {
          const testNPC = testNPCs.find((npc) => npc.id === npcId);
          if (testNPC) {
            return testNPC;
          }
          return originalValidateAndGetNPCData.call(
            testGameCoordinator.npcManager,
            npcId
          );
        };

        // Use our test NPCs
        const npcId1 = 'chen_barnards';
        const npcId2 = 'cole_sol';

        // Set current day
        testGameCoordinator.updateTime(currentDay);

        // Set up both NPCs for successful tips
        const npcState1 = testGameCoordinator.npcManager.ensureNPCState(npcId1);
        const npcState2 = testGameCoordinator.npcManager.ensureNPCState(npcId2);
        npcState1.rep = 50;
        npcState2.rep = 50;
        npcState1.lastTipDay = null;
        npcState2.lastTipDay = null;

        // Get tip from first NPC
        const tip1 = testGameCoordinator.takeTip(npcId1);
        expect(tip1).not.toBeNull();

        // Verify first NPC's lastTipDay was updated
        expect(
          testGameCoordinator.npcManager.ensureNPCState(npcId1).lastTipDay
        ).toBe(currentDay);

        // Verify second NPC's lastTipDay was not affected
        expect(
          testGameCoordinator.npcManager.ensureNPCState(npcId2).lastTipDay
        ).toBeNull();

        // Verify second NPC can still provide tip
        const availability2 = testGameCoordinator.canGetTip(npcId2);
        expect(availability2.available).toBe(true);

        const tip2 = testGameCoordinator.takeTip(npcId2);
        expect(tip2).not.toBeNull();

        // Verify both NPCs now have lastTipDay set to current day
        expect(
          testGameCoordinator.npcManager.ensureNPCState(npcId1).lastTipDay
        ).toBe(currentDay);
        expect(
          testGameCoordinator.npcManager.ensureNPCState(npcId2).lastTipDay
        ).toBe(currentDay);

        // Verify both NPCs are now on cooldown
        expect(testGameCoordinator.canGetTip(npcId1).available).toBe(false);
        expect(testGameCoordinator.canGetTip(npcId2).available).toBe(false);
      }),
      { numRuns: 100 }
    );
  });

  it('should return null from takeTip when canGetTip returns false', () => {
    fc.assert(
      fc.property(
        arbNPCWithTips(),
        fc.integer({ min: -100, max: 9 }), // Below Warm tier
        arbDay(),
        (npcId, lowReputation, currentDay) => {
          // Create a fresh GameCoordinator for this test iteration
          const testGameCoordinator = createRealGame();

          // Mock the validation method for this test instance
          testGameCoordinator.npcManager.validateAndGetNPCData = (npcId) => {
            const testNPC = testNPCs.find((npc) => npc.id === npcId);
            if (testNPC) {
              return testNPC;
            }
            return originalValidateAndGetNPCData.call(
              testGameCoordinator.npcManager,
              npcId
            );
          };

          testGameCoordinator.updateTime(currentDay);

          // Set up NPC with low reputation (below Warm tier)
          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = lowReputation;
          npcState.lastTipDay = null;

          // Verify tip is not available
          const availability = testGameCoordinator.canGetTip(npcId);
          expect(availability.available).toBe(false);

          // Verify takeTip returns null
          const tip = testGameCoordinator.takeTip(npcId);
          expect(tip).toBeNull();

          // Verify lastTipDay was not modified
          const updatedNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);
          expect(updatedNpcState.lastTipDay).toBeNull();
        }
      ),
      { numRuns: 100 }
    );
  });
});
