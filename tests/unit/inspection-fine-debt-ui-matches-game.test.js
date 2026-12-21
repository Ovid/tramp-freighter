import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { COMMODITY_TYPES } from '@game/constants/economy.js';
import { INSPECTION_CONFIG } from '@game/constants/danger.js';
import { isRestrictedGood } from '@game/utils/restricted-goods.js';
import { fineDebtPreview } from '@/features/danger/inspectionUtils.js';
import { createRealGame } from '../test-utils.js';

// The Inspection panel quotes the debt each fine would add; the game decides
// it when the outcome is applied. A rule that changes on one side shows here.
const SOL = 0;
const FOUND = 0;
const MISSED = 0.999999;
const { RESTRICTED_FINE, HIDDEN_FINE } = INSPECTION_CONFIG.COOPERATE;
const CREDIT_LEVELS = [
  0,
  RESTRICTED_FINE - 1,
  RESTRICTED_FINE,
  RESTRICTED_FINE + HIDDEN_FINE - 1,
  RESTRICTED_FINE + HIDDEN_FINE + INSPECTION_CONFIG.BRIBE.COST * 10,
];
const restrictedGood = COMMODITY_TYPES.find((good) =>
  isRestrictedGood(good, 'safe', SOL)
);

function setUp(credits, hasRestricted) {
  const game = createRealGame({ seed: 'fine-debt' });
  game.state.ship.quirks = [];
  game.state.ship.upgrades = [];
  game.state.player.currentSystem = SOL;
  game.state.player.credits = credits;
  game.state.player.debt = 0;
  game.state.ship.cargo = hasRestricted
    ? [{ good: restrictedGood, qty: 1, buyPrice: 1 }]
    : [];
  game.state.ship.hiddenCargo = [{ good: 'grain', qty: 1, buyPrice: 1 }];
  return game;
}

const debtAdded = (game, outcome) =>
  game.applyEncounterOutcome(outcome).fineAddedToDebt;

describe('inspection fine debt: panel agrees with the game', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('has a restricted good at Sol to inspect', () => {
    expect(restrictedGood).toBeDefined();
  });

  for (const credits of CREDIT_LEVELS) {
    for (const hasRestricted of [true, false]) {
      const label = `${credits} credits, restricted: ${hasRestricted}`;
      const preview = fineDebtPreview(credits, hasRestricted);

      it(`cooperating, hidden cargo missed (${label})`, () => {
        const game = setUp(credits, hasRestricted);
        const outcome =
          game.inspectionManager.resolveInspectionCooperate(MISSED);
        expect(debtAdded(game, outcome)).toBe(preview.restricted);
      });

      it(`cooperating, hidden cargo found (${label})`, () => {
        const game = setUp(credits, hasRestricted);
        const outcome =
          game.inspectionManager.resolveInspectionCooperate(FOUND);
        expect(debtAdded(game, outcome)).toBe(
          preview.restricted + preview.hidden
        );
      });

      it(`failed bribe, hidden cargo missed (${label})`, () => {
        const game = setUp(credits, hasRestricted);
        const outcome = game.inspectionManager.resolveInspectionBribe(
          MISSED,
          MISSED
        );
        expect(debtAdded(game, outcome)).toBe(preview.bribeFailure);
      });

      it(`failed escape, hidden cargo missed (${label})`, () => {
        const game = setUp(credits, hasRestricted);
        const outcome = game.inspectionManager.resolveInspectionFlee(
          MISSED,
          MISSED
        );
        expect(debtAdded(game, outcome)).toBe(preview.fleeFailure);
      });
    }
  }
});
