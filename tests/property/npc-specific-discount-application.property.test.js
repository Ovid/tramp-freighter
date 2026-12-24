import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { npcName } from '../../src/game/utils/npc-text.js';
import fc from 'fast-check';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: npc-benefits, Property 12: NPC-Specific Discount Application
 * Validates: Requirements 11.4
 */

describe('NPC-Specific Discount Application Property Tests', () => {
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

  // High enough that a matching service always earns a discount
  const arbHighReputation = () => fc.integer({ min: 60, max: 100 }); // Trusted to Family tier

  it('should only apply discounts from NPCs whose discountService matches the service type', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbServiceType(),
        arbHighReputation(),
        (npcId, serviceType, reputation) => {
          const testGameCoordinator = resetGameState();

          const npcData = ALL_NPCS.find((npc) => npc.id === npcId);
          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);

          npcState.rep = reputation;

          const result = testGameCoordinator.getServiceDiscount(
            npcId,
            serviceType
          );

          if (npcData.discountService === serviceType) {
            expect(result.discount).toBeGreaterThan(0);
            expect(result.npcName).toBe(npcName(npcData.id));
          } else {
            expect(result.discount).toBe(0);
            expect(result.npcName).toBeNull();
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not provide discounts from NPCs with non-matching discountService regardless of reputation', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbServiceType(),
        fc.integer({ min: -100, max: 100 }),
        (npcId, serviceType, reputation) => {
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

  it('should provide correct NPC name only when discount is applied', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbServiceType(),
        fc.integer({ min: -100, max: 100 }),
        (npcId, serviceType, reputation) => {
          const testGameCoordinator = resetGameState();

          const npcData = ALL_NPCS.find((npc) => npc.id === npcId);
          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);

          npcState.rep = reputation;

          const result = testGameCoordinator.getServiceDiscount(
            npcId,
            serviceType
          );

          if (result.discount > 0) {
            expect(result.npcName).toBe(npcName(npcData.id));
            expect(typeof result.npcName).toBe('string');
            expect(result.npcName.length).toBeGreaterThan(0);
          } else {
            expect(result.npcName).toBeNull();
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain service type specificity across all NPCs', () => {
    fc.assert(
      fc.property(arbServiceType(), (serviceType) => {
        const testGameCoordinator = resetGameState();

        const npcsWithMatchingService = [];
        const npcsWithNonMatchingService = [];

        for (const npc of ALL_NPCS) {
          const npcState = testGameCoordinator.npcManager.ensureNPCState(
            npc.id
          );
          npcState.rep = 75; // Trusted tier

          const result = testGameCoordinator.getServiceDiscount(
            npc.id,
            serviceType
          );

          if (npc.discountService === serviceType) {
            npcsWithMatchingService.push({ npc, result });
            expect(result.discount).toBeGreaterThan(0);
            expect(result.npcName).toBe(npcName(npc.id));
          } else {
            npcsWithNonMatchingService.push({ npc, result });
            expect(result.discount).toBe(0);
            expect(result.npcName).toBeNull();
          }
        }

        for (const { npc, result } of npcsWithMatchingService) {
          expect(npc.discountService).toBe(serviceType);
          expect(result.discount).toBeGreaterThan(0);
        }

        for (const { npc, result } of npcsWithNonMatchingService) {
          expect(npc.discountService).not.toBe(serviceType);
          expect(result.discount).toBe(0);
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should handle edge case where NPC has undefined discountService', () => {
    fc.assert(
      fc.property(
        arbServiceType(),
        arbHighReputation(),
        (serviceType, reputation) => {
          const testGameCoordinator = resetGameState();

          const npcsWithoutDiscountService = ALL_NPCS.filter(
            (npc) =>
              npc.discountService === null || npc.discountService === undefined
          );

          for (const npc of npcsWithoutDiscountService) {
            const npcState = testGameCoordinator.npcManager.ensureNPCState(
              npc.id
            );
            npcState.rep = reputation;

            const result = testGameCoordinator.getServiceDiscount(
              npc.id,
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
