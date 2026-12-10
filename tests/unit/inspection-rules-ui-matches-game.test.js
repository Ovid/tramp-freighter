import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import {
  COMMODITY_TYPES,
  MISSION_CARGO_TYPES,
} from '../../src/game/constants.js';
import { calculateInspectionAnalysis } from '../../src/features/danger/inspectionUtils.js';
import {
  isRestrictedGood,
  isRestrictedStack,
} from '../../src/game/utils/danger-utils.js';
import { createRealGame } from '../test-utils.js';

// The trade and inspection panels warn the player using the same rules the
// game enforces at an inspection and at the fence. Checked over every system,
// so a rule that changes on one side only shows up here.
const GOODS = [
  ...COMMODITY_TYPES,
  ...MISSION_CARGO_TYPES.legal,
  ...MISSION_CARGO_TYPES.illegal,
];
// The old UI helper's signature, mapped onto the shared game rules
const isGoodRestrictedInZone = (good, zone, systemId, item) =>
  item
    ? isRestrictedStack({ ...item, good }, zone, systemId)
    : isRestrictedGood(good, zone, systemId);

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

  it('flags the same cargo as restricted as an inspection confiscates', () => {
    for (const { id } of STAR_DATA) {
      const zone = game.getDangerZone(id);
      for (const good of GOODS) {
        for (const item of [
          { good, qty: 1, buyPrice: 1 },
          { good, qty: 1, buyPrice: 1, missionId: 'job-1' },
        ]) {
          const shown = isGoodRestrictedInZone(good, zone, id, item);
          const enforced =
            game.dangerManager.countRestrictedGoods([item], zone, id) === 1;
          expect({ id, good, item, shown }).toEqual({
            id,
            good,
            item,
            shown: enforced,
          });
        }
      }
    }
  });

  it('flags the same goods as restricted as the fence accepts', () => {
    for (const { id } of STAR_DATA) {
      const zone = game.getDangerZone(id);
      for (const good of COMMODITY_TYPES) {
        const shown = isGoodRestrictedInZone(good, zone, id);
        const enforced = game.tradingManager.isGoodRestricted(good, id);
        expect({ id, good, shown }).toEqual({ id, good, shown: enforced });
      }
    }
  });

  it('restricts core goods at Sol and Alpha Centauri only', () => {
    const core = COMMODITY_TYPES.filter(
      (good) =>
        isGoodRestrictedInZone(good, 'safe', SOL) &&
        !isGoodRestrictedInZone(good, 'safe', 2)
    );
    expect(core.length).toBeGreaterThan(0);
    for (const good of core) {
      expect(isGoodRestrictedInZone(good, 'safe', ALPHA_CENTAURI)).toBe(true);
      expect(game.tradingManager.isGoodRestricted(good, SOL)).toBe(true);
    }
  });

  it('quotes the hidden-cargo discovery chance an inspection rolls against', () => {
    game.state.ship.hiddenCargo = [{ good: 'grain', qty: 1, buyPrice: 1 }];
    game.state.ship.cargo = [];
    for (const { id } of STAR_DATA) {
      game.state.player.currentSystem = id;
      const zone = game.getDangerZone(id);
      const { hiddenCargoDiscoveryChance } = calculateInspectionAnalysis(
        [],
        id,
        zone,
        1
      );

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
