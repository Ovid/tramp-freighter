import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { npcTips } from '../../src/game/utils/npc-text.js';
import fc from 'fast-check';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { createRealGame } from '../test-utils.js';

/**
 * Property-based tests for tip pool membership
 *
 * Feature: npc-benefits, Property 4: Tip Pool Membership
 * Validates: Requirements 2.4
 */

describe('Tip Pool Membership Property Tests', () => {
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

  // Generator for valid NPC IDs
  const arbNPCId = () => fc.constantFrom(...ALL_NPCS.map((npc) => npc.id));

  // Generator for day values
  const arbDay = () => fc.integer({ min: 0, max: 1000 });

  it('should return tips that are members of the NPCs tips array', () => {
    fc.assert(
      fc.property(arbNPCId(), arbDay(), (npcId, currentDay) => {
        // Create a fresh GameCoordinator for this test iteration
        const testGameCoordinator = createRealGame();

        // Get NPC data
        const npcData = ALL_NPCS.find((npc) => npc.id === npcId);

        // Only test NPCs that have tips
        if (npcTips(npcData.id) && npcTips(npcData.id).length > 0) {
          testGameCoordinator.updateTime(currentDay);

          // Set up NPC state for successful tip
          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = 50; // High enough reputation (Warm tier)
          npcState.lastTipDay = null; // No previous tip

          // Get tip
          const tip = testGameCoordinator.takeTip(npcId);

          // Verify tip was returned and is from the correct pool
          expect(tip).toBeTruthy();
          expect(typeof tip).toBe('string');
          expect(tip.length).toBeGreaterThan(0);
          expect(npcTips(npcData.id)).toContain(tip);
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should return null when NPC has no tips array', () => {
    fc.assert(
      fc.property(arbNPCId(), arbDay(), (npcId, currentDay) => {
        // Create a fresh GameCoordinator for this test iteration
        const testGameCoordinator = createRealGame();

        // Get NPC data
        const npcData = ALL_NPCS.find((npc) => npc.id === npcId);

        // Only test NPCs that don't have tips
        if (!npcTips(npcData.id) || npcTips(npcData.id).length === 0) {
          testGameCoordinator.updateTime(currentDay);

          // Set up NPC state with high reputation (other conditions met)
          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = 50; // High enough reputation
          npcState.lastTipDay = null; // No cooldown

          // Verify canGetTip returns false due to no tips
          const availability = testGameCoordinator.canGetTip(npcId);
          expect(availability.available).toBe(false);
          expect(availability.reason).toContain('no tips available');

          // Verify takeTip returns null
          const tip = testGameCoordinator.takeTip(npcId);
          expect(tip).toBeNull();
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should return null when NPC has empty tips array', () => {
    fc.assert(
      fc.property(arbNPCId(), arbDay(), (npcId, currentDay) => {
        // Create a fresh GameCoordinator for this test iteration
        const testGameCoordinator = createRealGame();

        // Get NPC data
        const npcData = ALL_NPCS.find((npc) => npc.id === npcId);

        // Only test NPCs that have empty tips array
        if (npcTips(npcData.id) && npcTips(npcData.id).length === 0) {
          testGameCoordinator.updateTime(currentDay);

          // Set up NPC state with high reputation (other conditions met)
          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = 50; // High enough reputation
          npcState.lastTipDay = null; // No cooldown

          // Verify canGetTip returns false due to empty tips
          const availability = testGameCoordinator.canGetTip(npcId);
          expect(availability.available).toBe(false);
          expect(availability.reason).toContain('no tips available');

          // Verify takeTip returns null
          const tip = testGameCoordinator.takeTip(npcId);
          expect(tip).toBeNull();
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should give the same tip for the same NPC on the same day', () => {
    fc.assert(
      fc.property(arbNPCId(), arbDay(), (npcId, currentDay) => {
        // Create a fresh GameCoordinator for this test iteration
        const testGameCoordinator = createRealGame();

        // Get NPC data
        const npcData = ALL_NPCS.find((npc) => npc.id === npcId);

        // Only test NPCs that have multiple tips (to test selection logic)
        if (npcTips(npcData.id) && npcTips(npcData.id).length > 1) {
          testGameCoordinator.updateTime(currentDay);

          // Set up NPC state for successful tips
          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = 50; // High enough reputation
          npcState.lastTipDay = null; // No previous tip

          const tip1 = testGameCoordinator.takeTip(npcId);
          expect(tip1).toBeTruthy();
          expect(npcTips(npcData.id)).toContain(tip1);

          // Reset cooldown and get another tip on the same day
          npcState.lastTipDay = null;
          const tip2 = testGameCoordinator.takeTip(npcId);
          expect(tip2).toBeTruthy();
          expect(npcTips(npcData.id)).toContain(tip2);

          // The tip is seeded by NPC and day, so the same day gives the same tip
          expect(tip2).toBe(tip1);
        }
      }),
      { numRuns: 100 }
    );
  });
});
