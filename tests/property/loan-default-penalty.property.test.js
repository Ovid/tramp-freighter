import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import {
  REPUTATION_BOUNDS,
  NPC_BENEFITS_CONFIG,
} from '../../src/game/constants/npcs.js';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: npc-benefits, Property 9: Loan Default Penalty
 * Validates: Requirements 3.16
 */

describe('Loan Default Penalty Property Tests', () => {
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

  // At least 31, so a loan can be 31 days old: one day overdue
  const arbCurrentDay = () => fc.integer({ min: 31, max: 1000 });

  const arbInitialReputation = () =>
    fc.integer({
      min: REPUTATION_BOUNDS.MIN,
      max: REPUTATION_BOUNDS.MAX,
    });

  const getTierBoundaries = () => {
    return {
      HOSTILE_MIN: REPUTATION_BOUNDS.MIN,
      COLD_MIN: REPUTATION_BOUNDS.COLD_MIN,
      NEUTRAL_MIN: REPUTATION_BOUNDS.NEUTRAL_MIN,
      WARM_MIN: REPUTATION_BOUNDS.WARM_MIN,
      FRIENDLY_MIN: REPUTATION_BOUNDS.FRIENDLY_MIN,
      TRUSTED_MIN: REPUTATION_BOUNDS.TRUSTED_MIN,
      FAMILY_MIN: REPUTATION_BOUNDS.FAMILY_MIN,
      MAX: REPUTATION_BOUNDS.MAX,
    };
  };

  const getCurrentTier = (reputation) => {
    const bounds = getTierBoundaries();
    if (reputation >= bounds.FAMILY_MIN) return 'family';
    if (reputation >= bounds.TRUSTED_MIN) return 'trusted';
    if (reputation >= bounds.FRIENDLY_MIN) return 'friendly';
    if (reputation >= bounds.WARM_MIN) return 'warm';
    if (reputation >= bounds.NEUTRAL_MIN) return 'neutral';
    if (reputation >= bounds.COLD_MIN) return 'cold';
    return 'hostile';
  };

  const getExpectedReputationAfterTierReduction = (initialReputation) => {
    const bounds = getTierBoundaries();
    const currentTier = getCurrentTier(initialReputation);

    // Each case lands on the top of the next tier down
    switch (currentTier) {
      case 'family':
        return (
          bounds.TRUSTED_MIN + (bounds.FAMILY_MIN - bounds.TRUSTED_MIN - 1)
        );
      case 'trusted':
        return (
          bounds.FRIENDLY_MIN + (bounds.TRUSTED_MIN - bounds.FRIENDLY_MIN - 1)
        );
      case 'friendly':
        return bounds.WARM_MIN + (bounds.FRIENDLY_MIN - bounds.WARM_MIN - 1);
      case 'warm':
        return bounds.NEUTRAL_MIN + (bounds.WARM_MIN - bounds.NEUTRAL_MIN - 1);
      case 'neutral':
        return bounds.COLD_MIN + (bounds.NEUTRAL_MIN - bounds.COLD_MIN - 1);
      case 'cold':
        return bounds.HOSTILE_MIN + (bounds.COLD_MIN - bounds.HOSTILE_MIN - 1);
      case 'hostile':
        // Hostile has no lower tier, so a flat penalty applies, down to the
        // minimum
        return Math.max(
          initialReputation -
            NPC_BENEFITS_CONFIG.LOAN_DEFAULT_TIER_PENALTY * 20,
          bounds.HOSTILE_MIN
        );
      default:
        return initialReputation;
    }
  };

  it('should reduce NPC reputation by one tier when loan is overdue by more than 30 days', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbCurrentDay(),
        arbInitialReputation(),
        (npcId, currentDay, initialReputation) => {
          const testGameCoordinator = createRealGame();

          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = initialReputation;
          npcState.loanAmount = NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT;
          npcState.loanDay = currentDay - 31;

          const initialNpcReputation = npcState.rep;

          testGameCoordinator.checkLoanDefaults();

          const updatedNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);
          const expectedReputation =
            getExpectedReputationAfterTierReduction(initialReputation);

          // At the minimum already, reputation has nowhere to fall
          if (expectedReputation < initialNpcReputation) {
            expect(updatedNpcState.rep).toBeLessThan(initialNpcReputation);
          }
          expect(updatedNpcState.rep).toBe(expectedReputation);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should clear loan record when loan defaults', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbCurrentDay(),
        arbInitialReputation(),
        (npcId, currentDay, initialReputation) => {
          const testGameCoordinator = createRealGame();

          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = initialReputation;
          npcState.loanAmount = NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT;
          npcState.loanDay = currentDay - 31;

          expect(npcState.loanAmount).toBe(
            NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
          );
          expect(npcState.loanDay).toBe(currentDay - 31);

          testGameCoordinator.checkLoanDefaults();

          const updatedNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);
          expect(updatedNpcState.loanAmount).toBe(null);
          expect(updatedNpcState.loanDay).toBe(null);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should apply both default effects atomically (reputation reduction and loan clearing)', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbCurrentDay(),
        arbInitialReputation(),
        (npcId, currentDay, initialReputation) => {
          const testGameCoordinator = createRealGame();

          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = initialReputation;
          npcState.loanAmount = NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT;
          const loanDay = currentDay - 31;
          npcState.loanDay = loanDay;

          const initialNpcReputation = npcState.rep;

          testGameCoordinator.checkLoanDefaults();

          const updatedNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);
          const expectedReputation =
            getExpectedReputationAfterTierReduction(initialReputation);

          if (expectedReputation < initialNpcReputation) {
            expect(updatedNpcState.rep).toBeLessThan(initialNpcReputation);
          }
          expect(updatedNpcState.rep).toBe(expectedReputation);

          expect(updatedNpcState.loanAmount).toBe(null);
          expect(updatedNpcState.loanDay).toBe(null);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not affect NPCs with loans that are not yet overdue', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbCurrentDay(),
        arbInitialReputation(),
        (npcId, currentDay, initialReputation) => {
          const testGameCoordinator = createRealGame();

          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = initialReputation;
          npcState.loanAmount = NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT;
          // The last day before the loan is overdue
          const loanDay = Math.max(0, currentDay - 30);
          npcState.loanDay = loanDay;

          const initialNpcReputation = npcState.rep;

          testGameCoordinator.checkLoanDefaults();

          const updatedNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);

          expect(updatedNpcState.rep).toBe(initialNpcReputation);

          expect(updatedNpcState.loanAmount).toBe(
            NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
          );
          expect(updatedNpcState.loanDay).toBe(loanDay);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not affect NPCs with no outstanding loans', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbCurrentDay(),
        arbInitialReputation(),
        (npcId, currentDay, initialReputation) => {
          const testGameCoordinator = createRealGame();

          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = initialReputation;
          npcState.loanAmount = null;
          npcState.loanDay = null;

          const initialNpcReputation = npcState.rep;

          testGameCoordinator.checkLoanDefaults();

          const updatedNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);

          expect(updatedNpcState.rep).toBe(initialNpcReputation);

          expect(updatedNpcState.loanAmount).toBe(null);
          expect(updatedNpcState.loanDay).toBe(null);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle multiple NPCs with overdue loans correctly', () => {
    fc.assert(
      fc.property(
        fc.array(arbNPCId(), { minLength: 2, maxLength: 5 }),
        arbCurrentDay(),
        (npcIds, currentDay) => {
          const testGameCoordinator = createRealGame();

          testGameCoordinator.updateTime(currentDay);

          const uniqueNpcIds = [...new Set(npcIds)];

          if (uniqueNpcIds.length < 2) {
            return true;
          }

          const initialStates = [];
          for (const npcId of uniqueNpcIds) {
            const npcState =
              testGameCoordinator.npcManager.ensureNPCState(npcId);
            const initialReputation = fc.sample(arbInitialReputation(), 1)[0];
            npcState.rep = initialReputation;
            npcState.loanAmount = NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT;
            npcState.loanDay = currentDay - 31;

            initialStates.push({
              npcId,
              initialReputation,
              expectedReputation:
                getExpectedReputationAfterTierReduction(initialReputation),
            });
          }

          testGameCoordinator.checkLoanDefaults();

          for (const {
            npcId,
            initialReputation,
            expectedReputation,
          } of initialStates) {
            const updatedNpcState =
              testGameCoordinator.npcManager.ensureNPCState(npcId);

            if (expectedReputation < initialReputation) {
              expect(updatedNpcState.rep).toBeLessThan(initialReputation);
            }
            expect(updatedNpcState.rep).toBe(expectedReputation);

            expect(updatedNpcState.loanAmount).toBe(null);
            expect(updatedNpcState.loanDay).toBe(null);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should respect reputation bounds when reducing reputation', () => {
    fc.assert(
      fc.property(arbNPCId(), arbCurrentDay(), (npcId, currentDay) => {
        const testGameCoordinator = createRealGame();

        testGameCoordinator.updateTime(currentDay);

        const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
        npcState.rep = REPUTATION_BOUNDS.MIN;
        npcState.loanAmount = NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT;
        npcState.loanDay = currentDay - 31;

        testGameCoordinator.checkLoanDefaults();

        const updatedNpcState =
          testGameCoordinator.npcManager.ensureNPCState(npcId);
        expect(updatedNpcState.rep).toBeGreaterThanOrEqual(
          REPUTATION_BOUNDS.MIN
        );
        expect(updatedNpcState.rep).toBeLessThanOrEqual(REPUTATION_BOUNDS.MAX);

        expect(updatedNpcState.loanAmount).toBe(null);
        expect(updatedNpcState.loanDay).toBe(null);
      }),
      { numRuns: 100 }
    );
  });
});
