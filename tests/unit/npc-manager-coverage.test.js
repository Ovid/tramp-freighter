import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createTestGame, placeAtNPC } from '../test-utils.js';
import { npcTips } from '@game/utils/npc-text.js';
import {
  REPUTATION_BOUNDS,
  NPC_BENEFITS_CONFIG,
} from '../../src/game/constants/npcs.js';

describe('NPCManager coverage', () => {
  let gsm;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    gsm = createTestGame();
    placeAtNPC(gsm, 'chen_barnards');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('validateAndGetNPCData', () => {
    it('returns NPC data for valid ID', () => {
      const data = gsm.npcManager.validateAndGetNPCData('chen_barnards');
      expect(data).toBeDefined();
      expect(data.id).toBe('chen_barnards');
    });

    it('throws for unknown NPC ID', () => {
      expect(() => gsm.npcManager.validateAndGetNPCData('fake_npc')).toThrow(
        'Unknown NPC ID: fake_npc'
      );
    });
  });

  describe('getRepTier', () => {
    it('returns Hostile for very negative rep', () => {
      expect(gsm.npcManager.getRepTier(-100).id).toBe('hostile');
    });

    it('returns Neutral for zero rep', () => {
      expect(gsm.npcManager.getRepTier(0).id).toBe('neutral');
    });

    it('returns Family for max rep', () => {
      expect(gsm.npcManager.getRepTier(100).id).toBe('family');
    });

    it('returns correct tier at boundary values', () => {
      expect(gsm.npcManager.getRepTier(REPUTATION_BOUNDS.WARM_MIN).id).toBe(
        'warm'
      );
      expect(gsm.npcManager.getRepTier(REPUTATION_BOUNDS.FRIENDLY_MIN).id).toBe(
        'friendly'
      );
      expect(gsm.npcManager.getRepTier(REPUTATION_BOUNDS.TRUSTED_MIN).id).toBe(
        'trusted'
      );
    });
  });

  describe('getNPCState', () => {
    it('creates default state for new NPC', () => {
      const state = gsm.npcManager.ensureNPCState('chen_barnards');
      expect(state).toHaveProperty('rep');
      expect(state).toHaveProperty('flags');
      expect(state).toHaveProperty('interactions');
      expect(state.storedCargo).toEqual([]);
    });

    it('returns existing state on second call', () => {
      const first = gsm.npcManager.ensureNPCState('chen_barnards');
      first.rep = 50;
      const second = gsm.npcManager.ensureNPCState('chen_barnards');
      expect(second.rep).toBe(50);
    });
  });

  describe('modifyRep', () => {
    it('applies trust modifier for positive amounts', () => {
      const spy = vi.spyOn(gsm.npcManager, 'modifyRepRaw');
      gsm.npcManager.modifyRep('chen_barnards', 10, 'test');
      const calledAmount = spy.mock.calls[0][1];
      expect(calledAmount).not.toBe(0);
    });

    it('does not apply trust modifier for negative amounts', () => {
      const spy = vi.spyOn(gsm.npcManager, 'modifyRepRaw');
      gsm.npcManager.modifyRep('chen_barnards', -10, 'test');
      expect(spy.mock.calls[0][1]).toBe(-10);
    });

    it('applies smooth_talker bonus for positive amounts', () => {
      const spy1 = vi.spyOn(gsm.npcManager, 'modifyRepRaw');
      gsm.state.ship.quirks = [];
      gsm.npcManager.modifyRep('chen_barnards', 10, 'test');
      const withoutSmoothTalker = spy1.mock.calls[0][1];
      spy1.mockRestore();

      const spy2 = vi.spyOn(gsm.npcManager, 'modifyRepRaw');
      gsm.state.ship.quirks = ['smooth_talker'];
      gsm.npcManager.modifyRep('chen_barnards', 10, 'test');
      const withSmoothTalker = spy2.mock.calls[0][1];
      expect(withSmoothTalker).toBeGreaterThan(withoutSmoothTalker);
    });
  });

  describe('modifyRepRaw', () => {
    it('clamps reputation to bounds', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep = 95;
      gsm.npcManager.modifyRepRaw('chen_barnards', 20, 'test');
      expect(gsm.npcManager.ensureNPCState('chen_barnards').rep).toBe(100);
    });

    it('clamps negative reputation', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep = -95;
      gsm.npcManager.modifyRepRaw('chen_barnards', -20, 'test');
      expect(gsm.npcManager.ensureNPCState('chen_barnards').rep).toBe(-100);
    });

    it('increments interactions', () => {
      const state = gsm.npcManager.ensureNPCState('chen_barnards');
      const before = state.interactions;
      gsm.npcManager.modifyRepRaw('chen_barnards', 5, 'test');
      expect(state.interactions).toBe(before + 1);
    });
  });

  describe('setNpcRep', () => {
    it('sets exact reputation value', () => {
      gsm.npcManager.setNpcRep('chen_barnards', 75);
      expect(gsm.npcManager.ensureNPCState('chen_barnards').rep).toBe(75);
    });

    it('clamps to bounds', () => {
      gsm.npcManager.setNpcRep('chen_barnards', 200);
      expect(gsm.npcManager.ensureNPCState('chen_barnards').rep).toBe(100);
    });
  });

  describe('canGetTip', () => {
    it('returns unavailable for low rep NPC', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep = 0;
      const result = gsm.npcManager.canGetTip('chen_barnards');
      expect(result.available).toBe(false);
      expect(result.reason).toContain('Requires Warm');
    });

    it('returns available for warm rep NPC with tips', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep =
        REPUTATION_BOUNDS.WARM_MIN;
      const result = gsm.npcManager.canGetTip('chen_barnards');
      expect(result.available).toBe(true);
    });

    it('returns unavailable during cooldown', () => {
      const npcState = gsm.npcManager.ensureNPCState('chen_barnards');
      npcState.rep = REPUTATION_BOUNDS.WARM_MIN;
      npcState.lastTipDay = gsm.state.player.daysElapsed;
      const result = gsm.npcManager.canGetTip('chen_barnards');
      expect(result.available).toBe(false);
      expect(result.reason).toContain('cooldown');
    });

    it('returns available after cooldown expires', () => {
      const npcState = gsm.npcManager.ensureNPCState('chen_barnards');
      npcState.rep = REPUTATION_BOUNDS.WARM_MIN;
      npcState.lastTipDay =
        gsm.state.player.daysElapsed - NPC_BENEFITS_CONFIG.TIP_COOLDOWN_DAYS;
      const result = gsm.npcManager.canGetTip('chen_barnards');
      expect(result.available).toBe(true);
    });
  });

  describe('takeTip', () => {
    it('returns null when tip unavailable', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep = 0;
      expect(gsm.npcManager.takeTip('chen_barnards')).toBeNull();
    });

    it('returns the index of the tip when available', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep =
        REPUTATION_BOUNDS.WARM_MIN;
      const tip = gsm.npcManager.takeTip('chen_barnards');
      expect(Number.isInteger(tip)).toBe(true);
      expect(npcTips('chen_barnards')[tip]).toBeDefined();
    });

    it('sets lastTipDay after getting tip', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep =
        REPUTATION_BOUNDS.WARM_MIN;
      gsm.npcManager.takeTip('chen_barnards');
      expect(gsm.npcManager.ensureNPCState('chen_barnards').lastTipDay).toBe(
        gsm.state.player.daysElapsed
      );
    });
  });

  describe('getServiceDiscount', () => {
    it('returns no discount when service type does not match', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep = 50;
      const result = gsm.npcManager.getServiceDiscount(
        'chen_barnards',
        'repair'
      );
      expect(result.discount).toBe(0);
      expect(result.npcName).toBeNull();
    });

    it('returns discount when service type matches and rep is sufficient', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep =
        REPUTATION_BOUNDS.WARM_MIN;
      const result = gsm.npcManager.getServiceDiscount(
        'chen_barnards',
        'docking'
      );
      expect(result.discount).toBe(NPC_BENEFITS_CONFIG.TIER_DISCOUNTS.warm);
    });

    it('returns higher discount at higher rep tier', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep =
        REPUTATION_BOUNDS.TRUSTED_MIN;
      const result = gsm.npcManager.getServiceDiscount(
        'chen_barnards',
        'docking'
      );
      expect(result.discount).toBe(NPC_BENEFITS_CONFIG.TIER_DISCOUNTS.trusted);
    });

    it('returns zero discount for hostile rep', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep = -80;
      const result = gsm.npcManager.getServiceDiscount(
        'chen_barnards',
        'docking'
      );
      expect(result.discount).toBe(0);
    });
  });

  describe('canRequestFavor', () => {
    it('returns unavailable for unmet NPC', () => {
      const result = gsm.npcFavorsManager.canRequestFavor(
        'chen_barnards',
        'storage'
      );
      expect(result.available).toBe(false);
      expect(result.reason).toBe('NPC not met');
    });

    it('returns unavailable for unknown favor type', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep = 90;
      const result = gsm.npcFavorsManager.canRequestFavor(
        'chen_barnards',
        'unknown'
      );
      expect(result.available).toBe(false);
      expect(result.reason).toContain('Unknown favor type');
    });

    it('returns unavailable for loan with insufficient rep', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep = 30;
      const result = gsm.npcFavorsManager.canRequestFavor(
        'chen_barnards',
        'loan'
      );
      expect(result.available).toBe(false);
      expect(result.reason).toContain('Requires Trusted');
    });

    it('returns unavailable for storage with insufficient rep', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep = 5;
      const result = gsm.npcFavorsManager.canRequestFavor(
        'chen_barnards',
        'storage'
      );
      expect(result.available).toBe(false);
      expect(result.reason).toContain('Requires Friendly');
    });

    it('returns unavailable during favor cooldown', () => {
      const npcState = gsm.npcManager.ensureNPCState('chen_barnards');
      npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN;
      npcState.lastFavorDay = gsm.state.player.daysElapsed;
      const result = gsm.npcFavorsManager.canRequestFavor(
        'chen_barnards',
        'loan'
      );
      expect(result.available).toBe(false);
      expect(result.daysRemaining).toBeDefined();
    });

    it('returns unavailable with outstanding loan', () => {
      const npcState = gsm.npcManager.ensureNPCState('chen_barnards');
      npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN;
      npcState.loanAmount = 500;
      const result = gsm.npcFavorsManager.canRequestFavor(
        'chen_barnards',
        'loan'
      );
      expect(result.available).toBe(false);
      expect(result.reason).toContain('Outstanding loan');
    });

    it('returns available when all conditions met for loan', () => {
      const npcState = gsm.npcManager.ensureNPCState('chen_barnards');
      npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN;
      const result = gsm.npcFavorsManager.canRequestFavor(
        'chen_barnards',
        'loan'
      );
      expect(result.available).toBe(true);
    });

    it('returns available when all conditions met for storage', () => {
      const npcState = gsm.npcManager.ensureNPCState('chen_barnards');
      npcState.rep = REPUTATION_BOUNDS.FRIENDLY_MIN;
      const result = gsm.npcFavorsManager.canRequestFavor(
        'chen_barnards',
        'storage'
      );
      expect(result.available).toBe(true);
    });
  });

  describe('requestLoan', () => {
    it('fails when canRequestFavor fails', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep = 0;
      const result = gsm.npcFavorsManager.requestLoan('chen_barnards');
      expect(result.success).toBe(false);
    });

    it('grants loan successfully', () => {
      const npcState = gsm.npcManager.ensureNPCState('chen_barnards');
      npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN;
      const creditsBefore = gsm.state.player.credits;
      const result = gsm.npcFavorsManager.requestLoan('chen_barnards');
      expect(result.success).toBe(true);
      expect(gsm.state.player.credits).toBe(
        creditsBefore + NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
      );
      expect(npcState.loanAmount).toBe(
        NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
      );
    });

    it('counts a granted loan as one interaction', () => {
      const npcState = gsm.npcManager.ensureNPCState('chen_barnards');
      npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN;
      const before = npcState.interactions;
      gsm.npcFavorsManager.requestLoan('chen_barnards');
      expect(npcState.interactions).toBe(before + 1);
      expect(npcState.rep).toBe(
        REPUTATION_BOUNDS.TRUSTED_MIN +
          NPC_BENEFITS_CONFIG.LOAN_ACCEPTANCE_REP_BONUS
      );
    });
  });

  describe('repayLoan', () => {
    it('fails with no outstanding loan', () => {
      gsm.npcManager.ensureNPCState('chen_barnards');
      const result = gsm.npcFavorsManager.repayLoan('chen_barnards');
      expect(result.success).toBe(false);
      expect(result.reason).toBe('No outstanding loan');
    });

    it('fails with insufficient credits', () => {
      const npcState = gsm.npcManager.ensureNPCState('chen_barnards');
      npcState.loanAmount = 5000;
      gsm.state.player.credits = 1000;
      const result = gsm.npcFavorsManager.repayLoan('chen_barnards');
      expect(result.success).toBe(false);
      expect(result.reason).toBe('Insufficient credits');
    });

    it('repays loan successfully', () => {
      const npcState = gsm.npcManager.ensureNPCState('chen_barnards');
      npcState.loanAmount = 5000;
      npcState.loanDay = 1;
      gsm.state.player.credits = 10000;
      const result = gsm.npcFavorsManager.repayLoan('chen_barnards');
      expect(result.success).toBe(true);
      expect(npcState.loanAmount).toBeNull();
      expect(npcState.loanDay).toBeNull();
      expect(gsm.state.player.credits).toBe(5000);
    });
  });

  describe('checkLoanDefaults', () => {
    it('does nothing when no loans exist', () => {
      gsm.npcFavorsManager.checkLoanDefaults();
    });

    it('does not penalize recent loan', () => {
      const npcState = gsm.npcManager.ensureNPCState('chen_barnards');
      npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN;
      npcState.loanAmount = 500;
      npcState.loanDay = gsm.state.player.daysElapsed;
      gsm.npcFavorsManager.checkLoanDefaults();
      expect(npcState.rep).toBe(REPUTATION_BOUNDS.TRUSTED_MIN);
      expect(npcState.loanAmount).toBe(500);
    });

    it('penalizes overdue loan by dropping tier', () => {
      const npcState = gsm.npcManager.ensureNPCState('chen_barnards');
      npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN;
      npcState.loanAmount = 500;
      npcState.loanDay =
        gsm.state.player.daysElapsed -
        NPC_BENEFITS_CONFIG.LOAN_REPAYMENT_DEADLINE -
        1;
      gsm.npcFavorsManager.checkLoanDefaults();
      expect(npcState.rep).toBe(REPUTATION_BOUNDS.FRIENDLY_MAX);
      expect(npcState.loanAmount).toBeNull();
    });

    it('handles Family tier default', () => {
      const npcState = gsm.npcManager.ensureNPCState('chen_barnards');
      npcState.rep = 95;
      npcState.loanAmount = 500;
      npcState.loanDay = gsm.state.player.daysElapsed - 50;
      gsm.npcFavorsManager.checkLoanDefaults();
      expect(npcState.rep).toBe(REPUTATION_BOUNDS.TRUSTED_MAX);
    });

    it('handles Hostile tier default', () => {
      const npcState = gsm.npcManager.ensureNPCState('chen_barnards');
      npcState.rep = -80;
      npcState.loanAmount = 500;
      npcState.loanDay = gsm.state.player.daysElapsed - 50;
      gsm.npcFavorsManager.checkLoanDefaults();
      expect(npcState.rep).toBeLessThan(-80);
      expect(npcState.rep).toBeGreaterThanOrEqual(REPUTATION_BOUNDS.MIN);
    });

    it('counts a default as one interaction', () => {
      const npcState = gsm.npcManager.ensureNPCState('chen_barnards');
      npcState.rep = REPUTATION_BOUNDS.TRUSTED_MIN;
      npcState.loanAmount = 500;
      npcState.loanDay = gsm.state.player.daysElapsed - 50;
      const before = npcState.interactions;
      gsm.npcFavorsManager.checkLoanDefaults();
      expect(npcState.interactions).toBe(before + 1);
    });

    it('clears an overdue loan held by an NPC no longer in the game', () => {
      // Saves keep NPC state by id, and the load validator keeps unknown ids
      gsm.state.npcs.retired_npc = {
        ...gsm.npcManager.ensureNPCState('chen_barnards'),
        loanAmount: 500,
        loanDay: gsm.state.player.daysElapsed - 50,
      };
      const markDirty = vi.spyOn(gsm, 'markDirty');
      expect(() => gsm.npcFavorsManager.checkLoanDefaults()).not.toThrow();
      expect(gsm.state.npcs.retired_npc.loanAmount).toBeNull();
      expect(gsm.state.npcs.retired_npc.loanDay).toBeNull();
      expect(markDirty).toHaveBeenCalled();
    });
  });

  describe('storeCargo', () => {
    it('fails when favor unavailable', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep = 0;
      const result = gsm.npcFavorsManager.storeCargo('chen_barnards');
      expect(result.success).toBe(false);
    });

    it('fails when nothing is selected', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep =
        REPUTATION_BOUNDS.FRIENDLY_MIN;
      gsm.state.ship.cargo = [];
      const result = gsm.npcFavorsManager.storeCargo('chen_barnards', []);
      expect(result.success).toBe(false);
      expect(result.reason).toBe('Nothing selected');
    });

    it('stores the selected cargo', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep =
        REPUTATION_BOUNDS.FRIENDLY_MIN;
      gsm.state.ship.cargo = [{ good: 'ore', qty: 5, buyPrice: 100 }];
      const result = gsm.npcFavorsManager.storeCargo('chen_barnards', [
        { stackIndex: 0, qty: 5 },
      ]);
      expect(result.success).toBe(true);
      expect(result.stored).toBe(5);
      expect(
        gsm.npcManager.ensureNPCState('chen_barnards').storedCargo
      ).toHaveLength(1);
    });

    it('refuses a total over CARGO_STORAGE_LIMIT', () => {
      gsm.npcManager.ensureNPCState('chen_barnards').rep =
        REPUTATION_BOUNDS.FRIENDLY_MIN;
      gsm.state.ship.cargo = [{ good: 'ore', qty: 20, buyPrice: 100 }];
      const result = gsm.npcFavorsManager.storeCargo('chen_barnards', [
        { stackIndex: 0, qty: NPC_BENEFITS_CONFIG.CARGO_STORAGE_LIMIT + 1 },
      ]);
      expect(result.success).toBe(false);
    });

    it('throws for invalid npcId', () => {
      expect(() => gsm.npcFavorsManager.storeCargo(null)).toThrow(
        'Invalid npcId'
      );
    });
  });

  describe('retrieveCargo', () => {
    it('fails when nothing is selected', () => {
      gsm.npcManager.ensureNPCState('chen_barnards');
      const result = gsm.npcFavorsManager.retrieveCargo('chen_barnards', []);
      expect(result.success).toBe(false);
    });

    it('retrieves the selected cargo', () => {
      const npcState = gsm.npcManager.ensureNPCState('chen_barnards');
      npcState.storedCargo = [{ good: 'ore', qty: 5, buyPrice: 100 }];
      gsm.state.ship.cargo = [];
      const result = gsm.npcFavorsManager.retrieveCargo('chen_barnards', [
        { stackIndex: 0, qty: 5 },
      ]);
      expect(result.success).toBe(true);
      expect(result.retrieved).toBe(5);
      expect(npcState.storedCargo).toHaveLength(0);
    });

    it('throws for invalid npcId', () => {
      expect(() => gsm.npcFavorsManager.retrieveCargo(null)).toThrow(
        'Invalid npcId'
      );
    });
  });
});
