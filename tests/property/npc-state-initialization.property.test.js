import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: npc-benefits, Property 15: NPC State Initialization
 * Validates: Requirements 4.2, 5.2, 6.2, 7.2, 8.2, 9.2, 10.2
 */

describe('NPC State Initialization Property Tests', () => {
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

  const arbNPCId = () => fc.constantFrom(...ALL_NPCS.map((npc) => npc.id));

  it('should initialize NPC state with all benefit tracking fields', () => {
    fc.assert(
      fc.property(arbNPCId(), (npcId) => {
        const npcState = game.npcManager.ensureNPCState(npcId);

        expect(npcState).toHaveProperty('rep');
        expect(npcState).toHaveProperty('lastInteraction');
        expect(npcState).toHaveProperty('flags');
        expect(npcState).toHaveProperty('interactions');

        expect(npcState).toHaveProperty('lastTipDay');
        expect(npcState).toHaveProperty('lastFavorDay');
        expect(npcState).toHaveProperty('loanAmount');
        expect(npcState).toHaveProperty('loanDay');
        expect(npcState).toHaveProperty('storedCargo');
        expect(npcState).toHaveProperty('lastFreeRepairDay');

        expect(typeof npcState.rep).toBe('number');
        expect(typeof npcState.lastInteraction).toBe('number');
        expect(Array.isArray(npcState.flags)).toBe(true);
        expect(typeof npcState.interactions).toBe('number');

        expect(npcState.lastTipDay).toBeNull();
        expect(npcState.lastFavorDay).toBeNull();
        expect(npcState.loanAmount).toBeNull();
        expect(npcState.loanDay).toBeNull();
        expect(Array.isArray(npcState.storedCargo)).toBe(true);
        expect(npcState.storedCargo).toEqual([]);
        expect(npcState.lastFreeRepairDay).toBeNull();

        const npcData = ALL_NPCS.find((npc) => npc.id === npcId);
        expect(npcState.rep).toBe(npcData.initialRep);

        expect(npcState.interactions).toBe(0);

        expect(npcState.flags).toEqual([]);
      }),
      { numRuns: 100 }
    );
  });

  it('should preserve existing NPC state when accessing again', () => {
    fc.assert(
      fc.property(arbNPCId(), (npcId) => {
        const testGameCoordinator = createRealGame();

        const firstAccess =
          testGameCoordinator.npcManager.ensureNPCState(npcId);

        firstAccess.rep = 50;
        firstAccess.interactions = 5;
        firstAccess.flags.push('test_flag');
        firstAccess.lastTipDay = 10;
        firstAccess.lastFavorDay = 20;
        firstAccess.loanAmount = 500;
        firstAccess.loanDay = 15;
        firstAccess.storedCargo.push({ good: 'grain', qty: 5 });
        firstAccess.lastFreeRepairDay = 25;

        const secondAccess =
          testGameCoordinator.npcManager.ensureNPCState(npcId);

        expect(secondAccess).toBe(firstAccess);

        expect(secondAccess.rep).toBe(50);
        expect(secondAccess.interactions).toBe(5);
        expect(secondAccess.flags).toEqual(['test_flag']);
        expect(secondAccess.lastTipDay).toBe(10);
        expect(secondAccess.lastFavorDay).toBe(20);
        expect(secondAccess.loanAmount).toBe(500);
        expect(secondAccess.loanDay).toBe(15);
        expect(secondAccess.storedCargo).toEqual([{ good: 'grain', qty: 5 }]);
        expect(secondAccess.lastFreeRepairDay).toBe(25);
      }),
      { numRuns: 100 }
    );
  });

  it('should initialize different NPCs with independent state', () => {
    fc.assert(
      fc.property(
        fc.tuple(arbNPCId(), arbNPCId()).filter(([id1, id2]) => id1 !== id2),
        ([npcId1, npcId2]) => {
          const testGameCoordinator = createRealGame();

          const npcState1 =
            testGameCoordinator.npcManager.ensureNPCState(npcId1);
          const npcState2 =
            testGameCoordinator.npcManager.ensureNPCState(npcId2);

          expect(npcState1).not.toBe(npcState2);

          npcState1.rep = 75;
          npcState1.lastTipDay = 30;
          npcState1.loanAmount = 1000;
          npcState1.storedCargo.push({ good: 'electronics', qty: 3 });

          const npcData2 = ALL_NPCS.find((npc) => npc.id === npcId2);
          expect(npcState2.rep).toBe(npcData2.initialRep);
          expect(npcState2.lastTipDay).toBeNull();
          expect(npcState2.loanAmount).toBeNull();
          expect(npcState2.storedCargo).toEqual([]);

          expect(npcState1.rep).toBe(75);
          expect(npcState1.lastTipDay).toBe(30);
          expect(npcState1.loanAmount).toBe(1000);
          expect(npcState1.storedCargo).toEqual([
            { good: 'electronics', qty: 3 },
          ]);
        }
      ),
      { numRuns: 100 }
    );
  });
});
