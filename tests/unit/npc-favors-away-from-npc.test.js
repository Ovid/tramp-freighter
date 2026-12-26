import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { npcName } from '../../src/game/utils/npc-text.js';
import { createTestGame } from '../test-utils.js';
import { REPUTATION_BOUNDS } from '../../src/game/constants/npcs.js';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';

// The game refuses an NPC's services when the NPC is not at the player's
// station, whichever caller asks.
const NPC_ID = 'chen_barnards';
const NPC = ALL_NPCS.find((npc) => npc.id === NPC_ID);
const ELSEWHERE = NPC.system === 0 ? 1 : 0;
const NOT_HERE = `${npcName(NPC.id)} is not here`;

describe('NPC services away from the NPC', () => {
  let game;
  let npcState;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createTestGame();
    game.state.player.currentSystem = ELSEWHERE;
    npcState = game.npcManager.ensureNPCState(NPC_ID);
    npcState.rep = REPUTATION_BOUNDS.FAMILY_MIN;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('refuses a free repair and leaves the hull alone', () => {
    game.updateShipCondition(50, 100, 100);

    expect(game.canGetFreeRepair(NPC_ID)).toEqual({
      available: false,
      maxHullPercent: 0,
      tier: null,
      reason: NOT_HERE,
      reasonKey: 'game.npc.notHere',
      reasonParams: { name: { key: 'npc.chen_barnards.name' } },
    });
    expect(game.applyFreeRepair(NPC_ID, 50)).toMatchObject({
      success: false,
      reason: NOT_HERE,
    });
    expect(game.state.ship.hull).toBe(50);
  });

  it('refuses a loan and storage', () => {
    const credits = game.state.player.credits;

    expect(game.canRequestFavor(NPC_ID, 'loan')).toEqual({
      available: false,
      reason: NOT_HERE,
      reasonKey: 'game.npc.notHere',
      reasonParams: { name: { key: 'npc.chen_barnards.name' } },
    });
    expect(game.canRequestFavor(NPC_ID, 'storage')).toEqual({
      available: false,
      reason: NOT_HERE,
      reasonKey: 'game.npc.notHere',
      reasonParams: { name: { key: 'npc.chen_barnards.name' } },
    });
    expect(game.requestLoan(NPC_ID)).toEqual({
      success: false,
      reason: NOT_HERE,
      reasonKey: 'game.npc.notHere',
      reasonParams: { name: { key: 'npc.chen_barnards.name' } },
    });
    expect(game.state.player.credits).toBe(credits);
  });

  it('refuses to take a loan repayment', () => {
    npcState.loanAmount = 500;
    npcState.loanDay = 0;
    const credits = game.state.player.credits;

    expect(game.repayLoan(NPC_ID)).toEqual({
      success: false,
      reason: NOT_HERE,
      reasonKey: 'game.npc.notHere',
      reasonParams: { name: { key: 'npc.chen_barnards.name' } },
    });
    expect(npcState.loanAmount).toBe(500);
    expect(game.state.player.credits).toBe(credits);
  });

  it('refuses to store or hand back cargo', () => {
    game.updateCargo([{ good: 'grain', qty: 5, buyPrice: 10 }]);
    npcState.storedCargo = [{ good: 'ore', qty: 3, buyPrice: 20 }];

    expect(game.storeCargo(NPC_ID, [{ stackIndex: 0, qty: 5 }])).toEqual({
      success: false,
      stored: 0,
      reason: NOT_HERE,
      reasonKey: 'game.npc.notHere',
      reasonParams: { name: { key: 'npc.chen_barnards.name' } },
    });
    expect(game.retrieveCargo(NPC_ID, [{ stackIndex: 0, qty: 3 }])).toEqual({
      success: false,
      retrieved: 0,
      reason: NOT_HERE,
      reasonKey: 'game.npc.notHere',
      reasonParams: { name: { key: 'npc.chen_barnards.name' } },
    });
    expect(game.state.ship.cargo).toEqual([
      { good: 'grain', qty: 5, buyPrice: 10 },
    ]);
    expect(npcState.storedCargo).toEqual([
      { good: 'ore', qty: 3, buyPrice: 20 },
    ]);
  });

  it('counts a hidden NPC as here only once revealed', () => {
    const tanaka = ALL_NPCS.find((npc) => npc.id === 'tanaka_barnards');
    game.state.player.currentSystem = tanaka.system;
    game.npcManager.ensureNPCState(tanaka.id).rep =
      REPUTATION_BOUNDS.FAMILY_MIN;

    expect(game.canGetFreeRepair(tanaka.id).reason).toBe(
      `${npcName(tanaka.id)} is not here`
    );
    game.setNarrativeFlag(tanaka.revealFlag);
    expect(game.canGetFreeRepair(tanaka.id).available).toBe(true);
  });
});
