import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import {
  REPUTATION_BOUNDS,
  NPC_BENEFITS_CONFIG,
} from '../../src/game/constants/npcs.js';
import { createRealGame, placeAtNPC } from '../test-utils.js';

/**
 * Feature: npc-benefits, Property 7: Loan Grant Effects
 * Validates: Requirements 3.5
 */

describe('Loan Grant Effects Property Tests', () => {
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

  const arbInitialCredits = () => fc.integer({ min: 0, max: 10000 });

  const arbTrustedReputation = () =>
    fc.integer({
      min: REPUTATION_BOUNDS.TRUSTED_MIN,
      max: REPUTATION_BOUNDS.MAX,
    });

  const arbCurrentDay = () => fc.integer({ min: 0, max: 1000 });

  it('should increase player credits by exactly 500 when loan is granted', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbInitialCredits(),
        arbTrustedReputation(),
        arbCurrentDay(),
        (npcId, initialCredits, reputation, currentDay) => {
          const testGameCoordinator = createRealGame();
          placeAtNPC(testGameCoordinator, npcId);

          testGameCoordinator.updateCredits(initialCredits);
          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = reputation;

          npcState.loanAmount = null;
          npcState.loanDay = null;
          npcState.lastFavorDay = null;

          const initialPlayerCredits =
            testGameCoordinator.getState().player.credits;

          const result = testGameCoordinator.requestLoan(npcId);

          expect(result.success).toBe(true);

          const finalPlayerCredits =
            testGameCoordinator.getState().player.credits;
          const creditIncrease = finalPlayerCredits - initialPlayerCredits;
          expect(creditIncrease).toBe(
            NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
          );
          expect(finalPlayerCredits).toBe(
            initialCredits + NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should set loanAmount and loanDay when loan is granted', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbInitialCredits(),
        arbTrustedReputation(),
        arbCurrentDay(),
        (npcId, initialCredits, reputation, currentDay) => {
          const testGameCoordinator = createRealGame();
          placeAtNPC(testGameCoordinator, npcId);

          testGameCoordinator.updateCredits(initialCredits);
          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = reputation;

          npcState.loanAmount = null;
          npcState.loanDay = null;
          npcState.lastFavorDay = null;

          const result = testGameCoordinator.requestLoan(npcId);

          expect(result.success).toBe(true);

          const updatedNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);
          expect(updatedNpcState.loanAmount).toBe(
            NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
          );
          expect(updatedNpcState.loanDay).toBe(currentDay);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should increase NPC reputation by 5 points when loan is granted', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbInitialCredits(),
        arbTrustedReputation(),
        arbCurrentDay(),
        (npcId, initialCredits, reputation, currentDay) => {
          const testGameCoordinator = createRealGame();
          placeAtNPC(testGameCoordinator, npcId);

          testGameCoordinator.updateCredits(initialCredits);
          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = reputation;

          npcState.loanAmount = null;
          npcState.loanDay = null;
          npcState.lastFavorDay = null;

          const initialReputation = npcState.rep;

          const result = testGameCoordinator.requestLoan(npcId);

          expect(result.success).toBe(true);

          const updatedNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);
          const expectedReputation = Math.min(
            REPUTATION_BOUNDS.MAX,
            reputation + NPC_BENEFITS_CONFIG.LOAN_ACCEPTANCE_REP_BONUS
          );
          const actualIncrease = updatedNpcState.rep - initialReputation;
          const expectedIncrease = expectedReputation - initialReputation;

          expect(actualIncrease).toBe(expectedIncrease);
          expect(updatedNpcState.rep).toBe(expectedReputation);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should set lastFavorDay to current day when loan is granted', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbInitialCredits(),
        arbTrustedReputation(),
        arbCurrentDay(),
        (npcId, initialCredits, reputation, currentDay) => {
          const testGameCoordinator = createRealGame();
          placeAtNPC(testGameCoordinator, npcId);

          testGameCoordinator.updateCredits(initialCredits);
          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = reputation;

          npcState.loanAmount = null;
          npcState.loanDay = null;
          npcState.lastFavorDay = null;

          const result = testGameCoordinator.requestLoan(npcId);

          expect(result.success).toBe(true);

          const updatedNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);
          expect(updatedNpcState.lastFavorDay).toBe(currentDay);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should apply all loan grant effects atomically', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbInitialCredits(),
        arbTrustedReputation(),
        arbCurrentDay(),
        (npcId, initialCredits, reputation, currentDay) => {
          const testGameCoordinator = createRealGame();
          placeAtNPC(testGameCoordinator, npcId);

          testGameCoordinator.updateCredits(initialCredits);
          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = reputation;

          npcState.loanAmount = null;
          npcState.loanDay = null;
          npcState.lastFavorDay = null;

          const result = testGameCoordinator.requestLoan(npcId);

          expect(result.success).toBe(true);

          const finalState = testGameCoordinator.getState();
          const updatedNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);

          expect(finalState.player.credits).toBe(
            initialCredits + NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
          );

          expect(updatedNpcState.loanAmount).toBe(
            NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
          );

          expect(updatedNpcState.loanDay).toBe(currentDay);

          const expectedReputation = Math.min(
            REPUTATION_BOUNDS.MAX,
            reputation + NPC_BENEFITS_CONFIG.LOAN_ACCEPTANCE_REP_BONUS
          );
          expect(updatedNpcState.rep).toBe(expectedReputation);

          expect(updatedNpcState.lastFavorDay).toBe(currentDay);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle reputation cap correctly when loan acceptance bonus would exceed maximum', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbInitialCredits(),
        arbCurrentDay(),
        (npcId, initialCredits, currentDay) => {
          const testGameCoordinator = createRealGame();
          placeAtNPC(testGameCoordinator, npcId);

          testGameCoordinator.updateCredits(initialCredits);
          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          // Close enough that the loan bonus would pass the maximum
          const highReputation = REPUTATION_BOUNDS.MAX - 2;
          npcState.rep = highReputation;

          npcState.loanAmount = null;
          npcState.loanDay = null;
          npcState.lastFavorDay = null;

          const result = testGameCoordinator.requestLoan(npcId);

          expect(result.success).toBe(true);

          const updatedNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);
          expect(updatedNpcState.rep).toBeLessThanOrEqual(
            REPUTATION_BOUNDS.MAX
          );

          const expectedRep = Math.min(
            highReputation + NPC_BENEFITS_CONFIG.LOAN_ACCEPTANCE_REP_BONUS,
            REPUTATION_BOUNDS.MAX
          );
          expect(updatedNpcState.rep).toBe(expectedRep);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should fail gracefully when requestLoan is called on NPC below Trusted tier', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbInitialCredits(),
        fc.integer({
          min: REPUTATION_BOUNDS.MIN,
          max: REPUTATION_BOUNDS.TRUSTED_MIN - 1,
        }),
        arbCurrentDay(),
        (npcId, initialCredits, lowReputation, currentDay) => {
          const testGameCoordinator = createRealGame();
          placeAtNPC(testGameCoordinator, npcId);

          testGameCoordinator.updateCredits(initialCredits);
          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.rep = lowReputation;

          npcState.loanAmount = null;
          npcState.loanDay = null;
          npcState.lastFavorDay = null;

          const initialPlayerCredits =
            testGameCoordinator.getState().player.credits;
          const initialReputation = npcState.rep;

          const result = testGameCoordinator.requestLoan(npcId);

          expect(result.success).toBe(false);
          expect(result.reason).toBeTruthy();
          expect(typeof result.reason).toBe('string');

          const finalState = testGameCoordinator.getState();
          const finalNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);

          expect(finalState.player.credits).toBe(initialPlayerCredits);
          expect(finalNpcState.rep).toBe(initialReputation);
          expect(finalNpcState.loanAmount).toBe(null);
          expect(finalNpcState.loanDay).toBe(null);
          expect(finalNpcState.lastFavorDay).toBe(null);
        }
      ),
      { numRuns: 100 }
    );
  });
});
