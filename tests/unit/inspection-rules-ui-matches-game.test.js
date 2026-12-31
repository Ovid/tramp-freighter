import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { COMMODITY_TYPES } from '../../src/game/constants/economy.js';
import { MISSION_CARGO_TYPES } from '../../src/game/constants/missions.js';
import { isRestrictedGood } from '@game/utils/restricted-goods.js';
import { calculateInspectionAnalysis } from '../../src/features/danger/inspectionUtils.js';
import { createRealGame } from '../test-utils.js';

// The trade and inspection panels warn the player using the same rules the
// game enforces at an inspection and at the fence. Checked over every system,
// so a rule that changes on one side only shows up here.
const GOODS = [
  ...COMMODITY_TYPES,
  ...MISSION_CARGO_TYPES.legal,
  ...MISSION_CARGO_TYPES.illegal,
];
const SOL = 0;
const ALPHA_CENTAURI = 1;

describe('inspection rules: panels agree with the game', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createRealGame({ seed: 'inspection-rules' });
    game.state.ship.quirks = [];
    game.state.ship.upgrades = [];
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ['trade', {}],
    ['job', { missionId: 'job-1' }],
  ])('flags the %s cargo that an inspection confiscates', (_, job) => {
    let confiscations = 0;
    for (const { id } of STAR_DATA) {
      const hold = GOODS.map((good) => ({ good, qty: 1, buyPrice: 1, ...job }));
      game.state.player.currentSystem = id;
      game.state.ship.cargo = hold;
      const { restrictedItems } = calculateInspectionAnalysis(
        hold,
        id,
        game.getDangerZone(id)
      );

      game.removeRestrictedCargo();

      const left = game.state.ship.cargo.map((stack) => stack.good);
      const taken = GOODS.filter((good) => !left.includes(good));
      expect({ id, restrictedItems }).toEqual({ id, restrictedItems: taken });
      confiscations += taken.length;
    }
    expect(confiscations).toBeGreaterThan(0);
  });

  it('flags the same trade goods as restricted as the fence accepts', () => {
    const hold = COMMODITY_TYPES.map((good) => ({ good, qty: 1, buyPrice: 1 }));
    for (const { id } of STAR_DATA) {
      const { restrictedItems } = calculateInspectionAnalysis(
        hold,
        id,
        game.getDangerZone(id)
      );
      const fenced = COMMODITY_TYPES.filter((good) =>
        game.tradingManager.isGoodRestricted(good, id)
      );
      expect({ id, restrictedItems }).toEqual({ id, restrictedItems: fenced });
    }
  });

  it('restricts core goods at Sol and Alpha Centauri only', () => {
    const core = COMMODITY_TYPES.filter(
      (good) =>
        isRestrictedGood(good, 'safe', SOL) &&
        !isRestrictedGood(good, 'safe', 2)
    );
    expect(core.length).toBeGreaterThan(0);
    for (const good of core) {
      expect(isRestrictedGood(good, 'safe', ALPHA_CENTAURI)).toBe(true);
      expect(game.tradingManager.isGoodRestricted(good, SOL)).toBe(true);
    }
  });

  it('quotes the hidden-cargo discovery chance an inspection rolls against', () => {
    game.state.ship.hiddenCargo = [{ good: 'grain', qty: 1, buyPrice: 1 }];
    game.state.ship.cargo = [];
    // The seal changes the chance, so a panel that ignored the ship would differ
    game.state.ship.quirks = ['sticky_seal'];
    for (const { id } of STAR_DATA) {
      game.state.player.currentSystem = id;
      const hiddenCargoDiscoveryChance = game.getHiddenCargoDiscoveryChance(id);

      const justUnder =
        game.inspectionManager.resolveInspectionCooperate(
          hiddenCargoDiscoveryChance * (1 - 1e-9)
        ).costs.hiddenCargoConfiscated === true;
      const atChance =
        game.inspectionManager.resolveInspectionCooperate(
          hiddenCargoDiscoveryChance
        ).costs.hiddenCargoConfiscated === true;

      expect({ id, justUnder, atChance }).toEqual({
        id,
        justUnder: true,
        atChance: false,
      });
    }
  });
});
