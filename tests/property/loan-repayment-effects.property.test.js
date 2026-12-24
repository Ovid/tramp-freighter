import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { NPC_BENEFITS_CONFIG } from '../../src/game/constants/npcs.js';
import { createRealGame, placeAtNPC } from '../test-utils.js';

/**
 * Feature: npc-benefits, Property 8: Loan Repayment Effects
 * Validates: Requirements 3.14, 3.15
 */

describe('Loan Repayment Effects Property Tests', () => {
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

  const arbSufficientCredits = () =>
    fc.integer({ min: NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT, max: 10000 });

  const arbCurrentDay = () => fc.integer({ min: 0, max: 1000 });

  it('should deduct exactly 500 credits from player when loan is repaid', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbSufficientCredits(),
        arbCurrentDay(),
        (npcId, initialCredits, currentDay) => {
          const testGameCoordinator = createRealGame();
          placeAtNPC(testGameCoordinator, npcId);

          testGameCoordinator.updateCredits(initialCredits);
          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.loanAmount = NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT;
          npcState.loanDay = Math.max(0, currentDay - 10);

          const initialPlayerCredits =
            testGameCoordinator.getState().player.credits;

          const result = testGameCoordinator.repayLoan(npcId);

          expect(result.success).toBe(true);

          const finalPlayerCredits =
            testGameCoordinator.getState().player.credits;
          const creditDecrease = initialPlayerCredits - finalPlayerCredits;
          expect(creditDecrease).toBe(
            NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
          );
          expect(finalPlayerCredits).toBe(
            initialCredits - NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should clear loanAmount and loanDay when loan is repaid', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbSufficientCredits(),
        arbCurrentDay(),
        (npcId, initialCredits, currentDay) => {
          const testGameCoordinator = createRealGame();
          placeAtNPC(testGameCoordinator, npcId);

          testGameCoordinator.updateCredits(initialCredits);
          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          const loanDay = Math.max(0, currentDay - 10);
          npcState.loanAmount = NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT;
          npcState.loanDay = loanDay;

          expect(npcState.loanAmount).toBe(
            NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
          );
          expect(npcState.loanDay).toBe(loanDay);

          const result = testGameCoordinator.repayLoan(npcId);

          expect(result.success).toBe(true);

          const updatedNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);
          expect(updatedNpcState.loanAmount).toBe(null);
          expect(updatedNpcState.loanDay).toBe(null);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should apply both repayment effects atomically', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbSufficientCredits(),
        arbCurrentDay(),
        (npcId, initialCredits, currentDay) => {
          const testGameCoordinator = createRealGame();
          placeAtNPC(testGameCoordinator, npcId);

          testGameCoordinator.updateCredits(initialCredits);
          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          const loanDay = Math.max(0, currentDay - 10);
          npcState.loanAmount = NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT;
          npcState.loanDay = loanDay;

          const result = testGameCoordinator.repayLoan(npcId);

          expect(result.success).toBe(true);

          const finalState = testGameCoordinator.getState();
          const updatedNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);

          expect(finalState.player.credits).toBe(
            initialCredits - NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
          );

          expect(updatedNpcState.loanAmount).toBe(null);

          expect(updatedNpcState.loanDay).toBe(null);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should fail when player has insufficient credits for repayment', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        fc.integer({
          min: 0,
          max: NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT - 1,
        }),
        arbCurrentDay(),
        (npcId, insufficientCredits, currentDay) => {
          const testGameCoordinator = createRealGame();
          placeAtNPC(testGameCoordinator, npcId);

          testGameCoordinator.updateCredits(insufficientCredits);
          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          const loanDay = Math.max(0, currentDay - 10);
          npcState.loanAmount = NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT;
          npcState.loanDay = loanDay;

          const initialPlayerCredits =
            testGameCoordinator.getState().player.credits;

          const result = testGameCoordinator.repayLoan(npcId);

          expect(result.success).toBe(false);
          expect(result.reason).toBeTruthy();
          expect(typeof result.reason).toBe('string');

          const finalState = testGameCoordinator.getState();
          const finalNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);

          expect(finalState.player.credits).toBe(initialPlayerCredits);
          expect(finalNpcState.loanAmount).toBe(
            NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
          );
          expect(finalNpcState.loanDay).toBe(loanDay);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should fail when NPC has no outstanding loan', () => {
    fc.assert(
      fc.property(
        arbNPCId(),
        arbSufficientCredits(),
        arbCurrentDay(),
        (npcId, initialCredits, currentDay) => {
          const testGameCoordinator = createRealGame();
          placeAtNPC(testGameCoordinator, npcId);

          testGameCoordinator.updateCredits(initialCredits);
          testGameCoordinator.updateTime(currentDay);

          const npcState = testGameCoordinator.npcManager.ensureNPCState(npcId);
          npcState.loanAmount = null;
          npcState.loanDay = null;

          const initialPlayerCredits =
            testGameCoordinator.getState().player.credits;

          const result = testGameCoordinator.repayLoan(npcId);

          expect(result.success).toBe(false);
          expect(result.reason).toBeTruthy();
          expect(typeof result.reason).toBe('string');

          const finalState = testGameCoordinator.getState();
          const finalNpcState =
            testGameCoordinator.npcManager.ensureNPCState(npcId);

          expect(finalState.player.credits).toBe(initialPlayerCredits);
          expect(finalNpcState.loanAmount).toBe(null);
          expect(finalNpcState.loanDay).toBe(null);
        }
      ),
      { numRuns: 100 }
    );
  });
});
