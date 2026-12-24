import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { npcTips } from '../../src/game/utils/npc-text.js';
import fc from 'fast-check';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: npc-benefits, Property 4: Tip Pool Membership
 * Validates: Requirements 2.4
 */

describe('Tip Pool Membership Property Tests', () => {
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
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const arbNPCId = () => fc.constantFrom(...ALL_NPCS.map((npc) => npc.id));

  const arbDay = () => fc.integer({ min: 0, max: 1000 });

  it('should return tips that are members of the NPCs tips array', () => {
    fc.assert(
      fc.property(arbNPCId(), arbDay(), (npcId, currentDay) => {
        const testGameCoordinator = createRealGame();

        const npcData = ALL_NPCS.find((npc) => npc.id === npcId);

        if (npcTips(npcData.id) && npcTips(npcData.id).length > 0) {
          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = 50;
          npcState.lastTipDay = null;

          const tip = testGameCoordinator.takeTip(npcId);

          expect(tip).not.toBeNull();
          expect(Number.isInteger(tip)).toBe(true);
          expect(npcTips(npcData.id)[tip]).toBeDefined();
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should return null when NPC has no tips array', () => {
    fc.assert(
      fc.property(arbNPCId(), arbDay(), (npcId, currentDay) => {
        const testGameCoordinator = createRealGame();

        const npcData = ALL_NPCS.find((npc) => npc.id === npcId);

        if (!npcTips(npcData.id) || npcTips(npcData.id).length === 0) {
          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = 50;
          npcState.lastTipDay = null;

          const availability = testGameCoordinator.canGetTip(npcId);
          expect(availability.available).toBe(false);
          expect(availability.reason).toContain('no tips available');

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
        const testGameCoordinator = createRealGame();

        const npcData = ALL_NPCS.find((npc) => npc.id === npcId);

        if (npcTips(npcData.id) && npcTips(npcData.id).length === 0) {
          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = 50;
          npcState.lastTipDay = null;

          const availability = testGameCoordinator.canGetTip(npcId);
          expect(availability.available).toBe(false);
          expect(availability.reason).toContain('no tips available');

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
        const testGameCoordinator = createRealGame();

        const npcData = ALL_NPCS.find((npc) => npc.id === npcId);

        if (npcTips(npcData.id) && npcTips(npcData.id).length > 1) {
          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = 50;
          npcState.lastTipDay = null;

          const tip1 = testGameCoordinator.takeTip(npcId);
          expect(tip1).not.toBeNull();
          expect(npcTips(npcData.id)[tip1]).toBeDefined();

          npcState.lastTipDay = null;
          const tip2 = testGameCoordinator.takeTip(npcId);
          expect(tip2).not.toBeNull();
          expect(npcTips(npcData.id)[tip2]).toBeDefined();

          // The tip is seeded by NPC and day, so the same day gives the same tip
          expect(tip2).toBe(tip1);
        }
      }),
      { numRuns: 100 }
    );
  });
});
