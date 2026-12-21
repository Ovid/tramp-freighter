import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { OKONKWO_GIFT_CONFIG } from '@game/constants/npcs.js';
import { setLocale, t } from '@i18n/index.js';
import { createRealGame } from '../test-utils.js';

const ROSS_154 = 11;
const OKONKWO = 'okonkwo_ross154';
// The lines in English, as the gift speaks them in the tests' language
const LINES = Object.fromEntries(
  Object.entries(OKONKWO_GIFT_CONFIG.LINES).map(([kind, keys]) => [
    kind,
    keys.map((key) => t(key)),
  ])
);
const medicine = (game) =>
  game.getShip().cargo.filter((s) => s.good === 'medicine' && s.buyPrice === 0);

describe("Father Okonkwo's gift", () => {
  let game;

  const arrive = (day = 10) => {
    game.state.player.daysElapsed = day;
    game.updateLocation(ROSS_154);
    game.state.player.pendingArrival = true;
    return game.dock().arrival.gift;
  };

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'okonkwo' });
    game.state.player.credits = 1000;
    game.updateCargo([]);
  });

  afterEach(() => vi.restoreAllMocks());

  it('gives one unit of free imported medicine at Friendly', () => {
    game.npcManager.ensureNPCState(OKONKWO).rep = 30;

    const gift = arrive();

    expect(gift.qty).toBe(1);
    expect(LINES.GAVE).toContain(gift.line);
    expect(medicine(game)).toEqual([
      expect.objectContaining({ qty: 1, buySystem: ROSS_154 }),
    ]);
  });

  it('gives nothing below Friendly', () => {
    game.npcManager.ensureNPCState(OKONKWO).rep = 29;
    expect(arrive()).toBeNull();
    expect(medicine(game)).toEqual([]);
  });

  it('gives nothing elsewhere', () => {
    game.npcManager.ensureNPCState(OKONKWO).rep = 90;
    game.updateLocation(0);
    game.state.player.pendingArrival = true;
    expect(game.dock().arrival.gift).toBeNull();
  });

  it.each([
    [30, [1]],
    [60, [1, 2]],
    [90, [1, 2, 3]],
  ])('at rep %i gives exactly the tier quantities', (rep, allowed) => {
    game.npcManager.ensureNPCState(OKONKWO).rep = rep;
    const seen = new Set();
    for (let day = 1; day <= 200; day++) {
      game.updateCargo([]);
      seen.add(arrive(day).qty);
    }
    expect([...seen].sort()).toEqual(allowed);
  });

  it.each([
    [30, /(?<!\p{L})(?:vous|votre|portez|prenez|allez|gardez)(?!\p{L})/iu],
    [90, /(?<!\p{L})(?:toi|ta|porte-le|prends|va|garde)(?!\p{L})/iu],
  ])('in French, at rep %i, speaks as he does in conversation', (rep, form) => {
    setLocale('fr');
    game.npcManager.ensureNPCState(OKONKWO).rep = rep;
    const lines = Array.from({ length: 50 }, (_, day) => arrive(day + 1).line);
    expect(lines.some((line) => form.test(line))).toBe(true);
  });

  it('cannot be rerolled by reloading the same day', () => {
    game.npcManager.ensureNPCState(OKONKWO).rep = 90;
    const first = arrive(42);
    game.updateCargo([]);
    expect(arrive(42)).toEqual(first);
  });

  it('gives what fits, and nothing with a no-room line when full', () => {
    game.npcManager.ensureNPCState(OKONKWO).rep = 90;
    const capacity = game.getCargoRemaining();
    game.updateCargo([{ good: 'grain', qty: capacity, buyPrice: 1 }]);

    const gift = arrive();

    expect(gift.qty).toBe(0);
    expect(LINES.NO_ROOM).toContain(gift.line);
    expect(medicine(game)).toEqual([]);

    game.updateCargo([{ good: 'grain', qty: capacity - 1, buyPrice: 1 }]);
    for (let day = 1; day <= 50; day++) {
      expect(arrive(day).qty).toBeLessThanOrEqual(1);
      game.updateCargo([{ good: 'grain', qty: capacity - 1, buyPrice: 1 }]);
    }
  });

  it('gives nothing with a no-room line when the hold is over capacity', () => {
    // A cargo-shrinking upgrade can leave more cargo aboard than fits
    game.npcManager.ensureNPCState(OKONKWO).rep = 90;
    const capacity = game.getCargoRemaining();
    game.updateCargo([{ good: 'grain', qty: capacity + 5, buyPrice: 1 }]);

    const gift = arrive();

    expect(gift.qty).toBe(0);
    expect(LINES.NO_ROOM).toContain(gift.line);
  });

  it('does not change his reputation', () => {
    game.npcManager.ensureNPCState(OKONKWO).rep = 60;
    arrive();
    expect(game.getNPCState(OKONKWO).rep).toBe(60);
  });
});
