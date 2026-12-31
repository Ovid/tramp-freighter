import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createTestGame, placeAtNPC } from '../test-utils.js';
import { REPUTATION_BOUNDS } from '../../src/game/constants/npcs.js';
import { EVENT_NAMES } from '../../src/game/event-names.js';

const TEST_NPC_ID = 'chen_barnards';

describe('NPCManager markDirty contract', () => {
  let gsm;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    gsm = createTestGame();
    placeAtNPC(gsm, TEST_NPC_ID);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('modifyRepRaw calls markDirty', () => {
    const spy = vi.spyOn(gsm, 'markDirty');
    gsm.npcManager.modifyRepRaw(TEST_NPC_ID, 5, 'test');
    expect(spy).toHaveBeenCalled();
  });

  it('setNpcRep calls markDirty', () => {
    const spy = vi.spyOn(gsm, 'markDirty');
    gsm.npcManager.setNpcRep(TEST_NPC_ID, 50);
    expect(spy).toHaveBeenCalled();
  });

  it('setNpcRep emits NPCS_CHANGED', () => {
    const received = [];
    gsm.subscribe(EVENT_NAMES.NPCS_CHANGED, (data) => received.push(data));
    gsm.npcManager.setNpcRep(TEST_NPC_ID, 50);
    expect(received.length).toBe(1);
  });

  it('takeTip calls markDirty when tip is returned', () => {
    const npcState = gsm.npcManager.ensureNPCState(TEST_NPC_ID);
    npcState.rep = REPUTATION_BOUNDS.WARM_MIN;
    npcState.lastTipDay = null;

    const spy = vi.spyOn(gsm, 'markDirty');
    const result = gsm.npcManager.takeTip(TEST_NPC_ID);

    expect(result).not.toBeNull();
    expect(spy).toHaveBeenCalled();
  });

  it('takeTip does not call markDirty when tip is unavailable', () => {
    const npcState = gsm.npcManager.ensureNPCState(TEST_NPC_ID);
    npcState.rep = 0;

    const spy = vi.spyOn(gsm, 'markDirty');
    gsm.npcManager.takeTip(TEST_NPC_ID);

    expect(spy).not.toHaveBeenCalled();
  });

  it('requestLoan calls markDirty on success', () => {
    const npcState = gsm.npcManager.ensureNPCState(TEST_NPC_ID);
    npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN;
    npcState.lastFavorDay = null;
    gsm.state.player.credits = 100;

    const spy = vi.spyOn(gsm, 'markDirty');
    const result = gsm.npcFavorsManager.requestLoan(TEST_NPC_ID);

    expect(result.success).toBe(true);
    expect(spy).toHaveBeenCalled();
  });

  // Tier badges re-render on NPCS_CHANGED, and a loan raises rep
  it('requestLoan emits NPCS_CHANGED with the new rep', () => {
    const npcState = gsm.npcManager.ensureNPCState(TEST_NPC_ID);
    npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN;
    npcState.lastFavorDay = null;
    gsm.state.player.credits = 100;

    const received = [];
    gsm.subscribe(EVENT_NAMES.NPCS_CHANGED, (data) => received.push(data));
    const result = gsm.npcFavorsManager.requestLoan(TEST_NPC_ID);

    expect(result.success).toBe(true);
    expect(received.length).toBe(1);
    expect(received[0][TEST_NPC_ID].rep).toBe(npcState.rep);
  });

  it('repayLoan calls markDirty on success', () => {
    const npcState = gsm.npcManager.ensureNPCState(TEST_NPC_ID);
    npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN;
    npcState.loanAmount = 5000;
    npcState.loanDay = 1;
    gsm.state.player.credits = 10000;

    const spy = vi.spyOn(gsm, 'markDirty');
    const result = gsm.npcFavorsManager.repayLoan(TEST_NPC_ID);

    expect(result.success).toBe(true);
    expect(spy).toHaveBeenCalled();
  });

  it('checkLoanDefaults calls markDirty when defaults are processed', () => {
    const npcState = gsm.npcManager.ensureNPCState(TEST_NPC_ID);
    npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN;
    npcState.loanAmount = 500;
    npcState.loanDay = 0;
    gsm.state.player.daysElapsed = 50;

    const spy = vi.spyOn(gsm, 'markDirty');
    gsm.npcFavorsManager.checkLoanDefaults();

    expect(spy).toHaveBeenCalled();
  });

  // A default drops the NPC a tier, which can remove free repair eligibility
  it('checkLoanDefaults emits NPCS_CHANGED when a penalty is applied', () => {
    const npcState = gsm.npcManager.ensureNPCState(TEST_NPC_ID);
    npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN;
    npcState.loanAmount = 500;
    npcState.loanDay = 0;
    gsm.state.player.daysElapsed = 50;

    const received = [];
    gsm.subscribe(EVENT_NAMES.NPCS_CHANGED, (data) => received.push(data));
    gsm.npcFavorsManager.checkLoanDefaults();

    expect(received.length).toBe(1);
    expect(received[0][TEST_NPC_ID].rep).toBe(npcState.rep);
  });

  it('checkLoanDefaults leaves an NPC who lent nothing alone', () => {
    const npcState = gsm.npcManager.ensureNPCState(TEST_NPC_ID);
    npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN;
    gsm.state.player.daysElapsed = 50;

    const received = [];
    gsm.subscribe(EVENT_NAMES.NPCS_CHANGED, (data) => received.push(data));
    gsm.npcFavorsManager.checkLoanDefaults();

    expect(received.length).toBe(0);
    expect(npcState.rep).toBe(REPUTATION_BOUNDS.TRUSTED_MIN);
  });

  it('storeCargo calls markDirty on success', () => {
    const npcState = gsm.npcManager.ensureNPCState(TEST_NPC_ID);
    npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN;
    npcState.lastFavorDay = null;
    gsm.state.ship.cargo = [{ good: 'grain', qty: 5, buyPrice: 10 }];

    const spy = vi.spyOn(gsm, 'markDirty');
    const result = gsm.npcFavorsManager.storeCargo(TEST_NPC_ID, [
      { stackIndex: 0, qty: 5 },
    ]);

    expect(result.success).toBe(true);
    expect(spy).toHaveBeenCalled();
  });

  it('retrieveCargo calls markDirty when cargo is retrieved', () => {
    const npcState = gsm.npcManager.ensureNPCState(TEST_NPC_ID);
    npcState.storedCargo = [{ good: 'grain', qty: 3, buyPrice: 10 }];
    gsm.state.ship.cargo = [];

    const spy = vi.spyOn(gsm, 'markDirty');
    const result = gsm.npcFavorsManager.retrieveCargo(TEST_NPC_ID, [
      { stackIndex: 0, qty: 3 },
    ]);

    expect(result.success).toBe(true);
    expect(spy).toHaveBeenCalled();
  });
});
