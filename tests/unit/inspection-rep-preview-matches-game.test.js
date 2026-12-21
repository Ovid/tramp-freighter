import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { COMMODITY_TYPES } from '@game/constants/economy.js';
import { isRestrictedGood } from '@game/utils/restricted-goods.js';
import { cooperateRepPreview } from '@/features/danger/inspectionUtils.js';
import { createRealGame } from '../test-utils.js';

// The Inspection panel lists the reputation each Cooperate line would change;
// the game decides it when the outcome is applied. A change to how the
// resolver combines its penalties shows here, not only in literal values.
const SOL = 0;
const FOUND = 0;
const MISSED = 0.999999;
const AUTHORITY_LEVELS = [-100, -95, -50, 0, 50, 95, 98, 100];
const OUTLAW_LEVELS = [-100, 0, 98, 100];
const restrictedGood = COMMODITY_TYPES.find((good) =>
  isRestrictedGood(good, 'safe', SOL)
);

function setUp(authorities, outlaws, hasRestricted) {
  const game = createRealGame({ seed: 'rep-preview' });
  game.state.ship.quirks = [];
  game.state.ship.upgrades = [];
  game.state.player.currentSystem = SOL;
  game.state.player.credits = 100000;
  game.state.player.factions.authorities = authorities;
  game.state.player.factions.outlaws = outlaws;
  game.state.ship.cargo = hasRestricted
    ? [{ good: restrictedGood, qty: 1, buyPrice: 1 }]
    : [];
  game.state.ship.hiddenCargo = [{ good: 'grain', qty: 1, buyPrice: 1 }];
  return game;
}

function standingMoved(game, outcome) {
  const before = { ...game.state.player.factions };
  game.applyEncounterOutcome(outcome);
  return {
    authorities: game.state.player.factions.authorities - before.authorities,
    outlaws: game.state.player.factions.outlaws - before.outlaws,
  };
}

describe('inspection reputation: panel agrees with the game', () => {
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

  for (const authorities of AUTHORITY_LEVELS) {
    for (const outlaws of OUTLAW_LEVELS) {
      for (const hasRestricted of [true, false]) {
        const label = `authorities ${authorities}, outlaws ${outlaws}, restricted: ${hasRestricted}`;
        const preview = cooperateRepPreview(
          authorities,
          outlaws,
          hasRestricted
        );
        const shown = hasRestricted
          ? Number(preview.cooperation) + Number(preview.restricted)
          : Number(preview.cooperation);

        it(`cooperating, hidden cargo missed (${label})`, () => {
          const game = setUp(authorities, outlaws, hasRestricted);
          const outcome =
            game.inspectionManager.resolveInspectionCooperate(MISSED);
          expect(standingMoved(game, outcome)).toEqual({
            authorities: shown,
            outlaws: 0,
          });
        });

        it(`cooperating, hidden cargo found (${label})`, () => {
          const game = setUp(authorities, outlaws, hasRestricted);
          const outcome =
            game.inspectionManager.resolveInspectionCooperate(FOUND);
          expect(standingMoved(game, outcome)).toEqual({
            authorities: shown + Number(preview.hiddenAuthority),
            outlaws: Number(preview.hiddenOutlaw),
          });
        });
      }
    }
  }
});
