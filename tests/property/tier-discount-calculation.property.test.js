import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { npcName } from '../../src/game/utils/npc-text.js';
import fc from 'fast-check';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { NPC_BENEFITS_CONFIG } from '../../src/game/constants/npcs.js';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: npc-benefits, Property 1: Tier Discount Calculation
 * Validates: Requirements 1.4, 1.5, 1.6, 1.7, 11.3
 */

describe('Tier Discount Calculation Property Tests', () => {
  let game;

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
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const resetGameState = () => {
    game.initNewGame();
    return game;
  };

  const arbNPCId = () => fc.constantFrom(...ALL_NPCS.map((npc) => npc.id));

  const arbReputation = () => fc.integer({ min: -100, max: 100 });

  const arbServiceType = () =>
    fc.constantFrom(
      'repair',
      'refuel',
      'intel',
      'docking',
      'trade',
      'debt',
      'medical'
    );

  it('should return correct discount percentage based on reputation tier', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbReputation(),
        arbServiceType(),
        (npcId, reputation, serviceType) => {
          const testGameCoordinator = resetGameState();

          const npcData = ALL_NPCS.find((npc) => npc.id === npcId);
          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);

          npcState.rep = reputation;

          const result = testGameCoordinator.getServiceDiscount(
            npcId,
            serviceType
          );

          let expectedDiscount = 0;
          let expectedNpcName = null;

          if (npcData.discountService === serviceType) {
            const repTier = testGameCoordinator.getRepTier(reputation);
            const tierName = repTier.id;

            expectedDiscount =
              NPC_BENEFITS_CONFIG.TIER_DISCOUNTS[tierName] || 0;
            expectedNpcName = expectedDiscount > 0 ? npcName(npcData.id) : null;
          }

          expect(result.discount).toBe(expectedDiscount);
          expect(result.npcName).toBe(expectedNpcName);

          expect(result.discount).toBeGreaterThanOrEqual(0);
          expect(result.discount).toBeLessThanOrEqual(0.2);

          expect(typeof result.discount).toBe('number');
          expect(
            result.npcName === null || typeof result.npcName === 'string'
          ).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return zero discount when NPC discountService does not match serviceType', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbReputation(),
        arbServiceType(),
        (npcId, reputation, serviceType) => {
          const testGameCoordinator = resetGameState();

          const npcData = ALL_NPCS.find((npc) => npc.id === npcId);
          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);

          npcState.rep = reputation;

          if (npcData.discountService !== serviceType) {
            const result = testGameCoordinator.getServiceDiscount(
              npcId,
              serviceType
            );

            expect(result.discount).toBe(0);
            expect(result.npcName).toBeNull();
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return correct tier-based discounts for matching service types', () => {
    fc.assert(
      fc.property(arbNPCId(), (npcId) => {
        const testGameCoordinator = resetGameState();

        const npcData = ALL_NPCS.find((npc) => npc.id === npcId);
        const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);

        if (npcData.discountService) {
          const tierTests = [
            { tier: 'hostile', rep: -75, expectedDiscount: 0 },
            { tier: 'cold', rep: -25, expectedDiscount: 0 },
            { tier: 'neutral', rep: 0, expectedDiscount: 0 },
            { tier: 'warm', rep: 20, expectedDiscount: 0.05 },
            { tier: 'friendly', rep: 45, expectedDiscount: 0.1 },
            { tier: 'trusted', rep: 75, expectedDiscount: 0.15 },
            { tier: 'family', rep: 95, expectedDiscount: 0.2 },
          ];

          for (const test of tierTests) {
            npcState.rep = test.rep;

            const result = testGameCoordinator.getServiceDiscount(
              npcId,
              npcData.discountService
            );

            expect(result.discount).toBe(test.expectedDiscount);

            if (test.expectedDiscount > 0) {
              expect(result.npcName).toBe(npcName(npcData.id));
            } else {
              expect(result.npcName).toBeNull();
            }
          }
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should handle NPCs with null discountService', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbReputation(),
        arbServiceType(),
        (npcId, reputation, serviceType) => {
          const testGameCoordinator = resetGameState();

          const npcData = ALL_NPCS.find((npc) => npc.id === npcId);
          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);

          npcState.rep = reputation;

          if (
            npcData.discountService === null ||
            npcData.discountService === undefined
          ) {
            const result = testGameCoordinator.getServiceDiscount(
              npcId,
              serviceType
            );

            expect(result.discount).toBe(0);
            expect(result.npcName).toBeNull();
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
