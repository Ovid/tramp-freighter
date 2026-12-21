import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createTestGame } from '../test-utils.js';
import {
  REPUTATION_BOUNDS,
  NPC_BENEFITS_CONFIG,
} from '../../src/game/constants/npcs.js';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';

// Every favor an NPC grants, asked for while the player is at that NPC's
// station: the case that must keep working once favors check location.
const NPC_ID = 'chen_barnards';
const NPC_SYSTEM = ALL_NPCS.find((npc) => npc.id === NPC_ID).system;

describe('NPC favors at the NPC system', () => {
  let game;
  let npcState;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createTestGame();
    game.state.player.currentSystem = NPC_SYSTEM;
    npcState = game.npcManager.ensureNPCState(NPC_ID);
    npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('offers and applies a free hull repair', () => {
    game.updateShipCondition(50, 100, 100);
    expect(game.canGetFreeRepair(NPC_ID)).toEqual({
      available: true,
      maxHullPercent: NPC_BENEFITS_CONFIG.FREE_REPAIR_LIMITS.trusted,
      tier: 'trusted',
      reason: null,
    });

    const result = game.applyFreeRepair(NPC_ID, 50);

    expect(result.success).toBe(true);
    expect(game.state.ship.hull).toBe(
      50 + NPC_BENEFITS_CONFIG.FREE_REPAIR_LIMITS.trusted
    );
  });

  it('offers, grants and takes back an emergency loan', () => {
    const before = game.state.player.credits;
    expect(game.canRequestFavor(NPC_ID, 'loan').available).toBe(true);

    expect(game.requestLoan(NPC_ID).success).toBe(true);
    expect(game.state.player.credits).toBe(
      before + NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
    );

    expect(game.repayLoan(NPC_ID).success).toBe(true);
    expect(game.state.player.credits).toBe(before);
    expect(npcState.loanAmount).toBeNull();
  });

  it('stores cargo and hands it back', () => {
    game.updateCargo([{ good: 'grain', qty: 5, buyPrice: 10 }]);
    expect(game.canRequestFavor(NPC_ID, 'storage').available).toBe(true);

    expect(game.storeCargo(NPC_ID, [{ stackIndex: 0, qty: 5 }])).toMatchObject({
      success: true,
      stored: 5,
    });
    expect(game.state.ship.cargo).toEqual([]);

    expect(
      game.retrieveCargo(NPC_ID, [{ stackIndex: 0, qty: 5 }])
    ).toMatchObject({ success: true, retrieved: 5 });
    expect(game.state.ship.cargo).toMatchObject([{ good: 'grain', qty: 5 }]);
  });
});
