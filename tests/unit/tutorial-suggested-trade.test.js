import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  SOL_SYSTEM_ID,
  TUTORIAL_MEDICINE_SYSTEM_IDS,
} from '@game/constants/game.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { TradingSystem } from '@game/game-trading.js';
import { createRealGame } from '../test-utils.js';

// The tutorial tells a new player to buy medicine at Sol and names these
// systems to sell it in
const SUGGESTED_SYSTEMS = TUTORIAL_MEDICINE_SYSTEM_IDS;

const medicinePrice = (systemId, day) =>
  TradingSystem.calculateSystemPrices(
    STAR_DATA.find((star) => star.id === systemId),
    day,
    [],
    {}
  ).medicine;

describe("the tutorial's suggested first trade", () => {
  /** @type {ReturnType<typeof createRealGame>} */
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'tutorial' });
  });

  it.each([SOL_SYSTEM_ID, ...SUGGESTED_SYSTEMS])(
    'medicine is allowed at system %i',
    (systemId) => {
      expect(game.tradingManager.isGoodRestricted('medicine', systemId)).toBe(
        false
      );
    }
  );

  it.each(SUGGESTED_SYSTEMS)(
    'medicine bought at Sol on day 0 sells for more on arrival at system %i',
    (systemId) => {
      const { valid, jumpTime } = game.previewJump(systemId);
      expect(valid).toBe(true);
      expect(medicinePrice(systemId, jumpTime)).toBeGreaterThan(
        medicinePrice(SOL_SYSTEM_ID, 0)
      );
    }
  );
});
