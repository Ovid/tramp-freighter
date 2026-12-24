import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';
import { NPC_BENEFITS_CONFIG } from '../../src/game/constants/npcs.js';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: npc-benefits, Property 3: Tip Cooldown Tracking
 * Validates: Requirements 2.2, 2.6
 */

describe('Tip Cooldown Tracking Property Tests', () => {
  let game;
  let originalValidateAndGetNPCData;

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

    originalValidateAndGetNPCData = game.npcManager.validateAndGetNPCData;
    game.npcManager.validateAndGetNPCData = (npcId) => {
      const testNPC = testNPCs.find((npc) => npc.id === npcId);
      if (testNPC) {
        return testNPC;
      }
      return originalValidateAndGetNPCData.call(game.npcManager, npcId);
    };
  });

  afterEach(() => {
    if (originalValidateAndGetNPCData) {
      game.npcManager.validateAndGetNPCData = originalValidateAndGetNPCData;
    }
  });

  const arbNPCWithTips = () => {
    return fc.constantFrom('chen_barnards', 'cole_sol');
  };

  const arbDay = () => fc.integer({ min: 0, max: 1000 });

  it('should set lastTipDay to current game day after takeTip returns non-null', () => {
    fc.assert(
      fc.property(arbNPCWithTips(), arbDay(), (npcId, currentDay) => {
        const testGameCoordinator = createRealGame();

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

        const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
        npcState.rep = 50;
        npcState.lastTipDay = null;

        const availability = testGameCoordinator.canGetTip(npcId);
        expect(availability.available).toBe(true);

        const tip = testGameCoordinator.takeTip(npcId);

        expect(tip).not.toBeNull();
        expect(Number.isInteger(tip)).toBe(true);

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
          const testGameCoordinator = createRealGame();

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

          testGameCoordinator.updateTime(initialDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = 50;
          npcState.lastTipDay = null;

          const firstTip = testGameCoordinator.takeTip(npcId);
          expect(firstTip).not.toBeNull();

          const newDay = initialDay + daysAdvanced;
          testGameCoordinator.updateTime(newDay);

          const availability = testGameCoordinator.canGetTip(npcId);
          expect(availability.available).toBe(false);
          expect(availability.reason).toContain('cooldown');

          const secondTip = testGameCoordinator.takeTip(npcId);
          expect(secondTip).toBeNull();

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
          const testGameCoordinator = createRealGame();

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

          testGameCoordinator.updateTime(initialDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = 50;
          npcState.lastTipDay = null;

          const firstTip = testGameCoordinator.takeTip(npcId);
          expect(firstTip).not.toBeNull();

          const newDay = initialDay + daysAdvanced;
          testGameCoordinator.updateTime(newDay);

          const availability = testGameCoordinator.canGetTip(npcId);
          expect(availability.available).toBe(true);
          expect(availability.reason).toBeNull();

          const secondTip = testGameCoordinator.takeTip(npcId);
          expect(secondTip).not.toBeNull();
          expect(Number.isInteger(secondTip)).toBe(true);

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
        const testGameCoordinator = createRealGame();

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

        const npcId1 = 'chen_barnards';
        const npcId2 = 'cole_sol';

        testGameCoordinator.updateTime(currentDay);

        const npcState1 = testGameCoordinator.npcManager.ensureNPCState(npcId1);
        const npcState2 = testGameCoordinator.npcManager.ensureNPCState(npcId2);
        npcState1.rep = 50;
        npcState2.rep = 50;
        npcState1.lastTipDay = null;
        npcState2.lastTipDay = null;

        const tip1 = testGameCoordinator.takeTip(npcId1);
        expect(tip1).not.toBeNull();

        expect(
          testGameCoordinator.npcManager.ensureNPCState(npcId1).lastTipDay
        ).toBe(currentDay);

        expect(
          testGameCoordinator.npcManager.ensureNPCState(npcId2).lastTipDay
        ).toBeNull();

        const availability2 = testGameCoordinator.canGetTip(npcId2);
        expect(availability2.available).toBe(true);

        const tip2 = testGameCoordinator.takeTip(npcId2);
        expect(tip2).not.toBeNull();

        expect(
          testGameCoordinator.npcManager.ensureNPCState(npcId1).lastTipDay
        ).toBe(currentDay);
        expect(
          testGameCoordinator.npcManager.ensureNPCState(npcId2).lastTipDay
        ).toBe(currentDay);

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
          const testGameCoordinator = createRealGame();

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

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = lowReputation;
          npcState.lastTipDay = null;

          const availability = testGameCoordinator.canGetTip(npcId);
          expect(availability.available).toBe(false);

          const tip = testGameCoordinator.takeTip(npcId);
          expect(tip).toBeNull();

          const updatedNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);
          expect(updatedNpcState.lastTipDay).toBeNull();
        }
      ),
      { numRuns: 100 }
    );
  });
});
