import { describe, it, expect } from 'vitest';
import { calculateKarmaModifier } from '@game/utils/encounter-odds.js';
import {
  bribeFailureCredits,
  cooperateRepChange,
} from '@game/utils/inspection-rules.js';
import { counterProposalCredits } from '@game/utils/pirate-rules.js';
import { failureFactionChanges } from '@game/utils/standing.js';
import { standingChange } from '../../src/game/utils/standing.js';
import {
  FACTION_CONFIG,
  INSPECTION_CONFIG,
  KARMA_CONFIG,
  PIRATE_CREDIT_DEMAND_CONFIG,
} from '../../src/game/constants/danger.js';

describe('danger-utils', () => {
  describe('calculateKarmaModifier', () => {
    it('should return 0 for neutral karma', () => {
      expect(calculateKarmaModifier(0)).toBe(0);
    });

    it('should return positive modifier for positive karma', () => {
      const result = calculateKarmaModifier(100);
      expect(result).toBe(100 * KARMA_CONFIG.SUCCESS_RATE_SCALE);
      expect(result).toBeGreaterThan(0);
    });

    it('should return negative modifier for negative karma', () => {
      const result = calculateKarmaModifier(-100);
      expect(result).toBe(-100 * KARMA_CONFIG.SUCCESS_RATE_SCALE);
      expect(result).toBeLessThan(0);
    });
  });

  // The negotiation panels promise this amount and the negotiation manager
  // charges it, so both must read it from here.
  describe('counterProposalCredits', () => {
    it('is the discounted minimum demand, rounded up', () => {
      const { MIN_CREDIT_DEMAND, COUNTER_PROPOSAL_DISCOUNT } =
        PIRATE_CREDIT_DEMAND_CONFIG;
      expect(counterProposalCredits()).toBe(
        Math.ceil(MIN_CREDIT_DEMAND * COUNTER_PROPOSAL_DISCOUNT)
      );
    });
  });

  // The inspection panel previews this total and the inspection manager
  // charges it, so both must read it from here.
  describe('bribeFailureCredits', () => {
    it('is the bribe plus the additional fine', () => {
      expect(bribeFailureCredits()).toBe(
        INSPECTION_CONFIG.BRIBE.COST +
          INSPECTION_CONFIG.BRIBE.FAILURE_ADDITIONAL_FINE
      );
    });
  });

  describe('standingChange', () => {
    it('stops at the bounds', () => {
      expect(standingChange(95, 10, FACTION_CONFIG)).toBe(5);
      expect(standingChange(-95, -10, KARMA_CONFIG)).toBe(-5);
      expect(standingChange(-100, -10, FACTION_CONFIG)).toBe(0);
      expect(standingChange(0, -10, FACTION_CONFIG)).toBe(-10);
    });
  });

  describe('failureFactionChanges', () => {
    const job = (faction) => ({ penalties: { failure: { faction } } });

    it('applies each job after the one before, as failing them does', () => {
      expect(
        failureFactionChanges(
          [job({ authorities: -10 }), job({ authorities: -10 })],
          { authorities: -95 }
        )
      ).toEqual([{ authorities: -5 }, { authorities: 0 }]);
    });

    it('skips names that are not factions, as failing does', () => {
      expect(
        failureFactionChanges([job({ bogus: -10, civilians: -3 })], {
          civilians: 0,
        })
      ).toEqual([{ civilians: -3 }]);
    });
  });

  describe('cooperateRepChange', () => {
    const { COOPERATE, REPUTATION_PENALTIES } = INSPECTION_CONFIG;

    it('adds the goodwill, the restricted and the hidden penalties together', () => {
      expect(
        cooperateRepChange({
          cooperated: true,
          restrictedFound: true,
          hiddenFound: true,
        })
      ).toEqual({
        authorities:
          COOPERATE.AUTHORITY_REP_GAIN +
          REPUTATION_PENALTIES.RESTRICTED_GOODS +
          REPUTATION_PENALTIES.HIDDEN_CARGO,
        outlaws: REPUTATION_PENALTIES.SMUGGLING_OUTLAW_BONUS,
      });
    });

    it('earns no goodwill and no outlaw standing when nothing is found after a failed bribe', () => {
      expect(
        cooperateRepChange({
          cooperated: false,
          restrictedFound: false,
          hiddenFound: false,
        })
      ).toEqual({ authorities: 0, outlaws: 0 });
    });
  });
});
