import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { REPUTATION_BOUNDS } from '../../src/game/constants/npcs.js';
import { createRealGame, placeAtNPC } from '../test-utils.js';

/**
 * Feature: npc-benefits, Property 5: Favor Tier Requirements
 * Validates: Requirements 3.1, 3.2, 3.9, 3.10
 */

describe('Favor Tier Requirements Property Tests', () => {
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

  const arbFavorType = () => fc.constantFrom('loan', 'storage');

  it('should require Trusted tier (rep >= 60) for loan requests', () => {
    fc.assert(
      fc.property(arbNPCId(), arbReputation(), (npcId, reputation) => {
        const testGameCoordinator = createRealGame();
        placeAtNPC(testGameCoordinator, npcId);

        const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
        npcState.rep = reputation;

        const result = testGameCoordinator.canRequestFavor(npcId, 'loan');

        const expectedAvailable = reputation >= REPUTATION_BOUNDS.TRUSTED_MIN;

        expect(result.available).toBe(expectedAvailable);

        if (!expectedAvailable) {
          expect(result.reason).toBeTruthy();
          expect(typeof result.reason).toBe('string');
          expect(result.reason).toContain('Trusted relationship');
        } else {
          expect(result.reason === null || result.reason === '').toBe(true);
        }

        expect(typeof result.available).toBe('boolean');
        expect(
          result.reason === null || typeof result.reason === 'string'
        ).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('should require Friendly tier (rep >= 30) for storage requests', () => {
    fc.assert(
      fc.property(arbNPCId(), arbReputation(), (npcId, reputation) => {
        const testGameCoordinator = createRealGame();
        placeAtNPC(testGameCoordinator, npcId);

        const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
        npcState.rep = reputation;

        const result = testGameCoordinator.canRequestFavor(npcId, 'storage');

        const expectedAvailable = reputation >= REPUTATION_BOUNDS.FRIENDLY_MIN;

        expect(result.available).toBe(expectedAvailable);

        if (!expectedAvailable) {
          expect(result.reason).toBeTruthy();
          expect(typeof result.reason).toBe('string');
          expect(result.reason).toContain('Friendly relationship');
        } else {
          expect(result.reason === null || result.reason === '').toBe(true);
        }

        expect(typeof result.available).toBe('boolean');
        expect(
          result.reason === null || typeof result.reason === 'string'
        ).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('should return unavailable with reason when tier is too low', () => {
    fc.assert(
      fc.property(arbNPCId(), arbFavorType(), (npcId, favorType) => {
        const testGameCoordinator = createRealGame();
        placeAtNPC(testGameCoordinator, npcId);

        const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);

        const requiredRep =
          favorType === 'loan'
            ? REPUTATION_BOUNDS.TRUSTED_MIN
            : REPUTATION_BOUNDS.FRIENDLY_MIN;

        const lowReputation = requiredRep - 1;
        npcState.rep = lowReputation;

        const result = testGameCoordinator.canRequestFavor(npcId, favorType);

        expect(result.available).toBe(false);
        expect(result.reason).toBeTruthy();
        expect(typeof result.reason).toBe('string');

        if (favorType === 'loan') {
          expect(result.reason).toContain('Trusted relationship');
        } else {
          expect(result.reason).toContain('Friendly relationship');
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should handle boundary reputation values correctly', () => {
    fc.assert(
      fc.property(arbNPCId(), (npcId) => {
        const testGameCoordinator = createRealGame();
        placeAtNPC(testGameCoordinator, npcId);

        const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);

        const loanBoundaryTests = [
          { rep: REPUTATION_BOUNDS.TRUSTED_MIN - 1, expectedAvailable: false },
          { rep: REPUTATION_BOUNDS.TRUSTED_MIN, expectedAvailable: true },
          { rep: REPUTATION_BOUNDS.TRUSTED_MAX, expectedAvailable: true },
          { rep: REPUTATION_BOUNDS.FAMILY_MIN, expectedAvailable: true },
        ];

        for (const test of loanBoundaryTests) {
          npcState.rep = test.rep;
          const result = testGameCoordinator.canRequestFavor(npcId, 'loan');
          expect(result.available).toBe(test.expectedAvailable);
        }

        const storageBoundaryTests = [
          { rep: REPUTATION_BOUNDS.FRIENDLY_MIN - 1, expectedAvailable: false },
          { rep: REPUTATION_BOUNDS.FRIENDLY_MIN, expectedAvailable: true },
          { rep: REPUTATION_BOUNDS.FRIENDLY_MAX, expectedAvailable: true },
          { rep: REPUTATION_BOUNDS.TRUSTED_MIN, expectedAvailable: true },
          { rep: REPUTATION_BOUNDS.FAMILY_MIN, expectedAvailable: true },
        ];

        for (const test of storageBoundaryTests) {
          npcState.rep = test.rep;
          const result = testGameCoordinator.canRequestFavor(npcId, 'storage');
          expect(result.available).toBe(test.expectedAvailable);
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should handle invalid favor types gracefully', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbReputation(),
        fc
          .string({ minLength: 1, maxLength: 20 })
          .filter((s) => s !== 'loan' && s !== 'storage'),
        (npcId, reputation, invalidFavorType) => {
          const testGameCoordinator = createRealGame();
          placeAtNPC(testGameCoordinator, npcId);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = reputation;

          expect(() => {
            const result = testGameCoordinator.canRequestFavor(
              npcId,
              invalidFavorType
            );
            expect(result.available).toBe(false);
            expect(result.reason).toBeTruthy();
          }).not.toThrow();
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle unknown NPC IDs gracefully', () => {
    fc.assert(
      fc.property(
        fc
          .string({ minLength: 1, maxLength: 50 })
          .filter((id) => !ALL_NPCS.some((npc) => npc.id === id)),
        arbFavorType(),
        (unknownNpcId, favorType) => {
          const testGameCoordinator = createRealGame();

          expect(() => {
            testGameCoordinator.canRequestFavor(unknownNpcId, favorType);
          }).toThrow('Unknown NPC ID');
        }
      ),
      { numRuns: 100 }
    );
  });
});
