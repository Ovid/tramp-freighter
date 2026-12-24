import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { npcTips } from '../../src/game/utils/npc-text.js';
import fc from 'fast-check';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { NPC_BENEFITS_CONFIG } from '../../src/game/constants/npcs.js';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: npc-benefits, Property 2: Tip Availability Rules
 * Validates: Requirements 2.1, 2.3, 2.5, 2.6
 */

describe('Tip Availability Rules Property Tests', () => {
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

  const arbReputation = () => fc.integer({ min: -100, max: 100 });

  const arbDay = () => fc.integer({ min: 0, max: 1000 });

  it('should return available=true only when all conditions are met', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbReputation(),
        arbDay(),
        (npcId, reputation, currentDay) => {
          const testGameCoordinator = createRealGame();
          testGameCoordinator.updateTime(currentDay);

          const npcData = ALL_NPCS.find((npc) => npc.id === npcId);
          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);

          npcState.rep = reputation;

          npcState.lastTipDay = null;

          const result1 = testGameCoordinator.canGetTip(npcId);

          const hasWarmRep = reputation >= 10;
          const hasTips = !!(
            npcTips(npcData.id) && npcTips(npcData.id).length > 0
          );
          const expectedAvailable1 = hasWarmRep && hasTips;

          expect(result1.available).toBe(expectedAvailable1);

          if (!expectedAvailable1) {
            expect(result1.reason).toBeTruthy();
            expect(typeof result1.reason).toBe('string');
            if (!hasWarmRep) {
              expect(result1.reason).toContain('Warm relationship');
            } else if (!hasTips) {
              expect(result1.reason).toContain('no tips available');
            }
          } else {
            expect(result1.reason).toBeNull();
          }

          if (
            currentDay >= NPC_BENEFITS_CONFIG.TIP_COOLDOWN_DAYS &&
            hasWarmRep &&
            hasTips
          ) {
            const recentTipDay =
              currentDay - NPC_BENEFITS_CONFIG.TIP_COOLDOWN_DAYS + 1;
            npcState.lastTipDay = recentTipDay;

            const result2 = testGameCoordinator.canGetTip(npcId);

            expect(result2.available).toBe(false);
            expect(result2.reason).toBeTruthy();
            expect(result2.reason).toContain('cooldown');
          }

          if (
            currentDay >= NPC_BENEFITS_CONFIG.TIP_COOLDOWN_DAYS &&
            hasWarmRep &&
            hasTips
          ) {
            const oldTipDay =
              currentDay - NPC_BENEFITS_CONFIG.TIP_COOLDOWN_DAYS;
            npcState.lastTipDay = oldTipDay;

            const result3 = testGameCoordinator.canGetTip(npcId);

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
          const testGameCoordinator = createRealGame();
          const npcData = ALL_NPCS.find((npc) => npc.id === npcId);

          // An NPC without tips is refused for another reason
          if (npcTips(npcData.id) && npcTips(npcData.id).length > 0) {
            const npcState =
              testGameCoordinator.npcManager.ensureNPCState(npcId);
            npcState.rep = lowReputation;
            npcState.lastTipDay = null;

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
          const testGameCoordinator = createRealGame();
          const npcData = ALL_NPCS.find((npc) => npc.id === npcId);

          if (!npcTips(npcData.id) || npcTips(npcData.id).length === 0) {
            const npcState =
              testGameCoordinator.npcManager.ensureNPCState(npcId);
            npcState.rep = highReputation;
            npcState.lastTipDay = null;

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
          const testGameCoordinator = createRealGame();
          const npcData = ALL_NPCS.find((npc) => npc.id === npcId);

          if (npcTips(npcData.id) && npcTips(npcData.id).length > 0) {
            testGameCoordinator.updateTime(currentDay);

            const npcState =
              testGameCoordinator.npcManager.ensureNPCState(npcId);
            npcState.rep = 50;
            npcState.lastTipDay = currentDay - daysSinceLastTip;

            const result = testGameCoordinator.canGetTip(npcId);

            expect(result.available).toBe(false);
            expect(result.reason).toBeTruthy();
            expect(result.reason).toContain('cooldown');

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
