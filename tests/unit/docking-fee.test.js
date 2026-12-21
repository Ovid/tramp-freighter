import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DOCKING_CONFIG } from '@game/constants/economy.js';
import { NPC_BENEFITS_CONFIG } from '@game/constants/npcs.js';
import { createRealGame } from '../test-utils.js';

const SOL = 0;
const ALPHA_CENTAURI = 1;
const KOWALSKI = 'kowalski_alpha_centauri';

describe('docking fee', () => {
  let game;

  const arriveAndDock = (systemId) => {
    game.updateLocation(systemId);
    game.state.player.pendingArrival = true;
    return game.dock().arrival;
  };

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'docking-fee' });
    game.state.player.credits = 1000;
  });

  afterEach(() => vi.restoreAllMocks());

  it('charges the zone fee from credits', () => {
    const fee = DOCKING_CONFIG.FEES[game.getDangerZone(SOL)];

    const arrival = arriveAndDock(SOL);

    expect(arrival).toMatchObject({
      fee,
      baseFee: fee,
      discount: 0,
      paid: fee,
      addedToDebt: 0,
    });
    expect(game.getPlayer().credits).toBe(1000 - fee);
  });

  it('discounts only at the docking NPC’s own station', () => {
    game.npcManager.ensureNPCState(KOWALSKI).rep = 30; // Friendly
    const discount = NPC_BENEFITS_CONFIG.TIER_DISCOUNTS.friendly;
    const base = DOCKING_CONFIG.FEES[game.getDangerZone(ALPHA_CENTAURI)];

    const there = arriveAndDock(ALPHA_CENTAURI);
    expect(there.fee).toBe(Math.ceil(base * (1 - discount)));
    expect(there.npcName).toMatch(/Kowalski/);

    expect(arriveAndDock(SOL).discount).toBe(0);
  });

  it('adds a shortfall to debt without heat, checkpoint or borrowing', () => {
    const fee = DOCKING_CONFIG.FEES[game.getDangerZone(SOL)];
    game.state.player.credits = 3;
    const debt = game.getPlayer().debt;
    const before = structuredClone(game.state.player.finance);

    const arrival = arriveAndDock(SOL);

    expect(arrival).toMatchObject({ paid: 3, addedToDebt: fee - 3 });
    expect(game.getPlayer().credits).toBe(0);
    expect(game.getPlayer().debt).toBe(debt + fee - 3);
    const { heat, nextCheckpoint, totalBorrowed } = game.state.player.finance;
    expect({ heat, nextCheckpoint, totalBorrowed }).toEqual({
      heat: before.heat,
      nextCheckpoint: before.nextCheckpoint,
      totalBorrowed: before.totalBorrowed,
    });
  });

  it('reopens a cleared debt', () => {
    game.state.player.debt = 0;
    game.state.player.credits = 0;

    const arrival = arriveAndDock(SOL);

    expect(game.getPlayer().debt).toBe(arrival.fee);
  });
});
