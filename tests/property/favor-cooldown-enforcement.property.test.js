import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import {
  NPC_BENEFITS_CONFIG,
  REPUTATION_BOUNDS,
} from '../../src/game/constants/npcs.js';
import { createRealGame, placeAtNPC } from '../test-utils.js';

/**
 * Feature: npc-benefits, Property 6: Favor Cooldown Enforcement
 * Validates: Requirements 3.3, 3.7
 */

describe('Favor Cooldown Enforcement Property Tests', () => {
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

  const arbFavorType = () => fc.constantFrom('loan', 'storage');

  const arbDaysSinceLastFavor = () => fc.integer({ min: 0, max: 60 });

  const arbCurrentDay = () => fc.integer({ min: 1, max: 1000 });

  it('should enforce 30-day cooldown between favors', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbFavorType(),
        arbCurrentDay(),
        arbDaysSinceLastFavor(),
        (npcId, favorType, currentDay, daysSinceLastFavor) => {
          const testGameCoordinator = createRealGame();
          placeAtNPC(testGameCoordinator, npcId);

          testGameCoordinator.state.player.daysElapsed = currentDay;

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);

          // Enough for both a loan and storage
          npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN + 10;

          const lastFavorDay = currentDay - daysSinceLastFavor;
          npcState.lastFavorDay = lastFavorDay;

          const result = testGameCoordinator.canRequestFavor(npcId, favorType);

          const expectedAvailable =
            daysSinceLastFavor >= NPC_BENEFITS_CONFIG.FAVOR_COOLDOWN_DAYS;

          expect(result.available).toBe(expectedAvailable);

          expect(typeof result.available).toBe('boolean');
          expect(
            result.reason === null || typeof result.reason === 'string'
          ).toBe(true);

          if (!expectedAvailable) {
            expect(result.reason).toBeTruthy();
            expect(typeof result.reason).toBe('string');

            if (result.daysRemaining !== undefined) {
              expect(typeof result.daysRemaining).toBe('number');
              expect(result.daysRemaining).toBeGreaterThan(0);
              expect(result.daysRemaining).toBeLessThanOrEqual(
                NPC_BENEFITS_CONFIG.FAVOR_COOLDOWN_DAYS
              );

              const expectedDaysRemaining =
                NPC_BENEFITS_CONFIG.FAVOR_COOLDOWN_DAYS - daysSinceLastFavor;
              expect(result.daysRemaining).toBe(expectedDaysRemaining);
            }
          } else {
            expect(result.reason === null || result.reason === '').toBe(true);
            expect(result.daysRemaining).toBeUndefined();
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return daysRemaining when on cooldown', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbFavorType(),
        arbCurrentDay(),
        fc.integer({ min: 1, max: 29 }), // Within the cooldown
        (npcId, favorType, currentDay, daysSinceLastFavor) => {
          const testGameCoordinator = createRealGame();
          placeAtNPC(testGameCoordinator, npcId);

          testGameCoordinator.state.player.daysElapsed = currentDay;

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN + 10;

          const lastFavorDay = currentDay - daysSinceLastFavor;
          npcState.lastFavorDay = lastFavorDay;

          const result = testGameCoordinator.canRequestFavor(npcId, favorType);

          expect(result.available).toBe(false);
          expect(result.reason).toBeTruthy();

          expect(result.daysRemaining).toBeDefined();
          expect(typeof result.daysRemaining).toBe('number');
          expect(result.daysRemaining).toBeGreaterThan(0);

          const expectedDaysRemaining =
            NPC_BENEFITS_CONFIG.FAVOR_COOLDOWN_DAYS - daysSinceLastFavor;
          expect(result.daysRemaining).toBe(expectedDaysRemaining);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle null lastFavorDay (never used favor before)', () => {
    fc.assert(
      fc.property(arbNPCId(), arbFavorType(), (npcId, favorType) => {
        const testGameCoordinator = createRealGame();
        placeAtNPC(testGameCoordinator, npcId);

        const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
        npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN + 10;

        npcState.lastFavorDay = null;

        const result = testGameCoordinator.canRequestFavor(npcId, favorType);

        expect(result.available).toBe(true);
        expect(result.reason === null || result.reason === '').toBe(true);
        expect(result.daysRemaining).toBeUndefined();
      }),
      { numRuns: 100 }
    );
  });

  it('should handle boundary case at exactly 30 days', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbFavorType(),
        arbCurrentDay(),
        (npcId, favorType, currentDay) => {
          const testGameCoordinator = createRealGame();
          placeAtNPC(testGameCoordinator, npcId);

          testGameCoordinator.state.player.daysElapsed = currentDay;

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN + 10;

          const lastFavorDay =
            currentDay - NPC_BENEFITS_CONFIG.FAVOR_COOLDOWN_DAYS;
          npcState.lastFavorDay = lastFavorDay;

          const result = testGameCoordinator.canRequestFavor(npcId, favorType);

          expect(result.available).toBe(true);
          expect(result.reason === null || result.reason === '').toBe(true);
          expect(result.daysRemaining).toBeUndefined();
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle boundary case at 29 days (still on cooldown)', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbFavorType(),
        arbCurrentDay(),
        (npcId, favorType, currentDay) => {
          const testGameCoordinator = createRealGame();
          placeAtNPC(testGameCoordinator, npcId);

          testGameCoordinator.state.player.daysElapsed = currentDay;

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN + 10;

          const daysSinceLastFavor =
            NPC_BENEFITS_CONFIG.FAVOR_COOLDOWN_DAYS - 1;
          const lastFavorDay = currentDay - daysSinceLastFavor;
          npcState.lastFavorDay = lastFavorDay;

          const result = testGameCoordinator.canRequestFavor(npcId, favorType);

          expect(result.available).toBe(false);
          expect(result.reason).toBeTruthy();
          expect(result.daysRemaining).toBe(1);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle cooldown independently for different favor types', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbCurrentDay(),
        arbDaysSinceLastFavor(),
        (npcId, currentDay, daysSinceLastFavor) => {
          const testGameCoordinator = createRealGame();
          placeAtNPC(testGameCoordinator, npcId);

          testGameCoordinator.state.player.daysElapsed = currentDay;

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN + 10;

          const lastFavorDay = currentDay - daysSinceLastFavor;
          npcState.lastFavorDay = lastFavorDay;

          // The cooldown is shared between favor types
          const loanResult = testGameCoordinator.canRequestFavor(npcId, 'loan');
          const storageResult = testGameCoordinator.canRequestFavor(
            npcId,
            'storage'
          );

          expect(loanResult.available).toBe(storageResult.available);

          if (!loanResult.available) {
            expect(loanResult.daysRemaining).toBe(storageResult.daysRemaining);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
